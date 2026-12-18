#!/usr/bin/env python3
"""REVİR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Askerde revire giden Emin, sobanın başında sivil oturan adamı asker sanıp doktora sövüp sayar; iki gün sonra doktorun karşısına çıkınca o adamın doktor olduğunu anlar. Doktor eldiven takıp onu korkutur, sonra affeder.
Tek erkek anlatıcı: Emin, doktor ve asker yalnız kendi alıntılarında konuşur; anlatım dış sestir. İki küfür yumuşak bıpla kapatıldı. Açık sahne yok (paravan).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 127.0           # video 127.27 sn; son söz 126.62'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Emin", 0.00, 0.14), ("usta", 0.14, 0.48), ("birliğine", 0.48, 0.80), ("gidiyor", 0.80, 1.10), ("Bu", 1.22, 1.30), ("bir", 1.30, 1.44),
    ("rahatsızlanıyor", 1.44, 2.30), ("Yani", 2.42, 2.58), ("revre", 2.58, 2.96), ("bir", 2.96, 3.06), ("çıkayım", 3.06, 3.42), ("diyor", 3.42, 3.54),
    ("Bakılacağız", 3.82, 4.14), ("diyor", 4.14, 4.40), ("Askerler", 4.52, 4.84), ("falan", 4.84, 5.02), ("bekliyor", 5.02, 5.50), ("diyor", 5.50, 5.64),
    ("Doktor", 5.70, 6.02), ("yok", 6.02, 6.18), ("diyor", 6.18, 6.42), ("Var", 6.56, 6.68), ("orada", 6.68, 6.92), ("da", 6.92, 7.10),
    ("diyor", 7.10, 7.22), ("Üç", 7.26, 7.34), ("dört", 7.34, 7.54), ("kişi", 7.54, 7.76), ("diyor", 7.76, 7.94), ("Gayet", 8.08, 8.40),
    ("salaş", 8.40, 8.72), ("bir", 8.72, 8.82), ("şekilde", 8.82, 9.12), ("oturuyorlar", 9.12, 9.72), ("Ben", 9.72, 9.88), ("bunlar", 9.88, 10.06),
    ("asker", 10.06, 10.42), ("zannediyorum", 10.42, 10.92), ("diyor", 10.92, 11.04), ("Neye", 11.10, 11.24), ("geldin", 11.24, 11.54), ("demiş", 11.54, 11.68),
    ("Revreye", 11.78, 12.06), ("geldim", 12.06, 12.32), ("demiş", 12.32, 12.50), ("ya", 12.50, 12.72), ("Rahatsızlığım", 13.02, 13.34), ("var", 13.34, 13.48),
    ("da", 13.48, 13.56), ("demiş", 13.56, 13.72), ("Doktor", 13.82, 14.14), ("nerede", 14.14, 14.26), ("demiş", 14.26, 14.54), ("İçeriye", 14.76, 14.98),
    ("girdim", 14.98, 15.28), ("yok", 15.28, 15.38), ("Askerler", 15.46, 15.78), ("hep", 15.78, 15.92), ("bekliyor", 15.92, 16.30), ("demiş", 16.30, 16.48),
    ("Ondan", 16.70, 16.94), ("sonra", 16.94, 17.10), ("o", 17.10, 17.22), ("ara", 17.22, 17.28), ("biri", 17.28, 17.44), ("demiş", 17.44, 17.64),
    ("ki", 17.64, 17.82), ("O", 17.82, 17.88), ("yapacak", 17.88, 18.12), ("hep", 18.12, 18.26), ("öyle", 18.26, 18.42), ("yapıyor", 18.42, 18.66),
    ("demiş", 18.66, 18.90), ("Milleti", 19.10, 19.38), ("buraya", 19.38, 19.56), ("diyor", 19.56, 19.76), ("ki", 19.76, 19.88), ("Aa", 19.88, 19.98),
    ("biz", 19.98, 20.14), ("de", 20.14, 20.24), ("bekliyoruz", 20.24, 20.64), ("sabahtan", 20.64, 21.04), ("beri", 21.04, 21.20), ("demiş", 21.20, 21.42),
    ("Onu", 21.58, 21.74), ("demiş", 21.74, 21.96), ("işte", 21.96, 22.18), ("Bilmem", 22.34, 22.66), ("ne", 22.66, 22.82), ("yapayım", 22.82, 23.10),
    ("demiş", 23.10, 23.26), ("O", 23.40, 23.44), ("ara", 23.44, 23.56), ("Emin", 23.56, 23.72), ("diyor", 23.72, 23.88), ("ki", 23.88, 24.00),
    ("O", 24.00, 24.08), ("küfür", 24.08, 24.42), ("etti", 24.42, 24.60), ("Öbürü", 24.62, 24.86), ("küfür", 24.86, 25.16), ("etti", 25.16, 25.32),
    ("O", 25.42, 25.46), ("etti", 25.46, 25.64), ("derken", 25.64, 26.10), ("O", 26.14, 26.24), ("ara", 26.24, 26.36), ("ben", 26.36, 26.50),
    ("de", 26.50, 26.66), ("diyor", 26.66, 26.80), ("Tabii", 26.84, 27.00), ("gaza", 27.00, 27.32), ("geldim", 27.32, 27.72), ("diyor", 27.72, 27.82),
    ("O", 27.86, 27.96), ("ara", 27.96, 28.08), ("demiş", 28.08, 28.28), ("ki", 28.28, 28.56), ("Lan", 28.60, 28.76), ("böyle", 28.76, 28.94),
    ("adam", 28.94, 29.26), ("mı", 29.26, 29.42), ("olur", 29.42, 29.60), ("işte", 29.60, 29.82), ("Ne", 30.00, 30.14), ("yaparsın", 30.14, 30.46),
    ("kardeş", 30.46, 30.62), ("onu", 30.62, 30.90), ("demiş", 30.90, 31.12), ("Onu", 31.28, 31.44), ("var", 31.44, 31.62), ("ya", 31.62, 31.72),
    ("demiş", 31.72, 31.88), ("işte", 31.88, 32.14), ("Çatıdan", 32.16, 32.52), ("ayaklarına", 32.52, 32.94), ("ters", 32.94, 33.24), ("asarım", 33.24, 33.62),
    ("Bilmem", 33.66, 33.94), ("ne", 33.94, 34.10), ("yaparım", 34.10, 34.46), ("falan", 34.46, 34.76), ("filan", 34.76, 35.20), ("Emin", 35.20, 35.38),
    ("diyor", 35.38, 35.60), ("ki", 35.60, 35.74), ("Aa", 35.76, 35.90), ("bir", 35.90, 36.16), ("coştum", 36.16, 36.64), ("diyor", 36.64, 36.82),
    ("Gözlerim", 37.00, 37.36), ("döndü", 37.36, 37.68), ("diyor", 37.68, 37.82), ("yani", 37.82, 38.06), ("Durduramıyorlar", 38.36, 38.72), ("beni", 38.72, 38.92),
    ("Veriyorum", 39.02, 39.34), ("veriştiriyorum", 39.34, 39.96), ("buna", 39.96, 40.12), ("diyor", 40.12, 40.32), ("Neyse", 40.42, 40.72), ("O", 40.82, 40.96),
    ("ara", 40.96, 41.08), ("demiş", 41.08, 41.24), ("ki", 41.24, 41.48), ("Geleceği", 42.00, 42.36), ("yok", 42.36, 42.48), ("demiş", 42.48, 42.74),
    ("ya", 42.74, 42.98), ("Ben", 43.06, 43.20), ("gideyim", 43.20, 43.46), ("de", 43.46, 43.52), ("yarın", 43.52, 43.82), ("bir", 43.82, 43.90),
    ("daha", 43.90, 44.04), ("gelirim", 44.04, 44.38), ("demiş", 44.38, 44.58), ("İyi", 44.76, 44.82), ("tamam", 44.82, 45.02), ("kardeş", 45.02, 45.28),
    ("olmadı", 45.28, 45.68), ("Sen", 45.68, 45.82), ("git", 45.82, 46.02), ("demiş", 46.02, 46.24), ("O", 46.44, 46.56), ("demiş", 46.56, 46.74),
    ("zaten", 46.74, 46.98), ("Ya", 47.18, 47.30), ("şu", 47.30, 47.50), ("an", 47.50, 47.62), ("biri", 47.62, 47.76), ("demiş", 47.76, 48.00),
    ("falan", 48.00, 48.24), ("Söve", 48.24, 48.64), ("söve", 48.64, 48.90), ("gittim", 48.90, 49.32), ("diyor", 49.32, 49.50), ("İki", 49.60, 49.74),
    ("gün", 49.74, 49.88), ("sonra", 49.88, 50.02), ("geldim", 50.02, 50.44), ("Askerler", 50.52, 50.92), ("diyor", 50.92, 51.08), ("Şimdi", 51.08, 51.24),
    ("sırayla", 51.24, 51.60), ("giriyorlar", 51.60, 52.08), ("diyor", 52.08, 52.16), ("Doktor", 52.18, 52.50), ("o", 52.50, 52.62), ("gün", 52.62, 52.70),
    ("orada", 52.70, 52.88), ("diyor", 52.88, 53.14), ("Kapıyı", 53.28, 53.68), ("vurdum", 53.68, 54.04), ("içeriye", 54.04, 54.46), ("Girdim", 54.64, 55.04),
    ("diyor", 55.04, 55.22), ("Emin", 55.86, 56.14), ("diyor", 56.14, 56.34), ("ki", 56.34, 56.46), ("Bir", 56.48, 56.58), ("baktım", 56.58, 56.90),
    ("diyor", 56.90, 57.10), ("İstediğim", 57.34, 57.74), ("adam", 57.74, 57.96), ("Emin", 59.30, 59.70), ("de", 59.70, 59.84), ("demiş", 59.84, 60.08),
    ("ki", 60.08, 60.28), ("Oo", 60.28, 60.40), ("kardeşim", 60.40, 60.88), ("Nerede", 62.14, 62.54), ("kaldın", 62.54, 62.88), ("Toprağın", 62.88, 63.28),
    ("demiş", 63.28, 63.50), ("İki", 63.68, 63.84), ("gündür", 63.84, 64.18), ("demiş", 64.18, 64.38), ("Seni", 64.46, 64.64), ("bekliyorum", 64.64, 65.12),
    ("demiş", 65.12, 65.28), ("Neredesin", 65.46, 65.84), ("Emin", 66.10, 66.34), ("demiş", 66.34, 66.58), ("ki", 66.58, 66.80), ("Ya", 66.82, 66.94),
    ("komutan", 66.94, 67.14), ("bırak", 67.14, 67.24), ("lan", 67.24, 67.48), ("komutanımı", 67.48, 67.98), ("Geçten", 68.52, 68.92), ("demiş", 68.92, 69.14),
    ("şuraya", 69.14, 69.42), ("Ne", 69.54, 69.68), ("yapıyordun", 69.68, 70.04), ("bana", 70.04, 70.18), ("demiş", 70.18, 70.46), ("Yok", 70.58, 70.72),
    ("ağaca", 70.72, 71.00), ("sarıl", 71.00, 71.48), ("Yok", 71.50, 71.64), ("altına", 71.64, 72.06), ("leğen", 72.06, 72.36), ("koyarım", 72.36, 72.76),
    ("Bilmem", 72.84, 73.08), ("ne", 73.08, 73.24), ("yaparım", 73.24, 73.44), ("Ne", 73.50, 73.58), ("yapıyordun", 73.58, 73.92), ("lan", 73.92, 74.04),
    ("bana", 74.04, 74.24), ("falan", 74.24, 74.44), ("O", 74.60, 74.70), ("ara", 74.70, 74.84), ("diyor", 74.84, 74.98), ("Ellerini", 74.98, 75.32),
    ("eldiven", 75.32, 75.58), ("takıyor", 75.58, 75.96), ("diyor", 75.96, 76.16), ("Bir", 76.26, 76.38), ("yandan", 76.38, 76.52), ("diyor", 76.52, 76.76),
    ("Parmaklarını", 76.76, 77.24), ("falan", 77.24, 77.40), ("kremliyor", 77.40, 77.88), ("diyor", 77.88, 78.06), ("İndir", 78.62, 78.84), ("lan", 78.84, 78.98),
    ("batonunu", 78.98, 79.46), ("demiş", 79.46, 79.68), ("Emin", 80.46, 80.80), ("diyor", 80.80, 81.06), ("ki", 81.06, 81.28), ("Komutanım", 81.44, 81.92),
    ("momutanım", 81.92, 82.38), ("hep", 82.38, 82.50), ("gitti", 82.50, 82.76), ("Abi", 82.92, 83.22), ("ne", 83.22, 83.44), ("olursun", 83.44, 83.82),
    ("yapma", 83.82, 84.10), ("Millete", 85.26, 85.74), ("bunu", 85.74, 85.94), ("nasıl", 85.94, 86.20), ("anlatır", 86.20, 86.68), ("lan", 86.68, 86.84),
    ("Abi", 87.50, 87.98), ("bu", 87.98, 88.14), ("diyor", 88.14, 88.32), ("Bağırıyor", 88.34, 88.76), ("diyor", 88.76, 88.94), ("İndir", 89.26, 89.74),
    ("lan", 89.74, 89.88), ("diyorum", 89.88, 90.06), ("sana", 90.06, 90.28), ("demiş", 90.28, 90.50), ("Abi", 90.84, 91.32), ("ne", 91.32, 91.44),
    ("olursun", 91.44, 91.80), ("demiş", 91.80, 91.96), ("Bırak", 92.26, 92.74), ("lan", 92.74, 92.88), ("abiyi", 92.88, 93.18), ("Geç", 93.18, 93.32),
    ("esas", 93.32, 93.46), ("duruşa", 93.46, 93.80), ("demiş", 93.80, 93.98), ("Esas", 94.20, 94.44), ("duruşa", 94.44, 94.72), ("geçtim", 94.72, 95.10),
    ("Çabuk", 95.12, 95.48), ("çöz", 95.48, 95.68), ("falaskayı", 95.68, 96.12), ("demiş", 96.12, 96.24), ("Açtım", 96.52, 96.86), ("şöyle", 96.86, 97.14),
    ("diyor", 97.14, 97.36), ("Falaskayı", 97.46, 97.94), ("Kendi", 98.66, 99.14), ("kendime", 99.14, 99.56), ("diyor", 99.56, 99.80), ("ki", 99.80, 100.02),
    ("Yapsın", 100.24, 100.72), ("ne", 100.72, 100.82), ("olacak", 100.82, 101.08), ("ki", 101.08, 101.30), ("ikimiziz", 101.30, 101.88), ("Kimseye", 103.16, 103.64),
    ("anlatmayın", 103.64, 104.12), ("demiş", 104.12, 104.38), ("Batonunu", 105.52, 106.12), ("indirdim", 106.12, 106.70), ("diye", 106.70, 106.88), ("Kabullendim", 106.98, 107.58),
    ("artık", 107.58, 107.80), ("diyor", 107.80, 108.10), ("Tamam", 108.48, 108.92), ("lan", 108.92, 109.12), ("kaldır", 109.12, 109.44), ("demiş", 109.44, 109.58),
    ("donundan", 109.58, 110.08), ("Eldivenleri", 110.38, 110.98), ("çıkarınca", 110.98, 111.62), ("diyor", 111.62, 111.82), ("Ohohoho", 112.30, 112.90), ("ettim", 112.90, 113.58),
    ("diyor", 113.58, 113.78), ("Demiş", 114.24, 114.80), ("ki", 114.80, 114.92), ("bir", 114.92, 115.08), ("daha", 115.08, 115.26), ("demiş", 115.26, 115.48),
    ("Tanımadığın", 115.64, 116.18), ("adamlara", 116.18, 116.50), ("küfür", 116.50, 116.86), ("edeceğim", 116.86, 117.22), ("Namussuzum", 117.50, 118.10), ("edersen", 118.10, 118.50),
    ("komutanım", 118.50, 119.02), ("demiş", 119.02, 119.20), ("Komutana", 119.72, 120.32), ("demiş", 120.32, 120.58), ("ki", 120.58, 120.88), ("Komutanım", 120.90, 121.48),
    ("demiş", 121.48, 121.74), ("Burası", 121.86, 122.46), ("küçük", 122.46, 122.74), ("yer", 122.74, 122.98), ("demiş", 122.98, 123.14), ("Çabukla", 123.30, 123.66),
    ("dağılır", 123.66, 124.22), ("demiş", 124.22, 124.36), ("Ne", 124.60, 124.70), ("olursun", 124.70, 125.08), ("yaşadılarımız", 125.08, 125.80), ("aramızda", 125.80, 126.28),
    ("kalır", 126.28, 126.62),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 2.32, "Emin usta birliğinde [rahatsızlanıyor.]"),
    (2.42, 4.42, "\"[Revire] bir çıkayım\" diyor. \"Bakılacağız.\""),
    (4.52, 6.44, "Askerler bekliyor. [Doktor yok.]"),
    (6.56, 9.72, "Orada üç dört kişi [salaş salaş] oturuyor."),
    (9.72, 11.06, "\"Ben bunları [asker] zannediyorum\" diyor."),
    (11.1, 11.7, "\"[Neye geldin?]\""),
    (11.78, 14.56, "\"Revire geldim, [rahatsızlığım var.] Doktor nerede?\""),
    (14.76, 16.5, "\"İçeri girdim, yok. [Askerler hep bekliyor.]\""),
    (16.7, 19.9, "O ara biri: \"[Hep böyle yapıyor,] milleti buraya dikiyor."),
    (19.9, 21.44, "Biz de [sabahtan beri] bekliyoruz.\""),
    (21.58, 23.3, "\"[Ne yapayım?]\" demiş."),
    (23.4, 26.12, "O ara biri [küfür etti,] öbürü küfür etti…"),
    (26.14, 28.58, "\"Ben de tabii [gaza geldim]\" diyor."),
    (28.6, 31.14, "\"Böyle adam mı olur? [Ne yaparsın] kardeş onu?\""),
    (31.28, 35.2, "\"Onu var ya, [çatıdan ters asarım,] bilmem ne yaparım!\""),
    (35.2, 38.1, "\"Bir [coştum,] gözlerim döndü\" diyor."),
    (38.36, 40.74, "\"Durduramıyorlar, [veriyorum veriştiriyorum!]\""),
    (40.82, 43.0, "O ara demiş ki: \"Bu ***nin [geleceği yok!]\""),
    (43.06, 44.6, "\"Ben [gideyim,] yarın bir daha gelirim.\""),
    (44.76, 46.26, "\"İyi tamam kardeş, [sen git.]\""),
    (46.44, 48.26, "\"Zaten *** biri\" demiş falan."),
    (48.24, 49.52, "[Söve söve] gittim diyor."),
    (49.6, 52.18, "[İki gün sonra] geldim. Askerler sırayla giriyor."),
    (52.18, 55.24, "Doktor o gün orada. [Kapıyı vurdum,] girdim."),
    (55.86, 58.0, "Bir baktım: [istediğim adam!]"),
    (59.3, 61.0, "\"[Oo kardeşim!]\""),
    (62.14, 65.86, "\"Nerede kaldın? [İki gündür] seni bekliyorum!\""),
    (66.1, 68.0, "\"Komutan…\" — \"[Bırak lan] komutanımı!\""),
    (68.52, 70.48, "\"[Geç şuraya!] Ne yapıyordun bana?"),
    (70.58, 72.78, "Yok [ağaca sarıl,] yok altına leğen koyarım…\""),
    (72.84, 74.46, "\"Bilmem ne yaparım… [Ne yapıyordun] lan bana?\""),
    (74.6, 76.18, "O ara [eldiven takıyor] diyor,"),
    (76.26, 78.08, "bir yandan [parmaklarını kremliyor.]"),
    (78.62, 79.7, "\"[İndir lan] pantolonunu!\""),
    (80.46, 82.78, "\"[Komutanım…]\" Komutan momutan gitti!"),
    (82.92, 84.12, "\"Abi, [ne olursun yapma!]\""),
    (85.26, 86.86, "Millete bunu [nasıl anlatır] lan?"),
    (87.5, 88.96, "\"Abi bu [bağırıyor]\" diyor."),
    (89.26, 90.52, "\"[İndir lan] diyorum sana!\""),
    (90.84, 91.98, "\"Abi, [ne olursun…]\""),
    (92.26, 94.0, "\"Bırak lan abiyi! [Geç esas duruşa!]\""),
    (94.2, 95.1, "[Esas duruşa] geçtim."),
    (95.12, 96.26, "\"[Çabuk çöz palaskayı!]\""),
    (96.52, 97.96, "Açtım şöyle [palaskayı.]"),
    (98.66, 101.9, "Kendi kendime: \"Yapsın, [ne olacak, ikimiziz.]\""),
    (103.16, 104.4, "[Kimseye anlatmayın!]"),
    (105.52, 108.12, "\"Pantolonu indirdim, [kabullendim artık.\"]"),
    (108.48, 110.1, "\"[Tamam lan, kaldır!]\""),
    (110.38, 111.84, "Eldivenleri [çıkarınca…]"),
    (112.3, 113.8, "[Ohohoho!] ettim diyor."),
    (114.24, 117.24, "\"Bir daha [tanımadığın adamlara] küfür edecek misin?\""),
    (117.5, 119.22, "\"[Namussuzum] edersem, komutanım!\""),
    (119.72, 121.76, "Komutana demiş ki: \"[Komutanım,]"),
    (121.86, 124.38, "burası [küçük yer,] çabuk laf dağılır."),
    (124.6, 126.7, "Ne olursun, [yaşadıklarımız aramızda kalsın.\"]"),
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
BIPLER = [(41.64, 42.0), (47.18, 47.62)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [3.7, 8.0, 11.05, 16.6, 23.3, 28.58, 35.2, 41.48, 44.7, 49.6, 55.8, 59.3, 66.0, 74.5, 78.5, 85.2, 89.2, 94.2, 98.6, 108.4, 114.2, 119.6]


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
for t0 in (0.15, 5.8, 10.2, 32.2, 50.0, 57.0, 76.8, 79.2, 97.0, 112.4):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.4, 0, 1)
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
