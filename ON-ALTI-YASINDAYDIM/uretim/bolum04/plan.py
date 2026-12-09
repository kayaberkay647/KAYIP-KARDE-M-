# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM, KOCAM 41 — 4. Bölüm: "Anahtar" (üretim kodu BOLUM=04) · çekim / ses planı
İlk replik 0,1. saniyede başlar; sıva dökülürken "iki gelin vardı" der, korku vuruşu.
Gerçekçi ses: sade duygu etiketleri, düşük kararlılık (canlı, insan gibi okuma).
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 12, 19, 25, 33)

SESLER = {
 "ZELAL":   {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "HUSNU":   {"id": "LCHGt3rsPMP50Vs28amI", "ad": "Mehmet Derindağ", "stability": 0.42, "similarity": 0.8, "perde": 1.0},
 "HATICE":  {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "BERFIN":  {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.36, "similarity": 0.8, "perde": 1.05},
 "GULIZAR": {"id": "uKVeTbj0O6ca7CnOrZXx", "ad": "Zeynep (derin)", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "BABA":    {"id": "mF7tIc9VLrznhGooGjaT", "ad": "Seyfullah", "stability": 0.42, "similarity": 0.8, "perde": 1.0},
 "ANNE":    {"id": "EaGhLW8G52a4yYz9ESds", "ad": "Saadet", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
}

k = "kesme"
PLAN = {
 # SOĞUK AÇILIŞ
 1: (4.2, "acilis", 0.10, 0.45), 2: (3.0, k, 0.3, 0.3), 3: (2.8, k, 0.3, 0.4),
 # SAHNE 1 — sabah: anahtarlar
 4: (3.0, "flas", 0.6, 0.1), 5: (2.4, k, 0.15, 0.1), 6: (2.6, k, 0.3, 0.2), 7: (2.6, k, 0.4, 0.2),
 8: (2.6, k, 0.4, 0.1), 9: (1.8, k, 0, 0), 10: (2.4, k, 0.15, 0.1), 11: (3.0, k, 0.3, 0.5),
 # SAHNE 2 — Hatice'nin sırrı
 12: (2.6, k, 0.4, 0.2), 13: (2.8, k, 0.3, 0.1), 14: (3.0, k, 0.3, 0.2), 15: (3.0, k, 0.4, 0.5),
 16: (3.0, k, 0.3, 0.2), 17: (3.4, k, 0.3, 0.3), 18: (3.0, k, 0.4, 0.4),
 # SAHNE 3 — baba evi
 19: (2.8, "siyah", 0.5, 0.1), 20: (2.6, k, 0.3, 0.1), 21: (2.2, k, 0.1, 0.1), 22: (2.4, k, 0.2, 0.2),
 23: (2.8, k, 0.4, 0.2), 24: (3.0, k, 0.5, 0.5),
 # SAHNE 4 — akşam ezanı
 25: (2.8, "siyah", 0.4, 0.1), 26: (2.8, k, 0.2, 0.2), 27: (2.6, k, 0.4, 0.3), 28: (2.8, k, 0.3, 0.2),
 29: (3.0, k, 0.4, 0.6), 30: (2.6, k, 0.6, 0.5), 31: (2.4, k, 0.3, 0.2), 32: (2.8, k, 0.3, 0.2),
 # SAHNE 5 — dere
 33: (2.4, k, 0.15, 0.2), 34: (2.6, k, 0.3, 0.2), 35: (2.4, k, 0.3, 0.5), 36: (3.0, k, 0.4, 0.3),
 37: (2.2, k, 0.1, 0.2), 38: (3.0, k, 0.9, 0.3), 39: (2.6, k, 0.3, 0.2), 40: (3.2, k, 0.4, 0.3),
 41: (2.8, k, 0.6, 0.5), 42: (3.6, k, 0.4, 1.6),
}

TTS_ETIKET = {
 "L01": "quiet, shaken", "L02": "whispering, hollow", "L03": "quiet, horrified",
 "L04": "calm, cold, smiling", "L05": "desperate, crying", "L06": "calm, amused", "L07": "hushed, tense",
 "L08": "gasping, weak", "L10": "urgent, hushed", "L11": "quiet, heavy",
 "L12": "stunned, trembling", "L13": "tired, quiet", "L14": "quiet, bitter", "L15": "slow, heavy, ashamed",
 "L16": "voice breaking", "L17": "quiet, close to tears", "L18": "quiet, moved",
 "L19": "quiet, tense", "L20": "calm, cold, polite", "L21": "shouting, desperate", "L22": "happy, innocent, excited",
 "L23": "cold, smooth", "L24": "quiet, bitter, broken",
 "L25": "whispering, urgent", "L26": "whispering, firm", "L27": "hushed", "L28": "calm, tired, determined",
 "L29": "hushed, tense", "L30": "slow, cold, mocking", "L31": "quiet, shaken", "L32": "cold, slow",
 "L33": "shouting, furious, crying", "L34": "cold, amused", "L35": "flat, cold", "L36": "whispering, calm, tender",
 "L37": "screaming, desperate", "L38": "quiet, numb", "L39": "hushed", "L40": "quiet, horrified",
 "L41": "whispering, shaken", "L42": "slow, quiet, terrified",
}
TTS_METIN = {
 "L01": "Bu odada benden önce... iki gelin vardı.",
 "L02": "Biri bendim... Öbürünü dere aldı.",
 "L12": "Sen mi? Sen mi kurtardın onu?",
 "L42": "Sonra dereden... bir çığlık yükseldi.",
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
VURUS11 = round(0.3 + _sure("L11") + 0.05, 2)
VURUS15 = round(0.4 + _sure("L15") + 0.05, 2)
VURUS24 = round(0.5 + _sure("L24") + 0.05, 2)
KILIT29 = round(0.4 + _sure("L29") + 0.1, 2)
VURUS30 = round(0.6 + _sure("L30") + 0.05, 2)
VURUS35 = round(0.3 + _sure("L35") + 0.05, 2)
VURUS41 = round(0.6 + _sure("L41") + 0.05, 2)
SONUS = round(0.4 + _sure("L42") + 0.25, 2)                     # buz çatlar, çığlık

EFEKT = [
 ("siva_dokulur", 1, 0.0, -14), ("korku_vurus", 1, VURUS1, -10),
 ("kasik_dusme", 3, 0.15, -12),
 ("flas", 4, 0.0, -12), ("kilit_acilir", 4, 0.0, -14), ("kapi_gicirti", 4, 0.25, -16),
 ("tespih", 6, 0.1, -14), ("anahtar_halka", 7, 0.3, -14), ("dusus", 8, 0.0, -14), ("anahtar_halka", 9, 0.1, -10),
 ("korku_vurus", 11, VURUS11, -12), ("korku_vurus", 15, VURUS15, -13),
 ("ruzgar_dag", 17, 0.0, -18),
 ("kese", 23, 0.6, -10), ("korku_vurus", 24, VURUS24, -12),
 ("kilit_kapanir", 27, 0.3, -14), ("kilit_acilir", 29, KILIT29, -12),
 ("kapi_gicirti", 30, 0.0, -14), ("korku_vurus", 30, VURUS30, -10),
 ("korku_vurus", 35, VURUS35, -11),
 ("kapi_kapan", 38, 0.15, -11), ("kilit_kapanir", 38, 0.85, -12), ("kilit_kapanir", 38, 1.45, -12),
 ("ruzgar_dag", 39, 0.0, -18), ("korku_vurus", 41, VURUS41, -12),
 ("buz_catlama", 42, SONUS, -8), ("ciglik_uzak", 42, SONUS + 0.6, -10),
]
ORTAM = [
 ("konak_gece", 1, 3, -24), ("konak_gece", 4, 18, -27),
 ("koy_sabah", 19, 24, -24),
 ("konak_gece", 25, 32, -26), ("kalp_atisi", 30, 32, -21),
 ("konak_gece", 33, 38, -24), ("kalp_atisi", 35, 37, -20),
]
ORTAM_FADE = {"konak_gece": (0.35, 0.3), "koy_sabah": (0.5, 0.5)}
MUZIK = [
 ("b4_acilis", 1, 3, -18, 0.0), ("b4_sabah", 4, 11, -21, 0.0), ("b4_sir", 12, 18, -19, 0.0), ("b4_babaevi", 19, 24, -20, 0.0),
 ("b4_aksam", 25, 32, -20, 0.0), ("b4_dere", 33, 42, -19, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b4_acilis": (0.3, 0.5), "b4_sabah": (0.8, 0.6), "b4_sir": (1.2, 0.8), "b4_babaevi": (0.8, 0.8), "b4_aksam": (1.0, 0.4),
           "b4_dere": (0.6, 0.2), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.62), "kapi_gicirti": (0.0, 2.2, 0.0), "tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    pass


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "b4_dere":  # çığlıktan sonra müzik kesilir, yalnızca rüzgâr ve çığlık
            m["b"] = bul[42]["a"] + SONUS + 0.05
