#!/usr/bin/env python3
"""BİR ÖKSÜZÜN NAMAZI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Peygamber Efendimiz'in (s.a.v.) cenaze namazı: önce melekler, sonra büyükler, kadınlar, çocuklar ve en son yetim bir kız. Efendimiz tasvir edilmez; yalnız perdenin ardındaki nur görünür. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 80.2           # kaynak 80.45 sn; son söz 79.76'da biter
KAPANIS, HAVA, LEVHA = 6.0, "gece", 82.15     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("İki", 0.00, 0.48), ("buçuk", 0.48, 0.90), ("gün", 0.90, 1.16), ("cenaze", 1.16, 1.78), ("namazı", 1.78, 2.20), ("kılındı", 2.20, 2.68),
    ("Hazreti", 2.68, 3.12), ("Muhammed'e.", 3.12, 3.72), ("Çarşamba", 4.04, 4.94), ("gecesi", 4.94, 5.56), ("gömüldü", 5.56, 6.00), ("Resulullah", 6.00, 6.60),
    ("namaz", 6.60, 7.38), ("biterken.", 7.38, 7.94), ("İlk", 8.06, 8.50), ("Hazreti", 8.50, 9.06), ("Cebrail", 9.06, 9.74), ("kıldı", 9.74, 10.06),
    ("Hazreti", 10.06, 10.50), ("Muhammed'in", 10.50, 11.06), ("cenaze", 11.06, 11.46), ("namazını.", 11.46, 11.96), ("Çünkü", 12.79, 13.24), ("Peygamber", 13.24, 14.54),
    ("Efendimiz", 14.54, 14.84), ("vefat", 14.84, 15.56), ("ettiğinde", 15.56, 16.16), ("odayı", 16.16, 17.30), ("boşaltın", 17.30, 17.92), ("dediler.", 17.92, 18.38),
    ("Odayı", 19.50, 20.40), ("boşalttılar.", 20.40, 21.04), ("Dört", 22.01, 22.46), ("büyük", 22.46, 22.70), ("melek", 22.70, 23.28), ("girdi", 23.28, 23.58),
    ("Hazreti", 23.58, 24.16), ("Muhammed'in", 24.16, 24.88), ("cenazesinin", 24.88, 25.76), ("bulunduğu", 25.76, 26.46), ("odaya.", 26.46, 26.78), ("Melekler", 26.78, 28.34),
    ("Resulullah'ın", 28.34, 29.22), ("cenaze", 29.22, 29.68), ("namazını", 29.68, 30.16), ("kıldılar.", 30.16, 30.70), ("Onlar", 30.94, 31.90), ("çıktıktan", 31.90, 32.58),
    ("sonra", 32.58, 32.88), ("Hazreti", 32.88, 33.54), ("Ebu", 33.54, 33.60), ("Bekir", 33.60, 34.04), ("girdi.", 34.04, 34.36), ("Hazreti", 35.22, 35.70),
    ("Ömer,", 35.70, 35.98), ("Hazreti", 36.18, 36.94), ("Osman,", 36.94, 37.22), ("Hazreti", 37.56, 38.26), ("Ali", 38.26, 38.42), ("büyüklerimiz.", 38.42, 39.38),
    ("Erkekler", 39.58, 40.36), ("bitti", 40.36, 40.74), ("kadınlar", 40.74, 41.64), ("kıldılar.", 41.64, 42.34), ("Peygamberin", 42.60, 43.56), ("cenaze", 43.56, 44.02),
    ("namazını.", 44.02, 44.56), ("Kadınlar", 45.14, 46.10), ("bitti", 46.10, 46.46), ("çocuklar", 46.46, 47.68), ("kıldılar.", 47.68, 48.24), ("Oğlan", 49.18, 49.82),
    ("çocukları", 49.82, 50.46), ("bitti", 50.46, 50.82), ("kız", 50.82, 51.26), ("çocukları", 51.26, 51.96), ("kılmaya", 51.96, 52.38), ("başladı.", 52.38, 52.86),
    ("Kız", 53.14, 53.94), ("çocukları", 53.94, 54.66), ("bitti.", 54.66, 55.06), ("Hazreti", 55.06, 56.50), ("Muhammed", 56.50, 57.04), ("tam", 57.04, 57.68),
    ("defnedilecek", 57.68, 58.80), ("siyah", 58.80, 60.06), ("bir", 60.06, 60.28), ("küçük", 60.28, 60.78), ("zenci", 60.78, 61.24), ("kız", 61.24, 61.52),
    ("geldi.", 61.52, 62.00), ("Küçük", 62.56, 63.60), ("bir", 63.60, 63.72), ("kız,", 63.72, 64.00), ("yetim.", 64.10, 64.68), ("Bir", 65.28, 66.32),
    ("öksüzün", 66.32, 67.22), ("namazıyla", 67.22, 67.86), ("gitmiştir", 67.86, 68.58), ("Hazreti", 68.58, 69.22), ("Muhammed", 69.22, 69.64), ("bu", 69.64, 69.92),
    ("dünyada.", 69.92, 70.40), ("Babasız", 71.36, 72.40), ("gelmiş,", 72.40, 72.74), ("öksüz", 73.04, 74.82), ("doğmuş", 74.82, 75.30), ("büyümüş", 75.30, 76.02),
    ("bir", 76.02, 76.86), ("öksüzün", 76.86, 77.90), ("namazıdır", 77.90, 78.60), ("son", 78.60, 79.04), ("namaz.", 79.04, 79.76),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 2.68, "[İki buçuk gün] cenaze namazı kılındı"),
    (2.7, 3.95, "Hz. Muhammed’e (s.a.v.)."),
    (4.04, 6.6, "[Çarşamba gecesi] gömüldü Resûlullah,"),
    (6.62, 7.98, "namaz biterken."),
    (8.06, 10.06, "İlk [Hz. Cebrail] kıldı"),
    (10.08, 12.2, "Hz. Muhammed’in cenaze namazını."),
    (12.79, 16.14, "Çünkü Peygamber Efendimiz [vefat ettiğinde],"),
    (16.18, 18.7, "“[Odayı boşaltın]” dediler."),
    (19.5, 21.3, "Odayı boşalttılar."),
    (22.01, 24.14, "[Dört büyük melek] girdi"),
    (24.16, 26.76, "Hz. Muhammed’in cenazesinin bulunduğu odaya."),
    (26.78, 29.2, "[Melekler], Resûlullah’ın"),
    (29.22, 30.88, "cenaze namazını kıldılar."),
    (30.94, 32.86, "Onlar çıktıktan sonra"),
    (32.88, 34.7, "[Hz. Ebu Bekir] girdi."),
    (35.22, 37.4, "[Hz. Ömer], [Hz. Osman],"),
    (37.56, 39.5, "[Hz. Ali], büyüklerimiz."),
    (39.58, 42.5, "Erkekler bitti, [kadınlar] kıldılar"),
    (42.6, 44.9, "Peygamber’in cenaze namazını."),
    (45.14, 48.6, "Kadınlar bitti, [çocuklar] kıldılar."),
    (49.18, 50.8, "Oğlan çocukları bitti,"),
    (50.82, 53.0, "[kız çocukları] kılmaya başladı."),
    (53.14, 55.2, "Kız çocukları bitti."),
    (55.3, 58.78, "Hz. Muhammed tam [defnedilecek],"),
    (58.8, 62.3, "siyahî, [küçük bir kız] geldi."),
    (62.56, 64.95, "Küçük bir kız, [yetim]."),
    (65.28, 67.86, "[Bir öksüzün namazıyla] gitmiştir"),
    (67.88, 70.8, "Hz. Muhammed bu dünyadan."),
    (71.36, 72.98, "[Babasız] gelmiş,"),
    (73.04, 76.0, "[öksüz] doğmuş, büyümüş;"),
    (76.02, 78.58, "bir [öksüzün namazıdır]"),
    (78.6, 80.1, "[son namaz]."),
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
L = int(SURE * SR)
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
