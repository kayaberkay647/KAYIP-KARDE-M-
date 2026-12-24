#!/usr/bin/env python3
"""KAPIDAKİ ZİYARETÇİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Anlatılanlar eski zaman havasında sakin bir çizgi film olarak: gece Medine, çalınan kapı, perdenin ardındaki nur, eşikte izin bekleyen ışık. Peygamber Efendimiz ve melek hiçbir biçimde resmedilmez. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 96.0           # video 96.06 sn; son söz 95.82'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Peygamber", 0.00, 0.48), ("Efendimiz", 0.48, 0.70), ("Aleyhisselatü", 0.70, 1.82), ("Vesselam", 1.82, 2.38), ("ölüm", 2.38, 2.76), ("yaklaştığı", 2.76, 3.32),
    ("zaman", 3.32, 3.56), ("kapısı", 3.56, 4.14), ("çalınıyor.", 4.14, 4.78), ("Ya", 4.96, 5.32), ("Fatıma", 5.32, 5.92), ("bak", 5.92, 6.12),
    ("o", 6.12, 6.32), ("kim", 6.32, 6.54), ("diyor.", 6.54, 6.80), ("Peygamber", 7.14, 7.70), ("yatakta.", 7.70, 8.14), ("Fatıma", 8.32, 8.88),
    ("annemiz", 8.88, 9.34), ("gelir.", 9.34, 9.54), ("Biz", 9.72, 10.00), ("deriz", 10.00, 10.38), ("ya", 10.38, 10.48), ("kim", 10.48, 10.70),
    ("o?", 10.70, 10.90), ("O", 11.04, 11.30), ("da", 11.30, 11.38), ("diyor", 11.38, 11.62), ("men", 11.62, 11.84), ("ente.", 11.84, 12.30),
    ("Sen", 12.32, 12.62), ("kimsin?", 12.62, 13.12), ("Ene", 13.30, 13.58), ("zâirun.", 13.58, 14.42), ("Ben", 14.42, 14.64), ("ziyaretçiyim", 14.64, 15.32),
    ("diyor.", 15.32, 15.54), ("Geliyor", 15.74, 16.08), ("Fatıma", 16.08, 16.60), ("annemiz", 16.60, 17.10), ("ya", 17.10, 17.18), ("Resulallah.", 17.18, 17.78),
    ("Bir", 18.00, 18.22), ("ziyaretçi", 18.22, 18.74), ("var", 18.74, 18.90), ("kabul", 18.90, 19.14), ("eder", 19.14, 19.40), ("misin?", 19.40, 19.66),
    ("Efendimiz", 19.92, 20.36), ("yatakta.", 20.36, 21.02), ("Diyor", 21.20, 21.52), ("ki", 21.52, 21.72), ("kızım", 21.72, 22.10), ("o", 22.10, 22.58),
    ("gelen", 22.58, 22.86), ("ziyaretçi", 22.86, 23.68), ("değil.", 23.68, 23.94), ("O", 24.14, 24.32), ("gelen", 24.32, 24.66), ("dostu", 24.66, 25.34),
    ("dosttan", 25.34, 25.78), ("ayıran,", 25.78, 26.22), ("çocukları", 26.32, 27.00), ("yetim", 27.00, 27.54), ("koyan,", 27.54, 28.00), ("hanımları", 28.06, 28.66),
    ("dul", 28.66, 28.94), ("koyan.", 28.94, 29.52), ("Kapıyı", 30.86, 31.64), ("aç", 31.64, 31.78), ("gelsin.", 31.78, 32.38), ("Fatıma", 32.42, 32.90),
    ("annemiz", 32.90, 33.38), ("diyor", 33.38, 33.46), ("ben", 33.46, 33.64), ("kapıyı", 33.64, 34.10), ("açtım", 34.10, 34.52), ("ama", 34.52, 34.72),
    ("hiç", 34.72, 35.26), ("kimseyi", 35.26, 35.64), ("görmedim.", 35.64, 36.10), ("Melek", 36.26, 36.54), ("ya", 36.54, 36.70), ("gelen", 36.70, 37.10),
    ("ölüm", 37.10, 37.52), ("meleği", 37.52, 37.84), ("Azrail", 37.84, 38.26), ("Aleyhisselam.", 38.26, 38.94), ("Kapıyı", 39.06, 39.46), ("açtım", 39.46, 39.88),
    ("bir", 39.88, 40.06), ("ses", 40.06, 40.38), ("duydum.", 40.38, 40.80), ("Esselâmü", 41.20, 42.04), ("aleyküm", 42.04, 42.54), ("yâ", 42.54, 42.74),
    ("Ehle", 42.74, 43.12), ("Beyti'n-nübüvveti", 43.12, 44.38), ("ve'r-risâle", 44.38, 44.90), ("Selam", 44.92, 45.70), ("size", 45.70, 45.80), ("olsun", 45.80, 46.26),
    ("ey", 46.26, 46.56), ("ehli", 46.56, 46.86), ("Beyt", 46.86, 47.24), ("ve", 47.24, 47.68), ("Allah", 47.68, 47.94), ("'ın", 47.94, 48.10),
    ("Resulü.", 48.10, 48.60), ("Babam", 48.74, 49.16), ("dedi", 49.16, 49.34), ("ve", 49.34, 49.56), ("aleykesselam", 49.56, 50.78), ("ya", 50.78, 51.06),
    ("ehli", 51.06, 51.56), ("ya", 51.56, 51.80), ("Azrail.", 51.80, 52.40), ("Selam", 52.60, 53.18), ("sana", 53.18, 53.40), ("da", 53.40, 53.58),
    ("olsun", 53.58, 53.84), ("kardeşim", 53.84, 54.30), ("Azrail.", 54.30, 54.98), ("Ci'tenî", 55.76, 56.20), ("zâiran", 56.20, 56.82), ("em kâbidan", 56.82, 57.74),
    ("biiznillah.", 57.74, 58.38), ("Gerçekten", 58.58, 59.28), ("Beni", 59.52, 59.54), ("ziyarete", 59.54, 60.14), ("mi", 60.14, 60.28), ("geldin,", 60.28, 60.74),
    ("görevli", 60.86, 61.62), ("mi", 61.62, 61.74), ("geldin?", 61.74, 62.14), ("Hazret", 62.22, 62.44), ("-i", 62.44, 62.52), ("Azrail", 62.52, 62.92),
    ("Aleyhisselam", 62.92, 63.62), ("dedi.", 63.62, 63.82), ("Vallahi", 64.10, 64.54), ("ya", 64.54, 64.90), ("Muhammed", 64.90, 65.54), ("Rabbim", 65.54, 66.20),
    ("bana", 66.20, 66.36), ("bu", 66.36, 66.60), ("görevi", 66.60, 67.02), ("vermiş", 67.02, 67.40), ("vereli.", 67.40, 67.80), ("Hiç", 67.92, 68.48),
    ("kimsenin", 68.48, 69.02), ("ziyaretine", 69.02, 69.58), ("gitmedim.", 69.58, 70.16), ("Ne", 70.38, 70.56), ("gittiysem,", 70.56, 71.42), ("ne", 71.42, 71.72),
    ("gittiysem", 71.72, 72.36), ("ruhunu", 72.36, 72.96), ("aldım", 72.96, 73.28), ("götürdüm.", 73.28, 73.82), ("Ama", 73.96, 74.40), ("size", 74.40, 74.66),
    ("gelince", 74.66, 75.24), ("Allah", 75.24, 75.68), ("'ım", 75.68, 75.84), ("dedi", 75.84, 76.06), ("ki.", 76.06, 76.28), ("Habibim", 76.52, 77.24),
    ("izin", 77.24, 77.60), ("verirse", 77.60, 77.96), ("ruhunu", 77.96, 78.48), ("al,", 78.48, 78.74), ("izin", 78.86, 79.28), ("vermezse", 79.28, 79.80),
    ("geri", 79.80, 80.06), ("dön.", 80.06, 80.32), ("Emir", 80.52, 80.86), ("ferman", 80.86, 81.28), ("senindir", 81.28, 82.02), ("ya", 82.02, 82.12),
    ("Resulallah.", 82.12, 82.76), ("Seni", 82.94, 83.26), ("bekliyorum.", 83.26, 83.88), ("Ey", 84.10, 84.28), ("benim", 84.28, 84.70), ("kardeşim", 84.70, 85.30),
    ("ölüm", 85.30, 86.12), ("meleği", 86.12, 86.52), ("gelmiş", 86.52, 86.88), ("ondan", 86.88, 87.22), ("destur", 87.22, 87.96), ("istiyor.", 87.96, 88.36),
    ("Biz", 88.36, 88.96), ("böyle", 88.96, 89.28), ("bir", 89.28, 89.52), ("peygamberin", 89.52, 90.22), ("ümmetiyiz.", 90.22, 90.94), ("Elbette", 90.94, 91.70),
    ("onu", 91.70, 91.88), ("gözümüzle", 91.88, 92.70), ("de", 92.70, 92.76), ("görmek", 92.76, 93.26), ("isteriz.", 93.26, 94.18), ("Allah", 94.20, 94.66),
    ("ahirette", 94.66, 95.22), ("göstersin.", 95.22, 95.82),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.36, "Peygamber Efendimiz'e (s.a.v.)"),
    (2.38, 3.54, "[ölüm yaklaştığı] zaman"),
    (3.56, 4.84, "[kapısı çalınıyor]."),
    (4.94, 6.9, "“Yâ Fâtıma, bak [o kim]?” diyor."),
    (7.12, 8.24, "Peygamber yatakta."),
    (8.3, 9.62, "Fâtıma annemiz gelir."),
    (9.7, 10.98, "Biz deriz ya, “[Kim o?]”"),
    (11.02, 13.2, "O da diyor: “Men ente?” [Sen kimsin?]"),
    (13.28, 15.62, "“Ene zâirun.” [Ben ziyaretçiyim] diyor."),
    (15.72, 17.84, "Geliyor Fâtıma annemiz: “Yâ Resûlallah,"),
    (17.98, 19.78, "bir [ziyaretçi] var, kabul eder misin?”"),
    (19.9, 21.1, "Efendimiz yatakta."),
    (21.18, 24.02, "Diyor ki: “Kızım, o gelen [ziyaretçi değil]."),
    (24.12, 26.26, "O gelen [dostu dosttan] ayıran,"),
    (26.3, 28.02, "[çocukları yetim] koyan,"),
    (28.04, 29.9, "[hanımları dul] koyan."),
    (30.84, 32.38, "Kapıyı aç, [gelsin].”"),
    (32.42, 34.5, "Fâtıma annemiz diyor: “Ben kapıyı açtım"),
    (34.52, 36.16, "ama [hiç kimseyi görmedim].”"),
    (36.24, 37.08, "Melek ya!"),
    (37.1, 38.98, "Gelen [ölüm meleği], Azrail aleyhisselâm."),
    (39.04, 41.1, "“Kapıyı açtım, [bir ses] duydum:"),
    (41.2, 44.88, "Esselâmü aleyküm yâ Ehle [Beyti'n-nübüvveti] ve'r-risâle."),
    (44.9, 48.64, "[Selâm] size olsun ey Ehl-i Beyt ve Allah'ın Resûlü.”"),
    (48.72, 52.44, "Babam dedi: “Ve aleyke's-selâm yâ ahî yâ Azrail."),
    (52.58, 55.1, "[Selâm sana da olsun] kardeşim Azrail."),
    (55.5, 58.44, "Ci'tenî zâiran em kâbıdan?"),
    (58.56, 60.76, "Gerçekten beni [ziyarete] mi geldin,"),
    (60.82, 62.16, "[görevli] mi geldin?”"),
    (62.2, 63.86, "Hazret-i Azrail aleyhisselâm dedi:"),
    (64.08, 65.54, "“Vallahi yâ Muhammed,"),
    (65.56, 67.84, "Rabbim bana [bu görevi] vereli"),
    (67.9, 70.24, "[hiç kimsenin ziyaretine] gitmedim."),
    (70.36, 72.34, "Kime gittiysem, kime gittiysem"),
    (72.36, 73.86, "[ruhunu aldım] götürdüm."),
    (73.94, 76.36, "Ama size gelince Allah'ım dedi ki:"),
    (76.5, 78.78, "‘Habibim [izin verirse] ruhunu al,"),
    (78.84, 80.4, "[izin vermezse] geri dön.’"),
    (80.5, 82.8, "[Emir ferman senindir] yâ Resûlallah."),
    (82.92, 83.96, "[Seni bekliyorum].”"),
    (84.08, 86.86, "Ey benim kardeşim, ölüm meleği gelmiş,"),
    (86.88, 88.34, "ondan [destur istiyor]."),
    (88.38, 90.92, "Biz [böyle bir peygamberin] ümmetiyiz."),
    (90.94, 94.16, "Elbette onu [gözümüzle de görmek] isteriz."),
    (94.2, 95.9, "[Allah âhirette göstersin]."),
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
