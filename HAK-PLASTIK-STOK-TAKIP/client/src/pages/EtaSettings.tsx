import { CheckCircle2, Database, Eye, Play, PlugZap, RefreshCw, RotateCcw, Save, Search, Table2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { Badge, Button, Card, Field, Notice, Spinner, Switch } from '../components/ui';
import { onceKi, tarih } from '../format';
import { store } from '../store';

type QueryKind = 'urunler' | 'stoklar' | 'satislar';

interface EtaSettingsData {
  etkin: boolean;
  sunucu: string;
  ornekAdi: string;
  port: number | null;
  veritabani: string;
  kullanici: string;
  sifreKayitli: boolean;
  sifreleme: boolean;
  sertifikayaGuven: boolean;
  araliDakika: number;
  fiyatlarEtadan: boolean;
  stoklarEtadan: boolean;
  satisGunu: number;
  sorgular: Record<QueryKind, string>;
}

interface EtaResponse {
  ayarlar: EtaSettingsData;
  sutunlar: Record<QueryKind, { zorunlu: string[]; istege: string[]; aciklama: string }>;
  varsayilanSorgular: Record<QueryKind, string>;
  calisiyor: boolean;
  sonSenkron: { durum: string; mesaj: string; bitis: string | null; sonBasarili: string | null } | null;
  gunluk: { id: number; baslangic: string; bitis: string | null; durum: string; mesaj: string | null }[];
}

const QUERY_TITLES: Record<QueryKind, string> = {
  urunler: 'Ürünler (stok kartları) — zorunlu',
  stoklar: 'Depo bazında stok miktarları',
  satislar: 'Satışlar (en çok satanlar raporu için) — isteğe bağlı',
};

function DataTable({ rows }: { rows: Record<string, unknown>[] }) {
  if (!rows.length) return <p className="muted small">Satır yok.</p>;
  const cols = Object.keys(rows[0]);
  const fmt = (v: unknown) => (v === null || v === undefined ? '' : v instanceof Object ? JSON.stringify(v) : String(v));
  return (
    <div className="table-wrap data-preview">
      <table className="table compact mono">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {cols.map((c) => (
                <td key={c}>{fmt(r[c])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EtaSettings() {
  const [data, setData] = useState<EtaResponse | null>(null);
  const [form, setForm] = useState<EtaSettingsData | null>(null);
  const [sifre, setSifre] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(() => {
    api<EtaResponse>('/eta')
      .then((r) => {
        setData(r);
        setForm((f) => f ?? r.ayarlar);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  if (error) return <Notice tone="hata">{error}</Notice>;
  if (!data || !form) return <Spinner />;

  const set = <K extends keyof EtaSettingsData>(k: K, v: EtaSettingsData[K]) => setForm({ ...form, [k]: v });
  const baglanti = { sunucu: form.sunucu, ornekAdi: form.ornekAdi, port: form.port || undefined, veritabani: form.veritabani, kullanici: form.kullanici, sifre: sifre || undefined, sifreleme: form.sifreleme, sertifikayaGuven: form.sertifikayaGuven };

  const test = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const r = await api<{ bilgi: { surum: string; veritabani: string; kullanici: string } }>('/eta/test', { method: 'POST', body: { baglanti }, timeoutMs: 60_000 });
      setTestResult({ ok: true, text: `Bağlantı başarılı. Veritabanı: ${r.bilgi.veritabani ?? '(seçilmedi)'} · Kullanıcı: ${r.bilgi.kullanici} · ${r.bilgi.surum}` });
    } catch (e) {
      setTestResult({ ok: false, text: errorMessage(e) });
    } finally {
      setTesting(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await api<{ ayarlar: EtaSettingsData }>('/eta', { method: 'PUT', body: { ...form, sifre: sifre || undefined }, timeoutMs: 60_000 });
      setForm(r.ayarlar);
      setSifre('');
      store.toast('ETA ayarları kaydedildi.');
      load();
      void store.refreshCatalog(true);
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setSaving(false);
    }
  };

  const syncNow = async () => {
    setSyncing(true);
    try {
      const r = await api<{ mesaj: string }>('/eta/senkronize', { method: 'POST', timeoutMs: 300_000 });
      store.toast(r.mesaj);
      await store.refreshCatalog();
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setSyncing(false);
      load();
    }
  };

  return (
    <div className="stack eta">
      <Card>
        <div className="eta-strip">
          <Database size={22} />
          <div>
            <strong>Durum: {form.etkin ? 'Otomatik senkron açık' : 'Otomatik senkron kapalı'}</strong>
            <div className="muted small">
              {data.sonSenkron
                ? data.sonSenkron.durum === 'hata'
                  ? `Son deneme başarısız (${tarih(data.sonSenkron.bitis)}): ${data.sonSenkron.mesaj}`
                  : `Son başarılı senkron ${onceKi(data.sonSenkron.sonBasarili)} · ${data.sonSenkron.mesaj ?? ''}`
                : 'Henüz senkron yapılmadı.'}
            </div>
          </div>
          <Button icon={<RefreshCw size={16} className={syncing ? 'spin' : ''} />} onClick={syncNow} loading={syncing} disabled={!data.ayarlar.sunucu}>
            Şimdi senkronize et
          </Button>
        </div>
      </Card>

      <Notice tone="bilgi" title="Nasıl çalışır?">
        ETA:SQL verilerini Microsoft SQL Server'da tutar. Uygulama, birkaç dakikada bir bu veritabanından ürünleri, fiyatları ve stok miktarlarını <b>yalnızca okur</b>; ETA'ya hiçbir şey yazmaz.
        Güvenlik için ETA bayinizden veya bilgi işlemcinizden <b>sadece okuma yetkisi olan (db_datareader)</b> ayrı bir SQL kullanıcısı isteyin.
      </Notice>

      <Card title="1. Bağlantı bilgileri">
        <div className="form-grid">
          <Field label="SQL Server adresi" hint="ETA'nın kurulu olduğu bilgisayarın adı veya IP adresi (ör. 192.168.1.10 ya da SUNUCU)">
            <input className="input" value={form.sunucu} onChange={(e) => set('sunucu', e.target.value)} placeholder="192.168.1.10" />
          </Field>
          <Field label="SQL örnek (instance) adı" hint="Varsa, ör. ETASQL veya SQLEXPRESS. Bilmiyorsanız boş bırakın.">
            <input className="input" value={form.ornekAdi} onChange={(e) => set('ornekAdi', e.target.value)} />
          </Field>
          <Field label="Port" hint="Örnek adı girildiyse gerekmez. Varsayılan 1433.">
            <input className="input" inputMode="numeric" value={form.port ?? ''} onChange={(e) => set('port', Number(e.target.value) || null)} placeholder="1433" />
          </Field>
          <Field label="Veritabanı adı" hint="ETA'da her firma/yıl için ayrı veritabanı olabilir. Aşağıdan listeleyip seçebilirsiniz.">
            <input className="input" value={form.veritabani} onChange={(e) => set('veritabani', e.target.value)} />
          </Field>
          <Field label="SQL kullanıcı adı">
            <input className="input" value={form.kullanici} onChange={(e) => set('kullanici', e.target.value)} autoComplete="off" />
          </Field>
          <Field label="SQL şifresi" hint={form.sifreKayitli ? 'Şifre kayıtlı. Değiştirmek için yenisini yazın.' : 'Şifre sunucuda saklanır, ekranda bir daha gösterilmez.'}>
            <input className="input" type="password" value={sifre} onChange={(e) => setSifre(e.target.value)} autoComplete="new-password" placeholder={form.sifreKayitli ? '••••••••' : ''} />
          </Field>
        </div>
        <div className="stack">
          <Switch checked={form.sifreleme} onChange={(v) => set('sifreleme', v)} label="Bağlantıyı şifrele (encrypt)" hint="Genellikle kapalı kalabilir. SQL Server şifreleme istiyorsa açın." />
        </div>
        <div className="btn-row">
          <Button icon={<PlugZap size={16} />} onClick={test} loading={testing} disabled={!form.sunucu || !form.kullanici}>
            Bağlantıyı test et
          </Button>
        </div>
        {testResult && (
          <Notice tone={testResult.ok ? 'basari' : 'hata'}>
            {testResult.text}
            {!testResult.ok && (
              <div className="small muted">
                Kontrol edin: sunucu adresi ve örnek adı doğru mu, SQL Server "TCP/IP" bağlantısına açık mı, Windows güvenlik duvarı 1433 (veya SQL Browser için 1434 UDP) portuna izin veriyor mu?
              </div>
            )}
          </Notice>
        )}
      </Card>

      <Explorer baglanti={baglanti} onPickDb={(db) => set('veritabani', db)} />

      <Card title="3. Sorgular">
        <p className="muted">
          Uygulama aşağıdaki sorgularla ETA'dan veri okur. Sütunlara <code>AS kod</code>, <code>AS ad</code> gibi takma adlar verilmelidir. Örnek sorgulardaki tablo/sütun adları{' '}
          <b>tahminidir</b>; "Tabloları incele" bölümünden gerçek adları bulup düzeltin ve "Sorguyu dene" ile kontrol edin.
        </p>
        {(Object.keys(QUERY_TITLES) as QueryKind[]).map((k) => (
          <QueryEditor
            key={k}
            kind={k}
            title={QUERY_TITLES[k]}
            spec={data.sutunlar[k]}
            value={form.sorgular[k] ?? ''}
            onChange={(v) => set('sorgular', { ...form.sorgular, [k]: v })}
            onReset={() => set('sorgular', { ...form.sorgular, [k]: data.varsayilanSorgular[k] })}
            baglanti={baglanti}
          />
        ))}
      </Card>

      <Card title="4. Senkron ayarları">
        <div className="stack">
          <Switch checked={form.fiyatlarEtadan} onChange={(v) => set('fiyatlarEtadan', v)} label="Fiyatlar ETA'dan gelsin" hint="Açıkken ETA ürünlerinin alış/perakende/toptan fiyatı uygulamada değiştirilemez; değişiklik ETA'da yapılır." />
          <Switch checked={form.stoklarEtadan} onChange={(v) => set('stoklarEtadan', v)} label="Stok miktarları ETA'dan gelsin" hint="Açıkken ETA ürünleri için uygulamada giriş/çıkış yapılmaz (sayım yapılabilir, farklar raporlanır)." />
          <div className="form-grid">
            <Field label="Kaç dakikada bir?">
              <input className="input" inputMode="numeric" value={form.araliDakika} onChange={(e) => set('araliDakika', Number(e.target.value) || 5)} />
            </Field>
            <Field label="Satış geçmişi (gün)" hint="Satış sorgusundaki @baslangic bu kadar gün öncesidir.">
              <input className="input" inputMode="numeric" value={form.satisGunu} onChange={(e) => set('satisGunu', Number(e.target.value) || 365)} />
            </Field>
          </div>
          <Switch checked={form.etkin} onChange={(v) => set('etkin', v)} label={<b>Otomatik senkronu aç</b>} hint="Sorgular denendikten sonra açın. İlk senkronda ETA ürünleri uygulamaya eklenir; aynı koda sahip mevcut ürünler ETA ürünüyle eşleşir." />
        </div>
        <div className="form-actions">
          <Button variant="primary" size="lg" icon={<Save size={18} />} onClick={save} loading={saving}>
            Ayarları kaydet
          </Button>
        </div>
      </Card>

      {data.gunluk.length > 0 && (
        <Card title="Senkron günlüğü" pad={false}>
          <div className="table-wrap">
            <table className="table compact">
              <thead>
                <tr>
                  <th>Zaman</th>
                  <th>Durum</th>
                  <th>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {data.gunluk.map((l) => (
                  <tr key={l.id}>
                    <td className="nowrap">{tarih(l.baslangic)}</td>
                    <td>
                      {l.durum === 'basarili' ? (
                        <Badge tone="good" icon={<CheckCircle2 size={12} />}>
                          Başarılı
                        </Badge>
                      ) : l.durum === 'hata' ? (
                        <Badge tone="critical" icon={<XCircle size={12} />}>
                          Hata
                        </Badge>
                      ) : (
                        <Badge tone="brand">Çalışıyor</Badge>
                      )}
                    </td>
                    <td className="small">{l.mesaj}</td>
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

function Explorer({ baglanti, onPickDb }: { baglanti: Record<string, unknown>; onPickDb: (db: string) => void }) {
  const [dbs, setDbs] = useState<{ ad: string }[] | null>(null);
  const [tables, setTables] = useState<{ sema: string; tablo: string; satir: number }[] | null>(null);
  const [filter, setFilter] = useState('STK');
  const [table, setTable] = useState<{ sema: string; tablo: string } | null>(null);
  const [cols, setCols] = useState<{ sutun: string; tip: string; uzunluk: number | null }[] | null>(null);
  const [preview, setPreview] = useState<Record<string, unknown>[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async <T,>(key: string, body: Record<string, unknown>, fn: (rows: T) => void) => {
    setBusy(key);
    setError(null);
    try {
      const r = await api<{ satirlar: T }>('/eta/kesfet', { method: 'POST', body: { baglanti, ...body }, timeoutMs: 60_000 });
      fn(r.satirlar);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card title="2. Veritabanını incele (gerçek tablo ve sütun adlarını bulmak için)">
      <div className="btn-row wrap">
        <Button icon={<Database size={16} />} loading={busy === 'db'} onClick={() => run<{ ad: string }[]>('db', { islem: 'veritabanlari' }, setDbs)}>
          Veritabanlarını listele
        </Button>
        <div className="inline-form">
          <input className="input" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Tablo adında geçen (ör. STK)" aria-label="Tablo filtresi" />
          <Button icon={<Search size={16} />} loading={busy === 'tables'} onClick={() => run<typeof tables>('tables', { islem: 'tablolar', filtre: filter }, setTables)}>
            Tabloları listele
          </Button>
        </div>
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {dbs && (
        <div className="explore-list">
          <h3 className="sub-title">Veritabanları (seçmek için tıklayın)</h3>
          <div className="btn-row wrap">
            {dbs.map((d) => (
              <button key={d.ad} className={`chip ${baglanti.veritabani === d.ad ? 'on' : ''}`} onClick={() => onPickDb(d.ad)}>
                {d.ad}
              </button>
            ))}
          </div>
        </div>
      )}
      {tables && (
        <div className="explore-list">
          <h3 className="sub-title">Tablolar ({tables.length})</h3>
          <div className="btn-row wrap">
            {tables.map((t) => (
              <button
                key={`${t.sema}.${t.tablo}`}
                className={`chip ${table?.tablo === t.tablo && table?.sema === t.sema ? 'on' : ''}`}
                onClick={() => {
                  setTable(t);
                  setPreview(null);
                  void run<typeof cols>('cols', { islem: 'sutunlar', sema: t.sema, tablo: t.tablo }, setCols);
                }}
              >
                <Table2 size={14} /> {t.tablo} <small className="muted">({t.satir} satır)</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {table && cols && (
        <div className="explore-list">
          <h3 className="sub-title">
            {table.sema}.{table.tablo} sütunları
          </h3>
          <p className="mono small cols-line">{cols.map((c) => `${c.sutun} (${c.tip}${c.uzunluk ? `:${c.uzunluk}` : ''})`).join(' · ')}</p>
          <Button size="sm" icon={<Eye size={14} />} loading={busy === 'preview'} onClick={() => run<Record<string, unknown>[]>('preview', { islem: 'onizle', sema: table.sema, tablo: table.tablo }, setPreview)}>
            İlk 20 satırı göster
          </Button>
          {preview && <DataTable rows={preview} />}
        </div>
      )}
    </Card>
  );
}

function QueryEditor({
  kind,
  title,
  spec,
  value,
  onChange,
  onReset,
  baglanti,
}: {
  kind: QueryKind;
  title: string;
  spec: { zorunlu: string[]; istege: string[]; aciklama: string };
  value: string;
  onChange: (v: string) => void;
  onReset: () => void;
  baglanti: Record<string, unknown>;
}) {
  const [result, setResult] = useState<{ toplam: number; satirlar: Record<string, unknown>[]; kontrol: { eksik: string[]; bulunan?: string[]; bilinmeyen: string[] } } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const tryIt = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await api('/eta/sorgu-dene', { method: 'POST', body: { tur: kind, sorgu: value, baglanti }, timeoutMs: 180_000 }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="query-editor">
      <h3 className="sub-title">{title}</h3>
      <p className="muted small">
        {spec.aciklama} Zorunlu sütunlar: <code>{spec.zorunlu.join(', ')}</code>. İsteğe bağlı: <code>{spec.istege.join(', ')}</code>.
      </p>
      <textarea className="input mono" rows={kind === 'urunler' ? 11 : 7} value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} placeholder={kind === 'satislar' ? 'Boş bırakılabilir' : ''} />
      <div className="btn-row">
        <Button size="sm" icon={<Play size={14} />} onClick={tryIt} loading={busy} disabled={!value.trim()}>
          Sorguyu dene
        </Button>
        <Button size="sm" variant="ghost" icon={<RotateCcw size={14} />} onClick={onReset}>
          Örnek sorguyu geri yükle
        </Button>
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {result && (
        <>
          <Notice tone={result.kontrol.eksik.length ? 'hata' : 'basari'}>
            {result.toplam} satır döndü.{' '}
            {result.kontrol.eksik.length ? `Eksik zorunlu sütun: ${result.kontrol.eksik.join(', ')}.` : `Tanınan sütunlar: ${(result.kontrol.bulunan ?? []).join(', ')}.`}
            {result.kontrol.bilinmeyen.length > 0 && ` Kullanılmayacak sütunlar: ${result.kontrol.bilinmeyen.join(', ')}.`}
          </Notice>
          <DataTable rows={result.satirlar.slice(0, 10)} />
        </>
      )}
    </div>
  );
}
