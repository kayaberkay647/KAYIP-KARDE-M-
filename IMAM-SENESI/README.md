# İMAMIN SENESİ

Bir imam secdede yanlışlıkla gaz kaçırır; utancından cemaat secdedeyken sessizce çıkar, ailesini alıp köyden kaçar. 10 yıl sonra 'nasıl olsa unutmuşlardır' diye köye döner; kahvede küçük Hidayet'e yaşını sorar: 'İmamın osurduğu sene doğmuşum!' Piksel referans videosunun retro oyun görünümünde: izometrik stüdyo, cami, köy ve kahvehane; üstte UTANÇ ve ZAMAN göstergeleri, mor '10 yıl sonra' kartı, kutulu altyazı. İmamın kendi sorusunda ağzı oynar, çocuğun sözleri balonda.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Pixelify piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte UTANÇ ve SÜRE (yıl) göstergeleri. Gaz kaçırma yalnız 'PIRT!' yazısı ve küçük bir bulutla, saygılı biçimde anlatılır. Karakterler özgündür; gerçek kişilere benzetilmedi.
- Süre: 48.5 sn (video 48.6 sn; son söz 45.74'te biter, ardından kahkaha), orijinal ses korunur (yaklaşık −14.8 LUFS).
- Mekânlar: Podcast stüdyosu (özgün), cami içi (cemaat secdede, yandan sade figürler), köy yolu, köy kahvesi; mor '10 yıl sonra' kartı.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 2.25, 5.7, 7.0, 8.6, 11.45, 15.9, 19.0, 21.75, 26.45, 29.95, 34.8, 39.05, 43.55, 45.8

## Çıktı
`cikti/imamin_senesi.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
