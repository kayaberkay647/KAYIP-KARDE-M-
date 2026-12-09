// Otomatik ve elle veritabanı yedekleri (SQLite VACUUM INTO ile tutarlı kopya).
import fs from 'node:fs';
import path from 'node:path';

const KEEP = 30;

export function createBackups(db, dir) {
  fs.mkdirSync(dir, { recursive: true });

  function list() {
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.db'))
      .map((f) => {
        const st = fs.statSync(path.join(dir, f));
        return { ad: f, boyut: st.size, tarih: st.mtime.toISOString() };
      })
      .sort((a, b) => b.tarih.localeCompare(a.tarih));
  }

  function create(kind = 'otomatik') {
    const stamp = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    const name = `stok-${stamp}-${kind}.db`;
    const file = path.join(dir, name);
    if (fs.existsSync(file)) fs.unlinkSync(file);
    db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
    // Eski otomatik yedekleri temizle
    const autos = list().filter((b) => b.ad.endsWith('-otomatik.db'));
    for (const old of autos.slice(KEEP)) fs.unlinkSync(path.join(dir, old.ad));
    const st = fs.statSync(file);
    return { ad: name, boyut: st.size, tarih: st.mtime.toISOString() };
  }

  /** Son otomatik yedek 20 saatten eskiyse yeni yedek alır. */
  function autoIfDue() {
    const last = list().find((b) => b.ad.endsWith('-otomatik.db'));
    if (!last || Date.now() - new Date(last.tarih).getTime() > 20 * 3600_000) {
      try {
        return create('otomatik');
      } catch (err) {
        console.error('Otomatik yedek alınamadı:', err.message);
      }
    }
    return null;
  }

  return { dir, list, create, autoIfDue };
}
