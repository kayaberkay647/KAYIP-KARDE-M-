// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.2,
  "m": "Bizim mahallede oturan, durumu iyi bi' abi var."
 },
 {
  "a": 2.3,
  "b": 3.55,
  "m": "Kendini bize karşı korumak için…"
 },
 {
  "a": 3.6,
  "b": 5.6,
  "m": "\"İşler nasıl?\" diyoruz. \"İş çok, para yok.\" diyor."
 },
 {
  "a": 5.72,
  "b": 7.9,
  "m": "\"Nasıl yani?\" diyoruz. \"Yaprak kımıldamıyor.\" diyor."
 },
 {
  "a": 7.96,
  "b": 10.4,
  "m": "Ne demekse, böyle yaratıcı şeyler bulmuş. Yani değişik."
 },
 {
  "a": 10.68,
  "b": 12.85,
  "m": "Bizim mahalleye yakın AVM'de karşılaştık."
 },
 {
  "a": 12.9,
  "b": 15.25,
  "m": "AVM dedimse de öyle üst segment AVM'ler değil."
 },
 {
  "a": 15.32,
  "b": 17.55,
  "m": "Kanyon, İstinye Park gibi yerler değil."
 },
 {
  "a": 17.64,
  "b": 19.05,
  "m": "Kenar mahalle AVM'si."
 },
 {
  "a": 19.12,
  "b": 20.8,
  "m": "Bunları size nasıl anlatabilirim?"
 },
 {
  "a": 20.88,
  "b": 23.9,
  "m": "Böyle El Si Vaykiki'nin pik yaptığı AVM'ler."
 },
 {
  "a": 24.78,
  "b": 26.4,
  "m": "Defakto'nun outlet'i var ya."
 },
 {
  "a": 27.02,
  "b": 29.0,
  "m": "Ve kadınlar sırada: \"Bayan, sen sırada mısın?\""
 },
 {
  "a": 29.04,
  "b": 30.6,
  "m": "\"Evet bayan, ben sırada bekliyorum.\" dedi."
 },
 {
  "a": 31.0,
  "b": 34.2,
  "m": "Yani kadınların birbirine \"bayan\" diye hitap ettiği AVM'ler."
 },
 {
  "a": 35.12,
  "b": 37.4,
  "m": "Ve bunun da hiç sorunu olmadığı yerler."
 },
 {
  "a": 38.92,
  "b": 41.3,
  "m": "\"Abi\" dedi, \"işin bittiyse seni eve bırakayım.\""
 },
 {
  "a": 41.68,
  "b": 43.3,
  "m": "\"Arabayla mı geldin?\" \"Evet\" dedi."
 },
 {
  "a": 43.66,
  "b": 45.6,
  "m": "AVM'nin otoparkına bi' indik."
 },
 {
  "a": 46.16,
  "b": 47.45,
  "m": "Deli gibi bi' cipin yanında durdu."
 },
 {
  "a": 47.52,
  "b": 49.4,
  "m": "Benden büyük cip. Markasını bile söyleyemiyorum."
 },
 {
  "a": 49.5,
  "b": 51.0,
  "m": "Reyn Rover mı? Roleks mi?"
 },
 {
  "a": 51.56,
  "b": 53.9,
  "m": "O saat markası mıydı? Rover mıydı?"
 },
 {
  "a": 54.8,
  "b": 56.6,
  "m": "\"Abi\" dedim, \"bu araba senin mi?\""
 },
 {
  "a": 56.82,
  "b": 58.6,
  "m": "\"Mülk Allah'ındır.\" dedi."
 },
 {
  "a": 59.2,
  "b": 60.7,
  "m": "Doğru, inanan insanlarız."
 },
 {
  "a": 60.88,
  "b": 62.6,
  "m": "\"Ruhsatı kimin abi?\" dedim."
 },
 {
  "a": 63.3,
  "b": 65.7,
  "m": "\"Yeryüzünün ve gökyüzünün bütün ruhsatı O'na aittir.\""
 },
 {
  "a": 65.8,
  "b": 67.1,
  "m": "E tamam, o da doğru."
 },
 {
  "a": 67.16,
  "b": 68.6,
  "m": "\"Ama bi' şey merak ediyorum abi.\" dedim."
 },
 {
  "a": 68.66,
  "b": 71.6,
  "m": "\"Bu aracın motorlu taşıtlar vergisini kim ödüyor?\" dedim."
 },
 {
  "a": 73.78,
  "b": 75.9,
  "m": "\"Haa, onu ben ödüyorum.\" dedi."
 },
 {
  "a": 76.78,
  "b": 78.4,
  "m": "\"Eee\" dedim, \"abi.\""
 },
 {
  "a": 78.5,
  "b": 80.7,
  "m": "\"Mülk Allah'ın, vergi kulun.\""
 },
 {
  "a": 81.0,
  "b": 83.6,
  "m": "\"Allah güle güle kullanmak nasip etsin.\""
 }
];
