#!/usr/bin/env python3
"""TÖVBE KAPISI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Şeytanın yemini, Allah'ın af vaadi ve bir kulun tekrar tekrar tövbeye dönüşü. İnsan sahneleri günümüzde, yemin ve rahmet sahneleri zamansız. Allah hiçbir şekilde tasvir edilmez; yalnız gökyüzü ve ışık görünür. Şeytan yüzsüz bir duman karaltısıdır. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 123.4           # kaynak 123.8 sn; son söz 123.06'da biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 125.55     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Şeytan", 0.00, 0.50), ("Allah’a", 0.50, 0.98), ("bir", 0.98, 1.12), ("yemin", 1.12, 1.44), ("etmişti.", 1.44, 2.04), ("Demişti", 2.08, 2.58),
    ("ki", 2.58, 2.82), ("büyüklüğüne", 2.82, 3.78), ("ve", 3.78, 3.96), ("kudretine", 3.96, 4.62), ("yemin", 4.62, 4.98), ("ederim", 4.98, 5.20),
    ("ki", 5.20, 5.58), ("onların", 5.58, 6.12), ("ruhları", 6.12, 6.70), ("bedenlerinde", 6.70, 7.46), ("olduğu", 7.46, 7.74), ("sürece", 7.74, 8.36),
    ("insanları", 8.36, 9.52), ("hak", 9.52, 9.84), ("yoldan", 9.84, 10.46), ("saptıracağım", 10.46, 11.28), ("ve", 11.28, 11.48), ("onları", 11.48, 11.80),
    ("günahlara", 11.80, 12.28), ("düşüreceğim.", 12.28, 12.88), ("Allah", 12.98, 13.26), ("da", 13.26, 13.48), ("şeytanın", 13.48, 14.12), ("yeminine", 14.12, 14.64),
    ("karşı", 14.64, 14.98), ("yemin", 14.98, 15.68), ("etti.", 15.68, 15.90), ("Ben", 16.18, 16.38), ("de", 16.38, 16.58), ("büyüklüğüme", 16.58, 17.40),
    ("ve", 17.40, 17.94), ("kudretime", 17.94, 18.64), ("ve", 18.64, 18.92), ("her", 18.92, 19.16), ("şeyden", 19.16, 19.64), ("yüce", 19.64, 20.10),
    ("olan", 20.10, 20.38), ("yüksek", 20.38, 20.86), ("olan", 20.86, 21.10), ("makamıma", 21.10, 21.84), ("yemin", 21.84, 22.18), ("ederim", 22.18, 22.40),
    ("ki", 22.40, 22.70), ("onlar", 22.70, 23.12), ("benden", 23.12, 24.06), ("tövbe", 24.06, 24.52), ("ettiği", 24.52, 24.90), ("sürece", 24.90, 25.26),
    ("onları", 25.26, 25.62), ("affedeceğim.", 25.62, 26.32), ("Kardeşlerim", 26.32, 27.02), ("günahınız", 27.02, 27.80), ("okyanuslar", 27.80, 28.78), ("kadar", 28.78, 29.14),
    ("çok", 29.14, 29.58), ("da", 29.58, 29.78), ("olsa", 29.78, 30.04), ("büyük", 30.04, 30.48), ("de", 30.48, 30.70), ("olsa", 30.70, 30.92),
    ("Allah’ın", 30.92, 31.64), ("sizi", 31.64, 31.78), ("affetmesi", 31.78, 32.52), ("Allah’ın", 32.52, 33.08), ("rahmet", 33.08, 33.40), ("okyanusundan", 33.40, 34.16),
    ("bir", 34.16, 34.44), ("damla", 34.44, 34.90), ("eksiltmez.", 34.90, 35.50), ("Yeter", 35.74, 36.14), ("ki", 36.14, 36.36), ("tövbe", 36.36, 36.82),
    ("edin", 36.82, 37.02), ("ve", 37.02, 37.24), ("tövbe", 37.24, 37.72), ("üzere", 37.72, 38.08), ("kalmaya", 38.08, 38.56), ("çalışın.", 38.56, 39.06),
    ("Tövbenizi", 39.16, 39.70), ("mi", 39.70, 39.82), ("bozdunuz", 39.82, 40.32), ("tekrar", 40.32, 40.60), ("tövbe", 40.60, 41.36), ("edin.", 41.36, 41.56),
    ("Allah", 41.64, 41.96), ("sizleri", 41.96, 42.50), ("affetmek", 42.50, 43.20), ("istiyor.", 43.20, 43.72), ("Eğer", 43.82, 44.04), ("affetmek", 44.04, 44.68),
    ("istemeseydi", 44.68, 45.62), ("size", 45.62, 45.82), ("nefes", 45.82, 46.28), ("alma", 46.28, 46.56), ("imkânı", 46.56, 47.20), ("vermezdi.", 47.20, 47.56),
    ("Günahları", 47.96, 48.50), ("bir", 48.50, 48.86), ("bir", 48.86, 49.16), ("sevapları", 49.16, 49.94), ("on", 49.94, 50.20), ("on", 50.20, 50.60),
    ("yüz", 50.60, 50.86), ("yüz", 50.86, 51.18), ("bin", 51.18, 51.46), ("bin", 51.46, 51.80), ("otuz", 51.80, 52.14), ("bin", 52.14, 52.34),
    ("otuz", 52.34, 52.52), ("bin", 52.52, 52.68), ("yazmazdı.", 52.68, 53.44), ("Affetmek", 53.58, 54.22), ("istemeseydi", 54.22, 55.10), ("sizi", 55.10, 55.26),
    ("helak", 55.26, 55.74), ("ederdi.", 55.74, 56.30), ("Direkt", 56.32, 56.68), ("cehenneme", 56.68, 57.16), ("atardı,", 57.16, 57.62), ("ama", 57.62, 57.96),
    ("affetmek", 57.96, 58.56), ("istiyor.", 58.56, 59.00), ("Bin", 59.16, 59.28), ("kere", 59.28, 59.64), ("tövbeni", 59.64, 60.12), ("bozsan", 60.12, 60.52),
    ("da", 60.52, 60.76), ("tekrar", 60.76, 61.16), ("gel", 61.16, 61.52), ("diyor.", 61.52, 61.80), ("Yine", 62.08, 62.30), ("rivayette", 62.30, 62.80),
    ("geçiyor.", 62.80, 63.28), ("Bir", 63.32, 63.54), ("kul", 63.54, 63.94), ("günah", 63.94, 64.54), ("işlediğinde,", 64.54, 65.30), ("daha", 65.30, 65.76),
    ("sonra", 65.76, 66.00), ("Cenab-ı", 66.00, 66.58), ("Hakk’a", 66.58, 66.88), ("beni", 66.88, 67.02), ("affet", 67.02, 67.62), ("dediğinde", 67.62, 68.18),
    ("Cenab-ı", 68.18, 68.88), ("Hak", 68.88, 68.96), ("şöyle", 68.96, 69.26), ("dermiş:", 69.26, 69.92), ("Kulum", 70.04, 70.30), ("günah", 70.30, 70.68),
    ("işledi.", 70.68, 71.08), ("Onu", 71.22, 71.36), ("hesaba", 71.36, 71.94), ("çekecek", 71.94, 72.50), ("bir", 72.50, 72.76), ("Rabbi", 72.76, 73.10),
    ("olduğunu", 73.10, 73.62), ("bildiği", 73.62, 74.22), ("halde", 74.22, 74.60), ("günah", 74.60, 74.82), ("işledi.", 74.82, 75.22), ("Fakat", 75.32, 75.70),
    ("af", 75.70, 75.98), ("dilediğinde", 75.98, 76.58), ("affedecek", 76.58, 77.34), ("bir", 77.34, 77.52), ("Rabbi", 77.52, 77.86), ("olduğunu", 77.86, 78.36),
    ("da", 78.36, 78.52), ("biliyor.", 78.52, 78.78), ("Kul", 79.06, 79.32), ("bunun", 79.32, 79.40), ("üzerine", 79.40, 79.68), ("tekrar", 79.68, 80.04),
    ("günah", 80.04, 80.44), ("işledi.", 80.44, 80.76), ("Tekrar", 80.76, 81.10), ("beni", 81.10, 81.28), ("affet", 81.28, 81.76), ("dedi.", 81.76, 81.94),
    ("Yine", 82.06, 82.30), ("Cenab-ı", 82.30, 82.72), ("Hak", 82.72, 82.80), ("aynı", 82.80, 83.02), ("şeyi", 83.02, 83.24), ("söylüyor.", 83.24, 83.72),
    ("O", 83.90, 84.02), ("kul", 84.02, 84.26), ("tekrar", 84.26, 84.58), ("gitti", 84.58, 84.90), ("günah", 84.90, 85.34), ("işledi.", 85.34, 85.66),
    ("Yine", 85.66, 85.84), ("af", 85.84, 86.04), ("diledi.", 86.04, 86.30), ("Cenab-ı", 86.32, 86.84), ("Hak", 86.84, 86.92), ("yine", 86.92, 87.10),
    ("affediyor", 87.10, 87.64), ("ve", 87.64, 87.96), ("diyor", 87.96, 88.18), ("ki:", 88.18, 88.48), ("Kulum", 88.54, 88.90), ("günah", 88.90, 89.32),
    ("işledi.", 89.32, 89.92), ("Onu", 89.92, 90.20), ("hesaba", 90.20, 90.76), ("çeken", 90.76, 91.14), ("bir", 91.14, 91.30), ("Rabbi", 91.30, 91.54),
    ("olduğunu", 91.54, 91.88), ("bildiği", 91.88, 92.42), ("halde", 92.42, 92.82), ("günah", 92.82, 93.04), ("işledi.", 93.04, 93.40), ("Fakat", 93.50, 93.84),
    ("onu", 93.84, 94.04), ("affedecek", 94.04, 94.74), ("bir", 94.74, 94.88), ("Rabbi", 94.88, 95.14), ("olduğunu", 95.14, 95.56), ("da", 95.56, 95.74),
    ("biliyor.", 95.74, 96.00), ("Git", 96.22, 96.42), ("kulum", 96.42, 96.76), ("seni", 96.76, 97.10), ("affettim.", 97.10, 97.94), ("Senin", 97.96, 98.20),
    ("bütün", 98.20, 98.52), ("günahlarını", 98.52, 99.02), ("bağışlıyorum", 99.02, 99.62), ("diyor.", 99.62, 99.80), ("Böyle", 100.02, 100.28), ("cömert", 100.28, 100.70),
    ("bir", 100.70, 100.84), ("Rabbimiz", 100.84, 101.20), ("var.", 101.20, 101.44), ("Niye", 101.60, 101.82), ("kendimizi", 101.82, 102.34), ("O’na", 102.34, 102.48),
    ("sevdirmeye", 102.48, 103.10), ("çalışmayalım", 103.10, 103.80), ("ki?", 103.80, 103.98), ("Ama", 104.02, 104.24), ("dikkat", 104.24, 104.66), ("edelim,", 104.66, 104.96),
    ("sakın", 104.96, 105.56), ("ayette", 105.56, 106.16), ("geçtiği", 106.16, 106.68), ("üzere", 106.68, 107.02), ("şeytan", 107.02, 107.80), ("bizleri", 107.80, 108.34),
    ("Allah’ın", 108.34, 108.80), ("rahmetiyle", 108.80, 109.38), ("kandırmasın.", 109.38, 110.10), ("Çünkü", 110.14, 110.38), ("belki", 110.38, 110.62), ("de", 110.62, 110.82),
    ("cehenneme", 110.82, 111.24), ("gidenlerin", 111.24, 111.74), ("büyük", 111.74, 112.02), ("bir", 112.02, 112.16), ("kısmı", 112.16, 112.62), ("nasıl", 112.62, 112.84),
    ("olsa", 112.84, 113.06), ("Allah", 113.06, 113.30), ("affeder", 113.30, 113.90), ("diyerek", 113.90, 114.44), ("günahlara", 114.44, 115.02), ("girmiş,", 115.02, 115.50),
    ("Fakat", 115.50, 115.88), ("sonra", 115.88, 116.10), ("tövbe", 116.10, 116.52), ("etmemişlerdi.", 116.52, 117.32), ("Rabbim", 117.34, 117.70), ("bilerek", 117.70, 118.06),
    ("bilmeyerek", 118.06, 118.66), ("işlediğimiz", 118.66, 119.18), ("bütün", 119.18, 119.54), ("günahlarımızı", 119.54, 120.32), ("affetsin", 120.32, 121.26), ("ve", 121.26, 121.34),
    ("bizi", 121.34, 121.60), ("istikamet", 121.60, 122.34), ("üzere", 122.34, 122.68), ("eylesin.", 122.68, 123.06),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 2.05, "Şeytan, Allah’a bir [yemin] etmişti."),
    (2.07, 3.94, "Demişti ki: [“Büyüklüğüne]"),
    (3.96, 5.56, "ve [kudretine] yemin ederim ki,"),
    (5.58, 8.34, "onların ruhları [bedenlerinde] olduğu sürece"),
    (8.36, 11.26, "insanları [hak yoldan] saptıracağım"),
    (11.28, 12.92, "ve onları [günahlara] düşüreceğim.”"),
    (12.96, 14.96, "Allah da şeytanın yeminine karşı"),
    (14.98, 16.1, "[yemin etti]:"),
    (16.16, 18.62, "“Ben de [büyüklüğüme] ve [kudretime]"),
    (18.64, 20.84, "ve her şeyden [yüce] olan, yüksek olan"),
    (20.86, 22.68, "[makamıma] yemin ederim ki,"),
    (22.7, 25.24, "onlar benden [tövbe ettiği] sürece"),
    (25.26, 26.3, "onları [affedeceğim].”"),
    (26.32, 28.76, "Kardeşlerim, günahınız [okyanuslar]"),
    (28.78, 30.9, "kadar [çok] da olsa, [büyük] de olsa,"),
    (30.92, 33.06, "Allah’ın sizi [affetmesi], Allah’ın"),
    (33.08, 35.6, "[rahmet okyanusundan] bir damla eksiltmez."),
    (35.72, 37.22, "Yeter ki [tövbe edin]"),
    (37.24, 39.1, "ve tövbe üzere [kalmaya çalışın]."),
    (39.14, 40.3, "Tövbenizi mi [bozdunuz]?"),
    (40.32, 41.6, "[Tekrar] tövbe edin."),
    (41.62, 43.76, "Allah sizleri [affetmek istiyor]."),
    (43.8, 45.6, "Eğer affetmek [istemeseydi],"),
    (45.62, 47.7, "size [nefes alma] imkânı vermezdi."),
    (47.92, 50.58, "Günahları [bir bir], sevapları [on on],"),
    (50.6, 52.66, "[yüz yüz], [bin bin], [otuz bin otuz bin]"),
    (52.68, 53.5, "yazmazdı."),
    (53.56, 56.3, "Affetmek istemeseydi, sizi [helak ederdi]."),
    (56.32, 57.6, "Direkt [cehenneme] atardı,"),
    (57.62, 59.1, "ama [affetmek istiyor]."),
    (59.14, 60.74, "[Bin kere] tövbeni bozsan da"),
    (60.76, 61.9, "[“Tekrar gel”] diyor."),
    (62.04, 63.28, "Yine [rivayette] geçiyor:"),
    (63.3, 65.28, "Bir kul [günah] işlediğinde,"),
    (65.3, 68.16, "daha sonra Cenab-ı Hakk’a [“Beni affet”] dediğinde"),
    (68.18, 69.98, "Cenab-ı Hak şöyle dermiş:"),
    (70.02, 71.18, "“Kulum [günah] işledi."),
    (71.2, 73.6, "Onu [hesaba çekecek] bir Rabbi olduğunu"),
    (73.62, 75.26, "[bildiği halde] günah işledi."),
    (75.3, 76.56, "Fakat [af dilediğinde]"),
    (76.58, 78.9, "[affedecek] bir Rabbi olduğunu da biliyor.”"),
    (79.02, 80.74, "Kul bunun üzerine [tekrar] günah işledi."),
    (80.76, 82.0, "[“Tekrar beni affet”] dedi."),
    (82.04, 83.82, "Yine Cenab-ı Hak [aynı şeyi] söylüyor."),
    (83.86, 85.64, "O kul tekrar gitti, [günah] işledi."),
    (85.66, 86.3, "Yine [af diledi]."),
    (86.32, 88.5, "Cenab-ı Hak [yine affediyor] ve diyor ki:"),
    (88.52, 89.9, "“Kulum [günah] işledi."),
    (89.92, 91.86, "Onu [hesaba çeken] bir Rabbi olduğunu"),
    (91.88, 93.46, "[bildiği halde] günah işledi."),
    (93.48, 96.1, "Fakat onu [affedecek] bir Rabbi olduğunu da biliyor."),
    (96.16, 97.92, "Git kulum, [seni affettim]."),
    (97.94, 99.94, "Senin [bütün günahlarını] bağışlıyorum” diyor."),
    (99.98, 101.54, "Böyle [cömert] bir Rabbimiz var."),
    (101.58, 104.0, "Niye kendimizi O’na [sevdirmeye] çalışmayalım ki?"),
    (104.02, 105.54, "Ama [dikkat edelim], sakın"),
    (105.56, 107.0, "[âyette] geçtiği üzere"),
    (107.02, 110.12, "şeytan bizleri Allah’ın [rahmetiyle kandırmasın]."),
    (110.14, 112.6, "Çünkü belki de cehenneme gidenlerin [büyük bir kısmı],"),
    (112.62, 114.42, "[“Nasıl olsa Allah affeder”] diyerek"),
    (114.44, 115.48, "günahlara girmiş,"),
    (115.5, 117.3, "fakat sonra [tövbe etmemişlerdi]."),
    (117.34, 119.16, "Rabbim, [bilerek bilmeyerek] işlediğimiz"),
    (119.18, 121.24, "bütün günahlarımızı [affetsin]"),
    (121.26, 123.2, "ve bizi [istikamet] üzere eylesin."),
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
