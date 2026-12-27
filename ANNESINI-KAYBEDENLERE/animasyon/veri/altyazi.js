// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.36,
  "m": "Annemin [öldüğünü] nereden anladım,"
 },
 {
  "a": 1.4,
  "b": 2.3,
  "m": "biliyor musun?"
 },
 {
  "a": 2.86,
  "b": 5.0,
  "m": "Sabah [kahvaltısında] patates kızartması vardı."
 },
 {
  "a": 5.1,
  "b": 7.12,
  "m": "İşte [teyzem] onun tabağına,"
 },
 {
  "a": 7.14,
  "b": 8.06,
  "m": "onun tabağına, [herkes] tabağına"
 },
 {
  "a": 8.1,
  "b": 9.7,
  "m": "patates kızartmasını koydu."
 },
 {
  "a": 9.8,
  "b": 12.0,
  "m": "[Benim] tabaktaki patates kızartması bitti."
 },
 {
  "a": 12.82,
  "b": 14.08,
  "m": "[Diyemedim] ki: “Teyze, bana oradan"
 },
 {
  "a": 14.1,
  "b": 15.6,
  "m": "bir tabak daha patates kızartması koy.”"
 },
 {
  "a": 16.4,
  "b": 17.86,
  "m": "Durdum, durdum, [durdum]…"
 },
 {
  "a": 17.88,
  "b": 19.76,
  "m": "En son [patladım], odaya gittim, ağladım."
 },
 {
  "a": 19.8,
  "b": 21.2,
  "m": "O zaman annemin [öldüğünü] anladım."
 },
 {
  "a": 21.4,
  "b": 23.2,
  "m": "Dedim: “Demek ki benim annem [ölmüş].”"
 },
 {
  "a": 23.54,
  "b": 25.6,
  "m": "Şurada bir [canımız yansın], bir yere gidelim,"
 },
 {
  "a": 25.62,
  "b": 26.66,
  "m": "ağlama ihtiyacı hissedelim,"
 },
 {
  "a": 26.7,
  "b": 27.9,
  "m": "ne deriz? [“Anne!”]"
 },
 {
  "a": 28.28,
  "b": 30.0,
  "m": "Böyle diyorum, [yaranı] deşmiyorum değil mi?"
 },
 {
  "a": 30.12,
  "b": 31.92,
  "m": "Kardeşim küçüklük yaşta anne babasını"
 },
 {
  "a": 31.94,
  "b": 33.1,
  "m": "[trafik kazasında] kaybetti de."
 },
 {
  "a": 33.14,
  "b": 34.9,
  "m": "O yüzden Allah, [Cennet-i Firdevs’inde]"
 },
 {
  "a": 34.92,
  "b": 36.26,
  "m": "[buluştursun] inşallah sizleri."
 },
 {
  "a": 36.3,
  "b": 38.2,
  "m": "İnşallah çok büyük [mükâfatlar] var size."
 },
 {
  "a": 38.28,
  "b": 39.96,
  "m": "Yani Allah öyle [sevmiş] ki demiş:"
 },
 {
  "a": 39.98,
  "b": 41.36,
  "m": "“Millet ana babaya sığınsın,"
 },
 {
  "a": 41.4,
  "b": 42.74,
  "m": "ama sen sadece [Bana sığın]” demiş sana."
 },
 {
  "a": 42.8,
  "b": 44.8,
  "m": "Öyle [sevmiş] seni. Çok özel bir mesele ha."
 },
 {
  "a": 44.84,
  "b": 46.24,
  "m": "Değil mi, [Efendimiz’in] de (a.s.m.)"
 },
 {
  "a": 46.26,
  "b": 47.9,
  "m": "anne babasını [ufaklık] yaşlarında alıyor."
 },
 {
  "a": 48.7,
  "b": 49.66,
  "m": "Öyle diyor yani."
 },
 {
  "a": 49.72,
  "b": 52.2,
  "m": "Sen, diyor, “Benim çok [hususi sevdiğimsin]” diyor."
 },
 {
  "a": 52.26,
  "b": 54.02,
  "m": "“Sen, diyor, Benden [başkasına] daralınca"
 },
 {
  "a": 54.04,
  "b": 55.28,
  "m": "[sığınmayacaksın.”]"
 },
 {
  "a": 55.32,
  "b": 56.8,
  "m": "Herkes bir [perdeye] ağlayabilir,"
 },
 {
  "a": 56.82,
  "b": 58.84,
  "m": "anne baba diye. Caizdir de, sıkıntı yok."
 },
 {
  "a": 58.94,
  "b": 60.46,
  "m": "“Ama sen, diyor, perdeye de [ağlamayacaksın].”"
 },
 {
  "a": 60.48,
  "b": 61.14,
  "m": "Kime ağlayacaksın, diyor?"
 },
 {
  "a": 61.16,
  "b": 62.16,
  "m": "[“Bana] ağlayacaksın.”"
 },
 {
  "a": 62.18,
  "b": 63.4,
  "m": "Sen [özel] adamsın yani."
 },
 {
  "a": 63.48,
  "b": 64.7,
  "m": "Tebrik ediyoruz seni."
 },
 {
  "a": 66.24,
  "b": 68.3,
  "m": "[Efendimiz] Aleyhisselatü Vesselam"
 },
 {
  "a": 68.32,
  "b": 70.3,
  "m": "[anne hakkından] bahsederken"
 },
 {
  "a": 70.6,
  "b": 71.92,
  "m": "o kadar üzerinde durdular ki,"
 },
 {
  "a": 71.94,
  "b": 74.7,
  "m": "genç bir sahabi [dayanamadı]."
 },
 {
  "a": 75.6,
  "b": 76.8,
  "m": "Dedi ki: “Ya Resulallah,"
 },
 {
  "a": 76.9,
  "b": 79.56,
  "m": "ben kendimi şu andan itibaren [anneme vakfettim]."
 },
 {
  "a": 79.6,
  "b": 81.96,
  "m": "Ömür boyu, o vefat edinceye kadar"
 },
 {
  "a": 81.98,
  "b": 83.1,
  "m": "[hizmetinde] olsam,"
 },
 {
  "a": 83.14,
  "b": 84.96,
  "m": "[her türlü ihtiyacını] görsem,"
 },
 {
  "a": 85.04,
  "b": 86.84,
  "m": "âdeta ona [kölelik] yapsam,"
 },
 {
  "a": 86.86,
  "b": 88.9,
  "m": "[ödeşir miyiz?”] dedi."
 },
 {
  "a": 89.44,
  "b": 91.6,
  "m": "[Efendimiz] Aleyhisselatü Vesselam buyurdu ki:"
 },
 {
  "a": 92.2,
  "b": 93.88,
  "m": "“Kışın [uzun gecesinde]"
 },
 {
  "a": 93.9,
  "b": 95.44,
  "m": "bir kerecik kalkıp seni"
 },
 {
  "a": 95.46,
  "b": 97.36,
  "m": "[emzirmesine] karşılık olamaz."
 },
 {
  "a": 97.44,
  "b": 98.9,
  "m": "Kışın uzun gecesinde"
 },
 {
  "a": 98.92,
  "b": 100.4,
  "m": "uykudan [bir kere] kalkıp"
 },
 {
  "a": 100.42,
  "b": 102.16,
  "m": "seni [emzirmiş] olmasının bile"
 },
 {
  "a": 102.18,
  "b": 103.52,
  "m": "karşılığı olmaz bu yaptıkların.”"
 },
 {
  "a": 103.56,
  "b": 104.9,
  "m": "Sahabi [hayretler] içinde"
 },
 {
  "a": 105.1,
  "b": 107.58,
  "m": "“[Nasıl olur], ya Resulallah?” deyince"
 },
 {
  "a": 107.6,
  "b": 108.6,
  "m": "Efendimiz [buyurdular]:"
 },
 {
  "a": 108.88,
  "b": 111.6,
  "m": "“Çünkü o ne yaptıysa,"
 },
 {
  "a": 111.62,
  "b": 112.86,
  "m": "sen [yaşayasın] diye yaptı."
 },
 {
  "a": 112.9,
  "b": 114.18,
  "m": "Ama sen ne yaparsan,"
 },
 {
  "a": 114.2,
  "b": 116.3,
  "m": "onun [ölümünü bekleyerek] yapacaksın.”"
 }
];
