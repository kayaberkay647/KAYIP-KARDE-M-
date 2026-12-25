#!/usr/bin/env python3
"""BİR YETİMİN TEBESSÜMÜ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kibirli bir zengin, çamurlanan elini önündeki yetim çocuğun başına siler; çocuk okşandığını sanıp sevinir. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 69.0           # kaynak 69.10 sn; son söz 68.5'te biter
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 71.05     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.08), ("çamurlu", 0.08, 0.66), ("yolda", 0.66, 1.04), ("oldukça", 1.04, 1.48), ("kibirli", 1.48, 2.24), ("mütekebbir", 2.24, 2.96),
    ("kötü", 2.96, 3.20), ("bir", 3.20, 3.48), ("adam", 3.48, 3.76), ("ve", 3.76, 4.52), ("zengin", 4.52, 4.88), ("bir", 4.88, 5.00),
    ("adam", 5.00, 5.22), ("yürüyor", 5.22, 5.56), ("Önünde", 5.70, 6.10), ("de", 6.10, 6.24), ("bir", 6.24, 6.36), ("küçük", 6.36, 6.64),
    ("çocuk", 6.64, 6.90), ("yürüyor", 6.90, 7.24), ("Yol", 7.36, 7.84), ("çamurlu", 7.84, 8.26), ("Çocuk", 8.70, 9.38), ("da", 9.38, 9.44),
    ("meğerse", 9.44, 9.86), ("yetim", 9.86, 10.20), ("Yetim", 10.64, 11.32), ("çocuk", 11.32, 11.48), ("Ben", 12.30, 12.64), ("küçükken", 12.64, 13.10),
    ("yetimlik", 13.10, 13.50), ("çektiğim", 13.50, 13.90), ("için", 13.90, 14.04), ("yetimliği", 14.04, 14.54), ("bilirim", 14.54, 14.86), ("Yetimin", 15.54, 16.22),
    ("hali", 16.22, 16.58), ("şudur", 16.58, 16.92), ("her", 17.00, 17.20), ("başını", 17.20, 17.72), ("okşayanda", 17.72, 18.34), ("babasını", 18.34, 18.84),
    ("arar", 18.84, 19.14), ("Yetim", 19.64, 20.32), ("böyledir", 20.32, 20.74), ("Ta", 20.76, 21.34), ("ki", 21.34, 21.56), ("kendisi", 21.56, 21.98),
    ("baba", 21.98, 22.14), ("oluncaya", 22.14, 22.52), ("kadar", 22.52, 22.74), ("Ben", 22.94, 23.26), ("bunu", 23.26, 23.38), ("ciğerlerine", 23.38, 23.84),
    ("kadar", 23.84, 23.96), ("yaşamış", 23.96, 24.36), ("bir", 24.36, 24.44), ("insanım", 24.44, 24.76), ("Yolda", 25.94, 26.62), ("yürüyorlar", 26.62, 27.04),
    ("çamurlu", 27.06, 27.42), ("bir", 27.42, 27.56), ("yolda", 27.56, 27.92), ("Bir", 27.92, 28.02), ("yetim", 28.02, 28.46), ("önde", 28.46, 28.64),
    ("gidiyor", 28.64, 28.98), ("arkadan", 29.02, 29.34), ("oldukça", 29.34, 30.06), ("kibirli", 30.06, 30.94), ("zengin", 30.94, 31.60), ("bir", 31.60, 31.78),
    ("herif", 31.78, 32.16), ("yürüyor", 32.16, 32.78), ("Nasıl", 33.44, 33.76), ("oluyorsa", 33.76, 34.24), ("adamın", 34.24, 34.60), ("ayağı", 34.60, 34.94),
    ("kayıveriyor", 34.94, 35.42), ("çamurda", 35.42, 35.88), ("Elbisesi", 36.28, 36.92), ("çamur", 36.92, 37.52), ("olmasın", 37.52, 37.92), ("diye", 37.92, 38.02),
    ("elini", 38.02, 38.46), ("altına", 38.46, 38.82), ("veriyor", 38.82, 39.16), ("Eli", 39.26, 39.44), ("çamurlu", 39.44, 39.84), ("oluyor", 39.84, 40.02),
    ("Sağa", 41.48, 42.12), ("sola", 42.12, 42.28), ("bakıyor", 42.28, 42.66), ("bu", 42.74, 42.78), ("elimi", 42.78, 43.04), ("nasıl", 43.04, 43.18),
    ("silsem", 43.18, 43.58), ("Kötü", 43.80, 44.44), ("adam", 44.44, 44.64), ("ya", 44.64, 44.84), ("niyet", 44.88, 45.10), ("de", 45.10, 45.20),
    ("kötü", 45.20, 45.38), ("Niyet", 46.00, 46.32), ("kötü", 46.32, 46.48), ("Çocuğun", 46.68, 47.32), ("başına", 47.32, 47.62), ("siliyor", 47.62, 47.90),
    ("Önündeki", 48.10, 48.72), ("çocuğun", 48.72, 49.12), ("başına", 49.12, 49.46), ("Sırf", 49.50, 49.86), ("elini", 49.86, 50.12), ("silmek", 50.12, 50.48),
    ("için", 50.48, 50.72), ("Fakat", 51.08, 51.72), ("çocuk", 51.72, 52.04), ("okşandığını", 52.04, 52.78), ("zannediyor", 52.78, 53.30), ("Öyle", 54.06, 54.38),
    ("hoşuna", 54.38, 54.76), ("gidiyor", 54.76, 55.06), ("Mutlu", 55.22, 55.74), ("oluyor", 55.74, 55.90), ("ya", 55.90, 56.20), ("Allah", 56.28, 56.92),
    ("o", 56.92, 57.16), ("kötü", 57.16, 57.34), ("niyetine", 57.34, 57.84), ("rağmen", 58.00, 58.20), ("diyor", 58.20, 58.34), ("Adamın", 58.46, 59.04),
    ("bütün", 59.04, 59.18), ("günahlarını", 59.18, 59.56), ("sildi", 59.56, 59.94), ("Bir", 60.19, 60.48), ("yetimi", 60.48, 60.92), ("sevindirdi", 60.92, 61.34),
    ("çünkü", 61.34, 61.56), ("Niyeti", 62.40, 62.98), ("de", 62.98, 63.06), ("kötü", 63.06, 63.26), ("olsa", 63.26, 63.46), ("bir", 63.46, 63.70),
    ("yetim", 63.70, 64.16), ("sevinmiş", 64.16, 64.58), ("oldu", 64.58, 64.78), ("Çünkü", 65.33, 65.62), ("hadis-i", 65.62, 66.10), ("şerif", 66.10, 66.40),
    ("bir", 66.40, 66.84), ("yetimin", 66.84, 67.36), ("ağlamasından", 67.36, 67.92), ("arş", 67.92, 68.20), ("titrer", 68.20, 68.50),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.94, "Bir [çamurlu yolda], oldukça kibirli, mütekebbir,"),
    (2.94, 5.66, "kötü bir adam ve [zengin] bir adam yürüyor."),
    (5.66, 7.3, "Önünde de bir [küçük çocuk] yürüyor."),
    (7.3, 8.55, "Yol çamurlu."),
    (8.62, 11.75, "Çocuk da meğerse [yetim]. Yetim çocuk."),
    (12.22, 15.2, "Ben küçükken yetimlik çektiğim için [yetimliği bilirim]."),
    (15.46, 16.97, "Yetimin hâli şudur:"),
    (16.97, 19.4, "Her başını okşayanda [babasını arar]."),
    (19.56, 20.72, "Yetim böyledir."),
    (20.72, 22.85, "Tâ ki kendisi [baba oluncaya] kadar."),
    (22.88, 25.1, "Ben bunu [ciğerlerine kadar] yaşamış bir insanım."),
    (25.86, 27.9, "Yolda yürüyorlar, çamurlu bir yolda."),
    (27.9, 29.0, "Bir [yetim] önde gidiyor,"),
    (29.0, 33.0, "arkadan oldukça [kibirli], zengin bir herif yürüyor."),
    (33.36, 36.0, "Nasıl oluyorsa adamın [ayağı kayıveriyor] çamurda."),
    (36.2, 37.98, "Elbisesi çamur olmasın diye"),
    (37.98, 40.4, "elini altına veriyor. [Eli çamurlu] oluyor."),
    (41.4, 42.7, "Sağa sola bakıyor:"),
    (42.7, 43.74, "“Bu elimi [nasıl silsem]?”"),
    (43.76, 45.6, "Kötü adam ya, [niyet de kötü]."),
    (45.92, 48.02, "Niyet kötü. [Çocuğun başına] siliyor."),
    (48.02, 50.95, "Önündeki çocuğun başına, sırf [elini silmek] için."),
    (51.0, 53.6, "Fakat çocuk [okşandığını] zannediyor."),
    (53.98, 56.24, "Öyle hoşuna gidiyor, [mutlu] oluyor ya…"),
    (56.24, 58.4, "Allah, o kötü niyetine rağmen diyor,"),
    (58.4, 60.05, "adamın [bütün günahlarını sildi]."),
    (60.12, 61.85, "Bir [yetimi sevindirdi] çünkü."),
    (62.34, 64.95, "Niyeti de kötü olsa, bir yetim [sevinmiş] oldu."),
    (65.25, 68.95, "Çünkü hadis-i şerif: Bir yetimin ağlamasından [arş titrer]."),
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
L = int((SURE + (KAPANIS if SONMUZIK else 0)) * SR)      # SONMUZIK: kaynağın kendi müziği kapanışta kısık sürer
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
if SONMUZIK:
    tm = np.arange(len(mix)) / SR; fade = 1 - (1 - SONMUZIK[1]) * np.clip((tm - SONMUZIK[0]) / 0.25, 0, 1); fade *= np.clip((L / SR - 0.02 - tm) / 1.3, 0, 1)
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
