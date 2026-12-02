// KAYNANAMIN MUSKASI — Adım 3: bölümü kare kare çizer (1080x1920, 30 fps), paralel işçilerle H.264'e kodlar, miks sesini ekler.
// Kullanım:  node 3_render.js <bölüm> [işçi=4]          → cikti/kaynanamin_muskasi_bolum_XX.mp4
//            node 3_render.js <bölüm> zaman              → yalnız ses/bolum_XX_zaman.json yazar (miks için)
//            ALTYAZI=0 node 3_render.js 1                → altyazısız sürüm
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { spawn, execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..');
const BOLUM = +(process.argv[2] || 1), B = 'bolum_' + String(BOLUM).padStart(2, '0');
const FPS = 30;
const GECICI = path.join(KOK, '.render_gecici');
const SES = path.join(KOK, 'ses', `${B}_miks.wav`);
const CIKTI_KLASOR = path.join(KOK, '..', 'cikti');
const CIKTI = path.join(CIKTI_KLASOR, `kaynanamin_muskasi_${B}${process.env.ALTYAZI === '0' ? '_altyazisiz' : ''}.mp4`);
const URL = 'file://' + path.join(KOK, 'animasyon', 'index.html') + `?render=1&bolum=${BOLUM}` + (process.env.ALTYAZI === '0' ? '&altyazi=0' : '');

async function sayfa(tarayici) {
  const p = await tarayici.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('HATA', e.message));
  await p.goto(URL);
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  return p;
}

async function isci(no, a, b, ilerleme) {
  const tarayici = await chromium.launch();
  const p = await sayfa(tarayici);
  const seg = path.join(GECICI, `parca_${no}.mp4`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '18', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    const d = await p.evaluate(t => { kare(t); return ANA.toDataURL('image/jpeg', 0.94).split(',')[1]; }, f / FPS);
    if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ilerleme[no] = f - a + 1;
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await tarayici.close();
  return seg;
}

(async () => {
  // zaman çizelgesi (miks betiği okur)
  {
    const t = await chromium.launch(); const p = await sayfa(t);
    const z = await p.evaluate(() => window.ZAMAN);
    fs.writeFileSync(path.join(KOK, 'ses', `${B}_zaman.json`), JSON.stringify(z, null, 1));
    await t.close();
    console.log(`zaman çizelgesi: ${z.sure.toFixed(2)} sn, ${z.cekimler.length} çekim`);
    if (process.argv[3] === 'zaman') return;
    var SURE = z.sure;
  }
  if (!fs.existsSync(SES)) { console.error('Miks yok: önce python3 2_ses_mix.py ' + BOLUM); process.exit(1); }
  fs.mkdirSync(GECICI, { recursive: true }); fs.mkdirSync(CIKTI_KLASOR, { recursive: true });
  const ISCI = +(process.argv[3] || 4), TOPLAM = Math.ceil(SURE * FPS);
  const t0 = Date.now(), ilerleme = new Array(ISCI).fill(0);
  const sinir = [...Array(ISCI + 1)].map((_, i) => Math.round(i * TOPLAM / ISCI));
  const zaman = setInterval(() => { const n = ilerleme.reduce((x, y) => x + y, 0); const s = (Date.now() - t0) / 1000; console.log(`${n}/${TOPLAM} kare  ${(n / TOPLAM * 100).toFixed(1)}%  ${s.toFixed(0)} sn  (kalan ~${n ? ((TOPLAM - n) * s / n).toFixed(0) : '?'} sn)`); }, 20000);
  const parcalar = await Promise.all([...Array(ISCI)].map((_, i) => isci(i, sinir[i], sinir[i + 1], ilerleme)));
  clearInterval(zaman);
  const liste = path.join(GECICI, 'liste.txt');
  fs.writeFileSync(liste, parcalar.map(p => `file '${p}'`).join('\n'));
  console.log('Birleştiriliyor + ses ekleniyor…');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-i', SES,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', SURE.toFixed(3), '-movflags', '+faststart', CIKTI], { stdio: 'inherit' });
  for (const p of parcalar) fs.unlinkSync(p); fs.unlinkSync(liste); fs.rmdirSync(GECICI);
  console.log(`Bitti → ${CIKTI}  (${((Date.now() - t0) / 60000).toFixed(1)} dk)`);
})();
