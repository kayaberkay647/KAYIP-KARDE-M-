#!/usr/bin/env python3
"""İMAMIN SENESİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir imam secdede yanlışlıkla gaz kaçırır; utancından cemaat secdedeyken sessizce çıkar, ailesini alıp köyden kaçar. 10 yıl sonra 'nasıl olsa unutmuşlardır' diye köye döner; kahvede küçük Hidayet'e yaşını sorar: 'İmamın osurduğu sene doğmuşum!' Piksel referans videosunun retro oyun görünümünde: izometrik stüdyo, cami, köy ve kahvehane; üstte UTANÇ ve ZAMAN göstergeleri, mor '10 yıl sonra' kartı, kutulu altyazı. İmamın kendi sorusunda ağzı oynar, çocuğun sözleri balonda.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 48.5           # video 48.6 sn; son söz 45.74'te biter, ardından kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("İmamın", 0.00, 0.58), ("birisi", 0.58, 1.08), ("camide", 1.08, 1.74), ("cemaatle", 1.74, 2.28), ("namaz", 2.28, 2.60), ("kıldırırken", 2.60, 3.22),
    ("tam", 3.22, 3.68), ("secdeye", 3.68, 4.34), ("eğildiği", 4.34, 4.82), ("sırada", 4.82, 5.14), ("yanlışlıkla", 5.14, 5.74), ("osurmuş", 5.74, 6.32),
    ("Utancından", 6.34, 7.02), ("ne", 7.02, 7.20), ("yapacağını", 7.20, 7.68), ("bilemeyen", 7.68, 8.18), ("imam", 8.18, 8.56), ("Cemaati", 8.62, 9.36),
    ("secdeden", 9.36, 9.78), ("kaldırmadan", 9.78, 10.62), ("hemen", 10.62, 11.12), ("eve", 11.12, 11.44), ("gidip", 11.44, 11.80), ("eşyalarını", 11.80, 12.32),
    ("hanımını", 12.40, 12.70), ("çocuklarını", 12.76, 13.18), ("toplayıp", 13.18, 13.78), ("köyden", 13.78, 15.08), ("kaçmış", 15.08, 15.68), ("Başka", 16.11, 16.54),
    ("bir", 16.54, 16.68), ("köye", 16.68, 16.96), ("yerleşip", 16.96, 17.48), ("yaklaşık", 17.48, 18.04), ("10", 18.04, 18.30), ("yıl", 18.30, 18.74),
    ("kadar", 18.74, 19.04), ("imamlık", 19.04, 19.62), ("yaptıktan", 19.62, 20.14), ("sonra", 20.14, 20.38), ("kaçtığı", 20.38, 20.98), ("köyü", 20.98, 21.24),
    ("özlemiş", 21.24, 21.72), ("Nasıl", 21.76, 22.04), ("olsa", 22.04, 22.28), ("aradan", 22.28, 22.56), ("10", 22.56, 22.78), ("yıl", 22.78, 23.04),
    ("geçti", 23.04, 23.36), ("unutmuşlardır", 23.36, 24.18), ("diye", 24.18, 24.44), ("düşünerek", 24.44, 24.92), ("köyüne", 24.92, 25.30), ("ziyarete", 25.30, 25.96),
    ("gelmiş", 25.96, 26.24), ("Köyün", 26.56, 26.96), ("kahvesinde", 26.96, 27.46), ("otururken", 27.46, 27.96), ("bütün", 27.96, 28.18), ("cemaat", 28.18, 28.74),
    ("başına", 28.74, 29.00), ("toplanmış", 29.00, 29.66), ("Hoş", 30.00, 30.40), ("sohbet", 30.40, 30.88), ("ederken", 30.88, 31.38), ("o", 31.38, 31.68),
    ("sırada", 31.68, 32.02), ("küçük", 32.02, 32.26), ("bir", 32.26, 32.58), ("çocuk", 32.58, 32.86), ("imamın", 32.86, 33.72), ("dikkatini", 33.72, 34.16),
    ("çekmiş", 34.16, 34.62), ("İmam", 35.02, 35.66), ("çocuğa", 35.66, 36.42), ("o", 36.42, 36.58), ("küçük", 36.58, 36.94), ("adın", 36.94, 37.46),
    ("ne", 37.46, 37.54), ("senin", 37.54, 37.72), ("kaç", 37.72, 37.92), ("yaşındasın", 37.92, 38.50), ("diye", 38.50, 38.62), ("sormuş", 38.62, 38.94),
    ("Ve", 39.14, 39.74), ("çocuk", 39.74, 39.98), ("da", 39.98, 40.16), ("imama", 40.16, 40.50), ("abi", 40.50, 40.82), ("adım", 40.82, 41.26),
    ("Hidayet", 41.26, 41.76), ("fakat", 41.76, 42.08), ("yaşımı", 42.08, 42.46), ("tam", 42.46, 42.64), ("olarak", 42.64, 42.84), ("bilmiyorum", 42.84, 43.26),
    ("İmamın", 43.64, 44.28), ("osurduğu", 44.28, 44.88), ("sene", 44.88, 45.02), ("doğmuşum", 45.02, 45.60), ("demiş", 45.60, 45.74),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.58, "İmamın birisi camide cemaatle namaz kıldırırken,"),
    (2.6, 5.12, "tam secdeye eğildiği sırada"),
    (5.14, 6.32, "yanlışlıkla osurmuş."),
    (6.34, 8.6, "Utancından ne yapacağını bilemeyen imam,"),
    (8.62, 11.1, "cemaati secdeden kaldırmadan"),
    (11.12, 13.76, "hemen eve gidip eşyalarını, hanımını, çocuklarını"),
    (13.78, 15.9, "toplayıp köyden kaçmış."),
    (16.11, 19.02, "Başka bir köye yerleşip yaklaşık 10 yıl kadar"),
    (19.04, 21.74, "imamlık yaptıktan sonra kaçtığı köyü özlemiş."),
    (21.76, 24.16, "\"Nasıl olsa aradan 10 yıl geçti, unutmuşlardır\""),
    (24.18, 26.4, "diye düşünerek köyüne ziyarete gelmiş."),
    (26.56, 29.8, "Köyün kahvesinde otururken bütün cemaat başına toplanmış."),
    (30.0, 32.0, "Hoş sohbet ederken o sırada"),
    (32.02, 34.7, "küçük bir çocuk imamın dikkatini çekmiş."),
    (35.02, 38.98, "İmam çocuğa: \"O küçük, adın ne senin, kaç yaşındasın?\" diye sormuş."),
    (39.14, 41.74, "Ve çocuk da imama: \"Abi, adım Hidayet."),
    (41.76, 43.5, "Fakat yaşımı tam olarak bilmiyorum."),
    (43.64, 46.2, "İmamın osurduğu sene doğmuşum\" demiş."),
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


GECISLER = [2.25, 5.7, 7.0, 8.6, 11.45, 15.9, 19.0, 21.75, 26.45, 29.95, 34.8, 39.05, 43.55, 45.8]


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
for t0 in (4.4, 5.8, 15.0, 16.0, 19.3, 23.2, 33.4, 40.4, 41.8, 43.7):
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
