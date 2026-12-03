// KIŞ GELİNCE — bölüm render: zaman.json → kareler → ffmpeg  (BOLUM=02 → bolum02/)
// Kullanım:
//   node render.js --kontak 1-14 [--an 0.5] [--cikti dosya.png]   (çekim ortası önizleme kontak sayfası)
//   node render.js --kare 123 [--cikti x.png]                     (tek kare)
//   node render.js --aralik 0 1500 --cikti parca.mp4               (video parçası)
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const C = require('./cekirdek');
const K = require('./katman');
C.fontlar();

const BOLUM = process.env.BOLUM || '01';
const KOK = BOLUM === '01' ? path.join(__dirname, '..') : path.join(__dirname, '..', 'bolum' + BOLUM);
const Z = JSON.parse(fs.readFileSync(path.join(KOK, 'veri', 'zaman.json'), 'utf8'));
const FPS = Z.fps;
const SAHNE = BOLUM === '01'
  ? Object.assign({}, require('./s_yol'), require('./s_sinif'), require('./s_ev'), require('./s_gece'))
  : require('./b' + BOLUM + '/sahneler');
const bitis = BOLUM === '01' ? require('./bitis') : require('./b' + BOLUM + '/bitis');

const COCUK = new Set(['ZEHRA', 'COCUK_A', 'COCUK_B', 'COCUK_C', 'COCUK_D', 'COCUK_E']);
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; }

function cekimBul(t) {
  for (const c of Z.cekimler) if (t >= c.a && t < c.b) return c;
  return null;
}

function S_olustur(c, t, kare) {
  const u = t - c.a, d = c.b - c.a;
  const reps = Z.replikler.filter((r) => r.cekim === c.no);
  return {
    t, u, d, p: u / d, kare, no: c.no, replik: reps[0],
    efektler: Z.efekt.filter((e) => e.t >= c.a - 0.01 && e.t < c.b).map((e) => ({ ad: e.ad, u: e.t - c.a })),
    agiz(kim, kazanc = 1) {
      for (const r of reps) {
        if (r.tur !== 'konusma') continue;
        if (!(r.kim === kim || (r.kim === 'COCUKLAR' && COCUK.has(kim)))) continue;
        const i = Math.floor((t - r.a) * FPS);
        if (i < 0 || i >= r.zarf.length) continue;
        let v = r.zarf[i];
        if (r.kim === 'COCUKLAR') v *= 0.75 + 0.25 * Math.sin(t * 17 + hash(kim) * 9);
        return C.kis(v * 0.95 * kazanc, 0, 1);
      }
      return 0;
    },
    goz(kim, ac = 1) { // göz kırpma
      const per = 3.1 + hash(kim) * 1.9, faz = hash(kim + 'f') * per;
      const l = (t + faz) % per;
      if (l < 0.14) return ac * Math.abs(l - 0.07) / 0.07;
      return ac;
    },
    konusuyor(kim) { return this.agiz(kim) > 0.05; },
  };
}

function kareCiz(ctx, kare) {
  const t = kare / FPS;
  const W = C.W, H = C.H;
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = cekimBul(t);
  if (!c) { ctx.restore(); return; } // son siyah
  const S = S_olustur(c, t, kare);
  ctx.save();
  if (c.no === 'son') bitis.ciz(ctx, S);
  else SAHNE[c.no](ctx, S);
  ctx.restore();
  if (c.no !== 'son') {
    K.vinyet(ctx, 0.32);
    K.gren(ctx, kare, 0.05);
  }
  // giriş geçişi
  K.gecis(ctx, c.giris, S.u);
  // sonraki çekim "siyah" ise çıkışta karart
  const i = Z.cekimler.indexOf(c), sonraki = Z.cekimler[i + 1];
  if (sonraki && sonraki.giris === 'siyah') { const a = C.kis((S.u - (S.d - 0.32)) / 0.32); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${C.yumusak(a)})`; ctx.fillRect(0, 0, W, H); } }
  if (sonraki && sonraki.no === 'son') { const a = C.kis((S.u - (S.d - 0.4)) / 0.4); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
  // altyazı
  for (const r of Z.replikler) for (const k of r.kartlar) if (t >= k.a && t < k.b) K.altyazi(ctx, k, r.tur, r.kim, t);
  // filigran
  K.filigran(ctx, t, c.no === 'son');
  ctx.restore();
}

function argAl(ad, vars) { const i = process.argv.indexOf(ad); return i >= 0 ? process.argv[i + 1] : vars; }
function aralikCoz(s) { const out = []; for (const p of s.split(',')) { if (p.includes('-')) { const [a, b] = p.split('-').map(Number); for (let i = a; i <= b; i++) out.push(i); } else out.push(p === 'son' ? 'son' : Number(p)); } return out; }

async function main() {
  const tuval = C.createCanvas(C.W, C.H), ctx = tuval.getContext('2d');
  if (process.argv.includes('--kontak')) {
    const liste = aralikCoz(argAl('--kontak'));
    const an = parseFloat(argAl('--an', '0.6'));
    const sut = Math.min(liste.length, parseInt(argAl('--sutun', '5'))), sat = Math.ceil(liste.length / sut);
    const kw = 432, kh = 768;
    const sayfa = C.createCanvas(kw * sut, kh * sat), sx = sayfa.getContext('2d');
    sx.fillStyle = '#222'; sx.fillRect(0, 0, kw * sut, kh * sat);
    liste.forEach((no, i) => {
      const c = Z.cekimler.find((x) => x.no === no);
      const kare = Math.floor((c.a + (c.b - c.a) * an) * FPS);
      kareCiz(ctx, kare);
      sx.drawImage(tuval, (i % sut) * kw, Math.floor(i / sut) * kh, kw, kh);
      sx.fillStyle = '#ff0'; sx.font = 'bold 30px Sans2'; sx.fillText(String(no), (i % sut) * kw + 10, Math.floor(i / sut) * kh + 34);
    });
    fs.writeFileSync(argAl('--cikti', '/tmp/kontak.png'), sayfa.toBuffer('image/png'));
    return;
  }
  if (process.argv.includes('--kare')) {
    const kare = parseInt(argAl('--kare'));
    kareCiz(ctx, kare);
    fs.writeFileSync(argAl('--cikti', '/tmp/kare.png'), tuval.toBuffer('image/png'));
    return;
  }
  const [k0, k1] = [parseInt(process.argv[process.argv.indexOf('--aralik') + 1]), parseInt(process.argv[process.argv.indexOf('--aralik') + 2])];
  const cikti = argAl('--cikti');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${C.W}x${C.H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), cikti], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let k = k0; k < k1; k++) {
    kareCiz(ctx, k);
    const img = ctx.getImageData(0, 0, C.W, C.H);
    const buf = Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((k - k0) % 150 === 0) process.stderr.write(`[${path.basename(cikti)}] ${k - k0}/${k1 - k0} ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  process.stderr.write(`[${path.basename(cikti)}] bitti ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
}

if (require.main === module) main();
module.exports = { kareCiz, Z };
