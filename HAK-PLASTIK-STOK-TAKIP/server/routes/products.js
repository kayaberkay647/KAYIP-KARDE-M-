import { Router } from 'express';
import { can, requireAuth, requirePerm } from '../auth.js';
import { SAMPLE_PREFIX, removeSampleData, seedSampleData } from '../sample.js';
import {
  MOVEMENT_SELECT,
  PRICE_FIELDS,
  applyMovement,
  loadProduct,
  loadProducts,
  nextProductCode,
  refreshSearch,
  setPrices,
  shapeMovement,
  shapeProduct,
} from '../services.js';
import { etaFlags, getEta, getGeneral, pricesManagedByEta } from '../settings.js';
import { HttpError, now, optionalText, parseNumber, requireText, round, toBool } from '../util.js';

export function catalogSettings(db) {
  const g = getGeneral(db);
  const eta = getEta(db);
  return {
    firmaAdi: g.firmaAdi,
    kdvDahil: g.kdvDahil,
    negatifStok: g.negatifStok,
    dusukKarEsigi: g.dusukKarEsigi,
    varsayilanDepoId: g.varsayilanDepoId,
    etaEtkin: eta.etkin,
    fiyatlarEtadan: eta.etkin && eta.fiyatlarEtadan,
    stoklarEtadan: eta.etkin && eta.stoklarEtadan,
  };
}

export const shapeWarehouse = (w) => ({ id: w.id, kod: w.code, ad: w.name, kaynak: w.source, aktif: !!w.active });

export default function productRoutes({ db }) {
  const r = Router();

  // Tüm ürün kataloğu (çevrimdışı kullanım için cihazda saklanır). ?rev=N ile yalnızca değişenler gelir.
  r.get('/katalog', requireAuth, (req, res) => {
    const flags = etaFlags(db);
    const since = Number(req.query.rev) || 0;
    const rev = db.currentRev();
    // Ürün silindiyse (ör. örnek veriler) kısmi güncelleme yetmez; tüm katalog gönderilir.
    const full = since === 0 || since < db.getSetting('katalogSifirlama', 0) || since > rev;
    const rows = full ? loadProducts(db, 'active = 1') : loadProducts(db, 'rev > ?', since);
    res.json({
      rev,
      tam: full,
      urunler: rows.map((p) => shapeProduct(p, req.user, flags)),
      depolar: db.all('SELECT * FROM warehouses ORDER BY id').map(shapeWarehouse),
      ayarlar: catalogSettings(db),
      kategoriler: db.all("SELECT DISTINCT category FROM products WHERE active = 1 AND category != '' ORDER BY category COLLATE NOCASE").map((c) => c.category),
    });
  });

  r.get('/urunler/:id', requireAuth, (req, res) => {
    const flags = etaFlags(db);
    const p = loadProduct(db, Number(req.params.id));
    const movements = db.all(`${MOVEMENT_SELECT} WHERE m.product_id = ? ORDER BY m.id DESC LIMIT 100`, p.id).map(shapeMovement);
    const visibleFields = ['retail_price'];
    if (can(req.user, 'toptan_fiyat_gor')) visibleFields.push('wholesale_price');
    if (can(req.user, 'alis_fiyati_gor')) visibleFields.push('purchase_price');
    const history = db
      .all(
        `SELECT h.*, u.full_name AS user_name FROM price_history h LEFT JOIN users u ON u.id = h.user_id
         WHERE h.product_id = ? AND h.field IN (${visibleFields.map(() => '?').join(',')}) ORDER BY h.id DESC LIMIT 100`,
        p.id,
        ...visibleFields,
      )
      .map((h) => ({ alan: h.field, alanAdi: PRICE_FIELDS[h.field], eski: h.old_value, yeni: h.new_value, kaynak: h.source, kullanici: h.user_name, tarih: h.created_at }));
    res.json({ urun: shapeProduct(p, req.user, flags), hareketler: movements, fiyatGecmisi: history });
  });

  function readBarcodes(value, productId) {
    const list = (Array.isArray(value) ? value : String(value ?? '').split(/[\s,;]+/))
      .map((b) => String(b).trim())
      .filter(Boolean);
    const unique = [...new Set(list)];
    for (const bc of unique) {
      if (bc.length > 64) throw new HttpError(400, `Barkod çok uzun: ${bc}`);
      const owner = db.get('SELECT p.id, p.name FROM barcodes b JOIN products p ON p.id = b.product_id WHERE b.barcode = ?', bc);
      if (owner && owner.id !== productId) throw new HttpError(409, `${bc} barkodu başka bir üründe kayıtlı: ${owner.name}`);
    }
    return unique;
  }

  function readTiers(value) {
    if (!Array.isArray(value)) return [];
    const tiers = value
      .filter((t) => t && t.min !== '' && t.min !== null && t.min !== undefined)
      .map((t) => ({
        min: parseNumber(t.min, { field: 'Kademe miktarı', min: 0.0001, required: true }),
        fiyat: parseNumber(t.fiyat, { field: 'Kademe fiyatı', min: 0, required: true }),
      }));
    const mins = new Set(tiers.map((t) => t.min));
    if (mins.size !== tiers.length) throw new HttpError(400, 'Aynı miktar için iki kademe olamaz.');
    return tiers.sort((a, b) => a.min - b.min);
  }

  r.post('/urunler', requirePerm('urun_duzenle'), (req, res) => {
    const b = req.body;
    const flags = etaFlags(db);
    const general = getGeneral(db);
    const id = db.tx(() => {
      const code = optionalText(b.kod, { max: 50 }) || nextProductCode(db);
      if (db.get('SELECT id FROM products WHERE code = ?', code)) throw new HttpError(409, `${code} kodlu bir ürün zaten var.`);
      const name = requireText(b.ad, 'Ürün adı', { max: 200 });
      const ts = now();
      const productId = Number(
        db.run(
          `INSERT INTO products (code, name, unit, category, vat_rate, min_stock, shelf, notes, source, rev, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'yerel', ?, ?, ?)`,
          code,
          name,
          optionalText(b.birim, { max: 20 }) || 'Adet',
          optionalText(b.kategori, { max: 80 }),
          parseNumber(b.kdv, { field: 'KDV', min: 0, max: 100, fallback: 20 }),
          parseNumber(b.kritik, { field: 'Kritik stok', min: 0, fallback: 0 }),
          optionalText(b.raf, { max: 50 }),
          optionalText(b.notlar, { max: 1000 }),
          db.nextRev(),
          ts,
          ts,
        ).lastInsertRowid,
      );
      for (const bc of readBarcodes(b.barkodlar, productId)) db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', bc, productId);
      const prices = {};
      if (b.perakende !== undefined) prices.retail_price = parseNumber(b.perakende, { field: 'Perakende fiyatı', min: 0 });
      if (b.toptan !== undefined && can(req.user, 'toptan_fiyat_gor')) prices.wholesale_price = parseNumber(b.toptan, { field: 'Toptan fiyatı', min: 0 });
      if (b.alis !== undefined && can(req.user, 'alis_fiyati_gor')) prices.purchase_price = parseNumber(b.alis, { field: 'Alış fiyatı', min: 0 });
      // Yeni ürünün ilk fiyatları geçmişe "ilk kayıt" olarak yazılmaz; doğrudan kaydedilir.
      const keys = Object.keys(prices).filter((k) => prices[k] !== null);
      if (keys.length) db.run(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, ...keys.map((k) => round(prices[k])), productId);
      if (can(req.user, 'toptan_fiyat_gor')) {
        for (const t of readTiers(b.kademeler)) db.run('INSERT INTO price_tiers (product_id, min_qty, price) VALUES (?, ?, ?)', productId, t.min, t.fiyat);
      }
      const opening = parseNumber(b.acilisStok, { field: 'Açılış stoku', min: 0, fallback: 0 });
      if (opening > 0) {
        const warehouseId = Number(b.depoId) || general.varsayilanDepoId || db.get('SELECT id FROM warehouses WHERE active = 1 ORDER BY id').id;
        applyMovement(db, { productId, warehouseId, type: 'acilis', qty: opening, userId: req.user.id, note: 'Ürün kartı açılışı' }, { flags, allowNegative: true });
      }
      refreshSearch(db, productId);
      return productId;
    });
    res.json({ urun: shapeProduct(loadProduct(db, id), req.user, flags) });
  });

  r.put('/urunler/:id', requireAuth, (req, res) => {
    const b = req.body;
    const flags = etaFlags(db);
    const id = Number(req.params.id);
    db.tx(() => {
      const p = loadProduct(db, id);
      const isEta = p.source === 'eta';
      const infoFields = ['ad', 'birim', 'kategori', 'kdv', 'kritik', 'raf', 'notlar', 'barkodlar', 'aktif'];
      const touchesInfo = infoFields.some((f) => b[f] !== undefined);
      if (touchesInfo && !can(req.user, 'urun_duzenle')) throw new HttpError(403, 'Ürün düzenleme yetkiniz yok.');
      const priceKeys = ['perakende', 'toptan', 'alis', 'kademeler'];
      const touchesPrice = priceKeys.some((f) => b[f] !== undefined);
      if (touchesPrice && !can(req.user, 'fiyat_degistir')) throw new HttpError(403, 'Fiyat değiştirme yetkiniz yok.');

      const set = {};
      if (!isEta) {
        if (b.ad !== undefined) set.name = requireText(b.ad, 'Ürün adı', { max: 200 });
        if (b.birim !== undefined) set.unit = optionalText(b.birim, { max: 20 }) || 'Adet';
        if (b.kategori !== undefined) set.category = optionalText(b.kategori, { max: 80 });
        if (b.kdv !== undefined) set.vat_rate = parseNumber(b.kdv, { field: 'KDV', min: 0, max: 100, fallback: 20 });
        if (b.aktif !== undefined) set.active = toBool(b.aktif) ? 1 : 0;
        if (b.barkodlar !== undefined) {
          const list = readBarcodes(b.barkodlar, id);
          db.run('DELETE FROM barcodes WHERE product_id = ?', id);
          for (const bc of list) db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', bc, id);
        }
      } else if (['ad', 'birim', 'kategori', 'kdv', 'barkodlar', 'aktif'].some((f) => b[f] !== undefined && !sameValue(f, b[f], p))) {
        throw new HttpError(409, 'Bu ürün ETA\'dan geliyor; adı, birimi, kategorisi, KDV\'si ve barkodları ETA\'da değiştirilmeli.');
      }
      if (b.kritik !== undefined) set.min_stock = parseNumber(b.kritik, { field: 'Kritik stok', min: 0, fallback: 0 });
      if (b.raf !== undefined) set.shelf = optionalText(b.raf, { max: 50 });
      if (b.notlar !== undefined) set.notes = optionalText(b.notlar, { max: 1000 });
      const keys = Object.keys(set);
      if (keys.length) db.run(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, ...keys.map((k) => set[k]), id);

      if (touchesPrice) {
        const changes = {};
        if (b.perakende !== undefined) changes.retail_price = parseNumber(b.perakende, { field: 'Perakende fiyatı', min: 0 });
        if (b.toptan !== undefined && can(req.user, 'toptan_fiyat_gor')) changes.wholesale_price = parseNumber(b.toptan, { field: 'Toptan fiyatı', min: 0 });
        if (b.alis !== undefined && can(req.user, 'alis_fiyati_gor')) changes.purchase_price = parseNumber(b.alis, { field: 'Alış fiyatı', min: 0 });
        const changing = Object.entries(changes).some(([k, v]) => round(v) !== p[k]);
        if (changing && pricesManagedByEta(p, flags)) {
          throw new HttpError(409, 'Bu ürünün fiyatları ETA\'dan geliyor. Fiyatı ETA\'da değiştirin; birkaç dakika içinde buraya yansır.');
        }
        setPrices(db, p, changes, { source: 'uygulama', userId: req.user.id });
        if (b.kademeler !== undefined && can(req.user, 'toptan_fiyat_gor')) {
          const tiers = readTiers(b.kademeler);
          db.run('DELETE FROM price_tiers WHERE product_id = ?', id);
          for (const t of tiers) db.run('INSERT INTO price_tiers (product_id, min_qty, price) VALUES (?, ?, ?)', id, t.min, t.fiyat);
        }
      }
      refreshSearch(db, id);
      db.bumpProduct(id);
    });
    res.json({ urun: shapeProduct(loadProduct(db, id), req.user, flags) });
  });

  function sameValue(field, value, p) {
    switch (field) {
      case 'ad':
        return String(value).trim() === p.name;
      case 'birim':
        return String(value).trim() === p.unit;
      case 'kategori':
        return String(value).trim() === p.category;
      case 'kdv':
        return Number(value) === p.vat_rate;
      case 'aktif':
        return toBool(value) === !!p.active;
      case 'barkodlar': {
        const list = (Array.isArray(value) ? value : String(value).split(/[\s,;]+/)).map((x) => String(x).trim()).filter(Boolean);
        return list.length === p.barcodes.length && list.every((x) => p.barcodes.includes(x));
      }
      default:
        return false;
    }
  }

  // ---- Depolar ----
  r.get('/depolar', requireAuth, (_req, res) => res.json({ depolar: db.all('SELECT * FROM warehouses ORDER BY id').map(shapeWarehouse) }));

  r.post('/depolar', requirePerm('yonetim'), (req, res) => {
    const code = requireText(req.body.kod, 'Depo kodu', { max: 30 }).toUpperCase();
    const name = requireText(req.body.ad, 'Depo adı', { max: 80 });
    if (db.get('SELECT id FROM warehouses WHERE code = ?', code)) throw new HttpError(409, 'Bu kodla bir depo zaten var.');
    const id = Number(db.run("INSERT INTO warehouses (code, name, source) VALUES (?, ?, 'yerel')", code, name).lastInsertRowid);
    db.nextRev();
    res.json({ depo: shapeWarehouse(db.get('SELECT * FROM warehouses WHERE id = ?', id)) });
  });

  r.put('/depolar/:id', requirePerm('yonetim'), (req, res) => {
    const w = db.get('SELECT * FROM warehouses WHERE id = ?', Number(req.params.id));
    if (!w) throw new HttpError(404, 'Depo bulunamadı.');
    const name = req.body.ad !== undefined ? requireText(req.body.ad, 'Depo adı', { max: 80 }) : w.name;
    const active = req.body.aktif !== undefined ? toBool(req.body.aktif) : !!w.active;
    if (!active && db.get('SELECT COUNT(*) AS n FROM warehouses WHERE active = 1 AND id != ?', w.id).n === 0) {
      throw new HttpError(409, 'En az bir aktif depo kalmalı.');
    }
    db.run('UPDATE warehouses SET name = ?, active = ? WHERE id = ?', name, active, w.id);
    db.nextRev();
    res.json({ depo: shapeWarehouse(db.get('SELECT * FROM warehouses WHERE id = ?', w.id)) });
  });

  // ---- Deneme için örnek ürünler ----
  r.post('/ornek-veri', requirePerm('yonetim'), (req, res) => {
    res.json(seedSampleData(db, req.user.id));
  });
  r.delete('/ornek-veri', requirePerm('yonetim'), (_req, res) => {
    res.json(removeSampleData(db));
  });
  r.get('/ornek-veri', requirePerm('yonetim'), (_req, res) => {
    res.json({ adet: db.get('SELECT COUNT(*) AS n FROM products WHERE code LIKE ?', `${SAMPLE_PREFIX}%`).n });
  });

  return r;
}
