# Küçük TV efektleri sentezi → ses/klik.wav (kumanda), ses/parazit.wav (kanal geçişi), ses/tv_kapan.wav
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(5)
def yaz(ad, x):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.6
    with wave.open(ad, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
t = lambda d: np.arange(int(d * SR)) / SR
# kumanda tıkı: çok kısa plastik tık
a = t(0.03); klik = (rng.standard_normal(len(a)) * 0.5 + np.sin(2 * np.pi * 3200 * a)) * np.exp(-a * 260)
yaz('ses/klik.wav', klik)
# parazit: kısa beyaz gürültü (bant geçiren), yumuşak kenar
a = t(0.13); n = rng.standard_normal(len(a)); n = np.convolve(n, np.ones(3) / 3, 'same') - np.convolve(n, np.ones(40) / 40, 'same')
parazit = n * np.sin(np.pi * a / a[-1]) ** 0.5
yaz('ses/parazit.wav', parazit)
# tüplü TV kapanması: tık + inen ince ses + boğuk küt
a = t(0.35); f = 7000 * np.exp(-a * 7) + 900
ince = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 9) * 0.35
kut = np.sin(2 * np.pi * 70 * a) * np.exp(-a * 25) * 0.8
tik = np.zeros_like(a); tik[:len(klik)] = klik
yaz('ses/tv_kapan.wav', ince + kut + tik)
print('tamam')
