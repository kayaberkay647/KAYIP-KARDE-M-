#!/usr/bin/env python3
"""BİR AY İÇİNDE ÖLECEKSİN — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Karısıyla kavga etmekten bunalan bir adam bir âlime danışır; aldığı cevap evindeki kavgayı bitirir. Eski bir Anadolu köyünde, avluda, köy yolunda, bahçede ve tepede geçer. Âlim yalnız arkadan görünür, yüzü hiç gösterilmez. Azrail aleyhisselam gösterilmez. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 119.5           # kaynak 119.7 sn; son söz 119.2'de biter
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 120.9     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'vuus', 0.4), (0.3, 'titre', 0.4), (0.9, 'titre', 0.35), (2.1, 'derin', 0.5), (3.7, 'vuus', 0.5), (4.2, 'derin', 0.4), (5.1, 'vuus', 0.4), (5.3, 'ruzgar', 3.6, 0.3), (6.8, 'vuus', 0.4), (7.2, 'billur', 0.35), (9.0, 'vuus', 0.4), (11.9, 'vuus', 0.4), (12.3, 'cik', 0.4), (14.3, 'vuus', 0.5), (15.0, 'yuksel', 0.4), (16.2, 'vuus', 0.5), (16.9, 'damla', 0.7), (17.3, 'derin', 0.5), (18.2, 'vuus', 0.4), (20.6, 'vuus', 0.4), (21.2, 'yuksel', 0.6), (21.6, 'ruzgar', 2.0, 0.5), (23.2, 'vuus', 0.4), (23.5, 'derin', 0.6), (24.1, 'vuus', 0.6), (24.4, 'ugultu', 3.0, 0.45), (25.3, 'derin', 0.8), (27.5, 'vuus', 0.5), (27.8, 'kalp', 0.8), (28.5, 'kalp', 0.8), (29.1, 'vuus', 0.4), (31.4, 'vuus', 0.4), (32.5, 'yuksel', 0.4), (33.9, 'vuus', 0.5), (35.5, 'vuus', 0.4), (36.1, 'billur', 0.5), (37.7, 'vuus', 0.5), (37.9, 'kapi', 0.5), (39.3, 'derin', 0.5), (40.1, 'vuus', 0.6), (40.6, 'titre', 0.5), (42.0, 'vuus', 0.4), (42.5, 'titre', 0.35), (43.2, 'billur', 0.4), (44.4, 'vuus', 0.4), (45.0, 'billur', 0.35), (47.4, 'vuus', 0.4), (47.9, 'damla', 0.5), (48.6, 'vuus', 0.4), (48.9, 'tik', 0.4), (49.2, 'tik', 0.4), (49.5, 'tik', 0.4), (49.65, 'vuus', 0.4), (50.45, 'vuus', 0.4), (50.6, 'billur', 0.4), (51.2, 'vuus', 0.4), (52.5, 'vuus', 0.4), (55.0, 'vuus', 0.5), (55.4, 'ruzgar', 1.6, 0.3), (56.7, 'vuus', 0.5), (57.2, 'yuksel', 0.6), (57.9, 'billur', 0.5), (58.9, 'vuus', 0.4), (60.2, 'sayfa', 0.5), (60.9, 'cik', 0.6), (61.6, 'vuus', 0.4), (62.6, 'derin', 0.4), (63.8, 'vuus', 0.4), (64.0, 'ruzgar', 1.4, 0.4), (65.1, 'vuus', 0.4), (66.8, 'cik', 0.4), (68.05, 'vuus', 0.4), (68.4, 'cik', 0.6), (69.1, 'vuus', 0.4), (70.6, 'vuus', 0.6), (72.9, 'vuus', 0.4), (73.95, 'vuus', 0.4), (77.7, 'vuus', 0.4), (79.8, 'vuus', 0.5), (80.2, 'yuksel', 0.5), (80.8, 'billur', 0.4), (81.95, 'vuus', 0.4), (83.0, 'billur', 0.5), (84.9, 'vuus', 0.4), (86.4, 'cik', 0.4), (88.3, 'vuus', 0.5), (91.0, 'vuus', 0.5), (91.4, 'yuksel', 0.6), (92.6, 'billur', 0.6), (93.25, 'vuus', 0.5), (94.8, 'titre', 0.5), (95.5, 'titre', 0.4), (96.4, 'vuus', 0.5), (96.8, 'ruzgar', 2.6, 0.5), (99.6, 'vuus', 0.4), (100.2, 'derin', 0.6), (101.5, 'yuksel', 0.6), (102.05, 'vuus', 0.5), (102.6, 'ruzgar', 2.6, 0.25), (105.55, 'vuus', 0.4), (107.4, 'vuus', 0.5), (108.8, 'yuksel', 0.5), (109.75, 'vuus', 0.6), (110.4, 'yuksel', 0.7), (111.7, 'billur', 0.7), (112.6, 'vuus', 0.5), (114.0, 'billur', 0.4), (115.4, 'vuus', 0.5), (115.7, 'derin', 0.6), (116.6, 'billur', 0.5), (117.5, 'vuus', 0.4), (118.4, 'yuksel', 0.5), (119.3, 'vuus', 0.5)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.20), ("adam,", 0.20, 0.44), ("karısıyla", 0.44, 1.08), ("çok", 1.08, 1.32), ("fazla", 1.32, 1.60), ("kavga", 1.60, 2.12),
    ("etmekten", 2.12, 2.68), ("dolayı", 2.68, 3.10), ("bunalmıştı.", 3.10, 3.76), ("Karısını", 3.80, 4.18), ("boşamak", 4.18, 4.66), ("istiyordu.", 4.66, 5.14),
    ("Gidip", 5.20, 5.59), ("bunu", 5.59, 5.91), ("çok", 5.91, 6.17), ("büyük", 6.17, 6.56), ("bir", 6.56, 6.82), ("âlim", 6.82, 7.15),
    ("olan", 7.15, 7.47), ("bir", 7.64, 7.85), ("şeyhe", 7.85, 8.17), ("sormak", 8.17, 8.55), ("istedi.", 8.55, 8.97), ("Huzuruna", 9.10, 9.54),
    ("vardı,", 9.54, 9.82), ("dedi", 9.82, 10.10), ("ki:", 10.10, 10.30), ("“Ya", 10.30, 10.42), ("Efendi", 10.42, 10.84), ("Hazretleri,", 10.84, 11.38),
    ("böyle", 11.38, 11.70), ("böyle…", 11.70, 11.96), ("Bir", 11.96, 12.16), ("hafta", 12.16, 12.47), ("içinde", 12.47, 12.83), ("hanımı", 12.83, 13.19),
    ("boşamak", 13.19, 13.60), ("istiyorum.", 13.60, 14.16), ("Belki", 14.38, 14.70), ("cenneti", 14.70, 15.08), ("kazanırım", 15.08, 15.56), ("diye", 15.56, 15.72),
    ("sabrettim", 15.72, 16.32), ("ama", 16.32, 16.46), ("artık", 16.46, 16.72), ("hayat", 16.72, 17.02), ("bana", 17.02, 17.22), ("zehir", 17.22, 17.56),
    ("olmaya", 17.56, 17.86), ("başladı.", 17.86, 18.18), ("Tahammül", 18.24, 18.60), ("edemiyorum.", 18.60, 19.08), ("Boşamak", 19.10, 19.54), ("istiyorum,", 19.54, 19.80),
    ("ne", 19.80, 19.98), ("dersiniz?”", 19.98, 20.42), ("Âlim", 20.66, 21.02), ("zat", 21.02, 21.24), ("hayretle", 21.24, 21.96), ("şöyle", 21.96, 22.32),
    ("bir", 22.32, 22.54), ("şey", 22.54, 22.72), ("söyledi:", 22.72, 23.26), ("“Şaşılacak", 23.26, 23.88), ("şey!", 23.88, 24.20), ("Bir", 24.20, 24.51),
    ("ay", 24.51, 24.75), ("içinde", 24.75, 25.29), ("ölecek", 25.29, 25.84), ("bir", 25.98, 26.15), ("adamın", 26.15, 26.45), ("söylediği", 26.45, 26.89),
    ("söze", 26.89, 27.10), ("bakın!”", 27.10, 27.45), ("Adamın", 27.60, 28.16), ("beti", 28.16, 28.40), ("benzi", 28.40, 28.72), ("attı.", 28.72, 29.18),
    ("“Kalp", 29.18, 29.52), ("gözü", 29.52, 29.76), ("açık", 29.76, 29.94), ("olan", 29.94, 30.20), ("böyle", 30.20, 30.48), ("büyük", 30.48, 30.84),
    ("bir", 30.84, 30.98), ("âlim", 30.98, 31.46), ("bunu", 31.46, 31.66), ("söylediyse", 31.66, 32.44), ("bir", 32.44, 32.68), ("bildiği", 32.68, 33.02),
    ("var", 33.02, 33.18), ("demek", 33.18, 33.44), ("ki”", 33.44, 33.64), ("dedi.", 33.64, 33.82), ("Hemen", 33.94, 34.30), ("evine", 34.30, 34.64),
    ("gitti;", 34.64, 34.88), ("kendini", 34.88, 35.64), ("tövbeye,", 35.64, 36.16), ("ibadete", 36.16, 36.84), ("adamaya", 36.84, 37.18), ("başladı.", 37.18, 37.58),
    ("Karısı", 37.74, 38.04), ("geldi,", 38.04, 38.36), ("karısı", 38.36, 38.76), ("onu", 38.76, 38.92), ("görünce", 38.92, 39.30), ("şeytan", 39.30, 39.70),
    ("görmüş", 39.70, 40.12), ("gibi", 40.12, 40.32), ("bir", 40.32, 40.50), ("anda", 40.50, 40.66), ("kavga", 40.66, 41.14), ("etmeye", 41.14, 41.48),
    ("başladı.", 41.48, 41.90), ("Ne", 42.06, 42.18), ("kadar", 42.18, 42.40), ("kavga", 42.40, 42.74), ("etmeye", 42.74, 43.02), ("çalışsa", 43.02, 43.42),
    ("da", 43.42, 43.58), ("adam", 43.58, 44.00), ("dedi", 44.00, 44.22), ("ki:", 44.22, 44.42), ("“Ya", 44.42, 44.57), ("hanım,", 44.57, 44.84),
    ("üç", 44.84, 44.95), ("günlük", 44.95, 45.22), ("dünya,", 45.22, 45.49), ("boş", 45.49, 45.64), ("ver,", 45.64, 45.83), ("halledilir", 45.96, 46.62),
    ("bir", 46.62, 46.72), ("şekilde,", 46.72, 46.96), ("olur.”", 46.96, 47.26), ("Adam", 47.44, 47.62), ("sürekli", 47.62, 48.04), ("ağlıyor,", 48.04, 48.62),
    ("zikir", 48.68, 49.18), ("çekiyor,", 49.18, 49.54), ("namaz", 49.70, 50.12), ("kılıyor,", 50.12, 50.48), ("tövbe", 50.50, 50.78), ("ediyordu.", 50.78, 51.16),
    ("Kadın", 51.30, 51.60), ("birkaç", 51.60, 51.88), ("gün", 51.88, 52.06), ("daha", 52.06, 52.24), ("denedi", 52.24, 52.58), ("ama", 52.58, 52.74),
    ("baktı", 52.74, 53.06), ("ki", 53.06, 53.20), ("kocası", 53.20, 53.56), ("eskisi", 53.56, 54.06), ("gibi", 54.06, 54.26), ("kavga", 54.26, 54.64),
    ("etmiyor.", 54.64, 55.00), ("O", 55.12, 55.36), ("da", 55.36, 55.44), ("yelkenlerini", 55.44, 56.00), ("suya", 56.00, 56.36), ("indirdi.", 56.36, 56.74),
    ("Ve", 56.74, 57.02), ("bir", 57.02, 57.18), ("anda", 57.18, 57.42), ("evde", 57.42, 57.92), ("güllük", 57.92, 58.38), ("gülistanlık", 58.38, 58.94),
    ("bir", 58.94, 59.06), ("ortam", 59.06, 59.38), ("olmaya", 59.38, 59.68), ("başladı.", 59.68, 60.10), ("Nihayet", 60.26, 60.78), ("30", 60.78, 60.96),
    ("gün", 60.96, 61.24), ("doldu.", 61.24, 61.62), ("Adam", 61.64, 61.94), ("bekledi", 61.94, 62.46), ("ki", 62.46, 62.52), ("Azrail", 62.52, 62.86),
    ("aleyhisselam", 62.86, 63.38), ("gelsin.", 63.38, 63.86), ("Ne", 63.88, 64.08), ("gelen", 64.08, 64.28), ("vardı", 64.28, 64.54), ("ne", 64.54, 64.78),
    ("giden.", 64.78, 65.00), ("“Herhalde”", 65.12, 65.62), ("dedi,", 65.62, 65.82), ("“ilk", 65.82, 66.00), ("gün", 66.00, 66.24), ("sayılmaz,", 66.24, 66.80),
    ("bir", 66.80, 67.06), ("gün", 67.06, 67.22), ("daha", 67.22, 67.38), ("bekleyelim.”", 67.38, 68.00), ("31.", 68.12, 68.48), ("gün", 68.82, 68.94),
    ("oldu;", 68.94, 69.18), ("ne", 69.18, 69.56), ("gelen", 69.56, 69.82), ("var", 69.82, 70.06), ("ne", 70.06, 70.22), ("giden.", 70.22, 70.48),
    ("Telaşla", 70.66, 71.18), ("Efendi", 71.18, 71.68), ("Hazretleri’nin", 71.68, 72.32), ("yanına", 72.32, 72.62), ("gitti.", 72.62, 72.82), ("Durumu", 73.06, 73.44),
    ("anlattı.", 73.44, 74.00), ("Efendi", 74.00, 74.16), ("Hazretleri", 74.16, 74.70), ("dedi", 74.70, 74.86), ("ki:", 74.86, 75.00), ("“Onu", 75.00, 75.23),
    ("bırak", 75.23, 75.50), ("da", 75.50, 75.63), ("evde", 75.63, 75.86), ("durumlar", 75.86, 76.26), ("nasıl?", 76.26, 76.58), ("Kavga", 76.70, 76.95),
    ("ediyor", 76.95, 77.24), ("musunuz?”", 77.24, 77.66), ("Adam", 77.78, 77.98), ("dedi:", 77.98, 78.14), ("“Hayır,", 78.14, 78.40), ("kavga", 78.40, 79.02),
    ("diye", 79.02, 79.14), ("bir", 79.14, 79.26), ("şey", 79.26, 79.42), ("kalmadı.", 79.42, 79.90), ("Evde", 79.90, 80.20), ("güllük", 80.20, 80.60),
    ("gülistanlık", 80.60, 81.22), ("bir", 81.22, 81.32), ("ortam", 81.32, 81.64), ("var.”", 81.64, 81.80), ("“İşte", 82.00, 82.30), ("evladım”", 82.30, 82.92),
    ("dedi,", 82.92, 83.16), ("“ben", 83.16, 83.40), ("bu", 83.40, 83.66), ("yüzden", 83.66, 83.96), ("sana", 83.96, 84.22), ("öyle", 84.22, 84.48),
    ("demiştim.”", 84.48, 84.98), ("“Peki", 84.98, 85.22), ("efendim”", 85.22, 85.52), ("dedi,", 85.52, 85.88), ("“yalan", 85.88, 86.34), ("olmadı", 86.34, 86.70),
    ("mı?", 86.70, 86.80), ("Bir", 86.80, 86.97), ("ay", 86.97, 87.09), ("içinde", 87.09, 87.38), ("öleceksin", 87.38, 87.80), ("dediniz.”", 87.80, 88.21),
    ("Âlim", 88.36, 88.56), ("zat", 88.56, 88.73), ("dedi", 88.73, 88.93), ("ki:", 88.93, 89.09), ("“Ben", 89.18, 89.32), ("sana", 89.32, 89.56),
    ("bir", 89.56, 89.80), ("ay", 89.80, 90.04), ("içinde", 90.04, 90.30), ("öleceksin", 90.30, 90.76), ("dedim", 90.76, 91.06), ("ama", 91.06, 91.36),
    ("hangi", 91.36, 91.80), ("ay", 91.80, 91.94), ("içinde", 91.94, 92.22), ("öleceğini", 92.22, 92.64), ("söylemedim", 92.64, 93.06), ("ki.", 93.06, 93.28),
    ("Bak", 93.32, 93.50), ("evladım”", 93.50, 93.96), ("dedi,", 93.96, 94.18), ("“kavga", 94.18, 94.82), ("iki", 94.82, 95.12), ("diri", 95.12, 95.56),
    ("arasında", 95.56, 96.00), ("olur.", 96.00, 96.28), ("Sen", 96.50, 96.72), ("öleceğini", 96.72, 97.38), ("düşününce", 97.38, 98.08), ("fâni", 98.08, 98.74),
    ("olduğunu", 98.74, 98.90), ("anladın", 98.90, 99.66), ("ve", 99.66, 99.82), ("dünya", 99.82, 100.24), ("cihetiyle,", 100.24, 100.70), ("nefsin", 100.70, 101.12),
    ("cihetiyle", 101.12, 101.60), ("öldün.", 101.60, 102.02), ("Ölüyle", 102.14, 102.52), ("kimse", 102.52, 102.74), ("kavga", 102.74, 103.18), ("etmez", 103.18, 103.48),
    ("evladım,", 103.48, 103.92), ("ölü", 103.92, 104.20), ("de", 104.20, 104.30), ("kimseyle", 104.30, 104.68), ("kavga", 104.68, 105.08), ("edemez.”", 105.08, 105.50),
    ("Adam", 105.62, 105.88), ("sordu:", 105.88, 106.26), ("“Peki", 106.26, 106.74), ("aynı", 106.74, 107.14), ("şeyi", 107.14, 107.44), ("eşim", 107.44, 107.88),
    ("de", 107.88, 107.98), ("yaparsa,", 107.98, 108.44), ("o", 108.44, 108.72), ("da", 108.72, 108.88), ("ölürse", 108.88, 109.30), ("ne", 109.30, 109.46),
    ("olur?”", 109.46, 109.64), ("“İkiniz", 109.82, 110.20), ("de", 110.20, 110.30), ("ölürseniz", 110.30, 111.10), ("onun", 111.10, 111.46), ("adı", 111.46, 111.74),
    ("aşk", 111.74, 112.18), ("olur”", 112.18, 112.42), ("dedi.", 112.42, 112.66), ("Rabbim", 112.66, 113.34), ("yuvalarımıza", 113.34, 114.00), ("huzur", 114.02, 114.32),
    ("ve", 114.32, 114.46), ("saadet", 114.46, 114.92), ("versin,", 114.92, 115.44), ("şeytanın", 115.44, 116.18), ("memnun", 116.18, 116.56), ("olacağı", 116.56, 117.08),
    ("her", 117.08, 117.24), ("türlü", 117.24, 117.56), ("kavgadan", 117.56, 117.98), ("yuvalarımızı", 117.98, 118.76), ("korusun.", 118.76, 119.24),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.1, "Bir adam, karısıyla [çok fazla kavga]"),
    (2.12, 3.76, "etmekten dolayı [bunalmıştı.]"),
    (3.8, 5.16, "Karısını [boşamak] istiyordu."),
    (5.2, 7.62, "Gidip bunu [çok büyük bir âlim] olan"),
    (7.64, 9.06, "bir şeyhe sormak istedi."),
    (9.1, 10.26, "Huzuruna vardı, dedi ki:"),
    (10.3, 11.92, "“Ya Efendi Hazretleri, böyle böyle…"),
    (11.96, 14.3, "Bir hafta içinde hanımı [boşamak] istiyorum."),
    (14.38, 16.28, "Belki cenneti kazanırım diye [sabrettim]"),
    (16.32, 18.2, "ama artık hayat bana [zehir] olmaya başladı."),
    (18.24, 19.06, "Tahammül edemiyorum."),
    (19.1, 20.6, "Boşamak istiyorum, [ne dersiniz?]”"),
    (20.66, 23.2, "Âlim zat hayretle şöyle bir şey söyledi:"),
    (23.26, 24.16, "“[Şaşılacak şey!]"),
    (24.2, 25.94, "[Bir ay içinde ölecek]"),
    (25.98, 27.54, "bir adamın söylediği söze bakın!”"),
    (27.6, 29.1, "Adamın [beti benzi attı.]"),
    (29.18, 31.42, "“Kalp gözü açık olan böyle büyük bir âlim"),
    (31.46, 33.86, "bunu söylediyse [bir bildiği var] demek ki” dedi."),
    (33.94, 35.6, "Hemen evine gitti; kendini"),
    (35.64, 37.68, "[tövbeye, ibadete] adamaya başladı."),
    (37.74, 39.26, "Karısı geldi, karısı onu görünce"),
    (39.3, 40.62, "şeytan görmüş gibi bir anda"),
    (40.66, 41.98, "[kavga etmeye] başladı."),
    (42.06, 44.38, "Ne kadar kavga etmeye çalışsa da adam dedi ki:"),
    (44.42, 45.92, "“Ya hanım, [üç günlük dünya,] boş ver,"),
    (45.96, 47.36, "halledilir bir şekilde, olur.”"),
    (47.44, 48.64, "Adam sürekli [ağlıyor,]"),
    (48.68, 49.66, "[zikir] çekiyor,"),
    (49.7, 50.46, "[namaz] kılıyor,"),
    (50.5, 51.24, "[tövbe] ediyordu."),
    (51.3, 52.54, "Kadın birkaç gün daha denedi"),
    (52.58, 55.08, "ama baktı ki kocası eskisi gibi [kavga etmiyor.]"),
    (55.12, 56.7, "O da [yelkenlerini suya indirdi.]"),
    (56.74, 58.9, "Ve bir anda evde [güllük gülistanlık]"),
    (58.94, 60.2, "bir ortam olmaya başladı."),
    (60.26, 61.6, "Nihayet [30 gün] doldu."),
    (61.64, 63.84, "Adam bekledi ki [Azrail aleyhisselam] gelsin."),
    (63.88, 65.08, "Ne gelen vardı ne giden."),
    (65.12, 66.76, "“Herhalde” dedi, “ilk gün sayılmaz,"),
    (66.8, 68.06, "[bir gün daha] bekleyelim.”"),
    (68.12, 69.14, "[31. gün] oldu;"),
    (69.18, 70.6, "ne gelen var ne giden."),
    (70.66, 73.02, "Telaşla Efendi Hazretleri’nin yanına gitti."),
    (73.06, 73.94, "Durumu anlattı."),
    (74.0, 74.96, "Efendi Hazretleri dedi ki:"),
    (75.0, 76.68, "“Onu bırak da [evde durumlar nasıl?]"),
    (76.7, 77.72, "[Kavga] ediyor musunuz?”"),
    (77.78, 79.86, "Adam dedi: “Hayır, [kavga diye bir şey kalmadı.]"),
    (79.9, 81.94, "Evde [güllük gülistanlık] bir ortam var.”"),
    (82.0, 83.12, "“İşte evladım” dedi,"),
    (83.16, 84.94, "“ben [bu yüzden] sana öyle demiştim.”"),
    (84.98, 86.76, "“Peki efendim” dedi, “[yalan olmadı mı?]"),
    (86.8, 88.3, "Bir ay içinde öleceksin dediniz.”"),
    (88.36, 89.14, "Âlim zat dedi ki:"),
    (89.18, 91.02, "“Ben sana bir ay içinde öleceksin dedim"),
    (91.06, 93.26, "ama [hangi ay] içinde öleceğini söylemedim ki."),
    (93.32, 94.14, "Bak evladım” dedi,"),
    (94.18, 96.44, "“kavga [iki diri] arasında olur."),
    (96.5, 98.04, "Sen öleceğini düşününce"),
    (98.08, 99.62, "[fâni] olduğunu anladın"),
    (99.66, 102.08, "ve dünya cihetiyle, [nefsin cihetiyle] öldün."),
    (102.14, 103.88, "[Ölüyle] kimse kavga etmez evladım,"),
    (103.92, 105.56, "ölü de kimseyle kavga edemez.”"),
    (105.62, 107.4, "Adam sordu: “Peki aynı şeyi"),
    (107.44, 109.76, "[eşim de] yaparsa, o da ölürse ne olur?”"),
    (109.82, 111.06, "“[İkiniz de] ölürseniz"),
    (111.1, 112.6, "onun adı [aşk] olur” dedi."),
    (112.66, 114.0, "Rabbim yuvalarımıza"),
    (114.02, 115.4, "[huzur ve saadet] versin,"),
    (115.44, 117.52, "şeytanın memnun olacağı her türlü"),
    (117.56, 119.3, "[kavgadan] yuvalarımızı korusun."),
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
