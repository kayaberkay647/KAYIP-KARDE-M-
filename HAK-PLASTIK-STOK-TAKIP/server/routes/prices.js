import { Router } from 'express';
import { can, requirePerm } from '../auth.js';
import { priceIssues } from '../reports.js';
import { PRICE_FIELDS, loadProducts, setPrices } from '../services.js';
import { etaFlags, pricesManagedByEta } from '../settings.js';
import { HttpError, norm, parseNumber, round } from '../util.js';

const FIELD_MAP = { perakende: 'retail_price', toptan: 'wholesale_price', alis: 'purchase_price' };

/** Fiyatı istenen adıma yuvarlar. "x.90" / "x.99" küsurat biçimleri yukarı yuvarlar. */
export function roundPrice(value, mode) {
  if (value === null || !Number.isFinite(value)) return value;
  if (!mode || mode === 'yok') return round(value, 2);
  if (mode === '90' || mode === '99') {
    const tail = mode === '90' ? 0.9 : 0.99;
    const base = Math.floor(value);
    const candidate = base + tail;
    return round(candidate >= value - 1e-9 ? candidate : base + 1 + tail, 2);
  }
  const step = Number(mode);
  if (!Number.isFinite(step) || step <= 0) return round(value, 2);
  return round(Math.round(value / step) * step, 2);
}

export function computeNewPrice(p, field, op, value) {
  const current = p[field];
  switch (op) {
    case 'yuzde_artir':
      return current == null ? null : current * (1 + value / 100);
    case 'yuzde_azalt':
      return current == null ? null : current * (1 - value / 100);
    case 'tutar_ekle':
      return current == null ? null : current + value;
    case 'tutar_cikar':
      return current == null ? null : current - value;
    case 'sabit':
      return value;
    case 'alisa_gore_kar':
      return p.purchase_price == null ? null : p.purchase_price * (1 + value / 100);
    case 'perakendeden_indirim':
      return p.retail_price == null ? null : p.retail_price * (1 - value / 100);
    default:
      throw new HttpError(400, 'Geçersiz işlem.');
  }
}

function selectProducts(db, filter = {}) {
  let list = loadProducts(db, 'active = 1');
  if (Array.isArray(filter.urunIdleri) && filter.urunIdleri.length) {
    const ids = new Set(filter.urunIdleri.map(Number));
    list = list.filter((p) => ids.has(p.id));
  }
  if (filter.kategori) list = list.filter((p) => p.category === filter.kategori);
  if (filter.arama) {
    const terms = norm(filter.arama).split(' ').filter(Boolean);
    list = list.filter((p) => terms.every((t) => p.search.includes(t)));
  }
  if (filter.kaynak) list = list.filter((p) => p.source === filter.kaynak);
  return list;
}

export function buildPlan(db, body, user) {
  const field = FIELD_MAP[body.alan];
  if (!field) throw new HttpError(400, 'Güncellenecek fiyatı seçin.');
  if (field === 'purchase_price' && !can(user, 'alis_fiyati_gor')) throw new HttpError(403, 'Alış fiyatı yetkiniz yok.');
  if (field === 'wholesale_price' && !can(user, 'toptan_fiyat_gor')) throw new HttpError(403, 'Toptan fiyat yetkiniz yok.');
  if (body.islem === 'alisa_gore_kar' && !can(user, 'alis_fiyati_gor')) throw new HttpError(403, 'Alış fiyatı yetkiniz yok.');
  if (field === 'purchase_price' && ['alisa_gore_kar', 'perakendeden_indirim'].includes(body.islem)) {
    throw new HttpError(400, 'Bu işlem alış fiyatına uygulanamaz.');
  }
  if (field === 'retail_price' && body.islem === 'perakendeden_indirim') throw new HttpError(400, 'Bu işlem yalnızca toptan fiyata uygulanır.');
  const value = parseNumber(body.deger, { field: 'Değer', required: true, min: 0 });
  const flags = etaFlags(db);
  const rows = selectProducts(db, body.filtre).map((p) => {
    const raw = computeNewPrice(p, field, body.islem, value);
    const next = raw == null ? null : roundPrice(Math.max(0, raw), body.yuvarlama);
    const cost = p.purchase_price;
    return {
      p,
      urunId: p.id,
      kod: p.code,
      ad: p.name,
      kategori: p.category,
      eski: p[field],
      yeni: next,
      alis: can(user, 'alis_fiyati_gor') ? cost : undefined,
      yeniKar: can(user, 'alis_fiyati_gor') && cost > 0 && next != null && field !== 'purchase_price' ? round(((next - cost) / cost) * 100, 1) : null,
      etaYonetimli: pricesManagedByEta(p, flags),
      degisecek: next != null && next !== p[field],
    };
  });
  return { field, rows };
}

export default function priceRoutes({ db }) {
  const r = Router();

  r.get('/fiyat-kontrol', requirePerm('alis_fiyati_gor'), (_req, res) => {
    res.json(priceIssues(db));
  });

  const strip = ({ p, ...rest }) => rest;

  r.post('/fiyatlar/toplu/onizleme', requirePerm('fiyat_degistir'), (req, res) => {
    const { field, rows } = buildPlan(db, req.body, req.user);
    res.json({
      alanAdi: PRICE_FIELDS[field],
      satirlar: rows.map(strip),
      ozet: {
        toplam: rows.length,
        degisecek: rows.filter((r) => r.degisecek && !r.etaYonetimli).length,
        etaYonetimli: rows.filter((r) => r.degisecek && r.etaYonetimli).length,
        fiyatsiz: rows.filter((r) => r.yeni == null).length,
      },
    });
  });

  r.post('/fiyatlar/toplu/uygula', requirePerm('fiyat_degistir'), (req, res) => {
    const { field, rows } = buildPlan(db, req.body, req.user);
    let changed = 0;
    db.tx(() => {
      for (const row of rows) {
        if (!row.degisecek || row.etaYonetimli) continue;
        if (setPrices(db, row.p, { [field]: row.yeni }, { source: 'toplu', userId: req.user.id })) changed++;
      }
    });
    res.json({ guncellenen: changed, atlananEta: rows.filter((r) => r.degisecek && r.etaYonetimli).length });
  });

  r.get('/fiyat-gecmisi', requirePerm('rapor'), (req, res) => {
    const fields = ['retail_price'];
    if (can(req.user, 'toptan_fiyat_gor')) fields.push('wholesale_price');
    if (can(req.user, 'alis_fiyati_gor')) fields.push('purchase_price');
    const days = Math.min(Number(req.query.gun) || 30, 3650);
    const since = new Date(Date.now() - days * 86400_000).toISOString();
    const rows = db.all(
      `SELECT h.*, p.code, p.name, u.full_name AS user_name FROM price_history h
       JOIN products p ON p.id = h.product_id LEFT JOIN users u ON u.id = h.user_id
       WHERE h.created_at >= ? AND h.field IN (${fields.map(() => '?').join(',')})
       ORDER BY h.id DESC LIMIT 2000`,
      since,
      ...fields,
    );
    res.json({
      gecmis: rows.map((h) => ({
        urunId: h.product_id,
        kod: h.code,
        ad: h.name,
        alan: h.field,
        alanAdi: PRICE_FIELDS[h.field],
        eski: h.old_value,
        yeni: h.new_value,
        degisimYuzde: h.old_value > 0 && h.new_value != null ? round(((h.new_value - h.old_value) / h.old_value) * 100, 1) : null,
        kaynak: h.source,
        kullanici: h.user_name,
        tarih: h.created_at,
      })),
    });
  });

  return r;
}
