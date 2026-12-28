# BU UÇAK NEREYE GİDİYOR?

Bir uçağa binmişsin; bir kapıdan yolcu alıyorlar, öteki kapıdan yolcu indiriyorlar, sana da tablet uzatıp "eğlen" diyorlar. Uçak dünyadır: ben kimim, nereden geldim, nereye gidiyorum? Uçakta, bulutların üstünde, uzayda ve seher vakti kırda geçer. Mahşer yalnız ışık ve uzak karaltılarla anlatılır. Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir.

- **Anlatıcı görünmez.** Karakterler özgündür, gerçek kişilere benzetilmedi.
- **Uçak = dünya:** yolcular bir kapıdan bulut basamaklarıyla girer, öteki kapıdan bulutların içine iner; sonra uçağın Dünya olduğu anlaşılır (saatte 108.000 km).
- **Göz kapağı:** "bir anda gözümüzü açtık" sözünde görüntü yeni doğan bir bebeğin gözünden açılır; ilk görülen anne ve babadır.
- **Hastane:** "tımarhane" sözü, bir görevlinin nazikçe eşlik ettiği hastane bahçesiyle anlatılır; kimse küçük düşürülmez.
- **Sultan:** genel bir hükümdar figürüdür. Taht boş kalır, taç mezar taşının dibinde ve toprağın üstünde görünür.
- **Hesap diyarı:** yalnız ışık ve uzak karaltılar vardır; yolcu arkadan görünür.
- **Ağız:** hostes, soran kişi ve yolcu yalnız kendi sözlerinde konuşur; anlatım sırasında ağızlar kapalıdır.
- **Geçişler:** sade tutuldu; bütün sahneler kısa ve yumuşak bir erimeyle bağlanır, kamera sakindir.
- **Mekânlar:** gökyüzünde giden bir uçak, bulutların üstü, uzayda dönen Dünya, pist, hastane bahçesi, saray terası, kabristan, mahşer meydanı, seher tepesi.
- **Süre:** 59.4 sn anlatım (orijinal ses) + 6.2 sn TAKİP ET kapanışı. Altyazı fontu Nunito (OFL).

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | 1. kabin: yolcu koltuğunda | açılış |
| 1.3 | 2. cam kenarında bulutları seyreder | kibar süzülüş |
| 2.6 | 3. ön kapı açılır | kibar süzülüş |
| 3.8 | 4. uçak havadayken bulut basamaklarından yolcu alır | sis |
| 6.1 | 5. öteki kapı da açılır; yolcu irkilir | kibar süzülüş |
| 7.3 | 6. arka kapıdan sırayla aşağı bırakılanlar, bulutların içine | sis |
| 9.4 | 7. hostes koridorda gülümseyerek gelir | kibar süzülüş |
| 10.6 | 8. "Buyurun efendim, tabletiniz." | içeri süzülme |
| 13.9 | 9. elinde tablet, aklı açık kapıda | kibar süzülüş |
| 16.1 | 10. gözümüzü açtık: dünyadaki ilk yüzler | sis |
| 18.3 | 11. bindirildiğimiz uçak: Dünya | ışık |
| 20.0 | 12. saatte 108 bin kilometre | kibar süzülüş |
| 22.6 | 13. dakikalar akar: gün batımında kum saati | ışık |
| 24.5 | 14. bir gün onun da kolundan tutulur | kibar süzülüş |
| 27.4 | 15. "Ben kimim? Nereden geldim?" | sis |
| 30.0 | 16. "Nereye gideceğim? Şu kapıdan atılanları neden atıyorlar?" | kibar süzülüş |
| 32.6 | 17. demesi gerekmez mi? herkes ekrana dalmış, yalnız o ayakta | sis |
| 34.9 | 18. "Hemşerim, nereden bindin?" "Bilmiyorum." | ışık |
| 39.3 | 19. böyle birini hastane bahçesine götürürler | kibar süzülüş |
| 41.8 | 20. dünyanın sultanı da olsan | sis |
| 43.5 | 21. toprağın altı: taht boş, yapraklar düşer | savrulan yapraklar |
| 45.7 | 22. hepsine veda: sultan tacını bırakıp yürür | sis |
| 48.2 | 23. sultanlığın sonu: toprağa düşen taç | kibar süzülüş |
| 49.7 | 24. uçaktan ayrılınca: bulutların içinden ışığa | bulutların içinden |
| 52.2 | 25. hesap diyarı: uçsuz bucaksız meydan, tek ışık | ışık |
| 55.2 | 26. hazırlık: seher vakti seccadede dua | sis |
| 57.4 | 27. aklın gereği: bavula iyilik nuru dolar | kibar süzülüş |
| 59.3 | 28. kapanış: yolcular yan yana; TAKİP ET | ışık |

## Çıktı
- `cikti/ucaktaki_yolcu.mp4`: 65.6 sn (1080×1920, 30 fps)

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
