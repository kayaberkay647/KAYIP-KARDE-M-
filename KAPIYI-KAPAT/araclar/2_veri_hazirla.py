#!/usr/bin/env python3
"""KAPIYI KAPAT — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Odasına çekilen ergen oğul, araya sıkışan baba ve oğlunu özleyen anne: 'Anne, kapıyı kapat.'
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 97.0           # video 99.4 sn; son söz 96.72'de biter
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Belli", 0.00, 0.32), ("bir", 0.32, 0.40), ("yaştan", 0.40, 0.82), ("sonra", 0.82, 1.10), ("erkek", 1.10, 1.62), ("çocuk", 1.62, 1.88),
    ("varsa", 1.88, 2.20), ("tabii", 2.20, 2.54), ("ki", 2.54, 2.76), ("kendi", 2.76, 3.04), ("odasına", 3.04, 3.48), ("çekiliyor", 3.48, 4.18),
    ("Her", 4.32, 4.54), ("an", 4.54, 4.84), ("her", 4.84, 5.04), ("saniye", 5.04, 5.50), ("bir", 5.50, 5.62), ("şey", 5.62, 5.78),
    ("soruyorsun", 5.78, 6.18), ("Okuldan", 6.34, 6.78), ("çıkıyor", 6.78, 7.08), ("okul", 7.08, 7.32), ("nasıl", 7.32, 7.44), ("geçti", 7.44, 7.84),
    ("Maçtan", 7.86, 8.24), ("çıkıyor", 8.24, 8.58), ("nasıl", 8.58, 8.88), ("geçti", 8.88, 9.32), ("maç", 9.32, 9.50), ("senin", 9.50, 9.70),
    ("için", 9.70, 9.92), ("Adama", 10.08, 10.36), ("sürekli", 10.36, 10.82), ("bir", 10.82, 10.92), ("şey", 10.92, 11.08), ("soruyorsun", 11.08, 11.46),
    ("O", 11.54, 11.62), ("da", 11.62, 11.76), ("odasına", 11.76, 12.18), ("gelip", 12.18, 12.46), ("kapısını", 12.46, 12.86), ("kapatıyor", 12.86, 13.26),
    ("Soru", 13.32, 13.64), ("sorulmasın", 13.64, 14.18), ("diye", 14.18, 14.34), ("kendi", 14.34, 14.64), ("alanını", 14.64, 15.02), ("belirliyor", 15.02, 15.48),
    ("dediler", 15.48, 15.74), ("Bunda", 15.78, 15.98), ("bir", 15.98, 16.04), ("problem", 16.04, 16.34), ("yok", 16.34, 16.54), ("dediler", 16.54, 16.88),
    ("Ama", 16.92, 17.06), ("karıma", 17.06, 17.38), ("bunu", 17.38, 17.52), ("anlatamıyorum", 17.52, 18.04), ("Hep", 18.16, 18.32), ("birlikte", 18.32, 18.70),
    ("olalım", 18.70, 19.10), ("istiyor", 19.10, 19.38), ("Eskisi", 19.42, 19.72), ("gibi", 19.72, 19.96), ("mıç", 19.96, 20.18), ("mıç", 20.18, 20.42),
    ("mıç", 20.42, 20.56), ("burada", 20.56, 20.90), ("olalım", 20.90, 21.18), ("istiyor", 21.18, 21.34), ("Çok", 21.40, 21.50), ("aşkından", 21.50, 21.92),
    ("ölüyor", 21.92, 22.22), ("ya", 22.22, 22.36), ("çocuk", 22.36, 22.60), ("için", 22.60, 22.92), ("Yemek", 23.04, 23.46), ("yiyoruz", 23.46, 23.76),
    ("böyle", 23.76, 24.00), ("O", 24.16, 24.44), ("da", 24.44, 24.58), ("almış", 24.58, 24.88), ("tepsisini", 24.88, 25.42), ("gitmiş", 25.42, 25.94),
    ("abi", 25.94, 26.14), ("odasında", 26.14, 26.58), ("bilgisayar", 26.58, 27.16), ("başında", 27.16, 27.48), ("yemek", 27.48, 27.70), ("yiyor", 27.70, 28.02),
    ("Diyor", 28.08, 28.32), ("ki", 28.32, 28.50), ("bak", 28.50, 28.82), ("gördün", 28.82, 29.30), ("mü", 29.30, 29.38), ("Gene", 30.00, 30.12),
    ("diyor", 30.12, 30.32), ("odasında", 30.32, 30.66), ("yemek", 30.66, 30.86), ("yiyor", 30.86, 31.12), ("Sen", 31.22, 31.42), ("diyor", 31.42, 31.64),
    ("bir", 31.64, 31.76), ("baba", 31.76, 31.94), ("olarak", 31.94, 32.22), ("buna", 32.22, 32.40), ("hiçbir", 32.40, 32.58), ("şey", 32.58, 32.76),
    ("söyleme", 32.76, 33.14), ("Biz", 33.82, 34.26), ("böyle", 34.26, 34.42), ("sende", 34.42, 34.72), ("bir", 34.72, 34.90), ("dın", 34.90, 35.12),
    ("dın", 35.12, 35.36), ("dın", 35.36, 35.54), ("diye", 35.54, 35.70), ("yemek", 35.70, 35.98), ("yiyoruz", 35.98, 36.20), ("Ben", 36.54, 36.98),
    ("dın", 36.98, 37.20), ("dın", 37.20, 37.44), ("dın'la", 37.44, 37.66), ("da", 37.66, 37.74), ("kırılıyorum", 37.74, 38.16), ("bu", 38.16, 38.26),
    ("arada", 38.26, 38.40), ("ayrı", 38.40, 38.72), ("mesele", 38.72, 38.94), ("Çok", 39.34, 39.78), ("istiyorsan", 39.78, 40.50), ("söyleyeyim", 40.50, 40.84),
    ("diyorum", 40.84, 40.96), ("Senin", 41.16, 41.54), ("kendin", 41.54, 41.92), ("istemen", 41.92, 42.26), ("lazım", 42.26, 42.48), ("benim", 42.48, 42.74),
    ("istemiyorum", 42.74, 43.22), ("Sana", 43.82, 44.26), ("diyor", 44.26, 44.48), ("buna", 44.48, 44.68), ("diyor", 44.68, 44.82), ("hiçbir", 44.82, 45.00),
    ("zaman", 45.00, 45.24), ("anlatamıyorum", 45.24, 45.90), ("ki", 45.90, 46.00), ("zaten", 46.00, 46.24), ("diyor", 46.24, 46.50), ("yani", 46.50, 46.68),
    ("Sen", 46.72, 46.98), ("diyor", 46.98, 47.10), ("sadece", 47.10, 47.34), ("benim", 47.34, 47.66), ("istediğim", 47.66, 48.04), ("için", 48.04, 48.20),
    ("bir", 48.20, 48.36), ("şey", 48.36, 48.58), ("yaparsan", 48.58, 49.06), ("onu", 49.06, 49.28), ("diyor", 49.28, 49.48), ("ben", 49.48, 49.60),
    ("artık", 49.60, 49.82), ("istemiyorum", 49.82, 50.36), ("diyorum", 50.36, 50.54), ("O", 50.76, 51.18), ("yüzden", 51.18, 51.32), ("sen", 51.32, 51.48),
    ("benim", 51.48, 51.66), ("istemediğim", 51.66, 52.14), ("bir", 52.14, 52.24), ("şey", 52.24, 52.38), ("yapıyorsun", 52.38, 52.60), ("Anlatabiliyor", 52.74, 53.18),
    ("muyum", 53.18, 53.34), ("Anlatamıyorsun", 53.62, 54.06), ("***", 54.06, 54.40), ("***", 54.40, 54.64), ("anlatamıyorsun", 54.64, 55.18), ("Anlamıyorum", 56.28, 56.72),
    ("yani", 56.72, 56.92), ("Ne", 57.32, 57.76), ("yapayım", 57.76, 58.08), ("ben", 58.08, 58.20), ("şimdi", 58.20, 58.38), ("çağırayım", 58.38, 59.02),
    ("mı", 59.02, 59.10), ("çağırmayayım", 59.10, 59.64), ("mı", 59.64, 59.74), ("Ne", 60.00, 60.10), ("istiyorsan", 60.10, 60.60), ("söyle", 60.60, 60.74),
    ("ben", 60.74, 60.92), ("de", 60.92, 60.94), ("Çok", 61.54, 62.18), ("istiyorsan", 62.18, 62.70), ("sen", 62.70, 62.82), ("git", 62.82, 63.02),
    ("dedim", 63.02, 63.16), ("söyle", 63.16, 63.42), ("Söylerim", 63.62, 64.20), ("diyor", 64.20, 64.36), ("Bak", 64.52, 64.70), ("bu", 64.70, 64.88),
    ("kadar", 64.88, 65.26), ("sinirli", 65.26, 65.66), ("kadın", 65.66, 65.90), ("Tık", 66.04, 66.22), ("tık", 66.22, 66.48), ("tık", 66.48, 67.08),
    ("Oğluşum", 68.02, 68.66), ("Babanla", 70.18, 70.82), ("yemek", 70.82, 71.08), ("yiyoruz", 71.08, 71.80), ("Sen", 72.26, 72.58), ("de", 72.58, 73.06),
    ("gelmek", 73.06, 73.58), ("istemiyorsun", 73.58, 74.28), ("istemezsin", 74.28, 75.12), ("Tamam", 75.32, 75.96), ("Anne", 76.30, 76.66), ("Kapıyı", 78.10, 78.74),
    ("kapat", 78.74, 79.24), ("Böyle", 80.08, 80.72), ("kendi", 80.72, 81.36), ("yüzüne", 81.36, 81.86), ("kapıyı", 81.86, 82.40), ("kapatıyor", 82.40, 82.78),
    ("kadın", 82.78, 82.94), ("zavallı", 82.94, 83.42), ("böyle", 83.42, 83.54), ("Sonra", 83.68, 84.06), ("böyle", 84.06, 84.22), ("gözyaşlarını", 84.22, 85.16),
    ("böyle", 85.16, 85.32), ("silerek", 85.32, 85.72), ("benim", 85.72, 85.94), ("yanıma", 85.94, 86.26), ("gelmiş", 86.26, 86.56), ("Diyor", 86.76, 87.36),
    ("ki", 87.36, 87.54), ("bak", 87.54, 87.86), ("sana", 87.86, 88.06), ("bir", 88.06, 88.22), ("şey", 88.22, 88.32), ("söyleyeceğim", 88.32, 88.66),
    ("Bu", 88.70, 88.78), ("çocuğun", 88.78, 89.10), ("özgürlüğe", 89.10, 89.52), ("ihtiyacı", 89.52, 89.86), ("var", 89.86, 89.98), ("Bunu", 90.00, 90.42),
    ("ona", 90.42, 90.56), ("vereceksin", 90.56, 91.02), ("tamam", 91.02, 91.36), ("mı", 91.36, 91.62), ("Bu", 92.04, 92.50), ("nedir", 92.50, 92.84),
    ("oğlum", 92.84, 92.98), ("ya", 92.98, 93.18), ("Öyle", 93.48, 93.94), ("de", 93.94, 94.14), ("dönüyor", 94.14, 94.48), ("bana", 94.48, 94.64),
    ("giriyor", 94.64, 95.04), ("Böyle", 95.06, 95.22), ("de", 95.22, 95.42), ("dönüyor", 95.42, 95.70), ("bana", 95.70, 95.90), ("giriyor", 95.90, 96.18),
    ("kardeşim", 96.18, 96.38), ("Görüşürüz", 96.38, 96.72),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.2, "Belli bir yaştan sonra erkek çocuk varsa,"),
    (2.2, 4.2, "tabii ki [kendi odasına çekiliyor.]"),
    (4.3, 6.2, "Her an, her saniye [bir şey soruyorsun.]"),
    (6.3, 7.85, "Okuldan çıkıyor: [\"Okul nasıl geçti?\"]"),
    (7.86, 9.95, "Maçtan çıkıyor: [\"Nasıl geçti maç senin için?\"]"),
    (10.05, 11.5, "Adama [sürekli bir şey soruyorsun.]"),
    (11.52, 13.3, "O da odasına gelip [kapısını kapatıyor.]"),
    (13.3, 15.76, "\"Soru sorulmasın diye [kendi alanını belirliyor\"] dediler."),
    (15.78, 16.9, "\"Bunda [bir problem yok\"] dediler."),
    (16.92, 18.1, "Ama [karıma bunu anlatamıyorum.]"),
    (18.16, 19.4, "[Hep birlikte olalım] istiyor."),
    (19.42, 21.36, "Eskisi gibi [mıç mıç mıç,] burada olalım istiyor."),
    (21.4, 22.95, "Çok [aşkından ölüyor] ya çocuk için."),
    (23.04, 24.05, "Yemek yiyoruz böyle."),
    (24.16, 26.15, "O da almış [tepsisini] gitmiş abi,"),
    (26.15, 28.05, "odasında [bilgisayar başında] yemek yiyor."),
    (28.08, 29.5, "Diyor ki: [\"Bak, gördün mü?\"]"),
    (29.9, 31.15, "\"Gene odasında [yemek yiyor.]\""),
    (31.2, 33.2, "\"Sen bir baba olarak [buna hiçbir şey söyleme.]\""),
    (33.8, 36.25, "Biz böyle sende bir [dın dın dın] diye yemek yiyoruz."),
    (36.5, 38.95, "Ben [dın dın dın'la da kırılıyorum] bu arada, ayrı mesele."),
    (39.3, 40.98, "\"[Çok istiyorsan] söyleyeyim\" diyorum."),
    (41.1, 43.25, "\"Senin kendin [istemen lazım,] ben istemiyorum.\""),
    (43.8, 46.7, "\"Sana diyor, buna diyor, [hiçbir zaman anlatamıyorum ki zaten\"] diyor yani."),
    (46.72, 50.55, "\"Sen sadece [benim istediğim için] bir şey yaparsan, onu ben artık istemiyorum.\""),
    (50.76, 52.62, "\"O yüzden sen [benim istemediğim] bir şey yapıyorsun.\""),
    (52.7, 53.45, "[Anlatabiliyor muyum?]"),
    (53.6, 55.25, "[Anlatamıyorsun] ***, anlatamıyorsun."),
    (56.25, 56.95, "Anlamıyorum yani."),
    (57.3, 59.8, "Ne yapayım ben şimdi, [çağırayım mı, çağırmayayım mı?]"),
    (60.0, 61.0, "Ne istiyorsan söyle ben de."),
    (61.5, 63.45, "\"[Çok istiyorsan sen git,]\" dedim, \"söyle.\""),
    (63.6, 64.42, "[\"Söylerim\"] diyor."),
    (64.5, 65.95, "Bak, [bu kadar sinirli] kadın."),
    (66.0, 67.2, "[Tık tık tık.]"),
    (68.0, 68.75, "\"[Oğluşum.]\""),
    (70.15, 71.85, "\"Babanla [yemek yiyoruz.]\""),
    (72.2, 75.15, "\"Sen de gelmek istemiyorsun, [istemezsin.]\""),
    (75.3, 76.0, "\"Tamam.\""),
    (76.28, 76.75, "\"[Anne.]\""),
    (78.08, 79.3, "\"[Kapıyı kapat.]\""),
    (80.05, 83.55, "Böyle [kendi yüzüne kapıyı kapatıyor] kadın, zavallı böyle."),
    (83.68, 86.6, "Sonra böyle [gözyaşlarını silerek] benim yanıma gelmiş."),
    (86.76, 88.68, "Diyor ki: \"Bak, [sana bir şey söyleyeceğim.]"),
    (88.7, 90.0, "Bu çocuğun [özgürlüğe ihtiyacı var.]"),
    (90.0, 91.65, "Bunu ona [vereceksin,] tamam mı?\""),
    (92.0, 93.2, "[Bu nedir oğlum ya?]"),
    (93.45, 95.05, "Öyle de dönüyor [bana giriyor,]"),
    (95.06, 96.8, "böyle de dönüyor [bana giriyor] kardeşim. Görüşürüz."),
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
BIPLER = [(54.04, 54.66)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.97 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [4.25, 6.28, 7.85, 10.0, 11.5, 13.3, 16.9, 19.4, 23.0, 24.1, 28.05, 33.2, 36.45, 39.0, 43.7, 50.6, 53.5, 56.2, 61.4, 63.55, 66.0, 67.9, 76.1, 79.45, 83.65, 86.7, 91.75]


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
for t0 in (0.15, 16.0):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * max(float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))), 0.6 * float(np.sqrt(np.mean(konusma ** 2)))))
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
