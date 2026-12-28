// Seçili saniyeleri PNG olarak kaydeder.  Kullanım: node kare_onizle.js <klasör> 0.5 4.0 9.2 ...
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [klasor, ...zamanlar] = process.argv.slice(2);
  fs.mkdirSync(klasor, { recursive: true });
  const tarayici = await chromium.launch();
  const p = await tarayici.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'animasyon', 'index.html') + '?render=1');
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  for (const z of zamanlar) {
    const d = await p.evaluate(t => { kare(t); return ANA.toDataURL('image/png').split(',')[1]; }, +z);
    fs.writeFileSync(path.join(klasor, `kare_${(+z).toFixed(2).padStart(5, '0')}.png`), Buffer.from(d, 'base64'));
  }
  await tarayici.close();
})();
