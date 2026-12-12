# Kaynak ses (anlatım + kahkahalar) + küçük efektler + sonda alkış → cikti/ses_son.wav
import json, subprocess
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
B = '..'
Y = {'16': f'{B}/ON-ALTI-YASINDAYDIM/uretim/ses/efekt', 'KP': f'{B}/KAPICI-DAIRESI/uretim/ses/efekt', 'AA': f'{B}/ANNEM-ARIYOR/uretim/ses/efekt', 'TE': f'{B}/TEK-ERKEK/uretim/ses/efekt', 'DO': f'{B}/DONDURMA/ses/efekt'}
def f(k, ad): return f"{Y[k]}/{ad}"
EF = [  # (dosya, zaman, dB)
 (f('DO', 'pop.wav'), 3.42, -16), (f('AA', 'kapi_kapan.mp3'), 6.85, -17), (f('DO', 'pop.wav'), 12.8, -15), (f('TE', 'whoosh.mp3'), 13.1, -18),
 (f('DO', 'pop.wav'), 15.7, -18), (f('AA', 'kapi_kapan.mp3'), 18.55, -18), (f('KP', 'saat_gece.mp3'), 20.8, -20),
 (f('16', 'korku_vurus.mp3'), 23.36, -16), (f('16', 'korku_vurus.mp3'), 23.85, -14), (f('AA', 'kalp_atisi.mp3'), 25.0, -18),
 (f('AA', 'kapi_kapan.mp3'), 30.35, -18), (f('DO', 'pop.wav'), 37.5, -17), (f('DO', 'boing.wav'), 41.7, -20),
 (f('DO', 'pop.wav'), 42.6, -20), (f('KP', 'ruh_isilti.mp3'), 49.6, -20), (f('TE', 'whoosh.mp3'), 59.42, -16),
 (f('DO', 'parilti.wav'), 61.7, -19), (f('KP', 'ding.mp3'), 63.4, -18), (f('KP', 'ding.mp3'), 63.6, -20), (f('KP', 'ding.mp3'), 63.8, -22),
 (f('DO', 'parilti.wav'), 73.55, -18), (f('KP', 'alkis.mp3'), 77.2, -14), (f('KP', 'ding.mp3'), 77.6, -16),
]
gir, flt, n = ['-i', 'ses/kaynak.wav'], ['[0]volume=1.5dB,apad=whole_dur=%.2f[n0]' % T], 1
for dosya, t, db in EF:
    gir += ['-i', dosya]; flt.append(f'[{n}]volume={db}dB,aformat=channel_layouts=stereo,aresample=44100,adelay={int(t*1000)}:all=1[e{n}]'); n += 1
flt.append(''.join(f'[{x}]' for x in ['n0'] + [f'e{i}' for i in range(1, n)]) + f'amix=inputs={n}:normalize=0:duration=first,afade=t=out:st={T-0.6:.2f}:d=0.6,loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'cikti/ses_mix.wav', '-af', 'loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', 'cikti/ses_son.wav'], check=True)
print('tamam', T)
