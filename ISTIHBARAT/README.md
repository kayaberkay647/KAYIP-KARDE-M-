# İSTİHBARAT — çizgi film animasyonu

Sahnedeki komedyen "istihbaratım" lafını dilinden düşürmeyen hâlini anlatır: İstanbul'a giden gece otobüsünde
şoför rampada takograftan kartı değiştirirken otobüs geri geri kayar; gece bir buçukta araç tırın arkasına yapışacak
gibi olur. Panikle şoföre bağıran "ben", yolcular tutarken ağzından "Ben jandarma istihbaratım!" diye kaçırır.
Bir numaradaki yolcu onu köşeye çeker, kimliğini gösterir: "Ben jandarma albayıyım. İstihbarat 'istihbaratım' diye
bağırmaz." — "Ha, tamam o zaman abi, bin gidelim." Orijinal ses korunur; bütün görüntü bizim tarzımızla çizilmiştir
(gerçek kişi, sahne tabelası, logo yoktur; komedyen gerçek kişiye benzemeyen genel bir karakterdir).

- Süre 102.6 sn · 1080×1920 · 30 fps · kapanış/takip kartı **yok**
- Tek erkek ses. Sahnede komedyen kendi sesiyle konuşur; hikâyede anlatım dış sestir. Alıntı sözlerde yalnız o sözü
  söyleyen erkek karakterin ağzı oynar ("ben", şoför, albay, yolcu).
- Göz yormayan kurgu: 0.4 sn yumuşak geçişler, sarsıntı/flaş yok, gece sahneleri koyu ama yumuşak renklerde.

| # | süre | görüntü |
|---|------|---------|
| 1–2 | 0–8.8 | Sahne + başlık; mahallede güneş gözlüklü "ben": "GİZLİ GÖREV!", uyarı üçgeni |
| 3–6 | 8.8–25.3 | Gece yolu, "İSTANBUL" tabelası; sahnede su; yokuşta ağır otobüs; "ÇERKEŞ" tabelası, rampada duruş |
| 7–9 | 25.3–39.6 | Şoför takograftan kartı değiştirir; otobüs geri kayar; "Abi, geri geri gidiyor!" — vites |
| 10–13 | 39.6–55.2 | 1-2-3 numaralı koltuklar, 01:30; "Lan lan lan!"; ön camdan tır; "PANİK ATAK" |
| 14–17 | 55.2–72.3 | Şoföre bağırış, sinen şoför; yolcular tutar; "Ben jandarma istihbaratım!" — herkes donar |
| 18 | 72.3–76.4 | Sahne: "Ağzımdan çıktı, geri de alamıyorum." |
| 19–23 | 76.4–101.0 | Köşeye çekilme, "dilekçe"; "ŞİKÂYETÇİYİM!"; "ALBAY" kimliği; yasak balon; "bin gidelim" |
| 24 | 101.0–102.6 | Sahne: kahkaha |

```
python3 araclar/2_veri_hazirla.py <video.mp4>
node araclar/3_render.js 3                      # → cikti/istihbarat.mp4
```
