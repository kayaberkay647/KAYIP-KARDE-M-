# -*- coding: utf-8 -*-
"""Bölüm yolları: BOLUM ortam değişkeni (varsayılan 01).
01 → uretim/veri, uretim/ses/diyalog, uretim/cikti (1. bölümün özgün düzeni)
NN → uretim/bolumNN/{veri, ses/diyalog, cikti} + uretim/bolumNN/plan.py
Efekt ve müzik kütüphanesi (ses/efekt, ses/muzik) bölümler arasında ortaktır."""
import importlib.util, os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOLUM = os.environ.get("BOLUM", "01")
B = KOK if BOLUM == "01" else os.path.join(KOK, f"bolum{BOLUM}")
VERI = os.path.join(B, "veri")
DIYALOG = os.path.join(B, "ses", "diyalog")
CIKTI = os.path.join(B, "cikti")
EFEKT = os.path.join(KOK, "ses", "efekt")
MUZIK = os.path.join(KOK, "ses", "muzik")
DIYALOG_01 = os.path.join(KOK, "ses", "diyalog")
VERI_01 = os.path.join(KOK, "veri")


def plan():
    """Bölüme özel ayar modülü (1. bölümde None: betiklerin içindeki ayarlar kullanılır)."""
    if BOLUM == "01":
        return None
    spec = importlib.util.spec_from_file_location(f"plan{BOLUM}", os.path.join(B, "plan.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m
