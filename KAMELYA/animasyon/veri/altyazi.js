// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 1.75,
  "m": "İlk 3 gün bizi bir [koşturdular.]"
 },
 {
  "a": 1.8,
  "b": 3.35,
  "m": "Ben ömrümde böyle bir [koşma görmedim.]"
 },
 {
  "a": 3.38,
  "b": 4.75,
  "m": "[Sürekli koşuyorum.]"
 },
 {
  "a": 4.8,
  "b": 7.5,
  "m": "Dedim, ***, bundan [acilen kurtulmam lazım.]"
 },
 {
  "a": 7.78,
  "b": 9.4,
  "m": "Bölüğün [amfisine] millet topladılar."
 },
 {
  "a": 9.52,
  "b": 11.2,
  "m": "\"Fırıncı var mı?\" [Koşmayayım diye] el kaldırıyorum."
 },
 {
  "a": 11.28,
  "b": 12.65,
  "m": "\"Pastacı var mı?\" [El kaldırıyorum.]"
 },
 {
  "a": 12.7,
  "b": 14.05,
  "m": "\"Boyacı var mı?\" [El kaldırıyorum.]"
 },
 {
  "a": 14.16,
  "b": 15.35,
  "m": "\"[Müteahhit] var mı?\" demişler."
 },
 {
  "a": 15.42,
  "b": 16.9,
  "m": "Bir baktım, benim [elim havada tek.]"
 },
 {
  "a": 16.96,
  "b": 18.25,
  "m": "\"Nerede [müteahhitsin] oğlum sen?\" dedi."
 },
 {
  "a": 18.6,
  "b": 20.15,
  "m": "Çaresizlikten: \"[Babamın yanında,] komutanım\" dedim."
 },
 {
  "a": 20.24,
  "b": 23.06,
  "m": "Komutan dedi ki: \"Cem, bize [bir kamelya] yapılacak."
 },
 {
  "a": 23.1,
  "b": 23.8,
  "m": "[Yapar mısın?\"]"
 },
 {
  "a": 23.86,
  "b": 24.85,
  "m": "\"[Emredersiniz] komutanım\" dedim."
 },
 {
  "a": 24.9,
  "b": 26.85,
  "m": "Ben koşturmasınlar diye [bir kamelya çizdim.]"
 },
 {
  "a": 26.9,
  "b": 29.6,
  "m": "Kamelyanın önünde [ışıklar,] önünde [süs havuzları,]"
 },
 {
  "a": 29.66,
  "b": 31.9,
  "m": "[ses sistemleri,] yanlarında [mangallar.]"
 },
 {
  "a": 31.94,
  "b": 32.84,
  "m": "[Odasına] gittim."
 },
 {
  "a": 32.86,
  "b": 33.5,
  "m": "\"[Ne oldu?\"] dedi."
 },
 {
  "a": 33.62,
  "b": 35.2,
  "m": "\"Komutanım\" dedim, \"[projeyi çizdim.\"]"
 },
 {
  "a": 35.3,
  "b": 38.8,
  "m": "Eline aldı. [Projeye bakıyor,] bana bakıyor, projeye bakıyor, bana bakıyor."
 },
 {
  "a": 39.02,
  "b": 39.46,
  "m": "[Güldü.]"
 },
 {
  "a": 39.48,
  "b": 41.26,
  "m": "\"Sen [ne olduğunu] biliyor musun?\" dedi."
 },
 {
  "a": 41.3,
  "b": 42.24,
  "m": "Ben [bozuntuya vermedim.]"
 },
 {
  "a": 42.34,
  "b": 43.3,
  "m": "\"[Kanyon mu] lan burası?\" dedi."
 },
 {
  "a": 43.4,
  "b": 44.94,
  "m": "\"*** git, [adam gibi bir şey] çiz getir\" dedi."
 },
 {
  "a": 45.02,
  "b": 46.42,
  "m": "[4 tane direk] çizdim, üstüne çatı."
 },
 {
  "a": 46.48,
  "b": 47.1,
  "m": "\"[Buyurun] komutanım\" dedim."
 },
 {
  "a": 47.2,
  "b": 48.5,
  "m": "\"[Aferin oğlum,] bu olur\" dedi."
 },
 {
  "a": 48.66,
  "b": 49.62,
  "m": "\"[Tamam] komutanım\" dedim."
 },
 {
  "a": 49.72,
  "b": 51.4,
  "m": "Hemen geri gittik. \"[İnşaat ustası] var mı?\""
 },
 {
  "a": 51.56,
  "b": 53.5,
  "m": "Baktım, [2 tane cevval] çocuk seçtim."
 },
 {
  "a": 53.52,
  "b": 55.1,
  "m": "\"Bunlar\" dedim, \"[cengaver,] bunlar yapar.\""
 },
 {
  "a": 55.14,
  "b": 56.6,
  "m": "O ara [bölük komutanı] beni çağırdı."
 },
 {
  "a": 56.68,
  "b": 58.72,
  "m": "\"Cem\" dedi, \"bölüğün [tuvaletinin anahtarını] sana veriyorum."
 },
 {
  "a": 58.82,
  "b": 60.4,
  "m": "Olası bir denetleme olduğunda [hemen aç.\"]"
 },
 {
  "a": 60.5,
  "b": 62.9,
  "m": "Yalnız bölük tuvaleti dediğim, içine [bir tane sıçan yok.]"
 },
 {
  "a": 62.96,
  "b": 63.5,
  "m": "[Pırıl pırıl.]"
 },
 {
  "a": 63.56,
  "b": 65.45,
  "m": "Tuvaletin kapısını açıyorum, [gidiyorum yatıyorum] orada."
 },
 {
  "a": 65.54,
  "b": 67.6,
  "m": "Öğlenden sonra çıkıyorum. Böyle [bir göbek yaptım] orada."
 },
 {
  "a": 67.8,
  "b": 70.05,
  "m": "Bize de dediler ki: \"Sizin bölükte bir [uzman çavuş] var."
 },
 {
  "a": 70.16,
  "b": 71.95,
  "m": "O adamla [muhatap olmayın.\"]"
 },
 {
  "a": 72.04,
  "b": 73.75,
  "m": "Adam [psikopatın] şeyi, yani kralı."
 },
 {
  "a": 73.78,
  "b": 74.75,
  "m": "Bir gün [uykuyu aldım.]"
 },
 {
  "a": 74.78,
  "b": 76.15,
  "m": "Kapıyı açtım, [göz göze geldik.]"
 },
 {
  "a": 76.18,
  "b": 77.6,
  "m": "O dedi: \"[Kamelya bitiyor.\"]"
 },
 {
  "a": 77.68,
  "b": 79.45,
  "m": "\"Ben de [buralarda yatıyorum\"] dedi."
 },
 {
  "a": 79.52,
  "b": 82.9,
  "m": "\"Mimar bey, o kamelya [bittiğinde] seni bir ***\" dedi."
 },
 {
  "a": 82.94,
  "b": 85.2,
  "m": "\"Her adımı duyduğunda [g*tünün ağzı sızlayacak\"] dedi."
 },
 {
  "a": 85.42,
  "b": 87.65,
  "m": "Ben dedim ki: \"Cem, [düşün,] bunlar seni ***.\""
 },
 {
  "a": 87.74,
  "b": 88.85,
  "m": "Hemen [bölük komutanına] gittim."
 },
 {
  "a": 88.9,
  "b": 90.08,
  "m": "\"Komutanım\" dedim, \"bir [maruzatım] var.\""
 },
 {
  "a": 90.14,
  "b": 90.9,
  "m": "\"Gir, [ne var] Cem?\" dedi."
 },
 {
  "a": 91.0,
  "b": 93.15,
  "m": "\"Komutanım, sizin buraya yarın bir gün [misafiriniz gelecek.\"]"
 },
 {
  "a": 93.24,
  "b": 93.58,
  "m": "\"Gelecek.\""
 },
 {
  "a": 93.6,
  "b": 94.2,
  "m": "\"[Çay] isteyecek.\""
 },
 {
  "a": 94.34,
  "b": 94.9,
  "m": "\"İsteyecek, Cem.\""
 },
 {
  "a": 94.98,
  "b": 95.72,
  "m": "\"[Çorba] isteyecek.\""
 },
 {
  "a": 95.76,
  "b": 96.3,
  "m": "\"Cem, söyle.\""
 },
 {
  "a": 96.42,
  "b": 97.82,
  "m": "\"Komutanım, buraya [su getireceğiz.\"]"
 },
 {
  "a": 97.88,
  "b": 99.2,
  "m": "\"[Suyu nereden] bulup getireceksin oğlum?\" dedi."
 },
 {
  "a": 99.3,
  "b": 101.35,
  "m": "\"Siz bana bir [müsaade edin,] ben suyu bulacağım.\""
 },
 {
  "a": 101.4,
  "b": 104.1,
  "m": "Valla bir hafta geze geze geze [iki parmak suyu] buldum."
 },
 {
  "a": 104.16,
  "b": 106.8,
  "m": "\"Arkadaşlar\" dedim, \"ben bir *** yerden [bir daha ***.\"]"
 },
 {
  "a": 106.84,
  "b": 107.9,
  "m": "\"[Ne yapacağız] mimar bey?\""
 },
 {
  "a": 107.96,
  "b": 110.65,
  "m": "\"[Bir metre aşağı, yarım metre] en bırakacaksınız\" dedim."
 },
 {
  "a": 110.78,
  "b": 112.2,
  "m": "Üç günde [şu kadar] geldiler."
 },
 {
  "a": 112.28,
  "b": 113.5,
  "m": "\"Hah\" dedim, \"bu tamam, [bitmez.\"]"
 },
 {
  "a": 113.62,
  "b": 114.7,
  "m": "[Bölük komutanı] çağırmış beni."
 },
 {
  "a": 114.8,
  "b": 116.05,
  "m": "Gittim. \"[Otur bakayım]\" dedi."
 },
 {
  "a": 116.16,
  "b": 117.95,
  "m": "\"Cem\" dedi, \"seni bir [takdir ediyorum.\"]"
 },
 {
  "a": 118.08,
  "b": 119.3,
  "m": "\"Bir [imreniyorum] sana\" dedi."
 },
 {
  "a": 119.5,
  "b": 120.4,
  "m": "\"[Niye] komutanım?\" dedim."
 },
 {
  "a": 120.56,
  "b": 124.3,
  "m": "\"Koşmayayım diye [Amasya'ya su getiren Ferhat] oldun!\""
 }
];
