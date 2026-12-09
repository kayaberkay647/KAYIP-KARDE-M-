// Test yardımcıları: her test dosyası geçici bir veri klasörüyle kendi sunucusunu açar.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createBackups } from '../server/backups.js';
import { Db } from '../server/db.js';

export async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hps-test-'));
  const db = new Db(path.join(dir, 'stok.db'));
  const backups = createBackups(db, path.join(dir, 'yedekler'));
  const app = createApp({
    db,
    backups,
    certs: null,
    connectionInfo: () => ({ bilgisayarAdi: 'test', http: [], https: [], sertifika: null }),
    staticDir: path.join(dir, 'dist-yok'),
    appInfo: { uygulama: 'HAK PLASTİK STOK TAKİP', surum: 'test' },
  });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    db,
    base,
    client: () => new Client(base),
    async close() {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
      db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** Çerez saklayan basit API istemcisi (tarayıcı gibi davranır). */
export class Client {
  constructor(base) {
    this.base = base;
    this.cookie = '';
  }

  async req(method, p, body, { raw, headers } = {}) {
    const h = { ...headers };
    if (this.cookie) h.cookie = this.cookie;
    let payload;
    if (raw) {
      payload = raw;
      h['content-type'] = 'application/octet-stream';
    } else if (body !== undefined) {
      payload = JSON.stringify(body);
      h['content-type'] = 'application/json';
    }
    const res = await fetch(`${this.base}/api${p}`, { method, headers: h, body: payload });
    for (const c of res.headers.getSetCookie()) {
      const pair = c.split(';')[0];
      if (pair.startsWith('hps_oturum=')) this.cookie = pair === 'hps_oturum=' ? '' : pair;
    }
    const type = res.headers.get('content-type') ?? '';
    const data = type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer());
    return { status: res.status, data, headers: res.headers };
  }

  get(p, opts) {
    return this.req('GET', p, undefined, opts);
  }
  post(p, body, opts) {
    return this.req('POST', p, body ?? {}, opts);
  }
  put(p, body, opts) {
    return this.req('PUT', p, body, opts);
  }
  del(p, opts) {
    return this.req('DELETE', p, undefined, opts);
  }

  /** Başarılı olması gereken istek; değilse açıklayıcı hata fırlatır. */
  async ok(method, p, body, opts) {
    const r = await this.req(method, p, body, opts);
    if (r.status !== 200) throw new Error(`${method} ${p} -> ${r.status}: ${JSON.stringify(r.data)}`);
    return r.data;
  }
}

export async function setupAdmin(srv) {
  const admin = srv.client();
  await admin.ok('POST', '/kurulum', { adSoyad: 'Dükkan Sahibi', kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  return admin;
}

export async function addUser(srv, admin, kullaniciAdi, rol, yetkiler = []) {
  await admin.ok('POST', '/kullanicilar', { adSoyad: kullaniciAdi, kullaniciAdi, sifre: 'sifre123', rol, yetkiler });
  const c = srv.client();
  await c.ok('POST', '/giris', { kullaniciAdi, sifre: 'sifre123' });
  return c;
}

export async function createProduct(admin, fields = {}) {
  const r = await admin.ok('POST', '/urunler', { ad: 'Test Ürünü', perakende: 100, toptan: 80, alis: 50, ...fields });
  return r.urun;
}

export async function stockOf(client, productId) {
  const r = await client.ok('GET', `/urunler/${productId}`);
  return r.urun.stok;
}
