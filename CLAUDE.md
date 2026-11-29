# YASTIĞIMDAKİ MUSKA — Devam Rehberi (Claude için)

Bu repo, Türkçe dikey (9:16) 2D korku animasyon dizisi **"Yastığımdaki Muska"**yı üretir. Kullanıcı her bölümü TikTok/Reels'te paylaşıyor.
Yeni bir bölüm istendiğinde **hiçbir şeyi değiştirmeden** aynı tarz, karakterler, sesler ve formatla devam et.
Ana klasör: `YASTIGIMDAKI-MUSKA/`. (Repodaki `GECE-NOBETI/`, `YASAK-ODA/` başka eski projeler; dokunma.)

## Kullanıcının kalıcı istekleri (her bölümde uy)
- **İlk cümle vurucu, direkt, merak uyandıran** olsun; video o cümleyle açılsın (karakter konuşur, girizgâh yok).
- **Süre ≈ 2:15** (2:10–2:20). Kısa kalırsa hikâyeye anlamlı, duygusal replikler ekle.
- **Konuşmalar doğal**, yapay zekâ gibi değil: kısa günlük cümleler, gerçek tepkiler. **Duygu yoğunluğu bol.**
- **Fısıltı / kısık ses yok** (`[whispers]`, `[softly]` kullanma ya da çok nadir). Kullanıcı 7–8. bölümleri bu yüzden yeniden yaptırdı.
- **Kaynana (Hatice) gelini ters köşe yapsın**: her bölüm sonunda Hatice'nin bir oyunu ortaya çıkar.
- Bölüm sonunda **kısa bir izleyici sorusu** kartı + "SONRAKİ BÖLÜM: …".
- Altyazı ortada, kalın serif (Lora); iç ses italik. Ton: referans TikTok videosu (düz vektör, kahverengi dış çizgi, allık, zoom geçişleri).
- Bitince MP4'ü kullanıcıya gönder, kısa özet + **kopyalanabilir açıklama yazısı** (kısa, emojili, 5 hashtag: `#korkuhikayeleri #kaynanagelin #büyü #animasyon #keşfet`) ver.

## Karakterler (kod: `YASTIGIMDAKI-MUSKA/animasyon/motor.js`)
| Karakter | Görünüm | ElevenLabs sesi (voice_id) | Ayar (stab/sim/style) |
|---|---|---|---|
| NAZLI – gelin | uzun kızıl-kahve saç, mint elbise; gece lila pijama | Zeynep Signature Voice Warm `ZaoBgxgzPhoCm533Pb7B` | .40/.80/.35 |
| HATİCE – kaynana | gri topuz, kırmızı ruj, ben, bordo hırka, **3 bilezik** (+ bilekte kırmızı düğüm) | AYY NECLA `xyqF3vGMQlPk3e7yA4DI` | .45/.80/.35 |
| EMRE – koca | kısa siyah saç, haki gömlek | AYY MERT `Q5n6GDIjpN0pLOlycRFT` | .45/.80/.25 |
| GÜLİZAR ANA – büyücü (1924) | siyah çarşaf, karanlık yüz (7. bölümde kül oldu) | MUSKA - Gulizar Ana `phb4aIRkTrhyNsg49N27` (Voice Design) | .50/.85/.30 |
| GENÇ HATİCE (1984, sepya) | kahve topuz | Hatice ile aynı ses | |
Model: **eleven_v4**. `[crying]` etiketi gülme üretiyor → `[sad] [emotional]` kullan. Sayılar yazıyla ("otuz altı").

## Hikâye özeti (devamlılık)
1–6: Hatice, gelini Nazlı'ya çeyizden güllü yastık verir; içinde muska, kırk düğümlü kırmızı ip. Nazlı'nın saçı dökülür, sesi gider (3–6. bölüm sadece iç ses + defter), Emre onu tanımaz. Büyücü Gülizar Ana; Hatice'nin bilezikleri. 6. bölüm: 1984'te Hatice de aynı yastıkla lanetlenmiş, kaynanası (Sabiha) kırkıncı gün ölmüş; kocası Hatice'ye "Kimsiniz?" demiş.
7: Gülizar'ın fotoğrafının arkasındaki saçla kırk düğüm çözülür, Gülizar kül olur, Nazlı'nın sesi döner; Hatice ilk kez "kızım" der, yastığı sobada yakarken gülümser.
8: Ters köşe — barışma oyunmuş. Hatice küllerden düğümü alır, Nazlı'nın saçını alıp "kırk birinci düğüm"ü atar. Emre yeniden boş bakışlı. "Kırk gün sayacağız… birinci gece."
9: Nazlı kaçmaya çalışır (Emre öksürür). Banyodaki tarağın saçlarıyla düğüm çözer — saçlar ölü kaynana Sabiha'nınmış, düğüm Nazlı'nın bileğine bağlanır. "Otuz sekiz kaldı."
10: Hatice'nin defterindeki "Annemin mezarı, 3. sıra 13. taş" notu tuzak; taşın altında "NAZLI · 40. GECE" yazar. "Otuz yedi gece kaldı. Toprak sabırlıdır."
11: Nazlı Emre'nin kırmızı dikişli yastığını sobada yakar, Emre uyanır (duygusal kavuşma). Emre annesiyle yüzleşir, Hatice ağlayarak affedilir — sarılırken Emre'nin ensesinden saç koparır. "Otuz altı gece kaldı… bu sefer ikiniz için."
**Sıradaki: 12. Bölüm "Oğlunun Saçı"** (soru kartında duyuruldu). Gece sayacı: 12. bölüm sonunda "otuz beş".

## Teknik iş akışı (her bölüm `bolumNN/` klasörü; 1. bölüm `animasyon/` içinde)
Yeni bölüm: önceki klasörü kopyala (`index.html`, `video_disa_aktar.js`, `efektler.json`, `araclar/*`, `ses/efekt_*.mp3`), başlık/çıktı adındaki bölüm numarasını değiştir.
1. `replikler.json` — sesler + replikler (`id, kim, tur: diyalog|icses|telefon, metin, parca[]` altyazı parçaları).
2. `python3 araclar/ses_uret.py` → sesleri üretir; `--kontrol` ile STT telaffuz kontrolü (≥0.8 OK; rakam farkları sorun değil).
3. Yeni efekt gerekiyorsa `efektler.json`'a ekle → `python3 araclar/efekt_uret.py`.
4. `araclar/zaman_cizelgesi.py` içinde `CEKIMLER` (çekim id, min süre, replikler, efektler) ve `FONLAR` → çalıştır: `zaman.js` + `ses/karisim.wav` üretir, toplam süreyi yazar.
5. `sahneler.js` — `CEKIM = { A1: {renk, vinyet, kam: KAM(x,y,z0,z1), ciz(g,lt,d,T){…}}, …}`; başlık kartı T1, final siyah vuruş + soru kartı. Yardımcılar: `N/HT/EM` (karakter), `arka()` (önbellekli mekân), `HT3` (3 bilezik), `emreYatakta`, `sarilma`, `soba`, `kaynanaPortresi`, `mezarTasi`, `nazliBilegi`, `haticeBilegi` vb. — önceki bölümlerin `sahneler.js`'inden kopyala.
6. Önizleme: `node araclar/onizle.js <klasör> 0.6` (her çekimden bir kare) → kontrol et, düzelt.
7. Render: `node video_disa_aktar.js` → `YastigimdakiMuska_BolumNN.mp4` (1080×1920, 30 fps, ~7 dk). Kareleri örnekleyip kontrol et.
8. Kök dizine `Bolum-NN-Isim.md` senaryo + `bolumNN/README.md`. Commit + push.
Mekânlar `animasyon/mekanlar.js` (mutfak, antre, yatak odası, banyo, Hatice'nin salonu, depo, büyü odası, mezarlık sokağı, ofis). Referans PNG'ler: `gorseller/referans/`. Soru/duyuru görselleri: `gorseller/gorseller.html`.

## İkinci dizi: GÖRÜMCENİN AYNASI (`GORUMCENIN-AYNASI/`)
Aynı motor ve aynı kurallar (vurucu ilk cümle, ~2:15, doğal duygulu konuşma, fısıltı yok, kaynana/görümce ters köşesi, sonda soru + "DEVAMI N. BÖLÜMDE…").
- Kendi motor kopyası `GORUMCENIN-AYNASI/animasyon/` + `karakterler.js` (ELIF, MURAT, ZERRIN, SUKRAN, YANSIMA; `EL/MU/ZE/SU/YA`, `oymaliAyna`, `zerrinOdasi`).
- 20 bölüm planı ve sesler: `GORUMCENIN-AYNASI/DIZI-PLANI.md`. 1. bölüm bitti (`bolum01/`). Sıradaki: 2. bölüm "Yansıma Konuşuyor".
- Sesler: Elif=Gözde `rtnDjO8siSxeTEeTVczO`, Murat=Hasan Yasin `tILIOdKERNNbBHVEXk7I`, Zerrin=COC DERYA `5RqXmIU9ikjifeWoXHMG`, Şükran=AYNA - Sukran Kaynana (Net) (Voice Design, yaşlı, net) `huZq8Wmu9af93us3i6NU`; yansıma Elif'in sesi + `ISLEM` efekti.
- Açılış: çatlayan ayna başlık kartı + `intro_muzik` + `acilis_ayna` + Zerrin'in sesiyle "Görümcenin Aynası…" (replik `T01`, tur `baslik`, altyazısız); kapanış: kırmızı çatlayan ekran + `kapanis` sesi (bolum01/sahneler.js `baslikKarti`, `catlak`, E1).
- Açıklama hashtag'leri: `#korkuhikayeleri #görümce #kaynanagelin #animasyon #keşfet`.

## Ortam
- ElevenLabs anahtarı ortamda ağ sırrı olarak tanımlı (başlık `xi-api-key`, `api.elevenlabs.io`); kodda `ELEVENLABS_API_KEY` yoksa 'proxy-injected' kullanılır. Anahtarı asla dosyaya/sohbete yazma.
- Playwright + Chromium ve ffmpeg gerekli. MP4 ve `karisim.wav` git'e girmez (.gitignore).
