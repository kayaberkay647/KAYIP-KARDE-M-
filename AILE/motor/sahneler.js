// AILE — sahneler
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
// ---------- ortak arka planlar ----------
function duvarZemin(duvar, zemin, yz = ZY) {
  q.fillStyle = duvar; q.fillRect(-1200, -800, 3480, yz + 800);
  q.fillStyle = zemin; q.fillRect(-1200, yz, 3480, 1500); cizgi([-1200, yz, 2300, yz], 8);
  q.strokeStyle = 'rgba(80,50,30,0.14)'; q.lineWidth = 4; for (let y = yz + 90; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function tepe(yy, genl, boy, renk, ph = 0, cizgili = true) {
  q.beginPath(); q.moveTo(-200, 2300);
  for (let x = -200; x <= 1300; x += 20) q.lineTo(x, yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)));
  q.lineTo(1300, 2300); q.closePath(); q.fillStyle = renk; q.fill();
  if (cizgili) { q.beginPath(); for (let x = -200; x <= 1300; x += 20) { const y = yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)); if (x === -200) q.moveTo(x, y); else q.lineTo(x, y); } q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
}
// ===== ortak yardımcılar (v18) =====
const GY = 1330, ZY = 1290;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
const SW = (i) => Math.sin(T * 1.6 + i) * 0.015;
const camK = (s, a = 0.97, b = 1.03, cy = 960, cx = 540) => kam([cx, cy, a], [cx, cy, b], s.p);
const kk = (ad, o = {}) => kisi(ad, { y: GY, s: 1.0, ...tem(o) });
function yatak(cx, gen = 600) {
  const x0 = cx - gen / 2;
  sekil(rr(x0, 790, gen, 360, 36), '#8a5a3a', 8);
  sekil(rr(x0, 1100, gen, 190, 22), '#9a6a46', 8);
  sekil(rr(x0 + 22, 1050, gen - 44, 120, 40), '#f4ecde', 7);
  sekil(rr(x0 + 40, 950, 210, 110, 46), '#fff', 7);
  sekil(rr(x0 + 22, 1140, gen - 44, 140, 26), '#8fa9c4', 7);
  q.save(); q.beginPath(); q.roundRect(x0 + 22, 1140, gen - 44, 140, 26); q.clip(); q.strokeStyle = 'rgba(255,255,255,0.35)'; q.lineWidth = 10;
  for (let i = -2; i < 12; i++) { q.beginPath(); q.moveTo(x0 + i * 70, 1140); q.lineTo(x0 + i * 70 + 60, 1280); q.stroke(); } q.restore();
}
function battaniye(px, cy, s, titre = 0, renk = '#c9805a', genis = 1) {
  const x = px + gur(T * 2.6, px) * titre * 9;
  q.save(); q.translate(x, cy); q.scale(s * genis, s);
  const g = () => { q.moveTo(-76, -6); q.quadraticCurveTo(-216, 6, -204, 130); q.quadraticCurveTo(-222, 290, -186, 350); q.lineTo(186, 350); q.quadraticCurveTo(222, 290, 204, 130); q.quadraticCurveTo(216, 6, 76, -6); q.quadraticCurveTo(0, 44, -76, -6); q.closePath(); };
  sekil(g, renk, 8);
  q.save(); q.beginPath(); g(); q.clip(); q.fillStyle = 'rgba(255,255,255,0.25)'; for (let yy = 60; yy < 360; yy += 70) q.fillRect(-240, yy, 480, 22);
  q.fillStyle = 'rgba(0,0,0,0.1)'; for (let xx = -200; xx < 240; xx += 80) q.fillRect(xx, 0, 22, 360); q.restore();
  q.beginPath(); g(); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  for (const sx of [-1, 1]) sekil(el(sx * 56, 150 + sx * 8, 34, 32), '#e4ac86', 7);
  q.restore();
}
function olcer(x, y, w, v, etk) {
  const tas = v >= 1 ? Math.sin(T * 30) * 5 : 0;
  q.save(); q.translate(x + tas, y);
  sekil(rr(-w / 2, -40, w, 80, 40), '#f4f1ea', 8);
  q.save(); q.beginPath(); q.roundRect(-w / 2 + 6, -34, w - 12, 68, 34); q.clip(); q.fillStyle = v >= 1 ? '#e8503a' : '#e8a43a'; q.fillRect(-w / 2, -40, w * klm(v, 0, 1), 80); q.restore();
  q.beginPath(); q.roundRect(-w / 2, -40, w, 80, 40); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  yazi(etk, 0, 4, { px: 48, renk: '#fff', cizgi: 9 });
  q.restore();
}
function onay(x, y, k, t0) { const g = geri((T - t0) / 0.3); if (g <= 0) return; q.save(); q.translate(x, y); q.scale(g * k, g * k); sekil(el(0, 0, 44, 44), '#5ab87a', 7); q.beginPath(); q.moveTo(-18, 2); q.lineTo(-4, 16); q.lineTo(20, -14); q.lineWidth = 11; q.strokeStyle = '#fff'; q.lineCap = 'round'; q.stroke(); q.restore(); }
function nefesBulut(p, k = 1) {
  const [bx, by, br] = basKonum(p);
  for (let i = 0; i < 3; i++) { const v = mod(T * 0.55 + i / 3, 1), r = (12 + v * 26) * k; q.globalAlpha = (1 - v) * 0.9; sekil(el(bx + 40 + v * 90 * k, by + br * 0.6 - v * 40, r * 1.2, r), 'rgba(255,255,255,0.9)', 0); q.lineWidth = 3; q.strokeStyle = 'rgba(120,150,175,0.55)'; q.stroke(); q.globalAlpha = 1; }
}
function bulutC(x, y, k, renk = '#fbf8f0') { q.save(); q.translate(x, y); q.scale(k, k); for (const [dx, dy, r] of [[-70, 10, 52], [0, -20, 70], [74, 10, 52], [0, 22, 60]]) sekil(el(dx, dy, r, r * 0.8), renk, 7); q.fillStyle = renk; q.fillRect(-90, 0, 180, 40); q.restore(); }
function konusma(x, y, w, h, tx, ty, fn, g = 1) {
  if (g <= 0) return;
  ustte(() => {
    q.save(); q.translate(x, y); q.scale(g, g); q.translate(-x, -y);
    const yon = Math.sign(tx - x) || 1;
    sekil(() => { q.moveTo(x + yon * w * 0.18, y + h / 2 - 4); q.lineTo(tx, ty); q.lineTo(x + yon * w * 0.34, y + h / 2 - 4); q.closePath(); }, '#fff', 8);
    sekil(rr(x - w / 2, y - h / 2, w, h, 44), '#fff', 9);
    q.beginPath(); q.moveTo(x + yon * w * 0.17, y + h / 2 - 8); q.lineTo(x + yon * w * 0.35, y + h / 2 - 8); q.lineWidth = 14; q.strokeStyle = '#fff'; q.stroke();
    q.save(); q.beginPath(); q.roundRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 38); q.clip(); fn(); q.restore();
    q.restore();
  });
}
function sokakF() {
  gok('#d8e6ea', '#f6eed8', 1100);
  const bn = [[-80, 420, 300, '#d8c0a0'], [220, 300, 300, '#b8c8b4'], [540, 460, 240, '#d6b4a4'], [790, 340, 340, '#cfc8b0']];
  for (const [x, y, w, r] of bn) {
    sekil(rr(x, y, w, 1150 - y + 40, 6), r, 8);
    for (let wy = y + 50; wy < 1020; wy += 130) for (let wx = x + 36; wx < x + w - 60; wx += 100) { sekil(rr(wx, wy, 62, 84, 6), '#d6e4ea', 5); cizgi([wx + 31, wy, wx + 31, wy + 84], 4); }
  }
  q.fillStyle = '#d6cdbb'; q.fillRect(-1200, 1180, 3480, 1500); cizgi([-1200, 1180, 2300, 1180], 8);
  q.fillStyle = '#b9b4aa'; q.fillRect(-1200, 1500, 3480, 700); cizgi([-1200, 1500, 2300, 1500], 6);
  q.strokeStyle = 'rgba(80,60,40,0.12)'; q.lineWidth = 4; for (let x = -1200; x < 2300; x += 140) { q.beginPath(); q.moveTo(x, 1180); q.lineTo(x - 60, 1500); q.stroke(); }
}
function ofis() {
  duvarZemin('#e8dfcc', '#b99a78');
  q.fillStyle = '#d9ccb0'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  q.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = -1200; x < 2300; x += 160) q.fillRect(x, -800, 80, ZY + 760);
}
function tahta(x, y, w, h) {
  sekil(rr(x - 12, y - 12, w + 24, h + 24, 12), '#9a7448', 9); sekil(rr(x, y, w, h, 6), '#4f6a5e', 6);
  q.fillStyle = 'rgba(255,255,255,0.07)'; q.beginPath(); q.moveTo(x + 20, y + h - 10); q.lineTo(x + w * 0.5, y + 10); q.lineTo(x + w * 0.62, y + 10); q.lineTo(x + 50, y + h - 10); q.fill();
  sekil(rr(x + 30, y + h + 12, w - 60, 18, 6), '#9a7448', 5);
  for (let i = 0; i < 3; i++) sekil(rr(x + 60 + i * 50, y + h + 2, 34, 10, 4), ['#f4f0e4', '#f2c24a', '#e8a4b4'][i], 3);
}
const yama = (x, y, k = 1) => { q.save(); q.translate(x, y); q.rotate(0.12); q.scale(k, k); sekil(rr(-22, -22, 44, 44, 5), '#6f8a9e', 4); q.setLineDash([6, 5]); q.lineWidth = 3; q.strokeStyle = '#f2ead8'; q.strokeRect(-17, -17, 34, 34); q.setLineDash([]); q.restore(); };
const yamali = (om) => (o, kal) => { yama(-46, o + 130, 1); yama(52, kal - 36, 0.8); };
KAR.FK1 = { ten: '#e4ac86', sac: '#3a2a20', ust: '#a39474', manset: '#867858', alt: '#6c655a', ayk: '#4a3a2a', boy: 0.97, basS: 1.02, sakal: 0.25, sacTip: 'daginik', kol: 'uzun' };
Object.assign(KIRPF, { FK1: 0.6 });
function sinifTahta(x, y, w, h) {
  sekil(rr(x - 12, y - 12, w + 24, h + 24, 12), '#9a7448', 9); sekil(rr(x, y, w, h, 6), '#4f6a5e', 6);
  q.fillStyle = 'rgba(255,255,255,0.07)'; q.beginPath(); q.moveTo(x + 20, y + h - 10); q.lineTo(x + w * 0.5, y + 10); q.lineTo(x + w * 0.62, y + 10); q.lineTo(x + 50, y + h - 10); q.fill();
  sekil(rr(x + 30, y + h + 12, w - 60, 18, 6), '#9a7448', 5);
}
function telefon(w) { sekil(rr(-34, -62, 68, 108, 10), '#2e2e36', 6); q.fillStyle = '#9fc4e0'; q.fillRect(-26, -52, 52, 82); }
// ===== ortak yardımcılar (v19) =====
function karaBulut(x, y, k, yagmur = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const [dx, dy, r] of [[-110, 20, 74], [0, -30, 100], [110, 20, 74], [0, 36, 84]]) sekil(el(dx, dy, r, r * 0.8), '#7e8794', 8);
  q.fillStyle = '#7e8794'; q.fillRect(-150, 10, 300, 70);
  if (yagmur > 0) for (let i = 0; i < 9; i++) { const v = mod(T * 1.6 + rnd(i), 1); q.globalAlpha = yagmur * (1 - v * 0.4); cizgi([-130 + i * 32, 90 + v * 300, -138 + i * 32, 120 + v * 300], 6, '#8fb4d4'); q.globalAlpha = 1; }
  q.restore();
}
function huzme(x, w, t0, g = 1) {
  const a = klm((T - t0) / 0.5, 0, 1) * g * (0.78 + Math.sin(T * 3) * 0.1);
  if (a <= 0) return;
  q.save(); q.globalAlpha = 0.3 * a; q.fillStyle = '#fff3b0';
  q.beginPath(); q.moveTo(x - w * 0.25, -200); q.lineTo(x + w * 0.25, -200); q.lineTo(x + w, 1330); q.lineTo(x - w, 1330); q.closePath(); q.fill();
  q.globalAlpha = 0.22 * a; q.beginPath(); q.moveTo(x - w * 0.1, -200); q.lineTo(x + w * 0.1, -200); q.lineTo(x + w * 0.45, 1330); q.lineTo(x - w * 0.45, 1330); q.closePath(); q.fill();
  q.restore();
}
function simsek(x, y, k, t0) {
  const v = (T - t0) / 0.5; if (v < 0 || v > 1) return;
  q.save(); q.translate(x, y); q.scale(k, k); q.globalAlpha = v < 0.6 ? 1 : 1 - (v - 0.6) / 0.4;
  sekil(() => { q.moveTo(0, -200); q.lineTo(-50, 10); q.lineTo(-6, 10); q.lineTo(-40, 220); q.lineTo(60, -40); q.lineTo(10, -40); q.lineTo(50, -200); q.closePath(); }, '#ffe14a', 7);
  q.restore(); q.globalAlpha = 1;
}
function patlama(x, y, t0, r = 150, renk = '#ffd23a') {   // havai fişek
  const v = (T - t0) / 0.9; if (v < 0 || v > 1) return;
  q.save(); q.translate(x, y); q.globalAlpha = 1 - v * v;
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r0 = r * (0.25 + v * 0.6), r1 = r * (0.5 + v * 0.8); cizgi([Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1], 8, i % 2 ? renk : '#ff6a88'); }
  q.restore(); q.globalAlpha = 1;
}
function kitap(x, y, k = 1, rot = 0, renk = '#c0645a') {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(rr(-44, -58, 88, 116, 8), renk, 7); sekil(rr(-34, -48, 14, 96, 4), 'rgba(255,255,255,0.35)', 0);
  cizgi([-10, -20, 28, -20], 5, 'rgba(255,255,255,0.7)'); cizgi([-10, 0, 22, 0], 5, 'rgba(255,255,255,0.7)');
  q.restore();
}
function kupa(x, y, k = 1) {   // ödül kupası
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 48, -34, 26, sx > 0 ? -1.2 : 1.9, sx > 0 ? 1.2 : -1.9 + PI * 2 - 0.0, sx < 0); q.lineWidth = 9; q.strokeStyle = CIZ; q.stroke(); }
  sekil(() => { q.moveTo(-50, -80); q.lineTo(50, -80); q.quadraticCurveTo(50, -10, 0, 0); q.quadraticCurveTo(-50, -10, -50, -80); q.closePath(); }, '#f2c24a', 7);
  sekil(rr(-10, 0, 20, 34, 4), '#f2c24a', 6); sekil(rr(-34, 32, 68, 20, 6), '#a8783a', 6);
  q.restore();
}
function tabela(x, y, w, m, renk = '#f4ecd8', yaz = CIZ, bounce = 0) {   // yere dikili levha; y = levha üstü
  q.save(); q.translate(x, y - bounce * 22 * Math.abs(Math.sin(T * 14)));
  sekil(rr(-12, 90, 24, 300, 6), '#8a5a32', 7); sekil(rr(-w / 2, 0, w, 120, 18), renk, 8);
  yazi(m, 0, 62, { px: 40, renk: yaz, cizgi: 0 });
  q.restore();
}
function masaOn(x, y, w, renk = '#b88a58', ort = '#f4ecd8') {   // karakterlerin önüne çizilen masa; y = masa üstü
  sekil(rr(x - w / 2, y, w, 34, 10), renk, 8); sekil(rr(x - w / 2 + 14, y + 34, w - 28, 160, 6), ort, 8);
  q.strokeStyle = 'rgba(120,80,40,0.2)'; q.lineWidth = 4; for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(x - w / 2 + 14 + i * (w - 28) / 6, y + 40); q.lineTo(x - w / 2 + 14 + i * (w - 28) / 6, y + 190); q.stroke(); }
}
function cay(x, y, k = 1) { q.save(); q.translate(x, y); q.scale(k, k); sekil(() => { q.moveTo(-22, -44); q.lineTo(22, -44); q.lineTo(16, 0); q.lineTo(-16, 0); q.closePath(); }, '#c8584a', 6); q.fillStyle = 'rgba(255,255,255,0.4)'; q.fillRect(-18, -30, 36, 8); sekil(el(0, 4, 38, 8), '#f4ecd8', 5); q.restore(); }
function oda3(duvar = '#efd9c0', zemin = '#c4a07c') {
  duvarZemin(duvar, zemin);
  q.fillStyle = 'rgba(0,0,0,0.06)'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
}
// ===== ZKUSAK =====
KAR.ZK = { ten: '#e8b894', sac: '#2a2018', ust: '#7e7aa8', manset: '#68648e', alt: '#3a3a44', ayk: '#e8e4dc', boy: 0.95, basS: 1.02, sacTip: 'daginik', kol: 'uzun', kisaKol: 1, gozluk: 0 };
KAR.ZKG = { ...KAR.ZK, gozluk: 1 };
Object.assign(KIRPF, { ZK: 0.9, ZKG: 1.7 });
function kursBina(x, y, k = 1) {   // x orta, y zemin
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-230, -400, 460, 400, 10), '#e6d6b4', 8);
  sekil(() => { q.moveTo(-90, -400); q.quadraticCurveTo(-90, -560, 0, -580); q.quadraticCurveTo(90, -560, 90, -400); q.closePath(); }, '#6fa89a', 8);
  cizgi([0, -580, 0, -640], 6); sekil(() => { q.arc(0, -668, 26, 0.5, TAU - 0.5); q.arc(8, -668, 20, TAU - 0.6, 0.6, true); q.closePath(); }, '#f2c24a', 5);
  sekil(() => { q.moveTo(-70, 0); q.lineTo(-70, -190); q.arc(0, -190, 70, PI, 0); q.lineTo(70, 0); q.closePath(); }, '#7a5636', 8);
  for (const sx of [-1, 1]) sekil(rr(sx * 160 - 30, -300, 60, 90, 8), '#cfe4ee', 6);
  sekil(rr(-190, -380, 380, 70, 12), '#2f6e48', 7); yazi("KUR'AN KURSU", 0, -344, { px: 40, renk: '#ffd86a', cizgi: 0 });
  q.restore();
}
function bulutMasa(x, y) {   // bulut üstünde masa
  for (const [dx, dy, r] of [[-190, 40, 90], [-70, -10, 120], [70, 0, 120], [190, 40, 90], [0, 50, 110]]) sekil(el(x + dx, y + dy, r, r * 0.62), '#fbfbfb', 8);
}
function turuncuHale(x, y, r) { q.save(); q.beginPath(); q.ellipse(x, y, r, r * 0.34, 0, 0, TAU); q.lineWidth = 10; q.strokeStyle = '#f2c24a'; q.stroke(); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); q.restore(); }
// ===== YUVA =====
KAR.BABA = { ten: '#e4b08a', sac: '#8e8e96', ust: '#5a5058', manset: '#463e46', alt: '#3a3a44', ayk: '#2a1a14', boy: 0.98, basS: 1.02, sakal: 0.6, sakalR: '150,150,156', sacTip: 'dazlak', kol: 'uzun', gobek: 1 };
KAR.GELIN = { ten: '#efc4a0', sac: '#4a2e22', ust: '#f6f2ea', manset: '#e4ded0', alt: '#f6f2ea', ayk: '#e8e4dc', boy: 0.94, basS: 1.03, sacTip: 'uzun', kol: 'uzun', etek: 1, kirpik: 1, ruj: 1 };
Object.assign(KIRPF, { BABA: 1.1, GELIN: 0.6 });
function ev(x, y, k = 1, kalp1 = 1) {   // küçük ev; y = zemin
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-150, -230, 300, 230, 8), '#f0dcc0', 8);
  sekil(() => { q.moveTo(-190, -230); q.lineTo(0, -380); q.lineTo(190, -230); q.closePath(); }, '#c8684a', 8);
  sekil(rr(-110, -30, 90, 0, 0), null, 0);
  sekil(() => { q.moveTo(-96, 0); q.lineTo(-96, -120); q.arc(-56, -120, 40, PI, 0); q.lineTo(-16, 0); q.closePath(); }, '#8a5a32', 7);
  sekil(rr(34, -170, 90, 84, 8), '#fff3b0', 7); cizgi([79, -170, 79, -86], 5); cizgi([34, -128, 124, -128], 5);
  if (kalp1) kalp(0, -300, 22 + Math.sin(T * 4) * 2, '#ff6a88');
  q.restore();
}
function dugunSalon() {
  duvarZemin('#f6e6d8', '#d4b898');
  q.fillStyle = 'rgba(0,0,0,0.05)'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  const ren = ['#f2a8b8', '#f2d27a', '#a8d4e8', '#b8dca0'];
  for (let i = -3; i < 12; i++) { const x = i * 140, y = 260 + Math.sin(i * 0.9) * 0; sekil(() => { q.moveTo(x, y + 20 * Math.abs(Math.sin(i))); q.lineTo(x + 120, y + 20 * Math.abs(Math.sin(i + 1))); q.lineTo(x + 60, y + 120); q.closePath(); }, ren[((i % 4) + 4) % 4], 6); }
  cizgi([-200, 260, 1300, 270], 6);
}
function balon(x, y, k, renk) { q.save(); q.translate(x, y + Math.sin(T * 2 + x) * 8); q.scale(k, k); cizgi([0, 56, 6, 170], 4); sekil(el(0, 0, 38, 50), renk, 6); q.restore(); }
function agirlik(x, y, k = 1) {   // 16 TON ağırlık
  q.save(); q.translate(x, y); q.scale(k, k);
  cizgi([0, -400, 0, -100], 8); sekil(() => { q.moveTo(-70, -110); q.lineTo(70, -110); q.lineTo(120, 40); q.lineTo(-120, 40); q.closePath(); }, '#6a6e78', 9);
  yazi('16 TON', 0, -34, { px: 40, renk: '#fff', cizgi: 0 }); sekil(el(0, -110, 26, 12), '#6a6e78', 6);
  q.restore();
}
function kor(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (let i = 1; i <= 3; i++) { q.globalAlpha = 0.2; q.fillStyle = '#ff9a3a'; q.beginPath(); q.arc(0, 0, 30 + i * 14, 0, TAU); q.fill(); }
  q.globalAlpha = 1; sekil(el(0, 0, 32, 28), '#ff6a2a', 7); sekil(el(-6, -4, 14, 12), '#ffd23a', 0);
  q.restore();
}
function dugunArac(x, y, k = 1) {   // yan görünüş, sağa gider
  q.save(); q.translate(x, y); q.scale(k, k);
  q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 4, 200, 20, 0, 0, TAU); q.fill();
  sekil(() => { q.moveTo(-190, -40); q.lineTo(-190, -110); q.quadraticCurveTo(-190, -130, -160, -130); q.lineTo(-90, -130); q.lineTo(-50, -200); q.lineTo(80, -200); q.lineTo(130, -130); q.lineTo(170, -120); q.quadraticCurveTo(200, -110, 200, -80); q.lineTo(200, -40); q.closePath(); }, '#e8e4dc', 8);
  sekil(() => { q.moveTo(-70, -130); q.lineTo(-40, -184); q.lineTo(-4, -184); q.lineTo(-4, -130); q.closePath(); }, '#cfe4ee', 6);
  sekil(() => { q.moveTo(10, -130); q.lineTo(10, -184); q.lineTo(70, -184); q.lineTo(108, -130); q.closePath(); }, '#cfe4ee', 6);
  for (const wx of [-110, 120]) { sekil(el(wx, -36, 40, 40), '#3a3a40', 8); sekil(el(wx, -36, 16, 16), '#c9c4b8', 4); }
  cizgi([-190, -90, -240, -60], 5); for (let i = 0; i < 3; i++) sekil(rr(-280 - i * 36 + Math.sin(T * 8 + i) * 4, -52 + i * 4, 28, 36, 5), '#b8b4aa', 5);
  sekil(rr(-30, -240, 12, 40, 4), '#f2a8b8', 4); kalp(-24, -262, 16, '#ff6a88');
  q.restore();
}
function firtina(g) {   // rüzgâr çizgileri + yağmur
  q.save(); q.globalAlpha = 0.65 * g;
  for (let i = 0; i < 14; i++) { const v = mod(T * 2.4 + rnd(i), 1), y = 200 + rnd(i + 9) * 1000, x = -200 + v * 1500; cizgi([x, y, x + 150, y + 20], 6, '#9ab4c8'); }
  for (let i = 0; i < 16; i++) { const v = mod(T * 2.2 + rnd(i + 30), 1); cizgi([-100 + rnd(i + 3) * 1300 - v * 200, -100 + v * 1500, -80 + rnd(i + 3) * 1300 - v * 200, -60 + v * 1500], 5, '#8fb4d4'); }
  q.restore();
}
function kapiOda() {
  oda3('#efd9c0', '#c4a07c');
  sekil(rr(60, 420, 280, 810, 10), '#8a5a32', 9); sekil(rr(90, 450, 220, 330, 6), '#a8784a', 5); sekil(rr(90, 810, 220, 380, 6), '#a8784a', 5); sekil(el(300, 840, 14, 14), '#e8c060', 5);
}
// ===== DAGINIK =====
Object.assign(KIRPF, { });
function kanepe(x, y, w = 420, renk = '#a8788c') {   // y = zemin; karakter oturunca önüne gelmesi için ustte ile çizilebilir
  sekil(rr(x - w / 2, y - 330, w, 200, 40), renk, 8);
  sekil(rr(x - w / 2 - 40, y - 230, 70, 200, 26), renk, 8); sekil(rr(x + w / 2 - 30, y - 230, 70, 200, 26), renk, 8);
  sekil(rr(x - w / 2 + 10, y - 180, w - 20, 160, 26), renk, 8); q.fillStyle = 'rgba(255,255,255,0.14)'; q.fillRect(x - w / 2 + 30, y - 160, w - 60, 20);
  sekil(rr(x - w / 2 - 30, y - 28, 30, 28, 6), '#6a4a3a', 5); sekil(rr(x + w / 2, y - 28, 30, 28, 6), '#6a4a3a', 5);
}
function bitki(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const [a, h] of [[-0.5, 150], [-0.2, 200], [0.15, 190], [0.5, 140]]) { q.save(); q.rotate(a); sekil(() => { q.moveTo(0, -80); q.quadraticCurveTo(-34, -80 - h * 0.5, 0, -80 - h); q.quadraticCurveTo(34, -80 - h * 0.5, 0, -80); q.closePath(); }, '#6aa850', 7); q.restore(); }
  sekil(() => { q.moveTo(-50, -90); q.lineTo(50, -90); q.lineTo(38, 0); q.lineTo(-38, 0); q.closePath(); }, '#c8684a', 8);
  q.restore();
}
function vazo(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const [dx, dy, c] of [[-30, -190, '#f2a8b8'], [20, -220, '#f2d27a'], [50, -170, '#e8789a'], [-6, -160, '#fff']]) { cizgi([dx * 0.4, -90, dx, dy], 5, '#4a8a4a'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; sekil(el(dx + Math.cos(a) * 18, dy + Math.sin(a) * 18, 14, 14), c, 4); } sekil(el(dx, dy, 10, 10), '#f6d24a', 3); }
  sekil(() => { q.moveTo(-34, -90); q.quadraticCurveTo(-52, -40, -30, 0); q.lineTo(30, 0); q.quadraticCurveTo(52, -40, 34, -90); q.closePath(); }, '#8fb4d4', 8);
  q.restore();
}
function kapiD(x, y) { sekil(rr(x - 130, y - 560, 260, 560, 10), '#8a5a32', 9); sekil(rr(x - 100, y - 530, 200, 230, 6), '#a8784a', 5); sekil(rr(x - 100, y - 270, 200, 240, 6), '#a8784a', 5); sekil(el(x - 90, y - 270, 14, 14), '#e8c060', 5); }
function salon2(dag = 0, gece = 0, kapi = 0) {
  duvarZemin(gece ? '#3a4668' : '#f2e2cc', gece ? '#4a4258' : '#c9a880');
  q.fillStyle = 'rgba(0,0,0,0.06)'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  sekil(rr(380, 330, 300, 200, 8), gece ? '#2e3858' : '#cfe4ee', 8); if (gece) { q.fillStyle = '#f6f0b0'; q.beginPath(); q.arc(570, 410, 34, 0, TAU); q.fill(); }
  if (!kapi) { sekil(rr(110, 380, 150, 190, 8), gece ? '#6a6a84' : '#e8c8a0', 7); sekil(rr(124, 394, 122, 162, 4), gece ? '#4a4a64' : '#cfa8b8', 0); } else kapiD(150, ZY);
  q.fillStyle = gece ? 'rgba(160,130,150,0.5)' : '#e8b8b0'; q.beginPath(); q.ellipse(540, 1330, 330, 40, 0, 0, TAU); q.fill();
  kanepe(790, ZY, 420, gece ? '#5a4468' : '#a8788c'); if (!kapi) bitki(130, ZY + 6, 1.05);
  if (dag) {
    for (const [x, y, c, r] of [[420, 1290, '#d86a4a', 0.5], [600, 1315, '#6a8ab8', -0.4], [250, 1300, '#e8c24a', 0.2]]) { q.save(); q.translate(x, y); q.rotate(r); sekil(rr(-50, -16, 100, 30, 12), c, 6); q.restore(); }
    sekil(rr(700, 1090, 60, 70, 8), '#f4ecd8', 6); q.save(); q.translate(480, 1250); q.rotate(0.5); sekil(rr(-60, -22, 120, 44, 18), '#c8b49a', 6); q.restore();
    sekil(el(300, 1325, 34, 12), '#d8d0c0', 5);
  }
}
function alev(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (let i = 0; i < 3; i++) { const h = 150 + 40 * Math.sin(T * 9 + i * 2), w = 54 - i * 8; sekil(() => { q.moveTo(-w, 0); q.quadraticCurveTo(-w * 1.1, -h * 0.5, -w * 0.2, -h); q.quadraticCurveTo(w * 0.1, -h * 0.5, w * 0.5, -h * 0.55); q.quadraticCurveTo(w * 1.2, -h * 0.3, w, 0); q.closePath(); }, ['#f0653a', '#ff9a3a', '#ffe14a'][i], i ? 0 : 7); q.scale(0.7, 0.7); }
  q.restore();
}
function banyoD() {
  duvarZemin('#d8ecf0', '#b8c8c8');
  q.strokeStyle = 'rgba(80,110,120,0.22)'; q.lineWidth = 4; for (let x = -200; x < 1300; x += 110) { q.beginPath(); q.moveTo(x, -200); q.lineTo(x, ZY); q.stroke(); } for (let y = 100; y < ZY; y += 110) { q.beginPath(); q.moveTo(-200, y); q.lineTo(1300, y); q.stroke(); }
}
function kova(x, y, k = 1, dolu = 1) {   // çöp kovası
  q.save(); q.translate(x, y); q.scale(k, k);
  if (dolu) for (const [dx, dy, r] of [[-30, -190, 0.3], [20, -200, -0.4], [-4, -222, 0.1]]) { q.save(); q.translate(dx, dy); q.rotate(r); sekil(rr(-30, -22, 60, 44, 10), '#f6f2ea', 5); q.restore(); }
  sekil(() => { q.moveTo(-74, -180); q.lineTo(74, -180); q.lineTo(58, 0); q.lineTo(-58, 0); q.closePath(); }, '#8aa0b4', 8); sekil(rr(-84, -198, 168, 26, 10), '#6a8096', 6);
  q.restore();
}
function tuvKagit(x, y, k = 1) { q.save(); q.translate(x, y); q.scale(k, k); sekil(rr(-30, -34, 60, 68, 12), '#fbfbfb', 6); sekil(el(0, 0, 12, 12), '#c9c4b8', 4); q.restore(); }
function kahvaltiMasa(x, y) {
  sekil(rr(x - 400, y, 800, 36, 12), '#b88a58', 8); sekil(rr(x - 380, y + 36, 760, 150, 6), '#f4ecd8', 8);
  q.strokeStyle = 'rgba(200,100,100,0.3)'; q.lineWidth = 10; for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(x - 360 + i * 100, y + 40); q.lineTo(x - 360 + i * 100, y + 180); q.stroke(); }
  for (const [dx, c] of [[-280, '#f6e8b8'], [-130, '#fff'], [120, '#e8c07a'], [280, '#f2c0b0']]) sekil(el(x + dx, y - 14, 62, 20), c, 6);
  cay(x - 20, y, 1.0); cay(x + 60, y, 1.0);
}
function bugec(x, y, k = 1, ac = 1) { q.save(); q.translate(x, y); q.scale(k, k); sekil(el(0, 0, 70, 70), 'rgba(207,228,238,0.7)', 10); cizgi([48, 48, 110, 110], 16, '#8a5a32'); q.restore(); }
// ===== ESYA =====
function ucak(x, y, k = 1, rot = 0) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(() => { q.moveTo(-150, 0); q.quadraticCurveTo(-150, -34, -100, -38); q.lineTo(90, -34); q.quadraticCurveTo(180, -26, 190, 0); q.quadraticCurveTo(180, 28, 90, 32); q.lineTo(-100, 34); q.quadraticCurveTo(-150, 34, -150, 0); q.closePath(); }, '#f4f0e8', 8);
  sekil(() => { q.moveTo(-10, -12); q.lineTo(-70, -120); q.lineTo(-26, -120); q.lineTo(54, -12); q.closePath(); }, '#cfd8e4', 7);
  sekil(() => { q.moveTo(-10, 14); q.lineTo(-70, 110); q.lineTo(-26, 110); q.lineTo(54, 14); q.closePath(); }, '#cfd8e4', 7);
  sekil(() => { q.moveTo(-130, -26); q.lineTo(-164, -92); q.lineTo(-120, -92); q.lineTo(-84, -30); q.closePath(); }, '#e07a6a', 7);
  for (let i = 0; i < 5; i++) sekil(el(70 - i * 30, -6, 9, 9), '#9ac4dc', 4);
  q.restore();
}
function valiz(x, y, k = 1, renk = '#c8684a') {   // y = zemin
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-12, -190, 10, 40, 4), '#6a5040', 5); sekil(rr(-42, -214, 70, 30, 12), null, 7);
  sekil(rr(-70, -160, 140, 150, 16), renk, 8); q.strokeStyle = 'rgba(255,255,255,0.35)'; q.lineWidth = 8;
  for (const dx of [-30, 30]) { q.beginPath(); q.moveTo(dx, -146); q.lineTo(dx, -24); q.stroke(); }
  sekil(rr(-14, -100, 28, 22, 6), '#e8c060', 5);
  q.restore();
}
function fiyat(x, y, k, m, rot = 0.1) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  cizgi([0, -80, 0, -30], 5);
  sekil(() => { q.moveTo(-50, -30); q.lineTo(50, -30); q.lineTo(50, 50); q.lineTo(-50, 50); q.lineTo(-50, -30); q.closePath(); }, '#fff3b0', 7);
  yazi(m, 0, 10, { px: 36, renk: '#c0392b', cizgi: 0 });
  q.restore();
}
function cuzdan(x, y, k = 1) {   // açık, boş cüzdan
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-130, -80, 125, 160, 14), '#a8784a', 8); sekil(rr(5, -80, 125, 160, 14), '#a8784a', 8);
  sekil(rr(-114, -64, 93, 128, 8), '#f4ecd8', 5); sekil(rr(21, -64, 93, 128, 8), '#f4ecd8', 5);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) cizgi([sx * 68 - 36 + (sx > 0 ? 0 : -0), -30 + i * 36, sx * 68 + 36, -30 + i * 36], 4, 'rgba(160,130,100,0.5)');
  cizgi([-114, -64, -70, -20], 3, 'rgba(120,120,120,0.55)'); cizgi([-114, -34, -92, -64], 3, 'rgba(120,120,120,0.55)');
  q.restore();
}
function grafik(x, y, w, h, p) {   // y = üst; p = ilerleme 0..1
  sekil(rr(x, y, w, h, 24), '#fbf6ea', 9);
  cizgi([x + 40, y + 30, x + 40, y + h - 50], 6); cizgi([x + 40, y + h - 50, x + w - 30, y + h - 50], 6);
  const d = [0.05, 0.12, 0.3, 0.5, 0.78, 0.95, 0.6, 0.2, 0.04], n = d.length - 1;
  const gx = (i) => x + 60 + (w - 120) * i / n, gy = (v) => y + h - 70 - (h - 150) * v;
  const t = klm(p, 0, 1) * n;
  for (let i = 0; i < n; i++) {
    const a = klm(t - i, 0, 1); if (a <= 0) break;
    const x1 = gx(i), y1 = gy(d[i]), x2 = lerp(x1, gx(i + 1), a), y2 = lerp(y1, gy(d[i + 1]), a);
    cizgi([x1, y1, x2, y2], 14, i < 5 ? '#5ab87a' : '#e0584a');
  }
  return [gx(5), gy(d[5])];
}
function cerceve(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-110, -140, 220, 280, 12), '#8a5a32', 9); sekil(rr(-86, -116, 172, 232, 6), '#cfc8c0', 6);
  sekil(el(0, -26, 40, 46), '#bdb4aa', 5); sekil(() => { q.moveTo(-70, 116); q.quadraticCurveTo(-70, 40, 0, 30); q.quadraticCurveTo(70, 40, 70, 116); q.closePath(); }, '#a89e94', 5);
  sekil(() => { q.moveTo(-110, 60); q.lineTo(-110, 140); q.lineTo(-30, 140); q.closePath(); }, '#2a2a30', 5);
  q.restore();
}
function takvim(x, y, k, ust, alt) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-120, -110, 240, 220, 18), '#fbf6ea', 8); sekil(() => { q.moveTo(-120, -50); q.lineTo(-120, -92); q.quadraticCurveTo(-120, -110, -102, -110); q.lineTo(102, -110); q.quadraticCurveTo(120, -110, 120, -92); q.lineTo(120, -50); q.closePath(); }, '#e0584a', 8);
  yazi(ust, 0, 24, { px: 54, renk: CIZ, cizgi: 0 }); yazi(alt, 0, 80, { px: 38, renk: '#8a5a32', cizgi: 0 });
  q.restore();
}
function kure(x, y, k = 1) {
  q.save(); q.translate(x, y + Math.sin(T * 2) * 8); q.scale(k, k);
  sekil(el(0, 0, 120, 120), '#8fc4e4', 9);
  sekil(() => { q.moveTo(-70, -40); q.quadraticCurveTo(-30, -90, 10, -50); q.quadraticCurveTo(0, -10, -40, 0); q.quadraticCurveTo(-80, 10, -70, -40); q.closePath(); }, '#9ac87a', 6);
  sekil(() => { q.moveTo(30, 10); q.quadraticCurveTo(80, -10, 90, 40); q.quadraticCurveTo(60, 90, 30, 60); q.closePath(); }, '#9ac87a', 6);
  kalp(6, 6, 24, '#ff6a88');
  q.restore();
}
function filiz(x, y, k, g) {   // y = zemin; g = büyüme 0..1
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(el(0, 0, 90, 22), '#8a6040', 7);
  const h = 260 * klm(g, 0, 1);
  if (h > 4) { cizgi([0, 0, 0, -h], 12, '#5a9a48'); }
  const y1 = klm((g - 0.35) / 0.4, 0, 1), y2 = klm((g - 0.6) / 0.4, 0, 1);
  if (y1 > 0) { q.save(); q.translate(0, -h * 0.5); q.scale(y1, y1); sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(-60, -50, -96, -10); q.quadraticCurveTo(-50, 20, 0, 0); q.closePath(); }, '#7ab85a', 7); q.restore(); }
  if (y2 > 0) { q.save(); q.translate(0, -h * 0.8); q.scale(y2, y2); sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(60, -50, 96, -10); q.quadraticCurveTo(50, 20, 0, 0); q.closePath(); }, '#7ab85a', 7); q.restore(); }
  q.restore();
}
function sehirF() {
  gok('#d4e0ee', '#f6eed8', 1250);
  const b = [[-60, 300, 190], [140, 520, 170], [330, 380, 200], [540, 640, 190], [740, 420, 170], [930, 560, 210]];
  for (let i = 0; i < b.length; i++) { const [bx, bh, bw] = b[i]; sekil(rr(bx, 1250 - bh, bw, bh + 200, 6), ['#b8c4d4', '#a8b4c8', '#c4ccd8'][i % 3], 8);
    for (let wy = 1250 - bh + 40; wy < 1200; wy += 70) for (let wx = bx + 24; wx < bx + bw - 36; wx += 52) { q.fillStyle = (Math.floor(wx / 52 + wy / 70) % 3 === 0) ? '#fff3b0' : '#dfe8f2'; q.fillRect(wx, wy, 26, 36); } }
  q.fillStyle = '#c8c4bc'; q.fillRect(-1200, 1250, 3480, 1000); cizgi([-1200, 1250, 2300, 1250], 8);
}
function vitrin(x, y, w, h) {   // y = üst
  sekil(rr(x - w / 2, y, w, h, 14), '#dcecf4', 9);
  q.save(); q.globalAlpha = 0.5; q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - w / 2 + 40, y + h - 20); q.lineTo(x - w / 2 + 120, y + 20); q.lineTo(x - w / 2 + 160, y + 20); q.lineTo(x - w / 2 + 80, y + h - 20); q.fill(); q.restore();
  for (let i = 0; i < 9; i++) sekil(rr(x - w / 2 + i * w / 9, y - 100, w / 9, 100, 4), i % 2 ? '#f2a8b8' : '#fff3e0', 7);
}
function liste(x, y, k, adet, t0) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-100, -140, 200, 280, 14), '#fbf6ea', 8); sekil(rr(-40, -160, 80, 34, 10), '#8a5a32', 6);
  for (let i = 0; i < 4; i++) { cizgi([-30, -70 + i * 56, 70, -70 + i * 56], 6, 'rgba(120,100,80,0.5)'); sekil(rr(-76, -86 + i * 56, 30, 30, 6), '#fff', 5); }
  q.restore();
  for (let i = 0; i < adet; i++) { const g = geri((T - t0 - i * 0.35) / 0.3); if (g > 0) { q.save(); q.translate(x - 61 * k, y + (-71 + i * 56) * k); q.scale(g * k, g * k); q.beginPath(); q.moveTo(-12, 0); q.lineTo(-2, 11); q.lineTo(16, -12); q.lineWidth = 8; q.strokeStyle = '#4aa870'; q.lineCap = 'round'; q.stroke(); q.restore(); } }
}
function acikKitap(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(0, -60); q.quadraticCurveTo(-90, -86, -170, -60); q.lineTo(-170, 70); q.quadraticCurveTo(-90, 46, 0, 70); q.closePath(); }, '#fbf6ea', 8);
  sekil(() => { q.moveTo(0, -60); q.quadraticCurveTo(90, -86, 170, -60); q.lineTo(170, 70); q.quadraticCurveTo(90, 46, 0, 70); q.closePath(); }, '#fbf6ea', 8);
  for (let i = 0; i < 4; i++) { cizgi([-150, -30 + i * 22, -20, -22 + i * 22], 4, 'rgba(120,100,80,0.45)'); cizgi([20, -22 + i * 22, 150, -30 + i * 22], 4, 'rgba(120,100,80,0.45)'); }
  q.restore();
}
function kapak(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-230, -330, 460, 660, 22), '#c8584a', 10); sekil(rr(-208, -308, 24, 616, 6), 'rgba(0,0,0,0.12)', 0);
  sekil(rr(-160, -270, 370, 330, 14), '#f6e6c8', 7);
  yazi('EŞYADAN', 25, -200, { px: 64, renk: CIZ, cizgi: 0 }); yazi('ÖNCE', 25, -130, { px: 64, renk: CIZ, cizgi: 0 }); yazi('EŞ OLMAK', 25, -50, { px: 64, renk: '#c0392b', cizgi: 0 });
  q.save(); q.translate(25, 80); q.scale(0.5, 0.5); kanepe(0, 200, 300, '#e8c07a'); q.restore();
  kalp(150, 250, 24, '#ff6a88'); kalp(-110, 250, 18, '#ff6a88');
  q.restore();
}
// ===== AILE =====
function kirikKalp(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(0, 20); q.bezierCurveTo(-90, -40, -70, -110, -20, -100); q.lineTo(6, -60); q.lineTo(-24, -34); q.lineTo(2, 0); q.closePath(); }, '#ff8aa8', 8);
  q.save(); q.translate(10, 6); q.rotate(0.12);
  sekil(() => { q.moveTo(0, 20); q.bezierCurveTo(90, -40, 70, -110, 20, -100); q.lineTo(-4, -70); q.lineTo(14, -36); q.lineTo(-6, -2); q.closePath(); }, '#ff8aa8', 8);
  q.restore(); q.restore();
}
function tren(x, y, k = 1) {   // y = ray üstü; sola bakar
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-60, -170, 230, 110, 14), '#6a8ab8', 8); sekil(rr(-110, -250, 130, 190, 12), '#c8584a', 8); sekil(rr(-90, -230, 90, 70, 8), '#cfe4ee', 6);
  sekil(rr(-146, -150, 40, 90, 8), '#e8c060', 7); sekil(rr(60, -230, 46, 60, 8), '#444450', 7);
  for (let i = 0; i < 3; i++) { const a = klm(((T * 0.8 + i / 3) % 1), 0, 1); q.globalAlpha = 1 - a; q.fillStyle = '#fff'; q.beginPath(); q.arc(83 + a * 40, -250 - a * 110, 20 + a * 26, 0, TAU); q.fill(); q.globalAlpha = 1; }
  for (const wx of [-60, 40, 140]) { sekil(el(wx, -34, 38, 38), '#3a3a40', 8); sekil(el(wx, -34, 12, 12), '#c9c4b8', 4); }
  sekil(rr(250, -150, 200, 100, 12), '#e8c060', 8); for (const wx of [290, 410]) { sekil(el(wx, -34, 34, 34), '#3a3a40', 8); sekil(el(wx, -34, 11, 11), '#c9c4b8', 4); }
  cizgi([170, -100, 250, -100], 8);
  q.restore();
}
function ray(y) {
  q.fillStyle = '#c8c4bc'; q.fillRect(-1200, y, 3480, 1200);
  for (let x = -1200; x < 2300; x += 80) { q.fillStyle = '#8a6a4a'; q.fillRect(x, y + 6, 46, 24); }
  cizgi([-1200, y, 2300, y], 10, '#6a6e78'); cizgi([-1200, y + 36, 2300, y + 36], 8, '#6a6e78');
}
function yigin(x, y, k = 1) {   // eşya/valiz yığını; y = zemin
  q.save(); q.translate(x, y); q.scale(k, k);
  valiz(-120, 0, 1.15, '#c8684a'); valiz(80, 0, 1.2, '#6a8ab8'); valiz(-30, -170, 1.0, '#e8c060'); valiz(150, -190, 0.9, '#8aa870');
  sekil(rr(-170, -340, 130, 110, 12), '#c8b49a', 8); cizgi([-105, -340, -105, -230], 5);
  sekil(el(60, -350, 70, 50), '#a8788c', 8);
  sekil(rr(-60, -450, 110, 90, 10), '#f4ecd8', 7); sekil(el(-4, -420, 24, 24), '#f2a8b8', 5);
  q.restore();
}
function pastaF(x, y, k = 1) {   // y = masa üstü
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-130, -110, 260, 110, 16), '#f2c8a0', 8); sekil(rr(-100, -190, 200, 90, 16), '#f8e0c0', 8);
  sekil(() => { q.moveTo(-100, -100); for (let i = 0; i < 6; i++) { q.quadraticCurveTo(-100 + i * 40 + 20, -60, -100 + (i + 1) * 40, -100); } q.lineTo(100, -120); q.lineTo(-100, -120); q.closePath(); }, '#ff8aa8', 6);
  for (const cx of [-50, 50]) { sekil(rr(cx - 14, -260, 28, 70, 8), cx < 0 ? '#8fb4d4' : '#f2a8b8', 7); q.save(); q.translate(cx, -276); q.scale(1, 1 + Math.sin(T * 9 + cx) * 0.12); sekil(() => { q.moveTo(0, 14); q.quadraticCurveTo(-18, -6, 0, -34); q.quadraticCurveTo(18, -6, 0, 14); q.closePath(); }, '#ffd23a', 5); q.restore(); }
  yazi('3', -50, -224, { px: 46, renk: '#fff', cizgi: 0 }); yazi('8', 50, -224, { px: 46, renk: '#fff', cizgi: 0 });
  q.restore();
}
function telefon(x, y, k = 1, rot = 0) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(rr(-50, -90, 100, 180, 16), '#3a3a44', 8); sekil(rr(-40, -70, 80, 130, 6), '#cfe4ee', 4); sekil(el(0, 72, 10, 10), '#8a8a94', 3);
  q.restore();
}
function carpi(x, y, k = 1, t0 = 0) {
  const g = geri((T - t0) / 0.3); if (g <= 0) return;
  q.save(); q.translate(x, y); q.scale(g * k, g * k); cizgi([-44, -44, 44, 44], 16, '#e0584a'); cizgi([44, -44, -44, 44], 16, '#e0584a'); q.restore();
}

// ================= ÇEKİMLER =================
const hearts = (x0, dx, y0, n = 3, sp = 0.8) => { for (let i = 0; i < n; i++) { const v = mod(T * sp + i / n, 1); ustte(() => { q.globalAlpha = 1 - v; kalp(x0 + i * dx, y0 - v * 150, 16 + (i % 2) * 5, '#ff6a88'); q.globalAlpha = 1; }); } };
// 1 — "biriyle evlendiğin zaman onunla ailesiyle de evleniyorsun"
CK.evlen = (s) => {
  camK(s, 0.97, 1.03); dugunSalon();
  const t1 = kz('ailesiyle'), v = yum(klm((T - t1 + 0.3) / 1.0, 0, 1));
  kk('GELIN', { x: 250, s: 0.9, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('GELIN', 250, 0.9, 350, 900), egim: SW(0) });
  kk('ERKEK', { x: 450, s: 0.92, ifade: 'mutlu', bak: [-1, 0], kolR: ik('ERKEK', 450, 0.92, 350, 900), kolL: KOL.yan, egim: SW(1) });
  if (v > 0.04) { kk('BABA', { x: 730, s: 0.82 * Math.min(1, v * 1.4), ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) }); }
  if (v > 0.2) { kk('ANNE2', { x: 930, s: 0.8 * Math.min(1, (v - 0.2) * 1.5), ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(3) }); }
  etiket('+ AİLESİ', 620, 400, { px: 52, t0: t1 + 0.1 });
  hearts(260, 70, 620);
};
// 2 — "Arkadaşlar bu bazen çalışmıyor ama."
CK.arkadas = (s) => {
  camK(s, 0.97, 1.05); oda3('#f2e6d8', '#cdb090');
  const t1 = kz('çalışmıyor');
  kk('KIZ', { x: 540, s: 1.0, ifade: 'supheli', bak: [0, 0], kolR: { h: [-180, -560] }, kolL: { h: [180, -560] }, agiz: ag('KIZ'), egim: SW(0) });
  etiket('ÇALIŞMIYOR', 540, 330, { px: 54, t0: t1 - 0.1, zemin: '#f2a8a0' });
  ustte(() => carpi(880, 640, 1.2, t1 + 0.2));
};
// 3 — "Bir de kendi toplumumuzu bir göz önüne getirelim."
CK.toplum = (s) => {
  camK(s, 0.97, 1.03); sokakF();
  const t1 = kz('göz');
  kk('KIZ', { x: 190, s: 0.78, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: { h: [170, -660] }, agiz: ag('KIZ'), egim: SW(0) });
  kk('TEYZE', { x: 470, s: 0.76, ifade: 'duz', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('HALK1', { x: 700, s: 0.76, ifade: 'duz', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  kk('CN1', { x: 910, s: 0.76, ifade: 'duz', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(3) });
  dusunce(640, 420, 440, 230, 300, 700, () => { ev(500, 560, 0.4, 0); ev(640, 560, 0.4, 0); ev(780, 560, 0.4, 0); }, geri((T - t1 + 0.2) / 0.3));
};
// 4 — "Kaçımızın ailesi sağlıklı da?"
CK.kacimiz = (s) => {
  camK(s, 0.97, 1.04); oda3('#f2e6d8', '#cdb090');
  const t1 = kz('sağlıklı');
  kk('KIZ', { x: 300, s: 0.95, ifade: 'supheli', bak: [1, 0], kolR: { h: [-170, -560] }, kolL: { h: [170, -560] }, agiz: ag('KIZ'), egim: SW(0) });
  ustte(() => ev(790, ZY, 1.2, 0));
  ustte(() => { const g = geri((T - t1 + 0.3) / 0.4); q.save(); q.translate(790, 760); q.scale(g, g); kirikKalp(0, 0, 1.0); q.restore(); });
  sesYazi('?', 560, 440, { t0: t1 + 0.2, px: 120, rot: 0.1 });
};
// 5 — "Bir de kocamızın ailesiyle de aile oluyoruz."
CK.koca = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6e6d8', '#d4b898');
  const t1 = kz('kocamızın'), v = yum(klm((T - s.c.a - 0.3) / 1.3, 0, 1));
  kk('GELIN', { x: 240, s: 0.9, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('GELIN', 240, 0.9, 340, 900), egim: SW(0) });
  kk('ERKEK', { x: 440, s: 0.92, ifade: 'mutlu', bak: [-1, 0], kolR: ik('ERKEK', 440, 0.92, 340, 900), kolL: KOL.yan, egim: SW(1) });
  if (v > 0.04) { kk('BABA', { x: 700, s: 0.84 * Math.min(1, v * 1.4), ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) }); }
  if (v > 0.2) { kk('ANNE2', { x: 910, s: 0.82 * Math.min(1, (v - 0.2) * 1.5), ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(3) }); }
  etiket('+ AİLE', 640, 390, { px: 52, t0: kz('aile') - 0.2, zemin: '#f2a8b8' });
};
// 6 — "Daha da kalabalık bir sağlıksız aileye sahip olmaya başlıyoruz. Öyle değil mi?"
CK.kalabalik = (s) => {
  camK(s, 0.97, 1.03); oda3('#e8e0d4', '#bfae98');
  const t1 = kz('sağlıksız');
  const ad = [['GELIN', 130], ['ERKEK', 300], ['BABA', 470], ['ANNE2', 640], ['TEYZE', 810], ['HALK1', 980]];
  ad.forEach(([n, x], i) => kk(n, { x, s: 0.66, ifade: i % 2 ? 'kizgin' : 'supheli', bak: [i < 3 ? 1 : -1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(i), titre: T > t1 ? 0.2 : 0 }));
  ustte(() => { const g = geri((T - t1 + 0.4) / 0.5); q.save(); q.translate(540, 330); q.scale(g, g); karaBulut(0, 0, 1.5, 1); q.restore(); });
  ustte(() => simsek(540, 560, 0.7, t1 + 0.9));
  sesYazi('?', 540, 520, { t0: kz('öyle'), px: 120, rot: 0.08 });
};
// 7 — "Sadece sağlıksızın sayısı çoğalmaya başlıyor."
CK.sayi = (s) => {
  camK(s, 0.97, 1.04); oda3('#e8e0d4', '#bfae98');
  kk('KIZ', { x: 540, s: 0.95, ifade: 'uzgun', bak: [0, -0.3], kolR: { h: [-170, -560] }, kolL: { h: [170, -560] }, agiz: ag('KIZ'), egim: SW(0) });
  const ts = [kz('sağlıksızın'), kz('sayısı'), kz('çoğalmaya')], ps = [[200, 330, 0.8], [540, 230, 1.0], [880, 330, 0.8]];
  ustte(() => ps.forEach(([x, y, k], i) => { const g = geri((T - ts[i] + 0.2) / 0.4); if (g > 0) { q.save(); q.translate(x, y); q.scale(g, g); karaBulut(0, 0, k, 1); q.restore(); } }));
};
// 8 — "Ya lütfen bazı şeyler böyle yavaş yavaş birazcık rayına otursun yani."
CK.rayina = (s) => {
  camK(s, 0.97, 1.03); gok('#cfe4ee', '#f6eed8', 1280); bulut(150, 300, 0.8); bulut(800, 420, 0.7); ray(1290);
  const v = yum(klm(s.p * 1.05, 0, 1)), tx = lerp(1500, 600, v);
  ustte(() => tren(tx, 1290, 0.85));
  kk('KIZ', { x: 230, s: 0.95, ifade: v > 0.95 ? 'mutlu' : 'supheli', bak: [1, 0], kolR: { h: [-60, -520] }, kolL: { h: [60, -520] }, agiz: ag('KIZ'), egim: SW(0) });
  if (v > 0.95) parilti(760, 760, 28, kz('otursun'));
};
// 9 — "Bir şey sağlıksızsa, bir şey bize iyi gelmiyorsa"
CK.sagliksiz = (s) => {
  camK(s, 0.97, 1.03); oda3('#e8e0d8', '#c4b498');
  const t1 = kz('sağlıksızsa');
  ustte(() => ev(790, ZY, 1.25, 0));
  ustte(() => { const g = geri((T - t1 + 0.4) / 0.5); q.save(); q.translate(790, 470); q.scale(g, g); karaBulut(0, 0, 0.9, 1); q.restore(); simsek(790, 640, 0.5, t1 + 0.8); });
  kk('KIZ', { x: 290, s: 0.95, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: ik('KIZ', 290, 0.95, 560, 900), agiz: ag('KIZ'), egim: SW(0) });
  etiket('SAĞLIKSIZ', 420, 420, { px: 50, t0: t1, zemin: '#f2a8a0' });
};
// 10 — "biriyle evlendik diye onun bütün takım taklavatını da"
CK.takim = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6e6d8', '#d4b898');
  const t1 = kz('takım');
  kk('ERKEK', { x: 190, s: 0.9, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  kk('GELIN', { x: 380, s: 0.88, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  ustte(() => { const g = geri((T - kz('onun') - 0.0) / 0.5); q.save(); q.translate(790, 1330); q.scale(g, g); q.translate(-790, -1330); yigin(790, 1330, 1.0); q.restore(); });
  etiket('TAKIM TAKLAVAT', 700, 360, { px: 50, t0: t1 - 0.1 });
};
// 11 — "sahiplenmek zorunda değiliz kardeşim."
CK.sahiplen = (s) => {
  camK(s, 0.97, 1.03); oda3('#f2e6d8', '#cdb090');
  const t1 = kz('zorunda');
  kk('KIZ', { x: 330, s: 1.0, ifade: 'kizgin', bak: [1, 0], kolR: KOL.yan, kolL: { h: [200, -860] }, agiz: ag('KIZ'), egim: SW(0) });
  ustte(() => { yigin(800, 1330, 0.8); carpi(800, 980, 3.0, t1 - 0.1); });
};
// 12 — "Mesela ben, akraba olsun, aile olsun önemli değil."
CK.mesela = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6ecd8', '#c9a880');
  const t1 = kz('akraba'), t2 = kz('aile');
  kk('KIZ', { x: 260, s: 0.92, ifade: 'gurur', bak: [1, 0], kolR: KOL.yan, kolL: { h: [60, -500] }, agiz: ag('KIZ'), egim: SW(0) });
  if (T > t1 - 0.2) kk('TEYZE', { x: 640, s: 0.8, ifade: 'duz', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  if (T > t2 - 0.2) kk('HALK1', { x: 870, s: 0.8, ifade: 'duz', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  etiket('AKRABA', 640, 400, { px: 48, t0: t1 });
  etiket('AİLE', 870, 400, { px: 48, t0: t2, zemin: '#f2a8b8' });
};
// 13 — "Belli bir süre içerisinde kimse düzelmiyorsa,"
CK.duzelmiyor = (s) => {
  camK(s, 0.97, 1.03); oda3('#f2e6d8', '#cdb090');
  const ay = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS'], id = Math.min(4, Math.floor((T - s.c.a) * 1.8));
  kk('KIZ', { x: 190, s: 0.82, ifade: 'supheli', bak: [1, 0.2], kolR: KOL.yan, kolL: KOL.yan, agiz: ag('KIZ'), egim: SW(0) });
  kk('BABA', { x: 640, s: 0.8, ifade: 'kizgin', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('TEYZE', { x: 870, s: 0.78, ifade: 'kizgin', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  ustte(() => takvim(540, 360, 1.2, ay[id], ''));
};
// 14 — "vallahi de billah arama mesafe koyuyorum."
CK.mesafe = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6ecd8', '#c9a880');
  const t1 = kz('arama'), t2 = kz('mesafe');
  kk('KIZ', { x: 210, s: 0.9, ifade: 'kizgin', bak: [1, 0], kolR: KOL.yan, kolL: { h: [200, -760] }, agiz: ag('KIZ'), egim: SW(0) });
  kk('BABA', { x: 880, s: 0.78, ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  ustte(() => { telefon(540, 640, 0.9, Math.sin(T * 12) * 0.08 * (T < t1 + 0.6 ? 1 : 0)); carpi(540, 640, 1.2, t1 + 0.3); const g = geri((T - t2 + 0.2) / 0.4); if (g > 0) { q.save(); q.globalAlpha = g; cizgi([340, 1000, 740, 1000], 8); cizgi([340, 1000, 372, 980], 8); cizgi([340, 1000, 372, 1020], 8); cizgi([740, 1000, 708, 980], 8); cizgi([740, 1000, 708, 1020], 8); q.restore(); } });
  etiket('MESAFE', 540, 940, { px: 50, t0: t2 });
};
// 15 — "38 yaşındayım, bir daha bu yaşıma gelmeyeceğim, tamam mı?"
CK.yas = (s) => {
  camK(s, 0.97, 1.03); oda3('#f8e8d8', '#d4b898');
  kk('KIZ', { x: 270, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('KIZ', 270, 0.95, 560, 940), agiz: ag('KIZ'), egim: SW(0) });
  ustte(() => { balon(110, 520, 1, '#f2a8b8'); balon(990, 500, 1, '#f2d27a'); masaOn(760, 1130, 440); pastaF(760, 1130, 1.1); });
  parilti(720, 760, 26, s.c.a + 0.5); parilti(870, 700, 22, s.c.a + 1.0);
};
// 16 — "Elimden geleni yapıyor muyum? Yine de insanlar düzelmiyor mu?"
CK.elimden = (s) => {
  camK(s, 0.97, 1.03); oda3('#e8e0d4', '#bfae98');
  const t1 = kz('düzelmiyor');
  kk('KIZ', { x: 230, s: 0.92, ifade: 'mahcup', bak: [1, 0], kolR: ik('KIZ', 230, 0.92, 330, 900), kolL: ik('KIZ', 230, 0.92, 430, 900), agiz: ag('KIZ'), egim: SW(0), ter: 1 });
  ustte(() => kalp(385, 860, 44 + Math.sin(T * 4) * 3, '#ff6a88'));
  kk('HALK1', { x: 650, s: 0.82, ifade: 'kizgin', bak: [1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(1) });
  kk('TEYZE', { x: 850, s: 0.8, ifade: 'kizgin', bak: [1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(2) });
  sesYazi('...', 800, 420, { t0: t1, px: 110, rot: 0.05 });
};
// 17 — "Yapacak bir şey yok yani."
CK.yok = (s) => {
  camK(s, 0.97, 1.05); oda3('#f2e6d8', '#cdb090');
  kk('KIZ', { x: 540, s: 1.0, ifade: 'keyif', bak: [0, 0], kolR: { h: [-190, -540] }, kolL: { h: [190, -540] }, agiz: ag('KIZ'), egim: SW(0) });
  sesYazi('...', 800, 520, { t0: kz('yok'), px: 100, rot: 0.06, renk: '#c9b0d8' });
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
