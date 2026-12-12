# Anlatımı birleştirir (hızlandırarak), kelime ve çekim zamanlarını çıkarır → veri/zaman.json, cikti/anlatim.wav
import json, subprocess, re
HIZ, ARA, BAS = 1.12, 0.32, 0.12
# (çekim adı, paragraf, cümle başı)
CEKIM = [
 ("girdi0", 0, "Annem eve"), ("aradi0", 0, "Beş dakika"),
 ("yalniz", 1, "Gece evde"), ("kapi", 1, "Kapı açıldı"), ("gulumsedi", 1, "bana gülümsedi"), ("mutfaga", 1, "ve mutfağa"),
 ("caldi", 2, "Sonra telefonum"), ("arayan", 2, "Arayan"), ("isten", 2, "Kızım, işten"), ("acma", 2, "Kapıyı kimseye"),
 ("bakti", 3, "Mutfağa baktım"), ("sirti", 3, "Annem sırtı"), ("yuzu", 3, "ama yüzü"),
 ("kac", 4, "Odama"), ("ses", 4, "Kapının önünden"), ("benim", 4, "Kızım, aç"),
 ("acmadim", 5, "Açmadım"), ("iki", 5, "Sabah"), ("hangisi", 5, "Hangisi"),
 ("abone", 6, "Sen hangisine"),
]
def sure(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
P, kelime, cek, t = [], [], [], BAS
parcalar = []
for i in range(7):
    d = json.load(open(f'ses/p{i:02d}.json')); m, h = d['metin'], d['hiza']
    ch, a0, b0 = h['characters'], h['character_start_times_seconds'], h['character_end_times_seconds']
    s = ''.join(ch)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'ses/p{i:02d}.mp3', '-af', f'atempo={HIZ}', '-ar', '44100', '-ac', '1', f'cikti/h{i}.wav'], check=True)
    for mm in re.finditer(r'\S+', s):
        kelime.append({"k": mm.group(), "a": round(t + a0[mm.start()] / HIZ, 3), "b": round(t + b0[mm.end() - 1] / HIZ, 3), "p": i})
    for ad, pi, ifade in CEKIM:
        if pi == i:
            k = s.find(ifade); assert k >= 0, (ad, ifade)
            cek.append({"ad": ad, "a": round(max(0, t + a0[k] / HIZ - 0.12), 3)})
    parcalar.append((t, f'cikti/h{i}.wav')); t += sure(f'cikti/h{i}.wav') + ARA
toplam = round(t + 1.6, 3)
cek[0]["a"] = 0
for j, c in enumerate(cek): c["b"] = cek[j + 1]["a"] if j + 1 < len(cek) else toplam
# anlatım wav'ı
girdi, filt = [], []
for j, (bas, f) in enumerate(parcalar): girdi += ['-i', f]; filt.append(f'[{j}]adelay={int(bas*1000)}[d{j}]')
filt.append(''.join(f'[d{j}]' for j in range(len(parcalar))) + f'amix=inputs={len(parcalar)}:normalize=0,apad=whole_dur={toplam}[o]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *girdi, '-filter_complex', ';'.join(filt), '-map', '[o]', '-ar', '44100', 'cikti/anlatim.wav'], check=True)
json.dump({"fps": 30, "toplam": toplam, "kelime": kelime, "cekim": cek}, open('veri/zaman.json', 'w'), ensure_ascii=False, indent=0)
print(toplam, len(kelime), len(cek)); print([(c['ad'], round(c['b'] - c['a'], 2)) for c in cek])
