// TEKLIF — sahneler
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
// ===== TEKLIF: yardımcılar, mekânlar, aksesuarlar =====
const GY = 1330, ZY = 1290, KZ = 1.05, KX = 780, EX = 260;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const hx6 = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const kar3 = (a, b, t) => { const A = hx6(a), B = hx6(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
const kiz = (o = {}) => kisi('KIZ', { x: KX, y: GY, s: KZ, ...tem(o) });
const erk = (o = {}) => kisi('ERKEK', { x: EX, y: GY, s: KZ, ...tem(o) });
const kelAn = (on) => { for (const w of ZAMAN.kelime) if (w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '').startsWith(on)) return w.a; return 0; };
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);

// ---------- küçük çizimler ----------
function balon(x, y, r, c) {
  cizgi([x, y + r * 1.25, x + 8, y + r * 3.4], 4, '#8a7a70');
  sekil(el(x, y, r, r * 1.2), c, 6);
  sekil(() => { q.moveTo(x - 7, y + r * 1.25); q.lineTo(x + 7, y + r * 1.25); q.lineTo(x, y + r * 1.5); q.closePath(); }, c, 4);
  q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.ellipse(x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.3, -0.5, 0, TAU); q.fill();
}
function gulKalbi(cx, cy, k) {
  for (let i = 0; i < 70; i++) {
    const t = i / 70 * TAU, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    q.fillStyle = i % 3 ? '#d84a5e' : '#ee7d8e'; q.beginPath(); q.ellipse(cx + x * k, cy + y * k * 0.42, 16, 9, t, 0, TAU); q.fill(); q.lineWidth = 3; q.strokeStyle = 'rgba(43,29,22,0.45)'; q.stroke();
  }
}
function lamba(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  cizgi([0, 0, 0, -430], 12, '#6a4a32'); sekil(el(0, 0, 70, 16), '#7a5238', 7);
  sekil(() => { q.moveTo(-70, -430); q.lineTo(70, -430); q.lineTo(46, -540); q.lineTo(-46, -540); q.closePath(); }, '#f6dc92', 8);
  const g = q.createRadialGradient(0, -490, 20, 0, -490, 320); g.addColorStop(0, 'rgba(255,226,150,0.4)'); g.addColorStop(1, 'rgba(255,226,150,0)'); q.fillStyle = g; q.beginPath(); q.arc(0, -490, 320, 0, TAU); q.fill();
  q.restore();
}
function yuzukKutu() {
  sekil(rr(-26, -30, 52, 36, 8), '#2c2c3a', 6);
  sekil(() => { q.moveTo(-26, -30); q.lineTo(26, -30); q.lineTo(20, -54); q.lineTo(-20, -54); q.closePath(); }, '#3a3a50', 6);
  q.beginPath(); q.arc(0, -20, 12, 0, TAU); q.lineWidth = 7; q.strokeStyle = '#f0c040'; q.stroke();
  sekil(() => { q.moveTo(0, -46); q.lineTo(8, -38); q.lineTo(0, -30); q.lineTo(-8, -38); q.closePath(); }, '#9fe0ff', 4);
}
function kese(sag) { sekil(rr(-26, -70, 52, 70, 8), '#f4a8b8', 6); cizgi([-14, -70, -10, -96], 5); cizgi([14, -70, 10, -96], 5); q.beginPath(); q.arc(0, -96, 12, PI, 0); q.stroke(); }
function altinKurus(x, y, r = 22) { sekil(el(x, y, r, r), '#f2c24a', 6); q.beginPath(); q.arc(x, y, r * 0.6, 0, TAU); q.lineWidth = 3; q.strokeStyle = 'rgba(140,90,10,0.7)'; q.stroke(); }
function konfeti(t0, n = 46) {
  const u = T - t0; if (u < 0 || u > 2.4) return;
  const ren = ['#ef5a6a', '#f2c24a', '#5ab0e8', '#7cc47a', '#c47ad8', '#fff'];
  for (let i = 0; i < n; i++) {
    const x = rnd(i) * 1180 - 50, v = 0.6 + rnd(i + 90) * 0.8, y = -80 + u * 520 * v + Math.sin(u * 4 + i) * 20;
    q.save(); q.translate(x + Math.sin(u * 3 + i) * 30, y); q.rotate(u * 5 * (rnd(i + 7) - 0.5) * 3); q.fillStyle = ren[i % 6]; q.fillRect(-9, -5, 18, 10); q.restore();
  }
}
// ---------- ana mekân: teklif salonu ----------
function salonT(ilgi = 0) {
  q.fillStyle = '#f4ddd2'; q.fillRect(-1200, -800, 3480, ZY + 800);
  q.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = -1200; x < 2300; x += 140) q.fillRect(x, -800, 70, ZY + 800);
  // pencere
  q.fillStyle = '#cfe8f2'; q.fillRect(600, 250, 340, 460); tepe2(560, 140, 70, '#9bc59a', 600, 940, 710);
  for (const x of [680, 780, 880]) { sekil(rr(x - 28, 640, 56, 70, 8), '#c07a5a', 5); for (const a of [-0.7, 0, 0.7]) { q.save(); q.translate(x, 640); q.rotate(a); sekil(el(0, -34, 14, 38), '#5e9a56', 5); q.restore(); } }
  q.lineWidth = 9; q.strokeStyle = CIZ; q.strokeRect(600, 250, 340, 460); cizgi([770, 250, 770, 710], 7);
  for (const [x, w] of [[560, 56], [940, 56]]) sekil(rr(x, 230, w, 500, 14), '#e8a4b4', 8);
  sekil(rr(570, 700, 400, 24, 6), '#b08658', 7);
  // zemin
  q.fillStyle = '#e0c29a'; q.fillRect(-1200, ZY, 3480, 1500); cizgi([-1200, ZY, 2300, ZY], 8);
  q.fillStyle = '#ecd2ae'; q.fillRect(-1200, ZY - 44, 3480, 44); cizgi([-1200, ZY - 44, 2300, ZY - 44], 5);
  q.strokeStyle = 'rgba(100,70,40,0.16)'; q.lineWidth = 4; for (let y = ZY + 80; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  // pembe koltuk (sağ arka)
  sekil(rr(820, 900, 330, 400, 40), '#e8a4b4', 8); sekil(rr(790, 1100, 360, 190, 36), '#f0b8c6', 8); sekil(rr(850, 960, 110, 110, 26), '#fff4e8', 6);
  lamba(110, ZY, 1);
  // balonlar
  balon(120, 280, 46, '#e86a7e'); balon(210, 220, 44, '#f6c0c8'); balon(70, 190, 40, '#fff'); balon(1010, 330, 44, '#e86a7e'); balon(960, 250, 40, '#f6c0c8');
  gulKalbi(540, 1500, 17);
}
function tepe2(yy, genl, boy, renk, x0, x1, yBas) {
  q.beginPath(); q.moveTo(x0, yBas); for (let x = x0; x <= x1; x += 20) q.lineTo(x, yy - boy * (0.5 + 0.5 * Math.sin(x / genl)) + 120); q.lineTo(x1, yBas); q.closePath(); q.fillStyle = renk; q.fill();
}
function duvarZemin(duvar, zemin, yz = ZY) {
  q.fillStyle = duvar; q.fillRect(-1200, -800, 3480, yz + 800);
  q.fillStyle = zemin; q.fillRect(-1200, yz, 3480, 1500); cizgi([-1200, yz, 2300, yz], 8);
  q.strokeStyle = 'rgba(80,50,30,0.14)'; q.lineWidth = 4; for (let y = yz + 90; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
// ---------- ev / araba / tapu ----------
function kucukEv(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-130, -150, 260, 150, 6), '#f4e6c8', 7);
  sekil(() => { q.moveTo(-160, -150); q.lineTo(160, -150); q.lineTo(80, -250); q.lineTo(-80, -250); q.closePath(); }, '#c66a4e', 7);
  sekil(rr(-100, -110, 56, 110, 6), '#9a6a40', 6); sekil(rr(30, -120, 70, 62, 4), '#cfe8f2', 6); cizgi([65, -120, 65, -58], 4);
  q.restore();
}
function tapuKagit(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k); q.rotate(-0.06);
  sekil(rr(-110, -130, 220, 260, 8), '#fbf4e2', 7);
  for (let i = 0; i < 4; i++) cizgi([-80, -86 + i * 28, 80, -86 - 0 + i * 28], 5, '#b8a888');
  yazi('TAPU', 0, -108, { px: 38, renk: '#8a4a3a', cizgi: 0 });
  q.translate(40, 70); kalp(0, 0, 24, '#e84a6a');
  q.restore();
}
function araba(x, y, k = 1, renk = '#6aa8d8') {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-190, 0); q.lineTo(-190, -70); q.quadraticCurveTo(-190, -96, -150, -96); q.lineTo(-90, -100); q.lineTo(-50, -160); q.lineTo(70, -160); q.lineTo(120, -100); q.lineTo(170, -92); q.quadraticCurveTo(200, -86, 200, -60); q.lineTo(200, 0); q.closePath(); }, renk, 8);
  sekil(() => { q.moveTo(-70, -104); q.lineTo(-38, -148); q.lineTo(0, -148); q.lineTo(0, -104); q.closePath(); }, '#d8eefa', 6);
  sekil(() => { q.moveTo(14, -104); q.lineTo(14, -148); q.lineTo(62, -148); q.lineTo(100, -104); q.closePath(); }, '#d8eefa', 6);
  for (const wx of [-110, 112]) { sekil(el(wx, 0, 40, 40), '#3a3a44', 8); sekil(el(wx, 0, 17, 17), '#c8c8d0', 4); }
  sekil(rr(168, -52, 28, 16, 4), '#ffe28a', 4);
  q.restore();
}
function fiyonk(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const sx of [-1, 1]) sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(sx * 60, -50, sx * 70, 0); q.quadraticCurveTo(sx * 60, 40, 0, 0); }, '#e84a6a', 6);
  sekil(el(0, 0, 14, 14), '#c8344e', 5);
  q.restore();
}
// ---------- mutfak (anne evi) ----------
function mutfak() {
  duvarZemin('#dfe8cc', '#c9a678');
  q.fillStyle = '#fff'; sekil(rr(90, 280, 260, 330, 10), '#cfe8f2', 8); cizgi([220, 280, 220, 610], 6); sekil(rr(60, 250, 320, 30, 6), '#e8a4b4', 6);
  sekil(rr(60, 1000, 960, 290, 8), '#e8dcc0', 8); sekil(rr(40, 975, 1000, 40, 8), '#b08658', 7);
  for (const x of [200, 440, 680, 920]) { cizgi([x, 1020, x, 1290], 5, '#a89878'); sekil(el(x - 30, 1150, 8, 8), '#8a6a42', 4); }
  for (const x of [500, 640, 780]) { sekil(el(x, 900, 56, 12), '#fff', 5); sekil(rr(x - 40, 886, 80, 14, 4), '#fff', 5); }
  sekil(rr(450, 330, 480, 18, 5), '#9a6a40', 6); for (const x of [490, 570, 650, 730, 810, 890]) sekil(el(x, 310, 30, 30), '#fbf4e2', 5);
}
// ---------- park / yol (kağnı sahnesi) ----------
function parkYol() {
  gok('#a9d6ee', '#fbeed0', 1200);
  tepe(1040, 260, 140, '#a9c88a', 0.8, false); tepe(1150, 190, 100, '#8fb06a', 2.4);
  q.fillStyle = '#8fb06a'; q.fillRect(-1200, 1230, 3480, 1500); cizgi([-1200, 1230, 2300, 1230], 8);
  q.fillStyle = '#d8bf92'; q.beginPath(); q.moveTo(-1200, 1330); q.lineTo(2300, 1330); q.lineTo(2300, 2300); q.lineTo(-1200, 2300); q.closePath(); q.fill();
  agac(110, 1230, 1.1, '#6a9a5a'); agac(1000, 1230, 1.0, '#6f9a5a');
}
function tepe(yy, genl, boy, renk, ph = 0, cizgili = true) {
  q.beginPath(); q.moveTo(-200, 2300);
  for (let x = -200; x <= 1300; x += 20) q.lineTo(x, yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)));
  q.lineTo(1300, 2300); q.closePath(); q.fillStyle = renk; q.fill();
  if (cizgili) { q.beginPath(); for (let x = -200; x <= 1300; x += 20) { const y = yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)); if (x === -200) q.moveTo(x, y); else q.lineTo(x, y); } q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
}
function vagon(x, y, don) {   // gövde (arka); ön panel ayrı çizilir
  q.save(); q.translate(x, y);
  sekil(rr(-160, -200, 320, 160, 14), '#b07a44', 8);
  q.restore();
}
function vagonOn(x, y, don) {
  q.save(); q.translate(x, y);
  sekil(rr(-160, -190, 320, 130, 14), '#c8905a', 8);
  for (const dy of [-150, -110]) cizgi([-150, dy, 150, dy], 4, '#9a6a38');
  for (const wx of [-90, 90]) { q.save(); q.translate(wx, -34); q.rotate(don); sekil(el(0, 0, 50, 50), '#8a5a32', 8); for (let i = 0; i < 6; i++) { q.rotate(PI / 3); cizgi([0, 0, 0, -44], 5, '#e8c890'); } sekil(el(0, 0, 10, 10), '#3a2a22', 4); q.restore(); }
  cizgi([-160, -120, -240, -90], 10, '#8a5a32');
  q.restore();
}
// ---------- kuyumcu ----------
function kuyumcu() {
  duvarZemin('#e9d9bc', '#c9a678');
  sekil(rr(300, 100, 480, 110, 16), '#6a4a32', 8); yazi('KUYUMCU', 540, 156, { px: 60, renk: '#f6d070', cizgi: 6 });
  for (const y of [360, 560]) { sekil(rr(80, y, 920, 22, 6), '#a07a4a', 6); for (let i = 0; i < 9; i++) sekil(rr(110 + i * 100, y - 48, 70, 48, 6), i % 2 ? '#e8d0d8' : '#cfd8e8', 5); }
  // vitrin
  sekil(rr(290, 1000, 500, 290, 10), '#8a5a3a', 8); sekil(rr(280, 960, 520, 50, 10), '#cfe8f2', 8); sekil(rr(300, 950, 480, 24, 6), '#7a2a3a', 6);
  q.fillStyle = 'rgba(255,240,180,0.32)'; q.beginPath(); q.moveTo(380, 40); q.lineTo(700, 40); q.lineTo(900, 960); q.lineTo(180, 960); q.closePath(); q.fill();
}
function burma(x, y, k = 1, a = 1) {
  q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = a;
  q.beginPath(); q.ellipse(0, 0, 80, 40, 0, 0, TAU); q.lineWidth = 32; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 22; q.strokeStyle = '#f2c24a'; q.stroke();
  q.lineWidth = 4; q.strokeStyle = 'rgba(150,100,20,0.8)'; for (let i = 0; i < 22; i++) { const t = i / 22 * TAU; q.beginPath(); q.moveTo(Math.cos(t) * 70 - 5, Math.sin(t) * 31 - 8); q.lineTo(Math.cos(t) * 90 + 5, Math.sin(t) * 49 + 8); q.stroke(); }
  q.restore();
}
function suYolu(x, y, k = 1, a = 1) {
  q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = a;
  for (let i = 0; i <= 14; i++) { const t = -0.9 + i / 14 * 1.8, px = Math.sin(t) * 130, py = (1 - Math.cos(t)) * 160 - 40; sekil(el(px, py, 11, 8, t), '#f2c24a', 4); }
  sekil(() => { q.moveTo(0, 100); q.bezierCurveTo(30, 100, 36, 140, 0, 170); q.bezierCurveTo(-36, 140, -30, 100, 0, 100); }, '#9fe0ff', 5);
  q.restore();
}
function tasliYuzuk(x, y, n, k = 1, a = 1) {
  q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = a;
  q.beginPath(); q.ellipse(0, 18, 34, 26, 0, 0, TAU); q.lineWidth = 18; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 9; q.strokeStyle = '#f2c24a'; q.stroke();
  const ren = ['#e8506a', '#9fe0ff', '#7cd69a', '#c490e8', '#ffe28a'];
  for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * 20; sekil(() => { q.moveTo(px, -22); q.lineTo(px + 10, -10); q.lineTo(px, 2); q.lineTo(px - 10, -10); q.closePath(); }, ren[i % 5], 4); }
  q.restore();
}
function duzYuzuk(x, y, k = 1, a = 1) { q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = a; q.beginPath(); q.ellipse(0, 0, 30, 24, 0, 0, TAU); q.lineWidth = 18; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 9; q.strokeStyle = '#f2c24a'; q.stroke(); q.restore(); }
// ---------- banka / kredi ----------
function banka() {
  duvarZemin('#dfe6f0', '#b9b4a8');
  sekil(rr(260, 120, 560, 100, 14), '#34507a', 8); yazi('BANKA', 540, 170, { px: 62, renk: '#fff', cizgi: 0 });
  for (const x of [120, 960]) { sekil(rr(x - 50, 300, 100, 990, 8), '#f0ebe0', 8); for (let i = 0; i < 4; i++) cizgi([x - 20 + i * 14, 320, x - 20 + i * 14, 1270], 4, '#c8c0b0'); }
  sekil(rr(300, 330, 480, 300, 14), '#cfe0f0', 8); yazi('KREDİ', 540, 480, { px: 110, renk: '#34507a', cizgi: 0 });
  sekil(rr(60, 1190, 960, 100, 10), '#8a6a42', 8);
}
function kredikagit(x, y, k, damga, baslik = 'KREDİ FORMU', dy = 'ONAY', renk = '#2a9a5a') {
  q.save(); q.translate(x, y); q.scale(k, k); q.rotate(-0.04);
  sekil(rr(-170, -210, 340, 420, 10), '#fbf4e2', 7);
  yazi(baslik, 0, -170, { px: 40, renk: '#34507a', cizgi: 0 });
  for (let i = 0; i < 6; i++) cizgi([-120, -110 + i * 36, 120, -110 + i * 36], 5, '#b8a888');
  cizgi([-120, 140, -40, 120, 20, 150, 90, 120], 5, '#2a4a8a');
  if (damga > 0) { q.save(); q.translate(40, 20); q.rotate(-0.3); q.scale(damga, damga); q.lineWidth = 9; q.strokeStyle = renk; q.strokeRect(-110, -44, 220, 88); yazi(dy, 0, 0, { px: 62, renk, cizgi: 0 }); q.restore(); }
  q.restore();
}
// ---------- terazi ----------
function altinKulce(x, y, k = 1) { q.save(); q.translate(x, y); q.scale(k, k); sekil(() => { q.moveTo(-50, 0); q.lineTo(-38, -34); q.lineTo(38, -34); q.lineTo(50, 0); q.closePath(); }, '#f2c24a', 6); q.fillStyle = 'rgba(255,255,255,0.5)'; q.fillRect(-26, -26, 30, 8); q.restore(); }
function terazi(th, nKulce) {
  const px = 540, py = 640, L = 320, c = Math.cos(th), s = Math.sin(th);
  const lx = px - L * c, ly = py + L * s, rx = px + L * c, ry = py - L * s, ip = 470;
  sekil(rr(px - 16, py, 32, ZY - py, 6), '#8a6a42', 8); sekil(rr(px - 160, ZY - 30, 320, 40, 10), '#6a4a32', 8);
  for (const [x, y] of [[lx, ly], [rx, ry]]) { cizgi([x, y, x - 130, y + ip], 5, '#7a6a52'); cizgi([x, y, x + 130, y + ip], 5, '#7a6a52'); }
  q.save(); q.translate(px, py); q.rotate(-th); sekil(rr(-L - 14, -12, 2 * L + 28, 24, 10), '#c8a050', 8); q.restore();
  for (const [x, y] of [[lx, ly], [rx, ry]]) sekil(() => { q.moveTo(x - 150, y + ip); q.lineTo(x + 150, y + ip); q.quadraticCurveTo(x + 120, y + ip + 50, x, y + ip + 50); q.quadraticCurveTo(x - 120, y + ip + 50, x - 150, y + ip); }, '#d8b060', 8);
  sekil(el(px, py, 34, 34), '#f2c24a', 8);
  // sağ kefedeki altınlar
  for (let i = 0; i < nKulce; i++) { const r = i < 3 ? 0 : 1, cc = i < 3 ? i : i - 3; altinKulce(rx - 60 + cc * 60 - (r ? -30 : 0), ry + ip - r * 36 - 2, 0.62 * 1.3); }
  return { lx, ly: ly + ip, rx, ry: ry + ip };
}
// ---------- butik ----------
function elbise(x, y, k, renk, uzun = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  cizgi([0, 0, 0, 24], 6); q.beginPath(); q.arc(0, 0, 14, PI, 0); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke();
  sekil(() => { q.moveTo(-26, 30); q.lineTo(26, 30); q.lineTo(20, 110); q.lineTo(70 * uzun, 330); q.lineTo(-70 * uzun, 330); q.lineTo(-20, 110); q.closePath(); }, renk, 7);
  q.strokeStyle = 'rgba(43,29,22,0.25)'; q.lineWidth = 4; for (const dx of [-30, 0, 30]) { q.beginPath(); q.moveTo(dx * 0.5, 140); q.lineTo(dx * 1.9, 326); q.stroke(); }
  q.restore();
}
function alisverisPoseti(sag, renk = '#f4a8b8') { sekil(rr(-34, -90, 68, 90, 8), renk, 6); q.beginPath(); q.arc(0, -90, 18, PI, 0); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke(); }
function butik() {
  duvarZemin('#f0dcd8', '#d8b890');
  sekil(rr(60, 130, 960, 24, 8), '#b08658', 7); for (const x of [120, 960]) cizgi([x, 150, x, 700], 8, '#8a6a42');
  cizgi([60, 400, 1020, 400], 9, '#a8a8b0');
  yazi('BUTİK', 540, 90, { px: 54, renk: '#b86a82', cizgi: 6 });
}
// ---------- parti ----------
function diskoTop(x, y, r) {
  cizgi([x, -200, x, y - r], 5, '#6a6a80');
  sekil(el(x, y, r, r), '#cfd4e8', 8);
  q.save(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.clip(); q.strokeStyle = 'rgba(60,60,90,0.45)'; q.lineWidth = 3;
  for (let i = -5; i <= 5; i++) { q.beginPath(); q.moveTo(x + i * r / 4, y - r); q.lineTo(x + i * r / 4, y + r); q.stroke(); q.beginPath(); q.moveTo(x - r, y + i * r / 4); q.lineTo(x + r, y + i * r / 4); q.stroke(); }
  for (let i = 0; i < 18; i++) { q.fillStyle = `hsla(${(i * 47 + T * 120) % 360},90%,75%,0.7)`; q.fillRect(x - r + rnd(i) * 2 * r, y - r + rnd(i + 5) * 2 * r, r / 4, r / 4); }
  q.restore();
}
function parti() {
  duvarZemin('#5a3f78', '#3e2c58');
  for (let i = 0; i < 6; i++) { const a = T * 0.8 + i * 1.05; const g = q.createLinearGradient(540, 200, 540 + Math.cos(a) * 520, 1300); g.addColorStop(0, `hsla(${(i * 60 + T * 40) % 360},90%,70%,0.4)`); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(540, 200); q.lineTo(540 + Math.cos(a) * 760 - 80, 1300); q.lineTo(540 + Math.cos(a) * 760 + 80, 1300); q.closePath(); q.fill(); }
  diskoTop(540, 330, 120);
  // bayrakçık yazısı
  cizgi([60, 560, 540, 640, 1020, 560], 6, '#e8c8d8');
  yazi('BEKÂRLIĞA VEDA', 540, 600, { px: 62, renk: '#ffd23a', cizgi: 10, rot: 0 });
  balon(100, 460, 44, '#ef5a6a'); balon(980, 470, 44, '#5ab0e8'); balon(180, 400, 38, '#ffd23a'); balon(900, 410, 38, '#7cc47a');
}
// ---------- otel ----------
function otel(isik) {
  gokFaz(1, 1290);
  q.fillStyle = '#4c5a46'; q.fillRect(-1200, 1290, 3480, 1500); cizgi([-1200, 1290, 2300, 1290], 8);
  sekil(rr(210, 300, 660, 990, 8), '#e9dcc4', 9);
  sekil(rr(190, 270, 700, 40, 8), '#b8a888', 8);
  sekil(rr(350, 130, 380, 110, 14), '#2a3a6a', 8); yazi('OTEL', 540, 186, { px: 72, renk: '#f6d070', cizgi: 0 });
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) {
    const x = 250 + c * 124, y = 340 + r * 112;
    const ust = r === 0, acik = ust ? isik : ((r * 7 + c * 3) % 5 < 2 ? 0.6 : 0);
    sekil(rr(x, y, 90, 80, 6), acik > 0.5 ? '#ffe48a' : '#7a8aa8', 6);
    if (ust && isik > 0.5) { q.fillStyle = 'rgba(255,230,140,0.35)'; q.beginPath(); q.arc(x + 45, y + 40, 80, 0, TAU); q.fill(); }
  }
  sekil(rr(480, 1150, 120, 140, 10), '#8a5a3a', 8);
}
// ---------- düğün salonu + kına ----------
function dugunSalonu() {
  duvarZemin('#f6e8d8', '#d8b890', 1180);
  cizgi([540, -100, 540, 150], 6, '#a89868');
  sekil(() => { q.moveTo(440, 150); q.lineTo(640, 150); q.lineTo(700, 250); q.lineTo(380, 250); q.closePath(); }, '#f2d078', 7);
  for (let i = -2; i <= 2; i++) { cizgi([540 + i * 50, 250, 540 + i * 70, 320], 4, '#f2d078'); sekil(el(540 + i * 70, 330, 11, 16), '#fff6c8', 4); }
  for (const [x, y, k] of [[200, 1070, 1.0], [880, 1070, 1.0], [540, 940, 0.8]]) {
    sekil(el(x, y + 60, 140 * k, 38 * k), '#fff', 7); sekil(rr(x - 18, y + 60, 36, 120 * k, 4), '#fff', 6);
    sekil(el(x, y + 30, 40 * k, 50 * k), '#e8869a', 6); sekil(el(x - 20, y + 10, 24, 28), '#f6c0c8', 5); sekil(el(x + 22, y + 14, 24, 28), '#ffe28a', 5);
  }
  balon(80, 560, 50, '#ef5a6a'); balon(170, 520, 46, '#f6c0c8'); balon(1000, 560, 50, '#ef5a6a'); balon(910, 520, 46, '#fff');
  for (let x = 0; x < 1100; x += 90) { cizgi([x, 60 + Math.sin(x * 0.02) * 20, x + 90, 60 + Math.sin((x + 90) * 0.02) * 20], 4, '#8a7a5a'); sekil(el(x + 45, 78 + Math.sin(x * 0.02) * 20, 12, 15), '#ffe58a', 4); }
}
function kinaTepsi(x, y, k = 1, g = 1) {
  q.save(); q.translate(x, y); q.scale(k * g, k * g);
  sekil(el(0, 0, 250, 70), '#d8a850', 9); sekil(el(0, -6, 210, 52), '#f2c870', 6);
  for (const dx of [-120, 0, 120]) { sekil(() => { q.moveTo(dx - 56, -6); q.quadraticCurveTo(dx, -92, dx + 56, -6); q.closePath(); }, '#a85a2a', 6); }
  for (const dx of [-190, 190]) { sekil(rr(dx - 14, -86, 28, 80, 5), '#fbf4e2', 6); sekil(() => { q.moveTo(dx, -140); q.quadraticCurveTo(dx + 16, -112, dx, -90); q.quadraticCurveTo(dx - 16, -112, dx, -140); }, '#ffb84a', 4); cizgi([dx - 14, -40, dx + 14, -40], 8, '#e0404e'); }
  q.restore();
}
// ---------- yapılacaklar listesi ----------
function liste(tik) {
  duvarZemin('#ecdcc4', '#d8c09a', 1300);
  q.save(); q.translate(540, 700); q.rotate(-0.02);
  sekil(rr(-420, -540, 840, 1080, 24), '#fbf4e2', 9);
  sekil(rr(-90, -590, 180, 80, 16), '#8a6a42', 8);
  yazi('YAPILACAKLAR', 0, -430, { px: 66, renk: '#8a4a3a', cizgi: 0 });
  const s = [['KIZ İSTEME', 0], ['AĞDA', 1], ['NİKÂH', 2]];
  for (const [ad, i] of s) {
    const y = -250 + i * 250; sekil(rr(-370, y - 70, 120, 120, 16), '#fff', 7);
    yazi(ad, 90, y - 8, { px: 76, renk: '#3a2a22', cizgi: 0 });
    cizgi([-250, y + 70, 380, y + 70], 5, '#c8b898');
    if (tik[i] > 0) { const t = tik[i]; q.beginPath(); q.moveTo(-350, y - 8); q.lineTo(-350 + 30 * Math.min(1, t * 2), y + 24 * Math.min(1, t * 2)); if (t > 0.5) q.lineTo(-350 + 30 + 70 * (t - 0.5) * 2, y + 24 - 80 * (t - 0.5) * 2); q.lineWidth = 17; q.strokeStyle = '#2a9a5a'; q.lineCap = 'round'; q.stroke(); }
  }
  q.restore();
}
// ---------- telefon ----------
function telefon(x, y, k, yasak, vur) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-210, -330, 420, 660, 46), '#3a3a48', 10); sekil(rr(-186, -290, 372, 580, 24), '#f8f4ec', 6);
  yazi('ARKADAŞLARIM', 0, -250, { px: 34, renk: '#34507a', cizgi: 0 });
  const adlar = ['Ayşe', 'Elif', 'Burcu', 'Zeynep'], ren = ['#f4a8b8', '#9fc8f0', '#f6d070', '#a8d8a0'];
  adlar.forEach((a, i) => { const yy = -170 + i * 120; sekil(el(-120, yy, 36, 36), ren[i], 5); yazi(a, 30, yy, { px: 50, renk: '#3a2a22', cizgi: 0 }); cizgi([-150, yy + 56, 160, yy + 56], 3, '#d8d0c0'); });
  if (yasak > 0) { q.save(); q.translate(0, -20); q.scale(yasak, yasak); q.beginPath(); q.arc(0, 0, 190, 0, TAU); q.lineWidth = 36; q.strokeStyle = '#e83a3a'; q.stroke(); cizgi([-134, -134, 134, 134], 36, '#e83a3a'); q.restore(); }
  q.restore();
}
// ---------- kalabalık ----------
function kalabalik(n, vurgu) {
  const ren = ['#e8869a', '#7cb0e8', '#f2c24a', '#7cc47a', '#c490e8', '#ee9a5a'];
  const cols = 18; let k = 0;
  for (let r = 0; r < 9 && k < n; r++) for (let c = 0; c < cols && k < n; c++, k++) {
    const x = 46 + c * 58 + (r % 2) * 28, y = 150 + r * 96 + Math.sin(T * 3 + c * 0.7 + r) * 2 * vurgu;
    sekil(el(x, y, 17, 17), '#f2cca8', 4); sekil(() => { q.moveTo(x - 24, y + 70); q.quadraticCurveTo(x - 26, y + 22, x, y + 22); q.quadraticCurveTo(x + 26, y + 22, x + 24, y + 70); q.closePath(); }, ren[(c * 3 + r * 5) % 6], 4);
  }
}
// ---------- zaman ikonları ----------
function zamanIkon(tip, x, y, k, carpi) {
  q.save(); q.translate(x, y); q.scale(k, k);
  if (tip === 'gun') { sekil(rr(-110, -120, 220, 240, 16), '#fbf4e2', 8); sekil(rr(-110, -120, 220, 66, 16), '#e8506a', 8); yazi('1', 0, 20, { px: 150, renk: '#3a2a22', cizgi: 0 }); yazi('GÜN', 0, -86, { px: 40, renk: '#fff', cizgi: 0 }); }
  else if (tip === 'saat') { sekil(el(0, 0, 120, 120), '#fbf4e2', 9); cizgi([0, 0, 0, -78], 9); cizgi([0, 0, 52, 22], 9); sekil(el(0, 0, 10, 10), '#3a2a22', 4); yazi('SAAT', 0, 160, { px: 44, renk: '#fff', cizgi: 9 }); }
  else if (tip === 'dk') { sekil(rr(-16, -150, 32, 30, 6), '#8a8a94', 6); sekil(el(0, 0, 112, 112), '#fbf4e2', 9); cizgi([0, 0, 40, -60], 8, '#e8503e'); sekil(el(0, 0, 9, 9), '#3a2a22', 4); yazi('DAKİKA', 0, 160, { px: 44, renk: '#fff', cizgi: 9 }); }
  else { sekil(el(0, 0, 100, 100), '#fbf4e2', 9); const a = T * 6; cizgi([0, 0, Math.cos(a) * 80, Math.sin(a) * 80], 7, '#e8503e'); sekil(el(0, 0, 9, 9), '#3a2a22', 4); yazi('SANİYE', 0, 150, { px: 44, renk: '#fff', cizgi: 9 }); }
  if (carpi > 0) { const c = carpi; q.lineCap = 'round'; cizgi([-130, -130, -130 + 260 * Math.min(1, c * 2), -130 + 260 * Math.min(1, c * 2)], 24, '#e83a3a'); if (c > 0.5) cizgi([130, -130, 130 - 260 * (c - 0.5) * 2, -130 + 260 * (c - 0.5) * 2], 24, '#e83a3a'); }
  q.restore();
}
function sonsuz(t0) {   // kalplerle ∞
  const u = T - t0; for (let i = 0; i < 26; i++) {
    const a = mod(i / 26 * TAU + u * 1.2, TAU), d = 1 + Math.sin(a) * Math.sin(a), x = 540 + 360 * Math.cos(a) / d, y = 330 + 170 * Math.sin(a) * Math.cos(a) / d;
    kalp(x, y, 15 + (i % 3) * 3, i % 2 ? '#ff4a6a' : '#ff8aa8');
  }
}

const GOKR = [['#8fc7e8', '#f8ebc8'], ['#e08c78', '#f9d29a'], ['#1f2a56', '#5b5a8c']];
function gokFaz(f, yy = 1250) {
  const i = f < 0.5 ? 0 : 1, t = f < 0.5 ? f * 2 : (f - 0.5) * 2;
  gok(kar3(GOKR[i][0], GOKR[i + 1][0], t), kar3(GOKR[i][1], GOKR[i + 1][1], t), yy);
  if (f > 0.6) { q.fillStyle = `rgba(255,250,220,${Math.min(1, (f - 0.6) * 3)})`; for (let i = 0; i < 26; i++) { const x = (i * 197) % 1080, y = 60 + (i * 131) % 620; q.beginPath(); q.arc(x, y, 3 + (i % 3), 0, TAU); q.fill(); } }
}

// ================= ÇEKİMLER =================
const DIZ = 0.8;
const kamGenis = (s, dz = 0.03) => kam([540, 960, 0.92], [540, 970, 0.92 + dz], s.p);
const hatBalon = (s, fn, t0 = 0.3) => dusunce(560, 230, 500, 330, 690, 440, fn, geri((s.u - t0) / 0.3));
// 1 — "Ev alacaksın, üzerime yapacaksın illa."
CK.ev = (s) => {
  kamGenis(s);
  salonT();
  erk({ otur: DIZ, ifade: 'mutlu', bak: [1, 0], kolL: { h: [190, -520] }, elL: yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK'), basEgim: Math.sin(T * 1.6) * 0.02 });
  kiz({ ifade: 'kizgin', bak: [-1, 0.2], kolR: { h: [-150, -770 + Math.sin(T * 6) * 14] }, kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.04 });
  hatBalon(s, () => { q.fillStyle = '#cfe8f5'; q.fillRect(300, 60, 600, 400); kucukEv(480, 360, 1.15); tapuKagit(690, 270, 0.82); });
};
// 2 — "Araba alacaksın, benim üstüme olacak. Tamam mı? Söz. Söz."
CK.araba = (s) => {
  kamGenis(s);
  salonT();
  const ts = kz('söz'), ts2 = kz('söz', 1), soz = T > ts - 0.05;
  erk({ otur: DIZ, ifade: soz ? 'gurur' : 'mutlu', bak: [1, 0], kolL: soz ? { h: [40, -560] } : { h: [190, -520] }, elL: soz ? null : yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK'), zipla: soz ? Math.abs(Math.sin((T - ts) * 9)) * 3 : 0 });
  kiz({ ifade: T > kz('tamam') ? 'supheli' : 'kizgin', bak: [-1, 0.2], kolR: { h: [-150, -770] }, kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.04 });
  hatBalon(s, () => { q.fillStyle = '#cfe8f5'; q.fillRect(300, 60, 600, 400); araba(540, 400, 1.0, '#6aa8d8'); fiyonk(540, 235, 1.1); }, 0.15);
  etiket('SÖZ!', 300, 470, { t0: ts, px: 70, rot: -0.1 }); etiket('SÖZ!', 470, 400, { t0: ts2 + 0.05, px: 70, rot: 0.08 });
};
// 3 — "Annene bizzat bir kuruş verirsen"  (anne evi)
CK.kurus = (s) => {
  kam([540, 980, 0.98], [540, 985, 1.0], s.p);
  mutfak();
  const SS = 0.82, tv = kz('verirsen') - s.c.a, e = sl(s.u, 0.2, tv - 0.1), ver = s.u > tv - 0.1;
  kisi('ANNE2', { x: 190, y: GY, s: SS, ifade: ver ? 'mutlu' : 'normal', bak: [1, 0], kolL: ver ? { h: [200, -540] } : [0.12, 0.08], elL: ver ? () => altinKurus(0, -24, 20) : null, kolR: [0.12, 0.08] });
  kisi('ERKEK', { x: 520, y: GY, s: SS, ifade: ver ? 'mahcup' : 'mutlu', bak: [-1, 0], kolR: { h: [-200 * Math.min(1, e + 0.2), -540] }, elR: !ver ? () => altinKurus(0, -24, 20) : null, kolL: [0.12, 0.08] });
  kisi('KIZ', { x: 860, y: GY, s: SS, ifade: 'kizgin', bak: [-1, 0.2], kolR: KOL.kucak, kolL: KOL.kucak, agiz: ag('KIZ'), ikon: ver ? [['!', s.c.a + tv]] : null });
};
// 4 — "seni de anneni de mahvederim. Ben sana söyleyeyim."
CK.mahvet = (s) => {
  kam([520, 1030, 1.1], [520, 1030, 1.14], s.p);
  salonT();
  erk({ otur: DIZ, ifade: 'korku', ter: 1, bak: [1, 0], kolL: { h: [190, -520] }, elL: yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK'), titre: 0.25 });
  kiz({ ifade: 'kizgin', bak: [-1, 0.2], kolR: { h: [-150 + Math.sin(T * 9) * 20, -770] }, kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.05, ikon: [['!', s.c.a + 0.5]] });
};
// 5 — "Ben anan değilim, seni çekmem. Artı. Delisin, anan çeksin."
CK.cekmem = (s) => {
  kam([540, 970, 0.95], [540, 975, 0.97], s.p);
  parkYol();
  const tp = kz('anan', 1) - s.c.a, mv = sl(s.u, tp + 0.1, s.d), wx = 560 - 130 * mv, mx = 250 - 130 * mv, SS = 0.85;
  vagon(wx, GY, 0);
  kisi('ERKEK', { x: wx, y: GY - 62, s: 0.8, otur: 1, ifade: 'mahcup', bak: [1, 0], kolL: { h: [150, -500] }, elL: yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK') });
  ustte(() => vagonOn(wx, GY, -mv * 6));
  const yur = mv > 0.02 && mv < 0.999 ? T * 8 : null;
  kisi('ANNE2', { x: mx, y: GY, s: SS, yuru: yur, ifade: mv > 0 ? 'duz' : 'normal', bak: [-1, 0], kolR: { h: [-120, -430] }, kolL: [0.12, 0.08], egim: yur ? -0.05 : 0 });
  const ele = ik('ANNE2', mx, SS, mx - 120 * SS * 0.9, GY - 430 * SS * 0.9);
  ustte(() => cizgi([mx - 110 * SS, GY - 330 * SS, wx - 240, GY - 110], 8, '#8a6a42'));
  kiz({ x: 880, s: 0.95, ifade: 'kizgin', bak: [-1, 0.1], kolR: T < kz('anan', 1) ? { h: [-130, -560] } : { h: [-330, -620] }, kolL: T < kz('anan', 1) ? { h: [130, -560] } : { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.04 });
};
// 6 — "Ben sana söyleyeyim. Kabul ediyor musun? Kabul ediyorum."
CK.kabul = (s) => {
  kamGenis(s);
  salonT();
  const tk = kz('kabul', 1), on = T > tk;
  erk({ otur: DIZ, ifade: on ? 'mutlu' : 'normal', bak: [1, 0], kolL: { h: [190, -520] }, elL: yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK'), zipla: on ? Math.abs(Math.sin((T - tk) * 8)) * 3 : 0 });
  kiz({ ifade: 'supheli', bak: [-1, 0.2], kolR: { h: [-150, -770] }, kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.03 });
  ustte(() => { const g = geri((s.u - 0.25) / 0.3); if (g > 0) { q.save(); q.translate(540, 230); q.scale(g, g); q.translate(-540, -230); kredikagit(540, 230, 0.8, on ? geri((T - tk) / 0.2) : 0, 'SÖZLEŞME', 'KABUL', '#2a9a5a'); q.restore(); } });
};
// 7 — "Ayakta inecek misin? Evet. Damat! Tamam, o oldu."
CK.ayakta = (s) => {
  kamGenis(s);
  salonT();
  const te = kz('evet'), e = sl(T, te - 0.2, te + 0.5), td = kz('damat');
  erk({ otur: lerp(DIZ, 0, e), ifade: e > 0.5 ? 'gurur' : 'normal', bak: [1, 0], kolL: e < 0.5 ? { h: [190, -520] } : { h: [150, -480] }, elL: yuzukKutu, kolR: [0.12, 0.08], agiz: ag('ERKEK'), zipla: Math.sin(e * PI) * 14 });
  kiz({ ifade: T > kz('tamam') ? 'gurur' : 'supheli', bak: [-1, 0.2], kolR: T < kz('ayakta') + 0.6 ? { h: [-300, -600] } : [0.15, 0.1], kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.03 });
  sesYazi('DAMAT!', 540, 230, { t0: td, px: 120, rot: -0.06 });
  ustte(() => konfeti(td, 46));
};
// 8 — "Trabzon burması bizzat."
CK.burma = (s) => {
  kam([540, 960, 0.95], [540, 960, 1.0], s.p);
  kuyumcu();
  const tb = kz('trabzon') - 0.05, g = geri((T - tb) / 0.3);
  if (g > 0) burma(540, 880, 1.5 * g, 1);
  if (g > 0.6) { parilti(430, 800, 22, tb + 0.3); parilti(660, 840, 17, tb + 0.5); }
  erk({ x: 140, s: 0.88, ifade: 'sasir', bak: [1, 0], ter: 1, kolR: [0.12, 0.08], kolL: [0.12, 0.08] });
  kiz({ x: 940, s: 0.9, ifade: 'gurur', bak: [-1, 0.1], kolR: { h: [-330, -560] }, kolL: { h: [130, -400] }, agiz: ag('KIZ') });
};
// 9 — "Su yolu, beş taş, iki taş, üç yüzük hepsini. Buraya kadar altın altın."
CK.yuzuk = (s) => {
  kam([540, 960, 0.95], [540, 960, 1.0], s.p);
  kuyumcu();
  const pop = (t0) => geri((T - t0) / 0.3);
  const tS = kz('su') - 0.05, t5 = kz('beş') - 0.05, t2 = kz('iki') - 0.05, t3 = kz('üç') - 0.05, ta = kz('altın') - 0.05;
  burma(350, 900, 1.15, 1);
  if (pop(tS) > 0) suYolu(560, 690, 1.25 * pop(tS), 1);
  if (pop(t5) > 0) tasliYuzuk(500, 900, 5, 1.5 * pop(t5), 1);
  if (pop(t2) > 0) tasliYuzuk(630, 900, 2, 1.5 * pop(t2), 1);
  if (pop(t3) > 0) for (let i = 0; i < 3; i++) duzYuzuk(740 + i * 62, 920, 1.1 * pop(t3 + i * 0.12), 1);
  if (T > ta) { const v = (T - ta); for (let i = 0; i < 7; i++) { const a = i * 0.9 + v * 2; parilti(540 + Math.cos(a) * (180 + (i % 3) * 60), 820 + Math.sin(a) * 140, 16 + (i % 3) * 5, ta + i * 0.07); } }
  erk({ x: 140, s: 0.88, ifade: T > ta ? 'sasir' : 'korku', bak: [1, 0], ter: 1, kolR: [0.12, 0.08], kolL: [0.12, 0.08] });
  kiz({ x: 940, s: 0.9, ifade: 'gurur', bak: [-1, 0.1], kolR: { h: [-330, -560 + Math.sin(T * 5) * 14] }, kolL: { h: [130, -400] }, agiz: ag('KIZ') });
};
// 10 — "Ben karışmam yani. Hep kredi çek."
CK.kredi = (s) => {
  kam([540, 960, 0.95], [540, 965, 0.98], s.p);
  banka();
  const tc = kz('çek') - s.c.a, on = sl(s.u, tc + 0.1, tc + 0.35);
  kredikagit(540, 880, 0.9, on, 'KREDİ FORMU', 'ONAY', '#2a9a5a');
  erk({ x: 220, s: 0.92, ifade: 'korku', ter: 1, bak: [1, 0.2], kolR: [0.12, 0.08], kolL: { h: [190, -470 + Math.sin(T * 8) * 12] }, elL: () => { cizgi([0, 0, 30, -50], 7, '#2a4a8a'); } });
  kiz({ x: 860, s: 0.92, ifade: 'gurur', bak: [-1, 0.1], kolR: { h: [-170, -720] }, kolL: { h: [170, -720] }, agiz: ag('KIZ') });
};
// 11 — "Benim ederim 85 kiloyum, 85 kilo da altın isterim."
CK.kilo = (s) => {
  kam([540, 960, 0.95], [540, 965, 0.97], s.p);
  duvarZemin('#f6e6b8', '#d8b080');
  const a = 0.22 * (1 - sl(T, 25.0, 27.6)), nk = Math.min(6, Math.floor(sl(T, 25.0, 27.6) * 6.99));
  const p = terazi(a, nk);
  kiz({ x: p.lx, y: p.ly - 30, s: 0.62, ifade: 'gurur', bak: [1, 0], kolR: KOL.kucak, kolL: KOL.kucak, agiz: ag('KIZ') });
  etiket('85 KG', 540, 330, { t0: kz('85'), px: 76, rot: -0.04 });
  if (nk >= 6) parilti(p.rx, p.ry - 120, 26, 27.5);
};
// 12 — "Kusura bakma kardeşim, ben böyleyim. Tamam, canım benim. Damat!"
CK.boyleyim = (s) => {
  kamGenis(s);
  salonT();
  const tc = kz('tamam') - 0.05, td = kz('damat');
  erk({ ifade: T > tc ? 'mutlu' : 'mahcup', bak: [1, 0], kolR: T > tc ? { h: [-35, -560] } : [0.12, 0.08], kolL: T > tc ? { h: [35, -560] } : [0.12, 0.08], agiz: ag('ERKEK'), ikon: T > tc ? [['kalp', tc]] : null, egim: 0.02 });
  kiz({ ifade: 'gurur', bak: [-1, 0.1], kolR: { h: [-200, -520] }, kolL: { h: [200, -520] }, agiz: ag('KIZ'), basEgim: Math.sin(T * 2) * 0.03 });
  sesYazi('DAMAT!', 540, 230, { t0: td - 0.05, px: 110, rot: 0.06 });
  ustte(() => konfeti(td, 40));
};
// 13 — "Üç gelinlik, üç söz elbisesi,"
CK.gelinlik = (s) => {
  kam([540, 960, 0.95], [540, 960, 0.98], s.p);
  butik();
  const t1 = kz('üç') - 0.05, t2 = kz('söz') - 0.05, pop = (t0) => geri((T - t0) / 0.3);
  [[260, 0], [360, 0.1], [460, 0.2]].forEach(([x, d]) => { const g = pop(t1 + d); if (g > 0) elbise(x, 270, 0.85 * g, '#fffaf4'); });
  [[620, '#e8869a'], [720, '#7cb0e8'], [820, '#c490e8']].forEach(([x, c], i) => { const g = pop(t2 + i * 0.1); if (g > 0) elbise(x, 270, 0.85 * g, c, 0.9); });
  const nb = Math.floor(sl(T, t1, t2 + 0.8) * 3);
  kiz({ x: 150, s: 0.85, ifade: 'mutlu', bak: [1, 0], kolR: [0.12, 0.08], kolL: { h: [250, -640] }, agiz: ag('KIZ') });
  kisi('ERKEK', { x: 930, y: GY, s: 0.85, ifade: 'korku', ter: 1, bak: [-1, 0], kolR: [0.18, 0.12], kolL: [0.18, 0.12], elR: nb >= 1 ? alisverisPoseti : null, elL: nb >= 2 ? () => alisverisPoseti(0, '#9fc8f0') : null });
};
// 14 — "üç tane after party bekârlığa veda."
CK.parti = (s) => {
  kam([540, 960, 0.95], [540, 965, 0.98], s.p);
  parti();
  const z = Math.abs(Math.sin(T * 7)) * 10;
  kiz({ x: 400, s: 1.0, ifade: 'keyif', zipla: z, bak: [0, 0], kolR: { h: [-170, -820 + Math.sin(T * 7) * 40] }, kolL: { h: [170, -820 - Math.sin(T * 7) * 40] }, titre: 0.2 });
  kisi('ERKEK', { x: 820, y: GY, s: 0.88, ifade: 'korku', ter: 1, bak: [-1, 0], kolR: [0.18, 0.12], kolL: [0.18, 0.12], elR: alisverisPoseti, elL: () => alisverisPoseti(0, '#9fc8f0') });
  ustte(() => konfeti(s.c.a + 0.2, 30));
};
// 15 — "Otelde olacak mı üst katında?"
CK.otel = (s) => {
  kam([540, 800, 1.0], [540, 760, 1.08], s.p);
  const tu = kz('üst') - 0.05, isik = sl(T, tu, tu + 0.3);
  otel(isik);
  if (isik > 0) { parilti(250, 340, 20, tu + 0.1); parilti(850, 330, 16, tu + 0.25); }
  ustte(() => { const g = geri((T - kz('katında') + 0.1) / 0.3); etiket('ÜST KAT', 940, 330, { t0: kz('katında') - 0.1, px: 52, rot: -0.04 }); });
};
// 16 — "Düğün organizasyonu, kınası, her şey."
CK.salon = (s) => {
  kam([540, 980, 1.0], [540, 990, 1.04], s.p);
  dugunSalonu();
  const g = geri((T - kz('kınası') + 0.1) / 0.35);
  if (g > 0) kinaTepsi(540, 1300, 1.0, g);
  if (g > 0.6) { parilti(300, 1180, 20, kz('kınası')); parilti(790, 1190, 16, kz('kınası') + 0.2); }
};
// 17 — "Kız isteme, ağda zaten, nikâh, her şey olacak."
CK.liste = (s) => {
  kam([540, 960, 0.95], [540, 960, 0.97], s.p);
  liste([sl(T, kz('kız'), kz('kız') + 0.4), sl(T, kz('ağda'), kz('ağda') + 0.4), sl(T, kz('nik'), kz('nik') + 0.4)]);
};
// 18 — "Var mısın? Söz. Tamam o zaman, hadi."
CK.var = (s) => {
  kamGenis(s);
  salonT();
  const ts = kz('söz');
  erk({ ifade: T > ts ? 'gurur' : 'mutlu', bak: [1, 0], kolL: T > ts - 0.05 ? { h: [150, -800] } : [0.12, 0.08], kolR: [0.12, 0.08], agiz: ag('ERKEK') });
  kiz({ ifade: 'supheli', bak: [-1, 0.2], kolR: { h: [-150, -770] }, kolL: { h: [150, -400] }, agiz: ag('KIZ'), basEgim: -0.03 });
  etiket('SÖZ!', 330, 360, { t0: ts, px: 76, rot: -0.08 });
};
// 19 — "Söz veriyorum. Arkadaşlarımdan birini ararsan seni evde tokatlar geb***irim."
CK.arkadas = (s) => {
  kam([540, 960, 0.95], [540, 965, 0.98], s.p);
  duvarZemin('#e6ecf4', '#c8c0b0');
  const ty = kz('tokatlar') - 0.1, v = sl(T, ty, ty + 0.2);
  telefon(540, 760, 1.0, v > 0 ? geri((T - ty) / 0.25) : 0, 0);
  kisi('KIZ', { x: 170, y: GY, s: 0.88, ifade: 'kizgin', bak: [1, 0.1], kolL: { h: [250 + Math.sin(T * 9) * 18, -700] }, kolR: { h: [-110, -400] }, agiz: ag('KIZ') });
  kisi('ERKEK', { x: 910, y: GY, s: 0.88, ifade: T > ty ? 'korku' : 'mahcup', ter: T > ty ? 1 : 0, bak: [-1, 0], kolR: T > ty ? { h: [-130, -740] } : [0.12, 0.08], kolL: T > ty ? { h: [130, -740] } : [0.12, 0.08], agiz: ag('ERKEK') });
};
// 20 — "Tamam, 85 milyonun önünde söz veriyorum."
CK.milyon = (s) => {
  kam([540, 960, 0.95], [540, 960, 0.97], s.p);
  duvarZemin('#dfe6f2', '#bdb6a6', ZY);
  const tm = kz('85'), v = sl(T, tm, kz('milyonun') + 0.2);
  kalabalik(Math.floor(162 * Math.min(1, 0.25 + sl(s.u, 0, 1.6) * 0.75)), 1);
  const sayi = Math.floor(85000000 * v).toLocaleString('tr-TR');
  yazi(sayi, 540, 90, { px: 96, renk: '#fff', cizgi: 14 });
  kisi('ERKEK', { x: 540, y: GY, s: 0.95, ifade: 'gurur', bak: [0, 0], kolL: { h: [140, -820] }, kolR: { h: [-40, -560] }, agiz: ag('ERKEK') });
};
// 21 — "Damat! Tak."
CK.tak = (s) => {
  kamGenis(s);
  salonT();
  const tt = kz('tak'), td = kz('damat');
  erk({ x: 330, ifade: 'mutlu', bak: [1, 0], kolL: { h: [230, -500] }, kolR: [0.12, 0.08] });
  kiz({ x: 740, ifade: 'gurur', bak: [-1, 0.1], kolR: { h: [-130, -740] }, kolL: { h: [150, -400] }, agiz: ag('KIZ') });
  sesYazi('DAMAT!', 540, 230, { t0: td - 0.05, px: 110, rot: -0.06 });
  ustte(() => konfeti(td, 40));
  if (T > tt + 0.1) parilti(530, 800, 26, tt + 0.1);
  if (T > tt + 0.25) parilti(480, 760, 16, tt + 0.25);
};
// 22 — "Ben seni bir gün değil, bir saat değil, bir dakika değil, bir saniye değil,"
CK.sevgi = (s) => {
  kamGenis(s);
  salonT();
  const tg = kelAn('gün') ? kz('gün') : s.c.a, ts = kz('saat'), td = kz('dakika'), tn = kz('saniye');
  const dg = [kz('değil', 0), kz('değil', 1), kz('değil', 2), kz('değil', 3)];
  const e = sl(T, s.c.a + 0.1, s.c.a + 0.7);
  erk({ x: 300, otur: lerp(0, DIZ, e), ifade: 'mutlu', bak: [1, -0.1], kolL: { h: [190, -480] }, kolR: [0.12, 0.08], agiz: ag('ERKEK'), ikon: [['kalp', s.c.a + 0.5]] });
  kiz({ x: 760, ifade: 'mutlu', bak: [-1, 0], kolR: { h: [-60, -520] }, kolL: { h: [60, -520] }, basEgim: 0.04 });
  const lst = [['gun', tg, dg[0]], ['saat', ts, dg[1]], ['dk', td, dg[2]], ['sn', tn, dg[3]]];
  let akt = null; for (const l of lst) if (T >= l[1] - 0.05) akt = l;
  if (akt) ustte(() => { const g = geri((T - akt[1] + 0.05) / 0.3); zamanIkon(akt[0], 540, 190, 0.8 * g, sl(T, akt[2], akt[2] + 0.3)); });
};
// 23 — "Ben seni bir ömür seviyorum."
CK.omur = (s) => {
  kamGenis(s);
  salonT();
  ustte(() => { q.fillStyle = 'rgba(255,170,110,0.16)'; q.fillRect(-100, -100, 1300, 2200); });
  erk({ x: 300, otur: DIZ, ifade: 'mutlu', bak: [1, -0.1], kolL: { h: [190, -480] }, kolR: { h: [-35, -560] }, agiz: ag('ERKEK'), ikon: [['kalp', s.c.a]] });
  kiz({ x: 760, ifade: 'mutlu', bak: [-1, 0], kolR: { h: [-60, -520] }, kolL: { h: [60, -520] }, basEgim: 0.04 });
  ustte(() => sonsuz(s.c.a));
};
// 24 — "Benimle evlenir misin?"
CK.evlenir = (s) => {
  kam([535, 1040, 1.12], [535, 1035, 1.18], s.p);
  salonT();
  erk({ x: 330, otur: DIZ, ifade: 'mutlu', bak: [1, -0.1], kolL: { h: [220, -520] }, elL: yuzukKutu, kolR: { h: [-35, -560] }, agiz: ag('ERKEK') });
  kiz({ x: 740, ifade: 'sasir', bak: [-1, 0.1], kolR: { h: [-60, -520] }, kolL: { h: [60, -520] }, ikon: [['kalp', s.c.a + 0.3]] });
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
