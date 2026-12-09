# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM, KOCAM 41 — 2. Bölüm: "Donmuş Dere" (üretim kodu BOLUM=02) · çekim / ses planı
3_zaman.py ve 4_mix.py tarafından okunur. İlk replik 0,1. saniyede başlar; göz, cümlenin ikinci yarısında açılır.
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 9, 14, 20, 26, 31)

# karakter sesleri (replik_cikar.py → veri/replikler.json) — 1. bölümle aynı; Gülizar yeni
SESLER = {
 "ZELAL":   {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "HUSNU":   {"id": "LCHGt3rsPMP50Vs28amI", "ad": "Mehmet Derindağ", "stability": 0.5, "similarity": 0.8, "perde": 1.0},
 "HATICE":  {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "BERFIN":  {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.4, "similarity": 0.8, "perde": 1.05},
 "FADIME":  {"id": "Hvrobr8BhLPfiaSv2cHi", "ad": "Gamze", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
 "GULIZAR": {"id": "uKVeTbj0O6ca7CnOrZXx", "ad": "Zeynep (derin)", "stability": 0.45, "similarity": 0.8, "perde": 1.0},
}

k = "kesme"
# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan], replik sonrası ek süre)
PLAN = {
 # SOĞUK AÇILIŞ — bu gece, konak koridoru
 1: (4.6, "acilis", 0.10, 0.25), 2: (3.0, k, 0.3, 0.3), 3: (3.4, k, 0.3, 0.4),
 # SAHNE 1 — bir hafta önce: sandık gecesi
 4: (3.4, "flas", 0.4, 0.1), 5: (2.8, k, 0.3, 0), 6: (2.2, k, None, 0.1), 7: (3.2, k, 0.2, 0.15), 8: (2.8, k, 0.4, 0.25),
 # SAHNE 2 — sabah, konak
 9: (2.8, "siyah", 0.5, 0), 10: (2.4, k, 0.3, 0), 11: (2.6, k, 0.3, 0.45), 12: (2.6, k, 0.3, 0), 13: (2.4, k, 0.2, 0.5),
 # SAHNE 3 — dere boyu
 14: (3.0, "siyah", 0.6, 0.1), 15: (2.6, k, 0.3, 0), 16: (2.4, k, None, 0.1), 17: (3.2, k, 0.2, 0), 18: (2.6, k, 0.2, 0.5),
 19: (3.0, k, 0.4, 0.35),
 # SAHNE 4 — konak bahçesi: Berfin
 20: (2.4, "siyah", 0.5, 0), 21: (2.4, k, 0.2, 0), 22: (3.2, k, 0.3, 0.1), 23: (3.2, k, 0.3, 0.3), 24: (2.2, k, 0.2, 0.1),
 25: (2.6, k, 0.3, 0.45),
 # SAHNE 5 — gece: Hatice'nin sırrı
 26: (2.8, "siyah", 0.6, 0), 27: (3.2, k, 0.3, 0.1), 28: (3.4, k, 0.4, 0.2), 29: (2.4, k, 0.3, 0.2), 30: (2.8, k, 0.3, 0.2),
 # SAHNE 6 — bu gece: kilitli oda
 31: (3.0, "siyah", 0.5, 0), 32: (2.6, k, 0.5, 0.3), 33: (3.0, k, 0.4, 0.2), 34: (2.4, k, 0.3, 0.2), 35: (2.8, k, 0.4, 0.3),
 36: (3.4, k, 0.5, 0.1), 37: (3.4, k, 0.4, 0.45), 38: (2.8, k, 0, 0), 39: (2.8, k, 0.3, 0.2), 40: (2.6, k, 0.4, 0.2),
 41: (2.8, k, 0.3, 0.6), 42: (3.4, k, 0.6, 1.1),
}

# ---- seslendirme ----
TTS_ETIKET = {
 "L01": "slow, haunting, clear, steady voice, a tremble at the end", "L02": "sad, slow, haunting", "L03": "quiet, trembling, slow",
 "L04": "quiet, uneasy, remembering", "L05": "cold, low, menacing", "L06": "timid, trembling, curious", "L07": "cold, slow, final",
 "L08": "hushed, tense",
 "L09": "quiet, observant", "L10": "hushed, uneasy", "L11": "hushed, frightened", "L12": "cold, calm, threatening",
 "L13": "cold, slow, menacing",
 "L14": "tired, sad, quiet", "L15": "warm, sad, elderly", "L16": "careful, curious, quiet",
 "L17": "whispering, secretive, elderly", "L18": "whispering, ominous, elderly, slow", "L19": "shocked realization, quiet, slow",
 "L20": "excited, calling out, childlike", "L21": "overjoyed, near tears, breathless", "L22": "shy, hopeful, childlike, sweet",
 "L23": "emotional, crying softly, moved", "L24": "sharp, cold, suspicious, calling out", "L25": "nervous, lying, quiet",
 "L26": "hushed, tense", "L27": "hushed, tense, slow", "L28": "soft, sad, tender, quiet, motherly", "L29": "stunned, whispering",
 "L30": "hushed, tense",
 "L31": "hushed, determined, tense", "L32": "whispering, terrified, trembling", "L33": "sad, slow, haunting, weary",
 "L34": "whispering, determined, trembling", "L35": "breathless, tense, slow", "L36": "horrified, quiet, slow",
 "L37": "terrified, whispering, slow", "L39": "calm, sad, eerie, slow", "L40": "calm, cold, quietly menacing",
 "L41": "cold, slow, final, cruel", "L42": "sad, slow, haunting, weary",
}
TTS_METIN = {
 "L01": "Kilitli odanın anahtar deliğinden baktım... İçeriden biri de bana bakıyordu.",
 "L02": "Zelal... sonunda geldin.",
 "L03": "O evde bana adımla seslenen... tek kişi oydu.",
 "L29": "Hatice ona... kızım diyordu.",
 "L33": "Yıllardır bana kimse... adımla seslenmedi.",
 "L37": "En altta taze kazınmış bir isim vardı... Benimki.",
 "L42": "Ben de... böyle başlamıştım.",
}
# Gülizar: kapının ardından ve karanlıkta bedensiz fısıltı (normal okutulur, "Zelal" fısıltıda "Zeral" duyuluyor)
ISLE = {"L02": "hayalet", "L33": "hayalet", "L42": "hayalet"}


def _ses():
    import json, os
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))
    except Exception:
        return {}


def _sure(rid, vars=1.6):
    return _ses().get(rid, {}).get("sure", vars)


def _kelime(rid, bas, vars=1.0):
    """Replikteki bir kelimenin (baş harfleriyle) başladığı an."""
    for w in _ses().get(rid, {}).get("kelimeler", []):
        if w["k"].lower().replace("i̇", "i").startswith(bas.lower()):
            return w["a"]
    return vars


# görüntü de aynı formülleri kullanır (efektAn)
GOZ = round(0.10 + _kelime("L01", "içeri", 2.3) - 0.05, 2)    # anahtar deliğinde göz açılır
VURUS13 = round(0.2 + _sure("L13") + 0.05, 2)                  # "...dere alır."
VURUS18 = round(0.2 + _sure("L18") - 0.05, 2)                  # "...kimse düşmez."
VURUS37 = round(0.4 + _kelime("L37", "benim", 2.6), 2)          # "...Benimki."
CARP = round(0.3 + _sure("L41") + 0.12, 2)                     # Hüsnü kapıyı çarpar
SONUS = round(0.6 + _sure("L42") + 0.35, 2)                    # lamba söner

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("korku_vurus", 1, GOZ, -9), ("yukselen", 1, 0.3, -22),
 ("dusus", 2, 0.0, -11), ("korku_vurus", 2, 0.05, -22), ("flas", 4, 0.0, -10),
 ("anahtar_halka", 8, 0.2, -12),
 ("tepsi", 10, 1.3, -14), ("korku_vurus", 11, 0.3, -21), ("tespih", 12, 0.1, -13), ("korku_vurus", 13, VURUS13, -13),
 ("tokmak", 15, 0.0, -14), ("tokmak", 17, 0.0, -22), ("korku_vurus", 18, VURUS18, -12), ("yukselen", 19, 0.6, -18),
 ("ayak_toprak", 21, 0.0, -15), ("cocuk_kosu", 25, 1.0, -15),
 ("ayak_koridor", 26, 0.3, -15), ("kilit_acilir", 27, 0.6, -12), ("kapi_gicirti", 27, 1.3, -16), ("kapi_kapan", 27, 2.7, -18),
 ("kilit_kapanir", 30, 0.3, -12), ("anahtar_halka", 30, 1.7, -16),
 ("anahtar_halka", 31, 1.2, -14), ("kilit_acilir", 35, 0.5, -7), ("kapi_gicirti", 36, 0.05, -9),
 ("korku_vurus", 37, VURUS37, -10), ("tespih", 40, 0.2, -12), ("ayak_koridor", 40, 0.6, -18),
 ("kapi_kapan", 41, CARP, -5), ("korku_vurus", 41, CARP + 0.02, -9),
 ("kilit_kapanir", 42, 0.15, -6), ("lamba_ufle", 42, SONUS, -5), ("korku_vurus", 42, SONUS + 0.08, -11),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("konak_gece", 1, 3, -21), ("gaz_lambasi", 1, 3, -26), ("kalp_atisi", 2, 3, -18),
 ("konak_gece", 4, 8, -23), ("gaz_lambasi", 4, 8, -28),
 ("koy_sabah", 9, 13, -31),
 ("dere", 14, 19, -20), ("koy_sabah", 14, 19, -30),
 ("koy_sabah", 20, 25, -24),
 ("konak_gece", 26, 30, -21), ("gaz_lambasi", 26, 30, -27),
 ("konak_gece", 31, 42, -20), ("gaz_lambasi", 31, 42, -27), ("kalp_atisi", 32, 37, -19), ("besik", 36, 41, -16), ("ninni", 38, 39, -15),
]
ORTAM_FADE = {"ninni": (1.0, 0.08), "gaz_lambasi": (0.2, 0.05), "konak_gece": (0.35, 0.3), "besik": (0.6, 0.05), "dere": (0.6, 0.6)}
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("b2_acilis", 1, 3, -18, 0.0), ("m6_konak", 4, 8, -21, 0.0), ("b2_sabah", 9, 13, -22, 0.0), ("b2_dere", 14, 19, -20, 0.0),
 ("b2_berfin", 20, 25, -19, 0.0), ("m7_gece", 26, 30, -20, 0.0), ("b2_oda", 31, 42, -18, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

# ---- miksaj ----
BAGIR = {"L01": 2.5, "L02": 1.5, "L03": 1.5, "L20": 1.0, "L21": 0.5, "L24": 1.0, "L28": 3.5, "L32": 1.0, "L33": 1.0,
         "L34": 0.5, "L42": 1.0}
ANI = set()
KURU = {"L02"}  # açılışta "Zelal" net duyulsun
GIR_CIK = {"b2_acilis": (0.3, 0.5), "m6_konak": (1.0, 0.8), "b2_sabah": (0.8, 0.8), "b2_dere": (1.0, 0.8), "b2_berfin": (0.8, 0.12),
           "m7_gece": (1.2, 0.8), "b2_oda": (1.5, 0.1), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.62), "kapi_gicirti": (0.0, 2.2, 0.0), "tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "ninni":  # Gülizar konuşunca ninni susar
            o["b"] = bul[39]["a"] + 0.3
        if o["ad"] == "besik":  # kapı çarpınca beşik durur
            o["b"] = bul[41]["a"] + CARP
        if o["ad"] in ("konak_gece", "gaz_lambasi", "kalp_atisi") and o["a"] >= bul[31]["a"] - 0.01:  # lamba sönünce sessizlik
            o["b"] = min(o["b"], bul[42]["a"] + SONUS + 0.1)


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "b2_berfin":  # Hatice "Gelin!" diye seslenince müzik kesilir
            m["b"] = bul[24]["a"] + 0.25
        if m["ad"] == "b2_oda":  # lamba sönünce müzik kesilir
            m["b"] = bul[42]["a"] + SONUS + 0.1
