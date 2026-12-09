// Şifre sıfırlama aracı (sunucu bilgisayarda çalıştırılır): yönetici şifresi unutulursa kullanılır.
// Kullanım: node server/sifre-sifirla.js            -> kullanıcıları listeler
//           node server/sifre-sifirla.js <kullanıcı> <yeni-şifre>
process.removeAllListeners('warning');
const fs = await import('node:fs');
const path = await import('node:path');
const { loadConfig } = await import('./main.js');
const { Db } = await import('./db.js');
const { hashPassword, validatePassword } = await import('./auth.js');

const cfg = loadConfig();
const file = path.join(cfg.dataDir, 'stok.db');
if (!fs.existsSync(file)) {
  console.error(`Veritabanı bulunamadı: ${file}`);
  process.exit(1);
}
const db = new Db(file);
const [username, password] = process.argv.slice(2);
try {
  if (!username) {
    console.log('Kullanıcılar:');
    for (const u of db.all('SELECT username, full_name, role, active FROM users ORDER BY id')) {
      console.log(`  ${u.username.padEnd(20)} ${u.full_name} (${u.role}${u.active ? '' : ', pasif'})`);
    }
    process.exit(0);
  }
  const user = db.get('SELECT * FROM users WHERE username = ?', username);
  if (!user) throw new Error(`"${username}" adında kullanıcı yok.`);
  validatePassword(password);
  db.run('UPDATE users SET password_hash = ?, active = 1 WHERE id = ?', hashPassword(password), user.id);
  db.run('DELETE FROM sessions WHERE user_id = ?', user.id);
  console.log(`"${username}" kullanıcısının şifresi değiştirildi ve hesap aktif edildi.`);
} catch (err) {
  console.error(`Hata: ${err.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
