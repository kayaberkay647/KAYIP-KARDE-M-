#!/usr/bin/env python3
"""ÜÇ HARFLİLER — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Baba anlatır: bulaşık makinesinin kapağı ne zaman mutfağa girse 45 derece açık. Kapatır, yine açık; korkudan göğsünü tutar. Oğlu da açık bulup kapatmış. Üç erkek karısına gider: 'Üç harfliler!' Meğer kapağı kurusun diye karısı açıyormuş: 'O bulaşıklar kendi kendine mi yerleşecek?' Sonunda üçü tabakları dizer: 'Biz erkeğiz, söyle yaparız!' Tek erkek anlatıcı; babanın ve oğlunun ağzı yalnız kendi sözlerinde oynar, eşin sözleri balonda. Argo söz bıplanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 67.7           # video 67.75 sn; son söz 67.4'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Mutfağa", 0.00, 0.42), ("girdim", 0.42, 0.90), ("mutfakta", 0.94, 2.04), ("bulaşık", 2.04, 2.56), ("makinesi", 2.56, 3.16), ("45", 3.16, 3.52),
    ("derece", 3.52, 4.18), ("açık", 4.18, 4.36), ("kapağı", 4.36, 4.84), ("Kapattım", 6.56, 7.20), ("Gittim", 8.26, 8.90), ("orada", 8.90, 9.26),
    ("oğlanın", 9.26, 9.70), ("odası", 9.70, 9.92), ("var", 9.92, 10.08), ("oğlanın", 10.16, 10.42), ("odasına", 10.42, 10.64), ("girdim", 10.64, 11.02),
    ("Konuştuk", 11.06, 11.54), ("falan", 11.54, 11.78), ("filan", 11.78, 11.92), ("Geldim", 11.96, 12.38), ("kapak", 12.38, 12.70), ("açık", 12.70, 12.90),
    ("Kapattım", 17.74, 18.38), ("Salona", 19.02, 19.66), ("gittim", 19.66, 20.18), ("Yarım", 20.42, 21.06), ("saat", 21.06, 21.28), ("45", 21.28, 21.60),
    ("dakika", 21.60, 21.96), ("Tekrar", 22.16, 22.58), ("mutfağa", 22.58, 22.94), ("geldim", 22.94, 23.28), ("işim", 23.28, 23.50), ("oldu", 23.50, 23.64),
    ("45", 23.76, 24.06), ("derece", 24.06, 24.54), ("Ben", 24.70, 25.22), ("korkunca", 25.22, 25.74), ("memelerimi", 25.74, 26.22), ("tutuyorum", 26.22, 26.54),
    ("da", 26.54, 26.74), ("Kapattım", 27.40, 28.04), ("Oğlan", 28.54, 28.98), ("içeriye", 28.98, 29.42), ("girdim", 29.42, 29.72), ("dedim", 29.72, 29.84),
    ("Oğlum", 29.92, 30.12), ("siz", 30.32, 30.82), ("mi", 30.82, 30.88), ("açıyorsunuz", 30.88, 31.28), ("oğlum", 31.28, 31.42), ("bunu", 31.42, 31.56),
    ("Yoo", 31.72, 31.90), ("dedi", 31.90, 32.22), ("Açıktı", 32.68, 33.12), ("ben", 33.12, 33.20), ("de", 33.20, 33.34), ("kapattım", 33.34, 33.80),
    ("demin", 33.80, 34.02), ("dedi", 34.02, 34.16), ("Ne", 34.26, 34.60), ("diyorsun", 34.60, 34.76), ("dedim", 34.76, 34.92), ("oğlum", 34.92, 35.14),
    ("sen", 35.14, 35.34), ("Gittik", 37.12, 37.56), ("salona", 37.56, 37.92), ("karımın", 38.04, 38.60), ("yanına", 38.60, 38.86), ("gittik", 38.86, 39.26),
    ("3", 39.26, 39.36), ("erkek", 39.36, 39.74), ("Dedim", 39.86, 40.22), ("bu", 40.22, 40.38), ("bulaşık", 40.38, 41.34), ("makinesinin", 41.34, 41.82),
    ("kapağını", 41.82, 42.40), ("sen", 42.40, 42.56), ("mi", 42.56, 42.66), ("açıyorsun", 42.66, 42.98), ("Ne", 43.40, 43.84), ("oluyor", 43.84, 44.06),
    ("sizce", 44.06, 44.46), ("dedi", 44.46, 44.64), ("Ben", 44.92, 45.36), ("dedim", 45.36, 45.64), ("üç", 45.82, 47.38), ("harf", 47.38, 47.78),
    ("liler", 47.78, 47.94), ("Ben", 49.94, 50.38), ("açıyorum", 50.38, 50.82), ("dedi", 50.82, 51.04), ("ben", 51.10, 51.30), ("O", 52.18, 52.62),
    ("bulaşıklar", 52.62, 53.06), ("kendi", 53.06, 53.40), ("kendine", 53.40, 53.88), ("mi", 53.88, 53.94), ("yerleşecek", 53.94, 54.38), ("yerine", 54.38, 54.66),
    ("dedi", 54.66, 54.86), ("Dedik", 55.02, 55.44), ("ki", 55.44, 55.62), ("söyle", 55.64, 55.98), ("bize", 55.98, 56.36), ("söyle", 56.46, 56.80),
    ("Niye", 57.26, 57.66), ("Niye", 57.74, 57.88), ("Neden", 58.04, 58.12), ("sen", 58.12, 58.12), ("bize", 58.12, 58.14), ("bunu", 58.14, 58.14),
    ("böyle", 58.14, 58.36), ("anlatıyorsun", 58.36, 58.90), ("ödümüz", 58.98, 59.20), ("***", 59.20, 59.76), ("girip", 59.76, 60.02), ("neden", 60.02, 60.52),
    ("böyle", 60.52, 60.86), ("anlatıyorsun", 60.86, 61.42), ("sen", 61.42, 61.62), ("bize", 61.62, 61.88), ("bunu", 61.88, 62.10), ("Bulaşıkları", 62.38, 62.90),
    ("yerine", 62.90, 63.24), ("koyun", 63.24, 63.60), ("deyin", 63.60, 63.84), ("biz", 63.86, 64.00), ("erkeğiz", 64.00, 64.68), ("bize", 64.76, 65.20),
    ("söyleyeceğin", 65.20, 66.70), ("yapacağız", 66.70, 67.10), ("yani", 67.10, 67.40),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.04, "[Mutfağa] girdim."),
    (2.04, 4.84, "Mutfakta bulaşık makinesi [45 derece açık] kapağı."),
    (6.56, 7.2, "[Kapattım.]"),
    (8.26, 11.02, "Gittim, orada [oğlanın odası] var, girdim."),
    (11.06, 11.92, "Konuştuk falan filan."),
    (11.96, 12.9, "Geldim, [kapak açık.]"),
    (17.74, 18.38, "[Kapattım.]"),
    (19.02, 20.18, "[Salona] gittim."),
    (20.42, 21.96, "Yarım saat, [45 dakika.]"),
    (22.16, 23.64, "Tekrar [mutfağa] geldim, işim oldu."),
    (23.76, 24.54, "[45 derece.]"),
    (24.7, 26.74, "Ben [korkunca] memelerimi tutuyorum da."),
    (27.4, 28.04, "[Kapattım.]"),
    (28.54, 29.84, "Oğlanın [içeriye] girdim."),
    (29.92, 31.56, "\"Oğlum, [siz mi açıyorsunuz] bunu?\""),
    (31.72, 32.22, "\"[Yoo]\" dedi."),
    (32.68, 34.16, "\"Açıktı, [ben de kapattım] demin\" dedi."),
    (34.26, 35.34, "\"Ne diyorsun [oğlum sen?\"]"),
    (37.12, 39.26, "Gittik salona, [karımın yanına] gittik."),
    (39.26, 39.74, "[Üç erkek.]"),
    (39.86, 42.98, "\"Bu bulaşık makinesinin kapağını [sen mi açıyorsun?\"]"),
    (43.4, 44.64, "\"[Ne oluyor] sizce?\" dedi."),
    (44.92, 47.94, "Ben dedim, \"[Üç harfliler.\"]"),
    (49.94, 51.3, "\"[Ben açıyorum] dedi, ben.\""),
    (52.18, 54.86, "\"O bulaşıklar [kendi kendine mi] yerleşecek yerine?\""),
    (55.02, 56.8, "Dedik ki, \"[Söyle bize,] söyle.\""),
    (57.26, 57.9, "\"[Niye? Niye?\"]"),
    (58.04, 60.02, "\"Neden bize bunu böyle anlatıyorsun, [ödümüz ***?]"),
    (60.02, 62.1, "Neden böyle [anlatıyorsun] sen bize bunu?\""),
    (62.38, 63.84, "\"[Bulaşıkları yerine koyun] deyin.\""),
    (63.86, 64.7, "\"[Biz erkeğiz!\"]"),
    (64.76, 67.4, "\"Bize söyleyeceğini [yapacağız] yani.\""),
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
BIPLER = [(59.2, 59.76)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [6.0, 8.2, 12.0, 18.6, 22.1, 28.3, 36.9, 43.2, 49.8, 55.0, 62.3]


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
for t0 in (0.15, 3.2, 7.0, 12.6, 20.4, 39.3, 46.0, 64.0):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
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
