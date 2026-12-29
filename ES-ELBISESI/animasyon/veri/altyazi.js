// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Abi,", 0.0, 0.48], ["Kur’an’da", 0.48, 1.04], ["öyle", 1.04, 1.32], ["bir", 1.32, 1.56], ["ayete", 1.56, 2.1], ["denk", 2.1, 2.28], ["geldim", 2.28, 2.7], ["ki,", 2.7, 2.88], ["bir", 2.88, 3.64], ["evlilikte", 3.64, 4.26], ["asıl", 4.26, 4.78], ["meselenin", 4.78, 5.48], ["ne", 5.48, 5.68], ["olduğunu", 5.68, 5.98], ["muhteşem", 5.98, 7.06], ["biçimde", 7.06, 7.42], ["anlatıyor.", 7.42, 7.82], ["Diyor", 7.86, 8.74], ["ki:", 8.74, 8.96], ["“Onlar", 8.96, 9.48], ["sizin", 9.48, 10.28], ["için", 10.28, 10.6], ["bir", 10.6, 10.76], ["elbisedir,", 10.76, 11.36], ["siz", 11.4, 12.22], ["de", 12.22, 12.4], ["onlar", 12.4, 12.84], ["için", 12.84, 13.18], ["bir", 13.18, 13.56], ["elbisesiniz.”", 13.56, 14.46], ["Düşünsene,", 14.5, 15.54], ["insan", 15.54, 16.2], ["elbisesini", 16.2, 17.04], ["tenine", 17.04, 17.96], ["en", 17.96, 18.24], ["yakın", 18.24, 18.68], ["yerde", 18.68, 18.82], ["taşır.", 18.82, 19.24], ["Ayıbını", 19.26, 20.14], ["örtsün", 20.14, 20.52], ["diye,", 20.52, 20.7], ["onu", 20.84, 21.34], ["korusun", 21.34, 21.9], ["diye.", 21.9, 22.08], ["Demek", 22.1, 22.84], ["ki", 22.84, 23.02], ["mesele", 23.02, 23.98], ["birbirini", 23.98, 24.92], ["kusursuz", 24.92, 25.54], ["bulmak", 25.54, 25.9], ["değil,", 25.9, 26.16], ["birbirinin", 26.34, 27.12], ["kusurlarını", 27.12, 27.8], ["tüm", 27.8, 28.26], ["dünyaya", 28.26, 28.68], ["karşı", 28.68, 29.08], ["örtebilmekmiş.", 29.08, 30.3], ["Öyle.", 31.58, 32.42]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.88,
  "m": "Abi, Kur’an’da öyle bir [ayete] denk geldim ki,"
 },
 {
  "a": 2.88,
  "b": 5.98,
  "m": "bir evlilikte asıl [meselenin] ne olduğunu"
 },
 {
  "a": 5.98,
  "b": 7.86,
  "m": "[muhteşem] biçimde anlatıyor."
 },
 {
  "a": 7.86,
  "b": 11.4,
  "m": "Diyor ki: “Onlar sizin için bir [elbisedir,]"
 },
 {
  "a": 11.4,
  "b": 14.5,
  "m": "siz de onlar için bir [elbisesiniz.”]"
 },
 {
  "a": 14.5,
  "b": 17.02,
  "m": "Düşünsene, insan [elbisesini]"
 },
 {
  "a": 17.02,
  "b": 19.26,
  "m": "tenine [en yakın] yerde taşır."
 },
 {
  "a": 19.26,
  "b": 22.1,
  "m": "[Ayıbını] örtsün diye, onu [korusun] diye."
 },
 {
  "a": 22.1,
  "b": 26.32,
  "m": "Demek ki mesele birbirini [kusursuz] bulmak değil,"
 },
 {
  "a": 26.32,
  "b": 30.32,
  "m": "birbirinin [kusurlarını] tüm dünyaya karşı örtebilmekmiş."
 },
 {
  "a": 31.55,
  "b": 32.6,
  "m": "[Öyle.]"
 }
];
