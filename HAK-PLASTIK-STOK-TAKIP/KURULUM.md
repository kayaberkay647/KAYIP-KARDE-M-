# HAK PLASTİK STOK TAKİP – Kurulum Rehberi

Bu rehber uygulamayı dükkândaki bir Windows bilgisayara kurmayı anlatır. Kurulumdan sonra telefonlar, tabletler ve diğer bilgisayarlar aynı Wi-Fi ağı üzerinden bağlanır. Uygulama çalışırken internet gerekmez.

**Sunucu bilgisayar** nasıl seçilmeli?
- Gün boyu açık kalan, dükkân ağına bağlı bir bilgisayar olmalı. Kasa bilgisayarı ya da ETA'nın kurulu olduğu bilgisayar olabilir.
- Windows 10 veya Windows 11 yüklü olmalı.

---

## 1. Node.js kurulumu (bir kez)

1. https://nodejs.org adresine girin ve **LTS** yazan sürümü indirin. Uygulama için en az 22.13 sürümü gerekir.
2. İndirilen dosyayı çalıştırın ve her adımda **Next / İleri** deyip kurun.

> Bu adım ve bir sonraki adımdaki paket yüklemesi için bir kerelik internet gerekir. Sonrasında uygulama internetsiz çalışır.

## 2. Uygulama dosyaları

1. `HAK-PLASTIK-STOK-TAKIP` klasörünü sunucu bilgisayarda kısa ve Türkçe karakter içermeyen bir yere kopyalayın, örneğin **`C:\HAK-STOK`**.
2. Klasörün içindeki **`scripts`** klasörünü açın.
3. **`kurulum.bat`** dosyasına **sağ tıklayın** ve **"Yönetici olarak çalıştır"** seçin. Kurulum şunları yapar:
   - gerekli paketleri yükler,
   - telefonların bağlanabilmesi için Windows güvenlik duvarında 8080 ve 8443 portlarını açar,
   - isterseniz uygulamanın bilgisayar açılınca arka planda kendiliğinden başlamasını ayarlar. Bu önerilir: çalışanlar her sabah bir şey açmak zorunda kalmaz.

## 3. İlk açılış: yönetici hesabınız

1. `scripts\baslat.bat` dosyasını çift tıklayın. Tarayıcıda uygulama açılır (adres: `http://localhost:8080`).
2. İlk açılışta **İlk kurulum** ekranı gelir. Adınızı, kullanıcı adınızı ve şifrenizi girin. **Bu hesap yönetici hesabıdır** ve tüm yetkilere sahiptir.
3. Uygulamayı denemek isterseniz ana sayfadaki **"Örnek ürünlerle dene"** düğmesine basın. Bu örnek ürünleri daha sonra **Yönetim → Genel ayarlar** bölümünden tek tıkla silebilirsiniz.

> `baslat.bat` ile açtığınızda siyah pencere kapanırsa uygulama da kapanır. Otomatik başlatmayı seçtiyseniz uygulama zaten arka planda çalışır; `baslat.bat` bu durumda yalnızca tarayıcıyı açar.

## 4. Çalışanları ekleme

**Yönetim → Kullanıcılar → Kullanıcı ekle**. Her çalışana bir rol verin:

| Rol | Neler yapabilir |
|---|---|
| **Yönetici** | Her şey: kullanıcılar, ETA, fiyatlar, yedekler |
| **Depo** | Ürün kartı düzenleme, stok giriş ve çıkış, sayım, raporlar, Excel. Alış fiyatını görmez. |
| **Satış Personeli** | Ürün ve fiyat sorgulama, satış ve stok hareketi. Alış fiyatını ve kârı görmez, fiyat değiştiremez. |
| **Özel** | Yetkileri tek tek siz seçersiniz. |

Şifreyi çalışana siz iletin. Çalışan isterse kendi şifresini **Hesabım** sayfasından değiştirebilir.

## 5. Sunucu bilgisayara sabit IP verin (önemli)

Telefonlar uygulamaya bilgisayarın ağ adresiyle bağlanır (örneğin `192.168.1.20`). Modem bilgisayar her açıldığında farklı bir adres verirse telefonlar bağlanamaz.

- **Önerilen yol:** Modemin yönetim sayfasında (genellikle `192.168.1.1`) **DHCP → Adres rezervasyonu / Statik kiralama** bölümünden sunucu bilgisayara sabit bir adres ayırın.
- Bunu nasıl yapacağınızı bilmiyorsanız internet sağlayıcınızdan veya bilgisayarcınızdan destek alın.

Uygulama güvenli bağlantı sertifikasını bilgisayarın adresine göre üretir. Adres değişirse sertifika kendiliğinden yenilenir, ancak telefonlara sertifikayı **yeniden yüklemek gerekmez**. Telefona yüklenen ana sertifika 10 yıl geçerlidir.

## 6. Telefon ve tabletleri bağlama

Telefon kamerasıyla barkod okumak ve ağ bağlantısı koptuğunda da çalışabilmek için telefonun **https://** adresini kullanması gerekir. Bunun için uygulamanın ürettiği yerel sertifikayı telefona **bir kez** yüklersiniz.

1. Sunucu bilgisayarda **Yönetim → Cihaz bağlantısı** sayfasını açın. Ekranda bir QR kod görünür.
2. Telefon dükkân Wi-Fi'sına bağlıyken bu QR kodu telefon kamerasıyla okutun. Telefonda kurulum sayfası açılır.
3. Kullanıcı adınız ve şifrenizle giriş yapın, sonra sayfadaki adımları izleyin:
   - **Android:**
     1. Sertifikayı indirin.
     2. **Ayarlar → Güvenlik → Şifreleme ve kimlik bilgileri → Sertifika yükle → CA sertifikası** yolunu izleyin ve dosyayı seçin.
     3. Chrome'da güvenli adresi açın.
     4. Chrome menüsünden **"Ana ekrana ekle"** seçin.
   - **iPhone:**
     1. Safari ile sertifikayı indirin.
     2. **Ayarlar → Genel → VPN ve Cihaz Yönetimi** bölümünden profili yükleyin.
     3. **Ayarlar → Genel → Hakkında → Sertifika Güven Ayarları** bölümünden sertifikayı açın.
     4. Safari'de güvenli adresi açın, **Paylaş → Ana Ekrana Ekle** seçin.
4. Artık uygulama telefonda normal bir uygulama gibi açılır.

**Diğer bilgisayarlar:** Tarayıcıda `http://<sunucu-adresi>:8080` adresini açmak yeterlidir. USB barkod okuyucu doğrudan çalışır: ürün sayfasında veya stok hareketi ekranında okutmanız yeterli.

## 7. ETA:SQL bağlantısı

Uygulama ETA'nın SQL Server veritabanından ürünleri, barkodları, fiyatları, stokları ve isteğe bağlı olarak satışları **yalnızca okur**. ETA'ya hiçbir şey yazmaz.

### 7.1 Salt-okunur SQL kullanıcısı oluşturun (ETA bayiniz veya bilgi işlemciniz yapmalı)

ETA'nın kurulu olduğu SQL Server'da, SQL Server Management Studio ile aşağıdaki komutları çalıştırın. `ETA_VERITABANI_ADI` yerine kendi ETA firma veritabanınızın adını, şifre yerine de güçlü bir şifre yazın:

```sql
USE master;
CREATE LOGIN hak_stok_okuma WITH PASSWORD = 'Buraya-Guclu-Bir-Sifre-Yazin!2026';

USE [ETA_VERITABANI_ADI];
CREATE USER hak_stok_okuma FOR LOGIN hak_stok_okuma;
ALTER ROLE db_datareader ADD MEMBER hak_stok_okuma;
```

Bu kullanıcı yalnızca okuyabilir. Uygulama hata yapsa bile ETA verisi değiştirilemez. **Asla `sa` veya yönetici bir SQL hesabı kullanmayın.**

Bağlantı kurulamıyorsa SQL Server tarafında şunları kontrol ettirin:
- SQL Server'da **"SQL Server ve Windows kimlik doğrulaması"** (Mixed Mode) açık olmalı.
- **SQL Server Configuration Manager** içinde **TCP/IP** protokolü etkin olmalı.
- SQL Server bir örnek adıyla kurulmuşsa (ör. `ETASQL`), **SQL Server Browser** hizmeti çalışmalı.
- ETA bilgisayarının güvenlik duvarında SQL portu açık olmalı: varsayılan 1433, adlandırılmış örnekte ayrıca UDP 1434.

### 7.2 Uygulamada ayarlar

**Yönetim → ETA Bağlantısı**:

1. **SQL Server adresi** (ETA bilgisayarının adı veya IP'si), varsa **örnek adı**, **veritabanı adı**, **kullanıcı** (`hak_stok_okuma`) ve **şifre** girin. Ardından **Bağlantıyı test et** düğmesine basın.
2. **Veritabanını incele** bölümüyle gerçek tablo ve sütun adlarını bulun.
3. **Sorgular** bölümündeki örnek sorgular **tahminidir**. ETA sürümüne göre tablo ve sütun adları farklı olabilir. Her sorguyu gerçek adlara göre düzeltin ve **Sorguyu dene** düğmesine basın. Uygulama dönen ilk satırları ve eksik sütun olup olmadığını gösterir.
   - Ürün sorgusu en az `kod` ve `ad` sütunlarını döndürmeli. İsteğe bağlı sütunlar: `barkod`, `birim`, `kategori`, `alis_fiyati`, `perakende_fiyati`, `toptan_fiyati`, `kdv_orani`, `aktif`.
   - Stok sorgusu `kod` ve `miktar` sütunlarını döndürmeli. Depo bazında isterseniz `depo_kod` ve `depo_ad` sütunlarını da ekleyin.
   - Satış sorgusu isteğe bağlıdır. `kod`, `tarih` ve `miktar` sütunlarını döndürmeli; `@baslangic` parametresiyle son N günü filtreleyin.
4. **Senkron ayarları**:
   - **Fiyatlar ETA'dan gelsin:** açıkken ETA ürünlerinin fiyatı uygulamada değiştirilemez, ETA'da değiştirilir.
   - **Stoklar ETA'dan gelsin:** açıkken ETA ürünlerinin stok giriş ve çıkışı ETA'da yapılır. Uygulamada sayım yapılabilir, farklar raporlanır ve Excel'e alınıp ETA'ya girilebilir.
5. **Otomatik senkronu açın** ve **Ayarları kaydedin**. Varsayılan olarak 5 dakikada bir çalışır.

Kilitli alanlar ETA ürünlerine özeldir. Uygulamada açtığınız ürünlerin fiyatını ve stoğunu her zaman uygulamadan değiştirebilirsiniz. ETA'daki ürün koduyla aynı koda sahip bir ürün uygulamada zaten varsa, ilk senkronda ETA ürünüyle eşleşir.

## 8. Yedekler

- Uygulama her gün kendiliğinden yedek alır ve son 30 günü saklar. Yedekler `veri\yedekler` klasöründedir.
- **Yönetim → Yedekler** bölümünden istediğiniz an yedek alıp indirebilirsiniz.
- Ara sıra bir yedeği USB belleğe veya başka bir bilgisayara kopyalamanız önerilir. Bilgisayar bozulursa veriler böylece korunur.

**Yedekten geri dönmek için:**
1. Uygulamayı kapatın: `baslat.bat` penceresini kapatın, otomatik başlatma açıksa `otomatik-baslatmayi-kaldir.bat` dosyasını yönetici olarak çalıştırın.
2. `veri` klasöründeki `stok.db`, `stok.db-wal` ve `stok.db-shm` dosyalarını başka bir yere taşıyın.
3. İstediğiniz yedek dosyasını `veri` klasörüne kopyalayın ve adını `stok.db` yapın.
4. Uygulamayı yeniden başlatın.

## 9. Başka bir bilgisayara taşıma

1. Yeni bilgisayara Node.js kurun.
2. Uygulama klasörünün tamamını **`veri` klasörüyle birlikte** kopyalayın.
3. `scripts\kurulum.bat` dosyasını yönetici olarak çalıştırın.

Telefonlardaki sertifika `veri\sertifika` klasöründen geldiği için taşıma sonrasında da geçerli kalır. Yalnızca yeni bilgisayarın adresini kullanmanız gerekir.

## Sık sorulanlar

**Telefon bağlanamıyor.**
- Telefonun dükkân Wi-Fi'sına bağlı olduğundan emin olun. Misafir ağı genellikle cihazları birbirinden ayırır.
- Sunucu bilgisayarın açık olduğundan ve kurulumun yönetici olarak yapıldığından emin olun. Güvenlik duvarı izni yalnızca yönetici kurulumunda eklenir.

**Telefonda kamera açılmıyor.**
- Telefonun `https://` adresini kullandığından ve sertifikanın yüklü olduğundan emin olun.

**Port 8080 başka bir programda kullanılıyor.**
- Uygulama klasörüne `ayarlar.json` adında bir dosya oluşturun ve içine `{ "httpPort": 8090, "httpsPort": 8453 }` yazın.
- Güvenlik duvarında da bu portlara izin verin.

**Şifremi unuttum.**
- Çalışanların şifresini **Yönetim → Kullanıcılar** bölümünden siz sıfırlarsınız.
- Kendi yönetici şifrenizi unuttuysanız şunları yapın:
  1. Sunucu bilgisayarda `scripts\sifre-sifirla.bat` dosyasını çalıştırın.
  2. Kullanıcı listesinden kullanıcı adınızı bulun.
  3. Kullanıcı adınızı ve yeni şifrenizi yazın.
- Bu araç yalnızca sunucu bilgisayarın başında çalışır, telefondan veya ağdan kullanılamaz.
