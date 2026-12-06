# -*- coding: utf-8 -*-
"""
TEK ERKEK — Adım 1: seslendirme (ElevenLabs) + kelime zamanları (STT)
Her replik için 3'e kadar deneme; STT benzerliği en yüksek olanı seçer.
Çıktı: ses/anlatim/<id>.wav (48 kHz mono, baş/son sessizlik kırpılmış) ve veri/anlatim.json
Kullanım: python3 araclar/1_seslendir.py [L01 L05 ...]   (verilmezse eksikleri üretir)
"""
import os, sys, json, subprocess, difflib, re
sys.path.insert(0, os.path.dirname(__file__))
from el import tts, oku_pcm, konusma_araligi, abonelik
from metin import SESLER, REPLIKLER, TTS_METIN

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SES = os.path.join(KOK, "ses", "anlatim")
VERI = os.path.join(KOK, "veri", "anlatim.json")


def stt(yol):
    out = subprocess.run(["curl", "-sS", "-X", "POST", "-H", "xi-api-key: proxy-injected",
                          "https://api.elevenlabs.io/v1/speech-to-text", "-F", "model_id=scribe_v1",
                          "-F", "language_code=tur", "-F", "timestamps_granularity=word", "-F", f"file=@{yol}"],
                         capture_output=True, text=True, timeout=180).stdout
    d = json.loads(out)
    return d.get("text", ""), [dict(k=w["text"], a=w["start"], b=w["end"]) for w in d.get("words", []) if w.get("type") == "word"]


def sade(s):
    return re.sub(r"[^a-zçğıöşü0-9 ]", "", s.lower().replace("İ", "i").replace("I", "ı")).split()


def kirp(giris, cikis):
    """baş/son sessizliği kırp (önde 0,03 sn, sonda 0,12 sn pay), 48 kHz mono wav"""
    x = oku_pcm(giris)
    a, b = konusma_araligi(x)
    a = max(0, a - 0.03); b = b + 0.12
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", giris,
                    "-ac", "1", "-ar", "48000", cikis], check=True)
    return a


def uret(i, r, eski):
    rid, kim, metin = r[0], r[1], r[2]
    ses = SESLER[kim]
    onceki = REPLIKLER[i - 1][2] if i > 0 and REPLIKLER[i - 1][1] == kim else None
    sonraki = REPLIKLER[i + 1][2] if i + 1 < len(REPLIKLER) and REPLIKLER[i + 1][1] == kim else None
    en = None
    for n in range(3):
        ham = os.path.join(SES, f"{rid}_{n}.mp3")
        open(ham, "wb").write(tts(ses["id"], TTS_METIN.get(rid, metin), stability=ses["stability"], similarity=ses["similarity"],
                                  style=ses.get("style"), onceki=onceki, sonraki=sonraki))
        wav = os.path.join(SES, f"{rid}_{n}.wav")
        kirp(ham, wav)
        yazi, kel = stt(wav)
        oran = difflib.SequenceMatcher(None, sade(metin), sade(yazi)).ratio()
        print(f"  {rid} deneme {n}: {oran:.2f}  «{yazi}»", flush=True)
        if en is None or oran > en[0]: en = (oran, wav, yazi, kel)
        if oran >= 0.97: break
    oran, wav, yazi, kel = en
    os.replace(wav, os.path.join(SES, rid + ".wav"))
    for f in os.listdir(SES):
        if f.startswith(rid + "_"): os.remove(os.path.join(SES, f))
    sure = len(oku_pcm(os.path.join(SES, rid + ".wav"), 48000)) / 48000
    return dict(kim=kim, metin=metin, sure=round(sure, 3), stt=yazi, benzerlik=round(oran, 3), kelimeler=kel)


def main():
    os.makedirs(SES, exist_ok=True)
    veri = json.load(open(VERI)) if os.path.exists(VERI) else {}
    secili = [a for a in sys.argv[1:]]
    print("kota:", abonelik())
    for i, r in enumerate(REPLIKLER):
        rid = r[0]
        if secili and rid not in secili: continue
        if not secili and rid in veri and os.path.exists(os.path.join(SES, rid + ".wav")): continue
        veri[rid] = uret(i, r, veri.get(rid))
        json.dump(veri, open(VERI, "w"), ensure_ascii=False, indent=1)
    print("kota:", abonelik())
    print("toplam süre:", round(sum(v["sure"] for v in veri.values()), 2))


if __name__ == "__main__":
    main()
