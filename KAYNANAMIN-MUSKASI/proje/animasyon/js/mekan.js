/* KAYNANAMIN MUSKASI — mekânlar (düz 2B, önden). Dünya birimi cm. Duvar dibi y=-30, zemin aşağıda.
   ODA   : Zeynep'in baba evindeki odası (yatak, pencere, tuvalet masası + ayna, komodin, duvar saati, kapı)
   SALON : Kına gecesi için süslenmiş salon (kırmızı fon, gelin koltuğu, sedirler, ışık zinciri, mumlar)
   Her bölümde aynı yerleşim korunur → mekânsal devamlılık. */
'use strict';
const DUVAR_DIBI = -30;

/* ---------- ortak parçalar ---------- */
function desenliDuvar(ctx, x0, x1, y0, y1, renk, motif, adim, tip, lw) {
  ctx.fillStyle = renk; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.fillStyle = motif; ctx.strokeStyle = motif; ctx.lineWidth = lw * 0.8;
  for (let j = 0, y = y0 + adim * 0.5; y < y1; y += adim, j++) {
    for (let x = x0 - adim + (j % 2) * adim * 0.5; x < x1 + adim; x += adim) {
      if (tip === 'cicek') {
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(k * PI / 2) * 1.4, y + Math.sin(k * PI / 2) * 1.4, 1.2, 0.8, k * PI / 2, 0, TAU); ctx.fill(); }
        ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.quadraticCurveTo(x + 1.5, y + 4, x + 0.5, y + 6); ctx.stroke();
      } else if (tip === 'damask') {
        ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.quadraticCurveTo(x + 4, y - 1, x, y + 5); ctx.quadraticCurveTo(x - 4, y - 1, x, y - 5); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y - 7, 1, 0, TAU); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, TAU); ctx.fill(); }
    }
  }
  ctx.restore();
}
function tahtaZemin(ctx, x0, x1, y0, y1, renk, lw) {
  ctx.fillStyle = renk; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = rgba(karis(renk, '#000000', 0.45), 0.6); ctx.lineWidth = lw * 0.7;
  let y = y0, h = 6;
  for (let i = 0; y < y1; i++) {
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    const off = (i * 53) % 90;
    for (let x = x0 - off; x < x1; x += 90 + (i % 3) * 20) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke(); }
    y += h; h *= 1.22;
  }
}
function supurgelik(ctx, x0, x1, renk, lw) {
  ctx.fillStyle = renk; ctx.fillRect(x0, DUVAR_DIBI - 9, x1 - x0, 9);
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, DUVAR_DIBI - 9); ctx.lineTo(x1, DUVAR_DIBI - 9); ctx.moveTo(x0, DUVAR_DIBI); ctx.lineTo(x1, DUVAR_DIBI); ctx.stroke();
}
function kutuCiz(ctx, x, y, w, h, dolgu, golge, lw, r = 1.5) {
  const p = new Path2D(); p.roundRect(x, y, w, h, r);
  boya(ctx, p, dolgu, golge ? { r: golge, dx: 2, dy: 0 } : null, KONTUR, lw); return p;
}

/* =========================================================================
   ODA
   o: { t, gece, lw, kapiAci (0..1), koridorIsik, pencereAcik, aynaIci(fn), lamba }
   ========================================================================= */
const ODA = {
  pencere: { x0: -58, x1: 58, y0: -262, y1: -158 },
  yatak: { x0: -60, x1: 60, bas: -152 },
  komodin: { x0: 74, x1: 122, ust: -64 },
  masa: { x0: -238, x1: -120, ust: -80 },
  ayna: { x: -179, y: -158, rx: 33, ry: 46 },
  saat: { x: -98, y: -222, r: 15 },
  kapi: { x0: 152, x1: 236, ust: -246 },
  cerceve: { x0: 84, x1: 118, y0: -214, y1: -172 },
};

function odaCiz(ctx, o) {
  const lw = o.lw, gece = o.gece;
  desenliDuvar(ctx, -420, 420, -480, DUVAR_DIBI, '#ead6c0', '#d6bea2', 26, 'cicek', lw);
  supurgelik(ctx, -420, 420, '#d8c2a6', lw);
  tahtaZemin(ctx, -420, 420, DUVAR_DIBI, 260, '#946646', lw);
  // halı
  { const p = new Path2D(); p.roundRect(-150, 8, 300, 120, 6); boya(ctx, p, '#8a3a40', null, KONTUR, lw);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = '#d9b26a'; ctx.lineWidth = lw * 1.2; const q = new Path2D(); q.roundRect(-140, 16, 280, 104, 4); ctx.stroke(q);
    ctx.fillStyle = rgba('#d9b26a', 0.6); for (let x = -120; x <= 120; x += 30) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 8, 52); ctx.lineTo(x, 64); ctx.lineTo(x - 8, 52); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  pencereCiz(ctx, o);
  cerceveCiz(ctx, ODA.cerceve, lw);
  saatCiz(ctx, ODA.saat.x, ODA.saat.y, ODA.saat.r, o.saatDeger ?? (gece ? 3.0 : 7.6), lw, o.t);
  aynaMasaCiz(ctx, o);
  kapiCiz(ctx, o);
  yatakArka(ctx, o);
  komodinCiz(ctx, o);
}

function pencereCiz(ctx, o) {
  const P = ODA.pencere, lw = o.lw, gece = o.gece;
  const w = P.x1 - P.x0, h = P.y1 - P.y0;
  // dış görünüm
  const g = ctx.createLinearGradient(0, P.y0, 0, P.y1);
  if (gece) { g.addColorStop(0, '#0f1630'); g.addColorStop(1, '#25335a'); } else { g.addColorStop(0, '#a9cbe4'); g.addColorStop(1, '#e8eef0'); }
  ctx.fillStyle = g; ctx.fillRect(P.x0, P.y0, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(P.x0, P.y0, w, h); ctx.clip();
  if (gece) {
    ctx.fillStyle = '#f3eccc'; ctx.beginPath(); ctx.arc(P.x0 + w * 0.72, P.y0 + 26, 9, 0, TAU); ctx.fill();
    isikTopu(ctx, P.x0 + w * 0.72, P.y0 + 26, 30, '#c9d6ff', 0.35);
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.4 + 0.5 * hash(i * 3.1); ctx.fillRect(P.x0 + hash(i) * w, P.y0 + hash(i + 7) * h * 0.6, 0.8, 0.8); } ctx.globalAlpha = 1;
  }
  // karşı evlerin çatıları + ağaç dalı
  ctx.fillStyle = gece ? '#0b1022' : '#9fb3bf';
  ctx.beginPath(); ctx.moveTo(P.x0, P.y1); for (let x = P.x0; x <= P.x1 + 20; x += 22) { const y = P.y1 - 22 - (hash(x) * 18); ctx.lineTo(x, y); ctx.lineTo(x + 11, y - 9); ctx.lineTo(x + 22, y); } ctx.lineTo(P.x1, P.y1); ctx.closePath(); ctx.fill();
  if (gece) { ctx.fillStyle = '#e8c97a'; for (let i = 0; i < 5; i++) ctx.fillRect(P.x0 + 8 + i * 22, P.y1 - 14 - hash(i + 2) * 8, 3, 4); }
  ctx.strokeStyle = gece ? '#05070f' : '#55606a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(P.x1 + 5, P.y0 + 18); ctx.quadraticCurveTo(P.x1 - 30, P.y0 + 24, P.x1 - 52, P.y0 + 12); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(P.x1 - 30, P.y0 + 22); ctx.lineTo(P.x1 - 38, P.y0 + 36); ctx.moveTo(P.x1 - 44, P.y0 + 16); ctx.lineTo(P.x1 - 50, P.y0 + 4); ctx.stroke();
  ctx.restore();
  // çerçeve + kayıt
  ctx.strokeStyle = '#f3efe9'; ctx.lineWidth = 5; ctx.strokeRect(P.x0, P.y0, w, h);
  ctx.beginPath(); ctx.moveTo((P.x0 + P.x1) / 2, P.y0); ctx.lineTo((P.x0 + P.x1) / 2, P.y1); ctx.moveTo(P.x0, P.y0 + h * 0.42); ctx.lineTo(P.x1, P.y0 + h * 0.42); ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.strokeRect(P.x0 - 2.5, P.y0 - 2.5, w + 5, h + 5);
  // denizlik
  kutuCiz(ctx, P.x0 - 8, P.y1 + 1, w + 16, 6, '#f3efe9', '#d8d2c8', lw, 1);
  // tül + perdeler
  ctx.save(); ctx.globalAlpha = gece ? 0.25 : 0.4; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(P.x0 + 4, P.y0 - 6); ctx.lineTo(P.x0 + 30, P.y0 - 6); ctx.quadraticCurveTo(P.x0 + 18, P.y0 + h * 0.6, P.x0 + 26, P.y1 + 5); ctx.lineTo(P.x0 + 4, P.y1 + 5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(P.x1 - 4, P.y0 - 6); ctx.lineTo(P.x1 - 30, P.y0 - 6); ctx.quadraticCurveTo(P.x1 - 18, P.y0 + h * 0.6, P.x1 - 26, P.y1 + 5); ctx.lineTo(P.x1 - 4, P.y1 + 5); ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) {
    const xs = s < 0 ? P.x0 - 26 : P.x1 + 26, xi = s < 0 ? P.x0 + 6 : P.x1 - 6;
    const p = new Path2D();
    p.moveTo(xs, P.y0 - 16); p.lineTo(xi, P.y0 - 16);
    p.quadraticCurveTo(xi - s * 2, P.y0 + 40, xi + s * 10, P.y0 + 66);
    p.quadraticCurveTo(xi + s * 4, P.y1 - 10, xi - s * 4, P.y1 + 30);
    p.lineTo(xs - s * 4, P.y1 + 30); p.closePath();
    boya(ctx, p, '#c98f8a', { r: '#a86f6b', dx: s * 4, dy: 0 }, KONTUR, lw);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba('#8f5a57', 0.8); ctx.lineWidth = lw * 0.7;
    for (let i = 1; i < 4; i++) { const x = lerp(xs, xi, i / 4); ctx.beginPath(); ctx.moveTo(x, P.y0 - 14); ctx.quadraticCurveTo(x + s * 3, P.y0 + 66, x - s * 2, P.y1 + 30); ctx.stroke(); } ctx.restore();
    const b = new Path2D(); b.ellipse(xi + s * 8, P.y0 + 66, 6, 3, 0, 0, TAU); boya(ctx, b, '#e0c27a', null, KONTUR, lw * 0.8);
  }
  kutuCiz(ctx, P.x0 - 34, P.y0 - 20, w + 68, 4, '#8a5a3a', null, lw, 2);
}

function cerceveCiz(ctx, C, lw) {
  kutuCiz(ctx, C.x0, C.y0, C.x1 - C.x0, C.y1 - C.y0, '#b48a52', '#8a6438', lw, 1);
  const ix = C.x0 + 4, iy = C.y0 + 4, iw = C.x1 - C.x0 - 8, ih = C.y1 - C.y0 - 8;
  ctx.fillStyle = '#d9cbb0'; ctx.fillRect(ix, iy, iw, ih);
  // fotoğraf: Zeynep ve Emre (nişan) — iki küçük siluet
  ctx.fillStyle = '#6d5040'; ctx.beginPath(); ctx.arc(ix + iw * 0.34, iy + ih * 0.42, 4, 0, TAU); ctx.fill(); ctx.fillRect(ix + iw * 0.34 - 5, iy + ih * 0.55, 10, 14);
  ctx.fillStyle = '#3d2518'; ctx.beginPath(); ctx.arc(ix + iw * 0.66, iy + ih * 0.44, 4, 0, TAU); ctx.fill(); ctx.fillStyle = '#c9a3b8'; ctx.fillRect(ix + iw * 0.66 - 5, iy + ih * 0.57, 10, 13);
  ctx.strokeStyle = rgba(KONTUR, 0.8); ctx.lineWidth = lw * 0.7; ctx.strokeRect(ix, iy, iw, ih);
}

function saatCiz(ctx, x, y, r, saat, lw, t) {
  const p = new Path2D(); p.arc(x, y, r, 0, TAU);
  boya(ctx, p, '#f5efe2', null, KONTUR, lw);
  ctx.strokeStyle = '#7a5530'; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(x, y, r * 0.92, 0, TAU); ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.lineWidth = i % 3 ? lw * 0.5 : lw * 1.1; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * 0.72, y - Math.cos(a) * r * 0.72); ctx.lineTo(x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82); ctx.stroke(); }
  const sa = (saat % 12) / 12 * TAU, da = (saat % 1) * TAU;
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(sa) * r * 0.45, y - Math.cos(sa) * r * 0.45); ctx.stroke();
  ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(da) * r * 0.66, y - Math.cos(da) * r * 0.66); ctx.stroke();
  const sn = Math.floor((t || 0)) / 60 * TAU;
  ctx.strokeStyle = '#a8202c'; ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(sn) * r * 0.74, y - Math.cos(sn) * r * 0.74); ctx.stroke();
  ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(x, y, r * 0.07, 0, TAU); ctx.fill();
}

function aynaMasaCiz(ctx, o) {
  const M = ODA.masa, A = ODA.ayna, lw = o.lw;
  // ayna
  const fr = new Path2D(); fr.ellipse(A.x, A.y, A.rx + 6, A.ry + 6, 0, 0, TAU);
  boya(ctx, fr, '#b07a48', { r: '#8a5a34', dx: 2, dy: 0 }, KONTUR, lw);
  const cam = new Path2D(); cam.ellipse(A.x, A.y, A.rx, A.ry, 0, 0, TAU);
  ctx.save(); ctx.clip(cam);
  if (o.aynaIci) o.aynaIci(ctx);
  else {
    const g = ctx.createLinearGradient(A.x - A.rx, A.y - A.ry, A.x + A.rx, A.y + A.ry);
    g.addColorStop(0, '#dfe6e6'); g.addColorStop(0.5, '#b9c6c8'); g.addColorStop(1, '#8e9fa3');
    ctx.fillStyle = g; ctx.fillRect(A.x - A.rx, A.y - A.ry, A.rx * 2, A.ry * 2);
    ctx.fillStyle = rgba('#ffffff', 0.35); ctx.beginPath(); ctx.moveTo(A.x - A.rx, A.y - 6); ctx.lineTo(A.x - 4, A.y - A.ry); ctx.lineTo(A.x + 6, A.y - A.ry); ctx.lineTo(A.x - A.rx, A.y + 8); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.stroke(cam);
  ctx.fillStyle = '#c58c55'; ctx.beginPath(); ctx.arc(A.x, A.y - A.ry - 8, 5, 0, TAU); ctx.fill(); ctx.stroke();
  // masa
  kutuCiz(ctx, M.x0, M.ust, M.x1 - M.x0, 7, '#a06c42', '#7d5232', lw, 2);
  kutuCiz(ctx, M.x0 + 6, M.ust + 7, M.x1 - M.x0 - 12, 26, '#8f5e38', '#704628', lw, 1);
  for (const x of [M.x0 + 34, M.x1 - 34]) { ctx.fillStyle = '#e0c27a'; ctx.beginPath(); ctx.arc(x, M.ust + 20, 2, 0, TAU); ctx.fill(); }
  for (const x of [M.x0 + 9, M.x1 - 13]) kutuCiz(ctx, x, M.ust + 33, 4, DUVAR_DIBI - M.ust - 33 + 18, '#8f5e38', null, lw, 1);
  // masanın üstü: tarak, parfüm, mücevher kutusu
  kutuCiz(ctx, M.x0 + 14, M.ust - 14, 22, 14, '#7b2d3a', null, lw, 2);
  const sise = new Path2D(); sise.roundRect(M.x1 - 34, M.ust - 18, 12, 18, 3); boya(ctx, sise, rgba('#e9b7c4', 0.9), null, KONTUR, lw);
  kutuCiz(ctx, M.x1 - 31, M.ust - 23, 6, 5, '#d9b26a', null, lw, 1);
  kutuCiz(ctx, M.x0 + 46, M.ust - 4, 30, 4, '#3d2a20', null, lw * 0.8, 1);
}

function kapiCiz(ctx, o) {
  const K = ODA.kapi, lw = o.lw, ac = clamp(o.kapiAci || 0);
  const w = K.x1 - K.x0, h = DUVAR_DIBI - K.ust;
  // kasa
  kutuCiz(ctx, K.x0 - 7, K.ust - 7, w + 14, h + 7, '#efe6d8', '#d6cab8', lw, 1);
  // açıklık (koridor)
  ctx.fillStyle = o.gece ? '#07080d' : '#5a4a3c'; ctx.fillRect(K.x0, K.ust, w, h);
  if (o.gece && o.koridorIsik) { const g2 = ctx.createRadialGradient(K.x1 - 10, K.ust + 40, 5, K.x1 - 10, K.ust + 60, h * 0.9); g2.addColorStop(0, rgba('#e9c88a', 0.85 * o.koridorIsik)); g2.addColorStop(0.5, rgba('#8f7650', 0.5 * o.koridorIsik)); g2.addColorStop(1, rgba('#2a2420', 0.3 * o.koridorIsik)); ctx.fillStyle = g2; ctx.fillRect(K.x0, K.ust, w, h); }
  if (ac > 0 && o.koridorIsik && !o.gece) { const g = ctx.createLinearGradient(K.x0, 0, K.x1, 0); g.addColorStop(0, rgba('#c9a46a', 0.0)); g.addColorStop(0.5, rgba('#c9a46a', 0.25 * o.koridorIsik)); g.addColorStop(1, rgba('#c9a46a', 0.05)); ctx.fillStyle = g; ctx.fillRect(K.x0, K.ust, w, h); }
  if (o.kapiArkasi) { ctx.save(); ctx.beginPath(); ctx.rect(K.x0, K.ust, w, h); ctx.clip(); o.kapiArkasi(ctx); ctx.restore(); }
  // kanat (sağ menteşe): açıldıkça daralır
  const kw = w * Math.cos(ac * 1.35);
  const x0 = K.x1 - kw;
  const p = new Path2D(); p.rect(x0, K.ust, kw, h);
  boya(ctx, p, '#7e5132', { r: '#61391f', dx: 3, dy: 0 }, KONTUR, lw);
  if (kw > 12) {
    ctx.strokeStyle = rgba('#4a2b16', 0.9); ctx.lineWidth = lw * 0.8;
    const pw = kw * 0.72, px = x0 + (kw - pw) / 2;
    ctx.strokeRect(px, K.ust + 16, pw, h * 0.4); ctx.strokeRect(px, K.ust + 30 + h * 0.4, pw, h * 0.44);
    // kol + anahtar deliği
    const kx = x0 + 10 * (kw / w) + 2, ky = K.ust + h * 0.52;
    const kolA = o.kolAci || 0;
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(kolA);
    const kol = new Path2D(); kol.roundRect(-2, -2, 13, 4, 2); boya(ctx, kol, '#d4ad5a', { r: '#a8843a', dx: 0, dy: -1 }, KONTUR, lw * 0.8);
    ctx.restore();
    const rz = new Path2D(); rz.roundRect(kx - 3, ky - 7, 6, 22, 2); boya(ctx, rz, '#d4ad5a', null, KONTUR, lw * 0.7);
    ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(kx, ky + 9, 1.1, 0, TAU); ctx.fill(); ctx.fillRect(kx - 0.5, ky + 9, 1, 3);
    if (o.anahtar !== false) { ctx.fillStyle = '#b8b2a6'; ctx.strokeStyle = KONTUR; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.arc(kx, ky + 15, 2.6, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
}

function yatakArka(ctx, o) {
  const Y = ODA.yatak, lw = o.lw;
  // başlık
  const p = new Path2D();
  p.moveTo(Y.x0, -40); p.lineTo(Y.x0, Y.bas + 22); p.quadraticCurveTo(Y.x0, Y.bas, Y.x0 + 22, Y.bas);
  p.quadraticCurveTo(0, Y.bas - 14, Y.x1 - 22, Y.bas); p.quadraticCurveTo(Y.x1, Y.bas, Y.x1, Y.bas + 22); p.lineTo(Y.x1, -40); p.closePath();
  boya(ctx, p, '#8b5a3a', { r: '#6b4228', dx: 3, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#5a3420', 0.9); ctx.lineWidth = lw * 0.8;
  const q = new Path2D(); q.moveTo(Y.x0 + 10, -60); q.lineTo(Y.x0 + 10, Y.bas + 26); q.quadraticCurveTo(Y.x0 + 10, Y.bas + 10, Y.x0 + 28, Y.bas + 10); q.quadraticCurveTo(0, Y.bas - 2, Y.x1 - 28, Y.bas + 10); q.quadraticCurveTo(Y.x1 - 10, Y.bas + 10, Y.x1 - 10, Y.bas + 26); q.lineTo(Y.x1 - 10, -60); ctx.stroke(q);
  // yastık
  const y = new Path2D(); y.roundRect(-44, -104, 88, 34, 14);
  boya(ctx, y, '#f6f1ea', { r: '#dcd3c6', dx: 2, dy: -2 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#c9bdb0', 0.9); ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(-36, -76); ctx.quadraticCurveTo(0, -72, 36, -76); ctx.stroke();
}
// Yorgan: karakterin önüne çizilir. ust: yorganın üst kenarı (y)
function yorganCiz(ctx, o, ust = -70, kabarik = 0) {
  const Y = ODA.yatak, lw = o.lw;
  const p = new Path2D();
  p.moveTo(Y.x0 - 6, ust + 10);
  p.quadraticCurveTo(-30, ust - 4 - kabarik, 0, ust - 2 - kabarik); p.quadraticCurveTo(30, ust - 4 - kabarik, Y.x1 + 6, ust + 10);
  p.lineTo(Y.x1 + 10, 6); p.quadraticCurveTo(0, 12, Y.x0 - 10, 6); p.closePath();
  boya(ctx, p, '#c7a0b6', { r: '#a37f95', dx: 4, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = '#f6f1ea'; ctx.beginPath(); ctx.moveTo(Y.x0 - 10, ust + 10); ctx.quadraticCurveTo(-30, ust - 4 - kabarik, 0, ust - 2 - kabarik); ctx.quadraticCurveTo(30, ust - 4 - kabarik, Y.x1 + 10, ust + 10); ctx.lineTo(Y.x1 + 10, ust + 14); ctx.quadraticCurveTo(0, ust + 8, Y.x0 - 10, ust + 14); ctx.fill();
  ctx.fillStyle = rgba('#e9d6e0', 0.8);
  for (let yy = ust + 26; yy < 10; yy += 16) for (let xx = Y.x0; xx < Y.x1; xx += 18) { ctx.beginPath(); ctx.arc(xx + ((yy / 16) % 2) * 9, yy, 2.2, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = rgba('#8d6a80', 0.8); ctx.lineWidth = lw * 0.7;
  ctx.beginPath(); ctx.moveTo(-24, ust + 18); ctx.quadraticCurveTo(-30, -20, -40, 4); ctx.moveTo(26, ust + 22); ctx.quadraticCurveTo(34, -24, 30, 4); ctx.stroke();
  ctx.restore();
  // karyola önü
  kutuCiz(ctx, Y.x0 - 8, 2, Y.x1 - Y.x0 + 16, 12, '#8b5a3a', '#6b4228', lw, 2);
}

function komodinCiz(ctx, o) {
  const K = ODA.komodin, lw = o.lw;
  kutuCiz(ctx, K.x0, K.ust, K.x1 - K.x0, DUVAR_DIBI - K.ust + 4, '#9a6a44', '#7a4f30', lw, 2);
  ctx.strokeStyle = rgba('#5a3a22', 0.9); ctx.lineWidth = lw * 0.7; ctx.strokeRect(K.x0 + 5, K.ust + 8, K.x1 - K.x0 - 10, 14);
  ctx.fillStyle = '#e0c27a'; ctx.beginPath(); ctx.arc((K.x0 + K.x1) / 2, K.ust + 15, 1.8, 0, TAU); ctx.fill();
  // abajur
  const cx = (K.x0 + K.x1) / 2 + 2;
  kutuCiz(ctx, cx - 7, K.ust - 4, 14, 4, '#c9a46a', null, lw, 1);
  const g = new Path2D(); g.ellipse(cx, K.ust - 16, 7, 12, 0, 0, TAU); boya(ctx, g, '#d8c0a0', { r: '#b89a78', dx: 2, dy: 0 }, KONTUR, lw);
  const s = new Path2D(); s.moveTo(cx - 10, K.ust - 28); s.lineTo(cx + 10, K.ust - 28); s.lineTo(cx + 17, K.ust - 52); s.lineTo(cx - 17, K.ust - 52); s.closePath();
  s.moveTo(0, 0);
  const sh = new Path2D(); sh.moveTo(cx - 17, K.ust - 28); sh.lineTo(cx + 17, K.ust - 28); sh.lineTo(cx + 11, K.ust - 54); sh.lineTo(cx - 11, K.ust - 54); sh.closePath();
  boya(ctx, sh, o.lamba ? '#fbe6b8' : '#efe0c8', { r: '#d8c3a5', dx: 3, dy: 0 }, KONTUR, lw);
  if (o.lamba) isikTopu(ctx, cx, K.ust - 34, 70, '#ffcf80', 0.35 * o.lamba);
  // su bardağı
  const b = new Path2D(); b.roundRect(K.x0 + 4, K.ust - 13, 8, 13, 1.5); boya(ctx, b, rgba('#d9ecf2', 0.8), null, KONTUR, lw * 0.8);
}

/* =========================================================================
   SALON (kına gecesi)
   o: { t, lw, misafir (fn çizici), mumlar }
   ========================================================================= */
const SALON = { fon: { x0: -100, x1: 100, ust: -312 }, koltuk: { x: 0 }, sedirSol: { x0: -280, x1: -130 }, sedirSag: { x0: 130, x1: 280 } };

function salonCiz(ctx, o) {
  const lw = o.lw, t = o.t || 0;
  desenliDuvar(ctx, -440, 440, -480, DUVAR_DIBI, '#d9bf9c', '#c4a37a', 30, 'damask', lw);
  supurgelik(ctx, -440, 440, '#b89870', lw);
  tahtaZemin(ctx, -440, 440, DUVAR_DIBI, 260, '#7c5236', lw);
  // büyük kilim
  { const p = new Path2D(); p.rect(-300, 4, 600, 200); boya(ctx, p, '#8e2430', null, KONTUR, lw);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = '#e0b660'; ctx.lineWidth = lw * 1.5; ctx.strokeRect(-288, 14, 576, 200);
    ctx.fillStyle = rgba('#e0b660', 0.75); for (let x = -260; x <= 260; x += 40) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 12, 58); ctx.lineTo(x, 76); ctx.lineTo(x - 12, 58); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = rgba('#1f3a5a', 0.8); for (let x = -240; x <= 240; x += 40) { ctx.beginPath(); ctx.arc(x, 58, 3.5, 0, TAU); ctx.fill(); } ctx.restore(); }
  // çerçeveli eski fotoğraflar
  for (const [x, y] of [[-230, -236], [-170, -256], [176, -246], [236, -228]]) {
    kutuCiz(ctx, x - 16, y - 20, 32, 40, '#b48a52', '#8a6438', lw, 1);
    ctx.fillStyle = '#cdbb98'; ctx.fillRect(x - 12, y - 16, 24, 32);
    ctx.fillStyle = '#6b5644'; ctx.beginPath(); ctx.arc(x, y - 4, 5, 0, TAU); ctx.fill(); ctx.fillRect(x - 7, y + 2, 14, 13);
  }
  fonCiz(ctx, o);
  isikZinciri(ctx, o, -440, 440, -322, 24);
  sedirCiz(ctx, SALON.sedirSol, lw); sedirCiz(ctx, SALON.sedirSag, lw);
  // yan sehpalarda mumlar
  for (const x of [-116, 116]) {
    kutuCiz(ctx, x - 12, -86, 24, 6, '#7a4e30', null, lw, 2);
    kutuCiz(ctx, x - 3, -80, 6, 50, '#6a4228', null, lw, 1);
    for (const dx of [-6, 0, 6]) mumCiz(ctx, x + dx, -86, dx === 0 ? 20 : 13, lw, t + x + dx);
  }
}

function fonCiz(ctx, o) {
  const F = SALON.fon, lw = o.lw;
  // kırmızı kadife fon
  const p = new Path2D();
  p.moveTo(F.x0, F.ust); p.lineTo(F.x1, F.ust); p.lineTo(F.x1 + 12, DUVAR_DIBI + 2); p.lineTo(F.x0 - 12, DUVAR_DIBI + 2); p.closePath();
  boya(ctx, p, '#9e1a2a', { r: '#7a0f1d', dx: 5, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba('#5e0814', 0.75); ctx.lineWidth = lw * 1.1;
  for (let x = F.x0 + 18; x < F.x1; x += 26) { ctx.beginPath(); ctx.moveTo(x, F.ust + 30); ctx.quadraticCurveTo(x + 5, -150, x - 2, DUVAR_DIBI); ctx.stroke(); }
  ctx.restore();
  // üst saçak (swag)
  for (let i = 0; i < 4; i++) {
    const x0 = lerp(F.x0, F.x1, i / 4), x1 = lerp(F.x0, F.x1, (i + 1) / 4);
    const s = new Path2D(); s.moveTo(x0, F.ust - 2); s.quadraticCurveTo((x0 + x1) / 2, F.ust + 46, x1, F.ust - 2); s.lineTo(x1, F.ust + 6); s.quadraticCurveTo((x0 + x1) / 2, F.ust + 30, x0, F.ust + 6); s.closePath();
    boya(ctx, s, '#c42a3c', { r: '#8f1424', dx: 0, dy: -3 }, KONTUR, lw);
    ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = lw * 1.6; ctx.beginPath(); ctx.moveTo(x0, F.ust + 5); ctx.quadraticCurveTo((x0 + x1) / 2, F.ust + 50, x1, F.ust + 5); ctx.stroke();
  }
  // altın yazı: KINA GECESİ  + Z & E
  ctx.save(); ctx.fillStyle = '#ecc563'; ctx.strokeStyle = '#6a4a12'; ctx.lineWidth = lw * 0.6; ctx.textAlign = 'center';
  ctx.font = 'italic 700 17px "Merriweather", serif'; ctx.strokeText('Kına Gecesi', 0, F.ust + 82); ctx.fillText('Kına Gecesi', 0, F.ust + 82);
  ctx.font = 'italic 700 11px "Merriweather", serif'; ctx.fillText('Zeynep  ♥  Emre', 0, F.ust + 100);
  ctx.restore();
  // kalp çelenk
  ctx.fillStyle = '#e8c25a';
  for (let i = 0; i <= 8; i++) { const x = lerp(F.x0 + 20, F.x1 - 20, i / 8), y = F.ust + 112 + Math.sin(i / 8 * PI) * 14; kalp(ctx, x, y, 3.5); }
  // gelin koltuğu
  koltukCiz(ctx, o);
}
function kalp(ctx, x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.5, x, y - r * 0.5); ctx.bezierCurveTo(x + r * 0.7, y - r * 1.5, x + r * 1.6, y - r * 0.2, x, y + r); ctx.fill(); }

function koltukCiz(ctx, o) {
  const lw = o.lw;
  const s = new Path2D();
  s.moveTo(-40, -44); s.lineTo(-38, -150); s.quadraticCurveTo(-36, -186, 0, -192); s.quadraticCurveTo(36, -186, 38, -150); s.lineTo(40, -44); s.closePath();
  boya(ctx, s, '#e9dcc8', { r: '#cdbba2', dx: 3, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(s); ctx.fillStyle = rgba('#c42a3c', 0.85); ctx.beginPath(); ctx.moveTo(-30, -60); ctx.lineTo(-28, -148); ctx.quadraticCurveTo(0, -178, 28, -148); ctx.lineTo(30, -60); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#d9b14f'; ctx.lineWidth = lw * 2.2; ctx.stroke(s);
  ctx.fillStyle = '#e8c25a'; for (let i = 0; i < 7; i++) { const a = PI * (0.15 + 0.7 * i / 6); ctx.beginPath(); ctx.arc(-Math.cos(a) * 38, -150 - Math.sin(a) * 34, 2.4, 0, TAU); ctx.fill(); }
  kutuCiz(ctx, -46, -48, 92, 10, '#c42a3c', '#8f1424', lw, 3);
  for (const x of [-42, 36]) kutuCiz(ctx, x, -38, 6, 10, '#b48a52', null, lw, 1);
}
function sedirCiz(ctx, S, lw) {
  kutuCiz(ctx, S.x0, -74, S.x1 - S.x0, 44, '#6a3b2c', '#4e2a1f', lw, 3);
  kutuCiz(ctx, S.x0 + 4, -86, S.x1 - S.x0 - 8, 14, '#b2483a', '#8a3428', lw, 5);
  for (let x = S.x0 + 10; x < S.x1 - 40; x += 48) { const p = new Path2D(); p.roundRect(x, -132, 42, 46, 8); boya(ctx, p, '#c9784a', { r: '#a65a32', dx: 2, dy: 0 }, KONTUR, lw); ctx.strokeStyle = rgba('#f0d08a', 0.8); ctx.lineWidth = lw; ctx.strokeRect(x + 8, -122, 26, 26); }
  ctx.fillStyle = '#e8c25a'; for (let x = S.x0 + 6; x < S.x1 - 4; x += 7) { ctx.fillRect(x, -30, 2, 5); }
}
function isikZinciri(ctx, o, x0, x1, y, sarkma) {
  const lw = o.lw, t = o.t || 0;
  const n = Math.round((x1 - x0) / 60);
  ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = lw * 0.6;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * 60, b = a + 60;
    ctx.beginPath(); ctx.moveTo(a, y); ctx.quadraticCurveTo(a + 30, y + sarkma, b, y); ctx.stroke();
    for (let k = 1; k < 6; k++) {
      const u = k / 6, bx = lerp(a, b, u), by = y + sarkma * 4 * u * (1 - u) * 0.5 + 2;
      const pir = 0.75 + 0.25 * Math.sin(t * 2.3 + i * 3 + k);
      ctx.fillStyle = karis('#ffd27a', '#fff6d8', pir - 0.5);
      ctx.beginPath(); ctx.ellipse(bx, by + 2, 1.6, 2.3, 0, 0, TAU); ctx.fill();
      isikTopu(ctx, bx, by + 2, 9, '#ffc35a', 0.35 * pir);
    }
  }
}
function mumCiz(ctx, x, y, boy, lw, t) {
  const p = new Path2D(); p.roundRect(x - 2.6, y - boy, 5.2, boy, 1);
  boya(ctx, p, '#f5ecd8', { r: '#d9ccb0', dx: 1, dy: 0 }, KONTUR, lw * 0.7);
  const tit = 1 + 0.12 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29);
  const fy = y - boy - 1;
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(x, fy - 7 * tit); ctx.quadraticCurveTo(x + 2.6, fy - 2, x, fy); ctx.quadraticCurveTo(x - 2.6, fy - 2, x, fy - 7 * tit); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(x, fy - 2, 0.9, 2, 0, 0, TAU); ctx.fill();
  isikTopu(ctx, x, fy - 3, 26 * tit, '#ffb84a', 0.32);
}
// Kına tepsisi (bakır tepsi, ortada kına, etrafında mumlar, kırmızı tül). x,y: tepsi merkezi; s: ölçek
function kinaTepsisi(ctx, x, y, s, lw, t, kinaVar = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tp = new Path2D(); tp.ellipse(0, 0, 30, 7, 0, 0, TAU);
  boya(ctx, tp, '#c9873e', { r: '#9a6226', dx: 0, dy: -2 }, KONTUR, lw / s);
  ctx.strokeStyle = '#f0c27a'; ctx.lineWidth = lw * 0.8 / s; ctx.beginPath(); ctx.ellipse(0, -0.5, 25, 5.2, 0, 0, TAU); ctx.stroke();
  // tül
  ctx.fillStyle = rgba('#d0283c', 0.55); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-36, 12, -26, 16); ctx.lineTo(-20, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, 0); ctx.quadraticCurveTo(36, 12, 26, 16); ctx.lineTo(20, 4); ctx.fill();
  if (kinaVar) { const k = new Path2D(); k.ellipse(0, -3, 11, 6, 0, PI, TAU); k.lineTo(11, -3); k.closePath(); boya(ctx, k, '#7a3a14', { r: '#5a2808', dx: 1, dy: 0 }, KONTUR, lw * 0.8 / s); ctx.fillStyle = '#e8c25a'; ctx.beginPath(); ctx.arc(0, -8, 1.6, 0, TAU); ctx.fill(); }
  for (const [mx, my, b] of [[-19, -1, 11], [-11, 2, 9], [13, 2, 9], [20, -1, 11], [0, 3.5, 7]]) mumCiz(ctx, mx, my, b, lw / s, t + mx);
  ctx.restore();
}
