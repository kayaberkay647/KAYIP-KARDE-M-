import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { computeNewPrice, roundPrice } from '../server/routes/prices.js';
import { createProduct, setupAdmin, startServer } from './helpers.js';

let srv;
let admin;
before(async () => {
  srv = await startServer();
  admin = await setupAdmin(srv);
});
after(() => srv.close());

test('fiyat yuvarlama', () => {
  assert.equal(roundPrice(12.344, 'yok'), 12.34);
  assert.equal(roundPrice(12.3, '0.25'), 12.25);
  assert.equal(roundPrice(12.4, '0.5'), 12.5);
  assert.equal(roundPrice(12.4, '1'), 12);
  assert.equal(roundPrice(47.2, '5'), 45);
  assert.equal(roundPrice(47.2, '90'), 47.9);
  assert.equal(roundPrice(47.95, '90'), 48.9);
  assert.equal(roundPrice(47.99, '99'), 47.99);
  assert.equal(roundPrice(48, '99'), 48.99);
});

test('fiyat hesaplama işlemleri', () => {
  const p = { retail_price: 100, wholesale_price: 80, purchase_price: 50 };
  assert.equal(computeNewPrice(p, 'retail_price', 'yuzde_artir', 10), 110.00000000000001);
  assert.equal(computeNewPrice(p, 'retail_price', 'yuzde_azalt', 10), 90);
  assert.equal(computeNewPrice(p, 'retail_price', 'tutar_ekle', 5), 105);
  assert.equal(computeNewPrice(p, 'retail_price', 'sabit', 42), 42);
  assert.equal(computeNewPrice(p, 'retail_price', 'alisa_gore_kar', 60), 80);
  assert.equal(computeNewPrice(p, 'wholesale_price', 'perakendeden_indirim', 25), 75);
  assert.equal(computeNewPrice({ retail_price: null }, 'retail_price', 'yuzde_artir', 10), null);
});

test('toplu fiyat: önizleme bir şey değiştirmez, uygula değiştirir ve geçmişe yazar', async () => {
  const a = await createProduct(admin, { ad: 'Kova A', kategori: 'Temizlik', perakende: 100, alis: 50 });
  const b = await createProduct(admin, { ad: 'Kova B', kategori: 'Temizlik', perakende: 41.2, alis: 30 });
  const c = await createProduct(admin, { ad: 'Saksı', kategori: 'Bahçe', perakende: 20, alis: 10 });
  const body = { filtre: { kategori: 'Temizlik' }, alan: 'perakende', islem: 'yuzde_artir', deger: '10', yuvarlama: '90' };

  const pre = await admin.ok('POST', '/fiyatlar/toplu/onizleme', body);
  assert.equal(pre.ozet.toplam, 2);
  const yeni = Object.fromEntries(pre.satirlar.map((r) => [r.urunId, r.yeni]));
  assert.equal(yeni[a.id], 110.9);
  assert.equal(yeni[b.id], 45.9);
  assert.equal((await admin.ok('GET', `/urunler/${a.id}`)).urun.perakende, 100, 'önizleme kaydetmez');

  const res = await admin.ok('POST', '/fiyatlar/toplu/uygula', body);
  assert.equal(res.guncellenen, 2);
  const detay = await admin.ok('GET', `/urunler/${a.id}`);
  assert.equal(detay.urun.perakende, 110.9);
  assert.equal(detay.fiyatGecmisi[0].eski, 100);
  assert.equal(detay.fiyatGecmisi[0].yeni, 110.9);
  assert.equal(detay.fiyatGecmisi[0].kaynak, 'toplu');
  assert.equal((await admin.ok('GET', `/urunler/${c.id}`)).urun.perakende, 20, 'başka kategori etkilenmez');

  const gecmis = await admin.ok('GET', '/fiyat-gecmisi?gun=1');
  assert.ok(gecmis.gecmis.filter((g) => g.kaynak === "toplu").length >= 2);
});

test('toplu fiyat: alışa göre kâr ve geçersiz birleşimler', async () => {
  const p = await createProduct(admin, { ad: 'Bidon', kategori: 'Ambalaj', perakende: 10, alis: 40 });
  const body = { filtre: { arama: 'bidon' }, alan: 'perakende', islem: 'alisa_gore_kar', deger: 50, yuvarlama: '1' };
  await admin.ok('POST', '/fiyatlar/toplu/uygula', body);
  assert.equal((await admin.ok('GET', `/urunler/${p.id}`)).urun.perakende, 60);

  assert.equal((await admin.post('/fiyatlar/toplu/onizleme', { alan: 'alis', islem: 'alisa_gore_kar', deger: 10 })).status, 400);
  assert.equal((await admin.post('/fiyatlar/toplu/onizleme', { alan: 'perakende', islem: 'perakendeden_indirim', deger: 10 })).status, 400);
  assert.equal((await admin.post('/fiyatlar/toplu/onizleme', { alan: 'perakende', islem: 'yuzde_artir' })).status, 400, 'değer zorunlu');
  assert.equal((await admin.post('/fiyatlar/toplu/onizleme', { alan: 'perakende', islem: 'tutar_cikar', deger: -5 })).status, 400);

  // Fiyat eksiye düşmez
  await admin.ok('POST', '/fiyatlar/toplu/uygula', { filtre: { arama: 'bidon' }, alan: 'perakende', islem: 'tutar_cikar', deger: 1000 });
  assert.equal((await admin.ok('GET', `/urunler/${p.id}`)).urun.perakende, 0);
});

test('fiyat kontrol: zarar, düşük kâr, toptan > perakende, alış artışı yakalanır', async () => {
  const zarar = await createProduct(admin, { ad: 'Zararlı', perakende: 45, toptan: 40, alis: 50 });
  const dusuk = await createProduct(admin, { ad: 'Düşük kârlı', perakende: 52, toptan: 51, alis: 50 });
  const ters = await createProduct(admin, { ad: 'Ters fiyat', perakende: 70, toptan: 90, alis: 40 });
  const artan = await createProduct(admin, { ad: 'Alışı artan', perakende: 100, toptan: 90, alis: 50 });
  await admin.ok('PUT', `/urunler/${artan.id}`, { alis: 60 });
  const fiyatsiz = await createProduct(admin, { ad: 'Fiyatsız', perakende: null, toptan: null, alis: 10 });

  const r = await admin.ok('GET', '/fiyat-kontrol');
  const types = (id) => r.sorunlar.filter((s) => s.urunId === id).map((s) => s.tur).sort();
  assert.deepEqual(types(zarar.id), ['zarar', 'zarar']);
  assert.deepEqual(types(dusuk.id), ['dusuk_kar']);
  assert.deepEqual(types(ters.id), ['toptan_yuksek']);
  assert.deepEqual(types(artan.id), ['alis_artti']);
  assert.deepEqual(types(fiyatsiz.id), ['fiyatsiz']);
  assert.match(r.sorunlar.find((s) => s.urunId === zarar.id).aciklama, /%-10/);

  // Satış fiyatı da güncellenince "alış arttı" uyarısı kalkar
  await admin.ok('PUT', `/urunler/${artan.id}`, { perakende: 120 });
  const r2 = await admin.ok('GET', '/fiyat-kontrol');
  assert.ok(!r2.sorunlar.some((s) => s.urunId === artan.id));
});
