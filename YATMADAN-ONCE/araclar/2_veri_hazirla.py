#!/usr/bin/env python3
"""YATMADAN ÖNCE 4 ŞEY — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Her gece yatmadan önce yapılacak dört güzel şey: abdest, sureleri okuyup avuca üflemek, yatağı çırpmak ve kalbi kinden temizlemek. Ev sahneleri günümüzde, Medine sahneleri tarihî. Peygamber Efendimiz ve melek hiçbir şekilde tasvir edilmez; yalnız yumuşak bir ışık görünür. Sahabeler yalnız arkadan görünür. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 100.4           # kaynak 100.5 sn; son söz 100.08'de biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 102.4     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(1.4, 'tik', 0.25), (4.1, 'billur', 0.35), (6.1, 'damla', 0.35), (14.5, 'yuksel', 0.3), (22.5, 'billur', 0.3), (28.0, 'billur', 0.35), (36.1, 'vuus', 0.22), (37.5, 'yuksel', 0.25), (55.6, 'yuksel', 0.3), (57.5, 'billur', 0.35), (67.8, 'billur', 0.35), (70.9, 'derin', 0.35), (80.3, 'yuksel', 0.3), (92.2, 'yuksel', 0.3), (98.3, 'billur', 0.4), (100.7, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Gece", 0.00, 0.24), ("yatmadan", 0.24, 0.66), ("önce", 0.66, 0.96), ("şu", 0.96, 1.34), ("dört", 1.34, 1.80), ("şeyi", 1.80, 2.04),
    ("mutlaka", 2.05, 2.60), ("her", 2.60, 2.90), ("gece", 2.90, 3.18), ("yap", 3.18, 3.42), ("kardeşim.", 3.42, 3.80), ("Birincisi,", 4.06, 4.54),
    ("yatmadan", 4.54, 5.32), ("önce", 5.32, 5.78), ("güzelce", 5.80, 6.60), ("bir", 6.60, 6.74), ("abdestini", 6.74, 7.30), ("mutlaka", 7.30, 7.78),
    ("al.", 7.78, 8.02), ("Peygamberimiz", 8.16, 8.88), ("(a.s.m.)", 8.88, 9.34), ("diyor", 9.34, 9.65), ("ki:", 9.65, 9.85), ("Kul", 9.97, 10.36),
    ("güzelce", 10.36, 11.06), ("abdestini", 11.06, 11.68), ("aldığında,", 11.68, 12.48), ("yatağa", 12.64, 13.10), ("girip", 13.10, 13.44), ("uyuduğunda,", 13.44, 14.06),
    ("Cenâb-ı", 14.07, 14.62), ("Hak", 14.62, 14.74), ("onun", 14.74, 15.00), ("yanına", 15.00, 15.46), ("bir", 15.46, 15.64), ("melek", 15.64, 16.10),
    ("yaratır.", 16.10, 16.60), ("O", 16.68, 16.80), ("melek,", 16.80, 17.24), ("kulu", 17.24, 17.48), ("uyanıncaya", 17.48, 18.32), ("kadar", 18.32, 18.56),
    ("bekler", 18.56, 19.24), ("ve", 19.25, 19.46), ("uyanınca", 19.46, 19.92), ("ellerini", 19.92, 20.54), ("açar,", 20.54, 20.98), ("Rabbine", 21.00, 21.44),
    ("şöyle", 21.44, 21.68), ("niyaz", 21.68, 22.12), ("eder:", 22.12, 22.30), ("“Yâ", 22.46, 22.54), ("Rabbi,", 22.54, 22.84), ("bu", 22.84, 23.18),
    ("kulunu", 23.18, 23.50), ("bağışla,", 23.50, 24.04), ("günahlarını", 24.05, 24.62), ("affet;", 24.62, 25.12), ("çünkü", 25.13, 25.28), ("o", 25.28, 25.70),
    ("abdestli", 25.70, 26.44), ("bir", 26.44, 26.58), ("şekilde", 26.58, 26.88), ("uyudu", 26.88, 27.44), ("ve", 27.44, 27.54), ("uyanmış.”", 27.54, 27.88),
    ("İki:", 27.89, 28.16), ("Ellerini", 28.16, 28.86), ("dua", 28.86, 29.12), ("pozisyonunda", 29.12, 29.96), ("aç.", 29.96, 30.26), ("Üç", 30.44, 30.70),
    ("İhlas,", 30.70, 31.22), ("Felak", 31.42, 31.82), ("ve", 31.82, 32.00), ("Nas", 32.00, 32.28), ("surelerini", 32.28, 32.96), ("avucuna", 32.96, 33.54),
    ("oku.", 33.54, 33.92), ("Âyete’l-Kürsî’yi", 33.95, 34.90), ("avucuna", 34.90, 35.35), ("oku", 35.45, 35.88), ("ve", 35.88, 36.02), ("avucuna", 36.02, 36.70),
    ("üfle.", 36.70, 37.08), ("Peygamberimiz", 37.30, 38.03), ("(a.s.m.)", 38.03, 38.50), ("bunu", 38.50, 38.76), ("her", 38.76, 38.96), ("gece", 38.96, 39.22),
    ("yapardı", 39.22, 39.64), ("ve", 39.80, 40.12), ("ensesinden", 40.12, 40.72), ("başlayarak", 40.72, 41.48), ("başının", 41.48, 41.84), ("arkasından", 41.84, 42.40),
    ("bütün", 42.41, 42.80), ("vücuduna,", 42.80, 43.46), ("azalarına", 43.46, 44.20), ("krem", 44.21, 44.48), ("sürer", 44.48, 44.80), ("gibi", 44.80, 45.00),
    ("bunu", 45.00, 45.38), ("sürerdi.", 45.38, 46.24), ("Bu", 46.38, 46.51), ("şekilde", 46.51, 46.87), ("Efendimiz", 46.87, 47.31), ("(a.s.m.)", 47.31, 47.71),
    ("yatağa", 47.71, 48.02), ("girerdi.", 48.02, 48.42), ("Hatta", 48.62, 48.80), ("Hazreti", 48.80, 49.02), ("Ömer", 49.02, 49.24), ("diyor", 49.24, 49.48),
    ("ki:", 49.48, 49.60), ("“Biz", 49.61, 49.78), ("bunu", 49.78, 50.02), ("yapmayanın", 50.02, 50.60), ("aklından", 50.60, 51.14), ("şüphe", 51.14, 51.58),
    ("ederdik.”", 51.58, 52.00), ("Demek", 52.03, 52.22), ("ki", 52.22, 52.32), ("nazarla", 52.32, 52.72), ("ilgili,", 52.72, 53.00), ("insan", 53.01, 53.50),
    ("uyuduğu", 53.50, 54.06), ("vakitteki", 54.06, 54.44), ("korunmasız", 54.44, 55.08), ("haliyle", 55.08, 55.52), ("ilgili", 55.52, 55.78), ("çok", 55.80, 56.04),
    ("güzel", 56.04, 56.36), ("bir", 56.36, 56.52), ("koruyucu", 56.52, 57.04), ("meselesi.", 57.04, 57.48), ("Üçüncüsü", 57.48, 58.02), ("kardeşim,", 58.02, 58.36),
    ("yatağa", 58.36, 58.96), ("girmeden", 58.96, 59.42), ("önce", 59.43, 59.84), ("üç", 59.84, 60.22), ("sefer", 60.22, 60.72), ("yatağı", 60.72, 61.14),
    ("şöyle", 61.14, 61.42), ("çırp.", 61.42, 62.12), ("Efendimiz", 62.12, 62.66), ("(a.s.m.)", 62.66, 63.14), ("yatmadan", 63.14, 63.62), ("önce", 63.62, 63.89),
    ("mutlaka", 63.89, 64.32), ("üç", 64.47, 64.72), ("sefer", 64.72, 65.18), ("yatağını", 65.18, 65.74), ("böyle", 65.74, 65.96), ("çırpar,", 65.96, 66.50),
    ("ondan", 66.51, 66.78), ("sonra", 66.78, 67.12), ("yatardı.", 67.12, 67.62), ("Dördüncüsü,", 67.78, 68.46), ("yatmadan", 68.46, 69.02), ("önce", 69.02, 69.44),
    ("kalbindeki", 69.45, 70.44), ("bütün", 70.44, 70.80), ("kinleri,", 70.80, 71.52), ("nefretleri,", 71.62, 72.18), ("birilerine", 72.19, 72.78), ("karşı", 72.78, 73.12),
    ("kalbinde", 73.12, 73.66), ("biriktirdiği", 73.66, 74.26), ("olumsuzlukları", 74.27, 74.98), ("kalbinden", 74.98, 75.40), ("çıkar.", 75.40, 75.72), ("Peygamberimiz", 75.94, 76.64),
    ("(a.s.m.)", 76.64, 77.09), ("zamanındaki", 77.09, 77.69), ("bir", 77.69, 77.88), ("sahabe", 77.88, 78.23), ("bunu", 78.39, 78.60), ("yaptığı", 78.60, 78.95),
    ("için", 78.95, 79.16), ("Peygamberimiz", 79.16, 79.76), ("(a.s.m.)", 79.76, 80.15), ("üç", 80.28, 80.46), ("kere", 80.46, 80.75), ("onu", 80.75, 80.98),
    ("cennetle", 80.98, 81.51), ("müjdelemiştir.", 81.51, 82.39), ("Başka", 82.55, 83.10), ("hiçbir", 83.10, 83.24), ("ekstra", 83.24, 83.92), ("ameli", 83.92, 84.24),
    ("yok.", 84.24, 84.42), ("Sadece", 84.48, 84.84), ("kalbinde", 84.84, 85.38), ("bu", 85.38, 85.50), ("nefreti", 85.50, 85.90), ("tutmadığı", 85.90, 86.40),
    ("için,", 86.40, 86.54), ("yatmadan", 86.54, 87.02), ("önce", 87.02, 87.26), ("böyle", 87.26, 87.42), ("kalbini", 87.42, 87.92), ("yoklayıp", 87.92, 88.38),
    ("bütün", 88.39, 88.64), ("kardeşlerini,", 88.64, 89.44), ("Müslümanların", 89.44, 90.06), ("lehine", 90.06, 90.44), ("kalbinde", 90.45, 90.96), ("böyle", 90.96, 91.12),
    ("hisler", 91.12, 91.52), ("beslediği", 91.52, 91.98), ("için", 91.98, 92.16), ("Allah", 92.17, 92.42), ("onu", 92.42, 92.76), ("cennetine", 92.76, 93.38),
    ("alacak", 93.38, 93.68), ("diyor", 93.68, 93.90), ("Efendimiz.", 93.90, 94.20), ("Bu", 94.50, 94.64), ("dört", 94.64, 94.94), ("şeyi", 94.94, 95.12),
    ("uygula;", 95.12, 95.76), ("Allah’ın", 95.80, 96.44), ("izniyle", 96.44, 96.96), ("dünyada", 96.96, 97.52), ("da", 97.52, 97.68), ("ahirette", 97.68, 98.14),
    ("de", 98.14, 98.34), ("saadetin", 98.35, 99.04), ("bir", 99.04, 99.24), ("anahtarıdır", 99.24, 99.90), ("bu.", 99.90, 100.08),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.04, "Gece yatmadan önce şu [dört şeyi]"),
    (2.05, 3.85, "mutlaka her gece yap kardeşim."),
    (4.06, 5.78, "[Birincisi], yatmadan önce"),
    (5.8, 8.05, "güzelce bir [abdestini] mutlaka al."),
    (8.16, 9.96, "Peygamberimiz (a.s.m.) diyor ki:"),
    (9.97, 12.5, "Kul güzelce [abdestini] aldığında,"),
    (12.6, 14.06, "yatağa girip uyuduğunda,"),
    (14.07, 16.62, "Cenâb-ı Hak onun yanına bir [melek] yaratır."),
    (16.66, 19.24, "O melek, kulu uyanıncaya kadar [bekler]"),
    (19.25, 20.99, "ve uyanınca ellerini açar,"),
    (21.0, 22.4, "Rabbine şöyle niyaz eder:"),
    (22.44, 24.04, "“Yâ Rabbi, bu kulunu [bağışla],"),
    (24.05, 25.12, "günahlarını [affet];"),
    (25.13, 27.87, "çünkü o [abdestli] bir şekilde uyudu ve uyanmış.”"),
    (27.89, 30.3, "[İki]: Ellerini dua pozisyonunda aç."),
    (30.44, 33.93, "Üç [İhlas, Felak ve Nas] surelerini avucuna oku."),
    (33.95, 35.44, "[Âyete’l-Kürsî]’yi avucuna"),
    (35.45, 37.1, "oku ve avucuna [üfle]."),
    (37.3, 39.79, "Peygamberimiz (a.s.m.) bunu [her gece] yapardı"),
    (39.8, 42.4, "ve ensesinden başlayarak başının arkasından"),
    (42.41, 44.2, "bütün vücuduna, azalarına"),
    (44.21, 46.3, "[krem sürer gibi] bunu sürerdi."),
    (46.38, 48.55, "Bu şekilde Efendimiz (a.s.m.) yatağa girerdi."),
    (48.6, 49.6, "Hatta Hazreti Ömer diyor ki:"),
    (49.61, 52.0, "“Biz bunu yapmayanın aklından [şüphe] ederdik.”"),
    (52.03, 53.0, "Demek ki [nazarla] ilgili,"),
    (53.01, 55.79, "insan uyuduğu vakitteki [korunmasız] haliyle ilgili"),
    (55.8, 57.44, "çok güzel bir [koruyucu] meselesi."),
    (57.48, 59.42, "[Üçüncüsü] kardeşim, yatağa girmeden"),
    (59.43, 62.1, "önce [üç sefer] yatağı şöyle çırp."),
    (62.12, 64.46, "Efendimiz (a.s.m.) yatmadan önce mutlaka"),
    (64.47, 66.5, "[üç sefer] yatağını böyle çırpar,"),
    (66.51, 67.6, "ondan sonra yatardı."),
    (67.78, 69.44, "[Dördüncüsü], yatmadan önce"),
    (69.45, 72.18, "kalbindeki bütün [kinleri, nefretleri],"),
    (72.19, 74.26, "birilerine karşı kalbinde biriktirdiği"),
    (74.27, 75.75, "olumsuzlukları kalbinden [çıkar]."),
    (75.94, 78.38, "Peygamberimiz (a.s.m.) zamanındaki bir [sahabe]"),
    (78.39, 80.26, "bunu yaptığı için Peygamberimiz (a.s.m.)"),
    (80.28, 82.53, "üç kere onu [cennetle] müjdelemiştir."),
    (82.55, 84.44, "Başka hiçbir ekstra ameli yok."),
    (84.48, 86.52, "Sadece kalbinde bu [nefreti] tutmadığı için,"),
    (86.54, 88.38, "yatmadan önce böyle kalbini yoklayıp"),
    (88.39, 90.44, "bütün kardeşlerini, Müslümanların lehine"),
    (90.45, 92.15, "kalbinde böyle [hisler] beslediği için"),
    (92.17, 94.3, "Allah onu [cennetine] alacak diyor Efendimiz."),
    (94.5, 95.78, "Bu [dört şeyi] uygula;"),
    (95.8, 98.34, "Allah’ın izniyle dünyada da ahirette de"),
    (98.35, 100.2, "[saadetin] bir anahtarıdır bu."),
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
