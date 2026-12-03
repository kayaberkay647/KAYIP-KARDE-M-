# KAYNANAMIN MUSKASI — Seri Kitabı

30 bölümlük dikey (9:16) 2D korku dizisi. Her bölüm ~2,5 dakika, Türkçe seslendirme, ekranda altyazı.
Bu dosya 30 bölüm boyunca **değişmeyecek** kuralları tutar: karakterlerin görünüşü ve sesi, mekânlar, görsel dil, hikâye sırları.

---

## 1. Format (referans videodaki yapı)

| Öğe | Kural |
|---|---|
| Görüntü | 1080×1920, 30 fps, düz 2D çizim; eklemli kollar, kalın koyu kontur, yumuşak gölge, köşelerde karartma (vinyet) |
| Kurgu | Ortalama 2,5–4 sn'lik çekimler. Uzun replikler çekim içinde açı değiştirerek kesilir |
| Açılış | **Soğuk açılış**: jenerik yok. İlk kare doğrudan bir yakın plan + iç ses (ör. "Sabah mı olmuş?") |
| Anlatım | Duyulan her replik ekranda konuşan karakterin ağzından çıkar (dudak senkronu + konuşurken baş hareketi). İç ses yalnızca yüz görünmüyorken (ara çekim, karartma, eskiz) kullanılır. İstisna: kapı arkası, karanlık siluet |
| Kamera | Repliklere bağlı anahtar kareler: konuşana döner, yürüyeni takip eder, duygusal anda yaklaşır, korku vurgusunda sarsılır |
| Süre | Hedef ~2,5 dk (Shorts/Reels 3 dk sınırının altında) |
| Altyazı | Merriweather Kalın İtalik, beyaz, yumuşak koyu gölge; ekranın %69 yüksekliğinde, kısa parçalar hâlinde |
| Bitiş | Krem kâğıt üstünde **karakalem eskiz**, kalem sesiyle çizilir (bölümün kilit nesnesi). Altyazı yok |
| Ses | İç ses ve diyalog öne; ortam sesi (kuş, kalabalık, gece, saat) konuşmada kısılır; korku vurguları (stinger) yalnız dönüm anlarında |
| Ses seviyesi | −14 LUFS, tepe −1 dB |

### Renk tonları (ana.js → `ton`)
| Ton | Ne zaman | Görünüm |
|---|---|---|
| `sabah` | Bugün, olaydan önce | Sıcak, pencereden yumuşak ışık |
| `soguk` | Bugün, korkudan sonra | Rengi solmuş, hafif mavi |
| `ani` | Geçmiş (geri dönüş) | Sepya-sıcak, güçlü vinyet, film greni |
| `ani_gece` | Geçmişte gece | Lacivert + az sepya, çok karanlık köşeler |
| `gece` | Bugün gece | Lacivert, ay ışığı |
| `eskiz` | Kapanış | Krem kâğıt |

Geçişler: düz kesme (varsayılan) · `karart` (zaman atlaması) · `beyaz` (geçmişe dönüş, "whoosh" sesiyle).

---

## 2. Karakterler

Görünüşler `proje/animasyon/js/karakter.js → TASARIM`, kıyafetler `KIYAFET`, sesler `proje/seri.json` içinde sabittir.

### Zeynep — gelin, 24
- **Görünüş:** Beline kadar koyu kahve saç, ortadan ayrık; ela gözler; açık ten, pembe yanaklar.
- **1. bölümden sonra:** Saçı çene hizasında, düzensiz kesik (`kesik: true`). Saç ancak bölümlerin ilerisinde, büyü bozulursa uzar.
- **Kıyafetler:** `bindalli` (kırmızı kadife, altın sırma; kına gecesi), `gecelik` (krem, dantel yaka).
- **Ses:** ElevenLabs *Cansu – Young and Soft* (`SMRHdMmNcA5RcHlk7xCP`).
- **Kişilik:** Yumuşak, iyimser, insanlara inanmak ister. Korktuğunda önce kendinden şüphelenir ("rüya mıydı?").

### Nermin — kaynana, 56
- **Görünüş:** Bordo zemin üstüne krem çiçek desenli başörtüsü, alnında koyu saç görünür, çenenin altında altın iğne. Kahve hırka, krem bluz, lacivert uzun etek. Koyu gözler, ince koyu dudaklar, göz altı ve gülüş çizgileri.
- **Aksesuar:** Desenli kahve deri omuz çantası (1. bölümde Zeynep'in saçı bu çantada).
- **Ses:** ElevenLabs *Hurrem – Clear, Warm and Narrator* (`TASY7VCrU29rEMoYFTGG`). Gece fısıltıları aynı sesle, yankılı (`ortam: fisilti`).
- **Oyunculuk:** Dışarıya hep tatlı ("gelinim", "kızım"). Gülümsemesi bir an donar, gözleri soğur (`ifade: sinsi / soguk`).

### Selin — Zeynep'in kuzeni ve en yakın arkadaşı, 25
- **Görünüş:** Omuz boyu dalgalı kestane saç, yandan ayrık; yeşil gözler. Hardal kazak, mavi kot.
- **Ses:** ElevenLabs *Beyda – Young and Friendly* (`dOQlT8TikdF47jfPQXpe`).
- **Rolü:** Şakacı ama dikkatli; kaynananın tuhaflığını ilk fark eden. Dizinin akıl hocası ve müttefiki.

### Emre — damat, 27 (3. bölümden itibaren)
- **Görünüş:** Kısa koyu kahve saç, yandan ayrık, kulaklar açık; kahve gözler. Lacivert damatlık, beyaz gömlek, gümüş kravat, yakada beyaz çiçek (`damatlik`).
- **Ses:** ElevenLabs *Kaya – Friendly and Powerful* (`Vv1QW9Yx3WB2mLKFmyZG`).
- **Kişilik:** İyi niyetli, neşeli, annesine körü körüne bağlı; tuhaflıkları "heyecan"a yorar. 12. bölümde "ayırma büyüsü" altında.

### Hatice — Zeynep'in annesi, 50 (3. bölümden itibaren)
- **Görünüş:** Kır düşmüş koyu kahve saç, ensede topuz; başörtüsüz. Adaçayı yeşili hırka, krem bluz, kahve etek (`hatice`). Elinde bakır tas.
- **Ses:** ElevenLabs *Nursel – Natural and Calm* (`xbDrc2x8CZgoKHbSCuRg`).
- **Rolü:** Sıcak, geleneklere bağlı. Kızının arkasından döktüğü su kararır; bunu gören tek yetişkin.

### Kostüm notları
- Zeynep 2. bölümden itibaren düğün günü: beyaz gelinlik (`gelinlik`), beyaz tül duvak + gümüş taç (`duvakTip: 'beyaz'`), 3. bölümde belinde kırmızı kuşak (`kusak`), bileğinde kırmızı ip (`bilekIp`, 3. bölümden itibaren kalıcı).

### Sonraki bölümlerde girecekler (görünüş/ses o bölümde sabitlenecek)
- **Hoca Sabri** — muskaları yazan yaşlı hoca. 22. bölümde ölmeden önce konuşur.
- **Eski gelinler** — fotoğraflarda ve defterde görülen altı kadın.

---

## 3. Mekânlar (`mekan.js`)

| Mekân | Yerleşim (soldan sağa) |
|---|---|
| **ODA** — Zeynep'in baba evindeki odası | Tuvalet masası + oval ayna · duvar saati · pencere (pembe perde, tül) · çerçevede Zeynep–Emre fotoğrafı · tek kişilik yatak (lila yorgan) · komodin + abajur · ahşap kapı (sağda, kol ve anahtar) |
| **SALON** — kına gecesi | Sedirlerde misafirler · mum sehpası · kırmızı kadife fon ("Kına Gecesi / Zeynep ♥ Emre") · gelin koltuğu · ışık zinciri · kilim |

| **APARTMAN** — baba evinin önü (öğle) | Komşular ve Selin solda · bakır taslı anne üst basamakta (eşik y −60) · cam giriş kapısı "12" · çiçekli pencereler · kaldırım · süslü beyaz gelin arabası (önü solda, güller ve kurdeleler) · ağaç |
| **ARABA İÇİ** | Arka koltukta Zeynep (solda) ve Emre (sağda) · arka camda geride kalan yol ve konvoy · yan camlarda akan manzara |
| **DİKİZ** | Arka koltuktan öne: ön cam, yol, öndeki konvoy arabası · ortada dikiz aynası (Nermin'in yüzü) · önde sürücü ve Nermin arkadan |
| **EV** — kaynananın evi (akşam) | İki katlı eski ahşap ev · üst katta cumba, ortadaki pencere ışıklı (siluet) · çift kanatlı kapı, eşik (y −90), taş basamaklar · kuru ağaç ve kargalar · taş bahçe duvarı |

4. bölümden itibaren evin içi (hol, yatak odası, kilitli oda) ilk kullanıldığı bölümde aynı kurallarla eklenecek.

---

## 4. Hikâye sırları (yazarın bilmesi gereken, izleyicinin zamanla öğreneceği)

1. Muskanın çalışması için gelinin kendinden bir parça gerekir: **saç**. Kına gecesi kesilen tutam, kırmızı iple bağlanmıştır.
2. **Kırmızı iplik** her büyünün imzasıdır; nerede kırmızı iplik varsa orada muska vardır.
3. Nermin, Emre'nin öz annesi değildir (27. bölüm). Emre'nin öz annesi bu ailenin altıncı gelinidir.
4. Nermin de bir zamanlar gelindi; muskaları kendi kaynanasından devraldı. Zeynep yedinci gelindir (28. bölüm).
5. Muskayı yazan Hoca Sabri pişmandır; ölmeden önce "muska sahibine döner" sırrını verir (22–23).
6. Final: Nermin ölür ama muska çalışmaya devam eder — çünkü son muskayı o değil, bir başkası yaptırmıştır (30).

---

## 5. 30 bölümlük akış

| # | Başlık | Bölümün kancası |
|---|---|---|
| 1 | Kına Gecesi Saçımı Kim Kesti? | Kilitli odada uyanan gelinin saçı kesilmiştir; saç kaynananın çantasındadır |
| 2 | Gelinliğimin Astarına Dikilmiş Muska | Düğün günü gelinliğin astarında üçgen bir muska |
| 3 | Arkamdan Su Döktüler, Ben Geri Dönemedim | Baba evinden çıkış; dökülen su siyaha döner |
| 4 | Eşiğin Altına Gömülen Kara Yazı | Kaynananın evinin eşiği gıcırdar; altından yazılı taş |
| 5 | Yastığımın İçinden Çıkan Muska | Yeni yatakta ilk gece, yastıkta sert bir şey |
| 6 | Her Gece Başucumda Biri Ters Dua Okuyor | 03.00'te başucunda fısıltı |
| 7 | Kahve Fincanımın Dibinde Kendi Saçımı Buldum | Kaynananın pişirdiği kahve |
| 8 | Mezarlık Toprağıyla Yoğrulan Ekmek | Hamurun içinde kara toprak |
| 9 | Kaynanam Her Gece Gizlice Mezarlığa Gidiyor | Zeynep ve Selin peşine düşer |
| 10 | Bahçede Kesilen Kara Tavuk | Sabah bahçede siyah tüyler |
| 11 | Kocamın Cebinden Çıkan Muska | Emre'nin ceketinde kırmızı iplikli muska |
| 12 | Ayırma Büyüsü: Kocam Artık Beni Tanımıyor | Emre soğuklaşır |
| 13 | Düğün Fotoğrafımızın Arkasına Yazılanlar | Çerçevenin arkasında isimler |
| 14 | Aynada Kendi Yüzümü Değil, Kaynanamınkini Görüyorum | Ayna sahnesi (1. bölümdeki aynanın ikizi) |
| 15 | Kırk Gün Dolmadan Bu Evden Gideceksin | Süre başlar |
| 16 | Kaynanamın Hediye Ettiği Bileziğin İçinde Ne Vardı? | Bileziğin içinden saç teli |
| 17 | Yorganın İçine Dikilen Saç Teli | Çeyiz yorganı |
| 18 | Kaynanamın Kilitli Odası | Anahtar ilk kez görünür |
| 19 | Çeyiz Sandığının Dibindeki Sır | Eski gelinlerin eşyaları |
| 20 | Eski Gelinler Bu Evden Neden Kaçtı? | Altı kadının hikâyesi |
| 21 | Kaynanamın Gizli Defteri: Bütün Gelinlerin İsimleri | Listenin sonunda Zeynep'in adı |
| 22 | Muskayı Yazan Hoca Ölmeden Önce Konuştu | "Muska sahibine döner" |
| 23 | Hocanın Son Uyarısı: "O Muskayı Sakın Açma" | Zeynep yine de açar |
| 24 | Bebeğimin Beşiğindeki Yedi Düğüm | Yedi düğümlü kırmızı ip |
| 25 | Kuyuya Atılan Muska | Bahçedeki eski kuyu |
| 26 | Bodrumdan Gelen Ses: "Gelin Gitmeli" | Bodrumda kaynananın sesi ama o evde değil |
| 27 | Kocamın Annesi Değilmiş | Emre'nin öz annesinin fotoğrafı |
| 28 | Yedinci Gelin Bendim | Defterdeki sıra |
| 29 | Muska Geri Döndü: Kaynanamın Başına Gelenler | Büyü Nermin'e döner |
| 30 | Kaynanam Öldü Ama Muska Hâlâ Çalışıyor | Son muskayı yaptıran başkasıdır |

---

## 6. Yeni bölüm üretme adımları

1. `proje/bolumler/bolum_XX/replikler.json` — replikler + duygu etiketleri (karakter adları seri.json'dakilerle aynı).
2. `python3 araclar/0_ses_uret.py XX` — sesler + dudak senkronu + altyazı parçaları.
3. Gerekirse yeni efekt/müzik: `araclar/1_efekt_uret.py` içindeki listeye ekle ve çalıştır.
4. `proje/animasyon/js/bolum_XX.js` — çekim listesi (1. bölüm şablon).
5. `node araclar/3_render.js XX zaman` → `python3 araclar/2_ses_mix.py XX` → `node araclar/3_render.js XX`.
