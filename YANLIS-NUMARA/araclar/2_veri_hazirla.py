#!/usr/bin/env python3
"""YANLIŞ NUMARA — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Evde televizyon izleyen adamın ekranındaki canlı yayın: kızını arayan anne (stüdyoda) ile telefonu açan yanlış kişi.
Ses (iki kadın) hafifçe temizlenir; üstüne çok kısık, yumuşak efektler eklenir. Konuşmacılar perde + ses gömmeleriyle
ayrıldı (animasyon/js/cekimler.js: ANNE / ARANAN aralıkları); adam hiç konuşmaz. Hareket yakalama kullanılmaz.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 32.6           # video 33.5 sn; konuşma 32.0'da biter (sonraki erkek sesi yumuşakça kısılır)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("değiştirir", 0.30, 0.86), ("misiniz", 0.86, 1.06), ("sevgili", 1.06, 1.32), ("arkadaşlar", 1.32, 1.52), ("birsen", 1.58, 1.95),
    ("efendim", 2.20, 2.84), ("kızım", 3.12, 3.64), ("ben", 3.64, 3.76), ("televizyondayım", 3.76, 4.70), ("ne", 4.70, 4.82), ("olursun", 4.82, 5.22),
    ("dön", 5.22, 5.38), ("geriye", 5.38, 5.72), ("gel", 5.72, 5.94), ("kızım", 5.94, 6.22), ("yanlış", 6.68, 7.32), ("numara", 7.32, 7.66), ("kardeşim", 7.66, 8.08),
    ("yanlış", 8.20, 8.68), ("kişiyi", 8.68, 9.00), ("aradınız", 9.00, 9.40), ("birsen", 9.80, 10.42), ("değil", 10.42, 10.64), ("mi", 10.64, 10.76), ("bu", 10.76, 10.90),
    ("birsen", 11.06, 11.42), ("hangi", 11.42, 12.12), ("birsen", 12.12, 12.34), ("soy", 12.48, 12.64), ("ismi", 12.64, 12.92), ("ne", 12.92, 13.00), ("kardeşim", 13.00, 13.36),
    ("hanımefendi", 13.72, 14.26), ("bakın", 14.26, 14.40), ("sizin", 14.40, 14.74), ("numaranızı", 14.74, 15.60), ("anneniz", 15.60, 16.66), ("verdi", 16.66, 16.88), ("numarayı", 16.88, 17.38),
    ("bu", 17.48, 17.56), ("numara", 17.56, 17.90), ("size", 17.90, 18.14), ("ait", 18.14, 18.46), ("öleni", 18.92, 19.56), ("biliyor", 19.56, 19.80), ("musunuz", 19.80, 20.28),
    ("hanımefendi", 21.10, 21.74), ("öleni", 21.74, 22.10), ("ondört", 22.10, 22.24), ("onbeş", 22.24, 22.92), ("sene", 22.92, 23.24), ("oluyor", 23.24, 23.42), ("kardeşim", 23.42, 23.76),
    ("ama", 24.08, 24.22), ("bu", 24.22, 24.42), ("birsenin", 24.42, 24.82), ("şeysine", 24.82, 25.14), ("benzemiyor", 25.14, 25.56), ("kafaya", 25.60, 25.88),
    ("mı", 25.88, 26.00), ("indiniz", 26.00, 26.32), ("siz", 26.32, 26.54), ("gerizekalı", 27.26, 27.90), ("mısınız", 27.90, 28.24), ("bir", 28.68, 29.12), ("alın", 29.12, 29.32),
    ("arkadaşlar", 29.32, 29.44), ("telefonu", 29.44, 30.22), ("bir", 30.22, 30.30), ("dakika", 30.30, 30.50), ("alın", 30.50, 30.86), ("bir", 30.86, 31.14), ("dakika", 31.14, 31.36),
    ("bir", 31.36, 31.52), ("saniye", 31.52, 32.00),
]

# altyazı: [köşeli] kısımlar sarı · kanal adı yazılmaz
ALTYAZI = [
    (0.0, 1.55, "Değiştirir misiniz sevgili arkadaşlar?"),
    (1.55, 2.05, "[Birsen!]"),
    (2.1, 3.0, "Efendim?"),
    (3.05, 4.75, "Kızım, ben [televizyondayım]."),
    (4.75, 6.4, "Ne olursun, [dön geriye] gel kızım."),
    (6.6, 9.6, "[Yanlış numara] kardeşim. Yanlış kişiyi aradınız."),
    (9.7, 10.98, "[Birsen] değil mi bu?"),
    (11.0, 13.5, "Birsen? [Hangi Birsen?] Soy ismi ne kardeşim?"),
    (13.65, 16.0, "Hanımefendi bakın, sizin numaranızı"),
    (16.0, 18.6, "[anneniz] verdi. Bu numara size ait."),
    (18.85, 20.6, "[Öleni] biliyor musunuz?"),
    (21.0, 23.9, "Hanımefendi, öleni [14-15 sene] oluyor kardeşim."),
    (24.0, 25.58, "Ama bu Birsen'in şeysine [benzemiyor]."),
    (25.6, 26.9, "[Kafaya mı] indiniz siz?"),
    (27.1, 28.4, "Geri zekâlı mısınız?"),
    (28.55, 30.88, "Bir alın arkadaşlar [telefonu],"),
    (30.88, 32.3, "bir dakika, bir saniye."),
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


GECISLER = [3.0, 6.5, 9.6, 13.55, 18.7, 24.0, 28.45]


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
# kartlar / rozetler: yumuşak pop / çın
for t0 in (0.15, 7.3, 11.6, 22.4, 26.0):
    ekle(t0, pop(), 0.018)
# telefon bağlantısı açılır / kesilir: kısık çın
ekle(2.1, cin(1320, 0.5), 0.007)
ekle(30.9, cin(880, 0.6), 0.007)
# son: konuşma bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.5, 0, 1)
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
