// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.3,
  "m": "Bu [\"istihbarat\"] lafını dilime bir doladım,"
 },
 {
  "a": 2.38,
  "b": 4.6,
  "m": "sağda solda [\"istihbaratım\"] diye geziyorum."
 },
 {
  "a": 7.16,
  "b": 8.6,
  "m": "[Başıma iş alacağım] artık."
 },
 {
  "a": 8.84,
  "b": 12.1,
  "m": "Bir gün [İstanbul'a] geliyoruz otobüste."
 },
 {
  "a": 12.26,
  "b": 13.22,
  "m": "(Pardon, bir [su] içeyim.)"
 },
 {
  "a": 13.28,
  "b": 14.5,
  "m": "İstanbul'a geliyoruz otobüste."
 },
 {
  "a": 16.96,
  "b": 18.3,
  "m": "Otobüste bir [sıkıntı] var."
 },
 {
  "a": 18.38,
  "b": 20.85,
  "m": "Otobüs bir türlü gitmiyor. [Yavaş yavaş.]"
 },
 {
  "a": 21.02,
  "b": 22.75,
  "m": "[Çerkeş'in] oralara bir yere geldik."
 },
 {
  "a": 23.0,
  "b": 25.1,
  "m": "[Rampada] otobüsü şöyle durdurdu şoför."
 },
 {
  "a": 25.48,
  "b": 27.3,
  "m": "Takograftan [ehliyeti] değiştiriyor."
 },
 {
  "a": 27.44,
  "b": 29.2,
  "m": "Namussuzun yaptığı [suç!]"
 },
 {
  "a": 29.26,
  "b": 31.3,
  "m": "Bir de [rampada] değiştiriyor takografı."
 },
 {
  "a": 31.46,
  "b": 33.0,
  "m": "Otobüs [geri geri] gitmeye başladı."
 },
 {
  "a": 34.0,
  "b": 35.8,
  "m": "\"Abi, otobüs [geri geri] gidiyor!\" dedim."
 },
 {
  "a": 35.9,
  "b": 36.7,
  "m": "\"Ne diyorsun ya sen?\""
 },
 {
  "a": 36.86,
  "b": 37.7,
  "m": "\"[Vallahi] abi!\" dedim."
 },
 {
  "a": 37.88,
  "b": 39.3,
  "m": "[Vitesi taktı,] devam etti."
 },
 {
  "a": 39.8,
  "b": 41.6,
  "m": "[Üç numarada] oturuyorum, benden sağda."
 },
 {
  "a": 42.4,
  "b": 43.95,
  "m": "Mesajlaşıyorum, gece [bir buçuk, iki.]"
 },
 {
  "a": 44.04,
  "b": 46.5,
  "m": "Bir numaradaki bağırdı: [\"Lan lan lan!\"]"
 },
 {
  "a": 46.62,
  "b": 47.5,
  "m": "Kafayı bir kaldırdım:"
 },
 {
  "a": 47.6,
  "b": 49.1,
  "m": "[Tırın kapağına] yapışmışız usta!"
 },
 {
  "a": 49.54,
  "b": 50.5,
  "m": "[Girdik] gireceğiz."
 },
 {
  "a": 50.66,
  "b": 52.3,
  "m": "Bende de [panik atak] var."
 },
 {
  "a": 52.66,
  "b": 55.2,
  "m": "Korktum. [Anam!] Bende bir yaygara, bir cazgırlık…"
 },
 {
  "a": 55.24,
  "b": 57.8,
  "m": "\"Bu kadar adamın [hakkına] nasıl girersin?\""
 },
 {
  "a": 57.96,
  "b": 60.0,
  "m": "\"Adi namussuz! [Bırakın lan beni!]\""
 },
 {
  "a": 60.06,
  "b": 61.5,
  "m": "Şoför [kaçtı, kaçtı.]"
 },
 {
  "a": 62.26,
  "b": 63.1,
  "m": "[Durduramıyorlar] beni."
 },
 {
  "a": 63.2,
  "b": 64.0,
  "m": "\"Beyefendi, [sakin olun.]\""
 },
 {
  "a": 64.12,
  "b": 65.2,
  "m": "\"Lan bırakın, [jandarma] gelecek!\""
 },
 {
  "a": 65.3,
  "b": 67.9,
  "m": "\"[Şikâyetçiyim!] Ben bu namussuza soracağım!\""
 },
 {
  "a": 67.98,
  "b": 68.6,
  "m": "Bir daha çektiler."
 },
 {
  "a": 68.68,
  "b": 70.6,
  "m": "\"Lan bıraksanıza, [ben jandarma istihbaratım!]\""
 },
 {
  "a": 72.42,
  "b": 74.4,
  "m": "[Ağzımdan çıktı.] Geri de alamıyorum."
 },
 {
  "a": 76.54,
  "b": 78.3,
  "m": "Bir numaradaki geldi, beni [köşeye] çekti."
 },
 {
  "a": 78.46,
  "b": 79.1,
  "m": "\"Evladım,\" dedi,"
 },
 {
  "a": 79.2,
  "b": 81.55,
  "m": "\"şimdi [jandarma] gelirse, bu kadar adam…\""
 },
 {
  "a": 81.68,
  "b": 83.5,
  "m": "\"[Dilekçe milekçe,] sıkıntı olur.\""
 },
 {
  "a": 83.64,
  "b": 85.2,
  "m": "\"İstersen [bin gidelim.]\""
 },
 {
  "a": 85.48,
  "b": 87.3,
  "m": "\"Hayır,\" dedim, \"ben [şikâyetçiyim!]\""
 },
 {
  "a": 87.4,
  "b": 89.6,
  "m": "\"Bu namussuz bunun [hesabını verecek!]\""
 },
 {
  "a": 90.26,
  "b": 91.36,
  "m": "Adam [kimliği] çıkarttı."
 },
 {
  "a": 91.38,
  "b": 92.7,
  "m": "\"Oğlum, ben [jandarma albayıyım.]\""
 },
 {
  "a": 95.24,
  "b": 97.3,
  "m": "\"İstihbarat [\"istihbaratım\"] diye bağırmaz.\""
 },
 {
  "a": 97.5,
  "b": 98.95,
  "m": "\"Bak, [başına iş alacaksın.]\""
 },
 {
  "a": 99.14,
  "b": 100.95,
  "m": "\"Ha, tamam o zaman abi… [bin gidelim.]\""
 }
];
