// DAGINIK — sahneler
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

// ================= ÇEKİMLER =================
const bardak = (x, y) => cay(x, y, 0.8);
// 1 — "Biz annemin evden çıkarken evi dağınık bırakma ihtimalimiz yok."
CK.cikar = (s) => {
  camK(s, 0.97, 1.03); salon2(0);
  kk('ANNE2', { x: 430, s: 0.95, ifade: 'gurur', bak: [1, 0], kolR: KOL.bel[0], kolL: ik('ANNE2', 430, 0.95, 700, 900), egim: SW(0) });
  parilti(700, 1000, 30, s.c.a + 0.4); parilti(900, 900, 26, s.c.a + 0.7); parilti(260, 1100, 24, s.c.a + 1.0);
};
// 2 — "Ya olur da misafirle beraber eve gelirsek,"
CK.gelirsek = (s) => {
  camK(s, 0.97, 1.03); salon2(0, 0, 1);
  const t1 = s.c.a + 0.5;
  kk('HALK1', { x: 400, s: 0.85, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  kk('HALK2', { x: 600, s: 0.85, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('ANNE2', { x: 920, s: 0.9, ifade: 'sasir', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, titre: 0.4, ikon: [['!', t1 + 0.4]] });
  sesYazi('DİNG DONG', 300, 380, { t0: t1 - 0.3, px: 80, rot: -0.1 });
};
// 3 — "ya olur da misafir de bizle beraber bir kahve içelim sizde derse ihtimaline karşı"
CK.kahve = (s) => {
  camK(s, 0.97, 1.03); salon2(0);
  const t1 = kz('kahve');
  kk('ANNE2', { x: 280, s: 0.92, ifade: 'sasir', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, titre: 0.3, egim: SW(0) });
  kk('HALK1', { x: 700, s: 0.8, otur: 1, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('HALK2', { x: 890, s: 0.8, otur: 1, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  ustte(() => { bardak(640, 1100); bardak(830, 1100); });
  konusma(620, 420, 400, 120, 740, 620, () => yazi('Bir kahve içelim?', 620, 430, { px: 40, renk: CIZ, cizgi: 0 }), geri((T - t1 + 0.4) / 0.3));
};
// 4 — "bizim ev sürekli çiçek gibidir."
CK.cicek = (s) => {
  camK(s, 0.97, 1.04); salon2(0);
  ustte(() => { for (const x of [200, 780]) { sekil(rr(x - 70, 1000, 140, 24, 8), '#b88a58', 7); sekil(rr(x - 12, 1024, 24, 266), '#b88a58', 6); vazo(x, 1000, 0.9); } });
  kk('ANNE2', { x: 490, s: 1.0, ifade: 'gurur', bak: [0, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], egim: SW(0) });
  parilti(330, 600, 34, s.c.a + 0.2); parilti(690, 520, 30, s.c.a + 0.5);
};
// 5 — "Annem yatmadan önce evi toparlar."
CK.toparlar = (s) => {
  camK(s, 0.97, 1.03);
  const t1 = kz('toparlar') + 0.3; salon2(T < t1 ? 1 : 0, 1);
  const sw = Math.sin(T * 6) * 0.4;
  kk('ANNE2', { x: 400, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: { h: [150, -420] }, egim: SW(0) });
  ustte(() => { q.save(); q.translate(570, 1010); q.rotate(0.35 + sw * 0.3); cizgi([0, -140, 0, 190], 10, '#8a5a32'); sekil(() => { q.moveTo(-36, 190); q.lineTo(36, 190); q.lineTo(50, 270); q.lineTo(-50, 270); q.closePath(); }, '#d8b060', 7); q.restore(); });
  if (T > t1) { parilti(500, 1250, 30, t1); parilti(700, 1180, 26, t1 + 0.2); }
};
// 6 — "Neymiş? Gece uykusunda ölürmüş de"
CK.olurmus = (s) => {
  camK(s, 0.97, 1.03); oda3('#3a4668', '#4a4258');
  yatak(540, 640);
  kk('ANNE2', { x: 540, s: 0.95, otur: 1, ifade: 'uyku', bak: [0, 0.2], kolR: KOL.kucak, kolL: KOL.kucak });
  ustte(() => battaniye(540, GY - 486 * 0.92, 0.92, 0, '#b098c4', 1.3));
  sesYazi('Zzz', 780, 540, { t0: s.c.a + 0.2, px: 90, rot: 0.1, renk: '#c9b0d8' });
  ustte(() => { if (T > kz('ölürmüş')) { q.globalAlpha = klm((T - kz('ölürmüş')) / 0.5, 0, 1); turuncuHale(540, 330, 66); q.globalAlpha = 1; } });
};
// 7 — "eve ziyarete, taziyeye gelenler Hatice'nin de evi ne kadar"
CK.taziye = (s) => {
  camK(s, 0.97, 1.03); salon2(1, 0, 1);
  kk('TEYZEK', { x: 420, s: 0.9, ifade: 'duz', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  kk('CN1', { x: 640, s: 0.9, ifade: 'duz', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
};
// 8 — "dağınık diye arkasından söylenirlermiş."
CK.soylenir = (s) => {
  camK(s, 0.97, 1.03); salon2(1);
  const t1 = kz('dağınık');
  kk('TEYZEK', { x: 300, s: 0.92, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: { h: [70, -740] }, egim: SW(0) });
  kk('CN1', { x: 520, s: 0.92, ifade: 'supheli', bak: [-1, 0], kolR: { h: [-70, -740] }, kolL: KOL.yan, egim: SW(1) });
  konusma(380, 470, 360, 110, 330, 620, () => yazi('Dağınık!', 380, 482, { px: 44, renk: CIZ, cizgi: 0 }), geri((T - t1 + 0.1) / 0.3));
};
// 9 — "Kız benden ben ölmüşüm gitmişim benden sonrası tufan."
CK.tufan = (s) => {
  camK(s, 0.97, 1.03); salon2(1);
  const su = 1300 - 90 * sl(s.u, 0.2, 1.8);
  kk('KIZ', { x: 540, s: 1.0, ifade: 'keyif', bak: [0, 0], kolR: { h: [-170, -560] }, kolL: { h: [170, -560] }, agiz: ag('KIZ'), egim: SW(0) });
  ustte(() => {
    q.save(); q.fillStyle = 'rgba(90,160,210,0.55)'; q.fillRect(-100, su, 1300, 900);
    q.beginPath(); for (let x = -100; x <= 1180; x += 20) q.lineTo(x, su + Math.sin(x * 0.03 + T * 4) * 10); q.lineWidth = 8; q.strokeStyle = '#5a9cd0'; q.stroke();
    sekil(el(250 + Math.sin(T * 2) * 20, su + 10, 40, 16), '#d86a4a', 5); sekil(rr(780, su - 30 + Math.sin(T * 2.4) * 8, 100, 40, 14), '#e8c24a', 5);
    q.restore();
  });
  sesYazi('TUFAN', 540, 400, { t0: kz('tufan'), px: 110, rot: -0.08, renk: '#7ad0ff' });
};
// 10 — "Yani ben onlar benim arkamdan konuşsalar, gıyabımda konuşsalar, benim sence umurumda olur mu kız?"
CK.umrumda = (s) => {
  camK(s, 0.97, 1.03); salon2(1);
  const t1 = kz('onlar');
  kk('TEYZEK', { x: 150, s: 0.58, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: { h: [60, -740] }, egim: SW(0) });
  kk('CN1', { x: 930, s: 0.58, ifade: 'supheli', bak: [-1, 0], kolR: { h: [-60, -740] }, kolL: KOL.yan, egim: SW(1) });
  kk('KIZ', { x: 540, s: 1.0, ifade: 'supheli', bak: [0, 0], kolR: { h: [-190, -540] }, kolL: { h: [190, -540] }, agiz: ag('KIZ'), egim: SW(2) });
  konusma(190, 640, 200, 90, 160, 760, () => yazi('...', 190, 650, { px: 50, renk: CIZ, cizgi: 0 }), geri((T - t1 + 0.1) / 0.3));
  konusma(890, 640, 200, 90, 920, 760, () => yazi('...', 890, 650, { px: 50, renk: CIZ, cizgi: 0 }), geri((T - t1 - 0.5) / 0.3));
};
// 11 — "Ben gitmişim bu dünyadan artık yansın koltuğu, yansın halısı yani umurumda mı sence?"
CK.yansin = (s) => {
  camK(s, 0.97, 1.03); salon2(0);
  kk('KIZ', { x: 790, s: 0.95, otur: 1, ifade: 'keyif', bak: [-0.3, 0], kolR: KOL.kucak, kolL: KOL.kucak, agiz: ag('KIZ'), egim: SW(0) });
  ustte(() => {
    const a = klm((T - s.c.a - 0.9) / 0.6, 0, 1), b = klm((T - kz('halısı') + 0.2) / 0.6, 0, 1);
    q.globalAlpha = a; alev(565, 1090, 0.85); alev(1015, 1090, 0.85); q.globalAlpha = 1;
    q.globalAlpha = b; alev(300, 1325, 1.0); alev(440, 1325, 0.8); q.globalAlpha = 1;
    cay(700, 1250, 0.9);
  });
};
// 12 — "Neymiş efendim oradaki çöpü, banyonun tuvalet kağıdının biriktiği çöpü atmamız lazım gece yatmadan önce."
CK.banyo = (s) => {
  camK(s, 0.97, 1.03); banyoD();
  kk('ANNE2', { x: 330, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('ANNE2', 330, 0.95, 620, 1000), egim: SW(0) });
  ustte(() => { kova(780, ZY, 1.1, 1); tuvKagit(640, 760, 1.2); });
  sesYazi('?', 780, 540, { t0: kz('çöpü'), px: 110, rot: 0.1 });
};
// 13 — "Niye? Dan diye sabah kahvaltıya biri gelebilir. Gelsin, ölüp bir gidelim bakalım"
CK.kahvalti = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6ecd8', '#c9a880');
  kk('KIZ', { x: 170, s: 0.88, ifade: 'gurur', bak: [1, 0], kolR: KOL.yan, kolL: { h: [160, -560 + Math.sin(T * 4) * 12] }, agiz: ag('KIZ'), egim: SW(0) });
  kk('HALK1', { x: 920, s: 0.85, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  ustte(() => kahvaltiMasa(545, 1100));
  sesYazi('DİNG DONG', 760, 420, { t0: kz('biri') - 0.2, px: 80, rot: 0.1 });
};
// 14 — "Hatice'nin evinde tuvaletin çöp kutusu dolu mu değil mi ona mı bakacaklar yani?"
CK.cop = (s) => {
  camK(s, 0.97, 1.03); banyoD();
  kk('KIZ', { x: 230, s: 0.9, ifade: 'sasir', bak: [1, 0], kolR: { h: [-170, -560] }, kolL: { h: [170, -560] }, agiz: ag('KIZ'), egim: SW(0) });
  kk('HALK1', { x: 940, s: 0.82, ifade: 'supheli', bak: [-1, 0], kolR: ik('HALK1', 940, 0.82, 780, 900), kolL: KOL.yan, egim: 0.04 + SW(1) });
  ustte(() => { kova(620, ZY, 1.25, 1); bugec(770, 900, 1.0); });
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
