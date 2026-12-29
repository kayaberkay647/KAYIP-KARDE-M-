#!/usr/bin/env python3
"""YAĞMURU DURDURAN GİZLİ GÜNAH — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hz. Musa’nın kavmi yağmursuz kalır; kırk yıldır günah işleyen bir kişi yüzünü örtüp gizlice tövbe edince yağmur yağar. Hz. Musa yalnız arkadan ve nurla gösterildi, tövbe edenin yüzü hiç açılmadı. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 85.4           # kaynak 85.6 sn
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 87.1     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.3, 'vuus', 0.1), (1.6, 'yuksel', 0.12), (7.0, 'ruzgar', 2.0, 0.14), (15.0, 'derin', 0.1), (19.4, 'billur', 0.18), (24.0, 'yuksel', 0.14), (27.1, 'in', 0.1), (32.4, 'yuksel', 0.14), (35.2, 'kalp', 0.2), (36.2, 'kalp', 0.2), (38.0, 'vuus', 0.14), (43.0, 'billur', 0.16), (47.0, 'damla', 0.24), (52.2, 'ruzgar', 2.4, 0.18), (54.9, 'damla', 0.26), (55.3, 'damla', 0.22), (55.7, 'damla', 0.22), (56.6, 'ugultu', 9.0, 0.05), (61.7, 'billur', 0.16), (65.0, 'billur', 0.2), (71.0, 'vuus', 0.12), (72.6, 'billur', 0.18), (77.7, 'billur', 0.18), (80.8, 'vuus', 0.14), (83.8, 'billur', 0.2)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Allah,", 0.00, 0.16), ("Hz.", 0.16, 0.42), ("Musa’ya", 0.60, 1.14), ("dedi", 1.14, 1.30), ("ki:", 1.30, 1.54), ("“Ey", 1.54, 1.78),
    ("Musa,", 1.78, 2.42), ("kavminin", 2.42, 3.00), ("içinde", 3.00, 3.28), ("kırk", 3.28, 3.84), ("yıldır", 3.84, 4.44), ("bana", 4.47, 4.62),
    ("isyan", 4.62, 5.14), ("eden", 5.14, 5.30), ("günahkâr", 5.30, 5.94), ("birisi", 5.94, 6.36), ("var.", 6.36, 6.56), ("O", 6.70, 6.80),
    ("aranızdan", 6.80, 7.44), ("çıkmadıkça", 7.44, 8.24), ("yağmur", 8.24, 8.88), ("yağdırmayacağım.", 8.88, 9.72), ("Kavmini", 9.86, 10.30), ("bir", 10.30, 10.42),
    ("yerde", 10.42, 10.72), ("topla", 10.72, 11.18), ("ve", 11.18, 11.50), ("onlara", 11.50, 12.04), ("tebliğ", 12.04, 12.62), ("et.”", 12.62, 12.74),
    ("Hz.", 12.92, 13.06), ("Musa", 13.20, 13.56), ("dedi", 13.56, 13.74), ("ki:", 13.74, 14.00), ("“Yâ", 14.01, 14.22), ("Rabbi,", 14.22, 14.60),
    ("yetmiş", 14.60, 15.04), ("bin", 15.04, 15.38), ("kişi", 15.38, 15.60), ("benim", 15.60, 15.86), ("sesimi", 15.86, 16.32), ("aynı", 16.32, 16.56),
    ("anda", 16.56, 16.76), ("nasıl", 16.76, 16.98), ("duysun?”", 16.98, 17.44), ("Allah", 17.54, 17.78), ("dedi", 17.78, 18.04), ("ki:", 18.04, 18.20),
    ("“Sen", 18.21, 18.42), ("onları", 18.42, 18.88), ("topla,", 18.88, 19.30), ("ben", 19.30, 19.62), ("hepsine", 19.62, 20.20), ("senin", 20.20, 20.40),
    ("sesini", 20.40, 20.84), ("duyuracağım.”", 20.84, 21.36), ("Hz.", 21.52, 21.70), ("Musa", 21.82, 22.22), ("kavmini", 22.22, 22.84), ("topladı", 22.84, 23.20),
    ("ve", 23.20, 23.38), ("dedi", 23.38, 23.58), ("ki:", 23.58, 23.84), ("“Ey", 23.85, 24.12), ("Allah’a", 24.12, 24.82), ("kırk", 24.82, 25.04),
    ("yıldır", 25.04, 25.50), ("isyan", 25.50, 25.94), ("eden,", 25.94, 26.12), ("çık", 26.12, 26.36), ("aramızdan.”", 26.36, 26.94), ("Herkes", 27.00, 27.32),
    ("yanındakine", 27.32, 27.92), ("bakmaya", 27.92, 28.32), ("başladı.", 28.32, 28.74), ("Kendisini", 28.74, 29.26), ("bilen", 29.26, 29.68), ("o", 29.68, 29.84),
    ("kişi", 29.84, 30.06), ("başkasının", 30.06, 30.74), ("çıkmasını", 30.74, 31.28), ("bekledi.", 31.28, 31.76), ("Hz.", 31.80, 32.16), ("Musa", 32.16, 32.48),
    ("tekrar", 32.48, 32.76), ("seslendi.", 32.76, 33.54), ("O", 33.64, 33.78), ("günahkâr", 33.78, 34.22), ("adam,", 34.22, 34.70), ("bahsedilen", 34.70, 35.50),
    ("kişinin", 35.50, 35.96), ("kendisi", 35.96, 36.58), ("olduğunu", 36.58, 36.86), ("anladı.", 36.86, 37.34), ("Elbisesiyle", 37.56, 38.20), ("başını", 38.20, 38.64),
    ("örttü", 38.64, 39.12), ("ve", 39.13, 39.26), ("Allah’a", 39.26, 39.80), ("dua", 39.80, 39.94), ("etti.", 39.94, 40.26), ("“Ey", 40.44, 40.54),
    ("Rabbim,", 40.54, 41.08), ("kırk", 41.08, 41.28), ("yıldır", 41.28, 41.90), ("günah", 41.90, 42.30), ("işledim", 42.30, 42.84), ("ama", 42.84, 43.14),
    ("sen", 43.14, 43.44), ("gizledin.", 43.44, 44.06), ("Bugün", 44.12, 44.34), ("mü", 44.34, 44.58), ("beni", 44.58, 44.76), ("ifşa", 44.76, 45.08),
    ("edeceksin?", 45.08, 45.54), ("Allah’ım,", 45.80, 46.32), ("bütün", 46.32, 46.58), ("günahlarımdan", 46.58, 47.44), ("tövbe", 47.44, 47.86), ("ediyorum.", 47.86, 48.16),
    ("Yağmurunu", 48.38, 48.94), ("yağdır", 48.94, 49.32), ("ve", 49.32, 49.48), ("ne", 49.48, 49.70), ("olur", 49.70, 49.94), ("benim", 49.94, 50.30),
    ("bu", 50.30, 50.56), ("günahımı", 50.56, 51.06), ("ifşa", 51.06, 51.60), ("etme.”", 51.60, 51.98), ("O", 52.14, 52.22), ("an", 52.22, 52.40),
    ("dört", 52.40, 52.80), ("bir", 52.80, 52.94), ("taraftan", 52.94, 53.56), ("bulutlar", 53.56, 54.04), ("toplandı", 54.04, 54.66), ("ve", 54.66, 54.78),
    ("bir", 54.78, 54.92), ("anda", 54.92, 55.12), ("yağmur", 55.12, 55.60), ("yağmaya", 55.60, 55.98), ("başladı.", 55.98, 56.44), ("Hz.", 56.44, 56.78),
    ("Musa", 56.88, 57.24), ("dedi", 57.24, 57.46), ("ki:", 57.46, 57.64), ("“Ey", 57.64, 57.82), ("Rabbim,", 57.82, 58.38), ("yağmuru", 58.38, 58.94),
    ("verdin", 58.94, 59.40), ("ama", 59.40, 59.58), ("o", 59.58, 59.72), ("kişi", 59.72, 59.88), ("ortaya", 59.88, 60.26), ("çıkmadı.”", 60.26, 60.74),
    ("Allah", 60.84, 61.14), ("dedi", 61.14, 61.38), ("ki:", 61.38, 61.60), ("“Yâ", 61.60, 61.74), ("Musa,", 61.74, 62.26), ("kimin", 62.26, 62.68),
    ("için", 62.68, 62.90), ("yağmuru", 62.90, 63.44), ("kestiysem,", 63.44, 64.18), ("yine", 64.18, 64.54), ("onun", 64.54, 65.00), ("için", 65.00, 65.36),
    ("yağmuru", 65.36, 65.88), ("yağdırdım.”", 65.88, 66.40), ("Hz.", 66.46, 66.68), ("Musa", 66.78, 67.18), ("dedi", 67.18, 67.36), ("ki:", 67.36, 67.58),
    ("“Ey", 67.58, 67.78), ("Rabbim,", 67.78, 68.30), ("o", 68.30, 68.44), ("kişi", 68.44, 68.68), ("kimdir,", 68.68, 69.10), ("görmek", 69.10, 69.52),
    ("istiyorum.”", 69.52, 69.90), ("Allah", 70.08, 70.40), ("dedi", 70.40, 70.64), ("ki:", 70.64, 70.92), ("“Günah", 70.92, 71.38), ("işlerken", 71.38, 71.88),
    ("onu", 71.88, 72.06), ("gizledim.", 72.06, 72.72), ("Tövbe", 72.72, 73.06), ("ettikten", 73.06, 73.46), ("sonra", 73.46, 73.76), ("mı", 73.76, 73.90),
    ("onu", 73.90, 74.00), ("ifşa", 74.00, 74.30), ("edeceğim?”", 74.30, 74.64), ("Rabbim", 74.76, 75.26), ("bütün", 75.26, 75.64), ("günahlarımızı", 75.64, 76.50),
    ("Settâr", 76.50, 77.20), ("ismiyle", 77.20, 77.68), ("örtsün,", 77.68, 78.38), ("gizlesin.", 78.38, 79.12), ("Mümin", 79.20, 79.58), ("kardeşinin", 79.58, 80.32),
    ("kusurunu,", 80.32, 80.94), ("günahını", 81.02, 81.52), ("örtenin", 81.52, 82.18), ("Allah", 82.18, 82.54), ("da", 82.54, 82.90), ("din", 82.90, 83.30),
    ("gününde", 83.30, 83.78), ("kusurunu", 83.78, 84.56), ("örter.", 84.56, 85.06),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.5, "Allah, [Hz. Musa’ya] dedi ki:"),
    (1.51, 4.46, "“Ey Musa, kavminin içinde [kırk yıldır]"),
    (4.47, 6.56, "bana isyan eden [günahkâr] birisi var."),
    (6.64, 8.22, "O aranızdan [çıkmadıkça]"),
    (8.24, 9.74, "[yağmur] yağdırmayacağım."),
    (9.84, 12.78, "Kavmini bir yerde topla ve onlara [tebliğ et.”]"),
    (12.88, 14.0, "Hz. Musa [dedi ki:]"),
    (14.01, 17.46, "“Yâ Rabbi, [yetmiş bin kişi] benim sesimi aynı anda nasıl duysun?”"),
    (17.52, 18.2, "Allah [dedi ki:]"),
    (18.21, 19.29, "“Sen onları [topla,]"),
    (19.3, 21.38, "ben hepsine senin sesini [duyuracağım.”]"),
    (21.48, 23.84, "Hz. Musa [kavmini topladı] ve dedi ki:"),
    (23.85, 26.96, "“Ey Allah’a kırk yıldır isyan eden, [çık aramızdan.”]"),
    (27.0, 28.72, "Herkes [yanındakine] bakmaya başladı."),
    (28.74, 31.76, "Kendisini bilen o kişi [başkasının] çıkmasını bekledi."),
    (31.8, 33.56, "Hz. Musa [tekrar] seslendi."),
    (33.62, 37.36, "O günahkâr adam, bahsedilen kişinin [kendisi olduğunu] anladı."),
    (37.54, 39.12, "Elbisesiyle [başını örttü]"),
    (39.13, 40.3, "ve Allah’a [dua etti.]"),
    (40.42, 42.82, "“Ey Rabbim, kırk yıldır [günah] işledim"),
    (42.84, 44.08, "ama sen [gizledin.]"),
    (44.1, 45.6, "Bugün mü beni [ifşa] edeceksin?"),
    (45.78, 48.2, "Allah’ım, bütün günahlarımdan [tövbe] ediyorum."),
    (48.36, 49.92, "Yağmurunu [yağdır] ve ne olur"),
    (49.94, 52.02, "benim bu günahımı [ifşa etme.”]"),
    (52.12, 54.64, "O an [dört bir taraftan] bulutlar toplandı"),
    (54.66, 56.42, "ve bir anda [yağmur] yağmaya başladı."),
    (56.44, 57.63, "Hz. Musa [dedi ki:]"),
    (57.64, 60.76, "“Ey Rabbim, yağmuru verdin ama [o kişi] ortaya çıkmadı.”"),
    (60.82, 61.59, "Allah [dedi ki:]"),
    (61.6, 64.16, "“Yâ Musa, kimin için yağmuru [kestiysem,]"),
    (64.18, 66.42, "yine [onun için] yağmuru yağdırdım.”"),
    (66.44, 67.56, "Hz. Musa [dedi ki:]"),
    (67.58, 69.94, "“Ey Rabbim, [o kişi kimdir,] görmek istiyorum.”"),
    (70.06, 70.9, "Allah [dedi ki:]"),
    (70.92, 72.7, "“Günah işlerken onu [gizledim.]"),
    (72.72, 74.68, "Tövbe ettikten sonra mı onu [ifşa edeceğim?”]"),
    (74.74, 77.66, "Rabbim bütün günahlarımızı [Settâr] ismiyle"),
    (77.68, 79.14, "[örtsün,] gizlesin."),
    (79.18, 82.16, "Mümin kardeşinin kusurunu, günahını [örtenin]"),
    (82.18, 83.76, "Allah da [din gününde]"),
    (83.78, 85.1, "[kusurunu] örter."),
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
