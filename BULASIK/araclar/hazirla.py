# Kaynak ses + yazı dökümü → veri/zaman.json (kelimeler, altyazı grupları, çekimler, ağız zarfı, konuşan)
import json, subprocess, numpy as np

FPS = 30
TOPLAM = 79.8
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
# düzeltmeler (yanlış duyulanlar, hafif sansür)
DUZ = {'gel.': None, 'harfli': 'harfliler...', 'götümüze': 'g*tümüze'}
kel = []
for w in ws:
    k = w['text']
    if k in DUZ:
        if DUZ[k] is None: continue
        k = DUZ[k]
    kel.append({'k': k, 'a': round(w['start'], 3), 'b': round(w['end'], 3)})

# altyazı grupları: noktalama ya da 24 harfte böl
SARI = {'mutfağa', 'bulaşık', 'makinesi', 'makinesinin', '45', 'açık', 'kapattım', 'oğlanın', 'korkunca', 'memelerimi', 'yooo', 'üç', 'erkek', 'ben', 'açıyorum', 'kendi', 'kendine', 'ödümüz', 'erkeğiz', 'yapacağız', 'salona', 'harfliler...', 'sen', 'tekrar'}
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and w['k'] in ('45',) and cur[-1]['k'] == 'makinesi': bitir()
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > 26 or w['a'] - cur[-1]['b'] > 0.8): bitir()
    if not cur and grup and w['k'] in ('dedi.', 'dedi,', 'dedim,') and len(' '.join(grup[-1]['m'])) + len(w['k']) < 26 and w['a'] - grup[-1]['b'] < 0.6:
        grup[-1]['m'].append(w['k']); grup[-1]['b'] = w['b']; continue
    cur.append(w)
    son = w['k'].rstrip('"')[-1:]
    if son in '.?!,' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.2)
    g['sari'] = [x.lower().strip('.,?!"').replace('"', '') in SARI for x in g['m']]

CEKIM = [(0.00, 'giris'), (1.45, 'bulasik'), (4.95, 'bakis'), (6.55, 'kapat'), (8.40, 'oda'), (11.15, 'konus'),
         (12.05, 'geldim'), (13.15, 'sok'), (15.60, 'olcer1'), (17.70, 'kapat2'), (19.30, 'salon'), (20.80, 'saat'),
         (22.25, 'tekrar'), (23.80, 'kirk5'), (25.00, 'titre'), (26.10, 'meme'), (28.30, 'olcer2'), (29.75, 'kapat3'),
         (31.35, 'iceri'), (34.05, 'yoo'), (36.75, 'nediyorsun'), (37.75, 'sarilma'), (39.55, 'yuruyus'), (40.65, 'karim'),
         (42.30, 'soru'), (44.25, 'soru2'), (45.50, 'neoluyor'), (47.15, 'sabir'), (48.75, 'bendedim'), (49.45, 'hayal'),
         (52.50, 'facepalm'), (55.60, 'ucharf'), (56.45, 'benaciyorum'), (59.80, 'yerlesecek'), (61.60, 'sihir'),
         (63.30, 'anladik'), (64.80, 'soyle'), (67.15, 'niye'), (68.60, 'odumuz'), (70.00, 'neden'), (71.95, 'koyun'),
         (73.50, 'erkegiz'), (74.65, 'yapacagiz'), (77.45, 'abone')]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]

# ağız zarfı (konuşma bandı), sadece kelime aralıklarında
ham = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham, np.int16).astype(np.float32) / 32768
n = int(TOPLAM * FPS); hop = 16000 // FPS
rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(n)])
maske = np.zeros(n)
for w in kel:
    maske[int(w['a'] * FPS):int(w['b'] * FPS) + 1] = 1
v = rms * maske
ref = np.percentile(v[maske > 0], 92)
z = np.clip(v / ref, 0, 1) ** 0.8
z = np.convolve(z, [0.25, 0.5, 0.25], 'same')
# konuşan: varsayılan baba
KON = [(34.05, 34.55, 'ABI'), (34.70, 36.25, 'ABI'), (45.50, 46.90, 'ANNE'), (56.40, 59.32, 'ANNE'), (59.48, 59.80, 'ANNE'),
       (59.80, 61.50, 'ANNE'), (61.68, 63.08, 'ANNE'), (65.30, 66.90, 'HEP')]
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': KON},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim')
for g in grup: print(f"{g['a']:6.2f} {' '.join(g['m'])}")
