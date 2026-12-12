# Anlatım + efekt + müzik → cikti/ses_mix.wav (-14 LUFS)
import json, subprocess
Z = json.load(open('veri/zaman.json')); C = {c['ad']: c for c in Z['cekim']}; T = Z['toplam']
B = '..'
Y = {'16': f'{B}/ON-ALTI-YASINDAYDIM/uretim/ses', 'KP': f'{B}/KAPICI-DAIRESI/uretim/ses', 'AA': f'{B}/ANNEM-ARIYOR/uretim/ses', 'TE': f'{B}/TEK-ERKEK/uretim/ses', 'KG': f'{B}/KIS-GELINCE/uretim/ses', 'AY': '../AYNA/ses'}
def f(k, ad): return f"{Y[k]}/{ad}.mp3"
def kel(k, sonra=0):
    for w in Z['kelime']:
        if w['a'] >= sonra and w['k'].lower().startswith(k): return w['a']
def c(ad, o=0): return C[ad]['a'] + o
EF = [  # (dosya, zaman, dB)
 (f('KP', 'efekt/kapi_gicirti'), c('girdi0'), -10), (f('16', 'efekt/korku_vurus'), c('girdi0', 0.05), -12),
 (f('AA', 'efekt/titresim'), c('aradi0'), -9), (f('KP', 'efekt/telefon_zil'), c('aradi0', 0.1), -16),
 (f('AA', 'efekt/gece_ev'), c('yalniz'), -18),
 (f('KP', 'efekt/kapi_gicirti'), c('kapi'), -12), (f('AA', 'efekt/kapi_kapan'), c('kapi', 1.6), -16),
 (f('KP', 'efekt/telefon_zil'), c('caldi'), -12), (f('AA', 'efekt/titresim'), c('caldi'), -12),
 (f('KP', 'efekt/sehir_gun'), c('isten'), -22),
 (f('16', 'efekt/korku_vurus'), kel('açma', c('acma')), -10), (f('AA', 'efekt/kalp_atisi'), c('bakti'), -12),
 (f('16', 'efekt/yukselen'), c('sirti'), -14), (f('16', 'efekt/korku_vurus'), kel('yüzü', c('yuzu')) + 0.25, -6), (f('TE', 'efekt/glitch'), kel('yüzü', c('yuzu')) + 0.2, -14),
 (f('AA', 'efekt/kapi_kapan'), c('kac', C['kac']['b'] - C['kac']['a']) - 0.75, -8), (f('16', 'efekt/kapi_vurma'), c('ses', 0.3), -16),
 (f('KG', 'efekt/kapi_vurus3'), c('benim', 0.1), -10), (f('16', 'efekt/kapi_vurma'), c('benim', 1.2), -12),
 (f('TE', 'efekt/ugultu'), c('acmadim'), -16), (f('16', 'efekt/korku_vurus'), kel('iki', c('iki')), -9),
 (f('KP', 'efekt/ding'), kel('abone', c('abone')), -12), (f('16', 'efekt/korku_vurus'), Z['toplam'] - 0.6, -9),
]
MZ = [  # (dosya, başla, bitir, dB, giriş, çıkış)
 (f('AA', 'muzik/m6_gece'), 0, C['isten']['a'], -21, 0.2, 0.4),
 (f('TE', 'muzik/m1_gerilim'), C['isten']['a'], C['kac']['a'], -21, 0.3, 0.2),
 (f('KP', 'muzik/k2_gece'), C['kac']['a'], C['iki']['a'], -21, 0.3, 0.3),
 (f('AA', 'muzik/m8_son'), C['iki']['a'], T, -17, 0.3, 0.8),
]
gir, flt, n = ['-i', 'cikti/anlatim.wav'], ['[0]volume=2dB,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2[n0]'], 1
for dosya, t, db in EF:
    gir += ['-i', dosya]; flt.append(f'[{n}]volume={db-3}dB,adelay={int(max(0,t)*1000)}:all=1[e{n}]'); n += 1
for dosya, a, b, db, fi, fo in MZ:
    d = b - a; gir += ['-stream_loop', '-1', '-i', dosya]
    flt.append(f'[{n}]atrim=0:{d:.3f},asetpts=N/SR/TB,afade=t=in:d={fi},afade=t=out:st={max(0,d-fo):.3f}:d={fo},volume={db-5}dB,adelay={int(a*1000)}:all=1[e{n}]'); n += 1
etiket = '[n0]' + ''.join(f'[e{i}]' for i in range(1, n))
flt.append(f'{etiket}amix=inputs={n}:normalize=0:duration=first,loudnorm=I=-11:TP=-1.0:LRA=9,aresample=44100[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
print('tamam', T)
