#!/usr/bin/env python3
"""KEDİLERİN ZİKRİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Kedilerin mırıltısı, eve getirdikleri bereket ve Peygamber Efendimiz (s.a.v.) devrindeki kedi sevgisi. Ev sahneleri günümüzde, Medine sahneleri tarihî. Peygamber Efendimiz hiçbir şekilde tasvir edilmez; yalnız yumuşak bir nur görünür. Sahabeler yalnız arkadan ya da yüzsüz görünür. Anlatıcı görünmez.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 89.4           # kaynak 89.64 sn; son söz 89.26'da biter
KAPANIS, HAVA, LEVHA = 6.4, "bahce", 91.55     # kapanış süresi, sahnenin sesi, TAKİP ET levhasının belirdiği an
SONMUZIK = None
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; kaynaktaki altyazıyla karşılaştırıldı)
KELIMELER = [
    ("Kedilerin", 0.00, 0.56), ("zikrinin", 0.56, 1.06), ("ne", 1.06, 1.30), ("olduğunu", 1.30, 1.52), ("biliyor", 1.52, 1.80), ("musun?", 1.80, 2.04),
    ("Hem", 2.22, 2.40), ("de", 2.40, 2.54), ("insan", 2.54, 2.90), ("lisanına", 2.90, 3.78), ("çok", 3.78, 4.04), ("yakın", 4.04, 4.56),
    ("bir", 4.56, 4.66), ("dille,", 4.66, 5.10), ("kediler", 5.22, 5.58), ("eğer", 5.58, 6.06), ("iman", 6.06, 6.48), ("kulağıyla", 6.48, 6.88),
    ("şöyle", 6.88, 7.14), ("bir", 7.14, 7.32), ("kulak", 7.32, 7.70), ("kabartırsan,", 7.70, 8.40), ("kedilerin", 8.48, 9.06), ("zikrini", 9.06, 9.56),
    ("sen", 9.56, 9.78), ("de", 9.78, 9.98), ("işitebilirsin.", 9.98, 10.68), ("Kediler", 10.78, 11.22), ("insan", 11.22, 11.46), ("diline,", 11.46, 12.18),
    ("lisanına", 12.24, 12.72), ("çok", 12.72, 12.88), ("yakın", 12.88, 13.34), ("bir", 13.34, 13.42), ("şekilde", 13.42, 13.80), ("Ya", 13.80, 14.12),
    ("Rahîm,", 14.12, 14.66), ("Ya", 14.68, 14.88), ("Rahîm", 14.88, 15.28), ("diye", 15.28, 15.48), ("o", 15.48, 15.76), ("mırmırları,", 15.76, 16.68),
    ("hırhırları", 16.76, 17.26), ("arasında", 17.26, 17.72), ("bu", 17.72, 18.06), ("zikri", 18.06, 18.40), ("çekerler.", 18.40, 18.94), ("O", 19.16, 19.28),
    ("yüzden", 19.28, 19.46), ("kedinin", 19.46, 20.02), ("bulunduğu", 20.02, 20.66), ("yere", 20.66, 20.82), ("Allah'ın", 20.82, 21.40), ("merhameti,", 21.40, 22.06),
    ("Allah'ın", 22.12, 22.60), ("bereketi", 22.60, 23.18), ("tecelli", 23.18, 23.62), ("eder.", 23.62, 23.74), ("Evinizde", 24.02, 24.58), ("kedinin", 24.58, 25.08),
    ("bulunması", 25.08, 25.72), ("hem", 25.72, 26.02), ("manevi", 26.02, 26.46), ("hastalıklara", 26.46, 27.02), ("hem", 27.02, 27.26), ("de", 27.26, 27.38),
    ("maddi", 27.38, 27.84), ("hastalıklara", 27.84, 28.52), ("şifa", 28.52, 29.10), ("mahiyetindedir.", 29.10, 29.90), ("Biliyor", 29.90, 30.12), ("muydunuz?", 30.12, 30.44),
    ("Kediler", 30.50, 30.74), ("bulundukları", 30.74, 31.42), ("yerlere", 31.42, 31.82), ("pozitif", 31.82, 32.36), ("enerji", 32.36, 32.82), ("yayarlar.", 32.82, 33.24),
    ("Kedi", 33.30, 33.56), ("gerçekten", 33.56, 33.78), ("insanın", 33.78, 34.48), ("hem", 34.48, 34.58), ("stresini", 34.58, 35.08), ("alıyor", 35.08, 35.38),
    ("hem", 35.38, 35.58), ("de", 35.58, 35.72), ("berekete", 35.72, 36.20), ("vesile.", 36.20, 36.58), ("Çünkü", 36.76, 36.92), ("Cenab-ı", 36.92, 37.52),
    ("Hak", 37.52, 37.62), ("kedinin", 37.62, 38.04), ("rızkını", 38.04, 38.50), ("senin", 38.50, 38.76), ("rızkının", 38.76, 39.26), ("içine", 39.26, 39.52),
    ("koyarak", 39.52, 39.92), ("gönderiyor.", 39.92, 40.48), ("Yani", 40.58, 40.70), ("asla", 40.70, 41.20), ("kedi", 41.20, 41.52), ("besleyen", 41.52, 41.96),
    ("birisi", 41.96, 42.36), ("şöyle", 42.36, 42.62), ("düşünmemeli.", 42.62, 43.36), ("Onun", 43.48, 43.60), ("mamasına,", 43.60, 44.14), ("onun", 44.28, 44.38),
    ("malzemesine", 44.38, 45.10), ("harcayacağım", 45.10, 45.74), ("para", 45.74, 46.00), ("beni", 46.00, 46.30), ("zarara", 46.30, 46.76), ("uğratır.", 46.76, 47.18),
    ("Hayır.", 47.20, 47.36), ("Cenab-ı", 47.48, 47.86), ("Hak", 47.86, 47.94), ("onun", 47.94, 48.14), ("rızkını", 48.14, 48.64), ("senin", 48.64, 49.00),
    ("rızkına", 49.00, 49.60), ("koyduğu", 49.60, 50.08), ("bereketle", 50.08, 50.68), ("göndermiş", 50.68, 51.30), ("oluyor.", 51.30, 51.48), ("Peygamber", 51.66, 52.06),
    ("Efendimiz", 52.06, 52.32), ("Aleyhisselatü", 52.32, 52.86), ("Vesselam", 52.86, 53.24), ("da", 53.24, 53.36), ("kedileri", 53.36, 53.76), ("çok", 53.76, 54.00),
    ("severdi.", 54.00, 54.58), ("Hatta", 54.64, 54.96), ("onun", 54.96, 55.08), ("en", 55.08, 55.26), ("yakın", 55.26, 55.56), ("sahabelerinden", 55.56, 56.20),
    ("birisine", 56.20, 56.80), ("kedicik", 56.80, 57.40), ("babası", 57.40, 57.78), ("lakabını", 57.78, 58.46), ("takan", 58.46, 58.84), ("da", 58.84, 58.96),
    ("oydu.", 58.96, 59.28), ("Çünkü", 59.28, 59.42), ("o", 59.42, 59.66), ("sürekli", 59.66, 60.08), ("cübbesinin", 60.08, 60.58), ("içinde", 60.58, 60.86),
    ("yavru", 60.86, 61.34), ("kediler", 61.34, 61.74), ("beslerdi.", 61.74, 62.38), ("Peygamberimiz", 62.44, 62.96), ("Aleyhisselatü", 62.96, 63.34), ("Vesselam'ın", 63.34, 63.82),
    ("da", 63.82, 63.94), ("evine", 63.94, 64.34), ("girip", 64.34, 64.72), ("çıkan", 64.72, 65.12), ("Müezzâ", 65.12, 65.78), ("isminde", 65.78, 66.28),
    ("bir", 66.28, 66.60), ("kedi", 66.60, 67.04), ("vardı.", 67.04, 67.26), ("Peygamberimiz", 67.48, 68.02), ("onun", 68.02, 68.18), ("su", 68.18, 68.46),
    ("içtiği", 68.46, 68.80), ("yerden", 68.80, 69.12), ("abdest", 69.12, 69.50), ("aldığı", 69.50, 69.90), ("zaman", 69.90, 70.14), ("sahabeler", 70.14, 70.72),
    ("temiz", 70.72, 71.12), ("olup", 71.12, 71.34), ("olmadığını", 71.34, 71.78), ("sorduğunda", 71.78, 72.30), ("Peygamberimiz", 72.30, 73.08), ("kedinin", 73.08, 73.50),
    ("temiz", 73.50, 74.02), ("olduğunu", 74.02, 74.36), ("bize", 74.36, 74.74), ("haber", 74.74, 75.08), ("verdi.", 75.08, 75.50), ("1400", 75.70, 76.02),
    ("yıl", 76.02, 76.42), ("önceden", 76.42, 76.88), ("verilen", 76.88, 77.12), ("bu", 77.12, 77.34), ("habere", 77.34, 77.62), ("bugün", 77.62, 77.84),
    ("bakıyoruz.", 77.84, 78.30), ("Gerçekten", 78.36, 78.82), ("de", 78.82, 78.98), ("kedilerin", 78.98, 79.52), ("ağzında", 79.52, 80.04), ("antibakteriyel", 80.04, 81.28),
    ("bir", 81.28, 81.44), ("enzim", 81.44, 82.08), ("olduğunu", 82.08, 82.18), ("öğreniyoruz.", 82.18, 82.88), ("İşte", 83.08, 83.20), ("peygamber", 83.20, 83.82),
    ("dünyasındaki", 83.82, 84.60), ("hayvan", 84.60, 85.30), ("sevgisinin", 85.30, 85.94), ("bir", 85.94, 86.30), ("de", 86.30, 86.46), ("hak", 86.46, 86.72),
    ("peygamber", 86.72, 87.44), ("oluşuna", 87.44, 88.02), ("baktığı", 88.02, 88.54), ("mucizevi", 88.54, 89.08), ("yönü.", 89.08, 89.26),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 2.1, "[Kedilerin zikrinin] ne olduğunu biliyor musun?"),
    (2.16, 5.14, "Hem de [insan lisanına] çok yakın bir dille."),
    (5.18, 7.12, "Kediler, eğer [iman kulağıyla]"),
    (7.14, 8.44, "şöyle bir [kulak kabartırsan],"),
    (8.46, 10.72, "kedilerin zikrini [sen de] işitebilirsin."),
    (10.76, 13.78, "Kediler [insan diline], lisanına çok yakın bir şekilde"),
    (13.8, 15.46, "[“Yâ Rahîm, Yâ Rahîm”] diye"),
    (15.48, 17.7, "o mırmırları, hırhırları arasında"),
    (17.72, 19.0, "bu [zikri] çekerler."),
    (19.12, 20.8, "O yüzden kedinin bulunduğu yere"),
    (20.82, 22.08, "Allah’ın [merhameti],"),
    (22.1, 23.86, "Allah’ın [bereketi] tecelli eder."),
    (23.98, 25.7, "Evinizde kedinin bulunması"),
    (25.72, 27.0, "hem [manevi] hastalıklara"),
    (27.02, 28.5, "hem de [maddi] hastalıklara"),
    (28.52, 30.46, "[şifa] mahiyetindedir, biliyor muydunuz?"),
    (30.5, 31.8, "Kediler bulundukları yerlere"),
    (31.82, 33.26, "[pozitif enerji] yayarlar."),
    (33.3, 35.36, "Kedi gerçekten insanın hem [stresini] alıyor"),
    (35.38, 36.68, "hem de [berekete] vesile."),
    (36.74, 39.24, "Çünkü Cenab-ı Hak, kedinin rızkını senin [rızkının]"),
    (39.26, 40.52, "içine koyarak gönderiyor."),
    (40.56, 42.34, "Yani asla kedi besleyen birisi"),
    (42.36, 43.4, "[şöyle düşünmemeli]:"),
    (43.46, 45.08, "“Onun mamasına, onun malzemesine"),
    (45.1, 47.16, "harcayacağım para beni [zarara uğratır].”"),
    (47.2, 48.62, "[Hayır]. Cenab-ı Hak onun rızkını"),
    (48.64, 50.66, "senin rızkına koyduğu [bereketle]"),
    (50.68, 51.56, "göndermiş oluyor."),
    (51.64, 53.3, "Peygamber Efendimiz (a.s.m.) da"),
    (53.34, 54.6, "kedileri [çok severdi]."),
    (54.64, 56.78, "Hatta onun en yakın sahabelerinden birisine"),
    (56.8, 59.26, "[“kedicik babası”] lakabını takan da O’ydu."),
    (59.3, 60.84, "Çünkü o sürekli cübbesinin içinde"),
    (60.86, 62.4, "[yavru kediler] beslerdi."),
    (62.44, 65.1, "Peygamberimiz’in (a.s.m.) evine girip çıkan"),
    (65.12, 67.4, "[Müezzâ] isminde bir kedi vardı."),
    (67.46, 69.1, "Peygamberimiz onun [su içtiği] yerden"),
    (69.12, 70.12, "abdest aldığı zaman,"),
    (70.14, 72.28, "sahabeler [temiz] olup olmadığını sorduğunda"),
    (72.3, 74.34, "Peygamberimiz, kedinin [temiz olduğunu]"),
    (74.36, 75.6, "bize haber verdi."),
    (75.68, 77.1, "[1400 yıl] önceden verilen"),
    (77.12, 78.32, "bu habere [bugün] bakıyoruz."),
    (78.36, 80.02, "Gerçekten de kedilerin ağzında"),
    (80.04, 82.9, "[antibakteriyel] bir enzim olduğunu öğreniyoruz."),
    (83.06, 85.9, "İşte peygamber dünyasındaki [hayvan sevgisinin]"),
    (85.94, 88.0, "bir de [hak peygamber] oluşuna"),
    (88.02, 89.3, "baktığı [mucizevi] yönü."),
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
