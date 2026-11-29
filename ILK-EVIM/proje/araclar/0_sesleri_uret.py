# -*- coding: utf-8 -*-
"""
İLK EVİM — Adım 0: Replikleri ElevenLabs (Eleven v4) ile zaman damgalı üretir.

Metinler: senaryo/ElevenLabs-Seslendirme-Metni.md (tek kaynak)
Çıktı:    ses/diyalog/eleven/Lxx.mp3 + Lxx.json (harf zamanları) + rapor.json
          ses/diyalog/eleven/denemeler/  (bütün denemeler)

Kullanım:
  python3 0_sesleri_uret.py              # eksik replikleri üretir
  python3 0_sesleri_uret.py L07 L20      # yalnız bu replikleri yeniden üretir (yeni deneme ekler)
  python3 0_sesleri_uret.py --say        # yalnız karakter sayısını ve kalan kotayı gösterir
Anahtar: ELEVENLABS_API_KEY ortam değişkeni ya da ortamın ağ geçidinde kayıtlı anahtar.
"""
import base64, json, os, re, ssl, subprocess, sys, urllib.request, urllib.error
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METIN = os.path.join(os.path.dirname(KOK), "senaryo", "ElevenLabs-Seslendirme-Metni.md")
CIKTI = os.path.join(KOK, "ses", "diyalog", "eleven")
DENEME = os.path.join(CIKTI, "denemeler")
MODEL = "eleven_v4"
SESLER = {  # rol → (ses ID, stability, similarity)
    "ANNE":       ("gyxPK6bLXQAkBSCeAKvk", 0.40, 0.80),  # Sultan
    "BABA":       ("tILIOdKERNNbBHVEXk7I", 0.50, 0.80),  # Hasan Yasin
    "HEMSIRE":    ("xyqF3vGMQlPk3e7yA4DI", 0.50, 0.80),  # Ahu
    "ELIF":       ("oPC5I9GKjMReiaM29gjY", 0.40, 0.80),  # Gökçe Deniz
    "ELIF_COCUK": ("oPC5I9GKjMReiaM29gjY", 0.35, 0.75),
    "ELIF_BEBEK": ("oPC5I9GKjMReiaM29gjY", 0.30, 0.70),
}
HIZLAR = [1.0, 1.07, 1.14]  # "en fazla" süreyi aşan replik bu hızlarla yeniden denenir
CA = "/root/.ccr/ca-bundle.crt"
SSL_CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()

def istek(yol, govde=None, yontem="GET"):
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode() if govde else None, headers=h, method=yontem)
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=240) as r:
        return json.loads(r.read())

def replikler():
    s = open(METIN, encoding="utf-8").read()
    pat = re.compile(r"\*\*(L\d\d) — ([A-Z_]+)\*\* · sahne (\d+) · en fazla ([\d.]+) sn[^\n]*\n```\n(.*?)\n```", re.S)
    return [dict(id=a, rol=b, sahne=int(c), enfazla=float(d), metin=e.strip()) for a, b, c, d, e in pat.findall(s)]

def konusma_suresi(yol):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); e = np.abs(x) > 0.01
    return float((len(x) - np.argmax(e[::-1]) - np.argmax(e)) / 16000) if e.any() else 0.0

def uret(r, no, hiz):
    vid, st, si = SESLER[r["rol"]]
    vs = {"stability": st, "similarity_boost": si}
    if hiz != 1.0: vs["speed"] = hiz
    govde = {"text": r["metin"], "model_id": MODEL, "voice_settings": vs, "language_code": "tr"}
    d = istek(f"/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_192", govde, "POST")
    yol = os.path.join(DENEME, f"{r['id']}_{no}.mp3")
    open(yol, "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"alignment": d.get("alignment"), "normalized_alignment": d.get("normalized_alignment"), "metin": r["metin"], "hiz": hiz},
              open(yol[:-4] + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    return yol

def main():
    os.makedirs(DENEME, exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    R = replikler()
    abone = istek("/v1/user/subscription")
    kalan = abone["character_limit"] - abone["character_count"]
    print(f"{len(R)} replik, toplam {sum(len(r['metin']) for r in R)} karakter · kota: {abone['character_count']}/{abone['character_limit']} (kalan {kalan})")
    if "--say" in sys.argv: return
    rapor_yol = os.path.join(CIKTI, "rapor.json")
    rapor = json.load(open(rapor_yol, encoding="utf-8")) if os.path.exists(rapor_yol) else {}
    for r in R:
        hedef = os.path.join(CIKTI, r["id"] + ".mp3")
        if (args and r["id"] not in args) or (not args and os.path.exists(hedef)): continue
        onceki = rapor.get(r["id"], {}).get("denemeler", [])
        denemeler = []
        for k, hiz in enumerate(HIZLAR):
            if kalan < len(r["metin"]) + 40: print("Karakter kotası yetmiyor, duruldu."); break
            try: yol = uret(r, len(onceki) + k, hiz)
            except urllib.error.HTTPError as e:
                print(f"  {r['id']} HATA {e.code}: {e.read().decode()[:300]}"); break
            kalan -= len(r["metin"])
            sure = konusma_suresi(yol); denemeler.append((yol, sure))
            print(f"  {r['id']} {r['rol']:10s} deneme {len(onceki) + k}: {sure:.2f} sn (en fazla {r['enfazla']}) hız {hiz}")
            if sure <= r["enfazla"]: break
        if not denemeler: continue
        uygun = [d for d in denemeler if d[1] <= r["enfazla"]] or [min(denemeler, key=lambda d: d[1])]
        sec = uygun[0]
        subprocess.run(["cp", sec[0], hedef]); subprocess.run(["cp", sec[0][:-4] + ".json", hedef[:-4] + ".json"])
        rapor[r["id"]] = dict(rol=r["rol"], metin=r["metin"], secilen=os.path.basename(sec[0]), sure=round(sec[1], 2), enfazla=r["enfazla"],
                              denemeler=onceki + [os.path.basename(d[0]) for d in denemeler])
        json.dump(rapor, open(rapor_yol, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    abone = istek("/v1/user/subscription")
    print(f"Bitti. Kota: {abone['character_count']}/{abone['character_limit']}")

if __name__ == "__main__":
    main()
