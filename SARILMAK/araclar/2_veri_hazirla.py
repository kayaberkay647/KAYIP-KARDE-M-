#!/usr/bin/env python3
"""SARILMAK — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sokak röportajındaki amcanın orijinal sesi hafifçe temizlenir; üstüne çok kısık, yumuşak efektler eklenir. Videonun
sonu (konuşma bittikten sonraki müzik/kapanış) alınmaz: ses yumuşakça kısılır. Yüz hareketi (baş eğimi, başı
kaldırma/indirme, dönüş, kaş, gülümseme) mocap.json'dan alınır ve yumuşatılır; kollar çekimlerde elle verilir.
Muhabirin sorusu ("En son kime sarıldın?") altyazıda görünür ama amcanın ağzını oynatmaz.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 31.0           # video 35.3 sn; konuşma 28.9'da biter, sonrası kapanış müziği
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [   # muhabirin sorusu (0.00–1.30) yok: amcanın ağzı oynamasın
    ("onu", 1.38, 1.52), ("söyleyeceğim", 1.52, 2.26), ("bu", 2.36, 2.42),
    ("yirmibeş", 2.42, 2.74), ("gündür", 2.74, 3.36), ("vandayım", 3.36, 3.98), ("desem", 4.94, 5.62), ("ki", 5.62, 5.72), ("torunlarıma", 5.72, 6.38), ("sarıldım", 6.38, 7.06),
    ("hanıma", 7.22, 7.90), ("da", 7.90, 8.04), ("sarılmak", 8.04, 8.56), ("isterim", 8.56, 9.02), ("ama", 9.02, 9.18), ("maalesef", 9.18, 9.82), ("böyle", 9.82, 10.00),
    ("cenevar", 10.00, 10.84), ("olmuş", 10.84, 11.02), ("valla", 11.02, 11.40), ("yani", 12.00, 12.68), ("beni", 12.68, 12.98), ("görünce", 12.98, 13.76), ("şimdi", 15.12, 15.80),
    ("benim", 15.80, 16.14), ("bir", 16.14, 16.42), ("komşum", 16.42, 16.88), ("vardı", 16.88, 17.14), ("her", 18.06, 18.40), ("zaman", 18.40, 18.70), ("çıkıyordu", 18.70, 19.24),
    ("eşi", 19.24, 19.62), ("sabahleyin", 19.62, 20.22), ("işe", 20.22, 20.70), ("giderken", 20.70, 21.14), ("o", 21.32, 22.00), ("da", 22.00, 22.12), ("işte", 22.12, 22.72),
    ("eşine", 22.72, 23.20), ("el", 23.20, 23.32), ("sallıyordu", 23.32, 23.92), ("allaha", 24.36, 24.88), ("emanet", 24.88, 25.24), ("ol", 25.24, 25.40),
    ("diyor", 25.40, 25.68), ("ben", 26.18, 26.86), ("çıkarken", 26.86, 27.40), ("allah", 27.40, 27.68), ("belanı", 27.68, 28.14), ("versin", 28.14, 28.50), ("diyor", 28.50, 28.66),
    ("bana", 28.66, 28.92),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.32, "En son [kime sarıldın]?"),
    (1.38, 4.20, "Onu söyleyeceğim. Bu [25 gündür] Van'dayım."),
    (4.94, 7.10, "Desem ki [torunlarıma] sarıldım."),
    (7.22, 9.20, "[Hanıma] da sarılmak isterim"),
    (9.20, 11.60, "ama maalesef böyle [cenevar] olmuş valla."),
    (12.00, 14.20, "Yani beni [görünce]…"),
    (15.12, 17.40, "Şimdi benim bir [komşum] vardı."),
    (18.06, 21.20, "Her zaman eşi sabahleyin [işe] giderken,"),
    (21.32, 23.95, "o da eşine [el sallıyordu]."),
    (24.36, 25.90, "\"[Allah'a emanet ol]\" diyor."),
    (26.18, 29.20, "Ben çıkarken \"[Allah belanı versin]\" diyor bana."),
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

# ------------------------------------------------------------------ yüz (mocap)
mc = json.load(open(KOK / "hareket" / "mocap.json"))
K = mc["kareler"]
GENIS = np.array(["poz" in k for k in K])                              # tek kamera (elde, sallantılı)
def iz(f, hepsi=False):
    x = np.array([f(k) if "poz" in k and (hepsi or g_) else np.nan for k, g_ in zip(K, GENIS)], float)
    ok = ~np.isnan(x)
    x = np.interp(np.arange(len(x)), np.flatnonzero(ok), x[ok])
    # 30 fps'e yeniden örnekle, sonu son değerde tut
    return np.interp(T, np.arange(len(x)) / mc["fps"], x)
def yumusat(x, s=2.0):
    r = int(3 * s); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(x, r, mode="edge"), k, mode="valid")
egim = np.clip(yumusat(-iz(lambda k: k["poz"]["roll"]) * 0.5, 5), -9, 9)
egim -= np.median(egim) * 0.5
egik = yumusat(iz(lambda k: k["poz"]["pitch"]), 6)
egik = np.clip((egik - np.median(egik)) * 0.003, -0.08, 0.08)                  # baş eğilince kafa biraz aşağı (R birimi)
don = yumusat(-iz(lambda k: k["poz"]["yaw"]), 6)
don = np.clip((don - np.median(don)) / 30, -0.6, 0.6)                       # -1..1 civarı: bakış/yüz kayması
gozk = iz(lambda k: (k["bs"]["eyeBlinkLeft"] + k["bs"]["eyeBlinkRight"]) / 2, True)
kirp = (gozk > 0.4).astype(int)
kas = np.clip((yumusat(iz(lambda k: k["bs"]["browInnerUp"]), 2.5) - 0.2) / 0.6, -0.3, 1)
gul = np.clip((yumusat(iz(lambda k: (k["bs"]["mouthSmileLeft"] + k["bs"]["mouthSmileRight"]) / 2), 2) - 0.05) / 0.45, 0, 1)
son = len(K) / mc["fps"]
for dizi, hedef in [(egim, 0.0), (egik, 0.0), (don, 0.0)]:     # video bitince nötre yumuşakça dön
    u = np.clip((T - son) / 0.4, 0, 1); u = u * u * (3 - 2 * u)
    dizi[:] = dizi * (1 - u) + hedef * u
kirp[T >= son] = 0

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


GECISLER = [1.38, 4.9, 7.15, 11.7, 14.9, 17.9, 26.0, 29.1]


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
# sokak çekimlerinde çok hafif şehir uğultusu (orijinalde de var; yalnızca yumuşatır)
for a_, b_ in ((15.0, 29.0),):
    ugultu(a_, b_, 300, 1500, 0.004, 0.1)
# kartlar / tabela / kalpler: yumuşak pop / çın
ekle(0.15, pop(), 0.02)
ekle(2.6, pop(), 0.018); ekle(3.4, cin(990, 0.6), 0.008)
ekle(5.9, cin(1320, 0.7), 0.008)
# "cenevar": alçak, yumuşak bir gümbürtü (korkutmayan)
ekle(10.05, gum(), 0.05)
# komşu kapısı / el sallama: tok + çın; "Allah'a emanet ol": kalpler
ekle(18.3, tok(), 0.025); ekle(24.5, cin(1175, 0.8), 0.008)
# "Allah belanı versin": küçük fırtına bulutu, uzak gök gürültüsü (çok kısık)
ekle(27.5, gum(), 0.04)
# son: konuşma bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.6, 0, 1)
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
