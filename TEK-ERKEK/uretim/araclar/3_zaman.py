# -*- coding: utf-8 -*-
"""
TEK ERKEK — Adım 3: zaman çizelgesi
Replikleri art arda dizer (ilk replik 0,1. sn), kelime zamanlarını senaryo kelimelerine eşler,
çekimleri kelime başlangıçlarına bağlar, efekt anlarını hesaplar. Çıktı: veri/zaman.json
"""
import os, sys, json, re, difflib
sys.path.insert(0, os.path.dirname(__file__))
from metin import REPLIKLER
from el import oku_pcm
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
BASLA = 0.1
SORU_SURE = 7.0      # son sorudan sonra A/B kartının ekranda kalma süresi

# (çekim adı, replik, kelime sırası) — çekim o kelimenin başında başlar
CEKIMLER = [
    ("acilis", "L01", 0), ("kalabalik", "L02", 0),
    ("metro", "L03", 0), ("haber", "L04", 0),
    ("ates", "L05", 0), ("uyku", "L05", 2), ("gozler", "L05", 4), ("mutant", "L05b", 0),
    ("dunya", "L06", 0), ("nokta", "L07", 0),
    ("tespit", "L08", 0), ("kimlik", "L08", 4),
    ("lab", "L09", 0), ("kan", "L10", 0), ("damla", "L10b", 0), ("kafes", "L10b", 7),
    ("kural1", "L11", 0), ("gunduz", "L12", 0), ("gece", "L12", 3),
    ("motor", "L13", 0), ("market", "L14", 0),
    ("kural2", "L15", 0), ("kalp", "L16", 0), ("uyanis", "L17", 0), ("nabiz", "L17", 4),
    ("donma", "L18", 0), ("cikis", "L18b", 0),
    ("kural3", "L19", 0), ("sesdalga", "L20", 0), ("annesesi", "L20b", 0),
    ("cati", "L21", 0), ("telsiz", "L22", 0), ("liman", "L22", 4), ("gemi", "L22", 6),
    ("takvim", "L23", 0), ("rota", "L23b", 0),
    ("kapi", "L24", 0), ("saat3", "L24b", 0), ("delik", "L25", 0),
    ("kiz", "L26", 0), ("kizkonusur", "L27", 0), ("bilek", "L28", 0), ("suru", "L28b", 0),
    ("soru", "L29", 0),
]

# efektler: (ad, çekim adı, çekim içi saniye, dB)
EFEKT = [
    ("vurus", "acilis", 0.0, -8), ("sayac", "acilis", 0.2, -16), ("hirilti", "kalabalik", 0.3, -12), ("whoosh", "kalabalik", 0.0, -14),
    ("whoosh", "metro", 0.0, -14), ("hapsirik", "metro", 1.2, -9), ("haber", "haber", 0.0, -12),
    ("whoosh", "ates", 0.0, -16), ("tik", "uyku", 0.0, -14), ("glitch", "gozler", 0.0, -12), ("hirilti", "mutant", 0.4, -11),
    ("sayac", "dunya", 0.3, -14), ("whoosh", "dunya", 0.0, -14), ("vurus", "nokta", 0.0, -11),
    ("glitch", "tespit", 0.0, -12), ("tik", "kimlik", 0.0, -12), ("tik", "lab", 0.0, -14), ("riser", "kan", 0.0, -15),
    ("vurus", "kafes", 0.0, -12),
    ("vurus", "kural1", 0.0, -8), ("whoosh", "gunduz", 0.0, -15), ("whoosh", "gece", 0.0, -14), ("motor", "motor", 0.0, -12),
    ("vurus", "kural2", 0.0, -8), ("monitor", "nabiz", 0.0, -12), ("hirilti", "uyanis", 0.2, -10), ("nefes", "donma", 0.0, -8),
    ("whoosh", "cikis", 0.0, -16),
    ("vurus", "kural3", 0.0, -8), ("glitch", "annesesi", 0.0, -12),
    ("whoosh", "cati", 0.0, -16), ("telsiz", "telsiz", -0.25, -10), ("tik", "liman", 0.0, -14), ("whoosh", "gemi", 0.0, -16),
    ("tik", "takvim", 0.0, -12), ("sayac", "rota", 0.2, -16),
    ("kapi_vurma", "kapi", 0.85, -6), ("tik", "saat3", 0.0, -12), ("kilit_sesi", "delik", 0.3, -10),
    ("glitch", "bilek", 0.9, -12), ("ugultu", "suru", 0.0, -8), ("riser", "suru", 1.0, -13), ("vurus", "soru", 0.0, -8),
]
# ortam döngüleri: (ad, başlangıç çekimi, bitiş çekimi, dB)
ORTAM = [
    ("tv_kalabalik", "haber", "ates", -24), ("kalp", "kalp", "donma", -14), ("kalp_hizli", "nabiz", "donma", -13),
    ("market", "market", "cikis", -24), ("sehir_bos", "gunduz", "gece", -24), ("gece_surusu", "gece", "motor", -20),
    ("telsiz_hisirti", "cati", "takvim", -26), ("gece_surusu", "kapi", "suru", -28), ("kalp", "bilek", "soru", -16),
]
# müzik: (ad, başlangıç çekimi, bitiş çekimi, dB, ofset)
MUZIK = [
    ("m1_gerilim", "acilis", "kural2", -20, 0.0),
    ("m2_son", "kural2", "soru", -20, 0.0),
    ("m3_soru", "soru", None, -17, 0.0),
]


def sade(s):
    return re.sub(r"[^a-zçğıöşüâ0-9]", "", s.lower().replace("İ", "i").replace("I", "ı"))


def esle(metin_kel, stt_kel, a0):
    """senaryo kelimelerine STT zamanlarını eşle (rakamla yazılmış sayılar vb. için orantılı dağıtım)"""
    A = [sade(k) for k in metin_kel]; Bk = [sade(w["k"]) for w in stt_kel]
    sm = difflib.SequenceMatcher(None, A, Bk, autojunk=False)
    zam = [None] * len(A)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for d in range(i2 - i1): zam[i1 + d] = (stt_kel[j1 + d]["a"], stt_kel[j1 + d]["b"])
        elif op == "replace" or (op == "delete" and j1 > 0):
            if j2 > j1: ta, tb = stt_kel[j1]["a"], stt_kel[j2 - 1]["b"]
            else: ta = tb = stt_kel[j1 - 1]["b"]
            uz = [max(1, len(A[i])) for i in range(i1, i2)]; top = sum(uz); c = ta
            for n, i in enumerate(range(i1, i2)):
                d = (tb - ta) * uz[n] / top; zam[i] = (c, c + d); c += d
    # boşlukları komşulardan doldur
    for i in range(len(zam)):
        if zam[i] is None: zam[i] = zam[i - 1] if i else (0.0, 0.2)
    return [dict(k=k, a=round(a0 + z[0], 3), b=round(a0 + z[1], 3)) for k, z in zip(metin_kel, zam)]


def zarf(yol):
    x = oku_pcm(yol, 48000); n = int(48000 / FPS)
    m = len(x) // n
    r = np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1))
    r = r / (r.max() + 1e-9)
    return [round(float(v), 2) for v in np.clip(r * 1.4, 0, 1)]


def main():
    an = json.load(open(os.path.join(KOK, "veri", "anlatim.json")))
    t = BASLA; rep = []
    for rid, kim, metin, vurgu, bos in REPLIKLER:
        v = an[rid]; kel = esle(metin.split(), v["kelimeler"], t)
        for w in kel: w["renk"] = vurgu.get(w["k"])
        rep.append(dict(id=rid, kim=kim, metin=metin, a=round(t, 3), b=round(t + v["sure"], 3), kelimeler=kel,
                        zarf=zarf(os.path.join(KOK, "ses", "anlatim", rid + ".wav"))))
        t += v["sure"] + bos
    son = rep[-1]["b"] + SORU_SURE
    R = {r["id"]: r for r in rep}
    cek = []
    for i, (ad, rid, ki) in enumerate(CEKIMLER):
        r = R[rid]
        a = r["a"] if ki == 0 else r["kelimeler"][ki]["a"] - 0.06
        if ki == 0 and i > 0:  # replik başlamadan önceki boşluğun ortasında kes
            onceki = rep[rep.index(r) - 1]
            a = max(onceki["b"] + 0.02, r["a"] - 0.18)
        if i == 0: a = 0.0
        cek.append(dict(ad=ad, a=round(a, 3)))
    for i, c in enumerate(cek): c["b"] = cek[i + 1]["a"] if i + 1 < len(cek) else round(son, 3)
    C = {c["ad"]: c for c in cek}
    efekt = [dict(ad=a, t=round(C[c]["a"] + u, 3), db=db) for a, c, u, db in EFEKT]
    ortam = [dict(ad=a, a=C[c1]["a"], b=C[c2]["a"] if c2 else son, db=db) for a, c1, c2, db in ORTAM]
    muzik = [dict(ad=a, a=C[c1]["a"], b=C[c2]["a"] if c2 else son, db=db, ofset=o) for a, c1, c2, db, o in MUZIK]
    out = dict(fps=FPS, toplam=round(son, 3), replikler=rep, cekimler=cek, efekt=efekt, ortam=ortam, muzik=muzik)
    json.dump(out, open(os.path.join(KOK, "veri", "zaman.json"), "w"), ensure_ascii=False, indent=1)
    print(f"toplam {son:.2f} sn, {len(cek)} çekim")
    for c in cek: print(f"  {c['ad']:12s} {c['a']:7.2f} → {c['b']:7.2f}  ({c['b'] - c['a']:.2f})")


if __name__ == "__main__":
    main()
