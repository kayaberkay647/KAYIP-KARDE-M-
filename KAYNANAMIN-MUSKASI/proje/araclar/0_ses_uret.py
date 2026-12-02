# -*- coding: utf-8 -*-
"""
KAYNANAMIN MUSKASI — Adım 0: replikleri ElevenLabs ile seslendirir ve işler.

Kaynak : bolumler/bolum_XX/replikler.json   (metin + duygu etiketleri)
         seri.json                           (karakter → ses kimliği; 30 bölüm boyunca aynı kalır)
Çıktı  : ses/diyalog/bolum_XX/ham/Lxx.mp3 + Lxx.json  (ElevenLabs ham kayıt + harf zamanları; önbellek)
         ses/diyalog/bolum_XX/Lxx.wav                  (kırpılmış, ortamı işlenmiş, ses seviyesi eşitlenmiş)
         animasyon/veri/bolum_XX_diyalog.js            (süre, dudak senkronu, altyazı parçaları)

Kullanım:
  python3 0_ses_uret.py 1               # eksik replikleri üretir, hepsini işler
  python3 0_ses_uret.py 1 L05 L26       # yalnız bu replikleri yeniden üretir
Anahtar: ortamın bağlı ElevenLabs anahtarı ya da ELEVENLABS_API_KEY.
"""
import base64, json, os, re, ssl, subprocess, sys, urllib.request
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, FPS = 48000, 30
SSL = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else ssl.create_default_context()


def api(yol, govde):
    h = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        h["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode(), headers=h, method="POST")
    with urllib.request.urlopen(req, context=SSL, timeout=240) as r:
        return json.load(r)


def uret(r, seri, ham):
    s = seri["sesler"][r["kim"]]
    govde = {"text": r["metin"], "model_id": seri["model"], "language_code": seri["dil"],
             "voice_settings": {"stability": s["stability"], "similarity_boost": s["similarity_boost"], **({"speed": r["hiz"]} if r.get("hiz") else {})}}
    d = api(f"/v1/text-to-speech/{s['ses_id']}/with-timestamps?output_format=mp3_44100_192", govde)
    open(os.path.join(ham, r["id"] + ".mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(os.path.join(ham, r["id"] + ".json"), "w"), ensure_ascii=False)
    print(f"  {r['id']} {r['kim']:7s} üretildi")


def oku(yol):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def filt(x, tip, f, sira=2):
    b, a = signal.butter(sira, np.array(f) / (SR / 2), tip)
    return signal.lfilter(b, a, x)


def yanki_ir(sure, sonum, tohum=1):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * sure * sonum / 5))
    ir = filt(ir, "low", 5000)
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


def ortam(x, tip):
    if tip == "kapi":       # kapalı kapının arkasından
        y = filt(x, "low", 1100, 3) * 0.8 + filt(x, "band", [150, 400]) * 0.3
        w = signal.fftconvolve(y, yanki_ir(0.5, 0.6, 3))[: len(y) + int(0.5 * SR)]
        y = np.pad(y, (0, len(w) - len(y)))
        return y + 0.25 * w
    if tip == "fisilti":    # karanlıkta, odanın içinde yankılanan fısıltı
        y = filt(x, "high", 180)
        w = signal.fftconvolve(y, yanki_ir(2.2, 0.9, 7))[: len(y) + int(2.0 * SR)]
        y = np.pad(y, (0, len(w) - len(y)))
        d = int(0.11 * SR)
        y2 = y + 0.35 * np.pad(y, (d, 0))[: len(y)]
        return y2 + 0.55 * w
    return x


VOKAL = {"a": "A", "â": "A", "e": "E", "ı": "I", "i": "I", "î": "I", "o": "O", "ö": "O", "u": "U", "ü": "U", "û": "U"}


def viseme(h):
    h = h.lower()
    if h in VOKAL: return VOKAL[h]
    if h in "mbp": return "M"
    if h in "fv": return "F"
    if h in "szşcçj": return "S"
    if h.isalpha(): return "C"
    return "X"


def temiz_harfler(al, kirp):
    """Etiketleri ([...]) atar; (harf, başlangıç, bitiş) listesi döner (kırpılmış sese göre)."""
    out, ic = [], False
    for c, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c == "[": ic = True; continue
        if c == "]": ic = False; continue
        if ic: continue
        out.append([c, a - kirp, b - kirp])
    while out and out[0][0] == " ": out.pop(0)
    return out


def parcala(harfler):
    """Altyazı parçaları: cümle sonu ve uzun virgüllü cümlelerde böler (en fazla ~30 harf)."""
    kelimeler, k = [], []
    for h in harfler:
        if h[0] == " ":
            if k: kelimeler.append(k); k = []
        else: k.append(h)
    if k: kelimeler.append(k)
    parcalar, cur = [], []
    def uzunluk(ks): return sum(len(w) for w in ks) + max(0, len(ks) - 1)
    for w in kelimeler:
        cur.append(w)
        son = w[-1][0]
        metin = "".join(h[0] for h in w)
        if son in ".?!…" and (uzunluk(cur) > 8 or metin.endswith("...")):
            parcalar.append(cur); cur = []
        elif son == "," and uzunluk(cur) > 16:
            parcalar.append(cur); cur = []
        elif uzunluk(cur) > 30:
            parcalar.append(cur[:-1]); cur = [w]
    if cur: parcalar.append(cur)
    out = []
    for p in parcalar:
        m = " ".join("".join(h[0] for h in w) for w in p)
        out.append({"m": m, "a": round(max(0, p[0][0][1]), 3), "b": round(p[-1][-1][2], 3)})
    return out


def isle(r, ham, isl):
    x = oku(os.path.join(ham, r["id"] + ".mp3"))
    al = json.load(open(os.path.join(ham, r["id"] + ".json")))
    # sessizlik kırpma
    env = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same"))
    ses = np.where(env > 10 ** (-46 / 20))[0]
    a = max(0, ses[0] - int(0.04 * SR)) if len(ses) else 0
    b = min(len(x), ses[-1] + int(0.12 * SR)) if len(ses) else len(x)
    x = x[a:b]
    kirp = a / SR
    x = x * np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / (0.006 * SR))
    y = ortam(x, r.get("ortam", "yakin"))
    olc = pyln.Meter(SR)
    hedef = {"kapi": -27, "fisilti": -25}.get(r.get("ortam"), -20)
    yuk = olc.integrated_loudness(np.pad(y, (0, SR)))
    y = y * 10 ** ((hedef - yuk) / 20)
    y = y / max(1, np.max(np.abs(y)) / 0.95)
    sf.write(os.path.join(isl, r["id"] + ".wav"), y.astype(np.float32), SR, subtype="PCM_24")
    sure = len(x) / SR
    harfler = temiz_harfler(al, kirp)
    # dudak senkronu: harf zamanlarından görsel ses (visem) + ses yüksekliği, atak/bırakma yumuşatmalı.
    VH = {"A": 1.0, "E": 0.74, "I": 0.52, "O": 0.86, "U": 0.6, "C": 0.42, "S": 0.3, "F": 0.2, "M": 0.0, "X": 0.0}
    n = int(np.ceil(sure * FPS)) + 1
    w = int(0.025 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, "same"))
    p90 = np.percentile(e[e > 1e-4], 90) if np.any(e > 1e-4) else 1
    hedef, agiz = [], []
    for i in range(n):
        t = i / FPS + 0.03          # ağız sesten bir tık önce şekil alır (doğal görünür)
        j = int(t * SR)
        env = min(1.0, e[min(j, len(e) - 1)] / p90) if j < len(e) else 0.0
        h = next((hh for hh in harfler if hh[1] <= t < hh[2]), None)
        sek = viseme(h[0]) if h else "X"
        if sek == "X" and env > 0.25: sek = "C"      # nefes/gülme gibi etiketli seslerde ağız aralık
        hedef.append(VH[sek] * (0.35 + 0.65 * env) if env > 0.05 else 0.0)
        agiz.append(sek)
    acik, cur = [], 0.0
    for v, sek in zip(hedef, agiz):
        k = 0.8 if v > cur else (0.85 if sek == "M" else 0.5)
        cur += (v - cur) * k
        acik.append(cur)
    if r["ic"]:
        acik, agiz = [0.0] * n, ["X"] * n
    acik = [int(round(min(1.0, a) * 92)) for a in acik]
    return {"kim": r["kim"], "ic": r["ic"], "sure": round(sure, 3), "acik": acik, "agiz": "".join(agiz), "parca": parcala(harfler)}


def main():
    bolum = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    secili = set(sys.argv[2:])
    B = f"bolum_{bolum:02d}"
    seri = json.load(open(os.path.join(KOK, "seri.json")))
    rep = json.load(open(os.path.join(KOK, "bolumler", B, "replikler.json")))["replikler"]
    ham = os.path.join(KOK, "ses", "diyalog", B, "ham"); isl = os.path.join(KOK, "ses", "diyalog", B)
    os.makedirs(ham, exist_ok=True)
    for r in rep:
        if r["id"] in secili or not os.path.exists(os.path.join(ham, r["id"] + ".mp3")):
            uret(r, seri, ham)
    veri = {}
    for r in rep:
        veri[r["id"]] = isle(r, ham, isl)
    js = os.path.join(KOK, "animasyon", "veri", f"{B}_diyalog.js")
    with open(js, "w", encoding="utf-8") as f:
        f.write("// Otomatik üretildi: araclar/0_ses_uret.py — elle düzenlemeyin.\n")
        f.write("window.REPLIKLER = " + json.dumps(veri, ensure_ascii=False, separators=(",", ":")) + ";\n")
    top = sum(v["sure"] for v in veri.values())
    print(f"{len(veri)} replik işlendi, toplam {top:.1f} sn konuşma → {js}")
    for k, v in veri.items():
        print(f"  {k} {v['kim']:7s} {v['sure']:5.2f} sn  " + " | ".join(p["m"] for p in v["parca"]))


if __name__ == "__main__":
    main()
