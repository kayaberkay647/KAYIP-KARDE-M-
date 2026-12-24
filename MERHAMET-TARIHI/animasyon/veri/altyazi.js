// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.62,
  "m": "İki yaşında bir oğlum vefat etti."
 },
 {
  "a": 1.8,
  "b": 4.82,
  "m": "Mesela benim de ikinci çocuğumdu,"
 },
 {
  "a": 4.88,
  "b": 6.0,
  "m": "iki yaşındaydı."
 },
 {
  "a": 6.08,
  "b": 7.34,
  "m": "Tabii herkes kaçar,"
 },
 {
  "a": 7.38,
  "b": 8.54,
  "m": "ama ben aldım, koydum,"
 },
 {
  "a": 8.56,
  "b": 9.5,
  "m": "güzelce yıkadım,"
 },
 {
  "a": 9.54,
  "b": 11.08,
  "m": "seve seve öptüm,"
 },
 {
  "a": 11.1,
  "b": 11.62,
  "m": "kokladım,"
 },
 {
  "a": 11.66,
  "b": 12.3,
  "m": "kefenledim,"
 },
 {
  "a": 12.32,
  "b": 13.78,
  "m": "götürdüm, namazını kıldım,"
 },
 {
  "a": 13.82,
  "b": 15.06,
  "m": "hem de huzuru buldum."
 },
 {
  "a": 15.14,
  "b": 17.3,
  "m": "Hz. İbrahim, Peygamberimizin"
 },
 {
  "a": 17.32,
  "b": 18.42,
  "m": "oğlu, vefat ederken"
 },
 {
  "a": 18.46,
  "b": 20.08,
  "m": "Hz. Peygamber'in gözünden"
 },
 {
  "a": 20.1,
  "b": 21.66,
  "m": "yaşlar akmaya başlıyor."
 },
 {
  "a": 21.78,
  "b": 23.5,
  "m": "Sahâbe-i kirâm şaşırıyor:"
 },
 {
  "a": 23.62,
  "b": 24.82,
  "m": "“Ya Resûlallah,"
 },
 {
  "a": 24.86,
  "b": 26.4,
  "m": "siz de mi ağlıyorsunuz?”"
 },
 {
  "a": 26.44,
  "b": 27.36,
  "m": "Efendimiz diyor:"
 },
 {
  "a": 27.4,
  "b": 28.72,
  "m": "“Ağlamak iki kısımdır."
 },
 {
  "a": 28.74,
  "b": 31.46,
  "m": "Bir, rahmetin gereği gözyaşı dökersin;"
 },
 {
  "a": 31.5,
  "b": 33.78,
  "m": "bir de isyan ederek ağlarsın."
 },
 {
  "a": 33.82,
  "b": 35.42,
  "m": "İsyan ederek ağlamayın,"
 },
 {
  "a": 35.44,
  "b": 37.96,
  "m": "rahmetin gereği gözyaşı dökebilirsin.”"
 },
 {
  "a": 38.08,
  "b": 39.2,
  "m": "Onun için biz de tabii,"
 },
 {
  "a": 39.22,
  "b": 41.42,
  "m": "iki damla gözümüze yaş gelmiştir."
 },
 {
  "a": 41.44,
  "b": 42.94,
  "m": "Ama bir de şu var:"
 },
 {
  "a": 43.0,
  "b": 44.78,
  "m": "Allah Resulü bir müjde vermiş."
 },
 {
  "a": 44.88,
  "b": 45.72,
  "m": "Ahirette,"
 },
 {
  "a": 45.74,
  "b": 47.42,
  "m": "mahkeme-i kübrada,"
 },
 {
  "a": 47.44,
  "b": 48.06,
  "m": "mahşerde,"
 },
 {
  "a": 48.08,
  "b": 50.24,
  "m": "Rabbim bizi huzuruna alırken,"
 },
 {
  "a": 50.26,
  "b": 51.62,
  "m": "mahşer meydanı…"
 },
 {
  "a": 51.7,
  "b": 53.24,
  "m": "İnsanlar susayacak:"
 },
 {
  "a": 53.28,
  "b": 54.1,
  "m": "“Su, su…”"
 },
 {
  "a": 54.26,
  "b": 56.5,
  "m": "İnsanların, yani akıl bâliğ"
 },
 {
  "a": 56.54,
  "b": 58.68,
  "m": "olmadan ölen çocukları,"
 },
 {
  "a": 58.72,
  "b": 59.38,
  "m": "yavruları,"
 },
 {
  "a": 59.4,
  "b": 61.5,
  "m": "Peygamber Efendimiz'in havzundan"
 },
 {
  "a": 61.52,
  "b": 63.02,
  "m": "o insanlara su götürecek."
 },
 {
  "a": 63.06,
  "b": 64.04,
  "m": "Herkes diyecek ki:"
 },
 {
  "a": 64.06,
  "b": 65.0,
  "m": "“Oğlum, yavrum,"
 },
 {
  "a": 65.02,
  "b": 66.66,
  "m": "ben senin annenim, babanım.”"
 },
 {
  "a": 66.7,
  "b": 67.98,
  "m": "Çocuklar derlermiş ki:"
 },
 {
  "a": 68.0,
  "b": 69.0,
  "m": "“Yok, biz annemizi,"
 },
 {
  "a": 69.02,
  "b": 71.24,
  "m": "babamızı kokusundan tanırız.”"
 },
 {
  "a": 71.28,
  "b": 72.0,
  "m": "Bakarlarmış:"
 },
 {
  "a": 72.02,
  "b": 73.88,
  "m": "“Sen benim annem, babam değilsin.”"
 },
 {
  "a": 73.96,
  "b": 75.96,
  "m": "Resûlullah bu müjdeyi verdiği için"
 },
 {
  "a": 75.98,
  "b": 77.72,
  "m": "böyle sahâbe-i kirâmlar"
 },
 {
  "a": 77.74,
  "b": 78.6,
  "m": "çok sevinmiş."
 },
 {
  "a": 78.66,
  "b": 80.5,
  "m": "Yani bir yavrunuz ölürse,"
 },
 {
  "a": 80.54,
  "b": 82.7,
  "m": "ahirette size faydası vardır."
 },
 {
  "a": 82.8,
  "b": 85.82,
  "m": "Böyle bir şefkate ihtiyacımız var."
 },
 {
  "a": 85.9,
  "b": 87.56,
  "m": "Böyle bir dar günde,"
 },
 {
  "a": 87.6,
  "b": 89.5,
  "m": "böyle bir merhamete ihtiyacımız var."
 },
 {
  "a": 89.56,
  "b": 92.24,
  "m": "Onun için her kimin bir yavrusu ölmüşse,"
 },
 {
  "a": 92.26,
  "b": 93.06,
  "m": "üzülmesin;"
 },
 {
  "a": 93.1,
  "b": 95.44,
  "m": "ahirette ondan çok fayda görecek,"
 },
 {
  "a": 95.48,
  "b": 97.0,
  "m": "merhamet görecek."
 }
];
