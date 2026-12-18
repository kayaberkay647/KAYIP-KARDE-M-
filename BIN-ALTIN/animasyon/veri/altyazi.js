// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 2.0,
  "m": "Bir genç [Kâbe'nin karşısında] oturmuş,"
 },
 {
  "a": 2.02,
  "b": 3.36,
  "m": "sürekli [aynı duayı] ediyormuş:"
 },
 {
  "a": 3.52,
  "b": 6.68,
  "m": "\"[Allah'ım,] beni haramdan koruduğun için [sana hamdolsun.]\""
 },
 {
  "a": 6.84,
  "b": 10.0,
  "m": "Hep aynı duayı tekrarladığını görenler [merak ediyor.]"
 },
 {
  "a": 10.22,
  "b": 12.64,
  "m": "\"Yahu kardeşim, [başka dua] bilmiyor musun sen?"
 },
 {
  "a": 12.68,
  "b": 14.86,
  "m": "Neden sürekli bunu söylüyorsun?\" diye soruyorlar."
 },
 {
  "a": 14.98,
  "b": 16.2,
  "m": "Genç [anlatmaya başlıyor:]"
 },
 {
  "a": 16.36,
  "b": 19.78,
  "m": "\"Bundan [yıllar önce] yine Kâbe'nin yakınlarındaydım."
 },
 {
  "a": 19.86,
  "b": 21.28,
  "m": "Yerde bir [torba buldum.]"
 },
 {
  "a": 21.3,
  "b": 24.5,
  "m": "Açıp baktığımda içinin [altınla dolu] olduğunu gördüm."
 },
 {
  "a": 24.5,
  "b": 26.3,
  "m": "Saydım, tam [bin altın] vardı."
 },
 {
  "a": 26.52,
  "b": 29.44,
  "m": "Nefsim dedi ki: \"[Al bu altınları,] hayatın kurtulsun.\""
 },
 {
  "a": 29.44,
  "b": 31.38,
  "m": "Fakat [vicdanım] buna razı olmadı."
 },
 {
  "a": 31.4,
  "b": 33.2,
  "m": "[Torbanın sahibini] aramaya başladım."
 },
 {
  "a": 33.4,
  "b": 34.88,
  "m": "Bir süre sonra bir adam gördüm."
 },
 {
  "a": 34.9,
  "b": 37.54,
  "m": "\"[Altın dolu torbamı] bulan var mı?\" diye sesleniyordu."
 },
 {
  "a": 37.66,
  "b": 38.66,
  "m": "Yanına gittim."
 },
 {
  "a": 38.78,
  "b": 40.8,
  "m": "Adam doğru şekilde [tarif edince,]"
 },
 {
  "a": 40.82,
  "b": 43.86,
  "m": "torbayı [hiç eksiltmeden] kendisine teslim ettim."
 },
 {
  "a": 44.0,
  "b": 47.3,
  "m": "Çok duygulandı, teşekkür etmek için bana [30 altın] verdi."
 },
 {
  "a": 47.5,
  "b": 49.0,
  "m": "Bir süre sonra çevremdekiler"
 },
 {
  "a": 49.02,
  "b": 52.9,
  "m": "babası vefat etmiş, [güzel ahlaklı] bir tüccar kızından bahsettiler."
 },
 {
  "a": 53.12,
  "b": 54.46,
  "m": "[Evlenmemizi] uygun gördüler."
 },
 {
  "a": 54.5,
  "b": 55.42,
  "m": "Ben de [kabul ettim.]"
 },
 {
  "a": 55.42,
  "b": 56.62,
  "m": "[Düğün hazırlıkları] yapıldı."
 },
 {
  "a": 56.72,
  "b": 58.58,
  "m": "Kızın çeyizi [katırlarla] getirildi."
 },
 {
  "a": 58.58,
  "b": 62.54,
  "m": "Eşyaların arasında gözüme [tanıdık] gelen bir torba ilişti."
 },
 {
  "a": 62.68,
  "b": 65.84,
  "m": "Torbayı elime aldım, sordum: \"[Bu torba nereden geldi?]\""
 },
 {
  "a": 65.94,
  "b": 66.96,
  "m": "Kız şöyle cevap verdi:"
 },
 {
  "a": 67.16,
  "b": 69.1,
  "m": "\"Babam yıllar önce Kâbe'nin yakınlarında"
 },
 {
  "a": 69.1,
  "b": 72.16,
  "m": "içinde [bin altın] bulunan bu torbayı kaybetmiş."
 },
 {
  "a": 72.32,
  "b": 74.3,
  "m": "[Dürüst bir genç] torbayı buluyor"
 },
 {
  "a": 74.36,
  "b": 77.62,
  "m": "ve içinden [tek bir altın] bile almadan babama teslim ediyor."
 },
 {
  "a": 77.8,
  "b": 79.7,
  "m": "Babam da ona [30 altın] veriyor."
 },
 {
  "a": 79.84,
  "b": 81.86,
  "m": "Kalan altınları [benim çeyizim] için saklıyor.\""
 },
 {
  "a": 82.04,
  "b": 84.66,
  "m": "Bunu duyunca [olduğum yerde] kala kaldım."
 },
 {
  "a": 84.66,
  "b": 88.5,
  "m": "Yıllar önce [haramdan sakınarak] sahibine verdiğim o altınlar"
 },
 {
  "a": 88.58,
  "b": 92.24,
  "m": "dönüp dolaşıp [helal bir şekilde] yeniden karşıma çıkmıştı.\""
 },
 {
  "a": 92.3,
  "b": 96.16,
  "m": "Şimdi kardeşlerim, bu hikâye bize [çok önemli bir hakikati] hatırlatıyor."
 },
 {
  "a": 96.36,
  "b": 100.66,
  "m": "[Nasip,] peşinden haram yollarla koşarak yakalayacağımız bir şey değildir."
 },
 {
  "a": 100.8,
  "b": 103.6,
  "m": "Allah'ın senin için yazdığı [rızık,] zamanı geldiğinde"
 },
 {
  "a": 103.66,
  "b": 107.16,
  "m": "öyle ya da böyle [yolunu bulup] sana ulaşır."
 },
 {
  "a": 107.24,
  "b": 109.9,
  "m": "O genç eğer ilk gün [nefsine yenilseydi,]"
 },
 {
  "a": 110.08,
  "b": 112.22,
  "m": "aynı altınları [haram olarak] yiyecekti."
 },
 {
  "a": 112.26,
  "b": 114.5,
  "m": "[Sabretti,] emanete sahip çıktı."
 },
 {
  "a": 114.66,
  "b": 119.6,
  "m": "Ve Allah ona aynı nimeti [hiç beklemediği kapılardan] helal olarak nasip etti."
 },
 {
  "a": 119.76,
  "b": 122.64,
  "m": "O yüzden rızkın gecikiyor diye [ümitsizliğe kapılma.]"
 },
 {
  "a": 122.68,
  "b": 127.56,
  "m": "Sen [helal dairesinde] kal, emanete ihanet etme, yapman gerekeni yap."
 },
 {
  "a": 127.64,
  "b": 129.08,
  "m": "Nedir o? [Rabbine güven.]"
 }
];
