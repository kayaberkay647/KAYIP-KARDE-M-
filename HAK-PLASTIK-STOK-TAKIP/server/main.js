import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createBackups } from './backups.js';
import { ensureCertificates, lanAddresses } from './certs.js';
import { Db } from './db.js';
import { isSyncRunning, syncFromEta } from './eta/sync.js';
import { getEta } from './settings.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadConfig() {
  const file = path.join(ROOT, 'ayarlar.json');
  let cfg = {};
  if (fs.existsSync(file)) {
    try {
      cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
      console.error(`ayarlar.json okunamadı: ${err.message}`);
    }
  }
  return {
    httpPort: Number(process.env.HPS_HTTP_PORT ?? cfg.httpPort ?? 8080),
    httpsPort: Number(process.env.HPS_HTTPS_PORT ?? cfg.httpsPort ?? 8443),
    dataDir: path.resolve(ROOT, process.env.HPS_VERI ?? cfg.veriKlasoru ?? 'veri'),
  };
}

export async function start() {
  const cfg = loadConfig();
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  fs.mkdirSync(cfg.dataDir, { recursive: true });

  const db = new Db(path.join(cfg.dataDir, 'stok.db'));
  const backups = createBackups(db, path.join(cfg.dataDir, 'yedekler'));

  let certs = null;
  try {
    certs = ensureCertificates(path.join(cfg.dataDir, 'sertifika'));
  } catch (err) {
    console.error(`Güvenli bağlantı sertifikası hazırlanamadı (yalnızca http çalışacak): ${err.message}`);
  }

  const connectionInfo = () => {
    const ips = lanAddresses();
    return {
      bilgisayarAdi: os.hostname(),
      http: ips.map((ip) => `http://${ip}:${cfg.httpPort}`),
      https: certs ? ips.map((ip) => `https://${ip}:${cfg.httpsPort}`) : [],
      sertifika: certs ? '/sertifika/hak-plastik-yerel.crt' : null,
    };
  };

  const app = createApp({
    db,
    backups,
    certs,
    connectionInfo,
    staticDir: path.join(ROOT, 'dist'),
    appInfo: { uygulama: 'HAK PLASTİK STOK TAKİP', surum: pkg.version },
  });

  const listen = (server, port, label) =>
    new Promise((resolve) => {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE') console.error(`${label} portu (${port}) kullanımda. Uygulama zaten açık olabilir ya da ayarlar.json'dan başka port seçin.`);
        else console.error(`${label} başlatılamadı: ${err.message}`);
        resolve(false);
      });
      server.listen(port, '0.0.0.0', () => resolve(true));
    });

  const httpOk = await listen(http.createServer(app), cfg.httpPort, 'HTTP');
  const httpsOk = certs ? await listen(https.createServer({ key: certs.key, cert: certs.cert }, app), cfg.httpsPort, 'HTTPS') : false;
  if (!httpOk && !httpsOk) process.exit(1);

  const info = connectionInfo();
  console.log('');
  console.log('  ==============================================');
  console.log('   HAK PLASTİK STOK TAKİP çalışıyor');
  console.log('  ==============================================');
  console.log(`   Bu bilgisayardan:   http://localhost:${cfg.httpPort}`);
  for (const u of info.https) console.log(`   Telefon / tablet:   ${u}`);
  for (const u of info.http) console.log(`   Diğer bilgisayarlar: ${u}`);
  console.log(`   Veri klasörü:       ${cfg.dataDir}`);
  console.log('   Kapatmak için bu pencereyi kapatın (veya Ctrl+C).');
  console.log('');

  // Zamanlanmış işler: ETA senkronu ve günlük yedek
  let lastEtaAttempt = 0;
  let lastEtaError = null;
  const tick = async () => {
    backups.autoIfDue();
    const eta = getEta(db);
    if (!eta.etkin || isSyncRunning()) return;
    if (Date.now() - lastEtaAttempt < (Number(eta.araliDakika) || 5) * 60_000) return;
    lastEtaAttempt = Date.now();
    const stamp = () => new Date().toLocaleString('tr-TR');
    try {
      const r = await syncFromEta(db);
      // Günlük dosyası şişmesin: yalnızca bir şey değiştiyse ya da hatadan sonra düzeldiyse yazılır.
      if (r.yeni || r.guncellenen || r.pasif || r.stokDegisen || lastEtaError) console.log(`[${stamp()}] ETA senkronu: ${r.mesaj}`);
      lastEtaError = null;
    } catch (err) {
      if (err.message !== lastEtaError) console.error(`[${stamp()}] ETA senkronu başarısız: ${err.message}`);
      lastEtaError = err.message;
    }
  };
  setTimeout(tick, 5_000);
  setInterval(tick, 30_000);

  const shutdown = () => {
    try {
      db.close();
    } catch {
      /* kapanırken */
    }
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
