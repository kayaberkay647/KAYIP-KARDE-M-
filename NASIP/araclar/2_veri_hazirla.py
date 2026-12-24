#!/usr/bin/env python3
"""NASİP — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir hocanın anlattığı kıssa, eski zaman havasında sakin bir çizgi film olarak: Kâbe'nin karşısında bulduğu bin altınlık torbayı sahibine veren genç, yıllar sonra aynı torbayı evleneceği kızın çeyizinde bulur. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 143.5           # videonun tamamı; son söz 143.28'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.38), ("genç", 0.38, 0.68), ("Kabenin", 0.68, 1.18), ("karşısında", 1.18, 1.74), ("oturmuş", 1.74, 2.24), ("sürekli", 2.24, 2.80),
    ("aynı", 2.80, 3.08), ("duayı", 3.08, 3.44), ("yapıyordu", 3.44, 3.86), ("Haramlardan", 4.16, 4.80), ("sakınanların", 4.80, 5.82), ("Rabbi", 5.82, 6.26),
    ("olan", 6.26, 6.54), ("Allahım", 6.54, 7.18), ("sana", 7.18, 7.48), ("bununla", 7.48, 7.98), ("hamd", 7.98, 8.26), ("ederim", 8.26, 8.50),
    ("Sürekli", 8.70, 9.04), ("bunu", 9.04, 9.22), ("tekrar", 9.22, 9.62), ("edince", 9.62, 9.92), ("etrafındaki", 9.92, 10.54), ("insanlar", 10.54, 11.00),
    ("neden", 11.00, 11.34), ("sürekli", 11.34, 11.78), ("aynı", 11.78, 12.00), ("duayı", 12.00, 12.36), ("yapıyorsun", 12.36, 12.66), ("başka", 12.66, 13.02),
    ("dua", 13.02, 13.26), ("mı", 13.26, 13.46), ("bilmiyorsun", 13.46, 13.84), ("diye", 13.84, 14.06), ("sordular", 14.06, 14.62), ("Dedi", 14.74, 14.94),
    ("ki", 14.94, 15.12), ("bundan", 15.12, 15.54), ("yedi", 15.54, 15.82), ("sene", 15.82, 16.04), ("önceydi", 16.04, 16.56), ("Yine", 16.64, 16.90),
    ("burada", 16.90, 17.24), ("Kabenin", 17.24, 17.78), ("karşısında", 17.78, 18.54), ("bir", 18.54, 18.96), ("torba", 18.96, 19.26), ("buldum", 19.26, 19.68),
    ("Torbayı", 19.80, 20.32), ("açtım", 20.32, 20.86), ("bir", 20.86, 21.04), ("de", 21.04, 21.16), ("ne", 21.16, 21.30), ("göreyim", 21.30, 21.84),
    ("içi", 21.84, 22.08), ("ağzına", 22.08, 22.58), ("kadar", 22.58, 22.84), ("altınla", 22.84, 23.34), ("dolu", 23.34, 23.56), ("Çekildim", 23.70, 24.08),
    ("bir", 24.08, 24.24), ("köşeye", 24.24, 24.66), ("saydım", 24.66, 25.24), ("onu", 25.24, 25.48), ("tam", 25.48, 25.88), ("bin", 25.88, 26.18),
    ("altın", 26.18, 26.62), ("vardı", 26.62, 26.96), ("İçimden", 26.96, 27.62), ("bir", 27.62, 27.96), ("his", 27.96, 28.16), ("dedi", 28.16, 28.34),
    ("ki", 28.34, 28.68), ("al", 28.68, 28.92), ("bunları", 28.92, 29.34), ("harca", 29.34, 29.92), ("ama", 29.92, 30.20), ("imanım", 30.20, 30.82),
    ("dedi", 30.82, 30.98), ("ki", 30.98, 31.26), ("bu", 31.26, 31.46), ("doğru", 31.46, 31.74), ("değil", 31.74, 32.04), ("Sahibini", 32.32, 32.80),
    ("aramaya", 32.80, 33.12), ("başladım", 33.12, 33.64), ("Derken", 33.82, 34.24), ("bir", 34.24, 34.54), ("adam", 34.54, 34.84), ("torbamı", 34.84, 35.42),
    ("bulan", 35.42, 35.78), ("var", 35.78, 36.02), ("mı", 36.02, 36.16), ("diye", 36.16, 36.34), ("bağırmaya", 36.34, 36.74), ("başladı", 36.74, 37.22),
    ("Hemen", 37.30, 37.58), ("yanına", 37.58, 37.90), ("gittim", 37.90, 38.30), ("Dedim", 38.36, 38.60), ("ki", 38.60, 38.74), ("torbanı", 38.74, 39.26),
    ("tarif", 39.26, 39.58), ("et", 39.58, 39.78), ("bin", 39.86, 39.98), ("altın", 39.98, 40.32), ("var", 40.32, 40.52), ("dedi", 40.52, 40.88),
    ("çıkardım", 40.88, 41.48), ("torbayı", 41.48, 41.88), ("ona", 41.88, 42.12), ("verdim", 42.12, 42.50), ("Adam", 42.58, 42.76), ("o", 42.76, 42.96),
    ("kadar", 42.96, 43.18), ("duygulandı", 43.18, 43.94), ("ki", 43.94, 44.10), ("ve", 44.10, 44.32), ("içinden", 44.32, 44.74), ("otuz", 44.74, 45.22),
    ("altını", 45.22, 45.62), ("bana", 45.62, 45.86), ("verdi", 45.86, 46.20), ("Aldım", 46.34, 46.74), ("o", 46.74, 46.98), ("otuz", 46.98, 47.32),
    ("altınla", 47.32, 48.00), ("çarşıya", 48.00, 48.58), ("indim", 48.58, 48.86), ("Köle", 49.04, 49.22), ("pazarının", 49.22, 49.70), ("en", 49.70, 50.14),
    ("pahalı", 50.14, 50.48), ("kölesiydi", 50.48, 51.08), ("Verdim", 51.32, 51.54), ("otuz altını", 51.54, 52.26), ("aldım", 52.26, 52.76), ("onu", 52.76, 52.96),
    ("Bir", 53.08, 53.36), ("yıl", 53.36, 53.60), ("kadar", 53.60, 53.96), ("edebiyle", 53.96, 54.50), ("güzel", 54.50, 54.80), ("ahlakıyla", 54.80, 55.38),
    ("yanımda", 55.38, 55.80), ("çalıştı", 55.80, 56.30), ("Bir", 56.30, 56.56), ("gün", 56.56, 56.72), ("beraber", 56.72, 57.16), ("yürürken", 57.16, 57.76),
    ("karşıdan", 57.76, 58.28), ("iki", 58.28, 58.58), ("adamın", 58.58, 59.00), ("geldiğini", 59.00, 59.38), ("gördü", 59.38, 59.86), ("Hemen", 59.96, 60.22),
    ("bana", 60.22, 60.48), ("dedi", 60.48, 60.68), ("ki", 60.68, 60.96), ("efendim", 60.96, 61.36), ("ben", 61.36, 61.72), ("Fas", 61.72, 62.02),
    ("Kralının", 62.02, 62.50), ("oğluyum", 62.50, 62.96), ("Bu", 63.10, 63.30), ("karşıdan", 63.30, 63.74), ("gelen", 63.74, 63.92), ("adamlar", 63.92, 64.52),
    ("da", 64.52, 64.76), ("babamın", 64.76, 65.24), ("adamları", 65.24, 65.68), ("Onlar", 65.82, 66.06), ("ne", 66.06, 66.26), ("olursa", 66.26, 66.60),
    ("olsun", 66.60, 66.88), ("beni", 66.88, 67.12), ("alacaklar", 67.12, 67.90), ("Sizden", 68.12, 68.44), ("ricam", 68.44, 68.80), ("otuz", 68.80, 69.20),
    ("000", 69.20, 69.46), ("dirhemin", 69.46, 70.18), ("altına", 70.18, 70.68), ("beni", 70.68, 70.94), ("satmayın", 70.94, 71.40), ("Pazarlığa", 71.52, 72.04),
    ("oturuldu", 72.04, 72.64), ("Nitekim", 72.78, 73.10), ("adam", 73.10, 73.40), ("otuz", 73.40, 73.70), ("000", 73.70, 73.88), ("altında", 73.88, 74.26),
    ("diretince", 74.26, 74.92), ("çaresiz", 74.92, 75.52), ("kabul", 75.52, 75.80), ("ettiler", 75.80, 76.36), ("otuz", 76.54, 76.72), ("000", 76.72, 76.96),
    ("altını", 76.96, 77.26), ("verdiler", 77.26, 77.80), ("ve", 77.80, 78.00), ("genç", 78.00, 78.38), ("diyor", 78.38, 78.60), ("ki", 78.60, 78.84),
    ("ben", 78.84, 79.22), ("aldım", 79.22, 79.70), ("o", 79.70, 80.04), ("parayı", 80.04, 80.44), ("nihayet", 80.44, 81.00), ("zengin", 81.00, 81.42),
    ("oldum", 81.42, 81.88), ("derken", 81.88, 82.42), ("helal", 82.42, 82.84), ("süt", 82.84, 83.12), ("emmiş", 83.12, 83.38), ("bir", 83.38, 83.70),
    ("kız", 83.70, 83.84), ("gösterdiler", 83.84, 84.72), ("İyi", 84.72, 85.02), ("bir", 85.02, 85.26), ("tüccarın", 85.26, 85.78), ("kızıymış", 85.78, 86.24),
    ("Babası", 86.24, 86.64), ("vefat", 86.64, 87.08), ("etmiş", 87.08, 87.54), ("Bunu", 87.70, 87.84), ("sana", 87.84, 88.08), ("isteyelim", 88.08, 88.60),
    ("dediler", 88.60, 89.08), ("Kabul", 89.26, 89.50), ("ettim", 89.50, 89.90), ("Babasının", 90.14, 90.42), ("vefat", 90.42, 90.86), ("etmeden", 90.86, 91.28),
    ("önce", 91.28, 91.58), ("hazırladığı", 91.58, 92.22), ("bir", 92.22, 92.52), ("çeyiz", 92.52, 92.76), ("varmış", 92.76, 93.24), ("O", 93.30, 93.48),
    ("çeyiz", 93.48, 93.88), ("geldi", 93.88, 94.20), ("Katırlar", 94.40, 94.90), ("yüküyle", 94.90, 95.42), ("gelen", 95.42, 95.66), ("çeyizi", 95.66, 96.16),
    ("görünce", 96.16, 96.72), ("içinde", 96.72, 97.14), ("bir", 97.14, 97.62), ("torba", 97.62, 97.88), ("dikkatimi", 97.88, 98.42), ("çekti", 98.42, 98.76),
    ("Hemen", 98.88, 99.04), ("o", 99.04, 99.32), ("torbayı", 99.32, 99.62), ("aldım", 99.62, 100.04), ("ve", 100.04, 100.22), ("evleneceğim", 100.22, 100.82),
    ("kıza", 100.82, 101.10), ("sordum", 101.10, 101.54), ("Bu", 101.66, 101.80), ("torba", 101.80, 102.22), ("kimindir", 102.22, 102.80), ("Neyin", 102.96, 103.20),
    ("nesidir", 103.20, 103.56), ("O", 103.76, 103.94), ("da", 103.94, 104.10), ("dedi", 104.10, 104.28), ("ki", 104.28, 104.60), ("babam", 104.60, 104.94),
    ("yıllar", 104.94, 105.42), ("evvel", 105.42, 105.80), ("Kabenin", 105.80, 106.36), ("karşısında", 106.36, 107.20), ("bin", 107.20, 107.62), ("altın", 107.62, 108.06),
    ("içinde", 108.06, 108.46), ("bulunan", 108.46, 109.00), ("bu", 109.00, 109.26), ("torbayı", 109.26, 109.88), ("kaybetmiş", 109.88, 110.62), ("ve", 110.62, 110.82),
    ("güzel", 110.82, 111.10), ("ahlaklı", 111.10, 111.70), ("bir", 111.70, 111.96), ("genç", 111.96, 112.28), ("o", 112.28, 112.48), ("torbayı", 112.48, 112.90),
    ("bulmuş", 112.90, 113.38), ("içinden", 113.38, 113.92), ("bir", 113.92, 114.30), ("altın", 114.30, 114.66), ("bile", 114.66, 114.94), ("almadan", 114.94, 115.42),
    ("babama", 115.42, 115.80), ("iade", 115.80, 116.24), ("etmiş", 116.24, 116.64), ("Babam", 116.80, 117.10), ("da", 117.10, 117.32), ("o", 117.32, 117.48),
    ("gence", 117.48, 117.84), ("otuz", 117.84, 118.24), ("altın", 118.24, 118.60), ("vermiş", 118.60, 119.12), ("kalanını", 119.12, 119.76), ("da", 119.76, 119.92),
    ("benim", 119.92, 120.24), ("çeyizime", 120.24, 120.80), ("koymuş", 120.80, 121.28), ("O", 121.42, 121.48), ("an", 121.48, 121.66), ("beynimden", 121.66, 122.22),
    ("vurulmuşa", 122.22, 122.78), ("döndüm", 122.78, 123.08), ("Nasip", 123.20, 123.48), ("öyle", 123.48, 123.84), ("bir", 123.84, 124.14), ("şey", 124.14, 124.28),
    ("ki", 124.28, 124.54), ("dönüp", 124.54, 124.92), ("dolaşıp", 124.92, 125.32), ("seni", 125.32, 125.58), ("buluyor", 125.58, 126.06), ("Ama", 126.24, 126.46),
    ("ben", 126.46, 126.92), ("başta", 126.92, 127.56), ("nefsime", 127.56, 128.02), ("mağlup", 128.02, 128.48), ("olsaydım", 128.48, 129.10), ("aynı", 129.10, 129.48),
    ("şeyi", 129.48, 129.92), ("haram", 129.92, 130.40), ("olarak", 130.40, 130.70), ("yiyecektim", 130.70, 131.34), ("İşte", 131.48, 131.76), ("dünya", 131.76, 132.42),
    ("ahiret", 132.42, 132.90), ("saadetinin", 132.90, 133.70), ("sırrı", 133.70, 134.24), ("olan", 134.24, 134.58), ("haramdan", 134.58, 135.28), ("sakınmanın", 135.28, 136.00),
    ("helal", 136.00, 136.46), ("lokmanın", 136.46, 137.14), ("bereketi", 137.14, 137.68), ("Rabbim", 137.68, 138.30), ("hepimizin", 138.30, 138.98), ("rızkını", 138.98, 139.52),
    ("bereketli", 139.52, 140.24), ("ve", 140.24, 140.46), ("bol", 140.46, 140.66), ("eylesin", 140.66, 141.30), ("hayırlı", 141.30, 141.78), ("nasiplerle", 141.78, 142.32),
    ("bizi", 142.32, 142.50), ("karşılaştırsın", 142.50, 143.28),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.22, "Bir genç, [Kâbe'nin karşısında] oturmuş,"),
    (2.24, 4.0, "sürekli aynı duayı yapıyordu:"),
    (4.14, 7.16, "“[Haramlardan] sakınanların Rabbi olan Allah'ım,"),
    (7.18, 8.6, "sana bununla [hamd ederim].”"),
    (8.7, 11.0, "Sürekli bunu tekrar edince etrafındaki insanlar"),
    (11.02, 12.66, "“Neden sürekli aynı duayı yapıyorsun,"),
    (12.68, 13.84, "başka dua mı bilmiyorsun?”"),
    (13.86, 14.64, "diye sordular."),
    (14.74, 16.58, "Dedi ki: “Bundan [yedi sene] önceydi."),
    (16.64, 18.54, "Yine burada, Kâbe'nin karşısında"),
    (18.56, 19.7, "[bir torba] buldum."),
    (19.8, 21.84, "Torbayı açtım, bir de ne göreyim:"),
    (21.86, 23.6, "İçi ağzına kadar [altınla] dolu!"),
    (23.7, 25.46, "Çekildim bir köşeye, saydım onu,"),
    (25.48, 26.94, "tam [bin altın] vardı."),
    (26.98, 28.66, "İçimden bir his dedi ki:"),
    (28.68, 29.9, "“Al bunları, harca.”"),
    (29.94, 31.24, "Ama [imanım] dedi ki:"),
    (31.26, 32.2, "“Bu doğru değil.”"),
    (32.32, 33.7, "[Sahibini] aramaya başladım."),
    (33.82, 34.82, "Derken bir adam"),
    (34.84, 37.24, "“[Torbamı] bulan var mı?” diye bağırmaya başladı."),
    (37.3, 38.32, "Hemen yanına gittim."),
    (38.36, 39.82, "Dedim ki: “Torbanı tarif et.”"),
    (39.86, 40.86, "“[Bin altın] var” dedi."),
    (40.88, 42.52, "Çıkardım torbayı, ona verdim."),
    (42.58, 44.3, "Adam o kadar duygulandı ki,"),
    (44.32, 46.22, "içinden [otuz altını] bana verdi."),
    (46.34, 48.9, "Aldım o otuz altınla çarşıya indim."),
    (49.04, 51.2, "Köle pazarının en pahalı kölesiydi."),
    (51.32, 53.0, "Verdim otuz altını, aldım onu."),
    (53.08, 55.36, "Bir yıl kadar [edebiyle], güzel ahlakıyla"),
    (55.38, 56.28, "yanımda çalıştı."),
    (56.32, 57.74, "Bir gün beraber yürürken"),
    (57.76, 59.9, "karşıdan iki adamın geldiğini gördü."),
    (59.96, 60.94, "Hemen bana dedi ki:"),
    (60.98, 63.0, "“Efendim, ben [Fas Kralı'nın oğluyum]."),
    (63.1, 65.74, "Bu karşıdan gelen adamlar da babamın adamları."),
    (65.82, 67.96, "Onlar ne olursa olsun beni alacaklar."),
    (68.12, 71.44, "Sizden ricam, [otuz bin dirhemin] altına beni satmayın.”"),
    (71.52, 72.68, "Pazarlığa oturuldu."),
    (72.78, 74.9, "Nitekim adam otuz bin altında diretince"),
    (74.92, 76.4, "çaresiz kabul ettiler."),
    (76.54, 77.78, "[Otuz bin altını] verdiler."),
    (77.8, 80.42, "Ve genç diyor ki: “Ben aldım o parayı."),
    (80.44, 81.86, "Nihayet zengin oldum.”"),
    (81.88, 83.36, "Derken [helal süt emmiş]"),
    (83.38, 84.7, "bir kız gösterdiler."),
    (84.74, 86.22, "İyi bir [tüccarın] kızıymış."),
    (86.24, 87.6, "Babası vefat etmiş."),
    (87.7, 89.1, "“Bunu sana isteyelim” dediler."),
    (89.24, 89.98, "Kabul ettim."),
    (90.14, 92.2, "Babasının vefat etmeden önce hazırladığı"),
    (92.22, 93.26, "bir [çeyiz] varmış."),
    (93.3, 94.26, "O çeyiz geldi."),
    (94.4, 96.7, "Katırlar yüküyle gelen çeyizi görünce,"),
    (96.72, 98.8, "içinde [bir torba] dikkatimi çekti."),
    (98.88, 100.02, "Hemen o torbayı aldım"),
    (100.04, 101.58, "ve evleneceğim kıza sordum:"),
    (101.66, 102.84, "“Bu torba [kimindir]?"),
    (102.94, 103.64, "Neyin nesidir?”"),
    (103.76, 104.58, "O da dedi ki:"),
    (104.6, 107.18, "“Babam yıllar evvel, Kâbe'nin karşısında,"),
    (107.2, 110.6, "[bin altın] içinde bulunan bu torbayı kaybetmiş"),
    (110.64, 113.36, "ve [güzel ahlaklı] bir genç o torbayı bulmuş,"),
    (113.4, 116.7, "içinden bir altın bile almadan babama iade etmiş."),
    (116.8, 119.1, "Babam da o gence [otuz altın] vermiş,"),
    (119.14, 121.34, "kalanını da benim [çeyizime] koymuş.”"),
    (121.42, 123.12, "O an beynimden vurulmuşa döndüm."),
    (123.2, 124.52, "[Nasip] öyle bir şey ki,"),
    (124.54, 126.12, "dönüp dolaşıp [seni buluyor]."),
    (126.24, 129.08, "Ama ben başta nefsime mağlup olsaydım,"),
    (129.1, 131.4, "aynı şeyi [haram] olarak yiyecektim."),
    (131.48, 134.56, "İşte dünya, ahiret saadetinin sırrı olan"),
    (134.58, 136.0, "haramdan sakınmanın,"),
    (136.02, 137.7, "[helal lokmanın] bereketi."),
    (137.74, 141.28, "Rabbim hepimizin rızkını bereketli ve bol eylesin,"),
    (141.32, 143.4, "[hayırlı nasiplerle] bizi karşılaştırsın."),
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
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.3, 0, 1)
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
