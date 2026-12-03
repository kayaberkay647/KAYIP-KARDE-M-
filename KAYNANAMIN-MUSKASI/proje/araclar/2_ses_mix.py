# -*- coding: utf-8 -*-
"""
KAYNANAMIN MUSKASI — Adım 2: bölümün ses miksi.

Girdi : ses/bolum_XX_zaman.json  (3_render.js ya da `node onizle.js X - json` üretir: çekim, replik, efekt, müzik zamanları)
        ses/diyalog/bolum_XX/Lxx.wav, ses/efekt/*.mp3, ses/muzik/*.mp3
Çıktı : ses/bolum_XX_miks.wav  (48 kHz stereo, -14 LUFS, tepe -1 dBTP civarı)
Kullanım: python3 2_ses_mix.py 1
"""
import json, os, subprocess, sys, zlib
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
_onbellek = {}


def oku(yol):
    if yol in _onbellek: return _onbellek[yol]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64).reshape(-1, 2).T.copy()
    _onbellek[yol] = x
    return x


def db(v): return 10 ** (v / 20)


def filt(x, tip, f, sira=2):
    b, a = signal.butter(sira, np.array(f) / (SR / 2), tip)
    return signal.lfilter(b, a, x, axis=-1)


def ekle(hedef, x, t, kazanc=1.0):
    i = int(round(t * SR))
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], hedef.shape[1] - i)
    if n > 0: hedef[:, i:i + n] += x[:, :n] * kazanc


def dongu(x, n, cf=0.5):
    """x'i n örnek uzunluğa çapraz geçişli döngüyle uzatır."""
    c = int(cf * SR)
    if x.shape[1] >= n: return x[:, :n].copy()
    out = np.zeros((2, n)); pos = 0; ilk = True
    while pos < n:
        p = x.copy()
        if not ilk:
            p[:, :c] *= np.linspace(0, 1, c)
        p[:, -c:] *= np.linspace(1, 0, c)
        m = min(p.shape[1], n - pos)
        out[:, pos:pos + m] += p[:, :m]
        pos += p.shape[1] - c; ilk = False
    return out


def zarf(n, giris, cikis):
    e = np.ones(n)
    a, b = int(giris * SR), int(cikis * SR)
    if a > 0: e[:min(a, n)] = np.linspace(0, 1, min(a, n))
    if b > 0: e[-min(b, n):] *= np.linspace(1, 0, min(b, n))
    return e


ORTAM = {  # ad: [(efekt dosyası, dB, filtre)]
    "sabah": [("kus_sabah", -27, None)],
    "sabah_kis": [("kus_sabah", -34, None)],
    "kina": [("kina_def", -19, None), ("kalabalik", -25, None)],
    "kina_kis": [("kina_def", -31, ("low", 1200)), ("kalabalik", -33, ("low", 1500)), ("mum", -30, None)],
    "kina_gec": [("mum", -27, None), ("kalabalik", -40, ("low", 900))],
    "gece": [("gece", -27, None), ("saat", -31, None)],
    # 2. ve 3. bölüm
    "gelin_sabah": [("kus_sabah", -31, None), ("davul_zurna", -34, ("low", 650))],
    "gelin_gergin": [("kus_sabah", -36, None), ("davul_zurna", -38, ("low", 500))],
    "sokak": [("davul_zurna", -21, None), ("alkis_dis", -28, None)],
    "sokak_kis": [("davul_zurna", -33, ("low", 900)), ("alkis_dis", -38, ("low", 900))],
    "araba": [("araba_ic", -23, None), ("davul_zurna", -40, ("low", 400))],
    "aksam": [("aksam", -24, None)],
}


def main():
    bolum = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    B = f"bolum_{bolum:02d}"
    Z = json.load(open(os.path.join(KOK, "ses", f"{B}_zaman.json")))
    R = json.load(open(os.path.join(KOK, "bolumler", B, "replikler.json")))["replikler"]
    ic = {r["id"]: r["ic"] for r in R}
    N = int((Z["sure"] + 0.5) * SR)
    diy = np.zeros((2, N)); ort = np.zeros((2, N)); efk = np.zeros((2, N)); muz = np.zeros((2, N))
    ef = lambda ad: os.path.join(KOK, "ses", "efekt", ad + ".mp3")

    # --- diyalog ---
    konusma = np.zeros(N)
    for rid, z in Z["replikler"].items():
        w, _ = sf.read(os.path.join(KOK, "ses", "diyalog", B, rid + ".wav"))
        x = np.vstack([w, w])
        if ic.get(rid):  # iç ses: hafif yakın, çok az oda
            x = x * 0.95
        ekle(diy, x, z["t"])
        i = int(z["t"] * SR); konusma[i:i + len(w)] = 1

    # --- ortam sesleri: aynı ortamlı ardışık çekimler tek parça ---
    parcalar = []
    for c in Z["cekimler"]:
        if parcalar and parcalar[-1][0] == c["ortam"]: parcalar[-1][2] = c["t1"]
        else: parcalar.append([c["ortam"], c["t0"], c["t1"]])
    for ad, t0, t1 in parcalar:
        if not ad: continue
        for dosya, d, f in ORTAM[ad]:
            x = oku(ef(dosya))
            if f: x = filt(x, f[0], f[1])
            ofs = int((zlib.crc32((dosya + str(round(t0, 2))).encode()) % 1000) / 1000 * max(1, x.shape[1] - SR))
            x = np.concatenate([x[:, ofs:], x[:, :ofs]], axis=1)
            n = int((t1 - t0 + 0.6) * SR)
            y = dongu(x, n) * zarf(n, 0.35, 0.6) * db(d)
            ekle(ort, y, t0 - 0.1)
    # konuşma sırasında ortamı kıs (yumuşak)
    k = np.convolve(konusma, np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
    ort *= (1 - 0.45 * np.clip(k, 0, 1))

    # --- efektler ---
    for e in Z["efekt"]:
        x = oku(ef(e["ad"]))
        ekle(efk, x, e["t"], db(e["db"]))

    # --- müzik ---
    cek = {c["id"]: c for c in Z["cekimler"]}
    for m in Z["muzik"]:
        yol = os.path.join(KOK, "ses", "efekt" if m.get("efekt") else "muzik", m["ad"] + ".mp3")
        x = oku(yol)
        t0 = cek[m["bas"]]["t0"] if isinstance(m["bas"], str) else m["bas"]
        t1 = cek[m["son"]]["t1"] if isinstance(m["son"], str) else m["son"]
        o = int(m.get("ofset", 0) * SR)
        x = x[:, o:]
        n = int((t1 - t0) * SR)
        y = dongu(x, n, 1.0) * zarf(n, m.get("giris", 1), m.get("cikis", 1)) * db(m.get("db", -20))
        ekle(muz, y, t0)
    # müziği konuşmada hafif kıs
    muz *= (1 - 0.3 * np.clip(k, 0, 1))

    miks = diy + ort + efk + muz
    # başta kısa açılış, sonda kuyruk
    miks *= zarf(N, 0.6, 0.4)
    olc = pyln.Meter(SR)
    yuk = olc.integrated_loudness(miks.T)
    miks *= db(-14 - yuk)
    # yumuşak tepe sınırlayıcı
    tepe = 10 ** (-1.2 / 20)
    miks = np.where(np.abs(miks) > tepe * 0.8, np.sign(miks) * (tepe * 0.8 + (tepe * 0.2) * np.tanh((np.abs(miks) - tepe * 0.8) / (tepe * 0.2))), miks)
    cikti = os.path.join(KOK, "ses", f"{B}_miks.wav")
    sf.write(cikti, miks.T.astype(np.float32), SR, subtype="PCM_24")
    print(f"miks → {cikti}  {N / SR:.1f} sn  {olc.integrated_loudness(miks.T):.1f} LUFS  tepe {20 * np.log10(np.max(np.abs(miks))):.1f} dBFS")


if __name__ == "__main__":
    main()
