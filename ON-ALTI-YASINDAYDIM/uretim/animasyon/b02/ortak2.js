// 16 YAŞINDAYDIM 2. Bölüm — yeni mekânlar ve eşyalar: anahtar deliği, asma kilit, boş tepsi, dere boyu, bahçe duvarı,
// konak kapısı, kilitli odanın içi (çizikli duvarlar, beşik), duvar yakın çekimi, yapıştırılmış kâğıt; eldeki küçük eşyalar.
// 1. bölümün ortak yardımcıları (b01/ortak1.js) aynen kullanılır.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const Kr = require('../karakter');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

// ---------- zamanlama yardımcıları ----------
const darbe = (u, an, sure = 0.35) => (u >= an && u < an + sure ? Math.pow(1 - (u - an) / sure, 2) : 0);
const yumruk = (u, an, guc = 0.08) => guc * darbe(u, an, 0.5);
const siyah = (c, g = 1) => { if (g <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(0,0,0,${g})`; c.fillRect(0, 0, W, H); c.restore(); };

// ---------- koridor perspektifi (1. bölümle aynı) ----------
const genis = (y) => 280 + (y - 1170) / 1730 * 2040;
const korSc = (y) => 0.74 * genis(y) / genis(1700);
const KAPI = { x0: 465, y0: 870, w: 150, h: 300, zy: 1170 }; // koridor sonundaki kapının kanadı
const KILIT = [591, 1026]; // asma kilidin koridordaki yeri
const OYUK = [746, 975];   // sağ duvarda anahtarın saklandığı oyuk

// kapının sol tarafında küçük eski kilit aynası (anahtar deliği)
function deliklik(c, x = 500, y = 1040, s = 1) {
  sekil(c, yuvarlakDik(x - 9 * s, y - 17 * s, 18 * s, 34 * s, 5 * s), '#2a2426', { lw: 2 });
  c.fillStyle = '#000'; c.beginPath(); c.arc(x, y - 5 * s, 3.2 * s, 0, 7); c.fill(); c.fillRect(x - 1.6 * s, y - 5 * s, 3.2 * s, 11 * s);
}
// koridor sonundaki kapı açıkken (menteşe solda; kanat içeri, uzağa doğru döner). ac 0..1; icIsik 0..1 içeride lamba
function kapiAcikKoridor(c, s, ac, o = {}) {
  const { x0, y0, w, h, zy } = KAPI;
  c.fillStyle = '#050405'; c.fillRect(x0, y0, w, h);
  const ii = (o.icIsik || 0) * A.titre(s.t, 0.8);
  if (ii > 0.01) { c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); isik(c, x0 + w * 0.6, zy - 60, 260, '#ffb050', 0.55 * ii, 'screen'); c.restore(); }
  const a = ac * 1.35, gx = x0 + w * Math.cos(a), dy = 10 * Math.sin(a);
  if (gx - x0 > 1.5) {
    const yol = cokgen([[x0, y0], [gx, y0 + dy], [gx, zy - dy], [x0, zy]]);
    sekil(c, yol, '#3e2a20', { lw: 3, golge: (q) => {
      q.strokeStyle = rgba('#1a100c', 0.6); q.lineWidth = 2;
      for (let i = 1; i < 5; i++) { const xx = lerp(x0, gx, i / 5); q.beginPath(); q.moveTo(xx, y0); q.lineTo(xx, zy); q.stroke(); }
      for (const f of [0.16, 0.84]) { q.fillStyle = '#2a2628'; q.fill(cokgen([[x0, y0 + h * f - 8], [gx, y0 + dy + (h - 2 * dy) * f - 7], [gx, y0 + dy + (h - 2 * dy) * f + 7], [x0, y0 + h * f + 8]])); }
      q.fillStyle = rgba('#000', 0.35 * ac); q.fill(yol);
    } });
  }
}
// sağ duvardaki oyuk (anahtar saklanır)
function oyuk(c, o = {}) {
  const [x, y] = OYUK;
  sekil(c, cokgen([[x - 16, y - 30], [x + 18, y - 36], [x + 18, y + 32], [x - 16, y + 28]]), '#120c0c', { lw: 2.5 });
  if (o.anahtar) { c.save(); c.strokeStyle = '#b08a3a'; c.lineWidth = 3; c.beginPath(); c.arc(x - 2, y + 18, 5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + 3, y + 18); c.lineTo(x + 14, y + 16); c.stroke(); c.restore(); }
}

// ---------- tahta kapı dokusu (yakın çekim) ----------
function tahtalar(c, renk1 = '#3a281c', renk2 = '#33231a') {
  c.fillStyle = '#1e140e'; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = -3; i < 9; i++) {
    const x = i * 170;
    sekil(c, yuvarlakDik(x, -500, 166, H + 1000, 4), i % 2 ? renk1 : renk2, { lw: 4, golge: (q) => {
      const r = tohum(i + 20); q.strokeStyle = rgba('#140c08', 0.5); q.lineWidth = 2.5;
      for (let k = 0; k < 7; k++) { const xx = x + 18 + r() * 130; q.beginPath(); q.moveTo(xx, -500); q.bezierCurveTo(xx + 12, 400, xx - 12, 1300, xx + 6, 2500); q.stroke(); }
      q.fillStyle = rgba('#0a0604', 0.5); for (let k = 0; k < 3; k++) { q.beginPath(); q.ellipse(x + 30 + r() * 100, r() * 1900, 9, 16, 0, 0, 7); q.fill(); }
    } });
  }
}
function demirKusak(c, y, h = 90) {
  c.fillStyle = '#211d1f'; c.fillRect(-400, y, W + 800, h);
  c.fillStyle = rgba('#8a4a2a', 0.35); const r = tohum(Math.round(y)); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(-300 + r() * 1700, y + r() * h, 3 + r() * 10, 0, 7); c.fill(); }
  for (let i = 0; i < 7; i++) { sekil(c, elips(40 + i * 170, y + h / 2, 13, 13), '#5a5456', { lw: 3 }); }
}

// ---------- anahtar deliği (yakın çekim) — goz 0..1 açıklık, bak [-1..1, -1..1] ----------
function goz(c, cx, cy, ac, bak, t) {
  c.fillStyle = '#0c0808'; c.fillRect(cx - 220, cy - 220, 440, 440);
  sekil(c, elips(cx, cy, 130, 74), '#d9d0bc', { kontur: false });
  c.strokeStyle = rgba('#a02a2a', 0.5); c.lineWidth = 1.6; const r = tohum(4);
  for (let i = 0; i < 10; i++) { const a = r() * 6.28; c.beginPath(); c.moveTo(cx + Math.cos(a) * 125, cy + Math.sin(a) * 68); c.quadraticCurveTo(cx + Math.cos(a + 0.2) * 90, cy + Math.sin(a + 0.3) * 50, cx + Math.cos(a) * 62, cy + Math.sin(a) * 34); c.stroke(); }
  const ix = cx + bak[0] * 34, iy = cy + bak[1] * 14;
  c.fillStyle = radyalGrad(c, ix, iy, 6, 46, [[0, '#1a0e08'], [0.55, '#4a2c16'], [1, '#1e120a']]); c.beginPath(); c.arc(ix, iy, 46, 0, 7); c.fill();
  c.fillStyle = '#050303'; c.beginPath(); c.arc(ix, iy, 19 + 3 * Math.sin(t * 3), 0, 7); c.fill();
  c.fillStyle = 'rgba(255,240,210,0.9)'; c.beginPath(); c.arc(ix - 15, iy - 16, 7, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,240,210,0.35)'; c.beginPath(); c.arc(ix + 12, iy + 10, 3, 0, 7); c.fill();
  // göz kapakları
  const deri = '#3a2620', ust = cy - 74 * ac * 1.9, alt = cy + 74 * ac * 1.2;
  c.fillStyle = deri;
  c.beginPath(); c.moveTo(cx - 240, cy - 240); c.lineTo(cx + 240, cy - 240); c.lineTo(cx + 240, cy); c.lineTo(cx + 140, cy); c.quadraticCurveTo(cx, ust, cx - 140, cy); c.lineTo(cx - 240, cy); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(cx - 240, cy + 240); c.lineTo(cx + 240, cy + 240); c.lineTo(cx + 240, cy); c.lineTo(cx + 140, cy); c.quadraticCurveTo(cx, alt, cx - 140, cy); c.lineTo(cx - 240, cy); c.closePath(); c.fill();
  c.strokeStyle = '#120a08'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 140, cy); c.quadraticCurveTo(cx, ust, cx - 140, cy); c.stroke();
  // kirpikler
  if (ac > 0.15) { c.lineWidth = 3; for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, x = lerp(cx - 120, cx + 120, f), y = cy - (cy - ust) * 0.5 * Math.sin(f * Math.PI) * 1.0; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (f - 0.5) * 24, y - 18); c.stroke(); } }
}
function anahtarDeligi(c, s, o = {}) {
  const t = s.t;
  tahtalar(c);
  demirKusak(c, 1560);
  const px = 540, py = 960;
  const plaka = egri([[px - 150, py - 280], [px, py - 330], [px + 150, py - 280], [px + 160, py + 200], [px, py + 290], [px - 160, py + 200]], true, 0.35);
  sekil(c, plaka, dogrusalGrad(c, px - 160, py - 330, px + 160, py + 290, [[0, '#4e4648'], [0.45, '#2c2729'], [1, '#121011']]), { lw: 9, kontur: '#0c0909', golge: (q) => {
    const r = tohum(8); q.fillStyle = rgba('#8a4a2a', 0.45); for (let i = 0; i < 26; i++) { q.beginPath(); q.ellipse(px - 140 + r() * 280, py - 280 + r() * 540, 4 + r() * 18, 3 + r() * 12, r(), 0, 7); q.fill(); }
    q.strokeStyle = rgba('#d8d0c8', 0.12); q.lineWidth = 2; for (let i = 0; i < 18; i++) { const x = px - 130 + r() * 260, y = py - 250 + r() * 480; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 20); q.stroke(); }
    q.fillStyle = rgba('#fff', 0.05); q.fill(egri([[px - 140, py - 270], [px - 60, py - 310], [px - 110, py + 150]], true, 0.4));
  } });
  for (const [vx, vy] of [[px, py - 280], [px, py + 240], [px - 120, py - 20], [px + 120, py - 20]]) { sekil(c, elips(vx, vy, 14, 14), '#5a5456', { lw: 3 }); cizgi(c, [[vx - 8, vy], [vx + 8, vy]], 3, '#2a2628'); }
  const delik = C.P(); delik.arc(px, py - 70, 54, 0, Math.PI * 2); delik.moveTo(px - 26, py - 30); delik.lineTo(px - 48, py + 110); delik.lineTo(px + 48, py + 110); delik.lineTo(px + 26, py - 30); delik.closePath();
  c.save(); c.fillStyle = '#000'; c.fill(delik); c.clip(delik);
  if ((o.goz || 0) > 0.001 || o.gozGorun) goz(c, px + 4, py - 52, o.goz || 0, o.bak || [0, 0], t);
  if (o.kipir) { c.fillStyle = rgba('#d8d0c0', 0.06 * o.kipir); c.beginPath(); c.ellipse(px + Math.sin(t * 1.3) * 20, py - 40, 60, 30, 0, 0, 7); c.fill(); }
  c.restore();
  c.save(); c.lineWidth = 5; c.strokeStyle = '#1a1416'; c.stroke(delik); c.lineWidth = 2; c.strokeStyle = rgba('#a8a0a0', 0.35); c.stroke(delik); c.restore();
  isik(c, 180, 1560, 1300, '#ffb050', 0.26 * A.titre(t), 'screen');
}

// ---------- asma kilit (yakın çekim) — acik 0..1 (kanca kalkar), cevir 0..1 (anahtar döner), anahtar: takılı mı ----------
function asmaKilitYakin(c, s, o = {}) {
  const t = s.t;
  tahtalar(c, '#382619', '#31211a');
  demirKusak(c, 300, 80);
  const sars = o.sars ? Math.sin(t * 60) * 6 * o.sars : 0;
  // köprü (sabit demir halka) — kapı kasasında
  sekil(c, yuvarlakDik(380, 640, 320, 120, 16), '#2a2628', { lw: 5, golge: (q) => { q.fillStyle = rgba('#8a4a2a', 0.4); q.fillRect(400, 660, 120, 30); } });
  for (const vx of [410, 670]) sekil(c, elips(vx, 700, 12, 12), '#5a5456', { lw: 3 });
  c.save(); c.translate(sars, 0);
  const ac = o.acik || 0, kx = 540, ky = 1030;
  // kanca (U)
  const kalk = 80 * ac;
  c.save(); c.lineCap = 'butt';
  c.lineWidth = 46; c.strokeStyle = KONTUR; c.beginPath(); c.moveTo(kx - 100, ky - 60 - kalk); c.lineTo(kx - 100, ky - 230 - kalk); c.arc(kx, ky - 230 - kalk, 100, Math.PI, 0); c.lineTo(kx + 100, ky - 60); c.stroke();
  c.lineWidth = 36; c.strokeStyle = '#8a8486'; c.beginPath(); c.moveTo(kx - 100, ky - 60 - kalk); c.lineTo(kx - 100, ky - 230 - kalk); c.arc(kx, ky - 230 - kalk, 100, Math.PI, 0); c.lineTo(kx + 100, ky - 60); c.stroke();
  c.lineWidth = 8; c.strokeStyle = rgba('#fff', 0.25); c.beginPath(); c.moveTo(kx - 110, ky - 80 - kalk); c.lineTo(kx - 110, ky - 230 - kalk); c.stroke();
  c.restore();
  // gövde
  sekil(c, yuvarlakDik(kx - 170, ky - 80, 340, 300, 40), dogrusalGrad(c, kx - 170, 0, kx + 170, 0, [[0, '#5c5552'], [0.3, '#433e3b'], [1, '#1a1716']]), { lw: 9, kontur: '#0c0909', golge: (q) => {
    const r = tohum(19); q.fillStyle = rgba('#7a3e22', 0.55); for (let i = 0; i < 22; i++) { q.beginPath(); q.ellipse(kx - 150 + r() * 300, ky - 60 + r() * 260, 6 + r() * 22, 4 + r() * 14, r(), 0, 7); q.fill(); }
    q.fillStyle = dogrusalGrad(q, kx - 170, 0, kx - 60, 0, [[0, rgba('#fff', 0.14)], [1, rgba('#fff', 0)]]); q.fillRect(kx - 170, ky - 80, 110, 300);
  } });
  // anahtar yuvası + anahtar
  const yx = kx, yy = ky + 140;
  c.fillStyle = '#100c0c'; c.beginPath(); c.arc(yx, yy - 10, 16, 0, 7); c.fill(); c.fillRect(yx - 7, yy - 10, 14, 40);
  if (o.anahtar) {
    const a = (o.cevir || 0) * Math.PI / 2, gen = Math.cos(a);
    c.save(); c.translate(yx, yy + 10);
    sekil(c, yuvarlakDik(-9, 0, 18, 120, 6), '#a8803a', { lw: 4 });
    c.save(); c.translate(0, 170); c.scale(Math.max(0.12, gen), 1);
    sekil(c, elips(0, 0, 60, 56), '#b8903e', { lw: 5, golge: (q) => { q.fillStyle = '#1e140e'; q.beginPath(); q.ellipse(0, 0, 30, 28, 0, 0, 7); q.fill(); } });
    c.restore();
    c.restore();
  }
  c.restore();
  // lamba ışığı
  isik(c, o.isikX || 120, o.isikY || 1500, 1300, '#ffb050', 0.3 * (o.isik == null ? 1 : o.isik) * A.titre(t), 'screen');
}

// ---------- kapının önündeki boş tepsi (yakın çekim) ----------
function bosTepsi(c, s, o = {}) {
  const t = s.t;
  // kapının alt kısmı (üstte) + zemin (altta, perspektif tahtalar)
  c.fillStyle = '#2a1c14'; c.fillRect(-400, -400, W + 800, 1180);
  for (let i = -2; i < 8; i++) sekil(c, yuvarlakDik(i * 170, -400, 166, 1170, 4), i % 2 ? '#3a281c' : '#33231a', { lw: 4 });
  c.fillStyle = '#211d1f'; c.fillRect(-400, 560, W + 800, 70);
  c.fillStyle = '#060404'; c.fillRect(-400, 770, W + 800, 22); // kapı altı aralığı
  sekil(c, cokgen([[-400, 790], [1480, 790], [1480, 2400], [-400, 2400]]), '#4a3224', { kontur: false });
  c.save(); c.strokeStyle = rgba('#1a100a', 0.55); c.lineWidth = 3;
  for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(540 + i * 90, 790); c.lineTo(540 + i * 260, 2400); c.stroke(); }
  for (let k = 1; k < 9; k++) { const y = 790 + Math.pow(k / 8, 1.6) * 1600; c.strokeStyle = rgba('#1a100a', 0.25); c.beginPath(); c.moveTo(-400, y); c.lineTo(1480, y); c.stroke(); }
  c.restore();
  // sini
  const sx = 540, sy = 1180;
  sekil(c, elips(sx, sy + 30, 420, 130), '#5a3e28', { lw: 5 });
  sekil(c, elips(sx, sy, 410, 120), '#c9a14a', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#7a5a22', 0.7); q.lineWidth = 4; q.beginPath(); q.ellipse(sx, sy, 360, 100, 0, 0, 7); q.stroke(); q.fillStyle = rgba('#fff3c0', 0.25); q.beginPath(); q.ellipse(sx - 120, sy - 50, 160, 24, -0.1, 0, 7); q.fill(); } });
  // boş kâseler
  for (const [bx, by, br] of [[sx - 170, sy - 20, 95], [sx + 150, sy - 10, 85]]) {
    sekil(c, elips(bx, by, br, br * 0.42), '#b5653a', { lw: 4 });
    sekil(c, elips(bx, by - 6, br * 0.82, br * 0.32), '#e8dcc0', { lw: 3, golge: (q) => { q.fillStyle = rgba('#8a6a3a', 0.25); q.beginPath(); q.ellipse(bx + 10, by, br * 0.5, br * 0.16, 0, 0, 7); q.fill(); } });
  }
  // ekmek kırıntıları
  const r = tohum(3); c.fillStyle = '#d8b070'; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(sx - 200 + r() * 400, sy + 10 + r() * 70, 3 + r() * 5, 2 + r() * 4, r(), 0, 7); c.fill(); }
  // yere düşmüş kaşık
  c.save(); c.translate(sx + 360, sy + 190); c.rotate(-0.5);
  sekil(c, yuvarlakDik(-120, -9, 170, 18, 8), '#b8b4ae', { lw: 3 }); sekil(c, elips(80, 0, 46, 28), '#c8c4be', { lw: 3 });
  c.restore();
  isik(c, 1100, 700, 1200, '#ffb050', 0.3 * A.titre(t), 'screen');
}

// ---------- dere boyu (sabah, erken bahar) ----------
const DERE_UZAK = [[1480, 1070], [1000, 1110], [600, 1200], [200, 1300], [-400, 1440]];
const DERE_YAKIN = [[-400, 1620], [200, 1520], [620, 1400], [1000, 1300], [1480, 1200]];
function ciplakAgac(c, x, y, h, seed = 1) {
  const r = tohum(seed);
  uzuv(c, [[x, y], [x + 4, y - h * 0.55]], h * 0.05, '#4a3a30', 2);
  const dal = (x0, y0, a, L, d) => { if (d > 3 || L < 8) return; const x1 = x0 + Math.sin(a) * L, y1 = y0 - Math.cos(a) * L; cizgi(c, [[x0, y0], [x1, y1]], Math.max(1.5, 6 - d * 1.5), '#4a3a30'); dal(x1, y1, a - 0.45 - r() * 0.2, L * 0.7, d + 1); dal(x1, y1, a + 0.4 + r() * 0.2, L * 0.68, d + 1); };
  dal(x + 4, y - h * 0.55, -0.1, h * 0.28, 0);
}
function dere(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1200, [[0, '#93a8bd'], [0.6, '#cfd9df'], [1, '#e6eae6']]); c.fillRect(-400, -400, W + 800, 1700);
  M.dag(c, 260, 960, 640, 560); M.dag(c, 880, 1000, 560, 430);
  M.tepe(c, 1030, '#7f8462', 60, 3);
  const r = tohum(21); c.fillStyle = rgba('#f2f4f4', 0.85); for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(-300 + r() * 1700, 1000 + r() * 80, 30 + r() * 70, 8 + r() * 10, 0, 0, 7); c.fill(); }
  for (const [x, y, h, sd] of [[80, 1180, 300, 1], [300, 1150, 240, 2], [960, 1120, 280, 3], [1120, 1100, 220, 4], [700, 1110, 200, 5]]) ciplakAgac(c, x, y, h, sd);
  // uzak kıyı
  sekil(c, cokgen([[-400, 1060], [1480, 1040], [1480, 1075], ...DERE_UZAK.slice(1), [-400, 1440]]), '#757a52', { kontur: false });
  c.fillStyle = rgba('#eef2f2', 0.9); for (let i = 0; i < 10; i++) { c.beginPath(); c.ellipse(-200 + r() * 1500, 1100 + r() * 140, 30 + r() * 60, 7 + r() * 8, -0.1, 0, 7); c.fill(); }
  // su
  const su = cokgen([...DERE_UZAK, ...DERE_YAKIN]);
  c.save(); c.fillStyle = dogrusalGrad(c, 0, 1070, 0, 1620, [[0, '#6f92a8'], [1, '#517a92']]); c.fill(su); c.clip(su);
  c.strokeStyle = rgba('#e8f2f6', 0.55); c.lineWidth = 3;
  for (let i = 0; i < 60; i++) {
    const f = ((r() + t * (0.12 + r() * 0.05)) % 1), yb = r();
    const x = lerp(1500, -420, f), ybaz = lerp(lerp(1070, 1200, f), lerp(1440, 1620, f), yb) - lerp(0, 0, f);
    const y = lerp(lerp(1075, 1440, 1 - (x + 400) / 1880), lerp(1200, 1620, 1 - (x + 400) / 1880), yb);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 20, y - 6, x - 46, y + 2 + ybaz * 0); c.stroke();
  }
  c.restore();
  // yakın kıyı + çamur + kar kalıntısı
  sekil(c, cokgen([...DERE_YAKIN, [1480, 2400], [-400, 2400]]), '#6c7448', { kontur: false });
  c.fillStyle = rgba('#5a4a36', 0.6); c.fill(cokgen([...DERE_YAKIN, [1480, 1260], [1000, 1360], [620, 1460], [200, 1590], [-400, 1700]]));
  c.fillStyle = rgba('#eef2f2', 0.92); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-200 + r() * 1500, 1780 + r() * 300, 40 + r() * 80, 10 + r() * 14, 0, 0, 7); c.fill(); }
  // düz taşlar (su kenarında)
  for (const [x, y, w] of (o.taslar || [[160, 1560, 120], [470, 1470, 110], [770, 1380, 100], [980, 1320, 80]])) {
    sekil(c, elips(x, y, w, w * 0.32), '#8f9294', { lw: 4, golge: (q) => { q.fillStyle = rgba('#fff', 0.18); q.beginPath(); q.ellipse(x - w * 0.2, y - w * 0.1, w * 0.5, w * 0.1, 0, 0, 7); q.fill(); } });
  }
}
// suyun içinde taş ve taşa takılmış al duvak saçağı (yakın çekim)
function dereYakin(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#4e7590'], [1, '#2e5068']]); c.fillRect(-400, -400, W + 800, H + 800);
  const r = tohum(33);
  c.strokeStyle = rgba('#dcecf2', 0.5); c.lineWidth = 5;
  for (let i = 0; i < 70; i++) { const f = (r() + t * (0.25 + r() * 0.1)) % 1, y = -300 + r() * 2500, x = lerp(1500, -420, f); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 40, y - 12, x - 100, y + 6); c.stroke(); }
  // dipteki çakıllar
  c.fillStyle = rgba('#20384a', 0.6); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(r() * 1080, r() * 1920, 20 + r() * 40, 12 + r() * 20, r(), 0, 7); c.fill(); }
  // taş
  sekil(c, egri([[300, 1000], [380, 820], [620, 780], [780, 880], [800, 1060], [620, 1140], [400, 1120]], true, 0.4), '#7c8286', { lw: 6, golge: (q) => { q.fillStyle = rgba('#fff', 0.2); q.beginPath(); q.ellipse(500, 860, 140, 30, -0.2, 0, 7); q.fill(); q.fillStyle = rgba('#2a4a3a', 0.4); q.fillRect(300, 1040, 520, 100); } });
  // köpük
  c.fillStyle = rgba('#f4fbfd', 0.7); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI + Math.PI * 0.5; c.beginPath(); c.arc(560 + Math.cos(a) * 250 + Math.sin(t * 5 + i) * 6, 960 + Math.sin(a) * 160, 8 + (i % 3) * 5, 0, 7); c.fill(); }
  // saçak: taşın kenarından akıntıya doğru dalgalanan kırmızı şerit + altın pullar
  const g = o.gorun == null ? 1 : o.gorun;
  c.save(); c.globalAlpha = g;
  const pts = []; for (let i = 0; i <= 14; i++) { const f = i / 14; pts.push([360 - f * 320, 1030 + f * 260 + Math.sin(t * 4 - f * 6) * 40 * f]); }
  c.lineCap = 'round'; c.lineWidth = 34; c.strokeStyle = KONTUR; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  c.lineWidth = 26; c.strokeStyle = '#a5142a'; c.stroke();
  c.fillStyle = '#e8c25a'; pts.forEach(([x, y], i) => { if (i % 2 === 0) { c.beginPath(); c.arc(x, y + 16, 6, 0, 7); c.fill(); } });
  c.restore();
  isik(c, 700, 200, 1100, '#e8f0f4', 0.18, 'screen');
}

// ---------- konak bahçe duvarı (gündüz) — kapı aralığı x 360..600 ----------
const BAH = { duvarUst: 1180, duvarAlt: 1560, k0: 360, k1: 600 };
function bahce(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1200, [[0, '#8fb0cc'], [0.6, '#c9dbe2'], [1, '#e9ece2']]); c.fillRect(-400, -400, W + 800, 1700);
  M.dag(c, 300, 960, 640, 520); M.dag(c, 900, 1000, 520, 400);
  M.tepe(c, 1060, '#8a9a66', 70, 5);
  for (let i = 0; i < 4; i++) { c.save(); c.translate(140 + i * 300, 1120 + (i % 2) * 20); c.scale(0.22, 0.22); M.tasEv(c, -200, 0, 400, 260, { t, duman: true }); c.restore(); }
  for (const [x, y, h, sd] of [[60, 1200, 300, 7], [980, 1190, 320, 8], [800, 1170, 220, 9]]) ciplakAgac(c, x, y, h, sd);
  // köy yolu (kapıdan uzağa)
  sekil(c, cokgen([[-400, 1240], [1480, 1220], [1480, 2400], [-400, 2400]]), '#7f8c58', { kontur: false });
  sekil(c, cokgen([[BAH.k0 + 20, BAH.duvarAlt], [BAH.k1 - 20, BAH.duvarAlt], [520, 1230], [470, 1230]]), '#b89c72', { kontur: false });
  // duvar (kapı aralığının iki yanında)
  const tas = (x0, x1) => {
    const yol = cokgen([[x0, BAH.duvarUst], [x1, BAH.duvarUst], [x1, BAH.duvarAlt], [x0, BAH.duvarAlt]]);
    sekil(c, yol, '#a2937c', { lw: 5, golge: (q) => {
      const r = tohum(Math.round(x0 + 500)); for (let sy = BAH.duvarUst + 6; sy < BAH.duvarAlt; sy += 46) for (let sx = x0 - 30 + (Math.round(sy) % 2) * 26; sx < x1; sx += 62 + r() * 20) {
        q.fillStyle = karis('#a2937c', r() < 0.5 ? '#7a6c58' : '#c8baa0', 0.3 + r() * 0.3); q.strokeStyle = rgba('#5a4c3a', 0.6); q.lineWidth = 2.5; const p = yuvarlakDik(sx, sy, 54 + r() * 14, 38, 12); q.fill(p); q.stroke(p); }
    } });
    sekil(c, cokgen([[x0 - 10, BAH.duvarUst - 24], [x1 + 10, BAH.duvarUst - 24], [x1 + 10, BAH.duvarUst + 6], [x0 - 10, BAH.duvarUst + 6]]), '#e9eef0', { lw: 3 }); // üstünde kar
  };
  tas(-400, BAH.k0); tas(BAH.k1, 1480);
  // açık ahşap bahçe kapısı (sola, bize doğru açılmış)
  sekil(c, cokgen([[BAH.k0, BAH.duvarUst + 10], [BAH.k0 - 150, BAH.duvarUst + 60], [BAH.k0 - 150, BAH.duvarAlt + 70], [BAH.k0, BAH.duvarAlt]]), '#6a4a30', { lw: 4, golge: (q) => {
    q.strokeStyle = rgba('#2a1a10', 0.6); q.lineWidth = 3; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(BAH.k0 - i * 37, BAH.duvarUst + 10 + i * 12); q.lineTo(BAH.k0 - i * 37, BAH.duvarAlt + i * 17); q.stroke(); }
  } });
  // avlu
  sekil(c, cokgen([[-400, BAH.duvarAlt], [1480, BAH.duvarAlt], [1480, 2400], [-400, 2400]]), '#8c7b5c', { kontur: false });
  const r = tohum(12); c.fillStyle = rgba('#eef2f2', 0.85); for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(-200 + r() * 1500, 1640 + r() * 400, 40 + r() * 70, 9 + r() * 12, 0, 0, 7); c.fill(); }
  c.fillStyle = rgba('#5a4a36', 0.35); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(r() * 1080, 1600 + r() * 500, 4 + r() * 9, 2 + r() * 4, 0, 0, 7); c.fill(); }
}
// konak cephesi ve kapı (gündüz) — kapı x 380..700, alt 1640
const CEP = { x0: 380, x1: 700, alt: 1640, ust: 900 };
function konakCephe(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -400, -400, W + 800, 2100, '#9a8c76');
  const r = tohum(61);
  for (let sy = -380; sy < CEP.alt; sy += 52) for (let sx = -420 + (Math.round(sy) % 2) * 30; sx < 1480; sx += 70 + r() * 24) {
    c.fillStyle = karis('#9a8c76', r() < 0.5 ? '#6e624e' : '#c0b29a', 0.3 + r() * 0.3); c.strokeStyle = rgba('#4e4232', 0.55); c.lineWidth = 3; const p = yuvarlakDik(sx, sy, 62 + r() * 14, 44, 12); c.fill(p); c.stroke(p); }
  // kemerli kapı
  const kem = egri([[CEP.x0, CEP.alt], [CEP.x0, CEP.ust + 120], [(CEP.x0 + CEP.x1) / 2, CEP.ust], [CEP.x1, CEP.ust + 120], [CEP.x1, CEP.alt]], true, 0.12);
  sekil(c, kem, '#070506', { lw: 10, kontur: '#3a2a20' });
  // açık kanatlar
  sekil(c, cokgen([[CEP.x0, CEP.ust + 130], [CEP.x0 + 60, CEP.ust + 150], [CEP.x0 + 60, CEP.alt - 10], [CEP.x0, CEP.alt]]), '#5a3e2a', { lw: 4 });
  sekil(c, cokgen([[CEP.x1, CEP.ust + 130], [CEP.x1 - 60, CEP.ust + 150], [CEP.x1 - 60, CEP.alt - 10], [CEP.x1, CEP.alt]]), '#5a3e2a', { lw: 4 });
  // eşik + taş basamak + avlu
  sekil(c, yuvarlakDik(CEP.x0 - 60, CEP.alt - 6, CEP.x1 - CEP.x0 + 120, 40, 6), '#7a6e5c', { lw: 4 });
  sekil(c, cokgen([[-400, CEP.alt + 30], [1480, CEP.alt + 30], [1480, 2400], [-400, 2400]]), '#8c7b5c', { kontur: false });
  c.fillStyle = rgba('#eef2f2', 0.85); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-200 + r() * 1500, 1760 + r() * 300, 50 + r() * 70, 10 + r() * 10, 0, 0, 7); c.fill(); }
  // pencereler
  for (const px of [90, 900]) sekil(c, yuvarlakDik(px, 980, 140, 200, 6), '#1e1a20', { lw: 8, kontur: '#4a3426', golge: (q) => { cizgi(q, [[px + 70, 980], [px + 70, 1180]], 6, '#4a3426'); } });
}

// ---------- kilitli oda (içi) ----------
const KO = { zem: 1600, kx: 820, kw: 230, kh: 680, kose: 250 };
let _cizik = null;
function cizikYolu() {
  if (_cizik) return _cizik;
  const p = C.P(), r = tohum(404);
  const grup = (x, y, h, n = 5) => { for (let i = 0; i < Math.min(4, n); i++) { const xx = x + i * 9 + (r() - 0.5) * 2; p.moveTo(xx, y + (r() - 0.5) * 3); p.lineTo(xx + (r() - 0.5) * 4, y + h); } if (n >= 5) { p.moveTo(x - 6, y + h * 0.75); p.lineTo(x + 34, y + h * 0.2); } };
  // arka duvar
  for (let y = 240; y < 1520; y += 56 + r() * 8) for (let x = KO.kose + 20; x < 1460; x += 54 + r() * 14) {
    if (x > KO.kx - 50 && x < KO.kx + KO.kw + 20 && y > KO.zem - KO.kh - 40) continue;
    if (x < 700 && y > 1250) continue; // isimlerin yeri
    if (r() < 0.07) continue;
    grup(x, y, 30 + r() * 8, r() < 0.12 ? 2 + Math.floor(r() * 3) : 5);
  }
  // sol yan duvar (perspektifli: köşeye yaklaştıkça sıkışır)
  for (let y = 200; y < 1700; y += 60) for (let k = 0; k < 7; k++) {
    const f = k / 7, x = lerp(-380, KO.kose - 40, Math.pow(f, 0.8)), sc = lerp(1.5, 0.75, f), yy = y + lerp(-120, 0, f) + (r() - 0.5) * 8;
    if (r() < 0.1) continue;
    const h = 34 * sc; for (let i = 0; i < 4; i++) { const xx = x + i * 10 * sc; p.moveTo(xx, yy); p.lineTo(xx + 2, yy + h); } p.moveTo(x - 6 * sc, yy + h * 0.75); p.lineTo(x + 40 * sc, yy + h * 0.2);
  }
  _cizik = p; return p;
}
function besik(c, x, y, sc, aci = 0) {
  c.save(); c.translate(x, y); c.rotate(aci); c.scale(sc, sc);
  // kızaklar
  c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, -560, 560, Math.PI * 0.39, Math.PI * 0.61); c.stroke();
  c.lineWidth = 14; c.strokeStyle = '#6a4228'; c.stroke();
  for (const tr of [-1, 1]) uzuv(c, [[tr * 150, -14], [tr * 130, -120]], 22, '#6a4228', 4);
  // gövde (parmaklıklı)
  sekil(c, yuvarlakDik(-190, -300, 380, 190, 14), '#7a4e30', { lw: 5, golge: (q) => { q.fillStyle = '#20140e'; q.fillRect(-170, -284, 340, 120); } });
  for (let i = 0; i < 9; i++) uzuv(c, [[-160 + i * 40, -290], [-160 + i * 40, -170]], 12, '#8a5a36', 3);
  uzuv(c, [[-200, -300], [200, -300]], 18, '#8a5a36', 4);
  // başlık kemeri
  c.lineWidth = 16; c.strokeStyle = KONTUR; c.beginPath(); c.moveTo(-190, -300); c.quadraticCurveTo(-190, -420, -120, -420); c.stroke();
  c.lineWidth = 10; c.strokeStyle = '#8a5a36'; c.stroke();
  // içinde boş, solmuş kundak örtüsü
  sekil(c, egri([[-150, -190], [-120, -236], [40, -246], [150, -214], [150, -180], [-150, -176]], true, 0.4), '#c8b8a0', { lw: 3 });
  c.restore();
}
// isimler (duvara kazınmış): eski + taze
function isimler(c, x, y, s, taze = 1, parla = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.03);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '64px ElYazisi';
  c.lineWidth = 3; c.strokeStyle = rgba('#d8ccb4', 0.6); c.strokeText('GÜLİZAR 16', 0, 0); c.fillStyle = rgba('#1a1412', 0.35); c.fillText('GÜLİZAR 16', 0, 0);
  if (taze > 0) {
    c.globalAlpha = taze;
    c.lineWidth = 5; c.strokeStyle = '#f2ead6'; c.strokeText('ZELAL 16', 10, 92);
    c.lineWidth = 1.5; c.strokeStyle = rgba('#5a5048', 0.8); c.strokeText('ZELAL 16', 12, 94);
    const r = tohum(9); c.fillStyle = rgba('#f4eee0', 0.7); for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(r() * 300, 120 + r() * 30, 1 + r() * 2.5, 0, 7); c.fill(); }
    if (parla > 0) { c.globalAlpha = parla; c.shadowColor = '#fff2d0'; c.shadowBlur = 30; c.lineWidth = 5; c.strokeStyle = '#fffaf0'; c.strokeText('ZELAL 16', 10, 92); }
  }
  c.restore();
}
function kilitliOda(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#1a1614'; c.fillRect(-400, -400, W + 800, H + 800);
  // arka duvar (taş)
  M.duvar(c, KO.kose, -400, 1480 - KO.kose, KO.zem + 400, '#4a433c');
  const r = tohum(71);
  for (let sy = -380; sy < KO.zem; sy += 64) for (let sx = KO.kose - 40 + (Math.round(sy) % 128 ? 40 : 0); sx < 1480; sx += 110 + r() * 30) { c.strokeStyle = rgba('#1a1412', 0.45); c.lineWidth = 3; c.stroke(yuvarlakDik(sx, sy, 100, 56, 14)); }
  // sol yan duvar
  const yan = cokgen([[-400, -700], [KO.kose, -400], [KO.kose, KO.zem], [-400, KO.zem + 330]]);
  sekil(c, yan, '#3a342e', { kontur: false });
  c.save(); c.clip(yan); for (let k = 0; k < 14; k++) { const f = k / 14; c.strokeStyle = rgba('#141010', 0.5); c.lineWidth = 3; c.beginPath(); c.moveTo(KO.kose, lerp(-400, KO.zem, f)); c.lineTo(-400, lerp(-700, KO.zem + 330, f)); c.stroke(); } c.restore();
  cizgi(c, [[KO.kose, -400], [KO.kose, KO.zem]], 4, rgba('#0a0808', 0.7));
  // çizikler
  c.save(); c.lineCap = 'round'; c.strokeStyle = rgba('#d6cab2', 0.5); c.lineWidth = 2.6; c.stroke(cizikYolu()); c.restore();
  isimler(c, 300, 1350, 0.8, o.taze == null ? 1 : o.taze);
  // kapı (sağ duvarda)
  M.kapiCiz(c, KO.kx, KO.zem, KO.kw, KO.kh, { acik: o.kapiAcik || 0, icRenk: '#060505', gece: true, sars: o.kapiSars });
  // zemin
  sekil(c, cokgen([[-400, KO.zem + 330], [KO.kose, KO.zem], [1480, KO.zem], [1480, 2400], [-400, 2400]]), '#33241a', { kontur: false });
  c.save(); c.strokeStyle = rgba('#140c08', 0.5); c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = KO.zem + i * 60 + i * i * 6; c.beginPath(); c.moveTo(-400, y + 330 * (1 - i / 9) * 0.5); c.lineTo(1480, y); c.stroke(); } c.restore();
  // incecik yer yatağı (köşede) + teneke tas
  sekil(c, egri([[-120, 1700], [230, 1640], [300, 1680], [-60, 1760]], true, 0.3), '#8a8274', { lw: 4 });
  O.yorgan(c, [[-110, 1716], [160, 1670], [240, 1700], [-40, 1770]], '#5a3a3e');
  sekil(c, elips(700, 1680, 34, 12), '#8a8a86', { lw: 3 });
  // beşik
  if (o.besik !== false) besik(c, o.besikX || 560, 1690, 0.78, o.besikAci || 0);
}
// duvar yakın çekimi: çizikler + isimler (kamera aşağı kayar)
function duvarYakin(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -400, -400, W + 800, H + 1200, '#4a433c');
  const r = tohum(72);
  for (let sy = -380; sy < 2600; sy += 128) for (let sx = -420 + (Math.round(sy) % 256 ? 80 : 0); sx < 1480; sx += 220 + r() * 50) { c.strokeStyle = rgba('#1a1412', 0.45); c.lineWidth = 5; c.stroke(yuvarlakDik(sx, sy, 200, 112, 24)); }
  c.save(); c.lineCap = 'round'; c.strokeStyle = rgba('#d6cab2', 0.6); c.lineWidth = 5;
  const p = C.P(), q = tohum(405);
  for (let y = -300; y < 1250; y += 104 + q() * 10) for (let x = -360; x < 1460; x += 100 + q() * 22) {
    const h = 60 + q() * 12; for (let i = 0; i < 4; i++) { const xx = x + i * 16 + (q() - 0.5) * 3; p.moveTo(xx, y); p.lineTo(xx + (q() - 0.5) * 6, y + h); } p.moveTo(x - 10, y + h * 0.75); p.lineTo(x + 62, y + h * 0.2);
  }
  c.stroke(p); c.restore();
  isimler(c, 150, 1450, 2.3, 1, o.parla || 0);
  isik(c, 1200, 900, 1500, '#ffb050', 0.3 * A.titre(t), 'screen');
}

// ---------- yapıştırılmış kâğıt (yakın çekim) ----------
function yapismisKagit(c, s, o = {}) {
  const t = s.t;
  // Zelal'in al entarisi (kumaş kıvrımları) + gün ışığı
  c.fillStyle = '#a8182c'; c.fillRect(-400, -400, W + 800, H + 800);
  c.strokeStyle = rgba('#5a0a16', 0.45); c.lineWidth = 14; for (const y of [200, 620, 1400, 1760]) { c.beginPath(); c.moveTo(-200, y); c.quadraticCurveTo(540, y + 80, 1300, y - 20); c.stroke(); }
  const sc = 3.1, cx = 540, cy = 930, bos = 5;
  A.DORT.forEach((b, i) => { const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2; A.kagitParca(c, cx + mx * sc + Math.sign(mx) * bos, cy + my * sc + Math.sign(my) * bos, sc, (i % 2 ? 0.01 : -0.012), b, 11 + i); });
  // bantlar
  c.save(); c.fillStyle = rgba('#f4ecc8', 0.62); c.strokeStyle = rgba('#b8a878', 0.5); c.lineWidth = 2;
  for (const [x, y, w, h, a] of [[cx, cy - 170, 70, 200, 0.05], [cx, cy + 170, 70, 200, -0.04], [cx - 120, cy, 200, 64, 0.03], [cx + 120, cy, 200, 64, -0.03]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h); c.restore(); }
  c.restore();
  // Berfin'in mum boya kalbi
  const g = o.kalp == null ? 1 : o.kalp;
  if (g > 0) { c.save(); c.globalAlpha = g; c.translate(cx + 140, cy + 200); c.strokeStyle = '#d42a3a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-60, -10, -40, -60, 0, -30); c.bezierCurveTo(40, -60, 60, -10, 0, 30); c.stroke(); c.restore(); }
  isik(c, 200, 200, 1300, '#fff2d0', 0.3, 'screen');
}

// ---------- eldeki küçük eşyalar (karakterin yerel uzayında) ----------
// demir anahtar
const elAnahtar = (q, eL, eR) => { q.save(); q.translate(eR[0], eR[1] + 4); q.rotate(0.5); sekil(q, yuvarlakDik(-5, 0, 10, 70, 4), '#a8803a', { lw: 3 }); sekil(q, elips(0, -6, 18, 16), '#b8903e', { lw: 3, golge: (k) => { k.fillStyle = '#1e140e'; k.beginPath(); k.ellipse(0, -6, 8, 7, 0, 0, 7); k.fill(); } }); sekil(q, yuvarlakDik(4, 52, 18, 14, 3), '#a8803a', { lw: 2.5 }); q.restore(); };
// katlanmış kâğıt (önde, iki elle ya da tek elle)
const elKagit = (tek = false) => (q, eL, eR) => { const x = tek ? eR[0] : (eL[0] + eR[0]) / 2, y = (tek ? eR[1] : (eL[1] + eR[1]) / 2) - 10; q.save(); q.translate(x, y); q.rotate(-0.12); sekil(q, yuvarlakDik(-44, -54, 88, 108, 3), '#f8f4e8', { lw: 3, golge: (k) => { k.fillStyle = rgba('#c0392b', 0.8); k.fillRect(-34, -40, 68, 7); k.fillStyle = rgba('#f4ecc8', 0.8); k.fillRect(-46, -6, 92, 12); } }); q.restore(); };
// çamaşır sepeti (iki elle önde)
const elSepet = (q, eL, eR) => {
  const cx = (eL[0] + eR[0]) / 2, y = Math.min(eL[1], eR[1]) - 30;
  sekil(q, egri([[cx - 150, y - 30], [cx + 150, y - 30], [cx + 120, y + 90], [cx - 120, y + 90]], true, 0.2), '#b8905a', { lw: 4, golge: (k) => { k.strokeStyle = rgba('#7a5a2a', 0.7); k.lineWidth = 3; for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(cx - 140, y - 6 + i * 26); k.lineTo(cx + 140, y - 6 + i * 26); k.stroke(); } } });
  sekil(q, egri([[cx - 130, y - 30], [cx - 80, y - 74], [cx + 10, y - 60], [cx + 90, y - 80], [cx + 130, y - 30]], true, 0.4), '#e8e2d4', { lw: 3, golge: (k) => { k.fillStyle = '#7a9ac8'; k.fillRect(cx - 40, y - 70, 60, 40); } });
};
// çamaşır tokmağı (sağ elde)
const elTokmak = (q, eL, eR) => { q.save(); q.translate(eR[0], eR[1]); q.rotate(-0.4); sekil(q, yuvarlakDik(-7, -10, 14, 70, 5), '#8a6a42', { lw: 3 }); sekil(q, yuvarlakDik(-22, 56, 44, 90, 10), '#9a7a4e', { lw: 3 }); q.restore(); };
// al duvak (iki el arasında sarkan) — katla 0..1 (katlandıkça küçülür)
const elDuvak = (katla = 0) => (q, eL, eR) => {
  const cx = (eL[0] + eR[0]) / 2, y = (eL[1] + eR[1]) / 2, gen = lerp(Math.max(80, Math.abs(eR[0] - eL[0]) + 40), 110, katla), boy = lerp(220, 70, katla);
  sekil(q, egri([[cx - gen / 2, y - 10], [cx + gen / 2, y - 10], [cx + gen / 2 + 10, y + boy * 0.6], [cx + gen * 0.3, y + boy], [cx - gen * 0.3, y + boy * 0.95], [cx - gen / 2 - 10, y + boy * 0.6]], true, 0.35), '#a5142a', { lw: 3.5,
    golge: (k) => { k.strokeStyle = rgba('#5a0a16', 0.55); k.lineWidth = 4; for (let i = 1; i < 4; i++) { k.beginPath(); k.moveTo(cx - gen / 2 + i * gen / 4, y); k.lineTo(cx - gen / 2 + i * gen / 4 + 6, y + boy * 0.9); k.stroke(); } } });
  q.fillStyle = '#e8c25a'; for (let i = 0; i < 8; i++) { q.beginPath(); q.arc(cx - gen * 0.3 + i * gen * 0.6 / 7, y + boy * 0.97 - Math.abs(i - 3.5) * 3, 3.5, 0, 7); q.fill(); }
};
// Hatice'nin belindeki anahtar halkası (dünya konumunda) — sal: sallanma
function belAnahtar(c, x, zy, sc, t, sal = 0, parla = 0) {
  const k = Kr.K.HATICE, b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const bx = x + 70 * ss, by = zy + (b.kalcaY - 20) * ss;
  c.save(); c.translate(bx, by); c.scale(ss * 1.6, ss * 1.6); c.rotate(Math.sin(t * 9) * 0.35 * sal);
  c.lineWidth = 4; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, 10, 14, 0, 7); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#8a8486'; c.stroke();
  [[-0.5, 48, '#7a7476'], [0.1, 62, '#a8803a'], [0.6, 44, '#6a6466']].forEach(([a, L, rk]) => { c.save(); c.translate(0, 22); c.rotate(a + Math.sin(t * 9 + a * 4) * 0.2 * sal); sekil(c, yuvarlakDik(-3.5, 0, 7, L, 3), rk, { lw: 2 }); sekil(c, yuvarlakDik(-1, L - 10, 12, 8, 2), rk, { lw: 1.5 }); c.restore(); });
  c.restore();
  if (parla > 0) isik(c, bx, by + 40 * ss, 110 * ss * 3, '#ffd890', 0.5 * parla, 'screen');
}
const tespihH = (s, hiz = 1) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.12 + Math.sin(s.t * 2 * hiz) * 0.1, s.t * hiz, '#3a2a22');

module.exports = {
  darbe, yumruk, siyah, genis, korSc, KAPI, KILIT, OYUK, deliklik, kapiAcikKoridor, oyuk,
  tahtalar, anahtarDeligi, asmaKilitYakin, bosTepsi, dere, dereYakin, ciplakAgac, BAH, bahce, CEP, konakCephe,
  KO, kilitliOda, besik, isimler, duvarYakin, yapismisKagit,
  elAnahtar, elKagit, elSepet, elTokmak, elDuvak, belAnahtar, tespihH,
};
