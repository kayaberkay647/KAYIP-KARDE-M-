# MERHAMET (tarihî sürüm)

Bir hocanın anlattığı evlat acısı ve müjde, eski zaman havasında sakin bir çizgi film olarak: iki yaşındaki oğlunu kendi eliyle yıkayıp uğurlayan baba; rahmet gözyaşı ile isyan gözyaşının farkı; mahşerde susayan anne babalarına havzdan su taşıyan yavrular.

`MERHAMET` klasöründeki eski çizimin aynı ses üzerine baştan yapılmış yeni sürümüdür; eskisi olduğu gibi durur.

- **Anlatıcı görünmez.** Kaynak videodaki kişi, kullanıcı adı ve logo kullanılmadı. Karakterler özgündür.
- **Hürmet:** Peygamber Efendimiz hiçbir biçimde resmedilmez; yalnız yumuşak bir nur görünür. Rabbimiz için hiçbir tasvir yoktur. Yazılı kutsal metin çizilmez.
- **Renk dili:** dünya eskitilmiş sepyadır; suyun, gözyaşının ve yavruların rengi canlıdır. Aynı turkuaz, yıkama suyundan gözyaşına, havza ve uzatılan tasa kadar hikâyeyi bağlar.
- **Koku izi:** babanın "kokladım" dediği anda doğan altın iz, "kokusundan tanırız" sözünde ve kavuşmada geri gelir.
- **Ağız:** soran sahâbî, "su, su" diyen adam, "Oğlum, yavrum… babanım" diyen adam ve çocuk yalnız kendi sözlerinde konuşur. "Ben senin annenim" kadının sözüdür, erkek sesiyle aktarıldığı için balonda gösterilir.
- **Süre:** 96.8 sn + 6.2 sn kapanış = 103.0 sn, orijinal ses korunur. Altyazı fontu Alegreya (OFL). Sonda, videoya özel bir **TAKİP ET** kapanışı var: "Yüreğine su serpen sözlerle kal".

## Çekimler ve geçişler
| sn | sahne | gelen geçiş |
|---|---|---|
| 0.0 | bahar avlusu, babasına koşan oğul, başlık | kâğıda yayılan suluboya |
| 1.9 | anne, baba, abla ve kucakta küçük oğul | içeri süzülme |
| 4.85 | oğlun gülen yüzü, uzattığı çiçek | odak kaydırma |
| 6.0 | uzaklaşan komşular | savrulan çiçek yaprakları |
| 7.4 | baba yavrusunu kucağına alır | odak kaydırma |
| 8.55 | ibrikten süzülen su | odak kaydırma |
| 9.5 | öper, koklar; koku izi doğar | odak kaydırma |
| 11.95 | cami avlusu, saf tutan cemaat | üzerimizden geçen beyaz örtü |
| 13.8 | huzurlu yüz, tek damla | odak kaydırma |
| 15.15 | eski Medine'de akşam | düşen damlanın su halkası |
| 18.4 | beşik ve nurdan süzülen damlalar | kapıdan içeri süzülme |
| 21.65 | şaşıran sahâbîler | odak kaydırma |
| 23.6 | "Siz de mi ağlıyorsunuz?" | odak kaydırma |
| 26.42 | yalnız nur | odak kaydırma |
| 27.45 | tezhipli sayfa: rahmet ve isyan pencereleri (tek çekim) | ışık |
| 38.0 | gece, elde küçük takke, iki damla | odak kaydırma |
| 41.45 | baba başını kaldırır | odak kaydırma |
| 42.95 | Medine'de sabah, güvercinler | ışık |
| 44.85 | gökten mahşer meydanına iniş, sonsuz kalabalık (tek çekim) | göğe yükseliş |
| 51.65 | susayan insanlar | odak kaydırma |
| 54.2 | havz bahçesinde yavrular | düşen damlanın su halkası |
| 56.95 | beyazlar içinde çocuklar | odak kaydırma |
| 59.4 | tas suya dalar | içeri süzülme |
| 61.55 | mahşerde su taşıyan yavrular | ışık |
| 63.05 | "Oğlum, yavrum…" | odak kaydırma |
| 66.68 | "Kokusundan tanırız", hatıra | odak kaydırma |
| 71.27 | "Sen benim annem babam değilsin" | odak kaydırma |
| 73.95 | sabah mescidi, nurun karşısında sahâbîler | ışık |
| 76.0 | sevinen sahâbîler | odak kaydırma |
| 78.62 | sedirde kalan tahta at ve takke | yandan akan suluboya |
| 80.55 | yavru koku iziyle babasını bulur | odak kaydırma |
| 82.72 | uzatılan su, tasa düşen damla | içeri süzülme |
| 85.88 | kalabalığın ortasında ışıkta ikisi | geriye çekilme |
| 87.6 | sarılış | içeri süzülme |
| 89.55 | avluda anne baba, konan güvercin | savrulan çiçek yaprakları |
| 93.1 | havzın başında el ele aile; güvercinler çekilir, TAKİP ET kapanışı belirir | ışık |

## Çıktı
- `cikti/merhamet_takip_et.mp4` (1080×1920, 30 fps): TAKİP ET kapanışlı yeni hâli
- `cikti/merhamet_tarihi.mp4`: önceki, kapanışsız hâli

## Yeniden üretmek
```
python3 araclar/2_veri_hazirla.py <orijinal.mp4>
cd araclar && node 3_render.js 4
```
