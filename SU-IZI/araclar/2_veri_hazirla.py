#!/usr/bin/env python3
"""SU İZİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcının orijinal sesi (salondaki kahkaha ve alkış dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Sondaki argo kelime (24.45–25.35 sn) kısılır ve yerine yumuşak bir "bıp" konur; altyazıda da yoktur.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 27.40          # video 27.33 sn; konuşma 23.6'da biter, sonu kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS
BIP = (24.45, 25.35)           # sansürlenen kelime (videodaki altyazıya ve Whisper'a göre)

# kelime zamanları (Whisper large-v3; videodaki altyazıya göre düzeltildi: "ev boş diye", "getirdin", "valla billa")
KELIMELER = [
    ("kadınların", 0.00, 0.40), ("detay", 0.40, 0.82), ("görmesine", 0.82, 1.26), ("hayranım", 1.26, 1.78),
    ("bundan", 1.80, 2.18), ("on", 2.18, 2.30), ("sene", 2.30, 2.58), ("önce", 2.58, 2.74), ("bizimkiler", 2.74, 3.28),
    ("sivasa", 3.28, 3.70), ("köye", 3.70, 3.86), ("gitti", 3.86, 4.06),
    ("ben", 4.24, 4.38), ("de", 4.38, 4.50), ("ev", 4.50, 4.62), ("boş", 4.62, 4.80), ("diye", 4.80, 4.94), ("kız", 4.94, 5.04),
    ("arkadaşımı", 5.04, 5.50), ("çağırdım", 5.50, 5.90),
    ("bir", 5.92, 6.00), ("hafta", 6.00, 6.28), ("yedik", 6.28, 6.50), ("içtik", 6.50, 6.74), ("takıldık", 6.74, 7.16),
    ("kızcağız", 7.18, 7.62), ("sağolsun", 7.62, 8.04), ("son", 8.04, 8.18), ("gün", 8.18, 8.30), ("evi", 8.30, 8.52), ("de", 8.52, 8.54),
    ("temizledi", 8.54, 9.08),
    ("ertesi", 9.10, 9.48), ("gün", 9.48, 9.58), ("bizimkiler", 9.58, 10.06), ("geldi", 10.06, 10.24),
    ("annem", 10.52, 10.90), ("mutfağa", 10.90, 11.26), ("girdikten", 11.26, 11.64), ("beş", 11.64, 11.80), ("dakika", 11.80, 12.10),
    ("sonra", 12.10, 12.36), ("beni", 12.36, 12.58), ("çağırıp", 12.58, 12.98), ("sen", 12.98, 13.16), ("bu", 13.16, 13.38),
    ("eve", 13.38, 13.50), ("bir", 13.50, 13.62), ("kız", 13.62, 13.80), ("mı", 13.80, 13.88), ("getirdin", 13.88, 14.18),
    ("diye", 14.18, 14.28), ("sordu", 14.28, 14.64),
    ("hayır", 14.74, 15.00), ("dedim", 15.00, 15.24), ("doğru", 15.32, 15.56), ("söyle", 15.56, 15.74), ("dedi", 15.74, 15.98),
    ("valla", 16.14, 16.46), ("billa", 16.46, 16.76), ("getirmedim", 16.76, 17.12), ("dedim", 17.12, 17.34),
    ("evladım", 17.50, 17.88), ("boşuna", 17.88, 18.34), ("yemin", 18.34, 18.64), ("etme", 18.64, 18.88),
    ("benim", 19.08, 19.36), ("mal", 19.36, 19.66), ("oğlum", 19.66, 20.00), ("bu", 20.00, 20.36), ("gri", 20.36, 20.58),
    ("set", 20.58, 20.88), ("üstü", 20.88, 21.26), ("ocağa", 21.26, 21.60), ("su", 21.60, 21.92), ("izi", 21.92, 22.24),
    ("bırakmadan", 22.24, 22.76), ("silemez", 22.76, 23.18), ("dedi", 23.18, 23.40), ("ya", 23.40, 23.56),
    ("ha", 23.70, 23.98), ("ha", 24.04, 24.40),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 1.78, "Kadınların [detay] görmesine hayranım."),
    (1.80, 2.74, "Bundan 10 sene önce"),
    (2.74, 4.10, "bizimkiler [Sivas'a köye] gitti."),
    (4.24, 4.94, "Ben de [ev boş] diye"),
    (4.94, 5.90, "kız arkadaşımı çağırdım."),
    (5.92, 7.16, "Bir hafta [yedik, içtik,] takıldık."),
    (7.18, 8.04, "Kızcağız sağ olsun,"),
    (8.04, 9.08, "son gün [evi de temizledi.]"),
    (9.10, 10.30, "Ertesi gün [bizimkiler geldi.]"),
    (10.52, 12.10, "Annem mutfağa girdikten [5 dakika]"),
    (12.10, 12.98, "sonra beni çağırıp"),
    (12.98, 14.64, "“Sen bu eve bir [kız mı getirdin?]” diye sordu."),
    (14.74, 15.26, "“Hayır” dedim."),
    (15.32, 16.02, "“[Doğru söyle]” dedi."),
    (16.14, 17.36, "“[Valla billa] getirmedim” dedim."),
    (17.50, 18.92, "“Evladım, boşuna [yemin etme.]"),
    (19.08, 20.00, "Benim mal oğlum"),
    (20.00, 21.60, "bu [gri set üstü ocağa]"),
    (21.60, 23.56, "[su izi bırakmadan] silemez” dedi ya."),
    (23.70, 24.42, "Ya, ha ha…"),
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
zt = np.arange(n) / SR
kis = 1 - 0.8 * np.clip(np.minimum((zt - BIP[0] + 0.04) / 0.04, (BIP[1] + 0.04 - zt) / 0.04), 0, 1)   # argo kelime kısılır
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [1.79, 4.15, 5.91, 7.17, 9.09, 10.40, 14.69, 19.00, 20.15, 23.60]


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
# "detay": büyüteç belirir
ekle(0.50, cin(1319, 0.6), 0.03)
# araba korna (yumuşak, iki kısa) + uzaklaşma
for k in range(2): ekle(3.05 + k * 0.2, ton(0.12, 440, bozulma=12, harmonik=(1, 0.5, 0.3)), 0.03)
ekle(3.35, vuus(0.8, 250, 900), 0.05)
# kapı zili (ding-dong): kız arkadaş gelir
ekle(4.98, cin(784, 0.6), 0.045); ekle(5.22, cin(622, 0.8), 0.045)
# bir hafta: takvim yaprakları (yedi hafif pıt)
for k in range(7): ekle(6.05 + k * 0.155, pop(), 0.022)
# temizlik: bez gıcırtısı + ışıltı
for t0 in (7.75, 8.15): ekle(t0, ton(0.22, lambda x: 1800 + 900 * np.sin(x * 40), bozulma=8, harmonik=(1, 0.2)), 0.012)
for k, f in enumerate([1319, 1568, 2093]): ekle(8.62 + k * 0.08, cin(f, 0.6), 0.025)
# bizimkiler geldi: kapı (tok tok)
ekle(9.25, tok(), 0.08); ekle(9.42, tok(), 0.08)
# "5 DK SONRA" kartı + "OĞLUM!" balonu
ekle(11.72, pop(), 0.04); ekle(12.55, pop(), 0.04)
# ter damlası
ekle(16.30, ton(0.14, lambda x: 900 - 500 * x / 0.14, bozulma=20, harmonik=(1, 0.2)), 0.03)
# büyüteç ocağa yaklaşır + tertemiz ışıltı + "SU İZİ: 0" damgası
ekle(20.30, vuus(0.5, 400, 1600), 0.04)
for k, f in enumerate([1047, 1319, 1568, 2093]): ekle(20.75 + k * 0.08, cin(f, 0.8), 0.025)
ekle(22.25, ton(0.12, lambda x: 160 - 50 * x / 0.12, bozulma=30, harmonik=(1, 0.6, 0.2)), 0.08)
# sansür: yumuşak bıp
nb = int((BIP[1] - BIP[0]) * SR); tb = np.arange(nb) / SR
bip = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
i0, i1 = int(BIP[0] * SR), int(BIP[1] * SR)
ekle(BIP[0], bip, 1.1 * float(np.sqrt(np.mean(konusma[i0:i1] ** 2))))     # bıp, kısılan sesle aynı yükseklikte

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
