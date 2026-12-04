# -*- coding: utf-8 -*-
"""
MİLYONLUK SORU — 1. Bölüm
Adım 0: 28 repliği ElevenLabs (Eleven v4) ile seslendirir; karakter zamanlarını da kaydeder (dudak senkronu için).

Metinler ve duygu etiketleri: senaryo/ElevenLabs-Seslendirme-Metni.md (tek kaynak, oradan okunur)
Çıktı: ses/diyalog/elevenlabs/L01.mp3 … L28.mp3  +  L01.json … (karakter hizalaması)  +  rapor.json
       denemeler/ klasöründe tüm denemeler

Kullanım:
  python3 0_elevenlabs_uret.py              # eksik replikleri üretir
  python3 0_elevenlabs_uret.py L05 L24      # yalnız bu replikleri yeniden üretir
Anahtar: ELEVENLABS_API_KEY ortam değişkeni ya da ortamın ağ anahtarı (proxy ekler).
"""
import base64, json, os, re, ssl, subprocess, sys, urllib.request, urllib.error
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METIN = os.path.join(os.path.dirname(KOK), "senaryo", "ElevenLabs-Seslendirme-Metni.md")
CIKTI = os.path.join(KOK, "ses", "diyalog", "elevenlabs")
DENEME = os.path.join(CIKTI, "denemeler")
MODEL = "eleven_v4"
# Karakter → (ses ID, stability, similarity). 30 bölüm boyunca değiştirme.
SESLER = {
    "TARIK":  ("1dvsL0mGOM4XxvWIPmFg", 0.5, 0.85),   # Mustafa Çınar (Türkçe, kalın, olgun)
    "HASAN":  ("j82ax9yhzfYwq9lDvRWL", 0.5, 0.80),   # Bedel - Baba (Kadir Kayışcı)
    "ZEYNEP": ("oPC5I9GKjMReiaM29gjY", 0.5, 0.80),   # Bedel v2 - Zehra (Gökçe Deniz)
}
DENEME_SAYISI = 3
HIZLAR = [1.0, 1.06, 1.12]
SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else ssl.create_default_context()


def istek(yol, govde=None, yontem="GET"):
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode() if govde else None, headers=h, method=yontem)
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=240) as r:
        return json.loads(r.read())


def replikler():
    s = open(METIN, encoding="utf-8").read()
    pat = re.compile(r"\*\*(L\d\d) — ([^*]+)\*\* · başlar ([\d:.]+) · hedef ([\d.]+) sn · \**en fazla ([\d.]+) sn\**.*?```\n(.*?)\n```", re.S)
    out = []
    for a, b, c, d, e, f in pat.findall(s):
        kim = b.split("(")[0].strip()
        dk, sn = c.split(":")
        out.append(dict(id=a, kim=kim, t=int(dk) * 60 + float(sn), hedef=float(d), enfazla=float(e), metin=f.strip()))
    return out


def konusma_suresi(yol):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    e = np.abs(x) > 0.01
    if not e.any(): return 0.0
    return float((len(x) - np.argmax(e[::-1]) - np.argmax(e)) / 16000)


def uret(r, no, hiz):
    vid, st, si = SESLER[r["kim"]]
    vs = {"stability": st, "similarity_boost": si}
    if hiz != 1.0: vs["speed"] = hiz
    govde = {"text": r["metin"], "model_id": MODEL, "voice_settings": vs, "language_code": "tr"}
    d = istek(f"/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_192", govde, "POST")
    yol = os.path.join(DENEME, f"{r['id']}_{no}.mp3")
    open(yol, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d.get("alignment") or {}, open(yol[:-4] + ".json", "w"), ensure_ascii=False)
    return yol


def main():
    os.makedirs(DENEME, exist_ok=True)
    secili = set(sys.argv[1:])
    rapor_yol = os.path.join(CIKTI, "rapor.json")
    rapor = json.load(open(rapor_yol)) if os.path.exists(rapor_yol) else {}
    abone = istek("/v1/user/subscription")
    print(f"ElevenLabs: {abone['character_count']}/{abone['character_limit']} karakter kullanılmış · model {MODEL}")
    for r in replikler():
        hedef_dosya = os.path.join(CIKTI, r["id"] + ".mp3")
        if (secili and r["id"] not in secili) or (not secili and os.path.exists(hedef_dosya)): continue
        onceki = rapor.get(r["id"], {}).get("denemeler", [])
        denemeler = []
        for k in range(DENEME_SAYISI):
            hiz = HIZLAR[k]
            try: yol = uret(r, len(onceki) + k, hiz)
            except urllib.error.HTTPError as e:
                print(f"  {r['id']} HATA {e.code}: {e.read().decode()[:200]}"); break
            sure = konusma_suresi(yol); denemeler.append((yol, sure, hiz))
            print(f"  {r['id']} {r['kim']:6s} deneme {k + 1}: {sure:.2f} sn (hedef {r['hedef']}, en fazla {r['enfazla']}) hız {hiz}")
            if sure <= r["enfazla"]: break
        if not denemeler: continue
        uygun = [d for d in denemeler if d[1] <= r["enfazla"]] or denemeler
        en_iyi = min(uygun, key=lambda d: abs(d[1] - r["hedef"]))
        subprocess.run(["cp", en_iyi[0], hedef_dosya])
        subprocess.run(["cp", en_iyi[0][:-4] + ".json", hedef_dosya[:-4] + ".json"])
        rapor[r["id"]] = dict(kim=r["kim"], t=r["t"], metin=r["metin"], secilen=os.path.basename(en_iyi[0]), sure=round(en_iyi[1], 2),
                              hedef=r["hedef"], enfazla=r["enfazla"], hiz=en_iyi[2], sigiyor=bool(en_iyi[1] <= r["enfazla"]),
                              denemeler=onceki + [os.path.basename(d[0]) for d in denemeler])
        json.dump(rapor, open(rapor_yol, "w"), ensure_ascii=False, indent=1)
    abone = istek("/v1/user/subscription")
    print(f"Bitti. ElevenLabs: {abone['character_count']}/{abone['character_limit']} karakter")
    sigmayan = [k for k, v in rapor.items() if not v["sigiyor"]]
    if sigmayan: print("Süre sınırını aşan:", sigmayan)


if __name__ == "__main__":
    main()
