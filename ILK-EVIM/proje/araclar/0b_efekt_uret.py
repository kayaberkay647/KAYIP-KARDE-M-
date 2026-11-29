# -*- coding: utf-8 -*-
"""
İLK EVİM — Adım 0b: Sentezlemesi zor ses efektlerini ElevenLabs Sound Effects ile üretir.
Çıktı: ses/efekt/<ad>.mp3 (varsa yeniden üretilmez). Diğer efektler 3_ses_mix.py içinde sentezlenir.
Kullanım: python3 0b_efekt_uret.py [ad ...]
"""
import json, os, ssl, sys, urllib.request

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, "ses", "efekt")
CA = "/root/.ccr/ca-bundle.crt"
SSL_CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()
EFEKTLER = {  # ad → (açıklama, süre sn)
    "bebek_ilk_aglama": ("A newborn baby's first cries right after birth in a quiet hospital delivery room, close and realistic, no music", 6.0),
    "horlama":          ("A man snoring softly and peacefully in bed at night, slow gentle breaths, quiet bedroom, no music", 6.0),
    "bebek_kikirdama":  ("A happy toddler giggling and laughing playfully, close, indoors, no music", 3.0),
    "okul_bahcesi":     ("Primary school yard in the morning, many children chattering and playing in the distance, birds chirping, no music", 9.0),
    "okul_zili":        ("An old electric school bell ringing in a school corridor for two seconds", 3.0),
    "kapi_kapanma":     ("A wooden apartment front door closing firmly with a latch click, indoor hallway", 2.0),
    "otobus_kalkis":    ("An intercity coach bus at a station releasing its air brakes with a hiss, diesel engine revving and slowly driving away", 8.0),
    "otogar_ortam":     ("Busy evening bus terminal ambience, distant crowd murmur, idling bus engines, rolling suitcase wheels, no announcements, no music", 8.0),
    "kaplar":           ("Plastic food storage containers and a ceramic pot being set down on a kitchen counter, clinking, a fridge door opening", 3.0),
    "bebek_agu":        ("A newborn baby cooing and making tiny soft sleepy sounds, very close and quiet, no music", 4.0),
}

def uret(ad, metin, sure):
    govde = {"text": metin, "duration_seconds": sure, "prompt_influence": 0.55}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=json.dumps(govde).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")})
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=240) as r:
        open(os.path.join(CIKTI, ad + ".mp3"), "wb").write(r.read())

if __name__ == "__main__":
    os.makedirs(CIKTI, exist_ok=True)
    secili = sys.argv[1:] or list(EFEKTLER)
    for ad in secili:
        if not sys.argv[1:] and os.path.exists(os.path.join(CIKTI, ad + ".mp3")): continue
        metin, sure = EFEKTLER[ad]
        try: uret(ad, metin, sure); print("tamam:", ad)
        except Exception as e: print("HATA:", ad, e, getattr(e, "read", lambda: b"")()[:200])
