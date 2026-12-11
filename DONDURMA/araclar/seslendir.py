# Anlatımı paragraf paragraf, karakter zamanlamasıyla üretir → ses/pNN.mp3 + ses/pNN.json
import json, sys, base64, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../ON-ALTI-YASINDAYDIM/uretim/araclar'))
from el import istek
SES = "fX2E2RN5ErvSbyB10f04"  # Ladin
P = [p.strip() for p in open('hikaye.txt', encoding='utf-8').read().split('\n') if p.strip()]
sec = [int(a) for a in sys.argv[1:]] or range(len(P))
for i in sec:
    g = {"text": P[i], "model_id": "eleven_v4", "language_code": "tr",
         "voice_settings": {"stability": 0.32, "similarity_boost": 0.8, "style": 0.35, "speed": 1.05}}
    if i > 0: g["previous_text"] = P[i - 1]
    if i + 1 < len(P): g["next_text"] = P[i + 1]
    d = istek(f"/v1/text-to-speech/{SES}/with-timestamps?output_format=mp3_44100_192", g, "POST")
    open(f'ses/p{i:02d}.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump({"metin": P[i], "hiza": d.get('normalized_alignment') or d['alignment']}, open(f'ses/p{i:02d}.json', 'w'), ensure_ascii=False)
    print(i, len(P[i]), 'tamam', flush=True)
