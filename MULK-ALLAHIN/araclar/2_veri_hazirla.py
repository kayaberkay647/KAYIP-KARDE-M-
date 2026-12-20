#!/usr/bin/env python3
"""MÜLK ALLAH'IN — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Stand-up anlatıcı mahalledeki 'durumu iyi' abiyi anlatır: 'İşler nasıl?' 'İş çok, para yok, yaprak kımıldamıyor.' Kenar mahalle AVM'sinde karşılaşırlar; abi onu eve bırakmayı teklif eder ve otoparkta devasa bir cipin yanında durur. 'Bu araba senin mi?' 'Mülk Allah'ındır.' 'Ruhsatı kimin?' 'Yeryüzünün ve gökyüzünün bütün ruhsatı O'na aittir.' 'Peki vergisini kim ödüyor?' 'Onu ben ödüyorum.' 'Mülk Allah'ın, vergi kulun!' Referans videonun sıcak, kâğıt dokulu çizgi film görünümünde; özgün karakterler. Tek erkek anlatıcı; sahnede anlatıcının ağzı hep, hikâyede herkesin ağzı yalnız kendi sözünde oynar; kadınların sözü balonda. Görselde marka/logo yok.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 85.4           # video 88.1 sn; sondaki isim/logo kartı (86 sn sonrası) kesildi; son söz 82.9'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bizim", 0.00, 0.10), ("mahallede", 0.10, 0.52), ("oturan", 0.52, 0.80), ("durumu", 0.80, 1.24), ("iyi", 1.24, 1.34), ("bir", 1.34, 1.48),
    ("abi", 1.48, 1.62), ("var", 1.62, 1.82), ("Kendini", 2.30, 2.78), ("bize", 2.78, 2.88), ("karşı", 2.88, 3.10), ("korumak", 3.10, 3.46),
    ("için", 3.46, 3.60), ("işler", 3.60, 4.04), ("nasıl", 4.04, 4.20), ("diyoruz", 4.20, 4.52), ("İş", 4.52, 4.64), ("çok", 4.64, 4.82),
    ("para", 4.82, 5.04), ("yok", 5.04, 5.26), ("diyor", 5.26, 5.50), ("Nasıl", 5.72, 6.20), ("yani", 6.20, 6.36), ("diyoruz", 6.36, 6.66),
    ("Yaprak", 6.66, 7.02), ("kımıldamıyor", 7.02, 7.54), ("diyor", 7.54, 7.72), ("Ne", 7.96, 8.26), ("demekse", 8.26, 8.58), ("böyle", 8.58, 8.68),
    ("yaratıcı", 8.68, 9.00), ("şeyler", 9.00, 9.18), ("bulmuş", 9.18, 9.48), ("yani", 9.48, 9.62), ("değişik", 9.62, 9.98), ("Bizim", 10.68, 11.16),
    ("mahalleye", 11.16, 11.54), ("yakın", 11.54, 11.80), ("AVMde", 11.80, 12.16), ("karşılaştık", 12.16, 12.78), ("AVM", 12.90, 13.38), ("dedim", 13.38, 13.58),
    ("sana", 13.58, 13.76), ("öyle", 13.76, 13.92), ("üst", 13.92, 14.12), ("segment", 14.12, 14.34), ("AVMler", 14.34, 14.86), ("değil", 14.86, 15.08),
    ("böyle", 15.08, 15.24), ("Kanyon", 15.32, 15.66), ("İstinye", 15.92, 16.44), ("Park", 16.44, 16.68), ("gibi", 16.68, 16.86), ("yerler", 16.86, 17.10),
    ("değil", 17.10, 17.28), ("Kenar", 17.64, 18.12), ("mahalle", 18.12, 18.46), ("AVMsi", 18.46, 19.00), ("Bunları", 19.12, 19.60), ("size", 19.60, 19.72),
    ("nasıl", 19.72, 19.92), ("anlatabilirim", 19.92, 20.64), ("Böyle", 20.88, 21.36), ("El Si Vaykiki'nin", 21.36, 22.38), ("pik", 22.38, 22.66), ("yaptığı", 22.66, 23.08),
    ("AVMler.", 23.08, 23.52), ("Defakto", 24.78, 25.26), ("outlet'i", 25.26, 25.74), ("var", 25.74, 25.88), ("ya", 25.88, 26.04), ("Ve", 27.02, 27.50),
    ("kadınlar", 27.50, 27.86), ("sırada", 27.86, 28.10), ("Bayan", 28.22, 28.52), ("sen", 28.52, 28.62), ("sırada", 28.62, 28.90), ("mı", 28.90, 29.02),
    ("Evet", 29.04, 29.18), ("bayan", 29.18, 29.42), ("ben", 29.42, 29.50), ("sırada", 29.50, 29.76), ("bekliyorum", 29.76, 30.10), ("dedi", 30.10, 30.34),
    ("Yani", 31.00, 31.46), ("kadınların", 31.46, 31.92), ("birbirine", 31.92, 32.24), ("bayan", 32.24, 32.58), ("diye", 32.58, 32.68), ("hitap", 32.68, 32.90),
    ("ettiği", 32.90, 33.16), ("AVMler.", 33.16, 33.56), ("Ve", 35.12, 35.58), ("bunun", 35.58, 35.76), ("da", 35.76, 35.88), ("hiç", 35.88, 35.90),
    ("sorunu", 35.90, 36.16), ("olmadığı", 36.16, 36.48), ("yerler", 36.48, 36.76), ("Abi", 38.92, 39.38), ("dedi", 39.38, 39.62), ("işin", 39.62, 39.88),
    ("bittiyse", 39.88, 40.14), ("seni", 40.14, 40.30), ("eve", 40.30, 40.46), ("bırakayım", 40.46, 40.90), ("dedi", 40.90, 41.04), ("Arabayla", 41.68, 42.14),
    ("mı", 42.14, 42.24), ("geldin", 42.24, 42.48), ("Evet", 42.50, 42.62), ("dedi", 42.62, 42.84), ("AVMnin", 43.66, 44.20), ("otoparkına", 44.20, 44.60),
    ("bir", 44.60, 44.72), ("indik", 44.72, 45.06), ("Deli", 46.16, 46.62), ("gibi", 46.62, 46.70), ("bir", 46.70, 46.84), ("cipin", 46.84, 47.04),
    ("yanında", 47.04, 47.26), ("durdu", 47.26, 47.46), ("Benden", 47.52, 47.72), ("büyük", 47.72, 47.98), ("cip", 47.98, 48.20), ("Markasını", 48.28, 48.72),
    ("bile", 48.72, 48.84), ("söyleyemiyorum", 48.84, 49.42), ("Reyn", 49.50, 49.64), ("Rover", 49.64, 49.88), ("mı", 49.88, 50.10), ("Roleks", 50.14, 50.40),
    ("mi", 50.40, 50.66), ("O", 51.56, 52.02), ("saat", 52.02, 52.24), ("markası", 52.24, 52.62), ("mıydı", 52.62, 52.88), ("Rover", 52.90, 53.08),
    ("mıydı", 53.08, 53.48), ("Abi", 54.80, 55.26), ("dedim", 55.26, 55.44), ("bu", 55.44, 55.56), ("araba", 55.56, 55.86), ("senin", 55.86, 56.08),
    ("mi", 56.08, 56.30), ("Mülk", 56.82, 57.28), ("Allah'ındır", 57.28, 57.88), ("dedi", 57.88, 58.04), ("Doğru", 59.20, 59.66), ("inanan", 59.66, 59.92),
    ("insanlarız", 59.92, 60.50), ("Ruhsatı", 60.88, 61.36), ("kimin", 61.36, 61.58), ("abi", 61.58, 61.74), ("dedim", 61.74, 61.98), ("Yeryüzünün", 63.30, 63.78),
    ("ve", 63.78, 63.90), ("gökyüzünün", 63.90, 64.28), ("bütün", 64.28, 64.42), ("ruhsatı", 64.42, 64.70), ("ona", 64.70, 64.82), ("aittir", 64.82, 65.24),
    ("dedim", 65.24, 65.38), ("E", 65.80, 66.28), ("tamam", 66.28, 66.50), ("o", 66.50, 66.68), ("da", 66.68, 66.78), ("doğru", 66.78, 67.02),
    ("Ama", 67.16, 67.48), ("bir", 67.48, 67.62), ("şey", 67.62, 67.70), ("merak", 67.70, 67.90), ("ediyorum", 67.90, 68.08), ("abi", 68.08, 68.28),
    ("dedim", 68.28, 68.50), ("Bu", 68.66, 69.08), ("aracın", 69.08, 69.48), ("motorlu", 69.48, 69.92), ("taşıtlar", 69.92, 70.24), ("vergisini", 70.24, 70.54),
    ("kim", 70.54, 70.78), ("ödüyor", 70.78, 71.04), ("dedi", 71.04, 71.20), ("Ha", 73.78, 74.26), ("onu", 74.26, 74.58), ("ben", 74.58, 74.82),
    ("ödüyorum", 74.82, 75.12), ("dedi", 75.12, 75.34), ("Eee", 76.78, 77.26), ("dedim", 77.26, 77.54), ("abi", 77.54, 77.84), ("Mülk", 78.50, 78.98),
    ("Allah'ın", 78.98, 79.42), ("vergi", 79.42, 79.74), ("kulun", 79.74, 79.94), ("Allah", 81.00, 81.48), ("güle", 81.48, 81.80), ("güle", 81.80, 81.98),
    ("kullanmak", 81.98, 82.40), ("nasip", 82.40, 82.70), ("etsin", 82.70, 82.92),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.2, "Bizim mahallede oturan, durumu iyi bi' abi var."),
    (2.3, 3.55, "Kendini bize karşı korumak için…"),
    (3.6, 5.6, "\"İşler nasıl?\" diyoruz. \"İş çok, para yok.\" diyor."),
    (5.72, 7.9, "\"Nasıl yani?\" diyoruz. \"Yaprak kımıldamıyor.\" diyor."),
    (7.96, 10.4, "Ne demekse, böyle yaratıcı şeyler bulmuş. Yani değişik."),
    (10.68, 12.85, "Bizim mahalleye yakın AVM'de karşılaştık."),
    (12.9, 15.25, "AVM dedimse de öyle üst segment AVM'ler değil."),
    (15.32, 17.55, "Kanyon, İstinye Park gibi yerler değil."),
    (17.64, 19.05, "Kenar mahalle AVM'si."),
    (19.12, 20.8, "Bunları size nasıl anlatabilirim?"),
    (20.88, 23.9, "Böyle El Si Vaykiki'nin pik yaptığı AVM'ler."),
    (24.78, 26.4, "Defakto'nun outlet'i var ya."),
    (27.02, 29.0, "Ve kadınlar sırada: \"Bayan, sen sırada mısın?\""),
    (29.04, 30.6, "\"Evet bayan, ben sırada bekliyorum.\" dedi."),
    (31.0, 34.2, "Yani kadınların birbirine \"bayan\" diye hitap ettiği AVM'ler."),
    (35.12, 37.4, "Ve bunun da hiç sorunu olmadığı yerler."),
    (38.92, 41.3, "\"Abi\" dedi, \"işin bittiyse seni eve bırakayım.\""),
    (41.68, 43.3, "\"Arabayla mı geldin?\" \"Evet\" dedi."),
    (43.66, 45.6, "AVM'nin otoparkına bi' indik."),
    (46.16, 47.45, "Deli gibi bi' cipin yanında durdu."),
    (47.52, 49.4, "Benden büyük cip. Markasını bile söyleyemiyorum."),
    (49.5, 51.0, "Reyn Rover mı? Roleks mi?"),
    (51.56, 53.9, "O saat markası mıydı? Rover mıydı?"),
    (54.8, 56.6, "\"Abi\" dedim, \"bu araba senin mi?\""),
    (56.82, 58.6, "\"Mülk Allah'ındır.\" dedi."),
    (59.2, 60.7, "Doğru, inanan insanlarız."),
    (60.88, 62.6, "\"Ruhsatı kimin abi?\" dedim."),
    (63.3, 65.7, "\"Yeryüzünün ve gökyüzünün bütün ruhsatı O'na aittir.\""),
    (65.8, 67.1, "E tamam, o da doğru."),
    (67.16, 68.6, "\"Ama bi' şey merak ediyorum abi.\" dedim."),
    (68.66, 71.6, "\"Bu aracın motorlu taşıtlar vergisini kim ödüyor?\" dedim."),
    (73.78, 75.9, "\"Haa, onu ben ödüyorum.\" dedi."),
    (76.78, 78.4, "\"Eee\" dedim, \"abi.\""),
    (78.5, 80.7, "\"Mülk Allah'ın, vergi kulun.\""),
    (81.0, 83.6, "\"Allah güle güle kullanmak nasip etsin.\""),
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


GECISLER = [2.25, 4.48, 5.68, 6.62, 7.92, 10.62, 13.72, 17.55, 24.7, 27.0, 29.0, 31.0, 38.85, 41.6, 43.6, 46.1, 49.45, 54.75, 56.75, 59.1, 60.8, 63.2, 65.75, 68.5, 71.4, 76.65, 80.85]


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
for t0 in (0.7, 14.3, 18.0, 28.15, 29.0, 49.6, 63.6):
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
print(f"{N} kare ağız + yüz verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
print("göz kırpma kareleri:", [round(float(t), 2) for t, k, kp in zip(T[1:], kirp[1:], kirp[:-1]) if k and not kp])
