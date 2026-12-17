# PADİŞAHIN FERMANI — çizgi film animasyonu

Hocanın anlattığı fıkra: padişah "Evliler de ikinci kez evlenecek, evlenmeyenin boynunu vururum" diye ferman çıkarır.
Adam eve kara kara düşünerek gelir; karısı zorla söyletir, sonra "Bunda üzülecek ne var? Şehit olur gidersin!" der.
Hocanın nasihati: "Huzuru yavruların anasından başka yerde arama." Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 50.5 sn · 1080×1920 · 30 fps · −15.7 LUFS · sonda kapanış/takip kartı **yok**
- Tek erkek anlatıcı. Hocanın ağzı yalnız kendi çekimlerinde, tellalın ağzı ferman okunurken, kocanın ağzı yalnız kendi
  sözlerinde oynar (`HOCA_ALINTI`, `TELLAL_ALINTI`, `KOCA_ALINTI`). Karısının sözleri konuşma balonunda; kadının ağzı oynamaz.
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.0 | Hoca, eski konak odasında; başlık |
| 2 | 2.0–7.6 | Mahalle meydanı: tellal fermanı okur — FERMAN kâğıdı |
| 3 | 7.6–10.4 | Akşam: adam kara kara düşünerek eve yürür, başında kara bulut |
| 4–6 | 10.4–22.0 | Ev: hanımı sorar (balonlar), adam "Söyleyemem / Haber iyi değil" |
| 7 | 22.0–25.2 | Hanım yanına sokulur — "SÖYLETTİ!" |
| 8 | 25.2–33.7 | Adam fermanı anlatır, ferman kâğıdı belirir |
| 9 | 33.7–38.7 | "Bunun için mi üzülüyordun?" — adam rahatlar: "2. hanım?" |
| 10 | 38.7–42.6 | "Şehit olur gidersin!" — "EYVAH!" |
| 11 | 42.6–50.5 | Hoca nasihat eder — "HUZUR YUVADA" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/padisahin_fermani.mp4
```
