// GÖRÜMCENİN AYNASI — dizinin karakterleri, aynası ve özel mekânları (motor.js + mekanlar.js üstüne)
'use strict';

TEN.elif = ['#f8dcc8', '#e8b79c'];
TEN.murat = ['#efc9a8', '#d6a480'];
TEN.zerrin = ['#f3ddd2', '#dcb8a8'];
TEN.sukran = ['#efc8ac', '#d4a283'];

function sacTelleri(g, renk, cizgiler) { g.save(); g.globalAlpha = .5; for (const p of cizgiler) { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); cizgi(g, 2.6, renk); } g.restore(); }

// ───────────── ELİF · gelin ─────────────
const ELIF = {
  ad: 'ELIF', seed: 5, omuz: 110, ten: TEN.elif, iris: '#4a2e1e', kirpik: true, kasRenk: '#2a1a14', allik: .6,
  sac: ['#3a2620', '#22150f', '#5a3d30'], kolRenk: '#e5aeb4', manset: '#c98e96', dudak: '#d0707a',
  sacArka(g, o) {
    const t = o.t || 0, sw = Math.sin(t * 1.3 + 2) * 6, uz = o.sacUzun ?? 300;
    const p = [[0, -144], [112, -122], [150, -30], [146, 70], [162, 150], [148, uz - 90], [166, uz - 20], [130 + sw, uz + 18], [70 + sw, uz + 4], [20, uz - 14], [-30, uz - 4], [-90 + sw, uz + 16], [-150 + sw, uz - 10], [-160, uz - 90], [-146, 150], [-160, 70], [-150, -30], [-112, -122]];
    yumusak(g, p); g.fillStyle = dg(g, 0, -140, 0, uz, [[0, this.sac[0]], [1, this.sac[1]]]); g.fill(); cizgi(g);
    sacTelleri(g, this.sac[2], [[-130, 40, -150, 140, -120, 220, -140, uz - 40], [130, 40, 156, 150, 124, 220, 148, uz - 50]]);
  },
  sacOnYol(g) { // yandan ayrılmış, sol alına düşen perçem
    g.beginPath(); g.moveTo(-112, 44);
    g.bezierCurveTo(-122, -96, -56, -146, 6, -144); g.bezierCurveTo(72, -144, 122, -92, 112, 44);
    g.bezierCurveTo(106, 10, 98, -36, 80, -60); g.bezierCurveTo(62, -82, 44, -92, 30, -98);
    g.bezierCurveTo(0, -76, -52, -58, -96, -6); g.bezierCurveTo(-102, 14, -108, 30, -112, 44); g.closePath();
  },
  sacOn(g) {
    this.sacOnYol(g); g.fillStyle = dg(g, 0, -144, 0, 40, [[0, this.sac[2]], [.45, this.sac[0]], [1, this.sac[1]]]); g.fill(); cizgi(g);
    sacTelleri(g, this.sac[2], [[30, -98, -10, -80, -50, -60, -88, -14], [36, -120, 70, -112, 96, -70, 104, 0], [10, -130, -40, -120, -80, -90, -100, -30]]);
    g.save(); g.globalAlpha = .3; g.beginPath(); g.moveTo(-20, -132); g.quadraticCurveTo(20, -140, 56, -126); cizgi(g, 7, '#8a6450'); g.restore();
    for (const s of [-1, 1]) { el(g, s * 104, 38, 5, 5); dol(g, '#f2d27a'); cizgi(g, 1.6, '#9a7a2a'); }
  },
  beden(g, o) {
    const k = o.kiyafet || 'elbise';
    if (k === 'gecelik') {
      bacaklar(g, 760, 830, this.ten[0], '#e8dfd6', 38, 28);
      g.beginPath(); g.moveTo(-104, 160); g.quadraticCurveTo(-120, 420, -150, 770); g.quadraticCurveTo(0, 790, 150, 770); g.quadraticCurveTo(120, 420, 104, 160); g.closePath(); dol(g, '#f4efe8'); cizgi(g);
      g.save(); g.clip(); g.globalAlpha = .35; for (const x of [-70, -20, 30, 80]) { g.beginPath(); g.moveTo(x * .6, 320); g.quadraticCurveTo(x, 560, x * 1.3, 780); cizgi(g, 3, '#c9bfb4'); } g.restore();
      g.beginPath(); g.moveTo(-46, 154); g.quadraticCurveTo(0, 214, 46, 154); dol(g, this.ten[0]); cizgi(g, 3.5);
      for (let i = -5; i <= 5; i++) { const a = i / 5 * 1.0; el(g, Math.sin(a) * 54, 158 + Math.cos(a) * 52 - 46, 8, 6); dol(g, '#fffaf2'); cizgi(g, 1.8); }
      return;
    }
    const renk = '#e9b3b8', golge = '#cf9399';
    bacaklar(g, 700, 830, this.ten[0], '#7a4a3a', 40, 32);
    g.beginPath(); g.moveTo(-94, 420); g.quadraticCurveTo(-116, 560, -146, 700); g.quadraticCurveTo(0, 726, 146, 700); g.quadraticCurveTo(116, 560, 94, 420); g.closePath(); dol(g, renk); cizgi(g);
    g.globalAlpha = .4; for (const x of [-60, 0, 60]) { g.beginPath(); g.moveTo(x * .6, 440); g.quadraticCurveTo(x, 600, x * 1.3, 705); cizgi(g, 2.5, golge); } g.globalAlpha = 1;
    govdeYolu(g, 110, 92, 150, 440); dol(g, renk); cizgi(g);
    g.save(); govdeYolu(g, 110, 92, 150, 440); g.clip(); g.globalAlpha = .35; el(g, 95, 300, 55, 220); dol(g, golge); g.restore();
    g.beginPath(); g.moveTo(-44, 152); g.quadraticCurveTo(0, 210, 44, 152); dol(g, this.ten[0]); cizgi(g, 3.5);
    rr(g, -92, 410, 184, 20, 8); dol(g, '#c98088'); cizgi(g, 3); el(g, 0, 420, 12, 12); dol(g, '#f3e2c2'); cizgi(g, 2);
    g.beginPath(); g.moveTo(-30, 158); g.quadraticCurveTo(0, 200, 30, 158); g.setLineDash([2, 5]); cizgi(g, 3, '#f2d27a'); g.setLineDash([]);
  },
};
const YANSIMA = Object.assign({}, ELIF, { ad: 'YANSIMA' });

// ───────────── MURAT · koca ─────────────
const MURAT = {
  ad: 'MURAT', seed: 23, omuz: 124, ten: TEN.murat, iris: '#5a3a24', kirpik: false, kasRenk: '#3a2618', allik: .25,
  sac: ['#6b4a32', '#4a3020', '#8a6648'], kolRenk: '#2f3d5c', manset: '#26324c', kolKalin: 48,
  sacOnYol(g) {
    g.beginPath(); g.moveTo(-110, 24);
    g.bezierCurveTo(-124, -104, -60, -154, 6, -152); g.bezierCurveTo(74, -152, 126, -104, 110, 24);
    g.bezierCurveTo(104, -20, 96, -56, 70, -70); g.bezierCurveTo(40, -86, 10, -88, -20, -80);
    g.bezierCurveTo(-60, -96, -96, -60, -102, -20); g.closePath();
  },
  sacOn(g) {
    this.sacOnYol(g); g.fillStyle = dg(g, 0, -152, 0, 10, [[0, this.sac[2]], [.5, this.sac[0]], [1, this.sac[1]]]); g.fill(); cizgi(g);
    sacTelleri(g, this.sac[1], [[-20, -80, -10, -110, 30, -130, 70, -128], [-60, -90, -50, -120, -10, -140, 30, -146]]);
  },
  basUstu(g, o) { // hafif sakal
    const d = (o.don || 0) * 13;
    g.save(); yuzYolu(g); g.clip();
    g.globalAlpha = .28; g.beginPath(); g.moveTo(-100, 30); g.quadraticCurveTo(-96, 100, -40, 118); g.quadraticCurveTo(0, 132, 40, 118); g.quadraticCurveTo(96, 100, 100, 30); g.quadraticCurveTo(60, 120, d, 108); g.quadraticCurveTo(-60, 120, -100, 30); dol(g, '#5a3a26');
    g.beginPath(); g.ellipse(d, 112, 34, 16, 0, 0, TAU); dol(g, '#5a3a26');
    g.globalAlpha = .35; g.beginPath(); g.moveTo(-26 + d, 74); g.quadraticCurveTo(d, 66, 26 + d, 74); cizgi(g, 6, '#5a3a26');
    g.restore();
  },
  beden(g, o) {
    const pij = o.kiyafet === 'pijama';
    bacaklar(g, 450, 830, pij ? '#8a8f98' : '#3c4a66', pij ? '#d8d2c8' : '#2a1d16', 46, 66);
    govdeYolu(g, 124, 104, 150, 470); dol(g, pij ? '#9aa0aa' : '#2f3d5c'); cizgi(g);
    g.save(); govdeYolu(g, 124, 104, 150, 470); g.clip(); g.globalAlpha = .3; el(g, 100, 300, 60, 230); dol(g, pij ? '#6e747e' : '#1e2840'); g.restore();
    if (pij) { g.beginPath(); g.moveTo(-40, 152); g.quadraticCurveTo(0, 196, 40, 152); dol(g, this.ten[0]); cizgi(g, 3.5); return; }
    g.beginPath(); g.moveTo(-44, 150); g.quadraticCurveTo(0, 204, 44, 150); dol(g, '#e9e4da'); cizgi(g, 3.5);
    g.beginPath(); g.moveTo(-30, 152); g.quadraticCurveTo(0, 186, 30, 152); dol(g, this.ten[0]); cizgi(g, 3);
    g.globalAlpha = .35; for (let y = 230; y < 460; y += 26) { g.beginPath(); g.moveTo(-110, y); g.lineTo(110, y); cizgi(g, 2, '#41527a'); } g.globalAlpha = 1;
  },
};

// ───────────── ZERRİN · görümce ─────────────
const ZERRIN = {
  ad: 'ZERRIN', seed: 41, omuz: 108, ten: TEN.zerrin, iris: '#55665a', kirpik: true, kasRenk: '#0d0a0a', allik: .25,
  sac: ['#141012', '#060405', '#2e2629'], kolRenk: '#4a1f36', manset: '#33142a', dudak: '#8a1f2e',
  sacArka(g, o) {
    g.beginPath(); g.moveTo(-122, -60); g.bezierCurveTo(-130, -140, -60, -160, 0, -160); g.bezierCurveTo(60, -160, 130, -140, 122, -60);
    g.lineTo(134, 150); g.quadraticCurveTo(0, 166, -134, 150); g.closePath();
    g.fillStyle = dg(g, 0, -160, 0, 160, [[0, this.sac[2]], [.3, this.sac[0]], [1, this.sac[1]]]); g.fill(); cizgi(g);
  },
  sacOnYol(g) { // küt kahkül, yüzü çerçeveleyen düz yanlar
    g.beginPath(); g.moveTo(-118, 132); g.lineTo(-120, -30); g.bezierCurveTo(-122, -112, -60, -150, 0, -150); g.bezierCurveTo(60, -150, 122, -112, 120, -30);
    g.lineTo(118, 132); g.lineTo(94, 132); g.lineTo(96, -34); g.lineTo(-96, -34); g.lineTo(-94, 132); g.closePath();
  },
  sacOn(g) {
    this.sacOnYol(g); g.fillStyle = dg(g, 0, -150, 0, 130, [[0, this.sac[2]], [.35, this.sac[0]], [1, this.sac[1]]]); g.fill(); cizgi(g);
    g.save(); g.globalAlpha = .45; g.beginPath(); g.moveTo(-70, -128); g.quadraticCurveTo(-10, -146, 60, -130); cizgi(g, 8, '#4a3f44'); g.restore();
    g.save(); g.globalAlpha = .35; for (let x = -80; x <= 80; x += 20) { g.beginPath(); g.moveTo(x, -110); g.lineTo(x + 2, -38); cizgi(g, 2, '#3a3035'); } g.restore();
  },
  beden(g, o) {
    bacaklar(g, 740, 830, '#2a1c22', '#120c0e', 36, 28);
    g.beginPath(); g.moveTo(-92, 420); g.quadraticCurveTo(-104, 600, -120, 750); g.quadraticCurveTo(0, 766, 120, 750); g.quadraticCurveTo(104, 600, 92, 420); g.closePath(); dol(g, '#3a1830'); cizgi(g);
    govdeYolu(g, 108, 92, 150, 440); dol(g, '#4a1f36'); cizgi(g);
    g.save(); govdeYolu(g, 108, 92, 150, 440); g.clip(); g.globalAlpha = .35; el(g, 92, 300, 50, 220); dol(g, '#2a0f20'); g.restore();
    rr(g, -32, 140, 64, 46, 10); dol(g, '#4a1f36'); cizgi(g, 3.5); // dik yaka
    el(g, 0, 200, 15, 18); dol(g, '#cfd3d8'); cizgi(g, 2.5, '#5a5e66'); el(g, 0, 200, 7, 9); dol(g, '#7a2a3a');
    for (const y of [260, 320, 380]) { el(g, 0, y, 4.5, 4.5); dol(g, '#8a7a84'); }
  },
};

// ───────────── ŞÜKRAN · kaynana ─────────────
const SUKRAN = {
  ad: 'SUKRAN', seed: 51, omuz: 118, ten: TEN.sukran, iris: '#5a3c26', kirpik: true, kasRenk: '#6a5448', allik: .35,
  yasli: true, kolRenk: '#6b6a3e', manset: '#4e4d2a',
  sacArka(g) { // başörtüsünün arkası
    g.beginPath(); g.moveTo(-132, -40); g.bezierCurveTo(-140, -150, -70, -176, 0, -176); g.bezierCurveTo(70, -176, 140, -150, 132, -40);
    g.quadraticCurveTo(170, 120, 150, 230); g.quadraticCurveTo(0, 260, -150, 230); g.quadraticCurveTo(-170, 120, -132, -40); g.closePath();
    dol(g, '#d9c7a4'); cizgi(g);
  },
  sacOnYol(g) { // yüzü çevreleyen örtü kenarı
    g.beginPath(); g.moveTo(-104, 96); g.bezierCurveTo(-114, -30, -96, -110, 0, -120); g.bezierCurveTo(96, -110, 114, -30, 104, 96);
    g.lineTo(130, 96); g.bezierCurveTo(140, -60, 110, -168, 0, -168); g.bezierCurveTo(-110, -168, -140, -60, -130, 96); g.closePath();
  },
  sacOn(g) {
    this.sacOnYol(g); dol(g, '#e6d6b6'); cizgi(g);
    g.save(); this.sacOnYol(g); g.clip();
    for (let i = 0; i < 40; i++) { const x = -130 + hash(i) * 260, y = -165 + hash(i + 7) * 260; for (let k = 0; k < 5; k++) { el(g, x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 3.6, 3.6); dol(g, i % 3 ? '#c2707a' : '#7a9a6a'); } el(g, x, y, 2.4, 2.4); dol(g, '#f2d27a'); }
    g.restore();
    // çene altı bağlama ve düğüm
    g.beginPath(); g.moveTo(-100, 92); g.quadraticCurveTo(-60, 150, 0, 154); g.quadraticCurveTo(60, 150, 100, 92); g.lineTo(122, 100); g.quadraticCurveTo(80, 182, 0, 186); g.quadraticCurveTo(-80, 182, -122, 100); g.closePath(); dol(g, '#e6d6b6'); cizgi(g);
    el(g, 48, 176, 16, 12); dol(g, '#dcc8a2'); cizgi(g, 3);
    g.beginPath(); g.moveTo(48, 186); g.quadraticCurveTo(40, 230, 56, 270); g.moveTo(52, 186); g.quadraticCurveTo(70, 226, 80, 258); cizgi(g, 14, OUT); g.beginPath(); g.moveTo(48, 186); g.quadraticCurveTo(40, 230, 56, 270); g.moveTo(52, 186); g.quadraticCurveTo(70, 226, 80, 258); cizgi(g, 9, '#e6d6b6');
  },
  beden(g, o) {
    bacaklar(g, 720, 830, '#c9a690', '#3a2a22', 38, 30);
    g.beginPath(); g.moveTo(-100, 420); g.lineTo(-124, 730); g.quadraticCurveTo(0, 746, 124, 730); g.lineTo(100, 420); g.closePath(); dol(g, '#4a3a2e'); cizgi(g);
    govdeYolu(g, 118, 100, 150, 450); dol(g, '#d8cdb8'); cizgi(g);
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 70, 150); g.quadraticCurveTo(s * 122, 152, s * 118, 194); g.lineTo(s * 108, 560); g.lineTo(s * 42, 570); g.lineTo(s * 26, 210); g.closePath();
      dol(g, '#6b6a3e'); cizgi(g);
      g.save(); g.globalAlpha = .3; g.beginPath(); g.moveTo(s * 42, 240); g.lineTo(s * 48, 560); cizgi(g, 10, '#45441f'); g.restore();
    }
    for (const y of [300, 380, 460]) { el(g, -36, y, 6, 6); dol(g, '#c9b98a'); cizgi(g, 1.6); }
  },
};

const ELIF_GECE = Object.assign({}, ELIF, { kolRenk: '#f1ebe3', manset: '#d8cfc4' });
const YANSIMA_GECE = Object.assign({}, YANSIMA, { kolRenk: '#f1ebe3', manset: '#d8cfc4' });
const EL = (g, T, o) => karakter(g, o && o.kiyafet === 'gecelik' ? ELIF_GECE : ELIF, Object.assign({ t: T, T }, o));
const YA = (g, T, o) => karakter(g, o && o.kiyafet === 'gecelik' ? YANSIMA_GECE : YANSIMA, Object.assign({ t: T, T, ayna: true }, o));
const MU = (g, T, o) => karakter(g, MURAT, Object.assign({ t: T, T }, o));
const ZE = (g, T, o) => karakter(g, ZERRIN, Object.assign({ t: T, T }, o));
const SU = (g, T, o) => karakter(g, SUKRAN, Object.assign({ t: T, T }, o));

// ───────────── OYMALI AYNA ─────────────
// o.ic(g): aynanın içine çizilecek şey (yansıma) · o.ortu: 0-1 örtü · o.parilti
function oymaliAyna(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const W_ = 300, H_ = 440;
  // oymalı tepe
  g.beginPath(); g.moveTo(-W_ / 2 - 40, -H_ / 2 + 20); g.bezierCurveTo(-120, -H_ / 2 - 90, -40, -H_ / 2 - 50, 0, -H_ / 2 - 110); g.bezierCurveTo(40, -H_ / 2 - 50, 120, -H_ / 2 - 90, W_ / 2 + 40, -H_ / 2 + 20); g.closePath();
  g.fillStyle = dg(g, 0, -H_ / 2 - 110, 0, -H_ / 2 + 20, [[0, '#7a4a26'], [1, '#4a2a14']]); g.fill(); cizgi(g, 5, '#1e1008');
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 70, -H_ / 2 - 30, 22, 0, TAU); cizgi(g, 4, '#2a160a'); g.beginPath(); g.arc(sx * 70, -H_ / 2 - 30, 9, 0, TAU); dol(g, '#9a6a3a'); }
  el(g, 0, -H_ / 2 - 60, 18, 24); dol(g, '#9a6a3a'); cizgi(g, 3, '#2a160a');
  // çerçeve
  g.beginPath(); g.ellipse(0, 0, W_ / 2 + 34, H_ / 2 + 34, 0, 0, TAU); g.fillStyle = dg(g, -W_ / 2, 0, W_ / 2, 0, [[0, '#5a3418'], [.5, '#8a5a30'], [1, '#4a2a14']]); g.fill(); cizgi(g, 5, '#1e1008');
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; el(g, Math.cos(a) * (W_ / 2 + 17), Math.sin(a) * (H_ / 2 + 17), 7, 7); dol(g, '#3a200e'); }
  // cam
  g.save(); g.beginPath(); g.ellipse(0, 0, W_ / 2, H_ / 2, 0, 0, TAU); g.clip();
  g.fillStyle = dg(g, 0, -H_ / 2, 0, H_ / 2, [[0, '#9aa8ad'], [1, '#6a777c']]); g.fillRect(-W_, -H_, W_ * 2, H_ * 2);
  if (o.ic) { g.save(); o.ic(g, W_, H_); g.restore(); }
  g.fillStyle = 'rgba(160,190,200,.12)'; g.fillRect(-W_, -H_, W_ * 2, H_ * 2);
  g.globalAlpha = .18 + (o.parilti || 0) * .3; g.fillStyle = '#fff'; poly(g, [[-W_ / 2 + 30, -H_ / 2], [-W_ / 2 + 110, -H_ / 2], [-W_ / 2 + 10, H_ / 2], [-W_ / 2 - 70, H_ / 2]]); g.fill();
  g.globalAlpha = 1; g.restore();
  g.beginPath(); g.ellipse(0, 0, W_ / 2, H_ / 2, 0, 0, TAU); cizgi(g, 5, '#1e1008');
  if (o.ortu > 0) { // aynanın üstüne atılmış siyah kadife örtü
    g.save(); g.globalAlpha = o.ortu;
    const tepe = -H_ / 2 - 128, yan = W_ / 2 + 52, alt = H_ / 2 + 70;
    g.beginPath(); g.moveTo(0, tepe);
    g.bezierCurveTo(70, tepe - 4, yan - 20, -H_ / 2 - 70, yan, -H_ / 2 + 10);
    g.bezierCurveTo(yan + 18, 0, yan + 30, alt - 80, yan + 24, alt);
    for (let i = 0; i <= 6; i++) { const x = yan + 24 - i * (2 * yan + 48) / 6; g.quadraticCurveTo(x + (2 * yan + 48) / 12, alt + (i % 2 ? 26 : -6), x, alt + (i % 2 ? 0 : 14)); }
    g.bezierCurveTo(-yan - 30, alt - 80, -yan - 18, 0, -yan, -H_ / 2 + 10);
    g.bezierCurveTo(-yan + 20, -H_ / 2 - 70, -70, tepe - 4, 0, tepe); g.closePath();
    g.fillStyle = dg(g, -yan, 0, yan, 0, [[0, '#120c11'], [.35, '#3a2a35'], [.55, '#4a3742'], [1, '#110b10']]); g.fill(); cizgi(g, 4, '#000');
    g.save(); g.clip();
    g.globalAlpha *= .55; for (const [x0, x1] of [[-90, -130], [-20, -10], [60, 110], [130, 190]]) { g.beginPath(); g.moveTo(x0 * .4, tepe + 40); g.quadraticCurveTo(x0, 0, x1, alt + 20); cizgi(g, 6, '#0a0609'); g.beginPath(); g.moveTo(x0 * .4 + 10, tepe + 50); g.quadraticCurveTo(x0 + 14, 0, x1 + 16, alt + 20); cizgi(g, 3, '#5a4652'); }
    g.restore();
    g.restore();
  }
  g.restore();
}

// ───────────── MEKÂNLAR ─────────────
function zerrinOdasi(g) { // koyu duvar kâğıdı, kalın perde, tek abajur
  g.fillStyle = dg(g, 0, -PAY, 0, 1500, [[0, '#3a2a34'], [1, '#2a1e26']]); g.fillRect(-PAY, -PAY, W + PAY * 2, 1500 + PAY);
  yaprakDesen(g, -PAY, -PAY, W + PAY, 1500, 'rgba(120,80,100,.25)', 90);
  for (const x of [-60, 900]) { g.beginPath(); g.moveTo(x, -PAY); g.lineTo(x + 240, -PAY); g.quadraticCurveTo(x + 200, 700, x + 250, 1500); g.lineTo(x - 10, 1500); g.quadraticCurveTo(x + 40, 700, x, -PAY); g.closePath(); dol(g, '#4a1f30'); cizgi(g); g.save(); g.globalAlpha = .3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 60, 0); g.quadraticCurveTo(x + k * 55, 700, x + k * 62, 1500); cizgi(g, 4, '#2a0f1c'); } g.restore(); }
  g.fillStyle = dg(g, 0, 1500, 0, H, [[0, '#4a3226'], [1, '#2e2018']]); g.fillRect(-PAY, 1500, W + PAY * 2, H - 1500 + PAY);
  g.beginPath(); g.moveTo(-PAY, 1500); g.lineTo(W + PAY, 1500); cizgi(g, 5);
  rr(g, 640, 1240, 300, 270, 10); dol(g, '#5a3a26'); cizgi(g); rr(g, 660, 1300, 260, 60, 6); g.lineWidth = 3; g.strokeStyle = '#3a2416'; g.stroke(); el(g, 790, 1330, 8, 8); dol(g, '#c9a24f');
  rr(g, 770, 1110, 16, 130, 4); dol(g, '#6a5a50'); g.beginPath(); g.moveTo(720, 1110); g.lineTo(836, 1110); g.lineTo(810, 1020); g.lineTo(746, 1020); g.closePath(); dol(g, '#d9b88a'); cizgi(g);
}
function gelinOdasi(g, gece) { // yatak odası + şifonyer
  yatakOdasi(g, gece);
}
function yemekOdasi(g) { mutfakArka(g); }
