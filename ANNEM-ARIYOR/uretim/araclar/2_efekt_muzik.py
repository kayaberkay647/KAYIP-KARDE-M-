# -*- coding: utf-8 -*-
"""
ANNEM ARIYOR — Adım 2: Ses efektleri ve müzik (ElevenLabs)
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
EFEKT = {
    # ad: (ElevenLabs açıklaması, süre sn, döngü mü)
    "titresim":       ("A smartphone vibrating loudly on a wooden bedside table in a silent dark bedroom at night, buzzing in repeated bursts, close, no ringtone", 4.0, False),
    "zil_ninni":      ("A smartphone ringtone playing a slow sad music box lullaby melody from a small phone speaker in a silent dark house at night, slightly tinny, eerie, repeating", 6.0, False),
    "parazit":        ("Phone call line static and soft crackling interference, distant hiss and faint digital glitches, eerie, quiet", 6.0, True),
    "hat_kesildi":    ("A mobile phone call suddenly disconnecting, a short digital click followed by three quick busy tone beeps, then silence", 1.6, False),
    "mesaj":          ("A single soft smartphone message notification chime in a silent dark room at night, close", 1.0, False),
    "anahtar":        ("A key slowly sliding into a front door lock and turning, the lock clicking open, then the door handle pressing down, quiet house at night, tense", 2.4, False),
    "arama_tonu":     ("An outgoing phone call ringback tone heard through a phone earpiece, a long beep repeating slowly, quiet room", 4.0, False),
    "taziye":         ("Quiet condolence gathering in a living room, several people murmuring softly and sadly, tea glasses and spoons clinking gently, indistinct, no clear words, no music", 12, True),
    "gece_ev":        ("A silent family house at night, an old wall clock ticking slowly, a faint refrigerator hum, distant wind outside, very quiet, eerie, no music, no voices", 12, True),
    "mezarlik":       ("A windswept hillside cemetery on a grey overcast day, cold wind through cypress trees, a few distant crows, quiet, mournful, no music, no voices", 12, True),
    "baykus":         ("A single owl hooting twice in the dark outside a house at night, distant, eerie, no music", 3.0, False),
}

MUZIK = {
    # ad: (istem, süre ms)
    "m1_acilis": ("Dark minimal horror drone, a cold high violin note, a faint detuned music box lullaby far away, a phone ringing in an empty dark house at three in the morning, slow creeping dread, no percussion, no vocals, cinematic", 22000),
    "m2_cenaze": ("Sad slow ney flute and soft string pad, a funeral on a grey windy day, grief, quiet mourning, restrained, a hint of unease underneath, no percussion, no vocals, cinematic", 30000),
    "m3_taziye": ("Low tense minimal piano notes over a dark string drone, a quiet condolence evening in a house full of secrets, whispered warnings, slow, uneasy, light horror, no vocals, cinematic", 40000),
    "m4_ege":    ("A slow detuned children's music box lullaby in a dark child's bedroom at night, eerie, innocent and wrong, soft low drone underneath, no vocals, cinematic", 25000),
    "m5_mesaj":  ("Tense pulsing low synth drone with a slow heartbeat, a phone screen glowing in the dark, someone is typing, dread tightening, sparse, no vocals, cinematic", 30000),
    "m6_gece":   ("Dark horror score at night, a faint detuned music box lullaby motif over low drones, a slow heartbeat pulse that tightens, cold high strings, rising dread toward a terrifying family secret, a sudden swell near the end, no vocals, cinematic", 60000),
    "m8_son":    ("Short sad eerie music box lullaby motif, soft, slightly detuned, ending on a held note, no percussion, no vocals", 9000),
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
