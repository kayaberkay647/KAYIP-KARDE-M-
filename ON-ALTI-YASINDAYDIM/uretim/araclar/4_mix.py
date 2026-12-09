# -*- coding: utf-8 -*-
"""
16 YAŞINDAYDIM · Adım 4: Ses miksajı
zaman.json + diyalog + efekt + ortam + müzik → cikti/ses_mix.wav (stereo 48 kHz) → -14 LUFS
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import yol as Y

KOK = Y.KOK
P = Y.plan()  # 1. bölümde None
SR = 48000
Z = json.load(open(os.path.join(Y.VERI, "zaman.json"), encoding="utf-8"))
N = int(Z["toplam"] * SR) + SR // 4
BUL = {c["no"]: c for c in Z["cekimler"]}


def oku(yol, kanal=1, filtre=None):
    cmd = ["ffmpeg", "-v", "error", "-i", yol]
    if filtre:
        cmd += ["-af", filtre]
    cmd += ["-ar", str(SR), "-ac", str(kanal), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
    return x.reshape(-1, kanal) if kanal > 1 else x


def db(v):
    return 10 ** (v / 20)


def rms_yuksek(x, oran=0.25):
    """En gürültülü %oran'lık 20 ms pencerelerin RMS'i (konuşma/olay seviyesi)."""
    m = x if x.ndim == 1 else x.mean(1)
    p = SR // 50
    n = len(m) // p
    if n == 0:
        return 1e-9
    r = np.sqrt((m[: n * p].reshape(n, p) ** 2).mean(1))
    r = np.sort(r)[::-1][: max(1, int(n * oran))]
    return float(np.sqrt((r ** 2).mean())) + 1e-12


def fade(x, gir=0.02, cik=0.05):
    x = x.copy()
    a, b = int(gir * SR), int(cik * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None] if x.ndim > 1 else np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None] if x.ndim > 1 else np.linspace(1, 0, b)
    return x


def koy(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    e = min(len(buf), i + len(x))
    if e > i:
        buf[i:e] += x[: e - i] * g


def dongu(x, uzunluk, xf=0.6):
    """Ortam sesini eşit güçlü çapraz geçişle döngüle."""
    n = int(uzunluk * SR)
    k = min(int(xf * SR), len(x) // 3)
    if len(x) >= n:
        return x[:n].copy()
    ramp = np.sin(np.linspace(0, np.pi / 2, k))
    if x.ndim > 1:
        ramp = ramp[:, None]
    seg = x.copy()
    seg[:k] *= ramp
    seg[-k:] *= ramp[::-1]
    out = np.zeros((n,) + x.shape[1:])
    pos, adim = 0, len(x) - k
    while pos < n:
        L = min(len(seg), n - pos)
        out[pos:pos + L] += seg[:L]
        pos += adim
    return out


def yankı(x, oda=0.5, kuru=1.0, islak=0.28, seed=1):
    """Sentetik oda yankısı (üstel sönümlü gürültü IR)."""
    r = np.random.default_rng(seed)
    L = int(oda * SR)
    ir = r.standard_normal(L) * np.exp(-np.linspace(0, 7, L))
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + L
    f = np.fft.rfft(x, n) * np.fft.rfft(ir, n)
    y = np.fft.irfft(f, n)
    out = np.zeros(n)
    out[: len(x)] += x * kuru
    out += y * islak
    return out


# ---------------- diyalog ----------------
dia = np.zeros(N)
BAGIR = P.BAGIR if P else {"L23": 2.0, "L45": 2.5, "L51": 2.5, "L31": 1.0, "L16": 0.5, "L09": 0.5}
KURU = getattr(P, "KURU", set()) if P else set()  # yankısı azaltılacak replikler (anlaşılırlık)
ANI = P.ANI if P else {f"L{i:02d}" for i in range(29, 35)}
for r in Z["replikler"]:
    yol = os.path.join(Y.DIYALOG, r["id"] + ".wav")
    isle = r.get("isle")
    if isle == "kapi":  # kapının ardından, boğuk
        x = oku(yol, filtre="highpass=f=180,lowpass=f=1100,volume=1.0")
        x = yankı(x, 0.7, 0.85, 0.35, 3)
        hedef = -25.0 + BAGIR.get(r["id"], 0)
    elif isle == "ruh":  # Rıza'nın iç sesi: yakın, sıcak, hafif oda
        x = oku(yol, filtre="highpass=f=70,lowpass=f=7500,equalizer=f=180:t=q:w=1:g=2")
        x = yankı(x, 0.6, 1.0, 0.14, 13)
        hedef = -20.5 + BAGIR.get(r["id"], 0)
    elif isle == "bodrum":  # bodrumda sesli: kazan dairesi yankısı
        x = oku(yol, filtre="highpass=f=80,lowpass=f=6500")
        x = yankı(x, 1.0, 0.95, 0.3, 17)
        hedef = -20.0 + BAGIR.get(r["id"], 0)
    elif isle == "telefon":  # telefon kaydından: dar bant, hafif bozulma, kuru
        x = oku(yol, filtre="highpass=f=380,lowpass=f=3200,acrusher=bits=10:mix=0.25,equalizer=f=1400:t=q:w=1:g=4")
        x = yankı(x, 0.3, 1.0, 0.08, 19)
        hedef = -20.5 + BAGIR.get(r["id"], 0)
    elif isle == "hayalet":  # kapının ardından / karanlıktan gelen ses: anlaşılır ama soğuk, yankılı
        x = oku(yol, filtre="highpass=f=150,lowpass=f=7500,equalizer=f=2500:t=q:w=1:g=3")
        x = yankı(x, 1.1, 0.9, 0.32 if r["id"] not in KURU else 0.18, 11)
        hedef = -21.0 + BAGIR.get(r["id"], 0)
    elif isle == "fisilti":  # bedensiz fısıltı: geniş, soğuk yankı
        x = oku(yol, filtre="highpass=f=260")
        x = yankı(x, 1.6, 0.75, 0.55, 11)
        hedef = -23.0 + BAGIR.get(r["id"], 0)
    else:
        x = oku(yol)
        hedef = -20.0 + (-0.8 if r["tur"] == "ic" else 0) + BAGIR.get(r["id"], 0)
        if r["id"] in ANI or isle == "ani":
            x = yankı(x, 0.9, 0.9, 0.22, 5)
        else:
            x = yankı(x, 0.25, 1.0, 0.06, 7)  # hafif mekân
    g = db(hedef) / rms_yuksek(x)
    koy(dia, fade(x, 0.005, 0.03), r["a"], g)

# ---------------- efektler ----------------
sfx = np.zeros(N)


def efekt_oku(ad):
    return oku(os.path.join(Y.EFEKT, ad + ".mp3"))


def surgu_uc():
    x = efekt_oku("surgu3")
    tik = fade(x[int(0.80 * SR): int(1.22 * SR)], 0.004, 0.12)
    out = np.zeros(int(1.3 * SR))
    for i, (o, h) in enumerate([(0.0, 1.0), (0.35, 0.955), (0.70, 1.05)]):
        idx = np.arange(0, len(tik) - 1, h)
        y = np.interp(idx, np.arange(len(tik)), tik) * [1.0, 0.9, 1.05][i]
        koy(out, y, o)
    return out


def surgu_tek():
    """Tek bir sürgü açılışı (surgu3 kaydından tek vuruş)."""
    x = efekt_oku("surgu3")
    return fade(x[int(0.80 * SR): int(1.22 * SR)], 0.004, 0.12)


OZEL = {  # ad: (başlangıç kırpma sn, uzunluk sn|None, zaman kaydırma sn)
    "kapi_vurus3": (0.0, 0.80, -0.16),
    "deklansor": (0.0, None, -0.09),
    "kapi_kapan": (0.0, None, -0.58),
    "dolmus_kapi": (1.0, None, -0.05),
    "kapi_gicirti": (0.0, 2.2, 0.0),
    "tespih": (0.0, 2.2, 0.0),
    "fren_cakil": (0.0, None, -0.05),
}
if P:
    OZEL.update(getattr(P, "OZEL", {}))
_onb = {}
for e in Z["efekt"]:
    ad = e["ad"]
    if ad not in _onb:
        x = surgu_uc() if ad == "surgu3" else surgu_tek() if ad == "surgu1" else efekt_oku(ad)
        k, u, _ = OZEL.get(ad, (0, None, 0))
        x = x[int(k * SR):]
        if u:
            x = x[: int(u * SR)]
        x = fade(x, 0.01 if k else 0.002, 0.25 if u else 0.05)
        _onb[ad] = x / rms_yuksek(x, 0.15) * db(-16)
    koy(sfx, _onb[ad], e["t"] + OZEL.get(ad, (0, 0, 0))[2], db(e["db"]))

# ---------------- ortam ----------------
amb = np.zeros((N, 2))
ORTAM = [dict(o) for o in Z["ortam"]]
# sınıf susunca uğultu kesilir (20. çekimden itibaren), saat 20–24 boyunca tıklar
if P:
    getattr(P, "ortam_ayar", lambda o, b: None)(ORTAM, BUL)
else:
    for o in ORTAM:
        if o["ad"] == "sinif":
            o["b"] = BUL[20]["a"] + 0.25
        if o["ad"] == "saat":
            o["b"] = BUL[24]["b"]
_ao = {}
for o in ORTAM:
    if o["ad"] not in _ao:
        x = oku(os.path.join(Y.EFEKT, o["ad"] + ".mp3"), 2)
        _ao[o["ad"]] = x / (np.sqrt((x ** 2).mean()) + 1e-9) * db(-20)
    L = o["b"] - o["a"]
    y = dongu(_ao[o["ad"]], L + 0.3)
    gf, cf = (getattr(P, "ORTAM_FADE", {}) if P else {}).get(o["ad"], (0.35, 0.45))
    y = fade(y, gf, cf)
    koy(amb, y, o["a"] - (0.05 if cf > 0.1 else 0.0), db(o["db"]))

# ---------------- müzik ----------------
mus = np.zeros((N, 2))
MUZIK = [dict(m) for m in Z["muzik"]]
GIR_CIK = {"m1_yol": (0.6, 2.0), "m2_sinif": (0.8, 1.0), "m3_ninni": (1.2, 1.0), "m4_gece": (1.5, 1.2), "m5_son": (0.3, 0.6)}
if P:
    GIR_CIK.update(getattr(P, "GIR_CIK", {}))
    getattr(P, "muzik_ayar", lambda m, b: None)(MUZIK, BUL)
for m in MUZIK:
    if not P and m["ad"] == "m2_sinif":  # sınıf susunca müzik de çekilir
        m["b"] = BUL[20]["a"] + 0.6
    x = oku(os.path.join(Y.MUZIK, m["ad"] + ".mp3"), 2)
    x = x / rms_yuksek(x, 0.6) * db(-18)
    L = m["b"] - m["a"]
    y = x[int(m["ofs"] * SR): int((m["ofs"] + L) * SR)]
    gi, ci = GIR_CIK[m["ad"]]
    y = fade(y, gi, ci)
    koy(mus, y, m["a"], db(m["db"] + 3))

# ---------------- ducking ----------------
p = SR // 100
n = N // p
env = np.sqrt((dia[: n * p].reshape(n, p) ** 2).mean(1))
envdb = 20 * np.log10(env + 1e-9)
aktif = np.clip((envdb + 46) / 10, 0, 1)
yum = np.zeros(n)
for i in range(1, n):
    k = 0.45 if aktif[i] > yum[i - 1] else 0.035  # hızlı atak, yavaş bırakma
    yum[i] = yum[i - 1] + (aktif[i] - yum[i - 1]) * k
yum = np.repeat(yum, p)
yum = np.pad(yum, (0, N - len(yum)), mode="edge")
duk_m = db(-6.0 * yum)[:, None]
duk_a = db(-3.0 * yum)[:, None]

# ---------------- toplam ----------------
mix = np.zeros((N, 2))
mix += dia[:, None] * np.array([1.0, 1.0])
mix += sfx[:, None] * np.array([1.0, 1.0])
mix += amb * duk_a
mix += mus * duk_m
# son siyahta sessizlik
son = int((Z["toplam"] - 0.25) * SR)
mix[son:] *= 0
os.makedirs(Y.CIKTI, exist_ok=True)
ham = os.path.join(Y.CIKTI, "ses_ham.f32")


def lufs(x):
    x.astype(np.float32).tofile(ham)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", ham, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return float(o[o.rfind("I:"):].split()[1])


def sinirlayici(x, esik_db=-3.6, ileri=0.005, birak=0.15):
    """İleri bakışlı tepe sınırlayıcı (1 ms bloklar)."""
    b = SR // 1000
    n = len(x) // b
    tep = np.abs(x[: n * b]).reshape(n, b, -1).max(axis=(1, 2))
    k = int(ileri * 1000)
    yerel = np.copy(tep)
    for s_ in range(1, k + 1):
        yerel[:-s_] = np.maximum(yerel[:-s_], tep[s_:])
    esik = db(esik_db)
    hedef = np.minimum(1.0, esik / (yerel + 1e-12))
    g = np.empty(n)
    a = np.exp(-1.0 / (birak * 1000))
    cur = 1.0
    for i in range(n):
        h = hedef[i]
        cur = h if h < cur else h + (cur - h) * a
        g[i] = cur
    gs = np.interp(np.arange(len(x)), np.arange(n) * b + b / 2, g)
    return x * gs[:, None]


def olc(x):
    x.astype(np.float32).tofile(ham)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", ham, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    oz = o[o.rfind("Summary:"):]
    I = float(oz.split("I:")[1].split()[0])
    TP = float(oz.split("Peak:")[1].split()[0])
    return I, TP


# ---------------- -14 LUFS: kazanç + sınırlayıcı, ölçerek yinele (doğrusal, pompalamasız) ----------------
L0, _ = olc(mix)
g, esik = -14.0 - L0, -3.0
for tur in range(6):
    y = sinirlayici(mix * db(g), esik)
    I, TP = olc(y)
    print(f"tur {tur}: kazanç {g:+.2f} dB, eşik {esik:.2f} dBFS → {I:.2f} LUFS, gerçek tepe {TP:.2f} dBTP")
    if abs(I + 14.0) <= 0.1 and TP <= -1.0:
        break
    g += -14.0 - I
    if TP > -1.0:
        esik -= TP + 1.2
cikti = os.path.join(Y.CIKTI, "ses_mix.wav")
y.astype(np.float32).tofile(ham)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", ham, "-c:a", "pcm_s24le", cikti], check=True)
os.remove(ham)
print("yazıldı:", cikti)
