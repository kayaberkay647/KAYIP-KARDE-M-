// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Babası,", 0.0, 0.3], ["çalışan", 0.3, 0.82], ["oğlunu", 0.82, 1.14], ["ziyarete", 1.14, 1.66], ["geliyor", 1.66, 1.94], ["iş", 1.94, 2.14], ["yerinde.", 2.14, 2.54], ["Sonra", 2.6, 2.9], ["beraber", 2.9, 3.24], ["bir", 3.24, 3.48], ["parka", 3.48, 3.92], ["gidiyorlar,", 3.92, 4.44], ["oturuyorlar.", 4.5, 5.24], ["Baba", 5.36, 5.66], ["bir", 5.66, 5.82], ["serçe", 5.82, 6.26], ["kuşunu", 6.26, 6.66], ["görüyor.", 6.66, 7.14], ["Soruyor:", 7.2, 7.46], ["“Bu", 7.46, 7.62], ["ne?”", 7.62, 7.76], ["diyor.", 7.76, 7.96], ["Oğlu,", 8.14, 8.42], ["“Serçe", 8.42, 8.86], ["baba”", 8.86, 9.02], ["diyor.", 9.02, 9.3], ["Biraz", 9.44, 9.62], ["geçiyor,", 9.62, 10.08], ["yine", 10.08, 10.22], ["soruyor:", 10.22, 10.62], ["“Bu", 10.62, 10.76], ["ne?”", 10.76, 10.92], ["“Serçe", 11.04, 11.4], ["dedim", 11.4, 11.6], ["ya", 11.6, 11.8], ["baba.”", 11.8, 11.98], ["5", 12.2, 12.34], ["dakika", 12.34, 12.64], ["içinde", 12.64, 13.04], ["aynı", 13.04, 13.32], ["soruyu", 13.32, 13.68], ["adam", 13.68, 13.76], ["4", 13.76, 14.06], ["kez", 14.06, 14.36], ["soruyor.", 14.36, 14.7], ["Artık", 14.78, 15.1], ["oğlu", 15.1, 15.3], ["sinirlenmeye", 15.3, 15.84], ["başlıyor.", 15.84, 16.18], ["“Baba,", 16.22, 16.4], ["kaç", 16.4, 16.72], ["kez", 16.72, 17.0], ["söyleyeceğim?", 17.0, 17.5], ["Serçe!”", 17.5, 17.92], ["diyor.", 17.92, 18.08], ["Babası", 18.24, 18.66], ["sessizce", 18.66, 19.08], ["cebinden", 19.08, 19.38], ["eski", 19.38, 19.7], ["bir", 19.7, 19.86], ["defteri", 19.86, 20.26], ["çıkartıyor,", 20.26, 20.76], ["oğluna", 20.84, 21.26], ["uzatıyor.", 21.26, 21.64], ["Oğlu", 21.86, 22.28], ["bir", 22.28, 22.36], ["açıyor:", 22.36, 22.72], ["25", 22.78, 23.24], ["yıl", 23.24, 23.76], ["öncesine", 23.76, 24.36], ["ait", 24.36, 24.56], ["babasının", 24.56, 25.1], ["günlüğü.", 25.1, 25.66], ["Sayfada", 25.8, 26.3], ["şu", 26.3, 26.5], ["yazıyor:", 26.5, 26.84], ["“Bugün", 27.0, 27.36], ["parkta", 27.36, 27.98], ["oğlumla", 27.98, 28.42], ["oturduk.", 28.42, 28.98], ["Bir", 28.98, 29.28], ["serçe", 29.28, 29.68], ["gördüm.", 29.68, 30.04], ["‘Bu", 30.08, 30.22], ["ne", 30.22, 30.4], ["baba?’", 30.4, 30.64], ["diye", 30.64, 31.0], ["sordu.", 31.0, 31.46], ["23", 31.62, 32.18], ["kez", 32.18, 32.82], ["sordu.", 32.82, 33.12], ["23", 33.24, 33.7], ["kez", 33.7, 34.2], ["gülerek", 34.2, 34.76], ["cevapladım.", 34.76, 35.34], ["O", 35.44, 35.56], ["küçük", 35.56, 35.84], ["sesi", 35.84, 36.1], ["duymak", 36.1, 36.54], ["için", 36.54, 36.72], ["24", 36.72, 37.18], ["kez", 37.18, 37.7], ["daha", 37.7, 37.9], ["sorsaydı", 37.9, 38.46], ["yine", 38.46, 38.64], ["cevaplardım”", 38.64, 39.42], ["diyor.", 39.42, 39.6], ["Ne", 39.68, 39.8], ["diyor", 39.8, 39.94], ["Rabbimiz?", 39.94, 40.36], ["“Onlardan", 40.52, 40.84], ["biri", 40.84, 41.16], ["veya", 41.16, 41.44], ["ikisi", 41.44, 41.94], ["senin", 41.94, 42.38], ["yanında", 42.38, 42.86], ["yaşlanırsa", 42.86, 43.52], ["sakın", 43.52, 44.1], ["onlara", 44.1, 44.62], ["‘öf’", 44.62, 45.02], ["bile", 45.02, 45.44], ["deme.”", 45.44, 45.86], ["Dikkat", 46.02, 46.32], ["ettiniz", 46.32, 46.58], ["mi?", 46.58, 46.74], ["Allah", 46.8, 47.0], ["hani", 47.0, 47.24], ["“Bağırma”", 47.24, 47.84], ["demiyor.", 47.84, 48.34], ["“Kırma,", 48.42, 48.8], ["incitme”", 48.8, 49.48], ["demiyor.", 49.48, 49.96], ["En", 50.06, 50.18], ["küçük", 50.18, 50.66], ["bir", 50.66, 50.96], ["iç", 50.96, 51.26], ["çekiş.", 51.26, 51.8], ["Tek", 51.86, 52.06], ["bir", 52.06, 52.36], ["nefes", 52.36, 52.98], ["bak:", 52.98, 53.1], ["öf.", 53.1, 53.44], ["Tek", 53.56, 53.8], ["bir", 53.8, 54.08], ["nefes.", 54.08, 54.54], ["Allah", 54.54, 54.74], ["bunu", 54.74, 55.1], ["bile", 55.1, 55.36], ["yasaklıyor.", 55.36, 55.96], ["Tabii", 56.14, 56.38], ["bir", 56.38, 56.48], ["gencin,", 56.48, 56.92], ["işte", 56.92, 57.22], ["17-18", 57.22, 57.84], ["yaşında", 57.84, 58.4], ["birisinin", 58.4, 58.88], ["bunu", 58.88, 59.2], ["anlaması,", 59.2, 59.88], ["babasının,", 59.88, 60.28], ["annesinin", 60.28, 60.68], ["kıymetini", 60.68, 61.22], ["anlaması", 61.22, 61.66], ["çok", 61.66, 61.82], ["kolay", 61.82, 62.18], ["bir", 62.18, 62.3], ["şey", 62.3, 62.5], ["değil.", 62.5, 62.82], ["Ne", 63.0, 63.14], ["kadar", 63.14, 63.46], ["anlatırsan", 63.46, 64.04], ["anlat,", 64.04, 64.38], ["al", 64.42, 64.62], ["bu", 64.62, 64.88], ["videoyu", 64.88, 65.24], ["gönder.", 65.24, 65.76], ["Yani", 65.9, 66.1], ["bir", 66.1, 66.3], ["şekilde", 66.3, 66.68], ["o", 66.68, 66.82], ["gençlik", 66.82, 67.4], ["heyecanıyla", 67.4, 68.2], ["bunlar", 68.2, 68.52], ["çok", 68.52, 68.76], ["idrak", 68.76, 69.16], ["edilmeyebiliyor.", 69.16, 69.9], ["Peki", 69.98, 70.16], ["ne", 70.16, 70.34], ["zaman", 70.34, 70.6], ["anlıyor", 70.6, 70.9], ["insan", 70.9, 71.08], ["annesini,", 71.08, 71.72], ["babasını", 71.76, 72.2], ["diyorsanız?", 72.2, 72.72], ["İnsan", 72.8, 73.4], ["baba", 73.4, 73.74], ["olunca", 73.74, 74.32], ["anlıyor", 74.32, 74.7], ["babasını.", 74.7, 75.24], ["Anne", 75.28, 75.54], ["olunca", 75.54, 76.2], ["anlıyor", 76.2, 76.7], ["annesini.", 76.7, 77.38]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.54,
  "m": "Babası, çalışan oğlunu ziyarete geliyor [iş yerinde.]"
 },
 {
  "a": 2.58,
  "b": 5.2,
  "m": "Sonra beraber bir [parka] gidiyorlar, oturuyorlar."
 },
 {
  "a": 5.34,
  "b": 7.1,
  "m": "Baba bir [serçe kuşunu] görüyor."
 },
 {
  "a": 7.18,
  "b": 8.1,
  "m": "Soruyor: “[Bu ne?”] diyor."
 },
 {
  "a": 8.12,
  "b": 9.38,
  "m": "Oğlu, “[Serçe] baba” diyor."
 },
 {
  "a": 9.42,
  "b": 11.0,
  "m": "Biraz geçiyor, yine soruyor: “[Bu ne?”]"
 },
 {
  "a": 11.02,
  "b": 12.15,
  "m": "“[Serçe] dedim ya baba.”"
 },
 {
  "a": 12.18,
  "b": 14.72,
  "m": "5 dakika içinde aynı soruyu adam [4 kez] soruyor."
 },
 {
  "a": 14.76,
  "b": 16.18,
  "m": "Artık oğlu [sinirlenmeye] başlıyor."
 },
 {
  "a": 16.2,
  "b": 18.2,
  "m": "“Baba, [kaç kez] söyleyeceğim? Serçe!” diyor."
 },
 {
  "a": 18.22,
  "b": 20.8,
  "m": "Babası sessizce cebinden [eski bir defteri] çıkartıyor,"
 },
 {
  "a": 20.82,
  "b": 21.8,
  "m": "oğluna [uzatıyor.]"
 },
 {
  "a": 21.84,
  "b": 25.75,
  "m": "Oğlu bir açıyor: [25 yıl öncesine] ait babasının günlüğü."
 },
 {
  "a": 25.78,
  "b": 26.96,
  "m": "Sayfada [şu] yazıyor:"
 },
 {
  "a": 26.98,
  "b": 28.94,
  "m": "“Bugün parkta [oğlumla] oturduk."
 },
 {
  "a": 28.96,
  "b": 30.04,
  "m": "Bir [serçe] gördüm."
 },
 {
  "a": 30.06,
  "b": 31.58,
  "m": "‘[Bu ne baba?’] diye sordu."
 },
 {
  "a": 31.6,
  "b": 33.2,
  "m": "[23 kez] sordu."
 },
 {
  "a": 33.22,
  "b": 35.4,
  "m": "23 kez [gülerek] cevapladım."
 },
 {
  "a": 35.42,
  "b": 36.68,
  "m": "O [küçük sesi] duymak için"
 },
 {
  "a": 36.7,
  "b": 39.64,
  "m": "24 kez daha sorsaydı [yine cevaplardım”] diyor."
 },
 {
  "a": 39.66,
  "b": 40.5,
  "m": "Ne diyor [Rabbimiz?]"
 },
 {
  "a": 40.52,
  "b": 43.48,
  "m": "“Onlardan biri veya ikisi senin yanında [yaşlanırsa]"
 },
 {
  "a": 43.5,
  "b": 46.0,
  "m": "sakın onlara [‘öf’ bile] deme.”"
 },
 {
  "a": 46.02,
  "b": 46.78,
  "m": "Dikkat ettiniz mi?"
 },
 {
  "a": 46.8,
  "b": 48.4,
  "m": "Allah hani “[Bağırma”] demiyor."
 },
 {
  "a": 48.42,
  "b": 50.0,
  "m": "“[Kırma, incitme”] demiyor."
 },
 {
  "a": 50.04,
  "b": 51.84,
  "m": "En küçük bir [iç çekiş.]"
 },
 {
  "a": 51.86,
  "b": 53.54,
  "m": "Tek bir nefes bak: [öf.]"
 },
 {
  "a": 53.56,
  "b": 56.1,
  "m": "Tek bir nefes. Allah [bunu bile] yasaklıyor."
 },
 {
  "a": 56.12,
  "b": 59.86,
  "m": "Tabii bir gencin, işte 17-18 yaşında birisinin [bunu anlaması,]"
 },
 {
  "a": 59.88,
  "b": 62.96,
  "m": "babasının, annesinin [kıymetini anlaması] çok kolay bir şey değil."
 },
 {
  "a": 62.98,
  "b": 64.4,
  "m": "Ne kadar anlatırsan [anlat,]"
 },
 {
  "a": 64.42,
  "b": 65.86,
  "m": "al bu videoyu [gönder.]"
 },
 {
  "a": 65.88,
  "b": 69.9,
  "m": "Yani bir şekilde o [gençlik heyecanıyla] bunlar çok idrak edilmeyebiliyor."
 },
 {
  "a": 69.96,
  "b": 72.76,
  "m": "Peki ne zaman anlıyor insan [annesini, babasını] diyorsanız?"
 },
 {
  "a": 72.78,
  "b": 75.24,
  "m": "İnsan [baba olunca] anlıyor babasını."
 },
 {
  "a": 75.26,
  "b": 77.4,
  "m": "[Anne olunca] anlıyor annesini."
 }
];
