# -*- coding: utf-8 -*-
"""
MERDİVENDEKİ YAĞ — 1. Bölüm
Adım 2: diyalog + müzik + ortam + efektleri karıştırır → ses/bolum_01_ses.wav (+ .flac)

  • Diyalog: 1_diyalog_uret.py'nin yerleşimi (ses/diyalog_yerlesim.json)
  • Müzik: ses/muzik/bolum_01_muzik.mp3 (konuşma varken ~8 dB kısılır, bitiş kartında yükselir)
  • Ortam: sahneye göre döngü (gece holü, yatak odası, sabah, gündüz holü), yumuşak geçişlerle
  • Efektler: olay anlarına (zaman.js) yerleştirilir
  • Son: -15 LUFS, tepe ≤ -1 dBFS
Kullanım: python3 2_ses_mix.py
"""
import json, os, re, subprocess
import numpy as np
import soundfile as sf
from scipy import signal
import pyloudnorm as pyln

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
S = open(os.path.join(KOK, "animasyon", "veri", "zaman.js"), encoding="utf-8").read()
Z = json.loads(re.search(r"window\.ZAMAN = (\{.*?\});", S).group(1)); SURE = float(re.search(r"TOPLAM_SURE = ([\d.]+)", S).group(1))
zb = lambda i, o=0: Z[i]["bas"] + o
zs = lambda i, o=0: Z[i]["son"] + o
N = int(SURE * SR) + SR

def oku(yol, stereo=True):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "2" if stereo else "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(ham, dtype=np.float32).astype(np.float64)
    return x.reshape(-1, 2) if stereo else x

def db(v): return 10 ** (v / 20)

def koy(hedef, x, t, kazanc=0.0, fade_in=0.005, fade_out=0.02, kes=None):
    x = x.copy()
    if kes: x = x[: int(kes * SR)]
    a = int(fade_in * SR); b = int(fade_out * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    i = int(t * SR); j = min(len(hedef), i + len(x))
    if i < 0: x = x[-i:]; i = 0
    hedef[i:j] += x[: j - i] * db(kazanc)

def tepe_norm(x, hedef_db=-1.0):
    p = np.max(np.abs(x)); return x * (db(hedef_db) / p) if p > 0 else x

def dongu(x, sure, xf=1.0):
    """Ortam kaydını çapraz geçişle döngüler."""
    n = int(sure * SR); f = int(xf * SR); out = np.zeros((n, 2)); i = 0
    while i < n:
        y = x.copy(); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]
        j = min(n, i + len(y)); out[i:j] += y[: j - i]; i += len(y) - f
    return out

def main():
    E = lambda ad: tepe_norm(oku(os.path.join(KOK, "ses", "efekt", ad + ".mp3")), -3)
    # --- diyalog ---
    dia = np.zeros((N, 2))
    for r in json.load(open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), encoding="utf-8")):
        x, sr = sf.read(os.path.join(KOK, "ses", "diyalog", "islenmis", r["dosya"]))
        if x.ndim > 1: x = x.mean(axis=1)
        x = np.stack([x, x], axis=1)
        koy(dia, x, r["t"], 0.0 if not r["ic"] else -0.5, 0.002, 0.03)
    # konuşma zarfı (müziği kısmak için)
    zarf = np.abs(dia[:, 0]); b, a = signal.butter(1, 6 / (SR / 2)); zarf = signal.filtfilt(b, a, zarf)
    var = (zarf > 0.004).astype(float)
    k = int(0.35 * SR); var = np.convolve(var, np.ones(k) / k, "same")
    kis = db(-8 * np.clip(var * 1.6, 0, 1))
    # --- müzik ---
    muz = np.zeros((N, 2))
    mp = os.path.join(KOK, "ses", "muzik", "bolum_01_muzik.mp3")
    if os.path.exists(mp):
        m = tepe_norm(oku(mp), -1); koy(muz, m, 0.0, 0, 0.01, 1.5, kes=SURE - 0.02)
        # ana müzik ~134 sn'de kendiliğinden söner: son gerilim yükselişi (efekt/gerilim) + bitiş ninnisi
        koy(muz, tepe_norm(oku(os.path.join(KOK, "ses", "efekt", "gerilim.mp3")), -1), zs("L43") - 6.9, -1.5, 0.8, 0.4, kes=7.3)
        koy(muz, tepe_norm(oku(os.path.join(KOK, "ses", "muzik", "ninni.mp3")), -1), zb("B13", 0.2), -2, 0.3, 1.5)
        egri = np.full(N, db(-15.0))
        t = np.arange(N) / SR
        egri *= np.where(t >= zb("B13"), db(7), 1.0)                       # bitiş kartı
        egri *= np.where((t >= zs("L14")) & (t < zs("B02") + 1), db(4), 1.0)  # müzik vuruşu
        muz *= (egri * kis)[:, None]
    # --- ortam ---
    ort = np.zeros((N, 2))
    for ad, a_, b_, g in [("gece_ev", 0.9, zs("B03"), -27), ("yatak_odasi", zs("B03") - 0.4, zs("B06"), -28), ("sabah", zs("B07") - 0.6, zs("B09"), -26), ("gunduz_ev", zs("B09") - 0.4, zb("B13"), -28)]:
        x = dongu(tepe_norm(oku(os.path.join(KOK, "ses", "efekt", ad + ".mp3")), -3), b_ - a_ + 0.6)
        koy(ort, x, a_, g, 0.8, 0.9)
    # --- efektler ---
    fx = np.zeros((N, 2))
    for ad, t, g, kes in [
        ("dusme", 0.0, -2, None), ("kahkaha", 1.05, -11, None), ("kahkaha", zb("L02", 0.35), -21, None),
        ("kapi_gicirti", zb("L02", -0.2), -10, None), ("kosan_cocuk", zb("L03", -0.3), -11, None),
        ("merdiven_iner", zb("L10", -0.35), -9, None), ("yag_el", zb("B01", 0.1), -7, None),
        ("vurus", zs("L14", 0.05), -3, None), ("yatak", zb("B04", 0.1), -10, None), ("lamba", zb("B04", 1.0), -8, None),
        ("ani", zb("B06", -0.05), -6, None), ("aksama", zs("B07", -0.5), -11, None), ("kasik", zb("L31", 1.35), -9, None),
        ("masa_vurma", zb("L35", 0.02), -3, None), ("silme", zs("B09", -0.3), -13, zb("L39", 0.4) - zs("B09", -0.3)),
        ("yasli_adim", zb("L39", 0.7), -13, None), ("kapi_kapanir", zb("L41", 2.55), -10, None),
        ("vurus", zs("L43", -0.05), -6, None), ("kalem", zb("B13", 0.1), -7, None)]:
        koy(fx, E(ad), t, g, 0.003, 0.15, kes)
    # --- karışım ---
    mix = dia * db(0) + muz + ort + fx
    mix = mix[: int(SURE * SR)]
    n = int(0.6 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
    olc = pyln.Meter(SR); lufs = olc.integrated_loudness(mix)
    mix = pyln.normalize.loudness(mix, lufs, -15.0)
    # basit tepe sınırlayıcı (yumuşak)
    # gerçek tepe sınırlayıcı: 4x aşırı örneklenmiş tepelere göre kazanç (AAC kodlamasında taşma olmasın)
    from scipy.ndimage import minimum_filter1d
    tepe = db(-3.0)
    for _ in range(2):
        up = signal.resample_poly(mix, 4, 1, axis=0)
        tp = np.abs(up).max(axis=1)[: len(mix) * 4].reshape(-1, 4).max(axis=1)
        gerek = np.minimum(1.0, tepe / np.maximum(tp, 1e-9))
        g = minimum_filter1d(gerek, int(0.008 * SR))
        b2, a2 = signal.butter(1, 25 / (SR / 2)); g = np.minimum(signal.filtfilt(b2, a2, g), gerek * 1.02)
        mix *= np.minimum(g, 1.0)[:, None]
    out = os.path.join(KOK, "ses", "bolum_01_ses.wav")
    sf.write(out, mix.astype(np.float32), SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-c:a", "flac", "-compression_level", "8", out.replace(".wav", ".flac")], check=True)
    print(f"Yazıldı: {out}  ({SURE:.2f} sn)  ölçülen {lufs:.1f} → -15 LUFS")

if __name__ == "__main__":
    main()
