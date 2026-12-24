# BİR ÖKSÜZÜN NAMAZI

Peygamber Efendimiz'in (s.a.v.) cenaze namazı: önce melekler, sonra büyükler, kadınlar, oğlan ve kız çocukları; en sonunda yetim bir kız. Tarihî havada, eski Medine'de geçer.

- **Hürmet:** Peygamber Efendimiz hiçbir şekilde tasvir edilmez; yalnız yeşil perdenin ardındaki nur görünür. Melekler gümüşî ışıktır. Hz. Ebu Bekir, Hz. Ömer, Hz. Osman ve Hz. Ali yalnız arkadan görünür.
- **Anlatıcı görünmez.** Kaynak videodaki görüntüler, hesap adı ve gömülü altyazı kullanılmadı.
- **Ağız:** yalnız "Odayı boşaltın" sözünde bir karakterin ağzı oynar; diğer bütün sözler anlatıma aittir.
- **Süre:** 80.2 sn anlatım (orijinal ses) + 6 sn kapanış. Altyazı fontu Alegreya (OFL).
- **Kapanış:** şafakta yeşil kubbe, "O'nu özleyen kalpler burada buluşuyor" ve TAKİP ET levhası. Bu bölümdeki rüzgâr, kuş ve çan sesleri bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | Medine: gün döner, gece olur, kapıdaki sıra bitmez | açılış |
| 4.0 | çarşamba gecesi, evin önünde el bağlayanlar | odak |
| 8.0 | perdenin önüne inen gümüşî ışık (Hz. Cebrail) | içeri süzülme |
| 12.3 | mescidde gözü yaşlı ashab | odak |
| 16.1 | "Odayı boşaltın" | odak |
| 19.0 | oda boşalır | odak |
| 21.6 | gökten inen dört ışık kapıdan girer | odak |
| 26.8 | dört ışık perdenin önünde saf tutar | ışık |
| 30.9 | ışıklar göğe çıkar, Hz. Ebu Bekir kapıdan girer | dışarı açılma |
| 35.0 | Hz. Ömer, Hz. Osman, Hz. Ali saf tutar | içeri süzülme |
| 39.5 | şafakta erkekler çıkar, kadınlar girer | odak |
| 42.5 | namazdaki kadınlar | odak |
| 45.0 | gündüz kadınlar çıkar, çocuklar girer | ışık |
| 49.0 | oğlan çocukları namazı bitirir | odak |
| 50.8 | kız çocukları tekbir alır | odak |
| 53.1 | akşam, kızlar evlerine döner | dışarı açılma |
| 55.1 | iki yanda başı öne eğik ashab | odak |
| 58.8 | gece, kapıya yürüyen küçük kız | odak |
| 62.3 | gözü yaşlı yetim kız | içeri süzülme |
| 65.1 | nurlu perdenin önünde tek başına namaz | odak |
| 71.0 | gece şehrinde bir eve inen nur | ışık |
| 73.0 | hurmalıkta bulutun gölgesinde ilerleyen nur | odak |
| 76.0 | küçük kızın duası | ışık |
| 80.2 | kapanış: yeşil kubbe, takip levhası | ışık |

## Çıktı
- `cikti/oksuzun_namazi.mp4`: 86.2 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
