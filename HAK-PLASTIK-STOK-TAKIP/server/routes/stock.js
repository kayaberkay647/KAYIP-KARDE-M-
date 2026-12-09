import { Router } from 'express';
import { can, requirePerm } from '../auth.js';
import { MOVEMENT_SELECT, MOVEMENT_TYPES, applyMovement, movementFilter, shapeMovement } from '../services.js';
import { etaFlags, getGeneral, stockManagedByEta } from '../settings.js';
import { HttpError, now, optionalText, parseNumber, requireText, round } from '../util.js';

const USER_TYPES = ['giris', 'satis', 'cikis', 'iade', 'fire', 'transfer'];

export default function stockRoutes({ db }) {
  const r = Router();

  /** Tek bir hareketi uygular (transfer ise iki hareket). */
  function handleMovement(body, user) {
    const flags = etaFlags(db);
    const general = getGeneral(db);
    const type = String(body.tur ?? '');
    if (!USER_TYPES.includes(type)) throw new HttpError(400, 'Geçersiz hareket türü.');
    const uid = body.uid ? String(body.uid).slice(0, 80) : null;
    const productId = Number(body.urunId);
    const warehouseId = Number(body.depoId);
    const qty = parseNumber(body.miktar, { field: 'Miktar', min: 0.0001, required: true });
    const unitPrice = parseNumber(body.birimFiyat, { field: 'Birim fiyat', min: 0 });
    const note = optionalText(body.not, { max: 300 });
    const clientAt = body.istemciZamani ? String(body.istemciZamani).slice(0, 40) : null;
    const common = { productId, qty, unitPrice, note, userId: user.id, clientAt };
    const opts = { flags, allowNegative: general.negatifStok };

    return db.tx(() => {
      if (type === 'transfer') {
        const target = Number(body.hedefDepoId);
        if (!target || target === warehouseId) throw new HttpError(400, 'Transfer için farklı bir hedef depo seçin.');
        const out = applyMovement(db, { ...common, uid: uid && `${uid}:c`, warehouseId, type: 'transfer_cikis', ref: uid }, { ...opts, allowNegative: general.negatifStok });
        if (out.tekrar) return out;
        const into = applyMovement(db, { ...common, uid: uid && `${uid}:g`, warehouseId: target, type: 'transfer_giris', ref: uid }, opts);
        return { ...into, kaynakMiktar: out.yeniMiktar };
      }
      return applyMovement(db, { ...common, uid, warehouseId, type }, opts);
    });
  }

  r.post('/hareketler', requirePerm('stok_hareket'), (req, res) => {
    res.json(handleMovement(req.body, req.user));
  });

  // Çevrimdışıyken biriken işlemler toplu gönderilir; her biri ayrı değerlendirilir.
  r.post('/hareketler/toplu', requirePerm('stok_hareket'), (req, res) => {
    const items = Array.isArray(req.body.islemler) ? req.body.islemler.slice(0, 500) : [];
    const sonuclar = items.map((item) => {
      try {
        return { uid: item.uid, tamam: true, ...handleMovement(item, req.user) };
      } catch (err) {
        return { uid: item.uid, tamam: false, hata: err.message, kalici: (err.status ?? 500) < 500 };
      }
    });
    res.json({ sonuclar });
  });

  r.get('/hareketler', (req, res, next) => (can(req.user, 'stok_hareket') || can(req.user, 'rapor') ? next() : next(new HttpError(403, 'Bu işlem için yetkiniz yok.'))), (req, res) => {
    const filter = movementFilter(req.query);
    const limit = Math.min(Number(req.query.limit) || 200, 2000);
    const sql = `${MOVEMENT_SELECT} ${filter.sql} ORDER BY m.id DESC LIMIT ${limit}`;
    const canCost = can(req.user, 'alis_fiyati_gor');
    const hareketler = db.all(sql, ...filter.params).map((row) => {
      const m = shapeMovement(row);
      if (!canCost && ['giris', 'acilis', 'transfer_giris', 'transfer_cikis', 'sayim'].includes(m.tur)) m.birimFiyat = null;
      return m;
    });
    res.json({ hareketler, turler: Object.fromEntries(Object.entries(MOVEMENT_TYPES).map(([k, v]) => [k, v.label])) });
  });

  // ---------------- Sayım ----------------
  const counter = requirePerm('sayim');

  function countedMap(countId) {
    const map = new Map();
    for (const e of db.all('SELECT product_id, qty, mode FROM count_entries WHERE count_id = ? ORDER BY id', countId)) {
      map.set(e.product_id, round(e.mode === 'ayarla' ? e.qty : (map.get(e.product_id) ?? 0) + e.qty));
    }
    return map;
  }

  function getCount(id) {
    const c = db.get(
      `SELECT c.*, w.name AS warehouse_name, u.full_name AS user_name FROM counts c
       JOIN warehouses w ON w.id = c.warehouse_id LEFT JOIN users u ON u.id = c.created_by WHERE c.id = ?`,
      id,
    );
    if (!c) throw new HttpError(404, 'Sayım bulunamadı.');
    return c;
  }

  const shapeCount = (c) => ({
    id: c.id,
    ad: c.name,
    depoId: c.warehouse_id,
    depoAd: c.warehouse_name,
    durum: c.status,
    olusturan: c.user_name,
    olusturma: c.created_at,
    kapanis: c.closed_at,
    uygulandi: !!c.applied,
    kalemSayisi: c.item_count ?? undefined,
  });

  r.get('/sayimlar', counter, (_req, res) => {
    const rows = db.all(
      `SELECT c.*, w.name AS warehouse_name, u.full_name AS user_name,
        (SELECT COUNT(DISTINCT product_id) FROM count_entries e WHERE e.count_id = c.id) AS item_count
       FROM counts c JOIN warehouses w ON w.id = c.warehouse_id LEFT JOIN users u ON u.id = c.created_by
       WHERE c.status != 'iptal' ORDER BY c.id DESC LIMIT 200`,
    );
    res.json({ sayimlar: rows.map(shapeCount) });
  });

  r.post('/sayimlar', counter, (req, res) => {
    const name = requireText(req.body.ad, 'Sayım adı', { max: 100 });
    const w = db.get('SELECT id FROM warehouses WHERE id = ? AND active = 1', Number(req.body.depoId));
    if (!w) throw new HttpError(400, 'Depo seçin.');
    const id = Number(db.run('INSERT INTO counts (name, warehouse_id, created_by, created_at) VALUES (?, ?, ?, ?)', name, w.id, req.user.id, now()).lastInsertRowid);
    res.json({ sayim: shapeCount(getCount(id)) });
  });

  r.get('/sayimlar/:id', counter, (req, res) => {
    const c = getCount(Number(req.params.id));
    const flags = etaFlags(db);
    let items;
    if (c.status === 'tamamlandi') {
      items = db
        .all(
          `SELECT r.product_id, r.expected, r.counted, p.code, p.name, p.unit, p.source, p.retail_price, p.purchase_price
           FROM count_results r JOIN products p ON p.id = r.product_id WHERE r.count_id = ? ORDER BY p.name COLLATE NOCASE`,
          c.id,
        )
        .map((x) => ({ ...x, system: x.expected }));
    } else {
      const counted = countedMap(c.id);
      const ids = [...counted.keys()];
      items = ids.length
        ? db.all(
            `SELECT p.id AS product_id, p.code, p.name, p.unit, p.source, p.retail_price, p.purchase_price, COALESCE(s.qty, 0) AS system
             FROM products p LEFT JOIN stock s ON s.product_id = p.id AND s.warehouse_id = ?
             WHERE p.id IN (${ids.map(() => '?').join(',')}) ORDER BY p.name COLLATE NOCASE`,
            c.warehouse_id,
            ...ids,
          )
        : [];
      for (const it of items) it.counted = counted.get(it.product_id);
    }
    const canCost = can(req.user, 'alis_fiyati_gor');
    res.json({
      sayim: shapeCount(c),
      kalemler: items.map((x) => ({
        urunId: x.product_id,
        kod: x.code,
        ad: x.name,
        birim: x.unit,
        sistem: x.system,
        sayilan: x.counted,
        fark: round(x.counted - x.system),
        farkTutari: canCost && x.purchase_price != null ? round((x.counted - x.system) * x.purchase_price, 2) : null,
        stokEta: stockManagedByEta({ source: x.source }, flags),
      })),
    });
  });

  function addCountEntry(countId, body, user) {
    const c = getCount(countId);
    if (c.status !== 'acik') throw new HttpError(409, 'Bu sayım kapanmış.');
    const uid = body.uid ? String(body.uid).slice(0, 80) : null;
    if (uid && db.get('SELECT id FROM count_entries WHERE uid = ?', uid)) return { tekrar: true };
    const product = db.get('SELECT id FROM products WHERE id = ?', Number(body.urunId));
    if (!product) throw new HttpError(404, 'Ürün bulunamadı.');
    const mode = body.mod === 'ayarla' ? 'ayarla' : 'ekle';
    const qty = parseNumber(body.miktar, { field: 'Miktar', required: true, min: mode === 'ayarla' ? 0 : undefined });
    db.run('INSERT INTO count_entries (uid, count_id, product_id, qty, mode, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', uid, c.id, product.id, qty, mode, user.id, now());
    return { tekrar: false, sayilan: countedMap(c.id).get(product.id) };
  }

  r.post('/sayimlar/:id/giris', counter, (req, res) => {
    res.json(addCountEntry(Number(req.params.id), req.body, req.user));
  });

  r.post('/sayim-girisleri/toplu', counter, (req, res) => {
    const items = Array.isArray(req.body.islemler) ? req.body.islemler.slice(0, 1000) : [];
    const sonuclar = items.map((item) => {
      try {
        return { uid: item.uid, tamam: true, ...addCountEntry(Number(item.sayimId), item, req.user) };
      } catch (err) {
        return { uid: item.uid, tamam: false, hata: err.message, kalici: (err.status ?? 500) < 500 };
      }
    });
    res.json({ sonuclar });
  });

  r.post('/sayimlar/:id/kapat', counter, (req, res) => {
    const apply = !!req.body.uygula;
    if (apply && !can(req.user, 'stok_hareket')) throw new HttpError(403, 'Farkları stoğa işlemek için stok hareketi yetkisi gerekir.');
    const zeroUncounted = !!req.body.sayilmayanlariSifirla;
    const flags = etaFlags(db);
    const result = db.tx(() => {
      const c = getCount(Number(req.params.id));
      if (c.status !== 'acik') throw new HttpError(409, 'Bu sayım zaten kapanmış.');
      const counted = countedMap(c.id);
      if (zeroUncounted) {
        for (const s of db.all('SELECT product_id FROM stock s JOIN products p ON p.id = s.product_id WHERE s.warehouse_id = ? AND s.qty != 0 AND p.active = 1', c.warehouse_id)) {
          if (!counted.has(s.product_id)) counted.set(s.product_id, 0);
        }
      }
      const summary = { kalem: 0, farkli: 0, islenen: 0, etaFarki: 0 };
      for (const [productId, qty] of counted) {
        const product = db.get('SELECT * FROM products WHERE id = ?', productId);
        const expected = db.get('SELECT qty FROM stock WHERE product_id = ? AND warehouse_id = ?', productId, c.warehouse_id)?.qty ?? 0;
        db.run('INSERT INTO count_results (count_id, product_id, expected, counted) VALUES (?, ?, ?, ?)', c.id, productId, expected, qty);
        summary.kalem++;
        const diff = round(qty - expected);
        if (diff === 0) continue;
        summary.farkli++;
        if (stockManagedByEta(product, flags)) {
          summary.etaFarki++;
          continue;
        }
        if (apply && product.active) {
          applyMovement(
            db,
            { productId, warehouseId: c.warehouse_id, type: 'sayim', qty: diff, userId: req.user.id, note: `Sayım: ${c.name}`, ref: `sayim:${c.id}` },
            { flags, allowNegative: true },
          );
          summary.islenen++;
        }
      }
      db.run("UPDATE counts SET status = 'tamamlandi', closed_at = ?, closed_by = ?, applied = ? WHERE id = ?", now(), req.user.id, apply, c.id);
      return summary;
    });
    res.json(result);
  });

  r.delete('/sayimlar/:id', counter, (req, res) => {
    const c = getCount(Number(req.params.id));
    if (c.status !== 'acik') throw new HttpError(409, 'Kapanmış sayım iptal edilemez.');
    db.run("UPDATE counts SET status = 'iptal', closed_at = ?, closed_by = ? WHERE id = ?", now(), req.user.id, c.id);
    res.json({ tamam: true });
  });

  return r;
}
