#!/usr/bin/env python3
"""ŞEYTANIN ALTINI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Tapılan bir ağacı kesmek için yola çıkan oduncu, yoluna çıkan şeytanı yere serer; günde bir altına anlaşınca bir daha o gücü bulamaz. Hikâye bütünüyle açık havada, tarihî havada geçer. Şeytan yüzsüz bir duman karaltısı olarak gösterilir. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 70.9           # kaynak 76.1 sn; son söz 70.35'te biter, kalan müzikli kapanıştır
KAPANIS, HAVA, LEVHA = 6.0, "bahce", 72.3     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0, 'vuus', 0.6), (0, 'ruzgar', 3.0, 0.5), (0.9, 'billur', 0.4), (1.4, 'derin', 0.4), (3.0, 'vuus', 0.6), (4.4, 'tik', 0.4), (5.7, 'vuus', 0.6), (7.3, 'vuus', 0.6), (7.5, 'derin', 0.6), (9.4, 'vuus', 0.4), (10.44, 'vuus', 0.3), (10.96, 'vuus', 0.3), (11.44, 'vuus', 0.3), (11.86, 'vuus', 0.3), (12.4, 'vuus', 0.6), (14.0, 'derin', 0.9), (14.8, 'vuus', 0.4), (15.0, 'yuksel', 0.6), (16.9, 'vuus', 0.6), (19.0, 'vuus', 0.5), (21.3, 'vuus', 0.5), (22.5, 'billur', 0.5), (24.9, 'vuus', 0.5), (25.1, 'billur', 0.5), (27.5, 'vuus', 0.6), (28.2, 'tik', 0.5), (28.8, 'tik', 0.5), (29.3, 'tik', 0.5), (29.9, 'tik', 0.5), (30.1, 'vuus', 0.5), (30.3, 'billur', 0.4), (30.7, 'billur', 0.4), (31.6, 'vuus', 0.5), (33.3, 'vuus', 0.5), (34.3, 'billur', 0.6), (35.1, 'billur', 0.6), (35.7, 'billur', 0.4), (36.4, 'billur', 0.4), (37.2, 'vuus', 0.7), (37.5, 'ruzgar', 2.0, 0.8), (38.4, 'vuus', 0.3), (41.4, 'vuus', 0.5), (43.7, 'sayfa', 0.8), (45.9, 'vuus', 0.6), (46.4, 'derin', 0.5), (48.8, 'vuus', 0.6), (49.0, 'ruzgar', 6.0, 0.7), (51.3, 'vuus', 0.6), (52.0, 'derin', 0.4), (53.0, 'vuus', 0.5), (53.78, 'derin', 0.9), (55.4, 'vuus', 0.5), (56.4, 'kalp', 0.4), (57.4, 'kalp', 0.4), (58.8, 'vuus', 0.5), (60.2, 'vuus', 0.5), (60.8, 'yuksel', 0.5), (61.7, 'billur', 0.5), (63.3, 'vuus', 0.6), (63.8, 'billur', 0.6), (65.6, 'vuus', 0.5), (66.0, 'billur', 0.4), (67.7, 'vuus', 0.6), (68.2, 'derin', 0.7), (70.0, 'yuksel', 0.4)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Bir", 0.00, 0.16), ("gün", 0.16, 0.40), ("adamın", 0.40, 0.84), ("bir", 0.84, 0.96), ("tanesi", 0.96, 1.28), ("duymuş", 1.28, 1.58),
    ("ki", 1.58, 1.74), ("köyünde", 1.74, 2.28), ("ağaca", 2.28, 2.80), ("tapıyorlar.", 2.80, 3.16), ("Almış", 3.32, 3.66), ("baltayı", 3.66, 4.08),
    ("gitmiş,", 4.08, 4.44), ("“Ben", 4.44, 4.78), ("bu", 4.78, 4.94), ("ağacı", 4.94, 5.18), ("keseceğim”", 5.18, 5.60), ("diye.", 5.60, 5.80),
    ("Tam", 5.92, 6.28), ("varmış", 6.28, 6.66), ("ağacın", 6.66, 7.10), ("yanına,", 7.10, 7.42), ("şeytan", 7.42, 8.04), ("demiş:", 8.04, 8.20),
    ("“Dur,", 8.20, 8.44), ("ne", 8.44, 8.76), ("yapıyorsun?”", 8.76, 9.00), ("demiş.", 9.00, 9.30), ("“Ben", 9.48, 9.74), ("bu", 9.74, 9.88),
    ("ağacı", 9.88, 10.10), ("keseceğim.”", 10.10, 10.44), ("Kesersin,", 10.44, 10.96), ("kesemezsin,", 10.96, 11.44), ("kesersin,", 11.44, 11.86), ("kesemezsin…", 11.86, 12.30),
    ("Şeytana", 12.40, 12.82), ("el", 12.82, 13.02), ("ense", 13.02, 13.28), ("atmış,", 13.28, 13.58), ("yatırmış", 13.58, 14.34), ("şeytanı.", 14.34, 14.86),
    ("Tam", 14.86, 15.06), ("baltayı", 15.06, 15.52), ("şeytanın", 15.52, 15.92), ("kafasına", 15.92, 16.28), ("vuracak,", 16.28, 16.56), ("şeytan", 16.56, 16.88),
    ("demiş:", 16.88, 17.04), ("“Dur", 17.04, 17.22), ("dur,", 17.22, 17.52), ("bir", 17.52, 17.72), ("dakika!", 17.72, 17.90), ("Bak,", 18.06, 18.28),
    ("seninle", 18.28, 18.54), ("anlaşabiliriz.", 18.54, 19.10), ("Gel", 19.14, 19.34), ("sen", 19.34, 19.48), ("şu", 19.48, 19.64), ("ağacı", 19.64, 19.92),
    ("kesme,", 19.92, 20.24), ("benim", 20.24, 20.62), ("de", 20.62, 20.78), ("kafamı", 20.78, 21.08), ("kesme.", 21.08, 21.42), ("Beni", 21.50, 21.82),
    ("bırak", 21.82, 22.10), ("buradan,", 22.10, 22.26), ("ben", 22.28, 22.82), ("sana", 22.82, 23.10), ("günlük", 23.10, 23.54), ("bir", 23.54, 23.72),
    ("altın", 23.72, 24.16), ("evine", 24.16, 24.38), ("getireyim”", 24.38, 24.74), ("deyince,", 24.74, 25.04), ("adam", 25.04, 25.54), ("bir", 25.54, 25.84),
    ("düşünmüş,", 25.84, 26.42), ("düşünmüş,", 26.42, 27.06), ("düşünmüş.", 27.06, 27.68), ("Bir", 27.68, 27.88), ("yıl", 27.88, 28.14), ("ağaç", 28.14, 28.48),
    ("kesip", 28.48, 28.80), ("çalışsan", 28.80, 29.26), ("bir", 29.26, 29.48), ("altın", 29.48, 29.84), ("etmiyor.", 29.84, 30.18), ("Bu", 30.28, 30.42),
    ("adam", 30.42, 30.64), ("günde", 30.64, 30.90), ("bir", 30.90, 31.06), ("altın", 31.06, 31.42), ("diyor.", 31.42, 31.56), ("“Tamam”", 31.72, 32.00),
    ("demiş,", 32.00, 32.20), ("el", 32.20, 32.38), ("sıkışmışlar.", 32.38, 32.90), ("Adam", 32.90, 33.04), ("gitmiş.", 33.04, 33.38), ("Altın", 33.52, 34.04),
    ("gelmiş,", 34.04, 34.28), ("birinci", 34.28, 34.66), ("gün", 34.66, 34.82), ("gelmiş,", 34.82, 35.08), ("ikinci", 35.08, 35.40), ("gün,", 35.40, 35.62),
    ("birinci", 35.62, 35.92), ("ay", 35.92, 36.06), ("gelmiş,", 36.06, 36.34), ("ikinci", 36.34, 36.60), ("ay", 36.60, 36.76), ("gelmiş.", 36.76, 37.02),
    ("Kesilmiş", 37.28, 37.80), ("altın", 37.80, 38.10), ("birden.", 38.10, 38.30), ("Adam", 38.48, 38.78), ("evde", 38.78, 39.00), ("bekliyor.", 39.00, 39.36),
    ("Önce", 39.50, 39.86), ("demiş", 39.86, 40.06), ("ki:", 40.06, 40.26), ("“Herhalde", 40.26, 40.56), ("birikmiş", 40.56, 40.88), ("halde", 40.88, 41.14),
    ("getirecek.", 41.14, 41.56), ("Çünkü", 41.56, 41.74), ("sözleştik,", 41.74, 42.32), ("şeytan", 42.32, 42.66), ("da", 42.66, 42.74), ("olsa", 42.74, 42.88),
    ("sözünü", 42.88, 43.16), ("tutar”", 43.16, 43.46), ("demiş.", 43.46, 43.66), ("Ardından", 43.86, 44.38), ("bakmış,", 44.38, 44.78), ("altınlar", 44.78, 45.20),
    ("gelecek", 45.20, 45.38), ("gibi", 45.38, 45.66), ("değil.", 45.66, 45.88), ("Almış", 46.02, 46.44), ("baltayı,", 46.44, 46.80), ("demiş:", 46.80, 46.96),
    ("“Ben", 46.96, 47.16), ("bu", 47.16, 47.34), ("şeytanın", 47.34, 47.72), ("ağacını", 47.72, 48.02), ("kesmez", 48.02, 48.36), ("miyim", 48.36, 48.56),
    ("şimdi?”", 48.56, 48.74), ("Tam", 48.94, 49.16), ("ağacın", 49.16, 49.50), ("önünde", 49.50, 49.76), ("şeytan:", 49.76, 50.14), ("“Ne", 50.14, 50.40),
    ("yapıyorsun?”", 50.40, 50.68), ("“Ağacı", 50.68, 51.08), ("keseceğim.”", 51.08, 51.42), ("Kesersin,", 51.50, 52.02), ("kesemezsin,", 52.02, 52.50), ("birbirine", 52.50, 52.60),
    ("girmişler.", 52.60, 53.06), ("Bu", 53.16, 53.46), ("sefer", 53.46, 53.72), ("adam", 53.72, 53.90), ("aşağıda,", 53.90, 54.30), ("şeytan", 54.30, 54.58),
    ("yukarıda,", 54.58, 54.98), ("adamı", 54.98, 55.12), ("dövüyor.", 55.12, 55.38), ("Adam", 55.56, 55.84), ("demiş:", 55.84, 56.02), ("“Bu", 56.02, 56.18),
    ("hal", 56.18, 56.30), ("nasıl", 56.30, 56.44), ("oldu?", 56.44, 56.76), ("Nasıl", 56.76, 57.04), ("oldu", 57.04, 57.24), ("da", 57.24, 57.36),
    ("sen", 57.36, 57.48), ("benden", 57.48, 57.76), ("kuvvetli", 57.76, 58.10), ("şekilde", 58.10, 58.32), ("üste", 58.32, 58.60), ("çıktın?”", 58.60, 58.94),
    ("“Sen", 58.98, 59.38), ("ilk", 59.38, 59.82), ("geldiğinde,", 59.82, 60.36), ("o", 60.36, 60.50), ("ağacı", 60.50, 60.78), ("kesmek", 60.78, 61.06),
    ("istediğinde", 61.06, 61.60), ("Allah", 61.60, 62.12), ("için", 62.12, 62.64), ("gelmiştin.", 62.64, 63.34), ("İhlasın", 63.48, 64.12), ("gücüyle", 64.12, 64.56),
    ("beni", 64.56, 64.94), ("bile", 64.94, 65.16), ("yenmiştin.", 65.16, 65.74), ("Şimdi", 65.82, 66.28), ("ise", 66.28, 66.52), ("altın", 66.52, 67.22),
    ("için", 67.22, 67.32), ("geldin.", 67.32, 67.88), ("Güçsüzsün,", 67.88, 69.24), ("gücün", 69.24, 69.66), ("bitti”", 69.66, 69.98), ("demiş.", 69.98, 70.30),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.7, "Bir gün adamın bir tanesi duymuş ki"),
    (1.74, 3.2, "köyünde [ağaca tapıyorlar.]"),
    (3.32, 4.4, "Almış baltayı gitmiş,"),
    (4.44, 5.86, "“[Ben bu ağacı keseceğim]” diye."),
    (5.92, 7.38, "Tam varmış ağacın yanına,"),
    (7.42, 8.16, "[şeytan] demiş:"),
    (8.2, 9.4, "“Dur, ne yapıyorsun?” demiş."),
    (9.48, 10.4, "“Ben bu ağacı [keseceğim.”]"),
    (10.44, 12.34, "Kesersin, kesemezsin, kesersin, kesemezsin…"),
    (12.4, 13.54, "Şeytana [el ense] atmış,"),
    (13.58, 14.8, "[yatırmış] şeytanı."),
    (14.86, 16.52, "Tam baltayı şeytanın kafasına vuracak,"),
    (16.56, 18.02, "şeytan demiş: “[Dur dur], bir dakika!"),
    (18.06, 19.1, "Bak, seninle [anlaşabiliriz.]"),
    (19.14, 20.2, "Gel sen şu ağacı kesme,"),
    (20.24, 21.46, "benim de kafamı kesme."),
    (21.5, 22.24, "Beni bırak buradan,"),
    (22.28, 24.12, "ben sana günlük [bir altın]"),
    (24.16, 25.0, "evine getireyim” deyince,"),
    (25.04, 26.38, "adam bir düşünmüş,"),
    (26.42, 27.62, "düşünmüş, [düşünmüş.]"),
    (27.68, 29.22, "Bir yıl ağaç kesip çalışsan"),
    (29.26, 30.24, "bir altın etmiyor."),
    (30.28, 31.68, "Bu adam [günde bir altın] diyor."),
    (31.72, 32.86, "“Tamam” demiş, [el sıkışmışlar.]"),
    (32.9, 33.48, "Adam gitmiş."),
    (33.52, 35.04, "Altın gelmiş, birinci gün gelmiş,"),
    (35.08, 36.3, "ikinci gün, birinci ay gelmiş,"),
    (36.34, 37.24, "ikinci ay gelmiş."),
    (37.28, 38.44, "[Kesilmiş] altın birden."),
    (38.48, 39.46, "Adam evde bekliyor."),
    (39.5, 41.52, "Önce demiş ki: “Herhalde birikmiş halde getirecek."),
    (41.56, 43.8, "Çünkü sözleştik, şeytan da olsa [sözünü tutar]” demiş."),
    (43.86, 45.98, "Ardından bakmış, altınlar gelecek gibi değil."),
    (46.02, 46.92, "Almış baltayı, demiş:"),
    (46.96, 48.9, "“Ben bu [şeytanın ağacını] kesmez miyim şimdi?”"),
    (48.94, 50.1, "Tam ağacın önünde şeytan:"),
    (50.14, 51.46, "“Ne yapıyorsun?” “[Ağacı keseceğim.”]"),
    (51.5, 53.12, "Kesersin, kesemezsin, birbirine girmişler."),
    (53.16, 55.52, "Bu sefer [adam aşağıda], şeytan yukarıda, adamı dövüyor."),
    (55.56, 56.72, "Adam demiş: “Bu hal nasıl oldu?"),
    (56.76, 58.94, "Nasıl oldu da sen benden [kuvvetli] şekilde üste çıktın?”"),
    (58.98, 60.32, "“Sen ilk geldiğinde,"),
    (60.36, 61.56, "o ağacı kesmek istediğinde"),
    (61.6, 63.44, "[Allah için] gelmiştin."),
    (63.48, 65.78, "[İhlasın gücüyle] beni bile yenmiştin."),
    (65.82, 67.84, "Şimdi ise [altın için] geldin."),
    (67.88, 70.6, "Güçsüzsün, [gücün bitti]” demiş."),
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
