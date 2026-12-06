# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 5. Bölüm: "Son Torba" (sezon finali) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — ekmekli kapılar, bir numara
 1: (3.0, "acilis", 0.10, 0), 2: (2.4, "kesme", 0.4, 0.3), 3: (2.6, "kesme", 0.4, 0.3),
 # SAHNE 1 — yalvarış
 4: (2.6, "flas", 0.4, 0), 5: (2.4, "kesme", 0.4, 0), 6: (2.4, "kesme", None, 0), 7: (2.4, "kesme", None, 0.1),
 8: (2.6, "kesme", None, 0), 9: (2.0, "kesme", None, 0.2), 10: (2.6, "kesme", 0.4, 0.3), 11: (3.0, "kesme", 0.3, 0),
 12: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 2 — Rıza'nın sırrı
 13: (3.0, "siyah", 0.5, 0), 14: (2.6, "kesme", 0.4, 0), 15: (2.2, "kesme", None, 0), 16: (3.0, "kesme", 0.2, 0.2),
 17: (1.8, "kesme", None, 0.1), 18: (2.8, "kesme", 0.2, 0.3), 19: (1.8, "kesme", None, 0.1), 20: (2.6, "kesme", 0.2, 0.3),
 21: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 3 — defter
 22: (3.0, "siyah", 0.5, 0), 23: (2.6, "kesme", 0.3, 0), 24: (2.2, "kesme", None, 0), 25: (2.6, "kesme", None, 0.1),
 26: (2.4, "kesme", 0.3, 0), 27: (2.6, "kesme", 0.4, 0.2), 28: (2.4, "kesme", 0.2, 0), 29: (2.2, "kesme", 0.3, 0.2),
 30: (2.0, "kesme", 0.3, 0.3),
 # SAHNE 4 — son torba
 31: (3.0, "siyah", 0.5, 0), 32: (2.6, "kesme", 0.4, 0.2), 33: (2.6, "kesme", 0.3, 0.2), 34: (2.4, "kesme", 0.3, 0),
 35: (2.4, "kesme", None, 0), 36: (2.6, "kesme", None, 0.1), 37: (2.8, "kesme", 0.9, 0.2), 38: (2.6, "kesme", 0.3, 0.3),
 # SAHNE 5 — kazan söner
 39: (3.2, "siyah", 0.6, 0), 40: (2.8, "kesme", 0.3, 0.2), 41: (2.2, "kesme", None, 0), 42: (2.8, "kesme", None, 0.3),
 43: (2.8, "kesme", 0.3, 0), 44: (2.2, "flas", 0, 0), 45: (2.8, "kesme", 0.4, 0.2), 46: (3.2, "kesme", 0.4, 0.3),
 47: (3.0, "kesme", 0.6, 0.3), 48: (2.8, "kesme", 0.3, 0.2), 49: (2.4, "kesme", None, 0.3), 50: (3.4, "kesme", 0.4, 0.5),
 51: (2.8, "siyah", 0.5, 0), 52: (2.8, "kesme", 0.4, 0.2), 53: (3.2, "kesme", 0.4, 0.3), 54: (3.6, "kesme", 0.4, 1.0),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "quiet, morning, uneasy", "L02": "low, slow, meaningful", "L03": "shocked, whispering, afraid",
 "L04": "desperate, panicked, shouting", "L05": "calm, cold", "L06": "panicked, accusing, shaky",
 "L07": "cold, firm", "L08": "desperate, pleading", "L09": "firm, quiet",
 "L10": "low, cold, hesitant", "L11": "hushed, noticing", "L12": "low, slow, warm",
 "L13": "quiet, determined", "L14": "low, warm, without turning", "L15": "determined, quiet",
 "L16": "low, slow, grave", "L17": "hushed, hopeful", "L18": "low, slow, peaceful",
 "L19": "quiet, emotional", "L20": "low, gentle", "L21": "low, slow, warning",
 "L22": "quiet, steady", "L23": "firm, calm", "L24": "nervous, defensive", "L25": "nervous, whispering",
 "L26": "shouting, scared, childlike", "L27": "tense, hushed", "L28": "panicked, shouting",
 "L29": "hushed, tense", "L30": "urgent, scared, childlike",
 "L31": "quiet, steady", "L32": "quiet, determined", "L33": "quiet, brave", "L34": "desperate, angry",
 "L35": "calm, firm", "L36": "desperate, shaking", "L37": "low, deep, commanding", "L38": "hushed, amazed",
 "L39": "tense, awed", "L40": "low, slow, relieved", "L41": "gentle, emotional", "L42": "low, warm, tired",
 "L43": "determined, emotional", "L45": "amazed, quiet", "L46": "awed, whispering",
 "L47": "warm, peaceful, smiling", "L48": "warm, gentle", "L49": "emotional, tearful",
 "L50": "soft, emotional", "L51": "calm, morning, peaceful", "L52": "warm, cheerful",
 "L53": "calm, satisfied", "L54": "excited, happy, childlike",
}
TTS_METIN = {}
ISLE = {"L12": "ruh", "L14": "bodrum", "L16": "bodrum", "L18": "bodrum", "L20": "bodrum", "L21": "ruh",
        "L37": "bodrum", "L40": "bodrum", "L42": "bodrum", "L47": "bodrum", "L48": "bodrum"}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 54. çekimde son "tık": Arda'nın cümlesinden sonra (görüntü b05 aynı formülü kullanır)
SON_TIK = round(0.4 + _sure("L54") + 0.45, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("ekmek_poset", 1, 0.6, -20), ("korku_vurus", 2, 0.3, -20), ("kapi_aralik", 3, 0.0, -15), ("flas", 4, 0.0, -10),
 ("kapi_vurma", 4, 0.05, -8), ("kapi_aralik", 5, 0.0, -15), ("korku_vurus", 10, 0.2, -20), ("merdiven", 11, 0.2, -20),
 ("merdiven", 13, 0.0, -19), ("demir_kapi", 13, 1.6, -18),
 ("korku_vurus", 26, 0.0, -18), ("sicak_kapi", 27, 0.0, -12), ("kosu", 28, 0.3, -14), ("kagit", 29, 0.1, -12),
 ("kosu", 30, 0.6, -13),
 ("poset", 31, 0.4, -12), ("keceli", 32, 0.3, -11), ("merdiven", 33, 0.0, -19), ("demir_kapi", 37, 0.1, -10),
 ("korku_vurus", 37, 0.6, -17),
 ("kukreme", 39, 0.4, -8), ("poset", 43, 0.4, -13), ("kukreme", 43, 1.1, -7), ("flas", 44, 0.0, -8),
 ("ates_sonme", 44, 0.2, -5), ("basinc", 45, 0.0, -17), ("ruh_isilti", 46, 0.3, -13), ("ruh_isilti", 50, 0.6, -12),
 ("tik", 51, 0.0, -6), ("ekmek_poset", 52, 0.8, -17), ("bavul", 53, 0.3, -12), ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("sabah_kus", 1, 3, -23), ("sehir_gun", 4, 12, -31), ("kalp_atisi", 6, 7, -18),
 ("bodrum", 13, 13, -24), ("kazan", 14, 21, -22), ("sehir_gun", 22, 30, -32), ("kalp_atisi", 27, 29, -16),
 ("apartman_gece", 31, 36, -22), ("saat_gece", 31, 32, -20), ("kazan", 37, 38, -20),
 ("kazan", 39, 43, -14), ("kalp_atisi", 41, 43, -16), ("bodrum", 45, 50, -27),
 ("sabah_kus", 51, 54, -22),
]
ORTAM_FADE = {"kazan": (0.35, 0.05)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k3_sabah", 1, 2, -20, 0.0), ("k8_defter", 4, 12, -21, 8.0), ("k5_bodrum", 13, 21, -21, 10.0),
 ("k8_defter", 23, 30, -19, 20.0), ("k2_gece", 31, 38, -21, 4.0), ("k9_kazan", 39, 43, -17, 36.0),
 ("k12_final", 45, 54, -17, 0.0), ("k12_final", "son", "son", -14, 30.0),
]

# ---- miksaj ----
BAGIR = {"L04": 1.5, "L26": 1.5, "L28": 1.0, "L34": 0.5}
ANI = set()
GIR_CIK = {"k3_sabah": (0.6, 0.15), "k8_defter": (0.8, 0.8), "k5_bodrum": (1.0, 0.8), "k2_gece": (1.0, 0.8),
           "k9_kazan": (0.6, 0.05), "k12_final": (1.5, 1.2)}
OZEL = {"kapi_kapan": (0.0, None, -0.4)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "kazan" and o["a"] < bul[44]["a"] < o["b"] + 0.5:  # kazan söner: uğultu kesilir
            o["b"] = bul[44]["a"] + 0.6


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k3_sabah":  # "Bir numara hariç." ile kesilir
            m["b"] = bul[2]["a"] + 0.4
        if m["ad"] == "k9_kazan":  # beyaz parlamayla kesilir
            m["b"] = bul[44]["a"] + 0.05
