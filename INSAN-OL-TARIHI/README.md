# İNSAN OL (tarihî sürüm)

"Ben ilahım" diyen Firavun'un bile rızkı kesilmez, ona söz hakkı verilir; oysa insan, beş dakika geç kalan çırağını kovar. Ders: insan ol.

Aynı ses kaydı daha önce düz renkli tarzda `INSAN-OL` klasöründe yapılmıştı; o olduğu gibi durur. Bu klasör eski zaman havasında, sıfırdan çizilmiş hâlidir.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, isim, logo ve gömülü altyazı kullanılmadı. Karakterler özgündür.
- **Hürmet:** Hz. Mûsâ hiçbir biçimde resmedilmez; yalnız bir asa ve yumuşak bir nur görünür. Kutsal metin yazılmaz, duvarlarda yalnız lotus süsleri vardır.
- **"Dünya patronu":** eski bir bakırcı atölyesinin ustası. Beş dakika, biten bir kum saatiyle anlatılır. Kovulan çırak son sahnede omzuna konan elle geri döner.
- **Ağız:** yalnız Firavun, yalnız kendi iki sözünde konuşur; herkesin ağzı anlatım boyunca kapalıdır.
- **Süre:** 30.5 sn anlatım (orijinal ses korunur) + 5 sn kapanış. Altyazı fontu Alegreya (OFL).
- **Kapanış:** sözler bitince ferah bir sabah sahnesi ve "Gönlünün ferahlamasını istiyorsan TAKİP ET" yazısı gelir. Bu bölümdeki rüzgâr, su ve kuş sesi bilgisayarda üretilmiştir.

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | taht salonu, eğilen halk | açılan kâğıt |
| 1.9 | "Ben ilahım ve Rabbim" | içeri süzülme |
| 3.6 | Nil'e bakan taraçada dolu sofra | perde |
| 5.5 | bakırcı atölyesi, defterinin başında usta | suluboya |
| 8.0 | biten kum saati, nefes nefese gelen çırak (odak kayar) | saatin içine süzülme |
| 9.8 | kapıyı gösteren usta | odak |
| 13.0 | kapanan kapı, bohçasıyla giden çırak | geri çekilme |
| 15.0 | fırtınalı göğe meydan okuyan Firavun | suluboya |
| 17.3 | Nil kıyısında olgun ekinler, yüklü yelkenliler | göğe yükseliş |
| 19.8 | söz hakkı: salona inen ışık, yazan kâtip | sütun |
| 22.2 | "ve mâ Rabbü'l-âlemîn" | içeri süzülme |
| 25.2 | yıldızlı gök altında Firavun | ışık |
| 28.3 | usta ile çırak: insan ol | ışık halkası |
| 31.0 | kapanış: göl kıyısında gün doğumu, havalanan kuşlar, takip yazısı | kemerden dışarı süzülme |

## Çıktı
- `cikti/insan_ol_tarihi_takip.mp4`: kapanış yazılı sürüm, 35.5 sn (1080×1920, 30 fps)
- `cikti/insan_ol_tarihi.mp4`: yazısız sürüm, 30.5 sn

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
