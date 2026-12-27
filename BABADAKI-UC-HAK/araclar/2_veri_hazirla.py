#!/usr/bin/env python3
"""EVLADIN BABADAKİ 3 HAKKI — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Annenin eşsiz hakkı, çocuğun babası üzerindeki üç hakkı (düzgün isim, düzgün yetiştirme, sünnet), anne babaya “öf” dememek ve çocuğu şefkatle eğitmek. Günümüzde geçer. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 111.5           # kaynak 111.5 sn; son söz 111.2'de biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 113.5     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(3.9, 'billur', 0.35), (5.9, 'yuksel', 0.3), (10.4, 'derin', 0.3), (16.3, 'kalp', 0.4), (19.2, 'billur', 0.3), (21.3, 'billur', 0.4), (27.0, 'derin', 0.35), (29.8, 'yuksel', 0.3), (37.4, 'derin', 0.35), (40.8, 'billur', 0.4), (43.4, 'yuksel', 0.3), (47.4, 'tik', 0.35), (50.4, 'yuksel', 0.3), (58.4, 'billur', 0.4), (62.4, 'tik', 0.3), (67.1, 'kalp', 0.35), (72.7, 'vuus', 0.25), (73.5, 'yuksel', 0.35), (82.0, 'derin', 0.4), (85.8, 'yuksel', 0.35), (90.7, 'tik', 0.35), (94.2, 'kalp', 0.45), (96.1, 'billur', 0.3), (98.0, 'vuus', 0.2), (105.4, 'yuksel', 0.3), (108.2, 'billur', 0.4), (111.9, 'yuksel', 0.35)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Evladın", 0.00, 0.78), ("anne", 0.78, 1.00), ("üzerine", 1.00, 1.20), ("hiçbir", 1.20, 1.50), ("hakkı", 1.50, 1.84), ("yok.", 1.84, 1.96),
    ("Hiçbir", 2.26, 2.82), ("hukuku", 2.82, 3.34), ("yok.", 3.34, 3.56), ("Baba", 3.76, 4.30), ("üzerine", 4.30, 4.56), ("üç", 4.56, 4.82),
    ("hakkı", 4.82, 5.14), ("var.", 5.14, 5.26), ("Allahu", 5.86, 6.52), ("Teâlâ", 6.52, 6.70), ("böyle", 6.70, 6.86), ("takdir", 6.86, 7.26),
    ("etmiştir.", 7.26, 7.68), ("Anne,", 8.24, 8.80), ("hiçbir", 8.96, 9.72), ("şekilde", 9.72, 10.30), ("haklı", 10.34, 11.18), ("olamayacağımız", 11.18, 12.06),
    ("tek", 12.06, 12.26), ("kişi", 12.26, 12.48), ("annedir.", 12.48, 12.90), ("Ne", 12.96, 13.06), ("yaparsa", 13.06, 13.50), ("yapsın.", 13.50, 13.94),
    ("Anneye", 14.66, 14.97), ("karşı", 14.97, 15.24), ("sen", 15.24, 15.42), ("haklı", 15.42, 15.69), ("olamazsın.", 15.69, 16.18), ("O", 16.30, 16.35),
    ("senin", 16.34, 16.58), ("annen.", 16.58, 17.36), ("Haklı", 17.78, 18.34), ("olamazsın.", 18.34, 18.82), ("Babaya", 18.94, 19.50), ("karşı", 19.50, 19.78),
    ("üç", 19.78, 20.46), ("hakkın", 20.46, 20.92), ("var.", 20.92, 21.04), ("Bir:", 21.16, 21.38), ("düzgün", 21.56, 22.54), ("isim", 22.54, 22.98),
    ("vermek.", 22.98, 23.40), ("İsim", 23.42, 23.64), ("vermek", 23.64, 23.94), ("babanın", 23.94, 24.24), ("hakkıdır.", 24.24, 24.62), ("İleride", 25.38, 25.72),
    ("toplum", 25.72, 26.16), ("içinde", 26.16, 26.36), ("küçük", 26.36, 27.14), ("düşmeyeceği,", 27.14, 27.90), ("insanların", 27.98, 28.75), ("alay", 28.75, 29.11),
    ("etmeyeceği", 29.11, 29.88), ("bir", 30.02, 30.20), ("isim", 30.20, 30.43), ("vermek", 30.43, 30.75), ("babaya", 30.75, 31.07), ("ait.", 31.07, 31.30),
    ("Bu", 31.40, 31.48), ("bir", 31.48, 31.60), ("sorumluluktur.", 31.60, 32.22), ("Çocuğun", 32.60, 33.28), ("ileride", 33.28, 33.64), ("küçük", 33.64, 33.86),
    ("düşmemesini", 33.86, 34.48), ("sağlamak", 34.50, 35.74), ("babanın", 35.74, 36.30), ("işidir.", 36.30, 36.64), ("Burada", 37.28, 37.62), ("hata", 37.62, 37.96),
    ("yapmışsa", 37.96, 38.36), ("evladın", 38.36, 38.68), ("hakkı", 38.68, 38.98), ("var.", 38.98, 39.08), ("Bunu", 39.12, 39.22), ("dava", 39.22, 39.56),
    ("edebilir", 39.56, 39.90), ("Allah", 39.90, 40.06), ("tarafından.", 40.06, 40.48), ("İki:", 40.68, 41.22), ("düzgün", 41.26, 41.70), ("yetiştirmek.", 41.70, 42.36),
    ("Yetiştirme", 42.76, 43.44), ("olayı", 43.44, 43.80), ("babaya", 43.80, 44.12), ("ait", 44.12, 44.36), ("mesuliyet.", 44.42, 44.94), ("Temeli", 44.96, 45.54),
    ("anne", 45.54, 45.68), ("atıyor", 45.68, 46.04), ("ancak", 46.06, 46.66), ("gerisini", 46.66, 46.94), ("baba", 46.94, 47.20), ("halledecek.", 47.20, 47.70),
    ("Çocuk", 48.28, 48.96), ("Allah’tan,", 48.96, 49.58), ("peygamberden,", 49.58, 50.30), ("Allah", 50.40, 50.73), ("korkusundan", 50.73, 51.38), ("ve", 51.38, 51.55),
    ("Allah", 51.55, 51.88), ("için", 51.88, 52.15), ("sevmekten", 52.28, 53.16), ("haberdar", 53.16, 53.95), ("olmalı.", 53.95, 54.65), ("Bunları", 54.84, 55.56),
    ("tattırmalıyız", 55.56, 56.70), ("çocuğumuza.", 56.70, 57.22), ("Bu", 57.26, 57.50), ("babaların", 57.50, 57.94), ("işi.", 57.94, 58.10), ("Ve", 58.20, 58.78),
    ("üç:", 58.78, 58.96), ("erkekler", 59.10, 59.78), ("için", 59.78, 59.96), ("sünnet", 59.96, 60.36), ("ettirmek", 60.36, 60.80), ("yine", 60.80, 60.98),
    ("babanın", 60.98, 61.38), ("işidir.", 61.38, 61.68), ("Çocuk", 62.38, 63.10), ("bu", 63.10, 63.48), ("üç", 63.48, 63.80), ("noktada", 63.80, 64.46),
    ("babasıyla", 64.48, 65.52), ("davalaşabilir.", 65.52, 66.78), ("Anne", 67.06, 67.60), ("üzerine", 67.60, 67.80), ("hiçbir", 67.80, 68.12), ("hukuku", 68.12, 68.48),
    ("yok.", 68.48, 68.66), ("Ha,", 68.82, 69.16), ("bu", 69.16, 69.32), ("üçün", 69.32, 69.66), ("dışında", 69.66, 69.94), ("babayla", 69.96, 70.86),
    ("da", 70.86, 71.00), ("hiçbir", 71.00, 71.16), ("hukuku", 71.16, 71.48), ("yok.", 71.48, 71.66), ("“Öf”", 71.92, 72.30), ("demek", 72.30, 72.62),
    ("bile", 72.62, 72.98), ("yasak.", 72.98, 73.42), ("Allahu", 73.42, 74.56), ("Teâlâ", 74.56, 74.90), ("anne", 74.90, 75.22), ("babaya", 75.22, 75.68),
    ("“öf”", 75.70, 76.32), ("demeyi", 76.32, 76.88), ("Kur’an’da", 76.88, 77.48), ("yasaklıyor.", 77.48, 77.94), ("En", 78.10, 78.38), ("ufak", 78.38, 78.80),
    ("bir", 78.80, 79.00), ("bıkkınlık", 79.00, 79.80), ("tavrı", 79.80, 80.08), ("gösteremez.", 80.08, 80.58), ("Çocuklara", 80.90, 81.58), ("bunları", 81.58, 81.86),
    ("dayatıp", 81.86, 82.28), ("“Bak,", 82.30, 82.50), ("kör", 82.50, 83.06), ("olursun,", 83.06, 83.70), ("Allah", 83.70, 84.10), ("bela", 84.10, 84.48),
    ("verir,", 84.48, 84.84), ("elin", 84.84, 85.10), ("taş", 85.10, 85.30), ("keser.”", 85.30, 85.68), ("Bunlar", 85.68, 86.14), ("da", 86.14, 86.22),
    ("yanlış.", 86.22, 86.48), ("Ancak", 86.70, 87.24), ("bunlar", 87.24, 87.42), ("haktır.", 87.42, 88.02), ("Allah", 88.04, 88.52), ("böyle", 88.52, 88.84),
    ("bildiriyor.", 88.84, 89.42), ("Bil", 89.54, 89.88), ("bunu", 89.88, 90.08), ("evladım.", 90.08, 90.54), ("Ve", 90.66, 91.04), ("en", 91.04, 91.22),
    ("çok", 91.22, 91.64), ("hatayı", 91.64, 92.52), ("affeden", 92.52, 93.06), ("de", 93.06, 93.28), ("anne", 93.28, 93.60), ("babadır.", 93.60, 94.04),
    ("En", 94.12, 94.28), ("rahat", 94.28, 94.62), ("affedebilen", 94.62, 95.42), ("onlardır.", 95.42, 95.88), ("Bu", 95.96, 96.34), ("yolları", 96.34, 96.68),
    ("da", 96.68, 96.76), ("göstermeli.", 96.76, 97.38), ("Çocuklarımızın", 97.78, 98.55), ("elbette", 98.55, 98.97), ("birtakım", 98.97, 99.43), ("taşkınlıkları,", 99.43, 100.21),
    ("birtakım", 100.38, 101.05), ("aşırılıkları", 101.05, 102.01), ("olacaktır.", 102.01, 102.82), ("Çocuk,", 103.00, 103.30), ("adı", 103.30, 103.44), ("üzerinde.", 103.44, 103.88),
    ("Olacaktır.", 104.58, 105.16), ("Olduğu", 105.34, 105.72), ("zaman", 105.72, 106.04), ("da", 106.04, 106.20), ("mümkün", 106.20, 106.58), ("olan", 106.58, 106.84),
    ("en", 106.96, 107.19), ("şefkatli,", 107.19, 107.98), ("en", 108.06, 108.58), ("merhametli", 108.58, 109.36), ("biçimde", 109.36, 109.80), ("bunları", 109.80, 110.00),
    ("biz", 110.00, 110.28), ("gidermeliyiz.", 110.28, 111.20),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.98, "Evladın [anne] üzerine hiçbir hakkı yok."),
    (2.24, 3.6, "Hiçbir [hukuku] yok."),
    (3.74, 5.4, "Baba üzerine [üç hakkı] var."),
    (5.84, 8.0, "Allahu Teâlâ böyle [takdir] etmiştir."),
    (8.22, 10.32, "Anne, hiçbir şekilde"),
    (10.34, 12.94, "haklı olamayacağımız [tek kişi] annedir."),
    (12.96, 14.2, "Ne yaparsa yapsın."),
    (14.66, 16.28, "Anneye karşı sen [haklı olamazsın]."),
    (16.3, 17.6, "O senin [annen]."),
    (17.76, 18.9, "Haklı olamazsın."),
    (18.94, 21.12, "Babaya karşı [üç hakkın] var."),
    (21.16, 23.4, "Bir: [düzgün isim] vermek."),
    (23.42, 24.9, "İsim vermek [babanın] hakkıdır."),
    (25.36, 27.94, "İleride toplum içinde küçük düşmeyeceği,"),
    (27.98, 30.0, "insanların [alay etmeyeceği]"),
    (30.02, 31.38, "bir isim vermek [babaya] ait."),
    (31.4, 32.5, "Bu bir [sorumluluktur]."),
    (32.58, 34.48, "Çocuğun ileride küçük düşmemesini"),
    (34.5, 36.9, "sağlamak [babanın] işidir."),
    (37.26, 39.1, "Burada hata yapmışsa evladın [hakkı] var."),
    (39.12, 40.6, "Bunu [dava] edebilir Allah tarafından."),
    (40.68, 42.6, "İki: [düzgün yetiştirmek]."),
    (42.76, 44.94, "Yetiştirme olayı babaya ait [mesuliyet]."),
    (44.96, 46.04, "Temeli [anne] atıyor"),
    (46.06, 47.9, "ancak gerisini [baba] halledecek."),
    (48.26, 50.36, "Çocuk Allah’tan, peygamberden,"),
    (50.4, 52.26, "Allah korkusundan ve Allah için"),
    (52.28, 54.8, "[sevmekten] haberdar olmalı."),
    (54.84, 57.22, "Bunları [tattırmalıyız] çocuğumuza."),
    (57.26, 58.14, "Bu [babaların] işi."),
    (58.2, 60.34, "Ve üç: erkekler için [sünnet]"),
    (60.36, 62.0, "ettirmek yine [babanın] işidir."),
    (62.36, 64.46, "Çocuk bu [üç noktada]"),
    (64.48, 66.96, "babasıyla davalaşabilir."),
    (67.04, 68.78, "[Anne] üzerine hiçbir hukuku yok."),
    (68.82, 69.94, "Ha, bu üçün dışında"),
    (69.96, 71.8, "babayla da hiçbir hukuku yok."),
    (71.9, 73.4, "[“Öf”] demek bile yasak."),
    (73.42, 75.68, "Allahu Teâlâ anne babaya"),
    (75.7, 78.0, "“öf” demeyi [Kur’an’da] yasaklıyor."),
    (78.08, 80.76, "En ufak bir [bıkkınlık] tavrı gösteremez."),
    (80.88, 82.28, "Çocuklara bunları dayatıp"),
    (82.3, 83.68, "“Bak, [kör olursun],"),
    (83.7, 84.82, "Allah bela verir,"),
    (84.84, 85.66, "elin taş keser.”"),
    (85.68, 86.6, "Bunlar da [yanlış]."),
    (86.68, 88.0, "Ancak bunlar [haktır]."),
    (88.02, 89.5, "Allah böyle bildiriyor."),
    (89.52, 90.62, "Bil bunu [evladım]."),
    (90.64, 92.5, "Ve en çok hatayı"),
    (92.52, 94.08, "[affeden] de anne babadır."),
    (94.1, 95.92, "En rahat [affedebilen] onlardır."),
    (95.94, 97.6, "Bu [yolları] da göstermeli."),
    (97.78, 100.36, "Çocuklarımızın elbette birtakım taşkınlıkları,"),
    (100.38, 102.98, "birtakım [aşırılıkları] olacaktır."),
    (103.0, 104.3, "Çocuk, [adı üzerinde]."),
    (104.54, 105.3, "Olacaktır."),
    (105.34, 106.94, "Olduğu zaman da mümkün olan"),
    (106.96, 108.04, "en [şefkatli],"),
    (108.06, 109.78, "en [merhametli] biçimde"),
    (109.8, 111.45, "bunları biz gidermeliyiz."),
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
