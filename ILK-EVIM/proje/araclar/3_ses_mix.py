# -*- coding: utf-8 -*-
"""
İLK EVİM — Adım 3: Ses miksi.
Diyalog (1_diyalog_isle.py) + müzik (2_muzik.py) + ElevenLabs efektleri (0b_efekt_uret.py) + sentez efektler/ortam.
Müzik konuşma sırasında kısılır (sidechain). Son miks -14 LUFS, tepe -1 dBFS.
Çıktı: ses/ilk_evim_ses.wav (+ .flac)
Kullanım: python3 3_ses_mix.py
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harita
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000; SURE = harita.SURE; N = int(SURE * SR)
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

# ---------------- yerleşim (harita.py: ham zaman → kurgulanmış zaman) ----------------
PR = {p["ad"]: p for p in harita.parcalar()}
def bas(ad): return PR[ad]["yb"]
def son(ad): return PR[ad]["yb"] + PR[ad]["es"] - PR[ad]["eb"]
def yeni(t): return harita.yeni(t)
def yatak(ad, uret, kaz=0.0, pan=0.0, b=None, e=None):  # bölüm boyunca ortam sesi (geçişlerde örtüşür)
    b = max(0.0, (bas(ad) if b is None else b) - 0.5); e = min(SURE, (son(ad) if e is None else e) + 0.6)
    koy(uret(e - b), b, kaz, pan, gir=0.6, cik=0.7)
def koyH(x, t_ham, kaz=0.0, pan=0.0, **k):  # ham zamanlı efekt: kesilen aralıktaysa atlanır, bölüm bitince söner
    p = harita.parca(t_ham)
    if not p: return
    n = int((p["es"] - t_ham + 0.5) * SR)
    if len(x) > n: x = x[:n].copy(); f = min(len(x), int(0.5 * SR)); x[-f:] *= np.linspace(1, 0, f)
    koy(x, p["yb"] + t_ham - p["eb"], kaz, pan, **k)

yatak("acilis", lambda d: ruzgar(d) + ciceker(d))
yatak("gebelik", lambda d: oda_tonu(d) + ciceker(d) * 0.35)
yatak("gebelik", lambda d: dongu(efekt("horlama"), d), -6, 0.35, b=bas("gebelik") + 0.3)
yatak("dogum1", lambda d: oda_tonu(d, (90, 1400)) * 1.2); yatak("dogum2", lambda d: oda_tonu(d, (90, 1400)) * 1.2)
t = 23.4
while t < 28.5: koyH(bip(1000), t, 0, 0.4); t += 1 / 2.4                                  # hızlı nabız
t = 31.6
while t < 37.0: koyH(bip(1000, kaz=0.06), t, 0, 0.4); t += 1 / 1.3                        # sakin nabız
koy(efekt("bebek_ilk_aglama"), bas("dogum2") - 0.15, -2, 0.0, cik=1.6)                   # beyaz ışıktan çıkarken ilk ağlama
yatak("gece", lambda d: oda_tonu(d) + ciceker(d) * 0.25)
for i in range(4): koyH(hisirti(0.25, 0.05), 38.8 + i * 0.3, 0, 0.6)                    # Murat gözünü ovuşturur
yatak("mama", lambda d: oda_tonu(d, (70, 900)) * 1.1)
koyH(tink(2900, 0.5, 0.12), 50.4, 0, -0.1)
koyH(tink(2500, 0.8, 0.32), 57.45, 0, -0.2); koyH(tink(3300, 0.5, 0.15), 57.62, 0, -0.2)  # kaşık düşer
koy(efekt("bebek_kikirdama"), son("mama") - 0.9, -6, -0.3, cik=0.8)
okul = efekt("okul_bahcesi")
y68 = yeni(68.3)
koy(okul[: int((y68 - bas("okul") + 0.8) * SR)], bas("okul") - 0.4, -3, 0, gir=0.6, cik=0.8)
koy(okul[int(4.0 * SR):int((4.0 + son("okul") - y68 + 0.8) * SR)], y68, -13, 0, gir=0.5, cik=1.0)
koyH(zil(1.7), 67.35, -2, -0.2)
for i in range(4): koyH(adim(0.08, 1200), 64.1 + i * 0.32, 0, 0.1)
y801 = yeni(80.1)
yatak("kapi", lambda d: oda_tonu(d, (80, 1200)) + ruzgar(d, 0.012), 0, 0.3)
koy(okul[int(1.0 * SR):int((1.0 + y801 - bas("kapi") + 0.4) * SR)] * 0.15, bas("kapi") - 0.3, 0, 0.6, cik=0.3)
for i in range(8): koyH(adim(0.14, 1000), 74.0 + i * 0.36, 0, 0.1 + i * 0.05)
for i in range(3): koyH(adim(0.11, 1000), 79.0 + i * 0.3, 0, 0.6)
koyH(kapi_kapan(), 80.1, -1, 0.55)
og = efekt("otogar_ortam")
yatak("otogar1", lambda d: dongu(og, d), -5); yatak("otogar2", lambda d: dongu(og, d), -5)
koy(efekt("otobus_kalkis"), bas("otogar2"), -3, 0.45, cik=1.2)
yatak("lohusa", lambda d: oda_tonu(d, (80, 1100)))
koy(kap_sesi(), bas("lohusa") + 0.1, -2, -0.2)
yatak("final", lambda d: oda_tonu(d) + ciceker(d) * 0.25)
koyH(hisirti(0.8, 0.1), 125.4, 0, -0.2)
koyH(efekt("bebek_agu")[: int(1.6 * SR)], 129.6, -21, 0.2, gir=0.4, cik=0.8)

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
sf.write(os.path.join(KOK, "ses", "ilk_evim_ses.wav"), y.astype(np.float32), SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(KOK, "ses", "ilk_evim_ses.wav"), "-compression_level", "8", os.path.join(KOK, "ses", "ilk_evim_ses.flac")], check=True)
print("Tamam: ses/ilk_evim_ses.wav + .flac")
