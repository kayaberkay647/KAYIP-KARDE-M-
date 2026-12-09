import { AlertTriangle, Download, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { api, download, errorMessage } from '../api';
import { BarList } from '../components/charts';
import { Card, Empty, Notice, PageHeader, Segmented, Spinner, Stat, Tabs, Button } from '../components/ui';
import { miktar, tl, tlKisa } from '../format';
import { store, useCan, useStore } from '../store';

const dl = (path: string) => download(path).catch((e) => store.toast(errorMessage(e), 'hata'));

export function Reports() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('sekme') ?? 'satis';
  return (
    <div className="page">
      <PageHeader title="Raporlar" />
      <Tabs
        active={tab}
        onChange={(k) => setParams({ sekme: k }, { replace: true })}
        tabs={[
          { key: 'satis', label: 'En çok satanlar' },
          { key: 'deger', label: 'Stok değeri' },
          { key: 'kritik', label: 'Kritik stok' },
        ]}
      />
      {tab === 'satis' && <BestSellers />}
      {tab === 'deger' && <StockValue />}
      {tab === 'kritik' && <Critical />}
    </div>
  );
}

interface Seller {
  urunId: number;
  kod: string;
  ad: string;
  kategori: string;
  birim: string;
  miktar: number;
  tutar?: number;
}

function BestSellers() {
  const can = useCan();
  const navigate = useNavigate();
  const [days, setDays] = useState('30');
  const [by, setBy] = useState<'miktar' | 'tutar'>('miktar');
  const [rows, setRows] = useState<Seller[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setRows(null);
    api<{ urunler: Seller[] }>(`/raporlar/en-cok-satanlar?gun=${days}`)
      .then((r) => setRows(r.urunler))
      .catch((e) => setError(errorMessage(e)));
  }, [days]);

  const sorted = [...(rows ?? [])].sort((a, b) => (by === 'miktar' ? b.miktar - a.miktar : (b.tutar ?? 0) - (a.tutar ?? 0))).slice(0, 30);
  const total = (rows ?? []).reduce((s, r) => s + (r.tutar ?? 0), 0);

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
        <Segmented
          value={by}
          onChange={setBy}
          options={[
            { value: 'miktar', label: 'Miktara göre' },
            { value: 'tutar', label: 'Tutara göre' },
          ]}
        />
        <span className="spacer" />
        {can('excel') && (
          <Button size="sm" icon={<Download size={16} />} onClick={() => dl(`/excel/rapor/en-cok-satanlar?gun=${days}`)}>
            Excel
          </Button>
        )}
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {!rows ? (
        !error && <Spinner />
      ) : rows.length === 0 ? (
        <Card>
          <Empty icon={<TrendingUp size={36} />} title="Bu dönemde satış kaydı yok" text="Satışlar uygulamada 'Satış' hareketi olarak girildiğinde veya ETA satış sorgusu tanımlandığında burada görünür." />
        </Card>
      ) : (
        <>
          <div className="stats">
            <Stat label="Satılan ürün çeşidi" value={rows.length} />
            <Stat label={`Son ${days} gün satış tutarı`} value={tlKisa(total)} />
          </div>
          <Card title={`En çok satan ${sorted.length} ürün`} pad={false}>
            <BarList
              nameHeader="Ürün"
              valueHeader={by === 'miktar' ? 'Satılan miktar' : 'Satış tutarı'}
              rows={sorted.map((r, i) => ({
                key: r.urunId,
                label: `${i + 1}. ${r.ad}`,
                sub: `${r.kod}${r.kategori ? ` · ${r.kategori}` : ''}${by === 'miktar' && r.tutar !== undefined ? ` · ${tl(r.tutar)}` : by === 'tutar' ? ` · ${miktar(r.miktar)} ${r.birim}` : ''}`,
                value: by === 'miktar' ? r.miktar : r.tutar ?? 0,
                display: by === 'miktar' ? `${miktar(r.miktar)} ${r.birim}` : tl(r.tutar),
                onClick: () => navigate(`/urunler/${r.urunId}`),
              }))}
            />
          </Card>
        </>
      )}
    </>
  );
}

interface ValueRow {
  ad: string;
  miktar: number;
  satisDegeri: number;
  alisDegeri?: number;
}

function StockValue() {
  const can = useCan();
  const [data, setData] = useState<{ kategoriler: ValueRow[]; depolar: ValueRow[]; toplam: Omit<ValueRow, 'ad'> } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api('/raporlar/stok-degeri')
      .then(setData)
      .catch((e) => setError(errorMessage(e)));
  }, []);
  if (error) return <Notice tone="hata">{error}</Notice>;
  if (!data) return <Spinner />;
  const withCost = data.toplam.alisDegeri !== undefined;
  const potential = withCost ? data.toplam.satisDegeri - (data.toplam.alisDegeri ?? 0) : null;
  return (
    <>
      <div className="filters">
        <span className="spacer" />
        {can('excel') && (
          <Button size="sm" icon={<Download size={16} />} onClick={() => dl('/excel/rapor/stok-degeri')}>
            Excel
          </Button>
        )}
      </div>
      <div className="stats">
        <Stat label="Stok değeri (perakende fiyatla)" value={tlKisa(data.toplam.satisDegeri)} />
        {withCost && <Stat label="Stok değeri (alış maliyetiyle)" value={tlKisa(data.toplam.alisDegeri)} />}
        {potential !== null && <Stat label="Olası brüt kâr" value={tlKisa(potential)} sub="stok perakende fiyattan satılırsa" />}
      </div>
      <div className="grid-2">
        <Card title="Kategoriye göre (perakende değeri)" pad={false}>
          <BarList
            nameHeader="Kategori"
            valueHeader="Değer"
            rows={data.kategoriler.map((c) => ({
              key: c.ad,
              label: c.ad,
              sub: withCost ? `Alış: ${tl(c.alisDegeri)}` : undefined,
              value: c.satisDegeri,
              display: tl(c.satisDegeri),
            }))}
          />
        </Card>
        <Card title="Depoya göre (perakende değeri)" pad={false}>
          <BarList
            nameHeader="Depo"
            valueHeader="Değer"
            rows={data.depolar.map((c) => ({
              key: c.ad,
              label: c.ad,
              sub: withCost ? `Alış: ${tl(c.alisDegeri)}` : undefined,
              value: c.satisDegeri,
              display: tl(c.satisDegeri),
            }))}
          />
        </Card>
      </div>
    </>
  );
}

function Critical() {
  const products = useStore((s) => s.products);
  const can = useCan();
  const navigate = useNavigate();
  const list = products.filter((p) => p.kritik > 0 && p.toplamStok <= p.kritik).sort((a, b) => a.toplamStok / a.kritik - b.toplamStok / b.kritik);
  return (
    <>
      <div className="filters">
        <span className="muted">{list.length} ürün kritik seviyede veya altında</span>
        <span className="spacer" />
        {can('excel') && (
          <Button size="sm" icon={<Download size={16} />} onClick={() => dl('/excel/rapor/kritik-stok')}>
            Excel (sipariş listesi)
          </Button>
        )}
      </div>
      {list.length === 0 ? (
        <Card>
          <Empty icon={<AlertTriangle size={36} />} title="Kritik stokta ürün yok" />
        </Card>
      ) : (
        <Card pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ürün</th>
                  <th className="hide-mobile">Raf</th>
                  <th className="num">Stok</th>
                  <th className="num hide-mobile">Kritik seviye</th>
                  <th className="num">Eksik</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className="clickable" onClick={() => navigate(`/urunler/${p.id}`)}>
                    <td>
                      {p.ad}
                      <small className="muted block">
                        {p.kod}
                        {p.kategori && ` · ${p.kategori}`}
                        {p.raf && <span className="only-mobile"> · Raf {p.raf}</span>}
                      </small>
                    </td>
                    <td className="hide-mobile">{p.raf || '—'}</td>
                    <td className={`num strong ${p.toplamStok <= 0 ? 'text-critical' : ''}`}>
                      {miktar(p.toplamStok)} {p.birim}
                    </td>
                    <td className="num hide-mobile">{miktar(p.kritik)}</td>
                    <td className="num">{miktar(p.kritik - p.toplamStok)}</td>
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
