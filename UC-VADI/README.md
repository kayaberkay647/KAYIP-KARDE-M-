# ÜÇ VADİ

Namazı zâyi edenler, geciktirenler ve terk edenler için anlatılan üç vadi: Gayya, Veyl ve Sakar. İnsanların göründüğü sahneler günümüzde geçer; âhiret sahneleri zamansızdır.

- **Anlatıcı görünmez.** Kaynak videodaki görüntüler, logo ve gömülü altyazı kullanılmadı.
- **Ağız:** bütün sözler anlatıma aittir; hiçbir karakterin ağzı konuşur gibi oynamaz.
- **Hürmet:** Peygamber Efendimiz (s.a.v.) tasvir edilmez; hadis geçerken yeşil kubbe görünür. Melekler yalnız ışıktır. Mushaf sayfaları ve mihrap yazısızdır.
- **Azap gösterilmez:** vadiler ışık ve karanlık karşıtlığıyla, sakin bir dille anlatılır.
- **Kaynak etiketi:** sözler okunurken üstte küçük harfle yazar (Meryem 59, Mâûn 4-5, Tirmizî, Müddessir 42-43, Müddessir 28-30).
- **Süre:** 93.9 sn anlatım (orijinal ses) + 6 sn kapanış. Altyazı fontu Nunito (OFL).
- **Kapanış:** ışıklı yolda camiye birlikte yürüyenler, "Birbirimize iyiliği hatırlatalım" ve TAKİP ET düğmesi. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | alacakaranlıkta sırayla kızaran üç yarık | açılış |
| 2.0 | koltukta telefona dalan genç; gün geçer, seccade bekler | sis |
| 4.9 | 1: Gayya Vadisi | içeri süzülme |
| 6.5 | rahle başında anne ve kız | ışık |
| 9.2 | camide safların bir bir boşalması | sis |
| 13.4 | heveslerinin peşinden koşan üç kişi | sis |
| 15.4 | uçurumun kenarında sönen hevesler | sis |
| 18.8 | 2: bilgisayar başında ertelenen namaz | sis |
| 21.2 | masaya yağan, kılınmamış vakit yaprakları | sis |
| 23.7 | Veyl Vadisi ve ışıksız nehir | içeri süzülme |
| 28.6 | karanlık nehirde, taşların üstünde namaz | sis |
| 32.4 | düşünen genç | ışık |
| 34.0 | bir yanda sıcak ev ve seccade, öbür yanda karanlık | sis |
| 39.2 | yol ayrımı | dışarı açılma |
| 40.5 | gece, rahle başında dede ve torun | ışık |
| 42.5 | seccadede ama gözü telefonda | sis |
| 47.2 | şafakta yeşil kubbe | ışık |
| 48.9 | kırk yıllık derinliğe düşen taş | sis |
| 54.9 | 3: tozlanmış, örümcek ağı tutmuş seccade | sis |
| 58.5 | Sakar Vadisi | içeri süzülme |
| 60.4 | rahle başında iki arkadaş | ışık |
| 63.3 | başı öne eğik gölgeler | sis |
| 66.0 | küle dönüp dağılan seccadeler | sis |
| 70.3 | gece lambası altında okuyan genç | ışık |
| 74.7 | yeşil ağacın kuruyup küle dönmesi | sis |
| 78.8 | on dokuz ışık | sis |
| 82.3 | dedenin omza konan eli | ışık |
| 84.5 | yeniden dolan saflar | sis |
| 87.1 | dostça uzatılan el | sis |
| 89.7 | boş seccadeye düşen ışık | sis |
| 92.5 | gülümseyen genç | sis |
| 93.9 | kapanış | ışık |

## Çıktı
- `cikti/uc_vadi.mp4`: 99.9 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
