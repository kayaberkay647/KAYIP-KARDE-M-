# Kaynak ses (kahkaha/alkış kırpılmış) + yazıdan okunan cümleler → ses/kaynak_kisa.wav + veri/zaman.json
import json, subprocess, numpy as np, sys
sys.path.insert(0, 'araclar')
from soz import kelimeler
FPS = 30
KES = [(5.35, 6.2), (10.9, 11.85), (12.25, 14.25), (18.4, 21.1), (22.05, 22.9), (25.8, 28.5), (30.55, 31.75), (36.95, 37.45), (42.05, 46.65), (48.3, 49.45), (52.0, 53.35), (56.9, 58.3)]
SON = 68.6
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
    if i > 0: f += ',afade=t=in:d=0.1'
    f += f',afade=t=out:st={b - a - 0.12:.2f}:d=0.12' if i < len(seg) - 1 else f',afade=t=out:st={b - a - 0.35:.2f}:d=0.35'
    fc.append(f + f'[p{i}]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak.wav', '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[p{i}]' for i in range(len(seg))) + f'concat=n={len(seg)}:v=0:a=1[o]', '-map', '[o]', 'ses/kaynak_kisa.wav'], check=True)
SURE = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'ses/kaynak_kisa.wav'], capture_output=True, text=True).stdout)
TOPLAM = round(int(SURE * FPS) / FPS, 3)
CUM = [(0.0, 2.4, 'Kadınlar pasta börek yaptığında'), (3.0, 3.8, 'hemen beğenmenizi'), (4.0, 5.2, 've bunu belli etmenizi istiyorlar'), (6.4, 7.4, 'Daha ilk anda karşına geçip'), (7.6, 8.4, 'teşvik ediyorlar seni'),
       (8.8, 9.8, 'mmmhh diyor'), (14.4, 14.8, 'hadi'), (15.2, 17.8, 'Repeat after me mmmhh'), (21.2, 22.0, 'kek yapmış'), (23.0, 23.6, 'ilk lokmayı'), (23.8, 25.6, 'ağzımda böyle çevirirken yakalandım'),
       (28.6, 30.4, 'beğenmediysen kendin yap dedi'), (31.8, 32.8, 'yaparım dedim ya'), (33.0, 33.6, 'kek değil mi'), (34.0, 35.6, "açtım YouTube'dan tarif videosunu"), (36.2, 36.8, 'kadın anlatıyor'),
       (37.6, 38.6, 'o da bi tuhaf'), (38.6, 40.0, 'diyor ki 2 su bardağı un'), (40.4, 42.0, 'Ama ben 2.5 koyuyorum'), (46.8, 48.0, 'Çünkü ben böyle seviyorum'), (49.6, 51.2, 'abla belki ben de öyle seveceğim'),
       (53.4, 54.6, 'yaptım tarife göre'), (55.2, 56.8, 'ıslak kek kurudu'), (58.4, 58.8, 'lan dedim'), (58.8, 59.8, 'neyi yanlış yaptık acaba'), (60.2, 61.2, 'YouTube videosunu açtım'), (61.2, 62.0, 'alttaki yorumları okudum'),
       (62.4, 63.0, 'herkes aynı şeyi yazmış'), (63.6, 64.6, 'kekim kurudu'), (65.2, 66.2, 'kadın da tek tek cevap vermiş'), (66.4, 68.2, 'ben kuru seviyorum')]
ham = kelimeler('ses/kaynak.wav', CUM)
kel = [{'k': w['k'], 'a': round(kay(w['a']), 3), 'b': round(kay(w['b']), 3)} for w in ham]
SARI = {'pasta', 'börek', 'beğenmenizi', 'belli', 'teşvik', 'mmmhh', 'hadi', 'repeat', 'kek', 'lokmayı', 'yakalandım', 'beğenmediysen', 'yap', 'yaparım', "youtube'dan", 'tarif', 'tuhaf', 'bardağı', 'un', '2.5', 'koyuyorum', 'böyle', 'seviyorum',
        'öyle', 'seveceğim', 'tarife', 'ıslak', 'kurudu', 'yanlış', 'yorumları', 'aynı', 'kekim', 'cevap', 'kuru'}
CEKIM = [(0.0, 'pasta'), (3.0, 'begen'), (6.4, 'tesvik'), (8.8, 'mmm'), (14.4, 'sinif'), (21.2, 'kek'), (23.0, 'lokma'), (28.6, 'kendin'), (31.8, 'yaparim'), (34.0, 'yt'), (36.2, 'kadin'), (37.6, 'tuhaf'), (38.6, 'un'),
         (40.4, 'ama'), (46.8, 'cunku'), (49.6, 'abla'), (53.4, 'yaptim'), (55.2, 'islak'), (58.4, 'lan'), (60.2, 'yorum'), (62.4, 'herkes'), (63.6, 'kekim'), (65.2, 'cevap'), (66.4, 'kuru')]
CEKIM = [(round(kay(a), 3), ad) for a, ad in CEKIM]
grup, i = [], 0
for a, b, m in CUM:
    n = len(m.split()); ws = kel[i:i + n]; i += n
    grup.append({'m': [w['k'] for w in ws], 'a': ws[0]['a'], 'b': ws[-1]['b']})
for j, g in enumerate(grup):
    sonraki = grup[j + 1]['a'] if j + 1 < len(grup) else 1e9
    g['son'] = min(sonraki, g['b'] + 0.5)
    g['sari'] = [x.lower().strip('.,?!:"\'') in SARI for x in g['m']]
KON_K = [(8.8, 10.9, 'PK'), (14.4, 17.8, 'PK'), (17.8, 18.4, 'TAD'), (28.6, 30.55, 'PK'), (31.8, 33.6, 'TAD'), (38.6, 40.0, 'YT'), (40.4, 42.05, 'TAD'), (46.8, 48.3, 'TAD'), (49.6, 52.0, 'TAD'), (53.4, 54.6, 'TAD'), (58.4, 59.8, 'TAD'), (66.4, 68.6, 'PK')]
KON = [(round(kay(a), 3), round(kay(b), 3), k) for a, b, k in KON_K]
cek = [{'ad': ad, 'a': a, 'b': (CEKIM[k + 1][0] if k + 1 < len(CEKIM) else TOPLAM)} for k, (a, ad) in enumerate(CEKIM)]
ham2 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'ses/kaynak_kisa.wav', '-af', 'highpass=f=250,lowpass=f=3200', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(ham2, np.int16).astype(np.float32) / 32768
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
print([(c['ad'], c['a'], round(c['b'] - c['a'], 2)) for c in cek])
