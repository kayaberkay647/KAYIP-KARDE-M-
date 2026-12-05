# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 3. Bölüm: "Satılık Daire" · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur.
İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.0
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — 2. kat, ekmekli kapı
 1: (3.0, "acilis", 0.10, 0), 2: (2.6, "kesme", 0.3, 0), 3: (2.4, "kesme", 0.4, 0.3),
 # SAHNE 1 — satılık
 4: (2.6, "flas", 0.35, 0), 5: (2.8, "kesme", 0.3, 0.3), 6: (3.0, "kesme", 0.4, 0), 7: (2.0, "kesme", None, 0),
 8: (2.6, "kesme", 0.3, 0.2), 9: (2.4, "kesme", None, 0.2), 10: (3.0, "kesme", 0.6, 0), 11: (2.8, "kesme", 0.3, 0.2),
 12: (3.0, "kesme", 0.3, 0.5),
 # SAHNE 2 — pencereden
 13: (3.0, "siyah", 0.5, 0), 14: (3.2, "kesme", 0.5, 0.3), 15: (2.6, "kesme", 0.4, 0), 16: (2.8, "kesme", None, 0),
 17: (1.8, "kesme", None, 0.1), 18: (2.4, "kesme", None, 0.2), 19: (2.6, "kesme", None, 0), 20: (2.6, "kesme", 0.3, 0.2),
 21: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 3 — anahtar
 22: (2.8, "siyah", 0.5, 0), 23: (2.8, "kesme", 0.5, 0), 24: (2.8, "kesme", 0.3, 0), 25: (2.8, "kesme", 0.4, 0.3),
 26: (3.0, "kesme", 0.7, 0), 27: (2.4, "kesme", 0.5, 0.4), 28: (2.0, "kesme", None, 0), 29: (2.0, "kesme", None, 0),
 30: (3.2, "kesme", 0.4, 0.6),
 # SAHNE 4 — kömürlük kapısı
 31: (3.0, "siyah", 0.5, 0), 32: (2.6, "kesme", 0.3, 0.2), 33: (3.0, "kesme", 0.4, 0), 34: (2.6, "kesme", 0.3, 0),
 35: (2.2, "kesme", None, 0), 36: (3.2, "kesme", None, 0.2), 37: (2.0, "kesme", None, 0), 38: (3.0, "kesme", 0.8, 0.3),
 # SAHNE 5 — kömürlük
 39: (3.2, "siyah", 0.6, 0), 40: (3.2, "kesme", 0.3, 0.2), 41: (2.6, "kesme", 0.5, 0.3), 42: (2.8, "kesme", 0.3, 0),
 43: (2.4, "kesme", 0.4, 0), 44: (3.0, "kesme", None, 0), 45: (2.6, "kesme", None, 0.3), 46: (3.0, "kesme", 0.4, 0.2),
 47: (2.4, "kesme", 0.3, 0), 48: (2.4, "flas", 0.35, 0), 49: (3.2, "kesme", 0.3, 0.6), 50: (2.8, "kesme", 0.3, 0),
 51: (1.6, "kesme", None, 0), 52: (2.4, "kesme", 0.6, 0.2), 53: (2.6, "kesme", 0.3, 0.3), 54: (3.4, "kesme", 0.45, 1.3),
}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 54. çekimde son "tık": Defne'nin cümlesinden sonra (görüntü b03/s5_komurluk.js aynı formülü kullanır)
SON_TIK = round(0.45 + _sure("L54") + 0.45, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("korku_vurus", 1, 0.0, -21), ("kapi_vurma", 2, 0.05, -9),
 ("flas", 4, 0.0, -9), ("kagit", 4, 0.3, -17),
 ("merdiven", 6, 0.0, -19), ("anahtar", 10, 0.0, -13), ("kapi_gicirti", 10, 0.9, -17),
 ("kapi_kapan", 12, 1.9, -11),
 ("kagit", 13, 0.25, -13), ("kapi_aralik", 15, 0.0, -16), ("korku_vurus", 18, 0.6, -20),
 ("kapi_vurma", 22, 0.3, -12), ("kapi_gicirti", 23, 0.0, -19), ("telefon_zil", 26, 0.0, -12),
 ("anahtar", 27, 0.6, -24), ("kapi_kapan", 30, 2.3, -14),
 ("poset", 31, 0.4, -13), ("merdiven", 32, 0.0, -20), ("kurek", 33, 0.5, -14), ("kurek", 33, 2.2, -16),
 ("kilit", 37, 0.35, -7), ("demir_kapi", 38, 0.0, -12),
 ("komur_kayma", 42, 0.2, -9), ("komur_kayma", 43, 0.0, -16),
 ("basinc", 46, 0.0, -10), ("kapi_gicirti", 46, 0.7, -14),
 ("demir_carpma", 47, 0.0, -5), ("demir_vurma", 47, 0.5, -9),
 ("flas", 48, 0.0, -11), ("korku_vurus", 48, 0.05, -12), ("kilit", 49, 2.4, -11),
 ("kukreme", 50, 0.15, -8), ("komur_kayma", 50, 0.6, -10),
 ("fener", 51, 0.05, -3), ("korku_vurus", 52, 0.0, -13),
 ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("sabah_kus", 1, 3, -23), ("sehir_gun", 4, 12, -31), ("kalp_atisi", 11, 12, -18),
 ("sehir_gun", 13, 21, -31), ("kazan", 21, 21, -18),
 ("sehir_gun", 22, 30, -33), ("kalp_atisi", 25, 25, -17),
 ("apartman_gece", 31, 32, -22), ("saat_gece", 31, 31, -20), ("bodrum", 32, 32, -24),
 ("kazan", 33, 38, -16), ("kalp_atisi", 35, 35, -16),
 ("komurluk", 39, 50, -15), ("kazan", 46, 50, -19), ("kalp_atisi", 44, 47, -15),
 ("komurluk", 52, 54, -20), ("kalp_atisi", 53, 54, -15),
]
ORTAM_FADE = {"komurluk": (0.4, 0.05)}  # fener sönünce kömürlük sesi aniden kesilir
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k3_sabah", 1, 5, -19, 0.0), ("k8_defter", 6, 12, -21, 0.0),
 ("k7_ninni", 13, 20, -19, 6.0), ("k8_defter", 23, 30, -19, 12.0),
 ("k2_gece", 31, 38, -21, 10.0), ("k10_komurluk", 39, 50, -17, 0.0), ("k2_gece", 52, 54, -23, 36.0),
 ("k6_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L35": 0.5, "L47": 1.5, "L41": -0.5}
ANI = set()
GIR_CIK = {"k3_sabah": (0.6, 0.15), "k8_defter": (0.4, 0.8), "k7_ninni": (1.0, 0.8),
           "k2_gece": (1.2, 0.8), "k10_komurluk": (1.0, 0.05), "k6_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 1.6, 0.0), "kapi_kapan": (0.0, None, -0.4)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "komurluk" and o["a"] < bul[51]["a"] < o["b"] + 0.5:  # fener sönünce ani sessizlik
            o["b"] = bul[51]["a"] + 0.02


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k3_sabah":  # "Eşyalı... hemen teslim." ile kesilir
            m["b"] = bul[5]["a"] + 0.3
        if m["ad"] == "k10_komurluk":  # 51: fener söner, ani sessizlik
            m["b"] = bul[51]["a"] + 0.02
