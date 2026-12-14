# Kaynak ses (müzik yok, efekt yok) → cikti/ses_son.wav
import json, subprocess, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ses/kaynak_kisa.wav', '-af', f'volume=1.5dB,apad=whole_dur={T},atrim=0:{T},afade=t=out:st={T - 0.4}:d=0.4,loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', '-t', str(T), 'cikti/ses_son.wav'], check=True)
print('tamam', T)
