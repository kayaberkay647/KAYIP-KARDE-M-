#!/usr/bin/env python3
"""KUYUDAKİ TARAK — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kuyunun dibindeki tarak ve Felak-Nas surelerinin anlatıldığı kıssa. Peygamber Efendimiz ve melek yalnız ışıkla gösterilir, sahabe yalnız arkadan; büyüyü yapan yüzsüz bir gölgedir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 57.6           # kaynak 57.4 sn
KAPANIS, HAVA, LEVHA = 6.2, "gece", 59.25     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.6, 'derin', 0.12), (3.4, 'ruzgar', 1.6, 0.08), (8.2, 'cik', 0.14), (10.9, 'damla', 0.24), (13.6, 'derin', 0.12), (16.8, 'kalp', 0.12), (21.0, 'billur', 0.14), (24.2, 'tik', 0.12), (26.6, 'damla', 0.2), (31.9, 'yuksel', 0.14), (33.0, 'billur', 0.14), (35.8, 'billur', 0.12), (38.0, 'ruzgar', 1.4, 0.06), (47.6, 'tik', 0.12), (51.4, 'derin', 0.08), (53.2, 'billur', 0.12)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bakın,", 0.00, 0.16), ("Peygamberimiz", 0.16, 0.72), ("Aleyhissalâtü", 0.72, 1.20), ("Vesselâm’a", 1.20, 1.78), ("büyü", 1.78, 2.14), ("yapılıyor.", 2.14, 2.60),
    ("Yani", 2.68, 2.88), ("ne", 2.88, 3.02), ("yapıyor", 3.02, 3.24), ("adam?", 3.24, 3.42), ("Lebid", 3.60, 3.94), ("diye", 3.94, 4.14),
    ("bir", 4.14, 4.32), ("Yahudi", 4.32, 4.68), ("var.", 4.68, 4.90), ("Tarağı", 5.10, 5.50), ("alıyor,", 5.50, 5.90), ("ona", 5.94, 6.12),
    ("saçları", 6.12, 6.68), ("doluyor.", 6.68, 7.12), ("İşte", 7.14, 7.30), ("o", 7.30, 7.44), ("büyünün", 7.44, 7.78), ("nasıl", 7.78, 7.96),
    ("yapıldığını", 7.96, 8.40), ("teferruatına", 8.40, 9.04), ("girmeyelim.", 9.04, 9.50), ("Sonra", 9.58, 9.80), ("ona", 9.80, 9.96), ("büyü", 9.96, 10.30),
    ("yapıyor", 10.30, 10.50), ("ve", 10.50, 10.70), ("bir", 10.70, 10.80), ("kuyunun", 10.80, 11.18), ("dibine", 11.18, 11.54), ("atıyor.", 11.54, 11.84),
    ("Ve", 12.00, 12.14), ("Efendimiz", 12.14, 12.44), ("Aleyhissalâtü", 12.44, 13.02), ("Vesselâm", 13.02, 13.42), ("çok", 13.44, 13.62), ("ciddi,", 13.62, 14.16),
    ("ağır", 14.18, 14.68), ("bir", 14.68, 14.78), ("rahatsızlık", 14.78, 15.32), ("yaşamaya", 15.32, 15.72), ("başlıyor.", 15.72, 16.10), ("Halsizleşiyor.", 16.56, 17.00),
    ("Efendimiz", 17.02, 17.30), ("Aleyhissalâtü", 17.30, 17.88), ("Vesselâm’ın", 17.88, 18.30), ("üzerinde", 18.30, 18.64), ("acayip", 18.64, 19.02), ("bir", 19.02, 19.12),
    ("ağırlık", 19.12, 19.58), ("var.", 19.58, 19.74), ("Daha", 19.84, 20.00), ("sonra", 20.00, 20.20), ("Cenâb-ı", 20.20, 20.66), ("Hak", 20.66, 20.74),
    ("bir", 20.74, 20.92), ("meleği", 20.92, 21.22), ("vasıtasıyla", 21.22, 21.72), ("ona", 21.72, 21.88), ("bildiriyor", 21.88, 22.36), ("ki", 22.36, 22.54),
    ("“Sana", 22.54, 22.88), ("büyü", 22.88, 23.18), ("yapıldı”", 23.18, 23.48), ("diyor.", 23.48, 23.70), ("Bir", 23.88, 24.02), ("gidiyorlar", 24.02, 24.42),
    ("kuyunun", 24.42, 24.72), ("dibine,", 24.72, 25.10), ("bir", 25.10, 25.20), ("bakıyorlar.", 25.20, 25.64), ("Hakikaten", 25.64, 26.10), ("kuyunun", 26.10, 26.58),
    ("dibinde", 26.58, 27.10), ("bir", 27.10, 27.54), ("tarak", 27.54, 28.18), ("ve", 28.18, 28.32), ("tarağa", 28.32, 28.66), ("dolanmış", 28.66, 29.10),
    ("böyle", 29.10, 29.26), ("saçlar", 29.26, 29.74), ("var.", 29.74, 29.88), ("Ve", 30.00, 30.14), ("bu", 30.14, 30.32), ("olay", 30.32, 30.60),
    ("üzerine", 30.60, 30.84), ("Cenâb-ı", 30.84, 31.74), ("Hak", 31.74, 31.88), ("Felak", 31.90, 32.80), ("ve", 32.80, 32.94), ("Nas", 32.94, 33.30),
    ("suresini", 33.30, 33.84), ("indiriyor.", 33.84, 34.18), ("Efendimiz", 34.32, 34.66), ("Aleyhissalâtü", 34.66, 35.26), ("Vesselâm", 35.26, 35.56), ("sıkıntısından", 35.56, 36.22),
    ("rahatlamaya", 36.22, 36.94), ("başlıyor.", 36.94, 37.40), ("Böyle", 37.48, 37.64), ("bir", 37.64, 37.80), ("hiffet,", 37.80, 38.22), ("bir", 38.22, 38.32),
    ("hafiflik", 38.32, 38.76), ("yakalamaya", 38.76, 39.24), ("başlıyor.", 39.24, 39.62), ("Daha", 39.78, 39.88), ("önce,", 39.88, 40.06), ("Felak", 40.06, 40.34),
    ("ve", 40.34, 40.42), ("Nas", 40.42, 40.56), ("suresinden", 40.56, 40.94), ("önce", 40.94, 41.12), ("Efendimiz", 41.12, 41.44), ("Aleyhissalâtü", 41.44, 41.98),
    ("Vesselâm’ın", 41.98, 42.46), ("korunmak", 42.48, 43.00), ("için", 43.00, 43.24), ("okumuş", 43.24, 43.68), ("olduğu", 43.68, 43.86), ("bazı", 43.86, 44.22),
    ("dualar", 44.22, 44.66), ("var.", 44.66, 44.82), ("Ama", 44.96, 45.14), ("Felak", 45.14, 45.62), ("ve", 45.62, 45.70), ("Nas", 45.70, 45.94),
    ("suresi", 45.94, 46.40), ("geldikten", 46.40, 46.86), ("sonra", 46.86, 47.16), ("Efendimiz", 47.17, 47.72), ("Aleyhissalâtü", 47.72, 48.28), ("Vesselâm", 48.28, 48.62),
    ("bir", 48.62, 48.88), ("beladan,", 48.88, 49.34), ("bir", 49.52, 49.70), ("musibetten", 49.70, 50.28), ("veya", 50.30, 50.68), ("bir", 50.68, 50.96),
    ("büyüden,", 50.96, 51.70), ("cinnî", 51.70, 52.30), ("bir", 52.30, 52.44), ("musallattan", 52.44, 53.04), ("muhafaza", 53.05, 53.60), ("olmak", 53.60, 53.76),
    ("istediğinde", 53.76, 54.58), ("Felak", 54.60, 55.18), ("ve", 55.18, 55.24), ("Nas", 55.24, 55.40), ("suresini", 55.40, 55.82), ("okuyor", 55.82, 56.06),
    ("Efendimiz", 56.06, 56.22), ("Aleyhissalâtü", 56.22, 56.84), ("Vesselâm.", 56.84, 57.26),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.62, "Bakın, Peygamberimiz Aleyhissalâtü Vesselâm’a [büyü] yapılıyor."),
    (2.66, 3.5, "Yani ne yapıyor adam?"),
    (3.58, 5.0, "[Lebid] diye bir Yahudi var."),
    (5.08, 7.13, "[Tarağı] alıyor, ona saçları doluyor."),
    (7.135, 9.52, "İşte o büyünün nasıl yapıldığını teferruatına girmeyelim."),
    (9.56, 11.9, "Sonra ona büyü yapıyor ve bir [kuyunun dibine] atıyor."),
    (11.98, 13.43, "Ve Efendimiz Aleyhissalâtü Vesselâm"),
    (13.435, 16.3, "çok ciddi, [ağır bir rahatsızlık] yaşamaya başlıyor."),
    (16.5, 17.01, "[Halsizleşiyor.]"),
    (17.015, 19.8, "Efendimiz Aleyhissalâtü Vesselâm’ın üzerinde acayip bir [ağırlık] var."),
    (19.83, 22.53, "Daha sonra Cenâb-ı Hak bir [meleği] vasıtasıyla ona bildiriyor ki"),
    (22.535, 23.8, "“Sana büyü yapıldı” diyor."),
    (23.86, 25.635, "Bir gidiyorlar [kuyunun dibine,] bir bakıyorlar."),
    (25.64, 28.17, "Hakikaten kuyunun dibinde bir [tarak]"),
    (28.175, 29.95, "ve tarağa dolanmış böyle saçlar var."),
    (29.98, 31.89, "Ve bu olay üzerine Cenâb-ı Hak"),
    (31.9, 34.25, "[Felak ve Nas] suresini indiriyor."),
    (34.3, 37.45, "Efendimiz Aleyhissalâtü Vesselâm sıkıntısından [rahatlamaya] başlıyor."),
    (37.47, 39.7, "Böyle bir hiffet, bir [hafiflik] yakalamaya başlıyor."),
    (39.76, 42.48, "Daha önce, Felak ve Nas suresinden önce Efendimiz Aleyhissalâtü Vesselâm’ın"),
    (42.485, 44.88, "korunmak için okumuş olduğu bazı [dualar] var."),
    (44.94, 47.17, "Ama Felak ve Nas suresi geldikten sonra"),
    (47.175, 50.29, "Efendimiz Aleyhissalâtü Vesselâm bir [beladan,] bir musibetten"),
    (50.3, 53.05, "veya bir büyüden, cinnî bir musallattan"),
    (53.055, 54.59, "[muhafaza] olmak istediğinde"),
    (54.6, 57.4, "[Felak ve Nas] suresini okuyor Efendimiz Aleyhissalâtü Vesselâm."),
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
    f.write("const SOZCUK = " + json.dumps([[k, a_, b_] for k, a_, b_ in KELIMELER], ensure_ascii=False) + ";\n")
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


# ses tasarımı: görüntüyle birlikte duyulan, anlatıcının çok altında kalan efektler (hepsi burada üretilir)
def nefesli(sure, f0, f1, tepe=0.55):                 # kamera süpürüşü: frekansı kayan yumuşak hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); par = np.zeros(n_); B = 6
    for i in range(B):
        v = i / (B - 1); f = f0 * (f1 / f0) ** v; sp = np.fft.rfft(rng.standard_normal(n_)); fr = np.fft.rfftfreq(n_, 1 / SR)
        sp *= np.exp(-0.5 * (np.log(np.maximum(fr, 1) / f) / 0.42) ** 2); x = np.fft.irfft(sp, n_); par += x / (np.abs(x).max() + 1e-9) * np.exp(-0.5 * ((u - v) / 0.2) ** 2)
    zr = np.where(u < tepe, (u / tepe) ** 2.2, ((1 - u) / (1 - tepe)) ** 1.8); x = par * zr
    return x / (np.abs(x).max() + 1e-9)


def derin():                                          # içe işleyen derin vuruş
    tt = np.arange(int(1.9 * SR)) / SR; f = 34 + 40 * np.exp(-9 * tt); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.012) * np.exp(-2.3 * tt)
    x += 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-4 * tt) * np.minimum(1, tt / 0.012); return x / np.abs(x).max()


def yankili(x, sure=1.6, oran=0.5):                   # geniş mekân yankısı
    ir = rng.standard_normal(int(sure * SR)) * np.exp(-4.2 / sure * np.arange(int(sure * SR)) / SR); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(len(ir))])
    z = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(ir, 2 * len(y)))[:len(y)]; z = y + oran * z; return z / (np.abs(z).max() + 1e-9)


def kalpAt():
    x = np.zeros(int(0.7 * SR))
    for t_, g_ in ((0.0, 1.0), (0.24, 0.7)):
        tt = np.arange(int(0.3 * SR)) / SR; y = np.sin(2 * np.pi * (58 - 60 * tt) * tt) * np.minimum(1, tt / 0.008) * np.exp(-15 * tt); s_ = int(t_ * SR); x[s_:s_ + len(y)] += g_ * y
    return x / np.abs(x).max()


def billur(notalar=(1046, 1568, 2093)):               # ışık, müjde: cam gibi çınlama
    tt = np.arange(int(2.0 * SR)) / SR; x = sum(np.sin(2 * np.pi * f_ * (tt - 0.07 * i)) * np.where(tt > 0.07 * i, np.exp(-3.4 * (tt - 0.07 * i)), 0) for i, f_ in enumerate(notalar)); return yankili(x * np.minimum(1, tt / 0.004), 1.4, 0.5)


def tikTak(n_=4, ara=0.5):
    x = np.zeros(int((n_ * ara + 0.2) * SR))
    for i in range(n_):
        y = gurultu(0.05, 120, 1800 if i % 2 else 2600, 7000) + 0.6 * ton(0.05, 1900 if i % 2 else 2500, bozulma=90, harmonik=(1,)); s_ = int(i * ara * SR); x[s_:s_ + len(y)] += y
    return x / np.abs(x).max()


def yukselis(sure=1.8):                               # gerilim: gittikçe dolan hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); x = nefesli(sure, 220, 2600, 0.93) * 0.7 + 0.5 * np.sin(2 * np.pi * np.cumsum(60 + 90 * u ** 2) / SR) * u ** 2.6 * np.clip((1 - u) / 0.05, 0, 1); return x / np.abs(x).max()


def sayfa():
    return nefesli(0.42, 1800, 5200, 0.35)


def kapiSes():
    return yankili(ton(0.4, lambda x: 120 - 50 * x, bozulma=13, harmonik=(1, 0.5, 0.3, 0.2)) + 0.25 * gurultu(0.4, 30, 300, 2400), 0.9, 0.4)


def titre():                                          # telefon titreşimi
    tt = np.arange(int(0.9 * SR)) / SR; return np.sign(np.sin(2 * np.pi * 152 * tt)) * 0.25 * ((tt % 0.45) < 0.27) + np.sin(2 * np.pi * 152 * tt) * 0.75 * ((tt % 0.45) < 0.27)


def damlaS():
    return yankili(ton(0.16, lambda x: 780 + 1500 * x / 0.16, bozulma=22, harmonik=(1, 0.15)), 1.1, 0.5)


def topla(x, sure):
    y = np.zeros(int(sure * SR)); y[:min(len(x), len(y))] = x[:len(y)]; return y


SESLER = {'vuus': (lambda: nefesli(0.85, 260, 1500), 0.050), 'in': (lambda: nefesli(1.1, 1500, 170, 0.45), 0.055), 'cik': (lambda: nefesli(1.1, 170, 1600, 0.6), 0.055), 'derin': (derin, 0.15), 'kalp': (kalpAt, 0.17), 'billur': (billur, 0.020), 'tik': (tikTak, 0.020),
          'yuksel': (yukselis, 0.055), 'sayfa': (sayfa, 0.030), 'kapi': (kapiSes, 0.075), 'titre': (titre, 0.022), 'damla': (damlaS, 0.028)}
for t0, ad, *g_ in SFX:
    if ad == 'ruzgar': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 90, 520, 0.030 * (g_[1] if len(g_) > 1 else 1), 0.21); continue
    if ad == 'ugultu': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 34, 110, 0.055 * (g_[1] if len(g_) > 1 else 1), 0.13); continue
    if ad == 'ates': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 60, 900, 0.030 * (g_[1] if len(g_) > 1 else 1), 1.3); continue
    f_, guc_ = SESLER[ad]; ekle(max(0, t0), f_(), guc_ * (g_[0] if g_ else 1))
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
