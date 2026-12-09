// Türkçe biçimlendirme yardımcıları.

const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const moneyShort = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', notation: 'compact', maximumFractionDigits: 1 });
const qtyFmt = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
const pctFmt = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

export const tl = (v: number | null | undefined) => (v === null || v === undefined || Number.isNaN(v) ? '—' : money.format(v));
export const tlKisa = (v: number | null | undefined) => (v === null || v === undefined ? '—' : Math.abs(v) >= 100_000 ? moneyShort.format(v) : money.format(v));
export const miktar = (v: number | null | undefined) => (v === null || v === undefined ? '—' : qtyFmt.format(v));
export const yuzde = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : `%${pctFmt.format(v)}`);

export function tarih(iso: string | null | undefined, withTime = true) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('tr-TR', withTime ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function onceKi(iso: string | number | null | undefined) {
  if (!iso) return 'hiç';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 45) return 'az önce';
  if (diff < 3600) return `${Math.round(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.round(diff / 3600)} saat önce`;
  return `${Math.round(diff / 86400)} gün önce`;
}

const TR: Record<string, string> = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c' };
export function norm(s: unknown) {
  return String(s ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/[ışğüöç]/g, (c) => TR[c])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "12,5" gibi Türkçe yazılmış sayıları okur. */
export function sayiOku(s: string | number | null | undefined): number | null {
  if (s === null || s === undefined) return null;
  if (typeof s === 'number') return Number.isFinite(s) ? s : null;
  let t = s.trim().replace(/\s/g, '').replace(/₺|TL/gi, '');
  if (!t) return null;
  if (t.includes(',') && t.includes('.')) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (t.includes(',')) t = t.replace(',', '.');
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Alışa göre kâr yüzdesi */
export const karYuzde = (satis: number | null | undefined, alis: number | null | undefined) =>
  satis != null && alis != null && alis > 0 ? ((satis - alis) / alis) * 100 : null;

export function kdvliFiyatlar(fiyat: number | null | undefined, kdv: number, kdvDahil: boolean) {
  if (fiyat == null) return { dahil: null, haric: null };
  return kdvDahil ? { dahil: fiyat, haric: fiyat / (1 + kdv / 100) } : { dahil: fiyat * (1 + kdv / 100), haric: fiyat };
}

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export const bugunBaslangic = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
