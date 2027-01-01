#!/usr/bin/env python3
"""CENNETTE EŞLER — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Evli bir müminin cennette eşiyle karşılaşması, evliliğin ebedî oluşu ve suret yerine kalp güzelliğine bakmak üzerine bir sohbet. Anlatan kişi gösterilmedi; cennet sahneleri temsilîdir, huri çizilmedi, yalnız ışıkla anlatıldı. Videodaki rivayetler ayrıca doğrulanmadı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 110.7           # kaynak 110.74 sn; sözler 110.4 sn’de bitiyor
KAPANIS, HAVA, LEVHA = 6.2, "su", 112.35     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
SFX = [(0.4, 'kapi', 0.08), (1.2, 'yuksel', 0.08), (5.4, 'billur', 0.12), (9.2, 'kalp', 0.12), (12.0, 'billur', 0.1), (17.0, 'yuksel', 0.08), (19.4, 'tik', 0.1), (21.2, 'billur', 0.12), (26.6, 'yuksel', 0.12), (27.3, 'billur', 0.14), (29.2, 'ruzgar', 5.6, 0.09), (43.0, 'billur', 0.12), (49.1, 'damla', 0.12), (55.4, 'billur', 0.1), (57.3, 'tik', 0.08), (65.2, 'sayfa', 0.12), (71.6, 'in', 0.1), (74.0, 'derin', 0.1), (77.0, 'yuksel', 0.12), (83.9, 'billur', 0.14), (88.6, 'yuksel', 0.1), (92.4, 'billur', 0.12), (98.2, 'titre', 0.1), (104.3, 'kalp', 0.12), (105.6, 'kalp', 0.12), (109.0, 'billur', 0.12)]      # [saniye, ses, güç]
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Evli", 0.00, 0.24), ("bir", 0.24, 0.44), ("insan", 0.44, 0.84), ("cennete", 0.84, 1.44), ("girdiği", 1.44, 1.88), ("zaman,", 1.88, 2.14),
    ("orada", 2.17, 2.46), ("hanımıyla", 2.46, 3.30), ("ilk", 3.30, 3.64), ("defa", 3.64, 4.08), ("karşılaştığında", 4.08, 5.00), ("ona", 5.02, 5.36),
    ("baktığı", 5.36, 5.92), ("zaman", 5.92, 6.22), ("onun", 6.22, 6.56), ("güzelliğinden", 6.56, 7.32), ("o", 7.33, 7.60), ("kadar", 7.60, 7.82),
    ("etkilenecek", 7.82, 8.66), ("ki", 8.66, 8.88), ("bir", 8.88, 9.24), ("süre", 9.24, 9.64), ("kendini", 9.64, 10.10), ("kaybedecek,", 10.10, 10.74),
    ("kendine", 10.78, 11.14), ("gelemeyecek.", 11.14, 11.64), ("Yani", 11.65, 11.84), ("o", 11.84, 12.12), ("kadar", 12.12, 12.36), ("güzel", 12.36, 12.82),
    ("ki", 12.82, 13.02), ("eşi", 13.02, 13.26), ("karşısında,", 13.26, 13.76), ("dünyadaki", 13.77, 14.52), ("halinden", 14.52, 15.44), ("ne", 15.44, 15.80),
    ("kadar", 15.80, 16.04), ("daha", 16.04, 16.28), ("güzelleşmişse", 16.28, 17.26), ("kendini", 17.28, 17.92), ("kaybedecek", 17.92, 18.68), ("bakarken.", 18.68, 19.16),
    ("Bu", 19.18, 19.46), ("kaybettiği", 19.46, 20.06), ("süre", 20.06, 20.34), ("ne", 20.34, 20.46), ("kadar", 20.46, 20.70), ("biliyor", 20.70, 20.96),
    ("musun?", 20.96, 21.16), ("Kırk", 21.17, 21.76), ("sene.", 21.76, 22.06), ("Kırk", 22.16, 22.56), ("sene", 22.56, 22.72), ("kendine", 22.72, 23.10),
    ("gelemeyecek.", 23.10, 23.70), ("Sonra", 23.76, 24.00), ("başını", 24.00, 24.36), ("çevirecek.", 24.36, 24.92), ("Tekrar", 25.00, 25.56), ("baktığında", 25.56, 26.20),
    ("Allah", 26.20, 26.72), ("onu", 26.72, 27.06), ("daha", 27.06, 27.42), ("da", 27.42, 27.60), ("güzelleştirmiş", 27.60, 28.32), ("olacak.", 28.32, 28.54),
    ("Zaten", 28.90, 29.36), ("cennette", 29.36, 29.92), ("sürekli", 29.92, 30.62), ("esen", 30.62, 31.00), ("rüzgâr", 31.00, 31.68), ("müminleri,", 31.70, 32.46),
    ("erkek", 32.46, 33.00), ("olsun", 33.00, 33.24), ("hanım", 33.24, 33.66), ("olsun,", 33.66, 33.82), ("daha", 33.82, 34.20), ("da", 34.20, 34.38),
    ("güzelleştiriyor.", 34.38, 35.14), ("Onların", 35.26, 35.64), ("yüzlerindeki", 35.64, 36.28), ("cemali", 36.28, 36.76), ("daha", 36.76, 36.96), ("da", 36.96, 37.12),
    ("arttırıyor.", 37.12, 37.66), ("Evlilik", 37.82, 38.22), ("sadece", 38.22, 38.48), ("dünya", 38.48, 39.04), ("ihtiyaçlarından", 39.04, 39.80), ("ötürü", 39.80, 40.10),
    ("yapılmış", 40.10, 40.50), ("bir", 40.50, 40.64), ("beraberlik", 40.64, 41.38), ("değil.", 41.38, 41.60), ("Ebedî", 41.80, 42.30), ("hayatta", 42.30, 42.78),
    ("devam", 42.78, 43.08), ("edecek", 43.08, 43.54), ("olan", 43.54, 43.70), ("bir", 43.70, 43.88), ("beraberlik.", 43.88, 44.54), ("Yani", 44.70, 44.94),
    ("bu", 44.94, 45.16), ("ne", 45.16, 45.32), ("demek?", 45.32, 45.68), ("Eşimiz", 45.74, 46.24), ("ahirette", 46.24, 47.06), ("de", 47.06, 47.22),
    ("eşimiz", 47.22, 47.60), ("olacak.", 47.60, 47.90), ("Yani", 48.16, 48.40), ("bu", 48.40, 48.54), ("ne", 48.54, 48.66), ("demek?", 48.66, 49.00),
    ("“Yandık…”", 49.10, 49.64), ("Değil", 49.66, 49.98), ("tabii", 49.98, 50.18), ("ki.", 50.18, 50.42), ("Bazı", 50.42, 50.92), ("kardeşlerimiz", 50.92, 51.62),
    ("dünyada", 51.62, 52.16), ("eşlerine", 52.16, 52.72), ("sabrettiklerini", 52.72, 53.52), ("söylüyor.", 53.52, 54.04), ("Bunu", 54.14, 54.38), ("da", 54.38, 54.52),
    ("ahireti", 54.52, 54.98), ("kazanmak", 54.98, 55.44), ("için", 55.44, 55.62), ("yaptıklarını", 55.62, 56.10), ("söylüyor.", 56.10, 56.56), ("Eşlerinin", 56.60, 57.18),
    ("ahirette", 57.18, 57.92), ("de", 57.92, 58.08), ("onların", 58.08, 58.52), ("hanımı", 58.52, 58.98), ("veya", 58.98, 59.16), ("kocası", 59.16, 59.70),
    ("olup", 59.72, 60.08), ("olmayacağını", 60.08, 60.80), ("sorabiliyorlar.", 60.80, 61.52), ("Dünyalık", 61.76, 62.32), ("aklımızla", 62.32, 62.98), ("bakınca", 62.98, 63.46),
    ("anlayamıyoruz.", 63.46, 64.08), ("Ama", 64.28, 64.60), ("rivayette", 64.60, 65.24), ("verilen", 65.24, 65.76), ("kıstasla", 65.76, 66.48), ("anlatayım.", 66.48, 67.02),
    ("Bir", 67.12, 67.46), ("hurinin", 67.46, 67.98), ("güzelliği", 67.98, 68.78), ("dünyadaki", 68.78, 69.66), ("güzelliklerden", 69.66, 70.54), ("ne", 70.54, 70.74),
    ("kadar", 70.74, 70.96), ("üstün?", 70.96, 71.30), ("Bir", 71.31, 71.52), ("saçının", 71.52, 72.00), ("teli", 72.00, 72.34), ("dünyaya", 72.34, 72.74),
    ("düşse", 72.74, 73.12), ("dünyada", 73.13, 73.62), ("çıkmamış", 73.62, 74.16), ("savaş", 74.16, 74.46), ("çıkacak", 74.46, 74.84), ("derecede.", 74.84, 75.22),
    ("O", 75.34, 75.58), ("kadar", 75.58, 75.82), ("güzel.", 75.82, 76.24), ("Ondan", 76.32, 76.78), ("yayılan", 76.78, 77.22), ("parıltı", 77.22, 77.98),
    ("doğuyu", 77.98, 78.42), ("ve", 78.42, 78.56), ("batıyı", 78.56, 78.84), ("kaplayacak", 78.84, 79.48), ("derecede.", 79.48, 79.96), ("İşte", 79.97, 80.30),
    ("evli", 80.30, 81.00), ("bir", 81.00, 81.16), ("müminin", 81.16, 81.82), ("cennetteki", 81.82, 82.74), ("hanımı", 82.74, 83.52), ("o", 83.52, 83.96),
    ("huriden", 83.96, 84.34), ("70", 84.34, 84.68), ("bin", 84.68, 85.02), ("kat", 85.02, 85.24), ("daha", 85.24, 85.50), ("güzel.", 85.50, 85.80),
    ("Rivayette", 85.94, 86.54), ("diyor", 86.54, 86.82), ("ki:", 86.82, 87.12), ("Bir", 87.12, 87.42), ("mumun", 87.42, 87.86), ("ışığının", 87.86, 88.52),
    ("güneşle", 88.52, 89.40), ("kıyaslanması", 89.40, 90.14), ("nasılsa,", 90.14, 90.74), ("hurinin", 90.75, 91.38), ("güzelliğiyle", 91.38, 92.06), ("cennetteki", 92.06, 92.84),
    ("hanımın", 92.84, 93.22), ("kıyaslanması", 93.24, 94.00), ("o", 94.00, 94.38), ("kadar", 94.38, 94.54), ("farklıdır.", 94.54, 95.14), ("Kısacası", 95.38, 95.98),
    ("bu", 95.98, 96.32), ("dünyada", 96.32, 96.84), ("dış", 96.84, 97.22), ("güzelliğe", 97.22, 97.90), ("sevgimizi", 97.90, 98.44), ("bina", 98.44, 98.74),
    ("etmeyelim.", 98.74, 99.42), ("Ebediyette", 99.50, 100.24), ("de", 100.24, 100.46), ("evliliğimizin", 100.46, 101.26), ("devam", 101.26, 101.50), ("edeceğini", 101.50, 102.06),
    ("düşünerek", 102.06, 102.58), ("hanımımızın", 102.58, 103.38), ("veya", 103.38, 103.52), ("kocamızın", 103.52, 104.22), ("kalbî", 104.22, 104.84), ("güzelliğine,", 104.84, 105.48),
    ("ruhî", 105.52, 105.88), ("güzelliğine", 105.88, 106.44), ("bakalım.", 106.44, 106.72), ("Suret", 106.72, 107.46), ("çirkinleşse", 107.46, 108.06), ("de", 108.06, 108.26),
    ("ahlak", 108.27, 108.88), ("gittikçe", 108.88, 109.50), ("güzelleşecektir.", 109.50, 110.36),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.165, "[Evli bir insan] cennete girdiği zaman,"),
    (2.17, 5.0, "orada hanımıyla [ilk defa] karşılaştığında"),
    (5.02, 7.32, "ona baktığı zaman onun [güzelliğinden]"),
    (7.33, 10.77, "o kadar etkilenecek ki bir süre [kendini kaybedecek,]"),
    (10.78, 11.64, "kendine gelemeyecek."),
    (11.65, 13.765, "Yani [o kadar güzel ki] eşi karşısında,"),
    (13.77, 17.27, "dünyadaki halinden ne kadar [daha güzelleşmişse]"),
    (17.28, 19.17, "kendini kaybedecek bakarken."),
    (19.18, 21.16, "Bu kaybettiği süre [ne kadar] biliyor musun?"),
    (21.17, 22.12, "[Kırk sene.]"),
    (22.16, 23.73, "[Kırk sene] kendine gelemeyecek."),
    (23.76, 24.96, "Sonra [başını çevirecek.]"),
    (25.0, 28.62, "Tekrar baktığında Allah onu [daha da güzelleştirmiş] olacak."),
    (28.9, 31.69, "Zaten cennette sürekli esen [rüzgâr]"),
    (31.7, 35.2, "müminleri, erkek olsun hanım olsun, [daha da güzelleştiriyor.]"),
    (35.25, 37.74, "Onların yüzlerindeki [cemali] daha da arttırıyor."),
    (37.8, 41.67, "Evlilik sadece [dünya ihtiyaçlarından] ötürü yapılmış bir beraberlik değil."),
    (41.78, 44.62, "[Ebedî hayatta] devam edecek olan bir beraberlik."),
    (44.68, 45.71, "Yani bu ne demek?"),
    (45.73, 47.97, "[Eşimiz] ahirette de eşimiz olacak."),
    (48.14, 49.06, "Yani bu ne demek?"),
    (49.08, 49.655, "[“Yandık…”]"),
    (49.66, 50.415, "Değil tabii ki."),
    (50.42, 54.09, "Bazı kardeşlerimiz dünyada eşlerine [sabrettiklerini] söylüyor."),
    (54.12, 56.58, "Bunu da [ahireti kazanmak] için yaptıklarını söylüyor."),
    (56.6, 59.71, "Eşlerinin ahirette de onların [hanımı veya kocası]"),
    (59.72, 61.56, "olup olmayacağını [sorabiliyorlar.]"),
    (61.74, 64.12, "[Dünyalık aklımızla] bakınca anlayamıyoruz."),
    (64.26, 67.06, "Ama [rivayette] verilen kıstasla anlatayım."),
    (67.1, 71.3, "Bir [hurinin güzelliği] dünyadaki güzelliklerden ne kadar üstün?"),
    (71.305, 73.125, "Bir [saçının teli] dünyaya düşse"),
    (73.13, 75.26, "dünyada [çıkmamış savaş] çıkacak derecede."),
    (75.32, 76.28, "O kadar güzel."),
    (76.3, 79.96, "Ondan yayılan [parıltı] doğuyu ve batıyı kaplayacak derecede."),
    (79.965, 83.515, "İşte evli bir müminin [cennetteki hanımı]"),
    (83.52, 85.85, "o huriden [70 bin kat] daha güzel."),
    (85.92, 87.12, "Rivayette diyor ki:"),
    (87.125, 90.75, "Bir [mumun] ışığının [güneşle] kıyaslanması nasılsa,"),
    (90.755, 93.23, "hurinin güzelliğiyle cennetteki hanımın"),
    (93.24, 95.2, "kıyaslanması [o kadar farklıdır.]"),
    (95.36, 99.45, "Kısacası bu dünyada [dış güzelliğe] sevgimizi bina etmeyelim."),
    (99.5, 102.57, "Ebediyette de evliliğimizin [devam edeceğini] düşünerek"),
    (102.58, 106.715, "hanımımızın veya kocamızın [kalbî güzelliğine,] ruhî güzelliğine bakalım."),
    (106.72, 108.265, "Suret [çirkinleşse] de"),
    (108.27, 110.45, "[ahlak] gittikçe güzelleşecektir."),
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
