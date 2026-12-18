# YAZMA AMİRİM — çizgi film animasyonu

Trafik polisi ceza yazar, şoför yalvarır: hemşerilik, "bi konuşsanız telefonla", telefonda annesi ve
"Size yalvardığım kadar Allah'a yalvarsaydım günahlarımı affederdi." Polisin cevabı hep aynı: "Yazmak zorundayım."
Orijinal ses korunur; görüntü bizim tarzımızda baştan çizildi (kaynak videonun çizimi, karakterleri ve filigranı kullanılmadı).

- Süre 22.4 sn · 1080×1920 · 30 fps · −15.2 LUFS · sonda kapanış/takip kartı **yok**
- İki erkek ses (şoför, polis): her karakterin ağzı yalnız kendi satırında oynar (`SOFOR_SATIR`, `POLIS_SATIR`).
- Gerçek kişi, logo, plaka yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.4 | Şehir içi yol kenarı: mavi sedan, şoför yalvarır, polis ceza defterine yazar; başlık |
| 2 | 3.4–7.46 | "Amasyalı mısınız?" — "Hemşeri sayılırız!" |
| 3 | 7.46–11.15 | "Allah aşkına" (eller birleşik) → telefonu uzatır |
| 4 | 11.15–14.75 | "Ankara'dan tanıdın mı?" — telefonda "ANNEM" |
| 5 | 14.75–19.2 | Şoför gökyüzüne bakıp yalvarır — "GÜNAHLAR AFFOLURDU" |
| 6 | 19.2–22.4 | "Tövbe estağfurullah" — "Yazmak zorundayım" → "CEZA" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/yazma_amirim.mp4
```
