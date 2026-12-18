# HOROZLA TAVUĞUN NİKÂHI — çizgi film animasyonu

Arabada anlatılan fıkra: genç adam namazdan sonra hocaya sorar: "Horozla tavuğun dini nikâhı yok, yumurtalarını
yemek caiz mi?" Hoca: "Oğlum, sen bir daha camiye gelme!" Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 15.9 sn · 1080×1920 · 30 fps · −14.5 LUFS · sonda kapanış/takip kartı **yok**
- İki erkek ses: gencin satırları (`GENC_SATIR`) ve hocanınkiler (`HOCA_SATIR`); her karakterin ağzı yalnız kendi satırında oynar.
- Gerçek kişi, logo yok; göz yormayan kurgu (0.4 sn yumuşak geçişler, sarsıntı/flaş yok).

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.8 | Cami avlusu: genç ve hoca; başlık |
| 2 | 2.8–6.25 | "Horozla tavuğun dini nikâhı yok" → düşünce bulutunda horoz + tavuk, yasak halkası, NİKÂH YOK |
| 3 | 6.25–9.95 | "Yumurtasını yemek caiz midir?" → yumurta tabağı, CAİZ Mİ? |
| 4 | 9.95–11.9 | Hoca yakın, kapıyı gösterir: "Camiye gelme!" → GELME! |
| 5 | 11.9–13.7 | "Ben sevap gireyim diye…" → terazi, SEVAP |
| 6 | 13.7–15.9 | "…sen günahı sokayım diye" → terazi GÜNAH'a eğilir, genç mahcup |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/horozla_tavuk.mp4
```
