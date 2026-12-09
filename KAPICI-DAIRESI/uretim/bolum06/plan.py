# -*- coding: utf-8 -*-
"""
KAPICI DAİRESİ — 2. Sezon, 1. Bölüm: "Altıncı Kat" (üretim kodu BOLUM=06) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 13, 22, 31, 39)

# yeni karakter sesi (replik_cikar.py, 3. bölümün seslerine ekler)
SESLER_EK = {"NERIMAN": {"id": "Xen0soH4tcGo78ododZU", "ad": "Zuhal", "stability": 0.45, "similarity": 0.8, "perde": 1.0}}

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan 0.12], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — asansör, altıncı kat
 1: (3.6, "acilis", 0.10, 0.6), 2: (3.6, "kesme", 0.5, 0.5), 3: (4.8, "kesme", 0.5, 1.6),
 # SAHNE 1 — yeni yönetici
 4: (3.0, "flas", 0.5, 0), 5: (2.8, "kesme", 0.5, 0), 6: (2.6, "kesme", None, 0), 7: (2.6, "kesme", None, 0),
 8: (2.4, "kesme", 0.3, 0), 9: (2.8, "kesme", 0.3, 0.2), 10: (2.6, "kesme", None, 0), 11: (2.4, "kesme", None, 0.1),
 12: (3.0, "kesme", 0.3, 0.4),
 # SAHNE 2 — yeni kurallar, Necdet'in telefonu
 13: (2.8, "siyah", 0.5, 0), 14: (3.2, "kesme", 0.3, 0.2), 15: (2.6, "kesme", None, 0), 16: (2.2, "kesme", None, 0),
 17: (2.6, "kesme", None, 0.3), 18: (2.6, "siyah", 0.6, 0), 19: (2.8, "kesme", 0.5, 0), 20: (2.4, "kesme", None, 0),
 21: (3.0, "kesme", 0.3, 0.5),
 # SAHNE 3 — gece yarısı, Arda asansörde
 22: (2.8, "siyah", 0.5, 0), 23: (2.4, "kesme", 0.3, 0.2), 24: (3.0, "kesme", 0.9, 0), 25: (2.0, "kesme", None, 0),
 26: (2.2, "kesme", 0.3, 0.2), 27: (2.4, "kesme", 0.3, 0.2), 28: (2.8, "kesme", 0.4, 0.2), 29: (3.0, "kesme", 0.6, 0.3),
 30: (2.4, "kesme", 0.3, 0.4),
 # SAHNE 4 — Neriman Güvercin
 31: (2.8, "siyah", 0.5, 0), 32: (2.6, "kesme", 0.3, 0), 33: (2.0, "kesme", None, 0), 34: (2.4, "kesme", 0.3, 0.1),
 35: (2.4, "kesme", None, 0), 36: (2.6, "kesme", 0.4, 0.2), 37: (3.0, "kesme", 0.5, 0.2), 38: (3.0, "kesme", 0.5, 0.4),
 # SAHNE 5 — altıncı kat
 39: (3.0, "siyah", 0.6, 0), 40: (2.6, "kesme", 0.3, 0.2), 41: (2.6, "kesme", 0.3, 0.2), 42: (2.6, "kesme", 0.3, 0.1),
 43: (2.0, "kesme", 0, 0), 44: (2.4, "kesme", 0.4, 0.3), 45: (2.8, "flas", 0.5, 0.2), 46: (2.4, "kesme", 0.3, 0.2),
 47: (2.6, "kesme", 0.3, 0.2), 48: (3.0, "kesme", 0.6, 0.2), 49: (1.8, "kesme", 0.2, 0.2), 50: (2.8, "kesme", 0.5, 0.3),
 51: (2.4, "kesme", 0.4, 0.2), 52: (3.0, "kesme", 0.7, 0.2), 53: (2.8, "kesme", 0.4, 0.2), 54: (3.6, "kesme", 0.7, 1.0),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "whispering, slow, ominous", "L02": "whispering, afraid, slow", "L03": "whispering, terrified, slow",
 "L04": "calm, reflective", "L05": "bright, cheerful, proud, announcing", "L06": "polite, smiling, charming",
 "L07": "cheerful, relieved, elderly", "L08": "excited, curious, childlike", "L09": "low, uneasy",
 "L10": "sweet, smiling, dismissive", "L11": "puzzled, polite", "L12": "cold, quiet, smile fading",
 "L13": "quiet, curious", "L14": "reading, slow, uneasy", "L15": "whispering, nervous, elderly",
 "L16": "quiet, realizing", "L17": "whispering, afraid, elderly", "L18": "quiet, tense",
 "L19": "urgent, nervous, worried", "L20": "surprised, calm", "L21": "panicked, shouting, desperate",
 "L22": "tense, hushed", "L23": "hushed, afraid", "L24": "sleepy, confused, childlike", "L25": "urgent, scared, shouting",
 "L26": "hushed, terrified", "L27": "upset, scared, childlike", "L28": "tense, slow",
 "L29": "whispering, terrified", "L30": "whispering, scared, childlike",
 "L31": "quiet, determined", "L32": "firm, tense", "L33": "cold, polite, smiling", "L34": "smug, calm, polite",
 "L35": "angry, firm", "L36": "cold, quiet, threatening", "L37": "hushed, noticing", "L38": "low, slow, realizing",
 "L39": "quiet, steady", "L40": "hushed, surprised", "L41": "quiet, brave", "L42": "hushed, tense",
 "L44": "tense, breathless", "L45": "awed, uneasy", "L46": "whispering, afraid", "L47": "hushed, shocked",
 "L48": "calm, sweet, cold, commanding", "L49": "whispering, shocked", "L50": "afraid, awed",
 "L51": "panicked, whispering", "L52": "terrified, whispering", "L53": "slow, whispering",
 "L54": "warm, sweet, triumphant, slow",
}
TTS_METIN = {"L14": "Üçüncü kural: Çöpünüzü asansöre koymayın.", "L41": "Saat yarımda asansörü çağırdım."}
ISLE = {"L19": "telefon", "L21": "telefon", "L48": "kapi", "L54": "kapi"}


def _sure(rid, vars=1.6):
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))[rid]["sure"]
    except Exception:
        return vars


# 54. çekimde son "tık": Neriman'ın cümlesinden sonra (görüntü b06 aynı formülü kullanır)
SON_TIK = round(0.7 + _sure("L54") + 0.4, 2)

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("basinc", 1, 0.0, -16), ("tik", 1, 0.15, -12), ("korku_vurus", 1, 2.6, -20),
 ("tik", 2, 0.25, -15), ("tik", 2, 0.45, -15), ("tik", 2, 0.65, -14), ("tik", 2, 0.85, -14), ("tik", 2, 1.05, -13),
 ("tik", 2, 1.4, -9), ("korku_vurus", 2, 1.4, -13), ("ding", 2, 2.5, -9), ("yukselen", 2, 1.6, -16),
 ("asansor_kapi", 3, 0.0, -13), ("surukleme", 3, 1.0, -7), ("kapi_kapan", 3, 3.45, -4), ("korku_vurus", 3, 3.45, -8), ("flas", 4, 0.0, -10),
 ("alkis", 5, 0.1, -14), ("korku_vurus", 9, 0.2, -21), ("korku_vurus", 12, 0.6, -19),
 ("kagit", 13, 0.4, -14), ("telefon_zil", 18, 0.2, -12), ("hat_kesilme", 21, 2.2, -10), ("korku_vurus", 21, 2.25, -18),
 ("ding", 24, 0.0, -10), ("asansor_kapi", 24, 0.1, -12), ("tik", 26, 0.6, -10), ("asansor_kapan", 27, 0.9, -11),
 ("ding", 28, 1.6, -12), ("surukleme", 29, 0.3, -9),
 ("kapi_vurma", 31, 1.2, -10), ("kapi_aralik", 32, 0.0, -15), ("anahtar", 34, 0.1, -14), ("korku_vurus", 36, 0.6, -20),
 ("kapi_kapan", 38, 1.3, -11),
 ("anahtar", 40, 0.2, -14), ("ding", 41, 1.4, -11), ("asansor_kapi", 41, 1.5, -13), ("kilit_kucuk", 43, 0.4, -6),
 ("tik", 43, 1.0, -9), ("flas", 45, 0.0, -9), ("ding", 45, 0.05, -9), ("asansor_kapi", 45, 0.1, -12),
 ("korku_vurus", 46, 0.3, -18), ("poset", 47, 0.5, -16), ("kapi_gicirti", 50, 0.1, -10), ("kukreme", 50, 0.6, -14),
 ("korku_vurus", 51, 0.4, -16), ("tik_son", 52, 0.25, -5), ("korku_vurus", 53, 0.4, -18), ("tik_son", 54, SON_TIK, -3),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("floresan", 1, 2, -17), ("asansor", 1, 2, -22), ("kalp_atisi", 1, 3, -15), ("kazan", 3, 3, -24), ("sehir_gun", 4, 12, -30), ("apartman_gece", 13, 17, -24), ("apartman_gece", 18, 21, -22),
 ("saat_gece", 18, 18, -22), ("asansor", 22, 23, -22), ("apartman_gece", 24, 30, -24), ("asansor", 28, 28, -16),
 ("kalp_atisi", 29, 30, -18), ("sehir_gun", 31, 38, -32),
 ("saat_gece", 39, 40, -20), ("apartman_gece", 41, 41, -24), ("floresan", 42, 44, -22), ("asansor", 44, 44, -15),
 ("bodrum", 45, 54, -24), ("kazan", 50, 54, -22), ("kalp_atisi", 48, 53, -17),
]
ORTAM_FADE = {"asansor": (0.3, 0.2), "floresan": (0.1, 0.2)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("k14_altinci", 1, 3, -17, 0.0), ("k13_asansor", 5, 11, -22, 0.0), ("k8_defter", 13, 21, -22, 6.0),
 ("k2_gece", 22, 30, -20, 10.0), ("k8_defter", 31, 38, -21, 22.0), ("k14_altinci", 39, 54, -18, 12.0),
 ("k9_kazan", 50, 54, -21, 40.0), ("k6_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L05": 1.0, "L21": 1.5, "L25": 1.5, "L27": 0.5}
ANI = set()
GIR_CIK = {"k14_altinci": (1.0, 0.8), "k13_asansor": (0.4, 0.2), "k8_defter": (0.8, 0.8), "k2_gece": (1.0, 0.8),
           "k9_kazan": (1.5, 0.3), "k6_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.4)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "kazan" and o["a"] >= bul[50]["a"] - 0.01:  # kapı aralanınca kükreme ile gelir, son tıkla kesilir
            o["b"] = bul[54]["a"] + SON_TIK + 0.05


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "k13_asansor":  # "Altıya basmayın" ile asansör müziği kesilir
            m["b"] = bul[12]["a"] + 0.3
        if m["ad"] in ("k14_altinci", "k9_kazan") and m["a"] >= bul[39]["a"] - 0.01:  # son tıkla kesilir
            m["b"] = bul[54]["a"] + SON_TIK + 0.05
