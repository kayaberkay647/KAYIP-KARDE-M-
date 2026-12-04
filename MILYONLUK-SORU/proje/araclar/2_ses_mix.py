# -*- coding: utf-8 -*-
"""
MİLYONLUK SORU — 1. Bölüm
Adım 2: Diyalog + ElevenLabs efekt/müzik + sentez (kalp atışı, stüdyo uğultusu) → bölüm sesi.

Girdi : ses/diyalog_yerlesim.json + ses/diyalog/islenmis/*.wav  (1_diyalog_uret.py)
        ses/sfx/*.mp3                                            (0b_efekt_uret.py)
Çıktı : ses/bolum_01_ses.wav / .flac  (48 kHz, stereo, tam 150.000 sn, -14 LUFS, tepe ≤ -2.5 dBFS)
        ses/katman/katman_{diyalog,efekt,muzik,ortam}.wav

Efekt zamanları animasyondaki görsel anlarla eşleşir (animasyon/js/sahneler.js).
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
SURE = 150.0
N = int(SURE * SR)
RNG = np.random.default_rng(2026)
HEDEF_LUFS = -14.0


def db(x): return 10 ** (x / 20)
def bos(): return np.zeros((2, N))
def filt(x, tip, f, sira=2):
    f = [v / (SR / 2) for v in f] if isinstance(f, (list, tuple)) else f / (SR / 2)
    b, a = signal.butter(sira, f, tip); return signal.lfilter(b, a, x)


def ekle(hedef, x, t, kazanc_db=0.0, pan=0.0):
    """Mono ya da stereo sesi t saniyesine yerleştirir. pan: -1 sol, +1 sağ."""
    i = int(round(t * SR)); g = db(kazanc_db)
    if x.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2); r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
        x = np.vstack([x * l, x * r])
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i)
    if n > 0: hedef[:, i:i + n] += x[:, :n] * g


_SFX = {}
def sfx(ad):
    """ses/sfx/<ad>.mp3 → 48 kHz stereo, etkin bölgesi -20 dBFS RMS'e normalize."""
    if ad in _SFX: return _SFX[ad]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(KOK, "ses", "sfx", ad + ".mp3"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64)
    m = np.abs(x).max(axis=0)
    env = np.convolve(m, np.ones(2400) / 2400, "same")
    aktif = x[:, env > env.max() * 0.1]
    rms = np.sqrt(np.mean(aktif ** 2)) if aktif.size else 1e-3
    _SFX[ad] = x * (db(-20) / (rms + 1e-12))
    return _SFX[ad]


def kirp(x, bas=0.0, son=None, gir=0.0, cik=0.0):
    """Parça kesimi + giriş/çıkış yumuşatması (sn)."""
    i = int(bas * SR); j = x.shape[1] if son is None else min(x.shape[1], int(son * SR))
    y = x[:, i:j].copy(); n = y.shape[1]
    if gir > 0: a = min(n, int(gir * SR)); y[:, :a] *= np.linspace(0, 1, a)
    if cik > 0: a = min(n, int(cik * SR)); y[:, n - a:] *= np.linspace(1, 0, a) ** 1.5
    return y


def dongu(ad, sure, capraz=1.5):
    """Müzik parçasını çapraz geçişle döngüler (sure sn uzunluğunda)."""
    x = sfx(ad); L = x.shape[1]; c = int(capraz * SR); hedef = int(sure * SR)
    out = np.zeros((2, hedef + L)); i = 0
    while i < hedef:
        y = x.copy()
        if i > 0: y[:, :c] *= np.linspace(0, 1, c)
        y[:, -c:] *= np.linspace(1, 0, c)
        out[:, i:i + L] += y; i += L - c
    return out[:, :hedef]


def egri(noktalar):
    """[(t, dB), ...] → kare başına doğrusal kazanç eğrisi (tüm bölüm)."""
    t = np.arange(N) / SR; ts, ds = zip(*noktalar)
    return db(np.interp(t, ts, ds))


# ======================= DİYALOG =======================
def diyalog():
    D = bos(); zarf_ = np.zeros(N)
    yer = json.load(open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), encoding="utf-8"))
    PAN = {"TARIK": -0.12, "HASAN": 0.12, "ZEYNEP": 0.0}
    for r in yer:
        x, sr = sf.read(os.path.join(KOK, "ses", "diyalog", "islenmis", r["dosya"]))
        assert sr == SR
        if x.ndim > 1: x = x.mean(axis=1)
        aktif = x[np.abs(x) > 0.01]
        rms = np.sqrt(np.mean(aktif ** 2)) if len(aktif) else 0.1
        hedef = {"dis_ses": -19, "seyirci": -22, "hatira": -21}.get(r["ortam"], -20)
        ekle(D, x * db(hedef) / (rms + 1e-9), r["t"], 0, PAN.get(r["kim"], 0) if r["ortam"] == "studyo" else 0)
        i = int(r["t"] * SR); n = min(len(x), N - i)
        zarf_[i:i + n] = np.maximum(zarf_[i:i + n], np.abs(x[:n]) > 0.02)
    w = int(0.35 * SR)
    zarf_ = np.convolve(zarf_, np.ones(w) / w, "same")
    return D, np.clip(zarf_ * 1.6, 0, 1)


# ======================= EFEKTLER =======================
# (zaman, ad, kazanç dB, pan, kesim) — kesim: (son_sn_göreli, çıkış_sn) ya da None
EFEKTLER = [
    (0.40, "spot", 0, 0.25, None),
    (5.45, "jenerik_vurus", 3, 0, None),                   # ışıklar + logo (5.6)
    (7.95, "alkis_buyuk", -5, 0, (4.4, 1.6)),              # Tarık sahneye
    (15.8, "alkis_buyuk", -3, 0, (4.5, 1.0)),              # Hasan girer
    (17.05, "sendeleme", 6, 0.3, None),                    # basamakta sendeler (17.3)
    (17.6, "gulus_hafif", 0, 0, None),
    (29.85, "gulus", -1, 0, None),                         # seyirci güler
    (40.8, "alkis_kisa", -3, 0, None),                     # Zeynep'in pankartı
    (44.9, "soru_gelis", -3, 0, None),                     # soru 1 paneli
    (52.85, "kilit", -7, 0, (1.2, 0.3)),                   # C mor
    (53.6, "ding_dogru", 1, 0, None),                      # C yeşil
    (54.28, "merdiven", -3, 0.2, None),                    # merdiven 1 basamak
    (54.95, "vuus", -9, 0, None), (55.0, "soru_gelis", -10, 0, None),
    (57.45, "ding_dogru", -1, 0, None), (57.55, "merdiven", -5, 0.2, None),
    (58.35, "vuus", -9, 0, None),
    (60.95, "ding_dogru", -1, 0, None), (61.05, "merdiven", -5, 0.2, None),
    (61.75, "vuus", -9, 0, None),
    (64.25, "kilit", -9, 0, (0.6, 0.2)), (64.5, "ding_dogru", 0, 0, None),
    (64.7, "yumruk_masa", 8, 0.15, None),                  # yumruk masaya
    (64.95, "alkis_buyuk", -4, 0, (1.9, 0.35)),            # ışık kararınca kesilir
    (66.75, "isik_karar", -4, 0, None),                    # ışıklar kararır
    (75.3, "soru_gelis", -1, 0, None),                     # baraj sorusu
    (81.55, "gulus_hafif", -2, 0, None),
    (88.45, "joker_tik", -4, -0.3, None),                  # jokerler parlar
    (90.85, "joker_tik", 1, -0.3, None),                   # yarı yarıya seçildi
    (94.22, "vuus", 0, 0, None),                           # A ve D silinir
    (107.85, "hatira_gir", -2, 0, None),                   # hatıraya geçiş
    (114.4, "hatira_cik", -2, 0, None),
    (123.25, "kilit", -1, 0, None),                        # C kilitlendi
    (126.95, "ooo", -2, 0, None),                          # seyirci "ooo"
    (141.38, "flas", 1, 0, None),                          # beyaz flaş (142.4)
    (142.5, "bitis_vurus", 1, 0, None),
]


def kalp_atisi():
    """129.0–141.3 arası hızlanan kalp atışı (lub-dub)."""
    y = np.zeros(N); t = 129.0
    while t < 141.25:
        k = (t - 129.0) / 12.3
        bpm = 64 + 54 * k ** 1.4; guc = 0.55 + 0.45 * k
        for ofs, f0, g in [(0.0, 52, 1.0), (0.16, 46, 0.7)]:
            n = int(0.22 * SR); tt = np.arange(n) / SR
            dalga = np.sin(2 * np.pi * (f0 * tt + 18 * (1 - np.exp(-tt * 30)) / 30)) * np.exp(-tt * 18)
            dalga += 0.25 * np.sin(2 * np.pi * f0 * 2 * tt) * np.exp(-tt * 30)
            i = int((t + ofs) * SR); m = min(n, N - i)
            y[i:i + m] += dalga[:m] * g * guc
        t += 60.0 / bpm
    y = filt(y, "low", 180, 2)
    return np.vstack([y, y]) / (np.max(np.abs(y)) + 1e-9) * db(-9)


def studyo_ugultusu():
    """Stüdyo/seyirci uğultusu: bant geçiren pembe gürültü, yavaş dalgalanma."""
    w = RNG.standard_normal((2, N))
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    p = signal.lfilter(b, a, w, axis=1)
    p = filt(p, "band", [180, 2200], 2)
    t = np.arange(N) / SR
    p *= 1 + 0.25 * np.sin(2 * np.pi * 0.13 * t)[None, :]
    p /= np.std(p) + 1e-9
    # açılışta yok; stüdyo açılınca gelir; gerilimde kısılır; hatırada yok; bitiş kartında yok
    seviye = egri([(0, -80), (5.6, -80), (6.2, -40), (66.8, -40), (67.6, -47), (107.9, -47), (108.6, -80), (114.8, -80), (115.3, -47), (129, -50), (141.3, -56), (142.4, -80), (150, -80)])
    return p * seviye[None, :]


def efektler():
    E = bos()
    for t, ad, g, pan, kes in EFEKTLER:
        x = sfx(ad)
        if kes: x = kirp(x, 0, kes[0], 0, kes[1])
        if pan:
            x = x.copy(); x[0] *= np.sqrt(1 - max(0, pan)); x[1] *= np.sqrt(1 + min(0, pan))
        ekle(E, x, t, g)
    E += kalp_atisi()
    return E


# ======================= MÜZİK =======================
def muzik(dz):
    M = bos()
    # 0–5.6: karanlık açılış — gerilim altlığının başı, çok alçak
    ekle(M, kirp(sfx("muzik_gerilim"), 0, 5.9, 1.2, 0.5), 0.0, -12)
    # 5.4–17.4: jenerik (tema), Tarık konuşurken bastırılır
    ekle(M, kirp(sfx("muzik_jenerik"), 0, 12.0, 0.05, 1.8), 5.4, -1)
    # 16.5–66.8: hafif fon müziği (döngü), ışıklar kararınca kesilir
    ekle(M, kirp(dongu("muzik_fon", 50.6), 0, None, 1.5, 0.35), 16.5, -8)
    # 66.8–108.6 ve 114.8–141.3: gerilim altlığı (hatırada susar; ikinci bölüm parçanın ortasından, daha yoğun yerden başlar)
    ekle(M, kirp(sfx("muzik_gerilim"), 0, 42.2, 0.8, 0.9), 66.8, -7)
    G2 = kirp(sfx("muzik_gerilim"), 30.0, 56.6, 1.0, 0.5)
    t = np.arange(G2.shape[1]) / SR + 114.8
    ekle(M, G2 * np.interp(t, [114.8, 128.5, 140.8], [1, 1, 1.35])[None, :], 114.8, -7)
    # 108.4–115.2: hatıra piyanosu
    ekle(M, kirp(sfx("muzik_hatira"), 0, 6.8, 0.6, 1.2), 108.4, -5)
    # 145.0–150: bitiş kartında tema yankısı
    ekle(M, kirp(sfx("muzik_jenerik"), 0, 4.9, 0.6, 1.8), 145.0, -12)
    # diyalog altında bastırma (ducking): konuşurken -9 dB
    duck = db(-9 * dz)
    w = int(0.08 * SR); duck = np.convolve(duck, np.ones(w) / w, "same")
    return M * duck[None, :]


def main():
    import pyloudnorm as pyln
    from scipy.ndimage import minimum_filter1d
    os.makedirs(os.path.join(KOK, "ses", "katman"), exist_ok=True)
    print("diyalog…"); D, dz = diyalog()
    print("efektler…"); E = efektler()
    print("müzik…"); M = muzik(dz)
    print("stüdyo uğultusu…"); O = studyo_ugultusu()
    # efektler de diyalog altında hafifçe (-3 dB) çekilir; kalp atışı ve vuruşlar hariç tutulmaz (az etki)
    E *= db(-3 * dz)[None, :]
    mix = D + E + M + O
    mix[:, -int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    meter = pyln.Meter(SR)
    for ad, x in [("diyalog", D), ("efekt", E), ("muzik", M), ("ortam", O)]:
        try: print(f"  katman {ad:8s} {meter.integrated_loudness(x.T):6.1f} LUFS")
        except Exception: pass
    lufs = meter.integrated_loudness(mix.T); kaz = HEDEF_LUFS - lufs
    for _ in range(4):   # kazanç + yumuşak tepe sınırlayıcı (-2.5 dBFS; AAC sonrası gerçek tepe ≈ -1.4 dBTP), hedefe yakınsa
        y = mix * db(kaz)
        env = np.max(np.abs(y), axis=0); g = np.minimum(1.0, db(-2.5) / (env + 1e-12))
        w = int(0.006 * SR); g = minimum_filter1d(g, w); g = np.convolve(g, np.hanning(w) / np.hanning(w).sum(), "same")
        y = y * np.minimum(1.0, g)[None, :]
        kaz += HEDEF_LUFS - meter.integrated_loudness(y.T)
    y = np.clip(y, -db(-2.0), db(-2.0))
    print(f"LUFS önce {lufs:.1f} → sonra {meter.integrated_loudness(y.T):.1f}, tepe {20 * np.log10(np.max(np.abs(y))):.2f} dBFS")
    for ad, x in [("diyalog", D), ("efekt", E), ("muzik", M), ("ortam", O)]:
        sf.write(os.path.join(KOK, "ses", "katman", f"katman_{ad}.wav"), (x * db(kaz)).T.astype(np.float32), SR, subtype="FLOAT")
    sf.write(os.path.join(KOK, "ses", "bolum_01_ses.wav"), y.T.astype(np.float32), SR, subtype="PCM_24")
    sf.write(os.path.join(KOK, "ses", "bolum_01_ses.flac"), y.T.astype(np.float32), SR, subtype="PCM_24")
    print("Tamam → ses/bolum_01_ses.wav", y.shape[1] / SR, "sn")


if __name__ == "__main__":
    main()
