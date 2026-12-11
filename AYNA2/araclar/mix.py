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
 (f('16', 'efekt/korku_vurus'), kel('taklit', 0), -11), (f('KP', 'efekt/saat_gece'), c('uyuyunca'), -16),
 (f('KG', 'efekt/perde'), c('orttum', 0.2), -12), (f('16', 'efekt/korku_vurus'), kel('ama', c('orttum')), -15),
 (f('KP', 'efekt/ruh_isilti'), c('kasik'), -15), (f('TE', 'efekt/glitch'), c('telefon', 0.5), -16), (f('KP', 'efekt/ruh_isilti'), c('pencere'), -15),
 (f('16', 'efekt/korku_vurus'), c('sagda', 0.3), -13), (f('16', 'efekt/korku_vurus'), kel('solda', c('solda')), -10),
 (f('16', 'efekt/korku_vurus'), kel('sağdaydı', c('hepsinde')), -9),
 (f('KP', 'efekt/saat_gece'), c('geceYarisi'), -14), (f('KG', 'efekt/perde'), kel('kaldır', c('geceYarisi')), -12), (f('TE', 'efekt/ugultu'), c('agliyor'), -18),
 (f('KG', 'efekt/kalem'), c('yazi', 0.1), -9), (f('16', 'efekt/korku_vurus'), c('yerimi'), -8), (f('16', 'efekt/yukselen'), c('anladim'), -14),
 (f('AY', 'efekt/cam_kirilma'), c('kirildi', -0.05), -5), (f('16', 'efekt/korku_vurus'), c('cikmistim', 0.1), -10), (f('TE', 'efekt/ugultu'), c('iceride'), -16),
 (f('KP', 'efekt/saat_gece'), c('saat00'), -12), (f('16', 'efekt/korku_vurus'), c('saat00'), -10), (f('AA', 'efekt/kalp_atisi'), c('dayadi'), -13),
 (f('KG', 'efekt/perde'), c('kapattim', 0.35), -10), (f('16', 'efekt/korku_vurus'), C['kapattim']['b'] - 0.4, -10),
 (f('KP', 'efekt/kapi_vurma'), c('belki', 0.2), -15), (f('KP', 'efekt/ding'), kel('abone', c('abone')), -12),
]
MZ = [  # (dosya, başla, bitir, dB, giriş, çıkış)
 (f('AA', 'muzik/m6_gece'), 0, C['anlattim']['a'], -21, 0.2, 0.6),
 (f('KP', 'muzik/k1_tema'), C['anlattim']['a'], C['geceYarisi']['a'], -23, 0.5, 0.6),
 (f('KP', 'efekt/sehir_gun'), C['anlattim']['a'], C['foto']['a'], -27, 0.3, 0.3),
 (f('TE', 'muzik/m1_gerilim'), C['geceYarisi']['a'], C['kirildi']['a'], -21, 0.3, 0.1),
 (f('KP', 'muzik/k2_gece'), C['cikmistim']['a'], C['dikkat']['a'] + 0.3, -21, 0.4, 0.4),
 (f('AA', 'muzik/m8_son'), C['dikkat']['a'], T, -17, 0.3, 0.8),
]
gir, flt, n = ['-i', 'cikti/anlatim.wav'], ['[0]volume=0dB[n0]'], 1
for dosya, t, db in EF:
    gir += ['-i', dosya]; flt.append(f'[{n}]volume={db}dB,adelay={int(max(0,t)*1000)}:all=1[e{n}]'); n += 1
for dosya, a, b, db, fi, fo in MZ:
    d = b - a; gir += ['-stream_loop', '-1', '-i', dosya]
    flt.append(f'[{n}]atrim=0:{d:.3f},asetpts=N/SR/TB,afade=t=in:d={fi},afade=t=out:st={max(0,d-fo):.3f}:d={fo},volume={db}dB,adelay={int(a*1000)}:all=1[e{n}]'); n += 1
etiket = '[n0]' + ''.join(f'[e{i}]' for i in range(1, n))
flt.append(f'{etiket}amix=inputs={n}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
print('tamam', T)
