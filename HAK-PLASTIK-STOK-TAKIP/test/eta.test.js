import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { assertReadOnly } from '../server/eta/connector.js';
import { syncFromEta } from '../server/eta/sync.js';
import { createProduct, setupAdmin, startServer, stockOf } from './helpers.js';

let srv;
let admin;
before(async () => {
  srv = await startServer();
  admin = await setupAdmin(srv);
});
after(() => srv.close());

// ETA'dan geliyormuş gibi satırlar (sütun adları büyük/küçük harf karışık olabilir)
const etaData = () => ({
  urunler: [
    { KOD: 'K001', AD: 'Kova 10 Lt', BARKOD: '8690000000101', BIRIM: 'ADET', KATEGORI: 'Temizlik', ALIS_FIYATI: 40, PERAKENDE_FIYATI: 79.9, TOPTAN_FIYATI: 60, KDV_ORANI: 20 },
    { KOD: 'K001', AD: 'Kova 10 Lt', BARKOD: '8690000000102', BIRIM: 'ADET', KATEGORI: 'Temizlik', ALIS_FIYATI: 40, PERAKENDE_FIYATI: 79.9, TOPTAN_FIYATI: 60, KDV_ORANI: 20 },
    { kod: 'L002 ', ad: 'Leğen 40 cm', barkod: null, birim: 'ADET', kategori: 'Banyo', alis_fiyati: '20,5', perakende_fiyati: '45,5', toptan_fiyati: 35, kdv_orani: 20 },
  ],
  stoklar: [
    { kod: 'K001', depo_kod: '1', depo_ad: 'ETA Merkez', miktar: 12 },
    { kod: 'K001', depo_kod: '2', depo_ad: 'ETA Şube', miktar: 3 },
    { kod: 'L002', miktar: 7 },
    { kod: 'BILINMEYEN', miktar: 1 },
  ],
  satislar: [
    { kod: 'K001', tarih: new Date(), miktar: 5, tutar: 399.5 },
    { kod: 'L002', tarih: new Date(Date.now() - 86400_000).toISOString(), miktar: 2, tutar: 91 },
  ],
});

let k001;
let l002;

test('ilk senkron: ürünler, barkodlar, fiyatlar, depo stokları ve satışlar gelir', async () => {
  // Uygulamada aynı kodla daha önce açılmış bir ürün ETA ürünüyle eşleşmeli
  const local = await createProduct(admin, { kod: 'K001', ad: 'Eski ad', acilisStok: 5 });
  srv.db.setSetting('eta', { etkin: true, sunucu: 'test', veritabani: 'test', kullanici: 'test', fiyatlarEtadan: true, stoklarEtadan: true });

  const r = await syncFromEta(srv.db, { source: async () => etaData() });
  assert.equal(r.urun, 2);
  assert.equal(r.yeni, 1);
  assert.equal(r.guncellenen, 1);
  assert.equal(r.bilinmeyenStokKodu, 1);
  assert.equal(r.depoYeni, 2);
  assert.equal(r.satisSatiri, 2);

  const kat = await admin.ok('GET', '/katalog');
  k001 = kat.urunler.find((p) => p.kod === 'K001');
  l002 = kat.urunler.find((p) => p.kod === 'L002');
  assert.equal(k001.id, local.id, 'yerel ürün ETA ürünüyle eşleşti');
  assert.equal(k001.kaynak, 'eta');
  assert.equal(k001.ad, 'Kova 10 Lt');
  assert.deepEqual(k001.barkodlar.sort(), ['8690000000101', '8690000000102']);
  assert.equal(k001.perakende, 79.9);
  assert.equal(k001.alis, 40);
  assert.equal(k001.fiyatEta, true);
  assert.equal(k001.stokEta, true);
  assert.equal(l002.perakende, 45.5, 'Türkçe ondalık virgül okunur');

  const depolar = Object.fromEntries(kat.depolar.map((d) => [d.kod, d.id]));
  assert.equal(k001.stok[depolar['1']], 12);
  assert.equal(k001.stok[depolar['2']], 3);
  assert.equal(k001.stok[depolar.MERKEZ], 0, 'ETA\'da olmayan depo stoğu sıfırlanır');
  assert.equal(l002.stok[depolar.MERKEZ], 7, 'depo kodu yoksa Merkez Depo kullanılır');

  const best = await admin.ok('GET', '/raporlar/en-cok-satanlar?gun=30');
  const row = best.urunler.find((u) => u.kod === 'K001');
  assert.equal(row.miktar, 5);
});

test('ETA ürünlerinde fiyat ve stok uygulamada değiştirilemez; raf ve kritik stok değiştirilebilir', async () => {
  assert.equal((await admin.put(`/urunler/${k001.id}`, { perakende: 99 })).status, 409);
  assert.equal((await admin.put(`/urunler/${k001.id}`, { ad: 'Yeni ad' })).status, 409);
  assert.equal((await admin.post('/hareketler', { tur: 'giris', urunId: k001.id, depoId: 1, miktar: 1 })).status, 409);
  await admin.ok('PUT', `/urunler/${k001.id}`, { raf: 'A-01', kritik: 4, ad: 'Kova 10 Lt' });
  const p = (await admin.ok('GET', `/urunler/${k001.id}`)).urun;
  assert.equal(p.raf, 'A-01');
  assert.equal(p.kritik, 4);

  const bulk = await admin.ok('POST', '/fiyatlar/toplu/uygula', { filtre: {}, alan: 'perakende', islem: 'yuzde_artir', deger: 10 });
  assert.equal(bulk.atlananEta, 2);
  assert.equal((await admin.ok('GET', `/urunler/${k001.id}`)).urun.perakende, 79.9);
});

test('ETA ürününde sayım yapılabilir ama fark stoğa işlenmez, raporlanır', async () => {
  const depoId = (await admin.ok('GET', '/depolar')).depolar.find((d) => d.kod === '1').id;
  const sayim = (await admin.ok('POST', '/sayimlar', { ad: 'ETA kontrol', depoId })).sayim;
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: k001.id, miktar: 10 });
  const sonuc = await admin.ok('POST', `/sayimlar/${sayim.id}/kapat`, { uygula: true });
  assert.equal(sonuc.etaFarki, 1);
  assert.equal(sonuc.islenen, 0);
  assert.equal((await stockOf(admin, k001.id))[depoId], 12);
});

test('ikinci senkron: fiyat değişikliği geçmişe yazılır, ETA\'dan kalkan ürün pasife alınır', async () => {
  const data = etaData();
  data.urunler = data.urunler.filter((r) => (r.KOD ?? r.kod) === 'K001').map((r) => ({ ...r, PERAKENDE_FIYATI: 84.9 }));
  data.stoklar = data.stoklar.filter((r) => r.kod === 'K001');
  const r = await syncFromEta(srv.db, { source: async () => data });
  assert.equal(r.pasif, 1);
  assert.equal(r.fiyatDegisen, 1);

  const detay = await admin.ok('GET', `/urunler/${k001.id}`);
  assert.equal(detay.urun.perakende, 84.9);
  const h = detay.fiyatGecmisi.find((x) => x.alan === 'retail_price');
  assert.equal(h.eski, 79.9);
  assert.equal(h.yeni, 84.9);
  assert.equal(h.kaynak, 'eta');
  const kat = await admin.ok('GET', '/katalog');
  assert.ok(!kat.urunler.some((p) => p.kod === 'L002'));
});

test('güvenlik: boş ürün listesi veya eksik sütun hiçbir şeyi değiştirmez', async () => {
  const before = (await admin.ok('GET', '/katalog')).urunler.length;
  await assert.rejects(syncFromEta(srv.db, { source: async () => ({ urunler: [], stoklar: [], satislar: [] }) }), /hiç satır döndürmedi/);
  await assert.rejects(syncFromEta(srv.db, { source: async () => ({ urunler: [{ ad: 'Kodsuz' }] }) }), /zorunlu sütun eksik: kod/);
  const bad = etaData();
  bad.stoklar = [{ kod: 'K001' }];
  await assert.rejects(syncFromEta(srv.db, { source: async () => bad }), /Stok sorgusunda zorunlu sütun eksik: miktar/);
  const kat = await admin.ok('GET', '/katalog');
  assert.equal(kat.urunler.length, before);
  assert.equal(kat.urunler.find((p) => p.kod === 'K001').perakende, 84.9, 'yarım kalan senkron geri alındı');

  const eta = await admin.ok('GET', '/eta');
  assert.equal(eta.gunluk[0].durum, 'hata');
  assert.equal(eta.calisiyor, false);
});

test('aynı anda iki senkron başlatılırsa tek senkron çalışır', async () => {
  let calls = 0;
  const source = async () => {
    calls++;
    await new Promise((r) => setTimeout(r, 50));
    return etaData();
  };
  const [a, b] = await Promise.all([syncFromEta(srv.db, { source }), syncFromEta(srv.db, { source })]);
  assert.equal(calls, 1);
  assert.equal(a, b);
});

test('ETA ayarları: şifre istemciye gönderilmez; fiyat kaynağı kapatılınca fiyat düzenlenebilir', async () => {
  await admin.ok('PUT', '/eta', { sunucu: '192.168.1.10', veritabani: 'ETA_2026', kullanici: 'stok_okuma', sifre: 'cok-gizli', etkin: true, fiyatlarEtadan: false });
  const eta = await admin.ok('GET', '/eta');
  assert.equal(eta.ayarlar.sifre, undefined);
  assert.equal(eta.ayarlar.sifreKayitli, true);
  assert.ok(!JSON.stringify(eta).includes('cok-gizli'));
  // Şifre gönderilmeden kaydedilince saklanan şifre korunur
  await admin.ok('PUT', '/eta', { araliDakika: 10 });
  assert.equal(srv.db.getSetting('eta').sifre, 'cok-gizli');

  await admin.ok('PUT', `/urunler/${k001.id}`, { perakende: 89.9 });
  assert.equal((await admin.ok('GET', `/urunler/${k001.id}`)).urun.perakende, 89.9);
  const satis = srv.client();
  await admin.ok('POST', '/kullanicilar', { adSoyad: 'S', kullaniciAdi: 's', sifre: 'sifre123', rol: 'satis' });
  await satis.ok('POST', '/giris', { kullaniciAdi: 's', sifre: 'sifre123' });
  assert.equal((await satis.get('/eta')).status, 403);
});

test('ETA sorguları yalnızca okuma yapabilir', () => {
  const ok = [
    'SELECT STKKOD AS kod, STKCINSI AS ad FROM STKKART',
    'with t as (select 1 as kod) select * from t',
    "SELECT 'delete' AS kod, 'x' AS ad -- yorum; DROP TABLE STKKART",
    'SELECT STKKOD AS kod, UPDATE_DATE AS ad FROM STKKART;',
  ];
  for (const q of ok) assert.doesNotThrow(() => assertReadOnly(q), q);
  const bad = [
    'DELETE FROM STKKART',
    'SELECT 1; DROP TABLE STKKART',
    'SELECT * INTO yedek FROM STKKART',
    'EXEC sp_who',
    'SELECT 1 /* gizli */; UPDATE STKKART SET STKCINSI = 1',
    "SELECT * FROM OPENROWSET('SQLNCLI', 'x', 'select 1')",
    '',
  ];
  for (const q of bad) assert.throws(() => assertReadOnly(q), undefined, q);
});
