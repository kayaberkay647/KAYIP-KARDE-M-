// TEYZE — sahneler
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
// ===== TEYZE: yardımcılar, mekânlar, sinek, kelebek =====
const GY = 1330, ZY = 1290, AX = 450, SZ = 1.3;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const teyze = (o = {}) => kisi('TEYZE', { x: AX, y: GY, s: SZ, otur: 1, ...tem(o) });
const elim = (wx, wy) => hedef(AX, GY, SZ * KAR.TEYZE.boy, wx, wy, 1);   // oturan teyzenin eli için dünya noktası
const HEMY = GY - 30 * SZ * KAR.TEYZE.boy, HEMX0 = AX - 175 * SZ * KAR.TEYZE.boy, HEMX1 = AX + 175 * SZ * KAR.TEYZE.boy;
const hx6 = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const kar3 = (a, b, t) => { const A = hx6(a), B = hx6(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const GOKR = [['#8fc7e8', '#f8ebc8'], ['#e08c78', '#f9d29a'], ['#1f2a56', '#5b5a8c']];
function gokFaz(f, yy = 1250) {   // 0 gündüz, 0.5 alacakaranlık, 1 gece
  const i = f < 0.5 ? 0 : 1, t = f < 0.5 ? f * 2 : (f - 0.5) * 2;
  gok(kar3(GOKR[i][0], GOKR[i + 1][0], t), kar3(GOKR[i][1], GOKR[i + 1][1], t), yy);
  if (f > 0.6) { q.fillStyle = `rgba(255,250,220,${Math.min(1, (f - 0.6) * 3)})`; for (let i = 0; i < 26; i++) { const x = (i * 197) % 1080, y = 60 + (i * 131) % 620; q.beginPath(); q.arc(x, y, 3 + (i % 3), 0, TAU); q.fill(); } }
}
function tepe(yy, genl, boy, renk, ph = 0, cizgili = true) {
  q.beginPath(); q.moveTo(-200, 2300);
  for (let x = -200; x <= 1300; x += 20) q.lineTo(x, yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)));
  q.lineTo(1300, 2300); q.closePath(); q.fillStyle = renk; q.fill();
  if (cizgili) { q.beginPath(); for (let x = -200; x <= 1300; x += 20) { const y = yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)); if (x === -200) q.moveTo(x, y); else q.lineTo(x, y); } q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
}
function selvi(x, y, k = 1, renk = '#3f6a4a') {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-9, -50, 18, 52, 4), '#6a4a30', 6);
  sekil(() => { q.moveTo(0, -470); q.bezierCurveTo(70, -330, 76, -110, 40, -34); q.lineTo(-40, -34); q.bezierCurveTo(-76, -110, -70, -330, 0, -470); q.closePath(); }, renk, 8);
  q.restore();
}
function tas(x, y, k = 1, renk = '#d9d1c2') {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-46, 0); q.lineTo(-46, -150); q.arc(0, -150, 46, PI, 0); q.lineTo(46, 0); q.closePath(); }, renk, 8);
  cizgi([-22, -150, 22, -150], 6, '#a89e8c'); cizgi([-22, -122, 22, -122], 6, '#a89e8c');
  q.restore();
}
function ruh(x, y, k = 1, a = 1) {   // sakin, parlak bir ışık / ruh
  q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = a;
  const g = q.createRadialGradient(0, 0, 10, 0, 0, 190); g.addColorStop(0, 'rgba(255,255,236,0.9)'); g.addColorStop(0.45, 'rgba(255,246,206,0.45)'); g.addColorStop(1, 'rgba(255,246,206,0)');
  q.fillStyle = g; q.beginPath(); q.arc(0, 0, 190, 0, TAU); q.fill();
  sekil(() => { q.moveTo(0, -60); q.bezierCurveTo(52, -60, 56, 20, 34, 58); q.quadraticCurveTo(14, 84, 0, 64); q.quadraticCurveTo(-14, 84, -34, 58); q.bezierCurveTo(-56, 20, -52, -60, 0, -60); q.closePath(); }, '#fffdf0', 6);
  for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 18, -10, 9, 0.15 * PI, 0.85 * PI); q.lineWidth = 5; q.strokeStyle = CIZ; q.stroke(); }
  q.beginPath(); q.arc(0, 18, 9, 0.1 * PI, 0.9 * PI); q.stroke();
  q.restore();
}
function sinek(x, y, k = 1, rot = 0, a = 1) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k); q.globalAlpha = a;
  const f = Math.sin(T * 70) * 0.35;
  for (const sx of [-1, 1]) { q.save(); q.translate(sx * 5, -2); q.rotate(sx * (0.9 + f)); sekil(el(0, -17, 9, 19), 'rgba(222,236,250,0.88)', 3); q.restore(); }
  for (const sx of [-1, 1]) { cizgi([sx * 6, 4, sx * 15, 12], 2.4); cizgi([sx * 7, 9, sx * 17, 18], 2.4); }
  sekil(el(0, 6, 10, 14), '#3d3844', 3);
  sekil(el(0, -11, 8, 8), '#2c2832', 3);
  sekil(el(-4.5, -13, 3, 3.6), '#d4503e', 1.5); sekil(el(4.5, -13, 3, 3.6), '#d4503e', 1.5);
  q.restore();
}
function kelebek(x, y, k = 1, rot = 0) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  const f = 0.3 + 0.7 * Math.abs(Math.sin(T * 8));
  for (const sx of [-1, 1]) {
    q.save(); q.scale(sx * f, 1);
    sekil(() => { q.moveTo(0, -4); q.bezierCurveTo(30, -64, 84, -52, 66, -6); q.bezierCurveTo(70, 10, 30, 10, 0, 0); q.closePath(); }, '#ee9a4c', 4);
    sekil(() => { q.moveTo(0, 2); q.bezierCurveTo(42, 6, 62, 40, 34, 54); q.bezierCurveTo(10, 58, 2, 30, 0, 2); q.closePath(); }, '#f6c85c', 4);
    sekil(el(42, -28, 9, 9), '#fffaf0', 0);
    q.restore();
  }
  sekil(el(0, 0, 5, 26), '#4a3a30', 3);
  cizgi([0, -24, -12, -46], 3); cizgi([0, -24, 12, -46], 3);
  q.restore();
}
function iz(yol, t0, n = 9, ara = 0.05, r = 4.5) {   // sineğin arkasındaki kesik çizgi/nokta izi
  for (let i = 1; i <= n; i++) { const tt = T - i * ara; if (tt < t0) break; const [x, y] = yol(tt); q.fillStyle = `rgba(110,80,60,${0.38 * (1 - i / (n + 1))})`; q.beginPath(); q.arc(x, y, r * (1 - i / (n + 2)), 0, TAU); q.fill(); }
}
function cicek(x, y, k, tip, renk) {
  q.save(); q.translate(x, y); q.scale(k, k);
  cizgi([0, 0, 0, -130], 9, '#4f8a4a');
  sekil(() => { q.moveTo(0, -50); q.quadraticCurveTo(46, -80, 60, -52); q.quadraticCurveTo(26, -34, 0, -50); q.closePath(); }, '#6aa65a', 5);
  q.translate(0, -140);
  if (tip === 'papatya') { for (let i = 0; i < 9; i++) { q.save(); q.rotate(i * TAU / 9); sekil(el(0, -30, 13, 26), '#fffdf4', 5); q.restore(); } sekil(el(0, 0, 18, 18), '#f2c23a', 5); }
  else if (tip === 'lale') { sekil(() => { q.moveTo(-34, -6); q.quadraticCurveTo(-40, 40, 0, 46); q.quadraticCurveTo(40, 40, 34, -6); q.lineTo(18, -42); q.lineTo(0, -12); q.lineTo(-18, -42); q.closePath(); }, renk || '#d8483c', 6); }
  else { for (let i = 0; i < 6; i++) { q.save(); q.rotate(i * TAU / 6); sekil(el(0, -26, 17, 22), renk || '#e8869a', 5); q.restore(); } sekil(el(0, 0, 15, 15), '#f6d070', 5); }
  q.restore();
}
function koku(x, y, a = 1) {   // yukarı çıkan dalgalı koku çizgileri
  q.save(); q.lineWidth = 6; q.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { const v = (T * 0.9 + i * 0.31) % 1; q.strokeStyle = `rgba(150,110,160,${0.55 * a * (1 - v)})`; q.beginPath(); for (let j = 0; j <= 10; j++) { const yy = y - v * 40 - j * 9, xx = x + i * 22 + Math.sin(j * 0.9 + T * 5) * 7; if (j === 0) q.moveTo(xx, yy); else q.lineTo(xx, yy); } q.stroke(); }
  q.restore();
}
// ---------- mekânlar ----------
function mezarlik() {
  gokFaz(0.42, 1180);
  q.fillStyle = 'rgba(255,244,210,0.8)'; q.beginPath(); q.arc(780, 940, 150, 0, TAU); q.fill();
  tepe(1040, 230, 150, '#b7a0a4', 0.8, false);
  tepe(1130, 170, 110, '#95889a', 2.4);
  tepe(1230, 250, 80, '#7f9470', 4.2);
  q.fillStyle = '#7f9470'; q.fillRect(-1200, 1240, 3480, 1400);
  cizgi([-1200, 1240, 2300, 1240], 8);
  for (const [x, y, k] of [[110, 1230, 1.15], [970, 1215, 1.0]]) selvi(x, y, k);
  for (const [x, y, k, c] of [[250, 1250, 0.8, '#d9d1c2'], [380, 1235, 0.7, '#cfc6b6'], [720, 1245, 0.75, '#d9d1c2'], [860, 1260, 0.85, '#cfc6b6']]) tas(x, y, k, c);
  // ana mezar: toprak höyük + taş + çiçek
  sekil(el(540, 1300, 190, 50), '#8d6a4a', 8); sekil(el(540, 1290, 150, 32), '#a47e58', 5);
  tas(540, 1262, 1.5, '#e0d8c8');
  for (const dx of [-110, 100]) { cizgi([540 + dx, 1310, 540 + dx, 1250], 5, '#4f8a4a'); sekil(el(540 + dx, 1244, 14, 14), '#e8869a', 4); }
}
function koyEvi(f = 0.4, pencereAcik = 1, gokte = null) {   // ön cepheden köy evi; pencere (710,1000)
  gokFaz(f, ZY); if (gokte) gokte();
  tepe(1000, 240, 160, '#b9a89a', 1.1, false); tepe(1120, 190, 100, '#9db07a', 3.1);
  q.fillStyle = '#8fa86c'; q.fillRect(-1200, 1230, 3480, 1500);
  cizgi([-1200, 1230, 2300, 1230], 8);
  q.fillStyle = '#cdb286'; q.beginPath(); q.moveTo(380, 1290); q.lineTo(520, 1290); q.lineTo(700, 1930); q.lineTo(120, 1930); q.closePath(); q.fill();
  // ev
  sekil(rr(230, 760, 660, 540, 6), '#f0e2c4', 8);
  q.strokeStyle = 'rgba(140,110,80,0.25)'; q.lineWidth = 4; for (let y = 830; y < 1290; y += 70) { q.beginPath(); q.moveTo(232, y); q.lineTo(888, y); q.stroke(); }
  sekil(() => { q.moveTo(170, 780); q.lineTo(950, 780); q.lineTo(820, 540); q.lineTo(300, 540); q.closePath(); }, '#c66a4e', 8);
  q.strokeStyle = 'rgba(80,30,20,0.3)'; q.lineWidth = 5; for (let i = 1; i < 4; i++) { const y = 540 + i * 60; q.beginPath(); q.moveTo(300 - (y - 540) * 0.54, y); q.lineTo(820 + (y - 540) * 0.54, y); q.stroke(); }
  sekil(rr(640, 440, 70, 120, 4), '#a8a29a', 7);
  // kapı
  sekil(rr(330, 940, 150, 350, 10), '#9a6a40', 8); sekil(el(450, 1120, 9, 9), '#f0c050', 4);
  // pencere
  const ik = pencereAcik ? (f > 0.35 ? '#ffe48a' : '#bcd8e8') : '#bcd8e8';
  if (f > 0.35 && pencereAcik) { const g = q.createRadialGradient(710, 1000, 40, 710, 1000, 330); g.addColorStop(0, 'rgba(255,226,140,0.5)'); g.addColorStop(1, 'rgba(255,226,140,0)'); q.fillStyle = g; q.beginPath(); q.arc(710, 1000, 330, 0, TAU); q.fill(); }
  sekil(rr(616, 896, 188, 212, 8), '#8a5a38', 8); q.fillStyle = ik; q.fillRect(628, 908, 164, 188);
  cizgi([710, 908, 710, 1096], 6, '#8a5a38'); cizgi([628, 1002, 792, 1002], 6, '#8a5a38');
  sekil(rr(596, 1108, 228, 30, 6), '#7a4a2e', 7);
  for (const [dx, c] of [[-70, '#e8869a'], [-24, '#f2c23a'], [26, '#d8483c'], [72, '#e8869a']]) { sekil(el(710 + dx, 1100, 14, 18), c, 4); }
  // çit + ağaç
  agac(90, 1290, 1.05, '#6a9a5a');
  for (let x = -60; x < 1200; x += 74) { sekil(rr(x, 1196, 30, 130, 6), '#e8d9b4', 6); }
  cizgi([-100, 1236, 1200, 1236], 8, '#b89868'); cizgi([-100, 1286, 1200, 1286], 8, '#b89868');
}
function yolArka() {
  gokFaz(0.1, 1200);
  tepe(1010, 270, 150, '#b0bd8c', 1.0, false); tepe(1130, 190, 110, '#96a974', 3.0);
  q.fillStyle = '#8ea86a'; q.fillRect(-1200, 1190, 3480, 60); cizgi([-1200, 1190, 2300, 1190], 7);
  zeminSerit('#cdb085', 1250);
  for (let x = -1500; x < 2600; x += 760) agac(x, 1200, 1.0, '#6f9a5a');
  for (let x = -1400; x < 2600; x += 170) cizgi([x, 1060, x, 1200], 9, '#8a6a46');
  cizgi([-1500, 1090, 2800, 1090], 8, '#8a6a46'); cizgi([-1500, 1140, 2800, 1140], 8, '#8a6a46');
  q.fillStyle = 'rgba(120,90,60,0.28)'; for (let x = -1500; x < 2600; x += 230) { q.beginPath(); q.ellipse(x, 1340 + (x % 3) * 50, 26, 10, 0, 0, TAU); q.fill(); q.beginPath(); q.ellipse(x + 90, 1480 + (x % 2) * 60, 20, 8, 0, 0, TAU); q.fill(); }
}
function tabut(cx, y, w = 640, bob = 0) {
  q.save(); q.translate(cx, y + bob);
  sekil(rr(-w / 2, -50, w, 112, 12), '#4e7a5a', 8);
  sekil(rr(-w / 2 - 20, -76, w + 40, 34, 10), '#3e6a4c', 8);
  for (let i = 0; i < 18; i++) cizgi([-w / 2 - 12 + i * (w + 24) / 17, -44, -w / 2 - 12 + i * (w + 24) / 17, -10], 4, '#e0c070');
  cizgi([-w / 2 + 6, 24, w / 2 - 6, 24], 7, '#e0c070');
  q.restore();
}
function mendil(sag) { sekil(() => { q.moveTo(-18, -4); q.lineTo(14, -22); q.lineTo(26, 10); q.lineTo(-8, 22); q.closePath(); }, '#fbf7ee', 5); }
function salon(isik = 1) {
  q.fillStyle = '#ecd2ac'; q.fillRect(-1200, -800, 3480, ZY + 800);
  q.fillStyle = 'rgba(255,255,255,0.2)'; for (let x = -1200; x < 2300; x += 130) q.fillRect(x, -800, 62, ZY + 800);
  // pencere (sol) + gece manzarası
  q.save(); q.beginPath(); q.rect(70, 270, 230, 340); q.clip(); gokFaz(0.92, 700); q.fillStyle = 'rgba(255,250,222,0.95)'; q.beginPath(); q.arc(220, 360, 30, 0, TAU); q.fill(); tepe(560, 120, 60, '#3a3f66', 1.0, false); q.restore();
  q.lineWidth = 9; q.strokeStyle = CIZ; q.strokeRect(70, 270, 230, 340); sekil(rr(52, 606, 266, 26, 6), '#b08658', 7);
  cizgi([185, 270, 185, 610], 6); cizgi([70, 440, 300, 440], 6);
  for (const [x, w] of [[24, 76], [276, 76]]) sekil(rr(x, 250, w, 380, 14), '#d27a6a', 8);
  // zemin
  q.fillStyle = '#b98a5c'; q.fillRect(-1200, ZY, 3480, 1500); cizgi([-1200, ZY, 2300, ZY], 8);
  q.fillStyle = '#c8a176'; q.fillRect(-1200, ZY - 44, 3480, 44); cizgi([-1200, ZY - 44, 2300, ZY - 44], 5);
  q.strokeStyle = 'rgba(80,50,30,0.2)'; q.lineWidth = 4; for (let y = ZY + 80; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  // lamba ışığı
  if (isik) { const g = q.createRadialGradient(950, 900, 30, 950, 900, 480); g.addColorStop(0, 'rgba(255,226,150,0.42)'); g.addColorStop(1, 'rgba(255,226,150,0)'); q.fillStyle = g; q.fillRect(300, 300, 1000, 1000); }
  // koltuk (arka)
  sekil(rr(60, 650, 780, 590, 60), '#5d8a84', 9);
  sekil(rr(36, 870, 120, 400, 34), '#4f7a74', 9); sekil(rr(744, 870, 120, 400, 34), '#4f7a74', 9);
  sekil(rr(110, 1150, 680, 110, 30), '#6a9a92', 8);
  for (const [x, y, c] of [[190, 800, '#d9a441'], [700, 810, '#c97f77']]) { q.save(); q.translate(x, y); q.rotate(x < 450 ? -0.12 : 0.12); sekil(rr(-60, -60, 120, 120, 26), c, 7); q.restore(); }
  for (const x of [90, 810]) sekil(rr(x - 20, 1250, 40, 46, 6), '#7a5a3a', 6);
  // foto çerçeve (ölen kocanın siyah kurdeleli portresi)
  cerceve(870, 540, 150, 200, '#8a5a38', () => { q.fillStyle = '#e6d6b8'; q.fillRect(790, 430, 160, 220); minyon(870, 530, 1.3, 'koyBaba'); });
  sekil(() => { q.moveTo(955, 424); q.lineTo(995, 424); q.lineTo(955, 464); q.closePath(); }, '#2a2a30', 5);
  // yan sehpa + lamba + çay
  sekil(rr(880, 1040, 130, 18, 6), '#8a5a38', 7); cizgi([945, 1058, 945, 1290], 14, '#8a5a38'); sekil(el(945, 1290, 60, 14), '#7a4a2e', 6);
  sekil(rr(912, 1000, 66, 44, 4), '#f6e6c8', 0); caybardak(905, 1044, 0.8);
  cizgi([990, 1040, 990, 900], 9, '#6a4a32'); sekil(() => { q.moveTo(944, 900); q.lineTo(1036, 900); q.lineTo(1014, 810); q.lineTo(966, 810); q.closePath(); }, '#f6d98a', 7);
}
// ---------- çayır (kesme sahnesi) ----------
const FL = [[90, 1225, 0.75, 'papatya'], [290, 1240, 0.8, 'lale', '#d8483c'], [480, 1220, 0.75, 'gul', '#e8869a'], [690, 1245, 0.8, 'papatya'], [880, 1228, 0.75, 'lale', '#e8a03c'], [1010, 1250, 0.8, 'gul', '#e8869a'],
  [170, 1340, 1.15, 'gul', '#f2b05a'], [380, 1360, 1.2, 'papatya'], [590, 1335, 1.15, 'lale', '#d8483c'], [800, 1365, 1.25, 'gul', '#e8869a'], [990, 1345, 1.15, 'papatya'],
  [60, 1520, 1.7, 'lale', '#d8483c'], [290, 1560, 1.8, 'papatya'], [520, 1530, 1.7, 'gul', '#e8869a'], [760, 1570, 1.85, 'lale', '#e8a03c'], [980, 1540, 1.75, 'papatya']];
const cicekUcu = (i) => [FL[i][0], FL[i][1] - 150 * FL[i][2]];
function cayir(f, p) {
  gokFaz(f, 1230);
  const gx = lerp(250, 900, p), gy = lerp(520, 1060, Math.pow(p, 1.6));
  q.fillStyle = 'rgba(255,236,170,0.35)'; q.beginPath(); q.arc(gx, gy, 130, 0, TAU); q.fill(); sekil(el(gx, gy, 72, 72), '#ffe07a', 7);
  tepe(1040, 260, 140, '#a8c080', 0.6, false); tepe(1150, 190, 100, '#8fb06a', 2.2);
  q.fillStyle = '#86b062'; q.fillRect(-1200, 1235, 3480, 1500); cizgi([-1200, 1235, 2300, 1235], 8);
  for (const [x, y, k, t, r] of FL.slice().sort((a, b) => a[1] - b[1])) cicek(x, y, k, t, r);
}
function gez2(u, liste, dur, bekle = 0.5) {   // sinek çiçekten çiçeğe konar
  const n = liste.length, k = Math.max(0, Math.min(0.9999, u / dur)) * n, i = Math.floor(k), ph = k - i;
  const a = i === 0 ? [-80, 640] : cicekUcu(liste[i - 1]), b = cicekUcu(liste[i]), e = sl(ph, 0, bekle);
  return { x: lerp(a[0], b[0], e) + Math.sin(u * 8) * 8, y: lerp(a[1], b[1], e) - Math.sin(e * PI) * 90 + Math.sin(u * 11) * 6, kondu: ph > bekle, hedef: b, yon: b[0] >= a[0] ? 1 : -1, e };
}

// ================= ÇEKİMLER =================
const kelAn = (on) => { for (const w of ZAMAN.kelime) if (w.k.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '').startsWith(on)) return w.a; return 0; };
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
// 1 — "Önceden ölen kişinin ruhu"
CK.mezar = (s) => {
  kam([540, 1000, 1.0], [540, 950, 1.0], s.p);
  mezarlik();
  const u = s.u, e = sl(u, 0.2, s.d + 0.3);
  const xx = 540 + Math.sin(u * 2.4) * 80 * sl(u, 0.4, 1.4), yy = lerp(1190, 620, e);
  ruh(xx, yy, lerp(0.8, 1.35, sl(u, 0.2, 1.4)), sl(u, 0.1, 0.7));
  parilti(xx + 150, yy - 80, 26, s.c.a + 0.7); parilti(xx - 160, yy + 30, 20, s.c.a + 1.1);
};
// 2 — "evi sinek olarak, kelebek olarak ziyaret edermiş derler."
CK.ev = (s) => {
  kam([540, 960, 1.0], [575, 975, 1.06], s.p);
  koyEvi(0.42);
  const t1 = kz('sinek') - s.c.a - 0.4, t2 = kz('kelebek') - s.c.a - 0.4;
  const y1 = (t) => { const u = t - s.c.a, e = sl(u, t1, t1 + 1.2); return [lerp(-120, 640, e) + Math.sin(u * 9) * 20 * (1 - e) + Math.sin(u * 5) * 26 * e, lerp(460, 940, e) + Math.sin(u * 6) * 40 * (1 - e) + Math.cos(u * 4.4) * 20 * e]; };
  const y2 = (t) => { const u = t - s.c.a, e = sl(u, t2, t2 + 1.2); return [lerp(1220, 830, e) + Math.sin(u * 4) * 26 * (1 - e) + Math.cos(u * 3) * 24 * e, lerp(520, 880, e) + Math.sin(u * 3.2) * 50 * (1 - e) + Math.sin(u * 3.6) * 22 * e]; };
  if (T - s.c.a > t1) { iz((t) => y1(t), s.c.a + t1, 8); const [x, y] = y1(T), [xa, ya] = y1(T - 0.03); sinek(x, y, 2.6, Math.atan2(y - ya, x - xa) + PI / 2); }
  if (T - s.c.a > t2) { const [x, y] = y2(T); kelebek(x, y, 0.95, Math.sin((T - s.c.a) * 3) * 0.25); }
};
// 3 — "Teyzemin biri kocayı uğurluyor."
CK.cenaze = (s) => {
  const Xc = lerp(560, 940, s.p);
  kam([Xc - 110, 1020, 0.97], [Xc - 110, 1020, 0.97], 0);
  yolArka();
  const bob = Math.abs(Math.sin(T * 9)) * -6;
  ustte(() => tabut(Xc, 815, 680, bob));
  const yur = (ad, x, sc, o = {}) => kisi(ad, { x, y: GY, s: sc, yuru: T * 9, ...tem(o) });
  yur('CN1', Xc - 130, 0.92, { ifade: 'uzgun', kolR: [0.12, 0.08], kolL: [0.12, 0.08], zipla: Math.abs(Math.sin(T * 9)) * 4 });
  yur('CN2', Xc + 130, 0.92, { ifade: 'uzgun', kolR: [0.12, 0.08], kolL: [0.12, 0.08], zipla: Math.abs(Math.sin(T * 9)) * 4 });
  yur('TEYZEK', Xc - 440, 0.95, { ifade: 'uzgun', gozyasi: true, kolR: { h: [-22, -742] }, elR: mendil, kolL: [0.15, 0.1], basEgim: 0.05, bak: [0.6, 0.3] });
};
// 4 — "Aradan bir zaman geçiyor."
CK.zaman = (s) => {
  kam([540, 960, 1.0], [540, 960, 1.04], s.p);
  const phi = PI * (0.5 - 1.1 * s.p), elev = Math.sin(phi), f = klm((0.30 - elev) / 0.55, 0, 1);
  koyEvi(f, 1, () => {
    const gx = 540 + 560 * Math.cos(phi), gy = 1150 - 800 * elev;
    q.fillStyle = 'rgba(255,236,170,0.35)'; q.beginPath(); q.arc(gx, gy, 110, 0, TAU); q.fill(); sekil(el(gx, gy, 66, 66), '#ffe07a', 7);
    const mp = phi + PI, mx = 540 + 560 * Math.cos(mp), my = 1150 - 800 * Math.sin(mp);
    sekil(el(mx, my, 48, 48), '#f6f2e0', 6); q.fillStyle = 'rgba(160,160,150,0.4)'; q.beginPath(); q.arc(mx - 14, my - 8, 9, 0, TAU); q.arc(mx + 12, my + 12, 7, 0, TAU); q.fill();
    bulut(((T * 150) % 1500) - 300, 360, 1.1); bulut(((T * 110 + 700) % 1500) - 300, 560, 0.8);
  });
};
// 5 — "Evde bacaklar ayrılmış otururken"
CK.oturma = (s) => {
  kam([540, 1040, 1.0], [535, 1060, 1.08], s.p);
  salon();
  teyze({ ifade: 'normal', bak: [0.3, 0.1], kolR: elim(AX - 92, 1112), kolL: elim(AX + 92, 1112), basEgim: Math.sin(T * 1.3) * 0.02 });
};
// 6 — "sineğin biri dolanıyor, dolanıyor, dolanıyor,"
CK.dolan = (s) => {
  kam([540, 1020, 0.98], [540, 1020, 1.0], s.p);
  salon();
  const t0 = 0.25, w = 11.6;
  const yol = (t) => { const u = t - s.c.a, e = sl(u, 0, 0.6), th = (u - t0) * w; return [AX + 30 + Math.cos(th) * lerp(560, 330, e), 820 + Math.sin(th) * lerp(380, 270, e)]; };
  const th = (T - s.c.a - t0) * w, [fx, fy] = yol(T), [xa, ya] = yol(T - 0.03);
  const arka = false, k = 2.0 + 0.7 * (0.5 + 0.5 * Math.sin(th)), rot = Math.atan2(fy - ya, fx - xa) + PI / 2;
  const cizF = () => { iz(yol, s.c.a, 9); sinek(fx, fy, k, rot); };
  if (arka) cizF(); else ustte(cizF);
  teyze({ ifade: 'normal', bak: [klm((fx - AX) / 260, -1, 1), klm((fy - 534) / 260, -1, 1)], basEgim: klm((fx - AX) / 2600, -0.1, 0.1), kolR: elim(AX - 92, 1112), kolL: elim(AX + 92, 1112) });
};
// 7 — "eteğin altından içeri giriyor."
CK.giriyor = (s) => {
  kam([450, 1060, 1.12], [450, 1060, 1.12], 0);
  salon();
  const tg = kz('giriyor') - s.c.a - 0.55, u = s.u;
  const e1 = sl(u, 0, tg), e2 = sl(u, tg, tg + 0.5);
  let fx = lerp(1000, HEMX1 + 40, e1) + Math.sin(u * 9) * 22 * (1 - e1), fy = lerp(820, HEMY + 6, e1) + Math.sin(u * 6) * 30 * (1 - e1);
  fx = lerp(fx, AX + 70, e2); fy = lerp(fy, HEMY - 40, sl(e2, 0.4, 1));
  const kk = lerp(2.6, 0.9, e2), al = 1 - sl(e2, 0.5, 1);
  if (al > 0) sinek(fx, fy, kk, lerp(PI / 2 + 0.3, PI / 2 + 1.1, e1), al);
  const sasir = u > tg + 0.3;
  teyze({ ifade: sasir ? 'sasir' : 'normal', bak: sasir ? [0, 1] : [klm((fx - AX) / 300, -1, 1), klm((fy - 534) / 300, -1, 1)], basEgim: sasir ? 0.06 : 0, kolR: elim(AX - 92, 1112), kolL: elim(AX + 92, 1112), ikon: sasir ? [['!', s.c.a + tg + 0.3]] : null });
};
// 8 — "Teyzem şöyle aşağıya bakıyor."
CK.bakiyor = (s) => {
  kam([480, 1070, 1.08], [470, 1085, 1.18], s.p);
  salon();
  const u = s.u, tb = kz('şöyle') - s.c.a + 0.2;
  sinek(HEMX0 - 4 + Math.sin(T * 8) * 4, HEMY - 6 + Math.sin(T * 12) * 6, 2.2, -PI / 2 + 0.5 + Math.sin(T * 6) * 0.3);
  teyze({ ifade: u > tb + 0.4 ? 'supheli' : 'normal', bak: u > tb ? [-0.4, 1] : [0, 0], basEgim: 0.1 * sl(u, tb, tb + 0.4), kolR: elim(AX - 92, 1112), kolL: elim(AX + 92, 1112), ikon: u > tb + 0.7 ? [['?', s.c.a + tb + 0.7]] : null });
};
// 9 — "Akşama kadar,"   (çayıra kesme: güneş batarken sinek çiçekten çiçeğe)
CK.aksam = (s) => {
  kam([540, 1235, 1.0], [540, 1250, 1.04], s.p);
  cayir(0.5 * s.p, s.p);
  const g = gez2(s.u, [2, 8, 4, 13, 9], s.d - 0.1);
  if (g.kondu) koku(g.hedef[0], g.hedef[1] + 30, 1);
  sinek(g.x, g.y, 2.6, g.kondu ? Math.sin(T * 5) * 0.2 : g.yon * 0.7);
};
// 10 — "onca çiçek kokluyorsun da şunun"
CK.cicek = (s) => {
  kam([520, 1420, 1.15], [520, 1410, 1.25], s.p);
  cayir(0.5, 1);
  const g = gez2(s.u, [12, 13, 14], s.d - 0.05, 0.45);
  if (g.kondu) koku(g.hedef[0], g.hedef[1] + 30, 1);
  sinek(g.x, g.y, 2.6, g.kondu ? Math.sin(T * 5) * 0.2 : g.yon * 0.7);
};
// 11 — "kokusundan vazgeçmiyorsun."
CK.isaret = (s) => {
  kam([520, 1050, 1.06], [500, 1070, 1.12], s.p);
  salon();
  sinek(HEMX0 - 4 + Math.sin(T * 8) * 4, HEMY - 6 + Math.sin(T * 12) * 6, 2.2, -PI / 2 + 0.5 + Math.sin(T * 5) * 0.2);
  teyze({ ifade: 'supheli', agiz: ag('TEYZE'), bak: [-0.5, 1], basEgim: 0.07, kolR: elim(HEMX0 + 30 + Math.sin(T * 3) * 4, 1250), kolL: elim(AX + 196, 1090) });
};
// 12 — "Sağken bilecektin bunun kıymetini."
CK.sagken = (s) => {
  kam([520, 1050, 1.08], [540, 1040, 1.02], s.p);
  salon();
  const tA = kelAn('kıymetini') + 0.05, e = sl(T, tA, tA + 0.8);
  if (e <= 0) sinek(HEMX0 - 4 + Math.sin(T * 8) * 4, HEMY - 6 + Math.sin(T * 12) * 6, 2.2, -PI / 2 + 0.5);
  else { const yol = (t) => { const ee = sl(t, tA, tA + 0.8); return [lerp(HEMX0 - 4, 870, ee), lerp(HEMY - 6, 426, ee) - Math.sin(ee * PI) * 160]; }; const [fx, fy] = yol(T), [xa, ya] = yol(T - 0.03); ustte(() => { iz(yol, tA, 8); sinek(fx, fy, 2.4, Math.atan2(fy - ya, fx - xa) + PI / 2); }); }
  const wag = Math.sin(T * 9) * 24;
  teyze({ ifade: 'duz', agiz: ag('TEYZE'), bak: [-0.4, 0.9], basEgim: 0.05, kolR: elim(HEMX0 + 70 + wag, 1190 + Math.abs(wag) * 0.3), kolL: elim(AX + 196, 1090), titre: 0 });
};
// 13 — "diyor."
CK.son = (s) => {
  kam([540, 1010, 1.0], [540, 1000, 1.0], s.p);
  salon();
  const tA = kelAn('kıymetini') + 0.05, e = sl(T, tA, tA + 0.8);
  const yol = (t) => { const ee = sl(t, tA, tA + 0.8); return [lerp(HEMX0 - 4, 870, ee), lerp(HEMY - 6, 426, ee) - Math.sin(ee * PI) * 160]; };
  const [fx, fy] = yol(T), [xa, ya] = yol(T - 0.03);
  ustte(() => { if (e < 1) iz(yol, tA, 8); sinek(fx, fy, 2.4, e < 1 ? Math.atan2(fy - ya, fx - xa) + PI / 2 : 0.15); });
  teyze({ ifade: 'gurur', bak: [0.2, 0], kolR: KOL.kucak, kolL: KOL.kucak, basEgim: -0.03 });
  if (e >= 1) parilti(780, 500, 18, T - 0.1);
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
