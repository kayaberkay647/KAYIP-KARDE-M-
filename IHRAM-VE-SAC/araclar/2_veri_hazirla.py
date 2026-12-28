#!/usr/bin/env python3
"""UMREDE SAÇ NEDEN KAZITILIR? — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

İhramın herkesi eşitlemesini, umrede saçın neden kazıtıldığını ve kadının saçına verilen değeri anlatır. Farklı hayatlardan dört kişi aynı beyaz örtüde birleşir; saçlar ışığa dönüşür. Peygamber Efendimiz hiçbir şekilde çizilmedi, yalnız çadırdan taşan nurla anlatıldı; sahabe yalnız arkadan görünür. Anlatıcı görünmez; bütün kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 71.6           # kaynak 71.9 sn; anlatımın tamamı kullanıldı
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 73.3     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.15, 'billur', 0.26), (2.5, 'yuksel', 0.26), (5.0, 'cik', 0.16), (5.4, 'cik', 0.16), (5.8, 'cik', 0.16), (6.2, 'cik', 0.16), (7.6, 'billur', 0.26), (10.4, 'yuksel', 0.24), (13.6, 'cik', 0.16), (17.2, 'ruzgar', 2.0, 0.14), (22.8, 'yuksel', 0.28), (24.95, 'billur', 0.24), (27.3, 'billur', 0.26), (30.0, 'yuksel', 0.26), (32.4, 'cik', 0.16), (36.7, 'yuksel', 0.26), (38.6, 'billur', 0.26), (42.5, 'billur', 0.24), (43.3, 'billur', 0.26), (48.2, 'derin', 0.2), (49.0, 'yuksel', 0.24), (54.2, 'cik', 0.16), (55.2, 'billur', 0.24), (57.6, 'vuus', 0.14), (59.9, 'cik', 0.16), (64.4, 'billur', 0.24), (66.4, 'yuksel', 0.24), (69.9, 'billur', 0.24), (71.8, 'billur', 0.26)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("İhram", 0.00, 0.18), ("demek,", 0.18, 0.34), ("kefen", 0.34, 0.78), ("demek.", 0.78, 1.00), ("Şimdi", 1.12, 1.28), ("biz", 1.28, 1.44),
    ("Kâbe'ye", 1.44, 1.86), ("gideceğiz,", 1.86, 2.20), ("hepimiz", 2.28, 2.62), ("ihramlarımızı", 2.62, 3.16), ("giyeceğiz,", 3.16, 3.56), ("hepimiz", 3.68, 4.04),
    ("eşit", 4.04, 4.30), ("olacağız.", 4.30, 4.56), ("Makam,", 4.74, 5.14), ("mal,", 5.14, 5.46), ("mülk,", 5.58, 5.92), ("şöhret", 5.94, 6.34),
    ("geçmiyor.", 6.34, 6.88), ("Tıraşlarımız", 7.02, 7.46), ("olduğumuz", 7.46, 7.88), ("zaman", 7.88, 8.12), ("işte", 8.12, 8.42), ("hepimiz", 8.42, 8.84),
    ("aynı", 8.84, 9.10), ("olacak.", 9.10, 9.38), ("Üstünlük", 9.52, 9.92), ("neyde", 9.92, 9.98), ("olacak?", 9.98, 10.14), ("Takvada.", 10.42, 10.86),
    ("Peki", 10.88, 11.20), ("neden", 11.20, 11.46), ("tıraş", 11.46, 11.86), ("oluyoruz?", 11.86, 12.24), ("Allah'ın", 12.38, 12.74), ("bizim", 12.74, 12.84),
    ("saçlarımızı", 12.84, 13.26), ("kesmemize", 13.26, 13.62), ("ihtiyacı", 13.62, 13.94), ("var", 13.94, 14.08), ("mı?", 14.08, 14.20), ("Niye", 14.34, 14.50),
    ("saçlarımızı", 14.50, 15.04), ("kazıtıyoruz?", 15.04, 15.50), ("Allah'ın", 15.68, 16.02), ("Resulü'ne", 16.02, 16.42), ("sahabe", 16.42, 16.84), ("geliyor.", 16.84, 17.02),
    ("“Ey", 17.18, 17.26), ("Allah'ın", 17.26, 17.56), ("Resulü”", 17.56, 17.84), ("diyor,", 17.84, 18.10), ("“biz", 18.10, 18.22), ("ihramdan", 18.22, 18.70),
    ("çıkacağız,", 18.70, 19.10), ("umremizi", 19.22, 19.58), ("tamamladık,", 19.58, 20.16), ("saçımızı", 20.16, 20.56), ("kısaltsak", 20.56, 21.10), ("olur", 21.10, 21.26),
    ("mu?”", 21.26, 21.38), ("diyor.", 21.38, 21.54), ("Resulullah", 21.68, 22.00), ("ne", 22.00, 22.08), ("diyor,", 22.08, 22.22), ("sallallahu", 22.22, 22.46),
    ("aleyhi", 22.46, 22.51), ("ve", 22.50, 22.55), ("sellem?", 22.52, 22.66), ("“Kazıtana", 22.74, 23.10), ("rahmet", 23.10, 23.42), ("olsun.”", 23.42, 23.64),
    ("Sahabe", 23.88, 24.32), ("bir", 24.32, 24.42), ("daha", 24.42, 24.54), ("soruyor.", 24.54, 24.86), ("“Kazıtana", 24.86, 25.30), ("rahmet", 25.30, 25.64),
    ("olsun”", 25.64, 25.86), ("diyor.", 25.86, 26.06), ("Sahabe", 26.10, 26.52), ("bir", 26.52, 26.64), ("daha", 26.64, 26.82), ("soruyor.", 26.82, 27.20),
    ("“Kazıtana", 27.24, 27.68), ("rahmet", 27.68, 28.06), ("olsun”", 28.06, 28.28), ("diyor.", 28.28, 28.48), ("Sahabe", 28.60, 28.88), ("durmuyor,", 28.88, 29.24),
    ("bir", 29.24, 29.40), ("daha", 29.40, 29.58), ("soruyor.", 29.58, 29.90), ("“Kısaltana", 29.98, 30.46), ("da", 30.46, 30.58), ("rahmet", 30.58, 30.82),
    ("olsun”", 30.82, 31.00), ("diyor.", 31.00, 31.16), ("Mesajı", 31.16, 31.56), ("aldınız", 31.56, 31.80), ("mı", 31.80, 31.90), ("erkekler?", 31.90, 32.26),
    ("Mekke'de", 32.36, 32.76), ("göreceğim", 32.76, 33.06), ("sizi.", 33.06, 33.24), ("Peki", 33.44, 33.62), ("neden", 33.62, 33.80), ("saçımızı", 33.80, 34.24),
    ("kesiyoruz?", 34.24, 34.66), ("“Ya", 34.90, 35.00), ("Rabbi,", 35.00, 35.30), ("saçlarım", 35.30, 36.14), ("adedince", 36.14, 36.66), ("günahlarımı", 36.66, 37.28),
    ("bağışladın", 37.28, 37.88), ("ya,", 37.88, 37.96), ("sana", 38.00, 38.16), ("feda", 38.16, 38.58), ("olsun", 38.58, 38.76), ("saçım.", 38.76, 39.18),
    ("Sana", 39.24, 39.48), ("bütün", 39.48, 39.74), ("saçlarım", 39.74, 40.30), ("feda", 40.30, 40.62), ("olsun.”", 40.62, 40.78), ("Benim", 41.00, 41.20),
    ("peygamberimin", 41.20, 41.90), ("ömründe", 41.90, 42.42), ("dört", 42.42, 42.78), ("umresi,", 42.78, 43.16), ("bir", 43.16, 43.26), ("haccı", 43.26, 43.66),
    ("vardır.", 43.66, 43.80), ("Bütün", 43.96, 44.38), ("hepsinde", 44.38, 44.90), ("saçlarını", 44.90, 45.32), ("kazıtmıştır.", 45.32, 45.88), ("Aldınız", 46.04, 46.28),
    ("mı", 46.28, 46.40), ("mesajı?", 46.40, 46.66), ("Kazıtmak,", 46.96, 47.44), ("makineyle", 47.44, 47.88), ("sıfıra", 47.88, 48.22), ("vurmak", 48.22, 48.48),
    ("değil,", 48.48, 48.64), ("ustura", 48.88, 49.36), ("ile", 49.36, 49.50), ("kazıtmaktır.", 49.50, 50.16), ("“He", 50.30, 50.42), ("hocam,", 50.42, 51.00),
    ("ben", 51.00, 51.20), ("devlet", 51.20, 51.62), ("memuruyum,", 51.62, 52.14), ("benim", 52.15, 52.36), ("mazeretim", 52.36, 52.98), ("var”,", 52.98, 53.10),
    ("ona", 53.10, 53.24), ("bir", 53.24, 53.38), ("şey", 53.38, 53.52), ("diyemem.", 53.52, 53.82), ("Ama", 53.85, 54.10), ("yoksa", 54.10, 54.52),
    ("kazıtın.", 54.52, 54.86), ("Allah'a", 54.88, 55.50), ("feda", 55.50, 55.86), ("edin.", 55.86, 56.10), ("O", 56.16, 56.34), ("saçı", 56.34, 56.60),
    ("veren", 56.60, 56.86), ("kim?", 56.86, 57.00), ("Allah.", 57.08, 57.34), ("Bir", 57.46, 57.64), ("ay", 57.64, 57.82), ("sonra", 57.82, 57.98),
    ("gene", 57.98, 58.18), ("gelecek.", 58.18, 58.50), ("Peki", 58.66, 58.86), ("bayanlar", 58.86, 59.34), ("ne", 59.34, 59.46), ("yapacak?", 59.46, 59.74),
    ("Bir", 59.80, 59.98), ("parmak", 59.98, 60.60), ("boğumu", 60.60, 60.94), ("kendi", 60.94, 61.18), ("saçlarını", 61.18, 61.84), ("kesecekler.", 61.84, 62.44),
    ("Ve", 62.58, 62.78), ("o", 62.78, 62.96), ("saçı", 62.96, 63.46), ("peçeteye,", 63.46, 64.02), ("mendile", 64.12, 64.62), ("sarıp", 64.62, 64.96),
    ("öyle", 64.96, 65.22), ("atacaklar.", 65.22, 65.78), ("Çünkü", 65.84, 66.04), ("Allah", 66.04, 66.44), ("kadının", 66.44, 67.10), ("saçına", 67.10, 67.56),
    ("bu", 67.56, 67.72), ("kadar", 67.72, 68.00), ("değer", 68.00, 68.20), ("veriyor.", 68.20, 68.48), ("Ne", 68.60, 68.76), ("demek", 68.76, 68.90),
    ("istediğimi", 68.90, 69.22), ("anladınız", 69.22, 69.54), ("değil", 69.54, 69.64), ("mi?", 69.64, 69.72), ("Kadının", 69.76, 70.10), ("saçı", 70.10, 70.42),
    ("bu", 70.42, 70.48), ("kadar", 70.48, 70.72), ("değerli.", 70.72, 70.94),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.06, "İhram demek, [kefen demek.]"),
    (1.1, 2.22, "Şimdi biz [Kâbe'ye] gideceğiz,"),
    (2.26, 3.6, "hepimiz [ihramlarımızı] giyeceğiz,"),
    (3.66, 4.6, "hepimiz [eşit] olacağız."),
    (4.7, 6.9, "[Makam, mal, mülk, şöhret] geçmiyor."),
    (7.0, 9.42, "Tıraşlarımız olduğumuz zaman işte [hepimiz aynı] olacak."),
    (9.5, 10.87, "Üstünlük neyde olacak? [Takvada.]"),
    (10.88, 12.3, "Peki [neden tıraş] oluyoruz?"),
    (12.36, 14.24, "Allah'ın bizim saçlarımızı kesmemize [ihtiyacı var mı?]"),
    (14.3, 15.56, "Niye saçlarımızı [kazıtıyoruz?]"),
    (15.66, 17.08, "Allah'ın Resulü'ne [sahabe geliyor.]"),
    (17.14, 19.14, "“Ey Allah'ın Resulü” diyor, “biz [ihramdan çıkacağız,]"),
    (19.2, 21.6, "umremizi tamamladık, [saçımızı kısaltsak] olur mu?” diyor."),
    (21.66, 22.7, "Resulullah [ne diyor,] sallallahu aleyhi ve sellem?"),
    (22.72, 23.7, "“[Kazıtana] rahmet olsun.”"),
    (23.84, 24.84, "Sahabe [bir daha] soruyor."),
    (24.85, 26.08, "“[Kazıtana] rahmet olsun” diyor."),
    (26.09, 27.22, "Sahabe [bir daha] soruyor."),
    (27.23, 28.5, "“[Kazıtana] rahmet olsun” diyor."),
    (28.58, 29.92, "Sahabe [durmuyor,] bir daha soruyor."),
    (29.96, 31.15, "“[Kısaltana da] rahmet olsun” diyor."),
    (31.16, 32.3, "[Mesajı] aldınız mı erkekler?"),
    (32.34, 33.28, "[Mekke'de] göreceğim sizi."),
    (33.42, 34.7, "Peki [neden] saçımızı kesiyoruz?"),
    (34.88, 37.96, "“Ya Rabbi, saçlarım adedince [günahlarımı bağışladın] ya,"),
    (38.0, 39.2, "sana [feda olsun] saçım."),
    (39.22, 40.84, "Sana [bütün saçlarım] feda olsun.”"),
    (40.98, 43.84, "Benim peygamberimin ömründe [dört umresi, bir haccı] vardır."),
    (43.94, 45.9, "Bütün hepsinde [saçlarını kazıtmıştır.]"),
    (46.02, 46.7, "Aldınız mı [mesajı?]"),
    (46.94, 48.7, "Kazıtmak, makineyle [sıfıra vurmak değil,]"),
    (48.86, 50.18, "[ustura ile] kazıtmaktır."),
    (50.28, 52.12, "“He hocam, [ben devlet memuruyum,]"),
    (52.15, 53.84, "benim [mazeretim var”,] ona bir şey diyemem."),
    (53.85, 54.87, "Ama yoksa [kazıtın.]"),
    (54.88, 56.12, "[Allah'a] feda edin."),
    (56.14, 57.36, "O saçı veren kim? [Allah.]"),
    (57.44, 58.54, "[Bir ay sonra] gene gelecek."),
    (58.64, 59.76, "Peki [bayanlar] ne yapacak?"),
    (59.8, 62.46, "[Bir parmak boğumu] kendi saçlarını kesecekler."),
    (62.56, 65.8, "Ve o saçı [peçeteye, mendile] sarıp öyle atacaklar."),
    (65.82, 68.5, "Çünkü Allah [kadının saçına] bu kadar değer veriyor."),
    (68.58, 69.73, "Ne demek istediğimi [anladınız] değil mi?"),
    (69.75, 71.2, "[Kadının saçı] bu kadar değerli."),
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
