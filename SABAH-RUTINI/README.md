# SABAH RUTİNİ

Sokak röportajı: 'Sabah uyandığında kendini nasıl hissediyorsun?' Genç tek tek anlatır: yastıktan kafayı kaldırır, güneşe 'doğdu güneşim' der, yüzünü yıkar, şarkılı banyo, giyinme, sağlam kahvaltı, mood yakalanır… ama sonunda: 'Türkiye'nin ekonomisi nanay.' Piksel referans videosunun retro oyun görünümünde: izometrik odalar, üstte MOD ve EKONOMİ göstergeleri, mor ara kart, kutulu altyazı. Muhabirin (kadın sesi) ve gencin ağzı kendi seslerinde oynar.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Pixelify piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte MOD (yükselir, MAX olur) ve EKONOMİ (sonda NANAY) göstergeleri. Karakterler özgündür; gerçek kişilere benzetilmedi.
- Süre: 24.2 sn (video 24.3 sn; son söz 23.9'da biter), orijinal ses korunur (yaklaşık −15.3 LUFS).
- Mekânlar: Sokak; yatak odası, banyo, giyinme odası, mutfak (hepsi izometrik oda); mor ara kart.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 2.42, 4.42, 7.5, 10.0, 11.42, 14.2, 15.9, 17.15, 19.32, 21.55

## Çıktı
`cikti/sabah_rutini.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
