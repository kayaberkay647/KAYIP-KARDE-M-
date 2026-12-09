# HAK PLASTİK STOK TAKİP

Perakende ve toptan satış için stok ve fiyat kontrol uygulaması. Dükkândaki bir bilgisayarda çalışır. Diğer bilgisayarlar, telefonlar ve tabletler aynı ağdan tarayıcıyla bağlanır. İnternet gerekmez. Verileri ETA:SQL'den otomatik olarak çekebilir.

> **Kurulum için:** [KURULUM.md](KURULUM.md) dosyasına bakın. Adım adım ve resimsiz anlatılmıştır.

| Bilgisayar | Telefon |
|---|---|
| ![Ana sayfa](docs/ana-sayfa.png) | ![Telefonda ana sayfa](docs/telefon-ana-sayfa.png) |
| ![Fiyat kontrol](docs/fiyat-kontrol.png) | ![Telefonda ürünler](docs/telefon-urunler.png) |

Ürün detayı: [docs/urun-detay.png](docs/urun-detay.png). Karanlık tema: [docs/karanlik-tema.png](docs/karanlik-tema.png). Ekran görüntülerindeki ürünler örnek veridir.

## Neler var?

**Ürünler**
- Ürün kartı: ad, kod, birden fazla barkod, kategori, birim, KDV, raf yeri ve kritik stok seviyesi.
- Perakende, toptan ve alış fiyatı ayrı ayrı tutulur. Toptan için miktar kademeleri tanımlanabilir: örneğin 12 adet ve üstü 55 ₺, 50 adet ve üstü 52 ₺.
- Ürün sayfasında fiyat hesaplayıcı var: miktarı yazınca toplam tutar, KDV hariç tutar ve uygulanan kademe görünür.

**Stok**
- Hareket türleri: giriş, satış, çıkış, iade, fire ve depolar arası transfer.
- Birden fazla depo desteklenir. Her ürünün stoğu depo depo görünür.
- Kritik stok uyarıları ana sayfada ve ürün listesinde çıkar.
- Sayım: telefonla barkod okutarak yapılır. "Hızlı mod" açıkken her okutma 1 adet ekler. Sayım bitince farklar stoğa işlenebilir ya da yalnızca rapor alınabilir.

**Fiyat kontrol**
- Şu ürünleri otomatik bulur:
  - zararına satılanlar,
  - kârı belirlediğiniz eşiğin altında kalanlar,
  - toptan fiyatı perakendeden yüksek olanlar,
  - alış fiyatı arttığı halde satış fiyatı güncellenmeyenler,
  - fiyatı girilmemiş olanlar.
- Toplu fiyat güncelleme: kategoriye, aramaya ya da tüm ürünlere uygulanabilir.
  - İşlemler: yüzde zam veya indirim, tutar ekleme, alışa göre kâr oranı, perakendeden toptan indirimi.
  - Yuvarlama seçilebilir: örneğin küsuratı ,90 olsun.
  - Önce önizleme gösterilir, siz onaylayınca uygulanır.
- Tüm fiyat değişikliklerinin geçmişi tutulur: kim, ne zaman, eski fiyat ve yeni fiyat.

**Barkod**
- Telefon kamerasıyla okutulabilir.
- USB barkod okuyucu doğrudan çalışır: okutmanız yeterli, ürün açılır.

**Raporlar**
- Stok değeri (maliyet ve satış değeri)
- En çok satanlar (miktara veya tutara göre)
- Kritik stok listesi
- Son 14 günün satışları
- Hareket geçmişi

**Excel**
- Ürün listesini ve tüm raporları Excel'e aktarabilirsiniz.
- Excel'den ürün yüklenebilir. Önce önizleme gösterilir. Dosyada hatalı satır varsa hiçbir değişiklik yapılmaz.

**Kullanıcılar ve yetkiler**
- Hazır roller: Yönetici, Depo, Satış Personeli ve Özel. Özel rolde yetkileri tek tek siz seçersiniz.
- Satış personeli alış fiyatını ve kârı göremez, fiyat değiştiremez.
- Kullanıcıları yalnızca yönetici, yani siz, ekleyebilir.

**İnternetsiz çalışma**
- Uygulama tüm bilgisayarlarda dükkânın kendi ağında çalışır.
- Telefon dükkân ağından bir an kopsa bile ürün aranabilir ve satış veya sayım girilebilir. Bu girişler bağlantı gelince kendiliğinden gönderilir.
- Aynı işlem yanlışlıkla iki kez gönderilse bile bir kez işlenir.

**ETA:SQL entegrasyonu**
- Ürünler, barkodlar, fiyatlar, depo stokları ve isteğe bağlı olarak satışlar birkaç dakikada bir otomatik çekilir.
- Entegrasyon **yalnızca okur**. ETA'ya hiçbir şey yazılmaz.
- ETA'dan gelen ürünlerin fiyatı ve stoğu uygulamada kilitlidir. Değişiklik ETA'da yapılır ve birkaç dakika içinde uygulamaya yansır.

**Yedekleme**
- Veritabanı her gün otomatik yedeklenir ve son 30 yedek saklanır.
- Yönetim ekranından istediğiniz zaman elle yedek alıp indirebilirsiniz.

## ETA bağlantısı hakkında önemli not

ETA:SQL'in tablo ve sütun adları sürüme ve kuruluma göre değişebilir. Uygulamadaki hazır sorgular (`STKKART`, `STKHAR`…) **tahminidir** ve gerçek bir ETA veritabanında denenmemiştir. Bu yüzden ilk kurulumda şunlar gerekir:

1. **Yönetim → ETA Bağlantısı** ekranında bağlantı bilgilerini girin ve "Bağlantıyı test et" düğmesine basın.
2. "Veritabanlarını listele" ve "Tabloları listele" düğmeleriyle gerçek tablo ve sütun adlarını bulun.
3. Sorguları bu adlara göre düzeltin ve her biri için "Sorguyu dene" düğmesine basın. Uygulama eksik sütun olup olmadığını söyler.
4. Sorgular doğru sonuç verdikten sonra otomatik senkronu açın.

Bu adımları ETA bayinizle veya bilgi işlemcinizle birlikte yapmanız önerilir. Güvenlik için ETA'ya **yalnızca okuma yetkisi olan** ayrı bir SQL kullanıcısıyla bağlanın. Bunun nasıl yapılacağı KURULUM.md dosyasında anlatılıyor.

Ek güvenlik önlemleri:
- Uygulama yalnızca tek bir SELECT sorgusunu çalıştırır.
- ETA'dan hiç ürün gelmezse (örneğin yanlış veritabanı seçildiyse) hiçbir değişiklik yapmaz.
- Senkron yarıda hata verirse o senkronda yapılan her şey geri alınır.

## Geliştirici bilgileri

- **Sunucu:** Node.js 22.13 veya üstü, Express 5 ve yerleşik SQLite (`node:sqlite`). Veriler `veri/stok.db` dosyasında tutulur.
- **İstemci:** React ile yazılmış bir PWA. `npm run build` komutuyla `dist/` klasörüne derlenir. Derlenmiş hali depoda bulunur, bu yüzden dükkân bilgisayarında derleme gerekmez.
- **ETA bağlantısı:** `mssql` (tedious) ile kurulur.

Komutlar:

```bash
npm install          # geliştirme bağımlılıklarıyla
npm run build        # istemciyi derle (dist/)
npm start            # http://localhost:8080 ve https://<ip>:8443
npm test             # sunucu testleri (yetki, stok, sayım, fiyat, ETA senkronu, Excel)
npm run typecheck    # istemci tip kontrolü
node server/sifre-sifirla.js [kullanıcı] [yeni-şifre]   # unutulan şifreyi sunucuda sıfırla
```

Windows betikleri `scripts/` klasöründedir:
- `kurulum.bat`: paketleri yükler, güvenlik duvarı izni verir, isteğe bağlı otomatik başlatmayı ayarlar.
- `baslat.bat`: uygulamayı başlatır.
- `servis.cmd`: arka plan görevi.
- `otomatik-baslatmayi-kaldir.bat`: otomatik başlatmayı kaldırır.
- `sifre-sifirla.bat`: unutulan şifreyi sıfırlar.

Ortam değişkenleri:
- `HPS_HTTP_PORT` (varsayılan 8080)
- `HPS_HTTPS_PORT` (varsayılan 8443)
- `HPS_VERI` (varsayılan `veri`)

Aynı ayarlar `ayarlar.json` dosyasına da yazılabilir:

```json
{ "httpPort": 8080, "httpsPort": 8443, "veriKlasoru": "veri" }
```
