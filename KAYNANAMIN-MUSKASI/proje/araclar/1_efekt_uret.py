# -*- coding: utf-8 -*-
"""
KAYNANAMIN MUSKASI — Adım 1: ses efektlerini ve seri müziğini ElevenLabs ile üretir (önbellekli).

Çıktı: ses/efekt/<ad>.mp3   (seri boyunca ortak; bir kez üretilir, tüm bölümlerde kullanılır)
       ses/muzik/<ad>.mp3
Kullanım:
  python3 1_efekt_uret.py              # eksikleri üretir
  python3 1_efekt_uret.py makas kalem  # bunları yeniden üretir
"""
import json, os, ssl, sys, urllib.request

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SSL = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else ssl.create_default_context()

# ad: (açıklama, süre sn | None, istem bağlılığı)
EFEKTLER = {
    "kus_sabah":    ("Gentle morning birdsong heard through a closed bedroom window, quiet peaceful room tone", 12, 0.5),
    "kina_def":     ("Indoor Turkish henna night celebration: a group of women clapping rhythmically together with a frame drum (def), joyful, warm living room, no singing", 14, 0.6),
    "kina_ezgi":    ("A few women softly humming a slow sad traditional Anatolian folk melody together in a living room, wordless, intimate, distant", 14, 0.5),
    "kalabalik":    ("Many women chatting and laughing softly in a crowded living room, indoor ambience, no music", 12, 0.5),
    "altin":        ("A single gold coin placed into an open palm, small bright metallic clink, close up", 1.5, 0.7),
    "fisilti_dua":  ("An old woman quietly whispering a fast unintelligible incantation very close to the microphone, eerie, no clear words", 6, 0.6),
    "drone":        ("Low dark cinematic horror drone, slowly swelling tension, deep rumble, no melody", 15, 0.5),
    "stinger":      ("Sudden horror stinger: deep boom hit with a sharp dissonant string screech, then decay", 3.5, 0.6),
    "vurgu":        ("Soft low cinematic impact with a short reverse swell before it, suspense hit", 2.5, 0.6),
    "anahtar":      ("An old metal key turning in a wooden door lock, two mechanical clicks, quiet room", 2, 0.7),
    "kapi_kolu":    ("An old brass door handle slowly being pressed down from the other side, faint metallic creak, silent night room", 3, 0.7),
    "kapi_gicirti": ("An old wooden bedroom door slowly creaking open at night, long eerie creak", 3.5, 0.7),
    "kapi_vurma":   ("Knocking on a wooden bedroom door three times, quick friendly knocks", 1.6, 0.7),
    "saat":         ("Old wall clock ticking steadily in a silent dark room at night", 10, 0.6),
    "gece":         ("Quiet bedroom at night, faint wind outside the window, very distant dog barking once, low room tone", 14, 0.5),
    "makas":        ("Scissors slowly cutting through thick long hair, two slow crunchy snips, very close, silent room", 3, 0.7),
    "kalp":         ("Slow heavy heartbeat, muffled, close, tense", 6, 0.6),
    "kalem":        ("Pencil sketching quickly on rough paper, scratchy strokes, close up", 7, 0.7),
    "kumas":        ("Bed sheets and a duvet rustling as a young woman sits up quickly in bed", 2, 0.6),
    "adim":         ("Slow soft footsteps on an old wooden floor at night, four steps, someone approaching a bed", 3.5, 0.6),
    "gecis":        ("Soft dreamy cinematic whoosh transition with a faint shimmering chime, flashback", 2.5, 0.5),
    "nefes_korku":  ("A young woman's sharp frightened gasp, close up", 1.2, 0.6),
    "mum":          ("Several candles flickering, soft quiet crackle, close", 6, 0.5),
    "canta":        ("A cloth handbag bumping against a wooden door frame, soft thud with a rustle", 1.2, 0.6),
    # --- 2. ve 3. bölüm ---
    "davul_zurna":  ("Traditional Turkish wedding music outdoors: loud davul drum and zurna horn playing a festive folk tune on a street, crowd cheering in the background", 15, 0.6),
    "korna":        ("A Turkish wedding car convoy honking horns repeatedly on a street, festive", 5, 0.6),
    "su_dokme":     ("A bowl of water thrown onto stone pavement outdoors, one big splash", 2, 0.7),
    "tislama":      ("Eerie unnatural hissing and sizzling, like water turning into black tar, dark and creepy", 4, 0.6),
    "araba_ic":     ("Inside a moving car, steady road noise and engine hum, windows closed", 12, 0.5),
    "araba_kapi":   ("A car door closing firmly", 1.5, 0.7),
    "esik":         ("An old wooden threshold floorboard creaking loudly under a single footstep", 2, 0.7),
    "aksam":        ("Evening outside an old wooden house, cold wind, distant crows cawing, quiet village", 12, 0.5),
    "igne":         ("A needle and thread pulled slowly through satin fabric, soft close-up rustle", 4, 0.6),
    "dikis_kesme":  ("Small scissors snipping thread stitches in fabric, three quick snips, close up", 2.5, 0.7),
    "cekmece":      ("A wooden dresser drawer sliding open, small items rattling inside", 1.8, 0.7),
    "kagit":        ("Old folded paper being unfolded slowly, crinkling, close up", 2.5, 0.7),
    "alkis_dis":    ("People clapping and cheering outdoors at a Turkish wedding send-off, women ululating", 8, 0.6),
    "kapi_normal":  ("A wooden bedroom door opening quickly with a light creak", 1.5, 0.7),
}

MUZIK = {
    "tema": ("Slow haunting minimal theme for a Turkish horror drama: solo kanun plucking a sad minor-key Anatolian melody over soft dark string pads and a distant low drum, "
             "melancholic and eerie, sparse, no vocals, cinematic, ends quietly", 75000),
}


def istek(yol, govde):
    h = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        h["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode(), headers=h, method="POST")
    with urllib.request.urlopen(req, context=SSL, timeout=300) as r:
        return r.read()


def main():
    secili = set(sys.argv[1:])
    ed = os.path.join(KOK, "ses", "efekt"); md = os.path.join(KOK, "ses", "muzik")
    os.makedirs(ed, exist_ok=True); os.makedirs(md, exist_ok=True)
    for ad, (metin, sure, bag) in EFEKTLER.items():
        hedef = os.path.join(ed, ad + ".mp3")
        if os.path.exists(hedef) and ad not in secili: continue
        g = {"text": metin, "prompt_influence": bag, "model_id": "eleven_text_to_sound_v2"}
        if sure: g["duration_seconds"] = sure
        try:
            open(hedef, "wb").write(istek("/v1/sound-generation?output_format=mp3_44100_192", g)); print("efekt", ad)
        except urllib.error.HTTPError as e:
            print("HATA efekt", ad, e.code, e.read()[:300])
    for ad, (metin, ms) in MUZIK.items():
        hedef = os.path.join(md, ad + ".mp3")
        if os.path.exists(hedef) and ad not in secili: continue
        try:
            open(hedef, "wb").write(istek("/v1/music?output_format=mp3_44100_192", {"prompt": metin, "music_length_ms": ms, "model_id": "music_v1", "force_instrumental": True})); print("müzik", ad)
        except urllib.error.HTTPError as e:
            print("HATA müzik", ad, e.code, e.read()[:300])


if __name__ == "__main__":
    main()
