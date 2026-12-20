// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.5,
  "m": "Ulan yatıyoz gece. [5'te uyandırdılar] bizi."
 },
 {
  "a": 2.6,
  "b": 4.05,
  "m": "9'da 10'da [ameliyatım] var."
 },
 {
  "a": 4.1,
  "b": 7.1,
  "m": "Bir tane [hasta bakıcı.] Kirli sakallı, garip bir tip."
 },
 {
  "a": 7.16,
  "b": 9.85,
  "m": "\"Hasta [bizle gelecek]\" dedi."
 },
 {
  "a": 9.9,
  "b": 11.5,
  "m": "[Annem] yanımda kalıyordu işte."
 },
 {
  "a": 11.54,
  "b": 13.1,
  "m": "\"Tamam\" dediler, \"[götürün.]\""
 },
 {
  "a": 13.16,
  "b": 15.95,
  "m": "Abi beni [karanlık bir odaya] soktu lavuk."
 },
 {
  "a": 15.98,
  "b": 18.3,
  "m": "[Cam raflar] var, bilmem neler var."
 },
 {
  "a": 18.36,
  "b": 19.95,
  "m": "Bana dedi ki \"[Soyun.]\""
 },
 {
  "a": 20.02,
  "b": 22.84,
  "m": "Sabahın 5'inde [ne olabilir] ***?"
 },
 {
  "a": 22.84,
  "b": 26.4,
  "m": "Bu karanlık suratlı adam beni [sabahın 5'inde] niye soyuyor?"
 },
 {
  "a": 26.44,
  "b": 29.45,
  "m": "Abi [lise 2'deyim] daha ya. Niye soyuyorsun beni?"
 },
 {
  "a": 29.5,
  "b": 30.95,
  "m": "\"Abi, [pardon?]\" dedim."
 },
 {
  "a": 31.02,
  "b": 33.35,
  "m": "\"Soyun\" dedi, \"[şuraya uzan.]\""
 },
 {
  "a": 33.38,
  "b": 36.5,
  "m": "\"[Hasbinallah]\" diyorum, \"hasbinallah\" diyorum."
 },
 {
  "a": 36.62,
  "b": 39.0,
  "m": "[Soyunmalı uzanmalı] bir şeyler var."
 },
 {
  "a": 39.08,
  "b": 41.9,
  "m": "\"Soyun\" dedi, \"[yüzükoyun uzan]\" dedi şuraya."
 },
 {
  "a": 41.92,
  "b": 44.0,
  "m": "Yüzükoyun bir de, \"[Uzan]\" diyor."
 },
 {
  "a": 44.0,
  "b": 47.1,
  "m": "Abi [uzandım.] \"Abi\" dedim, \"artık ne olacaksa olsun.\""
 },
 {
  "a": 47.16,
  "b": 50.4,
  "m": "O [camlı dolaptan] bir tane büyük bir-"
 },
 {
  "a": 50.48,
  "b": 53.95,
  "m": "Hani [devasa bebek biberonu] gibi bir şey çıkardı."
 },
 {
  "a": 54.0,
  "b": 58.05,
  "m": "Abi o biberonu bana \"[DAN!]\" diye bir saplarsın sen."
 },
 {
  "a": 58.1,
  "b": 59.45,
  "m": "O [sabunlu suymuş.]"
 },
 {
  "a": 59.5,
  "b": 61.65,
  "m": "\"Birazdan\" dedi, \"[tuvalete gireceksin.]\""
 },
 {
  "a": 61.7,
  "b": 63.55,
  "m": "Abi bana [lavman] yapmışlar."
 },
 {
  "a": 63.64,
  "b": 64.9,
  "m": "Ne varsa [s*çtım.]"
 },
 {
  "a": 64.96,
  "b": 66.6,
  "m": "Ama [nasıl] s*çıyorum biliyor musun?"
 },
 {
  "a": 66.64,
  "b": 70.25,
  "m": "Yani böyle [yüzümü parmaklarımla] yola yola s*çıyorum."
 },
 {
  "a": 70.28,
  "b": 71.6,
  "m": "Böyle bir [s*çma] olur mu?"
 },
 {
  "a": 71.66,
  "b": 73.0,
  "m": "Yani \"s*çmak\" [nedir] mesela?"
 },
 {
  "a": 73.08,
  "b": 75.1,
  "m": "[Oturursun] böyle s*çarsın, değil mi?"
 },
 {
  "a": 75.12,
  "b": 77.5,
  "m": "O değil. \"[ZAVAFLAK!]\" diye iniyor böyle."
 },
 {
  "a": 77.58,
  "b": 79.05,
  "m": "[İnanılmaz] s*çıyorsun."
 },
 {
  "a": 79.1,
  "b": 81.0,
  "m": "Yani [bambaşka] s*çıyorsun."
 },
 {
  "a": 81.08,
  "b": 83.0,
  "m": "O güne kadar [hiç] s*çmamışsın."
 }
];
