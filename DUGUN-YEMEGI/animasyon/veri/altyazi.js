// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.76,
  "m": "Evlenirken [düğün yemeği] vermek müstehaptır."
 },
 {
  "a": 1.8,
  "b": 3.5,
  "m": "[Velime yemeği] denir. Sünnettir yani."
 },
 {
  "a": 3.64,
  "b": 6.2,
  "m": "\"Bir [koyunla dahi olsa] düğün yemeği ver\" diyor Efendimiz (s.a.v)."
 },
 {
  "a": 6.38,
  "b": 7.1,
  "m": "Allah [mübarek] etsin."
 },
 {
  "a": 7.18,
  "b": 9.3,
  "m": "Bir koyun dahi olsa [düğün yemeği] ver."
 },
 {
  "a": 9.4,
  "b": 10.4,
  "m": "Şu [rivayet] ilginç."
 },
 {
  "a": 10.5,
  "b": 12.5,
  "m": "Efendimiz (s.a.v), [Hz. Safiye] ile evlendiği zaman"
 },
 {
  "a": 12.52,
  "b": 14.9,
  "m": "düğün yemeği olarak misafirlerine [hurma]"
 },
 {
  "a": 14.92,
  "b": 17.34,
  "m": "ve [kavrulmuş undan] yapılan bir yemek ikram etmiştir."
 },
 {
  "a": 17.48,
  "b": 18.8,
  "m": "Yani [et verememiş.]"
 },
 {
  "a": 18.96,
  "b": 19.95,
  "m": "Buradan [ne anlıyorsun?]"
 },
 {
  "a": 20.08,
  "b": 22.56,
  "m": "Efendimizin (s.a.v) geliri [dalgalıdır.]"
 },
 {
  "a": 23.04,
  "b": 24.7,
  "m": "Müslümanlar [darlıktayken] darlıktadır."
 },
 {
  "a": 24.86,
  "b": 25.9,
  "m": "[Bolluktayken] bolluktadır."
 },
 {
  "a": 26.02,
  "b": 29.24,
  "m": "Mesela geniş zamanlarda [misafire bile koyun] kestiğini konuşmuştuk."
 },
 {
  "a": 29.42,
  "b": 31.42,
  "m": "Ama [darlıktadır] doğal olarak. Düğün yemeği verememiş."
 },
 {
  "a": 31.52,
  "b": 33.28,
  "m": "Bir [tekellüf] ederse ona zorlaştırılır."
 },
 {
  "a": 33.32,
  "b": 34.06,
  "m": "[Zorluğa] kaçmayacak."
 },
 {
  "a": 34.12,
  "b": 35.9,
  "m": "Paran yoksa bak, [un vermiş] Resulullah (s.a.v)."
 },
 {
  "a": 35.96,
  "b": 37.3,
  "m": "Un ile [hamur dağıtmış] abi."
 },
 {
  "a": 38.16,
  "b": 39.54,
  "m": "[Simit dağıtmakla] aynı şey bu."
 },
 {
  "a": 39.64,
  "b": 40.4,
  "m": "[Et kesemiyorsun.]"
 },
 {
  "a": 40.5,
  "b": 40.9,
  "m": "Sen ne yapıyorsun?"
 },
 {
  "a": 40.96,
  "b": 42.6,
  "m": "\"[1 milyon lira] düğün salonuna vereceğim.\""
 },
 {
  "a": 42.76,
  "b": 44.2,
  "m": "\"[2 milyon lirada] şey yapayım.\""
 },
 {
  "a": 44.28,
  "b": 45.42,
  "m": "\"[Konu komşu] kınamasın.\""
 },
 {
  "a": 45.52,
  "b": 47.36,
  "m": "Sadece [et verse] daha ucuza gelecek zaten."
 },
 {
  "a": 47.58,
  "b": 48.42,
  "m": "[Et de] vermiyor."
 },
 {
  "a": 48.58,
  "b": 50.16,
  "m": "Hani bir [kartelayla] evleniliyor bugün."
 },
 {
  "a": 50.26,
  "b": 52.44,
  "m": "\"[Düğün salonunu zengin ettim]\" kartelası veriyorsun."
 },
 {
  "a": 53.04,
  "b": 53.5,
  "m": "\"[Evlenebiliriz.]\""
 },
 {
  "a": 53.54,
  "b": 56.44,
  "m": "\"Düğün salonunu zengin ettiğimiz için [bu belgeyi kazandık.]\""
 },
 {
  "a": 56.44,
  "b": 57.08,
  "m": "\"[Hak kazandık]\" falan."
 },
 {
  "a": 57.22,
  "b": 59.1,
  "m": "Ee sonra düğün? [Para yetmiyor.]"
 },
 {
  "a": 59.26,
  "b": 60.98,
  "m": "Paran yoksa [simit dağıt.]"
 },
 {
  "a": 61.08,
  "b": 61.9,
  "m": "[Efendimiz (s.a.v)] yapmış."
 },
 {
  "a": 62.18,
  "b": 63.3,
  "m": "Daha [faziletlisi] değilsin."
 },
 {
  "a": 63.56,
  "b": 64.55,
  "m": "[Kastın Allah'a] ise…"
 },
 {
  "a": 64.6,
  "b": 67.78,
  "m": "Nikâhı [zorlaştıran] adamda bir [akıl nakısası] vardır."
 },
 {
  "a": 68.0,
  "b": 68.8,
  "m": "Bu [eksiktir] yani."
 },
 {
  "a": 68.96,
  "b": 71.0,
  "m": "Yeni evlenecek [iki tane adamın] sırtına"
 },
 {
  "a": 71.06,
  "b": 73.78,
  "m": "[saçma sapan masraflar] yükleyen adamın aklında nakısa vardır."
 },
 {
  "a": 74.06,
  "b": 76.0,
  "m": "Bu adamın aklında [eksiklik] vardır, onu söyleyeyim."
 },
 {
  "a": 76.12,
  "b": 77.48,
  "m": "Bir [kız babası] olarak söylüyorum bunu."
 },
 {
  "a": 77.66,
  "b": 80.9,
  "m": "Çünkü yaptığın her borcun [meşakkatini onlar] çekecekler."
 },
 {
  "a": 81.08,
  "b": 82.96,
  "m": "Dolayısıyla sen kendin işte şey…"
 },
 {
  "a": 83.02,
  "b": 85.0,
  "m": "[200 tane adam] tepişsin diye"
 },
 {
  "a": 85.02,
  "b": 87.32,
  "m": "iki tane adamın sırtına [3 yıllık borç] çıkaramazsın yani."
 },
 {
  "a": 87.38,
  "b": 88.5,
  "m": "[Bir gece] tepişsin diye."
 },
 {
  "a": 88.58,
  "b": 89.94,
  "m": "Bu bir [babalığa] da yaraşmaz yani."
 },
 {
  "a": 90.0,
  "b": 91.06,
  "m": "[Anne babaya] da yaraşmaz yani."
 },
 {
  "a": 91.26,
  "b": 92.9,
  "m": "[Evladından] gayrı kimi düşünüyorsun yani burada?"
 },
 {
  "a": 93.26,
  "b": 94.1,
  "m": "[Manyak mısın?]"
 }
];
