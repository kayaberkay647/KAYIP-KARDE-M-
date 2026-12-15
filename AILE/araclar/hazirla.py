# Ortak hazırlık: araclar/ayar.py (veri) → ses/kaynak_kisa.wav + veri/zaman.json
import json, subprocess, numpy as np, sys
sys.path.insert(0, 'araclar')
from soz import kelimeler
import ayar as A
FPS = 30
KES = getattr(A, 'KES', []); BAS = getattr(A, 'BAS', 0.0); SON = A.SON; EK = getattr(A, 'EK', 0.0)
def kay(t):
    c = BAS
    for a, b in KES:
        if t >= b: c += b - a
        elif t > a: return a - c
    return t - c
seg, s0 = [], BAS
for a, b in KES: seg.append((s0, a)); s0 = b
seg.append((s0, SON))
fc = []
for i, (a, b) in enumerate(seg):
    f = f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS'
    f += ',afade=t=in:d=' + ('0.08' if i == 0 else '0.1')
    f += f',afade=t=out:st={b - a - 0.12:.2f}:d=0.12' if i < len(seg) - 1 else f',afade=t=out:st={b - a - 0.4:.2f}:d=0.4'
    fc.append(f + f'[p{i}]')
tail = f',apad=pad_dur={EK}' if EK > 0 else ''
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[p{i}]' for i in range(len(seg))) + f'concat=n={len(seg)}:v=0:a=1{tail}[o]', '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
CUM = A.CUM
ham = kelimeler('ses/kaynak.wav', CUM)
kel = [{'k': w['k'], 'a': round(kay(w['a']), 3), 'b': round(kay(w['b']), 3)} for w in ham]
CEKIM = [(round(kay(a), 3), ad) for a, ad in A.CEKIM]
grup, i = [], 0
for a, b, m in CUM:
    n = len(m.split()); ws = kel[i:i + n]; i += n
    grup.append({'m': [w['k'] for w in ws], 'a': ws[0]['a'], 'b': ws[-1]['b']})
P = '.,?!:;"\'…'
for j, g in enumerate(grup):
    sonraki = grup[j + 1]['a'] if j + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 0.5)
    g['sari'] = [x.lower().strip(P) in A.SARI for x in g['m']]
KON = [(round(kay(a), 3), round(kay(b), 3), k) for a, b, k in A.KON_K]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[k + 1][0] if k + 1 < len(CEKIM) else TOPLAM)} for k, (a, ad) in enumerate(CEKIM)]
cek[0]['a'] = 0.0
ham2 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak_kisa.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham2, np.int16).astype(np.float32) / 32768
n = int(TOPLAM * FPS); hop = 16000 // FPS
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(n)])
maske = np.zeros(n)
for w in kel: maske[int(w['a'] * FPS):int(w['b'] * FPS) + 1] = 1
v = rms * maske
ref = np.percentile(v[maske > 0], 92)
z = np.convolve(np.clip(v / ref, 0, 1) ** 0.8, [0.25, 0.5, 0.25], 'same')
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': [[a, b, k] for a, b, k in KON]},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim, toplam', TOPLAM)
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
print([(c['ad'], c['a'], round(c['b'] - c['a'], 2)) for c in cek])
