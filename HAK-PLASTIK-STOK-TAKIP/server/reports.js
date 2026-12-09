// Rapor hesaplamaları (ekran ve Excel aynı fonksiyonları kullanır).
import { loadProducts } from './services.js';
import { etaFlags, getGeneral, pricesManagedByEta } from './settings.js';
import { round, trDay } from './util.js';

/** Türkçe yüzde: 12.5 -> "%12,5" */
const pctTr = (n) => `%${String(round(n, 1)).replace('.', ',')}`;
const markup = (sale, cost) => (cost > 0 && sale != null ? ((sale - cost) / cost) * 100 : null);

/** Fiyat sorunları: zararına satış, düşük kâr, fiyatsız ürün, alış artıp satışı güncellenmeyen ürünler. */
export function priceIssues(db) {
  const threshold = Number(getGeneral(db).dusukKarEsigi) || 0;
  const flags = etaFlags(db);
  const lastChange = new Map();
  for (const h of db.all(
    `SELECT product_id, field, old_value, new_value, created_at FROM price_history
     WHERE id IN (SELECT MAX(id) FROM price_history GROUP BY product_id, field)`,
  )) {
    lastChange.set(`${h.product_id}:${h.field}`, h);
  }
  const sorunlar = [];
  const add = (p, tur, aciklama, onem) =>
    sorunlar.push({
      urunId: p.id,
      kod: p.code,
      ad: p.name,
      kategori: p.category,
      alis: p.purchase_price,
      perakende: p.retail_price,
      toptan: p.wholesale_price,
      fiyatEta: pricesManagedByEta(p, flags),
      tur,
      aciklama,
      onem,
    });
  for (const p of loadProducts(db, 'active = 1')) {
    const cost = p.purchase_price;
    if (p.retail_price == null || p.retail_price <= 0) add(p, 'fiyatsiz', 'Perakende fiyatı girilmemiş', 2);
    if (cost == null || cost <= 0) add(p, 'alissiz', 'Alış fiyatı girilmemiş (kâr hesaplanamıyor)', 1);
    if (cost > 0) {
      if (p.retail_price > 0 && p.retail_price < cost) {
        add(p, 'zarar', `Perakende fiyatı alışın altında (${pctTr(markup(p.retail_price, cost))})`, 3);
      } else if (p.retail_price > 0 && markup(p.retail_price, cost) < threshold) {
        add(p, 'dusuk_kar', `Perakende kârı düşük: ${pctTr(markup(p.retail_price, cost))} (eşik ${pctTr(threshold)})`, 2);
      }
      if (p.wholesale_price > 0 && p.wholesale_price < cost) {
        add(p, 'zarar', `Toptan fiyatı alışın altında (${pctTr(markup(p.wholesale_price, cost))})`, 3);
      }
      for (const t of p.tiers) {
        if (t.fiyat < cost) add(p, 'zarar', `${t.min}+ ${p.unit} kademe fiyatı alışın altında`, 3);
      }
    }
    if (p.wholesale_price > 0 && p.retail_price > 0 && p.wholesale_price > p.retail_price) {
      add(p, 'toptan_yuksek', 'Toptan fiyatı perakendeden yüksek', 2);
    }
    const buy = lastChange.get(`${p.id}:purchase_price`);
    const sale = lastChange.get(`${p.id}:retail_price`);
    if (buy && buy.old_value > 0 && buy.new_value > buy.old_value && (!sale || sale.created_at < buy.created_at)) {
      const pct = pctTr(((buy.new_value - buy.old_value) / buy.old_value) * 100);
      add(p, 'alis_artti', `Alış fiyatı ${pct} arttı, satış fiyatı o tarihten beri değişmedi`, 2);
    }
  }
  sorunlar.sort((a, b) => b.onem - a.onem || a.ad.localeCompare(b.ad, 'tr'));
  return { sorunlar, esik: threshold };
}

/** Stok değeri: kategori ve depo bazında. withCost=false ise alış değeri hesaplanmaz. */
export function stockValue(db, { withCost }) {
  const rows = db.all(
    `SELECT p.category, w.id AS wid, w.name AS wname, s.qty, p.purchase_price, p.retail_price
     FROM stock s JOIN products p ON p.id = s.product_id JOIN warehouses w ON w.id = s.warehouse_id
     WHERE p.active = 1 AND s.qty != 0`,
  );
  const byCat = new Map();
  const byWh = new Map();
  const total = { miktar: 0, alisDegeri: 0, satisDegeri: 0 };
  const addTo = (map, key, label, r) => {
    let e = map.get(key);
    if (!e) map.set(key, (e = { ad: label, miktar: 0, alisDegeri: 0, satisDegeri: 0, urunler: new Set() }));
    e.miktar += r.qty;
    e.alisDegeri += r.qty * (r.purchase_price ?? 0);
    e.satisDegeri += r.qty * (r.retail_price ?? 0);
  };
  for (const r of rows) {
    addTo(byCat, r.category || '(Kategorisiz)', r.category || '(Kategorisiz)', r);
    addTo(byWh, r.wid, r.wname, r);
    total.miktar += r.qty;
    total.alisDegeri += r.qty * (r.purchase_price ?? 0);
    total.satisDegeri += r.qty * (r.retail_price ?? 0);
  }
  const finish = (e) => ({
    ad: e.ad,
    miktar: round(e.miktar, 2),
    satisDegeri: round(e.satisDegeri, 2),
    ...(withCost ? { alisDegeri: round(e.alisDegeri, 2) } : {}),
  });
  const order = (a, b) => b.satisDegeri - a.satisDegeri;
  return {
    kategoriler: [...byCat.values()].map(finish).sort(order),
    depolar: [...byWh.values()].map(finish).sort(order),
    toplam: {
      miktar: round(total.miktar, 2),
      satisDegeri: round(total.satisDegeri, 2),
      ...(withCost ? { alisDegeri: round(total.alisDegeri, 2) } : {}),
    },
  };
}

export function criticalStock(db) {
  return db
    .all(
      `SELECT p.id, p.code, p.name, p.category, p.unit, p.min_stock, p.shelf, COALESCE(SUM(s.qty), 0) AS total
       FROM products p LEFT JOIN stock s ON s.product_id = p.id
       WHERE p.active = 1 AND p.min_stock > 0
       GROUP BY p.id HAVING total <= p.min_stock
       ORDER BY (total * 1.0 / p.min_stock), p.name COLLATE NOCASE`,
    )
    .map((p) => ({
      urunId: p.id,
      kod: p.code,
      ad: p.name,
      kategori: p.category,
      birim: p.unit,
      raf: p.shelf,
      stok: round(p.total, 2),
      kritik: p.min_stock,
      eksik: round(p.min_stock - p.total, 2),
    }));
}

/** En çok satanlar: uygulamadaki "Satış" hareketleri + ETA'dan gelen satışlar. */
export function bestSellers(db, { days = 30, withAmount = true } = {}) {
  const sinceIso = new Date(Date.now() - days * 86400_000).toISOString();
  const sinceDay = trDay(sinceIso);
  const map = new Map();
  const add = (id, code, name, category, unit, qty, amount) => {
    let e = map.get(id);
    if (!e) map.set(id, (e = { urunId: id, kod: code, ad: name, kategori: category, birim: unit, miktar: 0, tutar: 0 }));
    e.miktar += qty;
    e.tutar += amount ?? 0;
  };
  for (const r of db.all(
    `SELECT p.id, p.code, p.name, p.category, p.unit, -SUM(m.qty) AS qty, -SUM(m.qty * COALESCE(m.unit_price, p.retail_price, 0)) AS amount
     FROM movements m JOIN products p ON p.id = m.product_id
     WHERE m.type = 'satis' AND m.created_at >= ? GROUP BY p.id`,
    sinceIso,
  )) {
    add(r.id, r.code, r.name, r.category, r.unit, r.qty, r.amount);
  }
  for (const r of db.all(
    `SELECT p.id, p.code, p.name, p.category, p.unit, SUM(e.qty) AS qty, SUM(COALESCE(e.amount, e.qty * COALESCE(p.retail_price, 0))) AS amount
     FROM eta_sales e JOIN products p ON p.code = e.product_code
     WHERE e.day >= ? GROUP BY p.id`,
    sinceDay,
  )) {
    add(r.id, r.code, r.name, r.category, r.unit, r.qty, r.amount);
  }
  return [...map.values()]
    .map((e) => ({ ...e, miktar: round(e.miktar, 2), tutar: withAmount ? round(e.tutar, 2) : undefined }))
    .filter((e) => e.miktar > 0)
    .sort((a, b) => b.miktar - a.miktar)
    .slice(0, 100);
}

/** Son N günün günlük satış toplamı (ana sayfa grafiği için). */
export function dailySales(db, days = 14) {
  const sinceIso = new Date(Date.now() - (days - 1) * 86400_000).toISOString();
  const byDay = new Map();
  for (let i = days - 1; i >= 0; i--) byDay.set(trDay(new Date(Date.now() - i * 86400_000).toISOString()), { gun: '', miktar: 0, tutar: 0 });
  for (const r of db.all(
    `SELECT m.created_at, -m.qty AS qty, -m.qty * COALESCE(m.unit_price, p.retail_price, 0) AS amount
     FROM movements m JOIN products p ON p.id = m.product_id WHERE m.type = 'satis' AND m.created_at >= ?`,
    sinceIso,
  )) {
    const e = byDay.get(trDay(r.created_at));
    if (e) {
      e.miktar += r.qty;
      e.tutar += r.amount;
    }
  }
  for (const r of db.all(
    `SELECT e.day, SUM(e.qty) AS qty, SUM(COALESCE(e.amount, 0)) AS amount FROM eta_sales e WHERE e.day >= ? GROUP BY e.day`,
    trDay(sinceIso),
  )) {
    const e = byDay.get(r.day);
    if (e) {
      e.miktar += r.qty;
      e.tutar += r.amount;
    }
  }
  return [...byDay.entries()].map(([gun, e]) => ({ gun, miktar: round(e.miktar, 2), tutar: round(e.tutar, 2) }));
}
