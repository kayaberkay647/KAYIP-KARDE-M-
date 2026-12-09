import { Router } from 'express';
import { can, requireAuth, requirePerm } from '../auth.js';
import { bestSellers, criticalStock, dailySales, priceIssues, stockValue } from '../reports.js';
import { MOVEMENT_SELECT, shapeMovement } from '../services.js';
import { getEta } from '../settings.js';
import { round, trDay } from '../util.js';

export function lastSync(db) {
  const row = db.get('SELECT * FROM sync_log ORDER BY id DESC LIMIT 1');
  const ok = db.get("SELECT finished_at FROM sync_log WHERE status = 'basarili' ORDER BY id DESC LIMIT 1");
  return row
    ? { durum: row.status, mesaj: row.message, baslangic: row.started_at, bitis: row.finished_at, sonBasarili: ok?.finished_at ?? null }
    : null;
}

export default function reportRoutes({ db }) {
  const r = Router();

  r.get('/raporlar/ozet', requireAuth, (req, res) => {
    const u = req.user;
    const counts = db.get('SELECT COUNT(*) AS n FROM products WHERE active = 1');
    const value = stockValue(db, { withCost: can(u, 'alis_fiyati_gor') });
    const critical = criticalStock(db);
    const todayStart = new Date(`${trDay(new Date().toISOString())}T00:00:00+03:00`).toISOString();
    const today = db.get(
      `SELECT COUNT(*) AS n, COALESCE(-SUM(m.qty * COALESCE(m.unit_price, p.retail_price, 0)), 0) AS amount
       FROM movements m JOIN products p ON p.id = m.product_id WHERE m.type = 'satis' AND m.created_at >= ?`,
      todayStart,
    );
    const out = {
      urunSayisi: counts.n,
      stokDegeri: value.toplam,
      kritikSayisi: critical.length,
      kritikIlk: critical.slice(0, 6),
      bugunSatis: { islem: today.n, tutar: round(today.amount, 2) },
      eta: getEta(db).etkin ? lastSync(db) : null,
    };
    if (can(u, 'alis_fiyati_gor')) {
      const issues = priceIssues(db).sorunlar;
      out.fiyatUyariSayisi = issues.filter((i) => i.onem >= 2).length;
      out.zararSayisi = issues.filter((i) => i.tur === 'zarar').length;
    }
    if (can(u, 'rapor')) out.gunlukSatis = dailySales(db, 14);
    if (can(u, 'stok_hareket') || can(u, 'rapor')) {
      out.sonHareketler = db.all(`${MOVEMENT_SELECT} ORDER BY m.id DESC LIMIT 8`).map(shapeMovement).map((m) => ({ ...m, birimFiyat: undefined }));
    }
    res.json(out);
  });

  r.get('/raporlar/stok-degeri', requirePerm('rapor'), (req, res) => {
    res.json(stockValue(db, { withCost: can(req.user, 'alis_fiyati_gor') }));
  });

  r.get('/raporlar/kritik-stok', requireAuth, (_req, res) => {
    res.json({ urunler: criticalStock(db) });
  });

  r.get('/raporlar/en-cok-satanlar', requirePerm('rapor'), (req, res) => {
    const days = Math.min(Math.max(Number(req.query.gun) || 30, 1), 3650);
    res.json({ gun: days, urunler: bestSellers(db, { days }) });
  });

  r.get('/raporlar/gunluk-satis', requirePerm('rapor'), (req, res) => {
    const days = Math.min(Math.max(Number(req.query.gun) || 14, 1), 365);
    res.json({ gunler: dailySales(db, days) });
  });

  return r;
}
