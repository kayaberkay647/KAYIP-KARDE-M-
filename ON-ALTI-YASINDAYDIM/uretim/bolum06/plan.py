# -*- coding: utf-8 -*-
"""16 YAŞINDAYDIM, KOCAM 41 — 6. Bölüm: "Tespih" (BOLUM=06). Kısa bölüm; müzik ve efektler kütüphaneden."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "araclar"))
from sesler16 import SESLER

BITIS_KARTI = 5.0
SAHNE_BASI = (1, 4, 11, 19)
k = "kesme"
PLAN = {
 1: (3.6, "acilis", 0.10, 0.5), 2: (3.0, k, 0.3, 0.3), 3: (2.4, k, 0.15, 0.4),
 4: (2.8, "siyah", 0.4, 0.2), 5: (2.4, k, 0.15, 0.1), 6: (2.6, k, 0.3, 0.3), 7: (3.0, k, 0.4, 0.3),
 8: (1.8, k, 0, 0), 9: (3.2, k, 0.4, 0.4), 10: (2.6, k, 0.2, 0.3),
 11: (3.0, "siyah", 0.6, 0.4), 12: (3.0, k, 0.4, 0.3), 13: (2.0, k, 0, 0), 14: (3.0, k, 0.5, 0.3),
 15: (1.8, k, 0, 0), 16: (2.4, k, 0.15, 0.2), 17: (3.0, k, 0.4, 0.3), 18: (3.0, k, 0.4, 0.6),
 19: (3.0, "siyah", 0.4, 0.3), 20: (3.4, k, 0.5, 0.5),
}
TTS_ETIKET = {
 "L01": "whispers", "L02": "quiet", "L03": "screams", "L04": "grim", "L05": "scared",
 "L06": "cold", "L07": "tense", "L09": "whispers", "L10": "firm", "L11": "quiet",
 "L12": "shaken", "L14": "weak", "L16": "panicked", "L17": "whispers", "L18": "menacing",
 "L19": "shaken", "L20": "whispers",
}
TTS_METIN = {"L01": "O gece Berfin'in yatağı... boştu.", "L14": "Abla... burası çok soğuk.", "L20": "Sus... Onu ben kurtaracağım."}
ISLE = {}


def _ses():
    import json
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))
    except Exception:
        return {}


def _sure(rid, vars=1.6):
    return _ses().get(rid, {}).get("sure", vars)


VURUS1 = round(0.10 + _sure("L01", 2.6) + 0.05, 2)
VURUS3 = round(0.15 + _sure("L03", 1.2) + 0.02, 2)
VURUS18 = round(0.4 + _sure("L18") + 0.05, 2)
SONUS = round(0.5 + _sure("L20") + 0.3, 2)

EFEKT = [
 ("korku_vurus", 1, VURUS1, -10), ("damla", 2, 0.2, -16), ("korku_vurus", 3, VURUS3, -11),
 ("ayak_toprak", 7, 0.0, -16), ("kalp_atisi", 8, 0.0, -12), ("kargalar", 9, 0.3, -18),
 ("ayak_koridor", 11, 0.0, -14), ("besik", 12, 0.0, -14), ("korku_vurus", 13, 0.15, -10),
 ("kapi_kapan", 15, 0.1, -8), ("kilit_kapanir", 15, 0.9, -10), ("kapi_yumruk", 16, 0.0, -12),
 ("tespih", 18, 0.0, -16), ("korku_vurus", 18, VURUS18, -11), ("korku_vurus", 20, SONUS, -9),
]
ORTAM = [("ruzgar_dag", 1, 10, -24), ("konak_gece", 11, 20, -24)]
ORTAM_FADE = {"konak_gece": (0.35, 0.3), "ruzgar_dag": (0.4, 0.4)}
MUZIK = [("b4_acilis", 1, 3, -18, 0.0), ("b5_kacis", 4, 10, -21, 0.0), ("b3_kapi", 11, 18, -20, 0.0),
         ("b5_son", 19, 20, -18, 0.0), ("m8_son", "son", "son", -14, 0.0)]
BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b4_acilis": (0.3, 0.5), "b5_kacis": (0.6, 0.6), "b3_kapi": (0.8, 0.5), "b5_son": (0.6, 0.2), "m8_son": (0.3, 0.6)}
OZEL = {"tespih": (0.0, 2.2, 0.0)}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["b"] >= bul[20]["a"]:
            o["b"] = min(o["b"], bul[20]["a"] + SONUS + 0.3)


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "b5_son":
            m["b"] = bul[20]["a"] + SONUS + 0.05
