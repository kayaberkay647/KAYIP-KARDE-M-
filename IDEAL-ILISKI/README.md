# İDEAL İLİŞKİ — çizgi film animasyonu

Bir sohbet programındaki konuğun "ideal ilişki" anlatımı, orijinal sesi korunarak sakin bir 2B çizgi filme dönüştürüldü
(1080×1920, 30 fps, 37.2 sn; son 2.6 sn "Bulmuşken kaybetme! Takip et, sen de kahkahaya boğul!" kapanış kartı).

- `cikti/ideal_iliski.mp4` — altyazılı video
- Karakterler genel çizgi film tipleridir; gerçek kişi, kanal logosu ya da uygulama arayüzü çizilmez.
- Göz yormasın: 0.4 sn çapraz geçişler, yalnızca yavaş yaklaşma/kaydırma; sarsıntı ve flaş yok.

## Çekimler
| Süre | Sahne |
|---|---|
| 0–2.4 | Stüdyo: konuk anlatır; "İDEAL İLİŞKİ" kartı, araba (yasak) / ev (KİRA) ikonları |
| 2.4–4.7 | Sade ev: sade kocayla el ele, kalpler |
| 4.7–8.7 | Lüks villa (gündüz): zengin yaşlı adam ıstakoz ikram eder |
| 8.7–11.8 | Villa (gece): adam berjerde horlar (Zzz); konuk omuz silker |
| 11.8–15.3 | Sade ev akşam: peynir-ekmek sofrası, gülüşme |
| 15.3–19.4 | Stüdyo geniş: gülüşme; "çıkın çıkın gelin" el işareti |
| 19.4–24.2 | Gece odası: tripodda telefon, CANLI, saat 23:00, "KOCA ARANIYOR" |
| 24.2–29.8 | Telefon ekranında görüntülü arama: uyuyan yaşlı adam, "TIK YOK" |
| 29.8–34.6 | Stüdyo: omuz silker, sunucu ve yan konuk güler; ardından kapanış kartı |

## Yeniden üretmek
```
cd araclar
python3 2_veri_hazirla.py <video.mp4>   # ses.wav/flac, ağız + yüz verisi, altyazı
node 3_render.js 4                      # → cikti/ideal_iliski.mp4
```
