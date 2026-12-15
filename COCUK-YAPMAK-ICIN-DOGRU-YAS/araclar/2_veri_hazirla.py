#!/usr/bin/env python3
"""ÇOCUK YAPMAK İÇİN DOĞRU YAŞ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hocanın orijinal sesi temizlenir, çekim geçişlerine ve olaylara uygun efektler eklenir.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 10.30          # konuşma 9.4'te biter; sonda kısa bir "bilmiş bakış" payı
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3 + medium ortalaması, ses zarfına göre elle düzeltildi)
KELIMELER = [("çocuk", 0.10, 0.62), ("yapmak", 0.62, 1.04), ("için", 1.04, 1.22), ("doğru", 1.22, 1.52), ("yaş", 1.52, 1.75),
             ("nedir", 1.75, 2.35), ("diye", 2.40, 2.60), ("bir", 2.60, 2.78), ("soru", 2.78, 3.02), ("gelmiş", 3.02, 3.32),
             ("burada", 3.50, 3.78), ("sizin", 3.78, 4.08), ("yaşınızın", 4.08, 4.62), ("çok", 4.62, 4.80), ("bir", 4.80, 4.96),
             ("önemi", 4.96, 5.26), ("yok", 5.26, 5.50), ("annenizin", 5.58, 6.10), ("yaşının", 6.10, 6.52), ("önemi", 6.52, 6.86),
             ("var", 6.86, 7.12), ("sonuçta", 7.45, 7.88), ("çocuğa", 7.88, 8.22), ("siz", 8.22, 8.40), ("bakmayacaksınız", 8.40, 9.38)]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.10, 1.20, "Çocuk yapmak için"),
    (1.22, 2.36, "doğru [yaş] nedir?"),
    (2.40, 3.38, "diye bir soru gelmiş."),
    (3.48, 4.60, "Burada [sizin] yaşınızın"),
    (4.62, 5.54, "çok bir önemi [yok.]"),
    (5.58, 6.50, "[Annenizin] yaşının"),
    (6.52, 7.25, "önemi [var.]"),
    (7.42, 8.20, "Sonuçta çocuğa"),
    (8.22, 9.60, "[siz] bakmayacaksınız."),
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
    zarf[i] = min(1.0, max(0.0, (db + 38) / 24))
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

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
r3 = lambda x: [round(float(v), 3) for v in x]
with open(veri / "ses.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps(r3(acik))}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "yuz.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan hocanın yüz hareketi (kare başına)\n")
    f.write(f"const YUZ = {{egim:{json.dumps(r3(egim))}, egik:{json.dumps(r3(egik))}, don:{json.dumps(r3(don))}, "
            f"kirp:{json.dumps(''.join(map(str, kirp)))}, kas:{json.dumps(r3(kas))}, gul:{json.dumps(r3(gul))}}};\n")
with open(veri / "altyazi.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu\n")
    f.write("const ALTYAZI = " + json.dumps([{"a": a_, "b": b_, "m": m} for a_, b_, m in ALTYAZI], ensure_ascii=False, indent=1) + ";\n")

# ------------------------------------------------------------------ ses miksi
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af",
                      "highpass=f=70,afftdn=nr=8:nf=-55,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=90:makeup=1",
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
konusma = np.frombuffer(raw, np.float32).copy()
L = int(SURE * SR)
mix = np.zeros(L + SR, np.float32)
n = min(L, len(konusma))
mix[:n] += konusma[:n] * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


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


pop = lambda: ton(0.09, lambda x: 500 + 900 * x / 0.09, bozulma=30, harmonik=(1, 0.3))
# çekim geçişleri
for t0 in [2.33, 3.37, 4.57, 5.50, 7.10, 8.17]:
    ekle(t0, vuus(0.26, 700, 3200), 0.07)
# düşünce balonu + "25? 30? 35?"
ekle(0.30, pop(), 0.05)
for t0 in [0.95, 1.40, 1.85]:
    ekle(t0, pop(), 0.06)
# telefon bildirimi
ekle(2.50, ton(0.35, 1318, bozulma=7, harmonik=(1, 0, 0.3)), 0.07)
ekle(2.60, ton(0.45, 1760, bozulma=6, harmonik=(1, 0, 0.3)), 0.06)
# ÖNEMSİZ damgası: tok "güm"
ekle(5.26, ton(0.22, lambda x: 120 * np.exp(-x * 9) + 55, bozulma=14, harmonik=(1, 0.2)), 0.24)
ekle(5.26, gurultu(0.06, 60, 300, 3000), 0.05)
# anneanne sahnesi: ışıltı + ÖNEMLİ damgası
for k, f in enumerate([1568, 2093, 2637]):
    ekle(5.62 + k * 0.06, ton(0.5, f, bozulma=7, harmonik=(1, 0, 0.3)), 0.035)
ekle(6.86, ton(0.22, lambda x: 120 * np.exp(-x * 9) + 55, bozulma=14, harmonik=(1, 0.2)), 0.22)
for k, f in enumerate([1760, 2349]):
    ekle(6.95 + k * 0.08, ton(0.6, f, bozulma=5, harmonik=(1, 0, 0.3)), 0.04)
# bebek ağlarken çıngırak sallanır
for t0 in np.arange(7.25, 8.1, 0.17):
    ekle(t0, gurultu(0.05, 80, 4000, 11000), 0.03)
# punchline: ba-dum-tss + gözlük parıltısı
ekle(9.44, ton(0.16, lambda x: 180 * np.exp(-x * 20) + 110, bozulma=22, harmonik=(1, 0.4)), 0.14)
ekle(9.58, ton(0.2, lambda x: 120 * np.exp(-x * 12) + 60, bozulma=16, harmonik=(1, 0.3)), 0.18)
ekle(9.72, gurultu(0.7, 5.5, 5000, 14000), 0.05)
ekle(9.88, ton(0.6, 2637, bozulma=6, harmonik=(1, 0, 0.4)), 0.045)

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
