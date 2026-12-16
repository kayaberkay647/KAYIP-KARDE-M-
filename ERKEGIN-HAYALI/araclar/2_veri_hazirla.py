#!/usr/bin/env python3
"""ERKEĞİN HAYALİ — adım 2: ses, dudak senkronu, yüz/el hareketi ve altyazı verisi.

Komedyenin orijinal sesi (salondaki kahkaha dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Argo söz yok, bıp yok. Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme), iki elin yeri ve
el şekli (işaret parmağı / açık el / yumruk) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 19.45          # video 19.42 sn, ses 19.50 sn
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalar ve videodaki yazılarla karşılaştırıldı). Sayılar ağız için yazıyla.
KELIMELER = [
    ("erkeğin", 0.00, 0.50), ("hayalinde", 0.50, 0.96), ("bile", 0.96, 1.10), ("borç", 1.10, 1.44), ("var", 1.44, 1.56),
    ("lan", 1.98, 2.46), ("diyor", 2.46, 2.68), ("şöyle", 2.68, 2.96), ("bir", 2.96, 3.18), ("sevgilim", 3.18, 3.64), ("olsun", 3.64, 3.88),
    ("elli", 6.92, 7.40), ("milyon", 7.40, 7.86), ("borcum", 7.86, 8.18), ("olsun", 8.18, 8.38),
    ("borç", 9.14, 9.62), ("niye", 9.62, 9.76), ("abi", 9.76, 9.96),
    ("ödenir", 10.26, 10.74),
    ("bir", 13.84, 14.10), ("yirmi", 14.10, 14.56), ("kredi", 14.56, 14.84), ("çekeceğin", 14.84, 15.24), ("ihtiyaç", 15.24, 15.54),
    ("o", 15.54, 15.68), ("ödenir", 15.68, 16.04), ("ya", 16.04, 16.18),
    ("abi", 16.26, 16.50), ("yenge", 16.50, 16.78), ("onun", 16.78, 16.96), ("borcu", 16.96, 17.36), ("duruyor", 17.36, 17.56),
    ("bir", 17.58, 17.66), ("dur", 17.66, 17.76), ("bakalım", 17.76, 17.92), ("bir", 17.92, 18.14), ("dur", 18.14, 18.26),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.62, "[Erkeğin hayalinde] bile [borç] var."),
    (1.98, 2.68, "“Lan,” diyor,"),
    (2.68, 4.00, "“şöyle bi [sevgilim] olsun…"),
    (6.92, 8.50, "[50 milyon borcum] olsun.”"),
    (9.14, 10.02, "— Borç niye abi?"),
    (10.26, 10.95, "— [Ödenir]…"),
    (13.84, 15.24, "[1,20 kredi] çekeceğin,"),
    (15.24, 16.22, "[ihtiyaç]… o ödenir ya."),
    (16.26, 16.78, "— Abi, [yenge]?"),
    (16.78, 17.58, "— Onun [borcu duruyor]."),
    (17.58, 18.50, "Bi dur bakalım, bi dur."),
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

def el_sekli(taraf):
    kod = []
    for k in K:
        g, bul = k.get("govde"), None
        for e in k.get("eller", []):
            p = np.array(e["p"])[:, :2]
            if g and all(a in g for a in ("solBilek", "sagBilek")):
                yakin = "sol" if np.linalg.norm(p[0] - np.array(g["solBilek"][:2])) < np.linalg.norm(p[0] - np.array(g["sagBilek"][:2])) else "sag"
                if yakin == taraf: bul = p
        if bul is None: kod.append(kod[-1] if kod else "y"); continue
        q = bul * [mc["w"], mc["h"]]; L = np.linalg.norm(q[9] - q[0]) + 1e-6
        uz = [np.linalg.norm(q[i] - q[0]) / L for i in (8, 12, 16, 20)]
        kod.append("i" if uz[0] > 1.0 and uz[1] < 0.9 else "a" if min(uz) > 1.45 else "y")
    # çoğunluk süzgeci (±5 kare) → 30 fps
    kod = ["iay"[int(np.argmax([kod[max(0, j - 5):j + 6].count(c) for c in "iay"]))] for j in range(len(kod))]
    return "".join(kod[min(len(kod) - 1, int(round(t * mc["fps"])))] for t in T)
elTipA, elTipB = el_sekli("sag"), el_sekli("sol")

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
            f"elAx:{json.dumps(r3(elAx))}, elAy:{json.dumps(r3(elAy))}, elBx:{json.dumps(r3(elBx))}, elBy:{json.dumps(r3(elBy))}, "
            f"elTipA:{json.dumps(elTipA)}, elTipB:{json.dumps(elTipB)}}};\n")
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
mix[:n] += konusma[:n] * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [1.95, 4.6, 6.78, 10.9, 13.72, 17.6]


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


# efektler kısık ve yumuşak (sert ses yok)
pop = lambda: ton(0.12, lambda x: 520 + 500 * x / 0.12, bozulma=24, harmonik=(1, 0.2))
cin = lambda f, s=0.7: ton(s, f, bozulma=5, harmonik=(1, 0, 0.25))
tok = lambda: ton(0.09, lambda x: 230 - 60 * x / 0.09, bozulma=40, harmonik=(1, 0.6, 0.2))
# çekim geçişleri: çok hafif hava sesi
for t0 in GECISLER:
    ekle(t0 - 0.12, vuus(0.34, 500, 2000), 0.03)
# sahil çekimlerinde dalga sesi: yavaşça kabarıp çekilen, kısık, boğuk hışırtı (giriş/çıkış yumuşak)
for a_, b_ in ((1.95, 4.6), (6.78, 10.9), (13.72, 17.6)):
    n_ = int((b_ - a_ + 0.4) * SR); tt = np.arange(n_) / SR
    g_ = rng.standard_normal(n_); sp = np.fft.rfft(g_); fr = np.fft.rfftfreq(n_, 1 / SR); sp[(fr < 150) | (fr > 1400)] = 0
    d_ = np.fft.irfft(sp, n_); d_ /= np.abs(d_).max() + 1e-9
    zarf_ = (0.55 + 0.45 * np.sin(2 * np.pi * 0.22 * tt + a_)) * np.clip(np.minimum(tt / 0.4, (tt[-1] - tt) / 0.4), 0, 1)
    ekle(a_ - 0.2, d_ * zarf_, 0.012)
# başlık kartı, hayal bulutu, kalpler
ekle(0.2, pop(), 0.03)
ekle(2.15, cin(1320), 0.012); ekle(2.45, cin(1760), 0.010); ekle(3.3, cin(2093, 0.5), 0.008)
# 50 milyon: iki çın + uçuşan banknotlar
ekle(7.05, cin(1568, 0.5), 0.012); ekle(7.2, cin(2093, 0.5), 0.010); ekle(7.4, vuus(0.6, 1500, 5000), 0.012)
# "Borç niye?" soru işareti, "Ödenir" el sallaması
ekle(9.2, pop(), 0.025); ekle(10.3, vuus(0.3, 800, 2500), 0.015)
# kredi kâğıdı + "ÖDENDİ" damgası
ekle(14.6, pop(), 0.03); ekle(15.75, tok(), 0.05)
# uzayan fiş (kâğıt hışırtısı) + "DURUYOR" kartı
for k in range(5): ekle(16.85 + k * 0.12, gurultu(0.08, 30, 2500, 7000), 0.006)
ekle(17.15, pop(), 0.03)
# "DUR" tabelası
ekle(17.75, pop(), 0.03)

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
