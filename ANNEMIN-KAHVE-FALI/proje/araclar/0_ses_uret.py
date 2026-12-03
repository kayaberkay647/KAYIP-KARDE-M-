# -*- coding: utf-8 -*-
"""
ANNEMİN KAHVE FALI — 1. Bölüm
Adım 0: veri/replikler.json'daki tüm repliklerin sesini ElevenLabs ile üretir.

Her replik için:  ses/diyalog/ham/Lxx.mp3  +  Lxx.json (kelime zamanları)  +  ham/rapor.json (süreler)
Sonra: python3 1_zaman_kur.py && python3 2_ses_mix.py && node 3_render.js 4

Kullanım:
  python3 0_ses_uret.py              # eksik replikleri üretir
  python3 0_ses_uret.py L10 L11      # yalnız bunları yeniden üretir
  python3 0_ses_uret.py --hepsi      # hepsini yeniden üretir

Anahtar: ortamın ağ geçidi 'xi-api-key' başlığını kendisi ekler. Başka yerde çalıştırırken ELEVENLABS_API_KEY ver.
"""
import json, os, ssl, subprocess, sys, time, urllib.request, urllib.error, base64
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERI = json.load(open(os.path.join(KOK, "veri", "replikler.json"), encoding="utf-8"))
HAM = os.path.join(KOK, "ses", "diyalog", "ham")
MODEL = "eleven_v4"
CA = "/root/.ccr/ca-bundle.crt"
SSL_CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()


def istek(yol, govde=None, yontem="GET"):
    h = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"): h["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    for deneme in range(4):
        req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode() if govde is not None else None, headers=h, method=yontem)
        try:
            with urllib.request.urlopen(req, context=SSL_CTX, timeout=180) as r: return json.loads(r.read())
        except urllib.error.HTTPError as e:
            govde_hata = e.read().decode()[:300]
            if e.code in (429, 500, 502, 503) and deneme < 3: time.sleep(2 * (deneme + 1)); continue
            raise RuntimeError(f"HTTP {e.code}: {govde_hata}")


def kelimelere(al):
    """Karakter zamanlarından kelime zamanları."""
    ch, a, b = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, t0, t1 = [], "", None, None; etiket = False
    for c, s, e in zip(ch, a, b):
        if c == "[": etiket = True
        if etiket:
            if c == "]": etiket = False
            continue
        if c.isspace():
            if cur: out.append(dict(w=cur, t0=round(t0, 3), t1=round(t1, 3))); cur = ""
            continue
        if not cur: t0 = s
        cur += c; t1 = e
    if cur: out.append(dict(w=cur, t0=round(t0, 3), t1=round(t1, 3)))
    return out


def konusma_araligi(yol):
    """Dosyada gerçekten ses olan aralık (baştaki/sondaki sessizlik hariç) ve toplam süre."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32); e = np.abs(x) > 0.012
    if not e.any(): return 0.0, len(x) / 16000, len(x) / 16000
    return float(np.argmax(e) / 16000), float((len(x) - np.argmax(e[::-1])) / 16000), float(len(x) / 16000)


def main():
    os.makedirs(HAM, exist_ok=True)
    arg = sys.argv[1:]; hepsi = "--hepsi" in arg; secili = {a for a in arg if a.startswith("L")}
    rapor_yol = os.path.join(HAM, "rapor.json")
    rapor = json.load(open(rapor_yol)) if os.path.exists(rapor_yol) else {}
    ab = istek("/v1/user/subscription")
    kalan = ab["character_limit"] - ab["character_count"]
    print(f"ElevenLabs {ab['tier']}: kalan {kalan} karakter · model {MODEL}")
    for r in VERI["replikler"]:
        mp3 = os.path.join(HAM, r["id"] + ".mp3")
        if (secili and r["id"] not in secili) or (not secili and not hepsi and os.path.exists(mp3)): continue
        if kalan < len(r["tts"]) + 50: print("Karakter kotası bitti, duruldu."); break
        s = VERI["sesler"][r["kim"]]
        govde = {"text": r["tts"], "model_id": MODEL, "language_code": "tr",
                 "voice_settings": dict({"stability": s["stability"], "similarity_boost": s["similarity"], "style": s.get("style", 0.0), "use_speaker_boost": False}, **({"speed": r["hiz"]} if r.get("hiz") else {}))}
        try:
            d = istek(f"/v1/text-to-speech/{s['ses']}/with-timestamps?output_format=mp3_44100_128", govde, "POST")
        except RuntimeError as e:
            print(f"  {r['id']} HATA {e}"); continue
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        al = d.get("alignment") or d.get("normalized_alignment")
        kel = kelimelere(al) if al else []
        json.dump(kel, open(os.path.join(HAM, r["id"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
        bas, son, top = konusma_araligi(mp3)
        rapor[r["id"]] = dict(kim=r["kim"], tip=r["tip"], metin=r["metin"], bas=round(bas, 3), son=round(son, 3), sure=round(son - bas, 3), toplam=round(top, 3), kelime=len(kel))
        kalan -= len(r["tts"])
        print(f"  {r['id']} {r['kim']:6s} {r['tip']:5s} konuşma {son - bas:5.2f} sn  ({len(kel)} kelime)  «{r['metin'][:46]}»")
        json.dump(rapor, open(rapor_yol, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Bitti.")


if __name__ == "__main__":
    main()
