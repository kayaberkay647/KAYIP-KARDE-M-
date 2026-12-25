#!/usr/bin/env python3
"""GARİBİN DUASI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kimsesiz bir kız, babasının cenazesi için yoldan geçen bir garipten yardım ister. Garibin içten duası rüyada karşılığını gösterir. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 111.0           # kaynak 111.15 sn; son söz 110.48'de biter
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 112.75     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Köyün", 0.00, 0.38), ("birinde", 0.38, 0.78), ("bir", 0.78, 0.94), ("adam", 0.94, 1.14), ("ölmüş", 1.14, 1.66), ("ölen", 1.74, 2.66),
    ("adamın", 2.66, 3.06), ("bir", 3.06, 3.16), ("tane", 3.16, 3.36), ("kızı", 3.36, 3.74), ("var", 3.74, 3.86), ("başka", 3.90, 4.08),
    ("kimse", 4.08, 4.34), ("yok", 4.34, 4.64), ("Köylüler", 4.78, 5.46), ("her", 5.46, 5.68), ("nedense", 5.68, 6.10), ("adamı", 6.10, 7.02),
    ("sevmiyorlar", 7.02, 7.58), ("cenaze", 7.62, 8.00), ("yıkanmamış", 8.00, 8.66), ("ortada", 8.66, 8.94), ("kalmış", 8.94, 9.40), ("Kız", 9.50, 10.06),
    ("kısa", 10.08, 10.42), ("olarak", 10.42, 10.62), ("söylüyorum", 10.62, 11.22), ("teferruata", 11.22, 11.82), ("girmemek", 11.82, 12.40), ("için", 12.40, 12.58),
    ("kız", 12.74, 13.18), ("köyün", 13.18, 13.52), ("dışına", 13.52, 13.86), ("taşraya", 13.86, 14.34), ("çıkmış", 14.34, 14.72), ("atıyla", 14.88, 15.42),
    ("gelen", 15.42, 15.76), ("bir", 15.76, 15.94), ("adamın", 15.94, 16.30), ("atının", 16.30, 16.58), ("geminden", 16.58, 17.00), ("tutmuş", 17.00, 17.56),
    ("adama", 17.74, 18.26), ("demiş", 18.26, 18.50), ("ki", 18.50, 18.70), ("babamın", 18.70, 19.08), ("cesedi", 19.08, 19.44), ("ortada", 19.44, 19.72),
    ("kaldı", 19.72, 20.18), ("ben", 20.18, 20.50), ("su", 20.50, 20.72), ("dökeyim", 20.72, 21.20), ("sen", 21.20, 21.28), ("de", 21.28, 21.40),
    ("yıka", 21.40, 21.72), ("Bunun", 22.28, 22.62), ("üzerine", 22.62, 23.04), ("adam", 23.04, 23.42), ("ben", 23.60, 24.00), ("ceset", 24.00, 24.42),
    ("yıkamayı", 24.42, 24.86), ("falan", 24.86, 25.00), ("bilmem", 25.00, 25.50), ("demiş", 25.50, 25.72), ("ama", 25.72, 26.00), ("kız", 26.00, 26.48),
    ("indirmiş", 26.48, 27.02), ("su", 27.02, 27.98), ("dökülmüş", 27.98, 28.68), ("ceset", 28.72, 29.16), ("yıkanmış", 29.16, 29.56), ("mezara", 29.58, 29.88),
    ("konmuş", 29.88, 30.20), ("Kısa", 30.30, 30.52), ("söylüyorum", 30.52, 30.98), ("kız", 31.16, 31.82), ("demiş", 31.82, 32.10), ("ki", 32.10, 32.38),
    ("amca", 32.38, 33.06), ("babama", 33.06, 33.50), ("bir", 33.50, 33.72), ("de", 33.72, 33.84), ("dua", 33.84, 34.08), ("etsene", 34.08, 34.56),
    ("Adam", 34.96, 35.52), ("demiş", 35.52, 35.72), ("yavrum", 35.72, 36.16), ("ben", 36.16, 36.34), ("duayı", 36.34, 36.72), ("bilmem", 36.72, 37.24),
    ("ben", 37.36, 37.70), ("dua", 37.70, 37.96), ("etmeyi", 37.96, 38.48), ("bilmem", 38.48, 38.86), ("ben", 39.00, 39.36), ("efe", 39.36, 39.58),
    ("hoca", 39.58, 39.86), ("gibi", 39.86, 40.14), ("alfabeyi", 40.14, 41.06), ("uyu", 41.06, 41.34), ("uyu", 41.34, 41.60), ("yat", 41.68, 41.86),
    ("uyu", 41.86, 42.16), ("kalk", 42.20, 42.36), ("yat", 42.36, 42.62), ("gene", 42.62, 42.86), ("uyu", 42.86, 43.18), ("yat", 43.26, 43.40),
    ("kalk", 43.40, 43.58), ("gene", 43.58, 43.84), ("uyu", 43.84, 44.16), ("diye", 44.16, 44.30), ("okumuştum", 44.30, 45.02), ("deyince", 45.02, 45.40),
    ("kız", 45.40, 46.00), ("yalvarmış", 46.00, 46.62), ("Amca", 46.62, 47.02), ("gariplerin", 47.08, 48.14), ("duasını", 48.14, 48.60), ("Allah", 48.60, 48.78),
    ("kabul", 48.78, 49.12), ("eder", 49.12, 49.40), ("sen", 49.58, 50.20), ("de", 50.20, 50.36), ("dışarıdan", 50.36, 50.84), ("geldin", 50.84, 51.16),
    ("bir", 51.16, 51.30), ("dua", 51.30, 51.56), ("et", 51.56, 51.72), ("deyince", 51.72, 52.10), ("adam", 52.10, 52.74), ("elini", 52.74, 53.10),
    ("açmış", 53.10, 53.46), ("dudakları", 53.60, 54.26), ("bir", 54.26, 54.38), ("şeyler", 54.38, 54.54), ("mırıldanmış", 54.54, 55.34), ("elini", 55.52, 55.94),
    ("yüzüne", 55.94, 56.26), ("çalmış", 56.26, 56.78), ("Adam", 57.02, 57.70), ("gitmiş", 57.70, 58.12), ("köy", 58.12, 58.36), ("odasına", 58.36, 58.74),
    ("kız", 58.82, 59.00), ("gitmiş", 59.00, 59.40), ("eve", 59.40, 59.56), ("Babasının", 59.74, 60.38), ("ölümüyle", 60.38, 60.96), ("dalgın", 60.96, 61.44),
    ("olan", 61.44, 61.62), ("kız", 61.62, 61.94), ("biraz", 61.94, 62.46), ("sonra", 62.46, 62.92), ("rüya", 62.92, 64.18), ("görmeye", 64.18, 64.62),
    ("başlamış", 64.62, 65.38), ("Bir", 65.42, 65.78), ("de", 65.78, 65.88), ("bakmış", 65.88, 66.24), ("ki", 66.24, 66.44), ("babasını", 66.44, 66.88),
    ("havzı", 66.88, 67.46), ("kevserin", 67.46, 68.00), ("başında", 68.00, 68.54), ("cennette", 68.54, 69.20), ("koşarken", 69.20, 69.72), ("görmüş", 69.72, 70.32),
    ("Baba", 70.44, 70.88), ("baba", 71.06, 72.20), ("seni", 72.20, 72.50), ("cennete", 72.50, 73.06), ("girdiren", 73.06, 73.56), ("ne", 73.56, 73.86),
    ("Hangi", 74.34, 75.10), ("amelinle", 75.10, 75.58), ("cennete", 75.58, 76.02), ("girdin", 76.02, 76.48), ("deyince", 76.48, 76.86), ("baba", 76.86, 77.14),
    ("demiş", 77.14, 77.44), ("ki", 77.44, 77.72), ("o", 77.72, 78.72), ("garibin", 78.72, 79.68), ("duasını", 79.68, 80.18), ("Allah", 80.18, 80.38),
    ("kabul", 80.38, 80.74), ("etti", 80.74, 81.02), ("de", 81.02, 81.22), ("onun", 81.22, 81.40), ("için", 81.40, 81.70), ("buradayım", 81.70, 82.18),
    ("Bunun", 82.34, 82.66), ("üzerine", 82.66, 83.00), ("kız", 83.00, 83.34), ("köy", 83.34, 83.96), ("odasındaki", 83.96, 84.40), ("adama", 84.40, 84.82),
    ("gitmiş", 84.82, 85.32), ("kan", 85.50, 85.72), ("ter", 85.72, 85.95), ("içerisinde", 85.95, 86.80), ("amca", 87.02, 87.36), ("amca", 87.36, 87.72),
    ("babama", 87.72, 88.46), ("sen", 88.46, 88.62), ("nasıl", 88.62, 88.88), ("dua", 88.88, 89.18), ("ettin", 89.18, 89.56), ("de", 89.56, 89.66),
    ("babamı", 89.66, 90.02), ("bu", 90.02, 90.18), ("gece", 90.18, 90.40), ("Kevser", 90.40, 91.36), ("ırmağının", 91.36, 91.88), ("başında", 91.88, 92.26),
    ("cennette", 92.26, 92.70), ("gördüm", 92.70, 93.10), ("deyince", 93.10, 93.42), ("yavrum", 93.42, 94.36), ("ben", 94.36, 94.54), ("dua", 94.54, 94.82),
    ("etmeyi", 94.82, 95.34), ("bilmem", 95.34, 95.70), ("demedim", 95.70, 96.26), ("mi", 96.26, 96.40), ("sana", 96.40, 96.60), ("Ama", 96.78, 97.14),
    ("senin", 97.14, 97.44), ("ısrarın", 97.44, 98.06), ("üzerine", 98.06, 98.28), ("elim", 98.28, 98.90), ("açınca", 98.90, 99.34), ("şöyle", 99.34, 99.52),
    ("demiştim", 99.52, 100.16), ("Ya", 100.20, 100.52), ("Rabbi", 100.52, 100.86), ("köylülerin", 100.86, 101.84), ("yıkamadığı", 101.84, 102.54), ("bu", 102.54, 102.68),
    ("cesedi", 102.68, 103.18), ("ben", 103.18, 103.56), ("yıkadım", 103.56, 103.96), ("mezara", 103.96, 104.40), ("koydum", 104.40, 104.90), ("ben", 104.92, 105.26),
    ("bana", 105.26, 105.60), ("yakışanı", 105.60, 106.14), ("yaptım", 106.14, 106.78), ("sen", 106.84, 107.36), ("de", 107.36, 107.72), ("sana", 107.72, 108.00),
    ("yakışanı", 108.00, 108.80), ("yap", 108.80, 109.10), ("Ya", 109.10, 109.26), ("Rabbi", 109.26, 109.56), ("demiştim", 109.56, 110.48),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.7, "Köyün birinde bir adam [ölmüş]."),
    (1.74, 4.72, "Ölen adamın bir tane [kızı] var, başka kimse yok."),
    (4.78, 7.6, "Köylüler her nedense adamı [sevmiyorlar],"),
    (7.62, 9.46, "cenaze yıkanmamış, [ortada kalmış]."),
    (9.5, 12.66, "Kız, kısa olarak söylüyorum teferruata girmemek için,"),
    (12.74, 14.82, "kız köyün [dışına], taşraya çıkmış,"),
    (14.88, 17.66, "atıyla gelen bir adamın atının [geminden tutmuş],"),
    (17.74, 18.68, "adama demiş ki:"),
    (18.7, 20.16, "“Babamın cesedi [ortada kaldı]."),
    (20.18, 22.0, "Ben [su dökeyim], sen de yıka.”"),
    (22.28, 23.55, "Bunun üzerine adam:"),
    (23.6, 25.7, "“Ben ceset yıkamayı falan [bilmem]” demiş,"),
    (25.72, 27.0, "ama kız [indirmiş]."),
    (27.02, 30.26, "Su dökülmüş, ceset [yıkanmış], mezara konmuş."),
    (30.3, 32.36, "Kısa söylüyorum, kız demiş ki:"),
    (32.38, 34.8, "“Amca, babama bir de [dua etsene].”"),
    (34.96, 35.71, "Adam demiş:"),
    (35.72, 38.96, "“Yavrum, ben duayı bilmem, ben [dua etmeyi] bilmem."),
    (39.0, 41.64, "Ben [alfabeyi] uyu uyu,"),
    (41.68, 45.38, "yat uyu, kalk yat gene uyu diye [okumuştum]” deyince"),
    (45.4, 46.6, "kız [yalvarmış]:"),
    (46.62, 49.5, "“Amca, [gariplerin duasını] Allah kabul eder."),
    (49.58, 52.08, "Sen de dışarıdan geldin, bir [dua et]” deyince"),
    (52.1, 53.54, "adam [elini açmış],"),
    (53.6, 55.44, "dudakları bir şeyler [mırıldanmış],"),
    (55.52, 56.94, "elini yüzüne [çalmış]."),
    (57.02, 59.68, "Adam gitmiş köy odasına, [kız gitmiş eve]."),
    (59.74, 61.92, "Babasının ölümüyle [dalgın] olan kız,"),
    (61.94, 65.38, "biraz sonra [rüya] görmeye başlamış."),
    (65.42, 68.0, "Bir de bakmış ki babasını [Havz-ı Kevser’in]"),
    (68.0, 70.4, "başında, [cennette] koşarken görmüş."),
    (70.44, 74.1, "“Baba, baba! Seni [cennete] girdiren ne?"),
    (74.34, 76.84, "Hangi [amelinle] cennete girdin?” deyince,"),
    (76.86, 77.7, "baba demiş ki:"),
    (77.72, 81.0, "“O [garibin duasını] Allah kabul etti de"),
    (81.02, 82.28, "onun için buradayım.”"),
    (82.34, 85.42, "Bunun üzerine kız, köy odasındaki [adama gitmiş],"),
    (85.46, 86.96, "kan ter içerisinde:"),
    (87.02, 89.64, "“Amca, amca! Babama sen [nasıl dua ettin] de"),
    (89.66, 91.86, "babamı bu gece Kevser ırmağının"),
    (91.88, 93.4, "başında, [cennette gördüm]?” deyince:"),
    (93.42, 96.7, "“Yavrum, ben dua etmeyi [bilmem], demedim mi sana?"),
    (96.78, 98.26, "Ama senin [ısrarın] üzerine"),
    (98.28, 100.18, "elim açınca [şöyle] demiştim:"),
    (100.2, 102.52, "Ya Rabbi! Köylülerin [yıkamadığı]"),
    (102.54, 104.9, "bu cesedi ben yıkadım, mezara koydum."),
    (104.92, 106.8, "[Ben] bana yakışanı yaptım,"),
    (106.84, 110.7, "[Sen de] Sana yakışanı yap ya Rabbi demiştim.”"),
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
