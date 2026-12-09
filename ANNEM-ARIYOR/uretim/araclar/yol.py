# -*- coding: utf-8 -*-
"""Bölüm yolları: BOLUM ortam değişkeni (varsayılan 01).
NN → uretim/bolumNN/{veri, ses/diyalog, cikti} + uretim/bolumNN/plan.py
Efekt ve müzik kütüphanesi (ses/efekt, ses/muzik) bölümler arasında ortaktır."""
import importlib.util, os

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOLUM = os.environ.get("BOLUM", "01")
B = os.path.join(KOK, f"bolum{BOLUM}")
VERI = os.path.join(B, "veri")
DIYALOG = os.path.join(B, "ses", "diyalog")
CIKTI = os.path.join(B, "cikti")
EFEKT = os.path.join(KOK, "ses", "efekt")
MUZIK = os.path.join(KOK, "ses", "muzik")
DIYALOG_01 = os.path.join(KOK, "bolum01", "ses", "diyalog")
VERI_01 = os.path.join(KOK, "bolum01", "veri")


def plan():
    """Bölüme özel çekim / ses planı modülü (bolumNN/plan.py)."""
    spec = importlib.util.spec_from_file_location(f"plan{BOLUM}", os.path.join(B, "plan.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m
