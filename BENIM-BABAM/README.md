# BENİM BABAM — çizgi film animasyonu

Sahnede koltuğunda oturup sert babasını anlatan anlatıcının sözleri, orijinal sesi korunarak sakin bir 2B çizgi filme
dönüştürüldü (1080×1920, 30 fps, 34.5 sn; son 2.6 sn "Bulmuşken kaybetme! Takip et, sen de kahkahaya boğul!" kapanış kartı).
Anlatıcı sahnede; anlattıkları sıcak tonlu "anı" sahneleri olarak eski evde canlanır.

- `cikti/benim_babam.mp4` — altyazılı video
- Karakterler genel çizgi film tipleridir; program dekoru, logo ve orijinaldeki emojiler/yazılar alınmadı.
- Göz yormasın: 0.4 sn çapraz geçişler, yalnızca yavaş yaklaşma; sarsıntı, flaş, yanıp sönen ışık yok.

## Çekimler
| Süre | Sahne |
|---|---|
| 0–1.9 | Sahne: anlatıcı, "BENİM BABAM" kartı |
| 1.9–5.6 | Anı: sedirde gülüşen aile, kapı açılır, baba girer; herkes donar, PSİKOLOJİ ölçeri kırmızıya düşer |
| 5.6–9.9 | Sahne: "Öyle bir adamdı…" — "SIKINTI" |
| 9.9–15.6 | Anı: halıda oynayan çocuklar hazır ola geçer; "B-b-baba… h-h-hoş geldin!" — "KEKEME" |
| 15.6–18.1 | Sahne: "Erkek adam kimseye bir şey sormaz" — "SORMAZ!" |
| 18.1–23.0 | Anı: baba bavuluyla çıkar, takvim yaprakları döner — "AYLARCA" |
| 23.0–28.3 | Anı: baba döner; annenin aklındaki "Nereye gittin?" yasaklanır, gülümseyip çay uzatır |
| 28.3–31.9 | Sahne: seyirciye "Yerinizi koruyun!"; ardından kapanış kartı |

## Yeniden üretmek
```
cd araclar
python3 2_veri_hazirla.py <video.mp4>   # ses.wav/flac, ağız + yüz verisi, altyazı
node 3_render.js 4                      # → cikti/benim_babam.mp4
```
