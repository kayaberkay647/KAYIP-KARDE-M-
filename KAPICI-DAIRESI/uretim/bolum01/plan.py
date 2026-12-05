# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 1. Bölüm: "Çöpünü Unutma" · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur.
İlk replik 0,1. saniyede başlar (izleyiciyi ilk anda yakalamak için).
"""
BITIS_KARTI = 5.0
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ
 1: (3.0, "acilis", 0.10, 0), 2: (2.6, "kesme", None, 0), 3: (2.4, "kesme", None, 0.2),
 # SAHNE 1 — taşınma günü
 4: (3.4, "flas", 0.35, 0), 5: (2.8, "kesme", None, 0), 6: (2.2, "kesme", None, 0), 7: (2.8, "kesme", 0.2, 0.3),
 8: (2.6, "kesme", None, 0), 9: (4.2, "kesme", 1.2, 0.2), 10: (2.6, "kesme", 0.4, 0), 11: (2.6, "kesme", None, 0),
 12: (3.0, "kesme", None, 0.45),
 # SAHNE 2 — ilk gece
 13: (3.0, "siyah", 0.45, 0), 14: (2.6, "kesme", None, 0), 15: (3.0, "kesme", 0.4, 0.2), 16: (2.2, "kesme", None, 0.3),
 17: (2.4, "kesme", 0.3, 0.2), 18: (3.6, "kesme", 0.9, 0.2), 19: (2.4, "kesme", 0.3, 0.2), 20: (3.2, "kesme", None, 0),
 21: (3.0, "kesme", 0.6, 0.2),
 # SAHNE 3 — sabah
 22: (2.6, "siyah", 0.5, 0), 23: (3.0, "kesme", None, 0), 24: (2.4, "kesme", None, 0), 25: (3.4, "kesme", 0.4, 0.2),
 26: (2.6, "kesme", None, 0), 27: (2.0, "kesme", None, 0.2), 28: (3.0, "kesme", None, 0), 29: (3.0, "kesme", None, 0.2),
 30: (3.0, "kesme", 0.2, 0.4),
 # SAHNE 4 — önceki kiracı
 31: (2.8, "siyah", 0.5, 0), 32: (2.8, "kesme", None, 0.2), 33: (3.4, "kesme", 0.2, 0.3), 34: (2.8, "kesme", None, 0),
 35: (3.6, "kesme", None, 0), 36: (2.4, "kesme", None, 0.3), 37: (3.0, "kesme", None, 0), 38: (3.6, "kesme", 0.3, 0.3),
 # SAHNE 5 — ikinci gece
 39: (3.0, "siyah", 0.5, 0), 40: (2.2, "kesme", None, 0), 41: (1.8, "kesme", 0.25, 0.1), 42: (3.4, "kesme", 0.3, 0.3),
 43: (2.6, "kesme", 0.3, 0.2), 44: (2.4, "kesme", 0.3, 0), 45: (2.8, "kesme", None, 0.2), 46: (2.4, "kesme", None, 0),
 47: (3.0, "kesme", 0.4, 0.2), 48: (3.6, "kesme", 0.4, 0.2), 49: (2.8, "kesme", 0.3, 0.2), 50: (2.8, "kesme", 0.25, 0.4),
 51: (2.0, "kesme", None, 0), 52: (3.4, "kesme", 0.4, 0.3), 53: (3.2, "kesme", 0.5, 0.3), 54: (3.4, "kesme", 0.3, 1.3),
}

# 54. çekimde son "tık": Rıza'nın cümlesinden sonra ışık söner
def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars
SON_TIK = round(0.3 + _sure("L54") + 0.42, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("tik", 1, 0.0, -9),
 ("flas", 4, 0.0, -8), ("taksi", 4, 0.1, -13), ("anahtar", 5, 0.5, -15), ("koli", 6, 1.0, -14),
 ("kagit", 9, 0.25, -18), ("merdiven", 10, 0.0, -17), ("kapi_gicirti", 10, 0.1, -12), ("kapi_kapan", 12, 3.3, -12),
 ("tik", 15, 0.15, -16), ("paspas", 16, 0.25, -15), ("mirilti_kalin", 16, 0.5, -19),
 ("tik_son", 18, 0.2, -5), ("tik", 18, 0.75, -6), ("zincir", 19, 0.05, -17),
 ("kurek", 21, 0.55, -9),
 ("zincir", 23, 0.45, -13), ("ekmek_poset", 24, 1.1, -15), ("kagit", 25, 0.1, -20),
 ("merdiven", 30, 0.0, -18),
 ("buzdolabi", 31, 0.15, -12), ("kagit", 31, 1.5, -16), ("merdiven", 36, 0.7, -17), ("posta", 37, 0.1, -17),
 ("poset", 39, 0.6, -14), ("tik_son", 40, 1.2, -5),
 ("tik_son", 42, 0.25, -7), ("tik", 42, 0.95, -7), ("tik_son", 42, 1.75, -7), ("tik", 42, 2.45, -7),
 ("mirilti_kalin", 43, 0.0, -17), ("zincir", 44, 0.2, -12), ("merdiven", 45, 0.15, -20),
 ("kurek", 47, 0.6, -8), ("korku_vurus", 50, 0.15, -13),
 ("kurek", 52, 0.0, -20), ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("apartman_gece", 1, 1, -22), ("supurge", 1, 1, -26), ("sehir_gun", 2, 3, -26),
 ("sehir_gun", 4, 9, -20), ("sehir_gun", 10, 12, -30),
 ("apartman_gece", 13, 21, -22), ("saat_gece", 13, 14, -16), ("bodrum", 15, 15, -24),
 ("supurge", 16, 17, -19), ("damla", 17, 18, -19), ("kalorifer", 19, 20, -17), ("kazan", 21, 21, -14),
 ("sehir_gun", 22, 30, -26), ("sehir_gun", 31, 37, -32), ("kalp_atisi", 33, 33, -15), ("kazan", 38, 38, -21),
 ("apartman_gece", 39, 45, -22), ("saat_gece", 39, 41, -18), ("damla", 45, 45, -20),
 ("kazan", 46, 54, -16), ("kalp_atisi", 49, 50, -13), ("mirilti_kalin", 47, 50, -16),
]
ORTAM_FADE = {"mirilti_kalin": (0.4, 0.05)}  # mırıltı 51'de aniden kesilir
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k2_gece", 1, 3, -19, 0.0), ("k1_tema", 4, 7, -17, 0.0), ("k4_not", 8, 12, -21, 0.0),
 ("k2_gece", 13, 21, -18, 8.0), ("k3_sabah", 22, 27, -18, 0.0), ("k2_gece", 28, 30, -21, 30.0),
 ("k4_not", 31, 38, -18, 12.0), ("k5_bodrum", 39, 51, -17, 0.0), ("k6_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L12": 1.0, "L17": 1.5, "L29": 1.0, "L41": 1.0, "L42": 1.0, "L43": 1.5, "L45": 1.0, "L49": 1.5, "L50": 1.0}
ANI = set()
GIR_CIK = {"k2_gece": (1.2, 0.6), "k1_tema": (0.4, 0.25), "k4_not": (1.2, 1.0), "k3_sabah": (1.0, 0.2), "k5_bodrum": (1.5, 0.05), "k6_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 1.6, 0.0), "kapi_kapan": (0.0, None, -0.4), "taksi": (0.0, None, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "mirilti_kalin":  # 51. çekimin başında kesilir
            o["b"] = bul[51]["a"] + 0.02


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k1_tema":  # "Kapıcımız..." duraksamasında kesilir
            m["b"] = bul[7]["a"] + 1.0
        if m["ad"] == "k3_sabah":  # "İlk gecenden mi unuttun?" ile kesilir
            m["b"] = bul[27]["a"] + 0.15
        if m["ad"] == "k5_bodrum":  # 51: ani sessizlik
            m["b"] = bul[51]["a"] + 0.02
