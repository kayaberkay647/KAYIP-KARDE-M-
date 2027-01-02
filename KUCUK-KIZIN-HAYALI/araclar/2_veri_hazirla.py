#!/usr/bin/env python3
"""KÜÇÜK KIZIN HAYALİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Annesiyle babası ayrı olan küçük bir kız, kendisine kucak açan bir abiye hayalindeki odayı anlatıyor. Kaynaktaki kişilerin görüntüsü kullanılmadı; bütün çizimler özgündür, karakterler o kişilere benzetilmedi.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 92.85           # kaynak 95,8 sn; son söz 90,3 sn’de bitiyor
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 94.5     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = (92.85, 0.8)
SFX = [(4.0, 'cik', 0.05), (15.9, 'kalp', 0.1), (18.2, 'billur', 0.07), (23.2, 'cik', 0.06), (40.0, 'tik', 0.08), (46.2, 'billur', 0.08), (49.0, 'billur', 0.1), (59.6, 'yuksel', 0.07), (65.9, 'billur', 0.08), (66.6, 'billur', 0.08), (68.9, 'tik', 0.1), (71.0, 'in', 0.08), (74.8, 'cik', 0.07), (77.2, 'in', 0.08), (91.1, 'kalp', 0.1)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Benim", 0.00, 0.06), ("annem", 0.06, 0.42), ("babam", 0.42, 0.76), ("olmadığı", 0.76, 1.24), ("için,", 1.24, 1.50), ("benim", 1.62, 1.74),
    ("okulumdaki", 1.74, 2.50), ("herkes,", 2.50, 3.24), ("çocukları", 3.62, 4.30), ("oyun", 4.30, 4.70), ("alanına", 4.70, 5.18), ("götürüyor", 5.18, 5.74),
    ("annesi;", 5.74, 6.14), ("ama", 6.17, 6.42), ("tek", 6.42, 6.68), ("ben", 6.68, 7.00), ("gidemiyorum,", 7.00, 7.56), ("annem", 7.59, 8.04),
    ("babam", 8.04, 8.38), ("olmadığı", 8.38, 8.78), ("için.", 8.78, 9.16), ("Abin", 11.22, 11.98), ("seni", 11.98, 12.12), ("götürsün", 12.12, 12.70),
    ("mü?", 12.70, 12.84), ("Olur.", 13.30, 13.96), ("Gel,", 14.16, 14.54), ("bir", 14.54, 14.64), ("sarılayım", 14.64, 15.04), ("sana,", 15.04, 15.24),
    ("gel.", 15.24, 15.52), ("Sen", 17.96, 18.34), ("çok", 18.34, 19.10), ("güzel,", 19.10, 19.54), ("sen", 19.74, 20.32), ("çok", 20.32, 20.52),
    ("güzel", 20.52, 20.82), ("bir", 20.82, 20.96), ("çocuksun.", 20.96, 21.46), ("Benim", 27.56, 28.26), ("annemle", 28.26, 28.96), ("babam", 28.96, 30.12),
    ("ayrı", 30.12, 30.58), ("aslında.", 30.58, 30.96), ("Okula", 31.08, 32.08), ("gidiyor", 32.08, 32.38), ("musun?", 32.38, 32.56), ("Hı", 32.94, 33.14),
    ("hı,", 33.14, 33.28), ("birinci", 33.28, 33.68), ("sınıf.", 33.68, 34.02), ("Derslerin", 34.30, 35.20), ("nasıl?", 35.20, 35.52), ("Çok", 36.61, 36.96),
    ("zor.", 36.96, 37.20), ("Zor", 37.50, 38.44), ("mu?", 38.44, 38.52), ("Çok", 38.84, 39.20), ("zor!", 39.20, 39.56), ("Nasıl", 39.68, 40.14),
    ("ödev", 40.14, 40.46), ("veriyorlar", 40.46, 41.10), ("ya!", 41.10, 41.40), ("Yapıyorsun,", 42.12, 42.82), ("sen", 42.82, 43.00), ("başarırsın", 43.00, 43.72),
    ("ama;", 43.72, 43.86), ("ben", 43.86, 44.08), ("sana", 44.08, 44.28), ("inanıyorum.", 44.28, 44.76), ("Evet,", 44.82, 45.16), ("bir", 45.16, 45.34),
    ("de", 45.34, 45.50), ("çok", 45.50, 45.66), ("hızlı", 45.66, 46.00), ("yazarım", 46.00, 46.32), ("ve", 46.32, 46.48), ("çok", 46.48, 46.64),
    ("güzel", 46.64, 46.96), ("yazarım.", 46.96, 47.50), ("Çok", 47.53, 47.74), ("özenerek;", 47.74, 48.30), ("hep", 48.30, 48.80), ("yıldız", 48.80, 49.34),
    ("alırım", 49.34, 49.70), ("ben.", 49.70, 49.96), ("Peki,", 50.12, 50.48), ("daha", 50.48, 50.86), ("da", 50.86, 51.02), ("başarılı", 51.02, 51.48),
    ("olman", 51.48, 51.80), ("için", 51.80, 51.96), ("ben", 51.96, 52.20), ("sana", 52.20, 52.42), ("ne", 52.42, 52.64), ("yapabilirim?", 52.64, 53.18),
    ("Odanı", 56.58, 57.26), ("mı", 57.26, 57.42), ("düzelteceğim?", 57.42, 58.12), ("Odanı", 58.38, 58.86), ("düzelteceğim.", 58.86, 59.38), ("Odanı", 59.46, 60.00),
    ("böyle", 60.00, 60.16), ("çok", 60.16, 60.42), ("güzel", 60.42, 60.76), ("bir", 60.76, 60.94), ("oda", 60.94, 61.14), ("yapacağım.", 61.14, 61.42),
    ("Odada", 61.54, 61.90), ("ne", 61.90, 62.10), ("olsun", 62.10, 62.38), ("istersin?", 62.38, 63.08), ("Duvarlarda", 63.48, 64.16), ("böyle", 64.16, 64.46),
    ("yapıştırıcı,", 64.46, 65.42), ("böyle", 65.42, 65.72), ("bebekli", 65.72, 67.78), ("olsun;", 67.78, 68.08), ("lamba", 68.28, 68.80), ("bebekli", 68.80, 69.38),
    ("olsun.", 69.38, 69.64), ("Bir", 70.32, 70.42), ("tane", 70.42, 70.72), ("çalışma", 70.72, 71.23), ("masası", 71.23, 71.66), ("olsun", 71.66, 72.00),
    ("buraya.", 72.00, 72.48), ("Tamam.", 72.86, 73.30), ("Yazma", 73.68, 74.36), ("masası", 74.36, 75.64), ("olsun", 75.64, 75.96), ("burada.", 75.96, 76.38),
    ("Yatağım", 76.74, 77.40), ("da", 77.40, 77.54), ("değişsin", 77.54, 77.92), ("mesela.", 77.92, 78.18), ("Tamam.", 78.66, 79.16), ("Bu", 79.45, 79.86),
    ("oyuncaklar", 79.86, 80.58), ("hep", 80.58, 80.78), ("kırık.", 80.78, 81.32), ("Ben", 81.40, 81.88), ("de", 81.88, 82.02), ("kırık", 82.02, 82.38),
    ("kırık", 82.38, 82.70), ("oynadım.", 82.70, 83.12), ("Baban", 85.14, 85.92), ("peki,", 85.92, 86.70), ("senin", 86.70, 87.00), ("her", 87.00, 87.16),
    ("istediğini", 87.16, 87.60), ("alıyor", 87.60, 87.88), ("mu?", 87.88, 88.04), ("Görüşmüyoruz", 89.32, 90.10), ("ki.", 90.10, 90.28),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.54, "Benim [annem babam] olmadığı için,"),
    (1.56, 3.42, "benim okulumdaki herkes,"),
    (3.5, 6.16, "çocukları [oyun alanına] götürüyor annesi;"),
    (6.17, 7.58, "ama [tek ben] gidemiyorum,"),
    (7.59, 9.3, "annem babam [olmadığı için.]"),
    (11.1, 12.9, "Abin [seni götürsün mü?]"),
    (13.2, 14.0, "[Olur.]"),
    (14.1, 15.7, "Gel, bir [sarılayım] sana, gel."),
    (17.9, 21.6, "Sen çok güzel, sen [çok güzel] bir çocuksun."),
    (27.4, 31.05, "Benim annemle babam [ayrı] aslında."),
    (31.08, 32.7, "[Okula] gidiyor musun?"),
    (32.85, 34.2, "Hı hı, [birinci sınıf.]"),
    (34.3, 35.7, "[Derslerin] nasıl?"),
    (36.5, 37.35, "Çok [zor.]"),
    (37.5, 38.65, "Zor mu?"),
    (38.7, 39.66, "Çok [zor!]"),
    (39.68, 41.6, "Nasıl [ödev] veriyorlar ya!"),
    (42.1, 44.8, "Yapıyorsun, sen [başarırsın] ama; ben sana inanıyorum."),
    (44.82, 47.52, "Evet, bir de çok hızlı yazarım ve [çok güzel] yazarım."),
    (47.53, 50.1, "Çok özenerek; hep [yıldız] alırım ben."),
    (50.12, 53.4, "Peki, daha da [başarılı] olman için ben sana ne yapabilirim?"),
    (56.5, 58.2, "[Odanı] mı düzelteceğim?"),
    (58.3, 59.42, "Odanı [düzelteceğim.]"),
    (59.44, 61.48, "Odanı böyle [çok güzel] bir oda yapacağım."),
    (61.5, 63.2, "Odada [ne olsun] istersin?"),
    (63.45, 68.15, "Duvarlarda böyle yapıştırıcı, böyle [bebekli] olsun;"),
    (68.2, 69.8, "[lamba] bebekli olsun."),
    (70.0, 72.6, "Bir tane [çalışma masası] olsun buraya."),
    (72.7, 73.45, "Tamam."),
    (73.6, 76.5, "[Yazma masası] olsun burada."),
    (76.7, 78.35, "[Yatağım] da değişsin mesela."),
    (78.55, 79.3, "Tamam."),
    (79.45, 81.39, "Bu [oyuncaklar] hep kırık."),
    (81.4, 83.3, "Ben de [kırık kırık] oynadım."),
    (85.0, 88.2, "Baban peki, senin her istediğini [alıyor mu?]"),
    (89.2, 90.6, "[Görüşmüyoruz] ki."),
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
