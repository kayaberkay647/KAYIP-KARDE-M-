// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 3.56,
  "m": "Peygamber Efendimiz'e (s.a.v.) [ölüm yaklaştığı] zaman"
 },
 {
  "a": 3.56,
  "b": 4.8,
  "m": "[kapısı çalınıyor.]"
 },
 {
  "a": 4.96,
  "b": 6.8,
  "m": "\"Yâ Fâtıma, bak [o kim?]\" diyor."
 },
 {
  "a": 7.14,
  "b": 9.54,
  "m": "Peygamber yatakta. Fâtıma annemiz gelir."
 },
 {
  "a": 9.72,
  "b": 10.9,
  "m": "Biz deriz ya, [\"Kim o?\"]"
 },
 {
  "a": 11.04,
  "b": 13.12,
  "m": "O da diyor: \"Men ente?\" [Sen kimsin?]"
 },
 {
  "a": 13.3,
  "b": 15.54,
  "m": "\"Ene zâirun.\" [Ben ziyaretçiyim] diyor."
 },
 {
  "a": 15.74,
  "b": 17.78,
  "m": "Geliyor Fâtıma annemiz: \"Yâ Resûlallah,"
 },
 {
  "a": 18.0,
  "b": 19.66,
  "m": "bir [ziyaretçi] var, kabul eder misin?\""
 },
 {
  "a": 19.92,
  "b": 21.02,
  "m": "Efendimiz yatakta."
 },
 {
  "a": 21.2,
  "b": 23.94,
  "m": "Diyor ki: \"Kızım, o gelen [ziyaretçi değil.]"
 },
 {
  "a": 24.14,
  "b": 26.22,
  "m": "O gelen [dostu dosttan] ayıran,"
 },
 {
  "a": 26.32,
  "b": 28.0,
  "m": "[çocukları yetim] koyan,"
 },
 {
  "a": 28.06,
  "b": 29.52,
  "m": "[hanımları dul] koyan.\""
 },
 {
  "a": 30.86,
  "b": 32.38,
  "m": "\"Kapıyı aç, [gelsin.]\""
 },
 {
  "a": 32.42,
  "b": 34.52,
  "m": "Fâtıma annemiz diyor: \"Ben kapıyı açtım"
 },
 {
  "a": 34.52,
  "b": 36.1,
  "m": "ama [hiç kimseyi görmedim.]\""
 },
 {
  "a": 36.26,
  "b": 38.94,
  "m": "Melek ya! Gelen [ölüm meleği] Azrail aleyhisselâm."
 },
 {
  "a": 39.06,
  "b": 40.8,
  "m": "\"Kapıyı açtım, [bir ses] duydum.\""
 },
 {
  "a": 44.92,
  "b": 48.6,
  "m": "\"[Selâm] size olsun ey Ehl-i Beyt ve Allah'ın Resûlü.\""
 },
 {
  "a": 48.74,
  "b": 52.4,
  "m": "Babam dedi: \"Ve aleyke's-selâm yâ ahî yâ Azrail."
 },
 {
  "a": 52.6,
  "b": 54.98,
  "m": "[Selâm sana da olsun] kardeşim Azrail.\""
 },
 {
  "a": 55.36,
  "b": 58.38,
  "m": "\"Ci'tenî zâiran em kâbidan?\""
 },
 {
  "a": 58.58,
  "b": 59.5,
  "m": "Gerçekten beklemiştim."
 },
 {
  "a": 59.52,
  "b": 62.14,
  "m": "Beni [ziyarete] mi geldin, [görevli] mi geldin?"
 },
 {
  "a": 62.22,
  "b": 63.82,
  "m": "Hazret-i Azrail aleyhisselâm dedi:"
 },
 {
  "a": 64.1,
  "b": 67.8,
  "m": "\"Vallahi yâ Muhammed, Rabbim bana [bu görevi] vereli"
 },
 {
  "a": 67.92,
  "b": 70.16,
  "m": "[hiç kimsenin ziyaretine] gitmedim."
 },
 {
  "a": 70.38,
  "b": 73.82,
  "m": "Ne gittiysem, ne gittiysem [ruhunu aldım] götürdüm."
 },
 {
  "a": 73.96,
  "b": 76.28,
  "m": "Ama size gelince Allah'ım dedi ki:"
 },
 {
  "a": 76.52,
  "b": 78.74,
  "m": "'Habibim [izin verirse] ruhunu al,"
 },
 {
  "a": 78.86,
  "b": 80.32,
  "m": "[izin vermezse] geri dön.'"
 },
 {
  "a": 80.52,
  "b": 82.76,
  "m": "[Emir ferman senindir] yâ Resûlallah."
 },
 {
  "a": 82.94,
  "b": 83.9,
  "m": "[Seni bekliyorum.]\""
 },
 {
  "a": 84.1,
  "b": 88.36,
  "m": "Ey benim kardeşim, ölüm meleği gelmiş, ondan [destur istiyor.]"
 },
 {
  "a": 88.4,
  "b": 90.94,
  "m": "Biz [böyle bir peygamberin] ümmetiyiz."
 },
 {
  "a": 90.96,
  "b": 94.18,
  "m": "Elbette onu [gözümüzle de görmek] isteriz."
 },
 {
  "a": 94.2,
  "b": 95.9,
  "m": "[Allah âhirette göstersin.]"
 }
];
