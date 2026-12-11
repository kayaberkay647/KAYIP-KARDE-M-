// DONDURMA — sürücü: başsız Chromium'da three.js ile kareleri çizer.
//   node render.js --kontak [an=0.6] [--cikti x.png]    her çekimden bir kare (kontak sayfası)
//   node render.js --kare 12.3 --cikti x.png             tek kare
//   node render.js --parca 0/4                            video parçası → ../cikti/parca/pN.mp4
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), AM = path.join(KOK, '../AYNA/motor');
const Z = JSON.parse(fs.readFileSync(path.join(KOK, 'veri/zaman.json'), 'utf8'));
const arg = (k, v) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : v; };
const b64 = (f) => fs.readFileSync(f).toString('base64');

async function sayfa() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.error('SAYFA HATASI:', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.error('konsol:', m.text()); });
  const mont = b64(path.join(AM, 'node_modules/@fontsource/montserrat/files/montserrat-latin-ext-800-normal.woff2'));
  const mont2 = b64(path.join(AM, 'node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2'));
  const ph = b64(path.join(KOK, '../ON-ALTI-YASINDAYDIM/uretim/animasyon/fontlar/PatrickHand.ttf'));
  await p.setContent(`<html><head><style>
    @font-face{font-family:Montserrat;font-weight:800;src:url(data:font/woff2;base64,${mont2}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}
    @font-face{font-family:Montserrat;font-weight:800;src:url(data:font/woff2;base64,${mont}) format('woff2');unicode-range:U+0100-024F,U+0259,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF;}
    @font-face{font-family:"Patrick Hand";src:url(data:font/ttf;base64,${ph});}
    body{margin:0;background:#000}</style></head><body><canvas id=gl width=1080 height=1920></canvas><canvas id=c2 width=1080 height=1920></canvas></body></html>`);
  await p.evaluate(async () => { await document.fonts.load('800 80px Montserrat', 'ŞĞİşğıöçü'); await document.fonts.load('80px "Patrick Hand"', 'Mert'); });
  await p.addScriptTag({ path: path.join(AM, 'node_modules/three/build/three.min.js') });
  await p.addScriptTag({ content: 'window.ZAMAN=' + JSON.stringify(Z) + ';' });
  await p.addScriptTag({ content: ['../AYNA/motor/dunya.js', 'motor/sahne.js', 'motor/cekimler.js'].map((f) => fs.readFileSync(path.join(KOK, f), 'utf8')).join('\n') });
  return { b, p };
}
const kare = async (p, t) => Buffer.from((await p.evaluate((t) => window.ciz(t), t)).split(',')[1], 'base64');

(async () => {
  const { b, p } = await sayfa();
  if (process.argv.includes('--kontak')) {
    const an = +arg('--an', 0.6), sec = arg('--sec'), dir = fs.mkdtempSync('/tmp/claude-0/-home-user-KAYIP-KARDE-M-/a43f13f4-1f31-5b9d-a8d5-4abdc37be758/scratchpad/k');
    const liste = Z.cekim.map((c, i) => [i + 1, c]).filter(([i]) => !sec || sec.split(',').map(Number).includes(i));
    for (const [i, c] of liste) fs.writeFileSync(path.join(dir, `${String(i).padStart(2, '0')}.jpg`), await kare(p, c.a + (c.b - c.a) * an));
    const sut = +arg('--sutun', 7);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', path.join(dir, '*.jpg'), '-vf', `scale=300:-1,drawtext=text='%{eif\\:n+1\\:d}':x=8:y=8:fontsize=34:fontcolor=yellow:borderw=3,tile=${sut}x${Math.ceil(liste.length / sut)}`, '-frames:v', '1', arg('--cikti', '/tmp/kontak.png')]);
  } else if (arg('--kare')) {
    fs.writeFileSync(arg('--cikti', '/tmp/kare.jpg'), await kare(p, +arg('--kare')));
  } else {
    const [i, n] = arg('--parca', '0/1').split('/').map(Number), F = Math.round(Z.toplam * Z.fps);
    const a = Math.floor(F * i / n), son = Math.floor(F * (i + 1) / n);
    fs.mkdirSync(path.join(KOK, 'cikti/parca'), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', path.join(KOK, `cikti/parca/p${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = a; f < son; f++) {
      const buf = await kare(p, f / Z.fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - a) % 150 === 0) console.log(`[p${i}] ${f - a}/${son - a} ${Math.round((Date.now() - t0) / 1000)}s`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log(`[p${i}] bitti`);
  }
  await b.close();
})();
