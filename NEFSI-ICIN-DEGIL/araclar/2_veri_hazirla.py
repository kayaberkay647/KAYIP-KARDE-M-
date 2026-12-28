#!/usr/bin/env python3
"""HZ. ALİ TAM YENMİŞKEN NEDEN GERİ ÇEKİLDİ? — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hendek'te meydan okuyan Amr bin Abduved'in karşısına Hz. Ali'nin çıkışını anlatır. Hz. Ali onu yere serdiği anda yüzüne tükürülünce geri çekilir; çünkü o an vursaydı nefsi için vurmuş olacaktı. Öfkesi dinince yeniden, yalnız Allah için döner. Peygamber Efendimiz hiçbir şekilde çizilmedi, yalnız çadırdan taşan nurla anlatıldı; Hz. Ali ve sahabe yalnız arkadan görünür. Anlatıcı görünmez; bütün kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 113.5           # kaynak 118.2 sn; son söz 113'te biter, sondaki kapanış görüntüsü kullanılmadı
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 115.2     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.1, 'derin', 0.3), (0.3, 'ruzgar', 2.0, 0.2), (3.0, 'vuus', 0.16), (13.2, 'yuksel', 0.26), (15.1, 'billur', 0.3), (16.8, 'billur', 0.24), (22.7, 'derin', 0.26), (28.1, 'yuksel', 0.24), (32.2, 'billur', 0.3), (34.1, 'yuksel', 0.26), (36.8, 'billur', 0.26), (40.0, 'billur', 0.24), (41.9, 'billur', 0.24), (43.6, 'billur', 0.24), (45.0, 'yuksel', 0.22), (55.6, 'cik', 0.16), (57.2, 'cik', 0.16), (60.2, 'billur', 0.22), (70.2, 'derin', 0.28), (75.1, 'vuus', 0.26), (79.2, 'ruzgar', 3.4, 0.32), (80.2, 'cik', 0.18), (81.1, 'cik', 0.16), (83.0, 'ruzgar', 2.6, 0.2), (87.6, 'yuksel', 0.3), (91.8, 'billur', 0.28), (102.9, 'derin', 0.3), (106.4, 'ruzgar', 2.4, 0.18), (107.2, 'billur', 0.26), (110.0, 'billur', 0.28), (111.8, 'yuksel', 0.24), (113.7, 'billur', 0.26)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Müşriklerin", 0.00, 0.80), ("en", 0.80, 1.14), ("azgın", 1.14, 1.82), ("savaşçısı", 1.82, 2.48), ("Amr", 2.48, 3.36), ("bin", 3.36, 3.52),
    ("Abduved,", 3.52, 4.14), ("Resûlullah'ın", 4.24, 4.80), ("sahabelerine", 4.80, 5.40), ("meydan", 5.40, 5.72), ("okuyor.", 5.72, 5.98), ("“Benim", 6.14, 6.34),
    ("kılıcımla", 6.34, 7.18), ("cennete", 7.18, 7.72), ("gitmek", 7.72, 8.16), ("isteyen", 8.16, 8.62), ("ayağa", 8.62, 9.22), ("kalksın”", 9.22, 9.64),
    ("diyor.", 9.64, 9.80), ("Sahabe", 10.08, 10.52), ("onu", 10.52, 10.66), ("tanıyor", 10.66, 11.02), ("ya,", 11.02, 11.18), ("kimse", 11.22, 11.40),
    ("kalkmıyor.", 11.40, 11.88), ("Ama", 12.02, 12.46), ("ayağa", 12.46, 12.92), ("bir", 12.92, 13.02), ("kişi", 13.02, 13.22), ("kalkıyor.", 13.22, 13.66),
    ("Kim?", 13.68, 13.84), ("Hazreti", 15.08, 15.52), ("Ali.", 15.52, 15.68), ("Resûlullah", 16.78, 17.22), ("onu", 17.22, 17.34), ("oturtuyor.", 17.34, 17.74),
    ("“Otur", 17.88, 18.14), ("ey", 18.14, 18.28), ("Ali,", 18.28, 18.48), ("bu", 18.58, 18.72), ("Amr", 18.72, 19.08), ("bin", 19.08, 19.20),
    ("Abduved'dir.", 19.20, 19.92), ("Bin", 19.92, 20.06), ("kişiye", 20.06, 20.42), ("bedeldir,", 20.42, 20.86), ("otur", 20.90, 21.14), ("ey", 21.14, 21.28),
    ("Ali”", 21.28, 21.44), ("diyor.", 21.44, 21.64), ("Hazreti", 21.76, 22.06), ("Ali", 22.06, 22.18), ("oturuyor.", 22.18, 22.54), ("Amr", 22.58, 22.84),
    ("bin", 22.84, 22.96), ("Abduved", 22.96, 23.30), ("yine", 23.30, 23.46), ("meydan", 23.46, 23.80), ("okuyor.", 23.80, 24.00), ("“Benim", 24.18, 24.62),
    ("kılıcımla", 24.62, 25.20), ("cennete", 25.20, 25.58), ("gitmek", 25.58, 25.88), ("isteyen", 25.88, 26.20), ("yok", 26.20, 26.36), ("mu?”", 26.36, 26.50),
    ("diyor.", 26.50, 26.66), ("Yine", 26.92, 27.36), ("kim", 27.36, 27.56), ("kalkıyor?", 27.56, 28.04), ("Yine", 28.10, 28.32), ("Hazreti", 28.32, 28.70),
    ("Ali", 28.70, 28.90), ("kalkıyor.", 28.90, 29.08), ("Resûlullah", 29.08, 29.78), ("yine", 29.78, 29.94), ("oturtuyor.", 29.94, 30.42), ("Üçüncü", 30.52, 30.84),
    ("defa", 30.84, 31.22), ("Hazreti", 31.22, 31.56), ("Ali", 31.56, 31.68), ("kalkınca", 31.68, 32.18), ("Resûlullah", 32.18, 32.84), ("da", 32.84, 32.98),
    ("kalkıyor.", 32.98, 33.40), ("Zırhını", 33.58, 34.08), ("çıkartıyor,", 34.08, 34.68), ("Hazreti", 34.76, 35.22), ("Ali'ye", 35.22, 35.54), ("giydiriyor.", 35.54, 35.94),
    ("Ve", 36.16, 36.66), ("ellerini", 36.66, 37.24), ("açıp", 37.24, 37.54), ("nasıl", 37.54, 37.72), ("dua", 37.72, 38.00), ("ediyor", 38.00, 38.24),
    ("biliyor", 38.24, 38.42), ("musunuz?", 38.42, 38.82), ("“Allah'ım,", 38.92, 39.38), ("Bedir'de", 39.38, 40.04), ("Ubeyde'yi", 40.04, 40.54), ("verdim.", 40.54, 40.92),
    ("Uhud'da", 40.96, 41.42), ("amcam", 41.42, 41.84), ("Hamza'yı", 41.84, 42.46), ("verdim.", 42.46, 42.80), ("Uhud'da", 43.08, 43.58), ("Mus'ab'ımı", 43.58, 44.14),
    ("verdim.", 44.14, 44.58), ("Allah'ım,", 44.68, 45.48), ("Ali'mi", 45.48, 45.77), ("bana", 45.77, 46.06), ("bağışla.", 46.06, 46.52), ("Allah'ım,", 46.70, 47.56),
    ("Ali'mi", 47.56, 47.85), ("bana", 47.85, 48.14), ("bağışla.", 48.14, 48.56), ("Ne", 48.70, 49.00), ("olur", 49.00, 49.20), ("Allah'ım,", 49.20, 49.72),
    ("Ali'mi", 49.72, 50.00), ("koru”", 50.00, 50.28), ("diyor.", 50.28, 50.46), ("Ve", 50.62, 50.82), ("zırhını", 50.82, 51.22), ("giydirip", 51.22, 51.74),
    ("Hazreti", 51.74, 52.26), ("Ali'yi", 52.26, 52.62), ("Amr", 52.62, 52.94), ("bin", 52.94, 53.10), ("Abduved'in", 53.10, 53.78), ("karşısına", 53.78, 54.28),
    ("gönderiyor.", 54.28, 54.74), ("Amr", 54.84, 55.12), ("bin", 55.12, 55.24), ("Abduved'in", 55.24, 55.68), ("üzerinde", 55.68, 56.16), ("zırh", 56.16, 56.48),
    ("var.", 56.48, 56.62), ("Hazreti", 56.70, 57.02), ("Ali'nin", 57.02, 57.20), ("üzerinde", 57.20, 57.46), ("zırh", 57.46, 57.72), ("var.", 57.72, 57.88),
    ("Amr", 57.88, 58.26), ("bin", 58.26, 58.38), ("Abduved", 58.38, 58.78), ("soruyor:", 58.78, 59.18), ("“Sen", 59.20, 59.30), ("kimsin?”", 59.30, 59.84),
    ("diyor.", 59.84, 60.00), ("“Ben", 60.16, 60.58), ("Ali", 60.58, 61.10), ("bin", 61.10, 61.38), ("Ebî", 61.38, 61.66), ("Tâlib'im”", 61.66, 62.28),
    ("diyor.", 62.28, 62.46), ("Amr", 62.56, 62.84), ("bin", 62.84, 62.96), ("Abduved:", 62.96, 63.32), ("“Sen", 63.32, 63.48), ("daha", 63.48, 63.74),
    ("çocuksun,", 63.74, 64.30), ("git,", 64.30, 64.40), ("seni", 64.40, 64.62), ("bağışlıyorum”", 64.62, 65.22), ("diyor.", 65.22, 65.38), ("Hazreti", 65.52, 65.86),
    ("Ali", 65.86, 65.98), ("ne", 65.98, 66.12), ("diyor", 66.12, 66.26), ("biliyor", 66.26, 66.40), ("musunuz?", 66.40, 66.74), ("“Ama", 66.78, 67.00),
    ("ben", 67.00, 67.28), ("senin", 67.28, 67.62), ("kelleni", 67.62, 68.12), ("alacağım”", 68.12, 68.48), ("diyor.", 68.48, 68.68), ("“Seni", 68.82, 69.04),
    ("cehenneme", 69.04, 69.60), ("göndereceğim”", 69.60, 70.14), ("deyince", 70.14, 70.42), ("Amr", 70.42, 70.84), ("bin", 70.84, 70.92), ("Abduved", 70.92, 71.46),
    ("kızıyor.", 71.46, 71.84), ("Hazreti", 71.96, 72.42), ("Ali'nin", 72.42, 72.78), ("gözünü", 72.78, 73.10), ("korkutmak", 73.10, 73.64), ("için", 73.64, 73.84),
    ("atının", 73.84, 74.30), ("dört", 74.30, 74.70), ("ayağını", 74.70, 75.04), ("da", 75.04, 75.16), ("kılıçla", 75.16, 75.50), ("kesiyor.", 75.50, 75.86),
    ("Hazreti", 76.08, 76.62), ("Ali,", 76.62, 76.86), ("Amr", 76.86, 77.22), ("bin", 77.22, 77.42), ("Abduved", 77.42, 78.04), ("ile", 78.04, 78.18),
    ("birbirlerine", 78.18, 78.78), ("girecekler.", 78.78, 79.32), ("5", 79.44, 79.60), ("dakika,", 79.60, 79.98), ("10", 79.98, 80.28), ("dakika,", 80.28, 80.66),
    ("toz", 80.66, 81.04), ("duman", 81.04, 81.22), ("birbirine", 81.22, 81.66), ("girdiler.", 81.66, 81.98), ("Bir", 82.14, 82.46), ("ara", 82.46, 82.68),
    ("Hazreti", 82.68, 83.12), ("Ali", 83.12, 83.26), ("o", 83.26, 83.40), ("toz", 83.40, 83.62), ("dumanın", 83.62, 83.78), ("içinden", 83.78, 84.04),
    ("çıkıyor.", 84.04, 84.48), ("2-3", 84.56, 84.98), ("dakika", 84.98, 85.24), ("nefes", 85.24, 85.60), ("alıyor,", 85.60, 85.90), ("sonra", 85.90, 86.18),
    ("giriyor.", 86.18, 86.72), ("2-3", 86.76, 87.12), ("dakika", 87.12, 87.38), ("sonra", 87.38, 87.68), ("tekbir", 87.68, 88.12), ("sesi.", 88.12, 88.32),
    ("Amr", 88.54, 88.94), ("bin", 88.94, 89.04), ("Abduved'in", 89.04, 89.60), ("kellesi", 89.60, 90.18), ("bir", 90.18, 90.24), ("tarafa,", 90.24, 90.60),
    ("vücudu", 90.70, 91.08), ("bir", 91.08, 91.22), ("tarafa.", 91.22, 91.60), ("3000", 91.66, 92.10), ("sahabe", 92.10, 92.56), ("“Allahu", 92.56, 93.08),
    ("ekber!”", 93.08, 93.86), ("diyor.", 93.86, 94.10), ("Sonradan", 94.30, 94.82), ("Hazreti", 94.82, 95.08), ("Ali'ye", 95.08, 95.32), ("soruyorlar:", 95.32, 95.72),
    ("“Sen", 95.78, 95.98), ("o", 95.98, 96.20), ("hengâmenin", 96.20, 97.00), ("arasında", 97.00, 97.24), ("bir", 97.24, 97.42), ("ara", 97.42, 97.56),
    ("çıktın,", 97.56, 98.06), ("sonra", 98.06, 98.32), ("tekrar", 98.32, 98.64), ("girdin,", 98.64, 99.16), ("ne", 99.16, 99.24), ("oldu?”", 99.24, 99.48),
    ("diye.", 99.48, 99.70), ("Ne", 99.80, 100.00), ("diyor", 100.00, 100.20), ("biliyor", 100.20, 100.32), ("musunuz?", 100.32, 100.72), ("“Ben", 100.86, 101.06),
    ("tam", 101.06, 101.34), ("Amr", 101.34, 101.78), ("bin", 101.78, 101.88), ("Abduved'i", 101.88, 102.38), ("yatırdım,", 102.38, 102.86), ("suratıma", 102.86, 103.38),
    ("tükürdü!", 103.38, 103.88), ("Eğer", 103.92, 104.18), ("öldürseydim", 104.18, 105.06), ("nefsim", 105.06, 105.44), ("için", 105.44, 105.56), ("öldürecektim.", 105.56, 106.24),
    ("Dışarı", 106.34, 106.68), ("çıktım,", 106.68, 107.16), ("Allah'a", 107.16, 107.64), ("şahitlik", 107.64, 108.04), ("ettim,", 108.04, 108.40), ("Kelime-i", 108.42, 108.88),
    ("Şehadet", 108.88, 109.20), ("ettim,", 109.20, 109.46), ("geldim.", 109.46, 109.88), ("Allah", 109.94, 110.38), ("ve", 110.38, 110.58), ("Resûlü", 110.58, 110.96),
    ("için", 110.96, 111.08), ("öldürdüm.”", 111.08, 111.50), ("Hazreti", 111.66, 112.10), ("Ali", 112.10, 112.24), ("böyle", 112.24, 112.44), ("işte...", 112.44, 112.70),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.44, "Müşriklerin [en azgın] savaşçısı"),
    (2.46, 6.1, "[Amr bin Abduved,] Resûlullah'ın sahabelerine meydan okuyor."),
    (6.12, 8.6, "“Benim kılıcımla [cennete gitmek] isteyen"),
    (8.61, 10.04, "[ayağa kalksın”] diyor."),
    (10.06, 11.98, "Sahabe [onu tanıyor] ya, kimse kalkmıyor."),
    (12.0, 14.4, "Ama [ayağa bir kişi] kalkıyor. Kim?"),
    (15.0, 16.3, "[Hazreti Ali.]"),
    (16.74, 17.86, "Resûlullah onu [oturtuyor.]"),
    (17.87, 19.88, "“Otur ey Ali, bu [Amr bin Abduved'dir.]"),
    (19.9, 21.72, "[Bin kişiye] bedeldir, otur ey Ali” diyor."),
    (21.74, 22.55, "Hazreti Ali [oturuyor.]"),
    (22.56, 24.16, "Amr bin Abduved [yine] meydan okuyor."),
    (24.17, 26.9, "“Benim kılıcımla cennete gitmek [isteyen yok mu?”] diyor."),
    (26.91, 29.06, "Yine kim kalkıyor? [Yine Hazreti Ali] kalkıyor."),
    (29.07, 30.5, "Resûlullah [yine] oturtuyor."),
    (30.51, 33.5, "[Üçüncü defa] Hazreti Ali kalkınca Resûlullah da kalkıyor."),
    (33.55, 36.1, "[Zırhını] çıkartıyor, Hazreti Ali'ye giydiriyor."),
    (36.12, 38.86, "Ve ellerini açıp [nasıl dua ediyor] biliyor musunuz?"),
    (38.9, 40.9, "“Allah'ım, Bedir'de [Ubeyde'yi] verdim."),
    (40.92, 42.98, "Uhud'da [amcam Hamza'yı] verdim."),
    (43.0, 44.6, "Uhud'da [Mus'ab'ımı] verdim."),
    (44.64, 46.66, "Allah'ım, [Ali'mi bana bağışla.]"),
    (46.67, 48.66, "Allah'ım, [Ali'mi bana bağışla.]"),
    (48.68, 50.56, "Ne olur Allah'ım, [Ali'mi koru”] diyor."),
    (50.6, 54.8, "Ve zırhını giydirip Hazreti Ali'yi Amr bin Abduved'in [karşısına] gönderiyor."),
    (54.81, 56.66, "Amr bin Abduved'in [üzerinde zırh] var."),
    (56.68, 57.86, "Hazreti Ali'nin [üzerinde zırh] var."),
    (57.87, 60.1, "Amr bin Abduved soruyor: [“Sen kimsin?”] diyor."),
    (60.12, 62.5, "“Ben [Ali bin Ebî Tâlib'im”] diyor."),
    (62.54, 65.5, "Amr bin Abduved: “Sen daha çocuksun, git, [seni bağışlıyorum”] diyor."),
    (65.51, 66.76, "Hazreti Ali [ne diyor] biliyor musunuz?"),
    (66.77, 68.8, "“Ama ben senin [kelleni alacağım”] diyor."),
    (68.81, 71.94, "“Seni cehenneme göndereceğim” deyince [Amr bin Abduved kızıyor.]"),
    (71.95, 76.04, "Hazreti Ali'nin [gözünü korkutmak] için atının dört ayağını da kılıçla kesiyor."),
    (76.06, 79.4, "Hazreti Ali, Amr bin Abduved ile [birbirlerine] girecekler."),
    (79.42, 82.1, "5 dakika, 10 dakika, [toz duman] birbirine girdiler."),
    (82.12, 84.5, "Bir ara Hazreti Ali [o toz dumanın içinden] çıkıyor."),
    (84.52, 86.7, "2-3 dakika [nefes alıyor,] sonra giriyor."),
    (86.72, 88.5, "2-3 dakika sonra [tekbir sesi.]"),
    (88.52, 91.6, "[Amr bin Abduved'in] kellesi bir tarafa, vücudu bir tarafa."),
    (91.62, 94.26, "3000 sahabe [“Allahu ekber!”] diyor."),
    (94.28, 95.74, "Sonradan [Hazreti Ali'ye] soruyorlar:"),
    (95.76, 98.04, "“Sen o hengâmenin arasında [bir ara çıktın,]"),
    (98.05, 99.76, "sonra tekrar girdin, [ne oldu?”] diye."),
    (99.78, 100.84, "[Ne diyor] biliyor musunuz?"),
    (100.85, 102.84, "“Ben tam [Amr bin Abduved'i yatırdım,]"),
    (102.85, 103.9, "[suratıma tükürdü!]"),
    (103.91, 106.3, "Eğer öldürseydim [nefsim için] öldürecektim."),
    (106.32, 109.9, "[Dışarı çıktım,] Allah'a şahitlik ettim, Kelime-i Şehadet ettim, geldim."),
    (109.92, 111.62, "[Allah ve Resûlü için] öldürdüm.”"),
    (111.64, 113.2, "Hazreti Ali [böyle işte...]"),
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
