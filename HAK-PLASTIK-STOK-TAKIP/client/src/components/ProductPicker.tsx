// Ürün seçici: yazarak arama, kamera veya barkod okuyucu ile seçim.
import { Camera, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { miktar } from '../format';
import { searchProducts } from '../search';
import { store, useStore } from '../store';
import type { Product } from '../types';
import { ScannerModal } from './Scanner';

export function ProductPicker({
  onSelect,
  autoFocus,
  placeholder = 'Ürün adı, kodu veya barkodu…',
  warehouseId,
  captureScans = true,
}: {
  onSelect: (p: Product) => void;
  autoFocus?: boolean;
  placeholder?: string;
  warehouseId?: number | null;
  captureScans?: boolean;
}) {
  const products = useStore((s) => s.products);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [scan, setScan] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => (q.trim() ? searchProducts(products, q, 8) : []), [products, q]);

  const choose = (p: Product) => {
    onSelect(p);
    setQ('');
    setOpen(false);
    setActive(0);
  };

  // Bu ekran açıkken okutulan barkod ürünü seçer (ürün sayfasına gitmez)
  useEffect(() => {
    if (!captureScans) return;
    return store.pushScanHandler((code) => {
      const p = store.findByScan(code);
      if (p) {
        choose(p);
      } else {
        store.toast(`Barkod bulunamadı: ${code}`, 'hata');
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captureScans, onSelect]);

  return (
    <div className="picker">
      <div className="picker-input">
        <Search size={18} className="muted" />
        <input
          ref={inputRef}
          className="input"
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const exact = store.findByScan(q);
              if (exact) choose(exact);
              else if (results[active]) choose(results[active]);
              else if (q.trim()) store.toast(`Ürün bulunamadı: ${q}`, 'hata');
            } else if (e.key === 'Escape') {
              setQ('');
            }
          }}
          aria-label="Ürün ara"
          autoComplete="off"
        />
        {q && (
          <button className="icon-btn" onClick={() => setQ('')} aria-label="Temizle">
            <X size={16} />
          </button>
        )}
        <button className="icon-btn picker-scan" onClick={() => setScan(true)} aria-label="Kamerayla barkod okut" title="Kamerayla okut">
          <Camera size={20} />
        </button>
      </div>
      {open && q.trim() && (
        <ul className="picker-list" role="listbox">
          {results.length === 0 && <li className="picker-empty">Eşleşen ürün yok</li>}
          {results.map((p, i) => (
            <li key={p.id} role="option" aria-selected={i === active} className={i === active ? 'active' : ''} onMouseDown={() => choose(p)} onMouseEnter={() => setActive(i)}>
              <span className="picker-name">{p.ad}</span>
              <span className="picker-meta">
                {p.kod} · {miktar(warehouseId ? p.stok[warehouseId] ?? 0 : p.toplamStok)} {p.birim}
              </span>
            </li>
          ))}
        </ul>
      )}
      {scan && (
        <ScannerModal
          onClose={() => setScan(false)}
          onDetected={(code) => {
            setScan(false);
            const p = store.findByScan(code);
            if (p) choose(p);
            else store.toast(`Barkod bulunamadı: ${code}`, 'hata');
          }}
        />
      )}
    </div>
  );
}
