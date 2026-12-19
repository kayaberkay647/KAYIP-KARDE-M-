#!/usr/bin/env python3
"""ÜZÜM AĞACI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Nuh aleyhisselamın diktiği üzüm ağacı yeşermez; şeytan izin ister, yedi hayvanın kanını köküne akıtır; ağaç yetmiş renkli üzüm verir. Bu yüzden şarap içenin bu hayvanların huylarını aldığı söylenir. Hz. Nuh tasvir edilmez (nur); şeytan yüzsüz bir gölge, hayvanlar yalnız simge; kan ve kesim gösterilmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 54.8           # video 54.80 sn; anlatım 54.0'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Nuh", 0.00, 0.34), ("aleyhisselam", 0.34, 1.16), ("bir", 1.16, 1.58), ("üzüm", 1.58, 2.02), ("ağacı", 2.02, 2.32), ("dikmişti", 2.32, 2.92),
    ("ağaç", 2.96, 3.56), ("yeşermedi", 3.56, 4.28), ("Şeytanı", 5.24, 6.08), ("aleyhillâne", 6.08, 6.74), ("Hazreti", 6.88, 7.66), ("Nuhun", 7.66, 7.98),
    ("huzuruna", 7.98, 8.52), ("çıkıpYa", 8.52, 9.76), ("Nuh", 9.76, 10.20), ("bana", 10.26, 11.02), ("müsaade", 11.02, 11.52), ("et", 11.52, 11.82),
    ("bu", 11.88, 12.30), ("ağacın", 12.30, 12.80), ("dibine", 12.80, 13.28), ("yedi", 13.28, 13.52), ("şey", 13.52, 13.70), ("keseyim", 13.70, 14.28),
    ("bu", 14.40, 14.78), ("ağaç", 14.78, 15.12), ("yeşersin", 15.12, 15.82), ("dedi", 15.82, 16.00), ("Nuh", 16.38, 16.80), ("aleyhisselam", 16.80, 17.52),
    ("müsaade", 17.52, 17.86), ("etti", 17.86, 18.10), ("Şeytan", 18.96, 19.38), ("da", 19.38, 19.52), ("o", 19.52, 19.96), ("ağacın", 19.96, 20.38),
    ("dibine", 20.38, 20.68), ("bir", 20.68, 21.20), ("arslan", 21.20, 21.74), ("bir", 21.82, 22.20), ("maymun", 22.20, 22.64), ("bir", 22.74, 23.12),
    ("kelp", 23.12, 23.60), ("bir", 23.62, 23.98), ("horoz", 23.98, 24.38), ("bir", 24.50, 24.88), ("tilki", 24.88, 25.36), ("bir", 25.42, 25.92),
    ("ayı", 25.92, 26.34), ("bir", 26.34, 26.76), ("kedi", 26.76, 27.18), ("kesip", 27.18, 27.98), ("o", 27.98, 28.34), ("üzüm", 28.34, 28.70),
    ("ağacının", 28.70, 29.12), ("köküne", 29.12, 29.54), ("kanlarını", 29.54, 30.00), ("akıttı", 30.00, 30.60), ("Üzüm", 31.16, 31.56), ("ağacı", 31.56, 31.88),
    ("anında", 31.88, 32.28), ("yeşillenmeye", 32.28, 32.94), ("başladı", 32.94, 33.38), ("ve", 33.38, 33.90), ("yetmiş", 33.90, 34.26), ("renkli", 34.26, 34.70),
    ("üzüm", 34.70, 35.10), ("verdi", 35.10, 35.32), ("Halbuki", 35.54, 36.28), ("o", 36.28, 36.82), ("zamana", 36.82, 37.22), ("kadar", 37.22, 37.48),
    ("o", 37.48, 37.64), ("ağacın", 37.64, 38.06), ("meyvesi", 38.06, 38.64), ("yalnız", 38.64, 39.10), ("bir", 39.10, 39.30), ("renkliydi", 39.30, 39.84),
    ("Bundan", 40.12, 40.82), ("dolayıdır", 40.82, 41.22), ("ki", 41.22, 41.48), ("şarap", 41.52, 42.30), ("içen", 42.30, 42.54), ("kimse", 42.54, 42.74),
    ("arslan", 42.74, 43.22), ("gibi", 43.22, 43.46), ("şecaatlı", 43.46, 44.08), ("tilki", 44.22, 44.82), ("gibi", 44.82, 45.00), ("kurnaz", 45.00, 45.60),
    ("kaplan", 45.62, 46.20), ("gibi", 46.20, 46.46), ("öfkeli", 46.46, 46.92), ("maymun", 47.06, 47.80), ("gibi", 47.80, 47.98), ("maskara", 47.98, 48.46),
    ("kelp", 48.62, 49.32), ("gibi", 49.32, 49.46), ("yırtıcı", 49.46, 49.92), ("tilki", 50.12, 50.80), ("gibi", 50.80, 50.98), ("intikamcı", 50.98, 51.64),
    ("horoz", 51.86, 52.46), ("gibi", 52.46, 52.66), ("bağırıcı", 52.66, 53.22), ("olur", 53.22, 53.42), ("derler", 53.56, 54.18),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.9, "[Nuh] aleyhisselam bir [üzüm ağacı] dikmişti,"),
    (2.96, 4.6, "ağaç [yeşermedi]."),
    (5.24, 6.86, "[Şeytan-ı] aleyhillâne,"),
    (6.88, 9.0, "Hazreti Nuh'un huzuruna çıkıp,"),
    (9.06, 11.84, "\"Ya Nuh, bana [müsaade] et,"),
    (11.88, 14.36, "bu ağacın dibine [yedi şey] keseyim,"),
    (14.4, 16.34, "bu ağaç [yeşersin]\" dedi."),
    (16.38, 18.9, "Nuh aleyhisselam [müsaade] etti."),
    (18.96, 20.64, "Şeytan da o ağacın dibine"),
    (20.68, 23.58, "bir [arslan], bir [maymun], bir [kelp],"),
    (23.62, 26.3, "bir [horoz], bir [tilki], bir [ayı],"),
    (26.34, 27.96, "bir [kedi] kesip,"),
    (27.98, 31.1, "o üzüm ağacının köküne kanlarını akıttı."),
    (31.16, 33.36, "Üzüm ağacı anında [yeşillenmeye] başladı"),
    (33.38, 35.5, "ve [yetmiş renkli] üzüm verdi."),
    (35.54, 37.46, "Halbuki o zamana kadar"),
    (37.48, 40.0, "o ağacın meyvesi yalnız [bir renkliydi]."),
    (40.12, 41.5, "Bundan dolayıdır ki,"),
    (41.52, 42.72, "[şarap] içen kimse"),
    (42.74, 44.2, "[arslan] gibi şecaatlı,"),
    (44.22, 45.6, "[tilki] gibi kurnaz,"),
    (45.62, 47.04, "[kaplan] gibi öfkeli,"),
    (47.06, 48.6, "[maymun] gibi maskara,"),
    (48.62, 50.1, "[kelp] gibi yırtıcı,"),
    (50.12, 51.84, "[tilki] gibi intikamcı,"),
    (51.86, 53.54, "[horoz] gibi bağırıcı olur,"),
    (53.56, 54.5, "derler."),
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


GECISLER = [5.0, 9.0, 16.35, 18.95, 28.0, 31.1, 35.5, 40.0, 42.7]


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
for t0 in (0.3, 3.1, 5.5, 9.4, 12.0, 14.6, 17.4, 21.2, 22.2, 23.1, 24.0, 24.9, 25.9, 26.8, 34.3, 35.7, 36.4, 37.4, 38.6, 41.6, 42.74, 44.22, 45.62, 47.06, 48.62, 50.12, 51.86, 53.6):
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
