import { KeyRound, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { errorMessage, OfflineError } from '../api';
import { Button, Field, Notice } from '../components/ui';
import { store, useStore } from '../store';

function AuthShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  const version = useStore((s) => s.version);
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/icon.svg" alt="" width={56} height={56} />
          <div>
            <strong>HAK PLASTİK</strong>
            <span>STOK TAKİP</span>
          </div>
        </div>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </div>
      <p className="auth-foot muted small">Perakende ve toptan stok & fiyat kontrolü{version ? ` · sürüm ${version}` : ''}</p>
    </div>
  );
}

export function Login() {
  const [kullaniciAdi, setUser] = useState('');
  const [sifre, setPass] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await store.login(kullaniciAdi.trim(), sifre);
    } catch (err) {
      setError(err instanceof OfflineError ? 'Sunucuya ulaşılamıyor. Dükkândaki bilgisayarın açık olduğundan ve aynı Wi-Fi ağına bağlı olduğunuzdan emin olun.' : errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Giriş yap" subtitle="Kullanıcı adınız ve şifrenizle giriş yapın.">
      <form onSubmit={submit} className="stack">
        <Field label="Kullanıcı adı">
          <input className="input" autoFocus autoCapitalize="none" autoComplete="username" value={kullaniciAdi} onChange={(e) => setUser(e.target.value)} required />
        </Field>
        <Field label="Şifre">
          <input className="input" type="password" autoComplete="current-password" value={sifre} onChange={(e) => setPass(e.target.value)} required />
        </Field>
        {error && <Notice tone="hata">{error}</Notice>}
        <Button variant="primary" size="lg" type="submit" loading={loading} icon={<KeyRound size={18} />}>
          Giriş yap
        </Button>
        <p className="muted small">Şifrenizi unuttuysanız yöneticiden sıfırlamasını isteyin.</p>
      </form>
    </AuthShell>
  );
}

export function Setup() {
  const [form, setForm] = useState({ adSoyad: '', kullaniciAdi: '', sifre: '', sifre2: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.sifre !== form.sifre2) return setError('Şifreler aynı değil.');
    setLoading(true);
    setError(null);
    try {
      await store.setup({ adSoyad: form.adSoyad.trim(), kullaniciAdi: form.kullaniciAdi.trim(), sifre: form.sifre });
      store.toast('Hoş geldiniz! Yönetici hesabınız oluşturuldu.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="İlk kurulum" subtitle="Uygulamanın yöneticisi siz olacaksınız. Diğer kullanıcıları sonra siz ekleyeceksiniz.">
      <form onSubmit={submit} className="stack">
        <Notice tone="bilgi" title="Yönetici hesabı">
          Bu hesap tüm yetkilere sahiptir: kullanıcı ekleme, yetki verme, fiyatlar, ETA bağlantısı ve yedekler.
        </Notice>
        <Field label="Adınız soyadınız">
          <input className="input" autoFocus value={form.adSoyad} onChange={set('adSoyad')} required />
        </Field>
        <Field label="Kullanıcı adı" hint="Boşluksuz, örn. yonetici">
          <input className="input" autoCapitalize="none" autoComplete="username" value={form.kullaniciAdi} onChange={set('kullaniciAdi')} required />
        </Field>
        <Field label="Şifre" hint="En az 6 karakter">
          <input className="input" type="password" autoComplete="new-password" value={form.sifre} onChange={set('sifre')} required minLength={6} />
        </Field>
        <Field label="Şifre (tekrar)">
          <input className="input" type="password" autoComplete="new-password" value={form.sifre2} onChange={set('sifre2')} required minLength={6} />
        </Field>
        {error && <Notice tone="hata">{error}</Notice>}
        <Button variant="primary" size="lg" type="submit" loading={loading} icon={<ShieldCheck size={18} />}>
          Yönetici hesabını oluştur
        </Button>
      </form>
    </AuthShell>
  );
}
