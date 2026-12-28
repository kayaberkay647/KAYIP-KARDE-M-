// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Cennete", 0.0, 0.32], ["giremeyecek", 0.32, 1.08], ["dört", 1.08, 1.42], ["kişi", 1.42, 1.62], ["diyor", 1.62, 1.9], ["Peygamberimiz.", 1.9, 2.76], ["Dört", 3.28, 3.84], ["kişi", 3.84, 4.06], ["kim", 4.06, 4.38], ["onlar?", 4.38, 4.64], ["Zorba", 5.54, 6.1], ["idareciler,", 6.1, 6.94], ["zulmeden,", 6.96, 7.94], ["haksızlık", 8.18, 9.52], ["eden", 9.52, 9.74], ["yöneticiler,", 9.74, 10.72], ["cimrilik", 10.9, 12.56], ["eden", 12.56, 12.76], ["zenginler,", 12.76, 13.8], ["kibirlilik", 15.06, 16.22], ["gösteren", 16.22, 17.08], ["fakirler,", 17.08, 17.7], ["Allah'a", 18.04, 19.7], ["ortak", 19.7, 20.18], ["koşan", 20.18, 20.68], ["müşrikler", 20.68, 21.42], ["asla", 21.42, 22.66], ["cennete", 22.66, 23.38], ["giremeyecek", 23.38, 24.16], ["dedi", 24.16, 24.32], ["Peygamberimiz.", 24.32, 25.14]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.6,
  "m": "Cennete giremeyecek [dört kişi]"
 },
 {
  "a": 1.62,
  "b": 3.2,
  "m": "diyor [Peygamberimiz.]"
 },
 {
  "a": 3.26,
  "b": 5.3,
  "m": "Dört kişi [kim onlar?]"
 },
 {
  "a": 5.5,
  "b": 6.9,
  "m": "[Zorba] idareciler,"
 },
 {
  "a": 6.94,
  "b": 8.12,
  "m": "zulmeden,"
 },
 {
  "a": 8.16,
  "b": 10.6,
  "m": "[haksızlık] eden yöneticiler,"
 },
 {
  "a": 10.86,
  "b": 12.72,
  "m": "[cimrilik] eden"
 },
 {
  "a": 12.74,
  "b": 14.0,
  "m": "zenginler,"
 },
 {
  "a": 15.0,
  "b": 17.04,
  "m": "[kibirlilik] gösteren"
 },
 {
  "a": 17.06,
  "b": 17.98,
  "m": "fakirler,"
 },
 {
  "a": 18.02,
  "b": 20.64,
  "m": "Allah'a [ortak koşan]"
 },
 {
  "a": 20.66,
  "b": 21.38,
  "m": "müşrikler"
 },
 {
  "a": 21.4,
  "b": 24.12,
  "m": "[asla] cennete giremeyecek"
 },
 {
  "a": 24.14,
  "b": 25.4,
  "m": "dedi Peygamberimiz."
 }
];
