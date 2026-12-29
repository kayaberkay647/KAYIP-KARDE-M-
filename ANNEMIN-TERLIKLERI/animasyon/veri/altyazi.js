// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Ütüsüzdü", 0.0, 1.0], ["babamın", 1.0, 1.38], ["üstündeki", 1.38, 1.74], ["gömlek.", 1.74, 2.14], ["Anlamıştım", 2.76, 3.44], ["artık,", 3.44, 3.6], ["hayatımızdaki", 3.6, 4.36], ["hiçbir", 4.36, 4.7], ["şey", 4.7, 5.08], ["bir", 5.1, 5.22], ["daha", 5.22, 5.42], ["istediğimiz", 5.42, 6.04], ["kadar", 6.04, 6.24], ["doğru", 6.24, 6.6], ["düzgün", 6.6, 6.98], ["gitmeyecek.", 6.98, 7.52], ["“Efendim”", 7.9, 8.58], ["dedi", 8.58, 8.84], ["babam", 8.84, 9.2], ["yüzüme", 9.2, 9.48], ["bakmadan.", 9.48, 10.02], ["“Annem", 10.4, 11.08], ["öldü", 11.08, 11.48], ["baba”", 11.48, 11.64], ["dedim.", 11.64, 12.04], ["“Annem", 12.32, 13.0], ["öldü.”", 13.0, 13.26], ["Sesimin", 14.0, 14.68], ["tellerinden", 14.68, 15.22], ["bir", 15.22, 15.42], ["anda", 15.42, 15.6], ["yüz", 15.6, 15.78], ["tane", 15.78, 15.98], ["kuş", 15.98, 16.3], ["uçmuş", 16.3, 16.56], ["gibi", 16.56, 16.72], ["sesim", 16.76, 17.06], ["titreyerek.", 17.06, 17.56], ["Derin", 17.96, 18.64], ["bir", 18.64, 18.8], ["nefes", 18.8, 19.1], ["aldıktan", 19.1, 19.56], ["sonra", 19.56, 19.76], ["kollarını", 19.76, 20.26], ["açıp", 20.26, 20.54], ["“Gel", 20.6, 20.74], ["buraya”", 20.74, 21.0], ["dedi", 21.0, 21.34], ["babam.", 21.34, 21.72], ["Beni", 22.3, 22.64], ["yanına", 22.64, 22.96], ["çağırmasıyla", 22.96, 23.52], ["neredeyse", 23.52, 24.08], ["annemin", 24.08, 24.46], ["dahi", 24.46, 24.76], ["geri", 24.81, 24.96], ["geleceğine", 24.96, 25.46], ["inanarak", 25.46, 25.92], ["koştum", 25.92, 26.34], ["babama.", 26.34, 26.72], ["Ama", 26.76, 26.81], ["başımı", 26.8, 27.94], ["ütüsüz", 27.94, 28.44], ["gömleğinin", 28.44, 28.88], ["göğüs", 28.88, 29.22], ["kısmına", 29.22, 29.66], ["değil", 29.72, 29.86], ["yaslamak,", 29.86, 30.36], ["resmen", 30.36, 30.68], ["acısını", 30.68, 31.16], ["bastırıyormuşçasına", 31.16, 32.28], ["dayayıp", 32.28, 32.82], ["böğüre", 32.86, 33.72], ["böğüre", 33.72, 34.08], ["ağladım.", 34.08, 34.4], ["Kendisinden", 34.68, 35.4], ["hiç", 35.4, 35.64], ["duymadığım", 35.64, 36.14], ["bir", 36.14, 36.28], ["ses", 36.28, 36.5], ["tonuyla", 36.5, 37.02], ["“Tamam", 37.05, 37.8], ["evladım,", 37.8, 38.38], ["tamam,", 38.38, 38.88], ["tamam”", 38.88, 39.46], ["demekten", 39.5, 40.18], ["başka", 40.18, 40.3], ["bir", 40.3, 40.58], ["şey", 40.58, 40.72], ["diyemedi", 40.72, 41.04], ["babam.", 41.04, 41.38], ["Neyin", 41.5, 42.18], ["tamam", 42.18, 42.34], ["olduğunu", 42.34, 42.62], ["bilmiyordum", 42.62, 43.22], ["ama", 43.28, 43.44], ["neyin", 43.44, 43.76], ["eksik", 43.76, 44.0], ["kaldığını", 44.0, 44.34], ["çok", 44.34, 44.58], ["iyi", 44.58, 44.82], ["anlamıştım.", 44.82, 45.44], ["Annem", 45.5, 46.04], ["ölmüştü.", 46.04, 46.58], ["Sabah", 47.04, 47.76], ["gözümü", 47.76, 48.04], ["açtığımda", 48.04, 48.68], ["annemin", 48.68, 49.56], ["yokluğunu", 49.56, 50.0], ["beynimde", 50.07, 50.38], ["bir", 50.38, 50.52], ["dinamit", 50.52, 50.96], ["patlarcasına", 50.96, 51.56], ["hatırlamam", 51.56, 52.04], ["uzun", 52.04, 52.34], ["sürmedi.", 52.34, 52.62], ["Mutfak", 52.8, 53.92], ["kapısından", 53.92, 54.38], ["kahvaltımızı", 54.38, 55.06], ["hazırlamaya", 55.12, 55.6], ["çalışan", 55.6, 56.06], ["babamı", 56.06, 56.44], ["izledim", 56.44, 56.86], ["biraz.", 56.86, 57.06], ["Masada", 57.2, 57.82], ["bir", 57.82, 58.0], ["tabak", 58.0, 58.5], ["ve", 58.5, 58.64], ["mutfakta", 58.64, 59.08], ["bir", 59.08, 59.24], ["anne", 59.24, 59.52], ["eksikti.", 59.52, 60.24], ["Banyoda", 60.6, 61.3], ["çamaşır", 61.3, 61.74], ["suyu", 61.74, 62.06], ["kokusu,", 62.06, 62.46], ["bir", 62.62, 63.02], ["diş", 63.02, 63.26], ["fırçası", 63.26, 63.68], ["ve", 63.68, 63.82], ["bir", 63.82, 63.98], ["anne", 63.98, 64.34], ["eksikti.", 64.34, 65.08], ["Salondaki", 65.4, 66.34], ["çiçeklerde", 66.34, 66.92], ["su,", 66.92, 67.26], ["tül", 67.46, 67.86], ["perdenin", 67.86, 68.3], ["altında", 68.3, 68.74], ["güneşlik,", 68.74, 70.1], ["televizyonda", 70.24, 71.16], ["saçma", 71.16, 71.58], ["bir", 71.58, 71.72], ["program", 71.72, 72.08], ["ve", 72.1, 72.2], ["bir", 72.2, 72.28], ["anne", 72.28, 72.58], ["eksikti.", 72.58, 73.4], ["Evimizin", 73.7, 74.7], ["sokağa", 74.7, 75.02], ["bakan", 75.02, 75.32], ["camından,", 75.32, 75.7], ["babama", 75.9, 77.24], ["“hadi", 77.24, 77.44], ["hayırlı", 77.44, 77.8], ["işler”,", 77.8, 78.12], ["bana", 78.24, 78.78], ["da", 78.78, 78.92], ["“hadi", 78.92, 79.1], ["iyi", 79.1, 79.32], ["dersler”", 79.32, 79.78], ["diyen", 79.78, 80.32], ["bir", 80.36, 80.48], ["ses", 80.48, 80.76], ["eksikti.", 80.76, 81.62], ["Sokakta", 82.68, 83.42], ["hâlimi", 83.42, 84.16], ["soran", 84.16, 84.52], ["komşular,", 84.52, 85.0], ["kendime", 85.05, 85.86], ["iyi", 85.86, 86.04], ["bakmamı", 86.04, 86.5], ["isteyen", 86.5, 86.8], ["dilekleri", 86.8, 87.22], ["vardı", 87.22, 87.44], ["ama", 87.5, 87.72], ["yolladıkları", 87.72, 88.66], ["selamda", 88.66, 89.06], ["biri", 89.06, 89.24], ["eksikti.", 89.24, 89.72], ["Aradan", 90.55, 90.92], ["kaç", 90.92, 91.1], ["hafta", 91.1, 91.42], ["geçti", 91.42, 91.64], ["bilmiyorum.", 91.64, 91.88], ["Bir", 92.14, 92.7], ["akşam", 92.7, 93.02], ["yine", 93.02, 93.16], ["babamla", 93.16, 93.62], ["karşılıklı", 93.62, 94.34], ["oturmuş,", 94.34, 94.8], ["boş", 94.88, 95.06], ["boş", 95.06, 95.36], ["televizyona", 95.36, 95.92], ["bakıyorken", 95.92, 96.6], ["gözüm", 96.9, 97.52], ["koltuğun", 97.52, 98.06], ["önünde", 98.06, 98.42], ["biri", 98.42, 98.7], ["diğerinin", 98.7, 99.18], ["üstünde", 99.3, 99.58], ["duran", 99.58, 99.86], ["annemin", 99.86, 100.18], ["terliklerine", 100.18, 100.66], ["ilişti.", 100.66, 101.02], ["“Baba,", 101.38, 102.12], ["şu", 102.12, 102.8], ["terliği", 102.8, 103.28], ["fırlatsana", 103.28, 103.86], ["bana”", 103.86, 104.08], ["dedim", 104.15, 104.46], ["bir", 104.46, 104.78], ["anda.", 104.78, 105.06], ["“Annen", 105.44, 106.18], ["gibi", 106.18, 106.36], ["tutturamam", 106.36, 106.98], ["ki”", 106.98, 107.22], ["dedi", 107.22, 107.54], ["babam.", 107.54, 107.94], ["Yarı", 108.0, 108.2], ["tebessüm", 108.2, 108.76], ["ama", 108.76, 109.3], ["tastamam", 109.3, 109.92], ["bir", 109.92, 110.14], ["hüzünle.", 110.14, 110.54], ["O", 110.58, 110.67], ["terliklere", 110.67, 111.94], ["haftalarca", 111.94, 112.54], ["dokunmadığımızı", 112.54, 113.22], ["bilirim.", 113.22, 113.52], ["Annem", 113.55, 113.92], ["bırakmıştı", 113.92, 114.36], ["onları", 114.36, 114.64], ["öyle", 114.64, 114.84], ["üst", 114.84, 115.02], ["üste.", 115.02, 115.34], ["Kaybettiğim", 115.6, 116.68], ["her", 116.68, 116.86], ["şeyin", 116.86, 117.16], ["yerini", 117.16, 117.4], ["bilen", 117.4, 117.66], ["annem", 117.66, 118.06], ["vardı.", 118.06, 118.24], ["Kendimi", 118.4, 119.34], ["kaybettim", 119.34, 119.92], ["ama", 119.92, 120.02], ["artık", 120.02, 120.24], ["annem", 120.24, 120.62], ["yoktu.", 120.62, 120.94], ["Annemin", 121.2, 122.1], ["tırnaklarımı", 122.1, 122.88], ["kestiği", 122.88, 123.36], ["yıllar…", 123.36, 123.68], ["Başka", 124.0, 124.82], ["da", 124.82, 124.88], ["özlemim", 124.88, 125.34], ["yok.", 125.34, 125.54], ["Bu", 125.6, 125.82], ["yalan,", 125.82, 126.38], ["bu", 126.46, 126.78], ["dolan,", 126.78, 127.28], ["bu", 127.34, 127.56], ["geçmez,", 127.56, 128.16], ["bu", 128.24, 128.38], ["bitmez,", 128.38, 128.96], ["bu", 128.96, 129.42], ["tükenmez", 129.42, 130.1], ["dünyaya", 130.1, 130.76], ["dair.", 130.76, 131.4]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.14,
  "m": "[Ütüsüzdü] babamın üstündeki gömlek."
 },
 {
  "a": 2.7,
  "b": 5.06,
  "m": "Anlamıştım artık, hayatımızdaki hiçbir şey"
 },
 {
  "a": 5.1,
  "b": 7.52,
  "m": "bir daha istediğimiz kadar [doğru düzgün] gitmeyecek."
 },
 {
  "a": 7.85,
  "b": 10.02,
  "m": "“Efendim” dedi babam [yüzüme bakmadan.]"
 },
 {
  "a": 10.35,
  "b": 12.04,
  "m": "“[Annem öldü] baba” dedim."
 },
 {
  "a": 12.28,
  "b": 13.26,
  "m": "“Annem öldü.”"
 },
 {
  "a": 13.95,
  "b": 16.7,
  "m": "Sesimin tellerinden bir anda [yüz tane kuş] uçmuş gibi"
 },
 {
  "a": 16.76,
  "b": 17.56,
  "m": "sesim [titreyerek.]"
 },
 {
  "a": 17.9,
  "b": 20.52,
  "m": "Derin bir nefes aldıktan sonra [kollarını açıp]"
 },
 {
  "a": 20.6,
  "b": 21.72,
  "m": "“[Gel buraya]” dedi babam."
 },
 {
  "a": 22.25,
  "b": 24.74,
  "m": "Beni yanına çağırmasıyla neredeyse [annemin] dahi"
 },
 {
  "a": 24.81,
  "b": 26.68,
  "m": "geri geleceğine inanarak [koştum] babama."
 },
 {
  "a": 26.76,
  "b": 29.66,
  "m": "Ama başımı ütüsüz gömleğinin [göğüs] kısmına"
 },
 {
  "a": 29.72,
  "b": 32.8,
  "m": "değil yaslamak, resmen acısını bastırıyormuşçasına [dayayıp]"
 },
 {
  "a": 32.86,
  "b": 34.45,
  "m": "[böğüre böğüre] ağladım."
 },
 {
  "a": 34.65,
  "b": 37.0,
  "m": "Kendisinden hiç duymadığım bir [ses tonuyla]"
 },
 {
  "a": 37.05,
  "b": 39.46,
  "m": "“[Tamam] evladım, tamam, tamam”"
 },
 {
  "a": 39.5,
  "b": 41.4,
  "m": "demekten başka bir şey [diyemedi] babam."
 },
 {
  "a": 41.45,
  "b": 43.22,
  "m": "Neyin [tamam] olduğunu bilmiyordum"
 },
 {
  "a": 43.28,
  "b": 45.44,
  "m": "ama neyin [eksik] kaldığını çok iyi anlamıştım."
 },
 {
  "a": 45.5,
  "b": 46.6,
  "m": "[Annem] ölmüştü."
 },
 {
  "a": 47.0,
  "b": 50.0,
  "m": "Sabah gözümü açtığımda annemin [yokluğunu]"
 },
 {
  "a": 50.07,
  "b": 52.62,
  "m": "beynimde bir [dinamit] patlarcasına hatırlamam uzun sürmedi."
 },
 {
  "a": 52.8,
  "b": 55.06,
  "m": "Mutfak kapısından [kahvaltımızı]"
 },
 {
  "a": 55.12,
  "b": 57.04,
  "m": "hazırlamaya çalışan [babamı] izledim biraz."
 },
 {
  "a": 57.2,
  "b": 60.2,
  "m": "Masada bir tabak ve mutfakta [bir anne] eksikti."
 },
 {
  "a": 60.6,
  "b": 62.5,
  "m": "Banyoda çamaşır suyu kokusu,"
 },
 {
  "a": 62.6,
  "b": 65.0,
  "m": "bir diş fırçası ve [bir anne] eksikti."
 },
 {
  "a": 65.4,
  "b": 67.3,
  "m": "Salondaki çiçeklerde su,"
 },
 {
  "a": 67.42,
  "b": 70.1,
  "m": "tül perdenin altında güneşlik,"
 },
 {
  "a": 70.2,
  "b": 72.06,
  "m": "televizyonda saçma bir program"
 },
 {
  "a": 72.1,
  "b": 73.3,
  "m": "ve [bir anne] eksikti."
 },
 {
  "a": 73.7,
  "b": 75.72,
  "m": "Evimizin sokağa bakan camından,"
 },
 {
  "a": 75.85,
  "b": 78.15,
  "m": "babama “hadi [hayırlı işler]”,"
 },
 {
  "a": 78.2,
  "b": 80.3,
  "m": "bana da “hadi [iyi dersler]” diyen"
 },
 {
  "a": 80.36,
  "b": 81.62,
  "m": "[bir ses] eksikti."
 },
 {
  "a": 82.6,
  "b": 85.0,
  "m": "Sokakta hâlimi soran [komşular,]"
 },
 {
  "a": 85.05,
  "b": 87.42,
  "m": "kendime iyi bakmamı isteyen dilekleri vardı"
 },
 {
  "a": 87.5,
  "b": 89.75,
  "m": "ama yolladıkları selamda [biri] eksikti."
 },
 {
  "a": 90.5,
  "b": 91.92,
  "m": "Aradan kaç [hafta] geçti bilmiyorum."
 },
 {
  "a": 92.1,
  "b": 94.8,
  "m": "Bir akşam yine babamla karşılıklı oturmuş,"
 },
 {
  "a": 94.88,
  "b": 96.62,
  "m": "boş boş [televizyona] bakıyorken"
 },
 {
  "a": 96.9,
  "b": 99.2,
  "m": "gözüm koltuğun önünde biri diğerinin"
 },
 {
  "a": 99.3,
  "b": 101.02,
  "m": "üstünde duran annemin [terliklerine] ilişti."
 },
 {
  "a": 101.35,
  "b": 104.06,
  "m": "“Baba, şu [terliği] fırlatsana bana”"
 },
 {
  "a": 104.15,
  "b": 105.06,
  "m": "dedim bir anda."
 },
 {
  "a": 105.4,
  "b": 107.92,
  "m": "“Annen gibi [tutturamam] ki” dedi babam."
 },
 {
  "a": 108.0,
  "b": 110.5,
  "m": "Yarı tebessüm ama tastamam bir [hüzünle.]"
 },
 {
  "a": 110.58,
  "b": 113.5,
  "m": "O terliklere [haftalarca] dokunmadığımızı bilirim."
 },
 {
  "a": 113.55,
  "b": 115.32,
  "m": "Annem bırakmıştı onları öyle [üst üste.]"
 },
 {
  "a": 115.6,
  "b": 118.2,
  "m": "Kaybettiğim her şeyin yerini bilen [annem] vardı."
 },
 {
  "a": 118.4,
  "b": 120.9,
  "m": "Kendimi kaybettim ama artık annem [yoktu.]"
 },
 {
  "a": 121.2,
  "b": 123.7,
  "m": "Annemin [tırnaklarımı] kestiği yıllar…"
 },
 {
  "a": 124.0,
  "b": 125.5,
  "m": "Başka da [özlemim] yok."
 },
 {
  "a": 125.6,
  "b": 128.2,
  "m": "Bu yalan, bu dolan, bu geçmez,"
 },
 {
  "a": 128.24,
  "b": 131.5,
  "m": "bu bitmez, bu tükenmez [dünyaya] dair."
 }
];
