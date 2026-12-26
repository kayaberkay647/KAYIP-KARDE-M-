// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.1,
  "m": "[Kedilerin zikrinin] ne olduğunu biliyor musun?"
 },
 {
  "a": 2.16,
  "b": 5.14,
  "m": "Hem de [insan lisanına] çok yakın bir dille."
 },
 {
  "a": 5.18,
  "b": 7.12,
  "m": "Kediler, eğer [iman kulağıyla]"
 },
 {
  "a": 7.14,
  "b": 8.44,
  "m": "şöyle bir [kulak kabartırsan],"
 },
 {
  "a": 8.46,
  "b": 10.72,
  "m": "kedilerin zikrini [sen de] işitebilirsin."
 },
 {
  "a": 10.76,
  "b": 13.78,
  "m": "Kediler [insan diline], lisanına çok yakın bir şekilde"
 },
 {
  "a": 13.8,
  "b": 15.46,
  "m": "[“Yâ Rahîm, Yâ Rahîm”] diye"
 },
 {
  "a": 15.48,
  "b": 17.7,
  "m": "o mırmırları, hırhırları arasında"
 },
 {
  "a": 17.72,
  "b": 19.0,
  "m": "bu [zikri] çekerler."
 },
 {
  "a": 19.12,
  "b": 20.8,
  "m": "O yüzden kedinin bulunduğu yere"
 },
 {
  "a": 20.82,
  "b": 22.08,
  "m": "Allah’ın [merhameti],"
 },
 {
  "a": 22.1,
  "b": 23.86,
  "m": "Allah’ın [bereketi] tecelli eder."
 },
 {
  "a": 23.98,
  "b": 25.7,
  "m": "Evinizde kedinin bulunması"
 },
 {
  "a": 25.72,
  "b": 27.0,
  "m": "hem [manevi] hastalıklara"
 },
 {
  "a": 27.02,
  "b": 28.5,
  "m": "hem de [maddi] hastalıklara"
 },
 {
  "a": 28.52,
  "b": 30.46,
  "m": "[şifa] mahiyetindedir, biliyor muydunuz?"
 },
 {
  "a": 30.5,
  "b": 31.8,
  "m": "Kediler bulundukları yerlere"
 },
 {
  "a": 31.82,
  "b": 33.26,
  "m": "[pozitif enerji] yayarlar."
 },
 {
  "a": 33.3,
  "b": 35.36,
  "m": "Kedi gerçekten insanın hem [stresini] alıyor"
 },
 {
  "a": 35.38,
  "b": 36.68,
  "m": "hem de [berekete] vesile."
 },
 {
  "a": 36.74,
  "b": 39.24,
  "m": "Çünkü Cenab-ı Hak, kedinin rızkını senin [rızkının]"
 },
 {
  "a": 39.26,
  "b": 40.52,
  "m": "içine koyarak gönderiyor."
 },
 {
  "a": 40.56,
  "b": 42.34,
  "m": "Yani asla kedi besleyen birisi"
 },
 {
  "a": 42.36,
  "b": 43.4,
  "m": "[şöyle düşünmemeli]:"
 },
 {
  "a": 43.46,
  "b": 45.08,
  "m": "“Onun mamasına, onun malzemesine"
 },
 {
  "a": 45.1,
  "b": 47.16,
  "m": "harcayacağım para beni [zarara uğratır].”"
 },
 {
  "a": 47.2,
  "b": 48.62,
  "m": "[Hayır]. Cenab-ı Hak onun rızkını"
 },
 {
  "a": 48.64,
  "b": 50.66,
  "m": "senin rızkına koyduğu [bereketle]"
 },
 {
  "a": 50.68,
  "b": 51.56,
  "m": "göndermiş oluyor."
 },
 {
  "a": 51.64,
  "b": 53.3,
  "m": "Peygamber Efendimiz (a.s.m.) da"
 },
 {
  "a": 53.34,
  "b": 54.6,
  "m": "kedileri [çok severdi]."
 },
 {
  "a": 54.64,
  "b": 56.78,
  "m": "Hatta onun en yakın sahabelerinden birisine"
 },
 {
  "a": 56.8,
  "b": 59.26,
  "m": "[“kedicik babası”] lakabını takan da O’ydu."
 },
 {
  "a": 59.3,
  "b": 60.84,
  "m": "Çünkü o sürekli cübbesinin içinde"
 },
 {
  "a": 60.86,
  "b": 62.4,
  "m": "[yavru kediler] beslerdi."
 },
 {
  "a": 62.44,
  "b": 65.1,
  "m": "Peygamberimiz’in (a.s.m.) evine girip çıkan"
 },
 {
  "a": 65.12,
  "b": 67.4,
  "m": "[Müezzâ] isminde bir kedi vardı."
 },
 {
  "a": 67.46,
  "b": 69.1,
  "m": "Peygamberimiz onun [su içtiği] yerden"
 },
 {
  "a": 69.12,
  "b": 70.12,
  "m": "abdest aldığı zaman,"
 },
 {
  "a": 70.14,
  "b": 72.28,
  "m": "sahabeler [temiz] olup olmadığını sorduğunda"
 },
 {
  "a": 72.3,
  "b": 74.34,
  "m": "Peygamberimiz, kedinin [temiz olduğunu]"
 },
 {
  "a": 74.36,
  "b": 75.6,
  "m": "bize haber verdi."
 },
 {
  "a": 75.68,
  "b": 77.1,
  "m": "[1400 yıl] önceden verilen"
 },
 {
  "a": 77.12,
  "b": 78.32,
  "m": "bu habere [bugün] bakıyoruz."
 },
 {
  "a": 78.36,
  "b": 80.02,
  "m": "Gerçekten de kedilerin ağzında"
 },
 {
  "a": 80.04,
  "b": 82.9,
  "m": "[antibakteriyel] bir enzim olduğunu öğreniyoruz."
 },
 {
  "a": 83.06,
  "b": 85.9,
  "m": "İşte peygamber dünyasındaki [hayvan sevgisinin]"
 },
 {
  "a": 85.94,
  "b": 88.0,
  "m": "bir de [hak peygamber] oluşuna"
 },
 {
  "a": 88.02,
  "b": 89.3,
  "m": "baktığı [mucizevi] yönü."
 }
];
