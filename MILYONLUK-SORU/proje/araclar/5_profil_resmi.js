// MİLYONLUK SORU — profil resmi (kare PNG; daire kırpmasına güvenli)
// Kullanım: node 5_profil_resmi.js   →  ../../marka/milyonluk_soru_profil_{2048,800}.png + _daire_onizleme.png
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const CIKTI = path.join(__dirname, '..', '..', 'marka');
(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  for (const [boyut, daire, ad] of [[2048, 0, 'milyonluk_soru_profil_2048.png'], [800, 0, 'milyonluk_soru_profil_800.png'], [1024, 1, 'milyonluk_soru_profil_daire_onizleme.png']]) {
    await p.goto('file://' + path.join(__dirname, '..', 'animasyon', 'profil.html') + `?boyut=${boyut}&daire=${daire}`);
    await p.waitForFunction(() => window.HAZIR, { timeout: 30000 });
    const veri = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    fs.writeFileSync(path.join(CIKTI, ad), Buffer.from(veri.split(',')[1], 'base64'));
    console.log(ad);
  }
  await b.close();
})();
