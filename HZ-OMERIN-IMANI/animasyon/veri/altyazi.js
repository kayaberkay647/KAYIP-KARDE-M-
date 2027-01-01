// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Mekke'de", 0.0, 0.54], ["sürekli", 0.54, 0.88], ["zehir", 0.88, 1.26], ["üreten", 1.26, 1.54], ["bir", 1.54, 1.72], ["meclis", 1.72, 2.26], ["var.", 2.26, 2.4], ["Onun", 2.54, 2.74], ["ismi", 2.74, 2.98], ["Dârünnedve.", 2.98, 3.66], ["Dârünnedve'de", 3.66, 4.48], ["de", 4.48, 4.53], ["konuşuluyor:", 4.48, 5.08], ["“Artık", 5.08, 5.6], ["Muhammed'in", 5.6, 6.42], ["aleyhissalâtü", 6.42, 6.88], ["vesselâm", 6.88, 7.2], ["öldürülmesi", 7.2, 7.68], ["lazım”", 7.68, 7.88], ["deniyor.", 7.88, 8.3], ["Ve", 8.42, 8.58], ["bu", 8.58, 8.7], ["vazife", 8.7, 8.98], ["kime", 8.98, 9.2], ["düşüyor?", 9.2, 9.54], ["Hazreti", 9.64, 10.0], ["Ömer'e", 10.0, 10.24], ["düşüyor.", 10.24, 10.46], ["Hazreti", 10.6, 11.02], ["Ömer", 11.02, 11.2], ["Efendimiz", 11.2, 11.5], ["kılıcını", 11.5, 12.72], ["kuşanıyor", 12.72, 13.14], ["ve", 13.14, 13.82], ["Resûlullah", 13.82, 14.86], ["aleyhisselâm'ı", 14.86, 15.34], ["öldürmek", 15.34, 15.66], ["için", 15.66, 15.8], ["yola", 15.8, 15.96], ["çıkıyor.", 15.96, 16.28], ["Yolda", 16.42, 16.86], ["bir", 16.86, 16.94], ["akrabasıyla", 16.94, 17.44], ["denk", 17.44, 17.64], ["geliyor:", 17.64, 17.86], ["Nuaym", 17.86, 18.26], ["bin", 18.26, 18.38], ["Abdullah.", 18.38, 18.6], ["Onun,", 19.26, 19.56], ["Efendimiz", 19.56, 21.02], ["aleyhisselâmı", 21.02, 21.66], ["öldürmeye", 21.66, 22.16], ["gideceğini", 22.16, 22.6], ["bilince,", 22.6, 22.96], ["onun", 22.96, 23.52], ["yolundan", 23.52, 24.0], ["çevirmek", 24.0, 24.36], ["için", 24.36, 24.46], ["diyor", 24.46, 24.6], ["ki:", 24.6, 24.74], ["“Ey", 24.74, 24.98], ["Ömer,", 24.98, 25.4], ["sen", 25.46, 26.42], ["önce", 26.42, 27.08], ["kız", 27.08, 28.22], ["kardeşin", 28.22, 28.82], ["olan", 28.82, 28.98], ["Fatma", 28.98, 30.04], ["binti", 30.04, 30.4], ["Hattab'a", 30.4, 31.24], ["ve", 31.24, 32.38], ["enişten", 32.38, 32.9], ["olan", 32.9, 33.14], ["Said", 33.14, 33.98], ["bin", 33.98, 34.18], ["Zeyd'e", 34.18, 34.55], ["bak.", 34.55, 34.78], ["Onların", 34.78, 36.02], ["iman", 36.02, 36.38], ["ettiğinden", 36.38, 36.7], ["haberin", 36.7, 37.06], ["var", 37.06, 37.18], ["mı?”", 37.18, 37.28], ["deyince", 37.28, 37.5], ["Hazreti", 37.5, 37.82], ["Ömer", 37.82, 38.0], ["o", 38.0, 38.14], ["öfkeyle", 38.14, 38.52], ["hemen", 38.52, 38.72], ["yolunu", 38.72, 39.08], ["değiştiriyor.", 39.08, 39.5], ["Kız", 39.54, 39.64], ["kardeşinin", 39.64, 40.12], ["evine", 40.12, 40.5], ["gidiyor.", 40.5, 40.76], ["Tam", 40.9, 41.28], ["evine", 41.28, 41.76], ["varacakken,", 41.76, 42.4], ["içeride", 42.4, 43.22], ["onlara", 43.22, 43.58], ["muallimlik", 43.58, 44.08], ["yapan", 44.08, 44.3], ["birisi", 44.3, 44.6], ["var:", 44.6, 44.74], ["Habbab", 44.84, 45.3], ["bin", 45.3, 45.52], ["Eret.", 45.52, 45.72], ["O", 45.84, 46.4], ["esnada", 46.4, 46.72], ["ne", 46.72, 46.9], ["okuyor", 46.9, 47.1], ["içeride?", 47.1, 47.44], ["Tâhâ", 47.58, 48.22], ["sûresinden", 48.22, 48.8], ["ayetler", 48.8, 49.2], ["okuyor.", 49.2, 49.46], ["Hazreti", 49.72, 50.4], ["Ömer", 50.4, 50.64], ["bunu", 50.64, 50.84], ["işitip", 50.84, 51.32], ["vurarak", 51.32, 51.88], ["kapıya", 51.88, 52.22], ["giriyor.", 52.22, 52.6], ["Hazreti", 52.61, 53.74], ["Ömer'in", 53.74, 54.08], ["girdiğini", 54.08, 54.68], ["işiten", 54.68, 55.08], ["Habbab", 55.08, 56.14], ["orada", 56.14, 56.54], ["saklanıyor.", 56.54, 57.1], ["Yapacakları", 57.11, 58.08], ["ortada", 58.08, 58.4], ["ve", 58.4, 58.54], ["belli.", 58.54, 58.74], ["Bunun", 58.74, 59.28], ["üzerine", 59.28, 59.68], ["Hazreti", 59.68, 60.12], ["Ömer", 60.12, 60.32], ["giriyor.", 60.32, 60.64], ["Tek", 60.64, 60.9], ["eliyle", 60.9, 61.3], ["deveyi", 61.3, 61.64], ["yatıran", 61.64, 61.98], ["bir", 61.98, 62.1], ["adam", 62.1, 62.26], ["düşünün.", 62.26, 62.7], ["Bir", 62.73, 63.44], ["yumruk", 63.44, 63.96], ["ile", 63.96, 64.18], ["hem", 64.18, 64.58], ["kız", 64.58, 64.84], ["kardeşini", 64.84, 65.38], ["hem", 65.38, 65.5], ["eniştesi", 65.5, 66.08], ["Said'i", 66.08, 66.46], ["kanlar", 66.46, 66.9], ["içerisinde", 66.9, 67.34], ["bırakıyor.", 67.34, 67.68], ["O", 67.69, 68.46], ["kan", 68.46, 68.72], ["akınca,", 68.72, 69.34], ["Hazreti", 69.36, 70.66], ["Ömer'in", 70.66, 71.02], ["de", 71.02, 71.12], ["o", 71.12, 71.24], ["kanı", 71.24, 71.52], ["görüp", 71.52, 71.82], ["yüreği", 71.82, 72.6], ["yumuşamaya", 72.6, 73.16], ["başlıyor.", 73.16, 73.54], ["“Siz", 73.56, 74.52], ["ne", 74.52, 74.72], ["okuyordunuz?”", 74.72, 75.28], ["diyor.", 75.28, 75.52], ["“Biz", 75.52, 75.72], ["Kur'an", 75.72, 76.04], ["okuyorduk”", 76.04, 76.4], ["diyor.", 76.4, 76.6], ["“Getirin,", 76.63, 77.68], ["ben", 77.68, 77.84], ["de", 77.84, 77.98], ["bakacağım”", 77.98, 78.36], ["deyince", 78.36, 78.7], ["kardeşi", 78.71, 79.96], ["Fatma", 79.96, 80.32], ["binti", 80.32, 80.66], ["Hattab", 80.66, 81.0], ["“Hayır,", 81.0, 81.5], ["getirmem,", 81.5, 81.96], ["sen", 81.96, 82.08], ["yırtarsın”", 82.08, 82.6], ["diyor.", 82.6, 82.76], ["Söz", 82.9, 83.46], ["veriyor", 83.46, 83.72], ["yırtmayacağına.", 83.72, 84.46], ["Bu", 84.58, 85.0], ["sefer", 85.0, 85.16], ["kardeşi", 85.16, 85.56], ["Fatma", 85.56, 85.76], ["ne", 85.76, 85.86], ["diyor", 85.86, 86.02], ["biliyor", 86.02, 86.14], ["musunuz?", 86.14, 86.46], ["“O", 86.54, 87.1], ["zaman", 87.1, 87.32], ["git,", 87.32, 87.52], ["önce", 87.52, 87.66], ["temizlen”", 87.66, 88.14], ["diyor.", 88.14, 88.28], ["İşte", 88.36, 88.52], ["buradaki", 88.52, 88.88], ["ardından", 88.88, 90.04], ["Hazreti", 90.04, 90.62], ["Ömer", 90.62, 90.78], ["Kur'an'ı", 90.78, 91.18], ["eline", 91.18, 91.46], ["alırken", 91.46, 91.94], ["içeriden", 91.96, 92.6], ["kim", 92.6, 92.74], ["çıkıyor?", 92.74, 93.1], ["Habbab", 93.58, 94.14], ["bin", 94.14, 94.28], ["Eret", 94.28, 94.54], ["çıkıyor.", 94.54, 94.9], ["“Ey", 94.98, 95.16], ["Ömer,", 95.16, 95.5], ["vallahi", 95.5, 96.42], ["ben", 96.42, 96.88], ["Resûlullah'ın", 96.88, 97.72], ["senin", 97.74, 98.28], ["için", 98.28, 98.56], ["dua", 98.56, 98.86], ["ettiğini", 98.86, 99.24], ["işittim”", 99.24, 99.56], ["diyor.", 99.56, 99.7], ["Orada", 99.8, 100.2], ["zaten", 100.2, 100.52], ["ilk", 100.52, 101.36], ["yarayı", 101.36, 101.74], ["alan,", 101.74, 101.92], ["eriyen", 101.92, 102.4], ["Hazreti", 102.42, 102.76], ["Ömer", 102.76, 102.96], ["tamamen", 102.96, 103.52], ["eriyor.", 103.52, 103.74], ["“Söylesene,", 104.36, 104.92], ["nerede", 104.92, 105.18], ["Resûlullah?”", 105.18, 105.76], ["diyor.", 105.76, 105.94], ["“Beni", 106.08, 106.28], ["götür", 106.28, 106.6], ["ona”", 106.6, 106.7], ["deyince", 106.7, 107.06], ["alıyor", 107.08, 107.92], ["onu,", 107.92, 108.28], ["Dârülerkam'a", 108.28, 109.38], ["götürüyor.", 109.38, 109.72], ["Allah", 109.74, 110.14], ["Resûlü", 110.14, 110.46], ["aleyhisselâm", 110.46, 110.82], ["Dârülerkam'da.", 110.82, 111.73], ["O", 111.73, 111.81], ["esnada", 111.81, 112.26], ["kapıda", 112.26, 112.58], ["birisi", 112.58, 112.88], ["var.", 112.88, 113.04], ["Dârülerkam'ın", 113.18, 114.02], ["kapısında", 114.02, 114.38], ["kim", 114.46, 114.6], ["var", 114.6, 114.72], ["biliyor", 114.72, 114.86], ["musunuz?", 114.86, 115.2], ["Bilal", 115.72, 116.22], ["bin", 116.22, 116.32], ["Rebah", 116.32, 116.6], ["var.", 116.6, 116.78], ["Bir", 116.88, 117.28], ["bakıyor", 117.28, 117.6], ["ki", 117.6, 117.72], ["kim", 117.72, 117.9], ["geliyor?", 117.9, 118.14], ["“Ömer", 118.78, 119.28], ["geliyor,", 119.28, 119.54], ["Ömer!”", 119.54, 119.88], ["İçeri", 120.22, 120.72], ["koşuyor", 120.72, 121.18], ["can", 121.18, 121.3], ["havliyle.", 121.3, 121.72], ["“Görmüyor", 122.54, 123.04], ["musunuz,", 123.04, 123.4], ["Ömer", 123.58, 123.88], ["geliyor!”", 123.88, 124.1], ["diyor.", 124.1, 124.34], ["Ama", 124.68, 125.18], ["içeride", 125.18, 125.52], ["bir", 125.52, 125.66], ["dev", 125.66, 125.88], ["daha", 125.88, 126.08], ["var.", 126.08, 126.2], ["Kim", 126.32, 126.5], ["var?", 126.5, 126.64], ["Hazreti", 127.54, 128.04], ["Hamza.", 128.04, 128.32], ["“Endişe", 129.38, 129.88], ["etmeyin.", 129.88, 130.32], ["O", 130.34, 130.42], ["Ömer", 130.42, 130.7], ["ise", 130.7, 130.88], ["ben", 130.88, 131.58], ["de", 131.58, 131.82], ["Hamza'yım”", 131.82, 132.28], ["diyor.", 132.28, 132.42], ["“Açın", 132.48, 132.92], ["kapıyı”", 132.92, 133.26], ["diyor.", 133.26, 133.46], ["Hazreti", 134.1, 134.6], ["Ömer", 134.6, 134.86], ["içeri", 134.86, 135.2], ["girdikten", 135.2, 135.64], ["sonra", 135.64, 135.94], ["Efendimiz", 135.95, 136.7], ["aleyhisselâm", 136.7, 137.26], ["daha", 137.26, 137.4], ["önce", 137.4, 137.54], ["pek", 137.54, 137.78], ["yapmadığı", 137.78, 138.16], ["bir", 138.16, 138.24], ["şeyi", 138.24, 138.36], ["Hazreti", 138.37, 138.68], ["Ömer", 138.68, 138.86], ["için", 138.86, 138.98], ["yapıyor.", 138.98, 139.2], ["Yakasından", 139.72, 140.2], ["yapışıyor:", 140.2, 140.7], ["“Söylesene,", 141.44, 142.2], ["artık", 142.2, 142.34], ["iman", 142.34, 142.8], ["etmeyecek", 142.8, 143.26], ["misin?”", 143.26, 143.4], ["Hazreti", 143.86, 144.62], ["Ömer", 144.62, 144.84], ["orada", 144.84, 145.02], ["şehadet", 145.02, 145.54], ["cümlesine", 145.54, 145.92], ["geldi.", 145.92, 146.14], ["Ve", 146.32, 146.43], ["ileride", 146.43, 146.8], ["diyecek", 146.8, 147.1], ["ki:", 147.1, 147.28], ["“Orada", 147.28, 147.76], ["Resûlullah", 147.76, 148.22], ["aleyhisselâm", 148.22, 148.62], ["beni", 148.62, 148.8], ["salladıkça", 148.8, 149.52], ["imanın", 149.54, 150.54], ["sineme", 150.54, 151.18], ["yerleştiğini", 151.18, 151.92], ["hissettim”", 151.92, 152.32], ["diyecek.", 152.32, 152.64], ["Artık", 152.9, 153.66], ["Efendimizin", 153.66, 154.26], ["arkasında", 154.26, 155.04], ["bir", 155.04, 155.7], ["Hamza'sı,", 155.7, 156.44], ["bir", 156.44, 157.1], ["de", 157.1, 157.3], ["Ömer'i", 157.3, 157.78], ["var.", 157.78, 157.86], ["Hazreti", 158.04, 158.58], ["Hamza", 158.58, 158.78], ["kapının", 158.78, 159.14], ["arkasında,", 159.14, 159.6], ["“Bırakın,", 159.62, 160.06], ["o", 160.06, 160.24], ["Ömer'se", 160.24, 160.68], ["ben", 160.68, 160.8], ["de", 160.8, 160.98], ["Hamza'yım”", 160.98, 161.4], ["dediği", 161.42, 161.72], ["cümle", 161.72, 162.06], ["esnasında", 162.06, 162.68], ["daha", 162.68, 163.32], ["iman", 163.32, 163.78], ["edişinin", 163.78, 164.14], ["üçüncü", 164.14, 164.78], ["günüdür,", 164.78, 165.12], ["biliyor", 165.12, 165.5], ["musunuz?", 165.5, 166.04], ["Allah", 166.06, 166.34], ["Allah!", 166.34, 166.52], ["İman", 166.54, 167.42], ["edişinin,", 167.42, 167.82], ["inanışının", 167.96, 168.64], ["üçüncü", 168.64, 169.18], ["gününde", 169.18, 169.5], ["canını", 169.52, 170.56], ["feda", 170.56, 170.88], ["edebilecek", 170.88, 171.3], ["kadar", 171.3, 171.48], ["nasıl", 171.5, 172.1], ["böyle", 172.1, 172.32], ["sağlam", 172.32, 172.72], ["durabiliyorlar?", 172.72, 173.24], ["Bunun", 173.65, 173.98], ["tek", 173.98, 174.28], ["bir", 174.28, 174.46], ["kelimesi:", 174.46, 174.86], ["samimiyet.", 174.86, 175.2], ["Başka", 175.22, 175.44], ["hiçbir", 175.44, 175.66], ["açıklaması", 175.66, 176.24], ["yok.", 176.24, 176.38]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.45,
  "m": "Mekke'de sürekli [zehir üreten] bir meclis var."
 },
 {
  "a": 2.5,
  "b": 3.6,
  "m": "Onun ismi [Dârünnedve.]"
 },
 {
  "a": 3.62,
  "b": 5.07,
  "m": "Dârünnedve'de de konuşuluyor:"
 },
 {
  "a": 5.08,
  "b": 7.19,
  "m": "“Artık Muhammed'in [aleyhissalâtü vesselâm]"
 },
 {
  "a": 7.2,
  "b": 8.35,
  "m": "[öldürülmesi lazım]” deniyor."
 },
 {
  "a": 8.4,
  "b": 10.5,
  "m": "Ve bu vazife kime düşüyor? [Hazreti Ömer'e] düşüyor."
 },
 {
  "a": 10.58,
  "b": 13.13,
  "m": "Hazreti Ömer Efendimiz [kılıcını] kuşanıyor"
 },
 {
  "a": 13.14,
  "b": 16.35,
  "m": "ve Resûlullah aleyhisselâm'ı [öldürmek için] yola çıkıyor."
 },
 {
  "a": 16.4,
  "b": 18.65,
  "m": "Yolda bir akrabasıyla denk geliyor: [Nuaym bin Abdullah.]"
 },
 {
  "a": 19.2,
  "b": 22.95,
  "m": "Onun, Efendimiz aleyhisselâmı öldürmeye [gideceğini bilince,]"
 },
 {
  "a": 22.96,
  "b": 24.73,
  "m": "onun [yolundan çevirmek] için diyor ki:"
 },
 {
  "a": 24.74,
  "b": 28.97,
  "m": "“[Ey Ömer,] sen önce kız kardeşin olan"
 },
 {
  "a": 28.98,
  "b": 31.23,
  "m": "[Fatma binti Hattab'a]"
 },
 {
  "a": 31.24,
  "b": 34.77,
  "m": "ve enişten olan [Said bin Zeyd'e] bak."
 },
 {
  "a": 34.78,
  "b": 37.49,
  "m": "Onların [iman ettiğinden] haberin var mı?” deyince"
 },
 {
  "a": 37.5,
  "b": 39.52,
  "m": "Hazreti Ömer o [öfkeyle] hemen yolunu değiştiriyor."
 },
 {
  "a": 39.53,
  "b": 40.8,
  "m": "Kız kardeşinin [evine] gidiyor."
 },
 {
  "a": 40.85,
  "b": 42.39,
  "m": "Tam evine varacakken,"
 },
 {
  "a": 42.4,
  "b": 44.78,
  "m": "içeride onlara [muallimlik yapan] birisi var:"
 },
 {
  "a": 44.8,
  "b": 45.75,
  "m": "[Habbab bin Eret.]"
 },
 {
  "a": 45.82,
  "b": 47.5,
  "m": "O esnada ne okuyor içeride?"
 },
 {
  "a": 47.52,
  "b": 49.5,
  "m": "[Tâhâ sûresinden] ayetler okuyor."
 },
 {
  "a": 49.7,
  "b": 52.6,
  "m": "Hazreti Ömer bunu işitip [vurarak] kapıya giriyor."
 },
 {
  "a": 52.61,
  "b": 56.13,
  "m": "Hazreti Ömer'in girdiğini işiten [Habbab]"
 },
 {
  "a": 56.14,
  "b": 57.1,
  "m": "orada [saklanıyor.]"
 },
 {
  "a": 57.11,
  "b": 58.73,
  "m": "[Yapacakları] ortada ve belli."
 },
 {
  "a": 58.74,
  "b": 60.63,
  "m": "Bunun üzerine [Hazreti Ömer] giriyor."
 },
 {
  "a": 60.64,
  "b": 62.72,
  "m": "[Tek eliyle] deveyi yatıran bir adam düşünün."
 },
 {
  "a": 62.73,
  "b": 65.37,
  "m": "[Bir yumruk] ile hem kız kardeşini"
 },
 {
  "a": 65.38,
  "b": 67.68,
  "m": "hem eniştesi Said'i [kanlar içerisinde] bırakıyor."
 },
 {
  "a": 67.69,
  "b": 69.35,
  "m": "O kan akınca,"
 },
 {
  "a": 69.36,
  "b": 71.81,
  "m": "Hazreti Ömer'in de o kanı görüp"
 },
 {
  "a": 71.82,
  "b": 73.55,
  "m": "[yüreği yumuşamaya] başlıyor."
 },
 {
  "a": 73.56,
  "b": 75.51,
  "m": "“[Siz ne okuyordunuz?]” diyor."
 },
 {
  "a": 75.52,
  "b": 76.62,
  "m": "“Biz [Kur'an] okuyorduk” diyor."
 },
 {
  "a": 76.63,
  "b": 78.7,
  "m": "“[Getirin,] ben de bakacağım” deyince"
 },
 {
  "a": 78.71,
  "b": 80.99,
  "m": "kardeşi [Fatma binti Hattab]"
 },
 {
  "a": 81.0,
  "b": 82.8,
  "m": "“Hayır, getirmem, [sen yırtarsın]” diyor."
 },
 {
  "a": 82.88,
  "b": 84.5,
  "m": "[Söz veriyor] yırtmayacağına."
 },
 {
  "a": 84.55,
  "b": 86.5,
  "m": "Bu sefer kardeşi Fatma ne diyor biliyor musunuz?"
 },
 {
  "a": 86.52,
  "b": 88.3,
  "m": "“O zaman git, [önce temizlen]” diyor."
 },
 {
  "a": 88.34,
  "b": 90.03,
  "m": "İşte buradaki ardından"
 },
 {
  "a": 90.04,
  "b": 91.95,
  "m": "Hazreti Ömer [Kur'an'ı] eline alırken"
 },
 {
  "a": 91.96,
  "b": 93.12,
  "m": "içeriden [kim çıkıyor?]"
 },
 {
  "a": 93.5,
  "b": 94.92,
  "m": "[Habbab bin Eret] çıkıyor."
 },
 {
  "a": 94.94,
  "b": 97.73,
  "m": "“[Ey Ömer,] vallahi ben Resûlullah'ın"
 },
 {
  "a": 97.74,
  "b": 99.72,
  "m": "senin için [dua ettiğini] işittim” diyor."
 },
 {
  "a": 99.78,
  "b": 102.41,
  "m": "Orada zaten ilk yarayı alan, [eriyen]"
 },
 {
  "a": 102.42,
  "b": 103.76,
  "m": "Hazreti Ömer [tamamen eriyor.]"
 },
 {
  "a": 104.3,
  "b": 105.96,
  "m": "“Söylesene, [nerede Resûlullah?]” diyor."
 },
 {
  "a": 106.0,
  "b": 107.07,
  "m": "“[Beni götür ona]” deyince"
 },
 {
  "a": 107.08,
  "b": 109.73,
  "m": "alıyor onu, [Dârülerkam'a] götürüyor."
 },
 {
  "a": 109.74,
  "b": 111.51,
  "m": "Allah Resûlü aleyhisselâm Dârülerkam'da."
 },
 {
  "a": 111.52,
  "b": 113.06,
  "m": "O esnada [kapıda] birisi var."
 },
 {
  "a": 113.12,
  "b": 115.25,
  "m": "Dârülerkam'ın kapısında [kim var] biliyor musunuz?"
 },
 {
  "a": 115.6,
  "b": 116.8,
  "m": "[Bilal bin Rebah] var."
 },
 {
  "a": 116.82,
  "b": 118.2,
  "m": "Bir bakıyor ki [kim geliyor?]"
 },
 {
  "a": 118.7,
  "b": 119.92,
  "m": "[“Ömer geliyor, Ömer!”]"
 },
 {
  "a": 120.2,
  "b": 121.75,
  "m": "İçeri koşuyor [can havliyle.]"
 },
 {
  "a": 122.5,
  "b": 124.4,
  "m": "“[Görmüyor musunuz,] Ömer geliyor!” diyor."
 },
 {
  "a": 124.6,
  "b": 126.7,
  "m": "Ama içeride [bir dev] daha var. Kim var?"
 },
 {
  "a": 127.5,
  "b": 128.35,
  "m": "[Hazreti Hamza.]"
 },
 {
  "a": 129.3,
  "b": 130.27,
  "m": "“[Endişe etmeyin.]"
 },
 {
  "a": 130.34,
  "b": 132.45,
  "m": "O Ömer ise [ben de Hamza'yım]” diyor."
 },
 {
  "a": 132.46,
  "b": 133.5,
  "m": "“[Açın kapıyı]” diyor."
 },
 {
  "a": 134.05,
  "b": 135.94,
  "m": "Hazreti Ömer içeri girdikten sonra"
 },
 {
  "a": 135.95,
  "b": 138.36,
  "m": "[Efendimiz aleyhisselâm] daha önce pek yapmadığı bir şeyi"
 },
 {
  "a": 138.37,
  "b": 139.25,
  "m": "Hazreti Ömer için yapıyor."
 },
 {
  "a": 139.7,
  "b": 140.75,
  "m": "[Yakasından] yapışıyor:"
 },
 {
  "a": 141.4,
  "b": 143.42,
  "m": "“Söylesene, artık [iman etmeyecek misin?]”"
 },
 {
  "a": 143.8,
  "b": 146.18,
  "m": "Hazreti Ömer orada [şehadet cümlesine] geldi."
 },
 {
  "a": 146.28,
  "b": 147.27,
  "m": "Ve ileride diyecek ki:"
 },
 {
  "a": 147.28,
  "b": 149.53,
  "m": "“Orada Resûlullah aleyhisselâm beni [salladıkça]"
 },
 {
  "a": 149.54,
  "b": 152.66,
  "m": "[imanın sineme] yerleştiğini hissettim” diyecek."
 },
 {
  "a": 152.85,
  "b": 155.03,
  "m": "Artık Efendimizin arkasında"
 },
 {
  "a": 155.04,
  "b": 157.9,
  "m": "bir [Hamza'sı,] bir de [Ömer'i] var."
 },
 {
  "a": 158.0,
  "b": 159.61,
  "m": "Hazreti Hamza kapının arkasında,"
 },
 {
  "a": 159.62,
  "b": 161.41,
  "m": "“Bırakın, o Ömer'se [ben de Hamza'yım]”"
 },
 {
  "a": 161.42,
  "b": 162.67,
  "m": "dediği cümle esnasında"
 },
 {
  "a": 162.68,
  "b": 166.05,
  "m": "daha iman edişinin [üçüncü günüdür,] biliyor musunuz?"
 },
 {
  "a": 166.06,
  "b": 166.53,
  "m": "Allah Allah!"
 },
 {
  "a": 166.54,
  "b": 169.51,
  "m": "İman edişinin, inanışının [üçüncü gününde]"
 },
 {
  "a": 169.52,
  "b": 171.49,
  "m": "[canını feda] edebilecek kadar"
 },
 {
  "a": 171.5,
  "b": 173.3,
  "m": "nasıl böyle [sağlam] durabiliyorlar?"
 },
 {
  "a": 173.6,
  "b": 175.21,
  "m": "Bunun tek bir kelimesi: [samimiyet.]"
 },
 {
  "a": 175.22,
  "b": 176.5,
  "m": "[Başka hiçbir] açıklaması yok."
 }
];
