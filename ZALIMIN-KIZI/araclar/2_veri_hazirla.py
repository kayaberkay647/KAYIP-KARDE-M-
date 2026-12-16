#!/usr/bin/env python3
"""ZALIMIN KIZI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcının orijinal sesi hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Orijinal videoda yüz görünmez (scooter üstünden yol çekimi): baş hareketi, göz kırpma ve kaş, sesin vurgularından üretilir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 21.75          # video 21.72 sn, ses 21.80 sn (son "kızııı" 21.6'da biter)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; videodaki yazıya göre düzeltildi: "Rabbin", "edeyim", "heee?", "Zalımın kızı")
KELIMELER = [
    ("allah", 0.00, 0.34), ("kadına", 0.34, 0.82), ("göz", 0.82, 1.00), ("verdi", 1.00, 1.44), ("gitti", 1.60, 2.18), ("lens", 2.18, 2.46), ("taktı", 2.46, 2.96),
    ("burun", 3.06, 3.74), ("verdi", 3.74, 3.96), ("gitti", 4.18, 4.56), ("estetik", 4.56, 5.14), ("yaptı", 5.14, 5.54),
    ("dudak", 5.58, 6.26), ("verdi", 6.26, 6.48), ("gitti", 6.68, 7.36), ("dolgu", 7.36, 7.72), ("yaptı", 7.72, 8.18),
    ("saç", 8.22, 8.78), ("verdi", 8.78, 8.98), ("gitti", 9.20, 9.64), ("kaynak", 9.64, 10.14), ("yaptı", 10.14, 10.62),
    ("ya", 11.04, 11.40), ("bana", 11.40, 11.74), ("söylesene", 11.74, 12.30), ("şimdi", 12.30, 12.48), ("neden", 12.48, 12.76), ("surat", 12.76, 13.16),
    ("asarsın", 13.16, 13.58), ("ki", 13.58, 13.68), ("heee", 13.68, 14.10),
    ("ya", 14.32, 14.50), ("seni", 14.50, 14.80), ("yaratan", 14.80, 15.28), ("rabbin", 15.28, 15.86), ("bir", 15.86, 15.94), ("kere", 15.94, 16.22),
    ("memnun", 16.22, 16.54), ("edememiş", 16.54, 17.02),
    ("ben", 17.30, 17.52), ("nasıl", 17.52, 17.78), ("seni", 17.78, 18.08), ("memnun", 18.08, 18.50), ("edeyim", 18.50, 18.70), ("heee", 18.70, 19.00),
    ("zalımın", 19.00, 20.10), ("kızı", 20.10, 21.55),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.50, "Allah kadına [göz] verdi,"),
    (1.50, 3.00, "gitti [lens] taktı."),
    (3.06, 4.10, "[Burun] verdi,"),
    (4.10, 5.56, "gitti [estetik] yaptı."),
    (5.58, 6.60, "[Dudak] verdi,"),
    (6.60, 8.18, "gitti [dolgu] yaptı."),
    (8.22, 9.10, "[Saç] verdi,"),
    (9.10, 10.66, "gitti [kaynak] yaptı."),
    (11.04, 12.40, "Ya bana söylesene şimdi"),
    (12.40, 13.66, "neden [surat asarsın] ki,"),
    (13.66, 14.20, "[heee?]"),
    (14.30, 15.90, "Ya seni yaratan Rabbin"),
    (15.90, 17.04, "bir kere [memnun edememiş.]"),
    (17.25, 18.70, "Ben nasıl seni [memnun] edeyim,"),
    (18.70, 19.00, "[heee?]"),
    (19.00, 21.65, "[Zalımın kızı!]"),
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

# ------------------------------------------------------------------ yüz (sesten üretilir: videoda yüz görünmüyor)
def yumusat(x, s=2.0):
    r = int(3 * s); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(x, r, mode="edge"), k, mode="valid")
rng0 = np.random.default_rng(3)
vurgu = yumusat(zarf * konusuyor, 4)                                     # konuşurken vurgu
egim = yumusat(rng0.normal(0, 1, N), 18) * 22 + vurgu * 3                # yavaş baş eğimi (derece)
egik = -yumusat(np.diff(vurgu, prepend=0), 3) * 0.6                     # vurguda baş hafif kalkar
don = yumusat(rng0.normal(0, 1, N), 25) * 3
kas = np.clip(vurgu * 1.1 - 0.2, 0, 1)
gul = np.zeros(N)
kirp = np.zeros(N, int)
for t0 in np.arange(1.3, SURE, 3.3): kirp[(T >= t0) & (T < t0 + 0.1)] = 1

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
r3 = lambda x: [round(float(v), 3) for v in x]
with open(veri / "ses.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps(r3(acik))}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "yuz.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan anlatıcının yüz hareketi (kare başına)\n")
    f.write(f"const YUZ = {{egim:{json.dumps(r3(egim))}, egik:{json.dumps(r3(egik))}, don:{json.dumps(r3(don))}, "
            f"kirp:{json.dumps(''.join(map(str, kirp)))}, kas:{json.dumps(r3(kas))}, gul:{json.dumps(r3(gul))}}};\n")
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


GECISLER = [1.4, 3.02, 5.56, 8.2, 10.8, 14.2, 17.15, 18.95]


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
# her "estetik" dokunuşta yumuşak bir çın + kart sesi
for t0 in (2.25, 4.75, 7.45, 9.85): ekle(t0, cin(1568, 0.5), 0.022); ekle(t0 + 0.15, pop(), 0.03)
# "heee?" ve son bağırışta küçük vurgular
ekle(13.72, pop(), 0.03); ekle(18.72, pop(), 0.03)
# memnuniyet göstergesi: ibre kırmızıya kayar
ekle(15.9, vuus(0.7, 600, 200), 0.03)
# son: scooter uzaklaşır (çok kısık rüzgâr)
ekle(20.0, vuus(1.6, 900, 250), 0.03)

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
