# Kaynak ses (anlatım + seyirci gülmesi) + hafif çizgi film efektleri + sonda alkış (müzik yok) → cikti/ses_son.wav
import json, subprocess, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
KAYNAK_SON = 62.6
f = lambda d, n: {'KG': '../KIS-GELINCE/uretim/ses/efekt/', 'DO': '../DONDURMA/ses/efekt/', 'TE': '../TEK-ERKEK/uretim/ses/efekt/',
                  'KP': '../KAPICI-DAIRESI/uretim/ses/efekt/', '16': '../ON-ALTI-YASINDAYDIM/uretim/ses/efekt/'}[d] + n
# (dosya, başlangıç, dB, [süre sınırı])
EF = [
    (f('DO', 'pop.wav'), 3.22, -23), (f('16', 'tokmak.mp3'), 31.38, -17, 0.45),
    (f('DO', 'pop.wav'), 50.0, -24), (f('16', 'kopek.mp3'), 59.3, -27, 1.2), (f('DO', 'boing.wav'), 60.0, -23),
    (f('KP', 'alkis.mp3'), 61.45, -15), (f('KP', 'ding.mp3'), 61.8, -21),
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
