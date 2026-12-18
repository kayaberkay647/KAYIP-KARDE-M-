#!/usr/bin/env python3
"""YEŞİLİ GETİRİN — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

15 yaşında, kilolu bir çocuğa anestezi tutmaz; yaşlı uzman "Yeşili getirin!" der ve çocuk bir anda felç olur.
Tek erkek anlatıcı: hemşirelerin sözleri balonda (ağızları kapalı), doktor ve çocuk yalnız kendi satırlarında, anlatıcı masa başında konuşur.
İki küfür yumuşak bıpla kapatıldı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 53.6           # video 53.66 sn; son söz 53.42'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Kadın", 0.00, 0.18), ("dedi", 0.18, 0.36), ("ki", 0.36, 0.50), ("kaç", 0.50, 0.66), ("yaşındasın", 0.66, 1.30), ("dedi", 1.30, 1.44),
    ("Dedik", 1.50, 1.66), ("ki", 1.66, 1.74), ("15", 1.74, 1.94), ("yaşındayız", 1.94, 2.76), ("Kadın", 2.80, 3.10), ("bir", 3.10, 3.18),
    ("tane", 3.18, 3.42), ("iğne", 3.42, 3.70), ("vurdu", 3.70, 4.00), ("Dedi", 4.02, 4.16), ("ki", 4.16, 4.32), ("anestezi", 4.32, 5.18),
    ("bacağını", 5.18, 5.64), ("oynatabiliyor", 5.64, 6.16), ("musun", 6.16, 6.30), ("dedi", 6.30, 6.52), ("Ben", 6.56, 6.70), ("bacağı", 6.70, 7.04),
    ("tak", 7.04, 7.18), ("diye", 7.18, 7.36), ("kaldırdım", 7.36, 7.88), ("Bir", 7.88, 7.96), ("tane", 7.96, 8.10), ("daha", 8.10, 8.32),
    ("vurdu", 8.32, 8.62), ("oynatabiliyor", 8.62, 9.16), ("musun", 9.16, 9.28), ("tak", 9.28, 9.50), ("diye", 9.50, 9.74), ("kaldırdım", 9.74, 10.28),
    ("Sonra", 10.34, 10.50), ("yaşlı", 10.50, 10.94), ("bir", 10.94, 11.02), ("adam", 11.02, 11.20), ("geldi", 11.20, 11.48), ("Doçent", 11.70, 12.12),
    ("miymiş", 12.12, 12.50), ("neymiş", 12.50, 12.84), ("anestezi", 12.84, 13.50), ("uzmanı", 13.50, 13.94), ("Ne", 14.00, 14.20), ("oldu", 14.20, 14.42),
    ("dedi", 14.42, 14.62), ("Dediler", 14.70, 15.00), ("ki", 15.00, 15.20), ("çocuk", 15.20, 15.46), ("uyuşmuyor", 15.46, 16.10), ("Çocuk", 16.20, 16.46),
    ("uyuşmuyor", 16.46, 17.00), ("dediler", 17.00, 17.36), ("Ama", 17.54, 17.66), ("ne", 17.66, 17.82), ("kadar", 17.82, 17.90), ("vücut", 17.90, 18.24),
    ("uyuşmuyor", 18.24, 18.96), ("ya", 18.96, 19.16), ("Adam", 19.32, 19.68), ("kara", 19.68, 19.90), ("kara", 19.90, 20.16), ("düşündü", 20.16, 20.72),
    ("Ezine", 20.76, 21.20), ("peyniri", 21.20, 21.58), ("gibi", 21.58, 21.72), ("oldu", 21.72, 21.96), ("bembeyaz", 21.96, 22.52), ("oldu", 22.52, 22.62),
    ("Dolaptan", 23.10, 23.54), ("dedi", 23.54, 23.76), ("yeşili", 23.76, 24.62), ("getirin", 24.62, 25.12), ("dedi", 25.12, 25.34), ("Yeşil", 25.68, 26.12),
    ("deyince", 26.12, 26.54), ("diğerleri", 26.54, 27.40), ("hocam", 27.40, 27.84), ("emin", 27.84, 28.08), ("misiniz", 28.08, 28.52), ("Çocuk", 28.78, 29.22),
    ("daha", 29.22, 29.40), ("ufak", 29.40, 29.88), ("Yapmayın", 30.00, 30.66), ("Yeşili", 30.86, 31.42), ("getirin", 31.42, 31.90), ("dedi", 31.90, 32.08),
    ("Yeşili", 32.18, 32.48), ("bana", 32.48, 32.66), ("bir", 32.66, 32.82), ("koydu", 32.82, 33.24), ("Amınakoyim", 33.64, 34.20), ("koyar", 34.20, 34.58),
    ("o", 34.58, 34.64), ("koyarsın", 34.64, 35.26), ("Ben", 35.26, 35.46), ("bir", 35.46, 35.72), ("anda", 35.72, 36.00), ("felç", 36.00, 36.40),
    ("Adam", 36.52, 36.88), ("ben", 36.88, 37.08), ("giderken", 37.08, 37.64), ("diyor", 37.64, 37.92), ("ki", 37.92, 38.14), ("ameliyata", 38.14, 38.84),
    ("gidiyorum", 38.84, 39.24), ("ha", 39.24, 39.46), ("Ölümle", 39.54, 40.02), ("cebelleşeceğim", 40.02, 40.82), ("Bunu", 40.94, 41.20), ("diyor", 41.20, 41.46),
    ("file", 41.46, 41.98), ("vurayım", 41.98, 42.40), ("fil", 42.40, 42.66), ("devrilir", 42.66, 43.34), ("Ya", 43.50, 43.68), ("amınakoyim", 43.68, 44.28),
    ("böyle", 44.28, 44.48), ("mi", 44.48, 44.68), ("moral", 44.68, 44.92), ("veriyorsun", 44.92, 45.36), ("hastaneye", 45.36, 46.02), ("ya", 46.02, 46.18),
    ("Ya", 46.30, 46.56), ("sedyedeyim", 46.56, 47.52), ("ya", 47.52, 47.70), ("Ama", 47.86, 48.28), ("işte", 48.28, 48.60), ("şişman", 48.60, 49.28),
    ("adam", 49.28, 49.54), ("toplumun", 49.54, 50.30), ("freak", 50.30, 50.68), ("show", 50.68, 51.02), ("udur", 51.02, 51.34), ("Kimse", 51.36, 51.68),
    ("önemsemez", 51.68, 52.20), ("o", 52.20, 52.32), ("adamın", 52.32, 52.64), ("duyguları", 52.64, 53.16), ("var", 53.16, 53.26), ("mı", 53.26, 53.42),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.46, "Kadın dedi ki: \"[Kaç yaşındasın?]\""),
    (1.5, 2.78, "Dedik ki: \"[15 yaşındayız.]\""),
    (2.8, 4.0, "Kadın bir tane [iğne] vurdu."),
    (4.02, 6.54, "\"Bacağını [oynatabiliyor musun?]\" dedi."),
    (6.56, 7.88, "Ben bacağı [tak!] diye kaldırdım."),
    (7.88, 10.3, "Bir tane daha vurdu… [Tak!] diye kaldırdım."),
    (10.34, 11.5, "Sonra [yaşlı bir adam] geldi."),
    (11.7, 13.96, "Doçent miymiş neymiş, [anestezi uzmanı.]"),
    (14.0, 14.66, "\"[Ne oldu?]\" dedi."),
    (14.7, 17.4, "Dediler ki: \"[Çocuk uyuşmuyor.]\""),
    (17.54, 19.2, "Ama ne kadar vücut [uyuşmuyor] ya!"),
    (19.32, 20.74, "Adam [kara kara] düşündü."),
    (20.76, 22.66, "[Ezine peyniri] gibi oldu, bembeyaz oldu."),
    (23.1, 25.4, "Dolaptan, \"[Yeşili getirin]\" dedi."),
    (25.68, 28.56, "Yeşil deyince diğerleri: \"Hocam, [emin misiniz?]\""),
    (28.78, 29.92, "\"Çocuk [daha ufak.]\""),
    (30.0, 30.7, "\"[Yapmayın!]\""),
    (30.86, 32.1, "\"[Yeşili getirin!]\" dedi."),
    (32.18, 33.3, "Yeşili bana bir [koydu.]"),
    (33.64, 35.26, "***, koyar o [koyarsın!]"),
    (35.26, 36.44, "Ben bir anda [felç!]"),
    (36.52, 39.48, "Adam giderken diyor ki: \"[Ameliyata gidiyorum] ha."),
    (39.54, 40.86, "[Ölümle] cebelleşeceğim.\""),
    (40.94, 43.38, "Bunu diyor: \"[File vursam] fil devrilir.\""),
    (43.5, 46.2, "Ya ***, böyle mi [moral veriyorsun] hastaya?"),
    (46.3, 47.74, "[Sedyedeyim] ya!"),
    (47.86, 51.34, "Ama işte şişman adam [toplumun \"freak show\"u]dur."),
    (51.36, 53.46, "Kimse önemsemez: o adamın [duyguları] var mı?"),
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
BIPLER = [(33.64, 34.2), (43.68, 44.28)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [2.8, 6.55, 10.32, 14.0, 17.5, 19.3, 23.0, 25.6, 30.8, 33.5, 35.3, 36.5, 40.9, 43.42, 46.24, 47.8]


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
for t0 in (0.15, 1.9, 7.1, 9.35, 12.0, 21.5, 24.0, 32.6, 35.6, 42.4):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))) + 1e-4)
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
