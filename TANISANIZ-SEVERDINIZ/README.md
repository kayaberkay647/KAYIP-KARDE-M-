# TANISANIZ SEVERDİNİZ — çizgi film (göz yormayan sürüm)

23.8 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Bir TV programından alınmış kısa konuşmanın sesi
(stüdyodaki kahkaha ve alkış dahil) korunarak, gönderilen referans animasyonun tarzında baştan çizildi:
düz renkli, her yerde aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma, çizgi roman efekt yazıları ve kartlar,
beyaz + sarı vurgulu altyazı.

İstek "göz yormasın" olduğu için referanstaki hareketli efektler yumuşatıldı:

- az ve uzun çekim (7 çekim, 2.3–4.9 sn), sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, patlama zemini, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- kartlar, balonlar ve altyazı "pat" diye değil, hafif büyüyerek ve solarak gelir
- kâğıt dokusu sabit ve kısık (titremez); ışık şeritleri ve vinyet daha soluk
- doygunluğu düşük, pastel renkler; efekt sesleri kısık
- render kontrolü: kareler arası ortalama parlaklık farkı en fazla 10/255

Sonda abone düğmesi yok; video sunucunun ağzına fermuar çekip göz kırpmasıyla biter.
Sunucu genel bir çizgi film karakteri olarak çizildi; programın adı, logosu, telefon numarası ve filigran kullanılmadı.

**Çıktı:** `cikti/tanisaniz_severdiniz.mp4` (H.264 + AAC, -14.3 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–2.3 | Ben biraz hırçın biriyim, bunu kabul ediyorum. | stüdyo, orta plan: "HIRÇINLIK" ölçeri yükselir, elini göğsüne koyar |
| 2.3–5.75 | Ondan sonra bir de maalesef işte hep böyle düşündüğüm ağzımdan çıkıyor. | yakın: düşünce bulutundaki "#?!" kesik çizgili okla konuşma balonuna iner, "FİLTRE YOK" |
| 5.75–10.6 | Her zaman olmaması lazım ama… Tanısanız severdiniz! | parmak kaldırır, omuz silker, saçını kabartır, kalpler; sonra kahkaha ("HA HA") |
| 10.6–14.55 | (kahkaha, alkış) En azından doğruyu söylüyorum yani, | seyirci tribünü: gülüp alkışlarlar, sonra başlarını sallayıp başparmak kaldırırlar |
| 14.55–17.5 | kimsenin arkasından kuyusunu kazmıyorum. | parkta kazılmış çukur ve kürek; yasak işareti belirir, başını sallar |
| 17.5–20.2 | Yani neyse o. Ama tabii hani | avuçlar açık; sonra parmağını kaldırıp yana bakar, ampul |
| 20.2–23.8 | her zaman da insanın içinden geçeni söylememesi lazım. | yakın plan: düşünce bulutu, parmak sallar, ağzına fermuar çeker, göz kırpar |

Sunucunun baş eğimi, başı indirmesi, baş çevirmesi, göz kırpmaları, kaş kaldırması ve gülümsemesi orijinal videodan
(MediaPipe yüz takibi) alınır; seyirci planındaki kareler (12.0–14.85 sn) atlanır. Ağız hareketi ses zarfı + harfe göre
ağız şekli (a/e/ı-i/o-u/m-b-p) ile yapılır.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: sunucu (gür dalgalı sarı saç, kırmızı bluz, fiyonk, makyaj), 9 seyirci tipi
animasyon/js/mekanlar.js   TV stüdyosu + sunucu masası, "CANLI" etiketi, seyirci tribünü, park + kuyu
animasyon/js/cizim.js      ölçer kartı, bulut/balon, kalp, ampul, yasak işareti, sakin doku katmanları
animasyon/js/cekimler.js   7 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (sunucunun yüz hareketi), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
hareket/mocap.json         videodan çıkarılan ham yüz verisi
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install numpy mediapipe opencv-python-headless       # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller   # (isteğe bağlı, mocap.json hazır)
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + yüz + altyazı verisi
node 3_render.js 4                               # → ../cikti/tanisaniz_severdiniz.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 5.5 13.9 23.5    # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.
