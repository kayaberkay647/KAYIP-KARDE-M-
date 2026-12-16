#!/usr/bin/env python3
"""ÇINAR AĞACI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Komedyenin orijinal sesi (salondaki kahkaha dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Argo söz (40.28–41.36 sn) kısılır ve yerine yumuşak bir "bıp" konur; altyazıda da yoktur.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 50.30          # video 50.43 sn, ses 50.32 sn
N = int(round(SURE * FPS))
T = np.arange(N) / FPS
BIP = (40.28, 41.36)           # sansürlenen söz (videodaki yazıya ve Whisper'a göre)

# kelime zamanları (Whisper large-v3; videodaki yazıya göre düzeltildi: "Arkadaşlarım da", "sen hâlâ", "Koala mısın";
# "bum" sesin yüksekliğine göre yerleştirildi)
KELIMELER = [
    ("piknik", 0.00, 0.20), ("yaparken", 0.20, 0.66), ("böyle", 0.66, 1.06), ("sırtımı", 1.06, 1.50), ("on", 1.50, 1.66), ("metre", 1.66, 1.94),
    ("bir", 1.94, 2.10), ("çınar", 2.10, 2.34), ("ağacına", 2.34, 2.70), ("dayamışım", 2.70, 3.14), ("normal", 3.16, 3.30), ("kendi", 3.30, 3.56),
    ("piknik", 3.56, 4.04), ("sandalyemde", 4.04, 4.66), ("piknik", 4.66, 4.98), ("masamda", 4.98, 5.34), ("oturuyorum", 5.34, 5.72),
    ("ailece", 5.72, 6.10), ("hep", 6.10, 6.26), ("beraber", 6.26, 6.50), ("yukarıdan", 6.70, 7.20), ("oğlum", 7.20, 7.40), ("düştü", 7.40, 7.94),
    ("böyle", 7.94, 8.32), ("bum", 8.32, 9.10), ("diye", 9.10, 9.40), ("masaya", 9.40, 9.80), ("ve", 9.80, 9.94), ("ben", 9.94, 10.46),
    ("oğlumun", 10.46, 10.96), ("yukarıda", 10.96, 11.22), ("olduğunu", 11.22, 11.50), ("bilmiyordum", 11.50, 11.95),
    ("böyle", 13.00, 13.32), ("bak", 13.32, 13.90), ("bum", 14.40, 15.05), ("dedi", 15.55, 15.95), ("böyle", 15.95, 16.35),
    ("allahtan", 16.70, 17.34), ("masa", 17.34, 17.56), ("var", 17.56, 17.78), ("da", 17.78, 17.90), ("hollivud", 17.90, 18.20),
    ("filmlerindeki", 18.20, 18.78), ("bum", 18.78, 19.04), ("dedi", 19.04, 19.50), ("bum", 19.50, 19.72), ("dedi", 19.72, 20.02), ("yani", 20.02, 20.22),
    ("yoksa", 20.26, 20.48), ("başka", 20.48, 20.68), ("bir", 20.68, 20.84), ("şey", 20.84, 20.92), ("konuşuyorduk", 20.92, 21.40),
    ("dümdüz", 21.40, 21.74), ("düşseydi", 21.74, 22.16), ("yani", 22.16, 22.34),
    ("arkadaşlarım", 22.64, 23.12), ("da", 23.12, 23.28), ("diyorlar", 23.28, 23.60), ("ki", 23.60, 23.74), ("oğlum", 23.74, 23.90),
    ("montofon", 23.90, 24.42), ("gibi", 24.42, 24.54), ("adamsın", 24.54, 24.96), ("çocuk", 25.04, 25.50), ("düştü", 25.50, 25.82),
    ("sen", 25.82, 25.98), ("hala", 25.98, 26.46), ("yavaş", 26.46, 26.78), ("düştü", 26.78, 27.18),
    ("onun", 27.18, 27.62), ("için", 27.62, 27.92), ("bakmıyorum", 27.92, 28.48), ("yavaş", 28.48, 28.88), ("reaksiyon", 28.88, 29.46),
    ("gösterdiğim", 29.46, 30.02), ("için", 30.02, 30.14), ("değil", 30.14, 30.32), ("kardeşim", 30.32, 30.58),
    ("düştü", 31.48, 32.08), ("yukarıya", 32.08, 32.68), ("baktım", 32.68, 33.04), ("ne", 33.04, 33.20), ("kadar", 33.20, 33.46),
    ("yukarıdan", 33.46, 34.06), ("düştü", 34.06, 34.42), ("diye", 34.42, 34.54), ("hani", 34.56, 34.72), ("nasıl", 34.72, 35.26),
    ("heyecanlanmalıyım", 35.26, 36.38), ("ne", 36.38, 36.44), ("kadar", 36.44, 36.60), ("paniklemeliyim", 36.60, 37.38), ("diye", 37.38, 37.52),
    ("baktım", 37.52, 37.88), ("ilk", 38.10, 38.70), ("üç", 38.70, 38.88), ("metre", 38.88, 39.38), ("dal", 39.38, 40.08), ("yok", 40.08, 40.28),
    ("hmm", 40.28, 41.36), ("ya", 41.36, 41.46),
    ("ayın", 41.52, 42.12), ("karanlık", 42.12, 42.54), ("yüzünden", 42.54, 42.84), ("tırmanmış", 42.84, 43.36), ("biz", 43.38, 43.60),
    ("görmeyelim", 43.60, 44.54), ("diye", 44.54, 44.72), ("arkadan", 44.72, 45.58), ("arkadan", 45.58, 45.98), ("tırmanmış", 45.98, 46.50),
    ("yani", 46.50, 46.70), ("koala", 47.52, 47.90), ("mısın", 47.90, 48.12), ("oğlum", 48.12, 48.26), ("sen", 48.26, 48.44), ("niye", 48.44, 48.66),
    ("çıktın", 48.66, 49.30), ("oğlum", 49.30, 49.46), ("oraya", 49.46, 49.78), ("sen", 49.78, 49.98), ("ya", 49.98, 50.18),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu); argo söz yazılmaz
ALTYAZI = [
    (0.00, 1.50, "Piknik yaparken böyle sırtımı"),
    (1.50, 3.14, "[10 metre] bi [çınar] ağacına dayamışım."),
    (3.16, 4.66, "Normal kendi [piknik sandalyemde],"),
    (4.66, 5.72, "piknik masamda oturuyorum,"),
    (5.72, 6.55, "ailece hep beraber."),
    (6.70, 7.94, "Yukarıdan [oğlum düştü.]"),
    (7.94, 9.10, "Böyle [“bum!”]"),
    (9.10, 9.94, "diye masaya ve…"),
    (9.94, 10.96, "ben oğlumun"),
    (10.96, 11.98, "[yukarıda] olduğunu bilmiyordum."),
    (13.00, 13.90, "Böyle bak:"),
    (14.40, 16.40, "[“Bum!”] dedi böyle."),
    (16.70, 17.90, "[Allah'tan masa var] da,"),
    (17.90, 18.78, "[Hollywood] filmlerindeki gibi"),
    (18.78, 20.22, "[“bum!”] dedi, [“bum!”] dedi yani."),
    (20.26, 21.40, "Yoksa başka bi şey konuşuyorduk,"),
    (21.40, 22.40, "[dümdüz] düşseydi yani."),
    (22.64, 23.74, "Arkadaşlarım da diyorlar ki:"),
    (23.74, 24.98, "“Oğlum [montofon] gibi adamsın,"),
    (25.04, 27.18, "çocuk düştü, sen hâlâ [yavaş]…”"),
    (27.18, 28.48, "Onun için [bakmıyorum]…"),
    (28.48, 30.02, "[yavaş reaksiyon] gösterdiğim için"),
    (30.02, 30.62, "değil kardeşim."),
    (31.48, 33.04, "Düştü, [yukarıya baktım:]"),
    (33.04, 34.55, "ne kadar [yukarıdan] düştü diye."),
    (34.56, 36.38, "Hani nasıl [heyecanlanmalıyım],"),
    (36.38, 37.90, "ne kadar [paniklemeliyim] diye baktım."),
    (38.10, 39.38, "[İlk 3 metre]"),
    (39.38, 41.48, "[dal yok]… ya!"),
    (41.52, 43.36, "[Ayın karanlık yüzünden] tırmanmış."),
    (43.38, 44.72, "Biz [görmeyelim] diye"),
    (44.72, 46.75, "[arkadan arkadan] tırmanmış yani."),
    (47.52, 48.44, "[Koala] mısın oğlum sen?"),
    (48.44, 50.25, "Niye çıktın oğlum [oraya] sen ya?"),
]


def sinif(h):
    if h in "aâe": return "A" if h != "e" else "E"
    if h in "ıi": return "I"
    if h in "oö": return "O"
    if h in "uü": return "U"
    if h in "mbp": return "M"
    return None


def agiz_sekli(t):
    for k, a, b in KELIMELER:
        if a <= t < b:
            harf = [c for c in k.lower() if c.isalpha()]
            i = min(int((t - a) / (b - a) * len(harf)), len(harf) - 1)
            for j in range(i, -1, -1):
                c = sinif(harf[j])
                if c: return c if (j == i or c != "M") else "-"
            return "-"
    return "-"


video = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if video is None or not video.exists():
    sys.exit("Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4")

# ------------------------------------------------------------------ ağız
sr = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
zarf = np.zeros(N)
for i, t in enumerate(T):
    s, e = int((t - 0.015) * sr), int((t + 0.045) * sr)
    seg = a[max(0, s):max(0, min(e, len(a)))]
    db = 20 * math.log10(math.sqrt(float(np.mean(seg ** 2))) + 1e-9) if len(seg) else -90
    zarf[i] = min(1.0, max(0.0, (db + 31) / 18))
zarf = np.convolve(zarf, [0.25, 0.5, 0.25], mode="same")
sekil = [agiz_sekli(t) for t in T]
konusuyor = np.array([any(a_ - 0.03 <= t < b_ + 0.03 for _, a_, b_ in KELIMELER) for t in T])
acik = np.array([z * (0.12 if s == "M" else 1.0) * (1.0 if k else 0.0) for z, s, k in zip(zarf, sekil, konusuyor)])
acik = np.clip(np.convolve(acik, [0.2, 0.6, 0.2], mode="same"), 0, 1)

# ------------------------------------------------------------------ yüz (mocap)
mc = json.load(open(KOK / "hareket" / "mocap.json"))
K = mc["kareler"]
def iz(f):
    x = np.array([f(k) if "poz" in k else np.nan for k in K], float)
    ok = ~np.isnan(x)
    x = np.interp(np.arange(len(x)), np.flatnonzero(ok), x[ok])
    # 30 fps'e yeniden örnekle, sonu son değerde tut
    return np.interp(T, np.arange(len(x)) / mc["fps"], x)
def yumusat(x, s=2.0):
    r = int(3 * s); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(x, r, mode="edge"), k, mode="valid")
egim = yumusat(-iz(lambda k: k["poz"]["roll"]) * 0.8)
egim -= np.median(egim) * 0.5
egik = yumusat(iz(lambda k: k["poz"]["pitch"]), 3)
egik = (egik - np.median(egik)) * 0.004                   # baş eğilince kafa biraz aşağı (R birimi)
don = yumusat(-iz(lambda k: k["poz"]["yaw"]), 3)
don = (don - np.median(don)) / 25                        # -1..1 civarı: bakış/yüz kayması
gozk = iz(lambda k: (k["bs"]["eyeBlinkLeft"] + k["bs"]["eyeBlinkRight"]) / 2)
kirp = (gozk > 0.4).astype(int)
kas = np.clip((yumusat(iz(lambda k: k["bs"]["browInnerUp"]), 2.5) - 0.2) / 0.6, -0.3, 1)
gul = np.clip((yumusat(iz(lambda k: (k["bs"]["mouthSmileLeft"] + k["bs"]["mouthSmileRight"]) / 2), 2) - 0.05) / 0.45, 0, 1)
son = len(K) / mc["fps"]
for dizi, hedef in [(egim, 0.0), (egik, 0.0), (don, 0.0)]:     # video bitince nötre yumuşakça dön
    u = np.clip((T - son) / 0.4, 0, 1); u = u * u * (3 - 2 * u)
    dizi[:] = dizi * (1 - u) + hedef * u
kirp[T >= son] = 0

# eller: omuz→bilek yönü ve uzanma oranı (kol boyuna göre) → çizim iskeletinin el hedefi (R birimi).
# Ekranın solundaki el (kişinin sağ eli) elA, sağdaki (mikrofonlu sol el) elB.
OMUZ_RIG, KOL_RIG = 0.98 * 1.14, 2.4
def nokta(ad):
    x, y, v = [], [], []
    for k in K:
        g = k.get("govde")
        if g and ad in g: x.append(g[ad][0] * mc["w"]); y.append(g[ad][1] * mc["h"]); v.append(g[ad][2])
        else: x.append(np.nan); y.append(np.nan); v.append(0.0)
    return np.array(x), np.array(y), np.array(v)
def el_izi(taraf, yon):
    ox, oy, ov = nokta(taraf + "Omuz"); dx_, dy_, dv = nokta(taraf + "Dirsek"); bx, by, bv = nokta(taraf + "Bilek")
    tam = (ov > 0.8) & (dv > 0.8) & (bv > 0.8)
    kol = np.hypot(dx_ - ox, dy_ - oy) + np.hypot(bx - dx_, by - dy_)
    L = float(np.nanpercentile(kol[tam], 95))
    ex, ey = (bx - ox) / L * KOL_RIG, (by - oy) / L * KOL_RIG
    gecerli = (ov > 0.5) & (bv > 0.5) & ~np.isnan(ex)
    sonuc = []
    for d, ofs in ((ex, yon * OMUZ_RIG), (ey, 0.32)):
        d = np.interp(np.arange(len(d)), np.flatnonzero(gecerli), d[gecerli]) + ofs
        sonuc.append(yumusat(np.interp(T, np.arange(len(d)) / mc["fps"], d), 1.6))
    return sonuc
elAx, elAy = el_izi("sag", -1)
elBx, elBy = el_izi("sol", 1)

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
r3 = lambda x: [round(float(v), 3) for v in x]
with open(veri / "ses.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps(r3(acik))}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "yuz.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan anlatıcının yüz hareketi (kare başına)\n")
    f.write(f"const YUZ = {{egim:{json.dumps(r3(egim))}, egik:{json.dumps(r3(egik))}, don:{json.dumps(r3(don))}, "
            f"kirp:{json.dumps(''.join(map(str, kirp)))}, kas:{json.dumps(r3(kas))}, gul:{json.dumps(r3(gul))}, "
            f"elAx:{json.dumps(r3(elAx))}, elAy:{json.dumps(r3(elAy))}, elBx:{json.dumps(r3(elBx))}, elBy:{json.dumps(r3(elBy))}}};\n")
with open(veri / "altyazi.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu\n")
    f.write("const ALTYAZI = " + json.dumps([{"a": a_, "b": b_, "m": m} for a_, b_, m in ALTYAZI], ensure_ascii=False, indent=1) + ";\n")

# ------------------------------------------------------------------ ses miksi
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af",
                      "highpass=f=70,afftdn=nr=5:nf=-55,acompressor=threshold=-22dB:ratio=2:attack=8:release=120:makeup=1",
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
konusma = np.frombuffer(raw, np.float32).copy()
L = int(SURE * SR)
mix = np.zeros(L + SR, np.float32)
n = min(L, len(konusma))
zt = np.arange(n) / SR
kis = 1 - 0.94 * np.clip(np.minimum((zt - BIP[0] + 0.04) / 0.04, (BIP[1] + 0.04 - zt) / 0.04), 0, 1)   # argo söz kısılır
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [1.5, 6.6, 9.9, 12.9, 16.5, 20.25, 22.5, 27.2, 31.3, 34.55, 38.0, 41.45, 47.3]


def ekle(t0, sinyal, guc):
    s = int(t0 * SR); e = min(len(mix), s + len(sinyal))
    mix[s:e] += (sinyal[:e - s] * guc).astype(np.float32)


def vuus(sure, f0, f1):
    n = int(sure * SR); g = rng.standard_normal(n)
    sp = np.fft.rfft(g); fr = np.fft.rfftfreq(n, 1 / SR); m = math.sqrt(f0 * f1)
    sp *= np.exp(-0.5 * (np.log(np.maximum(fr, 1) / m) / 0.6) ** 2)
    x = np.fft.irfft(sp, n) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.8
    return x / (np.abs(x).max() + 1e-9)


def ton(sure, f, bozulma=4.0, harmonik=(1, 0.5, 0.25), titresim=0.0):
    tt = np.arange(int(sure * SR)) / SR
    ff = f(tt) if callable(f) else np.full_like(tt, f)
    if titresim: ff = ff * (1 + titresim * np.sin(2 * np.pi * 6 * tt))
    faz = 2 * np.pi * np.cumsum(ff) / SR
    x = sum(g * np.sin(faz * (k + 1)) for k, g in enumerate(harmonik))
    zarf_ = np.minimum(1, tt / 0.008) * np.exp(-bozulma * tt)
    return x * zarf_ / (np.abs(x).max() + 1e-9)


def gurultu(sure, bozulma, f0=3000, f1=12000):
    n = int(sure * SR); g = rng.standard_normal(n)
    sp = np.fft.rfft(g); fr = np.fft.rfftfreq(n, 1 / SR); sp[(fr < f0) | (fr > f1)] = 0
    x = np.fft.irfft(sp, n) * np.exp(-bozulma * np.arange(n) / SR)
    return x / (np.abs(x).max() + 1e-9)


# efektler kısık ve yumuşak (sert "güm"/sarsıntı sesi yok)
pop = lambda: ton(0.12, lambda x: 520 + 500 * x / 0.12, bozulma=24, harmonik=(1, 0.2))
cin = lambda f, s=0.7: ton(s, f, bozulma=5, harmonik=(1, 0, 0.25))
tok = lambda: ton(0.09, lambda x: 230 - 60 * x / 0.09, bozulma=40, harmonik=(1, 0.6, 0.2))
# çekim geçişleri: çok hafif hava sesi
for t0 in GECISLER:
    ekle(t0 - 0.12, vuus(0.34, 500, 2000), 0.03)
# kuş cıvıltısı (piknik çekimlerinde, çok kısık): iki kısa, yukarı kayan ıslık
def kus():
    a_ = ton(0.07, lambda x: 2900 + 9000 * x, bozulma=30, harmonik=(1,))
    b_ = ton(0.09, lambda x: 3300 + 7000 * x, bozulma=25, harmonik=(1,))
    return np.concatenate([a_, np.zeros(int(0.05 * SR)), b_])
for t0 in (2.2, 3.9, 5.3, 32.2, 36.1, 43.0, 45.6, 48.9): ekle(t0, kus(), 0.010)
# düşüş: yumuşak, aşağı kayan ıslık + boğuk "güm" (sert değil)
islik = lambda sure: ton(sure, lambda x: 1300 - 800 * x / sure, bozulma=0.6, harmonik=(1, 0.15))
def gum():
    g_ = ton(0.35, lambda x: 95 - 45 * x / 0.35, bozulma=11, harmonik=(1, 0.5, 0.2))
    return g_ + 0.25 * vuus(0.35, 150, 600)
ekle(7.45, islik(0.85), 0.010); ekle(8.33, gum(), 0.09)          # ilk düşüş
ekle(13.55, islik(0.85), 0.008); ekle(14.42, gum(), 0.07)        # tekrar (ağır çekim)
ekle(18.0, islik(0.75), 0.008); ekle(18.78, gum(), 0.07); ekle(19.50, gum(), 0.06)   # "Hollywood": masa, sonra çim
# klaket
ekle(16.85, tok(), 0.05)
# kartlar
for t0 in (1.8, 24.0, 26.5, 35.3, 38.9, 39.6, 42.0, 47.7): ekle(t0, pop(), 0.03)
# ağaç boyunca metre işaretleri (kamera yukarı kayarken)
for k in range(1, 11): ekle(31.9 + k * 0.24, tok(), 0.018)
# sansür: yumuşak bıp
nb = int((BIP[1] - BIP[0]) * SR); tb = np.arange(nb) / SR
bip = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
i0_, i1_ = int(BIP[0] * SR), int(BIP[1] * SR)
ekle(BIP[0], bip, 1.0 * float(np.sqrt(np.mean(konusma[i0_:i1_] ** 2))))     # bıp, kısılan sesle aynı yükseklikte

mix = mix[:L]
tmp = KOK / "ses" / ".ham.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()
print(f"{N} kare ağız + yüz verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
print("göz kırpma kareleri:", [round(float(t), 2) for t, k, kp in zip(T[1:], kirp[1:], kirp[:-1]) if k and not kp])
