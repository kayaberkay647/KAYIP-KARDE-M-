# BENİM BABAM (SAKLAMBAÇ)

Berber dükkânında sırasını bekleyen Sabri babasını anlatır: başını hiç okşamamış, sevgisini hep gizlemiş, 'evin bütün işlerini yaparmış' (anasına 'kalk yemek yap', çocuklara 'kalk ortalığı süpür' diyerek). Tıraş eden berber 'eskiler yufka yüreklidir' der, kendi babasının gönül almak için oyun oynadığını anlatır. Sabri'nin babası da 'saklambaç oynarmış': çocukları odaya kilitler, yalandan bulamazmış, iki üç gün aç susuz kalırlarmış. Piksel referans videosunun retro oyun görünümünde: izometrik berber dükkânı, sıcak tonlu eski ev anıları, üstte hep %0 kalan ŞEFKAT ve berberin artan ŞAŞKINLIK göstergesi, mor SAKLAMBAÇ kartı. İki konuşmacının sesleri perdeden ayrıldı; her birinin ağzı yalnız kendi sözlerinde, anıdaki babanınki yalnız kendi sözlerinde oynar.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Tiny5 piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte hep %0 kalan ŞEFKAT ve berberin artan ŞAŞKINLIK göstergesi. İki konuşmacı ses perdesinden ayrıldı. Anılar sıcak sepya tonlu eski evde geçer. Karakterler özgündür; gerçek kişilere ve programın dekoruna benzetilmedi.
- Süre: 64.0 sn (video 64.27 sn; son söz 63.22'de biter), orijinal ses korunur (yaklaşık −14.9 LUFS).
- Mekânlar: Berber dükkânı (dama karo, ayna, raflar, berber direği, berber koltuğu, bekleme koltuğu), eski ev anıları (kilim, soba, mutfak köşesi, kilitli oda kapısı); mor 'SAKLAMBAÇ' kartı.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 3.4, 6.6, 8.9, 10.9, 13.9, 17.42, 19.9, 21.5, 23.7, 26.88, 31.0, 34.3, 38.1, 43.1, 47.3, 48.3, 50.94, 53.8, 56.9, 60.9

## Çıktı
`cikti/benim_babam_saklambac.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
