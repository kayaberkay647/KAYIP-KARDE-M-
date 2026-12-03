# -*- coding: utf-8 -*-
"""
SOFRADA BİR KİŞİ FAZLA — 1. Bölüm
Adım 2: ElevenLabs diyaloglarını yerleştirir; oda sesi, efekt, gerilim drone'u ve final müzik kutusunu sentezler; miksler.

Girdi : veri/zaman.json (1_zaman_kur.py) + ses/diyalog/ham/Lxx.mp3 (0_ses_uret.py)
Çıktı : ses/bolum_01_ses.wav  (48 kHz stereo, tam 150.000 sn, ≈ -14 LUFS)
        ses/katman/*.wav       (diyalog / ortam / efekt / muzik ayrı katmanlar)
Her olay zaman.json'daki gerçek konuşma zamanlarına bağlıdır; animasyondaki cekim.js ile aynı T() mantığı.
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HAM = os.path.join(KOK, "ses", "diyalog", "ham")
Z = json.load(open(os.path.join(KOK, "veri", "zaman.json"), encoding="utf-8"))
SATIR = {s["id"]: s for s in Z["satirlar"]}
HS = Z["hikaye_son"]
FS = (150.0 - HS) / 8.733                                   # final animasyonu zaman ölçeği (ana.js ile aynı)
SR = 48000
SURE = 150.0
N = int(SURE * SR)
RNG = np.random.default_rng(2027)


def T(ref, dt=0.0):
    """'L05' başlangıç, 'L05.end' bitiş, 'L05.k2' 2. kelimenin başı — cekim.js'deki T() ile aynı."""
    p = ref.split(".")
    s = SATIR[p[0]]; t = s["t0"]
    if len(p) > 1:
        if p[1] == "end": t = s["t1"]
        elif p[1].startswith("k"): t = s["kelimeler"][int(p[1][1:])]["t0"]
    return t + dt


def db(x): return 10 ** (x / 20)
def bos(): return np.zeros((2, N))
def filt(x, tip, f, sira=2):
    f = [v / (SR / 2) for v in f] if isinstance(f, (list, tuple)) else f / (SR / 2)
    b, a = signal.butter(sira, f, tip); return signal.lfilter(b, a, x)
def rezonans(x, f, q): b, a = signal.iirpeak(f / (SR / 2), q); return signal.lfilter(b, a, x)
def gurultu(n): return RNG.standard_normal(n)
def pembe(n):
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, gurultu(n)) * 6
def ust(n, sure): return np.exp(-np.arange(n) / SR / sure)
def zarf(n, atak, birak):
    e = np.ones(n); a = min(n, int(atak * SR)); r = min(n - a, int(birak * SR))
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] = np.linspace(1, 0, r) ** 1.5
    return e
def norm(x, tepe=1.0): return x / (np.max(np.abs(x)) + 1e-12) * tepe
def smooth_env(x, sn):
    k = max(1, int(sn * SR)); return np.sqrt(np.convolve(x ** 2, np.ones(k) / k, mode="same"))


def ir(sure, sonum, parlak=.4, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    y = r.standard_normal(n) * np.exp(-t * 6.9 / sonum); y = filt(y, "low", 1200 + 8000 * parlak, 1)
    y[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR)); return y / np.sqrt(np.sum(y ** 2))
def yanki(x, sure=1.0, sonum=.7, islak=.25, parlak=.4, tohum=3):
    w = signal.fftconvolve(x, ir(sure, sonum, parlak, tohum)); y = np.zeros(len(w)); y[:len(x)] = x * (1 - islak * .4); return y + w * islak


def ekle(h, x, t, kazanc=0.0, pan=0.0):
    i = int(round(t * SR)); g = db(kazanc)
    if x.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2); r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2); x = np.vstack([x * l, x * r])
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i)
    if n > 0: h[:, i:i + n] += x[:, :n] * g


# ============================ SENTEZLER ============================
def oda_tonu(sure, parlak=700, seviye=1.0):
    n = int(sure * SR); x = filt(pembe(n), "low", parlak, 1); m = 1 + .12 * np.sin(2 * np.pi * np.arange(n) / SR * .13)
    return x * m * seviye

def drone(sure, f0=55.0, seviye=1.0, tohum=2):
    n = int(sure * SR); t = np.arange(n) / SR; r = np.random.default_rng(tohum)
    y = sum(g * np.sin(2 * np.pi * f * t + r.random() * 6.28 + .8 * np.sin(2 * np.pi * .07 * k * t)) for k, (f, g) in enumerate([(f0, 1), (f0 * 1.5, .5), (f0 * 2.02, .35), (f0 * 2.99, .22), (f0 * 4.03, .1)], 1))
    y *= 1 + .25 * np.sin(2 * np.pi * .21 * t)
    return filt(y, "low", 900, 2) * seviye * .5

def sivri_ton(sure, f=3400, seviye=1.0):
    n = int(sure * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * .6 + np.sin(2 * np.pi * f * 1.01 * t) * .4
    return y * zarf(n, sure * .5, sure * .45) * seviye

def seramik_tik(f=3600, guc=1.0, tohum=0):
    r = np.random.default_rng(tohum); n = int(.35 * SR); x = np.zeros(n); x[0] = 1; x[int(.0013 * SR)] = -.5
    y = rezonans(x, f, 22) + .6 * rezonans(x, f * 1.62, 28) + .35 * rezonans(x, f * 2.4, 34) + .2 * rezonans(x, 1400 + 200 * r.random(), 12)
    return norm(filt(y * ust(n, .045 + .03 * r.random()), "high", 600), .5 * guc)

def tabak_koy(guc=1.0):
    n = int(.55 * SR); x = gurultu(n); k = filt(x, "band", [180, 900]) * ust(n, .035) * 1.6
    ring = seramik_tik(3100, 1.0, 5)[:n]; y = k[:n]; y = y + np.pad(ring, (0, n - len(ring))) * 1.2
    return norm(y, .7 * guc)

def tabak_tak(guc=1.0):
    return tabak_koy(guc) * .8 + np.pad(seramik_tik(2700, .8, 9), (0, max(0, int(.55 * SR) - int(.35 * SR))))[:int(.55 * SR)] * .5

def kasik_kazima(sure=.7, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); x = filt(r.standard_normal(n), "band", [2200, 6200]); t = np.arange(n) / SR
    m = (np.sin(2 * np.pi * 9 * t + r.random() * 6) > .1) * (.5 + .5 * np.sin(2 * np.pi * 2.4 * t))
    return norm(x * m * zarf(n, .05, .2), .35)

def sandalye_surtme(sure=1.3, tohum=3, parlak=700, yumusak=False):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    f = np.interp(t, np.linspace(0, sure, 7), r.uniform(26, 52, 7)) * (1 + .22 * np.sin(2 * np.pi * 1.7 * t))
    darbe = np.diff(np.floor(np.cumsum(f) / SR), prepend=0) * (.6 + .4 * r.random(n))
    y = sum(g * rezonans(darbe, parlak * k, q) for k, q, g in [(1, 14, 1), (1.62, 16, .7), (2.43, 18, .5), (3.9, 20, .3)])
    y += .12 * filt(r.standard_normal(n), "band", [300, 2800]) * (.5 + .5 * np.sin(2 * np.pi * 3 * t))
    y *= zarf(n, .1, .3)
    if yumusak: y = filt(y, "low", 1300, 2) * 1.4
    return norm(y, .8)

def catal_ting(sure=1.4):
    n = int(sure * SR); t = np.arange(n) / SR
    f = 2300 * (1 + .12 * (1 - np.exp(-t * 3)))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + np.sin(2 * np.pi * np.cumsum(f * 2.76) / SR) * .25 + np.sin(2 * np.pi * np.cumsum(f * 5.4) / SR) * .1
    return norm(yanki(y * zarf(n, .04, sure * .6) * (1 + .15 * np.sin(2 * np.pi * 6 * t)), 1.5, 1.1, .35, .6, 4)[:n], .45)

def su_akisi(sure, tohum=5, guc=1.0):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    x = filt(r.standard_normal(n), "band", [900, 7500]) * (.7 + .3 * np.sin(2 * np.pi * 7 * t + 1.3 * np.sin(2 * np.pi * .3 * t)))
    x += .5 * filt(r.standard_normal(n), "band", [200, 600]) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t))
    return norm(x * zarf(n, .25, .5), .5 * guc)

def musluk_gicirti(sure=.35):
    n = int(sure * SR); t = np.arange(n) / SR; f = 1500 + 900 * (t / sure)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + .3 * filt(gurultu(n), "band", [1000, 3000])
    return norm(y * zarf(n, .02, .15), .4)

def buzdolabi(sure):
    n = int(sure * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 50 * t) + .5 * np.sin(2 * np.pi * 100 * t) + .25 * np.sin(2 * np.pi * 150 * t); y *= 1 + .08 * np.sin(2 * np.pi * .4 * t)
    return filt(y, "low", 400, 1) * .55

def kalp(vurus, aralik=1.0):
    tek = int(.35 * SR); y = np.zeros(int((vurus * aralik + .6) * SR))
    for k in range(vurus):
        for j, (g, f) in enumerate([(1.0, 58), (.7, 50)]):
            i = int((k * aralik + j * .27) * SR); tt = np.arange(tek) / SR
            s = np.sin(2 * np.pi * f * tt * (1 - .25 * tt)) * ust(tek, .07) * g; s += .15 * filt(gurultu(tek), "low", 300) * ust(tek, .02); y[i:i + tek] += s[:len(y) - i]
    return norm(filt(y, "low", 180), .9)

def bip(f, sure, kare=False):
    n = int(sure * SR); t = np.arange(n) / SR; y = (np.sign(np.sin(2 * np.pi * f * t)) * .4 + np.sin(2 * np.pi * f * t) * .6) if kare else np.sin(2 * np.pi * f * t)
    return filt(y * zarf(n, .004, .02), "low", 6000)

def dokunma():
    n = int(.03 * SR); return norm(filt(gurultu(n) * ust(n, .003), "band", [2500, 7000]), .35)

def ileri_sar(sure):
    n = int(sure * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for i in range(0, n, int(.045 * SR)):
        fc = 1200 + 2800 * ((i / n * 9) % 1); L = min(int(.04 * SR), n - i); y[i:i + L] += filt(gurultu(L), "band", [fc * .7, fc * 1.3], 1) * np.hanning(L)
    return norm(y, .4) + .15 * norm(filt(gurultu(n), "high", 3000), 1) * zarf(n, .02, .05)

def gece_kamera(sure, seviye=1.0):
    n = int(sure * SR); t = np.arange(n) / SR
    y = filt(gurultu(n), "high", 4500) * .18 + np.sin(2 * np.pi * 15600 * t) * .01 + filt(pembe(n), "low", 300, 1) * .8
    return y * seviye

def kus(tohum=0):
    r = np.random.default_rng(tohum); n = int(.5 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(r.integers(2, 5)):
        t0 = k * .11; f0 = r.uniform(3200, 5200); L = int(.08 * SR); tt = np.arange(L) / SR
        s = np.sin(2 * np.pi * np.cumsum(f0 + r.uniform(500, 1500) * np.sin(2 * np.pi * 14 * tt)) / SR) * np.hanning(L); i = int(t0 * SR); y[i:i + L] += s[:n - i]
    return norm(y, .35)

def boom(sure=2.2):
    n = int(sure * SR); t = np.arange(n) / SR; f = 62 * (1 - .35 * (1 - np.exp(-t * 2.5)))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * ust(n, .7) + .3 * filt(gurultu(n), "low", 200) * ust(n, .15)
    return norm(yanki(y, 2.2, 1.5, .4, .15, 8)[:n], .85)

def ters_yukselis(sure=1.3):
    n = int(sure * SR); y = filt(gurultu(n), "band", [300, 2500], 1) * (np.linspace(0, 1, n) ** 2.5)
    return norm(y, .5)

def kumas_hisirtisi(sure=.5, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); return norm(filt(r.standard_normal(n), "band", [900, 4500], 1) * np.hanning(n), .3)

def ayak_golge(sure=.8):
    n = int(sure * SR); y = filt(gurultu(n), "low", 400, 1) * np.hanning(n) ** 2; return norm(y, .5)

def nefes(sure, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); x = filt(r.standard_normal(n), "band", [500, 3300]); return norm(x * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3, .35)

def kalem_ses(sure, tohum=1, guc=1.0):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    x = filt(r.standard_normal(n), "band", [1800, 6500]) * (.45 + .55 * np.abs(np.sin(2 * np.pi * (3.5 + 2 * r.random()) * t + r.random() * 6)))
    return norm(x * zarf(n, .03, .08), .28 * guc)

def muzik_kutusu(f, sure=2.8, tohum=1):
    n = int(sure * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, g, d in [(1, 1, .9), (2, .45, .5), (3, .22, .3), (4.2, .14, .18), (5.4, .08, .12)]:
        y += g * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d)
    y *= zarf(n, .002, .05); return norm(yanki(y, 2.5, 1.8, .5, .6, tohum)[:n], .6)

def telefon_sesi(x):
    x = filt(x, "high", 420, 2); x = filt(x, "low", 3600, 3); x = np.tanh(x * 2.4) / np.tanh(2.4)
    x = np.round(x * 90) / 90; return x + filt(gurultu(len(x)), "high", 2500) * .004


# ============================ DİYALOG ============================
def yukle(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)

def diyalog():
    d = bos(); zarflar = np.zeros(N)
    for s in Z["satirlar"]:
        x = yukle(os.path.join(HAM, s["id"] + ".mp3"))
        a, b = int(.09 * SR), len(x); aktif = x[a:b]; rms = np.sqrt(np.mean(aktif ** 2)) + 1e-9; x = x / rms * db(-21)
        x = filt(x, "high", 70, 2)
        tip, kim = s["tip"], s["kim"]
        if s["id"] == "L37":                                  # telefon hoparlöründen
            x = yanki(telefon_sesi(x), .9, .5, .3, .2, 11) * db(-2.5); pan = 0.0
        elif tip == "ic":                                     # yakın, sıcak, hafif yankılı iç ses/anlatıcı
            x = x + .28 * filt(x, "low", 260, 1); x = yanki(x, 1.3, .9, .22, .3, 6) * db(-.5); pan = 0.0 if kim == "ELA" else (-.1 if kim == "ALPER" else .1)
        else:                                                 # odada konuşan
            x = yanki(x, .6, .32, .09, .5, 7); pan = -.2 if kim == "ALPER" else (.2 if kim == "SEVIL" else 0)
        x = np.tanh(x * 1.15) / 1.15
        ekle(d, x, s["dosya_t0"], 0, pan)
        i = int(s["dosya_t0"] * SR); n = min(len(x), N - i); zarflar[i:i + n] = np.maximum(zarflar[i:i + n], np.abs(x[:n]))
    return d, smooth_env(zarflar, .06)


# ============================ ORTAM + EFEKT + MÜZİK ============================
def ortam_ve_efekt():
    ort, efe, muz = bos(), bos(), bos()
    T_YEMEK0, T_MUTFAK, T_GECE, T_ODA, T_SABAH = 0.0, T("L22.end", .95), T("L29.end", .45), T("L30", -.3), T("L35.end", 1.1)

    def kat(h, x, t0, t1, kaz=0.0, pan=0.0, gir=.5, cik=.5):
        n = int((t1 - t0) * SR); y = x[:n].copy()
        if len(y) < n: y = np.pad(y, (0, n - len(y)))
        y *= np.minimum(np.minimum(np.arange(n) / SR / max(gir, 1e-3), 1), np.minimum((n - 1 - np.arange(n)) / SR / max(cik, 1e-3), 1)); ekle(h, y, t0, kaz, pan)

    # --- oda tonları (sahneye göre)
    kat(ort, oda_tonu(T_MUTFAK + 1, 800), 0, T_MUTFAK + .3, -33, 0, 1.2, .5)                           # yemek odası
    kat(ort, oda_tonu(T_GECE - T_MUTFAK + 2, 900), T_MUTFAK - .3, T_GECE + .3, -34, 0, .5, .4)           # mutfak
    kat(ort, buzdolabi(T_GECE - T_MUTFAK + 2), T_MUTFAK - .3, T_GECE + .3, -37, 0, .5, .4)
    kat(ort, oda_tonu(T_ODA - T_GECE + 1, 500), T_GECE - .2, T_ODA + .1, -36, 0, .4, .4)                 # gece yemek odası
    kat(ort, oda_tonu(T_SABAH - T_ODA + 1, 600), T_ODA - .1, T_SABAH + .2, -34, 0, .6, .4)               # Ela'nın odası
    kat(ort, oda_tonu(HS - T_SABAH + 2, 700), T_SABAH - .2, HS + .6, -34, 0, 1.0, .6)                    # sabah
    # sabah: kuşlar + uzak trafik
    for i, tt in enumerate(np.arange(T_SABAH + .6, HS - .5, 1.7)):
        if RNG.random() < .7: ekle(ort, kus(i), tt + RNG.random(), -31 + RNG.random() * 4, RNG.uniform(-.6, .6))
    kat(ort, filt(pembe(int((HS - T_SABAH + 2) * SR)), "band", [80, 400], 1) * 1.4, T_SABAH, HS + .5, -38, 0, 1.5, .6)
    # duvar saati (yemek odası + mutfak değil)
    for k, tt in enumerate(np.arange(.5, T_MUTFAK - .4, 1.0)):
        g = seramik_tik(2300 if k % 2 == 0 else 1900, .5, 100 + k)[:int(.12 * SR)]; ekle(efe, g, tt, -32 + (2 if k % 2 == 0 else 0), .35)

    # --- yemek sofrası (açılış)
    for tk, ad in [(T("L01.k3", .05), 1), (T("L01.k4", .0), 2)]: ekle(efe, seramik_tik(2600, .8, ad)[:int(.3 * SR)], tk, -22, .1)               # kepçe
    ekle(efe, tabak_tak(.9), T("L01.k7", -.08), -17, .35)
    ekle(efe, boom(1.6) * .55, T("L01.k5", -.04), -21, 0)                                                     # 'dört' — kanca vuruşu
    ekle(efe, ters_yukselis(.55), T("L01.k5", -.6), -27, 0)                                                                                            # dördüncü tabak yerine oturur
    ekle(efe, kasik_kazima(.5, 21), T("L08.k0", .1), -26, .2)                                                                                           # fasulye servis
    # --- sofra tıkırtıları (rastgele, çok kısık)
    tt = 20.4
    while tt < T_MUTFAK - 1.0:
        if not (T("L17.k4") < tt < T("L18.end")):
            ekle(efe, seramik_tik(float(RNG.choice([2600, 3100, 3600, 4200])), RNG.uniform(.4, .8), int(tt * 10))[:int(.25 * SR)], tt, -30 + RNG.random() * 4, RNG.uniform(-.7, .7))
        tt += RNG.uniform(1.8, 3.6)
    # --- L10-L11: gerilim başlar
    kat(muz, drone(18, 49, 1.0), T("L10.k2", -.8), T("L11.end", 1.6), -26, 0, 1.4, 1.6)
    # --- L17: dördüncü tabaktan kaşık sesleri
    for k, tt in enumerate(np.linspace(T("L17.k4", .1), T("L17.end", -.2), 4)): ekle(efe, kasik_kazima(.6, 40 + k), tt, -25, .5)
    # --- L18: sandalye kayar, çatal kalkar ve düşer
    ekle(efe, sandalye_surtme(1.25, 4, 760), T("L18.k0", .2), -12, .5)
    ekle(efe, catal_ting(1.6), T("L18.k2", -.5), -19, .4)
    ekle(efe, seramik_tik(5200, 1.0, 77)[:int(.3 * SR)], T("L18.k4", 1.05), -21, .45)
    kat(muz, drone(8, 55, 1.0), T("L17.k4"), T("L19.k0", 1.2), -23, 0, 1.2, 1.5)
    # --- L21-L22: kalp atışı + drone
    kat(muz, drone(10, 52, 1.0), T("L21", -.4), T_MUTFAK + .4, -24, 0, 1.4, .6)
    ekle(efe, kalp(8, 1.0), T("L21", .1), -23, 0)

    # --- mutfak
    ekle(efe, su_akisi(T("L26.k1", -.5) - T_MUTFAK + .8, 8), T_MUTFAK - .1, -27, .3)
    ekle(efe, tabak_koy(.8), T("L23", -.4) + .55, -22, -.3); ekle(efe, seramik_tik(2900, .8, 31)[:int(.3 * SR)], T("L23", -.4) + 1.0, -24, -.2)
    ekle(efe, tabak_koy(.7), T("L25.end", .5) + .4, -23, -.3)
    ekle(efe, musluk_gicirti(), T("L26.k1", -.5) + .75, -23, .3)
    kat(muz, drone(14, 46, 1.0), T("L27.k1", -.5), T("L29.end", .3), -25, 0, 2.0, 1.0)
    ekle(efe, sivri_ton(2.6, 3300, 1.0) * .35, T("L28.k6", -.1), -28, 0)
    ekle(efe, boom(1.8) * .5, T("L29.k2", .0), -26, 0)
    # --- gece yemek odası + kamera
    for k, tt in enumerate(np.arange(T_GECE + .2, T_ODA - .1, 1.26)): ekle(efe, bip(5200, .03) * .4, tt + .1, -37, .2)
    kat(ort, gece_kamera(T_ODA - T_GECE + 1, 1.0), T_GECE, T_ODA + .2, -36, 0, .3, .5)
    kat(muz, drone(6, 41, 1.0), T_GECE - .2, T_ODA + .3, -26, 0, .5, .5)

    # --- Ela'nın odası
    ekle(efe, kumas_hisirtisi(.5, 3), T("L30", .1), -26, .3); ekle(efe, kumas_hisirtisi(.4, 4), T("L30.k3", .2), -29, .2)
    kat(muz, drone(8.5, 49, 1.0), T("L32", .3), T("L33.end", .4), -26, 0, 3.0, .6)
    ekle(efe, boom(1.6) * .45, T("L33.k3", -.2), -27, 0)
    ekle(efe, nefes(.9, 5), T("L34", -.45), -26, 0)
    kat(ort, filt(pembe(int(14 * SR)), "low", 120, 1) * 2.2, T("L33.end", .5), T_SABAH - .3, -34, 0, 1.5, 1.0)   # derin gece uğultusu
    kat(ort, buzdolabi(4).copy() * 1.0, T("L34.k2", .2), T("L34.k3", .12), -33, 0, .15, .15)                       # kırmızı saatin vızıltısı
    ekle(efe, sandalye_surtme(2.2, 9, 560, True), T("L35", -.15), -15, -.2)
    ekle(efe, sandalye_surtme(.9, 12, 520, True), T("L35", 1.7), -16, -.2)
    ekle(efe, ayak_golge(.9), T("L35", 1.15), -25, .5)
    kat(muz, drone(12, 44, 1.0), T("L34", .0), T_SABAH + .2, -24, 0, 1.0, 1.2)
    ekle(efe, kalp(9, .9), T("L35", -.4), -24, 0)

    # --- sabah + kayıt
    t_ek = T("L36.end", .45)
    ekle(efe, dokunma(), t_ek - .12, -22, 0); ekle(efe, bip(1318, .35), t_ek, -26, 0)
    ekle(efe, ileri_sar(1.15), t_ek, -25, 0)
    t_kayit = t_ek + 1.15
    ekle(efe, bip(880, .12, True), t_kayit, -25, 0)
    kat(ort, gece_kamera(T("L38", -.1) - t_kayit + .4, 1.0), t_kayit, T("L38", -.1) + .2, -33, 0, .1, .2)
    ekle(efe, catal_ting(1.4), T("L37", -1.5) + .2, -26, 0)
    kat(muz, drone(10, 46, 1.0), t_kayit - .2, T("L38.k3", .6), -25, 0, 1.0, .5)
    # gölge belirir
    t_g = T("L38.k3", .75)
    ekle(efe, ters_yukselis(.9), t_g - .8, -25, 0); ekle(efe, boom(2.2), t_g, -20, 0)

    # --- final: mum boya + müzik kutusu (u = HS'den sonraki saniye)
    for a, b, tohum in [(.25, 1.25, 1), (.5, 1.8, 2), (1.6, 2.1, 3), (1.1, 1.9, 4), (1.7, 2.2, 5), (2.4, 3.0, 6), (2.6, 3.7, 7), (3.1, 4.0, 8)]:
        ekle(efe, kalem_ses((b - a) * FS, tohum, 1.0), HS + a * FS, -27, 0)
    ekle(efe, kalem_ses(1.6 * FS, 9, 1.0), HS + 4.2 * FS, -26, 0)                       # dördüncü figürün karalanması
    ekle(efe, kalem_ses(1.4 * FS, 10, 1.0), HS + 5.0 * FS, -29, 0)                      # yazı
    mel = [(.9, 523.25), (1.6, 659.25), (2.3, 783.99), (3.1, 659.25), (3.8, 587.33), (4.5, 493.88), (5.35, 440.0), (6.4, 415.3)]   # son nota yarım ton bozuk
    for k, (u, f) in enumerate(mel): ekle(muz, muzik_kutusu(f, 3.0 if k == len(mel) - 1 else 2.2, k + 20), HS + u * FS, -19 if k < len(mel) - 1 else -16, .1)
    kat(muz, drone(6, 41, 1.0), HS + 4.0 * FS, SURE, -29, 0, 2.0, 1.0)
    return ort, efe, muz


def ana():
    os.makedirs(os.path.join(KOK, "ses", "katman"), exist_ok=True)
    dia, dzarf = diyalog(); ort, efe, muz = ortam_ve_efekt()
    duck = 1 - .5 * np.clip(dzarf / (np.percentile(dzarf[dzarf > 1e-3], 90) + 1e-9), 0, 1); duck = filt(duck, "low", 4, 1)
    miks = dia * 1.0 + ort * duck + muz * (duck * .9 + .1 * (1 - duck)) + efe * (1 - .25 * (1 - duck) / .5)
    # nihai: yumuşak limitleme + -14 LUFS
    import pyloudnorm as pyln
    m = pyln.Meter(SR); y = miks.T
    # 5 saniye sonra aşırı sessiz kalmasın: konuşma kısımlarına göre ölç
    l0 = m.integrated_loudness(y); y = y * db(-14.0 - l0)
    y = np.tanh(y * 1.05) / 1.05                                         # tepe koruması
    pk = np.max(np.abs(y)); y = y * min(1.0, db(-1.0) / pk)
    # kapanışta nazikçe sönüm, açılışta belirme
    y[:int(.15 * SR)] *= np.linspace(0, 1, int(.15 * SR))[:, None]; y[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None]
    yol = os.path.join(KOK, "ses", "bolum_01_ses.wav"); sf.write(yol, y, SR, subtype="PCM_24")
    for ad, k in [("diyalog", dia), ("ortam", ort), ("efekt", efe), ("muzik", muz)]: sf.write(os.path.join(KOK, "ses", "katman", ad + ".wav"), k.T, SR, subtype="PCM_16")
    l1 = m.integrated_loudness(y)
    print(f"süre {len(y) / SR:.3f} sn · {l1:.1f} LUFS · tepe {20 * np.log10(np.max(np.abs(y))):.1f} dBFS → {yol}")


if __name__ == "__main__":
    ana()
