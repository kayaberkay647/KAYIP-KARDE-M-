// CARSAF — sahneler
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
// ===== CARSAF: yardımcılar, karakterler, mekânlar =====
const GY = 1330, ZY = 1290;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
const cars = (ust, d) => ({ ten: '#e9b896', sac: '#2a1c16', ust, manset: ust, alt: ust, ayk: '#1e1c22', boy: 0.9, basS: 1.04, sacTip: 'esarp', esarp: ust, esarpD: d, kol: 'uzun', etek: 1, gobek: 1 });
KAR.TY1 = { ...cars('#2c2a35', '#383542'), kirpik: 1 };
KAR.TY2 = { ...cars('#262b33', '#323843'), kirpik: 0 };
KAR.TY3 = { ...cars('#302b2b', '#3d3636'), kirpik: 1, gozluk: 1, boy: 0.86, basS: 1.07 };
const camca = (sac, ten) => ({ ten, sac, ust: '#2c2a35', manset: '#2c2a35', alt: '#2c2a35', ayk: '#1e1c22', boy: 0.97, basS: 1.02, kol: 'uzun', etek: 1, gobek: 1 });
KAR.AMCA1 = { ...camca('#3a3a3e', '#e4ac86'), sakal: 0.55, sakalR: '110,110,116', sacTip: 'takke', takke: '#f6f2ea' };
KAR.AMCA2 = { ...camca('#2a2018', '#e8b894'), sakal: 0.45, sacTip: 'kasket', kasket: '#4a4a52', biyik: 1 };
KAR.AMCA3 = { ...camca('#2a2018', '#d89c76'), sakal: 0.6, sacTip: 'dazlak', biyik: 1 };
KAR.COCUK = { ten: '#e8b894', sac: '#2e2218', ust: '#d9a441', manset: '#b88a32', alt: '#4a5a7a', ayk: '#e8e4dc', boy: 0.55, basS: 1.3, sacTip: 'daginik', kol: 'uzun', kisaKol: 1 };
Object.assign(KIRPF, { TY1: 0.4, TY2: 1.3, TY3: 2.2, AMCA1: 0.9, AMCA2: 1.8, AMCA3: 2.7, COCUK: 0.2 });

// ---------- küçük çizimler ----------
function tespih() {
  q.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.sin(a) * 22, y = 18 + Math.cos(a) * 34; q.moveTo(x + 6, y); q.arc(x, y, 6, 0, TAU); }
  q.fillStyle = '#7a4a2e'; q.fill(); q.lineWidth = 3; q.strokeStyle = CIZ; q.stroke();
  sekil(() => { q.moveTo(-5, 60); q.lineTo(5, 60); q.lineTo(9, 92); q.lineTo(-9, 92); q.closePath(); }, '#c9a050', 4);
}
function madalya(x, y, g) {
  q.save(); q.translate(x, y); q.scale(g, g);
  sekil(() => { q.moveTo(-34, -64); q.lineTo(-6, -64); q.lineTo(14, 8); q.lineTo(-14, 8); q.closePath(); }, '#d8484a', 5);
  sekil(() => { q.moveTo(6, -64); q.lineTo(34, -64); q.lineTo(14, 8); q.lineTo(-14, 8); q.closePath(); }, '#f2ead8', 5);
  sekil(el(0, 40, 40, 40), '#f2c24a', 7); q.fillStyle = '#c8962a'; yildiz(0, 40, 22);
  q.restore();
}
function takvimKandil(x, y, k) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-90, -110, 180, 220, 14), '#fbf6e8', 7); sekil(rr(-90, -110, 180, 56, 14), '#3a7a6a', 7);
  yazi('KANDİL', 0, -82, { px: 34, renk: '#fff', cizgi: 0 });
  q.beginPath(); q.arc(-8, 20, 44, 0.35 * PI, 1.75 * PI); q.arc(8, 20, 34, 1.75 * PI, 0.35 * PI, true); q.closePath(); q.fillStyle = '#f2c24a'; q.fill(); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke();
  q.fillStyle = '#f2c24a'; yildiz(48, 4, 16);
  q.restore();
}
function mezarTasi(x, y, k) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-60, 120); q.lineTo(-60, -10); q.quadraticCurveTo(-60, -90, 0, -90); q.quadraticCurveTo(60, -90, 60, -10); q.lineTo(60, 120); q.closePath(); }, '#c9c4ba', 8);
  cizgi([-30, 0, 30, 0], 6, '#9a958c'); cizgi([-30, 30, 30, 30], 6, '#9a958c');
  sekil(el(0, -150, 52, 16), 'rgba(0,0,0,0)', 0); q.beginPath(); q.ellipse(0, -138, 56, 16, 0, 0, TAU); q.lineWidth = 12; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 6; q.strokeStyle = '#f2c24a'; q.stroke();
  for (const a of [-0.5, 0, 0.5]) { q.save(); q.translate(0, 124); q.rotate(a); sekil(el(0, -26, 9, 28), '#5e9a56', 4); q.restore(); }
  q.restore();
}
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
function olcer(x, y, w, v, etk) {
  const tas = v >= 1 ? Math.sin(T * 30) * 5 : 0;
  q.save(); q.translate(x + tas, y);
  sekil(rr(-w / 2, -40, w, 80, 40), '#f4f1ea', 8);
  q.save(); q.beginPath(); q.roundRect(-w / 2 + 6, -34, w - 12, 68, 34); q.clip(); q.fillStyle = v >= 1 ? '#e8503a' : '#e8a43a'; q.fillRect(-w / 2, -40, w * klm(v, 0, 1), 80); q.restore();
  q.beginPath(); q.roundRect(-w / 2, -40, w, 80, 40); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  yazi(etk, 0, 4, { px: 48, renk: '#fff', cizgi: 9 });
  q.restore();
}
function laptop(x, y, k, fn) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-260, -330, 520, 340, 24), '#3a3a42', 9); sekil(rr(-236, -306, 472, 292, 10), '#20222a', 5);
  q.save(); q.beginPath(); q.roundRect(-236, -306, 472, 292, 10); q.clip(); fn(); q.restore();
  sekil(() => { q.moveTo(-300, 10); q.lineTo(300, 10); q.lineTo(330, 52); q.lineTo(-330, 52); q.closePath(); }, '#b8bcc4', 8);
  q.restore();
}
function oynatDugme(x, y, k) { sekil(rr(x - 70 * k, y - 48 * k, 140 * k, 96 * k, 26 * k), '#e8282e', 7); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - 20 * k, y - 28 * k); q.lineTo(x + 34 * k, y); q.lineTo(x - 20 * k, y + 28 * k); q.closePath(); q.fill(); }
function sandik(x, y, k) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-110, -10, 220, 190, 14), '#e8e4dc', 8); sekil(rr(-120, -34, 240, 36, 10), '#6a7f9a', 8); cizgi([-50, -16, 50, -16], 10);
  sekil(rr(-22, -90, 70, 90, 6), '#fff', 6); cizgi([-8, -66, 34, -66], 4, '#9a958c'); cizgi([-8, -46, 34, -46], 4, '#9a958c');
  yazi('OY', 0, 100, { px: 70, renk: '#3a5a8a', cizgi: 0 });
  q.restore();
}
function bayrak(x, y, k, renk) { cizgi([x, y, x, y - 150 * k], 8, '#6a4a32'); sekil(() => { q.moveTo(x, y - 150 * k); q.lineTo(x + 90 * k, y - 125 * k); q.lineTo(x, y - 90 * k); q.closePath(); }, renk, 6); }
function mikrofon() {
  cizgi([0, 4, 16, -56], 24); cizgi([0, 4, 16, -56], 14, '#3a3a42'); sekil(el(22, -78, 24, 26), '#8a8e96', 6);
  q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.ellipse(14, -86, 8, 6, 0, 0, TAU); q.fill();
}
function kelebek(x, y, k) {
  const f = Math.abs(Math.sin(T * 9)); q.save(); q.translate(x, y); q.scale(k, k);
  for (const sx of [-1, 1]) { sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(sx * 60 * (0.4 + f * 0.6), -50, sx * 50 * (0.4 + f * 0.6), 10); q.quadraticCurveTo(sx * 30, 24, 0, 0); }, '#f2a24a', 5); }
  cizgi([0, -10, 0, 18], 6); q.restore();
}
function tabela(x, y, k, yaz, yon = 1) {
  q.save(); q.translate(x, y); q.scale(k * yon, k);
  cizgi([0, 0, 0, 220], 16, '#6a4a32');
  sekil(() => { q.moveTo(-150, -80); q.lineTo(110, -80); q.lineTo(170, -30); q.lineTo(110, 20); q.lineTo(-150, 20); q.closePath(); }, '#f6efe0', 8);
  q.restore();
  yazi(yaz, x + 10 * k * yon, y - 30 * k, { px: 30 * k, renk: CIZ, cizgi: 0 });
}
function onay(x, y, k, t0) { const g = geri((T - t0) / 0.3); if (g <= 0) return; q.save(); q.translate(x, y); q.scale(g * k, g * k); sekil(el(0, 0, 44, 44), '#5ab87a', 7); q.beginPath(); q.moveTo(-18, 2); q.lineTo(-4, 16); q.lineTo(20, -14); q.lineWidth = 11; q.strokeStyle = '#fff'; q.lineCap = 'round'; q.stroke(); q.restore(); }
function bezel(zaman, tag) {
  POST.ekran = () => {
    q.fillStyle = '#101014'; q.fillRect(0, 0, W, 120); q.fillRect(0, 0, 44, H); q.fillRect(W - 44, 0, 44, H); q.fillRect(0, 1700, W, 220);
    q.lineWidth = 8; q.strokeStyle = '#101014'; q.beginPath(); q.roundRect(44, 120, W - 88, 1580, 26); q.stroke();
    q.fillStyle = '#4a4a54'; q.fillRect(100, 1760, 880, 10); q.fillStyle = '#e8282e'; q.fillRect(100, 1760, 880 * klm(zaman, 0, 1), 10); q.beginPath(); q.arc(100 + 880 * klm(zaman, 0, 1), 1765, 16, 0, TAU); q.fill();
    yazi(tag, 100, 62, { px: 40, renk: '#fff', cizgi: 0, hiza: 'left' });
  };
}

// ---------- mekânlar ----------
function salon2(v = 'a') {
  duvarZemin('#ecdcc0', '#a8764e');
  q.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = -1200; x < 2300; x += 150) q.fillRect(x, -800, 75, ZY + 800);
  q.fillStyle = '#d9c4a0'; q.fillRect(-1200, ZY - 40, 3480, 40); cizgi([-1200, ZY - 40, 2300, ZY - 40], 5);
  // halı
  q.save(); q.fillStyle = '#b8584a'; q.beginPath(); q.ellipse(540, 1520, 640, 220, 0, 0, TAU); q.fill(); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  q.beginPath(); q.ellipse(540, 1520, 560, 180, 0, 0, TAU); q.lineWidth = 7; q.strokeStyle = '#f2e2c0'; q.stroke(); q.restore();
  // perde + pencere
  if (v === 'a') {
    q.fillStyle = '#cfe4ee'; q.fillRect(660, 300, 330, 480); q.lineWidth = 9; q.strokeStyle = CIZ; q.strokeRect(660, 300, 330, 480); cizgi([825, 300, 825, 780], 7);
    sekil(rr(620, 270, 70, 560, 20), '#9aaf86', 8); sekil(rr(960, 270, 70, 560, 20), '#9aaf86', 8);
    sekil(el(130, 520, 70, 70), '#f6efe0', 8); q.beginPath(); q.arc(130, 520, 36, 0, TAU); q.lineWidth = 5; q.strokeStyle = '#c0504a'; q.stroke();
    sekil(rr(80, 780, 100, 120, 12), '#c07a5a', 6); for (const a of [-0.7, 0, 0.7]) { q.save(); q.translate(130, 780); q.rotate(a); sekil(el(0, -50, 20, 56), '#5e9a56', 5); q.restore(); }
  } else {
    sekil(rr(-40, 880, 460, 410, 40), '#7f9a76', 8); sekil(rr(0, 800, 380, 200, 50), '#7f9a76', 8); sekil(rr(-20, 1000, 420, 120, 30), '#8fae86', 7);
    q.fillStyle = 'rgba(255,255,255,0.3)'; for (let x = 10; x < 380; x += 50) for (let y = 830; y < 1000; y += 50) { q.beginPath(); q.arc(x, y, 5, 0, TAU); q.fill(); }
    sekil(rr(760, 1060, 200, 30, 8), '#d8c8a8', 6); cizgi([790, 1090, 790, 1290], 12, '#8a6a42'); cizgi([930, 1090, 930, 1290], 12, '#8a6a42');
    sekil(el(860, 1050, 86, 16), '#fbf6e8', 5);
    cizgi([560, 330, 560, 420], 5, '#8a6a42'); sekil(el(560, 480, 100, 100), '#f6efe0', 8); q.beginPath(); q.arc(560, 480, 80, 0, TAU); q.lineWidth = 5; q.strokeStyle = '#3a7a6a'; q.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; sekil(el(560 + Math.cos(a) * 36, 480 + Math.sin(a) * 36, 14, 14), '#e8a4b4', 3); } sekil(el(560, 480, 14, 14), '#f2c24a', 3);
  }
}
function sokak() {
  gok('#cfe6f2', '#f6eed8', 1100);
  const bn = [[-80, 360, 300, '#e8c9a8'], [200, 240, 320, '#c9d8c0'], [540, 420, 240, '#e0b8a8'], [790, 300, 340, '#d8d0b8']];
  for (const [x, y, w, r] of bn) {
    sekil(rr(x, y, w, 1150 - y + 40, 6), r, 8);
    for (let wy = y + 50; wy < 1020; wy += 130) for (let wx = x + 36; wx < x + w - 60; wx += 100) { sekil(rr(wx, wy, 62, 84, 6), '#cfe4ee', 5); cizgi([wx + 31, wy, wx + 31, wy + 84], 4); }
  }
  sekil(rr(560, 920, 240, 220, 6), '#c8dcb8', 8); for (let i = 0; i < 6; i++) sekil(() => { q.moveTo(560 + i * 40, 920); q.lineTo(600 + i * 40, 920); q.lineTo(590 + i * 40, 980); q.lineTo(550 + i * 40, 980); q.closePath(); }, i % 2 ? '#fff' : '#e8707a', 4);
  q.fillStyle = '#d6cdbb'; q.fillRect(-1200, 1180, 3480, 1500); cizgi([-1200, 1180, 2300, 1180], 8);
  q.fillStyle = '#b9b4aa'; q.fillRect(-1200, 1500, 3480, 700); cizgi([-1200, 1500, 2300, 1500], 6);
  q.strokeStyle = 'rgba(80,60,40,0.12)'; q.lineWidth = 4; for (let x = -1200; x < 2300; x += 140) { q.beginPath(); q.moveTo(x, 1180); q.lineTo(x - 60, 1500); q.stroke(); }
  cizgi([980, 1180, 980, 640], 14, '#5a5a62'); sekil(el(980, 620, 40, 30), '#f6dc92', 7);
}
function cayirYol(t) {
  gok('#bfe0f2', '#f8efd8', 1000);
  tepe(900, 240, 140, '#b4cf94', 0.6, false); tepe(1010, 190, 110, '#96b872', 2.2);
  q.fillStyle = '#8fb06a'; q.fillRect(-1200, 1130, 3480, 1500); cizgi([-1200, 1130, 2300, 1130], 8);
  // yol sağa tepeye
  q.fillStyle = '#e0cc9c'; q.beginPath(); q.moveTo(720, 1130); q.lineTo(800, 1130); q.lineTo(1300, 2300); q.lineTo(400, 2300); q.closePath(); q.fill();
  q.fillStyle = '#e0cc9c'; q.beginPath(); q.moveTo(-1200, 1450); q.lineTo(700, 1490); q.lineTo(900, 1620); q.lineTo(-1200, 1700); q.closePath(); q.fill();
  // uzak ev + sandık + tabela
  sekil(rr(740, 930, 160, 200, 8), '#e8dcc0', 8); sekil(() => { q.moveTo(724, 934); q.lineTo(820, 850); q.lineTo(916, 934); q.closePath(); }, '#b8644a', 8); sekil(rr(800, 1020, 40, 110, 5), '#6a4a32', 5);
  agac(120, 1130, 0.9, '#6a9a5a'); agac(1000, 1130, 0.8, '#6f9a5a');
}

// ================= ÇEKİMLER =================
const SW = (i) => Math.sin(T * 1.6 + i) * 0.015;
const kamY = (s, z0 = 0.98, z1 = 1.04, cy = 960) => kam([540, cy, z0], [540, cy, z1], s.p);
const tp = (ad, o) => kisi(ad, { y: GY, s: 1.0, ...tem(o) });
// 1 — "Anne tarafım bayağı İslamcı, böyle çarşaflı teyzelerim var."
CK.teyzeler = (s) => {
  kamY(s, 0.95, 1.0); salon2('a');
  tp('TY1', { x: 225, ifade: 'normal', bak: [1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(0) });
  tp('TY2', { x: 540, ifade: 'mutlu', bak: [0, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(1) });
  tp('TY3', { x: 855, ifade: 'normal', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(2) });
  etiket('ANNE TARAFI', 540, 330, { t0: s.c.a + 0.25, px: 60, rot: -0.03, zemin: '#f2dca0' });
};
// 2 — "Baba tarafımda da hep amcalarım falan çarşaflı."
CK.amcalar = (s) => {
  kamY(s); salon2('b');
  tp('AMCA1', { x: 250, ifade: 'normal', bak: [1, 0], kolR: KOL.kucak, kolL: { h: [40, -700] }, egim: SW(0) });
  tp('AMCA2', { x: 540, ifade: 'normal', bak: [0, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(1), ikon: [['?', kz('çarşaflı') - 0.1]] });
  tp('AMCA3', { x: 830, ifade: 'duz', bak: [-1, 0], kolR: { h: [-40, -700] }, kolL: KOL.kucak, egim: SW(2) });
  etiket('BABA TARAFI', 540, 330, { t0: s.c.a + 0.2, px: 60, rot: 0.03, zemin: '#bcd6e8' });
};
// 3 — "Ama teyzelerimin müminliği şu şekilde yoğun:"
CK.muminlik = (s) => {
  kamY(s, 0.98, 1.05); salon2('a');
  const e = sl(s.u, 0.25, 1.9);
  tp('TY1', { x: 540, s: 1.05, ifade: 'gurur', bak: [0, 0], kolR: { h: [-110, -560] }, elR: tespih, kolL: KOL.kucak, egim: SW(0) });
  olcer(540, 290, 620, e, 'MÜMİNLİK');
  if (e >= 1) { parilti(220, 250, 22, kz('yoğun') - 0.1); parilti(860, 330, 18, kz('yoğun')); }
  etiket('YOĞUN', 540, 400, { t0: kz('yoğun') - 0.15, px: 54, rot: -0.04, zemin: '#f6a89a' });
};
// 4 — "Mesela birinin mübarek bir günde ölmesi teyzem için gurur, övünç kaynağı."
CK.gurur = (s) => {
  kamY(s, 0.98, 1.04); salon2('b');
  const tg = kz('gurur');
  konusma(520, 270, 560, 320, 540, 470, () => { q.fillStyle = '#e8f0f4'; q.fillRect(200, 100, 700, 340); takvimKandil(400, 270, 0.95); mezarTasi(700, 270, 0.9); }, geri((s.u - 0.2) / 0.3));
  tp('TY2', { x: 560, ifade: T > tg ? 'gurur' : 'normal', bak: [0, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], egim: SW(1), gogus: (om, kal) => { const g = geri((T - tg - 0.1) / 0.3); if (g > 0) madalya(-70, om + 130, g); } });
  if (T > tg) { parilti(400, 880, 20, tg + 0.3); parilti(700, 900, 16, tg + 0.5); }
};
// 5 — '"Teyze," dedim, "adam kandil gününde ölmüş." dedim.'
CK.dedim = (s) => {
  kamY(s, 1.0, 0.97); salon2('b');
  tp('TY1', { x: 700, ifade: 'normal', bak: [-1, 0], kolR: { h: [-130, -480] }, elR: () => caybardak(0, 30, 0.85), kolL: KOL.kucak, egim: SW(0) });
  konusma(340, 290, 540, 320, 60, 560, () => { q.fillStyle = '#e8f0f4'; q.fillRect(60, 100, 600, 340); takvimKandil(230, 280, 0.95); mezarTasi(440, 280, 0.9); }, geri((T - (kz('adam') - 0.3)) / 0.3));
};
// 6 — '"Offf," diyor, "bravooo, bravooo."'
CK.bravo = (s) => {
  kamY(s, 1.0, 1.06); salon2('a');
  const t0 = s.c.a + 0.1, t1 = kz('bravooo'), t2 = kz('bravooo', 1);
  const cl = (T > t1 - 0.2 && T < t2 + 0.9) ? 0.5 + 0.5 * Math.sin(T * 15) : 0.3;
  tp('TY1', { x: 540, s: 1.05, ifade: T > t1 - 0.3 ? 'mutlu' : 'gurur', bak: [0, 0], kolR: { h: [-30 - 100 * cl, -560] }, kolL: { h: [30 + 100 * cl, -560] }, agiz: ag('TY1'), zipla: T > t1 ? Math.abs(Math.sin(T * 7)) * 6 : 0 });
  sesYazi('BRAVOOO!', 320, 400, { t0: t1, px: 84, rot: -0.1 });
  sesYazi('BRAVOOO!', 760, 330, { t0: t2, px: 84, rot: 0.08 });
  if (T > t1) parilti(240, 700, 22, t1 + 0.2); if (T > t2) parilti(850, 640, 22, t2 + 0.2);
};
// 7 — "Ve ben bu çarşaflı teyzelerimle büyüdüm yani."
CK.buyudum = (s) => {
  kamY(s, 1.0, 0.96); salon2('a');
  const tb = kz('büyüdüm');
  tp('TY1', { x: 220, ifade: 'mutlu', bak: [1, 0.2], kolR: KOL.kucak, kolL: ik('TY1', 220, 1.0, 500, 990), egim: SW(0) });
  tp('TY3', { x: 860, ifade: 'mutlu', bak: [-1, 0.2], kolL: KOL.kucak, kolR: ik('TY3', 860, 1.0, 580, 990), egim: SW(1) });
  tp('COCUK', { x: 540, ifade: 'mutlu', bak: [0, -0.2], kolR: [0.12, 0.08], kolL: [0.12, 0.08], ikon: [['kalp', tb]] });
};
// 8 — "Ben küçükken benimle oyun oynuyorlardı."
CK.oyun = (s) => {
  kamY(s, 0.98, 1.02); salon2('a');
  const z = (ph) => Math.abs(Math.sin(T * 5 + ph)) * 26;
  tp('TY1', { x: 180, ifade: 'mutlu', bak: [1, 0], kolR: KOL.ac, kolL: KOL.ac, zipla: z(0), egim: Math.sin(T * 5) * 0.03 });
  tp('TY2', { x: 900, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.ac, kolL: KOL.ac, zipla: z(2), egim: -Math.sin(T * 5) * 0.03 });
  tp('TY3', { x: 540, y: 1290, s: 0.88, ifade: 'keyif', bak: [0, 0], kolR: KOL.kucak, kolL: KOL.kucak, zipla: z(4) });
  tp('COCUK', { x: 540, y: 1370, s: 1.1, ifade: 'mutlu', bak: [0, 0], kolR: KOL.ac, kolL: KOL.ac, zipla: z(1) * 0.7, ikon: [['nota', s.c.a + 0.2]] });
};
// 9 — 'Çarşafını açıp "Ben hangi teyzeyim?" falan diye.'
CK.hangi = (s) => {
  kamY(s, 1.0, 1.05); salon2('b');
  const ta = kz('açıp'), th = kz('hangi');
  const a = sl(T, ta - 0.1, ta + 0.5);
  tp('TY3', { x: 700, s: 1.05, pece: 1, ifade: 'normal', bak: [-1, 0], kolR: [lerp(0.12, 0.8, a), lerp(0.08, 0.1, a)], kolL: [lerp(0.12, 0.8, a), lerp(0.08, 0.1, a)], zipla: T > th ? Math.abs(Math.sin(T * 8)) * 6 : 0 });
  tp('COCUK', { x: 330, s: 1.15, ifade: 'sasir', bak: [1, -0.3], kolR: [0.12, 0.08], kolL: ik('COCUK', 330, 1.15, 440, 860), ikon: [['?', th + 0.3]] });
  if (a > 0.5) parilti(520, 700, 22, ta + 0.3);
};
// 10 — "O yüzden bütün teyzelerimi gözünden tanırım."
CK.goz = (s) => {
  kamY(s, 0.98, 1.02); salon2('a');
  const xs = [240, 540, 840], ad = ['TY1', 'TY2', 'TY3'];
  const tb = kz('bütün'), tg = kz('gözünden'), tt = kz('tanırım');
  const ts = [tb, tg, tt];
  ad.forEach((n, i) => tp(n, { x: xs[i], pece: 1, ifade: 'normal', bak: [0, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(i) }));
  let i = 0; if (T >= tg) i = 1; if (T >= tt) i = 2;
  const ge = i < 2 ? sl(T, ts[i + 1] - 0.25, ts[i + 1]) : 0, mx = lerp(xs[i], xs[Math.min(2, i + 1)], ge);
  const hy = 1330 - 820 * KAR[ad[i]].boy * 0.97 - 5;
  ustte(() => {
    const gx = mx + 10, gy = hy + 10;
    q.beginPath(); q.arc(gx, gy, 92, 0, TAU); q.fillStyle = 'rgba(210,235,255,0.28)'; q.fill(); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 8; q.strokeStyle = '#c8a060'; q.stroke();
    cizgi([gx + 64, gy + 64, gx + 150, gy + 160], 26); cizgi([gx + 64, gy + 64, gx + 150, gy + 160], 14, '#6a4a32');
  });
  onay(240, 360, 1.0, tg); onay(540, 360, 1.0, tt); onay(840, 360, 1.0, tt + 0.5);
};
// 11 — 'Tek atarım. Derim, "Bu Azize teyzem" yani.'
CK.azize = (s) => {
  kamY(s, 1.0, 1.04); salon2('b');
  const ta = kz('azize');
  tp('TY2', { x: 690, pece: 1, ifade: 'normal', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(1) });
  tp('COCUK', { x: 330, s: 1.15, ifade: 'mutlu', bak: [1, -0.3], kolR: [0.12, 0.08], kolL: ik('COCUK', 330, 1.15, 510, 800), ikon: [['!', kz('tek')]] });
  etiket('AZİZE TEYZEM', 690, 400, { t0: ta, px: 56, rot: -0.04, zemin: '#f2dca0' });
};
// 12 — "Ve bu teyzelerimden birini yıllar sonrasında, arkadaşlar,"
CK.yillar = (s) => {
  kam([540, 980, 0.96], [540, 900, 1.3], s.p);
  duvarZemin('#dfe3ea', '#b8946e');
  q.fillStyle = '#a8805a'; q.fillRect(-1200, 1180, 3480, 60); sekil(rr(-100, 1150, 1280, 50, 10), '#8a5a3a', 8);
  laptop(540, 1160, 1.2, () => { q.fillStyle = '#2a2c36'; q.fillRect(-240, -310, 480, 300); q.fillStyle = '#3a3e4c'; q.fillRect(-236, -306, 472, 200); oynatDugme(0, -200, 1.2); yazi('SOKAK RÖPORTAJI', 0, -60, { px: 40, renk: '#fff', cizgi: 0 }); });
  etiket('YILLAR SONRA', 540, 340, { t0: kz('yıllar') - 0.1, px: 70, rot: -0.03, zemin: '#f2dca0' });
};
// 13 — "bir sokak röportajında izledim YouTube'da."
CK.rop = (s) => {
  kam([540, 960, 1.0], [540, 960, 1.04], s.p);
  sokak(); bezel(0.15 + s.p * 0.1, 'SOKAK RÖPORTAJI');
  tp('HALK1', { x: 520 + Math.sin(T * 0.9) * 10, s: 0.95, ifade: 'mutlu', bak: [Math.sin(T * 0.8), 0], kolR: [0.12, 0.08], kolL: { h: [150, -560] }, elL: mikrofon });
  tp('HALK2', { x: 130 + s.p * 200, y: 1250, s: 0.6, yuru: T * 6, ifade: 'normal', kolR: [0.12, 0.08], kolL: [0.12, 0.08] });
};
// 14 — 'Kara çarşaflı gördüm ve dedim "Teyzem."'
CK.kara = (s) => {
  kam([540, 960, 1.0], [560, 960, 1.04], s.p);
  const tt = kz('teyzem'), e = sl(s.u, 0.1, 1.5);
  sokak(); bezel(0.3 + s.p * 0.1, 'SOKAK RÖPORTAJI');
  tp('HALK1', { x: 300, s: 0.95, ifade: 'normal', bak: [1, 0], kolR: [0.12, 0.08], kolL: { h: [150, -560] }, elL: mikrofon });
  tp('TY1', { x: lerp(1250, 760, e), yuru: e < 1 ? T * 7 : null, ifade: 'normal', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak });
  sesYazi('TEYZEM!', 700, 380, { t0: tt, px: 110, rot: -0.07 });
};
// 15 — "Muhabir de teyzeme soruyor."
CK.muhabir = (s) => {
  kam([540, 960, 1.0], [540, 960, 1.04], s.p);
  sokak(); bezel(0.5 + s.p * 0.05, 'SOKAK RÖPORTAJI');
  const e = sl(s.u, 0.1, 0.9);
  tp('HALK1', { x: lerp(200, 320, e), s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: [0.12, 0.08], kolL: ik('HALK1', lerp(200, 320, e), 0.95, 560, 760), elL: mikrofon });
  tp('TY1', { x: 760, ifade: 'normal', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak });
};
// 16 — 'Diyor ki "Bu pazar erken seçim olsa oyunuzu hangi partiye verirsiniz?"'
CK.soru = (s) => {
  kam([540, 960, 1.0], [540, 940, 1.04], s.p);
  sokak(); bezel(0.55 + s.p * 0.05, 'SOKAK RÖPORTAJI');
  tp('HALK1', { x: 320, s: 0.95, ifade: 'mutlu', bak: [1, 0], kolR: [0.12, 0.08], kolL: ik('HALK1', 320, 0.95, 560, 760), elL: mikrofon, agiz: ag('HALK1') });
  tp('TY1', { x: 760, ifade: 'normal', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak });
  const tp1 = kz('pazar'), ts = kz('seçim'), tpa = kz('partiye');
  konusma(540, 300, 700, 320, 380, 600, () => {
    q.fillStyle = '#eef2f4'; q.fillRect(200, 120, 700, 420);
    if (T > tp1 - 0.1) { q.save(); q.translate(290, 200); q.scale(0.62, 0.62); q.translate(-90, -110); sekil(rr(0, 0, 180, 220, 14), '#fbf6e8', 7); sekil(rr(0, 0, 180, 56, 14), '#e8503a', 7); yazi('PAZAR', 90, 30, { px: 36, renk: '#fff', cizgi: 0 }); yazi('1', 90, 140, { px: 110, renk: CIZ, cizgi: 0 }); q.restore(); }
    if (T > ts - 0.1) sandik(560, 220, 0.95);
    if (T > tpa - 0.1) { bayrak(730, 390, 0.9, '#e8503a'); bayrak(790, 390, 0.9, '#4a8ad8'); bayrak(850, 390, 0.9, '#f2c24a'); }
  }, geri((T - (tp1 - 0.35)) / 0.3));
};
// 17 — 'Teyzem diyor ki "Nasıl?"'
CK.nasil = (s) => {
  kam([545, 940, 1.04], [545, 940, 1.12], s.p);
  sokak(); bezel(0.62, 'SOKAK RÖPORTAJI');
  tp('HALK1', { x: 320, s: 0.95, ifade: 'normal', bak: [1, 0], kolR: [0.12, 0.08], kolL: ik('HALK1', 320, 0.95, 560, 760), elL: mikrofon });
  tp('TY1', { x: 760, ifade: 'sasir', bak: [-1, 0], kolR: KOL.kucak, kolL: { h: [130, -770] }, agiz: ag('TY1'), basEgim: 0.12, ikon: [['?', kz('nasıl')]] });
};
// 18 — "Ya, yüzünde öyle bir ifade var ki ya,"
CK.ifade = (s) => {
  kam([540, 960, 1.0], [540, 930, 1.12], s.p);
  salon2('a');
  tp('TY1', { x: 540, s: 1.05, ifade: 'normal', bak: [0, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(0) });
  dusunce(540, 280, 440, 260, 540, 470, () => { yazi('...', 540, 290, { px: 150, renk: '#9a958c', cizgi: 0 }); }, geri((s.u - 0.3) / 0.3));
};
// 19 — "kadının seçme ve seçilme hakkından hiç haberi bile yok."
CK.haber = (s) => {
  kam([540, 960, 1.0], [540, 960, 1.05], s.p);
  salon2('b');
  const kx = 300 + Math.sin(T * 1.3) * 170, ky = 330 + Math.sin(T * 2.1) * 40;
  tp('TY1', { x: 330, ifade: 'mutlu', bak: [(kx - 330) / 150, -0.8], kolR: KOL.kucak, kolL: KOL.kucak, egim: SW(0), basEgim: Math.sin(T * 1.3) * 0.05 });
  ustte(() => kelebek(kx, ky, 1.3));
  const tk = kz('seçme');
  q.save(); q.translate(780, 640); const g = geri((T - tk + 0.2) / 0.4); q.scale(g, g);
  sekil(rr(-190, -190, 380, 420, 22), '#f6efe0', 9); sekil(rr(-190, -190, 380, 74, 22), '#3a5a8a', 9);
  yazi('SEÇME VE SEÇİLME', 0, -152, { px: 30, renk: '#fff', cizgi: 0 }); yazi('HAKKI', 0, -112, { px: 22, renk: '#cfe0f4', cizgi: 0 });
  sandik(0, -40, 0.85); sekil(el(110, 150, 30, 30), '#f4a8b8', 6); sekil(() => { q.moveTo(80, 190); q.lineTo(110, 130); q.lineTo(140, 190); q.closePath(); }, '#f4a8b8', 6);
  q.restore();
  parilti(560, 400, 16, tk + 0.4);
};
// 20 — "Hani, hiç oradan bile değil."
CK.oradan = (s) => {
  kam([540, 960, 0.98], [520, 940, 0.9], s.p);
  cayirYol();
  const x = lerp(560, 330, yum(s.p));
  tp('TY1', { x, y: 1480, s: 0.62, yuru: T * 7, ifade: 'mutlu', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak, egim: Math.sin(T * 7) * 0.02 });
  tabela(900, 1120, 0.9, 'SEÇME HAKKI');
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
