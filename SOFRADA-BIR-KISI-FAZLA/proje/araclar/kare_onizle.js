// Seçilen zamanların karelerini PNG olarak kaydeder (hızlı kontrol için).
// Kullanım: node kare_onizle.js <çıktı_klasörü> <t1> <t2> ...      (ölçek için ÖLCEK=0.5 ortam değişkeni)
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), fs = require('fs');
const KOK = path.join(__dirname, '..'), cikti = process.argv[2], zamanlar = process.argv.slice(3).map(Number), olcek = +(process.env.OLCEK || 1);
fs.mkdirSync(cikti, { recursive: true });
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('konsol', m.text()); });
  await p.goto('file://' + path.join(KOK, 'animasyon', 'index.html') + '?render=1' + (process.env.ALTYAZI === '0' ? '&altyazi=0' : ''));
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  for (const t of zamanlar) {
    const t0 = Date.now(); const d = await p.evaluate(({ t, o }) => { kare(t); const k = document.createElement('canvas'); k.width = 1080 * o; k.height = 1920 * o; k.getContext('2d').drawImage(ANA, 0, 0, k.width, k.height); return k.toDataURL('image/png').split(',')[1]; }, { t, o: olcek });
    fs.writeFileSync(path.join(cikti, `t${String(t.toFixed(2)).padStart(6, '0')}.png`), Buffer.from(d, 'base64')); console.log(`t=${t} (${Date.now() - t0} ms)`);
  }
  await b.close();
})();
