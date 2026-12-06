// TEK ERKEK — render: veri/zaman.json → kareler → ffmpeg
//   node render.js --kontak acilis,kalabalik,... | all [--an 0.6] [--cikti x.png]
//   node render.js --kare 123 [--cikti x.png]
//   node render.js --aralik 0 1500 --cikti parca.mp4
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const M = require('./motor');
const { C, W, H } = M;
const KAT = require(path.join(__dirname, '..', '..', '..', 'KAPICI-DAIRESI', 'uretim', 'animasyon', 'katman'));
const Z = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'veri', 'zaman.json'), 'utf8'));
const FPS = Z.fps;
const SAHNE = require('./sahneler');

function cekimBul(t) { for (const c of Z.cekimler) if (t >= c.a && t < c.b) return c; return null; }
function S_olustur(c, t, kare) {
  const u = t - c.a, d = c.b - c.a;
  return {
    t, u, d, p: u / d, kare, ad: c.ad, Z,
    // replik içi kelime başlangıcı (çekim zamanına göre)
    kel(rid, i) { const r = Z.replikler.find((x) => x.id === rid); return r.kelimeler[i].a - c.a; },
    rep(rid) { const r = Z.replikler.find((x) => x.id === rid); return { a: r.a - c.a, b: r.b - c.a }; },
    agiz(kim) {
      for (const r of Z.replikler) {
        if (r.kim !== kim) continue;
        const i = Math.floor((t - r.a) * FPS);
        if (i >= 0 && i < r.zarf.length) return C.kis(r.zarf[i] * 0.95, 0, 1);
      }
      return 0;
    },
  };
}
function kareCiz(ctx, kare) {
  const t = kare / FPS;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const c = cekimBul(t);
  if (!c) { ctx.restore(); return; }
  const S = S_olustur(c, t, kare);
  // kesmede hafif "punch-in"
  ctx.save();
  const pin = c.ad === 'soru' ? 0 : 0.035 * (1 - C.cikis(S.u / 0.22));
  if (pin > 0) { ctx.translate(W / 2, H / 2); ctx.scale(1 + pin, 1 + pin); ctx.translate(-W / 2, -H / 2); }
  SAHNE[c.ad](ctx, S);
  ctx.restore();
  KAT.vinyet(ctx, 0.38);
  KAT.gren(ctx, kare, 0.045);
  // kesme flaşı
  const fl = 1 - C.kis(S.u / 0.07);
  if (fl > 0 && c.a > 0) { ctx.fillStyle = `rgba(255,255,255,${0.12 * fl})`; ctx.fillRect(0, 0, W, H); }
  // giriş/çıkış karartması
  if (t < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; ctx.fillRect(0, 0, W, H); }
  const son = Z.toplam - t; if (son < 0.6) { ctx.fillStyle = `rgba(0,0,0,${1 - son / 0.6})`; ctx.fillRect(0, 0, W, H); }
  M.altyazi(ctx, Z, t);
  ctx.restore();
}

function argAl(ad, vars) { const i = process.argv.indexOf(ad); return i >= 0 ? process.argv[i + 1] : vars; }
async function main() {
  const tuval = C.createCanvas(W, H), ctx = tuval.getContext('2d');
  if (process.argv.includes('--kontak')) {
    const a = argAl('--kontak');
    const liste = a === 'all' ? Z.cekimler.map((c) => c.ad) : a.split(',');
    const an = parseFloat(argAl('--an', '0.6'));
    const sut = Math.min(liste.length, parseInt(argAl('--sutun', '6'))), sat = Math.ceil(liste.length / sut);
    const kw = 360, kh = 640;
    const sayfa = C.createCanvas(kw * sut, kh * sat), sx = sayfa.getContext('2d');
    sx.fillStyle = '#222'; sx.fillRect(0, 0, kw * sut, kh * sat);
    liste.forEach((ad, i) => {
      const c = Z.cekimler.find((x) => x.ad === ad);
      kareCiz(ctx, Math.floor((c.a + (c.b - c.a) * an) * FPS));
      sx.drawImage(tuval, (i % sut) * kw, Math.floor(i / sut) * kh, kw, kh);
      sx.fillStyle = '#ff0'; sx.font = 'bold 26px Sans2'; sx.fillText(ad, (i % sut) * kw + 8, Math.floor(i / sut) * kh + 28);
    });
    fs.writeFileSync(argAl('--cikti', '/tmp/kontak.png'), sayfa.toBuffer('image/png'));
    return;
  }
  if (process.argv.includes('--kare')) {
    kareCiz(ctx, parseInt(argAl('--kare')));
    fs.writeFileSync(argAl('--cikti', '/tmp/kare.png'), tuval.toBuffer('image/png'));
    return;
  }
  const i = process.argv.indexOf('--aralik');
  const k0 = parseInt(process.argv[i + 1]), k1 = Math.min(parseInt(process.argv[i + 2]), Math.ceil(Z.toplam * FPS));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), argAl('--cikti')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let k = k0; k < k1; k++) {
    kareCiz(ctx, k);
    const img = ctx.getImageData(0, 0, W, H);
    if (!ff.stdin.write(Buffer.from(img.data.buffer))) await new Promise((r) => ff.stdin.once('drain', r));
    if ((k - k0) % 150 === 0) console.log(`kare ${k}/${k1}  ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
}
main();
