#!/usr/bin/env python3
"""BU UÇAK NEREYE GİDİYOR? — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir uçağa binmişsin; bir kapıdan yolcu alıyorlar, öteki kapıdan yolcu indiriyorlar, sana da tablet uzatıp "eğlen" diyorlar. Uçak dünyadır: ben kimim, nereden geldim, nereye gidiyorum? Uçakta, bulutların üstünde, uzayda ve seher vakti kırda geçer. Mahşer yalnız ışık ve uzak karaltılarla anlatılır. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 59.4           # kaynak 60.1 sn; son söz 59.0'da biter
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 60.8     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.1, 'ugultu', 2.4, 0.22), (1.3, 'vuus', 0.3), (2.5, 'vuus', 0.25), (2.8, 'derin', 0.35), (3.0, 'ruzgar', 1.2, 0.35), (3.9, 'vuus', 0.3), (4.2, 'billur', 0.3), (6.0, 'vuus', 0.3), (6.4, 'derin', 0.35), (7.2, 'vuus', 0.3), (7.6, 'ruzgar', 1.8, 0.3), (9.3, 'vuus', 0.25), (10.6, 'cik', 0.35), (11.9, 'vuus', 0.2), (12.2, 'billur', 0.25), (13.8, 'vuus', 0.3), (16.0, 'derin', 0.4), (16.6, 'yuksel', 0.35), (18.2, 'vuus', 0.3), (18.4, 'ugultu', 2.0, 0.25), (20.4, 'billur', 0.4), (22.6, 'vuus', 0.3), (23.0, 'cik', 0.3), (23.6, 'cik', 0.3), (24.2, 'cik', 0.3), (24.5, 'vuus', 0.3), (25.4, 'derin', 0.5), (27.4, 'vuus', 0.3), (29.9, 'vuus', 0.25), (32.6, 'vuus', 0.25), (34.8, 'vuus', 0.3), (39.3, 'vuus', 0.25), (41.7, 'vuus', 0.3), (43.5, 'vuus', 0.3), (43.8, 'ruzgar', 2.0, 0.25), (45.7, 'vuus', 0.25), (48.1, 'vuus', 0.25), (48.8, 'derin', 0.45), (49.7, 'vuus', 0.3), (50.0, 'ruzgar', 2.0, 0.3), (52.1, 'yuksel', 0.35), (55.1, 'vuus', 0.3), (57.3, 'vuus', 0.25), (57.8, 'billur', 0.4), (59.2, 'yuksel', 0.45)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Düşün,", 0.00, 0.22), ("bir", 0.22, 0.34), ("gün", 0.34, 0.48), ("uçağa", 0.48, 0.76), ("binmişsin.", 0.76, 1.18), ("Etrafı", 1.36, 1.94),
    ("seyrediyorsun.", 1.94, 2.40), ("Kapıyı", 2.64, 3.10), ("açmışlar.", 3.10, 3.80), ("Uçak", 3.88, 4.36), ("havadayken", 4.36, 4.82), ("birilerini", 4.82, 5.34),
    ("içeri", 5.34, 5.64), ("alıyorlar.", 5.64, 5.90), ("Diğer", 6.12, 6.34), ("kapıyı", 6.34, 6.66), ("da", 6.66, 6.76), ("açmışlar.", 6.76, 7.34),
    ("Uçaktan", 7.36, 7.86), ("birilerini", 7.86, 8.26), ("sırayla", 8.26, 8.62), ("aşağı", 8.62, 8.84), ("atıyorlar.", 8.84, 9.14), ("O", 9.36, 9.44),
    ("esnada", 9.44, 9.76), ("da", 9.76, 9.88), ("hostes", 9.88, 10.18), ("geliyor:", 10.18, 10.36), ("“Buyurun", 10.68, 10.94), ("efendim,", 10.94, 11.12),
    ("tabletiniz.", 11.12, 11.76), ("Oyun", 11.98, 12.30), ("oynayın,", 12.30, 12.70), ("film", 12.70, 12.88), ("izleyin,", 12.88, 13.32), ("eğlenin.”", 13.32, 13.66),
    ("diyor.", 13.66, 13.80), ("Eğlenebilir", 13.88, 14.18), ("misin", 14.18, 14.34), ("böyle", 14.34, 14.54), ("bir", 14.54, 14.70), ("durumda?", 14.70, 14.94),
    ("Mümkün", 15.10, 15.62), ("değil,", 15.62, 15.78), ("değil", 15.78, 15.92), ("mi?", 15.92, 16.00), ("Bakın,", 16.12, 16.70), ("bir", 16.70, 16.92),
    ("anda", 16.92, 17.28), ("gözümüzü", 17.28, 17.96), ("açtık", 17.96, 18.28), ("ve", 18.30, 18.44), ("bir", 18.44, 18.52), ("uçağa", 18.52, 18.92),
    ("bindirildik.", 18.92, 19.46), ("Uçağın", 19.95, 20.41), ("hızı", 20.41, 20.74), ("saatte", 20.74, 21.20), ("108", 21.20, 21.46), ("bin", 21.46, 21.72),
    ("kilometre.", 21.72, 22.44), ("Dakikalar", 22.68, 23.26), ("seni", 23.26, 23.48), ("ölüme", 23.48, 23.92), ("gönderiyor.", 23.92, 24.38), ("Bir", 24.56, 24.94),
    ("anda", 24.94, 25.36), ("kolundan", 25.36, 26.50), ("tutup", 26.50, 26.74), ("aşağı", 26.74, 26.96), ("atacaklar.", 26.96, 27.40), ("İnsan:", 27.46, 28.04),
    ("“Ben", 28.04, 28.26), ("kimim?", 28.26, 28.72), ("Nereden", 29.00, 29.58), ("geldim?", 29.58, 29.90), ("Nereye", 30.00, 30.18), ("gideceğim?", 30.18, 30.60),
    ("Yani", 30.60, 30.80), ("şu", 30.80, 30.98), ("kapıdan", 30.98, 31.24), ("aşağı", 31.24, 31.54), ("atanları", 31.54, 31.94), ("neden", 31.94, 32.18),
    ("atıyorlar?”", 32.18, 32.64), ("demesi", 32.64, 33.34), ("gerekir", 33.34, 33.88), ("mi?", 33.88, 33.98), ("Gerekmez", 34.06, 34.72), ("mi?", 34.72, 34.82),
    ("“Uçağa", 34.92, 35.42), ("bindin;", 35.42, 35.72), ("hemşerim,", 35.80, 36.36), ("nereden", 36.36, 36.90), ("bindin?”", 36.90, 37.20), ("“Bilmiyorum.”", 37.20, 37.50),
    ("“E,", 37.86, 38.18), ("nereye", 38.18, 38.48), ("gideceksin?”", 38.48, 38.88), ("“Bilmiyorum.”", 38.88, 39.22), ("Bu", 39.34, 39.52), ("adamı", 39.52, 39.82),
    ("nereye", 39.82, 40.00), ("kaldırırlar?", 40.00, 40.46), ("Tımarhaneye", 40.56, 41.28), ("kaldırırlar.", 41.28, 41.82), ("Bakın,", 41.86, 42.10), ("dünyanın", 42.10, 42.54),
    ("sultanı", 42.54, 43.08), ("da", 43.08, 43.13), ("olsanız,", 43.10, 43.56), ("toprağın", 43.56, 44.46), ("altında", 44.46, 45.08), ("çürüyüp", 45.08, 45.78),
    ("hepsine", 45.78, 46.34), ("veda", 46.34, 46.72), ("edeceğiniz", 46.72, 47.24), ("bir", 47.24, 47.40), ("hayatı", 47.40, 47.88), ("düşünmek,", 47.88, 48.24),
    ("bütün", 48.24, 48.46), ("sultanlığın", 48.46, 49.04), ("sonu", 49.04, 49.30), ("demektir.", 49.30, 49.68), ("Bu", 49.76, 49.96), ("uçaktan", 49.96, 50.86),
    ("atıldıktan", 50.86, 51.74), ("sonra", 51.74, 52.24), ("Allah'ın", 52.24, 53.06), ("soracağı", 53.06, 53.94), ("bir", 53.94, 54.08), ("hesap", 54.08, 54.58),
    ("diyarı", 54.58, 54.86), ("var.", 54.86, 55.06), ("Tam", 55.24, 55.60), ("oraya", 55.60, 56.08), ("hazırlık", 56.08, 57.00), ("yapmak", 57.00, 57.48),
    ("aklın", 57.48, 58.38), ("gereğidir", 58.38, 58.80), ("işte.", 58.80, 59.04),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.3, "Düşün, bir gün [uçağa] binmişsin."),
    (1.34, 2.6, "Etrafı [seyrediyorsun.]"),
    (2.62, 3.8, "[Kapıyı] açmışlar."),
    (3.86, 6.08, "Uçak havadayken birilerini [içeri] alıyorlar."),
    (6.1, 7.3, "[Diğer kapıyı] da açmışlar."),
    (7.34, 9.28, "Uçaktan birilerini sırayla [aşağı] atıyorlar."),
    (9.36, 10.6, "O esnada da [hostes] geliyor:"),
    (10.66, 11.96, "“Buyurun efendim, [tabletiniz.]"),
    (11.97, 13.87, "Oyun oynayın, film izleyin, [eğlenin.”] diyor."),
    (13.88, 15.08, "[Eğlenebilir misin] böyle bir durumda?"),
    (15.09, 16.1, "Mümkün [değil,] değil mi?"),
    (16.12, 18.2, "Bakın, bir anda [gözümüzü açtık]"),
    (18.3, 19.94, "ve bir uçağa [bindirildik.]"),
    (19.95, 22.6, "Uçağın hızı saatte [108 bin] kilometre."),
    (22.66, 24.5, "[Dakikalar] seni ölüme gönderiyor."),
    (24.54, 27.42, "Bir anda [kolundan] tutup aşağı atacaklar."),
    (27.44, 28.96, "İnsan: “Ben [kimim?]"),
    (28.98, 29.96, "[Nereden] geldim?"),
    (29.98, 31.22, "[Nereye] gideceğim? Yani şu kapıdan"),
    (31.23, 32.6, "aşağı atanları [neden] atıyorlar?”"),
    (32.62, 34.0, "demesi gerekir mi?"),
    (34.02, 34.88, "[Gerekmez mi?]"),
    (34.9, 37.18, "“Uçağa bindin; hemşerim, [nereden] bindin?”"),
    (37.19, 37.76, "“Bilmiyorum.”"),
    (37.84, 38.86, "“E, [nereye] gideceksin?”"),
    (38.87, 39.32, "“Bilmiyorum.”"),
    (39.32, 40.5, "Bu adamı [nereye] kaldırırlar?"),
    (40.54, 41.7, "[Tımarhaneye] kaldırırlar."),
    (41.84, 43.5, "Bakın, dünyanın [sultanı] da olsanız,"),
    (43.54, 45.7, "toprağın altında çürüyüp"),
    (45.74, 48.18, "hepsine [veda] edeceğiniz bir hayatı düşünmek,"),
    (48.22, 49.72, "bütün sultanlığın [sonu] demektir."),
    (49.74, 52.2, "Bu uçaktan atıldıktan sonra"),
    (52.22, 55.1, "Allah'ın soracağı bir [hesap diyarı] var."),
    (55.2, 57.4, "Tam oraya [hazırlık] yapmak"),
    (57.44, 59.2, "[aklın gereğidir] işte."),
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
