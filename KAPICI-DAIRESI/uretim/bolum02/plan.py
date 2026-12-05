# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 2. Bölüm: "Kazan Dairesi" · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur.
İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.0
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — yatak odası
 1: (3.0, "acilis", 0.10, 0), 2: (2.8, "kesme", None, 0), 3: (2.8, "kesme", None, 0.25),
 # SAHNE 1 — ekmeksiz kapı
 4: (2.6, "flas", 0.35, 0), 5: (2.6, "kesme", 0.2, 0), 6: (2.6, "kesme", 0.3, 0.3), 7: (3.2, "kesme", 0.4, 0.2),
 8: (2.4, "kesme", 0.4, 0), 9: (2.6, "kesme", None, 0), 10: (2.4, "kesme", None, 0), 11: (2.4, "kesme", 0.7, 0.3),
 12: (3.0, "kesme", 0.35, 0.4),
 # SAHNE 2 — Arda'nın resmi
 13: (2.8, "siyah", 0.45, 0), 14: (2.4, "kesme", None, 0.2), 15: (2.6, "kesme", 0.25, 0), 16: (3.4, "kesme", 0.6, 0.3),
 17: (2.2, "kesme", None, 0), 18: (2.4, "kesme", None, 0), 19: (2.8, "kesme", None, 0), 20: (3.2, "kesme", 0.55, 0.2),
 21: (3.0, "kesme", 0.4, 0.3),
 # SAHNE 3 — küreğin sahibi
 22: (2.8, "siyah", 0.5, 0), 23: (2.4, "kesme", 0.35, 0), 24: (2.2, "kesme", None, 0), 25: (3.0, "kesme", None, 0.2),
 26: (2.8, "kesme", 0.3, 0), 27: (3.4, "kesme", 0.6, 0.3), 28: (1.8, "kesme", None, 0), 29: (2.4, "kesme", None, 0),
 30: (3.0, "kesme", 0.2, 0.5),
 # SAHNE 4 — gece kaydı
 31: (3.0, "siyah", 0.5, 0), 32: (2.8, "kesme", None, 0), 33: (2.8, "kesme", 0.3, 0.3), 34: (3.0, "kesme", 0.7, 0.2),
 35: (2.6, "kesme", 0.25, 0), 36: (3.0, "kesme", 0.3, 0.3), 37: (2.4, "kesme", None, 0), 38: (2.8, "kesme", 0.55, 0.5),
 # SAHNE 5 — kazan dairesi
 39: (3.0, "siyah", 0.5, 0), 40: (2.6, "kesme", 0.35, 0.2), 41: (2.2, "kesme", 0.35, 0.2), 42: (2.4, "kesme", None, 0),
 43: (3.0, "kesme", None, 0), 44: (2.2, "kesme", 0.3, 0.3), 45: (3.2, "kesme", 0.3, 0.2), 46: (2.8, "kesme", 0.25, 0),
 47: (2.4, "kesme", None, 0), 48: (3.0, "flas", 0.35, 0.3), 49: (2.4, "kesme", None, 0), 50: (2.6, "kesme", None, 0.3),
 51: (1.8, "kesme", None, 0), 52: (2.4, "kesme", None, 0), 53: (2.6, "kesme", 0.3, 0), 54: (3.4, "kesme", 0.45, 1.3),
}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 54. çekimde son "tık": Necdet'in cümlesinden sonra ışık söner (görüntü b02/s5_kazan.js aynı formülü kullanır)
SON_TIK = round(0.45 + _sure("L54") + 0.45, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("korku_vurus", 1, 0.0, -19),
 ("flas", 4, 0.0, -9), ("anahtar", 4, 0.0, -20), ("ekmek_poset", 4, 1.3, -17),
 ("kapi_aralik", 8, 0.05, -11), ("poset", 11, 0.2, -20),
 ("lavabo", 13, 0.0, -13), ("boya_kalemi", 15, 0.0, -17), ("kagit", 20, 0.1, -15),
 ("merdiven", 22, 0.0, -21), ("kagit", 23, 0.25, -16), ("kagit", 26, 0.05, -15), ("korku_vurus", 27, 0.55, -17),
 ("kapi_kapan", 30, 2.7, -14),
 ("poset", 31, 0.5, -13), ("zincir", 32, 0.1, -19), ("kayit_bip", 33, 1.4, -10),
 ("cizirti", 34, 0.0, -21), ("zincir", 36, 0.25, -10), ("kapi_gicirti", 36, 1.0, -15), ("tik", 36, 1.5, -13),
 ("korku_vurus", 37, 0.8, -12), ("cizirti", 38, 1.75, -6),
 ("kurek", 39, 0.15, -12), ("kurek", 40, 0.9, -11), ("basinc", 46, 0.0, -9),
 ("kukreme", 48, 0.0, -5), ("flas", 48, 0.0, -11), ("kosu", 49, 0.0, -10),
 ("tik_son", 51, 0.05, -4), ("poset", 51, 0.9, -12),
 ("tik", 52, 0.0, -4), ("korku_vurus", 52, 0.05, -10),
 ("merdiven", 54, 0.6, -21), ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("kazan", 1, 1, -25), ("sabah_kus", 1, 4, -23), ("sehir_gun", 4, 12, -30), ("bodrum", 7, 7, -26),
 ("kalp_atisi", 11, 12, -18),
 ("sehir_gun", 13, 21, -31), ("kazan", 21, 21, -18),
 ("sehir_gun", 22, 30, -33), ("kalp_atisi", 27, 27, -17),
 ("apartman_gece", 31, 33, -22), ("saat_gece", 31, 33, -20), ("apartman_gece", 34, 36, -25),
 ("kazan", 39, 48, -15), ("mirilti_kalin", 40, 40, -17), ("kalp_atisi", 45, 47, -15),
 ("apartman_gece", 49, 54, -22), ("kalp_atisi", 50, 50, -14), ("kazan", 54, 54, -19),
]
ORTAM_FADE = {"mirilti_kalin": (0.4, 0.05)}  # mırıltı 41'de aniden kesilir
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k2_gece", 1, 3, -20, 20.0), ("k3_sabah", 4, 6, -19, 0.0), ("k4_not", 7, 12, -21, 4.0),
 ("k7_ninni", 13, 20, -18, 0.0), ("k8_defter", 23, 30, -19, 0.0),
 ("k2_gece", 31, 36, -21, 0.0), ("k9_kazan", 39, 50, -17, 0.0), ("k2_gece", 52, 54, -22, 36.0),
 ("k6_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L11": 1.5, "L14": 0.5, "L25": 1.0, "L35": 1.0, "L36": 1.0, "L40": 1.5, "L50": 0.5}
ANI = set()
GIR_CIK = {"k2_gece": (1.2, 0.6), "k3_sabah": (0.6, 0.15), "k4_not": (1.2, 1.0), "k7_ninni": (1.0, 0.8),
           "k8_defter": (0.25, 0.6), "k9_kazan": (1.0, 0.05), "k6_son": (0.3, 0.6)}
OZEL = {"kapi_gicirti": (0.0, 1.6, 0.0), "kapi_kapan": (0.0, None, -0.4)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "mirilti_kalin":  # Rıza konuşmaya başlayınca kesilir
            o["b"] = bul[41]["a"] + 0.02


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k3_sabah":  # "...Emine Teyze'ninki hariç." ile kesilir
            m["b"] = bul[6]["a"] + 0.35
        if m["ad"] == "k9_kazan":  # 51: ışık söner, ani sessizlik
            m["b"] = bul[51]["a"] + 0.02
