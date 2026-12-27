// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.0,
  "m": "Şimdi bir gün adamın bir tanesi"
 },
 {
  "a": 1.02,
  "b": 2.16,
  "m": "tam [derenin] kenarında yürürken"
 },
 {
  "a": 2.18,
  "b": 3.1,
  "m": "bir [elma] buluyor."
 },
 {
  "a": 3.14,
  "b": 4.4,
  "m": "Bir [ısırık] atıyor; atar atmaz:"
 },
 {
  "a": 4.42,
  "b": 5.32,
  "m": "“Ya bu elma kimin?"
 },
 {
  "a": 5.34,
  "b": 6.1,
  "m": "Ben [haram] mı yedim?”"
 },
 {
  "a": 6.14,
  "b": 6.82,
  "m": "[Dereyi] takip ediyor."
 },
 {
  "a": 6.84,
  "b": 8.9,
  "m": "Bakıyor, orada pîr-i fânî, [yaşlı] bir adam."
 },
 {
  "a": 8.96,
  "b": 10.5,
  "m": "Adama yanaşıyor: “Akarsudan"
 },
 {
  "a": 10.54,
  "b": 11.94,
  "m": "elma geldi, ben de ısırdım [bilmeden]."
 },
 {
  "a": 11.98,
  "b": 13.3,
  "m": "Elma da senindir, hakkını [helal et].”"
 },
 {
  "a": 13.4,
  "b": 14.7,
  "m": "Demiş ki: “Ben bunu [kolay] helal etmem."
 },
 {
  "a": 14.74,
  "b": 16.4,
  "m": "Bilmem kaç ay [hizmetimde] çalışacaksın.”"
 },
 {
  "a": 16.44,
  "b": 18.1,
  "m": "Allah Allah! Adam “Yapma, etme” diyor"
 },
 {
  "a": 18.12,
  "b": 19.08,
  "m": "ama sonunda “[Tamam]” diyor."
 },
 {
  "a": 19.12,
  "b": 19.88,
  "m": "Mühlet [doluyor]."
 },
 {
  "a": 19.92,
  "b": 21.34,
  "m": "Gidiyor adamın yanına:"
 },
 {
  "a": 21.38,
  "b": 22.68,
  "m": "“Artık hakkını helal etsen de ben gitsem.”"
 },
 {
  "a": 22.72,
  "b": 23.96,
  "m": "Adam “[Olmaz]” diyor,"
 },
 {
  "a": 24.0,
  "b": 25.02,
  "m": "“sana bir [şartım] daha var.”"
 },
 {
  "a": 25.06,
  "b": 26.4,
  "m": "“E ne yapayım başka, söyle!”"
 },
 {
  "a": 26.48,
  "b": 27.4,
  "m": "“Benim bir [kızım] var:"
 },
 {
  "a": 27.5,
  "b": 28.96,
  "m": "[kördür], [sağırdır], [topaldır]."
 },
 {
  "a": 29.0,
  "b": 30.52,
  "m": "Onunla evlendiğin anda bu işi çözerim,"
 },
 {
  "a": 30.56,
  "b": 31.5,
  "m": "sana hakkımı [helal] ederim.”"
 },
 {
  "a": 31.56,
  "b": 32.16,
  "m": "“Yapma, etme!"
 },
 {
  "a": 32.2,
  "b": 33.92,
  "m": "Bak, bir elmanın [ısırığı] bu…”"
 },
 {
  "a": 33.96,
  "b": 34.76,
  "m": "“Olmaz.” “[Tamam]” diyor."
 },
 {
  "a": 34.82,
  "b": 36.9,
  "m": "Adam, kadını [görmeden] nikâhlanıyor."
 },
 {
  "a": 36.96,
  "b": 38.66,
  "m": "Daha sonra tam odaya girecek, eşi orada…"
 },
 {
  "a": 38.7,
  "b": 40.5,
  "m": "Girmesiyle [çıkması] bir oluyor."
 },
 {
  "a": 40.54,
  "b": 42.3,
  "m": "O yaşlı adam, kızın babası soruyor:"
 },
 {
  "a": 42.34,
  "b": 43.3,
  "m": "“Ne oldu, [niye] çıktın?”"
 },
 {
  "a": 43.36,
  "b": 45.16,
  "m": "“Vallahi içerideki, anlattığın kız [değil]."
 },
 {
  "a": 45.22,
  "b": 46.7,
  "m": "Bir elma için başıma neler açtın!"
 },
 {
  "a": 46.74,
  "b": 48.6,
  "m": "Bir de yanlış kızla evlenirsek [bırakmazsın]."
 },
 {
  "a": 48.66,
  "b": 49.94,
  "m": "Sen dedin ki: Kız [kördür],"
 },
 {
  "a": 49.98,
  "b": 51.2,
  "m": "kız [sağırdır], kız [topaldır]."
 },
 {
  "a": 51.24,
  "b": 52.74,
  "m": "Vallahi içerideki [ay parçası]!”"
 },
 {
  "a": 52.78,
  "b": 54.36,
  "m": "Diyor ki: “Ben dedim ki, kızım [kördür]:"
 },
 {
  "a": 54.4,
  "b": 55.28,
  "m": "harama [bakmamış]."
 },
 {
  "a": 55.32,
  "b": 56.28,
  "m": "Kızım [sağırdır]:"
 },
 {
  "a": 56.32,
  "b": 57.18,
  "m": "harama [sağırdır]."
 },
 {
  "a": 57.22,
  "b": 57.98,
  "m": "Kızım [topaldır]:"
 },
 {
  "a": 58.02,
  "b": 58.96,
  "m": "harama [yürümemiş].”"
 }
];
