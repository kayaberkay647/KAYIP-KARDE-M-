#!/usr/bin/env python3
"""EN GÜNAHKÂR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hz. Musa'ya en günahkâr ve en günahsız insan olarak aynı adam gösterilir; hikmeti, adamın oğluna söylediği söz: kumdan çok deniz damlası, ondan çok babanın günahı, hepsinden çok Allah'ın rahmeti. Hz. Musa tasvir edilmez (nur).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 59.33           # video 59.33 sn; anlatım 59.0'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Hazreti", 0.00, 0.48), ("Musa", 0.48, 0.76), ("bir", 0.76, 0.92), ("gün", 0.92, 1.16), ("Rabbine", 1.16, 1.54), ("sorar", 1.54, 1.94),
    ("En", 1.98, 2.26), ("günahkar", 2.26, 2.66), ("kimdir", 2.66, 3.18), ("Cenabı", 3.28, 3.94), ("Hak", 3.94, 4.08), ("onu", 4.08, 4.24),
    ("bir", 4.24, 4.42), ("yere", 4.42, 4.62), ("gönderir", 4.62, 5.16), ("Oraya", 5.22, 5.74), ("git", 5.74, 5.98), ("orada", 6.12, 6.56),
    ("en", 6.56, 6.78), ("günahkar", 6.78, 7.22), ("insanı", 7.22, 7.68), ("göreceksin", 7.68, 8.04), ("Musa", 8.32, 8.86), ("aleyhisselam", 8.86, 9.46),
    ("gider", 9.46, 9.64), ("ve", 9.64, 10.04), ("bir", 10.04, 10.32), ("baba", 10.32, 10.56), ("ile", 10.56, 10.74), ("çocuğunu", 10.74, 11.18),
    ("görür", 11.18, 11.48), ("Musa", 11.60, 12.10), ("aleyhisselam", 12.10, 12.82), ("tekrar", 12.82, 13.02), ("Allaha", 13.02, 13.62), ("sorar", 13.62, 13.96),
    ("Ya", 14.00, 14.32), ("Rabbi", 14.32, 14.68), ("peki", 14.76, 15.64), ("dünyanın", 15.64, 16.06), ("en", 16.06, 16.26), ("günahsız", 16.26, 16.72),
    ("insanı", 16.72, 17.16), ("kimdir", 17.16, 17.48), ("Allah", 18.06, 18.38), ("onu", 18.38, 18.58), ("tekrar", 18.58, 18.90), ("aynı", 18.90, 19.28),
    ("yere", 19.28, 19.54), ("gönderir", 19.54, 20.06), ("Musa", 20.46, 21.10), ("aleyhisselam", 21.10, 21.82), ("aynı", 21.82, 22.04), ("adamı", 22.04, 22.46),
    ("tekrar", 22.46, 22.64), ("görünce", 22.64, 23.24), ("Ya", 23.32, 23.76), ("Rabbi", 23.76, 24.16), ("bunlar", 24.30, 24.84), ("aynı", 24.84, 25.18),
    ("adamdır", 25.18, 25.72), ("Bunun", 25.86, 26.38), ("hikmeti", 26.38, 26.88), ("nedir", 26.88, 27.14), ("Cenabı", 27.32, 28.06), ("Hak", 28.06, 28.16),
    ("buyurdu", 28.16, 28.56), ("ki", 28.56, 28.72), ("Peki", 28.72, 29.44), ("ey", 29.44, 29.64), ("Musa", 29.64, 30.10), ("sen", 30.18, 30.60),
    ("oradan", 30.60, 30.94), ("ayrıldığında", 30.94, 31.56), ("o", 31.56, 31.72), ("adam", 31.72, 31.96), ("öyle", 31.96, 32.20), ("bir", 32.20, 32.42),
    ("söz", 32.42, 32.60), ("söyledi", 32.60, 33.06), ("ki", 33.06, 33.18), ("o", 33.24, 33.76), ("söz", 33.76, 33.98), ("hürmetine", 33.98, 34.46),
    ("ben", 34.46, 34.62), ("onun", 34.62, 34.80), ("bütün", 34.80, 35.10), ("günahlarını", 35.10, 35.64), ("affettim", 35.64, 36.24), ("Sen", 36.56, 37.12),
    ("oradan", 37.12, 37.50), ("ayrılınca", 37.50, 38.04), ("çocuk", 38.04, 38.64), ("babasına", 38.64, 39.08), ("sordu", 39.08, 39.50), ("Kaç", 40.12, 40.68),
    ("tane", 40.68, 40.84), ("kum", 40.84, 41.12), ("tanesi", 41.12, 41.48), ("var", 41.48, 41.66), ("Peki", 41.82, 42.30), ("bu", 42.48, 42.82),
    ("kum", 42.82, 43.08), ("tanesinden", 43.08, 43.56), ("daha", 43.56, 43.84), ("çok", 43.84, 44.04), ("ne", 44.04, 44.26), ("var", 44.26, 44.44),
    ("Denizde", 44.56, 45.10), ("damlalar", 45.10, 45.50), ("var", 45.50, 45.72), ("evladım", 45.72, 46.28), ("Peki", 46.40, 46.74), ("baba", 46.74, 47.00),
    ("denizdeki", 47.20, 47.86), ("damlalardan", 47.86, 48.42), ("daha", 48.42, 48.72), ("çok", 48.72, 48.94), ("ne", 48.94, 49.14), ("var", 49.14, 49.34),
    ("Babanın", 49.50, 49.94), ("günahları", 49.94, 50.54), ("çocuğum", 50.66, 51.28), ("Peki", 51.36, 51.64), ("senin", 51.64, 51.94), ("günahlarından", 51.94, 52.66),
    ("daha", 52.66, 52.98), ("fazla", 52.98, 53.38), ("ne", 53.38, 53.58), ("var", 53.58, 53.76), ("Allahın", 53.94, 54.58), ("rahmeti", 54.58, 55.04),
    ("ve", 55.04, 55.12), ("merhameti", 55.12, 55.70), ("yavrum", 55.70, 56.10), ("Bu", 56.18, 56.42), ("söz", 56.42, 56.64), ("sayesinde", 56.64, 57.18),
    ("onun", 57.18, 57.38), ("bütün", 57.38, 57.76), ("günahlarını", 57.76, 58.38), ("affettim", 58.38, 58.95),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.96, "Hazreti [Musa] bir gün Rabbine sorar:"),
    (1.98, 3.25, "En [günahkâr] kimdir?"),
    (3.28, 5.18, "Cenab-ı Hak onu bir yere gönderir."),
    (5.22, 8.25, "Oraya git, orada en [günahkâr] insanı göreceksin."),
    (8.32, 11.55, "Musa aleyhisselam gider ve bir [baba] ile [çocuğunu] görür."),
    (11.6, 13.98, "Musa aleyhisselam tekrar Allah'a sorar:"),
    (14.0, 15.6, "Ya Rabbi, peki"),
    (15.64, 18.0, "dünyanın en [günahsız] insanı kimdir?"),
    (18.06, 20.4, "Allah onu tekrar [aynı yere] gönderir."),
    (20.46, 23.25, "Musa aleyhisselam [aynı adamı] tekrar görünce,"),
    (23.32, 25.8, "Ya Rabbi, bunlar aynı adamdır."),
    (25.86, 27.3, "Bunun [hikmeti] nedir?"),
    (27.32, 30.15, "Cenab-ı Hak buyurdu ki: Peki, ey Musa,"),
    (30.18, 33.22, "sen oradan ayrıldığında o adam öyle bir [söz] söyledi ki,"),
    (33.24, 36.5, "o söz hürmetine ben onun bütün günahlarını [affettim]."),
    (36.56, 39.9, "Sen oradan ayrılınca çocuk babasına sordu:"),
    (40.12, 41.8, "Kaç tane [kum tanesi] var?"),
    (41.82, 44.52, "Peki, bu kum tanesinden daha çok ne var?"),
    (44.56, 46.35, "Denizde [damlalar] var evladım."),
    (46.4, 49.45, "Peki baba, denizdeki damlalardan daha çok ne var?"),
    (49.5, 51.3, "Babanın [günahları], çocuğum."),
    (51.36, 53.9, "Peki senin günahlarından daha fazla ne var?"),
    (53.94, 56.15, "Allah'ın [rahmeti] ve [merhameti], yavrum."),
    (56.18, 59.1, "Bu söz sayesinde onun bütün günahlarını [affettim]."),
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


GECISLER = [3.25, 8.25, 11.55, 18.0, 20.4, 23.25, 27.3, 30.15, 36.5, 41.8, 46.35, 51.3, 56.15]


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
for t0 in (0.3, 2.0, 5.3, 10.4, 13.0, 15.6, 21.5, 22.6, 23.8, 24.6, 26.0, 32.4, 35.6, 40.15, 42.0, 44.6, 46.6, 49.7, 51.5, 54.2, 54.6, 57.6):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.4, 0, 1)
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
