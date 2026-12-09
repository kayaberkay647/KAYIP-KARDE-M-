# -*- coding: utf-8 -*-
"""16 Yaşındaydım — ses seçimi: her rol için aday sesler aynı örnek metni okur.
Ölçülenler: STT benzerliği (telaffuz), STT güveni (ortalama logprob), perde (Hz), tempo (harf/sn), duraklama oranı.
Kullanım: python3 araclar/ses_secimi.py [ROL ...]"""
import difflib, json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from el import tts, istek, oku_pcm, perde, konusma_araligi, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEST = os.path.join(KOK, "ses", "test")
ADAY = {
    "ZELAL": [("fX2E2RN5ErvSbyB10f04", "Ladin"), ("9nu9B4zyoRSUNfwDafvh", "SelinConfident"), ("uKVeTbj0O6ca7CnOrZXx", "ZeynepElegant"),
              ("FDs1ZX5J4e4f2c2erxtW", "Fili"), ("5RqXmIU9ikjifeWoXHMG", "Ayca"), ("4XsbOSxQHw4NUVaEeo2o", "ElifCalm"),
              ("NNn9dv8zq2kUo7d3JSGG", "Derya")],
    "HUSNU": [("LCHGt3rsPMP50Vs28amI", "MehmetDerindag"), ("tILIOdKERNNbBHVEXk7I", "HasanYasin"), ("c9eIhSvMHBxtYhLX4oBt", "OrcunTogan"),
              ("GLHtjkeLJ9Rxcv9JhLmh", "Muhammer")],
    "BABA": [("QAABwpMjK3YR9pYW5FDO", "RecepSaglik"), ("mF7tIc9VLrznhGooGjaT", "Seyfullah"), ("0DihkedLJYKoWg7H1u4d", "ErgunKalbak"),
             ("MuOq11XzQTthwLhmGZ2V", "Nihat")],
    "ANNE": [("EaGhLW8G52a4yYz9ESds", "Saadet"), ("ywzrmJ3AgYiLqAeZAGrq", "Yasemin"), ("Hvrobr8BhLPfiaSv2cHi", "Gamze")],
    "HATICE": [("gyxPK6bLXQAkBSCeAKvk", "SultanTiyatro"), ("bqaNYmxFgK1TN7CL95PZ", "Tomris")],
    "BERFIN": [("6GYyziau4Hk8qdg7od5c", "BetulTuna"), ("NNn9dv8zq2kUo7d3JSGG", "DeryaCocuk")],
    "OGRETMEN": [("aEJD8mYP0nuof1XHShVY", "GozdeArikan"), ("4XsbOSxQHw4NUVaEeo2o", "ElifCalm")],
    "FADIME": [("Hvrobr8BhLPfiaSv2cHi", "Gamze"), ("bqaNYmxFgK1TN7CL95PZ", "Tomris")],
    "GULIZAR": [("uKVeTbj0O6ca7CnOrZXx", "ZeynepElegant"), ("FDs1ZX5J4e4f2c2erxtW", "Fili"), ("5RqXmIU9ikjifeWoXHMG", "Ayca"),
                ("ywzrmJ3AgYiLqAeZAGrq", "Yasemin"), ("aEJD8mYP0nuof1XHShVY", "GozdeArikan")],
}
METIN = {
    "ZELAL": "[quiet, sad] On altı yaşındaydım. Kocam kırk bir. [pause] [hopeful] Baba, ben okulu kazandım! [whispering, afraid] Kim var orada?",
    "HUSNU": "[cold, slow, authoritative] Okumuş kız laf dinlemez, Ahmet. [pause] Bu evde okul lafı bir daha geçmeyecek.",
    "BABA": "[stern, tired] Seni Hüsnü Ağa'ya söz verdim. [angry] Kız kısmı okuyup ne olacak?",
    "ANNE": "[soft, crying quietly] Sabret kızım. Biz de sabrettik. [pause] Kahveleri sen götür.",
    "HATICE": "[cold, menacing, slow] Bana anne deme. Ben sana gelin derim. [pause] Gece odandan çıkmazsın.",
    "BERFIN": "[sad, childlike] Abla, sen gidersen ben kiminle uyurum? [shouting] Abla, çantanı unuttun!",
    "OGRETMEN": "[excited, warm] Zelal, yatılı okulu kazandın! [smiling] Baban bu kâğıdı imzalasın, yeter.",
    "FADIME": "[whispering, secretive] Hüsnü'nün ilk gelini dereye düştü derler. [pause] Cesedi hiç bulunmadı.",
    "GULIZAR": "[whispering, haunting, slow] Zelal... sonunda geldin. [pause] [whispering, weary] Kapıyı kapat, Zelal. Ağa geliyor.",
}


def sade(s):
    s = re.sub(r"\[[^\]]*\]", " ", s).replace("I", "ı").replace("İ", "i").lower()
    return " ".join(re.sub(r"[^a-zçğıöşü0-9 ]", " ", s).split())


def stt(yol):
    out = subprocess.run(["curl", "-sS", "-X", "POST", "-H", "xi-api-key: proxy-injected", "https://api.elevenlabs.io/v1/speech-to-text",
                          "-F", "model_id=scribe_v1", "-F", "language_code=tur", "-F", f"file=@{yol}"], capture_output=True, text=True, timeout=180).stdout
    d = json.loads(out)
    lp = [w.get("logprob") for w in d.get("words", []) if w.get("type") == "word" and w.get("logprob") is not None]
    return d.get("text", ""), (float(np.mean(lp)) if lp else None)


def duraklama(x, sr=44100):
    pen = int(sr * 0.02); n = len(x) // pen
    db = 20 * np.log10(np.sqrt((x[:n * pen].reshape(n, pen) ** 2).mean(1) + 1e-12))
    a, b = konusma_araligi(x, sr); i, j = int(a / 0.02), int(b / 0.02)
    return float((db[i:j] < db.max() - 30).mean())


def main():
    roller = sys.argv[1:] or list(ADAY)
    sonuc = {}
    for rol in roller:
        for vid, ad in ADAY[rol]:
            yol = os.path.join(TEST, f"{rol}_{ad}.mp3")
            if not os.path.exists(yol):
                try:
                    open(yol, "wb").write(tts(vid, METIN[rol], stability=0.45))
                except Exception as e:
                    print(rol, ad, "HATA", str(e)[:160]); continue
            x = oku_pcm(yol); a, b = konusma_araligi(x)
            metin, lp = stt(yol)
            oran = difflib.SequenceMatcher(None, sade(METIN[rol]), sade(metin)).ratio()
            harf = len(sade(METIN[rol]).replace(" ", ""))
            r = dict(rol=rol, ad=ad, id=vid, benzerlik=round(oran, 3), logprob=None if lp is None else round(lp, 3), perde=round(perde(x)),
                     tempo=round(harf / max(0.1, b - a), 1), sure=round(b - a, 2), sessizlik=round(duraklama(x), 2), stt=metin)
            sonuc[f"{rol}_{ad}"] = r
            print(f"{rol:6s} {ad:15s} benz {oran:.2f} lp {r['logprob']} perde {r['perde']:4d} Hz tempo {r['tempo']:5.1f} h/sn süre {r['sure']:5.2f} sessiz {r['sessizlik']:.2f} · {metin}", flush=True)
    json.dump(sonuc, open(os.path.join(TEST, "secim.json"), "a", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("kota:", abonelik())


if __name__ == "__main__":
    main()
