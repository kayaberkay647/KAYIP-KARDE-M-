import { AlertTriangle, CheckCircle2, Download, Eye, History, ShieldAlert, Wand2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, download, errorMessage } from '../api';
import { Badge, Button, Card, Confirm, Empty, Field, Notice, PageHeader, Segmented, Spinner, Tabs } from '../components/ui';
import { tarih, tl, yuzde } from '../format';
import { store, useCan, useStore } from '../store';

interface Issue {
  urunId: number;
  kod: string;
  ad: string;
  kategori: string;
  alis: number | null;
  perakende: number | null;
  toptan: number | null;
  fiyatEta: boolean;
  tur: string;
  aciklama: string;
  onem: number;
}

const ISSUE_LABEL: Record<string, string> = {
  zarar: 'Zararına satış',
  dusuk_kar: 'Düşük kâr',
  alis_artti: 'Alış arttı',
  toptan_yuksek: 'Toptan > perakende',
  fiyatsiz: 'Fiyatı yok',
  alissiz: 'Alış fiyatı yok',
};

export function Prices() {
  const can = useCan();
  const [params, setParams] = useSearchParams();
  const defaultTab = can('alis_fiyati_gor') ? 'uyarilar' : 'toplu';
  const tab = params.get('sekme') ?? defaultTab;
  return (
    <div className="page">
      <PageHeader title="Fiyat kontrol" subtitle="Zararına veya düşük kârla satılan ürünleri bulun, fiyatları topluca güncelleyin." />
      <Tabs
        active={tab}
        onChange={(k) => setParams({ sekme: k }, { replace: true })}
        tabs={[
          { key: 'uyarilar', label: 'Uyarılar', hidden: !can('alis_fiyati_gor') },
          { key: 'toplu', label: 'Toplu fiyat güncelleme', hidden: !can('fiyat_degistir') },
          { key: 'gecmis', label: 'Fiyat değişiklikleri', hidden: !can('rapor') },
        ]}
      />
      {tab === 'uyarilar' && can('alis_fiyati_gor') && <IssuesTab />}
      {tab === 'toplu' && can('fiyat_degistir') && <BulkTab />}
      {tab === 'gecmis' && can('rapor') && <HistoryTab />}
    </div>
  );
}

function IssuesTab() {
  const rev = useStore((s) => s.rev);
  const can = useCan();
  const [data, setData] = useState<{ sorunlar: Issue[]; esik: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [type, setType] = useState('');

  useEffect(() => {
    api<{ sorunlar: Issue[]; esik: number }>('/fiyat-kontrol')
      .then(setData)
      .catch((e) => setError(errorMessage(e)));
  }, [rev]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const s of data?.sorunlar ?? []) c[s.tur] = (c[s.tur] ?? 0) + 1;
    return c;
  }, [data]);

  if (error) return <Notice tone="hata">{error}</Notice>;
  if (!data) return <Spinner />;
  const list = data.sorunlar.filter((s) => !type || s.tur === type);

  return (
    <>
      <div className="filters">
        <button className={`chip ${!type ? 'on' : ''}`} onClick={() => setType('')}>
          Tümü ({data.sorunlar.length})
        </button>
        {Object.keys(ISSUE_LABEL)
          .filter((k) => counts[k])
          .map((k) => (
            <button key={k} className={`chip ${type === k ? 'on' : ''}`} onClick={() => setType(k)}>
              {ISSUE_LABEL[k]} ({counts[k]})
            </button>
          ))}
        <span className="spacer" />
        {can('excel') && (
          <Button size="sm" icon={<Download size={16} />} onClick={() => download('/excel/rapor/fiyat-kontrol').catch((e) => store.toast(errorMessage(e), 'hata'))}>
            Excel
          </Button>
        )}
      </div>
      <p className="muted small">Düşük kâr eşiği: alışa göre %{data.esik} (Yönetim &gt; Genel ayarlardan değiştirilebilir).</p>
      {list.length === 0 ? (
        <Card>
          <Empty icon={<CheckCircle2 size={36} />} title="Sorun bulunmadı" text="Fiyatlarda dikkat edilmesi gereken bir durum yok." />
        </Card>
      ) : (
        <Card pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Uyarı</th>
                  <th>Ürün</th>
                  <th className="num hide-mobile">Alış</th>
                  <th className="num hide-mobile">Perakende</th>
                  <th className="num hide-mobile">Toptan</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s, i) => (
                  <tr key={`${s.urunId}-${s.tur}-${i}`}>
                    <td>
                      <Badge tone={s.onem >= 3 ? 'critical' : s.onem === 2 ? 'warning' : 'neutral'} icon={s.onem >= 3 ? <XCircle size={12} /> : <AlertTriangle size={12} />}>
                        {ISSUE_LABEL[s.tur] ?? s.tur}
                      </Badge>
                      <small className="muted block">{s.aciklama}</small>
                    </td>
                    <td>
                      <Link to={`/urunler/${s.urunId}`}>{s.ad}</Link>
                      <small className="muted block">
                        {s.kod}
                        {s.fiyatEta && ' · fiyat ETA\'dan'}
                      </small>
                      <small className="block only-mobile">
                        Alış {tl(s.alis)} · Perakende {tl(s.perakende)} · Toptan {tl(s.toptan)}
                      </small>
                    </td>
                    <td className="num hide-mobile">{tl(s.alis)}</td>
                    <td className="num hide-mobile">{tl(s.perakende)}</td>
                    <td className="num hide-mobile">{tl(s.toptan)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

interface PlanRow {
  urunId: number;
  kod: string;
  ad: string;
  kategori: string;
  eski: number | null;
  yeni: number | null;
  alis?: number | null;
  yeniKar: number | null;
  etaYonetimli: boolean;
  degisecek: boolean;
}

const OPS: { value: string; label: string; unit: '%' | '₺'; fields: string[] }[] = [
  { value: 'yuzde_artir', label: 'Yüzde artır (zam)', unit: '%', fields: ['perakende', 'toptan', 'alis'] },
  { value: 'yuzde_azalt', label: 'Yüzde azalt (indirim)', unit: '%', fields: ['perakende', 'toptan', 'alis'] },
  { value: 'tutar_ekle', label: 'Tutar ekle', unit: '₺', fields: ['perakende', 'toptan', 'alis'] },
  { value: 'tutar_cikar', label: 'Tutar çıkar', unit: '₺', fields: ['perakende', 'toptan', 'alis'] },
  { value: 'alisa_gore_kar', label: 'Alış fiyatı + kâr yüzdesi', unit: '%', fields: ['perakende', 'toptan'] },
  { value: 'perakendeden_indirim', label: 'Perakendeden yüzde düşük', unit: '%', fields: ['toptan'] },
  { value: 'sabit', label: 'Hepsine aynı fiyat', unit: '₺', fields: ['perakende', 'toptan', 'alis'] },
];

function BulkTab() {
  const categories = useStore((s) => s.categories);
  const can = useCan();
  const [kapsam, setKapsam] = useState<'hepsi' | 'kategori' | 'arama'>('kategori');
  const [kategori, setKategori] = useState(categories[0] ?? '');
  const [arama, setArama] = useState('');
  const [alan, setAlan] = useState('perakende');
  const [islem, setIslem] = useState('yuzde_artir');
  const [deger, setDeger] = useState('10');
  const [yuvarlama, setYuvarlama] = useState('yok');
  const [preview, setPreview] = useState<{ satirlar: PlanRow[]; ozet: { toplam: number; degisecek: number; etaYonetimli: number; fiyatsiz: number }; alanAdi: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ops = OPS.filter((o) => o.fields.includes(alan) && (o.value !== 'alisa_gore_kar' || can('alis_fiyati_gor')));
  useEffect(() => {
    if (!ops.some((o) => o.value === islem)) setIslem(ops[0].value);
  }, [alan, ops, islem]);
  useEffect(() => setPreview(null), [kapsam, kategori, arama, alan, islem, deger, yuvarlama]);

  const body = {
    filtre: kapsam === 'kategori' ? { kategori } : kapsam === 'arama' ? { arama } : {},
    alan,
    islem,
    deger,
    yuvarlama,
  };

  const runPreview = async () => {
    setLoading(true);
    setError(null);
    try {
      setPreview(await api('/fiyatlar/toplu/onizleme', { method: 'POST', body }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const applyChanges = async () => {
    setLoading(true);
    try {
      const r = await api<{ guncellenen: number; atlananEta: number }>('/fiyatlar/toplu/uygula', { method: 'POST', body });
      store.toast(`${r.guncellenen} ürünün fiyatı güncellendi.${r.atlananEta ? ` ${r.atlananEta} ETA ürünü atlandı.` : ''}`);
      setConfirm(false);
      setPreview(null);
      await store.refreshCatalog();
    } catch (e) {
      store.toast(errorMessage(e), 'hata');
    } finally {
      setLoading(false);
    }
  };

  const unit = OPS.find((o) => o.value === islem)?.unit ?? '%';
  const changes = preview?.satirlar.filter((r) => r.degisecek) ?? [];

  return (
    <div className="stack">
      <Card>
        <div className="form-grid">
          <Field label="Hangi ürünler?">
            <Segmented
              value={kapsam}
              onChange={setKapsam}
              options={[
                { value: 'kategori', label: 'Kategori' },
                { value: 'arama', label: 'Arama' },
                { value: 'hepsi', label: 'Tüm ürünler' },
              ]}
            />
          </Field>
          {kapsam === 'kategori' && (
            <Field label="Kategori">
              <select className="input" value={kategori} onChange={(e) => setKategori(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {kapsam === 'arama' && (
            <Field label="Ad / kod içinde geçen" hint="ör. kova, saklama 1 lt">
              <input className="input" value={arama} onChange={(e) => setArama(e.target.value)} />
            </Field>
          )}
          <Field label="Hangi fiyat?">
            <select className="input" value={alan} onChange={(e) => setAlan(e.target.value)}>
              <option value="perakende">Perakende fiyatı</option>
              {can('toptan_fiyat_gor') && <option value="toptan">Toptan fiyatı</option>}
              {can('alis_fiyati_gor') && <option value="alis">Alış fiyatı</option>}
            </select>
          </Field>
          <Field label="İşlem">
            <select className="input" value={islem} onChange={(e) => setIslem(e.target.value)}>
              {ops.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Değer (${unit})`}>
            <input className="input" inputMode="decimal" value={deger} onChange={(e) => setDeger(e.target.value)} />
          </Field>
          <Field label="Yuvarlama">
            <select className="input" value={yuvarlama} onChange={(e) => setYuvarlama(e.target.value)}>
              <option value="yok">Yuvarlama yok (kuruş)</option>
              <option value="0.05">5 kuruşa</option>
              <option value="0.1">10 kuruşa</option>
              <option value="0.25">25 kuruşa</option>
              <option value="0.5">50 kuruşa</option>
              <option value="1">Tam liraya</option>
              <option value="5">5 liraya</option>
              <option value="10">10 liraya</option>
              <option value="90">Küsurat ,90 (ör. 49,90)</option>
              <option value="99">Küsurat ,99 (ör. 49,99)</option>
            </select>
          </Field>
        </div>
        {error && <Notice tone="hata">{error}</Notice>}
        <div className="btn-row">
          <Button variant="primary" icon={<Eye size={18} />} onClick={runPreview} loading={loading && !preview}>
            Önizle
          </Button>
        </div>
      </Card>

      {preview && (
        <Card
          pad={false}
          title={`Önizleme: ${preview.alanAdi}`}
          actions={
            <>
              {can('excel') && (
                <Button size="sm" icon={<Download size={16} />} onClick={() => download('/excel/toplu-fiyat', { method: 'POST', body }).catch((e) => store.toast(errorMessage(e), 'hata'))}>
                  Excel
                </Button>
              )}
              <Button size="sm" variant="primary" icon={<Wand2 size={16} />} disabled={preview.ozet.degisecek === 0} onClick={() => setConfirm(true)}>
                {preview.ozet.degisecek} ürüne uygula
              </Button>
            </>
          }
        >
          <div className="card-body">
            <p className="muted small">
              {preview.ozet.toplam} ürün seçildi · <strong>{preview.ozet.degisecek}</strong> ürünün fiyatı değişecek
              {preview.ozet.fiyatsiz > 0 && ` · ${preview.ozet.fiyatsiz} üründe hesaplanacak fiyat yok`}
            </p>
            {preview.ozet.etaYonetimli > 0 && (
              <Notice tone="uyari" title={`${preview.ozet.etaYonetimli} ürünün fiyatı ETA'dan geliyor`}>
                Bu ürünlerin fiyatı burada değiştirilmez. Excel listesini indirip yeni fiyatları ETA'ya girebilirsiniz.
              </Notice>
            )}
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ürün</th>
                  <th className="num">Eski</th>
                  <th className="num">Yeni</th>
                  <th className="num">Değişim</th>
                  {can('alis_fiyati_gor') && alan !== 'alis' && <th className="num">Yeni kâr</th>}
                </tr>
              </thead>
              <tbody>
                {changes.slice(0, 500).map((r) => (
                  <tr key={r.urunId} className={r.etaYonetimli ? 'dim' : ''}>
                    <td>
                      {r.ad}
                      <small className="muted block">
                        {r.kod}
                        {r.etaYonetimli && ' · ETA (atlanacak)'}
                      </small>
                    </td>
                    <td className="num">{tl(r.eski)}</td>
                    <td className="num strong">{tl(r.yeni)}</td>
                    <td className="num">{r.eski ? yuzde((((r.yeni ?? 0) - r.eski) / r.eski) * 100) : '—'}</td>
                    {can('alis_fiyati_gor') && alan !== 'alis' && (
                      <td className={`num ${r.yeniKar !== null && r.yeniKar < 0 ? 'text-critical' : ''}`}>
                        {r.yeniKar !== null && r.yeniKar < 0 && <ShieldAlert size={12} />} {yuzde(r.yeniKar)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {changes.length > 500 && <p className="card-body muted small">İlk 500 satır gösteriliyor; tamamı uygulanır.</p>}
          </div>
        </Card>
      )}

      {confirm && preview && (
        <Confirm
          title="Fiyatları güncelle"
          text={`${preview.ozet.degisecek} ürünün ${preview.alanAdi.toLowerCase()} değişecek. Eski fiyatlar fiyat geçmişinde saklanır. Devam edilsin mi?`}
          confirmLabel="Evet, güncelle"
          onConfirm={applyChanges}
          onClose={() => setConfirm(false)}
          loading={loading}
        />
      )}
    </div>
  );
}

interface HistoryRow {
  urunId: number;
  kod: string;
  ad: string;
  alanAdi: string;
  eski: number | null;
  yeni: number | null;
  degisimYuzde: number | null;
  kaynak: string;
  kullanici: string | null;
  tarih: string;
}

function HistoryTab() {
  const [days, setDays] = useState('30');
  const [rows, setRows] = useState<HistoryRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setRows(null);
    api<{ gecmis: HistoryRow[] }>(`/fiyat-gecmisi?gun=${days}`)
      .then((r) => setRows(r.gecmis))
      .catch((e) => setError(errorMessage(e)));
  }, [days]);
  const SRC: Record<string, string> = { eta: 'ETA', uygulama: 'Elle', toplu: 'Toplu', excel: 'Excel' };
  return (
    <>
      <div className="filters">
        <Segmented
          value={days}
          onChange={setDays}
          options={[
            { value: '7', label: '7 gün' },
            { value: '30', label: '30 gün' },
            { value: '90', label: '90 gün' },
            { value: '365', label: '1 yıl' },
          ]}
        />
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : rows.length === 0 ? (
        <Card>
          <Empty icon={<History size={36} />} title="Bu dönemde fiyat değişikliği yok" />
        </Card>
      ) : (
        <Card pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="hide-mobile">Tarih</th>
                  <th>Ürün</th>
                  <th className="hide-mobile">Fiyat</th>
                  <th className="num">Eski</th>
                  <th className="num">Yeni</th>
                  <th className="num hide-mobile">Değişim</th>
                  <th className="hide-mobile">Kaynak</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((h, i) => (
                  <tr key={i}>
                    <td className="nowrap hide-mobile">{tarih(h.tarih)}</td>
                    <td>
                      <Link to={`/urunler/${h.urunId}`}>{h.ad}</Link>
                      <small className="muted block">{h.kod}</small>
                      <small className="muted block only-mobile">
                        {h.alanAdi} · {tarih(h.tarih)}
                      </small>
                    </td>
                    <td className="hide-mobile">{h.alanAdi}</td>
                    <td className="num">{tl(h.eski)}</td>
                    <td className="num strong">{tl(h.yeni)}</td>
                    <td className="num hide-mobile">{h.degisimYuzde === null ? '—' : `${h.degisimYuzde > 0 ? '+' : ''}${yuzde(h.degisimYuzde)}`}</td>
                    <td className="hide-mobile">
                      {SRC[h.kaynak] ?? h.kaynak}
                      {h.kullanici && <small className="muted block">{h.kullanici}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
