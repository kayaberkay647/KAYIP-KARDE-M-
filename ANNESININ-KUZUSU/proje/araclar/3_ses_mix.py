# -*- coding: utf-8 -*-
"""
ANNESİNİN KUZUSU — Adım 3: Ses miksi.
Diyalog (1_diyalog_isle.py) + müzik (2_muzik.py) + ElevenLabs efektleri (0b_efekt_uret.py) + sentez efektler/ortam.
Müzik konuşma sırasında kısılır (sidechain). Son miks -14 LUFS, tepe -1 dBFS.
Çıktı: ses/annesinin_kuzusu_ses.wav (+ .flac)
Kullanım: python3 3_ses_mix.py
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; SURE = 81.0; N = int(SURE * SR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)            # efekt + ortam
DL = np.zeros(N); DR = np.zeros(N)          # diyalog

def oku(yol):
    if yol.endswith(".wav"):
        x, sr = sf.read(yol, always_2d=True)
        if sr == SR: return x.mean(1)
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)
def filtre(x, tip, f, sira=2):
    b, a = signal.butter(sira, np.array(f) / (SR / 2), tip); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def koy(x, t, kaz=0.0, pan=0.0, hedef="efekt", gir=0.0, cik=0.0):
    i = int(t * SR); x = x * db(kaz)
    if gir > 0: g = int(gir * SR); x[:g] *= np.linspace(0, 1, min(g, len(x)))[:len(x[:g])]
    if cik > 0: c = int(cik * SR); x[-c:] *= np.linspace(1, 0, min(c, len(x)))[-len(x[-c:]):]
    j = min(N, i + len(x)); x = x[: j - i]
    if j <= i: return
    p = (pan + 1) * np.pi / 4
    A, B = (L, R) if hedef == "efekt" else (DL, DR)
    A[i:j] += x * np.cos(p); B[i:j] += x * np.sin(p)
def dongu(x, sure):
    n = int(sure * SR); out = np.zeros(n); xf = int(0.5 * SR); pos = 0
    while pos < n:
        seg = x.copy(); m = min(len(seg), n - pos)
        if pos > 0: seg[:xf] *= np.linspace(0, 1, xf); out[pos - xf:pos] *= 1
        out[pos:pos + m] += seg[:m]; pos += len(seg) - xf
    return out
def gurultu(sure, renk="pembe"):
    n = int(sure * SR); w = rng.standard_normal(n)
    if renk == "pembe": b, a = [0.049922, -0.095993, 0.050613, -0.004408], [1, -2.494956, 2.017265, -0.522189]; w = signal.lfilter(b, a, w)
    if renk == "kahve": w = np.cumsum(w); w -= np.convolve(w, np.ones(4800) / 4800, "same")
    return w / (np.std(w) + 1e-9)

# ---------------- sentez efektler ----------------
def ciceker(sure):  # cırcır böceği
    n = int(sure * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f0, hz, ph in ((4300, 2.1, 0), (4700, 1.7, 1.3), (3900, 2.6, 2.1)):
        zarf = (np.sin(2 * np.pi * hz * t + ph) > 0.55).astype(float) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * t))
        zarf = np.convolve(zarf, np.ones(240) / 240, "same")
        y += np.sin(2 * np.pi * f0 * t) * zarf
    return y * 0.06
def oda_tonu(sure, f=(60, 700)): return filtre(gurultu(sure, "pembe"), "band", list(f)) * 0.01
def bip(f=1000, sure=0.09, kaz=0.12):
    t = np.arange(int(sure * SR)) / SR; y = np.sin(2 * np.pi * f * t) * kaz
    k = int(0.006 * SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); return y
def tink(f=2600, sure=0.6, kaz=0.25):  # metal kaşık/kase
    t = np.arange(int(sure * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in ((1, 1, 9), (2.76, 0.6, 14), (5.4, 0.35, 22), (8.9, 0.2, 30)))
    return y * kaz
def zil(sure=1.6):  # eski elektrikli okul zili
    t = np.arange(int(sure * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2350, 1), (3100, 0.6), (4700, 0.3)))
    y *= (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 24 * t))) * np.clip(t / 0.02, 0, 1) * np.clip((sure - t) / 0.08, 0, 1)
    return filtre(y, "low", 6000) * 0.08
def adim(kaz=0.18, parlak=900):
    n = int(0.16 * SR); t = np.arange(n) / SR
    y = filtre(rng.standard_normal(n), "low", parlak) * np.exp(-t * 40) + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 30) * 0.6
    return y * kaz
def kapi_kapan():
    n = int(0.9 * SR); t = np.arange(n) / SR
    gum = np.sin(2 * np.pi * (70 * np.exp(-t * 3) + 45) * t) * np.exp(-t * 9) * 0.9 + filtre(rng.standard_normal(n), "low", 500) * np.exp(-t * 18) * 0.5
    klik = np.zeros(n); k = int(0.05 * SR); klik[k:k + 900] = filtre(rng.standard_normal(900), "high", 2500) * np.exp(-np.arange(900) / 120) * 0.6
    return (gum + klik) * 0.55
def hisirti(sure=0.8, kaz=0.12):  # battaniye
    n = int(sure * SR); t = np.arange(n) / SR
    return filtre(rng.standard_normal(n), "band", [700, 4500]) * np.sin(np.pi * t / sure) ** 2 * kaz
def kap_sesi():
    y = np.zeros(int(1.2 * SR))
    for i, (tt, f) in enumerate(((0.0, 1800), (0.18, 1400), (0.42, 2100))):
        n = int(0.25 * SR); x = filtre(rng.standard_normal(n), "band", [f * 0.6, f * 1.4]) * np.exp(-np.arange(n) / SR * 30) * 0.35
        j = int(tt * SR); y[j:j + n] += x
    return y
def ruzgar(sure, kaz=0.03): return filtre(gurultu(sure, "kahve"), "low", 500) * kaz * (0.7 + 0.3 * np.sin(np.arange(int(sure * SR)) / SR * 0.6))

EF = os.path.join(KOK, "ses", "efekt")
def efekt(ad): return oku(os.path.join(EF, ad + ".mp3"))

# ---------------- komedi efektleri ----------------
def kuslar(sure, yog=0.6):
    n = int(sure * SR); y = np.zeros(n); r = np.random.default_rng(3); t = 0.3
    while t < sure - 0.5:
        for k in range(r.integers(2, 5)):
            d = 0.07 + r.random() * 0.06; m = int(d * SR); tt = np.arange(m) / SR; f0 = 2600 + r.random() * 2200
            ch = np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(np.pi * tt / d) * (1 if r.random() < 0.5 else -1)) / SR) * np.sin(np.pi * tt / d) ** 2
            i = int((t + k * 0.11) * SR); y[i:i + m] += ch[: max(0, min(m, n - i))] * (0.5 + r.random() * 0.5)
        t += 0.8 + r.random() * 2.2 / yog
    return filtre(y, "high", 1500) * 0.035
def pop(kaz=0.3):  # hayal balonu
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (300 + 900 * t / 0.12) * t) * np.exp(-t * 40) * kaz
def vinlama(sure=0.45, kaz=0.25):  # fırlatma
    n = int(sure * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    out = np.zeros(n)
    for i in range(0, n, 960):
        f = 400 + 2600 * np.sin(np.pi * min(1, i / n)); seg = filtre(x[i:i + 960], "band", [f * 0.7, f * 1.3]); out[i:i + 960] = seg
    return out * np.sin(np.pi * t / sure) ** 2 * kaz
def tok(kaz=0.5, f=90):  # yumuşak düşüş (koltuk)
    n = int(0.35 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 18) + filtre(rng.standard_normal(n), "low", 700) * np.exp(-t * 30) * 0.6) * kaz
def sprey(kaz=0.12):
    n = int(0.35 * SR); t = np.arange(n) / SR
    return filtre(rng.standard_normal(n), "high", 3500) * np.clip(t / 0.02, 0, 1) * np.exp(-t * 6) * kaz
def gicirti(kaz=0.05):  # cam silme
    n = int(0.25 * SR); t = np.arange(n) / SR; f = 1700 + 500 * np.sin(2 * np.pi * 6 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.25) ** 2 * kaz
def vizilti(sure=1.1, kaz=0.25):  # telefon titreşimi (ahşap üstünde)
    n = int(sure * SR); t = np.arange(n) / SR
    zarf = ((t % 0.55) < 0.38).astype(float); zarf = np.convolve(zarf, np.ones(240) / 240, "same")
    y = (np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 + np.sin(2 * np.pi * 300 * t) * 0.3) * zarf
    return filtre(y, "band", [100, 1800]) * kaz
def zil_melodi(sure=1.2, kaz=0.12):
    y = np.zeros(int(sure * SR))
    for i, m in enumerate([76, 79, 84, 79, 76, 79, 84, 88]):
        f = 440 * 2 ** ((m - 69) / 12); n = int(0.16 * SR); t = np.arange(n) / SR
        nt = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 14)
        j = int(i * 0.14 * SR); y[j:j + n] += nt[: max(0, len(y) - j)]
    return y * kaz
def su(sure, kaz=0.05): return filtre(gurultu(sure, "pembe"), "band", [700, 6000]) * kaz * (1 + 0.15 * np.sin(np.arange(int(sure * SR)) / SR * 23))
def yay(kaz=0.06):  # yatak yayı
    n = int(0.3 * SR); t = np.arange(n) / SR; f = 420 * (1 + 0.3 * np.sin(2 * np.pi * 9 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * kaz
def yudum(kaz=0.06):
    n = int(0.35 * SR); t = np.arange(n) / SR
    return filtre(rng.standard_normal(n), "band", [900, 3500]) * (np.sin(np.pi * t / 0.35) ** 3) * kaz

# ---------------- yerleşim ----------------
# 1 · yatak odası, sabah
koy(kuslar(11.9) + oda_tonu(11.9), 0.0, 0, 0.3, gir=0.3, cik=0.5)
for i in range(4): koy(adim(0.12, 1000), 0.15 + i * 0.27, 0, -0.5 + i * 0.12)
koy(tink(3400, 0.4, 0.08), 1.0, 0, -0.3)
for tt in (0.6, 1.6, 2.6, 7.0, 8.0, 9.0, 10.0, 11.0): koy(hisirti(0.35, 0.05), tt, 0, 0.3)
koy(pop(0.25), 6.9, 0, 0.3); koy(pop(0.18), 10.35, 0, 0.3)
# 2 · kahvaltı
koy(kuslar(15.4, 0.5) + oda_tonu(15.4, (70, 900)), 11.4, 0, 0.2, gir=0.4, cik=0.5)
koy(tink(3000, 0.4, 0.1), 12.35, 0, -0.3); koy(tink(3000, 0.35, 0.08), 12.6, 0, -0.3)
koy(pop(0.25), 16.6, 0, 0.3); koy(pop(0.18), 19.25, 0, 0.3)
koy(tok(0.25, 110), 19.62, 0, -0.3)
for tt in (20.5, 22.3, 24.6): koy(tink(2700, 0.3, 0.06), tt, 0, 0.2)
koy(yudum(), 25.6, 0, 0.3)
# 3 · mont
koy(kuslar(6.6, 0.4) + oda_tonu(6.6, (80, 1200)), 26.4, 0, 0.4, gir=0.3, cik=0.4)
for i in range(3): koy(adim(0.13, 1000), 26.5 + i * 0.25, 0, 0.6 - i * 0.1)
koy(vinlama(), 27.0, 0, 0.3); koy(tok(0.4), 27.45, 0, 0.2); koy(hisirti(0.5, 0.08), 31.2, 0, 0.3)
# 4 · su
koy(kuslar(9.4, 0.5) + oda_tonu(9.4, (80, 1200)), 32.6, 0, 0.4, gir=0.3, cik=0.4)
for tt in (32.95, 33.9, 38.5, 40.6): koy(sprey(), tt, 0, 0.6)
for i in range(16): tt = 33.1 + i * 0.6 if i < 4 else 38.5 + (i - 4) * 0.28
for tt in [33.15 + i * 0.6 for i in range(3)] + [38.55 + i * 0.6 for i in range(5)]: koy(gicirti(), tt, 0, 0.6)
koy(tok(0.2, 130), 38.8, 0, -0.2); koy(tink(3200, 0.4, 0.1), 39.7, 0, -0.2)
# 5 · akşam yemeği
koy(oda_tonu(7.2, (70, 900)) * 1.1, 41.6, 0, 0, gir=0.4, cik=0.3)
for tt in (42.5, 43.6, 44.6): koy(tink(2900, 0.35, 0.09), tt, 0, -0.2)
koy(tok(0.08, 220), 45.1, 0, -0.1)
koy(ciceker(1.5) * 3.0, 47.35, 0, 0, gir=0.15, cik=0.3)                                   # sessizlik... cırcır
# 6 · lavabo
koy(su(8.9) + oda_tonu(8.9, (70, 900)), 48.7, 0, 0.35, gir=0.3, cik=0.5)
for tt in (49.0, 50.3, 51.6, 52.9, 54.4, 55.8): koy(tink(2300 + (tt % 1) * 600, 0.35, 0.07), tt, 0, 0.4)
for tt in [49.2 + i * 0.32 for i in range(25)]: koy(hisirti(0.12, 0.025), tt, 0, 0.4)
# 7 · gece
koy(oda_tonu(14.6) + ciceker(14.6) * 0.3, 57.5, 0, 0, gir=0.4, cik=0.6)
koy(yay(0.05), 57.9, 0, 0.1)
koy(vizilti(1.15), 62.5, 0, -0.35); koy(zil_melodi(1.15), 62.5, 0, -0.35)
koy(hisirti(0.25, 0.08), 63.55, 0, -0.2)
for tt in [65.1 + i * 0.52 for i in range(8)]: koy(yay(0.045), tt, 0, 0.1)
koy(pop(0.2), 64.95, 0, -0.4)
# 8 · kapanış
koy(kuslar(8.5, 0.25) * 0.5, 72.2, 0, 0.3, gir=1.0, cik=1.5)

# ---------------- diyalog ----------------
PAN = {"KEREM": -0.08, "ASLI": 0.1, "ANNE": -0.3}
for r in json.load(open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), encoding="utf-8")):
    x = oku(os.path.join(KOK, "ses", "diyalog", "islenmis", r["dosya"]))
    kaz = {"anlatici": 0.5, "telefon": -1.0, "mirilti": -0.5}.get(r["ortam"], 0.0)
    koy(x, r["t"], kaz, 0.0 if r["ortam"] in ("anlatici",) else PAN.get(r["kim"], 0), hedef="diyalog")

# ---------------- müzik + kısma ----------------
mz, _ = sf.read(os.path.join(KOK, "ses", "muzik", "muzik.wav"), always_2d=True)
mz = np.pad(mz, ((0, max(0, N - len(mz))), (0, 0)))[:N]
d = np.abs(DL) + np.abs(DR)
hop = 480; env = np.array([d[i:i + hop].max() for i in range(0, N, hop)])
aktif = (env > 0.02).astype(float)
k = int(0.35 * SR / hop); aktif = np.convolve(aktif, np.ones(2 * k + 1), "same") > 0
kis = np.where(aktif, db(-7.5), 1.0)
yum = np.exp(-1 / (0.25 * SR / hop)); g = np.zeros_like(kis); g[0] = 1
for i in range(1, len(kis)): g[i] = kis[i] + (g[i - 1] - kis[i]) * yum
kisma = np.repeat(g, hop)[:N]
MUZ = db(-4.0)
outL = DL * db(1.5) + L + mz[:, 0] * kisma * MUZ
outR = DR * db(1.5) + R + mz[:, 1] * kisma * MUZ
# genel bitiş kararması (görüntüyle birlikte)
son_i = int((SURE - 1.4) * SR); outL[son_i:] *= np.linspace(1, 0, N - son_i) ** 1.5; outR[son_i:] *= np.linspace(1, 0, N - son_i) ** 1.5
y = np.stack([outL, outR], 1)
# ses yüksekliği: -14 LUFS, tepe -1 dBFS
olc = pyln.Meter(SR); lu0 = olc.integrated_loudness(y)
sinir = db(-1.2); esik = sinir * 0.75
def sinirla(x):  # yumuşak dizli sınırlayıcı: eşiğin altı dokunulmaz
    a = np.abs(x); u = a > esik
    out = x.copy(); out[u] = np.sign(x[u]) * (esik + (sinir - esik) * np.tanh((a[u] - esik) / (sinir - esik)))
    return out
z = y
for _ in range(4):
    lu = olc.integrated_loudness(z); y = y * db(-14.0 - lu); z = sinirla(y)
y = z
print(f"Ses yüksekliği: {lu0:.1f} LUFS → {olc.integrated_loudness(y):.1f} LUFS, tepe {20*np.log10(np.max(np.abs(y))):.1f} dBFS")
sf.write(os.path.join(KOK, "ses", "annesinin_kuzusu_ses.wav"), y.astype(np.float32), SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(KOK, "ses", "annesinin_kuzusu_ses.wav"), "-compression_level", "8", os.path.join(KOK, "ses", "annesinin_kuzusu_ses.flac")], check=True)
print("Tamam: ses/annesinin_kuzusu_ses.wav + .flac")
