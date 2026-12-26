#!/usr/bin/env python3
"""KADINLARIN ECRİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir kadın, erkeklerin cuma, cemaat ve cihatla kazandığı ecirden kadınların da payı olup olmadığını sorar. Cevap: evini güzelce idare eden kadına, eşinin her hayrının misliyle sevabı yazılır. Ardından günümüzden iki eş modeli. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 123.2           # kaynak videonun tamamı
KAPANIS, HAVA, LEVHA = 5.6, "bahce", 140.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'vuus', 0.8), (0, 'ruzgar', 2.6, 0.6), (0.9, 'billur', 0.6), (1.3, 'derin', 0.6), (2.7, 'vuus', 0.7), (3.9, 'yuksel', 0.6), (4.7, 'vuus', 0.5), (6.9, 'vuus', 0.4), (7.0, 'ates', 1.6, 0.7), (8.5, 'vuus', 0.4), (9.9, 'vuus', 0.4), (10.9, 'vuus', 0.7), (11.5, 'kalp', 0.8), (12.1, 'kalp', 0.7), (12.3, 'vuus', 0.6), (13.7, 'vuus', 0.6), (14.4, 'tik', 0.6), (14.8, 'tik', 0.6), (15.2, 'tik', 0.6), (15.6, 'billur', 0.5), (15.8, 'vuus', 0.6), (18.4, 'vuus', 0.6), (20.0, 'vuus', 0.8), (20.0, 'ruzgar', 2.6, 0.9), (20.6, 'derin', 0.6), (22.2, 'vuus', 0.6), (23.0, 'billur', 0.6), (24.6, 'billur', 0.4), (25.8, 'vuus', 0.7), (28.8, 'yuksel', 0.6), (30.6, 'vuus', 0.7), (32.4, 'kapi', 0.7), (33.8, 'tik', 0.5), (34.6, 'vuus', 0.7), (35.3, 'billur', 0.6), (36.5, 'tik', 0.6), (37.1, 'tik', 0.6), (37.7, 'tik', 0.6), (38.3, 'tik', 0.6), (38.9, 'billur', 0.5), (39.1, 'vuus', 0.7), (40.0, 'yuksel', 0.6), (41.4, 'vuus', 0.7), (42.7, 'sayfa', 0.8), (43.2, 'billur', 0.5), (45.2, 'vuus', 0.6), (46.2, 'tik', 0.7), (46.6, 'tik', 0.6), (47.0, 'tik', 0.6), (47.3, 'yuksel', 0.5), (48.2, 'vuus', 0.6), (49.9, 'kalp', 0.6), (50.9, 'vuus', 0.7), (51.9, 'sayfa', 0.8), (52.6, 'billur', 0.5), (53.9, 'vuus', 0.9), (54.0, 'ruzgar', 2.8, 1.0), (54.4, 'derin', 0.8), (56.5, 'vuus', 0.6), (57.0, 'yuksel', 0.7), (57.9, 'vuus', 0.7), (58.7, 'sayfa', 0.7), (60.0, 'damla', 0.6), (61.0, 'vuus', 0.6), (62.2, 'billur', 0.5), (64.0, 'vuus', 0.7), (64.7, 'kapi', 1.0), (65.0, 'yuksel', 0.6), (65.7, 'in', 0.7), (66.2, 'ruzgar', 4.2, 0.7), (70.2, 'vuus', 0.8), (70.9, 'kalp', 0.6), (71.8, 'vuus', 0.6), (73.7, 'tik', 0.5), (76.1, 'vuus', 0.6), (76.9, 'billur', 0.6), (78.7, 'vuus', 0.6), (80.3, 'vuus', 0.6), (82.6, 'tik', 0.4), (84.8, 'vuus', 0.8), (85.2, 'ates', 3.6, 0.7), (87.8, 'derin', 0.8), (88.6, 'vuus', 0.8), (89.4, 'yuksel', 0.7), (90.4, 'kalp', 0.6), (92.7, 'vuus', 0.6), (94.1, 'cik', 0.8), (95.4, 'derin', 0.5), (95.9, 'in', 0.8), (96.6, 'yuksel', 0.7), (96.6, 'ates', 3, 0.5), (99.4, 'vuus', 0.7), (100.2, 'billur', 0.6), (102.4, 'vuus', 1.0), (103.2, 'titre', 0.8), (103.5, 'derin', 1.0), (103.6, 'ates', 5.2, 1.0), (105.2, 'vuus', 0.8), (107.0, 'vuus', 0.7), (107.4, 'ruzgar', 2.4, 1.1), (109.0, 'cik', 0.6), (109.4, 'vuus', 0.8), (110.0, 'tik', 0.6), (110.5, 'tik', 0.6), (111.0, 'tik', 0.6), (111.9, 'vuus', 0.6), (112.4, 'derin', 0.6), (113.3, 'vuus', 0.8), (113.6, 'ruzgar', 4, 0.7), (114.2, 'billur', 0.5), (117.4, 'vuus', 1.0), (117.8, 'ugultu', 2.6, 0.8), (118.2, 'derin', 0.9), (119.9, 'vuus', 0.7), (120.8, 'yuksel', 0.7), (121.9, 'billur', 0.7), (122.7, 'vuus', 0.7)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.06), ("kadın,", 0.06, 0.38), ("Peygamber", 0.38, 1.02), ("Efendimiz", 1.02, 1.28), ("Aleyhissalatü", 1.28, 1.82), ("Vesselam’a", 1.82, 2.24),
    ("sordu,", 2.24, 2.56), ("dedi", 2.64, 2.78), ("ki:", 2.78, 2.98), ("“Ya", 3.02, 3.14), ("Resulallah,", 3.14, 3.58), ("kadınlar", 3.58, 4.32),
    ("evlerinde", 4.32, 4.96), ("oturur,", 4.96, 5.44), ("elbiselerinizi", 5.50, 6.30), ("dikerler,", 6.30, 6.88), ("yemeklerinizi", 7.04, 7.74), ("pişirirler,", 7.74, 8.32),
    ("çocuklarınıza", 8.56, 9.32), ("bakarlar,", 9.32, 9.88), ("onları", 9.98, 10.36), ("emzirirler,", 10.36, 11.08), ("karınlarında", 11.30, 11.90), ("taşırlar,", 11.90, 12.52),
    ("sırtlarında", 12.66, 13.30), ("taşırlar,", 13.30, 13.90), ("doyururlar,", 14.04, 14.78), ("yetiştirir,", 14.80, 15.42), ("büyütürler.", 15.42, 15.90), ("Erkekler", 16.16, 16.64),
    ("ise", 16.64, 16.88), ("seninle", 16.88, 17.40), ("cuma", 17.40, 17.58), ("namazına", 17.58, 18.10), ("gelirler,", 18.10, 18.48), ("cemaatle", 18.74, 19.20),
    ("namazlara", 19.20, 19.74), ("gelirler,", 19.74, 20.16), ("seninle", 20.38, 20.76), ("beraber", 20.76, 21.08), ("cihatlara", 21.08, 21.76), ("gelirler,", 21.76, 22.22),
    ("bizim", 22.56, 22.72), ("yapamadığımız", 22.72, 23.40), ("amelleri", 23.40, 24.04), ("yaparak", 24.04, 24.36), ("bundan", 24.36, 24.88), ("sevaplar", 24.88, 25.40),
    ("kazanırlar.", 25.40, 26.00), ("Kadınların", 26.16, 26.72), ("bu", 26.72, 27.00), ("ecirlerden", 27.00, 27.84), ("hissesi", 27.84, 28.58), ("var", 28.58, 28.72),
    ("mı?”", 28.72, 28.86), ("Resulullah", 28.86, 29.46), ("Aleyhisselatü", 29.46, 29.88), ("Vesselam", 29.88, 30.26), ("da", 30.26, 30.32), ("ona", 30.32, 30.46),
    ("diyor", 30.46, 30.68), ("ki:", 30.68, 30.92), ("“Beyi", 30.92, 31.42), ("evinden", 31.42, 32.06), ("çıkınca", 32.06, 32.86), ("evini", 32.86, 33.22),
    ("güzelce", 33.22, 33.78), ("idare", 33.78, 34.26), ("eden", 34.26, 34.46), ("kadına", 34.46, 34.96), ("eşinin", 34.96, 35.64), ("işlediği", 35.64, 36.52),
    ("her", 36.52, 36.90), ("hayrın", 36.90, 37.54), ("misliyle", 37.54, 38.36), ("sevabı", 38.36, 38.90), ("verilir.”", 38.90, 39.38), ("Yani", 39.44, 39.72),
    ("mesela", 39.72, 40.04), ("sen", 40.04, 40.40), ("cuma", 40.40, 40.72), ("kıldığında", 40.72, 41.34), ("eşine", 41.72, 42.28), ("de", 42.28, 42.44),
    ("“cuma", 42.44, 42.70), ("kıldı”", 42.70, 43.18), ("diye", 43.18, 43.42), ("amel", 43.42, 43.90), ("defterine", 43.90, 44.42), ("sevabı", 44.42, 44.92),
    ("yazılıyor.", 44.92, 45.38), ("Sen", 45.52, 45.76), ("Allah", 45.76, 46.12), ("için", 46.12, 46.44), ("bir", 46.44, 46.64), ("sadaka", 46.64, 47.00),
    ("verdin,", 47.00, 47.52), ("infak", 47.54, 48.06), ("verdin,", 48.06, 48.58), ("Allah", 48.60, 48.90), ("yolunda", 48.90, 49.54), ("bir", 49.54, 49.84),
    ("yoksula", 49.84, 50.38), ("yardım", 50.38, 50.66), ("ettin.", 50.66, 51.18), ("Eşinin", 51.20, 51.56), ("de", 51.56, 51.78), ("defterine", 51.78, 52.48),
    ("“yoksula", 52.48, 52.92), ("yardım", 52.92, 53.20), ("etti”", 53.20, 53.50), ("diye", 53.50, 53.74), ("yazılıyor.", 53.74, 54.24), ("Sen", 54.24, 54.58),
    ("gittin,", 54.58, 55.16), ("canınla", 55.16, 55.68), ("kanınla", 55.68, 56.18), ("cihat", 56.18, 56.44), ("ettin,", 56.44, 56.86), ("hatta", 56.86, 57.24),
    ("belki", 57.24, 57.40), ("şehit", 57.40, 57.88), ("oldun;", 57.88, 58.22), ("eşinin", 58.22, 58.72), ("de", 58.72, 58.98), ("defterine", 58.98, 59.60),
    ("aynı", 59.60, 60.00), ("ameller", 60.00, 60.52), ("yazılıyor.", 60.52, 61.16), ("Eğer", 61.36, 61.58), ("salihaysa,", 61.58, 62.62), ("eğer", 62.62, 63.02),
    ("isyankâr", 63.02, 63.76), ("değilse.", 63.76, 64.28), ("Bu", 64.36, 64.54), ("o", 64.54, 64.68), ("kadar", 64.68, 64.86), ("güzel", 64.86, 65.20),
    ("bir", 65.20, 65.42), ("hadis", 65.42, 65.74), ("ki", 65.74, 65.88), ("insanları,", 65.88, 66.80), ("eşleri", 66.80, 67.34), ("Allah", 67.34, 67.82),
    ("yolunda", 67.82, 68.46), ("birbiriyle", 68.46, 69.18), ("hayır", 69.18, 69.56), ("yarışına", 69.56, 70.16), ("girmeye", 70.16, 70.62), ("sevk", 70.62, 71.14),
    ("eder,", 71.14, 71.24), ("teşvik", 71.38, 71.72), ("eder.", 71.72, 71.90), ("O", 72.14, 72.30), ("yüzden", 72.30, 72.46), ("Üstad", 72.46, 72.74),
    ("diyor", 72.74, 73.02), ("ya:", 73.02, 73.20), ("“Ne", 73.20, 73.38), ("mutlu", 73.38, 73.78), ("o", 73.78, 73.88), ("kocaya", 73.88, 74.28),
    ("ki", 74.28, 74.48), ("hanımının", 74.48, 75.06), ("dindarlığına", 75.06, 76.00), ("bakar,", 76.00, 76.48), ("‘Bu", 76.54, 76.72), ("eşimi", 76.72, 77.04),
    ("ebedî", 77.04, 77.44), ("hayatta", 77.44, 77.82), ("kaybetmeyeyim’", 77.82, 78.76), ("der,", 78.76, 78.98), ("salih", 79.14, 79.78), ("olmaya", 79.78, 80.14),
    ("çalışır.", 80.14, 80.70), ("Ne", 80.70, 80.94), ("mutlu", 80.94, 81.40), ("o", 81.40, 81.50), ("kadına", 81.50, 81.92), ("ki", 81.92, 82.12),
    ("kocasının", 82.12, 82.84), ("dindarlığına", 82.84, 83.58), ("bakar,", 83.58, 83.92), ("ibadetlerine", 83.94, 84.66), ("bakar.", 84.66, 85.10), ("‘Ben", 85.16, 85.36),
    ("de", 85.36, 85.54), ("bu", 85.54, 85.68), ("ibadetleri", 85.68, 86.30), ("yapmazsam", 86.30, 86.96), ("o", 86.96, 87.22), ("cennete", 87.22, 87.60),
    ("giderken", 87.60, 88.00), ("ben", 88.00, 88.20), ("cehenneme", 88.20, 88.68), ("giderim.", 88.68, 89.08), ("Ebedî", 89.08, 89.48), ("hayatta", 89.48, 89.92),
    ("da", 89.92, 90.04), ("o", 90.04, 90.12), ("benim", 90.12, 90.36), ("eşim", 90.36, 90.74), ("olsun,", 90.74, 90.96), ("cennette", 91.14, 91.60),
    ("de", 91.60, 91.76), ("beraber", 91.76, 92.04), ("olalım’", 92.04, 92.56), ("der.", 92.56, 92.78), ("Birbirlerini", 93.04, 93.72), ("taklit", 93.72, 94.02),
    ("eder.”", 94.02, 94.20), ("Karşımıza", 94.46, 95.06), ("iki", 95.06, 95.22), ("tane", 95.22, 95.42), ("örnek", 95.42, 95.84), ("çıkıyor.", 95.84, 96.24),
    ("Evlendiği", 96.36, 96.94), ("zaman", 96.94, 97.16), ("birbirinin", 97.16, 97.84), ("ibadetini", 97.84, 98.60), ("arttıran", 98.60, 99.16), ("eş", 99.16, 99.32),
    ("modeli,", 99.32, 99.84), ("birbirini", 99.84, 100.34), ("daha", 100.34, 100.54), ("iyi", 100.54, 100.88), ("bir", 100.88, 101.04), ("kul", 101.04, 101.30),
    ("hâline", 101.30, 101.70), ("getiren", 101.70, 102.06), ("eş", 102.06, 102.32), ("modeli.", 102.32, 102.80), ("Bir", 102.80, 102.92), ("de", 102.92, 103.04),
    ("birbirini", 103.04, 103.70), ("cehenneme", 103.70, 104.52), ("itmeye", 104.52, 105.00), ("çalışan,", 105.00, 105.58), ("cehennemlerine", 105.64, 106.30), ("odun", 106.30, 106.84),
    ("taşıyan,", 106.84, 107.28), ("birbirlerinin", 107.36, 108.00), ("ibadetlerini", 108.00, 108.96), ("zayıflattıran,", 108.96, 109.68), ("birbirini", 109.74, 110.08), ("dünyaya", 110.08, 110.56),
    ("sevk", 110.56, 110.90), ("ettiren", 110.90, 111.24), ("eş", 111.24, 111.64), ("modeli.", 111.64, 112.18), ("Bir", 112.20, 112.40), ("de", 112.40, 112.50),
    ("arada", 112.50, 112.72), ("kalanlar", 112.72, 113.24), ("var.", 113.24, 113.46), ("Müslüman", 113.62, 114.16), ("olduğu", 114.16, 114.38), ("hâlde", 114.38, 114.98),
    ("evlenmeden", 114.98, 115.72), ("önce", 115.72, 116.12), ("Allah", 116.12, 116.58), ("yolunda", 116.58, 117.08), ("koştururken", 117.08, 117.78), ("evlendikten", 117.78, 118.64),
    ("sonra", 118.64, 118.94), ("dünyaya", 118.94, 119.60), ("dalanlar.", 119.60, 120.12), ("Rabbim", 120.30, 120.82), ("gafletin", 120.82, 121.46), ("her", 121.46, 121.60),
    ("türlüsünden", 121.60, 122.16), ("bizleri", 122.16, 122.54), ("korusun.", 122.54, 123.00),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.98, "Bir kadın, [Peygamber Efendimiz] Aleyhissalatü Vesselam’a sordu, dedi ki:"),
    (3.02, 5.46, "“Ya Resulallah, kadınlar [evlerinde] oturur,"),
    (5.5, 8.4, "[elbiselerinizi] dikerler, [yemeklerinizi] pişirirler,"),
    (8.56, 11.1, "[çocuklarınıza] bakarlar, onları emzirirler,"),
    (11.3, 13.9, "[karınlarında] taşırlar, [sırtlarında] taşırlar,"),
    (14.04, 16.1, "doyururlar, yetiştirir, [büyütürler.]"),
    (16.16, 18.6, "Erkekler ise seninle [cuma namazına] gelirler,"),
    (18.74, 20.25, "[cemaatle] namazlara gelirler,"),
    (20.38, 22.4, "seninle beraber [cihatlara] gelirler,"),
    (22.56, 26.0, "bizim yapamadığımız amelleri yaparak bundan [sevaplar] kazanırlar."),
    (26.16, 28.84, "Kadınların bu ecirlerden [hissesi var mı?”]"),
    (28.86, 30.9, "[Resulullah] Aleyhisselatü Vesselam da ona diyor ki:"),
    (30.92, 34.7, "“Beyi evinden çıkınca [evini güzelce idare eden] kadına"),
    (34.96, 39.3, "eşinin işlediği [her hayrın] misliyle [sevabı verilir.”]"),
    (39.44, 41.3, "Yani mesela sen [cuma] kıldığında"),
    (41.72, 45.4, "eşine de “cuma kıldı” diye amel defterine [sevabı yazılıyor.]"),
    (45.52, 48.4, "Sen Allah için bir [sadaka] verdin, infak verdin,"),
    (48.6, 51.15, "Allah yolunda bir [yoksula] yardım ettin."),
    (51.2, 54.15, "Eşinin de defterine [“yoksula yardım etti”] diye yazılıyor."),
    (54.24, 56.8, "Sen gittin, canınla kanınla [cihat] ettin,"),
    (56.86, 58.2, "hatta belki [şehit] oldun;"),
    (58.22, 61.1, "eşinin de defterine [aynı ameller] yazılıyor."),
    (61.36, 64.2, "Eğer [salihaysa,] eğer isyankâr değilse."),
    (64.36, 67.3, "Bu o kadar güzel bir hadis ki insanları, [eşleri]"),
    (67.34, 70.6, "Allah yolunda birbiriyle [hayır yarışına] girmeye"),
    (70.62, 72.1, "sevk eder, teşvik eder."),
    (72.14, 74.4, "O yüzden Üstad diyor ya: “[Ne mutlu o kocaya] ki"),
    (74.48, 76.5, "hanımının [dindarlığına] bakar,"),
    (76.54, 78.95, "‘Bu eşimi [ebedî hayatta] kaybetmeyeyim’ der,"),
    (79.14, 80.65, "[salih] olmaya çalışır."),
    (80.7, 83.9, "[Ne mutlu o kadına] ki kocasının dindarlığına bakar,"),
    (83.94, 85.1, "ibadetlerine bakar."),
    (85.16, 87.98, "‘Ben de bu ibadetleri yapmazsam o [cennete] giderken"),
    (88.0, 89.05, "ben [cehenneme] giderim."),
    (89.08, 91.1, "Ebedî hayatta da o [benim eşim] olsun,"),
    (91.14, 92.95, "cennette de [beraber] olalım’ der."),
    (93.04, 94.4, "Birbirlerini taklit eder.”"),
    (94.46, 96.3, "Karşımıza [iki tane örnek] çıkıyor."),
    (96.36, 99.8, "Evlendiği zaman birbirinin [ibadetini arttıran] eş modeli,"),
    (99.84, 102.75, "birbirini daha [iyi bir kul] hâline getiren eş modeli."),
    (102.8, 105.6, "Bir de birbirini [cehenneme] itmeye çalışan,"),
    (105.64, 107.3, "cehennemlerine [odun taşıyan,]"),
    (107.36, 109.7, "birbirlerinin ibadetlerini [zayıflattıran,]"),
    (109.74, 112.1, "birbirini [dünyaya] sevk ettiren eş modeli."),
    (112.2, 113.6, "Bir de [arada kalanlar] var."),
    (113.62, 117.7, "Müslüman olduğu hâlde evlenmeden önce [Allah yolunda] koştururken"),
    (117.78, 120.0, "evlendikten sonra [dünyaya dalanlar.]"),
    (120.3, 123.1, "Rabbim [gafletin] her türlüsünden bizleri korusun."),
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
