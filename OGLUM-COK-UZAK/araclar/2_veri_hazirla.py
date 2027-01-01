#!/usr/bin/env python3
"""“ÇOK UZAK” — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

On bir yaşında televizyonda görülen bir göl, “Oğlum, çok uzak” diyen bir dayı ve yıllar sonra gerçekleşen bir hayal. Anlatan kişi gösterilmedi; bütün karakterler özgündür.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 55.6           # kaynak 58.5 sn; sözler 55.3 sn’de bitiyor
KAPANIS, HAVA, LEVHA = 6.2, "su", 57.25     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(2.15, 'titre', 0.1), (7.2, 'cik', 0.1), (10.9, 'billur', 0.1), (21.5, 'vuus', 0.08), (26.6, 'tik', 0.14), (28.55, 'cik', 0.1), (31.4, 'yuksel', 0.1), (40.3, 'vuus', 0.12), (46.65, 'yuksel', 0.16), (47.0, 'billur', 0.16), (54.7, 'billur', 0.16)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("11", 0.00, 0.10), ("yaşındayım,", 0.10, 0.80), ("İstanbul'a", 0.80, 1.60), ("taşındık,", 1.60, 2.10), ("şok", 2.10, 3.14), ("oldum.", 3.14, 3.48),
    ("Yani", 3.48, 3.72), ("İstanbul'a", 3.72, 4.26), ("taşınıp", 4.26, 4.58), ("konuşamıyorum", 4.58, 5.14), ("falan.", 5.34, 5.56), ("İlk", 5.56, 5.92),
    ("yaz", 5.92, 6.18), ("Mardin'e", 6.18, 6.62), ("geri", 6.62, 6.76), ("döndüm.", 6.76, 7.08), ("Dayımla", 7.08, 7.80), ("Mardin'de", 7.80, 8.56),
    ("bir", 8.56, 8.66), ("televizyonda", 8.66, 9.52), ("bir", 9.52, 9.72), ("şey", 9.72, 9.82), ("izliyoruz,", 9.82, 10.16), ("tek", 10.16, 10.24),
    ("kanal", 10.24, 10.38), ("var", 10.38, 10.52), ("sadece.", 10.52, 10.84), ("Çok", 10.84, 11.38), ("güzel", 11.38, 11.78), ("bir", 11.78, 11.96),
    ("görüntü,", 11.96, 12.36), ("yabancı", 12.36, 12.88), ("bir", 12.88, 13.00), ("film.", 13.00, 13.24), ("Dedim", 13.24, 13.84), ("ki:", 13.84, 13.92),
    ("“Dayı,", 13.92, 14.14), ("çok", 14.14, 14.42), ("güzel", 14.42, 14.82), ("değil", 14.82, 15.00), ("mi?", 15.00, 15.12), ("İnsan", 15.12, 15.36),
    ("keşke", 15.36, 15.76), ("gitse.”", 15.76, 16.18), ("Dedi", 16.30, 16.48), ("ki:", 16.48, 16.62), ("“Oğlum,", 16.62, 16.80), ("çok", 16.80, 17.12),
    ("uzak.”", 17.12, 17.66), ("dedi.", 17.66, 18.32), ("Doğal", 18.35, 19.26), ("olarak.", 19.26, 19.42), ("15", 19.42, 19.86), ("yaşında", 19.86, 20.28),
    ("fabrikada", 20.28, 20.72), ("çalışırken", 20.72, 21.46), ("gece", 21.46, 22.06), ("eve", 22.06, 22.22), ("gittim,", 22.22, 22.54), ("yerel", 22.54, 22.76),
    ("bir", 22.76, 22.90), ("radyo", 22.90, 23.16), ("var.", 23.16, 23.30), ("Kimseyle", 23.30, 23.80), ("konuşamıyorum", 23.80, 24.42), ("falan.", 24.42, 24.60),
    ("“Canlı", 24.60, 25.06), ("telefon", 25.06, 25.28), ("bağlantısı”", 25.28, 25.84), ("dediler,", 25.84, 26.14), ("“kuralım.”", 26.14, 26.48), ("Ben", 26.48, 26.82),
    ("de", 26.82, 27.04), ("hani", 27.04, 27.09), ("karşımda", 27.04, 27.64), ("biri", 27.64, 27.76), ("yok,", 27.76, 27.88), ("konuşayım", 27.88, 28.20),
    ("istedim.", 28.20, 28.48), ("Açtım,", 28.56, 28.68), ("dediler", 28.68, 28.94), ("ki:", 28.94, 29.06), ("“Hayalin", 29.06, 29.44), ("ne?”", 29.44, 29.60),
    ("Vallahi", 29.92, 30.32), ("niye", 30.32, 30.56), ("dediğimi", 30.56, 30.90), ("bilmiyorum:", 30.90, 31.16), ("“Kendi", 31.42, 31.74), ("orkestramla,", 31.74, 32.50),
    ("bin", 32.50, 32.72), ("kişi", 32.72, 32.98), ("önünde", 32.98, 33.54), ("kendi", 33.54, 33.76), ("şiirlerimi", 33.76, 34.20), ("okumak”", 34.20, 34.52),
    ("dedim.", 34.52, 34.68), ("“O", 34.82, 34.94), ("zaman", 34.94, 35.12), ("yazıyor", 35.12, 35.44), ("muydun?”", 35.44, 35.66), ("Yok.", 35.72, 35.88),
    ("Şiir,", 36.76, 37.16), ("kitap", 37.16, 37.56), ("okumuyordum", 38.08, 38.48), ("bile.", 38.48, 38.66), ("Hiçbir", 38.78, 39.18), ("şey", 39.18, 39.30),
    ("yok.", 39.30, 39.42), ("Niye", 39.42, 39.58), ("söyledim", 39.58, 39.92), ("de", 39.92, 39.98), ("bilmiyorum.", 39.98, 40.14), ("Yıllar", 40.42, 40.80),
    ("geçti,", 40.80, 41.08), ("bir", 41.28, 41.44), ("yerdeyim.", 41.44, 42.00), ("Arkamda", 42.20, 42.60), ("orkestra,", 42.60, 42.96), ("şiir", 43.04, 43.24),
    ("okuyorum,", 43.24, 43.52), ("manzaraya", 43.58, 43.98), ("bakıyorum:", 43.98, 44.28), ("“Allah'ım,", 44.38, 44.76), ("ya", 44.76, 44.88), ("Rabb'im!”", 44.88, 45.12),
    ("O", 45.30, 45.44), ("televizyonda", 45.44, 45.84), ("gördüğüm", 45.84, 46.20), ("manzara", 46.20, 46.48), ("var", 46.48, 46.60), ("ya,", 46.60, 46.76),
    ("Avustralya'da", 47.00, 47.40), ("bir", 47.40, 47.52), ("yer.", 47.52, 47.64), ("Tam", 48.10, 48.50), ("onun", 48.50, 48.67), ("oradayım.", 48.67, 49.00),
    ("Arkamda", 49.46, 49.86), ("orkestra.", 49.86, 50.24), ("“Uzak", 50.44, 50.74), ("olan", 50.74, 50.88), ("yer.”", 50.88, 51.00), ("Uzak", 51.10, 51.50),
    ("olan", 51.50, 51.68), ("yer.", 51.68, 51.92), ("“Oğlum,", 52.18, 52.58), ("çok", 52.58, 52.86), ("uzak.”", 52.86, 53.34), ("“İnsan", 53.48, 53.68),
    ("keşke", 53.68, 54.28), ("gitse.”", 54.28, 54.64), ("Uzak", 54.64, 55.06), ("değil.", 55.06, 55.30),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.1, "11 yaşındayım, [İstanbul'a] taşındık,"),
    (2.101, 3.48, "[şok oldum.]"),
    (3.481, 5.5, "Yani İstanbul'a taşınıp [konuşamıyorum] falan."),
    (5.56, 7.08, "İlk yaz [Mardin'e] geri döndüm."),
    (7.081, 10.12, "Dayımla Mardin'de bir [televizyonda] bir şey izliyoruz,"),
    (10.161, 10.84, "tek kanal var sadece."),
    (10.841, 13.24, "[Çok güzel] bir görüntü, yabancı bir film."),
    (13.241, 15.12, "Dedim ki: “Dayı, [çok güzel] değil mi?"),
    (15.121, 16.2, "[İnsan keşke gitse.]”"),
    (16.301, 18.3, "Dedi ki: “[Oğlum, çok uzak.]” dedi."),
    (18.35, 21.46, "Doğal olarak. 15 yaşında [fabrikada] çalışırken"),
    (21.461, 23.3, "gece eve gittim, yerel bir [radyo] var."),
    (23.301, 24.58, "[Kimseyle] konuşamıyorum falan."),
    (24.581, 26.48, "“[Canlı telefon bağlantısı]” dediler, “kuralım.”"),
    (26.481, 28.5, "Ben de hani karşımda [biri yok,] konuşayım istedim."),
    (28.501, 29.68, "Açtım, dediler ki: “[Hayalin ne?]”"),
    (29.9, 31.2, "Vallahi niye dediğimi bilmiyorum:"),
    (31.4, 33.54, "“[Kendi orkestramla,] bin kişi önünde"),
    (33.541, 34.74, "[kendi şiirlerimi] okumak” dedim."),
    (34.8, 35.68, "“O zaman yazıyor muydun?”"),
    (35.7, 36.2, "[Yok.]"),
    (36.7, 38.7, "[Şiir, kitap] okumuyordum bile."),
    (38.75, 40.2, "Hiçbir şey yok. Niye söyledim de bilmiyorum."),
    (40.38, 42.05, "[Yıllar geçti,] bir yerdeyim."),
    (42.15, 43.55, "Arkamda [orkestra,] şiir okuyorum,"),
    (43.56, 45.2, "manzaraya bakıyorum: “[Allah'ım, ya Rabb'im!]”"),
    (45.25, 46.8, "O [televizyonda] gördüğüm manzara var ya,"),
    (46.95, 47.7, "Avustralya'da bir yer."),
    (48.05, 49.05, "Tam [onun oradayım.]"),
    (49.4, 50.3, "Arkamda [orkestra.]"),
    (50.4, 51.03, "“Uzak olan yer.”"),
    (51.05, 52.0, "[Uzak] olan yer."),
    (52.12, 53.36, "“Oğlum, [çok uzak.]”"),
    (53.361, 54.64, "“İnsan keşke gitse.”"),
    (54.641, 55.5, "[Uzak değil.]"),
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
    f.write("const SOZCUK = " + json.dumps([[k, a_, b_] for k, a_, b_ in KELIMELER], ensure_ascii=False) + ";\n")
    f.write("const ALTYAZI = " + json.dumps([{"a": a_, "b": b_, "m": m} for a_, b_, m in ALTYAZI], ensure_ascii=False, indent=1) + ";\n")

# ------------------------------------------------------------------ ses miksi
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af",
                      "highpass=f=70,afftdn=nr=5:nf=-55,acompressor=threshold=-22dB:ratio=2:attack=8:release=120:makeup=1",
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
konusma = np.frombuffer(raw, np.float32).copy()
L = int((SURE + (KAPANIS if SONMUZIK else 0)) * SR)      # SONMUZIK: kaynağın kendi müziği kapanışta kısık sürer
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


# ses tasarımı: görüntüyle birlikte duyulan, anlatıcının çok altında kalan efektler (hepsi burada üretilir)
def nefesli(sure, f0, f1, tepe=0.55):                 # kamera süpürüşü: frekansı kayan yumuşak hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); par = np.zeros(n_); B = 6
    for i in range(B):
        v = i / (B - 1); f = f0 * (f1 / f0) ** v; sp = np.fft.rfft(rng.standard_normal(n_)); fr = np.fft.rfftfreq(n_, 1 / SR)
        sp *= np.exp(-0.5 * (np.log(np.maximum(fr, 1) / f) / 0.42) ** 2); x = np.fft.irfft(sp, n_); par += x / (np.abs(x).max() + 1e-9) * np.exp(-0.5 * ((u - v) / 0.2) ** 2)
    zr = np.where(u < tepe, (u / tepe) ** 2.2, ((1 - u) / (1 - tepe)) ** 1.8); x = par * zr
    return x / (np.abs(x).max() + 1e-9)


def derin():                                          # içe işleyen derin vuruş
    tt = np.arange(int(1.9 * SR)) / SR; f = 34 + 40 * np.exp(-9 * tt); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.012) * np.exp(-2.3 * tt)
    x += 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-4 * tt) * np.minimum(1, tt / 0.012); return x / np.abs(x).max()


def yankili(x, sure=1.6, oran=0.5):                   # geniş mekân yankısı
    ir = rng.standard_normal(int(sure * SR)) * np.exp(-4.2 / sure * np.arange(int(sure * SR)) / SR); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(len(ir))])
    z = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(ir, 2 * len(y)))[:len(y)]; z = y + oran * z; return z / (np.abs(z).max() + 1e-9)


def kalpAt():
    x = np.zeros(int(0.7 * SR))
    for t_, g_ in ((0.0, 1.0), (0.24, 0.7)):
        tt = np.arange(int(0.3 * SR)) / SR; y = np.sin(2 * np.pi * (58 - 60 * tt) * tt) * np.minimum(1, tt / 0.008) * np.exp(-15 * tt); s_ = int(t_ * SR); x[s_:s_ + len(y)] += g_ * y
    return x / np.abs(x).max()


def billur(notalar=(1046, 1568, 2093)):               # ışık, müjde: cam gibi çınlama
    tt = np.arange(int(2.0 * SR)) / SR; x = sum(np.sin(2 * np.pi * f_ * (tt - 0.07 * i)) * np.where(tt > 0.07 * i, np.exp(-3.4 * (tt - 0.07 * i)), 0) for i, f_ in enumerate(notalar)); return yankili(x * np.minimum(1, tt / 0.004), 1.4, 0.5)


def tikTak(n_=4, ara=0.5):
    x = np.zeros(int((n_ * ara + 0.2) * SR))
    for i in range(n_):
        y = gurultu(0.05, 120, 1800 if i % 2 else 2600, 7000) + 0.6 * ton(0.05, 1900 if i % 2 else 2500, bozulma=90, harmonik=(1,)); s_ = int(i * ara * SR); x[s_:s_ + len(y)] += y
    return x / np.abs(x).max()


def yukselis(sure=1.8):                               # gerilim: gittikçe dolan hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); x = nefesli(sure, 220, 2600, 0.93) * 0.7 + 0.5 * np.sin(2 * np.pi * np.cumsum(60 + 90 * u ** 2) / SR) * u ** 2.6 * np.clip((1 - u) / 0.05, 0, 1); return x / np.abs(x).max()


def sayfa():
    return nefesli(0.42, 1800, 5200, 0.35)


def kapiSes():
    return yankili(ton(0.4, lambda x: 120 - 50 * x, bozulma=13, harmonik=(1, 0.5, 0.3, 0.2)) + 0.25 * gurultu(0.4, 30, 300, 2400), 0.9, 0.4)


def titre():                                          # telefon titreşimi
    tt = np.arange(int(0.9 * SR)) / SR; return np.sign(np.sin(2 * np.pi * 152 * tt)) * 0.25 * ((tt % 0.45) < 0.27) + np.sin(2 * np.pi * 152 * tt) * 0.75 * ((tt % 0.45) < 0.27)


def damlaS():
    return yankili(ton(0.16, lambda x: 780 + 1500 * x / 0.16, bozulma=22, harmonik=(1, 0.15)), 1.1, 0.5)


def topla(x, sure):
    y = np.zeros(int(sure * SR)); y[:min(len(x), len(y))] = x[:len(y)]; return y


SESLER = {'vuus': (lambda: nefesli(0.85, 260, 1500), 0.050), 'in': (lambda: nefesli(1.1, 1500, 170, 0.45), 0.055), 'cik': (lambda: nefesli(1.1, 170, 1600, 0.6), 0.055), 'derin': (derin, 0.15), 'kalp': (kalpAt, 0.17), 'billur': (billur, 0.020), 'tik': (tikTak, 0.020),
          'yuksel': (yukselis, 0.055), 'sayfa': (sayfa, 0.030), 'kapi': (kapiSes, 0.075), 'titre': (titre, 0.022), 'damla': (damlaS, 0.028)}
for t0, ad, *g_ in SFX:
    if ad == 'ruzgar': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 90, 520, 0.030 * (g_[1] if len(g_) > 1 else 1), 0.21); continue
    if ad == 'ugultu': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 34, 110, 0.055 * (g_[1] if len(g_) > 1 else 1), 0.13); continue
    if ad == 'ates': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 60, 900, 0.030 * (g_[1] if len(g_) > 1 else 1), 1.3); continue
    f_, guc_ = SESLER[ad]; ekle(max(0, t0), f_(), guc_ * (g_[0] if g_ else 1))
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.4, 0, 1)
if SONMUZIK:
    tm = np.arange(len(mix)) / SR; fade = 1 - (1 - SONMUZIK[1]) * np.clip((tm - SONMUZIK[0]) / 0.25, 0, 1); fade *= np.clip((L / SR - 0.02 - tm) / 1.3, 0, 1)
mix *= fade.astype(np.float32)

mix = mix[:L]
tmp = KOK / "ses" / ".ham.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()

# ------------------------------------------------------------------ kapanış: sözler bittikten sonra sahnenin sesi (bilgisayarda üretilir; HAVA: 'su' | 'bahce' | 'gece')
ham = subprocess.run(["ffmpeg", "-v", "error", "-i", str(KOK / "ses" / "ses.wav"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
ana = np.frombuffer(ham, np.float32).reshape(-1, 2); son = np.zeros((int((SURE + KAPANIS) * SR), 2), np.float32); son[:min(len(ana), len(son))] = ana[:len(son)]
A0 = SURE - 0.1; nk = len(son) - int(A0 * SR); tk = np.arange(nk) / SR; doga = np.zeros((nk, 2))


def bant(n_, f0, f1, egim=1.0):
    sp = np.fft.rfft(rng.standard_normal(n_)); fr = np.fft.rfftfreq(n_, 1 / SR); sp *= np.where((fr > f0) & (fr < f1), 1 / np.maximum(fr, 50) ** egim, 0)
    x = np.fft.irfft(sp, n_); return x / np.sqrt((x ** 2).mean())


for k in (0, 1):
    doga[:, k] += (0.013 if HAVA == "bahce" else 0.011) * bant(nk, 120, 1500, 0.9) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * tk + 0.7 * k))                 # rüzgâr
    if HAVA == "su": doga[:, k] += 0.0045 * bant(nk, 500, 5000, 0.8) * (0.35 + 0.65 * np.sin(2 * np.pi * 0.33 * tk + 1.2 + 0.5 * k) ** 2)     # kıyıya vuran su
    if HAVA == "gece":                                                                                                                       # uzak cırcır böcekleri
        for f_, g_, h_ in [(4200, 0.0032, 2.3), (3850, 0.0024, 2.9), (4550, 0.0016, 1.9)]:
            doga[:, k] += g_ * np.sin(2 * np.pi * f_ * tk) * np.clip(np.sin(2 * np.pi * 17 * tk), 0, 1) * (np.sin(2 * np.pi * h_ * tk / 2 + f_ + 0.4 * k) > 0.1).astype(float)


def cikcik(notalar):                                 # kısa, yumuşak ötüş
    par = []
    for f0, f1, d, bos in notalar:
        tt = np.arange(int(d * SR)) / SR; u = tt / d; f = f0 + (f1 - f0) * u + 140 * np.sin(2 * np.pi * 26 * tt)
        par += [(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.12 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * u) ** 1.6, np.zeros(int(bos * SR))]
    return np.concatenate(par)


yanki = rng.standard_normal((int(0.9 * SR), 2)) * np.exp(-6.5 * np.arange(int(0.9 * SR)) / SR)[:, None]; yanki /= np.sqrt((yanki ** 2).sum(0))
KUS = [(0.75, 0.75, 0.020, [(3100, 3700, 0.09, 0.05), (3700, 3000, 0.12, 0.07), (3300, 3900, 0.10, 0)]), (1.65, 0.25, 0.013, [(2600, 3000, 0.14, 0.09), (2600, 3000, 0.14, 0)]),
       (2.55, 0.65, 0.017, [(3500, 4100, 0.07, 0.04), (3500, 4100, 0.07, 0.04), (3900, 3100, 0.16, 0)]), (3.55, 0.35, 0.014, [(2900, 3500, 0.10, 0.06), (3400, 2800, 0.15, 0)])]
if HAVA == "gece": KUS = []
# "TAKİP ET" levhası belirirken ve parmak dokunurken çok hafif, tatlı bir çıngırak
CAN = [(LEVHA - SURE, 0.018, (784, 1175)), (LEVHA - SURE + 1.33, 0.022, (1046, 1568)), (LEVHA - SURE + 1.93, 0.022, (1175, 1760))]
for t0, pan, g, no in KUS:
    x = cikcik(no)
    for k in (0, 1):
        y = np.concatenate([x, np.zeros(len(yanki))]); isl = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(yanki[:, k], 2 * len(y)))[:len(y)]; z = (y * 0.55 + isl * 0.8) * g * (pan if k else 1 - pan) * 1.6
        s0 = int(t0 * SR); e0 = min(nk, s0 + len(z)); doga[s0:e0, k] += z[:e0 - s0]
for t0, g, F in CAN:
    tt = np.arange(int(1.6 * SR)) / SR; x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-(3.2 + i) * tt) / (i + 1) for i, f in enumerate(F)) * np.minimum(1, tt / 0.006); s0 = int((t0 + 0.1) * SR); e0 = min(nk, s0 + len(x))
    for k in (0, 1): doga[s0:e0, k] += g * x[:e0 - s0]
doga *= (np.clip(tk / 0.9, 0, 1) * np.clip((tk[-1] - tk) / 0.7, 0, 1))[:, None]
son[-nk:] += (1.7 * doga).astype(np.float32); tmp.write_bytes(np.clip(son, -0.98, 0.98).astype(np.float32).tobytes())
for ad, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp), *kod, str(KOK / "ses" / ad)], check=True)
tmp.unlink()
print(f"{N} kare ağız + yüz verisi, {len(ALTYAZI)} altyazı, ses → {KOK / 'ses' / 'ses.wav'}")
print("göz kırpma kareleri:", [round(float(t), 2) for t, k, kp in zip(T[1:], kirp[1:], kirp[:-1]) if k and not kp])
