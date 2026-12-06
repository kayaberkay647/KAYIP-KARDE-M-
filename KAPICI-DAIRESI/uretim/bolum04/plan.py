# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 4. Bölüm: "Yeni Kapıcı" · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.0
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — hol, ilan panosu
 1: (3.0, "acilis", 0.10, 0), 2: (2.6, "kesme", 0.3, 0.2), 3: (2.6, "kesme", 0.3, 0.3),
 # SAHNE 1 — dün gece (kömürlük) / bugün
 4: (2.6, "flas", 0.4, 0), 5: (2.6, "kesme", None, 0), 6: (2.6, "kesme", 0.3, 0.3), 7: (2.8, "kesme", 0.6, 0.2),
 8: (3.0, "kesme", 0.3, 0.2), 9: (2.8, "flas", 0.35, 0), 10: (2.4, "kesme", None, 0), 11: (2.8, "kesme", 0.3, 0.2),
 12: (2.6, "kesme", None, 0.3),
 # SAHNE 2 — kurallar
 13: (3.0, "siyah", 0.5, 0), 14: (2.8, "kesme", 0.3, 0), 15: (2.8, "kesme", None, 0), 16: (2.4, "kesme", None, 0.1),
 17: (2.2, "kesme", None, 0), 18: (2.4, "kesme", 0.3, 0.2), 19: (2.0, "kesme", None, 0.1), 20: (2.8, "kesme", 0.4, 0.5),
 21: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 3 — Arda'nın rüyası
 22: (3.0, "siyah", 0.5, 0), 23: (2.4, "kesme", 0.3, 0), 24: (1.8, "kesme", None, 0.1), 25: (2.2, "kesme", None, 0),
 26: (3.2, "kesme", 0.5, 0.3), 27: (2.2, "kesme", None, 0), 28: (2.4, "kesme", None, 0), 29: (2.4, "kesme", None, 0.1),
 30: (3.0, "kesme", 0.5, 0.4),
 # SAHNE 4 — saat 23.00
 31: (3.0, "siyah", 0.5, 0), 32: (2.4, "kesme", 0.3, 0), 33: (2.6, "kesme", 0.4, 0.2), 34: (2.6, "kesme", 0.4, 0),
 35: (1.8, "kesme", None, 0), 36: (2.4, "kesme", None, 0.6), 37: (2.6, "kesme", 0.4, 0.2), 38: (2.8, "kesme", 0.3, 0.2),
 # SAHNE 5 — gece yarısı
 39: (3.2, "siyah", 0.6, 0), 40: (2.6, "kesme", 0.3, 0), 41: (2.0, "kesme", None, 0), 42: (2.4, "kesme", None, 0.2),
 43: (3.0, "flas", 0.4, 0.2), 44: (2.8, "kesme", 0.3, 0), 45: (2.6, "kesme", 0.4, 0), 46: (2.6, "kesme", 0.3, 0),
 47: (2.8, "kesme", 0.3, 0), 48: (2.8, "flas", 0.4, 0), 49: (2.0, "kesme", None, 0), 50: (2.4, "kesme", None, 0.2),
 51: (2.8, "kesme", 0.5, 0.2), 52: (2.4, "kesme", 0.5, 0.2), 53: (2.8, "kesme", 0.3, 0.3), 54: (3.4, "kesme", 0.45, 1.3),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "quiet, surprised", "L02": "slow, reading, disbelieving", "L03": "low, remembering",
 "L04": "low, slow, ominous", "L05": "frightened but firm", "L06": "low, amused, grave",
 "L07": "hushed, amazed", "L08": "quiet, tired", "L09": "whispering, nervous", "L10": "whispering, worried",
 "L11": "whispering, warning, grave", "L12": "determined, quiet",
 "L13": "quiet, wary", "L14": "fake cheerful, smooth", "L15": "businesslike, smooth", "L16": "calm, cold",
 "L17": "tense, careful", "L18": "smiling, sinister, calm", "L19": "firm, quiet", "L20": "quiet, knowing, cold",
 "L21": "low, slow, ominous",
 "L22": "warm, quiet", "L23": "excited, childlike", "L24": "amused, tired", "L25": "shy, childlike",
 "L26": "hushed, uneasy", "L27": "gentle, worried", "L28": "innocent, childlike", "L29": "casual, childlike",
 "L30": "low, worried",
 "L31": "quiet, steady", "L32": "cheerful, childlike", "L33": "tense, hushed", "L34": "cold, smug",
 "L35": "firm", "L36": "cold, whispering", "L37": "low, slow, ominous", "L38": "hushed, worried",
 "L39": "tense, determined", "L40": "low, calm, without turning", "L41": "angry, desperate", "L42": "low, grave",
 "L43": "low, slow, ominous", "L44": "terrified, breathless", "L45": "scared, muffled, childlike",
 "L46": "terrified, running, breathless", "L47": "breathless, determined", "L48": "breathless, whispering",
 "L49": "shocked, angry", "L50": "cold, firm", "L51": "breathless, grave", "L52": "low, satisfied",
 "L53": "low, slow, proud, ominous", "L54": "slow, haunted, quiet",
}
TTS_METIN = {
 "L15": "Kurallar basit: çöpler yirmi üçte kapıda.",
 "L31": "Saat yirmi üçte torbaları topladım.",
 "L23": "Abla! Artık kapıcı sen misin?",
}
ISLE = {"L04": "bodrum", "L06": "bodrum", "L21": "ruh", "L37": "ruh", "L40": "bodrum", "L42": "bodrum",
        "L43": "bodrum", "L45": "kapi", "L52": "bodrum", "L53": "bodrum"}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 54. çekimde son "tık": Defne'nin cümlesinden sonra (görüntü b04 aynı formülü kullanır)
SON_TIK = round(0.45 + _sure("L54") + 0.45, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("korku_vurus", 1, 0.0, -22), ("kagit", 2, 0.1, -16), ("flas", 4, 0.0, -10), ("korku_vurus", 6, 0.2, -18),
 ("kilit", 7, 0.3, -8), ("demir_kapi", 7, 0.9, -12), ("merdiven", 8, 0.0, -19),
 ("flas", 9, 0.0, -11), ("korku_vurus", 11, 0.5, -21),
 ("anahtar", 13, 0.3, -16), ("kapi_kapan", 20, 1.8, -13),
 ("boya_kalemi", 22, 0.2, -16), ("kagit", 25, 0.6, -18), ("kapi_kapan", 30, 0.2, -15),
 ("poset", 31, 0.3, -12), ("poset", 31, 1.8, -15), ("kapi_aralik", 34, 0.0, -14), ("kapi_kapan", 36, 2.35, -11),
 ("basinc", 37, 0.0, -11), ("kurek", 39, 0.4, -13), ("kurek", 39, 2.0, -15),
 ("flas", 43, 0.0, -10), ("kukreme", 43, 0.05, -6), ("ates_merdiven", 44, 0.0, -9), ("sicak_kapi", 45, 0.0, -12),
 ("kosu", 46, 0.0, -10), ("anahtar", 47, 0.5, -12), ("flas", 48, 0.0, -11), ("kilit", 48, 0.05, -10),
 ("korku_vurus", 49, 0.0, -16), ("poset", 50, 0.6, -13), ("kukreme", 51, 0.9, -8), ("basinc", 52, 0.0, -16),
 ("korku_vurus", 53, 0.1, -18), ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("sehir_gun", 1, 3, -30), ("komurluk", 4, 7, -17), ("kazan", 4, 7, -22), ("bodrum", 8, 8, -24),
 ("sehir_gun", 9, 12, -31), ("sehir_gun", 13, 20, -32), ("kazan", 21, 21, -18),
 ("sehir_gun", 22, 30, -32),
 ("apartman_gece", 31, 36, -22), ("saat_gece", 31, 31, -20), ("kalp_atisi", 33, 34, -17),
 ("kazan", 37, 43, -15), ("kazan", 44, 47, -20), ("kalp_atisi", 45, 48, -15),
 ("apartman_gece", 47, 50, -24), ("kazan", 51, 54, -16),
]
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k3_sabah", 1, 3, -20, 4.0), ("k10_komurluk", 4, 8, -19, 20.0), ("k3_sabah", 9, 12, -22, 14.0),
 ("k8_defter", 14, 21, -20, 4.0), ("k7_ninni", 22, 30, -20, 2.0),
 ("k11_kapici", 31, 43, -18, 0.0), ("k9_kazan", 44, 51, -18, 30.0), ("k2_gece", 52, 54, -23, 20.0),
 ("k6_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L41": 1.0, "L49": 1.0, "L45": -0.5}
ANI = {"L05"}
GIR_CIK = {"k3_sabah": (0.6, 0.6), "k10_komurluk": (0.4, 0.4), "k8_defter": (0.8, 0.8), "k7_ninni": (1.0, 0.8),
           "k11_kapici": (1.2, 0.05), "k9_kazan": (0.3, 0.6), "k2_gece": (1.0, 0.8), "k6_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 1.6, 0.0), "kapi_kapan": (0.0, None, -0.4)}


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k11_kapici":  # 43: kükremeyle kesilir
            m["b"] = bul[43]["a"] + 0.05
