// GORUSME — sahneler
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
// ===== GORUSME =====
function takvimC(x, y, k, ay) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-80, -100, 160, 200, 12), '#fbf6e8', 7); sekil(rr(-80, -100, 160, 50, 12), '#d8484a', 7);
  yazi('AY', 0, -74, { px: 32, renk: '#fff', cizgi: 0 }); yazi(String(ay), 0, 20, { px: 90, renk: CIZ, cizgi: 0 });
  q.restore();
}
function saatC(x, y, r, hiz) {
  sekil(el(x, y, r, r), '#f6f2ea', 8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cizgi([x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92], 5); }
  const a1 = T * hiz, a2 = T * hiz / 12;
  cizgi([x, y, x + Math.sin(a1) * r * 0.78, y - Math.cos(a1) * r * 0.78], 6); cizgi([x, y, x + Math.sin(a2) * r * 0.5, y - Math.cos(a2) * r * 0.5], 9);
  sekil(el(x, y, 8, 8), CIZ, 0);
}
function bolunmusOda() {
  duvarZemin('#d8e0e4', '#b89c7c');
  q.fillStyle = '#ece4d4'; q.beginPath(); q.rect(540, -800, 1760, ZY + 800); q.fill();
  q.fillStyle = '#dccfb6'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  q.strokeStyle = 'rgba(80,50,30,0.14)'; q.lineWidth = 4; for (let y = ZY + 90; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  sekil(rr(528, -800, 24, ZY + 800, 0), '#8a7a62', 6);
}
function kanepeC(x, renk) { sekil(rr(x - 230, 1000, 460, 280, 40), renk, 8); sekil(rr(x - 260, 1090, 70, 200, 26), renk, 8); sekil(rr(x + 190, 1090, 70, 200, 26), renk, 8); }
function park() {
  gok('#cfe6f2', '#f8efd8', 1000);
  tepe(900, 240, 140, '#c1d6a0', 0.6, false); tepe(1010, 190, 110, '#a4c07e', 2.2);
  q.fillStyle = '#93b46e'; q.fillRect(-1200, 1130, 3480, 1500); cizgi([-1200, 1130, 2300, 1130], 8);
  agac(110, 1130, 0.9, '#6a9a5a'); agac(1000, 1130, 0.85, '#6f9a5a');
  q.strokeStyle = 'rgba(60,90,40,0.18)'; q.lineWidth = 4; for (let y = 1220; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function kafe() {
  duvarZemin('#e8dfcc', '#b99a78');
  q.fillStyle = '#d9ccb0'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  sekil(rr(110, 260, 260, 330, 8), '#cfe4ee', 8); cizgi([240, 260, 240, 590], 6); cizgi([110, 425, 370, 425], 6);
  sekil(rr(700, 330, 260, 190, 8), '#f6efe0', 8); cizgi([740, 390, 920, 390], 5, '#b9b2a0'); cizgi([740, 440, 900, 440], 5, '#b9b2a0');
}
function fincan(x, y, k) { q.save(); q.translate(x, y); q.scale(k, k); sekil(() => { q.moveTo(-34, -40); q.lineTo(34, -40); q.quadraticCurveTo(30, 6, 0, 8); q.quadraticCurveTo(-30, 6, -34, -40); q.closePath(); }, '#fbf8f0', 5); sekil(el(0, -40, 34, 9), '#7a4a32', 4); cizgi([34, -26, 50, -20, 44, -6, 32, -8], 5); q.restore(); }
function sohbet(t) {
  // telefon: gövde + ekran
  sekil(rr(190, 250, 700, 1260, 64), '#26262e', 9); sekil(rr(214, 276, 652, 1208, 44), '#efe7d6', 5);
  q.save(); q.beginPath(); q.roundRect(214, 276, 652, 1208, 44); q.clip();
  q.fillStyle = '#d8cfbc'; q.fillRect(214, 276, 652, 130);
  sekil(el(290, 346, 40, 40), '#b9b2a0', 4); yazi('Kanka', 360, 336, { px: 40, renk: CIZ, cizgi: 0, hiza: 'left' }); yazi('çevrimiçi', 360, 378, { px: 26, renk: '#6a6458', cizgi: 0, hiza: 'left' });
  const g0 = geri((t - 0.3) / 0.3);
  if (g0 > 0) { q.save(); q.translate(540, 470); q.scale(g0, g0); sekil(rr(-170, -30, 340, 60, 20), '#e8e0cc', 5); yazi('26 Kasım 2019', 0, 2, { px: 30, renk: '#5a5448', cizgi: 0 }); q.restore(); }
  const g1 = geri((t - 0.9) / 0.3);
  if (g1 > 0) { q.save(); q.translate(850, 590); q.scale(g1, g1); q.translate(-850, -590); sekil(rr(450, 545, 400, 100, 26), '#cfe8b8', 6); yazi('kanka kesin buluşalım', 650, 580, { px: 32, renk: CIZ, cizgi: 0 }); yazi('08:42 ✓✓', 800, 622, { px: 22, renk: '#6a7a5a', cizgi: 0 }); q.restore(); }
  const g2 = geri((t - 1.6) / 0.3);
  if (g2 > 0) { q.save(); q.translate(300, 720); q.scale(g2, g2); q.translate(-300, -720); sekil(rr(234, 680, 200, 80, 24), '#fbf8f0', 6); yazi('tamam', 334, 712, { px: 32, renk: CIZ, cizgi: 0 }); yazi('08:42', 390, 748, { px: 22, renk: '#8a8478', cizgi: 0 }); q.restore(); }
  q.restore();
}

// ================= ÇEKİMLER =================
const bakG = (x) => ({ bak: [x, -0.05] });
// 1 — "Yakın arkadaşlığın en büyük kuralı nedir biliyor musun?"
CK.kural = (s) => {
  camK(s, 0.97, 1.03); ofis();
  sinifTahta(110, 50, 860, 320);
  yazi('YAKIN ARKADAŞLIK', 540, 130, { px: 62, renk: '#f4f0e4', cizgi: 0 }); yazi('EN BÜYÜK KURAL', 540, 225, { px: 76, renk: '#f2c24a', cizgi: 0 });
  yazi('?', 540, 315, { px: 90, renk: '#f4f0e4', cizgi: 0 });
  kk('ARK2', { x: 270, ifade: 'normal', bak: [1, -0.2], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  kk('ARK1', { x: 800, ifade: 'mutlu', bak: [-1, -0.2], kolR: ik('ARK1', 800, 1, 650, 700), kolL: KOL.yan, agiz: ag('ARK1'), egim: SW(0) });
};
// 2 — "görüşmemek."
CK.gorusmemek = (s) => {
  camK(s, 1.0, 1.06); ofis();
  sinifTahta(110, 50, 860, 320);
  yazi('YAKIN ARKADAŞLIK', 540, 130, { px: 62, renk: '#f4f0e4', cizgi: 0 }); yazi('EN BÜYÜK KURAL', 540, 225, { px: 76, renk: '#f2c24a', cizgi: 0 });
  const g = geri((s.u - 0.1) / 0.25); q.save(); q.translate(540, 315); q.scale(g, g); yazi('GÖRÜŞMEMEK', 0, 0, { px: 84, renk: '#f4f0e4', cizgi: 0 }); q.restore();
  kk('ARK2', { x: 270, ifade: 'sasir', bak: [1, -0.2], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1), ikon: [['!', s.c.a + 0.2]] });
  kk('ARK1', { x: 800, ifade: 'gurur', bak: [-1, -0.2], kolR: ik('ARK1', 800, 1, 650, 700), kolL: KOL.yan, agiz: ag('ARK1'), egim: SW(0) });
};
// 3 — "Ne kadar uzun süre görüşmüyorsan"
CK.uzun = (s) => {
  camK(s, 0.97, 1.02); bolunmusOda();
  kanepeC(270, '#7f9a76'); kanepeC(810, '#9a8aa8');
  const ay = 1 + Math.floor(T * 7) % 12;
  takvimC(270, 210, 0.8, ay); takvimC(810, 210, 0.8, 1 + (ay + 5) % 12); saatC(430, 190, 56, 12); saatC(950, 190, 56, 12);
  kk('ARK2', { x: 270, ifade: 'duz', bak: [0, 0.4], kolR: { h: [-30, -480] }, elR: () => telefon(), kolL: KOL.yan, egim: SW(1) });
  kk('ARK1', { x: 810, ifade: 'duz', bak: [0, 0.4], kolR: { h: [-30, -480] }, elR: () => telefon(), kolL: KOL.yan, egim: SW(0) });
};
// 4 — "ama yakın arkadaş olduğunu hissediyorsan gerçekten"
CK.hisset = (s) => {
  camK(s, 0.97, 1.02); bolunmusOda();
  kanepeC(270, '#7f9a76'); kanepeC(810, '#9a8aa8');
  kk('ARK2', { x: 270, ifade: 'keyif', bak: [1, -0.2], kolR: KOL.yan, kolL: KOL.gogus || KOL.yan, egim: SW(1) });
  kk('ARK1', { x: 810, ifade: 'keyif', bak: [-1, -0.2], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  ustte(() => { for (let i = 0; i < 4; i++) { const v = mod(T * 0.5 + i / 4, 1), x = i % 2 ? lerp(750, 330, v) : lerp(330, 750, v); q.globalAlpha = Math.sin(v * PI); kalp(x, 700 - Math.sin(v * PI) * 80, 30, '#f08aa0'); q.globalAlpha = 1; } });
  etiket('♥', 540, 380, { t0: kz('gerçekten') - 0.5, px: 70, rot: 0.04, zemin: '#f6a89a' });
};
// 5 — "yakın arkadaşındır."
CK.yakin = (s) => {
  camK(s, 1.0, 1.06); park();
  kk('ARK2', { x: 290, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('ARK2', 290, 1, 540, 760), egim: SW(1) });
  kk('ARK1', { x: 790, ifade: 'mutlu', bak: [-1, 0], kolR: ik('ARK1', 790, 1, 540, 760), kolL: KOL.yan, egim: SW(0) });
  etiket('YAKIN ARKADAŞ', 540, 300, { t0: s.c.a + 0.1, px: 64, rot: -0.03, zemin: '#bfe0c8' });
  onay(540, 470, 1.3, s.c.a + 0.3); parilti(280, 560, 16, s.c.a + 0.4); parilti(820, 520, 16, s.c.a + 0.5);
};
// 6 — "görüşme, napcan görüşüp?"
CK.gorusme = (s) => {
  camK(s, 0.97, 1.03); kafe();
  sekil(rr(300, 1060, 480, 36, 10), '#b07a44', 8); for (const dx of [340, 740]) cizgi([dx, 1096, dx, 1290], 22, '#8a5a32'); fincan(440, 1056, 1.0); fincan(640, 1056, 1.0);
  const tg = kz('görüşme'), tn = kz('napcan');
  kk('ARK1', { x: 160, ifade: 'mahcup', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0), ikon: [['?', tn]] });
  kk('ARK2', { x: 900, ifade: T > tn - 0.1 ? 'supheli' : 'kizgin', bak: [-1, 0], kolR: T > tn - 0.1 ? KOL.ac : { h: [-130, -640] }, kolL: T > tn - 0.1 ? KOL.ac : KOL.yan, agiz: ag('ARK2'), egim: SW(1) });
  etiket('GÖRÜŞME!', 760, 360, { t0: tg - 0.1, px: 64, rot: 0.04, zemin: '#f6a89a' });
};
// 7 — "yakın arkadaşın zaten."
CK.zaten = (s) => {
  camK(s, 1.0, 1.05); park();
  kk('ARK1', { x: 330, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(0) });
  kk('ARK2', { x: 740, ifade: 'mutlu', bak: [-1, 0], kolR: ik('ARK2', 740, 1, 480, 780 + Math.sin(T * 8) * 12), kolL: KOL.yan, agiz: ag('ARK2'), egim: SW(1) });
  parilti(540, 560, 18, s.c.a + 0.3);
};
// 8 — WhatsApp sohbeti
CK.chat = (s) => {
  kam([540, 880, 1.0], [540, 880, 1.08], s.p);
  duvarZemin('#cfc8bc', '#b0a898');
  sohbet(s.u);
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
