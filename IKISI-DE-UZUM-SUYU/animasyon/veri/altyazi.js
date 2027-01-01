// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Şarap", 0.0, 0.4], ["haram,", 0.4, 0.86], ["pekmez", 0.88, 1.56], ["helal;", 1.56, 2.08], ["ikisi", 2.14, 2.8], ["de", 2.8, 2.96], ["üzüm", 2.96, 3.44], ["suyu.", 3.44, 3.74], ["Kibir", 4.24, 4.64], ["haram,", 4.64, 5.16], ["vakar", 5.16, 5.88], ["helal;", 5.88, 6.4], ["ikisi", 6.44, 7.12], ["de", 7.12, 7.3], ["insan", 7.3, 7.7], ["huyu.", 7.7, 8.16], ["Kabil", 8.28, 8.92], ["zalim,", 8.92, 9.72], ["Hâbil", 9.74, 10.54], ["mazlum;", 10.54, 11.18], ["ikisi", 11.2, 11.86], ["de", 11.86, 12.02], ["insan", 12.02, 12.38], ["soyu.", 12.38, 12.94], ["Cennet", 13.06, 13.86], ["hak,", 13.86, 14.02], ["cehennem", 14.28, 15.32], ["de", 15.32, 15.37], ["hak;", 15.36, 15.64], ["ikisi", 15.84, 16.52], ["de", 16.52, 16.72], ["yolun", 16.72, 17.12], ["sonu.", 17.12, 17.52], ["Yâ", 17.58, 17.98], ["Rabbi,", 17.98, 18.36], ["sen", 18.48, 19.0], ["bizleri", 19.0, 19.48], ["kötü", 19.48, 19.76], ["sudan,", 19.76, 20.34], ["kötü", 20.38, 20.9], ["huydan,", 20.9, 21.62], ["kötü", 21.66, 22.2], ["soydan", 22.2, 23.02], ["ve", 23.05, 23.46], ["kötü", 23.46, 23.76], ["sondan", 23.76, 24.38], ["muhafaza", 24.38, 25.12], ["eyle.", 25.12, 25.44]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.1,
  "m": "[Şarap haram,] pekmez helal;"
 },
 {
  "a": 2.12,
  "b": 3.95,
  "m": "ikisi de [üzüm suyu.]"
 },
 {
  "a": 4.2,
  "b": 6.42,
  "m": "[Kibir haram,] vakar helal;"
 },
 {
  "a": 6.43,
  "b": 8.24,
  "m": "ikisi de [insan huyu.]"
 },
 {
  "a": 8.26,
  "b": 11.19,
  "m": "[Kabil zalim,] Hâbil mazlum;"
 },
 {
  "a": 11.2,
  "b": 13.02,
  "m": "ikisi de [insan soyu.]"
 },
 {
  "a": 13.05,
  "b": 15.7,
  "m": "Cennet hak, [cehennem de hak;]"
 },
 {
  "a": 15.75,
  "b": 17.55,
  "m": "ikisi de [yolun sonu.]"
 },
 {
  "a": 17.57,
  "b": 18.42,
  "m": "[Yâ Rabbi,]"
 },
 {
  "a": 18.45,
  "b": 20.36,
  "m": "sen bizleri [kötü sudan,]"
 },
 {
  "a": 20.37,
  "b": 21.64,
  "m": "[kötü huydan,]"
 },
 {
  "a": 21.65,
  "b": 23.04,
  "m": "[kötü soydan]"
 },
 {
  "a": 23.05,
  "b": 25.9,
  "m": "ve [kötü sondan] muhafaza eyle."
 }
];
