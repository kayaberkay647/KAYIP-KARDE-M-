# CUMA GÜNÜ ÖLDÜ — çizgi film animasyonu

Arabada anlatılan fıkra: kocası cuma günü ölen kadın hocaya sorar; hoca sicilini dinledikten sonra
"Cuma günü ellemezler, ama cumartesi ebesini bellerler." der. Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 17.8 sn · 1080×1920 · 30 fps · −14.8 LUFS · sonda kapanış/takip kartı **yok**
- Tek anlatıcı iki sesi canlandırır: kadının satırları ince (≈270–360 Hz), hocanınkiler kalın (≈230 Hz) sesle.
  Perdeyle ayrıldı; her karakterin ağzı yalnız kendi satırlarında oynar (`DUL_ALINTI`, `HOCA_ALINTI`).
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.7 | Cami avlusu: siyah başörtülü kadın hocaya sorar; başlık |
| 2 | 3.7–6.66 | "Namaz kılar mıydı?" — "Yok hocam" → SİCİL: NAMAZ **YOK** |
| 3 | 6.66–10.0 | "İçkisi, kumarı?" — "Vardı" → İÇKİ, KUMAR **VAR** |
| 4 | 10.0–13.16 | "Hovardalık?" — "Vardı" → HOVARDALIK **VAR**, hoca bezgin |
| 5 | 13.16–15.3 | Hoca yakın: "Cuma günü ellemezler" → takvim CUMA |
| 6 | 15.3–17.8 | Takvim CUMARTESİ'ye döner: "bellerler!" — kadın şaşkın |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/cuma_gunu.mp4
```
