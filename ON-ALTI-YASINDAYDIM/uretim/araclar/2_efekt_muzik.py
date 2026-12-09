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
    # --- 5. bölüm ---
    "su_sicrama":     ("A heavy body breaking through thin river ice and plunging into freezing water, a loud crack, a big splash and gurgling, then silence, outdoors at night", 2.5, False),
    "kalabalik_gece": ("A crowd of village men and women hurrying down a snowy hillside at night with lanterns, urgent murmuring voices, crunching snow footsteps, wind, no music, no clear words", 12, True),
    "damla":          ("Slow single water drops dripping onto snow and an old wooden doorstep at night, quiet, close, eerie, faint wind, no music", 4.0, False),
    "anahtar_su":     ("A heavy ring of old iron keys thrown into a cold river, a jingle in the air and a deep plop into the water, outdoors, morning, quiet", 1.8, False),
    "okul_bahce":     ("Village schoolyard in spring morning, children laughing and playing far away, a hand bell ringing, birds, calm, no music", 12, True),
    # --- 4. bölüm ---
    "siva_dokulur":   ("Old dry lime plaster crumbling and falling off a stone wall in small chunks and dust onto a wooden floor, scratching with a metal spoon, close, silent room at night", 2.5, False),
    "kasik_dusme":    ("A small metal spoon dropping onto an old wooden floor, a sharp clink and a short rattle, then silence, close, quiet room", 1.2, False),
    "kese":           ("A small leather pouch full of old coins being handed over, heavy metallic coin jingle, close, quiet village doorway", 1.5, False),
    "buz_catlama":    ("Thick river ice cracking loudly and breaking at night, a deep groaning crack and a splash of freezing water, far away in a silent snowy valley, eerie", 3.0, False),
    "ciglik_uzak":    ("A single woman's scream far away across a snowy valley at night, echoing and fading, distant, terrifying, wind", 3.0, False),
    # --- 2. bölüm ---
    "bebek_aglama":   ("A newborn baby crying softly in the dark, thin weak wail from inside an old wooden cradle in a small silent stone room at night, slight room echo, eerie, no music", 3.0, False),
    "ninni_oda":      ("A young woman softly humming a slow sad wordless lullaby very close in a small silent stone room at night, breathy, intimate, tired, no words, no music", 12, True),
    "kapi_yumruk":    ("A young girl pounding desperately with her fists on a heavy old locked wooden door from the inside, several loud hard thuds, the door rattling on its hinges, close", 2.5, False),
    "dusus":          ("A young girl stumbling backwards and falling onto an old wooden floor with a soft thud and a sharp frightened gasp, an oil lamp rattling, close, quiet corridor at night", 1.4, False),
    "anahtar_halka":  ("A ring of heavy old iron keys jingling softly at a woman's waist as she walks slowly away down a stone corridor, metallic clinks, quiet, night", 2.0, False),
    "tepsi":          ("A round copper tray with small plates and a spoon being set down gently on a stone floor, soft metallic clink, quiet", 1.2, False),
    "tokmak":         ("Village women beating wet laundry with a wooden paddle on a flat stone by a mountain stream, rhythmic wet slapping thuds, water splashing", 3.0, False),
    "kilit_acilir":   ("An old iron key turning stiffly inside a rusty padlock, a heavy mechanical click and the shackle springing open, close, silent stone corridor", 1.6, False),
    "kilit_kapanir":  ("A heavy rusty iron padlock snapping shut with a loud hard metallic click on an old wooden door, then silence, close", 1.2, False),
    "dere":           ("A cold mountain stream in early spring flowing fast over stones, melting snow, gentle rushing water, a few distant birds, no music, no voices", 12, True),
    "besik":          ("An old wooden baby cradle rocking slowly by itself on a wooden floor, slow rhythmic creaking back and forth, eerie, silent dark room, no baby, no music", 8, True),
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
    # --- 2. bölüm ---
    "b5_acilis": ("Sudden shocking horror sting, cracking ice and a deep cold boom, then a low freezing drone and howling wind, a frozen river at night, terrifying, no vocals, cinematic", 16000),
    "b5_kacis":  ("Fast tense pulsing escape score, racing heartbeat drum, urgent strings, a girl running out of a mansion at night, then a warm swell when she meets her little sister, no vocals, cinematic", 34000),
    "b5_dere":   ("Big dark tense confrontation score on a frozen river at night, low drums, rising strings, a whole village with lanterns facing a cruel man, a mother recognizing her lost daughter, a huge breaking climax and then sudden silence, no vocals, cinematic", 62000),
    "b5_sabah":  ("Tender heartbreaking reunion score at dawn, soft kemenche and piano, a mother holding her lost daughter after nine years, two mothers holding hands, tears and warmth, no percussion, no vocals, cinematic", 44000),
    "b5_okul":   ("Hopeful gentle Anatolian folk melody on baglama and soft strings, a spring morning, a sixteen year old girl going back to school with her little sister, light and warm, no vocals, cinematic", 32000),
    "b5_son":    ("Dark minimal horror ending score, a cold low drone, slow single piano notes, faint dripping water and wind, wet footprints in the snow at night, unsettling hook, no vocals, cinematic", 20000),
    "b4_acilis": ("Sudden shocking horror sting, dry plaster crumbling, then a cold low drone and a faint distant frozen wind, a dark secret revealed on an old stone wall, terrifying, no vocals, cinematic", 16000),
    "b4_sabah":  ("Tense uneasy morning score in a cold stone mansion, ticking plucked strings and a low pulse, a desperate escape attempt, rising nervous tension, no vocals, cinematic", 36000),
    "b4_sir":    ("Heartbreaking slow kemenche and soft piano, an old woman confessing a secret she kept for ten years, snow falling, grief and tenderness, quiet, no percussion, no vocals, cinematic", 42000),
    "b4_babaevi":("Cold sad Anatolian kaval melody over a low drone, a poor village house doorway, a father selling his little daughter, quiet and heavy, slowly darkening, no percussion, no vocals, cinematic", 28000),
    "b4_aksam":  ("Slow suspense score at sunset, soft ticking strings and a faint hopeful motif that turns to dread, waiting for a locked door to open, then a sudden dark hit, no vocals, cinematic", 40000),
    "b4_dere":   ("Dark pulsing horror score, deep low heartbeat drum, cold high strings and howling wind, a woman dragged to a frozen river at night, two lanterns in the snow, rising dread, no vocals, cinematic", 50000),
    "b3_acilis": ("Sudden shocking horror sting, then a thin distant crying of a baby fading into a cold low drone, a slow creaking rhythm like a rocking cradle, an old locked stone room at night, terrifying, no vocals, cinematic", 18000),
    "b3_hikaye": ("Heartbreaking slow kemenche lament over a soft low string pad, a young mother telling how her newborn daughter was taken from her arms, deep grief, restrained, quiet, no percussion, no vocals, cinematic", 40000),
    "b3_disari": ("Uneasy Anatolian kaval melody in a cold mountain village morning, a little girl searching for her missing sister, sparse plucked strings, quiet suspicion, slowly darkening, no percussion, no vocals, cinematic", 30000),
    "b3_hilal":  ("Tender candlelit music box melody that slowly turns into rising strings and a deep swell, a shocking emotional revelation in the dark, goosebumps, no percussion, no vocals, cinematic", 32000),
    "b3_kapi":   ("Dark pulsing horror score, a slow heavy heartbeat pulse, low cello drones and cold high strings, a predator listening behind a locked door, rising dread, sudden loud swell at the end, no vocals, cinematic", 48000),
    "b2_acilis": ("Sudden shocking horror sting, then a low cold drone with a faint distorted female lullaby humming far away, slow heavy heartbeat, an old stone mansion corridor at night, terrifying, no vocals, cinematic", 18000),
    "b2_sabah":  ("Uneasy sparse morning score in a cold stone mansion, a few slow hesitant piano notes over a thin string pad, a sad kemenche note, secrets in the house, restrained tension, no percussion, no vocals, cinematic", 26000),
    "b2_dere":   ("Melancholic Anatolian kaval flute melody by a cold mountain stream in early spring, soft strings, slowly turning dark and uneasy as a terrible secret is whispered, low drone at the end, no percussion, no vocals, cinematic", 32000),
    "b2_berfin": ("Tender heartbreaking kemenche and soft piano melody, a little sister bringing hope to her older sister, warm and sad, emotional, slow, no percussion, no vocals, cinematic", 30000),
    "b2_oda":    ("Dark pulsing horror score, deep low heartbeat-like pulses that slowly quicken, cold high strings, a distorted music box lullaby motif, rising dread toward a terrifying reveal in a locked room, sudden loud swell, no vocals, cinematic", 55000),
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
