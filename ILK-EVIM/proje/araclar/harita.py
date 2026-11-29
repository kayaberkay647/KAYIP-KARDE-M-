# -*- coding: utf-8 -*-
"""
İLK EVİM — zaman haritası (kurgu).
Animasyon, müzik ve efektler "ham" zaman çizelgesinde (0–146 sn) tanımlı. Bu harita, her sahneden
tutulacak bölümü seçer ve bölümleri art arda dizer; geçiş türü: "erit" (çapraz geçiş) ya da "beyaz".
Görüntü (ana.js), diyalog, müzik ve miks aynı haritayı kullanır.
"""
# (ad, ham başlangıç, ham bitiş, giriş geçişi, geçiş süresi)
PARCALAR = [
    ("acilis",    0.6,   4.6, None,    0.0),
    ("gebelik",   5.0,  10.0, "erit",  0.8),
    ("dogum1",   23.3,  28.6, "erit",  0.8),
    ("dogum2",   31.2,  37.0, "beyaz", 1.0),
    ("gece",     38.6,  45.8, "erit",  0.9),
    ("mama",     50.3,  61.4, "erit",  0.8),
    ("okul",     64.0,  71.6, "erit",  0.8),
    ("kapi",     73.8,  80.8, "erit",  0.8),
    ("otogar1",  86.4,  90.2, "erit",  0.8),
    ("otogar2",  99.5, 103.2, "erit",  0.6),
    ("lohusa",  104.6, 112.6, "erit",  0.9),
    ("final",   115.0, 131.0, "erit",  1.0),
    ("kapanis", 133.4, 140.8, "erit",  1.1),
]

def parcalar():
    out, yb = [], 0.0
    for ad, eb, es, g, gs in PARCALAR:
        out.append(dict(ad=ad, eb=eb, es=es, yb=round(yb, 3), gecis=g, gs=gs))
        yb += es - eb
    return out

SURE = round(sum(es - eb for _, eb, es, _, _ in PARCALAR), 3)

def yeni(t, on_tolerans=0.0):
    """Ham zamanı yeni zamana çevirir; kesilen bir aralıktaysa None döner.
    on_tolerans: bölüm başından bu kadar önce başlayan olay, bölüm başına alınır."""
    for p in parcalar():
        if p["eb"] - on_tolerans <= t < p["es"]:
            return p["yb"] + max(0.0, t - p["eb"])
    return None

def parca(t):
    for p in parcalar():
        if p["eb"] <= t < p["es"]: return p
    return None
