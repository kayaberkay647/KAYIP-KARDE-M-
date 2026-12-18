# EN YETKİLİ KİŞİ — çizgi film animasyonu

Sinirli bir amca müşteri hizmetlerini arar; operatörü tehditlerle karşılar, "beni başka yetkili birine bağla" diye
tutturur. Operatörün cevabı: "Şu an burada en yetkili kişi benim." Kamera geri çekilir: gece vardiyasında koca çağrı
merkezinde tek başınadır. Orijinal ses korunur. Görüntü tamamen bizim tarzımızla baştan çizildi; kaynak animasyonun
görselleri kullanılmadı.

- Süre 45.2 sn · 1080×1920 · 30 fps · −14.9 LUFS · sonda kapanış/takip kartı **yok**
- İki erkek ses: operatör (`OPR_SATIR`) ve amca (`AMCA_SATIR`) yalnız kendi sözlerinde konuşur; dinleyenin ağzı kapalı.
- Dokuz ağır küfür yumuşak bıpla kapatıldı, altyazıda `***`.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.0 | Gece çağrı merkezi: kulaklıklı operatör; başlık |
| 2–3 | 2.0–7.86 | Berjerde ahizeli amca: "Kaydediyorsunuz işte!" |
| 4–5 | 7.86–12.78 | "Numaranızı görüyoruz" — ekranda müşteri kartı ve harita iğnesi |
| 6–7 | 12.78–19.58 | Amca dinler; operatör: "Mahkeme yoluyla dava…" (DAVA!) |
| 8–11 | 19.58–34.9 | Amca karşı saldırıda: MAHKEME!, fırtına bulutu, "Yetkili birine bağla!" |
| 12–13 | 34.9–38.55 | "Bir dakika dinler misiniz?" — ter damlası: "en yetki— en yetkili—" |
| 14 | 38.55–40.37 | Geri çekilen plan: boş çağrı merkezinde tek başına (GECE VARDİYASI) |
| 15–16 | 40.37–45.2 | Amca son lafı söyler; boş salonda tek ışık |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/en_yetkili.mp4
```
