// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Çocuğun", 0.0, 0.2], ["bir", 0.2, 0.28], ["tanesi", 0.28, 0.58], ["annesini", 0.58, 0.94], ["sevmiyormuş.", 0.94, 1.38], ["Annesini", 1.54, 1.94], ["sevmemesinin", 1.94, 2.5], ["nedeni:", 2.5, 2.88], ["Tek", 2.88, 3.04], ["gözü", 3.04, 3.3], ["varmış", 3.3, 3.56], ["annesinin.", 3.56, 4.02], ["Tek", 4.02, 4.18], ["gözlü", 4.18, 4.52], ["diye", 4.52, 4.62], ["annesini", 4.62, 4.96], ["sevmiyormuş.", 4.96, 5.38], ["Kadın", 5.48, 5.76], ["da", 5.76, 5.86], ["oğlunun", 5.86, 6.64], ["okulunun", 6.64, 7.12], ["kantininde", 7.12, 7.76], ["çalışmaya", 7.76, 8.26], ["başlamış.", 8.26, 8.66], ["Çalışmak", 8.7, 9.26], ["zorunda.", 9.26, 9.6], ["Ama", 9.6, 9.86], ["tembih", 9.86, 10.22], ["etmiş", 10.22, 10.44], ["annesine:", 10.44, 10.86], ["“Bak”", 10.98, 11.16], ["diyor,", 11.16, 11.3], ["“sakın", 11.3, 11.66], ["annem", 11.66, 12.04], ["olduğunu", 12.04, 12.14], ["söyleme!”", 12.14, 12.7], ["diyor.", 12.7, 12.82], ["Akşamleyin", 13.06, 13.62], ["tabii,", 13.62, 13.84], ["okulda", 13.84, 14.56], ["seslenmiş.", 14.56, 15.08], ["Akşam", 15.08, 15.36], ["eve", 15.36, 15.48], ["gitmiş,", 15.48, 15.82], ["annesine", 15.84, 16.24], ["ağzına", 16.24, 16.52], ["ne", 16.52, 16.68], ["geliyorsa", 16.68, 16.98], ["söylemiş.", 16.98, 17.4], ["Tabii,", 17.48, 17.6], ["özür", 17.6, 17.86], ["dilemiş", 17.86, 18.14], ["oğlundan,", 18.14, 18.52], ["bir", 18.52, 18.6], ["şey", 18.6, 18.7], ["dememiş.", 18.7, 19.1], ["Ertesi", 19.12, 19.4], ["gün", 19.4, 19.52], ["arkadaşlarından", 19.52, 20.12], ["bir", 20.12, 20.26], ["tanesi", 20.26, 20.54], ["“Hafize", 20.54, 20.81], ["teyze", 20.81, 21.01], ["senin", 21.01, 21.21], ["annen", 21.21, 21.42], ["mi?”", 21.42, 21.59], ["deyince", 21.59, 21.86], ["bu", 21.96, 22.16], ["yerin", 22.16, 22.4], ["dibine", 22.4, 22.62], ["geçmiş.", 22.62, 22.96], ["Annesinden", 23.02, 23.46], ["kaçmış,", 23.46, 23.9], ["bir", 23.9, 24.16], ["üniversite", 24.16, 24.56], ["kazanmış.", 24.56, 24.98], ["Orada", 25.04, 25.24], ["okumuş,", 25.24, 25.58], ["evlenmiş.", 25.58, 26.08], ["Altı-yedi", 26.08, 26.52], ["yaşına", 26.52, 26.82], ["gelmiş", 26.82, 27.0], ["çocukları.", 27.0, 27.58], ["Bir", 27.64, 27.76], ["gün", 27.76, 27.84], ["kapısı", 27.84, 28.12], ["çalmış,", 28.12, 28.46], ["gelen", 28.46, 28.62], ["annesi.", 28.62, 29.1], ["Çocuklar", 29.16, 29.54], ["çıkmış", 29.54, 29.82], ["bakmış:", 29.82, 30.12], ["tek", 30.12, 30.28], ["gözlü", 30.28, 30.56], ["bir", 30.56, 30.66], ["kadın.", 30.66, 30.9], ["Korkmuşlar", 31.0, 31.38], ["tabii;", 31.38, 31.56], ["tek", 31.56, 31.72], ["gözünün", 31.72, 32.08], ["olduğu", 32.08, 32.22], ["yerde", 32.22, 32.48], ["biraz", 32.48, 32.74], ["çukur", 32.74, 33.2], ["var,", 33.2, 33.34], ["biraz", 33.4, 33.58], ["da", 33.58, 33.7], ["çirkin", 33.7, 34.14], ["gözüküyor.", 34.14, 34.56], ["Adam", 34.64, 34.84], ["dışarıya", 34.84, 35.2], ["çıkıyor,", 35.2, 35.44], ["bakıyor:", 35.44, 35.72], ["annesi.", 35.72, 36.06], ["“Sen", 36.18, 36.32], ["buraya", 36.32, 36.52], ["kadar", 36.52, 36.74], ["gelir,", 36.74, 36.98], ["çocuklarımı", 36.98, 37.54], ["nasıl", 37.54, 37.9], ["korkutursun!”", 37.9, 38.56], ["diye", 38.56, 38.64], ["annesini", 38.64, 39.06], ["kovmuş.", 39.06, 39.43], ["“Yanlış", 39.52, 39.76], ["adrese", 39.76, 40.04], ["gelmişim”", 40.04, 40.54], ["demiş.", 40.54, 40.66], ["Kurban", 40.66, 40.71], ["olduğum", 40.66, 41.06], ["da", 41.06, 41.5], ["hiç", 41.5, 41.58], ["mahcup", 41.58, 41.9], ["etmiyor.", 41.9, 42.22], ["Geri", 42.32, 42.52], ["dönmüş.", 42.52, 42.8], ["Bu", 42.8, 42.92], ["olaydan", 42.92, 43.26], ["kısa", 43.26, 43.52], ["bir", 43.52, 43.6], ["süre", 43.6, 43.86], ["sonra", 43.86, 43.98], ["Türkiye’den", 43.98, 44.58], ["mezunlar", 44.58, 45.02], ["toplantısı", 45.02, 45.48], ["için", 45.48, 45.6], ["davet", 45.6, 45.92], ["mektubu", 45.92, 46.26], ["almış.", 46.26, 46.54], ["“Şöyle", 46.66, 47.02], ["yaşadığım", 47.02, 47.46], ["yerleri", 47.46, 47.8], ["bir", 47.8, 47.88], ["gezeyim”", 47.88, 48.22], ["demiş.", 48.22, 48.4], ["Öyle", 48.6, 49.1], ["oraları", 49.1, 49.44], ["gezerken", 49.44, 49.9], ["bir", 49.9, 50.04], ["tanesi", 50.04, 50.32], ["tanımış", 50.32, 50.66], ["onu.", 50.66, 50.78], ["“Annen", 50.94, 51.16], ["öldü”", 51.16, 51.46], ["demiş.", 51.46, 51.6], ["Hiç", 51.74, 51.86], ["umurunda", 51.86, 52.18], ["olmamış.", 52.18, 52.58], ["“Hayattayken", 53.16, 53.62], ["bir", 53.62, 53.8], ["anlam", 53.8, 53.96], ["ifade", 53.96, 54.28], ["etmiyordu", 54.28, 54.66], ["ki,", 54.66, 54.78], ["ölsün.”", 54.78, 55.22], ["“Sana”", 55.26, 55.66], ["demiş", 55.66, 55.88], ["“bir", 55.88, 56.02], ["mektup", 56.02, 56.36], ["bıraktı", 56.36, 56.7], ["annen,", 56.7, 56.92], ["okur", 56.92, 57.14], ["musun?”", 57.14, 57.28], ["Annesinin", 57.64, 58.22], ["mektubunu", 58.22, 58.64], ["vermişler,", 58.64, 59.08], ["okumaya", 59.08, 59.44], ["başlamış:", 59.44, 59.94], ["“Sevgili", 60.12, 60.7], ["oğlum”", 60.7, 60.9], ["diyor", 60.9, 61.12], ["mektupta.", 61.12, 61.58], ["“Sen", 61.58, 62.06], ["benim”", 62.06, 62.34], ["diyor", 62.34, 62.52], ["“hayattaki", 62.52, 63.0], ["en", 63.0, 63.16], ["değerli", 63.16, 63.54], ["varlığımsın.", 63.54, 64.14], ["Ömrüm", 64.2, 64.7], ["boyunca", 64.7, 65.04], ["senin", 65.04, 65.26], ["için", 65.26, 65.58], ["de", 65.58, 65.76], ["bir", 65.76, 66.08], ["utanç", 66.08, 66.56], ["vesilesi", 66.56, 66.68], ["olarak", 66.62, 66.68], ["kaldığım", 66.68, 67.12], ["için", 67.12, 67.3], ["de", 67.3, 67.42], ["çok", 67.42, 67.54], ["özür", 67.54, 67.82], ["diliyorum.", 67.82, 68.2], ["Geleceğini", 68.32, 68.76], ["öğrendim.", 68.76, 69.34], ["E,", 69.34, 69.44], ["acaba", 69.44, 69.78], ["kalkar", 69.78, 70.58], ["da", 70.58, 70.66], ["seni", 70.66, 70.86], ["dünya", 70.86, 71.22], ["gözüyle", 71.22, 71.62], ["bir", 71.62, 71.78], ["kere", 71.78, 71.96], ["bile", 71.96, 72.1], ["görebilir", 72.1, 72.56], ["miyim", 72.56, 72.82], ["diye", 72.82, 72.94], ["Allah’a", 72.94, 73.28], ["dua", 73.28, 73.42], ["ediyordum.", 73.42, 73.94], ["Biliyor", 74.06, 74.3], ["musun,", 74.3, 74.52], ["sen", 74.52, 74.82], ["küçükken", 74.82, 75.28], ["bir", 75.28, 75.38], ["kaza", 75.38, 75.62], ["geçirmiştin", 75.62, 76.28], ["ve", 76.28, 76.44], ["tek", 76.44, 76.64], ["gözünü", 76.64, 76.94], ["kaybetmiştin.", 76.94, 77.62], ["Bir", 77.74, 78.18], ["anne", 78.18, 78.52], ["olarak", 78.52, 78.82], ["tek", 78.82, 79.08], ["gözle", 79.08, 79.42], ["yaşamana", 79.42, 79.84], ["müsaade", 79.84, 80.24], ["edemezdim.", 80.24, 80.84], ["Sana", 80.84, 81.04], ["o", 81.04, 81.22], ["gözü", 81.22, 81.5], ["ben", 81.5, 81.62], ["verdim.", 81.62, 82.04], ["Ve", 82.04, 82.16], ["sen", 82.16, 82.36], ["her", 82.36, 82.56], ["o", 82.56, 82.7], ["gözle", 82.7, 83.02], ["dünyaya", 83.02, 83.42], ["baktığında…", 83.42, 83.98], ["İşte", 83.98, 84.28], ["benim", 84.28, 84.5], ["aslan", 84.5, 84.88], ["oğlum”", 84.88, 85.06], ["diyor.", 85.06, 85.3], ["“Seninle", 85.3, 85.72], ["gurur", 85.72, 86.04], ["duyuyordum.", 86.04, 86.46], ["Seni", 86.46, 86.69], ["sonsuza", 86.69, 87.07], ["dek", 87.07, 87.26], ["sevecek", 87.26, 87.63], ["olan", 87.63, 87.87], ["annen.”", 87.87, 88.25]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.5,
  "m": "Çocuğun bir tanesi [annesini] sevmiyormuş."
 },
 {
  "a": 1.54,
  "b": 2.86,
  "m": "Annesini sevmemesinin nedeni:"
 },
 {
  "a": 2.88,
  "b": 4.0,
  "m": "[Tek gözü] varmış annesinin."
 },
 {
  "a": 4.02,
  "b": 5.44,
  "m": "Tek gözlü diye annesini [sevmiyormuş.]"
 },
 {
  "a": 5.48,
  "b": 7.1,
  "m": "Kadın da oğlunun okulunun"
 },
 {
  "a": 7.12,
  "b": 8.66,
  "m": "[kantininde] çalışmaya başlamış."
 },
 {
  "a": 8.7,
  "b": 9.58,
  "m": "Çalışmak zorunda."
 },
 {
  "a": 9.6,
  "b": 10.94,
  "m": "Ama tembih etmiş annesine:"
 },
 {
  "a": 10.98,
  "b": 13.02,
  "m": "“Bak” diyor, “sakın [annem olduğunu] söyleme!” diyor."
 },
 {
  "a": 13.06,
  "b": 15.04,
  "m": "Akşamleyin tabii, okulda [seslenmiş.]"
 },
 {
  "a": 15.08,
  "b": 15.82,
  "m": "Akşam eve gitmiş,"
 },
 {
  "a": 15.84,
  "b": 17.44,
  "m": "annesine [ağzına ne geliyorsa] söylemiş."
 },
 {
  "a": 17.48,
  "b": 18.5,
  "m": "Tabii, [özür dilemiş] oğlundan,"
 },
 {
  "a": 18.52,
  "b": 19.08,
  "m": "bir şey dememiş."
 },
 {
  "a": 19.12,
  "b": 20.5,
  "m": "Ertesi gün arkadaşlarından bir tanesi"
 },
 {
  "a": 20.54,
  "b": 21.94,
  "m": "“[Hafize teyze] senin annen mi?” deyince"
 },
 {
  "a": 21.96,
  "b": 23.0,
  "m": "bu [yerin dibine] geçmiş."
 },
 {
  "a": 23.02,
  "b": 23.88,
  "m": "Annesinden [kaçmış,]"
 },
 {
  "a": 23.9,
  "b": 25.0,
  "m": "bir [üniversite] kazanmış."
 },
 {
  "a": 25.04,
  "b": 26.04,
  "m": "Orada okumuş, evlenmiş."
 },
 {
  "a": 26.08,
  "b": 27.6,
  "m": "[Altı-yedi yaşına] gelmiş çocukları."
 },
 {
  "a": 27.64,
  "b": 29.12,
  "m": "Bir gün kapısı çalmış, gelen [annesi.]"
 },
 {
  "a": 29.16,
  "b": 30.96,
  "m": "Çocuklar çıkmış bakmış: [tek gözlü] bir kadın."
 },
 {
  "a": 31.0,
  "b": 33.36,
  "m": "Korkmuşlar tabii; tek gözünün olduğu yerde biraz çukur var,"
 },
 {
  "a": 33.4,
  "b": 34.6,
  "m": "biraz da çirkin gözüküyor."
 },
 {
  "a": 34.64,
  "b": 36.14,
  "m": "Adam dışarıya çıkıyor, bakıyor: [annesi.]"
 },
 {
  "a": 36.18,
  "b": 38.6,
  "m": "“Sen buraya kadar gelir, [çocuklarımı] nasıl korkutursun!” diye"
 },
 {
  "a": 38.64,
  "b": 39.48,
  "m": "annesini [kovmuş.]"
 },
 {
  "a": 39.52,
  "b": 40.64,
  "m": "“[Yanlış adrese] gelmişim” demiş."
 },
 {
  "a": 40.66,
  "b": 42.28,
  "m": "Kurban olduğum da hiç [mahcup etmiyor.]"
 },
 {
  "a": 42.32,
  "b": 42.78,
  "m": "Geri dönmüş."
 },
 {
  "a": 42.8,
  "b": 44.54,
  "m": "Bu olaydan kısa bir süre sonra Türkiye’den"
 },
 {
  "a": 44.58,
  "b": 46.62,
  "m": "[mezunlar toplantısı] için davet mektubu almış."
 },
 {
  "a": 46.66,
  "b": 48.56,
  "m": "“Şöyle yaşadığım yerleri bir [gezeyim”] demiş."
 },
 {
  "a": 48.6,
  "b": 50.9,
  "m": "Öyle oraları gezerken bir tanesi [tanımış] onu."
 },
 {
  "a": 50.94,
  "b": 51.7,
  "m": "“[Annen öldü”] demiş."
 },
 {
  "a": 51.74,
  "b": 53.1,
  "m": "Hiç umurunda olmamış."
 },
 {
  "a": 53.16,
  "b": 55.2,
  "m": "“Hayattayken bir anlam ifade etmiyordu ki, ölsün.”"
 },
 {
  "a": 55.26,
  "b": 57.6,
  "m": "“Sana” demiş “[bir mektup] bıraktı annen, okur musun?”"
 },
 {
  "a": 57.64,
  "b": 60.08,
  "m": "Annesinin mektubunu vermişler, okumaya başlamış:"
 },
 {
  "a": 60.12,
  "b": 61.54,
  "m": "“[Sevgili oğlum”] diyor mektupta."
 },
 {
  "a": 61.58,
  "b": 64.16,
  "m": "“Sen benim” diyor “hayattaki [en değerli varlığımsın.]"
 },
 {
  "a": 64.2,
  "b": 66.6,
  "m": "Ömrüm boyunca senin için de bir [utanç vesilesi]"
 },
 {
  "a": 66.62,
  "b": 68.28,
  "m": "olarak kaldığım için de çok [özür diliyorum.]"
 },
 {
  "a": 68.32,
  "b": 69.3,
  "m": "[Geleceğini] öğrendim."
 },
 {
  "a": 69.34,
  "b": 71.6,
  "m": "E, acaba kalkar da seni [dünya gözüyle]"
 },
 {
  "a": 71.62,
  "b": 74.02,
  "m": "bir kere bile görebilir miyim diye Allah’a [dua ediyordum.]"
 },
 {
  "a": 74.06,
  "b": 76.24,
  "m": "Biliyor musun, sen küçükken bir [kaza] geçirmiştin"
 },
 {
  "a": 76.28,
  "b": 77.7,
  "m": "ve [tek gözünü] kaybetmiştin."
 },
 {
  "a": 77.74,
  "b": 80.8,
  "m": "Bir anne olarak tek gözle yaşamana [müsaade edemezdim.]"
 },
 {
  "a": 80.84,
  "b": 82.0,
  "m": "[Sana o gözü ben verdim.]"
 },
 {
  "a": 82.04,
  "b": 83.94,
  "m": "Ve sen her o gözle [dünyaya] baktığında…"
 },
 {
  "a": 83.98,
  "b": 85.26,
  "m": "İşte benim [aslan oğlum”] diyor."
 },
 {
  "a": 85.3,
  "b": 86.42,
  "m": "“Seninle [gurur] duyuyordum."
 },
 {
  "a": 86.46,
  "b": 88.36,
  "m": "Seni [sonsuza dek] sevecek olan annen.”"
 }
];
