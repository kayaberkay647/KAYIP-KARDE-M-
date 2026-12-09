import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { addUser, createProduct, setupAdmin, startServer } from './helpers.js';

let srv;
before(async () => {
  srv = await startServer();
});
after(() => srv.close());

test('ilk kurulum yönetici hesabını oluşturur ve yalnızca bir kez yapılabilir', async () => {
  const anon = srv.client();
  const durum = await anon.ok('GET', '/durum');
  assert.equal(durum.kurulumGerekli, true);

  assert.equal((await anon.post('/kurulum', { adSoyad: 'A', kullaniciAdi: 'a', sifre: '123' })).status, 400, 'kısa şifre reddedilmeli');

  const admin = await setupAdmin(srv);
  const ben = await admin.ok('GET', '/ben');
  assert.equal(ben.kullanici.rol, 'yonetici');
  assert.ok(ben.kullanici.yetkiler.includes('yonetim'));

  const again = await srv.client().post('/kurulum', { adSoyad: 'B', kullaniciAdi: 'b', sifre: 'baskasi123' });
  assert.equal(again.status, 409);
  assert.equal((await srv.client().get('/durum')).data.kurulumGerekli, false);
});

test('giriş, hatalı şifre, oturum kapatma', async () => {
  const c = srv.client();
  assert.equal((await c.get('/ben')).status, 401);
  const bad = await c.post('/giris', { kullaniciAdi: 'yonetici', sifre: 'yanlis-sifre' });
  assert.equal(bad.status, 401);
  assert.match(bad.data.hata, /hatalı/);
  await c.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  assert.equal((await c.get('/ben')).status, 200);
  await c.ok('POST', '/cikis');
  assert.equal((await c.get('/ben')).status, 401);
});

test('çok fazla hatalı denemede geçici kilit', async () => {
  const c = srv.client();
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  await admin.ok('POST', '/kullanicilar', { adSoyad: 'Kilit', kullaniciAdi: 'kilit', sifre: 'dogru123', rol: 'satis' });
  let last;
  for (let i = 0; i < 9; i++) last = await c.post('/giris', { kullaniciAdi: 'kilit', sifre: 'yanlis' });
  assert.equal(last.status, 429);
  // Kilitliyken doğru şifre de kabul edilmez
  assert.equal((await c.post('/giris', { kullaniciAdi: 'kilit', sifre: 'dogru123' })).status, 429);
});

test('başka siteden gelen değiştirme isteği reddedilir (CSRF)', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const r = await admin.post('/urunler', { ad: 'Kötü' }, { headers: { origin: 'http://kotu-site.example' } });
  assert.equal(r.status, 403);
  const same = await admin.post('/urunler', { ad: 'İyi' }, { headers: { origin: srv.base } });
  assert.equal(same.status, 200);
});

test('satış personeli alış fiyatını göremez, fiyat değiştiremez, yönetime giremez', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const p = await createProduct(admin, { ad: 'Kova', alis: 40, toptan: 60, perakende: 79, kademeler: [{ min: 10, fiyat: 55 }] });
  const satis = await addUser(srv, admin, 'satis1', 'satis');

  const kat = await satis.ok('GET', '/katalog');
  const u = kat.urunler.find((x) => x.id === p.id);
  assert.equal(u.alis, undefined, 'alış fiyatı gizli olmalı');
  assert.equal(u.toptan, 60, 'toptan görünür');
  assert.equal(u.kademeler.length, 1);

  const detay = await satis.ok('GET', `/urunler/${p.id}`);
  assert.equal(detay.urun.alis, undefined);
  assert.ok(detay.fiyatGecmisi.every((h) => h.alan !== 'purchase_price'));

  assert.equal((await satis.get('/fiyat-kontrol')).status, 403);
  assert.equal((await satis.get('/kullanicilar')).status, 403);
  assert.equal((await satis.get('/eta')).status, 403);
  assert.equal((await satis.get('/yedekler')).status, 403);
  assert.equal((await satis.put(`/urunler/${p.id}`, { perakende: 1 })).status, 403);
  assert.equal((await satis.post('/urunler', { ad: 'X' })).status, 403);
  assert.equal((await satis.post('/fiyatlar/toplu/uygula', { alan: 'perakende', islem: 'sabit', deger: 1 })).status, 403);
  // Satış yapabilir
  await satis.ok('POST', '/hareketler', { tur: 'satis', urunId: p.id, depoId: 1, miktar: 1 });
  // Hareket listesinde alış fiyatı görünmez
  await admin.ok('POST', '/hareketler', { tur: 'giris', urunId: p.id, depoId: 1, miktar: 5, birimFiyat: 40 });
  const hl = await satis.ok('GET', `/hareketler?urunId=${p.id}`);
  const giris = hl.hareketler.find((m) => m.tur === 'giris');
  assert.equal(giris.birimFiyat, null);
});

test('özel rol yalnızca seçilen yetkileri alır', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const c = await addUser(srv, admin, 'sayimci', 'ozel', ['sayim', 'olmayan_yetki']);
  const ben = await c.ok('GET', '/ben');
  assert.deepEqual(ben.kullanici.yetkiler, ['sayim']);
  assert.equal((await c.post('/hareketler', { tur: 'giris', urunId: 1, depoId: 1, miktar: 1 })).status, 403);
  await c.ok('POST', '/sayimlar', { ad: 'Raf A', depoId: 1 });
});

test('son aktif yönetici pasife alınamaz veya rolü düşürülemez', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const me = (await admin.ok('GET', '/ben')).kullanici;
  assert.equal((await admin.put(`/kullanicilar/${me.id}`, { aktif: false })).status, 409);
  assert.equal((await admin.put(`/kullanicilar/${me.id}`, { rol: 'satis' })).status, 409);
  assert.equal((await admin.ok('GET', '/ben')).kullanici.rol, 'yonetici');
});

test('pasife alınan kullanıcının oturumu kapanır; şifre sıfırlama eski oturumları kapatır', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const depo = await addUser(srv, admin, 'depo1', 'depo');
  const id = (await depo.ok('GET', '/ben')).kullanici.id;
  await admin.ok('POST', `/kullanicilar/${id}/sifre`, { sifre: 'yenisifre1' });
  assert.equal((await depo.get('/ben')).status, 401);
  await depo.ok('POST', '/giris', { kullaniciAdi: 'depo1', sifre: 'yenisifre1' });
  await admin.ok('PUT', `/kullanicilar/${id}`, { aktif: false });
  assert.equal((await depo.get('/ben')).status, 401);
  assert.equal((await depo.post('/giris', { kullaniciAdi: 'depo1', sifre: 'yenisifre1' })).status, 401);
});

test('kullanıcı kendi şifresini değiştirir', async () => {
  const admin = srv.client();
  await admin.ok('POST', '/giris', { kullaniciAdi: 'yonetici', sifre: 'gizli123' });
  const c = await addUser(srv, admin, 'kendi', 'satis');
  assert.equal((await c.post('/ben/sifre', { eskiSifre: 'yanlis', yeniSifre: 'yeni12345' })).status, 400);
  await c.ok('POST', '/ben/sifre', { eskiSifre: 'sifre123', yeniSifre: 'yeni12345' });
  await srv.client().ok('POST', '/giris', { kullaniciAdi: 'kendi', sifre: 'yeni12345' });
});
