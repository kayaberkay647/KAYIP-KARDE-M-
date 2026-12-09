// ETA'dan gelen verileri uygulama veritabanına aktarır.
import { refreshSearch } from '../services.js';
import { getEta } from '../settings.js';
import { clean, norm, now, round, trDay } from '../util.js';
import { QUERY_COLUMNS } from './templates.js';
import { runSelect, withEta } from './connector.js';

const lowerKeys = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [String(k).toLowerCase().trim(), v]));

function toNum(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function toBoolish(v) {
  if (v === null || v === undefined) return true;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  const s = norm(v);
  return !['0', 'false', 'h', 'hayir', 'pasif', 'e-'].includes(s);
}

export function checkColumns(kind, rows) {
  const spec = QUERY_COLUMNS[kind];
  if (!rows.length) return { eksik: [], bilinmeyen: [] };
  const cols = Object.keys(lowerKeys(rows[0]));
  return {
    eksik: spec.zorunlu.filter((c) => !cols.includes(c)),
    bulunan: cols.filter((c) => spec.zorunlu.includes(c) || spec.istege.includes(c)),
    bilinmeyen: cols.filter((c) => !spec.zorunlu.includes(c) && !spec.istege.includes(c)),
  };
}

/** ETA'ya bağlanıp üç sorguyu çalıştırır. */
export function etaSource(eta) {
  return () =>
    withEta(eta, async (pool) => {
      const baslangic = new Date(Date.now() - (Number(eta.satisGunu) || 365) * 86400_000);
      const params = { baslangic };
      const urunler = await runSelect(pool, eta.sorgular.urunler, params);
      const stoklar = eta.stoklarEtadan && eta.sorgular.stoklar?.trim() ? await runSelect(pool, eta.sorgular.stoklar, params) : null;
      const satislar = eta.sorgular.satislar?.trim() ? await runSelect(pool, eta.sorgular.satislar, params) : null;
      return { urunler, stoklar, satislar };
    });
}

let running = null;

/** Senkronu çalıştırır. Aynı anda yalnızca bir senkron çalışır. `source` testler için değiştirilebilir. */
export function syncFromEta(db, { source } = {}) {
  if (running) return running;
  running = (async () => {
    const eta = getEta(db);
    const logId = Number(db.run('INSERT INTO sync_log (started_at, status) VALUES (?, ?)', now(), 'calisiyor').lastInsertRowid);
    try {
      const data = await (source ?? etaSource(eta))();
      const result = applyEtaData(db, eta, data);
      const msg = `${result.urun} ürün okundu: ${result.yeni} yeni, ${result.guncellenen} güncellendi, ${result.pasif} pasife alındı, ${result.stokDegisen} ürünün stoğu değişti.`;
      db.run('UPDATE sync_log SET finished_at = ?, status = ?, message = ?, details = ? WHERE id = ?', now(), 'basarili', msg, JSON.stringify(result), logId);
      return { ...result, mesaj: msg };
    } catch (err) {
      db.run('UPDATE sync_log SET finished_at = ?, status = ?, message = ? WHERE id = ?', now(), 'hata', err.message, logId);
      throw err;
    } finally {
      running = null;
    }
  })();
  return running;
}

export function isSyncRunning() {
  return !!running;
}

export function applyEtaData(db, eta, { urunler, stoklar, satislar }) {
  const productRows = (urunler ?? []).map(lowerKeys);
  if (!productRows.length) {
    throw new Error('ETA ürün sorgusu hiç satır döndürmedi. Güvenlik için hiçbir değişiklik yapılmadı. Veritabanı adını ve sorguyu kontrol edin.');
  }
  const colCheck = checkColumns('urunler', productRows);
  if (colCheck.eksik.length) throw new Error(`Ürün sorgusunda zorunlu sütun eksik: ${colCheck.eksik.join(', ')}`);
  const cols = new Set(Object.keys(productRows[0]));
  const syncPrices = eta.fiyatlarEtadan;

  // Aynı koda sahip satırları birleştir (birden fazla barkod olabilir)
  const grouped = new Map();
  for (const r of productRows) {
    const code = clean(r.kod);
    if (!code) continue;
    let g = grouped.get(code);
    if (!g) {
      g = { row: r, barcodes: new Set() };
      grouped.set(code, g);
    }
    const bc = clean(r.barkod);
    if (bc) g.barcodes.add(bc);
  }

  const stats = { urun: grouped.size, yeni: 0, guncellenen: 0, pasif: 0, fiyatDegisen: 0, stokDegisen: 0, depoYeni: 0, satisSatiri: 0, bilinmeyenStokKodu: 0 };
  const ts = now();

  db.tx(() => {
    const existing = new Map(db.all('SELECT * FROM products').map((p) => [p.code, p]));
    const etaIds = new Set();

    for (const [code, { row, barcodes }] of grouped) {
      const name = clean(row.ad) || code;
      const next = {
        name,
        unit: cols.has('birim') ? clean(row.birim) || 'Adet' : undefined,
        category: cols.has('kategori') ? clean(row.kategori) : undefined,
        vat_rate: cols.has('kdv_orani') ? toNum(row.kdv_orani) ?? 20 : undefined,
        active: cols.has('aktif') ? (toBoolish(row.aktif) ? 1 : 0) : 1,
      };
      if (syncPrices) {
        if (cols.has('alis_fiyati')) next.purchase_price = round(toNum(row.alis_fiyati));
        if (cols.has('perakende_fiyati')) next.retail_price = round(toNum(row.perakende_fiyati));
        if (cols.has('toptan_fiyati')) next.wholesale_price = round(toNum(row.toptan_fiyati));
      }
      let product = existing.get(code);
      if (!product) {
        const rev = db.nextRev();
        const id = Number(
          db.run(
            `INSERT INTO products (code, name, unit, category, purchase_price, retail_price, wholesale_price, vat_rate, source, active, search, rev, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'eta', ?, '', ?, ?, ?)`,
            code,
            name,
            next.unit ?? 'Adet',
            next.category ?? '',
            next.purchase_price ?? null,
            next.retail_price ?? null,
            next.wholesale_price ?? null,
            next.vat_rate ?? 20,
            next.active,
            rev,
            ts,
            ts,
          ).lastInsertRowid,
        );
        product = { id, code, source: 'eta' };
        stats.yeni++;
      } else {
        const changes = {};
        for (const [k, v] of Object.entries(next)) {
          if (v !== undefined && product[k] !== v) changes[k] = v;
        }
        if (product.source !== 'eta') changes.source = 'eta';
        if (Object.keys(changes).length) {
          for (const field of ['purchase_price', 'retail_price', 'wholesale_price']) {
            if (field in changes) {
              db.run(
                'INSERT INTO price_history (product_id, field, old_value, new_value, source, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                product.id,
                field,
                product[field],
                changes[field],
                'eta',
                ts,
              );
              stats.fiyatDegisen++;
            }
          }
          const keys = Object.keys(changes);
          db.run(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, ...keys.map((k) => changes[k]), product.id);
          db.bumpProduct(product.id);
          stats.guncellenen++;
        }
      }
      etaIds.add(product.id);

      if (cols.has('barkod')) {
        const current = db.all('SELECT barcode FROM barcodes WHERE product_id = ?', product.id).map((b) => b.barcode);
        const same = current.length === barcodes.size && current.every((b) => barcodes.has(b));
        if (!same) {
          db.run('DELETE FROM barcodes WHERE product_id = ?', product.id);
          for (const bc of barcodes) {
            const owner = db.get('SELECT product_id FROM barcodes WHERE barcode = ?', bc);
            if (owner) {
              db.run('UPDATE barcodes SET product_id = ? WHERE barcode = ?', product.id, bc);
              db.bumpProduct(owner.product_id);
            } else {
              db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', bc, product.id);
            }
          }
          db.bumpProduct(product.id);
        }
      }
      refreshSearch(db, product.id);
    }

    // ETA'da artık olmayan ürünleri pasife al
    for (const p of existing.values()) {
      if (p.source === 'eta' && p.active && !etaIds.has(p.id)) {
        db.run('UPDATE products SET active = 0 WHERE id = ?', p.id);
        db.bumpProduct(p.id);
        stats.pasif++;
      }
    }

    // Stoklar
    if (eta.stoklarEtadan && stoklar) {
      const stockRows = stoklar.map(lowerKeys);
      const sc = checkColumns('stoklar', stockRows);
      if (sc.eksik.length) throw new Error(`Stok sorgusunda zorunlu sütun eksik: ${sc.eksik.join(', ')}`);
      const warehouses = new Map(db.all('SELECT * FROM warehouses').map((w) => [w.code, w]));
      const codeToId = new Map(db.all("SELECT id, code FROM products WHERE source = 'eta'").map((p) => [p.code, p.id]));
      const desired = new Map(); // productId -> Map(warehouseId -> qty)
      for (const r of stockRows) {
        const pid = codeToId.get(clean(r.kod));
        if (!pid) {
          stats.bilinmeyenStokKodu++;
          continue;
        }
        const wcode = clean(r.depo_kod) || 'MERKEZ';
        let w = warehouses.get(wcode);
        if (!w) {
          const id = Number(db.run("INSERT INTO warehouses (code, name, source) VALUES (?, ?, 'eta')", wcode, clean(r.depo_ad) || wcode).lastInsertRowid);
          w = { id, code: wcode };
          warehouses.set(wcode, w);
          stats.depoYeni++;
        }
        let m = desired.get(pid);
        if (!m) desired.set(pid, (m = new Map()));
        m.set(w.id, round((m.get(w.id) ?? 0) + (toNum(r.miktar) ?? 0)));
      }
      for (const pid of codeToId.values()) {
        const want = desired.get(pid) ?? new Map();
        const have = new Map(db.all('SELECT warehouse_id, qty FROM stock WHERE product_id = ?', pid).map((s) => [s.warehouse_id, s.qty]));
        let changed = false;
        for (const [wid, qty] of want) {
          if (have.get(wid) !== qty) {
            db.run(
              'INSERT INTO stock (product_id, warehouse_id, qty) VALUES (?, ?, ?) ON CONFLICT(product_id, warehouse_id) DO UPDATE SET qty = excluded.qty',
              pid,
              wid,
              qty,
            );
            changed = true;
          }
        }
        for (const [wid, qty] of have) {
          if (!want.has(wid) && qty !== 0) {
            db.run('UPDATE stock SET qty = 0 WHERE product_id = ? AND warehouse_id = ?', pid, wid);
            changed = true;
          }
        }
        if (changed) {
          db.bumpProduct(pid);
          stats.stokDegisen++;
        }
      }
    }

    // Satışlar (en çok satanlar raporu için)
    if (satislar) {
      const saleRows = satislar.map(lowerKeys);
      const sc = checkColumns('satislar', saleRows);
      if (sc.eksik.length) throw new Error(`Satış sorgusunda zorunlu sütun eksik: ${sc.eksik.join(', ')}`);
      db.run('DELETE FROM eta_sales');
      for (const r of saleRows) {
        const code = clean(r.kod);
        const date = r.tarih instanceof Date ? r.tarih : new Date(r.tarih);
        if (!code || Number.isNaN(date.getTime())) continue;
        db.run('INSERT INTO eta_sales (product_code, day, qty, amount) VALUES (?, ?, ?, ?)', code, trDay(date.toISOString()), toNum(r.miktar) ?? 0, toNum(r.tutar));
        stats.satisSatiri++;
      }
    }
  });

  return stats;
}
