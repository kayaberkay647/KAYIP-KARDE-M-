#!/usr/bin/env python3
"""ÜMİTSİZ OLMA — adım 2: ses, dudak senkronu, yüz/el hareketi ve altyazı verisi.

Hocanın orijinal sesi hafifçe temizlenir; üstüne çok kısık, yumuşak efektler eklenir (gece rüzgârı, kapı, çan, yağmur).
Videonun sonundaki tanıtım kartı kullanılmaz: ses konuşma bitince yumuşakça kısılır. Yüz hareketi (baş eğimi,
başı kaldırma/indirme, göz kırpma, kaş, gülümseme), elin yeri ve şekli 1. adımın mocap.json'undan alınır; orijinaldeki
yakın çekim kareleri (başka kamera açısı) ayıklanır, aradaki hareket doldurulur.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 26.5           # video 28.53 sn; konuşma 25.7'de biter, sonrası (tanıtım kartı) alınmaz
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3). Sayılar ağız için yazıyla.
KELIMELER = [
    ("bir", 0.00, 0.18), ("mümin", 0.18, 0.84), ("elli", 0.84, 1.10), ("yüz", 1.10, 1.76), ("sene", 1.76, 2.00),
    ("günah", 2.00, 2.40), ("işlemiş", 2.40, 2.88),
    ("ondan", 3.00, 3.26), ("sonra", 3.26, 3.58), ("tevbe", 3.58, 4.12), ("etmiş", 4.12, 4.50),
    ("bir", 4.66, 4.86), ("daha", 4.86, 5.22), ("o", 5.22, 5.50), ("kötülüklerine", 5.50, 6.38), ("dönmese", 6.38, 7.00),
    ("ben", 7.00, 7.52), ("o", 7.52, 7.76), ("kulumun", 7.76, 8.34), ("bütün", 8.34, 8.62), ("günahlarını", 8.62, 9.60),
    ("buraya", 9.70, 10.12), ("dikkat", 10.12, 10.58), ("edin", 10.58, 10.84),
    ("onların", 10.94, 11.68), ("seyyiatlarını", 11.68, 12.72), ("günahlarını", 12.88, 13.62), ("sevaba", 13.62, 14.58),
    ("çeviririm", 14.58, 15.26),
    ("allah", 15.42, 15.90), ("o", 15.90, 16.10), ("kullarına", 16.10, 16.58), ("diyor", 16.58, 16.82),
    ("kulum", 17.02, 17.36), ("benim", 17.36, 17.90), ("rahmetimden", 17.90, 18.92), ("ümitsiz", 18.92, 19.48), ("olma", 19.48, 19.88),
    ("allah", 20.02, 20.44), ("bütün", 20.44, 20.76), ("günahları", 20.76, 21.34), ("bağışlayandır", 21.34, 22.04),
    ("rabbim", 22.24, 22.68), ("bizi", 22.68, 22.90), ("onun", 22.90, 23.38), ("rahmetini", 23.38, 24.14), ("uman", 24.14, 24.58),
    ("kullarından", 24.58, 25.12), ("eylesin", 25.12, 25.70),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 2.90, "Bir mümin [50-100 sene] günah işlemiş,"),
    (3.00, 4.55, "ondan sonra [tövbe] etmiş,"),
    (4.66, 7.00, "bir daha o kötülüklerine [dönmese],"),
    (7.00, 9.65, "“Ben o kulumun [bütün günahlarını]…”"),
    (9.70, 10.90, "— Buraya [dikkat] edin —"),
    (10.94, 12.84, "“onların [seyyiatlarını],"),
    (12.88, 15.35, "günahlarını [sevaba] çeviririm.”"),
    (15.42, 16.95, "Allah o kullarına diyor:"),
    (17.02, 19.95, "“Kulum! Benim [rahmetimden] ümitsiz olma.”"),
    (20.02, 22.15, "Allah [bütün günahları] bağışlayandır."),
    (22.24, 24.14, "Rabbim bizi onun [rahmetini]"),
    (24.14, 25.95, "uman kullarından eylesin."),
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
GENIS = np.array(["poz" in k and k["poz"]["yaw"] < 2 for k in K])     # yalnız geniş açı (yakın çekimler ters açıdan)
def iz(f, hepsi=False):
    x = np.array([f(k) if "poz" in k and (hepsi or g_) else np.nan for k, g_ in zip(K, GENIS)], float)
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
gozk = iz(lambda k: (k["bs"]["eyeBlinkLeft"] + k["bs"]["eyeBlinkRight"]) / 2, True)
kirp = (gozk > 0.4).astype(int)
kas = np.clip((yumusat(iz(lambda k: k["bs"]["browInnerUp"]), 2.5) - 0.2) / 0.6, -0.3, 1)
gul = np.clip((yumusat(iz(lambda k: (k["bs"]["mouthSmileLeft"] + k["bs"]["mouthSmileRight"]) / 2), 2) - 0.05) / 0.45, 0, 1)
son = len(K) / mc["fps"]
for dizi, hedef in [(egim, 0.0), (egik, 0.0), (don, 0.0)]:     # video bitince nötre yumuşakça dön
    u = np.clip((T - son) / 0.4, 0, 1); u = u * u * (3 - 2 * u)
    dizi[:] = dizi * (1 - u) + hedef * u
kirp[T >= son] = 0

# eller: omuz→bilek yönü ve uzanma oranı (kol boyuna göre) → çizim iskeletinin el hedefi (R birimi).
# Ekranın solundaki el (kişinin sağ eli) elA, sağdaki (sol el) elB.
OMUZ_RIG, KOL_RIG = 0.98 * 1.12, 2.4
def nokta(ad):
    x, y, v = [], [], []
    for k, g_ in zip(K, GENIS):
        g = k.get("govde")
        if g and ad in g and g_: x.append(g[ad][0] * mc["w"]); y.append(g[ad][1] * mc["h"]); v.append(g[ad][2])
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
    for k, g_ in zip(K, GENIS):
        g, bul = k.get("govde"), None
        if not g_: kod.append(kod[-1] if kod else "y"); continue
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


GECISLER = [1.9, 4.6, 7.0, 10.9, 15.4, 20.0]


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
    ekle(t0 - 0.12, vuus(0.34, 500, 2000), 0.022)
def ugultu(a_, b_, f0, f1, guc, hiz=0.15):            # yumuşak, yavaşça kabarıp inen hışırtı (rüzgâr / yağmur)
    n_ = int((b_ - a_) * SR); tt = np.arange(n_) / SR
    g_ = rng.standard_normal(n_); sp = np.fft.rfft(g_); fr = np.fft.rfftfreq(n_, 1 / SR); sp[(fr < f0) | (fr > f1)] = 0
    d_ = np.fft.irfft(sp, n_); d_ /= np.abs(d_).max() + 1e-9
    zarf_ = (0.6 + 0.4 * np.sin(2 * np.pi * hiz * tt + a_)) * np.clip(np.minimum(tt / 0.5, (tt[-1] - tt) / 0.5), 0, 1)
    ekle(a_, d_ * zarf_, guc)
gum = lambda: ton(0.25, lambda x: 110 - 40 * x / 0.25, bozulma=16, harmonik=(1, 0.4, 0.1))
# başlık kartı
ekle(0.25, cin(1046, 0.9), 0.008)
# gece yolu: hafif rüzgâr; çuval yere bırakılır
ugultu(1.75, 7.2, 200, 900, 0.010)
ekle(3.25, gum(), 0.045)
# kapı kapanır, anahtar döner
ekle(5.12, gum(), 0.04); ekle(5.62, tok(), 0.03); ekle(5.72, tok(), 0.02)
# taşlar ışığa döner: art arda yumuşak çanlar (pentatonik), ayet kartı
for k, f in enumerate([784, 880, 1046, 1175, 1318]):
    ekle(13.65 + k * 0.2, cin(f, 1.2), 0.0075)
ekle(14.75, cin(1568, 1.0), 0.006)
# tepe: şafak, rahmet yağmuru, çiçek açan ağaç
ugultu(17.7, 20.2, 2500, 9000, 0.006, 0.3)
for k, f in enumerate([1046, 1318, 1568]):
    ekle(18.75 + k * 0.3, cin(f, 1.0), 0.006)
# ayet kartı ve dua
ekle(20.55, cin(1175, 1.0), 0.006)
ekle(22.35, cin(784, 1.6), 0.005)
# son: konuşma bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.65, 0, 1)
mix *= fade.astype(np.float32)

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
