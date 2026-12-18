#!/usr/bin/env python3
"""HAMİLE ERKEK — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sahnedeki komedyen, erkekler hamile kalsaydı ne olacağını anlatıyor: bir buçuk metre öteden tutturulan test, kırmızı yerine sarı etiketli şişeye kopan kıyamet, 'her yerim şiş' yakınmaları ve 'beni yalnız bırak / beni nasıl yalnız bırakırsın' gelgitleri.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 50.6           # video 50.76 sn; son söz 49.74'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Erkeğin", 0.00, 0.80), ("hamile", 0.80, 1.16), ("olduğunu", 1.16, 1.34), ("düşünelim", 1.34, 1.78), ("işte", 1.78, 1.90), ("aynı", 1.90, 2.14),
    ("süreç", 2.14, 2.56), ("işte", 2.56, 2.68), ("çift", 2.68, 3.02), ("çizik", 3.02, 3.32), ("testi,", 3.32, 3.72), ("aşerme,", 3.74, 4.32),
    ("doğum", 4.32, 4.72), ("değil", 4.72, 4.90), ("mi?", 4.90, 5.00), ("Bak", 5.12, 5.64), ("erkek", 5.64, 6.04), ("o", 6.04, 6.16),
    ("testi", 6.16, 6.46), ("böyle", 6.46, 6.58), ("bir", 6.58, 6.78), ("buçuk", 6.78, 6.98), ("metre", 6.98, 7.14), ("öteye", 7.14, 7.46),
    ("koyar,", 7.46, 7.92), ("buradan", 7.94, 8.52), ("böyle", 8.52, 8.68), ("işeyerek", 8.68, 9.08), ("tutturmaya", 9.08, 9.46), ("çalışır.", 9.46, 9.82),
    ("Sonra", 12.06, 12.62), ("tutturduğuna", 12.62, 13.18), ("sevinir,", 13.18, 13.60), ("pozitif", 13.60, 13.96), ("çıktığının", 13.96, 14.30), ("bir", 14.30, 14.40),
    ("önemi", 14.40, 14.58), ("yok.", 14.58, 14.78), ("İşte", 17.48, 18.04), ("kadın", 18.04, 18.38), ("ne", 18.38, 18.50), ("aşeriyor?", 18.50, 18.96),
    ("Erik,", 19.04, 19.24), ("karpuz,", 19.40, 19.88), ("neyse", 19.88, 20.14), ("hani", 20.14, 20.34), ("mevsimsel", 20.34, 20.94), ("meyvelerden.", 20.94, 21.58),
    ("Erkek,", 21.88, 22.44), ("canım", 22.44, 22.74), ("gelirken", 22.74, 23.02), ("iki", 23.02, 23.16), ("kırmızı", 23.16, 23.48), ("şişe", 23.48, 23.78),
    ("alır", 23.78, 24.04), ("mısın?", 24.04, 24.32), ("Velev", 25.48, 25.76), ("ki", 25.76, 26.08), ("kadın", 26.08, 26.36), ("kırmızı", 26.36, 26.80),
    ("bulamadı,", 26.80, 27.28), ("sarı", 27.28, 27.44), ("aldı.", 27.44, 27.88), ("Ben", 28.78, 29.36), ("sana,", 29.36, 29.62), ("sarı", 29.88, 31.72),
    ("mu", 31.72, 31.96), ("dedim?", 31.96, 32.14), ("Bak", 33.10, 33.68), ("benim", 33.68, 33.94), ("her", 33.94, 34.12), ("yerim", 34.12, 34.42),
    ("şiş,", 34.42, 34.76), ("buradan", 35.00, 36.16), ("bakınca", 36.16, 36.66), ("pipimi", 36.66, 37.02), ("görmüyorum.", 37.02, 37.52), ("Ben", 39.92, 40.50),
    ("bu", 40.50, 40.68), ("çocuğu", 40.68, 41.04), ("yalnız", 41.04, 41.22), ("başıma", 41.22, 41.56), ("yapmadım,", 41.56, 42.08), ("ya", 42.14, 42.24),
    ("beni", 42.24, 42.40), ("yalnız", 42.40, 42.94), ("bırakır", 42.94, 43.34), ("mısın?", 43.34, 43.64), ("İki", 44.66, 45.24), ("dakika", 45.24, 45.36),
    ("sonra,", 45.36, 45.62), ("sen", 45.68, 45.82), ("beni", 45.82, 45.98), ("nasıl", 45.98, 46.14), ("yalnız", 46.14, 46.38), ("bırakırsın", 46.38, 46.82),
    ("bu", 46.82, 46.92), ("halde?", 46.92, 47.26), ("Sabaha", 48.24, 48.82), ("kadar", 48.82, 49.00), ("devam", 49.00, 49.32), ("edebilir.", 49.32, 49.74),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.78, "Erkeğin [hamile] olduğunu düşünelim."),
    (1.78, 3.72, "İşte aynı süreç: [çift çizik testi,]"),
    (3.74, 5.0, "[aşerme,] doğum… değil mi?"),
    (5.12, 7.92, "Bak, erkek o testi [bir buçuk metre] öteye koyar,"),
    (7.94, 9.82, "buradan böyle işeyerek [tutturmaya] çalışır."),
    (12.06, 13.6, "Sonra [tutturduğuna] sevinir,"),
    (13.6, 14.78, "[pozitif] çıktığının bir önemi yok."),
    (17.48, 18.96, "İşte kadın ne [aşeriyor?]"),
    (19.04, 21.58, "[Erik, karpuz…] Hani mevsimsel meyvelerden."),
    (21.88, 24.32, "Erkek: \"Canım, gelirken [iki kırmızı] alır mısın?\""),
    (25.48, 27.88, "Velev ki kadın [kırmızı] bulamadı, [sarı] aldı."),
    (28.78, 32.14, "\"Ben sana [sarı] mı dedim?!\""),
    (33.1, 34.76, "\"Bak, benim [her yerim şiş,]\""),
    (35.0, 37.52, "\"buradan bakınca pipimi [görmüyorum.]\""),
    (39.92, 42.08, "\"Ben bu çocuğu [yalnız başıma] yapmadım ya!\""),
    (42.14, 43.64, "\"Beni [yalnız] bırakır mısın?\""),
    (44.66, 45.62, "[İki dakika sonra:]"),
    (45.68, 47.26, "\"Sen beni nasıl [yalnız bırakırsın] bu halde?\""),
    (48.24, 49.74, "[Sabaha kadar] devam edebilir."),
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


GECISLER = [5.06, 11.9, 15.2, 17.4, 21.75, 25.3, 28.6, 32.7, 38.9, 44.4, 47.9]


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
for t0 in (0.15, 3.4, 3.95, 4.45, 7.0, 12.3, 13.7, 19.1, 19.5, 26.8, 34.5, 44.8):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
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
