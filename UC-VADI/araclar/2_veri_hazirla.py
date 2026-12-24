#!/usr/bin/env python3
"""ÜÇ VADİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Namazı zâyi edenler, geciktirenler ve terk edenler için anlatılan üç vadi: Gayya, Veyl ve Sakar. İnsan sahneleri günümüzde, âhiret sahneleri zamansız. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 93.9           # video 93.98 sn; son söz 93.36'da biter
KAPANIS, HAVA, LEVHA = 6.0, "gece", 95.95     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Cehennemde", 0.00, 0.68), ("üç", 0.68, 1.10), ("vadi", 1.10, 1.70), ("var.", 1.70, 1.84), ("Birisi", 2.04, 2.82), ("namazlarını", 2.82, 3.86),
    ("zâyi", 3.86, 4.32), ("edenlerin", 4.32, 4.86), ("kalacağı", 4.86, 5.54), ("Gayya", 5.54, 5.90), ("Vadisi.", 5.90, 6.44), ("Meryem", 6.54, 6.94),
    ("Suresi", 6.94, 7.50), ("59.", 7.50, 7.64), ("ayette", 8.02, 8.34), ("şöyle", 8.34, 8.54), ("geçiyor.", 8.54, 9.06), ("Sonra", 9.24, 9.46),
    ("öyle", 9.46, 9.96), ("bir", 9.96, 10.22), ("nesil", 10.22, 10.70), ("geldi", 10.70, 11.00), ("ki", 11.00, 11.24), ("onlar", 11.24, 11.68),
    ("namazları", 11.68, 12.52), ("terk", 12.52, 13.00), ("ettiler.", 13.00, 13.32), ("Heva", 13.58, 13.86), ("ve", 13.86, 14.12), ("heveslerine", 14.12, 14.78),
    ("uydular.", 14.78, 15.24), ("Onlar", 15.42, 15.90), ("cehennemdeki", 15.90, 16.80), ("Gayya", 16.80, 17.42), ("Vadisi’ni", 17.42, 17.96), ("boylayacaklar.", 17.96, 18.68),
    ("İkincisi", 18.88, 19.46), ("namazını", 19.46, 20.16), ("geciktirenlerin,", 20.16, 21.16), ("namaz", 21.18, 21.56), ("borçları", 21.56, 22.06), ("olanların", 22.06, 22.80),
    ("gidecekleri", 22.80, 23.60), ("ve", 23.60, 23.72), ("kalacakları", 23.72, 24.60), ("Veyl", 24.60, 25.18), ("Vadisi’dir.", 25.18, 26.00), ("Orada", 26.00, 26.60),
    ("Veyl", 26.60, 27.24), ("Deresi", 27.24, 27.64), ("üzerinde", 27.64, 28.24), ("ışıksız", 28.24, 29.24), ("bir", 29.24, 29.46), ("nursuz", 29.46, 30.08),
    ("ateşin", 30.08, 30.66), ("üzerinde", 30.66, 31.36), ("namaz", 31.36, 31.72), ("kılacaklar.", 31.72, 32.32), ("Yani", 32.40, 32.62), ("namazdan", 32.62, 33.18),
    ("kaçış", 33.18, 33.60), ("yok.", 33.60, 33.84), ("Ya", 33.98, 34.08), ("burada", 34.08, 34.30), ("rahat", 34.30, 34.76), ("halının", 34.76, 35.12),
    ("üstünde", 35.12, 35.54), ("kılacaksın", 35.54, 36.06), ("veya", 36.06, 36.64), ("orada", 36.64, 37.14), ("azapların", 37.14, 38.06), ("içinde", 38.06, 38.40),
    ("kılacaksın.", 38.40, 39.04), ("Kısacası", 39.20, 39.64), ("tercih", 39.64, 40.14), ("senin.", 40.14, 40.34), ("Mâûn", 40.58, 40.92), ("Suresi’nde", 40.92, 41.58),
    ("şöyle", 41.58, 41.88), ("geçer.", 41.88, 42.42), ("Yazıklar", 42.46, 42.98), ("olsun", 42.98, 43.34), ("Veyl", 43.34, 43.90), ("olsun", 43.90, 44.20),
    ("onlara", 44.20, 44.66), ("ki", 44.66, 44.88), ("onlar", 44.88, 45.22), ("namazlarını", 45.22, 46.04), ("ciddiye", 46.04, 46.48), ("almazlar.", 46.48, 47.08),
    ("Bir", 47.26, 47.46), ("hadisinde", 47.46, 47.96), ("Efendimiz", 47.96, 48.22), ("diyor", 48.22, 48.64), ("ki", 48.64, 48.88), ("Veyl", 48.88, 49.28),
    ("Deresi", 49.28, 49.78), ("cehennemde", 49.78, 50.44), ("öyle", 50.44, 50.70), ("derin", 50.70, 51.14), ("bir", 51.14, 51.28), ("deredir", 51.28, 51.76),
    ("ki", 51.76, 51.96), ("oraya", 51.96, 52.40), ("düşen", 52.40, 52.86), ("40", 52.86, 53.20), ("yılda", 53.20, 53.68), ("ancak", 53.68, 54.06),
    ("dibine", 54.06, 54.40), ("ulaşır.", 54.40, 54.82), ("Üçüncüsü.", 54.94, 55.78), ("Namazlarını", 55.78, 56.62), ("terk", 56.62, 57.18), ("edenlerin", 57.18, 57.72),
    ("gidecekleri", 57.72, 58.52), ("ve", 58.52, 58.64), ("kalacakları", 58.64, 59.36), ("Sakar", 59.36, 59.84), ("Vadisi.", 59.84, 60.28), ("Müddessir", 60.44, 60.92),
    ("Suresi", 60.92, 61.44), ("42.", 61.44, 61.62), ("Ayette", 61.94, 62.44), ("şöyle", 62.44, 62.66), ("geçer.", 62.66, 63.22), ("Sizi", 63.34, 63.64),
    ("bu", 63.64, 63.84), ("Sakar", 63.84, 64.34), ("cehennemine", 64.34, 64.96), ("sokan", 64.96, 65.40), ("neydi?", 65.40, 65.86), ("Onlar", 66.06, 66.50),
    ("da", 66.50, 66.60), ("cevaben", 66.60, 67.14), ("şöyle", 67.14, 67.46), ("derler.", 67.46, 68.02), ("Biz", 68.16, 68.30), ("namaz", 68.30, 68.96),
    ("kılanlardan", 68.96, 69.50), ("değildik.", 69.50, 70.16), ("Hatta", 70.38, 70.64), ("yine", 70.64, 70.80), ("aynı", 70.80, 71.18), ("surenin", 71.18, 71.64),
    ("28.", 71.64, 71.94), ("Ayetinde", 72.40, 72.96), ("de", 72.96, 73.16), ("Sakar’ı", 73.16, 73.70), ("şöyle", 73.70, 73.90), ("tarif", 73.90, 74.44),
    ("ediyor.", 74.44, 74.62), ("Sakar", 74.82, 75.32), ("cehennemi", 75.32, 75.88), ("geride", 75.88, 76.32), ("bir", 76.32, 76.52), ("şey", 76.52, 76.78),
    ("bırakmaz.", 76.78, 77.44), ("Derileri", 77.54, 77.96), ("kavurur.", 77.96, 78.70), ("Üzerinde", 78.82, 79.48), ("19", 79.48, 79.94), ("zebani", 79.94, 81.16),
    ("meleği", 81.16, 81.56), ("görevlidir.", 81.56, 82.00), ("Kardeşim", 82.44, 82.92), ("Peygamberimiz", 82.92, 83.48), ("Aleyhisselatü", 83.48, 83.90), ("Vesselam", 83.90, 84.22),
    ("bizimle", 84.22, 84.76), ("kâfirler", 84.76, 85.24), ("arasındaki", 85.24, 85.76), ("Fark", 85.78, 86.08), ("namazdır", 86.08, 86.66), ("diyor.", 86.66, 86.94),
    ("Elbette", 87.16, 87.66), ("namaz", 87.66, 88.36), ("kılmayan", 88.36, 88.86), ("kâfir", 88.86, 89.32), ("olmaz.", 89.32, 89.52), ("Fakat", 89.78, 90.48),
    ("kâfirler", 90.48, 91.26), ("namaz", 91.26, 91.88), ("kılmaz.", 91.88, 92.42), ("Bunu", 92.54, 92.78), ("bir", 92.78, 92.90), ("düşünelim.", 92.90, 93.36),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.9, "Cehennemde [üç vadi] var."),
    (2.04, 4.88, "Birisi, namazlarını [zâyi] edenlerin"),
    (4.9, 6.46, "kalacağı [Gayya] Vadisi."),
    (6.54, 9.1, "Meryem Suresi 59. âyette şöyle geçiyor:"),
    (9.24, 11.22, "“Sonra öyle bir [nesil] geldi ki,"),
    (11.24, 13.4, "onlar namazları [terk ettiler]."),
    (13.56, 15.34, "[Hevâ ve heveslerine] uydular."),
    (15.42, 17.0, "Onlar cehennemdeki"),
    (17.02, 18.74, "[Gayya Vadisi’ni] boylayacaklar.”"),
    (18.88, 21.16, "İkincisi, namazını [geciktirenlerin],"),
    (21.18, 22.82, "[namaz borçları] olanların"),
    (22.84, 24.62, "gidecekleri ve kalacakları"),
    (24.64, 25.98, "[Veyl] Vadisi’dir."),
    (26.02, 28.22, "Orada, Veyl Deresi üzerinde,"),
    (28.24, 31.34, "[ışıksız, nursuz] ateşin üzerinde"),
    (31.36, 32.36, "namaz kılacaklar."),
    (32.4, 33.9, "Yani namazdan [kaçış yok]."),
    (33.98, 36.06, "Ya burada [rahat halının] üstünde kılacaksın"),
    (36.08, 39.1, "veya orada [azapların] içinde kılacaksın."),
    (39.2, 40.46, "Kısacası [tercih senin]."),
    (40.58, 42.42, "Mâûn Suresi’nde şöyle geçer:"),
    (42.46, 44.22, "“Yazıklar olsun, [veyl olsun]"),
    (44.24, 45.24, "onlara ki onlar"),
    (45.26, 47.12, "namazlarını [ciddiye almazlar].”"),
    (47.26, 48.86, "Bir hadisinde Efendimiz diyor ki:"),
    (48.9, 51.94, "“Veyl Deresi, cehennemde öyle [derin] bir deredir ki,"),
    (51.98, 54.86, "oraya düşen [40 yılda] ancak dibine ulaşır.”"),
    (54.96, 57.74, "Üçüncüsü: Namazlarını [terk edenlerin]"),
    (57.76, 59.36, "gidecekleri ve kalacakları"),
    (59.38, 60.36, "[Sakar] Vadisi."),
    (60.44, 63.24, "Müddessir Suresi 42. âyette şöyle geçer:"),
    (63.34, 65.96, "“Sizi bu Sakar cehennemine [sokan neydi]?”"),
    (66.06, 68.06, "Onlar da cevaben şöyle derler:"),
    (68.14, 70.24, "“Biz [namaz kılanlardan] değildik.”"),
    (70.36, 72.98, "Hatta yine aynı surenin 28. âyetinde de"),
    (73.0, 74.7, "Sakar’ı şöyle [tarif] ediyor:"),
    (74.82, 77.48, "“Sakar cehennemi [geride bir şey bırakmaz],"),
    (77.52, 78.76, "derileri [kavurur],"),
    (78.82, 82.1, "üzerinde [19 zebânî meleği] görevlidir.”"),
    (82.42, 84.24, "Kardeşim, Peygamberimiz (a.s.),"),
    (84.26, 86.96, "“Bizimle kâfirler arasındaki fark [namazdır]” diyor."),
    (87.14, 89.62, "Elbette namaz kılmayan [kâfir olmaz]."),
    (89.76, 92.46, "Fakat kâfirler [namaz kılmaz]."),
    (92.52, 93.6, "Bunu bir [düşünelim]."),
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
