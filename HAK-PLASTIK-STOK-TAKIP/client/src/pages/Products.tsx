import { Camera, Package, PackagePlus, Search, X } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ScannerModal } from '../components/Scanner';
import { Badge, Button, Empty, PageHeader, StockStatus } from '../components/ui';
import { karYuzde, miktar, tl, yuzde } from '../format';
import { searchProducts } from '../search';
import { store, useCan, useStore } from '../store';
import type { Product } from '../types';

type Sort = 'ad' | 'stok_az' | 'stok_cok' | 'fiyat_az' | 'fiyat_cok';

export function Products() {
  const products = useStore((s) => s.products);
  const warehouses = useStore((s) => s.warehouses);
  const categories = useStore((s) => s.categories);
  const can = useCan();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const deferredQ = useDeferredValue(q);
  const [limit, setLimit] = useState(60);
  const [scan, setScan] = useState(false);
  const kategori = params.get('kategori') ?? '';
  const depo = Number(params.get('depo')) || 0;
  const kritik = params.get('kritik') === '1';
  const sort = (params.get('sirala') as Sort) ?? 'ad';

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
    setLimit(60);
  };

  const qty = (p: Product) => (depo ? p.stok[depo] ?? 0 : p.toplamStok);

  const list = useMemo(() => {
    let l = searchProducts(products, deferredQ);
    if (kategori) l = l.filter((p) => p.kategori === kategori);
    if (kritik) l = l.filter((p) => p.kritik > 0 && p.toplamStok <= p.kritik);
    if (depo) l = l.filter((p) => depo in p.stok);
    const sorted = [...l];
    if (sort === 'stok_az') sorted.sort((a, b) => qty(a) - qty(b));
    else if (sort === 'stok_cok') sorted.sort((a, b) => qty(b) - qty(a));
    else if (sort === 'fiyat_az') sorted.sort((a, b) => (a.perakende ?? 0) - (b.perakende ?? 0));
    else if (sort === 'fiyat_cok') sorted.sort((a, b) => (b.perakende ?? 0) - (a.perakende ?? 0));
    else if (!deferredQ.trim()) sorted.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, deferredQ, kategori, kritik, depo, sort]);

  const showCost = can('alis_fiyati_gor');
  const showWholesale = can('toptan_fiyat_gor');

  return (
    <div className="page">
      <PageHeader
        title="Ürünler"
        subtitle={`${miktar(list.length)} ürün${list.length !== products.length ? ` (toplam ${miktar(products.length)})` : ''}`}
        actions={
          can('urun_duzenle') && (
            <Button variant="primary" icon={<PackagePlus size={18} />} onClick={() => navigate('/urunler/yeni')}>
              Yeni ürün
            </Button>
          )
        }
      />

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} className="muted" />
          <input
            className="input"
            placeholder="Ad, kod, barkod, kategori veya raf ile ara…"
            value={q}
            autoFocus={!window.matchMedia('(pointer: coarse)').matches}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(60);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const p = store.findByScan(q);
                if (p) navigate(`/urunler/${p.id}`);
                else if (list.length === 1) navigate(`/urunler/${list[0].id}`);
              }
            }}
            aria-label="Ürün ara"
          />
          {q && (
            <button className="icon-btn" onClick={() => setQ('')} aria-label="Temizle">
              <X size={16} />
            </button>
          )}
          <button className="icon-btn" onClick={() => setScan(true)} aria-label="Kamerayla okut">
            <Camera size={20} />
          </button>
        </div>
        <div className="filters">
          <select className="input" value={kategori} onChange={(e) => setParam('kategori', e.target.value)} aria-label="Kategori">
            <option value="">Tüm kategoriler</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {warehouses.filter((w) => w.aktif).length > 1 && (
            <select className="input" value={depo || ''} onChange={(e) => setParam('depo', e.target.value)} aria-label="Depo">
              <option value="">Tüm depolar</option>
              {warehouses
                .filter((w) => w.aktif)
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.ad}
                  </option>
                ))}
            </select>
          )}
          <select className="input" value={sort} onChange={(e) => setParam('sirala', e.target.value === 'ad' ? '' : e.target.value)} aria-label="Sıralama">
            <option value="ad">Sırala: Ada göre</option>
            <option value="stok_az">Stok: azdan çoğa</option>
            <option value="stok_cok">Stok: çoktan aza</option>
            <option value="fiyat_az">Fiyat: ucuzdan pahalıya</option>
            <option value="fiyat_cok">Fiyat: pahalıdan ucuza</option>
          </select>
          <button className={`chip ${kritik ? 'on' : ''}`} onClick={() => setParam('kritik', kritik ? '' : '1')} aria-pressed={kritik}>
            Sadece kritik stok
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon={<Package size={36} />} title="Ürün bulunamadı" text={q ? `"${q}" için sonuç yok.` : 'Bu filtrelere uyan ürün yok.'} />
      ) : (
        <div className="plist">
          <div className={`plist-head ${showWholesale ? 'w' : ''} ${showCost ? 'c' : ''}`}>
            <span>Ürün</span>
            <span className="num">Stok</span>
            <span className="num">Perakende</span>
            {showWholesale && <span className="num">Toptan</span>}
            {showCost && <span className="num">Alış / Kâr</span>}
          </div>
          {list.slice(0, limit).map((p) => {
            const stock = qty(p);
            return (
              <Link key={p.id} to={`/urunler/${p.id}`} className={`plist-row ${showWholesale ? 'w' : ''} ${showCost ? 'c' : ''}`}>
                <div className="plist-main">
                  <strong>{p.ad}</strong>
                  <small className="muted">
                    {p.kod}
                    {p.kategori && ` · ${p.kategori}`}
                    {p.raf && ` · Raf ${p.raf}`}
                    {p.kaynak === 'eta' && (
                      <>
                        {' '}
                        <Badge tone="eta">ETA</Badge>
                      </>
                    )}
                  </small>
                </div>
                <div className="plist-stock num">
                  <span className="strong">
                    {miktar(stock)} <small className="muted">{p.birim}</small>
                  </span>
                  <StockStatus qty={stock} kritik={p.kritik} />
                </div>
                <div className="plist-price num">
                  <small className="only-mobile muted">Perakende </small>
                  <span className="strong">{tl(p.perakende)}</span>
                </div>
                {showWholesale && (
                  <div className="plist-price num">
                    <small className="only-mobile muted">Toptan </small>
                    {tl(p.toptan)}
                  </div>
                )}
                {showCost && (
                  <div className="plist-price num">
                    <small className="only-mobile muted">Alış </small>
                    {tl(p.alis)}
                    <small className={`muted ${(karYuzde(p.perakende, p.alis) ?? 1) < 0 ? 'text-critical' : ''}`}> {yuzde(karYuzde(p.perakende, p.alis))}</small>
                  </div>
                )}
              </Link>
            );
          })}
          {list.length > limit && (
            <div className="plist-more">
              <Button onClick={() => setLimit(limit + 100)}>Daha fazla göster ({miktar(list.length - limit)} ürün daha)</Button>
            </div>
          )}
        </div>
      )}

      {scan && (
        <ScannerModal
          onClose={() => setScan(false)}
          onDetected={(code) => {
            setScan(false);
            store.dispatchScan(code);
          }}
        />
      )}
    </div>
  );
}
