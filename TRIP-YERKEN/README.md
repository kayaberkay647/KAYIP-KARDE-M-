# TRİP YERKEN — çizgi film (göz yormayan sürüm)

35.6 saniyelik, 9:16 dikey (1080×1920, 30 fps) 2D çizgi film. Mavi perdeli bir sahnede çekilmiş stand-up kesitinin
sesi korunarak, önceki videolardaki referans tarzında baştan çizildi: düz renkli, her yerde aynı kalın kahverengi konturlu
karakterler, yavaş yakınlaşma, kartlar ve küçük efektler, beyaz + sarı vurgulu altyazı.

Komedyen sahnede anlatır; anlattıkları evde canlandırılır. Çamaşır odasında makinenin göstergesi "0:01"de takılı kalırken
duvar saati on dakika ilerler; sıkmaya geçince adam esner ("SIKMA" → "SIKILMA"). Salonda haklı olan eşi azarlarken
saatin saniye ibresi neredeyse durur, adamın aklı Reels'tedir ama telefonu açamaz. Ekranda ses %100'dür; açtığı an
"İİİYYYEH!" diye bir ses patlar, eşi donakalır. "Göz yormasın" ayarları aynen korundu:

- 13 çekim, sert kesme yerine 0.4 sn'lik çapraz geçiş
- sarsıntı, ani zoom, flaş yok; kamera yalnızca çok yavaş yakınlaşır
- çamaşır makinesi yalnızca milim sallanır; buhar, ter damlası, balon ve kartlar hafif büyüyerek ve solarak gelir
- efekt sesleri kısık (makine uğultusu, saat tıkırtısı, yumuşak geçiş sesleri)

Sonda abone yazısı yok. Kişiler genel çizgi film karakterleri olarak çizildi; isim, logo, filigran ve videodaki yazılar
kullanılmadı (başlık kartı kendi tasarımımız). Konuşmadaki argo ("lan") altyazıya yazılmadı. Sahnedeki komedyenin baş
eğimi, başı indirip kaldırması, kaşları, göz kırpması ve gülümsemesi orijinal videodan hareket yakalamayla alındı; ağız
hareketi ses zarfı + harfe göre ağız şekli ile yapılır. Hikâye çekimlerinde ses anlatıcı sesi olduğu için adamın ağzı
kapalı kalır; eşi sessizce, hararetle azarlar.

**Çıktı:** `cikti/trip_yerken.mp4` (H.264 + AAC, −14.4 LUFS)

## Konuşma ve çekimler

| Zaman | Söz | Çekim |
|---|---|---|
| 0.0–1.1 | Çamaşır makinesinin… | sahne: komedyen eliyle dönen tamburu çizer; "TRİP YERKEN / GEÇEN SÜRE" kartı |
| 1.1–4.8 | …son 1 dakikası 10 dakika sürüyor ya, | çamaşır odası: gösterge 0:01'de, duvar saati 10 dk ilerler; "SON 1 DAKİKA" / "= 10 DAKİKA" |
| 4.8–7.7 | sıkmaya geçtiğinde. Sıkılırken öyle olur. | tambur hızlanır; adam esner, "SIKMA" → "SIKILMA", "zzZ" |
| 7.7–9.6 | (kahkaha) | sahne: eli başında |
| 9.6–14.2 | Bazen eşim de haklı olduğu bi konuda beni azarlarken zaman hiç geçmiyor yani. | salon: eşi ayakta azarlar, "HAKLI" kartı; büyük saat "GEÇMİYOR" |
| 14.2–17.4 | Diyorum ki: sussa da Reels izlemeye devam etsem. | kanepe (yakın): elde kilitli telefon, düşüncede Reels |
| 17.4–19.7 | (kahkaha) | sahne: telefon elinde |
| 19.7–22.1 | Açamıyorum da. | salon: telefonun üstünde yasak işareti, ter damlası |
| 22.1–26.2 | Çünkü son izlediğim videonun sesi geliyor. | telefon yakın plan: ses %100, "SES AÇIK!" |
| 26.2–30.2 | Neyi izlediğimi de bilmiyorum. | sahne: düşüncede üç karışık video, soru işaretleri |
| 30.2–33.0 | Şimdi kadın hararetle kızarken bi açarım, "iiiyyyeh!" | salon: eşinin başından buhar; telefon açılır, "İİİYYYEH!" patlar |
| 33.0–34.4 | …diye bi ses gelir. | salon (yakın): eşinin bakışı, adamın donuk gülümsemesi |
| 34.4–35.6 | (kahkaha) | sahne: komedyen gülümser |

```
animasyon/index.html       izlemek için aç (Boşluk = oynat)
animasyon/js/insan.js      karakterler: komedyen (kel, gür sakal, siyah tişört, kafa mikrofonu), evdeki hâli, eşi (kıvırcık saç)
animasyon/js/mekanlar.js   mavi perdeli sahne + deri kanepe, çamaşır odası, salon, duvar saati
animasyon/js/esyalar.js    çamaşır makinesi (dönen tambur), telefon ekranları (kilit, Reels, ses %100), buhar, kart, balon
animasyon/js/cizim.js      bulut/balon, yasak işareti, sakin doku katmanları
animasyon/js/cekimler.js   13 çekimlik liste: kamera, pozlar, ifadeler, efekt zamanlaması
animasyon/js/ana.js        kare oluşturma, çapraz geçiş, altyazı
animasyon/veri/            ses.js (ağız), yuz.js (baş hareketi), altyazi.js
animasyon/fontlar/         Baloo 2 (OFL)
araclar/                   1_hareket_yakala.py, 2_veri_hazirla.py, 3_render.js, kare_onizle.js
hareket/mocap.json         orijinal videodan yakalanan yüz/beden noktaları
ses/ses.flac               son ses (ses.wav üretilir, repoda yok)
```

## Yeniden üretmek

```bash
pip install mediapipe numpy                       # + ffmpeg, Node.js, Playwright (Chromium)
cd araclar
python3 1_hareket_yakala.py /yol/orijinal.mp4 ../hareket/mocap.json /yol/modeller
python3 2_veri_hazirla.py /yol/orijinal.mp4      # ses + dudak + baş hareketi + altyazı verisi
node 3_render.js 4                               # → ../cikti/trip_yerken.mp4
ALTYAZI=0 node 3_render.js 4                     # altyazısız sürüm
node kare_onizle.js /tmp/onizle 2.5 24.5 32.7    # seçili anları PNG olarak kaydet
```
