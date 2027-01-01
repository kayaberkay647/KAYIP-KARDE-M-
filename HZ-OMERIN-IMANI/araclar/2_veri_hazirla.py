#!/usr/bin/env python3
"""HZ. ÖMER’İN İMANI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Dârünnedve’den Dârülerkam’a: Hz. Ömer’in iman edişi. Peygamber Efendimiz hiçbir şekilde çizilmedi, yalnız nur ile temsil edildi; sahabe efendilerimiz yalnız arkadan gösterildi.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 176.7           # kaynak 179.7 sn; sözler 176.4 sn’de bitiyor
KAPANIS, HAVA, LEVHA = 6.2, "gece", 178.35     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.2, 'ugultu', 3.0, 0.35), (11.6, 'vuus', 0.14), (13.9, 'ruzgar', 2.4, 0.45), (37.6, 'vuus', 0.12), (47.6, 'billur', 0.1), (51.4, 'kapi', 0.22), (51.9, 'kapi', 0.22), (59.6, 'kapi', 0.16), (63.5, 'vuus', 0.18), (71.9, 'kalp', 0.2), (86.8, 'damla', 0.16), (87.6, 'damla', 0.16), (98.3, 'billur', 0.12), (102.6, 'yuksel', 0.12), (118.5, 'kalp', 0.22), (120.3, 'vuus', 0.14), (133.2, 'kapi', 0.16), (136.0, 'billur', 0.12), (145.2, 'yuksel', 0.16), (150.6, 'billur', 0.14), (155.2, 'vuus', 0.1), (163.2, 'tik', 0.14), (163.9, 'tik', 0.14), (164.6, 'billur', 0.14), (169.5, 'ruzgar', 3.6, 0.5), (174.9, 'billur', 0.16)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Mekke'de", 0.00, 0.54), ("sürekli", 0.54, 0.88), ("zehir", 0.88, 1.26), ("üreten", 1.26, 1.54), ("bir", 1.54, 1.72), ("meclis", 1.72, 2.26),
    ("var.", 2.26, 2.40), ("Onun", 2.54, 2.74), ("ismi", 2.74, 2.98), ("Dârünnedve.", 2.98, 3.66), ("Dârünnedve'de", 3.66, 4.48), ("de", 4.48, 4.53),
    ("konuşuluyor:", 4.48, 5.08), ("“Artık", 5.08, 5.60), ("Muhammed'in", 5.60, 6.42), ("aleyhissalâtü", 6.42, 6.88), ("vesselâm", 6.88, 7.20), ("öldürülmesi", 7.20, 7.68),
    ("lazım”", 7.68, 7.88), ("deniyor.", 7.88, 8.30), ("Ve", 8.42, 8.58), ("bu", 8.58, 8.70), ("vazife", 8.70, 8.98), ("kime", 8.98, 9.20),
    ("düşüyor?", 9.20, 9.54), ("Hazreti", 9.64, 10.00), ("Ömer'e", 10.00, 10.24), ("düşüyor.", 10.24, 10.46), ("Hazreti", 10.60, 11.02), ("Ömer", 11.02, 11.20),
    ("Efendimiz", 11.20, 11.50), ("kılıcını", 11.50, 12.72), ("kuşanıyor", 12.72, 13.14), ("ve", 13.14, 13.82), ("Resûlullah", 13.82, 14.86), ("aleyhisselâm'ı", 14.86, 15.34),
    ("öldürmek", 15.34, 15.66), ("için", 15.66, 15.80), ("yola", 15.80, 15.96), ("çıkıyor.", 15.96, 16.28), ("Yolda", 16.42, 16.86), ("bir", 16.86, 16.94),
    ("akrabasıyla", 16.94, 17.44), ("denk", 17.44, 17.64), ("geliyor:", 17.64, 17.86), ("Nuaym", 17.86, 18.26), ("bin", 18.26, 18.38), ("Abdullah.", 18.38, 18.60),
    ("Onun,", 19.26, 19.56), ("Efendimiz", 19.56, 21.02), ("aleyhisselâmı", 21.02, 21.66), ("öldürmeye", 21.66, 22.16), ("gideceğini", 22.16, 22.60), ("bilince,", 22.60, 22.96),
    ("onun", 22.96, 23.52), ("yolundan", 23.52, 24.00), ("çevirmek", 24.00, 24.36), ("için", 24.36, 24.46), ("diyor", 24.46, 24.60), ("ki:", 24.60, 24.74),
    ("“Ey", 24.74, 24.98), ("Ömer,", 24.98, 25.40), ("sen", 25.46, 26.42), ("önce", 26.42, 27.08), ("kız", 27.08, 28.22), ("kardeşin", 28.22, 28.82),
    ("olan", 28.82, 28.98), ("Fatma", 28.98, 30.04), ("binti", 30.04, 30.40), ("Hattab'a", 30.40, 31.24), ("ve", 31.24, 32.38), ("enişten", 32.38, 32.90),
    ("olan", 32.90, 33.14), ("Said", 33.14, 33.98), ("bin", 33.98, 34.18), ("Zeyd'e", 34.18, 34.55), ("bak.", 34.55, 34.78), ("Onların", 34.78, 36.02),
    ("iman", 36.02, 36.38), ("ettiğinden", 36.38, 36.70), ("haberin", 36.70, 37.06), ("var", 37.06, 37.18), ("mı?”", 37.18, 37.28), ("deyince", 37.28, 37.50),
    ("Hazreti", 37.50, 37.82), ("Ömer", 37.82, 38.00), ("o", 38.00, 38.14), ("öfkeyle", 38.14, 38.52), ("hemen", 38.52, 38.72), ("yolunu", 38.72, 39.08),
    ("değiştiriyor.", 39.08, 39.50), ("Kız", 39.54, 39.64), ("kardeşinin", 39.64, 40.12), ("evine", 40.12, 40.50), ("gidiyor.", 40.50, 40.76), ("Tam", 40.90, 41.28),
    ("evine", 41.28, 41.76), ("varacakken,", 41.76, 42.40), ("içeride", 42.40, 43.22), ("onlara", 43.22, 43.58), ("muallimlik", 43.58, 44.08), ("yapan", 44.08, 44.30),
    ("birisi", 44.30, 44.60), ("var:", 44.60, 44.74), ("Habbab", 44.84, 45.30), ("bin", 45.30, 45.52), ("Eret.", 45.52, 45.72), ("O", 45.84, 46.40),
    ("esnada", 46.40, 46.72), ("ne", 46.72, 46.90), ("okuyor", 46.90, 47.10), ("içeride?", 47.10, 47.44), ("Tâhâ", 47.58, 48.22), ("sûresinden", 48.22, 48.80),
    ("ayetler", 48.80, 49.20), ("okuyor.", 49.20, 49.46), ("Hazreti", 49.72, 50.40), ("Ömer", 50.40, 50.64), ("bunu", 50.64, 50.84), ("işitip", 50.84, 51.32),
    ("vurarak", 51.32, 51.88), ("kapıya", 51.88, 52.22), ("giriyor.", 52.22, 52.60), ("Hazreti", 52.61, 53.74), ("Ömer'in", 53.74, 54.08), ("girdiğini", 54.08, 54.68),
    ("işiten", 54.68, 55.08), ("Habbab", 55.08, 56.14), ("orada", 56.14, 56.54), ("saklanıyor.", 56.54, 57.10), ("Yapacakları", 57.11, 58.08), ("ortada", 58.08, 58.40),
    ("ve", 58.40, 58.54), ("belli.", 58.54, 58.74), ("Bunun", 58.74, 59.28), ("üzerine", 59.28, 59.68), ("Hazreti", 59.68, 60.12), ("Ömer", 60.12, 60.32),
    ("giriyor.", 60.32, 60.64), ("Tek", 60.64, 60.90), ("eliyle", 60.90, 61.30), ("deveyi", 61.30, 61.64), ("yatıran", 61.64, 61.98), ("bir", 61.98, 62.10),
    ("adam", 62.10, 62.26), ("düşünün.", 62.26, 62.70), ("Bir", 62.73, 63.44), ("yumruk", 63.44, 63.96), ("ile", 63.96, 64.18), ("hem", 64.18, 64.58),
    ("kız", 64.58, 64.84), ("kardeşini", 64.84, 65.38), ("hem", 65.38, 65.50), ("eniştesi", 65.50, 66.08), ("Said'i", 66.08, 66.46), ("kanlar", 66.46, 66.90),
    ("içerisinde", 66.90, 67.34), ("bırakıyor.", 67.34, 67.68), ("O", 67.69, 68.46), ("kan", 68.46, 68.72), ("akınca,", 68.72, 69.34), ("Hazreti", 69.36, 70.66),
    ("Ömer'in", 70.66, 71.02), ("de", 71.02, 71.12), ("o", 71.12, 71.24), ("kanı", 71.24, 71.52), ("görüp", 71.52, 71.82), ("yüreği", 71.82, 72.60),
    ("yumuşamaya", 72.60, 73.16), ("başlıyor.", 73.16, 73.54), ("“Siz", 73.56, 74.52), ("ne", 74.52, 74.72), ("okuyordunuz?”", 74.72, 75.28), ("diyor.", 75.28, 75.52),
    ("“Biz", 75.52, 75.72), ("Kur'an", 75.72, 76.04), ("okuyorduk”", 76.04, 76.40), ("diyor.", 76.40, 76.60), ("“Getirin,", 76.63, 77.68), ("ben", 77.68, 77.84),
    ("de", 77.84, 77.98), ("bakacağım”", 77.98, 78.36), ("deyince", 78.36, 78.70), ("kardeşi", 78.71, 79.96), ("Fatma", 79.96, 80.32), ("binti", 80.32, 80.66),
    ("Hattab", 80.66, 81.00), ("“Hayır,", 81.00, 81.50), ("getirmem,", 81.50, 81.96), ("sen", 81.96, 82.08), ("yırtarsın”", 82.08, 82.60), ("diyor.", 82.60, 82.76),
    ("Söz", 82.90, 83.46), ("veriyor", 83.46, 83.72), ("yırtmayacağına.", 83.72, 84.46), ("Bu", 84.58, 85.00), ("sefer", 85.00, 85.16), ("kardeşi", 85.16, 85.56),
    ("Fatma", 85.56, 85.76), ("ne", 85.76, 85.86), ("diyor", 85.86, 86.02), ("biliyor", 86.02, 86.14), ("musunuz?", 86.14, 86.46), ("“O", 86.54, 87.10),
    ("zaman", 87.10, 87.32), ("git,", 87.32, 87.52), ("önce", 87.52, 87.66), ("temizlen”", 87.66, 88.14), ("diyor.", 88.14, 88.28), ("İşte", 88.36, 88.52),
    ("buradaki", 88.52, 88.88), ("ardından", 88.88, 90.04), ("Hazreti", 90.04, 90.62), ("Ömer", 90.62, 90.78), ("Kur'an'ı", 90.78, 91.18), ("eline", 91.18, 91.46),
    ("alırken", 91.46, 91.94), ("içeriden", 91.96, 92.60), ("kim", 92.60, 92.74), ("çıkıyor?", 92.74, 93.10), ("Habbab", 93.58, 94.14), ("bin", 94.14, 94.28),
    ("Eret", 94.28, 94.54), ("çıkıyor.", 94.54, 94.90), ("“Ey", 94.98, 95.16), ("Ömer,", 95.16, 95.50), ("vallahi", 95.50, 96.42), ("ben", 96.42, 96.88),
    ("Resûlullah'ın", 96.88, 97.72), ("senin", 97.74, 98.28), ("için", 98.28, 98.56), ("dua", 98.56, 98.86), ("ettiğini", 98.86, 99.24), ("işittim”", 99.24, 99.56),
    ("diyor.", 99.56, 99.70), ("Orada", 99.80, 100.20), ("zaten", 100.20, 100.52), ("ilk", 100.52, 101.36), ("yarayı", 101.36, 101.74), ("alan,", 101.74, 101.92),
    ("eriyen", 101.92, 102.40), ("Hazreti", 102.42, 102.76), ("Ömer", 102.76, 102.96), ("tamamen", 102.96, 103.52), ("eriyor.", 103.52, 103.74), ("“Söylesene,", 104.36, 104.92),
    ("nerede", 104.92, 105.18), ("Resûlullah?”", 105.18, 105.76), ("diyor.", 105.76, 105.94), ("“Beni", 106.08, 106.28), ("götür", 106.28, 106.60), ("ona”", 106.60, 106.70),
    ("deyince", 106.70, 107.06), ("alıyor", 107.08, 107.92), ("onu,", 107.92, 108.28), ("Dârülerkam'a", 108.28, 109.38), ("götürüyor.", 109.38, 109.72), ("Allah", 109.74, 110.14),
    ("Resûlü", 110.14, 110.46), ("aleyhisselâm", 110.46, 110.82), ("Dârülerkam'da.", 110.82, 111.73), ("O", 111.73, 111.81), ("esnada", 111.81, 112.26), ("kapıda", 112.26, 112.58),
    ("birisi", 112.58, 112.88), ("var.", 112.88, 113.04), ("Dârülerkam'ın", 113.18, 114.02), ("kapısında", 114.02, 114.38), ("kim", 114.46, 114.60), ("var", 114.60, 114.72),
    ("biliyor", 114.72, 114.86), ("musunuz?", 114.86, 115.20), ("Bilal", 115.72, 116.22), ("bin", 116.22, 116.32), ("Rebah", 116.32, 116.60), ("var.", 116.60, 116.78),
    ("Bir", 116.88, 117.28), ("bakıyor", 117.28, 117.60), ("ki", 117.60, 117.72), ("kim", 117.72, 117.90), ("geliyor?", 117.90, 118.14), ("“Ömer", 118.78, 119.28),
    ("geliyor,", 119.28, 119.54), ("Ömer!”", 119.54, 119.88), ("İçeri", 120.22, 120.72), ("koşuyor", 120.72, 121.18), ("can", 121.18, 121.30), ("havliyle.", 121.30, 121.72),
    ("“Görmüyor", 122.54, 123.04), ("musunuz,", 123.04, 123.40), ("Ömer", 123.58, 123.88), ("geliyor!”", 123.88, 124.10), ("diyor.", 124.10, 124.34), ("Ama", 124.68, 125.18),
    ("içeride", 125.18, 125.52), ("bir", 125.52, 125.66), ("dev", 125.66, 125.88), ("daha", 125.88, 126.08), ("var.", 126.08, 126.20), ("Kim", 126.32, 126.50),
    ("var?", 126.50, 126.64), ("Hazreti", 127.54, 128.04), ("Hamza.", 128.04, 128.32), ("“Endişe", 129.38, 129.88), ("etmeyin.", 129.88, 130.32), ("O", 130.34, 130.42),
    ("Ömer", 130.42, 130.70), ("ise", 130.70, 130.88), ("ben", 130.88, 131.58), ("de", 131.58, 131.82), ("Hamza'yım”", 131.82, 132.28), ("diyor.", 132.28, 132.42),
    ("“Açın", 132.48, 132.92), ("kapıyı”", 132.92, 133.26), ("diyor.", 133.26, 133.46), ("Hazreti", 134.10, 134.60), ("Ömer", 134.60, 134.86), ("içeri", 134.86, 135.20),
    ("girdikten", 135.20, 135.64), ("sonra", 135.64, 135.94), ("Efendimiz", 135.95, 136.70), ("aleyhisselâm", 136.70, 137.26), ("daha", 137.26, 137.40), ("önce", 137.40, 137.54),
    ("pek", 137.54, 137.78), ("yapmadığı", 137.78, 138.16), ("bir", 138.16, 138.24), ("şeyi", 138.24, 138.36), ("Hazreti", 138.37, 138.68), ("Ömer", 138.68, 138.86),
    ("için", 138.86, 138.98), ("yapıyor.", 138.98, 139.20), ("Yakasından", 139.72, 140.20), ("yapışıyor:", 140.20, 140.70), ("“Söylesene,", 141.44, 142.20), ("artık", 142.20, 142.34),
    ("iman", 142.34, 142.80), ("etmeyecek", 142.80, 143.26), ("misin?”", 143.26, 143.40), ("Hazreti", 143.86, 144.62), ("Ömer", 144.62, 144.84), ("orada", 144.84, 145.02),
    ("şehadet", 145.02, 145.54), ("cümlesine", 145.54, 145.92), ("geldi.", 145.92, 146.14), ("Ve", 146.32, 146.43), ("ileride", 146.43, 146.80), ("diyecek", 146.80, 147.10),
    ("ki:", 147.10, 147.28), ("“Orada", 147.28, 147.76), ("Resûlullah", 147.76, 148.22), ("aleyhisselâm", 148.22, 148.62), ("beni", 148.62, 148.80), ("salladıkça", 148.80, 149.52),
    ("imanın", 149.54, 150.54), ("sineme", 150.54, 151.18), ("yerleştiğini", 151.18, 151.92), ("hissettim”", 151.92, 152.32), ("diyecek.", 152.32, 152.64), ("Artık", 152.90, 153.66),
    ("Efendimizin", 153.66, 154.26), ("arkasında", 154.26, 155.04), ("bir", 155.04, 155.70), ("Hamza'sı,", 155.70, 156.44), ("bir", 156.44, 157.10), ("de", 157.10, 157.30),
    ("Ömer'i", 157.30, 157.78), ("var.", 157.78, 157.86), ("Hazreti", 158.04, 158.58), ("Hamza", 158.58, 158.78), ("kapının", 158.78, 159.14), ("arkasında,", 159.14, 159.60),
    ("“Bırakın,", 159.62, 160.06), ("o", 160.06, 160.24), ("Ömer'se", 160.24, 160.68), ("ben", 160.68, 160.80), ("de", 160.80, 160.98), ("Hamza'yım”", 160.98, 161.40),
    ("dediği", 161.42, 161.72), ("cümle", 161.72, 162.06), ("esnasında", 162.06, 162.68), ("daha", 162.68, 163.32), ("iman", 163.32, 163.78), ("edişinin", 163.78, 164.14),
    ("üçüncü", 164.14, 164.78), ("günüdür,", 164.78, 165.12), ("biliyor", 165.12, 165.50), ("musunuz?", 165.50, 166.04), ("Allah", 166.06, 166.34), ("Allah!", 166.34, 166.52),
    ("İman", 166.54, 167.42), ("edişinin,", 167.42, 167.82), ("inanışının", 167.96, 168.64), ("üçüncü", 168.64, 169.18), ("gününde", 169.18, 169.50), ("canını", 169.52, 170.56),
    ("feda", 170.56, 170.88), ("edebilecek", 170.88, 171.30), ("kadar", 171.30, 171.48), ("nasıl", 171.50, 172.10), ("böyle", 172.10, 172.32), ("sağlam", 172.32, 172.72),
    ("durabiliyorlar?", 172.72, 173.24), ("Bunun", 173.65, 173.98), ("tek", 173.98, 174.28), ("bir", 174.28, 174.46), ("kelimesi:", 174.46, 174.86), ("samimiyet.", 174.86, 175.20),
    ("Başka", 175.22, 175.44), ("hiçbir", 175.44, 175.66), ("açıklaması", 175.66, 176.24), ("yok.", 176.24, 176.38),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.45, "Mekke'de sürekli [zehir üreten] bir meclis var."),
    (2.5, 3.6, "Onun ismi [Dârünnedve.]"),
    (3.62, 5.07, "Dârünnedve'de de konuşuluyor:"),
    (5.08, 7.19, "“Artık Muhammed'in [aleyhissalâtü vesselâm]"),
    (7.2, 8.35, "[öldürülmesi lazım]” deniyor."),
    (8.4, 10.5, "Ve bu vazife kime düşüyor? [Hazreti Ömer'e] düşüyor."),
    (10.58, 13.13, "Hazreti Ömer Efendimiz [kılıcını] kuşanıyor"),
    (13.14, 16.35, "ve Resûlullah aleyhisselâm'ı [öldürmek için] yola çıkıyor."),
    (16.4, 18.65, "Yolda bir akrabasıyla denk geliyor: [Nuaym bin Abdullah.]"),
    (19.2, 22.95, "Onun, Efendimiz aleyhisselâmı öldürmeye [gideceğini bilince,]"),
    (22.96, 24.73, "onun [yolundan çevirmek] için diyor ki:"),
    (24.74, 28.97, "“[Ey Ömer,] sen önce kız kardeşin olan"),
    (28.98, 31.23, "[Fatma binti Hattab'a]"),
    (31.24, 34.77, "ve enişten olan [Said bin Zeyd'e] bak."),
    (34.78, 37.49, "Onların [iman ettiğinden] haberin var mı?” deyince"),
    (37.5, 39.52, "Hazreti Ömer o [öfkeyle] hemen yolunu değiştiriyor."),
    (39.53, 40.8, "Kız kardeşinin [evine] gidiyor."),
    (40.85, 42.39, "Tam evine varacakken,"),
    (42.4, 44.78, "içeride onlara [muallimlik yapan] birisi var:"),
    (44.8, 45.75, "[Habbab bin Eret.]"),
    (45.82, 47.5, "O esnada ne okuyor içeride?"),
    (47.52, 49.5, "[Tâhâ sûresinden] ayetler okuyor."),
    (49.7, 52.6, "Hazreti Ömer bunu işitip [vurarak] kapıya giriyor."),
    (52.61, 56.13, "Hazreti Ömer'in girdiğini işiten [Habbab]"),
    (56.14, 57.1, "orada [saklanıyor.]"),
    (57.11, 58.73, "[Yapacakları] ortada ve belli."),
    (58.74, 60.63, "Bunun üzerine [Hazreti Ömer] giriyor."),
    (60.64, 62.72, "[Tek eliyle] deveyi yatıran bir adam düşünün."),
    (62.73, 65.37, "[Bir yumruk] ile hem kız kardeşini"),
    (65.38, 67.68, "hem eniştesi Said'i [kanlar içerisinde] bırakıyor."),
    (67.69, 69.35, "O kan akınca,"),
    (69.36, 71.81, "Hazreti Ömer'in de o kanı görüp"),
    (71.82, 73.55, "[yüreği yumuşamaya] başlıyor."),
    (73.56, 75.51, "“[Siz ne okuyordunuz?]” diyor."),
    (75.52, 76.62, "“Biz [Kur'an] okuyorduk” diyor."),
    (76.63, 78.7, "“[Getirin,] ben de bakacağım” deyince"),
    (78.71, 80.99, "kardeşi [Fatma binti Hattab]"),
    (81.0, 82.8, "“Hayır, getirmem, [sen yırtarsın]” diyor."),
    (82.88, 84.5, "[Söz veriyor] yırtmayacağına."),
    (84.55, 86.5, "Bu sefer kardeşi Fatma ne diyor biliyor musunuz?"),
    (86.52, 88.3, "“O zaman git, [önce temizlen]” diyor."),
    (88.34, 90.03, "İşte buradaki ardından"),
    (90.04, 91.95, "Hazreti Ömer [Kur'an'ı] eline alırken"),
    (91.96, 93.12, "içeriden [kim çıkıyor?]"),
    (93.5, 94.92, "[Habbab bin Eret] çıkıyor."),
    (94.94, 97.73, "“[Ey Ömer,] vallahi ben Resûlullah'ın"),
    (97.74, 99.72, "senin için [dua ettiğini] işittim” diyor."),
    (99.78, 102.41, "Orada zaten ilk yarayı alan, [eriyen]"),
    (102.42, 103.76, "Hazreti Ömer [tamamen eriyor.]"),
    (104.3, 105.96, "“Söylesene, [nerede Resûlullah?]” diyor."),
    (106.0, 107.07, "“[Beni götür ona]” deyince"),
    (107.08, 109.73, "alıyor onu, [Dârülerkam'a] götürüyor."),
    (109.74, 111.51, "Allah Resûlü aleyhisselâm Dârülerkam'da."),
    (111.52, 113.06, "O esnada [kapıda] birisi var."),
    (113.12, 115.25, "Dârülerkam'ın kapısında [kim var] biliyor musunuz?"),
    (115.6, 116.8, "[Bilal bin Rebah] var."),
    (116.82, 118.2, "Bir bakıyor ki [kim geliyor?]"),
    (118.7, 119.92, "[“Ömer geliyor, Ömer!”]"),
    (120.2, 121.75, "İçeri koşuyor [can havliyle.]"),
    (122.5, 124.4, "“[Görmüyor musunuz,] Ömer geliyor!” diyor."),
    (124.6, 126.7, "Ama içeride [bir dev] daha var. Kim var?"),
    (127.5, 128.35, "[Hazreti Hamza.]"),
    (129.3, 130.27, "“[Endişe etmeyin.]"),
    (130.34, 132.45, "O Ömer ise [ben de Hamza'yım]” diyor."),
    (132.46, 133.5, "“[Açın kapıyı]” diyor."),
    (134.05, 135.94, "Hazreti Ömer içeri girdikten sonra"),
    (135.95, 138.36, "[Efendimiz aleyhisselâm] daha önce pek yapmadığı bir şeyi"),
    (138.37, 139.25, "Hazreti Ömer için yapıyor."),
    (139.7, 140.75, "[Yakasından] yapışıyor:"),
    (141.4, 143.42, "“Söylesene, artık [iman etmeyecek misin?]”"),
    (143.8, 146.18, "Hazreti Ömer orada [şehadet cümlesine] geldi."),
    (146.28, 147.27, "Ve ileride diyecek ki:"),
    (147.28, 149.53, "“Orada Resûlullah aleyhisselâm beni [salladıkça]"),
    (149.54, 152.66, "[imanın sineme] yerleştiğini hissettim” diyecek."),
    (152.85, 155.03, "Artık Efendimizin arkasında"),
    (155.04, 157.9, "bir [Hamza'sı,] bir de [Ömer'i] var."),
    (158.0, 159.61, "Hazreti Hamza kapının arkasında,"),
    (159.62, 161.41, "“Bırakın, o Ömer'se [ben de Hamza'yım]”"),
    (161.42, 162.67, "dediği cümle esnasında"),
    (162.68, 166.05, "daha iman edişinin [üçüncü günüdür,] biliyor musunuz?"),
    (166.06, 166.53, "Allah Allah!"),
    (166.54, 169.51, "İman edişinin, inanışının [üçüncü gününde]"),
    (169.52, 171.49, "[canını feda] edebilecek kadar"),
    (171.5, 173.3, "nasıl böyle [sağlam] durabiliyorlar?"),
    (173.6, 175.21, "Bunun tek bir kelimesi: [samimiyet.]"),
    (175.22, 176.5, "[Başka hiçbir] açıklaması yok."),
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
