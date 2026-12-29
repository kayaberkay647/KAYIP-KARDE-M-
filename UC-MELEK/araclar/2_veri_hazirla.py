#!/usr/bin/env python3
"""HASTA OLDUĞUNDA ÜÇ MELEK GELİR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir kul hasta olduğunda üç melek gelir: biri ağzının tadını, biri takatini, biri günahlarını alır. Şifa bulunca tadı ve gücü geri verilir ama günahları verilmez. Melekler çizilmedi, yalnız ışıkla anlatıldı. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 62.35           # kaynak 62.6 sn
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 64.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.3, 'vuus', 0.12), (1.8, 'billur', 0.18), (2.2, 'billur', 0.16), (2.6, 'billur', 0.16), (5.5, 'yuksel', 0.14), (8.3, 'tik', 0.14), (12.9, 'derin', 0.12), (15.1, 'in', 0.14), (20.4, 'yuksel', 0.14), (23.2, 'billur', 0.2), (27.2, 'billur', 0.2), (31.0, 'yuksel', 0.18), (35.9, 'cik', 0.1), (37.0, 'ruzgar', 1.6, 0.12), (39.1, 'derin', 0.1), (46.4, 'billur', 0.24), (50.0, 'kalp', 0.14), (54.0, 'ruzgar', 1.2, 0.12), (55.3, 'tik', 0.2), (55.7, 'tik', 0.18), (56.1, 'tik', 0.18), (59.2, 'damla', 0.2), (60.4, 'damla', 0.2), (61.6, 'billur', 0.2)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.06), ("kul", 0.06, 0.38), ("hasta", 0.38, 0.72), ("olduğu", 0.72, 1.10), ("zaman", 1.10, 1.52), ("üç", 1.52, 1.82),
    ("melek", 1.82, 2.36), ("ona", 2.36, 2.50), ("yaklaşırmış.", 2.50, 3.30), ("Birinci", 3.42, 3.78), ("melek", 3.78, 4.14), ("gelir,", 4.14, 4.42),
    ("o", 4.44, 4.78), ("kulun", 4.78, 5.24), ("ağzının", 5.24, 5.78), ("tadını", 5.78, 6.28), ("alır.", 6.28, 6.60), ("Hani", 6.68, 6.86),
    ("hastayken", 6.86, 7.46), ("ağzımızda", 7.46, 8.14), ("bir", 8.14, 8.26), ("tat", 8.26, 8.44), ("olmaz", 8.44, 8.84), ("ya,", 8.84, 9.08),
    ("tat", 9.08, 9.27), ("alamayız", 9.27, 9.78), ("hiçbir", 9.78, 9.92), ("şeyden.", 9.92, 10.30), ("Bunun", 10.34, 10.48), ("sebebi", 10.48, 10.96),
    ("bu.", 10.96, 11.10), ("İkinci", 11.18, 11.50), ("melek", 11.50, 11.86), ("gelir,", 11.86, 12.16), ("o", 12.18, 12.46), ("kulun", 12.46, 12.88),
    ("takatini", 12.88, 13.58), ("alır.", 13.58, 13.92), ("Kolunu", 14.00, 14.52), ("kaldıracak", 14.52, 15.08), ("hâlin", 15.08, 15.56), ("olmaz,", 15.56, 15.82),
    ("halsizleşirsin,", 15.92, 16.80), ("güçten", 16.86, 17.20), ("düşersin", 17.20, 17.70), ("ya,", 17.70, 17.78), ("sebebi", 17.83, 18.26), ("budur.", 18.26, 18.50),
    ("Üçüncü", 18.66, 18.96), ("melek", 18.96, 19.30), ("gelir,", 19.30, 19.62), ("o", 19.64, 19.90), ("kulun", 19.90, 20.32), ("günahlarını", 20.32, 21.08),
    ("alır", 21.08, 21.44), ("diyor.", 21.44, 21.62), ("Ne", 21.82, 22.02), ("zaman", 22.02, 22.32), ("ki", 22.32, 22.52), ("bu", 22.52, 22.70),
    ("kul", 22.70, 23.06), ("şifaya", 23.06, 23.58), ("kavuşur,", 23.58, 24.14), ("sıhhatine", 24.20, 24.60), ("kavuşur,", 24.60, 25.12), ("o", 25.12, 25.24),
    ("zaman", 25.24, 25.50), ("birinci", 25.50, 26.12), ("melek", 26.12, 26.50), ("ağzının", 26.50, 27.00), ("tadını", 27.00, 27.42), ("geri", 27.42, 27.78),
    ("o", 27.78, 28.06), ("kula", 28.06, 28.32), ("iade", 28.32, 28.66), ("eder.", 28.66, 28.96), ("İkinci", 28.96, 29.46), ("melek", 29.46, 29.78),
    ("gelir,", 29.78, 30.08), ("takatini,", 30.20, 30.88), ("gücünü", 30.96, 31.30), ("o", 31.30, 31.38), ("kula", 31.38, 31.70), ("iade", 31.70, 32.12),
    ("eder.", 32.12, 32.42), ("Fakat", 32.43, 32.82), ("üçüncü", 32.82, 33.26), ("melek", 33.26, 33.70), ("günahları", 33.71, 34.28), ("o", 34.28, 34.38),
    ("kula", 34.38, 34.76), ("geri", 34.76, 34.96), ("iade", 34.96, 35.54), ("etmekte", 35.54, 36.08), ("tereddüt", 36.08, 36.56), ("eder", 36.56, 36.70),
    ("ve", 36.72, 36.92), ("Cenâb-ı", 36.92, 37.34), ("Hakk’a", 37.34, 37.62), ("arz", 37.62, 37.88), ("eder.", 37.88, 38.02), ("Cenâb-ı", 38.20, 38.58),
    ("Hak", 38.58, 38.66), ("da", 38.66, 38.80), ("der", 38.80, 39.02), ("ki:", 39.02, 39.26), ("“Kulumun", 39.30, 39.68), ("günahlarını", 39.68, 40.40),
    ("bir", 40.40, 40.76), ("kere", 40.76, 41.20), ("ondan", 41.20, 41.40), ("aldıktan", 41.40, 42.28), ("sonra", 42.28, 42.56), ("ona", 42.58, 42.86),
    ("geri", 42.86, 43.18), ("yüklemek", 43.18, 43.80), ("benim", 43.80, 44.16), ("şanıma", 44.16, 44.80), ("yakışmaz.", 44.80, 45.38), ("O", 45.40, 45.52),
    ("kulumun", 45.52, 45.98), ("günahlarını", 45.98, 46.42), ("affediyorum.”", 46.42, 47.02), ("İşte", 47.12, 47.30), ("hastayken", 47.30, 48.06), ("eğer", 48.06, 48.50),
    ("isyan", 48.50, 48.86), ("etmez", 48.86, 49.22), ("de", 49.22, 49.38), ("güzelce", 49.40, 49.90), ("sabredersek", 49.90, 50.68), ("hastalık", 50.69, 51.50),
    ("günahlarımıza", 51.50, 52.22), ("kefaret", 52.22, 52.86), ("oluyor.", 52.86, 53.04), ("Ermiş", 53.26, 53.54), ("ağacın", 53.54, 53.94), ("silkelendiğinde", 53.94, 54.78),
    ("meyvelerini", 54.78, 55.46), ("dökmesi", 55.47, 55.90), ("gibi", 55.90, 56.20), ("günahlarımız", 56.20, 56.82), ("dökülüyor.", 56.82, 57.32), ("O", 57.35, 57.48),
    ("yüzden", 57.48, 57.64), ("ne", 57.64, 57.86), ("diyor", 57.86, 58.04), ("üstad?", 58.04, 58.48), ("“Hastalık", 58.54, 59.10), ("sabun", 59.10, 59.52),
    ("gibidir.", 59.52, 59.96), ("Günahların", 59.96, 60.52), ("kirlerini", 60.52, 61.24), ("yıkar,", 61.24, 61.76), ("temizler.”", 61.76, 62.24),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.52, "Bir kul [hasta] olduğu zaman"),
    (1.52, 3.32, "[üç melek] ona yaklaşırmış."),
    (3.4, 4.44, "[Birinci melek] gelir,"),
    (4.44, 6.62, "o kulun ağzının [tadını alır.]"),
    (6.66, 9.07, "Hani hastayken ağzımızda bir [tat olmaz] ya,"),
    (9.08, 10.31, "[tat alamayız] hiçbir şeyden."),
    (10.33, 11.12, "Bunun [sebebi bu.]"),
    (11.16, 12.17, "[İkinci melek] gelir,"),
    (12.18, 13.94, "o kulun [takatini alır.]"),
    (13.96, 15.86, "[Kolunu kaldıracak] hâlin olmaz,"),
    (15.9, 17.76, "[halsizleşirsin,] güçten düşersin ya,"),
    (17.83, 18.54, "sebebi [budur.]"),
    (18.62, 19.63, "[Üçüncü melek] gelir,"),
    (19.64, 21.66, "o kulun [günahlarını] alır diyor."),
    (21.78, 24.16, "Ne zaman ki bu kul [şifaya] kavuşur,"),
    (24.17, 25.11, "[sıhhatine] kavuşur,"),
    (25.12, 28.95, "o zaman birinci melek ağzının [tadını geri] o kula iade eder."),
    (28.96, 30.1, "[İkinci melek] gelir,"),
    (30.15, 32.42, "takatini, [gücünü] o kula iade eder."),
    (32.43, 33.7, "Fakat [üçüncü melek]"),
    (33.71, 36.71, "günahları o kula geri iade etmekte [tereddüt] eder"),
    (36.72, 38.06, "ve [Cenâb-ı Hakk’a] arz eder."),
    (38.16, 39.28, "Cenâb-ı Hak da [der ki:]"),
    (39.3, 42.57, "“Kulumun günahlarını [bir kere] ondan aldıktan sonra"),
    (42.58, 45.34, "ona geri yüklemek benim [şanıma yakışmaz.]"),
    (45.4, 47.06, "O kulumun günahlarını [affediyorum.”]"),
    (47.1, 49.39, "İşte hastayken eğer [isyan etmez] de"),
    (49.4, 50.68, "güzelce [sabredersek]"),
    (50.69, 53.1, "hastalık günahlarımıza [kefaret] oluyor."),
    (53.2, 55.46, "Ermiş ağacın silkelendiğinde [meyvelerini]"),
    (55.47, 57.28, "dökmesi gibi [günahlarımız dökülüyor.]"),
    (57.35, 58.5, "O yüzden ne diyor [üstad?]"),
    (58.52, 59.95, "“Hastalık [sabun] gibidir."),
    (59.96, 62.3, "Günahların kirlerini [yıkar, temizler.”]"),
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
