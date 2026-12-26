// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0,
  "b": 2.05,
  "m": "Şeytan, Allah’a bir [yemin] etmişti."
 },
 {
  "a": 2.07,
  "b": 3.94,
  "m": "Demişti ki: [“Büyüklüğüne]"
 },
 {
  "a": 3.96,
  "b": 5.56,
  "m": "ve [kudretine] yemin ederim ki,"
 },
 {
  "a": 5.58,
  "b": 8.34,
  "m": "onların ruhları [bedenlerinde] olduğu sürece"
 },
 {
  "a": 8.36,
  "b": 11.26,
  "m": "insanları [hak yoldan] saptıracağım"
 },
 {
  "a": 11.28,
  "b": 12.92,
  "m": "ve onları [günahlara] düşüreceğim.”"
 },
 {
  "a": 12.96,
  "b": 14.96,
  "m": "Allah da şeytanın yeminine karşı"
 },
 {
  "a": 14.98,
  "b": 16.1,
  "m": "[yemin etti]:"
 },
 {
  "a": 16.16,
  "b": 18.62,
  "m": "“Ben de [büyüklüğüme] ve [kudretime]"
 },
 {
  "a": 18.64,
  "b": 20.84,
  "m": "ve her şeyden [yüce] olan, yüksek olan"
 },
 {
  "a": 20.86,
  "b": 22.68,
  "m": "[makamıma] yemin ederim ki,"
 },
 {
  "a": 22.7,
  "b": 25.24,
  "m": "onlar benden [tövbe ettiği] sürece"
 },
 {
  "a": 25.26,
  "b": 26.3,
  "m": "onları [affedeceğim].”"
 },
 {
  "a": 26.32,
  "b": 28.76,
  "m": "Kardeşlerim, günahınız [okyanuslar]"
 },
 {
  "a": 28.78,
  "b": 30.9,
  "m": "kadar [çok] da olsa, [büyük] de olsa,"
 },
 {
  "a": 30.92,
  "b": 33.06,
  "m": "Allah’ın sizi [affetmesi], Allah’ın"
 },
 {
  "a": 33.08,
  "b": 35.6,
  "m": "[rahmet okyanusundan] bir damla eksiltmez."
 },
 {
  "a": 35.72,
  "b": 37.22,
  "m": "Yeter ki [tövbe edin]"
 },
 {
  "a": 37.24,
  "b": 39.1,
  "m": "ve tövbe üzere [kalmaya çalışın]."
 },
 {
  "a": 39.14,
  "b": 40.3,
  "m": "Tövbenizi mi [bozdunuz]?"
 },
 {
  "a": 40.32,
  "b": 41.6,
  "m": "[Tekrar] tövbe edin."
 },
 {
  "a": 41.62,
  "b": 43.76,
  "m": "Allah sizleri [affetmek istiyor]."
 },
 {
  "a": 43.8,
  "b": 45.6,
  "m": "Eğer affetmek [istemeseydi],"
 },
 {
  "a": 45.62,
  "b": 47.7,
  "m": "size [nefes alma] imkânı vermezdi."
 },
 {
  "a": 47.92,
  "b": 50.58,
  "m": "Günahları [bir bir], sevapları [on on],"
 },
 {
  "a": 50.6,
  "b": 52.66,
  "m": "[yüz yüz], [bin bin], [otuz bin otuz bin]"
 },
 {
  "a": 52.68,
  "b": 53.5,
  "m": "yazmazdı."
 },
 {
  "a": 53.56,
  "b": 56.3,
  "m": "Affetmek istemeseydi, sizi [helak ederdi]."
 },
 {
  "a": 56.32,
  "b": 57.6,
  "m": "Direkt [cehenneme] atardı,"
 },
 {
  "a": 57.62,
  "b": 59.1,
  "m": "ama [affetmek istiyor]."
 },
 {
  "a": 59.14,
  "b": 60.74,
  "m": "[Bin kere] tövbeni bozsan da"
 },
 {
  "a": 60.76,
  "b": 61.9,
  "m": "[“Tekrar gel”] diyor."
 },
 {
  "a": 62.04,
  "b": 63.28,
  "m": "Yine [rivayette] geçiyor:"
 },
 {
  "a": 63.3,
  "b": 65.28,
  "m": "Bir kul [günah] işlediğinde,"
 },
 {
  "a": 65.3,
  "b": 68.16,
  "m": "daha sonra Cenab-ı Hakk’a [“Beni affet”] dediğinde"
 },
 {
  "a": 68.18,
  "b": 69.98,
  "m": "Cenab-ı Hak şöyle dermiş:"
 },
 {
  "a": 70.02,
  "b": 71.18,
  "m": "“Kulum [günah] işledi."
 },
 {
  "a": 71.2,
  "b": 73.6,
  "m": "Onu [hesaba çekecek] bir Rabbi olduğunu"
 },
 {
  "a": 73.62,
  "b": 75.26,
  "m": "[bildiği halde] günah işledi."
 },
 {
  "a": 75.3,
  "b": 76.56,
  "m": "Fakat [af dilediğinde]"
 },
 {
  "a": 76.58,
  "b": 78.9,
  "m": "[affedecek] bir Rabbi olduğunu da biliyor.”"
 },
 {
  "a": 79.02,
  "b": 80.74,
  "m": "Kul bunun üzerine [tekrar] günah işledi."
 },
 {
  "a": 80.76,
  "b": 82.0,
  "m": "[“Tekrar beni affet”] dedi."
 },
 {
  "a": 82.04,
  "b": 83.82,
  "m": "Yine Cenab-ı Hak [aynı şeyi] söylüyor."
 },
 {
  "a": 83.86,
  "b": 85.64,
  "m": "O kul tekrar gitti, [günah] işledi."
 },
 {
  "a": 85.66,
  "b": 86.3,
  "m": "Yine [af diledi]."
 },
 {
  "a": 86.32,
  "b": 88.5,
  "m": "Cenab-ı Hak [yine affediyor] ve diyor ki:"
 },
 {
  "a": 88.52,
  "b": 89.9,
  "m": "“Kulum [günah] işledi."
 },
 {
  "a": 89.92,
  "b": 91.86,
  "m": "Onu [hesaba çeken] bir Rabbi olduğunu"
 },
 {
  "a": 91.88,
  "b": 93.46,
  "m": "[bildiği halde] günah işledi."
 },
 {
  "a": 93.48,
  "b": 96.1,
  "m": "Fakat onu [affedecek] bir Rabbi olduğunu da biliyor."
 },
 {
  "a": 96.16,
  "b": 97.92,
  "m": "Git kulum, [seni affettim]."
 },
 {
  "a": 97.94,
  "b": 99.94,
  "m": "Senin [bütün günahlarını] bağışlıyorum” diyor."
 },
 {
  "a": 99.98,
  "b": 101.54,
  "m": "Böyle [cömert] bir Rabbimiz var."
 },
 {
  "a": 101.58,
  "b": 104.0,
  "m": "Niye kendimizi O’na [sevdirmeye] çalışmayalım ki?"
 },
 {
  "a": 104.02,
  "b": 105.54,
  "m": "Ama [dikkat edelim], sakın"
 },
 {
  "a": 105.56,
  "b": 107.0,
  "m": "[âyette] geçtiği üzere"
 },
 {
  "a": 107.02,
  "b": 110.12,
  "m": "şeytan bizleri Allah’ın [rahmetiyle kandırmasın]."
 },
 {
  "a": 110.14,
  "b": 112.6,
  "m": "Çünkü belki de cehenneme gidenlerin [büyük bir kısmı],"
 },
 {
  "a": 112.62,
  "b": 114.42,
  "m": "[“Nasıl olsa Allah affeder”] diyerek"
 },
 {
  "a": 114.44,
  "b": 115.48,
  "m": "günahlara girmiş,"
 },
 {
  "a": 115.5,
  "b": 117.3,
  "m": "fakat sonra [tövbe etmemişlerdi]."
 },
 {
  "a": 117.34,
  "b": 119.16,
  "m": "Rabbim, [bilerek bilmeyerek] işlediğimiz"
 },
 {
  "a": 119.18,
  "b": 121.24,
  "m": "bütün günahlarımızı [affetsin]"
 },
 {
  "a": 121.26,
  "b": 123.2,
  "m": "ve bizi [istikamet] üzere eylesin."
 }
];
