#!/usr/bin/env python3
"""ŞEMSİYE — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Yağmurda arkadaşına şemsiyesini veren adam, sonraki her karşılaşmada bu iyiliği başa kakar. Bir gün havuzun kenarından geçerken arkadaşı kendini havuza atar: "En fazla bu kadar ıslanırdım, tamam mı?" Ders: insandan isteme, verse minnet, vermese zillet; Allah'tan iste, verse nimet, vermese hikmet.
Tek erkek anlatıcı: şemsiyeyi veren ve arkadaşı yalnız kendi sözlerinde konuşur; anlatım dış sestir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 53.2           # video 53.23 sn; son söz 52.76'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Adamın", 0.00, 0.42), ("birisi", 0.42, 0.82), ("yağmurda", 0.82, 1.66), ("bir", 1.66, 2.06), ("arkadaşına", 2.06, 2.62), ("acıyıp", 2.62, 3.02),
    ("ıslanmasın", 3.02, 3.64), ("diye", 3.64, 3.80), ("şemsiyesini", 3.80, 4.54), ("vermiş", 4.54, 4.84), ("de", 4.84, 5.00), ("o", 5.00, 5.36),
    ("da", 5.36, 5.54), ("şemsiyeyle", 5.54, 6.20), ("evine", 6.20, 6.44), ("gitmiş", 6.44, 6.86), ("eh", 6.96, 7.10), ("bir", 7.10, 7.40),
    ("ölçüde", 7.40, 7.76), ("kurtuluyorsunuz", 7.76, 8.54), ("tabii", 8.54, 8.70), ("şemsiyeyi", 8.70, 9.16), ("tutunca", 9.16, 9.50), ("yağmurdan", 9.50, 10.04),
    ("Aradan", 10.16, 10.48), ("zaman", 10.48, 10.74), ("geçmiş", 10.74, 11.28), ("kendisine", 11.42, 11.94), ("şemsiyeyi", 11.94, 12.48), ("veren", 12.48, 12.76),
    ("adamla", 12.76, 13.18), ("karşılaşınca", 13.18, 14.48), ("o", 14.48, 15.06), ("gün", 15.06, 15.26), ("şemsiye", 15.26, 15.76), ("çok", 15.76, 15.98),
    ("işine", 15.98, 16.40), ("yaradı", 16.40, 16.74), ("değil", 16.74, 16.94), ("mi", 16.94, 17.14), ("Evet", 17.32, 17.84), ("demiş", 17.84, 18.10),
    ("Allah", 18.22, 18.36), ("razı", 18.36, 18.68), ("olsun", 18.68, 18.82), ("teşekkür", 18.88, 19.14), ("ederiz", 19.14, 19.66), ("Sonra", 19.66, 19.80),
    ("bir", 19.80, 19.96), ("daha", 19.96, 20.12), ("hatırlatmış", 20.12, 20.68), ("nasıl", 20.74, 20.86), ("ıslanırdın", 20.86, 21.50), ("ama", 21.50, 21.62),
    ("filan", 21.62, 22.02), ("Evet", 22.08, 22.40), ("evet", 22.40, 22.60), ("o", 22.68, 22.76), ("gün", 22.76, 22.90), ("şemsiyeyi", 22.90, 23.36),
    ("sana", 23.36, 23.52), ("verdiğim", 23.52, 23.98), ("iyi", 23.98, 24.08), ("oldu", 24.08, 24.38), ("az", 24.56, 24.84), ("ıslandın", 24.84, 25.40),
    ("sana", 25.40, 25.54), ("faydası", 25.54, 25.96), ("oldu", 25.96, 26.20), ("filan", 26.20, 26.62), ("Başak", 26.62, 27.12), ("akıyor", 27.12, 27.46),
    ("bir", 27.66, 27.82), ("iki", 27.94, 28.16), ("üç", 28.20, 28.40), ("beş", 28.50, 28.68), ("artık", 28.68, 29.06), ("bir", 29.06, 29.32),
    ("yere", 29.32, 29.48), ("gelmiş", 29.48, 29.78), ("Havuzun", 30.00, 30.66), ("kenarından", 30.66, 31.10), ("geçiyorlar", 31.10, 31.86), ("atmış", 32.02, 32.52),
    ("kendini", 32.52, 32.94), ("havuza", 32.94, 33.30), ("çıkmış", 33.42, 34.14), ("ve", 34.14, 34.30), ("demiş", 34.30, 34.58), ("ki", 34.58, 34.80),
    ("en", 34.80, 35.00), ("fazla", 35.00, 35.50), ("bu", 35.50, 35.70), ("kadar", 35.70, 35.96), ("ıslanırdım", 35.96, 36.60), ("tamam", 36.60, 36.80),
    ("mı", 36.80, 36.98), ("Bir", 37.12, 37.58), ("şemsiye", 37.58, 38.02), ("verdim", 38.02, 38.40), ("başıma", 38.40, 38.66), ("kalkıp", 38.66, 38.94),
    ("durma", 38.94, 39.18), ("şimdi", 39.18, 39.38), ("yani", 39.38, 39.64), ("İnsanlar", 39.96, 40.60), ("böyle", 40.60, 41.26), ("davranıyorlar", 41.26, 41.86),
    ("çoklukla", 41.86, 42.62), ("O", 42.72, 43.04), ("yüzden", 43.04, 43.30), ("diyor", 43.30, 43.94), ("ki", 43.94, 44.24), ("insandan", 44.32, 45.26),
    ("isteme", 45.26, 45.86), ("verse", 45.96, 46.36), ("minnet", 46.36, 47.00), ("vermese", 47.02, 47.54), ("zillet", 47.54, 48.08), ("Allah'tan", 48.94, 49.58),
    ("iste", 49.58, 49.82), ("verse", 50.00, 51.08), ("nimet", 51.08, 51.66), ("vermese", 51.72, 52.32), ("hikmet", 52.32, 52.76),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 2.62, "Adamın birisi [yağmurda] bir arkadaşına"),
    (2.62, 5.0, "acıyıp, ıslanmasın diye [şemsiyesini vermiş.]"),
    (5.0, 6.86, "O da [şemsiyeyle] evine gitmiş."),
    (6.96, 10.04, "Bir ölçüde kurtuluyorsunuz tabii, [şemsiyeyi tutunca.]"),
    (10.16, 11.28, "[Aradan zaman geçmiş.]"),
    (11.42, 14.48, "Kendisine şemsiyeyi veren adamla [karşılaşınca:]"),
    (14.48, 17.14, "\"O gün şemsiye [çok işine yaradı,] değil mi?\""),
    (17.32, 19.66, "\"Evet,\" demiş, \"[Allah razı olsun,] teşekkür ederiz.\""),
    (19.66, 22.02, "Sonra bir daha hatırlatmış: \"[Nasıl ıslanırdın] ama…\""),
    (22.08, 24.38, "\"Evet evet, o gün şemsiyeyi [sana verdiğim iyi oldu.]"),
    (24.56, 26.62, "[Az ıslandın,] sana faydası oldu…\""),
    (26.62, 27.46, "[Başa kakıyor:]"),
    (27.66, 29.78, "bir, iki, üç, beş… [Artık bir yere gelmiş.]"),
    (30.0, 31.86, "[Havuzun kenarından] geçiyorlar."),
    (32.02, 34.8, "Atmış kendini [havuza,] çıkmış ve demiş ki:"),
    (34.8, 36.98, "\"En fazla [bu kadar ıslanırdım,] tamam mı?"),
    (37.12, 39.64, "Bir şemsiye verdin, [başıma kakıp durma] şimdi!\""),
    (39.96, 42.62, "İnsanlar böyle davranıyorlar [çoklukla.]"),
    (42.72, 44.24, "O yüzden diyor ki:"),
    (44.32, 48.08, "[İnsandan isteme.] Verse minnet, vermese zillet."),
    (48.94, 52.76, "[Allah'tan iste.] Verse nimet, vermese hikmet."),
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


GECISLER = [5.0, 10.1, 14.45, 17.25, 19.66, 26.6, 30.0, 34.75, 39.85, 42.68, 48.5]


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
for t0 in (0.15, 10.4, 27.7, 27.98, 28.22, 28.52, 32.9, 44.4, 49.0):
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
