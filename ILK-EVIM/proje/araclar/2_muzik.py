# -*- coding: utf-8 -*-
"""
İLK EVİM — Adım 2: Özgün film müziği (sahnelere göre bestelenmiş, kodla sentezlenir).

Ana tema: Re majör bir ninni. Saat 02:00 sahnesinde dönencenin müzik kutusundan duyulur, finalde aynı
ninni yaylılarla büyüyerek geri döner. Çalgılar: piyano, müzik kutusu, yaylılar, çello, pizzicato, kalp atışı.
Notalar ham zaman çizelgesinde yazılır, harita.py ile kurgulanmış videonun zamanına taşınır.
Çıktı: ses/muzik/muzik.wav (48 kHz stereo)
Kullanım: python3 2_muzik.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harita
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
SURE = harita.SURE
BPM = 72.0
VURUS = 60.0 / BPM          # 0.833 sn
OLCU = 4 * VURUS            # 3.333 sn
N = int(SURE * SR) + SR * 4
rng = np.random.default_rng(2026)

def mf(m): return 440.0 * 2 ** ((m - 69) / 12)

# ---------------- çalgılar ----------------
def piyano(m, sure, hiz=0.6):
    f = mf(m); uz = min(sure + 1.6, 6.0); n = int(uz * SR); t = np.arange(n) / SR
    y = np.zeros(n); B = 0.00035
    for k in range(1, 14):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 16000: break
        a = (hiz ** (0.6 + k * 0.12)) / (k ** 1.1)
        dec = 0.9 + 0.55 * k + f / 600
        y += a * np.sin(2 * np.pi * fk * t + rng.random() * 6.28) * np.exp(-t * dec / 2.2)
    atk = int(0.004 * SR); y[:atk] *= np.linspace(0, 1, atk)
    # tuş bırakma
    br = int(min(sure, uz) * SR)
    if br < n: y[br:] *= np.exp(-np.arange(n - br) / SR * 9)
    # çekiç sesi
    h = rng.standard_normal(int(0.012 * SR)) * np.exp(-np.arange(int(0.012 * SR)) / SR * 400) * 0.04 * hiz
    y[:len(h)] += h
    return y * 0.35 * hiz

def muzikKutusu(m, sure, hiz=0.5):
    f = mf(m); n = int(2.2 * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3.5)
         + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 7) + 0.12 * np.sin(2 * np.pi * f * 8.9 * t) * np.exp(-t * 11))
    atk = int(0.002 * SR); y[:atk] *= np.linspace(0, 1, atk)
    return y * 0.22 * hiz

def yayli(m, sure, hiz=0.5, atak=0.8, birak=1.6, parlak=0.5, vib=1.0):
    f = mf(m); uz = sure + birak; n = int(uz * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for d in (-0.08, 0.0, 0.07, 0.13):   # topluluk (hafif akortsuz)
        fv = f * 2 ** (d / 12) * (1 + 0.004 * vib * np.sin(2 * np.pi * (5.1 + d) * t + rng.random() * 6) * np.clip(t / 0.6, 0, 1))
        ph = 2 * np.pi * np.cumsum(fv) / SR
        saw = np.zeros(n)
        for k in range(1, 18):
            if f * k > 9000: break
            saw += np.sin(k * ph) / k * (1 if k < 6 else 0.7)
        y += saw
    b, a = signal.butter(2, min(0.95, (900 + 3200 * parlak) / (SR / 2)), "low"); y = signal.lfilter(b, a, y)
    env = np.ones(n); A = int(atak * SR); env[:A] = np.linspace(0, 1, A) ** 1.6
    S = int(sure * SR); env[S:] = np.exp(-np.arange(n - S) / SR * (4.5 / birak))
    return y * env * 0.05 * hiz

def pizz(m, sure, hiz=0.5):
    f = mf(m); n = int(0.9 * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 * np.exp(-t * (6 + k * 3)) for k in range(1, 8))
    return y * 0.3 * hiz

def kalp(sure, hiz=0.6):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 62 * np.exp(-t * 6) + 40
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    return y * 0.7 * hiz

CALGI = {"piyano": piyano, "kutu": muzikKutusu, "yayli": yayli, "pizz": pizz}
olaylar = []   # (zaman, çalgı, nota, süre, hız, pan, ek)
def ekle(t, calgi, m, sure, hiz=0.5, pan=0.0, **ek): olaylar.append((t, calgi, m, sure, hiz, pan, ek))

# ---------------- armoni ----------------
AK = {  # akor adı → notalar (bas, akor sesleri)
    "D": (38, [62, 66, 69, 74]), "Dmaj7": (38, [62, 66, 69, 73]), "Dadd9": (38, [62, 64, 66, 69]),
    "Bm": (35, [59, 62, 66, 71]), "Bm7": (35, [59, 62, 66, 69]), "G": (31, [55, 59, 62, 67]), "Gmaj7": (31, [55, 59, 62, 66]),
    "Gadd9": (31, [55, 57, 59, 62]), "A": (33, [57, 61, 64, 69]), "Asus": (33, [57, 62, 64, 69]), "Em": (40, [55, 59, 64, 67]),
    "Em7": (40, [55, 59, 62, 64]), "F#m": (42, [57, 61, 66, 69]), "F#": (42, [58, 61, 66, 70]), "F#sus": (42, [59, 61, 66, 71]),
    "D/F#": (42, [57, 62, 66, 69]), "A/C#": (37, [57, 61, 64, 69]), "Gm": (31, [55, 58, 62, 67]),
}
TEMA = [(78, 1), (81, 1), (83, 1), (81, 1), (78, 1), (76, 1), (74, 2), (76, 1), (78, 1), (81, 1), (78, 1), (76, 4),
        (78, 1), (81, 1), (83, 1), (86, 1), (85, 1), (83, 1), (81, 2), (79, 1), (78, 1), (76, 1), (73, 1), (74, 4)]

def tema(t0, calgi, bas=0, son=None, oktav=0, hiz=0.5, tempo=1.0, pan=0.15, **ek):
    t = t0; i = 0; vur = VURUS / tempo
    for k, (m, d) in enumerate(TEMA):
        if k < bas: continue
        if son is not None and k >= son: break
        ekle(t, calgi, m + 12 * oktav, d * vur * (0.95 if calgi == "piyano" else 1), hiz * (1.1 if d >= 2 else 1), pan, **ek)
        t += d * vur
    return t

def arpej(t0, akorlar, olcu=OLCU, hiz=0.35, desen=(0, 1, 2, 3, 2, 1, 2, 3), bolum=8, bas=True, oktav=0, pan=-0.1):
    t = t0
    for ad in akorlar:
        b, ses = AK[ad]
        if bas: ekle(t, "piyano", b + 12, olcu * 0.95, hiz * 1.1, -0.3)
        for i in range(bolum):
            ekle(t + i * olcu / bolum, "piyano", ses[desen[i % len(desen)]] + 12 * oktav, olcu / bolum * 1.6, hiz * (0.9 if i % 2 else 1.0), pan + 0.2)
        t += olcu
    return t

def pad(t0, akorlar, olcu=OLCU, hiz=0.4, atak=1.2, parlak=0.4, bas=True, ust=False):
    t = t0
    for ad in akorlar:
        b, ses = AK[ad]
        for m in ses[:3]: ekle(t, "yayli", m, olcu * 1.02, hiz, 0.0, atak=atak, parlak=parlak)
        if ust: ekle(t, "yayli", ses[3] + 12, olcu * 1.02, hiz * 0.7, 0.25, atak=atak, parlak=parlak + 0.2)
        if bas: ekle(t, "yayli", b, olcu * 1.02, hiz * 0.9, -0.25, atak=atak, parlak=0.25)
        t += olcu
    return t

# ---------------- bölümler (sahnelere göre) ----------------
# 0 · açılış (0–5): müzik kutusu ilk cümle + yumuşak yaylı
tema(0.6, "kutu", 0, 7, oktav=0, hiz=0.45, tempo=1.25)
pad(0.2, ["Dmaj7"], olcu=5.0, hiz=0.22, atak=2.5)
# 1 · gece (5–14.3): piyano arpej
arpej(5.0, ["Dmaj7", "Bm7", "Gmaj7"], hiz=0.26)
pad(5.0, ["Dmaj7", "Bm7", "Gmaj7"], hiz=0.12, atak=2.0)
# sancı → Murat'ın telaşı (14.3–22.6)
for i, ad in enumerate(["Bm", "Em", "F#sus"]):
    b, ses = AK[ad]; t = 14.3 + i * 1.35
    for m in ses[:3]: ekle(t, "yayli", m + 12, 1.5, 0.35 + i * 0.08, 0.1, atak=0.15, parlak=0.65)
    ekle(t, "yayli", b + 12, 1.5, 0.4, -0.2, atak=0.15)
for i in range(10):  # kısa telaşlı pizzicato (Murat)
    ekle(18.25 + i * 0.36, "pizz", [62, 66, 69, 74, 69, 71, 74, 78, 76, 74][i], 0.3, 0.45, 0.3 * (1 if i % 2 else -1))
pad(18.2, ["G", "A"], olcu=2.2, hiz=0.16, atak=0.4)
# 2 · doğum (22.6–28.4): kalp atışı + yükselen yaylılar
for i in range(int((28.3 - 22.8) / 0.62)): ekle(22.8 + i * 0.62, "kalp", 0, 0.4, 0.35 + i * 0.05, 0)
pad(22.6, ["Bm", "G", "D/F#", "A"], olcu=1.45, hiz=0.25, atak=0.9, parlak=0.55)
ekle(24.5, "yayli", 81, 3.8, 0.25, 0.3, atak=3.0, parlak=0.7); ekle(26.0, "yayli", 85, 2.4, 0.3, 0.3, atak=2.0, parlak=0.75)
# kavuşma (28.6–38): büyük re majör + tema
pad(31.2, ["D"], olcu=3.0, hiz=0.5, atak=0.35, parlak=0.65, ust=True)
ekle(31.2, "piyano", 50, 3, 0.55, -0.3); ekle(31.2, "piyano", 62, 3, 0.45); ekle(31.2, "piyano", 66, 3, 0.42); ekle(31.2, "piyano", 74, 3, 0.42, 0.3)
tema(32.4, "piyano", 0, 7, hiz=0.4)
pad(34.2, ["Bm", "G"], olcu=2.6, hiz=0.2, atak=1.4, ust=True)
# 3 · saat 02:00 (38–49): müzik kutusu ninnisi
tema(38.6, "kutu", 0, 12, hiz=0.5, tempo=1.0)
pad(38.0, ["Dmaj7", "Bm7", "Gmaj7"], olcu=3.67, hiz=0.13, atak=2.2)
# 4 · ilk kelime (49–63): oyuncu piyano → duygusal yükseliş
t = 49.0
for i, ad in enumerate(["D", "G", "A", "D", "G", "A"]):
    b, ses = AK[ad]
    for j in range(4):
        tt = t + j * VURUS * 0.5 * 2.0 * 0.66
        if j % 2 == 0: ekle(tt, "pizz", b + 24, 0.3, 0.45, -0.2)
        else:
            for m in ses[1:3]: ekle(tt, "pizz", m + 12, 0.3, 0.3, 0.2)
    t += 4 * VURUS * 0.66
pad(57.3, ["G", "A", "D"], olcu=1.9, hiz=0.35, atak=0.9, parlak=0.6, ust=True)
tema(57.5, "piyano", 12, 18, hiz=0.4, tempo=1.25)
# 5 · ilkokul (63–68.3): umutlu arpej, dua (68.3–73.5): yumuşak yaylı
arpej(63.0, ["D", "A/C#"], olcu=2.65, hiz=0.3, oktav=1, bolum=8)
pad(68.3, ["Gadd9", "D/F#"], olcu=2.6, hiz=0.25, atak=1.8, parlak=0.35)
for i, m in enumerate([86, 83, 81, 78]): ekle(69.0 + i * 1.1, "kutu", m, 1, 0.3, 0.3)
# 6 · kapı önü (73.5–80.2): hareketli piyano; yalnızlık (80.2–86): si minör solo piyano
arpej(73.5, ["D", "A/C#", "Bm", "G"], olcu=1.65, hiz=0.27, bolum=8, desen=(0, 2, 1, 3))
arpej(80.6, ["Bm", "G", "Em7", "F#sus"], olcu=1.35, hiz=0.22, bolum=4, desen=(0, 1, 2, 1))
ekle(81.8, "piyano", 78, 1.6, 0.3, 0.2); ekle(83.4, "piyano", 76, 1.4, 0.27, 0.2); ekle(84.8, "piyano", 74, 1.5, 0.25, 0.2)
# 7 · otogar (86–104): buruk yaylılar + tema
pad(86.4, ["Bm", "G"], olcu=1.9, hiz=0.24, atak=1.0, parlak=0.4)
tema(86.9, "piyano", 0, 4, hiz=0.33, tempo=1.25); ekle(89.4, "piyano", 81, 1.2, 0.3, 0.2)
pad(99.5, ["G", "A", "D"], olcu=1.25, hiz=0.3, atak=0.8, parlak=0.55, ust=True)
tema(99.9, "piyano", 19, 24, hiz=0.33, tempo=1.25)
# 8 · lohusa evi (104–113.5): sıcak, oyuncu
arpej(104.0, ["D", "G", "A", "D"], olcu=2.35, hiz=0.25, bolum=6, desen=(0, 2, 3, 2, 1, 2), oktav=1)
for i in range(6): ekle(108.6 + i * 0.4, "pizz", [74, 78, 81, 78, 83, 86][i], 0.3, 0.3, 0.3)
# 9 · çember (113.5–133): ninni geri döner → yaylılarla büyür
tema(115.2, "kutu", 0, 12, hiz=0.48, tempo=1.0)
pad(113.5, ["Dmaj7", "Bm7"], olcu=4.2, hiz=0.12, atak=2.5)
pad(122.0, ["G", "A", "Bm", "G"], olcu=1.9, hiz=0.3, atak=1.5, parlak=0.45)
tema(122.3, "piyano", 12, 24, hiz=0.36, tempo=0.95)
pad(129.5, ["D"], olcu=3.6, hiz=0.48, atak=1.2, parlak=0.6, ust=True)
ekle(129.5, "piyano", 50, 3.4, 0.5, -0.3); ekle(129.5, "piyano", 69, 3.4, 0.4); ekle(129.5, "piyano", 78, 3.4, 0.4, 0.2); ekle(129.5, "piyano", 86, 3.4, 0.35, 0.3)
# 10 · kapanış (133–146)
tema(133.7, "piyano", 0, 7, hiz=0.32, tempo=1.1)
pad(133.4, ["D", "G"], olcu=2.4, hiz=0.17, atak=1.6, ust=True)
pad(138.3, ["D"], olcu=2.6, hiz=0.16, atak=0.8)
ekle(138.3, "piyano", 50, 2.6, 0.32, -0.3); ekle(138.3, "piyano", 62, 2.6, 0.28); ekle(138.3, "piyano", 66, 2.6, 0.26); ekle(138.3, "piyano", 74, 2.6, 0.28, 0.3)

# ---------------- render ----------------
L = np.zeros(N); R = np.zeros(N)
def esle(t, tol):
    for p in harita.parcalar():
        if p["eb"] - tol <= t < p["es"]:
            te = max(t, p["eb"]); return p["yb"] + te - p["eb"], te, p["es"]
    return None
kullanilan = 0
for (t, c, m, sure, hiz, pan, ek) in olaylar:
    r = esle(t, 2.0 if c == "yayli" else 0.0)
    if not r: continue
    yt, te, es = r
    sure = min(sure - (te - t), es - te + 0.25)
    if sure <= 0.05: continue
    kullanilan += 1
    y = kalp(sure, hiz) if c == "kalp" else CALGI[c](m, sure, hiz, **ek)
    i = int(yt * SR); j = min(N, i + len(y)); y = y[: j - i]
    p = (pan + 1) * np.pi / 4
    L[i:j] += y * np.cos(p); R[i:j] += y * np.sin(p)

def ir(sure, sonum, tohum):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    x = r.standard_normal(n) * np.exp(-t * 6.9 / sonum)
    b, a = signal.butter(1, 5000 / (SR / 2), "low"); x = signal.lfilter(b, a, x)
    x[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    return x / np.sqrt(np.sum(x ** 2))
irL, irR = ir(3.2, 2.6, 1), ir(3.2, 2.6, 2)
wL = signal.fftconvolve(L, irL)[:N]; wR = signal.fftconvolve(R, irR)[:N]
outL = L * 0.8 + wL * 0.32; outR = R * 0.8 + wR * 0.32
b, a = signal.butter(1, 35 / (SR / 2), "high"); outL = signal.lfilter(b, a, outL); outR = signal.lfilter(b, a, outR)
y = np.stack([outL, outR], 1)[: int(SURE * SR)]
y /= max(1e-9, np.max(np.abs(y))) / 0.8
os.makedirs(os.path.join(KOK, "ses", "muzik"), exist_ok=True)
sf.write(os.path.join(KOK, "ses", "muzik", "muzik.wav"), y.astype(np.float32), SR, subtype="PCM_24")
print(f"{kullanilan}/{len(olaylar)} nota kullanıldı · muzik.wav yazıldı ({SURE} sn)")
