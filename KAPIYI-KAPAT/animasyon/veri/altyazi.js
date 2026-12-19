// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.2,
  "m": "Belli bir yaştan sonra erkek çocuk varsa,"
 },
 {
  "a": 2.2,
  "b": 4.2,
  "m": "tabii ki [kendi odasına çekiliyor.]"
 },
 {
  "a": 4.3,
  "b": 6.2,
  "m": "Her an, her saniye [bir şey soruyorsun.]"
 },
 {
  "a": 6.3,
  "b": 7.85,
  "m": "Okuldan çıkıyor: [\"Okul nasıl geçti?\"]"
 },
 {
  "a": 7.86,
  "b": 9.95,
  "m": "Maçtan çıkıyor: [\"Nasıl geçti maç senin için?\"]"
 },
 {
  "a": 10.05,
  "b": 11.5,
  "m": "Adama [sürekli bir şey soruyorsun.]"
 },
 {
  "a": 11.52,
  "b": 13.3,
  "m": "O da odasına gelip [kapısını kapatıyor.]"
 },
 {
  "a": 13.3,
  "b": 15.76,
  "m": "\"Soru sorulmasın diye [kendi alanını belirliyor\"] dediler."
 },
 {
  "a": 15.78,
  "b": 16.9,
  "m": "\"Bunda [bir problem yok\"] dediler."
 },
 {
  "a": 16.92,
  "b": 18.1,
  "m": "Ama [karıma bunu anlatamıyorum.]"
 },
 {
  "a": 18.16,
  "b": 19.4,
  "m": "[Hep birlikte olalım] istiyor."
 },
 {
  "a": 19.42,
  "b": 21.36,
  "m": "Eskisi gibi [mıç mıç mıç,] burada olalım istiyor."
 },
 {
  "a": 21.4,
  "b": 22.95,
  "m": "Çok [aşkından ölüyor] ya çocuk için."
 },
 {
  "a": 23.04,
  "b": 24.05,
  "m": "Yemek yiyoruz böyle."
 },
 {
  "a": 24.16,
  "b": 26.15,
  "m": "O da almış [tepsisini] gitmiş abi,"
 },
 {
  "a": 26.15,
  "b": 28.05,
  "m": "odasında [bilgisayar başında] yemek yiyor."
 },
 {
  "a": 28.08,
  "b": 29.5,
  "m": "Diyor ki: [\"Bak, gördün mü?\"]"
 },
 {
  "a": 29.9,
  "b": 31.15,
  "m": "\"Gene odasında [yemek yiyor.]\""
 },
 {
  "a": 31.2,
  "b": 33.2,
  "m": "\"Sen bir baba olarak [buna hiçbir şey söyleme.]\""
 },
 {
  "a": 33.8,
  "b": 36.25,
  "m": "Biz böyle sende bir [dın dın dın] diye yemek yiyoruz."
 },
 {
  "a": 36.5,
  "b": 38.95,
  "m": "Ben [dın dın dın'la da kırılıyorum] bu arada, ayrı mesele."
 },
 {
  "a": 39.3,
  "b": 40.98,
  "m": "\"[Çok istiyorsan] söyleyeyim\" diyorum."
 },
 {
  "a": 41.1,
  "b": 43.25,
  "m": "\"Senin kendin [istemen lazım,] ben istemiyorum.\""
 },
 {
  "a": 43.8,
  "b": 46.7,
  "m": "\"Sana diyor, buna diyor, [hiçbir zaman anlatamıyorum ki zaten\"] diyor yani."
 },
 {
  "a": 46.72,
  "b": 50.55,
  "m": "\"Sen sadece [benim istediğim için] bir şey yaparsan, onu ben artık istemiyorum.\""
 },
 {
  "a": 50.76,
  "b": 52.62,
  "m": "\"O yüzden sen [benim istemediğim] bir şey yapıyorsun.\""
 },
 {
  "a": 52.7,
  "b": 53.45,
  "m": "[Anlatabiliyor muyum?]"
 },
 {
  "a": 53.6,
  "b": 55.25,
  "m": "[Anlatamıyorsun] ***, anlatamıyorsun."
 },
 {
  "a": 56.25,
  "b": 56.95,
  "m": "Anlamıyorum yani."
 },
 {
  "a": 57.3,
  "b": 59.8,
  "m": "Ne yapayım ben şimdi, [çağırayım mı, çağırmayayım mı?]"
 },
 {
  "a": 60.0,
  "b": 61.0,
  "m": "Ne istiyorsan söyle ben de."
 },
 {
  "a": 61.5,
  "b": 63.45,
  "m": "\"[Çok istiyorsan sen git,]\" dedim, \"söyle.\""
 },
 {
  "a": 63.6,
  "b": 64.42,
  "m": "[\"Söylerim\"] diyor."
 },
 {
  "a": 64.5,
  "b": 65.95,
  "m": "Bak, [bu kadar sinirli] kadın."
 },
 {
  "a": 66.0,
  "b": 67.2,
  "m": "[Tık tık tık.]"
 },
 {
  "a": 68.0,
  "b": 68.75,
  "m": "\"[Oğluşum.]\""
 },
 {
  "a": 70.15,
  "b": 71.85,
  "m": "\"Babanla [yemek yiyoruz.]\""
 },
 {
  "a": 72.2,
  "b": 75.15,
  "m": "\"Sen de gelmek istemiyorsun, [istemezsin.]\""
 },
 {
  "a": 75.3,
  "b": 76.0,
  "m": "\"Tamam.\""
 },
 {
  "a": 76.28,
  "b": 76.75,
  "m": "\"[Anne.]\""
 },
 {
  "a": 78.08,
  "b": 79.3,
  "m": "\"[Kapıyı kapat.]\""
 },
 {
  "a": 80.05,
  "b": 83.55,
  "m": "Böyle [kendi yüzüne kapıyı kapatıyor] kadın, zavallı böyle."
 },
 {
  "a": 83.68,
  "b": 86.6,
  "m": "Sonra böyle [gözyaşlarını silerek] benim yanıma gelmiş."
 },
 {
  "a": 86.76,
  "b": 88.68,
  "m": "Diyor ki: \"Bak, [sana bir şey söyleyeceğim.]"
 },
 {
  "a": 88.7,
  "b": 90.0,
  "m": "Bu çocuğun [özgürlüğe ihtiyacı var.]"
 },
 {
  "a": 90.0,
  "b": 91.65,
  "m": "Bunu ona [vereceksin,] tamam mı?\""
 },
 {
  "a": 92.0,
  "b": 93.2,
  "m": "[Bu nedir oğlum ya?]"
 },
 {
  "a": 93.45,
  "b": 95.05,
  "m": "Öyle de dönüyor [bana giriyor,]"
 },
 {
  "a": 95.06,
  "b": 96.8,
  "m": "böyle de dönüyor [bana giriyor] kardeşim. Görüşürüz."
 }
];
