# ULTRASON — çizgi film animasyonu

Gece araba kullanan adamın sesli düşüncesi: "Bir daha çocuk yapmaya karar verirseniz ultrasona kendiniz bakın…
'Erkek çocuğu.' 'Aman iptal et hocam!'" Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 13.6 sn · 1080×1920 · 30 fps · −15.1 LUFS · sonda kapanış/takip kartı **yok**
- Tek ses (erkek sürücü). Hayal sahnesindeki babanın ve doktorun sözleri de erkek sesiyle söylendiği için ağızları yalnız
  kendi alıntı aralıklarında oynar (`BABA_ALINTI`, `DOKTOR_ALINTI`); oğlanın ağzı kapalıdır.
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.75 | Gece, araba içi: sürücü konuşur, sokak lambaları yavaşça geçer; başlık |
| 2 | 2.75–4.9 | Ultrason odası: baba ekrana kendisi bakar |
| 3 | 4.9–6.9 | Baba: "Hocam, bu gelen ne?" — doktor: "Erkek çocuğu." — ekranda "ERKEK" |
| 4 | 6.9–9.9 | Baba panikte: "Aman iptal et hocam!" — "İPTAL!" |
| 5 | 9.9–13.6 | Dağınık salon: duvara çizen oğlan, bitkin baba — "ZARAR" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/ultrason.mp4
```
