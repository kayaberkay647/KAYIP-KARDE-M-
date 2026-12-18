#!/usr/bin/env python3
"""İSTİHBARAT — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sahnedeki komedyen 'istihbaratım' lafını dilinden düşürmeyen hâlini anlatıyor: İstanbul otobüsünde rampada takograf kartı değiştiren şoför, geri kayan otobüs, gece tıra yapışan araç, panikle bağırırken ağzından kaçan 'ben jandarma istihbaratım' ve onu köşeye çeken bir numaradaki yolcunun aslında albay çıkması.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 102.6           # video 103.7 sn; son söz 100.8'de biter, ardından kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Bu", 0.00, 0.24), ("istihbarat", 0.24, 0.92), ("lafımı", 0.92, 1.20), ("dilime", 1.20, 1.74), ("bir", 1.74, 1.88), ("doladım,", 1.88, 2.24),
    ("bir", 2.38, 2.52), ("doladım", 2.52, 2.90), ("sağda", 2.90, 3.26), ("solda", 3.26, 3.54), ("istihbaratım", 3.54, 4.04), ("diye", 4.04, 4.18),
    ("geziyorum.", 4.18, 4.58), ("Başıma", 7.16, 7.72), ("iş", 7.72, 7.84), ("alacağım", 7.84, 8.18), ("artık.", 8.18, 8.42), ("Bir", 8.84, 9.40),
    ("gün", 9.40, 9.58), ("oradan", 9.58, 9.94), ("İstanbul", 9.94, 11.12), ("'a", 11.12, 11.36), ("geliyoruz", 11.36, 11.64), ("otobüste.", 11.64, 12.14),
    ("Pardon", 12.26, 12.56), ("bir", 12.56, 12.74), ("su", 12.74, 12.90), ("içeyim.", 12.90, 13.22), ("İstanbul", 13.28, 13.56), ("'a", 13.56, 13.84),
    ("geliyoruz", 13.84, 14.08), ("otobüste.", 14.08, 14.54), ("Otobüste", 16.96, 17.52), ("bir", 17.52, 17.62), ("sıkıntı", 17.62, 18.04), ("var.", 18.04, 18.16),
    ("Otobüs", 18.38, 18.94), ("bir", 18.94, 19.06), ("türlü", 19.06, 19.30), ("gitmiyor.", 19.30, 19.62), ("Yavaş", 19.80, 20.32), ("yavaş.", 20.32, 20.66),
    ("Çerkeş", 21.02, 21.58), ("'in", 21.58, 21.68), ("oralara", 21.68, 22.02), ("bir", 22.02, 22.14), ("yere", 22.14, 22.28), ("geldik.", 22.28, 22.76),
    ("Rampada", 23.00, 23.56), ("otobüsü", 23.56, 23.92), ("şöyle", 23.92, 24.16), ("durdurdu", 24.16, 24.62), ("şoför.", 24.62, 24.96), ("Takoğraftan", 25.48, 26.04),
    ("ehliyeti", 26.04, 26.40), ("değiştiriyor.", 26.40, 26.86), ("Namussuzun", 27.44, 27.96), ("yaptığı", 27.96, 28.34), ("suç", 28.34, 28.70), ("bir", 28.70, 29.26),
    ("de", 29.26, 29.38), ("ehliyeti", 29.38, 29.78), ("rampada", 29.78, 30.38), ("değiştiriyor", 30.38, 30.84), ("takoğrafı.", 30.84, 31.32), ("Otobüs", 31.46, 31.98),
    ("geri", 31.98, 32.14), ("geri", 32.14, 32.28), ("gitmeye", 32.28, 32.60), ("başladı.", 32.60, 32.92), ("Abi", 34.00, 34.52), ("dedim", 34.52, 34.70),
    ("otobüs", 34.70, 35.02), ("geri", 35.02, 35.18), ("geri", 35.18, 35.32), ("gidiyor", 35.32, 35.60), ("dedim.", 35.60, 35.76), ("Ne", 35.90, 36.08),
    ("diyorsun", 36.08, 36.24), ("ya", 36.24, 36.36), ("sen", 36.36, 36.54), ("dedim.", 36.54, 36.72), ("Vallahi", 36.86, 37.12), ("abi", 37.12, 37.32),
    ("dedim.", 37.32, 37.54), ("Vitesi", 37.88, 38.40), ("taktı", 38.40, 38.66), ("devam", 38.66, 38.88), ("etti.", 38.88, 39.12), ("Üç", 39.80, 40.32),
    ("numarada", 40.32, 40.66), ("oturuyorum", 40.66, 40.98), ("benden", 40.98, 41.22), ("sağda.", 41.22, 41.62), ("Mesajlaşıyorum", 42.40, 42.92), ("gece", 42.92, 43.10),
    ("bir", 43.10, 43.32), ("buçuk", 43.32, 43.64), ("iki.", 43.64, 43.80), ("Bir", 44.04, 44.56), ("numaradaki", 44.56, 45.08), ("bir", 45.08, 45.24),
    ("bağırdı", 45.24, 45.58), ("lan", 45.58, 45.76), ("lan", 45.76, 46.08), ("lan", 46.08, 46.24), ("diye.", 46.24, 46.50), ("Kafayı", 46.62, 47.04),
    ("bir", 47.04, 47.12), ("kaldırdım.", 47.12, 47.58), ("Tırın", 47.60, 47.80), ("kapağına", 47.80, 48.18), ("yapışmışız", 48.18, 48.70), ("usta.", 48.70, 49.04),
    ("Girdik", 49.54, 50.06), ("gireceğiz.", 50.06, 50.42), ("Bende", 50.66, 51.16), ("de", 51.16, 51.30), ("panik", 51.30, 51.58), ("atak", 51.58, 51.84),
    ("var.", 51.84, 51.98), ("Korktum.", 52.66, 53.18), ("Anam", 53.18, 53.54), ("bende", 53.54, 53.76), ("bir", 53.76, 53.90), ("yaygara,", 53.90, 54.32),
    ("bir", 54.46, 54.74), ("cazgırlık…", 54.74, 55.24), ("Bu", 55.24, 55.94), ("kadar", 55.94, 56.36), ("adamın", 56.36, 56.72), ("hakkına", 56.72, 57.04),
    ("nasıl", 57.04, 57.22), ("girersin?", 57.22, 57.80), ("Adi", 57.96, 58.36), ("namussuz", 58.36, 58.98), ("bırakın", 58.98, 59.46), ("lan", 59.46, 59.58),
    ("beni.", 59.58, 59.76), ("Şoför", 60.06, 60.62), ("kaçtı", 60.62, 60.96), ("kaçtı.", 60.96, 61.26), ("Durduramıyorlar", 62.26, 62.86), ("beni.", 62.86, 63.16),
    ("Beyefendi", 63.20, 63.52), ("sakin", 63.52, 63.84), ("olun.", 63.84, 63.98), ("Lan", 64.12, 64.20), ("bırakın", 64.20, 64.50), ("jandarma", 64.50, 64.84),
    ("gelecek.", 64.84, 65.10), ("Şikayetçiyim", 65.30, 65.90), ("bu.", 65.90, 66.10), ("Ben", 66.18, 66.46), ("bu", 66.46, 67.04), ("namussuza", 67.04, 67.54),
    ("soracağım.", 67.54, 67.88), ("Bir", 67.98, 68.06), ("daha", 68.06, 68.22), ("çektiler.", 68.22, 68.58), ("Lan", 68.68, 68.82), ("bıraksanıza", 68.82, 69.34),
    ("ben", 69.34, 69.50), ("jandarma", 69.50, 69.84), ("istihbaratım", 69.84, 70.36), ("dedi.", 70.36, 70.50), ("Ağzımdan", 72.42, 73.02), ("çıktı.", 73.02, 73.26),
    ("Geri", 73.48, 73.84), ("de", 73.84, 73.88), ("alamıyorum.", 73.88, 74.28), ("Bir", 76.54, 76.84), ("numaradaki", 76.84, 77.34), ("geldi", 77.34, 77.60),
    ("beni", 77.60, 77.78), ("köşeye", 77.78, 78.12), ("çekti.", 78.12, 78.44), ("Evladım", 78.46, 78.80), ("dedi.", 78.80, 79.04), ("Şimdi", 79.20, 79.54),
    ("dedi", 79.54, 79.76), ("jandarma", 79.76, 80.16), ("gelirse", 80.16, 80.52), ("bu", 80.52, 80.80), ("kadar", 80.80, 81.06), ("adam", 81.06, 81.30),
    ("dedi.", 81.30, 81.56), ("Dilekçe", 81.68, 82.10), ("milekçe", 82.10, 82.50), ("sıkıntı", 82.50, 83.12), ("olur.", 83.12, 83.26), ("İstersen", 83.64, 84.24),
    ("dedi", 84.24, 84.36), ("bin", 84.36, 84.54), ("gidelim", 84.54, 84.90), ("dedi.", 84.90, 85.04), ("Hayır", 85.48, 85.88), ("dedim", 85.88, 86.04),
    ("ya", 86.04, 86.22), ("ben", 86.22, 86.38), ("dedim", 86.38, 86.56), ("şikayetçiyim", 86.56, 87.14), ("dedim.", 87.14, 87.32), ("Bu", 87.40, 87.48),
    ("namussuz", 87.48, 87.92), ("dedim.", 87.92, 88.06), ("Bunun", 88.14, 88.28), ("hesabını", 88.28, 88.90), ("verecek", 88.90, 89.26), ("dedim.", 89.26, 89.42),
    ("Adam", 90.26, 90.66), ("kimliği", 90.66, 91.02), ("çıkarttı", 91.02, 91.38), ("oğlum", 91.38, 91.48), ("dedi.", 91.48, 91.68), ("Ben", 91.70, 91.80),
    ("jandarma", 91.80, 92.20), ("albayım.", 92.20, 92.54), ("İstihbarat", 95.24, 95.64), ("istihbaratım", 95.64, 96.04), ("diye", 96.04, 96.20), ("bağırmaz.", 96.20, 96.64),
    ("Bak", 97.50, 97.90), ("başına", 97.90, 98.22), ("iş", 98.22, 98.36), ("alacaksın", 98.36, 98.68), ("dedi.", 98.68, 98.90), ("Ha", 99.14, 99.40),
    ("tamam", 99.40, 99.66), ("o", 99.66, 99.82), ("zaman", 99.82, 99.94), ("abi", 99.94, 100.12), ("dedim.", 100.12, 100.34), ("Bin", 100.40, 100.54),
    ("gidelim.", 100.54, 100.80),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.3, "Bu [\"istihbarat\"] lafını dilime bir doladım,"),
    (2.38, 4.6, "sağda solda [\"istihbaratım\"] diye geziyorum."),
    (7.16, 8.6, "[Başıma iş alacağım] artık."),
    (8.84, 12.1, "Bir gün [İstanbul'a] geliyoruz otobüste."),
    (12.26, 13.22, "(Pardon, bir [su] içeyim.)"),
    (13.28, 14.5, "İstanbul'a geliyoruz otobüste."),
    (16.96, 18.3, "Otobüste bir [sıkıntı] var."),
    (18.38, 20.85, "Otobüs bir türlü gitmiyor. [Yavaş yavaş.]"),
    (21.02, 22.75, "[Çerkeş'in] oralara bir yere geldik."),
    (23.0, 25.1, "[Rampada] otobüsü şöyle durdurdu şoför."),
    (25.48, 27.3, "Takograftan [ehliyeti] değiştiriyor."),
    (27.44, 29.2, "Namussuzun yaptığı [suç!]"),
    (29.26, 31.3, "Bir de [rampada] değiştiriyor takografı."),
    (31.46, 33.0, "Otobüs [geri geri] gitmeye başladı."),
    (34.0, 35.8, "\"Abi, otobüs [geri geri] gidiyor!\" dedim."),
    (35.9, 36.7, "\"Ne diyorsun ya sen?\""),
    (36.86, 37.7, "\"[Vallahi] abi!\" dedim."),
    (37.88, 39.3, "[Vitesi taktı,] devam etti."),
    (39.8, 41.6, "[Üç numarada] oturuyorum, benden sağda."),
    (42.4, 43.95, "Mesajlaşıyorum, gece [bir buçuk, iki.]"),
    (44.04, 46.5, "Bir numaradaki bağırdı: [\"Lan lan lan!\"]"),
    (46.62, 47.5, "Kafayı bir kaldırdım:"),
    (47.6, 49.1, "[Tırın kapağına] yapışmışız usta!"),
    (49.54, 50.5, "[Girdik] gireceğiz."),
    (50.66, 52.3, "Bende de [panik atak] var."),
    (52.66, 55.2, "Korktum. [Anam!] Bende bir yaygara, bir cazgırlık…"),
    (55.24, 57.8, "\"Bu kadar adamın [hakkına] nasıl girersin?\""),
    (57.96, 60.0, "\"Adi namussuz! [Bırakın lan beni!]\""),
    (60.06, 61.5, "Şoför [kaçtı, kaçtı.]"),
    (62.26, 63.1, "[Durduramıyorlar] beni."),
    (63.2, 64.0, "\"Beyefendi, [sakin olun.]\""),
    (64.12, 65.2, "\"Lan bırakın, [jandarma] gelecek!\""),
    (65.3, 67.9, "\"[Şikâyetçiyim!] Ben bu namussuza soracağım!\""),
    (67.98, 68.6, "Bir daha çektiler."),
    (68.68, 70.6, "\"Lan bıraksanıza, [ben jandarma istihbaratım!]\""),
    (72.42, 74.4, "[Ağzımdan çıktı.] Geri de alamıyorum."),
    (76.54, 78.3, "Bir numaradaki geldi, beni [köşeye] çekti."),
    (78.46, 79.1, "\"Evladım,\" dedi,"),
    (79.2, 81.55, "\"şimdi [jandarma] gelirse, bu kadar adam…\""),
    (81.68, 83.5, "\"[Dilekçe milekçe,] sıkıntı olur.\""),
    (83.64, 85.2, "\"İstersen [bin gidelim.]\""),
    (85.48, 87.3, "\"Hayır,\" dedim, \"ben [şikâyetçiyim!]\""),
    (87.4, 89.6, "\"Bu namussuz bunun [hesabını verecek!]\""),
    (90.26, 91.36, "Adam [kimliği] çıkarttı."),
    (91.38, 92.7, "\"Oğlum, ben [jandarma albayıyım.]\""),
    (95.24, 97.3, "\"İstihbarat [\"istihbaratım\"] diye bağırmaz.\""),
    (97.5, 98.95, "\"Bak, [başına iş alacaksın.]\""),
    (99.14, 100.95, "\"Ha, tamam o zaman abi… [bin gidelim.]\""),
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


GECISLER = [2.38, 8.75, 12.2, 16.9, 20.9, 25.3, 31.38, 33.9, 39.6, 43.98, 47.55, 50.6, 55.2, 60.0, 62.1, 67.95, 72.3, 76.4, 85.3, 90.0, 95.0, 99.02, 101.0]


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
for t0 in (0.15, 3.0, 7.3, 10.2, 19.0, 21.3, 25.8, 31.8, 42.9, 47.8, 50.9, 69.7, 81.8, 85.9, 90.9, 96.4):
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
