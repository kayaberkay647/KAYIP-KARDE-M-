// SUKUR — sahneler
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
// hayvanlar (ADAM)
function kopek(x, y, s, o = {}) {
  const ph = o.yuru ? T * 12 : 0, kuy = Math.sin(T * 22) * 0.5;
  q.save(); q.translate(x, y); q.scale(s * (o.cevir || 1), s);
  q.fillStyle = 'rgba(40,30,40,0.15)'; q.beginPath(); q.ellipse(0, 2, 150, 18, 0, 0, TAU); q.fill();
  const r1 = '#c8935a', r2 = '#8a5a30';
  // kuyruk
  q.save(); q.translate(-110, -150); q.rotate(-0.6 + kuy); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-30, -40, -20, -80); q.lineWidth = 30; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 18; q.strokeStyle = r1; q.stroke(); q.restore();
  // bacaklar
  for (const [lx, f] of [[-80, 0], [-50, PI], [60, PI], [90, 0]]) { const a = Math.sin(ph + f) * 0.4; q.save(); q.translate(lx, -110); q.rotate(a); sekil(rr(-17, 0, 34, 104, 14), lx === -50 || lx === 60 ? r2 : r1, 7); q.restore(); }
  sekil(el(0, -140, 130, 62), r1);
  sekil(el(30, -120, 50, 34), '#f2e2c8', 0);
  // baş
  q.save(); q.translate(130, -210 + Math.sin(T * 8) * 3);
  sekil(el(0, 0, 66, 60), r1);
  sekil(el(56, 24, 48, 32), '#f2e2c8');
  sekil(el(98, 10, 16, 13), CIZ, 0);
  sekil(() => { q.moveTo(-30, -40); q.bezierCurveTo(-90, -40, -80, 40, -50, 50); q.quadraticCurveTo(-30, 10, -20, -36); q.closePath(); }, r2, 7);
  sekil(el(14, -14, 14, 16), '#fff', 5); q.fillStyle = CIZ; q.beginPath(); q.arc(18, -12, 8, 0, TAU); q.fill();
  if (o.dil !== 0) sekil(() => { q.moveTo(60, 46); q.quadraticCurveTo(70, 82 + Math.sin(T * 14) * 6, 84, 50); q.closePath(); }, '#f07a8a', 5);
  q.restore();
  q.restore();
}
function kus(x, y, s = 1, o = {}) {
  const ot = o.ot || 0, uc = o.uc || 0;
  q.save(); q.translate(x, y); q.scale(s * (o.yon || 1), s);
  if (!uc) { cizgi([-8, -24, -12, 0], 5); cizgi([12, -24, 10, 0], 5); cizgi([-20, 0, -2, 0], 5); cizgi([0, 0, 18, 0], 5); }
  q.save(); q.translate(-30, -52); q.rotate(-0.25 + (uc ? Math.sin(T * 30) * 0.15 : Math.sin(T * 3) * 0.05));
  sekil(() => { q.moveTo(0, -10); q.lineTo(-86, -26); q.lineTo(-90, 4); q.lineTo(0, 12); q.closePath(); }, '#6e5034', 6); q.restore();
  const govde = el(0, -56, 58, 38, -0.12);
  sekil(govde, '#94704a', 7);
  q.save(); q.beginPath(); govde(); q.clip(); q.fillStyle = '#dcc7a2'; q.beginPath(); q.ellipse(22, -36, 44, 26, -0.3, 0, TAU); q.fill(); q.restore();
  q.beginPath(); govde(); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke();
  // kanat
  q.save(); q.translate(-6, -62);
  if (uc) { q.rotate(-0.9 + Math.sin(T * 34) * 0.9); sekil(el(-14, -30, 24, 46, 0.2), '#7a5a3c', 6); }
  else { q.rotate(0.12 + ot * 0.25 * Math.sin(T * 18)); sekil(el(-16, 0, 42, 22, 0.08), '#7a5a3c', 6); cizgi([-40, 4, -6, 4], 4, 'rgba(0,0,0,0.25)'); }
  q.restore();
  // baş (öterken yukarı kalkar)
  q.save(); q.translate(40, -84); q.rotate(-ot * 0.35);
  // gaga
  const ac = ot * 0.42;
  q.save(); q.translate(26, -2); q.rotate(-ac); sekil(() => { q.moveTo(0, -7); q.lineTo(30, 1); q.lineTo(0, 4); q.closePath(); }, '#d9a441', 5); q.restore();
  q.save(); q.translate(26, 2); q.rotate(ac); sekil(() => { q.moveTo(0, -3); q.lineTo(26, 2); q.lineTo(0, 7); q.closePath(); }, '#c48f30', 5); q.restore();
  sekil(el(0, 0, 30, 28), '#94704a', 7);
  q.fillStyle = CIZ; q.beginPath(); q.arc(12, -6, 6, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(14, -8, 2, 0, TAU); q.fill();
  q.fillStyle = '#efe4cc'; q.beginPath(); q.arc(12, -6, 10, 0.1 * PI, 0.9 * PI); q.lineWidth = 3; q.strokeStyle = '#efe4cc'; q.stroke();
  q.restore();
  q.restore();
}
// ===== SUKUR =====
KAR.ZAT = { ten: '#e4b08a', sac: '#3a2a20', ust: '#d8c8a2', manset: '#c2b088', alt: '#d8c8a2', ayk: '#4a3a2a', boy: 0.98, basS: 1.02, sakal: 1.5, sakalR: '236,232,224', sacTip: 'takke', takke: '#f6f2ea', kol: 'uzun', etek: 1, gobek: 1 };
KAR.MIS = { ten: '#d89c76', sac: '#2a2018', ust: '#6f8a5a', manset: '#5c7449', alt: '#4a4438', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sakal: 0.5, sacTip: 'kasket', kasket: '#a8845a', kol: 'uzun', kisaKol: 1 };
KAR.YOK = { ten: '#e8b894', sac: '#2a2018', ust: '#8e7a6a', manset: '#74624f', alt: '#5a5246', ayk: '#2a1a14', boy: 0.96, basS: 1.02, sacTip: 'dazlak', kol: 'uzun', biyik: 1, sakal: 0.3 };
Object.assign(KIRPF, { ZAT: 1.2, MIS: 2.1, YOK: 0.7 });

function kuyu(x, y, k = 1) {   // taş kuyu; x,y = taban ortası
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const sx of [-1, 1]) sekil(rr(sx * 96 - 10, -330, 20, 250, 4), '#8a5a32', 7);
  sekil(() => { q.moveTo(-132, -330); q.lineTo(0, -410); q.lineTo(132, -330); q.closePath(); }, '#b8613f', 8);
  cizgi([0, -330, 0, -230], 5); sekil(rr(-14, -230, 28, 30, 6), '#8a5a32', 5);
  sekil(rr(-120, -110, 240, 110, 10), '#c9b99c', 8);
  q.strokeStyle = 'rgba(90,70,40,0.3)'; q.lineWidth = 4;
  for (const yy of [-74, -38]) { q.beginPath(); q.moveTo(-120, yy); q.lineTo(120, yy); q.stroke(); }
  for (const [a, b] of [[-60, -110], [20, -74], [-30, -38], [70, -74], [0, -110]]) { q.beginPath(); q.moveTo(a, b); q.lineTo(a, b + 36); q.stroke(); }
  q.restore();
}
function avlu(v = 0, ak = 0) {
  gok(ak ? '#f0b88a' : '#cfe4ee', ak ? '#fbe6c4' : '#f6eed8', 1100);
  if (ak) { q.fillStyle = 'rgba(255,250,210,0.55)'; q.beginPath(); q.arc(540, 470, 190, 0, TAU); q.fill(); q.fillStyle = '#fff0b0'; q.beginPath(); q.arc(540, 470, 120, 0, TAU); q.fill(); }
  else { bulut(-60 + T * 3, 200, 0.9); bulut(760 - T * 2, 320, 0.75); }
  const duvar = ak ? '#dcae82' : '#dcc4a0';
  sekil(rr(-200, 590, 1480, 640, 0), duvar, 8);
  q.strokeStyle = 'rgba(120,80,40,0.16)'; q.lineWidth = 4;
  for (let r = 0; r < 6; r++) { const yy = 640 + r * 96; q.beginPath(); q.moveTo(-200, yy); q.lineTo(1280, yy); q.stroke(); for (let x = -200 + (r % 2) * 90; x < 1280; x += 180) { q.beginPath(); q.moveTo(x, yy); q.lineTo(x, yy + 96); q.stroke(); } }
  sekil(rr(-220, 560, 1520, 44, 8), ak ? '#c4906a' : '#c4aa84', 7);
  const dx = [190, 880, 880][v];
  if (v !== 1) {
    sekil(() => { q.moveTo(dx - 120, 1200); q.lineTo(dx - 120, 900); q.arc(dx, 900, 120, PI, 0); q.lineTo(dx + 120, 1200); q.closePath(); }, '#7a5636', 8);
    q.strokeStyle = 'rgba(40,24,10,0.35)'; q.lineWidth = 4; for (const x of [-60, 0, 60]) { q.beginPath(); q.moveTo(dx + x, 800); q.lineTo(dx + x, 1200); q.stroke(); }
    sekil(el(dx + 70, 1060, 11, 11), '#e8c060', 5);
  }
  q.fillStyle = ak ? '#e2c08e' : '#e8d6ae'; q.fillRect(-1200, 1200, 3480, 1500); cizgi([-1200, 1200, 2300, 1200], 8);
  q.fillStyle = ak ? '#d4b07c' : '#dcc89c'; q.fillRect(-1200, 1500, 3480, 700); cizgi([-1200, 1500, 2300, 1500], 6);
  q.fillStyle = 'rgba(120,90,50,0.16)'; for (let i = 0; i < 18; i++) { q.beginPath(); q.ellipse(-300 + rnd(i) * 1700, 1250 + rnd(i + 40) * 560, 16 + rnd(i + 9) * 24, 6, 0, 0, TAU); q.fill(); }
  if (v === 0) agac(940, 1235, 1.0, ak ? '#8aa04a' : '#6aa850');
  if (v === 1) { kuyu(230, 1235, 1.15); agac(960, 1235, 0.9, ak ? '#8aa04a' : '#6aa850'); }
  if (v === 2) agac(150, 1235, 1.05, ak ? '#8aa04a' : '#6aa850');
}
function ekmek(x, y, k = 1, rot = 0) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(el(0, 0, 74, 48), '#e6b668', 7);
  cizgi([-34, -8, -12, -26], 5, 'rgba(130,80,20,0.55)'); cizgi([-8, 6, 20, -14], 5, 'rgba(130,80,20,0.55)'); cizgi([22, 18, 46, 2], 5, 'rgba(130,80,20,0.55)');
  q.restore();
}
function sepetE(x, y, k = 1, dolu = 0) {   // x,y = taban
  q.save(); q.translate(x, y); q.scale(k, k);
  if (dolu) for (const [dx, dy] of [[-40, -190], [38, -194], [0, -214]]) ekmek(dx, dy, 0.75, dx * 0.004);
  sekil(() => { q.moveTo(-120, -180); q.lineTo(120, -180); q.lineTo(98, 0); q.lineTo(-98, 0); q.closePath(); }, '#c8a46a', 8);
  q.strokeStyle = 'rgba(90,60,20,0.35)'; q.lineWidth = 5; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(-120 + i * 6, -180 + i * 44); q.lineTo(120 - i * 6, -180 + i * 44); q.stroke(); }
  sekil(rr(-130, -194, 260, 24, 10), '#b48e56', 6);
  q.restore();
}
function gulSuyu(x, y, k = 1, rot = 0) {   // x,y = şişenin gövde merkezi
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(rr(-11, -100, 22, 80, 6), '#f4dce2', 6);
  sekil(el(0, 12, 38, 60), '#eaa2ba', 7);
  q.fillStyle = 'rgba(255,255,255,0.5)'; q.beginPath(); q.ellipse(-15, -2, 7, 26, 0.2, 0, TAU); q.fill();
  sekil(rr(-17, -120, 34, 26, 8), '#c9a060', 6);
  q.restore();
}
function damla(x0, y0, x1, y1, n, t0 = 0) {
  for (let i = 0; i < n; i++) {
    const v = mod((T - t0) * 1.7 + i / n, 1);
    const x = lerp(x0, x1, v) + (rnd(i + 3) - 0.5) * 36, y = lerp(y0, y1, v) + v * v * 90 - Math.sin(v * PI) * 50;
    q.globalAlpha = (1 - v * v) * 0.9; sekil(el(x, y, 8, 11), '#f49ab4', 3); q.globalAlpha = 1;
  }
}
function kemik(x, y, k = 1, rot = 0) {
  q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k);
  sekil(rr(-50, -9, 100, 18, 8), '#f6f0e0', 6);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) sekil(el(sx * 54, sy * 12, 14, 14), '#f6f0e0', 6);
  q.restore();
}
function huzme(x, w, t0, g = 1) {   // gökten inen ışık
  const a = klm((T - t0) / 0.5, 0, 1) * g * (0.78 + Math.sin(T * 3) * 0.1);
  if (a <= 0) return;
  q.save(); q.globalAlpha = 0.3 * a; q.fillStyle = '#fff3b0';
  q.beginPath(); q.moveTo(x - w * 0.25, -200); q.lineTo(x + w * 0.25, -200); q.lineTo(x + w, 1330); q.lineTo(x - w, 1330); q.closePath(); q.fill();
  q.globalAlpha = 0.22 * a; q.beginPath(); q.moveTo(x - w * 0.1, -200); q.lineTo(x + w * 0.1, -200); q.lineTo(x + w * 0.45, 1330); q.lineTo(x - w * 0.45, 1330); q.closePath(); q.fill();
  q.restore();
}

// ================= ÇEKİMLER =================
const kase = (x, y, k, dolu) => {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-60, -34); q.lineTo(60, -34); q.lineTo(46, 0); q.lineTo(-46, 0); q.closePath(); }, '#d86a4a', 7);
  if (dolu) { q.fillStyle = '#a8683a'; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(-44 + i * 11, -38 - (i % 3) * 4, 8, 0, TAU); q.fill(); } }
  q.restore();
};
// 1 — "Bir gün bir zât birisine soruyor diyor ki:"
CK.soru = (s) => {
  camK(s, 0.97, 1.03); avlu(0);
  const ss = 0.9;
  kk('ZAT', { x: 300, s: ss, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: { h: [150 + Math.sin(T * 2) * 10, -470 + Math.sin(T * 3) * 12] }, agiz: ag('ZAT'), egim: SW(0) });
  kk('MIS', { x: 790, s: ss, ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
};
// 2 — "Siz şükür konusunda ne yaparsınız diyor?"
CK.sukur = (s) => {
  kam([470, 960, 0.97], [610, 960, 1.03], s.p); avlu(1);
  kk('ZAT', { x: 450, s: 0.9, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: { h: [105 + Math.sin(T * 2.4) * 10, -520 + Math.sin(T * 3.1) * 12] }, agiz: ag('ZAT'), egim: SW(1) });
  kk('MIS', { x: 870, s: 0.9, ifade: 'normal', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(3), ikon: [['?', s.c.a + 1.4]] });
};
// 3 — "Diyor ki biz Allah verince şükrederiz"
CK.verince = (s) => {
  camK(s, 0.97, 1.04); avlu(0);
  const t1 = kz('verince') - 0.25, f = sl(T, t1, t1 + 0.45);
  huzme(540, 250, t1);
  const varmi = T > t1 + 0.45;
  kk('MIS', { x: 540, s: 1.0, ifade: varmi ? 'keyif' : 'mutlu', bak: [0, varmi ? 0.4 : -0.6], kolR: KOL.dua, kolL: KOL.dua, agiz: ag('MIS'), egim: SW(0) });
  ustte(() => { if (T > t1) { ekmek(540, lerp(-120, 735, f) + (varmi ? Math.sin(T * 3) * 2 : 0), 1.0, f * 0.2); } });
  if (varmi) parilti(660, 640, 36, t1 + 0.5);
};
// 2 — "Allah elimizden alınca da sabrederiz diyor."
CK.alinca = (s) => {
  camK(s, 0.97, 1.03); avlu(0);
  const tk = kz('alınca') - 0.1, ucus = sl(T, tk - 0.5, tk + 0.05), git = sl(T, tk + 0.1, tk + 1.2);
  const alindi = T > tk + 0.05;
  kk('MIS', { x: 540, s: 1.0, ifade: alindi ? 'keyif' : 'mutlu', bak: [alindi ? 0 : 0, alindi ? 0 : 0.3], kolR: alindi ? KOL.gogus[0] : KOL.dua[0], kolL: alindi ? KOL.gogus[1] : KOL.dua[1], agiz: ag('MIS'), egim: SW(1) });
  ustte(() => {
    if (!alindi) ekmek(540, 735, 1.0, 0.2);
    let bx, by;
    if (T < tk + 0.05) { bx = lerp(1250, 600, ucus); by = lerp(560, 705, ucus); }
    else { bx = lerp(590, -150, git); by = lerp(700, 120, git); }
    kus(bx, by, 0.95, { uc: 1, yon: -1 });
    if (alindi) ekmek(bx - 10, by + 8, 0.45, 0.3);
  });
};
// 5 — "Ne diyor biliyor musun?"
CK.bilir = (s) => {
  camK(s, 0.97, 1.03); avlu(2);
  kk('ZAT', { x: 540, s: 1.0, ifade: 'supheli', bak: [0, 0], kolR: { h: [-120, -440] }, kolL: { h: [34 + Math.sin(T * 2) * 4, -690 + Math.sin(T * 2.6) * 4] }, agiz: ag('ZAT'), egim: SW(0), ikon: [['?', s.c.a + 0.5]] });
};
// 6 — "Yüzünüze gül suyu."
CK.gulsuyu = (s) => {
  camK(s, 0.97, 1.03); avlu(0);
  const bx = 590 + Math.sin(T * 3) * 5, by = 570 + Math.sin(T * 4) * 4;
  kk('ZAT', { x: 290, s: 0.9, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: ik('ZAT', 290, 0.9, bx, by + 20), agiz: ag('ZAT'), egim: SW(0) });
  kk('MIS', { x: 800, s: 0.9, ifade: 'mahcup', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(2) });
  ustte(() => { gulSuyu(bx, by, 1.15, 2.2); damla(bx + 80, by + 50, 740, 640, 9, s.c.a + 0.2); });
};
// 7 — "Diyor ki onu bizim Horosan'ın köpekleri de yapar diyor."
CK.kopek = (s) => {
  camK(s, 0.97, 1.03); avlu(2);
  const tk = kz('yapar') - 0.1, bitti = T > tk;
  kk('ZAT', { x: 260, s: 0.9, ifade: 'supheli', bak: [1, 0], kolR: KOL.yan, kolL: ik('ZAT', 260, 0.9, 620, 990), agiz: ag('ZAT'), egim: SW(1) });
  ustte(() => {
    kopek(800, GY, 1.05, { cevir: -1, dil: bitti ? 1 : 0 });
    kase(560, GY - 4, 0.9, !bitti);
    if (bitti) for (let i = 0; i < 3; i++) { const v = mod(T * 1.2 + i / 3, 1); q.globalAlpha = 1 - v; kalp(700 + i * 50, 960 - v * 120, 14, '#ff6a88'); q.globalAlpha = 1; }
  });
};
// 8 — "Allah Allah."
CK.allah = (s) => {
  camK(s, 0.98, 1.05); avlu(1);
  kk('MIS', { x: 540, s: 1.0, ifade: 'sasir', bak: [0, -0.3], kolR: { h: [-130, -760] }, kolL: { h: [130, -760] }, titre: 0.5, egim: SW(0), ikon: [['!', s.c.a + 0.2]] });
};
// 9 — "Peki diyor o zata soruyor: Siz ne yaparsınız diyor?"
CK.peki = (s) => {
  kam([600, 960, 0.97], [480, 960, 1.03], s.p); avlu(0);
  kk('MIS', { x: 290, s: 0.9, ifade: 'normal', bak: [1, 0], kolR: KOL.yan, kolL: { h: [170 + Math.sin(T * 2.4) * 12, -480 + Math.sin(T * 3) * 10] }, agiz: ag('MIS'), egim: SW(2) });
  kk('ZAT', { x: 800, s: 0.9, ifade: 'gurur', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(0) });
  ustte(() => { if (T > kz('siz') + 0.1) sesYazi('?', 480, 520, { t0: kz('siz') + 0.1, px: 120, rot: 0.1, renk: '#ffd23a' }); });
};
// 10 — "Biz diyor Allah verince dağıtırız"
CK.dagit = (s) => {
  camK(s, 0.97, 1.02); avlu(1);
  const tk = kz('dağıtırız') - 0.2, ver = sl(T, tk, tk + 0.35), aldi = T > tk + 0.3;
  const g = 1 - sl(T, s.c.a + 1.0, s.c.a + 1.6);
  huzme(540, 230, s.c.a, g);
  const ss = 0.82;
  kk('FK1', { x: 170, s: ss, ifade: aldi ? 'mutlu' : 'sasir', bak: [1, 0], kolR: KOL.yan, kolL: aldi ? { h: [70, -540] } : KOL.yan, gogus: yamali(), egim: SW(0) });
  kk('YOK', { x: 910, s: ss, ifade: aldi ? 'mutlu' : 'sasir', bak: [-1, 0], kolR: aldi ? { h: [-70, -540] } : KOL.yan, kolL: KOL.yan, egim: SW(3) });
  kk('ZAT', { x: 540, s: ss, ifade: 'mutlu', bak: [0, 0], kolR: ver > 0 ? { h: [-210, -520] } : KOL.dua[0], kolL: ver > 0 ? { h: [210, -520] } : KOL.dua[1], agiz: ag('ZAT'), egim: SW(1) });
  ustte(() => {
    const f0 = sl(T, s.c.a + 0.1, s.c.a + 0.6);
    const ay = lerp(-100, 835, f0);
    const A = [lerp(505, 232, ver), lerp(ay, 892, ver)], B = [lerp(575, 848, ver), lerp(ay, 892, ver)];
    ekmek(A[0], A[1], 0.85, -0.2); ekmek(B[0], B[1], 0.85, 0.2);
  });
};
// 11 — "Allah elimizden alınca da şükrederiz diyor."
CK.sukret = (s) => {
  camK(s, 0.97, 1.04); avlu(2);
  huzme(470, 260, s.c.a);
  sepetE(850, GY, 1.0, 0);
  kk('ZAT', { x: 470, s: 1.0, ifade: 'mutlu', bak: [0, -0.9], kolR: { h: [-210, -780] }, kolL: { h: [210, -780] }, agiz: ag('ZAT'), egim: SW(0) });
  parilti(300, 480, 36, kz('şükrederiz')); parilti(650, 440, 30, kz('şükrederiz') + 0.2);
};
// 12 — "diyor. Alınınca şükrediliyormuş."
CK.olaya = (s) => {
  camK(s, 0.97, 1.05); avlu(0);
  const t1 = kz('şükrediliyormuş') + 0.1, anl = T > t1;
  kk('MIS', { x: 540, s: 1.0, ifade: anl ? 'mutlu' : 'sasir', bak: [0, anl ? -0.4 : 0.2], kolR: { h: [-100, -440] }, kolL: { h: [34, -700] }, egim: SW(1), ikon: anl ? [['!', t1]] : [] });
  if (anl) { parilti(380, 380, 34, t1 + 0.1); parilti(720, 340, 28, t1 + 0.3); }
};
// 13 — "Ya Allah Allah. Olaya…"
CK.son = (s) => {
  camK(s, 1.03, 0.97); avlu(2, 1);
  const t1 = kz('olaya'), anl = T > t1 - 0.2;
  kk('ZAT', { x: 290, s: 0.9, ifade: 'mutlu', bak: [1, 0], kolR: KOL.dua[0], kolL: KOL.dua[1], egim: SW(0) });
  kk('MIS', { x: 790, s: 0.9, ifade: anl ? 'mutlu' : 'sasir', bak: [-1, 0], kolR: anl ? KOL.gogus[0] : { h: [-110, -740] }, kolL: anl ? KOL.gogus[1] : { h: [110, -740] }, titre: anl ? 0 : 0.3, egim: SW(2) });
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
