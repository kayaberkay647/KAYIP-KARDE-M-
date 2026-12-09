import { Router } from 'express';
import {
  PERMISSIONS,
  ROLES,
  checkLoginThrottle,
  clearLoginFailures,
  clearSessionCookie,
  createSession,
  hashPassword,
  publicUser,
  recordLoginFailure,
  requireAuth,
  requirePerm,
  resolvePermissions,
  setSessionCookie,
  validatePassword,
  verifyPassword,
} from '../auth.js';
import { HttpError, now, requireText, toBool } from '../util.js';

export default function authRoutes({ db, appInfo }) {
  const r = Router();

  r.get('/durum', (req, res) => {
    const userCount = db.get('SELECT COUNT(*) AS n FROM users').n;
    res.json({ ...appInfo, kurulumGerekli: userCount === 0, kullanici: req.user ?? null, guvenli: req.secure });
  });

  // İlk açılış: yönetici hesabını oluştur (yalnızca hiç kullanıcı yokken)
  r.post('/kurulum', (req, res) => {
    const user = db.tx(() => {
      if (db.get('SELECT COUNT(*) AS n FROM users').n > 0) throw new HttpError(409, 'Kurulum zaten yapılmış.');
      const username = requireText(req.body.kullaniciAdi, 'Kullanıcı adı', { max: 50 });
      const fullName = requireText(req.body.adSoyad, 'Ad soyad', { max: 100 });
      validatePassword(req.body.sifre);
      const id = Number(
        db.run(
          "INSERT INTO users (username, full_name, password_hash, role, permissions, created_at) VALUES (?, ?, ?, 'yonetici', '[]', ?)",
          username,
          fullName,
          hashPassword(req.body.sifre),
          now(),
        ).lastInsertRowid,
      );
      return db.get('SELECT * FROM users WHERE id = ?', id);
    });
    const { token, expires } = createSession(db, user.id, req.headers['user-agent']);
    setSessionCookie(req, res, token, expires);
    res.json({ kullanici: publicUser(user) });
  });

  r.post('/giris', (req, res) => {
    const username = String(req.body.kullaniciAdi ?? '').trim();
    const key = `${username.toLowerCase()}|${req.ip}`;
    checkLoginThrottle(key);
    const user = db.get('SELECT * FROM users WHERE username = ?', username);
    if (!user || !user.active || !verifyPassword(String(req.body.sifre ?? ''), user.password_hash)) {
      recordLoginFailure(key);
      throw new HttpError(401, 'Kullanıcı adı veya şifre hatalı.');
    }
    clearLoginFailures(key);
    db.run('UPDATE users SET last_login_at = ? WHERE id = ?', now(), user.id);
    db.run('DELETE FROM sessions WHERE expires_at < ?', now());
    const { token, expires } = createSession(db, user.id, req.headers['user-agent']);
    setSessionCookie(req, res, token, expires);
    res.json({ kullanici: publicUser(user) });
  });

  r.post('/cikis', (req, res) => {
    if (req.sessionHash) db.run('DELETE FROM sessions WHERE token_hash = ?', req.sessionHash);
    clearSessionCookie(res);
    res.json({ tamam: true });
  });

  r.get('/ben', requireAuth, (req, res) => res.json({ kullanici: req.user }));

  r.post('/ben/sifre', requireAuth, (req, res) => {
    const row = db.get('SELECT * FROM users WHERE id = ?', req.user.id);
    if (!verifyPassword(String(req.body.eskiSifre ?? ''), row.password_hash)) throw new HttpError(400, 'Mevcut şifre hatalı.');
    validatePassword(req.body.yeniSifre);
    db.run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(req.body.yeniSifre), row.id);
    // Diğer cihazlardaki oturumları kapat
    db.run('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?', row.id, req.sessionHash);
    res.json({ tamam: true });
  });

  // ---- Kullanıcı yönetimi (yalnızca yönetim yetkisi) ----
  const admin = requirePerm('yonetim');

  r.get('/yetkiler', requireAuth, (_req, res) => {
    res.json({
      yetkiler: PERMISSIONS,
      roller: Object.entries(ROLES).map(([key, v]) => ({ key, label: v.label, yetkiler: resolvePermissions(key, []) })),
    });
  });

  r.get('/kullanicilar', admin, (_req, res) => {
    res.json({ kullanicilar: db.all('SELECT * FROM users ORDER BY active DESC, full_name COLLATE NOCASE').map(publicUser) });
  });

  function readUserBody(body) {
    const role = String(body.rol ?? '');
    if (!ROLES[role]) throw new HttpError(400, 'Geçersiz rol.');
    const perms = role === 'ozel' ? resolvePermissions('ozel', body.yetkiler) : [];
    return { role, perms };
  }

  const activeAdminCount = () =>
    db.all("SELECT role, permissions FROM users WHERE active = 1").filter((u) => resolvePermissions(u.role, JSON.parse(u.permissions)).includes('yonetim')).length;

  r.post('/kullanicilar', admin, (req, res) => {
    const username = requireText(req.body.kullaniciAdi, 'Kullanıcı adı', { max: 50 });
    if (!/^[\p{L}\p{N}._-]+$/u.test(username)) throw new HttpError(400, 'Kullanıcı adında boşluk ve özel karakter olmamalı.');
    const fullName = requireText(req.body.adSoyad, 'Ad soyad', { max: 100 });
    validatePassword(req.body.sifre);
    const { role, perms } = readUserBody(req.body);
    if (db.get('SELECT id FROM users WHERE username = ?', username)) throw new HttpError(409, 'Bu kullanıcı adı zaten var.');
    const id = Number(
      db.run(
        'INSERT INTO users (username, full_name, password_hash, role, permissions, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        username,
        fullName,
        hashPassword(req.body.sifre),
        role,
        JSON.stringify(perms),
        now(),
      ).lastInsertRowid,
    );
    res.json({ kullanici: publicUser(db.get('SELECT * FROM users WHERE id = ?', id)) });
  });

  r.put('/kullanicilar/:id', admin, (req, res) => {
    const id = Number(req.params.id);
    const result = db.tx(() => {
      const row = db.get('SELECT * FROM users WHERE id = ?', id);
      if (!row) throw new HttpError(404, 'Kullanıcı bulunamadı.');
      const fullName = requireText(req.body.adSoyad ?? row.full_name, 'Ad soyad', { max: 100 });
      const { role, perms } = readUserBody({ rol: req.body.rol ?? row.role, yetkiler: req.body.yetkiler ?? JSON.parse(row.permissions) });
      const active = req.body.aktif === undefined ? !!row.active : toBool(req.body.aktif);
      db.run('UPDATE users SET full_name = ?, role = ?, permissions = ?, active = ? WHERE id = ?', fullName, role, JSON.stringify(perms), active, id);
      if (activeAdminCount() === 0) throw new HttpError(409, 'En az bir aktif yönetici kalmalı.');
      if (!active) db.run('DELETE FROM sessions WHERE user_id = ?', id);
      return db.get('SELECT * FROM users WHERE id = ?', id);
    });
    res.json({ kullanici: publicUser(result) });
  });

  r.post('/kullanicilar/:id/sifre', admin, (req, res) => {
    const id = Number(req.params.id);
    if (!db.get('SELECT id FROM users WHERE id = ?', id)) throw new HttpError(404, 'Kullanıcı bulunamadı.');
    validatePassword(req.body.sifre);
    db.run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(req.body.sifre), id);
    db.run('DELETE FROM sessions WHERE user_id = ?', id);
    res.json({ tamam: true });
  });

  return r;
}
