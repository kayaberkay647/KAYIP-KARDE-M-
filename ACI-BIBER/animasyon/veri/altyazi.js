// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.4,
  "m": "[Çorba geldi.] Hepiniz bilirsiniz."
 },
 {
  "a": 1.5,
  "b": 5.1,
  "m": "Adana'da [yeşillik bol gelir] yemeğin yanında."
 },
 {
  "a": 5.3,
  "b": 6.9,
  "m": "Hatta [yemeği bile] unuturlar bazen."
 },
 {
  "a": 7.85,
  "b": 9.95,
  "m": "Çorbanın yanına sadece [3 tane biber] koymuş adam."
 },
 {
  "a": 10.1,
  "b": 11.0,
  "m": "Ben de bunu [yadırgadım.]"
 },
 {
  "a": 11.15,
  "b": 12.95,
  "m": "\"Abi\" dedim, \"ben bu biberleri [severim.\"]"
 },
 {
  "a": 13.0,
  "b": 14.0,
  "m": "\"Bana biraz daha [getirir misin?\"]"
 },
 {
  "a": 14.2,
  "b": 16.1,
  "m": "Garson: \"Sen önce [bunları ye,] getiririm\" dedi."
 },
 {
  "a": 16.5,
  "b": 17.8,
  "m": "Dedim: \"Abi ben yerim, [sen getir.\"]"
 },
 {
  "a": 17.85,
  "b": 18.85,
  "m": "\"Hayır, önce [bunları ye\"] dedi."
 },
 {
  "a": 19.2,
  "b": 20.6,
  "m": "\"İyi\" dedim, \"iyiyim de [getir.\"]"
 },
 {
  "a": 21.25,
  "b": 23.9,
  "m": "Yani iki Adanalı [deli gibi yükseliyor] birbirine."
 },
 {
  "a": 26.8,
  "b": 27.6,
  "m": "[Başımda] duruyor."
 },
 {
  "a": 28.6,
  "b": 29.9,
  "m": "Hemen [ağzıma attım.]"
 },
 {
  "a": 29.95,
  "b": 32.7,
  "m": "Bu acı değil. Bu [başka bir aşama.]"
 },
 {
  "a": 32.9,
  "b": 34.4,
  "m": "Bu [level atlamış] yani."
 },
 {
  "a": 35.2,
  "b": 36.4,
  "m": "Gözümden [yaş fışkırdı.]"
 },
 {
  "a": 36.55,
  "b": 38.5,
  "m": "Adama da [artistlik] yaptık."
 },
 {
  "a": 39.95,
  "b": 40.95,
  "m": "[İkinciyi] attım."
 },
 {
  "a": 41.0,
  "b": 42.2,
  "m": "Burnum [kıpkırmızı] oldu."
 },
 {
  "a": 42.22,
  "b": 43.3,
  "m": "Kulaklarım [bir tarafa gitti.]"
 },
 {
  "a": 44.4,
  "b": 46.28,
  "m": "Yani ben artık [ben değilim] yani."
 },
 {
  "a": 46.3,
  "b": 48.3,
  "m": "Yüzümdeki bütün organlar [bağımsızlığını ilan etti.]"
 },
 {
  "a": 48.65,
  "b": 50.4,
  "m": "[Eski Yugoslavya'ya] döndüm yani."
 },
 {
  "a": 50.45,
  "b": 51.65,
  "m": "Ya da [Afganistan] diyebilirsiniz."
 },
 {
  "a": 51.7,
  "b": 52.9,
  "m": "[Kaçan kaçana] yani yüzümden."
 },
 {
  "a": 53.45,
  "b": 55.3,
  "m": "\"Abi\" dedim, \"ben [tıkandım, getirme.\"]"
 },
 {
  "a": 55.32,
  "b": 56.6,
  "m": "\"Yok, getireceğim. Ye. [Bunu da ye\"] dedi."
 },
 {
  "a": 59.2,
  "b": 60.45,
  "m": "Ben [öksürmeye] başladım."
 },
 {
  "a": 60.5,
  "b": 60.9,
  "m": "\"[Ye\"] dedi."
 },
 {
  "a": 60.92,
  "b": 62.25,
  "m": "Ondan sonra öbür garson: \"[Ne yapıyorsun?\"] dedi."
 },
 {
  "a": 62.3,
  "b": 63.7,
  "m": "\"Adam boğuluyor, [su versene!\"] dedi ya."
 },
 {
  "a": 64.65,
  "b": 65.75,
  "m": "Hemen [o garsonu itti.]"
 },
 {
  "a": 65.8,
  "b": 67.0,
  "m": "O da dedi ki:"
 },
 {
  "a": 67.0,
  "b": 69.9,
  "m": "\"Sanki biz [yeşillikten yokmuşuz] gibi bize trip atıyor!\""
 },
 {
  "a": 71.3,
  "b": 73.4,
  "m": "\"Ya kardeşim, bir şeyde [kavgaya çekmeyin] ya.\""
 },
 {
  "a": 73.65,
  "b": 75.7,
  "m": "\"Abi, ben de [Adanalı'yım\"] dedim de öyle kurtardım."
 },
 {
  "a": 75.72,
  "b": 78.4,
  "m": "Yoksa öbür garson gelmese, adam beni [acı biberle öldürüyordu.]"
 }
];
