# -*- coding: utf-8 -*-
"""
MERDİVENDEKİ YAĞ — 1. Bölüm
Adım 0: bolum01.json'daki replikleri ElevenLabs (Eleven v4) ile seslendirir.

Her replik için DENEME_SAYISI kayıt üretilir. Her kayıt ElevenLabs konuşmadan-metne (Scribe) ile geri
okunur; metni en doğru okuyan, eşitlikte doğal konuşma hızına en yakın olan seçilir.
Çıktı: ses/diyalog/elevenlabs/L01.mp3 … (+ denemeler/ ve rapor.json)

Kullanım:
  python3 0_elevenlabs_uret.py            # eksik replikleri üretir
  python3 0_elevenlabs_uret.py L17 L19     # yalnız bu replikleri yeniden üretir
Anahtar: ELEVENLABS_API_KEY ortam değişkeni ya da ortamın bağlı anahtarı (vekil sunucu ekler).
"""
import json, os, re, ssl, subprocess, sys, unicodedata, uuid, urllib.request, urllib.error
from difflib import SequenceMatcher

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SENARYO = json.load(open(os.path.join(KOK, "bolum01.json"), encoding="utf-8"))
CIKTI = os.path.join(KOK, "ses", "diyalog", "elevenlabs")
DENEME = os.path.join(CIKTI, "denemeler")
DENEME_SAYISI = 2
CA = "/root/.ccr/ca-bundle.crt"
SSL_CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()

def basliklar(ek=None):
    h = {"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}
    if ek: h.update(ek)
    return h

def tts(r, yol):
    s = SENARYO["sesler"][r["kim"]]
    govde = {"text": f'{r["etiket"]} {r["metin"]}', "model_id": SENARYO["model"], "language_code": "tr",
             "voice_settings": {"stability": s["stability"], "similarity_boost": s["similarity"]}}
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{s["id"]}?output_format=mp3_44100_128',
                                 data=json.dumps(govde).encode(), headers=basliklar({"Content-Type": "application/json"}), method="POST")
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=180) as y: open(yol, "wb").write(y.read())

def stt(yol):
    b = "----s" + uuid.uuid4().hex
    parca = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in (("model_id", "scribe_v1"), ("language_code", "tur"), ("tag_audio_events", "false"))]
    parca.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + open(yol, "rb").read() + b"\r\n")
    parca.append(f"--{b}--\r\n".encode())
    req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=b"".join(parca),
                                 headers=basliklar({"Content-Type": f"multipart/form-data; boundary={b}"}), method="POST")
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=180) as y: return json.loads(y.read())["text"]

def sade(s):
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = re.sub(r"\[[^\]]*\]", " ", s)
    s = "".join(c for c in s if c.isalnum() or c.isspace())
    return " ".join(s.split())

def konusma_suresi(yol):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); e = np.abs(x) > 0.01
    return float((len(x) - np.argmax(e[::-1]) - np.argmax(e)) / 16000) if e.any() else 0.0

def main():
    os.makedirs(DENEME, exist_ok=True)
    secili = set(sys.argv[1:])
    rapor_yol = os.path.join(CIKTI, "rapor.json")
    rapor = json.load(open(rapor_yol, encoding="utf-8")) if os.path.exists(rapor_yol) else {}
    for r in [x for x in SENARYO["akis"] if "kim" in x]:
        hedef = os.path.join(CIKTI, r["id"] + ".mp3")
        if (secili and r["id"] not in secili) or (not secili and os.path.exists(hedef)): continue
        onceki = rapor.get(r["id"], {}).get("denemeler", [])
        adaylar = []
        for k in range(DENEME_SAYISI):
            yol = os.path.join(DENEME, f'{r["id"]}_{len(onceki) + k}.mp3')
            try: tts(r, yol)
            except urllib.error.HTTPError as e: print(f'  {r["id"]} HATA {e.code}: {e.read().decode()[:200]}'); break
            okunan = stt(yol)
            benz = SequenceMatcher(None, sade(okunan), sade(r["metin"])).ratio()
            sure = konusma_suresi(yol)
            hiz = len(sade(r["metin"]).replace(" ", "")) / max(sure, 0.3)   # harf/sn (Türkçe doğal ~12–15)
            adaylar.append(dict(dosya=os.path.basename(yol), okunan=okunan, benzerlik=round(benz, 3), sure=round(sure, 2), hiz=round(hiz, 1)))
            print(f'  {r["id"]} {r["kim"]:6s} #{k}: {sure:.2f} sn  benzerlik {benz:.2f}  hız {hiz:.1f}  «{okunan}»')
        if not adaylar: continue
        en_iyi = max(adaylar, key=lambda a: (round(a["benzerlik"], 2), -abs(a["hiz"] - 13.5)))
        subprocess.run(["cp", os.path.join(DENEME, en_iyi["dosya"]), hedef])
        rapor[r["id"]] = dict(kim=r["kim"], metin=r["metin"], etiket=r["etiket"], secilen=en_iyi["dosya"], sure=en_iyi["sure"],
                              benzerlik=en_iyi["benzerlik"], denemeler=onceki + [a["dosya"] for a in adaylar], adaylar=adaylar)
        json.dump(rapor, open(rapor_yol, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    dusuk = [k for k, v in rapor.items() if v["benzerlik"] < 0.9]
    if dusuk: print("Metni tam okunmayan (yeniden üret):", dusuk)

if __name__ == "__main__":
    main()
