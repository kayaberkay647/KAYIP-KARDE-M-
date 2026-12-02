// KAYNANAMIN MUSKASI — kanal profil resimlerini üretir: gorseller/profil_1_kaynana.png, profil_2_gelin.png (1080x1080)
// + yuvarlak kırpma önizlemesi gorseller/profil_onizleme.png
// Kullanım: node profil.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), CIKTI = path.join(KOK, '..', 'gorseller');
(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  const adlar = { 1: 'profil_1_kaynana.png', 2: 'profil_2_gelin.png' };
  for (const tip of [1, 2]) {
    await p.goto('file://' + path.join(KOK, 'animasyon', 'profil.html') + '?tip=' + tip);
    await p.waitForFunction(() => window.HAZIR);
    await p.evaluate(() => document.fonts.ready);
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]);
    fs.writeFileSync(path.join(CIKTI, adlar[tip]), Buffer.from(d, 'base64'));
    console.log(path.join(CIKTI, adlar[tip]));
  }
  await b.close();
  // yuvarlak kırpma önizlemesi (YouTube/TikTok/Instagram profil dairesi)
  const a1 = path.join(CIKTI, adlar[1]), a2 = path.join(CIKTI, adlar[2]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', a1, '-i', a2, '-filter_complex',
    "[0]scale=480:480,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-240,Y-240),238),255,0)'[a];" +
    "[1]scale=480:480,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-240,Y-240),238),255,0)'[b];" +
    "color=c=#f2f2f2:s=1080x560[z];[z][a]overlay=40:40[z1];[z1][b]overlay=560:40,format=rgb24", '-frames:v', '1', path.join(CIKTI, 'profil_onizleme.png')]);
  console.log(path.join(CIKTI, 'profil_onizleme.png'));
})();
