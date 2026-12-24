// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.36,
  "m": "Peygamber Efendimiz'e (s.a.v.)"
 },
 {
  "a": 2.38,
  "b": 3.54,
  "m": "[ölüm yaklaştığı] zaman"
 },
 {
  "a": 3.56,
  "b": 4.84,
  "m": "[kapısı çalınıyor]."
 },
 {
  "a": 4.94,
  "b": 6.9,
  "m": "“Yâ Fâtıma, bak [o kim]?” diyor."
 },
 {
  "a": 7.12,
  "b": 8.24,
  "m": "Peygamber yatakta."
 },
 {
  "a": 8.3,
  "b": 9.62,
  "m": "Fâtıma annemiz gelir."
 },
 {
  "a": 9.7,
  "b": 10.98,
  "m": "Biz deriz ya, “[Kim o?]”"
 },
 {
  "a": 11.02,
  "b": 13.2,
  "m": "O da diyor: “Men ente?” [Sen kimsin?]"
 },
 {
  "a": 13.28,
  "b": 15.62,
  "m": "“Ene zâirun.” [Ben ziyaretçiyim] diyor."
 },
 {
  "a": 15.72,
  "b": 17.84,
  "m": "Geliyor Fâtıma annemiz: “Yâ Resûlallah,"
 },
 {
  "a": 17.98,
  "b": 19.78,
  "m": "bir [ziyaretçi] var, kabul eder misin?”"
 },
 {
  "a": 19.9,
  "b": 21.1,
  "m": "Efendimiz yatakta."
 },
 {
  "a": 21.18,
  "b": 24.02,
  "m": "Diyor ki: “Kızım, o gelen [ziyaretçi değil]."
 },
 {
  "a": 24.12,
  "b": 26.26,
  "m": "O gelen [dostu dosttan] ayıran,"
 },
 {
  "a": 26.3,
  "b": 28.02,
  "m": "[çocukları yetim] koyan,"
 },
 {
  "a": 28.04,
  "b": 29.9,
  "m": "[hanımları dul] koyan."
 },
 {
  "a": 30.84,
  "b": 32.38,
  "m": "Kapıyı aç, [gelsin].”"
 },
 {
  "a": 32.42,
  "b": 34.5,
  "m": "Fâtıma annemiz diyor: “Ben kapıyı açtım"
 },
 {
  "a": 34.52,
  "b": 36.16,
  "m": "ama [hiç kimseyi görmedim].”"
 },
 {
  "a": 36.24,
  "b": 37.08,
  "m": "Melek ya!"
 },
 {
  "a": 37.1,
  "b": 38.98,
  "m": "Gelen [ölüm meleği], Azrail aleyhisselâm."
 },
 {
  "a": 39.04,
  "b": 41.1,
  "m": "“Kapıyı açtım, [bir ses] duydum:"
 },
 {
  "a": 41.2,
  "b": 44.88,
  "m": "Esselâmü aleyküm yâ Ehle [Beyti'n-nübüvveti] ve'r-risâle."
 },
 {
  "a": 44.9,
  "b": 48.64,
  "m": "[Selâm] size olsun ey Ehl-i Beyt ve Allah'ın Resûlü.”"
 },
 {
  "a": 48.72,
  "b": 52.44,
  "m": "Babam dedi: “Ve aleyke's-selâm yâ ahî yâ Azrail."
 },
 {
  "a": 52.58,
  "b": 55.1,
  "m": "[Selâm sana da olsun] kardeşim Azrail."
 },
 {
  "a": 55.5,
  "b": 58.44,
  "m": "Ci'tenî zâiran em kâbıdan?"
 },
 {
  "a": 58.56,
  "b": 60.76,
  "m": "Gerçekten beni [ziyarete] mi geldin,"
 },
 {
  "a": 60.82,
  "b": 62.16,
  "m": "[görevli] mi geldin?”"
 },
 {
  "a": 62.2,
  "b": 63.86,
  "m": "Hazret-i Azrail aleyhisselâm dedi:"
 },
 {
  "a": 64.08,
  "b": 65.54,
  "m": "“Vallahi yâ Muhammed,"
 },
 {
  "a": 65.56,
  "b": 67.84,
  "m": "Rabbim bana [bu görevi] vereli"
 },
 {
  "a": 67.9,
  "b": 70.24,
  "m": "[hiç kimsenin ziyaretine] gitmedim."
 },
 {
  "a": 70.36,
  "b": 72.34,
  "m": "Kime gittiysem, kime gittiysem"
 },
 {
  "a": 72.36,
  "b": 73.86,
  "m": "[ruhunu aldım] götürdüm."
 },
 {
  "a": 73.94,
  "b": 76.36,
  "m": "Ama size gelince Allah'ım dedi ki:"
 },
 {
  "a": 76.5,
  "b": 78.78,
  "m": "‘Habibim [izin verirse] ruhunu al,"
 },
 {
  "a": 78.84,
  "b": 80.4,
  "m": "[izin vermezse] geri dön.’"
 },
 {
  "a": 80.5,
  "b": 82.8,
  "m": "[Emir ferman senindir] yâ Resûlallah."
 },
 {
  "a": 82.92,
  "b": 83.96,
  "m": "[Seni bekliyorum].”"
 },
 {
  "a": 84.08,
  "b": 86.86,
  "m": "Ey benim kardeşim, ölüm meleği gelmiş,"
 },
 {
  "a": 86.88,
  "b": 88.34,
  "m": "ondan [destur istiyor]."
 },
 {
  "a": 88.38,
  "b": 90.92,
  "m": "Biz [böyle bir peygamberin] ümmetiyiz."
 },
 {
  "a": 90.94,
  "b": 94.16,
  "m": "Elbette onu [gözümüzle de görmek] isteriz."
 },
 {
  "a": 94.2,
  "b": 95.9,
  "m": "[Allah âhirette göstersin]."
 }
];
