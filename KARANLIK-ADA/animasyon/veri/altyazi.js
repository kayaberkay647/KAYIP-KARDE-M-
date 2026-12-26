// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.0,
  "m": "Bir [kaptan], mürettebatıyla birlikte"
 },
 {
  "a": 2.01,
  "b": 3.72,
  "m": "bir gemide seyahat ediyordu."
 },
 {
  "a": 3.74,
  "b": 5.19,
  "m": "Şiddetli bir yağmurla beraber"
 },
 {
  "a": 5.2,
  "b": 6.7,
  "m": "bir [fırtınaya] rast gelince,"
 },
 {
  "a": 6.72,
  "b": 8.85,
  "m": "buldukları bir adaya sığındılar."
 },
 {
  "a": 8.88,
  "b": 9.95,
  "m": "Ateş yakamıyorlardı"
 },
 {
  "a": 9.97,
  "b": 12.62,
  "m": "ve [zifiri karanlık] vardı. Göz gözü görmüyordu."
 },
 {
  "a": 12.66,
  "b": 15.14,
  "m": "Kaptan, mürettebatına şöyle bir [emir] verdi."
 },
 {
  "a": 15.16,
  "b": 17.78,
  "m": "Dedi ki: “Herkes kendine bir [çuval] alsın"
 },
 {
  "a": 17.8,
  "b": 20.82,
  "m": "ve adadan toplayabildiği kadar [taş] toplasın.”"
 },
 {
  "a": 20.84,
  "b": 23.4,
  "m": "Mürettebat bu emri alınca [üç gruba] ayrıldılar."
 },
 {
  "a": 23.42,
  "b": 25.2,
  "m": "[Birinci grup] dedi ki: “Çok yorgunuz,"
 },
 {
  "a": 25.22,
  "b": 26.76,
  "m": "böyle bir şeyle uğraşamayız.”"
 },
 {
  "a": 26.78,
  "b": 28.32,
  "m": "Ve bir kenara çekilip [uyudular]."
 },
 {
  "a": 28.34,
  "b": 29.55,
  "m": "[İkinci grup] dedi ki:"
 },
 {
  "a": 29.56,
  "b": 31.32,
  "m": "“Kaptanımızın bir bildiği vardır."
 },
 {
  "a": 31.34,
  "b": 32.67,
  "m": "Biraz taş toplayalım fakat"
 },
 {
  "a": 32.68,
  "b": 34.5,
  "m": "biz de çok yorgunuz, sonra yatarız.”"
 },
 {
  "a": 34.56,
  "b": 36.12,
  "m": "[Üç-beş taş] topladıktan sonra"
 },
 {
  "a": 36.13,
  "b": 38.22,
  "m": "onlar da uykuya çekildiler."
 },
 {
  "a": 38.24,
  "b": 41.58,
  "m": "[Üçüncü grupsa]: “Kaptanımız hikmetli bir insandır."
 },
 {
  "a": 41.6,
  "b": 44.56,
  "m": "Eğer o ‘toplayın’ dediyse, onun emrine uymak"
 },
 {
  "a": 44.57,
  "b": 46.58,
  "m": "bizim [sadakatimizin] gereğidir” dediler"
 },
 {
  "a": 46.6,
  "b": 49.12,
  "m": "ve çuvallarına [taşları doldurdular]."
 },
 {
  "a": 49.14,
  "b": 51.26,
  "m": "Gün aydınlanmadan evvel kaptan,"
 },
 {
  "a": 51.28,
  "b": 53.44,
  "m": "tekrar [gemiye] dönülmesini emretti."
 },
 {
  "a": 53.46,
  "b": 55.22,
  "m": "Gemiye döndüler, yola çıktılar."
 },
 {
  "a": 55.24,
  "b": 58.24,
  "m": "Güneş doğduktan sonra, her taraf aydınlanınca"
 },
 {
  "a": 58.25,
  "b": 61.26,
  "m": "kaptan dedi ki: “Herkes kendi [çuvalına] baksın.”"
 },
 {
  "a": 61.28,
  "b": 64.3,
  "m": "Herkes kendi çuvalını açınca bir de ne görsün?"
 },
 {
  "a": 64.32,
  "b": 66.42,
  "m": "Çuvallar [altınla] dolmuştu."
 },
 {
  "a": 66.44,
  "b": 69.38,
  "m": "[Üçüncü gruptakiler] bayram ettiler, çok sevindiler."
 },
 {
  "a": 69.4,
  "b": 70.79,
  "m": "“İyi ki kaptanımızın emrine"
 },
 {
  "a": 70.8,
  "b": 72.94,
  "m": "itaat etmişiz, [sadakat] göstermişiz."
 },
 {
  "a": 72.96,
  "b": 74.39,
  "m": "Gerçi az bir şey yorulduk ama"
 },
 {
  "a": 74.4,
  "b": 76.32,
  "m": "kesinlikle buna [değdi]” dediler."
 },
 {
  "a": 76.34,
  "b": 79.02,
  "m": "[İkinci gruptakilerse] dövünmeye başladı:"
 },
 {
  "a": 79.04,
  "b": 82.12,
  "m": "“Ah [keşke] kaptanın sözünü daha çok dinleseydik,"
 },
 {
  "a": 82.13,
  "b": 83.83,
  "m": "daha çok altın toplasaydık."
 },
 {
  "a": 83.84,
  "b": 85.78,
  "m": "Boşa geçirmişiz zamanımızı” dediler."
 },
 {
  "a": 85.8,
  "b": 87.81,
  "m": "[İlk gruptakilerse] kendilerini"
 },
 {
  "a": 87.82,
  "b": 89.88,
  "m": "helak edecek derecede üzüldüler."
 },
 {
  "a": 89.9,
  "b": 93.14,
  "m": "“Nasıl oldu da biz [nefsimize], rahatımıza düştük,"
 },
 {
  "a": 93.16,
  "b": 95.78,
  "m": "uykuya yenik düştük, [hüsrana] uğradık,"
 },
 {
  "a": 95.8,
  "b": 97.8,
  "m": "iflas edenlerden olduk” dediler."
 },
 {
  "a": 97.82,
  "b": 99.68,
  "m": "İşte [bizler] de bir geminin"
 },
 {
  "a": 99.7,
  "b": 102.74,
  "m": "içinde, [zaman nehrinde] yolculuk yapıyoruz."
 },
 {
  "a": 102.76,
  "b": 105.8,
  "m": "Hayatın fırtınalarından bir [adaya] sığındık."
 },
 {
  "a": 105.82,
  "b": 107.84,
  "m": "Bu adanın adı: [Üç Aylar]."
 },
 {
  "a": 107.86,
  "b": 108.85,
  "m": "Ve kaptanımız olan"
 },
 {
  "a": 108.86,
  "b": 111.1,
  "m": "[Peygamber Efendimiz] (a.s.m.) diyor ki:"
 },
 {
  "a": 111.12,
  "b": 113.36,
  "m": "“Çuvallarınıza toplayabildiğiniz kadar"
 },
 {
  "a": 113.38,
  "b": 116.26,
  "m": "[namaz] altınından, [oruç] yakutundan,"
 },
 {
  "a": 116.28,
  "b": 119.36,
  "m": "[infak] elmasından, [ilim] mücevherinden,"
 },
 {
  "a": 119.38,
  "b": 120.69,
  "m": "[sohbet] incilerinden,"
 },
 {
  "a": 120.7,
  "b": 122.64,
  "m": "doldurabildiğinizi doldurun” dedi."
 },
 {
  "a": 122.66,
  "b": 124.98,
  "m": "Kimimiz [nefsine] mağlup düşecek"
 },
 {
  "a": 125.0,
  "b": 127.52,
  "m": "ve çuvalı [boş] bir şekilde ahirete gidince"
 },
 {
  "a": 127.54,
  "b": 129.64,
  "m": "inanılmaz bir pişmanlık yaşayacak."
 },
 {
  "a": 129.66,
  "b": 131.01,
  "m": "Ahirete gittiği zaman:"
 },
 {
  "a": 131.02,
  "b": 133.26,
  "m": "“[Keşke] daha fazla sadaka verseydim,"
 },
 {
  "a": 133.28,
  "b": 135.28,
  "m": "keşke daha fazla [namaz] kılsaydım,"
 },
 {
  "a": 135.3,
  "b": 137.03,
  "m": "keşke daha fazla [Kur’an] okusaydım,"
 },
 {
  "a": 137.04,
  "b": 138.14,
  "m": "salavat getirseydim,"
 },
 {
  "a": 138.16,
  "b": 140.92,
  "m": "[ilim] sohbetine gitseydim, ilimle meşgul olsaydım,"
 },
 {
  "a": 140.94,
  "b": 143.56,
  "m": "imanımı kuvvetlendirseydim; [boşa] geçirmişim."
 },
 {
  "a": 143.57,
  "b": 144.98,
  "m": "Keşke daha fazla yapsaydım."
 },
 {
  "a": 145.0,
  "b": 147.72,
  "m": "[Ebedî hayatım] için ne kadar az yatırım yapmışım”"
 },
 {
  "a": 147.73,
  "b": 149.3,
  "m": "diye dövünecek, kahredecek."
 },
 {
  "a": 149.32,
  "b": 151.4,
  "m": "Kimisi de Rabbine [hamd] edecek:"
 },
 {
  "a": 151.42,
  "b": 153.31,
  "m": "“[Elhamdülillah] ki ben Peygamber"
 },
 {
  "a": 153.32,
  "b": 155.84,
  "m": "Efendimiz (a.s.m.)’ın sözünü dinledim"
 },
 {
  "a": 155.86,
  "b": 157.4,
  "m": "ve [çuvallarımı] doldurdum."
 },
 {
  "a": 157.42,
  "b": 159.8,
  "m": "Yapabildiğim kadar, maksimum gayretle"
 },
 {
  "a": 159.82,
  "b": 161.94,
  "m": "Allah’ın [rızasını] kazanacak işler yaptım."
 },
 {
  "a": 161.96,
  "b": 165.2,
  "m": "Elhamdülillah, şimdi hizmet bitti, [ücret vakti].”"
 },
 {
  "a": 165.22,
  "b": 167.44,
  "m": "Rabbim [üç ayları] en iyi şekilde"
 },
 {
  "a": 167.45,
  "b": 169.4,
  "m": "değerlendirmeyi bizlere nasip etsin."
 },
 {
  "a": 169.42,
  "b": 172.76,
  "m": "Şu üç aylarda [affedilmiş] olanların"
 },
 {
  "a": 172.77,
  "b": 175.28,
  "m": "zümresine dahil olacak işler yapmayı,"
 },
 {
  "a": 175.3,
  "b": 177.18,
  "m": "[tövbeler] etmeyi, ibadetler"
 },
 {
  "a": 177.19,
  "b": 178.9,
  "m": "yapmayı bizlere nasip etsin."
 }
];
