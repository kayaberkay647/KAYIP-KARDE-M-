# -*- coding: utf-8 -*-
"""
YAYLADA AYAK İZİ — Adım 2: Ses efektleri ve müzik (ElevenLabs)
Çıktı: ses/efekt/<ad>.mp3 , ses/muzik/<ad>.mp3
Kullanım: python3 araclar/2_efekt_muzik.py [ad ...]   (verilmezse eksikleri üretir)
"""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from el import efekt, istek, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 16 Yaşındaydım'dan kopyalananlar (ses/efekt): korku_vurus, yukselen, flas, kalp_atisi, kapi_gicirti, kapi_kapan,
# ayak_koridor, kargalar, ruzgar_dag, ninni
# Diğer dizilerden kopyalananlar (ses/efekt): korku_vurus, yukselen, flas, kalp_atisi, kapi_gicirti, kargalar, ruzgar_dag (Annem Arıyor)
# soba, kar_gece, buz, soguk_esinti, kar_ayak, kar_ruzgar (Kış Gelince) · kurt, gaz_lambasi, lamba_ufle, konak_gece, ayak_koridor (16 Yaşındaydım)
# telsiz_hisirti (Tek Erkek)
EFEKT = {
    # ad: (ElevenLabs açıklaması, süre sn, döngü mü)
    "tipi":        ("Violent mountain blizzard at night outside a lonely wooden house, howling gusting wind, snow hissing against wooden walls, deep and cold, no music, no voices", 12, True),
    "yayla_gun":   ("Vast silent snowy mountain plateau in winter daytime, cold steady wind over snow, distant pine trees creaking, a far away crow, lonely and still, no music, no voices", 12, True),
    "kar_adim":    ("Slow heavy single bare footsteps sinking into deep fresh snow one at a time, a soft crunch and compress, long pauses between steps, very close, nobody breathing, eerie silence, no wind, no music", 6, False),
    "araba_gelir": ("An old car slowly driving up a snowy mountain dirt road, tires crunching on snow and gravel, then stopping and the engine turning off, then a car door opening", 5, False),
    "damla_tahta": ("Slow single drops of cold water dripping onto an old wooden floor in a silent dark room at night, close, sparse, eerie", 8, True),
    "yorgan":      ("A thick heavy wool quilt rustling slowly as something small moves underneath it, close, silent dark room, creepy", 3, False),
    "nefes_cam":   ("A slow cold breath exhaled very close against a frozen window pane from outside, faint fogging hiss, intimate and eerie, silence after", 3, False),
    "kurek_kar":   ("A metal shovel scraping and digging into packed snow outside a wooden house on a cold quiet morning, a few strokes", 3, False),
    "radyo_ac":    ("An old transistor radio being switched on with a click, then tuning static whine and crackle settling, close, small room", 2, False),
}

MUZIK = {
    # ad: (istem, süre ms)
    "m1_acilis": ("Cold minimal horror drone like freezing wind, a low sustained cello, a very slow deep heartbeat pulse, a thin icy high string, eerie and empty, slowly tightening, no melody, no percussion, no vocals, cinematic", 22000),
    "m2_yayla":  ("Melancholic slow Black Sea kemenche melody over a cold airy string pad, a family arriving at a lonely snowy highland house, beautiful but uneasy, a shadow of dread underneath, no percussion, no vocals, cinematic", 45000),
    "m3_tipi":   ("Dark ambient night score for a blizzard on a mountain plateau, low rumbling drones, wind-like strings rising and falling, sparse deep piano notes, isolated and ominous, light horror, no percussion, no vocals, cinematic", 40000),
    "m4_sabah":  ("Bleak cold winter morning, sparse slow solo piano notes with long silences and a faint high string drone, quiet unease, something is wrong, no percussion, no vocals, cinematic", 24000),
    "m5_gece2":  ("Tense horror underscore, a slow low pulse like footsteps, cold high harmonics, faint detuned music box notes, creeping dread rising, sudden swell at the end, no vocals, cinematic", 34000),
    "m6_iz":     ("Ominous slow low strings and a sparse deep piano, a cold grey morning discovering footprints that circle the house, quiet growing fear, no percussion, no vocals, cinematic", 32000),
    "m7_son":    ("Dark horror score for a silent winter night in a wooden house, a faint slow broken lullaby on a music box over low drones, a soft heartbeat pulse that slowly tightens, cold whispers of strings, dread rising toward a terrifying reveal, no vocals, cinematic", 60000),
    "m8_son":    ("Short sad eerie music box lullaby motif with a single cold Black Sea kemenche note, soft, ending on a held note, no percussion, no vocals", 9000),
}


def uret_efekt(ad):
    yol = os.path.join(KOK, "ses", "efekt", ad + ".mp3")
    if os.path.exists(yol): return ad, "var"
    aciklama, sure, dongu = EFEKT[ad]
    open(yol, "wb").write(efekt(aciklama, sure, etki=0.6, dongu=dongu))
    return ad, "üretildi"


def uret_muzik(ad):
    yol = os.path.join(KOK, "ses", "muzik", ad + ".mp3")
    if os.path.exists(yol): return ad, "var"
    prompt, ms = MUZIK[ad]
    b = istek("/v1/music?output_format=mp3_44100_192",
              {"prompt": prompt, "music_length_ms": ms, "model_id": "music_v1"}, "POST", ham=True, zaman=600)
    open(yol, "wb").write(b)
    return ad, "üretildi"


def main():
    os.makedirs(os.path.join(KOK, "ses", "efekt"), exist_ok=True)
    os.makedirs(os.path.join(KOK, "ses", "muzik"), exist_ok=True)
    secili = [a for a in sys.argv[1:] if not a.startswith("--")]
    for ad in secili:
        for klasor in ("efekt", "muzik"):
            p = os.path.join(KOK, "ses", klasor, ad + ".mp3")
            if os.path.exists(p): os.remove(p)
    ef = [a for a in EFEKT if not secili or a in secili]
    mz = [a for a in MUZIK if not secili or a in secili]
    print("kota:", abonelik())
    with ThreadPoolExecutor(1 if "--sirali" in sys.argv else 2) as ex:
        for ad, d in ex.map(lambda a: _guvenli(uret_efekt, a), ef): print("efekt", ad, d, flush=True)
        for ad, d in ex.map(lambda a: _guvenli(uret_muzik, a), mz): print("müzik", ad, d, flush=True)
    print("kota:", abonelik())


def _guvenli(f, a):
    try: return f(a)
    except Exception as e: return a, "HATA " + str(e)[:300]


if __name__ == "__main__":
    main()
