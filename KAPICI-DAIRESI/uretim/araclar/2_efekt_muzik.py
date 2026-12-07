# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — Adım 2: Ses efektleri ve müzik (ElevenLabs)
Çıktı: ses/efekt/<ad>.mp3 , ses/muzik/<ad>.mp3
Kullanım: python3 araclar/2_efekt_muzik.py [ad ...]   (verilmezse eksikleri üretir)
"""
import os, sys, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from el import efekt, istek, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EFEKT = {
    # ad: (ElevenLabs açıklaması, süre sn, döngü mü)
    "tik":            ("A single sharp mechanical click of an old apartment stairwell timer light push button, followed by the faint electric buzz of a bulb turning on, echoing marble stairwell, close", 1.5, False),
    "tik_son":        ("An old stairwell timer light switching off with a dry mechanical click, the bulb hum stops, then silence in an echoing marble stairwell", 1.5, False),
    "supurge":        ("Slow steady broom strokes sweeping marble stairs at night, echoing empty apartment stairwell, distant, no voices", 5, True),
    "paspas":         ("A wet mop sloshing in a metal bucket, wringing water, then mopping a wet marble floor, echoing stairwell at night", 4.5, False),
    "damla":          ("Slow water drops dripping onto a wet marble floor in a silent echoing stairwell", 5, True),
    "kalorifer":      ("Old cast iron radiator ticking, knocking and gurgling as hot water flows through old pipes, quiet room at night", 6, True),
    "kazan":          ("Old coal boiler furnace roaring low in a basement, deep rumble, fire crackling inside an iron furnace, no music", 12, True),
    "kurek":          ("A metal shovel scraping into a pile of coal and throwing it into a burning furnace, clattering coal, close", 3, False),
    "zincir":         ("A metal door chain rattling on an old apartment door, close", 1.5, False),
    "sehir_gun":      ("Old Istanbul neighborhood street ambience on a sunny afternoon, distant seagulls, light traffic far away, a faint distant street vendor, no music", 12, True),
    "taksi":          ("A yellow taxi trunk closing, car door shut, then the taxi driving away down a narrow cobblestone street", 4, False),
    "koli":           ("Cardboard moving boxes being dropped and dragged on a wooden floor, close", 2.5, False),
    "merdiven":       ("Footsteps of a woman climbing marble apartment stairs carrying a heavy box, breathing, echoing stairwell", 4, False),
    "demir_kapi":     ("A heavy old green iron basement door slowly creaking open, long rusty metal hinge groan, echoing basement", 3.5, False),
    "anahtar":        ("A bunch of keys jingling, then a key turning in an old apartment door lock and the door opening", 2.5, False),
    "posta":          ("A small brass mailbox door squeaking open, a few envelopes sliding out", 2, False),
    "kagit":          ("Unfolding an old crumpled paper note, close", 1.5, False),
    "buzdolabi":      ("Pulling an old refrigerator away from a wall, scraping on the kitchen floor, bottles clinking inside", 2.5, False),
    "poset":          ("A plastic garbage bag rustling as it is picked up and tied, close", 2, False),
    "ekmek_poset":    ("A paper bakery bag with warm bread rustling as it is taken off a door handle", 1.8, False),
    "apartman_gece":  ("Very quiet old apartment building at night, faint distant city hum, a refrigerator humming softly, room tone, no music, no voices", 12, True),
    "bodrum":         ("Dark basement ambience, low electrical hum, slow water dripping from old pipes, a distant boiler rumble, eerie, no music, no voices", 12, True),
    "mirilti":        ("An old man softly humming a slow sad wordless Anatolian folk melody to himself, far away in an echoing marble stairwell at night, no words", 9, False),
    "korku_vurus":    ("Deep cinematic horror impact boom with a long dark reverb tail", 3, False),
    "yukselen":       ("Eerie rising tension riser, reversed reverb whoosh building up, horror trailer, short", 2.5, False),
    "kombi":          ("A wall mounted gas combi boiler clicking and igniting with a soft whoosh, then humming", 2.5, False),
    "saat_gece":      ("An old wall clock ticking in a completely silent apartment at night, close", 6, True),
    # ---- 2. bölüm ----
    "sabah_kus":      ("Morning birds chirping outside an open window of a quiet old apartment bedroom, sparrows, faint distant city, calm, no music", 10, True),
    "lavabo":         ("Water running from an old tap into a ceramic sink, hands scrubbing hard under the water with soap, close, bathroom", 4, False),
    "kayit_bip":      ("A smartphone camera starting video recording, a short electronic double beep, quiet room", 1.2, False),
    "cizirti":        ("Harsh digital video glitch and static noise burst, distorted phone microphone crackle, short", 2, False),
    "kukreme":        ("An old iron furnace door banging open and a huge fire roaring up with a deep whoosh, flames bursting, basement", 3, False),
    "kosu":           ("A woman running fast up echoing marble apartment stairs in slippers at night, heavy breathing", 3.5, False),
    "basinc":         ("An old boiler pressure gauge creaking, pipes groaning and hot steam hissing under pressure, metallic, basement", 3, False),
    "kapi_aralik":    ("An old apartment door opening a few centimeters and stopping against a door chain with a metallic clack, close", 1.5, False),
    # 3. bölüm
    "kapi_vurma":     ("Three slow firm knocks with knuckles on an old wooden apartment door, echoing marble stairwell, then silence", 2.5, False),
    "telefon_zil":    ("An old mobile phone ringing with a simple generic electronic ring tone, in a quiet apartment hallway, close", 2.5, False),
    "kilit":          ("A large old iron key being inserted into a heavy rusty iron door lock and turning with a loud mechanical clunk, basement, close", 2, False),
    "komur_kayma":    ("A pile of coal sliding and collapsing, coal lumps rolling and clattering on a stone floor, a shovel digging into coal, dark basement", 4, False),
    "demir_carpma":   ("A heavy iron basement door slamming shut with a loud metallic bang and long echo, dark basement", 2.5, False),
    "demir_vurma":    ("A woman banging her fists desperately on a heavy iron door, muffled metallic thuds, echoing basement", 3, False),
    "fener":          ("A small smartphone flashlight being switched off with a tiny click, then silence", 1, False),
    "komurluk":       ("Enclosed tight coal cellar room tone, muffled roaring furnace behind a brick wall, faint coal crackling, hot and claustrophobic, no music, no voices", 12, True),
    # 4. bölüm
    "ates_merdiven":  ("A wave of fire light and heat creeping up an old marble stairwell, low roaring flames, crackling, wood creaking from heat, rising whoosh, no music", 3.5, False),
    "sicak_kapi":     ("An old wooden apartment door heating up, wood crackling and ticking, faint smoke hiss from under the door, tense, close", 3, False),
    # 5. bölüm
    "keceli":         ("A thick felt tip marker writing a number on a plastic garbage bag, squeaky marker strokes, close, quiet room", 1.5, False),
    "ates_sonme":     ("A huge furnace fire suddenly dying out, a burst of hot steam hissing, embers crackling out, iron cooling and ticking, then deep silence, basement", 4, False),
    "ruh_isilti":     ("Soft magical shimmering chime, gentle airy whoosh fading upward, calm and warm, ethereal, subtle", 3, False),
    # 2. sezon 1. bölüm
    "asansor":        ("Inside a small modern elevator cabin moving, steady low electric motor hum, faint cable whir, subtle mechanical rumble, no music, no voices", 12, True),
    "ding":           ("A single clean elevator arrival chime ding, soft bell tone with short decay, quiet echoing hallway", 1.5, False),
    "asansor_kapi":   ("Stainless steel automatic elevator doors sliding open with a smooth mechanical whoosh and soft thud, quiet hallway", 2.2, False),
    "asansor_kapan":  ("Stainless steel automatic elevator doors sliding closed with a smooth mechanical whoosh and a soft metal thud", 2.2, False),
    "alkis":          ("A few neighbors politely applauding in an apartment lobby, a pair of scissors cutting a ribbon, small cheerful crowd, short", 3, False),
    "floresan":       ("A flickering fluorescent tube light buzzing and crackling with electrical ticks, inside a small elevator cabin, eerie", 4, True),
    "surukleme":      ("Something heavy in a plastic garbage bag being slowly dragged across a floor above, muffled through the ceiling, creepy, quiet stairwell", 3.5, False),
    "hat_kesilme":    ("A phone call suddenly cutting off with a crackle of static, followed by three short beeps of a dropped call tone", 2, False),
    "kilit_kucuk":    ("A small key sliding into a little lock on an elevator control panel and turning with a crisp click", 1.5, False),
    "bavul":          ("A rolling suitcase being pulled across a marble floor of an apartment lobby, wheels clicking over tiles, an iron entrance door opening", 3.5, False),
}

MUZIK = {
    # ad: (istem, süre ms)
    "k1_tema":   ("Light acoustic guitar with soft pizzicato strings and a gentle clarinet, a young woman moving into an old Istanbul apartment building, curious, warm and slightly quirky with a subtle mysterious undertone, slow tempo, no percussion, no vocals, animation score", 30000),
    "k2_gece":   ("Dark minimal ambient drone with low cello and a faint ticking pulse, an old apartment stairwell at three in the morning, quiet creeping tension, light horror, no percussion, no vocals, cinematic", 50000),
    "k3_sabah":  ("Slow nostalgic melody on a solo baglama saz with a soft string pad, an old Istanbul apartment in the morning, the kindness of a caretaker who died long ago, warm but eerie and sad, no percussion, no vocals", 42000),
    "k4_not":    ("Sparse mysterious solo piano with soft low strings, finding an old note left by a missing previous tenant, unsettling, slow, quiet, light horror, no percussion, no vocals", 40000),
    "k5_bodrum": ("Dark tense ambient score for a night in an old apartment building, a low pulse like a slow heartbeat, deep cello, distant metallic scrapes, cold high strings, slowly rising dread towards a basement furnace, light horror, no vocals, cinematic", 75000),
    "k6_son":    ("Short mysterious music box motif with a faint baglama note, soft and eerie, ending on a single held note, no percussion, no vocals", 9000),
    # ---- 2. bölüm ----
    "k7_ninni":  ("Slightly detuned music box playing a slow childlike lullaby over a soft low pad, a child's crayon drawing of something he should not have seen, innocent but eerie, light horror, no percussion, no vocals", 40000),
    "k8_defter": ("Tense low pizzicato strings and a slow ticking clock pulse with dark muted piano notes, a nervous building manager hiding an old ledger, suspense, light horror, no vocals, cinematic", 40000),
    "k9_kazan":  ("Dark driving horror score in an old coal boiler room, a deep heartbeat drum pulse slowly accelerating, low brass and cello, metallic scrapes, rising dread, a sudden swell near the end, no vocals, cinematic", 60000),
    # 3. bölüm
    "k11_kapici": ("Tense determined dark score for a young woman doing her first night shift as the caretaker of a cursed apartment building, low pulsing strings, slow ticking clock rhythm, muted brass, building suspense, light horror, no vocals, cinematic", 45000),
    "k12_final": ("Warm bittersweet finale theme, a solo baglama saz melody over soft strings and a gentle piano, a tired old caretaker ghost finally at peace, hopeful and sad, slow, no percussion, no vocals, cinematic", 60000),
    # 2. sezon
    "k13_asansor": ("Cheerful cheesy bossa nova elevator music with soft electric piano and light brushed drums, polite and bright but slightly off and detuned, as if something is wrong, no vocals", 40000),
    "k14_altinci": ("Dark ambient horror score in an elevator rising to a floor that should not exist, a low mechanical drone, slow cold strings, faint detuned music box note, a distant furnace rumble returning, rising dread, no percussion, no vocals, cinematic", 75000),
    "k10_komurluk": ("Claustrophobic dark ambient horror score inside a coal cellar, slow breathing-like swells of low strings and a muffled distant furnace rumble, a faint detuned music box note returning, tension slowly tightening, no percussion, no vocals, cinematic", 60000),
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
