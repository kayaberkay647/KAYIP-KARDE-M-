# Kaynak ses (anlatım + seyirci gülmesi) + hafif çizgi film efektleri + sonda alkış (müzik yok) → cikti/ses_son.wav
import json, subprocess, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
KAYNAK_SON = 62.6
f = lambda d, n: {'KG': '../KIS-GELINCE/uretim/ses/efekt/', 'DO': '../DONDURMA/ses/efekt/', 'TE': '../TEK-ERKEK/uretim/ses/efekt/',
                  'KP': '../KAPICI-DAIRESI/uretim/ses/efekt/', '16': '../ON-ALTI-YASINDAYDIM/uretim/ses/efekt/'}[d] + n
# (dosya, başlangıç, dB, [süre sınırı])
EF = [
    (f('DO', 'pop.wav'), 0.15, -22), (f('DO', 'pop.wav'), 2.2, -22), (f('DO', 'pop.wav'), 3.22, -21),
    (f('DO', 'pop.wav'), 4.2, -23), (f('TE', 'whoosh.mp3'), 6.25, -24), (f('DO', 'bonk.wav'), 6.62, -21),
    (f('DO', 'pop.wav'), 8.5, -22), (f('DO', 'pop.wav'), 8.65, -23),
    (f('DO', 'pop.wav'), 15.12, -21), (f('DO', 'parilti.wav'), 16.9, -22),
    (f('DO', 'parilti.wav'), 20.28, -20), (f('KP', 'ding.mp3'), 23.95, -22),
    (f('DO', 'pop.wav'), 27.42, -22), (f('16', 'tokmak.mp3'), 31.38, -15, 0.45),
    (f('KP', 'kagit.mp3'), 33.75, -24, 0.6), (f('KG', 'islik.mp3'), 34.4, -24, 1.7),
    (f('DO', 'pop.wav'), 34.85, -23), (f('DO', 'parilti.wav'), 37.12, -21),
    (f('DO', 'pop.wav'), 41.98, -21), (f('DO', 'pop.wav'), 43.95, -23),
    (f('DO', 'pop.wav'), 49.75, -20), (f('DO', 'pop.wav'), 49.9, -22), (f('DO', 'pop.wav'), 50.05, -23),
    (f('KP', 'tik.mp3'), 54.9, -20), (f('TE', 'whoosh.mp3'), 56.6, -25), (f('KP', 'ding.mp3'), 57.5, -21),
    (f('16', 'kopek.mp3'), 59.3, -26, 1.2), (f('DO', 'boing.wav'), 60.0, -21), (f('DO', 'kuculme.wav'), 60.85, -19),
    (f('KP', 'alkis.mp3'), 61.45, -15), (f('KP', 'ding.mp3'), 61.8, -19),
]
gir = ['-i', 'ses/kaynak.wav']
flt = [f'[0]atrim=0:{KAYNAK_SON},afade=t=out:st={KAYNAK_SON - 0.7}:d=0.7,volume=1.5dB,apad=whole_dur={T}[n0]']
n = 1
for e in EF:
    dosya, a, db = e[:3]; sinir = e[3] if len(e) > 3 else None
    gir += ['-i', dosya]
    kes = f'atrim=0:{sinir},afade=t=out:st={max(0, sinir - 0.3)}:d=0.3,' if sinir else ''
    flt.append(f'[{n}]{kes}aformat=channel_layouts=stereo,aresample=44100,volume={db}dB,adelay={int(a * 1000)}|{int(a * 1000)},apad=whole_dur={T}[n{n}]'); n += 1
flt.append(''.join(f'[n{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,atrim=0:{T},afade=t=out:st={T - 0.6}:d=0.6[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'cikti/ses_mix.wav', '-af', 'loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', 'cikti/ses_son.wav'], check=True)
print('tamam', T)
