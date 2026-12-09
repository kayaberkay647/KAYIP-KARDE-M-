import { ArrowDownToLine, ArrowLeft, ArrowLeftRight, ArrowUpFromLine, Barcode, Calculator, Lock, Pencil } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api';
import { Badge, Button, Card, Empty, Notice, Segmented, SourceBadge, Spinner, StockStatus, Tabs } from '../components/ui';
import { kdvliFiyatlar, karYuzde, miktar, sayiOku, tarih, tl, yuzde } from '../format';
import { useCan, useStore } from '../store';
import type { Movement, Product } from '../types';

interface PriceHistory {
  alan: string;
  alanAdi: string;
  eski: number | null;
  yeni: number | null;
  kaynak: string;
  kullanici: string | null;
  tarih: string;
}

const SOURCE_LABEL: Record<string, string> = { eta: 'ETA', uygulama: 'Elle', toplu: 'Toplu güncelleme', excel: 'Excel' };

export function ProductDetail() {
  const { id } = useParams();
  const pid = Number(id);
  const local = useStore((s) => s.byId.get(pid));
  const warehouses = useStore((s) => s.warehouses);
  const settings = useStore((s) => s.settings);
  const online = useStore((s) => s.online);
  const rev = useStore((s) => s.rev);
  const can = useCan();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<{ urun: Product; hareketler: Movement[]; fiyatGecmisi: PriceHistory[] } | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState('hareketler');

  useEffect(() => {
    let alive = true;
    setLoadError(false);
    api<{ urun: Product; hareketler: Movement[]; fiyatGecmisi: PriceHistory[] }>(`/urunler/${pid}`)
      .then((d) => alive && setDetail(d))
      .catch(() => alive && setLoadError(true));
    return () => {
      alive = false;
    };
  }, [pid, rev]);

  // Cihazdaki katalog (bekleyen işlemler dahil) önceliklidir; yoksa sunucudan gelen
  const p = local ?? detail?.urun;
  if (!p) {
    if (loadError) return <Empty title="Ürün bulunamadı" text={online ? 'Bu ürün silinmiş ya da pasif olabilir.' : 'Çevrimdışısınız ve ürün bu cihazda kayıtlı değil.'} action={<Link to="/urunler">Ürünlere dön</Link>} />;
    return <Spinner text="Yükleniyor…" />;
  }

  const activeWarehouses = warehouses.filter((w) => w.aktif || (p.stok[w.id] ?? 0) !== 0);
  const kar = karYuzde(p.perakende, p.alis);
  const karToptan = karYuzde(p.toptan, p.alis);
  const kdv = kdvliFiyatlar(p.perakende, p.kdv, settings.kdvDahil);
  const kdvToptan = kdvliFiyatlar(p.toptan, p.kdv, settings.kdvDahil);

  return (
    <div className="page">
      <button className="back-link" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/urunler'))}>
        <ArrowLeft size={18} /> Geri
      </button>
      <div className="page-head">
        <div>
          <h1>{p.ad}</h1>
          <p className="muted detail-meta">
            <span>Kod: {p.kod}</span>
            {p.kategori && <span>{p.kategori}</span>}
            <span>Birim: {p.birim}</span>
            {p.raf && <span>Raf: {p.raf}</span>}
            <SourceBadge eta={p.kaynak === 'eta'} />
          </p>
        </div>
        {(can('urun_duzenle') || can('fiyat_degistir')) && (
          <div className="page-actions">
            <Button icon={<Pencil size={16} />} onClick={() => navigate(`/urunler/${p.id}/duzenle`)}>
              Düzenle
            </Button>
          </div>
        )}
      </div>

      <div className="grid-2">
        <Card title="Stok">
          <div className="big-number">
            <span className="big-value">{miktar(p.toplamStok)}</span>
            <small>{p.birim}</small>
            <StockStatus qty={p.toplamStok} kritik={p.kritik} />
          </div>
          <p className="muted small">Kritik seviye: {p.kritik > 0 ? `${miktar(p.kritik)} ${p.birim}` : 'tanımlı değil'}</p>
          <table className="table compact">
            <tbody>
              {activeWarehouses.map((w) => (
                <tr key={w.id}>
                  <td>{w.ad}</td>
                  <td className="num strong">
                    {miktar(p.stok[w.id] ?? 0)} {p.birim}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {can('stok_hareket') &&
            (p.stokEta ? (
              <Notice tone="bilgi">
                <Lock size={14} /> Bu ürünün stoğu ETA'dan geliyor. Giriş/çıkışı ETA'da yapın; birkaç dakika içinde buraya yansır.
              </Notice>
            ) : (
              <div className="btn-row wrap">
                <Button icon={<ArrowDownToLine size={16} />} onClick={() => navigate(`/hareket?tur=giris&urun=${p.id}`)}>
                  Giriş
                </Button>
                <Button icon={<ArrowUpFromLine size={16} />} onClick={() => navigate(`/hareket?tur=satis&urun=${p.id}`)}>
                  Satış / Çıkış
                </Button>
                {activeWarehouses.length > 1 && (
                  <Button icon={<ArrowLeftRight size={16} />} onClick={() => navigate(`/hareket?tur=transfer&urun=${p.id}`)}>
                    Transfer
                  </Button>
                )}
              </div>
            ))}
        </Card>

        <Card title="Fiyatlar" actions={p.fiyatEta && <Badge tone="eta">ETA'dan</Badge>}>
          <div className="price-grid">
            <div className="price-box main">
              <span className="muted small">Perakende</span>
              <strong>{tl(p.perakende)}</strong>
              <small className="muted">
                KDV %{p.kdv} {settings.kdvDahil ? `hariç ${tl(kdv.haric)}` : `dahil ${tl(kdv.dahil)}`}
              </small>
              {kar !== null && <small className={kar < 0 ? 'text-critical' : 'muted'}>Kâr {yuzde(kar)}</small>}
            </div>
            {p.toptan !== undefined && (
              <div className="price-box">
                <span className="muted small">Toptan</span>
                <strong>{tl(p.toptan)}</strong>
                <small className="muted">
                  {settings.kdvDahil ? `KDV hariç ${tl(kdvToptan.haric)}` : `KDV dahil ${tl(kdvToptan.dahil)}`}
                </small>
                {karToptan !== null && <small className={karToptan < 0 ? 'text-critical' : 'muted'}>Kâr {yuzde(karToptan)}</small>}
              </div>
            )}
            {p.alis !== undefined && (
              <div className="price-box">
                <span className="muted small">Alış (maliyet)</span>
                <strong>{tl(p.alis)}</strong>
              </div>
            )}
          </div>
          {p.kademeler && p.kademeler.length > 0 && (
            <>
              <h3 className="sub-title">Toptan miktar kademeleri</h3>
              <table className="table compact">
                <thead>
                  <tr>
                    <th>Miktar</th>
                    <th className="num">Birim fiyat</th>
                    {p.alis !== undefined && <th className="num">Kâr</th>}
                  </tr>
                </thead>
                <tbody>
                  {p.kademeler.map((t) => (
                    <tr key={t.min}>
                      <td>
                        {miktar(t.min)}+ {p.birim}
                      </td>
                      <td className="num">{tl(t.fiyat)}</td>
                      {p.alis !== undefined && <td className="num">{yuzde(karYuzde(t.fiyat, p.alis))}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          <PriceCalculator p={p} />
        </Card>
      </div>

      {(p.barkodlar.length > 0 || p.notlar) && (
        <Card>
          {p.barkodlar.length > 0 && (
            <p className="barcodes">
              <Barcode size={18} className="muted" />
              {p.barkodlar.map((b) => (
                <code key={b}>{b}</code>
              ))}
            </p>
          )}
          {p.notlar && <p className="pre">{p.notlar}</p>}
        </Card>
      )}

      <Card pad={false}>
        <div className="card-body">
          <Tabs
            tabs={[
              { key: 'hareketler', label: 'Stok hareketleri' },
              { key: 'fiyat', label: 'Fiyat geçmişi' },
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>
        {!detail ? (
          <p className="card-body muted">{online ? 'Yükleniyor…' : 'Geçmiş bilgisi için sunucu bağlantısı gerekiyor.'}</p>
        ) : tab === 'hareketler' ? (
          detail.hareketler.length === 0 ? (
            <p className="card-body muted">Bu ürün için uygulamada kayıtlı hareket yok.{p.stokEta && ' (Stok hareketleri ETA\'da tutuluyor.)'}</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>İşlem</th>
                    <th className="hide-mobile">Depo</th>
                    <th className="num">Miktar</th>
                    <th className="num">Birim fiyat</th>
                    <th className="hide-mobile">Kullanıcı / not</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.hareketler.map((m) => (
                    <tr key={m.id}>
                      <td className="date-cell">{tarih(m.tarih)}</td>
                      <td>
                        {m.turAdi}
                        <small className="muted block only-mobile">
                          {m.depoAd}
                          {m.kullanici && ` · ${m.kullanici}`}
                        </small>
                        {m.not && <small className="muted block only-mobile">{m.not}</small>}
                      </td>
                      <td className="hide-mobile">{m.depoAd}</td>
                      <td className={`num strong ${m.miktar < 0 ? 'text-out' : 'text-in'}`}>
                        {m.miktar > 0 ? '+' : ''}
                        {miktar(m.miktar)}
                      </td>
                      <td className="num">{m.birimFiyat != null ? tl(m.birimFiyat) : '—'}</td>
                      <td className="hide-mobile">
                        {m.kullanici ?? '—'}
                        {m.not && <small className="muted block">{m.not}</small>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : detail.fiyatGecmisi.length === 0 ? (
          <p className="card-body muted">Fiyat değişikliği kaydı yok.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Fiyat</th>
                  <th className="num">Eski</th>
                  <th className="num">Yeni</th>
                  <th className="num">Değişim</th>
                  <th className="hide-mobile">Kaynak</th>
                </tr>
              </thead>
              <tbody>
                {detail.fiyatGecmisi.map((h, i) => {
                  const pct = h.eski && h.yeni != null ? ((h.yeni - h.eski) / h.eski) * 100 : null;
                  return (
                    <tr key={i}>
                      <td className="date-cell">{tarih(h.tarih)}</td>
                      <td>
                        {h.alanAdi}
                        <small className="muted block only-mobile">{SOURCE_LABEL[h.kaynak] ?? h.kaynak}</small>
                      </td>
                      <td className="num">{tl(h.eski)}</td>
                      <td className="num strong">{tl(h.yeni)}</td>
                      <td className="num">{pct === null ? '—' : `${pct > 0 ? '+' : ''}${yuzde(pct)}`}</td>
                      <td className="hide-mobile">
                        {SOURCE_LABEL[h.kaynak] ?? h.kaynak}
                        {h.kullanici && <small className="muted block">{h.kullanici}</small>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

/** Müşteri tipine ve miktara göre birim fiyat ve toplam tutar. */
function PriceCalculator({ p }: { p: Product }) {
  const settings = useStore((s) => s.settings);
  const [type, setType] = useState<'perakende' | 'toptan'>('perakende');
  const [qtyText, setQtyText] = useState('1');
  const qty = sayiOku(qtyText) ?? 0;
  const canWholesale = p.toptan !== undefined;

  const unit = useMemo(() => {
    if (type === 'perakende' || !canWholesale) return { price: p.perakende, note: 'Perakende fiyatı' };
    const tier = [...(p.kademeler ?? [])].reverse().find((t) => qty >= t.min);
    if (tier) return { price: tier.fiyat, note: `${miktar(tier.min)}+ ${p.birim} kademe fiyatı` };
    return { price: p.toptan ?? null, note: 'Toptan fiyatı' };
  }, [type, qty, p, canWholesale]);

  const total = unit.price != null ? unit.price * qty : null;
  const k = kdvliFiyatlar(total, p.kdv, settings.kdvDahil);

  return (
    <div className="calc">
      <h3 className="sub-title">
        <Calculator size={16} /> Fiyat hesapla
      </h3>
      <div className="calc-row">
        {canWholesale && (
          <Segmented
            size="sm"
            value={type}
            onChange={setType}
            options={[
              { value: 'perakende', label: 'Perakende' },
              { value: 'toptan', label: 'Toptan' },
            ]}
          />
        )}
        <label className="calc-qty">
          <input className="input" inputMode="decimal" value={qtyText} onChange={(e) => setQtyText(e.target.value)} aria-label="Miktar" />
          <span className="muted">{p.birim}</span>
        </label>
      </div>
      <div className="calc-result">
        <div>
          <span className="muted small">{unit.note}</span>
          <strong>{tl(unit.price)}</strong>
        </div>
        <div className="num">
          <span className="muted small">Toplam {settings.kdvDahil ? '(KDV dahil)' : '(KDV hariç)'}</span>
          <strong className="calc-total">{tl(total)}</strong>
          <small className="muted">{settings.kdvDahil ? `KDV hariç ${tl(k.haric)}` : `KDV dahil ${tl(k.dahil)}`}</small>
        </div>
      </div>
    </div>
  );
}
