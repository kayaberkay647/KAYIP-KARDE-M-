#!/usr/bin/env python3
"""KAFADAN KIRIK DOST — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Podcast anlatıcısı her erkeğin bir 'kafadan kırık' dostu olması gerektiğini anlatır: ah demeden hoh der, masada kandil gibi yanar, herkes gözünü ondan ayırmaz; daha lafı bitmeden millet gülmekten yerlere yatar. Bir sağa bir sola gider, sonraki hamlesi belli olmaz; on dakika sonrasını düşünmez, sınırları zorladın mı ortalığı yıkar. Referans videonun sıcak, kâğıt dokulu çizgi film görünümünde; özgün karakterler. Tek erkek anlatıcı; masadaki anlatıcının ağzı konuşma boyunca oynar, dost ve arkadaşları yalnız mimikle oynar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 42.5           # video 51.4 sn; 42.57'de başlayan logo kartı kesildi; son söz 42.4'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Erkek", 0.00, 0.42), ("adamın", 0.42, 0.84), ("kafadan", 0.84, 1.20), ("kırık", 1.20, 1.56), ("dostu", 1.56, 1.92), ("olacak", 1.92, 2.16),
    ("Ah", 2.28, 2.42), ("demeden", 2.42, 2.88), ("hoh", 2.88, 3.26), ("diyecek", 3.26, 3.70), ("Masada", 3.76, 4.22), ("kandil", 4.22, 4.82),
    ("meşalesi", 4.82, 5.40), ("gibi", 5.40, 5.50), ("yanacak", 5.50, 5.88), ("Acaba", 6.04, 6.38), ("şimdi", 6.38, 6.72), ("ne", 6.72, 7.02),
    ("olacak", 7.02, 7.30), ("diye", 7.30, 7.60), ("tüm", 7.60, 7.94), ("gözler", 7.94, 8.28), ("onda", 8.28, 8.44), ("olacak", 8.44, 8.74),
    ("Daha", 8.98, 9.24), ("lafı", 9.24, 9.58), ("ağzından", 9.58, 10.04), ("çıkarken", 10.04, 10.56), ("bile", 10.56, 10.78), ("cayır cayır", 10.78, 11.42),
    ("düşecek", 11.42, 11.82), ("Kıpçık", 11.86, 12.34), ("gıpçık", 12.34, 12.90), ("edecek", 12.90, 13.26), ("Bir", 13.40, 13.64), ("sağa", 13.64, 14.20),
    ("bir", 14.20, 14.40), ("sola", 14.40, 14.68), ("gidecek", 14.68, 15.14), ("Ama", 15.16, 15.48), ("bir", 15.48, 15.78), ("sonraki", 15.78, 16.30),
    ("hamlesini", 16.30, 16.80), ("asla", 16.80, 17.40), ("belli", 17.40, 17.70), ("etmeyecek", 17.70, 18.22), ("Öyle", 18.32, 18.54), ("her", 18.54, 18.78),
    ("işi", 18.78, 19.06), ("ince", 19.06, 19.40), ("ince", 19.40, 19.64), ("düşünen", 19.64, 20.04), ("hayatı", 20.16, 20.66), ("plan", 20.66, 20.80),
    ("dahilinde", 20.80, 21.34), ("yaşayan", 21.34, 21.68), ("erkek", 21.68, 22.06), ("mi", 22.06, 22.20), ("olur", 22.20, 22.38), ("ya", 22.38, 22.54),
    ("Bize", 22.74, 23.00), ("kesinlikle", 23.00, 23.62), ("10", 23.62, 23.76), ("dakika", 23.76, 24.04), ("sonrasını", 24.04, 24.52), ("düşünmeyecek", 24.52, 25.04),
    ("Kelleyi", 25.16, 25.54), ("normal", 25.54, 25.86), ("bir", 25.86, 26.12), ("işi", 26.12, 26.30), ("harcayarak", 26.30, 26.84), ("tüketmeyecek", 26.84, 27.56),
    ("Ağzından", 27.56, 28.16), ("çıkan", 28.16, 28.60), ("cümlede", 28.60, 29.02), ("mantıklı", 29.02, 29.48), ("bir", 29.48, 29.62), ("cevap", 29.62, 29.96),
    ("asla", 29.96, 30.50), ("aranmayacak", 30.50, 31.04), ("Nerede", 31.08, 31.62), ("alengirli", 31.62, 32.20), ("sakat", 32.20, 32.52), ("iş", 32.52, 32.64),
    ("varsa", 32.64, 32.90), ("izahat", 32.90, 33.62), ("bile", 33.62, 33.80), ("etmeyecek", 33.80, 34.54), ("Oracıkta", 34.58, 35.16), ("bitiverecek", 35.16, 35.74),
    ("Sınırları", 35.86, 36.36), ("azıcık", 36.36, 36.92), ("zorladın", 36.92, 37.50), ("mı", 37.50, 37.62), ("üzüğü", 37.62, 38.46), ("yağlama", 38.46, 39.00),
    ("yapacak", 39.00, 39.48), ("Cayırtı", 39.62, 39.98), ("dediğin", 39.98, 40.44), ("kara", 40.46, 40.68), ("duman", 40.68, 41.04), ("dediğin", 41.04, 41.44),
    ("ortalığı", 41.44, 42.04), ("yıkacak", 42.04, 42.38),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.2, "Erkek adamın kafadan kırık dostu olacak."),
    (2.28, 3.7, "Ah demeden hoh diyecek."),
    (3.76, 5.95, "Masada kandil meşalesi gibi yanacak."),
    (6.04, 8.85, "Acaba şimdi ne olacak diye tüm gözler onda olacak."),
    (8.98, 11.8, "Daha lafı ağzından çıkarken bile cayır cayır düşecek."),
    (11.86, 13.3, "Kıpçık gıpçık edecek."),
    (13.4, 15.1, "Bir sağa bir sola gidecek."),
    (15.16, 18.25, "Ama bir sonraki hamlesini asla belli etmeyecek."),
    (18.32, 20.6, "Öyle her şeyi ince ince düşünen,"),
    (20.62, 22.65, "hayatı plan dahilinde yaşayan erkek mi olur ya?"),
    (22.74, 25.05, "Bize kesinlikle on dakika sonrasını düşünmeyecek."),
    (25.16, 27.5, "Kelleyi normal bir işe harcayarak tüketmeyecek."),
    (27.56, 31.0, "Ağzından çıkan cümlede mantıklı bir cevap asla aranmayacak."),
    (31.08, 34.5, "Nerede alengirli, sakat iş varsa izahat bile etmeyecek."),
    (34.58, 35.8, "Oracıkta bitiverecek."),
    (35.86, 39.5, "Sınırları azıcık zorladın mı, üzüğü yağlama yapacak."),
    (39.62, 42.4, "Cayırtı dediğin, kara duman dediğin ortalığı yıkacak."),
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


GECISLER = [2.25, 3.72, 5.98, 8.9, 11.84, 13.38, 15.14, 18.28, 20.62, 22.68, 25.1, 27.5, 31.0, 34.5, 35.82, 39.56]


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
for t0 in (2.85, 4.4, 10.0, 18.6, 23.4, 25.8, 31.6, 34.9):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.3, 0, 1)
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
