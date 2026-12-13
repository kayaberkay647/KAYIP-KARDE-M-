// TELEVİZYON — çekimler, son işlem, altyazı, kare çizimi (cizgi.js'ten sonra yüklenir)
// Referans üslup: soluk sıcak renkler, sabit kamera, her cümlede bir kesme, çok az ikon; başlık/logo/abone yok.
/* global ZAMAN */
const CK = {};
const SB = 0.95;
const sk = (ad) => SB * KAR[ad].boy;
const baba = (o = {}) => kisi('BABA', { s: SB, agiz: ag('BABA'), ...o });
const ben = (o = {}) => kisi('BEN', { s: SB, agiz: ag('BEN'), ...o });
const koylu = (o = {}) => kisi('KOYLU', { s: SB, agiz: 0, ...o });
const koylu2 = (o = {}) => kisi('KOYLU2', { s: SB, agiz: 0, ...o });
const hedef = (px, py, s, wx, wy, otur = 0) => ({ h: [(wx - px) / s, (wy - py) / s - otur * 140] });
const anlat = (k = 1) => [0.62 + Math.sin(T * 4.1) * 0.14 * k, 1.35 + Math.sin(T * 2.7) * 0.14 * k];
const KOL = { yan: [0.12, 0.08], kucak: [0.35, 0.9], gogus: [{ h: [-60, -520] }, { h: [60, -520] }], bel: [{ h: [-205, -410] }, { h: [205, -410] }], acik: [0.85, -0.5] };
const BX = 190, AX = 560;   // kanepede BEN ve BABA'nın yeri
const TVX = 950;            // televizyonun ortası

function anahtar(dizi, t) {   // [[t, v], ...] arasında yumuşak geçiş
  if (t <= dizi[0][0]) return dizi[0][1];
  for (let i = 1; i < dizi.length; i++) if (t < dizi[i][0]) { const [a, va] = dizi[i - 1], [b, vb] = dizi[i]; return lerp(va, vb, yum((t - a) / (b - a))); }
  return dizi[dizi.length - 1][1];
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

// ---------- eşyalar ----------
const kumanda = (yon = 0) => () => { q.save(); q.translate(0, -6); q.rotate(yon); sekil(rr(-15, -58, 30, 104, 12), '#2f2e34', 6); q.fillStyle = '#d8473a'; q.beginPath(); q.arc(0, -40, 6, 0, TAU); q.fill(); q.fillStyle = '#8a8a92'; for (let i = 0; i < 3; i++) q.fillRect(-8, -24 + i * 14, 16, 6); q.restore(); };
const odun = () => { q.save(); q.translate(62, 10); for (let i = 0; i < 4; i++) { const y = -46 + i * 26; sekil(rr(-120, y, 240, 30, 14), ['#8a6240', '#7a5434', '#94704c', '#83603e'][i], 5); sekil(el(118, y + 15, 12, 14), '#c8a070', 4); } q.restore(); };
const capa = (ac) => () => { q.save(); q.rotate(ac); cizgi([0, -40, 0, 300], 26); cizgi([0, -40, 0, 300], 14, '#9a7048'); sekil(() => { q.moveTo(-14, 262); q.lineTo(-30, 268); q.lineTo(-150, 330); q.lineTo(-130, 352); q.lineTo(-24, 318); q.lineTo(14, 318); q.lineTo(14, 262); q.closePath(); }, '#6f747a', 7); q.restore(); };

// ---------- televizyon içeriği ----------
function kanal(t) {
  if (t < 3.85) return 'haber';
  if (t < 3.97) return 'parazit';
  if (t < 8.6) return 'yemek';
  if (t < 8.72) return 'parazit';
  if (t < 21.96) return 'belgesel';
  return 'kapali';
}
function tvIcerik(x, y, w, h) {
  const k = kanal(T);
  q.save(); q.beginPath(); q.rect(x, y, w, h); q.clip();
  if (k === 'haber') {
    q.fillStyle = '#41607e'; q.fillRect(x, y, w, h);
    sekil(rr(x + w * 0.36, y + h * 0.42, w * 0.28, h * 0.5, 20), '#2e3440', 4); sekil(el(x + w / 2, y + h * 0.34, w * 0.09, w * 0.1), '#e2b08a', 4);
    q.fillStyle = '#cfc6b2'; q.fillRect(x, y + h * 0.7, w, h * 0.3); q.fillStyle = '#b8433a'; q.fillRect(x, y + h * 0.82, w, h * 0.12); q.fillStyle = 'rgba(255,255,255,0.8)'; q.fillRect(x + 10, y + h * 0.86, w * 0.6, 6);
  } else if (k === 'yemek') {
    q.fillStyle = '#e4c7a0'; q.fillRect(x, y, w, h); q.fillStyle = '#c99a62'; q.fillRect(x, y + h * 0.66, w, h * 0.34);
    sekil(rr(x + w * 0.3, y + h * 0.42, w * 0.4, h * 0.28, 10), '#b8433a', 4);
    for (let i = 0; i < 3; i++) { const v = (T * 0.8 + i / 3) % 1; q.globalAlpha = 1 - v; sekil(el(x + w * (0.4 + i * 0.1), y + h * (0.36 - v * 0.25), 10 + v * 8, 10 + v * 8), '#ffffff', 0); } q.globalAlpha = 1;
  } else if (k === 'belgesel') {
    q.fillStyle = '#a9b8bf'; q.fillRect(x, y, w, h); q.fillStyle = '#eef2f2'; q.fillRect(x, y + h * 0.62, w, h * 0.38);
    for (const [dx, s2] of [[0.15, 1], [0.32, 0.8], [0.85, 0.9]]) { q.fillStyle = '#4a6458'; q.beginPath(); q.moveTo(x + w * dx, y + h * (0.62 - 0.38 * s2)); q.lineTo(x + w * dx + 22 * s2, y + h * 0.64); q.lineTo(x + w * dx - 22 * s2, y + h * 0.64); q.fill(); }
    q.fillStyle = '#7a5a40'; q.fillRect(x + w * 0.5, y + h * 0.46, w * 0.22, h * 0.18); q.fillStyle = '#f4f6f6'; q.beginPath(); q.moveTo(x + w * 0.47, y + h * 0.47); q.lineTo(x + w * 0.61, y + h * 0.33); q.lineTo(x + w * 0.75, y + h * 0.47); q.fill(); q.fillStyle = '#e6c27a'; q.fillRect(x + w * 0.56, y + h * 0.52, w * 0.06, h * 0.06);
    q.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { q.beginPath(); q.arc(x + ((i * 53 + T * 20) % w), y + ((i * 37 + T * 40) % h), 2.5, 0, TAU); q.fill(); }
  } else if (k === 'parazit') {
    for (let i = 0; i < 30; i++) { const v = (Math.sin(i * 12.9898 + Math.floor(T * 30) * 78.233) * 43758.5453) % 1; q.fillStyle = `rgba(${200 * Math.abs(v)},${200 * Math.abs(v)},${210 * Math.abs(v)},1)`; q.fillRect(x, y + i * h / 30, w, h / 30 + 1); }
  } else {
    q.fillStyle = '#1e1d22'; q.fillRect(x, y, w, h);
    const u = T - 21.96;
    if (u < 0.3) { const k2 = 1 - u / 0.3; q.fillStyle = '#f4f2ea'; const bh = Math.max(3, h * 0.5 * Math.pow(k2, 3)), bw = w * Math.min(1, k2 * 1.6); q.fillRect(x + (w - bw) / 2, y + h / 2 - bh / 2, bw, bh); }
  }
  q.fillStyle = 'rgba(255,255,255,0.1)'; q.beginPath(); q.moveTo(x + w * 0.55, y); q.lineTo(x + w * 0.8, y); q.lineTo(x + w * 0.45, y + h); q.lineTo(x + w * 0.2, y + h); q.fill();
  q.restore();
}

// ---------- salon ----------
function aileFoto(x, y, w, h, tip) {
  sekil(rr(x - w / 2 - 16, y - h / 2 - 16, w + 32, h + 32, 6), '#7a5232');
  q.fillStyle = '#e6d6b8'; q.fillRect(x - w / 2, y - h / 2, w, h);
  q.save(); q.beginPath(); q.rect(x - w / 2, y - h / 2, w, h); q.clip();
  if (tip === 1) { for (const [dx, r, c] of [[-28, 30, '#5f7f56'], [30, 26, '#6b4f96']]) { sekil(rr(x + dx - r * 1.3, y + 10, r * 2.6, 80, 20), c, 4); sekil(el(x + dx, y - 14, r * 0.8, r * 0.9), '#e2b08a', 4); } }
  else { sekil(rr(x - 40, y + 14, 80, 80, 20), '#34343a', 4); sekil(el(x, y - 12, 30, 34), '#e9b48e', 4); q.fillStyle = 'rgba(40,26,18,0.4)'; q.beginPath(); q.ellipse(x, y + 4, 26, 16, 0, 0, TAU); q.fill(); }
  q.restore(); q.lineWidth = 5; q.strokeStyle = CIZ; q.strokeRect(x - w / 2, y - h / 2, w, h);
}
function salon(o = {}) {
  q.fillStyle = '#d2b48a'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(150,110,60,0.22)';
  for (let y = -760; y < 1500; y += 120) for (let x = -1200 + ((y + 760) / 120 % 2) * 60; x < 2300; x += 120) { q.beginPath(); q.moveTo(x, y - 34); q.lineTo(x + 22, y); q.lineTo(x, y + 34); q.lineTo(x - 22, y); q.closePath(); q.fill(); }
  // parke + süpürgelik
  q.fillStyle = '#b98a58'; q.fillRect(-1200, 1500, 3480, 1300);
  q.strokeStyle = 'rgba(90,55,25,0.3)'; q.lineWidth = 4; for (let y = 1580; y < 2800; y += 80) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); for (let x = -1200 + ((y / 80) % 3) * 90; x < 2300; x += 270) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 80); q.stroke(); } }
  sekil(rr(-1220, 1470, 3520, 40, 0), '#8a5e36', 7);
  // pencere (solda)
  const wx = -430, ww = 340, wy = 420, wh = 470;
  sekil(rr(wx - 24, wy - 24, ww + 48, wh + 48, 8), '#efe6d4');
  const g = q.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#a9c3c8'); g.addColorStop(1, '#d9dcc8'); q.fillStyle = g; q.fillRect(wx, wy, ww, wh);
  q.fillStyle = 'rgba(255,255,255,0.22)'; q.beginPath(); q.moveTo(wx + 40, wy); q.lineTo(wx + 120, wy); q.lineTo(wx + 10, wy + wh); q.lineTo(wx - 70 > wx ? wx - 70 : wx, wy + wh); q.fill();
  cizgi([wx + ww / 2, wy, wx + ww / 2, wy + wh], 12, '#efe6d4'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(wx, wy, ww, wh);
  sekil(rr(wx - 110, wy - 90, ww + 220, 24, 10), '#8a5e36', 6);
  for (const px of [wx - 100, wx + ww + 10]) { sekil(rr(px, wy - 66, 90, wh + 210, 14), '#a95a4c'); for (let k = 1; k < 3; k++) cizgi([px + k * 30, wy - 60, px + k * 30, wy + wh + 136], 4, 'rgba(0,0,0,0.15)'); }
  // aile fotoğrafları
  aileFoto(250, 650, 150, 120, 1); aileFoto(500, 620, 110, 130, 2);
  // halı
  sekil(el(420, 1730, 560, 92), '#a35a4a', 6); sekil(el(420, 1730, 470, 70), '#b86e5a', 0); q.strokeStyle = 'rgba(255,240,220,0.35)'; q.lineWidth = 5; q.beginPath(); q.ellipse(420, 1730, 520, 80, 0, 0, TAU); q.stroke();
  // uzun kanepe
  const kx = 380;
  sekil(rr(kx - 390, 1140, 780, 340, 50), '#7c8a68');
  for (const dx of [-190, 0, 190]) sekil(rr(kx + dx - 92, 1180, 184, 240, 34), '#8a9876', 6);
  for (const dx of [-360, 360]) sekil(rr(kx + dx - 6, 1600, 16, 40, 4), '#5a3a20', 5);
  ustte(() => { sekil(rr(kx - 380, 1450, 760, 150, 30), '#728060', 7); for (const sx of [-1, 1]) sekil(rr(kx + sx * 390 - 50, 1320, 100, 290, 40), '#6e7c5c', 7); });
  // televizyon ünitesi
  sekil(rr(TVX - 150, 1330, 300, 250, 10), '#9e6a36'); cizgi([TVX - 150, 1455, TVX + 150, 1455], 6); for (const sy of [1392, 1517]) sekil(rr(TVX - 30, sy - 8, 60, 16, 8), '#6a4220', 4);
  for (const dx of [-130, 120]) sekil(rr(TVX + dx, 1580, 16, 60, 4), '#6a4220', 5);
  sekil(rr(TVX - 50, 1280, 100, 54, 8), '#2b2a2e', 6); sekil(rr(TVX - 16, 1250, 32, 40, 6), '#2b2a2e', 5);
  sekil(rr(TVX - 150, 1020, 300, 250, 14), '#2b2a2e');
  tvIcerik(TVX - 132, 1038, 264, 214);
  q.lineWidth = 6; q.strokeStyle = CIZ; q.strokeRect(TVX - 132, 1038, 264, 214);
  q.fillStyle = '#d85a4a'; q.beginPath(); q.arc(TVX + 130, 1260, 4, 0, TAU); q.fill();
  // köşede saksı
  const sx = TVX + 260; sekil(() => { q.moveTo(sx - 60, 1640); q.lineTo(sx + 60, 1640); q.lineTo(sx + 76, 1500); q.lineTo(sx - 76, 1500); q.closePath(); }, '#b8644a', 7); for (const a of [-0.55, -0.2, 0.15, 0.5]) { q.save(); q.translate(sx, 1500); q.rotate(a); sekil(el(0, -110, 30, 110), '#6f8a5a', 5); q.restore(); }
}
// kanepedekiler
const benOtur = (o = {}) => ben({ x: BX, otur: 1, kolR: KOL.kucak, kolL: KOL.kucak, bak: [1, 0], ...o });
const babaOtur = (o = {}) => baba({ x: AX, otur: 1, kolR: KOL.kucak, kolL: KOL.kucak, elL: kumanda(0.2), bak: [1, 0], ...o });
const kumandaUzat = (k) => [lerp(0.35, 1.45, k), lerp(0.9, 0.25, k)];
const GENIS = (p) => kam([530, 1240, 0.88], [530, 1236, 0.9], p);
const BABA_TV = (p) => kam([800, 1175, 1.15], [800, 1170, 1.18], p);
const YAKIN = (x, p) => kam([x, 1185, 1.74], [x, 1180, 1.78], p);

// ---------- Sibirya belgeseli ----------
function cam(x, y, s = 1, ton = '#4a6458') {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-16, -80, 32, 84, 6), '#5a4232', 6);
  for (let i = 0; i < 3; i++) { const yy = -60 - i * 120, gw = 150 - i * 34; sekil(() => { q.moveTo(-gw, yy); q.lineTo(0, yy - 190); q.lineTo(gw, yy); q.closePath(); }, ton, 6); q.fillStyle = '#f4f6f6'; q.beginPath(); q.moveTo(-gw * 0.55, yy - 70); q.lineTo(0, yy - 186); q.lineTo(gw * 0.55, yy - 70); q.quadraticCurveTo(0, yy - 100, -gw * 0.55, yy - 70); q.fill(); }
  q.restore();
}
function kutukEv(x, y, s = 1, o = {}) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(140, -560, 56, 150, 4), '#6a6460', 6); sekil(rr(132, -580, 72, 26, 10), '#f4f6f6', 5);
  sekil(rr(-260, -360, 520, 360, 4), '#7a5a40');
  q.strokeStyle = 'rgba(40,24,12,0.45)'; q.lineWidth = 5; for (let yy = -320; yy < 0; yy += 40) { q.beginPath(); q.moveTo(-260, yy); q.lineTo(260, yy); q.stroke(); }
  for (const sx of [-1, 1]) for (let yy = -340; yy < 0; yy += 40) sekil(el(sx * 262, yy + 20, 14, 18), '#c8a070', 4);
  sekil(rr(-90, -270, 150, 124, 6), '#e6c27a'); cizgi([-15, -270, -15, -146], 8, '#5a3e2a'); cizgi([-90, -208, 60, -208], 8, '#5a3e2a'); sekil(rr(-104, -150, 178, 22, 8), '#f4f6f6', 5);
  sekil(rr(120, -240, 96, 240, 6), '#5a3e2a');
  sekil(() => { q.moveTo(-330, -340); q.lineTo(0, -600); q.lineTo(330, -340); q.closePath(); }, '#5a4a42');
  sekil(() => { q.moveTo(-346, -336); q.lineTo(0, -616); q.lineTo(346, -336); q.lineTo(300, -320); q.lineTo(0, -560); q.lineTo(-300, -320); q.closePath(); }, '#f4f6f6', 6);
  q.fillStyle = '#e4eef4'; for (let i = 0; i < 14; i++) { const ix = -300 + i * 46; q.beginPath(); q.moveTo(ix, -324); q.lineTo(ix + 14, -324); q.lineTo(ix + 7, -324 + 22 + (i % 3) * 12); q.fill(); }
  if (o.duman !== 0) for (let i = 0; i < 4; i++) { const v = (T * 0.35 + i / 4) % 1; q.fillStyle = `rgba(200,204,208,${(1 - v) * 0.6})`; q.beginPath(); q.arc(168 + v * 70 + Math.sin(v * 6 + i) * 14, -600 - v * 280, 24 + v * 44, 0, TAU); q.fill(); }
  q.restore();
}
function sibirya(o = {}) {
  const g = q.createLinearGradient(0, -800, 0, 1400); g.addColorStop(0, '#97a9b2'); g.addColorStop(1, '#dbe2e2'); q.fillStyle = g; q.fillRect(-1200, -800, 3480, 2300);
  q.fillStyle = '#cdd6d8'; q.beginPath(); q.moveTo(-1200, 1060); q.quadraticCurveTo(-300, 820, 400, 1020); q.quadraticCurveTo(1000, 860, 1600, 1040); q.quadraticCurveTo(2000, 900, 2300, 1040); q.lineTo(2300, 1500); q.lineTo(-1200, 1500); q.fill();
  for (let i = 0; i < 22; i++) cam(-700 + i * 130 + (i % 3) * 30, 1180 + (i % 2) * 20, 0.38, '#7d9188');
  q.fillStyle = '#e3e9ea'; q.beginPath(); q.moveTo(-1200, 1220); q.quadraticCurveTo(200, 1120, 1000, 1220); q.quadraticCurveTo(1700, 1300, 2300, 1200); q.lineTo(2300, 1500); q.lineTo(-1200, 1500); q.fill();
  for (const [x, y, s] of (o.evler || [])) kutukEv(x, y, s);
  for (const [x, y, s] of (o.camlar || [])) cam(x, y, s);
  q.fillStyle = '#eef2f2'; q.fillRect(-1200, 1400, 3480, 1500);
  q.fillStyle = 'rgba(140,165,185,0.22)'; for (let i = 0; i < 10; i++) { q.beginPath(); q.ellipse(-600 + i * 330, 1470 + (i % 3) * 120, 220, 26, 0, 0, TAU); q.fill(); }
}
function kutukDuvar() {   // yakın plan kütük duvar (termometre için)
  q.fillStyle = '#7a5a40'; q.fillRect(-1200, -800, 3480, 2300);
  q.strokeStyle = 'rgba(40,24,12,0.45)'; q.lineWidth = 6; for (let y = 300; y < 1460; y += 64) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); q.fillStyle = 'rgba(255,230,200,0.06)'; q.fillRect(-1200, y + 6, 3480, 18); }
  q.fillStyle = '#5a4a42'; q.fillRect(-1200, -800, 3480, 1040); sekil(rr(-1220, 200, 3520, 70, 0), '#f4f6f6', 7);
  q.fillStyle = '#e4eef4'; q.strokeStyle = CIZ; q.lineWidth = 4; for (let i = 0; i < 40; i++) { const ix = -400 + i * 52, L = 30 + ((i * 37) % 4) * 22; q.beginPath(); q.moveTo(ix, 268); q.lineTo(ix + 18, 268); q.lineTo(ix + 9, 268 + L); q.closePath(); q.fill(); q.stroke(); }
  sekil(rr(560, 470, 300, 280, 8), '#cfdde4'); cizgi([710, 470, 710, 750], 10, '#5a3e2a'); cizgi([560, 610, 860, 610], 10, '#5a3e2a'); q.fillStyle = 'rgba(255,255,255,0.55)'; for (const [fx, fy] of [[600, 520], [800, 700], [640, 720], [820, 500]]) { q.beginPath(); q.arc(fx, fy, 34, 0, TAU); q.fill(); }
  sekil(rr(540, 744, 340, 26, 8), '#f4f6f6', 5);
  q.fillStyle = '#eef2f2'; q.fillRect(-1200, 1440, 3480, 1500); cizgi([-1200, 1440, 2300, 1440], 7, 'rgba(40,24,12,0.4)');
}
function termometre(x, y, deger) {
  q.save(); q.translate(x, y);
  sekil(rr(-80, -660, 160, 760, 30), '#e9e4d8');
  for (let d = 40; d >= -80; d -= 10) { const yy = -560 + (40 - d) * 4.2; cizgi([-46, yy, d % 20 === 0 ? -14 : -26, yy], 4); if (d % 20 === 0) yazi(String(d), 40, yy, { px: 26, renk: CIZ, cizgi: 0 }); }
  sekil(rr(-14, -600, 28, 640, 14), '#ffffff', 5);
  const sv = -560 + (40 - deger) * 4.2;
  q.fillStyle = '#c8392f'; q.fillRect(-8, sv, 16, 40 - sv);
  sekil(el(0, 46, 34, 34), '#c8392f', 6);
  q.restore();
}
function araba(x, y, s = 1, o = {}) {
  q.save(); q.translate(x + (o.titre ? Math.sin(T * 70) * 4 : 0), y + (o.titre ? Math.abs(Math.sin(T * 55)) * -3 : 0)); q.scale(s, s);
  sekil(() => { q.moveTo(-170, -200); q.lineTo(-110, -320); q.lineTo(120, -320); q.lineTo(180, -200); q.closePath(); }, '#7f8f8c');
  sekil(() => { q.moveTo(-140, -206); q.lineTo(-98, -296); q.lineTo(-10, -296); q.lineTo(-10, -206); q.closePath(); }, '#c9d6da', 5);
  sekil(() => { q.moveTo(10, -206); q.lineTo(10, -296); q.lineTo(108, -296); q.lineTo(150, -206); q.closePath(); }, '#c9d6da', 5);
  sekil(rr(-290, -210, 580, 150, 30), '#7f8f8c');
  cizgi([-6, -200, -6, -70], 5, 'rgba(0,0,0,0.3)'); sekil(rr(-60, -170, 40, 12, 6), '#4a4e50', 3); sekil(rr(50, -170, 40, 12, 6), '#4a4e50', 3);
  sekil(rr(270, -190, 26, 40, 8), '#efe6c8', 5); sekil(rr(-300, -186, 22, 34, 8), '#b8433a', 5);
  for (const dx of [-170, 170]) { sekil(el(dx, -60, 60, 60), '#2a2a2e'); sekil(el(dx, -60, 26, 26), '#a8acb0', 5); }
  q.fillStyle = '#f4f6f6'; q.strokeStyle = CIZ; q.lineWidth = 6;
  q.beginPath(); q.moveTo(-120, -318); q.quadraticCurveTo(0, -380, 128, -318); q.closePath(); q.fill(); q.stroke();
  q.beginPath(); q.moveTo(180, -206); q.quadraticCurveTo(240, -240, 292, -206); q.closePath(); q.fill(); q.stroke();
  q.beginPath(); q.moveTo(-292, -206); q.quadraticCurveTo(-240, -236, -172, -206); q.closePath(); q.fill(); q.stroke();
  q.restore();
  ustte(() => { q.fillStyle = '#eef2f2'; q.strokeStyle = 'rgba(140,165,185,0.6)'; q.lineWidth = 5; q.beginPath(); q.ellipse(x, y + 4, 330 * s, 46 * s, 0, PI, TAU); q.fill(); q.stroke(); });
  if (o.duman) for (let i = 0; i < 3; i++) { const v = ((T - o.duman) * 0.9 + i / 3) % 1; if (T < o.duman) break; q.fillStyle = `rgba(120,120,126,${(1 - v) * 0.55})`; q.beginPath(); q.arc(x - 320 * s - v * 160, y - 90 * s - v * 70, (18 + v * 40) * s, 0, TAU); q.fill(); }
}
function mikrofon(mx, my) {   // muhabirin kadraj dışından uzanan kolu
  ustte(() => {
    cizgi([1400, my + 260, mx + 110, my + 120], 96); cizgi([1400, my + 260, mx + 110, my + 120], 80, '#2f3a4e');
    q.save(); q.translate(mx, my); q.rotate(-0.55);
    sekil(rr(-12, 20, 24, 130, 8), '#2a2a2e', 5); sekil(rr(-20, 70, 40, 46, 6), '#b8433a', 4); sekil(el(0, 0, 36, 40), '#5a5d64');
    q.strokeStyle = 'rgba(0,0,0,0.25)'; q.lineWidth = 3; for (let i = -2; i <= 2; i++) { q.beginPath(); q.moveTo(i * 12, -36); q.lineTo(i * 12, 36); q.stroke(); }
    q.restore();
    sekil(el(mx + 96, my + 122, 40, 40), '#e2b08a', 7);
  });
}
// ekran-uzayı kar
function karYag(n = 70, ruzgar = 0) {
  q.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const hiz = 70 + (i % 5) * 30, r = 4 + (i % 4) * 2.4;
    const x = (((i * 173.3 - T * hiz * ruzgar * 4) % 1300) + 1300) % 1300 - 110, y = ((i * 291.7 + T * hiz * (1.6 + ruzgar)) % 2100) - 90;
    if (ruzgar > 0.5) { cizgi([x, y, x + 26 * ruzgar, y - 12], r * 1.1, 'rgba(255,255,255,0.8)'); }
    else { q.fillStyle = 'rgba(255,255,255,0.85)'; q.beginPath(); q.arc(x + Math.sin(T * 2 + i) * 12, y, r, 0, TAU); q.fill(); }
  }
}
function tvCerceve() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.fillStyle = 'rgba(0,0,0,0.045)'; for (let y = 0; y < H; y += 6) q.fillRect(0, y, W, 2);
  q.globalAlpha = 0.55; yazi('BELGESEL', W - 170, 110, { px: 30, renk: '#ffffff', cizgi: 0 }); q.globalAlpha = 1;
  q.beginPath(); q.rect(0, 0, W, H); q.roundRect(34, 34, W - 68, H - 68, 50); q.fillStyle = '#2b2a2e'; q.fill('evenodd');
  q.beginPath(); q.roundRect(34, 34, W - 68, H - 68, 50); q.lineWidth = 8; q.strokeStyle = '#18171a'; q.stroke();
  q.beginPath(); q.roundRect(6, 6, W - 12, H - 12, 24); q.lineWidth = 6; q.strokeStyle = 'rgba(255,255,255,0.08)'; q.stroke();
}

// ---------- çekimler ----------
// 1 — "Bir de bir özelliği var babamın."
CK.giris = (s) => { salon(); GENIS(s.p); benOtur(); babaOtur({ kolL: kumandaUzat(0.15) }); };
// 2 — "Birçok babada var bu."  (anlatıcı kameraya)
CK.bircok = (s) => { salon(); YAKIN(BX, s.p); benOtur({ bak: [0, 0], ifade: 'normal', basEgim: Math.sin(T * 3) * 0.04, kolL: ag('BEN') > 0.05 || T < 2.3 ? anlat(0.8) : KOL.kucak }); };
// 3 — "Bir şey izlerken kanalı değiştirecekse"
CK.kanal = (s) => {
  salon(); BABA_TV(s.p);
  const tk = kz('kanalı'), k = anahtar([[tk - 0.1, 0], [tk + 0.3, 1]], T);
  babaOtur({ ifade: T > tk ? 'supheli' : 'normal', kolL: kumandaUzat(k), elL: kumanda(lerp(0.2, -1.2, k)) });
};
// 4 — "bir söz söylemeden değiştirmiyor."
CK.soz = (s) => { salon(); YAKIN(AX, s.p); babaOtur({ ifade: 'supheli', basEgim: Math.sin(T * 2.2) * 0.05, kolL: kumandaUzat(0.35), elL: kumanda(-0.3), kolR: [0.5 + Math.sin(T * 5) * 0.08, 1.7] }); };
// 5 — "İlle bir şey söylüyor, bir tepki veriyor."
CK.tepki = (s) => {
  salon(); YAKIN(AX, s.p);
  const tt = kz('tepki');
  babaOtur({ ifade: 'kizgin', kolL: kumandaUzat(0.2), kolR: T > s.c.a + 0.3 ? [0.7 + Math.sin(T * 9) * 0.22, 0.95] : KOL.kucak, ikon: T > tt ? [['sinir', tt]] : null });
};
// 6 — "Bir tane belgesele denk geldik."
CK.belgesel = (s) => {
  salon(); GENIS(s.p);
  const k = anahtar([[8.42, 0.6], [8.7, 1], [9.2, 1], [9.6, 0.2]], T);
  benOtur({ ifade: T > 8.9 ? 'sasir' : 'normal' });
  babaOtur({ kolL: kumandaUzat(k), elL: kumanda(lerp(0.2, -1.2, k)), ifade: T > 8.9 ? 'sasir' : 'normal' });
};
// 7 — "Sibirya'nın en soğuk köyüymüş."
CK.sibirya = (s) => {
  sibirya({ evler: [[150, 1440, 0.62], [620, 1400, 0.5], [1080, 1460, 0.66]], camlar: [[-160, 1520, 0.9], [380, 1500, 0.7], [860, 1490, 0.72], [1320, 1540, 0.95]] });
  kam([420, 1080, 0.9], [640, 1080, 0.92], s.p);
  POST.tv = 1; POST.kar = 1;
};
// 8 — "Köylüyle röportaj yapıyorlar belgeselde."
CK.roportaj = (s) => {
  sibirya({ evler: [[180, 1400, 0.7]], camlar: [[860, 1460, 0.8], [1180, 1480, 0.9]] });
  kam([540, 1150, 1.0], [540, 1140, 1.03], s.p);
  const kx = 450, [bx, by, br] = basKonum({ ...poz({ x: kx, s: SB }), ad: 'KOYLU' }), konus = (Math.floor(T * 2.2) % 3) !== 2;
  koylu({ x: kx, bak: [1, 0.1], ifade: 'uzgun', agiz: konus ? 0.25 + 0.35 * Math.abs(Math.sin(T * 12)) : 0, kolR: anlat(0.6), kolL: KOL.yan });
  mikrofon(bx + br * 1.25, by + br * 0.62);
  POST.tv = 1; POST.kar = 1;
};
// 9 — "Nasıl dertli hepsi."
CK.dertli = (s) => {
  sibirya({ evler: [[520, 1400, 0.72]], camlar: [[-80, 1470, 0.9], [1150, 1480, 0.9]] });
  kam([540, 1150, 1.0], [540, 1140, 1.03], s.p);
  koylu({ x: 320, ifade: 'uzgun', basEgim: -0.06, bak: [0.2, 0.4], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  koylu2({ x: 760, y: 1660, ifade: 'uzgun', basEgim: 0.07, gozyasi: 1, bak: [-0.2, 0.4], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  POST.tv = 1; POST.kar = 1;
};
// 10 — "Eksi 70 derece."
CK.eksi = (s) => {
  kutukDuvar(); kam([540, 1080, 1.0], [540, 1075, 1.02], s.p);
  const d = lerp(-10, -70, cik((T - s.c.a) / 0.7));
  termometre(250, 1080, d);
  ustte(() => { q.save(); q.translate(250, 1250); sekil(rr(-110, -6, 220, 92, 20), '#f4f0e6', 7); yazi(Math.round(d) + '°', 0, 42, { px: 64, renk: '#c8392f', cizgi: 0 }); q.restore(); });
  koylu({ x: 720, titre: 1, ifade: 'korku', bak: [-0.8, 0], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  POST.tv = 1; POST.kar = 1;
};
// 11 — "Yaşam şartları çok zor."
CK.sartlar = (s) => {
  sibirya({ evler: [[1000, 1420, 0.6]], camlar: [[-60, 1480, 0.9], [420, 1450, 0.6]] });
  kam([540, 1150, 1.0], [540, 1145, 1.02], s.p);
  const x = lerp(300, 620, s.p);
  koylu({ x, yuru: T * 7, egim: 0.07, ifade: 'uzgun', bak: [1, 0.2], kolR: hedef(x, 1640, sk('KOYLU'), x - 60, 1180), kolL: hedef(x, 1640, sk('KOYLU'), x + 60, 1180), elR: odun });
  POST.tv = 1; POST.kar = 2;
};
// 12 — "Araba çalışmıyor,"
CK.araba = (s) => {
  sibirya({ evler: [[880, 1380, 0.5]], camlar: [[-120, 1470, 0.85], [1240, 1480, 0.9]] });
  kam([560, 1150, 1.0], [560, 1145, 1.02], s.p);
  const u = T - s.c.a, titre = (u > 0.1 && u < 0.45) || (u > 0.6 && u < 0.85);
  araba(440, 1640, 0.92, { titre, duman: s.c.a + 0.15 });
  koylu({ x: 860, ifade: 'kizgin', bak: [-1, 0.3], kolR: KOL.bel[0], kolL: KOL.bel[1] });
  POST.tv = 1; POST.kar = 1;
};
// 13 — "tarım yapılamıyor."
CK.tarim = (s) => {
  sibirya({ evler: [[160, 1380, 0.5]], camlar: [[1180, 1480, 0.9]] });
  kam([540, 1150, 1.0], [540, 1145, 1.02], s.p);
  const f = ((T - s.c.a + 0.3) / 0.6) % 1, v = f < 0.18 ? yum(f / 0.18) : f < 0.45 ? 1 : f < 0.75 ? 1 - yum((f - 0.45) / 0.3) : 0;   // v: 1 = vuruş
  const x = 560, sc = sk('KOYLU'), hx = x + lerp(140, 10, v), hy = lerp(1050, 1330, v), ac = lerp(PI * 0.9, 0.35, v);
  koylu({ x, ifade: 'uzgun', bak: [-0.3, lerp(-0.6, 0.7, v)], kolR: hedef(x, 1640, sc, hx - 18, hy), kolL: hedef(x, 1640, sc, hx + 18, hy), elR: capa(ac) });
  const ux = hx - 18 - Math.sin(ac) * 300 * sc, uy = hy + Math.cos(ac) * 300 * sc;
  if (v > 0.92) ustte(() => { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.45; cizgi([ux + Math.cos(a) * 24, uy + Math.sin(a) * 24, ux + Math.cos(a) * 60, uy + Math.sin(a) * 60], 6, '#cfe4f0'); } });
  ustte(() => { q.fillStyle = 'rgba(150,175,195,0.35)'; for (let i = 0; i < 6; i++) { q.beginPath(); q.ellipse(260 + i * 120, 1740 + (i % 2) * 30, 50, 10, 0, 0, TAU); q.fill(); } });
  POST.tv = 1; POST.kar = 1;
};
// 14 — "Babam böyle izledi."
CK.izledi = (s) => { salon(); YAKIN(AX, s.p); babaOtur({ ifade: 'duz', bak: [1, 0] }); POST.tvIsik = 1; };
// 15 — '"Taşının &%$#..." diye kapattı.'
CK.kapatti = (s) => {
  salon(); BABA_TV(s.p);
  const tk = 21.96, k = anahtar([[21.5, 0], [21.8, 1], [22.25, 1], [22.4, 0.8]], T);
  babaOtur({ ifade: T < tk ? 'kizgin' : 'duz', bak: [1, 0], kolL: kumandaUzat(k), elL: kumanda(lerp(0.2, -1.2, k)) });
};
// 16 — (kahkaha) baba keyifli, anlatıcı ona bakar sonra kameraya
CK.gulme = (s) => {
  salon(); GENIS(s.p);
  const t1 = 23.6;
  babaOtur({ ifade: 'keyif', bak: [0, 0], kolR: { h: [-40, -480] }, kolL: { h: [40, -480] }, elL: null });
  benOtur({ ifade: T > t1 ? 'duz' : 'supheli', bak: T > t1 ? [0, 0] : [1, 0] });
};
// 17 — "Ya, sence onlar bunu düşünmediler mi yani?"
CK.son = (s) => {
  salon(); YAKIN(BX, s.p);
  const konus = ag('BEN') > 0.05 || (T > 26.2 && T < 28.3);
  benOtur({ ifade: 'duz', bak: [0, 0], basEgim: Math.sin(T * 1.6) * 0.05, kolR: KOL.kucak, kolL: konus ? anlat(1) : KOL.kucak });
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
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = `rgba(255,196,130,${POST.tv ? 0.12 : 0.24})`; q.fillRect(0, 0, W, H);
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
  if (POST.kar) karYag(POST.kar > 1 ? 150 : 60, POST.kar > 1 ? 1.2 : 0.1);
  if (POST.tv) tvCerceve();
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
