// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Altmış", 0.0, 0.44], ["şeytanın", 0.44, 1.18], ["yoldan", 1.18, 1.72], ["çıkaramayacağı", 1.72, 2.68], ["bir", 2.68, 2.82], ["insanı", 2.82, 3.24], ["bir", 3.24, 3.36], ["kötü", 3.36, 3.56], ["arkadaş", 3.56, 3.82], ["çıkarır.", 3.82, 4.42], ["Altmış", 5.62, 6.23], ["şeytan", 6.23, 6.84], ["uğraşır,", 6.84, 7.18], ["ayağını", 7.32, 8.1], ["kaydıramaz,", 8.1, 8.7], ["kötü", 8.72, 9.22], ["arkadaş", 9.22, 9.58], ["kaydırır.", 9.58, 10.2], ["Ve", 10.53, 10.92], ["hadis-i", 10.92, 11.3], ["şerif,", 11.3, 11.7], ["Efendimiz", 11.72, 12.22], ["aleyhissalâtü", 12.22, 12.82], ["vesselâm", 12.82, 13.18], ["buyuruyorlar:", 13.18, 13.82], ["“Kişi", 14.21, 14.6], ["dostunun", 14.6, 15.34], ["dinindendir.”", 15.34, 16.36], ["Bu", 16.55, 16.94], ["da", 16.94, 17.04], ["hadis.", 17.04, 17.36], ["Arkadaşına", 18.04, 18.82], ["çok", 18.82, 18.94], ["dikkat", 18.94, 19.28], ["etmek", 19.28, 19.46], ["lazım.", 19.46, 19.78], ["“Kişi", 19.96, 20.64], ["dostunun", 20.64, 21.3], ["dinindendir.”", 21.3, 22.16], ["Hem", 22.2, 22.72], ["hayra", 22.72, 23.1], ["hem", 23.1, 23.5], ["şerre", 23.5, 23.98], ["son", 23.98, 24.26], ["derece", 24.26, 24.86], ["müsait", 24.86, 25.22], ["bir", 25.22, 25.4], ["kaide.", 25.4, 25.72], ["Arkadaşına", 26.42, 27.2], ["bak,", 27.2, 27.42], ["ötekini", 27.58, 28.34], ["değerlendir.", 28.34, 28.9], ["“Bana", 28.9, 29.02], ["arkadaşını", 29.02, 29.56], ["söyle,", 29.56, 29.74], ["kim", 29.74, 29.94], ["olduğunu", 29.94, 30.16], ["diyeyim”", 30.16, 30.5], ["diyor", 30.5, 30.66], ["ya,", 30.66, 30.86], ["bunun", 30.86, 31.46], ["gibi", 31.46, 31.78], ["birçok", 31.78, 32.8], ["vecize,", 32.8, 33.26], ["atasözü", 33.26, 33.88], ["işte.", 33.88, 34.08], ["“Kır", 34.1, 34.31], ["atın", 34.31, 34.62], ["yanında", 34.62, 35.08], ["duran...”", 35.08, 35.44], ["mı", 35.44, 35.54], ["dersiniz,", 35.54, 36.06], ["“üzüm", 36.06, 36.8], ["üzüme", 36.8, 37.02], ["baka", 37.02, 37.42], ["baka...”", 37.42, 37.7], ["mı", 37.7, 37.76], ["dersiniz,", 37.76, 38.12], ["her", 38.12, 38.28], ["neyse.", 38.28, 38.56]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.2,
  "m": "Altmış şeytanın yoldan [çıkaramayacağı] bir insanı"
 },
 {
  "a": 3.24,
  "b": 4.45,
  "m": "bir [kötü arkadaş] çıkarır."
 },
 {
  "a": 5.55,
  "b": 8.6,
  "m": "Altmış şeytan uğraşır, ayağını [kaydıramaz,]"
 },
 {
  "a": 8.65,
  "b": 10.2,
  "m": "kötü arkadaş [kaydırır.]"
 },
 {
  "a": 10.5,
  "b": 14.0,
  "m": "Ve hadis-i şerif, Efendimiz [aleyhissalâtü vesselâm] buyuruyorlar:"
 },
 {
  "a": 14.15,
  "b": 16.2,
  "m": "“Kişi [dostunun] dinindendir.”"
 },
 {
  "a": 16.5,
  "b": 17.7,
  "m": "Bu da hadis."
 },
 {
  "a": 17.98,
  "b": 19.9,
  "m": "Arkadaşına çok [dikkat] etmek lazım."
 },
 {
  "a": 19.92,
  "b": 22.0,
  "m": "“Kişi [dostunun] dinindendir.”"
 },
 {
  "a": 22.15,
  "b": 26.0,
  "m": "Hem hayra hem şerre son derece [müsait] bir kaide."
 },
 {
  "a": 26.35,
  "b": 28.86,
  "m": "Arkadaşına bak, [ötekini] değerlendir."
 },
 {
  "a": 28.88,
  "b": 30.84,
  "m": "“Bana arkadaşını söyle, [kim olduğunu] diyeyim” diyor ya,"
 },
 {
  "a": 30.86,
  "b": 34.06,
  "m": "bunun gibi birçok vecize, [atasözü] işte."
 },
 {
  "a": 34.1,
  "b": 36.02,
  "m": "“[Kır atın] yanında duran...” mı dersiniz,"
 },
 {
  "a": 36.04,
  "b": 38.75,
  "m": "“[üzüm üzüme] baka baka...” mı dersiniz, her neyse."
 }
];
