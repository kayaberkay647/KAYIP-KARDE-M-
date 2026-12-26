#!/usr/bin/env python3
"""BEŞ YÜZ DOKTOR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Safra ameliyatı öncesi telaşlanan yaşlı ana ile onu yumuşak bir mizahla yatıştıran evladının hikâyesi: ana ömründe beş yüz doktor görmüştür ama yüz yaşında bir doktor hatırlamaz. Günümüzde geçer. Anlatıcı görünmez; evlat özgün bir çizgi karakterdir, anlatıcıya benzetilmemiştir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 56.95           # kaynak 57.11 sn; son söz 56.36'da biter
KAPANIS, HAVA, LEVHA = 6.2, "bahce", 58.8     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Safrasını", 0.54, 1.02), ("alacaklar,", 1.02, 1.50), ("anamın", 1.54, 1.88), ("çok", 1.88, 2.18), ("telaşlı.", 2.18, 2.74), ("Öyle", 3.52, 4.04),
    ("bakıyor", 4.04, 4.50), ("ki", 4.50, 4.66), ("yani", 4.66, 4.88), ("çok", 4.88, 5.38), ("korkmuş.", 5.38, 6.12), ("Doktorlara", 6.34, 6.86),
    ("bakıyor,", 6.86, 7.18), ("aman", 7.20, 7.34), ("doktor", 7.34, 7.72), ("der", 7.72, 7.90), ("gibi", 7.90, 8.06), ("falan.", 8.06, 8.34),
    ("Ana", 9.14, 9.66), ("dedim,", 9.66, 9.88), ("kaç", 10.12, 10.88), ("doktor", 10.88, 11.44), ("görmüşsündür", 11.44, 12.28), ("ömründe?", 12.28, 12.78),
    ("Müzmin", 13.48, 14.00), ("hasta", 14.00, 14.18), ("da", 14.18, 14.34), ("benim", 14.34, 14.52), ("anam.", 14.52, 14.80), ("Doktorlar", 15.46, 15.98),
    ("çok", 15.98, 16.14), ("sever", 16.14, 16.40), ("anamı.", 16.40, 16.74), ("Sağlam", 16.82, 17.14), ("müşteri,", 17.14, 17.46), ("sadık", 17.56, 17.84),
    ("müşteri.", 17.84, 18.12), ("O", 18.24, 18.50), ("yüzden", 18.50, 18.66), ("memnunlar.", 18.66, 19.20), ("Eczacılar", 19.34, 19.76), ("da", 19.76, 19.90),
    ("çok", 19.90, 20.02), ("sever.", 20.02, 20.24), ("500", 20.48, 20.96), ("doktor", 20.96, 21.34), ("görmüşümdür", 21.34, 22.02), ("dedi.", 22.02, 22.22),
    ("Ana", 23.12, 23.64), ("dedim,", 23.64, 23.86), ("100", 24.02, 24.22), ("yaşında", 24.22, 24.68), ("bir", 24.68, 24.82), ("doktor", 24.82, 25.12),
    ("hatırlıyor", 25.12, 25.54), ("musun?", 25.54, 25.70), ("Düşündü,", 26.08, 26.60), ("yok.", 26.60, 26.78), ("Ne", 26.94, 27.46), ("demek", 27.46, 27.66),
    ("bu?", 27.66, 27.84), ("Demek", 27.84, 28.66), ("ki", 28.66, 28.74), ("ellerinden", 28.74, 29.20), ("bir", 29.20, 29.38), ("şey", 29.38, 29.52),
    ("gelmiyor.", 29.52, 29.92), ("Boş", 31.28, 31.82), ("ver", 31.82, 32.02), ("ya", 32.02, 32.20), ("sen", 32.20, 32.46), ("de.", 32.46, 32.72),
    ("Adam", 32.80, 33.30), ("işini", 33.30, 33.58), ("yapıyor,", 33.58, 33.88), ("tıp", 33.96, 34.18), ("okumuş.", 34.18, 34.62), ("Geçim", 34.98, 35.52),
    ("kapısı", 35.52, 35.88), ("o.", 35.88, 36.06), ("Allah", 36.28, 36.80), ("de", 36.80, 36.98), ("yahu,", 36.98, 37.42), ("aman.", 37.44, 37.70),
    ("Ne", 37.96, 38.48), ("yapsın", 38.48, 38.84), ("doktor", 38.84, 39.20), ("senin", 39.20, 39.40), ("vaktin", 39.40, 39.88), ("geldiyse?", 39.88, 40.34),
    ("Çok", 41.72, 42.26), ("iyi", 42.26, 42.52), ("bir", 42.52, 42.68), ("hastane", 42.68, 43.04), ("var", 43.04, 43.20), ("dediler.", 43.20, 43.58),
    ("Dedim", 43.78, 44.20), ("ki,", 44.20, 44.38), ("o", 44.42, 45.32), ("hastanenin", 45.32, 45.86), ("morgu", 45.86, 46.30), ("var", 46.30, 46.52),
    ("mı?", 46.52, 46.72), ("Var", 46.82, 47.28), ("dediler.", 47.28, 47.62), ("E", 47.72, 47.80), ("nesi", 47.80, 48.10), ("iyi?", 48.10, 48.32),
    ("Yani", 50.94, 51.48), ("orada", 51.48, 51.86), ("da", 51.86, 52.04), ("ölünebiliyor.", 52.04, 52.58), ("İyiymiş.", 54.56, 55.10), ("Hadi", 55.26, 55.66),
    ("canım", 55.66, 55.96), ("sen", 55.96, 56.20), ("de.", 56.20, 56.36),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.45, 3.1, "Safrasını alacaklar, anamın çok [telaşlı]."),
    (3.45, 6.26, "Öyle bakıyor ki yani çok [korkmuş]."),
    (6.3, 8.7, "Doktorlara bakıyor, [aman doktor] der gibi falan."),
    (9.08, 9.98, "“Ana” dedim,"),
    (10.05, 13.0, "“kaç [doktor] görmüşsündür ömründe?”"),
    (13.4, 15.1, "[Müzmin] hasta da benim anam."),
    (15.4, 16.76, "Doktorlar çok [sever] anamı."),
    (16.8, 18.18, "Sağlam müşteri, [sadık] müşteri."),
    (18.2, 19.26, "O yüzden memnunlar."),
    (19.3, 20.36, "[Eczacılar] da çok sever."),
    (20.44, 22.5, "“[500 doktor] görmüşümdür” dedi."),
    (23.06, 23.96, "“Ana” dedim,"),
    (23.98, 25.9, "“[100 yaşında] bir doktor hatırlıyor musun?”"),
    (26.0, 26.9, "Düşündü, [yok]."),
    (26.92, 27.86, "Ne demek bu?"),
    (27.88, 30.4, "Demek ki ellerinden bir şey [gelmiyor]."),
    (31.2, 32.74, "“Boş ver ya sen de."),
    (32.76, 34.7, "Adam işini yapıyor, [tıp] okumuş."),
    (34.9, 36.18, "[Geçim kapısı] o."),
    (36.22, 37.86, "[Allah de] yahu, aman."),
    (37.9, 40.9, "Ne yapsın doktor senin [vaktin] geldiyse?”"),
    (41.65, 43.7, "“Çok iyi bir [hastane] var” dediler."),
    (43.74, 46.78, "Dedim ki “o hastanenin [morgu] var mı?”"),
    (46.8, 47.66, "“Var” dediler."),
    (47.7, 49.6, "“E [nesi] iyi?”"),
    (50.85, 53.2, "Yani orada da [ölünebiliyor]."),
    (54.5, 55.16, "İyiymiş."),
    (55.2, 56.9, "Hadi [canım] sen de."),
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
