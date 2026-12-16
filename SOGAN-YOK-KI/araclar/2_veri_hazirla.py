#!/usr/bin/env python3
"""SOĞAN YOK Kİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Orijinal ses (arkadaki müzik dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Arkada sürekli müzik olduğu için ağız zarfı konuşma bandından (250–3500 Hz) ve konuşma anlarına göre normalize edilerek çıkarılır.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 28.35          # konuşma 25.3'te biter, sonu gülüşme
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; videodaki altyazıya göre düzeltildi: "kara delik", "mayallerim", "büyüyünce ne olacaksın", "yok mu bir şey")
KELIMELER = [
    ("bugün", 0.00, 0.16), ("açlıktan", 0.16, 0.76), ("ağzı", 0.76, 0.96), ("kokan", 0.96, 1.30), ("rezil", 1.36, 1.64), ("fakir", 1.70, 2.12),
    ("perişan", 2.12, 2.52), ("bir", 2.52, 2.64), ("aileyi", 2.64, 2.86), ("ziyarete", 2.86, 3.22), ("geldik", 3.22, 3.50),
    ("hükümetten", 3.56, 3.82), ("memnun", 3.82, 4.14), ("muyuz", 4.14, 4.36), ("değilim", 4.52, 4.82),
    ("kaç", 4.98, 5.20), ("yıldır", 5.20, 5.34), ("fakirsin", 5.34, 5.64), ("doğuştan", 5.68, 6.04), ("fakiriz", 6.04, 6.54),
    ("arkadaşlar", 6.70, 7.18), ("burası", 7.18, 7.58), ("yemin", 7.58, 7.90), ("ediyorum", 7.90, 8.10), ("bir", 8.10, 8.30), ("kara", 8.30, 8.58),
    ("delik", 8.58, 8.78), ("şurda", 8.84, 8.98), ("yarım", 8.98, 9.28), ("saat", 9.28, 9.42), ("kaldım", 9.42, 9.74), ("benim", 9.74, 9.82),
    ("hayallerim", 9.82, 10.36), ("mayallerim", 10.36, 10.70), ("hiçbir", 10.70, 10.78), ("şeyim", 10.78, 11.04), ("yok", 11.04, 11.18),
    ("kardeşim", 11.28, 11.74), ("cenk", 11.74, 11.94), ("yirmibeş", 11.94, 12.20), ("yaşında", 12.20, 12.74), ("ama", 12.74, 12.98), ("bu", 12.98, 13.24),
    ("halde", 13.24, 13.60), ("neden", 13.64, 13.86), ("ülkenin", 13.98, 14.40), ("sinirinden", 14.40, 14.82), ("stresinden", 14.82, 15.34),
    ("büyüyünce", 15.56, 15.86), ("ne", 15.86, 15.96), ("olacaksın", 15.96, 16.22), ("bilmiyorum", 16.62, 17.10),
    ("yok", 17.24, 17.40), ("mu", 17.40, 17.50), ("bir", 17.50, 17.62), ("şey", 17.62, 17.82), ("yok", 17.86, 18.06),
    ("evet", 18.16, 18.42), ("gençlerin", 18.42, 18.84), ("umudu", 18.84, 19.06), ("yok", 19.06, 19.18),
    ("başkanım", 19.32, 19.80), ("gitmeden", 19.80, 20.26), ("bir", 20.26, 20.42), ("soğan", 20.42, 20.70), ("kıralım", 20.70, 21.02),
    ("hadi", 21.16, 21.38), ("kıralım", 21.38, 21.74), ("soğan", 21.84, 22.14), ("yok", 22.14, 22.40), ("ki", 22.40, 22.62),
    ("var", 22.66, 23.14), ("mı", 23.14, 23.28), ("ben", 23.36, 23.50), ("eklerim", 23.50, 24.12), ("ya", 24.12, 24.20),
    ("fotoşopla", 24.20, 24.78), ("falan", 24.78, 24.96), ("bir", 24.96, 25.12), ("şeyler", 25.12, 25.26),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.34, "Bugün açlıktan ağzı kokan, rezil,"),
    (1.36, 3.52, "[fakir, perişan] bir aileyi ziyarete geldik."),
    (3.56, 4.44, "Hükümetten memnun muyuz?"),
    (4.50, 4.94, "Değilim."),
    (4.98, 5.66, "Kaç yıldır [fakirsin?]"),
    (5.68, 6.62, "[Doğuştan] fakiriz."),
    (6.70, 8.82, "Arkadaşlar, burası yemin ediyorum bir [kara delik.]"),
    (8.84, 9.76, "Şurda yarım saat kaldım,"),
    (9.76, 11.22, "benim [hayallerim mayallerim] hiçbir şeyim yok."),
    (11.28, 13.62, "Kardeşim Cenk [25 yaşında] ama bu halde."),
    (13.64, 13.96, "Neden?"),
    (13.98, 15.42, "Ülkenin [sinirinden, stresinden.]"),
    (15.56, 16.44, "Büyüyünce ne olacaksın?"),
    (16.62, 17.16, "Bilmiyorum."),
    (17.24, 17.85, "Yok mu bir şey?"),
    (17.86, 18.12, "Yok."),
    (18.16, 19.28, "Evet, gençlerin [umudu yok.]"),
    (19.32, 21.08, "Başkanım, gitmeden bir [soğan] kıralım."),
    (21.16, 21.80, "Hadi kıralım."),
    (21.84, 22.64, "[Soğan yok] ki."),
    (22.66, 23.33, "Var mı?"),
    (23.36, 25.40, "Ben eklerim ya, [Photoshop'la] falan bir şeyler."),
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
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af", "highpass=f=250,lowpass=f=3500", "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
db = np.zeros(N)
for i, t in enumerate(T):
    s, e = int((t - 0.015) * sr), int((t + 0.045) * sr)
    seg = a[max(0, s):max(0, min(e, len(a)))]
    db[i] = 20 * math.log10(math.sqrt(float(np.mean(seg ** 2))) + 1e-9) if len(seg) else -90
# arkada müzik var: konuşma anlarındaki ses düzeyine göre normalize et (alt %10 → kapalı, üst %95 → tam açık)
kon = np.array([any(a_ <= t < b_ for _, a_, b_ in KELIMELER) for t in T])
alt, ust = np.percentile(db[kon], 10), np.percentile(db[kon], 95)
zarf = np.clip((db - alt) / (ust - alt), 0, 1) * 0.85 + 0.15 * kon
zarf = np.convolve(zarf, [0.25, 0.5, 0.25], mode="same")
sekil = [agiz_sekli(t) for t in T]
konusuyor = np.array([any(a_ - 0.03 <= t < b_ + 0.03 for _, a_, b_ in KELIMELER) for t in T])
acik = np.array([z * (0.12 if s == "M" else 1.0) * (1.0 if k else 0.0) for z, s, k in zip(zarf, sekil, konusuyor)])
acik = np.clip(np.convolve(acik, [0.2, 0.6, 0.2], mode="same"), 0, 1)

# ------------------------------------------------------------------ yüz (mocap)
mc = json.load(open(KOK / "hareket" / "mocap.json"))
K = mc["kareler"]
def iz(f):
    x = np.array([f(k) if "poz" in k else np.nan for k in K], float)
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
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan anlatıcının yüz hareketi (kare başına)\n")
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


GECISLER = [3.53, 6.65, 11.24, 15.5, 19.28, 21.8, 25.3]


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


# efektler kısık ve yumuşak (sert "güm"/sarsıntı sesi yok)
pop = lambda: ton(0.12, lambda x: 520 + 500 * x / 0.12, bozulma=24, harmonik=(1, 0.2))
cin = lambda f, s=0.7: ton(s, f, bozulma=5, harmonik=(1, 0, 0.25))
tok = lambda: ton(0.09, lambda x: 230 - 60 * x / 0.09, bozulma=40, harmonik=(1, 0.6, 0.2))
# çekim geçişleri: çok hafif hava sesi
for t0 in GECISLER:
    ekle(t0 - 0.12, vuus(0.34, 500, 2000), 0.03)
# kayıt başlar
ekle(0.25, cin(1320, 0.35), 0.02)
# "kara delik": yavaş, derin hava girdabı
ekle(8.25, vuus(1.3, 120, 500), 0.06)
# saat tik tak
for k in range(4):
    ekle(9.0 + k * 0.25, tok(), 0.05)
# hayaller söner: aşağı kayan yumuşak ton
ekle(10.0, ton(0.9, lambda x: 660 - 300 * np.minimum(x / 0.8, 1), bozulma=2.5, harmonik=(1, 0.25)), 0.025)
# "25" etiketi
ekle(11.95, pop(), 0.04)
# stres bulutu
ekle(14.0, vuus(0.6, 200, 900), 0.04)
# UMUT ölçeri sıfıra düşer
ekle(18.45, ton(0.6, lambda x: 520 - 260 * np.minimum(x / 0.5, 1), bozulma=3, harmonik=(1, 0.3)), 0.03)
# Photoshop: seçim tıkı + soğan belirir (ışıltı)
ekle(24.15, tok(), 0.06); ekle(24.3, tok(), 0.05)
for k, f in enumerate([1047, 1319, 1568]):
    ekle(24.6 + k * 0.07, cin(f, 0.8), 0.025)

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
