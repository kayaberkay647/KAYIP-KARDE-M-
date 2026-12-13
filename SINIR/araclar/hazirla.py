# Kaynak ses (kahkahalar kısaltılmış) + yazı dökümü → ses/kaynak_kisa.wav + veri/zaman.json
import json, subprocess, numpy as np
FPS = 30
# kahkahaların ortası çıkarılır (kaynak saniyesi)
KES = [(13.55, 15.50), (26.35, 28.15), (49.30, 54.00)]
def kay(t):
    c = 0.0
    for a, b in KES:
        if t >= b: c += b - a
        elif t > a: return a - c
    return t - c
fl = ''; son = '0'
parcalar = []; bas = 0.0
for a, b in KES:
    parcalar.append((bas, a)); bas = b
parcalar.append((bas, None))
fc = []
for i, (a, b) in enumerate(parcalar):
    tr = f'atrim={a}' + (f':{b}' if b else '') + ',asetpts=PTS-STARTPTS'
    if i > 0: tr += ',afade=t=in:d=0.12'
    if i < len(parcalar) - 1: tr += f',afade=t=out:st={b - a - 0.5}:d=0.5'
    elif b is None: tr += ',afade=t=out:st=%.2f:d=0.5' % (49.30 - bas + 0.0 if False else 0)
    fc.append(f'[0]{tr}[p{i}]')
fc = [x for x in fc]
n = len(parcalar)
# son parça yalnızca kısa kahkaha kuyruğu: 49.30'da biter
fc[-1] = f'[0]atrim={parcalar[-1][0]}:{KES[-1][0]},asetpts=PTS-STARTPTS,afade=t=in:d=0.12[p{n - 1}]' if KES[-1][1] >= 54 else fc[-1]
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[p{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[o]', '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
# yanlış duyulan sözcükler (kaynak saniyesine göre düzeltme)
DUZT = {23.78: 'yiyorum.', 24.52: 'kıtır', 24.78: 'kıtır', 24.9: 'gidiyor', 28.2: '"Kıtır', 28.58: 'kıtır'}
DUZ = {'Instagram\'dan': 'Instagram\'dan'}
kel = [{'k': DUZT.get(round(w['start'], 2), DUZ.get(w['text'], w['text'])), 'a': round(kay(w['start']), 3), 'b': round(kay(w['end']), 3)} for w in ws]
ENUZUN = 42
ZORLA = set()
SARI = {'sinir', 'küçük', 'yatırıyoruz', 'mutfağa', 'instagram\'dan', 'komik', 'referans', 'skalasını', 'gülmedi', 'badem', 'kıtır', 'sinyali', 'su', 'içme', 'yattım', 'yattı', '"yapma."', '"neyi?"', 'dayanamadım', 'nefes'}
CEKIM = [(0.00, 'sinir'), (4.00, 'oda'), (5.38, 'yatir'), (6.70, 'mutfak'), (8.30, 'cift'), (10.20, 'video'), (12.55, 'gulus'),
         (15.54, 'hanim'), (17.70, 'referans'), (19.55, 'skala'), (21.50, 'gulmedi'), (23.30, 'badem'), (26.30, 'kitir'),
         (30.80, 'sinyal'), (32.15, 'su'), (34.90, 'ses'), (38.40, 'yattim'), (39.90, 'dakika'), (42.40, 'yapma'),
         (44.20, 'neyi'), (45.90, 'nefes'), (47.70, 'son')]
CEKIM = [(round(kay(a), 3), ad) for a, ad in CEKIM]
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > ENUZUN or w['a'] - cur[-1]['b'] > 0.7 or w['a'] in ZORLA): bitir()
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i in range(len(grup) - 1, 0, -1):   # çok kısa altyazıyı öncekine ekle
    if grup[i]['b'] - grup[i]['a'] < 0.25: grup[i - 1]['m'] += grup[i]['m']; grup[i - 1]['b'] = grup[i]['b']; del grup[i]
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]
_k = [(0, 28.15, 'ADAM'), (28.15, 30.1, 'KADIN'), (30.1, 35.2, 'ADAM'), (35.2, 37.7, 'KADIN'), (37.7, 42.4, 'ADAM'), (42.4, 43.0, 'KADIN'), (43.0, 45.9, 'ADAM'), (45.9, 47.45, 'KADIN'), (47.45, 60, 'ADAM')]
KON = [(round(kay(a), 3), round(kay(b), 3), k) for a, b, k in _k]
KON[-1] = (KON[-1][0], None, 'ADAM')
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
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': [[a, b if b else TOPLAM, k] for a, b, k in KON]},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim, toplam', TOPLAM)
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
