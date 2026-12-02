# -*- coding: utf-8 -*-
"""
MERDİVENDEKİ YAĞ — 1. Bölüm
Adım 1: ElevenLabs kayıtlarını işler, bölümün zaman çizelgesini kurar, dudak senkronu + altyazı üretir.

Zaman çizelgesi bolum01.json'daki akıştan kurulur: her replik bir önceki öğenin bitişinden "once" saniye sonra
başlar; "bosluk" öğeleri (sessiz çekimler) verilen süre kadar yer kaplar. Böylece çekimler gerçek replik
sürelerine göre kendiliğinden hizalanır.

Çıktılar
  ses/diyalog/islenmis/Lxx_KIM.wav   → işlenmiş replik (48 kHz)
  ses/diyalog_yerlesim.json          → repliklerin başlama saniyeleri (mix betiği okur)
  animasyon/veri/zaman.js            → her öğenin başlangıç/bitişi + toplam süre (sahneler okur)
  animasyon/veri/diyalog.js          → altyazı + dudak senkronu
  altyazi/merdivendeki_yag_bolum_01.srt

Kullanım:  python3 1_diyalog_uret.py
Gerekenler: numpy scipy soundfile ; ffmpeg
"""
import json, os, subprocess, math
import numpy as np
import soundfile as sf
from scipy import signal

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SENARYO = json.load(open(os.path.join(KOK, "bolum01.json"), encoding="utf-8"))
ELEVEN = os.path.join(KOK, "ses", "diyalog", "elevenlabs")
ISL = os.path.join(KOK, "ses", "diyalog", "islenmis")
SR, FPS = 48000, 30
NEHIR_PERDE = 1.12          # Gökçe Deniz → çocuk sesi: perde + formant ~2 yarım ton yukarı (küçük ses yolu)

# Replik → mekân akustiği (iç ses kuru ve yakın kalır)
MEKAN = {}
for a, b, m in [(1, 14, "hol"), (19, 29, "yatak"), (30, 36, "yemek"), (37, 43, "hol_gunduz")]:
    for i in range(a, b + 1): MEKAN[f"L{i:02d}"] = m
# Merdivenin tepesinden konuşanlar biraz uzak
UZAK = {"L05": 0.35, "L07": 0.2, "L08": 0.3, "L11": 0.3}

def oku(yol):
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, dtype=np.float32).astype(np.float64)

def kirp(x, esik=0.006, pay_on=0.05, pay_son=0.12):
    e = np.abs(x) > esik
    if not e.any(): return x
    a = max(0, int(np.argmax(e)) - int(pay_on * SR)); b = min(len(x), len(x) - int(np.argmax(e[::-1])) + int(pay_son * SR))
    y = x[a:b].copy(); n = int(0.01 * SR)
    y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    return y

def filtre(x, tip, f, sira=2):
    b, a = signal.butter(sira, np.array(f) / (SR / 2), tip); return signal.lfilter(b, a, x)

def yanki_ir(sure, sonum, parlak=0.5, tohum=1):
    rng = np.random.default_rng(tohum)
    n = int(sure * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 6.9 / sonum)
    b, a = signal.butter(1, (1500 + 7000 * parlak) / (SR / 2), "low"); ir = signal.lfilter(b, a, ir)
    ir[: int(0.01 * SR)] = 0                                    # ön gecikme
    return ir / np.sqrt(np.sum(ir ** 2))

def yanki(x, ir, islak):
    w = signal.fftconvolve(x, ir)
    y = np.zeros(len(w)); y[: len(x)] += x
    return y + w * islak

def perde_kaydir(x, oran):
    n = int(len(x) / oran); return np.interp(np.arange(n) * oran, np.arange(len(x)), x)

ODA = {"hol": (1.6, 1.15, 0.35, 3, 0.16), "hol_gunduz": (1.4, 0.95, 0.4, 3, 0.13), "yatak": (0.7, 0.35, 0.45, 5, 0.07), "yemek": (0.9, 0.55, 0.45, 7, 0.1)}

def isle(x, r):
    if r["kim"] == "NEHIR": x = perde_kaydir(x, NEHIR_PERDE)
    if r["ic"]:   # iç ses: yakın, sıcak, çok hafif yankı (konuşmadan ayrılsın)
        y = filtre(x, "high", 90)
        y = yanki(y, yanki_ir(0.6, 0.3, 0.55, 21), 0.06)
        return y
    sure, sonum, parlak, tohum, islak = ODA[MEKAN.get(r["id"], "hol")]
    u = UZAK.get(r["id"], 0)
    y = filtre(x, "high", 110)
    if u: y = filtre(y, "low", 9000 - 4000 * u) * (1 - 0.25 * u)
    return yanki(y, yanki_ir(sure, sonum, parlak, tohum), islak + u * 0.15)

# --- dudak senkronu ---------------------------------------------------------
UNLU = set("aeıioöuüâîû")
def harf_viseme(h):
    h = h.lower()
    if h in "aâ": return "A"
    if h in "ei": return "E"
    if h in "ıî": return "I"
    if h in "oö": return "O"
    if h in "uüû": return "U"
    if h in "mbp": return "M"
    if h in "fv": return "F"
    if h in "şçcj": return "S"
    return "C"

def visemler(x, metin):
    """Kelimeleri konuşma bölgelerine (enerjiye göre) yayar, harf harf ağız şekli verir."""
    kel = [k for k in metin.replace("...", " ").replace('"', " ").split() if any(c.isalpha() for c in k)]
    hop = SR // 100
    e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)])
    aktif = e > max(0.012, np.percentile(e, 60) * 0.25)
    # konuşma süresini aktif çerçevelere oranla dağıt
    kum = np.cumsum(aktif); top = kum[-1] if len(kum) else 1
    uz = np.array([sum(1.6 if c.lower() in UNLU else 1 for c in k if c.isalpha()) for k in kel], float)
    sinir = np.concatenate([[0], np.cumsum(uz) / uz.sum()]) * top
    out = []
    for i, k in enumerate(kel):
        a = int(np.searchsorted(kum, sinir[i] + 0.5)); b = int(np.searchsorted(kum, sinir[i + 1]))
        ta, tb = a * hop / SR, max(a + 1, b) * hop / SR
        harf = [c for c in k if c.isalpha()]
        w = np.array([1.5 if c.lower() in UNLU else 0.8 for c in harf]); w /= w.sum()
        t = ta
        for c, ww in zip(harf, w): out.append((t, t + ww * (tb - ta), harf_viseme(c))); t += ww * (tb - ta)
    return out

def main():
    os.makedirs(ISL, exist_ok=True)
    zaman, yerlesim, js, srt = {}, [], [], []
    t = 0.0
    for r in SENARYO["akis"]:
        if "bosluk" in r:
            zaman[r["id"]] = dict(bas=round(t, 3), son=round(t + r["bosluk"], 3)); t += r["bosluk"]; continue
        x = kirp(oku(os.path.join(ELEVEN, r["id"] + ".mp3")))
        kuru = perde_kaydir(x, NEHIR_PERDE) if r["kim"] == "NEHIR" else x
        y = isle(x, r)
        # replik başına yükseklik eşitleme: konuşma -20, iç ses -21, fısıltı -23 LUFS
        import pyloudnorm as pyln
        hedef = -23.0 if "whisper" in r["etiket"] else (-21.0 if r["ic"] else -20.0)
        try: y = pyln.normalize.loudness(y, pyln.Meter(SR, block_size=0.2).integrated_loudness(y), hedef)
        except Exception: pass
        tepe = np.max(np.abs(y)); y = y * (0.95 / tepe if tepe > 0.95 else 1)
        dosya = f'{r["id"]}_{r["kim"]}.wav'
        sf.write(os.path.join(ISL, dosya), y.astype(np.float32), SR, subtype="PCM_24")
        bas = t + r.get("once", 0.3)
        e = np.abs(kuru) > 0.01
        konusma_a = np.argmax(e) / SR if e.any() else 0
        konusma_b = (len(kuru) - np.argmax(e[::-1])) / SR if e.any() else len(kuru) / SR
        son = bas + konusma_b
        zaman[r["id"]] = dict(bas=round(bas + konusma_a, 3), son=round(son, 3))
        yerlesim.append(dict(id=r["id"], kim=r["kim"], dosya=dosya, t=round(bas, 3), ic=r["ic"]))
        kayit = dict(id=r["id"], kim=r["kim"], ic=r["ic"], t=round(bas, 3), bas=round(bas + konusma_a, 3), son=round(son, 3), metin=r["metin"])
        if not r["ic"]:
            hop = SR // FPS; nk = int(math.ceil(len(kuru) / hop))
            rms = np.array([np.sqrt(np.mean(kuru[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(kuru) else 0 for i in range(nk)])
            ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
            acik = np.convolve(np.clip((rms / ref) ** 0.75 * 1.05, 0, 1), [0.25, 0.5, 0.25], "same")
            vis = visemler(kuru, r["metin"])
            sekil = []
            for i in range(nk):
                tt = (i + 0.5) / FPS; s = next((v for a, b, v in vis if a <= tt < b), "X"); sekil.append(s)
                if s == "M": acik[i] *= 0.08
                if s == "X": acik[i] *= 0.5
            kayit.update(agiz="".join(sekil), acik=[int(round(v * 99)) for v in acik])
        js.append(kayit)
        srt.append([bas + konusma_a - 0.05, son + 0.4, r["metin"]])
        print(f'{r["id"]} {r["kim"]:7s} {"iç " if r["ic"] else "   "} {bas + konusma_a:7.2f} → {son:7.2f}  {r["metin"]}')
        t = son
    sure = round(t, 3)
    json.dump(yerlesim, open(os.path.join(KOK, "ses", "diyalog_yerlesim.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    with open(os.path.join(KOK, "animasyon", "veri", "zaman.js"), "w", encoding="utf-8") as f:
        f.write("// 1_diyalog_uret.py tarafından üretildi — elle düzenleme.\n")
        f.write(f"window.ZAMAN = {json.dumps(zaman, ensure_ascii=False)};\nwindow.TOPLAM_SURE = {sure};\n")
    with open(os.path.join(KOK, "animasyon", "veri", "diyalog.js"), "w", encoding="utf-8") as f:
        f.write("// 1_diyalog_uret.py tarafından üretildi — elle düzenleme.\n// acik: kare başına ağız açıklığı (0-99, 30 fps); agiz: kare başına ağız şekli. ic: iç ses (dudak oynamaz).\n")
        f.write("window.DIYALOG = " + json.dumps(js, ensure_ascii=False) + ";\n")
    def zf(s):
        ms = int(round(s * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
    for i in range(len(srt) - 1):
        if srt[i][1] > srt[i + 1][0] - 0.04: srt[i][1] = srt[i + 1][0] - 0.04
    with open(os.path.join(KOK, "altyazi", "merdivendeki_yag_bolum_01.srt"), "w", encoding="utf-8") as f:
        for i, (a, b, m) in enumerate(srt, 1): f.write(f"{i}\n{zf(a)} --> {zf(b)}\n{m}\n\n")
    print(f"Toplam süre: {sure:.2f} sn")

if __name__ == "__main__":
    main()
