import { Apple, Download, Laptop, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { Card, Notice, PageHeader, Spinner } from '../components/ui';

interface Conn {
  bilgisayarAdi: string;
  http: string[];
  https: string[];
  sertifika: string | null;
  qr: string | null;
  qrAdres: string | null;
  anaAdres: string | null;
}

export function DeviceSetup({ embedded }: { embedded?: boolean }) {
  const [c, setC] = useState<Conn | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Conn>('/baglanti')
      .then(setC)
      .catch((e) => setError(errorMessage(e)));
  }, []);
  const secure = window.isSecureContext;
  const httpBase = c?.http[0] ?? '';
  const certUrl = c?.sertifika ? `${httpBase}${c.sertifika}` : null;

  return (
    <div className={embedded ? 'stack' : 'page narrow'}>
      {!embedded && <PageHeader title="Cihaz bağlantısı" subtitle="Telefon, tablet ve diğer bilgisayarlardan uygulamaya bağlanma." />}
      {error && <Notice tone="hata">{error}</Notice>}
      {!c ? (
        !error && <Spinner />
      ) : (
        <>
          <Notice tone={secure ? 'basari' : 'uyari'} title={secure ? 'Bu cihaz güvenli bağlantıda' : 'Bu cihaz güvenli bağlantıda değil'}>
            {secure
              ? 'Kamerayla barkod okuma ve internet kesildiğinde çalışmaya devam etme açık.'
              : 'Kamerayla barkod okuma ve çevrimdışı çalışma için aşağıdaki adımlarla sertifikayı yükleyip https:// adresini kullanın.'}
          </Notice>

          <Card title="Bağlantı adresi">
            <div className="device-qr">
              {c.qr && <div className="qr" dangerouslySetInnerHTML={{ __html: c.qr }} aria-label={`QR kod: ${c.qrAdres ?? ''}`} title={c.qrAdres ?? undefined} />}
              <div className="stack">
                <p>
                  <Wifi size={16} /> Telefon dükkânın <b>Wi-Fi ağına</b> bağlıyken QR kodu telefon kamerasıyla okutun. Telefonda bu kurulum sayfası açılır; aşağıdaki adımlarla
                  sertifikayı yükledikten sonra güvenli adresi açın:
                </p>
                {c.https.map((u) => (
                  <code key={u} className="addr">
                    {u}
                  </code>
                ))}
                {!secure && c.https[0] && (
                  <a className="btn btn-primary" href={`${c.https[0]}/`}>
                    <ShieldCheck size={18} /> Sertifikayı yükledim, güvenli adresi aç
                  </a>
                )}
                <p className="muted small">
                  Bilgisayarlar için (kamera gerekmiyorsa): {c.http.map((u) => <code key={u}>{u}</code>)}
                </p>
                <p className="muted small">Sunucu bilgisayar: {c.bilgisayarAdi}. Bu bilgisayara sabit IP verilmesi önerilir (modem ayarlarından).</p>
              </div>
            </div>
          </Card>

          {certUrl && (
            <>
              <Card
                title={
                  <>
                    <Smartphone size={18} /> Android telefon / tablet (bir kez yapılır)
                  </>
                }
              >
                <ol className="steps">
                  <li>
                    Sertifikayı indirin:{' '}
                    <a className="btn btn-secondary btn-sm" href={certUrl} download>
                      <Download size={14} /> <span>hak-plastik-yerel.crt</span>
                    </a>
                  </li>
                  <li>
                    <b>Ayarlar → Güvenlik (ve gizlilik) → Diğer güvenlik ayarları / Şifreleme ve kimlik bilgileri → Sertifika yükle → CA sertifikası</b> yolunu izleyin, "Yine de yükle" deyip indirdiğiniz
                    dosyayı seçin. (Menü adları markaya göre biraz değişebilir; ayarlarda "sertifika" diye aratabilirsiniz.)
                  </li>
                  <li>Chrome ile yukarıdaki https:// adresini açın.</li>
                  <li>
                    Chrome menüsünden (⋮) <b>Ana ekrana ekle / Uygulamayı yükle</b> deyin. Artık uygulama gibi açılır.
                  </li>
                </ol>
              </Card>
              <Card
                title={
                  <>
                    <Apple size={18} /> iPhone / iPad (bir kez yapılır)
                  </>
                }
              >
                <ol className="steps">
                  <li>
                    <b>Safari</b> ile bu sayfayı açıp sertifikayı indirin:{' '}
                    <a className="btn btn-secondary btn-sm" href={certUrl} download>
                      <Download size={14} /> <span>hak-plastik-yerel.crt</span>
                    </a>{' '}
                    → "İzin ver".
                  </li>
                  <li>
                    <b>Ayarlar → Genel → VPN ve Cihaz Yönetimi</b> → indirilen profili seçip <b>Yükle</b>.
                  </li>
                  <li>
                    <b>Ayarlar → Genel → Hakkında → Sertifika Güven Ayarları</b> → "HAK Plastik Stok Takip Yerel Sertifika" anahtarını açın.
                  </li>
                  <li>Safari'de https:// adresini açın, Paylaş → <b>Ana Ekrana Ekle</b>.</li>
                </ol>
              </Card>
              <Card
                title={
                  <>
                    <Laptop size={18} /> Windows bilgisayar (isteğe bağlı)
                  </>
                }
              >
                <ol className="steps">
                  <li>Bilgisayarlarda http:// adresi yeterlidir. USB barkod okuyucu doğrudan çalışır.</li>
                  <li>
                    Bilgisayarda da çevrimdışı çalışma isterseniz sertifikayı indirip çift tıklayın → <b>Sertifika Yükle → Yerel Makine → Güvenilen Kök Sertifika Yetkilileri</b> → Son. Sonra https://
                    adresini kullanın.
                  </li>
                </ol>
              </Card>
              <p className="muted small">
                <ShieldCheck size={14} /> Bu sertifika yalnızca dükkân içindeki bağlantıyı şifrelemek için uygulamanın kendisi tarafından üretildi; internetteki başka sitelerle ilgisi yoktur.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
