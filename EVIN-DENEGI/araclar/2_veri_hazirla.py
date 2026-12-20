#!/usr/bin/env python3
"""EVİN DENEĞİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Baba dert yanıyor: evde bozuk mu diye her şey önce ona denetiliyor. Bozuk mu diye yoğurt, kurt çıkar mı diye kaju, çöpe gidecek mandalina, kararmış muz… Sonunda oğlu da öğrenmiş: eğri büğrü organik domatesi görünce 'Bunu babam yesin' der. Tek erkek anlatıcı; babanın ağzı yalnız kendi sözünde oynar, eşin ve oğlun sözleri balonda.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 49.3           # video 49.43 sn; son söz 47.4'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Abi", 0.00, 0.26), ("bir", 0.26, 0.46), ("şey", 0.46, 0.62), ("bozulmuş", 0.62, 1.12), ("mu", 1.12, 1.28), ("diye", 1.28, 1.44),
    ("canlı", 1.44, 1.90), ("bir", 1.90, 2.00), ("insanın", 2.00, 2.32), ("üstünde", 2.32, 2.50), ("denenir", 2.50, 2.94), ("mi", 2.94, 3.00),
    ("ya", 3.00, 3.16), ("Bak", 3.72, 4.24), ("bakalım", 4.24, 4.46), ("diyor", 4.46, 4.68), ("yoğurt", 4.68, 5.00), ("bozulmuş", 5.00, 5.46),
    ("mu", 5.46, 5.60), ("Bak", 6.54, 7.06), ("koklayın", 7.06, 7.58), ("ekşi", 7.58, 7.98), ("değilse", 7.98, 8.24), ("atın", 8.24, 8.46),
    ("Geçen", 9.04, 9.56), ("önüme", 9.56, 9.84), ("kaju", 9.84, 10.10), ("getirdiler", 10.10, 10.64), ("Bir", 10.78, 11.04), ("b*kluk", 11.04, 11.40),
    ("var", 11.40, 11.52), ("anladım", 11.52, 11.84), ("Instagram'da", 13.36, 13.88), ("bir", 13.88, 13.98), ("video", 13.98, 14.24), ("izlemişler", 14.24, 14.72),
    ("Kajunun", 15.22, 15.74), ("içine", 15.74, 16.04), ("kurt", 16.04, 16.24), ("çıkıyor", 16.24, 16.64), ("Ne", 16.86, 17.38), ("olur", 17.38, 17.62),
    ("ne", 17.62, 17.74), ("olmaz", 17.74, 17.94), ("diye", 17.94, 18.08), ("bana", 18.08, 18.26), ("yedirdiler", 18.26, 18.72), ("En", 19.90, 20.42),
    ("acısını", 20.42, 20.84), ("bu", 20.84, 21.00), ("kış", 21.00, 21.24), ("yaşadım", 21.24, 21.58), ("ama", 21.58, 21.74), ("Hanım", 21.88, 22.30),
    ("böyle", 22.30, 22.46), ("yaptı", 22.46, 22.86), ("Mandalinaları", 23.44, 23.96), ("yemiyorsan", 23.96, 24.38), ("çöpe", 24.38, 24.62), ("atıyorum", 24.62, 24.90),
    ("dedi", 24.90, 25.14), ("Lan", 26.86, 27.38), ("benim", 27.38, 27.64), ("midemle", 27.64, 28.06), ("çöp", 28.06, 28.28), ("bir", 28.28, 28.46),
    ("mi", 28.46, 28.62), ("Geldi", 30.52, 30.96), ("geçen", 30.96, 31.30), ("muzu", 31.30, 31.58), ("soymuş", 31.58, 32.12), ("kararmış", 32.12, 32.70),
    ("bir", 32.70, 32.76), ("tarafı", 32.76, 33.10), ("Şunu", 33.10, 33.24), ("bir", 33.24, 33.36), ("ısırsana", 33.36, 33.74), ("dedi", 33.74, 33.96),
    ("Isırdım", 34.02, 34.46), ("İyi", 34.50, 34.82), ("ki", 34.82, 34.98), ("varsın", 34.98, 35.28), ("canım", 35.28, 35.42), ("dedi", 35.42, 35.62),
    ("gitti", 35.62, 35.78), ("Muzun", 37.36, 37.80), ("geri", 37.80, 37.96), ("kalanını", 37.96, 38.30), ("oğlana", 38.30, 38.58), ("yedirdim", 38.58, 39.00),
    ("Oğlan", 39.96, 40.40), ("da", 40.40, 40.52), ("alıştı", 40.52, 40.96), ("Geçen", 41.00, 41.44), ("bir", 41.44, 41.54), ("yerden", 41.54, 41.76),
    ("organik", 41.76, 42.18), ("bir", 42.18, 42.22), ("domates", 42.22, 42.56), ("buldum", 42.56, 42.86), ("Onlar", 42.86, 43.08), ("da", 43.08, 43.12),
    ("böyle", 43.12, 43.26), ("eğri", 43.26, 43.50), ("büğrü", 43.50, 43.78), ("oluyor", 43.78, 43.96), ("ya", 43.96, 44.22), ("Annesine", 44.60, 45.04),
    ("böyle", 45.04, 45.22), ("yapmış", 45.22, 45.40), ("Bu", 45.56, 45.84), ("ne", 45.84, 45.92), ("biçim", 45.92, 46.04), ("domates", 46.04, 46.34),
    ("Ya", 46.42, 46.52), ("bunu", 46.52, 46.62), ("babam", 46.62, 46.92), ("yesin", 46.92, 47.14), ("demiş", 47.14, 47.26),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 3.2, "Bir şey bozulmuş mu diye [canlı bir insanın] üstünde denenir mi ya?"),
    (3.6, 5.7, "\"Bak bakalım\" diyor, \"[yoğurt bozulmuş mu?\"]"),
    (6.4, 8.6, "Bak, [koklayın;] ekşi değilse atın."),
    (9.0, 10.7, "Geçen önüme [kaju] getirdiler."),
    (10.75, 12.0, "Bir b*kluk var, [anladım.]"),
    (13.3, 14.9, "Instagram'da bir [video] izlemişler."),
    (15.1, 16.75, "Kajunun içinden [kurt] çıkıyor."),
    (16.8, 18.9, "Ne olur ne olmaz diye [bana yedirdiler.]"),
    (19.85, 21.8, "[En acısını] bu kış yaşadım ama."),
    (21.85, 23.0, "Hanım böyle yaptı:"),
    (23.4, 25.3, "\"Mandalinaları yemiyorsan [çöpe atıyorum\"] dedi."),
    (26.8, 28.8, "Lan benim midemle [çöp bir mi?]"),
    (30.45, 33.0, "Geldi geçen, muzu soymuş, [kararmış] bir tarafı."),
    (33.05, 33.95, "\"[Şunu bir ısırsana\"] dedi."),
    (34.0, 34.45, "[Isırdım.]"),
    (34.5, 36.2, "\"İyi ki [varsın canım\"] dedi, gitti."),
    (37.3, 39.0, "Muzun geri kalanını [oğlana yedirdim.]"),
    (39.9, 40.95, "Oğlan da [alıştı.]"),
    (41.0, 42.8, "Geçen bir yerden [organik] bir domates buldum."),
    (42.85, 44.2, "Onlar da böyle [eğri büğrü] oluyor ya."),
    (44.55, 46.4, "Annesine böyle yapmış: \"[Bu ne biçim domates?]"),
    (46.42, 48.2, "Ya, bunu [babam yesin\"] demiş."),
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


GECISLER = [3.5, 6.4, 9.0, 13.2, 16.8, 19.7, 23.3, 26.6, 30.2, 34.0, 37.1, 41.0, 44.4]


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
for t0 in (0.15, 1.4, 17.2, 19.9, 27.5, 40.0, 47.0):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.4, 0, 1)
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
