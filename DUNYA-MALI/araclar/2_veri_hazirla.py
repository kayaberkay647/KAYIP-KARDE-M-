#!/usr/bin/env python3
"""DÜNYA MALI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Konuşan kişi gösterilmeden anlatılanlar çizilir: bütün dünyaya sahip olsa insanın yapacağı daha çok yemek ve daha güzel giyinmektir; hepsi çöpe gider. Güzel haneler harap olur, Karun'un sarayları kumlar altındadır. 'Dünyadan nasibini unutma'; dünya bir imtihan sahasıdır ve insan orada kalmayacaktır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 50.6           # video 50.59 sn; son söz 50.0'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Dünyada", 0.00, 0.54), ("insan", 0.54, 0.94), ("çok", 0.94, 2.58), ("malı", 2.58, 3.00), ("mülkü", 3.00, 3.30), ("olsa,", 3.30, 3.48),
    ("bütün", 3.70, 4.32), ("dünyaya", 4.32, 4.90), ("malik", 4.90, 5.38), ("olsa", 5.38, 5.52), ("insan,", 5.52, 5.82), ("yapacağı", 6.10, 7.40),
    ("şey", 7.40, 7.54), ("daha", 7.54, 7.80), ("fazla", 7.80, 8.10), ("yemek", 8.10, 8.44), ("yemektir.", 8.44, 9.10), ("Çok", 9.72, 10.08),
    ("çok", 10.08, 10.30), ("yapacağı", 10.30, 10.90), ("daha", 10.90, 11.00), ("güzel", 11.00, 11.32), ("elbiseler", 11.32, 11.82), ("giymektir.", 11.82, 12.58),
    ("Çöplüktür,", 12.96, 13.68), ("çöpe", 13.72, 14.06), ("gider.", 14.06, 14.28), ("Başka", 14.48, 15.16), ("da", 15.16, 15.26), ("gideceği", 15.26, 15.66),
    ("yer", 15.66, 15.80), ("yoktur.", 15.80, 16.18), ("İnsan", 17.28, 18.00), ("daha", 18.00, 18.14), ("güzel", 18.14, 18.54), ("hanelerde", 18.54, 19.54),
    ("oturur.", 19.54, 20.00), ("Harap", 20.56, 21.28), ("olmaya", 21.28, 21.56), ("mahkumdur", 21.56, 22.08), ("o", 22.08, 22.18), ("haneler.", 22.18, 22.64),
    ("Hani", 23.54, 23.90), ("Karunların", 23.90, 24.50), ("haneleri,", 24.50, 25.58), ("sarayları", 25.62, 26.10), ("nerededir?", 26.10, 26.56), ("Durmayacaktır.", 26.56, 26.70),
    ("İnsan", 27.58, 28.38), ("gider.", 28.38, 28.56), ("Dünya", 29.12, 29.92), ("meta", 29.92, 30.10), ("'a", 30.10, 30.32), ("da", 30.32, 30.38),
    ("gider.", 30.38, 30.58), ("Rabbul", 31.76, 32.16), ("Alemin,", 32.16, 32.70), ("Kur", 32.74, 33.74), ("'an", 33.74, 33.94), ("-ı", 33.94, 33.98),
    ("Azimüşşan'da", 33.98, 34.66), ("buyurur", 34.66, 35.00), ("der", 35.00, 35.14), ("ki,", 35.14, 35.34), ("dünyadan", 35.40, 35.86), ("nasibini", 35.86, 36.42),
    ("unutma.", 36.42, 36.82), ("Dünya", 37.82, 38.22), ("imtihan", 38.22, 38.72), ("sahasıdır", 38.72, 39.32), ("insanoğlu", 39.32, 40.00), ("için.", 40.00, 40.24),
    ("Rabbul", 41.10, 41.50), ("Alemin", 41.50, 41.90), ("o", 41.90, 42.08), ("insanoğlunu", 42.08, 42.80), ("o", 42.80, 43.00), ("imtihan", 43.00, 43.48),
    ("sahasına", 43.48, 44.02), ("sokar", 44.02, 44.46), ("ama", 44.46, 45.32), ("insan", 45.32, 45.94), ("bilir", 45.94, 46.48), ("ki", 46.48, 46.60),
    ("o", 46.60, 47.88), ("imtihan", 47.88, 48.44), ("sahasında", 48.44, 49.02), ("durmayacaktır.", 49.02, 50.00),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 3.48, "Dünyada insan çok [malı mülkü] olsa,"),
    (3.7, 5.82, "bütün [dünyaya] malik olsa insan,"),
    (6.1, 9.1, "yapacağı şey daha fazla [yemek yemektir.]"),
    (9.72, 12.58, "Çok çok yapacağı daha güzel [elbiseler giymektir.]"),
    (12.96, 14.28, "[Çöplüktür,] çöpe gider."),
    (14.48, 16.18, "Başka da gideceği yer yoktur."),
    (17.28, 20.0, "İnsan daha güzel [hanelerde] oturur."),
    (20.56, 22.64, "[Harap olmaya] mahkûmdur o haneler."),
    (23.54, 26.5, "Hani [Karunların] haneleri, sarayları nerededir?"),
    (26.56, 28.56, "Durmayacaktır. [İnsan gider.]"),
    (29.12, 30.58, "[Dünya metaı] da gider."),
    (31.76, 35.34, "Rabbü'l-âlemîn, Kur'ân-ı Azîmüşşân'da buyurur ki:"),
    (35.4, 36.82, "\"Dünyadan [nasibini unutma.]\""),
    (37.82, 40.24, "Dünya [imtihan sahasıdır] insanoğlu için."),
    (41.1, 44.46, "Rabbü'l-âlemîn o insanoğlunu o [imtihan sahasına] sokar,"),
    (44.46, 50.0, "ama insan bilir ki o imtihan sahasında [durmayacaktır.]"),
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

# ------------------------------------------------------------------ yüz (sentetik: yavaş, pürüzsüz)
def puruzsuz(tohum, hiz):
    r = np.random.default_rng(tohum); x = np.zeros(N)
    for _ in range(4):
        f = hiz * r.uniform(0.5, 1.6); x += np.sin(2 * np.pi * f * T + r.uniform(0, 6.3)) / 4
    return x
canli = np.clip(np.convolve(acik, np.ones(15) / 15, mode="same") * 2.5, 0, 1)
egim = 3.5 * puruzsuz(3, 0.18) + 2.5 * canli * puruzsuz(4, 0.5)
egik = 0.012 * puruzsuz(5, 0.2)
don = 0.25 * puruzsuz(6, 0.12)
kas = np.clip(0.3 * canli + 0.2 * puruzsuz(7, 0.3), -0.3, 1)
gul = np.clip(0.4 + 0.3 * puruzsuz(8, 0.15), 0, 1)
kirp = np.zeros(N, int)
for t0 in np.arange(0.9, SURE, 3.3):
    kirp[(T >= t0) & (T < t0 + 0.1)] = 1

# eller: orijinalde kollar hiç tam görünmüyor → kol hareketleri çekimlerde elle verilir (burada sabit, dizde)
elAx, elAy, elBx, elBy = np.full(N, -0.66), np.full(N, 3.5), np.full(N, 0.66), np.full(N, 3.5)
elTipA = elTipB = "y" * N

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


GECISLER = [6.0, 9.6, 12.85, 17.0, 23.3, 26.5, 31.3, 37.5, 40.9]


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
# kartlar / rozetler: yumuşak pop
for t0 in (0.15, 13.2, 24.7, 29.4, 35.5, 38.5, 46.0):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.6, 0, 1)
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
