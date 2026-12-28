// 2_veri_hazirla.py üretti — [köşeli] kelimeler sarı vurgulu
const SOZCUK = [["Müşriklerin", 0.0, 0.8], ["en", 0.8, 1.14], ["azgın", 1.14, 1.82], ["savaşçısı", 1.82, 2.48], ["Amr", 2.48, 3.36], ["bin", 3.36, 3.52], ["Abduved,", 3.52, 4.14], ["Resûlullah'ın", 4.24, 4.8], ["sahabelerine", 4.8, 5.4], ["meydan", 5.4, 5.72], ["okuyor.", 5.72, 5.98], ["“Benim", 6.14, 6.34], ["kılıcımla", 6.34, 7.18], ["cennete", 7.18, 7.72], ["gitmek", 7.72, 8.16], ["isteyen", 8.16, 8.62], ["ayağa", 8.62, 9.22], ["kalksın”", 9.22, 9.64], ["diyor.", 9.64, 9.8], ["Sahabe", 10.08, 10.52], ["onu", 10.52, 10.66], ["tanıyor", 10.66, 11.02], ["ya,", 11.02, 11.18], ["kimse", 11.22, 11.4], ["kalkmıyor.", 11.4, 11.88], ["Ama", 12.02, 12.46], ["ayağa", 12.46, 12.92], ["bir", 12.92, 13.02], ["kişi", 13.02, 13.22], ["kalkıyor.", 13.22, 13.66], ["Kim?", 13.68, 13.84], ["Hazreti", 15.08, 15.52], ["Ali.", 15.52, 15.68], ["Resûlullah", 16.78, 17.22], ["onu", 17.22, 17.34], ["oturtuyor.", 17.34, 17.74], ["“Otur", 17.88, 18.14], ["ey", 18.14, 18.28], ["Ali,", 18.28, 18.48], ["bu", 18.58, 18.72], ["Amr", 18.72, 19.08], ["bin", 19.08, 19.2], ["Abduved'dir.", 19.2, 19.92], ["Bin", 19.92, 20.06], ["kişiye", 20.06, 20.42], ["bedeldir,", 20.42, 20.86], ["otur", 20.9, 21.14], ["ey", 21.14, 21.28], ["Ali”", 21.28, 21.44], ["diyor.", 21.44, 21.64], ["Hazreti", 21.76, 22.06], ["Ali", 22.06, 22.18], ["oturuyor.", 22.18, 22.54], ["Amr", 22.58, 22.84], ["bin", 22.84, 22.96], ["Abduved", 22.96, 23.3], ["yine", 23.3, 23.46], ["meydan", 23.46, 23.8], ["okuyor.", 23.8, 24.0], ["“Benim", 24.18, 24.62], ["kılıcımla", 24.62, 25.2], ["cennete", 25.2, 25.58], ["gitmek", 25.58, 25.88], ["isteyen", 25.88, 26.2], ["yok", 26.2, 26.36], ["mu?”", 26.36, 26.5], ["diyor.", 26.5, 26.66], ["Yine", 26.92, 27.36], ["kim", 27.36, 27.56], ["kalkıyor?", 27.56, 28.04], ["Yine", 28.1, 28.32], ["Hazreti", 28.32, 28.7], ["Ali", 28.7, 28.9], ["kalkıyor.", 28.9, 29.08], ["Resûlullah", 29.08, 29.78], ["yine", 29.78, 29.94], ["oturtuyor.", 29.94, 30.42], ["Üçüncü", 30.52, 30.84], ["defa", 30.84, 31.22], ["Hazreti", 31.22, 31.56], ["Ali", 31.56, 31.68], ["kalkınca", 31.68, 32.18], ["Resûlullah", 32.18, 32.84], ["da", 32.84, 32.98], ["kalkıyor.", 32.98, 33.4], ["Zırhını", 33.58, 34.08], ["çıkartıyor,", 34.08, 34.68], ["Hazreti", 34.76, 35.22], ["Ali'ye", 35.22, 35.54], ["giydiriyor.", 35.54, 35.94], ["Ve", 36.16, 36.66], ["ellerini", 36.66, 37.24], ["açıp", 37.24, 37.54], ["nasıl", 37.54, 37.72], ["dua", 37.72, 38.0], ["ediyor", 38.0, 38.24], ["biliyor", 38.24, 38.42], ["musunuz?", 38.42, 38.82], ["“Allah'ım,", 38.92, 39.38], ["Bedir'de", 39.38, 40.04], ["Ubeyde'yi", 40.04, 40.54], ["verdim.", 40.54, 40.92], ["Uhud'da", 40.96, 41.42], ["amcam", 41.42, 41.84], ["Hamza'yı", 41.84, 42.46], ["verdim.", 42.46, 42.8], ["Uhud'da", 43.08, 43.58], ["Mus'ab'ımı", 43.58, 44.14], ["verdim.", 44.14, 44.58], ["Allah'ım,", 44.68, 45.48], ["Ali'mi", 45.48, 45.77], ["bana", 45.77, 46.06], ["bağışla.", 46.06, 46.52], ["Allah'ım,", 46.7, 47.56], ["Ali'mi", 47.56, 47.85], ["bana", 47.85, 48.14], ["bağışla.", 48.14, 48.56], ["Ne", 48.7, 49.0], ["olur", 49.0, 49.2], ["Allah'ım,", 49.2, 49.72], ["Ali'mi", 49.72, 50.0], ["koru”", 50.0, 50.28], ["diyor.", 50.28, 50.46], ["Ve", 50.62, 50.82], ["zırhını", 50.82, 51.22], ["giydirip", 51.22, 51.74], ["Hazreti", 51.74, 52.26], ["Ali'yi", 52.26, 52.62], ["Amr", 52.62, 52.94], ["bin", 52.94, 53.1], ["Abduved'in", 53.1, 53.78], ["karşısına", 53.78, 54.28], ["gönderiyor.", 54.28, 54.74], ["Amr", 54.84, 55.12], ["bin", 55.12, 55.24], ["Abduved'in", 55.24, 55.68], ["üzerinde", 55.68, 56.16], ["zırh", 56.16, 56.48], ["var.", 56.48, 56.62], ["Hazreti", 56.7, 57.02], ["Ali'nin", 57.02, 57.2], ["üzerinde", 57.2, 57.46], ["zırh", 57.46, 57.72], ["var.", 57.72, 57.88], ["Amr", 57.88, 58.26], ["bin", 58.26, 58.38], ["Abduved", 58.38, 58.78], ["soruyor:", 58.78, 59.18], ["“Sen", 59.2, 59.3], ["kimsin?”", 59.3, 59.84], ["diyor.", 59.84, 60.0], ["“Ben", 60.16, 60.58], ["Ali", 60.58, 61.1], ["bin", 61.1, 61.38], ["Ebî", 61.38, 61.66], ["Tâlib'im”", 61.66, 62.28], ["diyor.", 62.28, 62.46], ["Amr", 62.56, 62.84], ["bin", 62.84, 62.96], ["Abduved:", 62.96, 63.32], ["“Sen", 63.32, 63.48], ["daha", 63.48, 63.74], ["çocuksun,", 63.74, 64.3], ["git,", 64.3, 64.4], ["seni", 64.4, 64.62], ["bağışlıyorum”", 64.62, 65.22], ["diyor.", 65.22, 65.38], ["Hazreti", 65.52, 65.86], ["Ali", 65.86, 65.98], ["ne", 65.98, 66.12], ["diyor", 66.12, 66.26], ["biliyor", 66.26, 66.4], ["musunuz?", 66.4, 66.74], ["“Ama", 66.78, 67.0], ["ben", 67.0, 67.28], ["senin", 67.28, 67.62], ["kelleni", 67.62, 68.12], ["alacağım”", 68.12, 68.48], ["diyor.", 68.48, 68.68], ["“Seni", 68.82, 69.04], ["cehenneme", 69.04, 69.6], ["göndereceğim”", 69.6, 70.14], ["deyince", 70.14, 70.42], ["Amr", 70.42, 70.84], ["bin", 70.84, 70.92], ["Abduved", 70.92, 71.46], ["kızıyor.", 71.46, 71.84], ["Hazreti", 71.96, 72.42], ["Ali'nin", 72.42, 72.78], ["gözünü", 72.78, 73.1], ["korkutmak", 73.1, 73.64], ["için", 73.64, 73.84], ["atının", 73.84, 74.3], ["dört", 74.3, 74.7], ["ayağını", 74.7, 75.04], ["da", 75.04, 75.16], ["kılıçla", 75.16, 75.5], ["kesiyor.", 75.5, 75.86], ["Hazreti", 76.08, 76.62], ["Ali,", 76.62, 76.86], ["Amr", 76.86, 77.22], ["bin", 77.22, 77.42], ["Abduved", 77.42, 78.04], ["ile", 78.04, 78.18], ["birbirlerine", 78.18, 78.78], ["girecekler.", 78.78, 79.32], ["5", 79.44, 79.6], ["dakika,", 79.6, 79.98], ["10", 79.98, 80.28], ["dakika,", 80.28, 80.66], ["toz", 80.66, 81.04], ["duman", 81.04, 81.22], ["birbirine", 81.22, 81.66], ["girdiler.", 81.66, 81.98], ["Bir", 82.14, 82.46], ["ara", 82.46, 82.68], ["Hazreti", 82.68, 83.12], ["Ali", 83.12, 83.26], ["o", 83.26, 83.4], ["toz", 83.4, 83.62], ["dumanın", 83.62, 83.78], ["içinden", 83.78, 84.04], ["çıkıyor.", 84.04, 84.48], ["2-3", 84.56, 84.98], ["dakika", 84.98, 85.24], ["nefes", 85.24, 85.6], ["alıyor,", 85.6, 85.9], ["sonra", 85.9, 86.18], ["giriyor.", 86.18, 86.72], ["2-3", 86.76, 87.12], ["dakika", 87.12, 87.38], ["sonra", 87.38, 87.68], ["tekbir", 87.68, 88.12], ["sesi.", 88.12, 88.32], ["Amr", 88.54, 88.94], ["bin", 88.94, 89.04], ["Abduved'in", 89.04, 89.6], ["kellesi", 89.6, 90.18], ["bir", 90.18, 90.24], ["tarafa,", 90.24, 90.6], ["vücudu", 90.7, 91.08], ["bir", 91.08, 91.22], ["tarafa.", 91.22, 91.6], ["3000", 91.66, 92.1], ["sahabe", 92.1, 92.56], ["“Allahu", 92.56, 93.08], ["ekber!”", 93.08, 93.86], ["diyor.", 93.86, 94.1], ["Sonradan", 94.3, 94.82], ["Hazreti", 94.82, 95.08], ["Ali'ye", 95.08, 95.32], ["soruyorlar:", 95.32, 95.72], ["“Sen", 95.78, 95.98], ["o", 95.98, 96.2], ["hengâmenin", 96.2, 97.0], ["arasında", 97.0, 97.24], ["bir", 97.24, 97.42], ["ara", 97.42, 97.56], ["çıktın,", 97.56, 98.06], ["sonra", 98.06, 98.32], ["tekrar", 98.32, 98.64], ["girdin,", 98.64, 99.16], ["ne", 99.16, 99.24], ["oldu?”", 99.24, 99.48], ["diye.", 99.48, 99.7], ["Ne", 99.8, 100.0], ["diyor", 100.0, 100.2], ["biliyor", 100.2, 100.32], ["musunuz?", 100.32, 100.72], ["“Ben", 100.86, 101.06], ["tam", 101.06, 101.34], ["Amr", 101.34, 101.78], ["bin", 101.78, 101.88], ["Abduved'i", 101.88, 102.38], ["yatırdım,", 102.38, 102.86], ["suratıma", 102.86, 103.38], ["tükürdü!", 103.38, 103.88], ["Eğer", 103.92, 104.18], ["öldürseydim", 104.18, 105.06], ["nefsim", 105.06, 105.44], ["için", 105.44, 105.56], ["öldürecektim.", 105.56, 106.24], ["Dışarı", 106.34, 106.68], ["çıktım,", 106.68, 107.16], ["Allah'a", 107.16, 107.64], ["şahitlik", 107.64, 108.04], ["ettim,", 108.04, 108.4], ["Kelime-i", 108.42, 108.88], ["Şehadet", 108.88, 109.2], ["ettim,", 109.2, 109.46], ["geldim.", 109.46, 109.88], ["Allah", 109.94, 110.38], ["ve", 110.38, 110.58], ["Resûlü", 110.58, 110.96], ["için", 110.96, 111.08], ["öldürdüm.”", 111.08, 111.5], ["Hazreti", 111.66, 112.1], ["Ali", 112.1, 112.24], ["böyle", 112.24, 112.44], ["işte...", 112.44, 112.7]];
const ALTYAZI = [
 {
  "a": 0.0,
  "b": 2.44,
  "m": "Müşriklerin [en azgın] savaşçısı"
 },
 {
  "a": 2.46,
  "b": 6.1,
  "m": "[Amr bin Abduved,] Resûlullah'ın sahabelerine meydan okuyor."
 },
 {
  "a": 6.12,
  "b": 8.6,
  "m": "“Benim kılıcımla [cennete gitmek] isteyen"
 },
 {
  "a": 8.61,
  "b": 10.04,
  "m": "[ayağa kalksın”] diyor."
 },
 {
  "a": 10.06,
  "b": 11.98,
  "m": "Sahabe [onu tanıyor] ya, kimse kalkmıyor."
 },
 {
  "a": 12.0,
  "b": 14.4,
  "m": "Ama [ayağa bir kişi] kalkıyor. Kim?"
 },
 {
  "a": 15.0,
  "b": 16.3,
  "m": "[Hazreti Ali.]"
 },
 {
  "a": 16.74,
  "b": 17.86,
  "m": "Resûlullah onu [oturtuyor.]"
 },
 {
  "a": 17.87,
  "b": 19.88,
  "m": "“Otur ey Ali, bu [Amr bin Abduved'dir.]"
 },
 {
  "a": 19.9,
  "b": 21.72,
  "m": "[Bin kişiye] bedeldir, otur ey Ali” diyor."
 },
 {
  "a": 21.74,
  "b": 22.55,
  "m": "Hazreti Ali [oturuyor.]"
 },
 {
  "a": 22.56,
  "b": 24.16,
  "m": "Amr bin Abduved [yine] meydan okuyor."
 },
 {
  "a": 24.17,
  "b": 26.9,
  "m": "“Benim kılıcımla cennete gitmek [isteyen yok mu?”] diyor."
 },
 {
  "a": 26.91,
  "b": 29.06,
  "m": "Yine kim kalkıyor? [Yine Hazreti Ali] kalkıyor."
 },
 {
  "a": 29.07,
  "b": 30.5,
  "m": "Resûlullah [yine] oturtuyor."
 },
 {
  "a": 30.51,
  "b": 33.5,
  "m": "[Üçüncü defa] Hazreti Ali kalkınca Resûlullah da kalkıyor."
 },
 {
  "a": 33.55,
  "b": 36.1,
  "m": "[Zırhını] çıkartıyor, Hazreti Ali'ye giydiriyor."
 },
 {
  "a": 36.12,
  "b": 38.86,
  "m": "Ve ellerini açıp [nasıl dua ediyor] biliyor musunuz?"
 },
 {
  "a": 38.9,
  "b": 40.9,
  "m": "“Allah'ım, Bedir'de [Ubeyde'yi] verdim."
 },
 {
  "a": 40.92,
  "b": 42.98,
  "m": "Uhud'da [amcam Hamza'yı] verdim."
 },
 {
  "a": 43.0,
  "b": 44.6,
  "m": "Uhud'da [Mus'ab'ımı] verdim."
 },
 {
  "a": 44.64,
  "b": 46.66,
  "m": "Allah'ım, [Ali'mi bana bağışla.]"
 },
 {
  "a": 46.67,
  "b": 48.66,
  "m": "Allah'ım, [Ali'mi bana bağışla.]"
 },
 {
  "a": 48.68,
  "b": 50.56,
  "m": "Ne olur Allah'ım, [Ali'mi koru”] diyor."
 },
 {
  "a": 50.6,
  "b": 54.8,
  "m": "Ve zırhını giydirip Hazreti Ali'yi Amr bin Abduved'in [karşısına] gönderiyor."
 },
 {
  "a": 54.81,
  "b": 56.66,
  "m": "Amr bin Abduved'in [üzerinde zırh] var."
 },
 {
  "a": 56.68,
  "b": 57.86,
  "m": "Hazreti Ali'nin [üzerinde zırh] var."
 },
 {
  "a": 57.87,
  "b": 60.1,
  "m": "Amr bin Abduved soruyor: [“Sen kimsin?”] diyor."
 },
 {
  "a": 60.12,
  "b": 62.5,
  "m": "“Ben [Ali bin Ebî Tâlib'im”] diyor."
 },
 {
  "a": 62.54,
  "b": 65.5,
  "m": "Amr bin Abduved: “Sen daha çocuksun, git, [seni bağışlıyorum”] diyor."
 },
 {
  "a": 65.51,
  "b": 66.76,
  "m": "Hazreti Ali [ne diyor] biliyor musunuz?"
 },
 {
  "a": 66.77,
  "b": 68.8,
  "m": "“Ama ben senin [kelleni alacağım”] diyor."
 },
 {
  "a": 68.81,
  "b": 71.94,
  "m": "“Seni cehenneme göndereceğim” deyince [Amr bin Abduved kızıyor.]"
 },
 {
  "a": 71.95,
  "b": 76.04,
  "m": "Hazreti Ali'nin [gözünü korkutmak] için atının dört ayağını da kılıçla kesiyor."
 },
 {
  "a": 76.06,
  "b": 79.4,
  "m": "Hazreti Ali, Amr bin Abduved ile [birbirlerine] girecekler."
 },
 {
  "a": 79.42,
  "b": 82.1,
  "m": "5 dakika, 10 dakika, [toz duman] birbirine girdiler."
 },
 {
  "a": 82.12,
  "b": 84.5,
  "m": "Bir ara Hazreti Ali [o toz dumanın içinden] çıkıyor."
 },
 {
  "a": 84.52,
  "b": 86.7,
  "m": "2-3 dakika [nefes alıyor,] sonra giriyor."
 },
 {
  "a": 86.72,
  "b": 88.5,
  "m": "2-3 dakika sonra [tekbir sesi.]"
 },
 {
  "a": 88.52,
  "b": 91.6,
  "m": "[Amr bin Abduved'in] kellesi bir tarafa, vücudu bir tarafa."
 },
 {
  "a": 91.62,
  "b": 94.26,
  "m": "3000 sahabe [“Allahu ekber!”] diyor."
 },
 {
  "a": 94.28,
  "b": 95.74,
  "m": "Sonradan [Hazreti Ali'ye] soruyorlar:"
 },
 {
  "a": 95.76,
  "b": 98.04,
  "m": "“Sen o hengâmenin arasında [bir ara çıktın,]"
 },
 {
  "a": 98.05,
  "b": 99.76,
  "m": "sonra tekrar girdin, [ne oldu?”] diye."
 },
 {
  "a": 99.78,
  "b": 100.84,
  "m": "[Ne diyor] biliyor musunuz?"
 },
 {
  "a": 100.85,
  "b": 102.84,
  "m": "“Ben tam [Amr bin Abduved'i yatırdım,]"
 },
 {
  "a": 102.85,
  "b": 103.9,
  "m": "[suratıma tükürdü!]"
 },
 {
  "a": 103.91,
  "b": 106.3,
  "m": "Eğer öldürseydim [nefsim için] öldürecektim."
 },
 {
  "a": 106.32,
  "b": 109.9,
  "m": "[Dışarı çıktım,] Allah'a şahitlik ettim, Kelime-i Şehadet ettim, geldim."
 },
 {
  "a": 109.92,
  "b": 111.62,
  "m": "[Allah ve Resûlü için] öldürdüm.”"
 },
 {
  "a": 111.64,
  "b": 113.2,
  "m": "Hazreti Ali [böyle işte...]"
 }
];
