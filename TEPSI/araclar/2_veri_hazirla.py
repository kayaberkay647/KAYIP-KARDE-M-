#!/usr/bin/env python3
"""TEPSİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sahnedeki stand-up komedyeni, asla haksız çıkmayan eşini ve kayınvalidesini anlatıyor: düşen tepsi.
Tek ses (komedyen). Kadınların alıntı sözleri ağızları oynatılmadan konuşma balonuyla verilir. Hareket yakalama kullanılmaz.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 29.6           # video 30.4 sn; konuşma 28.1'de biter, alkış yumuşakça kısılır
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("benim", 0.00, 0.24), ("eşimin", 0.24, 0.56), ("bir", 0.56, 0.68), ("huyu", 0.68, 0.84), ("var", 0.84, 0.96), ("arkadaşlar", 0.96, 1.22),
    ("asla", 1.40, 1.92), ("üstüne", 1.92, 2.36), ("ihale", 2.36, 2.70), ("bırakamazsınız", 2.70, 3.28), ("mümkün", 3.38, 3.72), ("değil", 3.72, 3.90),
    ("mümkün", 4.34, 4.86), ("değil", 4.86, 5.06), ("asla", 5.44, 5.96), ("haksız", 5.96, 6.28), ("çıkmaz", 6.28, 6.62), ("yazılımdan", 6.84, 7.36),
    ("geliyor", 7.36, 7.54), ("dna'dan", 7.54, 8.16), ("baktım", 8.24, 8.76), ("anneden", 8.76, 9.10), ("gelen", 9.10, 9.36), ("bir", 9.36, 9.52),
    ("özellik", 9.52, 9.92), ("kayınvalidedeyiz", 10.26, 10.78), ("kayınvalide", 11.24, 11.76), ("kahve", 11.76, 12.20), ("yapacak", 12.20, 12.48), ("bize", 12.48, 12.68),
    ("tamam", 12.72, 12.98), ("yukarıda", 12.98, 13.44), ("bir", 13.44, 13.52), ("tane", 13.52, 13.64), ("tepsi", 13.64, 13.96), ("var", 13.96, 14.06),
    ("ama", 14.06, 14.22), ("tepsi", 14.22, 14.58), ("düşecek", 14.58, 15.02), ("ya", 15.02, 15.14), ("elini", 15.22, 15.50), ("böyle", 15.50, 15.66),
    ("uzattı", 15.66, 16.44), ("tepsi", 16.52, 17.02), ("düşeceğim", 17.02, 17.44), ("diye", 17.44, 17.56), ("bağırıyor", 17.56, 17.96), ("alamadı", 18.28, 18.80),
    ("tepsi", 18.80, 19.12), ("düştü", 19.12, 19.50), ("yere", 19.50, 19.62), ("kayınvalidem", 20.46, 20.98), ("tepsiye", 20.98, 21.40), ("döndü", 21.40, 21.58),
    ("şöyle", 21.58, 21.76), ("dedi", 21.76, 22.02), ("aa", 22.26, 22.68), ("tepsiye", 22.68, 23.20), ("bak", 23.20, 23.32), ("atıverdi", 23.32, 23.78),
    ("kendini", 23.78, 24.12), ("yere", 24.12, 24.24), ("dedim", 26.66, 27.18), ("bu", 27.18, 27.28), ("aileyle", 27.28, 27.62), ("uğraşılmaz", 27.62, 28.12),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.3, "Benim eşimin bir [huyu] var arkadaşlar."),
    (1.35, 3.32, "Asla üstüne [ihale bırakamazsınız]."),
    (3.35, 5.25, "[Mümkün değil.] Mümkün değil."),
    (5.4, 6.75, "Asla [haksız çıkmaz]."),
    (6.8, 8.2, "Yazılımdan geliyor, [DNA'dan]."),
    (8.22, 10.05, "Baktım, [anneden] gelen bir özellik."),
    (10.2, 11.05, "[Kayınvalidedeyiz.]"),
    (11.2, 12.7, "Kayınvalide [kahve] yapacak bize."),
    (12.7, 15.18, "Tamam, yukarıda bir [tepsi] var, ama tepsi düşecek ya."),
    (15.2, 16.48, "Elini böyle uzattı."),
    (16.5, 18.05, "\"[Tepsi düşecek!]\" diye bağırıyor."),
    (18.2, 19.8, "Alamadı, [tepsi düştü] yere."),
    (20.4, 22.1, "Kayınvalidem tepsiye döndü, şöyle dedi:"),
    (22.2, 24.5, "\"Aa, tepsiye bak! [Atıverdi kendini] yere.\""),
    (26.6, 28.5, "Dedim, [bu aileyle uğraşılmaz]."),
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


GECISLER = [3.3, 6.7, 10.1, 15.2, 18.2, 20.4, 24.5]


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
for t0 in (0.15, 3.6, 5.6, 7.6, 11.9, 16.7, 22.4, 27.4):
    ekle(t0, pop(), 0.015)
# tepsi yere düşer: kısık, yumuşak metal tınısı
ekle(19.15, cin(1180, 0.9), 0.012)
ekle(19.3, cin(1560, 0.7), 0.008)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.2, 0, 1)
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
