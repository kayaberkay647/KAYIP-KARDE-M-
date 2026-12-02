/* ANNESİNİN KUZUSU — mekânlar (sahne koordinatı 1080x1920) */
'use strict';

/* ---------------- ortak yardımcılar ---------------- */
function isikHuzmesi(ctx, pts, renk = '#fff1cf', a = 0.16) { // pencereden düşen ışık (dörtgen)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
  g.addColorStop(0, rgba(renk, a)); g.addColorStop(1, rgba(renk, 0));
  ctx.fillStyle = g; cokgen(ctx, pts); ctx.fill(); ctx.restore();
}
function tulPerde(ctx, x, y, w, h, t, a = 0.55) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fffaf2';
  ctx.beginPath(); ctx.moveTo(x, y);
  for (let i = 0; i <= 12; i++) ctx.lineTo(x + w * i / 12 + Math.sin(t * 0.6 + i) * 3, y + h + Math.sin(i * 1.7) * 6);
  ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#e9e1d3'; ctx.lineWidth = 5;
  for (let i = 1; i < 10; i++) { const xx = x + w * i / 10; ctx.beginPath(); ctx.moveTo(xx, y); ctx.bezierCurveTo(xx + 6, y + h * 0.4, xx - 6 + Math.sin(t * 0.6 + i) * 3, y + h * 0.7, xx + Math.sin(t * 0.6 + i) * 3, y + h); ctx.stroke(); }
  ctx.restore();
}
function zeminAO(ctx, y, a = 0.25) { const g = ctx.createLinearGradient(0, y - 30, 0, y + 40); g.addColorStop(0, 'rgba(60,35,25,0)'); g.addColorStop(0.45, `rgba(60,35,25,${a})`); g.addColorStop(1, 'rgba(60,35,25,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - 30, W, 70); }
function ahsap(ctx, p, renk, renkG, yatay = true, tohum = 1) { // ahşap damar dokulu dolgu
  boya(ctx, p, renk, null, CIZ, lwM);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(renkG, 0.35); ctx.lineWidth = 2;
  const r = rng(tohum);
  for (let i = 0; i < 40; i++) { const o = r() * 2000; ctx.beginPath(); if (yatay) { ctx.moveTo(0, o); ctx.bezierCurveTo(300, o + r() * 20 - 10, 700, o + r() * 20 - 10, 1100, o); } else { ctx.moveTo(o / 1.8, 0); ctx.bezierCurveTo(o / 1.8 + r() * 16 - 8, 600, o / 1.8 + r() * 16 - 8, 1300, o / 1.8, 2000); } ctx.stroke(); }
  ctx.restore();
}
function cicekVazo(ctx, x, y, s, t, renk = '#ffffff') { // papatya buketi
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#6f9a55'; ctx.lineWidth = 3;
  const r = rng(7);
  const cicek = [];
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.6, l = 60 + r() * 50, sw = Math.sin(t * 0.9 + i) * 0.02; const ex = Math.cos(a + sw) * l, ey = -30 + Math.sin(a + sw) * l; ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(ex * 0.4, -30 + ey * 0.5, ex, ey); ctx.stroke(); cicek.push([ex, ey]); }
  for (const [ex, ey] of cicek) { ctx.save(); ctx.translate(ex, ey); for (let k = 0; k < 9; k++) { ctx.rotate(TAU / 9); ctx.fillStyle = renk; ctx.beginPath(); ctx.ellipse(0, -8, 3.2, 7.5, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f2c04a'; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, TAU); ctx.fill(); ctx.restore(); }
  const v = new Path2D(); v.moveTo(-22, -26); v.bezierCurveTo(-34, 0, -26, 30, -16, 36); v.lineTo(16, 36); v.bezierCurveTo(26, 30, 34, 0, 22, -26); v.closePath();
  boya(ctx, v, 'rgba(225,238,240,0.85)', { r: 'rgba(180,205,210,0.9)', dx: 5, dy: 0 }, CIZ, 1.6);
  ctx.restore();
}
function cerceveBotanik(ctx, x, y, w, h, tohum = 1) {
  cerceveCiz(ctx, x, y, w, h, (g, X, Y, WW, HH) => {
    g.fillStyle = '#f6efe2'; g.fillRect(X, Y, WW, HH); const r = rng(tohum);
    g.strokeStyle = '#6e8f5c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X + WW / 2, Y + HH * 0.92); g.quadraticCurveTo(X + WW * 0.45, Y + HH * 0.5, X + WW * 0.52, Y + HH * 0.1); g.stroke();
    for (let i = 0; i < 7; i++) { const yy = Y + HH * (0.2 + i * 0.1), tr = i % 2 ? 1 : -1; g.fillStyle = i % 3 ? '#8fb07a' : '#6e8f5c'; g.beginPath(); g.ellipse(X + WW / 2 + tr * 14, yy, 14, 6, tr * 0.5, 0, TAU); g.fill(); }
  }, '#b58a62');
}
function sarkitLamba(ctx, x, yTepe, yAlt, w, acik, renk = '#e9d7b8') {
  ctx.strokeStyle = '#3b2b25'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yTepe); ctx.lineTo(x, yAlt); ctx.stroke();
  const p = new Path2D(); p.moveTo(x - w * 0.18, yAlt); p.quadraticCurveTo(x - w * 0.5, yAlt + w * 0.18, x - w * 0.5, yAlt + w * 0.32); p.lineTo(x + w * 0.5, yAlt + w * 0.32); p.quadraticCurveTo(x + w * 0.5, yAlt + w * 0.18, x + w * 0.18, yAlt); p.closePath();
  boya(ctx, p, renk, { r: koyu(renk, 0.15), dx: 6, dy: 0 }, CIZ, lwM);
  if (acik) { ctx.fillStyle = '#fff3d2'; ctx.beginPath(); ctx.ellipse(x, yAlt + w * 0.32, w * 0.46, w * 0.06, 0, 0, TAU); ctx.fill(); }
}
function kaktusSaksi(ctx, x, y, s, t, renk = '#c98762') { bitkiCiz(ctx, x, y, s, renk, t); }
function sarmasik(ctx, x, y, uz, t, tohum = 1) { // raftan sarkan bitki
  const r = rng(tohum);
  for (let k = 0; k < 4; k++) { let px = x + (k - 1.5) * 14, py = y; const n = 8 + Math.floor(r() * 6);
    ctx.strokeStyle = '#5f8a4c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py);
    const pts = []; for (let i = 0; i < n; i++) { px += Math.sin(i * 0.9 + k + t * 0.6) * 6; py += uz / n; ctx.lineTo(px, py); pts.push([px, py]); } ctx.stroke();
    for (const [qx, qy] of pts) { ctx.fillStyle = r() < 0.5 ? '#79a862' : '#5f8a4c'; ctx.beginPath(); ctx.ellipse(qx + 6, qy, 8, 5, 0.6, 0, TAU); ctx.fill(); }
  }
}

/* ================= YATAK ODASI ================= */
function mekanYatak(ctx, t, o = {}) {
  const gece = !!o.gece;
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1520, gece ? [[0, '#5b4d5e'], [1, '#6d5c69']] : [[0, '#f2e4cf'], [1, '#ead6bc']]); ctx.fillRect(0, 0, W, 1520);
  duvarDesen(ctx, 0, 0, W, 1520, gece ? 'rgba(255,235,220,0.05)' : 'rgba(170,130,95,0.08)', 'cizgi', 60);
  // pencere
  pencereCiz(ctx, 720, 300, 330, 690, g => {
    if (gece) { g.fillStyle = degrade(g, 0, 300, 0, 990, [[0, '#18234a'], [1, '#3f3d6c']]); g.fillRect(720, 300, 330, 690); yildizlar(g, t, 720, 300, 330, 300, 30, 4); ayCiz(g, 960, 400, 34); }
    else { g.fillStyle = degrade(g, 0, 300, 0, 990, [[0, '#cfe8f6'], [1, '#f6f2df']]); g.fillRect(720, 300, 330, 690); for (const [xx, yy, r, c] of [[760, 820, 120, '#9cc583'], [980, 760, 150, '#86b56f'], [880, 900, 130, '#a9cd8e']]) { g.fillStyle = c; g.beginPath(); g.arc(xx + Math.sin(t * 0.5 + xx) * 4, yy, r, 0, TAU); g.fill(); } isikTopu(g, 1000, 380, 260, '#fffbe8', 0.7); }
  }, { cerceve: '#f7f1e8', cerceveG: '#d8cbb8', yatay: 0.5 });
  if (!gece) tulPerde(ctx, 710, 285, 350, 720, t, 0.5);
  perdeCiz(ctx, 650, 270, 120, 900, gece ? '#a8879a' : '#e3c9b2', gece ? '#86677a' : '#c9a98f', 1, t, 0.5);
  // botanik çerçeveler
  cerceveBotanik(ctx, 420, 420, 130, 170, 3); cerceveBotanik(ctx, 575, 470, 110, 140, 5);
  // gardırop (açık)
  const gd = new Path2D(); gd.rect(-10, 300, 300, 1240); ahsap(ctx, gd, '#a9775a', '#7e543c', false, 2);
  const ic = new Path2D(); ic.rect(20, 340, 240, 1080); boya(ctx, ic, '#5a3d30', null, CIZ, lwM);
  ctx.fillStyle = '#7a5644'; ctx.fillRect(20, 520, 240, 14); ctx.strokeStyle = '#9b9ba3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(30, 560); ctx.lineTo(250, 560); ctx.stroke();
  const elb = ['#f4f2ee', '#8fb0d8', '#2f3138', '#e9d3c7', '#a7b39a', '#f4f2ee', '#6f8fbd'];
  elb.forEach((c, i) => { const x = 45 + i * 31; ctx.strokeStyle = '#8d8d95'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 575); ctx.stroke(); const p = new Path2D(); p.moveTo(x - 16, 580); p.lineTo(x + 16, 580); p.lineTo(x + 14, 820 + (i % 3) * 40); p.lineTo(x - 14, 820 + (i % 3) * 40); p.closePath(); boya(ctx, p, c, { r: koyu(c, 0.18), dx: 4, dy: 0 }, CIZ, 1.5); });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = ['#e8d6c9', '#c9b8d8', '#b8cfa6'][(i + j) % 3]; const p = new Path2D(); p.roundRect(35 + j * 110, 380 + i * 42, 95, 36, 6); boya(ctx, p, c, null, CIZ, 1.4); }
  // kapak (açık, perspektifte)
  const kp = new Path2D(); kp.moveTo(290, 300); kp.lineTo(360, 330); kp.lineTo(360, 1520); kp.lineTo(290, 1540); kp.closePath(); ahsap(ctx, kp, '#b98a6b', '#8a5f45', false, 4);
  // komodin + lamba + parfüm
  const km = new Path2D(); km.roundRect(370, 1190, 170, 310, 10); ahsap(ctx, km, '#a9775a', '#7e543c', true, 6);
  ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(385, 1230, 140, 110); ctx.strokeRect(385, 1355, 140, 120); ctx.fillStyle = '#d9b47c'; ctx.beginPath(); ctx.arc(455, 1285, 7, 0, TAU); ctx.arc(455, 1415, 7, 0, TAU); ctx.fill();
  lambaCiz(ctx, 410, 1192, 1.15, gece ? '#ffe4b0' : '#f3e2c4');
  for (const [x, h, c] of [[470, 46, 'rgba(240,200,210,0.85)'], [500, 34, 'rgba(210,225,240,0.85)']]) { const p = new Path2D(); p.roundRect(x - 10, 1190 - h, 20, h, 5); boya(ctx, p, c, null, CIZ, 1.5); ctx.fillStyle = '#d6b066'; ctx.fillRect(x - 5, 1190 - h - 10, 10, 10); }
  if (o.telefon) o.telefon(ctx);
  // yatak
  const bas = new Path2D(); bas.moveTo(560, 1210); bas.lineTo(560, 880); bas.quadraticCurveTo(560, 830, 620, 830); bas.lineTo(1100, 830); bas.lineTo(1100, 1210); bas.closePath();
  ahsap(ctx, bas, '#b48463', '#88593f', false, 8);
  for (const [x, w] of [[600, 220], [840, 240]]) { const p = new Path2D(); p.roundRect(x, 980, w, 130, 55); boya(ctx, p, gece ? '#e6dce3' : '#fbf6ef', { r: gece ? '#c9bcc6' : '#e3d7c8', dx: 0, dy: -12 }, CIZ, lwM); }
  const yb = new Path2D(); yb.roundRect(545, 1110, 560, 420, 22); ahsap(ctx, yb, '#a57557', '#7e543c', true, 9);
  // çiçekli nevresim
  const nv = new Path2D(); nv.moveTo(555, 1100); nv.bezierCurveTo(700, 1080, 900, 1090, 1100, 1085); nv.lineTo(1100, 1330); nv.bezierCurveTo(900, 1345, 700, 1340, 555, 1330); nv.closePath();
  boya(ctx, nv, gece ? '#e8dbe2' : '#fbf1ec', { r: gece ? '#cfbcc8' : '#ead9d0', dx: 0, dy: -14 }, CIZ, lwM);
  ctx.save(); ctx.clip(nv); desenCiz(ctx, nv, 'cicek', 60, rgba('#d9838f', 0.55), 540, 1080, 580, 270); desenCiz(ctx, nv, 'nokta', 40, rgba('#8fb07a', 0.6), 560, 1095, 560, 260); ctx.restore();
  // örgü battaniye (ayak ucunda, sarkan)
  const bt = new Path2D(); bt.moveTo(840, 1160); bt.bezierCurveTo(950, 1150, 1050, 1150, 1100, 1160); bt.lineTo(1100, 1560); bt.bezierCurveTo(1000, 1575, 900, 1560, 860, 1540); bt.closePath();
  boya(ctx, bt, '#d98a8e', { r: '#bd6f74', dx: 12, dy: 0 }, CIZ, lwM);
  ctx.save(); ctx.clip(bt); ctx.strokeStyle = 'rgba(150,70,80,0.35)'; ctx.lineWidth = 3; for (let x = 850; x < 1100; x += 16) { ctx.beginPath(); for (let y = 1150; y < 1580; y += 14) { ctx.moveTo(x, y); ctx.lineTo(x + 6, y + 7); ctx.lineTo(x + 12, y); } ctx.stroke(); } ctx.restore();
  // çamaşır yığını
  if (o.camasir) { const r = rng(3); for (let i = 0; i < 6; i++) { const c = ['#9fb8d8', '#f0dfd2', '#c3d1aa', '#e8b8c2', '#f6f3ee', '#7b86a8'][i]; const p = new Path2D(); p.roundRect(880 + (i % 2) * 70 + r() * 10, 1060 - Math.floor(i / 2) * 26, 110, 30, 8); boya(ctx, p, c, { r: koyu(c, 0.15), dx: 0, dy: -5 }, CIZ, 1.6); } }
  // zemin + halı
  tahtaZemin(ctx, 1520, gece ? '#6e5048' : '#c9996f', gece ? '#4f3730' : '#a77a54'); zeminAO(ctx, 1520, 0.22);
  const hl = new Path2D(); hl.ellipse(560, 1720, 470, 120, 0, 0, TAU); boya(ctx, hl, gece ? '#9c8a96' : '#efe3d3', null, null, 0);
  ctx.save(); ctx.clip(hl); duvarDesen(ctx, 80, 1600, 960, 240, gece ? 'rgba(80,60,70,0.25)' : 'rgba(190,140,120,0.3)', 'baklava', 56); ctx.restore();
  if (!gece) { isikHuzmesi(ctx, [[720, 990], [1050, 990], [760, 1900], [300, 1900]], '#fff3d6', 0.2); tozlar(ctx, t, 500, 700, 560, 900, 26, '#fff6dc', 0.4, 2); }
}
function puf(ctx, x, y, s) { // örgü puf (ön plan)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.ellipse(0, 0, 130, 85, 0, 0, TAU); boya(ctx, p, '#e9ddc9', { r: '#cfbfa5', dx: 18, dy: 6 }, CIZ, 2);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(160,140,110,0.5)'; ctx.lineWidth = 6; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.ellipse(i * 22, 0, 12, 90, 0, 0, TAU); ctx.stroke(); } ctx.restore();
  ctx.restore();
}

/* ================= MUTFAK + YEMEK MASASI ================= */
function mekanMutfakK(ctx, t, o = {}) {
  const ak = !!o.aksam;
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1430, ak ? [[0, '#6a5a52'], [1, '#806b5d']] : [[0, '#f3e7d4'], [1, '#ecdcc4']]); ctx.fillRect(0, 0, W, 1430);
  // pencere (tezgahın üstü)
  pencereCiz(ctx, 590, 400, 320, 360, g => {
    if (ak) { g.fillStyle = degrade(g, 0, 400, 0, 760, [[0, '#24305e'], [1, '#6a557a']]); g.fillRect(590, 400, 320, 360); sehirSiluet(g, 580, 760, 340, 140, '#2f2c4e', '#ffcf86', 12); }
    else { g.fillStyle = degrade(g, 0, 400, 0, 760, [[0, '#cbe7f7'], [1, '#f4f1dd']]); g.fillRect(590, 400, 320, 360); g.fillStyle = '#9cc583'; g.beginPath(); g.arc(640, 760, 110, 0, TAU); g.arc(860, 740, 130, 0, TAU); g.fill(); isikTopu(g, 860, 450, 220, '#fffbe8', 0.7); }
  }, { cerceve: '#f7f1e8', cerceveG: '#d8cbb8', yatay: 0.5 });
  // üst dolaplar (adaçayı yeşili) + açık raf
  const dz = ak ? '#7f8c72' : '#a9b99b', dzG = ak ? '#66725b' : '#8c9d7e';
  for (const [x, w] of [[0, 280], [280, 260], [960, 140]]) { const p = new Path2D(); p.rect(x, 200, w, 380); boya(ctx, p, dz, { r: dzG, dx: -8, dy: 0 }, CIZ, lwM); ctx.strokeStyle = rgba(dzG, 0.9); ctx.lineWidth = 3; ctx.strokeRect(x + 18, 225, w - 36, 330); ctx.fillStyle = '#d9b47c'; ctx.beginPath(); ctx.arc(x + w - 36, 520, 6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#b48463'; ctx.fillRect(560, 300, 380, 16); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(560, 300, 380, 16);
  for (let i = 0; i < 6; i++) { const x = 580 + i * 58, h = 40 + (i % 3) * 14, c = ['#e8a64f', '#d9534f', '#f2e3c9', '#7dbb6a', '#c98b5a', '#f2e3c9'][i]; const p = new Path2D(); p.roundRect(x, 300 - h, 40, h, 6); boya(ctx, p, rgba(c, 0.9), null, CIZ, 1.4); ctx.fillStyle = '#b48463'; ctx.fillRect(x - 2, 300 - h - 8, 44, 9); }
  sarmasik(ctx, 920, 316, 220, t, 3);
  // tezgah arkası fayans + tezgah + alt dolaplar
  ctx.fillStyle = ak ? '#9b8a7a' : '#f7efe2'; ctx.fillRect(0, 580, W, 420);
  ctx.strokeStyle = ak ? 'rgba(60,40,30,0.18)' : 'rgba(170,140,110,0.25)'; ctx.lineWidth = 2; for (let y = 600; y < 1000; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (y / 40 % 2) * 40; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); } }
  // buzdolabı (sol)
  const bz = new Path2D(); bz.roundRect(-10, 380, 200, 1050, 16); boya(ctx, bz, ak ? '#b9b8b6' : '#eceae6', { r: ak ? '#9a9997' : '#d3d1cc', dx: -12, dy: 0 }, CIZ, lwM);
  ctx.fillStyle = '#a7a6a3'; ctx.fillRect(160, 600, 10, 180); ctx.fillRect(160, 860, 10, 150); ctx.strokeStyle = CIZ; ctx.beginPath(); ctx.moveTo(-10, 820); ctx.lineTo(190, 820); ctx.stroke();
  for (const [x, y, c] of [[40, 470, '#f29b8a'], [100, 500, '#9cc5e8'], [60, 640, '#f2d06b']]) { ctx.fillStyle = c; ctx.fillRect(x, y, 34, 28); }
  ctx.fillStyle = ak ? '#c7b8a5' : '#e7d9c2'; ctx.fillRect(190, 990, W, 26); ctx.strokeStyle = CIZ; ctx.strokeRect(190, 990, W, 26);
  const ad = new Path2D(); ad.rect(190, 1016, W, 414); boya(ctx, ad, dz, { r: dzG, dx: 0, dy: -10 }, CIZ, lwM);
  for (let x = 210; x < W; x += 170) { ctx.strokeStyle = rgba(dzG, 0.95); ctx.lineWidth = 3; ctx.strokeRect(x, 1040, 150, 360); ctx.fillStyle = '#d9b47c'; ctx.beginPath(); ctx.arc(x + 130, 1080, 6, 0, TAU); ctx.fill(); }
  // tezgah üstü: çaydanlık + kesme tahtası + saksı
  if (!o.caydanlikYok) caydanlik(ctx, 330, 990, 1.0, t, o.caydanlikBos);
  const kt = new Path2D(); kt.roundRect(760, 870, 120, 120, 14); ahsap(ctx, kt, '#c99b6a', '#a27548', false, 11);
  bitkiCiz(ctx, 470, 990, 0.65, '#d9a07c', t);
  sarkitLamba(ctx, 540, 0, 520, 280, ak, ak ? '#e2cfae' : '#efe1c6');
  tahtaZemin(ctx, 1430, ak ? '#7a5a48' : '#c69a72', ak ? '#5a4033' : '#a47852'); zeminAO(ctx, 1430, 0.2);
  if (!ak) { isikHuzmesi(ctx, [[590, 760], [910, 760], [1000, 1500], [500, 1500]], '#fff3d6', 0.16); tozlar(ctx, t, 520, 400, 500, 900, 20, '#fff6dc', 0.35, 5); }
}
function caydanlik(ctx, x, y, s, t, bos) { // Türk çaydanlığı (üst üste iki demlik)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const alt = new Path2D(); alt.moveTo(-60, 0); alt.bezierCurveTo(-70, -60, -50, -95, 0, -98); alt.bezierCurveTo(50, -95, 70, -60, 60, 0); alt.closePath();
  boya(ctx, alt, '#d8dcdf', { r: '#aab0b5', dx: 14, dy: 0 }, CIZ, 2.2);
  ctx.strokeStyle = CIZ; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(55, -60); ctx.quadraticCurveTo(95, -70, 100, -110); ctx.stroke(); ctx.strokeStyle = '#d8dcdf'; ctx.lineWidth = 3; ctx.stroke();
  const ust = new Path2D(); ust.moveTo(-34, -96); ust.bezierCurveTo(-42, -140, -28, -160, 0, -160); ust.bezierCurveTo(28, -160, 42, -140, 34, -96); ust.closePath();
  boya(ctx, ust, '#e9ecee', { r: '#bfc5ca', dx: 8, dy: 0 }, CIZ, 2.2);
  ctx.fillStyle = '#2b2b30'; ctx.beginPath(); ctx.arc(0, -166, 8, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -120, 52, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  if (!bos) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { const ph = t * 1.3 + i; ctx.beginPath(); ctx.moveTo(100, -115); ctx.bezierCurveTo(100 + Math.sin(ph) * 10, -140, 100 - Math.sin(ph) * 10, -165, 104, -190); ctx.stroke(); } }
  ctx.restore();
}
function cayBardagi(ctx, x, y, s, dolu = 1) { // ince belli bardak + tabak
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.ellipse(0, -1, 18, 4, 0, 0, TAU); ctx.fill();
  const b = new Path2D(); b.moveTo(-11, -48); b.bezierCurveTo(-13, -30, -5, -26, -7, -14); b.bezierCurveTo(-9, -6, -12, -4, -10, -2); b.lineTo(10, -2); b.bezierCurveTo(12, -4, 9, -6, 7, -14); b.bezierCurveTo(5, -26, 13, -30, 11, -48); b.closePath();
  ctx.fillStyle = 'rgba(235,245,250,0.55)'; ctx.fill(b);
  if (dolu > 0) { ctx.save(); ctx.clip(b); ctx.fillStyle = '#b8461f'; ctx.fillRect(-14, -48 + 46 * (1 - dolu * 0.85), 28, 50); ctx.restore(); }
  ctx.strokeStyle = 'rgba(80,60,50,0.8)'; ctx.lineWidth = 1.5; ctx.stroke(b);
  ctx.restore();
}
function masaK(ctx, x0, x1, y, o = {}) { // ahşap masa + ekose örtü
  const ust = new Path2D(); ust.moveTo(x0 + 40, y); ust.lineTo(x1 - 10, y); ust.lineTo(x1 + 30, y + 90); ust.lineTo(x0, y + 90); ust.closePath();
  ahsap(ctx, ust, '#c89566', '#a2714a', true, 21);
  const on = new Path2D(); on.rect(x0, y + 90, x1 + 30 - x0, 36); boya(ctx, on, '#a87850', null, CIZ, lwM);
  ctx.fillStyle = '#8a5f3c'; for (const xx of [x0 + 30, x1 - 20]) { ctx.fillRect(xx, y + 126, 32, 600); ctx.strokeStyle = CIZ; ctx.strokeRect(xx, y + 126, 32, 600); }
  // ekose örtü şeridi
  const or = new Path2D(); or.moveTo((x0 + x1) / 2 - 70, y); or.lineTo((x0 + x1) / 2 + 70, y); or.lineTo((x0 + x1) / 2 + 95, y + 90); or.lineTo((x0 + x1) / 2 + 95, y + 260); or.lineTo((x0 + x1) / 2 - 45, y + 260); or.lineTo((x0 + x1) / 2 - 45, y + 90); or.closePath();
  boya(ctx, or, o.ortu || '#f4ead8', null, CIZ, 1.8);
  ctx.save(); ctx.clip(or); ctx.fillStyle = rgba(o.ortuDesen || '#7d9a6a', 0.35); for (let xx = (x0 + x1) / 2 - 80; xx < (x0 + x1) / 2 + 110; xx += 24) ctx.fillRect(xx, y, 10, 270); for (let yy = y; yy < y + 270; yy += 24) ctx.fillRect((x0 + x1) / 2 - 80, yy, 200, 10); ctx.restore();
}
function kahvaltiSofrasi(ctx, y, t) {
  // ekmek sepeti
  const sp = new Path2D(); sp.ellipse(300, y + 30, 95, 38, 0, 0, TAU); boya(ctx, sp, '#c9955a', { r: '#a4733d', dx: 8, dy: 4 }, CIZ, 2);
  ctx.save(); ctx.clip(sp); ctx.strokeStyle = 'rgba(120,80,40,0.5)'; ctx.lineWidth = 3; for (let x = 200; x < 400; x += 14) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y + 70); ctx.stroke(); } ctx.restore();
  for (const [x, yy, r] of [[265, y + 6, 40], [330, y + 2, 44]]) { const p = new Path2D(); p.ellipse(x, yy, r, 20, -0.2, 0, TAU); boya(ctx, p, '#e2a35e', { r: '#c07d3c', dx: 4, dy: 5 }, CIZ, 1.6); ctx.fillStyle = 'rgba(255,240,210,0.6)'; ctx.fillRect(x - 20, yy - 6, 30, 3); }
  // simit
  ctx.strokeStyle = '#b5702e'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(420, y + 40, 34, 14, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,210,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.stroke(); ctx.setLineDash([]);
  // kaseler: zeytin, domates, peynir, salatalık, bal
  const kase = (x, yy, r, ic, icDes) => { const p = new Path2D(); p.ellipse(x, yy, r, r * 0.38, 0, 0, TAU); boya(ctx, p, '#f8f5ef', { r: '#ddd7cd', dx: 4, dy: 3 }, CIZ, 1.6); ctx.save(); ctx.clip(p); ctx.fillStyle = ic; ctx.beginPath(); ctx.ellipse(x, yy - r * 0.08, r * 0.8, r * 0.26, 0, 0, TAU); ctx.fill(); if (icDes) icDes(x, yy); ctx.restore(); };
  kase(520, y + 16, 46, '#2b2b2b', (x, yy) => { ctx.fillStyle = '#4a4a40'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x - 24 + i * 9, yy - 6 + (i % 2) * 6, 7, 5, 0, 0, TAU); ctx.fill(); } });
  kase(640, y + 30, 52, '#d94a3b', (x, yy) => { ctx.fillStyle = '#ef6a55'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 26 + i * 13, yy - 6, 9, 0, TAU); ctx.fill(); } });
  kase(760, y + 12, 44, '#fbf7e8', (x, yy) => { ctx.fillStyle = '#f1ead2'; ctx.fillRect(x - 24, yy - 14, 46, 18); });
  kase(870, y + 30, 40, '#8cc06a', (x, yy) => { ctx.fillStyle = '#dff0c9'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 18 + i * 12, yy - 5, 6, 0, TAU); ctx.fill(); } });
  const bal = new Path2D(); bal.roundRect(940, y - 30, 46, 54, 10); boya(ctx, bal, 'rgba(240,180,70,0.9)', null, CIZ, 1.6); ctx.fillStyle = '#c99b6a'; ctx.fillRect(936, y - 40, 54, 12);
}
function aksamSofrasi(ctx, y, t) {
  // tencere (yemek) + salata + ekmek + tabaklar
  const tn = new Path2D(); tn.ellipse(330, y + 20, 120, 44, 0, 0, TAU); boya(ctx, tn, '#4b4f57', { r: '#33363c', dx: 10, dy: 4 }, CIZ, 2);
  ctx.fillStyle = '#9a4a24'; ctx.beginPath(); ctx.ellipse(330, y + 12, 100, 30, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e9c98a'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(270 + i * 20, y + 8 + (i % 2) * 8, 9, 5, i, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { const ph = t * 1.2 + i * 1.7; ctx.beginPath(); ctx.moveTo(290 + i * 40, y - 10); ctx.bezierCurveTo(290 + i * 40 + Math.sin(ph) * 8, y - 40, 290 + i * 40 - Math.sin(ph) * 8, y - 70, 294 + i * 40, y - 100); ctx.stroke(); }
  const sl = new Path2D(); sl.ellipse(760, y + 26, 100, 38, 0, 0, TAU); boya(ctx, sl, '#f8f5ef', { r: '#ddd7cd', dx: 5, dy: 3 }, CIZ, 2);
  ctx.save(); ctx.clip(sl); const r = rng(9); for (let i = 0; i < 26; i++) { ctx.fillStyle = ['#7dbb6a', '#5f9e4f', '#e24c3c', '#f2e9d0'][i % 4]; ctx.beginPath(); ctx.ellipse(680 + r() * 160, y + 4 + r() * 36, 10, 6, r() * 3, 0, TAU); ctx.fill(); } ctx.restore();
  const ek = new Path2D(); ek.roundRect(900, y - 10, 130, 60, 18); boya(ctx, ek, '#c9955a', null, CIZ, 2); ctx.fillStyle = '#e2b071'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(930 + i * 36, y + 4, 20, 14, 0, 0, TAU); ctx.fill(); }
  for (const x of [540, 960]) { ctx.fillStyle = 'rgba(225,240,248,0.7)'; ctx.beginPath(); ctx.roundRect(x - 18, y - 60, 36, 66, 6); ctx.fill(); ctx.strokeStyle = 'rgba(80,90,100,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  cicekVazo(ctx, 150, y + 10, 0.9, t);
}
function sandalyeArka(ctx, x, y, s) { // ön plandaki sandalye sırtı
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const r = '#b07d55', g = '#8a5f3c';
  for (const xx of [-110, 90]) { const p = new Path2D(); p.roundRect(xx, -260, 22, 560, 10); boya(ctx, p, r, { r: g, dx: 5, dy: 0 }, CIZ, 2.2); }
  const ust = new Path2D(); ust.roundRect(-120, -270, 240, 40, 14); boya(ctx, ust, r, { r: g, dx: 0, dy: -6 }, CIZ, 2.2);
  ctx.strokeStyle = CIZ; ctx.lineWidth = 2.2; ctx.fillStyle = r;
  ctx.save(); ctx.beginPath(); ctx.moveTo(-90, -230); ctx.lineTo(90, -40); ctx.lineTo(100, -60); ctx.lineTo(-80, -250); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(90, -230); ctx.lineTo(-90, -40); ctx.lineTo(-100, -60); ctx.lineTo(80, -250); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  const k = new Path2D(); k.roundRect(-140, -20, 280, 60, 18); boya(ctx, k, '#ece0cb', { r: '#cfc0a6', dx: 0, dy: -8 }, CIZ, 2.2);
  ctx.restore();
}

/* ================= SALON ================= */
function mekanSalon(ctx, t, o = {}) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#efe3d0'], [1, '#e7d6bd']]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, 640, 1500, 'rgba(170,130,95,0.07)', 'baklava', 80);
  // balkon kapısı / büyük pencere
  pencereCiz(ctx, 650, 240, 420, 1260, g => {
    g.fillStyle = degrade(g, 0, 240, 0, 1500, [[0, '#c7e5f6'], [0.6, '#eef3e2'], [1, '#d7e6c6']]); g.fillRect(650, 240, 420, 1260);
    for (const [xx, yy, r, c] of [[700, 900, 170, '#8fbd75'], [950, 820, 200, '#7cae66'], [820, 1050, 160, '#a2cb88'], [1040, 1100, 150, '#8fbd75']]) { g.fillStyle = c; g.beginPath(); g.arc(xx + Math.sin(t * 0.5 + xx) * 5, yy, r, 0, TAU); g.fill(); }
    g.fillStyle = '#e9e2d6'; g.fillRect(650, 1250, 420, 18); for (let x = 660; x < 1070; x += 34) g.fillRect(x, 1250, 8, 250);
    isikTopu(g, 1000, 350, 300, '#fffbe8', 0.8);
  }, { cerceve: '#f7f1e8', cerceveG: '#d8cbb8', yatay: 0.55, kalin: 20 });
  if (o.lekeler) { ctx.save(); ctx.globalAlpha = o.lekeler; ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(780 + i * 40, 560 + (i % 3) * 60, 30, 18, 0.4, 0, TAU); ctx.fill(); } ctx.restore(); }
  tulPerde(ctx, 600, 220, 150, 1300, t, 0.6);
  // giriş kapısı + askılık (sol)
  kapiCiz(ctx, 50, 560, 230, 940, '#a9774f', '#8a5a3c', 0);
  ctx.fillStyle = '#8a5f3c'; ctx.fillRect(300, 640, 150, 18); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(325 + i * 50, 672, 8, 0, TAU); ctx.fill(); }
  if (o.askida) o.askida(ctx);
  cerceveBotanik(ctx, 330, 420, 120, 160, 7);
  // lambader
  ctx.strokeStyle = '#3b2b25'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(560, 760); ctx.lineTo(560, 1500); ctx.stroke(); ctx.beginPath(); ctx.ellipse(560, 1500, 50, 12, 0, 0, TAU); ctx.fillStyle = '#3b2b25'; ctx.fill();
  const ab = new Path2D(); ab.moveTo(500, 760); ab.lineTo(620, 760); ab.lineTo(595, 660); ab.lineTo(525, 660); ab.closePath(); boya(ctx, ab, '#f1e2c4', null, CIZ, lwM);
  bitkiCiz(ctx, 990, 1500, 1.3, '#d9a07c', t);
  tahtaZemin(ctx, 1500, '#c99a70', '#a77a52'); zeminAO(ctx, 1500, 0.2);
  const hl = new Path2D(); hl.roundRect(100, 1580, 880, 300, 30); boya(ctx, hl, '#eadbc6', null, null, 0); ctx.save(); ctx.clip(hl); duvarDesen(ctx, 100, 1580, 880, 300, 'rgba(180,120,100,0.28)', 'baklava', 60); ctx.restore();
  isikHuzmesi(ctx, [[650, 1500], [1070, 1500], [900, 1920], [250, 1920]], '#fff3d6', 0.2);
  isikHuzmesi(ctx, [[650, 300], [1070, 300], [520, 1500], [80, 1500]], '#fff6e0', 0.08);
  tozlar(ctx, t, 300, 500, 700, 900, 24, '#fff6dc', 0.4, 6);
}
function kanepe(ctx, x0, x1, y, on) { // y: oturak üst çizgisi. on=false: sırt+oturak, on=true: kollar + ön
  const r = '#e6d8c3', g = '#c9b79c';
  if (!on) {
    const sr = new Path2D(); sr.roundRect(x0, y - 260, x1 - x0, 290, 40); boya(ctx, sr, r, { r: g, dx: 0, dy: -18 }, CIZ, lwM);
    const yast = [['#f0d0d4', 'cicek'], ['#b8c9a0', null], ['#efe4d0', 'cizgi'], ['#e8b8c2', 'cicek']];
    yast.forEach(([c, d], i) => { const xx = x0 + 70 + i * ((x1 - x0 - 140) / 4); const p = new Path2D(); p.roundRect(xx, y - 200, 150, 140, 36); boya(ctx, p, c, { r: koyu(c, 0.15), dx: 8, dy: 0 }, CIZ, 2); if (d) { ctx.save(); ctx.clip(p); desenCiz(ctx, p, d, 30, 'rgba(200,90,110,0.45)', xx, y - 200, 150, 140); ctx.restore(); } });
    const ot = new Path2D(); ot.roundRect(x0 + 10, y - 30, x1 - x0 - 20, 110, 30); boya(ctx, ot, r, { r: g, dx: 0, dy: -12 }, CIZ, lwM);
  } else {
    for (const [xa, xb] of [[x0 - 30, x0 + 70], [x1 - 70, x1 + 30]]) { const p = new Path2D(); p.roundRect(xa, y - 120, xb - xa, 260, 36); boya(ctx, p, r, { r: g, dx: 10, dy: 0 }, CIZ, lwM); }
    const on2 = new Path2D(); on2.roundRect(x0 + 10, y + 60, x1 - x0 - 20, 90, 20); boya(ctx, on2, koyu(r, 0.05), { r: g, dx: 0, dy: -10 }, CIZ, lwM);
    ctx.fillStyle = '#6b4a36'; for (const xx of [x0 + 20, x1 - 40]) ctx.fillRect(xx, y + 148, 20, 30);
  }
}
function sehpa(ctx, x, y, w, t) { // ön plandaki sehpa (papatya + kitap + mum)
  const ust = new Path2D(); ust.roundRect(x - w / 2, y, w, 50, 12); ahsap(ctx, ust, '#a8744d', '#80553a', true, 31);
  const on = new Path2D(); on.rect(x - w / 2 + 20, y + 50, w - 40, 200); boya(ctx, on, '#93633f', null, CIZ, lwM);
  cicekVazo(ctx, x - w * 0.2, y + 4, 1.25, t);
  for (const [c, h] of [['#8fa3c2', 22], ['#e3c9a8', 18]]) { const p = new Path2D(); p.roundRect(x + w * 0.08, y - h - (c === '#e3c9a8' ? 22 : 0), 150, h, 4); boya(ctx, p, c, null, CIZ, 1.6); }
  const tep = new Path2D(); tep.roundRect(x + w * 0.28, y - 16, 110, 16, 6); boya(ctx, tep, '#c99b6a', null, CIZ, 1.6);
}
function mont(ctx, x, y, s, a = 0, ac = 0) { // siyah mont (atılmış / tutulan)
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(-40, -50); p.quadraticCurveTo(0, -62 - ac * 8, 40, -50); p.lineTo(62 + ac * 20, 30); p.quadraticCurveTo(20, 50, 0, 44); p.quadraticCurveTo(-30, 52, -64 - ac * 18, 26); p.closePath();
  boya(ctx, p, '#2a2b31', { r: '#18191d', dx: 8, dy: 4 }, CIZ, 2);
  ctx.strokeStyle = 'rgba(120,125,140,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -55); ctx.lineTo(4, 42); ctx.stroke();
  for (const tr of [-1, 1]) { const q = new Path2D(); q.moveTo(tr * 38, -44); q.quadraticCurveTo(tr * (80 + ac * 10), -10, tr * (70 + ac * 30), 40 - ac * 10); q.lineTo(tr * (52 + ac * 26), 44); q.quadraticCurveTo(tr * 56, 0, tr * 30, -30); q.closePath(); boya(ctx, q, '#2a2b31', { r: '#18191d', dx: tr * 4, dy: 2 }, CIZ, 2); }
  ctx.restore();
}

/* ================= LAVABO (akşam) ================= */
function mekanLavabo(ctx, t, o = {}) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#6e5d55'], [1, '#85705f']]); ctx.fillRect(0, 0, W, 1500);
  pencereCiz(ctx, 560, 330, 360, 380, g => { g.fillStyle = degrade(g, 0, 330, 0, 710, [[0, '#2a345f'], [1, '#76587a']]); g.fillRect(560, 330, 360, 380); sehirSiluet(g, 550, 710, 380, 150, '#332d50', '#ffcf86', 17); yildizlar(g, t, 560, 330, 360, 160, 14, 9); }, { cerceve: '#efe6da', cerceveG: '#cdbfae', yatay: 0.5 });
  for (const [x, c] of [[600, '#c98762'], [700, '#e0a37f'], [820, '#c98762']]) bitkiCiz(ctx, x, 712, 0.45, c, t);
  // raf + tabaklar
  ctx.fillStyle = '#9a6e50'; ctx.fillRect(80, 470, 380, 16); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(80, 470, 380, 16);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = '#efe6da'; ctx.beginPath(); ctx.ellipse(120 + i * 40, 420, 16, 50, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = '#d9838f'; ctx.beginPath(); ctx.ellipse(120 + i * 40, 420, 10, 38, 0, 0, TAU); ctx.stroke(); }
  sarmasik(ctx, 400, 486, 240, t, 8);
  ctx.fillStyle = '#c9b8a2'; ctx.fillRect(0, 760, W, 420);
  ctx.strokeStyle = 'rgba(70,50,40,0.18)'; ctx.lineWidth = 2; for (let y = 780; y < 1180; y += 38) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (y / 38 % 2) * 38; x < W; x += 76) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 38); ctx.stroke(); } }
  for (const x of [220, 900]) sarkitLamba(ctx, x, 0, 200, 150, true, '#d9c7a6');
  tahtaZemin(ctx, 1500, '#77584a', '#58402f'); zeminAO(ctx, 1500, 0.2);
}
function tezgahOn(ctx, t, akis = 1, kopuk = 1) { // ön planda tezgah + evye + musluk
  const ust = new Path2D(); ust.moveTo(430, 1130); ust.lineTo(1100, 1130); ust.lineTo(1100, 1230); ust.lineTo(400, 1230); ust.closePath(); boya(ctx, ust, '#d9cbb5', { r: '#bfae94', dx: 0, dy: -10 }, CIZ, lwM);
  const ev = new Path2D(); ev.ellipse(770, 1175, 190, 42, 0, 0, TAU); boya(ctx, ev, '#9ea5ab', { r: '#7f868c', dx: 0, dy: -10 }, CIZ, lwM);
  ctx.save(); ctx.clip(ev);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#efe6da'; ctx.beginPath(); ctx.ellipse(690 + i * 40, 1180 + (i % 2) * 6, 44, 14, 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 1.4; ctx.stroke(); }
  if (kopuk) { ctx.fillStyle = 'rgba(255,255,255,0.92)'; const r = rng(4); for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(620 + r() * 300, 1168 + r() * 26 + Math.sin(t * 2 + i) * 2, 8 + r() * 12, 0, TAU); ctx.fill(); } }
  ctx.restore();
  // musluk
  ctx.strokeStyle = '#b8bec4'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(900, 1140); ctx.lineTo(900, 990); ctx.quadraticCurveTo(900, 950, 860, 950); ctx.lineTo(830, 960); ctx.stroke();
  ctx.strokeStyle = '#8e959b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(906, 1140); ctx.lineTo(906, 995); ctx.stroke();
  if (akis > 0) { ctx.save(); ctx.globalAlpha = 0.6 * akis; const g = ctx.createLinearGradient(820, 0, 840, 0); g.addColorStop(0, 'rgba(200,230,250,0.4)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(200,230,250,0.4)'); ctx.fillStyle = g; ctx.fillRect(820, 965, 18, 200); ctx.restore(); }
  // tezgah dolabı + kurulama bezi + bulaşık sepeti + deterjan
  const dl = new Path2D(); dl.rect(400, 1230, 700, 700); boya(ctx, dl, '#a9b99b', { r: '#8c9d7e', dx: 0, dy: -10 }, CIZ, lwM);
  for (let x = 420; x < 1100; x += 230) { ctx.strokeStyle = '#8c9d7e'; ctx.lineWidth = 3; ctx.strokeRect(x, 1260, 210, 640); ctx.fillStyle = '#d9b47c'; ctx.beginPath(); ctx.arc(x + 190, 1300, 6, 0, TAU); ctx.fill(); }
  const bez = new Path2D(); bez.moveTo(470, 1240); bez.lineTo(590, 1240); bez.lineTo(600, 1480); bez.lineTo(460, 1490); bez.closePath(); boya(ctx, bez, '#f4ece2', null, CIZ, 2);
  ctx.save(); ctx.clip(bez); ctx.fillStyle = 'rgba(200,70,80,0.5)'; for (let x = 460; x < 610; x += 22) ctx.fillRect(x, 1240, 9, 260); for (let y = 1240; y < 1500; y += 22) ctx.fillRect(460, y, 150, 9); ctx.restore();
  const sep = new Path2D(); sep.roundRect(440, 1010, 160, 130, 12); ctx.strokeStyle = '#c9c2b6'; ctx.lineWidth = 6; ctx.stroke(sep);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#efe6da'; ctx.beginPath(); ctx.ellipse(470 + i * 34, 1050, 12, 46, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 1.4; ctx.stroke(); }
  const dt = new Path2D(); dt.roundRect(980, 1020, 56, 112, 14); boya(ctx, dt, '#8fd0a6', { r: '#6cb487', dx: 6, dy: 0 }, CIZ, 1.8); ctx.fillStyle = '#ffffff'; ctx.fillRect(988, 1060, 40, 40);
  const sn = new Path2D(); sn.roundRect(620, 1112, 70, 26, 6); boya(ctx, sn, '#f2d24a', null, CIZ, 1.5); ctx.fillStyle = '#5bab5b'; ctx.fillRect(620, 1112, 70, 9);
}

/* ================= KAPANIŞ KARTI ================= */
function kapanisKarti(ctx, t, a1, a2) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, H, [[0, '#e3eff9'], [1, '#d3e5f4']]); ctx.fillRect(0, 0, W, H);
  vinyet(ctx, 0.1, '#7aa0c8', 0.4);
  // papatya (sol, uzun sap)
  const sal = Math.sin(t * 0.8) * 0.02;
  ctx.save(); ctx.translate(150, 1840); ctx.rotate(sal);
  ctx.strokeStyle = '#6f9a55'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-60, -500, 40, -900, -20, -1420); ctx.stroke();
  for (const [yy, tr] of [[-300, 1], [-520, -1], [-760, 1], [-980, -1], [-1180, 1]]) { ctx.fillStyle = '#7fa862'; ctx.save(); ctx.translate(tr * 6 + Math.sin(yy) * 20, yy); ctx.rotate(tr * 0.7); ctx.beginPath(); ctx.ellipse(tr * 34, 0, 40, 12, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.translate(-20, -1440);
  for (let i = 0; i < 18; i++) { ctx.save(); ctx.rotate(i / 18 * TAU + t * 0.05); const p = new Path2D(); p.ellipse(0, -62, 15, 52, 0, 0, TAU); boya(ctx, p, '#ffffff', { r: '#e6edf2', dx: 4, dy: 0 }, '#c9d3db', 1.5); ctx.restore(); }
  const o = new Path2D(); o.arc(0, 0, 30, 0, TAU); boya(ctx, o, '#f6c544', { r: '#dca52a', dx: 6, dy: 4 }, '#c79a2f', 1.5);
  ctx.restore();
  // metin
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2f3b4a';
  const sat = ['Bazı erkekler', 'evlenir ama', 'annesinin kuzusu', 'olmaktan', 'hiç vazgeçmez.'];
  sat.forEach((s, i) => { const a = i < 2 ? a1 : a2 * clamp((a2 * 5 - (i - 2)) / 1); if (a <= 0) return; ctx.globalAlpha = clamp(a); ctx.font = '700 96px "Caveat", cursive'; ctx.fillText(s, 600, 600 + i * 118 - (1 - clamp(a)) * 12); });
  ctx.restore();
  // kuzu (küçük çizim)
  if (a2 > 0.6) { ctx.save(); ctx.globalAlpha = clamp((a2 - 0.6) / 0.4); kuzu(ctx, 820, 1360, 1.3, t); ctx.restore(); }
}
function kuzu(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#3d3a40'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const xx of [-40, -15, 20, 45]) { ctx.beginPath(); ctx.moveTo(xx, 30); ctx.lineTo(xx, 70); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b9c4ce'; ctx.lineWidth = 2.5;
  for (const [xx, yy, r] of [[-50, 0, 34], [-15, -20, 38], [25, -18, 36], [55, 5, 30], [0, 18, 38], [-40, 28, 26], [40, 28, 26]]) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; for (const [xx, yy, r] of [[-50, 0, 32], [-15, -20, 36], [25, -18, 34], [55, 5, 28], [0, 18, 36], [-40, 28, 24], [40, 28, 24]]) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill(); }
  const b = new Path2D(); b.ellipse(-82, -30 + Math.sin(t * 2) * 2, 30, 26, -0.2, 0, TAU); boya(ctx, b, '#f3e3d6', null, '#8f7f74', 2.5);
  ctx.fillStyle = '#e9cbb8'; ctx.beginPath(); ctx.ellipse(-108, -40, 14, 7, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3d3a40'; ctx.beginPath(); ctx.arc(-90, -34 + Math.sin(t * 2) * 2, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f2a1ad'; ctx.beginPath(); ctx.arc(-96, -22, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-74, -58, 16, 0, TAU); ctx.fill(); ctx.strokeStyle = '#b9c4ce'; ctx.stroke();
  // kalp
  ctx.fillStyle = '#e88fa4'; ctx.fill(kalpYolu(-40, -110 - Math.abs(Math.sin(t * 2)) * 8, 14));
  ctx.restore();
}

/* ================= HAYAL BALONU ================= */
function hayalBalonu(ctx, cx, cy, w, h, k, bx, by, icCiz, t) {
  if (k <= 0.01) return;
  const s = eo(clamp(k)) * (k < 1 ? 1 : 1);
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  // küçük kabarcıklar (kafadan balona)
  for (let i = 0; i < 3; i++) { const q = (i + 1) / 4, x = lerp(bx, cx - w * 0.3, q), y = lerp(by, cy + h * 0.45, q), r = 8 + i * 7; if (k > 0.15 * i) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r * s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5a4a46'; ctx.lineWidth = 3; ctx.stroke(); } }
  const bulut = new Path2D(); const n = 11;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.cos(a) * w * 0.5 * s, y = cy + Math.sin(a) * h * 0.5 * s; bulut.moveTo(x + w * 0.16 * s, y); bulut.arc(x, y, w * 0.16 * s, 0, TAU); }
  bulut.moveTo(cx + w * 0.5 * s, cy); bulut.ellipse(cx, cy, w * 0.5 * s, h * 0.5 * s, 0, 0, TAU);
  ctx.fillStyle = '#fffdf8'; ctx.fill(bulut, 'nonzero');
  ctx.strokeStyle = '#5a4a46'; ctx.lineWidth = 4; ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.lineWidth = 10; ctx.stroke(bulut); ctx.restore();
  // iç sahne
  ctx.save(); const ic = new Path2D(); ic.ellipse(cx, cy, w * 0.5 * s * 0.98, h * 0.5 * s * 0.98, 0, 0, TAU); ctx.clip(ic);
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  icCiz(ctx);
  // sıcak, rüya gibi ton + parıltılar
  ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,214,150,0.55)'; ctx.fillRect(cx - w, cy - h, w * 2, h * 2); ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.2, cx, cy, Math.max(w, h) * 0.55); g.addColorStop(0, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(255,250,235,0.75)'); ctx.fillStyle = g; ctx.fillRect(cx - w, cy - h, w * 2, h * 2);
  for (let i = 0; i < 9; i++) { const px = cx + (hash(i * 3.1) - 0.5) * w * 0.8, py = cy + (hash(i * 5.3) - 0.5) * h * 0.8, tw = 0.5 + 0.5 * Math.sin(t * 4 + i * 2); yildizSekli(ctx, px, py, 8 + tw * 8, `rgba(255,236,170,${0.5 + 0.5 * tw})`, t + i); }
  ctx.restore();
  ctx.restore();
}
function utuMasasi(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8f949a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(60, 160); ctx.moveTo(90, 10); ctx.lineTo(-60, 160); ctx.stroke();
  const m = new Path2D(); m.moveTo(-180, 0); m.quadraticCurveTo(-200, -14, -170, -24); m.lineTo(170, -24); m.lineTo(170, 4); m.closePath(); boya(ctx, m, '#9fc3de', { r: '#7da4c4', dx: 0, dy: -4 }, CIZ, 2);
  desenCiz(ctx, m, 'nokta', 30, 'rgba(255,255,255,0.6)', -200, -30, 380, 40);
  ctx.restore();
}
function utu(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.moveTo(-40, 0); p.quadraticCurveTo(-36, -26, 10, -28); p.lineTo(42, -10); p.lineTo(44, 0); p.closePath(); boya(ctx, p, '#e9eef2', { r: '#c4ccd3', dx: 4, dy: 0 }, CIZ, 2);
  ctx.fillStyle = '#7fb0d8'; ctx.fillRect(-36, -4, 78, 6);
  ctx.strokeStyle = CIZ; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-24, -26); ctx.quadraticCurveTo(-10, -46, 14, -30); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const ph = t * 2 + i; ctx.beginPath(); ctx.moveTo(30 - i * 20, -30); ctx.bezierCurveTo(30 - i * 20 + Math.sin(ph) * 8, -50, 30 - i * 20 - Math.sin(ph) * 8, -70, 32 - i * 20, -90); ctx.stroke(); }
  ctx.restore();
}
function gomlekAski(ctx, x, y, s, renk = '#f6f4ef', parla = 0, t = 0) { // askıda gömlek
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#8d8d95'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(0, -24, 8, -24); ctx.moveTo(-40, 6); ctx.lineTo(0, -10); ctx.lineTo(40, 6); ctx.stroke();
  const p = new Path2D(); p.moveTo(-40, 4); p.lineTo(-62, 40); p.lineTo(-48, 50); p.lineTo(-36, 34); p.lineTo(-34, 130); p.lineTo(34, 130); p.lineTo(36, 34); p.lineTo(48, 50); p.lineTo(62, 40); p.lineTo(40, 4); p.quadraticCurveTo(0, 18, -40, 4); p.closePath();
  boya(ctx, p, renk, { r: koyu(renk, 0.12), dx: 6, dy: 0 }, CIZ, 1.8);
  ctx.strokeStyle = rgba(koyu(renk, 0.2), 0.8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 130); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#cfc8bb'; ctx.beginPath(); ctx.arc(4, 30 + i * 24, 2.5, 0, TAU); ctx.fill(); }
  if (parla > 0) for (let i = 0; i < 3; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); yildizSekli(ctx, -30 + i * 30, 30 + (i % 2) * 40, 10 * tw * parla, `rgba(255,240,180,${parla})`, t); }
  ctx.restore();
}

/* ================= TELEFON ================= */
function telefonCiz(ctx, x, y, s, o = {}) { // o: { arama, titresim, t, ad, ekranAcik, aci }
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.aci || 0); ctx.scale(s, s);
  if (o.titresim) ctx.translate(Math.sin((o.t || 0) * 90) * 2.5 * o.titresim, 0);
  const g = new Path2D(); g.roundRect(-38, -78, 76, 156, 14); boya(ctx, g, '#1e2026', null, '#0c0d10', 2.5);
  const e = new Path2D(); e.roundRect(-33, -72, 66, 144, 10);
  ctx.fillStyle = o.ekranAcik ? degrade(ctx, 0, -72, 0, 72, [[0, '#ffd6c8'], [1, '#f39aa8']]) : '#101216'; ctx.fill(e);
  if (o.ekranAcik) {
    ctx.save(); ctx.clip(e);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(0, -30, 17, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a39a95'; ctx.beginPath(); ctx.arc(0, -36, 9, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#efc6a8'; ctx.beginPath(); ctx.arc(0, -29, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3d2b2b'; ctx.font = '800 13px "Nunito"'; ctx.textAlign = 'center'; ctx.fillText(o.ad || 'Annem', -4, 2); ctx.fillStyle = '#d9425a'; ctx.fill(kalpYolu(26, -1, 5));
    ctx.fillStyle = 'rgba(60,40,40,0.6)'; ctx.font = '700 8px "Nunito"'; ctx.fillText('arıyor...', 0, 16);
    if (o.arama) { const p = 1 + 0.12 * Math.sin((o.t || 0) * 8); ctx.fillStyle = '#e2504f'; ctx.beginPath(); ctx.arc(-17, 48, 10, 0, TAU); ctx.fill(); ctx.fillStyle = '#3fbf63'; ctx.beginPath(); ctx.arc(17, 48, 10 * p, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-6, -70); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (o.titresim) { ctx.save(); ctx.strokeStyle = `rgba(80,60,60,${0.6 * o.titresim})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const tr of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y, (60 + i * 16) * s, tr > 0 ? -0.5 : Math.PI - 0.5, tr > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke(); } ctx.restore(); }
}
