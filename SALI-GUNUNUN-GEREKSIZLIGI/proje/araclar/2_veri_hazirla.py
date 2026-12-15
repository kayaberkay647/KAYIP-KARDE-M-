#!/usr/bin/env python3
"""SALI GÜNÜNÜN GEREKSİZLİĞİ — adım 2: hareket + ses + altyazı verisini hazırlar.

Girdi : hareket/mocap.json (1_hareket_yakala.py çıktısı) ve orijinal video (yalnızca sesi için)
Çıktı : animasyon/veri/hareket.js   (30 fps, kare başına baş/yüz/kollar/eller/ağız)
        animasyon/veri/altyazi.js   (kelime zamanlı konuşma balonları)
        ses/ses.wav, ses/ses.flac   (temizlenmiş orijinal ses + hafif çizgi film efektleri)
Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

KOK = Path(__file__).resolve().parent.parent
W, H = 1080, 1920          # çizim alanı (9:16)
FPS = 30
SURE = 15.10
N = int(round(SURE * FPS))
T = np.arange(N) / FPS

# ----------------------------------------------------------------- konuşma (Whisper large-v3 + medium, elle düzeltildi)
SATIRLAR = [
    {"tip": "normal", "kelimeler": [("Salı", 0.76, 1.24), ("günü", 1.24, 1.50), ("kadar", 1.50, 1.74),
                                    ("gereksiz", 1.74, 2.28), ("bir", 2.28, 2.46), ("gün", 2.46, 2.60), ("yok!", 2.60, 3.00)]},
    {"tip": "bagir", "kelimeler": [("Yok!", 3.00, 3.46), ("Yok!", 3.82, 4.18), ("YOK!", 4.18, 4.56)]},
    {"tip": "normal", "kelimeler": [("Ya", 4.68, 4.84), ("abi,", 4.84, 5.06), ("direkt", 5.06, 5.40),
                                    ("pazartesiden", 5.40, 6.30)]},
    {"tip": "normal", "kelimeler": [("çarşambaya", 6.36, 6.98), ("atlasaydık", 6.98, 7.68), ("ya!", 7.74, 8.12)]},
    {"tip": "normal", "kelimeler": [("Nesi", 8.44, 8.70), ("bir", 8.70, 8.86), ("gün", 8.86, 9.04),
                                    ("ya", 9.04, 9.20), ("bu?", 9.20, 9.40)]},
    {"tip": "normal", "kelimeler": [("Bu", 9.44, 9.62), ("ne", 9.94, 10.10), ("ya", 10.10, 10.24),
                                    ("bu", 10.24, 10.44), ("böyle?!", 10.52, 10.86)]},
    {"tip": "inilti", "kelimeler": [("Lan", 12.02, 12.40), ("oğlum...", 12.40, 13.00)]},
    {"tip": "inilti", "kelimeler": [("Uuuuuuh!", 13.04, 15.00)]},
]
# balonun ekranda kalma aralığı (son kelimeden sonra biraz bekler)
for i, s in enumerate(SATIRLAR):
    bas = s["kelimeler"][0][1] - 0.10
    son = s["kelimeler"][-1][2] + 0.35
    if i + 1 < len(SATIRLAR):
        son = min(son, SATIRLAR[i + 1]["kelimeler"][0][1] - 0.12)
    s["bas"], s["son"] = round(bas, 3), round(min(son, SURE), 3)


def unlu_sinifi(h):
    h = h.lower()
    if h in "aâ": return "A"
    if h in "e": return "E"
    if h in "ıi": return "I"
    if h in "oö": return "O"
    if h in "uü": return "U"
    if h in "mbp": return "M"
    return None


def agiz_sekli(t):
    """Konuşulan harfe göre ağız şekli (A/E/I/O/U/M) ya da None."""
    for s in SATIRLAR:
        for k, a, b in s["kelimeler"]:
            if a <= t < b:
                harf = [c for c in k if c.isalpha()]
                if not harf: return None
                i = min(int((t - a) / (b - a) * len(harf)), len(harf) - 1)
                for j in range(i, -1, -1):          # en yakın sınıflı harf
                    c = unlu_sinifi(harf[j])
                    if c: return c if j == i or c != "M" else None
                return None
    return None


# ----------------------------------------------------------------- yardımcılar
def px(p):
    return np.array([p[0] * W, p[1] * H], float)


def yumusat(a, pencere=3):
    """NaN'lara dokunmadan merkezi hareketli ortalama."""
    a = np.asarray(a, float)
    out = a.copy()
    r = pencere // 2
    for i in range(len(a)):
        if np.isnan(a[i]).any(): continue
        dil = [a[j] for j in range(max(0, i - r), min(len(a), i + r + 1)) if not np.isnan(a[j]).any()]
        out[i] = np.mean(dil, axis=0)
    return out


def doldur(t_kaynak, deger, t_hedef):
    """NaN olmayan örnekler arasında doğrusal ara değer, uçlarda sabit."""
    deger = np.asarray(deger, float)
    iyi = ~np.isnan(deger)
    return np.interp(t_hedef, np.asarray(t_kaynak)[iyi], deger[iyi])


def yumusak(x):
    return x * x * (3 - 2 * x)


# ----------------------------------------------------------------- hareket verisi
mocap = json.load(open(KOK / "hareket" / "mocap.json"))
K = mocap["kareler"]
tk = np.array([f["t"] for f in K])
nk = len(K)

# --- baş
bas_alanlar = ["x", "y", "boy", "en", "roll", "yaw", "pitch", "cene", "gulum", "kirpS", "kirpG", "kasYuk", "kasAsa", "yuvarlak", "genis"]
B = {k: np.full(nk, np.nan) for k in bas_alanlar}
for i, f in enumerate(K):
    if "yuz" not in f: continue
    y = {k: px(v) for k, v in f["yuz"].items()}
    alin, cene = y["alin"], y["cene"]
    merkez = (alin + cene) / 2
    B["x"][i], B["y"][i] = merkez
    B["boy"][i] = np.linalg.norm(cene - alin)
    B["en"][i] = np.linalg.norm(y["sagYanak"] - y["solYanak"])
    goz = y["sagGoz"] - y["solGoz"]
    B["roll"][i] = math.degrees(math.atan2(goz[1], goz[0]))
    B["yaw"][i] = f["poz"]["yaw"]
    B["pitch"][i] = f["poz"]["pitch"]
    bs = f["bs"]
    B["cene"][i] = bs["jawOpen"]
    B["gulum"][i] = (bs["mouthSmileLeft"] + bs["mouthSmileRight"]) / 2
    B["kirpS"][i] = bs["eyeBlinkLeft"]
    B["kirpG"][i] = bs["eyeBlinkRight"]
    B["kasYuk"][i] = bs["browInnerUp"] * 0.6 + (bs["browOuterUpLeft"] + bs["browOuterUpRight"]) * 0.2
    B["kasAsa"][i] = (bs["browDownLeft"] + bs["browDownRight"]) / 2
    B["yuvarlak"][i] = max(bs["mouthFunnel"], bs["mouthPucker"])
    B["genis"][i] = (bs["mouthStretchLeft"] + bs["mouthStretchRight"]) / 2

for k in ["x", "y", "boy", "en", "roll", "yaw", "pitch"]:
    B[k] = yumusat(B[k], 3)

# Baş için elle eklenen anahtarlar (yüzün görünmediği anlar)
def ilk_gecerli(t0, t1):
    for i in range(nk):
        if t0 <= tk[i] <= t1 and not np.isnan(B["x"][i]): return i
    return None

i0 = ilk_gecerli(0.0, 1.0)
for i in range(nk):
    if tk[i] < tk[i0]:                       # açılış: el ağızda, baş eğik
        for k in bas_alanlar:
            B[k][i] = B[k][i0]
        B["y"][i] += 4

# 12.40 sn sonrası: çocuk koltuğa kayıp kadrajdan çıkıyor
son_i = max(i for i in range(nk) if tk[i] <= 12.45 and not np.isnan(B["x"][i]))
x0, y0 = B["x"][son_i], B["y"][son_i]
batis = [(12.62, 0.075), (13.00, 0.115), (13.30, 0.125), (13.62, 0.135), (14.10, 0.33), (14.60, 0.60), (15.2, 0.75)]
bt = np.array([tk[son_i]] + [b[0] for b in batis])
by = np.array([0.0] + [b[1] for b in batis]) * H
for i in range(son_i + 1, nk):
    for k in bas_alanlar:
        B[k][i] = B[k][son_i]
    B["y"][i] = y0 + np.interp(tk[i], bt, by)
    B["x"][i] = x0 - 0.02 * W * min(1, (tk[i] - tk[son_i]) / 1.0) + 6 * math.sin(tk[i] * 5.0)
    B["roll"][i] = B["roll"][son_i] + 6 * math.sin(tk[i] * 3.2)
    B["pitch"][i] = -28
    B["cene"][i] = 0.55
    B["kirpS"][i] = B["kirpG"][i] = 1.0
    B["kasAsa"][i] = 0.0
    B["kasYuk"][i] = 0.9

bas30 = {k: doldur(tk, B[k], T) for k in bas_alanlar}
# 4.35–4.55: yüz bulanık; baş yana dönüyor. 0.2 sn içinde yaw zaten doğrusal geçiyor.

# --- ses zarfı (ağız açıklığı için)
def ses_oku(video, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


video = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if video is None or not video.exists():
    sys.exit("Kullanım: python3 2_veri_hazirla.py /yol/orijinal.mp4")
a = ses_oku(video)
sr = 16000
zarf = np.zeros(N)
for i, t in enumerate(T):
    s = int((t - 0.015) * sr)
    e = int((t + 0.045) * sr)
    seg = a[max(0, s):max(0, e)]
    db = 20 * math.log10(math.sqrt(float(np.mean(seg ** 2))) + 1e-9) if len(seg) else -90
    zarf[i] = min(1.0, max(0.0, (db + 40) / 28))
zarf = np.convolve(zarf, [0.25, 0.5, 0.25], mode="same")

# --- ağız
cene = np.clip(bas30["cene"] / 0.8, 0, 1)
yuz_var = np.interp(T, tk, np.array([1.0 if "yuz" in f else 0.0 for f in K]))
acik = np.where(yuz_var > 0.5, 0.55 * zarf + 0.5 * cene, 0.9 * zarf)
sekiller = []
for i, t in enumerate(T):
    s = agiz_sekli(t)
    if s == "M": acik[i] *= 0.12
    sekiller.append(s or "-")
acik = np.clip(np.convolve(acik, [0.2, 0.6, 0.2], mode="same"), 0, 1)
acik[T < 0.62] = np.minimum(acik[T < 0.62], 0.25)     # el ağızda: esneme

# --- kollar / eller
#   A = kadrajın solundaki kol (çocuğun sağ kolu), B = kadrajın sağındaki kol (sol kolu)
def el_noktalari(e):
    return np.array([[p[0] * W, p[1] * H] for p in e["p"]])


tespit = {"A": {}, "B": {}}
for i, f in enumerate(K):
    burun_x = f["yuz"]["burun"][0] if "yuz" in f else 0.5
    for e in f["eller"]:
        p = el_noktalari(e)
        taraf = "A" if p[0][0] / W < burun_x else "B"
        if 12.15 <= tk[i]: continue                      # sondaki baş tutma pozu elle kuruluyor
        tespit[taraf][i] = p


def sablon(p):
    """El noktalarını bilek merkezli, bilek→orta parmak kökü yukarı bakacak şekilde normalleştirir."""
    v = p[9] - p[0]
    boy = np.linalg.norm(v)
    aci = math.atan2(v[1], v[0])
    don = -math.pi / 2 - aci
    c, s = math.cos(don), math.sin(don)
    R = np.array([[c, -s], [s, c]])
    return ((p - p[0]) @ R.T) / boy


def yerlestir(tpl, bilek, aci_derece, boy, ayna=False):
    q = tpl.copy()
    if ayna: q[:, 0] *= -1
    don = math.radians(aci_derece) + math.pi / 2     # şablon yukarı bakıyor (-90°)
    c, s = math.cos(don), math.sin(don)
    R = np.array([[c, -s], [s, c]])
    return q @ R.T * boy + np.asarray(bilek, float)


def en_yakin(taraf, t):
    i = min(tespit[taraf], key=lambda j: abs(tk[j] - t))
    return tespit[taraf][i]


S_AGIZ = sablon(en_yakin("A", 0.30))     # el ağızda
S_AVUC = sablon(en_yakin("A", 1.50))     # avuç yukarı, anlatma jesti
S_ILERI = sablon(en_yakin("B", 3.90))    # kameraya doğru savurma
S_ACIK = sablon(en_yakin("B", 9.10))     # havada açık el
# başı kavrayan el: parmaklar kıvrık
S_KAVRA = S_ACIK.copy()
for parmak in [(5, 6, 7, 8), (9, 10, 11, 12), (13, 14, 15, 16), (17, 18, 19, 20), (2, 3, 4)]:
    kok = S_ACIK[parmak[0]]
    for j, k in enumerate(parmak[1:], 1):
        S_KAVRA[k] = kok + (S_ACIK[k] - kok) * (0.80 - 0.06 * j)

ASAGI_A = (0.08, 1.40)
ASAGI_B = (0.95, 1.40)


def anahtar(t, bilek_norm, aci, boy, tpl, ayna=False, dirsek=None):
    return (t, yerlestir(tpl, px(bilek_norm), aci, boy, ayna), dirsek)


def kol_anahtarlari(taraf):
    """(t, 21 nokta, dirsek|None) anahtarları: tespitler + elle koreografi."""
    tes = sorted(tespit[taraf].items())
    idx = [i for i, _ in tes]
    noktalar = yumusat(np.array([p for _, p in tes]).reshape(len(tes), -1), 3).reshape(-1, 21, 2) if tes else []
    tes = {i: noktalar[n] for n, i in enumerate(idx)}
    an = []

    def tespitleri_ekle(t0, t1):
        for i, p in tes.items():
            if t0 <= tk[i] <= t1: an.append((tk[i], p, None))

    if taraf == "A":
        tespitleri_ekle(0.0, 3.52)
        an.append(anahtar(3.66, (0.10, 0.86), -90, 150, S_AVUC))
        tespitleri_ekle(3.75, 4.52)
        for t, x, y in [(3.95, 0.15, 0.76), (4.05, 0.17, 0.74)]:
            an.append(anahtar(t, (x, y), -82, 215, S_ILERI, ayna=True))
        an.append(anahtar(4.30, (0.13, 0.80), -55, 260, S_ACIK, ayna=True))
        an.append(anahtar(4.75, (0.05, 1.10), -50, 230, S_ACIK, ayna=True))
        an.append(anahtar(4.95, ASAGI_A, -60, 200, S_ACIK, ayna=True))
        # 6.5 sn: "çarşambaya atlasaydık" — kol kadrajın önünden savruluyor
        an.append(anahtar(6.38, (0.10, 1.38), -50, 220, S_ACIK, ayna=True))
        an.append(anahtar(6.52, (0.40, 1.02), -35, 240, S_ACIK, ayna=True))
        an.append(anahtar(6.62, (0.80, 0.72), -20, 255, S_ACIK, ayna=True))
        an.append(anahtar(6.72, (0.90, 0.72), -10, 255, S_ACIK, ayna=True))
        an.append(anahtar(6.84, (0.84, 0.75), -25, 250, S_ACIK, ayna=True))
        an.append(anahtar(6.96, (0.55, 0.86), -55, 240, S_ACIK, ayna=True))
        an.append(anahtar(7.10, (0.15, 1.35), -70, 220, S_ACIK, ayna=True))
        # 8.6–10.2 sn: iki el havada "Nesi bir gün ya bu?"
        an.append(anahtar(8.52, ASAGI_A, -80, 200, S_ACIK, ayna=True))
        for j, t in enumerate(np.arange(8.76, 10.06, 0.1)):
            sal = 7 * math.sin(j * 1.9)
            x = 0.06 + 0.015 * math.sin(j * 1.3) + (0.06 if t > 9.85 else 0)
            an.append(anahtar(t, (x, 0.645 - 0.01 * math.cos(j * 1.7)), -96 + sal, 200, S_ACIK, ayna=True))
        an.append(anahtar(10.14, (0.22, 0.60), -82, 200, S_ACIK, ayna=True))
        an.append(anahtar(10.36, (0.06, 1.38), -80, 200, S_ACIK, ayna=True))
        an.append(anahtar(12.02, (0.20, 1.40), -70, 180, S_KAVRA, ayna=True))
    else:
        an.append((0.0, yerlestir(S_ACIK, px(ASAGI_B), -100, 200), None))
        an.append((3.64, yerlestir(S_ACIK, px(ASAGI_B), -100, 200), None))
        tespitleri_ekle(3.75, 4.25)
        an.append(anahtar(4.32, (0.88, 0.66), -100, 280, S_ILERI))
        an.append(anahtar(4.52, (1.05, 1.05), -110, 250, S_ILERI))
        an.append(anahtar(4.70, ASAGI_B, -100, 200, S_ACIK))
        an.append(anahtar(8.52, ASAGI_B, -100, 200, S_ACIK))
        an.append(anahtar(8.66, (0.97, 0.68), -92, 200, S_ACIK))
        tespitleri_ekle(8.75, 10.12)
        an.append(anahtar(10.20, (0.84, 0.58), -80, 200, S_ACIK))
        an.append(anahtar(10.38, ASAGI_B, -100, 200, S_ACIK))
        an.append(anahtar(12.02, (0.80, 1.40), -110, 180, S_KAVRA))
    an.sort(key=lambda a: a[0])
    return an


def kol_degerlendir(an, t):
    if t <= an[0][0]: return an[0][1]
    if t >= an[-1][0]: return an[-1][1]
    for j in range(len(an) - 1):
        a0, a1 = an[j], an[j + 1]
        if a0[0] <= t <= a1[0]:
            u = (t - a0[0]) / max(1e-6, a1[0] - a0[0])
            if a1[0] - a0[0] > 0.12: u = yumusak(u)
            return a0[1] * (1 - u) + a1[1] * u


kol_an = {k: kol_anahtarlari(k) for k in "AB"}

# --- gövde: omuzlar
omuz = {"A": np.full((nk, 2), np.nan), "B": np.full((nk, 2), np.nan)}
dirsek = {"A": np.full((nk, 2), np.nan), "B": np.full((nk, 2), np.nan)}
for i, f in enumerate(K):
    if "govde" not in f: continue
    g = f["govde"]
    omuz["A"][i] = px(g["sagOmuz"]); omuz["B"][i] = px(g["solOmuz"])
    if g["sagDirsek"][2] > 0.5: dirsek["A"][i] = px(g["sagDirsek"])
    if g["solDirsek"][2] > 0.5: dirsek["B"][i] = px(g["solDirsek"])
for k in "AB":
    omuz[k] = yumusat(omuz[k], 5)
    dirsek[k] = yumusat(dirsek[k], 5)


def seri30(dizi):
    return np.stack([doldur(tk, dizi[:, 0], T), doldur(tk, dizi[:, 1], T)], 1)


omuz30 = {k: seri30(omuz[k]) for k in "AB"}
dirsek30 = {k: seri30(dirsek[k]) for k in "AB"}

# ----------------------------------------------------------------- kareler
kareler = []
for i, t in enumerate(T):
    b = {k: float(bas30[k][i]) for k in bas_alanlar}
    batma = max(0.0, (b["y"] - 0.80 * H) / (0.25 * H))           # 0: normal, 1: kadraj altında
    kollar = {}
    for k in "AB":
        p = kol_degerlendir(kol_an[k], t)
        o = omuz30[k][i].copy()
        if t > 12.2: o[1] += np.interp(t, bt, by) * 0.85
        d = dirsek30[k][i].copy()
        # kollar başı tutarken: el pozu başa göre kuruluyor
        if t >= 12.02:
            u = yumusak(min(1.0, max(0.0, (t - 12.02) / 0.26)))
            yon = -1 if k == "A" else 1
            hb = b["boy"]
            bilek = np.array([b["x"] + yon * 0.66 * hb, b["y"] + 0.02 * hb + 6 * math.sin(t * 6 + yon)])
            aci = -90 - yon * 34 + 5 * math.sin(t * 4.3 + yon)
            hedef = yerlestir(S_KAVRA, bilek, aci, 0.44 * hb, ayna=(k == "A"))
            p = p * (1 - u) + hedef * u
            d = np.array([b["x"] + yon * 0.95 * hb, b["y"] + 0.85 * hb])
        kollar[k] = {"el": np.round(p, 1).tolist(), "omuz": np.round(o, 1).tolist(), "dirsek": np.round(d, 1).tolist()}
    kareler.append({
        "t": round(float(t), 4),
        "bas": {k: round(v, 3) for k, v in b.items()},
        "agiz": {"acik": round(float(acik[i]), 3), "sekil": sekiller[i]},
        "ses": round(float(zarf[i]), 3),
        "yuzGorunur": round(float(yuz_var[i]), 2),
        "kollar": kollar,
    })

veri = KOK / "animasyon" / "veri"
veri.mkdir(parents=True, exist_ok=True)
with open(veri / "hareket.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — elle düzenleme\n")
    f.write(f"const HAREKET = {{fps:{FPS}, sure:{SURE}, w:{W}, h:{H}, kareler:")
    json.dump(kareler, f, ensure_ascii=False, separators=(",", ":"))
    f.write("};\n")
with open(veri / "altyazi.js", "w") as f:
    f.write("// 2_veri_hazirla.py üretti — konuşma balonları (kelime zamanlı)\n")
    f.write("const ALTYAZI = ")
    json.dump([{"tip": s["tip"], "bas": s["bas"], "son": s["son"],
                "kelimeler": [{"k": k, "a": a, "b": b} for k, a, b in s["kelimeler"]]} for s in SATIRLAR],
              f, ensure_ascii=False, indent=1)
    f.write(";\n")

# SRT
def srt_zaman(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


with open(KOK / "altyazi.srt", "w") as f:
    for i, s in enumerate(SATIRLAR, 1):
        f.write(f"{i}\n{srt_zaman(s['bas'])} --> {srt_zaman(s['son'])}\n{' '.join(k for k, _, _ in s['kelimeler'])}\n\n")

# ----------------------------------------------------------------- ses: orijinal konuşma + hafif efektler
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-af",
                      "highpass=f=70,afftdn=nr=8:nf=-55,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=90:makeup=1",
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
konusma = np.frombuffer(raw, np.float32).copy()
L = int(SURE * SR) + SR // 10
mix = np.zeros(L, np.float32)
mix[:min(L, len(konusma))] += konusma[:L]

rng = np.random.default_rng(7)


def hisirti(t0, sure, f0, f1, guc):
    """Yükselen/alçalan bant geçiren gürültü: 'vuuş' efekti."""
    n = int(sure * SR)
    gur = rng.standard_normal(n).astype(np.float32)
    spek = np.fft.rfft(gur)
    fr = np.fft.rfftfreq(n, 1 / SR)
    merkez = math.sqrt(f0 * f1)
    spek *= np.exp(-0.5 * (np.log(np.maximum(fr, 1) / merkez) / 0.55) ** 2)
    g = np.fft.irfft(spek, n).astype(np.float32)
    # zamanla süzgeç kayması yerine genlik zarfı + basit perde eğimi
    zarf = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    g *= zarf
    g /= np.max(np.abs(g)) + 1e-9
    s = int(t0 * SR)
    e = min(L, s + n)
    mix[s:e] += g[:e - s] * guc


hisirti(3.74, 0.34, 500, 2600, 0.10)    # eller kameraya
hisirti(4.30, 0.30, 700, 3200, 0.11)    # el yüzün önünden
hisirti(6.46, 0.48, 400, 2400, 0.13)    # kol savrulması
hisirti(8.56, 0.34, 600, 2800, 0.09)    # eller havaya
hisirti(12.08, 0.40, 300, 1400, 0.09)   # kafayı tutup kayma

# kayıp gitme: alçalan kaydırak düdüğü (çok hafif)
n = int(1.1 * SR); tt = np.arange(n) / SR
fr = 900 * (1 - 0.55 * tt / tt[-1])
duduk = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.035
s = int(13.75 * SR); mix[s:s + n] += duduk[:max(0, min(n, L - s))].astype(np.float32)

mix = mix[:int(SURE * SR)]
tmp = KOK / "ses" / ".ham_mix.f32"
tmp.parent.mkdir(exist_ok=True)
mix.astype(np.float32).tofile(tmp)
for cikti, kod in [("ses.wav", ["-c:a", "pcm_s16le"]), ("ses.flac", ["-c:a", "flac"])]:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(tmp),
                    "-af", "loudnorm=I=-15:TP=-1.2:LRA=11", "-ar", str(SR), "-ac", "2", *kod, str(KOK / "ses" / cikti)],
                   check=True)
tmp.unlink()
print(f"{N} kare, {len(SATIRLAR)} balon, ses hazır → {KOK / 'ses' / 'ses.wav'}")
