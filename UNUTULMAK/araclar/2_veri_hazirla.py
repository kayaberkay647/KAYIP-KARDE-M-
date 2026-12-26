#!/usr/bin/env python3
"""UNUTULMAK — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Dünyadan göçen birinin ardından geçen ilk saatten onuncu yıla: toprağın üstünde hayat sürer, altında zaman işler. Kamera iki dünya arasında kesintisiz iner çıkar. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 84.0           # anlatım süresi
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 86.0     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'derin', 0.8), (0, 'ruzgar', 6.6, 0.9), (2.2, 'vuus', 0.7), (5.75, 'in'), (6.3, 'ugultu', 3.2), (9.05, 'cik'), (9.6, 'tik', 0.9), (10.5, 'titre', 0.8), (13.5, 'vuus', 0.7), (17.9, 'vuus'), (18.25, 'tik', 0.9), (21.0, 'vuus', 0.8), (24.45, 'in'), (24.95, 'derin', 0.7), (25, 'ugultu', 3), (27.45, 'cik'), (28.5, 'titre'), (30.0, 'titre'), (31.4, 'titre', 0.7), (33.0, 'vuus', 1.1), (33.55, 'tik', 0.9), (37.25, 'in'), (37.8, 'ugultu', 4.8), (40.4, 'damla'), (41.3, 'damla', 0.8), (42.15, 'cik'), (42.65, 'tik', 0.9), (45.05, 'in'), (45.6, 'kalp'), (46.7, 'kalp', 0.9), (47.8, 'kalp', 0.75), (48.9, 'kalp', 0.6), (49.2, 'cik'), (49.7, 'tik', 0.9), (53.2, 'in'), (54, 'ugultu', 2.4), (55.75, 'cik'), (56.2, 'tik', 0.9), (58.85, 'in'), (59.4, 'ruzgar', 2, 1), (60.2, 'damla'), (60.7, 'cik'), (61.2, 'tik', 0.9), (65.9, 'in'), (66.4, 'ugultu', 2.6), (67.6, 'billur', 0.6), (68.45, 'cik'), (69.0, 'tik', 0.9), (70.4, 'sayfa'), (71.95, 'in'), (72.5, 'derin'), (72.6, 'ugultu', 3), (75.0, 'yuksel', 0.8), (76, 'ruzgar', 4.2, 1.2), (79.3, 'vuus'), (80.2, 'kalp', 0.6), (81.3, 'kalp', 0.5), (82.55, 'billur')]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Cenazeden", 0.00, 0.44), ("bir", 0.44, 0.68), ("saat", 0.68, 0.90), ("sonra", 0.90, 1.24), ("ağlamalar", 1.24, 2.06), ("azalır.", 2.06, 2.50),
    ("Ailen", 2.70, 3.00), ("eve", 3.00, 3.20), ("gidip", 3.20, 3.62), ("yakınlarının", 3.62, 4.32), ("yeme", 4.32, 4.54), ("içme", 4.54, 4.78),
    ("işiyle", 4.78, 5.16), ("ilgilenmeye", 5.16, 5.64), ("başlar.", 5.64, 6.10), ("Bu", 6.26, 6.48), ("sırada", 6.48, 6.84), ("bedeninde", 6.84, 7.50),
    ("organizmalar", 7.50, 8.48), ("çalışmaya", 8.48, 8.94), ("başlar.", 8.94, 9.40), ("İki", 9.60, 9.92), ("saat", 9.92, 10.10), ("sonra", 10.10, 10.44),
    ("evini", 10.44, 11.06), ("arayıp", 11.06, 11.46), ("cenazeye", 11.46, 12.00), ("katılamayanlar", 12.00, 12.76), ("mazeret", 12.76, 13.26), ("bildirirler.", 13.26, 13.74),
    ("Bu", 14.00, 14.24), ("sırada", 14.24, 14.54), ("evindeki", 14.54, 15.12), ("taziyeye", 15.12, 15.68), ("gelenler", 15.68, 16.18), ("spor", 16.18, 16.48),
    ("ve", 16.48, 16.70), ("siyaset", 16.70, 17.16), ("konuşmaya", 17.16, 17.58), ("başlar.", 17.58, 18.08), ("Altı", 18.24, 18.64), ("saat", 18.64, 18.86),
    ("sonra", 18.86, 19.24), ("birinci", 19.24, 19.78), ("dereceden", 19.78, 20.34), ("yakınlar", 20.34, 20.82), ("hariç", 20.82, 21.40), ("diğer", 21.40, 21.64),
    ("herkes", 21.64, 22.00), ("evine", 22.00, 22.42), ("dönüp", 22.42, 22.78), ("bir", 22.78, 22.96), ("sonraki", 22.96, 23.46), ("gününü", 23.46, 23.74),
    ("planlamaya", 23.74, 24.34), ("başlar.", 24.34, 24.78), ("Yirmi", 24.98, 25.16), ("dört", 25.16, 25.38), ("saat", 25.38, 25.54), ("sonra", 25.54, 25.90),
    ("iç", 25.90, 26.26), ("organların", 26.26, 26.78), ("çözülmeye", 26.78, 27.36), ("başlar.", 27.36, 27.80), ("Bu", 27.80, 28.08), ("sırada", 28.08, 28.44),
    ("telefonuna", 28.44, 29.16), ("öldüğünü", 29.16, 29.56), ("bilmeyen", 29.56, 30.00), ("kişilerin", 30.00, 30.52), ("aramaları,", 30.52, 31.12), ("reklam", 31.20, 31.58),
    ("mesajları", 31.58, 32.10), ("gelmeye", 32.10, 32.46), ("devam", 32.46, 32.74), ("etmektedir.", 32.74, 33.38), ("3", 33.54, 33.70), ("gün", 33.70, 33.92),
    ("sonra", 33.92, 34.22), ("iş", 34.22, 34.64), ("yerindeki", 34.64, 35.08), ("yerini", 35.08, 35.34), ("doldurmak", 35.34, 35.80), ("için", 35.80, 36.06),
    ("adaylarla", 36.06, 36.78), ("görüşme", 36.78, 37.20), ("yapılır.", 37.20, 37.62), ("O", 37.78, 38.00), ("sırada", 38.00, 38.38), ("bedenin", 38.38, 38.90),
    ("şişmeye", 38.90, 39.34), ("başlar", 39.34, 39.82), ("ve", 39.82, 40.12), ("ağız", 40.12, 40.44), ("ve", 40.44, 40.50), ("burnunuzdan", 40.48, 41.10),
    ("köpüğümsü", 41.10, 41.76), ("bir", 41.76, 41.88), ("sıvı", 41.88, 42.10), ("çıkar.", 42.10, 42.36), ("5", 42.68, 42.82), ("gün", 42.82, 43.08),
    ("sonra", 43.08, 43.40), ("kızın", 43.40, 43.94), ("veya", 43.94, 44.12), ("oğlun", 44.12, 44.64), ("işine", 44.64, 45.12), ("döner", 45.12, 45.50),
    ("ve", 45.50, 45.80), ("kanın", 45.80, 46.18), ("organlarını", 46.18, 46.90), ("çürütmeye", 46.90, 47.36), ("başladığı", 47.36, 47.84), ("için", 47.84, 48.08),
    ("bedenin", 48.08, 48.60), ("kırmızıya", 48.60, 49.20), ("döner.", 49.20, 49.56), ("2", 49.72, 49.92), ("hafta", 49.92, 50.24), ("sonra", 50.24, 50.46),
    ("çocukların", 50.46, 51.22), ("miras", 51.22, 51.66), ("paylaşımı", 51.66, 52.12), ("için", 52.12, 52.32), ("bir", 52.32, 52.64), ("avukatla", 52.64, 53.16),
    ("görüşür", 53.16, 53.68), ("ve", 53.68, 53.94), ("tırnakların", 53.94, 54.60), ("ve", 54.60, 54.72), ("dişlerin", 54.72, 55.22), ("dökülmeye", 55.22, 55.70),
    ("başlar.", 55.70, 56.22), ("3", 56.22, 56.58), ("ay", 56.58, 56.72), ("sonra", 56.72, 56.96), ("eşin", 56.96, 57.40), ("televizyonda", 57.40, 58.06),
    ("bir", 58.06, 58.16), ("komedi", 58.16, 58.52), ("filmine", 58.52, 58.86), ("güler", 58.86, 59.26), ("ve", 59.26, 59.44), ("bedeninin", 59.44, 59.92),
    ("sıvılaşması", 59.92, 60.54), ("başlar.", 60.54, 61.06), ("1", 61.18, 61.40), ("yıl", 61.40, 61.64), ("sonra", 61.64, 61.92), ("ölüm", 61.92, 62.54),
    ("yıl", 62.54, 62.66), ("dönümünde", 62.66, 63.12), ("birisi", 63.12, 63.60), ("vay", 63.60, 64.12), ("be", 64.12, 64.18), ("bu", 64.16, 64.58),
    ("kadar", 64.58, 64.82), ("oldu", 64.82, 65.06), ("mu", 65.06, 65.26), ("daha", 65.26, 65.64), ("dün", 65.64, 65.94), ("gibi", 65.94, 66.06),
    ("der", 66.06, 66.32), ("ve", 66.32, 66.70), ("vücudundaki", 66.70, 67.34), ("asit", 67.34, 67.82), ("kefenini", 67.82, 68.36), ("eritir.", 68.36, 68.84),
    ("10", 68.98, 69.22), ("yıl", 69.22, 69.44), ("sonra", 69.44, 69.68), ("bir", 69.68, 69.88), ("arkadaşın", 69.88, 70.58), ("eski", 70.58, 71.12),
    ("bir", 71.12, 71.20), ("fotoğrafta", 71.20, 71.76), ("görüp", 71.76, 72.02), ("hatırlar.", 72.02, 72.46), ("bedeninden", 72.46, 73.18), ("geriye", 73.18, 73.60),
    ("kalan", 73.60, 74.02), ("sadece", 74.02, 74.28), ("kemiklerdir.", 74.28, 75.22), ("İşte", 75.46, 75.74), ("bu", 75.74, 75.92), ("dünyadaki", 75.92, 76.34),
    ("varlığının", 76.34, 76.90), ("tamamen", 76.90, 77.44), ("unutulması", 77.44, 77.98), ("bu", 77.98, 78.34), ("kadar", 78.34, 78.54), ("kısa", 78.54, 78.92),
    ("bir", 78.92, 79.02), ("süre", 79.02, 79.32), ("alır.", 79.32, 79.54), ("Şimdi", 79.64, 79.98), ("bugün", 79.98, 80.22), ("kafana", 80.22, 80.68),
    ("taktığın", 80.68, 81.08), ("kişi", 81.08, 81.32), ("ve", 81.32, 81.46), ("olayları", 81.46, 81.94), ("tekrardan", 81.94, 82.50), ("gözden", 82.50, 83.10),
    ("geçir.", 83.10, 83.48),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.24, "Cenazeden [bir saat] sonra"),
    (1.26, 2.6, "[ağlamalar] azalır."),
    (2.64, 4.3, "Ailen eve gidip yakınlarının"),
    (4.32, 6.2, "[yeme içme] işiyle ilgilenmeye başlar."),
    (6.22, 7.5, "Bu sırada [bedeninde]"),
    (7.52, 9.5, "[organizmalar] çalışmaya başlar."),
    (9.56, 11.46, "[İki saat] sonra evini arayıp"),
    (11.48, 13.84, "cenazeye katılamayanlar [mazeret] bildirirler."),
    (13.94, 16.18, "Bu sırada evindeki [taziyeye] gelenler"),
    (16.2, 18.14, "[spor ve siyaset] konuşmaya başlar."),
    (18.2, 19.24, "[Altı saat] sonra"),
    (19.26, 21.4, "birinci dereceden yakınlar hariç"),
    (21.42, 22.8, "[diğer herkes] evine dönüp"),
    (22.82, 24.84, "[bir sonraki gününü] planlamaya başlar."),
    (24.94, 25.9, "[Yirmi dört saat] sonra"),
    (25.92, 27.78, "iç organların [çözülmeye] başlar."),
    (27.82, 29.18, "Bu sırada [telefonuna]"),
    (29.2, 31.16, "[öldüğünü bilmeyen] kişilerin aramaları,"),
    (31.2, 33.44, "[reklam mesajları] gelmeye devam etmektedir."),
    (33.5, 34.24, "[3 gün] sonra"),
    (34.26, 36.06, "iş yerindeki [yerini] doldurmak için"),
    (36.08, 37.68, "adaylarla [görüşme] yapılır."),
    (37.76, 39.82, "O sırada bedenin [şişmeye] başlar"),
    (39.84, 42.44, "ve ağız ve burnunuzdan [köpüğümsü] bir sıvı çıkar."),
    (42.64, 43.42, "[5 gün] sonra"),
    (43.44, 45.52, "kızın veya oğlun [işine döner]"),
    (45.54, 48.06, "ve kanın [organlarını] çürütmeye başladığı için"),
    (48.1, 49.6, "bedenin [kırmızıya] döner."),
    (49.7, 50.46, "[2 hafta] sonra"),
    (50.48, 52.3, "çocukların [miras paylaşımı] için"),
    (52.34, 53.68, "bir [avukatla] görüşür"),
    (53.7, 56.2, "ve [tırnakların ve dişlerin] dökülmeye başlar."),
    (56.24, 56.96, "[3 ay] sonra"),
    (56.98, 59.26, "eşin televizyonda bir komedi filmine [güler]"),
    (59.28, 61.1, "ve bedeninin [sıvılaşması] başlar."),
    (61.16, 61.94, "[1 yıl] sonra"),
    (61.96, 63.58, "ölüm yıl dönümünde birisi"),
    (63.6, 65.24, "[“Vay be, bu kadar oldu mu?]"),
    (65.26, 66.32, "[Daha dün gibi”] der"),
    (66.34, 68.88, "ve vücudundaki asit [kefenini eritir.]"),
    (68.96, 69.68, "[10 yıl] sonra"),
    (69.7, 70.6, "bir arkadaşın"),
    (70.62, 72.42, "eski bir [fotoğrafta] görüp hatırlar."),
    (72.44, 75.3, "Bedeninden geriye kalan [sadece kemiklerdir.]"),
    (75.44, 76.9, "İşte bu dünyadaki varlığının"),
    (76.92, 78.0, "[tamamen unutulması]"),
    (78.02, 79.58, "[bu kadar kısa] bir süre alır."),
    (79.62, 81.1, "Şimdi bugün [kafana taktığın]"),
    (81.12, 82.44, "[kişi ve olayları]"),
    (82.46, 83.7, "tekrardan [gözden geçir.]"),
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
    f.write("const SOZCUK = " + json.dumps([[k, a_, b_] for k, a_, b_ in KELIMELER], ensure_ascii=False) + ";\n")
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


# ses tasarımı: görüntüyle birlikte duyulan, anlatıcının çok altında kalan efektler (hepsi burada üretilir)
def nefesli(sure, f0, f1, tepe=0.55):                 # kamera süpürüşü: frekansı kayan yumuşak hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); par = np.zeros(n_); B = 6
    for i in range(B):
        v = i / (B - 1); f = f0 * (f1 / f0) ** v; sp = np.fft.rfft(rng.standard_normal(n_)); fr = np.fft.rfftfreq(n_, 1 / SR)
        sp *= np.exp(-0.5 * (np.log(np.maximum(fr, 1) / f) / 0.42) ** 2); x = np.fft.irfft(sp, n_); par += x / (np.abs(x).max() + 1e-9) * np.exp(-0.5 * ((u - v) / 0.2) ** 2)
    zr = np.where(u < tepe, (u / tepe) ** 2.2, ((1 - u) / (1 - tepe)) ** 1.8); x = par * zr
    return x / (np.abs(x).max() + 1e-9)


def derin():                                          # içe işleyen derin vuruş
    tt = np.arange(int(1.9 * SR)) / SR; f = 34 + 40 * np.exp(-9 * tt); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.012) * np.exp(-2.3 * tt)
    x += 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.exp(-4 * tt) * np.minimum(1, tt / 0.012); return x / np.abs(x).max()


def yankili(x, sure=1.6, oran=0.5):                   # geniş mekân yankısı
    ir = rng.standard_normal(int(sure * SR)) * np.exp(-4.2 / sure * np.arange(int(sure * SR)) / SR); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(len(ir))])
    z = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(ir, 2 * len(y)))[:len(y)]; z = y + oran * z; return z / (np.abs(z).max() + 1e-9)


def kalpAt():
    x = np.zeros(int(0.7 * SR))
    for t_, g_ in ((0.0, 1.0), (0.24, 0.7)):
        tt = np.arange(int(0.3 * SR)) / SR; y = np.sin(2 * np.pi * (58 - 60 * tt) * tt) * np.minimum(1, tt / 0.008) * np.exp(-15 * tt); s_ = int(t_ * SR); x[s_:s_ + len(y)] += g_ * y
    return x / np.abs(x).max()


def billur(notalar=(1046, 1568, 2093)):               # ışık, müjde: cam gibi çınlama
    tt = np.arange(int(2.0 * SR)) / SR; x = sum(np.sin(2 * np.pi * f_ * (tt - 0.07 * i)) * np.where(tt > 0.07 * i, np.exp(-3.4 * (tt - 0.07 * i)), 0) for i, f_ in enumerate(notalar)); return yankili(x * np.minimum(1, tt / 0.004), 1.4, 0.5)


def tikTak(n_=4, ara=0.5):
    x = np.zeros(int((n_ * ara + 0.2) * SR))
    for i in range(n_):
        y = gurultu(0.05, 120, 1800 if i % 2 else 2600, 7000) + 0.6 * ton(0.05, 1900 if i % 2 else 2500, bozulma=90, harmonik=(1,)); s_ = int(i * ara * SR); x[s_:s_ + len(y)] += y
    return x / np.abs(x).max()


def yukselis(sure=1.8):                               # gerilim: gittikçe dolan hava
    n_ = int(sure * SR); u = np.linspace(0, 1, n_); x = nefesli(sure, 220, 2600, 0.93) * 0.7 + 0.5 * np.sin(2 * np.pi * np.cumsum(60 + 90 * u ** 2) / SR) * u ** 2.6 * np.clip((1 - u) / 0.05, 0, 1); return x / np.abs(x).max()


def sayfa():
    return nefesli(0.42, 1800, 5200, 0.35)


def kapiSes():
    return yankili(ton(0.4, lambda x: 120 - 50 * x, bozulma=13, harmonik=(1, 0.5, 0.3, 0.2)) + 0.25 * gurultu(0.4, 30, 300, 2400), 0.9, 0.4)


def titre():                                          # telefon titreşimi
    tt = np.arange(int(0.9 * SR)) / SR; return np.sign(np.sin(2 * np.pi * 152 * tt)) * 0.25 * ((tt % 0.45) < 0.27) + np.sin(2 * np.pi * 152 * tt) * 0.75 * ((tt % 0.45) < 0.27)


def damlaS():
    return yankili(ton(0.16, lambda x: 780 + 1500 * x / 0.16, bozulma=22, harmonik=(1, 0.15)), 1.1, 0.5)


def topla(x, sure):
    y = np.zeros(int(sure * SR)); y[:min(len(x), len(y))] = x[:len(y)]; return y


SESLER = {'vuus': (lambda: nefesli(0.85, 260, 1500), 0.050), 'in': (lambda: nefesli(1.1, 1500, 170, 0.45), 0.055), 'cik': (lambda: nefesli(1.1, 170, 1600, 0.6), 0.055), 'derin': (derin, 0.15), 'kalp': (kalpAt, 0.17), 'billur': (billur, 0.020), 'tik': (tikTak, 0.020),
          'yuksel': (yukselis, 0.055), 'sayfa': (sayfa, 0.030), 'kapi': (kapiSes, 0.075), 'titre': (titre, 0.022), 'damla': (damlaS, 0.028)}
for t0, ad, *g_ in SFX:
    if ad == 'ruzgar': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 90, 520, 0.030 * (g_[1] if len(g_) > 1 else 1), 0.21); continue
    if ad == 'ugultu': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 34, 110, 0.055 * (g_[1] if len(g_) > 1 else 1), 0.13); continue
    if ad == 'ates': ugultu(t0, min(len(mix) / SR - 0.05, t0 + g_[0]), 60, 900, 0.030 * (g_[1] if len(g_) > 1 else 1), 1.3); continue
    f_, guc_ = SESLER[ad]; ekle(max(0, t0), f_(), guc_ * (g_[0] if g_ else 1))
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
