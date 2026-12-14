# Kaynak ses (kahkaha payı kısaltılmış) + yazı dökümü → ses/kaynak_kisa.wav + veri/zaman.json
import json, subprocess, numpy as np
FPS = 30
KES = [(20.35, 21.30)]   # kahkaha payı çıkarılır (kaynak saniyesi)
SON = 24.17
def kay(t):
    c = 0.0
    for a, b in KES:
        if t >= b: c += b - a
        elif t > a: return a - c
    return t - c
seg, s0 = [], 0.0
for a, b in KES: seg.append((s0, a)); s0 = b
seg.append((s0, SON))
fc = []
for i, (a, b) in enumerate(seg):
    f = f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS'
    if i > 0: f += ',afade=t=in:d=0.15'
    f += f',afade=t=out:st={b - a - 0.3:.2f}:d=0.3' if i < len(seg) - 1 else f',afade=t=out:st={b - a - 0.35:.2f}:d=0.35'
    fc.append(f + f'[p{i}]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[p{i}]' for i in range(len(seg))) + f'concat=n={len(seg)}:v=0:a=1[o]', '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word' and w['start'] < SON and not (w['text'] == 'akşam' and 14.0 < w['start'] < 14.6)]
kel = [{'k': w['text'], 'a': round(kay(w['start']), 3), 'b': round(kay(w['end']), 3)} for w in ws]
ENUZUN = 40
ZORLA = set()
SARI = {'ruhu', 'sinek', 'kelebek', 'kocayı', 'dolanıyor', 'eteğin', 'giriyor', 'aşağıya', 'çiçek', 'kokusundan', 'vazgeçmiyorsun', 'bilecektin', 'kıymetini'}
CEKIM = [(0.00, 'mezar'), (1.90, 'ev'), (4.55, 'cenaze'), (6.40, 'zaman'), (7.70, 'oturma'), (9.30, 'dolan'), (11.40, 'giriyor'), (13.40, 'bakiyor'),
         (15.50, 'aksam'), (17.35, 'cicek'), (18.80, 'isaret'), (20.35, 'sagken'), (23.35, 'son')]
CEKIM = [(round(kay(a), 3), ad) for a, ad in CEKIM]
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > ENUZUN or w['a'] - cur[-1]['b'] > 0.7 or round(w['a'], 2) in ZORLA): bitir()
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i in range(len(grup) - 1, 0, -1):
    if grup[i]['b'] - grup[i]['a'] < 0.3: grup[i - 1]['m'] += grup[i]['m']; grup[i - 1]['b'] = grup[i]['b']; del grup[i]
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]
_k = [(15.50, 20.20, 'TEYZE'), (21.50, 23.80, 'TEYZE')]
KON = [(round(kay(a), 3), round(kay(b), 3), k) for a, b, k in _k]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]
ham = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak_kisa.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham, np.int16).astype(np.float32) / 32768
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
print([(c['ad'], round(c['a'], 2)) for c in cek])
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
