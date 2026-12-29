#!/usr/bin/env python3
"""KALPTEKİ DOLMAYAN YER — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kalpteki bölümler ve yalnız Allah ile dolan yer üzerine bir sohbetin animasyonu. Kalbin haritası sevdiklerimizle dolar; ortadaki boşluk ancak nurla kapanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 129.1           # kaynak 132.2 sn, sondaki program logosu kesildi
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 130.75     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.6, 'billur', 0.12), (4.1, 'cik', 0.14), (8.0, 'cik', 0.14), (9.9, 'cik', 0.14), (11.9, 'cik', 0.14), (13.2, 'cik', 0.14), (17.2, 'derin', 0.12), (19.0, 'yuksel', 0.12), (21.0, 'ruzgar', 2.0, 0.08), (24.6, 'tik', 0.16), (29.9, 'billur', 0.14), (38.4, 'derin', 0.1), (47.0, 'billur', 0.12), (49.4, 'tik', 0.12), (63.2, 'yuksel', 0.16), (69.6, 'billur', 0.14), (72.0, 'billur', 0.12), (77.6, 'yuksel', 0.12), (88.6, 'billur', 0.14), (94.8, 'sayfa', 0.2), (97.0, 'vuus', 0.12), (103.2, 'billur', 0.12), (107.4, 'ruzgar', 1.4, 0.06), (116.0, 'billur', 0.12), (120.8, 'billur', 0.12), (127.8, 'yuksel', 0.12)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Allah", 0.00, 0.28), ("insanın", 0.28, 1.20), ("kalbine", 1.20, 1.58), ("rezervler", 1.58, 2.12), ("ayırmış", 2.12, 2.74), ("bak.", 2.74, 2.94),
    ("Demiş", 3.10, 3.46), ("ki", 3.46, 3.58), ("“Burası", 3.58, 3.92), ("anne", 3.92, 4.14), ("babanın", 4.14, 4.52), ("için.", 4.52, 4.74),
    ("Buraya", 4.84, 5.22), ("koy", 5.22, 5.58), ("onları.", 5.58, 5.90), ("Kalbin", 6.10, 6.62), ("değeri", 6.62, 6.90), ("var.", 6.90, 7.06),
    ("Bu", 7.30, 7.86), ("çocukların", 7.86, 8.44), ("için.", 8.44, 8.70), ("Burası", 9.00, 9.60), ("eşin", 9.60, 10.34), ("için,", 10.34, 10.50),
    ("sevdiğin", 10.60, 11.08), ("için.", 11.08, 11.30), ("Burası", 11.44, 11.80), ("işin", 11.80, 12.22), ("için.", 12.22, 12.46), ("Burası", 12.64, 12.98),
    ("hobilerin", 12.98, 13.60), ("için,", 13.60, 13.76), ("her", 13.80, 13.92), ("şey", 13.92, 14.12), ("için", 14.12, 14.26), ("bir", 14.26, 14.42),
    ("yer", 14.42, 14.58), ("var.”", 14.58, 14.74), ("Hepsini", 14.92, 15.18), ("doldurabilirsin.", 15.18, 16.12), ("Fakat", 16.34, 16.82), ("bir", 16.82, 17.08),
    ("yer", 17.08, 17.34), ("var,", 17.34, 17.48), ("onu", 17.48, 17.60), ("kendine", 17.60, 18.08), ("ayırmış.", 18.08, 18.48), ("“Ben", 18.76, 19.28),
    ("olmadan", 19.28, 19.62), ("burası", 19.62, 19.96), ("dolmaz”", 19.96, 20.38), ("diyor.", 20.38, 20.64), ("Şimdi", 20.80, 21.14), ("orayı", 21.14, 21.58),
    ("dolduramadığınız", 21.58, 22.46), ("sürece", 22.46, 22.78), ("mutlu", 22.78, 23.14), ("olamıyorsunuz.", 23.14, 23.90), ("“Çok", 24.02, 24.56), ("param", 24.56, 24.92),
    ("var", 24.92, 25.10), ("ama", 25.10, 25.26), ("bir", 25.26, 25.62), ("şey", 25.62, 26.04), ("eksik.”", 26.04, 26.52), ("“Çok", 26.52, 27.48),
    ("istiyordum", 27.48, 28.32), ("başarı,", 28.32, 28.72), ("bir", 28.72, 28.86), ("başarı,", 28.86, 29.20), ("bir", 29.20, 29.40), ("şeyi…", 29.40, 29.80),
    ("Onu", 29.80, 30.08), ("elde", 30.08, 30.46), ("ettim.", 30.46, 30.80), ("Ya", 30.80, 31.20), ("gene", 31.20, 31.50), ("de…", 31.50, 31.66),
    ("ama", 31.66, 31.86), ("çok", 31.86, 32.08), ("mutlu", 32.08, 32.66), ("değilim”", 32.66, 33.06), ("diyenler", 33.06, 33.78), ("var", 33.78, 33.96),
    ("ya,", 33.96, 34.20), ("orayı", 34.20, 35.16), ("dolduramadıklarında…", 35.16, 36.18), ("Oraya", 36.18, 37.24), ("ne", 37.24, 37.40), ("koyarsan", 37.40, 37.92),
    ("koy,", 37.92, 38.14), ("Allah’ı", 38.14, 39.14), ("oraya", 39.14, 39.40), ("koymadığın", 39.92, 40.44), ("sürece", 40.44, 40.74), ("orası", 40.74, 41.02),
    ("dolmuyor.", 41.02, 41.54), ("O", 41.54, 41.94), ("boşluğu", 41.94, 42.36), ("doldurmak…", 42.36, 42.88), ("Nasıl", 42.88, 43.52), ("yapacağım", 43.52, 44.04),
    ("ya,", 44.04, 44.26), ("nasıl", 44.26, 44.58), ("olacağının", 44.58, 45.22), ("cevabı", 45.22, 45.72), ("bir", 45.72, 45.82), ("insan.", 45.82, 46.14),
    ("Karşınıza", 46.14, 46.92), ("bir", 46.92, 47.08), ("insan", 47.08, 47.36), ("çıkar.", 47.36, 47.68), ("Böyle", 47.68, 48.38), ("bir", 48.38, 48.66),
    ("derde", 48.66, 49.04), ("düştüğünüz", 49.04, 49.60), ("zaman", 49.60, 49.80), ("Allah", 49.80, 50.12), ("size", 50.12, 50.40), ("birini", 50.40, 50.76),
    ("çıkarır", 50.76, 51.22), ("zaten.", 51.22, 51.44), ("Bir", 51.44, 51.90), ("arkadaş", 51.90, 52.28), ("olur,", 52.28, 52.64), ("bir", 52.64, 52.98),
    ("eş", 52.98, 53.20), ("olur,", 53.20, 53.54), ("ne", 53.54, 54.46), ("bileyim,", 54.46, 54.82), ("bir", 54.82, 54.92), ("akraba", 54.92, 55.34),
    ("olur,", 55.34, 55.66), ("bir", 55.76, 56.00), ("âlim,", 56.00, 56.46), ("bir", 56.46, 56.56), ("insana", 56.56, 56.90), ("denk", 56.90, 57.10),
    ("gelebilirsiniz;", 57.10, 57.82), ("hiç", 57.86, 58.88), ("âlim", 58.88, 59.46), ("değildir,", 59.46, 59.88), ("cahildir", 59.88, 60.44), ("falan", 60.44, 60.62),
    ("ama", 60.62, 60.88), ("öyle", 60.88, 61.18), ("bir", 61.18, 61.38), ("laf", 61.38, 61.54), ("söyler", 61.54, 61.92), ("ki", 61.92, 62.02),
    ("size,", 62.02, 62.24), ("birden", 62.54, 63.08), ("bütün", 63.08, 63.26), ("ışıklarınızı", 63.26, 63.94), ("yakabilir.", 63.94, 64.36), ("Bir", 64.36, 65.02),
    ("insana", 65.02, 65.46), ("gerek,", 65.46, 66.02), ("ihtiyaç", 66.02, 66.76), ("var", 66.76, 66.88), ("burada.", 66.88, 67.10), ("İşte", 67.10, 67.36),
    ("ben", 67.36, 67.50), ("öyle", 67.50, 67.70), ("bir", 67.70, 67.88), ("insana", 67.88, 68.22), ("denk", 68.22, 69.08), ("geldim,", 69.08, 69.56),
    ("Allah", 69.56, 69.84), ("denk", 69.84, 70.20), ("getirdi.", 70.20, 70.68), ("Sonra", 70.68, 71.18), ("bakışınız", 71.18, 72.64), ("değişiyor.", 72.64, 73.30),
    ("O", 73.30, 73.66), ("Allah’ı", 73.66, 74.24), ("koymaya", 74.24, 74.70), ("çalıştığınız", 74.70, 75.32), ("yer", 75.32, 75.50), ("var", 75.50, 75.66),
    ("ya,", 75.66, 75.90), ("orayı", 75.90, 76.64), ("biraz", 76.64, 76.90), ("biraz", 76.90, 77.18), ("doldurmaya", 77.18, 77.74), ("başladığınızı", 77.74, 78.36),
    ("hissederseniz", 78.36, 79.10), ("eğer,", 79.10, 79.34), ("dertleriniz", 79.34, 79.98), ("değişiyor", 79.98, 80.44), ("ilk", 80.44, 80.60), ("önce", 80.60, 80.84),
    ("zaten.", 80.96, 82.00), ("O", 82.00, 82.64), ("yola", 82.64, 83.00), ("girdiğinizde", 83.00, 83.86), ("“Bir", 83.86, 84.14), ("yol", 84.14, 84.42),
    ("buldum”", 84.42, 84.90), ("diyorsanız", 84.90, 86.40), ("eğer,", 86.40, 86.82), ("ilk", 86.86, 88.14), ("belirtisi,", 88.14, 88.66), ("dertleriniz", 88.66, 89.36),
    ("değişir.", 89.36, 89.88), ("Eskiden", 90.82, 91.42), ("çok", 91.42, 91.66), ("dert", 91.66, 92.06), ("edip", 92.06, 92.32), ("“keşke,", 92.36, 93.12),
    ("keşke”,", 93.12, 93.52), ("“şu", 93.54, 93.88), ("da", 93.88, 94.08), ("bu", 94.08, 94.18), ("da”", 94.18, 94.32), ("dediğin", 94.32, 94.60),
    ("şeylerin", 94.60, 94.90), ("hepsi", 94.90, 95.16), ("hikâye", 95.16, 95.54), ("oluyor.", 95.54, 95.68), ("Başka", 96.30, 96.90), ("bir", 96.90, 96.96),
    ("şeyin", 96.96, 97.26), ("peşine", 97.26, 97.54), ("düşüyorsunuz.", 97.54, 98.38), ("O", 98.42, 98.90), ("hiç", 98.90, 99.08), ("bitmiyor.", 99.08, 99.54),
    ("Ne", 99.68, 100.28), ("kadar", 100.28, 100.52), ("bulsanız", 100.52, 101.08), ("arkasını", 101.08, 101.48), ("istiyorsunuz.", 101.48, 102.26), ("Ne", 102.60, 102.90),
    ("kadar", 102.90, 103.12), ("bulsanız", 103.12, 103.70), ("dahası", 103.70, 104.02), ("var.", 104.02, 104.22), ("Ne", 104.68, 105.28), ("zamana", 105.28, 105.62),
    ("kadar?", 105.62, 105.92), ("Ölene", 105.98, 106.30), ("kadar.", 106.30, 106.56), ("Ancak", 106.76, 107.30), ("öldüğünüzde", 107.30, 107.82), ("bitiyor", 107.82, 108.08),
    ("o", 108.08, 108.18), ("film.", 108.18, 108.32), ("Fakat", 109.10, 110.12), ("bunu", 110.12, 111.14), ("ararken,", 111.14, 111.64), ("benim", 111.72, 112.92),
    ("için", 112.92, 113.14), ("söylemiyorum,", 113.14, 113.68), ("olan", 113.68, 113.92), ("insanlar", 113.92, 114.28), ("için", 114.28, 114.56), ("söylüyorum,", 114.56, 115.10),
    ("bunu", 115.12, 115.76), ("ararken", 115.76, 116.22), ("öyle", 116.22, 116.48), ("hâle", 116.48, 116.94), ("gelenler", 116.94, 117.42), ("var", 117.42, 117.60),
    ("ki", 117.60, 117.82), ("hem", 117.86, 118.92), ("kendine", 118.92, 119.44), ("hem", 119.44, 120.00), ("çevresine", 120.00, 120.64), ("hem", 120.64, 121.26),
    ("bütün", 121.26, 121.56), ("insanlığa", 121.56, 122.28), ("müthiş", 122.31, 123.44), ("faydaları", 123.44, 123.90), ("olan,", 123.90, 124.14), ("müthiş", 124.14, 125.30),
    ("hizmetleri", 125.30, 125.84), ("olan", 125.84, 126.00), ("insanlar;", 126.00, 126.34), ("böyle", 126.36, 127.00), ("bir", 127.00, 127.20), ("model", 127.20, 127.44),
    ("çıkarıyor", 127.44, 127.92), ("bu", 127.92, 128.06), ("arayış", 128.06, 128.40), ("ortaya.", 128.40, 128.78),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.95, "Allah insanın kalbine [rezervler] ayırmış bak."),
    (3.08, 4.75, "Demiş ki “Burası [anne babanın] için."),
    (4.82, 7.07, "Buraya koy onları. Kalbin değeri var."),
    (7.28, 8.72, "Bu [çocukların] için."),
    (8.98, 11.32, "Burası [eşin] için, sevdiğin için."),
    (11.42, 12.47, "Burası [işin] için."),
    (12.62, 14.75, "Burası [hobilerin] için, her şey için bir yer var.”"),
    (14.9, 16.13, "Hepsini doldurabilirsin."),
    (16.32, 18.5, "Fakat bir yer var, onu [kendine] ayırmış."),
    (18.74, 20.65, "“[Ben] olmadan burası dolmaz” diyor."),
    (20.78, 23.92, "Şimdi orayı dolduramadığınız sürece [mutlu] olamıyorsunuz."),
    (24.0, 26.5, "“Çok param var ama bir şey [eksik.]”"),
    (26.515, 29.8, "“Çok istiyordum başarı, bir [başarı,] bir şeyi…"),
    (29.8, 31.65, "Onu elde ettim. Ya gene de…"),
    (31.655, 34.2, "ama çok [mutlu] değilim” diyenler var ya,"),
    (34.2, 36.18, "orayı [dolduramadıklarında…]"),
    (36.18, 38.14, "Oraya ne koyarsan koy,"),
    (38.14, 41.54, "[Allah’ı] oraya koymadığın sürece orası dolmuyor."),
    (41.54, 42.88, "O [boşluğu] doldurmak…"),
    (42.88, 46.14, "Nasıl yapacağım ya, nasıl olacağının cevabı [bir insan.]"),
    (46.14, 47.68, "Karşınıza bir insan çıkar."),
    (47.68, 51.44, "Böyle bir derde düştüğünüz zaman Allah size [birini] çıkarır zaten."),
    (51.44, 53.54, "Bir [arkadaş] olur, bir [eş] olur,"),
    (53.54, 55.76, "ne bileyim, bir [akraba] olur,"),
    (55.76, 57.85, "bir [âlim,] bir insana denk gelebilirsiniz;"),
    (57.86, 60.62, "hiç âlim değildir, cahildir falan"),
    (60.62, 62.5, "ama öyle [bir laf] söyler ki size,"),
    (62.54, 64.36, "birden bütün [ışıklarınızı] yakabilir."),
    (64.36, 67.1, "Bir insana gerek, [ihtiyaç] var burada."),
    (67.1, 70.68, "İşte ben öyle bir insana denk geldim, [Allah denk getirdi.]"),
    (70.68, 73.3, "Sonra [bakışınız] değişiyor."),
    (73.3, 75.9, "O Allah’ı koymaya çalıştığınız yer var ya,"),
    (75.9, 79.3, "orayı [biraz biraz] doldurmaya başladığınızı hissederseniz eğer,"),
    (79.34, 81.98, "[dertleriniz] değişiyor ilk önce zaten."),
    (82.0, 86.85, "O yola girdiğinizde “[Bir yol buldum]” diyorsanız eğer,"),
    (86.86, 89.95, "ilk belirtisi, dertleriniz [değişir.]"),
    (90.8, 93.53, "Eskiden çok dert edip “keşke, [keşke]”,"),
    (93.54, 95.75, "“şu da bu da” dediğin şeylerin hepsi [hikâye] oluyor."),
    (96.28, 98.4, "Başka bir şeyin [peşine] düşüyorsunuz."),
    (98.41, 99.6, "O hiç [bitmiyor.]"),
    (99.66, 102.3, "Ne kadar bulsanız [arkasını] istiyorsunuz."),
    (102.58, 104.3, "Ne kadar bulsanız [dahası] var."),
    (104.66, 106.62, "Ne zamana kadar? [Ölene kadar.]"),
    (106.74, 108.4, "Ancak öldüğünüzde bitiyor o film."),
    (109.08, 111.7, "Fakat bunu [ararken,]"),
    (111.72, 115.1, "benim için söylemiyorum, olan insanlar için söylüyorum,"),
    (115.12, 117.85, "bunu ararken [öyle hâle gelenler] var ki"),
    (117.86, 122.3, "hem [kendine] hem [çevresine] hem bütün [insanlığa]"),
    (122.31, 126.35, "müthiş faydaları olan, müthiş [hizmetleri] olan insanlar;"),
    (126.36, 129.0, "böyle bir model çıkarıyor bu [arayış] ortaya."),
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
