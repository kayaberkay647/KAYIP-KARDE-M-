import { norm } from './format';
import type { Product } from './types';

const hay = new WeakMap<Product, string>();
const nameKey = new WeakMap<Product, string>();

function haystack(p: Product) {
  let h = hay.get(p);
  if (h === undefined) {
    h = norm([p.kod, p.ad, p.kategori, p.raf, ...p.barkodlar].join(' '));
    hay.set(p, h);
  }
  return h;
}

function nameNorm(p: Product) {
  let n = nameKey.get(p);
  if (n === undefined) {
    n = norm(p.ad);
    nameKey.set(p, n);
  }
  return n;
}

/** Çok kelimeli arama: her kelime kod, ad, kategori, raf veya barkodda geçmeli. Tam barkod/kod eşleşmesi en üstte. */
export function searchProducts(products: Product[], query: string, limit = Infinity): Product[] {
  const q = norm(query);
  if (!q) return limit === Infinity ? products : products.slice(0, limit);
  const terms = q.split(' ');
  const exact: Product[] = [];
  const starts: Product[] = [];
  const rest: Product[] = [];
  for (const p of products) {
    const h = haystack(p);
    if (!terms.every((t) => h.includes(t))) continue;
    if (p.barkodlar.includes(query.trim()) || norm(p.kod) === q) exact.push(p);
    else if (nameNorm(p).startsWith(terms[0])) starts.push(p);
    else rest.push(p);
  }
  const all = [...exact, ...starts, ...rest];
  return limit === Infinity ? all : all.slice(0, limit);
}
