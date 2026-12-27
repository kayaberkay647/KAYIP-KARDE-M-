#!/usr/bin/env python3
"""ANNESİNİ KAYBEDENLERE MÜJDE — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Annesinin öldüğünü teyzesinin kahvaltı sofrasında anlayan bir çocuğun hatırası, yetim kalanlara müjde ve ömrünü annesine adayan genç sahabinin sorusu. İlk bölüm günümüzde, hadis bölümü tarihî havada geçer. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 117.2           # kaynak 119.8 sn; son söz 115.9'da biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 119.2     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(2.6, 'yuksel', 0.25), (6.5, 'tik', 0.3), (7.1, 'tik', 0.3), (8.3, 'tik', 0.3), (12.2, 'derin', 0.3), (16.4, 'kalp', 0.4), (17.2, 'kalp', 0.45), (19.1, 'derin', 0.35), (20.2, 'billur', 0.3), (23.8, 'tik', 0.35), (27.0, 'yuksel', 0.3), (30.2, 'billur', 0.25), (33.3, 'yuksel', 0.35), (34.9, 'billur', 0.4), (36.5, 'billur', 0.3), (41.5, 'yuksel', 0.35), (45.0, 'yuksel', 0.3), (50.8, 'billur', 0.35), (52.4, 'derin', 0.35), (54.0, 'yuksel', 0.3), (60.4, 'yuksel', 0.4), (61.3, 'billur', 0.4), (66.0, 'yuksel', 0.35), (72.2, 'vuus', 0.2), (77.2, 'kalp', 0.3), (85.2, 'tik', 0.3), (87.0, 'billur', 0.3), (89.6, 'yuksel', 0.3), (91.9, 'derin', 0.35), (94.2, 'billur', 0.3), (101.8, 'derin', 0.4), (107.8, 'yuksel', 0.3), (109.2, 'billur', 0.35), (113.0, 'derin', 0.35), (117.4, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Annemin", 0.00, 0.52), ("öldüğünü", 0.52, 0.84), ("nereden", 0.84, 1.10), ("anladım,", 1.10, 1.34), ("biliyor", 1.42, 1.50), ("musun?", 1.50, 1.64),
    ("Sabah", 2.88, 3.40), ("kahvaltısında", 3.40, 3.92), ("patates", 3.92, 4.38), ("kızartması", 4.38, 4.80), ("vardı.", 4.80, 4.96), ("İşte", 5.10, 5.45),
    ("teyzem", 5.45, 5.94), ("onun", 5.94, 6.30), ("tabağına,", 6.30, 7.00), ("onun", 7.16, 7.21), ("tabağına,", 7.18, 7.54), ("herkes", 7.58, 7.72),
    ("tabağına", 7.72, 8.04), ("patates", 8.10, 8.88), ("kızartmasını", 8.88, 9.30), ("koydu.", 9.30, 9.56), ("Benim", 9.82, 10.34), ("tabaktaki", 10.34, 10.86),
    ("patates", 10.86, 11.16), ("kızartması", 11.16, 11.64), ("bitti.", 11.64, 11.90), ("Diyemedim", 12.82, 13.17), ("ki:", 13.17, 13.31), ("“Teyze,", 13.31, 13.59),
    ("bana", 13.59, 13.76), ("oradan", 13.76, 14.00), ("bir", 14.10, 14.24), ("tabak", 14.24, 14.45), ("daha", 14.45, 14.63), ("patates", 14.63, 14.91),
    ("kızartması", 14.91, 15.30), ("koy.”", 15.30, 15.51), ("Durdum,", 16.40, 16.86), ("durdum,", 16.86, 17.31), ("durdum…", 17.31, 17.77), ("En", 17.88, 18.08),
    ("son", 18.08, 18.34), ("patladım,", 18.34, 18.82), ("odaya", 18.90, 19.20), ("gittim,", 19.20, 19.44), ("ağladım.", 19.44, 19.70), ("O", 19.80, 19.94),
    ("zaman", 19.94, 20.16), ("annemin", 20.16, 20.54), ("öldüğünü", 20.54, 20.78), ("anladım.", 20.78, 20.98), ("Dedim:", 21.42, 21.94), ("“Demek", 21.96, 22.12),
    ("ki", 22.12, 22.28), ("benim", 22.28, 22.42), ("annem", 22.42, 22.74), ("ölmüş.”", 22.74, 22.94), ("Şurada", 23.56, 24.08), ("bir", 24.08, 24.18),
    ("canımız", 24.18, 24.48), ("yansın,", 24.48, 24.80), ("bir", 24.84, 24.92), ("yere", 24.92, 25.04), ("gidelim,", 25.04, 25.64), ("ağlama", 25.64, 25.90),
    ("ihtiyacı", 25.90, 26.26), ("hissedelim,", 26.26, 26.62), ("ne", 26.72, 27.08), ("deriz?", 27.08, 27.40), ("“Anne!”", 27.40, 27.72), ("Böyle", 28.28, 28.51),
    ("diyorum,", 28.51, 28.84), ("yaranı", 28.84, 29.11), ("deşmiyorum", 29.11, 29.52), ("değil", 29.52, 29.75), ("mi?", 29.75, 29.90), ("Kardeşim", 30.14, 30.62),
    ("küçüklük", 30.62, 30.98), ("yaşta", 30.98, 31.22), ("anne", 31.22, 31.50), ("babasını", 31.50, 31.90), ("trafik", 31.94, 32.22), ("kazasında", 32.22, 32.48),
    ("kaybetti", 32.48, 32.92), ("de.", 32.92, 33.10), ("O", 33.14, 33.26), ("yüzden", 33.26, 33.44), ("Allah,", 33.44, 33.94), ("Cennet-i", 33.94, 34.36),
    ("Firdevs’inde", 34.36, 34.82), ("buluştursun", 34.92, 35.34), ("inşallah", 35.34, 35.60), ("sizleri.", 35.60, 36.24), ("İnşallah", 36.32, 36.76), ("çok", 36.76, 36.94),
    ("büyük", 36.94, 37.20), ("mükâfatlar", 37.20, 37.76), ("var", 37.76, 37.92), ("size.", 37.92, 38.12), ("Yani", 38.30, 38.50), ("Allah", 38.50, 38.72),
    ("öyle", 38.72, 38.90), ("sevmiş", 38.90, 39.30), ("ki", 39.30, 39.46), ("demiş:", 39.46, 39.88), ("“Millet", 39.98, 40.34), ("ana", 40.34, 40.52),
    ("babaya", 40.52, 40.83), ("sığınsın,", 40.83, 41.28), ("ama", 41.40, 41.48), ("sen", 41.48, 41.64), ("sadece", 41.64, 41.90), ("Bana", 41.90, 42.06),
    ("sığın”", 42.06, 42.30), ("demiş", 42.30, 42.44), ("sana.", 42.44, 42.68), ("Öyle", 42.84, 43.08), ("sevmiş", 43.08, 43.46), ("seni.", 43.46, 43.60),
    ("Çok", 43.78, 44.02), ("özel", 44.02, 44.28), ("bir", 44.28, 44.40), ("mesele", 44.40, 44.66), ("ha.", 44.66, 44.74), ("Değil", 44.84, 45.07),
    ("mi,", 45.07, 45.22), ("Efendimiz’in", 45.22, 45.70), ("de", 45.70, 45.82), ("(a.s.m.)", 45.82, 46.16), ("anne", 46.26, 46.45), ("babasını", 46.45, 46.79),
    ("ufaklık", 46.79, 47.09), ("yaşlarında", 47.09, 47.50), ("alıyor.", 47.50, 47.80), ("Öyle", 48.74, 49.22), ("diyor", 49.22, 49.44), ("yani.", 49.44, 49.64),
    ("Sen,", 49.72, 49.95), ("diyor,", 49.95, 50.28), ("“Benim", 50.28, 50.61), ("çok", 50.61, 50.79), ("hususi", 50.79, 51.12), ("sevdiğimsin”", 51.12, 51.72),
    ("diyor.", 51.72, 52.05), ("“Sen,", 52.28, 52.60), ("diyor,", 52.60, 52.78), ("Benden", 52.78, 53.04), ("başkasına", 53.04, 53.50), ("daralınca", 53.50, 54.02),
    ("sığınmayacaksın.”", 54.04, 55.22), ("Herkes", 55.34, 55.70), ("bir", 55.70, 55.80), ("perdeye", 55.80, 56.20), ("ağlayabilir,", 56.20, 56.82), ("anne", 56.82, 57.32),
    ("baba", 57.32, 57.42), ("diye.", 57.42, 57.70), ("Caizdir", 57.78, 58.28), ("de,", 58.28, 58.36), ("sıkıntı", 58.36, 58.74), ("yok.", 58.74, 58.82),
    ("“Ama", 58.96, 59.12), ("sen,", 59.12, 59.26), ("diyor,", 59.26, 59.42), ("perdeye", 59.42, 59.84), ("de", 59.84, 59.94), ("ağlamayacaksın.”", 59.94, 60.36),
    ("Kime", 60.50, 60.60), ("ağlayacaksın,", 60.60, 60.92), ("diyor?", 60.92, 61.08), ("“Bana", 61.18, 61.70), ("ağlayacaksın.”", 61.70, 62.08), ("Sen", 62.20, 62.42),
    ("özel", 62.42, 62.84), ("adamsın", 62.84, 63.20), ("yani.", 63.20, 63.34), ("Tebrik", 63.48, 63.84), ("ediyoruz", 63.84, 64.31), ("seni.", 64.31, 64.63),
    ("Efendimiz", 66.28, 66.92), ("Aleyhisselatü", 66.92, 67.54), ("Vesselam", 67.54, 67.96), ("anne", 68.32, 68.92), ("hakkından", 68.92, 69.42), ("bahsederken", 69.42, 70.20),
    ("o", 70.60, 70.68), ("kadar", 70.68, 70.93), ("üzerinde", 70.93, 71.30), ("durdular", 71.30, 71.68), ("ki,", 71.68, 71.84), ("genç", 71.94, 72.94),
    ("bir", 72.94, 73.14), ("sahabi", 73.14, 73.68), ("dayanamadı.", 73.68, 74.54), ("Dedi", 75.60, 75.83), ("ki:", 75.83, 76.01), ("“Ya", 76.01, 76.19),
    ("Resulallah,", 76.19, 76.73), ("ben", 76.90, 77.11), ("kendimi", 77.11, 77.53), ("şu", 77.53, 77.68), ("andan", 77.68, 77.99), ("itibaren", 77.99, 78.46),
    ("anneme", 78.46, 78.83), ("vakfettim.", 78.83, 79.40), ("Ömür", 79.62, 80.20), ("boyu,", 80.20, 80.46), ("o", 80.46, 80.70), ("vefat", 80.70, 81.12),
    ("edinceye", 81.12, 81.72), ("kadar", 81.72, 81.94), ("hizmetinde", 81.98, 82.68), ("olsam,", 82.68, 83.06), ("her", 83.14, 83.38), ("türlü", 83.38, 83.73),
    ("ihtiyacını", 83.73, 84.38), ("görsem,", 84.38, 84.85), ("âdeta", 85.04, 85.43), ("ona", 85.43, 85.69), ("kölelik", 85.69, 86.21), ("yapsam,", 86.21, 86.73),
    ("ödeşir", 86.86, 87.50), ("miyiz?”", 87.50, 88.23), ("dedi.", 88.23, 88.78), ("Efendimiz", 89.44, 89.89), ("Aleyhisselatü", 89.89, 90.52), ("Vesselam", 90.52, 90.93),
    ("buyurdu", 90.93, 91.29), ("ki:", 91.29, 91.47), ("“Kışın", 92.20, 92.62), ("uzun", 92.62, 93.16), ("gecesinde", 93.16, 93.86), ("bir", 93.90, 94.08),
    ("kerecik", 94.08, 94.70), ("kalkıp", 94.70, 95.20), ("seni", 95.20, 95.42), ("emzirmesine", 95.46, 96.44), ("karşılık", 96.44, 97.00), ("olamaz.", 97.00, 97.30),
    ("Kışın", 97.44, 98.02), ("uzun", 98.02, 98.34), ("gecesinde", 98.34, 98.86), ("uykudan", 98.92, 99.46), ("bir", 99.46, 99.62), ("kere", 99.62, 99.88),
    ("kalkıp", 99.88, 100.36), ("seni", 100.42, 101.00), ("emzirmiş", 101.00, 101.50), ("olmasının", 101.50, 102.00), ("bile", 102.00, 102.14), ("karşılığı", 102.18, 102.62),
    ("olmaz", 102.62, 102.84), ("bu", 102.84, 103.02), ("yaptıkların.”", 103.02, 103.50), ("Sahabi", 103.58, 104.20), ("hayretler", 104.20, 104.56), ("içinde", 104.56, 104.82),
    ("“Nasıl", 105.10, 105.66), ("olur,", 105.66, 105.98), ("ya", 105.98, 106.12), ("Resulallah?”", 106.12, 106.60), ("deyince", 106.60, 107.60), ("Efendimiz", 107.60, 107.92),
    ("buyurdular:", 107.92, 108.52), ("“Çünkü", 108.90, 109.38), ("o", 109.38, 109.86), ("ne", 109.86, 111.02), ("yaptıysa,", 111.02, 111.58), ("sen", 111.62, 111.78),
    ("yaşayasın", 111.78, 112.30), ("diye", 112.30, 112.44), ("yaptı.", 112.44, 112.88), ("Ama", 112.90, 113.32), ("sen", 113.32, 113.52), ("ne", 113.52, 113.72),
    ("yaparsan,", 113.72, 114.16), ("onun", 114.20, 114.38), ("ölümünü", 114.38, 114.94), ("bekleyerek", 114.94, 115.50), ("yapacaksın.”", 115.50, 115.92),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.36, "Annemin [öldüğünü] nereden anladım,"),
    (1.4, 2.3, "biliyor musun?"),
    (2.86, 5.0, "Sabah [kahvaltısında] patates kızartması vardı."),
    (5.1, 7.12, "İşte [teyzem] onun tabağına,"),
    (7.14, 8.06, "onun tabağına, [herkes] tabağına"),
    (8.1, 9.7, "patates kızartmasını koydu."),
    (9.8, 12.0, "[Benim] tabaktaki patates kızartması bitti."),
    (12.82, 14.08, "[Diyemedim] ki: “Teyze, bana oradan"),
    (14.1, 15.6, "bir tabak daha patates kızartması koy.”"),
    (16.4, 17.86, "Durdum, durdum, [durdum]…"),
    (17.88, 19.76, "En son [patladım], odaya gittim, ağladım."),
    (19.8, 21.2, "O zaman annemin [öldüğünü] anladım."),
    (21.4, 23.2, "Dedim: “Demek ki benim annem [ölmüş].”"),
    (23.54, 25.6, "Şurada bir [canımız yansın], bir yere gidelim,"),
    (25.62, 26.66, "ağlama ihtiyacı hissedelim,"),
    (26.7, 27.9, "ne deriz? [“Anne!”]"),
    (28.28, 30.0, "Böyle diyorum, [yaranı] deşmiyorum değil mi?"),
    (30.12, 31.92, "Kardeşim küçüklük yaşta anne babasını"),
    (31.94, 33.1, "[trafik kazasında] kaybetti de."),
    (33.14, 34.9, "O yüzden Allah, [Cennet-i Firdevs’inde]"),
    (34.92, 36.26, "[buluştursun] inşallah sizleri."),
    (36.3, 38.2, "İnşallah çok büyük [mükâfatlar] var size."),
    (38.28, 39.96, "Yani Allah öyle [sevmiş] ki demiş:"),
    (39.98, 41.36, "“Millet ana babaya sığınsın,"),
    (41.4, 42.74, "ama sen sadece [Bana sığın]” demiş sana."),
    (42.8, 44.8, "Öyle [sevmiş] seni. Çok özel bir mesele ha."),
    (44.84, 46.24, "Değil mi, [Efendimiz’in] de (a.s.m.)"),
    (46.26, 47.9, "anne babasını [ufaklık] yaşlarında alıyor."),
    (48.7, 49.66, "Öyle diyor yani."),
    (49.72, 52.2, "Sen, diyor, “Benim çok [hususi sevdiğimsin]” diyor."),
    (52.26, 54.02, "“Sen, diyor, Benden [başkasına] daralınca"),
    (54.04, 55.28, "[sığınmayacaksın.”]"),
    (55.32, 56.8, "Herkes bir [perdeye] ağlayabilir,"),
    (56.82, 58.84, "anne baba diye. Caizdir de, sıkıntı yok."),
    (58.94, 60.46, "“Ama sen, diyor, perdeye de [ağlamayacaksın].”"),
    (60.48, 61.14, "Kime ağlayacaksın, diyor?"),
    (61.16, 62.16, "[“Bana] ağlayacaksın.”"),
    (62.18, 63.4, "Sen [özel] adamsın yani."),
    (63.48, 64.7, "Tebrik ediyoruz seni."),
    (66.24, 68.3, "[Efendimiz] Aleyhisselatü Vesselam"),
    (68.32, 70.3, "[anne hakkından] bahsederken"),
    (70.6, 71.92, "o kadar üzerinde durdular ki,"),
    (71.94, 74.7, "genç bir sahabi [dayanamadı]."),
    (75.6, 76.8, "Dedi ki: “Ya Resulallah,"),
    (76.9, 79.56, "ben kendimi şu andan itibaren [anneme vakfettim]."),
    (79.6, 81.96, "Ömür boyu, o vefat edinceye kadar"),
    (81.98, 83.1, "[hizmetinde] olsam,"),
    (83.14, 84.96, "[her türlü ihtiyacını] görsem,"),
    (85.04, 86.84, "âdeta ona [kölelik] yapsam,"),
    (86.86, 88.9, "[ödeşir miyiz?”] dedi."),
    (89.44, 91.6, "[Efendimiz] Aleyhisselatü Vesselam buyurdu ki:"),
    (92.2, 93.88, "“Kışın [uzun gecesinde]"),
    (93.9, 95.44, "bir kerecik kalkıp seni"),
    (95.46, 97.36, "[emzirmesine] karşılık olamaz."),
    (97.44, 98.9, "Kışın uzun gecesinde"),
    (98.92, 100.4, "uykudan [bir kere] kalkıp"),
    (100.42, 102.16, "seni [emzirmiş] olmasının bile"),
    (102.18, 103.52, "karşılığı olmaz bu yaptıkların.”"),
    (103.56, 104.9, "Sahabi [hayretler] içinde"),
    (105.1, 107.58, "“[Nasıl olur], ya Resulallah?” deyince"),
    (107.6, 108.6, "Efendimiz [buyurdular]:"),
    (108.88, 111.6, "“Çünkü o ne yaptıysa,"),
    (111.62, 112.86, "sen [yaşayasın] diye yaptı."),
    (112.9, 114.18, "Ama sen ne yaparsan,"),
    (114.2, 116.3, "onun [ölümünü bekleyerek] yapacaksın.”"),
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
