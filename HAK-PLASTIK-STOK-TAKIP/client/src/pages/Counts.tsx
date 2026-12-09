import { ArrowLeft, CheckCircle2, ClipboardCheck, CloudOff, Download, Minus, Pencil, Plus, ScanBarcode, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api, download, errorMessage } from '../api';
import { ProductPicker } from '../components/ProductPicker';
import { Badge, Button, Card, Confirm, Empty, Field, Modal, Notice, PageHeader, Segmented, Spinner, Switch } from '../components/ui';
import { miktar, sayiOku, tarih, tl } from '../format';
import { store, useCan, useStore } from '../store';
import type { Product } from '../types';

interface Count {
  id: number;
  ad: string;
  depoId: number;
  depoAd: string;
  durum: 'acik' | 'tamamlandi' | 'iptal';
  olusturan: string | null;
  olusturma: string;
  kapanis: string | null;
  uygulandi: boolean;
  kalemSayisi?: number;
}

interface CountItem {
  urunId: number;
  kod: string;
  ad: string;
  birim: string;
  sistem: number;
  sayilan: number;
  fark: number;
  farkTutari: number | null;
  stokEta: boolean;
}

export function Counts() {
  const warehouses = useStore((s) => s.warehouses).filter((w) => w.aktif);
  const navigate = useNavigate();
  const [counts, setCounts] = useState<Count[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState(`Sayım ${new Date().toLocaleDateString('tr-TR')}`);
  const [depoId, setDepoId] = useState(String(warehouses[0]?.id ?? ''));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ sayimlar: Count[] }>('/sayimlar')
      .then((r) => setCounts(r.sayimlar))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api<{ sayim: Count }>('/sayimlar', { method: 'POST', body: { ad: name, depoId: Number(depoId) } });
      navigate(`/sayim/${r.sayim.id}`);
    } catch (err) {
      store.toast(errorMessage(err), 'hata');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Stok sayımı"
        subtitle="Raftaki gerçek miktarları sayın, sistemle karşılaştırın."
        actions={
          <Button variant="primary" icon={<Plus size={18} />} onClick={() => setCreating(true)}>
            Yeni sayım
          </Button>
        }
      />
      {error && <Notice tone="hata">{error}</Notice>}
      {!counts ? (
        !error && <Spinner />
      ) : counts.length === 0 ? (
        <Card>
          <Empty
            icon={<ClipboardCheck size={40} />}
            title="Henüz sayım yok"
            text="Yeni bir sayım başlatın; ürünleri okutup miktarları girin. Bitince farkları görüp tek tuşla stoğa işleyebilirsiniz."
            action={
              <Button variant="primary" onClick={() => setCreating(true)}>
                Sayım başlat
              </Button>
            }
          />
        </Card>
      ) : (
        <Card pad={false}>
          <ul className="list">
            {counts.map((c) => (
              <li key={c.id}>
                <Link to={`/sayim/${c.id}`} className="list-link">
                  <div>
                    <strong>{c.ad}</strong>
                    <small className="muted">
                      {c.depoAd} · {c.kalemSayisi ?? 0} ürün · {c.olusturan ?? '—'} · {tarih(c.olusturma)}
                    </small>
                  </div>
                  {c.durum === 'acik' ? <Badge tone="brand">Devam ediyor</Badge> : <Badge tone="good">{c.uygulandi ? 'Tamamlandı · stoğa işlendi' : 'Tamamlandı'}</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {creating && (
        <Modal title="Yeni sayım" onClose={() => setCreating(false)}>
          <form onSubmit={create} className="stack">
            <Field label="Sayım adı">
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
            </Field>
            <Field label="Depo">
              <select className="input" value={depoId} onChange={(e) => setDepoId(e.target.value)}>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.ad}
                  </option>
                ))}
              </select>
            </Field>
            <Button variant="primary" type="submit" loading={saving}>
              Başlat
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function CountDetail() {
  const { id } = useParams();
  const countId = Number(id);
  const outbox = useStore((s) => s.outbox);
  const byId = useStore((s) => s.byId);
  const can = useCan();
  const [count, setCount] = useState<Count | null>(null);
  const [items, setItems] = useState<CountItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [qtyText, setQtyText] = useState('1');
  const [fast, setFast] = useState(false);
  const [filter, setFilter] = useState<'hepsi' | 'farkli'>('hepsi');
  const [closing, setClosing] = useState(false);
  const [apply, setApply] = useState(true);
  const [zero, setZero] = useState(false);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<CountItem | null>(null);
  const [editText, setEditText] = useState('');
  const [cancelAsk, setCancelAsk] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(() => {
    api<{ sayim: Count; kalemler: CountItem[] }>(`/sayimlar/${countId}`)
      .then((r) => {
        setCount(r.sayim);
        setItems(r.kalemler);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [countId]);

  useEffect(load, [load]);

  // Gönderilmemiş sayım girişlerini listeye yansıt
  const pending = outbox.filter((o) => o.kind === 'sayim' && (o.payload as { sayimId: number }).sayimId === countId && o.status === 'bekliyor');
  const merged = useMemo(() => {
    const map = new Map(items.map((i) => [i.urunId, { ...i }]));
    for (const o of pending) {
      const p = o.payload as { urunId: number; miktar: number; mod: string };
      let it = map.get(p.urunId);
      if (!it) {
        const prod = byId.get(p.urunId);
        it = { urunId: p.urunId, kod: prod?.kod ?? '', ad: prod?.ad ?? `#${p.urunId}`, birim: prod?.birim ?? '', sistem: count ? prod?.stok[count.depoId] ?? 0 : 0, sayilan: 0, fark: 0, farkTutari: null, stokEta: !!prod?.stokEta };
        map.set(p.urunId, it);
      }
      it.sayilan = p.mod === 'ayarla' ? p.miktar : it.sayilan + p.miktar;
      it.fark = Math.round((it.sayilan - it.sistem) * 1000) / 1000;
    }
    return [...map.values()];
  }, [items, pending, byId, count]);

  const prevPendingCount = useMemo(() => pending.length, [pending.length]);
  useEffect(() => {
    // Bekleyen girişler gönderildiğinde listeyi sunucudan yenile
    if (prevPendingCount === 0 && count?.durum === 'acik') load();
  }, [prevPendingCount, count?.durum, load]);

  const addEntry = useCallback(
    async (p: Product, amount: number, mode: 'ekle' | 'ayarla' = 'ekle') => {
      await store.enqueue('sayim', { sayimId: countId, urunId: p.id, miktar: amount, mod: mode }, `Sayım: ${p.ad} ${mode === 'ayarla' ? '=' : '+'}${miktar(amount)}`);
    },
    [countId],
  );

  const onPick = useCallback(
    (p: Product) => {
      if (fast) {
        void addEntry(p, 1);
        store.toast(`${p.ad} +1`, 'basari');
      } else {
        setSelected(p);
        setQtyText('1');
      }
    },
    [fast, addEntry],
  );

  const open = count?.durum === 'acik';
  useEffect(() => {
    if (!open) return;
    return store.pushScanHandler((code) => {
      const p = store.findByScan(code);
      if (p) onPick(p);
      else store.toast(`Barkod bulunamadı: ${code}`, 'hata');
      return true;
    });
  }, [open, onPick]);

  const submitQty = async (e: FormEvent) => {
    e.preventDefault();
    const q = sayiOku(qtyText);
    if (!selected || q === null) return;
    await addEntry(selected, q);
    setSelected(null);
  };

  const close = async () => {
    setBusy(true);
    try {
      await store.flush();
      const r = await api<{ kalem: number; farkli: number; islenen: number; etaFarki: number }>(`/sayimlar/${countId}/kapat`, {
        method: 'POST',
        body: { uygula: apply, sayilmayanlariSifirla: zero },
      });
      store.toast(`Sayım kapandı: ${r.kalem} ürün, ${r.farkli} farklı${apply ? `, ${r.islenen} fark stoğa işlendi` : ''}${r.etaFarki ? `, ${r.etaFarki} ETA ürününde fark var (ETA'da düzeltin)` : ''}.`);
      setClosing(false);
      load();
      void store.refreshCatalog();
    } catch (err) {
      store.toast(errorMessage(err), 'hata');
    } finally {
      setBusy(false);
    }
  };

  if (error) return <Notice tone="hata">{error}</Notice>;
  if (!count) return <Spinner />;

  const visible = merged.filter((i) => filter === 'hepsi' || i.fark !== 0).sort((a, b) => Math.abs(b.fark) - Math.abs(a.fark) || a.ad.localeCompare(b.ad, 'tr'));
  const diffCount = merged.filter((i) => i.fark !== 0).length;
  const etaDiff = merged.filter((i) => i.fark !== 0 && i.stokEta).length;

  return (
    <div className="page">
      <button className="back-link" onClick={() => navigate('/sayim')}>
        <ArrowLeft size={18} /> Sayımlar
      </button>
      <PageHeader
        title={count.ad}
        subtitle={`${count.depoAd} · ${count.olusturan ?? ''} · ${tarih(count.olusturma)}`}
        actions={
          <>
            {!open && can('excel') && (
              <Button icon={<Download size={16} />} onClick={() => download(`/excel/sayim/${count.id}`).catch((e) => store.toast(errorMessage(e), 'hata'))}>
                Farkları Excel'e aktar
              </Button>
            )}
            {open && (
              <>
                <Button variant="ghost" onClick={() => setCancelAsk(true)}>
                  İptal et
                </Button>
                <Button variant="primary" icon={<CheckCircle2 size={18} />} onClick={() => setClosing(true)} disabled={merged.length === 0}>
                  Sayımı bitir
                </Button>
              </>
            )}
          </>
        }
      />

      {open ? (
        <Card>
          <div className="count-entry">
            <Field label="Ürün okut veya ara" hint={fast ? 'Hızlı mod: her okutma 1 adet ekler.' : 'Ürünü seçin, sayılan miktarı girin.'}>
              <ProductPicker onSelect={onPick} autoFocus warehouseId={count.depoId} captureScans={false} />
            </Field>
            <Switch checked={fast} onChange={setFast} label="Hızlı mod (her okutma +1)" />
          </div>
          {selected && (
            <form onSubmit={submitQty} className="count-qty">
              <div>
                <strong>{selected.ad}</strong>
                <small className="muted">
                  {selected.kod} · sayılan: {miktar(merged.find((i) => i.urunId === selected.id)?.sayilan ?? 0)} {selected.birim}
                </small>
              </div>
              <div className="qty-input">
                <button type="button" className="qty-btn" onClick={() => setQtyText(String(Math.max(0, (sayiOku(qtyText) ?? 0) - 1)))} aria-label="Azalt">
                  <Minus size={18} />
                </button>
                <input className="input qty" inputMode="decimal" value={qtyText} onChange={(e) => setQtyText(e.target.value)} onFocus={(e) => e.target.select()} autoFocus aria-label="Sayılan miktar" />
                <button type="button" className="qty-btn" onClick={() => setQtyText(String((sayiOku(qtyText) ?? 0) + 1))} aria-label="Artır">
                  <Plus size={18} />
                </button>
              </div>
              <Button type="submit" variant="primary" icon={<Plus size={18} />}>
                Ekle
              </Button>
              <Button type="button" variant="ghost" onClick={() => setSelected(null)}>
                Vazgeç
              </Button>
            </form>
          )}
        </Card>
      ) : (
        <Notice tone="basari" title="Sayım tamamlandı">
          {tarih(count.kapanis)} tarihinde kapatıldı. {count.uygulandi ? 'Farklar stoğa işlendi.' : 'Farklar stoğa işlenmedi.'}
          {etaDiff > 0 && ` ${etaDiff} ETA ürününde fark var; bunları ETA'da düzeltin (Excel listesini indirebilirsiniz).`}
        </Notice>
      )}

      <Card
        pad={false}
        title={`Sayılan ürünler (${merged.length})`}
        actions={
          <Segmented
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'hepsi', label: 'Hepsi' },
              { value: 'farkli', label: `Farklı olanlar (${diffCount})` },
            ]}
          />
        }
      >
        {visible.length === 0 ? (
          <p className="card-body muted">{merged.length === 0 ? 'Henüz ürün sayılmadı. Yukarıdan ürün okutun.' : 'Fark yok.'}</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ürün</th>
                  <th className="num hide-mobile">Sistem</th>
                  <th className="num">Sayılan</th>
                  <th className="num">Fark</th>
                  {can('alis_fiyati_gor') && <th className="num hide-mobile">Fark tutarı</th>}
                  {open && <th />}
                </tr>
              </thead>
              <tbody>
                {visible.map((i) => {
                  const isPending = pending.some((o) => (o.payload as { urunId: number }).urunId === i.urunId);
                  return (
                    <tr key={i.urunId}>
                      <td>
                        {i.ad}
                        <small className="muted block">
                          {i.kod}
                          {i.stokEta && ' · ETA'}
                          {isPending && (
                            <>
                              {' '}
                              <CloudOff size={12} /> gönderilmeyi bekliyor
                            </>
                          )}
                        </small>
                        <small className="muted block only-mobile">Sistemde: {miktar(i.sistem)}</small>
                      </td>
                      <td className="num hide-mobile">{miktar(i.sistem)}</td>
                      <td className="num strong">{miktar(i.sayilan)}</td>
                      <td className="num">
                        {i.fark === 0 ? (
                          <Badge tone="good" icon={<CheckCircle2 size={12} />}>
                            Tamam
                          </Badge>
                        ) : (
                          <Badge tone={i.fark < 0 ? 'critical' : 'warning'} icon={<XCircle size={12} />}>
                            {i.fark > 0 ? '+' : ''}
                            {miktar(i.fark)} {i.birim}
                          </Badge>
                        )}
                      </td>
                      {can('alis_fiyati_gor') && <td className="num hide-mobile">{i.farkTutari != null ? tl(i.farkTutari) : '—'}</td>}
                      {open && (
                        <td>
                          <button
                            className="icon-btn"
                            onClick={() => {
                              setEdit(i);
                              setEditText(String(i.sayilan).replace('.', ','));
                            }}
                            aria-label="Sayılan miktarı düzelt"
                          >
                            <Pencil size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {edit && (
        <Modal title={`Sayılan miktarı düzelt: ${edit.ad}`} onClose={() => setEdit(null)}>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const q = sayiOku(editText);
              const prod = byId.get(edit.urunId);
              if (q === null || !prod) return;
              await addEntry(prod, q, 'ayarla');
              setEdit(null);
            }}
          >
            <Field label="Toplam sayılan miktar">
              <input className="input" inputMode="decimal" value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
            </Field>
            <Button type="submit" variant="primary">
              Kaydet
            </Button>
          </form>
        </Modal>
      )}

      {closing && (
        <Confirm title="Sayımı bitir" confirmLabel="Sayımı bitir" onConfirm={close} onClose={() => setClosing(false)} loading={busy}>
          <p>
            {merged.length} ürün sayıldı, {diffCount} üründe fark var.
          </p>
          <div className="stack">
            <Switch checked={apply} onChange={setApply} label="Farkları stoğa işle" hint="Uygulamada stoğu tutulan ürünlerin miktarı sayılan miktara eşitlenir. ETA ürünleri ETA'da düzeltilmelidir." disabled={!can('stok_hareket')} />
            <Switch checked={zero} onChange={setZero} label="Sayılmayan ürünleri sıfır kabul et" hint="Yalnızca deponun tamamını saydıysanız açın." />
          </div>
          {pending.length > 0 && <Notice tone="uyari">{pending.length} sayım girişi henüz gönderilmedi; bitirmeden önce gönderilecek.</Notice>}
        </Confirm>
      )}

      {cancelAsk && (
        <Confirm
          title="Sayımı iptal et"
          text="Bu sayım ve girilen miktarlar iptal edilecek. Stok değişmez."
          danger
          confirmLabel="İptal et"
          onClose={() => setCancelAsk(false)}
          onConfirm={async () => {
            try {
              await api(`/sayimlar/${countId}`, { method: 'DELETE' });
              navigate('/sayim');
            } catch (e) {
              store.toast(errorMessage(e), 'hata');
            }
          }}
        />
      )}
      {open && (
        <p className="muted small center">
          <ScanBarcode size={14} /> Barkod okuyucu bağlıysa doğrudan okutabilirsiniz.
        </p>
      )}
    </div>
  );
}
