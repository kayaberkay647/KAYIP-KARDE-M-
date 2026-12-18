#!/usr/bin/env python3
"""STRES YAPMA — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Koltuğunda oturan bir teyze kameraya dönüp sevgiyle azarlar: "Stres yaptın da ellerine ne geçti? Sabırlı ol, kendine bak, sen can sağlıklısın."
Tek kadın sesi: teyzenin ağzı kendi sesiyle oynar. Söyledikleri yanında küçük, sakin resimlerle (fırtına bulutu, gece ve gözyaşı, kum saati, kalp) canlanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 45.4           # video 49.3 sn; son söz 44.76'da biter, sonrası siyah ekran (kesildi)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Ellerine", 0.60, 1.42), ("ne", 1.42, 1.50), ("geçti", 1.50, 1.94), ("Ellerine", 2.12, 2.84), ("ne", 2.84, 3.04), ("geçti", 3.04, 3.42),
    ("Söylesene", 3.60, 4.18), ("ellerine", 4.18, 4.66), ("ne", 4.66, 4.88), ("geçti", 4.88, 5.34), ("Stres", 5.84, 6.64), ("stres", 6.70, 7.12),
    ("stres", 7.12, 7.52), ("yapma", 7.52, 8.10), ("Kendi", 8.28, 8.74), ("harap", 8.74, 9.22), ("ettin", 9.22, 9.76), ("Stres", 9.86, 10.66),
    ("yapma", 10.66, 11.26), ("Stresi", 11.66, 12.46), ("seni", 12.46, 12.64), ("mahvediyor", 12.64, 13.40), ("Güz", 13.48, 13.64), ("yaşına", 13.64, 14.08),
    ("yapma", 14.08, 14.76), ("Sabaha", 14.88, 15.20), ("kadar", 15.20, 15.46), ("ağladın", 15.46, 16.44), ("Ağlama", 16.72, 17.52), ("Sabırlı", 17.90, 18.70),
    ("ol", 18.70, 19.00), ("Her", 19.20, 19.44), ("şey", 19.44, 19.70), ("sabır", 19.70, 20.32), ("Kendi", 20.38, 20.76), ("harap", 20.76, 21.24),
    ("ettin", 21.24, 21.66), ("Stres", 21.76, 22.38), ("yapma", 22.38, 22.98), ("Yapma", 23.12, 23.92), ("Stres", 23.94, 24.34), ("iyi", 24.34, 24.60),
    ("değil", 24.60, 25.02), ("Seni", 25.32, 25.90), ("zarar", 25.90, 26.34), ("verir", 26.34, 26.74), ("Seni", 26.82, 27.02), ("harap", 27.02, 27.46),
    ("ettin", 27.46, 27.88), ("Seni", 27.88, 28.12), ("mahvettin", 28.12, 28.88), ("Yapma", 28.88, 29.58), ("Stres", 30.00, 30.48), ("nedir", 30.48, 30.80),
    ("Stres", 30.84, 31.46), ("yapma", 31.46, 31.80), ("Yapma", 32.36, 33.16), ("stres", 33.16, 33.74), ("Sabırlı", 33.80, 34.56), ("ol", 34.56, 34.78),
    ("Kendine", 35.12, 35.92), ("bak", 35.92, 36.14), ("Sen", 36.44, 37.04), ("can", 37.04, 38.32), ("sağlıklısın", 38.32, 39.10), ("Stres", 39.76, 40.56),
    ("yok", 40.56, 40.84), ("Stres", 41.00, 41.62), ("yok", 41.62, 42.02), ("Hayır", 42.10, 42.70), ("Yapma", 43.36, 44.16), ("Yapma", 44.26, 44.76),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.6, 1.94, "Ellerine [ne geçti?]"),
    (2.12, 3.42, "Ellerine [ne geçti?]"),
    (3.6, 5.34, "Söylesene, [ellerine ne geçti?]"),
    (5.84, 8.1, "Stres, stres… [Stres yapma.]"),
    (8.28, 9.76, "Kendini [harap ettin.]"),
    (9.86, 11.26, "[Stres yapma.]"),
    (11.66, 13.4, "Stres seni [mahvediyor.]"),
    (13.48, 14.76, "[Bu yaşında] yapma."),
    (14.88, 16.44, "[Sabaha kadar] ağladın."),
    (16.72, 19.0, "Ağlama. [Sabırlı ol.]"),
    (19.2, 21.66, "Her şey [sabır.] Kendini harap ettin."),
    (21.76, 22.98, "[Stres yapma.]"),
    (23.12, 25.02, "Yapma. Stres [iyi değil.]"),
    (25.32, 27.88, "Sana [zarar verir.] Kendini harap ettin."),
    (27.88, 29.58, "Kendini [mahvettin.] Yapma."),
    (30.0, 31.8, "[Stres nedir?] Stres yapma."),
    (32.36, 33.74, "Yapma stres."),
    (33.8, 34.78, "[Sabırlı ol.]"),
    (35.12, 36.14, "[Kendine bak.]"),
    (36.44, 39.1, "Sen [can sağlıklısın.]"),
    (39.76, 40.84, "[Stres yok.]"),
    (41.0, 42.02, "[Stres yok.]"),
    (42.1, 44.76, "Hayır. [Yapma.] Yapma."),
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


GECISLER = [5.6, 11.5, 16.6, 21.7, 29.9, 35.0, 39.6]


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
for t0 in (0.15, 3.7, 15.0, 17.2, 22.6, 30.2, 36.6, 40.0):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.8, 0, 1)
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
