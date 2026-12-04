# MİLYONLUK SORU — 1. Bölüm · ElevenLabs Seslendirme Metni

Her replik sahneye, kamera açısına ve zamanlamaya göre yazıldı. Köşeli parantez içindeki İngilizce etiketler **okunmaz**; model bunları oyunculuk yönergesi olarak uygular.

Replik metinleri senaryodakiyle aynıdır, tek fark şıklardır: TTS'in Türkçe okuması için "C" ve "B" harfleri **"Ce"** ve **"Be"** diye yazıldı. Yoksa model "si", "bi" diye İngilizce okuyabilir.

---

## 1. Model

- **Önerilen: Eleven v4.** Önceki dizide Türkçeyi ve duygu etiketlerini en iyi uygulayan model buydu. Eleven v3 de etiketleri anlar.
- **Multilingual v2 kullanacaksan:** köşeli parantezleri ve içindekileri sil; `...` ve noktalama kalsın. Duyguyu aşağıdaki ayarlarla ver.
- **Tutarlılık:** her karakter için **tek bir ses ID'si** seç ve 30 bölüm boyunca ses ID'sini de ayarları da değiştirme. Bölümden bölüme yalnızca etiketler değişir.

## 2. Sesler (Voice Design açıklamaları: kopyala, yapıştır)

**TARIK** (sunucu)
```
Turkish male, 50 years old, natural Istanbul Turkish accent. Deep, smooth, velvety TV game show host voice with perfect diction. Warm and witty in light moments; slow, low and dramatic before revealing an answer, with long suspenseful pauses. Confident and charismatic, never shouts.
```

**HASAN** (yarışmacı)
```
Turkish male, 52 years old, natural Ankara Turkish, friendly working-class minibus driver. Slightly husky, warm, everyday voice. Funny and quick-witted when relaxed; when nervous he speaks faster, laughs nervously and his voice cracks a little; soft and emotional when talking about his daughter. Realistic, conversational, not theatrical.
```

**ZEYNEP** (kızı)
```
Turkish female, 18 years old, natural Istanbul Turkish accent. Bright, warm, youthful voice. Energetic and supportive, a little teary when proud of her father. Realistic, conversational, not theatrical.
```

> **1. bölümde kullanılan sesler (30 bölüm boyunca değişmez):** Türkçe topluluk sesleri, Eleven v4, `language_code: tr`.
>
> | Karakter | Ses | Ses ID | Stability | Similarity |
> |---|---|---|---|---|
> | TARIK | Mustafa Çınar (kalın, olgun) | `1dvsL0mGOM4XxvWIPmFg` | 0.50 | 0.85 |
> | HASAN | Kadir Kayışcı ("Baba") | `j82ax9yhzfYwq9lDvRWL` | 0.50 | 0.80 |
> | ZEYNEP | Gökçe Deniz ("Zehra") | `oPC5I9GKjMReiaM29gjY` | 0.50 | 0.80 |
>
> Üretim betiği: `proje/araclar/0_elevenlabs_uret.py` (replikleri bu dosyadan okur, karakter zamanlarını dudak senkronu için kaydeder).

## 3. Ayarlar

| Karakter | Stability (v2) | Similarity | Style | Speaker Boost | Speed |
|---|---|---|---|---|---|
| TARIK | 50 | 85 | 20 | Açık | 0.95 |
| HASAN | 35 | 80 | 45 | Açık | 1.02 |
| ZEYNEP | 40 | 80 | 35 | Açık | 1.03 |

v3/v4'te Stability: Tarık **Natural**, Hasan ve Zeynep **Creative** (duygu geçişleri daha belirgin olur). Hasan'ın espri replikleri fazla abartılı çıkarsa o repliği **Natural** ile yeniden üret.

## 4. Önemli: süre

Animasyondaki ifadeler, soru ekranları ve ses efektleri aşağıdaki **hedef sürelere** göre ayarlı.

- Her replik için 3–4 deneme üret; hedef süreye en yakın olanı seç.
- **"En fazla"** süreyi aşma; aşarsa bir sonraki replikle ya da bir efektle üst üste biner.
- Sıkı replikler: **L05, L10, L14, L24, L25.** Bunlarda Speed'i 1.05'e çıkarabilirsin.
- Tarık'ın gerilim replikleri (**L15, L27, L28**) yavaş olmalı; kısa çıkarsa sorun değil, hedeften uzun olmasın.

## 5. Replikler

Dosya adları: `L01.mp3 … L28.mp3`

---

### SAHNE 01 · 00:00–00:08 · Karanlık stüdyo

**L01 — TARIK (dış ses)** · başlar 0:00.8 · hedef 4.3 sn · en fazla 4.6 sn
*Ekranda:* Zifiri karanlık, tek spot boş yarışmacı koltuğunda. 0:05.5'te ışıklar yanar ve logo gelir; replik ondan önce bitmeli.
*Ton:* Gizemli, alçak, yavaş; her parçadan sonra es. Fısıltıya yakın ama net.
```
[mysterious, low, slow, dramatic] Bir soru... [short pause] Bir hayat... [short pause] Ve tam bir milyon lira.
```

### SAHNE 02 · 00:08–00:20 · Stüdyo geniş plan

**L02 — TARIK** · başlar 0:08.4 · hedef 3.0 sn · en fazla 3.3 sn
*Ekranda:* Alkışlar arasında kollarını açıyor, kameraya gülümsüyor.
*Ton:* Sıcak, enerjik sunucu sesi; gülümseyerek.
```
[warm, energetic TV host, smiling] İyi akşamlar! Milyonluk Soru'ya hoş geldiniz!
```

**L03 — TARIK** · başlar 0:11.9 · hedef 4.3 sn · en fazla 4.6 sn
*Ekranda:* Eliyle giriş kapısını gösteriyor. "Hasan Yıldız!" dendiği anda Hasan giriyor.
*Ton:* Yükselen coşku; "Ankara'dan"dan sonra kısa es, ismi ilan eder gibi.
```
[enthusiastic, building excitement] Bu akşamki yarışmacımız Ankara'dan... [short pause] Dolmuş şoförü Hasan Yıldız!
```

### SAHNE 03 · 00:20–00:42.4 · Masa, karşılıklı koltuklar

**L04 — TARIK** · başlar 0:20.4 · hedef 2.9 sn · en fazla 3.3 sn
*Ekranda:* Hasan oturuyor; Tarık ona dönük, samimi.
*Ton:* Dostça, gülümseyerek.
```
[friendly, smiling] Hasan Bey, hoş geldiniz. Heyecanlı mısınız?
```

**L05 — HASAN** · başlar 0:23.8 · hedef 5.3 sn · **en fazla 5.8 sn**
*Ekranda:* Bol ceketini düzeltiyor, koltukta kıpırdanıyor; ikinci cümlede koltuğun kolçaklarına tutunuyor. Ardından seyirci gülüşü.
*Ton:* Gergin bir gülüşle espri; ikinci cümle esprinin vuruşu, sesi hafif yükselir.
```
[nervous laugh, joking] Hocam, otuz yıldır direksiyon sallıyorum. [short pause] Ama bu koltuk beni daha çok sallıyor!
```

**L06 — TARIK** · başlar 0:31.2 · hedef 2.5 sn · en fazla 2.8 sn
*Ekranda:* Hafifçe öne eğiliyor.
*Ton:* Meraklı, yumuşak.
```
[curious, gentle] Milyonu kazanırsanız ne yapacaksınız?
```

**L07 — HASAN** · başlar 0:33.9 · hedef 5.0 sn · en fazla 5.4 sn
*Ekranda:* Gülümsemesi yumuşuyor, gözü seyirciye, Zeynep'e kayıyor; gözleri hafif doluyor.
*Ton:* Şakayı bırakıyor; sesi yumuşak, gururlu, hafif titrek. İki cümle arasında yutkunur gibi es.
```
[voice softening, emotional, proud] Kızım Zeynep tıp fakültesini kazandı. [short pause] Okulu yarım kalmasın istiyorum.
```

**L08 — ZEYNEP** · başlar 0:39.2 · hedef 1.4 sn · en fazla 2.0 sn
*Ekranda:* Seyircide ayağa kalkıp pankartı kaldırıyor, gözleri dolu ama gülüyor.
*Ton:* Seyirciden seslenir gibi, coşkulu, duygulu. Normal kaydet; salon yankısı sonradan eklenir.
```
[calling out from the audience, emotional, cheering] Baba, sen yaparsın!
```

### SAHNE 04 · 00:42.4–00:55 · Soru 1 · 1.000 TL

**L09 — TARIK** · başlar 0:42.6 · hedef 3.8 sn · en fazla 4.4 sn
*Ekranda:* Işıklar sıcak altın. İkinci cümlede soru kutusu açılıyor; şıklar replik bittikten sonra geliyor.
*Ton:* Eğlenceli, hafif takılır gibi.
```
[playful, upbeat] Bin lira için ilk soru geliyor. [short pause] Hangisi bir meyve değildir?
```

**L10 — HASAN** · başlar 0:47.9 · hedef 3.6 sn · **en fazla 4.0 sn**
*Ekranda:* Eliyle "bu ne soru" hareketi yapıyor, sonra şıkkı gösteriyor.
*Ton:* Gülerek, rahat, kendinden emin; son harf kararlı.
```
[laughing, confident] Hocam, patatese meyve diyen manavı dolmuşuma almam! [short pause] Ce!
```

**L11 — TARIK** · başlar 0:53.6 · hedef 0.8 sn · en fazla 1.4 sn
*Ekranda:* C yeşil yanıyor, "ding".
*Ton:* Keyifli, kısa.
```
[cheerful] Doğru!
```

### SAHNE 05 · 00:55–01:06.8 · Hızlı kurgu, sorular 2–4

**L12 — HASAN** · başlar 0:56.2 · hedef 1.2 sn · en fazla 1.6 sn
*Ekranda:* Soru 2 ekranda; Hasan hemen cevaplıyor.
*Ton:* Hızlı, neşeli.
```
[fast, happy] Göl olur! A!
```

**L13 — HASAN** · başlar 0:59.6 · hedef 1.0 sn · en fazla 1.5 sn
*Ekranda:* Soru 3 ekranda; parmağını şaklatıyor.
*Ton:* Hızlı, emin.
```
[fast, confident] Mars! Be!
```

**L14 — HASAN** · başlar 1:02.9 · hedef 3.0 sn · **en fazla 3.6 sn**
*Ekranda:* Soru 4 ekranda; "Direksiyon bende!" derken yumruğunu masaya vuruyor. Ardından alkış.
*Ton:* Coşkulu, zafer havasında; ikinci cümle bağırmaya yakın ama neşeli.
```
[excited, triumphant] Bin dört yüz elli üç! [short pause] Direksiyon bende!
```

### SAHNE 06 · 01:06.8–01:22.3 · Soru 5 · 1. baraj

**L15 — TARIK** · başlar 1:07.2 · hedef 7.0 sn · en fazla 7.5 sn
*Ekranda:* Işıklar kararıyor, masaya tek spot. Tarık gözlüğünü düzeltiyor. Soru, replik bitince ekrana geliyor.
*Ton:* Ciddi, yavaş, alçak. Her cümleden sonra es; son cümle neredeyse fısıltı ve ağır.
```
[serious, slow, low, building suspense] Hasan Bey, ilk barajdasınız. [short pause] Bilirseniz on bin lira garanti. [long pause] Bilemezseniz... eli boş dönersiniz.
```

**L16 — HASAN** · başlar 1:17.0 · hedef 3.8 sn · en fazla 4.3 sn
*Ekranda:* Soruyu okuyor, gülümsemesi donuyor; sonra zoraki bir espri. Seyirciden hafif gülüşme.
*Ton:* Önce şaşkın ("Ahtapot mu?"), sonra gergin espri.
```
[smile freezing, surprised, then a nervous joke] Ahtapot mu? [short pause] Hocam, ben hamsiyi bile tavada görürüm!
```

### SAHNE 07 · 01:22.3–01:34.2 · Panik ve joker

**L17 — HASAN** · başlar 1:22.6 · hedef 4.5 sn · en fazla 5.0 sn
*Ekranda:* Hasan'a yakın plan; bıyığını sıvazlıyor, alnında ter damlası.
*Ton:* Gergin, kendi kendine söylenir gibi, alçak. "Ama kalbi..." yarım kalır.
```
[nervous, muttering to himself] Hay Allah'ım... [short pause] Sekiz kolu var, onu biliyorum. Ama kalbi...
```

**L18 — TARIK** · başlar 1:27.9 · hedef 2.4 sn · en fazla 2.8 sn
*Ekranda:* Sol üstteki joker ikonları parlıyor.
*Ton:* Sakin, güven verici.
```
[calm, reassuring] Üç jokeriniz de duruyor Hasan Bey.
```

**L19 — HASAN** · başlar 1:30.0 · hedef 3.6 sn · en fazla 4.2 sn
*Ekranda:* ½ ikonunu gösteriyor; ikon parlıyor, sonra üstü çiziliyor.
*Ton:* Kararlı ama gergin; ikinci cümlede rahatlamak ister gibi nefes verir.
```
[decisive but nervous] Yarı yarıya, hocam! [short pause] İki şık gitsin, kafam rahatlasın.
```

### SAHNE 08 · 01:34.2–01:45.4 · Yarı Yarıya

**L20 — HASAN** · başlar 1:35.0 · hedef 3.2 sn · en fazla 4.0 sn
*Ekranda:* A ve D silinmiş; B (2) ve C (3) kalmış. Hasan iki şıkka bakıp başını ellerinin arasına alıyor.
*Ton:* Komik bir çaresizlik; "Eyvah"tan önce iç çekiş.
```
[comically desperate] İki mi, üç mü... [sighs] Eyvah, en zoru kaldı!
```

**L21 — TARIK** · başlar 1:40.3 · hedef 4.2 sn · en fazla 5.0 sn
*Ekranda:* Önce Zeynep (ellerini birleştirmiş), sonra Tarık'a yakın plan; hafifçe gülümsüyor.
*Ton:* Yumuşak, sıcak, hafif takılır gibi ama gizemli. Dizinin imza cümlesi.
```
[soft, warm, slightly teasing, mysterious] Ahtapotu bilmem ama sizin bir kalbiniz var. [short pause] O ne diyor?
```

### SAHNE 09 · 01:45.4–01:54.8 · Hatıra

**L22 — HASAN** · başlar 1:45.6 · hedef 3.6 sn · en fazla 4.0 sn
*Ekranda:* Hasan'ın bakışı uzaklaşıyor; görüntü sepya hatıraya geçiyor.
*Ton:* Yavaş, hatırlamaya çalışan, dalgın.
```
[slowly, remembering, distant] Bir dakika... [short pause] Zeynep geçen ay belgesel izliyordu...
```

**L23 — ZEYNEP (hatıra)** · başlar 1:50.3 · hedef 3.4 sn · en fazla 4.0 sn
*Ekranda:* Sepya hatıra: evde, Zeynep dizüstü bilgisayardaki ahtapotu gösteriyor.
*Ton:* Neşeli, heyecanlı, babasına bir şey gösteren genç kız. Normal kaydet; hatıra yankısı sonradan eklenir.
```
[cheerful, excited, showing something to her dad] Baba, bak! Ahtapotun kalbi bizden iki tane fazlaymış!
```

### SAHNE 10 · 01:54.8–02:07.4 · Karar ve şüphe

**L24 — HASAN** · başlar 1:55.2 · hedef 4.8 sn · **en fazla 5.3 sn**
*Ekranda:* Stüdyoya dönüş. Parmaklarıyla sayıyor; "Üç!"te yüzü aydınlanıyor.
*Ton:* Hızlanan heyecan; sayarken yavaş, "Üç!"ten sonra hızlı ve kararlı.
```
[getting excited, counting, speeding up] Bizim bir kalbimiz var... İki fazla... [short pause] Üç! Ce, hocam! Son kararım!
```

**L25 — TARIK** · başlar 2:00.2 · hedef 2.8 sn · **en fazla 3.0 sn**
*Ekranda:* C mor yanıyor; "Kilitliyoruz"un sonunda kilit sesi.
*Ton:* Ciddi, yavaş, kesin.
```
[serious, slow, firm] Ce... [short pause] Üç kalp. [short pause] Kilitliyoruz.
```

**L26 — HASAN** · başlar 2:03.9 · hedef 2.6 sn · en fazla 3.4 sn
*Ekranda:* Kilitten hemen sonra Hasan'ın yüzü düşüyor. Ardından seyirciden "ooo".
*Ton:* Ani panik, yarı fısıltı; çok geç kaldığını anlamış biri gibi.
```
[sudden panic, half-whisper] Hocam... [short pause] Ya Zeynep "iki tane" dediyse?
```

### SAHNE 11 · 02:07.4–02:22.6 · Açıklama öncesi

**L27 — TARIK** · başlar 2:08.6 · hedef 5.5 sn · en fazla 6.5 sn
*Ekranda:* Monitörüne bakıyor, gözlüğünü yavaşça çıkarıyor. Arkada kalp atışı.
*Ton:* Çok yavaş, alçak, gerilimi uzatan. "Hasan Bey..."den sonra uzun es. Doğru mu yanlış mı belli olmamalı.
```
[very slow, low, suspenseful] Hasan Bey... [long pause] Bu stüdyoda nice yarışmacı bu basamakta veda etti.
```

*(2:12.5–2:17 arası konuşma yok: Zeynep, ter damlası, Hasan'ın eli kalbinde, yanıp sönen 10.000 TL.)*

**L28 — TARIK** · başlar 2:19.8 · hedef 2.0 sn · en fazla 2.6 sn
*Ekranda:* Tarık'ın gözlerine yakın plan; ardından cevap kutularının altından ışık yükselir ve beyaz parlama.
*Ton:* Fısıltıya yakın, dramatik; cümle havada kalır.
```
[almost a whisper, dramatic] Ve doğru cevap...
```

---

## 6. Sonradan eklenecek ses işlemleri

ElevenLabs kayıtlarına sonradan fısıltı, titreme ya da nefes eklenmez; bu performans sesin kendisinde olmalı. Yalnızca mekân akustiği eklenir:

- **L01:** dış ses; hafif stüdyo yankısı.
- **L08:** seyirciden sesleniyor; biraz uzak, salon yankısı.
- **L23:** hatıra; yumuşak yankı, tizleri hafif kısılmış (eski anı hissi).
- Tarık ve Hasan masada: kısa, kuru stüdyo akustiği (yakın mikrofon).
