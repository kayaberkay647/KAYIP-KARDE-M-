#!/usr/bin/env python3
"""MERHAMET — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir hocanın anlattığı evlat acısı ve müjde, eski zaman havasında sakin bir çizgi film olarak: iki yaşındaki oğlunu kendi eliyle yıkayıp uğurlayan bir baba; rahmet gözyaşı ile isyan gözyaşının farkı; mahşerde susayan anne babalarına havzdan su taşıyan yavrular. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 96.8           # videonun tamamı; son söz 96.56'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("İki", 0.00, 0.16), ("yaşında", 0.16, 0.50), ("bir", 0.50, 0.72), ("oğlum", 0.72, 0.94), ("vefat", 0.94, 1.30), ("etti", 1.30, 1.58),
    ("daha", 1.80, 2.28), ("mesela", 2.28, 2.70), ("benim", 2.70, 3.12), ("de", 3.12, 3.32), ("ikinci", 3.32, 4.10), ("çocuğumdu", 4.10, 4.80),
    ("iki", 4.90, 5.18), ("yaşındaydı", 5.18, 5.96), ("Tabii", 6.08, 6.58), ("herkes", 6.58, 6.92), ("kaçar", 6.92, 7.36), ("ama", 7.36, 7.52),
    ("ben", 7.52, 7.78), ("aldım", 7.78, 8.16), ("koydum", 8.16, 8.54), ("güzelce", 8.56, 9.02), ("yıkadım", 9.02, 9.40), ("seve", 9.54, 9.82),
    ("seve", 9.82, 10.20), ("öptüm", 10.28, 11.10), ("kokladım", 11.10, 11.52), ("kefenledim", 11.66, 12.32), ("götürdüm", 12.32, 12.86), ("namazını", 12.86, 13.30),
    ("kıldım", 13.30, 13.74), ("Hem", 13.82, 14.16), ("de", 14.16, 14.26), ("huzuru", 14.26, 14.64), ("buldum", 14.64, 15.00), ("Hz", 15.14, 15.50),
    ("İbrahim", 15.68, 16.36), ("Peygamberimizin", 16.50, 17.32), ("oğlu", 17.32, 17.48), ("vefat", 17.48, 17.82), ("ederken", 17.82, 18.34), ("Hz", 18.46, 18.86),
    ("Peygamberin", 18.96, 19.66), ("gözünden", 19.66, 20.10), ("yaşlar", 20.10, 20.66), ("akmaya", 20.66, 20.98), ("başlıyor", 20.98, 21.52), ("sahabei", 21.78, 22.56),
    ("kiram", 22.56, 22.84), ("şaşırıyor", 22.84, 23.42), ("Ya", 23.66, 23.78), ("Resulallahtır", 23.78, 24.74), ("siz", 24.88, 25.28), ("de", 25.28, 25.46),
    ("mi", 25.46, 25.60), ("ağlıyorsunuz", 25.60, 26.40), ("Efendimiz", 26.44, 26.92), ("diyor", 26.92, 27.30), ("ağlamak", 27.44, 28.08), ("iki", 28.08, 28.24),
    ("kısımdır", 28.24, 28.74), ("Bir", 28.74, 28.86), ("rahmetin", 28.86, 29.46), ("gereği", 29.46, 29.96), ("gözyaşı", 29.96, 30.82), ("dökersin", 30.82, 31.50),
    ("bir", 31.50, 31.90), ("de", 31.90, 32.08), ("isyan", 32.08, 32.62), ("ederek", 32.62, 33.04), ("ağlarsın", 33.04, 33.80), ("İsyan", 33.82, 34.28),
    ("ederek", 34.28, 34.62), ("ağlamayın", 34.62, 35.44), ("rahmetin", 35.44, 36.06), ("gereği", 36.06, 36.50), ("gözyaşı", 36.50, 37.18), ("tökebilirsin", 37.18, 37.86),
    ("Onun", 38.08, 38.34), ("için", 38.34, 38.62), ("biz", 38.62, 38.84), ("de", 38.84, 38.96), ("tabii", 38.96, 39.22), ("iki", 39.22, 39.80),
    ("damla", 39.80, 40.18), ("gözümüze", 40.18, 40.72), ("yaş", 40.72, 40.88), ("gelmiştir", 40.88, 41.44), ("ama", 41.44, 41.60), ("bir", 41.60, 42.24),
    ("de", 42.24, 42.44), ("şu", 42.44, 42.64), ("var", 42.64, 42.88), ("Allah", 43.02, 43.44), ("Resulü", 43.44, 43.86), ("bir", 43.86, 44.00),
    ("müjde", 44.00, 44.28), ("vermiş", 44.28, 44.68), ("ahirette", 44.88, 45.74), ("mahkemei", 45.74, 46.94), ("kübrada", 46.94, 47.44), ("mahşerde", 47.46, 48.08),
    ("Rabbim", 48.08, 48.94), ("bizi", 48.94, 49.10), ("huzuruna", 49.10, 49.60), ("alırken", 49.60, 50.26), ("mahşer", 50.26, 51.06), ("meydanı", 51.06, 51.54),
    ("insanlar", 51.72, 52.46), ("su", 52.46, 52.76), ("sazacak", 52.76, 53.24), ("su", 53.32, 53.50), ("su", 53.50, 53.90), ("İnsanların", 54.28, 55.12),
    ("yani", 55.12, 55.54), ("akıl", 55.54, 56.60), ("balık", 56.60, 56.88), ("olmadan", 56.88, 57.46), ("ölen", 57.46, 57.92), ("çocukları", 57.92, 58.66),
    ("yavruları", 58.74, 59.40), ("Peygamber", 59.40, 60.12), ("Efendimizin", 60.12, 60.82), ("havzundan", 60.82, 61.52), ("o", 61.52, 61.64), ("insanlara", 61.64, 62.18),
    ("su", 62.18, 62.38), ("götürecek", 62.38, 63.00), ("Herkes", 63.08, 63.48), ("diyecek", 63.48, 63.96), ("ki", 63.96, 64.08), ("oğlum", 64.08, 64.34),
    ("yavrum", 64.54, 65.02), ("ben", 65.02, 65.16), ("senin", 65.16, 65.52), ("annenim", 65.52, 66.12), ("babanım", 66.12, 66.62), ("Çocuklar", 66.72, 67.28),
    ("derlermiş", 67.28, 67.94), ("ki", 67.94, 68.02), ("yok", 68.02, 68.18), ("biz", 68.18, 68.40), ("annemizi", 68.40, 68.96), ("babamızı", 69.04, 69.62),
    ("kokusundan", 69.62, 70.58), ("tanırız", 70.58, 71.18), ("Bakarlarmış", 71.30, 72.02), ("sen", 72.02, 72.22), ("benim", 72.22, 72.56), ("annem", 72.56, 72.94),
    ("babam", 72.94, 73.20), ("değilsin", 73.20, 73.82), ("Resulullah", 73.98, 74.70), ("bu", 74.70, 74.90), ("müjdeyi", 74.90, 75.28), ("verdiği", 75.28, 75.70),
    ("için", 75.70, 75.98), ("böyle", 75.98, 76.56), ("sahabei", 76.56, 77.28), ("kiramlar", 77.28, 77.74), ("çok", 77.74, 77.90), ("sevinmiş", 77.90, 78.50),
    ("Yani", 78.68, 79.16), ("bir", 79.16, 79.38), ("yavrunuz", 79.38, 80.00), ("ölürse", 80.00, 80.54), ("ahirette", 80.54, 81.46), ("size", 81.46, 81.70),
    ("faydası", 81.70, 82.24), ("vardır", 82.24, 82.54), ("Böyle", 82.82, 83.02), ("bir", 83.02, 83.32), ("şefkati", 83.32, 84.22), ("ihtiyacımız", 84.22, 85.52),
    ("var", 85.52, 85.78), ("Böyle", 85.92, 86.30), ("bir", 86.30, 86.60), ("dar", 86.60, 87.26), ("günde", 87.26, 87.60), ("böyle", 87.60, 87.84),
    ("bir", 87.84, 88.04), ("merhameti", 88.04, 88.72), ("ihtiyacımız", 88.74, 89.24), ("var", 89.24, 89.48), ("Onun", 89.58, 89.82), ("için", 89.82, 90.14),
    ("her", 90.14, 90.60), ("kimin", 90.60, 91.06), ("bir", 91.06, 91.24), ("yavrusu", 91.24, 91.80), ("ölmüşse", 91.80, 92.26), ("üzülmesin", 92.26, 93.10),
    ("ahirette", 93.10, 93.94), ("ondan", 93.94, 94.18), ("çok", 94.18, 94.52), ("fayda", 94.52, 94.94), ("görecek", 94.94, 95.46), ("merhamet", 95.50, 96.16),
    ("görecek", 96.16, 96.56),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.62, "İki yaşında bir oğlum vefat etti."),
    (1.8, 4.82, "Mesela benim de ikinci çocuğumdu,"),
    (4.88, 6.0, "iki yaşındaydı."),
    (6.08, 7.34, "Tabii herkes kaçar,"),
    (7.38, 8.54, "ama ben aldım, koydum,"),
    (8.56, 9.5, "güzelce yıkadım,"),
    (9.54, 11.08, "seve seve öptüm,"),
    (11.1, 11.62, "kokladım,"),
    (11.66, 12.3, "kefenledim,"),
    (12.32, 13.78, "götürdüm, namazını kıldım,"),
    (13.82, 15.06, "hem de huzuru buldum."),
    (15.14, 17.3, "Hz. İbrahim, Peygamberimizin"),
    (17.32, 18.42, "oğlu, vefat ederken"),
    (18.46, 20.08, "Hz. Peygamber'in gözünden"),
    (20.1, 21.66, "yaşlar akmaya başlıyor."),
    (21.78, 23.5, "Sahâbe-i kirâm şaşırıyor:"),
    (23.62, 24.82, "“Ya Resûlallah,"),
    (24.86, 26.4, "siz de mi ağlıyorsunuz?”"),
    (26.44, 27.36, "Efendimiz diyor:"),
    (27.4, 28.72, "“Ağlamak iki kısımdır."),
    (28.74, 31.46, "Bir, rahmetin gereği gözyaşı dökersin;"),
    (31.5, 33.78, "bir de isyan ederek ağlarsın."),
    (33.82, 35.42, "İsyan ederek ağlamayın,"),
    (35.44, 37.96, "rahmetin gereği gözyaşı dökebilirsin.”"),
    (38.08, 39.2, "Onun için biz de tabii,"),
    (39.22, 41.42, "iki damla gözümüze yaş gelmiştir."),
    (41.44, 42.94, "Ama bir de şu var:"),
    (43.0, 44.78, "Allah Resulü bir müjde vermiş."),
    (44.88, 45.72, "Ahirette,"),
    (45.74, 47.42, "mahkeme-i kübrada,"),
    (47.44, 48.06, "mahşerde,"),
    (48.08, 50.24, "Rabbim bizi huzuruna alırken,"),
    (50.26, 51.62, "mahşer meydanı…"),
    (51.7, 53.24, "İnsanlar susayacak:"),
    (53.28, 54.1, "“Su, su…”"),
    (54.26, 56.5, "İnsanların, yani akıl bâliğ"),
    (56.54, 58.68, "olmadan ölen çocukları,"),
    (58.72, 59.38, "yavruları,"),
    (59.4, 61.5, "Peygamber Efendimiz'in havzundan"),
    (61.52, 63.02, "o insanlara su götürecek."),
    (63.06, 64.04, "Herkes diyecek ki:"),
    (64.06, 65.0, "“Oğlum, yavrum,"),
    (65.02, 66.66, "ben senin annenim, babanım.”"),
    (66.7, 67.98, "Çocuklar derlermiş ki:"),
    (68.0, 69.0, "“Yok, biz annemizi,"),
    (69.02, 71.24, "babamızı kokusundan tanırız.”"),
    (71.28, 72.0, "Bakarlarmış:"),
    (72.02, 73.88, "“Sen benim annem, babam değilsin.”"),
    (73.96, 75.96, "Resûlullah bu müjdeyi verdiği için"),
    (75.98, 77.72, "böyle sahâbe-i kirâmlar"),
    (77.74, 78.6, "çok sevinmiş."),
    (78.66, 80.5, "Yani bir yavrunuz ölürse,"),
    (80.54, 82.7, "ahirette size faydası vardır."),
    (82.8, 85.82, "Böyle bir şefkate ihtiyacımız var."),
    (85.9, 87.56, "Böyle bir dar günde,"),
    (87.6, 89.5, "böyle bir merhamete ihtiyacımız var."),
    (89.56, 92.24, "Onun için her kimin bir yavrusu ölmüşse,"),
    (92.26, 93.06, "üzülmesin;"),
    (93.1, 95.44, "ahirette ondan çok fayda görecek,"),
    (95.48, 97.0, "merhamet görecek."),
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
for t0 in ():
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
