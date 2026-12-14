// BUZ v2 — sahneler (anlatıcısız)
const CK = {};
const SB = 0.95;
const sk = (ad) => SB * KAR[ad].boy;
const hedef = (px, py, s, wx, wy, otur = 0) => ({ h: [(wx - px) / s, (wy - py) / s - otur * 140] });
const anlat = (k = 1) => [0.62 + Math.sin(T * 4.1) * 0.14 * k, 1.35 + Math.sin(T * 2.7) * 0.14 * k];
const KOL = { yan: [0.12, 0.08], kucak: [0.35, 0.9], gogus: [{ h: [-60, -520] }, { h: [60, -520] }], dua: [{ h: [-24, -600] }, { h: [24, -600] }], bel: [{ h: [-205, -410] }, { h: [205, -410] }], masa: [{ h: [-110, -330] }, { h: [110, -330] }], ac: [{ h: [-215, -560] }, { h: [215, -560] }] };
function anahtar(dizi, t) {
  if (t <= dizi[0][0]) return dizi[0][1];
  for (let i = 1; i < dizi.length; i++) if (t < dizi[i][0]) { const [a, va] = dizi[i - 1], [b, vb] = dizi[i]; return lerp(va, vb, yum((t - a) / (b - a))); }
  return dizi[dizi.length - 1][1];
}
// yayın odası: duvar, raf, çerçeve, oyuncu koltuğu; önde masa (karakterin önüne çizilir)
function yayinOda(o = {}) {
  const cx = o.cx ?? 540;
  q.fillStyle = o.duvar || '#a8877c'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(0,0,0,0.05)'; for (let x = -1200; x < 2300; x += 180) q.fillRect(x, -800, 90, 2400);
  // raf
  const rx = o.rafX ?? -60;
  for (const ry of [560, 840]) { sekil(rr(rx, ry, 360, 26, 6), '#5a4038', 6); }
  sekil(rr(rx + 30, 450, 60, 110, 8), '#c8a060', 5); sekil(rr(rx + 100, 470, 46, 90, 8), '#6a7f9a', 5); sekil(rr(rx + 150, 440, 40, 120, 8), '#b8433a', 5);
  sekil(() => { q.moveTo(rx + 250, 560); q.lineTo(rx + 310, 560); q.lineTo(rx + 300, 500); q.lineTo(rx + 260, 500); q.closePath(); }, '#b8644a', 5); for (const a of [-0.5, 0, 0.5]) { q.save(); q.translate(rx + 280, 500); q.rotate(a); sekil(el(0, -40, 14, 40), '#6f8a5a', 4); q.restore(); }
  sekil(el(rx + 80, 800, 40, 40), o.top || '#e8d9a8', 5); sekil(rr(rx + 160, 730, 120, 110, 10), '#3a3a42', 5); sekil(rr(rx + 176, 746, 88, 60, 6), '#7a8a9a', 3);
  // çerçeve / ışık
  if (o.cerceve) o.cerceve(); else { sekil(rr(800, 380, 230, 300, 6), '#5a4038'); q.fillStyle = o.poster || '#d8c0a0'; q.fillRect(818, 398, 194, 264); q.fillStyle = 'rgba(184,67,58,0.6)'; q.beginPath(); q.arc(915, 500, 60, 0, TAU); q.fill(); q.fillStyle = 'rgba(80,90,110,0.5)'; q.fillRect(840, 580, 150, 50); q.lineWidth = 5; q.strokeStyle = CIZ; q.strokeRect(818, 398, 194, 264); }
  if (o.halka) { q.beginPath(); q.arc(o.halka[0], o.halka[1], 70, 0, TAU); q.lineWidth = 34; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 22; q.strokeStyle = '#f4f0f8'; q.stroke(); }
  // oyuncu koltuğu
  if (!o.koltukYok) {
  const k1 = o.koltuk || '#2a2a30', k2 = o.koltuk2 || '#b8433a';
  sekil(rr(cx - 220, 720, 440, 800, 80), k1);
  q.save(); q.beginPath(); q.roundRect(cx - 220, 720, 440, 800, 80); q.clip(); q.fillStyle = k2; q.fillRect(cx - 220, 720, 60, 800); q.fillRect(cx + 160, 720, 60, 800); q.restore();
  q.beginPath(); q.roundRect(cx - 220, 720, 440, 800, 80); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  sekil(rr(cx - 100, 760, 200, 90, 36), k2, 6);
  }
  // masa (önde)
  ustte(() => {
    q.fillStyle = '#4a342e'; q.fillRect(-1200, 1420, 3480, 1400);
    sekil(rr(-1220, 1376, 3520, 50, 10), o.masa || '#7a5644', 8);
    q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(-1200, 1384, 3480, 10);
    const mx = cx + 300; sekil(rr(mx - 40, 1290, 80, 92, 14), o.kupa || '#e8e0d0', 6); q.beginPath(); q.arc(mx + 44, 1334, 22, -PI / 2, PI / 2); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 7; q.strokeStyle = o.kupa || '#e8e0d0'; q.stroke();
  });
}
// sinir işareti (referanstaki kırmızı damar)
const ikonEski = ikon;
ikon = function (tip, bx, by, br, p) {
  const [ad, t0 = 0] = Array.isArray(tip) ? tip : [tip, 0];
  if (ad !== 'sinir') return ikonEski(tip, bx, by, br, p);
  const u = T - t0; if (u < 0) return;
  const g = geri(u / 0.3) * (1 + Math.sin(T * 12) * 0.06);
  q.save(); q.translate(bx + br * 0.75, by - br * 0.95); q.scale(g, g); q.rotate(0.2);
  for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * PI / 2); q.beginPath(); q.moveTo(10, -30); q.quadraticCurveTo(12, -12, 30, -10); q.lineWidth = 15; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 8; q.strokeStyle = '#d8392e'; q.stroke(); q.restore(); }
  q.restore();
};

// ---------- ekran üstü göstergeler (referanstaki "SİNİR SKALASI" gibi) ----------
function skala(cx, cy, s, deger, yazi, g = 1) {
  if (g <= 0) return;
  q.save(); q.translate(cx, cy); q.scale(s * g, s * g);
  sekil(rr(-290, -210, 580, 330, 28), '#f6f1e6', 9);
  const r = 190, oy = 50, renk = ['#6aa84f', '#e8c040', '#e8893a', '#d0443a'];
  q.lineWidth = 64; q.strokeStyle = CIZ; q.beginPath(); q.arc(0, oy, r, PI - 0.02, TAU + 0.02); q.stroke();
  for (let i = 0; i < 4; i++) { q.lineWidth = 48; q.strokeStyle = renk[i]; q.beginPath(); q.arc(0, oy, r, PI + i * PI / 4 - 0.005, PI + (i + 1) * PI / 4 + 0.005); q.stroke(); }
  const a = PI + Math.min(deger, 1.08) * PI + (deger > 1 ? Math.sin(T * 40) * 0.05 : 0);
  cizgi([0, oy, Math.cos(a) * 165, oy + Math.sin(a) * 165], 16); cizgi([0, oy, Math.cos(a) * 160, oy + Math.sin(a) * 160], 8, '#8a2a24');
  sekil(el(0, oy, 16, 16), '#8a2a24', 6);
  q.font = `900 ${yazi.length > 8 ? 44 : 56}px Nunito`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#3a2a22'; q.fillText(yazi, 0, oy + 50);
  q.restore();
}
function firtina(x, y, s = 1, g = 1) {   // başın üstünde kara bulut + şimşek
  if (g <= 0) return;
  q.save(); q.translate(x, y + Math.sin(T * 2) * 4); q.scale(s, s); q.globalAlpha = g;
  for (let i = 0; i < 3; i++) { const dx = -40 + i * 40, yy = 70 + ((T * 7 + i) % 1 < 0.5 ? 0 : 6); sekil(() => { q.moveTo(dx + 6, yy); q.lineTo(dx - 10, yy + 34); q.lineTo(dx + 4, yy + 34); q.lineTo(dx - 6, yy + 66); q.lineTo(dx + 20, yy + 24); q.lineTo(dx + 6, yy + 24); q.lineTo(dx + 16, yy); q.closePath(); }, '#f2c641', 4); }
  q.beginPath(); for (const [a, b, r] of [[-70, 10, 46], [-20, -20, 58], [44, -6, 50], [80, 20, 36], [0, 24, 50]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } q.lineWidth = 10; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#5c606c'; q.fill();
  q.fillStyle = 'rgba(255,255,255,0.12)'; q.beginPath(); q.arc(-30, -36, 22, 0, TAU); q.fill();
  q.restore();
}
// ===== BUZ v2: anlatıcı çizilmez; ses sahnelere çevrilir =====
const GY = 1330;
const hs = (ad) => SB * KAR[ad].boy;
const insan = (ad, o = {}) => kisi(ad, { x: 540, y: GY, s: SB, ...o });
const yur = (ad, x0, x1, p, o = {}) => {
  const ph = T * 11, sw = Math.sin(ph), yon = x1 >= x0 ? 1 : -1;
  return kisi(ad, { x: lerp(x0, x1, p), y: GY, s: SB, yuru: ph, kolR: [0.18 + sw * 0.4, 0.1], kolL: [0.18 - sw * 0.4, 0.1], egim: 0.035 * yon, ...o });
};
const uzan = (ad, px, wx, wy, y = GY, s = SB) => hedef(px, y, s * KAR[ad].boy, wx, wy);
const par = (f, fn) => { q.save(); q.translate((KAM[0] - 540) * (1 - f), 0); fn(); q.restore(); };
const dogrusal = (t) => t;
const nz = (ad, t) => (T > t ? [['?', t]] : null);

// ---------- küçük çizimler ----------
function buzDag(x, y, h, w, renk) {
  sekil(() => { q.moveTo(x - w / 2, y); q.lineTo(x - w * 0.08, y - h); q.lineTo(x + w * 0.1, y - h * 0.86); q.lineTo(x + w / 2, y); q.closePath(); }, renk, 6);
  sekil(() => { q.moveTo(x - w * 0.16, y - h * 0.7); q.lineTo(x - w * 0.08, y - h); q.lineTo(x + w * 0.1, y - h * 0.86); q.lineTo(x + w * 0.17, y - h * 0.68); q.lineTo(x + w * 0.06, y - h * 0.74); q.lineTo(x - w * 0.04, y - h * 0.66); q.closePath(); }, '#ffffff', 5);
}
function igloo(x, y) {
  sekil(() => { q.moveTo(x - 170, y); q.arc(x, y, 170, PI, TAU); q.closePath(); }, '#f4fafd', 9);
  q.save(); q.beginPath(); q.arc(x, y, 170, PI, TAU); q.closePath(); q.clip(); q.strokeStyle = 'rgba(120,160,190,0.6)'; q.lineWidth = 4;
  for (let r = 1; r <= 4; r++) { q.beginPath(); q.moveTo(x - 170, y - r * 42); q.lineTo(x + 170, y - r * 42); q.stroke(); }
  for (let r = 0; r < 4; r++) for (let c = -4; c <= 4; c++) { const xx = x + c * 48 + (r % 2) * 24; q.beginPath(); q.moveTo(xx, y - r * 42); q.lineTo(xx, y - (r + 1) * 42); q.stroke(); }
  q.restore();
  sekil(() => { q.moveTo(x - 50, y); q.lineTo(x - 50, y - 50); q.arc(x, y - 50, 50, PI, TAU); q.lineTo(x + 50, y); q.closePath(); }, '#46566a', 7);
}
function kaktus(x, y, s = 1, kar = false) {
  q.save(); q.translate(x, y); q.scale(s, s); const r = '#6f9a5a';
  sekil(rr(-86, -180, 26, 110, 13), r, 7); sekil(rr(-86, -110, 80, 26, 13), r, 7); sekil(rr(60, -220, 26, 120, 13), r, 7); sekil(rr(0, -130, 86, 26, 13), r, 7);
  sekil(rr(-28, -270, 56, 270, 28), r, 7);
  q.strokeStyle = 'rgba(255,255,255,0.35)'; q.lineWidth = 4; for (const dx of [-10, 10]) { q.beginPath(); q.moveTo(dx, -240); q.lineTo(dx, -20); q.stroke(); }
  if (kar) { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(0, -268, 34, 16, 0, 0, TAU); q.ellipse(-73, -178, 18, 9, 0, 0, TAU); q.ellipse(73, -218, 18, 9, 0, 0, TAU); q.fill(); for (const dx of [-18, 0, 18]) cizgi([dx, -255, dx, -225 - Math.abs(dx)], 7, '#bfe4f4'); }
  q.restore();
}
function dune(y, h, renk, ofs) { sekil(() => { q.moveTo(-700, y + 600); q.lineTo(-700, y); for (let x = -700; x <= 1900; x += 50) q.lineTo(x, y - Math.sin((x + ofs) * 0.004) * h); q.lineTo(1900, y + 600); q.closePath(); }, renk, 7); }
function bina(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-110, -120, 220, 120, 4), '#e8dcc4', 7); sekil(() => { q.moveTo(-132, -118); q.lineTo(0, -200); q.lineTo(132, -118); q.closePath(); }, '#b8644a', 7);
  for (const cx of [-80, -27, 27, 80]) sekil(rr(cx - 9, -110, 18, 104, 3), '#f6eedc', 5);
  sekil(rr(-124, -8, 248, 14, 3), '#c8b890', 5);
  cizgi([0, -200, 0, -252], 5); sekil(() => { q.moveTo(0, -252); q.lineTo(48, -238); q.lineTo(0, -224); q.closePath(); }, '#d8392e', 4);
  q.restore();
}
function deve(x, y, s = 1, o = {}) {
  q.save(); q.translate(x + (o.titre ? Math.sin(T * 38) * 3 : 0), y); q.scale(s * (o.cevir || 1), s);
  q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 4, 150, 22, 0, 0, TAU); q.fill();
  const kr = '#c89a5a', kd = '#a87a40';
  for (const lx of [-90, -45, 55, 100]) sekil(rr(lx - 14, -150, 28, 150, 10), lx < 0 ? kd : kr, 7);
  cizgi([-128, -190, -150, -140], 14, CIZ); cizgi([-128, -190, -150, -140], 8, kd);
  sekil(el(-40, -246, 46, 46), kr, 8);
  sekil(el(0, -170, 132, 72), kr, 8);
  cizgi([110, -190, 170, -270, 204, -330], 64, CIZ); cizgi([110, -190, 170, -270, 204, -330], 48, kr);
  sekil(el(226, -346, 54, 34, -0.15), kr, 7); sekil(el(268, -336, 22, 18), '#e8c898', 6);
  sekil(el(214, -358, 9, 10), '#fff', 4); q.fillStyle = CIZ; q.beginPath(); q.arc(216, -358, 4, 0, TAU); q.fill();
  sekil(el(196, -388, 10, 18, -0.4), kd, 5);
  if (o.atki) { sekil(rr(140, -280, 120, 32, 14), '#d8392e', 7); sekil(rr(150, -262, 28, 90, 10), '#d8392e', 7); }
  q.restore();
}
function kardanAdam(x, y, m) {
  const k = 1 - m * 0.72;
  q.fillStyle = '#a8d4ec'; q.beginPath(); q.ellipse(x, y + 4, 60 + 120 * m, 14 + 14 * m, 0, 0, TAU); q.fill();
  sekil(el(x, y - 56 * k, 74 * k, 56 * k), '#fff', 8); sekil(el(x, y - 150 * k, 54 * k, 44 * k), '#fff', 8);
  const hy = y - 222 * k; sekil(el(x, hy, 40 * k, 38 * k), '#fff', 8);
  q.fillStyle = CIZ; for (const dx of [-14, 14]) { q.beginPath(); q.arc(x + dx * k, hy - 6 * k, 5, 0, TAU); q.fill(); }
  sekil(() => { q.moveTo(x, hy + 2 * k); q.lineTo(x + 38 * k, hy + 10 * k); q.lineTo(x, hy + 14 * k); q.closePath(); }, '#f08a3a', 4);
  sekil(rr(x - 30 * k, hy - 56 * k, 60 * k, 22 * k, 6), '#3a3a44', 5);
}
function bolge(x0, x1, fn) { q.save(); q.beginPath(); q.rect(x0, -900, x1 - x0, 3400); q.clip(); fn(); q.restore(); }
function ampul(x, y, s = 1, g = 1) {
  q.save(); q.translate(x, y); q.scale(s * g, s * g);
  q.fillStyle = 'rgba(255,240,150,0.45)'; q.beginPath(); q.arc(0, 0, 150 + Math.sin(T * 12) * 8, 0, TAU); q.fill();
  for (let i = 0; i < 10; i++) { q.save(); q.rotate(i * TAU / 10 + T * 0.8); cizgi([0, -110, 0, -150], 10, '#f6c43a'); q.restore(); }
  sekil(el(0, 0, 80, 84), '#ffe66a', 9); sekil(rr(-36, 72, 72, 56, 10), '#a8a8b4', 8); cizgi([-36, 92, 36, 92], 5); cizgi([-36, 110, 36, 110], 5);
  cizgi([-18, 30, -10, -10, 0, 18, 10, -10, 18, 30], 7, '#c8742a');
  q.restore();
}
function tv(cx, cy, k, ekran) {
  q.save(); q.translate(cx, cy); q.scale(k, k);
  sekil(rr(-250, -170, 500, 340, 22), '#2a2a32', 10);
  q.save(); q.beginPath(); q.roundRect(-226, -146, 452, 292, 12); q.clip(); ekran(); q.restore();
  sekil(rr(-50, 170, 100, 24, 6), '#2a2a32', 6); sekil(rr(-120, 190, 240, 22, 8), '#2a2a32', 6);
  q.restore();
}
function tvEkran() {
  q.fillStyle = '#3a2a4a'; q.fillRect(-230, -150, 460, 300);
  const sh = Math.sin(T * 31) * 5;
  q.save(); q.translate(sh, 14);
  sekil(el(0, 0, 84, 96), '#e4ac86', 7);
  sekil(() => { q.moveTo(-86, -20); q.lineTo(-80, -86); q.lineTo(-40, -70); q.lineTo(0, -104); q.lineTo(40, -70); q.lineTo(80, -86); q.lineTo(86, -20); q.lineTo(60, -50); q.lineTo(0, -62); q.lineTo(-60, -50); q.closePath(); }, '#2a2018', 6);
  for (const sx of [-1, 1]) { sekil(el(sx * 34, -18, 17, 20), '#fff', 5); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 34, -14, 7, 0, TAU); q.fill(); cizgi([sx * 56, -52, sx * 16, -40], 8); }
  const a = 26 + Math.abs(Math.sin(T * 10)) * 26; sekil(el(0, 52, 36, a), '#6a1a24', 7);
  q.restore();
  q.strokeStyle = 'rgba(255,255,255,0.7)'; q.lineWidth = 7; q.lineCap = 'round';
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 112 + i * 30 + ((T * 90) % 30); q.globalAlpha = 1 - ((r - 112) / 100); q.beginPath(); q.arc(0, 20, r, sx > 0 ? -0.55 : PI - 0.55 + 0.0, sx > 0 ? 0.55 : PI + 0.55); q.stroke(); }
  q.globalAlpha = 1;
  sekil(rr(-214, -140, 100, 34, 8), '#d8392e', 4); yazi('CANLI', -164, -123, { px: 24, renk: '#fff', cizgi: 0 });
  yazi('ÇIĞLIK!', 0, 120, { px: 38, renk: '#f2c641', cizgi: 8 });
}
function vakit(i, x, y, g) {
  if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g, g);
  sekil(el(0, 0, 74, 74), i === 4 ? '#2c3a5c' : ['#f6d8a8', '#bfe4f4', '#f2c680', '#f0a070'][i], 8);
  q.save(); q.beginPath(); q.arc(0, 0, 74, 0, TAU); q.clip();
  if (i === 0) { q.fillStyle = '#f6c43a'; q.beginPath(); q.arc(0, 34, 34, PI, TAU); q.fill(); q.fillStyle = '#7a8a9a'; q.fillRect(-80, 30, 160, 50); }
  if (i === 1) { sekil(el(0, -4, 26, 26), '#f6c43a', 5); for (let k = 0; k < 8; k++) { q.save(); q.rotate(k * TAU / 8); cizgi([0, -36, 0, -52], 6, '#f6c43a'); q.restore(); } }
  if (i === 2) { sekil(el(20, 6, 24, 24), '#f6c43a', 5); sekil(el(-14, 20, 28, 14), '#fff', 4); }
  if (i === 3) { q.fillStyle = '#e8602a'; q.beginPath(); q.arc(0, 38, 36, PI, TAU); q.fill(); q.fillStyle = '#5a4a6a'; q.fillRect(-80, 36, 160, 50); }
  if (i === 4) { q.fillStyle = '#ffe9a0'; q.beginPath(); q.arc(0, 0, 34, 0, TAU); q.fill(); q.fillStyle = '#2c3a5c'; q.beginPath(); q.arc(14, -8, 30, 0, TAU); q.fill(); q.fillStyle = '#ffe9a0'; yildiz(32, -34, 10, 4); }
  q.restore();
  q.beginPath(); q.arc(0, 0, 74, 0, TAU); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  q.restore();
}
function kar(n = 36) {
  q.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < n; i++) { const x = KAM[0] - 560 + ((i * 197 + T * 34 * (1 + (i % 3) * 0.3)) % 1180), y = ((i * 311 + T * 150 * (1 + (i % 4) * 0.2)) % 1700) - 120; q.beginPath(); q.arc(x, y, 3 + (i % 3), 0, TAU); q.fill(); }
}

// ---------- arka planlar ----------
function kutupArka() {
  gok('#b9ddef', '#eef8fc', 1170);
  par(0.1, () => { for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(-300, 300 + k * 60); for (let x = -300; x <= 1500; x += 60) q.lineTo(x, 300 + k * 60 + Math.sin(x * 0.006 + T * 0.8 + k) * 50); q.lineTo(1500, 150 + k * 60); q.lineTo(-300, 150 + k * 60); q.closePath(); q.fillStyle = ['rgba(110,220,170,0.25)', 'rgba(120,190,240,0.22)', 'rgba(190,150,240,0.18)'][k]; q.fill(); } });
  par(0.3, () => { for (const [x, h, w] of [[-250, 300, 420], [150, 380, 520], [620, 330, 460], [1050, 400, 540], [1450, 320, 440]]) buzDag(x, 1170, h, w, '#cfe4f0'); });
  par(0.6, () => { for (const [x, h, w] of [[-60, 200, 360], [420, 260, 420], [900, 220, 380], [1300, 250, 400]]) buzDag(x, 1170, h, w, '#e2f1f8'); });
  zeminSerit('#f6fbfe', 1170);
  q.fillStyle = 'rgba(150,195,222,0.28)'; q.fillRect(-1200, 1300, 3480, 40); q.fillRect(-1200, 1500, 3480, 60);
  igloo(1010, 1262);
  penguen(1190, 1250, 0.5, { bak: -2 }); penguen(1262, 1262, 0.42);
}
function colArka() {
  gok('#f4cd86', '#fdebc8', 1170);
  par(0.05, () => { q.fillStyle = 'rgba(255,240,170,0.4)'; q.beginPath(); q.arc(860, 270, 150 + Math.sin(T * 3) * 6, 0, TAU); q.fill(); gunes(860, 270, 88); });
  par(0.3, () => dune(1130, 80, '#ecc98a', 60));
  par(0.6, () => dune(1185, 40, '#e4b872', 400));
  zeminSerit('#efcf8c', 1250);
  q.fillStyle = 'rgba(200,150,80,0.22)'; q.fillRect(-1200, 1330, 3480, 40); q.fillRect(-1200, 1520, 3480, 60);
  kaktus(210, 1250, 0.8); kaktus(1020, 1262, 0.9); kaktus(1500, 1250, 0.7);
  q.strokeStyle = 'rgba(255,255,255,0.25)'; q.lineWidth = 6; q.lineCap = 'round';
  for (let k = 0; k < 4; k++) { q.beginPath(); for (let x = -200; x <= 1500; x += 40) q.lineTo(x, 1090 + k * 26 + Math.sin(x * 0.03 + T * 4 + k) * 7); q.stroke(); }
}
function studyoArka() {
  q.fillStyle = '#6f7f96'; q.fillRect(-1200, -800, 3480, 2100);
  q.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -1200; x < 2300; x += 240) q.fillRect(x, -800, 120, 2100);
  zeminSerit('#a08a70', 1190);
  q.fillStyle = 'rgba(0,0,0,0.12)'; q.fillRect(-1200, 1204, 3480, 14);
  sekil(rr(170, 220, 740, 500, 26), '#2a2f3a', 10);
  q.save(); q.beginPath(); q.roundRect(194, 244, 692, 452, 14); q.clip();
  q.fillStyle = '#f4f7fa'; q.fillRect(194, 244, 692, 452);
  q.strokeStyle = 'rgba(80,90,110,0.18)'; q.lineWidth = 3; for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(194, 244 + i * 76); q.lineTo(886, 244 + i * 76); q.stroke(); }
  const n = 12, lim = kis(S.u / (S.d * 0.85)) * n, pts = []; for (let i = 0; i <= n; i++) pts.push([240 + i * 52, 640 - Math.pow(i / n, 1.7) * 330 - Math.sin(i * 1.7) * 14]);
  q.beginPath(); let ex = pts[0][0], ey = pts[0][1]; q.moveTo(ex, ey);
  for (let i = 1; i <= n; i++) { if (i <= lim) { q.lineTo(pts[i][0], pts[i][1]); ex = pts[i][0]; ey = pts[i][1]; } else { const f = lim - (i - 1); if (f > 0) { ex = lerp(pts[i - 1][0], pts[i][0], f); ey = lerp(pts[i - 1][1], pts[i][1], f); q.lineTo(ex, ey); } break; } }
  q.lineWidth = 14; q.strokeStyle = '#d8392e'; q.lineJoin = 'round'; q.lineCap = 'round'; q.stroke();
  cizgi([236, 290, 236, 664, 860, 664], 8, '#3a3a44');
  q.restore();
  gunes(ex + 10, ey - 46, 26);
  yazi('SICAKLIK', 540, 280, { px: 34, renk: '#3a3a44', cizgi: 0 });
  etiket('SON DAKİKA', 330, 180, { t0: S.c.a, px: 36, zemin: '#d8392e', renk: '#fff', rot: -0.05 });
}
function camiDisArka() {
  gok('#a8d6ee', '#f6ecd0', 1180);
  par(0.2, () => { bulut(60 + Math.sin(T * 0.3) * 20, 300, 1.2); bulut(760, 220, 1.4); });
  zeminSerit('#d8c8a4', 1180);
  q.strokeStyle = 'rgba(120,100,70,0.22)'; q.lineWidth = 4; for (let y = 1260; y < 1920; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  agac(110, 1215, 0.8, '#6a9a52'); agac(980, 1225, 0.8, '#6a9a52');
  cami(540, 1190, 1.55);
}
function camiIcArka() {
  q.fillStyle = '#e8d8b4'; q.fillRect(-1200, -800, 3480, 2100);
  q.fillStyle = 'rgba(160,120,70,0.10)'; for (let x = -1200; x < 2300; x += 200) q.fillRect(x, -800, 100, 2100);
  sekil(() => { q.moveTo(330, 1190); q.lineTo(330, 660); q.bezierCurveTo(330, 380, 750, 380, 750, 660); q.lineTo(750, 1190); q.closePath(); }, '#7aa8a0', 10);
  sekil(() => { q.moveTo(400, 1190); q.lineTo(400, 700); q.bezierCurveTo(400, 500, 680, 500, 680, 700); q.lineTo(680, 1190); q.closePath(); }, '#5e8f88', 7);
  for (const x of [120, 960]) sekil(() => { q.moveTo(x - 70, 920); q.lineTo(x - 70, 600); q.arc(x, 600, 70, PI, TAU); q.lineTo(x + 70, 920); q.closePath(); }, '#9cc8e4', 8);
  for (const x of [190, 540, 890]) { cizgi([x, -50, x, 190], 5); q.fillStyle = 'rgba(255,230,140,0.4)'; q.beginPath(); q.arc(x, 232, 70 + Math.sin(T * 3 + x) * 4, 0, TAU); q.fill(); sekil(el(x, 232, 34, 34), '#ffe08a', 6); }
  zeminSerit('#6a8e72', 1190);
  q.strokeStyle = '#e8dcb8'; q.lineWidth = 8; for (let y = 1260; y < 1920; y += 110) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function salonArka() {
  q.fillStyle = '#c9ad8a'; q.fillRect(-1200, -800, 3480, 2100);
  q.fillStyle = 'rgba(255,255,255,0.07)'; for (let x = -1200; x < 2300; x += 160) q.fillRect(x, -800, 80, 2100);
  zeminSerit('#8a6a4e', 1240);
  sekil(rr(60, 280, 200, 310, 8), '#1f2540', 9); q.fillStyle = '#fff'; for (const [x, y] of [[110, 340], [200, 420], [150, 520], [220, 360]]) { q.beginPath(); q.arc(x, y, 4, 0, TAU); q.fill(); } q.fillStyle = '#f6e6a8'; q.beginPath(); q.arc(200, 400, 22, 0, TAU); q.fill();
  for (const x of [20, 262]) sekil(rr(x, 260, 56, 360, 14), '#a8564a', 8);
  sekil(rr(280, 880, 520, 330, 14), '#7a5438', 9); cizgi([540, 880, 540, 1210], 6); for (const x of [410, 670]) sekil(el(x, 1010, 14, 14), '#e8c060', 4);
  sekil(rr(40, 1040, 1000, 300, 70), '#8a4a3a', 10);
  sekil(rr(90, 1070, 900, 140, 40), '#9a5a48', 8);
  sekil(rr(40, 1100, 120, 240, 50), '#7a3e30', 9); sekil(rr(920, 1100, 120, 240, 50), '#7a3e30', 9);
  sekil(rr(160, 1180, 760, 130, 30), '#a8604c', 8);
}
function darbe() {   // ses dalgaları (TV'den)
  q.strokeStyle = 'rgba(255,255,255,0.9)'; q.lineWidth = 8; q.lineCap = 'round';
}
function popcorn(x, y) {
  q.save(); q.translate(x, y);
  for (let i = 0; i < 7; i++) { const v = (T * 1.6 + i * 0.37) % 1; q.fillStyle = '#fff6d8'; q.strokeStyle = CIZ; q.lineWidth = 4; q.beginPath(); q.arc((i - 3) * 14 + Math.sin(v * 6 + i) * 10, -60 - v * 90, 11, 0, TAU); q.fill(); q.stroke(); }
  sekil(() => { q.moveTo(-50, -50); q.lineTo(50, -50); q.lineTo(40, 20); q.lineTo(-40, 20); q.closePath(); }, '#e8484a', 7);
  q.fillStyle = '#fff'; for (let i = -2; i <= 2; i += 2) q.fillRect(i * 14 - 6, -48, 12, 66);
  for (let i = 0; i < 6; i++) { q.fillStyle = '#fff6d8'; q.beginPath(); q.arc(-36 + i * 14, -58 - (i % 2) * 8, 13, 0, TAU); q.fill(); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); }
  q.restore();
}
function buzSandik(cx, cy) {
  sekil(rr(cx - 125, cy - 10, 250, 120, 10), '#b58a58', 8);
  cizgi([cx - 125, cy + 50, cx + 125, cy + 50], 6, '#8a6038');
  for (let i = -1; i <= 1; i++) kup(cx + i * 78, cy - 36 + Math.sin(T * 11 + i) * 2, 1.0, i * 0.08);
  q.strokeStyle = 'rgba(190,230,250,0.9)'; q.lineWidth = 5; q.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const v = (T * 1.2 + i / 3) % 1; q.globalAlpha = 1 - v; q.beginPath(); q.moveTo(cx - 80 + i * 80, cy - 80 - v * 60); q.quadraticCurveTo(cx - 60 + i * 80, cy - 100 - v * 60, cx - 80 + i * 80, cy - 120 - v * 60); q.stroke(); } q.globalAlpha = 1;
}
const el_ = (x, y) => { sekil(el(x, y, 40, 40), KAR.KASIF.ten, 8); };
const sopa = () => { cizgi([0, 40, 14, -150], 12, CIZ); cizgi([0, 40, 14, -150], 7, '#8a5a32'); sekil(() => { q.moveTo(-34, -146); q.quadraticCurveTo(14, -196, 62, -146); q.lineTo(60, -130); q.quadraticCurveTo(14, -172, -30, -130); q.closePath(); }, '#aab4c0', 5); };
function kutupZemin(x, y, w, h) { const g = q.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#bfe4f4'); g.addColorStop(1, '#eaf6fc'); q.fillStyle = g; q.fillRect(x - w / 2 - 40, y - h / 2 - 40, w + 80, h + 80); q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(x, y + h * 0.34, w * 0.62, h * 0.22, 0, 0, TAU); q.fill(); }
function kup(x, y, s = 1, a = 0) { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); sekil(rr(-34, -34, 68, 68, 12), '#a8dcf2', 6); q.fillStyle = 'rgba(255,255,255,0.6)'; q.fillRect(-24, -24, 14, 38); q.restore(); }
function penguen(x, y, s = 1, o = {}) {
  q.save(); q.translate(x, y); q.scale(s, s); q.rotate(o.rot || 0);
  sekil(el(0, -60, 44, 62), '#2a2a34', 6); sekil(el(0, -48, 28, 44), '#f6f2ea', 4);
  sekil(el(0, -126, 32, 30), '#2a2a34', 6);
  for (const sx of [-1, 1]) { sekil(el(sx * 13, -130, 9, 10), '#fff', 3); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 13 + (o.bak || 0), -129, 4, 0, TAU); q.fill(); }
  sekil(() => { q.moveTo(-9, -116); q.lineTo(9, -116); q.lineTo(0, -102); q.closePath(); }, '#f0a030', 4);
  for (const sx of [-1, 1]) { sekil(el(sx * 52, -58, 12, 30, sx * -0.4), '#2a2a34', 4); sekil(el(sx * 16, 4, 18, 8), '#f0a030', 4); }
  q.restore();
}
function minikAdam(x, y, s = 1, o = {}) {   // balonun içindeki küçük anlatıcı
  q.save(); q.translate(x, y); q.scale(s, s);
  const yur = o.yur ? Math.sin(T * 8) * 12 : 0;
  cizgi([-14, -40, -14 + yur, 0], 16, '#33415c'); cizgi([14, -40, 14 - yur, 0], 16, '#33415c');
  sekil(rr(-34, -120, 68, 84, 16), '#2c2c34', 6);
  cizgi([-34, -108, -52, -70 + (o.kol || 0)], 14, '#e4ac86'); cizgi([34, -108, 52, -70 + (o.kol || 0)], 14, '#e4ac86');
  sekil(el(0, -154, 30, 32), '#e4ac86', 6); sekil(() => { q.moveTo(-30, -160); q.quadraticCurveTo(0, -204, 30, -160); q.lineTo(30, -172); q.quadraticCurveTo(0, -196, -30, -172); q.closePath(); }, '#1e1818', 4);
  q.restore();
}
function dunya(x, y, r, ts = 1) {
  sekil(el(x, y, r, r), '#4a8ad8', 8);
  q.save(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.clip(); q.fillStyle = '#6aa84f'; q.beginPath(); q.ellipse(x - r * 0.3, y - r * 0.2, r * 0.45, r * 0.35, 0.3, 0, TAU); q.ellipse(x + r * 0.35, y + r * 0.3, r * 0.3, r * 0.4, -0.2, 0, TAU); q.fill();
  q.fillStyle = `rgba(232,70,40,${(0.25 + 0.15 * Math.sin(T * 6)) * ts})`; q.fillRect(x - r, y - r, 2 * r, 2 * r); q.restore();
  q.beginPath(); q.arc(x, y, r, 0, TAU); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.5, v = (T * 1.5 + i * 0.3) % 1; q.fillStyle = '#f2893a'; q.beginPath(); q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); q.lineTo(x + Math.cos(a - 0.1) * (r + 30 + v * 20), y + Math.sin(a - 0.1) * (r + 30 + v * 20)); q.lineTo(x + Math.cos(a + 0.1) * (r + 30 + v * 20), y + Math.sin(a + 0.1) * (r + 30 + v * 20)); q.closePath(); q.fill(); }
}
function termometre(x, y, h, v) {
  sekil(rr(x - 18, y - h, 36, h, 18), '#fbf7ee', 7); sekil(el(x, y + 6, 32, 32), '#d8392e', 7);
  q.fillStyle = '#d8392e'; q.fillRect(x - 9, y - h * v, 18, h * v);
}
function gunes(x, y, r) { q.save(); q.translate(x, y); q.rotate(T * 0.6); for (let i = 0; i < 10; i++) { q.rotate(TAU / 10); sekil(() => { q.moveTo(-10, -r - 10); q.lineTo(10, -r - 10); q.lineTo(0, -r - 44); q.closePath(); }, '#f6c43a', 4); } sekil(el(0, 0, r, r), '#f6c43a', 7); q.restore(); }
function cami(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-110, -120, 220, 120, 6), '#f0e4cc', 7);
  sekil(() => { q.moveTo(-90, -120); q.bezierCurveTo(-90, -250, 90, -250, 90, -120); q.closePath(); }, '#7aa8b8', 7);
  cizgi([0, -218, 0, -270], 6); sekil(el(0, -276, 8, 8), '#e8c060', 3);
  for (const sx of [-1, 1]) { sekil(rr(sx * 140 - 18, -260, 36, 260, 6), '#f0e4cc', 6); sekil(() => { q.moveTo(sx * 140 - 24, -260); q.lineTo(sx * 140, -330); q.lineTo(sx * 140 + 24, -260); q.closePath(); }, '#7aa8b8', 6); }
  sekil(rr(-26, -70, 52, 70, 26), '#5a4a38', 5);
  q.restore();
}
function banknot(x, y, a = 0, s = 1) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s);
  sekil(rr(-70, -36, 140, 72, 8), '#9cc48a', 6); q.lineWidth = 4; q.strokeStyle = '#4a7a3a'; q.strokeRect(-56, -24, 112, 48);
  q.fillStyle = '#4a7a3a'; q.beginPath(); q.arc(0, 0, 15, 0, TAU); q.fill(); q.restore();
}

// ================= ÇEKİMLER =================
// 1 — "Bizim kriz bu."
CK.giris = (s) => {
  kam([540, 960, 1], [540, 930, 1.1], s.p);
  gok('#f6c682', '#fde8c6', 2300);
  q.fillStyle = 'rgba(255,240,170,0.45)'; q.beginPath(); q.arc(900, 250, 170 + Math.sin(T * 5) * 8, 0, TAU); q.fill(); gunes(900, 250, 96);
  q.strokeStyle = 'rgba(255,255,255,0.3)'; q.lineWidth = 7; q.lineCap = 'round';
  for (let k = 0; k < 5; k++) { q.beginPath(); for (let x = -100; x <= 1200; x += 40) q.lineTo(x, 1200 + k * 40 + Math.sin(x * 0.03 + T * 5 + k) * 8); q.stroke(); }
  const cx = 540, cy = 800, r = 280 + Math.sin(T * 9) * 5;
  dunya(cx, cy, r, 0.45);
  for (const sx of [-1, 1]) { sekil(el(cx + sx * 96, cy - 60, 42, 48), '#fff', 7); q.fillStyle = CIZ; q.beginPath(); q.arc(cx + sx * 96 + Math.sin(T * 4) * 6, cy - 54, 15, 0, TAU); q.fill(); cizgi([cx + sx * 150, cy - 140, cx + sx * 56, cy - 112], 10); }
  sekil(el(cx - 10, cy + 100, 62, 44 + Math.abs(Math.sin(T * 8)) * 10), '#6a1a24', 8);
  q.save(); q.translate(cx - 10, cy + 96); q.rotate(1.0); termometre(0, 0, 330, 0.25 + 0.7 * kis(s.p * 1.2)); q.restore();
  for (let i = 0; i < 5; i++) { const v = (T * 1.1 + i * 0.21) % 1; damla(cx + (i % 2 ? 1 : -1) * (r * 0.85) + (i - 2) * 6, cy - 140 + v * 280, 22); }
  const g = geri((T - 0.15) / 0.3); if (g > 0) { q.save(); q.translate(190, 400); q.scale(g, g); q.rotate(-0.1); sekil(rr(-20, -95, 40, 120, 18), '#e8282e', 8); sekil(el(0, 60, 22, 22), '#e8282e', 8); q.restore(); }
};
// 2 — "Diyorlar ki neymiş kardeşim?"
CK.diyorlar = (s) => {
  kam([540, 990, 1.0], [540, 970, 1.06], s.p);
  studyoArka();
  const tn = kz('neymiş');
  insan('UZMAN', { x: 300, ifade: 'normal', bak: [1, -0.3], kolL: uzan('UZMAN', 300, 640, 580), kolR: [0.12, 0.1], elL: () => { cizgi([0, 0, 120, -90], 12, CIZ); cizgi([0, 0, 120, -90], 7, '#c8a060'); }, basEgim: Math.sin(T * 2.2) * 0.04 });
  insan('HALK2', { x: 810, ifade: 'normal', bak: [-1, 0], kolR: { h: [-30, -560] }, kolL: [0.12, 0.1], elR: () => { sekil(rr(-12, -90, 24, 90, 10), '#2a2a32', 5); sekil(el(0, -104, 24, 24), '#6a6a74', 5); }, ikon: nz('HALK2', tn) });
};
// 3 — "Küresel ısınma var."
CK.kuresel = (s) => {
  kam([540, 900, 1.02], [540, 880, 1.14], s.p);
  studyoArka();
  insan('UZMAN', { x: 300, ifade: 'sasir', ter: 1, bak: [1, -0.4], kolL: uzan('UZMAN', 300, 650, 520 - Math.sin(T * 6) * 20), kolR: [0.12, 0.1], elL: () => { cizgi([0, 0, 120, -90], 12, CIZ); cizgi([0, 0, 120, -90], 7, '#c8a060'); } });
  insan('HALK2', { x: 810, ifade: 'korku', ter: 1, bak: [-1, -0.3], titre: 0.15, kolR: [0.5, 1.3], kolL: [0.5, 1.3] });
};
// 4 — "Kardeşim çıkacaksın kutuplara gideceksin."
CK.kutup = (s) => {
  const x0 = 60, x1 = 840, wx = lerp(x0, x1, s.p);
  kam([400, 960, 1], [680, 960, 1], s.p, dogrusal);
  kutupArka();
  q.fillStyle = 'rgba(120,160,190,0.5)'; for (let k = 1; k < 8; k++) { const fx = wx - 55 * k; if (fx < x0 - 40) break; q.beginPath(); q.ellipse(fx, GY + 16 + (k % 2) * 14, 18, 8, 0, 0, TAU); q.fill(); }
  yur('KASIF', x0, x1, s.p, { ifade: 'normal', bak: [1, 0], elL: sopa });
  ustte(() => kar());
};
// 5 — "Oradaki buz kalıplarını aldın geldin."
CK.buz = (s) => {
  const x0 = 840, x1 = 80, wx = lerp(x0, x1, s.p);
  kam([680, 960, 1], [400, 960, 1], s.p, dogrusal);
  kutupArka();
  const bob = Math.abs(Math.cos(T * 11)) * 8;
  yur('KASIF', x0, x1, s.p, { ifade: 'mutlu', bak: [-1, 0], kolR: uzan('KASIF', wx, wx - 118, GY - 380 - bob), kolL: uzan('KASIF', wx, wx + 118, GY - 380 - bob) });
  ustte(() => { buzSandik(wx, GY - 410 - bob); el_(wx - 130, GY - 340 - bob); el_(wx + 130, GY - 340 - bob); kar(); });
};
// 6 — "Doğru mu kardeşim?"
CK.dogru = (s) => {
  kam([540, 960, 1.28], [540, 950, 1.34], s.p);
  kutupArka();
  const tq = s.c.a + 0.2;
  insan('KASIF', { x: 540, ifade: 'gurur', bak: [0, 0], kolL: uzan('KASIF', 540, 540 + 180, GY - 700 + Math.sin(T * 7) * 12), kolR: [0.12, 0.1], elL: () => { kup(0, -52, 1.15, 0.2); }, ikon: nz('KASIF', tq), basEgim: Math.sin(T * 5) * 0.04 });
  parilti(740, 560, 30, s.c.a + 0.1);
};
// 7 — "Küresel ısınma olan yerlere bir yaydın."
CK.yayma = (s) => {
  const x0 = 100, x1 = 900;
  kam([380, 960, 1], [660, 960, 1], s.p, dogrusal);
  colArka();
  yur('KASIF', x0, x1, s.p, { ifade: 'duz', ter: 1, kolL: [1.25 + Math.sin(T * 7) * 0.7, 0.3], kolR: [0.5 - Math.sin(T * 11) * 0.2, 0.1] });
  ustte(() => {
    for (let i = 0; i < 10; i++) {
      const ti = s.c.a + 0.1 + i * 0.16, u = T - ti; if (u < 0) continue;
      const wa = lerp(x0, x1, kis((ti - s.c.a) / s.d)), sx = wa + 120, sy = GY - 560, ex = wa + 300 + (i % 3) * 40, ey = GY + (i % 3) * 18 - 4;
      const f = kis(u / 0.45), x = lerp(sx, ex, f), y = lerp(sy, ey, f) - Math.sin(f * PI) * 150;
      if (f < 1) kup(x, y, 0.6, u * 8);
      else {
        const m = kis((u - 0.45) / 0.9);
        q.fillStyle = 'rgba(140,205,240,0.8)'; q.beginPath(); q.ellipse(ex, ey + 6, 14 + 54 * m, 6 + 14 * m, 0, 0, TAU); q.fill();
        if (m < 1) { kup(ex, ey - 22 * (1 - m), 0.6 * (1 - m * 0.8), 0); q.strokeStyle = 'rgba(255,255,255,0.8)'; q.lineWidth = 5; q.lineCap = 'round'; for (let k = 0; k < 2; k++) { const v = (u * 1.4 + k * 0.5) % 1; q.globalAlpha = 1 - v; q.beginPath(); q.moveTo(ex - 10 + k * 20, ey - 40 - v * 70); q.quadraticCurveTo(ex - 22 + k * 20, ey - 60 - v * 70, ex - 10 + k * 20, ey - 80 - v * 70); q.stroke(); } q.globalAlpha = 1; }
      }
    }
  });
};
// 8 — "Oradaki buzlar zaten boş duruyor orada."
CK.bos = (s) => {
  kam([480, 960, 1], [620, 960, 1], s.p, dogrusal);
  kutupArka();
  for (const [x, y, a, k] of [[150, 1290, 0.2, 1.0], [330, 1400, -0.3, 1.2], [520, 1310, 0.1, 0.9], [760, 1420, 0.4, 1.1], [930, 1300, -0.2, 1.0], [1120, 1400, 0.3, 1.2], [40, 1450, 0.1, 0.9]]) kup(x, y, k, a);
  for (let i = 0; i < 3; i++) kup(560 + i * 70, 1262, 1.1, 0); kup(595, 1190, 1.1, 0.05);
  const sh = Math.sin(T * 4);
  penguen(380, 1290, 0.95, { bak: sh > 0 ? 3 : -3, rot: Math.sin(T * 2) * 0.04 });
  const tq = s.c.a + 0.3;
  if (T > tq) yazi('?', 470, 880 + Math.sin(T * 4) * 8, { px: 150, renk: '#ffd23a', cizgi: 14, rot: 0.1, s: geri((T - tq) / 0.3) });
  ustte(() => kar(26));
};
// 9 — "Ondan sonra ekosistemin a*ına koyuyorlar kanka."
CK.ekosistem = (s) => {
  kam([540, 960, 1], [540, 940, 1.06], s.p);
  bolge(-1200, 540, () => kutupArka());
  bolge(540, 2300, () => colArka());
  cizgi([540, -100, 520, 200, 560, 460, 520, 760, 560, 1050, 540, 1230], 14, '#2a1e18'); cizgi([540, -100, 520, 200, 560, 460, 520, 760, 560, 1050, 540, 1230], 5, '#ffe06a');
  const t = s.u;
  deve(290, 1300, 0.95, { titre: 1, atki: 1, cevir: 1 });
  kaktus(110, 1290, 0.6, true);
  const sx = 790, sy = 1300;
  penguen(sx, sy, 0.95, { bak: -2 });
  q.save(); q.translate(sx, sy); q.scale(0.95, 0.95); sekil(rr(-32, -142, 64, 18, 8), '#1a1a22', 4); cizgi([-32, -133, -50, -146], 5, '#1a1a22'); cizgi([32, -133, 50, -146], 5, '#1a1a22'); q.restore();
  q.save(); q.translate(sx + 82, sy - 150); q.rotate(Math.sin(T * 14) * 0.45); sekil(() => { q.moveTo(0, 0); q.arc(0, 0, 70, -2.1, -1.0); q.closePath(); }, '#e8c060', 5); cizgi([0, 0, 0, 40], 8, '#8a5a32'); q.restore();
  for (let i = 0; i < 3; i++) { const v = (T * 1.3 + i / 3) % 1; damla(sx - 50 + i * 40, sy - 200 + v * 90, 14); }
  kardanAdam(985, 1296, kis(s.u / s.d * 1.2));
  const g = geri((T - s.c.a - 0.2) / 0.3); if (g > 0) { for (const [x, y] of [[290, 640], [800, 760]]) { q.save(); q.translate(x, y); q.scale(g, g); q.rotate(0.12); sekil(rr(-20, -95, 40, 120, 18), '#e8282e', 8); sekil(el(0, 60, 22, 22), '#e8282e', 8); q.restore(); } }
};
// 10 — "Lan kardeşim Ekrem İmamoğlu'yla ne alakası var konunun ya?"
CK.alaka = (s) => {
  kam([540, 960, 1], [540, 950, 1.05], s.p);
  q.fillStyle = '#d2bc98'; q.fillRect(-1200, -800, 3480, 2100); q.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -1200; x < 2300; x += 160) q.fillRect(x, -800, 80, 2100);
  zeminSerit('#8e7058', 1240);
  sekil(rr(284, 330, 520, 640, 16), '#8a5a32', 10); q.fillStyle = '#c8985c'; q.fillRect(308, 354, 472, 592);
  q.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc(320 + (i * 97) % 450, 370 + (i * 53) % 560, 3, 0, TAU); q.fill(); }
  q.lineWidth = 6; q.strokeStyle = CIZ; q.strokeRect(308, 354, 472, 592);
  const k1 = geri((T - s.c.a - 0.2) / 0.35), k2 = geri((T - s.c.a - 0.5) / 0.35);
  if (k1 > 0) { q.save(); q.translate(410, 560); q.scale(k1, k1); q.rotate(-0.05); sekil(rr(-110, -130, 220, 260, 8), '#fbf7ee', 7); dunya(0, -10, 70); q.restore(); }
  if (k2 > 0) { q.save(); q.translate(680, 560); q.scale(k2, k2); q.rotate(0.04); sekil(rr(-120, -130, 240, 260, 8), '#fbf7ee', 7); bina(0, 70, 0.8); q.restore(); }
  const ip = kis((T - s.c.a - 0.9) / 1.0);
  if (ip > 0) { const pts = [[410, 450], [470, 700], [540, 520], [620, 760], [680, 450]]; q.beginPath(); q.moveTo(pts[0][0], pts[0][1]); const lim = ip * (pts.length - 1); for (let i = 1; i < pts.length; i++) { if (i <= lim) q.lineTo(pts[i][0], pts[i][1]); else { const f = lim - (i - 1); if (f > 0) q.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; } } q.lineWidth = 8; q.strokeStyle = '#d8392e'; q.lineJoin = 'round'; q.stroke(); for (const [x, y] of [pts[0], pts[4]]) sekil(el(x, y, 11, 11), '#d8392e', 4); }
  const qy = geri((T - s.c.a - 1.1) / 0.3); if (qy > 0) yazi('?', 548, 640 + Math.sin(T * 4) * 6, { px: 150, renk: '#ffd23a', cizgi: 14, rot: 0.12, s: qy });
  sekil(rr(330, 820, 120, 100, 4), '#ffe480', 6); yazi('?', 390, 872, { px: 70, renk: CIZ, cizgi: 0 });
  insan('HALK1', { x: 150, ifade: 'supheli', bak: [1, 0], kolR: [0.5, 1.4], kolL: uzan('HALK1', 150, 105, 530 + Math.sin(T * 8) * 14), ikon: nz('HALK1', s.c.a + 0.6), basEgim: 0.06 });
  insan('HALK2', { x: 930, ifade: 'sasir', bak: [-1, 0], kolR: [0.5, 1.4], kolL: [0.5, 1.4], ikon: nz('HALK2', s.c.a + 1.0), basEgim: -0.05 });
};
// 11 — "İmamların ne alakası var şimdi?"
CK.imam = (s) => {
  kam([540, 960, 1], [540, 950, 1.05], s.p);
  camiDisArka();
  const tq = s.c.a + 0.3;
  insan('IMAM', { x: 540, ifade: 'supheli', bak: [-0.6, -0.3], kolR: uzan('IMAM', 540, 440, 520 + Math.sin(T * 9) * 14), kolL: [0.12, 0.1], ikon: nz('IMAM', tq), basEgim: Math.sin(T * 3) * 0.04 });
  dusunce(215, 470, 400, 300, 430, 600, () => { q.fillStyle = '#f6c986'; q.fillRect(0, 0, 600, 800); dunya(215, 470, 90); termometre(330, 560, 160, 0.8); }, geri((T - s.c.a - 0.15) / 0.35));
};
// 12 — "Beş vakit namazını kıldırıyor adamlar. Maaşını da alıyor. Ondan dolayı değil mi?"
CK.namaz = (s) => {
  kam([540, 960, 1], [540, 950, 1.04], s.p);
  camiIcArka();
  const tb = kz('beş'), tm = kz('maaşını'), t0 = Math.sin(T * 1.8) * 0.05;
  for (const [x, ad] of [[240, 'CEM1'], [840, 'CEM2']]) insan(ad, { x, y: GY - 40, s: SB * 0.88, ifade: 'normal', kolR: KOL.dua[0], kolL: KOL.dua[1], basEgim: t0 * (x < 540 ? 1 : -1), zipla: Math.abs(Math.sin(T * 1.8)) * 6 });
  const al = T > tm;
  insan('IMAM', { x: 540, ifade: al ? 'mutlu' : 'keyif', kolR: al ? uzan('IMAM', 540, 360, 700) : KOL.dua[0], kolL: al ? uzan('IMAM', 540, 720, 700) : KOL.dua[1], basEgim: t0 });
  ustte(() => {
    for (let i = 0; i < 5; i++) vakit(i, 140 + i * 200, 360, geri((T - tb - 0.12 - i * 0.2) / 0.3));
    if (T > tm) for (let i = 0; i < 7; i++) { const u = T - tm - i * 0.14; if (u < 0) continue; const f = kis(u / 0.9); banknot(300 + i * 80 + Math.sin(u * 5 + i) * 30, lerp(120, 920, f), Math.sin(u * 4 + i) * 0.5, 0.7); }
  });
};
// 13 — "Lan kardeşim ben bu cehaletle savaşacağım. Ben gidiyorum."
CK.cehalet = (s) => {
  const tS = kz('savaşacağım'), tG = kz('gidiyorum');
  kam([540, 960, 1], [540, 960, 1.06], s.p);
  gok('#6a7288', '#b8b4b0', 1180); zeminSerit('#a8a090', 1180);
  q.strokeStyle = 'rgba(80,70,60,0.25)'; q.lineWidth = 4; for (let y = 1260; y < 1920; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  const eri = yum((T - tS - 0.3) / 0.9), kb = lerp(3.4, 1.3, eri);
  q.save(); q.fillStyle = `rgba(30,30,50,${0.28 * (1 - eri)})`; q.fillRect(-1200, -800, 3480, 2100); q.restore();
  firtina(540, lerp(330, 220, eri), kb, 1 - eri * 0.4);
  if (eri < 0.8) yazi('CEHALET', 540, lerp(350, 250, eri), { px: lerp(92, 40, eri), renk: '#fff', cizgi: 12 });
  const sev = eri > 0.4;
  const adlar = [['HALK1', 130], ['HALK2', 390], ['CEM2', 670], ['UZMAN', 930]];
  adlar.forEach(([ad, x], i) => insan(ad, { x, s: SB * 0.74, ifade: sev ? 'mutlu' : 'korku', bak: [0, sev ? 0 : -1], titre: sev ? 0 : 0.2, kolR: [0.5, 1.3], kolL: [0.5, 1.3], ikon: sev ? null : nz(ad, s.c.a + 0.2 + i * 0.25) }));
  const ap = yum((T - (tS - 0.5)) / 0.9), ag2 = yum((T - tG) / 0.7);
  ustte(() => { if (T > tS - 0.5) ampul(lerp(-120, 540, ap) + ag2 * 900, lerp(1000, 520, ap) - ag2 * 200 + Math.sin(T * 6) * 8, 1.0, 1); });
};
// 14 — "Net çığlıkçı Rafet Bazıviz'i izleyeceğim."
CK.izle = (s) => {
  kam([540, 960, 1], [540, 940, 1.08], s.p);
  salonArka();
  for (let i = 0; i < 3; i++) { const r = 280 + i * 40 + ((T * 70) % 40); q.globalAlpha = Math.max(0, 1 - (r - 280) / 130) * 0.5; q.strokeStyle = '#fff'; q.lineWidth = 8; q.beginPath(); q.arc(540, 720, r, 0, TAU); q.stroke(); } q.globalAlpha = 1;
  tv(540, 720, 1.0, tvEkran);
  kedi(300, 1250, 0.9, { renk: 'turuncu' });
  popcorn(830, 1230);
  sekil(rr(610, 1220, 90, 36, 10), '#2a2a32', 6); sekil(el(630, 1238, 8, 8), '#d8392e', 3);
  POST.tvIsik = 1;
};
// 15 — "Çıkarın bunu."
CK.cikar = (s) => {
  const f = yum(s.u / (s.d * 0.9)), tx = lerp(540, 1300, f);
  kam([540, 960, 1], [760, 960, 1], s.p);
  salonArka();
  kedi(300, 1250, 0.9, { renk: 'turuncu' });
  popcorn(830, 1230);
  tv(tx, 720 - Math.sin(f * PI) * 40, 1.0, tvEkran);
  const ph = T * 14;
  insan('HALK1', { x: tx - 330, ifade: 'kizgin', yuru: ph, kolR: uzan('HALK1', tx - 330, tx - 260, 800), kolL: uzan('HALK1', tx - 330, tx - 240, 740), ikon: [['sinir', s.c.a + 0.05]] });
  insan('CEM2', { x: tx + 330, ifade: 'kizgin', yuru: ph, kolR: uzan('CEM2', tx + 330, tx + 240, 740), kolL: uzan('CEM2', tx + 330, tx + 260, 800) });
  POST.tvIsik = 1;
};
// ---------- son işlem ----------
let DOKU = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.55 ? 20 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = 'saturation'; q.fillStyle = 'rgba(128,128,128,0.3)'; q.fillRect(0, 0, W, H);
  if (POST.sepya) { q.globalCompositeOperation = 'color'; q.fillStyle = 'rgba(150,110,60,0.78)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'screen'; q.fillStyle = 'rgba(70,50,30,0.25)'; q.fillRect(0, 0, W, H); }
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,196,130,0.24)'; q.fillRect(0, 0, W, H);
  if (POST.nur) { q.globalCompositeOperation = 'screen'; const gn = q.createLinearGradient(0, 0, 0, 1300); gn.addColorStop(0, `rgba(255,236,190,${0.42 * POST.nur})`); gn.addColorStop(1, 'rgba(255,236,190,0)'); q.fillStyle = gn; q.beginPath(); q.moveTo(380, -10); q.lineTo(700, -10); q.lineTo(900, 1300); q.lineTo(180, 1300); q.closePath(); q.fill(); }
  if (POST.tvIsik) { q.globalCompositeOperation = 'screen'; const g2 = q.createLinearGradient(W, 0, W * 0.3, 0); g2.addColorStop(0, `rgba(120,160,230,${0.16 + Math.sin(T * 17) * 0.03 + Math.sin(T * 7.3) * 0.03})`); g2.addColorStop(1, 'rgba(120,160,230,0)'); q.fillStyle = g2; q.fillRect(0, 0, W, H); }
  q.globalCompositeOperation = 'source-over';
  const g = q.createLinearGradient(1080, 0, 300, 1400); g.addColorStop(0, 'rgba(255,246,220,0.16)'); g.addColorStop(1, 'rgba(255,246,220,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(620, -20); q.lineTo(1100, -20); q.lineTo(1100, 260); q.lineTo(420, 1700); q.lineTo(60, 1700); q.closePath(); q.fill();
  const vg = q.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(40,22,8,0)'); vg.addColorStop(1, 'rgba(40,22,8,0.36)'); q.fillStyle = vg; q.fillRect(0, 0, W, H);
  q.globalAlpha = 0.7; q.drawImage(DOKU, (T * 977 % 7) * 6 - 20, (T * 613 % 5) * 6 - 14, W + 40, H + 30); q.globalAlpha = 1;
}
function satirla(m) {
  if (m.length <= 15) return [m];
  const w = m.split(' '); if (w.length === 1) return [m];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best), w.slice(best)].map((x) => x.join(' '));
}
function altyazi(t) {
  const g = ZAMAN.grup.find((x) => t >= x.a - 0.03 && t < x.son); if (!g) return;
  const kelimeler = g.m.map((k, i) => ({ k, s: g.sari[i] }));
  const sl = satirla(g.m.join(' ')); let i0 = 0;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1420);
  q.font = '900 64px Nunito'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  const lh = 76, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, li) => {
    const ks = kelimeler.slice(i0, i0 + sat.split(' ').length); i0 += ks.length;
    const bosluk = q.measureText(' ').width, gen = ks.reduce((a, k) => a + q.measureText(k.k).width, 0) + bosluk * (ks.length - 1);
    let x = -gen / 2; const y = y0 + li * lh;
    for (const k of ks) { q.textAlign = 'left'; q.lineWidth = 13; q.strokeStyle = '#24160e'; q.strokeText(k.k, x, y); q.fillStyle = k.s ? '#f2c641' : '#fbf7ee'; q.fillText(k.k, x, y); x += q.measureText(k.k).width + bosluk; }
  });
  q.restore();
}
function ciz(t) {
  if (!DOKU) dokuKur();
  T = t; POST = {}; KISILER.length = 0;
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  S = { t, u: t - c.a, d: c.b - c.a, c }; S.p = kis(S.u / S.d);
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const asil = CK[c.ad];
  KAM = [540, 960, 1];
  kamOnce(asil, S);
  kamUygula();
  asil(S);
  kamUygula(); kisileriCiz();
  for (const f of UST) { kamUygula(); q.save(); f(); q.restore(); } UST.length = 0;
  if (POST.ekran) { q.setTransform(1, 0, 0, 1, 0, 0); POST.ekran(); }
  sonIslem();
  altyazi(t);
  return cv.toDataURL('image/jpeg', 0.92);
}
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;
