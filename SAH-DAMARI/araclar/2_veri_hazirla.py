#!/usr/bin/env python3
"""ŞAH DAMARI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Gece boynunu kütleten öğrenci "şah damarım patladı" diye özel hastaneye koşar; temiz çıkınca geri döner, doktor onu "hafif çatlak" diye kandırıp serum verir; diazemle uçan Yaver kalanını eve paket ister.
Tek erkek anlatıcı: Yaver ve doktor yalnız kendi alıntılarında konuşur, hemşirenin sözü balonda; anlatım dış sestir. Bir küfür yumuşak bıpla kapatıldı; torbacı gösterilmez (yalnız telefon).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 149.4           # video 149.7 sn; son söz 148.34'te biter, ardından kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Yine", 0.00, 0.32), ("evdeyim", 0.32, 0.78), ("dizi", 0.80, 1.08), ("film", 1.08, 1.24), ("izliyorum", 1.24, 1.60), ("işte", 1.60, 1.76),
    ("sabaha", 1.76, 2.10), ("kadar", 2.10, 2.32), ("oturuyorum", 2.32, 2.80), ("öğrencilik", 2.80, 3.40), ("yılları", 3.40, 3.70), ("Abi", 3.78, 3.92),
    ("sigarayı", 3.92, 4.54), ("içtim", 4.54, 4.86), ("söndürdüm", 4.86, 5.54), ("boynumu", 5.56, 6.50), ("böyle", 6.50, 6.66), ("yaptım", 6.66, 7.06),
    ("kütledi", 7.06, 7.52), ("öyle", 7.58, 8.04), ("yaptım", 8.04, 8.38), ("kütlemedi", 8.38, 8.86), ("Böyle", 9.62, 10.16), ("körüklü", 10.16, 10.62),
    ("pipeti", 10.62, 10.92), ("çekersin", 10.92, 11.38), ("de", 11.38, 11.46), ("tırıt", 11.46, 11.78), ("diye", 11.78, 11.94), ("bir", 11.94, 12.04),
    ("ses", 12.04, 12.20), ("gelir", 12.20, 12.48), ("ya", 12.48, 12.60), ("Öyle", 12.92, 13.46), ("bir", 13.46, 13.64), ("ses", 13.64, 13.82),
    ("geldi", 13.82, 14.08), ("ve", 14.08, 14.20), ("ben", 14.20, 14.34), ("böyle", 14.34, 14.52), ("oldum", 14.52, 14.70), ("Ya", 14.88, 15.08),
    ("ve", 15.08, 15.24), ("şu", 15.24, 15.38), ("an", 15.38, 15.46), ("şah", 15.46, 15.68), ("damanı", 15.68, 15.94), ("patlattın", 15.94, 16.46),
    ("kan", 16.54, 18.34), ("içeri", 18.34, 18.68), ("akıyor", 18.68, 19.04), ("ölüyorsun", 19.10, 19.52), ("Yakında", 19.72, 20.16), ("bir", 20.16, 20.34),
    ("özel", 20.34, 20.56), ("hastane", 20.56, 20.90), ("vardı", 20.90, 21.14), ("koştum", 21.24, 21.64), ("gittim", 21.64, 22.00), ("girdim", 22.00, 22.36),
    ("içeriye", 22.36, 22.72), ("Girdim", 22.80, 23.16), ("doktorun", 23.16, 23.58), ("yanına", 23.58, 23.80), ("bağırıyorum", 23.80, 24.22), ("benim", 24.22, 24.36),
    ("şah", 24.36, 24.66), ("damanın", 24.66, 25.02), ("patladı", 25.02, 25.44), ("ölüyorum", 25.48, 25.82), ("Abi", 26.22, 26.76), ("işte", 26.76, 26.92),
    ("benim", 26.92, 27.06), ("kafamın", 27.06, 27.50), ("filmini", 27.50, 27.88), ("çektiler", 27.88, 28.30), ("kan", 28.34, 28.50), ("alıyorlar", 28.50, 28.92),
    ("Onu", 28.92, 29.28), ("diyorum", 29.28, 29.62), ("zaten", 29.62, 29.76), ("buradan", 29.76, 30.10), ("akıyor", 30.10, 30.56), ("bir", 30.66, 30.78),
    ("de", 30.78, 30.92), ("buradan", 30.92, 31.14), ("alıyorlar", 31.14, 31.56), ("Boşu", 32.22, 32.74), ("boşuna", 32.74, 33.06), ("falan", 33.06, 33.28),
    ("diyorum", 33.28, 33.54), ("büyük", 33.66, 33.80), ("ihtimalle", 33.80, 34.00), ("uyuşturucu", 34.00, 34.50), ("var", 34.50, 34.62), ("mı", 34.62, 34.74),
    ("diye", 34.74, 34.88), ("baktılar", 34.88, 35.24), ("Abi", 37.02, 37.54), ("neyse", 37.54, 37.88), ("sonuçlar", 37.88, 38.70), ("geldi", 38.70, 38.92),
    ("doktor", 39.06, 39.30), ("yanıma", 39.30, 39.60), ("geldi", 39.60, 39.84), ("Yaver", 39.98, 40.20), ("Bey", 40.20, 40.34), ("dedim", 40.34, 40.52),
    ("ben", 40.52, 40.66), ("senin", 40.66, 40.78), ("sonuçlarına", 40.78, 41.30), ("baktım", 41.30, 41.70), ("sende", 41.74, 42.00), ("de", 42.00, 42.06),
    ("herhangi", 42.06, 42.28), ("bir", 42.28, 42.38), ("sıkıntın", 42.38, 42.80), ("yok", 42.80, 42.96), ("Kendini", 43.36, 43.88), ("kötü", 43.88, 44.46),
    ("hissedersen", 44.46, 45.00), ("yine", 45.00, 45.14), ("gelirsin", 45.14, 45.52), ("sen", 45.56, 45.62), ("evine", 45.62, 45.88), ("gidebilirsin", 45.88, 46.44),
    ("dedim", 46.44, 46.64), ("Ben", 46.80, 47.02), ("çıktım", 47.02, 47.38), ("karşıda", 47.38, 47.78), ("park", 47.78, 47.98), ("var", 47.98, 48.24),
    ("şah", 48.62, 49.26), ("damanın", 49.26, 49.60), ("patlamış", 49.60, 50.12), ("sigara", 50.12, 50.46), ("içiyorum", 50.46, 50.84), ("Dedim", 52.96, 53.48),
    ("ki", 53.48, 53.56), ("acaba", 53.56, 53.80), ("ben", 53.80, 54.06), ("damarı", 54.06, 54.44), ("çatlattım", 54.44, 55.08), ("da", 55.08, 55.24),
    ("bunlar", 55.24, 56.22), ("fark", 56.22, 56.56), ("edemedim", 56.56, 57.18), ("Bir", 58.92, 59.00), ("de", 59.00, 59.10), ("panik", 59.10, 59.42),
    ("hatanın", 59.42, 59.68), ("en", 59.68, 59.80), ("önemli", 59.80, 60.04), ("özelliği", 60.04, 60.56), ("şudur", 60.56, 60.88), ("hastaneden", 60.92, 61.46),
    ("serum", 61.54, 61.76), ("yemeden", 61.76, 62.08), ("çıkmayacaksın", 62.08, 62.62), ("Ben", 63.06, 63.62), ("o", 63.62, 63.74), ("hizmeti", 63.74, 64.12),
    ("alamadığım", 64.12, 64.50), ("için", 64.50, 64.66), ("geri", 64.66, 64.86), ("hastaneye", 64.86, 65.38), ("döndüm", 65.38, 65.62), ("Girdim", 66.16, 66.72),
    ("abi", 66.72, 66.88), ("içeriye", 66.88, 67.40), ("işte", 67.44, 67.84), ("ateşli", 67.84, 68.22), ("biri", 68.22, 68.38), ("geçiyor", 68.38, 68.82),
    ("Tabii", 68.88, 69.10), ("diyorum", 69.10, 69.30), ("şah", 69.30, 69.58), ("damarından", 69.58, 69.98), ("önemli", 69.98, 70.28), ("Alıyorlar", 71.36, 71.92),
    ("işte", 72.14, 72.40), ("çocuk", 72.40, 72.76), ("geldi", 72.76, 73.04), ("neyse", 73.12, 73.38), ("geleceğimiz", 73.38, 74.02), ("geçsin", 74.02, 74.40),
    ("falan", 74.40, 74.56), ("Ama", 74.72, 75.20), ("en", 75.20, 75.36), ("son", 75.36, 75.56), ("kolu", 75.56, 75.92), ("burkulmuş", 75.92, 76.30),
    ("bir", 76.30, 76.46), ("adamı", 76.46, 76.82), ("aldılar", 76.82, 77.10), ("Onu", 77.66, 78.22), ("alınca", 78.22, 78.54), ("benim", 78.54, 78.72),
    ("ayak", 78.72, 79.04), ("kaçtı", 79.04, 79.38), ("Ben", 79.52, 79.98), ("size", 79.98, 80.24), ("burada", 80.24, 80.52), ("şah", 80.52, 80.80),
    ("damanın", 80.80, 81.16), ("patlamış", 81.16, 81.66), ("diyorum", 81.66, 81.86), ("dedim", 81.86, 82.16), ("Siz", 82.26, 82.44), ("dedim", 82.44, 82.76),
    ("kolu", 82.76, 83.16), ("burkulan", 83.16, 83.46), ("adamı", 83.46, 83.88), ("öne", 83.88, 83.98), ("alıyorsunuz", 83.98, 84.52), ("falan", 84.52, 84.64),
    ("Doktor", 84.98, 85.54), ("çıktı", 85.54, 85.78), ("o", 85.78, 85.92), ("ara", 85.92, 86.06), ("ya", 86.16, 86.38), ("gel", 86.38, 86.72),
    ("dedi", 86.72, 86.90), ("yaver", 86.90, 87.22), ("gel", 87.22, 87.40), ("dedi", 87.40, 87.62), ("Gittim", 87.72, 88.04), ("abi", 88.04, 88.16),
    ("yanına", 88.16, 88.56), ("Oturttu", 88.92, 89.56), ("beni", 89.56, 89.74), ("Yaver", 90.02, 90.58), ("dedi", 90.58, 90.76), ("ben", 90.76, 90.92),
    ("senin", 90.92, 91.16), ("filmini", 91.16, 91.54), ("yeniden", 91.54, 91.82), ("inceledim", 91.82, 92.38), ("Senin", 92.58, 93.14), ("dedi", 93.14, 93.32),
    ("damarında", 93.32, 93.72), ("hafif", 93.72, 93.92), ("bir", 93.92, 94.06), ("çatlak", 94.06, 94.42), ("var", 94.42, 94.58), ("Ben", 95.36, 95.92),
    ("sana", 95.92, 96.16), ("dedi", 96.16, 96.36), ("bir", 96.36, 96.50), ("serum", 96.50, 96.78), ("vereceğim", 96.78, 97.20), ("O", 97.28, 97.56),
    ("orayı", 97.56, 97.86), ("kıhtılaştıracak", 97.86, 98.80), ("Kendini", 99.16, 99.72), ("iyi", 99.72, 99.82), ("hissettiğinde", 99.82, 100.28), ("gidebilirsin", 100.28, 100.84),
    ("dedi", 100.84, 101.08), ("Beni", 101.26, 101.82), ("çocuk", 101.82, 102.04), ("kandırdı", 102.04, 102.54), ("gibi", 102.54, 102.66), ("kandırdı", 102.66, 103.20),
    ("Ama", 104.50, 105.06), ("ben", 105.06, 105.32), ("okeyim", 105.32, 105.74), ("serum", 105.74, 105.96), ("yiyeceğim", 105.96, 106.36), ("çünkü", 106.36, 106.54),
    ("Bana", 107.14, 107.70), ("serum", 107.70, 108.06), ("verdiler", 108.06, 108.48), ("diazem", 108.60, 109.16), ("diye", 109.16, 109.38), ("bir", 109.38, 109.56),
    ("ilaç", 109.56, 109.92), ("Böyle", 110.56, 111.12), ("bir", 111.12, 111.40), ("kafa", 111.40, 111.72), ("yok", 111.72, 111.90), ("Abi", 113.50, 114.06),
    ("serumun", 114.06, 114.56), ("bir", 114.56, 114.66), ("dakikası", 114.66, 115.10), ("oldu", 115.10, 115.36), ("Arkadaşa", 115.50, 115.98), ("dedim", 115.98, 116.14),
    ("telefonu", 116.14, 116.72), ("ver", 116.72, 116.82), ("Aradım", 117.26, 117.82), ("torbacayı", 117.82, 118.38), ("Dedim", 120.00, 120.52), ("senin", 120.52, 120.66),
    ("vereceğin", 120.66, 121.20), ("malı", 121.20, 121.40), ("amına", 121.40, 121.92), ("koyarım", 121.92, 122.32), ("Devlette", 123.42, 123.94), ("neler", 123.94, 124.34),
    ("var", 124.34, 124.58), ("Serumun", 129.82, 130.34), ("yarısı", 130.34, 130.70), ("oldu", 130.70, 130.88), ("kapattım", 130.88, 131.54), ("Hemşireye", 131.58, 132.08),
    ("dedim", 132.08, 132.18), ("doktoru", 132.18, 132.64), ("çağırın", 132.64, 132.96), ("Yok", 133.08, 133.22), ("dedi", 133.22, 133.40), ("bizi", 133.40, 133.54),
    ("yardımcı", 133.54, 133.90), ("yok", 133.90, 134.02), ("dedim", 134.02, 134.28), ("doktoru", 134.28, 134.76), ("çağırın", 134.76, 135.00), ("Doktor", 136.16, 136.68),
    ("geldi", 136.68, 136.92), ("Hocam", 137.38, 137.90), ("dedim", 137.90, 138.12), ("Sen", 138.34, 138.86), ("bana", 138.86, 139.18), ("ne", 139.18, 139.36),
    ("verdin", 139.36, 139.60), ("sen", 139.60, 139.80), ("senden", 139.80, 140.18), ("Allah", 140.18, 140.36), ("razı", 140.36, 140.64), ("olsun", 140.64, 140.84),
    ("Benim", 141.94, 142.46), ("dedim", 142.46, 142.66), ("kanamam", 142.66, 143.16), ("durdu", 143.16, 143.68), ("Ama", 144.28, 144.80), ("senden", 144.80, 145.30),
    ("bir", 145.30, 145.44), ("ricam", 145.44, 145.72), ("var", 145.72, 145.90), ("dedim", 145.90, 146.12), ("Kalanını", 146.26, 146.76), ("paket", 146.76, 147.18),
    ("yapın", 147.18, 147.44), ("sarın", 147.44, 147.76), ("dedim", 147.76, 147.94), ("ben", 147.94, 148.14), ("evde", 148.14, 148.34), ("Aferin", 148.92, 149.12),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 3.72, "Yine evdeyim, sabaha kadar [dizi film] izliyorum. Öğrencilik yılları."),
    (3.78, 6.3, "Sigarayı söndürdüm, boynumu böyle yaptım: [kütledi.]"),
    (6.3, 8.88, "Öyle yaptım: [kütlemedi.]"),
    (9.62, 12.62, "[Körüklü pipeti] çekersin de \"tırıt\" diye ses gelir ya…"),
    (12.92, 14.72, "[Öyle bir ses geldi] ve ben böyle oldum."),
    (14.88, 17.2, "\"Şu an [şah damarını patlattın,]"),
    (17.2, 19.54, "kan içeri akıyor, [ölüyorsun!]\""),
    (19.72, 22.74, "Yakında bir [özel hastane] vardı, koştum girdim."),
    (22.8, 25.84, "Doktora bağırıyorum: \"[Şah damarım patladı, ölüyorum!]\""),
    (26.22, 28.92, "[Kafamın filmini] çektiler, kan alıyorlar."),
    (28.92, 31.58, "Zaten buradan akıyor, [bir de buradan alıyorlar!]"),
    (32.22, 35.26, "Büyük ihtimalle [uyuşturucu var mı] diye baktılar."),
    (37.02, 39.86, "Neyse, [sonuçlar geldi,] doktor yanıma geldi."),
    (39.98, 42.98, "\"Yaver Bey, sonuçlarına baktım, [herhangi bir sıkıntın yok.]"),
    (43.36, 46.66, "Kendini kötü hissedersen yine gel. [Evine gidebilirsin.\"]"),
    (46.8, 50.86, "Karşıda park var. [Şah damarım patlamış,] sigara içiyorum."),
    (52.96, 57.2, "Acaba [damarı çatlattım] da bunlar fark edemedi mi?"),
    (58.92, 62.64, "Panik atağın en önemli özelliği: [serum yemeden çıkmayacaksın!]"),
    (63.06, 65.64, "O hizmeti alamadığım için [geri hastaneye döndüm.]"),
    (66.16, 70.3, "İçeri girdim, [ateşli biri] geçiyor. Tabii, şah damarından önemli."),
    (71.36, 74.58, "Alıyorlar, [çocuk geldi,] neyse geçsin."),
    (74.72, 77.12, "Ama en son [kolu burkulmuş] bir adamı aldılar."),
    (77.66, 79.4, "Onu alınca [benim ayar kaçtı.]"),
    (79.52, 82.18, "\"Ben size burada [şah damarım patlamış] diyorum!"),
    (82.26, 84.66, "Siz [kolu burkulan adamı] öne alıyorsunuz!\""),
    (84.98, 87.64, "Doktor çıktı: \"[Gel Yaver, gel.]\""),
    (87.72, 89.76, "Gittim yanına, [oturttu beni.]"),
    (90.02, 92.4, "\"Yaver, [filmini yeniden] inceledim."),
    (92.58, 94.6, "Damarında [hafif bir çatlak] var."),
    (95.36, 98.82, "Sana bir [serum] vereceğim, orayı pıhtılaştıracak."),
    (99.16, 101.1, "[Kendini iyi hissettiğinde] gidebilirsin.\""),
    (101.26, 103.22, "Beni [çocuk kandırır gibi] kandırdı."),
    (104.5, 106.56, "Ama ben okeyim, [serum yiyeceğim] çünkü!"),
    (107.14, 109.94, "Serum verdiler: [diazem] diye bir ilaç."),
    (110.56, 111.92, "[Böyle bir kafa yok!]"),
    (113.5, 116.84, "Serumun bir dakikası oldu. Arkadaşa: \"[Telefonu ver.]\""),
    (117.26, 118.4, "[Aradım torbacıyı.]"),
    (120.0, 122.34, "\"Senin vereceğin malı ***!"),
    (123.42, 124.6, "[Devlette neler var!]\""),
    (129.82, 132.98, "Serumun yarısı oldu, [kapattım.] Hemşireye: \"Doktoru çağırın.\""),
    (133.08, 135.02, "\"[Yok,]\" dedi. \"Doktoru [çağırın!]\""),
    (136.16, 138.14, "Doktor geldi. \"[Hocam!]\""),
    (138.34, 140.86, "\"Sen bana ne verdin? [Allah razı olsun!]"),
    (141.94, 143.7, "[Kanamam durdu.]"),
    (144.28, 146.14, "Ama senden [bir ricam var:]"),
    (146.26, 148.4, "[Kalanını paket yapın,] ben evde…\""),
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
BIPLER = [(121.4, 122.32)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [3.75, 9.55, 14.85, 19.7, 22.78, 26.2, 32.1, 37.0, 46.75, 52.9, 58.9, 63.0, 66.1, 71.3, 77.6, 84.95, 89.9, 95.3, 101.2, 107.0, 113.4, 119.9, 129.8, 136.1, 144.2]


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
for t0 in (0.15, 5.6, 11.0, 17.0, 24.0, 30.0, 33.5, 40.5, 54.0, 60.0, 69.0, 75.5, 93.0, 97.0, 108.5, 121.0, 133.2, 140.0, 147.0):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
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
