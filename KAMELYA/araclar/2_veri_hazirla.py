#!/usr/bin/env python3
"""KAMELYA — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Askerde koşmaktan kurtulmak için 'müteahhit var mı?' sorusuna el kaldıran Cem'in anısı: süslü kamelya projesi, bölük tuvaletinde öğle uykuları, uzman çavuşun tehdidi ve kamelyanın hiç bitmemesi için başlatılan su kanalı. Sonunda komutan: 'Koşmayayım diye Amasya'ya su getiren Ferhat oldun!' Tek erkek anlatıcı; herkesin ağzı yalnız kendi sözünde oynar. Argo sözler bıplanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 124.5           # video 124.62 sn; son söz 124.2'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("İlk", 0.00, 0.26), ("3", 0.26, 0.42), ("gün", 0.42, 0.68), ("bizi", 0.68, 0.88), ("bir", 0.88, 1.04), ("koşturdular", 1.04, 1.74),
    ("Ben", 1.80, 1.94), ("ömrümde", 1.94, 2.34), ("böyle", 2.34, 2.52), ("bir", 2.52, 2.70), ("koşma", 2.70, 3.00), ("görmedim", 3.00, 3.36),
    ("Bir", 3.38, 3.48), ("Sürekli", 3.48, 4.00), ("sürekli", 4.00, 4.38), ("koşuyor", 4.38, 4.72), ("Dedim", 4.80, 5.10), ("***", 5.10, 5.58),
    ("bundan", 5.58, 6.02), ("acilen", 6.02, 6.62), ("benim", 6.62, 6.80), ("kurtulmam", 6.80, 7.30), ("lazım", 7.30, 7.52), ("Bölüğün", 7.78, 8.10),
    ("amfisine", 8.10, 8.48), ("millet", 8.48, 8.76), ("topladılar", 8.76, 9.38), ("Fırıncı", 9.52, 9.80), ("var", 9.80, 9.98), ("mı", 9.98, 10.12),
    ("koşmayayım", 10.12, 10.52), ("diye", 10.52, 10.66), ("el", 10.66, 10.76), ("kaldırıyorum", 10.76, 11.16), ("Pastacı", 11.28, 11.66), ("var", 11.66, 11.84),
    ("mı", 11.84, 12.02), ("el", 12.02, 12.14), ("kaldırıyorum", 12.14, 12.64), ("Boyacı", 12.70, 13.04), ("var", 13.04, 13.24), ("mı", 13.24, 13.38),
    ("el", 13.38, 13.50), ("kaldırıyorum", 13.50, 14.02), ("Müteahhit", 14.16, 14.56), ("var", 14.56, 14.72), ("mı", 14.72, 14.86), ("demişler", 14.86, 15.32),
    ("Bir", 15.42, 15.70), ("baktım", 15.70, 16.00), ("benim", 16.00, 16.14), ("elim", 16.14, 16.38), ("havada", 16.38, 16.66), ("tek", 16.66, 16.90),
    ("Nerede", 16.96, 17.22), ("müteahhitsin", 17.22, 17.66), ("oğlum", 17.66, 17.82), ("sen", 17.82, 18.02), ("dedi", 18.02, 18.20), ("Çaresizlikten", 18.60, 19.00),
    ("babamın", 19.00, 19.36), ("yanında", 19.36, 19.56), ("komutanım", 19.56, 19.96), ("dedi", 19.96, 20.10), ("Komutan", 20.24, 20.50), ("dedi", 20.50, 20.68),
    ("ki", 20.68, 20.88), ("Cem", 20.88, 21.06), ("dedi", 21.06, 21.26), ("Bize", 21.38, 21.58), ("dedi", 21.58, 21.72), ("bir", 21.72, 21.88),
    ("kamelya", 21.88, 22.24), ("yapılacak", 22.24, 23.06), ("Yapar", 23.10, 23.36), ("mısın", 23.36, 23.60), ("dedi", 23.60, 23.74), ("Emredersiniz", 23.86, 24.26),
    ("komutanım", 24.26, 24.68), ("dedi", 24.68, 24.78), ("Ben", 24.90, 25.06), ("koşturmasınlar", 25.06, 25.84), ("diye", 25.84, 26.00), ("bir", 26.00, 26.12),
    ("kamelya", 26.12, 26.54), ("çizdim", 26.54, 26.90), ("Kamelyanın", 26.90, 27.38), ("önünde", 27.38, 27.70), ("ışıklar", 27.70, 28.24), ("önünde", 28.36, 28.76),
    ("süs", 28.76, 29.00), ("havuzları", 29.00, 29.54), ("ses", 29.66, 29.88), ("sistemleri", 29.88, 30.54), ("yanlarında", 30.66, 31.18), ("mangallar", 31.18, 31.92),
    ("Odasına", 31.94, 32.22), ("gittim", 32.22, 32.84), ("Ne", 32.86, 33.06), ("oldu", 33.06, 33.26), ("dedi", 33.26, 33.46), ("Komutanım", 33.62, 34.02),
    ("dedim", 34.02, 34.10), ("projeyi", 34.10, 34.66), ("çizdim", 34.66, 34.94), ("dedim", 34.94, 35.14), ("Elini", 35.30, 35.52), ("aldı", 35.52, 35.86),
    ("projeye", 35.86, 36.32), ("bakıyor", 36.32, 36.62), ("bana", 36.72, 36.96), ("bakıyor", 36.96, 37.38), ("projeye", 37.48, 37.84), ("bakıyor", 37.84, 38.18),
    ("bana", 38.24, 38.44), ("bakıyor", 38.44, 38.80), ("Güldü", 39.02, 39.46), ("Sen", 39.48, 39.76), ("ne", 39.76, 40.40), ("olduğunu", 40.40, 40.60),
    ("biliyor", 40.60, 40.94), ("musun", 40.94, 41.10), ("dedi", 41.10, 41.26), ("Ben", 41.30, 41.46), ("bozuntuya", 41.46, 41.88), ("vermedim", 41.88, 42.24),
    ("Kanyon", 42.34, 42.60), ("mu", 42.60, 42.68), ("lan", 42.68, 42.82), ("burada", 42.82, 42.98), ("dedi", 42.98, 43.24), ("***", 43.40, 43.66),
    ("git", 43.66, 43.78), ("adam", 43.78, 43.92), ("gibi", 43.92, 44.12), ("bir", 44.12, 44.26), ("şey", 44.26, 44.38), ("çiz", 44.38, 44.58),
    ("getir", 44.58, 44.72), ("dedi", 44.72, 44.94), ("4", 45.02, 45.12), ("tane", 45.12, 45.30), ("direğe", 45.30, 45.60), ("çizdim", 45.60, 45.86),
    ("üstüne", 45.86, 46.12), ("çattım", 46.12, 46.42), ("Buyurun", 46.48, 46.56), ("komutanım", 46.56, 46.96), ("dedim", 46.96, 47.06), ("Aferin", 47.20, 47.56),
    ("oğlum", 47.56, 47.70), ("bu", 47.70, 47.90), ("dedi", 47.90, 48.04), ("olur", 48.04, 48.22), ("dedi", 48.22, 48.44), ("Tamam", 48.66, 49.02),
    ("komutanım", 49.02, 49.48), ("dedim", 49.48, 49.62), ("Hemen", 49.72, 49.94), ("geri", 49.94, 50.12), ("gittik", 50.12, 50.46), ("İnşaat", 50.46, 50.78),
    ("ustası", 50.78, 51.10), ("var", 51.10, 51.26), ("mı", 51.26, 51.40), ("Baktım", 51.56, 52.00), ("2", 52.00, 52.24), ("tane", 52.24, 52.52),
    ("cevval", 52.52, 52.82), ("çocuğu", 52.82, 53.20), ("seçtim", 53.20, 53.52), ("Bunlar", 53.52, 53.82), ("dedim", 53.82, 53.96), ("cengaver", 53.96, 54.50),
    ("bunlar", 54.50, 54.68), ("yapar", 54.68, 55.10), ("O", 55.14, 55.26), ("ara", 55.26, 55.42), ("bölük", 55.42, 55.66), ("komutanı", 55.66, 55.98),
    ("beni", 55.98, 56.10), ("çağırdı", 56.10, 56.52), ("Cem", 56.68, 56.80), ("dedi", 56.80, 56.94), ("bölüğün", 56.94, 57.28), ("tuvaletinin", 57.28, 57.74),
    ("anahtarını", 57.74, 58.18), ("sana", 58.18, 58.36), ("veriyorum", 58.36, 58.72), ("Olası", 58.82, 59.08), ("bir", 59.08, 59.22), ("denetleme", 59.22, 59.60),
    ("olduğunda", 59.60, 59.98), ("hemen", 59.98, 60.14), ("aç", 60.14, 60.38), ("Yalnız", 60.50, 60.66), ("bölük", 60.66, 60.90), ("tuvaleti", 60.90, 61.34),
    ("dediğim", 61.34, 61.58), ("bir", 61.58, 61.70), ("şey", 61.70, 61.80), ("içine", 61.80, 62.10), ("bir", 62.10, 62.18), ("tane", 62.18, 62.34),
    ("sıçan", 62.34, 62.72), ("yok", 62.72, 62.90), ("Pırıl", 62.96, 63.24), ("pırıl", 63.24, 63.50), ("Tuvaletin", 63.56, 63.88), ("anahtarını", 63.88, 64.28),
    ("açıyorum", 64.28, 64.54), ("Gidiyorum", 64.58, 64.88), ("yatıyorum", 64.88, 65.22), ("orada", 65.22, 65.42), ("Öğlenden", 65.54, 65.80), ("sonra", 65.80, 66.02),
    ("çıkıyorum", 66.02, 66.38), ("böyle", 66.38, 66.52), ("bir", 66.52, 66.70), ("göbek", 66.70, 66.90), ("yaptım", 66.90, 67.26), ("yine", 67.26, 67.38),
    ("orada", 67.38, 67.56), ("Bize", 67.80, 67.96), ("de", 67.96, 68.14), ("dediler", 68.14, 68.46), ("ki", 68.46, 68.62), ("sizin", 68.62, 68.80),
    ("bölükte", 68.80, 69.18), ("bir", 69.18, 69.32), ("uzman", 69.32, 69.56), ("çavuş", 69.56, 69.82), ("var", 69.82, 70.00), ("Yani", 70.16, 70.36),
    ("dediler", 70.36, 70.64), ("o", 70.64, 70.76), ("adamla", 70.76, 71.10), ("muhatap", 71.10, 71.48), ("olmayın", 71.48, 71.90), ("Adam", 72.04, 72.26),
    ("psikopatın", 72.26, 72.92), ("şeyi", 72.92, 73.12), ("yani", 73.12, 73.38), ("kralı", 73.38, 73.78), ("Bir", 73.78, 73.94), ("gün", 73.94, 74.04),
    ("uykuyu", 74.04, 74.36), ("aldım", 74.36, 74.78), ("Kapıyı", 74.78, 75.10), ("açtım", 75.10, 75.40), ("göz", 75.40, 75.56), ("göze", 75.56, 75.82),
    ("geldik", 75.82, 76.18), ("O", 76.18, 76.32), ("dedi", 76.32, 76.44), ("kamelya", 76.44, 76.88), ("bitiyor", 76.88, 77.32), ("dedi", 77.32, 77.48),
    ("Ben", 77.68, 77.82), ("de", 77.82, 77.88), ("buralarda", 77.88, 78.52), ("yatıyorum", 78.52, 79.32), ("dedi", 79.32, 79.52), ("Mimar", 79.52, 79.90),
    ("bey", 79.90, 80.04), ("dedi", 80.04, 80.22), ("o", 80.22, 80.48), ("kamelya", 80.48, 80.90), ("bittiğinde", 80.90, 81.48), ("seni", 81.48, 81.88),
    ("bir", 81.88, 82.16), ("***", 82.16, 82.62), ("dedi", 82.62, 82.80), ("Her", 82.94, 83.10), ("adımı", 83.10, 83.44), ("duyduğumda", 83.44, 83.92),
    ("g*tünün", 83.92, 84.28), ("ağzı", 84.28, 84.52), ("sızlayacak", 84.52, 84.96), ("dedi", 84.96, 85.16), ("Ben", 85.42, 85.82), ("dedim", 85.82, 86.04),
    ("ki", 86.04, 86.24), ("Cem", 86.24, 86.38), ("düşün", 86.38, 86.60), ("bunlar", 86.60, 86.84), ("seni", 86.84, 87.12), ("***", 87.12, 87.60),
    ("Hemen", 87.74, 87.88), ("bölük", 87.88, 88.16), ("komutanına", 88.16, 88.52), ("gittim", 88.52, 88.88), ("Komutanım", 88.90, 89.26), ("dedim", 89.26, 89.34),
    ("bir", 89.34, 89.50), ("maruzatım", 89.50, 89.94), ("var", 89.94, 90.08), ("Gir,", 90.14, 90.36), ("var", 90.36, 90.50), ("Cem", 90.50, 90.68),
    ("dedi", 90.68, 90.86), ("Komutanım", 91.00, 91.36), ("dedim", 91.36, 91.48), ("sizin", 91.48, 91.66), ("buraya", 91.66, 91.86), ("yarın", 91.86, 92.18),
    ("bir", 92.18, 92.26), ("gün", 92.26, 92.38), ("misafiriniz", 92.38, 92.86), ("gelecek", 92.86, 93.08), ("Gelecek", 93.24, 93.58), ("Çay", 93.60, 93.72),
    ("isteyecek", 93.72, 94.16), ("İsteyecek", 94.34, 94.74), ("Cem", 94.74, 94.88), ("Çorba", 94.98, 95.22), ("isteyecek", 95.22, 95.70), ("Cem", 95.76, 95.94),
    ("söyle", 95.94, 96.22), ("Komutanım", 96.42, 96.82), ("buraya", 96.82, 96.94), ("su", 96.94, 97.30), ("getirecek", 97.30, 97.80), ("Suyu", 97.88, 97.96),
    ("nerede", 97.96, 98.10), ("buldun", 98.10, 98.46), ("getiriyorum", 98.46, 98.82), ("oğlum", 98.82, 98.98), ("dedi", 98.98, 99.18), ("Siz", 99.30, 99.42),
    ("dedim", 99.42, 99.58), ("bana", 99.58, 99.76), ("bir", 99.76, 99.90), ("müsaade", 99.90, 100.24), ("edin", 100.24, 100.40), ("Ben", 100.50, 100.62),
    ("dedim", 100.62, 100.76), ("suyu", 100.76, 101.00), ("bulacağım", 101.00, 101.32), ("Valla", 101.40, 101.56), ("bir", 101.56, 101.76), ("hafta", 101.76, 102.04),
    ("geze", 102.04, 102.30), ("geze", 102.30, 102.70), ("geze", 102.70, 102.96), ("iki", 102.96, 103.24), ("parmak", 103.24, 103.60), ("suyu", 103.60, 103.82),
    ("buldum", 103.82, 104.16), ("Arkadaşlar", 104.16, 104.82), ("dedim", 104.82, 104.98), ("ben", 104.98, 105.20), ("bir", 105.20, 105.36), ("***", 105.36, 105.80),
    ("yerden", 105.80, 106.06), ("bir", 106.06, 106.20), ("daha", 106.20, 106.34), ("***", 106.34, 106.74), ("Ne", 106.84, 107.06), ("yapacağız", 107.06, 107.38),
    ("mimar", 107.38, 107.76), ("bey", 107.76, 107.88), ("Bir", 107.96, 108.12), ("metre", 108.12, 108.40), ("aşağı", 108.40, 108.90), ("yarım", 108.90, 109.48),
    ("metre", 109.48, 109.68), ("en", 109.68, 109.84), ("bırakacağınız", 109.84, 110.40), ("dedim", 110.40, 110.62), ("Üç", 110.78, 111.14), ("günde", 111.14, 111.40),
    ("şu", 111.40, 111.56), ("kadar", 111.56, 111.78), ("geldiler", 111.78, 112.14), ("Hah", 112.28, 112.40), ("dedi", 112.40, 112.60), ("bu", 112.60, 112.76),
    ("tamam", 112.76, 113.02), ("bitmez", 113.02, 113.46), ("Bölük", 113.62, 113.82), ("komutanı", 113.82, 114.20), ("çağırmış", 114.20, 114.50), ("beni", 114.50, 114.68),
    ("Gittim", 114.80, 115.24), ("otur", 115.24, 115.50), ("bakayım", 115.50, 115.78), ("dedi", 115.78, 116.00), ("Cem", 116.16, 116.42), ("dedi", 116.42, 116.58),
    ("seni", 116.58, 116.78), ("bir", 116.78, 117.00), ("takdir", 117.00, 117.46), ("ediyorum", 117.46, 117.60), ("dedi", 117.60, 117.90), ("Bir", 118.08, 118.30),
    ("imreniyorum", 118.30, 118.82), ("sana", 118.82, 119.04), ("dedi", 119.04, 119.28), ("Niye", 119.50, 119.74), ("komutanım", 119.74, 120.20), ("dedim", 120.20, 120.34),
    ("Koşmayayım", 120.56, 121.00), ("diye", 121.00, 121.20), ("dedi", 121.20, 121.44), ("Amasya'ya", 121.56, 122.04), ("su", 122.04, 122.16), ("getiren", 122.16, 122.52),
    ("Ferhat", 122.52, 122.82), ("olduğum", 122.82, 123.12), ("dağlardan", 123.12, 123.52), ("beri", 123.52, 123.84), ("gelmiyorum", 123.84, 124.20),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.75, "İlk 3 gün bizi bir [koşturdular.]"),
    (1.8, 3.35, "Ben ömrümde böyle bir [koşma görmedim.]"),
    (3.38, 4.75, "[Sürekli koşuyorum.]"),
    (4.8, 7.5, "Dedim, ***, bundan [acilen kurtulmam lazım.]"),
    (7.78, 9.4, "Bölüğün [amfisine] millet topladılar."),
    (9.52, 11.2, "\"Fırıncı var mı?\" [Koşmayayım diye] el kaldırıyorum."),
    (11.28, 12.65, "\"Pastacı var mı?\" [El kaldırıyorum.]"),
    (12.7, 14.05, "\"Boyacı var mı?\" [El kaldırıyorum.]"),
    (14.16, 15.35, "\"[Müteahhit] var mı?\" demişler."),
    (15.42, 16.9, "Bir baktım, benim [elim havada tek.]"),
    (16.96, 18.25, "\"Nerede [müteahhitsin] oğlum sen?\" dedi."),
    (18.6, 20.15, "Çaresizlikten: \"[Babamın yanında,] komutanım\" dedim."),
    (20.24, 23.06, "Komutan dedi ki: \"Cem, bize [bir kamelya] yapılacak."),
    (23.1, 23.8, "[Yapar mısın?\"]"),
    (23.86, 24.85, "\"[Emredersiniz] komutanım\" dedim."),
    (24.9, 26.85, "Ben koşturmasınlar diye [bir kamelya çizdim.]"),
    (26.9, 29.6, "Kamelyanın önünde [ışıklar,] önünde [süs havuzları,]"),
    (29.66, 31.9, "[ses sistemleri,] yanlarında [mangallar.]"),
    (31.94, 32.84, "[Odasına] gittim."),
    (32.86, 33.5, "\"[Ne oldu?\"] dedi."),
    (33.62, 35.2, "\"Komutanım\" dedim, \"[projeyi çizdim.\"]"),
    (35.3, 38.8, "Eline aldı. [Projeye bakıyor,] bana bakıyor, projeye bakıyor, bana bakıyor."),
    (39.02, 39.46, "[Güldü.]"),
    (39.48, 41.26, "\"Sen [ne olduğunu] biliyor musun?\" dedi."),
    (41.3, 42.24, "Ben [bozuntuya vermedim.]"),
    (42.34, 43.3, "\"[Kanyon mu] lan burası?\" dedi."),
    (43.4, 44.94, "\"*** git, [adam gibi bir şey] çiz getir\" dedi."),
    (45.02, 46.42, "[4 tane direk] çizdim, üstüne çatı."),
    (46.48, 47.1, "\"[Buyurun] komutanım\" dedim."),
    (47.2, 48.5, "\"[Aferin oğlum,] bu olur\" dedi."),
    (48.66, 49.62, "\"[Tamam] komutanım\" dedim."),
    (49.72, 51.4, "Hemen geri gittik. \"[İnşaat ustası] var mı?\""),
    (51.56, 53.5, "Baktım, [2 tane cevval] çocuk seçtim."),
    (53.52, 55.1, "\"Bunlar\" dedim, \"[cengaver,] bunlar yapar.\""),
    (55.14, 56.6, "O ara [bölük komutanı] beni çağırdı."),
    (56.68, 58.72, "\"Cem\" dedi, \"bölüğün [tuvaletinin anahtarını] sana veriyorum."),
    (58.82, 60.4, "Olası bir denetleme olduğunda [hemen aç.\"]"),
    (60.5, 62.9, "Yalnız bölük tuvaleti dediğim, içine [bir tane sıçan yok.]"),
    (62.96, 63.5, "[Pırıl pırıl.]"),
    (63.56, 65.45, "Tuvaletin kapısını açıyorum, [gidiyorum yatıyorum] orada."),
    (65.54, 67.6, "Öğlenden sonra çıkıyorum. Böyle [bir göbek yaptım] orada."),
    (67.8, 70.05, "Bize de dediler ki: \"Sizin bölükte bir [uzman çavuş] var."),
    (70.16, 71.95, "O adamla [muhatap olmayın.\"]"),
    (72.04, 73.75, "Adam [psikopatın] şeyi, yani kralı."),
    (73.78, 74.75, "Bir gün [uykuyu aldım.]"),
    (74.78, 76.15, "Kapıyı açtım, [göz göze geldik.]"),
    (76.18, 77.6, "O dedi: \"[Kamelya bitiyor.\"]"),
    (77.68, 79.45, "\"Ben de [buralarda yatıyorum\"] dedi."),
    (79.52, 82.9, "\"Mimar bey, o kamelya [bittiğinde] seni bir ***\" dedi."),
    (82.94, 85.2, "\"Her adımı duyduğunda [g*tünün ağzı sızlayacak\"] dedi."),
    (85.42, 87.65, "Ben dedim ki: \"Cem, [düşün,] bunlar seni ***.\""),
    (87.74, 88.85, "Hemen [bölük komutanına] gittim."),
    (88.9, 90.08, "\"Komutanım\" dedim, \"bir [maruzatım] var.\""),
    (90.14, 90.9, "\"Gir, [ne var] Cem?\" dedi."),
    (91.0, 93.15, "\"Komutanım, sizin buraya yarın bir gün [misafiriniz gelecek.\"]"),
    (93.24, 93.58, "\"Gelecek.\""),
    (93.6, 94.2, "\"[Çay] isteyecek.\""),
    (94.34, 94.9, "\"İsteyecek, Cem.\""),
    (94.98, 95.72, "\"[Çorba] isteyecek.\""),
    (95.76, 96.3, "\"Cem, söyle.\""),
    (96.42, 97.82, "\"Komutanım, buraya [su getireceğiz.\"]"),
    (97.88, 99.2, "\"[Suyu nereden] bulup getireceksin oğlum?\" dedi."),
    (99.3, 101.35, "\"Siz bana bir [müsaade edin,] ben suyu bulacağım.\""),
    (101.4, 104.1, "Valla bir hafta geze geze geze [iki parmak suyu] buldum."),
    (104.16, 106.8, "\"Arkadaşlar\" dedim, \"ben bir *** yerden [bir daha ***.\"]"),
    (106.84, 107.9, "\"[Ne yapacağız] mimar bey?\""),
    (107.96, 110.65, "\"[Bir metre aşağı, yarım metre] en bırakacaksınız\" dedim."),
    (110.78, 112.2, "Üç günde [şu kadar] geldiler."),
    (112.28, 113.5, "\"Hah\" dedim, \"bu tamam, [bitmez.\"]"),
    (113.62, 114.7, "[Bölük komutanı] çağırmış beni."),
    (114.8, 116.05, "Gittim. \"[Otur bakayım]\" dedi."),
    (116.16, 117.95, "\"Cem\" dedi, \"seni bir [takdir ediyorum.\"]"),
    (118.08, 119.3, "\"Bir [imreniyorum] sana\" dedi."),
    (119.5, 120.4, "\"[Niye] komutanım?\" dedim."),
    (120.56, 124.3, "\"Koşmayayım diye [Amasya'ya su getiren Ferhat] oldun!\""),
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
BIPLER = [(5.1, 5.58), (43.4, 43.66), (82.16, 82.62), (83.92, 84.28), (87.12, 87.6), (105.36, 105.8), (106.34, 106.74)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [4.75, 7.75, 14.1, 18.5, 24.9, 31.9, 39.0, 45.0, 50.4, 55.1, 60.4, 67.7, 73.8, 79.45, 85.4, 87.7, 97.85, 101.35, 104.1, 110.7, 113.5, 119.4]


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
for t0 in (0.15, 53.9, 69.2, 70.8, 108.2, 122.0):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.6, 0, 1)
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
