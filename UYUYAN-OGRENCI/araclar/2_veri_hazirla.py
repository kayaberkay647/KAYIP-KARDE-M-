#!/usr/bin/env python3
"""UYUYAN ÖĞRENCİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir öğretmen, derste başını sıraya koyup uyuyan öğrencisini önce saygısızlık sanmasını, sonra öğrendiği gerçeği anlatıyor: annesi de babası da evi terk etmiş, öğrenci engelli kardeşiyle tek başına kalmış. Ders: her davranışın arkasında bir gerekçe vardır; onu anlamaya çalışmak insanlığın mücadelesidir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 56.4           # video 56.93 sn; son söz 54.96'da biter; müzik ayrıştırılıp 12 dB kısıldı (anlatıcı net)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.48), ("gün", 0.48, 0.64), ("ders", 0.64, 0.84), ("anlatıyorum.", 0.84, 1.38), ("En", 1.50, 1.80), ("arka", 1.80, 2.10),
    ("sırada", 2.10, 2.34), ("bir", 2.34, 2.50), ("öğrenci", 2.50, 2.86), ("var.", 2.86, 3.02), ("Başını", 3.30, 3.74), ("sıraya", 3.74, 4.08),
    ("koymuş", 4.08, 4.42), ("ve", 4.42, 4.58), ("uyuyor.", 4.58, 4.90), ("Durum", 5.04, 5.36), ("hoşuma", 5.36, 5.58), ("gitmedi", 5.58, 5.98),
    ("tabii.", 5.98, 6.22), ("Saygısızlık", 6.28, 6.84), ("olarak", 6.84, 7.06), ("gördüm.", 7.06, 7.50), ("Ders", 7.58, 7.80), ("bitti.", 7.80, 8.12),
    ("Ders", 8.14, 8.34), ("bittikten", 8.34, 8.80), ("sonra", 8.80, 9.08), ("herkes", 9.08, 9.44), ("çıkarken", 9.44, 9.92), ("merak", 9.92, 10.30),
    ("ettim.", 10.30, 10.80), ("Gözleri", 10.96, 11.52), ("kızarmış", 11.52, 12.04), ("bir", 12.04, 12.12), ("şekilde", 12.12, 12.42), ("başını", 12.42, 12.92),
    ("sıradan", 12.92, 13.60), ("kaldırdı.", 13.60, 14.22), ("Ve", 14.34, 14.86), ("geçerken", 14.86, 15.36), ("dedim", 15.36, 15.60), ("ki", 15.60, 15.76),
    ("zor", 15.76, 16.00), ("bir", 16.00, 16.18), ("hafta", 16.18, 16.42), ("mıydı?", 16.42, 16.68), ("Hiçbir", 16.78, 17.12), ("şey", 17.12, 17.28),
    ("söylemedi.", 17.28, 17.76), ("Gözlerimin", 17.78, 18.24), ("içine", 18.24, 18.48), ("baktı.", 18.48, 18.86), ("Gözleri", 18.88, 19.26), ("sulandı.", 19.26, 19.66),
    ("Sonra", 19.68, 19.84), ("kendini", 19.84, 20.28), ("tutamadı", 20.28, 20.74), ("ve", 20.74, 20.90), ("ağlamaya", 20.90, 21.52), ("başladı.", 21.52, 21.94),
    ("Esas", 22.18, 22.56), ("hikâye", 22.56, 23.08), ("şuymuş.", 23.08, 23.68), ("O", 23.78, 24.02), ("hafta", 24.02, 24.46), ("annesi", 24.46, 24.76),
    ("evi", 24.76, 24.94), ("terk", 24.94, 25.30), ("etmiş.", 25.30, 25.54), ("Babası", 25.72, 26.16), ("da", 26.16, 26.26), ("bu", 26.26, 26.38),
    ("durumla", 26.38, 26.70), ("baş", 26.70, 26.84), ("edememiş", 26.84, 27.32), ("ve", 27.32, 27.42), ("o", 27.42, 27.56), ("da", 27.56, 27.70),
    ("evi", 27.70, 27.82), ("terk", 27.82, 28.16), ("etmiş.", 28.16, 28.40), ("Ve", 28.40, 28.74), ("bu", 28.74, 29.04), ("öğrenci", 29.04, 29.54),
    ("evde", 29.54, 29.86), ("engelli", 29.86, 30.20), ("kardeşiyle", 30.20, 30.78), ("tek", 30.78, 30.96), ("başına", 30.96, 31.26), ("kalmış.", 31.26, 31.66),
    ("O", 33.66, 34.50), ("gün", 34.50, 34.62), ("şunu", 34.62, 34.78), ("anladım.", 34.78, 35.22), ("İnsanların", 35.30, 36.08), ("doğrularını", 36.08, 36.66),
    ("değil", 36.66, 36.84), ("de", 36.84, 37.04), ("algılarını", 37.04, 37.88), ("anladığımızda", 37.88, 38.60), ("insan", 38.60, 38.82), ("oluyoruz.", 38.82, 39.32),
    ("Ve", 40.08, 40.50), ("kendime", 40.50, 40.84), ("şunu", 40.84, 41.00), ("söyledim.", 41.00, 41.58), ("Karşındaki", 42.06, 42.48), ("insan", 42.48, 42.90),
    ("kim", 42.90, 43.18), ("olursa", 43.18, 43.60), ("olsun", 43.60, 43.86), ("gösterdiği", 43.86, 45.26), ("davranışın", 45.26, 45.80), ("arkasında", 45.80, 46.22),
    ("mutlaka", 46.22, 46.72), ("kendisine", 46.72, 47.46), ("göre", 47.46, 47.66), ("bir", 47.66, 47.86), ("gerekçe", 47.86, 48.36), ("vardır.", 48.36, 48.56),
    ("Bu", 49.10, 49.52), ("gerekçeyi", 49.52, 50.14), ("anlama", 50.14, 50.78), ("mücadelesi", 50.78, 51.68), ("aslında", 51.68, 52.16), ("insanlığın", 52.16, 53.46),
    ("mücadelesi", 53.46, 54.10), ("olmalı", 54.10, 54.44), ("diye", 54.44, 54.54), ("düşünüyorum.", 54.54, 54.96),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.38, "Bir gün [ders] anlatıyorum."),
    (1.5, 3.02, "En arka sırada [bir öğrenci] var."),
    (3.3, 4.9, "Başını sıraya koymuş ve [uyuyor.]"),
    (5.04, 6.22, "Durum [hoşuma gitmedi] tabii."),
    (6.28, 7.5, "[Saygısızlık] olarak gördüm."),
    (7.58, 9.08, "Ders bitti. Ders bittikten sonra"),
    (9.08, 10.8, "herkes çıkarken [merak ettim.]"),
    (10.96, 12.42, "[Gözleri kızarmış] bir şekilde"),
    (12.42, 14.22, "başını sıradan [kaldırdı.]"),
    (14.34, 16.68, "Geçerken dedim ki: \"[Zor bir hafta] mıydı?\""),
    (16.78, 18.86, "Hiçbir şey söylemedi. [Gözlerimin içine] baktı."),
    (18.88, 19.66, "Gözleri [sulandı.]"),
    (19.68, 21.94, "Sonra kendini tutamadı ve [ağlamaya başladı.]"),
    (22.18, 23.68, "[Esas hikâye] şuymuş:"),
    (23.78, 25.54, "O hafta [annesi evi terk etmiş.]"),
    (25.72, 28.4, "Babası da bu durumla baş edememiş, [o da evi terk etmiş.]"),
    (28.4, 31.66, "Ve bu öğrenci evde [engelli kardeşiyle] tek başına kalmış."),
    (33.66, 35.22, "O gün [şunu anladım:]"),
    (35.3, 37.04, "İnsanların doğrularını değil,"),
    (37.04, 39.32, "[algılarını] anladığımızda [insan] oluyoruz."),
    (40.08, 41.58, "Ve kendime şunu söyledim:"),
    (42.06, 43.86, "Karşındaki insan [kim olursa olsun,]"),
    (43.86, 46.22, "gösterdiği [davranışın arkasında]"),
    (46.22, 48.56, "mutlaka kendisine göre [bir gerekçe] vardır."),
    (49.1, 51.68, "Bu gerekçeyi [anlama] mücadelesi"),
    (51.68, 54.96, "aslında [insanlığın mücadelesi] olmalı diye düşünüyorum."),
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


GECISLER = [3.2, 6.22, 7.55, 10.9, 14.28, 16.75, 22.1, 28.38, 33.5, 39.9, 48.9]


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
for t0 in (0.15, 4.5, 6.5, 22.4, 29.6, 36.9, 44.2, 47.9, 53.0):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 1.2, 0, 1)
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
