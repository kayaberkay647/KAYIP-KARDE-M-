# Kaynak ses + yazı dökümü → ses/kaynak_kisa.wav (uzun kahkaha kısaltılmış) + veri/zaman.json
import json, subprocess, numpy as np

FPS = 30
KES_A, KES_B = 25.6, 28.4          # kahkahanın ortası çıkarılır (25.6 → 28.4)
KAY = KES_B - KES_A
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex',
                f'[0]atrim=0:{KES_A},afade=t=out:st={KES_A - 0.6}:d=0.6[a];[0]atrim={KES_B},asetpts=PTS-STARTPTS,afade=t=in:d=0.08[b];[a][b]concat=n=2:v=0:a=1[o]',
                '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)

d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
DUZ = {'anamın..."': '&%$#..."'}
kay = lambda t: t - KAY if t >= KES_B else t
kel = [{'k': DUZ.get(w['text'], w['text']), 'a': round(kay(w['start']), 3), 'b': round(kay(w['end']), 3)} for w in ws]

SARI = {'babamın', 'kanalı', 'söz', 'tepki', 'belgesele', "sibirya'nın", 'soğuk', 'röportaj', 'dertli', '70', 'derece',
        'zor', 'araba', 'tarım', 'izledi', 'kapattı', 'düşünmediler'}
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
ZORLA = {4.72, 27.44}   # anlam bütünlüğü için zorunlu altyazı kesmeleri
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > 40 or w['a'] - cur[-1]['b'] > 0.7 or w['a'] in ZORLA): bitir()
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]

CEKIM = [(0.00, 'giris'), (1.44, 'bircok'), (2.40, 'kanal'), (4.62, 'soz'), (6.60, 'tepki'), (8.42, 'belgesel'),
         (10.00, 'sibirya'), (11.86, 'roportaj'), (13.76, 'dertli'), (15.10, 'eksi'), (16.27, 'sartlar'), (17.54, 'araba'),
         (18.42, 'tarim'), (19.55, 'izledi'), (20.90, 'kapatti'), (22.40, 'gulme'), (25.75, 'son')]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]

ham = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak_kisa.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham, np.int16).astype(np.float32) / 32768
n = int(TOPLAM * FPS); hop = 16000 // FPS
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(n)])
maske = np.zeros(n)
for w in kel: maske[int(w['a'] * FPS):int(w['b'] * FPS) + 1] = 1
v = rms * maske
ref = np.percentile(v[maske > 0], 92)
z = np.clip(v / ref, 0, 1) ** 0.8
z = np.convolve(z, [0.25, 0.5, 0.25], 'same')
# ağız: anlatıcı (BEN) yalnız kameraya konuştuğu yakın planlarda, babanın sözü babada
KON = [(1.44, 2.36, 'BEN'), (20.98, 21.84, 'BABA'), (26.2, TOPLAM, 'BEN')]
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': KON},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim, toplam', TOPLAM)
for g in grup: print(f"{g['a']:6.2f}-{g['son']:5.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
