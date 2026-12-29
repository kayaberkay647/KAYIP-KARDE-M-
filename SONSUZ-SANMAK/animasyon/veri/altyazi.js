// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Anneler", 0.0, 0.5], ["bile", 0.5, 0.84], ["en", 0.84, 1.86], ["sevdiği", 1.86, 2.52], ["varlıklar", 2.52, 3.04], ["olan", 3.04, 3.22], ["yavrularını", 3.22, 4.04], ["öpüp", 4.04, 4.44], ["okşarken,", 4.44, 4.9], ["evlat", 5.12, 5.88], ["sevgisinin", 5.88, 6.48], ["zevkini", 6.48, 6.98], ["yaşarken", 6.98, 7.46], ["o", 7.46, 8.16], ["yavrunun", 8.16, 8.84], ["seksenlik", 8.84, 9.62], ["halini", 9.62, 10.18], ["hiç", 10.18, 10.62], ["aklına", 10.62, 10.96], ["getirir", 10.96, 11.3], ["mi?", 11.3, 11.38], ["Seksen", 11.76, 12.48], ["yaşındaki", 12.48, 12.8], ["hali", 12.8, 13.14], ["nasıl", 13.14, 13.3], ["olacak", 13.3, 13.58], ["bunun?", 13.58, 13.8], ["Aklına", 14.0, 14.5], ["bile", 14.5, 14.64], ["gelmez.", 14.64, 15.04], ["Niye?", 15.12, 15.3], ["Önce", 15.44, 16.08], ["yalancı", 16.08, 16.56], ["bir", 16.56, 16.62], ["sonsuzluk", 16.62, 17.1], ["verir,", 17.1, 17.34], ["öyle", 17.34, 17.44], ["sever.", 17.44, 17.66], ["Önce", 17.86, 18.36], ["sonsuz", 18.36, 19.14], ["olduğunu", 19.14, 19.38], ["farz", 19.38, 19.82], ["ederek", 19.82, 20.18], ["ancak", 20.18, 20.82], ["sevebilir.", 20.82, 21.26], ["Sevmenin", 21.42, 22.02], ["şartı,", 22.02, 22.42], ["sonsuz", 22.42, 23.14], ["olduğunu", 23.14, 23.38], ["farz", 23.38, 24.16], ["etmek.", 24.16, 24.32], ["Ama", 24.54, 24.86], ["sonsuz", 24.86, 25.26], ["değil,", 25.26, 25.42], ["geçiyor.", 25.52, 25.86], ["Geçiyor.", 25.86, 26.4], ["İftarda", 26.4, 26.76], ["bile", 26.76, 26.98], ["ilk", 26.98, 27.82], ["lokmanın", 27.82, 28.38], ["lezzetiyle", 28.38, 29.0], ["son", 29.0, 29.48], ["lokmanın", 29.48, 30.0], ["lezzeti", 30.0, 30.34], ["aynı", 30.34, 30.54], ["mıdır?", 30.54, 30.82], ["Geçiyor.", 31.1, 31.76], ["Geçiyor.", 31.96, 32.62], ["İşte", 32.64, 33.1], ["bu", 33.1, 33.28], ["“geçiyor", 33.28, 33.76], ["olmak”", 33.76, 34.08], ["insanoğlunu", 34.08, 35.56], ["mutsuz", 35.56, 36.64], ["ediyor.", 36.64, 37.04], ["Hiçbir", 37.34, 37.96], ["lezzet", 37.96, 38.28], ["elimizde", 38.28, 38.6], ["kalmıyor.", 38.6, 38.92], ["Her", 39.0, 39.1], ["şey", 39.1, 39.3], ["geçip", 39.3, 39.64], ["gidiyor.", 39.64, 39.88]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.22,
  "m": "Anneler bile [en sevdiği] varlıklar olan"
 },
 {
  "a": 3.22,
  "b": 5.0,
  "m": "yavrularını [öpüp okşarken,]"
 },
 {
  "a": 5.1,
  "b": 7.46,
  "m": "[evlat sevgisinin] zevkini yaşarken"
 },
 {
  "a": 7.46,
  "b": 9.62,
  "m": "o yavrunun [seksenlik]"
 },
 {
  "a": 9.62,
  "b": 11.5,
  "m": "halini hiç [aklına getirir mi?]"
 },
 {
  "a": 11.7,
  "b": 13.85,
  "m": "[Seksen yaşındaki] hali nasıl olacak bunun?"
 },
 {
  "a": 13.95,
  "b": 15.05,
  "m": "Aklına [bile gelmez.]"
 },
 {
  "a": 15.08,
  "b": 17.7,
  "m": "Niye? Önce [yalancı bir sonsuzluk] verir, öyle sever."
 },
 {
  "a": 17.8,
  "b": 21.3,
  "m": "Önce [sonsuz olduğunu] farz ederek ancak sevebilir."
 },
 {
  "a": 21.4,
  "b": 24.4,
  "m": "[Sevmenin şartı,] sonsuz olduğunu farz etmek."
 },
 {
  "a": 24.5,
  "b": 26.38,
  "m": "Ama sonsuz değil, [geçiyor.] Geçiyor."
 },
 {
  "a": 26.4,
  "b": 28.38,
  "m": "İftarda bile [ilk lokmanın]"
 },
 {
  "a": 28.38,
  "b": 30.9,
  "m": "lezzetiyle [son lokmanın] lezzeti aynı mıdır?"
 },
 {
  "a": 31.0,
  "b": 32.62,
  "m": "[Geçiyor.] Geçiyor."
 },
 {
  "a": 32.64,
  "b": 34.08,
  "m": "İşte bu [“geçiyor olmak”]"
 },
 {
  "a": 34.08,
  "b": 37.1,
  "m": "insanoğlunu [mutsuz ediyor.]"
 },
 {
  "a": 37.3,
  "b": 38.95,
  "m": "Hiçbir lezzet [elimizde kalmıyor.]"
 },
 {
  "a": 39.0,
  "b": 39.95,
  "m": "Her şey [geçip gidiyor.]"
 }
];
