# ERKEĞİN HAYALİ — çizgi film (göz yormayan sürüm)

19.45 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Sahnede, mavi perde önünde konuşan stand-up
komedyeninin sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın
kahverengi konturlu karakterler, yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Kel, kır sakallı, siyah tişörtlü, kulak mikrofonlu komedyen sahnede anlatır: "Erkeğin hayalinde bile borç var."
Hikâye gün batımında sahilde bir bankta geçer: gözlüklü, turuncu kapüşonlu hayalci yanında kasketli, bıyıklı
arkadaşıyla çay içerken hayal kurar. Hayal bulutunda önce sevgili belirir (kalpler), sonra "50 MİLYON" kartı, "BORÇ"
yazısı ve havada süzülen banknotlar. Arkadaş kaşlarını çatıp "Borç niye abi?" diye sorar, hayalci elini sallar:
"Ödenir…". Sonra "1,20 kredi" ve "İHTİYAÇ KREDİSİ" kâğıdı gelir, üstüne yeşil "ÖDENDİ" damgası vurulur. Arkadaş
"Abi, yenge?" deyince sevgili elinde alışveriş poşetleriyle öne çıkar, arkasında uzun bir fiş açılır ve "DURUYOR"
kartı düşer; hayalci terler. Sonda komedyen avucunu açar: "Bi dur bakalım", yanında "DUR" tabelası. "Göz yormasın"
ayarları:

- 7 çekim (sahne ↔ sahil), sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca yavaşça yakınlaşır; denizdeki dalgalar ve bulutlar çok yavaş kayar
- kartlar ve balonlar hafif büyüyerek gelir; zil, pop, kâğıt hışırtısı, dalga sesi kısık
- kareler arası en büyük değişim yalnızca çekim geçişlerinde

Sonda abone yazısı yok. Kişiler genel çizgi film karakterleri olarak çizildi; isim, logo, filigran ve orijinal başlık
grafiği kullanılmadı (başlık kartı kendi tasarımımız). Komedyenin baş eğimi, göz kırpmaları, gülümsemesi, iki elinin
konumu ve el şekli (işaret parmağı / açık avuç / yumruk) orijinal videodan hareket yakalamayla alındı; ağız hareketi
ses zarfı + harfe göre ağız şekli ile yapılır. Banktaki iki karakter, cümlenin kime ait olduğuna göre sırayla konuşur.

**Çıktı:** `cikti/erkegin_hayali.mp4` (H.264 + AAC, −14.8 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–1.95 | Erkeğin hayalinde bile borç var. | sahne: komedyen; "ERKEĞİN HAYALİ" kartı |
| 1.95–4.6 | "Lan," diyor, "şöyle bi sevgilim olsun… | sahil bankı: hayal bulutunda sevgili ve kalpler |
| 4.6–6.78 | (gülüşmeler) | sahne: komedyen gülümser |
| 6.78–10.9 | 50 milyon borcum olsun." — Borç niye abi? — Ödenir… | sahil: "50 MİLYON / BORÇ", banknotlar; arkadaş "?", hayalci el sallar |
| 10.9–13.72 | (gülüşmeler) | sahne: komedyen |
| 13.72–17.6 | 1,20 kredi çekeceğin, ihtiyaç… o ödenir ya. — Abi, yenge? — Onun borcu duruyor. | sahil: kredi kâğıdı + "ÖDENDİ", sevgili poşetlerle, uzayan fiş, "DURUYOR" |
| 17.6–19.45 | Bi dur bakalım, bi dur. | sahne: komedyen avucunu açar, "DUR" tabelası |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: komedyen (kulak mikrofonu), hayalci (gözlük, kapüşonlu), arkadaş (kasket, bıyık), sevgili
animasyon/js/mekanlar.js   perdeli sahne (deri kanepe, spot), gün batımında sahil (deniz, karşı kıyı, fener direği, korkuluk, bank)
animasyon/js/esyalar.js    çay bardağı, banknot, kredi kâğıdı + "ÖDENDİ" damgası, fiş, alışveriş poşeti, "DUR" tabelası
animasyon/js/cizim.js      bulut/balon, parıltı, kalp, sakin doku katmanları
animasyon/js/cekimler.js   7 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (baş, göz, kaş, el konumu ve şekli), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
hareket/mocap.json         orijinal videodan yakalanan yüz/el/beden noktaları
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install mediapipe numpy                       # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + baş/göz/el hareketi + altyazı verisi
node 3_render.js 4                               # → ../cikti/erkegin_hayali.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 3.5 8.0 17.4     # seçili anları PNG olarak kaydet
```
