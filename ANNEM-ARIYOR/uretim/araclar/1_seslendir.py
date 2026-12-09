# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM · Adım 1: Seslendirme
veri/replikler.json → ses/diyalog/ham/Lxx_k.mp3 (denemeler), ses/diyalog/Lxx.wav (işlenmiş, 48 kHz mono)
                     → veri/seslendirme.json (süre, kelime zamanları, STT doğrulaması)

Her replik ElevenLabs (eleven_v4, tr) ile üretilir, ElevenLabs STT ile yazıya dökülüp metinle karşılaştırılır;
benzerlik düşükse en fazla 3 kez yeniden üretilir ve en iyisi seçilir.
Çocuk sesleri rubberband ile inceltilir (veri/replikler.json → sesler.*.perde).

Kullanım: python3 araclar/1_seslendir.py            # eksikleri üretir
          python3 araclar/1_seslendir.py L26 L51    # yalnız bunları yeniden üretir
"""
import difflib, json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import shutil
import yol as Y
from el import tts, oku_pcm, konusma_araligi, abonelik

KOK = Y.KOK
VERI = json.load(open(os.path.join(Y.VERI, "replikler.json"), encoding="utf-8"))
HAM = os.path.join(Y.DIYALOG, "ham")
CIK = Y.DIYALOG
RAPOR = os.path.join(Y.VERI, "seslendirme.json")
SR = 48000
DENEME = int(os.environ.get("DENEME", "3"))
ESIK = float(os.environ.get("ESIK", "0.93"))


def tr_kucuk(s):
    return s.replace("I", "ı").replace("İ", "i").lower()


BIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]


def sayi_yazi(m):  # STT rakam yazar ("41"), metin yazıyla ("kırk bir"): karşılaştırma için 0–99 yazıya çevir
    n = int(m.group(0))
    return " " + (" ".join(w for w in (ON[n // 10], BIR[n % 10]) if w) if 0 < n < 100 else m.group(0)) + " "


def sade(s):
    s = re.sub(r"\[[^\]]*\]", " ", s)
    s = re.sub(r"\d+", sayi_yazi, s)
    s = tr_kucuk(s)
    s = re.sub(r"[^a-zçğıöşü0-9 ]", " ", s)
    return " ".join(s.split())


def stt(yol):
    out = subprocess.run(["curl", "-sS", "-X", "POST", "-H", "xi-api-key: proxy-injected",
                          "https://api.elevenlabs.io/v1/speech-to-text", "-F", "model_id=scribe_v1",
                          "-F", "language_code=tur", "-F", "timestamps_granularity=word", "-F", f"file=@{yol}"],
                         capture_output=True, text=True, timeout=180).stdout
    d = json.loads(out)
    kel = [dict(k=w["text"], a=w["start"], b=w["end"]) for w in d.get("words", []) if w.get("type") == "word"]
    return d.get("text", ""), kel


def isle(giris, cikis, perde):
    """48 kHz mono wav; gerekirse perdeyi yükselt (tempo sabit)."""
    filt = "aresample=48000"
    if perde and abs(perde - 1.0) > 1e-3:
        filt = f"rubberband=pitch={perde}:pitchq=quality:formant=shifted,aresample=48000"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", giris, "-ac", "1", "-af", filt, "-c:a", "pcm_s16le", cikis], check=True)


def aralik(x):
    """Konuşma aralığı: başlangıç sıkı eşikle; son, kısık biten cümleler (fısıltı, iç ses) kesilmesin diye gevşek eşikle."""
    a, b = konusma_araligi(x, SR)
    pen = int(SR * 0.02); n = len(x) // pen
    if n == 0: return a, b
    db = 20 * np.log10(np.sqrt((x[:n * pen].reshape(n, pen) ** 2).mean(1) + 1e-12))
    aktif = np.where(db > max(-60, db.max() - 48))[0]
    if len(aktif): b = max(b, (aktif[-1] + 1) * pen / SR)
    return a, b


def kirp(yol, a, b, pay=0.04):
    x = oku_pcm(yol, SR)
    i, j = max(0, int((a - pay) * SR)), min(len(x), int((b + pay * 3) * SR))
    y = x[i:j].copy()
    f = int(0.01 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-c:a", "pcm_s16le", yol], input=y.astype(np.float32).tobytes(), check=True)
    return i / SR, len(y) / SR


def tek_ses(r, ses, ek=""):
    """Bir sesle üret + doğrula; en iyi denemenin (yol, metin, kelimeler, benzerlik) bilgisini döndür."""
    hedef = sade(r["tts"])
    en_iyi = None
    for k in range(DENEME):
        yol = os.path.join(HAM, f"{r['id']}{ek}_{k}.mp3")
        if not os.path.exists(yol):
            open(yol, "wb").write(tts(ses["id"], r["tts"], stability=ses.get("stability", 0.5),
                                      similarity=ses.get("similarity", 0.8)))
        metin, kel = stt(yol)
        oran = difflib.SequenceMatcher(None, hedef, sade(metin)).ratio()
        print(f"  {r['id']}{ek} deneme {k}: benzerlik {oran:.2f} · «{metin}»", flush=True)
        if en_iyi is None or oran > en_iyi[3]:
            en_iyi = (yol, metin, kel, oran)
        if oran >= ESIK:
            break
    return en_iyi


def main():
    os.makedirs(HAM, exist_ok=True)
    secili = set(sys.argv[1:])
    rapor = json.load(open(RAPOR, encoding="utf-8")) if os.path.exists(RAPOR) else {}
    if "--kirp" in secili:  # yalnız yeniden kırp: ham kayıttan işle, yeni aralıkla kes (TTS çağrısı yok)
        ses_of = {r["id"]: VERI["sesler"][r["kim"]] for r in VERI["replikler"]}
        for rid, v in rapor.items():
            if v.get("kaynak") in (None, "koro") or "/" in v["kaynak"]: continue
            cikti = os.path.join(CIK, rid + ".wav")
            isle(os.path.join(HAM, v["kaynak"]), cikti, ses_of[rid].get("perde", 1.0))
            a, b = aralik(oku_pcm(cikti, SR))
            bas, sure = kirp(cikti, a, b)
            if abs(sure - v["sure"]) > 0.01: print(f"{rid}: {v['sure']:.2f} → {sure:.2f} sn", flush=True)
            v["sure"] = round(sure, 3)
        json.dump(rapor, open(RAPOR, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        return
    print("ElevenLabs kota:", abonelik())
    for r in VERI["replikler"]:
        cikti = os.path.join(CIK, r["id"] + ".wav")
        if (secili and r["id"] not in secili) or (not secili and os.path.exists(cikti) and r["id"] in rapor):
            continue
        if secili:
            for f in os.listdir(HAM):
                if f.startswith(r["id"] + "_") or f.startswith(r["id"] + "k"):
                    os.remove(os.path.join(HAM, f))
        print(f"{r['id']} {r['kim']}: {r['altyazi']}", flush=True)
        if r.get("kopya"):  # 1. bölümdeki kaydın aynısı (ör. hatırlanan replik)
            shutil.copy(os.path.join(Y.DIYALOG_01, r["kopya"] + ".wav"), cikti)
            rapor[r["id"]] = dict(json.load(open(os.path.join(Y.VERI_01, "seslendirme.json"), encoding="utf-8"))[r["kopya"]], kaynak="01/" + r["kopya"])
            json.dump(rapor, open(RAPOR, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            print("  → 1. bölümden kopyalandı", flush=True)
            continue
        ses = VERI["sesler"][r["kim"]]
        if "katman" in ses:  # koro: birkaç sesi üst üste bindir
            parcalar = []
            for n, (sid, perde) in enumerate(ses["katman"]):
                yol, metin, kel, oran = tek_ses(r, {"id": sid, "stability": ses["stability"], "similarity": ses["similarity"]}, f"k{n}")
                p = os.path.join(HAM, f"{r['id']}k{n}.wav")
                isle(yol, p, perde)
                x = oku_pcm(p, SR); a, b = konusma_araligi(x, SR)
                parcalar.append(x[int(a * SR):int(b * SR)])
                if n == 0: ana = (metin, kel, oran, a)
            gec = [0, int(0.045 * SR), int(0.09 * SR)]
            L = max(len(p) + g for p, g in zip(parcalar, gec))
            mix = np.zeros(L, np.float32)
            for p, g, v in zip(parcalar, gec, [1.0, 0.85, 0.8]):
                mix[g:g + len(p)] += v * p
            mix /= max(1e-6, np.abs(mix).max()) / 0.9
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                            "-c:a", "pcm_s16le", cikti], input=mix.tobytes(), check=True)
            metin, kel, oran, bas = ana
            kel = [dict(k=w["k"], a=w["a"] - bas, b=w["b"] - bas) for w in kel]
            sure = L / SR
        else:
            yol, metin, kel, oran = tek_ses(r, ses)
            isle(yol, cikti, ses.get("perde", 1.0))
            a, b = aralik(oku_pcm(cikti, SR))
            bas, sure = kirp(cikti, a, b)
            kel = [dict(k=w["k"], a=round(w["a"] - bas, 3), b=round(w["b"] - bas, 3)) for w in kel]
        rapor[r["id"]] = dict(kim=r["kim"], sure=round(sure, 3), stt=metin, benzerlik=round(oran, 3),
                              kelimeler=kel, kaynak=os.path.basename(yol) if "katman" not in ses else "koro")
        json.dump(rapor, open(RAPOR, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"  → {sure:.2f} sn", flush=True)
    dusuk = {k: v["benzerlik"] for k, v in rapor.items() if v["benzerlik"] < 0.9}
    print("Bitti. Düşük benzerlik:", dusuk or "yok", "· kota:", abonelik())


if __name__ == "__main__":
    main()
