#!/usr/bin/env python3
"""DERT HAVUZU — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Herkes dertlerini bir havuza atsa ve oradan bir dert çeksen, kabul eder miydin? Dertlerimizin bile değerini bilmek.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 42.3           # video 52.2 sn; son söz 41.74'te biter, ardından gelen şarkı kesildi; müzik 8 dB kısıldı
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Geçenlerde", 0.00, 0.42), ("Nesrin", 0.42, 0.78), ("bana", 0.78, 1.00), ("bir", 1.00, 1.22), ("cümle", 1.22, 1.50), ("kurdu", 1.50, 2.04),
    ("biliyor", 2.04, 2.20), ("musun", 2.20, 2.40), ("Canı", 2.58, 3.04), ("sıkkındı", 3.04, 3.48), ("birazcık", 3.48, 3.84), ("Ben", 3.94, 4.20),
    ("dedim", 4.20, 4.46), ("ki", 4.46, 4.66), ("çok", 4.66, 5.12), ("dedim", 5.12, 5.34), ("kafana", 5.34, 5.68), ("takıyorsun", 5.68, 6.00),
    ("ya", 6.00, 6.22), ("dedi", 6.22, 6.40), ("Aslında", 6.52, 6.84), ("dedi", 6.84, 7.02), ("evet", 7.02, 7.30), ("dedi", 7.30, 7.50),
    ("çok", 7.50, 7.70), ("kafama", 7.70, 8.18), ("takıyorum", 8.18, 8.54), ("dedi", 8.54, 8.76), ("Sorunlarıma", 8.98, 9.50), ("dedi", 9.50, 9.62),
    ("baktım", 9.62, 10.06), ("da", 10.06, 10.18), ("dedi", 10.18, 10.32), ("İnternetten", 10.76, 11.28), ("dedi", 11.28, 11.52), ("bir", 11.52, 11.68),
    ("cümle", 11.68, 11.94), ("gördüm", 11.94, 12.32), ("dedi", 12.32, 12.46), ("Onu", 12.54, 12.68), ("söylemek", 12.68, 13.14), ("isterim", 13.14, 13.48),
    ("şimdi", 13.48, 13.62), ("sana", 13.62, 13.82), ("dedi", 13.82, 14.00), ("Dünyadaki", 14.26, 14.78), ("her", 14.78, 15.06), ("insan", 15.06, 15.46),
    ("dertlerini", 15.46, 16.30), ("yazıp", 16.30, 17.14), ("bir", 17.14, 18.56), ("yere", 18.56, 18.80), ("atsa", 18.80, 19.26), ("sen", 19.26, 21.12),
    ("de", 21.12, 21.34), ("dahil", 21.34, 21.80), ("Ve", 22.10, 22.62), ("sonrasında", 22.62, 23.06), ("o", 23.06, 23.20), ("dert", 23.20, 23.54),
    ("havuzundan", 23.54, 24.52), ("bir", 24.52, 24.78), ("dert", 24.78, 25.24), ("çeksen", 25.24, 25.80), ("kabul", 25.80, 26.38), ("müsün", 26.38, 26.90),
    ("dedi", 26.90, 27.42), ("ve", 27.42, 27.62), ("düşündüm", 27.62, 28.06), ("Değilim", 28.06, 28.54), ("abi", 28.54, 28.70), ("düşündüm", 28.70, 29.44),
    ("ve", 29.44, 29.62), ("değilim", 29.62, 30.40), ("yani", 30.40, 30.60), ("Kim", 31.40, 31.92), ("bilir", 31.92, 32.24), ("ne", 32.24, 32.34),
    ("dertler", 32.34, 32.76), ("vardır", 32.76, 33.00), ("dedim", 33.00, 33.30), ("sonrasında", 33.30, 33.90), ("da", 33.90, 34.02), ("Eh", 34.70, 35.22),
    ("dedi", 35.22, 35.48), ("o", 35.48, 35.72), ("da", 35.72, 35.84), ("dedi", 35.84, 36.08), ("ben", 36.08, 36.92), ("de", 36.92, 37.12),
    ("dedi", 37.12, 37.26), ("kabul", 37.26, 37.50), ("etmiyorum", 37.50, 37.86), ("dedi", 37.86, 38.12), ("Yani", 38.24, 38.66), ("bazen", 38.66, 39.52),
    ("dertlerimizin", 39.52, 40.16), ("bile", 40.16, 40.30), ("değerini", 40.30, 40.68), ("bilmemiz", 40.68, 41.08), ("gerekiyor", 41.08, 41.42), ("demek", 41.42, 41.56),
    ("ki", 41.56, 41.74),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.45, "Geçenlerde Nesrin bana [bir cümle kurdu,] biliyor musun?"),
    (2.55, 3.9, "Canı [sıkkındı] birazcık."),
    (3.94, 6.45, "Ben dedim ki: \"Çok [kafana takıyorsun] ya.\""),
    (6.5, 8.85, "Dedi ki: \"Aslında evet, [çok kafama takıyorum.]\""),
    (8.95, 10.5, "\"[Sorunlarıma] baktım da...\""),
    (10.7, 12.5, "\"İnternetten [bir cümle] gördüm,"),
    (12.5, 14.1, "onu söylemek isterim şimdi sana:\""),
    (14.2, 17.2, "\"Dünyadaki [her insan] dertlerini yazıp"),
    (17.2, 21.95, "bir yere atsa, [sen de dahil,]"),
    (22.05, 25.3, "ve sonrasında o [dert havuzundan] bir dert çeksen,"),
    (25.3, 27.45, "[kabul müsün?]\" dedi."),
    (27.45, 30.7, "Düşündüm. [Değilim abi,] düşündüm ve değilim yani."),
    (31.3, 34.1, "\"Kim bilir [ne dertler] vardır\" dedim."),
    (34.6, 38.15, "\"Eh,\" dedi, \"o da, ben de [kabul etmiyorum.]\""),
    (38.2, 41.9, "Yani bazen [dertlerimizin bile değerini] bilmemiz gerekiyor demek ki."),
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


GECISLER = [2.5, 3.92, 6.45, 10.55, 14.1, 17.2, 22.0, 25.3, 27.45, 31.25, 34.5, 38.2]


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
for t0 in (0.15, 19.5, 25.6):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.5, 0, 1)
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
