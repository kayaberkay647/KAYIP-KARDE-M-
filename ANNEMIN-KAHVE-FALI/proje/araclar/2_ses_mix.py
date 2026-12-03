# -*- coding: utf-8 -*-
"""
ANNEMİN KAHVE FALI — 1. Bölüm
Adım 2: ElevenLabs seslerini odaya yerleştirir (stüdyo sesi değil: oda yankısı, mikrofon mesafesi, nefes, ortam), foley / drone / müzik kutusu sentezler, miksler.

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
        elif p[1].startswith("p"): t = s["cumleler"][int(p[1][1:])]["t0"]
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


# ============================ BU BÖLÜMÜN FOLEY SENTEZLERİ ============================
def imp(n, f, q, sn):
    """Tek vuruşluk rezonans: seramik, tahta, metal gövde sesi."""
    x = np.zeros(n); x[0] = 1; return rezonans(x, f, q) * ust(n, sn)

def saat_tik(k=0, guc=1.0):
    n = int(.1 * SR); f = 1700 if k % 2 == 0 else 1250
    y = imp(n, f, 16, .018) + .7 * imp(n, f * 2.1, 24, .012) + .25 * imp(n, 520, 8, .03)
    return norm(y, .5 * guc)

def su_dokme(sure=1.1, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    jet = filt(r.standard_normal(n), "band", [1400, 7500]) * (.8 + .2 * np.sin(2 * np.pi * 11 * t))
    f = np.interp(t, [0, sure], [360, 940])                    # fincan dolarken boşluk rezonansı yükselir
    ses = np.sin(2 * np.pi * np.cumsum(f) / SR) * .18
    buhar = filt(r.standard_normal(n), "high", 4500) * np.linspace(0, .3, n)
    return norm((jet * .7 + ses + buhar) * zarf(n, .05, .25), .55)

def fincan_titreme(sure=1.3, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); y = np.zeros(n); tt = 0.0
    while tt < sure - .1:                                      # titreme gittikçe sıklaşır
        k = seramik_tik(float(r.choice([2700, 3100, 3500, 4000])), (.5 + .5 * r.random()) * (.6 + .4 * tt / sure), int(r.integers(0, 999)))[:int(.12 * SR)]
        i = int(tt * SR); m = min(len(k), n - i); y[i:i + m] += k[:m]; tt += r.uniform(.09, .15) * (1 - .62 * tt / sure)
    return norm(y, .6)

def cekmece(sure=1.15, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    kay = filt(r.standard_normal(n), "band", [160, 1500]) * (.35 + .65 * np.abs(np.sin(2 * np.pi * (9 + 4 * r.random()) * t + 2 * np.sin(2 * np.pi * 1.3 * t)))) * zarf(n, .08, .25)
    y = kay * .8; k0 = int(sure * .8 * SR); k = int(.25 * SR)
    tok = imp(k, 130, 6, .06) * 1.2 + filt(r.standard_normal(k), "band", [200, 900]) * ust(k, .02); y[k0:k0 + k] += tok[:n - k0] * .9      # tahta tokmağı
    for j in range(5):                                         # çatal-kaşık şıngırtısı
        i = int((.1 + j * .11 + r.random() * .05 + sure * .15) * SR); m = seramik_tik(float(r.choice([2200, 3300, 4600, 6000])), .55 + .4 * r.random(), j + 50)[:int(.15 * SR)]
        y[i:i + len(m)] += m[:n - i] * (.5 if j % 2 else .8)
    return norm(y, .75)

def anahtar_cinglama(sure=.7, tohum=1, guc=1.0):
    r = np.random.default_rng(tohum); n = int(sure * SR); y = np.zeros(n); tt = 0.0; L = int(.2 * SR)
    while tt < sure - .12:
        f = float(r.choice([2800, 3400, 4300, 5200, 6100])); k = (imp(L, f, 30, .05 + .06 * r.random()) + .5 * imp(L, f * 1.51, 40, .04))
        i = int(tt * SR); m = min(L, n - i); y[i:i + m] += k[:m] * (.4 + .6 * r.random()); tt += r.uniform(.04, .13)
    return norm(y * np.exp(-np.arange(n) / SR / (sure * .6)), .5 * guc)

def kanat(sure=.6, tohum=1, guc=1.0):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    puls = np.maximum(0, np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, sure], [13, 7])) / SR)) ** 2
    y = (filt(r.standard_normal(n), "band", [220, 1700], 1) * .8 + filt(r.standard_normal(n), "band", [2500, 7000], 1) * .25) * puls
    return norm(y * zarf(n, .02, sure * .35), .5 * guc)

def karga_kra(sure=.5, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    f0 = 520 - 140 * np.minimum(t / sure, 1) + 25 * np.sin(2 * np.pi * 36 * t)       # alçalan, hırıltılı
    src = (2 * ((np.cumsum(f0) / SR) % 1) - 1) + .35 * r.standard_normal(n) * (.5 + .5 * np.sin(2 * np.pi * 70 * t))
    y = rezonans(src, 780, 5) + .8 * rezonans(src, 1450, 6) + .4 * rezonans(src, 2500, 8)
    y *= zarf(n, .02, sure * .4) * (1 + .5 * np.sin(2 * np.pi * 30 * t))
    return norm(filt(y, "high", 250, 1), .55)

def cam_tak(guc=1.0, tohum=0):
    n = int(.12 * SR); y = imp(n, 2400 + 300 * (tohum % 3), 14, .022) + .6 * imp(n, 900, 9, .02) + .3 * imp(n, 4400, 25, .02)
    return norm(y, .5 * guc)

def kurek_kazi(sure=1.0, tohum=1):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    topr = filt(r.standard_normal(n), "band", [350, 3500]) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 5 * t))) * zarf(n, .1, .25)
    y = topr * .7 + imp(n, 1900, 25, .12) * .8; k = int(.3 * SR); i = int(sure * .72 * SR); y[i:i + k] += imp(k, 110, 5, .09)[:n - i] * 1.1
    return norm(y, .7)

def ayak_adim(guc=1.0, tohum=0):
    r = np.random.default_rng(tohum); n = int(.25 * SR)
    return norm(imp(n, 95 + 20 * r.random(), 4, .07) + filt(r.standard_normal(n), "band", [300, 1400], 1) * ust(n, .025) * .35, .55 * guc)

def damla(tohum=0):
    n = int(.4 * SR); t = np.arange(n) / SR; f = 1500 * np.exp(-t * 4) + 700
    return norm(yanki(np.sin(2 * np.pi * np.cumsum(f) / SR) * ust(n, .04), .8, .5, .4, .4, tohum)[:n], .35)

def fincan_kaldir(tohum=0):
    n = int(.7 * SR); y = np.zeros(n); r = np.random.default_rng(tohum)
    k0 = seramik_tik(3200, .8, tohum)[:int(.3 * SR)]; y[:len(k0)] += k0                                  # fincanın tabaktan ayrılması
    k = int(.22 * SR); y[int(.12 * SR):int(.12 * SR) + k] += filt(r.standard_normal(k), "band", [1500, 5000]) * np.hanning(k) * .25
    k1 = seramik_tik(2800, .5, tohum + 3)[:int(.22 * SR)]; y[int(.42 * SR):int(.42 * SR) + len(k1)] += k1    # raf kenarına hafif temas
    return norm(y, .6)

def stereo_ton(sure, lp=700, hp=None, seviye=1.0):
    n = int(sure * SR); o = np.zeros((2, n))
    for ch in range(2):
        x = filt(pembe(n), "low", lp, 1)
        if hp: x = filt(x, "high", hp, 1)
        o[ch] = x * (1 + .12 * np.sin(2 * np.pi * np.arange(n) / SR * (.11 + .03 * ch) + ch)) * seviye
    return o

def arac_gecisi(sure=6.0):
    n = int(sure * SR); t = np.arange(n) / SR; z = np.exp(-((t - sure / 2) / (sure * .2)) ** 2)
    return norm(filt(pembe(n), "band", [120, 1600], 1) * z, .6)


# ============================ DİYALOG: stüdyo değil, odada ============================
ODA = {
    "salon":  dict(rt=.48, parlak=.30, wet=.20, erken=[(.007, .45), (.013, .34), (.019, .27), (.029, .2)], lp=9200),
    "mutfak": dict(rt=.60, parlak=.70, wet=.27, erken=[(.005, .5), (.009, .42), (.016, .33), (.023, .27), (.031, .2)], lp=10200),   # fayans: parlak, sert yankı
    "kapi":   dict(rt=.55, parlak=.12, wet=.36, erken=[(.012, .35), (.027, .25)], lp=2700, hp=170, kaz=0),                           # kapı ardından, boğuk
    "ic":     dict(rt=.22, parlak=.30, wet=.07, erken=[(.004, .2), (.008, .14)], lp=10800),                                           # yakın mikrofon: kuru, sıcak
}
_IRC = {}

def ir_st(p):
    if p in _IRC: return _IRC[p]
    pr = ODA[p]; out = []
    for ch in range(2):
        h = ir(pr["rt"] * 1.4, pr["rt"], pr["parlak"], 100 + ch * 17 + len(p))
        for dt, g in pr["erken"]: h[int((dt + ch * .0013) * SR)] += g * .25
        out.append(h)
    _IRC[p] = out; return out

def sikistir(x, esik_db=-27.0, oran=2.0, atak=.006, birak=.14):
    a = np.abs(x); ea, eb = np.exp(-1 / (atak * SR)), np.exp(-1 / (birak * SR))
    env = np.maximum(signal.lfilter([1 - ea], [1, -ea], a), signal.lfilter([1 - eb], [1, -eb], a)) + 1e-9
    thr = db(esik_db); g = np.where(env > thr, (thr / env) ** (1 - 1 / oran), 1.0)
    return x * signal.lfilter([1 - ea], [1, -ea], g)

def oda_isle(x, oda, pan=0.0):
    pr = ODA[oda]; h = ir_st(oda); w = pr["wet"]
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2); r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    n = len(x) + len(h[0]) - 1; o = np.zeros((2, n))
    for ch, gk in enumerate((l, r)):
        o[ch, :len(x)] += x * gk * (1 - w * .4); o[ch] += signal.fftconvolve(x, h[ch]) * w
    for ch in range(2):
        if pr.get("hp"): o[ch] = filt(o[ch], "high", pr["hp"], 2)
        o[ch] = filt(o[ch], "low", pr["lp"], 2)
    return o * db(pr.get("kaz", 0.0))

def yukle(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)

KAZ = {"L22": 3.5, "L14": 2.5, "L12": -1.5}               # fısıltı yumuşak, 'Dokunma!' sert, 'Görmemiştim.' içe dönük
PAN = {"BABA": -.25, "DEFNE": 0.0, "ANNE": .25}

def diyalog(once):
    d = bos(); zarflar = np.zeros(N)
    for s in Z["satirlar"]:
        i0 = s["id"]; tip, kim = s["tip"], s["kim"]
        x = yukle(os.path.join(HAM, i0 + ".mp3"))
        rms = np.sqrt(np.mean(x[int(.09 * SR):] ** 2)) + 1e-9; x = x / rms * db(-21)
        x = filt(x, "high", 85, 2)                                          # oda uğultusu / mikrofon patlaması
        x = x - .22 * filt(x, "band", [5500, 9000], 2)                      # sentetik sesin parlak 's' keskinliğini yumuşat
        if tip == "ic": x = x + .22 * filt(x, "low", 240, 1)                # yakın mikrofon sıcaklığı
        x = sikistir(x, -27.0, 2.0)
        x *= db((((int(i0[1:]) * 37) % 7) - 3) * .35)                       # satır satır küçük seviye farkları (mikrofon mesafesi)
        x *= db(KAZ.get(i0, 0.0) + (1.0 if tip == "ic" else 0.0))
        if tip == "ic": oda, pan = "ic", 0.0
        elif i0 == "L22": oda, pan = "kapi", .45
        elif s["sahne"] == 1: oda, pan = "salon", PAN[kim]
        else: oda, pan = "mutfak", PAN[kim] * .6
        st = oda_isle(x, oda, pan); st = np.tanh(st * 1.12) / 1.12
        ekle(d, st, s["dosya_t0"], 0)
        i = int(s["dosya_t0"] * SR); sc = st[:, -i:] if i < 0 else st; i = max(i, 0)
        n = min(sc.shape[1], N - i); zarflar[i:i + n] = np.maximum(zarflar[i:i + n], np.abs(sc[:, :n]).mean(axis=0))
        if tip == "ic" and once.get(i0, 0) >= 1.2:                          # anlatıcı konuşmadan önce nefes alır
            ekle(d, nefes(.26, int(i0[1:])) * db(-22), s["dosya_t0"] - .34, 0, .1)
    return d, smooth_env(zarflar, .06)


# ============================ ORTAM + FOLEY + MÜZİK ============================
def ortam_ve_efekt():
    ort, efe, muz = bos(), bos(), bos()
    S2, S3, S4 = T("L15", -.1), T("L20.end", .5), T("L24", -.1)                      # salon | mutfak (akşam) | gece odası | sabah mutfağı
    KARGA = T("L30.k6", -.05)                                                         # karga ayağı denize değdiği an (cekim2.js ile aynı)
    HE = HS + .5

    def kat(h, x, t0, t1, kaz=0.0, pan=0.0, gir=.5, cik=.5):
        n = int((t1 - t0) * SR); y = x[..., :n].copy()
        if y.shape[-1] < n: y = np.pad(y, [(0, 0)] * (y.ndim - 1) + [(0, n - y.shape[-1])])
        y = y * np.minimum(np.minimum(np.arange(n) / SR / max(gir, 1e-3), 1), np.minimum((n - 1 - np.arange(n)) / SR / max(cik, 1e-3), 1)); ekle(h, y, t0, kaz, pan)

    # --- sürekli ortam: her sahne kendi oda tonuyla, kesmelerde değişir
    kat(ort, stereo_ton(S2 + 1, 650), 0, S2 + .15, -33, 0, .01, .15)                                   # salon (açılışta anında var: ilk saniyeden gerçek bir oda)
    kat(ort, filt(pembe(int((S2 + 1) * SR)), "band", [60, 380], 1) * 1.3, 0, S2 + .15, -41, 0, .01, .15)  # uzak sokak
    kat(ort, stereo_ton(S3 - S2 + 1, 850), S2 - .12, S3 + .12, -34, 0, .1, .15)                        # mutfak
    kat(ort, buzdolabi(S3 - S2 + 1), S2 - .12, S3 + .12, -37, 0, .1, .15)
    kat(ort, stereo_ton(S4 - S3 + 1, 480, 45), S3 - .1, S4 + .12, -37, 0, .4, .15)                     # gece odası
    kat(ort, filt(pembe(int((S4 - S3 + 1) * SR)), "band", [150, 900], 1) * (1 + .6 * np.sin(np.arange(int((S4 - S3 + 1) * SR)) / SR * .35)) * .8, S3, S4 + .1, -41, 0, 1.0, .3)   # dışarıda rüzgâr
    kat(ort, stereo_ton(HE - S4 + 1, 720), S4 - .1, HE, -34, 0, .1, .6)                                # sabah mutfağı
    kat(ort, buzdolabi(HE - S4 + 1), S4 - .1, HE, -39, 0, .1, .6)
    kat(ort, filt(pembe(int((HE - S4 + 1) * SR)), "band", [70, 420], 1) * 1.2, S4, HE, -39, 0, .5, .8)
    kat(ort, stereo_ton(SURE, 6000) * .6, 0, SURE, -66, 0, .01, .01)                                   # kayıt cihazı taban gürültüsü: asla "dijital sessizlik" yok
    # sabah kuşları — karga gelmeden biraz önce hepsi susar
    for i, tt in enumerate(np.arange(S4 + .4, KARGA - 2.6, 1.9)):
        if RNG.random() < .72: ekle(ort, kus(i), tt + RNG.random() * .8, -32 + RNG.random() * 4, RNG.uniform(-.6, .6))
    for tt, g in [(26.0, -42), (S2 + 9.0, -44), (S4 + 12.0, -43)]: kat(ort, arac_gecisi(6.0), tt, tt + 6, g, RNG.uniform(-.7, .7), 1.5, 2.0)    # uzaktan geçen arabalar

    # ================= SALON =================
    K7 = T("L05.k7", .0)                                                              # "susardı"
    for k, tt in enumerate(np.arange(.45, K7, 1.0)): ekle(efe, saat_tik(k), tt, -27 + (1.5 if k % 2 == 0 else 0), .4)       # duvar saati
    ekle(efe, saat_tik(1, 1.6), K7 + .02, -23, .4)                                    # son tik… sonra saat susar
    ekle(efe, seramik_tik(3000, .7, 1)[:int(.2 * SR)], .03, -27, .25)                  # açılış: fincan elde, tabağa hafifçe değer
    kat(muz, drone(6, 49, 1.0), 0.0, T("L01.end", .3), -34, 0, .01, 1.2)               # kanca: ilk saniyeden gerilim dokusu
    ekle(efe, ters_yukselis(.7), T("L01.k3", -.28), -29, 0); ekle(efe, boom(1.8) * .6, T("L01.k4", -.05), -22, 0)                  # "cenazeni"
    tt = 8.0
    while tt < K7 - .7:                                                                # rahat sohbet: ara sıra çay bardağı / fincan sesi
        ekle(efe, seramik_tik(float(RNG.choice([2600, 3100, 3600, 4200])), RNG.uniform(.4, .8), int(tt * 10))[:int(.25 * SR)], tt, -31 + RNG.random() * 4, RNG.uniform(-.7, .7)); tt += RNG.uniform(2.2, 4.0)
    ekle(efe, sandalye_surtme(.55, 3, 700, True) * .8, T("L06", -.12), -24, -.3)       # Cemal öne eğilir
    ekle(efe, anahtar_cinglama(.45, 3, .8), T("L07.k3", .02), -28, .2)                 # "anahtar"
    ekle(efe, kanat(.55, 2, .8), T("L07.k7", -.08), -28, -.1)                          # "kuş"
    kat(muz, drone(14, 52, 1.0), K7 - .1, T("L11.end", 1.0), -28, 0, 1.6, 1.4)         # saat susunca altta uğultu başlar
    ekle(efe, kumas_hisirtisi(.5, 5), T("L13.k0", -.05), -26, -.1)                      # Defne uzanır
    ekle(efe, tabak_tak(1.0), T("L14", -.02), -16, .25); ekle(efe, boom(1.4) * .5, T("L14", .0), -23, 0)    # "Dokunma!"

    # ================= MUTFAK (akşam) =================
    ekle(efe, su_dokme(1.1, 1), T("L15.k4", .1), -23, .25)                              # kaynar su: bir
    ekle(efe, su_dokme(1.1, 2), T("L15.k7", .0), -23, .25)                              # iki
    kat(efe, su_akisi(30, 3), T("L16", -.15), T("L19", -.28), -31, .2, .3, .1)          # musluk açık
    ekle(efe, musluk_gicirti(), T("L19", -.28), -24, .3)                                # musluk kapanır
    ekle(efe, su_dokme(1.2, 3), T("L18", -.35), -23, .25)                               # üç
    ekle(efe, fincan_titreme(1.4, 4), T("L18.k2", .0), -25, .2)                         # titreyen eller, fincan tabağa çarpar
    for k, tt in enumerate(np.arange(T("L19.end", .6), S3 - .2, 1.5)): ekle(efe, damla(k), tt, -29, .3)               # musluktan damla
    ekle(efe, seramik_tik(2900, .8, 31)[:int(.3 * SR)], T("L20.end", .05), -25, -.2)    # fincan tezgâha bırakılır

    # ================= GECE ODASI =================
    ekle(efe, kumas_hisirtisi(.6, 8), T("L21", .05), -27, .2)                           # yorgan
    kat(muz, drone(18, 46, 1.0), S3 + .2, T("L23.end", .8), -31, 0, 1.8, 1.4)
    ekle(efe, kalp(9, 1.0), T("L21.k3", .1), -27, 0)                                    # kalp atışı
    ekle(efe, cekmece(1.15, 3) * .9, T("L21.k6", .1), -21, .5)                          # "çekmece sesi" (kapı ardından)
    ekle(efe, anahtar_cinglama(.5, 7, .6), T("L22", -.4), -29, .5)
    for k in range(3): ekle(efe, ayak_adim(.9, k), T("L22.p0", .35) + k * .5, -29, .35 + k * .06)                     # terlik sesleri
    ekle(efe, seramik_tik(2800, .6, 40)[:int(.25 * SR)], T("L23.k1", .25), -31, .45)    # uzaktan fincan şıngırtısı
    ekle(efe, su_dokme(.9, 6), T("L23.k4", .0), -33, .55)

    # ================= SABAH =================
    ekle(efe, cekmece(.9, 5) * .5, T("L24.k3", .15), -28, -.3)                          # çekmece karıştırılır
    ekle(efe, anahtar_cinglama(.55, 9, .6), T("L24.k4", .1), -25, -.2)                  # anahtar aranır
    ekle(efe, anahtar_cinglama(.35, 12, .35), T("L24.p2", .0), -27, 0)                  # boş çengeller
    ekle(efe, filt(anahtar_cinglama(.5, 14, .5), "low", 2300, 2), T("L27.k1", .0), -28, .3)    # cebin içinde anahtar
    for k, tt in enumerate(np.linspace(KARGA - 1.0, KARGA - .08, 7)): ekle(efe, kanat(.35, 20 + k, .5 + .5 * k / 7), tt, -30 + k, .55)       # karga yaklaşırken kanat çırpar
    ekle(efe, norm(imp(int(.15 * SR), 1300, 12, .03), .5), KARGA + .0, -23, .4)    # ayakları denize iner
    ekle(efe, kanat(.4, 31, .7), KARGA + .05, -27, .5)                                   # kanatlar toplanır
    ekle(efe, karga_kra(.5, 1), KARGA + .5, -22, .5)
    for k, tt in enumerate((KARGA + 1.2, KARGA + 1.39, KARGA + 1.59, KARGA + 1.79)): ekle(efe, cam_tak(1.0, k), tt, -22, .5)    # gaga camda
    kat(muz, drone(12, 43, 1.0), T("L29", .3), T("L31.end", .3), -31, 0, 2.0, .8)
    ekle(efe, karga_kra(.55, 2), T("L31.end", .1), -23, .45)
    ekle(efe, fincan_kaldir(3), T("L32.k7", -.1), -21, -.1)
    kat(muz, drone(16, 44, 1.0), T("L32.k7", .3), T("L34.end", .4), -29, 0, 2.5, .6)
    ekle(efe, ters_yukselis(.9), T("L33.k6", -.9), -27, 0); ekle(efe, boom(2.0) * .55, T("L33.k6", -.05), -22, 0)                  # "telve"
    ekle(efe, anahtar_cinglama(.5, 21, .8), T("L34.k3", .05), -28, .2)
    ekle(efe, kanat(.5, 22, .8), T("L34.k5", -.02), -28, -.1)
    ekle(efe, kurek_kazi(1.0, 23), T("L34.k8", -.05), -22, .15)                         # "kürek"
    ekle(efe, ters_yukselis(.8), T("L34.k10", -.45), -26, 0); ekle(efe, boom(2.4), T("L34.k11", -.02), -19, 0)                      # "kız"
    ekle(efe, kalp(7, 1.0), T("L34.k6", .0), -28, 0)
    ekle(efe, seramik_tik(2800, .5, 61)[:int(.25 * SR)], T("L35.k4", .0), -27, .2)
    kat(muz, drone(8, 41, 1.0), T("L35", -.2), HS + .5, -27, 0, 1.0, 1.0)
    ekle(efe, boom(2.6) * .85, T("L35.end", .1), -20, 0)
    ekle(efe, ters_yukselis(1.2), HS - 1.2, -27, 0)
    ekle(efe, kumas_hisirtisi(.4, 9) * 1.2, HS - .1, -26, 0)                            # kâğıdın çevrilmesi

    # ================= FİNAL: mum boya + müzik kutusu (u = (t-HS)/FS) =================
    strokes = [(.25, 1.15, 1), (.5, 1.8, 2), (1.1, 1.8, 3), (1.6, 2.1, 4), (1.8, 2.2, 5), (1.7, 2.5, 6), (2.4, 3.2, 7), (3.1, 3.9, 8), (4.0, 5.1, 9), (4.3, 5.2, 10), (5.1, 5.7, 11)]
    for a, b, tohum in strokes: ekle(efe, kalem_ses((b - a) * FS, tohum, 1.0), HS + a * FS, -27, 0)
    for k in range(7): ekle(efe, kalem_ses(.18 * FS, 40 + k, .7), HS + (5.0 + k * .2) * FS, -30, 0)                 # el yazısı
    mel = [(.9, 523.25), (1.6, 659.25), (2.3, 783.99), (3.1, 659.25), (3.8, 587.33), (4.5, 493.88), (5.35, 440.0), (6.4, 415.3)]   # son nota yarım ton bozuk
    for k, (u, f) in enumerate(mel): ekle(muz, muzik_kutusu(f, 3.0 if k == len(mel) - 1 else 2.2, k + 20), HS + u * FS, -15 if k < len(mel) - 1 else -12, .1)
    kat(muz, drone(6, 41, 1.0), HS + 4.0 * FS, SURE, -29, 0, 2.0, 1.0)
    return ort, efe, muz


def ana():
    os.makedirs(os.path.join(KOK, "ses", "katman"), exist_ok=True)
    rep = json.load(open(os.path.join(KOK, "veri", "replikler.json"), encoding="utf-8"))
    liste = rep["replikler"] if isinstance(rep, dict) else rep
    once = {r["id"]: r.get("once", 0) for r in liste}
    dia, dzarf = diyalog(once); ort, efe, muz = ortam_ve_efekt()
    duck = 1 - .5 * np.clip(dzarf / (np.percentile(dzarf[dzarf > 1e-3], 90) + 1e-9), 0, 1); duck = filt(duck, "low", 4, 1)
    miks = dia * 1.0 + ort * duck + muz * (duck * .9 + .1 * (1 - duck)) + efe * (1 - .25 * (1 - duck) / .5)
    import pyloudnorm as pyln
    m = pyln.Meter(SR); y = miks.T
    l0 = m.integrated_loudness(y); y = y * db(-14.0 - l0)
    y = np.tanh(y * 1.05) / 1.05                                         # tepe koruması
    pk = np.max(np.abs(y)); y = y * min(1.0, db(-1.0) / pk)
    y[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))[:, None]; y[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR))[:, None]   # açılışta ses ilk milisaniyede var
    yol = os.path.join(KOK, "ses", "bolum_01_ses.wav"); sf.write(yol, y, SR, subtype="PCM_24")
    for ad, k in [("diyalog", dia), ("ortam", ort), ("efekt", efe), ("muzik", muz)]: sf.write(os.path.join(KOK, "ses", "katman", ad + ".wav"), k.T, SR, subtype="PCM_16")
    l1 = m.integrated_loudness(y)
    print(f"süre {len(y) / SR:.3f} sn · {l1:.1f} LUFS · tepe {20 * np.log10(np.max(np.abs(y))):.1f} dBFS → {yol}")


if __name__ == "__main__":
    ana()
