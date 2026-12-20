#!/usr/bin/env python3
"""ACI BİBER — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sahnedeki komedyenin anlattığı Adana anısı: çorbanın yanına üç biber gelir, bir tane daha isteyince garson 'Önce bunları ye' der; iki Adanalı inatlaşır, biberler level atlar, yüzündeki organlar kaçar; öbür garson 'Su versene!' der. Videodaki kişi çizilmez; anlatıcı genel bir çizgi film karakteridir. Anlatıcının ve garsonların ağızları yalnız kendi sözlerinde oynar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 80.5           # video 80.59 sn; son söz 78.3'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Çorba", 0.00, 0.30), ("geldi", 0.30, 0.50), ("hepiniz", 0.62, 0.86), ("bilirsiniz", 0.86, 1.26), ("Buradaki", 1.50, 1.76), ("herkes", 1.76, 1.96),
    ("duymuştur", 1.96, 2.52), ("Adana'da", 2.64, 3.08), ("yeşillik", 3.08, 3.80), ("bol", 3.80, 3.94), ("gelir", 3.94, 4.16), ("yani", 4.16, 4.38),
    ("yemeğin", 4.38, 4.70), ("yanında", 4.70, 5.06), ("Hatta", 5.38, 5.82), ("yemeği", 5.82, 6.08), ("bile", 6.08, 6.22), ("unuturlar", 6.22, 6.58),
    ("bazen", 6.58, 6.92), ("Çorbanın", 7.92, 8.36), ("yanına", 8.36, 8.54), ("sadece", 8.54, 8.70), ("3", 8.70, 8.92), ("tane", 8.92, 9.04),
    ("biber", 9.04, 9.28), ("koymuş", 9.28, 9.56), ("adam", 9.56, 9.98), ("Ben", 10.14, 10.38), ("de", 10.38, 10.44), ("bunu", 10.44, 10.56),
    ("yadırgadım", 10.56, 10.96), ("Abi", 11.20, 11.50), ("dedim", 11.50, 11.68), ("ben", 11.68, 11.86), ("bu", 11.86, 12.00), ("biberleri", 12.00, 12.40),
    ("severim", 12.40, 12.82), ("dedim", 12.82, 12.96), ("Bana", 13.02, 13.20), ("biraz", 13.20, 13.42), ("daha", 13.42, 13.56), ("getirir", 13.56, 13.88),
    ("misin", 13.88, 13.96), ("Garson", 14.26, 14.70), ("sen", 14.70, 14.86), ("önce", 14.86, 15.02), ("bunları", 15.02, 15.24), ("ye", 15.24, 15.48),
    ("getiririm", 15.48, 15.86), ("dedi", 15.86, 16.02), ("Dedim", 16.52, 16.96), ("abi", 16.96, 17.06), ("ben", 17.06, 17.18), ("yerim", 17.18, 17.46),
    ("sen", 17.46, 17.54), ("getir", 17.54, 17.84), ("Hayır", 17.92, 18.04), ("önce", 18.04, 18.20), ("bunları", 18.20, 18.40), ("ye", 18.40, 18.64),
    ("dedi", 18.64, 18.78), ("İyi", 19.24, 19.68), ("dedim", 19.68, 19.86), ("iyiyim", 19.86, 20.12), ("de", 20.12, 20.24), ("getir", 20.24, 20.46),
    ("Yani", 21.30, 21.74), ("iki", 21.74, 21.90), ("Adanalı", 21.90, 22.32), ("deli", 22.32, 22.88), ("gibi", 22.88, 22.94), ("yükseliyor", 22.94, 23.36),
    ("birbirine", 23.36, 23.74), ("Başımda", 26.86, 27.30), ("duruyor", 27.30, 27.52), ("Hemen", 28.64, 29.14), ("ağzıma", 29.14, 29.52), ("attım", 29.52, 29.88),
    ("Bu", 29.96, 30.34), ("acı", 30.34, 31.20), ("değil", 31.20, 31.36), ("Bu", 31.56, 31.72), ("başka", 31.72, 32.06), ("bir", 32.06, 32.24),
    ("aşama", 32.24, 32.60), ("Bu", 32.92, 33.42), ("level", 33.42, 33.68), ("atlamış", 33.68, 34.16), ("yani", 34.16, 34.36), ("Gözümden", 35.26, 35.76),
    ("yaş", 35.76, 35.92), ("fışkırdı", 35.92, 36.34), ("Adama", 36.58, 37.08), ("da", 37.08, 37.24), ("artistlik", 37.24, 38.08), ("yaptık", 38.08, 38.42),
    ("İkinciyi", 39.98, 40.48), ("attım", 40.48, 40.90), ("Burnum", 41.00, 41.50), ("kıpkırmızı", 41.50, 41.94), ("oldu", 41.94, 42.14), ("Kulaklarım", 42.24, 42.62),
    ("bir", 42.62, 42.74), ("tarafa", 42.74, 43.00), ("gitti", 43.00, 43.18), ("Yani", 44.44, 44.94), ("ben", 44.94, 45.44), ("artık", 45.44, 45.70),
    ("ben", 45.70, 45.82), ("değilim", 45.82, 46.16), ("yani", 46.16, 46.26), ("Yüzümdeki", 46.30, 46.68), ("bütün", 46.68, 46.92), ("organlar", 46.92, 47.30),
    ("bağımsızlığını", 47.30, 47.86), ("ilan", 47.86, 48.08), ("etti", 48.08, 48.24), ("Eski", 48.68, 49.18), ("Yugoslavya'ya", 49.18, 49.78), ("döndüm", 49.78, 50.08),
    ("yani", 50.08, 50.28), ("Ya", 50.48, 50.76), ("da", 50.76, 50.84), ("Afganistan", 50.84, 51.26), ("diyebilirsiniz", 51.26, 51.62), ("Kaçan", 51.70, 51.92),
    ("kaçana", 51.92, 52.26), ("yani", 52.26, 52.42), ("yüzümden", 52.42, 52.82), ("Abi", 53.48, 53.98), ("dedim", 53.98, 54.16), ("ben", 54.16, 54.36),
    ("tıkandım", 54.36, 54.98), ("getirme", 54.98, 55.32), ("Yok", 55.34, 55.42), ("getireceğim", 55.42, 55.74), ("Ye", 55.80, 55.80), ("dedi", 55.80, 55.94),
    ("Bunu", 56.06, 56.22), ("da", 56.22, 56.36), ("ye", 56.36, 56.44), ("dedi", 56.44, 56.58), ("Ben", 59.24, 59.64), ("öksürmeye", 59.64, 60.04),
    ("başladım", 60.04, 60.48), ("Ye", 60.52, 60.58), ("dedi", 60.58, 60.74), ("Ondan", 60.94, 61.34), ("sonra", 61.34, 61.42), ("öbür", 61.42, 61.60),
    ("garson", 61.60, 61.78), ("ne", 61.78, 61.88), ("yapıyorsun", 61.88, 62.12), ("dedi", 62.12, 62.30), ("Adam", 62.32, 62.54), ("boğuluyor", 62.54, 62.98),
    ("Su", 63.00, 63.10), ("versene", 63.10, 63.40), ("dedi", 63.40, 63.58), ("ya", 63.58, 63.76), ("Hemen", 64.70, 65.10), ("o", 65.10, 65.20),
    ("garsonu", 65.20, 65.52), ("itti", 65.52, 65.72), ("O", 65.82, 66.18), ("da", 66.18, 66.28), ("dedi", 66.28, 66.46), ("ki", 66.46, 66.62),
    ("ya", 66.62, 66.78), ("dedi", 66.78, 67.02), ("sanki", 67.02, 67.46), ("biz", 67.46, 67.58), ("yeşillikten", 67.58, 68.10), ("yokmuş", 68.10, 68.32),
    ("yok", 68.32, 68.50), ("gibi", 68.50, 68.70), ("bize", 68.70, 68.96), ("trip", 68.96, 69.42), ("atıyor", 69.42, 69.72), ("dedi", 69.72, 69.98),
    ("Ya", 71.32, 71.72), ("kardeşim", 71.72, 72.06), ("bir", 72.06, 72.30), ("şeyde", 72.30, 72.48), ("kavgaya", 72.48, 72.80), ("çekmeyin", 72.80, 73.24),
    ("ya", 73.24, 73.36), ("Abi", 73.68, 74.08), ("ben", 74.08, 74.22), ("de", 74.22, 74.34), ("Adanalı'yım", 74.34, 74.78), ("dedim", 74.78, 74.88),
    ("de", 74.88, 75.02), ("öyle", 75.02, 75.10), ("kurtardım", 75.10, 75.56), ("yani", 75.56, 75.68), ("Yoksa", 75.74, 76.04), ("öbür", 76.04, 76.32),
    ("garson", 76.32, 76.54), ("gelmese", 76.54, 76.90), ("adam", 76.90, 77.06), ("beni", 77.06, 77.26), ("acı", 77.26, 77.54), ("biberle", 77.54, 77.80),
    ("öldürüyordu", 77.80, 78.30),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.4, "[Çorba geldi.] Hepiniz bilirsiniz."),
    (1.5, 5.1, "Adana'da [yeşillik bol gelir] yemeğin yanında."),
    (5.3, 6.9, "Hatta [yemeği bile] unuturlar bazen."),
    (7.85, 9.95, "Çorbanın yanına sadece [3 tane biber] koymuş adam."),
    (10.1, 11.0, "Ben de bunu [yadırgadım.]"),
    (11.15, 12.95, "\"Abi\" dedim, \"ben bu biberleri [severim.\"]"),
    (13.0, 14.0, "\"Bana biraz daha [getirir misin?\"]"),
    (14.2, 16.1, "Garson: \"Sen önce [bunları ye,] getiririm\" dedi."),
    (16.5, 17.8, "Dedim: \"Abi ben yerim, [sen getir.\"]"),
    (17.85, 18.85, "\"Hayır, önce [bunları ye\"] dedi."),
    (19.2, 20.6, "\"İyi\" dedim, \"iyiyim de [getir.\"]"),
    (21.25, 23.9, "Yani iki Adanalı [deli gibi yükseliyor] birbirine."),
    (26.8, 27.6, "[Başımda] duruyor."),
    (28.6, 29.9, "Hemen [ağzıma attım.]"),
    (29.95, 32.7, "Bu acı değil. Bu [başka bir aşama.]"),
    (32.9, 34.4, "Bu [level atlamış] yani."),
    (35.2, 36.4, "Gözümden [yaş fışkırdı.]"),
    (36.55, 38.5, "Adama da [artistlik] yaptık."),
    (39.95, 40.95, "[İkinciyi] attım."),
    (41.0, 42.2, "Burnum [kıpkırmızı] oldu."),
    (42.22, 43.3, "Kulaklarım [bir tarafa gitti.]"),
    (44.4, 46.28, "Yani ben artık [ben değilim] yani."),
    (46.3, 48.3, "Yüzümdeki bütün organlar [bağımsızlığını ilan etti.]"),
    (48.65, 50.4, "[Eski Yugoslavya'ya] döndüm yani."),
    (50.45, 51.65, "Ya da [Afganistan] diyebilirsiniz."),
    (51.7, 52.9, "[Kaçan kaçana] yani yüzümden."),
    (53.45, 55.3, "\"Abi\" dedim, \"ben [tıkandım, getirme.\"]"),
    (55.32, 56.6, "\"Yok, getireceğim. Ye. [Bunu da ye\"] dedi."),
    (59.2, 60.45, "Ben [öksürmeye] başladım."),
    (60.5, 60.9, "\"[Ye\"] dedi."),
    (60.92, 62.25, "Ondan sonra öbür garson: \"[Ne yapıyorsun?\"] dedi."),
    (62.3, 63.7, "\"Adam boğuluyor, [su versene!\"] dedi ya."),
    (64.65, 65.75, "Hemen [o garsonu itti.]"),
    (65.8, 67.0, "O da dedi ki:"),
    (67.0, 69.9, "\"Sanki biz [yeşillikten yokmuşuz] gibi bize trip atıyor!\""),
    (71.3, 73.4, "\"Ya kardeşim, bir şeyde [kavgaya çekmeyin] ya.\""),
    (73.65, 75.7, "\"Abi, ben de [Adanalı'yım\"] dedim de öyle kurtardım."),
    (75.72, 78.4, "Yoksa öbür garson gelmese, adam beni [acı biberle öldürüyordu.]"),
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


GECISLER = [5.3, 7.8, 11.1, 14.2, 16.4, 21.0, 26.8, 29.9, 35.2, 39.9, 44.4, 53.4, 59.2, 64.6, 71.3]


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
for t0 in (0.15, 8.75, 8.95, 9.1, 30.1, 47.4):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.5, 0, 1)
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
