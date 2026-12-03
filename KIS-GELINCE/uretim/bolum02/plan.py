# -*- coding: utf-8 -*-
"""
KIŞ GELİNCE — 2. Bölüm: "Yoklamada Okunmayan İsim" · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından BOLUM=02 iken okunur.
"""
import json, os

_V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json")


def _sure(rid, vars=2.5):
    try:
        return json.load(open(_V, encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


BITIS_KARTI = 4.8
SAHNE_BASI = (1, 15, 23, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan], replik sonrası ek süre)
PLAN = {
 # SAHNE 1 — sınıf, yoklama
 1: (3.0, "acilis", 0.35, 0), 2: (2.4, "kesme", None, 0), 3: (3.0, "kesme", 0.4, 0), 4: (2.0, "kesme", None, 0.1),
 5: (2.0, "kesme", 0.25, 0.1), 6: (2.0, "kesme", None, 0.1), 7: (2.2, "kesme", 0.55, 0.35), 8: (3.4, "kesme", 0.3, 0),
 9: (3.0, "kesme", 0.3, 0.4), 10: (3.0, "kesme", 0.45, 0.2), 11: (3.4, "kesme", 1.6, 0.6), 12: (2.6, "kesme", None, 0),
 13: (2.6, "kesme", 0.3, 0.1), 14: (3.0, "kesme", 0.6, 0.4),
 # SAHNE 2 — teneffüs
 15: (3.2, "kesme", 0.8, 0), 16: (2.8, "kesme", 0.5, 0.1), 17: (2.2, "kesme", 0.55, 0.1), 18: (2.4, "kesme", None, 0),
 19: (3.2, "kesme", None, 0), 20: (3.2, "kesme", None, 0), 21: (3.6, "kesme", None, 0.15), 22: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 3 — köy meydanı, muhtar
 23: (2.8, "kesme", 0.4, 0), 24: (2.8, "kesme", 0.5, 0), 25: (2.4, "kesme", None, 0), 26: (3.2, "kesme", None, 0),
 27: (2.8, "kesme", None, 0.1), 28: (3.4, "kesme", 0.35, 0.3), 29: (3.4, "kesme", 0.35, 0.1), 30: (2.8, "kesme", 0.4, 0.3),
 # SAHNE 4 — Baran'ın evi, akşam
 31: (3.2, "siyah", 0.9, 0), 32: (3.2, "kesme", None, 0), 33: (3.4, "kesme", 0.25, 0), 34: (3.4, "kesme", None, 0),
 35: (3.0, "kesme", None, 0.2), 36: (3.2, "kesme", None, 0.1), 37: (3.6, "kesme", 0.3, 0), 38: (3.4, "kesme", 0.5, 0.3),
 # SAHNE 5 — lojman, ilk kar gecesi
 39: (3.4, "siyah", 1.45, 0), 40: (3.0, "kesme", 0.6, 0), 41: (2.6, "kesme", None, 0.1), 42: (2.4, "kesme", None, 0),
 43: (2.6, "kesme", 0.3, 0.1), 44: (3.0, "kesme", 0.3, 0.1), 45: (3.2, "kesme", None, 0.1), 46: (2.8, "kesme", None, 0),
 47: (2.8, "flas", 0.35, 0), 48: (3.4, "kesme", 0.3, 0.1), 49: (3.0, "kesme", 0.4, 0.2), 50: (3.6, "kesme", 0.35, 0.1),
 51: (2.8, "kesme", None, 0.3), 52: (3.2, "kesme", 0.3, 0.2), 53: (4.2, "kesme", 1.3, 0.2), 54: (3.8, "kesme", 0.5, 1.5),
}

# son çekimde tek sürgü, Baran'ın cümlesinden sonra açılır
SURGU_AC = round(0.5 + _sure("L54") + 0.55, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("kalem_tik", 1, 0.25, -12), ("defter", 2, 0.0, -16), ("kalem_tik", 5, 1.0, -18), ("kalem_tik", 7, 1.4, -18),
 ("soguk_esinti", 11, 0.15, -9), ("buz", 11, 0.7, -10), ("buz", 14, 0.2, -20),
 ("zil", 15, 0.0, -8), ("cocuk_kosu", 15, 0.35, -11), ("buz", 16, 0.1, -12), ("soguk_esinti", 22, 0.6, -18),
 ("tespih", 24, 0.0, -8), ("soguk_esinti", 28, 0.5, -16),
 ("kapi_gicirti", 31, 0.15, -9), ("kar_ruzgar", 31, 0.5, -20), ("sis_orgu", 33, 0.0, -14), ("islik", 38, 0.3, -20), ("can_uzak", 38, 1.4, -14),
 ("surgu3", 39, 0.25, -6), ("kapi_vurus3", 42, 0.35, -4), ("flas", 47, 0.0, -8), ("kar_ruzgar", 48, 0.0, -14),
 ("buz", 50, 0.55, -10), ("soguk_esinti", 51, 0.2, -16), ("kapi_vurus3", 53, 0.1, -5), ("surgu1", 54, SURGU_AC, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("sinif", 1, 9, -18), ("soba", 1, 9, -24), ("saat", 10, 14, -12), ("soba", 10, 14, -30),
 ("soba", 15, 22, -26), ("ruzgar_dag", 15, 22, -26), ("koy_ogle", 23, 28, -18), ("ruzgar_dag", 27, 30, -18),
 ("gece", 31, 31, -20), ("soba", 32, 37, -20), ("gece", 38, 38, -20),
 ("kar_gece", 40, 52, -20), ("kalp_atisi", 43, 46, -13), ("kalp_atisi", 50, 51, -15), ("gece", 53, 54, -22),
]
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("m2_sinif", 2, 9, -18, 0.0), ("m3_ninni", 19, 22, -17, 0.0), ("e2_bulut", 23, 30, -17, 0.0),
 ("e2_nine", 32, 38, -18, 0.0), ("e2_kapi", 39, 54, -17, 0.0), ("m5_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L17": 2.0, "L23": 1.0, "L45": 1.0, "L09": 0.5, "L50": 1.0, "L53": 1.0}
ANI = set()  # anı replikleri replikler.json'da isle="ani" ile işaretli
GIR_CIK = {"m2_sinif": (0.8, 0.3), "m3_ninni": (1.5, 0.8), "e2_bulut": (1.2, 1.0), "e2_nine": (1.5, 1.0), "e2_kapi": (2.0, 1.2)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "sinif":  # "Dilan... Yıldız?" sorusuyla sınıf susar
            o["b"] = bul[9]["a"] + 1.4


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "m2_sinif":  # müzik 9. çekimde kesilir
            m["b"] = bul[9]["a"] + 1.0
