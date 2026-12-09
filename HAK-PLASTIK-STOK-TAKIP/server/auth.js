// Kullanıcı girişi, oturumlar, roller ve yetkiler.
import crypto from 'node:crypto';
import { HttpError, now } from './util.js';

export const PERMISSIONS = [
  { key: 'alis_fiyati_gor', label: 'Alış fiyatını ve kârı görebilir' },
  { key: 'toptan_fiyat_gor', label: 'Toptan fiyatları görebilir' },
  { key: 'fiyat_degistir', label: 'Fiyat değiştirebilir (toplu güncelleme dahil)' },
  { key: 'urun_duzenle', label: 'Ürün ekleyip düzenleyebilir' },
  { key: 'stok_hareket', label: 'Stok girişi / çıkışı / transfer yapabilir' },
  { key: 'sayim', label: 'Stok sayımı yapabilir' },
  { key: 'rapor', label: 'Raporları görebilir' },
  { key: 'excel', label: 'Excel ile içe / dışa aktarabilir' },
  { key: 'yonetim', label: 'Yönetim: kullanıcılar, ETA bağlantısı, ayarlar, yedekler' },
];
const ALL = PERMISSIONS.map((p) => p.key);

export const ROLES = {
  yonetici: { label: 'Yönetici', permissions: ALL },
  depo: { label: 'Depo / Stok Sorumlusu', permissions: ['toptan_fiyat_gor', 'urun_duzenle', 'stok_hareket', 'sayim', 'rapor', 'excel'] },
  satis: { label: 'Satış Personeli', permissions: ['toptan_fiyat_gor', 'stok_hareket'] },
  ozel: { label: 'Özel (elle seçilen yetkiler)', permissions: [] },
};

export function resolvePermissions(role, custom) {
  if (role === 'yonetici') return [...ALL];
  if (role === 'ozel') return (Array.isArray(custom) ? custom : []).filter((p) => ALL.includes(p));
  return [...(ROLES[role]?.permissions ?? [])];
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  const [kind, saltB64, hashB64] = String(stored).split('$');
  if (kind !== 'scrypt' || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(actual, expected);
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 6) throw new HttpError(400, 'Şifre en az 6 karakter olmalı.');
  if (password.length > 200) throw new HttpError(400, 'Şifre çok uzun.');
}

const COOKIE = 'hps_oturum';
const SESSION_DAYS = 30;
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

export function createSession(db, userId, userAgent) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString();
  db.run(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)',
    sha256(token),
    userId,
    now(),
    expires,
    String(userAgent ?? '').slice(0, 300),
  );
  return { token, expires };
}

export function setSessionCookie(req, res, token, expires) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: req.secure,
    expires: new Date(expires),
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

export function publicUser(row) {
  const permissions = resolvePermissions(row.role, JSON.parse(row.permissions || '[]'));
  return {
    id: row.id,
    kullaniciAdi: row.username,
    adSoyad: row.full_name,
    rol: row.role,
    rolAdi: ROLES[row.role]?.label ?? row.role,
    yetkiler: permissions,
    aktif: !!row.active,
    sonGiris: row.last_login_at,
    olusturma: row.created_at,
  };
}

/** Oturumu çerezden okur; geçerliyse req.user'ı doldurur. Oturum her kullanımda uzatılır. */
export function sessionMiddleware(db) {
  return (req, _res, next) => {
    const token = readCookie(req, COOKIE);
    if (token) {
      const hash = sha256(token);
      const row = db.get(
        `SELECT u.*, s.expires_at AS s_expires FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?`,
        hash,
      );
      if (row && row.active && row.s_expires > now()) {
        req.user = publicUser(row);
        req.sessionHash = hash;
        // Son 1 günden eskiyse süreyi uzat (her istekte yazmamak için)
        const renewAfter = new Date(Date.now() + (SESSION_DAYS - 1) * 86400_000).toISOString();
        if (row.s_expires < renewAfter) {
          db.run('UPDATE sessions SET expires_at = ? WHERE token_hash = ?', new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString(), hash);
        }
      }
    }
    next();
  };
}

export function requireAuth(req, _res, next) {
  if (!req.user) return next(new HttpError(401, 'Oturum açmanız gerekiyor.'));
  next();
}

export const can = (user, perm) => !!user?.yetkiler.includes(perm);

export function requirePerm(...perms) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Oturum açmanız gerekiyor.'));
    if (!perms.every((p) => can(req.user, p))) return next(new HttpError(403, 'Bu işlem için yetkiniz yok.'));
    next();
  };
}

/** Basit kaba kuvvet koruması: 15 dakikada 8 hatalı denemeden sonra geçici kilit. */
const failures = new Map();
export function checkLoginThrottle(key) {
  const entry = failures.get(key);
  if (entry && entry.count >= 8 && Date.now() - entry.first < 15 * 60_000) {
    throw new HttpError(429, 'Çok fazla hatalı deneme. Lütfen 15 dakika sonra tekrar deneyin.');
  }
}
export function recordLoginFailure(key) {
  const entry = failures.get(key);
  if (!entry || Date.now() - entry.first > 15 * 60_000) failures.set(key, { count: 1, first: Date.now() });
  else entry.count++;
}
export function clearLoginFailures(key) {
  failures.delete(key);
}
