#!/usr/bin/env python3
"""TANISANIZ SEVERDİNİZ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sunucunun orijinal sesi (stüdyodaki kahkaha ve alkış dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır;
seyirci planı (12.0–14.85 sn) atlanır, oradaki boşluk sunucunun önceki/sonraki hareketiyle doldurulur.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 23.80          # konuşma 22.7'de biter; sonda kısa bir "fermuar + göz kırpma" payı
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3 + medium; duraklamalar ses zarfına bakılarak elle düzeltildi)
# 9.3–12.7 arası kahkaha ve alkış: altyazı yok
KELIMELER = [("ben", 0.20, 0.42), ("biraz", 0.42, 0.70), ("hırçın", 0.72, 0.98), ("biriyim", 0.98, 1.30), ("bunu", 1.30, 1.50),
             ("kabul", 1.52, 1.80), ("ediyorum", 1.80, 2.20), ("ondan", 2.35, 2.68), ("sonra", 2.68, 3.08), ("bir", 3.08, 3.24),
             ("de", 3.24, 3.40), ("maalesef", 3.40, 3.90), ("işte", 4.10, 4.30), ("hep", 4.30, 4.40), ("böyle", 4.40, 4.58),
             ("düşündüğüm", 4.68, 5.12), ("ağzımdan", 5.12, 5.52), ("çıkıyor", 5.66, 5.96), ("her", 5.96, 6.06), ("zaman", 6.06, 6.26),
             ("olmaması", 6.26, 6.62), ("lazım", 6.64, 7.12), ("ama", 7.52, 7.88), ("tanısanız", 8.25, 8.78), ("severdiniz", 8.80, 9.34),
             ("en", 12.76, 12.98), ("azından", 12.98, 13.40), ("doğruyu", 13.42, 13.88), ("söylüyorum", 13.92, 14.40), ("yani", 14.40, 14.76),
             ("hani", 14.78, 15.00), ("kimsenin", 15.04, 15.44), ("arkasından", 15.46, 16.30), ("kuyusunu", 16.34, 16.98),
             ("kazmıyorum", 17.00, 17.52), ("yani", 17.54, 17.84), ("neyse", 17.86, 18.40), ("o", 18.50, 18.70), ("ama", 18.72, 18.94),
             ("tabii", 18.96, 19.52), ("hani", 19.88, 20.36), ("her", 20.38, 20.56), ("zaman", 20.56, 20.80), ("da", 20.80, 20.96),
             ("insanın", 21.00, 21.27), ("içinden", 21.30, 21.64), ("geçeni", 21.66, 21.92), ("söylememesi", 21.94, 22.38), ("lazım", 22.44, 22.70)]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu); okunaklı olsun diye parçalar uzun tutuldu
ALTYAZI = [
    (0.20, 1.30, "Ben biraz [hırçın] biriyim,"),
    (1.30, 2.28, "bunu kabul ediyorum."),
    (2.33, 3.42, "Ondan sonra bir de"),
    (3.42, 4.64, "maalesef işte hep böyle"),
    (4.66, 5.96, "düşündüğüm [ağzımdan çıkıyor.]"),
    (5.96, 7.25, "Her zaman olmaması lazım"),
    (7.45, 8.18, "ama…"),
    (8.22, 9.70, "Tanısanız [severdiniz!]"),
    (12.74, 14.76, "En azından [doğruyu] söylüyorum yani,"),
    (14.78, 16.32, "kimsenin arkasından"),
    (16.32, 17.54, "[kuyusunu kazmıyorum.]"),
    (17.54, 18.70, "Yani neyse o."),
    (18.70, 20.36, "Ama tabii hani"),
    (20.36, 21.28, "her zaman da insanın"),
    (21.28, 22.95, "içinden geçeni [söylememesi lazım.]"),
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
    zarf[i] = min(1.0, max(0.0, (db + 38) / 24))
zarf = np.convolve(zarf, [0.25, 0.5, 0.25], mode="same")
sekil = [agiz_sekli(t) for t in T]
konusuyor = np.array([any(a_ - 0.03 <= t < b_ + 0.03 for _, a_, b_ in KELIMELER) for t in T])
acik = np.array([z * (0.12 if s == "M" else 1.0) * (1.0 if k else 0.0) for z, s, k in zip(zarf, sekil, konusuyor)])
acik = np.clip(np.convolve(acik, [0.2, 0.6, 0.2], mode="same"), 0, 1)

# ------------------------------------------------------------------ yüz (mocap)
mc = json.load(open(KOK / "hareket" / "mocap.json"))
K = mc["kareler"]
SEYIRCI = (11.95, 14.85)       # bu aralıkta kamerada seyirciler var: sunucunun yüzü değil
def iz(f):
    x = np.array([f(k) if "poz" in k and not (SEYIRCI[0] <= k["t"] <= SEYIRCI[1]) else np.nan for k in K], float)
    ok = ~np.isnan(x)
    x = np.interp(np.arange(len(x)), np.flatnonzero(ok), x[ok])
    # 30 fps'e yeniden örnekle, sonu son değerde tut
    return np.interp(T, np.arange(len(x)) / mc["fps"], x)
def yumusat(x, s=2.0):
    r = int(3 * s); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(x, r, mode="edge"), k, mode="valid")
egim = yumusat(-iz(lambda k: k["poz"]["roll"]) * 0.8)
egim -= np.median(egim) * 0.5
egik = yumusat(iz(lambda k: k["poz"]["pitch"]), 3)
egik = (egik - np.median(egik)) * 0.004                   # baş eğilince kafa biraz aşağı (R birimi)
don = yumusat(-iz(lambda k: k["poz"]["yaw"]), 3)
don = (don - np.median(don)) / 25                        # -1..1 civarı: bakış/yüz kayması
gozk = iz(lambda k: (k["bs"]["eyeBlinkLeft"] + k["bs"]["eyeBlinkRight"]) / 2)
kirp = (gozk > 0.4).astype(int)
kas = np.clip((yumusat(iz(lambda k: k["bs"]["browInnerUp"]), 2.5) - 0.2) / 0.6, -0.3, 1)
gul = np.clip((yumusat(iz(lambda k: (k["bs"]["mouthSmileLeft"] + k["bs"]["mouthSmileRight"]) / 2), 2) - 0.05) / 0.45, 0, 1)
son = len(K) / mc["fps"]
for dizi, hedef in [(egim, 0.0), (egik, 0.0), (don, 0.0)]:     # video bitince nötre yumuşakça dön
    u = np.clip((T - son) / 0.4, 0, 1); u = u * u * (3 - 2 * u)
    dizi[:] = dizi * (1 - u) + hedef * u
kirp[T >= son] = 0

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
r3 = lambda x: [round(float(v), 3) for v in x]
with open(veri / "ses.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps(r3(acik))}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "yuz.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan sunucunun yüz hareketi (kare başına)\n")
    f.write(f"const YUZ = {{egim:{json.dumps(r3(egim))}, egik:{json.dumps(r3(egik))}, don:{json.dumps(r3(don))}, "
            f"kirp:{json.dumps(''.join(map(str, kirp)))}, kas:{json.dumps(r3(kas))}, gul:{json.dumps(r3(gul))}}};\n")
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


# göz yormayan sürüm: efektler kısık, yumuşak; sert "güm"/sarsıntı sesi yok
pop = lambda: ton(0.12, lambda x: 520 + 500 * x / 0.12, bozulma=24, harmonik=(1, 0.2))
cin = lambda f, s=0.7: ton(s, f, bozulma=5, harmonik=(1, 0, 0.25))
# çekim geçişleri (yumuşak çapraz geçiş): çok hafif hava sesi
for t0 in [2.20, 5.65, 10.48, 14.43, 17.43, 20.08]:
    ekle(t0, vuus(0.34, 500, 2000), 0.035)
# hırçınlık ölçeri: kart açılır, ibre yükselir
ekle(0.45, pop(), 0.04)
ekle(0.72, ton(0.55, lambda x: 330 + 380 * np.minimum(x / 0.45, 1), bozulma=3.5, harmonik=(1, 0.3)), 0.035)
# düşünce balonu → filtre yok → konuşma balonu
ekle(2.62, pop(), 0.035)
ekle(4.72, ton(0.5, lambda x: 900 - 500 * x / 0.5, bozulma=4, harmonik=(1, 0.2)), 0.03)
ekle(5.18, pop(), 0.04)
# "tanısanız severdiniz": kalpler
for k, f in enumerate([1047, 1319, 1568]):
    ekle(8.80 + k * 0.12, cin(f), 0.03)
# doğru rozeti
ekle(13.45, cin(1175, 0.6), 0.035); ekle(13.53, cin(1568, 0.6), 0.03)
# kuyu: kürek "tık", yasak işareti yumuşakça belirir
ekle(15.10, gurultu(0.05, 70, 900, 4000), 0.03)
ekle(16.96, ton(0.3, lambda x: 392 - 60 * x / 0.3, bozulma=8, harmonik=(1, 0.3)), 0.05)
# "ama tabii hani": düşünür (ampul)
ekle(19.10, cin(1319, 0.6), 0.03)
# fermuar (ağzını kapatır) + göz kırpma
fer = np.zeros(int(0.36 * SR))
for k, tt in enumerate(np.cumsum(np.full(26, 0.36 / 27) * np.linspace(1.3, 0.7, 26))):
    s_ = int(tt * SR); c = gurultu(0.006, 900, 2500, 9000); fer[s_:s_ + len(c)] += c[:len(fer) - s_] * (0.6 + 0.4 * k / 26)
ekle(22.78, fer, 0.05)
ekle(23.32, cin(2093, 0.8), 0.035)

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
