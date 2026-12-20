# KURS KAÇ PARA

Yol verme yüzünden minibüs şoförüyle kapışan anlatıcı 'seni döverim' der; şoför bir telefonla 30 kişi çağırır. Anlatıcı da boks hocası arkadaşı Cengiz'i arar. Cengiz gelir, 30 kişiyi tek tek devirir; sersemleyip uzaklaşanlardan biri dönüp sorar: 'Sizin kurs kaç para?' Piksel referans videosunun retro oyun görünümünde: izometrik stand-up sahnesi ve cadde, üstte ÖFKE ve AYAKTA göstergeleri, mor Cengiz tanıtım kartı, çizgi film kavgası (yıldızlar, PAT/KÜT), kutulu altyazı. Her erkek karakterin ağzı yalnız kendi alıntı sözünde oynar.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Pixelify piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte ÖFKE ve AYAKTA (karşı taraftaki 30 kişi) göstergeleri. Kavga çizgi film tarzında: kan yok; devrilenlerin başında yıldızlar döner. Karakterler özgündür; gerçek kişilere benzetilmedi.
- Süre: 88.5 sn (video 88.6 sn; son söz 84.74'te biter, ardından alkış), orijinal ses korunur (yaklaşık −14.6 LUFS).
- Mekânlar: Stand-up sahnesi (özgün: tuğla duvar, lacivert perde), cadde (minibüs, araba); mor Cengiz tanıtım kartı.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 3.9, 5.6, 6.9, 9.65, 13.5, 17.05, 19.5, 23.05, 27.75, 32.6, 35.65, 39.1, 43.0, 49.1, 56.65, 58.85, 64.35, 68.1, 77.4, 82.9, 85.6

## Çıktı
`cikti/kurs_kac_para.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
