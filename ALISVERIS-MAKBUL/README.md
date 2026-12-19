# ALIŞVERİŞ YAPANI MAKBUL — çizgi film animasyonu

Bir sohbet sunucusu tersinden, şakayla anlatıyor: "Bir kadının çok alışveriş yapanı makbuldür." Elleri poşetli
hışır hışır dolaşan hanım, tezgâha boşalan bir çuval para, tek tıkla kapıya dizilen kargo kutuları, taksitli kart,
"her şey senin için aslanım"… ve sonunda paranın yol, su, elektrik olarak geri dönmesi, sahilde "kafan deniz".
Orijinal ses korunur; görüntü baştan, kendi tarzımızla çizildi. Gerçek kişi, program adı veya logo kullanılmadı:
sunucu bizim çizdiğimiz genel bir karakter.

- Süre 38.4 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- Orijinal video 47.5 sn: konuşma 37.90'da biter, ardından gelen şarkı kesildi (ses 38.4'te kısılarak biter).
  Konuşma boyunca müzik sesin ~25 dB altında olduğu için ayrıca kısılmadı.
- Tek ses (anlatıcı): ağzı yalnız stüdyo çekimlerinde sesle oynar. Hanımın sözlerini de o aktardığı için hanımın,
  kocanın ve esnafın ağzı hiç oynamaz.
- Eller çizgi film eli: işaret parmağı, açık avuç, poşet / çanta / kart / kahve tutan yumruk, alkış, omuz sıvazlama.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler; flaş/sarsıntı yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.08 | Stüdyo: anlatıcı (gözlüklü, bıyıklı) mikrofonda; "MAKBUL" rozeti |
| 2 | 2.08–5.2 | Çarşı: elleri poşetli hanım yürür, "HIŞIR HIŞIR" |
| 3 | 5.2–8.33 | Dükkân: küçük çanta + çuvaldan tezgâha para; esnafın gözleri büyür |
| 4 | 8.33–10.76 | Park: kahvesiyle iki yana salınarak gezinir |
| 5 | 10.76–14.52 | Stüdyo: anlatıcı avuçlarını açar, soru işaretleri |
| 6 | 14.52–17.4 | Çarşı: vitrinler aydınlanır, esnaf alkışlar, "EKONOMİ" kartı yükselir |
| 7 | 17.4–20.05 | Salon: telefondan tek tık, kapıya kargo kutuları dizilir |
| 8–9 | 20.05–23.7 | Kart havada, parıltılar; kartı yanağına bastırır, "12 TAKSİT" |
| 10 | 23.7–27.38 | Kocasına poşetleri gösterir, omzunu sıvazlar; başında taç, "ASLANIM" |
| 11 | 27.38–33.1 | Mahalle: para çarşıya akar; yol döşenir, çeşme akar, lamba yanar (YOL / SU / ELEKTRİK) |
| 12 | 33.1–35.8 | Koca kartı ve nakiti uzatır, hanım sevinçle alır |
| 13 | 35.8–38.4 | Sahil: gün batımında bankta keyif, "kafan deniz" |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/alisveris_makbul.mp4
```
