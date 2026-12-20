#!/usr/bin/env python3
"""YEŞİL PERİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Arkadaşlarıyla 'yeşil peri' denen çok sert içkiyi deneyen adam, peri yerine gece boyunca odasına dalıp ranzanın arasından lastik fırlatan bir lastik adamla savaştığını anlatır; sabah uyanınca 'Bir daha içirmeyin' der. Tek erkek anlatıcı; anlatıcının ve arkadaşının ağzı yalnız kendi sözlerinde oynar. Lastik adam reklamdaki karaktere benzemez: siyah lastiklerden kendi tasarımımız. Argo sözler bıplanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 121.8           # video 121.93 sn; son söz 121.6'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Absent", 0.00, 0.66), ("yeşil", 0.66, 0.94), ("peri", 0.94, 1.18), ("gelecek", 1.18, 1.38), ("yüzde 89", 1.38, 2.24), ("mıydı", 2.24, 2.62),
    ("yüzde 92", 2.62, 3.00), ("miydi", 3.00, 3.30), ("ne", 3.30, 3.40), ("bi", 3.40, 3.48), ("alkolü", 3.48, 3.86), ("varmış", 3.86, 4.10),
    ("Dedi", 4.10, 4.30), ("bunu", 4.30, 4.44), ("alıp", 4.44, 4.74), ("içelim", 4.74, 5.02), ("ben", 5.02, 5.16), ("de", 5.16, 5.28),
    ("biraz", 5.28, 5.46), ("baktım", 5.46, 5.86), ("işte", 5.86, 6.06), ("şeyde", 6.06, 6.30), ("internette", 6.30, 6.74), ("yazıyordu", 6.74, 7.14),
    ("Çek", 7.14, 7.38), ("Cumhuriyeti'nde", 7.38, 7.90), ("mi", 7.90, 8.00), ("ne", 8.00, 8.12), ("birisi", 8.12, 8.38), ("içmiş", 8.38, 8.60),
    ("Kulaklarını", 8.60, 9.28), ("kesmiş", 9.28, 9.64), ("sokakta", 9.64, 10.00), ("falan", 10.00, 10.24), ("koşmuş", 10.24, 10.60), ("dedim", 10.60, 10.78),
    ("ki", 10.78, 10.90), ("oğlum", 10.90, 11.04), ("bak", 11.04, 11.20), ("bu", 11.20, 11.30), ("içilmez", 11.30, 11.72), ("Bunlar", 11.72, 12.28),
    ("işte", 12.28, 12.46), ("neyse", 12.46, 12.72), ("o", 12.72, 12.86), ("zamanın", 12.86, 13.18), ("parasıyla", 13.18, 13.56), ("400", 13.56, 13.94),
    ("milyona", 13.94, 14.42), ("falan", 14.42, 14.58), ("aldık", 14.58, 14.98), ("çok", 14.98, 15.18), ("büyük", 15.18, 15.50), ("para", 15.50, 15.76),
    ("yani", 15.76, 16.04), ("Bu", 16.04, 16.60), ("işte", 16.60, 16.82), ("şey", 16.82, 17.04), ("şartlarda", 17.04, 17.54), ("da", 17.54, 17.68),
    ("yok", 17.68, 17.86), ("evde", 17.86, 18.24), ("bildiğin", 18.24, 18.58), ("su", 18.58, 18.68), ("bardağında", 18.68, 19.10), ("***", 19.10, 19.34),
    ("şeyin", 19.62, 19.90), ("üstünde", 19.90, 20.26), ("yemek", 20.26, 20.62), ("kaşığının", 20.62, 21.08), ("üstüne", 21.08, 21.32), ("şeker", 21.32, 21.72),
    ("koyuyor", 21.72, 22.04), ("Döküyor", 22.04, 22.52), ("yakıyor", 22.52, 22.96), ("makıyor", 22.96, 23.30), ("yeşil", 23.30, 23.70), ("alev", 23.70, 23.94),
    ("çıkıyor", 23.94, 24.26), ("Attım", 24.26, 24.62), ("bir", 24.62, 24.74), ("tane", 24.74, 24.96), ("zaten", 24.96, 25.50), ("içki", 25.50, 25.90),
    ("belli", 25.90, 26.12), ("ediyor", 26.12, 26.44), ("kendini", 26.44, 26.86), ("böyle", 26.86, 27.00), ("buradan", 27.00, 27.22), ("aşağı", 27.22, 27.60),
    ("giderken", 27.60, 28.00), ("Yaptılar", 28.00, 28.46), ("bir", 28.46, 28.62), ("tane", 28.62, 28.80), ("daha", 28.80, 28.98), ("içtim", 28.98, 29.28),
    ("ben", 29.28, 29.38), ("dedim", 29.38, 29.58), ("ki", 29.58, 29.72), ("bunu", 29.72, 29.84), ("içmeyeceğim", 29.84, 30.24), ("ama", 30.24, 30.42),
    ("öyle", 30.42, 30.68), ("bir", 30.68, 30.86), ("anlattılar", 30.86, 31.32), ("ki", 31.32, 31.52), ("Bunu", 31.52, 31.82), ("içince", 31.82, 32.24),
    ("diyor", 32.24, 32.44), ("yeşil", 32.44, 32.90), ("peri", 32.90, 33.20), ("geliyor", 33.20, 33.42), ("diyor", 33.42, 33.62), ("odaya", 33.62, 33.94),
    ("diyor", 33.94, 34.08), ("yeşil", 34.08, 34.44), ("periyle", 34.44, 34.80), ("diyor", 34.80, 34.94), ("sabaha", 34.94, 35.26), ("kadar", 35.26, 35.46),
    ("sevişiyorsun", 35.46, 35.96), ("diyor", 35.96, 36.20), ("İşte", 36.20, 36.70), ("takılıyorsun", 36.70, 37.20), ("diyor", 37.20, 37.44), ("yeşil", 37.44, 37.76),
    ("perilere", 37.76, 38.18), ("Ben", 38.18, 38.78), ("ikinciyi", 38.78, 39.36), ("attım", 39.36, 39.70), ("an", 39.70, 39.78), ("bir", 39.78, 39.94),
    ("daha", 39.94, 40.10), ("dedim", 40.10, 40.36), ("ki", 40.36, 40.54), ("ben", 40.54, 40.64), ("dedim", 40.64, 40.82), ("bunu", 40.82, 40.98),
    ("dedim", 40.98, 41.16), ("içmem", 41.16, 41.50), ("Bu", 41.50, 41.86), ("dedim", 41.86, 42.04), ("kötü", 42.04, 42.22), ("edecek", 42.22, 42.60),
    ("adam", 42.60, 42.78), ("Böyle", 42.78, 43.94), ("odanın", 43.94, 44.74), ("kapısından", 44.74, 45.22), ("giriyorsun", 45.22, 45.58), ("hemen", 45.58, 45.76),
    ("sol", 45.76, 46.00), ("tarafta", 46.00, 46.32), ("çift", 46.32, 46.60), ("katlı", 46.60, 46.90), ("ranza", 46.90, 47.22), ("var", 47.22, 47.36),
    ("Direkt", 47.36, 48.06), ("ranzanın", 48.06, 48.42), ("alt", 48.42, 48.58), ("katına", 48.58, 48.88), ("uzandım", 48.88, 49.34), ("bekliyorum", 49.34, 50.04),
    ("Lan", 50.04, 50.38), ("neyse", 50.38, 50.68), ("ben", 50.68, 50.84), ("böyle", 50.84, 51.06), ("Allah'ım", 51.06, 51.68), ("bayılmış", 51.68, 52.04),
    ("mıyım", 52.04, 52.48), ("halüsinasyon", 52.48, 53.64), ("mu", 53.64, 53.72), ("görmüşüm", 53.72, 54.24), ("ne", 54.24, 54.48), ("olmuşum", 54.48, 55.00),
    ("Kanka", 55.00, 55.40), ("o", 55.40, 55.52), ("kapı", 55.52, 55.84), ("böyle", 55.84, 55.98), ("birden", 55.98, 56.38), ("bir", 56.38, 56.50),
    ("açıldı", 56.50, 56.96), ("Ranzanın", 56.96, 57.60), ("karşısında", 57.60, 57.98), ("Hiç", 58.00, 58.72), ("ses", 58.72, 59.00), ("yok", 59.00, 59.24),
    ("ama", 59.24, 59.42), ("odada", 59.42, 59.68), ("Bir", 59.68, 59.92), ("vurdular", 59.92, 60.38), ("bekliyorum", 60.38, 60.80), ("şimdi", 60.80, 61.02),
    ("ama", 61.02, 61.20), ("yeşil", 61.20, 61.52), ("peri", 61.52, 61.76), ("gelecek", 61.76, 61.92), ("diye", 61.92, 62.28), ("Şu", 63.58, 64.30),
    ("reklamlarda", 64.30, 65.02), ("görmüşsünüzdür", 65.02, 65.76), ("önceden", 65.76, 66.16), ("şu", 66.16, 66.28), ("bir", 66.82, 66.90), ("lastik", 66.90, 67.26),
    ("adamı", 67.26, 67.54), ("var", 67.54, 67.64), ("böyle", 67.64, 67.82), ("beyaz", 67.82, 68.24), ("boğum", 68.24, 68.50), ("boğum", 68.50, 68.74),
    ("Kanka", 68.74, 69.10), ("içeriye", 69.10, 69.56), ("bir", 69.56, 69.72), ("girdi", 69.72, 70.34), ("***", 70.34, 70.78), ("Lastikleri", 72.00, 72.58),
    ("böyle", 72.58, 72.74), ("kollarına", 72.74, 73.30), ("dolamış", 73.30, 73.86), ("Senin", 73.86, 74.26), ("***", 74.26, 74.66), ("ben", 75.02, 75.20),
    ("Ranzada", 75.20, 75.60), ("böyle", 75.60, 75.72), ("iki", 75.72, 75.90), ("katlı", 75.90, 76.22), ("arası", 76.22, 76.48), ("var", 76.48, 76.68),
    ("Ranzanın", 76.68, 77.38), ("arasından", 77.38, 77.84), ("Ranzanın", 80.56, 81.28), ("arasından", 81.28, 81.74), ("lastikleri", 81.74, 82.34), ("fırlatıyor", 82.34, 82.90),
    ("böyle", 82.90, 83.14), ("Ya", 84.00, 84.36), ("var", 84.36, 84.62), ("ya", 84.62, 84.86), ("saatlerce", 84.86, 86.06), ("Saatlerce", 89.44, 90.12),
    ("o", 90.12, 90.20), ("lastik", 90.64, 91.00), ("adamıyla", 91.00, 91.34), ("savaştım", 91.34, 91.98), ("***", 91.98, 92.48), ("bağırıyorum", 92.48, 93.08),
    ("git", 93.08, 93.32), ("artık", 93.32, 93.62), ("diyorum", 93.62, 93.90), ("lanet", 93.90, 94.38), ("olsun", 94.38, 94.54), ("sana", 94.54, 94.90),
    ("Sen", 94.90, 95.64), ("diyorum", 95.64, 95.92), ("nasıl", 95.92, 96.22), ("bir", 96.22, 96.44), ("şeysin", 96.44, 96.84), ("Gitmiyor", 96.84, 97.78),
    ("kibar", 97.78, 98.22), ("konuşuyorum", 98.22, 98.68), ("gitmiyor", 98.68, 99.00), ("Dışarı", 99.00, 99.86), ("çıkıyor", 99.86, 100.22), ("kapı", 100.22, 100.52),
    ("kapanıyor", 100.52, 100.96), ("Aradan", 100.96, 102.18), ("böyle", 102.18, 102.36), ("bir", 102.36, 102.54), ("5", 102.54, 102.82), ("dakika", 102.82, 103.00),
    ("10", 103.00, 103.18), ("dakika", 103.18, 103.44), ("geçiyor", 103.44, 104.32), ("Kapıya", 104.32, 104.86), ("bir", 104.86, 105.02), ("tekme", 105.02, 105.30),
    ("vuruyor", 105.30, 105.64), ("geliyor", 105.64, 105.84), ("yine", 105.84, 106.14), ("içeri", 106.14, 106.48), ("böyle", 106.48, 106.68), ("sinirli", 106.68, 107.50),
    ("sinirli", 107.50, 107.96), ("lastikleri", 107.96, 108.80), ("fırlatıyor", 108.80, 109.40), ("Ya", 109.40, 110.00), ("bir", 110.00, 110.30), ("uyandım", 110.30, 110.84),
    ("Kendime", 110.84, 111.88), ("bir", 111.88, 112.06), ("geldim", 112.06, 112.52), ("dedim", 112.52, 113.04), ("ki", 113.04, 113.26), ("***", 113.26, 113.64),
    ("böyle", 114.12, 114.20), ("içkiliğime", 114.20, 114.66), ("ben", 114.66, 114.82), ("dedim", 114.82, 114.98), ("bir", 114.98, 115.14), ("daha", 115.14, 115.22),
    ("böyle", 115.22, 115.34), ("içkiye", 115.34, 115.66), ("içirmeyin", 115.66, 116.00), ("***", 116.00, 116.46), ("Öyle", 117.18, 117.80), ("bir", 117.80, 118.04),
    ("anım", 118.04, 118.32), ("oldu", 118.32, 118.46), ("ondan", 118.46, 118.68), ("yeşil", 118.68, 119.16), ("peri", 119.16, 119.46), ("diyor", 119.46, 119.56),
    ("yeşil", 119.56, 119.88), ("periye", 119.88, 120.20), ("falan", 120.20, 120.36), ("gelirsen", 120.36, 120.78), ("sakın", 120.78, 121.14), ("getirme", 121.14, 121.50),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.35, "[Absent.] Yeşil peri."),
    (1.38, 4.05, "Yüzde 89 muydu, [yüzde 92] miydi, ne bir alkolü varmış."),
    (4.1, 5.0, "Dedi: \"[Bunu alıp içelim.\"]"),
    (5.02, 8.55, "Ben de biraz baktım, internette yazıyordu. [Çek Cumhuriyeti'nde] mi ne, birisi içmiş."),
    (8.6, 10.55, "Kulaklarını kesmiş, [sokakta koşmuş] falan."),
    (10.6, 11.65, "Dedim ki: \"Oğlum bak, [bu içilmez.\"]"),
    (11.72, 14.95, "Neyse, o zamanın parasıyla [400 milyona] falan aldık."),
    (14.98, 15.95, "[Çok büyük para] yani."),
    (16.04, 18.55, "Şartlar da yok, evde [bildiğin su bardağında,] ***"),
    (19.62, 22.0, "Yemek kaşığının üstüne [şeker] koyuyor."),
    (22.04, 24.2, "Döküyor, yakıyor, [yeşil alev] çıkıyor."),
    (24.26, 25.45, "[Attım] bir tane."),
    (25.5, 27.95, "Zaten içki belli ediyor kendini, [buradan aşağı] giderken."),
    (28.0, 29.35, "Yaptılar, [bir tane daha] içtim."),
    (29.38, 31.45, "Dedim ki: \"Bunu içmeyeceğim\", ama [öyle bir anlattılar] ki…"),
    (31.52, 33.95, "\"Bunu içince\" diyor, \"[yeşil peri geliyor] odaya.\""),
    (34.08, 36.15, "\"Yeşil periyle [sabaha kadar] sevişiyorsun\" diyor."),
    (36.2, 38.1, "\"İşte [takılıyorsun] yeşil perilere.\""),
    (38.18, 39.65, "Ben [ikinciyi attım.]"),
    (39.7, 41.45, "Bir daha dedim ki: \"Ben bunu [içmem.\"]"),
    (41.5, 42.75, "\"Bu [kötü edecek] adam.\""),
    (42.78, 47.3, "Odanın kapısından giriyorsun, hemen sol tarafta [çift katlı ranza] var."),
    (47.36, 49.95, "Direkt ranzanın [alt katına uzandım,] bekliyorum."),
    (50.04, 52.4, "Neyse, ben böyle: \"Allah'ım, [bayılmış mıyım?]"),
    (52.48, 54.95, "[Halüsinasyon mu] görmüşüm, ne olmuşum?\""),
    (55.0, 56.9, "Kanka, o kapı böyle [birden bir açıldı.]"),
    (56.96, 59.6, "Ranzanın karşısında. [Hiç ses yok] ama odada."),
    (59.68, 62.3, "Bir vurdu, bekliyorum şimdi, [yeşil peri gelecek] diye."),
    (63.58, 66.15, "Şu reklamlarda [görmüşsünüzdür] önceden."),
    (66.16, 68.7, "Şu [lastik adamı] var, beyaz, boğum boğum."),
    (68.74, 71.0, "Kanka, [içeriye bir girdi,] ***"),
    (72.0, 73.8, "[Lastikleri] böyle kollarına dolamış."),
    (73.86, 75.1, "***"),
    (75.2, 76.6, "Ranzada böyle [iki katlı arası] var."),
    (76.68, 78.0, "Ranzanın arasından…"),
    (80.56, 83.2, "Ranzanın arasından [lastikleri fırlatıyor] böyle."),
    (84.0, 86.2, "Ya var ya, [saatlerce…]"),
    (89.44, 91.9, "Saatlerce o lastik adamıyla [savaştım,] ***"),
    (92.48, 94.85, "Bağırıyorum: \"[Git artık!\"] diyorum, \"Lanet olsun sana!\""),
    (94.9, 96.75, "\"Sen\" diyorum, \"[nasıl bir şeysin?\"]"),
    (96.84, 98.95, "Gitmiyor. [Kibar konuşuyorum,] gitmiyor."),
    (99.0, 100.9, "Dışarı çıkıyor, [kapı kapanıyor.]"),
    (100.96, 104.2, "Aradan böyle bir [5 dakika, 10 dakika] geçiyor."),
    (104.32, 106.6, "Kapıya [bir tekme vuruyor,] geliyor yine içeri."),
    (106.62, 109.3, "Böyle [sinirli sinirli] lastikleri fırlatıyor."),
    (109.4, 110.8, "Ya, [bir uyandım.]"),
    (110.84, 112.5, "Kendime [bir geldim.]"),
    (112.52, 114.8, "Dedim ki: \"*** böyle [içkiliğime!\"]"),
    (114.82, 116.9, "\"Bir daha böyle [içki içirmeyin] bana!\" ***"),
    (117.18, 118.7, "Öyle [bir anım] oldu ondan."),
    (118.68, 120.34, "Yeşil peri diyor…"),
    (120.36, 121.7, "Yeşil periye falan gelirsen, [sakın getirme!]"),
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
BIPLER = [(19.1, 19.6), (69.72, 70.78), (73.86, 75.02), (91.98, 92.46), (113.26, 114.1), (116.0, 116.46)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [4.1, 8.6, 11.7, 16.0, 24.26, 28.0, 31.5, 38.2, 42.8, 50.0, 55.0, 63.5, 72.0, 80.5, 89.4, 99.0, 104.3, 109.4, 117.1]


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
for t0 in (0.15, 13.6, 32.6, 66.8, 120.6):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.0, 0, 1)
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
