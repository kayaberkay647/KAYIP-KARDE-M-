# ÜMİTSİZ OLMA — çizgi film (göz yormayan sürüm)

26.5 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Gece avlusunda oturan yaşlı bir hocanın tövbe ve
Allah'ın rahmeti üzerine anlattıkları, sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz
renkli, her yerde aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma, sakin semboller, beyaz + sarı vurgulu
altyazı.

Beyaz sarıklı, uzun ak sakallı, siyah cübbeli hoca cami avlusunda bankta oturup anlatır. Anlattıkları bir kulun
hikâyesi olarak canlanır: gece yolunda sırtında kara bir günah çuvalıyla yürüyen adam durur, çuvalı yere bırakır,
ellerini açıp tövbe eder, gözünden yaş süzülür. Eski bir kapıyı kapatıp kilitler ("bir daha o kötülüklerine
dönmese"), arkasını dönüp ufuktaki ışığa yürür. Şafakta seccadesinde dua ederken yanındaki kara taşlar havalanır ve
birer birer nur kürelerine döner ("Furkân 70"). Gecede bir tepede çıplak ağacın yanında başı önde oturan adam
"Kulum!" sözüyle başını kaldırır; şafak söker, rahmet yağar, ağaç çiçek açar. Sonda hoca, gökyüzü ağarırken ("Zümer
53") ellerini açıp dua eder; arkada nur küreleri yükselir. "Göz yormasın" ayarları:

- 7 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca yavaşça yakınlaşır, kapı sahnesinde yavaşça yana kayar
- gece → şafak geçişleri birkaç saniyeye yayılır; efektler (rüzgâr, kapı, anahtar, çan, yağmur) çok kısık
- kareler arası en büyük değişim yalnızca çekim geçişlerinde

Sonda abone yazısı yok; orijinal videonun sonundaki tanıtım kartı alınmadı (ses konuşma bitince yumuşakça
kısılır). Kişiler genel çizgi film karakterleri olarak çizildi; isim, logo ve filigran kullanılmadı. Hocanın baş
eğimi, başını kaldırıp indirmesi, göz kırpmaları ve sağ elinin hareketi (işaret parmağı / açık avuç) orijinal
videodan hareket yakalamayla alındı; orijinaldeki yakın çekim kareleri (farklı kamera açısı) ayıklandı. Ağız hareketi
ses zarfı + harfe göre ağız şekli ile yapılır. Ayet kartlarında yalnızca sure adı ve ayet numarası yazar.

**Çıktı:** `cikti/umitsiz_olma.mp4` (H.264 + AAC, −15.1 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–1.9 | Bir mümin elli, yüz sene… | avlu (gece): hoca; "ÜMİTSİZ OLMA" kartı |
| 1.9–4.6 | …günah işlemiş, ondan sonra tövbe etmiş, | gece yolu: kara çuvallı adam durur, çuvalı bırakır, ellerini açar, gözyaşı |
| 4.6–7.0 | bir daha o kötülüklerine dönmese, | eski duvar: kapıyı kapatıp kilitler, ışığa yürür |
| 7.0–10.9 | "Ben o kulumun bütün günahlarını…" — Buraya dikkat edin — | avlu: hoca, işaret parmağı |
| 10.9–15.4 | "onların seyyiatlarını, günahlarını sevaba çeviririm." | şafakta oda, seccade: kara taşlar nur kürelerine döner; "Furkân 70" |
| 15.4–20.0 | Allah o kullarına diyor: "Kulum! Benim rahmetimden ümitsiz olma." | tepe: başını kaldırır, şafak, rahmet yağmuru, ağaç çiçek açar |
| 20.0–26.5 | Allah bütün günahları bağışlayandır. Rabbim bizi onun rahmetini uman kullarından eylesin. | avlu (şafak): "Zümer 53", hoca dua eder, nur küreleri yükselir |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: hoca (sarık, uzun ak sakal, cübbe), tövbe eden adam; diz çökme pozu
animasyon/js/mekanlar.js   cami avlusu (gece → şafak), gece yolu, eski duvar + kapı, şafakta oda + seccade, tepe + ağaç
animasyon/js/esyalar.js    ayet kartı, günah çuvalı, kara taşlar, nur küreleri, rahmet bulutu ve yağmuru, gözyaşı
animasyon/js/cizim.js      parıltı, sakin doku katmanları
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
node 3_render.js 4                               # → ../cikti/umitsiz_olma.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 3.5 13.9 19.2    # seçili anları PNG olarak kaydet
```
