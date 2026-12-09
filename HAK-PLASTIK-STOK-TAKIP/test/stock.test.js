import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createProduct, setupAdmin, startServer, stockOf } from './helpers.js';

let srv;
let admin;
before(async () => {
  srv = await startServer();
  admin = await setupAdmin(srv);
});
after(() => srv.close());

test('ürün kartı: otomatik kod, barkod, kademe, açılış stoku', async () => {
  const p = await createProduct(admin, { ad: 'Leğen 40 cm', barkodlar: ['8690000000011', '8690000000028'], kademeler: [{ min: 12, fiyat: 75 }], acilisStok: 30, kritik: 5 });
  assert.match(p.kod, /^HP\d{5}$/);
  assert.deepEqual(p.barkodlar.sort(), ['8690000000011', '8690000000028']);
  assert.equal(p.toplamStok, 30);
  assert.equal(p.kademeler[0].fiyat, 75);

  const dup = await admin.post('/urunler', { ad: 'Başka', barkodlar: ['8690000000011'] });
  assert.equal(dup.status, 409, 'aynı barkod iki üründe olamaz');
  const dupCode = await admin.post('/urunler', { ad: 'Başka', kod: p.kod });
  assert.equal(dupCode.status, 409);
  assert.equal((await admin.post('/urunler', { ad: '' })).status, 400);

  // Türkçe sayı biçimi kabul edilir
  const q = await createProduct(admin, { ad: 'Sepet', perakende: '1.234,50', alis: '600,25' });
  assert.equal(q.perakende, 1234.5);
  assert.equal(q.alis, 600.25);
});

test('giriş, satış, iade, fire ve depo transferi stoğu doğru değiştirir', async () => {
  const p = await createProduct(admin, { ad: 'Kova 10 Lt' });
  const depo2 = (await admin.ok('POST', '/depolar', { kod: 'ARKA', ad: 'Arka Depo' })).depo;
  await admin.ok('POST', '/hareketler', { tur: 'giris', urunId: p.id, depoId: 1, miktar: 100, birimFiyat: 40 });
  await admin.ok('POST', '/hareketler', { tur: 'satis', urunId: p.id, depoId: 1, miktar: 7, birimFiyat: 79 });
  await admin.ok('POST', '/hareketler', { tur: 'iade', urunId: p.id, depoId: 1, miktar: 2 });
  await admin.ok('POST', '/hareketler', { tur: 'fire', urunId: p.id, depoId: 1, miktar: 1 });
  await admin.ok('POST', '/hareketler', { tur: 'transfer', urunId: p.id, depoId: 1, hedefDepoId: depo2.id, miktar: 20 });
  const s = await stockOf(admin, p.id);
  assert.equal(s[1], 74);
  assert.equal(s[depo2.id], 20);

  assert.equal((await admin.post('/hareketler', { tur: 'transfer', urunId: p.id, depoId: 1, hedefDepoId: 1, miktar: 1 })).status, 400);
  assert.equal((await admin.post('/hareketler', { tur: 'giris', urunId: p.id, depoId: 1, miktar: 0 })).status, 400);
  assert.equal((await admin.post('/hareketler', { tur: 'sayim', urunId: p.id, depoId: 1, miktar: 5 })).status, 400, 'iç tür dışarıdan kullanılamaz');

  const list = await admin.ok('GET', `/hareketler?urunId=${p.id}&depoId=${depo2.id}`);
  assert.equal(list.hareketler.length, 1);
  assert.equal(list.hareketler[0].tur, 'transfer_giris');
});

test('stok eksiye düşmesi ayarla engellenebilir', async () => {
  const p = await createProduct(admin, { ad: 'Tabure', acilisStok: 3 });
  await admin.ok('PUT', '/ayarlar', { negatifStok: false });
  const r = await admin.post('/hareketler', { tur: 'satis', urunId: p.id, depoId: 1, miktar: 5 });
  assert.equal(r.status, 409);
  assert.match(r.data.hata, /stok/i);
  await admin.ok('PUT', '/ayarlar', { negatifStok: true });
  await admin.ok('POST', '/hareketler', { tur: 'satis', urunId: p.id, depoId: 1, miktar: 5 });
  assert.equal((await stockOf(admin, p.id))[1], -2);
});

test('çevrimdışı kuyruk: aynı işlem iki kez gönderilse de bir kez işlenir', async () => {
  const p = await createProduct(admin, { ad: 'Saksı', acilisStok: 50 });
  const islemler = [
    { uid: 'cihaz1-a', tur: 'satis', urunId: p.id, depoId: 1, miktar: 4 },
    { uid: 'cihaz1-b', tur: 'satis', urunId: p.id, depoId: 1, miktar: 6 },
    { uid: 'cihaz1-c', tur: 'satis', urunId: 999999, depoId: 1, miktar: 1 },
  ];
  const first = await admin.ok('POST', '/hareketler/toplu', { islemler });
  assert.deepEqual(first.sonuclar.map((s) => s.tamam), [true, true, false]);
  assert.equal(first.sonuclar[2].kalici, true, 'bulunmayan ürün kalıcı hatadır, tekrar denenmez');
  // Bağlantı koptu, cevap gelmedi sanılıp tekrar gönderildi:
  const second = await admin.ok('POST', '/hareketler/toplu', { islemler: islemler.slice(0, 2) });
  assert.ok(second.sonuclar.every((s) => s.tamam && s.tekrar));
  assert.equal((await stockOf(admin, p.id))[1], 40);

  // Transfer de tekrar edilmez
  const depo = (await admin.ok('POST', '/depolar', { kod: 'DIS', ad: 'Dış Depo' })).depo;
  const t = { uid: 'cihaz1-t', tur: 'transfer', urunId: p.id, depoId: 1, hedefDepoId: depo.id, miktar: 10 };
  await admin.ok('POST', '/hareketler/toplu', { islemler: [t] });
  await admin.ok('POST', '/hareketler/toplu', { islemler: [t] });
  const s = await stockOf(admin, p.id);
  assert.equal(s[1], 30);
  assert.equal(s[depo.id], 10);
});

test('sayım: girişler toplanır, düzeltilir, kapanışta farklar stoğa işlenir', async () => {
  const depo = (await admin.ok('POST', '/depolar', { kod: 'SAY', ad: 'Sayım Deposu' })).depo;
  const a = await createProduct(admin, { ad: 'Sayım A', acilisStok: 10, depoId: depo.id });
  const b = await createProduct(admin, { ad: 'Sayım B', acilisStok: 8, depoId: depo.id });
  const c = await createProduct(admin, { ad: 'Sayım C', acilisStok: 5, depoId: depo.id });
  const d = await createProduct(admin, { ad: 'Sayım D (Merkez Depo)', acilisStok: 9 });

  const sayim = (await admin.ok('POST', '/sayimlar', { ad: 'Yıl sonu', depoId: depo.id })).sayim;
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: a.id, miktar: 4 });
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: a.id, miktar: 3 });
  // Telefon çevrimdışıyken biriken girişler; biri iki kez gönderiliyor
  const toplu = [
    { uid: 's-1', sayimId: sayim.id, urunId: b.id, miktar: 5 },
    { uid: 's-2', sayimId: sayim.id, urunId: b.id, miktar: 3 },
  ];
  await admin.ok('POST', '/sayim-girisleri/toplu', { islemler: toplu });
  await admin.ok('POST', '/sayim-girisleri/toplu', { islemler: toplu });
  // A'nın sayısı yanlış girildi, 9 olarak düzeltildi
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: a.id, miktar: 9, mod: 'ayarla' });

  const detay = await admin.ok('GET', `/sayimlar/${sayim.id}`);
  const byId = Object.fromEntries(detay.kalemler.map((k) => [k.urunId, k]));
  assert.equal(byId[a.id].sayilan, 9);
  assert.equal(byId[a.id].fark, -1);
  assert.equal(byId[b.id].sayilan, 8);
  assert.equal(byId[b.id].fark, 0);
  assert.equal(byId[c.id], undefined);

  const sonuc = await admin.ok('POST', `/sayimlar/${sayim.id}/kapat`, { uygula: true, sayilmayanlariSifirla: true });
  assert.equal(sonuc.kalem, 3);
  assert.equal(sonuc.farkli, 2, 'A eksik, C sayılmadı (sıfır)');
  assert.equal(sonuc.islenen, 2);
  assert.equal((await stockOf(admin, a.id))[depo.id], 9);
  assert.equal((await stockOf(admin, b.id))[depo.id], 8);
  assert.equal((await stockOf(admin, c.id))[depo.id], 0);
  assert.equal((await stockOf(admin, d.id))[1], 9, 'başka depodaki stok etkilenmez');

  assert.equal((await admin.post(`/sayimlar/${sayim.id}/giris`, { urunId: a.id, miktar: 1 })).status, 409, 'kapalı sayıma giriş yapılamaz');
  assert.equal((await admin.post(`/sayimlar/${sayim.id}/kapat`, {})).status, 409);
  const kapali = await admin.ok('GET', `/sayimlar/${sayim.id}`);
  assert.equal(kapali.sayim.durum, 'tamamlandi');
  assert.equal(kapali.kalemler.length, 3);
});

test('sayım farkları istenirse stoğa işlenmeden kapatılabilir', async () => {
  const a = await createProduct(admin, { ad: 'Sadece rapor', acilisStok: 10 });
  const sayim = (await admin.ok('POST', '/sayimlar', { ad: 'Kontrol', depoId: 1 })).sayim;
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: a.id, miktar: 7 });
  const sonuc = await admin.ok('POST', `/sayimlar/${sayim.id}/kapat`, { uygula: false });
  assert.equal(sonuc.farkli, 1);
  assert.equal(sonuc.islenen, 0);
  assert.equal((await stockOf(admin, a.id))[1], 10);
});

test('katalog: yalnızca değişenler gönderilir, silinen ürünlerde tam yenileme yapılır', async () => {
  const full = await admin.ok('GET', '/katalog');
  assert.equal(full.tam, true);
  const rev = full.rev;
  const p = full.urunler[0];

  const none = await admin.ok('GET', `/katalog?rev=${rev}`);
  assert.equal(none.tam, false);
  assert.equal(none.urunler.length, 0);

  await admin.ok('POST', '/hareketler', { tur: 'giris', urunId: p.id, depoId: 1, miktar: 1 });
  const delta = await admin.ok('GET', `/katalog?rev=${rev}`);
  assert.deepEqual(delta.urunler.map((u) => u.id), [p.id]);
  assert.ok(delta.rev > rev);

  await admin.ok('POST', '/ornek-veri');
  await admin.ok('DELETE', '/ornek-veri');
  const after = await admin.ok('GET', `/katalog?rev=${delta.rev}`);
  assert.equal(after.tam, true, 'örnek veriler silindi; istemci listesini tümden yenilemeli');
  assert.ok(after.urunler.every((u) => !u.kod.startsWith('ORN-')));
});

test('ürün pasife alınınca katalogdan düşer', async () => {
  const p = await createProduct(admin, { ad: 'Eski Model' });
  const before = (await admin.ok('GET', '/katalog')).rev;
  await admin.ok('PUT', `/urunler/${p.id}`, { aktif: false });
  const delta = await admin.ok('GET', `/katalog?rev=${before}`);
  const row = delta.urunler.find((u) => u.id === p.id);
  assert.ok(row, 'değişiklik istemciye bildirilmeli');
  assert.equal(row.aktif, false);
  const full = await admin.ok('GET', '/katalog');
  assert.ok(!full.urunler.some((u) => u.id === p.id));
});
