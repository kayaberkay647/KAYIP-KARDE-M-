# Kaynak ses + yazı dökümü → ses/kaynak_kisa.wav + veri/zaman.json (kesme yok)
import json, subprocess, numpy as np
FPS = 30
SON = 57.05
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-af', f'afade=t=out:st={SON - 0.3:.2f}:d=0.3', '-t', str(SON), 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word' and w['start'] < SON]
DUZ = {'Annenle': 'Annene', 'edelim': 'ederim', 'gebertirim.': 'geb***irim.', 'Damat.': 'Damat!', 'Su': 'Su'}
DUZT = {21.42: 'altın', 21.74: 'altın.'}
kel = []
for w in ws:
    k = DUZT.get(round(w['start'], 2), DUZ.get(w['text'], w['text']))
    kel.append({'k': k, 'a': round(w['start'], 3), 'b': round(w['end'], 3)})
ENUZUN = 34
ZORLA = set()
SARI = {'ev', 'üzerime', 'araba', 'üstüme', 'kuruş', 'mahvederim', 'çekmem', 'çeksin', 'kabul', 'burması', 'taş', 'yüzük', 'altın', 'karışmam', 'kredi', 'kiloyum', 'kilo', 'isterim', 'gelinlik', 'elbisesi', 'after', 'bekârlığa', 'otelde', 'katında', 'düğün', 'kınası', 'ağda', 'nikâh', 'arkadaşlarımdan', 'geb***irim', 'milyonun', 'damat', 'ömür', 'evlenir', 'ederim', 'ayakta'}
CEKIM = [(0.00, 'ev'), (2.25, 'araba'), (4.32, 'kurus'), (6.10, 'mahvet'), (8.45, 'cekmem'), (11.05, 'kabul'), (13.10, 'ayakta'), (15.88, 'burma'), (17.90, 'yuzuk'),
         (22.15, 'kredi'), (24.00, 'kilo'), (27.95, 'boyleyim'), (30.28, 'gelinlik'), (32.40, 'parti'), (34.14, 'otel'), (36.15, 'salon'), (38.00, 'liste'), (40.40, 'var'),
         (42.36, 'arkadas'), (45.70, 'milyon'), (48.90, 'tak'), (50.40, 'sevgi'), (54.10, 'omur'), (56.00, 'evlenir')]
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > ENUZUN or w['a'] - cur[-1]['b'] > 0.6 or round(w['a'], 2) in ZORLA): bitir()
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i in range(len(grup) - 1, 0, -1):
    if grup[i]['b'] - grup[i]['a'] < 0.45: grup[i - 1]['m'] += grup[i]['m']; grup[i - 1]['b'] = grup[i]['b']; del grup[i]
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 0.9)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]
KON = [(0.24, 2.06, 'KIZ'), (2.06, 2.30, 'ERKEK'), (2.30, 3.46, 'KIZ'), (3.46, 3.56, 'ERKEK'), (3.56, 3.92, 'KIZ'), (4.12, 4.30, 'ERKEK'), (4.34, 6.0, 'KIZ'), (6.04, 6.10, 'ERKEK'), (6.10, 8.14, 'KIZ'),
       (8.16, 8.50, 'ERKEK'), (8.52, 12.46, 'KIZ'), (12.62, 13.08, 'ERKEK'), (13.14, 13.74, 'KIZ'), (14.70, 14.92, 'ERKEK'), (15.16, 15.88, 'KIZ'), (16.30, 29.18, 'KIZ'), (29.18, 29.66, 'ERKEK'),
       (30.28, 40.9, 'KIZ'), (41.28, 41.50, 'ERKEK'), (41.56, 42.32, 'KIZ'), (42.76, 43.18, 'ERKEK'), (43.20, 45.66, 'KIZ'), (45.76, 47.7, 'ERKEK'), (49.20, 49.38, 'KIZ'), (50.44, 56.95, 'ERKEK')]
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
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
