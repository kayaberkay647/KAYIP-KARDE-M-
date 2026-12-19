#!/usr/bin/env python3
"""ALIŞVERİŞ YAPANI MAKBUL — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sohbet sunucusu tersinden anlatıyor: kadının çok alışveriş yapanı makbuldür; poşetler, bir çuval para, tek tıkla kargo, taksitli kart… ve sonunda koca kafası deniz, sahilde keyif yapar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 38.4           # video 47.55 sn; konuşma 37.90'da biter, ardından gelen şarkı kesilir (38.4'te kısılarak biter)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.06), ("kadının", 0.06, 0.50), ("çok", 0.50, 0.70), ("alışverişi", 0.70, 1.34), ("yapanı", 1.34, 1.62), ("makbuldür", 1.62, 2.04),
    ("Kazanıp", 2.12, 2.62), ("çalışacak", 2.62, 3.18), ("eli", 3.24, 3.44), ("poşetli", 3.44, 4.02), ("hışır", 4.04, 4.40), ("hışır", 4.40, 4.66),
    ("dolanacak", 4.66, 5.14), ("Yeri", 5.26, 5.52), ("geldi", 5.52, 5.76), ("mi", 5.76, 5.96), ("iki", 5.96, 6.16), ("çaput", 6.16, 6.56),
    ("bir", 6.56, 6.70), ("çantaya", 6.70, 7.12), ("bir", 7.12, 7.34), ("çuval", 7.34, 7.70), ("para", 7.70, 7.84), ("dökecek", 7.84, 8.28),
    ("Keyfinden", 8.38, 8.72), ("yanını", 8.72, 9.32), ("öte", 9.32, 9.56), ("yanına", 9.56, 9.88), ("devirip", 9.88, 10.34), ("gezecek", 10.34, 10.74),
    ("Böyle", 10.78, 10.94), ("hiçbir", 10.94, 11.22), ("şey", 11.22, 11.44), ("harcamayan", 11.44, 11.98), ("erkeğin", 12.10, 12.54), ("parasına", 12.54, 12.94),
    ("düşmanlığı", 12.94, 13.46), ("olmayan", 13.46, 13.80), ("kadın", 13.80, 14.04), ("mı", 14.04, 14.16), ("olur", 14.16, 14.32), ("ya", 14.32, 14.46),
    ("Kadın", 14.62, 14.92), ("dediğin", 14.92, 15.18), ("alışverişi", 15.18, 15.70), ("sevecek", 15.70, 16.12), ("ekonomiye", 16.24, 16.74), ("can", 16.74, 16.90),
    ("gelecek", 16.90, 17.28), ("İnternetten", 17.48, 18.04), ("tek", 18.04, 18.44), ("tıkla", 18.44, 18.80), ("her", 18.80, 18.94), ("şeyi", 18.94, 19.16),
    ("adrese", 19.16, 19.54), ("getirecek", 19.54, 20.02), ("Keyif", 20.08, 20.34), ("bu", 20.34, 20.50), ("çatarım", 20.50, 21.10), ("param", 21.10, 21.34),
    ("var", 21.34, 21.58), ("harcarım", 21.58, 22.04), ("diyecek", 22.04, 22.34), ("Karta", 22.42, 22.72), ("taksiti", 22.72, 23.14), ("sevecek", 23.14, 23.64),
    ("sevdiceğine", 23.76, 24.32), ("bunlar", 24.32, 24.54), ("zaruri", 24.54, 25.08), ("ihtiyaç", 25.08, 25.66), ("Her", 25.70, 25.86), ("şey", 25.86, 26.12),
    ("senin", 26.12, 26.40), ("için", 26.40, 26.62), ("aslanım", 26.62, 27.10), ("diyecek", 27.10, 27.38), ("Günün", 27.38, 27.78), ("sonunda", 27.78, 28.18),
    ("bu", 28.18, 28.32), ("kadına", 28.32, 28.74), ("yani", 28.80, 29.24), ("sevdiceğine", 29.24, 29.96), ("yaptığın", 29.96, 30.44), ("her", 30.44, 30.64),
    ("şey", 30.64, 30.90), ("sana", 30.90, 31.24), ("yol, su", 31.24, 31.78), ("elektrik", 31.78, 32.36), ("olarak", 32.36, 32.58), ("gelecek", 32.58, 33.00),
    ("O", 33.18, 33.28), ("yüzden", 33.28, 33.56), ("hiç", 33.56, 33.90), ("kısma", 33.90, 34.42), ("kartı", 34.52, 34.94), ("nakiti", 34.94, 35.26),
    ("ver", 35.26, 35.46), ("ona", 35.46, 35.70), ("bir", 35.86, 35.98), ("ömür", 35.98, 36.46), ("kafan", 36.46, 36.84), ("deniz", 36.84, 37.12),
    ("otur", 37.12, 37.40), ("bir", 37.40, 37.58), ("yanına", 37.58, 37.90),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.06, "Bir kadının [çok alışveriş yapanı] makbuldür."),
    (2.12, 3.2, "[Kazanıp çalışacak,]"),
    (3.24, 5.14, "eli poşetli, [hışır hışır] dolanacak."),
    (5.26, 8.3, "Yeri geldi mi [iki çaput bir çantaya] [bir çuval para] dökecek."),
    (8.38, 10.74, "Keyfinden [yanını öte yanına] devirip gezecek."),
    (10.78, 12.0, "Böyle [hiçbir şey harcamayan,]"),
    (12.1, 14.5, "[erkeğin parasına düşmanlığı] olmayan kadın mı olur ya?"),
    (14.62, 16.14, "Kadın dediğin [alışverişi sevecek,]"),
    (16.24, 17.3, "[ekonomiye can] gelecek."),
    (17.48, 20.02, "İnternetten [tek tıkla] her şeyi adrese getirecek."),
    (20.08, 22.36, "\"[Keyif bu,] çatarım, [param var harcarım\"] diyecek."),
    (22.42, 23.66, "Karta [taksiti] sevecek."),
    (23.76, 25.68, "Sevdiceğine: \"Bunlar [zaruri ihtiyaç.]"),
    (25.7, 27.36, "Her şey senin için, [aslanım\"] diyecek."),
    (27.38, 30.0, "Günün sonunda bu kadına, [yani sevdiceğine]"),
    (30.0, 33.02, "yaptığın her şey sana [yol, su, elektrik] olarak gelecek."),
    (33.18, 35.72, "O yüzden [hiç kısma,] kartı nakiti [ver ona,]"),
    (35.86, 37.95, "bir ömür [kafan deniz,] otur bir yanına."),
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


GECISLER = [2.08, 5.2, 8.33, 10.76, 14.52, 17.4, 20.05, 22.38, 23.7, 27.38, 33.1, 35.8]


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
for t0 in (1.62, 4.04, 4.4, 16.25, 18.44, 22.75, 26.62, 31.24, 31.5, 31.8):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.45, 0, 1)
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
