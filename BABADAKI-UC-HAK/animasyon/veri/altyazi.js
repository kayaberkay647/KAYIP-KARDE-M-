// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.98,
  "m": "Evladın [anne] üzerine hiçbir hakkı yok."
 },
 {
  "a": 2.24,
  "b": 3.6,
  "m": "Hiçbir [hukuku] yok."
 },
 {
  "a": 3.74,
  "b": 5.4,
  "m": "Baba üzerine [üç hakkı] var."
 },
 {
  "a": 5.84,
  "b": 8.0,
  "m": "Allahu Teâlâ böyle [takdir] etmiştir."
 },
 {
  "a": 8.22,
  "b": 10.32,
  "m": "Anne, hiçbir şekilde"
 },
 {
  "a": 10.34,
  "b": 12.94,
  "m": "haklı olamayacağımız [tek kişi] annedir."
 },
 {
  "a": 12.96,
  "b": 14.2,
  "m": "Ne yaparsa yapsın."
 },
 {
  "a": 14.66,
  "b": 16.28,
  "m": "Anneye karşı sen [haklı olamazsın]."
 },
 {
  "a": 16.3,
  "b": 17.6,
  "m": "O senin [annen]."
 },
 {
  "a": 17.76,
  "b": 18.9,
  "m": "Haklı olamazsın."
 },
 {
  "a": 18.94,
  "b": 21.12,
  "m": "Babaya karşı [üç hakkın] var."
 },
 {
  "a": 21.16,
  "b": 23.4,
  "m": "Bir: [düzgün isim] vermek."
 },
 {
  "a": 23.42,
  "b": 24.9,
  "m": "İsim vermek [babanın] hakkıdır."
 },
 {
  "a": 25.36,
  "b": 27.94,
  "m": "İleride toplum içinde küçük düşmeyeceği,"
 },
 {
  "a": 27.98,
  "b": 30.0,
  "m": "insanların [alay etmeyeceği]"
 },
 {
  "a": 30.02,
  "b": 31.38,
  "m": "bir isim vermek [babaya] ait."
 },
 {
  "a": 31.4,
  "b": 32.5,
  "m": "Bu bir [sorumluluktur]."
 },
 {
  "a": 32.58,
  "b": 34.48,
  "m": "Çocuğun ileride küçük düşmemesini"
 },
 {
  "a": 34.5,
  "b": 36.9,
  "m": "sağlamak [babanın] işidir."
 },
 {
  "a": 37.26,
  "b": 39.1,
  "m": "Burada hata yapmışsa evladın [hakkı] var."
 },
 {
  "a": 39.12,
  "b": 40.6,
  "m": "Bunu [dava] edebilir Allah tarafından."
 },
 {
  "a": 40.68,
  "b": 42.6,
  "m": "İki: [düzgün yetiştirmek]."
 },
 {
  "a": 42.76,
  "b": 44.94,
  "m": "Yetiştirme olayı babaya ait [mesuliyet]."
 },
 {
  "a": 44.96,
  "b": 46.04,
  "m": "Temeli [anne] atıyor"
 },
 {
  "a": 46.06,
  "b": 47.9,
  "m": "ancak gerisini [baba] halledecek."
 },
 {
  "a": 48.26,
  "b": 50.36,
  "m": "Çocuk Allah’tan, peygamberden,"
 },
 {
  "a": 50.4,
  "b": 52.26,
  "m": "Allah korkusundan ve Allah için"
 },
 {
  "a": 52.28,
  "b": 54.8,
  "m": "[sevmekten] haberdar olmalı."
 },
 {
  "a": 54.84,
  "b": 57.22,
  "m": "Bunları [tattırmalıyız] çocuğumuza."
 },
 {
  "a": 57.26,
  "b": 58.14,
  "m": "Bu [babaların] işi."
 },
 {
  "a": 58.2,
  "b": 60.34,
  "m": "Ve üç: erkekler için [sünnet]"
 },
 {
  "a": 60.36,
  "b": 62.0,
  "m": "ettirmek yine [babanın] işidir."
 },
 {
  "a": 62.36,
  "b": 64.46,
  "m": "Çocuk bu [üç noktada]"
 },
 {
  "a": 64.48,
  "b": 66.96,
  "m": "babasıyla davalaşabilir."
 },
 {
  "a": 67.04,
  "b": 68.78,
  "m": "[Anne] üzerine hiçbir hukuku yok."
 },
 {
  "a": 68.82,
  "b": 69.94,
  "m": "Ha, bu üçün dışında"
 },
 {
  "a": 69.96,
  "b": 71.8,
  "m": "babayla da hiçbir hukuku yok."
 },
 {
  "a": 71.9,
  "b": 73.4,
  "m": "[“Öf”] demek bile yasak."
 },
 {
  "a": 73.42,
  "b": 75.68,
  "m": "Allahu Teâlâ anne babaya"
 },
 {
  "a": 75.7,
  "b": 78.0,
  "m": "“öf” demeyi [Kur’an’da] yasaklıyor."
 },
 {
  "a": 78.08,
  "b": 80.76,
  "m": "En ufak bir [bıkkınlık] tavrı gösteremez."
 },
 {
  "a": 80.88,
  "b": 82.28,
  "m": "Çocuklara bunları dayatıp"
 },
 {
  "a": 82.3,
  "b": 83.68,
  "m": "“Bak, [kör olursun],"
 },
 {
  "a": 83.7,
  "b": 84.82,
  "m": "Allah bela verir,"
 },
 {
  "a": 84.84,
  "b": 85.66,
  "m": "elin taş keser.”"
 },
 {
  "a": 85.68,
  "b": 86.6,
  "m": "Bunlar da [yanlış]."
 },
 {
  "a": 86.68,
  "b": 88.0,
  "m": "Ancak bunlar [haktır]."
 },
 {
  "a": 88.02,
  "b": 89.5,
  "m": "Allah böyle bildiriyor."
 },
 {
  "a": 89.52,
  "b": 90.62,
  "m": "Bil bunu [evladım]."
 },
 {
  "a": 90.64,
  "b": 92.5,
  "m": "Ve en çok hatayı"
 },
 {
  "a": 92.52,
  "b": 94.08,
  "m": "[affeden] de anne babadır."
 },
 {
  "a": 94.1,
  "b": 95.92,
  "m": "En rahat [affedebilen] onlardır."
 },
 {
  "a": 95.94,
  "b": 97.6,
  "m": "Bu [yolları] da göstermeli."
 },
 {
  "a": 97.78,
  "b": 100.36,
  "m": "Çocuklarımızın elbette birtakım taşkınlıkları,"
 },
 {
  "a": 100.38,
  "b": 102.98,
  "m": "birtakım [aşırılıkları] olacaktır."
 },
 {
  "a": 103.0,
  "b": 104.3,
  "m": "Çocuk, [adı üzerinde]."
 },
 {
  "a": 104.54,
  "b": 105.3,
  "m": "Olacaktır."
 },
 {
  "a": 105.34,
  "b": 106.94,
  "m": "Olduğu zaman da mümkün olan"
 },
 {
  "a": 106.96,
  "b": 108.04,
  "m": "en [şefkatli],"
 },
 {
  "a": 108.06,
  "b": 109.78,
  "m": "en [merhametli] biçimde"
 },
 {
  "a": 109.8,
  "b": 111.45,
  "m": "bunları biz gidermeliyiz."
 }
];
