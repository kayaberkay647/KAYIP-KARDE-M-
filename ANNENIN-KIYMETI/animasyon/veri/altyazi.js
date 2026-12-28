// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Annenin", 0.0, 0.56], ["kıymetini", 0.56, 1.0], ["ne", 1.0, 1.2], ["zaman", 1.2, 1.42], ["anlarsın,", 1.42, 1.94], ["biliyor", 1.94, 2.16], ["musun?", 2.16, 2.48], ["Çocukken", 2.66, 3.14], ["onu", 3.14, 3.34], ["sadece", 3.34, 3.84], ["annen", 3.84, 4.32], ["sanırsın.", 4.32, 4.82], ["Yemeğini", 4.88, 5.26], ["yapan,", 5.26, 5.62], ["üstünü", 5.82, 6.26], ["örten,", 6.26, 6.64], ["sana", 6.82, 7.08], ["kızan,", 7.08, 7.62], ["seni", 7.7, 7.92], ["koruyan", 7.92, 8.42], ["biri.", 8.42, 8.64], ["Ama", 8.8, 9.04], ["yıllar", 9.04, 9.54], ["geçer,", 9.54, 10.06], ["hayat", 10.1, 10.56], ["seni", 10.56, 10.84], ["yorar,", 10.84, 11.28], ["bir", 11.5, 11.7], ["gün", 11.7, 11.92], ["kimsenin", 11.92, 12.7], ["seni", 12.7, 12.92], ["koşulsuz", 12.92, 13.52], ["sevmediğini", 13.52, 14.06], ["fark", 14.06, 14.26], ["edersin.", 14.26, 14.78], ["İşte", 14.82, 15.1], ["o", 15.1, 15.34], ["gün", 15.34, 15.58], ["anlarsın.", 15.58, 16.28], ["Annen", 16.28, 16.74], ["sana", 16.74, 16.9], ["yemek", 16.9, 17.28], ["yapmıyormuş.", 17.28, 18.0], ["Aslında", 18.26, 18.74], ["ömrünü", 18.74, 19.5], ["sana", 19.5, 19.72], ["bölüyormuş.", 19.72, 20.42], ["Çünkü", 20.68, 21.06], ["anne", 21.06, 21.56], ["evladına", 21.56, 22.72], ["zaman", 22.72, 23.0], ["vermez,", 23.0, 23.58], ["ömründen", 23.68, 24.36], ["verir.", 24.36, 25.0], ["Bir", 25.0, 25.22], ["gün", 25.22, 25.44], ["herkes", 25.44, 25.9], ["seni", 25.9, 26.3], ["bırakabilir", 26.3, 26.88], ["ama", 26.88, 27.12], ["annenin", 27.12, 27.7], ["duası", 27.7, 28.26], ["senden", 28.26, 29.0], ["önce", 29.0, 29.12], ["yürümeye", 29.12, 29.64], ["devam", 29.64, 29.96], ["eder.", 29.96, 30.32], ["Annen", 30.52, 30.92], ["hayattaysa", 30.92, 31.64], ["bu", 31.64, 31.86], ["videoyu", 31.86, 32.22], ["izledikten", 32.22, 32.72], ["sonra", 32.72, 32.96], ["git,", 32.96, 33.3], ["ona", 33.3, 33.46], ["bir", 33.46, 33.64], ["sarıl", 33.64, 33.96], ["vesselam.", 33.96, 34.7]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.62,
  "m": "Annenin kıymetini [ne zaman anlarsın,] biliyor musun?"
 },
 {
  "a": 2.66,
  "b": 4.84,
  "m": "Çocukken onu [sadece annen] sanırsın."
 },
 {
  "a": 4.88,
  "b": 6.78,
  "m": "[Yemeğini yapan,] üstünü örten,"
 },
 {
  "a": 6.82,
  "b": 8.76,
  "m": "sana kızan, [seni koruyan] biri."
 },
 {
  "a": 8.8,
  "b": 11.44,
  "m": "Ama yıllar geçer, [hayat seni yorar,]"
 },
 {
  "a": 11.5,
  "b": 14.78,
  "m": "bir gün kimsenin seni [koşulsuz sevmediğini] fark edersin."
 },
 {
  "a": 14.82,
  "b": 16.24,
  "m": "İşte [o gün anlarsın.]"
 },
 {
  "a": 16.28,
  "b": 18.2,
  "m": "Annen sana [yemek yapmıyormuş.]"
 },
 {
  "a": 18.26,
  "b": 20.62,
  "m": "Aslında [ömrünü] sana bölüyormuş."
 },
 {
  "a": 20.68,
  "b": 23.64,
  "m": "Çünkü anne evladına [zaman vermez,]"
 },
 {
  "a": 23.68,
  "b": 24.96,
  "m": "[ömründen] verir."
 },
 {
  "a": 25.0,
  "b": 26.84,
  "m": "Bir gün herkes seni [bırakabilir]"
 },
 {
  "a": 26.88,
  "b": 30.48,
  "m": "ama [annenin duası] senden önce yürümeye devam eder."
 },
 {
  "a": 30.52,
  "b": 31.6,
  "m": "[Annen hayattaysa]"
 },
 {
  "a": 31.64,
  "b": 34.9,
  "m": "bu videoyu izledikten sonra git, [ona bir sarıl] vesselam."
 }
];
