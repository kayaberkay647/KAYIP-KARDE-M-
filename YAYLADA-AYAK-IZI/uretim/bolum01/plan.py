# -*- coding: utf-8 -*-
"""
YAYLADA AYAK İZİ — 1. Bölüm: "Kar Misafiri" (üretim kodu BOLUM=01) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 13, 19, 23, 27, 32)

# karakter sesleri (replik_cikar.py → veri/replikler.json) · seçim: araclar/ses_secimi.py (ses/test/secim.log)
SESLER = {
 "ELA":   {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "EMIR":  {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "BABA":  {"id": "EIuJfd0NUv7GNv06zwJi", "ad": "Atakan", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "ANNE":  {"id": "aEJD8mYP0nuof1XHShVY", "ad": "Gözde Arıkan", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "YUSUF": {"id": "MuOq11XzQTthwLhmGZ2V", "ad": "Nihat (Karadeniz)", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "RADYO": {"id": "0DihkedLJYKoWg7H1u4d", "ad": "Ergun Kalbak", "stability": 0.6, "similarity": 0.8, "perde": 1.0},
}

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — şafak
 1: (3.4, "acilis", 0.10, 0.15), 2: (3.4, "kesme", 0.2, 0.3), 3: (3.0, "kesme", 0.3, 0.55),
 # SAHNE 1 — üç gün önce, varış
 4: (3.6, "flas", 0.5, 0.05), 5: (2.2, "kesme", 0.25, 0), 6: (2.2, "kesme", 0.25, 0), 7: (2.0, "kesme", 0.2, 0),
 8: (2.6, "kesme", 0.25, 0.05), 9: (2.0, "kesme", 0.15, 0), 10: (2.4, "kesme", 0.25, 0.15), 11: (3.0, "kesme", 0.25, 0.45),
 12: (2.6, "kesme", 0.3, 0.15),
 # SAHNE 2 — ilk gece
 13: (3.0, "siyah", 0.6, 0.2), 14: (2.6, "kesme", 0.35, 0.05), 15: (2.0, "kesme", 0.2, 0), 16: (2.6, "kesme", 0.3, 0.15),
 17: (2.2, "kesme", 0.2, 0), 18: (2.6, "kesme", 0.35, 0.35),
 # SAHNE 3 — ilk sabah
 19: (2.8, "siyah", 0.5, 0), 20: (2.2, "kesme", 0.2, 0.05), 21: (2.0, "kesme", 0.2, 0), 22: (2.6, "kesme", 0.35, 0.25),
 # SAHNE 4 — ikinci gece
 23: (2.8, "siyah", 0.5, 0.05), 24: (2.4, "kesme", 0, 0), 25: (4.2, "kesme", 1.2, 0.25), 26: (2.4, "kesme", 0.3, 0.6),
 # SAHNE 5 — ikinci sabah
 27: (2.8, "siyah", 0.5, 0.05), 28: (2.2, "kesme", 0.3, 0.05), 29: (2.2, "kesme", 0.2, 0), 30: (2.0, "kesme", 0.2, 0),
 31: (2.8, "kesme", 0.3, 0.45),
 # SAHNE 6 — üçüncü gece
 32: (3.0, "siyah", 0.5, 0.05), 33: (2.4, "kesme", 0.3, 0.05), 34: (2.8, "kesme", 0.3, 0.15), 35: (3.0, "kesme", 0.3, 0.25),
 36: (2.2, "kesme", 0.3, 0.3), 37: (2.6, "kesme", 0.3, 0.15), 38: (3.0, "kesme", 0, 0), 39: (3.2, "kesme", 0.4, 1.1),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "slow, haunted, afraid, clear voice", "L02": "hushed, chilling, slow, clear voice", "L03": "whispering, terrified, slow, clear voice",
 "L04": "sad, quiet, reflective", "L05": "worried, uneasy", "L06": "cheerful, confident, dismissive, warm",
 "L07": "curious, innocent, childlike", "L08": "grave, slow, warning, old villager", "L09": "laughing, amused, skeptical",
 "L10": "low, ominous, slow", "L11": "whispering, grave, intense, slow", "L12": "uneasy, quiet",
 "L13": "tense, quiet", "L14": "formal radio news announcer, neutral", "L15": "anxious, worried",
 "L16": "soft, uneasy, counting slowly, then relieved", "L17": "whispering, innocent, slightly scared, childlike",
 "L18": "whispering, frightened, slow", "L19": "uneasy, quiet", "L20": "scared, shaky, quiet",
 "L21": "reassuring, forced calm", "L22": "hushed, ominous, slow",
 "L23": "whispering, tense", "L25": "whispering, terrified, slow, clear", "L26": "whispering, asleep, dreamy, eerie, childlike",
 "L27": "hushed, uneasy, slow", "L28": "shaken, quiet, confused", "L29": "scared, innocent, childlike",
 "L30": "tender, soothing, forced calm", "L31": "whispering, horrified, slow",
 "L32": "soft, slow, counting, tired, gentle", "L33": "whispering, uneasy", "L34": "whispering, terrified, slow",
 "L35": "whispering, trembling, counting slowly", "L36": "whispering, scared, childlike",
 "L37": "whispering, terrified, trembling, childlike", "L39": "whispering, cold, eerie, slow, childlike",
}
TTS_METIN = {
 "L02": "Hepsi eve doğru geliyor... Hiçbiri geri dönmüyor.",
 "L03": "Çünkü gelen... hâlâ içeride.",
 "L22": "Ama Yusuf Dayı'nın bacası... o sabah tütmüyordu.",
 "L32": "Bir... iki... üç... dört. Hadi uyuyun.",
 "L35": "Babam... annem... Emir...",
 "L37": "O zaman... benim yatağımda kim yatıyor?",
 "L39": "Abla... ayaklarım üşüyor.",
 "L25": "Biri dışarıdan... cama nefes veriyordu.",
}
ISLE = {"L14": "telefon", "L39": "yorgan"}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# görüntü de aynı anları kullanır (animasyon: A.efektAn)
VURUS2 = round(0.2 + _sure("L02") + 0.05, 2)     # "...hiçbiri geri dönmüyor" biterken
VURUS11 = round(0.25 + _sure("L11") - 0.2, 2)     # "...çok geç"
VURUS18 = round(0.35 + _sure("L18") - 0.5, 2)     # siluet kaybolur
NEFES25 = round(1.2 + _sure("L25") * 0.3, 2)     # cam buğulanır
VURUS26 = round(0.3 + _sure("L26") + 0.05, 2)
VURUS31 = round(0.3 + _sure("L31") - 0.1, 2)
VURUS36 = 0.3                                    # "Abla..." ile
UFLE = round(0.4 + _sure("L39") + 0.4, 2)         # lamba söner

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("kar_adim", 1, 0.0, -9), ("korku_vurus", 1, 0.05, -24), ("korku_vurus", 2, VURUS2, -12),
 ("yukselen", 3, 1.0, -16), ("flas", 4, 0.0, -10), ("araba_gelir", 4, 0.0, -14),
 ("kargalar", 8, 0.3, -22), ("korku_vurus", 11, VURUS11, -14),
 ("kurt", 13, 0.6, -15), ("radyo_ac", 14, 0.0, -12), ("korku_vurus", 18, VURUS18, -13),
 ("kar_ayak", 19, 0.1, -16), ("kargalar", 22, 0.4, -19),
 ("kar_adim", 23, 0.6, -14), ("kar_adim", 25, 0.0, -9), ("nefes_cam", 25, NEFES25, -9), ("buz", 25, NEFES25 + 0.3, -12),
 ("korku_vurus", 26, VURUS26, -11),
 ("kurek_kar", 28, 0.0, -15), ("korku_vurus", 31, VURUS31, -11),
 ("korku_vurus", 36, VURUS36, -12), ("yorgan", 38, 0.4, -8), ("yukselen", 38, 1.2, -16),
 ("lamba_ufle", 39, UFLE, -5), ("korku_vurus", 39, UFLE + 0.08, -8),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("ruzgar_dag", 1, 2, -22), ("konak_gece", 3, 3, -22),
 ("yayla_gun", 4, 12, -22),
 ("tipi", 13, 13, -16), ("kar_gece", 14, 18, -24), ("soba", 14, 17, -28), ("gaz_lambasi", 14, 17, -31), ("telsiz_hisirti", 14, 14, -30),
 ("tipi", 18, 18, -20),
 ("yayla_gun", 19, 22, -24),
 ("konak_gece", 23, 26, -23), ("kar_gece", 23, 26, -27), ("kalp_atisi", 24, 26, -18),
 ("yayla_gun", 27, 28, -24), ("soba", 29, 31, -28), ("kar_gece", 29, 31, -30),
 ("kar_gece", 32, 39, -25), ("soba", 32, 32, -28), ("gaz_lambasi", 32, 39, -30), ("damla_tahta", 33, 37, -19),
 ("kalp_atisi", 34, 39, -18),
]
ORTAM_FADE = {"gaz_lambasi": (0.2, 0.05), "kar_gece": (0.4, 0.05), "kalp_atisi": (0.4, 0.05), "damla_tahta": (0.2, 0.4)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("m1_acilis", 1, 3, -18, 0.0), ("m2_yayla", 4, 12, -20, 0.0), ("m3_tipi", 13, 18, -20, 0.0), ("m4_sabah", 19, 22, -21, 0.0),
 ("m5_gece2", 23, 26, -19, 0.0), ("m6_iz", 27, 31, -20, 0.0), ("m7_son", 32, 39, -18, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L01": 2.5, "L02": 1.5, "L03": 2.0, "L11": 1.0, "L17": 1.0, "L18": 1.0, "L23": 1.0, "L25": 1.5, "L26": 1.5,
         "L31": 1.0, "L33": 1.0, "L34": 1.0, "L35": 1.5, "L36": 1.5, "L37": 1.5, "L39": 2.0}
ANI = set()
GIR_CIK = {"m1_acilis": (0.3, 0.3), "m2_yayla": (0.6, 0.8), "m3_tipi": (0.8, 0.6), "m4_sabah": (0.8, 0.5),
           "m5_gece2": (0.8, 0.12), "m6_iz": (0.8, 0.5), "m7_son": (1.0, 0.1), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["a"] >= bul[32]["a"] - 0.01 and o["ad"] in ("kar_gece", "gaz_lambasi", "kalp_atisi"):  # lamba sönünce sessizlik
            o["b"] = bul[39]["a"] + UFLE + 0.08


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "m7_son":  # lamba sönünce müzik kesilir
            m["b"] = bul[39]["a"] + UFLE + 0.1
        if m["ad"] == "m5_gece2":  # Emir'in fısıltısındaki vuruşla kesilir
            m["b"] = bul[26]["a"] + VURUS26 + 0.1
