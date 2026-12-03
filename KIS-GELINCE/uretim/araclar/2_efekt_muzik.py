# -*- coding: utf-8 -*-
"""
KIŞ GELİNCE — Adım 2: Ses efektleri ve müzik (ElevenLabs)
Çıktı: ses/efekt/<ad>.mp3 , ses/muzik/<ad>.mp3
Kullanım: python3 araclar/2_efekt_muzik.py [ad ...]   (verilmezse eksikleri üretir)
"""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from el import efekt, istek, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EFEKT = {
    "motor_ic":       ("Inside an old minibus driving slowly on a bumpy mountain dirt road, low engine hum, light rattling of windows, no music", 7, True),
    "fren_cakil":     ("An old minibus slowing down and stopping on a gravel road, brakes squeak softly, tires crunching gravel, engine idling", 3, False),
    "dolmus_gider":   ("An old minibus turning around and driving away on a gravel road, engine sound fading into the distance", 4.5, False),
    "kargalar":       ("A few crows cawing in the distance in a quiet autumn mountain valley, light wind", 4, False),
    "ruzgar_dag":     ("Cold mountain wind ambience, soft gusts, lonely and slightly eerie, no music, no voices", 12, True),
    "balta":          ("Distant axe chopping firewood in a quiet village, three slow chops", 3, False),
    "surgu3":         ("Three heavy old iron door bolts slid shut one after another on a wooden door, clack, clack, clack, close up, dry room", 2.2, False),
    "ayak_toprak":    ("Footsteps of two people walking slowly on a dirt village path", 3, True),
    "tespih":         ("Prayer beads clicking softly in a man's hand, close up", 2.5, False),
    "soba":           ("Wood burning stove crackling softly in a quiet room, warm fire, no music", 10, True),
    "saat":           ("Old wall clock ticking loudly in a completely silent classroom", 5, True),
    "kalem":          ("Pencil drawing and shading on paper, close up", 3, False),
    "deklansor":      ("Smartphone camera shutter click", 1, False),
    "sis_orgu":       ("Knitting needles clicking softly and rhythmically", 3, True),
    "kapi_vurus3":    ("Three slow, soft knocks on an old wooden door at night, eerie, muffled", 2.5, False),
    "kapi_gicirti":   ("Old wooden door slowly creaking open, cold wind blowing in", 3, False),
    "kar_ruzgar":     ("Snowstorm wind howling through an open door, blizzard gusts", 4, False),
    "telefon_kopma":  ("Bad phone line static crackle, then a phone call disconnect beep beep beep", 2.5, False),
    "buz":            ("Thin ice crystals cracking and frost spreading on glass, delicate, crystalline, subtle and eerie", 2.5, False),
    "can_uzak":       ("A single small bell ringing very far away in the mountains at night, eerie, echoing", 4, False),
    "islik":          ("Thin eerie wind whistle through a window gap at night", 3.5, False),
    "gece":           ("Quiet cold night ambience in a remote mountain village, soft wind, very faint distant dog, no music", 12, True),
    "sinif":          ("Quiet small classroom room tone, children shifting in their wooden seats, chairs creak softly, no talking", 8, True),
    "kosu":           ("A child running away quickly on a dirt path", 2, False),
    "kapi_kapan":     ("An old wooden front door closing shut firmly", 1.5, False),
    "mont":           ("Putting on a winter coat quickly, fabric rustling, zipper", 1.5, False),
    "flas":           ("Soft cinematic shimmering whoosh with a cold glassy chime, for a flashback transition", 1.6, False),
    "boya_kalemi":    ("Crayon drawing quickly on paper, scribbling and coloring, close up", 4, False),
    "kar_ayak":       ("Small light footsteps crunching in fresh snow, walking away", 3, False),
    "perde":          ("Curtain being pulled closed on a rod", 1.2, False),
    "dolmus_kapi":    ("Sliding door of an old minibus opening and closing", 2, False),
    # --- 2. bölüm ---
    "zil":            ("An old brass school hand bell being rung for recess in a small village school, a few quick shakes", 3, False),
    "cocuk_kosu":     ("A small group of children rushing out of a wooden classroom, quick footsteps on wooden floor, chairs scraping, cheerful voices fading away", 3.5, False),
    "soguk_esinti":   ("A cold eerie draft of air whooshing softly through a silent room, faint ghostly breath, subtle and chilling", 3, False),
    "kalem_tik":      ("A pen ticking quick check marks in a paper notebook, close up, quiet room", 2.5, False),
    "kalp_atisi":     ("Slow heavy heartbeat, deep low thumps, tense and close, no music", 6, True),
    "koy_ogle":       ("Quiet remote mountain village square on a grey late autumn day, faint cold wind, a distant rooster, a dog far away, no music, no voices", 12, True),
    "kar_gece":       ("Heavy snowfall at night heard from inside a house, soft muffled snowstorm wind against the window, very quiet, no music", 12, True),
    "defter":         ("Turning a page of a paper school notebook, close up", 1.2, False),
}

MUZIK = {
    "m1_yol":    ("Minimal melancholic solo piano with a soft airy ambient pad, sparse gentle notes, a young teacher travelling to a remote mountain village in late autumn, curious and slightly uneasy, slow tempo, no percussion, no vocals, cinematic animation score", 34000),
    "m2_sinif":  ("Light warm music box and soft piano melody, innocent village classroom, gentle but with a subtle uneasy undertone, slow, quiet, no percussion, no vocals, animation score", 38000),
    "m3_ninni":  ("Slow sad lullaby played on a music box with soft strings, a painful childhood memory, wintery, haunting and tender, slightly eerie, no percussion, no vocals", 36000),
    "m4_gece":   ("Dark ambient drone with low strings and sparse deep piano notes, cold winter night in a remote mountain village, slowly rising tension, mysterious, light horror, no percussion, no vocals, cinematic", 66000),
    "m5_son":    ("Short mysterious music box motif, soft and sad, ending on a single held note, no percussion, no vocals", 8000),
    # --- 2. bölüm ---
    "e2_bulut":  ("Heavy slow ominous low strings and deep sparse piano notes, dark grey clouds descending over a remote mountain village, foreboding, light horror, no percussion, no vocals, cinematic animation score", 34000),
    "e2_nine":   ("Slow quiet Anatolian folk melody on a solo bowed kemenche with a soft low drone, an old stone village house lit by a wood stove at night, melancholic and slightly ominous, no percussion, no vocals", 40000),
    "e2_kapi":   ("Dark tense ambient score for a snowy night, a low pulse like a slow heartbeat, cold high strings, sparse eerie music box notes, slowly rising dread, light horror, no vocals, cinematic", 72000),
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
