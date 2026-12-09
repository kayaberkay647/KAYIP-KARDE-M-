import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Check, CloudOff, Lock, Minus, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ProductPicker } from '../components/ProductPicker';
import { Badge, Button, Card, Field, Notice, PageHeader, StockStatus } from '../components/ui';
import { miktar, sayiOku, tl } from '../format';
import { store, useCan, useStore } from '../store';
import type { Product } from '../types';

type MoveType = 'giris' | 'satis' | 'cikis' | 'iade' | 'fire' | 'transfer';

const TYPES: { value: MoveType; label: string; icon: React.ReactNode; hint: string }[] = [
  { value: 'giris', label: 'Giriş', icon: <ArrowDownToLine size={18} />, hint: 'Alış, üretim veya tedarikçiden gelen mal' },
  { value: 'satis', label: 'Satış', icon: <ArrowUpFromLine size={18} />, hint: 'Müşteriye satılan mal' },
  { value: 'cikis', label: 'Çıkış', icon: <ArrowUpFromLine size={18} />, hint: 'Satış dışı çıkış (numune, kullanım vb.)' },
  { value: 'iade', label: 'İade', icon: <RotateCcw size={18} />, hint: 'Müşteriden geri gelen mal' },
  { value: 'fire', label: 'Fire', icon: <Trash2 size={18} />, hint: 'Kırık, bozuk, kayıp mal' },
  { value: 'transfer', label: 'Transfer', icon: <ArrowLeftRight size={18} />, hint: 'Bir depodan diğerine' },
];

interface SessionEntry {
  uid: string;
  text: string;
  at: string;
}

export function MovementPage() {
  const [params] = useSearchParams();
  const warehouses = useStore((s) => s.warehouses).filter((w) => w.aktif);
  const settings = useStore((s) => s.settings);
  const outbox = useStore((s) => s.outbox);
  const online = useStore((s) => s.online);
  const byId = useStore((s) => s.byId);
  const can = useCan();

  const [type, setType] = useState<MoveType>((params.get('tur') as MoveType) || 'giris');
  const [depoId, setDepoId] = useState<number>(() => Number(localStorage.getItem('hps-depo')) || settings.varsayilanDepoId || warehouses[0]?.id || 0);
  const [hedefId, setHedefId] = useState<number>(0);
  const [productId, setProductId] = useState<number | null>(Number(params.get('urun')) || null);
  const [qtyText, setQtyText] = useState('1');
  const [priceMode, setPriceMode] = useState<'perakende' | 'toptan' | 'ozel'>('perakende');
  const [priceText, setPriceText] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<SessionEntry[]>([]);

  const product = productId ? byId.get(productId) ?? null : null;
  const qty = sayiOku(qtyText);

  useEffect(() => {
    if (!warehouses.some((w) => w.id === depoId) && warehouses[0]) setDepoId(warehouses[0].id);
  }, [warehouses, depoId]);
  useEffect(() => {
    if (depoId) localStorage.setItem('hps-depo', String(depoId));
  }, [depoId]);
  useEffect(() => {
    if (type === 'transfer' && (!hedefId || hedefId === depoId)) setHedefId(warehouses.find((w) => w.id !== depoId)?.id ?? 0);
  }, [type, depoId, hedefId, warehouses]);

  const unitPrice = useMemo(() => {
    if (!product) return null;
    if (type === 'satis' || type === 'iade') {
      if (priceMode === 'ozel') return sayiOku(priceText);
      if (priceMode === 'toptan' && product.toptan != null) {
        const tier = [...(product.kademeler ?? [])].reverse().find((t) => (qty ?? 0) >= t.min);
        return tier ? tier.fiyat : product.toptan;
      }
      return product.perakende;
    }
    if (type === 'giris') return priceText ? sayiOku(priceText) : product.alis ?? null;
    return null;
  }, [product, type, priceMode, priceText, qty]);

  const onSelect = useCallback((p: Product) => {
    setProductId(p.id);
    setError(null);
    setQtyText('1');
    setPriceText('');
  }, []);

  // Barkod okutulduğunda (okuyucu veya kamera) ürün seçilir; seçili ürün varsa değiştirilir
  useEffect(
    () =>
      store.pushScanHandler((code) => {
        const p = store.findByScan(code);
        if (p) onSelect(p);
        else store.toast(`Barkod bulunamadı: ${code}`, 'hata');
        return true;
      }),
    [onSelect],
  );

  const current = product ? product.stok[depoId] ?? 0 : 0;
  const outgoing = ['satis', 'cikis', 'fire', 'transfer'].includes(type);
  const after = qty != null ? current + (outgoing ? -qty : qty) : current;
  const insufficient = outgoing && qty != null && after < 0;
  const blocked = product?.stokEta;

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!product) return setError('Önce ürün seçin.');
    if (!qty || qty <= 0) return setError('Miktar sıfırdan büyük olmalı.');
    if (type === 'transfer' && (!hedefId || hedefId === depoId)) return setError('Farklı bir hedef depo seçin.');
    if (insufficient && !settings.negatifStok) return setError(`Yetersiz stok: bu depoda ${miktar(current)} ${product.birim} var.`);
    const typeLabel = TYPES.find((t) => t.value === type)!.label;
    const label = `${typeLabel}: ${product.ad} × ${miktar(qty)} ${product.birim}`;
    const item = await store.enqueue(
      'hareket',
      {
        tur: type,
        urunId: product.id,
        depoId,
        hedefDepoId: type === 'transfer' ? hedefId : undefined,
        miktar: qty,
        birimFiyat: unitPrice ?? undefined,
        not: note.trim() || undefined,
      },
      label,
    );
    setSession((s) => [{ uid: item.uid, text: label, at: item.createdAt }, ...s].slice(0, 20));
    const reachable = online && navigator.onLine;
    store.toast(reachable ? 'Kaydedildi.' : 'Kaydedildi — bağlantı gelince gönderilecek.', reachable ? 'basari' : 'bilgi');
    setProductId(null);
    setQtyText('1');
    setNote('');
    setPriceText('');
    setError(null);
  };

  if (warehouses.length === 0) return <Notice tone="uyari">Aktif depo yok. Yönetimden depo ekleyin.</Notice>;

  return (
    <div className="page narrow">
      <PageHeader title="Stok hareketi" subtitle={TYPES.find((t) => t.value === type)?.hint} actions={<Link to="/hareketler">Geçmiş</Link>} />

      <div className="type-grid" role="radiogroup" aria-label="Hareket türü">
        {TYPES.filter((t) => t.value !== 'transfer' || warehouses.length > 1).map((t) => (
          <button key={t.value} type="button" role="radio" aria-checked={type === t.value} className={`type-btn type-${t.value} ${type === t.value ? 'on' : ''}`} onClick={() => setType(t.value)}>
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="stack">
        <Card>
          <div className="form-grid">
            <Field label={type === 'transfer' ? 'Çıkış deposu' : 'Depo'}>
              <select className="input" value={depoId} onChange={(e) => setDepoId(Number(e.target.value))}>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.ad}
                  </option>
                ))}
              </select>
            </Field>
            {type === 'transfer' && (
              <Field label="Giriş deposu">
                <select className="input" value={hedefId} onChange={(e) => setHedefId(Number(e.target.value))}>
                  {warehouses
                    .filter((w) => w.id !== depoId)
                    .map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.ad}
                      </option>
                    ))}
                </select>
              </Field>
            )}
          </div>

          {!product ? (
            <Field label="Ürün" hint="Barkod okuyucu veya kamerayla okutabilirsiniz.">
              <ProductPicker onSelect={onSelect} autoFocus warehouseId={depoId} captureScans={false} />
            </Field>
          ) : (
            <div className="selected-product">
              <div>
                <strong>{product.ad}</strong>
                <small className="muted">
                  {product.kod} · bu depoda {miktar(current)} {product.birim}
                </small>
                <StockStatus qty={product.toplamStok} kritik={product.kritik} />
              </div>
              <button type="button" className="icon-btn" onClick={() => setProductId(null)} aria-label="Ürünü değiştir">
                <X size={18} />
              </button>
            </div>
          )}

          {product && blocked && (
            <Notice tone="uyari" title="Bu ürünün stoğu ETA'dan geliyor">
              <Lock size={14} /> Stok hareketini ETA'da yapın; birkaç dakika içinde buraya yansır. (Yönetim &gt; ETA Bağlantısı'ndan değiştirilebilir.)
            </Notice>
          )}

          {product && !blocked && (
            <>
              <Field label="Miktar">
                <div className="qty-input">
                  <button type="button" className="qty-btn" onClick={() => setQtyText(String(Math.max(0, (qty ?? 0) - 1)).replace('.', ','))} aria-label="Azalt">
                    <Minus size={20} />
                  </button>
                  <input className="input qty" inputMode="decimal" value={qtyText} onChange={(e) => setQtyText(e.target.value)} onFocus={(e) => e.target.select()} autoFocus aria-label="Miktar" />
                  <button type="button" className="qty-btn" onClick={() => setQtyText(String((qty ?? 0) + 1).replace('.', ','))} aria-label="Artır">
                    <Plus size={20} />
                  </button>
                  <span className="muted">{product.birim}</span>
                </div>
              </Field>
              <p className={`muted small ${insufficient ? 'text-critical' : ''}`}>
                İşlemden sonra bu depoda: <strong>{miktar(after)}</strong> {product.birim}
                {insufficient && ' — stok eksiye düşecek!'}
              </p>

              {(type === 'satis' || type === 'iade') && (
                <Field label="Fiyat">
                  <div className="btn-row wrap">
                    <button type="button" className={`chip ${priceMode === 'perakende' ? 'on' : ''}`} onClick={() => setPriceMode('perakende')}>
                      Perakende {tl(product.perakende)}
                    </button>
                    {product.toptan !== undefined && (
                      <button type="button" className={`chip ${priceMode === 'toptan' ? 'on' : ''}`} onClick={() => setPriceMode('toptan')}>
                        Toptan {tl(priceMode === 'toptan' ? unitPrice : product.toptan)}
                      </button>
                    )}
                    <button type="button" className={`chip ${priceMode === 'ozel' ? 'on' : ''}`} onClick={() => setPriceMode('ozel')}>
                      Farklı fiyat
                    </button>
                  </div>
                  {priceMode === 'ozel' && <input className="input" inputMode="decimal" placeholder="Birim fiyat" value={priceText} onChange={(e) => setPriceText(e.target.value)} />}
                  {unitPrice != null && qty ? (
                    <span className="field-hint">
                      Toplam: <strong>{tl(unitPrice * qty)}</strong>
                    </span>
                  ) : null}
                </Field>
              )}
              {type === 'giris' && can('alis_fiyati_gor') && (
                <Field label="Alış birim fiyatı (isteğe bağlı)" hint="Yalnızca hareket kaydına yazılır; ürünün alış fiyatını değiştirmez.">
                  <input className="input" inputMode="decimal" placeholder={product.alis != null ? String(product.alis).replace('.', ',') : '0,00'} value={priceText} onChange={(e) => setPriceText(e.target.value)} />
                </Field>
              )}
              <Field label="Açıklama (isteğe bağlı)">
                <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={type === 'giris' ? 'ör. tedarikçi / irsaliye no' : type === 'satis' ? 'ör. müşteri adı' : ''} />
              </Field>
            </>
          )}
          {error && <Notice tone="hata">{error}</Notice>}
          {product && !blocked && (
            <Button type="submit" variant="primary" size="lg" icon={<Check size={20} />} className="full">
              Kaydet
            </Button>
          )}
        </Card>
      </form>

      {session.length > 0 && (
        <Card title="Bu oturumda girilenler" pad={false}>
          <ul className="list">
            {session.map((s) => {
              const pending = outbox.find((o) => o.uid === s.uid);
              return (
                <li key={s.uid} className="list-row">
                  <span>{s.text}</span>
                  {pending ? (
                    pending.status === 'hata' ? (
                      <Badge tone="critical">Hata: {pending.error}</Badge>
                    ) : (
                      <Badge tone="warning" icon={<CloudOff size={12} />}>
                        Bekliyor
                      </Badge>
                    )
                  ) : (
                    <Badge tone="good" icon={<Check size={12} />}>
                      Gönderildi
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
