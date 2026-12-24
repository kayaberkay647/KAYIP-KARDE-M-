// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 2.68,
  "m": "[İki buçuk gün] cenaze namazı kılındı"
 },
 {
  "a": 2.7,
  "b": 3.95,
  "m": "Hz. Muhammed’e (s.a.v.)."
 },
 {
  "a": 4.04,
  "b": 6.6,
  "m": "[Çarşamba gecesi] gömüldü Resûlullah,"
 },
 {
  "a": 6.62,
  "b": 7.98,
  "m": "namaz biterken."
 },
 {
  "a": 8.06,
  "b": 10.06,
  "m": "İlk [Hz. Cebrail] kıldı"
 },
 {
  "a": 10.08,
  "b": 12.2,
  "m": "Hz. Muhammed’in cenaze namazını."
 },
 {
  "a": 12.79,
  "b": 16.14,
  "m": "Çünkü Peygamber Efendimiz [vefat ettiğinde],"
 },
 {
  "a": 16.18,
  "b": 18.7,
  "m": "“[Odayı boşaltın]” dediler."
 },
 {
  "a": 19.5,
  "b": 21.3,
  "m": "Odayı boşalttılar."
 },
 {
  "a": 22.01,
  "b": 24.14,
  "m": "[Dört büyük melek] girdi"
 },
 {
  "a": 24.16,
  "b": 26.76,
  "m": "Hz. Muhammed’in cenazesinin bulunduğu odaya."
 },
 {
  "a": 26.78,
  "b": 29.2,
  "m": "[Melekler], Resûlullah’ın"
 },
 {
  "a": 29.22,
  "b": 30.88,
  "m": "cenaze namazını kıldılar."
 },
 {
  "a": 30.94,
  "b": 32.86,
  "m": "Onlar çıktıktan sonra"
 },
 {
  "a": 32.88,
  "b": 34.7,
  "m": "[Hz. Ebu Bekir] girdi."
 },
 {
  "a": 35.22,
  "b": 37.4,
  "m": "[Hz. Ömer], [Hz. Osman],"
 },
 {
  "a": 37.56,
  "b": 39.5,
  "m": "[Hz. Ali], büyüklerimiz."
 },
 {
  "a": 39.58,
  "b": 42.5,
  "m": "Erkekler bitti, [kadınlar] kıldılar"
 },
 {
  "a": 42.6,
  "b": 44.9,
  "m": "Peygamber’in cenaze namazını."
 },
 {
  "a": 45.14,
  "b": 48.6,
  "m": "Kadınlar bitti, [çocuklar] kıldılar."
 },
 {
  "a": 49.18,
  "b": 50.8,
  "m": "Oğlan çocukları bitti,"
 },
 {
  "a": 50.82,
  "b": 53.0,
  "m": "[kız çocukları] kılmaya başladı."
 },
 {
  "a": 53.14,
  "b": 55.2,
  "m": "Kız çocukları bitti."
 },
 {
  "a": 55.3,
  "b": 58.78,
  "m": "Hz. Muhammed tam [defnedilecek],"
 },
 {
  "a": 58.8,
  "b": 62.3,
  "m": "siyahî, [küçük bir kız] geldi."
 },
 {
  "a": 62.56,
  "b": 64.95,
  "m": "Küçük bir kız, [yetim]."
 },
 {
  "a": 65.28,
  "b": 67.86,
  "m": "[Bir öksüzün namazıyla] gitmiştir"
 },
 {
  "a": 67.88,
  "b": 70.8,
  "m": "Hz. Muhammed bu dünyadan."
 },
 {
  "a": 71.36,
  "b": 72.98,
  "m": "[Babasız] gelmiş,"
 },
 {
  "a": 73.04,
  "b": 76.0,
  "m": "[öksüz] doğmuş, büyümüş;"
 },
 {
  "a": 76.02,
  "b": 78.58,
  "m": "bir [öksüzün namazıdır]"
 },
 {
  "a": 78.6,
  "b": 80.1,
  "m": "[son namaz]."
 }
];
