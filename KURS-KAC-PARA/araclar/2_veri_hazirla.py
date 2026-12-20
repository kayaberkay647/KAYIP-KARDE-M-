#!/usr/bin/env python3
"""KURS KAÇ PARA — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Yol verme yüzünden minibüs şoförüyle kapışan anlatıcı 'seni döverim' der; şoför bir telefonla 30 kişi çağırır. Anlatıcı da boks hocası arkadaşı Cengiz'i arar. Cengiz gelir, 30 kişiyi tek tek devirir; sersemleyip uzaklaşanlardan biri dönüp sorar: 'Sizin kurs kaç para?' Piksel referans videosunun retro oyun görünümünde: izometrik stand-up sahnesi ve cadde, üstte ÖFKE ve AYAKTA göstergeleri, mor Cengiz tanıtım kartı, çizgi film kavgası (yıldızlar, PAT/KÜT), kutulu altyazı. Her erkek karakterin ağzı yalnız kendi alıntı sözünde oynar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 88.5           # video 88.6 sn; son söz 84.74'te biter, ardından alkış
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Yol", 0.00, 0.34), ("verme", 0.34, 0.58), ("meselesinden", 0.58, 1.28), ("ben", 1.28, 1.50), ("bir", 1.50, 1.68), ("minibüs", 1.68, 2.12),
    ("şoförü", 2.12, 2.58), ("arkadaşımıza", 2.58, 3.26), ("kapıştım", 3.26, 3.80), ("İndim", 3.94, 4.42), ("araçtan", 4.42, 4.98), ("o", 4.98, 5.14),
    ("da", 5.14, 5.26), ("indi", 5.26, 5.56), ("Şu", 5.66, 5.82), ("boylarda", 5.82, 6.30), ("bir", 6.30, 6.50), ("adam", 6.50, 6.76),
    ("Net", 6.92, 7.26), ("konuştum", 7.26, 8.00), ("Seni", 8.06, 8.58), ("dedim", 8.58, 8.90), ("döverim", 8.90, 9.50), ("Döverim", 10.32, 10.98),
    ("yani", 10.98, 11.08), ("o", 11.08, 11.22), ("gün", 11.22, 11.38), ("öyle", 11.38, 11.56), ("bir", 11.56, 11.72), ("netlik", 11.72, 12.12),
    ("var", 12.12, 12.24), ("üzerimde", 12.24, 12.68), ("Bekle", 13.60, 14.26), ("dedi", 14.26, 14.50), ("adam", 14.50, 14.76), ("çağıracağım", 14.76, 15.40),
    ("Dedim", 15.52, 15.96), ("çağır", 15.96, 16.38), ("Bir", 16.85, 17.18), ("telefon", 17.18, 17.68), ("30", 17.68, 18.38), ("kişi", 18.38, 18.98),
    ("geldi", 18.98, 19.40), ("Dedim", 19.58, 20.18), ("bir", 20.18, 20.30), ("saniye", 20.30, 20.82), ("Ben", 20.94, 21.50), ("de", 21.50, 21.76),
    ("adam", 21.76, 22.02), ("çağıracağım", 22.02, 22.78), ("Şimdi", 23.14, 23.50), ("benim", 23.50, 23.84), ("de", 23.84, 24.10), ("Cengiz", 24.10, 24.98),
    ("adında", 24.98, 25.46), ("bir", 25.46, 25.58), ("arkadaşım", 25.58, 26.08), ("var", 26.08, 26.26), ("Boks", 26.36, 26.68), ("eğitmeni", 26.68, 27.26),
    ("kendisi", 27.26, 27.60), ("Aradım", 27.82, 28.34), ("Cengiz", 28.34, 28.68), ("dedim", 28.68, 28.82), ("Dedim", 28.82, 28.90), ("Cengiz", 28.90, 29.34),
    ("durumlar", 29.34, 30.14), ("böyleyken", 30.14, 30.82), ("böyle", 30.82, 31.16), ("gel", 31.16, 32.02), ("baba", 32.02, 32.36), ("Cengiz", 32.72, 33.40),
    ("5", 33.40, 33.72), ("dakika", 33.72, 34.52), ("içinde", 34.52, 34.88), ("geldi", 34.88, 35.20), ("Kardeşim", 35.78, 36.46), ("dedi", 36.46, 36.64),
    ("bana", 36.64, 36.92), ("ilginç", 36.92, 37.52), ("bir", 37.52, 37.54), ("tarzı", 37.54, 38.16), ("var", 38.16, 38.36), ("Senin", 39.04, 39.38),
    ("dediği", 39.38, 40.02), ("canını", 40.02, 40.54), ("mı", 40.54, 40.74), ("sıktılar", 40.74, 41.26), ("Dedim", 41.56, 42.10), ("valla", 42.10, 42.28),
    ("sıktılar", 42.28, 42.86), ("Kim", 43.14, 43.70), ("sıktı", 43.70, 44.22), ("dedi", 44.22, 44.38), ("Dedim", 44.60, 45.06), ("önce", 45.06, 45.24),
    ("bu", 45.24, 45.46), ("sıktı", 45.46, 46.02), ("Sonra", 47.28, 47.96), ("hepsi", 47.96, 48.54), ("sıktı", 48.54, 48.88), ("Cengiz", 49.16, 49.84),
    ("döndü", 49.84, 50.22), ("bunları", 50.22, 50.42), ("siz", 50.42, 50.64), ("dedi", 50.64, 50.92), ("benim", 50.92, 51.30), ("kardeşimin", 51.30, 52.10),
    ("canını", 52.10, 52.52), ("sıkmışsınız", 52.52, 53.22), ("dedi", 53.22, 53.58), ("İşlerinden", 53.92, 54.56), ("bir", 54.56, 54.72), ("vırtkel", 54.72, 55.00),
    ("ağzına", 55.00, 55.32), ("sıktıklar", 55.32, 55.78), ("Ne", 55.82, 55.92), ("olacak", 55.92, 56.18), ("dedi", 56.18, 56.52), ("Cengiz", 56.72, 57.26),
    ("buna", 57.26, 57.42), ("kafayı", 57.42, 57.78), ("bir", 57.78, 57.88), ("koydu", 57.88, 58.18), ("vırtkel", 58.18, 58.38), ("ağzına", 58.38, 58.78),
    ("Daha", 58.82, 59.22), ("sonra", 59.22, 60.00), ("Cengiz", 60.00, 60.48), ("bu", 60.48, 60.64), ("30", 60.64, 61.08), ("kişi", 61.08, 61.48),
    ("yumruktan", 61.48, 61.86), ("geçirmeye", 61.86, 62.28), ("başladı", 62.28, 62.62), ("Bak", 62.84, 63.06), ("vurduğu", 63.06, 63.58), ("devriliyor", 63.58, 64.20),
    ("Yine", 64.48, 65.20), ("devrilen", 65.20, 65.58), ("böyle", 65.58, 65.72), ("yerde", 65.72, 65.94), ("kısa", 65.94, 66.22), ("süreli", 66.22, 66.44),
    ("bir", 66.44, 66.48), ("baygınlık", 66.48, 66.84), ("geçipten", 66.84, 67.18), ("sonra", 67.18, 67.36), ("ayılıyor", 67.36, 67.92), ("Daha", 68.16, 68.46),
    ("sonra", 68.46, 68.74), ("ayıldığı", 68.74, 69.18), ("yöne", 69.18, 69.38), ("doğru", 69.38, 69.58), ("böyle", 69.58, 69.80), ("eminecek", 69.80, 70.24),
    ("Küçük", 70.38, 71.10), ("adımlarla", 71.10, 71.96), ("şuursuzca", 71.96, 73.78), ("olay", 73.78, 74.56), ("mahallinden", 74.56, 75.32), ("uzaklaşmaya", 75.32, 76.64),
    ("çalışıyor", 76.64, 77.32), ("Yalnız", 77.44, 77.88), ("biri", 77.88, 78.08), ("bombayı", 78.08, 78.50), ("patlattı", 78.50, 79.22), ("Böyle", 79.24, 79.74),
    ("giderken", 79.74, 80.38), ("giderken", 80.38, 80.86), ("döndü", 80.86, 81.32), ("ve", 81.32, 81.44), ("Cengiz", 81.44, 81.80), ("aynen", 81.80, 82.10),
    ("şunu", 82.10, 82.38), ("sordu", 82.38, 82.84), ("Sizin", 82.96, 83.48), ("dedi", 83.48, 83.64), ("kurs", 83.64, 84.10), ("kaç", 84.10, 84.42),
    ("para", 84.42, 84.74),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 3.82, "Yol verme meselesinden ben bir minibüs şoförü arkadaşımızla kapıştım."),
    (3.94, 5.6, "İndim araçtan, o da indi."),
    (5.66, 6.86, "Şu boylarda bir adam."),
    (6.92, 9.6, "Net konuştum. \"Seni\" dedim, \"döverim.\""),
    (10.32, 12.9, "Döverim yani, o gün öyle bir netlik var üzerimde."),
    (13.6, 15.46, "\"Bekle\" dedi, \"adam çağıracağım.\""),
    (15.52, 16.9, "Dedim: \"Çağır.\""),
    (17.1, 19.46, "Bir telefon, 30 kişi geldi."),
    (19.58, 22.9, "Dedim: \"Bir saniye. Ben de adam çağıracağım.\""),
    (23.14, 26.3, "Şimdi benim de Cengiz adında bir arkadaşım var."),
    (26.36, 27.7, "Boks eğitmeni kendisi."),
    (27.82, 32.5, "Aradım. \"Cengiz\" dedim, \"durumlar böyleyken böyle, gel baba.\""),
    (32.72, 35.4, "Cengiz 5 dakika içinde geldi."),
    (35.78, 38.6, "\"Kardeşim\" dedi bana, ilginç bir tarzı var."),
    (39.24, 41.4, "\"Senin\" dedi, \"canını mı sıktılar?\""),
    (41.56, 42.96, "Dedim: \"Valla sıktılar.\""),
    (43.14, 44.5, "\"Kim sıktı?\" dedi."),
    (44.6, 46.4, "Dedim: \"Önce bu sıktı.\""),
    (47.28, 49.0, "\"Sonra hepsi sıktı.\""),
    (49.16, 53.7, "Cengiz döndü bunlara: \"Siz\" dedi, \"benim kardeşimin canını sıkmışsınız.\""),
    (53.92, 56.6, "İçlerinden bir vırtgel ağızlı: \"Ne olacak?\" dedi."),
    (56.72, 58.8, "Cengiz buna kafayı bir koydu, vırtgel ağzı yerde."),
    (58.82, 62.7, "Daha sonra Cengiz bu 30 kişiyi yumruktan geçirmeye başladı."),
    (62.84, 64.4, "Bak, vurduğu devriliyor."),
    (64.48, 68.0, "Devrilen yerde kısa süreli bir baygınlık geçirip sonra ayılıyor."),
    (68.16, 70.3, "Daha sonra ayıldığı yöne doğru böyle..."),
    (70.38, 73.6, "küçük adımlarla, şuursuzca"),
    (73.7, 77.4, "olay mahallinden uzaklaşmaya çalışıyor."),
    (77.44, 79.22, "Yalnız biri bombayı patlattı."),
    (79.24, 82.9, "Böyle giderken giderken döndü ve Cengiz'e aynen şunu sordu:"),
    (82.96, 85.4, "\"Sizin\" dedi, \"kurs kaç para?\""),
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


GECISLER = [3.9, 5.6, 6.9, 9.65, 13.5, 17.05, 19.5, 23.05, 27.75, 32.6, 35.65, 39.1, 43.0, 49.1, 56.65, 58.85, 64.35, 68.1, 77.4, 82.9, 85.6]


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
for t0 in (4.0, 11.0, 17.6, 23.3, 26.3, 33.0, 37.0, 57.85, 59.2, 60.4, 61.6, 62.8, 67.4, 80.9, 84.0):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.3, 0, 1)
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
