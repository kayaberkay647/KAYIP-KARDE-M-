# Kaynak ses + yazı dökümü → veri/zaman.json (kelimeler, altyazı grupları, çekimler, ağız zarfı, konuşan)
import json, subprocess, numpy as np

FPS = 30
SES_SON = 61.50
TOPLAM = 64.6
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word' and w['start'] < SES_SON]
DUZ = {'Şafi."': 'Şafii."', "1940'lı": "1940'lı", 'Yani...': 'Yani...'}
kel = []
for w in ws:
    k = DUZ.get(w['text'], w['text'])
    if k is None: continue
    kel.append({'k': k, 'a': round(w['start'], 3), 'b': round(w['end'], 3)})

SARI = {'rakı', 'köye', 'günah', 'kola', 'terslik', 'aileleri', 'karşılaştırmaya', 'büyük', 'dedesi', "1940'lı", 'mezun', 'amcamı',
        'üniversiteye', '2005', 'cumhuriyet', 'tekke', 'zaviyeler', 'kapatılabilirim', 'cat', 'person', 'person.', 'kedileri',
        'dışarıda', 'şafii', 'tercih', 'yönelim', 'köpeğe', 'abdesti', 'bozuluyor'}
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and w['k'].startswith('"') and len(cur) > 1: bitir()
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > 26 or w['a'] - cur[-1]['b'] > 0.7):
        if len(cur) > 1 and cur[-1]['k'] in ('kız', 'cat', 'bir', 'tam'):   # birlikte okunan kelimeleri ayırma
            tut = [cur.pop()]
            while len(cur) > 1 and cur[-1]['k'] in ('tam', 'bir'): tut.insert(0, cur.pop())
            bitir(); cur = tut
        else: bitir()
    if not cur and grup and w['k'] in ('dedi,', 'yani.', 'yani...', 'ya.') and len(' '.join(grup[-1]['m'])) + len(w['k']) < 26 and w['a'] - grup[-1]['b'] < 0.5:
        grup[-1]['m'].append(w['k']); grup[-1]['b'] = w['b']; continue
    cur.append(w)
    son = w['k'].rstrip('"')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
# tek kalan kısa kelimeyi öncekine/sonrakine ekle
i = 0
while i < len(grup):
    g = grup[i]
    if len(g['m']) == 1 and len(g['m'][0]) <= 5 and i > 0 and g['a'] - grup[i - 1]['b'] < 0.5 and len(' '.join(grup[i - 1]['m'] + g['m'])) <= 28:
        grup[i - 1]['m'] += g['m']; grup[i - 1]['b'] = g['b']; grup.pop(i); continue
    i += 1
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.1)
    g['sari'] = [x.lower().strip('.,?!"').replace('"', '') in SARI or x.lower().strip('.,?!"') in SARI for x in g['m']]

CEKIM = [(0.00, 'giris'), (2.10, 'raki'), (3.80, 'sok'), (5.80, 'kola'), (8.40, 'terslik'), (9.88, 'terazi'),
         (14.40, 'dede'), (18.45, 'amca'), (21.06, 'yani'), (22.88, 'fark'), (26.30, 'tekke'), (30.86, 'kapat'),
         (33.70, 'saklan'), (36.20, 'kedici'), (39.72, 'annekedi'), (42.86, 'duyunca'), (47.16, 'bakis'),
         (48.70, 'safii'), (53.40, 'tercih'), (56.50, 'yonelim'), (58.95, 'abdest'), (61.50, 'abone')]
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
# konuşan: varsayılan BEN (anlatıcı); kız arkadaşın cümleleri
KON = [(2.12, 3.82, 'KIZ'), (43.86, 47.16, 'KIZ')]
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': KON},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim')
for g in grup: print(f"{g['a']:6.2f} {' '.join(w + ('*' if s else '') for w, s in zip(g['m'], g['sari']))}")
