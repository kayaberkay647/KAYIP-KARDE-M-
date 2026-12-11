# Anlatım + efekt + müzik → cikti/ses_mix.wav (-14 LUFS)
import json, subprocess
Z = json.load(open('veri/zaman.json')); C = {c['ad']: c for c in Z['cekim']}; T = Z['toplam']
B = '..'
Y = {'16': f'{B}/ON-ALTI-YASINDAYDIM/uretim/ses', 'KP': f'{B}/KAPICI-DAIRESI/uretim/ses', 'AA': f'{B}/ANNEM-ARIYOR/uretim/ses', 'TE': f'{B}/TEK-ERKEK/uretim/ses', 'KG': f'{B}/KIS-GELINCE/uretim/ses', 'AY': 'ses'}
def f(k, ad): return f"{Y[k]}/{ad}.mp3"
def kel(k, sonra=0):
    for w in Z['kelime']:
        if w['a'] >= sonra and w['k'].lower().startswith(k): return w['a']
def c(ad, o=0): return C[ad]['a'] + o
EF = [  # (dosya, zaman, dB)
 (f('AA', 'efekt/gece_ev'), 0, -26),
 (f('16', 'efekt/yukselen'), c('cikis', 0.4), -16), (f('16', 'efekt/korku_vurus'), c('icinde'), -12),
 (f('KG', 'efekt/perde'), c('ortu', 0.3), -14),
 (f('KP', 'efekt/tik'), kel('sağ', C['tokalasma']['a'] - 0.1), -10), (f('KP', 'efekt/tik'), kel('yumruk', C['tokalasma']['a']) + 0.2, -8), (f('KP', 'efekt/tik'), kel('dirsek', C['tokalasma']['a']) + 0.25, -8),
 (f('KP', 'efekt/saat_gece'), c('saat2359'), -12), (f('KG', 'efekt/perde'), c('ortuDusur', 0.4), -12), (f('16', 'efekt/dusus'), c('ortuDusur', 1.7), -16),
 (f('KP', 'efekt/lavabo'), c('fircala'), -18), (f('16', 'efekt/korku_vurus'), kel('ama', C['bagir']['a']), -10),
 (f('KP', 'efekt/sabah_kus'), c('kahvalti'), -22), (f('KG', 'efekt/kalem'), c('defter', 0.2), -12), (f('16', 'efekt/korku_vurus'), c('yansima'), -9),
 (f('16', 'efekt/kosu_tahta'), c('kos'), -14), (f('KP', 'efekt/saat_gece'), c('cagir'), -14),
 (f('16', 'efekt/korku_vurus'), c('saat00'), -9), (f('TE', 'efekt/whoosh'), c('cekil', 0.2), -12), (f('TE', 'efekt/ugultu'), c('cekil'), -16), (f('TE', 'efekt/riser'), c('tut'), -14),
 (f('AY', 'efekt/cam_kirilma'), c('sangir', -0.05), -4), (f('16', 'efekt/dusus'), c('yerde', 0.1), -12),
 (f('KP', 'efekt/tik'), kel('sağ', C['sagEl']['a'] + 1.0) - 0.05, -10), (f('KP', 'efekt/tik'), kel('yumruk', C['sagEl']['a']) + 0.2, -8), (f('KP', 'efekt/tik'), kel('dirsek', C['sagEl']['a']) + 0.25, -8),
 (f('16', 'efekt/korku_vurus'), kel('gülümsedi', C['gulumse']['a']) + 0.1, -11), (f('KP', 'efekt/ding'), kel('abone', C['abone']['a']), -12),
]
MZ = [  # (dosya, başla, bitir, dB, giriş, çıkış)
 (f('AA', 'muzik/m6_gece'), 0, C['kahvalti']['a'], -21, 0.2, 0.8),
 (f('KP', 'muzik/k1_tema'), C['kahvalti']['a'], C['kos']['a'], -23, 0.6, 0.6),
 (f('TE', 'muzik/m1_gerilim'), C['kos']['a'], C['sangir']['a'], -21, 0.3, 0.1),
 (f('KG', 'muzik/m5_son'), C['yerde']['a'] + 0.3, C['sabahFircala']['a'] + 0.5, -22, 0.6, 1.0),
 (f('AA', 'muzik/m8_son'), C['gulumse']['a'], T, -17, 0.4, 0.8),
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
