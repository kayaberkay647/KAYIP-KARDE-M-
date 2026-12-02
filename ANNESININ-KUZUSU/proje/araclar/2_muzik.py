# -*- coding: utf-8 -*-
"""
ANNESİNİN KUZUSU — Adım 2: Özgün komedi müziği (sahnelere göre, kodla sentezlenir).

Çalgılar: ukulele (Karplus-Strong), pizzicato bas, glockenspiel, klarnet benzeri melodi, shaker,
hayal anları için arp + "aah" koro, espri vuruşları için hüzünlü trombon ("vuuu-vuu"), telefon sonrası neşeli fanfar.
Ton: Sol majör, 112 BPM. Çıktı: ses/muzik/muzik.wav (48 kHz stereo)
"""
import os
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; SURE = 81.0; N = int(SURE * SR) + SR * 3
BPM = 112.0; V = 60 / BPM; OLCU = 4 * V
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
def mf(m): return 440.0 * 2 ** ((m - 69) / 12)
def koy(y, t, pan=0.0, kaz=1.0):
    i = int(t * SR); j = min(N, i + len(y)); y = y[: j - i] * kaz
    p = (pan + 1) * np.pi / 4; L[i:j] += y * np.cos(p); R[i:j] += y * np.sin(p)

# ---------- çalgılar ----------
def ks(f, sure, parlak=0.5, sonum=0.996):  # Karplus-Strong telli
    n = int(sure * SR); P = max(2, int(round(SR / f)))
    x = np.zeros(n); g = rng.standard_normal(P); b, a = signal.butter(1, min(0.95, 0.15 + parlak * 0.7), 'low'); g = signal.lfilter(b, a, g); x[:P] = g / (np.max(np.abs(g)) + 1e-9)
    a = np.zeros(P + 2); a[0] = 1; a[P] = -0.5 * sonum; a[P + 1] = -0.5 * sonum
    y = signal.lfilter([1], a, x)
    y *= np.minimum(1, np.linspace(6, 0, n))  # sonda sus
    return y
def ukulele(m, hiz=0.5, sure=1.2): return ks(mf(m), sure, 0.55, 0.993) * 0.32 * hiz
def pizz(m, hiz=0.5, sure=0.7): return ks(mf(m), sure, 0.25, 0.985) * 0.55 * hiz
def glock(m, hiz=0.5, sure=1.4):
    f = mf(m); t = np.arange(int(sure * SR)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    y[:96] *= np.linspace(0, 1, 96); return y * 0.16 * hiz
def klarnet(m, sure, hiz=0.5, kay=0.0):
    f = mf(m); n = int((sure + 0.15) * SR); t = np.arange(n) / SR
    fv = f * (1 + 0.006 * np.sin(2 * np.pi * 5.3 * t) * np.clip(t / 0.3, 0, 1)) * (2 ** (kay * np.clip(t / max(sure, 0.01), 0, 1) / 12))
    ph = 2 * np.pi * np.cumsum(fv) / SR
    y = sum(np.sin(k * ph) / k for k in (1, 3, 5, 7, 9)) + 0.15 * np.sin(2 * ph)
    env = np.clip(t / 0.04, 0, 1) * np.clip((sure + 0.15 - t) / 0.12, 0, 1)
    b, a = signal.butter(2, 3200 / (SR / 2), 'low'); y = signal.lfilter(b, a, y)
    return y * env * 0.11 * hiz
def koro(m, sure, hiz=0.4):  # "aah"
    f = mf(m); n = int((sure + 1.0) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for d in (-0.1, 0.0, 0.08):
        ph = 2 * np.pi * np.cumsum(f * 2 ** (d / 12) * (1 + 0.005 * np.sin(2 * np.pi * 5 * t + d * 9))) / SR
        y += sum(np.sin(k * ph) / k for k in range(1, 12))
    y = signal.lfilter(*signal.butter(2, [600 / (SR / 2), 1300 / (SR / 2)], 'band'), y) * 1.6 + signal.lfilter(*signal.butter(2, [2400 / (SR / 2), 3000 / (SR / 2)], 'band'), y) * 0.5
    env = np.clip(t / 0.5, 0, 1) * np.clip((sure + 1.0 - t) / 0.9, 0, 1)
    return y * env * 0.05 * hiz
def trombon(m0, sure, hiz=0.6, egri=-1.0):  # wah wah
    n = int(sure * SR); t = np.arange(n) / SR
    f = mf(m0) * 2 ** (egri * (t / sure) ** 1.6 / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph) / k for k in range(1, 14))
    w = 0.5 + 0.5 * np.sin(2 * np.pi * 3.2 * t - 1.5)
    lo = signal.lfilter(*signal.butter(2, 550 / (SR / 2), 'low'), y); hi = signal.lfilter(*signal.butter(2, 2200 / (SR / 2), 'low'), y)
    out = lo * (1 - w) + hi * w
    env = np.clip(t / 0.03, 0, 1) * np.clip((sure - t) / 0.15, 0, 1)
    return out * env * 0.12 * hiz
def shaker(hiz=0.3):
    n = int(0.09 * SR); x = rng.standard_normal(n); b, a = signal.butter(2, 5500 / (SR / 2), 'high'); x = signal.lfilter(b, a, x)
    return x * np.exp(-np.arange(n) / SR * 45) * 0.06 * hiz

# ---------- armoni ----------
UKU = {'G': [67, 62, 67, 71], 'Em': [67, 64, 67, 71], 'C': [67, 60, 64, 72], 'D': [69, 62, 66, 69], 'Am': [69, 60, 64, 69], 'Bm': [66, 62, 66, 71], 'A7': [67, 61, 64, 69], 'Cmaj7': [67, 60, 64, 71]}
BAS = {'G': 43, 'Em': 40, 'C': 48, 'D': 50, 'Am': 45, 'Bm': 47, 'A7': 45, 'Cmaj7': 48}
def strum(t, ak, hiz=0.5, yukari=False, sure=0.9):
    tel = UKU[ak][::-1] if yukari else UKU[ak]
    for i, m in enumerate(tel): koy(ukulele(m, hiz * (0.75 if yukari else 1), sure), t + i * 0.012, -0.15 + i * 0.1)
def groove(t0, t1, akorlar, hiz=0.5, ritim='tam', melodi=None):
    t, k = t0, 0
    while t < t1 - 0.05:
        ak = akorlar[k % len(akorlar)]
        if ritim == 'tam':
            for b, yuk in ((0, 0), (1, 0), (1.5, 1), (2.5, 1), (3, 0), (3.5, 1)):
                if t + b * V < t1: strum(t + b * V, ak, hiz, yuk)
            for b in range(8):
                if t + b * V / 2 < t1: koy(shaker(0.5 if b % 2 else 0.3), t + b * V / 2, 0.35)
        elif ritim == 'parmak':
            for b, i in ((0, 1), (0.5, 3), (1, 2), (1.5, 3), (2, 1), (2.5, 3), (3, 2), (3.5, 0)):
                if t + b * V < t1: koy(ukulele(UKU[ak][i], hiz * 0.8, 1.0), t + b * V, -0.1 + i * 0.07)
        elif ritim == 'hizli':
            for b in range(8):
                if t + b * V / 2 < t1: strum(t + b * V / 2, ak, hiz * (1 if b % 2 == 0 else 0.7), b % 2 == 1, 0.5)
            for b in range(8):
                if t + b * V / 2 < t1: koy(shaker(0.6), t + b * V / 2, 0.35)
        for b in (0, 2):
            if t + b * V < t1: koy(pizz(BAS[ak] + (12 if ritim == 'parmak' else 0), hiz * 1.1), t + b * V, -0.25)
        t += OLCU; k += 1

MOTIF = [(71, 0, 0.5), (74, 0.5, 0.5), (71, 1, 0.5), (67, 1.5, 1.0), (76, 3, 0.4), (74, 3.5, 0.4), (71, 4, 1.4), (72, 6, 0.5), (76, 6.5, 0.5), (79, 7, 0.9)]
def motif(t0, hiz=0.5, oktav=0, kadar=99, calgi='klarnet'):
    for i, (m, b, d) in enumerate(MOTIF):
        if i >= kadar: break
        if calgi == 'klarnet': koy(klarnet(m + 12 * oktav, d * V * 0.95, hiz), t0 + b * V, 0.15)
        else: koy(glock(m + 12 * oktav, hiz), t0 + b * V, 0.2)
def hayal(t0, t1):  # arp kaydırması + koro + parıltı
    for i, m in enumerate([55, 59, 62, 67, 71, 74, 79, 83, 86]): koy(ks(mf(m), 1.6, 0.7, 0.997) * 0.25, t0 + i * 0.045, -0.4 + i * 0.1)
    for m in (60, 64, 67, 71): koy(koro(m, t1 - t0 - 0.6, 0.5), t0 + 0.1, 0.0)
    for i in range(int((t1 - t0) / 0.45)): koy(glock([84, 88, 91, 86, 83][i % 5], 0.25), t0 + 0.3 + i * 0.45, 0.4)
    for i, m in enumerate([86, 83, 79, 74, 71, 67]): koy(ks(mf(m), 1.2, 0.7, 0.996) * 0.18, t1 - 0.35 + i * 0.04, 0.4 - i * 0.1)
def womp(t0, kisa=False):  # hüzünlü trombon
    notlar = [(58, 0.32), (57, 0.32), (56, 0.36), (55, 0.9)] if not kisa else [(53, 0.34), (52, 0.8)]
    t = t0
    for i, (m, d) in enumerate(notlar): koy(trombon(m, d, 0.8, -1.0 if i == len(notlar) - 1 else -0.2), t, 0.1); t += d * (0.92 if i < len(notlar) - 1 else 1)
def ding(t0, m1=84, m2=91): koy(glock(m1, 0.6), t0, 0.3); koy(glock(m2, 0.6), t0 + 0.16, 0.3)

# ---------- düzenleme (zaman çizelgesine göre) ----------
groove(0.0, 6.9, ['G', 'Em', 'C', 'D'], 0.42); motif(0.15, 0.5, 0, 6)
hayal(6.9, 10.6)
groove(10.6, 11.6, ['G'], 0.38)
groove(11.6, 16.6, ['C', 'G', 'Am', 'D'], 0.4); motif(11.65, 0.45, 0, 4, 'glock')
hayal(16.6, 19.7)
groove(19.7, 26.6, ['G', 'Em', 'C', 'D'], 0.38); ding(25.5)
groove(26.6, 31.9, ['C', 'D', 'G', 'Em'], 0.42); womp(31.95)
groove(32.8, 41.4, ['G', 'Em', 'C', 'D'], 0.36); motif(32.85, 0.4, 0, 4, 'glock'); womp(41.15, kisa=True)
groove(41.8, 47.4, ['Cmaj7', 'Bm', 'Am', 'D'], 0.36, 'parmak')
groove(48.8, 56.6, ['G', 'Em', 'C', 'D'], 0.38); womp(56.65)
groove(57.6, 62.4, ['Em', 'C', 'Am', 'Bm'], 0.32, 'parmak')
for m, d, b in [(71, 1.2, 0), (69, 0.8, 1.6), (67, 1.4, 2.6)]: koy(klarnet(m - 12, d, 0.35), 58.0 + b, 0.1)
groove(63.75, 69.85, ['G', 'C', 'D', 'G'], 0.5, 'hizli'); motif(63.8, 0.55, 0, 99)
koy(trombon(62, 0.5, 0.6, 7), 69.9, 0.2)                                     # göz devirme: "boyiiing"
groove(70.4, 72.4, ['G'], 0.36)
groove(72.4, 79.0, ['G', 'Em', 'C', 'D'], 0.3, 'parmak'); motif(73.0, 0.32, 1, 99, 'glock')
strum(79.0, 'G', 0.45, False, 2.5); koy(glock(79, 0.5), 79.0, 0.3); koy(glock(86, 0.4), 79.15, 0.3)

# ---------- yankı + çıktı ----------
def ir(sure, sonum, tohum):
    r = np.random.default_rng(tohum); n = int(sure * SR); t = np.arange(n) / SR
    x = r.standard_normal(n) * np.exp(-t * 6.9 / sonum); x = signal.lfilter(*signal.butter(1, 6000 / (SR / 2), 'low'), x)
    x[: int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR)); return x / np.sqrt(np.sum(x ** 2))
wL = signal.fftconvolve(L, ir(1.8, 1.3, 1))[:N]; wR = signal.fftconvolve(R, ir(1.8, 1.3, 2))[:N]
outL = L * 0.85 + wL * 0.2; outR = R * 0.85 + wR * 0.2
b, a = signal.butter(1, 40 / (SR / 2), 'high'); outL = signal.lfilter(b, a, outL); outR = signal.lfilter(b, a, outR)
y = np.stack([outL, outR], 1)[: int(SURE * SR)]; y /= max(1e-9, np.max(np.abs(y))) / 0.8
os.makedirs(os.path.join(KOK, "ses", "muzik"), exist_ok=True)
sf.write(os.path.join(KOK, "ses", "muzik", "muzik.wav"), y.astype(np.float32), SR, subtype="PCM_24")
print("muzik.wav yazıldı", SURE, "sn")
