import { ArrowLeft, Camera, Lock, Plus, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { api, errorMessage } from '../api';
import { ScannerModal } from '../components/Scanner';
import { Button, Card, Field, Notice, PageHeader, Spinner } from '../components/ui';
import { karYuzde, sayiOku, yuzde } from '../format';
import { store, useCan, useStore } from '../store';
import type { Product } from '../types';

const UNITS = ['Adet', 'Paket', 'Koli', 'Set', 'Kg', 'Gr', 'Metre', 'Rulo', 'Litre', 'Düzine', 'Çift'];

interface FormState {
  kod: string;
  ad: string;
  birim: string;
  kategori: string;
  kdv: string;
  raf: string;
  kritik: string;
  notlar: string;
  barkodlar: string[];
  alis: string;
  perakende: string;
  toptan: string;
  kademeler: { min: string; fiyat: string }[];
  acilisStok: string;
  depoId: string;
}

const numText = (v: number | null | undefined) => (v === null || v === undefined ? '' : String(v).replace('.', ','));

export function ProductForm() {
  const { id } = useParams();
  const editing = id !== undefined;
  const existing = useStore((s) => (editing ? s.byId.get(Number(id)) : undefined));
  const categories = useStore((s) => s.categories);
  const warehouses = useStore((s) => s.warehouses);
  const settings = useStore((s) => s.settings);
  const can = useCan();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState<FormState | null>(null);
  const [barcodeText, setBarcodeText] = useState('');
  const [scan, setScan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (form) return;
    if (editing) {
      if (!existing) return;
      setForm({
        kod: existing.kod,
        ad: existing.ad,
        birim: existing.birim,
        kategori: existing.kategori,
        kdv: String(existing.kdv),
        raf: existing.raf,
        kritik: numText(existing.kritik),
        notlar: existing.notlar,
        barkodlar: [...existing.barkodlar],
        alis: numText(existing.alis),
        perakende: numText(existing.perakende),
        toptan: numText(existing.toptan),
        kademeler: (existing.kademeler ?? []).map((t) => ({ min: numText(t.min), fiyat: numText(t.fiyat) })),
        acilisStok: '',
        depoId: '',
      });
    } else {
      const barkod = params.get('barkod');
      setForm({
        kod: '',
        ad: '',
        birim: 'Adet',
        kategori: '',
        kdv: '20',
        raf: '',
        kritik: '',
        notlar: '',
        barkodlar: barkod ? [barkod] : [],
        alis: '',
        perakende: '',
        toptan: '',
        kademeler: [],
        acilisStok: '',
        depoId: String(settings.varsayilanDepoId ?? warehouses.find((w) => w.aktif)?.id ?? ''),
      });
    }
  }, [editing, existing, form, params, settings.varsayilanDepoId, warehouses]);

  // Okutulan barkodu listeye ekle
  useEffect(() => {
    return store.pushScanHandler((code) => {
      addBarcode(code);
      return true;
    });
  });

  if (!form) return editing && !existing ? <Spinner text="Ürün yükleniyor…" /> : <Spinner />;

  const isEta = existing?.kaynak === 'eta';
  const infoLocked = isEta || !can('urun_duzenle');
  const priceLocked = !!existing?.fiyatEta || (editing && !can('fiyat_degistir'));
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  function addBarcode(raw: string) {
    const parts = raw.split(/[\s,;]+/).map((b) => b.trim()).filter(Boolean);
    if (!parts.length) return;
    setForm((f) => (f ? { ...f, barkodlar: [...new Set([...f.barkodlar, ...parts])] } : f));
    setBarcodeText('');
  }

  const kar = karYuzde(sayiOku(form.perakende), sayiOku(form.alis));
  const karT = karYuzde(sayiOku(form.toptan), sayiOku(form.alis));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const prices = {
        perakende: sayiOku(form.perakende),
        ...(can('toptan_fiyat_gor') ? { toptan: sayiOku(form.toptan), kademeler: form.kademeler.filter((t) => t.min.trim()).map((t) => ({ min: sayiOku(t.min), fiyat: sayiOku(t.fiyat) })) } : {}),
        ...(can('alis_fiyati_gor') ? { alis: sayiOku(form.alis) } : {}),
      };
      const info = {
        ad: form.ad,
        birim: form.birim,
        kategori: form.kategori,
        kdv: sayiOku(form.kdv),
        raf: form.raf,
        kritik: sayiOku(form.kritik) ?? 0,
        notlar: form.notlar,
        barkodlar: form.barkodlar,
      };
      let product: Product;
      if (!editing) {
        const r = await api<{ urun: Product }>('/urunler', {
          method: 'POST',
          body: { kod: form.kod, ...info, ...prices, acilisStok: sayiOku(form.acilisStok), depoId: Number(form.depoId) || undefined },
        });
        product = r.urun;
      } else {
        const body: Record<string, unknown> = {};
        if (can('urun_duzenle')) {
          body.kritik = info.kritik;
          body.raf = info.raf;
          body.notlar = info.notlar;
          if (!isEta) Object.assign(body, { ad: info.ad, birim: info.birim, kategori: info.kategori, kdv: info.kdv, barkodlar: info.barkodlar });
        }
        if (can('fiyat_degistir') && !existing?.fiyatEta) Object.assign(body, prices);
        else if (can('fiyat_degistir') && 'kademeler' in prices) body.kademeler = prices.kademeler;
        const r = await api<{ urun: Product }>(`/urunler/${id}`, { method: 'PUT', body });
        product = r.urun;
      }
      store.upsertProduct(product);
      store.toast(editing ? 'Ürün güncellendi.' : 'Ürün eklendi.');
      navigate(`/urunler/${product.id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page narrow">
      <button className="back-link" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Geri
      </button>
      <PageHeader title={editing ? 'Ürünü düzenle' : 'Yeni ürün'} subtitle={editing ? `${existing?.kod} · ${existing?.ad}` : 'Uygulamada tutulacak yeni bir ürün kartı.'} />
      {isEta && (
        <Notice tone="bilgi" title="Bu ürün ETA'dan geliyor">
          Ad, birim, kategori, KDV ve barkodlar ETA'da değiştirilmeli (bir sonraki senkronda buraya gelir).
          {existing?.fiyatEta ? ' Fiyatlar da ETA\'dan geliyor.' : ''} Kritik stok, raf, notlar{existing?.fiyatEta ? ' ve toptan kademeleri' : ' ve fiyatlar'} burada düzenlenebilir.
        </Notice>
      )}
      <form onSubmit={submit} className="stack">
        <Card title="Ürün bilgileri">
          <div className="form-grid">
            {!editing && (
              <Field label="Ürün kodu" hint="Boş bırakılırsa otomatik verilir (HP00001…)">
                <input className="input" value={form.kod} onChange={(e) => set('kod', e.target.value)} />
              </Field>
            )}
            <Field label="Ürün adı" locked={infoLocked} className="span-2">
              <input className="input" value={form.ad} onChange={(e) => set('ad', e.target.value)} required disabled={infoLocked} />
            </Field>
            <Field label="Birim" locked={infoLocked}>
              <input className="input" list="units" value={form.birim} onChange={(e) => set('birim', e.target.value)} disabled={infoLocked} />
              <datalist id="units">
                {UNITS.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </Field>
            <Field label="Kategori" locked={infoLocked}>
              <input className="input" list="cats" value={form.kategori} onChange={(e) => set('kategori', e.target.value)} disabled={infoLocked} />
              <datalist id="cats">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="KDV oranı" locked={infoLocked}>
              <select className="input" value={form.kdv} onChange={(e) => set('kdv', e.target.value)} disabled={infoLocked}>
                {['0', '1', '10', '20'].includes(form.kdv) ? null : <option value={form.kdv}>%{form.kdv}</option>}
                <option value="0">%0</option>
                <option value="1">%1</option>
                <option value="10">%10</option>
                <option value="20">%20</option>
              </select>
            </Field>
            <Field label="Raf / konum">
              <input className="input" value={form.raf} onChange={(e) => set('raf', e.target.value)} disabled={!can('urun_duzenle')} placeholder="ör. A-01" />
            </Field>
            <Field label="Kritik stok seviyesi" hint="Stok bu miktara inince uyarı verilir">
              <input className="input" inputMode="decimal" value={form.kritik} onChange={(e) => set('kritik', e.target.value)} disabled={!can('urun_duzenle')} placeholder="0" />
            </Field>
          </div>
          <Field label="Barkodlar" locked={infoLocked}>
            <div className="chips-input">
              {form.barkodlar.map((b) => (
                <span key={b} className="chip on">
                  {b}
                  {!infoLocked && (
                    <button type="button" onClick={() => set('barkodlar', form.barkodlar.filter((x) => x !== b))} aria-label={`${b} sil`}>
                      <X size={14} />
                    </button>
                  )}
                </span>
              ))}
              {!infoLocked && (
                <>
                  <input
                    className="chips-text"
                    placeholder={form.barkodlar.length ? 'Başka barkod ekle…' : 'Barkodu okutun veya yazıp Enter\'a basın'}
                    value={barcodeText}
                    onChange={(e) => setBarcodeText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addBarcode(barcodeText);
                      }
                    }}
                    onBlur={() => addBarcode(barcodeText)}
                  />
                  <button type="button" className="icon-btn" onClick={() => setScan(true)} aria-label="Kamerayla okut">
                    <Camera size={18} />
                  </button>
                </>
              )}
            </div>
          </Field>
          <Field label="Notlar">
            <textarea className="input" rows={2} value={form.notlar} onChange={(e) => set('notlar', e.target.value)} disabled={!can('urun_duzenle')} />
          </Field>
        </Card>

        <Card title={<>Fiyatlar {priceLocked && <Lock size={14} />}</>}>
          {existing?.fiyatEta && <p className="muted small">Fiyatlar ETA'dan geliyor ve burada değiştirilemez.</p>}
          <div className="form-grid">
            {can('alis_fiyati_gor') && (
              <Field label="Alış fiyatı (maliyet)">
                <input className="input" inputMode="decimal" value={form.alis} onChange={(e) => set('alis', e.target.value)} disabled={priceLocked} placeholder="0,00" />
              </Field>
            )}
            <Field label={`Perakende fiyatı ${settings.kdvDahil ? '(KDV dahil)' : '(KDV hariç)'}`} hint={can('alis_fiyati_gor') && kar !== null ? `Alışa göre kâr ${yuzde(kar)}` : undefined}>
              <input className="input" inputMode="decimal" value={form.perakende} onChange={(e) => set('perakende', e.target.value)} disabled={priceLocked} placeholder="0,00" />
            </Field>
            {can('toptan_fiyat_gor') && (
              <Field label={`Toptan fiyatı ${settings.kdvDahil ? '(KDV dahil)' : '(KDV hariç)'}`} hint={can('alis_fiyati_gor') && karT !== null ? `Alışa göre kâr ${yuzde(karT)}` : undefined}>
                <input className="input" inputMode="decimal" value={form.toptan} onChange={(e) => set('toptan', e.target.value)} disabled={priceLocked} placeholder="0,00" />
              </Field>
            )}
          </div>
          {can('toptan_fiyat_gor') && (
            <div className="tiers">
              <h3 className="sub-title">Toptan miktar kademeleri</h3>
              <p className="muted small">Ör. 12 adet ve üzeri için farklı, 50 adet ve üzeri için daha düşük birim fiyat.</p>
              {form.kademeler.map((t, i) => (
                <div key={i} className="tier-row">
                  <input
                    className="input"
                    inputMode="decimal"
                    placeholder="Miktar"
                    value={t.min}
                    disabled={!can('fiyat_degistir')}
                    onChange={(e) => set('kademeler', form.kademeler.map((x, j) => (j === i ? { ...x, min: e.target.value } : x)))}
                    aria-label="En az miktar"
                  />
                  <span className="muted">{form.birim} ve üzeri →</span>
                  <input
                    className="input"
                    inputMode="decimal"
                    placeholder="Birim fiyat"
                    value={t.fiyat}
                    disabled={!can('fiyat_degistir')}
                    onChange={(e) => set('kademeler', form.kademeler.map((x, j) => (j === i ? { ...x, fiyat: e.target.value } : x)))}
                    aria-label="Birim fiyat"
                  />
                  {can('fiyat_degistir') && (
                    <button type="button" className="icon-btn" onClick={() => set('kademeler', form.kademeler.filter((_, j) => j !== i))} aria-label="Kademeyi sil">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
              {(can('fiyat_degistir') || !editing) && (
                <Button type="button" size="sm" icon={<Plus size={16} />} onClick={() => set('kademeler', [...form.kademeler, { min: '', fiyat: '' }])}>
                  Kademe ekle
                </Button>
              )}
            </div>
          )}
        </Card>

        {!editing && can('stok_hareket') && (
          <Card title="Açılış stoku (isteğe bağlı)">
            <div className="form-grid">
              <Field label="Miktar">
                <input className="input" inputMode="decimal" value={form.acilisStok} onChange={(e) => set('acilisStok', e.target.value)} placeholder="0" />
              </Field>
              <Field label="Depo">
                <select className="input" value={form.depoId} onChange={(e) => set('depoId', e.target.value)}>
                  {warehouses
                    .filter((w) => w.aktif)
                    .map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.ad}
                      </option>
                    ))}
                </select>
              </Field>
            </div>
          </Card>
        )}

        {error && <Notice tone="hata">{error}</Notice>}
        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Vazgeç
          </Button>
          <Button type="submit" variant="primary" size="lg" loading={saving} icon={<Save size={18} />}>
            Kaydet
          </Button>
        </div>
      </form>
      {scan && (
        <ScannerModal
          onClose={() => setScan(false)}
          onDetected={(code) => {
            setScan(false);
            addBarcode(code);
          }}
        />
      )}
    </div>
  );
}
