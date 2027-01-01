// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Evli", 0.0, 0.24], ["bir", 0.24, 0.44], ["insan", 0.44, 0.84], ["cennete", 0.84, 1.44], ["girdiği", 1.44, 1.88], ["zaman,", 1.88, 2.14], ["orada", 2.17, 2.46], ["hanımıyla", 2.46, 3.3], ["ilk", 3.3, 3.64], ["defa", 3.64, 4.08], ["karşılaştığında", 4.08, 5.0], ["ona", 5.02, 5.36], ["baktığı", 5.36, 5.92], ["zaman", 5.92, 6.22], ["onun", 6.22, 6.56], ["güzelliğinden", 6.56, 7.32], ["o", 7.33, 7.6], ["kadar", 7.6, 7.82], ["etkilenecek", 7.82, 8.66], ["ki", 8.66, 8.88], ["bir", 8.88, 9.24], ["süre", 9.24, 9.64], ["kendini", 9.64, 10.1], ["kaybedecek,", 10.1, 10.74], ["kendine", 10.78, 11.14], ["gelemeyecek.", 11.14, 11.64], ["Yani", 11.65, 11.84], ["o", 11.84, 12.12], ["kadar", 12.12, 12.36], ["güzel", 12.36, 12.82], ["ki", 12.82, 13.02], ["eşi", 13.02, 13.26], ["karşısında,", 13.26, 13.76], ["dünyadaki", 13.77, 14.52], ["halinden", 14.52, 15.44], ["ne", 15.44, 15.8], ["kadar", 15.8, 16.04], ["daha", 16.04, 16.28], ["güzelleşmişse", 16.28, 17.26], ["kendini", 17.28, 17.92], ["kaybedecek", 17.92, 18.68], ["bakarken.", 18.68, 19.16], ["Bu", 19.18, 19.46], ["kaybettiği", 19.46, 20.06], ["süre", 20.06, 20.34], ["ne", 20.34, 20.46], ["kadar", 20.46, 20.7], ["biliyor", 20.7, 20.96], ["musun?", 20.96, 21.16], ["Kırk", 21.17, 21.76], ["sene.", 21.76, 22.06], ["Kırk", 22.16, 22.56], ["sene", 22.56, 22.72], ["kendine", 22.72, 23.1], ["gelemeyecek.", 23.1, 23.7], ["Sonra", 23.76, 24.0], ["başını", 24.0, 24.36], ["çevirecek.", 24.36, 24.92], ["Tekrar", 25.0, 25.56], ["baktığında", 25.56, 26.2], ["Allah", 26.2, 26.72], ["onu", 26.72, 27.06], ["daha", 27.06, 27.42], ["da", 27.42, 27.6], ["güzelleştirmiş", 27.6, 28.32], ["olacak.", 28.32, 28.54], ["Zaten", 28.9, 29.36], ["cennette", 29.36, 29.92], ["sürekli", 29.92, 30.62], ["esen", 30.62, 31.0], ["rüzgâr", 31.0, 31.68], ["müminleri,", 31.7, 32.46], ["erkek", 32.46, 33.0], ["olsun", 33.0, 33.24], ["hanım", 33.24, 33.66], ["olsun,", 33.66, 33.82], ["daha", 33.82, 34.2], ["da", 34.2, 34.38], ["güzelleştiriyor.", 34.38, 35.14], ["Onların", 35.26, 35.64], ["yüzlerindeki", 35.64, 36.28], ["cemali", 36.28, 36.76], ["daha", 36.76, 36.96], ["da", 36.96, 37.12], ["arttırıyor.", 37.12, 37.66], ["Evlilik", 37.82, 38.22], ["sadece", 38.22, 38.48], ["dünya", 38.48, 39.04], ["ihtiyaçlarından", 39.04, 39.8], ["ötürü", 39.8, 40.1], ["yapılmış", 40.1, 40.5], ["bir", 40.5, 40.64], ["beraberlik", 40.64, 41.38], ["değil.", 41.38, 41.6], ["Ebedî", 41.8, 42.3], ["hayatta", 42.3, 42.78], ["devam", 42.78, 43.08], ["edecek", 43.08, 43.54], ["olan", 43.54, 43.7], ["bir", 43.7, 43.88], ["beraberlik.", 43.88, 44.54], ["Yani", 44.7, 44.94], ["bu", 44.94, 45.16], ["ne", 45.16, 45.32], ["demek?", 45.32, 45.68], ["Eşimiz", 45.74, 46.24], ["ahirette", 46.24, 47.06], ["de", 47.06, 47.22], ["eşimiz", 47.22, 47.6], ["olacak.", 47.6, 47.9], ["Yani", 48.16, 48.4], ["bu", 48.4, 48.54], ["ne", 48.54, 48.66], ["demek?", 48.66, 49.0], ["“Yandık…”", 49.1, 49.64], ["Değil", 49.66, 49.98], ["tabii", 49.98, 50.18], ["ki.", 50.18, 50.42], ["Bazı", 50.42, 50.92], ["kardeşlerimiz", 50.92, 51.62], ["dünyada", 51.62, 52.16], ["eşlerine", 52.16, 52.72], ["sabrettiklerini", 52.72, 53.52], ["söylüyor.", 53.52, 54.04], ["Bunu", 54.14, 54.38], ["da", 54.38, 54.52], ["ahireti", 54.52, 54.98], ["kazanmak", 54.98, 55.44], ["için", 55.44, 55.62], ["yaptıklarını", 55.62, 56.1], ["söylüyor.", 56.1, 56.56], ["Eşlerinin", 56.6, 57.18], ["ahirette", 57.18, 57.92], ["de", 57.92, 58.08], ["onların", 58.08, 58.52], ["hanımı", 58.52, 58.98], ["veya", 58.98, 59.16], ["kocası", 59.16, 59.7], ["olup", 59.72, 60.08], ["olmayacağını", 60.08, 60.8], ["sorabiliyorlar.", 60.8, 61.52], ["Dünyalık", 61.76, 62.32], ["aklımızla", 62.32, 62.98], ["bakınca", 62.98, 63.46], ["anlayamıyoruz.", 63.46, 64.08], ["Ama", 64.28, 64.6], ["rivayette", 64.6, 65.24], ["verilen", 65.24, 65.76], ["kıstasla", 65.76, 66.48], ["anlatayım.", 66.48, 67.02], ["Bir", 67.12, 67.46], ["hurinin", 67.46, 67.98], ["güzelliği", 67.98, 68.78], ["dünyadaki", 68.78, 69.66], ["güzelliklerden", 69.66, 70.54], ["ne", 70.54, 70.74], ["kadar", 70.74, 70.96], ["üstün?", 70.96, 71.3], ["Bir", 71.31, 71.52], ["saçının", 71.52, 72.0], ["teli", 72.0, 72.34], ["dünyaya", 72.34, 72.74], ["düşse", 72.74, 73.12], ["dünyada", 73.13, 73.62], ["çıkmamış", 73.62, 74.16], ["savaş", 74.16, 74.46], ["çıkacak", 74.46, 74.84], ["derecede.", 74.84, 75.22], ["O", 75.34, 75.58], ["kadar", 75.58, 75.82], ["güzel.", 75.82, 76.24], ["Ondan", 76.32, 76.78], ["yayılan", 76.78, 77.22], ["parıltı", 77.22, 77.98], ["doğuyu", 77.98, 78.42], ["ve", 78.42, 78.56], ["batıyı", 78.56, 78.84], ["kaplayacak", 78.84, 79.48], ["derecede.", 79.48, 79.96], ["İşte", 79.97, 80.3], ["evli", 80.3, 81.0], ["bir", 81.0, 81.16], ["müminin", 81.16, 81.82], ["cennetteki", 81.82, 82.74], ["hanımı", 82.74, 83.52], ["o", 83.52, 83.96], ["huriden", 83.96, 84.34], ["70", 84.34, 84.68], ["bin", 84.68, 85.02], ["kat", 85.02, 85.24], ["daha", 85.24, 85.5], ["güzel.", 85.5, 85.8], ["Rivayette", 85.94, 86.54], ["diyor", 86.54, 86.82], ["ki:", 86.82, 87.12], ["Bir", 87.12, 87.42], ["mumun", 87.42, 87.86], ["ışığının", 87.86, 88.52], ["güneşle", 88.52, 89.4], ["kıyaslanması", 89.4, 90.14], ["nasılsa,", 90.14, 90.74], ["hurinin", 90.75, 91.38], ["güzelliğiyle", 91.38, 92.06], ["cennetteki", 92.06, 92.84], ["hanımın", 92.84, 93.22], ["kıyaslanması", 93.24, 94.0], ["o", 94.0, 94.38], ["kadar", 94.38, 94.54], ["farklıdır.", 94.54, 95.14], ["Kısacası", 95.38, 95.98], ["bu", 95.98, 96.32], ["dünyada", 96.32, 96.84], ["dış", 96.84, 97.22], ["güzelliğe", 97.22, 97.9], ["sevgimizi", 97.9, 98.44], ["bina", 98.44, 98.74], ["etmeyelim.", 98.74, 99.42], ["Ebediyette", 99.5, 100.24], ["de", 100.24, 100.46], ["evliliğimizin", 100.46, 101.26], ["devam", 101.26, 101.5], ["edeceğini", 101.5, 102.06], ["düşünerek", 102.06, 102.58], ["hanımımızın", 102.58, 103.38], ["veya", 103.38, 103.52], ["kocamızın", 103.52, 104.22], ["kalbî", 104.22, 104.84], ["güzelliğine,", 104.84, 105.48], ["ruhî", 105.52, 105.88], ["güzelliğine", 105.88, 106.44], ["bakalım.", 106.44, 106.72], ["Suret", 106.72, 107.46], ["çirkinleşse", 107.46, 108.06], ["de", 108.06, 108.26], ["ahlak", 108.27, 108.88], ["gittikçe", 108.88, 109.5], ["güzelleşecektir.", 109.5, 110.36]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.165,
  "m": "[Evli bir insan] cennete girdiği zaman,"
 },
 {
  "a": 2.17,
  "b": 5.0,
  "m": "orada hanımıyla [ilk defa] karşılaştığında"
 },
 {
  "a": 5.02,
  "b": 7.32,
  "m": "ona baktığı zaman onun [güzelliğinden]"
 },
 {
  "a": 7.33,
  "b": 10.77,
  "m": "o kadar etkilenecek ki bir süre [kendini kaybedecek,]"
 },
 {
  "a": 10.78,
  "b": 11.64,
  "m": "kendine gelemeyecek."
 },
 {
  "a": 11.65,
  "b": 13.765,
  "m": "Yani [o kadar güzel ki] eşi karşısında,"
 },
 {
  "a": 13.77,
  "b": 17.27,
  "m": "dünyadaki halinden ne kadar [daha güzelleşmişse]"
 },
 {
  "a": 17.28,
  "b": 19.17,
  "m": "kendini kaybedecek bakarken."
 },
 {
  "a": 19.18,
  "b": 21.16,
  "m": "Bu kaybettiği süre [ne kadar] biliyor musun?"
 },
 {
  "a": 21.17,
  "b": 22.12,
  "m": "[Kırk sene.]"
 },
 {
  "a": 22.16,
  "b": 23.73,
  "m": "[Kırk sene] kendine gelemeyecek."
 },
 {
  "a": 23.76,
  "b": 24.96,
  "m": "Sonra [başını çevirecek.]"
 },
 {
  "a": 25.0,
  "b": 28.62,
  "m": "Tekrar baktığında Allah onu [daha da güzelleştirmiş] olacak."
 },
 {
  "a": 28.9,
  "b": 31.69,
  "m": "Zaten cennette sürekli esen [rüzgâr]"
 },
 {
  "a": 31.7,
  "b": 35.2,
  "m": "müminleri, erkek olsun hanım olsun, [daha da güzelleştiriyor.]"
 },
 {
  "a": 35.25,
  "b": 37.74,
  "m": "Onların yüzlerindeki [cemali] daha da arttırıyor."
 },
 {
  "a": 37.8,
  "b": 41.67,
  "m": "Evlilik sadece [dünya ihtiyaçlarından] ötürü yapılmış bir beraberlik değil."
 },
 {
  "a": 41.78,
  "b": 44.62,
  "m": "[Ebedî hayatta] devam edecek olan bir beraberlik."
 },
 {
  "a": 44.68,
  "b": 45.71,
  "m": "Yani bu ne demek?"
 },
 {
  "a": 45.73,
  "b": 47.97,
  "m": "[Eşimiz] ahirette de eşimiz olacak."
 },
 {
  "a": 48.14,
  "b": 49.06,
  "m": "Yani bu ne demek?"
 },
 {
  "a": 49.08,
  "b": 49.655,
  "m": "[“Yandık…”]"
 },
 {
  "a": 49.66,
  "b": 50.415,
  "m": "Değil tabii ki."
 },
 {
  "a": 50.42,
  "b": 54.09,
  "m": "Bazı kardeşlerimiz dünyada eşlerine [sabrettiklerini] söylüyor."
 },
 {
  "a": 54.12,
  "b": 56.58,
  "m": "Bunu da [ahireti kazanmak] için yaptıklarını söylüyor."
 },
 {
  "a": 56.6,
  "b": 59.71,
  "m": "Eşlerinin ahirette de onların [hanımı veya kocası]"
 },
 {
  "a": 59.72,
  "b": 61.56,
  "m": "olup olmayacağını [sorabiliyorlar.]"
 },
 {
  "a": 61.74,
  "b": 64.12,
  "m": "[Dünyalık aklımızla] bakınca anlayamıyoruz."
 },
 {
  "a": 64.26,
  "b": 67.06,
  "m": "Ama [rivayette] verilen kıstasla anlatayım."
 },
 {
  "a": 67.1,
  "b": 71.3,
  "m": "Bir [hurinin güzelliği] dünyadaki güzelliklerden ne kadar üstün?"
 },
 {
  "a": 71.305,
  "b": 73.125,
  "m": "Bir [saçının teli] dünyaya düşse"
 },
 {
  "a": 73.13,
  "b": 75.26,
  "m": "dünyada [çıkmamış savaş] çıkacak derecede."
 },
 {
  "a": 75.32,
  "b": 76.28,
  "m": "O kadar güzel."
 },
 {
  "a": 76.3,
  "b": 79.96,
  "m": "Ondan yayılan [parıltı] doğuyu ve batıyı kaplayacak derecede."
 },
 {
  "a": 79.965,
  "b": 83.515,
  "m": "İşte evli bir müminin [cennetteki hanımı]"
 },
 {
  "a": 83.52,
  "b": 85.85,
  "m": "o huriden [70 bin kat] daha güzel."
 },
 {
  "a": 85.92,
  "b": 87.12,
  "m": "Rivayette diyor ki:"
 },
 {
  "a": 87.125,
  "b": 90.75,
  "m": "Bir [mumun] ışığının [güneşle] kıyaslanması nasılsa,"
 },
 {
  "a": 90.755,
  "b": 93.23,
  "m": "hurinin güzelliğiyle cennetteki hanımın"
 },
 {
  "a": 93.24,
  "b": 95.2,
  "m": "kıyaslanması [o kadar farklıdır.]"
 },
 {
  "a": 95.36,
  "b": 99.45,
  "m": "Kısacası bu dünyada [dış güzelliğe] sevgimizi bina etmeyelim."
 },
 {
  "a": 99.5,
  "b": 102.57,
  "m": "Ebediyette de evliliğimizin [devam edeceğini] düşünerek"
 },
 {
  "a": 102.58,
  "b": 106.715,
  "m": "hanımımızın veya kocamızın [kalbî güzelliğine,] ruhî güzelliğine bakalım."
 },
 {
  "a": 106.72,
  "b": 108.265,
  "m": "Suret [çirkinleşse] de"
 },
 {
  "a": 108.27,
  "b": 110.45,
  "m": "[ahlak] gittikçe güzelleşecektir."
 }
];
