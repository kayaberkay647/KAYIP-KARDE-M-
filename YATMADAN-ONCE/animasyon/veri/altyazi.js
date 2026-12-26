// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.04,
  "m": "Gece yatmadan önce şu [dört şeyi]"
 },
 {
  "a": 2.05,
  "b": 3.85,
  "m": "mutlaka her gece yap kardeşim."
 },
 {
  "a": 4.06,
  "b": 5.78,
  "m": "[Birincisi], yatmadan önce"
 },
 {
  "a": 5.8,
  "b": 8.05,
  "m": "güzelce bir [abdestini] mutlaka al."
 },
 {
  "a": 8.16,
  "b": 9.96,
  "m": "Peygamberimiz (a.s.m.) diyor ki:"
 },
 {
  "a": 9.97,
  "b": 12.5,
  "m": "Kul güzelce [abdestini] aldığında,"
 },
 {
  "a": 12.6,
  "b": 14.06,
  "m": "yatağa girip uyuduğunda,"
 },
 {
  "a": 14.07,
  "b": 16.62,
  "m": "Cenâb-ı Hak onun yanına bir [melek] yaratır."
 },
 {
  "a": 16.66,
  "b": 19.24,
  "m": "O melek, kulu uyanıncaya kadar [bekler]"
 },
 {
  "a": 19.25,
  "b": 20.99,
  "m": "ve uyanınca ellerini açar,"
 },
 {
  "a": 21.0,
  "b": 22.4,
  "m": "Rabbine şöyle niyaz eder:"
 },
 {
  "a": 22.44,
  "b": 24.04,
  "m": "“Yâ Rabbi, bu kulunu [bağışla],"
 },
 {
  "a": 24.05,
  "b": 25.12,
  "m": "günahlarını [affet];"
 },
 {
  "a": 25.13,
  "b": 27.87,
  "m": "çünkü o [abdestli] bir şekilde uyudu ve uyanmış.”"
 },
 {
  "a": 27.89,
  "b": 30.3,
  "m": "[İki]: Ellerini dua pozisyonunda aç."
 },
 {
  "a": 30.44,
  "b": 33.93,
  "m": "Üç [İhlas, Felak ve Nas] surelerini avucuna oku."
 },
 {
  "a": 33.95,
  "b": 35.44,
  "m": "[Âyete’l-Kürsî]’yi avucuna"
 },
 {
  "a": 35.45,
  "b": 37.1,
  "m": "oku ve avucuna [üfle]."
 },
 {
  "a": 37.3,
  "b": 39.79,
  "m": "Peygamberimiz (a.s.m.) bunu [her gece] yapardı"
 },
 {
  "a": 39.8,
  "b": 42.4,
  "m": "ve ensesinden başlayarak başının arkasından"
 },
 {
  "a": 42.41,
  "b": 44.2,
  "m": "bütün vücuduna, azalarına"
 },
 {
  "a": 44.21,
  "b": 46.3,
  "m": "[krem sürer gibi] bunu sürerdi."
 },
 {
  "a": 46.38,
  "b": 48.55,
  "m": "Bu şekilde Efendimiz (a.s.m.) yatağa girerdi."
 },
 {
  "a": 48.6,
  "b": 49.6,
  "m": "Hatta Hazreti Ömer diyor ki:"
 },
 {
  "a": 49.61,
  "b": 52.0,
  "m": "“Biz bunu yapmayanın aklından [şüphe] ederdik.”"
 },
 {
  "a": 52.03,
  "b": 53.0,
  "m": "Demek ki [nazarla] ilgili,"
 },
 {
  "a": 53.01,
  "b": 55.79,
  "m": "insan uyuduğu vakitteki [korunmasız] haliyle ilgili"
 },
 {
  "a": 55.8,
  "b": 57.44,
  "m": "çok güzel bir [koruyucu] meselesi."
 },
 {
  "a": 57.48,
  "b": 59.42,
  "m": "[Üçüncüsü] kardeşim, yatağa girmeden"
 },
 {
  "a": 59.43,
  "b": 62.1,
  "m": "önce [üç sefer] yatağı şöyle çırp."
 },
 {
  "a": 62.12,
  "b": 64.46,
  "m": "Efendimiz (a.s.m.) yatmadan önce mutlaka"
 },
 {
  "a": 64.47,
  "b": 66.5,
  "m": "[üç sefer] yatağını böyle çırpar,"
 },
 {
  "a": 66.51,
  "b": 67.6,
  "m": "ondan sonra yatardı."
 },
 {
  "a": 67.78,
  "b": 69.44,
  "m": "[Dördüncüsü], yatmadan önce"
 },
 {
  "a": 69.45,
  "b": 72.18,
  "m": "kalbindeki bütün [kinleri, nefretleri],"
 },
 {
  "a": 72.19,
  "b": 74.26,
  "m": "birilerine karşı kalbinde biriktirdiği"
 },
 {
  "a": 74.27,
  "b": 75.75,
  "m": "olumsuzlukları kalbinden [çıkar]."
 },
 {
  "a": 75.94,
  "b": 78.38,
  "m": "Peygamberimiz (a.s.m.) zamanındaki bir [sahabe]"
 },
 {
  "a": 78.39,
  "b": 80.26,
  "m": "bunu yaptığı için Peygamberimiz (a.s.m.)"
 },
 {
  "a": 80.28,
  "b": 82.53,
  "m": "üç kere onu [cennetle] müjdelemiştir."
 },
 {
  "a": 82.55,
  "b": 84.44,
  "m": "Başka hiçbir ekstra ameli yok."
 },
 {
  "a": 84.48,
  "b": 86.52,
  "m": "Sadece kalbinde bu [nefreti] tutmadığı için,"
 },
 {
  "a": 86.54,
  "b": 88.38,
  "m": "yatmadan önce böyle kalbini yoklayıp"
 },
 {
  "a": 88.39,
  "b": 90.44,
  "m": "bütün kardeşlerini, Müslümanların lehine"
 },
 {
  "a": 90.45,
  "b": 92.15,
  "m": "kalbinde böyle [hisler] beslediği için"
 },
 {
  "a": 92.17,
  "b": 94.3,
  "m": "Allah onu [cennetine] alacak diyor Efendimiz."
 },
 {
  "a": 94.5,
  "b": 95.78,
  "m": "Bu [dört şeyi] uygula;"
 },
 {
  "a": 95.8,
  "b": 98.34,
  "m": "Allah’ın izniyle dünyada da ahirette de"
 },
 {
  "a": 98.35,
  "b": 100.2,
  "m": "[saadetin] bir anahtarıdır bu."
 }
];
