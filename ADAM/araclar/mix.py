# Kaynak ses (anlatım) + bülbül ötüşleri (müzik yok) → cikti/ses_son.wav
import json, subprocess, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
# (başlangıç, dB, dosya no) — kuşun ekranda öttüğü anlar (sahneler.js OTUS ile aynı)
OTUS = [(16.62, -15, 1), (18.85, -16, 2), (20.05, -16, 1), (21.12, -15, 2)]
gir = ['-i', 'ses/kaynak.wav']
flt = ['[0]volume=1.5dB,apad=whole_dur=%s[n0]' % T]
for i, (a, db, k) in enumerate(OTUS, 1):
    gir += ['-i', f'ses/kus{k}.wav']
    flt.append(f'[{i}]'
               f'aformat=channel_layouts=stereo,aresample=44100,volume={db}dB,adelay={int(a * 1000)}|{int(a * 1000)},apad=whole_dur={T}[n{i}]')
n = len(OTUS) + 1
flt.append(''.join(f'[n{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,atrim=0:{T},afade=t=out:st={T - 0.4}:d=0.4[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'cikti/ses_mix.wav', '-af', 'loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', 'cikti/ses_son.wav'], check=True)
print('tamam', T)
