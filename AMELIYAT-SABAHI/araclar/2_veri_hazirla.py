#!/usr/bin/env python3
"""AMELİYAT SABAHI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatıcı lise 2'deyken hastanede ameliyat sabahını anlatır: saat 5'te kirli sakallı bir hasta bakıcı onu karanlık, cam raflı bir odaya götürür, 'Soyun, yüzükoyun uzan' der. Genç 'Hasbinallah' diye dua ederken bakıcı dolaptan dev bir biberon çıkarır: lavman! Ardından WC kapısı sallanır, genç rahatlamış çıkar: 'ZAVAFLAK!' Tek erkek anlatıcı; gencin ve bakıcının ağzı yalnız kendi sözlerinde oynar, annenin sözü balonda. Çıplaklık yok; olay yalnız ima edilir. Küfür bıplanır.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 83.1           # video 83.15 sn; son söz 82.94'te biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Ulan", 0.00, 0.24), ("yatıyoz", 0.24, 0.72), ("gece", 0.72, 0.96), ("5te", 0.96, 1.68), ("uyandırdılar", 1.68, 2.36), ("bizi", 2.36, 2.60),
    ("9da", 2.60, 3.22), ("10da", 3.22, 3.52), ("", 3.52, 3.62), ("ameliyatım", 3.62, 3.96), ("var", 3.96, 4.10), ("bir", 4.10, 4.36),
    ("tane", 4.36, 4.64), ("hasta", 4.64, 4.98), ("bakıcı", 4.98, 5.38), ("kirli", 5.38, 5.74), ("sakallı", 5.74, 6.32), ("garip", 6.32, 6.86),
    ("bir", 6.86, 7.00), ("tip", 7.00, 7.16), ("hasta", 7.16, 8.54), ("bizle", 8.54, 9.24), ("gelecek", 9.24, 9.56), ("dedi", 9.56, 9.90),
    ("annem", 9.90, 10.52), ("yanımda", 10.52, 10.90), ("kalıyordu", 10.90, 11.34), ("işte", 11.34, 11.54), ("tamam", 11.54, 12.08), ("dediler", 12.08, 12.52),
    ("götürün", 12.52, 13.16), ("abi", 13.16, 13.50), ("beni", 13.50, 13.84), ("karanlık", 13.84, 14.64), ("bir", 14.64, 14.80), ("odaya", 14.80, 15.22),
    ("soktu", 15.22, 15.60), ("lavuk", 15.60, 15.98), ("cam", 15.98, 16.50), ("raflar", 16.50, 17.06), ("var", 17.06, 17.34), ("bilmem", 17.34, 17.76),
    ("neler", 17.76, 18.10), ("var", 18.10, 18.36), ("bana", 18.36, 18.78), ("dedi", 18.78, 19.02), ("ki", 19.02, 19.28), ("soyun", 19.28, 20.02),
    ("sabahın", 20.02, 20.90), ("5inde", 20.90, 21.34), ("ne", 21.34, 21.58), ("olabilir", 21.58, 21.98), ("***", 21.98, 22.50), ("***", 22.50, 22.84),
    ("bu", 22.84, 22.98), ("karanlık", 22.98, 23.54), ("suratlı", 23.54, 24.04), ("adam", 24.04, 24.24), ("beni", 24.24, 24.64), ("sabahın", 24.64, 25.22),
    ("5inde", 25.22, 25.64), ("niye", 25.64, 25.88), ("soyuyor", 25.88, 26.44), ("abi", 26.44, 26.80), ("lise", 26.80, 27.36), ("2deyim", 27.36, 27.94),
    ("daha", 27.94, 28.16), ("ya", 28.16, 28.42), ("niye", 28.42, 28.62), ("soyuyorsun", 28.62, 29.18), ("beni", 29.18, 29.50), ("abi", 29.50, 29.84),
    ("pardon", 29.84, 30.66), ("dedim", 30.66, 31.02), ("soyun", 31.02, 31.80), ("dedi", 31.80, 32.10), ("şuraya", 32.10, 33.06), ("uzan", 33.06, 33.38),
    ("hasbinallah", 33.38, 34.70), ("diyorum", 34.70, 35.16), ("hasbinallah", 35.16, 36.06), ("diyorum", 36.06, 36.62), ("soyunmalı", 36.62, 37.62), ("uzanmalı", 37.62, 38.36),
    ("bir", 38.36, 38.48), ("şeyler", 38.48, 38.76), ("var", 38.76, 39.08), ("soyun", 39.08, 39.72), ("dedi", 39.72, 39.90), ("yüzü", 39.90, 40.90),
    ("koyun", 40.90, 41.20), ("uzan", 41.20, 41.42), ("dedi", 41.42, 41.60), ("şuraya", 41.60, 41.92), ("yüzü", 41.92, 42.26), ("koyun", 42.26, 42.70),
    ("bir", 42.70, 42.84), ("de", 42.84, 42.96), ("uzan", 42.96, 43.28), ("diyor", 43.28, 43.56), ("abi", 43.56, 44.66), ("uzandım", 44.66, 45.34),
    ("abi", 45.34, 45.88), ("dedim", 45.88, 46.14), ("artık", 46.14, 46.38), ("ne", 46.38, 46.56), ("olacaksa", 46.56, 47.00), ("olsun", 47.00, 47.16),
    ("o", 47.16, 47.54), ("camlı", 47.54, 48.20), ("dolaptan", 48.20, 48.82), ("bir", 48.82, 49.30), ("tane", 49.30, 49.60), ("büyük", 49.60, 50.48),
    ("bir", 50.48, 50.84), ("hani", 50.84, 51.04), ("devasa", 51.04, 51.72), ("bebek", 51.72, 52.30), ("biberonu", 52.30, 52.96), ("gibi", 52.96, 53.14),
    ("bir", 53.14, 53.34), ("şey", 53.34, 53.50), ("çıkardı", 53.50, 54.00), ("abi", 54.00, 54.40), ("o", 54.40, 54.70), ("biberonu", 54.70, 55.38),
    ("bana", 55.38, 55.84), ("DAN!", 55.84, 56.66), ("diye", 56.66, 56.88), ("bir", 56.88, 57.02), ("saplarsın", 57.02, 57.86), ("sen", 57.86, 58.10),
    ("o", 58.10, 58.50), ("sabunlu", 58.50, 59.08), ("suymuş", 59.08, 59.40), ("birazdan", 59.50, 60.38), ("dedi", 60.38, 60.64), ("tuvalete", 60.64, 61.22),
    ("gireceksin", 61.22, 61.70), ("abi", 61.70, 62.12), ("bana", 62.12, 62.46), ("lavman", 62.46, 62.90), ("yapmışlar", 62.90, 63.64), ("ne", 63.64, 64.02),
    ("varsa", 64.02, 64.38), ("s*çtım", 64.38, 64.96), ("ama", 64.96, 65.24), ("nasıl", 65.24, 65.54), ("s*çıyorum", 65.54, 66.18), ("biliyor", 66.18, 66.44),
    ("musun", 66.44, 66.64), ("yani", 66.64, 66.94), ("böyle", 66.94, 67.32), ("yüzümü", 67.32, 68.00), ("parmaklarımla", 68.00, 69.18), ("yola", 69.18, 69.62),
    ("yola", 69.62, 69.82), ("s*çıyorum", 69.82, 70.28), ("böyle", 70.28, 70.56), ("bir", 70.56, 70.78), ("s*çma", 70.78, 71.20), ("olur mu?", 71.20, 71.48),
    ("yani", 71.48, 71.66), ("s*çmak", 71.66, 72.54), ("nedir", 72.54, 72.88), ("mesela", 72.88, 73.08), ("oturursun", 73.08, 73.88), ("böyle", 73.88, 74.08),
    ("s*çarsın", 74.08, 74.92), ("değil", 74.92, 75.00), ("mi", 75.00, 75.12), ("o", 75.12, 75.38), ("değil", 75.38, 75.72), ("ZAVAFLAK!", 75.72, 76.64),
    ("diye", 76.64, 76.96), ("iniyor", 76.96, 77.36), ("böyle", 77.36, 77.58), ("inanılmaz", 77.58, 78.58), ("s*çıyorsun", 78.58, 79.10), ("yani", 79.10, 79.64),
    ("bambaşka", 79.64, 80.64), ("s*çıyorsun", 80.64, 81.08), ("o", 81.08, 81.42), ("güne", 81.42, 81.68), ("kadar", 81.68, 81.96), ("hiç", 81.96, 82.16),
    ("s*çmamışsın", 82.16, 82.94),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.5, "Ulan yatıyoz gece. [5'te uyandırdılar] bizi."),
    (2.6, 4.05, "9'da 10'da [ameliyatım] var."),
    (4.1, 7.1, "Bir tane [hasta bakıcı.] Kirli sakallı, garip bir tip."),
    (7.16, 9.85, "\"Hasta [bizle gelecek]\" dedi."),
    (9.9, 11.5, "[Annem] yanımda kalıyordu işte."),
    (11.54, 13.1, "\"Tamam\" dediler, \"[götürün.]\""),
    (13.16, 15.95, "Abi beni [karanlık bir odaya] soktu lavuk."),
    (15.98, 18.3, "[Cam raflar] var, bilmem neler var."),
    (18.36, 19.95, "Bana dedi ki \"[Soyun.]\""),
    (20.02, 22.84, "Sabahın 5'inde [ne olabilir] ***?"),
    (22.84, 26.4, "Bu karanlık suratlı adam beni [sabahın 5'inde] niye soyuyor?"),
    (26.44, 29.45, "Abi [lise 2'deyim] daha ya. Niye soyuyorsun beni?"),
    (29.5, 30.95, "\"Abi, [pardon?]\" dedim."),
    (31.02, 33.35, "\"Soyun\" dedi, \"[şuraya uzan.]\""),
    (33.38, 36.5, "\"[Hasbinallah]\" diyorum, \"hasbinallah\" diyorum."),
    (36.62, 39.0, "[Soyunmalı uzanmalı] bir şeyler var."),
    (39.08, 41.9, "\"Soyun\" dedi, \"[yüzükoyun uzan]\" dedi şuraya."),
    (41.92, 44.0, "Yüzükoyun bir de, \"[Uzan]\" diyor."),
    (44.0, 47.1, "Abi [uzandım.] \"Abi\" dedim, \"artık ne olacaksa olsun.\""),
    (47.16, 50.4, "O [camlı dolaptan] bir tane büyük bir-"),
    (50.48, 53.95, "Hani [devasa bebek biberonu] gibi bir şey çıkardı."),
    (54.0, 58.05, "Abi o biberonu bana \"[DAN!]\" diye bir saplarsın sen."),
    (58.1, 59.45, "O [sabunlu suymuş.]"),
    (59.5, 61.65, "\"Birazdan\" dedi, \"[tuvalete gireceksin.]\""),
    (61.7, 63.55, "Abi bana [lavman] yapmışlar."),
    (63.64, 64.9, "Ne varsa [s*çtım.]"),
    (64.96, 66.6, "Ama [nasıl] s*çıyorum biliyor musun?"),
    (66.64, 70.25, "Yani böyle [yüzümü parmaklarımla] yola yola s*çıyorum."),
    (70.28, 71.6, "Böyle bir [s*çma] olur mu?"),
    (71.66, 73.0, "Yani \"s*çmak\" [nedir] mesela?"),
    (73.08, 75.1, "[Oturursun] böyle s*çarsın, değil mi?"),
    (75.12, 77.5, "O değil. \"[ZAVAFLAK!]\" diye iniyor böyle."),
    (77.58, 79.05, "[İnanılmaz] s*çıyorsun."),
    (79.1, 81.0, "Yani [bambaşka] s*çıyorsun."),
    (81.08, 83.0, "O güne kadar [hiç] s*çmamışsın."),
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
BIPLER = [(21.98, 22.84)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [4.1, 9.85, 13.16, 18.36, 26.6, 29.4, 36.55, 44.4, 47.16, 54.0, 59.45, 63.6, 71.6, 77.4]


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
for t0 in (0.15, 1.2, 5.5, 19.3, 41.0, 51.3, 55.8, 62.0, 75.8, 79.8):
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
