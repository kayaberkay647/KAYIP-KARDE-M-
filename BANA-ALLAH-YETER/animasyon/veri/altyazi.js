// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.74,
  "m": "İbrahim [aleyhisselamı]"
 },
 {
  "a": 1.78,
  "b": 3.88,
  "m": "[ateşe] atma adına"
 },
 {
  "a": 3.92,
  "b": 6.1,
  "m": "[karar] verildikten sonra"
 },
 {
  "a": 6.14,
  "b": 7.9,
  "m": "haber [gönderdi]:"
 },
 {
  "a": 7.94,
  "b": 9.2,
  "m": "odun [toplanacak]."
 },
 {
  "a": 9.34,
  "b": 12.26,
  "m": "Ve bütün [herkes] odun topluyor."
 },
 {
  "a": 12.34,
  "b": 13.6,
  "m": "Bir [kuyu] kazılmış,"
 },
 {
  "a": 13.64,
  "b": 15.0,
  "m": "[odun] topluyor."
 },
 {
  "a": 15.1,
  "b": 17.8,
  "m": "Bir de bir [mancınık] yapıldı."
 },
 {
  "a": 18.3,
  "b": 20.2,
  "m": "“Ateşin [uzağında] duralım,"
 },
 {
  "a": 20.24,
  "b": 21.9,
  "m": "İbrahim’i [ateşe] atalım.”"
 },
 {
  "a": 22.12,
  "b": 25.1,
  "m": "Tabii odun [toplamaya] başladılar,"
 },
 {
  "a": 25.2,
  "b": 27.56,
  "m": "odunu [dört bir] tarafından"
 },
 {
  "a": 27.58,
  "b": 28.7,
  "m": "[yakmaya] başladılar."
 },
 {
  "a": 28.74,
  "b": 30.46,
  "m": "Öyle bir odun [yakmışlar] ki…"
 },
 {
  "a": 30.5,
  "b": 32.3,
  "m": "[Mancınığın] içine"
 },
 {
  "a": 32.34,
  "b": 34.5,
  "m": "İbrahim aleyhisselamı [koydular]."
 },
 {
  "a": 34.8,
  "b": 36.36,
  "m": "Tabii [haber] geldi,"
 },
 {
  "a": 36.4,
  "b": 38.2,
  "m": "ateşe [atılma] haberi."
 },
 {
  "a": 38.72,
  "b": 40.18,
  "m": "İbrahim aleyhisselamın"
 },
 {
  "a": 40.22,
  "b": 42.3,
  "m": "[mancınığı] hareket ettirdiler."
 },
 {
  "a": 42.54,
  "b": 44.28,
  "m": "İbrahim aleyhisselam"
 },
 {
  "a": 44.32,
  "b": 45.42,
  "m": "ateşe [atılınca]"
 },
 {
  "a": 45.46,
  "b": 47.66,
  "m": "[Cibrîl-i Emîn] geldi."
 },
 {
  "a": 47.7,
  "b": 49.6,
  "m": "Dedi: “Bir [isteğin] var mı,"
 },
 {
  "a": 49.62,
  "b": 51.8,
  "m": "Allah’ın [halîli], Allah’ın [dostu]?”"
 },
 {
  "a": 51.84,
  "b": 53.98,
  "m": "İbrahim aleyhisselam diyor ki:"
 },
 {
  "a": 54.0,
  "b": 56.5,
  "m": "“Ya Cibrîl, bana [Allah yeter]."
 },
 {
  "a": 57.3,
  "b": 59.9,
  "m": "[Hasbünallah] ve ni’mel vekîl.”"
 },
 {
  "a": 60.1,
  "b": 61.92,
  "m": "Ve tam ateşin [içine]"
 },
 {
  "a": 61.94,
  "b": 63.06,
  "m": "[düşeceği] zaman,"
 },
 {
  "a": 63.1,
  "b": 65.1,
  "m": "bir [âyet-i celîle]"
 },
 {
  "a": 65.14,
  "b": 66.76,
  "m": "Urfa’yı [sallıyor]."
 },
 {
  "a": 66.84,
  "b": 69.0,
  "m": "Bir [âyet-i celîle]"
 },
 {
  "a": 69.04,
  "b": 71.32,
  "m": "Urfa’nın [zeminine] iniyor:"
 },
 {
  "a": 71.4,
  "b": 73.28,
  "m": "“Biz [ateşe] dedik ki:"
 },
 {
  "a": 73.32,
  "b": 76.6,
  "m": "İbrahim’e [serin] ve [selâmet] ol.”"
 },
 {
  "a": 76.66,
  "b": 78.4,
  "m": "İbrahim aleyhisselam"
 },
 {
  "a": 78.44,
  "b": 80.66,
  "m": "ateşin içinde [oturmuş]"
 },
 {
  "a": 80.7,
  "b": 82.24,
  "m": "ve [Nemrut] yanına geldi."
 },
 {
  "a": 82.34,
  "b": 84.6,
  "m": "“Rabbin ne kadar [büyükmüş], ya İbrahim!"
 },
 {
  "a": 85.0,
  "b": 87.6,
  "m": "Rabbin [çok] büyükmüş, ya İbrahim!"
 },
 {
  "a": 88.0,
  "b": 90.42,
  "m": "Seni ateşlerin içinde"
 },
 {
  "a": 90.46,
  "b": 92.16,
  "m": "[yakmıyor], ya İbrahim!”"
 },
 {
  "a": 92.2,
  "b": 94.2,
  "m": "Dedi: “Rabbim beni [yakmıyor]."
 },
 {
  "a": 94.4,
  "b": 96.7,
  "m": "Gel, sen de Rabbime [iman] et.”"
 },
 {
  "a": 97.6,
  "b": 99.2,
  "m": "“[Olmaz]” dedi, “ey İbrahim."
 },
 {
  "a": 100.1,
  "b": 102.95,
  "m": "Ben [rablığımdan] geri duramam, ey İbrahim.”"
 }
];
