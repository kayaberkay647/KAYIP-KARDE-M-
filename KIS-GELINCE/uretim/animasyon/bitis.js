// KIŞ GELİNCE — bitiş kartı: kâğıda mum boya çizim + "2. BÖLÜM YAKINDA"
const C = require('./cekirdek');
const { W, H, tohum, kis, lerp, cikis, yumusak, rgba } = C;

function kismi(pts, f) {
  if (f >= 1) return pts;
  if (f <= 0) return [];
  let L = 0; const d = [0];
  for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(L); }
  const hedef = L * f, out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (d[i] <= hedef) out.push(pts[i]);
    else { const g = (hedef - d[i - 1]) / (d[i] - d[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], g), lerp(pts[i - 1][1], pts[i][1], g)]); break; }
  }
  return out;
}
function incele(pts, adim = 8) { // çizgiyi sık noktalara böl
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / adim)); for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  out.push(pts[pts.length - 1]); return out;
}
function mum(ctx, pts, f, renk, lw, seed) {
  const p = kismi(incele(pts), f); if (p.length < 2) return;
  ctx.save(); ctx.strokeStyle = renk; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < 3; k++) {
    const r = tohum(seed * 31 + k * 977);
    ctx.globalAlpha = [0.85, 0.5, 0.35][k]; ctx.lineWidth = lw * [1, 0.7, 1.3][k];
    ctx.beginPath(); p.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * lw * 0.5, jy = y + (r() - 0.5) * lw * 0.5; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); }); ctx.stroke();
  }
  ctx.restore();
}
function tara(ctx, poly, f, renk, aralik, seed, a = 0.7) { // aşağıdan yukarı taranarak dolan
  if (f <= 0) return;
  const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
  const x0 = Math.min(...xs) - 200, x1 = Math.max(...xs) + 200, y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save(); ctx.clip(C.cokgen(poly)); ctx.beginPath(); ctx.rect(x0, y1 - (y1 - y0) * f - 4, x1 - x0, (y1 - y0) * f + 8); ctx.clip();
  const r = tohum(seed); ctx.strokeStyle = renk; ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let x = x0; x < x1; x += aralik) { ctx.lineWidth = aralik * (0.9 + r() * 0.5); ctx.beginPath(); ctx.moveTo(x + r() * 4, y1 + 10); ctx.lineTo(x + (y1 - y0) * 0.5 + r() * 6, y0 - 10); ctx.stroke(); }
  ctx.restore();
}

function ciz(ctx, S) {
  const u = S.u;
  // kâğıt
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(C.kagitDoku(), 0, 0);
  ctx.fillStyle = C.radyalGrad(ctx, W / 2, H * 0.45, H * 0.3, H * 0.8, [[0, 'rgba(120,90,60,0)'], [1, 'rgba(120,90,60,0.22)']]); ctx.fillRect(0, 0, W, H);
  const a = (t0, sure) => kis((u - t0) / sure);
  // dağ
  const dag = [[170, 1020], [420, 520], [500, 420], [580, 520], [880, 1020]];
  tara(ctx, dag, a(0.55, 0.7), '#3d4458', 10, 3, 0.75);
  mum(ctx, dag, a(0.4, 0.6), '#2a2f40', 9, 1);
  const kar = [[430, 540], [500, 420], [570, 540], [535, 515], [500, 545], [465, 515], [430, 540]];
  tara(ctx, kar, a(1.0, 0.3), '#ffffff', 8, 4, 0.95);
  mum(ctx, kar, a(0.95, 0.35), '#9fb0c8', 5, 2);
  // sarı ışık
  const li = a(1.3, 0.35);
  if (li > 0) { const r = tohum(9); for (let k = 0; k < 30 * li; k++) { const an = k * 0.9, rr = 5 + (k % 6) * 4; mum(ctx, [[500 + Math.cos(an) * rr, 440 + Math.sin(an) * rr], [500 + Math.cos(an + 2.4) * rr, 440 + Math.sin(an + 2.4) * rr]], 1, '#f2c230', 9, 50 + k); }
    C.isik(ctx, 500, 440, 90 * li, '#ffd34a', 0.35, 'source-over'); }
  // evler
  [[150, 1060], [300, 1080], [760, 1070]].forEach(([x, y], i) => {
    const f = a(0.15 + i * 0.12, 0.5);
    mum(ctx, [[x, y], [x, y - 80], [x + 55, y - 125], [x + 110, y - 80], [x + 110, y], [x, y]], f, '#7a4a2c', 7, 10 + i);
    mum(ctx, [[x + 40, y], [x + 40, y - 40], [x + 70, y - 40], [x + 70, y]], a(0.45 + i * 0.12, 0.3), '#7a4a2c', 5, 20 + i);
  });
  // okul (bayraklı) + öğretmen
  const oX = 520, oY = 1120;
  mum(ctx, [[oX, oY], [oX, oY - 110], [oX + 150, oY - 110], [oX + 150, oY], [oX, oY]], a(1.5, 0.4), '#b0553a', 7, 30);
  mum(ctx, [[oX - 15, oY - 105], [oX + 75, oY - 170], [oX + 165, oY - 105]], a(1.7, 0.3), '#b0553a', 7, 31);
  mum(ctx, [[oX + 190, oY], [oX + 190, oY - 230]], a(1.8, 0.2), '#555', 5, 32);
  tara(ctx, [[oX + 192, oY - 230], [oX + 262, oY - 215], [oX + 192, oY - 195]], a(1.95, 0.2), '#d03a3a', 6, 33, 0.9);
  // öğretmen (bordo mont)
  const tX = 420, tY = 1130;
  mum(ctx, [[tX, tY - 120], [tX - 28, tY - 30], [tX + 28, tY - 30], [tX, tY - 120]], a(2.0, 0.3), '#8e2f3a', 9, 40);
  mum(ctx, [[tX - 12, tY - 30], [tX - 14, tY]], a(2.2, 0.1), '#4b5f86', 6, 41); mum(ctx, [[tX + 12, tY - 30], [tX + 14, tY]], a(2.25, 0.1), '#4b5f86', 6, 42);
  const kafa = []; for (let i = 0; i <= 16; i++) kafa.push([tX + Math.cos(i / 16 * 6.283) * 18, tY - 142 + Math.sin(i / 16 * 6.283) * 18]);
  mum(ctx, kafa, a(2.05, 0.2), '#5b3b29', 5, 43);
  // kırmızı atkılı çocuk
  const cX = 820, cY = 1150;
  mum(ctx, [[cX, cY - 90], [cX - 22, cY - 20], [cX + 22, cY - 20], [cX, cY - 90]], a(2.3, 0.25), '#2f3d63', 9, 50);
  const ck = []; for (let i = 0; i <= 16; i++) ck.push([cX + Math.cos(i / 16 * 6.283) * 15, cY - 110 + Math.sin(i / 16 * 6.283) * 15]);
  mum(ctx, ck, a(2.4, 0.15), '#211b1e', 5, 51);
  mum(ctx, [[cX - 18, cY - 90], [cX + 18, cY - 90], [cX + 30, cY - 50 + Math.sin(u * 5) * 3]], a(2.5, 0.25), '#c0392b', 8, 52);
  mum(ctx, [[cX - 10, cY - 20], [cX - 12, cY]], a(2.5, 0.1), '#6b6b70', 5, 53); mum(ctx, [[cX + 10, cY - 20], [cX + 12, cY]], a(2.55, 0.1), '#6b6b70', 5, 54);
  // yer çizgisi
  mum(ctx, [[90, 1150], [400, 1140], [700, 1155], [990, 1145]], a(0.1, 0.6), '#8a7a5a', 5, 60);
  // mavi kar taneleri
  const kg = a(2.5, 0.4);
  if (kg > 0) { const r = tohum(70); for (let i = 0; i < 22; i++) { const x = 100 + r() * 880, y0 = 260 + r() * 800, sp = 20 + r() * 25; const y = y0 + (u - 2.5) * sp; const rr = 7 + r() * 6;
    ctx.save(); ctx.globalAlpha = kg * 0.85; ctx.strokeStyle = '#5a8fd0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3 + i; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * rr, y - Math.sin(an) * rr); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); ctx.stroke(); }
    ctx.restore(); } }
  // yazılar
  const t1 = a(2.6, 0.9);
  if (t1 > 0) {
    const metin = 'Yoklamada bir isim fazlaydı...';
    const n = Math.floor(metin.length * t1);
    ctx.save(); ctx.font = '66px ElYazisi'; ctx.fillStyle = '#3a3040'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const gen = ctx.measureText(metin).width;
    ctx.fillText(metin.slice(0, n), W / 2 - gen / 2, 1330);
    ctx.restore();
  }
  const t2 = a(3.3, 0.45);
  if (t2 > 0) {
    ctx.save(); ctx.globalAlpha = t2; ctx.font = 'bold 84px Sans2'; ctx.fillStyle = '#c0392b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const sc = lerp(1.12, 1, cikis(t2)); ctx.translate(W / 2, 1480); ctx.scale(sc, sc);
    ctx.letterSpacing = '6px'; ctx.fillText('2. BÖLÜM YAKINDA', 0, 0);
    ctx.restore();
  }
  const t3 = a(3.7, 0.5);
  if (t3 > 0) {
    ctx.save(); ctx.globalAlpha = t3 * 0.85; ctx.font = '54px Serif2'; ctx.fillStyle = '#5a5560'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '18px'; ctx.fillText('KIŞ GELİNCE', W / 2 + 9, 1600);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = t3 * 0.5; ctx.strokeStyle = '#5a5560'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 220, 1650); ctx.lineTo(W / 2 + 220, 1650); ctx.stroke(); ctx.restore();
  }
  // giriş: siyahtan açılış
  const g = 1 - kis(u / 0.35); if (g > 0) { ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(0, 0, W, H); }
  // çıkış: siyaha
  const c2 = kis((u - (S.d - 0.45)) / 0.45); if (c2 > 0) { ctx.fillStyle = `rgba(0,0,0,${c2})`; ctx.fillRect(0, 0, W, H); }
}

module.exports = { ciz, mum, tara, kismi, incele };
