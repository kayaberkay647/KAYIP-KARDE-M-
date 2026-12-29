#!/usr/bin/env python3
"""ANNEMİN TERLİKLERİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Annesini kaybeden bir çocuğun, ütüsüz gömlekli babasının ve koltuğun önünde üst üste duran terliklerin hikâyesi üzerine bir animasyon.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 131.7           # kaynak 134.1 sn, sondaki program logosu kesildi
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 133.35     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.5, 'derin', 0.08), (5.4, 'ruzgar', 2.0, 0.06), (12.4, 'kalp', 0.12), (15.5, 'ruzgar', 1.8, 0.12), (24.4, 'yuksel', 0.1), (33.0, 'damla', 0.14), (45.6, 'derin', 0.12), (50.5, 'derin', 0.16), (55.4, 'ates', 0.06), (59.3, 'billur', 0.08), (64.4, 'billur', 0.08), (72.7, 'billur', 0.08), (80.6, 'billur', 0.08), (88.8, 'billur', 0.08), (90.4, 'sayfa', 0.18), (91.0, 'sayfa', 0.14), (99.4, 'kalp', 0.14), (105.6, 'cik', 0.12), (109.2, 'damla', 0.12), (113.7, 'yuksel', 0.1), (116.4, 'billur', 0.12), (121.2, 'billur', 0.12), (129.0, 'yuksel', 0.12)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Ütüsüzdü", 0.00, 1.00), ("babamın", 1.00, 1.38), ("üstündeki", 1.38, 1.74), ("gömlek.", 1.74, 2.14), ("Anlamıştım", 2.76, 3.44), ("artık,", 3.44, 3.60),
    ("hayatımızdaki", 3.60, 4.36), ("hiçbir", 4.36, 4.70), ("şey", 4.70, 5.08), ("bir", 5.10, 5.22), ("daha", 5.22, 5.42), ("istediğimiz", 5.42, 6.04),
    ("kadar", 6.04, 6.24), ("doğru", 6.24, 6.60), ("düzgün", 6.60, 6.98), ("gitmeyecek.", 6.98, 7.52), ("“Efendim”", 7.90, 8.58), ("dedi", 8.58, 8.84),
    ("babam", 8.84, 9.20), ("yüzüme", 9.20, 9.48), ("bakmadan.", 9.48, 10.02), ("“Annem", 10.40, 11.08), ("öldü", 11.08, 11.48), ("baba”", 11.48, 11.64),
    ("dedim.", 11.64, 12.04), ("“Annem", 12.32, 13.00), ("öldü.”", 13.00, 13.26), ("Sesimin", 14.00, 14.68), ("tellerinden", 14.68, 15.22), ("bir", 15.22, 15.42),
    ("anda", 15.42, 15.60), ("yüz", 15.60, 15.78), ("tane", 15.78, 15.98), ("kuş", 15.98, 16.30), ("uçmuş", 16.30, 16.56), ("gibi", 16.56, 16.72),
    ("sesim", 16.76, 17.06), ("titreyerek.", 17.06, 17.56), ("Derin", 17.96, 18.64), ("bir", 18.64, 18.80), ("nefes", 18.80, 19.10), ("aldıktan", 19.10, 19.56),
    ("sonra", 19.56, 19.76), ("kollarını", 19.76, 20.26), ("açıp", 20.26, 20.54), ("“Gel", 20.60, 20.74), ("buraya”", 20.74, 21.00), ("dedi", 21.00, 21.34),
    ("babam.", 21.34, 21.72), ("Beni", 22.30, 22.64), ("yanına", 22.64, 22.96), ("çağırmasıyla", 22.96, 23.52), ("neredeyse", 23.52, 24.08), ("annemin", 24.08, 24.46),
    ("dahi", 24.46, 24.76), ("geri", 24.81, 24.96), ("geleceğine", 24.96, 25.46), ("inanarak", 25.46, 25.92), ("koştum", 25.92, 26.34), ("babama.", 26.34, 26.72),
    ("Ama", 26.76, 26.81), ("başımı", 26.80, 27.94), ("ütüsüz", 27.94, 28.44), ("gömleğinin", 28.44, 28.88), ("göğüs", 28.88, 29.22), ("kısmına", 29.22, 29.66),
    ("değil", 29.72, 29.86), ("yaslamak,", 29.86, 30.36), ("resmen", 30.36, 30.68), ("acısını", 30.68, 31.16), ("bastırıyormuşçasına", 31.16, 32.28), ("dayayıp", 32.28, 32.82),
    ("böğüre", 32.86, 33.72), ("böğüre", 33.72, 34.08), ("ağladım.", 34.08, 34.40), ("Kendisinden", 34.68, 35.40), ("hiç", 35.40, 35.64), ("duymadığım", 35.64, 36.14),
    ("bir", 36.14, 36.28), ("ses", 36.28, 36.50), ("tonuyla", 36.50, 37.02), ("“Tamam", 37.05, 37.80), ("evladım,", 37.80, 38.38), ("tamam,", 38.38, 38.88),
    ("tamam”", 38.88, 39.46), ("demekten", 39.50, 40.18), ("başka", 40.18, 40.30), ("bir", 40.30, 40.58), ("şey", 40.58, 40.72), ("diyemedi", 40.72, 41.04),
    ("babam.", 41.04, 41.38), ("Neyin", 41.50, 42.18), ("tamam", 42.18, 42.34), ("olduğunu", 42.34, 42.62), ("bilmiyordum", 42.62, 43.22), ("ama", 43.28, 43.44),
    ("neyin", 43.44, 43.76), ("eksik", 43.76, 44.00), ("kaldığını", 44.00, 44.34), ("çok", 44.34, 44.58), ("iyi", 44.58, 44.82), ("anlamıştım.", 44.82, 45.44),
    ("Annem", 45.50, 46.04), ("ölmüştü.", 46.04, 46.58), ("Sabah", 47.04, 47.76), ("gözümü", 47.76, 48.04), ("açtığımda", 48.04, 48.68), ("annemin", 48.68, 49.56),
    ("yokluğunu", 49.56, 50.00), ("beynimde", 50.07, 50.38), ("bir", 50.38, 50.52), ("dinamit", 50.52, 50.96), ("patlarcasına", 50.96, 51.56), ("hatırlamam", 51.56, 52.04),
    ("uzun", 52.04, 52.34), ("sürmedi.", 52.34, 52.62), ("Mutfak", 52.80, 53.92), ("kapısından", 53.92, 54.38), ("kahvaltımızı", 54.38, 55.06), ("hazırlamaya", 55.12, 55.60),
    ("çalışan", 55.60, 56.06), ("babamı", 56.06, 56.44), ("izledim", 56.44, 56.86), ("biraz.", 56.86, 57.06), ("Masada", 57.20, 57.82), ("bir", 57.82, 58.00),
    ("tabak", 58.00, 58.50), ("ve", 58.50, 58.64), ("mutfakta", 58.64, 59.08), ("bir", 59.08, 59.24), ("anne", 59.24, 59.52), ("eksikti.", 59.52, 60.24),
    ("Banyoda", 60.60, 61.30), ("çamaşır", 61.30, 61.74), ("suyu", 61.74, 62.06), ("kokusu,", 62.06, 62.46), ("bir", 62.62, 63.02), ("diş", 63.02, 63.26),
    ("fırçası", 63.26, 63.68), ("ve", 63.68, 63.82), ("bir", 63.82, 63.98), ("anne", 63.98, 64.34), ("eksikti.", 64.34, 65.08), ("Salondaki", 65.40, 66.34),
    ("çiçeklerde", 66.34, 66.92), ("su,", 66.92, 67.26), ("tül", 67.46, 67.86), ("perdenin", 67.86, 68.30), ("altında", 68.30, 68.74), ("güneşlik,", 68.74, 70.10),
    ("televizyonda", 70.24, 71.16), ("saçma", 71.16, 71.58), ("bir", 71.58, 71.72), ("program", 71.72, 72.08), ("ve", 72.10, 72.20), ("bir", 72.20, 72.28),
    ("anne", 72.28, 72.58), ("eksikti.", 72.58, 73.40), ("Evimizin", 73.70, 74.70), ("sokağa", 74.70, 75.02), ("bakan", 75.02, 75.32), ("camından,", 75.32, 75.70),
    ("babama", 75.90, 77.24), ("“hadi", 77.24, 77.44), ("hayırlı", 77.44, 77.80), ("işler”,", 77.80, 78.12), ("bana", 78.24, 78.78), ("da", 78.78, 78.92),
    ("“hadi", 78.92, 79.10), ("iyi", 79.10, 79.32), ("dersler”", 79.32, 79.78), ("diyen", 79.78, 80.32), ("bir", 80.36, 80.48), ("ses", 80.48, 80.76),
    ("eksikti.", 80.76, 81.62), ("Sokakta", 82.68, 83.42), ("hâlimi", 83.42, 84.16), ("soran", 84.16, 84.52), ("komşular,", 84.52, 85.00), ("kendime", 85.05, 85.86),
    ("iyi", 85.86, 86.04), ("bakmamı", 86.04, 86.50), ("isteyen", 86.50, 86.80), ("dilekleri", 86.80, 87.22), ("vardı", 87.22, 87.44), ("ama", 87.50, 87.72),
    ("yolladıkları", 87.72, 88.66), ("selamda", 88.66, 89.06), ("biri", 89.06, 89.24), ("eksikti.", 89.24, 89.72), ("Aradan", 90.55, 90.92), ("kaç", 90.92, 91.10),
    ("hafta", 91.10, 91.42), ("geçti", 91.42, 91.64), ("bilmiyorum.", 91.64, 91.88), ("Bir", 92.14, 92.70), ("akşam", 92.70, 93.02), ("yine", 93.02, 93.16),
    ("babamla", 93.16, 93.62), ("karşılıklı", 93.62, 94.34), ("oturmuş,", 94.34, 94.80), ("boş", 94.88, 95.06), ("boş", 95.06, 95.36), ("televizyona", 95.36, 95.92),
    ("bakıyorken", 95.92, 96.60), ("gözüm", 96.90, 97.52), ("koltuğun", 97.52, 98.06), ("önünde", 98.06, 98.42), ("biri", 98.42, 98.70), ("diğerinin", 98.70, 99.18),
    ("üstünde", 99.30, 99.58), ("duran", 99.58, 99.86), ("annemin", 99.86, 100.18), ("terliklerine", 100.18, 100.66), ("ilişti.", 100.66, 101.02), ("“Baba,", 101.38, 102.12),
    ("şu", 102.12, 102.80), ("terliği", 102.80, 103.28), ("fırlatsana", 103.28, 103.86), ("bana”", 103.86, 104.08), ("dedim", 104.15, 104.46), ("bir", 104.46, 104.78),
    ("anda.", 104.78, 105.06), ("“Annen", 105.44, 106.18), ("gibi", 106.18, 106.36), ("tutturamam", 106.36, 106.98), ("ki”", 106.98, 107.22), ("dedi", 107.22, 107.54),
    ("babam.", 107.54, 107.94), ("Yarı", 108.00, 108.20), ("tebessüm", 108.20, 108.76), ("ama", 108.76, 109.30), ("tastamam", 109.30, 109.92), ("bir", 109.92, 110.14),
    ("hüzünle.", 110.14, 110.54), ("O", 110.58, 110.67), ("terliklere", 110.67, 111.94), ("haftalarca", 111.94, 112.54), ("dokunmadığımızı", 112.54, 113.22), ("bilirim.", 113.22, 113.52),
    ("Annem", 113.55, 113.92), ("bırakmıştı", 113.92, 114.36), ("onları", 114.36, 114.64), ("öyle", 114.64, 114.84), ("üst", 114.84, 115.02), ("üste.", 115.02, 115.34),
    ("Kaybettiğim", 115.60, 116.68), ("her", 116.68, 116.86), ("şeyin", 116.86, 117.16), ("yerini", 117.16, 117.40), ("bilen", 117.40, 117.66), ("annem", 117.66, 118.06),
    ("vardı.", 118.06, 118.24), ("Kendimi", 118.40, 119.34), ("kaybettim", 119.34, 119.92), ("ama", 119.92, 120.02), ("artık", 120.02, 120.24), ("annem", 120.24, 120.62),
    ("yoktu.", 120.62, 120.94), ("Annemin", 121.20, 122.10), ("tırnaklarımı", 122.10, 122.88), ("kestiği", 122.88, 123.36), ("yıllar…", 123.36, 123.68), ("Başka", 124.00, 124.82),
    ("da", 124.82, 124.88), ("özlemim", 124.88, 125.34), ("yok.", 125.34, 125.54), ("Bu", 125.60, 125.82), ("yalan,", 125.82, 126.38), ("bu", 126.46, 126.78),
    ("dolan,", 126.78, 127.28), ("bu", 127.34, 127.56), ("geçmez,", 127.56, 128.16), ("bu", 128.24, 128.38), ("bitmez,", 128.38, 128.96), ("bu", 128.96, 129.42),
    ("tükenmez", 129.42, 130.10), ("dünyaya", 130.10, 130.76), ("dair.", 130.76, 131.40),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.14, "[Ütüsüzdü] babamın üstündeki gömlek."),
    (2.7, 5.06, "Anlamıştım artık, hayatımızdaki hiçbir şey"),
    (5.1, 7.52, "bir daha istediğimiz kadar [doğru düzgün] gitmeyecek."),
    (7.85, 10.02, "“Efendim” dedi babam [yüzüme bakmadan.]"),
    (10.35, 12.04, "“[Annem öldü] baba” dedim."),
    (12.28, 13.26, "“Annem öldü.”"),
    (13.95, 16.7, "Sesimin tellerinden bir anda [yüz tane kuş] uçmuş gibi"),
    (16.76, 17.56, "sesim [titreyerek.]"),
    (17.9, 20.52, "Derin bir nefes aldıktan sonra [kollarını açıp]"),
    (20.6, 21.72, "“[Gel buraya]” dedi babam."),
    (22.25, 24.74, "Beni yanına çağırmasıyla neredeyse [annemin] dahi"),
    (24.81, 26.68, "geri geleceğine inanarak [koştum] babama."),
    (26.76, 29.66, "Ama başımı ütüsüz gömleğinin [göğüs] kısmına"),
    (29.72, 32.8, "değil yaslamak, resmen acısını bastırıyormuşçasına [dayayıp]"),
    (32.86, 34.45, "[böğüre böğüre] ağladım."),
    (34.65, 37.0, "Kendisinden hiç duymadığım bir [ses tonuyla]"),
    (37.05, 39.46, "“[Tamam] evladım, tamam, tamam”"),
    (39.5, 41.4, "demekten başka bir şey [diyemedi] babam."),
    (41.45, 43.22, "Neyin [tamam] olduğunu bilmiyordum"),
    (43.28, 45.44, "ama neyin [eksik] kaldığını çok iyi anlamıştım."),
    (45.5, 46.6, "[Annem] ölmüştü."),
    (47.0, 50.0, "Sabah gözümü açtığımda annemin [yokluğunu]"),
    (50.07, 52.62, "beynimde bir [dinamit] patlarcasına hatırlamam uzun sürmedi."),
    (52.8, 55.06, "Mutfak kapısından [kahvaltımızı]"),
    (55.12, 57.04, "hazırlamaya çalışan [babamı] izledim biraz."),
    (57.2, 60.2, "Masada bir tabak ve mutfakta [bir anne] eksikti."),
    (60.6, 62.5, "Banyoda çamaşır suyu kokusu,"),
    (62.6, 65.0, "bir diş fırçası ve [bir anne] eksikti."),
    (65.4, 67.3, "Salondaki çiçeklerde su,"),
    (67.42, 70.1, "tül perdenin altında güneşlik,"),
    (70.2, 72.06, "televizyonda saçma bir program"),
    (72.1, 73.3, "ve [bir anne] eksikti."),
    (73.7, 75.72, "Evimizin sokağa bakan camından,"),
    (75.85, 78.15, "babama “hadi [hayırlı işler]”,"),
    (78.2, 80.3, "bana da “hadi [iyi dersler]” diyen"),
    (80.36, 81.62, "[bir ses] eksikti."),
    (82.6, 85.0, "Sokakta hâlimi soran [komşular,]"),
    (85.05, 87.42, "kendime iyi bakmamı isteyen dilekleri vardı"),
    (87.5, 89.75, "ama yolladıkları selamda [biri] eksikti."),
    (90.5, 91.92, "Aradan kaç [hafta] geçti bilmiyorum."),
    (92.1, 94.8, "Bir akşam yine babamla karşılıklı oturmuş,"),
    (94.88, 96.62, "boş boş [televizyona] bakıyorken"),
    (96.9, 99.2, "gözüm koltuğun önünde biri diğerinin"),
    (99.3, 101.02, "üstünde duran annemin [terliklerine] ilişti."),
    (101.35, 104.06, "“Baba, şu [terliği] fırlatsana bana”"),
    (104.15, 105.06, "dedim bir anda."),
    (105.4, 107.92, "“Annen gibi [tutturamam] ki” dedi babam."),
    (108.0, 110.5, "Yarı tebessüm ama tastamam bir [hüzünle.]"),
    (110.58, 113.5, "O terliklere [haftalarca] dokunmadığımızı bilirim."),
    (113.55, 115.32, "Annem bırakmıştı onları öyle [üst üste.]"),
    (115.6, 118.2, "Kaybettiğim her şeyin yerini bilen [annem] vardı."),
    (118.4, 120.9, "Kendimi kaybettim ama artık annem [yoktu.]"),
    (121.2, 123.7, "Annemin [tırnaklarımı] kestiği yıllar…"),
    (124.0, 125.5, "Başka da [özlemim] yok."),
    (125.6, 128.2, "Bu yalan, bu dolan, bu geçmez,"),
    (128.24, 131.5, "bu bitmez, bu tükenmez [dünyaya] dair."),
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
