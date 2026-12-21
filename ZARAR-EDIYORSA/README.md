# ZARAR EDİYORSA

Karadeniz'de bir köy camisinde hoca cemaate dert yanar: herkes gurbete gitmiş, toplanan para yetmemiş, iki yüz lira açık var. Cemaatten bir Laz kalkar: 'Hocam, zarar ediyorsa kapatalım camiyi!' Piksel referans videosunun retro oyun görünümünde: yeşil yamaçlı Karadeniz köyü, izometrik cami içi, üstte KASA ve CEMAAT göstergeleri, mor masraf kartı, kutulu altyazı. Anlatıcı dış ses; hocanın ve Laz'ın ağzı yalnız kendi sözlerinde oynar.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Tiny5 piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte KASA ve CEMAAT göstergeleri. Karakterler özgündür; gerçek kişilere benzetilmedi.
- Süre: 20.5 sn (video 20.57 sn; son söz 18.36'da biter), orijinal ses korunur (yaklaşık −14.3 LUFS).
- Mekânlar: Karadeniz köyü (yeşil yamaçlar, çay sıraları, ahşap evler, cami ve minare), cami içi (kırmızı halı, mihrap, kemerli pencereler, bağış kutusu); mor 'MASRAFLAR' kartı.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 1.95, 5.9, 7.45, 11.72, 14.6, 16.3, 18.5

## Çıktı
`cikti/zarar_ediyorsa.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
