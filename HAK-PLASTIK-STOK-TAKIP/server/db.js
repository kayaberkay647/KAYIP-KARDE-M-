// SQLite veritabanı (Node'un yerleşik node:sqlite modülü; ek kurulum gerektirmez).
import { DatabaseSync } from 'node:sqlite';
import { now } from './util.js';

const MIGRATIONS = [
  // 1: ilk şema
  `
  CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  INSERT INTO meta (key, value) VALUES ('rev', '0');

  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    permissions TEXT NOT NULL DEFAULT '[]',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    last_login_at TEXT
  );

  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    user_agent TEXT
  );

  CREATE TABLE warehouses (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'yerel',
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT 'Adet',
    category TEXT NOT NULL DEFAULT '',
    purchase_price REAL,
    retail_price REAL,
    wholesale_price REAL,
    vat_rate REAL NOT NULL DEFAULT 20,
    min_stock REAL NOT NULL DEFAULT 0,
    shelf TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'yerel',
    active INTEGER NOT NULL DEFAULT 1,
    search TEXT NOT NULL DEFAULT '',
    rev INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX products_rev ON products(rev);
  CREATE INDEX products_category ON products(category);

  CREATE TABLE barcodes (
    barcode TEXT PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE
  );
  CREATE INDEX barcodes_product ON barcodes(product_id);

  CREATE TABLE price_tiers (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    min_qty REAL NOT NULL,
    price REAL NOT NULL,
    UNIQUE (product_id, min_qty)
  );

  CREATE TABLE stock (
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    qty REAL NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, warehouse_id)
  );

  CREATE TABLE movements (
    id INTEGER PRIMARY KEY,
    uid TEXT UNIQUE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    qty REAL NOT NULL,
    unit_price REAL,
    note TEXT NOT NULL DEFAULT '',
    ref TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    client_at TEXT
  );
  CREATE INDEX movements_product ON movements(product_id, created_at);
  CREATE INDEX movements_created ON movements(created_at);

  CREATE TABLE price_history (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    field TEXT NOT NULL,
    old_value REAL,
    new_value REAL,
    source TEXT NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX price_history_product ON price_history(product_id, created_at);
  CREATE INDEX price_history_created ON price_history(created_at);

  CREATE TABLE counts (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    warehouse_id INTEGER NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'acik',
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    closed_at TEXT,
    closed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    applied INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE count_entries (
    id INTEGER PRIMARY KEY,
    uid TEXT UNIQUE,
    count_id INTEGER NOT NULL REFERENCES counts(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    qty REAL NOT NULL,
    mode TEXT NOT NULL DEFAULT 'ekle',
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX count_entries_count ON count_entries(count_id, product_id);

  CREATE TABLE count_results (
    count_id INTEGER NOT NULL REFERENCES counts(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    expected REAL NOT NULL,
    counted REAL NOT NULL,
    PRIMARY KEY (count_id, product_id)
  );

  CREATE TABLE eta_sales (
    product_code TEXT NOT NULL,
    day TEXT NOT NULL,
    qty REAL NOT NULL,
    amount REAL
  );
  CREATE INDEX eta_sales_day ON eta_sales(day);

  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

  CREATE TABLE sync_log (
    id INTEGER PRIMARY KEY,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    status TEXT NOT NULL,
    message TEXT,
    details TEXT
  );
  `,
];

const toParam = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);

/** node:sqlite üzerinde küçük bir sarmalayıcı: hazır ifade önbelleği ve işlem (transaction) desteği. */
export class Db {
  constructor(file) {
    this.raw = new DatabaseSync(file);
    this.raw.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;');
    this.cache = new Map();
    this.depth = 0;
    this.migrate();
  }

  stmt(sql) {
    let s = this.cache.get(sql);
    if (!s) {
      s = this.raw.prepare(sql);
      this.cache.set(sql, s);
    }
    return s;
  }

  all(sql, ...params) {
    return this.stmt(sql).all(...params.map(toParam));
  }

  get(sql, ...params) {
    return this.stmt(sql).get(...params.map(toParam));
  }

  run(sql, ...params) {
    return this.stmt(sql).run(...params.map(toParam));
  }

  exec(sql) {
    this.raw.exec(sql);
  }

  /** fn'i tek bir işlem içinde çalıştırır; hata olursa tüm değişiklikler geri alınır. İç içe çağrılabilir. */
  tx(fn) {
    const name = `sp${this.depth}`;
    this.raw.exec(this.depth === 0 ? 'BEGIN IMMEDIATE' : `SAVEPOINT ${name}`);
    this.depth++;
    try {
      const result = fn();
      this.depth--;
      this.raw.exec(this.depth === 0 ? 'COMMIT' : `RELEASE ${name}`);
      return result;
    } catch (err) {
      this.depth--;
      this.raw.exec(this.depth === 0 ? 'ROLLBACK' : `ROLLBACK TO ${name}; RELEASE ${name}`);
      throw err;
    }
  }

  migrate() {
    const version = this.raw.prepare('PRAGMA user_version').get().user_version;
    for (let i = version; i < MIGRATIONS.length; i++) {
      this.raw.exec('BEGIN');
      try {
        this.raw.exec(MIGRATIONS[i]);
        this.raw.exec(`PRAGMA user_version = ${i + 1}`);
        this.raw.exec('COMMIT');
      } catch (err) {
        this.raw.exec('ROLLBACK');
        throw err;
      }
    }
    if (!this.get('SELECT 1 AS x FROM warehouses LIMIT 1')) {
      this.run("INSERT INTO warehouses (code, name, source) VALUES ('MERKEZ', 'Merkez Depo', 'yerel')");
    }
  }

  /** Katalog değişikliklerini istemcilere bildirmek için artan sürüm numarası. */
  nextRev() {
    return Number(this.get("UPDATE meta SET value = CAST(value AS INTEGER) + 1 WHERE key = 'rev' RETURNING value").value);
  }

  currentRev() {
    return Number(this.get("SELECT value FROM meta WHERE key = 'rev'").value);
  }

  bumpProduct(productId) {
    this.run('UPDATE products SET rev = ?, updated_at = ? WHERE id = ?', this.nextRev(), now(), productId);
  }

  getSetting(key, fallback) {
    const row = this.get('SELECT value FROM settings WHERE key = ?', key);
    if (!row) return fallback;
    try {
      return JSON.parse(row.value);
    } catch {
      return fallback;
    }
  }

  setSetting(key, value) {
    this.run(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key,
      JSON.stringify(value),
    );
  }

  close() {
    this.raw.close();
  }
}
