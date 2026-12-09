import { KeyRound, LogOut, Smartphone, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api, errorMessage } from '../api';
import { Button, Card, Field, Notice, PageHeader } from '../components/ui';
import { onceKi } from '../format';
import { store, useStore } from '../store';

export function Account() {
  const user = useStore((s) => s.user)!;
  const lastCatalogAt = useStore((s) => s.lastCatalogAt);
  const productCount = useStore((s) => s.products.length);
  const version = useStore((s) => s.version);
  const [eski, setEski] = useState('');
  const [yeni, setYeni] = useState('');
  const [yeni2, setYeni2] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const change = async (e: FormEvent) => {
    e.preventDefault();
    if (yeni !== yeni2) return setMsg({ ok: false, text: 'Yeni şifreler aynı değil.' });
    setBusy(true);
    try {
      await api('/ben/sifre', { method: 'POST', body: { eskiSifre: eski, yeniSifre: yeni } });
      setMsg({ ok: true, text: 'Şifreniz değiştirildi. Diğer cihazlardaki oturumlarınız kapatıldı.' });
      setEski('');
      setYeni('');
      setYeni2('');
    } catch (err) {
      setMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page narrow">
      <PageHeader title="Hesabım" subtitle={`${user.adSoyad} · ${user.kullaniciAdi} · ${user.rolAdi}`} />
      <Card title="Şifre değiştir">
        <form onSubmit={change} className="stack">
          <Field label="Mevcut şifre">
            <input className="input" type="password" value={eski} onChange={(e) => setEski(e.target.value)} required autoComplete="current-password" />
          </Field>
          <Field label="Yeni şifre" hint="En az 6 karakter">
            <input className="input" type="password" value={yeni} onChange={(e) => setYeni(e.target.value)} required minLength={6} autoComplete="new-password" />
          </Field>
          <Field label="Yeni şifre (tekrar)">
            <input className="input" type="password" value={yeni2} onChange={(e) => setYeni2(e.target.value)} required minLength={6} autoComplete="new-password" />
          </Field>
          {msg && <Notice tone={msg.ok ? 'basari' : 'hata'}>{msg.text}</Notice>}
          <Button type="submit" variant="primary" loading={busy} icon={<KeyRound size={16} />}>
            Şifreyi değiştir
          </Button>
        </form>
      </Card>
      <Card title="Bu cihaz">
        <div className="stack">
          <p className="muted">
            Bu cihazda {productCount} ürün kayıtlı (çevrimdışı kullanım için). Son güncelleme: {onceKi(lastCatalogAt)}. Bağlantı: {window.isSecureContext ? 'güvenli (https)' : 'güvenli değil (http)'}.
          </p>
          <Link to="/cihaz" className="btn btn-secondary">
            <Smartphone size={16} /> <span>Telefon / tablet kurulumu</span>
          </Link>
          <Button
            icon={<Trash2 size={16} />}
            onClick={async () => {
              await store.clearDeviceCache();
              store.toast('Bu cihazdaki ürün verileri yeniden yüklendi.');
            }}
          >
            Cihazdaki ürün verilerini yeniden yükle
          </Button>
          <Button variant="danger" icon={<LogOut size={16} />} onClick={() => void store.logout()}>
            Çıkış yap
          </Button>
        </div>
      </Card>
      <p className="muted small center">HAK PLASTİK STOK TAKİP{version && ` · sürüm ${version}`}</p>
    </div>
  );
}
