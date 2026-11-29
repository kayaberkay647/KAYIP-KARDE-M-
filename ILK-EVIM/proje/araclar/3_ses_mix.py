# -*- coding: utf-8 -*-
"""
İLK EVİM — Adım 3: Ses miksi.
Diyalog (1_diyalog_isle.py) + müzik (2_muzik.py) + ElevenLabs efektleri (0b_efekt_uret.py) + sentez efektler/ortam.
Müzik konuşma sırasında kısılır (sidechain). Son miks -14 LUFS, tepe -1 dBFS.
Çıktı: ses/ilk_evim_ses.wav (+ .flac)
Kullanım: python3 3_ses_mix.py
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; SURE = 146.0; N = int(SURE * SR)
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

# ---------------- ortamlar ----------------
koy(ruzgar(5.6) + ciceker(5.6), 0.0, 0, 0, gir=1.0, cik=1.0)                           # 0 · dış cephe
koy(oda_tonu(17.8) + ciceker(17.8) * 0.35, 5.0, 0, 0, gir=0.8, cik=0.8)                # 1 · yatak odası
koy(dongu(efekt("horlama"), 12.6), 5.3, -6, 0.35, gir=1.2, cik=0.4)                     # horlama (uyanana kadar)
koy(hisirti(0.9, 0.18), 18.1, 0, 0.3); koy(hisirti(0.7, 0.12), 21.0, 0, 0.5)            # Murat doğrulur, kalkar
for i in range(4): koy(adim(0.16), 21.25 + i * 0.28, 0, 0.6 + i * 0.1)
koy(oda_tonu(15.6, (90, 1400)) * 1.2, 22.6, 0, 0, gir=0.8, cik=1.0)                     # 2 · hastane
t = 22.9
while t < 28.3: koy(bip(1000), t, 0, 0.4); t += 1 / 2.4                                  # hızlı nabız
t = 29.4
while t < 38.0: koy(bip(1000, kaz=0.06), t, 0, 0.4); t += 1 / 1.3                        # sakin nabız
koy(efekt("bebek_ilk_aglama"), 28.9, -2, 0.0, cik=1.2)                                   # ilk ağlama
koy(oda_tonu(11.2) + ciceker(11.2) * 0.25, 38.0, 0, 0, gir=1.0, cik=0.8)                 # 3 · bebek odası
for i in range(4): koy(adim(0.12, 700), 45.65 + i * 0.27, 0, 0.6 - i * 0.12)
koy(hisirti(1.0, 0.16), 46.9, 0, 0.1)
koy(oda_tonu(14.2, (70, 900)) * 1.1, 49.0, 0, 0, gir=0.8, cik=0.8)                       # 4 · mutfak
koy(tink(2900, 0.5, 0.12), 50.15, 0, -0.1)
koy(tink(2500, 0.8, 0.32), 57.45, 0, -0.2); koy(tink(3300, 0.5, 0.15), 57.62, 0, -0.2)  # kaşık düşer
koy(efekt("bebek_kikirdama"), 61.2, -4, -0.3, cik=0.6)
okul = efekt("okul_bahcesi")                                                             # 5 · okul
koy(okul[: int(5.6 * SR)], 63.0, -3, 0, gir=0.8, cik=0.5)
koy(okul[int(4.0 * SR):int(9.0 * SR)], 68.1, -13, 0, gir=0.5, cik=1.5)
koy(zil(1.7), 67.35, -2, -0.2)
for i in range(6): koy(adim(0.08, 1200), 63.1 + i * 0.32, 0, 0.1)
koy(oda_tonu(6.8, (80, 1200)) + ruzgar(6.8, 0.012), 73.5, 0, 0.3, gir=0.8)               # 6 · koridor (kapı açık)
koy(okul[int(1.0 * SR):int(7.0 * SR)] * 0.15, 73.6, 0, 0.6, cik=0.6)                      # dışarıdan kuş/çocuk sesi
for i in range(9): koy(adim(0.14, 1000), 73.7 + i * 0.36, 0, 0.1 + i * 0.05)
for i in range(3): koy(adim(0.11, 1000), 79.0 + i * 0.3, 0, 0.6)
koy(kapi_kapan(), 80.1, -1, 0.55)
koy(oda_tonu(5.9) * 0.8, 80.3, 0, 0, gir=0.3, cik=0.8)
og = efekt("otogar_ortam")                                                               # 7 · otogar
koy(dongu(og, 18.2), 86.0, -5, 0, gir=1.0, cik=1.2)
koy(efekt("otobus_kalkis"), 99.3, -3, 0.45, cik=1.5)
koy(oda_tonu(9.6, (80, 1100)), 104.0, 0, 0, gir=0.8, cik=0.8)                            # 8 · lohusa evi
koy(kap_sesi(), 104.6, -2, -0.2)
koy(oda_tonu(19.6) + ciceker(19.6) * 0.25, 113.5, 0, 0, gir=1.0, cik=2.0)                # 9 · final
koy(hisirti(0.8, 0.1), 125.0, 0, -0.2)
koy(efekt("bebek_agu")[: int(2.5 * SR)], 131.0, -20, 0.2, gir=0.4, cik=1.0)

# ---------------- diyalog ----------------
PAN = {"ZEYNEP": -0.08, "MURAT": 0.12, "HEMSIRE": -0.15, "ELIF": 0.08}
for r in json.load(open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), encoding="utf-8")):
    x = oku(os.path.join(KOK, "ses", "diyalog", "islenmis", r["dosya"]))
    kaz = {"ic": -1.0, "anlatici": 0.5}.get(r["ortam"], 0.0)
    koy(x, r["t"], kaz, 0.0 if r["ortam"] in ("ic", "anlatici") else PAN.get(r["kim"], 0), hedef="diyalog")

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
son = int(144.3 * SR); outL[son:] *= np.linspace(1, 0, N - son) ** 1.5; outR[son:] *= np.linspace(1, 0, N - son) ** 1.5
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
sf.write(os.path.join(KOK, "ses", "ilk_evim_ses.wav"), y.astype(np.float32), SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(KOK, "ses", "ilk_evim_ses.wav"), "-compression_level", "8", os.path.join(KOK, "ses", "ilk_evim_ses.flac")], check=True)
print("Tamam: ses/ilk_evim_ses.wav + .flac")
