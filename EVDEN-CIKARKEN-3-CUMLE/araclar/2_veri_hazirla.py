#!/usr/bin/env python3
"""EVDEN ÇIKARKEN ÜÇ CÜMLE — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Evden çıkarken söylenecek üç cümle ve bu üç cümleye verilen üç cevap. Sabah evinden çıkan bir babanın yolunda, bahçede, caddede ve tepede anlatılır. Günümüzde geçer. Şeytan yüzsüz bir duman karaltısı olarak, manevi yardım yalnız ışık olarak gösterilir. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 64.6           # kaynak 67.9 sn; son söz 64.5'te biter, kalanı sessizdir
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 66.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'vuus', 0.4), (0.05, 'kapi', 0.5), (0.3, 'ruzgar', 3.0, 0.3), (1.9, 'vuus', 0.4), (3.3, 'vuus', 0.5), (4.6, 'billur', 0.35), (4.95, 'billur', 0.35), (5.3, 'billur', 0.4), (5.6, 'yuksel', 0.5), (7.0, 'billur', 0.5), (7.9, 'vuus', 0.4), (8.1, 'cik', 0.5), (9.9, 'tik', 0.4), (10.4, 'billur', 0.4), (11.1, 'vuus', 0.5), (11.4, 'cik', 0.5), (11.6, 'ruzgar', 3.6, 0.5), (13.7, 'vuus', 0.4), (15.0, 'vuus', 0.6), (15.25, 'cik', 0.5), (15.4, 'derin', 0.4), (18.9, 'yuksel', 0.7), (20.5, 'billur', 0.5), (21.8, 'vuus', 0.5), (22.3, 'billur', 0.5), (23.6, 'vuus', 0.4), (24.2, 'yuksel', 0.5), (25.8, 'billur', 0.5), (27.05, 'billur', 0.5), (28.15, 'billur', 0.6), (28.8, 'vuus', 0.4), (29.6, 'sayfa', 0.6), (31.0, 'sayfa', 0.5), (32.0, 'vuus', 0.6), (32.3, 'derin', 0.7), (33.2, 'vuus', 0.4), (34.0, 'vuus', 0.4), (34.3, 'ugultu', 2.4, 0.4), (36.2, 'billur', 0.4), (37.7, 'billur', 0.4), (39.1, 'billur', 0.5), (40.6, 'vuus', 0.6), (41.4, 'yuksel', 0.6), (42.2, 'kapi', 0.4), (43.2, 'billur', 0.5), (44.5, 'vuus', 0.4), (46.7, 'vuus', 0.5), (47.8, 'yuksel', 0.6), (48.9, 'vuus', 0.4), (51.2, 'billur', 0.35), (51.6, 'billur', 0.4), (51.95, 'billur', 0.45), (52.2, 'kapi', 0.5), (52.6, 'vuus', 0.4), (53.5, 'tik', 0.6), (53.9, 'vuus', 0.4), (54.8, 'billur', 0.4), (55.1, 'vuus', 0.5), (56.0, 'vuus', 0.4), (56.5, 'vuus', 0.4), (57.0, 'vuus', 0.4), (57.4, 'vuus', 0.4), (58.4, 'ates', 2.4, 0.3), (59.2, 'billur', 0.4), (60.8, 'vuus', 0.4), (62.6, 'cik', 0.5), (63.2, 'tik', 0.4), (64.4, 'vuus', 0.5)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Evden", 0.00, 0.28), ("çıkarken", 0.28, 0.76), ("bu", 0.76, 1.38), ("üç", 1.38, 1.62), ("cümleyi", 1.62, 2.14), ("söyle", 2.14, 2.38),
    ("ve", 2.38, 2.96), ("kaydet.", 2.96, 3.44), ("Çünkü", 3.58, 4.24), ("sen", 4.24, 4.58), ("üç", 4.58, 4.92), ("cümle", 4.92, 5.30),
    ("söylüyorsun", 5.30, 5.78), ("ve", 5.78, 6.30), ("sana", 6.30, 6.62), ("üç", 6.62, 6.96), ("cevap", 6.96, 7.42), ("veriliyor.", 7.42, 7.74),
    ("1.", 8.04, 8.80), ("Bismillâh.", 8.80, 9.68), ("Allah’ın", 9.92, 10.78), ("adıyla.", 10.78, 11.16), ("2.", 11.34, 12.12), ("Tevekkeltü", 12.12, 13.10),
    ("alallâh.", 13.10, 13.36), ("Allah’a", 13.84, 14.60), ("dayandım.", 14.60, 15.06), ("3.", 15.20, 16.14), ("Lâ", 16.14, 16.30), ("havle", 16.30, 16.94),
    ("ve", 16.94, 17.00), ("lâ", 17.00, 17.20), ("kuvvete", 17.16, 17.83), ("illâ", 17.83, 18.25), ("billâh.", 18.25, 18.93), ("Güç", 19.06, 19.37),
    ("de", 19.37, 19.59), ("kuvvet", 19.59, 20.13), ("de", 20.13, 20.36), ("yalnız", 20.46, 21.06), ("Allah’tan.", 21.06, 22.00), ("Peygamberimiz", 22.24, 22.81),
    ("(s.a.v.)", 22.81, 23.17), ("buyurdu:", 23.17, 23.54), ("Bunu", 23.68, 24.14), ("söyleyene", 24.14, 24.72), ("şöyle", 24.72, 25.12), ("denir:", 25.12, 25.68),
    ("“Hidayete", 25.78, 26.56), ("erdin,", 26.56, 26.92), ("sana", 27.04, 27.44), ("yetildi", 27.44, 28.12), ("ve", 28.12, 28.42), ("korundun.”", 28.42, 28.98),
    ("Ama", 28.98, 29.44), ("hadisin", 29.44, 29.90), ("asıl", 29.90, 30.34), ("sırrı", 30.34, 30.86), ("son", 30.86, 31.10), ("cümlesinde", 31.10, 31.70),
    ("saklı:", 31.70, 32.16), ("Şeytan", 32.24, 32.98), ("ondan", 32.98, 33.18), ("uzaklaşır.", 33.18, 34.10), ("Ve", 34.14, 34.50), ("bir", 34.50, 34.66),
    ("şeytan", 34.66, 35.12), ("diğerine", 35.12, 35.62), ("der", 35.62, 35.82), ("ki:", 35.82, 36.06), ("“Hidayete", 36.14, 36.90), ("erdirilmiş,", 36.90, 37.58),
    ("kendisine", 37.70, 38.38), ("yetilmiş,", 38.38, 38.94), ("korunmuş", 39.08, 39.62), ("birine", 39.62, 40.10), ("sen", 40.10, 40.44), ("ne", 40.44, 40.70),
    ("yapabilirsin?”", 40.70, 41.48), ("Yani", 41.54, 41.78), ("o", 41.78, 41.88), ("kapıdan", 41.88, 42.27), ("hiçbir", 42.27, 42.60), ("zaman", 42.60, 42.89),
    ("yalnız", 43.00, 43.53), ("çıkmıyorsun.", 43.53, 44.52), ("Allah", 44.68, 45.10), ("buyuruyor:", 45.10, 45.74), ("“Kim", 45.84, 46.14), ("Allah’a", 46.14, 46.82),
    ("tevekkül", 46.82, 47.28), ("ederse,", 47.28, 47.76), ("O", 47.76, 48.22), ("ona", 48.22, 48.44), ("yeter.”", 48.44, 49.08), ("Yarın", 49.08, 49.64),
    ("sabah,", 49.64, 50.02), ("kapıyı", 50.02, 50.44), ("açmadan", 50.44, 50.90), ("önce", 50.90, 51.18), ("bu", 51.18, 51.58), ("üç", 51.58, 51.80),
    ("cümleyi", 51.80, 52.26), ("söyle.", 52.26, 52.48), ("Bu", 52.72, 53.06), ("videoyu", 53.06, 53.44), ("kaydet,", 53.44, 53.86), ("çocuğuna", 54.02, 54.70),
    ("da", 54.70, 54.80), ("öğret.", 54.80, 55.10), ("Her", 55.26, 55.70), ("sabah", 55.70, 56.10), ("evden", 56.10, 56.44), ("çıkan", 56.44, 56.78),
    ("birine", 56.78, 57.08), ("gönder.", 57.08, 57.50), ("Bir", 57.50, 57.98), ("hayra", 57.98, 58.34), ("vesile", 58.34, 58.72), ("olan,", 58.72, 58.94),
    ("onu", 58.94, 59.48), ("yapan", 59.48, 59.86), ("kadar", 59.86, 60.08), ("sevap", 60.08, 60.60), ("alır.", 60.60, 60.84), ("Yarın", 60.90, 61.40),
    ("sabah", 61.40, 61.70), ("söyleyeceksen", 61.70, 62.56), ("yorumlara", 62.56, 63.16), ("Bismillâh", 63.16, 63.90), ("yaz.", 63.90, 64.18),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.34, "Evden çıkarken [bu üç cümleyi] söyle"),
    (2.36, 3.5, "ve kaydet."),
    (3.56, 5.72, "Çünkü sen [üç cümle] söylüyorsun"),
    (5.76, 7.96, "ve sana [üç cevap] veriliyor."),
    (8.0, 9.88, "1. [Bismillâh.]"),
    (9.9, 11.24, "Allah’ın adıyla."),
    (11.3, 13.76, "2. [Tevekkeltü alallâh.]"),
    (13.8, 15.12, "Allah’a dayandım."),
    (15.16, 17.14, "3. [Lâ havle ve lâ]"),
    (17.16, 19.04, "[kuvvete illâ billâh.]"),
    (19.06, 20.44, "Güç de kuvvet de"),
    (20.46, 22.1, "[yalnız Allah’tan.]"),
    (22.24, 23.62, "Peygamberimiz (s.a.v.) buyurdu:"),
    (23.66, 25.7, "Bunu söyleyene şöyle denir:"),
    (25.74, 27.0, "“[Hidayete erdin],"),
    (27.02, 28.08, "[sana yetildi]"),
    (28.1, 28.94, "ve [korundun.]”"),
    (28.96, 30.84, "Ama hadisin asıl sırrı"),
    (30.86, 32.14, "[son cümlesinde] saklı:"),
    (32.2, 34.08, "Şeytan ondan [uzaklaşır.]"),
    (34.12, 36.08, "Ve bir şeytan diğerine der ki:"),
    (36.12, 37.66, "“[Hidayete] erdirilmiş,"),
    (37.68, 39.04, "kendisine [yetilmiş],"),
    (39.06, 41.5, "[korunmuş] birine sen ne yapabilirsin?”"),
    (41.54, 42.98, "Yani o kapıdan hiçbir zaman"),
    (43.0, 44.62, "[yalnız çıkmıyorsun.]"),
    (44.66, 45.82, "Allah buyuruyor:"),
    (45.84, 47.74, "“Kim Allah’a [tevekkül ederse],"),
    (47.76, 49.02, "[O ona yeter.]”"),
    (49.06, 51.14, "Yarın sabah, kapıyı açmadan önce"),
    (51.16, 52.64, "[bu üç cümleyi] söyle."),
    (52.7, 54.0, "Bu videoyu [kaydet],"),
    (54.02, 55.22, "çocuğuna da [öğret.]"),
    (55.24, 57.46, "Her sabah evden çıkan birine [gönder.]"),
    (57.5, 58.92, "Bir hayra vesile olan,"),
    (58.94, 60.86, "onu yapan kadar [sevap alır.]"),
    (60.9, 62.52, "Yarın sabah söyleyeceksen"),
    (62.54, 64.5, "yorumlara [Bismillâh] yaz."),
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
