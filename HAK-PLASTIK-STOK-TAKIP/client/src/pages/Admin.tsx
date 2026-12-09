import { DatabaseBackup, Download, KeyRound, Pencil, Plus, Save, Sparkles, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api, download, errorMessage } from '../api';
import { Badge, Button, Card, Confirm, Field, Modal, Notice, PageHeader, Spinner, Switch, Tabs } from '../components/ui';
import { tarih } from '../format';
import { store, useStore } from '../store';
import type { Permission, User, Warehouse } from '../types';
import { DeviceSetup } from './DeviceSetup';
import { EtaSettings } from './EtaSettings';

export function Admin() {
  const { tab = 'kullanicilar' } = useParams();
  const navigate = useNavigate();
  return (
    <div className="page">
      <PageHeader title="Yönetim" />
      <Tabs
        active={tab}
        onChange={(k) => navigate(`/yonetim/${k}`, { replace: true })}
        tabs={[
          { key: 'kullanicilar', label: 'Kullanıcılar' },
          { key: 'eta', label: 'ETA bağlantısı' },
          { key: 'depolar', label: 'Depolar' },
          { key: 'genel', label: 'Genel ayarlar' },
          { key: 'cihazlar', label: 'Cihaz bağlantısı' },
          { key: 'yedekler', label: 'Yedekler' },
        ]}
      />
      {tab === 'kullanicilar' && <Users />}
      {tab === 'eta' && <EtaSettings />}
      {tab === 'depolar' && <Warehouses />}
      {tab === 'genel' && <General />}
      {tab === 'cihazlar' && <DeviceSetup embedded />}
      {tab === 'yedekler' && <Backups />}
    </div>
  );
}

// ---------------- Kullanıcılar ----------------
interface PermInfo {
  yetkiler: { key: Permission; label: string }[];
  roller: { key: string; label: string; yetkiler: Permission[] }[];
}

function Users() {
  const me = useStore((s) => s.user)!;
  const [users, setUsers] = useState<User[] | null>(null);
  const [info, setInfo] = useState<PermInfo | null>(null);
  const [edit, setEdit] = useState<User | 'yeni' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([api<{ kullanicilar: User[] }>('/kullanicilar'), api<PermInfo>('/yetkiler')])
      .then(([u, p]) => {
        setUsers(u.kullanicilar);
        setInfo(p);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  if (error) return <Notice tone="hata">{error}</Notice>;
  if (!users || !info) return <Spinner />;

  return (
    <>
      <div className="filters">
        <span className="muted">{users.filter((u) => u.aktif).length} aktif kullanıcı</span>
        <span className="spacer" />
        <Button variant="primary" icon={<UserPlus size={18} />} onClick={() => setEdit('yeni')}>
          Kullanıcı ekle
        </Button>
      </div>
      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ad soyad</th>
                <th className="hide-mobile">Kullanıcı adı</th>
                <th>Rol</th>
                <th className="hide-mobile">Son giriş</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.aktif ? '' : 'dim'}>
                  <td>
                    {u.adSoyad} {u.id === me.id && <Badge tone="brand">Siz</Badge>} {!u.aktif && <Badge>Pasif</Badge>}
                    <small className="muted block only-mobile">{u.kullaniciAdi}</small>
                  </td>
                  <td className="hide-mobile">{u.kullaniciAdi}</td>
                  <td>{u.rolAdi}</td>
                  <td className="nowrap hide-mobile">{tarih(u.sonGiris)}</td>
                  <td className="num">
                    <Button size="sm" icon={<Pencil size={14} />} onClick={() => setEdit(u)}>
                      Düzenle
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Notice tone="bilgi">
        Roller: <b>Yönetici</b> her şeyi yapar. <b>Depo / Stok Sorumlusu</b> stok hareketi, sayım, ürün düzenleme ve raporları görür; alış fiyatlarını göremez. <b>Satış Personeli</b> ürün, stok ve
        perakende/toptan fiyatları görür, satış girer. <b>Özel</b> rolde yetkileri tek tek siz seçersiniz.
      </Notice>
      {edit && (
        <UserModal
          user={edit === 'yeni' ? null : edit}
          info={info}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            load();
          }}
        />
      )}
    </>
  );
}

function UserModal({ user, info, onClose, onSaved }: { user: User | null; info: PermInfo; onClose: () => void; onSaved: () => void }) {
  const [adSoyad, setAdSoyad] = useState(user?.adSoyad ?? '');
  const [kullaniciAdi, setKullaniciAdi] = useState(user?.kullaniciAdi ?? '');
  const [sifre, setSifre] = useState('');
  const [rol, setRol] = useState(user?.rol ?? 'satis');
  const [custom, setCustom] = useState<Permission[]>(user?.rol === 'ozel' ? user.yetkiler : []);
  const [aktif, setAktif] = useState(user?.aktif ?? true);
  const [newPass, setNewPass] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rolePerms = rol === 'ozel' ? custom : info.roller.find((r) => r.key === rol)?.yetkiler ?? [];

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (user) await api(`/kullanicilar/${user.id}`, { method: 'PUT', body: { adSoyad, rol, yetkiler: custom, aktif } });
      else await api('/kullanicilar', { method: 'POST', body: { adSoyad, kullaniciAdi, sifre, rol, yetkiler: custom } });
      store.toast(user ? 'Kullanıcı güncellendi.' : 'Kullanıcı eklendi.');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const resetPass = async () => {
    try {
      await api(`/kullanicilar/${user!.id}/sifre`, { method: 'POST', body: { sifre: newPass } });
      store.toast('Şifre değiştirildi. Kullanıcının açık oturumları kapatıldı.');
      setNewPass('');
    } catch (err) {
      store.toast(errorMessage(err), 'hata');
    }
  };

  return (
    <Modal title={user ? `Kullanıcı: ${user.adSoyad}` : 'Yeni kullanıcı'} onClose={onClose} wide>
      <form onSubmit={save} className="stack">
        <div className="form-grid">
          <Field label="Ad soyad">
            <input className="input" value={adSoyad} onChange={(e) => setAdSoyad(e.target.value)} required autoFocus />
          </Field>
          <Field label="Kullanıcı adı" hint={user ? 'Değiştirilemez' : 'Boşluksuz, örn. ahmet'}>
            <input className="input" value={kullaniciAdi} onChange={(e) => setKullaniciAdi(e.target.value)} required disabled={!!user} autoCapitalize="none" />
          </Field>
          {!user && (
            <Field label="Şifre" hint="En az 6 karakter. Kullanıcıya siz iletin.">
              <input className="input" type="text" value={sifre} onChange={(e) => setSifre(e.target.value)} required minLength={6} autoComplete="new-password" />
            </Field>
          )}
          <Field label="Rol">
            <select className="input" value={rol} onChange={(e) => setRol(e.target.value)}>
              {info.roller.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <fieldset className="perm-list">
          <legend>Yetkiler {rol !== 'ozel' && <small className="muted">(rolden gelir; tek tek seçmek için "Özel" rolünü seçin)</small>}</legend>
          {info.yetkiler.map((p) => (
            <label key={p.key} className="check">
              <input
                type="checkbox"
                checked={rolePerms.includes(p.key)}
                disabled={rol !== 'ozel'}
                onChange={(e) => setCustom(e.target.checked ? [...custom, p.key] : custom.filter((x) => x !== p.key))}
              />
              <span>{p.label}</span>
            </label>
          ))}
        </fieldset>
        {user && <Switch checked={aktif} onChange={setAktif} label="Hesap aktif" hint="Pasif kullanıcı giriş yapamaz; geçmiş kayıtları silinmez." />}
        {error && <Notice tone="hata">{error}</Notice>}
        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit" variant="primary" loading={saving} icon={<Save size={16} />}>
            Kaydet
          </Button>
        </div>
      </form>
      {user && (
        <div className="stack section-sep">
          <h3 className="sub-title">
            <KeyRound size={16} /> Şifre sıfırla
          </h3>
          <div className="inline-form">
            <input className="input" type="text" placeholder="Yeni şifre (en az 6 karakter)" value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password" />
            <Button onClick={resetPass} disabled={newPass.length < 6}>
              Şifreyi değiştir
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ---------------- Depolar ----------------
function Warehouses() {
  const [list, setList] = useState<Warehouse[] | null>(null);
  const [kod, setKod] = useState('');
  const [ad, setAd] = useState('');
  const [editing, setEditing] = useState<{ id: number; ad: string } | null>(null);
  const load = useCallback(() => {
    api<{ depolar: Warehouse[] }>('/depolar').then((r) => setList(r.depolar));
  }, []);
  useEffect(load, [load]);

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      store.toast(msg);
      load();
      void store.refreshCatalog();
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    }
  };

  if (!list) return <Spinner />;
  return (
    <div className="stack">
      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="hide-mobile">Kod</th>
                <th>Depo adı</th>
                <th className="hide-mobile">Kaynak</th>
                <th className="hide-mobile">Durum</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((w) => (
                <tr key={w.id} className={w.aktif ? '' : 'dim'}>
                  <td className="hide-mobile">{w.kod}</td>
                  <td>
                    {editing?.id === w.id ? (
                      <div className="inline-form">
                        <input className="input" value={editing.ad} onChange={(e) => setEditing({ ...editing, ad: e.target.value })} autoFocus />
                        <Button size="sm" variant="primary" onClick={() => run(() => api(`/depolar/${w.id}`, { method: 'PUT', body: { ad: editing.ad } }), 'Depo güncellendi.').then(() => setEditing(null))}>
                          Kaydet
                        </Button>
                      </div>
                    ) : (
                      <>
                        {w.ad}
                        <small className="muted block only-mobile">
                          {w.kod} · {w.kaynak === 'eta' ? 'ETA' : 'Uygulama'} · {w.aktif ? 'Aktif' : 'Pasif'}
                        </small>
                      </>
                    )}
                  </td>
                  <td className="hide-mobile">{w.kaynak === 'eta' ? <Badge tone="eta">ETA</Badge> : 'Uygulama'}</td>
                  <td className="hide-mobile">{w.aktif ? <Badge tone="good">Aktif</Badge> : <Badge>Pasif</Badge>}</td>
                  <td className="num nowrap">
                    <Button size="sm" variant="ghost" icon={<Pencil size={14} />} onClick={() => setEditing({ id: w.id, ad: w.ad })} aria-label="Adını değiştir" />
                    <Button size="sm" onClick={() => run(() => api(`/depolar/${w.id}`, { method: 'PUT', body: { aktif: !w.aktif } }), w.aktif ? 'Depo pasife alındı.' : 'Depo aktifleştirildi.')}>
                      {w.aktif ? 'Pasife al' : 'Aktifleştir'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Depo ekle">
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            void run(() => api('/depolar', { method: 'POST', body: { kod, ad } }), 'Depo eklendi.').then(() => {
              setKod('');
              setAd('');
            });
          }}
        >
          <input className="input" placeholder="Kod (ör. DEPO2)" value={kod} onChange={(e) => setKod(e.target.value)} required />
          <input className="input" placeholder="Depo adı (ör. Arka Depo)" value={ad} onChange={(e) => setAd(e.target.value)} required />
          <Button type="submit" variant="primary" icon={<Plus size={16} />}>
            Ekle
          </Button>
        </form>
        <p className="muted small">ETA'dan gelen depolar senkron sırasında otomatik eklenir.</p>
      </Card>
    </div>
  );
}

// ---------------- Genel ayarlar ----------------
interface GeneralSettings {
  firmaAdi: string;
  kdvDahil: boolean;
  dusukKarEsigi: number;
  negatifStok: boolean;
  varsayilanDepoId: number | null;
}

function General() {
  const warehouses = useStore((s) => s.warehouses);
  const [g, setG] = useState<GeneralSettings | null>(null);
  const [esik, setEsik] = useState('');
  const [saving, setSaving] = useState(false);
  const [sampleCount, setSampleCount] = useState<number | null>(null);
  const [askDelete, setAskDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadSample = () => api<{ adet: number }>('/ornek-veri').then((r) => setSampleCount(r.adet));
  useEffect(() => {
    api<{ genel: GeneralSettings }>('/ayarlar').then((r) => {
      setG(r.genel);
      setEsik(String(r.genel.dusukKarEsigi));
    });
    void loadSample();
  }, []);

  if (!g) return <Spinner />;
  const save = async () => {
    setSaving(true);
    try {
      const r = await api<{ genel: GeneralSettings }>('/ayarlar', { method: 'PUT', body: { ...g, dusukKarEsigi: esik } });
      setG(r.genel);
      store.toast('Ayarlar kaydedildi.');
      void store.refreshCatalog();
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setSaving(false);
    }
  };

  const sample = async (load: boolean) => {
    setBusy(true);
    try {
      if (load) await api('/ornek-veri', { method: 'POST' });
      else await api('/ornek-veri', { method: 'DELETE' });
      await store.refreshCatalog(true);
      await loadSample();
      store.toast(load ? 'Örnek ürünler yüklendi.' : 'Örnek ürünler silindi.');
      setAskDelete(false);
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack narrow-block">
      <Card title="Genel">
        <div className="stack">
          <Field label="Firma adı" hint="Menüde görünür">
            <input className="input" value={g.firmaAdi} onChange={(e) => setG({ ...g, firmaAdi: e.target.value })} />
          </Field>
          <Switch checked={g.kdvDahil} onChange={(v) => setG({ ...g, kdvDahil: v })} label="Satış fiyatları KDV dahil" hint="ETA'daki fiyatlarınız KDV hariç ise kapatın; ekranlarda iki fiyat da gösterilir." />
          <Field label="Düşük kâr uyarı eşiği (%)" hint="Alışa göre kâr bu oranın altındaysa Fiyat Kontrol'de uyarı verilir.">
            <input className="input" inputMode="decimal" value={esik} onChange={(e) => setEsik(e.target.value)} />
          </Field>
          <Switch checked={g.negatifStok} onChange={(v) => setG({ ...g, negatifStok: v })} label="Stok eksiye düşebilir" hint="Kapalıysa stoktan fazla çıkış yapılamaz." />
          <Field label="Varsayılan depo">
            <select className="input" value={g.varsayilanDepoId ?? ''} onChange={(e) => setG({ ...g, varsayilanDepoId: Number(e.target.value) || null })}>
              <option value="">İlk depo</option>
              {warehouses
                .filter((w) => w.aktif)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.ad}
                  </option>
                ))}
            </select>
          </Field>
          <Button variant="primary" icon={<Save size={16} />} onClick={save} loading={saving}>
            Kaydet
          </Button>
        </div>
      </Card>
      <Card title="Örnek ürünler (deneme için)">
        <p className="muted">
          Uygulamayı denemek için 30 örnek plastik ürün ve 45 günlük örnek hareket yüklenebilir. Örnek ürünlerin kodu <code>ORN-</code> ile başlar ve tek tuşla silinir.
        </p>
        {sampleCount === null ? null : sampleCount > 0 ? (
          <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => setAskDelete(true)}>
            {sampleCount} örnek ürünü sil
          </Button>
        ) : (
          <Button icon={<Sparkles size={16} />} onClick={() => sample(true)} loading={busy}>
            Örnek ürünleri yükle
          </Button>
        )}
      </Card>
      {askDelete && (
        <Confirm
          title="Örnek ürünleri sil"
          text="ORN- ile başlayan tüm örnek ürünler, hareketleri ve fiyat geçmişleri silinecek. Gerçek ürünleriniz etkilenmez."
          danger
          confirmLabel="Sil"
          loading={busy}
          onConfirm={() => sample(false)}
          onClose={() => setAskDelete(false)}
        />
      )}
    </div>
  );
}

// ---------------- Yedekler ----------------
interface Backup {
  ad: string;
  boyut: number;
  tarih: string;
}

function Backups() {
  const [list, setList] = useState<Backup[] | null>(null);
  const [dir, setDir] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    api<{ yedekler: Backup[]; klasor: string }>('/yedekler').then((r) => {
      setList(r.yedekler);
      setDir(r.klasor);
    });
  }, []);
  useEffect(load, [load]);
  return (
    <div className="stack">
      <Notice tone="bilgi" title="Yedekler">
        Veritabanının yedeği her gün otomatik alınır ve son 30 gün saklanır. Yedekler sunucu bilgisayarda <code className="break">{dir}</code> klasöründedir. Bilgisayar bozulmasına karşı ara sıra bir yedeği USB belleğe
        veya başka bir yere kopyalamanızı öneririz.
      </Notice>
      <div className="filters">
        <Button
          variant="primary"
          icon={<DatabaseBackup size={18} />}
          loading={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await api('/yedekler', { method: 'POST' });
              store.toast('Yedek alındı.');
              load();
            } catch (e) {
              store.toast(errorMessage(e), 'hata');
            } finally {
              setBusy(false);
            }
          }}
        >
          Şimdi yedek al
        </Button>
      </div>
      {!list ? (
        <Spinner />
      ) : (
        <Card pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="hide-mobile">Dosya</th>
                  <th>Tarih</th>
                  <th className="num hide-mobile">Boyut</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((b) => (
                  <tr key={b.ad}>
                    <td className="hide-mobile">{b.ad}</td>
                    <td>
                      {tarih(b.tarih)}
                      <small className="muted block only-mobile">{(b.boyut / 1024 / 1024).toFixed(1)} MB</small>
                    </td>
                    <td className="num hide-mobile">{(b.boyut / 1024 / 1024).toFixed(1)} MB</td>
                    <td className="num">
                      <Button size="sm" icon={<Download size={14} />} onClick={() => download(`/yedekler/${encodeURIComponent(b.ad)}`).catch((e) => store.toast(errorMessage(e), 'hata'))}>
                        İndir
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
