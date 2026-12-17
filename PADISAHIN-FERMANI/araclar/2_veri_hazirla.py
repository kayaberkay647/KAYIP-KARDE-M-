#!/usr/bin/env python3
"""PADİŞAHIN FERMANI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hocanın anlattığı fıkra: padişah "evliler ikinci kez evlenecek" fermanı çıkarır; adam karısına söyleyince karısı "şehit olur gidersin" der.
Tek erkek anlatıcı: kocanın sözleri onun ağzında, karısının sözleri konuşma balonunda (kadının ağzı oynamaz).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 50.5           # video 51.2 sn; konuşma 50.2'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Padişah", 0.00, 0.70), ("ferman", 0.70, 1.04), ("yayınlamış", 1.04, 1.96), ("Bekarlar", 2.00, 2.66), ("evlendiği", 2.66, 3.20), ("gibi", 3.20, 3.38),
    ("evliler", 3.38, 3.74), ("de", 3.74, 3.92), ("ikinci", 3.92, 4.24), ("defa", 4.24, 4.64), ("evlenecek", 4.64, 5.22), ("İkinci", 5.38, 5.88),
    ("evlenmenin", 5.88, 6.48), ("boynunu", 6.48, 6.84), ("vururum", 6.84, 7.26), ("demiş", 7.26, 7.44), ("Adam", 7.76, 8.24), ("akşam", 8.24, 8.62),
    ("eve", 8.62, 8.78), ("gelmiş", 8.78, 9.16), ("kara", 9.16, 9.42), ("kara", 9.42, 9.64), ("düşünüyor", 9.64, 10.28), ("Hanımı", 10.48, 10.84),
    ("demiş", 10.84, 11.00), ("ki", 11.00, 11.24), ("hayır", 11.24, 11.48), ("ola", 11.48, 11.64), ("herif", 11.64, 11.88), ("niye", 11.88, 12.02),
    ("üzülüyorsun", 12.02, 12.56), ("Söyleyemem", 12.84, 13.52), ("hanım", 13.52, 13.82), ("demiş", 13.82, 14.06), ("Ya", 14.34, 14.64), ("bana", 14.64, 14.86),
    ("söyleyemediğini", 14.86, 15.58), ("kime", 15.58, 15.86), ("söyleyeceksin", 15.86, 16.48), ("Haber", 16.58, 17.10), ("iyi", 17.10, 17.18), ("değil", 17.18, 17.42),
    ("hanım", 17.42, 17.80), ("demiş", 17.80, 18.04), ("Ya", 18.30, 18.44), ("iyi", 18.44, 18.66), ("veya", 18.66, 18.94), ("kötü", 18.94, 19.30),
    ("bana", 19.30, 19.82), ("söyle", 19.82, 20.16), ("derdini", 20.16, 20.66), ("söylemeyen", 20.66, 21.18), ("dermanını", 21.18, 21.60), ("bulamadı", 21.60, 21.98),
    ("Derken", 22.08, 22.40), ("derken", 22.40, 22.84), ("söyletmeye", 22.84, 23.78), ("muvaffak", 23.78, 24.80), ("olmuş", 24.80, 25.02), ("Demiş", 25.26, 25.86),
    ("padişah", 25.86, 26.38), ("ferman", 26.38, 26.72), ("yayınladı", 26.72, 27.24), ("evliler", 27.24, 27.84), ("de", 27.84, 28.04), ("ikinci", 28.04, 28.34),
    ("defa", 28.34, 28.74), ("evlenecek", 28.74, 29.24), ("Evlenmeyenin", 30.12, 30.80), ("boynunu", 30.80, 31.18), ("vururum", 31.18, 31.62), ("dedi", 31.62, 31.78),
    ("de", 31.78, 31.96), ("onun", 31.96, 32.12), ("için", 32.12, 32.38), ("üzülüp", 32.38, 32.82), ("düşünüyorum", 32.82, 33.30), ("deyince", 33.30, 33.66),
    ("Ana", 33.72, 34.18), ("herif", 34.18, 34.52), ("bunun", 34.52, 34.66), ("için", 34.66, 34.96), ("mi", 34.96, 35.14), ("üzülüyordun", 35.14, 35.68),
    ("demiş", 35.68, 35.90), ("Adam", 36.12, 36.76), ("bir", 36.76, 36.92), ("rahatlamış", 36.92, 37.66), ("müsaade", 37.66, 38.06), ("edecek", 38.06, 38.44),
    ("diye", 38.44, 38.56), ("Bunda", 38.74, 39.10), ("üzülecek", 39.10, 39.58), ("ne", 39.58, 39.72), ("var", 39.72, 39.90), ("şehit", 39.90, 40.32),
    ("olur", 40.32, 40.42), ("gidersin", 40.42, 41.02), ("demiş", 41.02, 41.18), ("En", 42.74, 43.42), ("müsaade", 43.42, 43.94), ("eden", 43.94, 44.18),
    ("böyle", 44.18, 44.46), ("eder", 44.46, 44.74), ("Sen", 45.00, 45.44), ("hoca", 45.44, 45.84), ("sözü", 45.84, 46.14), ("dinle", 46.14, 46.58),
    ("Huzuru", 46.88, 47.56), ("yavruların", 47.56, 48.20), ("anasından", 48.20, 48.72), ("başka", 48.72, 49.06), ("yerde", 49.06, 49.32), ("arama", 49.32, 49.90),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.96, "Padişah [ferman] yayınlamış:"),
    (2.0, 5.22, "Bekarlar evlendiği gibi, [evliler de ikinci defa] evlenecek."),
    (5.38, 7.5, "Evlenmeyenin [boynunu vururum] demiş."),
    (7.76, 10.3, "Adam akşam eve gelmiş, [kara kara] düşünüyor."),
    (10.48, 12.6, "Hanımı demiş ki: \"Hayır ola herif, [niye üzülüyorsun?]\""),
    (12.84, 14.1, "\"[Söyleyemem] hanım\" demiş."),
    (14.34, 16.5, "\"Ya bana söyleyemediğini [kime söyleyeceksin?]\""),
    (16.58, 18.1, "\"Haber [iyi değil] hanım\" demiş."),
    (18.3, 20.16, "\"İyi veya kötü, [bana söyle!]\""),
    (20.16, 22.0, "\"Derdini söylemeyen [dermanını bulamaz.]\""),
    (22.08, 25.05, "Derken derken [söyletmeye] muvaffak olmuş."),
    (25.26, 29.25, "\"Padişah ferman yayınladı, [evliler de ikinci defa] evlenecek."),
    (30.12, 33.66, "[Evlenmeyenin boynunu vururum] dedi, onun için düşünüyorum.\""),
    (33.72, 35.95, "\"Ana herif, [bunun için mi] üzülüyordun?\""),
    (36.12, 38.6, "Adam bir rahatlamış, [müsaade edecek] diye."),
    (38.74, 41.2, "\"Bunda üzülecek ne var? [Şehit olur gidersin!]\""),
    (42.74, 44.75, "En [müsaade eden] böyle eder."),
    (45.0, 46.6, "Sen [hoca sözü] dinle."),
    (46.88, 50.2, "Huzuru [yavruların anasından] başka yerde arama."),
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


GECISLER = [2.0, 7.6, 10.4, 14.2, 18.2, 22.0, 25.2, 33.7, 38.7, 42.6]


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
for t0 in (0.15, 3.4, 6.0, 11.2, 14.4, 18.4, 24.0, 27.3, 30.3, 33.8, 36.5, 38.8, 40.4, 47.6):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.3, 0, 1)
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
