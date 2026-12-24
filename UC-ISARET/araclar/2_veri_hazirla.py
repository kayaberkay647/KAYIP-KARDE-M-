#!/usr/bin/env python3
"""3 İŞARET — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Allah bir kulunu sevdiğinde verdiği üç işaret: dünya gözünde küçülür, insanların gerçek yüzü görünür, yalnızlık bir korumaya dönüşür. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 70.4           # video 73.09 sn; son söz 70.08'de biter
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 72.45     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Allah", 0.00, 0.24), ("bir", 0.24, 0.60), ("kulunu", 0.60, 1.04), ("sevdiğinde", 1.04, 1.74), ("3", 1.74, 2.22), ("tane", 2.22, 2.50),
    ("işaret", 2.50, 2.96), ("verir.", 2.96, 3.34), ("Birincisi", 3.42, 4.16), ("dünyayı", 4.16, 5.04), ("gözünde", 5.04, 5.54), ("küçültmeye", 5.54, 6.28),
    ("başlar.", 6.28, 6.70), ("Eskiden", 6.88, 7.54), ("uğrunda", 7.54, 8.08), ("üzüldüğün,", 8.08, 8.74), ("uğrunda", 8.76, 9.36), ("koştuğun,", 9.36, 9.90),
    ("uykularını", 9.98, 10.64), ("kaçıran", 10.64, 11.12), ("ne", 11.12, 11.32), ("varsa", 11.32, 11.66), ("ondan", 11.66, 12.08), ("uzaklaşmaya", 12.08, 13.20),
    ("başlarsın.", 13.20, 13.76), ("Kalbinde", 13.82, 14.34), ("yer", 14.34, 14.56), ("tutan", 14.56, 15.00), ("ne", 15.00, 15.18), ("varsa", 15.18, 15.50),
    ("hepsi", 15.50, 16.10), ("gün", 16.10, 16.20), ("gelir", 16.20, 16.58), ("artık", 16.58, 17.06), ("eski", 17.06, 17.72), ("yerini", 17.72, 18.04),
    ("kaybeder.", 18.04, 18.72), ("Çünkü", 18.88, 19.14), ("kalbe", 19.14, 19.72), ("Allah'ın", 19.72, 20.40), ("sevgisi", 20.40, 20.98), ("girince", 20.98, 21.48),
    ("ne", 21.48, 22.00), ("olur?", 22.00, 22.22), ("Her", 22.40, 22.62), ("şey", 22.62, 22.94), ("ama", 22.94, 23.26), ("her", 23.26, 23.62),
    ("şey", 23.62, 24.00), ("fâni", 24.00, 24.44), ("olur.", 24.44, 24.64), ("Eğer", 24.86, 25.08), ("onu", 25.08, 25.38), ("bulursan", 25.38, 26.02),
    ("her", 26.02, 26.30), ("şeyi", 26.30, 26.58), ("bulursun", 26.58, 27.12), ("yani", 27.12, 27.30), ("Allah'ı.", 27.30, 27.90), ("Ama", 27.90, 28.16),
    ("onu", 28.16, 28.46), ("bulamazsan", 28.46, 29.20), ("olsa", 29.20, 29.76), ("olsa", 29.76, 30.08), ("başına", 30.08, 30.78), ("bela", 30.78, 31.06),
    ("bulursun.", 31.06, 31.52), ("İkincisi", 31.56, 32.24), ("herkesin", 32.24, 33.22), ("gerçek", 33.22, 33.54), ("yüzünü", 33.54, 34.06), ("gösterir.", 34.06, 35.04),
    ("Ve", 35.16, 35.44), ("onları", 35.44, 36.04), ("hayatından", 36.04, 36.86), ("yavaş", 36.86, 37.40), ("yavaş", 37.40, 37.68), ("çıkarır.", 37.68, 38.12),
    ("Çünkü", 38.24, 38.48), ("bu", 38.48, 38.72), ("hayatta", 38.72, 39.16), ("en", 39.16, 39.70), ("hakiki", 39.70, 40.52), ("dost,", 40.52, 40.78),
    ("en", 41.00, 41.18), ("hakiki", 41.18, 41.86), ("yoldaş", 41.86, 42.58), ("Allah'tır.", 42.58, 43.62), ("Herkes", 43.78, 44.44), ("bir", 44.44, 44.58),
    ("gün", 44.58, 44.78), ("gider", 44.78, 45.16), ("ama", 45.16, 45.74), ("o", 45.74, 46.08), ("her", 46.08, 46.60), ("daim", 46.60, 47.12),
    ("baki", 47.12, 47.64), ("kalır.", 47.64, 48.02), ("Üçüncüsü", 48.28, 49.16), ("seni", 49.16, 49.56), ("yalnızlaştırır.", 49.56, 50.58), ("Çevrende", 50.84, 51.70),
    ("gördüğün", 51.70, 52.22), ("ne", 52.22, 52.38), ("kadar", 52.38, 52.58), ("insan", 52.58, 52.84), ("varsa", 52.84, 53.26), ("onlardan", 53.26, 53.94),
    ("yavaş", 53.94, 54.38), ("yavaş", 54.38, 54.76), ("uzaklaşmaya", 54.76, 55.58), ("başlarsın.", 55.58, 56.16), ("Ama", 56.16, 56.54), ("bu", 56.54, 56.74),
    ("yalnızlık", 56.74, 57.40), ("asla", 57.40, 57.92), ("bir", 57.92, 58.06), ("ceza", 58.06, 58.42), ("değildir.", 58.42, 58.94), ("İlahi", 58.98, 59.66),
    ("bir", 59.66, 59.82), ("korumadır.", 59.82, 60.64), ("Allah", 60.78, 61.26), ("seni", 61.26, 61.66), ("herkesten", 61.66, 62.92), ("uzaklaştırır", 62.92, 63.90),
    ("ki", 63.90, 64.06), ("hakikati", 64.06, 64.96), ("göresin", 64.96, 65.72), ("diye.", 65.72, 65.84), ("Çünkü", 65.92, 66.28), ("kendini", 66.28, 66.88),
    ("dışarıda", 66.88, 67.46), ("gören", 67.46, 67.88), ("hakikati", 67.88, 68.84), ("içeride", 68.84, 69.50), ("göremez.", 69.50, 70.08),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.76, "Allah bir kulunu [sevdiğinde]"),
    (1.78, 3.36, "[3 tane işaret] verir."),
    (3.42, 5.52, "Birincisi, [dünyayı] gözünde"),
    (5.54, 6.8, "[küçültmeye] başlar."),
    (6.88, 8.74, "Eskiden uğrunda [üzüldüğün],"),
    (8.76, 9.94, "uğrunda [koştuğun],"),
    (9.98, 11.66, "[uykularını kaçıran] ne varsa"),
    (11.68, 13.78, "ondan [uzaklaşmaya] başlarsın."),
    (13.82, 15.5, "[Kalbinde yer tutan] ne varsa,"),
    (15.52, 17.06, "hepsi gün gelir artık"),
    (17.08, 18.8, "eski yerini [kaybeder]."),
    (18.88, 20.98, "Çünkü kalbe [Allah’ın sevgisi]"),
    (21.0, 22.3, "girince ne olur?"),
    (22.4, 24.72, "Her şey ama her şey [fâni olur]."),
    (24.86, 27.12, "Eğer onu bulursan [her şeyi bulursun],"),
    (27.14, 27.88, "yani [Allah’ı]."),
    (27.9, 29.2, "Ama onu [bulamazsan],"),
    (29.22, 31.52, "olsa olsa başına [bela] bulursun."),
    (31.56, 35.06, "İkincisi, herkesin [gerçek yüzünü] gösterir"),
    (35.16, 38.16, "ve onları hayatından [yavaş yavaş çıkarır]."),
    (38.24, 40.9, "Çünkü bu hayatta en hakiki [dost],"),
    (41.0, 43.66, "en hakiki yoldaş [Allah’tır]."),
    (43.78, 45.16, "Herkes [bir gün gider],"),
    (45.18, 48.06, "ama o her daim [baki] kalır."),
    (48.28, 50.62, "Üçüncüsü, seni [yalnızlaştırır]."),
    (50.84, 53.26, "Çevrende gördüğün ne kadar insan varsa,"),
    (53.28, 56.14, "onlardan [yavaş yavaş] uzaklaşmaya başlarsın."),
    (56.16, 58.94, "Ama bu yalnızlık [asla bir ceza değildir],"),
    (58.98, 60.68, "[ilahi bir korumadır]."),
    (60.78, 63.9, "Allah seni herkesten [uzaklaştırır] ki"),
    (63.92, 65.88, "[hakikati göresin] diye."),
    (65.92, 67.88, "Çünkü kendini [dışarıda] gören,"),
    (67.9, 70.2, "hakikati [içeride] göremez."),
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


GECISLER = []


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
for t0 in ():
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.4, 0, 1)
mix *= fade.astype(np.float32)

mix = mix[:L]
tmp = KOK / "ses" / ".ham.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()

# ------------------------------------------------------------------ kapanış: sözler bittikten sonra sahnenin sesi (bilgisayarda üretilir; HAVA: 'su' | 'bahce' | 'gece')
ham = subprocess.run(["ffmpeg", "-v", "error", "-i", str(KOK / "ses" / "ses.wav"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
ana = np.frombuffer(ham, np.float32).reshape(-1, 2); son = np.zeros((int((SURE + KAPANIS) * SR), 2), np.float32); son[:min(len(ana), len(son))] = ana[:len(son)]
A0 = SURE - 0.1; nk = len(son) - int(A0 * SR); tk = np.arange(nk) / SR; doga = np.zeros((nk, 2))


def bant(n_, f0, f1, egim=1.0):
    sp = np.fft.rfft(rng.standard_normal(n_)); fr = np.fft.rfftfreq(n_, 1 / SR); sp *= np.where((fr > f0) & (fr < f1), 1 / np.maximum(fr, 50) ** egim, 0)
    x = np.fft.irfft(sp, n_); return x / np.sqrt((x ** 2).mean())


for k in (0, 1):
    doga[:, k] += (0.013 if HAVA == "bahce" else 0.011) * bant(nk, 120, 1500, 0.9) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * tk + 0.7 * k))                 # rüzgâr
    if HAVA == "su": doga[:, k] += 0.0045 * bant(nk, 500, 5000, 0.8) * (0.35 + 0.65 * np.sin(2 * np.pi * 0.33 * tk + 1.2 + 0.5 * k) ** 2)     # kıyıya vuran su
    if HAVA == "gece":                                                                                                                       # uzak cırcır böcekleri
        for f_, g_, h_ in [(4200, 0.0032, 2.3), (3850, 0.0024, 2.9), (4550, 0.0016, 1.9)]:
            doga[:, k] += g_ * np.sin(2 * np.pi * f_ * tk) * np.clip(np.sin(2 * np.pi * 17 * tk), 0, 1) * (np.sin(2 * np.pi * h_ * tk / 2 + f_ + 0.4 * k) > 0.1).astype(float)


def cikcik(notalar):                                 # kısa, yumuşak ötüş
    par = []
    for f0, f1, d, bos in notalar:
        tt = np.arange(int(d * SR)) / SR; u = tt / d; f = f0 + (f1 - f0) * u + 140 * np.sin(2 * np.pi * 26 * tt)
        par += [(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.12 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * u) ** 1.6, np.zeros(int(bos * SR))]
    return np.concatenate(par)


yanki = rng.standard_normal((int(0.9 * SR), 2)) * np.exp(-6.5 * np.arange(int(0.9 * SR)) / SR)[:, None]; yanki /= np.sqrt((yanki ** 2).sum(0))
KUS = [(0.75, 0.75, 0.020, [(3100, 3700, 0.09, 0.05), (3700, 3000, 0.12, 0.07), (3300, 3900, 0.10, 0)]), (1.65, 0.25, 0.013, [(2600, 3000, 0.14, 0.09), (2600, 3000, 0.14, 0)]),
       (2.55, 0.65, 0.017, [(3500, 4100, 0.07, 0.04), (3500, 4100, 0.07, 0.04), (3900, 3100, 0.16, 0)]), (3.55, 0.35, 0.014, [(2900, 3500, 0.10, 0.06), (3400, 2800, 0.15, 0)])]
if HAVA == "gece": KUS = []
# "TAKİP ET" levhası belirirken ve parmak dokunurken çok hafif, tatlı bir çıngırak
CAN = [(LEVHA - SURE, 0.018, (784, 1175)), (LEVHA - SURE + 1.33, 0.022, (1046, 1568)), (LEVHA - SURE + 1.93, 0.022, (1175, 1760))]
for t0, pan, g, no in KUS:
    x = cikcik(no)
    for k in (0, 1):
        y = np.concatenate([x, np.zeros(len(yanki))]); isl = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(yanki[:, k], 2 * len(y)))[:len(y)]; z = (y * 0.55 + isl * 0.8) * g * (pan if k else 1 - pan) * 1.6
        s0 = int(t0 * SR); e0 = min(nk, s0 + len(z)); doga[s0:e0, k] += z[:e0 - s0]
for t0, g, F in CAN:
    tt = np.arange(int(1.6 * SR)) / SR; x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-(3.2 + i) * tt) / (i + 1) for i, f in enumerate(F)) * np.minimum(1, tt / 0.006); s0 = int((t0 + 0.1) * SR); e0 = min(nk, s0 + len(x))
    for k in (0, 1): doga[s0:e0, k] += g * x[:e0 - s0]
doga *= (np.clip(tk / 0.9, 0, 1) * np.clip((tk[-1] - tk) / 0.7, 0, 1))[:, None]
son[-nk:] += (1.7 * doga).astype(np.float32); tmp.write_bytes(np.clip(son, -0.98, 0.98).astype(np.float32).tobytes())
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp), *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()
print(f"{N} kare ağız + yüz verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
print("göz kırpma kareleri:", [round(float(t), 2) for t, k, kp in zip(T[1:], kirp[1:], kirp[:-1]) if k and not kp])
