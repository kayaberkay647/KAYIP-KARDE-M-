# -*- coding: utf-8 -*-
"""
MERDİVENDEKİ YAĞ — 1. Bölüm
Adım 0b: ses efektlerini (ElevenLabs Sound Effects) ve bölüm müziğini (ElevenLabs Music) üretir.

Müzik tek parça olarak, sahnelere göre zamanlanmış bölümlerle (composition plan) üretilir; böylece
gerilim/yas/duygu geçişleri videodaki sahne sınırlarına denk gelir. Bölüm süreleri zaman.js'ten okunur.
Çıktı: ses/efekt/*.mp3, ses/muzik/bolum_01_muzik.mp3
Kullanım:  python3 0b_efekt_muzik_uret.py            (var olanları atlar)
           python3 0b_efekt_muzik_uret.py muzik dusme (yalnız bunları yeniden üretir)
"""
import json, os, re, ssl, sys, urllib.request, urllib.error

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EFEKT = os.path.join(KOK, "ses", "efekt"); MUZIK = os.path.join(KOK, "ses", "muzik")
CA = "/root/.ccr/ca-bundle.crt"
CTX = ssl.create_default_context(cafile=CA) if os.path.exists(CA) else ssl.create_default_context()

EFEKTLER = {  # ad: (açıklama, süre sn)
  "dusme":        ("A woman tumbling down a wooden staircase in an old house at night: several heavy body thuds on wooden steps, creaking wood, then a final thud on the floor. Close, realistic, no music.", 2.0),
  "kahkaha":      ("A faint, distant woman's soft sinister giggle echoing down a dark wooden hallway of an old house at night. Eerie, quiet, reverberant, no music.", 2.0),
  "kapi_gicirti": ("An old heavy wooden door upstairs slowly creaking shut, long creak, then a soft latch click. Old house at night, reverberant.", 3.0),
  "kosan_cocuk":  ("A small child running quickly in socks across an old wooden floor, light hurried footsteps, a few floorboard creaks.", 2.0),
  "merdiven_iner":("A man hurrying down creaky wooden stairs, heavy fast footsteps on old wooden steps, then stopping abruptly.", 2.5),
  "gece_ev":      ("Quiet old wooden mansion at night: very soft wind outside the windows, an old pendulum clock ticking slowly in the hall, occasional faint wood creaks. Calm, eerie room tone, no music.", 22.0),
  "yag_el":       ("Fingers pressing into a thin layer of sticky cooking oil on a wooden step, a soft wet slick squelch, then fingers lifting off.", 1.5),
  "vurus":        ("A deep cinematic boom impact with a long dark reverb tail, horror trailer hit, low frequency.", 3.0),
  "yatak":        ("A man lying down heavily on an old bed, mattress springs creak, blanket rustling as he turns his back.", 2.0),
  "lamba":        ("A small bedside wall lamp switch click in a quiet bedroom.", 0.5),
  "yatak_odasi":  ("Quiet bedroom at night room tone, faint distant wind, a soft clock ticking in another room, very calm.", 22.0),
  "ani":          ("Eerie memory flashback whoosh: a reversed reverberant swell followed by slow oil drops dripping onto wood, echoing, dreamlike.", 2.5),
  "sabah":        ("Morning in an old house kitchen and dining room: birds chirping softly outside an open window, distant street, quiet clinking of tea glasses and cutlery. Calm ambience.", 22.0),
  "aksama":       ("A woman slowly limping across a wooden floor in slippers, uneven footsteps, one foot dragging slightly.", 3.0),
  "kasik":        ("A metal spoon dropped onto a ceramic plate, sharp clatter, quiet dining room.", 1.0),
  "masa_vurma":   ("A hand slamming hard and flat onto a wooden dining table, plates and tea glasses rattle and clink.", 1.5),
  "silme":        ("Someone scrubbing wooden stairs with a wet cloth, rhythmic wiping strokes, water dripping into a metal bucket.", 4.0),
  "yasli_adim":   ("Slow footsteps of an elderly woman in soft slippers walking on an old wooden floor, a few floorboard creaks.", 4.0),
  "kapi_kapanir": ("A wooden interior door closing softly with a click in a quiet house.", 1.5),
  "gunduz_ev":    ("Quiet old house hall during the day: faint birds outside, slow clock ticking, very calm room tone, no music.", 22.0),
  "gerilim":      ("Dark suspenseful cinematic tension bed: low sustained cello drone with a slow ticking clock pulse and faint high trembling strings, gradually rising and building in intensity for the entire duration, continuous with no silence, no drums.", 12.0),
  "kalem":        ("A child drawing quickly with a wax crayon on paper, scribbling and coloring sounds, close and intimate.", 9.0),
}

def istek(yol, govde, dosya):
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode(),
                                 headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}, method="POST")
    with urllib.request.urlopen(req, context=CTX, timeout=600) as y: open(dosya, "wb").write(y.read())

def zaman():
    s = open(os.path.join(KOK, "animasyon", "veri", "zaman.js"), encoding="utf-8").read()
    Z = json.loads(re.search(r"window\.ZAMAN = (\{.*?\});", s).group(1)); T = float(re.search(r"TOPLAM_SURE = ([\d.]+)", s).group(1))
    return Z, T

def muzik_plani():
    Z, T = zaman()
    sinir = [0, Z["B02"]["son"], Z["B03"]["son"], Z["B06"]["son"] + 0.6, Z["B09"]["bas"], Z["B13"]["bas"], T]
    ms = [int(round((b - a) * 1000)) for a, b in zip(sinir, sinir[1:])]
    ms[-1] = int(round(T * 1000)) - sum(ms[:-1])
    bolum = [
      ("Dusus ve gerilim", ["dark suspense", "low sustained cello drone", "sparse dissonant piano notes", "subtle slow heartbeat pulse in the low end", "slowly building tension", "sudden dark orchestral swell at the very end"], ["upbeat", "drums"]),
      ("Yas", ["sad solo piano", "mourning", "slow and sparse", "soft reverb"], ["drums", "tension"]),
      ("Yatak odasi", ["intimate emotional piano with soft warm strings", "heartbreaking and tender", "quiet", "in the last third it turns eerie and hushed with high trembling strings"], ["drums", "loud"]),
      ("Kahvalti", ["uneasy morning", "light plucked strings and muted piano", "awkward family tension", "subtle and restrained", "a sudden stop then a lonely sad piano line"], ["drums", "happy"]),
      ("Gunduz gerilim", ["suspenseful", "slow ticking pizzicato ostinato", "low strings crescendo", "ominous", "builds to a dark climax at the end"], ["drums", "happy"]),
      ("Bitis", ["gentle eerie music box lullaby", "childlike", "mysterious", "fades out"], ["drums", "orchestra"]),
    ]
    return {"positive_global_styles": ["cinematic underscore for an animated Turkish family mystery drama", "instrumental", "emotional", "subtle, leaves room for dialogue"],
            "negative_global_styles": ["vocals", "singing", "choir", "edm", "rock", "drums"],
            "sections": [{"section_name": n, "positive_local_styles": p, "negative_local_styles": q, "duration_ms": d, "lines": []} for (n, p, q), d in zip(bolum, ms)]}

def main():
    os.makedirs(EFEKT, exist_ok=True); os.makedirs(MUZIK, exist_ok=True)
    secili = set(sys.argv[1:])
    for ad, (metin, sure) in EFEKTLER.items():
        yol = os.path.join(EFEKT, ad + ".mp3")
        if (secili and ad not in secili) or (not secili and os.path.exists(yol)): continue
        try: istek("/v1/sound-generation?output_format=mp3_44100_128", {"text": metin, "duration_seconds": sure, "prompt_influence": 0.6}, yol); print("efekt:", ad)
        except urllib.error.HTTPError as e: print("HATA", ad, e.code, e.read().decode()[:200])
    yol = os.path.join(MUZIK, "bolum_01_muzik.mp3")
    if (secili and "muzik" in secili) or (not secili and not os.path.exists(yol)):
        plan = muzik_plani()
        json.dump(plan, open(os.path.join(MUZIK, "muzik_plani.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        try: istek("/v1/music?output_format=mp3_44100_192", {"composition_plan": plan, "model_id": "music_v1"}, yol); print("müzik tamam")
        except urllib.error.HTTPError as e: print("HATA müzik", e.code, e.read().decode()[:400])

if __name__ == "__main__":
    main()
