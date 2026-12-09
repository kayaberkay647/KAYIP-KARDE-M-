import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import ExcelJS from 'exceljs';
import { addUser, createProduct, setupAdmin, startServer } from './helpers.js';

let srv;
let admin;
before(async () => {
  srv = await startServer();
  admin = await setupAdmin(srv);
});
after(() => srv.close());

async function readSheet(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  return wb;
}

function headerIndex(ws) {
  const map = {};
  ws.getRow(1).eachCell((cell, col) => {
    map[String(cell.value)] = col;
  });
  return map;
}

test('ürün listesi Excel\'e aktarılır, düzenlenip geri yüklenir', async () => {
  const kova = await createProduct(admin, { ad: 'Kova 10 Lt', kategori: 'Temizlik', perakende: 79, toptan: 60, alis: 40, barkodlar: ['8690000000200'], acilisStok: 12 });
  const legen = await createProduct(admin, { ad: 'Leğen', kategori: 'Banyo', perakende: 45, alis: 20 });

  const exp = await admin.get('/excel/urunler');
  assert.equal(exp.status, 200);
  assert.match(exp.headers.get('content-type'), /spreadsheetml/);
  const wb = await readSheet(exp.data);
  const ws = wb.worksheets[0];
  const h = headerIndex(ws);
  for (const col of ['Kod', 'Ürün Adı', 'Barkod', 'Alış Fiyatı', 'Perakende Fiyatı', 'Toptan Fiyatı', 'Toplam Stok']) assert.ok(h[col], `${col} sütunu var`);

  let kovaRow;
  ws.eachRow((row, n) => {
    if (n > 1 && row.getCell(h.Kod).value === kova.kod) kovaRow = row;
  });
  assert.equal(kovaRow.getCell(h['Perakende Fiyatı']).value, 79);
  assert.equal(kovaRow.getCell(h['Toplam Stok']).value, 12);

  // Excel'de düzenle: Kova'nın fiyatı ve barkodu değişsin, yeni bir ürün eklensin
  kovaRow.getCell(h['Perakende Fiyatı']).value = 84.9;
  kovaRow.getCell(h.Barkod).value = '8690000000200, 8690000000217';
  const yeni = ws.addRow([]);
  yeni.getCell(h['Ürün Adı']).value = 'Çamaşır Sepeti';
  yeni.getCell(h.Kategori).value = 'Banyo';
  yeni.getCell(h['Perakende Fiyatı']).value = '139,90';
  yeni.getCell(h.Barkod).value = '8690000000224';
  const buf = Buffer.from(await wb.xlsx.writeBuffer());

  const pre = await admin.ok('POST', '/excel/ice-aktar', undefined, { raw: buf });
  assert.equal(pre.uygulandi, false);
  assert.equal(pre.ozet.yeni, 1);
  assert.equal(pre.ozet.guncelle, 1);
  assert.equal(pre.ozet.hata, 0);
  assert.match(pre.satirlar.find((s) => s.kod === kova.kod).mesaj, /barkod.*fiyat/);
  assert.equal((await admin.ok('GET', `/urunler/${kova.id}`)).urun.perakende, 79, 'önizleme kaydetmez');

  const app = await admin.ok('POST', '/excel/ice-aktar?uygula=1', undefined, { raw: buf });
  assert.equal(app.uygulandi, true);
  const k = (await admin.ok('GET', `/urunler/${kova.id}`)).urun;
  assert.equal(k.perakende, 84.9);
  assert.deepEqual(k.barkodlar.sort(), ['8690000000200', '8690000000217']);
  assert.equal(k.toplamStok, 12, 'Excel aktarımı stoğu değiştirmez');
  const kat = await admin.ok('GET', '/katalog');
  const sepet = kat.urunler.find((p) => p.ad === 'Çamaşır Sepeti');
  assert.equal(sepet.perakende, 139.9);
  assert.deepEqual(sepet.barkodlar, ['8690000000224']);
  assert.equal((await admin.ok('GET', `/urunler/${legen.id}`)).urun.perakende, 45, 'değişmeyen satır olduğu gibi kalır');

  // Aynı dosya tekrar yüklenince değişiklik yok
  const again = await admin.ok('POST', '/excel/ice-aktar', undefined, { raw: buf });
  assert.equal(again.ozet.guncelle, 0);
  assert.equal(again.ozet.degisiklikYok, 2, 'Kova ve Leğen değişmedi');
  // Kodsuz satır barkodu zaten kayıtlı olduğu için ikinci kez açılmaz
  assert.equal(again.ozet.yeni, 0);
  assert.equal(again.ozet.hata, 1);
  assert.match(again.satirlar.find((s) => s.ad === 'Çamaşır Sepeti').mesaj, /başka üründe kayıtlı/);
});

test('hatalı satır varsa hiçbir değişiklik yapılmaz', async () => {
  const p = await createProduct(admin, { kod: 'X-1', ad: 'Bidon', perakende: 50 });
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Ürünler');
  ws.addRow(['Kod', 'Ürün Adı', 'Perakende', 'Barkod']);
  ws.addRow(['X-1', 'Bidon', 55, '']);
  ws.addRow(['', 'Yeni A', 'abc', '']); // geçersiz fiyat
  ws.addRow(['', 'Yeni B', 10, '8690000000300']);
  ws.addRow(['', 'Yeni C', 10, '8690000000300']); // aynı barkod iki satırda
  const buf = Buffer.from(await wb.xlsx.writeBuffer());

  const pre = await admin.ok('POST', '/excel/ice-aktar', undefined, { raw: buf });
  assert.equal(pre.ozet.hata, 2);
  assert.match(pre.satirlar[1].mesaj, /Perakende/);
  assert.match(pre.satirlar[3].mesaj, /birden fazla satırda/);

  const r = await admin.post('/excel/ice-aktar?uygula=1', undefined, { raw: buf });
  assert.equal(r.status, 400);
  assert.equal((await admin.ok('GET', `/urunler/${p.id}`)).urun.perakende, 50);
  assert.ok(!(await admin.ok('GET', '/katalog')).urunler.some((u) => u.ad === 'Yeni B'));

  const notExcel = await admin.post('/excel/ice-aktar', undefined, { raw: Buffer.from('merhaba') });
  assert.equal(notExcel.status, 400);
});

test('raporlar Excel olarak indirilir; yetkisiz kullanıcı indiremez', async () => {
  const p = await createProduct(admin, { ad: 'Rapor ürünü', perakende: 10, alis: 5, acilisStok: 3 });
  await admin.ok('POST', '/hareketler', { tur: 'satis', urunId: p.id, depoId: 1, miktar: 1 });
  const sayim = (await admin.ok('POST', '/sayimlar', { ad: 'Excel sayım', depoId: 1 })).sayim;
  await admin.ok('POST', `/sayimlar/${sayim.id}/giris`, { urunId: p.id, miktar: 1 });
  assert.equal((await admin.get(`/excel/sayim/${sayim.id}`)).status, 409, 'açık sayımın fark listesi henüz yok');
  await admin.ok('POST', `/sayimlar/${sayim.id}/kapat`, { uygula: false });
  const paths = [
    '/excel/sablon',
    '/excel/rapor/stok-degeri',
    '/excel/rapor/kritik-stok',
    '/excel/rapor/en-cok-satanlar?gun=30',
    '/excel/rapor/fiyat-kontrol',
    '/excel/rapor/hareketler?depoId=1',
    `/excel/sayim/${sayim.id}`,
  ];
  for (const path of paths) {
    const r = await admin.get(path);
    assert.equal(r.status, 200, path);
    assert.equal(r.data.subarray(0, 2).toString(), 'PK', `${path} geçerli bir xlsx`);
    const wb = await readSheet(r.data);
    assert.ok(wb.worksheets[0].rowCount >= 1, path);
  }
  const hareket = await readSheet((await admin.get('/excel/rapor/hareketler?depoId=999')).data);
  assert.equal(hareket.worksheets[0].rowCount, 1, 'depo filtresi uygulanır (yalnızca başlık)');

  const satis = await addUser(srv, admin, 'satis-excel', 'satis');
  assert.equal((await satis.get('/excel/urunler')).status, 403);
  assert.equal((await satis.post('/excel/ice-aktar', undefined, { raw: Buffer.from('x') })).status, 403);
});
