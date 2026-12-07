// KAPICI DAİRESİ 2. Sezon — ortak mekânlar: asansör (kapı, kabin, panel, kat göstergesi), cephe kulesi,
// kat düzeni (hol / 4. kat / 6. kat), Neriman'ın kapısı, kurallar kâğıdı, telefon ekranı, anahtarlık.
// Kadraj kuralı: karakterler her çekimde baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

// ---------- kat düzeni: solda daire kapısı, sağda asansör ----------
const KD = { x: 60, y: 660, w: 340, h: 840 };    // daire kapısı
const AS = { x: 620, y: 640, w: 360, h: 860 };   // asansör kapı boşluğu
const ZEM = 1500;                                 // duvar dibi
const CAGRI = { x: 540, y: 1060 };                // çağırma düğmesi (kapı ile asansör arası)
const LED = '#ff4a2a';

const celik = (c, x0, y0, x1, y1, a = 1) => dogrusalGrad(c, x0, y0, x1, y1, [[0, rgba('#c9ced3', a)], [0.35, rgba('#eef1f3', a)], [0.6, rgba('#a9afb5', a)], [1, rgba('#d6dadd', a)]]);
function firca(c, x, y, w, h, seed = 3, a = 0.12) { // fırçalanmış çelik çizgileri
  const r = tohum(seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < h / 6; i++) { c.fillStyle = r() < 0.5 ? rgba('#ffffff', a) : rgba('#5a6066', a * 0.7); c.fillRect(x, y + i * 6 + r() * 4, w, 1.5); }
  c.restore();
}

// ---------- LED gösterge metni ----------
function ledYazi(c, metin, x, y, boy, g = 1, ok = null) {
  if (!metin && !ok) return;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${Math.round(boy)}px Sans2`;
  c.shadowColor = rgba(LED, 0.9 * g); c.shadowBlur = boy * 0.35; c.fillStyle = rgba('#ff6a4a', g); c.fillText(metin || '', x, y);
  c.shadowBlur = 0; c.fillStyle = rgba('#ffd0c0', 0.55 * g); c.fillText(metin || '', x, y);
  if (ok) { const ox = x - boy * 0.95, s = boy * 0.28, yon = ok === 'asagi' ? 1 : -1;
    c.fillStyle = rgba('#ff6a4a', g); c.shadowColor = rgba(LED, 0.9 * g); c.shadowBlur = boy * 0.25;
    c.beginPath(); c.moveTo(ox, y + yon * s); c.lineTo(ox - s, y - yon * s * 0.5); c.lineTo(ox + s, y - yon * s * 0.5); c.closePath(); c.fill(); }
  c.restore();
}
// kapı üstündeki küçük gösterge (dünya koordinatı)
function gostergeKucuk(c, x, y, metin, ok, g = 1) {
  sekil(c, yuvarlakDik(x - 110, y - 50, 220, 100, 10), '#9aa0a6', { lw: 4 });
  sekil(c, yuvarlakDik(x - 96, y - 38, 192, 76, 6), '#140c0c', { lw: 3 });
  ledYazi(c, metin, x + 26, y + 2, 64, g, ok);
}

// ---------- kabin içi (kapı boşluğundan görünen) ----------
function kabinBosluk(c, E, o = {}) {
  const { x, y, w, h } = E, ig = o.kabinIsik == null ? 1 : o.kabinIsik;
  c.fillStyle = celik(c, x, 0, x + w, 0); c.fillRect(x, y, w, h);
  firca(c, x, y, w, h, 7, 0.14);
  // arka duvar ayna + küpeşte + yan panel şeridi
  sekil(c, yuvarlakDik(x + w * 0.16, y + h * 0.12, w * 0.68, h * 0.5, 6), '#b9c7cf', { lw: 3, golge: (g) => { g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.moveTo(x + w * 0.2, y + h * 0.6); g.lineTo(x + w * 0.5, y + h * 0.12); g.lineTo(x + w * 0.62, y + h * 0.12); g.lineTo(x + w * 0.32, y + h * 0.6); g.fill(); } });
  uzuv(c, [[x + 10, y + h * 0.66], [x + w - 10, y + h * 0.66]], 14, '#d9dde0', 3);
  sekil(c, yuvarlakDik(x + w - 46, y + h * 0.3, 34, 180, 6), '#5a6066', { lw: 3 });
  for (let i = 0; i < 7; i++) sekil(c, elips(x + w - 29, y + h * 0.3 + 18 + i * 24, 8, 8), o.yanan && o.yanan.includes(6 - i) ? '#ff7a4a' : '#e6e9eb', { lw: 1.5 });
  // zemin
  c.fillStyle = '#5a5a60'; c.fillRect(x, y + h - 60, w, 60);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, y + h - 60, w, 10);
  // tavan floresan
  c.fillStyle = rgba('#f4fbff', 0.9 * ig); c.fillRect(x + 20, y + 8, w - 40, 16);
  if (ig < 1) { c.fillStyle = rgba('#05070c', 0.8 * (1 - ig)); c.fillRect(x, y, w, h); }
  if (o.ici) o.ici(c, E);
}

// ---------- asansör kapısı (dünya koordinatı) ----------
// o: { ac 0..1, gosterge metin, ok, gostergeG, kabinIsik, ici(c,E), kurdele 0..1 (1 sağlam, 0 kesik yok), kesik (0..1 kesilmiş), cagri (düğme yanık), yanan [] }
function asansor(c, s, o = {}) {
  const E = o.E || AS, { x, y, w, h } = E, ac = o.ac || 0;
  // dış çerçeve (çelik kasa)
  sekil(c, yuvarlakDik(x - 40, y - 40, w + 80, h + 40, 6), '#a7adb3', { lw: 5, golge: (g) => { g.fillStyle = celik(g, x - 40, 0, x + w + 40, 0, 0.8); g.fillRect(x - 40, y - 40, w + 80, h + 40); } });
  c.fillStyle = '#0d0e10'; c.fillRect(x, y, w, h);
  if (ac > 0) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); kabinBosluk(c, E, o); c.restore(); }
  // kapı kanatları
  const kw = (w / 2) * (1 - ac);
  if (kw > 1) for (const [kx] of [[x], [x + w - kw]]) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    sekil(c, yuvarlakDik(kx, y, kw, h, 0), '#c3c8cd', { lw: 4, golge: (g) => { g.fillStyle = celik(g, kx, 0, kx + kw, 0); g.fillRect(kx, y, kw, h); firca(g, kx, y, kw, h, Math.round(kx), 0.12); } });
    c.restore();
  }
  if (ac < 0.98) cizgi(c, [[x + w / 2 - (w / 2) * ac, y], [x + w / 2 - (w / 2) * ac, y + h]], 3, rgba(KONTUR, 0.5));
  // eşik
  sekil(c, yuvarlakDik(x - 20, y + h - 4, w + 40, 18, 3), '#8a9096', { lw: 3 });
  // kurdele (açılış)
  if (o.kurdele) {
    const k = o.kurdele, ky = y + h * 0.5, mx = x + w / 2;
    if (k >= 1) { cizgi(c, [[x - 40, ky], [mx, ky + 14], [x + w + 40, ky]], 22, '#c0272d'); fiyonk(c, mx, ky + 14); }
    else { // kesik: iki uç sarkar
      const sar = 1 - k;
      cizgi(c, [[x - 40, ky], [x + 20, ky + 60 * sar], [x + 10 - 10 * sar, ky + 240 * sar]], 22, '#c0272d');
      cizgi(c, [[x + w + 40, ky], [x + w - 30, ky + 70 * sar], [x + w - 20, ky + 220 * sar]], 22, '#c0272d');
      fiyonk(c, x + w + 40, ky);
    }
  }
  // gösterge
  gostergeKucuk(c, x + w / 2, y - 110, o.gosterge, o.ok, o.gostergeG == null ? 1 : o.gostergeG);
  // çağırma düğmesi
  if (o.cagriVar !== false) {
    const { x: bx, y: by } = o.CG || CAGRI;
    sekil(c, yuvarlakDik(bx - 34, by - 60, 68, 120, 8), '#b9bec3', { lw: 3.5 });
    sekil(c, elips(bx, by - 22, 17, 17), o.cagri ? '#ffb06a' : '#e6e9eb', { lw: 2.5 });
    sekil(c, elips(bx, by + 24, 17, 17), '#e6e9eb', { lw: 2.5 });
    c.fillStyle = '#3a3a40'; c.beginPath(); c.moveTo(bx, by - 31); c.lineTo(bx - 8, by - 17); c.lineTo(bx + 8, by - 17); c.fill();
    c.beginPath(); c.moveTo(bx, by + 33); c.lineTo(bx - 8, by + 19); c.lineTo(bx + 8, by + 19); c.fill();
    if (o.cagri) isik(c, bx, by - 22, 60, '#ff9a5a', 0.6);
  }
  if (ac > 0) isik(c, x + w / 2, y + h * 0.6, 520, '#e8f4ff', 0.18 * ac * (o.kabinIsik == null ? 1 : o.kabinIsik));
}
function fiyonk(c, x, y) {
  sekil(c, egri([[x, y], [x - 70, y - 44], [x - 74, y + 36]], true, 0.4), '#c0272d', { lw: 3 });
  sekil(c, egri([[x, y], [x + 70, y - 44], [x + 74, y + 36]], true, 0.4), '#c0272d', { lw: 3 });
  cizgi(c, [[x - 6, y + 6], [x - 26, y + 70]], 14, '#a51f25'); cizgi(c, [[x + 6, y + 6], [x + 28, y + 66]], 14, '#a51f25');
  sekil(c, elips(x, y, 16, 14), '#a51f25', { lw: 3 });
}

// ---------- daire kapısı (dünya koordinatı) ----------
// o: { no, ac, ici(c, KD), plaka (yazı), ustPlaka (kapı üstü levha), eski, isikIci }
function kapi(c, s, o = {}) {
  const K = o.K || KD, { x, y, w, h } = K, ac = o.ac || 0;
  sekil(c, yuvarlakDik(x - 28, y - 28, w + 56, h + 28, 4), o.eski ? '#4a2c1c' : '#5a3622', { lw: 5 });
  c.fillStyle = '#120c08'; c.fillRect(x, y, w, h);
  if (ac > 0 && o.ici) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); o.ici(c, K); c.restore(); }
  const kw = w * (1 - ac * 0.82);
  sekil(c, cokgen([[x, y], [x + kw, y + ac * 30], [x + kw, y + h - ac * 10], [x, y + h]]), o.renk || B.R.kapi, { lw: 5, golge: (g) => {
    g.strokeStyle = rgba('#3a2214', 0.6); g.lineWidth = 5;
    g.strokeRect(x + kw * 0.12, y + 60, kw * 0.76, h * 0.36); g.strokeRect(x + kw * 0.12, y + h * 0.52, kw * 0.76, h * 0.4);
    g.fillStyle = 'rgba(255,220,170,0.08)'; g.fillRect(x, y, kw * 0.2, h);
    if (o.eski) { const r = tohum(23); g.fillStyle = 'rgba(30,15,5,0.25)'; for (let i = 0; i < 20; i++) g.fillRect(x + r() * kw, y + r() * h, 4 + r() * 30, 2 + r() * 4); }
  } });
  if (ac < 0.5) {
    const sx = kw / w;
    sekil(c, yuvarlakDik(x + kw / 2 - 44 * sx, y + 110, 88 * sx, 60, 8), B.R.pirinc, { lw: 3 });
    c.save(); c.font = 'bold 44px Serif2'; c.fillStyle = '#3a2a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(x + kw / 2, y + 142); c.scale(sx, 1); c.fillText(String(o.no == null ? 9 : o.no), 0, 0); c.restore();
    if (o.plaka) { sekil(c, yuvarlakDik(x + kw / 2 - 110 * sx, y + 200, 220 * sx, 52, 6), B.R.pirinc, { lw: 3 });
      c.save(); c.font = 'bold 26px Serif2'; c.fillStyle = '#3a2a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(x + kw / 2, y + 227); c.scale(sx, 1); c.fillText(o.plaka, 0, 0); c.restore(); }
    sekil(c, elips(x + kw / 2, y + 300, 12 * sx, 12), '#c9a14a', { lw: 3 }); sekil(c, elips(x + kw / 2, y + 300, 5 * sx, 5), '#1a1410', { kontur: false });
    B.kapiKolu(c, x + kw - 50 * sx, y + h * 0.52, 0.9);
  }
  if (o.ustPlaka) ustPlaka(c, x + w / 2, y - 70, o.ustPlaka, o.ustPlakaIsik || 0);
  sekil(c, cokgen([[x - 20, ZEM + 20], [x + w + 20, ZEM + 20], [x + w + 50, ZEM + 100], [x - 50, ZEM + 100]]), o.paspas || '#7a3a2e', { lw: 4 });
}
function ustPlaka(c, x, y, metin, g = 0) { // kapı üstü pirinç levha
  sekil(c, yuvarlakDik(x - 190, y - 34, 380, 68, 8), '#b88f3e', { lw: 4, golge: (q) => { q.fillStyle = 'rgba(255,255,255,0.25)'; q.fillRect(x - 190, y - 34, 380, 10); q.fillStyle = 'rgba(60,30,0,0.25)'; q.fillRect(x - 190, y + 20, 380, 14); } });
  for (const sx of [-170, 170]) sekil(c, elips(x + sx, y, 6, 6), '#6a4a1a', { lw: 2 });
  c.save(); c.font = 'bold 40px Serif2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '4px';
  c.fillStyle = 'rgba(255,240,200,0.45)'; c.fillText(metin, x - 1, y - 1); c.fillStyle = '#3a2408'; c.fillText(metin, x + 1, y + 3); c.restore();
  if (g > 0) isik(c, x, y + 40, 260, '#ff8a3a', 0.35 * g);
}

// ---------- duvarlar ----------
function duvar(c, tur) {
  if (tur === 'kat6') { // eski, sararmış: aynı kat ama 40 yıl önceki gibi
    c.fillStyle = '#e3d2a8'; c.fillRect(-1200, -1000, 3600, 1000 + 1100);
    c.fillStyle = '#8a7a52'; c.fillRect(-1200, 1100, 3600, ZEM - 1100);
    cizgi(c, [[-1200, 1100], [2400, 1100]], 8, '#5a4a2a');
    const r = tohum(66); c.save(); c.globalAlpha = 0.12; for (let i = 0; i < 70; i++) { c.fillStyle = r() < 0.6 ? '#6a4a20' : '#2a1a0a'; c.beginPath(); c.ellipse(-900 + r() * 2900, -300 + r() * 1800, 20 + r() * 120, 10 + r() * 60, r() * 3, 0, 7); c.fill(); } c.restore();
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(90,60,20,0.14)'; c.fillRect(-200 + i * 330 + (i % 2) * 70, 200, 10, 900 + (i % 3) * 80); } // akıntı lekeleri
    B.mermerZemin(c, -1200, 2400, ZEM, 2700, { renk2: '#b9a98a' });
    c.fillStyle = 'rgba(120,80,20,0.15)'; c.fillRect(-1200, ZEM, 3600, 1200);
    return;
  }
  B.holDuvar(c, -1200, 2400, -1000, 1100, ZEM);
  B.mermerZemin(c, -1200, 2400, ZEM, 2700);
}

// ---------- kat sahnesi ----------
// o: { tur:'hol'|'kat4'|'kat6', t, isik(ampul 0..1), gece, kapi:{...}, asansor:{...}, pano, kurallar, onPlan(c), torbalar, arka(c) }
function kat(c, s, o = {}) {
  const tur = o.tur || 'kat4', isikG = o.isik == null ? 1 : o.isik;
  duvar(c, tur);
  if (tur === 'hol') { // ilan panosu (solda) + merdiven başı (sağda)
    sekil(c, yuvarlakDik(-560, 560, 460, 540, 8), '#6b4a32', { lw: 5 });
    sekil(c, yuvarlakDik(-540, 580, 420, 500, 4), '#c9a06a', { lw: 3, golge: (g) => { const r = tohum(8); g.fillStyle = 'rgba(90,60,20,0.18)'; for (let i = 0; i < 300; i++) g.fillRect(-540 + r() * 420, 580 + r() * 500, 3, 3); } });
    sekil(c, C.cokgen([[-200, 610], [-110, 616], [-114, 730], [-204, 724]]), '#f6f2ea', { lw: 2.5 });
    for (let i = 0; i < 4; i++) cizgi(c, [[-194, 640 + i * 22], [-124, 642 + i * 22]], 3, '#8a8a99');
    sekil(c, C.cokgen([[-510, 940], [-390, 934], [-384, 1040], [-506, 1046]]), '#cfe3ef', { lw: 2.5 });
    c.font = 'bold 22px Sans2'; c.fillStyle = '#2a4a6a'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('AİDAT', -448, 974); c.font = '18px Sans2'; c.fillText('Ekim: 650 TL', -446, 1006);
    if (o.kurallar) kurallar(c, -330, 820, 250, -0.02, o.kurallar);
    else B.kuralKagidi(c, -330, 810, 230, 290, { kucuk: true, rot: -0.03 });
    uzuv(c, [[1180, ZEM], [1180, 1000]], 30, '#3a2a22', 4); sekil(c, elips(1180, 990, 26, 18), '#6b4a32', { lw: 4 });
  }
  if (tur === 'kat4') { // aşağı inen merdiven küpeştesi (sağda)
    uzuv(c, [[1060, 1130], [1500, 1300]], 24, '#6b4a32', 4);
    for (let i = 0; i < 6; i++) cizgi(c, [[1080 + i * 80, 1140 + i * 31], [1080 + i * 80, ZEM]], 6, '#2a2a30');
  }
  if (o.arka) o.arka(c);
  kapi(c, s, { eski: tur === 'kat6', ...(o.kapi || {}) });
  asansor(c, s, o.asansor || {});
  B.otomat(c, KD.x - 80, 1000, isikG > 0.5);
  if (o.torbalar) o.torbalar(c);
  if (o.onPlan) o.onPlan(c);
  if (tur === 'kat6') { B.ampul(c, 540, 170, isikG, s.t); if (isikG > 0.02) isik(c, 540, 600, 900, '#ffb84a', 0.12 * isikG); }
  else B.ampul(c, 540, 170, isikG, s.t);
  if (o.gece) F.geceIsik(c, 0.8);
  B.karanlikMavi(c, 1 - isikG);
  if (isikG < 0.5) B.otomat(c, KD.x - 80, 1000, false);
}

// ---------- kurallar kâğıdı (yeni yönetim) ----------
function kurallar(c, x, y, w, rot = 0, vurgu = 0) {
  const h = w * 1.3, f = w / 300;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(f, f);
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(-144, -186, 300, 390);
  sekil(c, yuvarlakDik(-150, -195, 300, 390, 3), '#fdfcf8', { lw: 3 });
  for (const [px, py] of [[-128, -176], [128, -176]]) { c.fillStyle = '#2a6ab0'; c.beginPath(); c.arc(px, py, 8, 0, 7); c.fill(); c.strokeStyle = KONTUR; c.lineWidth = 2; c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1e1e26';
  c.font = 'bold 27px Sans2'; c.fillText('ASANSÖR KURALLARI', 0, -138);
  cizgi(c, [[-118, -114], [118, -114]], 2.5, '#1e1e26');
  c.textAlign = 'left'; c.font = '21px Sans2';
  const sat = [["1) 00.00'dan sonra", 'kullanılmaz.'], ["2) 6'ya basılmaz."], ['3) Çöp asansöre', 'konmaz.']];
  let yy = -78;
  sat.forEach((l, i) => {
    l.forEach((m, j) => { c.font = (i === 2 ? 'bold ' : '') + '22px Sans2'; c.fillStyle = i === 2 ? '#1e1e26' : '#2e2e38'; c.fillText(m, -124 + (j ? 30 : 0), yy); yy += 30; });
    if (i === 2 && vurgu > 0) { cizgi(c, [[-126, yy - 12], [-126 + 250 * Math.min(1, vurgu), yy - 14]], 5, '#b8322a'); }
    yy += 14;
  });
  c.font = 'italic 24px Serif2'; c.fillStyle = '#2a2a48'; c.textAlign = 'right'; c.fillText('— Yönetici N.G.', 130, 160);
  c.restore();
}

// ---------- cephe + asansör kulesi ----------
function cepheKule(c, s, o = {}) {
  B.cephe(c, { t: s.t, gece: o.gece });
  const gece = !!o.gece, x0 = 1000, x1 = 1170, ust = -300, ZE = 1700;
  // kule gövdesi: çelik iskelet + cam
  sekil(c, cokgen([[x0, ZE], [x0, ust], [x1, ust], [x1, ZE]]), gece ? '#2a3448' : '#8fb0c4', { lw: 5, golge: (g) => {
    g.fillStyle = gece ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.25)'; for (let yy = ust; yy < ZE; yy += 160) { g.beginPath(); g.moveTo(x0, yy + 140); g.lineTo(x0 + 60, yy); g.lineTo(x0 + 90, yy); g.lineTo(x0 + 30, yy + 140); g.fill(); }
  } });
  for (let yy = ust; yy <= ZE; yy += 160) cizgi(c, [[x0, yy], [x1, yy]], 8, '#5a626a');
  cizgi(c, [[x0 + (x1 - x0) / 2, ust], [x0 + (x1 - x0) / 2, ZE]], 6, '#5a626a');
  // kabin (kule içinde, o.kabinY)
  const ky = o.kabinY == null ? 1300 : o.kabinY;
  sekil(c, yuvarlakDik(x0 + 18, ky, x1 - x0 - 36, 170, 4), gece ? '#c9a14a' : '#d6dadd', { lw: 4 });
  // makine dairesi (6. kat hizası): binanın çatısından yüksekte
  sekil(c, yuvarlakDik(x0 - 30, ust - 170, x1 - x0 + 60, 180, 4), gece ? '#3a3a44' : '#b9bcc4', { lw: 5 });
  sekil(c, yuvarlakDik(x0 + 40, ust - 120, 90, 70, 3), o.altinciIsik ? '#ff9a3a' : (gece ? '#1a1e2c' : '#6a7480'), { lw: 3 });
  if (o.altinciIsik) isik(c, x0 + 85, ust - 85, 200, '#ff8a3a', 0.5 * o.altinciIsik);
  sekil(c, cokgen([[x0 - 50, ust - 170], [x0 + 85, ust - 230], [x1 + 50, ust - 170]]), gece ? '#2a2a32' : '#7a7e86', { lw: 5 });
  // bağlantı köprüleri
  for (const yy of [380, 710, 1040, 1370]) sekil(c, yuvarlakDik(990 - 20, yy - 8, 40, 40, 3), '#5a626a', { lw: 3 });
  // pankart
  if (o.pankart) {
    const py = 1180;
    cizgi(c, [[600, py - 10], [x0, py - 60]], 3, '#3a3a40');
    sekil(c, cokgen([[640, py], [985, py - 46], [985, py + 74], [640, py + 120]]), '#fbf6ea', { lw: 4, golge: (g) => { g.fillStyle = '#c0272d'; g.fill(cokgen([[640, py], [985, py - 46], [985, py - 24], [640, py + 22]])); g.fill(cokgen([[640, py + 98], [985, py + 52], [985, py + 74], [640, py + 120]])); } });
    c.save(); c.translate(812, py + 37); c.rotate(-0.13); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 34px Sans2'; c.fillStyle = '#1e1e26'; c.fillText('ASANSÖRÜMÜZ', 0, -16); c.font = 'bold 26px Sans2'; c.fillStyle = '#c0272d'; c.fillText('HİZMETİNİZDE!', 0, 20); c.restore();
  }
  // balonlar
  if (o.balon) for (const [bx, by, r] of [[600, 1240, '#c0272d'], [640, 1200, '#f2c230'], [560, 1210, '#3f6fb5']]) {
    const sal = Math.sin(s.t * 2 + bx) * 8; cizgi(c, [[bx + sal, by + 60], [620, 1420]], 2, '#3a3a40');
    sekil(c, elips(bx + sal, by, 38, 46), r, { lw: 3, golge: (g) => { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(bx + sal - 12, by - 16, 9, 14, -0.4, 0, 7); g.fill(); } });
  }
}

// ---------- yakın plan: kabin düğme paneli (tam ekran nesne) ----------
// o: { yanan: {etiket: g}, anahtar: 0..1 (takılı + dönüş), titre, kabinIsik }
function panel(c, s, o = {}) {
  c.fillStyle = celik(c, -200, 0, 1280, 0); c.fillRect(-400, -400, 1880, 2720); firca(c, -400, -400, 1880, 2720, 11, 0.1);
  // panel plakası
  const px = 220, py = 240, pw = 640, ph = 1440;
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(px + 14, py + 18, pw, ph);
  sekil(c, yuvarlakDik(px, py, pw, ph, 18), '#d4d8dc', { lw: 5, golge: (g) => { g.fillStyle = celik(g, px, 0, px + pw, 0); g.fillRect(px, py, pw, ph); firca(g, px, py, pw, ph, 17, 0.12); } });
  for (const [vx, vy] of [[px + 30, py + 30], [px + pw - 30, py + 30], [px + 30, py + ph - 30], [px + pw - 30, py + ph - 30]]) sekil(c, elips(vx, vy, 10, 10), '#8a9096', { lw: 2 });
  // küçük ekran (kat)
  sekil(c, yuvarlakDik(px + 170, py + 70, 300, 130, 10), '#140c0c', { lw: 4 });
  ledYazi(c, o.ekran || '', px + 340, py + 137, 90, o.ekranG == null ? 1 : o.ekranG, o.ok);
  const dugme = (bx, by, et, g) => {
    sekil(c, elips(bx, by, 74, 74), '#9aa0a6', { lw: 4 });
    sekil(c, elips(bx, by, 60, 60), g > 0 ? karis('#f2f4f5', '#ffcfb0', g) : '#eceff1', { lw: 3 });
    if (g > 0) { c.save(); c.strokeStyle = rgba('#ff5a2a', g); c.lineWidth = 10; c.shadowColor = rgba(LED, g); c.shadowBlur = 30; c.beginPath(); c.arc(bx, by, 67, 0, 7); c.stroke(); c.restore(); isik(c, bx, by, 180, '#ff6a3a', 0.45 * g); }
    c.save(); c.font = 'bold 62px Sans2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = g > 0 ? '#b8321a' : '#2a2a33'; c.fillText(et, bx, by + 3); c.restore();
  };
  const yan = o.yanan || {};
  // 6 + kilit
  dugme(px + 210, py + 340, '6', yan['6'] || 0);
  const lx = px + 450, ly = py + 340;
  sekil(c, elips(lx, ly, 62, 62), '#b88f3e', { lw: 4, golge: (g) => { g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(lx - 18, ly - 20, 20, 0, 7); g.fill(); } });
  sekil(c, elips(lx, ly, 42, 42), '#9a7a32', { lw: 3 });
  const an = o.anahtar || 0;
  c.save(); c.translate(lx, ly); c.rotate(Math.PI / 2 * kis((an - 0.3) / 0.7));
  if (an > 0) { // anahtar başı (yuvadan dışarı)
    const gir = kis(an / 0.3);
    sekil(c, yuvarlakDik(-8, -40, 16, 80, 4), '#c9a14a', { lw: 3 });
    c.save(); c.globalAlpha = gir; sekil(c, egri([[-46, -70], [46, -70], [56, -150], [0, -190], [-56, -150]], true, 0.5), '#d9b25a', { lw: 4, golge: (g) => { g.fillStyle = '#3a2a12'; g.beginPath(); g.arc(0, -150, 14, 0, 7); g.fill(); } }); c.restore();
    // etiket
    c.save(); c.globalAlpha = gir; cizgi(c, [[0, -186], [34, -230]], 3, '#efe8d4'); sekil(c, elips(52, -262, 34, 34), '#efe8d4', { lw: 3 });
    c.font = 'bold 36px Sans2'; c.fillStyle = '#2a2a33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('6', 52, -260); c.restore();
  } else { sekil(c, yuvarlakDik(-7, -26, 14, 52, 3), '#2a1a0a', { kontur: false }); }
  c.restore();
  // katlar
  const sira = [['4', '5'], ['2', '3'], ['Z', '1']];
  sira.forEach((r, i) => r.forEach((et, j) => dugme(px + 210 + j * 220, py + 600 + i * 230, et, yan[et] || 0)));
  // alarm + kapı aç/kapa
  dugme(px + 210, py + 1300, '', 0); c.fillStyle = '#e6b020'; c.beginPath(); c.arc(px + 210, py + 1300, 34, 0, 7); c.fill(); c.strokeStyle = KONTUR; c.lineWidth = 3; c.stroke();
  dugme(px + 430, py + 1300, '', 0); c.fillStyle = '#2a2a33'; c.font = 'bold 40px Sans2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('◄|►', px + 430, py + 1302);
  // floresan titremesi
  const ig = o.kabinIsik == null ? 1 : o.kabinIsik;
  if (ig < 1) { c.fillStyle = rgba('#04060a', 0.75 * (1 - ig)); c.fillRect(-400, -400, 1880, 2720); }
}

// ---------- yakın plan: kat göstergesi (kapı üstü, tam ekran nesne) ----------
function gosterge(c, s, metin, o = {}) {
  B.holDuvar(c, -600, 1700, -800, 1500, 2600);
  if (o.gece) { O.gece(c, 0.6, '#2a3a6e'); }
  const x = 540, y = 900;
  sekil(c, yuvarlakDik(x - 420, y - 240, 840, 480, 24), '#a7adb3', { lw: 6, golge: (g) => { g.fillStyle = celik(g, x - 420, 0, x + 420, 0); g.fillRect(x - 420, y - 240, 840, 480); firca(g, x - 420, y - 240, 840, 480, 5, 0.1); } });
  sekil(c, yuvarlakDik(x - 360, y - 180, 720, 360, 14), '#120a0a', { lw: 5 });
  ledYazi(c, metin, x + 90, y + 10, 300, o.g == null ? 1 : o.g, o.ok);
  // kapı kasasının üst kenarı
  sekil(c, yuvarlakDik(-200, y + 400, 1480, 80, 4), '#a7adb3', { lw: 5, golge: (g) => { g.fillStyle = celik(g, -200, 0, 1280, 0); g.fillRect(-200, y + 400, 1480, 80); } });
  c.fillStyle = '#c3c8cd'; c.fillRect(-200, y + 480, 1480, 1400); firca(c, -200, y + 480, 1480, 1400, 9, 0.12);
  cizgi(c, [[540, y + 480], [540, 2400]], 4, rgba(KONTUR, 0.5));
  if (o.ding) isik(c, x, y, 700, '#ff6a3a', 0.3 * o.ding);
}

// ---------- kabin içi (tam sahne): Defne kabinde ----------
// o: { isik 0..1, yanan, onPlan, sars }
function kabin(c, s, o = {}) {
  const ig = o.isik == null ? 1 : o.isik;
  const bx0 = 200, bx1 = 880, by0 = 420, by1 = 1560;
  c.fillStyle = '#8f969c'; c.fillRect(-600, -600, 2300, 3200);
  // yan duvarlar (perspektif)
  sekil(c, cokgen([[-600, -600], [bx0, by0], [bx0, by1], [-600, 2600]]), '#b3b9bf', { lw: 5, golge: (g) => { g.fillStyle = dogrusalGrad(g, -600, 0, bx0, 0, [[0, '#9aa1a7'], [1, '#d3d8dc']]); g.fill(cokgen([[-600, -600], [bx0, by0], [bx0, by1], [-600, 2600]])); } });
  sekil(c, cokgen([[1700, -600], [bx1, by0], [bx1, by1], [1700, 2600]]), '#aab0b6', { lw: 5, golge: (g) => { g.fillStyle = dogrusalGrad(g, bx1, 0, 1700, 0, [[0, '#cfd4d8'], [1, '#8f969c']]); g.fill(cokgen([[1700, -600], [bx1, by0], [bx1, by1], [1700, 2600]])); } });
  // arka duvar + ayna
  sekil(c, yuvarlakDik(bx0, by0, bx1 - bx0, by1 - by0, 2), '#d6dadd', { lw: 5, golge: (g) => { g.fillStyle = celik(g, bx0, 0, bx1, 0); g.fillRect(bx0, by0, bx1 - bx0, by1 - by0); firca(g, bx0, by0, bx1 - bx0, by1 - by0, 31, 0.12); } });
  sekil(c, yuvarlakDik(bx0 + 70, by0 + 90, bx1 - bx0 - 140, 560, 8), '#b7c6cf', { lw: 4, golge: (g) => { g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(bx0 + 120, by0 + 650); g.lineTo(bx0 + 380, by0 + 90); g.lineTo(bx0 + 470, by0 + 90); g.lineTo(bx0 + 210, by0 + 650); g.fill(); } });
  uzuv(c, [[bx0 - 10, by0 + 760], [bx1 + 10, by0 + 760]], 22, '#e3e6e8', 4);
  // sağ yan duvarda panel (perspektif dörtgen)
  sekil(c, cokgen([[960, 760], [1060, 700], [1060, 1240], [960, 1220]]), '#c9cdd1', { lw: 4 });
  const yan = o.yanan || {};
  ['6', '4', '2', 'Z'].forEach((et, i) => { const yy = 790 + i * 110; sekil(c, elips(990, yy, 18, 22), yan[et] ? '#ff8a5a' : '#eceff1', { lw: 2.5 }); if (yan[et]) isik(c, 990, yy, 70, '#ff6a3a', 0.6 * yan[et]); });
  ['', '5', '3', '1'].forEach((et, i) => { const yy = 770 + i * 110; if (i === 0) { sekil(c, elips(1035, yy + 4, 14, 18), '#b88f3e', { lw: 2.5 }); return; } sekil(c, elips(1035, yy, 16, 20), yan[et] ? '#ff8a5a' : '#eceff1', { lw: 2.5 }); });
  // zemin
  sekil(c, cokgen([[bx0, by1], [bx1, by1], [1700, 2600], [-600, 2600]]), '#5a5a62', { lw: 5, golge: (g) => { g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(540 + i * 50, by1); g.lineTo(540 + i * 220, 2600); g.stroke(); } } });
  // tavan + floresan
  sekil(c, cokgen([[-600, -600], [1700, -600], [bx1, by0], [bx0, by0]]), '#7a8086', { lw: 5 });
  sekil(c, cokgen([[300, 200], [780, 200], [740, 330], [340, 330]]), ig > 0.3 ? '#f4fbff' : '#8a9298', { lw: 4 });
  if (o.onPlan) o.onPlan(c);
  if (ig > 0.05) isik(c, 540, 300, 900, '#eaf6ff', 0.22 * ig);
  if (ig < 1) { c.save(); c.fillStyle = rgba('#03050a', 0.82 * (1 - ig)); c.fillRect(-W, -H, W * 3, H * 3); c.restore(); }
}

// floresan titremesi (0..1): t ve titreme şiddeti g
function titrek(t, g = 1) {
  const r = Math.sin(t * 37.3) * Math.sin(t * 13.1 + 1.7) + Math.sin(t * 71.7) * 0.4;
  return r > 0.55 * (1 - g) + 0.15 ? 0.15 : 1;
}

// ---------- telefon ekranı (sehpada duran telefon, tam ekran nesne) ----------
function telefonEkran(c, s, o = {}) {
  // ahşap sehpa yüzeyi
  c.fillStyle = '#6a4630'; c.fillRect(-400, -400, 1880, 2720);
  const r = tohum(29); for (let i = 0; i < 40; i++) { c.strokeStyle = rgba(r() < 0.5 ? '#4a2e1c' : '#8a5e3e', 0.35); c.lineWidth = 2 + r() * 4; const yy = -300 + i * 60 + r() * 30; c.beginPath(); c.moveTo(-400, yy); c.bezierCurveTo(200, yy + 30 * (r() - 0.5), 700, yy - 40 * (r() - 0.5), 1480, yy + 20); c.stroke(); }
  O.gece(c, 0.6, '#2a3a6e');
  const tit = o.titre ? Math.sin(s.t * 80) * 6 * o.titre : 0;
  isik(c, 540, 960, 900, '#9fb8ff', 0.25);
  O.telefon(c, 540 + tit, 960, 560, 1120, (q, x, y, w, h) => {
    q.fillStyle = dogrusalGrad(q, 0, y, 0, y + h, [[0, '#1a2438'], [1, '#0b0f18']]); q.fillRect(x, y, w, h);
    O.durumCubugu(q, x + w * 0.06, y + h * 0.03, w * 0.88, 2, true, o.saat || '23:48');
    q.textAlign = 'center'; q.textBaseline = 'middle';
    // avatar
    sekil(q, elips(x + w / 2, y + h * 0.27, w * 0.17, w * 0.17), '#6a6460', { lw: 3 });
    q.font = `bold ${Math.round(w * 0.16)}px Sans2`; q.fillStyle = '#f2ede6'; q.fillText('N', x + w / 2, y + h * 0.275);
    q.font = `bold ${Math.round(w * 0.085)}px Sans2`; q.fillStyle = '#ffffff'; q.fillText('NECDET BEY', x + w / 2, y + h * 0.42);
    if (o.durum === 'bitti') {
      q.font = `${Math.round(w * 0.06)}px Sans2`; q.fillStyle = '#ff6a5a'; q.fillText('Arama sonlandı', x + w / 2, y + h * 0.48);
      q.fillStyle = 'rgba(255,255,255,0.6)'; q.fillText(o.sure || '00:09', x + w / 2, y + h * 0.53);
    } else if (o.durum === 'gorusme') {
      q.font = `${Math.round(w * 0.06)}px Sans2`; q.fillStyle = 'rgba(255,255,255,0.75)'; q.fillText(o.sure || '00:04', x + w / 2, y + h * 0.48);
      sekil(q, elips(x + w / 2, y + h * 0.84, w * 0.12, w * 0.12), '#e0392b', { lw: 0, kontur: false });
      q.save(); q.translate(x + w / 2, y + h * 0.84); q.rotate(2.36); q.fillStyle = '#fff'; q.fillRect(-w * 0.06, -w * 0.02, w * 0.12, w * 0.04); q.restore();
    } else {
      const nb = 0.5 + 0.5 * Math.sin(s.t * 8);
      q.font = `${Math.round(w * 0.06)}px Sans2`; q.fillStyle = rgba('#ffffff', 0.6 + 0.4 * nb); q.fillText('arıyor...', x + w / 2, y + h * 0.48);
      for (const [cx, renk, rot] of [[0.27, '#e0392b', 2.36], [0.73, '#2fbf5a', 0]]) {
        const rr = w * (0.11 + (cx > 0.5 ? 0.012 * nb : 0));
        sekil(q, elips(x + w * cx, y + h * 0.84, rr, rr), renk, { lw: 0, kontur: false });
        q.save(); q.translate(x + w * cx, y + h * 0.84); q.rotate(rot); q.fillStyle = '#fff'; q.fillRect(-w * 0.055, -w * 0.018, w * 0.11, w * 0.036); q.restore();
      }
    }
  }, { rot: -0.04 });
}

// ---------- yakın plan: masada anahtarlık (Rıza'nın) ----------
function anahtarlikMasa(c, s, o = {}) {
  c.fillStyle = '#5a3a28'; c.fillRect(-400, -400, 1880, 2720);
  const r = tohum(31); for (let i = 0; i < 40; i++) { c.strokeStyle = rgba(r() < 0.5 ? '#3a2416' : '#7a5034', 0.35); c.lineWidth = 2 + r() * 4; const yy = -300 + i * 60 + r() * 30; c.beginPath(); c.moveTo(-400, yy); c.bezierCurveTo(200, yy + 30 * (r() - 0.5), 700, yy - 40 * (r() - 0.5), 1480, yy + 20); c.stroke(); }
  O.gece(c, 0.55, '#2a3a6e');
  isik(c, 560, 900, 700, '#ffd9a0', 0.28);
  const cx = 540, cy = 760;
  c.strokeStyle = KONTUR; c.lineWidth = 18; c.beginPath(); c.arc(cx, cy, 70, 0, 7); c.stroke(); c.strokeStyle = '#9a9aa2'; c.lineWidth = 10; c.stroke();
  T.demirAnahtar(c, cx - 50, cy + 40, 1.5, 0.55, {});
  T.anahtar(c, cx + 10, cy + 60, 2.4, 0.15, { no: '9' });
  T.anahtar(c, cx + 50, cy + 50, 2.4, -0.35, { no: 'B', renk: '#b9bcc4' });
  T.anahtar(c, cx + 60, cy + 20, 2.4, -0.95, { no: '6', etiket: o.vurgu ? karis('#efe8d4', '#ffd9a0', o.vurgu) : '#efe8d4' });
  if (o.vurgu) { const p = [cx + 60 + Math.cos(-0.95 + Math.PI / 2) * 0, cy + 20]; isik(c, cx + 230, cy + 120, 260, '#ffe6b0', 0.4 * o.vurgu); }
}

// ---------- yakın plan: duvar saati ----------
function saatYakin(c, s, saat, dk) {
  c.fillStyle = '#d9cbb0'; c.fillRect(-400, -400, 1880, 2720);
  c.fillStyle = 'rgba(120,90,50,0.08)'; for (let x = -400; x < 1500; x += 60) c.fillRect(x, -400, 26, 2720);
  B.duvarSaati(c, 540, 900, 330, saat, dk, { sn: (s.t * 1) % 60 });
  O.gece(c, 0.75, '#2a3a6e'); O.karartma(c, 0.2);
  isik(c, 540, 900, 600, '#9fb4e8', 0.15);
}

// ---------- 6. kat: kapı aralığından kazan ışığı ----------
function kazanIci(g = 1, t = 0) {
  return (c, K) => {
    const { x, y, w, h } = K;
    c.fillStyle = dogrusalGrad(c, x, 0, x + w, 0, [[0, '#ffcf7a'], [0.6, '#ff8a2a'], [1, '#c2401c']]); c.fillRect(x, y, w, h);
    // içeride kazanın siyah gövdesi
    sekil(c, egri([[x + w * 0.25, y + h], [x + w * 0.22, y + h * 0.45], [x + w * 0.5, y + h * 0.3], [x + w * 0.85, y + h * 0.45], [x + w * 0.9, y + h]], true, 0.3), '#1a1210', { lw: 0, kontur: false });
    c.fillStyle = rgba('#fff0a0', 0.8 * Y.titre(t)); c.fillRect(x + w * 0.42, y + h * 0.62, w * 0.24, h * 0.1);
    isik(c, x + w * 0.5, y + h * 0.65, 400, '#ffb04a', 0.5 * g);
  };
}
// kapı aralığından sahanlığa vuran turuncu ışık (screen)
function kapiIsigi(c, t, ac, K = KD) {
  if (ac <= 0) return;
  const ti = Y.titre(t), kx = K.x + K.w * (1 - ac * 0.82);
  c.save(); c.globalCompositeOperation = 'screen';
  c.fillStyle = dogrusalGrad(c, kx, 0, kx + 900, 0, [[0, rgba('#ff9a3a', 0.6 * ti * Math.min(1, ac * 3))], [1, 'rgba(255,120,40,0)']]);
  c.beginPath(); c.moveTo(kx, K.y); c.lineTo(kx + 1100, K.y - 200); c.lineTo(kx + 1300, 2600); c.lineTo(kx, K.y + K.h); c.fill();
  c.restore();
  isik(c, kx, K.y + K.h * 0.6, 700, '#ff7a2a', 0.35 * ti * Math.min(1, ac * 3));
}

// Neriman'ın evi (1 numaranın içi): duvar kâğıdı, askılık, gri kapıcı önlüğü
function nerimanIci(o = {}) {
  return (c, K) => {
    const { x, y, w, h } = K;
    c.fillStyle = '#7a3a3a'; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,220,180,0.08)'; for (let i = 0; i < 12; i++) c.fillRect(x + i * 40, y, 16, h);
    c.fillStyle = '#4a2a20'; c.fillRect(x, y + h * 0.82, w, h * 0.18);
    isik(c, x + w * 0.6, y + h * 0.3, 300, '#ffd29a', 0.3);
    // askılık + önlük
    sekil(c, yuvarlakDik(x + w * 0.35, y + 140, w * 0.6, 26, 6), '#3a2416', { lw: 3 });
    D.onlukAski(c, x + w * 0.66, y + 170, 0.85, Math.sin((o.t || 0) * 2) * 0.5);
  };
}

module.exports = {
  KD, AS, ZEM, CAGRI, LED,
  ledYazi, gostergeKucuk, asansor, kapi, ustPlaka, kat, kurallar, cepheKule, panel, gosterge, kabin, titrek,
  telefonEkran, anahtarlikMasa, saatYakin, kazanIci, kapiIsigi, nerimanIci, fiyonk,
};
