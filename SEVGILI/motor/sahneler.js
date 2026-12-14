// SEVGILI — sahneler (sakin, pastel)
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

// ===== SEVGILI: sakin, pastel sahneler =====
const GY = 1330;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const insan = (ad, o = {}) => kisi(ad, { x: 540, y: GY, s: SB, ...tem(o) });
const uzan = (ad, px, wx, wy, y = GY, s = SB) => hedef(px, y, s * KAR[ad].boy, wx, wy);
const nz = (ad, t) => (T > t ? [['?', t]] : null);
const sl = (u, a, b) => yum((u - a) / (b - a));
const gez = (ad, x0, x1, p, o = {}) => {
  const mv = p > 0.001 && p < 0.999, sw = Math.sin(T * 10), yon = x1 >= x0 ? 1 : -1;
  return kisi(ad, { x: lerp(x0, x1, p), y: GY, s: SB, yuru: mv ? T * 10 : null, kolR: mv ? [0.16 + sw * 0.35, 0.1] : [0.12, 0.08], kolL: mv ? [0.16 - sw * 0.35, 0.1] : [0.12, 0.08], egim: mv ? 0.03 * yon : 0, ...tem(o) });
};
const ELDEKI = { KOP: null };

// ---------- çizimler ----------
function kalpSade(x, y, r) { q.beginPath(); q.moveTo(x, y + r); q.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.8, x, y - r * 0.6); q.bezierCurveTo(x + r * 0.8, y - r * 1.8, x + r * 2, y - r * 0.4, x, y + r); q.fill(); }
function kalpler(n = 7) {
  for (let i = 0; i < n; i++) { const v = (T * 0.11 + i / n) % 1, x = 90 + ((i * 173) % 900) + Math.sin(T * 0.8 + i) * 18, y = 1240 - v * 1100; q.globalAlpha = Math.sin(v * PI) * 0.85; kalp(x, y, 13 + (i % 3) * 5, '#f08aa0'); }
  q.globalAlpha = 1;
}
function konfeti(t0) {
  const u = T - t0; if (u < 0) return;
  const renk = ['#f08aa0', '#f6c43a', '#8ec4e8', '#a8d890', '#c8a0e0'];
  for (let i = 0; i < 34; i++) { const x = (i * 97 + 60) % 1060 + Math.sin(u * 1.6 + i) * 24, y = ((u * 150 + i * 61) % 1500) - 140; q.save(); q.translate(x, y); q.rotate(u * 1.5 + i); q.fillStyle = renk[i % 5]; q.fillRect(-9, -5, 18, 10); q.restore(); }
}
function skor(cx, y, n, r = 28, o = {}) {
  q.save(); q.translate(cx, y); q.scale(o.g ?? 1, o.g ?? 1);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * r * 2.3, f = kis(n - i);
    q.save(); q.translate(x, 0); q.fillStyle = '#ece6da'; yildiz(0, 0, r, 5); q.lineWidth = 5; q.strokeStyle = CIZ; q.lineJoin = 'round'; q.stroke();
    if (f > 0) { q.save(); q.beginPath(); q.rect(-r, -r, 2 * r * f, 2 * r); q.clip(); q.fillStyle = '#f6c43a'; yildiz(0, 0, r, 5); q.restore(); yildiz2(r); }
    q.restore();
  }
  q.restore();
}
function yildiz2(r) { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r2 = i % 2 ? r * 0.45 : r; q.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } q.closePath(); q.lineWidth = 5; q.strokeStyle = CIZ; q.lineJoin = 'round'; q.stroke(); }
function klaket(x, y, s = 1, a = 0) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s);
  sekil(rr(-90, -30, 180, 120, 8), '#3a3a44', 7);
  sekil(rr(-96, -82, 192, 44, 6), '#3a3a44', 7);
  q.save(); q.beginPath(); q.roundRect(-96, -82, 192, 44, 6); q.clip(); q.fillStyle = '#fbf7ee'; for (let i = -3; i < 4; i++) { q.beginPath(); q.moveTo(i * 44 - 10, -82); q.lineTo(i * 44 + 14, -82); q.lineTo(i * 44 + 4, -38); q.lineTo(i * 44 - 20, -38); q.closePath(); q.fill(); } q.restore();
  q.beginPath(); q.roundRect(-96, -82, 192, 44, 6); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke();
  yazi('FİLM', 0, 38, { px: 40, renk: '#fbf7ee', cizgi: 0 });
  q.restore();
}
function misir(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  for (let i = 0; i < 6; i++) { q.fillStyle = '#fff6d8'; q.beginPath(); q.arc(-40 + i * 16, -58 - (i % 2) * 10, 15, 0, TAU); q.fill(); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke(); }
  sekil(() => { q.moveTo(-54, -50); q.lineTo(54, -50); q.lineTo(42, 40); q.lineTo(-42, 40); q.closePath(); }, '#e8484a', 7);
  q.fillStyle = '#fff'; for (let i = -2; i <= 2; i += 2) q.fillRect(i * 16 - 7, -48, 14, 86);
  q.restore();
}
function portre(x, y, r, sac, ten, gozluk) {
  sekil(el(x, y, r, r), ten, 6);
  sekil(() => { q.moveTo(x - r, y - r * 0.1); q.quadraticCurveTo(x - r * 1.05, y - r * 1.15, x, y - r * 1.1); q.quadraticCurveTo(x + r * 1.05, y - r * 1.15, x + r, y - r * 0.1); q.quadraticCurveTo(x + r * 0.5, y - r * 0.55, x, y - r * 0.5); q.quadraticCurveTo(x - r * 0.5, y - r * 0.55, x - r, y - r * 0.1); q.closePath(); }, sac, 5);
  q.fillStyle = CIZ; for (const sx of [-1, 1]) { q.beginPath(); q.arc(x + sx * r * 0.36, y + r * 0.05, r * 0.09, 0, TAU); q.fill(); }
  q.beginPath(); q.arc(x, y + r * 0.2, r * 0.3, 0.2 * PI, 0.8 * PI); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke();
  if (gozluk) for (const sx of [-1, 1]) { q.beginPath(); q.arc(x + sx * r * 0.36, y + r * 0.05, r * 0.26, 0, TAU); q.lineWidth = 3; q.strokeStyle = CIZ; q.stroke(); }
}
function silgi(x, y, a = 0) {
  q.save(); q.translate(x, y); q.rotate(a);
  sekil(rr(-100, -44, 200, 88, 16), '#f0a0b0', 8);
  sekil(rr(-100, -44, 70, 88, 16), '#6a8ac0', 8);
  q.restore();
}
function liste(cx, cy, s, o = {}) {
  q.save(); q.translate(cx, cy); q.scale(s, s);
  sekil(rr(-270, -400, 540, 800, 26), '#a8784a', 9);
  sekil(rr(-236, -360, 472, 740, 10), '#fbf7ee', 6);
  sekil(rr(-80, -432, 160, 70, 16), '#8a8a94', 7);
  yazi('LİSTE', 0, -300, { px: 62, renk: CIZ, cizgi: 0 });
  const sac = ['#1e1818', '#8a5a40', '#c86a3a'], ten = ['#e4ac86', '#d89c76', '#efc4a0'], yb = [5, 3, 1];
  for (let i = 0; i < 3; i++) {
    const y = -140 + i * 190, al = (o.sil && i === 2) ? 1 - 0.8 * o.sil : (o.sil && i === 1) ? 1 - 0.35 * o.sil : 1;
    q.globalAlpha = al;
    portre(-150, y, 52, sac[i], ten[i], i === 2);
    q.fillStyle = '#d8d2c6'; q.beginPath(); q.roundRect(-80, y - 42, 210, 22, 11); q.fill(); q.beginPath(); q.roundRect(-80, y - 10, 140, 22, 11); q.fill();
    q.save(); q.translate(10, y + 46); q.scale(0.62, 0.62); skor(0, 0, yb[i], 24); q.restore();
    q.globalAlpha = 1;
    if (o.kontrol) { const g = geri((o.kontrol - i * 0.18) * 1.2); if (g > 0) { q.save(); q.translate(190, y); q.scale(g, g); cizgi([-26, 2, -8, 22, 28, -22], 14, CIZ); cizgi([-26, 2, -8, 22, 28, -22], 8, '#5aa860'); q.restore(); } }
  }
  q.restore();
}
function buket() {
  cizgi([0, 60, 0, -50], 10, '#3f7a44');
  for (const [dx, dy, c] of [[-44, -92, '#e8708a'], [0, -124, '#f2c641'], [44, -92, '#b88ad0'], [-14, -70, '#fbf7ee'], [22, -66, '#e8708a']]) { sekil(el(dx, dy, 32, 30), c, 6); sekil(el(dx, dy, 10, 10), '#f6c43a', 3); }
  sekil(() => { q.moveTo(-44, 0); q.lineTo(44, 0); q.lineTo(16, 84); q.lineTo(-16, 84); q.closePath(); }, '#e8d8a8', 6);
}
const kart = () => { sekil(rr(-84, -250, 168, 210, 14), '#fbf7ee', 8); q.fillStyle = '#f6c43a'; yildiz(0, -184, 46, 5); yildiz2(46); yazi('5', 0, -92, { px: 64, renk: CIZ, cizgi: 0 }); };

// ---------- arka planlar ----------
function ofisArka() {
  q.fillStyle = '#e2d0b2'; q.fillRect(-1200, -800, 3480, 2100);
  q.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -1200; x < 2300; x += 160) q.fillRect(x, -800, 80, 2100);
  zeminSerit('#b08e68', 1235);
  const kit = ['#c8574a', '#4f7aa8', '#e0b04a', '#6a9a6a', '#9a6aa8', '#d8d0c0', '#c27a3a'];
  sekil(rr(-60, 250, 380, 990, 10), '#a07048', 9);
  for (let r = 0; r < 4; r++) { const base = 440 + r * 210; let x = -30; for (let i = 0; i < 8; i++) { const w = 30 + ((i * 13 + r * 7) % 4) * 8, h = 110 + ((i * 29 + r * 11) % 5) * 14; if (x + w > 290) break; sekil(rr(x, base - h, w, h, 4), kit[(i + r * 3) % kit.length], 5); x += w + 6; } sekil(rr(-60, base, 380, 18, 4), '#7a5034', 6); }
  sekil(rr(770, 300, 240, 330, 8), '#bfe0f0', 9); cizgi([890, 300, 890, 630], 7); cizgi([770, 465, 1010, 465], 7);
  q.fillStyle = 'rgba(255,255,255,0.8)'; q.beginPath(); q.arc(840, 380, 22, 0, TAU); q.arc(872, 370, 28, 0, TAU); q.arc(904, 384, 20, 0, TAU); q.fill();
  for (const x of [750, 1010]) sekil(rr(x - 22, 290, 44, 360, 14), '#c8786a', 7);
  sekil(rr(420, 330, 200, 150, 6), '#a07048', 8); sekil(rr(436, 346, 168, 118, 3), '#fbf7ee', 4);
  cizgi([460, 380, 580, 380], 5, '#b8b0a0'); cizgi([460, 410, 560, 410], 5, '#b8b0a0'); sekil(el(540, 438, 14, 14), '#e0b04a', 4);
  sekil(() => { q.moveTo(950, 1235); q.lineTo(1030, 1235); q.lineTo(1018, 1130); q.lineTo(962, 1130); q.closePath(); }, '#c8786a', 7);
  for (const [dx, dy, a] of [[-40, -70, -0.6], [0, -110, 0], [40, -70, 0.6], [-20, -150, -0.25], [22, -150, 0.25]]) { q.save(); q.translate(990 + dx, 1120 + dy); q.rotate(a); sekil(el(0, 0, 22, 56), '#6a9a58', 6); q.restore(); }
}
function kalpOda() {
  q.fillStyle = '#f5d9d9'; q.fillRect(-1200, -800, 3480, 2100);
  q.fillStyle = 'rgba(255,255,255,0.3)'; for (let r = 0; r < 9; r++) for (let c = -4; c < 9; c++) kalpSade(c * 180 + (r % 2) * 90, 60 + r * 150, 20);
  zeminSerit('#e8cbbb', 1235);
  const g = q.createRadialGradient(540, 980, 60, 540, 980, 760); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(-300, 200, 1680, 1500);
}
function sinemaArka() {
  q.fillStyle = '#b8665e'; q.fillRect(-1200, -800, 3480, 2100);
  for (let x = -1200; x < 2300; x += 120) { q.fillStyle = 'rgba(0,0,0,0.10)'; q.fillRect(x + 36, -800, 44, 2100); q.fillStyle = 'rgba(255,255,255,0.07)'; q.fillRect(x, -800, 26, 2100); }
  sekil(rr(-200, -40, 1480, 120, 8), '#8e4040', 8); q.fillStyle = '#e0b04a'; for (let x = -180; x < 1280; x += 50) { q.beginPath(); q.arc(x, 82, 10, 0, TAU); q.fill(); }
  zeminSerit('#94704e', 1235);
  const g = q.createRadialGradient(540, 900, 60, 540, 900, 760); g.addColorStop(0, 'rgba(255,240,200,0.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); q.fillStyle = g; q.fillRect(-300, 200, 1680, 1500);
}

// ================= ÇEKİMLER =================
// 1 — "Hocam, sevgilimle film izlemek istiyorum"
CK.giris = (s) => {
  kam([540, 960, 1], [540, 950, 1.04], s.p);
  ofisArka();
  const p = sl(s.u, 0.0, 1.3);
  gez('KIZ', -60, 290, p, { ifade: 'normal', agiz: ag('KIZ'), kolR: p > 0.99 ? [0.18, 0.1] : undefined, kolL: p > 0.99 ? [0.75 + Math.sin(T * 2.4) * 0.12, 1.4] : undefined, basEgim: Math.sin(T * 1.6) * 0.03 });
  insan('HOCA', { x: 800, ifade: 'normal', agiz: ag('HOCA'), bak: [-1, 0], kolR: [0.4, 0.95], kolL: [0.4, 0.95], basEgim: Math.sin(T * 1.3) * 0.025 });
  const g = geri((s.u - 1.3) / 0.4);
  dusunce(345, 320, 440, 300, 300, 480, () => { q.fillStyle = '#fde6ec'; q.fillRect(-200, -100, 1000, 700); kalp(190, 300, 34, '#f06a88'); klaket(330, 290, 0.9, -0.05); misir(470, 300, 0.9); }, g);
};
// 2 — "ama hangi sevgiliyi seçeceğime karar veremedim."
CK.secim = (s) => {
  kam([540, 960, 0.97], [560, 960, 1.0], s.p);
  kalpOda();
  const tq = s.c.a + 1.6;
  insan('KIZ', { x: 170, s: SB * 0.84, ifade: s.u > 1.4 ? 'supheli' : 'normal', agiz: ag('KIZ'), bak: [1, 0], kolL: uzan('KIZ', 170, 215, 790, GY, SB * 0.84), kolR: [0.12, 0.08], ikon: nz('KIZ', tq), basEgim: Math.sin(T * 1.4) * 0.03 });
  [['ERK1', 470, 0.2], ['ERK2', 690, 0.55], ['ERK3', 910, 0.9]].forEach(([ad, x, t0]) => {
    const p = sl(s.u, t0, t0 + 0.9);
    gez(ad, 1330, x, p, { s: SB * 0.72, ifade: 'mutlu', ikon: s.u > t0 + 0.9 ? [['kalp', s.c.a + t0 + 0.9]] : null, bak: [-0.5, 0] });
  });
};
// 3 — "Anlıyorum."
CK.hoca = (s) => {
  kam([540, 960, 1.3], [540, 950, 1.36], s.p);
  ofisArka();
  insan('HOCA', { x: 540, ifade: 'mutlu', agiz: ag('HOCA'), bak: [0, 0], kolR: uzan('HOCA', 540, 480, 700), kolL: [0.4, 0.95], basEgim: Math.sin(T * 5) * 0.045 });
};
// 4 — "Eee, önceki eleştirmenlerden"
CK.elestirmen = (s) => {
  kam([540, 960, 1], [540, 950, 1.04], s.p);
  sinemaArka();
  const t1 = sl(s.u, 0.25, 0.8), t2 = sl(s.u, 0.5, 1.05);
  insan('ELE1', { x: 320, ifade: 'normal', bak: [1, 0], kolR: uzan('ELE1', 320, 190, lerp(1000, 470, t1)), kolL: [0.4, 0.95], elR: t1 > 0.02 ? kart : null, basEgim: Math.sin(T * 1.5) * 0.03 });
  insan('ELE2', { x: 760, ifade: 'normal', bak: [-1, 0], kolL: uzan('ELE2', 760, 890, lerp(1000, 470, t2)), kolR: [0.4, 0.95], elL: t2 > 0.02 ? kart : null, basEgim: -Math.sin(T * 1.5) * 0.03 });
};
// 5 — "tam puan alanlarla başlayabilirsiniz."
CK.tampuan = (s) => {
  kam([540, 960, 1], [540, 945, 1.05], s.p);
  kalpOda();
  q.fillStyle = 'rgba(255,238,170,0.28)'; q.beginPath(); q.moveTo(440, -60); q.lineTo(640, -60); q.lineTo(900, 1235); q.lineTo(180, 1235); q.closePath(); q.fill();
  const tt = kz('tam') - s.c.a;
  const a1 = 5 * sl(s.u, tt, tt + 1.3), a2 = 3 * sl(s.u, tt + 0.1, tt + 1.0), a3 = 1 * sl(s.u, tt + 0.2, tt + 0.7);
  insan('ERK2', { x: 190, s: SB * 0.76, ifade: 'normal', bak: [1, 0], basEgim: Math.sin(T * 1.2) * 0.03 });
  insan('ERK3', { x: 890, s: SB * 0.76, ifade: 'mahcup', bak: [-1, 0], basEgim: Math.sin(T * 1.3 + 1) * 0.03 });
  insan('ERK1', { x: 540, ifade: s.u > tt + 0.4 ? 'gurur' : 'mutlu', bak: [0, 0], kolR: [0.5, 1.0], kolL: [0.5, 1.0], ikon: s.u > tt + 1.2 ? [['kalp', s.c.a + tt + 1.2]] : null, zipla: s.u > tt + 1.3 ? Math.abs(Math.sin((s.u - tt - 1.3) * 3)) * 8 : 0 });
  ustte(() => { skor(540, 360, a1, 30); skor(190, 590, a2, 20); skor(890, 590, a3, 20); });
};
// 6 — "Eee, diğerlerini de listeden"
CK.liste = (s) => {
  kam([540, 960, 1], [540, 950, 1.03], s.p);
  kalpOda();
  const sil = sl(s.u, 0.5, 1.3), ex = lerp(1250, 600, sl(s.u, 0.15, 0.7)) - sil * 60;
  liste(540, 800, 0.9, { sil });
  ustte(() => silgi(ex, 960 + Math.sin(sil * 18) * 6, -0.15));
};
// 7 — "hemen çıkarmayın derim."
CK.cikarma = (s) => {
  kam([540, 960, 1.08], [540, 950, 1.12], s.p);
  ofisArka();
  insan('HOCA', { x: 330, ifade: 'duz', agiz: ag('HOCA'), bak: [1, 0], kolL: uzan('HOCA', 330, 640, 690 + Math.sin(T * 3) * 10), kolR: [0.15, 0.1], basEgim: Math.sin(T * 3) * 0.05 });
  liste(790, 760, 0.62, { kontrol: sl(s.u, 0.2, 1.0) });
  silgi(960, 1300, 0.5);
};
// 8 — "Bazen düşük puanlılar"
CK.dusuk = (s) => {
  kam([540, 960, 1.0], [540, 950, 1.14], s.p);
  kalpOda();
  const p = sl(s.u, 0.0, 0.9);
  gez('ERK3', -140, 540, p, { ifade: 'mahcup', kolL: p > 0.99 ? uzan('ERK3', 540, 600, 610) : undefined, basEgim: Math.sin(T * 1.6) * 0.03 });
  ustte(() => skor(lerp(-140, 540, p), 380, 1, 28));
};
// 9 — "da sürpriz yapabiliyor."
CK.surpriz = (s) => {
  kam([540, 960, 1], [540, 950, 1.04], s.p);
  kalpOda();
  const pk = sl(s.u, 0.0, 0.8);
  insan('ERK3', { x: 380, ifade: 'mutlu', bak: [1, 0], kolL: uzan('ERK3', 380, 540, 720), elL: buket, kolR: [0.15, 0.1], zipla: Math.abs(Math.sin(s.u * 3.5)) * 10 });
  gez('KIZ', 1250, 800, pk, { ifade: pk > 0.95 ? 'keyif' : 'mutlu', ikon: pk > 0.9 ? [['kalp', s.c.a + 0.75]] : null });
  ustte(() => { skor(380, 360, 1 + 4 * sl(s.u, 0.1, 1.1), 28); konfeti(s.c.a + 0.2); });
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
