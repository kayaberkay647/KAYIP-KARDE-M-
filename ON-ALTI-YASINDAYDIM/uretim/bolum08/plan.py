# -*- coding: utf-8 -*-
"""16 YAŞINDAYDIM, KOCAM 41 — 8. Bölüm (FİNAL): "Dört Gelin" (BOLUM=08). Müzik ve efektler kütüphaneden."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "araclar"))
from sesler16 import SESLER

BITIS_KARTI = 6.5
SAHNE_BASI = (1, 5, 13, 15)
k = "kesme"
PLAN = {
 1: (3.4, "acilis", 0.10, 0.5), 2: (2.4, k, 0.15, 0.2), 3: (2.6, k, 0.15, 0.3), 4: (2.8, k, 0.2, 0.4),
 5: (3.0, "siyah", 0.3, 0.3), 6: (2.6, k, 0.3, 0.3), 7: (2.2, k, 0.15, 0.3), 8: (2.6, k, 0.3, 0.3),
 9: (3.0, k, 0.4, 0.4), 10: (2.6, k, 0.3, 0.3), 11: (3.2, k, 0.5, 0.4), 12: (3.4, k, 0.4, 0.6),
 13: (3.4, "siyah", 0.5, 0.4), 14: (1.8, k, 0, 0),
 15: (3.4, "flas", 0.6, 0.4), 16: (3.0, k, 0.4, 0.3), 17: (3.2, k, 0.4, 0.4), 18: (3.0, k, 0.4, 0.4),
 19: (3.0, k, 0.4, 0.4), 20: (3.6, k, 0.5, 1.4),
}
TTS_ETIKET = {
 "L01": "whispers", "L02": "screams", "L03": "shouting", "L04": "defiant", "L05": "firm",
 "L06": "cold", "L07": "terrified", "L08": "firm, sad", "L09": "quiet", "L10": "shouting",
 "L11": "quiet", "L12": "crying", "L13": "proud", "L15": "warm", "L16": "warm",
 "L17": "warm", "L18": "smiling", "L19": "warm", "L20": "calm, proud",
}
TTS_METIN = {"L12": "Ben de on altı yaşındaydım... Kimse beni korumadı.", "L20": "On altı yaşındaydım... Ama hikâyem orada bitmedi."}
ISLE = {}


def _ses():
    import json
    try:
        return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "veri", "seslendirme.json"), encoding="utf-8"))
    except Exception:
        return {}


def _sure(rid, vars=1.6):
    return _ses().get(rid, {}).get("sure", vars)


VURUS3 = round(0.15 + _sure("L03", 1.4) + 0.05, 2)
VURUS6 = round(0.3 + _sure("L06", 1.4) + 0.05, 2)

EFEKT = [
 ("kalp_atisi", 1, 0.0, -14), ("korku_vurus", 3, VURUS3, -11), ("korku_vurus", 6, VURUS6, -11),
 ("cocuk_kosu", 9, 0.2, -14), ("kopek", 10, 0.0, -18), ("asma_kilit", 14, 0.0, -8), ("dusus", 14, 0.5, -12),
]
ORTAM = [("dere", 1, 9, -26), ("ruzgar_dag", 10, 12, -24), ("kalabalik_gece", 10, 12, -24),
         ("koy_sabah", 13, 14, -28), ("okul_bahce", 15, 16, -26), ("koy_sabah", 17, 20, -27)]
ORTAM_FADE = {"dere": (0.6, 0.4), "ruzgar_dag": (0.4, 0.4), "kalabalik_gece": (0.6, 0.6), "koy_sabah": (0.6, 0.6), "okul_bahce": (0.6, 0.6)}
MUZIK = [("b4_dere", 1, 12, -20, 0.0), ("b3_hilal", 13, 14, -20, 0.0), ("b5_okul", 15, 20, -18, 0.0),
         ("m8_son", "son", "son", -14, 0.0)]
BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b4_dere": (0.5, 0.8), "b3_hilal": (0.8, 0.8), "b5_okul": (1.0, 1.2), "m8_son": (0.3, 0.6)}
OZEL = {}
