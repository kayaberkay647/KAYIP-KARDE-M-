# ZALIMIN KIZI — çizgi film (göz yormayan sürüm)

21.75 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Akşamüstü scooter üstünden çekilmiş bir sitem videosunun
sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın kahverengi konturlu
karakterler, yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Anlatıcı, açık mavi scooteruyla akşam yolunda söylenir. Anlattıkları ışıklı bir makyaj aynasının önünde canlandırılır:
gözlere lens, burna estetik (bant), dudağa dolgu (şırınga), saça kaynak. Üstteki dört kutulu liste her dokunuşta "DOĞAL"
yüzünden "YENİ" yüzüne döner. Sonra kız yeni hâliyle bile surat asar, "MEMNUN DEĞİL" ibresi kırmızıya kayar; anlatıcı
"Zalımın kızı!" diye bağırıp yoluna devam eder. "Göz yormasın" ayarları aynen korundu:

- 9 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır (sonda yavaşça geri çekilir)
- yol çizgileri ve sokak lambaları sakin bir hızla akar; ayna ampulleri titremez
- kartlar, balonlar ve altyazı hafif büyüyerek ve solarak gelir; efekt sesleri kısık

Sonda abone yazısı yok. Kişiler genel çizgi film karakterleri olarak çizildi; videodaki tabelalar ve yazılar kullanılmadı.
Orijinal videoda yüz görünmediği için anlatıcının baş hareketi, kaşları ve göz kırpması sesin vurgularından üretildi;
ağız hareketi ses zarfı + harfe göre ağız şekli ile yapılır.

**Çıktı:** `cikti/zalimin_kizi.mp4` (H.264 + AAC)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–1.4 | Allah kadına göz verdi, | akşam yolu: scooterlı anlatıcı |
| 1.4–3.0 | gitti lens taktı. | ayna: iki lens süzülür, gözler açık maviye döner; "GÖZ → LENS" |
| 3.0–5.6 | Burun verdi, gitti estetik yaptı. | burun bandı, burun küçülür; "BURUN → ESTETİK" |
| 5.6–8.2 | Dudak verdi, gitti dolgu yaptı. | şırınga, dudaklar dolgunlaşır; "DUDAK → DOLGU" |
| 8.2–10.8 | Saç verdi, gitti kaynak yaptı. | saçlar bele kadar uzar; "SAÇ → KAYNAK" |
| 10.8–14.2 | Ya bana söylesene şimdi neden surat asarsın ki, heee? | yol: elini açar; düşüncede surat asan kız, "HEEE?" |
| 14.2–17.1 | Ya seni yaratan Rabbin bir kere memnun edememiş. | ayna: kollar kavuşturulmuş, "MEMNUN DEĞİL" ibresi kırmızıya kayar |
| 17.2–18.9 | Ben nasıl seni memnun edeyim, heee? | yol (yakın): eli göğsünde, sonra açar; "HEEE?" |
| 19.0–21.7 | Zalımın kızı! | yol (geniş): bağırır, kamera yavaşça geri çekilir |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: sürücü (bere, şişme mont), kadın (iris, burun, dudak, saç uzunluğu değişebilir)
animasyon/js/mekanlar.js   akşamüstü yol (perspektif, akan çizgiler, sokak lambaları), ışıklı ayna, makyaj masası
animasyon/js/esyalar.js    açık mavi scooter (önden), lens, şırınga, rüzgâr çizgileri, dönen etiket, kart, balon
animasyon/js/cizim.js      bulut/balon, ışıltı, ölçer kartı, sakin doku katmanları
animasyon/js/cekimler.js   9 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (sesten üretilen baş hareketi), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   2_veri_hazirla.py, 3_render.js, kare_onizle.js
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install numpy                                 # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + baş hareketi + altyazı verisi
node 3_render.js 4                               # → ../cikti/zalimin_kizi.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 2.7 7.9 15.0     # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.
