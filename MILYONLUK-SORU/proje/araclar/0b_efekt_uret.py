# -*- coding: utf-8 -*-
"""
MİLYONLUK SORU — 1. Bölüm
Adım 0b: Stüdyo ses efektlerini ve müzik parçalarını ElevenLabs ile üretir.
  - Efektler: /v1/sound-generation (alkış, gülme, "ooo", doğru cevap, kilit, vuuş, jenerik vuruşu ...)
  - Müzik:    /v1/music (jenerik, hafif fon, gerilim, hatıra)
Çıktı: ses/sfx/<ad>.mp3 (varsa yeniden üretmez). Kalp atışı ve oda tonu 2_ses_mix.py'de sentezlenir.

Kullanım:  python3 0b_efekt_uret.py            # eksikleri üretir
           python3 0b_efekt_uret.py gulus ooo  # yalnız bunları yeniden üretir
"""
import json, os, ssl, sys, urllib.request, urllib.error

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIKTI = os.path.join(KOK, "ses", "sfx")
SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt") if os.path.exists("/root/.ccr/ca-bundle.crt") else ssl.create_default_context()

# ad: (istem, süre sn, istem bağlılığı)
EFEKTLER = {
    "spot":          ("A single heavy theatre spotlight switching on in a dark empty TV studio, loud mechanical clunk, short electric hum", 2.0, 0.6),
    "jenerik_vurus": ("TV game show logo reveal sting: huge orchestral brass and timpani hit with shimmering synth sparkle, triumphant, short", 4.0, 0.5),
    "alkis_buyuk":   ("Large TV studio audience bursting into enthusiastic applause and cheering, a few whistles, game show", 7.0, 0.5),
    "alkis_kisa":    ("Warm short applause from a TV studio audience, about two hundred people clapping, then fading", 3.5, 0.5),
    "gulus":         ("TV studio audience laughing warmly together at a joke, natural crowd laughter, then settling", 3.0, 0.5),
    "gulus_hafif":   ("TV studio audience soft light chuckle, small crowd giggle", 2.0, 0.5),
    "sendeleme":     ("A man in leather shoes stumbling on a wooden stage step, foot scuff and a light thump, quick recovery", 1.5, 0.6),
    "ding_dogru":    ("Game show correct answer sound: bright rising bell chime with sparkle, positive, clean", 2.0, 0.6),
    "merdiven":      ("Short bright ascending synth blip, prize level up, game UI", 1.0, 0.6),
    "yumruk_masa":   ("A fist banging once on a thick glass table, firm thump with a short glass rattle", 1.2, 0.6),
    "soru_gelis":    ("Game show question reveal: deep synth whoosh rising into a soft shimmering pad hit", 2.0, 0.5),
    "isik_karar":    ("TV studio lights dimming down with a deep low electric power-down hum and a bass drop", 2.5, 0.5),
    "joker_tik":     ("Short game show button click with a sparkly glitter accent, joker activated", 1.2, 0.6),
    "vuus":          ("Fast airy whoosh swoosh, two items disappearing, game show 50:50 effect", 1.3, 0.6),
    "hatira_gir":    ("Soft dreamy harp glissando with a gentle shimmer, entering a memory flashback", 2.5, 0.5),
    "hatira_cik":    ("Soft reverse shimmer whoosh returning from a dream, gentle", 1.5, 0.5),
    "kilit":         ("Game show final answer lock-in sound: deep electronic thud with a short tense rising tone", 2.0, 0.6),
    "ooo":           ("A TV studio audience reacting with a long worried 'ooooh' sound together, suspenseful crowd gasp", 2.5, 0.6),
    "seyirci_nefes": ("A tense TV studio audience holding its breath, quiet murmur fading to silence", 3.0, 0.5),
    "flas":          ("Reverse cymbal swell rising quickly into a bright impact, then silence", 2.2, 0.6),
    "bitis_vurus":   ("One deep cinematic boom hit with a long dark reverb tail, cliffhanger ending", 5.0, 0.6),
}
# ad: (istem, süre ms)
MUZIKLER = {
    "muzik_jenerik": ("Instrumental TV quiz show opening theme, epic and glamorous: orchestral brass fanfare, strings, timpani, modern synth pulse, ends with a big hit. No vocals.", 12000),
    "muzik_fon":     ("Instrumental light, playful TV quiz show background music, bouncy pizzicato strings, soft synth pulse, warm and fun, steady tempo 110 bpm, loopable, no vocals, no big hits.", 30000),
    "muzik_gerilim": ("Instrumental TV quiz show suspense underscore: low dark synth drone, slow ticking clock pulse, soft deep heartbeat-like bass, rising tension, sparse, no melody, no vocals, loopable.", 60000),
    "muzik_hatira":  ("Instrumental gentle emotional piano melody, warm nostalgic family memory, soft strings, slow, tender, no vocals.", 15000),
}


def post(yol, govde):
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")}
    req = urllib.request.Request("https://api.elevenlabs.io" + yol, data=json.dumps(govde).encode(), headers=h, method="POST")
    with urllib.request.urlopen(req, context=SSL_CTX, timeout=600) as r:
        return r.read()


def main():
    os.makedirs(CIKTI, exist_ok=True)
    secili = set(sys.argv[1:])
    for ad, (istem, sure, bag) in EFEKTLER.items():
        yol = os.path.join(CIKTI, ad + ".mp3")
        if (secili and ad not in secili) or (not secili and os.path.exists(yol)): continue
        try:
            ses = post("/v1/sound-generation?output_format=mp3_44100_192", {"text": istem, "duration_seconds": sure, "prompt_influence": bag, "model_id": "eleven_text_to_sound_v2"})
            open(yol, "wb").write(ses); print(f"  efekt {ad}: {len(ses) // 1024} KB")
        except urllib.error.HTTPError as e:
            print(f"  efekt {ad} HATA {e.code}: {e.read().decode()[:300]}")
    for ad, (istem, ms) in MUZIKLER.items():
        yol = os.path.join(CIKTI, ad + ".mp3")
        if (secili and ad not in secili) or (not secili and os.path.exists(yol)): continue
        try:
            ses = post("/v1/music?output_format=mp3_44100_192", {"prompt": istem, "music_length_ms": ms, "model_id": "music_v1"})
            open(yol, "wb").write(ses); print(f"  müzik {ad}: {len(ses) // 1024} KB")
        except urllib.error.HTTPError as e:
            print(f"  müzik {ad} HATA {e.code}: {e.read().decode()[:300]}")


if __name__ == "__main__":
    main()
