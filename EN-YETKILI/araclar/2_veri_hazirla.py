#!/usr/bin/env python3
"""EN YETKİLİ KİŞİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sinirli bir amca müşteri hizmetlerini arar, operatörü tehditle karşılar ve "yetkili birine bağla" diye tutturur. Operatör: "Şu an burada en yetkili kişi benim" — gece vardiyasında koca çağrı merkezinde tek başınadır.
İki erkek ses: operatör ve amca yalnız kendi sözlerinde konuşur. Ağır küfürler yumuşak bıpla kapatıldı. Görüntü tamamen bizim tarzımızla baştan çizildi; kaynak animasyonun görselleri kullanılmadı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 45.2           # video 45.27 sn; son söz 42.4'te biter, ardından kısa ses
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Konuşmalar", 0.00, 0.72), ("kayıt", 0.72, 1.00), ("altında", 1.00, 1.28), ("alınmaktadır", 1.28, 1.98), ("***", 2.00, 2.26), ("***", 2.26, 2.62),
    ("benim", 2.62, 2.76), ("***", 2.76, 3.28), ("kaydediyorsunuz", 3.28, 3.92), ("işte", 3.92, 4.00), ("Bundan", 4.06, 4.34), ("güzel", 4.34, 4.52),
    ("ne", 4.52, 4.70), ("var", 4.70, 4.86), ("Bak", 5.56, 6.08), ("güzel", 6.08, 6.36), ("güzel", 6.36, 6.62), ("anlatayım", 6.62, 7.14),
    ("anlamıyorsunuz", 7.14, 7.82), ("Biz", 7.90, 8.02), ("sizin", 8.02, 8.24), ("numaranızı", 8.24, 8.84), ("görüyoruz", 8.84, 9.26), ("şu", 9.26, 9.42),
    ("anda", 9.42, 9.62), ("Adresiniz", 10.26, 10.78), ("her", 10.88, 11.02), ("şeyiniz", 11.02, 11.44), ("fatura", 11.48, 11.98), ("adresiniz", 11.98, 12.40),
    ("belli", 12.40, 12.66), ("Tamam", 12.92, 13.20), ("Bu", 13.40, 13.58), ("şekilde", 13.58, 13.80), ("konuşmaya", 13.80, 14.32), ("devam", 14.32, 14.52),
    ("ederseniz", 14.52, 15.14), ("sizi", 15.14, 15.74), ("mahkeme", 15.74, 16.82), ("yoluyla", 16.82, 17.26), ("dava", 17.26, 17.78), ("etmek", 17.78, 18.00),
    ("zorunda", 18.00, 19.12), ("kalacağım", 19.12, 19.56), ("***", 19.62, 19.78), ("***", 19.78, 20.12), ("etmezsin", 20.12, 20.66), ("Benim", 20.66, 20.96),
    ("durumumu", 20.96, 21.44), ("çöz", 21.44, 21.62), ("önce", 21.62, 21.82), ("Ben", 21.90, 22.04), ("önce", 22.04, 22.24), ("ben", 22.24, 22.46),
    ("sizi", 22.46, 22.60), ("mahkemeye", 22.60, 23.06), ("vereceğim", 23.06, 23.36), ("***", 23.40, 23.54), ("kafası", 23.54, 23.94), ("Bir", 24.14, 24.48),
    ("de", 24.48, 24.54), ("beni", 24.54, 24.70), ("tehdit", 24.70, 24.98), ("etmedin", 24.98, 25.36), ("***", 25.38, 25.64), ("Ne", 25.82, 26.20),
    ("biçim", 26.20, 26.40), ("müşteri", 26.40, 26.72), ("temsil", 26.72, 27.12), ("ediyorsun", 27.12, 27.32), ("Ben", 27.32, 27.88), ("bir", 27.88, 28.12),
    ("***", 28.12, 28.38), ("temsil", 28.38, 28.76), ("edemez", 28.76, 29.16), ("Beni", 29.20, 29.58), ("başka", 29.58, 29.86), ("yetkili", 29.86, 30.30),
    ("birine", 30.30, 30.60), ("bağla", 30.60, 30.82), ("sen", 30.82, 30.98), ("Ben", 31.40, 31.88), ("derdimi", 31.88, 32.90), ("çözdüm", 32.90, 33.34),
    ("sen", 33.34, 33.50), ("bana", 33.50, 33.70), ("***", 33.70, 33.98), ("***", 33.98, 34.34), ("konuşuyorsun", 34.34, 34.74), ("ya", 34.74, 34.86),
    ("İlyas", 34.92, 35.12), ("Bey", 35.12, 35.28), ("bir", 35.28, 35.38), ("dakika", 35.38, 35.56), ("beni", 35.56, 35.78), ("dinler", 35.78, 36.04),
    ("misiniz", 36.04, 36.30), ("Şu", 36.50, 36.80), ("an", 36.80, 37.38), ("burada", 37.38, 37.52), ("en", 37.52, 37.74), ("yetkili", 37.74, 40.02),
    ("kişi", 40.02, 40.16), ("benim", 40.16, 40.36), ("***", 40.38, 40.50), ("***", 40.50, 40.86), ("o", 40.86, 40.98), ("konuşmasını", 40.98, 41.48),
    ("bilmiyorum", 41.48, 41.72), ("***", 41.74, 42.40),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.98, "Konuşmalar [kayıt altına] alınmaktadır."),
    (2.0, 4.0, "***, benim nasıl *** [kaydediyorsunuz] işte."),
    (4.06, 4.9, "Bundan güzel ne var?"),
    (5.56, 7.84, "Lan, [güzel güzel] anlatayım, anlamıyorsunuz."),
    (7.9, 9.64, "Biz sizin [numaranızı] görüyoruz şu anda."),
    (10.26, 12.7, "Adresiniz, her şeyiniz, [fatura adresiniz] belli."),
    (12.9, 13.3, "Tamam."),
    (13.4, 15.72, "Bu şekilde konuşmaya devam ederseniz sizi…"),
    (15.74, 19.58, "[mahkeme yoluyla] dava etmek zorunda kalacağım."),
    (19.62, 20.64, "***, [etmezsin.]"),
    (20.66, 21.86, "Benim [durumumu çöz] önce."),
    (21.9, 23.38, "Ben önce ben sizi [mahkemeye] vereceğim."),
    (23.4, 24.02, "*** kafası."),
    (24.14, 25.7, "Bir de beni [tehdit] mi ediyorsun, ***?"),
    (25.82, 27.3, "Ne biçim [müşteri temsilcisisin?]"),
    (27.32, 29.18, "Ben bir *** [temsil edemezsin.]"),
    (29.2, 31.0, "Beni başka [yetkili] birine bağlasan."),
    (31.4, 33.36, "Ben [derdimi çözüyorum,]"),
    (33.36, 34.9, "sen bana *** *** konuşuyorsun ya."),
    (34.92, 36.34, "İlyas Bey, bir dakika, [beni dinler misiniz?]"),
    (36.5, 38.5, "Şu an burada en yetki— [en yetkili—]"),
    (38.5, 40.38, "[en yetkili kişi] benim."),
    (40.4, 42.45, "*** konuşmasını bilmeyen ***."),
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
BIPLER = [(2.0, 2.62), (2.92, 3.3), (19.62, 20.12), (23.4, 23.94), (25.38, 25.66), (28.12, 28.4), (33.7, 34.34), (40.38, 40.86), (41.74, 42.4)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [2.0, 5.3, 7.86, 10.1, 12.78, 15.6, 19.58, 24.06, 27.3, 31.2, 34.9, 36.45, 38.55, 40.37, 42.55]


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
for t0 in (0.15, 16.6, 22.7, 29.9, 38.9):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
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
