#!/usr/bin/env python3
"""BİR BABANIN EN ZOR İMTİHANI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hz. İbrahim’in ve Hz. İsmail’in kurban imtihanı. Peygamberler ve Hacer annemiz yalnız arkadan ve nurla, melekler yalnız ışık olarak gösterildi. Bıçak çocuğa hiç yaklaştırılmadan mermer ve taşla anlatıldı. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 128.2           # kaynak 128.7 sn
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 129.9     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.3, 'vuus', 0.1), (2.3, 'billur', 0.14), (6.2, 'yuksel', 0.12), (11.0, 'billur', 0.16), (12.4, 'yuksel', 0.12), (15.1, 'tik', 0.14), (15.7, 'tik', 0.14), (16.3, 'tik', 0.14), (18.1, 'billur', 0.2), (22.3, 'vuus', 0.16), (22.9, 'billur', 0.2), (29.5, 'in', 0.12), (31.2, 'derin', 0.18), (33.2, 'ruzgar', 2.4, 0.1), (42.0, 'vuus', 0.18), (42.35, 'cik', 0.2), (45.6, 'billur', 0.14), (47.6, 'derin', 0.16), (55.1, 'vuus', 0.18), (55.8, 'cik', 0.2), (57.8, 'derin', 0.16), (65.9, 'vuus', 0.18), (66.3, 'cik', 0.22), (68.2, 'kalp', 0.2), (69.1, 'damla', 0.22), (73.5, 'billur', 0.14), (77.2, 'damla', 0.26), (81.6, 'billur', 0.16), (90.8, 'billur', 0.16), (94.8, 'kalp', 0.2), (95.9, 'kalp', 0.2), (97.5, 'yuksel', 0.12), (100.2, 'vuus', 0.12), (101.1, 'vuus', 0.12), (107.3, 'cik', 0.24), (109.6, 'billur', 0.14), (112.3, 'yuksel', 0.2), (113.2, 'billur', 0.2), (117.0, 'billur', 0.22), (121.3, 'billur', 0.18), (125.8, 'yuksel', 0.12)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Hz.", 0.00, 0.52), ("İbrahim:", 0.52, 0.96), ("“Allah’ım", 1.10, 1.62), ("bana", 1.62, 1.94), ("bir", 1.94, 2.22), ("erkek", 2.22, 2.66),
    ("çocuk", 2.66, 2.90), ("verirsen,", 2.90, 3.56), ("onu", 3.56, 3.86), ("sana", 3.86, 4.16), ("kurban", 4.16, 4.68), ("edeceğim.”", 4.68, 5.08),
    ("Hz.", 5.16, 5.46), ("İsmail", 5.46, 5.70), ("doğdu", 5.70, 5.94), ("mu?", 5.94, 6.08), ("Yedi", 6.08, 6.56), ("yıl", 6.56, 6.90),
    ("geçti,", 6.90, 7.44), ("verdiği", 7.46, 7.98), ("sözü", 7.98, 8.32), ("unuttu.", 8.32, 8.70), ("Ve", 8.78, 9.02), ("bir", 9.02, 9.18),
    ("gün", 9.18, 9.38), ("rüyasında", 9.38, 9.82), ("Cenâb-ı", 9.82, 10.54), ("Hak", 10.54, 10.68), ("şöyle", 10.69, 10.94), ("söylüyor", 10.94, 11.42),
    ("melekler", 11.42, 11.80), ("vasıtasıyla:", 11.80, 12.20), ("“Ey", 12.30, 12.50), ("İbrahim,", 12.50, 13.10), ("verdiğin", 13.10, 13.92), ("sözü", 13.92, 14.30),
    ("yerine", 14.30, 14.62), ("getir.”", 14.62, 14.82), ("Üç", 15.06, 15.30), ("gün", 15.30, 15.56), ("peş", 15.56, 15.84), ("peşe", 15.84, 16.00),
    ("görüyor", 16.00, 16.32), ("bu", 16.32, 16.40), ("rüyayı", 16.40, 16.64), ("ve", 16.64, 16.88), ("bunun", 16.88, 17.16), ("rüya", 17.16, 17.52),
    ("olmadığını,", 17.52, 18.00), ("vahiy", 18.12, 18.40), ("olduğunu", 18.40, 18.68), ("anlıyor.", 18.68, 19.26), ("Yedi", 19.32, 19.64), ("yaşındaki", 19.64, 20.22),
    ("İsmail’in", 20.22, 21.04), ("elinden", 21.04, 21.46), ("tutuyor,", 21.46, 21.98), ("bayramlıkları", 22.10, 22.92), ("giydiriyor.", 22.92, 23.40), ("“Ey", 23.50, 23.78),
    ("İsmail,", 23.78, 24.32), ("seni", 24.32, 24.80), ("gezmeye", 24.80, 25.32), ("götüreyim", 25.32, 25.86), ("mi?”", 25.86, 25.98), ("“Olur", 25.99, 26.46),
    ("baba”", 26.46, 26.58), ("diyor.", 26.58, 26.88), ("Elinden", 27.00, 27.52), ("tutuyor,", 27.52, 27.98), ("tam", 27.98, 28.16), ("giderlerken", 28.16, 28.82),
    ("Hacer", 28.82, 29.22), ("annemiz", 29.22, 29.60), ("şüpheleniyor.", 29.60, 30.08), ("Peşlerine", 30.18, 30.62), ("takılıyor.", 30.62, 31.02), ("Şeytan,", 31.16, 31.70),
    ("Hacer", 31.70, 32.00), ("annemize", 32.00, 32.38), ("musallat", 32.38, 32.90), ("oluyor.", 32.90, 33.02), ("Kulağına", 33.08, 33.38), ("diyor", 33.38, 33.54),
    ("ki:", 33.54, 33.72), ("“Ey", 33.72, 33.98), ("Hacer,", 33.98, 34.42), ("senin", 34.42, 34.86), ("kocan", 34.86, 35.40), ("İbrahim,", 35.40, 35.80),
    ("biricik", 35.80, 36.52), ("oğlun", 36.52, 36.86), ("İsmail’i", 36.86, 37.58), ("kesmeye", 37.58, 38.04), ("götürüyor.”", 38.04, 38.46), ("Biz", 38.60, 38.76),
    ("olsak", 38.76, 39.14), ("ne", 39.14, 39.24), ("yaparız?", 39.24, 39.66), ("Çocuğu", 39.68, 40.04), ("elinden", 40.04, 40.28), ("alırız,", 40.28, 40.64),
    ("değil", 40.64, 40.76), ("mi?", 40.76, 40.82), ("Yerden", 40.98, 41.36), ("bir", 41.36, 41.58), ("taş", 41.58, 41.78), ("alıp", 41.78, 42.06),
    ("şeytana", 42.06, 42.54), ("atıyor.", 42.54, 42.80), ("“Git,", 42.90, 43.06), ("ey", 43.06, 43.28), ("lanet", 43.28, 43.70), ("şeytan!", 43.70, 44.04),
    ("Benim", 44.12, 44.36), ("kocam", 44.36, 44.78), ("peygamberdir.", 44.78, 45.52), ("Allah’ın", 45.60, 46.16), ("emri", 46.16, 46.38), ("olmadan", 46.38, 46.74),
    ("hareket", 46.74, 47.08), ("etmez.”", 47.08, 47.42), ("Bu", 47.42, 47.84), ("sefer", 47.84, 48.18), ("şeytan", 48.18, 48.56), ("kime", 48.56, 48.80),
    ("gidiyor?", 48.80, 49.08), ("Hz.", 49.24, 49.72), ("İsmail’e", 49.72, 50.34), ("gidiyor.", 50.34, 50.64), ("Hz.", 50.64, 50.98), ("İsmail", 51.10, 51.44),
    ("ne", 51.44, 51.58), ("diyor?", 51.58, 51.76), ("“Benim", 51.90, 52.24), ("babam", 52.24, 52.70), ("peygamberdir.”", 52.70, 53.46), ("Yerden", 53.56, 53.90),
    ("bir", 53.90, 54.14), ("taş", 54.14, 54.34), ("alıp", 54.34, 54.58), ("atıyor,", 54.58, 54.96), ("şeytanın", 55.06, 55.78), ("gözüne", 55.78, 56.16),
    ("geliyor,", 56.16, 56.42), ("bir", 56.58, 56.70), ("tanesi", 56.70, 57.04), ("kör", 57.04, 57.21), ("oluyor.", 57.21, 57.54), ("Bu", 57.66, 57.76),
    ("sefer", 57.76, 58.08), ("şeytan", 58.08, 58.60), ("Hz.", 58.60, 58.86), ("İbrahim’e", 58.98, 59.40), ("gidiyor.", 59.40, 59.64), ("“Ey", 59.72, 59.82),
    ("İbrahim,", 59.82, 60.30), ("biricik", 60.36, 60.88), ("oğlun", 60.88, 61.28), ("yıllar", 61.28, 61.72), ("sonra", 61.72, 61.90), ("geldi,", 61.90, 62.30),
    ("onu", 62.48, 62.68), ("kurban", 62.68, 63.12), ("mı", 63.12, 63.24), ("edeceksin", 63.24, 63.62), ("bir", 63.62, 63.88), ("rüya", 63.88, 64.20),
    ("için?”", 64.20, 64.40), ("deyince,", 64.40, 64.76), ("o", 64.88, 65.28), ("da", 65.28, 65.42), ("yerden", 65.42, 65.74), ("bir", 65.74, 65.84),
    ("taş", 65.84, 66.02), ("alıp", 66.02, 66.24), ("ona", 66.24, 66.36), ("atıyor.", 66.36, 66.64), ("Bu", 66.78, 67.02), ("sefer", 67.02, 67.34),
    ("Hz.", 67.34, 67.54), ("İbrahim’in", 67.66, 68.20), ("elleri", 68.20, 68.64), ("titriyor,", 68.64, 69.00), ("ağlamaya", 69.02, 69.38), ("başlıyor.", 69.38, 69.72),
    ("Hz.", 69.84, 70.00), ("İsmail", 70.12, 70.46), ("ne", 70.46, 70.58), ("diyor", 70.58, 70.74), ("biliyor", 70.74, 70.86), ("musunuz?", 70.86, 71.26),
    ("“Ey", 71.32, 71.50), ("baba,", 71.50, 71.70), ("Allah’ın", 71.90, 72.46), ("emrini", 72.46, 72.78), ("yerine", 72.78, 73.08), ("getir,", 73.08, 73.34),
    ("beni", 73.52, 73.92), ("teslim", 73.92, 74.30), ("olanlardan", 74.30, 74.74), ("bulacaksın.”", 74.74, 75.18), ("Gözyaşları", 75.18, 76.40), ("Hz.", 76.40, 76.53),
    ("İsmail’in", 76.53, 77.06), ("yüzüne", 77.06, 77.30), ("damlayınca:", 77.30, 77.78), ("“Baba", 77.78, 78.40), ("ne", 78.40, 78.98), ("olursun,", 78.98, 79.42),
    ("Allah’ın", 79.42, 79.82), ("emrini", 79.82, 80.08), ("yerine", 80.08, 80.40), ("getir.", 80.40, 80.60), ("Ne", 80.60, 81.08), ("olur", 81.08, 81.32),
    ("elin", 81.32, 81.54), ("titremesin,", 81.54, 82.08), ("beni", 82.08, 82.30), ("kes", 82.30, 82.60), ("baba.", 82.60, 82.92), ("Madem", 82.92, 83.68),
    ("göz", 83.68, 84.22), ("göze", 84.22, 84.44), ("gelemeyeceğiz,", 84.44, 84.98), ("bari", 84.98, 85.62), ("benim", 85.62, 85.86), ("gözlerimi", 85.86, 86.44),
    ("bağla", 86.44, 86.74), ("ki", 86.74, 86.94), ("gözlerin", 86.94, 87.80), ("gözlerime", 87.80, 88.44), ("değmesin", 88.44, 89.02), ("baba.", 89.02, 89.18),
    ("Vallahi", 89.19, 89.86), ("beni", 89.86, 90.16), ("kurban", 90.16, 90.58), ("et", 90.58, 90.76), ("Allah", 90.76, 90.92), ("için.”", 90.92, 91.22),
    ("Ve", 91.22, 91.90), ("Hz.", 91.90, 92.38), ("İbrahim,", 92.38, 92.66), ("Hz.", 92.66, 93.34), ("İsmail’in", 93.34, 93.78), ("gözlerini", 93.78, 94.22),
    ("bağlayacak.", 94.22, 94.72), ("Kocaman", 94.72, 95.24), ("bir", 95.24, 95.44), ("bıçak,", 95.44, 95.74), ("elleri", 95.74, 96.32), ("titriyor", 96.32, 96.66),
    ("ama", 96.66, 96.84), ("“Bismillâhi", 97.60, 97.92), ("Allâhu", 97.92, 98.12), ("ekber”", 98.12, 98.28), ("diyecek.", 98.28, 98.96), ("Boğazından", 98.96, 99.42),
    ("çekecek", 99.42, 99.94), ("ama", 99.94, 100.14), ("bıçak", 100.14, 100.56), ("sanki", 100.56, 100.84), ("bir", 100.84, 101.02), ("mermerin", 101.02, 101.48),
    ("üzerinden", 101.48, 101.82), ("kayıyor.", 101.82, 102.18), ("Hz.", 102.18, 102.68), ("İbrahim", 102.68, 102.86), ("diyecek:", 102.86, 103.12), ("“Acaba", 103.12, 103.32),
    ("şeytan", 103.32, 103.74), ("bana", 103.74, 103.88), ("musallat", 103.88, 104.32), ("mı", 104.32, 104.40), ("oldu?", 104.40, 104.54), ("Acaba", 104.55, 105.18),
    ("tereddüt", 105.18, 105.68), ("mü", 105.68, 105.76), ("ettim?”", 105.76, 105.98), ("diyecek.", 105.98, 106.22), ("Yandaki", 106.26, 106.64), ("taşa", 106.64, 107.04),
    ("vurunca", 107.04, 107.36), ("taş", 107.36, 107.54), ("ikiye", 107.54, 107.80), ("bölünecek.", 107.80, 108.16), ("Bir", 108.24, 108.44), ("daha", 108.44, 108.66),
    ("bismillâh…", 108.66, 109.50), ("yine", 109.50, 110.16), ("yok.", 110.16, 110.40), ("Tam", 110.52, 110.82), ("üçüncüyü", 110.82, 111.62), ("kesecekken", 111.62, 112.30),
    ("Cebrail", 112.30, 113.06), ("aleyhisselam", 113.06, 113.58), ("yetmiş", 113.58, 113.88), ("bin", 113.88, 114.22), ("melekle", 114.22, 114.64), ("geliyor,", 114.64, 114.88),
    ("elinde", 114.88, 115.30), ("kurbanla:", 115.30, 115.80), ("“Ey", 115.92, 116.44), ("İbrahim,", 116.44, 117.02), ("müjdeler", 117.02, 117.52), ("olsun!", 117.52, 117.80),
    ("Allah,", 118.02, 118.62), ("İsmail’in", 118.62, 119.84), ("yerine", 119.84, 120.18), ("kurban", 120.18, 120.52), ("etmen", 120.52, 120.86), ("için", 120.86, 121.02),
    ("bu", 121.03, 121.30), ("koçu", 121.30, 121.60), ("gönderdi”", 121.60, 121.96), ("diyecek.", 121.96, 122.30), ("Ve", 122.38, 122.52), ("Hz.", 122.52, 122.98),
    ("İbrahim,", 122.98, 123.36), ("Hz.", 123.52, 124.20), ("İsmail", 124.20, 124.70), ("ve", 124.70, 125.02), ("Hacer", 125.02, 125.34), ("annemiz", 125.34, 125.80),
    ("güçlü", 125.80, 126.52), ("bir", 126.52, 126.70), ("imtihandan", 126.70, 127.24), ("geçecekler.", 127.24, 127.90),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.05, "[Hz. İbrahim:]"),
    (1.06, 3.4, "“Allah’ım bana bir [erkek çocuk] verirsen,"),
    (3.41, 5.1, "onu sana [kurban] edeceğim.”"),
    (5.12, 7.4, "Hz. İsmail doğdu mu? [Yedi yıl] geçti,"),
    (7.42, 8.7, "verdiği sözü [unuttu.]"),
    (8.74, 10.67, "Ve bir gün rüyasında [Cenâb-ı Hak]"),
    (10.69, 12.24, "şöyle söylüyor [melekler] vasıtasıyla:"),
    (12.26, 14.86, "“Ey İbrahim, [verdiğin sözü] yerine getir.”"),
    (15.0, 16.62, "[Üç gün] peş peşe görüyor bu rüyayı"),
    (16.63, 18.05, "ve bunun [rüya] olmadığını,"),
    (18.08, 19.26, "[vahiy] olduğunu anlıyor."),
    (19.28, 22.02, "Yedi yaşındaki İsmail’in [elinden] tutuyor,"),
    (22.06, 23.44, "[bayramlıkları] giydiriyor."),
    (23.46, 25.97, "“Ey İsmail, seni [gezmeye] götüreyim mi?”"),
    (25.99, 26.92, "“Olur [baba]” diyor."),
    (26.96, 28.78, "Elinden tutuyor, tam [giderlerken]"),
    (28.79, 30.12, "Hacer annemiz [şüpheleniyor.]"),
    (30.14, 31.08, "[Peşlerine] takılıyor."),
    (31.12, 33.03, "[Şeytan,] Hacer annemize musallat oluyor."),
    (33.05, 33.7, "Kulağına [diyor ki:]"),
    (33.71, 35.78, "“Ey Hacer, senin kocan [İbrahim,]"),
    (35.79, 38.5, "biricik oğlun İsmail’i [kesmeye] götürüyor.”"),
    (38.56, 39.62, "Biz olsak [ne yaparız?]"),
    (39.65, 40.9, "Çocuğu elinden [alırız,] değil mi?"),
    (40.95, 42.86, "Yerden bir [taş] alıp şeytana atıyor."),
    (42.88, 44.08, "“Git, ey [lanet şeytan!]"),
    (44.1, 45.54, "Benim kocam [peygamberdir.]"),
    (45.57, 47.4, "[Allah’ın emri] olmadan hareket etmez.”"),
    (47.41, 49.14, "Bu sefer şeytan [kime] gidiyor?"),
    (49.2, 50.6, "[Hz. İsmail’e] gidiyor."),
    (50.62, 51.84, "Hz. İsmail [ne diyor?]"),
    (51.87, 53.48, "“Benim babam [peygamberdir.”]"),
    (53.52, 55.02, "Yerden bir [taş] alıp atıyor,"),
    (55.04, 56.5, "şeytanın [gözüne] geliyor,"),
    (56.54, 57.62, "bir tanesi [kör] oluyor."),
    (57.64, 59.68, "Bu sefer şeytan [Hz. İbrahim’e] gidiyor."),
    (59.7, 62.4, "“Ey İbrahim, biricik oğlun [yıllar sonra] geldi,"),
    (62.44, 64.84, "onu kurban mı edeceksin [bir rüya] için?” deyince,"),
    (64.86, 66.72, "o da yerden bir [taş] alıp ona atıyor."),
    (66.75, 69.0, "Bu sefer Hz. İbrahim’in [elleri titriyor,]"),
    (69.01, 69.8, "[ağlamaya] başlıyor."),
    (69.82, 71.28, "Hz. İsmail ne diyor [biliyor musunuz?]"),
    (71.3, 73.46, "“Ey baba, [Allah’ın emrini] yerine getir,"),
    (73.48, 75.14, "beni [teslim olanlardan] bulacaksın.”"),
    (75.16, 77.74, "[Gözyaşları] Hz. İsmail’in yüzüne damlayınca:"),
    (77.76, 80.56, "“Baba ne olursun, [Allah’ın emrini] yerine getir."),
    (80.58, 82.88, "Ne olur [elin titremesin,] beni kes baba."),
    (82.9, 84.94, "Madem [göz göze] gelemeyeceğiz,"),
    (84.95, 86.92, "bari benim [gözlerimi bağla] ki"),
    (86.93, 89.17, "gözlerin [gözlerime] değmesin baba."),
    (89.19, 91.2, "Vallahi beni kurban et [Allah için.”]"),
    (91.21, 94.68, "Ve Hz. İbrahim, Hz. İsmail’in [gözlerini] bağlayacak."),
    (94.7, 96.9, "Kocaman bir bıçak, elleri [titriyor] ama"),
    (97.5, 98.92, "“Bismillâhi [Allâhu ekber”] diyecek."),
    (98.94, 99.92, "Boğazından [çekecek]"),
    (99.93, 102.14, "ama bıçak sanki [bir mermerin] üzerinden kayıyor."),
    (102.16, 104.53, "Hz. İbrahim diyecek: “Acaba [şeytan] bana musallat mı oldu?"),
    (104.55, 106.22, "Acaba [tereddüt] mü ettim?” diyecek."),
    (106.24, 108.2, "Yandaki taşa vurunca [taş ikiye] bölünecek."),
    (108.22, 109.48, "Bir daha [bismillâh…]"),
    (109.49, 110.48, "yine [yok.]"),
    (110.5, 112.28, "Tam [üçüncüyü] kesecekken"),
    (112.29, 114.86, "[Cebrail aleyhisselam] yetmiş bin melekle geliyor,"),
    (114.87, 115.86, "elinde [kurbanla:]"),
    (115.9, 117.9, "“Ey İbrahim, [müjdeler olsun!]"),
    (118.0, 121.01, "Allah, [İsmail’in yerine] kurban etmen için"),
    (121.03, 122.34, "bu [koçu] gönderdi” diyecek."),
    (122.36, 125.0, "Ve Hz. İbrahim, Hz. İsmail ve"),
    (125.01, 128.0, "Hacer annemiz güçlü bir [imtihandan] geçecekler."),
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
