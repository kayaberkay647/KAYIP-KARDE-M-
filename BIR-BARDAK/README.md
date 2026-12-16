# BİR BARDAK — çizgi film (göz yormayan sürüm)

61.5 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Siyah-beyaz bir sohbet programı kesitinin sesi korunarak,
önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın kahverengi konturlu karakterler,
yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Konuk, arkasında gece şehir manzarası olan bir stüdyoda beyaz koltukta oturur. Anlattıkları canlandırılır: erkeğin
salonunda kankasıyla konsol oynaması ("Ne oldu?" — "Yok bir şey."), kavganın sebebi olan bardak, kanka tavsiyesi ("Ara!"),
kadının salonunda en yakın arkadaşın "Açma!" demesi, arkadaşla kaynaşamamak ve sondaki "Bizde bu kadar basit."
"Göz yormasın" ayarları aynen korundu:

- 16 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- kartlar, balonlar ve altyazı hafif büyüyerek ve solarak gelir
- televizyon ışığı titremez, çok yavaş "nefes alır"; kar sahnesi sakin ve kısık
- kâğıt dokusu sabit ve kısık; efekt sesleri kısık

Sonda abone düğmesi ya da yazısı yok. Konuk ve hikâyedeki kişiler genel çizgi film karakterleri olarak çizildi; programın
adı, logosu ve videodaki filigran kullanılmadı. Kız arkadaşın adı altyazıda "S." olarak kısaltıldı.

**Çıktı:** `cikti/bir_bardak.mp4` (H.264 + AAC)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–3.0 | Bence bir kadının en büyük düşmanı en yakın arkadaşıdır. | stüdyo: düşünce bulutunda iki kız arkadaş, "DÜŞMAN? / EN YAKIN ARKADAŞ" |
| 3.0–6.1 | Şimdi biz ayrıldığımızda ya da kavga ettiğimizde biz de şöyle oluyor. | stüdyo (geniş): "ERKEKLERDE", kırık kalp |
| 6.2–8.5 | Ben bir yere gidiyorum, eve gidiyorum. Bana yakın arkadaşım şöyle diyor: | salon: eve girer; kanepedeki kanka el sallar, "KANKA" kartı |
| 8.6–12.4 | Atıyorum bir şey oynuyoruz, konsol oynuyoruz. "Ne oldu?" — "Yok bir şey." | kanepede konsol, "KONSOL" kartı |
| 12.4–18.5 | 10 dakika sonra "Ne oldu?" — "Yok bir şey." — "Ne oldu? Bir şey var." — "S. ile kavga ettik ya." | iki kez "10 DK SONRA"; kanka oyunu bırakır, kırık kalp |
| 18.6–20.2 | İşte, "Bardağı şuraya koyma" dedi. | anı: masa yakın planı, bardak çıplak masaya konur; "KAVGA SEBEBİ", yasak işareti, "KOYMA!", altlığa ok |
| 20.4–22.9 | "Oğlum, sen bu kızı seviyor musun?" — "Seviyorum." — "O seni seviyor mu?" | kanka elini omzuna koyar; kalpler |
| 23.1–26.4 | "Tamam, suç sendedir oğlum. Ara. Ara. Özür dile. Ne olacak? Bir bardak değil mi?" | "SUÇ SENDE", "ARA!", "BİR BARDAK" |
| 26.6–28.0 | …diyorsun ve bir an seni arıyorum. | telefon kulakta, "ARANIYOR…" ekranı |
| 28.7–33.9 | Senin yanında bir kız arkadaşın var. Diyor ki: "Açma! Açma! Yarım saat sonra story at!" | kadının salonu: "KADINLARDA"; telefon çalar, arkadaşı bileğini tutar, "AÇMA!"; "30 DK SONRA" + story |
| 34.0–36.1 | Ya sen zaten açsan biz zaten barıştık! | "ÇALIYOR…"; açılmayan telefon, ter damlası, iki kalpli düşünce |
| 36.3–42.5 | Bizim bu kadar basit oluyorken, kadınların taktik taktik üstüne… Sonra ne oluyor? Ben seninle barışıyorum. Ama ne oldu? | stüdyo: "BASİT" ve üst üste "TAKTİK" kartları, kalpler, "?" |
| 42.7–49.3 | En yakın arkadaş her şeyi bildiği için biz onunla bir türlü kaynaşamıyoruz. Bu sefer ondan başka info, benden başka info. | soğuk bakış, "HER ŞEYİ BİLİYOR", kar tanesi; "İNFO A" / "İNFO B" fısıltıları |
| 49.6–53.2 | Yalnızlaşmaya başlıyorsun, ortamda çok çirkin hareketler, yani böyle soğuk soğuk. | mavi ton, sakin kar; "YALNIZ", "SOĞUK SOĞUK" |
| 53.3–55.8 | O yüzden ben daha mahrem kalsın isterim yani. | stüdyo: parmak dudakta, kilit + "MAHREM" |
| 55.9–61.1 | "Ne oldu kanka?" — "S. ile kavga ettik, bardak yüzünden." — "Ara oğlum. Sen haksızsındır." Bizde bu kadar basit. | kanepe: kanka tavsiye eder, anlatıcı telefonu açar, kalpler; "BU KADAR BASİT" ✓ |

Stüdyodaki konuğun baş eğimi, başı kaldırıp indirmesi, baş çevirmesi, göz kırpmaları, kaş kaldırması ve gülümsemesi
orijinal videodan (MediaPipe yüz takibi) alınır. Ağız hareketi ses zarfı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p) ile
yapılır; hikâye sahnelerinde ağzı, o anda sözü söyleyen karakter (kanka, anlatıcı ya da kızın arkadaşı) oynatır.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: anlatıcı (sakal, gömlek + hırka), kanka (hardal kazak), kız arkadaş, kızın arkadaşı (topuz)
animasyon/js/mekanlar.js   gece manzaralı stüdyo, erkeğin salonu (akşam), kadının salonu, kanepe/koltuk, sehpa, masa yakın planı
animasyon/js/esyalar.js    bardak, oyun kumandası, telefon (kulakta / ekranlı / masada), kar tanesi, kilit, kart, balonlar
animasyon/js/cizim.js      bulut/balon, kalp, yasak işareti, onay rozeti, sakin doku katmanları
animasyon/js/cekimler.js   16 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (konuğun yüz hareketi), altyazi.js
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
node 3_render.js 4                               # → ../cikti/bir_bardak.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 10.2 30.6 48.8   # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.
