# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM, KOCAM 41 — 3. Bölüm: "Beşik" (üretim kodu BOLUM=03) · çekim / ses planı
İlk replik 0,1. saniyede başlar; "boş beşikten" derken bebek ağlar.
Gerçekçi ses: sade duygu etiketleri, biraz daha düşük kararlılık (daha canlı, insan gibi okuma).
"""
BITIS_KARTI = 5.5
SAHNE_BASI = (1, 4, 8, 15, 21, 28, 36)

SESLER = {
 "ZELAL":   {"id": "fX2E2RN5ErvSbyB10f04", "ad": "Ladin", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
 "HUSNU":   {"id": "LCHGt3rsPMP50Vs28amI", "ad": "Mehmet Derindağ", "stability": 0.42, "similarity": 0.8, "perde": 1.0},
 "HATICE":  {"id": "bqaNYmxFgK1TN7CL95PZ", "ad": "Tomris", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "BERFIN":  {"id": "NNn9dv8zq2kUo7d3JSGG", "ad": "Derya (çocuk)", "stability": 0.36, "similarity": 0.8, "perde": 1.05},
 "FADIME":  {"id": "Hvrobr8BhLPfiaSv2cHi", "ad": "Gamze", "stability": 0.4, "similarity": 0.8, "perde": 1.0},
 "GULIZAR": {"id": "uKVeTbj0O6ca7CnOrZXx", "ad": "Zeynep (derin)", "stability": 0.38, "similarity": 0.8, "perde": 1.0},
}

k = "kesme"
PLAN = {
 # SOĞUK AÇILIŞ
 1: (4.4, "acilis", 0.10, 0.45), 2: (3.0, k, 0.3, 0.3), 3: (3.2, k, 0.3, 0.4),
 # SAHNE 1 — sabah: tepsi
 4: (3.0, "flas", 0.6, 0.1), 5: (2.6, k, 0.2, 0.1), 6: (2.6, k, 0.3, 0.2), 7: (2.6, k, 0.5, 0.4),
 # SAHNE 2 — Gülizar'ın hikâyesi
 8: (3.2, "siyah", 0.8, 0.4), 9: (2.8, k, 0.3, 0.1), 10: (2.4, k, 0.3, 0.2), 11: (3.0, k, 0.3, 0.2), 12: (3.0, k, 0.3, 0.2),
 13: (3.2, k, 0.3, 0.5), 14: (2.8, k, 0.3, 0.2),
 # SAHNE 3 — dışarıda
 15: (2.4, "siyah", 0.5, 0), 16: (2.4, k, 0.2, 0), 17: (2.6, k, 0.2, 0.1), 18: (2.6, k, 0.4, 0.1), 19: (2.6, k, 0.3, 0.1),
 20: (2.8, k, 0.4, 0.3),
 # SAHNE 4 — gece: hilal
 21: (3.0, "siyah", 0.5, 0), 22: (2.2, k, 0.3, 0.1), 23: (2.4, k, 0.2, 0.2), 24: (3.0, k, 0.4, 0.3), 25: (3.4, k, 0.4, 0.2),
 26: (3.0, k, 0.3, 0.3), 27: (2.8, k, 0.2, 0.5),
 # SAHNE 5 — kapının ardında
 28: (3.0, "siyah", 0.4, 0.2), 29: (2.2, k, 0, 0), 30: (2.6, k, 0.3, 0.2), 31: (2.4, k, 0.2, 0.2), 32: (2.2, k, 0.2, 0.1),
 33: (2.8, k, 0.3, 0.5), 34: (2.4, k, 0.15, 0.3), 35: (2.4, k, 0.4, 0.4),
 # SAHNE 6 — son
 36: (2.6, k, 0.3, 0.1), 37: (2.4, k, 0.3, 0.1), 38: (2.4, k, 0.2, 0.1), 39: (2.8, k, 0.4, 0.2), 40: (2.8, k, 0.3, 0.5),
 41: (2.6, k, 0.4, 0.2), 42: (3.2, k, 0.6, 1.0),
}

TTS_ETIKET = {
 "L01": "quiet, shaken", "L02": "soft whisper, tender", "L03": "quiet, horrified",
 "L04": "desperate, pleading, close to tears", "L05": "cold, flat", "L06": "softer, quiet, almost tender", "L07": "quiet, bitter",
 "L08": "hushed", "L09": "tired, quiet, sad", "L10": "quiet, sad, a small smile", "L11": "tender, quiet",
 "L12": "voice breaking, holding back tears", "L13": "crying quietly, haunted", "L14": "quiet, heavy",
 "L15": "calling out, worried", "L16": "surprised, warm", "L17": "near tears", "L18": "calm, cold, polite",
 "L19": "whispering, firm", "L20": "quiet",
 "L21": "hushed", "L22": "curious, soft", "L23": "warm, a small smile", "L24": "whispering, stunned",
 "L25": "slow, realizing, shaken", "L26": "slow, hushed", "L27": "overwhelmed, crying, desperate",
 "L28": "hushed, tense", "L30": "slow, calm, menacing", "L31": "cold, amused", "L32": "terrified, whispering",
 "L33": "cold, slow", "L34": "screaming, desperate", "L35": "quiet, shaken",
 "L36": "urgent, trembling", "L37": "tired, flat", "L38": "quiet, bitter", "L39": "whispering",
 "L40": "stunned, slow", "L41": "quiet, determined", "L42": "whispering, slow",
}
TTS_METIN = {
 "L01": "Kilitli odada ilk gece... boş beşikten bir bebek ağladı.",
 "L02": "Ağlama kızım... annen burada.",
 "L24": "Dokuz... Kızım da dokuz yaşında olurdu.",
 "L42": "Beşik... artık boş kalmayacak.",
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


def _kelime(rid, bas, vars=1.0):
    for w in _ses().get(rid, {}).get("kelimeler", []):
        if w["k"].lower().replace("i̇", "i").startswith(bas.lower()):
            return w["a"]
    return vars


BEBEK = round(0.10 + _kelime("L01", "boş", 1.6) - 0.1, 2)      # boş beşikten bebek ağlar
VURUS1 = round(0.10 + _sure("L01", 3.8) + 0.05, 2)
VURUS13 = round(0.3 + _sure("L13") + 0.05, 2)
VURUS27 = round(0.2 + _sure("L27") + 0.05, 2)
VURUS33 = round(0.3 + _sure("L33") + 0.05, 2)
VURUS40 = round(0.3 + _sure("L40") + 0.05, 2)
SONUS = round(0.6 + _sure("L42") + 0.35, 2)                     # mum söner

EFEKT = [
 ("bebek_aglama", 1, BEBEK, -12), ("korku_vurus", 1, VURUS1, -10),
 ("flas", 4, 0.0, -12), ("kilit_acilir", 4, 0.0, -14), ("kapi_gicirti", 4, 0.25, -16),
 ("kapi_kapan", 7, 0.15, -12), ("kilit_kapanir", 7, 0.9, -12),
 ("korku_vurus", 8, 1.6, -20), ("korku_vurus", 13, VURUS13, -14),
 ("tespih", 18, 0.1, -14),
 ("yukselen", 25, 0.5, -18), ("ruzgar_dag", 26, 0.0, -18), ("korku_vurus", 27, VURUS27, -11),
 ("ayak_koridor", 28, 0.2, -16), ("tespih", 29, 0.2, -12), ("korku_vurus", 33, VURUS33, -11),
 ("kapi_yumruk", 34, 0.05, -9), ("ayak_koridor", 35, 0.3, -20),
 ("korku_vurus", 40, VURUS40, -12),
 ("lamba_ufle", 42, SONUS, -8), ("korku_vurus", 42, SONUS + 0.08, -11),
]
ORTAM = [
 ("konak_gece", 1, 3, -26), ("besik", 1, 2, -17), ("ninni_oda", 2, 3, -21), ("kalp_atisi", 3, 3, -19),
 ("konak_gece", 4, 14, -27),
 ("koy_sabah", 15, 20, -25),
 ("konak_gece", 21, 27, -26),
 ("konak_gece", 28, 35, -23), ("kalp_atisi", 30, 34, -20),
 ("konak_gece", 36, 42, -24), ("besik", 41, 42, -18),
]
ORTAM_FADE = {"ninni_oda": (0.8, 0.5), "konak_gece": (0.35, 0.3), "besik": (0.6, 0.05), "koy_sabah": (0.5, 0.5)}
MUZIK = [
 ("b3_acilis", 1, 3, -18, 0.0), ("m6_konak", 4, 7, -22, 0.0), ("b3_hikaye", 8, 14, -19, 0.0), ("b3_disari", 15, 20, -20, 0.0),
 ("b3_hilal", 21, 27, -19, 0.0), ("b3_kapi", 28, 35, -18, 0.0), ("m7_gece", 36, 42, -20, 0.0), ("m8_son", "son", "son", -14, 0.0),
]

BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b3_acilis": (0.3, 0.5), "m6_konak": (0.8, 0.8), "b3_hikaye": (1.2, 0.8), "b3_disari": (0.8, 0.8), "b3_hilal": (1.0, 0.6),
           "b3_kapi": (0.8, 0.5), "m7_gece": (1.0, 0.1), "m8_son": (0.3, 0.6)}
OZEL = {"kapi_kapan": (0.0, None, -0.62), "kapi_gicirti": (0.0, 2.2, 0.0), "tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["ad"] == "besik" and o["a"] < bul[3]["a"]:  # açılışta beşik, Gülizar konuşunca hafifler
            o["b"] = bul[3]["a"]
        if o["a"] >= bul[36]["a"] - 0.01:  # mum sönünce sessizlik
            o["b"] = min(o["b"], bul[42]["a"] + SONUS + 0.1)


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "m7_gece":
            m["b"] = bul[42]["a"] + SONUS + 0.1
