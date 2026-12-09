import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import QRCode from 'qrcode';
import { requireAuth, requirePerm } from '../auth.js';
import { explore, runSelect, withEta } from '../eta/connector.js';
import { checkColumns, isSyncRunning, syncFromEta } from '../eta/sync.js';
import { QUERY_COLUMNS } from '../eta/templates.js';
import { DEFAULT_ETA, DEFAULT_GENERAL, getEta, getGeneral, publicEta } from '../settings.js';
import { HttpError, optionalText, parseNumber, toBool } from '../util.js';
import { catalogSettings } from './products.js';
import { lastSync } from './reports.js';

const sanitizeRows = (rows) =>
  rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k, Buffer.isBuffer(v) ? '<ikili veri>' : typeof v === 'string' ? v.trimEnd() : v]),
    ),
  );

export default function adminRoutes({ db, backups, connectionInfo }) {
  const r = Router();
  const admin = requirePerm('yonetim');

  // ---- Genel ayarlar ----
  r.get('/ayarlar', requireAuth, (_req, res) => res.json({ genel: getGeneral(db), katalog: catalogSettings(db) }));

  r.put('/ayarlar', admin, (req, res) => {
    const b = req.body ?? {};
    const current = getGeneral(db);
    const next = {
      firmaAdi: b.firmaAdi !== undefined ? optionalText(b.firmaAdi, { max: 80 }) || DEFAULT_GENERAL.firmaAdi : current.firmaAdi,
      kdvDahil: b.kdvDahil !== undefined ? toBool(b.kdvDahil) : current.kdvDahil,
      dusukKarEsigi: b.dusukKarEsigi !== undefined ? parseNumber(b.dusukKarEsigi, { field: 'Düşük kâr eşiği', min: 0, max: 1000, fallback: 10 }) : current.dusukKarEsigi,
      negatifStok: b.negatifStok !== undefined ? toBool(b.negatifStok) : current.negatifStok,
      varsayilanDepoId: b.varsayilanDepoId !== undefined ? Number(b.varsayilanDepoId) || null : current.varsayilanDepoId,
    };
    if (next.varsayilanDepoId && !db.get('SELECT id FROM warehouses WHERE id = ?', next.varsayilanDepoId)) throw new HttpError(400, 'Depo bulunamadı.');
    db.setSetting('genel', next);
    db.nextRev();
    res.json({ genel: next });
  });

  // ---- ETA bağlantısı ----
  function etaFromBody(body) {
    const saved = getEta(db);
    const b = body?.baglanti ?? {};
    return {
      ...saved,
      sunucu: b.sunucu !== undefined ? optionalText(b.sunucu, { max: 200 }) : saved.sunucu,
      ornekAdi: b.ornekAdi !== undefined ? optionalText(b.ornekAdi, { max: 100 }) : saved.ornekAdi,
      port: b.port !== undefined ? parseNumber(b.port, { field: 'Port', min: 1, max: 65535 }) : saved.port,
      veritabani: b.veritabani !== undefined ? optionalText(b.veritabani, { max: 200 }) : saved.veritabani,
      kullanici: b.kullanici !== undefined ? optionalText(b.kullanici, { max: 100 }) : saved.kullanici,
      sifre: b.sifre ? String(b.sifre) : saved.sifre,
      sifreleme: b.sifreleme !== undefined ? toBool(b.sifreleme) : saved.sifreleme,
      sertifikayaGuven: b.sertifikayaGuven !== undefined ? toBool(b.sertifikayaGuven) : saved.sertifikayaGuven,
    };
  }

  r.get('/eta', admin, (_req, res) => {
    res.json({
      ayarlar: publicEta(getEta(db)),
      sutunlar: QUERY_COLUMNS,
      varsayilanSorgular: DEFAULT_ETA.sorgular,
      calisiyor: isSyncRunning(),
      sonSenkron: lastSync(db),
      gunluk: db.all('SELECT * FROM sync_log ORDER BY id DESC LIMIT 30').map((l) => ({
        id: l.id,
        baslangic: l.started_at,
        bitis: l.finished_at,
        durum: l.status,
        mesaj: l.message,
      })),
    });
  });

  r.put('/eta', admin, (req, res) => {
    const b = req.body ?? {};
    const eta = etaFromBody({ baglanti: b });
    if (b.sifreSil) eta.sifre = '';
    eta.etkin = b.etkin !== undefined ? toBool(b.etkin) : eta.etkin;
    eta.araliDakika = b.araliDakika !== undefined ? parseNumber(b.araliDakika, { field: 'Senkron aralığı', min: 1, max: 1440, fallback: 5 }) : eta.araliDakika;
    eta.fiyatlarEtadan = b.fiyatlarEtadan !== undefined ? toBool(b.fiyatlarEtadan) : eta.fiyatlarEtadan;
    eta.stoklarEtadan = b.stoklarEtadan !== undefined ? toBool(b.stoklarEtadan) : eta.stoklarEtadan;
    eta.satisGunu = b.satisGunu !== undefined ? parseNumber(b.satisGunu, { field: 'Satış geçmişi', min: 1, max: 3650, fallback: 365 }) : eta.satisGunu;
    if (b.sorgular && typeof b.sorgular === 'object') {
      for (const kind of Object.keys(QUERY_COLUMNS)) {
        if (typeof b.sorgular[kind] === 'string') eta.sorgular[kind] = b.sorgular[kind].slice(0, 20_000);
      }
    }
    if (eta.etkin) {
      if (!eta.sunucu || !eta.kullanici || !eta.veritabani) throw new HttpError(400, 'Otomatik senkronu açmak için sunucu, veritabanı ve kullanıcı bilgileri gerekli.');
      if (!eta.sorgular.urunler?.trim()) throw new HttpError(400, 'Ürün sorgusu boş olamaz.');
    }
    db.setSetting('eta', eta);
    db.nextRev(); // Fiyat/stok kaynağı değişmiş olabilir; istemciler katalogu yenilesin
    // ETA kaynak bayrakları ürün kartlarının görünümünü etkiler; tüm ürünleri yeniden gönder
    db.setSetting('katalogSifirlama', db.currentRev());
    res.json({ ayarlar: publicEta(eta) });
  });

  r.post('/eta/test', admin, async (req, res) => {
    const eta = etaFromBody(req.body);
    const info = await withEta(eta, async (pool) => {
      const r1 = await pool.request().query("SELECT @@VERSION AS surum, DB_NAME() AS veritabani, SYSTEM_USER AS kullanici");
      return r1.recordset[0];
    });
    res.json({ tamam: true, bilgi: { ...info, surum: String(info.surum).split('\n')[0] } });
  });

  r.post('/eta/kesfet', admin, async (req, res) => {
    const eta = etaFromBody(req.body);
    const rows = await explore(eta, String(req.body.islem ?? ''), { sema: req.body.sema, tablo: req.body.tablo, filtre: req.body.filtre });
    res.json({ satirlar: sanitizeRows(rows) });
  });

  r.post('/eta/sorgu-dene', admin, async (req, res) => {
    const kind = String(req.body.tur ?? '');
    if (!QUERY_COLUMNS[kind]) throw new HttpError(400, 'Geçersiz sorgu türü.');
    const eta = etaFromBody(req.body);
    const baslangic = new Date(Date.now() - (Number(eta.satisGunu) || 365) * 86400_000);
    const rows = await withEta(eta, (pool) => runSelect(pool, String(req.body.sorgu ?? ''), { baslangic }));
    res.json({ toplam: rows.length, satirlar: sanitizeRows(rows.slice(0, 50)), kontrol: checkColumns(kind, rows) });
  });

  r.post('/eta/senkronize', admin, async (_req, res) => {
    const eta = getEta(db);
    if (!eta.sunucu || !eta.veritabani) throw new HttpError(400, 'Önce ETA bağlantı bilgilerini kaydedin.');
    try {
      res.json(await syncFromEta(db));
    } catch (err) {
      throw err instanceof HttpError ? err : new HttpError(502, err.message);
    }
  });

  // ---- Yedekler ----
  r.get('/yedekler', admin, (_req, res) => res.json({ yedekler: backups.list(), klasor: backups.dir }));

  r.post('/yedekler', admin, (_req, res) => res.json({ yedek: backups.create('elle') }));

  r.get('/yedekler/:ad', admin, (req, res) => {
    const name = path.basename(String(req.params.ad));
    const file = path.join(backups.dir, name);
    if (!name.endsWith('.db') || !fs.existsSync(file)) throw new HttpError(404, 'Yedek bulunamadı.');
    res.download(file, name);
  });

  // ---- Cihaz bağlantısı (telefonlar için adres + QR kod) ----
  r.get('/baglanti', requireAuth, async (_req, res) => {
    const info = connectionInfo();
    const main = info.https[0] ?? info.http[0];
    // QR telefonda önce kurulum sayfasını (http) açar: sertifika henüz yüklü değilken https adresi uyarı verir.
    const qrTarget = info.https[0] && info.http[0] ? `${info.http[0]}/cihaz` : main;
    res.json({ ...info, qr: qrTarget ? await QRCode.toString(qrTarget, { type: 'svg', margin: 1, width: 220 }) : null, qrAdres: qrTarget ?? null, anaAdres: main ?? null });
  });

  return r;
}
