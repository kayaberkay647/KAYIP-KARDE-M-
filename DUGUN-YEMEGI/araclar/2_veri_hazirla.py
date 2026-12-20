#!/usr/bin/env python3
"""DÜĞÜN YEMEĞİ — adım 2: ses, dudak senkronu, yüz hareketi ve altyazı verisi.

Hoca düğün yemeğini anlatır: bir koyunla dahi olsa düğün yemeği sünnettir; darlıkta hurma ve kavrulmuş un ikram edilmiştir. Bugün ise düğün salonuna milyonlar verilir, gençlerin sırtına yıllarca sürecek borç yüklenir. Tek erkek ses; hocanın ağzı konuşma boyunca, damadın ağzı yalnız onun ağzından söylenen sözlerde oynar. Peygamber Efendimiz ve Hz. Safiye çizilmez; o anlarda insansız Medine akşamı ve yer sofrası görünür. Arka plandaki hafif müzik 6 dB kısıldı.
Çıktı: animasyon/veri/ses.js, yuz.js, altyazi.js  |  ses/ses.wav + ses.flac
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
FPS, SURE = 30, 94.4           # video 101.18 sn; son söz 93.9'da biter, sonundaki logo kesildi
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# kelime zamanları (Whisper large-v3; olası okumalarla karşılaştırıldı)
KELIMELER = [
    ("Evlenirken", 0.00, 0.38), ("düğün", 0.38, 0.68), ("yemeği", 0.68, 0.90), ("vermek", 0.90, 1.20), ("müstehaptır", 1.20, 1.76), ("Velime", 1.80, 2.22),
    ("yemeği", 2.22, 2.42), ("denir", 2.42, 2.74), ("Sünnettir", 2.78, 3.32), ("yani", 3.32, 3.46), ("Bir", 3.64, 3.98), ("koyunla", 3.98, 4.28),
    ("dahi", 4.28, 4.58), ("olsa", 4.58, 4.74), ("düğün", 4.74, 5.52), ("yemeği", 5.52, 5.72), ("ver", 5.72, 5.86), ("diyor", 5.86, 6.00),
    ("Efendimiz", 6.00, 6.20), ("Allah", 6.38, 6.52), ("mübarek", 6.52, 6.90), ("etsin", 6.90, 7.10), ("Bir", 7.18, 7.50), ("koyun", 7.50, 7.82),
    ("dahi", 7.82, 8.04), ("olsa", 8.04, 8.20), ("düğün", 8.20, 8.94), ("yemeği", 8.94, 9.14), ("ver", 9.14, 9.28), ("Şu", 9.40, 9.64),
    ("rivayet", 9.64, 9.92), ("ilginç", 9.92, 10.38), ("Efendimiz", 10.50, 10.96), ("diyor", 10.96, 11.18), ("Hz.", 11.26, 11.46), ("Safiye", 11.46, 11.78),
    ("ile", 11.78, 11.90), ("evlendiği", 11.90, 12.32), ("zaman", 12.32, 12.52), ("düğün", 12.52, 13.04), ("yemeği", 13.04, 13.28), ("olarak", 13.28, 13.46),
    ("misafirlerine", 13.46, 14.20), ("hurma", 14.20, 14.56), ("ve", 14.56, 14.96), ("kavrulmuş", 14.96, 15.56), ("undan", 15.56, 15.98), ("yapılan", 15.98, 16.32),
    ("bir", 16.32, 16.42), ("yemek", 16.42, 16.66), ("ikram", 16.66, 16.94), ("etmiştir", 16.94, 17.34), ("Yani", 17.48, 17.96), ("et", 17.96, 18.10),
    ("verememiş", 18.10, 18.80), ("Buradan", 18.96, 19.52), ("ne", 19.52, 19.64), ("anlıyorsun", 19.64, 19.92), ("Efendimizin", 20.08, 20.64), ("geliri", 20.64, 21.58),
    ("dalgalıdır", 21.58, 22.56), ("Müslümanlar", 23.04, 23.60), ("darlıktayken", 23.60, 24.10), ("darlıktadır", 24.10, 24.70), ("Bolluktayken", 24.86, 25.42), ("bolluktadır", 25.42, 25.90),
    ("Mesela", 26.02, 26.50), ("geniş", 26.50, 26.80), ("zamanlarda", 26.80, 27.26), ("şey", 27.26, 27.34), ("yapıyor", 27.34, 27.52), ("Misafire", 27.52, 27.96),
    ("bile", 27.96, 28.06), ("koyun", 28.06, 28.32), ("kestiğini", 28.32, 28.60), ("konuşmuştuk", 28.60, 29.04), ("mesela", 29.04, 29.24), ("Ama", 29.42, 29.66),
    ("darlıktadır", 29.66, 30.10), ("doğal", 30.10, 30.30), ("olarak", 30.30, 30.44), ("Düğün", 30.48, 30.76), ("yemeği", 30.76, 30.96), ("verememiş", 30.96, 31.42),
    ("Bir", 31.52, 31.68), ("tekellüf", 31.68, 32.14), ("ederse", 32.14, 32.44), ("ona", 32.44, 32.54), ("zorlaştırılır", 32.54, 33.28), ("Zorluğa", 33.32, 33.64),
    ("kaçmayacak", 33.64, 34.06), ("Paran", 34.12, 34.42), ("yoksa", 34.42, 34.72), ("bak", 34.72, 35.00), ("un", 35.00, 35.20), ("vermiş", 35.20, 35.56),
    ("Resulullah", 35.56, 35.82), ("Undan", 35.96, 36.46), ("hamur", 36.46, 36.78), ("dağıtmış", 36.78, 37.10), ("artık", 37.10, 37.24), ("Simit", 38.16, 38.66),
    ("dağıtmakla", 38.66, 39.16), ("aynı", 39.16, 39.28), ("şey", 39.28, 39.44), ("bu", 39.44, 39.54), ("Et", 39.64, 39.88), ("kesemiyorsun", 39.88, 40.36),
    ("Sen", 40.50, 40.60), ("ne", 40.60, 40.74), ("yapıyorsun", 40.74, 40.88), ("Sen", 40.96, 41.02), ("1", 41.02, 41.16), ("milyon", 41.16, 41.50),
    ("lira", 41.50, 41.62), ("düğün", 41.62, 41.96), ("salonuna", 41.96, 42.32), ("vereceksin", 42.32, 42.60), ("2", 42.76, 43.10), ("milyon", 43.10, 43.48),
    ("lirada", 43.48, 43.72), ("şey", 43.72, 43.88), ("yapayım", 43.88, 44.08), ("mı", 44.08, 44.20), ("Konu", 44.28, 44.68), ("komşu", 44.68, 44.88),
    ("kınamasın", 44.88, 45.42), ("Sadece", 45.52, 46.02), ("et", 46.02, 46.26), ("verse", 46.26, 46.52), ("daha", 46.52, 46.66), ("ucuza", 46.66, 46.96),
    ("gelecek", 46.96, 47.12), ("zaten", 47.12, 47.36), ("Et", 47.58, 48.00), ("de", 48.00, 48.10), ("vermiyor", 48.10, 48.42), ("Hani", 48.58, 48.88),
    ("bir", 48.88, 49.14), ("kartelayla", 49.14, 49.76), ("evleniyorum", 49.76, 50.16), ("Düğün", 50.26, 50.62), ("salonunu", 50.62, 51.16), ("zengin", 51.16, 51.48),
    ("ettim", 51.48, 51.72), ("kartelası", 51.72, 52.14), ("veriyorsun", 52.14, 52.44), ("Evlenebiliriz", 53.04, 53.54), ("Düğün", 53.54, 53.80), ("salonunu", 53.80, 54.12),
    ("zengin", 54.12, 54.32), ("ettiğimiz", 54.32, 54.78), ("için", 54.78, 55.06), ("bu", 55.06, 55.60), ("belgeyi", 55.60, 55.98), ("kazandık", 55.98, 56.44),
    ("Hak", 56.44, 56.54), ("kazandık", 56.54, 56.96), ("falan", 56.96, 57.08), ("Eee", 57.22, 57.68), ("sonra", 57.68, 58.12), ("düğün", 58.12, 58.42),
    ("para", 58.42, 58.74), ("yetmiyor", 58.74, 59.10), ("Paran", 59.26, 59.78), ("yoksa", 59.78, 60.18), ("simit", 60.18, 60.70), ("dağıt", 60.70, 60.98),
    ("Efendimiz", 61.08, 61.62), ("yapmış", 61.62, 61.86), ("Daha", 62.18, 62.68), ("faziletlisi", 62.68, 63.18), ("değilsin", 63.18, 63.54), ("Kastın", 63.56, 64.12),
    ("Allaha", 64.12, 64.40), ("ise", 64.40, 64.52), ("Buralardan", 64.60, 65.18), ("falan", 65.18, 65.36), ("nikah", 65.36, 65.68), ("zorlaştıran", 65.68, 66.14),
    ("adamda", 66.14, 66.40), ("bir", 66.40, 66.80), ("akıl", 66.80, 67.14), ("nakısası", 67.14, 67.56), ("vardır", 67.56, 67.78), ("Bu", 68.00, 68.10),
    ("eksiktir", 68.10, 68.62), ("yani", 68.62, 68.74), ("Yeni", 68.96, 69.20), ("evlenecek", 69.20, 69.66), ("2", 69.66, 69.84), ("tane", 69.84, 70.14),
    ("adamın", 70.14, 70.74), ("sırtına", 70.74, 71.06), ("saçma", 71.06, 71.60), ("sapan", 71.60, 71.82), ("masraflar", 71.82, 72.30), ("yükleyen", 72.30, 72.62),
    ("adamın", 72.62, 72.84), ("aklından", 72.84, 73.24), ("nakısa", 73.24, 73.58), ("vardır", 73.58, 73.78), ("Bu", 74.06, 74.30), ("adamın", 74.30, 74.52),
    ("aklında", 74.52, 74.82), ("eksiklik", 74.82, 75.22), ("vardır", 75.22, 75.46), ("onu", 75.46, 75.60), ("söyleyeyim", 75.60, 76.00), ("Bir", 76.12, 76.30),
    ("kız", 76.30, 76.46), ("babası", 76.46, 76.74), ("olarak", 76.74, 76.90), ("söylüyorum", 76.90, 77.28), ("bunu", 77.28, 77.48), ("Çünkü", 77.66, 78.16),
    ("yaptığın", 78.16, 78.94), ("her", 78.94, 79.10), ("borcu", 79.10, 79.50), ("meşakkatini", 79.50, 80.24), ("onlar", 80.24, 80.34), ("çekecekler", 80.34, 80.90),
    ("Dolayısıyla", 81.08, 81.60), ("sen", 81.60, 81.82), ("kendin", 81.82, 82.48), ("işte", 82.48, 82.78), ("şey", 82.78, 83.02), ("200", 83.02, 83.60),
    ("tane", 83.60, 83.84), ("adam", 83.84, 84.06), ("tepişsin", 84.06, 84.56), ("diye", 84.56, 84.78), ("2", 84.78, 85.20), ("tane", 85.20, 85.42),
    ("adamın", 85.42, 85.74), ("sırtına", 85.74, 85.96), ("3", 85.96, 86.10), ("yıllık", 86.10, 86.46), ("borç", 86.46, 86.64), ("çıkamazsın", 86.64, 87.14),
    ("yani", 87.14, 87.32), ("Bir", 87.38, 87.76), ("gece", 87.76, 87.92), ("tepişsin", 87.92, 88.34), ("diye", 88.34, 88.50), ("Bu", 88.58, 88.86),
    ("bir", 88.86, 88.96), ("babalığa", 88.96, 89.34), ("da", 89.34, 89.42), ("yaraşmaz", 89.42, 89.78), ("yani", 89.78, 89.94), ("Anne", 90.00, 90.18),
    ("babaya", 90.18, 90.46), ("da", 90.46, 90.58), ("yaraşmaz", 90.58, 90.92), ("yani", 90.92, 91.06), ("Evla", 91.26, 91.56), ("dından", 91.56, 91.80),
    ("gayrı", 91.80, 92.04), ("kimi", 92.04, 92.20), ("düşünüyorsun", 92.20, 92.54), ("yani", 92.54, 92.72), ("Manyak", 93.26, 93.70), ("mısın", 93.70, 93.90),
]

# altyazı: [köşeli] kısımlar sarı
ALTYAZI = [
    (0.0, 1.76, "Evlenirken [düğün yemeği] vermek müstehaptır."),
    (1.8, 3.5, "[Velime yemeği] denir. Sünnettir yani."),
    (3.64, 6.2, "\"Bir [koyunla dahi olsa] düğün yemeği ver\" diyor Efendimiz (s.a.v)."),
    (6.38, 7.1, "Allah [mübarek] etsin."),
    (7.18, 9.3, "Bir koyun dahi olsa [düğün yemeği] ver."),
    (9.4, 10.4, "Şu [rivayet] ilginç."),
    (10.5, 12.5, "Efendimiz (s.a.v), [Hz. Safiye] ile evlendiği zaman"),
    (12.52, 14.9, "düğün yemeği olarak misafirlerine [hurma]"),
    (14.92, 17.34, "ve [kavrulmuş undan] yapılan bir yemek ikram etmiştir."),
    (17.48, 18.8, "Yani [et verememiş.]"),
    (18.96, 19.95, "Buradan [ne anlıyorsun?]"),
    (20.08, 22.56, "Efendimizin (s.a.v) geliri [dalgalıdır.]"),
    (23.04, 24.7, "Müslümanlar [darlıktayken] darlıktadır."),
    (24.86, 25.9, "[Bolluktayken] bolluktadır."),
    (26.02, 29.24, "Mesela geniş zamanlarda [misafire bile koyun] kestiğini konuşmuştuk."),
    (29.42, 31.42, "Ama [darlıktadır] doğal olarak. Düğün yemeği verememiş."),
    (31.52, 33.28, "Bir [tekellüf] ederse ona zorlaştırılır."),
    (33.32, 34.06, "[Zorluğa] kaçmayacak."),
    (34.12, 35.9, "Paran yoksa bak, [un vermiş] Resulullah (s.a.v)."),
    (35.96, 37.3, "Un ile [hamur dağıtmış] abi."),
    (38.16, 39.54, "[Simit dağıtmakla] aynı şey bu."),
    (39.64, 40.4, "[Et kesemiyorsun.]"),
    (40.5, 40.9, "Sen ne yapıyorsun?"),
    (40.96, 42.6, "\"[1 milyon lira] düğün salonuna vereceğim.\""),
    (42.76, 44.2, "\"[2 milyon lirada] şey yapayım.\""),
    (44.28, 45.42, "\"[Konu komşu] kınamasın.\""),
    (45.52, 47.36, "Sadece [et verse] daha ucuza gelecek zaten."),
    (47.58, 48.42, "[Et de] vermiyor."),
    (48.58, 50.16, "Hani bir [kartelayla] evleniliyor bugün."),
    (50.26, 52.44, "\"[Düğün salonunu zengin ettim]\" kartelası veriyorsun."),
    (53.04, 53.5, "\"[Evlenebiliriz.]\""),
    (53.54, 56.44, "\"Düğün salonunu zengin ettiğimiz için [bu belgeyi kazandık.]\""),
    (56.44, 57.08, "\"[Hak kazandık]\" falan."),
    (57.22, 59.1, "Ee sonra düğün? [Para yetmiyor.]"),
    (59.26, 60.98, "Paran yoksa [simit dağıt.]"),
    (61.08, 61.9, "[Efendimiz (s.a.v)] yapmış."),
    (62.18, 63.3, "Daha [faziletlisi] değilsin."),
    (63.56, 64.55, "[Kastın Allah'a] ise…"),
    (64.6, 67.78, "Nikâhı [zorlaştıran] adamda bir [akıl nakısası] vardır."),
    (68.0, 68.8, "Bu [eksiktir] yani."),
    (68.96, 71.0, "Yeni evlenecek [iki tane adamın] sırtına"),
    (71.06, 73.78, "[saçma sapan masraflar] yükleyen adamın aklında nakısa vardır."),
    (74.06, 76.0, "Bu adamın aklında [eksiklik] vardır, onu söyleyeyim."),
    (76.12, 77.48, "Bir [kız babası] olarak söylüyorum bunu."),
    (77.66, 80.9, "Çünkü yaptığın her borcun [meşakkatini onlar] çekecekler."),
    (81.08, 82.96, "Dolayısıyla sen kendin işte şey…"),
    (83.02, 85.0, "[200 tane adam] tepişsin diye"),
    (85.02, 87.32, "iki tane adamın sırtına [3 yıllık borç] çıkaramazsın yani."),
    (87.38, 88.5, "[Bir gece] tepişsin diye."),
    (88.58, 89.94, "Bu bir [babalığa] da yaraşmaz yani."),
    (90.0, 91.06, "[Anne babaya] da yaraşmaz yani."),
    (91.26, 92.9, "[Evladından] gayrı kimi düşünüyorsun yani burada?"),
    (93.26, 94.1, "[Manyak mısın?]"),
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


GECISLER = [3.6, 9.35, 17.4, 22.9, 31.45, 38.0, 40.45, 47.5, 57.15, 63.5, 68.9, 76.0, 77.6, 83.0, 88.5]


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
for t0 in (0.15, 1.9, 4.0, 14.2, 15.0, 20.4, 23.0, 35.0, 38.3, 41.2, 42.8, 45.6, 50.3, 59.9, 71.2, 83.3, 85.8):
    ekle(t0, pop(), 0.015)
# son: konuşma / kahkaha bitince ses yumuşakça kısılır
fade = np.clip((SURE - 0.05 - np.arange(len(mix)) / SR) / 0.5, 0, 1)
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
