// Belirli saniyelerin karelerini PNG olarak kaydeder (kontrol için).
// Kullanım: node kare_onizle.js <çıktı_klasörü> [--olcek 0.5] 12 35.5 90 ...
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  let args = process.argv.slice(2); const out = args.shift(); let olcek = 1;
  if (args[0] === '--olcek') { olcek = +args[1]; args = args.slice(2); }
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'animasyon', 'index.html') + '?render=1');
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  for (const t of args) {
    const t0 = Date.now();
    const d = await p.evaluate(([t, o]) => { kare(+t); if (o === 1) return ANA.toDataURL('image/png'); const c = document.createElement('canvas'); c.width = 1080 * o; c.height = 1920 * o; c.getContext('2d').drawImage(ANA, 0, 0, c.width, c.height); return c.toDataURL('image/png'); }, [t, olcek]);
    fs.writeFileSync(path.join(out, `k_${String(t).padStart(6, '0')}.png`), Buffer.from(d.split(',')[1], 'base64'));
    console.log(t, (Date.now() - t0) + 'ms');
  }
  await b.close();
})();
