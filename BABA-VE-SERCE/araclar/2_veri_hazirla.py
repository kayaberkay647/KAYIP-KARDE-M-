#!/usr/bin/env python3
"""BABASI VE SERÇE: “BU NE?” — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Yaşlı baba, parkta gördüğü serçeyi oğluna dört kez sorar; oğlu sinirlenince cebinden 25 yıl öncesinin günlüğünü çıkarır: o gün aynı parkta küçük oğlu aynı soruyu yirmi üç kez sormuş, baba yirmi üçünü de gülerek cevaplamıştır. Şimdiki zaman sonbahar, geçmiş aynı parkın baharıdır. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 77.5           # kaynak 77.7 sn; son söz 77.4'te biter
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 79.1     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(5.5, 'cik', 0.22), (9.4, 'vuus', 0.16), (12.2, 'vuus', 0.16), (13.6, 'cik', 0.25), (18.2, 'ruzgar', 2.0, 0.22), (21.8, 'vuus', 0.18), (22.7, 'cik', 0.22), (26.9, 'billur', 0.3), (31.6, 'cik', 0.25), (35.4, 'billur', 0.25), (39.6, 'derin', 0.3), (50.0, 'ruzgar', 2.4, 0.3), (53.5, 'billur', 0.26), (64.4, 'cik', 0.25), (69.9, 'ruzgar', 2.2, 0.24), (72.7, 'billur', 0.28), (77.5, 'yuksel', 0.4)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Babası,", 0.00, 0.30), ("çalışan", 0.30, 0.82), ("oğlunu", 0.82, 1.14), ("ziyarete", 1.14, 1.66), ("geliyor", 1.66, 1.94), ("iş", 1.94, 2.14),
    ("yerinde.", 2.14, 2.54), ("Sonra", 2.60, 2.90), ("beraber", 2.90, 3.24), ("bir", 3.24, 3.48), ("parka", 3.48, 3.92), ("gidiyorlar,", 3.92, 4.44),
    ("oturuyorlar.", 4.50, 5.24), ("Baba", 5.36, 5.66), ("bir", 5.66, 5.82), ("serçe", 5.82, 6.26), ("kuşunu", 6.26, 6.66), ("görüyor.", 6.66, 7.14),
    ("Soruyor:", 7.20, 7.46), ("“Bu", 7.46, 7.62), ("ne?”", 7.62, 7.76), ("diyor.", 7.76, 7.96), ("Oğlu,", 8.14, 8.42), ("“Serçe", 8.42, 8.86),
    ("baba”", 8.86, 9.02), ("diyor.", 9.02, 9.30), ("Biraz", 9.44, 9.62), ("geçiyor,", 9.62, 10.08), ("yine", 10.08, 10.22), ("soruyor:", 10.22, 10.62),
    ("“Bu", 10.62, 10.76), ("ne?”", 10.76, 10.92), ("“Serçe", 11.04, 11.40), ("dedim", 11.40, 11.60), ("ya", 11.60, 11.80), ("baba.”", 11.80, 11.98),
    ("5", 12.20, 12.34), ("dakika", 12.34, 12.64), ("içinde", 12.64, 13.04), ("aynı", 13.04, 13.32), ("soruyu", 13.32, 13.68), ("adam", 13.68, 13.76),
    ("4", 13.76, 14.06), ("kez", 14.06, 14.36), ("soruyor.", 14.36, 14.70), ("Artık", 14.78, 15.10), ("oğlu", 15.10, 15.30), ("sinirlenmeye", 15.30, 15.84),
    ("başlıyor.", 15.84, 16.18), ("“Baba,", 16.22, 16.40), ("kaç", 16.40, 16.72), ("kez", 16.72, 17.00), ("söyleyeceğim?", 17.00, 17.50), ("Serçe!”", 17.50, 17.92),
    ("diyor.", 17.92, 18.08), ("Babası", 18.24, 18.66), ("sessizce", 18.66, 19.08), ("cebinden", 19.08, 19.38), ("eski", 19.38, 19.70), ("bir", 19.70, 19.86),
    ("defteri", 19.86, 20.26), ("çıkartıyor,", 20.26, 20.76), ("oğluna", 20.84, 21.26), ("uzatıyor.", 21.26, 21.64), ("Oğlu", 21.86, 22.28), ("bir", 22.28, 22.36),
    ("açıyor:", 22.36, 22.72), ("25", 22.78, 23.24), ("yıl", 23.24, 23.76), ("öncesine", 23.76, 24.36), ("ait", 24.36, 24.56), ("babasının", 24.56, 25.10),
    ("günlüğü.", 25.10, 25.66), ("Sayfada", 25.80, 26.30), ("şu", 26.30, 26.50), ("yazıyor:", 26.50, 26.84), ("“Bugün", 27.00, 27.36), ("parkta", 27.36, 27.98),
    ("oğlumla", 27.98, 28.42), ("oturduk.", 28.42, 28.98), ("Bir", 28.98, 29.28), ("serçe", 29.28, 29.68), ("gördüm.", 29.68, 30.04), ("‘Bu", 30.08, 30.22),
    ("ne", 30.22, 30.40), ("baba?’", 30.40, 30.64), ("diye", 30.64, 31.00), ("sordu.", 31.00, 31.46), ("23", 31.62, 32.18), ("kez", 32.18, 32.82),
    ("sordu.", 32.82, 33.12), ("23", 33.24, 33.70), ("kez", 33.70, 34.20), ("gülerek", 34.20, 34.76), ("cevapladım.", 34.76, 35.34), ("O", 35.44, 35.56),
    ("küçük", 35.56, 35.84), ("sesi", 35.84, 36.10), ("duymak", 36.10, 36.54), ("için", 36.54, 36.72), ("24", 36.72, 37.18), ("kez", 37.18, 37.70),
    ("daha", 37.70, 37.90), ("sorsaydı", 37.90, 38.46), ("yine", 38.46, 38.64), ("cevaplardım”", 38.64, 39.42), ("diyor.", 39.42, 39.60), ("Ne", 39.68, 39.80),
    ("diyor", 39.80, 39.94), ("Rabbimiz?", 39.94, 40.36), ("“Onlardan", 40.52, 40.84), ("biri", 40.84, 41.16), ("veya", 41.16, 41.44), ("ikisi", 41.44, 41.94),
    ("senin", 41.94, 42.38), ("yanında", 42.38, 42.86), ("yaşlanırsa", 42.86, 43.52), ("sakın", 43.52, 44.10), ("onlara", 44.10, 44.62), ("‘öf’", 44.62, 45.02),
    ("bile", 45.02, 45.44), ("deme.”", 45.44, 45.86), ("Dikkat", 46.02, 46.32), ("ettiniz", 46.32, 46.58), ("mi?", 46.58, 46.74), ("Allah", 46.80, 47.00),
    ("hani", 47.00, 47.24), ("“Bağırma”", 47.24, 47.84), ("demiyor.", 47.84, 48.34), ("“Kırma,", 48.42, 48.80), ("incitme”", 48.80, 49.48), ("demiyor.", 49.48, 49.96),
    ("En", 50.06, 50.18), ("küçük", 50.18, 50.66), ("bir", 50.66, 50.96), ("iç", 50.96, 51.26), ("çekiş.", 51.26, 51.80), ("Tek", 51.86, 52.06),
    ("bir", 52.06, 52.36), ("nefes", 52.36, 52.98), ("bak:", 52.98, 53.10), ("öf.", 53.10, 53.44), ("Tek", 53.56, 53.80), ("bir", 53.80, 54.08),
    ("nefes.", 54.08, 54.54), ("Allah", 54.54, 54.74), ("bunu", 54.74, 55.10), ("bile", 55.10, 55.36), ("yasaklıyor.", 55.36, 55.96), ("Tabii", 56.14, 56.38),
    ("bir", 56.38, 56.48), ("gencin,", 56.48, 56.92), ("işte", 56.92, 57.22), ("17-18", 57.22, 57.84), ("yaşında", 57.84, 58.40), ("birisinin", 58.40, 58.88),
    ("bunu", 58.88, 59.20), ("anlaması,", 59.20, 59.88), ("babasının,", 59.88, 60.28), ("annesinin", 60.28, 60.68), ("kıymetini", 60.68, 61.22), ("anlaması", 61.22, 61.66),
    ("çok", 61.66, 61.82), ("kolay", 61.82, 62.18), ("bir", 62.18, 62.30), ("şey", 62.30, 62.50), ("değil.", 62.50, 62.82), ("Ne", 63.00, 63.14),
    ("kadar", 63.14, 63.46), ("anlatırsan", 63.46, 64.04), ("anlat,", 64.04, 64.38), ("al", 64.42, 64.62), ("bu", 64.62, 64.88), ("videoyu", 64.88, 65.24),
    ("gönder.", 65.24, 65.76), ("Yani", 65.90, 66.10), ("bir", 66.10, 66.30), ("şekilde", 66.30, 66.68), ("o", 66.68, 66.82), ("gençlik", 66.82, 67.40),
    ("heyecanıyla", 67.40, 68.20), ("bunlar", 68.20, 68.52), ("çok", 68.52, 68.76), ("idrak", 68.76, 69.16), ("edilmeyebiliyor.", 69.16, 69.90), ("Peki", 69.98, 70.16),
    ("ne", 70.16, 70.34), ("zaman", 70.34, 70.60), ("anlıyor", 70.60, 70.90), ("insan", 70.90, 71.08), ("annesini,", 71.08, 71.72), ("babasını", 71.76, 72.20),
    ("diyorsanız?", 72.20, 72.72), ("İnsan", 72.80, 73.40), ("baba", 73.40, 73.74), ("olunca", 73.74, 74.32), ("anlıyor", 74.32, 74.70), ("babasını.", 74.70, 75.24),
    ("Anne", 75.28, 75.54), ("olunca", 75.54, 76.20), ("anlıyor", 76.20, 76.70), ("annesini.", 76.70, 77.38),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.54, "Babası, çalışan oğlunu ziyarete geliyor [iş yerinde.]"),
    (2.58, 5.2, "Sonra beraber bir [parka] gidiyorlar, oturuyorlar."),
    (5.34, 7.1, "Baba bir [serçe kuşunu] görüyor."),
    (7.18, 8.1, "Soruyor: “[Bu ne?”] diyor."),
    (8.12, 9.38, "Oğlu, “[Serçe] baba” diyor."),
    (9.42, 11.0, "Biraz geçiyor, yine soruyor: “[Bu ne?”]"),
    (11.02, 12.15, "“[Serçe] dedim ya baba.”"),
    (12.18, 14.72, "5 dakika içinde aynı soruyu adam [4 kez] soruyor."),
    (14.76, 16.18, "Artık oğlu [sinirlenmeye] başlıyor."),
    (16.2, 18.2, "“Baba, [kaç kez] söyleyeceğim? Serçe!” diyor."),
    (18.22, 20.8, "Babası sessizce cebinden [eski bir defteri] çıkartıyor,"),
    (20.82, 21.8, "oğluna [uzatıyor.]"),
    (21.84, 25.75, "Oğlu bir açıyor: [25 yıl öncesine] ait babasının günlüğü."),
    (25.78, 26.96, "Sayfada [şu] yazıyor:"),
    (26.98, 28.94, "“Bugün parkta [oğlumla] oturduk."),
    (28.96, 30.04, "Bir [serçe] gördüm."),
    (30.06, 31.58, "‘[Bu ne baba?’] diye sordu."),
    (31.6, 33.2, "[23 kez] sordu."),
    (33.22, 35.4, "23 kez [gülerek] cevapladım."),
    (35.42, 36.68, "O [küçük sesi] duymak için"),
    (36.7, 39.64, "24 kez daha sorsaydı [yine cevaplardım”] diyor."),
    (39.66, 40.5, "Ne diyor [Rabbimiz?]"),
    (40.52, 43.48, "“Onlardan biri veya ikisi senin yanında [yaşlanırsa]"),
    (43.5, 46.0, "sakın onlara [‘öf’ bile] deme.”"),
    (46.02, 46.78, "Dikkat ettiniz mi?"),
    (46.8, 48.4, "Allah hani “[Bağırma”] demiyor."),
    (48.42, 50.0, "“[Kırma, incitme”] demiyor."),
    (50.04, 51.84, "En küçük bir [iç çekiş.]"),
    (51.86, 53.54, "Tek bir nefes bak: [öf.]"),
    (53.56, 56.1, "Tek bir nefes. Allah [bunu bile] yasaklıyor."),
    (56.12, 59.86, "Tabii bir gencin, işte 17-18 yaşında birisinin [bunu anlaması,]"),
    (59.88, 62.96, "babasının, annesinin [kıymetini anlaması] çok kolay bir şey değil."),
    (62.98, 64.4, "Ne kadar anlatırsan [anlat,]"),
    (64.42, 65.86, "al bu videoyu [gönder.]"),
    (65.88, 69.9, "Yani bir şekilde o [gençlik heyecanıyla] bunlar çok idrak edilmeyebiliyor."),
    (69.96, 72.76, "Peki ne zaman anlıyor insan [annesini, babasını] diyorsanız?"),
    (72.78, 75.24, "İnsan [baba olunca] anlıyor babasını."),
    (75.26, 77.4, "[Anne olunca] anlıyor annesini."),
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
