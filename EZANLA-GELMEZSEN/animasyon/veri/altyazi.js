// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Ezanla", 0.0, 0.66], ["gelmezsen", 0.66, 1.28], ["selâ", 1.28, 1.52], ["ile", 1.52, 1.7], ["gelirsin.", 1.7, 2.14], ["Elbiseyle", 2.3, 3.14], ["gelmezsen", 3.14, 3.78], ["kefenle", 3.78, 4.22], ["gelirsin.", 4.22, 4.66], ["Dik", 5.64, 6.1], ["gelmezsen", 6.1, 6.68], ["yatay", 6.68, 7.08], ["gelirsin.", 7.08, 7.46], ["Canlı", 9.74, 10.2], ["gelmezsen", 10.2, 10.86], ["ölü", 10.86, 11.16], ["gelirsin.", 11.16, 11.52], ["Anla", 13.12, 13.9], ["artık,", 13.9, 14.08], ["mutlaka", 14.08, 14.62], ["gelirsin.", 14.62, 15.08], ["Gel", 16.18, 16.64], ["camiye,", 16.64, 17.12], ["canlı", 17.12, 17.58], ["gel.", 17.58, 17.74], ["Yoksa", 18.84, 19.3], ["mevta", 19.3, 19.58], ["gelirsin.", 19.58, 20.12], ["Hayırlı", 20.62, 21.08], ["cumalar.", 21.08, 21.4]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.28,
  "m": "[Ezanla] gelmezsen"
 },
 {
  "a": 1.281,
  "b": 2.2,
  "m": "[selâ] ile gelirsin."
 },
 {
  "a": 2.3,
  "b": 3.78,
  "m": "[Elbiseyle] gelmezsen"
 },
 {
  "a": 3.781,
  "b": 4.75,
  "m": "[kefenle] gelirsin."
 },
 {
  "a": 5.62,
  "b": 6.68,
  "m": "[Dik] gelmezsen"
 },
 {
  "a": 6.681,
  "b": 7.6,
  "m": "[yatay] gelirsin."
 },
 {
  "a": 9.72,
  "b": 10.86,
  "m": "[Canlı] gelmezsen"
 },
 {
  "a": 10.861,
  "b": 11.65,
  "m": "[ölü] gelirsin."
 },
 {
  "a": 13.1,
  "b": 14.08,
  "m": "Anla artık,"
 },
 {
  "a": 14.081,
  "b": 15.2,
  "m": "[mutlaka] gelirsin."
 },
 {
  "a": 16.15,
  "b": 17.12,
  "m": "Gel [camiye,]"
 },
 {
  "a": 17.121,
  "b": 17.9,
  "m": "[canlı] gel."
 },
 {
  "a": 18.82,
  "b": 20.2,
  "m": "Yoksa [mevta] gelirsin."
 },
 {
  "a": 20.6,
  "b": 21.6,
  "m": "[Hayırlı cumalar.]"
 }
];
