# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM, KOCAM 41 — 5. Bölüm: "Buz" (üretim kodu BOLUM=05) · çekim / ses planı
İlk replik 0,1. saniyede başlar: "O gece yükselen çığlık Gülizar'ın değildi." + buz çatırtısı, korku vuruşu.
Gerçekçi ses: kısa, sade duygu etiketleri; düşük kararlılık.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 11, 25, 34, 40)

SESLER = {
 "ZELAL":    {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "HUSNU":    {"id": "LCHGt3rsPMP50Vs28amI", "ad": "Mehmet Derindağ", "stability": 0.42, "similarity": 0.8, "perde": 1.0},
 "HATICE":   {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "BERFIN":   {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.36, "similarity": 0.8, "perde": 1.05},
 "FADIME":   {"id": "Hvrobr8BhLPfiaSv2cHi", "ad": "Gamze", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "GULIZAR":  {"id": "uKVeTbj0O6ca7CnOrZXx", "ad": "Zeynep (derin)", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "ANNE":     {"id": "EaGhLW8G52a4yYz9ESds", "ad": "Saadet", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "OGRETMEN": {"id": "4XsbOSxQHw4NUVaEeo2o", "ad": "Elif (sakin)", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
}

k = "kesme"
PLAN = {
 # SOĞUK AÇILIŞ
 1: (4.0, "acilis", 0.10, 0.45), 2: (3.0, k, 0.4, 0.3), 3: (2.8, k, 0.3, 0.4),
 # SAHNE 1 — açılan kapı
 4: (3.0, "flas", 0.6, 0.1), 5: (2.2, k, 0.15, 0.1), 6: (2.6, k, 0.2, 0.2), 7: (2.8, k, 0.3, 0.3),
 8: (2.8, k, 0.4, 0.2), 9: (2.2, k, 0.2, 0.3), 10: (2.6, k, 0.3, 0.3),
 # SAHNE 2 — dere
 11: (3.0, "siyah", 0.5, 0.3), 12: (2.6, k, 0.5, 0.3), 13: (2.6, k, 0.3, 0.2), 14: (2.4, k, 0.15, 0.1),
 15: (2.4, k, 0.2, 0.2), 16: (2.8, k, 0.3, 0.2), 17: (2.8, k, 0.5, 0.3), 18: (2.4, k, 0.3, 0.2),
 19: (2.8, k, 0.4, 0.3), 20: (2.2, k, 0.1, 0.3), 21: (1.4, k, 0, 0), 22: (3.0, k, 0.6, 0.4),
 23: (2.4, k, 0.2, 0.2), 24: (3.4, k, 0.5, 0.5),
 # SAHNE 3 — sabah
 25: (3.0, "siyah", 0.6, 0.2), 26: (2.8, k, 0.4, 0.3), 27: (2.8, k, 0.3, 0.4), 28: (2.2, k, 0.3, 0.2),
 29: (2.6, k, 0.3, 0.2), 30: (2.8, k, 0.3, 0.4), 31: (3.0, k, 0.5, 0.4), 32: (2.8, k, 0.4, 0.3), 33: (3.0, k, 0.4, 0.4),
 # SAHNE 4 — bahar, okul
 34: (3.0, "siyah", 0.5, 0.3), 35: (2.8, k, 0.3, 0.2), 36: (2.4, k, 0.2, 0.3), 37: (3.2, k, 0.4, 0.4),
 38: (3.0, k, 0.3, 0.3), 39: (3.0, k, 0.4, 0.5),
 # SAHNE 5 — son
 40: (2.8, "siyah", 0.6, 0.3), 41: (3.0, k, 0.5, 0.5), 42: (3.6, k, 0.5, 1.6),
}

TTS_ETIKET = {
 "L01": "quiet, shaken", "L02": "whispering, cold", "L03": "horrified",
 "L04": "urgent", "L05": "panicked", "L06": "urgent", "L07": "breathless",
 "L08": "firm", "L09": "crying out", "L10": "calling out loudly",
 "L11": "quiet", "L12": "horrified", "L13": "cold, menacing", "L14": "shouting",
 "L15": "shouting, angry", "L16": "firm, calm", "L17": "whispering, stunned", "L18": "scared",
 "L19": "gentle, crying", "L20": "shouting, furious", "L22": "quiet, shaken", "L23": "shouting", "L24": "quiet, tired",
 "L25": "soft, tender", "L26": "curious, shy", "L27": "crying", "L28": "crying out", "L29": "trembling",
 "L30": "warm, crying", "L31": "calm, firm", "L32": "quiet", "L33": "quiet, bitter",
 "L34": "warm", "L35": "warm, smiling", "L36": "happy", "L37": "warm, moved", "L38": "warm",
 "L39": "quiet", "L40": "quiet", "L41": "tense, scared", "L42": "whispering, terrified",
}
TTS_METIN = {
 "L01": "O gece yükselen çığlık... Gülizar'ın değildi.",
 "L09": "Abla! Ablaa!",
 "L02": "Şirin'e selam söyle... Ağa.",
 "L17": "Hilal... Kızım.",
 "L42": "Ve tokmakta... Hüsnü'nün tespihi.",
}
ISLE = {}


def _ses():
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))
    except Exception:
        return {}


def _sure(rid, vars=1.6):
    return _ses().get(rid, {}).get("sure", vars)


VURUS1 = round(0.10 + _sure("L01", 3.0) + 0.05, 2)
VURUS3 = round(0.3 + _sure("L03") + 0.05, 2)
VURUS20 = round(0.1 + _sure("L20", 1.0) + 0.05, 2)
VURUS41 = round(0.5 + _sure("L41") + 0.05, 2)
SONUS = round(0.5 + _sure("L42") + 0.3, 2)

EFEKT = [
 ("buz_catlama", 1, 0.0, -14), ("korku_vurus", 1, VURUS1, -10),
 ("su_sicrama", 3, 0.2, -16), ("korku_vurus", 3, VURUS3, -12),
 ("flas", 4, 0.0, -12), ("kilit_acilir", 4, 0.0, -14), ("kapi_gicirti", 4, 0.25, -16),
 ("kosu_tahta", 7, 0.1, -12), ("kopek", 8, 0.2, -20), ("cocuk_kosu", 9, 0.1, -14),
 ("buz_catlama", 12, 0.0, -20), ("korku_vurus", 20, VURUS20, -11),
 ("buz_catlama", 21, 0.0, -8), ("su_sicrama", 22, 0.15, -8),
 ("anahtar_su", 31, 2.4, -10),
 ("korku_vurus", 41, VURUS41, -12),
 ("damla", 42, 0.0, -14), ("tespih", 42, 0.4, -16), ("korku_vurus", 42, SONUS, -9),
]
ORTAM = [
 ("ruzgar_dag", 1, 3, -22), ("konak_gece", 4, 7, -24), ("koy_aksam", 8, 10, -26),
 ("kalabalik_gece", 10, 11, -22), ("ruzgar_dag", 11, 24, -24), ("kalabalik_gece", 14, 23, -27),
 ("dere", 25, 33, -28), ("koy_sabah", 25, 33, -27),
 ("okul_bahce", 34, 39, -25), ("koy_sabah", 34, 39, -28),
 ("ruzgar_dag", 40, 42, -23),
]
ORTAM_FADE = {"konak_gece": (0.35, 0.3), "koy_sabah": (0.5, 0.5), "kalabalik_gece": (0.8, 0.8), "okul_bahce": (0.8, 0.8), "ruzgar_dag": (0.4, 0.4), "dere": (0.8, 0.8)}
MUZIK = [
 ("b5_acilis", 1, 3, -18, 0.0), ("b5_kacis", 4, 10, -21, 0.0), ("b5_dere", 11, 24, -19, 0.0), ("b5_sabah", 25, 33, -19, 0.0),
 ("b5_okul", 34, 39, -19, 0.0), ("b5_son", 40, 42, -18, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b5_acilis": (0.3, 0.5), "b5_kacis": (0.5, 0.6), "b5_dere": (1.0, 0.4), "b5_sabah": (1.2, 0.8), "b5_okul": (1.0, 1.0),
           "b5_son": (0.6, 0.2), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 2.2, 0.0), "tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["a"] >= bul[40]["a"] - 0.01:
            o["b"] = min(o["b"], bul[42]["a"] + SONUS + 0.3)


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "b5_son":
            m["b"] = bul[42]["a"] + SONUS + 0.05
