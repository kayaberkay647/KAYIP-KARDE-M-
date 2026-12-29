// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Bakın,", 0.0, 0.16], ["Peygamberimiz", 0.16, 0.72], ["Aleyhissalâtü", 0.72, 1.2], ["Vesselâm’a", 1.2, 1.78], ["büyü", 1.78, 2.14], ["yapılıyor.", 2.14, 2.6], ["Yani", 2.68, 2.88], ["ne", 2.88, 3.02], ["yapıyor", 3.02, 3.24], ["adam?", 3.24, 3.42], ["Lebid", 3.6, 3.94], ["diye", 3.94, 4.14], ["bir", 4.14, 4.32], ["Yahudi", 4.32, 4.68], ["var.", 4.68, 4.9], ["Tarağı", 5.1, 5.5], ["alıyor,", 5.5, 5.9], ["ona", 5.94, 6.12], ["saçları", 6.12, 6.68], ["doluyor.", 6.68, 7.12], ["İşte", 7.14, 7.3], ["o", 7.3, 7.44], ["büyünün", 7.44, 7.78], ["nasıl", 7.78, 7.96], ["yapıldığını", 7.96, 8.4], ["teferruatına", 8.4, 9.04], ["girmeyelim.", 9.04, 9.5], ["Sonra", 9.58, 9.8], ["ona", 9.8, 9.96], ["büyü", 9.96, 10.3], ["yapıyor", 10.3, 10.5], ["ve", 10.5, 10.7], ["bir", 10.7, 10.8], ["kuyunun", 10.8, 11.18], ["dibine", 11.18, 11.54], ["atıyor.", 11.54, 11.84], ["Ve", 12.0, 12.14], ["Efendimiz", 12.14, 12.44], ["Aleyhissalâtü", 12.44, 13.02], ["Vesselâm", 13.02, 13.42], ["çok", 13.44, 13.62], ["ciddi,", 13.62, 14.16], ["ağır", 14.18, 14.68], ["bir", 14.68, 14.78], ["rahatsızlık", 14.78, 15.32], ["yaşamaya", 15.32, 15.72], ["başlıyor.", 15.72, 16.1], ["Halsizleşiyor.", 16.56, 17.0], ["Efendimiz", 17.02, 17.3], ["Aleyhissalâtü", 17.3, 17.88], ["Vesselâm’ın", 17.88, 18.3], ["üzerinde", 18.3, 18.64], ["acayip", 18.64, 19.02], ["bir", 19.02, 19.12], ["ağırlık", 19.12, 19.58], ["var.", 19.58, 19.74], ["Daha", 19.84, 20.0], ["sonra", 20.0, 20.2], ["Cenâb-ı", 20.2, 20.66], ["Hak", 20.66, 20.74], ["bir", 20.74, 20.92], ["meleği", 20.92, 21.22], ["vasıtasıyla", 21.22, 21.72], ["ona", 21.72, 21.88], ["bildiriyor", 21.88, 22.36], ["ki", 22.36, 22.54], ["“Sana", 22.54, 22.88], ["büyü", 22.88, 23.18], ["yapıldı”", 23.18, 23.48], ["diyor.", 23.48, 23.7], ["Bir", 23.88, 24.02], ["gidiyorlar", 24.02, 24.42], ["kuyunun", 24.42, 24.72], ["dibine,", 24.72, 25.1], ["bir", 25.1, 25.2], ["bakıyorlar.", 25.2, 25.64], ["Hakikaten", 25.64, 26.1], ["kuyunun", 26.1, 26.58], ["dibinde", 26.58, 27.1], ["bir", 27.1, 27.54], ["tarak", 27.54, 28.18], ["ve", 28.18, 28.32], ["tarağa", 28.32, 28.66], ["dolanmış", 28.66, 29.1], ["böyle", 29.1, 29.26], ["saçlar", 29.26, 29.74], ["var.", 29.74, 29.88], ["Ve", 30.0, 30.14], ["bu", 30.14, 30.32], ["olay", 30.32, 30.6], ["üzerine", 30.6, 30.84], ["Cenâb-ı", 30.84, 31.74], ["Hak", 31.74, 31.88], ["Felak", 31.9, 32.8], ["ve", 32.8, 32.94], ["Nas", 32.94, 33.3], ["suresini", 33.3, 33.84], ["indiriyor.", 33.84, 34.18], ["Efendimiz", 34.32, 34.66], ["Aleyhissalâtü", 34.66, 35.26], ["Vesselâm", 35.26, 35.56], ["sıkıntısından", 35.56, 36.22], ["rahatlamaya", 36.22, 36.94], ["başlıyor.", 36.94, 37.4], ["Böyle", 37.48, 37.64], ["bir", 37.64, 37.8], ["hiffet,", 37.8, 38.22], ["bir", 38.22, 38.32], ["hafiflik", 38.32, 38.76], ["yakalamaya", 38.76, 39.24], ["başlıyor.", 39.24, 39.62], ["Daha", 39.78, 39.88], ["önce,", 39.88, 40.06], ["Felak", 40.06, 40.34], ["ve", 40.34, 40.42], ["Nas", 40.42, 40.56], ["suresinden", 40.56, 40.94], ["önce", 40.94, 41.12], ["Efendimiz", 41.12, 41.44], ["Aleyhissalâtü", 41.44, 41.98], ["Vesselâm’ın", 41.98, 42.46], ["korunmak", 42.48, 43.0], ["için", 43.0, 43.24], ["okumuş", 43.24, 43.68], ["olduğu", 43.68, 43.86], ["bazı", 43.86, 44.22], ["dualar", 44.22, 44.66], ["var.", 44.66, 44.82], ["Ama", 44.96, 45.14], ["Felak", 45.14, 45.62], ["ve", 45.62, 45.7], ["Nas", 45.7, 45.94], ["suresi", 45.94, 46.4], ["geldikten", 46.4, 46.86], ["sonra", 46.86, 47.16], ["Efendimiz", 47.17, 47.72], ["Aleyhissalâtü", 47.72, 48.28], ["Vesselâm", 48.28, 48.62], ["bir", 48.62, 48.88], ["beladan,", 48.88, 49.34], ["bir", 49.52, 49.7], ["musibetten", 49.7, 50.28], ["veya", 50.3, 50.68], ["bir", 50.68, 50.96], ["büyüden,", 50.96, 51.7], ["cinnî", 51.7, 52.3], ["bir", 52.3, 52.44], ["musallattan", 52.44, 53.04], ["muhafaza", 53.05, 53.6], ["olmak", 53.6, 53.76], ["istediğinde", 53.76, 54.58], ["Felak", 54.6, 55.18], ["ve", 55.18, 55.24], ["Nas", 55.24, 55.4], ["suresini", 55.4, 55.82], ["okuyor", 55.82, 56.06], ["Efendimiz", 56.06, 56.22], ["Aleyhissalâtü", 56.22, 56.84], ["Vesselâm.", 56.84, 57.26]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.62,
  "m": "Bakın, Peygamberimiz Aleyhissalâtü Vesselâm’a [büyü] yapılıyor."
 },
 {
  "a": 2.66,
  "b": 3.5,
  "m": "Yani ne yapıyor adam?"
 },
 {
  "a": 3.58,
  "b": 5.0,
  "m": "[Lebid] diye bir Yahudi var."
 },
 {
  "a": 5.08,
  "b": 7.13,
  "m": "[Tarağı] alıyor, ona saçları doluyor."
 },
 {
  "a": 7.135,
  "b": 9.52,
  "m": "İşte o büyünün nasıl yapıldığını teferruatına girmeyelim."
 },
 {
  "a": 9.56,
  "b": 11.9,
  "m": "Sonra ona büyü yapıyor ve bir [kuyunun dibine] atıyor."
 },
 {
  "a": 11.98,
  "b": 13.43,
  "m": "Ve Efendimiz Aleyhissalâtü Vesselâm"
 },
 {
  "a": 13.435,
  "b": 16.3,
  "m": "çok ciddi, [ağır bir rahatsızlık] yaşamaya başlıyor."
 },
 {
  "a": 16.5,
  "b": 17.01,
  "m": "[Halsizleşiyor.]"
 },
 {
  "a": 17.015,
  "b": 19.8,
  "m": "Efendimiz Aleyhissalâtü Vesselâm’ın üzerinde acayip bir [ağırlık] var."
 },
 {
  "a": 19.83,
  "b": 22.53,
  "m": "Daha sonra Cenâb-ı Hak bir [meleği] vasıtasıyla ona bildiriyor ki"
 },
 {
  "a": 22.535,
  "b": 23.8,
  "m": "“Sana büyü yapıldı” diyor."
 },
 {
  "a": 23.86,
  "b": 25.635,
  "m": "Bir gidiyorlar [kuyunun dibine,] bir bakıyorlar."
 },
 {
  "a": 25.64,
  "b": 28.17,
  "m": "Hakikaten kuyunun dibinde bir [tarak]"
 },
 {
  "a": 28.175,
  "b": 29.95,
  "m": "ve tarağa dolanmış böyle saçlar var."
 },
 {
  "a": 29.98,
  "b": 31.89,
  "m": "Ve bu olay üzerine Cenâb-ı Hak"
 },
 {
  "a": 31.9,
  "b": 34.25,
  "m": "[Felak ve Nas] suresini indiriyor."
 },
 {
  "a": 34.3,
  "b": 37.45,
  "m": "Efendimiz Aleyhissalâtü Vesselâm sıkıntısından [rahatlamaya] başlıyor."
 },
 {
  "a": 37.47,
  "b": 39.7,
  "m": "Böyle bir hiffet, bir [hafiflik] yakalamaya başlıyor."
 },
 {
  "a": 39.76,
  "b": 42.48,
  "m": "Daha önce, Felak ve Nas suresinden önce Efendimiz Aleyhissalâtü Vesselâm’ın"
 },
 {
  "a": 42.485,
  "b": 44.88,
  "m": "korunmak için okumuş olduğu bazı [dualar] var."
 },
 {
  "a": 44.94,
  "b": 47.17,
  "m": "Ama Felak ve Nas suresi geldikten sonra"
 },
 {
  "a": 47.175,
  "b": 50.29,
  "m": "Efendimiz Aleyhissalâtü Vesselâm bir [beladan,] bir musibetten"
 },
 {
  "a": 50.3,
  "b": 53.05,
  "m": "veya bir büyüden, cinnî bir musallattan"
 },
 {
  "a": 53.055,
  "b": 54.59,
  "m": "[muhafaza] olmak istediğinde"
 },
 {
  "a": 54.6,
  "b": 57.4,
  "m": "[Felak ve Nas] suresini okuyor Efendimiz Aleyhissalâtü Vesselâm."
 }
];
