/* İLK EVİM — mekânlar ve eşyalar (sahne koordinatı 1080x1920) */
'use strict';
const CIZ = '#4a3029'; // mekân kontur rengi
const lwM = 2.2;

/* ---------------- ortak eşyalar ---------------- */
function yildizlar(ctx, t, x, y, w, h, n, tohum = 1, a = 1) {
  for (let i = 0; i < n; i++) {
    const r1 = hash(i * 1.37 + tohum), r2 = hash(i * 2.11 + tohum * 7), r3 = hash(i * 3.7 + tohum * 3);
    const px = x + r1 * w, py = y + Math.pow(r2, 1.3) * h, tw = 0.55 + 0.45 * Math.sin(t * (1.2 + r3 * 2.2) + i);
    const r = (0.8 + r3 * 2.2);
    ctx.fillStyle = `rgba(255,248,225,${a * tw * (0.45 + r3 * 0.55)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    if (r3 > 0.86) { ctx.strokeStyle = `rgba(255,248,225,${a * tw * 0.6})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px - r * 3, py); ctx.lineTo(px + r * 3, py); ctx.moveTo(px, py - r * 3); ctx.lineTo(px, py + r * 3); ctx.stroke(); }
  }
}
function ayCiz(ctx, x, y, r, a = 1) {
  isikTopu(ctx, x, y, r * 5, '#cfd9ff', 0.25 * a);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(214,200,170,0.5)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.14], [-0.05, 0.4, 0.1], [0.35, -0.35, 0.08]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function hilal(ctx, x, y, r, renk) { ctx.fillStyle = renk; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, TAU, true); ctx.fill('evenodd'); }
function yildizSekli(ctx, x, y, r, renk, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, an = i / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = renk; ctx.fill(); ctx.restore(); }
function kalpYolu(x, y, s) { const p = new Path2D(); p.moveTo(x, y + s * 0.9); p.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.9, y - s * 1.25, x, y - s * 0.45); p.bezierCurveTo(x + s * 0.9, y - s * 1.25, x + s * 1.6, y - s * 0.1, x, y + s * 0.9); p.closePath(); return p; }
function sehirSiluet(ctx, x, y, w, h, renk, pencere, tohum = 3) {
  const r = rng(tohum); let px = x; ctx.fillStyle = renk;
  const binalar = [];
  while (px < x + w) { const bw = 40 + r() * 70, bh = h * (0.35 + r() * 0.65); binalar.push([px, bw, bh]); px += bw + 2; }
  for (const [bx, bw, bh] of binalar) { ctx.fillStyle = renk; ctx.fillRect(bx, y - bh, bw, bh); if (r() < 0.3) { ctx.beginPath(); ctx.moveTo(bx, y - bh); ctx.lineTo(bx + bw / 2, y - bh - 22); ctx.lineTo(bx + bw, y - bh); ctx.fill(); } }
  for (const [bx, bw, bh] of binalar) for (let yy = y - bh + 12; yy < y - 10; yy += 18) for (let xx = bx + 8; xx < bx + bw - 8; xx += 14) if (r() < 0.28) { ctx.fillStyle = r() < 0.7 ? pencere : rgba(pencere, 0.5); ctx.fillRect(xx, yy, 6, 8); }
}
function pencereCiz(ctx, x, y, w, h, icCiz, o = {}) {
  const ce = o.cerceve || '#f2e8dc', ceG = o.cerceveG || '#cdbfae';
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); icCiz(ctx); ctx.restore();
  // cam yansıması
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(x + w * 0.1, y + h); ctx.lineTo(x + w * 0.45, y); ctx.lineTo(x + w * 0.6, y); ctx.lineTo(x + w * 0.25, y + h); ctx.fill(); ctx.restore();
  const k = o.kalin || 18;
  ctx.fillStyle = ce; ctx.strokeStyle = CIZ; ctx.lineWidth = lwM;
  for (const [a, b, c, d] of [[x - k, y - k, w + 2 * k, k], [x - k, y + h, w + 2 * k, k], [x - k, y, k, h], [x + w, y, k, h], [x + w / 2 - k / 3, y, k * 0.66, h], [x, y + h * (o.yatay ?? 0.45) - k / 3, w, k * 0.66]]) { ctx.fillRect(a, b, c, d); ctx.strokeRect(a, b, c, d); }
  ctx.fillStyle = ceG; ctx.fillRect(x - k - 10, y + h + k, w + 2 * k + 20, 12); ctx.strokeRect(x - k - 10, y + h + k, w + 2 * k + 20, 12);
}
function perdeCiz(ctx, x, y, w, h, renk, renkG, taraf, t = 0, sal = 1) {
  const p = new Path2D(), dal = Math.sin(t * 0.7 + x) * 6 * sal;
  p.moveTo(x, y); p.lineTo(x + w, y);
  p.bezierCurveTo(x + w * (taraf > 0 ? 0.55 : 1.0), y + h * 0.4, x + w * (taraf > 0 ? 0.35 : 0.9) + dal, y + h * 0.75, x + w * (taraf > 0 ? 0.45 : 0.95) + dal, y + h);
  p.lineTo(x + (taraf > 0 ? 0 : w * 0.25) + dal, y + h); p.bezierCurveTo(x + dal * 0.5, y + h * 0.6, x, y + h * 0.3, x, y); p.closePath();
  boya(ctx, p, renk, null, CIZ, lwM);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(renkG, 0.9); ctx.lineWidth = 6;
  for (let i = 1; i < 5; i++) { const fx = x + w * i / 5; ctx.beginPath(); ctx.moveTo(fx, y); ctx.bezierCurveTo(fx - taraf * 10, y + h * 0.4, fx - taraf * 30 + dal, y + h * 0.7, fx - taraf * 25 + dal, y + h); ctx.stroke(); }
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(taraf > 0 ? 1 : 0, rgba(renkG, 0.6)); g.addColorStop(0.5, rgba(renkG, 0)); ctx.fillStyle = g; ctx.fill(p);
  ctx.restore();
  ctx.fillStyle = '#b08a64'; ctx.fillRect(x - 20, y - 14, w + 40, 12);
}
function cerceveCiz(ctx, x, y, w, h, icCiz, renk = '#a77b55') {
  ctx.fillStyle = 'rgba(40,20,20,0.18)'; ctx.fillRect(x + 6, y + 8, w, h);
  ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(x, y, w, h);
  const m = Math.min(w, h) * 0.1; ctx.fillStyle = '#fbf3e6'; ctx.fillRect(x + m, y + m, w - 2 * m, h - 2 * m); ctx.strokeRect(x + m, y + m, w - 2 * m, h - 2 * m);
  ctx.save(); ctx.beginPath(); ctx.rect(x + m, y + m, w - 2 * m, h - 2 * m); ctx.clip(); icCiz(ctx, x + m, y + m, w - 2 * m, h - 2 * m); ctx.restore();
}
function bitkiCiz(ctx, x, y, s, saksi = '#c97f5d', t = 0, yaprak = '#6f9b5a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const yG = koyu(yaprak, 0.25);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 0.8 + i) * 0.03, l = 52 + (i % 3) * 14;
    ctx.save(); ctx.rotate(a + Math.PI / 2);
    const p = new Path2D(); p.moveTo(0, -18); p.quadraticCurveTo(15, -18 - l * 0.5, 0, -18 - l); p.quadraticCurveTo(-15, -18 - l * 0.5, 0, -18); p.closePath();
    boya(ctx, p, i % 2 ? yaprak : yG, null, CIZ, 1.6); ctx.strokeStyle = rgba(yG, 0.8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -14 - l); ctx.stroke();
    ctx.restore();
  }
  const sp = new Path2D(); sp.moveTo(-24, -22); sp.lineTo(24, -22); sp.lineTo(18, 14); sp.lineTo(-18, 14); sp.closePath();
  boya(ctx, sp, saksi, { r: koyu(saksi, 0.2), dx: 6, dy: 0 }, CIZ, 1.8);
  ctx.fillStyle = koyu(saksi, 0.12); ctx.fillRect(-27, -28, 54, 9); ctx.strokeStyle = CIZ; ctx.strokeRect(-27, -28, 54, 9);
  ctx.restore();
}
function lambaCiz(ctx, x, y, s, abajur = '#f3dfb4') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = new Path2D(); g.ellipse(0, -6, 18, 8, 0, 0, TAU); boya(ctx, g, '#b58a62', null, CIZ, 1.8);
  const b = new Path2D(); b.moveTo(-6, -8); b.quadraticCurveTo(-14, -40, -4, -60); b.lineTo(4, -60); b.quadraticCurveTo(14, -40, 6, -8); b.closePath(); boya(ctx, b, '#d9b48a', { r: '#b58a62', dx: 4, dy: 0 }, CIZ, 1.8);
  const a = new Path2D(); a.moveTo(-26, -58); a.lineTo(26, -58); a.lineTo(16, -100); a.lineTo(-16, -100); a.closePath(); boya(ctx, a, abajur, null, CIZ, 1.8);
  ctx.restore();
}
function dijitalSaat(ctx, x, y, s, metin, renk = '#ff9a6a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  yuvarlakDik(ctx, -46, -24, 92, 48, 10); ctx.fillStyle = '#2b2321'; ctx.fill(); ctx.strokeStyle = CIZ; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#16100f'; ctx.fillRect(-38, -16, 76, 32);
  ctx.font = '700 26px "Nunito", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = renk; ctx.shadowBlur = 12; ctx.fillStyle = renk; ctx.fillText(metin, 0, 1);
  ctx.restore();
}
function tahtaZemin(ctx, y0, renk, renkG, w = W, h = H) {
  ctx.fillStyle = renk; ctx.fillRect(0, y0, w, h - y0);
  ctx.strokeStyle = rgba(renkG, 0.7); ctx.lineWidth = 2;
  for (let y = y0 + 40, i = 0; y < h; y += 46 + i * 6, i++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let x = (i * 137) % 260; x < w; x += 260) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46 + i * 6); ctx.stroke(); } }
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 60); g.addColorStop(0, 'rgba(30,15,10,0.35)'); g.addColorStop(1, 'rgba(30,15,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, y0, w, 60);
}
function haliCiz(ctx, cx, cy, rx, ry, renk, kenar) {
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fillStyle = renk; ctx.fill(); ctx.strokeStyle = kenar; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.78, ry * 0.72, 0, 0, TAU); ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.restore();
}
function duvarDesen(ctx, x, y, w, h, renk, tip, ad = 90, a = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = renk; ctx.strokeStyle = renk; ctx.globalAlpha = a;
  let s = 0;
  for (let yy = y; yy < y + h + ad; yy += ad, s++) for (let xx = x + (s % 2) * ad / 2; xx < x + w + ad; xx += ad) {
    if (tip === 'baklava') { ctx.beginPath(); ctx.moveTo(xx, yy - 8); ctx.lineTo(xx + 6, yy); ctx.lineTo(xx, yy + 8); ctx.lineTo(xx - 6, yy); ctx.fill(); }
    else if (tip === 'yildiz') yildizSekli(ctx, xx, yy, 9, renk, s);
    else if (tip === 'nokta') { ctx.beginPath(); ctx.arc(xx, yy, 4, 0, TAU); ctx.fill(); }
    else if (tip === 'cicek') { for (let i = 0; i < 5; i++) { const an = i / 5 * TAU; ctx.beginPath(); ctx.arc(xx + Math.cos(an) * 7, yy + Math.sin(an) * 7, 5, 0, TAU); ctx.fill(); } }
    else if (tip === 'cizgi') { ctx.fillRect(xx, y, 3, h); }
  }
  ctx.restore();
}
function kapiCiz(ctx, x, y, w, h, renk, renkG, aci = 0, icCiz) { // aci 0 kapalı, 1 tam açık (içe)
  ctx.fillStyle = '#e8dccb'; ctx.fillRect(x - 22, y - 22, w + 44, h + 22); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(x - 22, y - 22, w + 44, h + 22);
  if (icCiz) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); icCiz(ctx); ctx.restore(); } else { ctx.fillStyle = '#1d1a24'; ctx.fillRect(x, y, w, h); }
  kapiPanel(ctx, x, y, w, h, renk, renkG, aci);
}
function kapiPanel(ctx, x, y, w, h, renk, renkG, aci) {
  const kw = w * Math.cos(aci * Math.PI / 2 * 0.92), on = aci > 0.02;
  if (kw > 4) {
    const p = new Path2D(), sk = aci * 40;
    p.moveTo(x, y); p.lineTo(x + kw, y - sk * 0.25); p.lineTo(x + kw, y + h + sk * 0.25); p.lineTo(x, y + h); p.closePath();
    boya(ctx, p, on ? karis(renk, renkG, aci) : renk, null, CIZ, lwM);
    if (kw > w * 0.4) { ctx.strokeStyle = rgba(koyu(renk, 0.25), 0.7); ctx.lineWidth = 3; ctx.strokeRect(x + kw * 0.15, y + h * 0.08, kw * 0.7, h * 0.36); ctx.strokeRect(x + kw * 0.15, y + h * 0.52, kw * 0.7, h * 0.4); ctx.fillStyle = '#d8b25a'; ctx.beginPath(); ctx.arc(x + kw * 0.86, y + h * 0.5, 8, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
}
function okulCantasi(ctx, x, y, s, renk = '#f29bb2') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = new Path2D(); p.roundRect(-12, -16, 24, 30, 6); boya(ctx, p, renk, { r: koyu(renk, 0.2), dx: 3, dy: 0 }, KONTUR, 0.9);
  const c = new Path2D(); c.roundRect(-9, 1, 18, 11, 4); boya(ctx, c, acik(renk, 0.25), null, KONTUR, 0.7);
  ctx.restore();
}

/* ---------------- 0: dış cephe, gece ---------------- */
function mekanDisEv(ctx, t) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, H, [[0, '#0b1230'], [0.45, '#232a5a'], [0.75, '#4d4677'], [1, '#6a5684']]); ctx.fillRect(0, 0, W, H);
  yildizlar(ctx, t, 0, 0, W, 1100, 170, 5);
  ayCiz(ctx, 820, 330, 62);
  // uzak tepeler + şehir
  ctx.fillStyle = '#2b2b55'; ctx.beginPath(); ctx.moveTo(0, 1240); ctx.bezierCurveTo(300, 1120, 600, 1250, 1080, 1150); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
  sehirSiluet(ctx, -20, 1260, 1120, 120, '#26254b', '#ffcf86', 11);
  ctx.fillStyle = '#1e2140'; ctx.beginPath(); ctx.moveTo(0, 1380); ctx.bezierCurveTo(260, 1300, 700, 1420, 1080, 1330); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.fill();
  // ağaçlar
  const agac = (x, y, s, r) => { ctx.fillStyle = r; ctx.fillRect(x - 8 * s, y - 60 * s, 16 * s, 70 * s); for (const [dx, dy, rr] of [[0, -150, 70], [-45, -110, 55], [45, -105, 55], [0, -90, 60]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); ctx.fill(); } };
  agac(110, 1560, 1.5, '#15182f'); agac(980, 1580, 1.7, '#15182f'); agac(260, 1500, 0.9, '#1a1d38');
  // ev
  const ex = 540, ey = 1560;
  ctx.fillStyle = '#3a3358'; ctx.strokeStyle = '#120f22'; ctx.lineWidth = 3;
  ctx.fillRect(ex - 210, ey - 300, 420, 300); ctx.strokeRect(ex - 210, ey - 300, 420, 300);
  ctx.fillStyle = '#2a2342'; ctx.beginPath(); ctx.moveTo(ex - 250, ey - 290); ctx.lineTo(ex, ey - 500); ctx.lineTo(ex + 250, ey - 290); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(ex + 110, ey - 470, 40, 90); ctx.strokeRect(ex + 110, ey - 470, 40, 90);
  // ışıklı pencere
  const px = ex - 120, py = ey - 230, pw = 110, ph = 120;
  isikTopu(ctx, px + pw / 2, py + ph / 2, 260, '#ffc070', 0.35);
  ctx.fillStyle = '#ffd690'; ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = 'rgba(255,170,90,0.6)'; ctx.fillRect(px, py + ph * 0.55, pw, ph * 0.45);
  ctx.fillStyle = '#c98d5a'; ctx.fillRect(px, py, 22, ph); ctx.fillRect(px + pw - 22, py, 22, ph);
  ctx.strokeStyle = '#120f22'; ctx.lineWidth = 6; ctx.strokeRect(px, py, pw, ph); ctx.beginPath(); ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.moveTo(px, py + ph / 2); ctx.lineTo(px + pw, py + ph / 2); ctx.stroke();
  // karanlık pencere + kapı
  ctx.fillStyle = '#211d36'; ctx.fillRect(ex + 30, ey - 230, 110, 120); ctx.strokeRect(ex + 30, ey - 230, 110, 120);
  ctx.fillStyle = '#2b2440'; ctx.fillRect(ex - 40, ey - 150, 80, 150); ctx.strokeRect(ex - 40, ey - 150, 80, 150);
  ctx.fillStyle = '#ffcf86'; ctx.beginPath(); ctx.arc(ex + 22, ey - 75, 5, 0, TAU); ctx.fill();
  // çit + yol
  ctx.fillStyle = '#1a1c35'; for (let x = 0; x < W; x += 46) { ctx.fillRect(x, 1590, 16, 80); ctx.beginPath(); ctx.moveTo(x, 1590); ctx.lineTo(x + 8, 1576); ctx.lineTo(x + 16, 1590); ctx.fill(); } ctx.fillRect(0, 1610, W, 10); ctx.fillRect(0, 1645, W, 10);
  ctx.fillStyle = '#141629'; ctx.fillRect(0, 1670, W, 260);
  ctx.fillStyle = '#29294a'; ctx.beginPath(); ctx.moveTo(ex - 40, 1560); ctx.lineTo(ex + 40, 1560); ctx.lineTo(ex + 180, 1920); ctx.lineTo(ex - 180, 1920); ctx.fill();
  // ateşböcekleri
  tozlar(ctx, t, 0, 1300, W, 500, 26, '#ffe38a', 0.8, 9);
}

/* ---------------- 1: yatak odası, gece 03:12 ---------------- */
function mekanYatakOdasi(ctx, t, o = {}) {
  // duvar
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#6d5f86'], [1, '#8a789e']]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, W, 1500, 'rgba(255,240,255,0.10)', 'baklava', 96);
  ctx.fillStyle = '#5a4c70'; ctx.fillRect(0, 1460, W, 40);
  // pencere (gece şehri)
  pencereCiz(ctx, 650, 230, 340, 470, g => {
    g.fillStyle = degrade(g, 0, 230, 0, 700, [[0, '#0f1638'], [1, '#3a3a6c']]); g.fillRect(650, 230, 340, 470);
    yildizlar(g, t, 650, 230, 340, 300, 40, 2); ayCiz(g, 900, 330, 32); sehirSiluet(g, 640, 700, 360, 170, '#1d1c3b', '#ffc977', 4);
  }, { cerceve: '#d9cde3', cerceveG: '#b7a8c6' });
  perdeCiz(ctx, 610, 205, 120, 760, '#b39cc9', '#8c74a6', 1, t); perdeCiz(ctx, 910, 205, 120, 760, '#b39cc9', '#8c74a6', -1, t);
  // çerçeveli resim
  cerceveCiz(ctx, 120, 280, 170, 210, (g, x, y, w, h) => { g.fillStyle = '#e9dcc8'; g.fillRect(x, y, w, h); hilal(g, x + w * 0.5, y + h * 0.45, 34, '#d9a75a'); yildizSekli(g, x + w * 0.25, y + h * 0.25, 9, '#d9a75a'); yildizSekli(g, x + w * 0.75, y + h * 0.7, 7, '#d9a75a'); });
  // yatak başı
  const bx0 = 230, bx1 = 1100;
  const bas = new Path2D(); bas.moveTo(bx0, 1300); bas.lineTo(bx0, 950); bas.quadraticCurveTo(bx0, 880, bx0 + 70, 880); bas.lineTo(bx1, 880); bas.lineTo(bx1, 1300); bas.closePath();
  boya(ctx, bas, '#5b3f3a', { r: '#47302c', dx: -10, dy: 0 }, CIZ, lwM);
  ctx.strokeStyle = 'rgba(30,15,15,0.35)'; ctx.lineWidth = 3; for (let x = bx0 + 90; x < bx1; x += 90) { ctx.beginPath(); ctx.moveTo(x, 910); ctx.lineTo(x, 1270); ctx.stroke(); }
  // yastıklar
  for (const [x, w] of [[290, 250], [630, 300]]) { const p = new Path2D(); p.roundRect(x, 1050, w, 140, 60); boya(ctx, p, '#e9e2f0', { r: '#c4b9d3', dx: 0, dy: -14 }, CIZ, lwM); }
  // şilte + karyola
  const kr = new Path2D(); kr.roundRect(190, 1290, 910, 190, 14); boya(ctx, kr, '#5b3f3a', { r: '#47302c', dx: 0, dy: -18 }, CIZ, lwM);
  const s = new Path2D(); s.roundRect(200, 1175, 900, 130, 26); boya(ctx, s, '#efe8f2', { r: '#cbbfd6', dx: 0, dy: -20 }, CIZ, lwM);
  // nightstand + lamba + saat
  const ns = new Path2D(); ns.roundRect(10, 1200, 170, 300, 10); boya(ctx, ns, '#7a5446', { r: '#5f4035', dx: -10, dy: 0 }, CIZ, lwM);
  ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(28, 1240, 134, 110); ctx.strokeRect(28, 1365, 134, 115); ctx.fillStyle = '#d6b07a'; ctx.beginPath(); ctx.arc(95, 1295, 7, 0, TAU); ctx.arc(95, 1422, 7, 0, TAU); ctx.fill();
  lambaCiz(ctx, 62, 1202, 1.45); dijitalSaat(ctx, 135, 1172, 0.8, o.saat || '03:12');
  // zemin
  tahtaZemin(ctx, 1500, '#6b4b45', '#4e3430');
  haliCiz(ctx, 470, 1700, 360, 110, '#b08bb5', '#8a6895');
}
function yatakBattaniye(ctx, t, nefes = 0, kalk = 0) { // Murat'ın üstündeki örtü (karakterlerden sonra)
  const p = new Path2D(), n = nefes * 4, k = kalk * 60;
  p.moveTo(560, 1215 - n + k * 0.3); p.bezierCurveTo(640, 1130 - n + k, 720, 1120 - n * 1.5 + k, 860, 1135 - n + k * 0.6); p.bezierCurveTo(980, 1140, 1060, 1130, 1100, 1135);
  p.lineTo(1100, 1500); p.lineTo(520, 1500); p.bezierCurveTo(505, 1400, 515, 1290, 560, 1215 - n + k * 0.3); p.closePath();
  boya(ctx, p, '#2c3260', { r: '#1f2449', dx: -16, dy: 0 }, CIZ, lwM);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(120,130,200,0.25)'; ctx.lineWidth = 4;
  for (const [a, b, c] of [[600, 1250, 760], [640, 1340, 940], [700, 1430, 1060]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b - 40, c, b + 20); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(500, 1450, 620, 60);
  ctx.restore();
}
/* ---------------- 2: hastane ---------------- */
function mekanHastane(ctx, t, o = {}) {
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, '#f3e9d8'], [1, '#e9dcc6']]); ctx.fillRect(0, 0, W, 1500);
  ctx.fillStyle = '#b9d8cc'; ctx.fillRect(0, 1080, W, 420); ctx.fillStyle = '#9cc4b6'; ctx.fillRect(0, 1072, W, 16);
  // pencere + panjur
  pencereCiz(ctx, 60, 260, 300, 420, g => { g.fillStyle = degrade(g, 0, 260, 0, 680, [[0, '#bfe0f5'], [1, '#f2f0dc']]); g.fillRect(60, 260, 300, 420); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(150, 360, 40, 0, TAU); g.arc(190, 350, 50, 0, TAU); g.arc(235, 365, 35, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 10; for (let y = 280; y < 470; y += 22) { g.beginPath(); g.moveTo(60, y); g.lineTo(360, y); g.stroke(); } }, { cerceve: '#f6f1ea' });
  // poster
  cerceveCiz(ctx, 420, 250, 200, 260, (g, x, y, w, h) => {
    g.fillStyle = '#fbf2e3'; g.fillRect(x, y, w, h); g.fillStyle = '#e88fa4'; g.fill(kalpYolu(x + w / 2, y + h * 0.4, 28));
    g.fillStyle = '#9ad0e6'; g.beginPath(); g.ellipse(x + w * 0.3, y + h * 0.42, 14, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#6e4f3e'; g.font = '700 20px "Nunito", sans-serif'; g.textAlign = 'center'; g.fillText('Hoş geldin', x + w / 2, y + h * 0.75); g.fillText('Bebeğim', x + w / 2, y + h * 0.88);
  }, '#d9b896');
  // serum askısı + monitör
  ctx.strokeStyle = '#a7adb3'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(990, 260); ctx.lineTo(990, 1450); ctx.stroke(); ctx.beginPath(); ctx.moveTo(940, 270); ctx.lineTo(1040, 270); ctx.stroke();
  const torba = new Path2D(); torba.roundRect(950, 285, 70, 110, 16); boya(ctx, torba, 'rgba(220,240,250,0.85)', null, '#8a9aa6', 2.5);
  ctx.strokeStyle = 'rgba(160,190,200,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(985, 395); ctx.bezierCurveTo(980, 700, 900, 900, 860, 1040); ctx.stroke();
  const mon = new Path2D(); mon.roundRect(700, 520, 230, 170, 14); boya(ctx, mon, '#d9dde0', { r: '#b8bec3', dx: -6, dy: 0 }, CIZ, lwM);
  ctx.fillStyle = '#16302c'; ctx.fillRect(718, 538, 194, 120);
  const hiz = o.nabizHiz || 1.4; ctx.strokeStyle = '#6dffb0'; ctx.lineWidth = 3; ctx.shadowColor = '#6dffb0'; ctx.shadowBlur = 8; ctx.beginPath();
  for (let i = 0; i <= 96; i++) { const x = 718 + i * 2.02, ph = ((i / 96) * 2 - t * hiz) % 1, k = ((ph % 1) + 1) % 1; const yy = 600 + (k > 0.42 && k < 0.47 ? -40 : k > 0.47 && k < 0.5 ? 25 : k > 0.6 && k < 0.7 ? -8 * Math.sin((k - 0.6) * 31) : 0); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
  ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#6dffb0'; ctx.font = '700 22px "Nunito"'; ctx.fillText(String(Math.round(o.nabiz || 96)), 872, 645);
  // priz paneli
  const pp = new Path2D(); pp.roundRect(560, 820, 120, 60, 8); boya(ctx, pp, '#f0ece6', null, CIZ, 2); ctx.fillStyle = '#9aa1a6'; ctx.beginPath(); ctx.arc(590, 850, 8, 0, TAU); ctx.arc(650, 850, 8, 0, TAU); ctx.fill();
  bitkiCiz(ctx, 120, 1130, 0.75, '#e0a37f', t);
  // zemin
  ctx.fillStyle = '#d9cdb9'; ctx.fillRect(0, 1500, W, 420); ctx.strokeStyle = 'rgba(150,130,110,0.35)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1500); ctx.lineTo(x - 80, 1920); ctx.stroke(); } for (let y = 1560; y < 1920; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
function hastaneYatagi(ctx, arka) { // arka: yatak başı + şilte (karakterden önce); !arka: örtü + korkuluk
  if (arka) {
    const b = new Path2D(); b.roundRect(380, 600, 640, 580, 30); boya(ctx, b, '#e3e6e8', { r: '#c4c9cd', dx: -12, dy: 0 }, CIZ, lwM);
    const y = new Path2D(); y.roundRect(440, 660, 420, 300, 80); boya(ctx, y, '#ffffff', { r: '#dfe4ea', dx: 0, dy: -16 }, CIZ, lwM);
    const s = new Path2D(); s.roundRect(330, 1100, 720, 140, 26); boya(ctx, s, '#f4f6f7', { r: '#d6dbe0', dx: 0, dy: -16 }, CIZ, lwM);
  } else {
    const o = new Path2D(); o.moveTo(360, 1160); o.bezierCurveTo(520, 1120, 760, 1110, 1060, 1140); o.lineTo(1080, 1520); o.lineTo(330, 1520); o.closePath();
    boya(ctx, o, '#8fc7c4', { r: '#6eaaa7', dx: -14, dy: 0 }, CIZ, lwM);
    ctx.save(); ctx.clip(o); ctx.strokeStyle = 'rgba(60,120,120,0.35)'; ctx.lineWidth = 4; for (const [a, b] of [[400, 1260], [480, 1380], [560, 1470]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(700, b - 60, 1050, b - 10); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = '#9aa3aa'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(360, 1200); ctx.lineTo(360, 1430); ctx.moveTo(360, 1220); ctx.lineTo(560, 1220); ctx.stroke();
    ctx.lineWidth = 6; for (let x = 400; x < 560; x += 40) { ctx.beginPath(); ctx.moveTo(x, 1220); ctx.lineTo(x, 1300); ctx.stroke(); }
  }
}

/* ---------------- 3 & 9: bebek odası, gece 02:00 ---------------- */
function mekanBebekOdasi(ctx, t, o = {}) {
  const P = o.palet || { duvar1: '#3d3f6e', duvar2: '#4f4c7c', desen: 'rgba(255,240,200,0.14)', zemin: '#5a4648', zeminG: '#3f3032', perde: '#7c86b8', perdeG: '#5b6596' };
  ctx.fillStyle = degrade(ctx, 0, 0, 0, 1500, [[0, P.duvar1], [1, P.duvar2]]); ctx.fillRect(0, 0, W, 1500);
  duvarDesen(ctx, 0, 0, W, 1480, P.desen, 'yildiz', 120);
  const sag = !o.ayna; // kapı sağda mı
  // pencere (ay ışığı)
  const wx = sag ? 90 : 650;
  pencereCiz(ctx, wx, 280, 330, 420, g => { g.fillStyle = degrade(g, 0, 280, 0, 700, [[0, '#0e1536'], [1, '#2e3466']]); g.fillRect(wx, 280, 330, 420); yildizlar(g, t, wx, 280, 330, 300, 34, 7); ayCiz(g, wx + 230, 380, 40); sehirSiluet(g, wx - 10, 700, 350, 130, '#1a1b38', '#ffcf8a', 8); }, { cerceve: '#d8d4e6', cerceveG: '#b4aec9' });
  perdeCiz(ctx, wx - 45, 255, 110, 640, P.perde, P.perdeG, 1, t); perdeCiz(ctx, wx + 265, 255, 110, 640, P.perde, P.perdeG, -1, t);
  // raf: saat + gece lambası + tavşan
  const rx = sag ? 560 : 110;
  ctx.fillStyle = '#c9a27e'; ctx.fillRect(rx, 640, 300, 18); ctx.strokeStyle = CIZ; ctx.lineWidth = lwM; ctx.strokeRect(rx, 640, 300, 18);
  dijitalSaat(ctx, rx + 70, 612, 0.85, '02:00');
  const gl = new Path2D(); gl.arc(rx + 160, 600, 34, Math.PI, 0); gl.lineTo(rx + 194, 640); gl.lineTo(rx + 126, 640); gl.closePath(); boya(ctx, gl, '#ffe2a8', null, CIZ, 2);
  ayiCiz(ctx, rx + 250, 612, 1.2, { renk: '#f1d9c9', renkG: '#d7b8a5' });
  // dönence (mobil)
  const mx = o.mobilX || (sag ? 380 : 700), my = 560, don = t * 0.5;
  ctx.strokeStyle = '#d9c7a4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, my); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(mx, my, 120, 22, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 5; i++) { const a = don + i / 5 * TAU, x = mx + Math.cos(a) * 120, y = my + Math.sin(a) * 22, ip = 70 + (i % 2) * 40; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + ip); ctx.stroke(); const sc = 0.75 + 0.25 * Math.sin(a); if (i % 2) hilal(ctx, x, y + ip + 18, 18 * sc, '#ffe0a0'); else if (o.bulut) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 10, y + ip + 16, 12 * sc, 0, TAU); ctx.arc(x + 8, y + ip + 14, 15 * sc, 0, TAU); ctx.fill(); } else yildizSekli(ctx, x, y + ip + 16, 18 * sc, '#ffd77a', a); }
  // kapı
  const kx = sag ? 820 : 20;
  kapiCiz(ctx, kx, 400, 250, 1100, '#e5d5c1', '#cbb8a2', 1, g => { g.fillStyle = degrade(g, kx, 0, kx + 250, 0, [[0, '#2a2433'], [1, '#3e3343']]); g.fillRect(kx, 400, 250, 1100); isikTopu(g, kx + 125, 700, 360, '#ffcf8a', o.koridorIsik ?? 0.25); });
  // zemin
  tahtaZemin(ctx, 1500, P.zemin, P.zeminG);
  haliCiz(ctx, 460, 1700, 380, 110, o.hali || '#8f9bc7', o.haliK || '#6c78a6');
}
function besikCiz(ctx, x, y, s, on, o = {}) { // on=false: arka kenar + iç; on=true: ön kenar + fırfır
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const r = o.renk || '#f5ead9', rG = o.renkG || '#dccbb3', fir = o.firfir || '#fbf3e7';
  if (!on) {
    const ic = new Path2D(); ic.ellipse(0, -60, 210, 70, 0, 0, TAU); boya(ctx, ic, rG, null, CIZ, 2);
    const yat = new Path2D(); yat.ellipse(0, -55, 185, 52, 0, 0, TAU); ctx.fillStyle = o.yatak || '#f6d6dd'; ctx.fill(yat);
    // kanopi arka
    const k = new Path2D(); k.moveTo(-210, -60); k.bezierCurveTo(-230, -260, -60, -330, 30, -300); k.bezierCurveTo(-60, -240, -120, -150, -150, -62); k.closePath();
    boya(ctx, k, r, { r: rG, dx: -10, dy: 0 }, CIZ, 2);
  } else {
    const g = new Path2D(); g.moveTo(-215, -62); g.bezierCurveTo(-215, 40, 215, 40, 215, -62); g.bezierCurveTo(215, -10, -215, -10, -215, -62); g.closePath();
    boya(ctx, g, r, { r: rG, dx: 0, dy: -10 }, CIZ, 2);
    const f = new Path2D(); f.moveTo(-220, -10); for (let i = 0; i <= 14; i++) { const xx = lerp(-220, 220, i / 14); f.quadraticCurveTo(xx - 15, 70 + Math.sin(i) * 4, xx, 60); } f.lineTo(220, -10); f.bezierCurveTo(150, 30, -150, 30, -220, -10); f.closePath();
    boya(ctx, f, fir, { r: rG, dx: 0, dy: -8 }, CIZ, 2);
    ctx.strokeStyle = rgba(rG, 0.9); ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const xx = lerp(-200, 200, i / 13); ctx.beginPath(); ctx.moveTo(xx, 20); ctx.lineTo(xx - 6, 60); ctx.stroke(); }
    // ayaklar
    ctx.strokeStyle = '#c4a57e'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-150, 60); ctx.lineTo(-180, 200); ctx.moveTo(150, 60); ctx.lineTo(180, 200); ctx.moveTo(-180, 200); ctx.quadraticCurveTo(0, 230, 180, 200); ctx.stroke();
  }
  ctx.restore();
}
