#!/usr/bin/env python3
"""TAŞINMA GÜNÜ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcının orijinal sesi (salondaki kahkaha ve alkış dahil) hafifçe temizlenir; üstüne yumuşak, kısık efektler eklenir.
Yüz hareketi (baş eğimi, başı kaldırma/indirme, göz kırpma, kaş, gülümseme) 1. adımın mocap.json'undan alınır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 70.20          # video 70.17 sn; konuşma 66.5'te biter, sonu kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; videodaki altyazıya göre düzeltildi: "ne alakası var", "şimdi", "herifler")
KELIMELER = [
    ("sonra", 0.06, 0.12), ("çocuklar", 0.12, 0.52), ("arka", 0.52, 0.80), ("arkaya", 0.80, 0.98), ("doğunca", 0.98, 1.50), ("bir", 1.50, 2.02),
    ("gerginlik", 2.02, 2.52), ("oldu", 2.52, 2.72), ("tabi", 2.72, 3.04), ("evde", 3.04, 3.36), ("o", 3.38, 3.42), ("dönemde", 3.42, 3.88),
    ("bir", 3.88, 4.04), ("de", 4.04, 4.18), ("ev", 4.18, 4.48), ("taşıma", 4.48, 5.06), ("durumumuz", 5.06, 5.70), ("oldu", 5.70, 6.00),
    ("adamlar", 6.06, 6.54), ("evi", 6.54, 6.66), ("taşımaya", 6.66, 7.16), ("geldi", 7.16, 7.40), ("buzdolabının", 7.54, 8.08), ("etrafına", 8.08, 8.68),
    ("bir", 8.68, 8.88), ("tane", 8.88, 9.12), ("ip", 9.12, 9.46), ("sarıp", 9.46, 9.92), ("seninle", 9.92, 10.38), ("konuşurken", 10.38, 10.92),
    ("buzdolabını", 10.92, 11.46), ("kaldırıp", 11.46, 11.88), ("böyle", 11.88, 12.02), ("giden", 12.02, 12.30), ("adamlar", 12.30, 12.78), ("bunlar", 12.78, 12.98),
    ("anladın", 12.98, 13.42), ("mı", 13.42, 13.56), ("ve", 13.64, 14.06), ("benim", 14.06, 14.38), ("annem", 14.38, 14.96), ("ayrı", 14.96, 15.42),
    ("karım", 15.42, 15.84), ("ayrı", 15.84, 16.24), ("bu", 16.24, 16.30), ("adamlara", 16.30, 16.80), ("çığlık", 16.80, 17.34), ("çığlığa", 17.34, 17.70),
    ("bağırıyor", 17.70, 18.08), ("bunları", 18.18, 18.34), ("salona", 18.34, 18.62), ("çektim", 18.62, 18.96), ("kapattım", 18.96, 19.38), ("kapıyı", 19.38, 19.68),
    ("ne", 19.78, 19.96), ("yapıyorsunuz", 19.96, 20.46), ("dedim", 20.46, 20.60), ("ya", 20.60, 20.82), ("beni", 20.92, 21.22), ("mi", 21.22, 21.38),
    ("öldürtmeye", 21.38, 21.84), ("çalışıyorsunuz", 21.84, 22.36), ("ne", 22.52, 22.96), ("alakası", 22.96, 23.20), ("var", 23.20, 23.40), ("e", 23.78, 23.92),
    ("dedim", 23.92, 24.06), ("şimdi", 24.06, 24.12), ("adama", 24.12, 24.46), ("bağırıyorsun", 24.46, 24.90), ("yani", 25.16, 25.64), ("adam", 25.64, 25.98),
    ("da", 25.98, 26.12), ("sana", 26.12, 26.28), ("ne", 26.28, 26.50), ("diyorsun", 26.50, 26.72), ("diyecek", 26.72, 27.14), ("ben", 27.14, 27.28),
    ("de", 27.28, 27.44), ("sen", 27.44, 27.66), ("ne", 27.66, 27.82), ("diyorsun", 27.82, 28.06), ("diyeceğim", 28.06, 28.44), ("beni", 28.48, 28.60),
    ("dedim", 28.60, 28.82), ("öldürecek", 28.82, 29.26), ("sen", 29.26, 29.50), ("diyor", 29.50, 29.70), ("karışma", 29.70, 30.06), ("ya", 30.08, 30.18),
    ("bak", 30.18, 30.44), ("karışma", 30.44, 30.88), ("da", 30.88, 31.00), ("dedim", 31.00, 31.20), ("yani", 31.28, 31.46), ("biraz", 31.46, 31.66),
    ("önce", 31.66, 31.86), ("dedim", 31.86, 32.08), ("bağırdığın", 32.08, 32.62), ("adam", 32.62, 32.88), ("kolunun", 32.88, 33.72), ("altına", 33.72, 34.18),
    ("kurutma", 34.18, 34.58), ("makinesini", 34.58, 35.06), ("aldı", 35.06, 35.44), ("elim", 35.46, 35.78), ("boş", 35.78, 35.92), ("gitmeyeyim", 35.92, 36.38),
    ("şu", 36.38, 36.48), ("kutuyu", 36.48, 36.98), ("versene", 36.98, 37.38), ("kolumun", 37.38, 37.80), ("altına", 37.80, 38.16), ("dedim", 38.16, 38.32),
    ("ben", 38.36, 38.46), ("dedim", 38.46, 38.56), ("o", 38.56, 38.66), ("kutuyu", 38.66, 38.92), ("yerden", 38.92, 39.16), ("kaldıramadım", 39.16, 39.76),
    ("ya", 39.76, 39.94), ("ya", 40.08, 40.52), ("böyle", 40.52, 40.90), ("insanlara", 40.90, 41.56), ("bağırıyorsunuz", 41.56, 42.18), ("dedim", 42.18, 42.34),
    ("yani", 42.34, 42.58), ("dediler", 43.06, 43.50), ("ki", 43.50, 43.70), ("bana", 43.70, 43.88), ("sen", 43.88, 44.08), ("yukarıya", 44.08, 44.54),
    ("çık", 44.54, 44.66), ("kamyonun", 44.66, 45.08), ("orada", 45.08, 45.26), ("dur", 45.26, 45.44), ("ben", 46.54, 46.98), ("de", 46.98, 47.14),
    ("kamyona", 47.14, 47.70), ("çıktım", 47.70, 48.10), ("karımla", 48.14, 48.38), ("annemi", 48.38, 48.74), ("o", 48.74, 48.84), ("adamlarla", 48.84, 49.30),
    ("bıraktım", 49.30, 49.44), ("daha", 49.48, 49.56), ("doğrusu", 49.56, 49.78), ("adamları", 49.78, 50.76), ("karımla", 50.76, 51.14), ("annemle", 51.14, 51.56),
    ("baş", 52.26, 52.70), ("başa", 52.70, 52.94), ("bıraktım", 52.94, 53.36), ("sonra", 53.36, 53.50), ("bu", 53.50, 53.62), ("herifler", 53.62, 53.88),
    ("işlerini", 53.88, 54.14), ("bitirdiler", 54.14, 54.54), ("falan", 54.54, 54.72), ("toparlandılar", 55.12, 55.56), ("kusura", 55.60, 55.92), ("bakmayın", 55.92, 56.26),
    ("dedim", 56.26, 56.42), ("i̇ki", 56.42, 56.60), ("çocuk", 56.60, 56.80), ("dedim", 56.80, 56.98), ("üst", 56.98, 57.18), ("üste", 57.18, 57.42),
    ("oldu", 57.42, 57.54), ("onun", 57.64, 57.76), ("için", 57.76, 57.90), ("hepimiz", 57.90, 58.32), ("gerginiz", 58.32, 58.78), ("dedi", 58.78, 58.96),
    ("ki", 58.96, 59.10), ("abi", 59.26, 59.60), ("biz", 59.60, 59.76), ("sana", 59.76, 60.00), ("üzülüyoruz", 60.00, 60.76), ("niye", 63.90, 64.42),
    ("abi", 64.42, 64.70), ("dedim", 64.70, 64.94), ("biz", 65.08, 65.52), ("gidiyoruz", 65.52, 65.94), ("sen", 65.94, 66.08), ("kalıyorsun", 66.08, 66.54),
]

# ekranda görünen altyazı parçaları ([köşeli] kelime sarı vurgulu)
ALTYAZI = [
    (0.06, 1.50, "Sonra çocuklar arka arkaya doğunca"),
    (1.50, 3.36, "bir [gerginlik] oldu tabii evde."),
    (3.38, 4.40, "O dönemde bir de"),
    (4.40, 6.02, "[ev taşıma] durumumuz oldu."),
    (6.06, 7.50, "Adamlar evi taşımaya geldi."),
    (7.54, 9.92, "[Buzdolabının] etrafına bir tane ip sarıp"),
    (9.92, 11.88, "seninle konuşurken buzdolabını kaldırıp"),
    (11.88, 13.60, "böyle giden adamlar bunlar, anladın mı?"),
    (13.64, 15.42, "Ve benim [annem] ayrı,"),
    (15.42, 16.30, "[karım] ayrı,"),
    (16.30, 18.12, "bu adamlara [çığlık çığlığa] bağırıyor."),
    (18.18, 19.72, "Bunları salona çektim, kapattım kapıyı."),
    (19.78, 20.86, "“Ne yapıyorsunuz?” dedim ya."),
    (20.92, 22.42, "“Beni mi [öldürtmeye] çalışıyorsunuz?”"),
    (22.52, 23.70, "“Ne alakası var?”"),
    (23.78, 25.10, "“E,” dedim, “şimdi adama bağırıyorsun."),
    (25.16, 27.14, "Adam da sana ‘[Ne diyorsun?]’ diyecek."),
    (27.14, 28.46, "Ben de ‘[Sen ne diyorsun?]’ diyeceğim."),
    (28.48, 29.26, "Beni [öldürecek!]”"),
    (29.26, 30.06, "“Sen” diyor, “[karışma.]”"),
    (30.08, 31.24, "“Ya bak, karışma da…” dedim."),
    (31.28, 32.88, "Biraz önce bağırdığın adam"),
    (32.88, 35.44, "kolunun altına [kurutma makinesini] aldı."),
    (35.46, 36.40, "“Elim boş gitmeyeyim,"),
    (36.40, 38.34, "şu [kutuyu] versene, kolumun altına” dedi."),
    (38.36, 40.02, "Ben o kutuyu [yerden kaldıramadım] ya!"),
    (40.08, 42.70, "“Ya, böyle insanlara bağırıyorsunuz” dedim yani…"),
    (43.06, 43.88, "Dediler ki bana:"),
    (43.88, 45.70, "“Sen yukarıya çık, [kamyonun orada dur.]”"),
    (46.54, 48.12, "Ben de [kamyona] çıktım."),
    (48.14, 49.46, "Karımı, annemi o adamlarla bıraktım."),
    (49.48, 51.60, "Daha doğrusu, [adamları] karımla, annemle"),
    (51.60, 53.36, "[baş başa] bıraktım."),
    (53.36, 55.58, "Sonra bu herifler işlerini bitirdiler falan, toparlandılar."),
    (55.60, 56.42, "“Kusura bakmayın,” dedim,"),
    (56.42, 57.60, "“[iki çocuk] üst üste oldu."),
    (57.64, 58.78, "Onun için hepimiz gerginiz.”"),
    (58.78, 61.60, "Dedi ki: “Abi, biz sana [üzülüyoruz.]”"),
    (63.90, 64.96, "“Niye abi?” dedim."),
    (65.08, 67.30, "“Biz gidiyoruz, [sen kalıyorsun.]”"),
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


GECISLER = [3.36, 7.45, 13.6, 18.12, 23.6, 29.26, 31.25, 35.45, 38.35, 40.05, 43.0, 46.5, 49.45, 53.36, 58.78, 63.9, 67.2]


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
# iki bebek art arda + gerginlik ölçeri
ekle(0.55, pop(), 0.04); ekle(1.05, pop(), 0.04)
ekle(2.05, ton(0.55, lambda x: 330 + 380 * np.minimum(x / 0.45, 1), bozulma=3.5, harmonik=(1, 0.3)), 0.03)
# nakliyeciler kapıyı çalar
ekle(6.10, tok(), 0.09); ekle(6.30, tok(), 0.09)
# buzdolabı sırta: yumuşak hava sesi
ekle(11.35, vuus(0.5, 300, 1200), 0.05)
# salon kapısı kapanır (yumuşak)
ekle(19.30, ton(0.18, lambda x: 110 * np.exp(-x * 10) + 60, bozulma=18, harmonik=(1, 0.3)), 0.09)
# hayal: "beni öldürecek" → melek arpı
for k, f in enumerate([784, 988, 1175, 1568]):
    ekle(28.62 + k * 0.08, cin(f, 0.9), 0.03)
# kurutma makinesi: ıslık notaları
for k, f in enumerate([1175, 1397, 1175]):
    ekle(33.8 + k * 0.3, ton(0.25, f, bozulma=6, harmonik=(1, 0.1)), 0.025)
# bebekler (geri dönüş) + üzgün an
ekle(56.62, pop(), 0.04); ekle(56.95, pop(), 0.04)
# kamyon çalışır ve uzaklaşır
n_ = int(2.4 * SR); tt_ = np.arange(n_) / SR
motor = np.sin(2 * np.pi * (42 + 6 * np.sin(2 * np.pi * 9 * tt_)) * tt_) * np.minimum(1, tt_ / 0.2) * np.exp(-tt_ * 1.1)
ekle(65.70, motor, 0.12)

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
