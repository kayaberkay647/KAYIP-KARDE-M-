# -*- coding: utf-8 -*-
"""
TEK ERKEK — Adım 4: ses miksajı
anlatım + telsiz/kız filtreleri + efekt + ortam + müzik (ducking) → cikti/ses_mix.wav, -14 LUFS
"""
import json, os, subprocess
import numpy as np

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
Z = json.load(open(os.path.join(KOK, "veri", "zaman.json"), encoding="utf-8"))
N = int(Z["toplam"] * SR) + SR // 4
C = {c["ad"]: c for c in Z["cekimler"]}


def oku(yol, kanal=1, filtre=None):
    cmd = ["ffmpeg", "-v", "error", "-i", yol]
    if filtre: cmd += ["-af", filtre]
    cmd += ["-ar", str(SR), "-ac", str(kanal), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
    return x.reshape(-1, kanal) if kanal > 1 else x


def db(v): return 10 ** (v / 20)


def rms_yuksek(x, oran=0.25):
    m = x if x.ndim == 1 else x.mean(1)
    p = SR // 50; n = len(m) // p
    if n == 0: return 1e-9
    r = np.sqrt((m[: n * p].reshape(n, p) ** 2).mean(1))
    r = np.sort(r)[::-1][: max(1, int(n * oran))]
    return float(np.sqrt((r ** 2).mean())) + 1e-12


def fade(x, gir=0.02, cik=0.05):
    x = x.copy(); a, b = int(gir * SR), int(cik * SR)
    sh = (lambda v: v[:, None]) if x.ndim > 1 else (lambda v: v)
    if a: x[:a] *= sh(np.linspace(0, 1, a))
    if b: x[-b:] *= sh(np.linspace(1, 0, b))
    return x


def koy(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    e = min(len(buf), i + len(x))
    if e > i: buf[i:e] += x[: e - i] * g


def dongu(x, uzunluk, xf=0.6):
    n = int(uzunluk * SR); k = min(int(xf * SR), len(x) // 3)
    if len(x) >= n: return x[:n].copy()
    ramp = np.sin(np.linspace(0, np.pi / 2, k))
    if x.ndim > 1: ramp = ramp[:, None]
    seg = x.copy(); seg[:k] *= ramp; seg[-k:] *= ramp[::-1]
    out = np.zeros((n,) + x.shape[1:]); pos, adim = 0, len(x) - k
    while pos < n:
        L = min(len(seg), n - pos); out[pos:pos + L] += seg[:L]; pos += adim
    return out


def yanki(x, oda=0.5, kuru=1.0, islak=0.28, seed=1):
    r = np.random.default_rng(seed); L = int(oda * SR)
    ir = r.standard_normal(L) * np.exp(-np.linspace(0, 7, L)); ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum()); n = len(x) + L
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    out = np.zeros(n); out[: len(x)] += x * kuru; out += y * islak
    return out


# ---------------- anlatım ----------------
dia = np.zeros(N)
VURGU = {"L01": 0.8, "L07": 0.5, "L29": 1.0, "L24b": -0.5, "L25": -0.5}
for r in Z["replikler"]:
    yol = os.path.join(KOK, "ses", "anlatim", r["id"] + ".wav")
    if r["kim"] == "TELSIZ":
        x = oku(yol, filtre="highpass=f=420,lowpass=f=3000,acrusher=bits=9:mix=0.3,equalizer=f=1500:t=q:w=1:g=5")
        x = yanki(x, 0.25, 1.0, 0.06, 4); hedef = -22.0
    elif r["kim"] == "KIZ":  # kapının ardından
        x = oku(yol, filtre="highpass=f=150,lowpass=f=2400")
        x = yanki(x, 0.6, 0.9, 0.3, 6); hedef = -23.0
    else:
        x = oku(yol, filtre="highpass=f=60,equalizer=f=150:t=q:w=1:g=1.5")
        x = yanki(x, 0.22, 1.0, 0.04, 7); hedef = -19.5 + VURGU.get(r["id"], 0)
    koy(dia, fade(x, 0.005, 0.03), r["a"], db(hedef) / rms_yuksek(x))

# ---------------- efektler ----------------
sfx = np.zeros(N); _onb = {}
UZ = {"hirilti": 1.8, "ugultu": None, "riser": None, "nefes": 2.2, "haber": 2.4, "monitor": 1.8, "motor": 3.4}
for e in Z["efekt"]:
    ad = e["ad"]
    if ad not in _onb:
        x = oku(os.path.join(KOK, "ses", "efekt", ad + ".mp3"))
        u = UZ.get(ad)
        if u: x = x[: int(u * SR)]
        x = fade(x, 0.002, 0.3 if u else 0.05)
        _onb[ad] = x / rms_yuksek(x, 0.15) * db(-16)
    koy(sfx, _onb[ad], e["t"], db(e["db"]))

# ---------------- ortam ----------------
amb = np.zeros((N, 2)); _ao = {}
for o in Z["ortam"]:
    if o["ad"] not in _ao:
        x = oku(os.path.join(KOK, "ses", "efekt", o["ad"] + ".mp3"), 2)
        _ao[o["ad"]] = x / (np.sqrt((x ** 2).mean()) + 1e-9) * db(-20)
    y = fade(dongu(_ao[o["ad"]], o["b"] - o["a"] + 0.3), 0.3, 0.4)
    koy(amb, y, o["a"], db(o["db"]))

# ---------------- müzik ----------------
mus = np.zeros((N, 2))
GIR_CIK = {"m1_gerilim": (0.05, 0.6), "m2_son": (0.4, 0.5), "m3_soru": (0.05, 1.8)}
for m in Z["muzik"]:
    x = oku(os.path.join(KOK, "ses", "muzik", m["ad"] + ".mp3"), 2)
    x = x / rms_yuksek(x, 0.6) * db(-18)
    L = m["b"] - m["a"]
    y = x[int(m["ofset"] * SR): int((m["ofset"] + L) * SR)]
    if len(y) < int(L * SR): y = dongu(x, L, 1.0)
    gi, ci = GIR_CIK[m["ad"]]
    koy(mus, fade(y, gi, ci), m["a"], db(m["db"] + 3))

# ---------------- ducking ----------------
p = SR // 100; n = N // p
env = np.sqrt((dia[: n * p].reshape(n, p) ** 2).mean(1))
aktif = np.clip((20 * np.log10(env + 1e-9) + 46) / 10, 0, 1)
yum = np.zeros(n)
for i in range(1, n):
    k = 0.45 if aktif[i] > yum[i - 1] else 0.035
    yum[i] = yum[i - 1] + (aktif[i] - yum[i - 1]) * k
yum = np.pad(np.repeat(yum, p), (0, N - n * p), mode="edge")
mix = dia[:, None] + sfx[:, None] + amb * db(-3.0 * yum)[:, None] + mus * db(-6.0 * yum)[:, None]

os.makedirs(os.path.join(KOK, "cikti"), exist_ok=True)
ham = os.path.join(KOK, "cikti", "ses_ham.f32")


def olc(x):
    x.astype(np.float32).tofile(ham)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", ham,
                        "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    oz = o[o.rfind("Summary:"):]
    return float(oz.split("I:")[1].split()[0]), float(oz.split("Peak:")[1].split()[0])


def sinirlayici(x, esik_db=-3.6, ileri=0.005, birak=0.15):
    b = SR // 1000; n = len(x) // b
    tep = np.abs(x[: n * b]).reshape(n, b, -1).max(axis=(1, 2)); yerel = tep.copy()
    for s_ in range(1, int(ileri * 1000) + 1): yerel[:-s_] = np.maximum(yerel[:-s_], tep[s_:])
    hedef = np.minimum(1.0, db(esik_db) / (yerel + 1e-12)); g = np.empty(n)
    a = np.exp(-1.0 / (birak * 1000)); cur = 1.0
    for i in range(n):
        h = hedef[i]; cur = h if h < cur else h + (cur - h) * a; g[i] = cur
    return x * np.interp(np.arange(len(x)), np.arange(n) * b + b / 2, g)[:, None]


L0, _ = olc(mix); g, esik = -14.0 - L0, -3.0
for tur in range(6):
    y = sinirlayici(mix * db(g), esik); I, TP = olc(y)
    print(f"tur {tur}: kazanç {g:+.2f} dB → {I:.2f} LUFS, tepe {TP:.2f} dBTP")
    if abs(I + 14.0) <= 0.1 and TP <= -1.0: break
    g += -14.0 - I
    if TP > -1.0: esik -= TP + 1.2
cikti = os.path.join(KOK, "cikti", "ses_mix.wav")
y.astype(np.float32).tofile(ham)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", ham, "-c:a", "pcm_s24le", cikti], check=True)
os.remove(ham)
print("yazıldı:", cikti)
