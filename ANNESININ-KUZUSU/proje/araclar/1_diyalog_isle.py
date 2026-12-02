# -*- coding: utf-8 -*-
"""
ANNESİNİN KUZUSU — Adım 1: ElevenLabs repliklerini işler ve zaman çizelgesine yerleştirir.

Girdi:  ses/diyalog/eleven/Lxx.mp3 + Lxx.json (harf zamanları, 0_sesleri_uret.py)
Çıktı:  ses/diyalog/islenmis/Lxx.wav        → oda akustiği eklenmiş replik (48 kHz)
        ses/diyalog_yerlesim.json           → her repliğin başlama saniyesi (miks okur)
        animasyon/veri/diyalog.js           → altyazı + kare başına dudak verisi
        altyazi/annesinin_kuzusu.srt
Kullanım: python3 1_diyalog_isle.py
"""
import json, math, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EL = os.path.join(KOK, "ses", "diyalog", "eleven")
ISL = os.path.join(KOK, "ses", "diyalog", "islenmis")
METIN = os.path.join(os.path.dirname(KOK), "senaryo", "ElevenLabs-Seslendirme-Metni.md")
SR, FPS = 48000, 30

# id: (ham zaman çizelgesinde başlangıç sn, ortam, iç ses/dış ses mi) — yeni zamana harita.py ile çevrilir
ZAMAN = {  # id: (başlangıç sn, ortam, ağız oynamaz mı)
 "K01": (1.20, "oda", 0), "K02": (3.80, "oda", 0), "K03": (6.50, "mirilti", 0),
 "K04": (12.40, "mutfak", 0), "K05": (13.60, "mutfak", 0), "K06": (16.30, "mirilti", 0), "K07": (19.90, "mutfak", 0), "K08": (24.00, "mutfak", 0),
 "K09": (27.60, "oda", 0), "K10": (29.40, "mirilti", 0),
 "K11": (33.20, "oda", 0), "K12": (35.00, "oda", 0), "K13": (38.50, "mirilti", 0),
 "K14": (42.40, "oda", 0),
 "K15": (49.40, "mutfak", 0), "K16": (51.20, "mutfak", 0), "K17": (53.40, "mutfak", 0),
 "K18": (58.60, "gece", 0), "K19": (60.10, "gece", 0), "K20": (63.60, "gece", 0), "K21": (64.90, "telefon", 0),
 "K22": (73.40, "anlatici", 1),
}
KIM = {"KEREM": "KEREM", "ASLI": "ASLI", "ANNE": "ANNE"}
PERDE = {}

def replikler():
    s = open(METIN, encoding="utf-8").read()
    pat = re.compile(r"\*\*([LK]\d\d) — ([A-Z_]+)\*\* · sahne (\d+) · en fazla ([\d.]+) sn[^\n]*\n```\n(.*?)\n```", re.S)
    return [dict(id=a, rol=b, sahne=int(c), metin=e.strip()) for a, b, c, d, e in pat.findall(s)]

def oku(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)

def filtre(x, tip, f, sira=2):
    b, a = signal.butter(sira, f / (SR / 2), tip); return signal.lfilter(b, a, x)

def yanki_ir(sure, sonum, parlak=0.5, tohum=1, on_gecikme=0.0):
    rng = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 6.9 / sonum)
    ir = filtre(ir, "low", 1500 + 7000 * parlak, 1)
    ir[: int(0.006 * SR)] *= np.linspace(0, 1, int(0.006 * SR))
    if on_gecikme: ir = np.concatenate([np.zeros(int(on_gecikme * SR)), ir])
    return ir / np.sqrt(np.sum(ir ** 2))

def yanki(x, ir, islak):
    w = signal.fftconvolve(x, ir)
    y = np.zeros(len(w)); y[: len(x)] += x
    return y + w * islak

def perde_kaydir(x, oran):
    n = int(len(x) / oran); return np.interp(np.arange(n) * oran, np.arange(len(x)), x)

def ortam_isle(x, ortam):
    if ortam == "oda":       return yanki(x, yanki_ir(0.5, 0.32, 0.45, 3, 0.004), 0.10)
    if ortam == "hastane":   return yanki(x, yanki_ir(0.8, 0.55, 0.6, 5, 0.006), 0.13)
    if ortam == "koridor":   return yanki(x, yanki_ir(0.7, 0.45, 0.5, 7, 0.005), 0.12)
    if ortam == "otogar":    return yanki(x, yanki_ir(1.4, 1.1, 0.45, 9, 0.012), 0.10)
    if ortam == "dis":       return yanki(x, yanki_ir(0.35, 0.2, 0.6, 2, 0.01), 0.05)
    if ortam == "ic":        # iç ses: yakın, yumuşak, hafif uzun yankı
        y = filtre(x, "high", 110); y = filtre(y, "low", 9000)
        return yanki(y * 0.92, yanki_ir(2.2, 1.7, 0.35, 11, 0.03), 0.22)
    if ortam == "mutfak":    return yanki(x, yanki_ir(0.6, 0.38, 0.55, 4, 0.004), 0.11)
    if ortam == "gece":      return yanki(x, yanki_ir(0.45, 0.28, 0.4, 6, 0.004), 0.08)
    if ortam == "mirilti":   # kendi kendine söylenme: yakın, yumuşak
        y = filtre(x, "high", 120); return yanki(y, yanki_ir(0.5, 0.3, 0.4, 12, 0.004), 0.08)
    if ortam == "telefon":   # telefon hoparlörü
        y = filtre(filtre(x, "high", 320, 3), "low", 3400, 3); y = np.tanh(y * 2.2) / 2.2 * 1.3
        return yanki(y, yanki_ir(0.4, 0.25, 0.4, 14, 0.004), 0.08)
    if ortam == "anlatici":  return yanki(filtre(x, "high", 80), yanki_ir(1.2, 0.8, 0.4, 13, 0.02), 0.07)
    return x

def viseme(h):
    h = h.lower()
    if h in "aâ": return "A"
    if h in "ei": return "E"
    if h in "ıî": return "I"
    if h in "oö": return "O"
    if h in "uüû": return "U"
    if h in "mbp": return "M"
    if h in "fv": return "F"
    if h in "şçcjsz": return "S"
    if h.isalpha(): return "C"
    return "X"

def main():
    os.makedirs(ISL, exist_ok=True)
    yerlesim, js, srt = [], [], []
    for r in replikler():
        rid, rol = r["id"], r["rol"]
        t0, ortam, ic = ZAMAN[rid]
        x = oku(os.path.join(EL, rid + ".mp3"))
        al = json.load(open(os.path.join(EL, rid + ".json"), encoding="utf-8"))["alignment"]
        ch, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
        # baştaki sessizliği kırp
        e = np.abs(x) > 0.006
        bas = max(0, int(np.argmax(e)) - int(0.04 * SR)) if e.any() else 0
        son = len(x) - int(np.argmax(e[::-1])) + int(0.12 * SR) if e.any() else len(x)
        x = x[bas:min(len(x), son)]; kay = bas / SR
        oran = PERDE.get(rol, 1.0)
        if oran != 1.0: x = perde_kaydir(x, oran)
        zaman = lambda s: max(0.0, (s - kay) / oran)
        # dudak verisi (kuru sesten)
        hop = SR // FPS; nk = int(math.ceil(len(x) / hop))
        rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(x) else 0 for i in range(nk)])
        ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
        acik = np.clip((rms / ref) ** 0.7 * 1.05, 0, 1)
        acik = np.convolve(acik, [0.25, 0.5, 0.25], "same")
        etiket = False; vis = []
        for c, a, b in zip(ch, cs, ce):
            if c == "[": etiket = True
            v = "A" if etiket else viseme(c)
            if c == "]": etiket = False
            vis.append((zaman(a), zaman(b), v))
        sekil = []
        for i in range(nk):
            tt = (i + 0.5) / FPS; s = "X"
            for a, b, v in vis:
                if a <= tt < b: s = v; break
            sekil.append(s)
            if s == "M": acik[i] *= 0.1
            elif s == "X": acik[i] *= 0.45
        if "whisper" in r["metin"]: acik *= 0.75
        # konuşma bölgesi (altyazı için): etiketten sonraki ilk harf → son harf
        metin = re.sub(r"\[[^\]]*\]\s*", "", r["metin"]).strip()
        etiket_son = zaman(cs[ch.index("]")]) if "]" in ch else 0.0
        konusma_bas = max(etiket_son, 0.0)
        bitis = len(x) / SR
        # akustik
        y = ortam_isle(x, ortam)
        tepe = np.max(np.abs(y))
        if tepe > 0.97: y *= 0.97 / tepe
        dosya = f"{rid}.wav"
        sf.write(os.path.join(ISL, dosya), y.astype(np.float32), SR, subtype="PCM_24")
        yt = t0
        yerlesim.append(dict(id=rid, rol=rol, kim=KIM[rol], dosya=dosya, t=round(yt, 3), ortam=ortam))
        js.append(dict(id=rid, kim=KIM[rol], rol=rol, t=round(t0, 3), ybas=round(yt + konusma_bas, 3), yson=round(yt + bitis, 3),
                       metin=metin, ic=bool(ic), agiz="".join(sekil), acik=[int(round(v * 99)) for v in acik]))
        if True: srt.append((yt + konusma_bas - 0.05, yt + bitis + 0.35, metin))
        print(f"{rid} {rol:10s} ham {t0:7.2f} · yeni {yt:6.2f} → {yt + bitis:6.2f}  ({bitis:4.2f} sn, konuşma +{konusma_bas:4.2f})  {metin}")
    # çakışma kontrolü
    for a, b in zip(js, js[1:]):
        if a["yson"] > b["ybas"] - 0.05: print(f"  UYARI: {a['id']} ({a['yson']:.2f}) {b['id']} ({b['ybas']:.2f}) ile çakışıyor")

    json.dump(yerlesim, open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(KOK, "animasyon", "veri", "diyalog.js"), "w", encoding="utf-8") as f:
        f.write("// 1_diyalog_isle.py tarafından üretildi — elle düzenleme.\n// acik: kare başına ağız açıklığı (0-99, 30 fps); agiz: kare başına ağız şekli.\n")
        f.write("window.DIYALOG = " + json.dumps(js, ensure_ascii=False) + ";\n")
    def zf(s):
        ms = int(round(s * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
    for i in range(len(srt) - 1):
        if srt[i][1] > srt[i + 1][0] - 0.04: srt[i] = (srt[i][0], srt[i + 1][0] - 0.04, srt[i][2])
    os.makedirs(os.path.join(KOK, "altyazi"), exist_ok=True)
    with open(os.path.join(KOK, "altyazi", "annesinin_kuzusu.srt"), "w", encoding="utf-8") as f:
        for i, (a, b, m) in enumerate(srt, 1): f.write(f"{i}\n{zf(a)} --> {zf(b)}\n{m}\n\n")
    print("Tamam.")

if __name__ == "__main__":
    main()
