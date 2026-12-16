# SARILMAK — çizgi film (göz yormayan sürüm)

33.6 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film; sondaki 2.6 sn "Bulmuşken kaybetme! Takip et, sen de kahkahaya boğul!" kapanış kartıdır. Sokak röportajında "En son kime sarıldın?" sorusuna
gülerek cevap veren amcanın sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her
yerde aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma, beyaz + sarı vurgulu altyazı.

Tepesi açık, kocaman kara bıyıklı, zeytin yeşili ceketli amca sonbahar sokağında mikrofona konuşur ("25 GÜN" rozeti,
"VAN" tabelası). Anlattıkları canlanır: oturma odasında iki torunu ona sarılır, kalpler yükselir. Kollarını açıp
hanımına yaklaşır; hanım kollarını kavuşturup döner, duvara boynuzlu bir canavar gölgesi düşer ("CENEVAR!"), amca
donakalır. Yan yana iki ev: komşu sabah çantasıyla işe çıkar, hanımı kapıda el sallar, kalpler uçuşur ("Allah'a
emanet ol"). Amca kapısından çıkınca hanımı pencereden yumruk sallar, tepesinde küçük bir fırtına bulutu ("Allah
belanı versin"); amca omuz silker. Sonda amca kameraya güler.

- 9 çekim, 0.4 sn çapraz geçiş; sarsıntı, ani zoom, flaş yok; efektler çok kısık
- muhabirin sorusu altyazıda görünür, amcanın ağzını oynatmaz; amcanın baş hareketi, göz kırpması ve gülümsemesi
  orijinal videodan hareket yakalamayla alındı
- orijinaldeki filigran, kanal logosu ve sondaki kapanış müziği alınmadı; kişiler genel çizgi film karakterleri

**Çıktı:** `cikti/sarilmak.mp4` (H.264 + AAC, −15.2 LUFS)

## Yeniden üretmek

```bash
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller
python3 2_veri_hazirla.py /yol/orijinal.mp4
node 3_render.js 4                               # → ../cikti/sarilmak.mp4
```
