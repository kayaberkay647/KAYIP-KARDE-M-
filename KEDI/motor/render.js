// KEDİ İNSANI — 2D çizgi film sürücüsü (başsız Chromium + canvas)
//   node motor/render.js --kontak [--an 0.6] [--sec 1,2] [--sutun 8] --cikti x.png
//   node motor/render.js --kare 12.3 --cikti x.jpg
//   node motor/render.js --parca 0/4
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..');
const Z = JSON.parse(fs.readFileSync(path.join(KOK, 'veri/zaman.json'), 'utf8'));
const arg = (k, v) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : v; };
const b64 = (f) => fs.readFileSync(f).toString('base64');
const FD = path.join(__dirname, 'node_modules/@fontsource/nunito/files');

async function sayfa() {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.error('SAYFA HATASI:', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.error('konsol:', m.text()); });
  const f = (w, e) => `@font-face{font-family:Nunito;font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(FD, `nunito-${e}-${w}-normal.woff2`))}) format('woff2');unicode-range:${e === 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0100-024F'};}`;
  await p.setContent(`<html><head><style>${f(900, 'latin')}${f(900, 'latin-ext')}${f(800, 'latin')}${f(800, 'latin-ext')}
    body{margin:0;background:#000}</style></head><body><canvas id=c width=1080 height=1920></canvas></body></html>`);
  await p.evaluate(async () => { await document.fonts.load('900 80px Nunito', 'ŞĞİşğıöçü'); await document.fonts.load('800 80px Nunito', 'ŞĞİşğıöçü'); });
  await p.evaluate(async (s) => { window.LOGO = new Image(); window.LOGO.src = s; await window.LOGO.decode(); }, 'data:image/png;base64,' + b64(path.join(KOK, '../KANAL/profil.png')));
  await p.addScriptTag({ content: 'window.ZAMAN=' + JSON.stringify(Z) + ';' });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'cizgi.js'), 'utf8') });
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'sahneler.js'), 'utf8') });
  return { b, p };
}
const kare = async (p, t) => Buffer.from((await p.evaluate((t) => window.ciz(t), t)).split(',')[1], 'base64');

(async () => {
  const { b, p } = await sayfa();
  if (process.argv.includes('--kontak')) {
    const an = +arg('--an', 0.6), sec = arg('--sec'), dir = fs.mkdtempSync('/tmp/claude-0/-home-user-KAYIP-KARDE-M-/a43f13f4-1f31-5b9d-a8d5-4abdc37be758/scratchpad/b');
    const zl = arg('--zaman'); const liste = zl ? zl.split(',').map((t, i) => [i + 1, { a: +t, b: +t, ad: t }]) : Z.cekim.map((c, i) => [i + 1, c]).filter(([i]) => !sec || sec.split(',').map(Number).includes(i));
    for (const [i, c] of liste) fs.writeFileSync(path.join(dir, `${String(i).padStart(2, '0')}.jpg`), await kare(p, c.a + (c.b - c.a) * an));
    const sut = +arg('--sutun', 8);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', path.join(dir, '*.jpg'), '-vf', `scale=270:-1,tile=${sut}x${Math.ceil(liste.length / sut)}`, '-frames:v', '1', arg('--cikti', '/tmp/kontak.png')]);
    console.log(liste.map(([i, c]) => i + ':' + c.ad).join(' '));
  } else if (arg('--kare')) {
    fs.writeFileSync(arg('--cikti', '/tmp/kare.jpg'), await kare(p, +arg('--kare')));
  } else {
    const [i, n] = arg('--parca', '0/1').split('/').map(Number), F = Math.round(Z.toplam * Z.fps);
    const a = Math.floor(F * i / n), son = Math.floor(F * (i + 1) / n);
    fs.mkdirSync(path.join(KOK, 'cikti/parca'), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(KOK, `cikti/parca/p${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = a; f < son; f++) {
      const buf = await kare(p, f / Z.fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if ((f - a) % 200 === 0) console.log(`[p${i}] ${f - a}/${son - a} ${Math.round((Date.now() - t0) / 1000)}s`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log(`[p${i}] bitti`);
  }
  await b.close();
})();
