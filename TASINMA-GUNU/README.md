# TAŞINMA GÜNÜ — çizgi film (göz yormayan sürüm)

70.2 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Bir stand-up gösterisinden alınmış taşınma hikâyesinin
sesi (salondaki kahkahalar dahil) korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde
aynı kalın kahverengi konturlu karakterler, yavaş yakınlaşma, çizgi roman efekt yazıları ve kartlar, beyaz + sarı
vurgulu altyazı.

Anlatıcı sahnede (mikrofonla) hikâyeyi anlatır; anlattıkları ise canlandırılır: evde, sokakta ve bir "hayal" sahnesinde.
"Göz yormasın" ayarları aynen korundu:

- 18 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- balonlar, kartlar ve altyazı hafif büyüyerek ve solarak gelir
- kâğıt dokusu sabit ve kısık; doygunluğu düşük renkler; efekt sesleri kısık
- render kontrolü: kareler arası parlaklık farkı küçük (çıktıda ölçüldü)

Sonda abone düğmesi yok; video anlatıcının elini yüzüne kapatıp gülmesiyle biter.
Komedyen genel bir çizgi film karakteri olarak çizildi; adı, mekânın logosu ve videodaki filigranlar kullanılmadı.
Altyazıdaki argo kelime çıkarıldı.

**Çıktı:** `cikti/tasinma_gunu.mp4` (H.264 + AAC)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–3.4 | Sonra çocuklar arka arkaya doğunca bir gerginlik oldu tabii evde. | sahne: düşünce bulutunda iki bebek art arda, "GERGİNLİK" ölçeri yükselir |
| 3.4–7.5 | O dönemde bir de ev taşıma durumumuz oldu. Adamlar evi taşımaya geldi. | koliler, salon; "TAŞINMA GÜNÜ" kartı, kapı "TAK TAK", nakliyeciler girer |
| 7.5–13.6 | Buzdolabının etrafına bir tane ip sarıp seninle konuşurken buzdolabını kaldırıp böyle giden adamlar… | ip sarılır, "Nerelisin abi?" diye laflarken dolabı sırtlanıp gider ("HOP!") |
| 13.6–18.1 | Ve benim annem ayrı, karım ayrı bu adamlara çığlık çığlığa bağırıyor. | TABAK kolisini taşıyan nakliyecilere "DİKKAT!", "YAVAŞ!" |
| 18.1–23.6 | Bunları salona çektim, kapattım kapıyı. "Ne yapıyorsunuz? Beni mi öldürtmeye çalışıyorsunuz?" — "Ne alakası var?" | içeri alır, kapı kapanır ("KÜT"), azarlar |
| 23.6–29.3 | "Şimdi adama bağırıyorsun. Adam da sana 'Ne diyorsun?' diyecek, ben de 'Sen ne diyorsun?' diyeceğim. Beni öldürecek!" | hayal sahnesi (bulut çerçeve): sonunda anlatıcı kanat ve haleyle yükselir |
| 29.3–31.3 | "Sen karışma." — "Ya bak, karışma da…" | ikili plan |
| 31.3–35.5 | Biraz önce bağırdığın adam kolunun altına kurutma makinesini aldı. | makine koltuk altında, "60 KG" etiketi, ıslık notaları |
| 35.5–38.4 | "Elim boş gitmeyeyim, şu kutuyu versene, kolumun altına." | KİTAP kolisini gösterir, koltuk altını açar |
| 38.4–40.1 | Ben o kutuyu yerden kaldıramadım ya! | kıpkırmızı zorlanır ("ıııh!"), nakliyeci arkada sırıtır |
| 40.1–43.0 | "Ya, böyle insanlara bağırıyorsunuz" dedim yani… | sahne |
| 43.0–46.5 | Dediler ki bana: "Sen yukarıya çık, kamyonun orada dur." | ikisi kapıyı gösterir; balonda ok + kamyon |
| 46.5–49.5 | Ben de kamyona çıktım. Karımı, annemi o adamlarla bıraktım. | kamyon kasasında çay keyfi; evin penceresinden "!!!" |
| 49.5–53.4 | Daha doğrusu adamları karımla annemle baş başa bıraktım. | köşeye sıkışmış nakliyeciler, gözlükte parıltı, "GLUP" |
| 53.4–58.8 | Sonra bu herifler işlerini bitirdiler… "Kusura bakmayın, iki çocuk üst üste oldu, hepimiz gerginiz." | dolu kamyonun önünde özür; bebekler ve "GERGİNLİK" ölçeri geri döner |
| 58.8–63.9 | Dedi ki: "Abi, biz sana üzülüyoruz." (kahkaha) | elini omzuna koyar, gözünde yaş; anlatıcı anlamaz ("?") |
| 63.9–67.2 | "Niye abi?" — "Biz gidiyoruz, sen kalıyorsun." | kamyon el sallayarak gider, evden "!!!", "INGAA!" |
| 67.2–70.2 | (kahkaha) | sahne: anlatıcı elini yüzüne kapatıp güler |

Sahnedeki anlatıcının baş eğimi, başı kaldırıp indirmesi, baş çevirmesi, göz kırpmaları, kaş kaldırması ve gülümsemesi
orijinal videodan (MediaPipe yüz takibi) alınır. Ağız hareketi ses zarfı + harfe göre ağız şekli (a/e/ı-i/o-u/m-b-p) ile
yapılır; hikâye sahnelerinde ağzı, o anda sözü söyleyen karakter oynatır.

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: anlatıcı (dolgun sakal), karısı, annesi (gözlük, topuz), iki nakliyeci (şapka, tulum), bebek
animasyon/js/mekanlar.js   stand-up sahnesi, taşınma günü salonu (kapı, koliler), sokak + apartman, hayal arka planı
animasyon/js/esyalar.js    mikrofon, iple sarılan buzdolabı, kurutma makinesi, kamyonet, çay bardağı, kanat + hale, nota, bağırma balonu
animasyon/js/cizim.js      ölçer kartı, bulut/balon, ışıltı, sakin doku katmanları
animasyon/js/cekimler.js   18 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (anlatıcının yüz hareketi), altyazi.js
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
node 3_render.js 4                               # → ../cikti/tasinma_gunu.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 12.4 28.9 47.7   # seçili anları PNG olarak kaydet
```

Orijinal video repoda tutulmuyor (`*.mp4` yok sayılıyor); 2. adım sesi oradan aldığı için videonun yolu gerekir.
