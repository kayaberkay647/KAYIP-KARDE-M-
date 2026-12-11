# Anlatım + efekt + müzik → cikti/ses_mix.wav (-14 LUFS)
import json, subprocess
Z = json.load(open('veri/zaman.json')); C = {c['ad']: c for c in Z['cekim']}; T = Z['toplam']
B = '..'
Y = {'16': f'{B}/ON-ALTI-YASINDAYDIM/uretim/ses', 'KP': f'{B}/KAPICI-DAIRESI/uretim/ses', 'AA': f'{B}/ANNEM-ARIYOR/uretim/ses', 'TE': f'{B}/TEK-ERKEK/uretim/ses', 'KG': f'{B}/KIS-GELINCE/uretim/ses'}
def f(k, ad): return f"{Y[k]}/{ad}.mp3"
def e(ad): return f"ses/efekt/{ad}.wav"
def kel(k, sonra=0):
    for w in Z['kelime']:
        if w['a'] >= sonra - 0.05 and w['k'].lower().startswith(k): return w['a']
def c(ad, o=0): return C[ad]['a'] + o
def hop(ad, bas, hiz, adet, db=-17): return [(e('boing'), c(ad, bas + i / hiz), db) for i in range(adet)]
tc, tg = kel('canlan', c('canlan')), kel('güneşte', c('eriyor'))
EF = [  # (dosya, zaman, dB)
 (f('KP', 'efekt/ding'), 0.06, -13), (e('pop'), c('dusurme', 0.1), -16),
 (e('parilti'), tc, -12), *[(e('boing'), tc + i * 0.556, -15) for i in range(2)],
 (e('pop'), c('kerem', 0.05), -16), (e('bonk'), c('sakar', 1.22), -8),
 (f('TE', 'efekt/whoosh'), kel('düşürdü', c('park')), -18), (e('splat'), c('pat', 0.3), -5),
 (f('AA', 'efekt/titresim'), c('titre', 0.05), -12),
 (e('parilti'), c('goz', 0.2), -11), *[(e('boing'), c('goz', 0.2 + i * 0.625), -15) for i in range(2)],
 (e('buyume'), c('buyu', 0.0), -11), *hop('top', 0, 1.5, 3, -15), (e('buyume'), c('araba', -0.05), -13), (e('pop'), c('araba', 0.5), -12),
 (f('TE', 'efekt/whoosh'), c('kac'), -14), *hop('kac', 0, 2.4, 3, -16), *hop('kovala', 0, 2.2, 5, -16),
 (e('kaydirak'), c('kaydirak', 0.02), -12), (e('kaydirak'), c('kaydirak', 0.42), -15), (f('TE', 'efekt/whoosh'), c('salincak', 0.5), -14),
 *hop('arkada', 0.4, 2.4, 2, -14), (e('pop'), kel('arkam', c('arkada')) + 0.1, -10),
 (f('KP', 'efekt/ding'), kel('fark', c('fark')), -11), (e('parilti'), kel('değil', c('kizgin')), -13),
 (f('KP', 'efekt/alkis'), c('oyun', 0.1), -20), *hop('oyun', 0, 1.6, 4, -18),
 (e('parilti'), kel('sarıl', c('saril')), -12), (e('kuculme'), kel('küçücük', c('kucul')) - 0.4, -12), (e('pop'), kel('küçücük', c('kucul')) + 0.3, -11),
 *hop('hergun', 0, 2.2, 5, -20),
 (e('eriyor'), kel('eriyor', c('eriyor')) - 0.25, -12), (e('pop'), C['eriyor']['b'] - 0.85, -12),
 (f('KP', 'efekt/alkis'), c('abone', 0.0), -18), (f('KP', 'efekt/ding'), kel('abone', c('abone')), -11),
]
MZ = [  # (dosya, başla, bitir, dB, giriş, çıkış)
 ('ses/muzik.wav', 0, T, -17, 0.05, 0.4),
 (f('16', 'efekt/okul_bahce'), 0, T, -31, 0.5, 1.0),
 (f('KP', 'efekt/sabah_kus'), 0, T, -30, 0.5, 1.0),
 (f('16', 'efekt/cocuk_kosu'), C['kac']['a'], C['arkada']['a'] + 0.4, -18, 0.1, 0.3),
]
gir, flt, n = ['-i', 'cikti/anlatim.wav'], ['[0]volume=0dB[n0]'], 1
for dosya, t, db in EF:
    gir += ['-i', dosya]; flt.append(f'[{n}]volume={db}dB,adelay={int(max(0,t)*1000)}:all=1[e{n}]'); n += 1
for dosya, a, b, db, fi, fo in MZ:
    d = b - a; gir += (['-stream_loop', '-1'] if 'muzik.wav' not in dosya else []) + ['-i', dosya]
    flt.append(f'[{n}]atrim=0:{d:.3f},asetpts=N/SR/TB,afade=t=in:d={fi},afade=t=out:st={max(0,d-fo):.3f}:d={fo},volume={db}dB,adelay={int(a*1000)}:all=1[e{n}]'); n += 1
etiket = '[n0]' + ''.join(f'[e{i}]' for i in range(1, n))
flt.append(f'{etiket}amix=inputs={n}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
print('tamam', T)
