// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 2.32,
  "m": "Emin usta birliğinde [rahatsızlanıyor.]"
 },
 {
  "a": 2.42,
  "b": 4.42,
  "m": "\"[Revire] bir çıkayım\" diyor. \"Bakılacağız.\""
 },
 {
  "a": 4.52,
  "b": 6.44,
  "m": "Askerler bekliyor. [Doktor yok.]"
 },
 {
  "a": 6.56,
  "b": 9.72,
  "m": "Orada üç dört kişi [salaş salaş] oturuyor."
 },
 {
  "a": 9.72,
  "b": 11.06,
  "m": "\"Ben bunları [asker] zannediyorum\" diyor."
 },
 {
  "a": 11.1,
  "b": 11.7,
  "m": "\"[Neye geldin?]\""
 },
 {
  "a": 11.78,
  "b": 14.56,
  "m": "\"Revire geldim, [rahatsızlığım var.] Doktor nerede?\""
 },
 {
  "a": 14.76,
  "b": 16.5,
  "m": "\"İçeri girdim, yok. [Askerler hep bekliyor.]\""
 },
 {
  "a": 16.7,
  "b": 19.9,
  "m": "O ara biri: \"[Hep böyle yapıyor,] milleti buraya dikiyor."
 },
 {
  "a": 19.9,
  "b": 21.44,
  "m": "Biz de [sabahtan beri] bekliyoruz.\""
 },
 {
  "a": 21.58,
  "b": 23.3,
  "m": "\"[Ne yapayım?]\" demiş."
 },
 {
  "a": 23.4,
  "b": 26.12,
  "m": "O ara biri [küfür etti,] öbürü küfür etti…"
 },
 {
  "a": 26.14,
  "b": 28.58,
  "m": "\"Ben de tabii [gaza geldim]\" diyor."
 },
 {
  "a": 28.6,
  "b": 31.14,
  "m": "\"Böyle adam mı olur? [Ne yaparsın] kardeş onu?\""
 },
 {
  "a": 31.28,
  "b": 35.2,
  "m": "\"Onu var ya, [çatıdan ters asarım,] bilmem ne yaparım!\""
 },
 {
  "a": 35.2,
  "b": 38.1,
  "m": "\"Bir [coştum,] gözlerim döndü\" diyor."
 },
 {
  "a": 38.36,
  "b": 40.74,
  "m": "\"Durduramıyorlar, [veriyorum veriştiriyorum!]\""
 },
 {
  "a": 40.82,
  "b": 43.0,
  "m": "O ara demiş ki: \"Bu ***nin [geleceği yok!]\""
 },
 {
  "a": 43.06,
  "b": 44.6,
  "m": "\"Ben [gideyim,] yarın bir daha gelirim.\""
 },
 {
  "a": 44.76,
  "b": 46.26,
  "m": "\"İyi tamam kardeş, [sen git.]\""
 },
 {
  "a": 46.44,
  "b": 48.26,
  "m": "\"Zaten *** biri\" demiş falan."
 },
 {
  "a": 48.24,
  "b": 49.52,
  "m": "[Söve söve] gittim diyor."
 },
 {
  "a": 49.6,
  "b": 52.18,
  "m": "[İki gün sonra] geldim. Askerler sırayla giriyor."
 },
 {
  "a": 52.18,
  "b": 55.24,
  "m": "Doktor o gün orada. [Kapıyı vurdum,] girdim."
 },
 {
  "a": 55.86,
  "b": 58.0,
  "m": "Bir baktım: [istediğim adam!]"
 },
 {
  "a": 59.3,
  "b": 61.0,
  "m": "\"[Oo kardeşim!]\""
 },
 {
  "a": 62.14,
  "b": 65.86,
  "m": "\"Nerede kaldın? [İki gündür] seni bekliyorum!\""
 },
 {
  "a": 66.1,
  "b": 68.0,
  "m": "\"Komutan…\" — \"[Bırak lan] komutanımı!\""
 },
 {
  "a": 68.52,
  "b": 70.48,
  "m": "\"[Geç şuraya!] Ne yapıyordun bana?"
 },
 {
  "a": 70.58,
  "b": 72.78,
  "m": "Yok [ağaca sarıl,] yok altına leğen koyarım…\""
 },
 {
  "a": 72.84,
  "b": 74.46,
  "m": "\"Bilmem ne yaparım… [Ne yapıyordun] lan bana?\""
 },
 {
  "a": 74.6,
  "b": 76.18,
  "m": "O ara [eldiven takıyor] diyor,"
 },
 {
  "a": 76.26,
  "b": 78.08,
  "m": "bir yandan [parmaklarını kremliyor.]"
 },
 {
  "a": 78.62,
  "b": 79.7,
  "m": "\"[İndir lan] pantolonunu!\""
 },
 {
  "a": 80.46,
  "b": 82.78,
  "m": "\"[Komutanım…]\" Komutan momutan gitti!"
 },
 {
  "a": 82.92,
  "b": 84.12,
  "m": "\"Abi, [ne olursun yapma!]\""
 },
 {
  "a": 85.26,
  "b": 86.86,
  "m": "Millete bunu [nasıl anlatır] lan?"
 },
 {
  "a": 87.5,
  "b": 88.96,
  "m": "\"Abi bu [bağırıyor]\" diyor."
 },
 {
  "a": 89.26,
  "b": 90.52,
  "m": "\"[İndir lan] diyorum sana!\""
 },
 {
  "a": 90.84,
  "b": 91.98,
  "m": "\"Abi, [ne olursun…]\""
 },
 {
  "a": 92.26,
  "b": 94.0,
  "m": "\"Bırak lan abiyi! [Geç esas duruşa!]\""
 },
 {
  "a": 94.2,
  "b": 95.1,
  "m": "[Esas duruşa] geçtim."
 },
 {
  "a": 95.12,
  "b": 96.26,
  "m": "\"[Çabuk çöz palaskayı!]\""
 },
 {
  "a": 96.52,
  "b": 97.96,
  "m": "Açtım şöyle [palaskayı.]"
 },
 {
  "a": 98.66,
  "b": 101.9,
  "m": "Kendi kendime: \"Yapsın, [ne olacak, ikimiziz.]\""
 },
 {
  "a": 103.16,
  "b": 104.4,
  "m": "[Kimseye anlatmayın!]"
 },
 {
  "a": 105.52,
  "b": 108.12,
  "m": "\"Pantolonu indirdim, [kabullendim artık.\"]"
 },
 {
  "a": 108.48,
  "b": 110.1,
  "m": "\"[Tamam lan, kaldır!]\""
 },
 {
  "a": 110.38,
  "b": 111.84,
  "m": "Eldivenleri [çıkarınca…]"
 },
 {
  "a": 112.3,
  "b": 113.8,
  "m": "[Ohohoho!] ettim diyor."
 },
 {
  "a": 114.24,
  "b": 117.24,
  "m": "\"Bir daha [tanımadığın adamlara] küfür edecek misin?\""
 },
 {
  "a": 117.5,
  "b": 119.22,
  "m": "\"[Namussuzum] edersem, komutanım!\""
 },
 {
  "a": 119.72,
  "b": 121.76,
  "m": "Komutana demiş ki: \"[Komutanım,]"
 },
 {
  "a": 121.86,
  "b": 124.38,
  "m": "burası [küçük yer,] çabuk laf dağılır."
 },
 {
  "a": 124.6,
  "b": 126.7,
  "m": "Ne olursun, [yaşadıklarımız aramızda kalsın.\"]"
 }
];
