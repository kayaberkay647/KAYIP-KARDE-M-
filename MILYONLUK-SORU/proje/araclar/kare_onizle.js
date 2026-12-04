// Belirli saniyelerin karelerini PNG olarak kaydeder (kontrol için).
// Kullanım: node kare_onizle.js <çıktı_klasörü> 12 35.5 90 ...
//           node kare_onizle.js <çıktı_klasörü> --izgara 4 12 35.5 90 ...   (küçültülmüş temas sayfası, 4 sütun)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  let [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  let izgara = 0; if (ts[0] === '--izgara') { izgara = +ts[1]; ts = ts.slice(2); }
  const b = await chromium.launch({ args: ['--disable-web-security', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'animasyon', 'index.html') + '?render=1');
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  if (izgara) {
    const sat = Math.ceil(ts.length / izgara), w = 270, h = 480;
    const veri = await p.evaluate(({ ts, izgara, sat, w, h }) => {
      const g = document.createElement('canvas'); g.width = izgara * w; g.height = sat * (h + 26); const c = g.getContext('2d');
      c.fillStyle = '#222'; c.fillRect(0, 0, g.width, g.height);
      ts.forEach((t, i) => { kare(+t); const x = (i % izgara) * w, y = Math.floor(i / izgara) * (h + 26); c.drawImage(document.getElementById('c'), x, y + 26, w, h); c.fillStyle = '#fff'; c.font = '600 20px sans-serif'; c.fillText(String(t), x + 6, y + 20); });
      return g.toDataURL('image/jpeg', 0.85);
    }, { ts, izgara, sat, w, h });
    fs.writeFileSync(path.join(out, 'izgara.jpg'), Buffer.from(veri.split(',')[1], 'base64'));
    console.log('izgara.jpg');
  } else for (const t of ts) {
    const t0 = Date.now();
    await p.evaluate(t => kare(+t), t);
    await (await p.$('#c')).screenshot({ path: path.join(out, `kare_${String(t).padStart(6, '0')}.png`) });
    console.log(t, (Date.now() - t0) + 'ms');
  }
  await b.close();
})();
