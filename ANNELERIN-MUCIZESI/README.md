# ANNELERİN MUCİZESİ

Anneler hakkında dört şey: tehlikeyi önceden hisseden kalbi, izin vermediği işteki hikmet, nasihati ve evladı için her şeyini feda edişi. Günümüzde geçer.

- **Anlatıcı görünmez.** Karakterler özgündür, gerçek kişilere benzetilmedi.
- **Ağız:** bütün sözler anlatıma aittir; sahnedeki kimsenin ağzı oynamaz.
- **Numaralar:** dört madde kalp rozetiyle üstte görünür.
- **Kapanış:** tepede anne, evladı ve torunu; "Annesinin kıymetini bilenler burada" ve TAKİP ET levhası.
- **Mekânlar:** oturma odası (gündüz ve gece), mutfak, mahalle kaldırımı, bahar parkı, şehre bakan tepedeki bank, yağmurlu sokak.
- **Süre:** 25.9 sn anlatım (orijinal ses) + 6.2 sn TAKİP ET kapanışı. Altyazı fontu Nunito (OFL).

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | "Anneler hakkında bilmediğiniz korkunç mucizeler."  (annesine sokulan çocuk) | açılış |
| 2.5 | "Çocuğunun başına gelecek belayı"  (mutfakta içine doğar) | sis |
| 4.7 | "önceden annenin kalbi hisseder."  (topun peşinden yola koşan çocuğu tutar) | içeri süzülme |
| 6.9 | "Anneniz sizin herhangi bir işinize izin vermiyorsa," | sis |
| 10.4 | "ısrarla o işi yaparsanız"  (dinlemeyip kaykaya atlar) | içeri süzülme |
| 12.0 | "kötü sonuçlar alırsınız."  (düşen genç, yine annesi yanında) | sis |
| 13.6 | "Anneleriniz size nasihat ediyorsa, kulaklarınızı dört açıp dinleyin." | sis |
| 18.3 | "Size bir şey olsa"  (hasta çocuğun başında sabahlar) | sis |
| 20.2 | "gözünü kırpmadan her şeyini feda eder."  (şemsiyeyi yalnız çocuğuna tutar) | sis |
| 22.7 | "Bu videoyu melek gibi olan annenize gönderin." | ışık |
| 25.9 | kapanış: tepede bankta anne, evladı ve torunu | ışık |

## Çıktı
- `cikti/annelerin_mucizesi.mp4`: 32.1 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
