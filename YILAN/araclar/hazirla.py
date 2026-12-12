# Kaynak ses + yazı dökümü → veri/zaman.json (kelimeler, altyazı grupları, çekimler, ağız zarfı, konuşan)
import json, subprocess, numpy as np

FPS = 30
SES_SON = 51.25          # anlatım burada biter; sonrası bizim kapanışımız
TOPLAM = 57.6
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word']
DUZ = {'alev--': None, 'herhâlde.': 'herhalde.'}
kel = []
for w in ws:
    if w['start'] > SES_SON: continue
    k = w['text']
    if k in DUZ:
        if DUZ[k] is None: continue
        k = DUZ[k]
    kel.append({'k': k, 'a': round(w['start'], 3), 'b': round(w['end'], 3)})

SARI = {'donmuş', 'yılan', 'tıslamıyor', 'kaskatı', 'zavallı', 'ölüp', 'koynuma', 'gömleğimin', 'ısınsın', 'kendine', 'gelsin',
        'köye', 'köyün', 'can', 'tıs', 'kokusunu', 'göğsünden', 'ısırıyor', 'ölecek', 'namussuz', 'donarken', 'soktum',
        'yaşa', 'niye', 'soktun', 'güvercin', 'bilmiyor', 'olduğumu', 'yılana'}
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > 26 or w['a'] - cur[-1]['b'] > 0.8): bitir()
    if not cur and grup and w['k'] in ('demiş,', 'demiş.') and len(' '.join(grup[-1]['m'])) + len(w['k']) < 26 and w['a'] - grup[-1]['b'] < 0.6:
        grup[-1]['m'].append(w['k']); grup[-1]['b'] = w['b']; continue
    cur.append(w)
    son = w['k'].rstrip('"')[-1:]
    if son in '.?!' or (son == ',' and len(' '.join(x['k'] for x in cur)) > 9 and not w['k'].endswith('tıs,')): bitir()
bitir()
# tek kalan kısa kelimeleri komşusuna kat
i = 0
while i < len(grup):
    g = grup[i]
    if len(g['m']) == 1 and i + 1 < len(grup) and len(g['m'][0]) <= 4 and g['m'][0][-1] not in '.,?!"':
        n = grup[i + 1]; n['m'] = g['m'] + n['m']; n['a'] = g['a']; grup.pop(i); continue
    if len(g['m']) == 1 and i > 0 and len(' '.join(grup[i - 1]['m'] + g['m'])) <= 30 and g['a'] - grup[i - 1]['b'] < 0.6:
        grup[i - 1]['m'] += g['m']; grup[i - 1]['b'] = g['b']; grup.pop(i); continue
    i += 1
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 1.0)
    g['sari'] = [x.lower().strip('.,?!"-').replace('"', '') in SARI for x in g['m']]

CEKIM = [(0.00, 'yol'), (1.62, 'yilangor'), (3.00, 'tislamiyor'), (4.95, 'kaskati'), (7.55, 'yahu'), (9.05, 'zavalli'),
         (12.08, 'koynuma'), (13.95, 'gomlek'), (15.70, 'isinsin'), (17.20, 'kendine'), (18.45, 'koyeyol'), (21.40, 'koyici'),
         (24.85, 'can'), (26.28, 'tis'), (28.02, 'koku'), (30.12, 'isirik'), (32.40, 'olecek'), (34.10, 'ulan'),
         (36.72, 'donarken'), (39.78, 'isindiye'), (43.38, 'niye'), (44.74, 'kardes'), (46.86, 'guvercin'),
         (49.88, 'bilmiyor'), (51.30, 'ders'), (54.40, 'abone')]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[i + 1][0] if i + 1 < len(CEKIM) else TOPLAM)} for i, (a, ad) in enumerate(CEKIM)]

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
# konuşan: anlatım sırasında kimse; tırnak içleri köylü / yılan
KON = [(7.60, 8.40, 'KOYLU'), (9.10, 12.10, 'KOYLU'), (12.65, 15.30, 'KOYLU'), (15.78, 16.48, 'KOYLU'), (17.28, 18.30, 'KOYLU'),
       (34.45, 35.90, 'KOYLU'), (36.75, 37.05, 'KOYLU'), (37.45, 42.75, 'KOYLU'), (43.40, 43.72, 'KOYLU'), (44.02, 44.74, 'KOYLU'),
       (44.74, 46.52, 'YILAN'), (46.86, 51.20, 'YILAN')]
json.dump({'fps': FPS, 'toplam': TOPLAM, 'kelime': kel, 'grup': grup, 'cekim': cek, 'zarf': [round(float(a), 3) for a in z], 'konusan': KON},
          open('veri/zaman.json', 'w'), ensure_ascii=False)
print(len(kel), 'kelime,', len(grup), 'altyazı,', len(cek), 'çekim')
for g in grup: print(f"{g['a']:6.2f} {' '.join(g['m'])}")
