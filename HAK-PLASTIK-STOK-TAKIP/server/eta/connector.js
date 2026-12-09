// ETA:SQL (Microsoft SQL Server) bağlantısı. Yalnızca okuma yapar.
import sql from 'mssql';
import { HttpError } from '../util.js';

export function buildConfig(eta, { database } = {}) {
  if (!eta.sunucu) throw new HttpError(400, 'ETA sunucu adı / adresi girilmemiş.');
  if (!eta.kullanici) throw new HttpError(400, 'ETA SQL kullanıcı adı girilmemiş.');
  const config = {
    server: eta.sunucu,
    user: eta.kullanici,
    password: eta.sifre ?? '',
    database: database ?? (eta.veritabani || undefined),
    connectionTimeout: 15_000,
    requestTimeout: 180_000,
    pool: { max: 2, min: 0, idleTimeoutMillis: 10_000 },
    options: {
      encrypt: !!eta.sifreleme,
      trustServerCertificate: eta.sertifikayaGuven !== false,
      enableArithAbort: true,
      appName: 'HAK Plastik Stok Takip',
      readOnlyIntent: true,
    },
  };
  if (eta.ornekAdi) config.options.instanceName = eta.ornekAdi;
  else if (eta.port) config.port = Number(eta.port);
  return config;
}

/** Bağlantı açar, işi yapar ve bağlantıyı kapatır. */
export async function withEta(eta, fn, opts) {
  const pool = new sql.ConnectionPool(buildConfig(eta, opts));
  try {
    await pool.connect();
  } catch (err) {
    throw new HttpError(502, `ETA veritabanına bağlanılamadı: ${err.message}`);
  }
  try {
    return await fn(pool);
  } finally {
    await pool.close().catch(() => {});
  }
}

const FORBIDDEN =
  /\b(insert|update|delete|merge|drop|alter|create|exec|execute|truncate|grant|revoke|deny|backup|restore|shutdown|kill|dbcc|openrowset|opendatasource|openquery|into|bulk|reconfigure|sp_\w+|xp_\w+)\b/i;

/** Sorgunun yalnızca okuma yaptığından emin olur (ek güvenlik; asıl güvence salt-okunur SQL kullanıcısıdır). */
export function assertReadOnly(query) {
  const stripped = String(query ?? '')
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
    .trim()
    .replace(/;\s*$/, '');
  if (!stripped) throw new HttpError(400, 'Sorgu boş.');
  if (!/^(select|with)\b/i.test(stripped)) throw new HttpError(400, 'Sorgu SELECT veya WITH ile başlamalı.');
  if (stripped.includes(';')) throw new HttpError(400, 'Sorguda yalnızca tek bir SELECT olabilir.');
  const m = stripped.match(FORBIDDEN);
  if (m) throw new HttpError(400, `Sorguda izin verilmeyen ifade var: ${m[0].toUpperCase()}. Yalnızca okuma (SELECT) sorguları çalıştırılabilir.`);
  return stripped;
}

/** Okuma sorgusu çalıştırır. ETA kullanıcılarını kilitlememek için READ UNCOMMITTED kullanılır. */
export async function runSelect(pool, query, params = {}) {
  const safe = assertReadOnly(query);
  const request = pool.request();
  for (const [name, value] of Object.entries(params)) {
    if (value instanceof Date) request.input(name, sql.DateTime, value);
    else request.input(name, value);
  }
  try {
    const result = await request.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;\n${safe}`);
    return result.recordset ?? [];
  } catch (err) {
    throw new HttpError(400, `ETA sorgusu çalışmadı: ${err.message}`);
  }
}

/** Kurulumda gerçek tablo/sütun adlarını bulmak için şema inceleme işlemleri. */
export async function explore(eta, action, args = {}) {
  if (action === 'veritabanlari') {
    return withEta(
      eta,
      async (pool) => (await pool.request().query('SELECT name AS ad, create_date AS olusturma FROM sys.databases WHERE database_id > 4 ORDER BY name')).recordset,
      { database: 'master' },
    );
  }
  if (!eta.veritabani) throw new HttpError(400, 'Önce veritabanı adını seçin.');
  return withEta(eta, async (pool) => {
    if (action === 'tablolar') {
      const r = await pool.request().input('filtre', sql.NVarChar, `%${args.filtre ?? ''}%`).query(`
        SELECT s.name AS sema, t.name AS tablo, SUM(p.rows) AS satir
        FROM sys.tables t
        JOIN sys.schemas s ON s.schema_id = t.schema_id
        JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0, 1)
        WHERE t.name LIKE @filtre
        GROUP BY s.name, t.name
        ORDER BY t.name`);
      return r.recordset;
    }
    const table = await resolveTable(pool, args.sema, args.tablo);
    if (action === 'sutunlar') {
      const r = await pool
        .request()
        .input('sema', sql.NVarChar, table.sema)
        .input('tablo', sql.NVarChar, table.tablo)
        .query(`SELECT COLUMN_NAME AS sutun, DATA_TYPE AS tip, CHARACTER_MAXIMUM_LENGTH AS uzunluk
                FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @sema AND TABLE_NAME = @tablo
                ORDER BY ORDINAL_POSITION`);
      return r.recordset;
    }
    if (action === 'onizle') {
      const q = (s) => `[${s.replace(/]/g, ']]')}]`;
      const r = await pool
        .request()
        .query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SELECT TOP (20) * FROM ${q(table.sema)}.${q(table.tablo)}`);
      return r.recordset;
    }
    throw new HttpError(400, 'Bilinmeyen inceleme işlemi.');
  });
}

async function resolveTable(pool, sema, tablo) {
  const r = await pool
    .request()
    .input('sema', sql.NVarChar, sema || 'dbo')
    .input('tablo', sql.NVarChar, String(tablo ?? ''))
    .query('SELECT TABLE_SCHEMA AS sema, TABLE_NAME AS tablo FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = @sema AND TABLE_NAME = @tablo');
  if (!r.recordset.length) throw new HttpError(404, 'Tablo bulunamadı.');
  return r.recordset[0];
}
