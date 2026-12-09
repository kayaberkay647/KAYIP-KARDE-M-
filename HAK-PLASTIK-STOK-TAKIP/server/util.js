// Ortak yardımcılar: hata tipi, metin normalleştirme, sayı doğrulama.

export class HttpError extends Error {
  constructor(status, message, extra = undefined) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export const now = () => new Date().toISOString();

const TR_MAP = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c' };

/** Arama için metni sadeleştirir: küçük harf, Türkçe karakterler ASCII'ye, fazla boşluk yok. */
export function norm(value) {
  return String(value ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/[ışğüöç]/g, (c) => TR_MAP[c])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** ETA gibi kaynaklardan gelen sabit uzunluklu metinleri temizler. */
export function clean(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\u0000/g, '').trim();
}

export function round(n, digits = 4) {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  const f = 10 ** digits;
  return Math.round((Number(n) + Number.EPSILON) * f) / f;
}

/**
 * Kullanıcıdan gelen sayıyı okur. "12,50" gibi Türkçe yazımı da kabul eder.
 * Boş değer için `fallback` döner (varsayılan null).
 */
export function parseNumber(value, { field = 'Değer', min, max, fallback = null, required = false } = {}) {
  if (value === null || value === undefined || value === '') {
    if (required) throw new HttpError(400, `${field} boş bırakılamaz.`);
    return fallback;
  }
  let n = value;
  if (typeof value === 'string') {
    let s = value.trim().replace(/\s/g, '').replace(/₺|TL/gi, '');
    if (s.includes(',') && s.includes('.')) {
      // 1.234,56 → 1234.56
      s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    } else if (s.includes(',')) {
      s = s.replace(',', '.');
    }
    n = Number(s);
  }
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new HttpError(400, `${field} geçerli bir sayı değil.`);
  if (min !== undefined && n < min) throw new HttpError(400, `${field} en az ${min} olmalı.`);
  if (max !== undefined && n > max) throw new HttpError(400, `${field} en fazla ${max} olabilir.`);
  return n;
}

export function requireText(value, field, { max = 200 } = {}) {
  const s = clean(value);
  if (!s) throw new HttpError(400, `${field} boş bırakılamaz.`);
  if (s.length > max) throw new HttpError(400, `${field} en fazla ${max} karakter olabilir.`);
  return s;
}

export function optionalText(value, { max = 500 } = {}) {
  const s = clean(value);
  return s.length > max ? s.slice(0, max) : s;
}

export function toBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'on';
}

/** Express 5 ile async route hatalarını yakalar. */
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Türkiye saatiyle (UTC+3, yaz saati uygulaması yok) gün anahtarı: 2026-12-09 */
export function trDay(iso) {
  const d = new Date(new Date(iso).getTime() + 3 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}
