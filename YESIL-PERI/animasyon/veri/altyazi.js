// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.35,
  "m": "[Absent.] Yeşil peri."
 },
 {
  "a": 1.38,
  "b": 4.05,
  "m": "Yüzde 89 muydu, [yüzde 92] miydi, ne bir alkolü varmış."
 },
 {
  "a": 4.1,
  "b": 5.0,
  "m": "Dedi: \"[Bunu alıp içelim.\"]"
 },
 {
  "a": 5.02,
  "b": 8.55,
  "m": "Ben de biraz baktım, internette yazıyordu. [Çek Cumhuriyeti'nde] mi ne, birisi içmiş."
 },
 {
  "a": 8.6,
  "b": 10.55,
  "m": "Kulaklarını kesmiş, [sokakta koşmuş] falan."
 },
 {
  "a": 10.6,
  "b": 11.65,
  "m": "Dedim ki: \"Oğlum bak, [bu içilmez.\"]"
 },
 {
  "a": 11.72,
  "b": 14.95,
  "m": "Neyse, o zamanın parasıyla [400 milyona] falan aldık."
 },
 {
  "a": 14.98,
  "b": 15.95,
  "m": "[Çok büyük para] yani."
 },
 {
  "a": 16.04,
  "b": 18.55,
  "m": "Şartlar da yok, evde [bildiğin su bardağında,] ***"
 },
 {
  "a": 19.62,
  "b": 22.0,
  "m": "Yemek kaşığının üstüne [şeker] koyuyor."
 },
 {
  "a": 22.04,
  "b": 24.2,
  "m": "Döküyor, yakıyor, [yeşil alev] çıkıyor."
 },
 {
  "a": 24.26,
  "b": 25.45,
  "m": "[Attım] bir tane."
 },
 {
  "a": 25.5,
  "b": 27.95,
  "m": "Zaten içki belli ediyor kendini, [buradan aşağı] giderken."
 },
 {
  "a": 28.0,
  "b": 29.35,
  "m": "Yaptılar, [bir tane daha] içtim."
 },
 {
  "a": 29.38,
  "b": 31.45,
  "m": "Dedim ki: \"Bunu içmeyeceğim\", ama [öyle bir anlattılar] ki…"
 },
 {
  "a": 31.52,
  "b": 33.95,
  "m": "\"Bunu içince\" diyor, \"[yeşil peri geliyor] odaya.\""
 },
 {
  "a": 34.08,
  "b": 36.15,
  "m": "\"Yeşil periyle [sabaha kadar] sevişiyorsun\" diyor."
 },
 {
  "a": 36.2,
  "b": 38.1,
  "m": "\"İşte [takılıyorsun] yeşil perilere.\""
 },
 {
  "a": 38.18,
  "b": 39.65,
  "m": "Ben [ikinciyi attım.]"
 },
 {
  "a": 39.7,
  "b": 41.45,
  "m": "Bir daha dedim ki: \"Ben bunu [içmem.\"]"
 },
 {
  "a": 41.5,
  "b": 42.75,
  "m": "\"Bu [kötü edecek] adam.\""
 },
 {
  "a": 42.78,
  "b": 47.3,
  "m": "Odanın kapısından giriyorsun, hemen sol tarafta [çift katlı ranza] var."
 },
 {
  "a": 47.36,
  "b": 49.95,
  "m": "Direkt ranzanın [alt katına uzandım,] bekliyorum."
 },
 {
  "a": 50.04,
  "b": 52.4,
  "m": "Neyse, ben böyle: \"Allah'ım, [bayılmış mıyım?]"
 },
 {
  "a": 52.48,
  "b": 54.95,
  "m": "[Halüsinasyon mu] görmüşüm, ne olmuşum?\""
 },
 {
  "a": 55.0,
  "b": 56.9,
  "m": "Kanka, o kapı böyle [birden bir açıldı.]"
 },
 {
  "a": 56.96,
  "b": 59.6,
  "m": "Ranzanın karşısında. [Hiç ses yok] ama odada."
 },
 {
  "a": 59.68,
  "b": 62.3,
  "m": "Bir vurdu, bekliyorum şimdi, [yeşil peri gelecek] diye."
 },
 {
  "a": 63.58,
  "b": 66.15,
  "m": "Şu reklamlarda [görmüşsünüzdür] önceden."
 },
 {
  "a": 66.16,
  "b": 68.7,
  "m": "Şu [lastik adamı] var, beyaz, boğum boğum."
 },
 {
  "a": 68.74,
  "b": 71.0,
  "m": "Kanka, [içeriye bir girdi,] ***"
 },
 {
  "a": 72.0,
  "b": 73.8,
  "m": "[Lastikleri] böyle kollarına dolamış."
 },
 {
  "a": 73.86,
  "b": 75.1,
  "m": "***"
 },
 {
  "a": 75.2,
  "b": 76.6,
  "m": "Ranzada böyle [iki katlı arası] var."
 },
 {
  "a": 76.68,
  "b": 78.0,
  "m": "Ranzanın arasından…"
 },
 {
  "a": 80.56,
  "b": 83.2,
  "m": "Ranzanın arasından [lastikleri fırlatıyor] böyle."
 },
 {
  "a": 84.0,
  "b": 86.2,
  "m": "Ya var ya, [saatlerce…]"
 },
 {
  "a": 89.44,
  "b": 91.9,
  "m": "Saatlerce o lastik adamıyla [savaştım,] ***"
 },
 {
  "a": 92.48,
  "b": 94.85,
  "m": "Bağırıyorum: \"[Git artık!\"] diyorum, \"Lanet olsun sana!\""
 },
 {
  "a": 94.9,
  "b": 96.75,
  "m": "\"Sen\" diyorum, \"[nasıl bir şeysin?\"]"
 },
 {
  "a": 96.84,
  "b": 98.95,
  "m": "Gitmiyor. [Kibar konuşuyorum,] gitmiyor."
 },
 {
  "a": 99.0,
  "b": 100.9,
  "m": "Dışarı çıkıyor, [kapı kapanıyor.]"
 },
 {
  "a": 100.96,
  "b": 104.2,
  "m": "Aradan böyle bir [5 dakika, 10 dakika] geçiyor."
 },
 {
  "a": 104.32,
  "b": 106.6,
  "m": "Kapıya [bir tekme vuruyor,] geliyor yine içeri."
 },
 {
  "a": 106.62,
  "b": 109.3,
  "m": "Böyle [sinirli sinirli] lastikleri fırlatıyor."
 },
 {
  "a": 109.4,
  "b": 110.8,
  "m": "Ya, [bir uyandım.]"
 },
 {
  "a": 110.84,
  "b": 112.5,
  "m": "Kendime [bir geldim.]"
 },
 {
  "a": 112.52,
  "b": 114.8,
  "m": "Dedim ki: \"*** böyle [içkiliğime!\"]"
 },
 {
  "a": 114.82,
  "b": 116.9,
  "m": "\"Bir daha böyle [içki içirmeyin] bana!\" ***"
 },
 {
  "a": 117.18,
  "b": 118.7,
  "m": "Öyle [bir anım] oldu ondan."
 },
 {
  "a": 118.68,
  "b": 120.34,
  "m": "Yeşil peri diyor…"
 },
 {
  "a": 120.36,
  "b": 121.7,
  "m": "Yeşil periye falan gelirsen, [sakın getirme!]"
 }
];
