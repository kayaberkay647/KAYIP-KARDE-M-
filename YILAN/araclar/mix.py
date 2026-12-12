# Kaynak anlatım (51.10 sn'de kesilir) + kış ortamı + çizgi film efektleri + kapanış müziği → cikti/ses_son.wav
import subprocess, json, os
os.makedirs('cikti', exist_ok=True)
Z = json.load(open('veri/zaman.json')); T = Z['toplam']
KAYNAK_SON = 51.10
f = lambda d, n: {'KG': '../KIS-GELINCE/uretim/ses/efekt/', 'DO': '../DONDURMA/ses/efekt/', 'TE': '../TEK-ERKEK/uretim/ses/efekt/',
                  'AA': '../ANNEM-ARIYOR/uretim/ses/efekt/', 'KP': '../KAPICI-DAIRESI/uretim/ses/efekt/', '16': '../ON-ALTI-YASINDAYDIM/uretim/ses/efekt/'}[d] + n
# (dosya, başlangıç, dB, [süre sınırı])
EF = [
    (f('KG', 'kar_ayak.mp3'), 0.0, -21), (f('DO', 'parilti.wav'), 1.75, -22),
    (f('DO', 'bonk.wav'), 3.43, -21), (f('DO', 'bonk.wav'), 4.21, -21), (f('DO', 'pop.wav'), 4.10, -22),
    (f('KP', 'tik.mp3'), 5.44, -22), (f('DO', 'bonk.wav'), 6.00, -16), (f('DO', 'bonk.wav'), 6.48, -16),
    (f('DO', 'pop.wav'), 10.95, -22), (f('KP', 'ding.mp3'), 11.3, -26),
    (f('TE', 'whoosh.mp3'), 12.72, -22), (f('TE', 'whoosh.mp3'), 13.95, -19), (f('KG', 'soguk_esinti.mp3'), 14.6, -20, 1.6),
    (f('DO', 'parilti.wav'), 15.8, -20), (f('DO', 'parilti.wav'), 16.5, -24), (f('KP', 'ding.mp3'), 17.4, -24),
    (f('KG', 'kar_ayak.mp3'), 18.5, -23), (f('KG', 'kar_ayak.mp3'), 21.4, -23), (f('16', 'kopek.mp3'), 22.7, -30),
    (f('AA', 'korku_vurus.mp3'), 25.40, -14), (f('TE', 'riser.mp3'), 27.93, -23), (f('AA', 'kalp_atisi.mp3'), 28.0, -26, 2.9),
    (f('TE', 'whoosh.mp3'), 30.78, -18), (f('TE', 'vurus.mp3'), 30.96, -11), (f('DO', 'splat.wav'), 31.0, -20),
    (f('KG', 'kalp_atisi.mp3'), 32.40, -17, 1.8),
    (f('TE', 'glitch.mp3'), 36.72, -17), (f('TE', 'glitch.mp3'), 39.78, -21),
    (f('DO', 'pop.wav'), 41.18, -20), (f('DO', 'pop.wav'), 42.02, -20), (f('DO', 'pop.wav'), 44.06, -21),
    (f('DO', 'pop.wav'), 47.90, -20), (f('DO', 'bonk.wav'), 49.54, -18), (f('KP', 'ding.mp3'), 50.85, -23),
    (f('TE', 'whoosh.mp3'), 51.40, -21), (f('DO', 'pop.wav'), 54.55, -19), (f('KP', 'ding.mp3'), 54.95, -17),
]
gir = ['-i', 'ses/kaynak.wav']
flt = [f'[0]atrim=0:{KAYNAK_SON},afade=t=out:st={KAYNAK_SON - 0.05}:d=0.05,volume=1.5dB,apad=whole_dur={T}[n0]']
n = 1
# ortam: kar rüzgârı (tüm video, kısık), köy öğle (köy sahneleri)
for dosya, a, b, db in [(f('KG', 'kar_ruzgar.mp3'), 0, 51.2, -31), (f('KG', 'koy_ogle.mp3'), 18.45, 24.85, -33)]:
    gir += ['-stream_loop', '-1', '-i', dosya]
    flt.append(f'[{n}]atrim=0:{b - a},afade=t=in:d=0.6,afade=t=out:st={b - a - 0.8}:d=0.8,volume={db}dB,adelay={int(a * 1000)}|{int(a * 1000)},apad=whole_dur={T}[n{n}]'); n += 1
for e in EF:
    dosya, a, db = e[:3]; sinir = e[3] if len(e) > 3 else None
    gir += ['-i', dosya]
    kes = f'atrim=0:{sinir},afade=t=out:st={sinir - 0.4}:d=0.4,' if sinir else ''
    flt.append(f'[{n}]{kes}aformat=channel_layouts=stereo,volume={db}dB,adelay={int(a * 1000)}|{int(a * 1000)},apad=whole_dur={T}[n{n}]'); n += 1
# kapanış müziği
M0 = 51.18
gir += ['-i', '../DONDURMA/ses/muzik.wav']
flt.append(f'[{n}]atrim=0:{T - M0},afade=t=in:d=0.08,afade=t=out:st={T - M0 - 0.9}:d=0.9,volume=-11dB,adelay={int(M0 * 1000)}|{int(M0 * 1000)},apad=whole_dur={T}[n{n}]'); n += 1
flt.append(''.join(f'[n{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,atrim=0:{T}[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *gir, '-filter_complex', ';'.join(flt), '-map', '[o]', '-ac', '2', '-ar', '44100', '-t', str(T), 'cikti/ses_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'cikti/ses_mix.wav', '-af', 'loudnorm=I=-12:TP=-1.2:LRA=9,aresample=44100', '-ac', '2', 'cikti/ses_son.wav'], check=True)
print('tamam')
