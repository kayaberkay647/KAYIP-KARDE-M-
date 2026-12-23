#!/usr/bin/env python3
"""ANNEM ŞAFİ (RETRO) — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

ANNEM ŞAFİ stand-up'ının retro çizgi film versiyonu: anlatıcı tuğla duvarlı sahnede anlatır; modern kız arkadaşın 'köyünüze gidip rakı içelim' isteği, günah diye kola içmeyen aile, terazide iki aile, 1940'larda mezun olan büyük dede, 2005'te arkasından su dökülerek üniversiteye uğurlanan amca, fesli hâlle modern kız arasındaki bir cumhuriyet fark, derviş külahıyla sokakta yürüyüş ve KAPATILDI damgası, kedili kız, kedileri dışarıda besleyen anne ve 'Hayır aşkım, annem Şafi' cevabı. Görünüm referans videodaki eski çocuk kitabı çizgi filmi gibidir: sıcak renkler, koyu kahve kalın kontur, kâğıt dokusu, toz zerreleri, bulanık arka plan, sert kesmeler, krem altyazı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 52.2           # video 56.37 sn; son 4 sn'lik logo kartı kesildi, son söz 49.32'de biter, ardından kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Kız", 0.00, 0.00), ("arkadaşım", 0.00, 0.42), ("hep", 0.42, 0.50), ("şey", 0.50, 0.64), ("diyordu", 0.64, 0.90), ("bana", 0.90, 1.04),
    ("Ya", 1.26, 1.46), ("aşkım", 1.46, 1.82), ("sizin", 1.82, 1.96), ("köye", 1.96, 2.18), ("gidip", 2.18, 2.38), ("rakıyı", 2.38, 2.64),
    ("içelim", 2.64, 2.86), ("Bizimkiler", 4.78, 5.26), ("de", 5.26, 5.32), ("günah", 5.32, 5.62), ("diye", 5.62, 5.72), ("kola", 5.72, 6.00),
    ("içmiyor", 6.00, 6.26), ("Öyle", 6.36, 6.74), ("bir", 6.74, 7.88), ("terslik", 7.88, 8.28), ("var", 8.28, 8.48), ("yani", 8.48, 8.68),
    ("Bir", 8.92, 9.22), ("de", 9.22, 9.28), ("ciddi", 9.28, 9.58), ("bir", 9.58, 9.72), ("ilişki", 9.72, 10.04), ("insan", 10.04, 10.26),
    ("ister", 10.26, 10.64), ("istemez", 10.64, 11.06), ("aileleri", 11.06, 11.52), ("karşılaştırmaya", 11.52, 12.24), ("başlıyor", 12.24, 12.70), ("belli", 12.70, 12.86),
    ("bir", 12.86, 13.00), ("süreden", 13.00, 13.28), ("sonra", 13.28, 13.46), ("Onun", 13.60, 13.72), ("büyük", 13.72, 13.96), ("dedesi", 13.96, 14.26),
    ("1940lı", 14.26, 15.04), ("yıllarda", 15.04, 15.36), ("üniversiteden", 15.36, 16.04), ("mezun", 16.04, 16.32), ("olmuş", 16.32, 16.52), ("Biz", 17.34, 17.82),
    ("ilk", 17.82, 17.94), ("defa", 17.94, 18.16), ("amcamı", 18.16, 18.56), ("üniversiteye", 18.56, 18.96), ("gönderdik", 18.96, 19.30), ("2005", 19.30, 19.54),
    ("yılında", 19.54, 20.18), ("yani", 20.18, 20.38), ("Aramızda", 22.16, 22.64), ("bir", 22.64, 22.76), ("cumhuriyet", 22.76, 23.32), ("fark", 23.32, 23.56),
    ("var", 23.56, 23.78), ("ya", 23.78, 23.96), ("Kızın", 25.36, 25.84), ("yanında", 25.84, 26.20), ("böyle", 26.20, 26.40), ("tekke", 26.40, 26.92),
    ("ve", 26.92, 27.02), ("zaviyeler", 27.02, 27.44), ("gibi", 27.44, 27.68), ("dolaşıyorum", 27.68, 28.24), ("Her", 30.00, 30.24), ("an", 30.24, 30.42),
    ("kapatılabilirim", 30.42, 31.24), ("yani", 31.24, 31.40), ("Ama", 35.16, 35.56), ("kendisi", 35.56, 35.96), ("tam", 35.96, 36.10), ("bir", 36.10, 36.26),
    ("cat", 36.26, 36.46), ("person", 36.46, 36.82), ("Benim", 38.70, 39.10), ("annem", 39.10, 39.50), ("de", 39.50, 39.56), ("öyle", 39.56, 39.72),
    ("Kedileri", 39.86, 40.26), ("dışarıda", 40.26, 40.76), ("seviyor", 40.76, 41.14), ("dışarıda", 41.16, 41.56), ("besliyor", 41.56, 41.96), ("O", 42.04, 42.12),
    ("da", 42.12, 42.24), ("bundan", 42.24, 42.54), ("önce", 42.54, 42.70), ("şey", 42.70, 42.88), ("dedi", 42.88, 43.04), ("Aşkım", 43.12, 43.52),
    ("çok", 43.52, 43.68), ("iyi", 43.68, 43.94), ("Annen", 44.82, 45.22), ("tam", 45.22, 45.36), ("bir", 45.36, 45.48), ("cat", 45.48, 45.66),
    ("person", 45.66, 45.94), ("Değil", 47.64, 48.04), ("mi", 48.04, 48.10), ("Hayır", 48.12, 48.26), ("aşkım", 48.26, 48.58), ("annem", 48.58, 48.88),
    ("Şafi", 48.88, 49.32),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.2, "Kız arkadaşım hep şey diyordu bana:"),
    (1.26, 2.16, "\"Ya aşkım, sizin köye"),
    (2.18, 3.0, "gidip rakı içelim.\""),
    (4.78, 5.7, "Bizimkiler de günah diye"),
    (5.72, 6.32, "kola içmiyor."),
    (6.36, 8.86, "Öyle bir terslik var yani."),
    (8.92, 10.02, "Bir de ciddi bir ilişki,"),
    (10.04, 11.04, "insan ister istemez"),
    (11.06, 12.68, "aileleri karşılaştırmaya başlıyor"),
    (12.7, 13.55, "belli bir süreden sonra."),
    (13.6, 14.24, "Onun büyük dedesi"),
    (14.26, 15.34, "1940'lı yıllarda"),
    (15.36, 17.2, "üniversiteden mezun olmuş."),
    (17.34, 18.54, "Biz ilk defa amcamı"),
    (18.56, 19.28, "üniversiteye gönderdik,"),
    (19.3, 21.4, "2005 yılında yani."),
    (22.16, 24.6, "Aramızda bir cumhuriyet fark var ya."),
    (25.36, 26.38, "Kızın yanında böyle"),
    (26.4, 29.0, "tekke ve zaviyeler gibi dolaşıyorum."),
    (30.0, 31.9, "Her an kapatılabilirim yani."),
    (35.16, 37.6, "Ama kendisi tam bir cat person."),
    (38.7, 39.8, "Benim annem de öyle."),
    (39.86, 41.14, "Kedileri dışarıda seviyor,"),
    (41.16, 42.0, "dışarıda besliyor."),
    (42.04, 43.08, "O da bundan önce şey dedi:"),
    (43.12, 44.5, "\"Aşkım, çok iyi."),
    (44.82, 47.5, "Annen tam bir cat person."),
    (47.64, 48.1, "Değil mi?\""),
    (48.12, 50.2, "\"Hayır aşkım, annem Şafi.\""),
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


GECISLER = []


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
for t0 in (1.3, 5.5, 7.95, 8.1, 8.3, 11.3, 14.3, 16.0, 19.5, 22.0, 22.8, 30.45, 36.3, 40.3, 43.15, 44.85, 47.62, 49.7):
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
