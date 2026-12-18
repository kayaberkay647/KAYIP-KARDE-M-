#!/usr/bin/env python3
"""LALE BAHÇESİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Bir sürü dostu olduğunu söyleyen oğlunu baba sınar: çuvala bir koç koyup oğlunu gece dostlarının kapısına gönderir, "birini öldürdüm" desin. Hiçbir kapı açılmaz; yalnız babanın dostu, lale bahçeli yaşlı adam hiçbir şey sormadan çuvalı bahçesine gömer. Ertesi gün caminin avlusunda iki tokat yer ve gülümser: "Biz birkaç tokada lale bahçesini bozmayız."
Tek erkek anlatıcı: oğul, baba, kapıdaki dost ve yaşlı adam yalnız kendi sözlerinde konuşur. Görüntü tamamen bizim tarzımızla baştan çizildi; kaynak animasyonun görselleri kullanılmadı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 58.6           # video 62.0 sn; son söz 58.12'de biter; ardından gelen 'videoyu yolla' çağrısı kesildi (ses 58.14'te susturulur)
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Gece", 0.00, 0.20), ("yarısı", 0.20, 0.40), ("kapını", 0.40, 0.74), ("çalıp", 0.74, 1.04), ("birini", 1.04, 1.52), ("öldürdü", 1.52, 1.94),
    ("Bana", 2.02, 2.36), ("yardım", 2.36, 2.72), ("et", 2.72, 2.88), ("diyen", 2.88, 3.26), ("birine", 3.26, 3.58), ("kapını", 3.58, 3.84),
    ("açar", 3.84, 4.14), ("mıydı", 4.14, 4.38), ("Genç", 4.44, 4.90), ("adam", 4.90, 5.00), ("babasına", 5.00, 5.48), ("kafa", 5.48, 5.76),
    ("tutar", 5.76, 6.04), ("Benim", 6.10, 6.48), ("bir", 6.48, 6.66), ("sürü", 6.66, 6.90), ("dostum", 6.90, 7.26), ("var", 7.26, 7.38),
    ("baba", 7.38, 7.60), ("Baba", 7.78, 8.16), ("gülümser", 8.16, 8.60), ("Dost", 8.78, 9.24), ("dediğin", 9.24, 9.56), ("bir", 9.56, 9.70),
    ("tane", 9.70, 9.94), ("olur", 9.94, 10.18), ("oğlum", 10.18, 10.38), ("Gel", 10.60, 10.88), ("sınıyalım", 10.88, 11.50), ("Baba", 11.58, 11.86),
    ("bir", 11.86, 12.12), ("koç", 12.12, 12.42), ("keser", 12.42, 12.78), ("çuvala", 12.78, 13.24), ("koyar", 13.24, 13.42), ("Bu", 13.52, 13.84),
    ("gece", 13.84, 14.02), ("dostlarının", 14.02, 14.62), ("kapısını", 14.62, 15.00), ("çal", 15.00, 15.20), ("De", 15.32, 15.60), ("ki", 15.60, 15.70),
    ("başım", 15.78, 16.26), ("belada", 16.26, 16.58), ("Birini", 16.76, 17.26), ("öldür", 17.26, 17.58), ("İlk", 17.62, 18.10), ("kapı", 18.10, 18.30),
    ("Gece", 18.40, 18.88), ("gece", 18.88, 18.98), ("beni", 18.98, 19.18), ("belaya", 19.18, 19.54), ("bulaştırma", 19.54, 20.04), ("İkincisi", 20.22, 20.78),
    ("kapıyı", 20.78, 21.18), ("yüzüne", 21.18, 21.52), ("çal", 21.52, 21.72), ("Üçüncüsü", 22.24, 22.80), ("ışığı", 22.80, 23.18), ("söndür", 23.18, 23.46),
    ("Hiçbir", 23.60, 24.16), ("kapı", 24.16, 24.50), ("açılmaz", 24.50, 24.86), ("Şimdi", 25.06, 25.46), ("benim", 25.46, 25.70), ("dostum", 25.70, 26.08),
    ("Lale", 26.26, 26.82), ("bahçeli", 26.82, 27.24), ("değil", 27.24, 27.40), ("Yaşlı", 27.52, 28.00), ("adam", 28.00, 28.20), ("hiçbir", 28.20, 28.48),
    ("şey", 28.48, 28.70), ("sormaz", 28.70, 29.24), ("Gir", 29.24, 29.58), ("evladım", 29.58, 29.96), ("Ye", 30.16, 30.42), ("yat", 30.60, 30.94),
    ("dinle", 31.08, 31.42), ("O", 31.52, 31.74), ("gece", 31.74, 31.94), ("lale", 31.94, 32.34), ("bahçesine", 32.34, 32.84), ("bir", 32.84, 33.00),
    ("çukur", 33.00, 33.30), ("kazar", 33.30, 33.54), ("çuvalı", 33.72, 34.18), ("gömer", 34.18, 34.44), ("üstüne", 34.56, 35.04), ("de", 35.04, 35.14),
    ("lale", 35.14, 35.46), ("diker", 35.46, 35.72), ("Baba", 35.88, 36.28), ("sınav", 36.42, 36.98), ("daha", 36.98, 37.08), ("bitmedi", 37.08, 37.50),
    ("Yarın", 37.62, 38.12), ("herkesin", 38.12, 38.60), ("önünde", 38.60, 38.84), ("ona", 38.84, 39.08), ("bir", 39.08, 39.28), ("tokat", 39.28, 39.58),
    ("atacaksın", 39.58, 39.90), ("Cami", 40.20, 40.56), ("avlusu", 40.56, 41.00), ("Adam", 41.04, 41.38), ("abdest", 41.38, 41.76), ("alıyor", 41.76, 42.06),
    ("Şak", 42.24, 42.74), ("Adam", 42.82, 43.22), ("döner", 43.22, 43.56), ("tebessüm", 43.68, 44.36), ("eder", 44.36, 44.56), ("Bir", 44.64, 45.00),
    ("tokat", 45.00, 45.34), ("daha", 45.34, 45.46), ("Adam", 45.64, 46.00), ("gence", 46.00, 46.32), ("eğilir", 46.32, 46.74), ("Evlat", 46.96, 47.40),
    ("git", 47.46, 47.84), ("babana", 47.84, 48.16), ("selam", 48.16, 48.54), ("söyle", 48.54, 48.70), ("Biz", 48.88, 49.16), ("öyle", 49.16, 49.32),
    ("birkaç", 49.32, 49.82), ("tokada", 49.82, 50.12), ("lale", 50.12, 50.40), ("bahçesini", 50.40, 50.88), ("bozmayız", 50.88, 51.38), ("Bak", 51.54, 51.84),
    ("dost", 51.90, 52.34), ("sırrını", 52.34, 53.02), ("döndüğü", 53.02, 53.46), ("toprağa", 53.46, 53.82), ("bir", 53.82, 54.00), ("tokat", 54.00, 54.32),
    ("yiyince", 54.32, 54.74), ("kazmıyor", 54.74, 55.20), ("Senin", 55.38, 55.96), ("lale", 55.96, 56.32), ("bahçeni", 56.32, 56.72), ("bozmayacak", 56.72, 57.26),
    ("bir", 57.26, 57.42), ("dostun", 57.42, 57.78), ("var", 57.78, 57.96), ("mı", 57.96, 58.12),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.94, "Gece yarısı kapını çalıp \"Birini öldürdüm,"),
    (2.02, 4.38, "bana yardım et\" diyen birine [kapını açar mıydın?]"),
    (4.44, 6.04, "Genç adam babasına [kafa tutar:]"),
    (6.1, 7.6, "\"Benim bir sürü [dostum] var baba.\""),
    (7.78, 8.6, "Baba [gülümser.]"),
    (8.78, 10.38, "\"Dost dediğin [bir tane] olur oğlum."),
    (10.6, 11.5, "Gel, [sınayalım.\"]"),
    (11.58, 13.42, "Baba bir koç keser, [çuvala] koyar."),
    (13.52, 15.2, "\"Bu gece dostlarının [kapısını çal.]"),
    (15.32, 17.58, "De ki: Başım belada, [birini öldürdüm.\"]"),
    (17.62, 18.3, "[İlk kapı:]"),
    (18.4, 20.04, "\"Gece gece beni [belaya bulaştırma!\"]"),
    (20.22, 21.72, "İkincisi [kapıyı] yüzüne çarpar."),
    (22.24, 23.46, "Üçüncüsü [ışığı] söndürür."),
    (23.6, 24.86, "Hiçbir kapı [açılmaz.]"),
    (25.06, 27.4, "\"Şimdi benim dostuma git: [lale bahçeliye.\"]"),
    (27.52, 29.24, "Yaşlı adam [hiçbir şey sormaz:]"),
    (29.24, 29.96, "\"Gir evladım."),
    (30.16, 31.42, "Ye, yat, [dinlen.\"]"),
    (31.52, 33.6, "O gece lale bahçesine [bir çukur] kazar,"),
    (33.6, 35.72, "çuvalı gömer, [üstüne de lale diker.]"),
    (35.88, 37.5, "Baba: \"Sınav [daha bitmedi.]"),
    (37.62, 39.9, "Yarın herkesin önünde ona [bir tokat] atacaksın.\""),
    (40.2, 41.0, "[Cami avlusu.]"),
    (41.04, 42.06, "Adam [abdest] alıyor."),
    (42.24, 42.74, "[Şak!]"),
    (42.82, 44.56, "Adam döner, [tebessüm eder.]"),
    (44.64, 45.46, "Bir tokat [daha.]"),
    (45.64, 46.74, "Adam gence [eğilir:]"),
    (46.96, 48.7, "\"Evlat, git babana [selam söyle.]"),
    (48.88, 51.38, "Biz öyle birkaç tokada [lale bahçesini bozmayız.\"]"),
    (51.54, 55.2, "Bak, dost [sırrını gömdüğü toprağı] bir tokat yiyince kazmaz."),
    (55.38, 58.12, "Senin [lale bahçeni] bozmayacak bir dostun var mı?"),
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


GECISLER = [4.42, 7.7, 11.55, 13.48, 17.6, 20.15, 22.15, 23.55, 25.0, 27.48, 31.48, 35.82, 40.12, 42.2, 44.6, 46.9, 51.48, 55.3]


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
for t0 in (0.15, 9.5, 12.6, 21.2, 24.2, 42.3, 44.75, 56.0):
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
