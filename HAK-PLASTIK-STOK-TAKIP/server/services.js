// Ürün, stok ve fiyat işlemlerinin ortak mantığı.
import { can } from './auth.js';
import { pricesManagedByEta, stockManagedByEta } from './settings.js';
import { HttpError, norm, now, round } from './util.js';

export const MOVEMENT_TYPES = {
  giris: { label: 'Stok Girişi', sign: 1 },
  satis: { label: 'Satış', sign: -1 },
  cikis: { label: 'Stok Çıkışı', sign: -1 },
  iade: { label: 'Müşteri İadesi', sign: 1 },
  fire: { label: 'Fire / Zayi', sign: -1 },
  acilis: { label: 'Açılış Stoku', sign: 1 },
  transfer_cikis: { label: 'Transfer Çıkışı', sign: -1, internal: true },
  transfer_giris: { label: 'Transfer Girişi', sign: 1, internal: true },
  sayim: { label: 'Sayım Düzeltmesi', sign: 0, internal: true },
};

export const PRICE_FIELDS = {
  purchase_price: 'Alış fiyatı',
  retail_price: 'Perakende fiyatı',
  wholesale_price: 'Toptan fiyatı',
};

/** Arama metnini (kod + ad + barkodlar + kategori + raf) yeniden hesaplar. */
export function refreshSearch(db, productId) {
  const p = db.get('SELECT code, name, category, shelf FROM products WHERE id = ?', productId);
  if (!p) return;
  const bcs = db.all('SELECT barcode FROM barcodes WHERE product_id = ?', productId).map((b) => b.barcode);
  db.run('UPDATE products SET search = ? WHERE id = ?', norm([p.code, p.name, p.category, p.shelf, ...bcs].join(' ')), productId);
}

/** Kodu boş bırakılan yeni ürünler için sıradaki kod: HP00001, HP00002 ... */
export function nextProductCode(db) {
  const rows = db.all("SELECT code FROM products WHERE code GLOB 'HP[0-9]*'");
  const max = rows.reduce((m, r) => Math.max(m, Number(r.code.slice(2)) || 0), 0);
  return `HP${String(max + 1).padStart(5, '0')}`;
}

/** Ürünleri stok, barkod ve fiyat kademeleriyle birlikte yükler. */
export function loadProducts(db, where = '1 = 1', ...params) {
  const products = db.all(`SELECT * FROM products WHERE ${where} ORDER BY name COLLATE NOCASE`, ...params);
  if (!products.length) return [];
  const byId = new Map(products.map((p) => [p.id, Object.assign(p, { stocks: {}, barcodes: [], tiers: [] })]));
  const small = products.length < 500;
  const ids = [...byId.keys()];
  const inList = small ? `WHERE product_id IN (${ids.map(() => '?').join(',')})` : '';
  const args = small ? ids : [];
  for (const s of db.all(`SELECT product_id, warehouse_id, qty FROM stock ${inList}`, ...args)) {
    const p = byId.get(s.product_id);
    if (p) p.stocks[s.warehouse_id] = s.qty;
  }
  for (const b of db.all(`SELECT product_id, barcode FROM barcodes ${inList}`, ...args)) {
    byId.get(b.product_id)?.barcodes.push(b.barcode);
  }
  for (const t of db.all(`SELECT product_id, min_qty, price FROM price_tiers ${inList} ORDER BY min_qty`, ...args)) {
    byId.get(t.product_id)?.tiers.push({ min: t.min_qty, fiyat: t.price });
  }
  return products;
}

export function loadProduct(db, id) {
  const [p] = loadProducts(db, 'id = ?', id);
  if (!p) throw new HttpError(404, 'Ürün bulunamadı.');
  return p;
}

/** Ürünü kullanıcının yetkisine göre istemciye uygun hale getirir (yetkisi olmayan fiyatlar gönderilmez). */
export function shapeProduct(p, user, flags) {
  const total = Object.values(p.stocks).reduce((a, b) => a + b, 0);
  const out = {
    id: p.id,
    kod: p.code,
    ad: p.name,
    birim: p.unit,
    kategori: p.category,
    raf: p.shelf,
    notlar: p.notes,
    kdv: p.vat_rate,
    kritik: p.min_stock,
    perakende: p.retail_price,
    barkodlar: p.barcodes,
    stok: p.stocks,
    toplamStok: round(total),
    kaynak: p.source,
    aktif: !!p.active,
    fiyatEta: pricesManagedByEta(p, flags),
    stokEta: stockManagedByEta(p, flags),
    rev: p.rev,
    guncelleme: p.updated_at,
  };
  if (can(user, 'toptan_fiyat_gor')) {
    out.toptan = p.wholesale_price;
    out.kademeler = p.tiers;
  }
  if (can(user, 'alis_fiyati_gor')) out.alis = p.purchase_price;
  return out;
}

/** Fiyatları değiştirir ve geçmişe kaydeder. Değişiklik olduysa true döner. */
export function setPrices(db, product, changes, { source, userId }) {
  const ts = now();
  const diffs = {};
  for (const field of Object.keys(PRICE_FIELDS)) {
    if (!(field in changes) || changes[field] === undefined) continue;
    const value = changes[field] === null ? null : round(changes[field]);
    if (value !== product[field]) diffs[field] = value;
  }
  const keys = Object.keys(diffs);
  if (!keys.length) return false;
  for (const field of keys) {
    db.run(
      'INSERT INTO price_history (product_id, field, old_value, new_value, source, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      product.id,
      field,
      product[field],
      diffs[field],
      source,
      userId,
      ts,
    );
  }
  db.run(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, ...keys.map((k) => diffs[k]), product.id);
  db.bumpProduct(product.id);
  Object.assign(product, diffs);
  return true;
}

/**
 * Stok hareketi uygular. `uid` aynı işlem iki kez gönderilirse (çevrimdışı kuyruk) tekrar uygulanmasını önler.
 * Dönüş: { id, tekrar: bool, yeniMiktar }
 */
export function applyMovement(db, m, { flags, allowNegative, skipEtaCheck = false }) {
  const spec = MOVEMENT_TYPES[m.type];
  if (!spec) throw new HttpError(400, 'Geçersiz hareket türü.');
  if (m.uid) {
    const dup = db.get('SELECT id FROM movements WHERE uid = ?', m.uid);
    if (dup) return { id: dup.id, tekrar: true };
  }
  const product = db.get('SELECT * FROM products WHERE id = ?', m.productId);
  if (!product) throw new HttpError(404, 'Ürün bulunamadı.');
  if (!product.active) throw new HttpError(409, `"${product.name}" pasif durumda; hareket yapılamaz.`);
  if (!skipEtaCheck && stockManagedByEta(product, flags)) {
    throw new HttpError(409, `"${product.name}" ürününün stoğu ETA'dan geliyor. Stok hareketini ETA'da yapın; birkaç dakika içinde buraya yansır.`);
  }
  const warehouse = db.get('SELECT * FROM warehouses WHERE id = ?', m.warehouseId);
  if (!warehouse || !warehouse.active) throw new HttpError(400, 'Depo bulunamadı.');
  const qty = Number(m.qty);
  if (!Number.isFinite(qty) || (spec.sign !== 0 && qty <= 0)) throw new HttpError(400, 'Miktar sıfırdan büyük olmalı.');
  const signed = round(spec.sign === 0 ? qty : spec.sign * qty);
  const current = db.get('SELECT qty FROM stock WHERE product_id = ? AND warehouse_id = ?', product.id, warehouse.id)?.qty ?? 0;
  const next = round(current + signed);
  if (!allowNegative && signed < 0 && next < 0) {
    throw new HttpError(409, `Yetersiz stok: "${product.name}" ${warehouse.name} deposunda ${current} ${product.unit} var.`);
  }
  const id = Number(
    db.run(
      `INSERT INTO movements (uid, product_id, warehouse_id, type, qty, unit_price, note, ref, user_id, created_at, client_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m.uid ?? null,
      product.id,
      warehouse.id,
      m.type,
      signed,
      m.unitPrice ?? null,
      m.note ?? '',
      m.ref ?? null,
      m.userId ?? null,
      now(),
      m.clientAt ?? null,
    ).lastInsertRowid,
  );
  db.run(
    'INSERT INTO stock (product_id, warehouse_id, qty) VALUES (?, ?, ?) ON CONFLICT(product_id, warehouse_id) DO UPDATE SET qty = excluded.qty',
    product.id,
    warehouse.id,
    next,
  );
  db.bumpProduct(product.id);
  return { id, tekrar: false, yeniMiktar: next };
}

export function shapeMovement(row) {
  return {
    id: row.id,
    urunId: row.product_id,
    urunKod: row.product_code,
    urunAd: row.product_name,
    birim: row.unit,
    depoId: row.warehouse_id,
    depoAd: row.warehouse_name,
    tur: row.type,
    turAdi: MOVEMENT_TYPES[row.type]?.label ?? row.type,
    miktar: row.qty,
    birimFiyat: row.unit_price,
    not: row.note,
    kullanici: row.user_name,
    tarih: row.created_at,
  };
}

export const MOVEMENT_SELECT = `
  SELECT m.*, p.code AS product_code, p.name AS product_name, p.unit, w.name AS warehouse_name, u.full_name AS user_name
  FROM movements m
  JOIN products p ON p.id = m.product_id
  JOIN warehouses w ON w.id = m.warehouse_id
  LEFT JOIN users u ON u.id = m.user_id`;

/** Hareket listesi filtreleri (ekran ve Excel aynı kuralları kullanır). */
export function movementFilter(q) {
  const where = [];
  const params = [];
  const add = (cond, value) => {
    where.push(cond);
    params.push(value);
  };
  if (q.urunId) add('m.product_id = ?', Number(q.urunId));
  if (q.depoId) add('m.warehouse_id = ?', Number(q.depoId));
  if (q.tur) add('m.type = ?', String(q.tur));
  if (q.kullaniciId) add('m.user_id = ?', Number(q.kullaniciId));
  if (q.baslangic) add('m.created_at >= ?', String(q.baslangic));
  if (q.bitis) add('m.created_at < ?', String(q.bitis));
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}
