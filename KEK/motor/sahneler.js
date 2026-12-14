// KEK — sahneler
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
// ===== KEK: yardımcılar, karakterler, mekânlar =====
const GY = 1330, ZY = 1290;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
KAR.PK = { ten: '#efc4a0', sac: '#8a4a2a', ust: '#e6d6b4', manset: '#c9b88e', alt: '#7a6a5e', ayk: '#4a3a2a', boy: 0.94, basS: 1.03, sacTip: 'uzun', kol: 'uzun', etek: 1, kirpik: 1, ruj: 1 };
KAR.TAD = { ten: '#e4ac86', sac: '#4e3424', ust: '#6f8a96', manset: '#58727e', alt: '#4a4f60', ayk: '#2a1a14', boy: 0.97, basS: 1.02, sakal: 0.18, sacTip: 'kabarik', kol: 'uzun', yaka: 1 };
Object.assign(KIRPF, { PK: 0.7, TAD: 1.5 });
const pk = (o = {}) => kisi('PK', { x: 540, y: GY, s: 1.0, ...tem(o) });
const td = (o = {}) => kisi('TAD', { x: 540, y: GY, s: 1.0, ...tem(o) });
const onluk = (om, kal) => {
  sekil(rr(-100, om + 70, 200, kal - om + 10, 20), '#fbf6ea', 6);
  sekil(rr(-60, kal - 90, 120, 64, 10), '#efe4cc', 4);
  cizgi([-70, om + 76, -44, om + 6], 6); cizgi([70, om + 76, 44, om + 6], 6);
  q.fillStyle = '#e8a4b4'; for (const [dx, dy] of [[-50, 120], [40, 150], [-10, 95], [60, 100]]) { q.beginPath(); q.arc(dx, om + dy, 8, 0, TAU); q.fill(); }
};

// ---------- küçük çizimler ----------
function kek(x, y, k, kuru = 0, nem = 0) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(el(0, 6, 150, 22), '#fbf8f0', 7);
  const g1 = kuru > 0.5 ? '#dcc592' : '#9a5a3a', g2 = kuru > 0.5 ? '#e4cf9e' : '#b87048';
  sekil(rr(-110, -92, 220, 92, 14), g1, 8); sekil(rr(-90, -172, 180, 84, 14), g2, 8);
  sekil(rr(-100, -192, 200, 34, 17), '#fbf3e2', 7); sekil(el(0, -208, 16, 16), '#d8484a', 5);
  if (kuru > 0.5) { cizgi([-70, -150, -45, -120, -70, -96], 5, '#8a6a3a'); cizgi([40, -165, 62, -130, 42, -100], 5, '#8a6a3a'); cizgi([-10, -82, 10, -55, -12, -30], 5, '#8a6a3a'); }
  if (nem > 0) { q.globalAlpha = nem; for (const [dx, dy] of [[-60, -130], [0, -110], [55, -125], [-30, -60], [45, -50]]) { sekil(() => { q.moveTo(dx, dy - 22); q.quadraticCurveTo(dx + 16, dy + 2, dx, dy + 8); q.quadraticCurveTo(dx - 16, dy + 2, dx, dy - 22); }, '#8fc4e4', 4); } q.globalAlpha = 1; }
  q.restore();
}
function borek(x, y, k) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(el(0, 6, 170, 28), '#bfc4cc', 7);
  for (const [dx, dy] of [[-80, -16], [0, -22], [80, -16], [-40, 10], [40, 10]]) { sekil(el(dx, dy, 46, 28), '#e2b868', 6); q.beginPath(); q.arc(dx, dy, 18, 0, 3.2 * PI); q.lineWidth = 5; q.strokeStyle = '#b8863a'; q.stroke(); }
  q.restore();
}
function kase(x, y, k, dolu = 0) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-110, -70); q.lineTo(110, -70); q.quadraticCurveTo(100, 50, 0, 54); q.quadraticCurveTo(-100, 50, -110, -70); q.closePath(); }, '#b8c8d8', 8);
  if (dolu > 0) { sekil(el(0, -70, 106, 22 + dolu * 14), '#fbf8f0', 6); }
  q.restore();
}
function bardak(x, y, k, dolu = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  if (dolu > 0) { q.fillStyle = '#fbf8f0'; q.beginPath(); q.moveTo(-36, -100 + (1 - dolu) * 100); q.lineTo(36, -100 + (1 - dolu) * 100); q.lineTo(30, -6); q.lineTo(-30, -6); q.closePath(); q.fill(); }
  q.beginPath(); q.moveTo(-42, -112); q.lineTo(42, -112); q.lineTo(34, 0); q.lineTo(-34, 0); q.closePath(); q.fillStyle = 'rgba(210,232,244,0.35)'; q.fill(); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke();
  q.restore();
}
function tabak(x, y, k) { q.save(); q.translate(x, y); q.scale(k, k); sekil(el(0, 0, 70, 16), '#fbf8f0', 5); q.restore(); }
function cirpici(x, y, k, a) { q.save(); q.translate(x, y); q.scale(k, k); q.rotate(a); cizgi([0, 0, 0, 90], 9); for (const dx of [-14, 0, 14]) cizgi([0, 90, dx * 1.6, 170], 4, '#8a8e96'); cizgi([-24, 150, 24, 150], 4, '#8a8e96'); q.restore(); }
function fn_yildizSira(x, y, n, t0) {
  for (let i = 0; i < 5; i++) { const g = geri((T - (t0 + i * 0.18)) / 0.25); if (g <= 0) continue; q.save(); q.translate(x + (i - 2) * 86, y); q.scale(g, g); q.fillStyle = '#f2c24a'; q.strokeStyle = CIZ; q.lineWidth = 6; yildiz(0, 0, 34); q.restore(); }
}
function firin(x, y, k, pisme) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-190, 0, 380, 440, 18), '#d8d4cc', 9);
  sekil(rr(-190, 0, 380, 80, 18), '#b8b4ac', 9);
  for (let i = 0; i < 4; i++) sekil(el(-120 + i * 80, 40, 20, 20), '#8a8e96', 5);
  sekil(rr(-150, 110, 300, 270, 16), '#2e2a28', 8);
  sekil(rr(-134, 126, 268, 238, 10), '#ffb85a', 4);
  q.save(); q.beginPath(); q.roundRect(-134, 126, 268, 238, 10); q.clip();
  const r = 40 + pisme * 40; sekil(rr(-70, 340 - r, 140, r, 14), '#c9885a', 6); sekil(el(0, 340 - r, 70, 22), '#d9a070', 6);
  q.restore();
  sekil(rr(-120, 386, 240, 18, 8), '#9a958c', 5);
  q.restore();
}
function tarif(x, y, k, n) {
  q.save(); q.translate(x, y); q.rotate(-0.03); q.scale(k, k);
  sekil(rr(-130, -170, 260, 340, 10), '#fbf6e8', 8); yazi('TARİF', 0, -125, { px: 44, renk: CIZ, cizgi: 0 });
  for (let i = 0; i < 3; i++) { cizgi([-90, -50 + i * 80, 70, -50 + i * 80], 6, '#b9b2a0'); const g = geri((T - (n + i * 0.25)) / 0.25); if (g > 0) { q.save(); q.translate(100, -50 + i * 80); q.scale(g, g); cizgi([-14, 0, -4, 12, 16, -14], 9, '#5ab87a'); q.restore(); } }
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
function laptop(x, y, k, fn) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-260, -330, 520, 340, 24), '#3a3a42', 9); sekil(rr(-236, -306, 472, 292, 10), '#20222a', 5);
  q.save(); q.beginPath(); q.roundRect(-236, -306, 472, 292, 10); q.clip(); fn(); q.restore();
  sekil(() => { q.moveTo(-300, 10); q.lineTo(300, 10); q.lineTo(330, 52); q.lineTo(-330, 52); q.closePath(); }, '#b8bcc4', 8);
  q.restore();
}
function oynatDugme(x, y, k) { sekil(rr(x - 70 * k, y - 48 * k, 140 * k, 96 * k, 26 * k), '#e8282e', 7); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - 20 * k, y - 28 * k); q.lineTo(x + 34 * k, y); q.lineTo(x - 20 * k, y + 28 * k); q.closePath(); q.fill(); }
function ytKadin(x, y, k, agz = 0) {
  q.save(); q.translate(x, y); q.scale(k, k);
  q.fillStyle = '#efe6d2'; q.fillRect(-300, -300, 600, 600);
  sekil(rr(-120, 60, 240, 200, 40), '#e6d6b4', 7); sekil(rr(-70, 80, 140, 180, 14), '#fbf6ea', 5);
  sekil(el(0, -40, 98, 112), '#8a4a2a', 7);
  sekil(el(0, -20, 78, 88), '#efc4a0', 7);
  sekil(() => { q.moveTo(-82, -60); q.quadraticCurveTo(0, -150, 82, -60); q.quadraticCurveTo(0, -90, -82, -60); }, '#8a4a2a', 5);
  for (const dx of [-30, 30]) { sekil(el(dx, -30, 13, 15), '#fff', 4); sekil(el(dx + 2, -28, 6, 7), CIZ, 0); }
  if (agz > 0.05) sekil(el(0, 28, 20, 6 + agz * 18), '#7a2a2a', 4); else { q.beginPath(); q.arc(0, 18, 22, 0.15 * PI, 0.85 * PI); q.lineWidth = 5; q.strokeStyle = CIZ; q.stroke(); }
  q.restore();
}
function yorum(x, y, w, renk, yaz, g = 1, cevap = false) {
  if (g <= 0) return;
  q.save(); q.translate(x + w / 2, y + 30); q.scale(g, g); q.translate(-(x + w / 2), -(y + 30));
  sekil(el(x + 26, y + 28, 22, 22), renk, 4);
  sekil(rr(x + 62, y + 2, cevap ? 120 : 80, 12, 6), cevap ? '#e8a4b4' : '#c9c4ba', 0);
  if (yaz) yazi(yaz, x + 62, y + 42, { px: 28, renk: CIZ, cizgi: 0, hiza: 'left' }); else { sekil(rr(x + 62, y + 30, w - 90, 12, 6), '#d8d4cc', 0); sekil(rr(x + 62, y + 50, w - 190, 12, 6), '#d8d4cc', 0); }
  q.restore();
}
function mutfak(v = 'a') {
  duvarZemin('#efe6d2', '#c2a27c');
  q.strokeStyle = 'rgba(120,100,70,0.12)'; q.lineWidth = 3;
  for (let x = -1200; x < 2300; x += 120) { q.beginPath(); q.moveTo(x, 200); q.lineTo(x, ZY); q.stroke(); }
  for (let y = 200; y < ZY; y += 120) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  q.fillStyle = '#d9ccb0'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  sekil(rr(-100, 1040, 1300, 250, 8), '#c9a67c', 8);
  for (let x = -60; x < 1180; x += 210) { sekil(rr(x, 1070, 190, 190, 8), '#d8b88c', 5); sekil(el(x + 150, 1110, 9, 9), '#8a6a42', 3); }
  sekil(rr(-120, 1004, 1340, 44, 10), '#efe4cc', 8);
  if (v === 'a') {
    q.fillStyle = '#cfe4ee'; q.fillRect(90, 300, 270, 340); q.lineWidth = 9; q.strokeStyle = CIZ; q.strokeRect(90, 300, 270, 340); cizgi([225, 300, 225, 640], 7); cizgi([90, 470, 360, 470], 7);
    sekil(rr(60, 640, 330, 22, 6), '#b9a58c', 6);
    sekil(rr(620, 520, 360, 20, 6), '#9a7448', 6); for (const [dx, c] of [[660, '#e8a4b4'], [740, '#9fc08a'], [820, '#f2c24a'], [900, '#bcd6e8']]) sekil(rr(dx, 440, 56, 80, 10), c, 5);
  } else if (v === 'b') {
    for (const x of [90, 330, 570, 810]) { sekil(rr(x, 170, 220, 320, 8), '#d8b88c', 7); sekil(el(x + 180, 440, 8, 8), '#8a6a42', 3); cizgi([x + 110, 170, x + 110, 490], 4); }
    sekil(rr(60, 520, 960, 16, 6), '#9a7448', 5);
  } else {
    sekil(rr(80, 330, 120, 20, 5), '#8a8e96', 5);
    for (const [dx, r] of [[110, 40], [190, 36]]) { cizgi([dx, 350, dx, 420], 5); sekil(el(dx, 470, r, r), '#8a8e96', 6); }
    sekil(rr(620, 300, 340, 240, 10), '#f6efe0', 8); cizgi([660, 360, 920, 360], 5, '#b9b2a0'); cizgi([660, 420, 880, 420], 5, '#b9b2a0'); cizgi([660, 480, 900, 480], 5, '#b9b2a0');
  }
}
function sinifTahta(x, y, w, h) {
  sekil(rr(x - 12, y - 12, w + 24, h + 24, 12), '#9a7448', 9); sekil(rr(x, y, w, h, 6), '#4f6a5e', 6);
  q.fillStyle = 'rgba(255,255,255,0.07)'; q.beginPath(); q.moveTo(x + 20, y + h - 10); q.lineTo(x + w * 0.5, y + 10); q.lineTo(x + w * 0.62, y + 10); q.lineTo(x + 50, y + h - 10); q.fill();
  sekil(rr(x + 30, y + h + 12, w - 60, 18, 6), '#9a7448', 5);
}
const YRK = ['#e8a4b4', '#9fc08a', '#f2c24a', '#bcd6e8', '#c9a0d8'];
function yorumEkran(fnRows) {
  q.fillStyle = '#faf8f2'; q.fillRect(-236, -306, 472, 292);
  q.fillStyle = '#e8282e'; q.fillRect(-236, -306, 472, 38); yazi('Yorumlar', -214, -287, { px: 26, renk: '#fff', cizgi: 0, hiza: 'left' });
  fnRows();
}
function masaUst() { sekil(rr(-100, 1170, 1300, 160, 12), '#b88a58', 8); q.fillStyle = 'rgba(255,255,255,0.18)'; q.fillRect(-100, 1170, 1300, 22); }
function tozKirinti(x, y, t0, n = 8) { for (let i = 0; i < n; i++) { const v = (T - t0 - i * 0.07); if (v < 0) continue; const px = x + (rnd(i) - 0.5) * 220 + Math.sin(v * 3 + i) * 10, py = y + mod(v * 260, 420); if (py > y + 400) continue; sekil(el(px, py, 7, 5), '#e2c88a', 3); } }

// ================= ÇEKİMLER =================
const SW = (i) => Math.sin(T * 1.6 + i) * 0.015;
const camK = (s, a = 0.97, b = 1.03, cy = 960) => kam([540, cy, a], [540, cy, b], s.p);
const KOLTUK = () => {};
// 1 — "Kadınlar pasta börek yaptığında"
CK.pasta = (s) => {
  camK(s, 0.96, 1.03); mutfak('a');
  kek(700, 1010, 0.95, 0); borek(930, 1010, 0.8);
  pk({ x: 330, ifade: 'gurur', bak: [1, 0], kolR: KOL.yan, kolL: ik('PK', 330, 1, 540, 900), egim: SW(0) });
  parilti(700, 780, 20, 0.7); parilti(930, 850, 16, 1.1); parilti(560, 760, 14, 1.5);
};
// 2 — "hemen beğenmenizi ve bunu belli etmenizi istiyorlar"
CK.begen = (s) => {
  camK(s, 0.97, 1.02); mutfak('b');
  pk({ x: 230, ifade: 'gurur', bak: [1, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], egim: SW(0) });
  const yem = Math.sin(T * 7);
  td({ x: 840, ifade: 'mutlu', bak: [-1, 0], kolR: { h: [-70, -600 + yem * 24] }, kolL: KOL.yan, elR: () => cizgi([0, -6, 0, -64], 7, '#8a8e96'), basEgim: yem * 0.02, egim: SW(1) });
  konusma(330, 300, 560, 170, 260, 500, () => fn_yildizSira(330, 300, 5, s.c.a + 0.2), geri((s.u - 0.15) / 0.3));
};
// 3 — "Daha ilk anda karşına geçip teşvik ediyorlar seni"
CK.tesvik = (s) => {
  camK(s, 0.97, 1.03); mutfak('c');
  td({ x: 320, ifade: 'mahcup', bak: [1, 0.1], kolR: { h: [-30, -480] }, elR: () => { tabak(0, 14, 0.9); sekil(rr(-26, -22, 52, 34, 8), '#b87048', 5); }, kolL: KOL.yan, titre: 0.5, egim: SW(1) });
  pk({ x: 760, ifade: 'gurur', bak: [-1, 0], kolR: ik('PK', 760, 1, 470, 860), kolL: KOL.bel[1], egim: -0.05 + SW(0), basEgim: -0.04 });
  etiket('?', 540, 420, { t0: kz('teşvik') - 0.2, px: 80, rot: 0.1, zemin: '#f2dca0' });
};
// 4 — "mmmhh diyor"
CK.mmm = (s) => {
  camK(s, 1.0, 1.06); mutfak('a');
  for (let i = 0; i < 6; i++) { const v = mod(T * 0.35 + i / 6, 1); q.globalAlpha = 1 - v; kalp(260 + i * 120 + Math.sin(T * 2 + i) * 20, 880 - v * 480, 22 + (i % 2) * 8, '#f08aa0'); q.globalAlpha = 1; }
  pk({ x: 540, s: 1.05, ifade: 'keyif', bak: [0, 0], kolR: { h: [-95, -700] }, kolL: { h: [95, -700] }, agiz: ag('PK'), egim: Math.sin(T * 3) * 0.05, basEgim: Math.sin(T * 3 + 1) * 0.05 });
  sesYazi('MMMHH', 830, 520, { t0: s.c.a + 0.3, px: 100, rot: 0.12, renk: '#f08aa0' });
};
// 5 — "hadi / Repeat after me mmmhh"
CK.sinif = (s) => {
  camK(s, 0.97, 1.03);
  duvarZemin('#e8dfcc', '#b99a78'); q.fillStyle = '#d9ccb0'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  sinifTahta(130, 30, 820, 270);
  const th = kz('mmmhh', 1);
  yazi('MMMHH', 540, 165, { px: 130, renk: '#f4f0e4', cizgi: 0 });
  pk({ x: 790, ifade: 'gurur', bak: [-1, 0], kolR: ik('PK', 790, 1, 600, 600), kolL: T < s.c.a + 0.8 ? { h: [150 + Math.sin(T * 10) * 20, -700] } : KOL.yan, agiz: ag('PK'), egim: SW(0) });
  td({ x: 300, ifade: T > th - 0.1 ? 'keyif' : 'mahcup', bak: [1, -0.1], kolR: KOL.yan, kolL: KOL.yan, agiz: ag('TAD'), egim: SW(2) });
  sesYazi('MMMHH', 545, 800, { t0: th, px: 90, rot: -0.1, renk: '#f08aa0' });
};
// 6 — "kek yapmış"
CK.kek = (s) => {
  camK(s, 1.0, 1.08, 940); mutfak('b');
  pk({ x: 540, ifade: 'gurur', bak: [0, 0], kolR: { h: [-95, -430] }, kolL: { h: [95, -430] }, egim: SW(0) });
  ustte(() => kek(540, 1040, 0.95, 0));
  parilti(300, 640, 18, s.c.a + 0.1); parilti(790, 560, 20, s.c.a + 0.25); parilti(540, 420, 16, s.c.a + 0.4);
};
// 7 — "ilk lokmayı ağzımda böyle çevirirken yakalandım"
CK.lokma = (s) => {
  camK(s, 0.97, 1.03); mutfak('c');
  const c = Math.sin(T * 12);
  td({ x: 320, ifade: 'supheli', bak: [1, 0], kolR: { h: [-60, -610 + c * 6] }, elR: () => cizgi([0, -6, 0, -64], 7, '#8a8e96'), kolL: { h: [90, -470] }, elL: () => { tabak(0, 14, 0.9); sekil(rr(-26, -22, 52, 34, 8), '#b87048', 5); }, basEgim: c * 0.03, egim: SW(1) });
  pk({ x: 790, ifade: 'sasir', bak: [-1, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], ikon: [['!', kz('yakalandım') - 0.3]], egim: SW(0) });
};
// 8 — "beğenmediysen kendin yap dedi"
CK.kendin = (s) => {
  camK(s, 0.97, 1.03); mutfak('a');
  td({ x: 290, ifade: 'mahcup', bak: [1, 0.2], kolR: KOL.yan, kolL: KOL.yan, titre: 0.3, egim: SW(1) });
  pk({ x: 760, ifade: 'kizgin', bak: [-1, 0], kolR: ik('PK', 760, 1, 460, 780 + Math.sin(T * 8) * 14), kolL: KOL.bel[1], agiz: ag('PK'), egim: -0.04 });
  konusma(620, 290, 520, 270, 700, 520, () => { q.fillStyle = '#f6efe0'; q.fillRect(300, 100, 700, 400); kase(560, 340, 1.0, 1); cirpici(640, 130, 0.9, 0.5 + Math.sin(T * 9) * 0.25); }, geri((s.u - 0.3) / 0.3));
};
// 9 — "yaparım dedim ya, kek değil mi"
CK.yaparim = (s) => {
  camK(s, 0.97, 1.03); mutfak('b');
  td({ x: 540, ifade: 'gurur', bak: [0, 0], kolR: { h: [-50, -470] }, kolL: KOL.yan, agiz: ag('TAD'), gogus: onluk, egim: SW(1) });
  const tk = kz('kek');
  konusma(540, 300, 540, 260, 540, 500, () => { q.fillStyle = '#f6efe0'; q.fillRect(200, 100, 700, 400); kek(540, 360, 0.6, 0); yazi('?', 720, 250, { px: 90, renk: '#d8484a', cizgi: 0 }); }, geri((T - (tk - 0.1)) / 0.3));
};
// 10 — "açtım YouTube'dan tarif videosunu"
CK.yt = (s) => {
  camK(s, 0.97, 1.03); mutfak('b');
  laptop(770, 1000, 0.95, () => { q.fillStyle = '#f4f0e8'; q.fillRect(-236, -306, 472, 292); oynatDugme(0, -160, 1.3); });
  td({ x: 290, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: ik('TAD', 290, 1, 600, 880), egim: SW(1) });
  parilti(960, 700, 16, s.c.a + 0.8);
};
// 11 — "kadın anlatıyor"
CK.kadin = (s) => {
  camK(s, 1.0, 1.06, 930); mutfak('c'); masaUst();
  laptop(540, 1150, 1.95, () => { ytKadin(0, -160, 0.8, 0.5 + 0.5 * Math.sin(T * 9)); });
  parilti(150, 560, 16, s.c.a + 0.2);
};
// 12 — "o da bi tuhaf"
CK.tuhaf = (s) => {
  camK(s, 0.97, 1.03); mutfak('a');
  laptop(780, 1000, 0.95, () => { ytKadin(0, -160, 0.8, 0); });
  td({ x: 300, ifade: 'supheli', bak: [1, 0], kolR: KOL.bel[0], kolL: KOL.bel[1], egim: SW(1), ikon: [['?', kz('tuhaf') - 0.2]] });
};
// 13 — "diyor ki 2 su bardağı un"
CK.un = (s) => {
  camK(s, 1.0, 1.06, 930); mutfak('c'); masaUst();
  const t1 = kz('2') - 0.1, t2 = kz('bardağı') - 0.1;
  laptop(540, 1150, 1.95, () => {
    q.fillStyle = '#efe6d2'; q.fillRect(-236, -306, 472, 292); ytKadin(-110, -160, 0.55, ag('YT'));
    const g1 = geri((T - t1) / 0.3), g2 = geri((T - t2) / 0.3);
    q.save(); q.translate(90, -60); q.scale(g1, g1); bardak(0, 0, 0.9, 1); q.restore();
    q.save(); q.translate(180, -60); q.scale(g2, g2); bardak(0, 0, 0.9, 1); q.restore();
    if (g1 > 0) yazi('2 SU BARDAĞI', 125, -250, { px: 22, renk: CIZ, cizgi: 0 });
  });
};
// 14 — "Ama ben 2.5 koyuyorum"
CK.ama = (s) => {
  camK(s, 0.97, 1.03); mutfak('a');
  kase(700, 1010, 1.0, 1 + sl(s.u, 0.4, 1.4));
  for (let i = 0; i < 2; i++) bardak(880 + i * 76, 1010, 0.62, 1); bardak(1032, 1010, 0.62, 0.5);
  const dok = sl(s.u, 0.3, 0.6);
  td({ x: 300, ifade: 'gurur', bak: [1, 0.1], kolR: KOL.yan, kolL: ik('TAD', 300, 1, 520, 820), agiz: ag('TAD'), egim: SW(1) });
  ustte(() => { q.save(); q.translate(540, 800); q.rotate(0.6 * dok); bardak(0, 0, 0.7, 0.5); q.restore(); if (dok > 0.5) { q.globalAlpha = 0.9; cizgi([590, 840, 640 + Math.sin(T * 14) * 5, 960], 8, '#fbf8f0'); q.globalAlpha = 1; } });
  etiket('2,5', 760, 360, { t0: kz('2') - 0.1, px: 90, rot: -0.05, zemin: '#f2dca0' });
};
// 15 — "Çünkü ben böyle seviyorum"
CK.cunku = (s) => {
  camK(s, 0.98, 1.05); mutfak('b');
  td({ x: 540, ifade: 'keyif', bak: [0, 0], kolR: ik('TAD', 540, 1, 400, 900), kolL: ik('TAD', 540, 1, 680, 900), agiz: ag('TAD'), egim: SW(1) });
  ustte(() => kase(540, 1000, 0.85, 1.6));
  parilti(300, 640, 16, s.c.a + 0.4); parilti(790, 600, 14, s.c.a + 0.6);
};
// 16 — "abla belki ben de öyle seveceğim"
CK.abla = (s) => {
  camK(s, 0.97, 1.03); mutfak('c');
  laptop(790, 1000, 0.95, () => { ytKadin(0, -160, 0.8, 0); });
  td({ x: 290, ifade: 'mutlu', bak: [1, 0], kolR: KOL.yan, kolL: KOL.yan, agiz: ag('TAD'), egim: SW(1) });
  konusma(400, 290, 540, 260, 330, 520, () => { q.fillStyle = '#f6efe0'; q.fillRect(100, 100, 700, 400); kek(330, 340, 0.55, 1); kalp(500, 270, 40, '#f08aa0'); }, geri((s.u - 0.5) / 0.3));
};
// 17 — "yaptım tarife göre"
CK.yaptim = (s) => {
  camK(s, 0.97, 1.03); mutfak('b');
  firin(770, 860, 1.0, sl(s.u, 0.1, 1.5));
  tarif(620, 520, 0.9, kz('tarife') - 0.3);
  td({ x: 310, ifade: 'gurur', bak: [1, 0], kolR: KOL.yan, kolL: ik('TAD', 310, 1, 560, 1000), agiz: ag('TAD'), egim: SW(1) });
};
// 18 — "ıslak kek kurudu"
CK.islak = (s) => {
  camK(s, 0.97, 1.03); mutfak('a');
  const tk = kz('kurudu') - 0.1, ku = T > tk ? 1 : 0, nm = T > tk ? 0 : 1;
  kek(700, 1010, 1.3, ku, nm);
  tozKirinti(700, 800, tk + 0.1);
  td({ x: 290, ifade: ku ? 'uzgun' : 'mutlu', bak: [1, 0.1], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
  sesYazi('KURU!', 700, 600, { t0: tk + 0.1, px: 100, rot: -0.1, renk: '#d9b86a' });
};
// 19 — "lan dedim, neyi yanlış yaptık acaba"
CK.lan = (s) => {
  camK(s, 0.98, 1.05); mutfak('c');
  td({ x: 540, ifade: 'supheli', bak: [0, -0.3], kolR: { h: [-70, -700] }, kolL: KOL.yan, agiz: ag('TAD'), egim: Math.sin(T * 3) * 0.03, ikon: [['?', kz('neyi')]] });
  konusma(540, 280, 540, 230, 540, 480, () => { q.fillStyle = '#f6efe0'; q.fillRect(200, 100, 700, 400); kek(380, 300, 0.5, 1); yazi('?', 640, 230, { px: 110, renk: '#d8484a', cizgi: 0, rot: 0.2 }); }, geri((T - (kz('neyi') - 0.1)) / 0.3));
};
// 20 — "YouTube videosunu açtım, alttaki yorumları okudum"
CK.yorum = (s) => {
  camK(s, 0.97, 1.03); mutfak('b');
  laptop(780, 1000, 0.95, () => yorumEkran(() => { for (let i = 0; i < 4; i++) yorum(-226, -262 + i * 66 - ((T * 24) % 66), 452, YRK[i], null, 1); }));
  td({ x: 290, ifade: 'duz', bak: [1, 0.1], kolR: KOL.yan, kolL: KOL.yan, egim: SW(1) });
};
// 21 — "herkes aynı şeyi yazmış"
CK.herkes = (s) => {
  camK(s, 1.0, 1.06, 930); mutfak('c'); masaUst();
  laptop(540, 1150, 1.95, () => yorumEkran(() => { for (let i = 0; i < 3; i++) yorum(-226, -262 + i * 66, 452, YRK[i], null, geri((T - (s.c.a + 0.1 + i * 0.22)) / 0.25)); }));
};
// 22 — "kekim kurudu"
CK.kekim = (s) => {
  camK(s, 1.02, 1.08, 930); mutfak('c'); masaUst();
  laptop(540, 1150, 1.95, () => yorumEkran(() => { for (let i = 0; i < 3; i++) yorum(-226, -262 + i * 66, 452, YRK[i], 'kekim kurudu', geri((T - (s.c.a + 0.05 + i * 0.28)) / 0.25)); }));
};
// 23 — "kadın da tek tek cevap vermiş"
CK.cevap = (s) => {
  camK(s, 1.0, 1.06, 930); mutfak('c'); masaUst();
  laptop(540, 1150, 1.95, () => yorumEkran(() => {
    for (let i = 0; i < 2; i++) {
      yorum(-226, -262 + i * 132, 452, YRK[i], 'kekim kurudu', 1);
      yorum(-190, -262 + i * 132 + 62, 416, '#e8a4b4', null, geri((T - (s.c.a + 0.15 + i * 0.5)) / 0.25), true);
    }
  }));
};
// 24 — "ben kuru seviyorum"
CK.kuru = (s) => {
  kam([540, 960, 1.04], [540, 960, 0.96], s.p); mutfak('a');
  pk({ x: 540, ifade: T > s.c.a + 1.0 ? 'keyif' : 'gurur', bak: [0, 0], kolR: { h: [-95, -430] }, kolL: { h: [95, -430] }, agiz: ag('PK'), egim: SW(0) });
  ustte(() => kek(540, 1040, 0.95, 1));
  tozKirinti(540, 880, s.c.a + 0.3, 6);
  parilti(280, 640, 18, s.c.a + 0.5); parilti(800, 600, 16, s.c.a + 0.8);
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
