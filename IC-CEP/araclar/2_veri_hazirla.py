#!/usr/bin/env python3
"""İÇ CEP — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Nurullah maaş hesabı açtırmaya bankaya gider. Görevli abla 'İşcep kullanıyor musun?' diye sorunca Nurullah önemli bir evrak verildiğini sanır: 'Abla, iç cebe koyacağım da… bu yırtık!' Abla: 'Deli misin sen? Mobil bankacılığı soruyorum!' Piksel referans videosunun retro oyun görünümünde: izometrik kafe, banka şubesi ve tır sahneleri, üstte ANLAŞMA ve İŞLEM göstergeleri, mor ara kart, yırtık cep yakın çekimi, kutulu altyazı. Ablanın sözlerini anlatıcı söylediği için onun ağzı kapalı, sözleri balonda.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 57.2           # video 57.26 sn; son söz 56.86'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Şimdi", 0.00, 0.14), ("günlerden", 0.14, 0.86), ("bir", 0.86, 0.98), ("gün", 0.98, 1.16), ("gittim", 1.16, 1.56), ("iş", 1.56, 1.84),
    ("bankasına", 1.84, 2.68), ("sanayi", 2.86, 3.50), ("şubesine", 3.50, 3.92), ("Orada", 4.48, 5.00), ("bir", 5.00, 5.16), ("tane", 5.16, 5.28),
    ("Serpil", 5.28, 5.82), ("miydi", 5.82, 6.08), ("Serda", 6.16, 6.62), ("mıydı", 6.62, 6.88), ("bir", 6.88, 7.00), ("abla", 7.00, 7.24),
    ("Dedim", 7.42, 7.74), ("abla", 7.74, 7.88), ("bana", 7.88, 8.14), ("bir", 8.14, 8.32), ("tane", 8.32, 8.48), ("hesap", 8.48, 8.86),
    ("açar", 8.86, 9.14), ("mısın", 9.14, 9.40), ("O", 10.32, 10.84), ("bizim", 10.84, 11.20), ("Erdal", 11.20, 11.56), ("abi", 11.56, 11.70),
    ("var", 11.70, 11.88), ("dedi", 11.88, 12.02), ("Ondan", 12.14, 12.34), ("şoför", 12.34, 13.38), ("olarak", 13.38, 13.60), ("yola", 13.60, 13.90),
    ("gideceğim", 13.90, 14.18), ("Maaş", 14.28, 14.54), ("hesabı", 14.54, 14.88), ("açtırmaya", 14.88, 15.28), ("gittim", 15.28, 15.66), ("Dedi", 16.48, 17.00),
    ("tabii", 17.00, 17.24), ("hemen", 17.24, 17.42), ("kimliğimizi", 17.42, 18.06), ("alayım", 18.06, 18.36), ("Aldı", 18.50, 19.00), ("kimliğimi", 19.00, 19.46),
    ("işlemlerimi", 19.46, 20.06), ("yaptı", 20.06, 20.40), ("Bir", 21.66, 22.18), ("baktım", 22.18, 22.56), ("işte", 22.56, 22.74), ("bir", 22.74, 23.38),
    ("iki", 23.38, 23.58), ("üç", 23.58, 23.76), ("dakika", 23.76, 23.94), ("sürdü", 23.94, 24.38), ("İmzamı", 24.44, 24.82), ("imza", 24.82, 25.06),
    ("attı", 25.06, 25.38), ("Ancak", 25.38, 26.00), ("bu", 26.00, 26.18), ("arada", 26.18, 26.42), ("da", 26.42, 26.64), ("beni", 26.64, 26.82),
    ("iş", 26.82, 28.00), ("bankasının", 28.00, 28.64), ("bu", 28.64, 28.98), ("mobil", 28.98, 29.40), ("bankacılık", 29.40, 29.96), ("var", 29.96, 30.14),
    ("ya", 30.14, 30.28), ("Ona", 30.34, 30.52), ("yönlendirmeye", 30.52, 31.24), ("çalışıyor", 31.24, 31.78), ("Dedi", 32.08, 32.68), ("ki", 32.68, 33.02),
    ("işcep", 33.02, 33.58), ("kullanıyor", 33.58, 34.10), ("musun", 34.10, 34.28), ("Nurullah", 34.28, 34.74), ("ben", 34.74, 34.96), ("Ben", 35.72, 36.32),
    ("dedim", 36.32, 36.52), ("herhalde", 36.52, 36.84), ("mühim", 36.84, 37.18), ("bir", 37.18, 37.30), ("evrak", 37.30, 37.58), ("vereceğim", 37.58, 38.30),
    ("hani", 38.30, 38.46), ("kaybetmek", 38.46, 39.10), ("diye", 39.10, 39.40), ("Dedim", 40.30, 40.90), ("abla", 40.90, 41.28), ("dedim", 41.28, 41.52),
    ("işcep", 41.52, 41.94), ("kullanacaksın", 41.94, 42.46), ("da", 42.46, 42.64), ("Yırttı", 43.02, 43.62), ("Nurullah", 46.54, 47.14), ("ben", 47.14, 47.34),
    ("dedim", 47.34, 47.56), ("sen", 47.56, 47.88), ("ne", 47.88, 48.10), ("yapıyorsun", 48.10, 48.42), ("Deli", 49.64, 50.24), ("misin", 50.24, 50.36),
    ("sen", 50.36, 50.66), ("gibi", 50.66, 50.86), ("Ben", 51.02, 51.32), ("onu", 51.32, 51.52), ("sormuyorum", 51.52, 52.02), ("Mobil", 52.06, 52.28),
    ("bankacılık", 52.28, 52.88), ("mı", 52.88, 53.02), ("yapacaksın", 53.02, 53.24), ("Bunların", 55.38, 56.00), ("hepsi", 56.00, 56.34), ("yaşayabiliyor", 56.34, 56.86),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 3.95, "Şimdi günlerden bir gün gittim bankaya, sanayi şubesine."),
    (4.48, 7.3, "Orada bir tane Serpil miydi, Serda mıydı bir abla."),
    (7.42, 9.6, "Dedim: \"Abla, bana bir tane hesap açar mısın?\""),
    (10.32, 12.08, "Bizim Erdal abi var ya,"),
    (12.14, 14.2, "onda şoför olarak yola gideceğim."),
    (14.28, 15.9, "Maaş hesabı açtırmaya gittim."),
    (16.48, 18.42, "Dedi: \"Tabii, hemen kimliğinizi alayım.\""),
    (18.5, 20.6, "Aldı kimliğimi, işlemlerimi yaptı."),
    (21.66, 24.4, "Bir baktım, işte bir iki üç dakika sürdü."),
    (24.44, 25.38, "İmzamı attım."),
    (25.4, 28.62, "Ancak bu arada beni bankanın"),
    (28.64, 31.9, "bu mobil bankacılık var ya, ona yönlendirmeye çalışıyor."),
    (32.08, 35.2, "Dedi ki: \"İşcep kullanıyor musun, Nurullah Bey?\""),
    (35.72, 39.6, "Ben dedim herhalde mühim bir evrak vereceğim, hani kaybetmeyeyim diye."),
    (40.3, 42.64, "Dedim: \"Abla, iç cebe koyacağım da..."),
    (42.66, 44.2, "...bu yırtık!\""),
    (46.54, 48.6, "\"Nurullah Bey,\" dedi, \"sen ne yapıyorsun?\""),
    (49.64, 51.0, "\"Deli misin sen?\" gibi."),
    (51.02, 53.6, "\"Ben onu sormuyorum, mobil bankacılık mı kullanıyorsun?\""),
    (55.38, 57.1, "Bunların hepsi yaşanabiliyor."),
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


GECISLER = [1.9, 4.42, 7.33, 10.1, 14.22, 16.45, 21.6, 25.4, 31.95, 35.6, 40.2, 43.0, 46.45, 51.0, 54.9]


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
for t0 in (2.0, 12.3, 14.3, 16.6, 24.4, 32.1, 36.0, 43.5, 46.6, 49.6, 51.1):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.25, 0, 1)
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
