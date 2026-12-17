#!/usr/bin/env python3
"""YANLIŞLIKLA OĞUL — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Motor üstünde anlatılan fıkra: kız babasından 10.000 ister, baba 15.000 yollar; oğul 500 isteyince baba adını bile hatırlamaz.
Tek anlatıcı üç sesi canlandırır (kız ince, baba ve oğul erkek sesi): her karakterin ağzı yalnız kendi satırında oynar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 31.6           # video 32.9 sn; konuşma 30.4'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Babacım", 0.00, 0.66), ("Kızım", 0.66, 1.12), ("Baba", 1.52, 1.80), ("bana", 1.80, 2.00), ("bir", 2.00, 2.16), ("10", 2.16, 2.30),
    ("000", 2.30, 2.52), ("lira", 2.52, 2.68), ("atar", 2.68, 3.00), ("mısın", 3.00, 3.36), ("15", 4.14, 4.70), ("000", 4.70, 5.06),
    ("yolladım", 5.06, 5.44), ("Süpersin", 6.02, 6.58), ("babam", 6.58, 6.90), ("İban", 6.90, 7.22), ("atayım", 7.22, 7.54), ("mı", 7.54, 7.76),
    ("Yok", 7.96, 8.16), ("kızım", 8.16, 8.40), ("ezberim", 8.40, 8.86), ("demedim", 8.86, 9.10), ("Attım", 9.10, 9.42), ("sana", 9.42, 9.56),
    ("gelir", 9.56, 9.78), ("şimdi", 9.78, 10.04), ("Aslan", 10.04, 10.62), ("babam", 10.62, 11.06), ("benim", 11.06, 11.26), ("Canım", 11.26, 11.66),
    ("kızım", 11.66, 11.92), ("Alo", 12.76, 13.04), ("baba", 13.04, 13.30), ("Sen", 13.68, 13.96), ("kimsin", 13.96, 14.30), ("Oğlum", 14.46, 14.94),
    ("baba", 14.94, 15.20), ("oğlum", 15.20, 15.62), ("He", 15.62, 16.36), ("ne", 16.36, 16.56), ("var", 16.56, 16.68), ("lan", 16.68, 16.88),
    ("Baba", 16.96, 17.24), ("bana", 17.24, 17.44), ("bir", 17.44, 17.64), ("500", 17.64, 17.90), ("atar", 17.90, 18.34), ("mısın", 18.34, 18.60),
    ("ya", 18.60, 18.76), ("İban", 18.76, 19.06), ("attım", 19.06, 19.44), ("sana", 19.44, 19.60), ("Ya", 19.60, 19.82), ("şimdi", 19.82, 19.98),
    ("iban", 19.98, 20.38), ("attın", 20.38, 20.80), ("da", 20.80, 20.94), ("sen", 20.94, 21.14), ("yani", 21.14, 21.38), ("Senin", 21.38, 21.56),
    ("isim", 21.56, 22.02), ("soy", 22.02, 22.16), ("isim", 22.16, 22.40), ("neydi", 22.40, 22.64), ("Baba", 22.96, 23.38), ("adımı", 23.38, 23.76),
    ("sen", 23.76, 23.98), ("koydun", 23.98, 24.38), ("hatırlamıyor", 24.38, 24.96), ("musun", 24.96, 25.08), ("Oğlum", 25.36, 25.84), ("ben", 25.84, 25.98),
    ("hayatta", 25.98, 26.32), ("yaptığım", 26.32, 26.70), ("yanlışları", 26.70, 27.20), ("çabuk", 27.20, 27.58), ("unutuyorum", 27.58, 28.02), ("ki", 28.02, 28.18),
    ("İçime", 28.18, 28.48), ("derdi", 28.48, 28.78), ("olmasın", 28.78, 29.20), ("tamam", 29.20, 29.42), ("Sen", 29.42, 29.68), ("onu", 29.68, 29.90),
    ("da", 29.90, 30.04), ("yaz", 30.04, 30.20), ("bana", 30.20, 30.42),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 0.66, "Babacım!"),
    (0.66, 1.6, "Kızım!"),
    (1.66, 3.6, "Baba bana bir [10.000 lira] atar mısın?"),
    (4.1, 5.9, "[15.000] yolladım."),
    (6.0, 6.9, "[Süpersin] babam!"),
    (6.9, 7.92, "IBAN atayım mı?"),
    (7.94, 9.1, "Yok kızım, [ezberimde] benim."),
    (9.1, 10.02, "Attım sana, gelir şimdi."),
    (10.04, 11.26, "[Aslan] babam benim!"),
    (11.26, 12.6, "Canım kızım."),
    (12.74, 13.6, "Alo, baba?"),
    (13.66, 14.42, "[Sen kimsin?]"),
    (14.44, 15.6, "Oğlun baba, oğlun!"),
    (15.62, 16.92, "He, ne var lan?"),
    (16.94, 18.76, "Baba bana bir [500] atar mısın ya?"),
    (18.76, 19.58, "IBAN attım sana."),
    (19.6, 21.36, "Ya şimdi IBAN attın da sen yani…"),
    (21.38, 22.9, "Senin [isim soy isim] neydi?"),
    (22.94, 25.2, "Baba adımı [sen koydun], hatırlamıyor musun?"),
    (25.34, 28.16, "Oğlum ben hayatta [yaptığım yanlışları] çabuk unutuyorum ki,"),
    (28.18, 29.4, "içime [dert olmasın]."),
    (29.42, 31.0, "Tamam, sen onu da [yaz bana]."),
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


GECISLER = [4.0, 7.9, 12.1, 16.9, 22.9, 25.3]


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
for t0 in (0.15, 2.4, 4.5, 10.2, 14.0, 17.6, 21.5, 26.6, 29.6):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.0, 0, 1)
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
