# Anlatımı birleştirir (hızlandırarak), kelime ve çekim zamanlarını çıkarır → veri/zaman.json, cikti/anlatim.wav
import json, subprocess, re
HIZ, ARA, BAS = 1.12, 0.32, 0.12
# (çekim adı, paragraf, cümle başı)
CEKIM = [
 ("kasaba", 0, "Bu kasabada"), ("ayna12", 0, "Gece yarısı"), ("cikis", 0, "Çünkü saat"), ("icinde", 0, "ve sen aynanın"), ("ortu", 0, "Bu yüzden"),
 ("dostlar", 1, "En yakın"), ("tokalasma", 1, "Sağ el"), ("yatili", 1, "Bir cuma"), ("saat2359", 1, "Saat on ikiye"), ("ortuDusur", 1, "ve banyodaki"),
 ("fircala", 1, "Mert dişlerini"), ("bagir", 1, "Bağırdım"),
 ("kahvalti", 2, "Sabah Mert"), ("catal", 2, "Ama çatalı"), ("defter", 2, "Defterine"), ("solEl", 2, "Ona tokalaşmamızı"), ("anladim", 2, "O an"), ("yansima", 2, "Bu onun"),
 ("kos", 3, "Banyoya"), ("aynadaMert", 3, "Aynada gerçek"), ("yumruk", 3, "Camı"),
 ("cagir", 4, "Gece yarısına"), ("ogret", 4, "\"Gel"), ("onunde", 4, "Aynanın tam"), ("saat00", 4, "Saat on ikiyi"), ("cekil", 4, "Sahte Mert camın"), ("tut", 4, "Ben de"),
 ("sangir", 5, "Şangır"), ("yerde", 5, "İkimiz"), ("sagEl", 5, "Mert sağ"), ("dondu", 5, "Gerçek Mert"),
 ("sabahFircala", 6, "Ama bu sabah"), ("gulumse", 6, "Aynadaki ben"),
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
