#!/usr/bin/env python3
"""HZ. ZEKERİYYA — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hz. Zekeriyya'nın kıssası dış sesle anlatılır; peygamberler ve melek tasvir edilmez (nur ve isim madalyonu): Kudüs, soy ağacı, marangoz atölyesi, Beytülmakdis, Elisa ve küçük Meryem, mihrapta Tevrat, 99 yaşında dua ve Yahya müjdesi, iki ışıklı beşik, iftira, kovuklu ağaç ve Halep.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 59.3           # video 59.30 sn; anlatım 58.9'da biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Zekeriyya", 0.00, 0.58), ("aleyhisselam", 0.58, 1.40), ("İsrailoğullarına", 1.40, 2.36), ("gönderilen", 2.36, 2.86), ("bir", 2.86, 3.10), ("peygamberdi", 3.10, 3.84),
    ("Soyu", 3.96, 4.40), ("Süleyman", 4.40, 4.82), ("aleyhisselama", 4.82, 5.58), ("ulaşırdı", 5.58, 6.12), ("ve", 6.12, 6.54), ("Yahya", 6.54, 6.86),
    ("aleyhisselamın", 6.86, 7.74), ("babasıydı", 7.74, 8.38), ("Marangozluk", 8.42, 9.14), ("yaparak", 9.14, 9.50), ("geçinirdi", 9.50, 10.04), ("Kudüsteki", 10.24, 10.80),
    ("Beytülmakdiste", 10.80, 11.70), ("görev", 11.70, 11.98), ("yapan", 11.98, 12.26), ("din", 12.26, 12.46), ("büyüklerinden", 12.46, 13.10), ("biriydi", 13.10, 13.66),
    ("Allahu", 13.80, 14.30), ("Teala", 14.30, 14.62), ("onu", 14.62, 15.28), ("peygamber", 15.28, 15.88), ("olarak", 15.88, 16.12), ("görevlendirdi", 16.12, 16.86),
    ("Zekeriyya", 17.10, 17.74), ("aleyhisselam", 17.74, 18.60), ("İmranın", 18.62, 19.44), ("kızı", 19.44, 19.86), ("Elisa", 19.86, 20.48), ("ile", 20.48, 20.72),
    ("evlendi", 20.72, 21.24), ("Hazreti", 21.50, 22.02), ("Meryemin", 22.02, 22.44), ("teyzesi", 22.44, 22.92), ("olan", 22.92, 23.10), ("Elisa", 23.10, 23.64),
    ("Meryemi", 23.80, 24.54), ("büyüttü", 24.54, 25.04), ("Zekeriyya", 25.08, 25.84), ("Meryemin", 25.90, 26.52), ("hamisi", 26.52, 26.92), ("oldu", 26.92, 27.20),
    ("ve", 27.20, 27.72), ("ona", 27.72, 27.94), ("Tevratı", 27.94, 28.62), ("öğretti", 28.62, 29.10), ("99", 29.10, 29.72), ("yaşında", 29.72, 30.48),
    ("çocuğu", 30.48, 30.98), ("olmayan", 30.98, 31.42), ("Zekeriyya", 31.42, 31.94), ("aleyhisselam", 31.94, 32.76), ("Allahu", 32.78, 33.58), ("Tealaya", 33.58, 34.10),
    ("dua", 34.10, 34.32), ("etti", 34.32, 34.62), ("Allah", 34.82, 35.18), ("ona", 35.18, 35.44), ("Yahya", 35.44, 35.84), ("isminde", 35.84, 36.36),
    ("bir", 36.36, 36.58), ("oğul", 36.58, 37.00), ("müjdeledi", 37.00, 37.52), ("Bu", 37.64, 37.88), ("müjdeye", 37.88, 38.28), ("işaret", 38.28, 38.80),
    ("olarak", 38.80, 39.06), ("3", 39.06, 39.50), ("gün", 39.50, 39.76), ("konuşamadı", 39.76, 40.46), ("Yahya", 40.58, 41.04), ("aleyhisselam", 41.04, 41.84),
    ("doğduktan", 41.84, 42.44), ("6", 42.44, 42.66), ("ay", 42.66, 42.92), ("sonra", 42.92, 43.22), ("İsa", 43.22, 43.82), ("aleyhisselam", 43.82, 44.68),
    ("dünyaya", 44.68, 45.06), ("geldi", 45.06, 45.42), ("İsrailoğulları", 45.78, 46.60), ("İsa", 46.62, 47.26), ("aleyhisselamın", 47.26, 48.12), ("babasız", 48.12, 48.64),
    ("doğması", 48.64, 48.98), ("nedeniyle", 48.98, 49.58), ("Zekeriyya", 49.58, 50.60), ("aleyhisselama", 50.60, 51.46), ("iftira", 51.46, 51.88), ("attılar", 51.88, 52.26),
    ("Zekeriyya", 52.48, 53.12), ("kaçtı", 53.12, 53.70), ("ancak", 53.72, 54.36), ("bir", 54.36, 54.54), ("ağacın", 54.54, 55.02), ("içinde", 55.02, 55.22),
    ("saklanırken", 55.22, 56.00), ("bulundu", 56.00, 56.56), ("ve", 56.56, 56.92), ("şehit", 56.92, 57.32), ("edildi", 57.32, 57.70), ("Türbesi", 57.74, 58.34),
    ("Haleptedir", 58.34, 59.00),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.38, "[Zekeriyya] aleyhisselam,"),
    (1.4, 3.92, "[İsrailoğullarına] gönderilen bir peygamberdi."),
    (3.96, 6.08, "Soyu [Süleyman] aleyhisselama ulaşırdı"),
    (6.12, 8.34, "ve [Yahya] aleyhisselamın babasıydı."),
    (8.42, 10.16, "[Marangozluk] yaparak geçinirdi."),
    (10.24, 11.96, "Kudüs'teki [Beytülmakdis'te]"),
    (11.98, 13.75, "görev yapan [din büyüklerinden] biriydi."),
    (13.8, 15.26, "Allah-u Teâlâ onu"),
    (15.28, 17.05, "[peygamber] olarak görevlendirdi."),
    (17.1, 19.84, "Zekeriyya aleyhisselam, [İmran'ın kızı]"),
    (19.86, 21.45, "[Elisa] ile evlendi."),
    (21.5, 23.78, "Hazreti Meryem'in [teyzesi] olan Elisa,"),
    (23.8, 25.03, "Meryem'i [büyüttü]."),
    (25.08, 27.18, "Zekeriyya, Meryem'in [hamisi] oldu"),
    (27.2, 29.05, "ve ona [Tevrat'ı] öğretti."),
    (29.1, 31.4, "[99 yaşında] çocuğu olmayan"),
    (31.42, 34.76, "Zekeriyya aleyhisselam, Allah-u Teâlâ'ya [dua] etti."),
    (34.82, 37.58, "Allah ona [Yahya] isminde bir oğul müjdeledi."),
    (37.64, 40.5, "Bu müjdeye işaret olarak [3 gün] konuşamadı."),
    (40.58, 43.2, "Yahya aleyhisselam doğduktan [6 ay] sonra"),
    (43.22, 45.7, "[İsa] aleyhisselam dünyaya geldi."),
    (45.78, 48.62, "İsrailoğulları, İsa aleyhisselamın [babasız]"),
    (48.64, 52.43, "doğması nedeniyle Zekeriyya aleyhisselama [iftira] attılar."),
    (52.48, 54.34, "Zekeriyya kaçtı, ancak"),
    (54.36, 56.54, "bir [ağacın içinde] saklanırken bulundu"),
    (56.56, 57.7, "ve [şehit] edildi."),
    (57.74, 59.2, "Türbesi [Halep'tedir]."),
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


GECISLER = [3.93, 8.36, 10.18, 13.75, 17.05, 21.45, 25.03, 29.05, 34.76, 37.58, 40.5, 45.7, 52.43, 57.72]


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
for t0 in (0.35, 1.6, 3.15, 4.4, 5.2, 6.54, 7.75, 8.6, 10.35, 18.6, 21.9, 24.3, 26.5, 27.95, 29.2, 34.1, 35.44, 36.9, 38.2, 38.65, 39.1, 39.4, 39.8, 40.6, 43.25, 51.45, 56.95, 58.2):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.4, 0, 1)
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
