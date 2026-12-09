// Uygulamayı denemek için örnek plastik ürünleri. Kodları "ORN-" ile başlar ve tek tuşla silinebilir.
import { refreshSearch } from './services.js';
import { HttpError, now, round } from './util.js';

export const SAMPLE_PREFIX = 'ORN-';

// [ad, kategori, birim, alış, perakende, toptan, kritik, raf]
const ITEMS = [
  ['Kova 10 Lt Kulplu', 'Temizlik', 'Adet', 38, 75, 58, 40, 'A-01'],
  ['Kova 15 Lt Kapaklı', 'Temizlik', 'Adet', 52, 99, 79, 30, 'A-01'],
  ['Leğen Yuvarlak 30 cm', 'Banyo', 'Adet', 22, 45, 34, 50, 'A-02'],
  ['Leğen Yuvarlak 45 cm', 'Banyo', 'Adet', 35, 69, 52, 40, 'A-02'],
  ['Çamaşır Sepeti Delikli', 'Banyo', 'Adet', 68, 139, 105, 20, 'A-03'],
  ['Mandal 24\'lü Paket', 'Banyo', 'Paket', 18, 39, 28, 60, 'A-04'],
  ['Elbise Askısı 10\'lu', 'Banyo', 'Paket', 30, 59, 45, 40, 'A-04'],
  ['Saklama Kabı 1 Lt', 'Mutfak', 'Adet', 14, 29, 21, 80, 'B-01'],
  ['Saklama Kabı 3 Lt', 'Mutfak', 'Adet', 24, 49, 36, 60, 'B-01'],
  ['Saklama Kabı Set 5\'li', 'Mutfak', 'Set', 85, 169, 129, 15, 'B-02'],
  ['Sürahi 2 Lt Kapaklı', 'Mutfak', 'Adet', 27, 55, 41, 30, 'B-03'],
  ['Kesme Tahtası Büyük', 'Mutfak', 'Adet', 31, 65, 48, 25, 'B-03'],
  ['Bulaşık Süzgeci', 'Mutfak', 'Adet', 44, 89, 67, 20, 'B-04'],
  ['Ekmek Kutusu', 'Mutfak', 'Adet', 58, 115, 88, 15, 'B-04'],
  ['Çöp Kovası 25 Lt Pedallı', 'Temizlik', 'Adet', 95, 189, 145, 15, 'A-05'],
  ['Çöp Kovası 10 Lt', 'Temizlik', 'Adet', 41, 85, 63, 25, 'A-05'],
  ['Faraş Saplı', 'Temizlik', 'Adet', 26, 55, 40, 30, 'A-06'],
  ['Bahçe Sandalyesi Beyaz', 'Mobilya', 'Adet', 180, 349, 275, 20, 'C-01'],
  ['Bahçe Sandalyesi Antrasit', 'Mobilya', 'Adet', 190, 369, 289, 20, 'C-01'],
  ['Bahçe Masası 70x70', 'Mobilya', 'Adet', 420, 799, 640, 8, 'C-02'],
  ['Tabure Küçük', 'Mobilya', 'Adet', 48, 95, 72, 25, 'C-03'],
  ['Çocuk Sandalyesi', 'Mobilya', 'Adet', 75, 145, 112, 15, 'C-03'],
  ['Saksı 20 cm', 'Bahçe', 'Adet', 16, 35, 25, 50, 'D-01'],
  ['Saksı 30 cm', 'Bahçe', 'Adet', 29, 59, 44, 40, 'D-01'],
  ['Balkon Saksısı 60 cm', 'Bahçe', 'Adet', 46, 92, 70, 20, 'D-02'],
  ['Hortum Makarası', 'Bahçe', 'Adet', 210, 399, 315, 6, 'D-03'],
  ['Bidon 20 Lt', 'Ambalaj', 'Adet', 62, 119, 92, 20, 'E-01'],
  ['Bidon 5 Lt', 'Ambalaj', 'Adet', 21, 42, 31, 40, 'E-01'],
  ['Damacana Pompası', 'Ambalaj', 'Adet', 55, 109, 84, 15, 'E-02'],
  ['Streç Film 30 cm', 'Ambalaj', 'Rulo', 72, 99, 89, 10, 'E-03'],
];

function ean13(base12) {
  const digits = base12.split('').map(Number);
  const sum = digits.reduce((s, d, i) => s + d * (i % 2 === 0 ? 1 : 3), 0);
  return base12 + ((10 - (sum % 10)) % 10);
}

export function seedSampleData(db, userId) {
  if (db.get('SELECT COUNT(*) AS n FROM products WHERE code LIKE ?', `${SAMPLE_PREFIX}%`).n > 0) {
    throw new HttpError(409, 'Örnek ürünler zaten yüklü.');
  }
  return db.tx(() => {
    const main = db.get('SELECT id FROM warehouses WHERE active = 1 ORDER BY id');
    let back = db.get("SELECT id FROM warehouses WHERE code = 'ORN-ARKA'");
    if (!back) back = { id: Number(db.run("INSERT INTO warehouses (code, name, source) VALUES ('ORN-ARKA', 'Arka Depo (örnek)', 'yerel')").lastInsertRowid) };
    const day = 86400_000;
    const start = Date.now() - 45 * day;
    let seed = 7;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    // Hareketler en sonda tarih sırasıyla yazılır; böylece kayıt sırası gerçek kullanımdaki gibi kronolojik olur.
    const moves = [];
    ITEMS.forEach(([name, category, unit, buy, retail, wholesale, min, shelf], i) => {
      const code = `${SAMPLE_PREFIX}${String(i + 1).padStart(3, '0')}`;
      const createdAt = new Date(start).toISOString();
      // Birkaç üründe bilinçli olarak sorun bırakılır, "Fiyat Kontrol" ekranı dolu görünsün:
      let purchase = buy;
      let retailPrice = retail;
      if (i === 29) retailPrice = buy - 2; // zararına satış
      if (i === 5) retailPrice = round(buy * 1.05, 2); // düşük kâr
      const id = Number(
        db.run(
          `INSERT INTO products (code, name, unit, category, purchase_price, retail_price, wholesale_price, vat_rate, min_stock, shelf, source, rev, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 20, ?, ?, 'yerel', ?, ?, ?)`,
          code,
          name,
          unit,
          category,
          purchase,
          retailPrice,
          wholesale,
          min,
          shelf,
          db.nextRev(),
          createdAt,
          createdAt,
        ).lastInsertRowid,
      );
      db.run('INSERT INTO barcodes (barcode, product_id) VALUES (?, ?)', ean13(`2000000${String(i + 1).padStart(5, '0')}`), id);
      if (i % 3 === 0) {
        db.run('INSERT INTO price_tiers (product_id, min_qty, price) VALUES (?, ?, ?)', id, 12, round(wholesale * 0.97, 2));
        db.run('INSERT INTO price_tiers (product_id, min_qty, price) VALUES (?, ?, ?)', id, 50, round(wholesale * 0.92, 2));
      }
      if (i === 1 || i === 8 || i === 17) {
        // Alış fiyatı artmış ama satış fiyatı güncellenmemiş
        const newBuy = round(buy * 1.18, 2);
        db.run(
          "INSERT INTO price_history (product_id, field, old_value, new_value, source, user_id, created_at) VALUES (?, 'purchase_price', ?, ?, 'uygulama', ?, ?)",
          id,
          buy,
          newBuy,
          userId,
          new Date(Date.now() - 5 * day).toISOString(),
        );
        db.run('UPDATE products SET purchase_price = ? WHERE id = ?', newBuy, id);
      }

      // Açılış stoku + 45 günlük satış/giriş hareketleri
      let qtyMain = Math.round(min * (2 + rand() * 4));
      let qtyBack = i % 4 === 0 ? Math.round(min * rand() * 2) : 0;
      const insertMove = (whId, type, qty, at, price) =>
        moves.push([id, whId, type, qty, price ?? null, type === 'acilis' ? 'Örnek açılış stoku' : '', userId, at]);
      insertMove(main.id, 'acilis', qtyMain, createdAt);
      if (qtyBack) insertMove(back.id, 'acilis', qtyBack, createdAt);
      const popularity = 0.3 + rand() * 1.6;
      for (let d = 1; d < 45; d++) {
        if (rand() > 0.55) continue;
        const at = new Date(start + d * day + Math.floor(rand() * 9 * 3600_000) + 9 * 3600_000).toISOString();
        const sold = Math.max(1, Math.round(rand() * min * 0.25 * popularity));
        if (qtyMain - sold < 0) {
          const incoming = Math.round(min * 3);
          insertMove(main.id, 'giris', incoming, at, purchase);
          qtyMain += incoming;
        }
        insertMove(main.id, 'satis', -sold, at, rand() > 0.6 ? wholesale : retailPrice);
        qtyMain -= sold;
      }
      // Bazı ürünler kritik seviyenin altında kalsın
      if (i % 7 === 2) {
        const drop = Math.max(0, qtyMain - Math.floor(min * 0.5));
        if (drop > 0) {
          insertMove(main.id, 'satis', -drop, new Date(Date.now() - day).toISOString(), wholesale);
          qtyMain -= drop;
        }
      }
      db.run('INSERT INTO stock (product_id, warehouse_id, qty) VALUES (?, ?, ?)', id, main.id, qtyMain);
      if (qtyBack) db.run('INSERT INTO stock (product_id, warehouse_id, qty) VALUES (?, ?, ?)', id, back.id, qtyBack);
      db.bumpProduct(id);
      refreshSearch(db, id);
    });
    moves.sort((a, b) => (a[7] < b[7] ? -1 : a[7] > b[7] ? 1 : 0));
    for (const m of moves) {
      db.run('INSERT INTO movements (product_id, warehouse_id, type, qty, unit_price, note, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', ...m);
    }
    return { eklenen: ITEMS.length, tarih: now() };
  });
}

export function removeSampleData(db) {
  return db.tx(() => {
    const ids = db.all('SELECT id FROM products WHERE code LIKE ?', `${SAMPLE_PREFIX}%`).map((p) => p.id);
    for (const id of ids) {
      db.run('DELETE FROM count_entries WHERE product_id = ?', id);
      db.run('DELETE FROM count_results WHERE product_id = ?', id);
      db.run('DELETE FROM products WHERE id = ?', id);
    }
    const back = db.get("SELECT id FROM warehouses WHERE code = 'ORN-ARKA'");
    if (back && !db.get('SELECT 1 AS x FROM stock WHERE warehouse_id = ? LIMIT 1', back.id) && !db.get('SELECT 1 AS x FROM counts WHERE warehouse_id = ? LIMIT 1', back.id)) {
      db.run('DELETE FROM warehouses WHERE id = ?', back.id);
    }
    // Ürünler silindiği için istemcilerin kataloğu baştan yüklemesi gerekir
    db.setSetting('katalogSifirlama', db.nextRev());
    return { silinen: ids.length };
  });
}
