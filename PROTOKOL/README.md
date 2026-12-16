# PROTOKOL — çizgi film (göz yormayan sürüm)

55.9 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Bir hocanın cenaze namazında en ön safa geçen
"protokol" üzerine vaazı, sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her
yerde aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma, sakin semboller, beyaz + sarı vurgulu altyazı.

Beyaz takkeli, bıyıklı, beyaz cübbeli hoca camide oymalı ahşap panelin önünde, kürsüde oturup anlatır. Anlattıkları
cami avlusunda bir cenaze namazı olarak canlanır: cemaat saf saf dizilir, eller bağlanır. Takım elbiseli, kırmızı
kravatlı, kendini beğenmiş bir adam avlunun öbür ucundan çalım satarak gelir; saflar yarılır, insanlar yana
itilir, adam en ön safa sıkışır. Yakın çekimde başının üstünde "VEKİL? BAŞKAN? BAKAN? VALİ?" rozetleri belirir.
Hoca parmağını sallar ("PROTOKOL YERİ DEĞİL!"); tabutun üstüne yumuşak bir ışık düşer, "PROTOKOL" oku tabutu
gösterir. İmam adamı arkaya gönderir: adam mahcup, terleyerek en arka safın ucuna gider, ellerini bağlar. Hoca
"Yeter şu protokol işini" der; ama adam yine öne geçer, yanındakiler "ehehe" diye yaltaklanır. "TORPİL? MAKAM?"
sorularından sonra adamın cebindeki eli kırmızı halkayla gösterilir. Hoca kızarır, kulaklarından buhar çıkar,
derin nefes alıp kendini tutar. Sonda adam tabuta bakar, "seni de uzatacaklar oraya" sözüyle yutkunur, elini
cebinden çıkarıp bağlar ve başını eğer. "Göz yormasın" ayarları:

- 15 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca yavaşça yakınlaşır ya da yavaşça kayar (adamın girişi, arka safa dönüş)
- orijinal videonun sallantılı kamerası alınmadı; hocanın baş hareketi güçlü yumuşatıldı
- efektler (ayak sürtmesi, çın, pop, buhar, nefes) çok kısık; kareler arası en büyük değişim çapraz geçişlerde

Sonda abone yazısı yok; orijinal videodaki kanal logosu, başlık yazısı ve filigran alınmadı. Kişiler genel çizgi
film karakterleri olarak çizildi; gerçek isim, unvan sahibi kişi ya da logo kullanılmadı. Hocanın baş eğimi, başını
kaldırıp indirmesi, dönüşü ve kaşları orijinal videodan hareket yakalamayla alındı; kol hareketleri (açık el, işaret
parmağı, iki avuç, yumruk) konuşmaya göre anahtar karelerle verildi. Ağız hareketi ses zarfı + harfe göre ağız şekli
ile yapılır.

**Çıktı:** `cikti/protokol.mp4` (H.264 + AAC, −14.7 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–2.0 | Ulan, cenaze oluyor, | cami içi, kürsüde hoca; "ÖLÜDEN DERS AL" kartı |
| 2.0–4.5 | diziliyoruz, namaz kılacağız. | avlu: cemaat saflara dizilir, eller bağlanır |
| 4.5–6.85 | Oradan kelli felli bir herif geliyor, | avlunun sağı: takım elbiseli adam çalım satarak yürür |
| 6.85–10.4 | o kadar adamı yararak, en ön safa geçiyor. | avlu: saflar yarılır, adam en ön safa sıkışır |
| 10.4–16.6 | Ne ya? Vekilmiş efendim, yok başkanmış, yok bakanmış, valiymiş. | adam yakın: VEKİL? BAŞKAN? BAKAN? VALİ? rozetleri |
| 16.6–19.4 | Kardeşim, burası protokol yeri değil, | hoca parmak sallar; "PROTOKOL YERİ DEĞİL!" |
| 19.4–22.5 | burada ölü yatıyor, protokol o. | tabut yakın, yumuşak ışık; "PROTOKOL" oku |
| 22.5–24.6 | Hiç mi ders almadın ölüden? | hoca, iki avuç açık |
| 24.6–29.6 | Git arkada dur efendice, safına dur, namazını kıl. | imam arkayı gösterir; adam terleyerek arka safın ucuna gider |
| 29.6–33.9 | Yeter şu protokol işini, bırak şu, ölüden hiç mi ders almıyorsun? | hoca eliyle savurur; PROTOKOL + yasak işareti |
| 33.9–38.9 | Geliyor, o kadar adamı yarıyor, ehehe vekil… ehehe başkan… | adam yine öne geçer, yanındakiler yaltaklanır |
| 38.9–44.0 | Bura torpil yeri, makam yeri mi bura? Şu ölüden ders almadın mı? | hoca; TORPİL? MAKAM? rozetleri, işaret parmağı |
| 44.0–45.8 | Bir de eli cebinde! | adam yakın: cepteki ele kırmızı halka |
| 45.8–50.0 | Çok rastlıyorum böyle, oradan patlayacağım, tutuyorum kendimi. | hoca kızarır, kulaktan buhar; derin nefes |
| 50.0–55.9 | Aa, bu ölüden ders almadın mı ha? Biraz sonra seni de uzatacaklar ha oraya. | adam tabuta bakar, yutkunur, elini bağlar, başını eğer |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: hoca (takke, cübbe, kareli gömlek), takım elbiseli adam, 8 cemaat tipi
animasyon/js/mekanlar.js   cami içi (vitray, kandil, oymalı panel, halı), kürsü, cami avlusu + revak, musalla taşı + tabut
animasyon/js/esyalar.js    kart, unvan rozeti, oklu kart, kırmızı vurgu halkası, kulak buharı, ter damlası
animasyon/js/cizim.js      yasak işareti, parıltı, sakin doku katmanları
animasyon/js/cekimler.js   15 çekimlik liste: kamera, saflar, adamın yolu, safların yarılması, pozlar, efektler
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (baş, kaş), altyazi.js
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
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + baş hareketi + altyazı verisi
node 3_render.js 4                               # → ../cikti/protokol.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 7.8 12.0 44.9    # seçili anları PNG olarak kaydet
```
