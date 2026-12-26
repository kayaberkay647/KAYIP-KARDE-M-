#!/usr/bin/env python3
"""ERTELENEN NAMAZ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Akşam ezanı okunur, genç namazı erteleyip koltuğa uzanır ve uyur. Rüyasında kendini mahşer alanında bulur; tam uçurumdan düşerken onu ışıktan bir genç yakalar: kılmış olduğu namazları. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 55.0           # anlatım süresi
KAPANIS, HAVA, LEVHA = 5.6, "bahce", 70.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'ruzgar', 2.4, 0.6), (0.1, 'billur', 0.6), (1.4, 'vuus', 0.9), (2.35, 'in', 0.5), (3.6, 'vuus', 0.4), (4.9, 'tik', 0.6), (5.1, 'tik', 0.6), (5.3, 'tik', 0.6), (5.5, 'tik', 0.6), (5.7, 'derin', 0.9), (5.95, 'vuus', 1.0), (6.2, 'ugultu', 26.4, 0.8), (6.4, 'yuksel', 0.6), (9.4, 'billur', 0.8), (10.8, 'vuus', 0.7), (11.1, 'derin', 0.8), (12.9, 'billur', 0.6), (13.4, 'in', 0.6), (14.75, 'derin', 1.0), (15.4, 'kalp', 0.8), (17.4, 'billur', 0.6), (18.8, 'sayfa', 0.8), (20.0, 'billur', 0.6), (21.2, 'vuus', 0.9), (22.2, 'vuus', 0.5), (24.1, 'kalp', 1.0), (24.8, 'kalp', 1.0), (25.5, 'kalp', 1.0), (26.2, 'kalp', 1.0), (24.0, 'ates', 9.0, 0.8), (26.9, 'derin', 1.0), (27.6, 'vuus', 1.0), (28.85, 'yuksel', 1.0), (29.25, 'billur', 1.0), (30.0, 'vuus', 0.8), (31.4, 'in', 0.8), (34.6, 'yuksel', 0.6), (35.0, 'billur', 0.8), (38.4, 'vuus', 0.4), (40.9, 'vuus', 0.6), (41.4, 'tik', 0.7), (41.8, 'tik', 0.7), (42.2, 'tik', 0.7), (42.6, 'tik', 0.7), (43.0, 'tik', 0.8), (43.4, 'tik', 0.8), (43.8, 'tik', 0.9), (44.3, 'derin', 0.6), (45.0, 'billur', 0.6), (46.0, 'vuus', 0.8), (46.3, 'in', 0.7), (47.9, 'vuus', 0.9), (48.6, 'yuksel', 0.5), (50.9, 'billur', 0.7), (53.1, 'billur', 0.8), (53.6, 'kalp', 0.6), (54.4, 'yuksel', 0.8), (56.0, 'billur', 0.9)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.10), ("genç,", 0.10, 0.54), ("akşam", 0.56, 0.88), ("ezanı", 0.88, 1.22), ("okunmuş,", 1.22, 1.60), ("namazı", 1.76, 2.10),
    ("kılmak", 2.10, 2.40), ("yerine", 2.40, 2.74), ("koltuğa", 2.74, 3.20), ("uzanmış.", 3.20, 3.64), ("“Nasıl", 3.76, 3.96), ("olsa", 3.96, 4.30),
    ("namazı", 4.30, 4.68), ("kılarız”", 4.68, 5.06), ("diyor", 5.06, 5.26), ("ve", 5.26, 5.48), ("uyuyor.", 5.48, 5.84), ("O", 6.08, 6.22),
    ("anda", 6.22, 6.44), ("bir", 6.44, 6.60), ("de", 6.60, 6.76), ("bakıyor", 6.76, 7.08), ("ki", 7.08, 7.34), ("kendisini", 7.20, 7.71),
    ("mahşer", 7.71, 8.07), ("alanında", 8.07, 8.53), ("görüyor.", 8.53, 8.99), ("Cennetlikler", 9.44, 10.06), ("cennete", 10.06, 10.46), ("gidiyor,", 10.46, 10.84),
    ("cehennemlikler", 11.00, 11.86), ("cehenneme.", 11.86, 12.36), ("Ona", 12.50, 12.72), ("sıra", 12.72, 13.04), ("geldiği", 13.04, 13.42), ("zaman", 13.42, 13.62),
    ("ise", 13.62, 13.84), ("melekler", 13.84, 14.38), ("diyor:", 14.38, 14.58), ("“Bunu", 14.70, 14.92), ("cehenneme", 14.92, 15.46), ("götürün.”", 15.46, 15.90),
    ("O", 15.98, 16.12), ("anda", 16.12, 16.34), ("diyor", 16.34, 16.56), ("ki:", 16.56, 16.82), ("“Ya", 16.92, 17.12), ("Rabbi,", 17.12, 17.36),
    ("ben", 17.36, 17.62), ("namaz", 17.62, 18.06), ("kılıyordum,", 18.06, 18.52), ("Kur’an", 18.72, 19.06), ("okuyordum,", 19.06, 19.56), ("İslam’a", 19.76, 20.26),
    ("uygun", 20.26, 20.54), ("yaşıyordum.”", 20.54, 21.10), ("Melekler", 21.26, 21.78), ("onu", 21.78, 21.94), ("cehenneme", 21.94, 22.54), ("doğru", 22.54, 22.74),
    ("sürüklemeye", 22.74, 23.36), ("başlıyorlar.", 23.36, 23.86), ("Korku", 24.20, 24.54), ("içerisinde", 24.54, 25.04), ("cehenneme", 25.04, 25.56), ("gideceğini", 25.56, 26.04),
    ("düşünürken,", 26.04, 26.64), ("tam", 26.74, 27.10), ("onu", 27.10, 27.20), ("böyle", 27.20, 27.44), ("cehennem", 27.44, 27.98), ("ateşine", 27.98, 28.32),
    ("atarlarken,", 28.32, 28.92), ("bir", 28.92, 29.24), ("genç", 29.24, 29.62), ("gelip", 29.62, 29.86), ("onu", 29.86, 29.98), ("yakalıyor", 29.98, 30.46),
    ("ve", 30.46, 30.68), ("kaldırıyor.", 30.68, 31.22), ("Düşmesini", 31.44, 31.92), ("engelliyor.", 31.92, 32.50), ("Diyor", 32.64, 32.92), ("ki:", 32.92, 33.08),
    ("“Sen", 33.08, 33.26), ("kimsin?”", 33.26, 33.74), ("O", 33.84, 34.02), ("diyor", 34.02, 34.26), ("ki:", 34.26, 34.54), ("“Ben", 34.54, 34.72),
    ("senin", 34.72, 34.98), ("kılmış", 34.98, 35.38), ("olduğun", 35.38, 35.84), ("namazlarım.”", 35.84, 36.40), ("“Ben", 36.48, 36.68), ("tam", 36.68, 36.92),
    ("cehenneme", 36.92, 37.44), ("düşüyordum,", 37.44, 37.96), ("sen", 37.96, 38.20), ("yeni", 38.20, 38.46), ("geldin.", 38.46, 38.90), ("Neredeydin?”", 39.16, 39.64),
    ("diyor.", 39.64, 39.86), ("O", 40.08, 40.30), ("da", 40.30, 40.36), ("diyor", 40.36, 40.56), ("ki:", 40.56, 40.84), ("“Sen", 40.84, 41.08),
    ("dünyada", 41.08, 41.60), ("beni", 41.60, 41.80), ("hep", 41.80, 42.08), ("erteliyordun,", 42.08, 42.90), ("en", 42.92, 43.12), ("son", 43.12, 43.34),
    ("vakte", 43.34, 43.70), ("bırakıyordun.", 43.70, 44.42), ("Ben", 44.42, 44.66), ("de", 44.66, 44.76), ("en", 44.76, 44.94), ("son", 44.94, 45.18),
    ("vakitte", 45.18, 45.52), ("geldim.”", 45.52, 45.96), ("O", 46.08, 46.26), ("yüzden", 46.26, 46.50), ("namazları", 46.50, 47.12), ("vaktinde", 47.12, 47.54),
    ("kılmak,", 47.54, 48.00), ("cemaatle", 48.10, 48.52), ("kılmak", 48.52, 48.92), ("en", 48.92, 49.12), ("iyi", 49.12, 49.30), ("yapabileceğimiz", 49.30, 50.16),
    ("bir", 50.16, 50.24), ("şey.", 50.24, 50.50), ("Allah’ım,", 50.66, 51.18), ("sen", 51.18, 51.32), ("bizleri", 51.32, 51.72), ("cehennemden", 51.72, 52.28),
    ("koru", 52.28, 52.62), ("ya", 52.62, 52.68), ("Rabbim.", 52.68, 53.04), ("Yoruma", 53.10, 53.54), ("amin", 53.54, 53.96), ("yaz", 53.96, 54.08),
    ("ve", 54.08, 54.30), ("beğen.", 54.30, 54.70),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.6, "Bir genç, [akşam ezanı] okunmuş,"),
    (1.76, 3.64, "namazı kılmak yerine [koltuğa uzanmış.]"),
    (3.76, 5.84, "“Nasıl olsa [namazı kılarız”] diyor ve uyuyor."),
    (6.08, 7.2, "O anda bir de bakıyor ki"),
    (7.2, 9.1, "kendisini [mahşer alanında] görüyor."),
    (9.44, 10.84, "[Cennetlikler] cennete gidiyor,"),
    (11.0, 12.36, "[cehennemlikler] cehenneme."),
    (12.5, 14.58, "Ona sıra geldiği zaman ise [melekler] diyor:"),
    (14.7, 15.9, "“Bunu [cehenneme] götürün.”"),
    (15.98, 16.82, "O anda diyor ki:"),
    (16.92, 18.52, "“Ya Rabbi, ben [namaz] kılıyordum,"),
    (18.72, 19.56, "[Kur’an] okuyordum,"),
    (19.76, 21.1, "[İslam’a uygun] yaşıyordum.”"),
    (21.26, 23.86, "Melekler onu cehenneme doğru [sürüklemeye] başlıyorlar."),
    (24.2, 26.64, "[Korku içerisinde] cehenneme gideceğini düşünürken,"),
    (26.74, 28.9, "tam onu böyle [cehennem ateşine] atarlarken,"),
    (28.92, 31.22, "[bir genç] gelip onu yakalıyor ve kaldırıyor."),
    (31.44, 32.5, "Düşmesini [engelliyor.]"),
    (32.64, 33.74, "Diyor ki: “[Sen kimsin?”]"),
    (33.84, 36.4, "O diyor ki: “Ben senin [kılmış olduğun namazlarım.”]"),
    (36.48, 38.9, "“Ben tam cehenneme düşüyordum, sen [yeni geldin.]"),
    (39.16, 39.86, "[Neredeydin?”] diyor."),
    (40.08, 42.9, "O da diyor ki: “Sen dünyada beni [hep erteliyordun,]"),
    (42.92, 44.42, "[en son vakte] bırakıyordun."),
    (44.42, 45.96, "Ben de [en son vakitte] geldim.”"),
    (46.08, 48.0, "O yüzden namazları [vaktinde] kılmak,"),
    (48.1, 50.5, "[cemaatle] kılmak en iyi yapabileceğimiz bir şey."),
    (50.66, 53.04, "Allah’ım, sen bizleri [cehennemden koru] ya Rabbim."),
    (53.1, 54.7, "Yoruma [amin] yaz ve beğen."),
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
