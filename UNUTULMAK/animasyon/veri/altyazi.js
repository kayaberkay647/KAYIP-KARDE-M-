// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Cenazeden", 0.0, 0.44], ["bir", 0.44, 0.68], ["saat", 0.68, 0.9], ["sonra", 0.9, 1.24], ["ağlamalar", 1.24, 2.06], ["azalır.", 2.06, 2.5], ["Ailen", 2.7, 3.0], ["eve", 3.0, 3.2], ["gidip", 3.2, 3.62], ["yakınlarının", 3.62, 4.32], ["yeme", 4.32, 4.54], ["içme", 4.54, 4.78], ["işiyle", 4.78, 5.16], ["ilgilenmeye", 5.16, 5.64], ["başlar.", 5.64, 6.1], ["Bu", 6.26, 6.48], ["sırada", 6.48, 6.84], ["bedeninde", 6.84, 7.5], ["organizmalar", 7.5, 8.48], ["çalışmaya", 8.48, 8.94], ["başlar.", 8.94, 9.4], ["İki", 9.6, 9.92], ["saat", 9.92, 10.1], ["sonra", 10.1, 10.44], ["evini", 10.44, 11.06], ["arayıp", 11.06, 11.46], ["cenazeye", 11.46, 12.0], ["katılamayanlar", 12.0, 12.76], ["mazeret", 12.76, 13.26], ["bildirirler.", 13.26, 13.74], ["Bu", 14.0, 14.24], ["sırada", 14.24, 14.54], ["evindeki", 14.54, 15.12], ["taziyeye", 15.12, 15.68], ["gelenler", 15.68, 16.18], ["spor", 16.18, 16.48], ["ve", 16.48, 16.7], ["siyaset", 16.7, 17.16], ["konuşmaya", 17.16, 17.58], ["başlar.", 17.58, 18.08], ["Altı", 18.24, 18.64], ["saat", 18.64, 18.86], ["sonra", 18.86, 19.24], ["birinci", 19.24, 19.78], ["dereceden", 19.78, 20.34], ["yakınlar", 20.34, 20.82], ["hariç", 20.82, 21.4], ["diğer", 21.4, 21.64], ["herkes", 21.64, 22.0], ["evine", 22.0, 22.42], ["dönüp", 22.42, 22.78], ["bir", 22.78, 22.96], ["sonraki", 22.96, 23.46], ["gününü", 23.46, 23.74], ["planlamaya", 23.74, 24.34], ["başlar.", 24.34, 24.78], ["Yirmi", 24.98, 25.16], ["dört", 25.16, 25.38], ["saat", 25.38, 25.54], ["sonra", 25.54, 25.9], ["iç", 25.9, 26.26], ["organların", 26.26, 26.78], ["çözülmeye", 26.78, 27.36], ["başlar.", 27.36, 27.8], ["Bu", 27.8, 28.08], ["sırada", 28.08, 28.44], ["telefonuna", 28.44, 29.16], ["öldüğünü", 29.16, 29.56], ["bilmeyen", 29.56, 30.0], ["kişilerin", 30.0, 30.52], ["aramaları,", 30.52, 31.12], ["reklam", 31.2, 31.58], ["mesajları", 31.58, 32.1], ["gelmeye", 32.1, 32.46], ["devam", 32.46, 32.74], ["etmektedir.", 32.74, 33.38], ["3", 33.54, 33.7], ["gün", 33.7, 33.92], ["sonra", 33.92, 34.22], ["iş", 34.22, 34.64], ["yerindeki", 34.64, 35.08], ["yerini", 35.08, 35.34], ["doldurmak", 35.34, 35.8], ["için", 35.8, 36.06], ["adaylarla", 36.06, 36.78], ["görüşme", 36.78, 37.2], ["yapılır.", 37.2, 37.62], ["O", 37.78, 38.0], ["sırada", 38.0, 38.38], ["bedenin", 38.38, 38.9], ["şişmeye", 38.9, 39.34], ["başlar", 39.34, 39.82], ["ve", 39.82, 40.12], ["ağız", 40.12, 40.44], ["ve", 40.44, 40.5], ["burnunuzdan", 40.48, 41.1], ["köpüğümsü", 41.1, 41.76], ["bir", 41.76, 41.88], ["sıvı", 41.88, 42.1], ["çıkar.", 42.1, 42.36], ["5", 42.68, 42.82], ["gün", 42.82, 43.08], ["sonra", 43.08, 43.4], ["kızın", 43.4, 43.94], ["veya", 43.94, 44.12], ["oğlun", 44.12, 44.64], ["işine", 44.64, 45.12], ["döner", 45.12, 45.5], ["ve", 45.5, 45.8], ["kanın", 45.8, 46.18], ["organlarını", 46.18, 46.9], ["çürütmeye", 46.9, 47.36], ["başladığı", 47.36, 47.84], ["için", 47.84, 48.08], ["bedenin", 48.08, 48.6], ["kırmızıya", 48.6, 49.2], ["döner.", 49.2, 49.56], ["2", 49.72, 49.92], ["hafta", 49.92, 50.24], ["sonra", 50.24, 50.46], ["çocukların", 50.46, 51.22], ["miras", 51.22, 51.66], ["paylaşımı", 51.66, 52.12], ["için", 52.12, 52.32], ["bir", 52.32, 52.64], ["avukatla", 52.64, 53.16], ["görüşür", 53.16, 53.68], ["ve", 53.68, 53.94], ["tırnakların", 53.94, 54.6], ["ve", 54.6, 54.72], ["dişlerin", 54.72, 55.22], ["dökülmeye", 55.22, 55.7], ["başlar.", 55.7, 56.22], ["3", 56.22, 56.58], ["ay", 56.58, 56.72], ["sonra", 56.72, 56.96], ["eşin", 56.96, 57.4], ["televizyonda", 57.4, 58.06], ["bir", 58.06, 58.16], ["komedi", 58.16, 58.52], ["filmine", 58.52, 58.86], ["güler", 58.86, 59.26], ["ve", 59.26, 59.44], ["bedeninin", 59.44, 59.92], ["sıvılaşması", 59.92, 60.54], ["başlar.", 60.54, 61.06], ["1", 61.18, 61.4], ["yıl", 61.4, 61.64], ["sonra", 61.64, 61.92], ["ölüm", 61.92, 62.54], ["yıl", 62.54, 62.66], ["dönümünde", 62.66, 63.12], ["birisi", 63.12, 63.6], ["vay", 63.6, 64.12], ["be", 64.12, 64.18], ["bu", 64.16, 64.58], ["kadar", 64.58, 64.82], ["oldu", 64.82, 65.06], ["mu", 65.06, 65.26], ["daha", 65.26, 65.64], ["dün", 65.64, 65.94], ["gibi", 65.94, 66.06], ["der", 66.06, 66.32], ["ve", 66.32, 66.7], ["vücudundaki", 66.7, 67.34], ["asit", 67.34, 67.82], ["kefenini", 67.82, 68.36], ["eritir.", 68.36, 68.84], ["10", 68.98, 69.22], ["yıl", 69.22, 69.44], ["sonra", 69.44, 69.68], ["bir", 69.68, 69.88], ["arkadaşın", 69.88, 70.58], ["eski", 70.58, 71.12], ["bir", 71.12, 71.2], ["fotoğrafta", 71.2, 71.76], ["görüp", 71.76, 72.02], ["hatırlar.", 72.02, 72.46], ["bedeninden", 72.46, 73.18], ["geriye", 73.18, 73.6], ["kalan", 73.6, 74.02], ["sadece", 74.02, 74.28], ["kemiklerdir.", 74.28, 75.22], ["İşte", 75.46, 75.74], ["bu", 75.74, 75.92], ["dünyadaki", 75.92, 76.34], ["varlığının", 76.34, 76.9], ["tamamen", 76.9, 77.44], ["unutulması", 77.44, 77.98], ["bu", 77.98, 78.34], ["kadar", 78.34, 78.54], ["kısa", 78.54, 78.92], ["bir", 78.92, 79.02], ["süre", 79.02, 79.32], ["alır.", 79.32, 79.54], ["Şimdi", 79.64, 79.98], ["bugün", 79.98, 80.22], ["kafana", 80.22, 80.68], ["taktığın", 80.68, 81.08], ["kişi", 81.08, 81.32], ["ve", 81.32, 81.46], ["olayları", 81.46, 81.94], ["tekrardan", 81.94, 82.5], ["gözden", 82.5, 83.1], ["geçir.", 83.1, 83.48]];
const ALTYAZI = [
 {
  "a": 0,
  "b": 1.24,
  "m": "Cenazeden [bir saat] sonra"
 },
 {
  "a": 1.26,
  "b": 2.6,
  "m": "[ağlamalar] azalır."
 },
 {
  "a": 2.64,
  "b": 4.3,
  "m": "Ailen eve gidip yakınlarının"
 },
 {
  "a": 4.32,
  "b": 6.2,
  "m": "[yeme içme] işiyle ilgilenmeye başlar."
 },
 {
  "a": 6.22,
  "b": 7.5,
  "m": "Bu sırada [bedeninde]"
 },
 {
  "a": 7.52,
  "b": 9.5,
  "m": "[organizmalar] çalışmaya başlar."
 },
 {
  "a": 9.56,
  "b": 11.46,
  "m": "[İki saat] sonra evini arayıp"
 },
 {
  "a": 11.48,
  "b": 13.84,
  "m": "cenazeye katılamayanlar [mazeret] bildirirler."
 },
 {
  "a": 13.94,
  "b": 16.18,
  "m": "Bu sırada evindeki [taziyeye] gelenler"
 },
 {
  "a": 16.2,
  "b": 18.14,
  "m": "[spor ve siyaset] konuşmaya başlar."
 },
 {
  "a": 18.2,
  "b": 19.24,
  "m": "[Altı saat] sonra"
 },
 {
  "a": 19.26,
  "b": 21.4,
  "m": "birinci dereceden yakınlar hariç"
 },
 {
  "a": 21.42,
  "b": 22.8,
  "m": "[diğer herkes] evine dönüp"
 },
 {
  "a": 22.82,
  "b": 24.84,
  "m": "[bir sonraki gününü] planlamaya başlar."
 },
 {
  "a": 24.94,
  "b": 25.9,
  "m": "[Yirmi dört saat] sonra"
 },
 {
  "a": 25.92,
  "b": 27.78,
  "m": "iç organların [çözülmeye] başlar."
 },
 {
  "a": 27.82,
  "b": 29.18,
  "m": "Bu sırada [telefonuna]"
 },
 {
  "a": 29.2,
  "b": 31.16,
  "m": "[öldüğünü bilmeyen] kişilerin aramaları,"
 },
 {
  "a": 31.2,
  "b": 33.44,
  "m": "[reklam mesajları] gelmeye devam etmektedir."
 },
 {
  "a": 33.5,
  "b": 34.24,
  "m": "[3 gün] sonra"
 },
 {
  "a": 34.26,
  "b": 36.06,
  "m": "iş yerindeki [yerini] doldurmak için"
 },
 {
  "a": 36.08,
  "b": 37.68,
  "m": "adaylarla [görüşme] yapılır."
 },
 {
  "a": 37.76,
  "b": 39.82,
  "m": "O sırada bedenin [şişmeye] başlar"
 },
 {
  "a": 39.84,
  "b": 42.44,
  "m": "ve ağız ve burnunuzdan [köpüğümsü] bir sıvı çıkar."
 },
 {
  "a": 42.64,
  "b": 43.42,
  "m": "[5 gün] sonra"
 },
 {
  "a": 43.44,
  "b": 45.52,
  "m": "kızın veya oğlun [işine döner]"
 },
 {
  "a": 45.54,
  "b": 48.06,
  "m": "ve kanın [organlarını] çürütmeye başladığı için"
 },
 {
  "a": 48.1,
  "b": 49.6,
  "m": "bedenin [kırmızıya] döner."
 },
 {
  "a": 49.7,
  "b": 50.46,
  "m": "[2 hafta] sonra"
 },
 {
  "a": 50.48,
  "b": 52.3,
  "m": "çocukların [miras paylaşımı] için"
 },
 {
  "a": 52.34,
  "b": 53.68,
  "m": "bir [avukatla] görüşür"
 },
 {
  "a": 53.7,
  "b": 56.2,
  "m": "ve [tırnakların ve dişlerin] dökülmeye başlar."
 },
 {
  "a": 56.24,
  "b": 56.96,
  "m": "[3 ay] sonra"
 },
 {
  "a": 56.98,
  "b": 59.26,
  "m": "eşin televizyonda bir komedi filmine [güler]"
 },
 {
  "a": 59.28,
  "b": 61.1,
  "m": "ve bedeninin [sıvılaşması] başlar."
 },
 {
  "a": 61.16,
  "b": 61.94,
  "m": "[1 yıl] sonra"
 },
 {
  "a": 61.96,
  "b": 63.58,
  "m": "ölüm yıl dönümünde birisi"
 },
 {
  "a": 63.6,
  "b": 65.24,
  "m": "[“Vay be, bu kadar oldu mu?]"
 },
 {
  "a": 65.26,
  "b": 66.32,
  "m": "[Daha dün gibi”] der"
 },
 {
  "a": 66.34,
  "b": 68.88,
  "m": "ve vücudundaki asit [kefenini eritir.]"
 },
 {
  "a": 68.96,
  "b": 69.68,
  "m": "[10 yıl] sonra"
 },
 {
  "a": 69.7,
  "b": 70.6,
  "m": "bir arkadaşın"
 },
 {
  "a": 70.62,
  "b": 72.42,
  "m": "eski bir [fotoğrafta] görüp hatırlar."
 },
 {
  "a": 72.44,
  "b": 75.3,
  "m": "Bedeninden geriye kalan [sadece kemiklerdir.]"
 },
 {
  "a": 75.44,
  "b": 76.9,
  "m": "İşte bu dünyadaki varlığının"
 },
 {
  "a": 76.92,
  "b": 78.0,
  "m": "[tamamen unutulması]"
 },
 {
  "a": 78.02,
  "b": 79.58,
  "m": "[bu kadar kısa] bir süre alır."
 },
 {
  "a": 79.62,
  "b": 81.1,
  "m": "Şimdi bugün [kafana taktığın]"
 },
 {
  "a": 81.12,
  "b": 82.44,
  "m": "[kişi ve olayları]"
 },
 {
  "a": 82.46,
  "b": 83.7,
  "m": "tekrardan [gözden geçir.]"
 }
];
