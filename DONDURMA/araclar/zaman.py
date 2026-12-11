# Anlatımı birleştirir (hızlandırarak), kelime ve çekim zamanlarını çıkarır → veri/zaman.json, cikti/anlatim.wav
import json, subprocess, re
HIZ, ARA, BAS = 1.07, 0.3, 0.12
# (çekim adı, paragraf, cümle başı)
CEKIM = [
 ("dikkat", 0, "Dikkat"), ("dusurme", 0, "Dondurmanı"), ("canlan", 0, "Çünkü"),
 ("kerem", 1, "Kardeşim"), ("sakar", 1, "dünyanın"), ("park", 1, "Bir gün"), ("pat", 1, "Pat"),
 ("titre", 2, "Dondurma titredi"), ("goz", 2, "gözlerini"), ("buyu", 2, "ve büyümeye"), ("top", 2, "Önce"), ("araba", 2, "sonra"),
 ("kac", 3, "Kaç"), ("kovala", 3, "Dondurma canavarı"), ("kaydirak", 3, "Kaydıraktan"), ("salincak", 3, "salıncaktan"), ("arkada", 3, "ama o"),
 ("fark", 4, "Sonra"), ("kizgin", 4, "Canavar"), ("oyun", 4, "Sadece"),
 ("saril", 5, "Durdum"), ("kucul", 5, "Canavar kıkırdadı"),
 ("hergun", 6, "Şimdi"), ("eriyor", 6, "Tek bir"),
 ("abone", 7, "Sen de"),
]
def sure(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
P, kelime, cek, t = [], [], [], BAS
parcalar = []
for i in range(8):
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
