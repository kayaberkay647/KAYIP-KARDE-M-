#!/usr/bin/env python3
"""KARANLIK ADADAKİ ÇUVALLAR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Fırtınadan karanlık bir adaya sığınan gemi, kaptanın 'çuvallarınıza taş doldurun' emri ve sabah altına dönüşen taşlar. Hikâye bölümü tarihî; ders bölümünde çuvalını namaz, oruç, infak, ilim ve sohbetle dolduran insanlar günümüzdendir. Peygamber Efendimiz hiçbir şekilde tasvir edilmez, yalnız yeşil kubbe ve ışık görünür. Anlatıcı görünmez, adı ve logosu gösterilmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 179.2           # kaynak 181.2 sn; son söz 178.6'da biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 181.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(3.9, 'derin', 0.3), (9.1, 'tik', 0.25), (12.7, 'vuus', 0.15), (47.0, 'tik', 0.2), (53.6, 'vuus', 0.2), (55.6, 'yuksel', 0.3), (64.4, 'billur', 0.4), (66.6, 'yuksel', 0.3), (86.0, 'derin', 0.3), (98.0, 'yuksel', 0.25), (105.9, 'billur', 0.35), (114.2, 'billur', 0.3), (115.5, 'billur', 0.3), (117.0, 'billur', 0.3), (118.5, 'billur', 0.3), (120.0, 'billur', 0.3), (125.4, 'derin', 0.3), (149.5, 'yuksel', 0.3), (162.0, 'billur', 0.35), (165.4, 'yuksel', 0.25), (179.6, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.08), ("kaptan,", 0.08, 0.78), ("mürettebatıyla", 0.78, 1.64), ("birlikte", 1.64, 2.02), ("bir", 2.02, 2.36), ("gemide", 2.36, 2.74),
    ("seyahat", 2.74, 3.20), ("ediyordu.", 3.20, 3.62), ("Şiddetli", 3.74, 4.26), ("bir", 4.26, 4.38), ("yağmurla", 4.38, 4.86), ("beraber", 4.86, 5.20),
    ("bir", 5.20, 5.56), ("fırtınaya", 5.56, 6.10), ("rast", 6.10, 6.36), ("gelince,", 6.36, 6.72), ("buldukları", 6.72, 7.36), ("bir", 7.36, 7.56),
    ("adaya", 7.56, 8.02), ("sığındılar.", 8.02, 8.66), ("Ateş", 8.88, 9.24), ("yakamıyorlardı", 9.24, 10.04), ("ve", 10.04, 10.18), ("zifiri", 10.18, 10.56),
    ("karanlık", 10.56, 11.06), ("vardı.", 11.06, 11.26), ("Göz", 11.40, 11.68), ("gözü", 11.68, 12.00), ("görmüyordu.", 12.00, 12.52), ("Kaptan,", 12.66, 13.08),
    ("mürettebatına", 13.08, 13.88), ("şöyle", 13.88, 14.14), ("bir", 14.14, 14.38), ("emir", 14.38, 14.72), ("verdi.", 14.72, 14.96), ("Dedi", 15.16, 15.38),
    ("ki:", 15.38, 15.52), ("“Herkes", 15.52, 15.98), ("kendine", 15.98, 16.56), ("bir", 16.56, 16.74), ("çuval", 16.74, 17.20), ("alsın", 17.20, 17.80),
    ("ve", 17.80, 18.04), ("adadan", 18.04, 18.56), ("toplayabildiği", 18.56, 19.50), ("kadar", 19.50, 19.74), ("taş", 19.74, 20.12), ("toplasın.”", 20.12, 20.78),
    ("Mürettebat", 20.84, 21.36), ("bu", 21.36, 21.50), ("emri", 21.50, 21.78), ("alınca", 21.78, 22.12), ("üç", 22.12, 22.28), ("gruba", 22.28, 22.72),
    ("ayrıldılar.", 22.72, 23.24), ("Birinci", 23.42, 23.76), ("grup", 23.76, 23.96), ("dedi", 23.96, 24.18), ("ki:", 24.18, 24.42), ("“Çok", 24.42, 24.70),
    ("yorgunuz,", 24.70, 25.24), ("böyle", 25.24, 25.48), ("bir", 25.48, 25.70), ("şeyle", 25.70, 25.98), ("uğraşamayız.”", 25.98, 26.78), ("Ve", 26.78, 26.98),
    ("bir", 26.98, 27.12), ("kenara", 27.12, 27.42), ("çekilip", 27.42, 27.88), ("uyudular.", 27.88, 28.34), ("İkinci", 28.34, 28.94), ("grup", 28.94, 29.14),
    ("dedi", 29.14, 29.40), ("ki:", 29.40, 29.56), ("“Kaptanımızın", 29.56, 30.28), ("bir", 30.28, 30.38), ("bildiği", 30.38, 30.78), ("vardır.", 30.78, 31.10),
    ("Biraz", 31.34, 31.56), ("taş", 31.56, 31.86), ("toplayalım", 31.86, 32.38), ("fakat", 32.38, 32.68), ("biz", 32.68, 32.88), ("de", 32.88, 33.00),
    ("çok", 33.00, 33.18), ("yorgunuz,", 33.18, 33.64), ("sonra", 33.64, 33.88), ("yatarız.”", 33.88, 34.48), ("Üç-beş", 34.56, 34.88), ("taş", 34.88, 35.14),
    ("topladıktan", 35.14, 35.82), ("sonra", 35.82, 36.14), ("onlar", 36.14, 36.66), ("da", 36.66, 36.92), ("uykuya", 36.92, 37.50), ("çekildiler.", 37.50, 38.02),
    ("Üçüncü", 38.24, 38.60), ("grupsa:", 38.60, 39.02), ("“Kaptanımız", 39.02, 39.94), ("hikmetli", 39.94, 40.64), ("bir", 40.64, 40.80), ("insandır.", 40.80, 41.32),
    ("Eğer", 41.60, 41.78), ("o", 41.78, 41.96), ("‘toplayın’", 41.96, 42.46), ("dediyse,", 42.46, 42.92), ("onun", 42.92, 43.34), ("emrine", 43.34, 44.04),
    ("uymak", 44.04, 44.58), ("bizim", 44.58, 44.88), ("sadakatimizin", 44.88, 45.84), ("gereğidir”", 45.84, 46.20), ("dediler", 46.20, 46.60), ("ve", 46.60, 46.90),
    ("çuvallarına", 46.90, 47.74), ("taşları", 47.74, 48.26), ("doldurdular.", 48.26, 48.88), ("Gün", 49.14, 49.26), ("aydınlanmadan", 49.26, 50.20), ("evvel", 50.20, 50.76),
    ("kaptan,", 50.76, 51.28), ("tekrar", 51.28, 51.56), ("gemiye", 51.56, 52.14), ("dönülmesini", 52.14, 52.80), ("emretti.", 52.80, 53.44), ("Gemiye", 53.46, 53.86),
    ("döndüler,", 53.86, 54.34), ("yola", 54.34, 54.76), ("çıktılar.", 54.76, 55.24), ("Güneş", 55.24, 55.88), ("doğduktan", 55.88, 56.48), ("sonra,", 56.48, 56.74),
    ("her", 56.74, 57.06), ("taraf", 57.06, 57.36), ("aydınlanınca", 57.36, 58.26), ("kaptan", 58.26, 58.74), ("dedi", 58.74, 58.96), ("ki:", 58.96, 59.18),
    ("“Herkes", 59.18, 59.62), ("kendi", 59.62, 60.08), ("çuvalına", 60.08, 60.74), ("baksın.”", 60.74, 61.28), ("Herkes", 61.28, 61.68), ("kendi", 61.68, 61.98),
    ("çuvalını", 61.98, 62.56), ("açınca", 62.56, 63.08), ("bir", 63.08, 63.30), ("de", 63.30, 63.46), ("ne", 63.46, 63.62), ("görsün?", 63.62, 64.24),
    ("Çuvallar", 64.32, 65.04), ("altınla", 65.04, 65.68), ("dolmuştu.", 65.68, 66.32), ("Üçüncü", 66.44, 66.76), ("gruptakiler", 66.76, 67.50), ("bayram", 67.50, 68.04),
    ("ettiler,", 68.04, 68.46), ("çok", 68.54, 68.68), ("sevindiler.", 68.68, 69.32), ("“İyi", 69.46, 69.54), ("ki", 69.54, 69.68), ("kaptanımızın", 69.68, 70.44),
    ("emrine", 70.44, 70.80), ("itaat", 70.80, 71.18), ("etmişiz,", 71.18, 71.68), ("sadakat", 71.68, 72.04), ("göstermişiz.", 72.04, 72.90), ("Gerçi", 72.96, 73.24),
    ("az", 73.24, 73.42), ("bir", 73.42, 73.60), ("şey", 73.60, 73.80), ("yorulduk", 73.80, 74.24), ("ama", 74.24, 74.40), ("kesinlikle", 74.40, 75.22),
    ("buna", 75.22, 75.38), ("değdi”", 75.38, 75.76), ("dediler.", 75.76, 76.08), ("İkinci", 76.34, 76.70), ("gruptakilerse", 76.70, 77.64), ("dövünmeye", 77.64, 78.34),
    ("başladı:", 78.34, 78.82), ("“Ah", 79.04, 79.18), ("keşke", 79.18, 79.78), ("kaptanın", 79.78, 80.28), ("sözünü", 80.28, 80.76), ("daha", 80.76, 81.02),
    ("çok", 81.02, 81.26), ("dinleseydik,", 81.26, 82.10), ("daha", 82.14, 82.36), ("çok", 82.36, 82.60), ("altın", 82.60, 83.00), ("toplasaydık.", 83.00, 83.84),
    ("Boşa", 83.84, 84.18), ("geçirmişiz", 84.18, 84.80), ("zamanımızı”", 84.80, 85.26), ("dediler.", 85.26, 85.68), ("İlk", 85.80, 86.08), ("gruptakilerse", 86.08, 87.06),
    ("kendilerini", 87.06, 87.82), ("helak", 87.82, 88.24), ("edecek", 88.24, 88.70), ("derecede", 88.70, 89.14), ("üzüldüler.", 89.14, 89.70), ("“Nasıl", 89.90, 90.24),
    ("oldu", 90.24, 90.60), ("da", 90.60, 90.76), ("biz", 90.76, 91.10), ("nefsimize,", 91.10, 91.80), ("rahatımıza", 91.96, 92.52), ("düştük,", 92.52, 93.10),
    ("uykuya", 93.16, 93.58), ("yenik", 93.58, 93.88), ("düştük,", 93.88, 94.44), ("hüsrana", 94.50, 95.00), ("uğradık,", 95.00, 95.72), ("iflas", 95.80, 96.22),
    ("edenlerden", 96.22, 96.94), ("olduk”", 96.94, 97.26), ("dediler.", 97.26, 97.60), ("İşte", 97.82, 98.10), ("bizler", 98.10, 98.74), ("de", 98.74, 98.90),
    ("bir", 98.90, 99.18), ("geminin", 99.18, 99.70), ("içinde,", 99.70, 100.12), ("zaman", 100.12, 100.94), ("nehrinde", 100.94, 101.58), ("yolculuk", 101.58, 102.06),
    ("yapıyoruz.", 102.06, 102.48), ("Hayatın", 102.76, 103.30), ("fırtınalarından", 103.30, 104.22), ("bir", 104.22, 104.62), ("adaya", 104.62, 105.18), ("sığındık.", 105.18, 105.82),
    ("Bu", 105.82, 105.94), ("adanın", 105.94, 106.34), ("adı:", 106.34, 106.94), ("Üç", 106.94, 107.44), ("Aylar.", 107.44, 107.86), ("Ve", 107.86, 108.02),
    ("kaptanımız", 108.02, 108.60), ("olan", 108.60, 108.86), ("Peygamber", 108.86, 109.38), ("Efendimiz", 109.38, 109.91), ("(a.s.m.)", 109.91, 110.38), ("diyor", 110.38, 110.70),
    ("ki:", 110.70, 110.91), ("“Çuvallarınıza", 111.16, 112.06), ("toplayabildiğiniz", 112.06, 113.06), ("kadar", 113.06, 113.38), ("namaz", 113.38, 113.84), ("altınından,", 113.84, 114.77),
    ("oruç", 114.77, 115.16), ("yakutundan,", 115.16, 116.09), ("infak", 116.28, 116.84), ("elmasından,", 116.84, 117.58), ("ilim", 117.88, 118.32), ("mücevherinden,", 118.32, 119.08),
    ("sohbet", 119.38, 119.84), ("incilerinden,", 119.84, 120.70), ("doldurabildiğinizi", 120.70, 121.74), ("doldurun”", 121.74, 122.26), ("dedi.", 122.26, 122.48), ("Kimimiz", 122.66, 123.14),
    ("nefsine", 123.14, 123.94), ("mağlup", 123.94, 124.48), ("düşecek", 124.48, 125.00), ("ve", 125.00, 125.32), ("çuvalı", 125.32, 125.80), ("boş", 125.80, 126.02),
    ("bir", 126.02, 126.22), ("şekilde", 126.22, 126.66), ("ahirete", 126.66, 127.20), ("gidince", 127.20, 127.54), ("inanılmaz", 127.54, 128.40), ("bir", 128.40, 128.52),
    ("pişmanlık", 128.52, 129.14), ("yaşayacak.", 129.14, 129.66), ("Ahirete", 129.66, 130.28), ("gittiği", 130.28, 130.72), ("zaman:", 130.72, 131.02), ("“Keşke", 131.02, 131.52),
    ("daha", 131.52, 131.80), ("fazla", 131.80, 132.16), ("sadaka", 132.16, 132.54), ("verseydim,", 132.54, 133.26), ("keşke", 133.28, 133.60), ("daha", 133.60, 133.86),
    ("fazla", 133.86, 134.18), ("namaz", 134.18, 134.58), ("kılsaydım,", 134.58, 135.30), ("keşke", 135.30, 135.60), ("daha", 135.60, 135.78), ("fazla", 135.78, 136.14),
    ("Kur’an", 136.14, 136.46), ("okusaydım,", 136.46, 137.04), ("salavat", 137.04, 137.40), ("getirseydim,", 137.40, 138.16), ("ilim", 138.16, 138.48), ("sohbetine", 138.48, 139.02),
    ("gitseydim,", 139.02, 139.64), ("ilimle", 139.64, 140.00), ("meşgul", 140.00, 140.40), ("olsaydım,", 140.40, 140.90), ("imanımı", 140.94, 141.42), ("kuvvetlendirseydim;", 141.42, 142.58),
    ("boşa", 142.58, 142.86), ("geçirmişim.", 142.86, 143.56), ("Keşke", 143.58, 143.82), ("daha", 143.82, 144.02), ("fazla", 144.02, 144.34), ("yapsaydım.", 144.34, 144.98),
    ("Ebedî", 145.00, 145.44), ("hayatım", 145.44, 145.92), ("için", 145.92, 146.08), ("ne", 146.08, 146.24), ("kadar", 146.24, 146.46), ("az", 146.46, 146.80),
    ("yatırım", 146.80, 147.24), ("yapmışım”", 147.24, 147.74), ("diye", 147.74, 147.88), ("dövünecek,", 147.88, 148.64), ("kahredecek.", 148.64, 149.32), ("Kimisi", 149.32, 149.80),
    ("de", 149.80, 150.00), ("Rabbine", 150.00, 150.58), ("hamd", 150.58, 150.94), ("edecek:", 150.94, 151.32), ("“Elhamdülillah", 151.42, 152.31), ("ki", 152.31, 152.49),
    ("ben", 152.49, 152.73), ("Peygamber", 152.73, 153.32), ("Efendimiz", 153.32, 153.91), ("(a.s.m.)’ın", 153.91, 154.63), ("sözünü", 154.63, 155.04), ("dinledim", 155.04, 155.57),
    ("ve", 155.86, 156.00), ("çuvallarımı", 156.00, 156.68), ("doldurdum.", 156.68, 157.32), ("Yapabildiğim", 157.42, 157.96), ("kadar,", 157.96, 158.26), ("maksimum", 158.26, 159.08),
    ("gayretle", 159.08, 159.76), ("Allah’ın", 159.82, 160.22), ("rızasını", 160.22, 160.60), ("kazanacak", 160.60, 161.08), ("işler", 161.08, 161.46), ("yaptım.", 161.46, 161.94),
    ("Elhamdülillah,", 161.96, 162.58), ("şimdi", 162.58, 162.88), ("hizmet", 162.88, 163.58), ("bitti,", 163.58, 164.08), ("ücret", 164.18, 164.76), ("vakti.”", 164.76, 165.16),
    ("Rabbim", 165.22, 165.70), ("üç", 165.70, 165.86), ("ayları", 165.86, 166.52), ("en", 166.52, 166.80), ("iyi", 166.80, 167.16), ("şekilde", 167.16, 167.46),
    ("değerlendirmeyi", 167.46, 168.40), ("bizlere", 168.40, 168.72), ("nasip", 168.72, 169.08), ("etsin.", 169.08, 169.40), ("Şu", 169.42, 169.68), ("üç", 169.68, 170.00),
    ("aylarda", 170.00, 170.84), ("affedilmiş", 170.84, 171.94), ("olanların", 171.94, 172.78), ("zümresine", 172.78, 173.44), ("dahil", 173.44, 173.92), ("olacak", 173.92, 174.06),
    ("işler", 174.06, 174.62), ("yapmayı,", 174.62, 175.12), ("tövbeler", 175.30, 175.96), ("etmeyi,", 175.96, 176.50), ("ibadetler", 176.60, 177.20), ("yapmayı", 177.20, 177.62),
    ("bizlere", 177.62, 177.94), ("nasip", 177.94, 178.30), ("etsin.", 178.30, 178.58),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.0, "Bir [kaptan], mürettebatıyla birlikte"),
    (2.01, 3.72, "bir gemide seyahat ediyordu."),
    (3.74, 5.19, "Şiddetli bir yağmurla beraber"),
    (5.2, 6.7, "bir [fırtınaya] rast gelince,"),
    (6.72, 8.85, "buldukları bir adaya sığındılar."),
    (8.88, 9.95, "Ateş yakamıyorlardı"),
    (9.97, 12.62, "ve [zifiri karanlık] vardı. Göz gözü görmüyordu."),
    (12.66, 15.14, "Kaptan, mürettebatına şöyle bir [emir] verdi."),
    (15.16, 17.78, "Dedi ki: “Herkes kendine bir [çuval] alsın"),
    (17.8, 20.82, "ve adadan toplayabildiği kadar [taş] toplasın.”"),
    (20.84, 23.4, "Mürettebat bu emri alınca [üç gruba] ayrıldılar."),
    (23.42, 25.2, "[Birinci grup] dedi ki: “Çok yorgunuz,"),
    (25.22, 26.76, "böyle bir şeyle uğraşamayız.”"),
    (26.78, 28.32, "Ve bir kenara çekilip [uyudular]."),
    (28.34, 29.55, "[İkinci grup] dedi ki:"),
    (29.56, 31.32, "“Kaptanımızın bir bildiği vardır."),
    (31.34, 32.67, "Biraz taş toplayalım fakat"),
    (32.68, 34.5, "biz de çok yorgunuz, sonra yatarız.”"),
    (34.56, 36.12, "[Üç-beş taş] topladıktan sonra"),
    (36.13, 38.22, "onlar da uykuya çekildiler."),
    (38.24, 41.58, "[Üçüncü grupsa]: “Kaptanımız hikmetli bir insandır."),
    (41.6, 44.56, "Eğer o ‘toplayın’ dediyse, onun emrine uymak"),
    (44.57, 46.58, "bizim [sadakatimizin] gereğidir” dediler"),
    (46.6, 49.12, "ve çuvallarına [taşları doldurdular]."),
    (49.14, 51.26, "Gün aydınlanmadan evvel kaptan,"),
    (51.28, 53.44, "tekrar [gemiye] dönülmesini emretti."),
    (53.46, 55.22, "Gemiye döndüler, yola çıktılar."),
    (55.24, 58.24, "Güneş doğduktan sonra, her taraf aydınlanınca"),
    (58.25, 61.26, "kaptan dedi ki: “Herkes kendi [çuvalına] baksın.”"),
    (61.28, 64.3, "Herkes kendi çuvalını açınca bir de ne görsün?"),
    (64.32, 66.42, "Çuvallar [altınla] dolmuştu."),
    (66.44, 69.38, "[Üçüncü gruptakiler] bayram ettiler, çok sevindiler."),
    (69.4, 70.79, "“İyi ki kaptanımızın emrine"),
    (70.8, 72.94, "itaat etmişiz, [sadakat] göstermişiz."),
    (72.96, 74.39, "Gerçi az bir şey yorulduk ama"),
    (74.4, 76.32, "kesinlikle buna [değdi]” dediler."),
    (76.34, 79.02, "[İkinci gruptakilerse] dövünmeye başladı:"),
    (79.04, 82.12, "“Ah [keşke] kaptanın sözünü daha çok dinleseydik,"),
    (82.13, 83.83, "daha çok altın toplasaydık."),
    (83.84, 85.78, "Boşa geçirmişiz zamanımızı” dediler."),
    (85.8, 87.81, "[İlk gruptakilerse] kendilerini"),
    (87.82, 89.88, "helak edecek derecede üzüldüler."),
    (89.9, 93.14, "“Nasıl oldu da biz [nefsimize], rahatımıza düştük,"),
    (93.16, 95.78, "uykuya yenik düştük, [hüsrana] uğradık,"),
    (95.8, 97.8, "iflas edenlerden olduk” dediler."),
    (97.82, 99.68, "İşte [bizler] de bir geminin"),
    (99.7, 102.74, "içinde, [zaman nehrinde] yolculuk yapıyoruz."),
    (102.76, 105.8, "Hayatın fırtınalarından bir [adaya] sığındık."),
    (105.82, 107.84, "Bu adanın adı: [Üç Aylar]."),
    (107.86, 108.85, "Ve kaptanımız olan"),
    (108.86, 111.1, "[Peygamber Efendimiz] (a.s.m.) diyor ki:"),
    (111.12, 113.36, "“Çuvallarınıza toplayabildiğiniz kadar"),
    (113.38, 116.26, "[namaz] altınından, [oruç] yakutundan,"),
    (116.28, 119.36, "[infak] elmasından, [ilim] mücevherinden,"),
    (119.38, 120.69, "[sohbet] incilerinden,"),
    (120.7, 122.64, "doldurabildiğinizi doldurun” dedi."),
    (122.66, 124.98, "Kimimiz [nefsine] mağlup düşecek"),
    (125.0, 127.52, "ve çuvalı [boş] bir şekilde ahirete gidince"),
    (127.54, 129.64, "inanılmaz bir pişmanlık yaşayacak."),
    (129.66, 131.01, "Ahirete gittiği zaman:"),
    (131.02, 133.26, "“[Keşke] daha fazla sadaka verseydim,"),
    (133.28, 135.28, "keşke daha fazla [namaz] kılsaydım,"),
    (135.3, 137.03, "keşke daha fazla [Kur’an] okusaydım,"),
    (137.04, 138.14, "salavat getirseydim,"),
    (138.16, 140.92, "[ilim] sohbetine gitseydim, ilimle meşgul olsaydım,"),
    (140.94, 143.56, "imanımı kuvvetlendirseydim; [boşa] geçirmişim."),
    (143.57, 144.98, "Keşke daha fazla yapsaydım."),
    (145.0, 147.72, "[Ebedî hayatım] için ne kadar az yatırım yapmışım”"),
    (147.73, 149.3, "diye dövünecek, kahredecek."),
    (149.32, 151.4, "Kimisi de Rabbine [hamd] edecek:"),
    (151.42, 153.31, "“[Elhamdülillah] ki ben Peygamber"),
    (153.32, 155.84, "Efendimiz (a.s.m.)’ın sözünü dinledim"),
    (155.86, 157.4, "ve [çuvallarımı] doldurdum."),
    (157.42, 159.8, "Yapabildiğim kadar, maksimum gayretle"),
    (159.82, 161.94, "Allah’ın [rızasını] kazanacak işler yaptım."),
    (161.96, 165.2, "Elhamdülillah, şimdi hizmet bitti, [ücret vakti].”"),
    (165.22, 167.44, "Rabbim [üç ayları] en iyi şekilde"),
    (167.45, 169.4, "değerlendirmeyi bizlere nasip etsin."),
    (169.42, 172.76, "Şu üç aylarda [affedilmiş] olanların"),
    (172.77, 175.28, "zümresine dahil olacak işler yapmayı,"),
    (175.3, 177.18, "[tövbeler] etmeyi, ibadetler"),
    (177.19, 178.9, "yapmayı bizlere nasip etsin."),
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
