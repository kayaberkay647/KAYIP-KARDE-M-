# PARA BİRİMİ

Oğul, kanepede oturduğu abisine annesini anlatır: ne alsa değiştirir; kazak gider, çanta gider. Sonunda hediye almaktan vazgeçip annesine para verir. 'Ne aldın?' diye sorunca annesi gülümser: 'Ben onu dolar yaptım.' Parayı bile değiştirmiştir. Piksel referans videosunun retro oyun görünümünde: izometrik salon, mutfak, mağaza kasası ve ev kapısı; üstte İADE sayacı ve hep %0 kalan TUTTURMA göstergesi; turuncu ve pembe ara kartlar, dönüp dolara dönüşen markasız banknot. Anlatan oğulun ağzı kendi sözlerinde oynar; annenin sözü balonda verilir.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Tiny5 piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte İADE sayacı ve hep %0 kalan TUTTURMA göstergesi. Banknotlar markasız ve portresizdir. Karakterler özgündür.
- Süre: 22.3 sn (video 22.87 sn; son söz 21.80'de biter), orijinal ses korunur (yaklaşık −14.1 LUFS).
- Mekânlar: Salon (kanepe, halı, saksı), mağaza kasası, mutfak, ev kapısı; turuncu 'HİÇ Mİ?' kartı ve dönerek dolara dönüşen banknotlu pembe kart.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 1.8, 3.6, 4.6, 5.4, 6.2, 6.9, 8.66, 12.2, 13.55, 14.6, 15.72, 17.45, 19.7

## Çıktı
`cikti/para_birimi.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
