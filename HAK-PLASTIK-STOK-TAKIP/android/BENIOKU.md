# HAK Stok – Android uygulaması

`HAK-Stok.apk` telefona doğrudan kurulan, **internetsiz çalışan** stok ve fiyat takip uygulamasıdır.
Veriler telefonun kendisinde saklanır.

## Kurulum
1. `HAK-Stok.apk` dosyasını telefona indirin ve dokunun.
2. "Bilinmeyen kaynaklardan yüklemeye izin ver" sorusu gelirse izin verin.
3. Play Protect uyarı verirse "Yine de yükle" deyin (uygulama Play Store'da olmadığı için çıkar).

## Özellikler
- Ürün ekleme, düzenleme, silme; arama (ad, kod, barkod, kategori)
- Perakende / toptan / alış fiyatı ve kâr yüzdesi
- Stok giriş / çıkış, son 30 işlem
- Kritik stok ve "alıştan ucuz" uyarıları
- Kamerayla barkod tarama (ürünü bulma, yeni ürüne ya da mevcut ürüne barkod atama)
- Excel'den ürün aktarma, aktarılan listeyi silme, ürün listesini Excel olarak kaydetme
- Yedek alma ve yedekten geri yükleme (İndirilenler klasörüne)

## Güncelleme (geliştirici için)
`ANDROID_SDK=/sdk/yolu ./build.sh` – aynı imza anahtarı (`imza/hak-stok.jks`) ile derlenmelidir,
yoksa telefondaki uygulama güncellenemez (silip yeniden kurmak verileri siler).
Yeni sürümde `VERSION_CODE` artırılmalıdır.
