// CENNETE GİREMEYECEK DÖRT KİŞİ — adım 3: animasyonu kare kare çizer (1080x1920, 30 fps), H.264’e kodlar, sesi ekler.
// Kullanım: node 3_render.js [işçi_sayısı=4]   |   ALTYAZI=0 node 3_render.js  (altyazısız)
// Gerekenler: Node.js, Playwright (Chromium), ffmpeg
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { spawn, execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..');
const FPS = 30, KAPANIS = 6.0, SURE = 25.9 + KAPANIS, TOPLAM = Math.round(FPS * SURE);
const ISCI = +(process.argv[2] || 4);
const CIKTI_KLASOR = path.join(KOK, 'cikti');
const GECICI = path.join(KOK, '.render_gecici');
const SES = path.join(KOK, 'ses', 'ses.wav');
const BALONSUZ = process.env.ALTYAZI === '0';
const CIKTI = path.join(CIKTI_KLASOR, BALONSUZ ? 'cennete_giremeyecek_dort_kisi_sade_altyazisiz.mp4' : 'cennete_giremeyecek_dort_kisi_sade.mp4');
fs.mkdirSync(GECICI, { recursive: true }); fs.mkdirSync(CIKTI_KLASOR, { recursive: true });

async function isci(no, a, b, ilerleme) {
  const tarayici = await chromium.launch();
  const p = await tarayici.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log(`[${no}] HATA`, e.message));
  await p.goto('file://' + path.join(KOK, 'animasyon', 'index.html') + '?render=1' + (BALONSUZ ? '&altyazi=0' : ''));
  await p.waitForFunction(() => window.HAZIR_SAYFA, { timeout: 60000 });
  const seg = path.join(GECICI, `parca_${no}.mp4`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    const d = await p.evaluate(t => { kare(t); return ANA.toDataURL('image/png').split(',')[1]; }, f / FPS);
    if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    ilerleme[no] = f - a + 1;
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await tarayici.close();
  return seg;
}

(async () => {
  if (!fs.existsSync(SES)) { console.error('Ses dosyası yok: önce 2_veri_hazirla.py çalıştır.'); process.exit(1); }
  const t0 = Date.now(), ilerleme = new Array(ISCI * 4).fill(0);
  const PARCA = Math.min(TOPLAM, ISCI * 4), sinir = [...Array(PARCA + 1)].map((_, i) => Math.round(i * TOPLAM / PARCA));
  const zaman = setInterval(() => { const n = ilerleme.reduce((x, y) => x + y, 0); process.stdout.write(`\r${n}/${TOPLAM} kare  ${(n / TOPLAM * 100).toFixed(0)}%   `); }, 3000);
  const parcalar = []; let sira = 0; // boşalan işçi sıradaki parçayı alır: ağır bir sahne bütün videoyu bekletmez
  await Promise.all([...Array(ISCI)].map(async () => { while (sira < PARCA) { const i = sira++; parcalar[i] = await isci(i, sinir[i], sinir[i + 1], ilerleme); } }));
  clearInterval(zaman);
  const liste = path.join(GECICI, 'liste.txt');
  fs.writeFileSync(liste, parcalar.map(p => `file '${p}'`).join('\n'));
  console.log('\nBirleştiriliyor + ses ekleniyor…');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', liste, '-i', SES,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(SURE), '-movflags', '+faststart', CIKTI], { stdio: 'inherit' });
  for (const p of parcalar) fs.unlinkSync(p); fs.unlinkSync(liste); fs.rmdirSync(GECICI);
  console.log(`Bitti → ${CIKTI}  (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
})();
