// KAYNANAMIN MUSKASI — seçili anları PNG olarak kaydeder (hızlı kontrol için).
// Kullanım: node onizle.js <bölüm> <çıktı_klasörü> <t1> <t2> ...   |  t yerine çekim kimliği (S05) verilirse çekimin ortası
//           node onizle.js 1 /tmp/kareler zaman   → zaman çizelgesini yazdırır
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const KOK = path.join(__dirname, '..');
(async () => {
  const [bolum, klasor, ...anlar] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('konsol:', m.text()); });
  await p.goto('file://' + path.join(KOK, 'animasyon', 'index.html') + `?render=1&bolum=${bolum}`);
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  if (anlar[0] === 'zaman') {
    const z = await p.evaluate(() => window.ZAMAN);
    console.log('süre', z.sure.toFixed(2));
    for (const c of z.cekimler) console.log(c.id, c.t0.toFixed(2), '→', c.t1.toFixed(2), `(${(c.t1 - c.t0).toFixed(2)})`, c.ton, c.ortam || '');
    await b.close(); return;
  }
  fs.mkdirSync(klasor, { recursive: true });
  for (const a of anlar) {
    const t = await p.evaluate(a => { if (/^S\d+/.test(a)) { const [id, k] = a.split('@'); const c = BOLUM.cekimler.find(c => c.id === id); return c.t0 + (c.t1 - c.t0) * (k ? +k : 0.5); } return +a; }, a);
    const d = await p.evaluate(t => { kare(t); return ANA.toDataURL('image/png').split(',')[1]; }, t);
    const ad = path.join(klasor, `${a.replace('@', '_')}.png`);
    fs.writeFileSync(ad, Buffer.from(d, 'base64'));
    console.log(ad, t.toFixed(2));
  }
  await b.close();
})();
