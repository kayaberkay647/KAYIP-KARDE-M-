// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.58,
  "m": "İki yaşında bir [oğlum vefat etti,]"
 },
 {
  "a": 1.8,
  "b": 4.8,
  "m": "mesela benim de [ikinci çocuğumdu,]"
 },
 {
  "a": 4.9,
  "b": 5.96,
  "m": "[iki yaşındaydı.]"
 },
 {
  "a": 6.08,
  "b": 9.4,
  "m": "Tabii her şey kaçar ama ben aldım, koydum, [güzelce yıkadım,]"
 },
 {
  "a": 9.54,
  "b": 11.52,
  "m": "[seve seve öptüm, kokladım,]"
 },
 {
  "a": 11.66,
  "b": 13.74,
  "m": "kefenledim, götürdüm, [namazını kıldım.]"
 },
 {
  "a": 13.82,
  "b": 15.0,
  "m": "Hem de [huzuru buldum.]"
 },
 {
  "a": 15.14,
  "b": 18.34,
  "m": "Hz. İbrahim, Peygamberimizin oğlu [vefat ederken,]"
 },
 {
  "a": 18.46,
  "b": 21.52,
  "m": "Hz. Peygamber'in [gözünden yaşlar] akmaya başlıyor."
 },
 {
  "a": 21.78,
  "b": 23.42,
  "m": "Sahâbe-i kirâm şaşırıyor:"
 },
 {
  "a": 23.66,
  "b": 26.4,
  "m": "\"Yâ Resûlallah, [siz de mi ağlıyorsunuz?]\""
 },
 {
  "a": 26.44,
  "b": 28.74,
  "m": "Efendimiz diyor: \"Ağlamak [iki kısım.]"
 },
 {
  "a": 28.74,
  "b": 31.5,
  "m": "Bir, [rahmetin gereği] gözyaşı dökersin,"
 },
 {
  "a": 31.5,
  "b": 33.8,
  "m": "bir de [isyan ederek] ağlarsın."
 },
 {
  "a": 33.82,
  "b": 35.44,
  "m": "[İsyan ederek ağlamayın,]"
 },
 {
  "a": 35.44,
  "b": 37.86,
  "m": "[rahmetin gereği] gözyaşı dökebilirsin.\""
 },
 {
  "a": 38.08,
  "b": 41.44,
  "m": "Onun için biz de tabii [iki damla] gözümüze yaş gelmiştir."
 },
 {
  "a": 41.44,
  "b": 42.88,
  "m": "Ama bir de şu var:"
 },
 {
  "a": 43.02,
  "b": 44.68,
  "m": "Allah Resûlü bir [müjde] vermiş."
 },
 {
  "a": 44.88,
  "b": 47.44,
  "m": "Âhirette, [mahkeme-i kübrâda,]"
 },
 {
  "a": 47.46,
  "b": 50.26,
  "m": "mahşerde Rabbim bizi [huzuruna alırken,]"
 },
 {
  "a": 50.26,
  "b": 51.54,
  "m": "[mahşer meydanı,]"
 },
 {
  "a": 51.72,
  "b": 53.9,
  "m": "insanlar [susayacak:] \"Su, su!\""
 },
 {
  "a": 54.28,
  "b": 58.66,
  "m": "İnsanların [akıl bâliğ olmadan] ölen çocukları,"
 },
 {
  "a": 58.74,
  "b": 63.0,
  "m": "yavruları, Peygamber Efendimiz'in [havzundan] o insanlara [su götürecek.]"
 },
 {
  "a": 63.08,
  "b": 66.62,
  "m": "Herkes diyecek ki: \"Oğlum, yavrum, [ben senin annenim, babanım.]\""
 },
 {
  "a": 66.72,
  "b": 68.02,
  "m": "Çocuklar derlermiş ki:"
 },
 {
  "a": 68.02,
  "b": 71.18,
  "m": "\"Yok, biz annemizi, babamızı [kokusundan tanırız.]\""
 },
 {
  "a": 71.3,
  "b": 73.82,
  "m": "Bakarlarmış: \"Sen benim [annem, babam değilsin.]\""
 },
 {
  "a": 73.98,
  "b": 78.5,
  "m": "Resûlullah bu müjdeyi verdiği için sahâbe-i kirâm [çok sevinmiş.]"
 },
 {
  "a": 78.68,
  "b": 82.54,
  "m": "Yani bir yavrunuz ölürse [âhirette size faydası] vardır."
 },
 {
  "a": 82.82,
  "b": 85.78,
  "m": "Böyle bir [şefkate] ihtiyacımız var."
 },
 {
  "a": 85.92,
  "b": 89.48,
  "m": "Böyle bir dar günde böyle bir [merhamete] ihtiyacımız var."
 },
 {
  "a": 89.58,
  "b": 93.1,
  "m": "Onun için her kimin bir yavrusu ölmüşse [üzülmesin,]"
 },
 {
  "a": 93.1,
  "b": 96.6,
  "m": "âhirette ondan [çok fayda görecek, merhamet görecek.]"
 }
];
