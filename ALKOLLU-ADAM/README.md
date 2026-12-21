# ALKOLLÜ ADAM

Ormanda yürüyen bir adam söylenir: alkollü adamın ehliyetini alacaklarına sarılsınlar, derdini sorsunlar; o adam merhametli olur, yarım ekmeğini paylaşır, asıl başkalarının ehliyetini alsınlar. İğneleyici bir taşlama. Piksel referans videosunun retro oyun görünümünde: çam ağaçlı toprak yol, yol kontrolü ve sarı araba, gündüz ve gece park, kedi ve yarım ekmek; üstte MERHAMET ve hep %0 kalan ZARAR göstergeleri. Anlatıcının ağzı kendi sözlerinde, polisin ağzı yalnız 'derdin ne' sorusunda oynar. Arka plandaki ses demucs ile ayrılıp kısıldı.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Tiny5 piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte MERHAMET ve hep %0 kalan ZARAR göstergeleri. Videodaki arka plan sesi demucs ile ayrılıp kısıldı (konuşma + %30 arka plan). Karakterler özgündür.
- Süre: 30.3 sn (video 30.53 sn; son söz 30.00'da biter), orijinal ses korunur (yaklaşık −15.3 LUFS).
- Mekânlar: Çam ağaçlı toprak orman yolu, yol kontrolü (sarı araba, dubalar), gündüz ve gece park (bank, sokak lambası, kedi).
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 2.6, 4.6, 6.45, 9.6, 14.1, 16.0, 19.3, 21.95, 25.0, 27.5

## Çıktı
`cikti/alkollu_adam.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py mix.wav (konuşma + kısılmış arka plan)
cd araclar && node 3_render.js 4
```
