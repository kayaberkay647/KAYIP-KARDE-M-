#!/usr/bin/env python3
"""BİR BARDAK — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcının orijinal sesi hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 61.50          # video 61.33 sn, ses 61.51 sn
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; videodaki altyazıya göre düzeltildi: "koyma dedi", "özür dile", "arıyorum", "üstüne sonra")
KELIMELER = [
    ("bence", 0.00, 0.20), ("bir", 0.20, 0.44), ("kadının", 0.44, 0.92), ("en", 0.92, 1.18), ("büyük", 1.18, 1.54), ("düşmanı", 1.54, 2.04),
    ("en", 2.04, 2.10), ("yakın", 2.10, 2.36), ("arkadaşıdır", 2.36, 2.88), ("şimdi", 3.08, 3.44), ("biz", 3.44, 3.74), ("ayrıldığımızda", 3.74, 4.66),
    ("ya", 4.66, 4.74), ("da", 4.74, 4.80), ("kavga", 4.80, 5.12), ("ettiğimizde", 5.12, 5.60), ("biz", 5.60, 5.70), ("de", 5.70, 5.80),
    ("şöyle", 5.80, 5.98), ("oluyor", 5.98, 6.12), ("ben", 6.20, 6.30), ("bir", 6.30, 6.46), ("yere", 6.46, 6.62), ("gidiyorum", 6.62, 6.88),
    ("eve", 6.92, 6.96), ("gidiyorum", 6.96, 7.32), ("bana", 7.38, 7.60), ("yakın", 7.60, 7.82), ("arkadaşım", 7.82, 8.22), ("şöyle", 8.22, 8.34),
    ("diyor", 8.34, 8.52), ("atıyorum", 8.58, 8.72), ("bir", 8.72, 8.90), ("şey", 8.90, 9.06), ("oynuyoruz", 9.06, 9.38), ("konsol", 9.38, 9.70),
    ("oynuyoruz", 9.70, 10.00), ("ne", 10.00, 10.24), ("oldu", 10.24, 10.44), ("diyor", 10.44, 10.66), ("yok", 10.94, 11.30), ("bir", 11.30, 11.66),
    ("şey", 11.66, 11.82), ("on", 12.44, 12.80), ("dakika", 12.80, 13.04), ("sonra", 13.04, 13.22), ("diyor", 13.22, 13.34), ("ki", 13.34, 13.42),
    ("ne", 13.42, 13.58), ("oldu", 13.58, 13.80), ("diyorum", 14.42, 14.78), ("ki", 14.78, 14.94), ("yok", 14.94, 15.10), ("bir", 15.10, 15.24),
    ("şey", 15.24, 15.42), ("on", 15.48, 15.82), ("dakika", 15.82, 16.02), ("sonra", 16.02, 16.14), ("ne", 16.14, 16.32), ("oldu", 16.32, 16.48),
    ("bir", 16.48, 16.58), ("şey", 16.58, 16.74), ("var", 16.74, 16.86), ("diyorum", 17.10, 17.46), ("ki", 17.46, 17.56), ("saba", 17.56, 17.78),
    ("ile", 17.78, 17.86), ("kavga", 17.86, 18.10), ("ettik", 18.10, 18.38), ("ya", 18.38, 18.52), ("i̇şte", 18.64, 18.86), ("bardağı", 18.86, 19.32),
    ("şuraya", 19.32, 19.54), ("koyma", 19.54, 19.82), ("dedi", 19.82, 20.16), ("oğlum", 20.46, 20.66), ("sen", 20.66, 20.76), ("bu", 20.76, 20.86),
    ("kızı", 20.86, 21.02), ("seviyor", 21.02, 21.22), ("musun", 21.22, 21.32), ("seviyorum", 21.76, 22.12), ("o", 22.18, 22.38), ("seni", 22.38, 22.50),
    ("seviyor", 22.50, 22.82), ("mu", 22.82, 22.90), ("tamam", 23.14, 23.50), ("suç", 23.50, 23.70), ("sendedir", 23.70, 24.06), ("oğlum", 24.06, 24.20),
    ("ara", 24.20, 24.44), ("ara", 24.62, 24.98), ("özür", 24.98, 25.22), ("dile", 25.22, 25.42), ("ne", 25.42, 25.48), ("olacak", 25.48, 25.64),
    ("bir", 25.64, 25.80), ("bardak", 25.80, 26.16), ("değil", 26.16, 26.28), ("mi", 26.28, 26.42), ("diyorsun", 26.60, 26.96), ("ve", 27.12, 27.28),
    ("bir", 27.28, 27.42), ("an", 27.42, 27.52), ("seni", 27.52, 27.66), ("arıyorum", 27.66, 28.02), ("senin", 28.70, 29.18), ("yanında", 29.18, 29.54),
    ("bir", 29.54, 29.64), ("kız", 29.64, 29.78), ("arkadaşın", 29.78, 30.22), ("var", 30.22, 30.32), ("diyor", 30.40, 30.72), ("ki", 30.72, 30.82),
    ("açma", 30.82, 31.56), ("açma", 32.30, 32.78), ("yarım", 32.78, 33.10), ("saat", 33.10, 33.24), ("sonra", 33.24, 33.38), ("story", 33.38, 33.64),
    ("at", 33.64, 33.86), ("ya", 33.98, 34.18), ("sen", 34.18, 34.44), ("açsan", 34.44, 34.96), ("biz", 34.96, 35.16), ("zaten", 35.16, 35.38),
    ("barıştık", 35.38, 36.08), ("ya", 36.26, 36.56), ("bizim", 36.56, 36.72), ("bu", 36.72, 36.88), ("kadar", 36.88, 37.04), ("basit", 37.04, 37.48),
    ("oluyorken", 37.48, 37.92), ("kadınların", 37.92, 38.54), ("taktik", 38.54, 39.00), ("taktik", 39.00, 39.38), ("üstüne", 39.38, 39.50), ("sonra", 39.50, 39.74),
    ("ne", 39.74, 39.86), ("oluyor", 39.86, 40.08), ("ben", 40.22, 40.46), ("seninle", 40.46, 40.92), ("barışıyorum", 40.92, 41.38), ("ama", 41.68, 42.16),
    ("ne", 42.16, 42.32), ("oldu", 42.32, 42.54), ("en", 42.68, 43.12), ("yakın", 43.12, 43.42), ("arkadaş", 43.42, 43.58), ("her", 43.58, 44.02),
    ("şeyi", 44.02, 44.28), ("bildiği", 44.28, 44.62), ("için", 44.62, 44.74), ("biz", 44.74, 44.98), ("onunla", 44.98, 45.28), ("bir", 45.28, 45.34),
    ("türlü", 45.34, 45.54), ("kaynaşamıyoruz", 45.54, 46.18), ("bu", 46.56, 47.04), ("sefer", 47.04, 47.34), ("ondan", 47.34, 47.54), ("başka", 47.54, 47.94),
    ("info", 47.94, 48.24), ("benden", 48.34, 48.60), ("başka", 48.60, 48.86), ("info", 48.86, 49.28), ("yalnızlaşmaya", 49.60, 50.08), ("başlıyorsun", 50.08, 50.52),
    ("ortamda", 50.68, 51.16), ("çok", 51.16, 51.26), ("çirkin", 51.26, 51.66), ("hareketler", 51.66, 52.24), ("yani", 52.28, 52.48), ("böyle", 52.48, 52.58),
    ("soğuk", 52.58, 52.96), ("soğuk", 52.96, 53.24), ("o", 53.34, 53.82), ("yüzden", 53.82, 54.04), ("ben", 54.04, 54.26), ("daha", 54.26, 54.48),
    ("mahrem", 54.48, 54.92), ("kalsın", 54.92, 55.28), ("isterim", 55.28, 55.68), ("yani", 55.68, 55.80), ("ne", 55.88, 56.02), ("oldu", 56.02, 56.20),
    ("kanka", 56.20, 56.50), ("saba", 56.62, 56.98), ("ile", 56.98, 57.06), ("kavga", 57.06, 57.32), ("ettik", 57.32, 57.56), ("bardak", 57.56, 57.90),
    ("yüzünden", 58.02, 58.40), ("ara", 58.40, 58.46), ("oğlum", 58.46, 58.74), ("sen", 58.74, 59.02), ("haksızsındır", 59.02, 59.82),
    ("bizde", 59.82, 60.30), ("bu", 60.30, 60.48), ("kadar", 60.48, 60.68), ("basit", 60.68, 61.14),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu); kız arkadaşın adı "S." diye kısaltıldı
ALTYAZI = [
    (0.00, 2.04, "Bence bir kadının [en büyük düşmanı]"),
    (2.04, 2.95, "[en yakın arkadaşıdır.]"),
    (3.08, 4.80, "Şimdi biz ayrıldığımızda ya da"),
    (4.80, 6.12, "kavga ettiğimizde biz de şöyle oluyor."),
    (6.20, 7.32, "Ben bir yere gidiyorum, [eve] gidiyorum."),
    (7.38, 8.52, "Bana [yakın arkadaşım] şöyle diyor:"),
    (8.58, 10.00, "Atıyorum bir şey oynuyoruz, [konsol] oynuyoruz."),
    (10.00, 10.70, "“[Ne oldu?]” diyor."),
    (10.94, 11.90, "“Yok bir şey.”"),
    (12.44, 13.85, "[10 dakika sonra] diyor ki: “Ne oldu?”"),
    (14.42, 15.42, "Diyorum ki: “Yok bir şey.”"),
    (15.48, 16.90, "10 dakika sonra: “Ne oldu? [Bir şey var.]”"),
    (17.10, 18.55, "Diyorum ki: “S. ile [kavga ettik] ya.”"),
    (18.64, 20.20, "İşte, “[Bardağı] şuraya koyma” dedi."),
    (20.46, 21.35, "“Oğlum, sen bu kızı [seviyor musun?]”"),
    (21.76, 22.14, "“Seviyorum.”"),
    (22.18, 22.95, "“O seni seviyor mu?”"),
    (23.14, 24.44, "“Tamam, [suç sendedir] oğlum. Ara."),
    (24.62, 25.48, "Ara. Özür dile. Ne olacak?"),
    (25.48, 26.45, "Bir [bardak] değil mi?”"),
    (26.60, 28.05, "diyorsun ve bir an [seni arıyorum.]"),
    (28.70, 30.35, "Senin yanında bir [kız arkadaşın] var."),
    (30.40, 31.60, "Diyor ki: “[Açma!]”"),
    (32.30, 33.90, "“Açma! [Yarım saat sonra] story at!”"),
    (33.98, 36.10, "Ya sen zaten açsan [biz zaten barıştık!]"),
    (36.26, 37.92, "Bizim bu kadar [basit] oluyorken"),
    (37.92, 39.50, "kadınların [taktik taktik] üstüne…"),
    (39.50, 40.10, "sonra ne oluyor?"),
    (40.22, 41.40, "Ben seninle [barışıyorum.]"),
    (41.68, 42.56, "Ama ne oldu?"),
    (42.68, 44.74, "[En yakın arkadaş] her şeyi bildiği için"),
    (44.74, 46.20, "biz onunla bir türlü [kaynaşamıyoruz.]"),
    (46.56, 48.26, "Bu sefer ondan başka [info,]"),
    (48.34, 49.30, "benden başka [info.]"),
    (49.60, 50.55, "[Yalnızlaşmaya] başlıyorsun,"),
    (50.68, 52.26, "ortamda çok [çirkin hareketler,]"),
    (52.28, 53.26, "yani böyle [soğuk soğuk.]"),
    (53.34, 55.82, "O yüzden ben daha [mahrem] kalsın isterim yani."),
    (55.88, 56.52, "“Ne oldu kanka?”"),
    (56.62, 58.38, "“S. ile kavga ettik, [bardak] yüzünden.”"),
    (58.40, 59.84, "“Ara oğlum. [Sen haksızsındır.]”"),
    (59.86, 61.30, "[Bizde bu kadar basit.]"),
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
mix[:n] += konusma[:n] * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [3.0, 6.15, 8.55, 12.4, 18.6, 20.3, 23.0, 26.5, 28.6, 33.95, 36.2, 42.6, 49.5, 53.3, 55.85]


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
# konsol oyunu: kısık, yumuşak "bip"ler
for t0 in np.arange(8.9, 10.0, 0.28): ekle(float(t0), ton(0.07, 660 + 220 * (int(t0 * 10) % 3), bozulma=30, harmonik=(1, 0.3)), 0.012)
# "10 DK SONRA" kartları
ekle(12.50, pop(), 0.04); ekle(15.55, pop(), 0.04)
# bardak masaya: tık
ekle(18.95, ton(0.15, 2400, bozulma=26, harmonik=(1, 0.4, 0.2)), 0.04)
# "seviyorum": kalpler
ekle(21.85, cin(1319, 0.5), 0.025)
# "ARA!" kartı
ekle(24.30, pop(), 0.04)
# telefon titreşimi (arıyor) — yumuşak vızıltı
for t0 in (27.6, 28.7, 29.8, 30.9, 32.0, 33.1):
    nv = int(0.5 * SR); tv = np.arange(nv) / SR
    ekle(t0, np.sin(2 * np.pi * 150 * tv) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * tv))) * np.minimum(1, tv / 0.03) * np.minimum(1, (0.5 - tv) / 0.05), 0.035)
# "STORY 30 DK" kartı
ekle(33.0, pop(), 0.04)
# taktik kartları
for t0 in (38.55, 39.0, 39.4): ekle(t0, pop(), 0.03)
# barışma: kalp
ekle(40.5, cin(1047, 0.6), 0.025); ekle(40.65, cin(1319, 0.6), 0.025)
# soğuk: hafif rüzgâr
ekle(51.4, vuus(1.6, 300, 1200), 0.04)
# "şşş" mahrem
ekle(54.3, gurultu(0.45, 6, 2500, 7000), 0.015)
# son: konsol yeniden açılır
for t0 in np.arange(60.0, 61.3, 0.3): ekle(float(t0), ton(0.07, 660 + 220 * (int(t0 * 10) % 3), bozulma=30, harmonik=(1, 0.3)), 0.012)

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
