# Kısa bülbül ötüşü sentezi → ses/kus1.wav, ses/kus2.wav (ıslık benzeri tiz cıvıltı + tril)
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(7)

def ton(f0, f1, d, a=1.0, vib=0.0):
    n = int(d * SR); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n) * (1 + vib * np.sin(2 * np.pi * 38 * t))
    faz = 2 * np.pi * np.cumsum(f) / SR
    zarf = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return a * zarf * (np.sin(faz) + 0.18 * np.sin(2 * faz))

def sus(d): return np.zeros(int(d * SR))

def ifade(tohum):
    r = np.random.default_rng(tohum); par = []
    for _ in range(2):   # iki net "tü" sesi
        f = r.uniform(2600, 3000); par += [ton(f, f * 1.08, 0.07, 0.8), sus(0.05)]
    for i in range(7):   # hızlı tril
        f = r.uniform(3400, 3800); par += [ton(f, f + 1700, 0.028, 0.9), sus(0.018)]
    f = r.uniform(4200, 4600); par += [sus(0.04), ton(f, f - 1500, 0.16, 1.0, vib=0.03)]   # iniş
    x = np.concatenate(par)
    return x / np.max(np.abs(x)) * 0.5

for i, tohum in enumerate([3, 11], 1):
    x = ifade(tohum)
    y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(f'ses/kus{i}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
    print(f'ses/kus{i}.wav', round(len(x) / SR, 2), 's')
