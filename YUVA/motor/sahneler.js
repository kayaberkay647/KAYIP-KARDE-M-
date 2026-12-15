// YUVA — sahneler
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

// ================= ÇEKİMLER =================
// 1 — "En yanlış şey kız çocuğunu evlendirirken diyorlar ki kendini ezdirme"
CK.yanlis = (s) => {
  camK(s, 0.97, 1.03); dugunSalon();
  const t1 = kz('ezdirme');
  kk('TEYZE', { x: 250, s: 0.9, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: { h: [150, -620] }, egim: SW(0) });
  kk('GELIN', { x: 700, s: 0.92, ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  konusma(330, 440, 360, 120, 250, 560, () => yazi('Kendini ezdirme!', 330, 450, { px: 40, renk: CIZ, cizgi: 0 }), geri((T - t1 + 0.6) / 0.3));
  ustte(() => { balon(980, 520, 1, '#f2a8b8'); balon(1020, 560, 0.8, '#a8d4e8'); });
};
// 2 — "Daha baştan orada ezilecek, bunu böyle kabul ediyor"
CK.ezilecek = (s) => {
  camK(s, 0.97, 1.03); oda3('#e4dcec', '#bfae98');
  const t1 = kz('ezilecek'), dy = lerp(-300, 330, geri(klm((T - t1 + 0.4) / 0.5, 0, 1)) * 0.8 + 0.2 * yum(klm((T - t1 + 0.4) / 0.5, 0, 1)));
  kk('GELIN', { x: 540, s: 1.0, ifade: T > t1 ? 'uzgun' : 'normal', bak: [0, 0.3], kolR: KOL.yan, kolL: KOL.yan, titre: T > t1 ? 0.4 : 0, egim: T > t1 ? 0.02 : 0, ikon: [['!', t1 - 0.3]] });
  ustte(() => agirlik(540, dy * (s.u < 0.01 ? 0 : 1) + 80, 1.1));
};
// 3 — "Hayır ezilmeyecek, orası onun yuvası"
CK.yuva = (s) => {
  camK(s, 0.97, 1.04); dugunSalon();
  const t1 = kz('yuvası');
  kk('BABA', { x: 400, s: 1.0, ifade: 'kizgin', bak: [0.4, 0], kolR: { h: [-90, -540] }, kolL: { h: [210, -700 + Math.sin(T * 6) * 14] }, agiz: ag('BABA'), egim: SW(0) });
  ustte(() => { const g = geri((T - t1 + 0.2) / 0.4); if (g > 0) { q.save(); q.translate(850, 800); q.scale(g, g); q.translate(-850, -800); ev(850, 1000, 0.9); q.restore(); } });
};
// 4 — "Bir baba olarak kızımı evlendirdiğimde içimde"
CK.baba = (s) => {
  camK(s, 0.97, 1.03); dugunSalon();
  kk('BABA', { x: 360, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: { h: [120, -560] }, agiz: ag('BABA'), egim: SW(0) });
  kk('GELIN', { x: 740, s: 0.92, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  ustte(() => { balon(120, 520, 1, '#f2a8b8'); balon(980, 500, 1, '#f2d27a'); balon(1030, 560, 0.8, '#a8d4e8'); });
};
// 5 — "kor düştü. Hayatta böyle bir acı görmemiştim"
CK.kor = (s) => {
  camK(s, 0.97, 1.05); oda3('#e4dcec', '#bfae98');
  const t1 = kz('kor'), v = klm((T - t1 + 0.2) / 0.5, 0, 1);
  kk('BABA', { x: 540, s: 1.0, ifade: v >= 1 ? 'uzgun' : 'normal', bak: [0, 0.2], kolR: v >= 1 ? KOL.gogus[0] : KOL.yan, kolL: v >= 1 ? KOL.gogus[1] : KOL.yan, titre: v >= 1 ? 0.3 : 0, egim: SW(0) });
  ustte(() => { if (v > 0 && v < 1) kor(540, lerp(-80, 815, v * v), 1.2); if (v >= 1) { kor(540, 815 + Math.sin(T * 8) * 3, 0.7 + Math.sin(T * 8) * 0.05); } });
  if (v >= 1) parilti(660, 660, 26, t1 + 0.3);
};
// 6 — "Ciğerimi söküp aldılar benden"
CK.ciger = (s) => {
  camK(s, 0.97, 1.0); gok('#cfe4ee', '#f6eed8', 1250); bulut(100 + T * 3, 220, 0.9); bulut(700, 340, 0.7);
  q.fillStyle = '#c8c4bc'; q.fillRect(-1200, 1200, 3480, 1000); cizgi([-1200, 1200, 2300, 1200], 8);
  q.fillStyle = '#e8e4dc'; for (let i = 0; i < 12; i++) q.fillRect(-300 + i * 200 + ((T * 0) | 0), 1270, 110, 14);
  const ax = lerp(650, 1450, yum(klm(s.p * 1.05, 0, 1)));
  ustte(() => dugunArac(ax, 1300, 1.0));
  kk('BABA', { x: 260, s: 1.0, ifade: 'uzgun', bak: [1, 0], kolR: KOL.gogus[0], kolL: { h: [190, -620] }, agiz: ag('BABA'), egim: SW(0) });
};
// 7 — "Ancak Allah'ın emridir."
CK.emir = (s) => {
  camK(s, 0.97, 1.04); oda3('#e8e0f0', '#bfae98');
  huzme(540, 250, s.c.a);
  kk('BABA', { x: 540, s: 1.0, ifade: 'normal', bak: [0, -0.7], kolR: { h: [-190, -700] }, kolL: { h: [190, -700] }, agiz: ag('BABA'), egim: SW(0) });
};
// 8 — "yüzü gülüyor mutlu ya bu bana yeter"
CK.mutlu = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6e6d8', '#d4b898');
  kk('GELIN', { x: 340, s: 0.92, ifade: 'keyif', bak: [1, 0], kolR: KOL.yan, kolL: ik('GELIN', 340, 0.92, 520, 900), egim: SW(0) });
  kk('ERKEK', { x: 740, s: 0.95, ifade: 'mutlu', bak: [-1, 0], kolR: ik('ERKEK', 740, 0.95, 560, 900), kolL: KOL.yan, egim: SW(2) });
  for (let i = 0; i < 4; i++) { const v = mod(T * 1.1 + i / 4, 1); ustte(() => { q.globalAlpha = 1 - v; kalp(420 + i * 90, 560 - v * 160, 16 + (i % 2) * 5, '#ff6a88'); q.globalAlpha = 1; }); }
};
// 9 — "Giderken de dedim evladım ben yine senin babanım ölmedim"
CK.giderken = (s) => {
  camK(s, 0.97, 1.03); kapiOda();
  kk('BABA', { x: 450, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('BABA', 450, 0.95, 700, 800), agiz: ag('BABA'), egim: SW(0) });
  kk('GELIN', { x: 830, s: 0.9, ifade: 'uzgun', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  ustte(() => { sekil(rr(920, 1130, 150, 110, 10), '#a8472e', 8); cizgi([995, 1130, 995, 1240], 5); sekil(rr(965, 1095, 60, 38, 8), null, 6); });
};
// 10 — "Bu da yine senin annen o da ölmedi"
CK.anne = (s) => {
  camK(s, 0.97, 1.03); kapiOda();
  kk('BABA', { x: 380, s: 0.88, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: { h: [170, -620] }, agiz: ag('BABA'), egim: SW(0) });
  kk('ANNE2', { x: 700, s: 0.88, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('GELIN', { x: 980, s: 0.8, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
};
// 11 — "Sadece sen yuvanı kurdun"
CK.yuvani = (s) => {
  camK(s, 0.97, 1.03); gok('#cfe4ee', '#f6eed8', 1250); bulut(160 + T * 3, 240, 0.9); bulut(760, 360, 0.7);
  q.fillStyle = '#b8d4a0'; q.fillRect(-1200, 1200, 3480, 1000); cizgi([-1200, 1200, 2300, 1200], 8);
  ev(800, 1240, 1.15);
  kk('GELIN', { x: 330, s: 0.92, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  kk('ERKEK', { x: 560, s: 0.88, ifade: 'mutlu', bak: [1, 0], kolR: { h: [-60, -520] }, kolL: KOL.yan, egim: SW(1) });
  ustte(() => { if (T > kz('yuvanı')) { const g = geri((T - kz('yuvanı')) / 0.3); q.save(); q.translate(440, 790); q.scale(g, g); sekil(el(0, 0, 22, 22), '#e8c060', 6); cizgi([0, 0, 50, 24], 8, '#e8c060'); q.restore(); } });
};
// 12 — "Gittiğin yerde gittiğin yerin biriciği ol"
CK.biricik = (s) => {
  camK(s, 0.97, 1.03); oda3('#f6e6d8', '#d4b898');
  const t1 = kz('biriciği');
  kk('GELIN', { x: 380, s: 0.92, ifade: 'keyif', bak: [1, 0], kolR: KOL.yan, kolL: ik('GELIN', 380, 0.92, 560, 880), egim: SW(0) });
  kk('TEYZEK', { x: 740, s: 0.9, ifade: 'mutlu', bak: [-1, 0], kolR: ik('TEYZEK', 740, 0.9, 520, 880), kolL: KOL.yan, egim: SW(1) });
  etiket('BİRİCİK', 540, 330, { px: 70, renk: CIZ, zemin: '#ffd23a', t0: t1 - 0.2 });
  ustte(() => { if (T > t1) for (let i = 0; i < 3; i++) { const v = mod((T - t1) * 1.2 + i / 3, 1); q.globalAlpha = 1 - v; kalp(440 + i * 100, 640 - v * 140, 16, '#ff6a88'); q.globalAlpha = 1; } });
};
// 13 — "Ama gittiğin yerin biriciği olmanın yolu da orayı biricik kabul etmektir"
CK.kabul = (s) => {
  camK(s, 0.97, 1.03); gok('#cfe4ee', '#f6eed8', 1250); bulut(160 + T * 3, 240, 0.9);
  q.fillStyle = '#b8d4a0'; q.fillRect(-1200, 1200, 3480, 1000); cizgi([-1200, 1200, 2300, 1200], 8);
  ev(790, 1240, 1.2);
  const t1 = kz('orayı');
  kk('GELIN', { x: 310, s: 0.95, ifade: 'keyif', bak: [1, 0], kolR: KOL.gogus[0], kolL: ik('GELIN', 310, 0.95, 540, 850), egim: SW(0) });
  ustte(() => { if (T > t1) { const v = mod((T - t1) * 0.9, 1); kalp(lerp(380, 700, v), 900 - Math.sin(v * PI) * 120, 18 + 6 * Math.sin(v * PI), '#ff6a88'); } });
};
// 14 — "Başka bir yuvan yok senin"
CK.yuvan = (s) => {
  camK(s, 0.97, 1.03); gok('#cfe4ee', '#f6eed8', 1250); bulut(100 + T * 3, 260, 0.9);
  q.fillStyle = '#b8d4a0'; q.fillRect(-1200, 1200, 3480, 1000); cizgi([-1200, 1200, 2300, 1200], 8);
  ev(800, 1240, 1.1);
  kk('BABA', { x: 260, s: 0.95, ifade: 'normal', bak: [1, 0], kolR: KOL.yan, kolL: ik('BABA', 260, 0.95, 560, 860), agiz: ag('BABA'), egim: SW(0) });
  kk('GELIN', { x: 500, s: 0.85, ifade: 'normal', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
};
// 15 — "Dinin ve namusun tehlikeye girmedikçe"
CK.din = (s) => {
  camK(s, 0.97, 1.03); oda3('#e4dcec', '#bfae98');
  const t1 = kz('dinin'), t2 = kz('namusun'), t3 = kz('tehlikeye');
  kk('BABA', { x: 540, s: 0.95, ifade: 'normal', bak: [0, 0], kolR: KOL.bel[0], kolL: { h: [150, -1010] }, agiz: ag('BABA'), egim: SW(0) });
  etiket('DİN', 250, 400, { px: 64, renk: '#fff', zemin: '#4a8a6a', t0: t1 }); etiket('NAMUS', 830, 400, { px: 64, renk: '#fff', zemin: '#a05a6a', t0: t2 });
  ustte(() => { if (T > t3) { const g = klm((T - t3) / 0.6, 0, 1); firtina(g * 0.5); } });
};
// 16 — "her şeye göğüs ger"
CK.gogus = (s) => {
  camK(s, 0.97, 1.04); oda3('#d8d4e0', '#b0a290');
  const g = sl(s.u, 0, 0.5);
  ustte(() => karaBulut(300, 220, 1.4, 0.9));
  kk('GELIN', { x: 540, s: 1.0, ifade: 'gurur', bak: [0.6, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], egim: -0.03 * g + SW(1) });
  ustte(() => firtina(g));
};
// 17 — "Demedim. Beğenmezsen geri gel."
CK.demedim = (s) => {
  camK(s, 0.97, 1.04); dugunSalon();
  const t1 = kz('beğenmezsen');
  kk('BABA', { x: 540, s: 1.0, ifade: 'kizgin', bak: [0, 0], kolR: { h: [-170, -620 + Math.sin(T * 9) * 20] }, kolL: { h: [170, -620 + Math.sin(T * 9 + 1) * 20] }, agiz: ag('BABA'), egim: SW(0) });
  konusma(540, 400, 640, 130, 540, 540, () => { yazi('Beğenmezsen geri gel', 540, 412, { px: 42, renk: CIZ, cizgi: 0 }); cizgi([60, 380, 1020, 440], 14, '#e04a4a'); }, geri((T - t1 + 0.1) / 0.3));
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
