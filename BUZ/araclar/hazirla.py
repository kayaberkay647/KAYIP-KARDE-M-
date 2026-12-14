# Kaynak ses + yazı dökümü → veri/zaman.json (kelimeler, altyazı grupları, çekimler, ağız zarfı, konuşan)
import json, subprocess, numpy as np
FPS = 30
DUZ = {'amına': 'a*ına'}
DUZT = {0.38: 'kriz', 0.84: ''}   # yanlış duyulan / fazla sözcükler (kaynak saniyesine göre)
ENUZUN = 50
ZORLA = set()
SARI = {'küresel', 'ısınma', 'kutuplara', 'buz', 'kalıplarını', 'buzlar', 'boş', 'ekosistemin', 'imamların', 'namazını', 'maaşını', 'cehaletle', 'savaşacağım', 'gidiyorum', 'çıkarın', 'yaydın.'}
CEKIM = [(0.00, 'giris'), (1.20, 'diyorlar'), (2.85, 'kuresel'), (4.00, 'kutup'), (6.50, 'buz'), (8.20, 'dogru'), (9.00, 'yayma'),
         (10.70, 'bos'), (12.60, 'ekosistem'), (14.60, 'alaka'), (17.20, 'imam'), (18.70, 'namaz'), (21.35, 'cehalet'), (23.40, 'izle'), (25.15, 'cikar')]
KON = [(0, None, 'GENC')]
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
kel = [{'k': DUZT.get(round(w['start'], 2), DUZ.get(w['text'], w['text'])), 'a': round(w['start'], 3), 'b': round(w['end'], 3)} for w in ws]
kel = [w for w in kel if w['k']]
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
    if grup[i]['b'] - grup[i]['a'] < 0.4: grup[i - 1]['m'] += grup[i]['m']; grup[i - 1]['b'] = grup[i]['b']; del grup[i]
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"\'') in SARI for x in g['m']]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]
ham = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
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
