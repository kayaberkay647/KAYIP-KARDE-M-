# MERDİVENDEKİ YAĞ — 1. Bölüm · ElevenLabs Seslendirme

Videodaki bütün sesler ElevenLabs ile üretildi:
- **Diyalog:** Eleven v4 modeli
- **Efektler:** Sound Effects
- **Müzik:** Eleven Music, sahne bölümlerine göre zamanlanmış besteleme planıyla

Köşeli parantez içindeki İngilizce yönergeler okunmaz; model bunları oyunculuk talimatı olarak uygular. Replik listesi ve zamanları için bkz. `Bolum-01-Merdivendeki-Yag.md`. Tek kaynak `proje/bolum01.json`.

## Sesler ve neden seçildiler

Seçim adaylar arasında örnek replikle yapıldı. Her aday için perde (F0) ölçüldü ve kayıt ElevenLabs'in konuşmadan metne aracıyla (Scribe) geri okunarak Türkçe telaffuz doğrulandı.

| Karakter | Ses | ID | Neden |
|---|---|---|---|
| **ZEYNEP** (gelin, 28) | Gönül Filiz | `xsGHrtxT5AdDzYXTQT0d` | Sakin, parlak, dar perde aralığı (F0 ~208 Hz). Yumuşak ama kırılgan; iç ses ve gözyaşı sahnelerine uygun. |
| **EMRE** (koca, 32) | Kadir | `fvNqt2tA1rstcvC2js58` | "Sakin, doğal" erkek sesi (F0 ~129 Hz). Yorgun ve çatışmadan kaçan karaktere uyuyor. |
| **NEHİR** (6) | Gökçe Deniz + çocuk perdesi | `oPC5I9GKjMReiaM29gjY` | ElevenLabs çocuk sesi tasarımına güvenlik gereği izin vermiyor. "Sevimli" etiketli bu genç kadın sesi `[small childlike voice]` yönergesiyle F0 ~356 Hz'e çıktı; `1_diyalog_uret.py` perdeyi ve formantları ×1,12 (≈2 yarım ton) yükselterek küçük bir ses yolu etkisi verir. |
| **SANİYE** (kaynana, 63) | Bu dizi için tasarlandı | `4njU8mjmt6v0pVedKacf` | Voice Design açıklaması: "Stern 63-year-old Turkish mother-in-law, low, slightly raspy, cold and authoritative". Üç önizlemeden en kalın ve yaşlı duranı seçildi (F0 ~170 Hz). |
| **SEVDA** (görümce, 35) | Duygu Eriş | `MzfWWOj9g3sIKex1YFMV` | "İncelik ve çekicilik" tanımlı, koyu tınılı ses (spektral merkez ~1500 Hz). Zeynep'ten belirgin biçimde ayrılıyor; tatlı ama sinsi görümceye uygun. |

**Ayarlar:** stability 0,45–0,5, similarity 0,75–0,85 (karaktere göre `bolum01.json` içinde). Model: `eleven_v4`, dil: `tr`.

## Üretim ve seçim

`proje/araclar/0_elevenlabs_uret.py` her replik için iki kayıt üretir. Her kayıt Scribe ile geri okunur; metni en doğru okuyan, eşitlikte doğal konuşma hızına en yakın olan seçilir. Sonuçlar `ses/diyalog/elevenlabs/rapor.json` dosyasında. 43 repliğin hepsi metni birebir okuyor; L15 ve L22'de görülen küçük fark, "kırk" kelimesinin "40" diye yazılmasından ibaret.

## Ses işleme

`1_diyalog_uret.py` kayıtları şu şekilde işler:
- **İç ses:** kuru ve yakın, çok hafif yankı.
- **Konuşma:** mekânın akustiği (hol, yatak odası, yemek odası). Merdivenin tepesinden konuşanlar biraz uzak duyulur.
- **Yükseklik:** her replik eşitlenir (konuşma -20, iç ses -21, fısıltı -23 LUFS).

`2_ses_mix.py` bu replikleri müzik, ortam sesi ve efektlerle karıştırır. Konuşma sırasında müzik 8 dB kısılır. Son miks -15 LUFS, tepe -1 dBFS.

## Efektler ve müzik

`0b_efekt_muzik_uret.py` içindeki açıklamalarla üretildi:
- **Efektler:** merdivenden düşme, uzaktan kahkaha, kapı gıcırtısı, koşan çocuk, merdivenden inen adım, yağa basan el, sinematik vuruş, yatak gıcırtısı, lamba düğmesi, anı geçişi, aksayan adımlar, düşen kaşık, masaya vurma, merdiven silme, yaşlı adımları, kapı, boya kalemi.
- **Ortam sesleri:** gece holü, yatak odası, sabah, gündüz holü.
- **Müzik:** gerilim → yas → yatak odası → kahvaltı → gündüz gerilimi. Ana müzik 2:14'te kendiliğinden sönüyor; o yüzden son yükseliş ayrı bir gerilim parçası, bitiş kartı da müzik kutusu ninnisi.
