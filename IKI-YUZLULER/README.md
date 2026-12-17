# İKİ YÜZLÜLER — çizgi film animasyonu

Köyde telefon kamerasına konuşan başörtülü teyze, videolarını annesine yetiştiren dedikoducu akrabalara sesleniyor:
"Sizi ikiyle çarparım, üçle toplarım, dörtle çıkartırım, beşe bölerim!" Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 14.0 sn · 1080×1920 · 30 fps · −14.8 LUFS · sonda kapanış/takip kartı **yok**
- Tek konuşmacı: dudak senkronu yalnız teyzede; akrabaların ve annenin ağzı kapalı (fısıltı işaretleriyle).
- Gerçek kişi, logo, filigran, uygulama adı yok; engelleme ekranı markasız genel bir "Arkadaşlar" listesi.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, kamera yalnızca yavaş yaklaşır.

## Çekimler
| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.45 | Avlu (taş duvar, eski römork): teyze kameraya konuşur, başlık kartı |
| 2 | 2.45–4.18 | Köy evi önü: akrabalar telefondan videoyu izleyip anneye fısıldar |
| 3 | 4.18–8.6 | Kara tahta: AKRABALAR × 2 + 3 − 4 ÷ 5 … "O KADAR!" |
| 4 | 8.6–11.15 | Telefon ekranında akrabalar tek tek "ENGELLENDİ" |
| 5 | 11.15–14.0 | Kollar kavuşuk teyze, iki yüzlü maskeler |

## Üretim
```
python3 araclar/2_veri_hazirla.py <video.mp4>   # ses, dudak, altyazı verisi
node araclar/3_render.js 4                      # → cikti/iki_yuzluler.mp4
```
