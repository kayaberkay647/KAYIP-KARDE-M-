#!/usr/bin/env python3
"""BİN ALTIN — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kâbe'nin karşısında hep aynı duayı eden genç anlatır: yıllar önce bin altınlık bir torba bulmuş, nefsine uymayıp sahibine teslim etmiş. Yıllar sonra evlendiği tüccar kızının çeyizinden aynı torba çıkar: haramdan sakındığı altınlar helal olarak geri gelmiştir. Anlatıcı hoca dersi söyler: rızık yolunu bulur, Rabbine güven.
Tek erkek anlatıcı: hoca kendi anlatımında; genç, soran adam ve tüccar yalnız kendi sözlerinde konuşur. Kızın sözleri balonda simgelerle (ağzı kapalı).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 129.3           # video 129.4 sn; son söz 129.08'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.08), ("genç", 0.08, 0.38), ("Kabe", 0.38, 0.64), ("'nin", 0.64, 0.80), ("karşısında", 0.80, 1.42), ("oturmuş", 1.42, 1.98),
    ("sürekli", 2.02, 2.42), ("aynı", 2.42, 2.56), ("duayı", 2.56, 2.94), ("ediyormuş", 2.94, 3.36), ("Allah", 3.52, 3.80), ("'ım", 3.80, 4.00),
    ("beni", 4.00, 4.32), ("haramdan", 4.32, 5.00), ("koruduğun", 5.00, 5.62), ("için", 5.62, 5.78), ("sana", 5.78, 6.06), ("hamdolsun", 6.06, 6.68),
    ("Hep", 6.84, 7.06), ("aynı", 7.06, 7.26), ("duayı", 7.26, 7.72), ("tekrarladığını", 7.72, 8.50), ("görenler", 8.50, 9.12), ("tabii", 9.12, 9.30),
    ("merak", 9.30, 9.64), ("ediyor", 9.64, 10.00), ("Yahu", 10.22, 10.40), ("kardeşim", 10.40, 10.96), ("başka", 10.96, 11.32), ("dua", 11.32, 11.70),
    ("bilmiyor", 11.70, 12.14), ("musun", 12.14, 12.30), ("sen", 12.30, 12.64), ("Neden", 12.68, 12.88), ("sürekli", 12.88, 13.38), ("bunu", 13.38, 13.56),
    ("söylüyorsun", 13.56, 14.08), ("diye", 14.08, 14.30), ("soruyorlar", 14.30, 14.86), ("Genç", 14.98, 15.32), ("anlatmaya", 15.32, 15.74), ("başlıyor", 15.74, 16.20),
    ("Bundan", 16.36, 16.76), ("diyor", 16.76, 16.92), ("yıllar", 17.06, 17.54), ("önce", 17.54, 17.78), ("yine", 17.78, 18.24), ("Kabe", 18.24, 18.70),
    ("'nin", 18.70, 18.82), ("yakınlarındaydım", 18.82, 19.78), ("Yerde", 19.86, 20.28), ("diyor", 20.28, 20.38), ("bir", 20.38, 20.50), ("torba", 20.50, 20.90),
    ("vurdum", 20.90, 21.28), ("Açıp", 21.30, 21.62), ("baktığımda", 21.62, 22.20), ("içinin", 22.20, 22.64), ("altınla", 22.64, 23.32), ("dolu", 23.32, 23.66),
    ("olduğunu", 23.66, 23.98), ("gördüm", 23.98, 24.50), ("Saydım", 24.50, 25.12), ("tam", 25.12, 25.34), ("bin", 25.34, 25.66), ("altın", 25.66, 26.10),
    ("vardı", 26.10, 26.30), ("Nefsim", 26.52, 27.04), ("dedi", 27.04, 27.18), ("ki", 27.18, 27.42), ("al", 27.46, 27.66), ("bu", 27.66, 27.86),
    ("altınları", 27.86, 28.42), ("hayatın", 28.48, 28.92), ("kurtulsun", 28.92, 29.44), ("Fakat", 29.44, 29.76), ("vicdanım", 29.76, 30.40), ("buna", 30.40, 30.56),
    ("razı", 30.56, 30.96), ("olmadı", 30.96, 31.38), ("Torbanın", 31.40, 31.92), ("sahibini", 31.92, 32.44), ("aramaya", 32.44, 32.82), ("başladım", 32.82, 33.20),
    ("Bir", 33.40, 33.50), ("süre", 33.50, 33.76), ("sonra", 33.76, 33.94), ("bir", 33.94, 34.14), ("adam", 34.14, 34.36), ("gördüm", 34.36, 34.88),
    ("Altın", 34.90, 35.36), ("dolu", 35.36, 35.60), ("torbamı", 35.60, 36.00), ("bulan", 36.00, 36.32), ("var", 36.32, 36.50), ("mı", 36.50, 36.66),
    ("diye", 36.66, 36.82), ("sesleniyordu", 36.82, 37.54), ("Yanına", 37.66, 38.12), ("gittim", 38.12, 38.50), ("diyor", 38.50, 38.66), ("Adam", 38.78, 39.08),
    ("doğru", 39.08, 39.34), ("şekilde", 39.34, 39.66), ("tarif", 39.66, 40.24), ("edince", 40.24, 40.54), ("diyor", 40.54, 40.74), ("torbayı", 40.82, 41.30),
    ("hiç", 41.30, 41.58), ("eksiltmeden", 41.58, 42.44), ("kendisine", 42.44, 43.10), ("teslim", 43.10, 43.56), ("ettim", 43.56, 43.86), ("Çok", 44.00, 44.14),
    ("duygulandı", 44.14, 44.84), ("adam", 44.84, 44.98), ("ve", 44.98, 45.24), ("teşekkür", 45.24, 45.54), ("etmek", 45.54, 45.88), ("için", 45.88, 46.16),
    ("bana", 46.16, 46.40), ("30", 46.40, 46.64), ("altın", 46.64, 47.04), ("verdi", 47.04, 47.30), ("Bir", 47.50, 47.70), ("süre", 47.70, 47.94),
    ("sonra", 47.94, 48.18), ("çevremdekiler", 48.18, 49.02), ("babası", 49.02, 49.44), ("vefat", 49.44, 49.78), ("etmiş", 49.78, 50.20), ("güzel", 50.26, 50.60),
    ("ahlaklı", 50.60, 51.20), ("bir", 51.20, 51.30), ("tüccar", 51.30, 51.88), ("kızdan", 51.88, 52.24), ("bahsettiler", 52.24, 52.90), ("Evlenmemizi", 53.12, 53.72),
    ("uygun", 53.72, 54.08), ("gördüler", 54.08, 54.46), ("Ben", 54.50, 54.66), ("de", 54.66, 54.74), ("kabul", 54.74, 55.06), ("ettim", 55.06, 55.42),
    ("Düğün", 55.42, 55.66), ("hazırlıkları", 55.66, 56.22), ("yapıldı", 56.22, 56.62), ("Kızın", 56.72, 57.02), ("çeyizi", 57.02, 57.30), ("katırlarla", 57.30, 57.98),
    ("getirildi", 57.98, 58.58), ("Eşyaların", 58.58, 59.20), ("arasında", 59.20, 59.82), ("diyor", 59.82, 60.08), ("gözüme", 60.18, 60.58), ("tanıdık", 60.58, 61.12),
    ("gelen", 61.12, 61.36), ("bir", 61.36, 61.68), ("torba", 61.68, 62.22), ("ilişti", 62.22, 62.54), ("Torbayı", 62.68, 63.08), ("elime", 63.08, 63.38),
    ("aldım", 63.38, 63.76), ("sordum", 63.76, 64.12), ("bu", 64.12, 64.46), ("torba", 64.46, 64.82), ("nereden", 64.82, 65.28), ("geldi", 65.28, 65.58),
    ("diye", 65.58, 65.84), ("Kız", 65.94, 66.16), ("şöyle", 66.16, 66.38), ("cevap", 66.38, 66.80), ("verdi", 66.80, 66.96), ("Babam", 67.16, 67.46),
    ("yıllar", 67.46, 67.74), ("önce", 67.74, 67.90), ("Kabe", 67.90, 68.28), ("'nin", 68.28, 68.40), ("yakınlarında", 68.40, 69.10), ("içinde", 69.10, 69.42),
    ("bin", 69.42, 69.84), ("altın", 69.84, 70.64), ("bulunan", 70.64, 71.10), ("bu", 71.10, 71.22), ("torbayı", 71.22, 71.62), ("kaybetmiş", 71.62, 72.16),
    ("Dürüst", 72.32, 72.62), ("bir", 72.62, 72.78), ("genç", 72.78, 73.10), ("torbayı", 73.10, 73.68), ("buluyor", 73.68, 74.08), ("ve", 74.08, 74.36),
    ("içinden", 74.36, 74.70), ("tek", 74.70, 75.06), ("bir", 75.06, 75.34), ("altın", 75.34, 75.90), ("bile", 75.90, 76.02), ("almadan", 76.02, 76.56),
    ("babama", 76.56, 76.98), ("teslim", 76.98, 77.42), ("ediyor", 77.42, 77.62), ("Babam", 77.80, 78.14), ("da", 78.14, 78.20), ("ona", 78.20, 78.38),
    ("30", 78.38, 78.72), ("altın", 78.72, 79.42), ("veriyor", 79.42, 79.70), ("Kalan", 79.84, 80.08), ("altınları", 80.08, 80.56), ("benim", 80.56, 80.78),
    ("çeyizim", 80.78, 81.20), ("için", 81.20, 81.32), ("saklıyor", 81.32, 81.86), ("Bunu", 82.04, 82.32), ("duyunca", 82.32, 82.82), ("diyor", 82.82, 82.98),
    ("olduğum", 83.12, 83.68), ("yerde", 83.68, 83.92), ("kala", 83.92, 84.28), ("kaldım", 84.28, 84.66), ("Yıllar", 84.66, 85.12), ("önce", 85.12, 85.30),
    ("haramdan", 85.30, 85.84), ("sakınarak", 85.84, 86.56), ("sahibine", 86.56, 87.28), ("verdiğim", 87.28, 87.80), ("o", 87.80, 87.94), ("altınlar", 87.94, 88.58),
    ("dönüp", 88.58, 89.14), ("dolaşıp", 89.14, 89.58), ("helal", 89.58, 89.98), ("bir", 89.98, 90.12), ("şekilde", 90.12, 90.52), ("yeniden", 90.52, 91.12),
    ("karşıma", 91.12, 91.68), ("çıkmıştı", 91.68, 92.24), ("Şimdi", 92.30, 92.54), ("kardeşlerim", 92.54, 93.22), ("bu", 93.22, 93.40), ("hikaye", 93.40, 94.00),
    ("bize", 94.00, 94.22), ("çok", 94.22, 94.46), ("önemli", 94.46, 94.80), ("bir", 94.80, 95.04), ("hakikati", 95.04, 95.56), ("hatırlatıyor", 95.56, 96.16),
    ("Nasip", 96.36, 96.70), ("peşinden", 96.70, 97.16), ("haram", 97.16, 97.70), ("yollarla", 97.70, 98.16), ("koşarak", 98.16, 98.62), ("yakalayacağımız", 98.62, 99.64),
    ("bir", 99.64, 99.84), ("şey", 99.84, 100.08), ("değildir", 100.08, 100.66), ("Allah", 100.80, 101.10), ("'ın", 101.10, 101.34), ("senin", 101.34, 101.66),
    ("için", 101.66, 101.94), ("yazdığı", 101.94, 102.54), ("rızık", 102.54, 103.00), ("zamanı", 103.00, 103.66), ("geldiğinde", 103.66, 104.22), ("öyle", 104.22, 104.54),
    ("ya", 104.54, 104.82), ("da", 104.82, 104.90), ("böyle", 104.90, 105.22), ("yolunu", 105.22, 105.92), ("bulup", 105.92, 106.30), ("sana", 106.30, 106.52),
    ("ulaşır", 106.52, 107.16), ("O", 107.24, 107.44), ("genç", 107.44, 107.76), ("eğer", 107.76, 108.28), ("ilk", 108.28, 108.56), ("gün", 108.56, 108.86),
    ("nefsine", 108.86, 109.30), ("yenilseydi", 109.30, 110.08), ("aynı", 110.08, 110.32), ("altınları", 110.32, 110.94), ("haram", 110.94, 111.38), ("olarak", 111.38, 111.56),
    ("yiyecekti", 111.56, 112.22), ("Sabretti", 112.26, 113.06), ("emanete", 113.06, 113.72), ("sahip", 113.72, 114.22), ("çıktı", 114.22, 114.50), ("Ve", 114.66, 114.94),
    ("Allah", 114.94, 115.20), ("ona", 115.20, 115.40), ("aynı", 115.40, 115.74), ("nimeti", 115.74, 116.30), ("hiç", 116.30, 116.54), ("beklemediği", 116.54, 117.50),
    ("kapılardan", 117.50, 118.08), ("helal", 118.08, 118.70), ("olarak", 118.70, 118.86), ("nasip", 118.86, 119.48), ("etti", 119.48, 119.60), ("O", 119.76, 119.94),
    ("yüzden", 119.94, 120.18), ("rızkın", 120.18, 120.78), ("gecikiyor", 120.78, 121.28), ("diye", 121.28, 121.44), ("ümitsizliğe", 121.44, 122.10), ("kapılma", 122.10, 122.64),
    ("Sen", 122.68, 122.92), ("helal", 122.92, 123.64), ("dairesinde", 123.64, 124.26), ("kal", 124.26, 124.54), ("emanete", 124.70, 125.20), ("ihanet", 125.20, 125.76),
    ("etme", 125.76, 126.02), ("ve", 126.02, 126.36), ("yapman", 126.36, 126.82), ("gerekeni", 126.82, 127.40), ("yap", 127.40, 127.56), ("Nedir", 127.64, 128.02),
    ("o", 128.02, 128.12), ("Rabbine", 128.22, 128.74), ("güven", 128.74, 129.08),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 2.0, "Bir genç [Kâbe'nin karşısında] oturmuş,"),
    (2.02, 3.36, "sürekli [aynı duayı] ediyormuş:"),
    (3.52, 6.68, "\"[Allah'ım,] beni haramdan koruduğun için [sana hamdolsun.]\""),
    (6.84, 10.0, "Hep aynı duayı tekrarladığını görenler [merak ediyor.]"),
    (10.22, 12.64, "\"Yahu kardeşim, [başka dua] bilmiyor musun sen?"),
    (12.68, 14.86, "Neden sürekli bunu söylüyorsun?\" diye soruyorlar."),
    (14.98, 16.2, "Genç [anlatmaya başlıyor:]"),
    (16.36, 19.78, "\"Bundan [yıllar önce] yine Kâbe'nin yakınlarındaydım."),
    (19.86, 21.28, "Yerde bir [torba buldum.]"),
    (21.3, 24.5, "Açıp baktığımda içinin [altınla dolu] olduğunu gördüm."),
    (24.5, 26.3, "Saydım, tam [bin altın] vardı."),
    (26.52, 29.44, "Nefsim dedi ki: \"[Al bu altınları,] hayatın kurtulsun.\""),
    (29.44, 31.38, "Fakat [vicdanım] buna razı olmadı."),
    (31.4, 33.2, "[Torbanın sahibini] aramaya başladım."),
    (33.4, 34.88, "Bir süre sonra bir adam gördüm."),
    (34.9, 37.54, "\"[Altın dolu torbamı] bulan var mı?\" diye sesleniyordu."),
    (37.66, 38.66, "Yanına gittim."),
    (38.78, 40.8, "Adam doğru şekilde [tarif edince,]"),
    (40.82, 43.86, "torbayı [hiç eksiltmeden] kendisine teslim ettim."),
    (44.0, 47.3, "Çok duygulandı, teşekkür etmek için bana [30 altın] verdi."),
    (47.5, 49.0, "Bir süre sonra çevremdekiler"),
    (49.02, 52.9, "babası vefat etmiş, [güzel ahlaklı] bir tüccar kızından bahsettiler."),
    (53.12, 54.46, "[Evlenmemizi] uygun gördüler."),
    (54.5, 55.42, "Ben de [kabul ettim.]"),
    (55.42, 56.62, "[Düğün hazırlıkları] yapıldı."),
    (56.72, 58.58, "Kızın çeyizi [katırlarla] getirildi."),
    (58.58, 62.54, "Eşyaların arasında gözüme [tanıdık] gelen bir torba ilişti."),
    (62.68, 65.84, "Torbayı elime aldım, sordum: \"[Bu torba nereden geldi?]\""),
    (65.94, 66.96, "Kız şöyle cevap verdi:"),
    (67.16, 69.1, "\"Babam yıllar önce Kâbe'nin yakınlarında"),
    (69.1, 72.16, "içinde [bin altın] bulunan bu torbayı kaybetmiş."),
    (72.32, 74.3, "[Dürüst bir genç] torbayı buluyor"),
    (74.36, 77.62, "ve içinden [tek bir altın] bile almadan babama teslim ediyor."),
    (77.8, 79.7, "Babam da ona [30 altın] veriyor."),
    (79.84, 81.86, "Kalan altınları [benim çeyizim] için saklıyor.\""),
    (82.04, 84.66, "Bunu duyunca [olduğum yerde] kala kaldım."),
    (84.66, 88.5, "Yıllar önce [haramdan sakınarak] sahibine verdiğim o altınlar"),
    (88.58, 92.24, "dönüp dolaşıp [helal bir şekilde] yeniden karşıma çıkmıştı.\""),
    (92.3, 96.16, "Şimdi kardeşlerim, bu hikâye bize [çok önemli bir hakikati] hatırlatıyor."),
    (96.36, 100.66, "[Nasip,] peşinden haram yollarla koşarak yakalayacağımız bir şey değildir."),
    (100.8, 103.6, "Allah'ın senin için yazdığı [rızık,] zamanı geldiğinde"),
    (103.66, 107.16, "öyle ya da böyle [yolunu bulup] sana ulaşır."),
    (107.24, 109.9, "O genç eğer ilk gün [nefsine yenilseydi,]"),
    (110.08, 112.22, "aynı altınları [haram olarak] yiyecekti."),
    (112.26, 114.5, "[Sabretti,] emanete sahip çıktı."),
    (114.66, 119.6, "Ve Allah ona aynı nimeti [hiç beklemediği kapılardan] helal olarak nasip etti."),
    (119.76, 122.64, "O yüzden rızkın gecikiyor diye [ümitsizliğe kapılma.]"),
    (122.68, 127.56, "Sen [helal dairesinde] kal, emanete ihanet etme, yapman gerekeni yap."),
    (127.64, 129.08, "Nedir o? [Rabbine güven.]"),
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


GECISLER = [3.45, 6.8, 10.15, 14.9, 19.82, 24.45, 26.45, 29.4, 33.3, 37.6, 43.95, 47.45, 55.4, 58.55, 65.9, 74.3, 82.0, 92.25, 100.7, 107.2, 114.55, 119.7]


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
for t0 in (0.15, 24.7, 29.8, 45.6, 54.6, 67.3, 72.4, 77.9, 79.9, 89.6, 108.6, 112.4, 128.3):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.8, 0, 1)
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
