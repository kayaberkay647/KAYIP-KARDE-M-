// Express uygulaması (testlerde de bu fonksiyon kullanılır).
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { sessionMiddleware } from './auth.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import excelRoutes from './routes/excel.js';
import priceRoutes from './routes/prices.js';
import productRoutes from './routes/products.js';
import reportRoutes from './routes/reports.js';
import stockRoutes from './routes/stock.js';
import { HttpError } from './util.js';

export function createApp(ctx) {
  const { db, staticDir, certs } = ctx;
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });

  // Başka bir siteden gelen değiştirme isteklerini reddet (CSRF koruması)
  app.use('/api', (req, _res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin) {
      try {
        if (new URL(origin).host !== req.headers.host) return next(new HttpError(403, 'Geçersiz istek kaynağı.'));
      } catch {
        return next(new HttpError(403, 'Geçersiz istek kaynağı.'));
      }
    }
    next();
  });

  app.use('/api', express.json({ limit: '5mb' }));
  app.use(sessionMiddleware(db));

  const api = express.Router();
  api.use(authRoutes(ctx));
  api.use(productRoutes(ctx));
  api.use(stockRoutes(ctx));
  api.use(priceRoutes(ctx));
  api.use(reportRoutes(ctx));
  api.use(excelRoutes(ctx));
  api.use(adminRoutes(ctx));
  app.use('/api', api);
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Bulunamadı.')));

  // Telefonlara yüklenecek yerel sertifika
  app.get('/sertifika/hak-plastik-yerel.crt', (_req, res) => {
    if (!certs) throw new HttpError(404, 'Sertifika yok.');
    res.setHeader('Content-Type', 'application/x-x509-ca-cert');
    res.setHeader('Content-Disposition', 'attachment; filename="hak-plastik-yerel.crt"');
    res.send(certs.caDer);
  });
  app.get('/sertifika/hak-plastik-yerel.pem', (_req, res) => {
    if (!certs) throw new HttpError(404, 'Sertifika yok.');
    res.setHeader('Content-Type', 'application/x-pem-file');
    res.setHeader('Content-Disposition', 'attachment; filename="hak-plastik-yerel.pem"');
    res.send(certs.caPem);
  });

  // Ekranlar (derlenmiş React uygulaması)
  const indexFile = path.join(staticDir, 'index.html');
  app.use('/assets', express.static(path.join(staticDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  app.use(
    express.static(staticDir, {
      index: false,
      setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache'),
    }),
  );
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!fs.existsSync(indexFile)) {
      return res.status(503).type('text').send('Ekran dosyaları bulunamadı. Lütfen "npm run build" komutunu çalıştırın.');
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexFile);
  });

  // Hata yakalayıcı: her zaman Türkçe JSON mesajı döner
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    let status = err.status ?? err.statusCode ?? 500;
    let message = err.message;
    if (err.type === 'entity.parse.failed') message = 'İstek okunamadı.';
    if (err.type === 'entity.too.large') message = 'Gönderilen dosya çok büyük.';
    if (status >= 500 && !(err instanceof HttpError)) {
      console.error(err);
      message = `Beklenmeyen bir hata oluştu: ${err.message}`;
      status = 500;
    }
    if (req.path.startsWith('/api') || !req.accepts('html')) res.status(status).json({ hata: message, ...(err.extra ?? {}) });
    else res.status(status).type('text').send(message);
  });

  return app;
}
