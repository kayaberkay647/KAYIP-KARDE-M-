// Test: node test_ciz.js <çıktı.png> <js dosyası>  (js dosyası ctx ile çizim yapar)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [out, js] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message)); p.on('console', m => console.log('KONSOL', m.text()));
  await p.goto('file://' + path.join(__dirname, '..', 'animasyon', 'test.html'));
  await p.waitForFunction(() => window.HAZIR_SAYFA);
  await p.evaluate(kod => { const ctx = document.getElementById('c').getContext('2d'); (new Function('ctx', kod))(ctx); }, fs.readFileSync(js, 'utf8'));
  await (await p.$('#c')).screenshot({ path: out });
  await b.close();
})();
