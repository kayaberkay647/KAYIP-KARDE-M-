# Neşeli çocuk müziği (özgün, ksilofon + bas + davul) ve çizgi film efektleri → ses/muzik.wav, ses/efekt/*.wav
import json, wave, numpy as np
SR = 44100
Z = json.load(open('veri/zaman.json')); C = {c['ad']: c['a'] for c in Z['cekim']}; T = Z['toplam']
rng = np.random.default_rng(7)

def yaz(ad, x):
    x = np.clip(x / max(1e-9, np.max(np.abs(x))) * 0.89, -1, 1)
    if x.ndim == 1: x = np.stack([x, x], 1)
    with wave.open(ad, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def nota(n):   # 'C5' → Hz
    ad = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    return 440 * 2 ** ((ad[n[0]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def zarf(n, a=0.004, d=0.25):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def ksilofon(f, sure=0.5):
    n = int(sure * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.04) + 0.15 * np.sin(2 * np.pi * f * 3 * t)) * zarf(n, 0.002, 0.22)
def pluk(f, sure=0.35):
    n = int(sure * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 7))
    return s * zarf(n, 0.003, 0.12)
def bas(f, sure=0.3):
    n = int(sure * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * zarf(n, 0.005, 0.18)
def kick():
    n = int(0.25 * SR); t = np.arange(n) / SR; f = 50 + 110 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
def gurultu(n, d, renk=0.0):
    x = rng.standard_normal(n)
    if renk: x = np.convolve(x, np.ones(int(renk)) / renk, 'same')
    return x * np.exp(-np.arange(n) / SR / d)
def ekle(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g

# ---------- müzik ----------
BPM = 126; B = 60 / BPM; BAR = 4 * B
AKOR = [['C3', 'E4', 'G4', 'C5'], ['G2', 'D4', 'G4', 'B4'], ['A2', 'C4', 'E4', 'A4'], ['F2', 'C4', 'F4', 'A4']]
MA = [['E5', 0, 'G5', 0, 'A5', 'G5', 'E5', 0], ['D5', 0, 'G5', 0, 'B5', 'A5', 'G5', 0], ['C5', 0, 'E5', 0, 'A5', 'G5', 'E5', 0], ['F5', 0, 'A5', 0, 'G5', 'F5', 'E5', 'D5']]
MB = [['G5', 'G5', 'E5', 0, 'G5', 'G5', 'E5', 0], ['B5', 0, 'A5', 0, 'G5', 0, 'D5', 0], ['A5', 'A5', 'E5', 0, 'A5', 'B5', 'C6', 0], ['A5', 0, 'G5', 0, 'F5', 0, 'E5', 0]]
n = int((T + 1) * SR); M = np.zeros(n)
kac, sakin, mutlu = C['kac'], C['fark'], C['saril']
bar = 0
while bar * BAR < T:
    t0 = bar * BAR; i = bar % 4; ak = AKOR[i]
    kosu = kac - 0.2 <= t0 < sakin - 0.3
    yumusak = sakin - 0.3 <= t0 < mutlu - 0.4
    mel = (MA if (bar // 4) % 2 == 0 else MB)[i]
    for k, nn in enumerate(mel):
        if nn: ekle(M, ksilofon(nota(nn)), t0 + k * B / 2, 0.42 if not yumusak else 0.3)
    if not yumusak:
        for b in range(4):   # bas: kök + oktav zıplaması
            ekle(M, bas(nota(ak[0])), t0 + b * B, 0.55); ekle(M, bas(nota(ak[0]) * 2, 0.15), t0 + b * B + B / 2, 0.25)
        for b in range(4):   # ukulele vuruşu (ara vuruşlar)
            for j, nn in enumerate(ak[1:]): ekle(M, pluk(nota(nn)), t0 + b * B + B / 2 + j * 0.012, 0.16)
        for b in range(4):
            ekle(M, kick(), t0 + b * B, 0.6 if (b % 2 == 0 or kosu) else 0.0)
            if b % 2 == 1: ekle(M, gurultu(int(0.18 * SR), 0.05, 3), t0 + b * B, 0.32)   # el çırpma
            for h in range(2 if not kosu else 4):   # çalkalayıcı
                ekle(M, gurultu(int(0.05 * SR), 0.012), t0 + b * B + h * B / (2 if not kosu else 4), 0.07)
    else:
        for j, nn in enumerate(ak[1:]): ekle(M, pluk(nota(nn), 1.2), t0 + j * 0.03, 0.2)
    bar += 1
# son akor
ekle(M, sum(ksilofon(nota(x), 1.6) for x in ['C5', 'E5', 'G5', 'C6']), T - 1.3, 0.35)
son = int((T + 0.4) * SR); M = M[:son]; M[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
yaz('ses/muzik.wav', M)

# ---------- efektler ----------
def sweep(f0, f1, sure, vib=0.0, dalga='sin'):
    n = int(sure * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / sure) * (1 + vib * np.sin(2 * np.pi * 14 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if dalga == 'sin' else np.sign(np.sin(ph)) * 0.5 + 0.5 * np.sin(ph)
    return s * np.minimum(1, t / 0.01) * np.minimum(1, (sure - t) / 0.05)
yaz('ses/efekt/boing.wav', sweep(150, 520, 0.38, 0.06) * np.exp(-np.arange(int(0.38 * SR)) / SR / 0.25))
p = sweep(1200, 260, 0.08); yaz('ses/efekt/pop.wav', np.concatenate([p, np.zeros(2000)]))
sp = np.zeros(int(0.5 * SR)); ekle(sp, gurultu(int(0.3 * SR), 0.06, 12), 0, 1.0); ekle(sp, kick(), 0, 1.4); yaz('ses/efekt/splat.wav', sp)
pr = np.zeros(int(0.9 * SR))
for k, nn in enumerate(['C7', 'E7', 'G7', 'C8', 'E7', 'G7']): ekle(pr, ksilofon(nota(nn), 0.4), k * 0.07, 1 - k * 0.1)
yaz('ses/efekt/parilti.wav', pr)
yaz('ses/efekt/buyume.wav', sweep(320, 1500, 1.4, 0.025))
yaz('ses/efekt/kuculme.wav', sweep(1500, 300, 0.9, 0.025))
bk = np.zeros(int(0.6 * SR)); ekle(bk, bas(120, 0.2), 0, 1); ekle(bk, gurultu(int(0.08 * SR), 0.02, 4), 0, 0.6)
for k, nn in enumerate(['G6', 'C7', 'G6', 'C7']): ekle(bk, ksilofon(nota(nn), 0.2), 0.15 + k * 0.09, 0.4)
yaz('ses/efekt/bonk.wav', bk)
tr = np.zeros(int(2.4 * SR))   # komik "va-va-vaa" (erime)
for k, (nn, s) in enumerate([('B3', 0.38), ('A3', 0.38), ('G3', 0.38), ('F3', 1.1)]):
    f = nota(nn); ekle(tr, sweep(f * 1.02, f * 0.97, s, 0.03 if k == 3 else 0.0, 'kare') * np.minimum(1, np.arange(int(s * SR)) / SR / 0.03), k * 0.42, 0.5)
yaz('ses/efekt/eriyor.wav', tr)
ky = np.zeros(int(0.8 * SR))   # kaydırak ıslığı
ekle(ky, sweep(1400, 380, 0.8, 0.02), 0, 0.7); yaz('ses/efekt/kaydirak.wav', ky)
print('tamam', round(T, 2), 'sn müzik')
