#!/usr/bin/env python3
"""RIZKIMSA BENİ BULUR — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Maaşı verilmeden işten çıkarılan bir işçinin tevekkülü ve patronun uykusuz gecesi. Günümüzde geçer. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 54.2           # kaynak 56.9 sn; son söz 54.0'da biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 56.2     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(2.4, 'tik', 0.35), (4.9, 'derin', 0.35), (8.2, 'billur', 0.3), (9.9, 'yuksel', 0.3), (14.1, 'derin', 0.35), (15.6, 'kalp', 0.4), (18.3, 'kalp', 0.45), (21.9, 'vuus', 0.25), (26.5, 'billur', 0.25), (36.9, 'yuksel', 0.3), (38.0, 'billur', 0.4), (42.2, 'yuksel', 0.3), (43.8, 'derin', 0.3), (47.0, 'titre', 0.25), (48.4, 'billur', 0.4), (49.3, 'yuksel', 0.3), (51.0, 'derin', 0.35), (54.5, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.17), ("gün", 0.17, 0.33), ("bir", 0.33, 0.50), ("arkadaşın", 0.50, 0.92), ("biri,", 0.92, 1.17), ("bir", 1.26, 1.39),
    ("ay", 1.39, 1.49), ("bir", 1.49, 1.62), ("iş", 1.62, 1.71), ("yerinde", 1.71, 1.97), ("çalışmış.", 1.97, 2.29), ("Tam", 2.38, 2.52),
    ("bir", 2.52, 2.72), ("gün", 2.72, 2.94), ("kala,", 2.94, 3.26), ("patron", 3.30, 3.69), ("da", 3.69, 3.86), ("şirret", 3.86, 4.25),
    ("birisi,", 4.25, 4.69), ("çıkarmış,", 4.80, 5.35), ("maaşını", 5.35, 5.78), ("da", 5.78, 5.95), ("vermiyor.", 5.95, 6.49), ("Demiş", 6.64, 7.01),
    ("ki:", 7.01, 7.25), ("“O", 7.25, 7.44), ("para", 7.44, 7.74), ("benim", 7.74, 8.11), ("rızkımsa,", 8.11, 8.73), ("sen", 8.88, 9.02),
    ("hiçbir", 9.02, 9.22), ("şey", 9.22, 9.38), ("yapamazsın,", 9.38, 9.86), ("elbet", 9.86, 10.12), ("beni", 10.12, 10.22), ("bulur.", 10.22, 10.50),
    ("O", 10.54, 10.86), ("para", 10.86, 11.08), ("da", 11.08, 11.22), ("benim", 11.22, 11.36), ("rızkım", 11.36, 11.72), ("değilse,", 11.72, 12.10),
    ("çatır", 12.12, 12.42), ("çatır", 12.42, 12.74), ("ye,", 12.74, 12.86), ("sana", 12.88, 13.00), ("helal", 13.00, 13.28), ("olsun,", 13.28, 13.44),
    ("bir", 13.50, 13.58), ("şey", 13.58, 13.66), ("demiyorum.”", 13.66, 13.94), ("Adam", 14.10, 14.34), ("gece", 14.34, 14.52), ("yatıyor,", 14.52, 14.90),
    ("kafayı", 14.92, 15.22), ("yiyor:", 15.22, 15.40), ("“O", 15.50, 15.80), ("para", 15.80, 15.96), ("benim", 15.96, 16.16), ("rızkımsa", 16.16, 16.66),
    ("beni", 16.66, 16.78), ("bulur”", 16.78, 17.06), ("ne", 17.10, 17.21), ("demek", 17.21, 17.43), ("böyle", 17.43, 17.65), ("bir", 17.65, 17.80),
    ("cümle", 17.80, 18.02), ("ya?", 18.02, 18.17), ("Adam", 18.26, 18.54), ("korkuyor", 18.54, 18.94), ("yani:", 18.94, 19.10), ("“Bu", 19.14, 19.29),
    ("para", 19.29, 19.47), ("bunun", 19.47, 19.69), ("rızkıysa,", 19.69, 20.06), ("çocuğumun", 20.14, 20.60), ("ciğerinden", 20.60, 20.98), ("çıkar,", 20.98, 21.24),
    ("gene", 21.30, 21.44), ("bunu", 21.44, 21.62), ("bulur.”", 21.62, 21.86), ("Allah", 21.92, 22.14), ("Allah!", 22.14, 22.34), ("Sabah", 22.40, 22.66),
    ("gidiyor", 22.66, 22.92), ("kovduğu", 22.92, 23.10), ("elemana:", 23.10, 23.44), ("“Ya", 23.62, 23.78), ("kurban", 23.78, 24.22), ("olayım,", 24.22, 24.44),
    ("şöyle", 24.46, 24.62), ("al,", 24.62, 24.84), ("böyle", 24.88, 25.00), ("al.”", 25.00, 25.18), ("Hatta", 25.18, 25.68), ("yanına", 25.68, 26.02),
    ("çağırmış,", 26.02, 26.44), ("bu", 26.44, 26.72), ("arkadaş", 26.72, 27.00), ("gitmemiş.", 27.00, 27.44), ("“Yok,", 27.44, 27.68), ("benim", 27.68, 27.92),
    ("gözüm", 27.92, 28.16), ("yok,", 28.16, 28.36), ("getiriyorsan", 28.44, 29.18), ("sen", 29.18, 29.34), ("getir”", 29.34, 29.54), ("demiş.", 29.54, 29.74),
    ("Yanındaki", 29.74, 30.24), ("de", 30.24, 30.39), ("soruyor:", 30.39, 30.84), ("“Ya", 30.84, 31.04), ("birader,", 31.04, 31.49), ("hani", 31.68, 31.82),
    ("insan", 31.82, 32.06), ("böyle", 32.06, 32.26), ("bir", 32.26, 32.44), ("durumda", 32.44, 32.66), ("başka", 32.66, 32.89), ("şeylere", 32.89, 33.19),
    ("müracaat…", 33.19, 33.56), ("Sen", 33.66, 33.76), ("direkt", 33.76, 33.93), ("Allah", 33.93, 34.08), ("diyorsun.”", 34.08, 34.36), ("Ne", 34.42, 34.78),
    ("demiş", 34.78, 34.96), ("biliyor", 34.96, 35.12), ("musun?", 35.12, 35.24), ("“Valla,", 35.30, 35.64), ("ben", 35.64, 35.80), ("ne", 35.80, 35.93),
    ("zaman", 35.93, 36.18), ("başım", 36.18, 36.43), ("sıkışsa", 36.43, 36.77), ("Allah’a", 36.88, 37.26), ("müracaat", 37.26, 37.56), ("ettim.", 37.56, 37.86),
    ("Allah", 37.86, 38.74), ("da", 38.74, 38.92), ("beni", 38.92, 39.08), ("hiç", 39.08, 39.26), ("boş", 39.26, 39.56), ("çevirmedi.", 39.56, 39.94),
    ("Şimdi", 39.94, 40.84), ("ayıp", 40.84, 41.14), ("olmaz", 41.14, 41.32), ("mı", 41.32, 41.44), ("başkasına", 41.44, 41.86), ("gitsem?”", 41.86, 42.14),
    ("Şimdi", 42.14, 42.68), ("bir", 42.68, 42.94), ("şu", 42.94, 43.10), ("itikada", 43.10, 43.60), ("bak!", 43.60, 43.82), ("“Bir", 43.82, 44.46),
    ("de", 44.46, 44.62), ("işimiz", 44.62, 45.46), ("Allah’a", 45.46, 45.86), ("kaldı…”", 45.86, 46.08), ("Karanlıkta", 46.94, 47.42), ("kara", 47.42, 47.90),
    ("karıncayı", 47.90, 48.44), ("gören", 48.44, 48.76), ("Allah", 48.76, 48.98), ("var.", 48.98, 49.22), ("Senin", 49.22, 49.52), ("rızkını", 49.52, 50.00),
    ("mı", 50.00, 50.08), ("unutacak", 50.08, 50.44), ("aslanım", 50.44, 50.86), ("ya?", 50.86, 51.00), ("Sen", 51.00, 51.28), ("nasıl", 51.28, 51.54),
    ("bir", 51.54, 51.68), ("Allah’a", 51.68, 52.00), ("inanıyorsun", 52.00, 52.36), ("ya?", 52.36, 52.64), ("Nasıl", 52.64, 52.94), ("bir", 52.94, 53.12),
    ("Allah’a", 53.12, 53.44), ("inanıyorsun", 53.44, 53.76), ("ya?", 53.76, 54.00),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.24, "Bir gün bir arkadaşın biri,"),
    (1.26, 2.36, "bir ay bir iş yerinde [çalışmış]."),
    (2.38, 3.28, "Tam [bir gün] kala,"),
    (3.3, 4.78, "patron da [şirret] birisi,"),
    (4.8, 6.6, "çıkarmış, [maaşını] da vermiyor."),
    (6.64, 8.86, "Demiş ki: “O para benim [rızkımsa],"),
    (8.88, 9.84, "sen hiçbir şey yapamazsın,"),
    (9.86, 10.5, "elbet beni [bulur]."),
    (10.54, 12.1, "O para da benim rızkım değilse,"),
    (12.12, 12.86, "çatır çatır ye,"),
    (12.88, 14.06, "sana [helal olsun], bir şey demiyorum.”"),
    (14.1, 15.46, "Adam gece yatıyor, kafayı yiyor:"),
    (15.5, 17.08, "“O para benim rızkımsa beni [bulur]”"),
    (17.1, 18.24, "ne demek böyle bir cümle ya?"),
    (18.26, 19.1, "Adam [korkuyor] yani:"),
    (19.14, 20.12, "“Bu para bunun rızkıysa,"),
    (20.14, 21.28, "çocuğumun [ciğerinden] çıkar,"),
    (21.3, 21.9, "gene bunu bulur.”"),
    (21.92, 23.58, "Allah Allah! Sabah gidiyor kovduğu elemana:"),
    (23.62, 25.14, "“Ya kurban olayım, şöyle al, böyle al.”"),
    (25.18, 26.42, "Hatta yanına çağırmış,"),
    (26.44, 27.4, "bu arkadaş [gitmemiş]."),
    (27.44, 28.42, "“Yok, benim gözüm yok,"),
    (28.44, 29.7, "getiriyorsan sen [getir]” demiş."),
    (29.74, 31.6, "Yanındaki de soruyor: “Ya birader,"),
    (31.68, 32.64, "hani insan böyle bir durumda"),
    (32.66, 33.62, "başka şeylere müracaat…"),
    (33.66, 34.4, "Sen direkt [Allah] diyorsun.”"),
    (34.42, 35.28, "Ne demiş biliyor musun?"),
    (35.3, 36.86, "“Valla, ben ne zaman başım sıkışsa"),
    (36.88, 37.84, "[Allah’a] müracaat ettim."),
    (37.86, 39.9, "Allah da beni hiç [boş çevirmedi]."),
    (39.94, 42.12, "Şimdi ayıp olmaz mı başkasına gitsem?”"),
    (42.14, 43.8, "Şimdi bir şu [itikada] bak!"),
    (43.82, 46.9, "“Bir de işimiz [Allah’a] kaldı…”"),
    (46.94, 49.18, "Karanlıkta kara karıncayı [gören] Allah var."),
    (49.22, 50.96, "Senin [rızkını] mı unutacak aslanım ya?"),
    (51.0, 52.6, "Sen nasıl bir [Allah’a] inanıyorsun ya?"),
    (52.64, 54.1, "Nasıl bir Allah’a inanıyorsun ya?"),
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
