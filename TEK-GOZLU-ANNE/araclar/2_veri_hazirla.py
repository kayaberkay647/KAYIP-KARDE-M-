#!/usr/bin/env python3
"""TEK GÖZLÜ ANNE — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Tek gözlü annesinden utanan bir çocuk büyür, uzaklara gider ve annesini kapısından kovar. Annesinin ardından bıraktığı mektup, o gözün hikâyesini anlatır. Günümüzde geçer; hikâye bütünüyle açık havada anlatılır. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 88.36           # kaynak 89.7 sn; mektup 88.35'te biter, sonrası ikinci bir kişinin sözü olduğu için alınmadı
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 89.8     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'vuus', 0.5), (0.2, 'ruzgar', 3.0, 0.4), (1.3, 'vuus', 0.4), (3.0, 'billur', 0.3), (3.9, 'vuus', 0.4), (5.2, 'vuus', 0.6), (5.8, 'ruzgar', 2.4, 0.3), (7.0, 'cik', 0.4), (8.5, 'vuus', 0.5), (11.6, 'tik', 0.3), (12.8, 'vuus', 0.5), (13.0, 'billur', 0.35), (14.8, 'vuus', 0.4), (15.8, 'titre', 0.35), (17.2, 'vuus', 0.35), (18.2, 'damla', 0.5), (18.9, 'sayfa', 0.7), (21.9, 'derin', 0.6), (22.3, 'in', 0.6), (22.8, 'vuus', 0.6), (23.0, 'ruzgar', 1.4, 0.6), (23.9, 'vuus', 0.5), (24.6, 'cik', 0.5), (24.8, 'billur', 0.5), (25.3, 'vuus', 0.5), (26.4, 'cik', 0.35), (27.2, 'cik', 0.3), (27.4, 'vuus', 0.4), (27.9, 'kapi', 0.7), (28.9, 'vuus', 0.35), (30.1, 'derin', 0.35), (30.8, 'vuus', 0.35), (32.6, 'derin', 0.3), (34.4, 'vuus', 0.5), (35.6, 'derin', 0.5), (36.0, 'vuus', 0.4), (38.6, 'derin', 0.6), (39.3, 'vuus', 0.35), (41.6, 'damla', 0.5), (42.1, 'damla', 0.6), (42.4, 'ruzgar', 1.8, 0.6), (43.7, 'vuus', 0.6), (44.0, 'yuksel', 0.4), (45.1, 'sayfa', 0.6), (46.4, 'sayfa', 0.7), (48.4, 'vuus', 0.5), (50.9, 'derin', 0.6), (52.0, 'ruzgar', 2.4, 0.4), (55.0, 'vuus', 0.4), (55.9, 'sayfa', 0.4), (57.4, 'vuus', 0.6), (59.2, 'sayfa', 0.6), (61.3, 'vuus', 0.5), (61.7, 'billur', 0.6), (64.0, 'vuus', 0.5), (67.4, 'damla', 0.5), (68.1, 'vuus', 0.4), (68.6, 'ruzgar', 3.0, 0.35), (72.3, 'yuksel', 0.4), (72.9, 'billur', 0.6), (73.8, 'vuus', 0.4), (75.55, 'derin', 0.9), (76.2, 'vuus', 0.3), (77.5, 'vuus', 0.35), (79.3, 'kalp', 0.6), (80.3, 'kalp', 0.6), (80.8, 'yuksel', 0.7), (81.4, 'billur', 0.8), (82.2, 'vuus', 0.5), (82.8, 'kalp', 0.5), (83.8, 'vuus', 0.5), (84.2, 'billur', 0.5), (86.3, 'vuus', 0.4), (87.0, 'billur', 0.5)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Çocuğun", 0.00, 0.20), ("bir", 0.20, 0.28), ("tanesi", 0.28, 0.58), ("annesini", 0.58, 0.94), ("sevmiyormuş.", 0.94, 1.38), ("Annesini", 1.54, 1.94),
    ("sevmemesinin", 1.94, 2.50), ("nedeni:", 2.50, 2.88), ("Tek", 2.88, 3.04), ("gözü", 3.04, 3.30), ("varmış", 3.30, 3.56), ("annesinin.", 3.56, 4.02),
    ("Tek", 4.02, 4.18), ("gözlü", 4.18, 4.52), ("diye", 4.52, 4.62), ("annesini", 4.62, 4.96), ("sevmiyormuş.", 4.96, 5.38), ("Kadın", 5.48, 5.76),
    ("da", 5.76, 5.86), ("oğlunun", 5.86, 6.64), ("okulunun", 6.64, 7.12), ("kantininde", 7.12, 7.76), ("çalışmaya", 7.76, 8.26), ("başlamış.", 8.26, 8.66),
    ("Çalışmak", 8.70, 9.26), ("zorunda.", 9.26, 9.60), ("Ama", 9.60, 9.86), ("tembih", 9.86, 10.22), ("etmiş", 10.22, 10.44), ("annesine:", 10.44, 10.86),
    ("“Bak”", 10.98, 11.16), ("diyor,", 11.16, 11.30), ("“sakın", 11.30, 11.66), ("annem", 11.66, 12.04), ("olduğunu", 12.04, 12.14), ("söyleme!”", 12.14, 12.70),
    ("diyor.", 12.70, 12.82), ("Akşamleyin", 13.06, 13.62), ("tabii,", 13.62, 13.84), ("okulda", 13.84, 14.56), ("seslenmiş.", 14.56, 15.08), ("Akşam", 15.08, 15.36),
    ("eve", 15.36, 15.48), ("gitmiş,", 15.48, 15.82), ("annesine", 15.84, 16.24), ("ağzına", 16.24, 16.52), ("ne", 16.52, 16.68), ("geliyorsa", 16.68, 16.98),
    ("söylemiş.", 16.98, 17.40), ("Tabii,", 17.48, 17.60), ("özür", 17.60, 17.86), ("dilemiş", 17.86, 18.14), ("oğlundan,", 18.14, 18.52), ("bir", 18.52, 18.60),
    ("şey", 18.60, 18.70), ("dememiş.", 18.70, 19.10), ("Ertesi", 19.12, 19.40), ("gün", 19.40, 19.52), ("arkadaşlarından", 19.52, 20.12), ("bir", 20.12, 20.26),
    ("tanesi", 20.26, 20.54), ("“Hafize", 20.54, 20.81), ("teyze", 20.81, 21.01), ("senin", 21.01, 21.21), ("annen", 21.21, 21.42), ("mi?”", 21.42, 21.59),
    ("deyince", 21.59, 21.86), ("bu", 21.96, 22.16), ("yerin", 22.16, 22.40), ("dibine", 22.40, 22.62), ("geçmiş.", 22.62, 22.96), ("Annesinden", 23.02, 23.46),
    ("kaçmış,", 23.46, 23.90), ("bir", 23.90, 24.16), ("üniversite", 24.16, 24.56), ("kazanmış.", 24.56, 24.98), ("Orada", 25.04, 25.24), ("okumuş,", 25.24, 25.58),
    ("evlenmiş.", 25.58, 26.08), ("Altı-yedi", 26.08, 26.52), ("yaşına", 26.52, 26.82), ("gelmiş", 26.82, 27.00), ("çocukları.", 27.00, 27.58), ("Bir", 27.64, 27.76),
    ("gün", 27.76, 27.84), ("kapısı", 27.84, 28.12), ("çalmış,", 28.12, 28.46), ("gelen", 28.46, 28.62), ("annesi.", 28.62, 29.10), ("Çocuklar", 29.16, 29.54),
    ("çıkmış", 29.54, 29.82), ("bakmış:", 29.82, 30.12), ("tek", 30.12, 30.28), ("gözlü", 30.28, 30.56), ("bir", 30.56, 30.66), ("kadın.", 30.66, 30.90),
    ("Korkmuşlar", 31.00, 31.38), ("tabii;", 31.38, 31.56), ("tek", 31.56, 31.72), ("gözünün", 31.72, 32.08), ("olduğu", 32.08, 32.22), ("yerde", 32.22, 32.48),
    ("biraz", 32.48, 32.74), ("çukur", 32.74, 33.20), ("var,", 33.20, 33.34), ("biraz", 33.40, 33.58), ("da", 33.58, 33.70), ("çirkin", 33.70, 34.14),
    ("gözüküyor.", 34.14, 34.56), ("Adam", 34.64, 34.84), ("dışarıya", 34.84, 35.20), ("çıkıyor,", 35.20, 35.44), ("bakıyor:", 35.44, 35.72), ("annesi.", 35.72, 36.06),
    ("“Sen", 36.18, 36.32), ("buraya", 36.32, 36.52), ("kadar", 36.52, 36.74), ("gelir,", 36.74, 36.98), ("çocuklarımı", 36.98, 37.54), ("nasıl", 37.54, 37.90),
    ("korkutursun!”", 37.90, 38.56), ("diye", 38.56, 38.64), ("annesini", 38.64, 39.06), ("kovmuş.", 39.06, 39.43), ("“Yanlış", 39.52, 39.76), ("adrese", 39.76, 40.04),
    ("gelmişim”", 40.04, 40.54), ("demiş.", 40.54, 40.66), ("Kurban", 40.66, 40.71), ("olduğum", 40.66, 41.06), ("da", 41.06, 41.50), ("hiç", 41.50, 41.58),
    ("mahcup", 41.58, 41.90), ("etmiyor.", 41.90, 42.22), ("Geri", 42.32, 42.52), ("dönmüş.", 42.52, 42.80), ("Bu", 42.80, 42.92), ("olaydan", 42.92, 43.26),
    ("kısa", 43.26, 43.52), ("bir", 43.52, 43.60), ("süre", 43.60, 43.86), ("sonra", 43.86, 43.98), ("Türkiye’den", 43.98, 44.58), ("mezunlar", 44.58, 45.02),
    ("toplantısı", 45.02, 45.48), ("için", 45.48, 45.60), ("davet", 45.60, 45.92), ("mektubu", 45.92, 46.26), ("almış.", 46.26, 46.54), ("“Şöyle", 46.66, 47.02),
    ("yaşadığım", 47.02, 47.46), ("yerleri", 47.46, 47.80), ("bir", 47.80, 47.88), ("gezeyim”", 47.88, 48.22), ("demiş.", 48.22, 48.40), ("Öyle", 48.60, 49.10),
    ("oraları", 49.10, 49.44), ("gezerken", 49.44, 49.90), ("bir", 49.90, 50.04), ("tanesi", 50.04, 50.32), ("tanımış", 50.32, 50.66), ("onu.", 50.66, 50.78),
    ("“Annen", 50.94, 51.16), ("öldü”", 51.16, 51.46), ("demiş.", 51.46, 51.60), ("Hiç", 51.74, 51.86), ("umurunda", 51.86, 52.18), ("olmamış.", 52.18, 52.58),
    ("“Hayattayken", 53.16, 53.62), ("bir", 53.62, 53.80), ("anlam", 53.80, 53.96), ("ifade", 53.96, 54.28), ("etmiyordu", 54.28, 54.66), ("ki,", 54.66, 54.78),
    ("ölsün.”", 54.78, 55.22), ("“Sana”", 55.26, 55.66), ("demiş", 55.66, 55.88), ("“bir", 55.88, 56.02), ("mektup", 56.02, 56.36), ("bıraktı", 56.36, 56.70),
    ("annen,", 56.70, 56.92), ("okur", 56.92, 57.14), ("musun?”", 57.14, 57.28), ("Annesinin", 57.64, 58.22), ("mektubunu", 58.22, 58.64), ("vermişler,", 58.64, 59.08),
    ("okumaya", 59.08, 59.44), ("başlamış:", 59.44, 59.94), ("“Sevgili", 60.12, 60.70), ("oğlum”", 60.70, 60.90), ("diyor", 60.90, 61.12), ("mektupta.", 61.12, 61.58),
    ("“Sen", 61.58, 62.06), ("benim”", 62.06, 62.34), ("diyor", 62.34, 62.52), ("“hayattaki", 62.52, 63.00), ("en", 63.00, 63.16), ("değerli", 63.16, 63.54),
    ("varlığımsın.", 63.54, 64.14), ("Ömrüm", 64.20, 64.70), ("boyunca", 64.70, 65.04), ("senin", 65.04, 65.26), ("için", 65.26, 65.58), ("de", 65.58, 65.76),
    ("bir", 65.76, 66.08), ("utanç", 66.08, 66.56), ("vesilesi", 66.56, 66.68), ("olarak", 66.62, 66.68), ("kaldığım", 66.68, 67.12), ("için", 67.12, 67.30),
    ("de", 67.30, 67.42), ("çok", 67.42, 67.54), ("özür", 67.54, 67.82), ("diliyorum.", 67.82, 68.20), ("Geleceğini", 68.32, 68.76), ("öğrendim.", 68.76, 69.34),
    ("E,", 69.34, 69.44), ("acaba", 69.44, 69.78), ("kalkar", 69.78, 70.58), ("da", 70.58, 70.66), ("seni", 70.66, 70.86), ("dünya", 70.86, 71.22),
    ("gözüyle", 71.22, 71.62), ("bir", 71.62, 71.78), ("kere", 71.78, 71.96), ("bile", 71.96, 72.10), ("görebilir", 72.10, 72.56), ("miyim", 72.56, 72.82),
    ("diye", 72.82, 72.94), ("Allah’a", 72.94, 73.28), ("dua", 73.28, 73.42), ("ediyordum.", 73.42, 73.94), ("Biliyor", 74.06, 74.30), ("musun,", 74.30, 74.52),
    ("sen", 74.52, 74.82), ("küçükken", 74.82, 75.28), ("bir", 75.28, 75.38), ("kaza", 75.38, 75.62), ("geçirmiştin", 75.62, 76.28), ("ve", 76.28, 76.44),
    ("tek", 76.44, 76.64), ("gözünü", 76.64, 76.94), ("kaybetmiştin.", 76.94, 77.62), ("Bir", 77.74, 78.18), ("anne", 78.18, 78.52), ("olarak", 78.52, 78.82),
    ("tek", 78.82, 79.08), ("gözle", 79.08, 79.42), ("yaşamana", 79.42, 79.84), ("müsaade", 79.84, 80.24), ("edemezdim.", 80.24, 80.84), ("Sana", 80.84, 81.04),
    ("o", 81.04, 81.22), ("gözü", 81.22, 81.50), ("ben", 81.50, 81.62), ("verdim.", 81.62, 82.04), ("Ve", 82.04, 82.16), ("sen", 82.16, 82.36),
    ("her", 82.36, 82.56), ("o", 82.56, 82.70), ("gözle", 82.70, 83.02), ("dünyaya", 83.02, 83.42), ("baktığında…", 83.42, 83.98), ("İşte", 83.98, 84.28),
    ("benim", 84.28, 84.50), ("aslan", 84.50, 84.88), ("oğlum”", 84.88, 85.06), ("diyor.", 85.06, 85.30), ("“Seninle", 85.30, 85.72), ("gurur", 85.72, 86.04),
    ("duyuyordum.", 86.04, 86.46), ("Seni", 86.46, 86.69), ("sonsuza", 86.69, 87.07), ("dek", 87.07, 87.26), ("sevecek", 87.26, 87.63), ("olan", 87.63, 87.87),
    ("annen.”", 87.87, 88.25),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.5, "Çocuğun bir tanesi [annesini] sevmiyormuş."),
    (1.54, 2.86, "Annesini sevmemesinin nedeni:"),
    (2.88, 4.0, "[Tek gözü] varmış annesinin."),
    (4.02, 5.44, "Tek gözlü diye annesini [sevmiyormuş.]"),
    (5.48, 7.1, "Kadın da oğlunun okulunun"),
    (7.12, 8.66, "[kantininde] çalışmaya başlamış."),
    (8.7, 9.58, "Çalışmak zorunda."),
    (9.6, 10.94, "Ama tembih etmiş annesine:"),
    (10.98, 13.02, "“Bak” diyor, “sakın [annem olduğunu] söyleme!” diyor."),
    (13.06, 15.04, "Akşamleyin tabii, okulda [seslenmiş.]"),
    (15.08, 15.82, "Akşam eve gitmiş,"),
    (15.84, 17.44, "annesine [ağzına ne geliyorsa] söylemiş."),
    (17.48, 18.5, "Tabii, [özür dilemiş] oğlundan,"),
    (18.52, 19.08, "bir şey dememiş."),
    (19.12, 20.5, "Ertesi gün arkadaşlarından bir tanesi"),
    (20.54, 21.94, "“[Hafize teyze] senin annen mi?” deyince"),
    (21.96, 23.0, "bu [yerin dibine] geçmiş."),
    (23.02, 23.88, "Annesinden [kaçmış,]"),
    (23.9, 25.0, "bir [üniversite] kazanmış."),
    (25.04, 26.04, "Orada okumuş, evlenmiş."),
    (26.08, 27.6, "[Altı-yedi yaşına] gelmiş çocukları."),
    (27.64, 29.12, "Bir gün kapısı çalmış, gelen [annesi.]"),
    (29.16, 30.96, "Çocuklar çıkmış bakmış: [tek gözlü] bir kadın."),
    (31.0, 33.36, "Korkmuşlar tabii; tek gözünün olduğu yerde biraz çukur var,"),
    (33.4, 34.6, "biraz da çirkin gözüküyor."),
    (34.64, 36.14, "Adam dışarıya çıkıyor, bakıyor: [annesi.]"),
    (36.18, 38.6, "“Sen buraya kadar gelir, [çocuklarımı] nasıl korkutursun!” diye"),
    (38.64, 39.48, "annesini [kovmuş.]"),
    (39.52, 40.64, "“[Yanlış adrese] gelmişim” demiş."),
    (40.66, 42.28, "Kurban olduğum da hiç [mahcup etmiyor.]"),
    (42.32, 42.78, "Geri dönmüş."),
    (42.8, 44.54, "Bu olaydan kısa bir süre sonra Türkiye’den"),
    (44.58, 46.62, "[mezunlar toplantısı] için davet mektubu almış."),
    (46.66, 48.56, "“Şöyle yaşadığım yerleri bir [gezeyim”] demiş."),
    (48.6, 50.9, "Öyle oraları gezerken bir tanesi [tanımış] onu."),
    (50.94, 51.7, "“[Annen öldü”] demiş."),
    (51.74, 53.1, "Hiç umurunda olmamış."),
    (53.16, 55.2, "“Hayattayken bir anlam ifade etmiyordu ki, ölsün.”"),
    (55.26, 57.6, "“Sana” demiş “[bir mektup] bıraktı annen, okur musun?”"),
    (57.64, 60.08, "Annesinin mektubunu vermişler, okumaya başlamış:"),
    (60.12, 61.54, "“[Sevgili oğlum”] diyor mektupta."),
    (61.58, 64.16, "“Sen benim” diyor “hayattaki [en değerli varlığımsın.]"),
    (64.2, 66.6, "Ömrüm boyunca senin için de bir [utanç vesilesi]"),
    (66.62, 68.28, "olarak kaldığım için de çok [özür diliyorum.]"),
    (68.32, 69.3, "[Geleceğini] öğrendim."),
    (69.34, 71.6, "E, acaba kalkar da seni [dünya gözüyle]"),
    (71.62, 74.02, "bir kere bile görebilir miyim diye Allah’a [dua ediyordum.]"),
    (74.06, 76.24, "Biliyor musun, sen küçükken bir [kaza] geçirmiştin"),
    (76.28, 77.7, "ve [tek gözünü] kaybetmiştin."),
    (77.74, 80.8, "Bir anne olarak tek gözle yaşamana [müsaade edemezdim.]"),
    (80.84, 82.0, "[Sana o gözü ben verdim.]"),
    (82.04, 83.94, "Ve sen her o gözle [dünyaya] baktığında…"),
    (83.98, 85.26, "İşte benim [aslan oğlum”] diyor."),
    (85.3, 86.42, "“Seninle [gurur] duyuyordum."),
    (86.46, 88.36, "Seni [sonsuza dek] sevecek olan annen.”"),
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
