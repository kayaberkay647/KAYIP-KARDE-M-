# ELEKTRİK KESİNTİSİ — çizgi film animasyonu

Maç sırasında elektriği kesilen bir adam, mum ışığında karanlık salonundan arıza hattını arar. Kadın görevli sakin
cevap verir: "10 dakika sonra verilir bölgeniz." Adam köpürür, sokaktaki elektrik kabını gösterir; görevli
çağrıyı sonlandırır. Orijinal ses (sesli mesaj kaydı) korunur; görüntü baştan çizildi.

- Süre 31.15 sn · 1080×1920 · 30 fps · sonda kapanış/takip kartı **yok**
- İki ses: görevli kadın (`GOR_SATIR`) ve arayan adam (`ADAM_SATIR`) yalnız kendi sözlerinde konuşur; dinleyenin ağzı kapalı.
- Küfür (16.54–17.56) yumuşak bıpla kapatıldı (orijinaldeki sert bıp da kısıldı), altyazıda `***`.
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler; elektrik kesilmesi 0.45 sn'de yumuşakça kararır, flaş/sarsıntı yok.
- Takım arması, forması ya da logosu çizilmedi; televizyondaki maç genel renklerle.

| # | süre | görüntü |
|---|------|---------|
| 1 | 0–2.85 | Karanlık salon, sehpada mum; telefondan "İyi akşamlar"; başlık |
| 2 | 2.85–4.35 | Gece vardiyasında kulaklıklı görevli: "Neresi?" |
| 3 | 4.35–6.78 | Adam yakın: "Elektriği ne saat vereceksiniz?" |
| 4 | 6.78–9.08 | Görevli ekrana bakar: "10 dakika sonra verilir" (10 DAKİKA) |
| 5 | 9.08–12.25 | "Verecek olan kişilere söyleyin:" |
| 6 | 12.25–13.98 | AZ ÖNCE…: ışıklar açık, maç izlerken elektrik gider, TV ve mahalle kararır |
| 7 | 13.98–17.5 | Öfke: yumruk, fırtına bulutu, bıp |
| 8 | 17.5–20.74 | Görevli şaşkın dinler, ter damlası |
| 9–10 | 20.74–27.64 | Ayakta: "Yeter ya artık!", "İnsan gibi konuşalım" |
| 11 | 27.64–29.18 | Pencerede sokaktaki direği ve elektrik kabını gösterir |
| 12 | 29.18–31.15 | Görevli kulaklığa dokunur: "Çağrıyı sonlandırıyorum." (ÇAĞRI SONLANDI) |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 4                      # → cikti/elektrik_kesintisi.mp4
```
