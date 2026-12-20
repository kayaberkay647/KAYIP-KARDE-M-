#!/usr/bin/env python3
"""TREN NE DEMEK? — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Motorlu kurye adresi bulamaz; telefondaki müşteri 'Çilek Mahallesinde, tirenni argasında' der, internet yok, sokak ismi yok. Kurye 'Tren ne demek oğlum?' diye sorunca müşteri treni taklit eder: 'Dırrrrt!' Arkadan gerçek tren geçer. İki erkek ses; kuryenin ve müşterinin ağzı yalnız kendi sözlerinde oynar. Kutu ve mont markasızdır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 38.5           # video 38.59 sn; son söz 37.7'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Sokağın", 0.00, 0.28), ("ismini", 0.28, 0.62), ("söylesenize", 0.62, 1.06), ("bana", 1.06, 1.22), ("bir", 1.22, 1.38), ("5", 2.42, 3.02),
    ("dakika", 3.02, 3.26), ("sonra", 3.26, 3.54), ("ara", 3.54, 3.86), ("Oğlumu", 3.96, 4.38), ("bakala", 4.38, 4.94), ("gitti", 4.94, 5.14),
    ("gelsin", 5.14, 5.76), ("Sen", 5.76, 5.96), ("numara", 5.96, 6.28), ("versin", 6.28, 6.70), ("Abi", 6.90, 7.34), ("sen", 7.34, 7.50),
    ("neredesin", 7.50, 8.02), ("Çilek", 9.02, 9.62), ("Mahalleside", 9.62, 10.22), ("Çilek", 10.78, 11.38), ("Mahallesi", 11.38, 11.84), ("değil", 11.84, 11.98),
    ("bir", 11.98, 12.12), ("kere", 12.12, 12.28), ("Cumhuriyet", 12.38, 12.82), ("Mahallesi", 12.82, 13.16), ("her", 13.16, 13.34), ("şeyden", 13.34, 13.54),
    ("önce", 13.54, 13.70), ("WhatsAppı", 14.34, 15.14), ("aç", 15.14, 15.28), ("Ben", 15.50, 16.10), ("internet", 16.10, 16.68), ("yok", 16.68, 16.96),
    ("Ben", 17.08, 17.26), ("sokakta", 17.26, 17.72), ("Allah", 18.26, 18.86), ("senin", 18.86, 19.24), ("belanı", 19.24, 19.72), ("versin", 19.72, 20.14),
    ("Nerede", 20.36, 20.90), ("oğlum", 20.90, 21.06), ("bu", 21.06, 21.24), ("sokak", 21.24, 21.54), ("Sokağın", 22.26, 22.86), ("ismine", 22.86, 23.14),
    ("bak", 23.14, 23.32), ("Ben", 25.14, 25.74), ("Çilek", 25.74, 26.34), ("Mahallesi", 26.34, 26.76), ("Tren", 27.84, 28.44), ("biliyor", 28.44, 28.68),
    ("Tren", 29.94, 30.50), ("ne", 30.50, 30.62), ("demek", 30.62, 30.90), ("Tren", 31.06, 31.46), ("tren", 31.46, 31.66), ("Tren", 32.10, 32.66),
    ("ne", 32.66, 32.86), ("demek", 32.86, 33.14), ("oğlum", 33.14, 33.30), ("Tren", 33.70, 34.24),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.45, "\"Sokağın ismini [söylesenize] bana bi'.\""),
    (2.75, 3.9, "\"A, [beş dakka] sonra ara.\""),
    (3.96, 5.76, "\"Oğlum [bakkala] gitti, gelsin.\""),
    (5.8, 6.7, "\"Sen [numara] versin.\""),
    (7.15, 8.15, "\"Abi sen [nerdesin?\"]"),
    (9.05, 10.6, "\"O Çilek Mahallesinde, [tirenni argasında.\"]"),
    (10.75, 12.3, "\"Çilek Mahallesi [değil] bi' kere!\""),
    (12.38, 13.8, "\"[Cumhuriyet Mahallesi] her şeyden önce.\""),
    (14.6, 15.85, "\"[Vatsapı] aç, vatsapı!\""),
    (16.05, 16.96, "\"E, ben [internet yok.\"]"),
    (17.0, 17.75, "\"Ben sokakta, [internet yok.\"]"),
    (17.8, 20.14, "\"Ya Allah senin [belanı versin] ya!\""),
    (20.3, 21.6, "\"Nerede oğlum [bu sokak?\"]"),
    (22.45, 24.25, "\"Sokağın [ismine bak,] sokağın ismine!\""),
    (24.55, 25.2, "\"Valla [bilmiyorum] sokak.\""),
    (25.25, 27.0, "\"Ben [Çilek Mahallesi]…\""),
    (27.35, 29.35, "\"[Tlen] biliyor, tlen?\""),
    (30.25, 30.95, "\"[Tlen] ne demek?\""),
    (31.25, 31.85, "\"[Tren,] tren.\""),
    (32.45, 33.45, "\"Tren ne demek [oğlum?\"]"),
    (35.25, 36.4, "\"O bi' [dırrrrt…\"]"),
    (36.5, 37.25, "\"[Dırrrrrt!\"]"),
    (37.35, 38.3, "\"[Tren.\"]"),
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


GECISLER = [2.6, 7.0, 8.9, 10.7, 14.4, 16.0, 17.8, 22.3, 27.3, 29.9, 34.6]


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
for t0 in (0.15, 9.3, 11.0, 14.7, 16.3, 37.4):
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
