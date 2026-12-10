# -*- coding: utf-8 -*-
"""16 YAŞINDAYDIM, KOCAM 41 — 7. Bölüm: "Şirin" (BOLUM=07). Kısa bölüm; müzik ve efektler kütüphaneden."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "araclar"))
from sesler16 import SESLER

BITIS_KARTI = 5.0
SAHNE_BASI = (1, 8, 15)
k = "kesme"
PLAN = {
 1: (3.4, "acilis", 0.10, 0.5), 2: (3.0, k, 0.3, 0.3), 3: (2.4, k, 0.2, 0.2), 4: (2.6, k, 0.2, 0.3),
 5: (2.6, k, 0.2, 0.2), 6: (2.8, k, 0.2, 0.3), 7: (2.8, k, 0.2, 0.4),
 8: (3.0, "siyah", 0.4, 0.3), 9: (3.2, k, 0.4, 0.4), 10: (2.6, k, 0.3, 0.3), 11: (2.8, k, 0.4, 0.3),
 12: (2.8, k, 0.2, 0.3), 13: (3.0, k, 0.3, 0.3), 14: (2.4, k, 0.2, 0.3),
 15: (3.2, "siyah", 0.5, 0.4), 16: (3.4, k, 0.4, 0.3), 17: (2.4, k, 0.2, 0.3), 18: (1.8, k, 0, 0),
 19: (2.8, k, 0.4, 0.4), 20: (2.8, k, 0.5, 0.5),
}
TTS_ETIKET = {
 "L01": "whispers", "L02": "whispers", "L03": "shocked", "L04": "tired", "L05": "suspicious",
 "L06": "grim", "L07": "urgent", "L08": "quiet", "L09": "quiet", "L10": "urgent",
 "L11": "stunned", "L12": "firm", "L13": "trembling", "L14": "firm", "L15": "tense",
 "L16": "calm", "L17": "shouting", "L19": "cold", "L20": "whispers",
}
TTS_METIN = {"L01": "Hava deliğindeki kadın... Şirin'di.", "L20": "Sonra... fener söndü."}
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
UFLE = round(0.5 + _sure("L20", 1.4) + 0.05, 2)
SONUS = round(UFLE + 0.6, 2)

EFEKT = [
 ("korku_vurus", 1, VURUS1, -10), ("sandik", 8, 0.1, -14), ("kalp_atisi", 9, 0.0, -18),
 ("dusus", 18, 0.0, -12), ("korku_vurus", 18, 0.12, -10), ("kapi_gicirti", 19, 0.0, -16),
 ("lamba_ufle", 20, UFLE, -10), ("ciglik_uzak", 20, UFLE + 0.25, -12),
]
ORTAM = [("ruzgar_dag", 1, 7, -24), ("konak_gece", 8, 9, -24), ("ruzgar_dag", 10, 14, -24),
         ("kalabalik_gece", 11, 14, -24), ("dere", 15, 20, -24)]
ORTAM_FADE = {"konak_gece": (0.35, 0.3), "ruzgar_dag": (0.4, 0.4), "kalabalik_gece": (0.6, 0.6), "dere": (0.6, 0.4)}
MUZIK = [("b5_acilis", 1, 7, -19, 0.0), ("b3_hikaye", 8, 14, -21, 0.0), ("b4_dere", 15, 20, -19, 0.0),
         ("m8_son", "son", "son", -14, 0.0)]
BAGIR = {}
ANI = set()
KURU = set()
GIR_CIK = {"b5_acilis": (0.3, 0.6), "b3_hikaye": (0.8, 0.6), "b4_dere": (0.8, 0.1), "m8_son": (0.3, 0.6)}
OZEL = {}


def ortam_ayar(ortam, bul):
    for o in ortam:
        if o["b"] >= bul[20]["a"]:
            o["b"] = min(o["b"], bul[20]["a"] + SONUS + 0.4)


def muzik_ayar(muzik, bul):
    for m in muzik:
        if m["ad"] == "b4_dere":
            m["b"] = bul[20]["a"] + UFLE + 0.05
