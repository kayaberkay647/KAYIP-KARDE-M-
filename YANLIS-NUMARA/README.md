# YANLIŞ NUMARA — çizgi film animasyonu

Canlı yayında kızı "Birsen"i arayan bir anne ve programın sunucusu, telefonla bağlanan kadının yanlış kişi çıkmasıyla şaşırır;
evde televizyonu izleyen adam olanlara önce şaşırır, sonra güler. Orijinal ses korunur, görüntü tamamen çizimdir.

- Süre 32.6 sn · 1080×1920 · 30 fps · −15 LUFS · sonda kapanış/takip kartı **yok**
- Dudak senkronu konuşmacıya göre (kelime kelime perde ölçümü: erkek sunucu ~200–275 Hz, kadınlar ~330–450 Hz):
  sesin konuşmacılara ayrılmış aralıkları (`SUNUCU_ARALIK`, `ANNE_ARALIK`, `ARANAN_ARALIK`,
  `animasyon/js/cekimler.js`) dışında o kişinin ağzı kapalı kalır; izleyen adam hiç konuşmaz.
- Kanal adı, logo, gerçek kişi yok; altyazıda kanal adı "televizyondayım" olarak yazıldı.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, kamera yalnızca yavaş yaklaşır.

## Çekimler
| # | süre | görüntü |
|---|------|---------|
| 1 | 0–3.0 | Salon: TV'de anne + telefon bağlantısı, koltukta izleyen adam, başlık kartı |
| 2 | 3.0–6.5 | TV yakın: ağlamaklı anne "Kızım, ben televizyondayım…" |
| 3 | 6.5–9.6 | Aranan kadın evinde: "Yanlış numara kardeşim" |
| 4 | 9.6–13.55 | Salon: "Hangi Birsen?" — adam ellerini kaldırır |
| 5 | 13.55–18.7 | TV yakın: sunucu telefondaki kadını gösterir, "Numaranızı anneniz verdi" |
| 6 | 18.7–24.0 | Ev: duvarda rahmetli annenin fotoğrafı, "14-15 sene" |
| 7 | 24.0–28.45 | Salon: kadın kızar (fırtına bulutu), adam elini başına koyar |
| 8 | 28.45–32.6 | TV: sunucu ekibe döner, "Bağlantı kesildi", kamera geri çekilir, adam güler |

## Üretim
```
python3 araclar/2_veri_hazirla.py <video.mp4>   # ses, dudak, altyazı verisi
node araclar/3_render.js 4                      # → cikti/yanlis_numara.mp4
```
