# Kaynak ses + yazı dökümü → veri/zaman.json (kelimeler, altyazı grupları, çekimler, ağız zarfı, konuşan)
import json, subprocess, numpy as np

FPS = 30
TOPLAM = 23.1
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
DUZ = {'göte': 'g*te'}
kel = []
for w in ws:
    k = DUZ.get(w['text'], w['text'])
    kel.append({'k': k, 'a': round(w['start'], 3), 'b': round(w['end'], 3)})

SARI = {'kocası', 'öldü', 'reenkarnasyon', 'nereden', 'bizimki', 'g*te', 'bülbül', 'öte', 'camın', 'eğilip', 'doğruldukça', 'ötüyor'}
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and w['k'].startswith(("'", '"')) and len(cur) > 1 and cur[-1]['k'] not in ('bana',): bitir()
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > 26 or w['a'] - cur[-1]['b'] > 0.7): bitir()
    if not cur and grup and w['k'] in ('demiş.', 'demiş,', 'diyormuş.', 'diyordu.') and len(' '.join(grup[-1]['m'])) + len(w['k']) < 28 and w['a'] - grup[-1]['b'] < 0.6:
        grup[-1]['m'].append(w['k']); grup[-1]['b'] = w['b']; continue
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]

CEKIM = [(0.00, 'giris'), (2.40, 'geldi'), (4.00, 'reenk'), (5.84, 'nereden'), (8.80, 'abla'), (12.25, 'gecmis'),
         (14.60, 'bulbul'), (18.45, 'egilip'), (21.72, 'son')]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]

ham = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham, np.int16).astype(np.float32) / 32768
n = int(TOPLAM * FPS); hop = 16000 // FPS
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(n)])
maske = np.zeros(n)
for w in kel: maske[int(w['a'] * FPS):int(w['b'] * FPS) + 1] = 1
v = rms * maske
ref = np.percentile(v[maske > 0], 92)
z = np.clip(v / ref, 0, 1) ** 0.8
z = np.convolve(z, [0.25, 0.5, 0.25], 'same')
# alıntılarda konuşanın ağzı oynar; anlatım ("demiş", "diyormuş") ekranda kimseye ait değil
KON = [(4.04, 5.46, 'KOMSU'), (5.84, 8.24, 'ANNE'), (8.84, 9.12, 'KOMSU'), (10.14, 10.50, 'KOMSU'), (10.98, 12.26, 'KOMSU'),
       (12.30, 13.10, 'KOCA'), (14.66, 21.72, 'KOMSU')]
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': KON},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim')
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
