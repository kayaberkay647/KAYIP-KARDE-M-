import { Download, History } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api, download, errorMessage } from '../api';
import { Button, Card, Empty, Notice, PageHeader, Segmented, Spinner } from '../components/ui';
import { miktar, tarih, tl } from '../format';
import { store, useCan, useStore } from '../store';
import type { Movement } from '../types';

type Range = 'bugun' | '7' | '30' | '90';

function rangeStart(r: Range) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (r !== 'bugun') d.setDate(d.getDate() - Number(r) + 1);
  return d.toISOString();
}

export function Movements() {
  const warehouses = useStore((s) => s.warehouses);
  const rev = useStore((s) => s.rev);
  const can = useCan();
  const [range, setRange] = useState<Range>('7');
  const [tur, setTur] = useState('');
  const [depo, setDepo] = useState('');
  const [rows, setRows] = useState<Movement[] | null>(null);
  const [types, setTypes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(() => {
    const q = new URLSearchParams({ baslangic: rangeStart(range), limit: '1000' });
    if (tur) q.set('tur', tur);
    if (depo) q.set('depoId', depo);
    return q.toString();
  }, [range, tur, depo]);

  useEffect(() => {
    let alive = true;
    setError(null);
    api<{ hareketler: Movement[]; turler: Record<string, string> }>(`/hareketler?${query}`)
      .then((r) => {
        if (!alive) return;
        setRows(r.hareketler);
        setTypes(r.turler);
      })
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
  }, [query, rev]);

  const totals = useMemo(() => {
    const t = { giris: 0, cikis: 0 };
    for (const m of rows ?? []) {
      if (m.tur.startsWith('transfer')) continue;
      if (m.miktar > 0) t.giris += m.miktar;
      else t.cikis += -m.miktar;
    }
    return t;
  }, [rows]);

  return (
    <div className="page">
      <PageHeader
        title="Hareket geçmişi"
        subtitle="Uygulamada girilen tüm stok hareketleri"
        actions={
          can('excel') &&
          can('rapor') && (
            <Button icon={<Download size={16} />} onClick={() => download(`/excel/rapor/hareketler?${query}`).catch((e) => store.toast(errorMessage(e), 'hata'))}>
              Excel
            </Button>
          )
        }
      />
      <div className="filters">
        <Segmented
          value={range}
          onChange={setRange}
          options={[
            { value: 'bugun', label: 'Bugün' },
            { value: '7', label: '7 gün' },
            { value: '30', label: '30 gün' },
            { value: '90', label: '90 gün' },
          ]}
        />
        <select className="input" value={tur} onChange={(e) => setTur(e.target.value)} aria-label="Hareket türü">
          <option value="">Tüm işlemler</option>
          {Object.entries(types).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        {warehouses.length > 1 && (
          <select className="input" value={depo} onChange={(e) => setDepo(e.target.value)} aria-label="Depo">
            <option value="">Tüm depolar</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.ad}
              </option>
            ))}
          </select>
        )}
      </div>
      {error && <Notice tone="hata">{error}</Notice>}
      {!rows ? (
        !error && <Spinner text="Yükleniyor…" />
      ) : rows.length === 0 ? (
        <Empty icon={<History size={36} />} title="Bu aralıkta hareket yok" />
      ) : (
        <Card pad={false}>
          <p className="card-body muted small">
            {rows.length} hareket · toplam giriş <strong className="text-in">+{miktar(totals.giris)}</strong> · toplam çıkış <strong className="text-out">−{miktar(totals.cikis)}</strong> (birimler karışık olabilir)
          </p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="hide-mobile">Tarih</th>
                  <th>İşlem</th>
                  <th>Ürün</th>
                  <th className="hide-mobile">Depo</th>
                  <th className="num">Miktar</th>
                  <th className="num hide-mobile">Birim fiyat</th>
                  <th className="hide-mobile">Kullanıcı</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td className="nowrap hide-mobile">{tarih(m.tarih)}</td>
                    <td>
                      {m.turAdi}
                      <small className="muted block only-mobile">{tarih(m.tarih)}</small>
                    </td>
                    <td>
                      <Link to={`/urunler/${m.urunId}`}>{m.urunAd}</Link>
                      <small className="muted block">
                        {m.urunKod}
                        {m.not && ` · ${m.not}`}
                      </small>
                      <small className="muted block only-mobile">
                        {m.depoAd}
                        {m.kullanici && ` · ${m.kullanici}`}
                      </small>
                    </td>
                    <td className="hide-mobile">{m.depoAd}</td>
                    <td className={`num strong nowrap ${m.miktar < 0 ? 'text-out' : 'text-in'}`}>
                      {m.miktar > 0 ? '+' : ''}
                      {miktar(m.miktar)} {m.birim}
                    </td>
                    <td className="num hide-mobile">{m.birimFiyat != null ? tl(m.birimFiyat) : '—'}</td>
                    <td className="hide-mobile">{m.kullanici ?? '—'}</td>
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
