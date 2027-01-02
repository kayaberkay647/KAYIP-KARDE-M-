#!/usr/bin/env python3
"""ZİHİN AÇIKLIĞI DUASI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Zihin açıklığı, hafıza ve ilim için okunan dua; duanın asıl maksadının Allah'ın rızası olduğu hatırlatması. Kaynaktaki konuşmacı ve isim yazısı kullanılmadı; bütün çizimler özgündür.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 63.95           # kaynak 67,2 sn; sözler 63,9 sn’de bitiyor
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 65.6     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.8, 'billur', 0.1), (2.2, 'cik', 0.06), (2.8, 'cik', 0.06), (3.4, 'cik', 0.06), (9.2, 'yuksel', 0.07), (13.4, 'billur', 0.07), (14.4, 'billur', 0.07), (16.9, 'derin', 0.08), (19.6, 'billur', 0.1), (22.6, 'tik', 0.12), (22.9, 'kapi', 0.12), (35.9, 'tik', 0.08), (37.8, 'tik', 0.08), (45.5, 'yuksel', 0.07), (51.5, 'billur', 0.1), (54.9, 'kalp', 0.1), (57.6, 'vuus', 0.07), (59.5, 'billur', 0.1), (62.9, 'yuksel', 0.08)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Zihin", 0.00, 0.46), ("açıklığı", 0.46, 1.14), ("isteyen,", 1.14, 1.70), ("hafızasının", 1.78, 2.56), ("kuvvetlenmesini", 2.56, 3.76), ("isteyen,", 3.76, 4.36),
    ("ilimle", 4.46, 4.84), ("meşgul", 4.84, 5.40), ("olan,", 5.40, 5.64), ("hayırlı", 5.76, 6.24), ("ilimlere", 6.24, 6.78), ("talip", 6.78, 7.40),
    ("olan", 7.40, 7.62), ("kardeşlerim", 7.62, 8.54), ("bu", 8.54, 8.68), ("duayı", 8.68, 9.06), ("mutlaka", 9.06, 9.56), ("ezberlesinler.", 9.56, 10.54),
    ("Ben", 10.62, 10.74), ("çocukken", 10.74, 11.32), ("annem", 11.32, 11.80), ("bunu", 11.80, 11.88), ("bana", 11.88, 12.08), ("ezberletmişti.", 12.08, 13.00),
    ("Yıllardır", 13.06, 13.66), ("bu", 13.66, 13.82), ("duanın", 13.82, 14.16), ("bereketini", 14.16, 14.86), ("hayatımda", 14.86, 15.44), ("bilfiil", 15.44, 15.86),
    ("yaşıyorum.", 15.86, 16.26), ("İçinde", 16.42, 16.74), ("Kur'an'da", 16.74, 17.40), ("geçen", 17.40, 17.66), ("Hz.", 17.66, 17.84), ("Musa'nın", 17.90, 18.48),
    ("duası", 18.48, 18.96), ("var,", 18.96, 19.22), ("içinde", 19.40, 19.68), ("Allah'ın", 19.68, 20.16), ("Esmâ-ül", 20.16, 20.60), ("Hüsnâ'sı", 20.60, 21.10),
    ("var.", 21.10, 21.26), ("Bereket", 21.48, 21.86), ("kapılarını", 21.86, 22.42), ("açan", 22.42, 22.74), ("bir", 22.74, 22.88), ("anahtar", 22.88, 23.50),
    ("gibi", 23.50, 23.60), ("âdeta", 23.60, 24.04), ("bu", 24.04, 24.24), ("dua.", 24.24, 24.48), ("Ama", 24.48, 24.78), ("unutmayın,", 24.78, 25.64),
    ("dua", 25.64, 26.02), ("Allah'ın", 26.02, 26.90), ("hoşnutluğunu", 26.90, 27.62), ("kazanmak,", 27.62, 28.14), ("rızasını", 28.18, 28.66), ("kazanmak", 28.66, 29.20),
    ("için", 29.20, 29.38), ("yapılan", 29.38, 29.76), ("bir", 29.76, 29.92), ("ibadettir.", 29.92, 30.78), ("Dünyevî", 30.92, 31.26), ("neticeler", 31.26, 31.84),
    ("sadece", 31.84, 32.26), ("teşvik", 32.26, 32.86), ("edici", 32.86, 33.18), ("veya", 33.18, 33.46), ("tercih", 33.46, 33.96), ("ettirici", 33.96, 34.30),
    ("olabilir.", 34.30, 34.58), ("Nasıl", 34.94, 35.08), ("zayıflamak", 35.08, 35.76), ("için", 35.76, 35.90), ("oruç", 35.90, 36.14), ("tutmuyoruz,", 36.14, 36.76),
    ("spor", 36.80, 37.04), ("yapmak", 37.04, 37.48), ("için", 37.48, 37.64), ("namaz", 37.64, 38.00), ("kılmıyoruz;", 38.00, 38.50), ("duada", 38.80, 39.16),
    ("da", 39.16, 39.30), ("esas", 39.30, 39.56), ("mesele,", 39.56, 40.20), ("bunlar", 40.20, 40.52), ("bahane,", 40.52, 41.02), ("“yâ", 41.02, 41.10),
    ("Rabbi,", 41.10, 41.32), ("ben", 41.32, 41.54), ("Senin'le", 41.54, 42.12), ("konuşmaya", 42.12, 42.70), ("geldim”", 42.70, 43.06), ("demektir,", 43.06, 43.58),
    ("“Sana", 43.60, 43.86), ("muhtacım”", 43.86, 44.66), ("demektir.", 44.66, 45.28), ("Dua", 45.34, 45.54), ("bir", 45.54, 45.72), ("ibadettir.", 45.72, 46.38),
    ("Bu", 46.40, 46.56), ("notu", 46.56, 46.86), ("düşerek,", 46.86, 47.20), ("sizinle", 47.20, 47.80), ("bu", 47.80, 48.12), ("zihin", 48.12, 48.52),
    ("açıklığı", 48.52, 48.92), ("için,", 48.92, 49.10), ("hafıza", 49.18, 49.62), ("için,", 49.62, 49.76), ("ilim", 49.84, 50.10), ("için", 50.10, 50.20),
    ("olan", 50.20, 50.40), ("duayı", 50.40, 50.80), ("paylaşayım.", 50.80, 51.36), ("Allahümme", 51.36, 51.94), ("Rabbi", 51.94, 52.10), ("zidnî", 52.10, 52.54),
    ("ilmen", 52.54, 52.90), ("ve", 52.90, 53.04), ("fehmen", 53.04, 53.44), ("ve", 53.44, 53.58), ("elhıknî", 53.58, 54.02), ("bi's-sâlihîn.", 54.02, 54.64),
    ("Allahümme", 54.74, 55.26), ("Rabbişrah", 55.26, 55.80), ("lî", 55.80, 55.92), ("sadrî", 55.92, 56.30), ("ve", 56.30, 56.52), ("yessir", 56.52, 56.85),
    ("lî", 56.85, 56.96), ("emrî", 56.96, 57.14), ("vahlul", 57.14, 57.52), ("ukdeten", 57.52, 57.95), ("min", 57.95, 58.14), ("lisânî", 58.14, 58.50),
    ("yefkahû", 58.50, 58.84), ("kavlî.", 58.84, 59.28), ("Yâ", 59.30, 59.40), ("Hâfız,", 59.40, 59.94), ("yâ", 59.94, 60.06), ("Nâsır,", 60.06, 60.56),
    ("yâ", 60.56, 60.66), ("Rakîb,", 60.66, 61.10), ("yâ", 61.10, 61.16), ("Allah.", 61.16, 61.44), ("Rabbi", 61.52, 61.78), ("yessir", 61.78, 62.22),
    ("velâ", 62.22, 62.38), ("tuassir,", 62.38, 62.90), ("Rabbi", 62.90, 63.14), ("temmim", 63.14, 63.47), ("bi'l-hayr.", 63.47, 63.86),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.74, "[Zihin açıklığı] isteyen,"),
    (1.76, 4.42, "[hafızasının] kuvvetlenmesini isteyen,"),
    (4.44, 5.7, "[ilimle] meşgul olan,"),
    (5.74, 8.53, "[hayırlı ilimlere] talip olan kardeşlerim"),
    (8.54, 10.58, "bu duayı mutlaka [ezberlesinler.]"),
    (10.6, 13.03, "Ben çocukken [annem] bunu bana ezberletmişti."),
    (13.04, 16.34, "Yıllardır bu duanın [bereketini] hayatımda bilfiil yaşıyorum."),
    (16.4, 19.32, "İçinde Kur'an'da geçen [Hz. Musa'nın duası] var,"),
    (19.36, 21.38, "içinde Allah'ın [Esmâ-ül Hüsnâ'sı] var."),
    (21.44, 24.47, "Bereket kapılarını açan bir [anahtar] gibi âdeta bu dua."),
    (24.48, 28.16, "Ama unutmayın, dua Allah'ın [hoşnutluğunu] kazanmak,"),
    (28.17, 30.86, "[rızasını] kazanmak için yapılan bir ibadettir."),
    (30.9, 34.7, "Dünyevî neticeler sadece [teşvik edici] veya tercih ettirici olabilir."),
    (34.9, 36.78, "Nasıl [zayıflamak] için oruç tutmuyoruz,"),
    (36.79, 38.6, "[spor yapmak] için namaz kılmıyoruz;"),
    (38.76, 40.19, "duada da [esas mesele,]"),
    (40.2, 43.59, "bunlar bahane, “yâ Rabbi, ben Senin'le [konuşmaya geldim”] demektir,"),
    (43.6, 45.3, "“Sana [muhtacım”] demektir."),
    (45.33, 46.39, "Dua bir [ibadettir.]"),
    (46.4, 49.13, "Bu notu düşerek, sizinle bu [zihin açıklığı] için,"),
    (49.15, 51.35, "[hafıza] için, [ilim] için olan duayı paylaşayım."),
    (51.36, 53.43, "Allahümme Rabbi [zidnî ilmen] ve fehmen"),
    (53.44, 54.68, "ve elhıknî [bi's-sâlihîn.]"),
    (54.72, 56.29, "Allahümme [Rabbişrah lî sadrî]"),
    (56.3, 57.13, "ve [yessir lî emrî]"),
    (57.14, 58.49, "[vahlul ukdeten] min lisânî"),
    (58.5, 59.28, "[yefkahû kavlî.]"),
    (59.3, 61.48, "Yâ [Hâfız,] yâ [Nâsır,] yâ [Rakîb,] yâ [Allah.]"),
    (61.5, 62.89, "Rabbi [yessir] velâ tuassir,"),
    (62.9, 63.95, "Rabbi [temmim bi'l-hayr.]"),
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
