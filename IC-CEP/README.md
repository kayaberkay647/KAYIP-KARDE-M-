# İÇ CEP

Nurullah maaş hesabı açtırmaya bankaya gider. Görevli abla 'İşcep kullanıyor musun?' diye sorunca Nurullah önemli bir evrak verildiğini sanır: 'Abla, iç cebe koyacağım da… bu yırtık!' Abla: 'Deli misin sen? Mobil bankacılığı soruyorum!' Piksel referans videosunun retro oyun görünümünde: izometrik kafe, banka şubesi ve tır sahneleri, üstte ANLAŞMA ve İŞLEM göstergeleri, mor ara kart, yırtık cep yakın çekimi, kutulu altyazı. Ablanın sözlerini anlatıcı söylediği için onun ağzı kapalı, sözleri balonda.

- Görünüm: piksel referans videosundaki retro oyun görünümü: sahne 108×192 bloğa indirilir (1 blok = 10×10 piksel), renkler sınırlanır ve hafif dither uygulanır, konturlar bir blok kalınlığında kalır. İzometrik 3/4 odalar, hızlı kesmeler, Pixelify piksel yazılar, yarı saydam koyu kutuda net altyazı. Üstte ANLAŞMA (yanlış anlaşılmayla SIFIR olur) ve İŞLEM (dolup TAMAM olur) göstergeleri. Banka ve uygulama adı görselde yok; altyazıda genel ya da okunuşuyla yazıldı. Karakterler özgündür; gerçek kişilere benzetilmedi.
- Süre: 57.2 sn (video 57.26 sn; son söz 56.86'da biter), orijinal ses korunur (yaklaşık −14.2 LUFS).
- Mekânlar: Kafe (anlatıcı), markasız banka şubesi (dış ve iç: banko, numaratör, duvar saati), yol ve tır, yırtık iç cep yakın çekimi; mor 'MAAŞ HESABI' kartı.
- Geçişler 0,2 sn; videonun sonunda takip/abone yazısı yok.
- Kesmeler: 1.9, 4.42, 7.33, 10.1, 14.22, 16.45, 21.6, 25.4, 31.95, 35.6, 40.2, 43.0, 46.45, 51.0, 54.9

## Çıktı
`cikti/ic_cep.mp4` (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
