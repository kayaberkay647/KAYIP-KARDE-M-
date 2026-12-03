// KIŞ GELİNCE — üst katmanlar: altyazı, filigran, geçişler, renk tonu, vinyet, gren
const C = require('./cekirdek');
const { W, H, rgba, radyalGrad, kis, tohum } = C;

const FILIGRAN_AD = '@kisgelince';
const RENK = { konusma: '#FCF8F0', ELIF: '#F6D8CC', BARAN: '#DCE8F8' };

// ---------- altyazı ----------
function altyazi(ctx, kart, tur, kim, t) {
  const a = kis((t - kart.a) / 0.08) * kis((kart.b - t) / 0.1);
  if (a <= 0) return;
  let boy = 56;
  const stil = tur === 'ic' ? 'italic bold' : 'bold';
  ctx.save();
  ctx.font = `${stil} ${boy}px AltyaziSerif`;
  let gen = ctx.measureText(kart.metin).width;
  if (gen > 960) { boy = Math.floor(boy * 960 / gen); ctx.font = `${stil} ${boy}px AltyaziSerif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const x = W / 2, y = Math.round(H * 0.69);
  ctx.globalAlpha = a;
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.strokeStyle = '#1f150f'; ctx.lineWidth = 10; ctx.strokeText(kart.metin, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = tur === 'ic' ? (RENK[kim] || RENK.konusma) : RENK.konusma;
  ctx.fillText(kart.metin, x, y);
  ctx.restore();
}

// ---------- filigran (tebeşir logo) ----------
let _logo = null;
function logoCizgileri() {
  if (_logo) return _logo;
  const r = tohum(77);
  const cizgiler = [];
  const ekle = (pts, renk) => {
    // her çizgiyi 5 px adımlara böl, titret
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const L = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.round(L / 5));
      for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n + (r() - 0.5) * 1.6, y0 + (y1 - y0) * k / n + (r() - 0.5) * 1.6]);
    }
    out.push(pts[pts.length - 1]);
    let L = 0; for (let i = 1; i < out.length; i++) L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
    cizgiler.push({ pts: out, renk, L });
  };
  // kar tanesi (sol)
  const kx = 40, ky = 44, kr = 36;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
    ekle([[kx, ky], [kx + c * kr, ky + s * kr]], '#cfe3f5');
    const m = [kx + c * kr * 0.6, ky + s * kr * 0.6];
    for (const d of [-0.6, 0.6]) ekle([m, [m[0] + Math.cos(a + d) * 13, m[1] + Math.sin(a + d) * 13]], '#cfe3f5');
  }
  // okul evi (orta)
  ekle([[98, 78], [98, 36], [134, 8], [170, 36], [170, 78], [98, 78]], '#f4f1ea');
  ekle([[126, 78], [126, 56], [142, 56], [142, 78]], '#f4f1ea');
  ekle([[134, 8], [134, -16]], '#f4f1ea');
  ekle([[134, -16], [154, -10], [134, -4]], '#ee9aab');
  // küçük kalp (sağ)
  const hx = 200, hy = 40;
  const kalp = []; for (let i = 0; i <= 24; i++) { const tt = i / 24 * Math.PI * 2; kalp.push([hx + 16 * Math.pow(Math.sin(tt), 3) * 0.9, hy - (13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt)) * 0.9]); }
  ekle(kalp, '#ee9aab');
  _logo = cizgiler; return cizgiler;
}
function tebesirCiz(ctx, cizgiler, ilerleme) {
  const top = cizgiler.reduce((s, c) => s + c.L, 0);
  let kalan = ilerleme * top;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const c of cizgiler) {
    if (kalan <= 0) break;
    const izin = Math.min(c.L, kalan); kalan -= c.L;
    const pts = []; let L = 0; pts.push(c.pts[0]);
    for (let i = 1; i < c.pts.length; i++) { const d = Math.hypot(c.pts[i][0] - c.pts[i - 1][0], c.pts[i][1] - c.pts[i - 1][1]); if (L + d > izin) { const f = (izin - L) / d; pts.push([c.pts[i - 1][0] + (c.pts[i][0] - c.pts[i - 1][0]) * f, c.pts[i - 1][1] + (c.pts[i][1] - c.pts[i - 1][1]) * f]); break; } L += d; pts.push(c.pts[i]); }
    for (let gec = 0; gec < 3; gec++) {
      ctx.strokeStyle = c.renk; ctx.globalAlpha = [0.85, 0.45, 0.3][gec]; ctx.lineWidth = [3.6, 5.5, 2][gec];
      ctx.setLineDash(gec === 1 ? [2, 3] : gec === 2 ? [1, 4] : []);
      ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x + gec * 0.6, y - gec * 0.4) : ctx.moveTo(x + gec * 0.6, y - gec * 0.4)); ctx.stroke();
    }
  }
  ctx.restore();
}
function filigran(ctx, t, gizle) {
  if (gizle) return;
  const P = 18, n = Math.floor(t / P), u = t - n * P;
  const sol = n % 2 === 0;
  const bas = n === 0 ? 0.3 : 0;
  const ciz = kis((u - bas) / 1.2), yazi = kis((u - bas - 0.5) / 0.8), cik = 1 - kis((u - (P - 0.5)) / 0.5);
  if (ciz <= 0) return;
  const genislik = 250, x = sol ? 44 : W - 44 - genislik, y = 132;
  ctx.save(); ctx.globalAlpha = 0.6 * cik;
  ctx.translate(x, y);
  ctx.save(); ctx.globalAlpha = 0.6 * cik; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 4;
  tebesirCiz(ctx, logoCizgileri(), C.cikis(ciz));
  ctx.restore();
  if (yazi > 0) {
    ctx.globalAlpha = 0.62 * cik * yazi; ctx.font = '38px ElYazisi'; ctx.fillStyle = '#f2eee6'; ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 5; ctx.fillText(FILIGRAN_AD, 0, 100);
  }
  ctx.restore();
}

// ---------- geçişler ----------
function gecis(ctx, tur, u) {
  if (tur === 'acilis') { const a = 1 - kis(u / 0.35); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
  else if (tur === 'siyah') { const a = 1 - C.yumusak(u / 0.5); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } }
  else if (tur === 'flas') {
    const a = u < 0.035 ? 0.92 : 0.92 * (1 - kis((u - 0.035) / 0.17));
    if (a > 0) { ctx.fillStyle = `rgba(255,253,248,${a})`; ctx.fillRect(0, 0, W, H); }
    const b = 0.35 * (1 - kis(u / 0.45)); if (b > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,250,240,${b})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
}

// ---------- renk tonları ----------
function anıTonu(ctx, guc = 1, tur = 'ani') {
  ctx.save();
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.62 * guc})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tur === 'ani' ? `rgba(170,190,215,${0.55 * guc})` : `rgba(200,195,210,${0.4 * guc})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = radyalGrad(ctx, W / 2, H / 2, H * 0.3, H * 0.72, [[0, 'rgba(200,215,235,0)'], [1, `rgba(200,215,235,${0.55 * guc})`]]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function vinyet(ctx, guc = 0.35) {
  ctx.save(); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.48, H * 0.28, H * 0.78, [[0, 'rgba(10,6,4,0)'], [1, `rgba(10,6,4,${guc})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function gren(ctx, kare, guc = 0.045) {
  const g = C.gren(); const r = tohum(kare * 13 + 1);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = guc;
  const ox = Math.floor(r() * 512), oy = Math.floor(r() * 512);
  for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) ctx.drawImage(g, x, y);
  ctx.restore();
}

module.exports = { altyazi, filigran, gecis, anıTonu, vinyet, gren, FILIGRAN_AD };
