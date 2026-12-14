# Kaynak ses (kahkaha/alkış payları kısaltılmış) + yazı dökümü → ses/kaynak_kisa.wav + veri/zaman.json
import json, subprocess, numpy as np
FPS = 30
KES = [(5.45, 8.55), (15.2, 15.8), (19.45, 21.25), (22.3, 23.3), (30.75, 40.45), (41.35, 42.15), (44.1, 47.0), (49.0, 49.85), (54.25, 55.0), (57.2, 62.9), (69.0, 72.8)]
SON = 79.71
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
    if i > 0: f += ',afade=t=in:d=0.12'
    f += f',afade=t=out:st={b - a - 0.14:.2f}:d=0.14' if i < len(seg) - 1 else f',afade=t=out:st={b - a - 0.3:.2f}:d=0.3'
    fc.append(f + f'[p{i}]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[p{i}]' for i in range(len(seg))) + f'concat=n={len(seg)}:v=0:a=1[o]', '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
d = json.load(open('veri/stt.json'))
ws = [w for w in d['words'] if w['type'] == 'word' and w['start'] < SON and not (w['text'] == 'da' and 47.6 < w['start'] < 47.75)]
DUZ = {'gözümden': 'gözünden'}
DUZT = {('hatırım', 47.35): 'atarım.', ('benim', 47.68): 'Derim,', ('bu', 47.87): '"Bu', ('teyzem', 48.28): 'teyzem"'}
kel = []
for w in ws:
    k = DUZT.get((w['text'], round(w['start'], 2)), DUZ.get(w['text'], w['text']))
    a = 16.0 if (w['text'] == '"Teyze,"' and w['start'] < 15) else w['start']
    kel.append({'k': k, 'a': round(kay(a), 3), 'b': round(kay(w['end']), 3)})
ENUZUN = 30
ZORLA = set()
SARI = {'çarşaflı', 'çarşaflı.', 'teyzelerim', 'amcalarım', 'müminliği', 'yoğun:', 'mübarek', 'ölmesi', 'gurur,', 'övünç', 'kandil', 'bravooo,', 'bravooo."', 'oyun', 'teyzeyim?"', 'gözünden', 'tanırım.', 'azize', 'röportajında', "youtube'da.", 'kara', 'teyzem."', 'seçim', 'partiye', '"nasıl?"', 'seçme', 'seçilme', 'hakkından', 'haberi', 'oradan', 'islamcı,', 'büyüdüm', 'atarım.'}
CEKIM = [(0.00, 'teyzeler'), (3.00, 'amcalar'), (8.55, 'muminlik'), (11.05, 'gurur'), (14.95, 'dedim'), (18.15, 'bravo'), (23.30, 'buyudum'), (25.90, 'oyun'), (28.00, 'hangi'),
         (40.45, 'goz'), (47.00, 'azize'), (49.85, 'yillar'), (52.09, 'rop'), (55.00, 'kara'), (62.90, 'muhabir'), (64.30, 'soru'), (67.80, 'nasil'),
         (72.80, 'ifade'), (75.35, 'haber'), (78.20, 'oradan')]
CEKIM = [(round(kay(a), 3), ad) for a, ad in CEKIM]
grup, cur = [], []
def bitir():
    global cur
    if cur: grup.append({'m': [x['k'] for x in cur], 'a': cur[0]['a'], 'b': cur[-1]['b']}); cur = []
for w in kel:
    if cur and (len(' '.join(x['k'] for x in cur) + ' ' + w['k']) > ENUZUN or w['a'] - cur[-1]['b'] > 0.55 or round(w['a'], 2) in ZORLA): bitir()
    cur.append(w)
    son = w['k'].rstrip('"\'')[-1:]
    if son in '.?!,:' and len(' '.join(x['k'] for x in cur)) > 9: bitir()
    elif son in '.?!': bitir()
bitir()
for i in range(len(grup) - 1, 0, -1):
    if grup[i]['b'] - grup[i]['a'] < 0.45: grup[i - 1]['m'] += grup[i]['m']; grup[i - 1]['b'] = grup[i]['b']; del grup[i]
for i, g in enumerate(grup):
    sonraki = grup[i + 1]['a'] if i + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 0.9)
    g['sari'] = [x.lower().strip('.,?!:"\'') in {y.strip('.,?!:"\'') for y in SARI} for x in g['m']]
KONS = [(18.18, 19.3, 'TY1'), (21.3, 22.15, 'TY1'), (29.1, 30.05, 'TY3'), (64.64, 67.8, 'HALK1'), (68.4, 68.9, 'TY1')]
KON = [(round(kay(a), 3), round(kay(b), 3), k) for a, b, k in KONS]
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
print([ (c['ad'], c['a']) for c in cek])
