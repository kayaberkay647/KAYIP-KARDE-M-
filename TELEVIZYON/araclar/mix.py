# Kahkahası kısaltılmış kaynak ses + küçük TV efektleri (müzik yok) → cikti/ses_son.wav
import json, subprocess, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
# (dosya, başlangıç, dB) — sahneler.js'teki kanal()/kapanma zamanlarıyla aynı
EF = [('ses/klik.wav', 3.80, -20), ('ses/parazit.wav', 3.85, -27), ('ses/klik.wav', 8.55, -20), ('ses/parazit.wav', 8.60, -27),
      ('ses/klik.wav', 21.90, -19), ('ses/tv_kapan.wav', 21.96, -17)]
gir = ['-i', 'ses/kaynak_kisa.wav']
flt = [f'[0]volume=1.5dB,apad=whole_dur={T}[n0]']
for i, (dosya, a, db) in enumerate(EF, 1):
    gir += ['-i', dosya]
    flt.append(f'[{i}]aformat=channel_layouts=stereo,aresample=44100,volume={db}dB,adelay={int(a * 1000)}|{int(a * 1000)},apad=whole_dur={T}[n{i}]')
n = len(EF) + 1
flt.append(''.join(f'[n{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,atrim=0:{T},afade=t=out:st={T - 0.4}:d=0.4[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'cikti/ses_mix.wav', '-af', 'loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', 'cikti/ses_son.wav'], check=True)
print('tamam', T)
