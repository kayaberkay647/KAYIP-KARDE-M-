#!/usr/bin/env python3
"""BİR ELMANIN HAKKI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Dereden gelen elmayı ısıran bir gencin helallik için verdiği mücadele ve elmanın sahibinin kızı. Tarihî havada geçer. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 59.0           # kaynak 66.8 sn; son söz 58.9'da biter, sonrası yalnız logo
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 61.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(2.2, 'billur', 0.3), (3.3, 'tik', 0.4), (4.4, 'derin', 0.35), (6.9, 'yuksel', 0.25), (13.4, 'derin', 0.3), (18.5, 'billur', 0.3), (19.1, 'yuksel', 0.3), (24.3, 'derin', 0.3), (27.5, 'tik', 0.3), (27.9, 'tik', 0.3), (28.4, 'tik', 0.3), (34.9, 'yuksel', 0.3), (38.7, 'vuus', 0.3), (39.6, 'vuus', 0.3), (51.3, 'billur', 0.45), (52.9, 'yuksel', 0.3), (55.3, 'billur', 0.25), (57.2, 'billur', 0.25), (59.3, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Şimdi", 0.00, 0.12), ("bir", 0.12, 0.28), ("gün", 0.28, 0.40), ("adamın", 0.40, 0.68), ("bir", 0.68, 0.73), ("tanesi", 0.72, 1.02),
    ("tam", 1.02, 1.14), ("derenin", 1.14, 1.54), ("kenarında", 1.54, 1.86), ("yürürken", 1.86, 2.18), ("bir", 2.18, 2.37), ("elma", 2.37, 2.61),
    ("buluyor.", 2.61, 3.04), ("Bir", 3.14, 3.20), ("ısırık", 3.20, 3.52), ("atıyor;", 3.52, 3.80), ("atar", 3.86, 4.16), ("atmaz:", 4.16, 4.42),
    ("“Ya", 4.42, 4.60), ("bu", 4.60, 4.73), ("elma", 4.73, 4.95), ("kimin?", 4.95, 5.27), ("Ben", 5.34, 5.48), ("haram", 5.48, 5.68),
    ("mı", 5.68, 5.78), ("yedim?”", 5.78, 6.05), ("Dereyi", 6.14, 6.30), ("takip", 6.30, 6.66), ("ediyor.", 6.66, 6.80), ("Bakıyor,", 6.84, 7.25),
    ("orada", 7.25, 7.52), ("pîr-i", 7.52, 7.79), ("fânî,", 7.79, 8.06), ("yaşlı", 8.06, 8.33), ("bir", 8.33, 8.51), ("adam.", 8.51, 8.78),
    ("Adama", 8.96, 9.27), ("yanaşıyor:", 9.27, 9.84), ("“Akarsudan", 9.84, 10.41), ("elma", 10.54, 10.74), ("geldi,", 10.74, 10.96), ("ben", 11.04, 11.12),
    ("de", 11.12, 11.18), ("ısırdım", 11.18, 11.60), ("bilmeden.", 11.60, 11.88), ("Elma", 11.98, 12.15), ("da", 12.15, 12.25), ("senindir,", 12.25, 12.58),
    ("hakkını", 12.58, 12.85), ("helal", 12.85, 13.05), ("et.”", 13.05, 13.22), ("Demiş", 13.40, 13.58), ("ki:", 13.58, 13.70), ("“Ben", 13.72, 13.80),
    ("bunu", 13.80, 13.96), ("kolay", 13.96, 14.14), ("helal", 14.14, 14.42), ("etmem.", 14.42, 14.70), ("Bilmem", 14.74, 15.01), ("kaç", 15.01, 15.17),
    ("ay", 15.17, 15.29), ("hizmetimde", 15.29, 15.72), ("çalışacaksın.”", 15.72, 16.30), ("Allah", 16.44, 16.69), ("Allah!", 16.69, 16.97), ("Adam", 16.97, 17.18),
    ("“Yapma,", 17.18, 17.51), ("etme”", 17.51, 17.75), ("diyor", 17.75, 18.00), ("ama", 18.12, 18.32), ("sonunda", 18.38, 18.56), ("“Tamam”", 18.56, 18.78),
    ("diyor.", 18.78, 19.00), ("Mühlet", 19.12, 19.62), ("doluyor.", 19.62, 19.74), ("Gidiyor", 19.92, 20.38), ("adamın", 20.38, 20.79), ("yanına:", 20.79, 21.25),
    ("“Artık", 21.38, 21.56), ("hakkını", 21.56, 21.86), ("helal", 21.86, 22.04), ("etsen", 22.04, 22.20), ("de", 22.20, 22.32), ("ben", 22.32, 22.42),
    ("gitsem.”", 22.42, 22.72), ("Adam", 22.72, 23.01), ("“Olmaz”", 23.01, 23.48), ("diyor,", 23.48, 23.89), ("“sana", 24.00, 24.21), ("bir", 24.21, 24.34),
    ("şartım", 24.34, 24.58), ("daha", 24.58, 24.75), ("var.”", 24.75, 24.96), ("“E", 25.06, 25.19), ("ne", 25.19, 25.32), ("yapayım", 25.32, 25.67),
    ("başka,", 25.67, 25.97), ("söyle!”", 25.97, 26.32), ("“Benim", 26.48, 26.64), ("bir", 26.64, 26.78), ("kızım", 26.78, 27.00), ("var:", 27.00, 27.18),
    ("kördür,", 27.50, 27.86), ("sağırdır,", 27.86, 28.38), ("topaldır.", 28.42, 28.92), ("Onunla", 29.00, 29.26), ("evlendiğin", 29.26, 29.66), ("anda", 29.66, 29.84),
    ("bu", 29.84, 29.95), ("işi", 29.95, 30.10), ("çözerim,", 30.10, 30.43), ("sana", 30.56, 30.72), ("hakkımı", 30.72, 30.97), ("helal", 30.97, 31.16),
    ("ederim.”", 31.16, 31.44), ("“Yapma,", 31.56, 31.88), ("etme!", 31.88, 32.12), ("Bak,", 32.20, 32.47), ("bir", 32.47, 32.69), ("elmanın", 32.69, 33.12),
    ("ısırığı", 33.12, 33.55), ("bu…”", 33.55, 33.82), ("“Olmaz.”", 33.96, 34.20), ("“Tamam”", 34.36, 34.52), ("diyor.", 34.52, 34.72), ("Adam,", 34.82, 35.18),
    ("kadını", 35.18, 35.70), ("görmeden", 35.70, 36.20), ("nikâhlanıyor.", 36.20, 36.90), ("Daha", 36.96, 37.06), ("sonra", 37.06, 37.28), ("tam", 37.28, 37.48),
    ("odaya", 37.48, 37.76), ("girecek,", 37.76, 38.08), ("eşi", 38.08, 38.34), ("orada…", 38.34, 38.50), ("Girmesiyle", 38.70, 39.30), ("çıkması", 39.30, 39.74),
    ("bir", 39.74, 39.96), ("oluyor.", 39.96, 40.39), ("O", 40.54, 40.63), ("yaşlı", 40.63, 40.91), ("adam,", 40.91, 41.18), ("kızın", 41.18, 41.46),
    ("babası", 41.46, 41.78), ("soruyor:", 41.78, 42.19), ("“Ne", 42.34, 42.49), ("oldu,", 42.49, 42.72), ("niye", 42.72, 42.90), ("çıktın?”", 42.90, 43.24),
    ("“Vallahi", 43.36, 43.72), ("içerideki,", 43.72, 44.17), ("anlattığın", 44.17, 44.61), ("kız", 44.61, 44.77), ("değil.", 44.77, 45.05), ("Bir", 45.22, 45.38),
    ("elma", 45.38, 45.59), ("için", 45.59, 45.79), ("başıma", 45.79, 46.08), ("neler", 46.08, 46.32), ("açtın!", 46.32, 46.61), ("Bir", 46.74, 46.90),
    ("de", 46.90, 47.02), ("yanlış", 47.02, 47.30), ("kızla", 47.30, 47.53), ("evlenirsek", 47.53, 47.97), ("bırakmazsın.", 47.97, 48.49), ("Sen", 48.66, 48.85),
    ("dedin", 48.85, 49.12), ("ki:", 49.12, 49.31), ("Kız", 49.31, 49.49), ("kördür,", 49.49, 49.86), ("kız", 49.98, 50.16), ("sağırdır,", 50.16, 50.58),
    ("kız", 50.60, 50.74), ("topaldır.", 50.74, 51.20), ("Vallahi", 51.24, 51.60), ("içerideki", 51.60, 52.06), ("ay", 52.06, 52.20), ("parçası!”", 52.20, 52.65),
    ("Diyor", 52.78, 52.84), ("ki:", 52.84, 52.98), ("“Ben", 52.98, 53.12), ("dedim", 53.12, 53.36), ("ki,", 53.36, 53.54), ("kızım", 53.54, 53.80),
    ("kördür:", 53.80, 54.40), ("harama", 54.40, 54.82), ("bakmamış.", 54.82, 55.32), ("Kızım", 55.32, 55.78), ("sağırdır:", 55.78, 56.24), ("harama", 56.32, 56.70),
    ("sağırdır.", 56.70, 57.18), ("Kızım", 57.22, 57.46), ("topaldır:", 57.46, 58.00), ("harama", 58.02, 58.40), ("yürümemiş.”", 58.40, 58.90),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.0, "Şimdi bir gün adamın bir tanesi"),
    (1.02, 2.16, "tam [derenin] kenarında yürürken"),
    (2.18, 3.1, "bir [elma] buluyor."),
    (3.14, 4.4, "Bir [ısırık] atıyor; atar atmaz:"),
    (4.42, 5.32, "“Ya bu elma kimin?"),
    (5.34, 6.1, "Ben [haram] mı yedim?”"),
    (6.14, 6.82, "[Dereyi] takip ediyor."),
    (6.84, 8.9, "Bakıyor, orada pîr-i fânî, [yaşlı] bir adam."),
    (8.96, 10.5, "Adama yanaşıyor: “Akarsudan"),
    (10.54, 11.94, "elma geldi, ben de ısırdım [bilmeden]."),
    (11.98, 13.3, "Elma da senindir, hakkını [helal et].”"),
    (13.4, 14.7, "Demiş ki: “Ben bunu [kolay] helal etmem."),
    (14.74, 16.4, "Bilmem kaç ay [hizmetimde] çalışacaksın.”"),
    (16.44, 18.1, "Allah Allah! Adam “Yapma, etme” diyor"),
    (18.12, 19.08, "ama sonunda “[Tamam]” diyor."),
    (19.12, 19.88, "Mühlet [doluyor]."),
    (19.92, 21.34, "Gidiyor adamın yanına:"),
    (21.38, 22.68, "“Artık hakkını helal etsen de ben gitsem.”"),
    (22.72, 23.96, "Adam “[Olmaz]” diyor,"),
    (24.0, 25.02, "“sana bir [şartım] daha var.”"),
    (25.06, 26.4, "“E ne yapayım başka, söyle!”"),
    (26.48, 27.4, "“Benim bir [kızım] var:"),
    (27.5, 28.96, "[kördür], [sağırdır], [topaldır]."),
    (29.0, 30.52, "Onunla evlendiğin anda bu işi çözerim,"),
    (30.56, 31.5, "sana hakkımı [helal] ederim.”"),
    (31.56, 32.16, "“Yapma, etme!"),
    (32.2, 33.92, "Bak, bir elmanın [ısırığı] bu…”"),
    (33.96, 34.76, "“Olmaz.” “[Tamam]” diyor."),
    (34.82, 36.9, "Adam, kadını [görmeden] nikâhlanıyor."),
    (36.96, 38.66, "Daha sonra tam odaya girecek, eşi orada…"),
    (38.7, 40.5, "Girmesiyle [çıkması] bir oluyor."),
    (40.54, 42.3, "O yaşlı adam, kızın babası soruyor:"),
    (42.34, 43.3, "“Ne oldu, [niye] çıktın?”"),
    (43.36, 45.16, "“Vallahi içerideki, anlattığın kız [değil]."),
    (45.22, 46.7, "Bir elma için başıma neler açtın!"),
    (46.74, 48.6, "Bir de yanlış kızla evlenirsek [bırakmazsın]."),
    (48.66, 49.94, "Sen dedin ki: Kız [kördür],"),
    (49.98, 51.2, "kız [sağırdır], kız [topaldır]."),
    (51.24, 52.74, "Vallahi içerideki [ay parçası]!”"),
    (52.78, 54.36, "Diyor ki: “Ben dedim ki, kızım [kördür]:"),
    (54.4, 55.28, "harama [bakmamış]."),
    (55.32, 56.28, "Kızım [sağırdır]:"),
    (56.32, 57.18, "harama [sağırdır]."),
    (57.22, 57.98, "Kızım [topaldır]:"),
    (58.02, 58.96, "harama [yürümemiş].”"),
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
