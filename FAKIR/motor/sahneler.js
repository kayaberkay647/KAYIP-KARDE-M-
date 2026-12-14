// FAKIR — sahneler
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
// ===== FAKIR: yardımcılar, karakterler, mekânlar =====
const GY = 1330, ZY = 1290;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
KAR.FK1 = { ten: '#e4ac86', sac: '#3a2a20', ust: '#a39474', manset: '#867858', alt: '#6c655a', ayk: '#4a3a2a', boy: 0.97, basS: 1.02, sakal: 0.25, sacTip: 'daginik', kol: 'uzun' };
KAR.FK2 = { ten: '#efc4a0', sac: '#4a3226', ust: '#a98474', manset: '#8e6a5c', alt: '#6c6258', ayk: '#4a3a2a', boy: 0.93, basS: 1.03, sacTip: 'uzun', kol: 'uzun', etek: 1, kirpik: 1 };
KAR.KID = { ten: '#e8b894', sac: '#2e2218', ust: '#a39474', manset: '#867858', alt: '#6c655a', ayk: '#4a3a2a', boy: 0.55, basS: 1.3, sacTip: 'daginik', kol: 'uzun', kisaKol: 1 };
Object.assign(KIRPF, { FK1: 0.6, FK2: 1.9, KID: 0.3 });
const uz = (o = {}) => kisi('UZMAN', { x: 540, y: GY, s: 1.0, ...tem(o) });
const fk = (ad, o = {}) => kisi(ad, { y: GY, s: 1.0, ...tem(o) });
const yama = (x, y, k = 1) => { q.save(); q.translate(x, y); q.rotate(0.12); q.scale(k, k); sekil(rr(-22, -22, 44, 44, 5), '#6f8a9e', 4); q.setLineDash([6, 5]); q.lineWidth = 3; q.strokeStyle = '#f2ead8'; q.strokeRect(-17, -17, 34, 34); q.setLineDash([]); q.restore(); };
const yamali = (om) => (o, kal) => { yama(-46, o + 130, 1); yama(52, kal - 36, 0.8); };

// ---------- küçük çizimler ----------
function ampul(x, y, k, a) {
  q.save(); q.translate(x, y); q.scale(k, k);
  if (a > 0) {
    q.globalAlpha = 0.4 * a; const g = q.createRadialGradient(0, -40, 10, 0, -40, 190); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, 'rgba(255,243,160,0)');
    q.fillStyle = g; q.beginPath(); q.arc(0, -40, 190, 0, TAU); q.fill(); q.globalAlpha = a;
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.2 + Math.sin(T * 3) * 0.04, r0 = 92 + a * 6, r1 = 124 + Math.sin(T * 8 + i) * 8; cizgi([Math.cos(an) * r0, -40 + Math.sin(an) * r0, Math.cos(an) * r1, -40 + Math.sin(an) * r1], 9, '#f2c24a'); }
    q.globalAlpha = 1;
  }
  const lit = a > 0.4;
  sekil(rr(-24, 14, 48, 50, 8), lit ? '#ffe98a' : '#e8e4dc', 6);
  sekil(el(0, -40, 62, 66), lit ? '#ffe98a' : '#e8e4dc', 7);
  cizgi([-14, 40, -14, 0, -6, -14, 0, 0, 6, -14, 14, 0, 14, 40], 5, lit ? '#e8a43a' : '#9a958c');
  sekil(rr(-26, 60, 52, 14, 5), '#8a8e96', 6); sekil(rr(-18, 74, 36, 12, 5), '#6a6e76', 5);
  q.restore();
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
function bulut(x, y, k) { q.save(); q.translate(x, y); q.scale(k, k); for (const [dx, dy, r] of [[-70, 10, 52], [0, -20, 70], [74, 10, 52], [0, 22, 60]]) sekil(el(dx, dy, r, r * 0.8), '#fbf8f0', 7); q.fillStyle = '#fbf8f0'; q.fillRect(-90, 0, 180, 40); q.restore(); }
function kemer(x, y, k) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const dx of [-300, 300]) { sekil(rr(dx - 22, 0, 44, 800, 10), '#f4efe2', 8); }
  q.beginPath(); q.arc(0, 0, 300, PI, 0); q.lineWidth = 56; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 40; q.strokeStyle = '#f4efe2'; q.stroke();
  for (let i = 0; i < 13; i++) { const a = PI + i / 12 * PI, fx = Math.cos(a) * 300, fy = Math.sin(a) * 300; sekil(el(fx, fy, 30, 30), i % 2 ? '#e8a4b4' : '#f2c24a', 5); sekil(el(fx + 12, fy - 14, 20, 20), '#fbf8f0', 4); }
  for (const dx of [-300, 300]) for (let j = 0; j < 4; j++) sekil(el(dx + (j % 2 ? 14 : -14), 40 + j * 110, 22, 22), j % 2 ? '#e8a4b4' : '#fbf8f0', 5);
  q.restore();
}
function yasak(x, y, r) {
  q.save(); q.translate(x, y);
  sekil(el(0, 0, r, r), '#fbf8f0', 10);
  // iki halka
  q.lineWidth = 22; q.strokeStyle = CIZ; q.beginPath(); q.arc(-r * 0.22, 0, r * 0.4, 0, TAU); q.stroke(); q.beginPath(); q.arc(r * 0.22, 0, r * 0.4, 0, TAU); q.stroke();
  q.lineWidth = 12; q.strokeStyle = '#f2c24a'; q.beginPath(); q.arc(-r * 0.22, 0, r * 0.4, 0, TAU); q.stroke(); q.beginPath(); q.arc(r * 0.22, 0, r * 0.4, 0, TAU); q.stroke();
  q.beginPath(); q.arc(0, 0, r - 12, 0, TAU); q.lineWidth = 34; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 20; q.strokeStyle = '#d8484a'; q.stroke();
  cizgi([-r * 0.7, -r * 0.7, r * 0.7, r * 0.7], 38); cizgi([-r * 0.7, -r * 0.7, r * 0.7, r * 0.7], 22, '#d8484a');
  q.restore();
}
function damga(x, y, k, a) {
  q.save(); q.translate(x, y); q.scale(k, k); q.rotate(a);
  sekil(rr(-34, -150, 68, 90, 30), '#8a5a32', 8); sekil(rr(-70, -64, 140, 54, 10), '#c9a050', 8); sekil(rr(-62, -12, 124, 22, 5), '#d8484a', 6);
  q.restore();
}
function belge(x, y, w, h, bas, alt) {
  sekil(rr(x - w / 2, y - h / 2, w, h, 10), '#fbf6e8', 8);
  yazi(bas, x, y - h / 2 + 70, { px: 52, renk: CIZ, cizgi: 0 });
  for (let i = 0; i < 4; i++) cizgi([x - w / 2 + 40, y - h / 2 + 140 + i * 46, x + w / 2 - 40 - (i === 3 ? 120 : 0), y - h / 2 + 140 + i * 46], 6, '#b9b2a0');
  sekil(el(x - w / 2 + 70, y + h / 2 - 80, 24, 24), '#fbf6e8', 5); yazi(alt || '', x + 30, y + h / 2 - 80, { px: 30, renk: '#8a8478', cizgi: 0 });
}
function sayac(x, y, n, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-230, -86, 460, 172, 28), '#fbf6e8', 9);
  yazi('FAKİR SAYISI', 0, -44, { px: 38, renk: CIZ, cizgi: 0 });
  yazi(String(n), 0, 28, { px: 96, renk: '#d8484a', cizgi: 0 });
  q.restore();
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
function bahce() {
  gok('#cfe6f2', '#f8efd8', 1000);
  tepe(900, 240, 140, '#c1d6a0', 0.6, false); tepe(1010, 190, 110, '#a4c07e', 2.2);
  q.fillStyle = '#93b46e'; q.fillRect(-1200, 1130, 3480, 1500); cizgi([-1200, 1130, 2300, 1130], 8);
  agac(110, 1130, 0.9, '#6a9a5a'); agac(1000, 1130, 0.85, '#6f9a5a');
  q.strokeStyle = 'rgba(60,90,40,0.18)'; q.lineWidth = 4; for (let y = 1220; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function onay(x, y, k, t0) { const g = geri((T - t0) / 0.3); if (g <= 0) return; q.save(); q.translate(x, y); q.scale(g * k, g * k); sekil(el(0, 0, 44, 44), '#5ab87a', 7); q.beginPath(); q.moveTo(-18, 2); q.lineTo(-4, 16); q.lineTo(20, -14); q.lineWidth = 11; q.strokeStyle = '#fff'; q.lineCap = 'round'; q.stroke(); q.restore(); }

// ================= ÇEKİMLER =================
const SW = (i) => Math.sin(T * 1.6 + i) * 0.015;
// 1 — "Fakirliğin çözümünü ben buldum."
CK.icat = (s) => {
  kam([480, 960, 0.97], [520, 950, 1.03], s.p);
  ofis(); tahta(100, 330, 640, 420);
  yazi('FAKİRLİK', 420, 470, { px: 84, renk: '#f4f0e4', cizgi: 0 });
  yazi('ÇÖZÜM = ?', 420, 620, { px: 76, renk: '#f2c24a', cizgi: 0 });
  const a = sl(s.u, 0.35, 0.55);
  ampul(800, 330, 1.0, a);
  uz({ x: 800, ifade: a > 0.5 ? 'mutlu' : 'sasir', bak: [-1, -0.2], kolR: ik('UZMAN', 800, 1, 640, 780), kolL: KOL.yan, agiz: ag('UZMAN'), ikon: [['!', 0.5]], egim: SW(0) });
  if (a > 0.5) { parilti(640, 300, 20, 0.7); parilti(1010, 270, 16, 0.9); }
};
// 2 — "Allah bana kısmet etti."
CK.kismet = (s) => {
  kam([540, 940, 0.97], [540, 930, 1.04], s.p);
  gok('#d7e6f0', '#fbf2dc', 1300); tepe(1180, 260, 80, '#b4cf94', 0.6, false);
  q.fillStyle = '#a4c488'; q.fillRect(-1200, 1290, 3480, 1500); cizgi([-1200, 1290, 2300, 1290], 8);
  bulut(270, 190, 1.2); bulut(830, 260, 1.0);
  const a = sl(s.u, 0.1, 0.5);
  q.save(); q.globalAlpha = 0.5 * a; const g = q.createLinearGradient(0, 0, 0, 1330); g.addColorStop(0, 'rgba(255,248,200,0.95)'); g.addColorStop(1, 'rgba(255,248,200,0.15)');
  q.fillStyle = g; q.beginPath(); q.moveTo(440, 240); q.lineTo(640, 240); q.lineTo(900, 1330); q.lineTo(180, 1330); q.closePath(); q.fill(); q.restore();
  uz({ x: 540, ifade: 'mutlu', bak: [0, -1], kolR: { h: [-110, -700] }, kolL: { h: [110, -700] }, agiz: ag('UZMAN'), basEgim: -0.06, egim: SW(1) });
  parilti(300, 640, 20, 0.6); parilti(790, 560, 16, 0.8); parilti(540, 330, 22, 1.0);
};
// 3 — "Fakirliğin çözümü basit."
CK.basit = (s) => {
  kam([560, 940, 1.04], [540, 930, 1.1], s.p);
  ofis(); tahta(90, 310, 640, 420);
  yazi('FAKİRLİK', 250, 450, { px: 62, renk: '#f4f0e4', cizgi: 0 }); yazi('ÇÖZÜM', 570, 450, { px: 62, renk: '#f2c24a', cizgi: 0 });
  const a = sl(s.u, 0.1, 0.6);
  cizgi([250 + 120, 560, 250 + 120 + a * 200, 560], 12, '#f4f0e4'); if (a > 0.9) { cizgi([450, 560, 420, 535], 12, '#f4f0e4'); cizgi([450, 560, 420, 585], 12, '#f4f0e4'); }
  yazi('1 ADIM', 400, 640, { px: 56, renk: '#f4f0e4', cizgi: 0 });
  uz({ x: 800, ifade: 'mutlu', bak: [-1, 0], kolR: ik('UZMAN', 800, 1, 650, 760), kolL: KOL.yan, agiz: ag('UZMAN'), egim: SW(2) });
  etiket('BASİT', 650, 230, { t0: kz('basit') - 0.1, px: 72, rot: -0.05, zemin: '#f2dca0' });
};
// 4 — "Şu: Fakirlerin evlenmesine"
CK.evlenme = (s) => {
  kam([540, 960, 0.97], [540, 950, 1.03], s.p);
  sokakF();
  const te = kz('evlenmesine');
  fk('FK1', { x: 320, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('FK1', 320, 1, 540, 1030), egim: SW(0), ikon: [['kalp', te]], gogus: yamali() });
  fk('FK2', { x: 760, ifade: 'mutlu', bak: [-1, 0], kolR: ik('FK2', 760, 1, 540, 1030), kolL: KOL.yan, egim: SW(1), gogus: yamali() });
  etiket('FAKİRLER', 540, 250, { t0: s.c.a + 0.1, px: 64, rot: -0.03, zemin: '#f2dca0' });
};
// 5 — "izin vermeyeceksin."
CK.izin = (s) => {
  kam([520, 960, 1.0], [540, 950, 1.05], s.p);
  ofis();
  belge(380, 700, 440, 560, 'EVLENME İZNİ', '');
  const th = kz('vermeyeceksin') - 0.15;
  const hit = sl(T, th - 0.4, th), up = sl(T, th + 0.15, th + 0.6);
  const sy = lerp(520, 740, hit) - up * 80, sx = lerp(680, 560, hit);
  uz({ x: 790, ifade: T > th ? 'gurur' : 'duz', bak: [-1, 0.1], kolR: ik('UZMAN', 790, 1, sx, sy + 30), kolL: KOL.yan, agiz: ag('UZMAN'), egim: SW(3) });
  ustte(() => damga(sx, sy + 40, 1.0, -0.1));
  if (T > th) { ustte(() => { q.save(); q.translate(380, 760); q.rotate(-0.22); const g = geri((T - th) / 0.25); q.scale(g, g); q.lineWidth = 12; q.strokeStyle = '#d8484a'; q.beginPath(); q.roundRect(-170, -50, 340, 100, 16); q.stroke(); yazi('İZİN YOK', 0, 4, { px: 76, renk: '#d8484a', cizgi: 0 }); q.restore(); }); }
};
// 6 — "Bu kadar. Fakirler evlenemeyecek."
CK.bukadar = (s) => {
  kam([540, 950, 1.0], [540, 950, 1.05], s.p);
  ofis(); tahta(430, 220, 590, 360);
  const tk = kz('kadar') - 0.1;
  yazi('FAKİRLİK', 725, 330, { px: 64, renk: '#f4f0e4', cizgi: 0 }); yazi('ÇÖZÜLDÜ', 725, 450, { px: 76, renk: '#f2c24a', cizgi: 0 });
  onay(930, 270, 1.0, tk + 0.2);
  const ty = kz('evlenemeyecek') - 0.1;
  if (T > ty) { const g = geri((T - ty) / 0.3); q.save(); q.translate(730, 650); q.scale(g, g); yasak(0, 0, 110); q.restore(); }
  const d = Math.sin(T * 14) * 34;
  uz({ x: 280, ifade: 'gurur', bak: [1, 0], kolR: { h: [-30 + d, -430] }, kolL: { h: [30 - d, -430] }, agiz: ag('UZMAN'), egim: SW(4) });
  if (T > tk + 0.2) { parilti(190, 800, 14, tk + 0.3); parilti(380, 760, 12, tk + 0.45); }
};
// 7 — "Çünkü iki fakir evlendiği zaman"
CK.cunku = (s) => {
  kam([540, 960, 0.96], [540, 950, 1.02], s.p);
  bahce(); kemer(540, 500, 1.0);
  for (let i = 0; i < 14; i++) { const v = mod(T * 0.12 + rnd(i), 1); q.save(); q.translate(160 + rnd(i + 5) * 760 + Math.sin(T * 2 + i) * 30, 220 + v * 900); q.rotate(T + i); sekil(el(0, 0, 11, 6), '#f0b4c4', 3); q.restore(); }
  const te = kz('evlendiği');
  fk('FK1', { x: 320, ifade: 'keyif', bak: [1, 0], kolR: KOL.yan, kolL: ik('FK1', 320, 1, 540, 1030), egim: SW(5), ikon: [['kalp', te]], gogus: yamali() });
  fk('FK2', { x: 760, ifade: 'keyif', bak: [-1, 0], kolR: ik('FK2', 760, 1, 540, 1030), kolL: KOL.yan, egim: SW(6), gogus: yamali() });
  etiket('2 FAKİR', 540, 200, { t0: kz('iki'), px: 64, rot: 0.03, zemin: '#f2dca0' });
};
// 8 — "hemen üç dört tane yeni fakir yapıyor."
CK.yeni = (s) => {
  kam([540, 960, 0.97], [540, 960, 1.0], s.p);
  bahce();
  fk('FK1', { x: 190, s: 0.95, ifade: 'sasir', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(7), gogus: yamali() });
  fk('FK2', { x: 890, s: 0.95, ifade: 'sasir', bak: [-1, 0], kolR: KOL.yan, kolL: KOL.yan, egim: SW(8), gogus: yamali() });
  const tk = [kz('hemen'), kz('üç'), kz('dört'), kz('tane')];
  let n = 2;
  tk.forEach((t, i) => { const g = geri((T - t) / 0.35); if (T > t) n++; if (g > 0) fk('KID', { x: 330 + i * 140, s: Math.max(0.05, g), ifade: 'mutlu', bak: [0, 0], kolR: KOL.ac, kolL: KOL.ac, zipla: Math.abs(Math.sin(T * 6 + i)) * 5 }); });
  ustte(() => sayac(540, 330, n, 1));
  etiket('YENİ FAKİR', 540, 640, { t0: kz('yeni') - 0.1, px: 60, rot: -0.03, zemin: '#f6a89a' });
};
// 9 — "Yanlış mı?"
CK.yanlis = (s) => {
  kam([560, 950, 1.0], [540, 950, 1.05], s.p);
  ofis(); tahta(500, 280, 520, 380);
  yazi('FAKİR + FAKİR', 760, 390, { px: 56, renk: '#f4f0e4', cizgi: 0 }); yazi('= 6 FAKİR', 760, 520, { px: 70, renk: '#f2c24a', cizgi: 0 });
  uz({ x: 300, ifade: 'supheli', bak: [1, -0.1], kolR: KOL.ac, kolL: KOL.ac, agiz: ag('UZMAN'), egim: SW(9) + Math.sin(T * 3) * 0.02, ikon: [['?', kz('yanlış')]] });
};
// 10 — "Doğru."
CK.dogru = (s) => {
  kam([540, 950, 1.02], [540, 945, 1.1], s.p);
  ofis();
  const g = geri((s.u - 0.1) / 0.3); q.save(); q.translate(540, 290); q.scale(g, g); sekil(el(0, 0, 130, 130), '#5ab87a', 9); q.beginPath(); q.moveTo(-60, 6); q.lineTo(-18, 48); q.lineTo(64, -44); q.lineWidth = 26; q.strokeStyle = '#fff'; q.lineCap = 'round'; q.stroke(); q.restore();
  uz({ x: 540, ifade: 'gurur', bak: [0, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], agiz: ag('UZMAN'), basEgim: Math.sin(T * 8) * 0.03 });
};
// 11 — "Fakirler evlenemeyecek."
CK.son = (s) => {
  kam([540, 930, 1.04], [540, 960, 0.96], s.p);
  ofis();
  const g = geri((s.u - 0.1) / 0.35); q.save(); q.translate(690, 560); q.scale(g, g); yasak(0, 0, 200); q.restore();
  uz({ x: 320, ifade: 'gurur', bak: [1, 0], kolR: KOL.bel[0], kolL: ik('UZMAN', 320, 1, 540, 700), agiz: ag('UZMAN'), egim: SW(10) });
  etiket('FAKİRLER', 690, 870, { t0: kz('fakirler') - 0.05, px: 60, rot: 0.03, zemin: '#f2dca0' });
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
