#!/usr/bin/env python3
"""AKÜ SUYU — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Sanayide çırak olan adam anlatır: öğlen çayında ona kapakları açık bir akü bırakırlar; akü suyu pantolonu eritir, motora biner…
Kendi çizdiğimiz stüdyoda anlatıcı + gülen sunucu, araya anı sahneleri. Anlatıcının ağzı yalnız kelime aralıklarında oynar (kahkahalar sunucuda).
Baba ve oğul yalnız kendi alıntılarında konuşur. Üç küfür yumuşak bıpla kapatıldı; çıplaklık yok (sansür bandı).
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 88.3           # video 89.28 sn; son söz 87.12'de biter, ardından kahkaha
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Ben", 0.00, 0.16), ("Pınar", 0.16, 0.40), ("Sarı", 0.40, 0.64), ("Sanayisi", 0.64, 0.96), ("nde", 0.96, 1.06), ("çalışıyorum", 1.06, 1.42),
    ("Babam", 1.50, 1.76), ("dedi", 1.76, 1.88), ("ki", 1.88, 2.04), ("senden", 2.04, 2.36), ("bir", 2.36, 2.44), ("bok", 2.44, 2.58),
    ("olmaz", 2.58, 2.76), ("zaten", 2.76, 2.98), ("dedi", 2.98, 3.20), ("Git", 3.28, 3.48), ("yazın", 3.48, 3.74), ("dedi", 3.74, 3.82),
    ("3", 3.82, 3.94), ("ay", 3.94, 4.10), ("sigara", 4.10, 4.46), ("paranı", 4.46, 4.76), ("kazan", 4.76, 4.96), ("Benim", 5.00, 5.10),
    ("paketimden", 5.10, 5.52), ("alma", 5.52, 5.68), ("ne", 5.68, 5.82), ("yaparsan", 5.82, 6.12), ("yap", 6.12, 6.22), ("dedi", 6.22, 6.38),
    ("Tamam", 6.52, 6.80), ("dedim", 6.80, 6.96), ("be", 6.96, 7.10), ("sana", 7.10, 7.42), ("mı", 7.42, 7.60), ("eyvallah", 7.60, 7.80),
    ("edeceğim", 7.80, 8.06), ("o", 8.06, 8.18), ("zaman", 8.18, 8.30), ("Tabi", 8.42, 8.50), ("iki", 8.50, 8.66), ("tane", 8.66, 8.80),
    ("yapıştırdı", 8.80, 9.24), ("gittik", 9.24, 9.54), ("Lastikçi", 10.06, 10.46), ("onun", 10.46, 10.58), ("yanına", 10.58, 10.86), ("verdi", 10.86, 11.06),
    ("İnan", 11.18, 11.38), ("aldığım", 11.38, 11.72), ("para", 11.72, 11.82), ("üstümdeki", 11.82, 12.24), ("kıyafeti", 12.24, 12.62), ("yıkamaz", 12.62, 12.92),
    ("Sanayi", 13.04, 13.34), ("de", 13.34, 13.48), ("p***", 13.48, 13.74), ("dolu", 13.74, 13.92), ("Bütün", 14.02, 14.26), ("itleri", 14.26, 14.68),
    ("atmaları", 14.78, 15.34), ("yanaşmaları", 15.44, 16.00), ("işe", 16.00, 16.20), ("yaramayan", 16.20, 16.52), ("ne", 16.52, 16.64), ("kadar", 16.64, 16.78),
    ("anadan", 16.78, 17.04), ("babadan", 17.04, 17.34), ("bedduala", 17.34, 17.78), ("varsa", 17.78, 18.04), ("kimini", 18.04, 18.44), ("lastikçinin", 18.44, 18.98),
    ("yanına", 18.98, 19.32), ("kimisini", 19.32, 19.74), ("otoelektrikçinin", 19.74, 20.52), ("yanına", 20.52, 20.74), ("vermiş", 20.74, 21.04), ("Bu", 21.08, 21.16),
    ("kadar", 21.16, 21.32), ("p***", 21.32, 21.56), ("olduğu", 21.56, 21.70), ("arada", 21.70, 22.00), ("hiç", 22.00, 22.28), ("olağanüstü", 22.28, 22.86),
    ("bir", 22.86, 22.98), ("hali", 22.98, 23.12), ("olmaz", 23.12, 23.30), ("mı", 23.30, 23.54), ("Olur", 23.54, 23.70), ("Şimdi", 23.70, 23.92),
    ("ben", 23.92, 24.04), ("de", 24.04, 24.14), ("sanayiye", 24.14, 24.48), ("yine", 24.48, 24.66), ("düşmüşüm", 24.66, 25.06), ("böyle", 25.06, 25.18),
    ("salak", 25.18, 25.52), ("salak", 25.52, 25.78), ("etrafıma", 25.78, 26.16), ("bakınıyorum", 26.16, 26.56), ("Lastik", 26.58, 26.92), ("tamir", 26.92, 27.20),
    ("etmeyi", 27.20, 27.44), ("falan", 27.44, 27.56), ("öğreniyorum", 27.56, 28.02), ("Sanayinin", 28.08, 28.42), ("bütün", 28.42, 28.68), ("p***leri", 28.68, 29.12),
    ("benden", 29.12, 29.38), ("öncekiler", 29.38, 29.80), ("deviricilik", 29.80, 30.22), ("yapacaklar", 30.22, 30.70), ("Bana", 30.76, 30.90), ("bir", 30.90, 31.04),
    ("şey", 31.04, 31.16), ("yapmaları", 31.16, 31.56), ("lazım", 31.56, 31.82), ("ama", 31.82, 31.94), ("ben", 31.94, 32.08), ("onlara", 32.08, 32.28),
    ("pek", 32.28, 32.50), ("yaklaşmıyorum", 32.50, 33.06), ("Öğlen", 33.14, 33.36), ("yemeğine", 33.36, 33.72), ("gideceğiz", 33.72, 34.06), ("işte", 34.06, 34.26),
    ("Çay", 34.38, 34.56), ("söylediler", 34.56, 34.90), ("bir", 34.90, 35.00), ("posta", 35.00, 35.28), ("Gittim", 35.30, 35.58), ("karşı", 35.58, 35.78),
    ("dükkana", 35.78, 36.12), ("gel", 36.12, 36.30), ("dedi", 36.30, 36.42), ("çağırdı", 36.42, 36.80), ("Şenol", 36.80, 37.02), ("abi", 37.02, 37.20),
    ("Şimdi", 37.36, 37.42), ("herkes", 37.42, 37.72), ("sandalyelerine", 37.72, 38.46), ("oturmuş", 38.46, 38.88), ("Bana", 38.88, 39.02), ("da", 39.02, 39.10),
    ("bir", 39.10, 39.22), ("tane", 39.22, 39.34), ("akü", 39.34, 39.58), ("bırakmışlar", 39.58, 40.02), ("Kapakları", 40.12, 40.46), ("da", 40.46, 40.54),
    ("açık", 40.54, 40.74), ("Ben", 40.90, 41.02), ("ilk", 41.02, 41.18), ("oturduğum", 41.18, 41.60), ("zaman", 41.60, 41.72), ("kot", 41.72, 41.88),
    ("pantolonla", 41.88, 42.36), ("pek", 42.36, 42.48), ("anlayamadım", 42.48, 43.02), ("onun", 43.02, 43.14), ("ne", 43.14, 43.28), ("olduğunu", 43.28, 43.48),
    ("Onlar", 43.64, 43.88), ("biliyor", 43.88, 44.12), ("ne", 44.12, 44.32), ("kadar", 44.32, 44.58), ("da", 44.58, 44.68), ("pantolonu", 44.68, 45.24),
    ("eritebileceğini", 45.24, 45.88), ("o", 45.88, 45.98), ("akü", 45.98, 46.20), ("suyunun", 46.20, 46.52), ("Çayı", 46.58, 46.76), ("içtim", 46.76, 47.12),
    ("sigarayı", 47.14, 47.46), ("içtim", 47.46, 47.74), ("Bana", 47.74, 47.90), ("git", 47.90, 48.04), ("dediler", 48.04, 48.28), ("Zahit", 48.28, 48.52),
    ("abiden", 48.52, 48.82), ("köfteyi", 48.82, 49.18), ("Zahit'ten", 49.18, 49.52), ("5", 49.58, 49.66), ("porsiyon", 49.66, 50.08), ("ekmek", 50.08, 50.32),
    ("içine", 50.32, 50.50), ("köfte", 50.50, 50.80), ("al", 50.80, 50.90), ("Motosiklet", 50.90, 51.26), ("burada", 51.26, 51.40), ("Ayağa", 51.58, 51.86),
    ("kalktım", 51.86, 52.30), ("Ben", 52.34, 52.46), ("bir", 52.46, 52.64), ("soğukluk", 52.64, 53.16), ("ilk", 53.16, 53.30), ("başta", 53.30, 53.50),
    ("hissettim", 53.50, 53.94), ("ama", 53.94, 54.08), ("anlayamadım", 54.08, 55.32), ("onu", 55.32, 55.46), ("Abi", 55.56, 55.70), ("götümdeki", 55.70, 56.22),
    ("don", 56.22, 56.44), ("tülbent", 56.44, 56.92), ("bezi", 56.92, 57.12), ("gibi", 57.12, 57.26), ("olmuş", 57.26, 57.46), ("Pantolon", 58.52, 59.00),
    ("komple", 59.00, 59.40), ("gitmiş", 59.40, 59.80), ("Yer", 59.90, 60.16), ("yer", 60.16, 60.30), ("büyük", 60.30, 60.50), ("delikler", 60.50, 61.00),
    ("Bir", 61.40, 61.88), ("atladım", 61.88, 62.22), ("motora", 62.22, 62.64), ("Ve", 62.70, 62.82), ("şöyle", 62.82, 63.00), ("Anladım", 63.82, 64.30),
    ("ama", 64.30, 64.46), ("soğuk", 64.46, 64.82), ("bir", 64.82, 64.94), ("yerden", 64.94, 65.18), ("alıyor", 65.18, 65.46), ("yani", 65.46, 65.70),
    ("Kafayı", 66.06, 66.54), ("bir", 66.54, 66.70), ("çevirdim", 66.70, 67.20), ("aynadan", 67.20, 67.56), ("Benim", 67.60, 67.84), ("götümde", 67.84, 68.30),
    ("ne", 68.30, 68.44), ("pantolon", 68.44, 68.86), ("kalmış", 68.86, 69.22), ("ne", 69.22, 69.34), ("don", 69.34, 69.54), ("Kabak", 69.72, 70.04),
    ("gibi", 70.04, 70.22), ("çıkmış", 70.22, 70.58), ("böyle", 70.58, 70.72), ("bir", 70.72, 70.86), ("de", 70.86, 70.90), ("oturmuş", 70.90, 71.24),
    ("mu", 71.24, 71.26), ("motora", 71.26, 71.64), ("böyle", 71.64, 71.78), ("Abi", 71.88, 72.08), ("onları", 72.08, 72.42), ("görür", 72.42, 72.82),
    ("görmez", 72.82, 73.12), ("atladım", 73.12, 73.60), ("motordan", 73.60, 73.96), ("yere", 73.96, 74.14), ("oturdum", 74.14, 74.60), ("Hiç", 75.74, 76.22),
    ("kalkmadım", 76.22, 76.70), ("Sanayiye", 76.72, 77.12), ("bir", 77.12, 77.26), ("girdim", 77.26, 77.54), ("Sanayi", 77.54, 77.86), ("yıkılıyor", 77.86, 78.30),
    ("yıkılıyor", 78.30, 78.66), ("Allah'tan", 78.74, 79.12), ("fotoğraf", 79.12, 79.50), ("makineleri", 79.50, 79.82), ("yok", 79.82, 80.04), ("o", 80.04, 80.16),
    ("zaman", 80.16, 80.32), ("Arkadan", 80.42, 80.68), ("bir", 80.68, 80.84), ("çeksinler", 80.84, 81.20), ("böyle", 81.20, 81.32), ("var", 81.32, 81.44),
    ("ya", 81.44, 81.60), ("Apple", 81.66, 81.80), ("gibi", 81.80, 82.02), ("böyle", 82.02, 82.20), ("arkadan", 82.20, 82.52), ("Amblem", 82.70, 83.14),
    ("böyle", 83.14, 83.38), ("Bıraktım", 83.68, 84.12), ("işim", 84.12, 84.28), ("işi", 84.28, 84.38), ("gitmedim", 84.38, 84.70), ("zaten", 84.70, 84.94),
    ("bir", 84.94, 85.14), ("daha", 85.14, 85.26), ("Benim", 85.42, 85.86), ("illa", 85.86, 86.16), ("ki", 86.16, 86.20), ("bir", 86.20, 86.30),
    ("sigara", 86.30, 86.60), ("içmem", 86.60, 86.82), ("şart", 86.82, 87.12),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0, 1.46, "Ben [Pınarhisar sanayisinde] çalışıyorum."),
    (1.5, 3.22, "Babam dedi ki: \"Senden [bir bok olmaz] zaten.\""),
    (3.28, 4.98, "\"Git yazın [3 ay] sigara paranı kazan."),
    (5.0, 6.4, "[Benim paketimden alma,] ne yaparsan yap.\""),
    (6.52, 8.32, "\"Tamam!\" dedim, \"[Sana mı eyvallah] edeceğim?\""),
    (8.42, 9.6, "Tabii [iki tane yapıştırdı,] gittik."),
    (10.06, 11.1, "[Lastikçinin] yanına verdi."),
    (11.18, 12.96, "İnan, aldığım para [üstümdeki kıyafeti yıkamaz.]"),
    (13.04, 13.96, "Sanayi de *** dolu."),
    (14.02, 16.0, "Bütün [itleri, atmaları, yanaşmaları,]"),
    (16.0, 18.04, "işe yaramayan, [anadan babadan beddualı] ne varsa"),
    (18.04, 21.06, "kimini [lastikçinin], kimini [oto elektrikçinin] yanına vermiş."),
    (21.08, 23.68, "Bu kadar *** olan yerde [olağanüstü] bir hâl olmaz mı? Olur."),
    (23.7, 26.56, "Ben de sanayiye düşmüşüm, [salak salak] etrafıma bakınıyorum."),
    (26.58, 28.04, "[Lastik tamir etmeyi] öğreniyorum."),
    (28.08, 30.72, "Sanayinin bütün ***leri, benden öncekiler, [deviricilik] yapacaklar."),
    (30.76, 33.08, "Bana bir şey yapmaları lazım ama [ben onlara pek yaklaşmıyorum.]"),
    (33.14, 35.28, "Öğlen yemeğine gideceğiz. [Çay] söylediler bir posta."),
    (35.3, 37.22, "Karşı dükkâna gittim, \"[Gel]\" dedi Şenol abi."),
    (37.36, 38.88, "Herkes [sandalyelerine] oturmuş."),
    (38.88, 40.76, "Bana da bir tane [akü] bırakmışlar. [Kapakları da açık.]"),
    (40.9, 43.5, "İlk oturduğumda [kot pantolonla] pek anlayamadım."),
    (43.64, 46.54, "Onlar biliyor, o akü suyunun [pantolonu eriteceğini.]"),
    (46.58, 47.74, "[Çayı] içtim, sigarayı içtim."),
    (47.74, 49.54, "\"Git, [Zahit abiden] köfteyi al.\""),
    (49.58, 51.4, "\"[5 porsiyon] ekmek içine köfte.\" Motosiklet burada."),
    (51.58, 52.32, "[Ayağa kalktım.]"),
    (52.34, 55.48, "İlk başta bir [soğukluk] hissettim ama anlayamadım."),
    (55.56, 57.5, "Abi, arkamdaki don [tülbent bezi] gibi olmuş."),
    (58.52, 61.02, "Pantolon [komple gitmiş.] Yer yer [büyük delikler.]"),
    (61.4, 63.1, "Bir [atladım motora,] ve şöyle…"),
    (63.82, 65.72, "Anladım ama [soğuk bir yerden] alıyor yani."),
    (66.06, 67.58, "Kafayı bir çevirdim [aynadan.]"),
    (67.6, 69.56, "Arkamda [ne pantolon kalmış ne don!]"),
    (69.72, 71.8, "[Kabak gibi] çıkmış, bir de oturmuş motora böyle."),
    (71.88, 74.62, "Onları görür görmez [atladım motordan,] yere oturdum."),
    (75.74, 77.3, "[Hiç kalkmadım.] Sanayiye bir girdim:"),
    (77.54, 78.7, "Sanayi [yıkılıyor] yıkılıyor!"),
    (78.74, 80.34, "Allah'tan o zaman [fotoğraf makinesi yok.]"),
    (80.42, 83.4, "Arkadan bir çekseler… [logo] gibi, amblem böyle!"),
    (83.68, 85.28, "[Bıraktım işi,] bir daha gitmedim zaten."),
    (85.42, 87.2, "Benim illa ki bir [sigara içmem] şart."),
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
BIPLER = [(13.48, 13.74), (21.32, 21.56), (28.68, 29.12)]
zt = np.arange(n) / SR
kis = np.ones(n, np.float32)
for a_, b_ in BIPLER: kis *= (1 - 0.85 * np.clip(np.minimum((zt - a_ + 0.04) / 0.04, (b_ + 0.04 - zt) / 0.04), 0, 1)).astype(np.float32)
mix[:n] += konusma[:n] * kis * np.clip((len(konusma) - np.arange(n)) / (0.05 * SR), 0, 1)   # sonda tık olmasın
rng = np.random.default_rng(7)


GECISLER = [1.48, 6.45, 10.0, 13.0, 18.0, 21.0, 23.7, 28.0, 33.1, 37.3, 40.9, 46.5, 51.5, 55.5, 58.4, 61.3, 66.0, 71.8, 76.7, 78.7, 83.6]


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
for t0 in (0.15, 4.0, 5.3, 8.9, 10.4, 39.5, 40.3, 56.5, 59.5, 62.4, 68.0, 73.2):
    ekle(t0, pop(), 0.015)
# sansür: yumuşak bıp (kısılan sesle aynı yükseklikte)
for a_, b_ in BIPLER:
    nb = int((b_ - a_) * SR); tb = np.arange(nb) / SR
    bp = np.sin(2 * np.pi * 988 * tb) * np.clip(np.minimum(tb / 0.03, (tb[-1] - tb) / 0.03), 0, 1)
    ekle(a_, bp, 1.1 * float(np.sqrt(np.mean(konusma[int(a_ * SR):int(b_ * SR)] ** 2))) + 1e-4)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.6, 0, 1)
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
