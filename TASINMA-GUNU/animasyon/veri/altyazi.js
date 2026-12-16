// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.06,
  "b": 1.5,
  "m": "Sonra çocuklar arka arkaya doğunca"
 },
 {
  "a": 1.5,
  "b": 3.36,
  "m": "bir [gerginlik] oldu tabii evde."
 },
 {
  "a": 3.38,
  "b": 4.4,
  "m": "O dönemde bir de"
 },
 {
  "a": 4.4,
  "b": 6.02,
  "m": "[ev taşıma] durumumuz oldu."
 },
 {
  "a": 6.06,
  "b": 7.5,
  "m": "Adamlar evi taşımaya geldi."
 },
 {
  "a": 7.54,
  "b": 9.92,
  "m": "[Buzdolabının] etrafına bir tane ip sarıp"
 },
 {
  "a": 9.92,
  "b": 11.88,
  "m": "seninle konuşurken buzdolabını kaldırıp"
 },
 {
  "a": 11.88,
  "b": 13.6,
  "m": "böyle giden adamlar bunlar, anladın mı?"
 },
 {
  "a": 13.64,
  "b": 15.42,
  "m": "Ve benim [annem] ayrı,"
 },
 {
  "a": 15.42,
  "b": 16.3,
  "m": "[karım] ayrı,"
 },
 {
  "a": 16.3,
  "b": 18.12,
  "m": "bu adamlara [çığlık çığlığa] bağırıyor."
 },
 {
  "a": 18.18,
  "b": 19.72,
  "m": "Bunları salona çektim, kapattım kapıyı."
 },
 {
  "a": 19.78,
  "b": 20.86,
  "m": "“Ne yapıyorsunuz?” dedim ya."
 },
 {
  "a": 20.92,
  "b": 22.42,
  "m": "“Beni mi [öldürtmeye] çalışıyorsunuz?”"
 },
 {
  "a": 22.52,
  "b": 23.7,
  "m": "“Ne alakası var?”"
 },
 {
  "a": 23.78,
  "b": 25.1,
  "m": "“E,” dedim, “şimdi adama bağırıyorsun."
 },
 {
  "a": 25.16,
  "b": 27.14,
  "m": "Adam da sana ‘[Ne diyorsun?]’ diyecek."
 },
 {
  "a": 27.14,
  "b": 28.46,
  "m": "Ben de ‘[Sen ne diyorsun?]’ diyeceğim."
 },
 {
  "a": 28.48,
  "b": 29.26,
  "m": "Beni [öldürecek!]”"
 },
 {
  "a": 29.26,
  "b": 30.06,
  "m": "“Sen” diyor, “[karışma.]”"
 },
 {
  "a": 30.08,
  "b": 31.24,
  "m": "“Ya bak, karışma da…” dedim."
 },
 {
  "a": 31.28,
  "b": 32.88,
  "m": "Biraz önce bağırdığın adam"
 },
 {
  "a": 32.88,
  "b": 35.44,
  "m": "kolunun altına [kurutma makinesini] aldı."
 },
 {
  "a": 35.46,
  "b": 36.4,
  "m": "“Elim boş gitmeyeyim,"
 },
 {
  "a": 36.4,
  "b": 38.34,
  "m": "şu [kutuyu] versene, kolumun altına” dedi."
 },
 {
  "a": 38.36,
  "b": 40.02,
  "m": "Ben o kutuyu [yerden kaldıramadım] ya!"
 },
 {
  "a": 40.08,
  "b": 42.7,
  "m": "“Ya, böyle insanlara bağırıyorsunuz” dedim yani…"
 },
 {
  "a": 43.06,
  "b": 43.88,
  "m": "Dediler ki bana:"
 },
 {
  "a": 43.88,
  "b": 45.7,
  "m": "“Sen yukarıya çık, [kamyonun orada dur.]”"
 },
 {
  "a": 46.54,
  "b": 48.12,
  "m": "Ben de [kamyona] çıktım."
 },
 {
  "a": 48.14,
  "b": 49.46,
  "m": "Karımı, annemi o adamlarla bıraktım."
 },
 {
  "a": 49.48,
  "b": 51.6,
  "m": "Daha doğrusu, [adamları] karımla, annemle"
 },
 {
  "a": 51.6,
  "b": 53.36,
  "m": "[baş başa] bıraktım."
 },
 {
  "a": 53.36,
  "b": 55.58,
  "m": "Sonra bu herifler işlerini bitirdiler falan, toparlandılar."
 },
 {
  "a": 55.6,
  "b": 56.42,
  "m": "“Kusura bakmayın,” dedim,"
 },
 {
  "a": 56.42,
  "b": 57.6,
  "m": "“[iki çocuk] üst üste oldu."
 },
 {
  "a": 57.64,
  "b": 58.78,
  "m": "Onun için hepimiz gerginiz.”"
 },
 {
  "a": 58.78,
  "b": 61.6,
  "m": "Dedi ki: “Abi, biz sana [üzülüyoruz.]”"
 },
 {
  "a": 63.9,
  "b": 64.96,
  "m": "“Niye abi?” dedim."
 },
 {
  "a": 65.08,
  "b": 67.3,
  "m": "“Biz gidiyoruz, [sen kalıyorsun.]”"
 }
];
