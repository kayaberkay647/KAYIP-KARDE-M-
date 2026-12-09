import express, { Router } from 'express';
import ExcelJS from 'exceljs';
import { can, requirePerm } from '../auth.js';
import { bestSellers, criticalStock, priceIssues, stockValue } from '../reports.js';
import { MOVEMENT_SELECT, applyMovement, loadProducts, movementFilter, nextProductCode, refreshSearch, setPrices, shapeMovement } from '../services.js';
import { etaFlags, getGeneral, pricesManagedByEta } from '../settings.js';
import { HttpError, clean, norm, now, parseNumber, round } from '../util.js';
import { buildPlan } from './prices.js';

const MONEY = '#,##0.00 ₺';
const QTY = '#,##0.##';

async function sendWorkbook(res, filename, sheets) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'HAK PLASTİK STOK TAKİP';
  wb.created = new Date();
  for (const sheet of sheets) {
    const ws = wb.addWorksheet(sheet.name.slice(0, 31), { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = sheet.columns.map((c) => ({ header: c.header, key: c.key, width: c.width ?? 14, style: c.numFmt ? { numFmt: c.numFmt } : {} }));
    for (const row of sheet.rows) ws.addRow(row);
    const header = ws.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0E5A8A' } };
    header.alignment = { vertical: 'middle' };
    header.height = 22;
    if (sheet.rows.length) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: sheet.columns.length } };
  }
  const buffer = await wb.xlsx.writeBuffer();
  const date = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(`${filename}-${date}.xlsx`)}`);
  res.send(Buffer.from(buffer));
}

function cellValue(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'object') {
    if (v instanceof Date) return v;
    if ('result' in v) return v.result;
    if ('richText' in v) return v.richText.map((t) => t.text).join('');
    if ('text' in v) return v.text;
    return null;
  }
  return v;
}

const HEADER_ALIASES = {
  kod: ['kod', 'urun kodu', 'stok kodu', 'kodu'],
  ad: ['urun adi', 'ad', 'urun', 'adi', 'stok adi', 'aciklama'],
  barkod: ['barkod', 'barkodlar', 'barkod no'],
  birim: ['birim'],
  kategori: ['kategori', 'grup', 'urun grubu'],
  alis: ['alis fiyati', 'alis', 'maliyet'],
  perakende: ['perakende fiyati', 'perakende', 'satis fiyati'],
  toptan: ['toptan fiyati', 'toptan'],
  kdv: ['kdv %', 'kdv', 'kdv orani'],
  kritik: ['kritik stok', 'min stok', 'minimum stok', 'kritik'],
  raf: ['raf / konum', 'raf', 'konum'],
  acilis: ['acilis stoku', 'stok', 'miktar'],
};

function mapHeaders(row) {
  const map = {};
  row.eachCell((cell, col) => {
    const h = norm(cellValue(cell.value));
    for (const [key, aliases] of Object.entries(HEADER_ALIASES)) {
      if (aliases.includes(h) && !(key in map)) map[key] = col;
    }
  });
  return map;
}

export default function excelRoutes({ db }) {
  const r = Router();
  const excel = requirePerm('excel');

  function productSheet(user) {
    const warehouses = db.all('SELECT * FROM warehouses WHERE active = 1 ORDER BY id');
    const columns = [
      { header: 'Kod', key: 'kod', width: 14 },
      { header: 'Ürün Adı', key: 'ad', width: 36 },
      { header: 'Barkod', key: 'barkod', width: 18 },
      { header: 'Birim', key: 'birim', width: 9 },
      { header: 'Kategori', key: 'kategori', width: 16 },
      ...(can(user, 'alis_fiyati_gor') ? [{ header: 'Alış Fiyatı', key: 'alis', numFmt: MONEY }] : []),
      { header: 'Perakende Fiyatı', key: 'perakende', numFmt: MONEY, width: 16 },
      ...(can(user, 'toptan_fiyat_gor') ? [{ header: 'Toptan Fiyatı', key: 'toptan', numFmt: MONEY }] : []),
      ...(can(user, 'alis_fiyati_gor') ? [{ header: 'Kâr % (perakende)', key: 'kar', numFmt: '0.0', width: 16 }] : []),
      { header: 'KDV %', key: 'kdv', width: 8 },
      { header: 'Kritik Stok', key: 'kritik', numFmt: QTY, width: 11 },
      { header: 'Raf / Konum', key: 'raf', width: 12 },
      ...warehouses.map((w) => ({ header: `Stok: ${w.name}`, key: `w${w.id}`, numFmt: QTY, width: 14 })),
      { header: 'Toplam Stok', key: 'toplam', numFmt: QTY, width: 12 },
      { header: 'Kaynak', key: 'kaynak', width: 9 },
    ];
    const rows = loadProducts(db, 'active = 1').map((p) => {
      const row = {
        kod: p.code,
        ad: p.name,
        barkod: p.barcodes.join(', '),
        birim: p.unit,
        kategori: p.category,
        alis: p.purchase_price,
        perakende: p.retail_price,
        toptan: p.wholesale_price,
        kar: p.purchase_price > 0 && p.retail_price != null ? round(((p.retail_price - p.purchase_price) / p.purchase_price) * 100, 1) : null,
        kdv: p.vat_rate,
        kritik: p.min_stock,
        raf: p.shelf,
        toplam: round(Object.values(p.stocks).reduce((a, b) => a + b, 0), 2),
        kaynak: p.source === 'eta' ? 'ETA' : 'Uygulama',
      };
      for (const w of warehouses) row[`w${w.id}`] = p.stocks[w.id] ?? 0;
      return row;
    });
    return { name: 'Ürünler', columns, rows };
  }

  r.get('/excel/urunler', excel, async (req, res) => {
    await sendWorkbook(res, 'urun-listesi', [productSheet(req.user)]);
  });

  r.get('/excel/sablon', excel, async (_req, res) => {
    const columns = ['Kod', 'Ürün Adı', 'Barkod', 'Birim', 'Kategori', 'Alış Fiyatı', 'Perakende Fiyatı', 'Toptan Fiyatı', 'KDV %', 'Kritik Stok', 'Raf / Konum', 'Açılış Stoku'].map(
      (h, i) => ({ header: h, key: `c${i}`, width: i === 1 ? 32 : 15 }),
    );
    await sendWorkbook(res, 'urun-aktarim-sablonu', [
      {
        name: 'Ürünler',
        columns,
        rows: [{ c0: '', c1: 'Örnek: Kova 10 Lt', c2: '8690000000000', c3: 'Adet', c4: 'Temizlik', c5: 40, c6: 79, c7: 60, c8: 20, c9: 20, c10: 'A-01', c11: 100 }],
      },
    ]);
  });

  // Excel'den ürün aktarımı: ?uygula=1 değilse yalnızca önizleme yapılır.
  r.post(
    '/excel/ice-aktar',
    requirePerm('excel', 'urun_duzenle'),
    express.raw({ type: () => true, limit: '25mb' }),
    async (req, res) => {
      if (!req.body?.length) throw new HttpError(400, 'Dosya gelmedi.');
      const wb = new ExcelJS.Workbook();
      try {
        await wb.xlsx.load(req.body);
      } catch {
        throw new HttpError(400, 'Dosya okunamadı. Lütfen .xlsx biçiminde bir Excel dosyası seçin.');
      }
      const ws = wb.worksheets[0];
      if (!ws) throw new HttpError(400, 'Excel dosyasında sayfa yok.');
      const cols = mapHeaders(ws.getRow(1));
      if (!cols.ad && !cols.kod) throw new HttpError(400, 'İlk satırda "Kod" veya "Ürün Adı" başlığı bulunamadı. Şablonu indirip kullanın.');
      const apply = req.query.uygula === '1';
      const flags = etaFlags(db);
      const general = getGeneral(db);
      const user = req.user;
      const canPrice = can(user, 'fiyat_degistir');
      const results = [];
      const seenCodes = new Set();
      const seenBarcodes = new Set();

      const work = () => {
        ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
          if (rowNumber === 1) return;
          const get = (k) => (cols[k] ? cellValue(row.getCell(cols[k]).value) : undefined);
          const code = clean(get('kod'));
          const name = clean(get('ad'));
          if (!code && !name) return;
          const res = { satir: rowNumber, kod: code, ad: name, islem: '', mesaj: '' };
          results.push(res);
          try {
            if (code && seenCodes.has(code)) throw new HttpError(400, 'Bu kod dosyada birden fazla kez geçiyor.');
            if (code) seenCodes.add(code);
            const num = (k, field) => (cols[k] ? parseNumber(get(k), { field, min: 0 }) : undefined);
            const prices = { purchase_price: num('alis', 'Alış fiyatı'), retail_price: num('perakende', 'Perakende fiyatı'), wholesale_price: num('toptan', 'Toptan fiyatı') };
            if (!can(user, 'alis_fiyati_gor')) delete prices.purchase_price;
            if (!can(user, 'toptan_fiyat_gor')) delete prices.wholesale_price;
            for (const k of Object.keys(prices)) if (prices[k] === undefined || prices[k] === null) delete prices[k];
            const min = num('kritik', 'Kritik stok');
            const vat = cols.kdv ? parseNumber(get('kdv'), { field: 'KDV', min: 0, max: 100 }) : undefined;
            const shelf = cols.raf ? clean(get('raf')).slice(0, 50) : undefined;
            const barcodes = cols.barkod ? [...new Set(clean(get('barkod')).split(/[\s,;]+/).filter(Boolean))] : undefined;
            for (const bc of barcodes ?? []) {
              if (bc.length > 64) throw new HttpError(400, `Barkod çok uzun: ${bc}`);
              if (seenBarcodes.has(bc)) throw new HttpError(400, `${bc} barkodu dosyada birden fazla satırda geçiyor.`);
              seenBarcodes.add(bc);
            }
            const existing = code ? db.get('SELECT * FROM products WHERE code = ?', code) : null;

            if (!existing) {
              if (!name) throw new HttpError(400, 'Yeni ürün için ürün adı gerekli.');
              res.islem = 'yeni';
              if (barcodes) {
                for (const bc of barcodes) {
                  const owner = db.get('SELECT p.name FROM barcodes b JOIN products p ON p.id = b.product_id WHERE b.barcode = ?', bc);
                  if (owner) throw new HttpError(409, `${bc} barkodu başka üründe kayıtlı: ${owner.name}`);
                }
              }
              if (!apply) return;
              const ts = now();
              const finalCode = code || nextProductCode(db);
              const id = Number(
                db.run(
                  `INSERT INTO products (code, name, unit, category, vat_rate, min_stock, shelf, source, rev, created_at, updated_at,
                     purchase_price, retail_price, wholesale_price)
                   VALUES (?, ?, ?, ?, ?, ?, ?, 'yerel', ?, ?, ?, ?, ?, ?)`,
                  finalCode,
                  name.slice(0, 200),
                  clean(get('birim')).slice(0, 20) || 'Adet',
                  clean(get('kategori')).slice(0, 80),
                  vat ?? 20,
                  min ?? 0,
                  shelf ?? '',
                  db.nextRev(),
                  ts,
                  ts,
                  prices.purchase_price ?? null,
                  prices.retail_price ?? null,
                  prices.wholesale_price ?? null,
                ).lastInsertRowid,
              );
              for (const bc of barcodes ?? []) db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', bc, id);
              const opening = cols.acilis ? parseNumber(get('acilis'), { field: 'Açılış stoku', min: 0 }) : null;
              if (opening > 0) {
                const wid = general.varsayilanDepoId || db.get('SELECT id FROM warehouses WHERE active = 1 ORDER BY id').id;
                applyMovement(db, { productId: id, warehouseId: wid, type: 'acilis', qty: opening, userId: user.id, note: 'Excel aktarımı' }, { flags, allowNegative: true });
              }
              refreshSearch(db, id);
              res.kod = finalCode;
              return;
            }

            // Mevcut ürün
            const isEta = existing.source === 'eta';
            const set = {};
            const notes = [];
            let newBarcodes = null;
            if (min !== undefined && min !== null && min !== existing.min_stock) set.min_stock = min;
            if (shelf !== undefined && shelf !== existing.shelf) set.shelf = shelf;
            if (!isEta) {
              if (name && name !== existing.name) set.name = name.slice(0, 200);
              const unit = cols.birim ? clean(get('birim')) : '';
              if (unit && unit !== existing.unit) set.unit = unit.slice(0, 20);
              const cat = cols.kategori ? clean(get('kategori')) : undefined;
              if (cat !== undefined && cat !== existing.category) set.category = cat.slice(0, 80);
              if (vat !== undefined && vat !== null && vat !== existing.vat_rate) set.vat_rate = vat;
              // Barkod sütunu doluysa ürünün barkodları dosyadakiyle değiştirilir (boş hücre "değiştirme" demektir).
              if (barcodes?.length) {
                const current = db.all('SELECT barcode FROM barcodes WHERE product_id = ?', existing.id).map((b) => b.barcode);
                const same = current.length === barcodes.length && barcodes.every((b) => current.includes(b));
                if (!same) {
                  for (const bc of barcodes) {
                    const owner = db.get('SELECT p.id, p.name FROM barcodes b JOIN products p ON p.id = b.product_id WHERE b.barcode = ?', bc);
                    if (owner && owner.id !== existing.id) throw new HttpError(409, `${bc} barkodu başka üründe kayıtlı: ${owner.name}`);
                  }
                  newBarcodes = barcodes;
                }
              }
            } else {
              notes.push('ETA ürünü: yalnızca kritik stok ve raf güncellenir');
            }
            const priceChanges = {};
            for (const [k, v] of Object.entries(prices)) if (round(v) !== existing[k]) priceChanges[k] = v;
            if (Object.keys(priceChanges).length) {
              if (!canPrice) notes.push('fiyat değiştirme yetkiniz olmadığı için fiyatlar atlandı');
              else if (pricesManagedByEta(existing, flags)) notes.push('fiyatlar ETA\'dan geldiği için atlandı');
            }
            const willChangePrices = canPrice && !pricesManagedByEta(existing, flags) && Object.keys(priceChanges).length > 0;
            if (!Object.keys(set).length && !willChangePrices && !newBarcodes) {
              res.islem = 'degisiklik_yok';
              res.mesaj = notes.join('; ');
              return;
            }
            res.islem = 'guncelle';
            res.mesaj = [
              ...Object.keys(set).map((k) => ({ name: 'ad', unit: 'birim', category: 'kategori', vat_rate: 'KDV', min_stock: 'kritik stok', shelf: 'raf' })[k]),
              ...(newBarcodes ? ['barkod'] : []),
              ...(willChangePrices ? ['fiyat'] : []),
            ]
              .join(', ')
              .concat(notes.length ? ` (${notes.join('; ')})` : '');
            if (!apply) return;
            const keys = Object.keys(set);
            if (keys.length) db.run(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, ...keys.map((k) => set[k]), existing.id);
            if (newBarcodes) {
              db.run('DELETE FROM barcodes WHERE product_id = ?', existing.id);
              for (const bc of newBarcodes) db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', bc, existing.id);
            }
            if (willChangePrices) setPrices(db, existing, priceChanges, { source: 'excel', userId: user.id });
            refreshSearch(db, existing.id);
            db.bumpProduct(existing.id);
          } catch (err) {
            res.islem = 'hata';
            res.mesaj = err.message;
          }
        });
      };

      if (apply) {
        // Önce hata var mı kontrol et; hatalı satır varsa hiçbir şey yazılmaz.
        db.tx(() => {
          work();
          if (results.some((x) => x.islem === 'hata')) throw new HttpError(400, 'Dosyada hatalı satırlar var; hiçbir değişiklik yapılmadı. Önizlemeden hataları kontrol edin.');
        });
      } else {
        work();
      }
      const count = (k) => results.filter((x) => x.islem === k).length;
      res.json({
        uygulandi: apply,
        satirlar: results,
        ozet: { yeni: count('yeni'), guncelle: count('guncelle'), degisiklikYok: count('degisiklik_yok'), hata: count('hata') },
      });
    },
  );

  // ---- Rapor dışa aktarımları ----
  r.get('/excel/rapor/stok-degeri', requirePerm('excel', 'rapor'), async (req, res) => {
    const withCost = can(req.user, 'alis_fiyati_gor');
    const data = stockValue(db, { withCost });
    const columns = [
      { header: 'Ad', key: 'ad', width: 28 },
      { header: 'Miktar', key: 'miktar', numFmt: QTY },
      ...(withCost ? [{ header: 'Alış Değeri', key: 'alisDegeri', numFmt: MONEY, width: 18 }] : []),
      { header: 'Satış Değeri (perakende)', key: 'satisDegeri', numFmt: MONEY, width: 24 },
    ];
    await sendWorkbook(res, 'stok-degeri', [
      { name: 'Kategoriye Göre', columns, rows: [...data.kategoriler, { ad: 'TOPLAM', ...data.toplam }] },
      { name: 'Depoya Göre', columns, rows: [...data.depolar, { ad: 'TOPLAM', ...data.toplam }] },
    ]);
  });

  r.get('/excel/rapor/kritik-stok', excel, async (_req, res) => {
    await sendWorkbook(res, 'kritik-stok', [
      {
        name: 'Kritik Stok',
        columns: [
          { header: 'Kod', key: 'kod' },
          { header: 'Ürün', key: 'ad', width: 34 },
          { header: 'Kategori', key: 'kategori', width: 16 },
          { header: 'Raf', key: 'raf', width: 10 },
          { header: 'Stok', key: 'stok', numFmt: QTY },
          { header: 'Kritik Seviye', key: 'kritik', numFmt: QTY },
          { header: 'Eksik', key: 'eksik', numFmt: QTY },
          { header: 'Birim', key: 'birim', width: 9 },
        ],
        rows: criticalStock(db),
      },
    ]);
  });

  r.get('/excel/rapor/en-cok-satanlar', requirePerm('excel', 'rapor'), async (req, res) => {
    const days = Math.min(Math.max(Number(req.query.gun) || 30, 1), 3650);
    await sendWorkbook(res, `en-cok-satanlar-${days}-gun`, [
      {
        name: `Son ${days} Gün`,
        columns: [
          { header: 'Sıra', key: 'sira', width: 6 },
          { header: 'Kod', key: 'kod' },
          { header: 'Ürün', key: 'ad', width: 34 },
          { header: 'Kategori', key: 'kategori', width: 16 },
          { header: 'Satılan Miktar', key: 'miktar', numFmt: QTY, width: 15 },
          { header: 'Birim', key: 'birim', width: 9 },
          { header: 'Tutar', key: 'tutar', numFmt: MONEY, width: 16 },
        ],
        rows: bestSellers(db, { days }).map((r, i) => ({ sira: i + 1, ...r })),
      },
    ]);
  });

  r.get('/excel/rapor/fiyat-kontrol', requirePerm('excel', 'alis_fiyati_gor'), async (_req, res) => {
    await sendWorkbook(res, 'fiyat-kontrol', [
      {
        name: 'Fiyat Uyarıları',
        columns: [
          { header: 'Kod', key: 'kod' },
          { header: 'Ürün', key: 'ad', width: 34 },
          { header: 'Uyarı', key: 'aciklama', width: 50 },
          { header: 'Alış', key: 'alis', numFmt: MONEY },
          { header: 'Perakende', key: 'perakende', numFmt: MONEY },
          { header: 'Toptan', key: 'toptan', numFmt: MONEY },
          { header: 'Fiyat Kaynağı', key: 'kaynak', width: 14 },
        ],
        rows: priceIssues(db).sorunlar.map((s) => ({ ...s, kaynak: s.fiyatEta ? 'ETA' : 'Uygulama' })),
      },
    ]);
  });

  r.get('/excel/rapor/hareketler', requirePerm('excel', 'rapor'), async (req, res) => {
    const filter = movementFilter(req.query);
    const canCost = can(req.user, 'alis_fiyati_gor');
    const rows = db.all(`${MOVEMENT_SELECT} ${filter.sql} ORDER BY m.id DESC LIMIT 50000`, ...filter.params).map((row) => {
      const m = shapeMovement(row);
      return { ...m, tarih: new Date(m.tarih), birimFiyat: canCost || m.tur === 'satis' || m.tur === 'iade' ? m.birimFiyat : null };
    });
    await sendWorkbook(res, 'stok-hareketleri', [
      {
        name: 'Hareketler',
        columns: [
          { header: 'Tarih', key: 'tarih', numFmt: 'dd.mm.yyyy hh:mm', width: 17 },
          { header: 'Tür', key: 'turAdi', width: 16 },
          { header: 'Kod', key: 'urunKod' },
          { header: 'Ürün', key: 'urunAd', width: 32 },
          { header: 'Depo', key: 'depoAd', width: 16 },
          { header: 'Miktar', key: 'miktar', numFmt: QTY },
          { header: 'Birim Fiyat', key: 'birimFiyat', numFmt: MONEY },
          { header: 'Açıklama', key: 'not', width: 28 },
          { header: 'Kullanıcı', key: 'kullanici', width: 18 },
        ],
        rows,
      },
    ]);
  });

  r.get('/excel/sayim/:id', requirePerm('excel', 'sayim'), async (req, res) => {
    const c = db.get('SELECT c.*, w.name AS wname FROM counts c JOIN warehouses w ON w.id = c.warehouse_id WHERE c.id = ?', Number(req.params.id));
    if (!c) throw new HttpError(404, 'Sayım bulunamadı.');
    if (c.status !== 'tamamlandi') throw new HttpError(409, 'Sayım farkları sayım kapatıldıktan sonra indirilebilir.');
    const rows = db
      .all(
        `SELECT p.code, p.name, p.unit, p.source, r.expected, r.counted FROM count_results r JOIN products p ON p.id = r.product_id
         WHERE r.count_id = ? ORDER BY p.name COLLATE NOCASE`,
        c.id,
      )
      .map((x) => ({ kod: x.code, ad: x.name, birim: x.unit, sistem: x.expected, sayilan: x.counted, fark: round(x.counted - x.expected), kaynak: x.source === 'eta' ? 'ETA' : 'Uygulama' }));
    await sendWorkbook(res, `sayim-${c.id}`, [
      {
        name: 'Sayım Farkları',
        columns: [
          { header: 'Kod', key: 'kod' },
          { header: 'Ürün', key: 'ad', width: 34 },
          { header: 'Birim', key: 'birim', width: 9 },
          { header: 'Sistemdeki', key: 'sistem', numFmt: QTY, width: 12 },
          { header: 'Sayılan', key: 'sayilan', numFmt: QTY },
          { header: 'Fark', key: 'fark', numFmt: QTY },
          { header: 'Stok Kaynağı', key: 'kaynak', width: 13 },
        ],
        rows,
      },
    ]);
  });

  // Toplu fiyat önizlemesi Excel olarak (ETA'ya girilecek yeni fiyatlar için)
  r.post('/excel/toplu-fiyat', requirePerm('excel', 'fiyat_degistir'), async (req, res) => {
    const { rows } = buildPlan(db, req.body, req.user);
    await sendWorkbook(res, 'yeni-fiyat-listesi', [
      {
        name: 'Yeni Fiyatlar',
        columns: [
          { header: 'Kod', key: 'kod' },
          { header: 'Ürün', key: 'ad', width: 34 },
          { header: 'Kategori', key: 'kategori', width: 16 },
          { header: 'Eski Fiyat', key: 'eski', numFmt: MONEY },
          { header: 'Yeni Fiyat', key: 'yeni', numFmt: MONEY },
          { header: 'Fiyat Kaynağı', key: 'kaynak', width: 14 },
        ],
        rows: rows.filter((r) => r.degisecek).map((r) => ({ ...r, kaynak: r.etaYonetimli ? 'ETA (ETA\'da girilmeli)' : 'Uygulama' })),
      },
    ]);
  });

  return r;
}
