#!/usr/bin/env python3
"""SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — adım 1: ses, dudak senkronu ve altyazı.

Çocuğun orijinal sesi temizlenir, çekim geçişlerine uygun hafif efektler eklenir.
Çıktı: animasyon/veri/ses.js (kare başına ağız açıklığı + şekli), animasyon/veri/altyazi.js, ses/ses.wav + ses.flac
Kullanım: python3 1_ses_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 15.10
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3 + medium, elle düzeltildi) — ağız şekilleri için
KELIMELER = [("Salı", 0.76, 1.24), ("günü", 1.24, 1.50), ("kadar", 1.50, 1.74), ("gereksiz", 1.74, 2.28), ("bir", 2.28, 2.46),
             ("gün", 2.46, 2.60), ("yok", 2.60, 3.00), ("yok", 3.00, 3.46), ("yok", 3.82, 4.18), ("yok", 4.18, 4.56),
             ("ya", 4.68, 4.84), ("abi", 4.84, 5.06), ("direkt", 5.06, 5.40), ("pazartesiden", 5.40, 6.30),
             ("çarşambaya", 6.36, 6.98), ("atlasaydık", 6.98, 7.68), ("ya", 7.74, 7.90), ("bu", 7.90, 8.12),
             ("nesi", 8.44, 8.70), ("bir", 8.70, 8.86), ("gün", 8.86, 9.04), ("ya", 9.04, 9.20), ("bu", 9.20, 9.40),
             ("bu", 9.44, 9.62), ("ne", 9.94, 10.10), ("ya", 10.10, 10.24), ("bu", 10.24, 10.44), ("böyle", 10.52, 10.86),
             ("lan", 12.02, 12.40), ("oğlum", 12.40, 13.00), ("uuuuuuuh", 13.04, 15.00)]

# ekranda görünen altyazı parçaları (referanstaki gibi kısa; [köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.76, 1.70, "[Salı] günü kadar"),
    (1.74, 2.58, "[gereksiz] bir gün"),
    (2.60, 3.00, "yok!"),
    (3.00, 4.58, "Yok! Yok! [YOK!]"),
    (4.66, 5.40, "Ya abi, direkt"),
    (5.40, 6.34, "[pazartesiden]"),
    (6.36, 7.70, "[çarşambaya] atlasaydık"),
    (7.72, 8.30, "ya!"),
    (8.42, 9.42, "Nesi bir [gün] ya bu?"),
    (9.44, 10.95, "Bu ne ya bu [böyle?!]"),
    (12.00, 13.02, "Lan [oğlum...]"),
    (13.04, 15.10, "[Uuuuuuh!]"),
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
    sys.exit("Kullanım: python3 1_ses_hazirla.py /yol/orijinal.mp4")

sr = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
zarf = np.zeros(N)
for i, t in enumerate(T):
    s, e = int((t - 0.015) * sr), int((t + 0.045) * sr)
    seg = a[max(0, s):max(0, e)]
    db = 20 * math.log10(math.sqrt(float(np.mean(seg ** 2))) + 1e-9) if len(seg) else -90
    zarf[i] = min(1.0, max(0.0, (db + 40) / 26))
zarf = np.convolve(zarf, [0.25, 0.5, 0.25], mode="same")
sekil = [agiz_sekli(t) for t in T]
acik = np.array([z * (0.12 if s == "M" else 1.0) for z, s in zip(zarf, sekil)])
acik = np.clip(np.convolve(acik, [0.2, 0.6, 0.2], mode="same"), 0, 1)

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
with open(veri / "ses.js", "w") as f:
    f.write("// 1_ses_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps([round(float(x), 3) for x in acik])}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "altyazi.js", "w") as f:
    f.write("// 1_ses_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu\n")
    f.write("const ALTYAZI = " + json.dumps([{"a": a_, "b": b_, "m": m} for a_, b_, m in ALTYAZI], ensure_ascii=False, indent=1) + ";\n")

# ------------------------------------------------------------------ ses miksi
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af",
                      "highpass=f=70,afftdn=nr=8:nf=-55,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=90:makeup=1",
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
konusma = np.frombuffer(raw, np.float32).copy()
L = int(SURE * SR)
mix = np.zeros(L + SR, np.float32)
mix[:min(L, len(konusma))] += konusma[:L]
rng = np.random.default_rng(11)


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


def tik():
    return ton(0.03, 2600, bozulma=120, harmonik=(1, 0.3))


# çekim geçişleri (hafif vuuş)
for t0 in [0.66, 2.95, 5.40, 8.15, 13.04]:
    ekle(t0, vuus(0.28, 700, 3200), 0.08)
# gereksizlik ölçer ibresi
for k, t0 in enumerate(np.arange(1.86, 2.62, 0.07)):
    ekle(t0, tik(), 0.05)
# YOK! yazıları: tok "güm"
for t0 in [3.00, 3.82, 4.18]:
    ekle(t0, ton(0.22, lambda x: 120 * np.exp(-x * 9) + 55, bozulma=14, harmonik=(1, 0.2)), 0.22)
# fikir ampulü
ekle(4.93, ton(0.6, 1568, bozulma=6, harmonik=(1, 0.0, 0.3)), 0.07)
ekle(4.99, ton(0.6, 2093, bozulma=6, harmonik=(1, 0.0, 0.3)), 0.05)
# zıplama: "boyng", iniş "tok", SALI sayfası devrilir "pat"
ekle(6.42, ton(0.45, lambda x: 260 + 520 * x / 0.45, bozulma=3, titresim=0.08), 0.08)
ekle(7.22, ton(0.16, lambda x: 90 * np.exp(-x * 12) + 60, bozulma=20), 0.18)
ekle(7.70, ton(0.2, lambda x: 110 * np.exp(-x * 10) + 50, bozulma=16), 0.2)
ekle(7.70, vuus(0.18, 300, 1500), 0.06)
# ?! belirir
ekle(8.48, ton(0.18, lambda x: 700 + 900 * x / 0.18, bozulma=10), 0.05)
# sabır ölçer: üzgün trombon (sessiz arada)
for k, (t0, f) in enumerate([(10.98, 392), (11.18, 370), (11.38, 349), (11.58, 330)]):
    sure = 0.2 if k < 3 else 0.32
    ekle(t0, ton(sure, f, bozulma=2.5 if k < 3 else 1.6, harmonik=(1, 0.6, 0.4, 0.25, 0.15), titresim=0.012 * (k == 3)), 0.06)
# öfke damarı belirir
ekle(12.05, ton(0.12, lambda x: 900 - 400 * x / 0.12, bozulma=14), 0.04)
# kayıp gitme: alçalan kaydırak düdüğü
ekle(13.25, ton(1.1, lambda x: 950 * (1 - 0.6 * x / 1.1), bozulma=0.8, harmonik=(1,)), 0.03)
# ABONE OL zil
ekle(14.15, ton(0.8, 1760, bozulma=4, harmonik=(1, 0.0, 0.4)), 0.06)
ekle(14.30, ton(0.8, 2349, bozulma=4, harmonik=(1, 0.0, 0.4)), 0.05)

mix = mix[:L]
tmp = KOK / "ses" / ".ham.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()
print(f"{N} kare ağız verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
