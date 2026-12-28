// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["İşini", 0.0, 0.38], ["değil,", 0.38, 0.68], ["eşini", 0.78, 1.1], ["bulan", 1.1, 1.44], ["kurtulmuştur.", 1.44, 2.14], ["Eş", 2.2, 2.36], ["önemli,", 2.36, 2.64], ["erkek", 2.94, 3.24], ["için", 3.24, 3.44], ["de", 3.44, 3.58], ["önemli,", 3.58, 3.82], ["kadın", 4.0, 4.18], ["için", 4.18, 4.42], ["de", 4.42, 4.58], ["önemli.", 4.58, 4.82], ["İnsan", 5.1, 5.54], ["eşini", 5.54, 5.78], ["bulmuşsa,", 5.78, 6.4], ["dünyası", 6.42, 7.14], ["da", 7.14, 7.24], ["güzel", 7.24, 7.48], ["olur,", 7.48, 7.76], ["ahireti", 7.9, 8.54], ["de", 8.54, 8.72], ["biiznillah", 8.72, 9.42], ["güzel", 9.42, 9.74], ["olur.", 9.74, 10.0], ["Onun", 10.2, 10.46], ["için", 10.46, 10.58], ["gençlere", 10.58, 10.98], ["şöyle", 10.98, 11.16], ["tavsiye", 11.16, 11.58], ["ederim.", 11.58, 11.78], ["Hani", 12.22, 12.74], ["şöyle", 12.74, 13.06], ["biriyle", 13.06, 13.5], ["mi", 13.5, 13.62], ["evleneyim,", 13.62, 14.08], ["böyle", 14.1, 14.2], ["biriyle", 14.2, 14.56], ["mi", 14.56, 14.68], ["evleneyim,", 14.68, 15.08], ["mevzu", 15.1, 15.34], ["bu", 15.34, 15.46], ["değil.", 15.46, 15.72], ["Elinizi", 15.88, 16.28], ["açın,", 16.28, 16.7], ["Cenab-ı", 16.72, 17.1], ["Mevla'ya", 17.1, 17.42], ["niyaz", 17.42, 17.8], ["edin.", 17.8, 18.06], ["Çünkü", 18.1, 18.36], ["kalpleri", 18.36, 18.9], ["çeviren", 18.9, 19.3], ["O'dur.", 19.3, 19.74], ["Kader", 19.96, 20.48], ["O'nun", 20.48, 21.22], ["emrindedir.", 21.22, 21.94], ["Deyin", 22.32, 22.84], ["ki,", 22.84, 22.98], ["“Ya", 23.0, 23.08], ["Rabbi,", 23.08, 23.38], ["vasıtasıyla", 25.26, 25.78], ["Senin", 25.78, 26.12], ["rızanı", 26.12, 26.64], ["kazanabileceğim", 26.64, 27.56], ["bir", 27.58, 27.68], ["eş", 27.68, 28.0], ["lütfet", 28.0, 28.56], ["bana.", 28.56, 28.76], ["Hem", 28.84, 30.2], ["dünyada", 30.2, 30.68], ["huzur", 30.68, 31.04], ["hem", 31.08, 31.6], ["ahirette", 31.6, 32.2], ["ebedi", 32.2, 32.84], ["saadet.”", 32.84, 33.28]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.16,
  "m": "İşini değil, [eşini bulan] kurtulmuştur."
 },
 {
  "a": 2.2,
  "b": 4.96,
  "m": "Eş önemli, [erkek için de] önemli, [kadın için de] önemli."
 },
 {
  "a": 5.08,
  "b": 7.84,
  "m": "İnsan eşini bulmuşsa, [dünyası da] güzel olur,"
 },
 {
  "a": 7.88,
  "b": 10.14,
  "m": "[ahireti de] biiznillah güzel olur."
 },
 {
  "a": 10.18,
  "b": 12.1,
  "m": "Onun için [gençlere] şöyle tavsiye ederim."
 },
 {
  "a": 12.2,
  "b": 14.08,
  "m": "Hani [şöyle biriyle] mi evleneyim,"
 },
 {
  "a": 14.09,
  "b": 15.08,
  "m": "[böyle biriyle] mi evleneyim,"
 },
 {
  "a": 15.09,
  "b": 15.84,
  "m": "[mevzu bu değil.]"
 },
 {
  "a": 15.86,
  "b": 18.06,
  "m": "[Elinizi açın,] Cenab-ı Mevla'ya niyaz edin."
 },
 {
  "a": 18.09,
  "b": 19.86,
  "m": "Çünkü [kalpleri çeviren] O'dur."
 },
 {
  "a": 19.94,
  "b": 22.1,
  "m": "[Kader] O'nun emrindedir."
 },
 {
  "a": 22.3,
  "b": 24.6,
  "m": "Deyin ki, [“Ya Rabbi,]"
 },
 {
  "a": 25.2,
  "b": 27.54,
  "m": "vasıtasıyla [Senin rızanı] kazanabileceğim"
 },
 {
  "a": 27.58,
  "b": 28.8,
  "m": "[bir eş] lütfet bana."
 },
 {
  "a": 28.84,
  "b": 31.06,
  "m": "Hem [dünyada huzur]"
 },
 {
  "a": 31.08,
  "b": 33.6,
  "m": "hem [ahirette ebedi saadet.”]"
 }
];
