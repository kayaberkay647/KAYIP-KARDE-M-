#!/usr/bin/env python3
"""BENİM BABAM — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sahnede koltuğunda oturup babasını anlatan anlatıcının orijinal sesi (seyirci kahkahaları dahil) hafifçe temizlenir;
üstüne çok kısık, yumuşak efektler eklenir. Hareket yakalama kullanılmaz: baş eğimi / dönüşü yavaş, pürüzsüz
gürültüyle üretilir, konuşurken biraz canlanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 31.9           # video 32.2 sn; konuşma 31.4'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("benim", 0.00, 0.16), ("babam", 0.16, 0.52), ("mesela", 0.52, 0.72), ("benim", 1.02, 1.60), ("babam", 1.60, 1.96), ("evden", 1.96, 2.26), ("içeriye", 2.26, 2.66),
    ("girdiği", 2.66, 3.02), ("an", 3.02, 3.24), ("itibariyle", 3.24, 3.88), ("hepimizin", 3.88, 4.28), ("psikolojisi", 4.28, 4.76), ("bozulurdu", 4.76, 5.32), ("öyle", 6.10, 6.74),
    ("bir", 6.74, 6.96), ("adamdı", 6.96, 7.38), ("hepimize", 7.46, 8.08), ("sadece", 8.08, 8.48), ("sıkıntı", 8.48, 9.22), ("verdi", 9.22, 9.40), ("kardeşlerimle", 10.58, 11.22),
    ("ben", 11.22, 11.38), ("babam", 11.38, 11.70), ("evimize", 11.70, 12.02), ("girdiği", 12.02, 12.50), ("anda", 12.50, 12.78), ("anında", 12.78, 13.26), ("kekeme", 13.26, 13.70),
    ("olurduk", 13.70, 14.16), ("ya", 14.16, 14.22), ("böyle", 14.36, 14.64), ("bir", 14.64, 14.84), ("adamdı", 14.84, 15.26), ("ya", 15.26, 15.44), ("bir", 15.94, 16.26),
    ("de", 16.26, 16.36), ("erkek", 16.36, 16.66), ("adam", 16.66, 16.88), ("kimseye", 16.88, 17.28), ("bir", 17.28, 17.40), ("şey", 17.40, 17.52), ("sormaz", 17.52, 18.04),
    ("benim", 18.10, 18.64), ("babam", 18.64, 19.04), ("rahmetli", 19.04, 19.94), ("bazen", 19.94, 20.28), ("çıkardı", 20.28, 20.78), ("giderdi", 20.78, 21.20), ("aylarca", 21.20, 21.88),
    ("eve", 21.88, 21.98), ("dönmezdi", 21.98, 22.56), ("daha", 22.56, 22.74), ("anam", 23.28, 23.92), ("ona", 23.92, 24.36), ("tutup", 24.36, 24.82), ("da", 24.82, 24.92),
    ("sen", 24.92, 25.10), ("nereye", 25.10, 25.44), ("gittin", 25.44, 25.74), ("falan", 25.74, 25.88), ("diyebilir", 25.88, 26.38), ("misin", 26.38, 27.08), ("ki", 27.08, 27.26),
    ("erkek", 27.26, 27.50), ("adama", 27.50, 27.74), ("sen", 27.74, 27.88), ("böyle", 27.88, 28.06), ("bir", 28.06, 28.22), ("şey", 28.22, 28.36), ("bunların", 28.36, 28.84),
    ("haline", 28.84, 29.14), ("bak", 29.14, 29.28), ("ulan", 29.28, 29.50), ("biraz", 29.50, 29.70), ("yerinizi", 29.70, 30.26), ("koruyun", 30.26, 30.80), ("koruyun", 30.80, 31.36),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.0, "[Benim babam] mesela,"),
    (1.0, 3.25, "benim babam evden içeriye girdiği an itibariyle"),
    (3.25, 5.7, "hepimizin [psikolojisi] bozulurdu."),
    (6.05, 9.6, "Öyle bir adamdı. Hepimize sadece [sıkıntı] verdi."),
    (10.5, 12.8, "Kardeşlerimle ben, babam evimize girdiği anda"),
    (12.8, 15.5, "anında [kekeme] olurduk ya. Böyle bir adamdı ya."),
    (15.9, 18.08, "Bir de [erkek adam] kimseye bir şey [sormaz]."),
    (18.08, 20.3, "Benim babam rahmetli, bazen"),
    (20.3, 22.9, "çıkardı giderdi, [aylarca] eve dönmezdi daha."),
    (23.2, 25.88, "Anam ona tutup da \"[Sen nereye gittin?]\" falan"),
    (25.88, 28.36, "diyebilir misin ki erkek adama sen böyle bir şey?"),
    (28.36, 29.7, "Bunların haline bak ulan,"),
    (29.7, 31.6, "biraz [yerinizi koruyun], koruyun."),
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


GECISLER = [1.9, 5.6, 9.9, 15.6, 18.1, 23.0, 28.3]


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
# kartlar / rozetler: yumuşak pop / çın
for t0 in (0.15, 8.6, 13.3, 16.7, 21.3, 30.3):
    ekle(t0, pop(), 0.018)
# kapı: yumuşak "tok" (açılış / kapanış)
for t0 in (2.6, 11.9, 19.6, 23.4):
    ekle(t0, tok(), 0.03)
# psikoloji ölçeri düşer: alçalan kısık ton
ekle(4.3, ton(0.9, lambda x: 700 - 420 * x / 0.9, bozulma=3, harmonik=(1, 0.3)), 0.006)
# "Sen nereye gittin?" düşüncesi yasaklanır: kısık çın
ekle(26.4, cin(990, 0.5), 0.007)
# son: konuşma bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.6, 0, 1)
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
