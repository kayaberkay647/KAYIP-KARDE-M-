#!/usr/bin/env python3
"""PROTOKOL — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Vaaz eden hocanın orijinal sesi hafifçe temizlenir; üstüne çok kısık, yumuşak efektler eklenir. Videonun sonu (konuşma
bittikten sonrası) alınmaz: ses yumuşakça kısılır. Orijinal elde çekilmiş ve çok sallantılı olduğundan yüz hareketi
(baş eğimi, başı kaldırma/indirme, dönüş, göz kırpma, kaş) mocap.json'dan alınır ama güçlüce yumuşatılır; eller
çoğu zaman kadraj dışında olduğu için kol hareketleri çekimlerde konuşmaya göre elle verilir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 55.9           # video 58.9 sn; konuşma 55.18'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("ulan", 0.30, 0.98), ("cenaze", 0.98, 1.56), ("oluyor", 1.56, 1.76),
    ("diziliyoruz", 2.02, 3.46), ("namaz", 3.46, 3.78), ("kılacağız", 3.78, 4.26),
    ("oradan", 4.50, 5.78), ("kelli", 5.78, 6.38), ("felli", 6.38, 6.70), ("bir", 6.70, 6.80), ("herif", 6.80, 7.02),
    ("geliyor", 7.02, 7.26), ("o", 7.26, 7.46), ("kadar", 7.46, 7.66), ("adamı", 7.66, 8.10), ("yararak", 8.10, 8.42),
    ("hee", 8.56, 8.76), ("ön", 8.88, 9.25), ("en", 9.25, 9.62), ("safa", 9.62, 9.98), ("geçiyor", 9.98, 10.32),
    ("ne", 10.48, 10.64), ("ya", 10.64, 10.86),
    ("vekilmiş", 10.98, 11.60), ("efendim", 11.78, 12.56), ("yok", 12.56, 12.94), ("başkanmış", 13.06, 13.74),
    ("yok", 13.86, 14.04), ("bakanmış", 14.16, 15.66), ("valiymiş", 15.76, 16.32),
    ("kardeşim", 16.92, 17.54), ("burası", 17.54, 17.98), ("protokol", 17.98, 18.60), ("yeri", 18.60, 18.90), ("değil", 18.90, 19.28),
    ("burada", 19.50, 20.74), ("ölü", 20.74, 21.22), ("yatıyor", 21.22, 21.62), ("protokol", 21.68, 22.30), ("o", 22.30, 22.46),
    ("hiç", 22.60, 23.08), ("mi", 23.08, 23.26), ("ders", 23.26, 23.50), ("almadın", 23.50, 24.04), ("ölüden", 24.04, 24.48),
    ("git", 24.72, 25.34), ("arkada", 25.34, 25.84), ("dur", 25.84, 26.06), ("efendice", 26.06, 26.64),
    ("safına", 26.82, 28.10), ("dur", 28.10, 28.36), ("namazını", 28.36, 28.90), ("kıl", 28.90, 29.16),
    ("yeter", 30.00, 30.42), ("şu", 30.42, 30.62), ("protokol", 30.62, 31.14), ("işini", 31.14, 31.50), ("bırak", 31.56, 31.78),
    ("şu", 31.78, 32.02), ("ölüden", 32.04, 32.64), ("hiç", 32.64, 32.80), ("mi", 32.80, 32.92), ("ders", 32.92, 33.16), ("almıyorsun", 33.16, 33.60),
    ("geliyor", 34.12, 34.68), ("o", 34.68, 34.84), ("kadar", 34.84, 35.02), ("adamı", 35.02, 35.50), ("yarıyor", 35.50, 35.84),
    ("ehehe", 35.96, 36.46), ("vekil", 36.46, 36.84), ("ehehe", 37.00, 38.04), ("başkan", 38.04, 38.48),
    ("bura", 39.12, 39.68), ("torpil", 39.68, 40.24), ("yeri", 40.24, 40.56), ("makam", 40.56, 40.88), ("yeri", 40.88, 41.16),
    ("mi", 41.16, 41.24), ("bura", 41.24, 41.46),
    ("şu", 41.62, 42.08), ("ölüden", 42.08, 42.50), ("ders", 42.50, 42.78), ("almadın", 42.78, 43.32), ("mı", 43.32, 43.46),
    ("bir", 44.02, 44.30), ("de", 44.30, 44.40), ("eli", 44.40, 44.52), ("cebinde", 44.52, 44.98),
    ("çok", 45.88, 46.44), ("rastlıyorum", 46.44, 46.98), ("böyle", 46.98, 47.14), ("oradan", 47.22, 47.58),
    ("patlayacağım", 47.58, 48.46), ("tutuyorum", 48.56, 49.06), ("kendimi", 49.06, 49.52),
    ("aa", 50.14, 50.70), ("bu", 50.70, 50.92), ("ölüden", 50.92, 51.36), ("ders", 51.36, 51.66), ("almadın", 51.66, 52.26),
    ("mı", 52.26, 52.36), ("ha", 52.36, 52.48),
    ("biraz", 52.82, 53.38), ("sonra", 53.38, 53.62), ("seni", 53.62, 53.90), ("de", 53.90, 54.08), ("uzatacaklar", 54.08, 54.76),
    ("ha", 54.76, 54.90), ("oraya", 54.90, 55.18),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.85, "Ulan, [cenaze] oluyor,"),
    (2.02, 4.35, "diziliyoruz, [namaz] kılacağız."),
    (4.50, 7.30, "Oradan [kelli felli] bir herif geliyor,"),
    (7.30, 8.50, "o kadar adamı [yararak],"),
    (8.56, 10.40, "[en ön safa] geçiyor."),
    (10.48, 10.95, "Ne ya?"),
    (10.98, 13.00, "[Vekil]miş efendim,"),
    (13.00, 14.10, "yok [başkan]mış,"),
    (14.10, 15.70, "yok [bakan]mış,"),
    (15.70, 16.60, "[vali]ymiş."),
    (16.92, 19.35, "Kardeşim, burası [protokol yeri] değil,"),
    (19.50, 22.55, "burada [ölü] yatıyor, [protokol] o."),
    (22.60, 24.60, "Hiç mi [ders] almadın ölüden?"),
    (24.72, 26.70, "Git [arkada] dur efendice,"),
    (26.82, 29.30, "[safına] dur, namazını kıl."),
    (30.00, 31.52, "Yeter şu [protokol] işini,"),
    (31.56, 33.70, "bırak şu, ölüden hiç mi [ders] almıyorsun?"),
    (34.12, 35.90, "Geliyor, o kadar adamı [yarıyor],"),
    (35.96, 36.95, "ehehe, [vekil]…"),
    (37.00, 38.60, "ehehe, [başkan]…"),
    (39.12, 41.50, "Bura [torpil] yeri, [makam] yeri mi bura?"),
    (41.62, 43.60, "Şu [ölüden] ders almadın mı?"),
    (44.02, 45.30, "Bir de [eli cebinde]!"),
    (45.88, 47.20, "Çok rastlıyorum böyle,"),
    (47.20, 49.60, "oradan [patlayacağım], tutuyorum kendimi."),
    (50.14, 52.60, "Aa, bu ölüden [ders] almadın mı ha?"),
    (52.82, 55.50, "Biraz sonra [seni de] uzatacaklar ha oraya."),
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


GECISLER = [2.0, 4.5, 6.85, 10.4, 16.6, 19.4, 22.5, 24.6, 29.6, 33.9, 38.9, 44.0, 45.8, 50.0]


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
# avlu çekimlerinde çok hafif açık hava hışırtısı
for a_, b_ in ((2.0, 10.4), (19.4, 22.5), (24.6, 29.6), (33.9, 38.9), (44.0, 45.8), (50.0, 55.9)):
    ugultu(a_ - 0.2, b_ + 0.2, 300, 1500, 0.006, 0.1)
# kalabalığı yararak geçerken ayak sürtmeleri (kısık)
for t0, t1 in ((6.9, 9.9), (25.0, 27.2), (34.2, 35.9)):
    for k, tt in enumerate(np.arange(t0, t1, 0.3)):
        ekle(tt, gurultu(0.09, 25, 400, 2500), 0.010 if k % 2 else 0.007)
# kartlar ve rozetler: yumuşak pop / çın
ekle(0.25, pop(), 0.022)
for t0 in (11.1, 13.15, 14.25, 15.85, 36.5, 38.1):
    ekle(t0, cin(1320, 0.5), 0.008)
for t0 in (18.1, 30.7, 39.8, 40.7, 44.4):
    ekle(t0, pop(), 0.022)
ekle(22.0, cin(880, 1.2), 0.007)
# "patlayacağım": kulaklardan hafif buhar; sonra derin nefes
ugultu(47.6, 48.6, 2500, 8000, 0.010, 1.2)
ugultu(48.7, 49.7, 300, 1200, 0.008, 0.5)
# "seni de uzatacaklar": yutkunma
ekle(53.75, tok(), 0.03)
# son: konuşma bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.65, 0, 1)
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
