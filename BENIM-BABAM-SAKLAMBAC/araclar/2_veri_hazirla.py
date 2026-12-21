#!/usr/bin/env python3
"""BENİM BABAM (SAKLAMBAÇ) — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Berber dükkânında sırasını bekleyen Sabri babasını anlatır: başını hiç okşamamış, sevgisini hep gizlemiş, 'evin bütün işlerini yaparmış' (anasına 'kalk yemek yap', çocuklara 'kalk ortalığı süpür' diyerek). Tıraş eden berber 'eskiler yufka yüreklidir' der, kendi babasının gönül almak için oyun oynadığını anlatır. Sabri'nin babası da 'saklambaç oynarmış': çocukları odaya kilitler, yalandan bulamazmış, iki üç gün aç susuz kalırlarmış. Piksel referans videosunun retro oyun görünümünde: izometrik berber dükkânı, sıcak tonlu eski ev anıları, üstte hep %0 kalan ŞEFKAT ve berberin artan ŞAŞKINLIK göstergesi, mor SAKLAMBAÇ kartı. İki konuşmacının sesleri perdeden ayrıldı; her birinin ağzı yalnız kendi sözlerinde, anıdaki babanınki yalnız kendi sözlerinde oynar.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 64.0           # video 64.27 sn; son söz 63.22'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Benim", 0.00, 0.18), ("babam", 0.18, 0.56), ("benim", 0.58, 1.00), ("başımı", 1.00, 1.32), ("bir", 1.32, 1.50), ("kez", 1.50, 1.72),
    ("olsun", 1.72, 1.86), ("okşamamıştır", 1.86, 2.56), ("öyle", 2.60, 2.70), ("bir", 2.70, 2.84), ("babaydı", 2.84, 3.24), ("Sevgisini", 3.64, 4.08),
    ("asla", 4.08, 4.46), ("göstermezdi", 4.46, 5.22), ("Hep", 5.26, 5.66), ("gizlerdi", 5.66, 6.22), ("yani", 6.22, 6.42), ("Ama", 6.90, 7.22),
    ("yani", 7.22, 7.40), ("bakışlarından", 7.40, 8.08), ("anlardın", 8.08, 8.56), ("değil", 8.56, 8.70), ("mi", 8.70, 8.76), ("Yok", 8.96, 9.16),
    ("bakışlarından", 9.22, 9.76), ("da", 9.76, 9.90), ("anlamazdım", 9.90, 10.44), ("İyice", 11.00, 11.44), ("gizlerdi", 11.44, 11.88), ("kimse", 11.90, 12.06),
    ("hiçbir", 12.06, 12.26), ("şey", 12.26, 12.44), ("anlamazdı", 12.44, 12.88), ("Benim", 14.06, 14.50), ("babam", 14.50, 14.84), ("çok", 14.84, 14.96),
    ("fedakâr", 14.96, 15.50), ("bir", 15.50, 15.62), ("adamdı", 15.62, 15.96), ("Bizim", 16.10, 16.44), ("için", 16.44, 16.66), ("neler", 16.66, 17.04),
    ("yapardı", 17.04, 17.40), ("Ne", 17.44, 17.54), ("yapardı", 17.54, 17.88), ("yani", 17.88, 18.06), ("sizin", 18.06, 18.30), ("için", 18.30, 18.54),
    ("mesela", 18.54, 18.80), ("Ben", 18.98, 19.12), ("merak", 19.12, 19.40), ("ettim", 19.40, 19.72), ("de", 19.72, 19.84), ("Evin", 19.94, 20.22),
    ("bütün", 20.22, 20.32), ("işlerini", 20.32, 20.76), ("yapardı", 20.76, 21.18), ("baba", 21.18, 21.36), ("Ya", 21.52, 21.60), ("eskiler", 21.60, 22.00),
    ("öyle", 22.00, 22.18), ("yufka", 22.40, 22.66), ("yüreklidir", 22.66, 23.14), ("biliyor", 23.14, 23.38), ("musun", 23.38, 23.62), ("Tabi", 23.76, 23.88),
    ("canım", 23.88, 24.10), ("anama", 24.22, 24.50), ("derdi", 24.50, 24.70), ("kalk", 24.78, 24.90), ("yemek", 24.90, 25.16), ("yapalım", 25.16, 25.34),
    ("Yemek", 25.56, 25.94), ("yapalım", 25.94, 26.16), ("karnımız aç", 26.22, 26.56), ("derdi", 26.56, 26.88), ("Bize", 26.88, 27.68), ("derdi", 27.68, 27.84),
    ("kalk", 27.88, 27.98), ("ortalığı", 27.98, 28.38), ("süpür", 28.38, 28.60), ("lan", 28.60, 28.72), ("Derdi", 31.06, 31.56), ("ortalık", 31.56, 32.06),
    ("tertemiz", 32.06, 32.44), ("olurdu", 32.44, 32.76), ("Nur", 32.78, 32.90), ("içinde", 32.90, 33.08), ("yatsın", 33.08, 33.34), ("düzen", 33.38, 33.64),
    ("sahibiydi", 33.64, 34.12), ("Benim", 34.32, 34.82), ("babam", 34.82, 35.32), ("da", 35.32, 35.42), ("kızardı", 35.42, 35.86), ("zaman", 35.86, 36.18),
    ("zaman", 36.18, 36.44), ("bana", 36.44, 36.82), ("Sonra", 36.98, 37.32), ("dayanamazdı", 37.32, 38.12), ("Sonra", 38.14, 38.50), ("hemen", 38.50, 38.86),
    ("bizimle", 38.86, 39.36), ("böyle", 39.36, 39.48), ("oyunlar", 39.48, 40.10), ("oynardı", 40.10, 40.52), ("şakalar", 40.66, 41.10), ("filan", 41.10, 41.48),
    ("yapardı", 41.48, 41.94), ("Gönlümüzü", 42.08, 42.58), ("alırdı", 42.58, 43.02), ("He", 43.20, 43.32), ("benim", 43.42, 43.66), ("babam", 43.66, 43.92),
    ("da", 43.92, 44.00), ("öyleydi", 44.00, 44.32), ("Bizi", 44.70, 45.20), ("böyle", 45.20, 45.32), ("çok", 45.32, 45.52), ("azarladığı", 45.52, 46.10),
    ("zaman", 46.10, 46.28), ("gönlümüz", 46.38, 46.86), ("olsun", 46.86, 46.96), ("diye", 46.96, 47.12), ("bizimle", 47.12, 47.40), ("saklambaç", 47.40, 47.94),
    ("oynardı", 47.94, 48.24), ("Hah", 48.34, 48.42), ("bak", 48.50, 48.82), ("gördün", 48.82, 49.22), ("mü", 49.22, 49.32), ("Saklambaç", 49.48, 49.98),
    ("oynuyormuş", 49.98, 50.44), ("çocuklar", 50.44, 50.94), ("He", 50.94, 51.14), ("bizi", 51.14, 51.28), ("kilitlerdi", 51.28, 51.78), ("bir", 51.78, 51.90),
    ("odaya", 51.90, 52.20), ("Yalandan", 53.90, 54.40), ("da", 54.40, 54.48), ("bizi", 54.48, 54.68), ("bulmazdı", 54.68, 55.20), ("böyle", 55.20, 55.30),
    ("Oyun", 55.38, 55.60), ("olsun", 55.60, 55.80), ("yani", 55.80, 56.02), ("bizi", 56.02, 56.26), ("bulmasın", 56.26, 56.76), ("diye", 56.76, 56.86),
    ("Biz", 56.88, 57.60), ("bazen", 57.60, 58.00), ("iki", 58.00, 58.16), ("gün", 58.16, 58.38), ("üç", 58.42, 58.54), ("gün", 58.54, 58.72),
    ("orada", 58.72, 58.90), ("aç", 58.90, 59.10), ("susuz", 59.10, 59.40), ("kalırdık", 59.40, 59.86), ("Çok", 61.08, 61.46), ("oyunbaz", 61.46, 61.84),
    ("adamdı", 61.84, 62.22), ("ya", 62.22, 62.30), ("nur", 62.32, 62.46), ("içinde", 62.46, 62.70), ("yatsın", 62.70, 63.08), ("ya", 63.08, 63.22),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.7, "Benim babam, benim başımı"),
    (1.72, 3.5, "bir kez olsun okşamamıştır, öyle bir babaydı."),
    (3.64, 5.24, "Sevgisini asla göstermezdi."),
    (5.26, 6.8, "Hep gizlerdi yani."),
    (6.9, 8.86, "Ama yani bakışlarından anlardın, değil mi?"),
    (8.96, 10.8, "Yok, bakışlarından da anlamazdım."),
    (11.0, 13.4, "İyice gizlerdi, kimse hiçbir şey anlamazdı."),
    (14.06, 16.0, "Benim babam çok fedakâr bir adamdı."),
    (16.1, 17.42, "Bizim için neler yapardı..."),
    (17.44, 19.86, "Ne yapardı yani sizin için mesela? Ben merak ettim de."),
    (19.94, 21.46, "Evin bütün işlerini yapardı."),
    (21.52, 23.7, "Ya eskiler öyle, yufka yüreklidir, biliyor musun?"),
    (23.76, 25.5, "Tabii canım. Anama derdi: \"Kalk, yemek yap!\""),
    (25.56, 26.86, "\"Yemek yap, karnımız aç\" derdi."),
    (26.88, 29.4, "Bize derdi: \"Kalk, ortalığı süpür lan!\""),
    (31.06, 32.76, "Derdi, ortalık tertemiz olurdu."),
    (32.78, 34.2, "Nur içinde yatsın, düzen sahibiydi."),
    (34.32, 36.9, "Benim babam da kızardı zaman zaman bana."),
    (36.98, 38.12, "Sonra dayanamazdı."),
    (38.14, 40.1, "Sonra hemen bizimle böyle oyunlar oynardı,"),
    (40.12, 42.0, "şakalar filan yapardı."),
    (42.08, 43.12, "Gönlümüzü alırdı."),
    (43.2, 44.6, "He, benim babam da öyleydi."),
    (44.7, 46.3, "Bizi böyle çok azarladığı zaman,"),
    (46.38, 48.28, "gönlümüz olsun diye bizimle saklambaç oynardı."),
    (48.34, 50.92, "Hah, bak gördün mü? Saklambaç oynuyormuş çocuklar."),
    (50.94, 53.0, "He, bizi kilitlerdi bir odaya."),
    (53.9, 55.36, "Yalandan da bizi bulmazdı böyle."),
    (55.38, 56.86, "Oyun olsun yani, bizi bulmasın diye."),
    (56.88, 60.4, "Biz bazen iki gün, üç gün orada aç susuz kalırdık."),
    (61.08, 63.6, "Çok oyunbaz adamdı ya, nur içinde yatsın ya."),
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


GECISLER = [3.4, 6.6, 8.9, 10.9, 13.9, 17.42, 19.9, 21.5, 23.7, 26.88, 31.0, 34.3, 38.1, 43.1, 47.3, 48.3, 50.94, 53.8, 56.9, 60.9]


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
for t0 in (4.2, 11.6, 15.0, 22.4, 24.8, 27.9, 31.6, 40.0, 47.35, 52.0, 54.6, 58.6):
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
