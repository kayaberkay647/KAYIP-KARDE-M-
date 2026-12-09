# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM, KOCAM 41 — 1. Bölüm: "Kilitli Oda" (üretim kodu BOLUM=01) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 9, 20, 29, 38)

# karakter sesleri (replik_cikar.py → veri/replikler.json)
SESLER = {
 "ZELAL":    {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "HUSNU":    {"id": "LCHGt3rsPMP50Vs28amI", "ad": "Mehmet Derindağ", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "BABA":     {"id": "mF7tIc9VLrznhGooGjaT", "ad": "Seyfullah", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "ANNE":     {"id": "EaGhLW8G52a4yYz9ESds", "ad": "Saadet", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "HATICE":   {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "BERFIN":   {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.4, "similarity": 0.8, "perde": 1.05},
 "OGRETMEN": {"id": "4XsbOSxQHw4NUVaEeo2o", "ad": "Elif (sakin)", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "FADIME":   {"id": "Hvrobr8BhLPfiaSv2cHi", "ad": "Gamze", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
}

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — konak, gece
 1: (3.6, "acilis", 0.10, 0.5), 2: (3.6, "kesme", 0.4, 0.4), 3: (4.2, "kesme", 0.5, 1.3),
 # SAHNE 1 — üç ay önce, köy okulu
 4: (3.2, "flas", 0.5, 0.2), 5: (2.6, "kesme", 0.3, 0), 6: (2.4, "kesme", None, 0.1), 7: (2.6, "kesme", None, 0.1),
 8: (2.8, "kesme", 0.3, 0.3),
 # SAHNE 2 — akşam, baba evi
 9: (3.0, "siyah", 0.5, 0), 10: (2.6, "kesme", 0.3, 0), 11: (2.8, "kesme", 0.4, 0.2), 12: (2.6, "kesme", 0.3, 0.1),
 13: (2.4, "kesme", None, 0.1), 14: (2.8, "kesme", 0.4, 0.8), 15: (2.4, "kesme", None, 0.1), 16: (2.8, "kesme", 0.2, 0.6),
 17: (2.8, "kesme", 0.4, 0.3), 18: (2.8, "kesme", 0.3, 0.2), 19: (3.0, "kesme", 0.3, 0.6),
 # SAHNE 3 — kına gecesi ve düğün
 20: (3.0, "siyah", 0.5, 0.1), 21: (2.8, "kesme", 0.3, 0), 22: (1.8, "kesme", None, 0.1), 23: (2.6, "kesme", 0.3, 0.6),
 24: (2.4, "kesme", None, 0.2), 25: (3.2, "siyah", 0.6, 0.3), 26: (2.4, "kesme", 0.3, 0), 27: (2.6, "kesme", 0.3, 0.5),
 28: (3.2, "kesme", 0.4, 0.4),
 # SAHNE 4 — konak
 29: (3.2, "siyah", 0.6, 0.2), 30: (2.6, "kesme", 0.3, 0), 31: (2.4, "kesme", None, 0), 32: (3.0, "kesme", None, 0.2),
 33: (2.8, "kesme", 0.3, 0.1), 34: (1.8, "kesme", None, 0), 35: (1.8, "kesme", 0.3, 0.5), 36: (3.0, "kesme", 0.4, 0.2),
 37: (3.0, "kesme", 0.4, 0.4),
 # SAHNE 5 — gece yarısı
 38: (3.0, "siyah", 0.6, 0), 39: (3.2, "kesme", 0.6, 0.3), 40: (2.8, "kesme", 0.3, 0.2), 41: (2.6, "kesme", 0.6, 0.3),
 42: (3.0, "kesme", 0, 0), 43: (2.4, "kesme", 0.2, 0.3), 44: (2.6, "kesme", 0.5, 0.2), 45: (3.2, "kesme", 0.4, 0.3),
 46: (3.0, "kesme", 0.5, 0.4), 47: (2.8, "kesme", 0.5, 0.2), 48: (3.6, "kesme", 0.5, 1.3),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "slow, haunting, clear, steady voice", "L02": "hushed, eerie, slow", "L03": "whispering, afraid, slow",
 "L04": "warm, wistful, nostalgic", "L05": "excited, proud, warm", "L06": "overjoyed, breathless, disbelieving",
 "L07": "warm, smiling", "L08": "hopeful, emotional",
 "L09": "uneasy, slowing down", "L10": "quiet, nervous", "L11": "uneasy, quiet", "L12": "cold, slow, dismissive",
 "L13": "submissive, eager to please", "L14": "firm, flat, final", "L15": "pleading, desperate, near tears",
 "L16": "angry, harsh", "L17": "broken, quiet", "L18": "crying quietly, resigned", "L19": "sad, sobbing, childlike",
 "L20": "sad, slow", "L21": "whispering, secretive, elderly", "L22": "whispering, startled",
 "L23": "whispering, ominous, elderly", "L24": "hushed, scared, scolding", "L25": "bitter, sad",
 "L26": "shouting, running, childlike", "L27": "cold, dismissive", "L28": "heartbroken, quiet",
 "L29": "uneasy, slow", "L30": "cold, stern, slow", "L31": "cold, stern", "L32": "cold, menacing, slow",
 "L33": "hushed, uneasy", "L34": "timid, curious", "L35": "cold, curt", "L36": "cold, threatening, calm",
 "L37": "lonely, sad, quiet",
 "L38": "quiet, uneasy", "L39": "whispering, afraid", "L40": "whispering, tense", "L41": "whispering, terrified, trembling",
 "L43": "breathless, panicked", "L44": "whispering, terrified", "L45": "whispering, shocked, slow",
 "L46": "whispering, reading slowly, terrified", "L47": "cold, quiet, menacing", "L48": "cold, slow, sinister",
}
TTS_METIN = {
 "L01": "On altı yaşındaydım. Kocam kırk bir.",
 "L03": "Benden önceki gelin de... on altı yaşındaymış.",
 "L30": "Bana anne deme. Ben sana, gelin derim.",
 "L45": "İçinde bir duvak vardı. Üstünde bir isim... Gülizar.",
 "L46": "Kaç... Beni dere almadı.",
 "L48": "Gülizar da... çok meraklıydı.",
}
ISLE = {}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 14: fincan Baba'nın cümlesinden hemen sonra düşer · 48: lamba Hatice'nin cümlesinden sonra söner (görüntü aynı formülü kullanır)
FINCAN = round(0.4 + _sure("L14") + 0.2, 2)
UFLE = round(0.5 + _sure("L48") + 0.45, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("korku_vurus", 1, 0.05, -20), ("yukselen", 3, 1.8, -17), ("asma_kilit", 3, 2.6, -8), ("korku_vurus", 3, 3.3, -9),
 ("flas", 4, 0.0, -10),
 ("kagit", 5, 0.2, -18), ("ayak_toprak", 8, 0.0, -14),
 ("kopek", 9, 0.3, -18), ("korku_vurus", 9, 0.6, -23), ("tespih", 11, 0.2, -12), ("korku_vurus", 12, 1.6, -22),
 ("fincan", 14, FINCAN, -8), ("kagit_yirtma", 16, 0.7, -7), ("korku_vurus", 17, 0.2, -24),
 ("korku_vurus", 23, 1.4, -16), ("cocuk_kosu", 26, 0.0, -13), ("canta", 27, 0.5, -8), ("araba_gider", 28, 0.2, -12),
 ("kargalar", 29, 0.1, -18), ("kurt", 29, 0.9, -12), ("tespih", 31, 0.0, -13), ("korku_vurus", 32, 1.8, -20),
 ("asma_kilit", 33, 1.4, -20), ("korku_vurus", 35, 0.6, -17), ("korku_vurus", 36, 1.4, -23),
 ("ayak_koridor", 40, 0.0, -13), ("kapi_vurma", 42, 0.15, -5), ("asma_kilit", 42, 1.9, -6), ("korku_vurus", 42, 1.9, -10),
 ("kosu_tahta", 43, 0.0, -11), ("kapi_kapan", 43, 1.7, -10), ("sandik", 44, 0.1, -10), ("yukselen", 45, 1.4, -19),
 ("kagit", 46, 0.1, -15), ("korku_vurus", 46, 1.9, -12), ("kapi_gicirti", 47, 0.0, -10),
 ("lamba_ufle", 48, UFLE, -4), ("korku_vurus", 48, UFLE + 0.08, -10),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("konak_gece", 1, 3, -21), ("gaz_lambasi", 1, 3, -26), ("ninni", 2, 3, -17), ("kalp_atisi", 3, 3, -18),
 ("koy_sabah", 4, 8, -24), ("koy_aksam", 9, 9, -22), ("soba", 10, 19, -28), ("koy_aksam", 10, 19, -34),
 ("kina_kalabalik", 20, 24, -27), ("dugun_kalabalik", 25, 28, -25),
 ("ruzgar_dag", 29, 29, -20), ("konak_gece", 30, 37, -25), ("gaz_lambasi", 30, 37, -29),
 ("konak_gece", 38, 48, -20), ("gaz_lambasi", 38, 48, -26), ("ninni", 39, 41, -16), ("kalp_atisi", 40, 46, -18),
]
ORTAM_FADE = {"ninni": (1.2, 0.05), "gaz_lambasi": (0.2, 0.05), "konak_gece": (0.35, 0.3)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("m1_acilis", 1, 3, -18, 0.0), ("m2_okul", 4, 8, -20, 0.0), ("m3_baba", 9, 19, -21, 0.0),
 ("m4_kina", 20, 24, -19, 0.0), ("m5_halay", 25, 27, -15, 0.0), ("m3_baba", 28, 28, -20, 34.0),
 ("m6_konak", 29, 37, -20, 0.0), ("m7_gece", 38, 48, -18, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L01": 2.5, "L02": 1.0, "L03": 1.5, "L06": 0.5, "L15": 1.0, "L16": 1.5, "L26": 1.5}
ANI = {"L01", "L02", "L03"}
GIR_CIK = {"m1_acilis": (0.6, 0.6), "m2_okul": (0.8, 0.8), "m3_baba": (1.0, 1.0), "m4_kina": (1.0, 0.8),
           "m5_halay": (0.2, 0.25), "m6_konak": (1.2, 0.8), "m7_gece": (1.5, 0.15), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.4), "kapi_gicirti": (0.0, 2.2, 0.0), "tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "ninni" and o["a"] >= bul[39]["a"] - 0.01:  # "Kim var orada?" ile ninni kesilir
            o["b"] = bul[41]["a"] + 0.6 + _sure("L41") + 0.15
        if o["ad"] in ("konak_gece", "gaz_lambasi") and o["a"] >= bul[38]["a"] - 0.01:  # lamba sönünce sessizlik
            o["b"] = bul[48]["a"] + UFLE + 0.1


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "m5_halay":  # Hüsnü çantayı atınca davul susar
            m["b"] = bul[27]["a"] + 0.55
        if m["ad"] == "m7_gece":  # lamba sönünce müzik kesilir
            m["b"] = bul[48]["a"] + UFLE + 0.1
