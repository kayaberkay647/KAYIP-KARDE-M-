# -*- coding: utf-8 -*-
"""
ANNEM ARIYOR — 1. Bölüm: "03.17" (üretim kodu BOLUM=01) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 6, 11, 19, 23, 27)

# karakter sesleri (replik_cikar.py → veri/replikler.json) · seçim: araclar/ses_secimi.py (duygu aralığı ölçümü)
SESLER = {
 "DEFNE": {"id": "uKVeTbj0O6ca7CnOrZXx", "ad": "Zeynep", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "ANNE":  {"id": "ywzrmJ3AgYiLqAeZAGrq", "ad": "Yasemin", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "BABA":  {"id": "QAABwpMjK3YR9pYW5FDO", "ad": "Recep", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "EGE":   {"id": "6GYyziau4Hk8qdg7od5c", "ad": "Betül (çocuk)", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "TEYZE": {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
}

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — 03.17
 1: (3.4, "acilis", 0.10, 0.4), 2: (3.2, "kesme", 0.3, 0.3), 3: (3.0, "kesme", 0.4, 0.5), 4: (2.2, "kesme", 0.4, 0.3),
 5: (3.6, "kesme", 0.5, 0.9),
 # SAHNE 1 — bir gün önce, mezarlık
 6: (3.6, "flas", 0.6, 0.2), 7: (2.8, "kesme", 0.4, 0.3), 8: (2.8, "kesme", 0.3, 0.3), 9: (3.0, "kesme", 0.3, 0.2),
 10: (3.0, "kesme", 0.3, 0.6),
 # SAHNE 2 — taziye
 11: (3.2, "siyah", 0.6, 0.2), 12: (2.8, "kesme", 0.3, 0.1), 13: (2.6, "kesme", 0.3, 0.1), 14: (3.0, "kesme", 0.2, 0.6),
 15: (2.4, "kesme", 0.3, 0.3), 16: (2.8, "kesme", 0.3, 0.1), 17: (3.0, "kesme", 0.3, 0.8), 18: (3.4, "siyah", 0.5, 0.7),
 # SAHNE 3 — Ege'nin odası
 19: (3.2, "siyah", 0.6, 0.2), 20: (2.6, "kesme", 0.3, 0.2), 21: (2.6, "kesme", 0.3, 0.2), 22: (2.6, "kesme", 0, 0),
 # SAHNE 4 — son mesaj
 23: (2.8, "siyah", 0.6, 0.1), 24: (3.4, "kesme", 0.5, 0.4), 25: (3.0, "kesme", 0.4, 0.5), 26: (2.4, "kesme", 0, 0),
 # SAHNE 5 — 03.17
 27: (2.6, "flas", 0, 0), 28: (2.6, "kesme", 0.4, 0.2), 29: (2.8, "kesme", 0.4, 0.3), 30: (2.6, "kesme", 0.3, 0.6),
 31: (2.8, "kesme", 0.3, 0.2), 32: (3.2, "kesme", 0.5, 0.4), 33: (2.0, "kesme", 0, 0), 34: (3.0, "kesme", 0.4, 0.4),
 35: (2.8, "kesme", 0.3, 0.4), 36: (2.6, "kesme", 0.4, 0.3), 37: (2.4, "kesme", 0.3, 0.3), 38: (2.8, "kesme", 0.3, 0.3),
 39: (2.8, "kesme", 0, 0), 40: (3.4, "kesme", 0.4, 0.4), 41: (3.6, "kesme", 0.5, 1.3),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "slow, grieving, numb, clear voice", "L02": "quiet, tense, clear voice", "L03": "hushed, chilling, slow, clear voice",
 "L04": "whispering, trembling, terrified", "L05": "whispering, urgent, desperate",
 "L06": "sad, quiet, grieving", "L07": "quiet, suspicious, slow", "L08": "bitter, quiet, suspicious",
 "L09": "sad, innocent, confused, childlike", "L10": "crying softly, tender",
 "L11": "tired, sad, quiet", "L12": "whispering, secretive, elderly, slow", "L13": "whispering, ominous, slow",
 "L14": "whispering, frightened, intense", "L15": "stern, cold, sharp", "L16": "whispering, secretive, scared",
 "L17": "whispering, terrified, slow", "L18": "uneasy, quiet, suspicious",
 "L19": "innocent, sleepy, calm, childlike", "L20": "tender, gentle, uneasy", "L21": "whispering, serious, childlike",
 "L23": "sad, quiet", "L24": "regretful, near tears", "L25": "hushed, frightened, slow",
 "L28": "whispering, trembling, terrified", "L29": "whispering, urgent, loving", "L30": "whispering, slow, grave",
 "L31": "crying, desperate, panicked", "L32": "whispering, afraid, urgent",
 "L34": "hushed, tense", "L35": "hushed, horrified, slow", "L36": "calm, cold, slow, quiet", "L37": "nervous, shaky, lying",
 "L38": "hushed, tense", "L40": "whispering, horrified, slow", "L41": "quiet, menacing, slow",
}
TTS_METIN = {
 "L02": "Gece üçü on yedi geçe, telefonum çaldı.",
 "L03": "Arayan... annemdi.",
 "L05": "Defne... Sakın kapıyı açma.",
 "L14": "Sakın açma. Açarsan, seni de yanına çağırır.",
 "L17": "Bu evde biri var, Nurten... dedi.",
 "L18": "Gece yarısı babam, hava alacağım deyip çıktı.",
 "L25": "Sonra ekranda, yazıyor... çıktı.",
 "L29": "Defne, kızım... beni dinle.",
 "L32": "Sakın kapıyı açma... Geliyor.",
 "L40": "Annemin kaybolan telefonu... babamın cebinde çalıyordu.",
}
ISLE = {}  # (telefon) replikleri replik_cikar.py'de otomatik "telefon" işlemi alır


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# görüntü de aynı anları kullanır (animasyon: A.efektAn)
VURUS14 = round(0.2 + _sure("L14") - 0.35, 2)    # "...seni de yanına çağırır" biterken
VURUS17 = round(0.3 + _sure("L17") + 0.05, 2)
KAPI18 = round(0.5 + _sure("L18") + 0.45, 2)     # babam çıkar, kapı kapanır (ses 0.4 sn öne kayar)
VURUS30 = round(0.3 + _sure("L30") + 0.05, 2)
ANAHTAR32 = round(0.5 + _sure("L32") - 0.9, 2)   # "Geliyor" derken kilit döner
VURUS41 = round(0.5 + _sure("L41") + 0.1, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("titresim", 1, 0.0, -14), ("korku_vurus", 1, 0.05, -22), ("titresim", 2, 0.0, -12), ("korku_vurus", 2, 1.6, -18),
 ("yukselen", 3, 0.6, -18), ("korku_vurus", 5, 0.5 + _sure("L05") + 0.1, -10),
 ("flas", 6, 0.0, -10), ("kargalar", 6, 0.3, -20),
 ("korku_vurus", 14, VURUS14, -14), ("korku_vurus", 17, VURUS17, -15), ("kapi_kapan", 18, KAPI18, -12),
 ("baykus", 19, 0.2, -20), ("korku_vurus", 22, 0.4, -12),
 ("mesaj", 26, 0.3, -6), ("korku_vurus", 26, 0.45, -11),
 ("flas", 27, 0.0, -14), ("zil_ninni", 27, 0.05, -9), ("titresim", 27, 0.05, -16),
 ("korku_vurus", 30, VURUS30, -12), ("anahtar", 32, ANAHTAR32, -8), ("hat_kesildi", 33, 0.1, -8),
 ("kapi_gicirti", 34, 0.0, -11), ("ayak_koridor", 34, 1.0, -16),
 ("arama_tonu", 38, 0.2, -16), ("zil_ninni", 39, 0.2, -13),
 ("korku_vurus", 41, VURUS41, -8),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("gece_ev", 1, 5, -26), ("parazit", 5, 5, -30),
 ("mezarlik", 6, 10, -20), ("taziye", 11, 17, -26), ("gece_ev", 18, 26, -27), ("ninni", 22, 22, -15),
 ("kalp_atisi", 25, 26, -18), ("gece_ev", 27, 41, -27), ("parazit", 29, 32, -30), ("kalp_atisi", 40, 41, -17),
]
ORTAM_FADE = {"ninni": (0.6, 0.3), "parazit": (0.1, 0.05), "gece_ev": (0.5, 0.05)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("m1_acilis", 1, 5, -18, 0.0), ("m2_cenaze", 6, 10, -20, 0.0), ("m3_taziye", 11, 18, -21, 0.0),
 ("m4_ege", 19, 22, -19, 0.0), ("m5_mesaj", 23, 26, -19, 0.0), ("m6_gece", 27, 41, -18, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L01": 2.5, "L02": 1.5, "L03": 2.0, "L04": 1.5, "L05": 2.0, "L28": 1.0, "L29": 2.0, "L30": 2.0, "L32": 2.0,
         "L12": 1.0, "L13": 1.0, "L14": 1.0, "L16": 1.0, "L17": 1.0, "L21": 1.0, "L40": 1.0}
ANI = set()
GIR_CIK = {"m1_acilis": (0.4, 0.3), "m2_cenaze": (0.8, 0.8), "m3_taziye": (1.0, 0.6), "m4_ege": (1.0, 0.5),
           "m5_mesaj": (0.8, 0.15), "m6_gece": (0.6, 0.12), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.4), "kapi_gicirti": (0.0, 2.2, 0.0), "zil_ninni": (0.0, 2.6, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "gece_ev" and o["a"] >= bul[27]["a"] - 0.01:  # son vuruşta sessizlik
            o["b"] = bul[41]["a"] + VURUS41 + 0.05
        if o["ad"] == "kalp_atisi" and o["a"] >= bul[40]["a"] - 0.01:
            o["b"] = bul[41]["a"] + VURUS41 + 0.05


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "m6_gece":  # son vuruşla müzik kesilir
            m["b"] = bul[41]["a"] + VURUS41 + 0.1
        if m["ad"] == "m5_mesaj":  # "Uyuma." mesajıyla kesilir
            m["b"] = bul[26]["a"] + 0.5
