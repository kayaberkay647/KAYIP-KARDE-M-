#!/usr/bin/env python3
"""HZ. ALİ'YE NEDEN HAYDAR DEDİLER? — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hendek'i atıyla aşıp meydan okuyan Amr bin Abdüved'in karşısına Hz. Ali'nin çıkışını ve ona neden Haydar, yani aslan dendiğini anlatır. Hz. Ali tam vuracağı anda yüzüne tükürülünce tozun dışına çıkar, nefsini sorgular; kalbinde yalnız İslam'ı bulunca geri döner. Peygamber Efendimiz hiçbir şekilde çizilmedi, yalnız çadırdan taşan nurla anlatıldı; Hz. Ali ve sahabe yalnız arkadan görünür. Anlatıcı görünmez; bütün kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 128.0           # kaynak 137.3 sn; son söz 127.5'te biter, sondaki logo görüntüsü kullanılmadı
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 129.7     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.1, 'derin', 0.3), (0.3, 'ruzgar', 2.0, 0.18), (6.2, 'cik', 0.14), (11.75, 'vuus', 0.26), (12.6, 'derin', 0.26), (19.0, 'billur', 0.2), (20.1, 'derin', 0.2), (22.5, 'yuksel', 0.24), (25.2, 'billur', 0.24), (28.6, 'derin', 0.22), (30.72, 'billur', 0.22), (31.3, 'billur', 0.24), (31.85, 'billur', 0.28), (36.7, 'yuksel', 0.24), (38.5, 'billur', 0.24), (39.9, 'yuksel', 0.22), (44.0, 'kalp', 0.24), (46.2, 'ruzgar', 2.4, 0.18), (54.7, 'vuus', 0.18), (55.1, 'billur', 0.2), (56.7, 'derin', 0.24), (60.55, 'tik', 0.2), (61.6, 'vuus', 0.26), (63.9, 'cik', 0.18), (64.5, 'cik', 0.18), (65.1, 'cik', 0.18), (65.8, 'ruzgar', 2.4, 0.26), (68.4, 'cik', 0.16), (68.95, 'cik', 0.16), (69.5, 'cik', 0.16), (70.05, 'cik', 0.16), (71.0, 'ruzgar', 3.8, 0.3), (75.9, 'vuus', 0.16), (79.2, 'kalp', 0.24), (81.4, 'ruzgar', 2.0, 0.2), (84.75, 'yuksel', 0.28), (89.4, 'tik', 0.18), (98.75, 'derin', 0.28), (100.8, 'kalp', 0.24), (102.0, 'billur', 0.18), (105.6, 'billur', 0.24), (107.5, 'yuksel', 0.24), (112.95, 'derin', 0.24), (114.95, 'billur', 0.28), (116.5, 'yuksel', 0.28), (123.2, 'billur', 0.24), (125.7, 'billur', 0.28)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Amr", 0.00, 0.26), ("bin", 0.26, 0.42), ("Abdüved.", 0.42, 0.72), ("Bin", 1.02, 1.46), ("savaşçıya", 1.46, 2.12), ("bedel", 2.12, 2.44),
    ("diyorlar,", 2.44, 2.70), ("gerçekten.", 2.70, 2.94), ("Mekke'nin", 3.42, 4.00), ("cüssesi", 4.00, 4.38), ("en", 4.38, 4.54), ("büyük", 4.54, 4.74),
    ("olan", 4.74, 4.92), ("adamlarından", 4.92, 5.44), ("birisi.", 5.44, 5.74), ("Hz.", 5.86, 6.12), ("Ömer", 6.12, 6.28), ("zikredilir,", 6.28, 6.76),
    ("Amr", 6.76, 6.98), ("bin", 6.98, 7.10), ("Abdüved", 7.10, 7.26), ("zikredilir.", 7.26, 7.78), ("Öyle", 7.80, 7.98), ("cüssesi", 7.98, 8.42),
    ("büyük.", 8.42, 8.62), ("Yanında", 8.88, 9.32), ("birkaç", 9.32, 9.72), ("kişiyle", 9.72, 10.10), ("Hendek'te", 10.10, 10.78), ("bir", 10.78, 10.86),
    ("yer", 10.86, 11.08), ("buluyor", 11.08, 11.36), ("ve", 11.36, 11.60), ("oradan", 11.60, 11.90), ("karşı", 11.90, 12.10), ("tarafa", 12.10, 12.48),
    ("atlıyor.", 12.48, 12.74), ("Atlıyor", 13.08, 13.52), ("ama", 13.52, 13.74), ("karşı", 13.74, 14.00), ("tarafa", 14.00, 14.40), ("bağırıyor:", 14.40, 14.84),
    ("“Hadi", 14.96, 15.22), ("gelsenize!", 15.22, 15.76), ("Hadi", 15.90, 16.28), ("savaşalım!", 16.28, 17.24), ("Ne", 17.46, 17.90), ("oldu?", 17.90, 18.16),
    ("Hani", 18.36, 18.80), ("siz", 18.80, 19.00), ("cennete", 19.00, 19.40), ("gidiyordunuz", 19.40, 19.86), ("da", 19.86, 20.04), ("biz", 20.04, 20.18),
    ("cehenneme", 20.18, 20.56), ("gidiyorduk?", 20.56, 20.98), ("Ne", 21.00, 21.10), ("oldu?", 21.10, 21.24), ("Korktunuz", 21.32, 21.64), ("mu?”", 21.64, 21.80),
    ("diyor.", 21.80, 21.94), ("Hz.", 22.10, 22.50), ("Ali", 22.50, 22.58), ("Efendimiz", 22.58, 22.80), ("kalkıyor.", 22.80, 23.34), ("Diyor:", 23.42, 23.64),
    ("“Yanına", 23.64, 23.90), ("benim", 23.90, 24.10), ("gitmem", 24.10, 24.38), ("lazım.”", 24.38, 24.60), ("“İclis", 25.06, 25.50), ("yâ", 25.50, 25.68),
    ("Ali,", 25.68, 25.86), ("innehû", 25.96, 26.40), ("Amr”", 26.40, 26.70), ("diyor.", 26.70, 26.82), ("“Sen", 26.92, 27.06), ("otur", 27.06, 27.26),
    ("yâ", 27.26, 27.38), ("Ali,", 27.38, 27.54), ("o", 27.66, 27.71), ("Amr'dır”", 27.66, 28.06), ("diyor.", 28.06, 28.20), ("Tekrar", 28.48, 28.92),
    ("bağırıyor", 28.92, 29.30), ("Amr", 29.30, 29.62), ("bin", 29.62, 29.76), ("Abdüved.", 29.76, 29.90), ("Hz.", 29.90, 30.28), ("Ali", 30.36, 30.52),
    ("Efendimiz", 30.52, 30.70), ("bir", 30.70, 31.10), ("daha,", 31.10, 31.28), ("bir", 31.28, 31.40), ("daha", 31.40, 31.52), ("deyince,", 31.52, 31.74),
    ("üçüncüsünde", 31.74, 32.28), ("artık,", 32.28, 32.48), ("o", 32.48, 33.72), ("duyduğu", 33.74, 34.16), ("saygıdan", 34.16, 34.56), ("dolayı", 34.56, 34.92),
    ("“Yâ", 34.92, 35.04), ("Resûlallah,", 35.04, 35.42), ("benim", 35.42, 35.60), ("kalkmam", 35.60, 35.96), ("lazım”", 35.96, 36.14), ("deyince,", 36.14, 36.50),
    ("Efendimiz", 36.50, 37.20), ("aleyhisselâm", 37.20, 37.70), ("ellerini", 37.70, 37.88), ("açıyor:", 37.88, 38.14), ("“Yâ", 38.24, 38.29), ("Rab!", 38.28, 38.48),
    ("Uhud'da", 38.48, 38.96), ("Hamzam", 38.96, 39.24), ("geri", 39.24, 39.38), ("dönmedi.", 39.38, 39.72), ("Ne", 39.72, 39.96), ("olur", 39.96, 40.14),
    ("şimdi", 40.14, 40.32), ("Ali'm", 40.32, 40.62), ("dönsün”", 40.62, 40.90), ("diyor.", 40.90, 41.06), ("Bir", 41.24, 41.64), ("gidiyor,", 41.64, 41.94),
    ("Hz.", 41.94, 42.10), ("Ali", 42.20, 42.40), ("Efendimiz'i", 42.40, 42.78), ("tanıyor", 42.78, 43.10), ("Amr", 43.10, 43.28), ("bin", 43.28, 43.44),
    ("Abdüved", 43.44, 43.72), ("ve", 43.72, 44.28), ("korkuyor", 44.28, 44.72), ("Hz.", 44.72, 44.90), ("Ali", 45.02, 45.22), ("Efendimiz'den.", 45.22, 45.86),
    ("Hz.", 45.96, 46.36), ("Ali", 46.42, 46.62), ("Efendimiz", 46.62, 46.88), ("daha", 46.88, 47.20), ("genç", 47.20, 47.68), ("ama", 47.68, 47.94),
    ("çok", 47.94, 48.12), ("ciddi", 48.12, 48.44), ("bir", 48.44, 48.56), ("kahraman.", 48.56, 49.12), ("Diyor", 49.16, 49.56), ("ki:", 49.56, 49.70),
    ("“Sen", 49.70, 49.86), ("Ebû", 49.86, 50.10), ("Tâlib'in", 50.10, 50.54), ("oğlusun.", 50.54, 50.90), ("Babanla", 51.12, 51.52), ("bir", 51.52, 51.64),
    ("hukukum", 51.64, 52.06), ("vardı.", 52.06, 52.28), ("Sen", 52.28, 52.80), ("git,", 52.80, 53.02), ("başkası", 53.02, 53.38), ("gelsin”", 53.38, 53.64),
    ("diyor.", 53.64, 53.76), ("Diyor", 53.92, 54.22), ("ki:", 54.22, 54.34), ("“Konuşmayı", 54.34, 54.78), ("bırak,", 54.78, 54.94), ("işimizi", 54.94, 55.24),
    ("yapalım”", 55.24, 55.58), ("diyor", 55.58, 55.72), ("Hz.", 55.72, 55.90), ("Ali", 55.94, 56.14), ("Efendimiz.", 56.14, 56.32), ("Amr", 56.58, 56.98),
    ("bin", 56.98, 57.16), ("Abdüved", 57.16, 57.34), ("sinirleniyor.", 57.34, 57.80), ("Bir", 58.00, 58.40), ("kahramanlık", 58.40, 58.96), ("da", 58.96, 59.04),
    ("var,", 59.04, 59.18), ("onda", 59.18, 59.32), ("da", 59.32, 59.48), ("var.", 59.48, 59.60), ("Attan", 59.90, 60.18), ("iniyor,", 60.18, 60.44),
    ("indiği", 60.46, 60.70), ("gibi", 60.70, 60.86), ("kılıcıyla", 60.86, 61.26), ("atının", 61.26, 61.54), ("bacaklarını", 61.54, 61.96), ("kesiyor.", 61.96, 62.32),
    ("Güya", 62.38, 62.56), ("korkutacak.", 62.56, 62.94), ("Tam", 63.12, 63.34), ("o", 63.34, 63.46), ("esnada", 63.46, 63.70), ("Hz.", 63.70, 64.04),
    ("Ali", 64.04, 64.14), ("Efendimiz", 64.14, 64.40), ("hamleler", 64.40, 65.08), ("yapıyor.", 65.08, 65.34), ("Sahabe", 65.64, 65.98), ("efendilerimiz", 65.98, 66.48),
    ("olayı", 66.48, 66.78), ("izleyemiyor.", 66.78, 67.28), ("Niye,", 67.32, 67.40), ("biliyor", 67.40, 67.56), ("musunuz?", 67.56, 67.90), ("Öyle", 68.12, 68.34),
    ("hızlı", 68.34, 68.72), ("hamleler", 68.72, 69.08), ("oluyor", 69.08, 69.22), ("ki,", 69.22, 69.48), ("o", 69.48, 69.58), ("kadar", 69.58, 69.78),
    ("ciddi", 69.78, 70.12), ("iki", 70.12, 70.22), ("savaşçı", 70.22, 70.58), ("var", 70.58, 70.68), ("ki,", 70.68, 70.86), ("toz", 70.94, 71.32),
    ("toprak", 71.32, 71.64), ("içerisinde", 71.64, 72.08), ("gerçekleşiyor", 72.08, 72.74), ("o", 72.74, 72.84), ("aralarındaki", 72.84, 73.26), ("mücadele.", 73.26, 73.72),
    ("Ve", 73.82, 74.14), ("kimse", 74.14, 74.32), ("göremiyor", 74.32, 74.72), ("mücadeleyi.", 74.72, 75.26), ("Bir", 75.30, 75.78), ("an", 75.78, 76.02),
    ("o", 76.02, 76.22), ("toz", 76.22, 76.44), ("toprağın", 76.44, 76.82), ("içerisinden", 76.82, 77.36), ("Ali", 77.36, 77.64), ("Efendimiz'in", 77.64, 78.16),
    ("çıktığını", 78.16, 78.50), ("görüyorlar.", 78.50, 78.88), ("Ali", 78.98, 79.18), ("Efendimiz", 79.18, 79.48), ("şöyle", 79.48, 79.78), ("birkaç", 79.78, 80.24),
    ("süre", 80.24, 80.44), ("düşünüyor.", 80.44, 80.82), ("Düşündükten", 81.08, 81.64), ("sonra", 81.64, 81.82), ("tekrar", 81.82, 82.10), ("o", 82.10, 82.30),
    ("toz", 82.30, 82.44), ("toprağın", 82.44, 82.78), ("içerisine", 82.78, 83.14), ("giriyor.", 83.14, 83.46), ("Ve", 83.62, 83.92), ("içeriden", 83.92, 84.44),
    ("tek", 84.44, 84.66), ("bir", 84.66, 84.82), ("ses", 84.82, 85.08), ("duyduklarında,", 85.08, 85.64), ("dışarıdakiler", 85.64, 86.26), ("de", 86.26, 86.31),
    ("anlıyorlar", 86.30, 86.62), ("ki:", 86.62, 86.90), ("Tamam,", 86.90, 87.56), ("Amr", 87.56, 87.80), ("bin", 87.80, 88.04), ("Abdüved'in", 88.04, 88.28),
    ("işi", 88.28, 88.38), ("bitmiş.", 88.38, 88.78), ("Ama", 88.78, 89.34), ("kafada", 89.34, 89.50), ("bir", 89.50, 90.14), ("muamma", 90.14, 90.48),
    ("var.", 90.48, 90.62), ("Hz.", 90.84, 91.36), ("Ali", 91.36, 91.46), ("Efendimiz'e", 91.46, 91.86), ("soruyorlar", 91.86, 92.20), ("çıktıktan", 92.20, 92.62),
    ("sonra:", 92.62, 92.72), ("“Yâ", 92.84, 92.89), ("Ali,", 92.86, 93.08), ("böyle", 93.08, 93.54), ("böyle,", 93.54, 93.78), ("sen", 93.78, 93.98),
    ("neden", 93.98, 94.18), ("acaba", 94.18, 94.42), ("o", 94.42, 94.94), ("tozun", 94.94, 95.20), ("içerisinden", 95.20, 95.56), ("geri", 95.56, 95.76),
    ("çıktın,", 95.76, 96.10), ("geri", 96.10, 96.34), ("girdin?”", 96.34, 96.72), ("“Tam", 96.78, 97.26), ("kılıcı", 97.26, 97.62), ("vuracağım", 97.62, 98.00),
    ("anda", 98.00, 98.22), ("Amr", 98.22, 98.46), ("bin", 98.46, 98.66), ("Abdüved", 98.66, 98.74), ("yüzüme", 98.74, 99.06), ("tükürdü”", 99.06, 99.48),
    ("diyor.", 99.48, 99.62), ("“Dışarı", 99.94, 100.46), ("çıktım,", 100.46, 100.78), ("nefsime", 100.78, 101.08), ("baktım.", 101.08, 101.40), ("Acaba", 101.46, 101.98),
    ("nefsime", 101.98, 102.40), ("bir", 102.40, 102.56), ("zarar", 102.56, 102.96), ("gelmiş", 102.96, 103.16), ("mi?", 103.16, 103.40), ("Acaba", 103.76, 104.28),
    ("kendi", 104.28, 104.56), ("üstüme", 104.56, 104.94), ("mi", 104.94, 105.06), ("alınıyorum,", 105.06, 105.46), ("yoksa", 105.46, 105.78), ("hâlâ", 105.78, 106.08),
    ("İslam", 106.08, 106.34), ("için", 106.34, 106.48), ("mi", 106.48, 106.62), ("mücadele", 106.62, 107.02), ("ediyorum", 107.02, 107.26), ("diye", 107.26, 107.44),
    ("sorguladım.", 107.44, 107.92), ("Sorgulamam", 108.36, 108.88), ("güzel", 108.88, 109.40), ("çıkınca", 109.40, 110.00), ("onun", 110.00, 110.66), ("tekrar", 110.66, 111.10),
    ("yanına", 111.10, 111.54), ("gittim", 111.54, 111.98), ("ve", 111.98, 112.16), ("Amr", 112.16, 112.54), ("bin", 112.54, 112.74), ("Abdüved'i", 112.74, 112.96),
    ("indirdim”", 112.96, 113.54), ("diyor.", 113.54, 113.68), ("Neden", 114.00, 114.52), ("ona", 114.52, 114.86), ("Haydar", 114.86, 115.50), ("dediklerini…", 115.50, 116.14),
    ("Haydar,", 116.28, 116.58), ("aslan", 116.58, 116.84), ("demek.", 116.84, 116.98), ("Haydar-ı", 117.10, 117.40), ("Kerrâr,", 117.40, 117.58), ("aslanların", 117.58, 118.10),
    ("aslanı", 118.10, 118.42), ("demek.", 118.42, 118.56), ("Burada", 118.78, 119.04), ("anlıyor", 119.04, 119.32), ("musunuz?", 119.32, 119.64), ("Sadece", 119.64, 120.00),
    ("savaşçılık", 120.00, 120.96), ("özelliği,", 120.96, 121.40), ("kabiliyetli", 121.40, 122.12), ("ve", 122.12, 122.20), ("güçlü", 122.20, 122.50), ("olduğundan", 122.50, 122.94),
    ("değil;", 122.94, 123.14), ("İslam'ı", 123.14, 124.18), ("sürekli", 124.18, 124.56), ("muhafaza", 124.56, 124.94), ("için", 124.94, 125.08), ("kendisini", 125.08, 125.58),
    ("nerede", 125.58, 125.86), ("durduracağını", 125.86, 126.56), ("da", 126.56, 126.66), ("bildiğinden", 126.66, 127.06), ("dolayı.", 127.06, 127.44),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 0.98, "[Amr bin Abdüved.]"),
    (1.02, 3.3, "[Bin savaşçıya] bedel diyorlar, gerçekten."),
    (3.42, 5.8, "Mekke'nin cüssesi [en büyük] olan adamlarından birisi."),
    (5.86, 7.78, "[Hz. Ömer] zikredilir, [Amr bin Abdüved] zikredilir."),
    (7.8, 8.84, "Öyle [cüssesi büyük.]"),
    (8.88, 11.33, "Yanında birkaç kişiyle [Hendek'te] bir yer buluyor"),
    (11.36, 13.04, "ve oradan [karşı tarafa] atlıyor."),
    (13.08, 14.94, "Atlıyor ama karşı tarafa [bağırıyor:]"),
    (14.96, 17.4, "“Hadi gelsenize! [Hadi savaşalım!]"),
    (17.46, 18.34, "[Ne oldu?]"),
    (18.36, 19.85, "Hani siz [cennete] gidiyordunuz"),
    (19.86, 20.96, "da biz [cehenneme] gidiyorduk?"),
    (21.0, 22.08, "Ne oldu? [Korktunuz mu?]” diyor."),
    (22.1, 23.4, "[Hz. Ali Efendimiz] kalkıyor."),
    (23.42, 25.04, "Diyor: “Yanına [benim gitmem] lazım.”"),
    (25.06, 26.9, "“[İclis yâ Ali,] innehû Amr” diyor."),
    (26.92, 28.45, "“[Sen otur yâ Ali,] o Amr'dır” diyor."),
    (28.48, 29.88, "[Tekrar bağırıyor] Amr bin Abdüved."),
    (29.9, 31.73, "Hz. Ali Efendimiz [bir daha, bir daha] deyince,"),
    (31.74, 34.9, "[üçüncüsünde] artık, o duyduğu saygıdan dolayı"),
    (34.92, 36.48, "“Yâ Resûlallah, [benim kalkmam] lazım” deyince,"),
    (36.5, 38.15, "Efendimiz aleyhisselâm [ellerini açıyor:]"),
    (38.24, 39.71, "“Yâ Rab! [Uhud'da Hamzam] geri dönmedi."),
    (39.72, 41.22, "Ne olur [şimdi Ali'm] dönsün” diyor."),
    (41.24, 43.7, "Bir gidiyor, Hz. Ali Efendimiz'i [tanıyor] Amr bin Abdüved"),
    (43.72, 45.9, "ve [korkuyor] Hz. Ali Efendimiz'den."),
    (45.96, 49.1, "Hz. Ali Efendimiz daha genç ama [çok ciddi bir kahraman.]"),
    (49.16, 51.1, "Diyor ki: “Sen [Ebû Tâlib'in] oğlusun."),
    (51.12, 52.27, "[Babanla] bir hukukum vardı."),
    (52.28, 53.9, "Sen git, [başkası gelsin]” diyor."),
    (53.92, 55.56, "Diyor ki: “Konuşmayı bırak, [işimizi yapalım”]"),
    (55.58, 56.54, "diyor [Hz. Ali] Efendimiz."),
    (56.58, 57.98, "Amr bin Abdüved [sinirleniyor.]"),
    (58.0, 59.86, "Bir [kahramanlık] da var, onda da var."),
    (59.9, 62.36, "Attan iniyor, indiği gibi kılıcıyla [atının bacaklarını] kesiyor."),
    (62.38, 63.1, "Güya [korkutacak.]"),
    (63.12, 65.6, "Tam o esnada Hz. Ali Efendimiz [hamleler] yapıyor."),
    (65.64, 67.24, "Sahabe efendilerimiz olayı [izleyemiyor.]"),
    (67.32, 68.1, "Niye, [biliyor musunuz?]"),
    (68.12, 69.46, "Öyle [hızlı hamleler] oluyor ki,"),
    (69.48, 70.92, "o kadar ciddi [iki savaşçı] var ki,"),
    (70.94, 73.8, "[toz toprak] içerisinde gerçekleşiyor o aralarındaki mücadele."),
    (73.82, 75.26, "Ve [kimse göremiyor] mücadeleyi."),
    (75.3, 78.94, "Bir an o toz toprağın içerisinden [Ali Efendimiz'in] çıktığını görüyorlar."),
    (78.98, 81.06, "Ali Efendimiz şöyle [birkaç süre] düşünüyor."),
    (81.08, 83.6, "Düşündükten sonra tekrar o toz toprağın [içerisine giriyor.]"),
    (83.62, 86.86, "Ve içeriden [tek bir ses] duyduklarında, dışarıdakiler de anlıyorlar ki:"),
    (86.9, 88.74, "Tamam, Amr bin Abdüved'in [işi bitmiş.]"),
    (88.78, 90.8, "Ama kafada bir [muamma] var."),
    (90.84, 92.74, "[Hz. Ali] Efendimiz'e soruyorlar çıktıktan sonra:"),
    (92.84, 94.4, "“Yâ Ali, böyle böyle, sen neden acaba"),
    (94.42, 96.74, "o tozun içerisinden [geri çıktın, geri girdin?]”"),
    (96.78, 98.2, "“Tam [kılıcı vuracağım] anda"),
    (98.22, 99.9, "Amr bin Abdüved [yüzüme tükürdü]” diyor."),
    (99.94, 101.44, "“Dışarı çıktım, [nefsime baktım.]"),
    (101.46, 103.72, "Acaba nefsime bir [zarar gelmiş mi?]"),
    (103.76, 105.44, "Acaba [kendi üstüme mi] alınıyorum,"),
    (105.46, 107.24, "yoksa hâlâ [İslam için mi] mücadele ediyorum"),
    (107.26, 108.3, "diye [sorguladım.]"),
    (108.36, 111.96, "Sorgulamam güzel çıkınca [onun tekrar yanına] gittim"),
    (111.98, 113.96, "ve [Amr bin Abdüved'i] indirdim” diyor."),
    (114.0, 116.2, "Neden ona [Haydar] dediklerini…"),
    (116.28, 117.08, "Haydar, [aslan] demek."),
    (117.1, 118.76, "[Haydar-ı Kerrâr,] aslanların aslanı demek."),
    (118.78, 119.62, "Burada [anlıyor musunuz?]"),
    (119.64, 123.1, "Sadece savaşçılık özelliği, [kabiliyetli ve güçlü] olduğundan değil;"),
    (123.14, 125.06, "[İslam'ı] sürekli muhafaza için"),
    (125.08, 127.9, "[kendisini nerede durduracağını] da bildiğinden dolayı."),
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
