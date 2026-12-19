# DERT HAVUZU — çizgi film animasyonu

Bir adam, eşi Nesrin'in canı sıkkınken internette gördüğü bir cümleyi anlatır: "Dünyadaki her insan dertlerini
yazıp bir havuza atsa, sen de dahil, sonra o havuzdan bir dert çeksen kabul eder miydin?" İkisi de kabul etmez:
bazen dertlerimizin bile değerini bilmek gerekir. Görüntü baştan, kendi çizgi film tarzımızla çizildi.

- Süre 42.3 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Ses: anlatıcının sesi demucs ile ayrıldı, alttaki müzik 8 dB kısıldı; sondaki şarkı (42.2 sn sonrası) kesildi, 0.5 sn yumuşak kapanış.
- Tek ses: anlatıcının ağzı yalnız "şimdi" çekimlerinde (berjer) ve anıda kendi sözünde oynar. Nesrin'in sözlerini o aktardığı için Nesrin'in ağzı kapalı kalır.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, yavaş kamera; flaş/sarsıntı yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.5 | Anlatıcı akşam berjerinde (DERT HAVUZU) |
| 2–5 | 2.5–14.1 | Anı: gece çay masası; Nesrin'in başında gri dert bulutu, sorun kâğıtları, telefondan yükselen söz kartı |
| 6 | 14.1–17.2 | Yerkürenin üstünde insanlar dertlerini kâğıda yazar |
| 7 | 17.2–22.0 | Kâğıtlar gökteki havuza atılır; ortadaki çift de atar (SEN DE DAHİL) |
| 8–9 | 22.0–27.45 | Havuz üstten, kâğıtlar yavaşça döner; bir el bir dert çeker (KABUL MÜSÜN?) |
| 10 | 27.45–31.25 | Anlatıcı düşünür, başını sallar: "Değilim abi" |
| 11 | 31.25–34.5 | Gece apartmanı: her pencerede biri, kiminin üstünde küçük bir dert bulutu |
| 12 | 34.5–38.2 | Nesrin gülümser, kendi derdini göğsüne bastırır: "Ben de kabul etmiyorum" |
| 13 | 38.2–42.3 | Anlatıcı: "Bazen dertlerimizin bile değerini bilmemiz gerekiyor." |

```
python3 araclar/2_veri_hazirla.py <karışım.wav>   # ses: vokal + 0.4 × müzik, 42.3 sn
node araclar/3_render.js 4                      # → cikti/dert_havuzu.mp4
```
