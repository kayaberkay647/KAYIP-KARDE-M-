#!/usr/bin/env python3
"""EBE OLUR MUYUM — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcının orijinal sesi hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir (argo söz yok, bıp yok).
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kapağı, kaş) 1. adımın mocap.json'undan alınır.
Videoda eller kadraj dışında olduğu için el izi kullanılmaz; kollar çekimlerde elle ayarlanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 19.20          # video 19.10 sn, ses 19.22 sn
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalar karşılaştırılarak düzeltildi: "Ya sana bir de çırak lazım",
# "Ebe olacakmış"). Sayılar ağız şekli için yazıyla.
KELIMELER = [
    ("otuzdört", 0.00, 0.70), ("puan", 0.70, 1.18), ("aldım", 1.18, 1.48), ("kepeesesden", 1.48, 2.42),
    ("ebe", 2.42, 2.74), ("olur", 2.74, 2.94), ("muyum", 2.94, 3.34), ("olmak", 3.34, 3.68), ("istiyorum", 3.68, 4.00),
    ("sen", 4.62, 4.90), ("bu", 4.90, 5.10), ("puanla", 5.10, 5.40), ("gebe", 5.40, 5.64), ("bile", 5.64, 5.92), ("olamazsın", 5.92, 6.54),
    ("sınava", 7.10, 7.66), ("girdin", 7.66, 7.94), ("kalem", 7.94, 8.22), ("senden", 8.22, 8.52), ("daha", 8.52, 8.62), ("zekidir", 8.62, 8.94),
    ("otuzdört", 9.00, 9.24), ("puan", 9.24, 9.60), ("nasıl", 9.60, 9.74), ("aldın", 9.74, 10.08),
    ("bir", 10.16, 10.30), ("de", 10.30, 10.38), ("sen", 10.38, 10.52), ("erkeksin", 10.52, 10.98), ("ebelikle", 10.98, 11.34),
    ("ne", 11.34, 11.52), ("işin", 11.52, 11.74), ("var", 11.74, 11.84), ("senin", 11.84, 12.02),
    ("ya", 12.42, 12.62), ("sana", 12.62, 12.74), ("bir", 12.74, 12.88), ("de", 12.88, 12.96), ("çırak", 12.96, 13.20), ("lazım", 13.20, 13.40),
    ("allahım", 13.40, 13.78), ("yarabbim", 13.78, 14.20),
    ("ebe", 14.28, 14.84), ("olacakmış", 14.84, 15.38),
    ("sonra", 16.46, 17.02), ("yanlış", 17.02, 17.58), ("şeyleri", 17.58, 17.92), ("çıkarıyorsunuz", 17.92, 18.44),
    ("biz", 18.44, 18.52), ("uğraşıyoruz", 18.52, 18.94),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.00, 2.42, "[34 puan] aldım KPSS'den,"),
    (2.42, 4.15, "[ebe] olur muyum? Olmak istiyorum."),
    (4.62, 5.40, "Sen bu puanla"),
    (5.40, 6.62, "[gebe] bile olamazsın."),
    (7.10, 7.94, "Sınava girdin,"),
    (7.94, 8.98, "[kalem] senden daha zekidir."),
    (9.00, 10.10, "[34 puan] nasıl aldın?"),
    (10.16, 10.98, "Bir de sen [erkeksin],"),
    (10.98, 12.10, "[ebelikle] ne işin var senin?"),
    (12.42, 13.40, "Ya sana bir de [çırak] lazım."),
    (13.40, 14.24, "Allah'ım yarabbim…"),
    (14.28, 15.50, "[Ebe] olacakmış."),
    (16.46, 17.92, "Sonra [yanlış şeyleri]"),
    (17.92, 19.15, "çıkarıyorsunuz, biz [uğraşıyoruz]."),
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
egim -= np.median(egim) * 0.7                             # baş hep biraz yana eğik: ortalamanın çoğu atılır
egik = yumusat(iz(lambda k: k["poz"]["pitch"]), 3)
egik = (egik - np.median(egik)) * 0.004                   # baş eğilince kafa biraz aşağı (R birimi)
don = yumusat(-iz(lambda k: k["poz"]["yaw"]), 3)
don = (don - np.median(don)) / 25                        # -1..1 civarı: bakış/yüz kayması
# telefona bakarken göz kapakları hep yarı kapalı (belirgin kırpma yok) → kapak 0..0.55
gozk = yumusat(iz(lambda k: (k["bs"]["eyeBlinkLeft"] + k["bs"]["eyeBlinkRight"]) / 2), 3)
kapak = np.clip((gozk - 0.22) / 0.55, 0, 0.55)
kas = np.clip((yumusat(iz(lambda k: k["bs"]["browInnerUp"]), 2.5) - 0.02) / 0.3, 0, 1)
kiz = np.clip((yumusat(iz(lambda k: (k["bs"]["browDownLeft"] + k["bs"]["browDownRight"]) / 2), 3) - 0.15) / 0.45, 0, 1)
gul = np.clip((yumusat(iz(lambda k: (k["bs"]["mouthSmileLeft"] + k["bs"]["mouthSmileRight"]) / 2), 2) - 0.05) / 0.45, 0, 1)
son = len(K) / mc["fps"]
for dizi, hedef in [(egim, 0.0), (egik, 0.0), (don, 0.0)]:     # video bitince nötre yumuşakça dön
    u = np.clip((T - son) / 0.4, 0, 1); u = u * u * (3 - 2 * u)
    dizi[:] = dizi * (1 - u) + hedef * u

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
r3 = lambda x: [round(float(v), 3) for v in x]
with open(veri / "ses.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — kare başına ağız açıklığı (0-1) ve şekli (A/E/I/O/U/M/-)\n")
    f.write(f"const SES = {{fps:{FPS}, sure:{SURE}, acik:{json.dumps(r3(acik))}, sekil:{json.dumps(''.join(sekil))}}};\n")
with open(veri / "yuz.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — orijinal videodan anlatıcının yüz hareketi (kare başına)\n")
    f.write(f"const YUZ = {{egim:{json.dumps(r3(egim))}, egik:{json.dumps(r3(egik))}, don:{json.dumps(r3(don))}, "
            f"kapak:{json.dumps(r3(kapak))}, kas:{json.dumps(r3(kas))}, kiz:{json.dumps(r3(kiz))}, gul:{json.dumps(r3(gul))}}};\n")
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


GECISLER = [2.4, 4.45, 7.05, 10.12, 14.26]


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
    ekle(t0 - 0.12, vuus(0.34, 500, 2000), 0.03)
# soru kartı
ekle(0.18, pop(), 0.03)
# hayal bulutu: iki yumuşak çın
ekle(2.75, cin(1320), 0.012); ekle(3.05, cin(1760), 0.010)
# "G" harfi iner, sonra yasak işareti
ekle(5.42, pop(), 0.03); ekle(5.98, tok(), 0.05)
# kalemin karalaması (çok kısık, kısa hışırtılar)
for k in range(9): ekle(7.25 + k * 0.16, gurultu(0.09, 30, 2500, 7000), 0.006)
# gözlük parıltısı + karne damgası
ekle(8.05, cin(2093, 0.5), 0.010); ekle(9.06, tok(), 0.05)
# doğumhane monitörü: seyrek, kısık bip
for t0 in np.arange(10.35, 14.3, 0.9): ekle(float(t0), ton(0.08, 1046, bozulma=18, harmonik=(1,)), 0.006)
# soru işaretleri, çırağın adımları ve alet çantası
ekle(10.62, pop(), 0.025); ekle(11.4, pop(), 0.022)
for t0 in (12.48, 12.68, 12.88, 13.08): ekle(t0, tok(), 0.022)
ekle(13.2, cin(1568, 0.4), 0.008)
# ekrana düşen soru kartları
for t0 in (16.55, 17.15, 17.75, 18.35): ekle(t0, pop(), 0.025)

mix = mix[:L]
tmp = KOK / "ses" / ".ham.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()
print(f"{N} kare ağız + yüz verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
