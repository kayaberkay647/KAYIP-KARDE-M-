# -*- coding: utf-8 -*-
"""
KIŞ GELİNCE — 1. Bölüm · Adım 3: Zaman çizelgesi
Çekim planı + gerçek replik süreleri → veri/zaman.json
(çekim başlangıç/bitişleri, replik zamanları, altyazı kartları, ağız zarfı, efekt/müzik yerleşimi)
"""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from el import oku_pcm
import yol as Y

KOK = Y.KOK
FPS = 30
ONCE, SONRA = 0.12, 0.32      # kesmeden sonra replik başlangıcı, replikten sonra çekimin sürmesi
BITIS_KARTI, SON_SIYAH = 4.8, 0.5

# no: (plan süre, giriş geçişi, replik başlangıç ofseti [None=varsayılan], replik sonrası ek süre)
PLAN = {
 1: (3.0, "acilis", 0.30, 0), 2: (2.5, "kesme", None, 0), 3: (3.2, "kesme", 0.9, 0), 4: (2.2, "kesme", None, 0),
 5: (3.0, "kesme", None, 0), 6: (3.4, "kesme", 0.5, 0.4), 7: (2.4, "kesme", None, 0), 8: (3.2, "kesme", 0.9, 0),
 9: (3.0, "kesme", None, 0), 10: (3.0, "kesme", None, 0), 11: (3.0, "kesme", None, 0), 12: (4.0, "kesme", 0.4, 0.3),
 13: (2.8, "kesme", None, 0), 14: (3.4, "kesme", None, 0.5),
 15: (3.2, "kesme", 0.3, 0), 16: (2.2, "kesme", None, 0), 17: (2.3, "kesme", None, 0), 18: (2.5, "kesme", None, 0),
 19: (3.2, "kesme", None, 0), 20: (3.4, "kesme", 1.5, 0), 21: (4.0, "kesme", 0.4, 0.2), 22: (2.0, "kesme", None, 0),
 23: (1.8, "kesme", None, 0), 24: (4.6, "kesme", 1.6, 0.4), 25: (3.6, "kesme", None, 0.5),
 26: (3.4, "siyah", 0.5, 0), 27: (2.7, "kesme", 0.7, 0), 28: (3.0, "kesme", None, 0.3), 29: (2.7, "flas", 0.4, 0.8),
 30: (3.2, "kesme", 0.6, 0), 31: (2.6, "kesme", None, 0), 32: (2.5, "kesme", None, 0), 33: (3.4, "kesme", 0.6, 0.6),
 34: (5.0, "siyah", 0.6, 0.5), 35: (3.2, "kesme", None, 0.4),
 36: (3.2, "siyah", 0.5, 0), 37: (2.6, "kesme", 0.9, 0.2), 38: (2.8, "kesme", None, 0), 39: (3.0, "kesme", 1.6, 0.3),
 40: (3.0, "flas", 0.3, 0), 41: (4.0, "kesme", None, 0.2), 42: (2.8, "kesme", None, 0), 43: (3.2, "kesme", None, 0.4),
 44: (3.0, "kesme", None, 0), 45: (3.0, "kesme", 0.5, 0), 46: (2.2, "kesme", None, 0), 47: (2.8, "kesme", None, 0),
 48: (3.4, "kesme", 1.4, 0.3), 49: (2.1, "kesme", None, 0), 50: (2.3, "kesme", None, 0), 51: (2.6, "kesme", None, 0),
 52: (3.6, "kesme", 0.8, 0.3), 53: (4.2, "kesme", 0.8, 0), 54: (3.4, "kesme", 0.4, 1.3),
}

# (ad, çekim, çekim içi ofset sn, kazanç dB)
EFEKT = [
 ("fren_cakil", 3, 0.0, -7), ("dolmus_kapi", 6, 0.0, -10), ("dolmus_gider", 6, 0.3, -10), ("kargalar", 6, 0.8, -12),
 ("balta", 7, 0.3, -14), ("surgu3", 8, 0.9, -8), ("ayak_toprak", 10, 0.0, -12), ("tespih", 14, 0.0, -8),
 ("kalem", 17, 0.0, -14), ("kalem", 18, 0.0, -10), ("deklansor", 25, 2.0, -8),
 ("sis_orgu", 26, 0.0, -14), ("perde", 27, 0.2, -10), ("islik", 27, 0.6, -22),
 ("flas", 29, 0.0, -8), ("kapi_vurus3", 29, 2.2, -4), ("kar_ruzgar", 30, 0.0, -16),
 ("surgu3", 33, 0.0, -6), ("kapi_gicirti", 33, 1.0, -9), ("kar_ruzgar", 33, 1.6, -12),
 ("telefon_kopma", 37, 0.0, -10), ("buz", 39, 0.8, -9), ("flas", 40, 0.0, -8),
 ("surgu3", 45, 0.0, -8), ("mont", 45, 0.2, -10), ("can_uzak", 48, 0.4, -10),
 ("kosu", 52, 0.0, -10), ("kapi_kapan", 52, 1.5, -12), ("surgu3", 53, 0.0, -3), ("islik", 54, 0.6, -24),
]
# Ortam yatağı: (ad, ilk çekim, son çekim, kazanç dB)
ORTAM = [
 ("motor_ic", 1, 2, -14), ("motor_ic", 4, 5, -14), ("ruzgar_dag", 6, 14, -20), ("sinif", 15, 25, -18),
 ("soba", 15, 25, -24), ("saat", 20, 20, -12), ("soba", 26, 28, -18), ("ruzgar_dag", 29, 33, -24),
 ("ruzgar_dag", 34, 34, -18), ("soba", 35, 35, -20), ("soba", 36, 43, -24), ("gece", 36, 43, -24),
 ("gece", 44, 54, -18), ("ruzgar_dag", 44, 52, -22),
]
# Müzik: (ad, ilk çekim, son çekim, kazanç dB, müzik içi başlangıç sn)
MUZIK = [
 ("m1_yol", 1, 10, -16, 0.0), ("m2_sinif", 15, 25, -18, 0.0), ("m3_ninni", 26, 35, -16, 0.0),
 ("m4_gece", 36, 54, -17, 0.0), ("m5_son", "son", "son", -14, 0.0),
]


_P = Y.plan()
if _P:  # bölüme özel plan
    PLAN, EFEKT, ORTAM, MUZIK = _P.PLAN, _P.EFEKT, _P.ORTAM, _P.MUZIK
    BITIS_KARTI = getattr(_P, "BITIS_KARTI", BITIS_KARTI)


def zarf(yol):
    x = oku_pcm(yol, 48000)
    pen = 48000 // FPS
    n = int(np.ceil(len(x) / pen))
    x = np.pad(x, (0, n * pen - len(x)))
    rms = np.sqrt((x.reshape(n, pen) ** 2).mean(1))
    ust = np.percentile(rms, 92) + 1e-6
    z = np.clip(rms / ust, 0, 1)
    z = np.where(z < 0.12, 0, z)
    z = np.convolve(z, [0.25, 0.5, 0.25], "same")
    return [round(float(v), 2) for v in z]


def kelime_say(s):
    return len([w for w in re.split(r"\s+", re.sub(r"[^\wçğıöşüÇĞİÖŞÜ' ]", " ", s)) if w])


def kartlar(r, a, b, ses):
    parcalar = [p.strip() for p in r["altyazi"].split("/")]
    if len(parcalar) == 1:
        return [dict(metin=parcalar[0], a=a, b=b)]
    kel = ses["kelimeler"]
    n1 = kelime_say(parcalar[0])
    if len(kel) > n1:
        sinir = a + (kel[n1 - 1]["b"] + kel[n1]["a"]) / 2
    else:
        oran = len(parcalar[0]) / (len(parcalar[0]) + len(parcalar[1]))
        sinir = a + (b - a) * oran
    return [dict(metin=parcalar[0], a=a, b=sinir), dict(metin=parcalar[1], a=sinir, b=b)]


def main():
    rep = json.load(open(os.path.join(Y.VERI, "replikler.json"), encoding="utf-8"))["replikler"]
    ses = json.load(open(os.path.join(Y.VERI, "seslendirme.json"), encoding="utf-8"))
    cekim_replik = {r["cekim"]: r for r in rep}
    t = 0.0
    cekimler, replikler = [], []
    for no in sorted(PLAN):
        plan, giris, ofs, ek = PLAN[no]
        a = t
        r = cekim_replik.get(no)
        sure = plan
        if r:
            s = ses[r["id"]]["sure"]
            ofs = ONCE if ofs is None else ofs
            sure = max(plan, ofs + s + SONRA + ek)
            ra, rb = a + ofs, a + ofs + s
            gorunur_b = min(rb + 0.35, a + sure - 0.03)
            ek_alan = {"isle": r["isle"]} if r.get("isle") else {}
            replikler.append(dict(id=r["id"], kim=r["kim"], tur=r["tur"], cekim=no, a=round(ra, 3), b=round(rb, 3), **ek_alan,
                                  kartlar=[{**k, "a": round(k["a"] - 0.04, 3), "b": round(k["b"], 3)}
                                           for k in kartlar(r, ra, gorunur_b, ses[r["id"]])],
                                  zarf=zarf(os.path.join(Y.DIYALOG, r["id"] + ".wav"))))
        sure = round(sure * FPS) / FPS
        cekimler.append(dict(no=no, a=round(a, 4), b=round(a + sure, 4), giris=giris))
        t += sure
    son_a = t
    cekimler.append(dict(no="son", a=round(son_a, 4), b=round(son_a + BITIS_KARTI, 4), giris="kesme"))
    toplam = round(son_a + BITIS_KARTI + SON_SIYAH, 3)
    bul = {c["no"]: c for c in cekimler}
    efekt = [dict(ad=ad, t=round(bul[no]["a"] + o, 3), db=db) for ad, no, o, db in EFEKT]
    ortam = [dict(ad=ad, a=bul[i]["a"], b=bul[j]["b"], db=db) for ad, i, j, db in ORTAM]
    muzik = [dict(ad=ad, a=bul[i]["a"], b=bul[j]["b"], db=db, ofs=o) for ad, i, j, db, o in MUZIK]
    cikti = dict(fps=FPS, toplam=toplam, cekimler=cekimler, replikler=replikler, efekt=efekt, ortam=ortam, muzik=muzik)
    json.dump(cikti, open(os.path.join(Y.VERI, "zaman.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"Toplam {toplam:.2f} sn ({int(toplam // 60)}:{toplam % 60:05.2f}), {len(cekimler) - 1} çekim + bitiş kartı")
    for c in cekimler:
        if c["no"] in getattr(_P, "SAHNE_BASI", (1, 15, 26, 36, 44)) + ("son",): print("  çekim", c["no"], "başlar", round(c["a"], 2))


if __name__ == "__main__":
    main()
