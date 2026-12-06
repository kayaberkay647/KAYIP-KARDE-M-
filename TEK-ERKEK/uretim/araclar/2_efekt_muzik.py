# -*- coding: utf-8 -*-
"""
TEK ERKEK — Adım 2: ses efektleri ve müzik (ElevenLabs)
Çıktı: ses/efekt/<ad>.mp3 , ses/muzik/<ad>.mp3
Kullanım: python3 araclar/2_efekt_muzik.py [ad ...]   (verilmezse eksikleri üretir)
"""
import os, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from el import efekt, istek, abonelik

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EFEKT = {
    # ad: (açıklama, süre sn, döngü)
    "whoosh":     ("Fast clean cinematic whoosh transition swipe, short, modern documentary motion graphics", 1.0, False),
    "vurus":      ("Deep punchy cinematic impact hit with sub bass boom and short dark reverb tail, trailer title hit", 2.5, False),
    "sayac":      ("Fast digital counter numbers ticking and rolling, electronic clicking data readout, short", 2.0, False),
    "glitch":     ("Short digital glitch stutter with electronic static burst, sci-fi interface error", 1.0, False),
    "hapsirik":   ("A man sneezing loudly once inside a quiet subway train car, close", 1.5, False),
    "haber":      ("Television breaking news alert sting, urgent electronic news intro hit with short synth swell", 2.5, False),
    "tv_kalabalik": ("Many overlapping television news broadcasts at once, muffled news anchors talking, chaotic, no music", 5, True),
    "kalp":       ("Slow deep human heartbeat, close, thumping, tense, no music", 6, True),
    "kalp_hizli": ("Fast racing human heartbeat pounding, panic, close, no music", 5, True),
    "monitor":    ("Hospital heart rate monitor beeping steadily then speeding up, electronic beeps", 4, False),
    "motor":      ("A single motorcycle starting and riding away fast down an empty city street, passing by", 4, False),
    "market":     ("Empty supermarket room tone with fluorescent light buzz and refrigerator hum, eerie, no music, no voices", 8, True),
    "hirilti":    ("A low inhuman raspy breathing growl of a creature waking up, close, horror", 2.5, False),
    "telsiz":     ("Walkie talkie radio static crackle with a push to talk click and squelch, short", 2.0, False),
    "telsiz_hisirti": ("Continuous soft radio static hiss and faint crackle from a walkie talkie in a quiet room, no voices", 6, True),
    "kapi_vurma": ("Three slow knocks on a wooden apartment door at night, quiet echoing stairwell, close", 2.5, False),
    "sehir_bos":  ("Empty abandoned city ambience in daytime, wind blowing through streets, distant crows, no traffic, eerie, no music", 10, True),
    "gece_surusu": ("Distant inhuman crowd hum and moaning of thousands of creatures at night in a city, low droning, horror ambience, no music", 10, True),
    "ugultu":     ("A rising terrifying roar of a huge approaching horde of creatures, many inhuman voices growing louder, horror", 5, False),
    "tik":        ("Soft user interface click pop, short, clean", 0.5, False),
    "kilit_sesi": ("A small metal peephole cover sliding open on an apartment door, quiet, close", 1.2, False),
    "nefes":      ("A man holding his breath, then a slow shaky quiet exhale, tense, close", 3, False),
    "riser":      ("Dark tense cinematic riser building up quickly with strings and synth, ending abruptly, short", 3, False),
}

MUZIK = {
    "m1_gerilim": ("Dark suspenseful documentary underscore for a viral storytelling video, pulsing low synth bass in eighth notes, ticking hi hat, "
                   "subtle cinematic strings, mysterious and tense, steady tempo around 100 bpm, builds slightly, no vocals", 75000),
    "m2_son":     ("Tense thriller underscore that slowly builds to a climax, pulsing dark synth bass, heartbeat-like kick drum, rising strings and "
                   "brass swells, anxious, dramatic, ending with a sudden hit and silence, no vocals", 60000),
    "m3_soru":    ("Short suspenseful choice moment music, soft ticking clock pulse with a dark pad and a curious synth motif, loopable, no vocals", 15000),
}


def uret_efekt(ad):
    yol = os.path.join(KOK, "ses", "efekt", ad + ".mp3")
    if os.path.exists(yol): return ad, "var"
    a, s, d = EFEKT[ad]
    open(yol, "wb").write(efekt(a, s, 0.5, d))
    return ad, "üretildi"


def uret_muzik(ad):
    yol = os.path.join(KOK, "ses", "muzik", ad + ".mp3")
    if os.path.exists(yol): return ad, "var"
    prompt, ms = MUZIK[ad]
    b = istek("/v1/music?output_format=mp3_44100_192", {"prompt": prompt, "music_length_ms": ms, "model_id": "music_v1"}, "POST", ham=True, zaman=600)
    open(yol, "wb").write(b)
    return ad, "üretildi"


def _guvenli(f, a):
    try: return f(a)
    except Exception as e: return a, "HATA " + str(e)[:300]


def main():
    os.makedirs(os.path.join(KOK, "ses", "efekt"), exist_ok=True)
    os.makedirs(os.path.join(KOK, "ses", "muzik"), exist_ok=True)
    secili = [a for a in sys.argv[1:] if not a.startswith("--")]
    for ad in secili:
        for k in ("efekt", "muzik"):
            p = os.path.join(KOK, "ses", k, ad + ".mp3")
            if os.path.exists(p): os.remove(p)
    print("kota:", abonelik())
    with ThreadPoolExecutor(2) as ex:
        for ad, d in ex.map(lambda a: _guvenli(uret_efekt, a), [a for a in EFEKT if not secili or a in secili]): print("efekt", ad, d, flush=True)
        for ad, d in ex.map(lambda a: _guvenli(uret_muzik, a), [a for a in MUZIK if not secili or a in secili]): print("müzik", ad, d, flush=True)
    print("kota:", abonelik())


if __name__ == "__main__":
    main()
