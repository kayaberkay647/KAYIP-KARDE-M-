// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Zenginle", 0.0, 0.6], ["fakir", 0.6, 1.12], ["mezarda", 1.12, 1.6], ["bile", 1.6, 1.86], ["yan", 1.86, 2.28], ["yana", 2.28, 2.64], ["değil.", 2.64, 3.04], ["Yaşarken", 3.16, 3.58], ["yan", 3.58, 3.94], ["yana", 3.94, 4.22], ["gelemiyor", 4.22, 4.84], ["zenginle", 4.84, 5.5], ["fakir.", 5.5, 6.0], ["Mesela", 6.02, 6.36], ["fakir", 6.36, 6.86], ["metrobüsle", 6.86, 7.56], ["işine", 7.56, 8.0], ["gidiyor.", 8.0, 8.52], ["Tıklım", 8.56, 8.9], ["tıklım", 8.9, 9.24], ["o", 9.24, 9.34], ["metrobüste", 9.34, 9.94], ["elini", 9.94, 10.34], ["cama", 10.34, 10.6], ["dayayarak", 10.6, 11.08], ["uykusunu", 11.08, 11.66], ["almaya", 11.66, 12.04], ["çalışıyor.", 12.04, 12.44], ["Zengin", 12.5, 12.82], ["öyle", 12.82, 12.96], ["mi?", 12.96, 13.2], ["Zengin", 13.22, 13.5], ["öyle", 13.5, 13.64], ["değil.", 13.64, 13.9], ["Zengin", 13.92, 14.28], ["son", 14.28, 14.5], ["model", 14.5, 14.9], ["arabasında", 14.9, 15.72], ["rahat", 15.72, 16.1], ["bir", 16.1, 16.34], ["yolculuk", 16.34, 16.88], ["yapıyor.", 16.88, 17.12], ["Hele", 17.28, 17.46], ["bir", 17.46, 17.58], ["de", 17.58, 17.7], ["çakarı", 17.7, 18.06], ["varsa", 18.06, 18.28], ["emniyet", 18.28, 18.92], ["şeridinden", 18.92, 19.36], ["gidiyor.", 19.36, 19.92], ["Trafikte", 19.96, 20.42], ["bile", 20.42, 20.62], ["beklemiyor.", 20.62, 21.3], ["Mesela", 21.46, 21.84], ["hastanede", 21.84, 22.44], ["de", 22.44, 22.62], ["yan", 22.62, 22.82], ["yana", 22.82, 23.04], ["gelmiyor", 23.04, 23.48], ["zenginle", 23.48, 24.22], ["fakir.", 24.22, 24.66], ["Fakir", 24.66, 25.02], ["aylarca", 25.02, 25.66], ["bekliyor", 25.66, 26.04], ["bir", 26.04, 26.28], ["randevu", 26.28, 26.82], ["bulabilmek", 26.82, 27.62], ["için.", 27.62, 27.8], ["Zengin", 27.8, 28.22], ["öyle", 28.22, 28.34], ["değil.", 28.34, 28.64], ["Zengin", 28.66, 29.12], ["VIP'nin", 29.12, 29.74], ["de", 29.74, 29.92], ["VIP'si", 29.92, 30.56], ["bir", 30.56, 30.7], ["hizmet", 30.7, 31.18], ["alabiliyor.", 31.18, 31.84], ["En", 31.88, 32.16], ["pahalı", 32.16, 32.72], ["özel", 32.72, 33.02], ["hastanelerde", 33.02, 33.82], ["randevusu", 33.82, 34.34], ["bir", 34.34, 34.54], ["dakika", 34.54, 34.92], ["gecikse", 34.92, 35.68], ["feveran", 35.68, 36.26], ["ediyor.", 36.26, 36.46], ["Zengin", 36.62, 37.0], ["lüks", 37.0, 37.24], ["restoranlarda", 37.24, 38.0], ["yemek", 38.0, 38.42], ["yiyebiliyor.", 38.42, 39.38], ["Fakir", 39.46, 39.76], ["öyle", 39.76, 39.9], ["değil.", 39.9, 40.18], ["Fakir", 40.24, 40.62], ["ucuz", 40.62, 40.98], ["yemek", 40.98, 41.24], ["kuyruğunda.", 41.24, 41.82], ["Fakir", 41.9, 42.28], ["bedava", 42.28, 42.74], ["dağıtılan", 42.74, 43.32], ["çorbanın", 43.32, 44.0], ["kuyruğunda.", 44.0, 44.56], ["Yaşarken", 44.64, 45.18], ["zaten", 45.18, 45.66], ["yan", 45.66, 46.1], ["yana", 46.1, 46.36], ["gelemiyor", 46.36, 46.84], ["zenginle.", 46.84, 47.46], ["Fakir", 47.52, 47.9], ["mezarda", 47.9, 48.36], ["bile", 48.36, 48.62], ["fakir", 48.62, 49.34], ["ve", 49.34, 49.4], ["zengin", 49.4, 49.86], ["yan", 49.86, 50.22], ["yana", 50.22, 50.6], ["gelemeyecek.", 50.6, 51.38]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.08,
  "m": "Zenginle fakir [mezarda bile] yan yana değil."
 },
 {
  "a": 3.14,
  "b": 6.0,
  "m": "Yaşarken [yan yana gelemiyor] zenginle fakir."
 },
 {
  "a": 6.02,
  "b": 8.52,
  "m": "Mesela fakir [metrobüsle] işine gidiyor."
 },
 {
  "a": 8.56,
  "b": 9.92,
  "m": "[Tıklım tıklım] o metrobüste"
 },
 {
  "a": 9.94,
  "b": 12.46,
  "m": "elini cama dayayarak [uykusunu almaya] çalışıyor."
 },
 {
  "a": 12.5,
  "b": 13.9,
  "m": "Zengin öyle mi? Zengin [öyle değil.]"
 },
 {
  "a": 13.92,
  "b": 17.22,
  "m": "Zengin [son model arabasında] rahat bir yolculuk yapıyor."
 },
 {
  "a": 17.28,
  "b": 19.92,
  "m": "Hele bir de [çakarı varsa] emniyet şeridinden gidiyor."
 },
 {
  "a": 19.96,
  "b": 21.34,
  "m": "[Trafikte] bile beklemiyor."
 },
 {
  "a": 21.46,
  "b": 24.62,
  "m": "Mesela [hastanede] de yan yana gelmiyor zenginle fakir."
 },
 {
  "a": 24.66,
  "b": 27.78,
  "m": "Fakir [aylarca bekliyor] bir randevu bulabilmek için."
 },
 {
  "a": 27.8,
  "b": 28.62,
  "m": "Zengin [öyle değil.]"
 },
 {
  "a": 28.66,
  "b": 31.84,
  "m": "Zengin [VIP'nin de VIP'si] bir hizmet alabiliyor."
 },
 {
  "a": 31.88,
  "b": 33.8,
  "m": "En pahalı [özel hastanelerde]"
 },
 {
  "a": 33.82,
  "b": 36.54,
  "m": "randevusu [bir dakika gecikse] feveran ediyor."
 },
 {
  "a": 36.62,
  "b": 39.4,
  "m": "Zengin [lüks restoranlarda] yemek yiyebiliyor."
 },
 {
  "a": 39.46,
  "b": 40.2,
  "m": "Fakir [öyle değil.]"
 },
 {
  "a": 40.24,
  "b": 41.86,
  "m": "Fakir [ucuz yemek] kuyruğunda."
 },
 {
  "a": 41.9,
  "b": 44.58,
  "m": "Fakir [bedava dağıtılan] çorbanın kuyruğunda."
 },
 {
  "a": 44.64,
  "b": 47.46,
  "m": "Yaşarken zaten [yan yana gelemiyor] zenginle."
 },
 {
  "a": 47.52,
  "b": 51.44,
  "m": "Fakir [mezarda bile] fakir ve zengin yan yana gelemeyecek."
 }
];
