// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Dün", 0.0, 0.34], ["siz", 0.34, 0.52], ["niye", 0.52, 0.82], ["kimsesizler", 0.82, 1.48], ["mezarlığındaydınız?", 1.48, 2.52], ["Arada", 2.8, 3.26], ["bir", 3.26, 3.38], ["gidip", 3.38, 3.64], ["dua", 3.64, 3.78], ["ediyorum", 3.78, 4.04], ["onlara,", 4.04, 4.46], ["kimseleri", 4.56, 5.12], ["yok", 5.12, 5.32], ["diye.", 5.32, 5.52], ["Dünyada", 6.1, 6.76], ["en", 6.76, 6.92], ["güzel", 6.92, 7.14], ["şey", 7.14, 7.32], ["kimsesi", 7.32, 7.8], ["olmayana", 7.8, 8.12], ["dua", 8.12, 8.32], ["etmektir.", 8.32, 8.94], ["Ben", 9.0, 9.48], ["de", 9.48, 9.62], ["gidiyorum,", 9.62, 9.9], ["kimsesizler", 9.9, 10.62], ["diye", 10.62, 10.78], ["dua", 10.78, 11.0], ["ediyorum.", 11.0, 11.34], ["Onların", 11.68, 12.34], ["duaları", 12.34, 12.82], ["kesilmiş.", 12.82, 13.36], ["Allah", 14.03, 14.36], ["kimsenin", 14.36, 14.94], ["duasını", 14.94, 15.48], ["kesmesin.", 15.48, 16.1], ["Kimsesizdir…", 16.1, 16.72], ["Gidiyorsun", 17.88, 18.54], ["onlarla,", 18.54, 19.04], ["“Selamünaleyküm!”", 19.04, 19.92], ["“Aleykümselam!”", 19.93, 20.64], ["İşte", 20.64, 20.8], ["dua", 20.8, 21.1], ["ediyorsun.", 21.1, 21.54]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.6,
  "m": "Dün siz niye [kimsesizler mezarlığındaydınız?]"
 },
 {
  "a": 2.8,
  "b": 4.5,
  "m": "Arada bir gidip [dua] ediyorum onlara,"
 },
 {
  "a": 4.52,
  "b": 5.7,
  "m": "[kimseleri yok] diye."
 },
 {
  "a": 6.08,
  "b": 8.98,
  "m": "Dünyada en güzel şey [kimsesi olmayana] dua etmektir."
 },
 {
  "a": 9.0,
  "b": 11.4,
  "m": "Ben de gidiyorum, [kimsesizler] diye dua ediyorum."
 },
 {
  "a": 11.66,
  "b": 13.5,
  "m": "Onların [duaları kesilmiş.]"
 },
 {
  "a": 14.0,
  "b": 16.1,
  "m": "Allah kimsenin [duasını kesmesin.]"
 },
 {
  "a": 16.1,
  "b": 17.1,
  "m": "[Kimsesizdir…]"
 },
 {
  "a": 17.86,
  "b": 19.9,
  "m": "Gidiyorsun onlarla, [“Selamünaleyküm!”]"
 },
 {
  "a": 19.91,
  "b": 20.64,
  "m": "[“Aleykümselam!”]"
 },
 {
  "a": 20.645,
  "b": 21.7,
  "m": "İşte [dua] ediyorsun."
 }
];
