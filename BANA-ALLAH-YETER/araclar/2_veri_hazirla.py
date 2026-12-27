#!/usr/bin/env python3
"""BANA ALLAH YETER — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hz. İbrahim'in ateşe atılması ve ateşin ona serin ve selamet olması. Tarihî havada geçer. Anlatıcı görünmez; Hz. İbrahim yalnız arkadan ve nur içinde, Cebrail yalnız ışık olarak gösterilir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 103.0           # kaynak 103.9 sn; son söz 102.8'de biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 105.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.6, 'derin', 0.4), (6.2, 'yuksel', 0.25), (9.4, 'yuksel', 0.25), (12.4, 'derin', 0.35), (15.3, 'tik', 0.35), (15.9, 'tik', 0.35), (16.5, 'tik', 0.35), (18.4, 'derin', 0.3), (25.3, 'yuksel', 0.35), (28.7, 'derin', 0.45), (34.8, 'derin', 0.35), (40.9, 'vuus', 0.5), (45.5, 'billur', 0.4), (47.7, 'yuksel', 0.25), (54.1, 'billur', 0.3), (57.4, 'billur', 0.35), (60.3, 'vuus', 0.3), (63.3, 'derin', 0.5), (66.9, 'yuksel', 0.35), (70.6, 'billur', 0.4), (73.4, 'billur', 0.45), (77.0, 'yuksel', 0.3), (82.4, 'derin', 0.25), (92.3, 'billur', 0.3), (97.6, 'derin', 0.35), (100.2, 'derin', 0.4), (103.2, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("İbrahim", 0.00, 0.62), ("aleyhisselamı", 0.62, 1.76), ("ateşe", 1.78, 2.66), ("atma", 2.66, 3.22), ("adına", 3.22, 3.90), ("karar", 3.92, 5.02),
    ("verildikten", 5.02, 5.72), ("sonra", 5.72, 6.12), ("haber", 6.14, 7.12), ("gönderdi:", 7.12, 7.90), ("odun", 7.94, 8.30), ("toplanacak.", 8.30, 8.84),
    ("Ve", 9.34, 9.88), ("bütün", 9.88, 10.30), ("herkes", 10.30, 10.94), ("odun", 10.94, 11.72), ("topluyor.", 11.72, 12.18), ("Bir", 12.34, 12.52),
    ("kuyu", 12.52, 12.84), ("kazılmış,", 12.84, 13.32), ("odun", 13.64, 14.40), ("topluyor.", 14.40, 14.98), ("Bir", 15.10, 15.76), ("de", 15.76, 16.04),
    ("bir", 16.04, 16.28), ("mancınık", 16.28, 16.96), ("yapıldı.", 16.96, 17.40), ("“Ateşin", 18.30, 18.84), ("uzağında", 18.84, 19.56), ("duralım,", 19.56, 20.22),
    ("İbrahim’i", 20.24, 20.82), ("ateşe", 20.82, 21.18), ("atalım.”", 21.18, 21.48), ("Tabii", 22.12, 23.08), ("odun", 23.08, 23.62), ("toplamaya", 23.62, 24.22),
    ("başladılar,", 24.22, 24.98), ("odunu", 25.20, 26.36), ("dört", 26.36, 26.78), ("bir", 26.78, 26.88), ("tarafından", 26.88, 27.56), ("yakmaya", 27.58, 28.08),
    ("başladılar.", 28.08, 28.72), ("Öyle", 28.74, 29.02), ("bir", 29.02, 29.36), ("odun", 29.36, 29.78), ("yakmışlar", 29.78, 30.28), ("ki…", 30.28, 30.50),
    ("Mancınığın", 30.50, 31.94), ("içine", 31.94, 32.34), ("İbrahim", 32.34, 32.90), ("aleyhisselamı", 32.90, 33.64), ("koydular.", 33.64, 34.00), ("Tabii", 34.80, 35.68),
    ("haber", 35.68, 35.98), ("geldi,", 35.98, 36.38), ("ateşe", 36.40, 37.00), ("atılma", 37.00, 37.36), ("haberi.", 37.36, 37.92), ("İbrahim", 38.72, 39.16),
    ("aleyhisselamın", 39.16, 40.20), ("mancınığı", 40.22, 40.74), ("hareket", 40.74, 41.32), ("ettirdiler.", 41.32, 42.04), ("İbrahim", 42.54, 43.42), ("aleyhisselam", 43.42, 44.30),
    ("ateşe", 44.32, 44.80), ("atılınca", 44.80, 45.44), ("Cibrîl-i", 45.46, 46.98), ("Emîn", 46.98, 47.38), ("geldi.", 47.38, 47.58), ("Dedi:", 47.70, 48.20),
    ("“Bir", 48.20, 48.48), ("isteğin", 48.48, 49.02), ("var", 49.02, 49.36), ("mı,", 49.36, 49.60), ("Allah’ın", 49.62, 50.06), ("halîli,", 50.06, 50.58),
    ("Allah’ın", 50.70, 51.32), ("dostu?”", 51.32, 51.78), ("İbrahim", 51.84, 52.20), ("aleyhisselam", 52.20, 52.88), ("diyor", 53.00, 53.78), ("ki:", 53.78, 53.98),
    ("“Ya", 54.00, 54.14), ("Cibrîl,", 54.14, 54.72), ("bana", 54.72, 55.24), ("Allah", 55.24, 55.78), ("yeter.", 55.78, 56.24), ("Hasbünallah", 57.50, 58.36),
    ("ve", 58.36, 58.80), ("ni’mel", 58.80, 59.38), ("vekîl.”", 59.38, 59.78), ("Ve", 60.10, 60.52), ("tam", 60.52, 60.72), ("ateşin", 60.72, 61.46),
    ("içine", 61.46, 61.92), ("düşeceği", 61.94, 62.64), ("zaman,", 62.64, 63.02), ("bir", 63.10, 63.62), ("âyet-i", 63.62, 64.54), ("celîle", 64.54, 65.10),
    ("Urfa’yı", 65.14, 66.12), ("sallıyor.", 66.12, 66.60), ("Bir", 66.84, 67.62), ("âyet-i", 67.62, 68.46), ("celîle", 68.46, 69.00), ("Urfa’nın", 69.04, 70.06),
    ("zeminine", 70.06, 70.76), ("iniyor:", 70.76, 71.24), ("“Biz", 71.40, 71.92), ("ateşe", 71.92, 72.62), ("dedik", 72.62, 73.06), ("ki:", 73.06, 73.28),
    ("İbrahim’e", 73.32, 74.96), ("serin", 74.96, 75.50), ("ve", 75.50, 75.62), ("selâmet", 75.62, 76.24), ("ol.”", 76.24, 76.56), ("İbrahim", 76.66, 77.42),
    ("aleyhisselam", 77.42, 78.40), ("ateşin", 78.44, 79.24), ("içinde", 79.24, 79.74), ("oturmuş", 79.74, 80.64), ("ve", 80.70, 80.96), ("Nemrut", 80.96, 81.40),
    ("yanına", 81.40, 81.80), ("geldi.", 81.80, 82.10), ("“Rabbin", 82.34, 82.82), ("ne", 82.82, 82.96), ("kadar", 82.96, 83.22), ("büyükmüş,", 83.22, 83.76),
    ("ya", 83.76, 83.92), ("İbrahim!", 83.92, 84.40), ("Rabbin", 85.00, 85.76), ("çok", 85.76, 85.96), ("büyükmüş,", 85.96, 86.62), ("ya", 86.62, 86.84),
    ("İbrahim!", 86.84, 87.44), ("Seni", 88.00, 88.82), ("ateşlerin", 88.82, 89.98), ("içinde", 89.98, 90.42), ("yakmıyor,", 90.46, 91.30), ("ya", 91.30, 91.56),
    ("İbrahim!”", 91.56, 92.12), ("Dedi:", 92.20, 92.80), ("“Rabbim", 92.80, 93.28), ("beni", 93.28, 93.48), ("yakmıyor.", 93.48, 94.00), ("Gel,", 94.40, 94.94),
    ("sen", 94.94, 95.20), ("de", 95.20, 95.46), ("Rabbime", 95.46, 95.98), ("iman", 95.98, 96.44), ("et.”", 96.44, 96.60), ("“Olmaz”", 97.60, 98.05),
    ("dedi,", 98.05, 98.38), ("“ey", 98.38, 98.60), ("İbrahim.", 98.60, 99.10), ("Ben", 100.10, 100.35), ("rablığımdan", 100.35, 101.10), ("geri", 101.10, 101.41),
    ("duramam,", 101.41, 101.97), ("ey", 101.97, 102.16), ("İbrahim.”", 102.16, 102.78),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.74, "İbrahim [aleyhisselamı]"),
    (1.78, 3.88, "[ateşe] atma adına"),
    (3.92, 6.1, "[karar] verildikten sonra"),
    (6.14, 7.9, "haber [gönderdi]:"),
    (7.94, 9.2, "odun [toplanacak]."),
    (9.34, 12.26, "Ve bütün [herkes] odun topluyor."),
    (12.34, 13.6, "Bir [kuyu] kazılmış,"),
    (13.64, 15.0, "[odun] topluyor."),
    (15.1, 17.8, "Bir de bir [mancınık] yapıldı."),
    (18.3, 20.2, "“Ateşin [uzağında] duralım,"),
    (20.24, 21.9, "İbrahim’i [ateşe] atalım.”"),
    (22.12, 25.1, "Tabii odun [toplamaya] başladılar,"),
    (25.2, 27.56, "odunu [dört bir] tarafından"),
    (27.58, 28.7, "[yakmaya] başladılar."),
    (28.74, 30.46, "Öyle bir odun [yakmışlar] ki…"),
    (30.5, 32.3, "[Mancınığın] içine"),
    (32.34, 34.5, "İbrahim aleyhisselamı [koydular]."),
    (34.8, 36.36, "Tabii [haber] geldi,"),
    (36.4, 38.2, "ateşe [atılma] haberi."),
    (38.72, 40.18, "İbrahim aleyhisselamın"),
    (40.22, 42.3, "[mancınığı] hareket ettirdiler."),
    (42.54, 44.28, "İbrahim aleyhisselam"),
    (44.32, 45.42, "ateşe [atılınca]"),
    (45.46, 47.66, "[Cibrîl-i Emîn] geldi."),
    (47.7, 49.6, "Dedi: “Bir [isteğin] var mı,"),
    (49.62, 51.8, "Allah’ın [halîli], Allah’ın [dostu]?”"),
    (51.84, 53.98, "İbrahim aleyhisselam diyor ki:"),
    (54.0, 56.5, "“Ya Cibrîl, bana [Allah yeter]."),
    (57.3, 59.9, "[Hasbünallah] ve ni’mel vekîl.”"),
    (60.1, 61.92, "Ve tam ateşin [içine]"),
    (61.94, 63.06, "[düşeceği] zaman,"),
    (63.1, 65.1, "bir [âyet-i celîle]"),
    (65.14, 66.76, "Urfa’yı [sallıyor]."),
    (66.84, 69.0, "Bir [âyet-i celîle]"),
    (69.04, 71.32, "Urfa’nın [zeminine] iniyor:"),
    (71.4, 73.28, "“Biz [ateşe] dedik ki:"),
    (73.32, 76.6, "İbrahim’e [serin] ve [selâmet] ol.”"),
    (76.66, 78.4, "İbrahim aleyhisselam"),
    (78.44, 80.66, "ateşin içinde [oturmuş]"),
    (80.7, 82.24, "ve [Nemrut] yanına geldi."),
    (82.34, 84.6, "“Rabbin ne kadar [büyükmüş], ya İbrahim!"),
    (85.0, 87.6, "Rabbin [çok] büyükmüş, ya İbrahim!"),
    (88.0, 90.42, "Seni ateşlerin içinde"),
    (90.46, 92.16, "[yakmıyor], ya İbrahim!”"),
    (92.2, 94.2, "Dedi: “Rabbim beni [yakmıyor]."),
    (94.4, 96.7, "Gel, sen de Rabbime [iman] et.”"),
    (97.6, 99.2, "“[Olmaz]” dedi, “ey İbrahim."),
    (100.1, 102.95, "Ben [rablığımdan] geri duramam, ey İbrahim.”"),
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
# kartlar / rozetler: yumuşak pop
for t0 in ():
    ekle(t0, pop(), 0.015)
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
