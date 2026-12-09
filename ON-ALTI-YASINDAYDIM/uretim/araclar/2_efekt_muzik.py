# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM — Adım 2: Ses efektleri ve müzik (ElevenLabs)
Çıktı: ses/efekt/<ad>.mp3 , ses/muzik/<ad>.mp3
Kullanım: python3 araclar/2_efekt_muzik.py [ad ...]   (verilmezse eksikleri üretir)
"""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from el import efekt, istek, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Diğer dizilerden kopyalananlar (ses/efekt): korku_vurus, yukselen, flas, kagit, kalp_atisi, kapi_vurma, kapi_kapan,
# kapi_gicirti (Kapıcı Dairesi) · ayak_toprak, tespih, cocuk_kosu, kargalar, ruzgar_dag, soba (Kış Gelince)
EFEKT = {
    # ad: (ElevenLabs açıklaması, süre sn, döngü mü)
    "asma_kilit":     ("An old rusty iron padlock rattling and knocking against a metal hasp on an old wooden door, shaken from the other side, creepy, close, silent stone corridor at night", 1.8, False),
    "kopek":          ("A single village dog barking a few times in the distance at dusk, mountain village, echo, no music", 2.5, False),
    "fincan":         ("A small porcelain Turkish coffee cup and saucer falling from a tray and shattering on a stone floor, close, quiet room", 1.6, False),
    "kagit_yirtma":   ("A sheet of paper being torn slowly in half and then torn again, close, quiet room", 2.0, False),
    "canta":          ("A canvas school bag full of books thrown down hard onto a dirt ground with a heavy thud, books shifting inside", 1.2, False),
    "araba_gider":    ("An old car engine starting and the car driving away slowly on a gravel dirt road, fading into the distance", 4.0, False),
    "kurt":           ("A lone wolf howling far away in the mountains at dusk, long mournful howl with echo, eerie, no music", 4.0, False),
    "ayak_koridor":   ("Slow hesitant barefoot footsteps on an old creaking wooden floor in a stone house corridor at night, quiet, tense", 3.0, False),
    "kosu_tahta":     ("A girl running fast barefoot on an old creaking wooden floor in a corridor, panicked breathing, close", 2.2, False),
    "sandik":         ("The heavy wooden lid of an old carved dowry chest creaking slowly open, long eerie wooden hinge creak, quiet room", 2.5, False),
    "lamba_ufle":     ("A single soft breath blowing out the flame of an old oil lamp, a short puff and a tiny flame flutter, then dead silence", 1.0, False),
    "konak_gece":     ("Old stone mansion at night in the mountains, cold wind moaning through window cracks, old wooden beams creaking now and then, very quiet, eerie, no music, no voices", 12, True),
    "gaz_lambasi":    ("The soft flutter and faint hiss of an old kerosene oil lamp flame burning in a silent room, close, subtle", 6, True),
    "ninni":          ("A woman softly humming a slow sad wordless lullaby, muffled behind a closed heavy wooden door in an old stone house at night, distant, eerie, haunting, no words", 12, True),
    "koy_sabah":      ("Mountain village morning in spring, birds chirping, a rooster crowing far away, distant sheep bells, a gentle stream, calm, no music, no voices", 12, True),
    "koy_aksam":      ("Mountain village at dusk, crickets starting, a distant dog, faint sheep bells far away, light wind, calm, no music, no voices", 12, True),
    "kina_kalabalik": ("Several women murmuring softly and quietly in a candlelit village house at a henna night, indistinct, no clear words, no music", 10, True),
    "dugun_kalabalik": ("Outdoor village wedding crowd, people cheering and clapping, women ululating, children shouting, festive, indistinct voices, no music", 10, True),
}

MUZIK = {
    # ad: (istem, süre ms)
    "m1_acilis": ("Dark minimal horror drone, low cello and a cold high string note, a faint detuned music box lullaby motif far away, an old stone mansion at night, slow, creeping dread, no percussion, no vocals, cinematic", 20000),
    "m2_okul":   ("Hopeful gentle Anatolian folk melody on baglama saz and kaval flute with soft strings, a sixteen year old girl dreaming of becoming a teacher in a mountain village in spring, warm and innocent, slow, no vocals, cinematic", 30000),
    "m3_baba":   ("Sad slow kemenche and duduk melody over a low string pad, a father deciding his daughter's fate in a village house at dusk, heavy, mournful, restrained, no percussion, no vocals, cinematic", 50000),
    "m4_kina":   ("Slow mournful Anatolian henna night lament, soft frame drum def heartbeat, a sad kemenche melody, wordless female humming in the distance, candlelight, bittersweet and sorrowful, no lyrics, cinematic", 30000),
    "m5_halay":  ("Loud festive traditional Anatolian wedding music, davul drum and zurna playing a fast halay dance rhythm outdoors, energetic, no vocals", 25000),
    "m6_konak":  ("Dark creeping ambient score for a cold stone mansion on a hill, low strings, a slow ticking pulse, a distant sad kemenche note, cold and oppressive, light horror, no vocals, cinematic", 40000),
    "m7_gece":   ("Dark horror night score, a faint detuned lullaby motif on a music box over low drones, a slow heartbeat pulse that tightens, cold high strings, rising dread toward a terrifying discovery, a sudden swell near the end, no vocals, cinematic", 60000),
    "m8_son":    ("Short sad eerie music box lullaby motif with a single kemenche note, soft, ending on a held note, no percussion, no vocals", 9000),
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
