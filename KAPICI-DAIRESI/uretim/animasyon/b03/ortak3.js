// KAPICI DAİRESİ 3. Bölüm — yeni mekânlar ve nesneler
// "SATILIK" ilanı, Emine'nin koridoru (terlikler, bigudi, kara ayak izleri), hol: Necdet'in kapısı (1) ve anahtar panosu,
// kapı altından kayan resim, Arda'nın 3. resmi, kömürlük demir kapısı ve kilidi, kömürlük (fener maskesi, numaralı terlikler,
// kazanın besleme ağzı), kilit deliğinden bakış, isli karakter, karanlıkta ateş gözler.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const { mum, tara } = require('../mumboya');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

const K = B.KAPI;
const ELGRI = '#8a7e7a';
const PEMBE = Kr.K.EMINE.ust.renk;
const tp = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];

// ---------- SATILIK ilanı: (x,y) merkez, w genişlik (yükseklik ≈ 1,05·w) ----------
function ilan(ctx, x, y, w, rot = 0, o = {}) {
  const k = w / 400, h = 420 * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 6 * k, -h / 2 + 9 * k, w, h);
  const kv = o.kivrik || 0; // sağ alt köşe kalkık
  sekil(ctx, cokgen([[-w / 2, -h / 2], [w / 2, -h / 2 + 2 * k], [w / 2 - 2 * k, h / 2 - kv * 40 * k], [w / 2 - kv * 50 * k, h / 2], [-w / 2 + 2 * k, h / 2 - 2 * k]]), '#fbfaf4', { lw: Math.max(2, 4 * k), golge: (c) => {
    c.fillStyle = 'rgba(160,140,100,0.08)'; c.fillRect(-w / 2, h * 0.2, w, h * 0.3);
  } });
  if (kv > 0) sekil(ctx, cokgen([[w / 2 - 2 * k, h / 2 - kv * 40 * k], [w / 2 - kv * 50 * k, h / 2], [w / 2 - kv * 56 * k, h / 2 - kv * 46 * k]]), '#e8e4d8', { lw: Math.max(1.5, 3 * k) });
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-w / 2 + 20 * k, -h / 2 + 22 * k, w - 40 * k, 98 * k);
  ctx.font = `bold ${Math.round(76 * k)}px Sans2`; ctx.fillStyle = '#ffffff'; ctx.letterSpacing = `${Math.max(1, Math.round(5 * k))}px`; ctx.fillText('SATILIK', 0, -h / 2 + 99 * k); ctx.letterSpacing = '0px';
  ctx.font = `bold ${Math.round(44 * k)}px Sans2`; ctx.fillStyle = '#1e1e22'; ctx.fillText(o.daire || 'DAİRE 4', 0, -h / 2 + 176 * k);
  ctx.font = `${Math.round(28 * k)}px Sans2`; ctx.fillStyle = '#3a3a40'; ctx.fillText('Bilgi için:', 0, -h / 2 + 232 * k);
  ctx.font = `bold ${Math.round(33 * k)}px Sans2`; ctx.fillStyle = '#1e1e22'; ctx.fillText(o.bilgi || 'Yönetici Necdet Bey', 0, -h / 2 + 276 * k);
  ctx.font = `${Math.round(31 * k)}px Sans2`; ctx.fillText(o.bilgiNo || 'Daire 1', 0, -h / 2 + 316 * k);
  ctx.fillStyle = '#a0a0a8'; ctx.fillRect(-w / 2 + 70 * k, -h / 2 + 344 * k, w - 140 * k, Math.max(1, 2 * k));
  ctx.font = `${Math.round(25 * k)}px Sans2`; ctx.fillStyle = '#4a4a52'; ctx.fillText('Eşyalı. Hemen teslim.', 0, -h / 2 + 386 * k);
  for (const [bx, by, br] of [[-w / 2 + 8 * k, -h / 2 + 4 * k, -0.7], [w / 2 - 8 * k, -h / 2 + 6 * k, 0.7], [-w / 2 + 8 * k, h / 2 - 6 * k, 0.7]]) {
    ctx.save(); ctx.translate(bx, by); ctx.rotate(br); ctx.fillStyle = 'rgba(232,222,186,0.82)'; ctx.fillRect(-38 * k, -12 * k, 76 * k, 24 * k);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-38 * k, -12 * k, 76 * k, 6 * k); ctx.restore();
  }
  ctx.restore();
}
// kapı ahşabı yakın (tam ekran arka plan)
function kapiAhsap(ctx, renk = B.R.kapi) {
  ctx.fillStyle = renk; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(17);
  for (let i = 0; i < 70; i++) { const x = -200 + r() * 1500; ctx.strokeStyle = rgba(koyu(renk, 0.3), 0.18 + r() * 0.2); ctx.lineWidth = 2 + r() * 5; ctx.beginPath(); ctx.moveTo(x, -400); ctx.bezierCurveTo(x + 30 - r() * 60, 600, x - 40 + r() * 80, 1300, x + r() * 30, 2400); ctx.stroke(); }
  ctx.strokeStyle = rgba('#3a2214', 0.55); ctx.lineWidth = 16; ctx.strokeRect(60, 200, 960, 1500);
  ctx.strokeStyle = 'rgba(255,220,170,0.12)'; ctx.lineWidth = 6; ctx.strokeRect(74, 214, 932, 1472);
}

// ---------- terlik, bigudi, çıplak ayak izi ----------
function terlik(ctx, x, y, s, rot = 0, o = {}) { // (x,y) taban ortası; o.no: etiket, o.renk, o.ayna
  const r = o.renk || '#ef9fbd';
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.ayna ? -1 : 1), s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 10, 84, 14, 0, 0, 7); ctx.fill();
  sekil(ctx, egri([[-76, 2], [-70, -16], [30, -22], [78, -10], [80, 6], [-64, 10]], true, 0.5), koyu(r, 0.28), { lw: 4 });
  sekil(ctx, egri([[-6, -14], [10, -50], [52, -52], [80, -12]], true, 0.5), r, { lw: 4, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, -52, 70, 12); } });
  if (o.ponpon !== false) { const rr = tohum(o.seed || 3); for (let i = 0; i < 9; i++) { const a = rr() * 6.28, d = rr() * 16; sekil(ctx, elips(40 + Math.cos(a) * d, -54 + Math.sin(a) * d * 0.7, 12, 11), i % 2 ? acik(r, 0.35) : acik(r, 0.15), { lw: 2 }); } }
  if (o.no) {
    cizgi(ctx, [[-52, -14], [-64, -46]], 2.5, '#d8d2c4');
    ctx.save(); ctx.translate(-70, -66); ctx.rotate(-0.25);
    sekil(ctx, yuvarlakDik(-30, -22, 60, 42, 5), '#efe8d4', { lw: 3 }); sekil(ctx, elips(-20, -12, 4, 4), '#6a6050', { kontur: false });
    ctx.font = 'bold 30px Sans2'; ctx.fillStyle = '#2a2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.no), 4, 1);
    ctx.restore();
  }
  ctx.restore();
}
function bigudi(ctx, x, y, s, rot = 0, renk = '#9cc9e8') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(2, 16, 34, 7, 0, 0, 7); ctx.fill();
  sekil(ctx, yuvarlakDik(-30, -14, 60, 28, 12), renk, { lw: 3, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 5; i++) c.fillRect(-24 + i * 12, -14, 4, 28); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-28, -12, 56, 6); } });
  ctx.restore();
}
function ciplakIz(ctx, x, y, s, rot, a = 0.75, sol = true) { // kömür karası çıplak ayak izi
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (sol ? 1 : -1), s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,18,20,0.85)';
  ctx.beginPath(); ctx.ellipse(2, -6, 15, 22, 0.12, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-3, 24, 11, 13, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-6, 10, 7, 12, 0, 0, 7); ctx.fill();
  for (const [tx, ty, tr] of [[-8, -34, 6.5], [3, -35, 4.6], [11, -32, 4], [17, -27, 3.6], [21, -20, 3.2]]) { ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------- Emine'nin koridoru (kapı 4'ün ardı) ----------
// o: { terlik (bool), izler (0..1), bigudi (bool), isik }
function emineKoridor(c, o = {}) {
  const { x, y, w, h } = K;
  const bx0 = x + w * 0.42, bx1 = x + w * 0.84, by0 = y + 250, by1 = y + h - 230;
  c.fillStyle = '#5a4040'; c.fillRect(x, y, w, h);
  sekil(c, cokgen([[x, y], [x + w, y], [bx1, by0], [bx0, by0]]), '#3e2c2c', { lw: 0, kontur: false });
  sekil(c, cokgen([[x, y], [bx0, by0], [bx0, by1], [x, y + h]]), '#7a5656', { lw: 0, kontur: false });
  sekil(c, cokgen([[x + w, y], [bx1, by0], [bx1, by1], [x + w, y + h]]), '#5e4242', { lw: 0, kontur: false });
  // duvar kâğıdı çiçekleri
  const r = tohum(44); c.fillStyle = 'rgba(240,170,190,0.16)'; for (let i = 0; i < 40; i++) { const fx = x + r() * w, fy = y + r() * h; if (fy > by1 + (fx - x) * 0) { /* zemin dışı */ } c.beginPath(); c.arc(fx, fy, 4 + r() * 4, 0, 7); c.fill(); }
  // arka duvar + mutfak kapısı
  c.fillStyle = '#4a3434'; c.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
  c.fillStyle = '#1e1414'; c.fillRect(bx0 + (bx1 - bx0) * 0.25, by0 + 30, (bx1 - bx0) * 0.5, by1 - by0 - 30);
  // zemin (parke)
  sekil(c, cokgen([[x, y + h], [x + w, y + h], [bx1, by1], [bx0, by1]]), '#8a6444', { lw: 0, kontur: false, golge: (g) => {
    g.strokeStyle = 'rgba(60,40,20,0.35)'; g.lineWidth = 3; for (let i = 0; i <= 6; i++) { const f = i / 6; g.beginPath(); g.moveTo(lerp(bx0, bx1, f), by1); g.lineTo(lerp(x, x + w, f), y + h); g.stroke(); }
  } });
  // halı yolluk
  sekil(c, cokgen([[x + w * 0.18, y + h], [x + w * 0.92, y + h], [lerp(bx0, bx1, 0.8), by1 + 6], [lerp(bx0, bx1, 0.25), by1 + 6]]), '#8a2e3a', { lw: 0, kontur: false, golge: (g) => { g.strokeStyle = 'rgba(240,200,150,0.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w * 0.24, y + h - 8); g.lineTo(lerp(bx0, bx1, 0.3), by1 + 10); g.moveTo(x + w * 0.86, y + h - 8); g.lineTo(lerp(bx0, bx1, 0.75), by1 + 10); g.stroke(); } });
  // kara ayak izleri: koridorun derininden kapıya
  const iz = o.izler == null ? 1 : o.izler;
  if (iz > 0) for (let i = 0; i < 6 * iz; i++) { const f = i / 5; ciplakIz(c, lerp(lerp(bx0, bx1, 0.5), x + w * 0.62, f) + (i % 2 ? 10 : -10) * (0.4 + f), lerp(by1 + 10, y + h - 40, f), 0.35 + f * 0.7, Math.PI + 0.1, 0.8, i % 2 === 0); }
  if (o.bigudi !== false) bigudi(c, x + w * 0.74, y + h - 120, 0.6, 0.5, '#f2a7c3');
  // eşikte terlikler
  if (o.terlik !== false) { terlik(c, x + w * 0.6, y + h - 24, 0.62, 0.05, { seed: 3 }); terlik(c, x + w * 0.84, y + h - 30, 0.62, -0.08, { seed: 7 }); }
  isik(c, lerp(bx0, bx1, 0.5), by0 + 40, 220, '#ffd2a0', 0.12 * (o.isik == null ? 1 : o.isik));
  c.fillStyle = 'rgba(10,6,6,0.25)'; c.fillRect(x, y, w, h);
}
// kapı 4: ilan + ekmek (o: t, poset, buhar, kapiAc, kapiIci, isik, ilan, izlerDis, onPlan)
function kapi4(ctx, o = {}) {
  const ac = o.kapiAc || 0, kw = K.w * (1 - ac * 0.82);
  B.sahanlik(ctx, { t: o.t, kapiNo: 4, poset: o.poset, buhar: o.buhar, kapiAc: ac, kapiIci: o.kapiIci, isik: o.isik, onPlan: (c) => {
    if (o.ilan !== false) { c.save(); c.translate(K.x, K.y + ac * 15); c.scale(kw / K.w, 1); ilan(c, 120, 360, 186, -0.03, { kivrik: o.kivrik }); c.restore(); }
    const iz = o.izlerDis || 0; // kapıdan aşağı inen merdivene kara izler
    if (iz > 0) { const n = 9; for (let i = 0; i < n * iz; i++) { const f = i / (n - 1); ciplakIz(c, lerp(K.x + K.w * 0.6, -170, f) + (i % 2 ? 16 : -16), lerp(1545, 1740, f) + Math.sin(f * 3) * 24, 1.1, -Math.PI / 2 - 0.25 + f * 0.1, 0.8, i % 2 === 0); } }
    if (o.onPlan) o.onPlan(c);
  } });
}

// ---------- hol: Necdet'in kapısı (1) ----------
const KAPI1 = { x: 330, y: 560, w: 400, h: 940 };
function holKapi1(ctx, o = {}) {
  const t = o.t || 0, isikG = o.isik == null ? 1 : o.isik;
  B.holDuvar(ctx, -500, 1600, -900, 1000, 1500);
  B.mermerZemin(ctx, -500, 1600, 1500, 2600);
  const { x, y, w, h } = KAPI1, ac = o.ac || 0;
  sekil(ctx, yuvarlakDik(x - 32, y - 32, w + 64, h + 32, 4), '#3a2416', { lw: 5, golge: (c) => { c.fillStyle = 'rgba(255,220,170,0.1)'; c.fillRect(x - 32, y - 32, w + 64, 10); } });
  ctx.fillStyle = '#120c08'; ctx.fillRect(x, y, w, h);
  if (ac > 0) {
    isik(ctx, x + w * 0.7, y + h * 0.4, 420, '#ffd29a', 0.3 * ac);
    if (o.ici) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.ici(ctx, KAPI1); ctx.restore(); }
  }
  const kw = w * (1 - ac * 0.8);
  sekil(ctx, cokgen([[x, y], [x + kw, y + ac * 34], [x + kw, y + h - ac * 12], [x, y + h]]), '#4a2a18', { lw: 5, golge: (c) => {
    const r = tohum(61); for (let i = 0; i < 26; i++) { const gx = x + r() * kw; c.strokeStyle = rgba('#2a160a', 0.2 + r() * 0.2); c.lineWidth = 2 + r() * 3; c.beginPath(); c.moveTo(gx, y); c.bezierCurveTo(gx + 10, y + h * 0.3, gx - 10, y + h * 0.7, gx + 4, y + h); c.stroke(); }
    c.strokeStyle = rgba('#1e0e06', 0.6); c.lineWidth = 6;
    c.strokeRect(x + kw * 0.12, y + 70, kw * 0.76, h * 0.26); c.strokeRect(x + kw * 0.12, y + h * 0.38, kw * 0.76, h * 0.22); c.strokeRect(x + kw * 0.12, y + h * 0.66, kw * 0.76, h * 0.26);
    c.fillStyle = 'rgba(255,220,170,0.07)'; c.fillRect(x, y, kw * 0.18, h);
  } });
  if (ac < 0.5) {
    // pirinç "1", isim levhası, kapı deliği, kol, tekme plakası
    ctx.font = 'bold 120px Serif2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2a1a0a'; ctx.fillText('1', x + kw / 2 + 4, y + 190 + 4); ctx.fillStyle = '#d9b25a'; ctx.fillText('1', x + kw / 2, y + 190);
    sekil(ctx, yuvarlakDik(x + kw / 2 - 90, y + 300, 180, 50, 6), B.R.pirinc, { lw: 3 });
    ctx.font = 'bold 26px Serif2'; ctx.fillStyle = '#3a2a12'; ctx.fillText('YÖNETİCİ', x + kw / 2, y + 326);
    sekil(ctx, elips(x + kw / 2, y + 420, 13, 13), '#c9a14a', { lw: 3 }); sekil(ctx, elips(x + kw / 2, y + 420, 5, 5), '#141010', { kontur: false });
    B.kapiKolu(ctx, x + kw - 56, y + h * 0.54, 0.95);
    sekil(ctx, yuvarlakDik(x + 10, y + h - 90, kw - 20, 70, 4), '#b88f3e', { lw: 3 });
  }
  sekil(ctx, cokgen([[x - 30, 1520], [x + w + 30, 1520], [x + w + 60, 1610], [x - 60, 1610]]), '#2e3a2e', { lw: 4, golge: (c) => { c.strokeStyle = 'rgba(220,200,150,0.25)'; c.lineWidth = 4; c.strokeRect(x, 1536, w, 56); } });
  B.otomat(ctx, x + w + 90, 1090, isikG > 0.5);
  if (o.onPlan) o.onPlan(ctx);
  B.ampul(ctx, 560, 160, isikG, t);
  B.karanlikMavi(ctx, 1 - isikG);
}

// ---------- anahtarlar ----------
function anahtar(ctx, x, y, s, rot = 0, o = {}) { // (x,y) halka (askı noktası); küçük pirinç anahtar + yuvarlak etiket
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 18, 18, 0, 7); ctx.stroke(); ctx.strokeStyle = '#b9bcc4'; ctx.lineWidth = 4; ctx.stroke();
  sekil(ctx, elips(0, 54, 20, 18), o.renk || '#c9a14a', { lw: 3 }); sekil(ctx, elips(0, 54, 6, 6), '#3a2a12', { kontur: false });
  sekil(ctx, cokgen([[-7, 70], [7, 70], [7, 140], [0, 148], [-7, 140]]), o.renk || '#c9a14a', { lw: 3 });
  cizgi(ctx, [[7, 96], [16, 96], [16, 106], [7, 110], [16, 118], [7, 126]], 4, koyu(o.renk || '#c9a14a', 0.3));
  if (o.no != null) {
    cizgi(ctx, [[-12, 28], [-36, 58]], 2.5, '#efe8d4');
    sekil(ctx, elips(-44, 76, 24, 24), o.etiket || '#efe8d4', { lw: 3 });
    ctx.font = 'bold 24px Sans2'; ctx.fillStyle = '#2a2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.no), -44, 77);
  }
  ctx.restore();
}
function demirAnahtar(ctx, x, y, s, rot = 0, o = {}) { // (x,y) halka tepesi; uzun eski demir anahtar, kırmızı etiket
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const demir = '#4a4c52';
  // halka (süslü)
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(0, 46, 34, 42, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = demir; ctx.lineWidth = 14; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(-4, 42, 30, 36, 0, 3.4, 4.8); ctx.stroke();
  sekil(ctx, yuvarlakDik(-16, 86, 32, 26, 6), demir, { lw: 4 });
  // gövde
  sekil(ctx, yuvarlakDik(-9, 108, 18, 210, 6), demir, { lw: 4, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(-9, 108, 5, 210); c.fillStyle = 'rgba(120,60,20,0.35)'; c.fillRect(-9, 180, 18, 30); } });
  // diş
  sekil(ctx, cokgen([[9, 262], [52, 262], [52, 280], [40, 280], [40, 292], [52, 292], [52, 316], [9, 316]]), demir, { lw: 4 });
  if (o.etiket !== false) {
    cizgi(ctx, [[-20, 70], [-60, 120]], 3, '#e8dcc0');
    ctx.save(); ctx.translate(-78, 170); ctx.rotate(0.12 + (o.sal || 0));
    sekil(ctx, cokgen([[-40, -54], [40, -54], [40, 60], [-40, 60], [-40, -54]]), '#c0392b', { lw: 4, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-40, 30, 80, 30); } });
    sekil(ctx, elips(0, -38, 7, 7), '#efe8d4', { lw: 2 });
    ctx.save(); ctx.rotate(-Math.PI / 2); ctx.font = 'bold 21px Sans2'; ctx.fillStyle = '#f6efe2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KÖMÜRLÜK', -6, 1); ctx.restore();
    ctx.restore();
  }
  ctx.restore();
}
// anahtar panosu: (x,y) sol üst; 2 sıra × 5 kanca, sağda büyük kanca. o.buyuk: true | false (kanca boş), o.sal: sallanma
const PANO = { w: 820, h: 420 };
function anahtarPanosu(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(14, 18, PANO.w, PANO.h);
  sekil(ctx, yuvarlakDik(0, 0, PANO.w, PANO.h, 10), '#6b4a32', { lw: 6, golge: (c) => {
    const r = tohum(71); for (let i = 0; i < 16; i++) { c.strokeStyle = rgba('#3a2214', 0.2 + r() * 0.15); c.lineWidth = 3; c.beginPath(); const yy = 20 + r() * (PANO.h - 40); c.moveTo(0, yy); c.bezierCurveTo(PANO.w * 0.3, yy + 8, PANO.w * 0.6, yy - 8, PANO.w, yy + 4); c.stroke(); }
    c.fillStyle = 'rgba(255,230,190,0.1)'; c.fillRect(0, 0, PANO.w, 14);
  } });
  sekil(ctx, yuvarlakDik(PANO.w / 2 - 140, 18, 280, 46, 6), B.R.pirinc, { lw: 3 });
  ctx.font = 'bold 28px Serif2'; ctx.fillStyle = '#3a2a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '4px'; ctx.fillText('ANAHTARLAR', PANO.w / 2, 42); ctx.letterSpacing = '0px';
  const t = o.t || 0;
  for (let i = 0; i < 10; i++) {
    const c = i % 5, r = Math.floor(i / 5), hx = 70 + c * 110, hy = 100 + r * 160;
    sekil(ctx, elips(hx, hy, 9, 9), '#c9a14a', { lw: 3 }); cizgi(ctx, [[hx, hy], [hx, hy + 14]], 6, '#c9a14a');
    anahtar(ctx, hx, hy + 6, 0.62, Math.sin(t * 1.3 + i) * 0.02, { no: i + 1, renk: i % 3 === 1 ? '#b9bcc4' : '#c9a14a', etiket: i === 3 ? '#f2b6c8' : undefined });
  }
  // büyük kanca (sağ)
  const bx = 690, by = 96;
  sekil(ctx, yuvarlakDik(bx - 46, by - 30, 92, 40, 6), '#2a2a2e', { lw: 3 });
  cizgi(ctx, [[bx, by], [bx, by + 26], [bx + 16, by + 34]], 10, '#3a3a40');
  if (o.buyuk !== false) demirAnahtar(ctx, bx, by + 10, 0.84, (o.sal || 0) + Math.sin(t * 1.1) * 0.015, { sal: Math.sin(t * 1.7) * 0.03 });
  else { // boş kancada sallanan ip, duvarda anahtarın açık renkli izi
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(bx, by + 50, 30, 36, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#8a6a4a'; ctx.fillRect(bx - 8, by + 90, 16, 180); ctx.restore();
  }
  ctx.restore();
}
// Necdet'in giriş holü (tam sahne; zemin 1500). o: { t, buyuk, sal, isik }
function necdetHol(ctx, o = {}) {
  ctx.fillStyle = '#2f4034'; ctx.fillRect(-700, -900, 2600, 2400);
  const r = tohum(73); // damask desen
  for (let j = 0; j < 22; j++) for (let i = -6; i < 18; i++) { const px = i * 120 + (j % 2) * 60, py = -800 + j * 100; ctx.fillStyle = 'rgba(160,190,150,0.08)'; ctx.beginPath(); ctx.moveTo(px, py - 30); ctx.quadraticCurveTo(px + 26, py, px, py + 30); ctx.quadraticCurveTo(px - 26, py, px, py - 30); ctx.fill(); }
  // lambri
  ctx.fillStyle = '#4a2e1c'; ctx.fillRect(-700, 1080, 2600, 420);
  ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 6; for (let i = -6; i < 18; i++) ctx.strokeRect(i * 220 + 20, 1120, 180, 330);
  sekil(ctx, cokgen([[-700, 1066], [1900, 1066], [1900, 1090], [-700, 1090]]), '#6b4a32', { lw: 3 });
  // zemin
  ctx.fillStyle = '#6a4a30'; ctx.fillRect(-700, 1500, 2600, 1200);
  for (let j = 0; j < 12; j++) for (let i = -6; i < 16; i++) { ctx.fillStyle = karis('#6a4a30', r() < 0.5 ? '#553820' : '#7e5a3a', r() * 0.6); ctx.fillRect(i * 130 + (j % 2) * 65, 1500 + j * 60, 128, 58); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-700, 1500, 2600, 30);
  // çerçeveli apartman fotoğrafı
  sekil(ctx, yuvarlakDik(-260, 520, 300, 380, 4), '#c9a14a', { lw: 5 }); sekil(ctx, yuvarlakDik(-236, 544, 252, 332, 2), '#cdbf9e', { lw: 3, golge: (c) => { c.fillStyle = '#8a7a5e'; c.fillRect(-196, 640, 172, 236); c.fillStyle = '#5a4e3e'; for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) c.fillRect(-182 + k * 56, 660 + i * 54, 30, 34); } });
  // anahtar panosu
  anahtarPanosu(ctx, 140, 620, 1, { t: o.t, buyuk: o.buyuk, sal: o.sal });
  // portmanto + hırka (sağ)
  cizgi(ctx, [[1130, 600], [1500, 600]], 16, '#4a2e1c'); for (const hx of [1180, 1290, 1400]) sekil(ctx, elips(hx, 614, 10, 10), '#c9a14a', { lw: 2 });
  sekil(ctx, egri([[1290, 614], [1230, 680], [1210, 1020], [1380, 1030], [1350, 680]], true, 0.4), '#3a3a42', { lw: 4 });
  // aplik
  sekil(ctx, yuvarlakDik(1000, 520, 60, 24, 6), '#c9a14a', { lw: 3 }); sekil(ctx, egri([[980, 500], [1080, 500], [1060, 430], [1000, 430]], true, 0.3), '#f2e2b8', { lw: 3 });
  isik(ctx, 1030, 470, 700, '#ffd29a', 0.32 * (o.isik == null ? 1 : o.isik));
  isik(ctx, 540, 820, 900, '#ffcf8a', 0.12);
  O.gece(ctx, 0.12, '#4a3a2a');
}
// kapı 1 aralığından içerisi: hol, perspektifle küçülmüş; bakX: holde aralığa denk gelen x
function necdetIci(o = {}) {
  return (c, KP) => {
    c.save(); c.translate(KP.x + KP.w * 0.5, KP.y + KP.h); c.scale(0.62, 0.62); c.translate(-(o.bakX == null ? 700 : o.bakX), -1500);
    necdetHol(c, o); c.restore();
  };
}

// ---------- AİDAT zarfı ----------
function zarf(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-90, -56, 180, 112, 4), '#f2ead6', { lw: 4, golge: (c) => { c.strokeStyle = 'rgba(120,100,70,0.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-90, -56); c.lineTo(0, 6); c.lineTo(90, -56); c.stroke(); } });
  ctx.font = 'bold 30px ElYazisi'; ctx.fillStyle = '#2f2a48'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AİDAT', 0, 30);
  ctx.restore();
}
// işaret eden el (işaret parmağı uzun)
function isaretEl(ctx, x, y, s, rot, ten, kol) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kol) { uzuv(ctx, [[0, 70], [0, 420]], 120, kol, 5); uzuv(ctx, [[0, 70], [0, 96]], 124, koyu(kol, 0.12), 4); }
  sekil(ctx, egri([[-52, 60], [-58, -10], [-44, -46], [0, -54], [44, -46], [58, -10], [52, 60]], true, 0.5), ten, { lw: 5 });
  for (let i = 1; i < 4; i++) { const px = -36 + i * 24; sekil(ctx, yuvarlakDik(px - 12, -58, 24, 40, 12), ten, { lw: 4 }); }
  sekil(ctx, yuvarlakDik(-48, -176, 26, 140, 13), ten, { lw: 4.5 }); // işaret parmağı
  sekil(ctx, egri([[44, 10], [74, -20], [80, -48], [64, -54], [48, -26], [32, -4]], true, 0.5), ten, { lw: 4.5 });
  ctx.restore();
}

// ---------- kapı altından kayan katlı resim ----------
function katliKagit(ctx, x, y, s, rot = 0, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(6, 14, 150, 40, 0, 0, 7); ctx.fill();
  sekil(ctx, cokgen([[-140, -40], [136, -46], [146, 32], [-134, 40]]), '#f4eee0', { lw: 4, golge: (c) => {
    c.strokeStyle = 'rgba(120,100,80,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -44); c.lineTo(4, 36); c.stroke();
    c.fillStyle = 'rgba(192,57,43,0.25)'; c.fillRect(-100, -24, 60, 14); c.fillStyle = 'rgba(63,111,181,0.22)'; c.fillRect(30, 0, 80, 12); c.fillStyle = 'rgba(233,154,180,0.3)'; c.fillRect(-60, 6, 40, 16);
  } });
  ctx.restore();
}
// gevşek kâğıt (katlama izli) + mum boya içerik; (x,y) merkez
function kagitResim(ctx, x, y, w, h, rot, icerik) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  sekil(ctx, yuvarlakDik(-w / 2, -h / 2, w, h, 4), '#f6f0e2', { lw: 4 });
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.translate(-w / 2, -h / 2); icerik(ctx, w, h);
  // katlama izleri
  ctx.fillStyle = 'rgba(90,70,50,0.12)'; ctx.fillRect(w / 2 - 3, 0, 6, h); ctx.fillRect(0, h / 2 - 3, w, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(w / 2 + 3, 0, 3, h); ctx.fillRect(0, h / 2 + 3, w, 3);
  ctx.restore(); ctx.restore();
}

// ---------- mum boya: Emine, gözlüklü amca (anahtarlı) ----------
function cizimEmine(ctx, x, y, sc, f, seed, o = {}) { // baş merkezi
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, D.daire(0, 0, 18), f, '#efcdb5', 5, seed, 0.9); mum(ctx, D.daire(0, 0, 19), f, '#5a4030', 5, seed + 1);
  [['#f2a7c3', -16, -16], ['#9cc9e8', 0, -22], ['#f6e08a', 16, -16], ['#9cc9e8', -20, 0], ['#f2a7c3', 20, 0]].forEach(([r, bx, by], i) => tara(ctx, D.daire(bx, by, 7), f, r, 5, seed + 2 + i, 0.95));
  if (o.kara) tara(ctx, D.daire(0, 2, 15), f, '#2a2628', 6, seed + 9, 0.7);
  mum(ctx, [[-6, 2], [-4, 2]], f, '#211c26', 4, seed + 10); mum(ctx, [[4, 2], [6, 2]], f, '#211c26', 4, seed + 11);
  tara(ctx, [[0, 20], [-34, 120], [34, 120]], f, '#e99ab4', 7, seed + 12, 0.9);
  mum(ctx, [[0, 20], [-34, 120], [34, 120], [0, 20]], f, '#b8607e', 5, seed + 13);
  mum(ctx, [[-10, 120], [-12, 162]], f, '#efcdb5', 6, seed + 14); mum(ctx, [[10, 120], [12, 162]], f, '#efcdb5', 6, seed + 15);
  mum(ctx, [[-14, 40], [o.kolX || -46, o.kolY || 70]], f, '#e99ab4', 7, seed + 16); mum(ctx, [[14, 40], [40, 74]], f, '#e99ab4', 7, seed + 17);
  ctx.restore();
}
function cizimNecdetA(ctx, x, y, sc, f, seed, o = {}) { // kalın gözlüklü kel amca, elinde büyük anahtar (o.anahtar)
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, D.daire(0, 0, 21), f, '#ecc3a3', 5, seed, 0.9); mum(ctx, D.daire(0, 0, 22), f, '#5a4030', 5, seed + 1);
  mum(ctx, D.daire(-9, 0, 8, 7), f, '#1a1412', 6, seed + 2); mum(ctx, D.daire(9, 0, 8, 7), f, '#1a1412', 6, seed + 3); mum(ctx, [[-2, 0], [2, 0]], f, '#1a1412', 5, seed + 4);
  tara(ctx, [[-26, 24], [26, 24], [34, 126], [-34, 126]], f, '#7a5a3e', 6, seed + 5, 0.9);
  mum(ctx, [[-26, 24], [26, 24], [34, 126], [-34, 126], [-26, 24]], f, '#4a3422', 5, seed + 6);
  mum(ctx, [[-14, 126], [-18, 186]], f, '#4a4542', 8, seed + 7); mum(ctx, [[14, 126], [18, 186]], f, '#4a4542', 8, seed + 8);
  mum(ctx, [[-22, 36], [o.elX == null ? -52 : o.elX, o.elY == null ? 90 : o.elY]], f, '#7a5a3e', 8, seed + 9);
  mum(ctx, [[22, 36], [48, 96]], f, '#7a5a3e', 8, seed + 10);
  if (o.anahtar !== false) {
    const kf = kis((f - 0.4) / 0.6), ax = o.ax == null ? 54 : o.ax, ay = o.ay == null ? 100 : o.ay, as = o.as || 1;
    mum(ctx, D.daire(ax, ay, 9 * as), kf, '#4a4c52', 5, seed + 11);
    mum(ctx, [[ax, ay + 9 * as], [ax, ay + 50 * as], [ax + 12 * as, ay + 50 * as], [ax + 12 * as, ay + 42 * as]], kf, '#4a4c52', 5, seed + 12);
  }
  ctx.restore();
}
// 3. resim: gece; amca, pembe teyzeyi elinden tutup merdivenden indiriyor; dipte kilitli kapı; büyük anahtar
function resim3(c, w, h, f, t, o = {}) {
  const a = (t0, s) => kis((f - t0) / s);
  c.drawImage(C.kagitDoku(), 0, 0, w, h);
  // gece göğü + pencere çerçevesi + ay
  tara(c, [[0, 0], [w, 0], [w, h * 0.16], [0, h * 0.16]], a(0, 0.3), '#2a3a78', 12, 70, 0.55);
  mum(c, D.daire(w * 0.84, h * 0.07, 22), a(0.05, 0.2), '#e8c84a', 6, 71);
  mum(c, [[w * 0.04, h * 0.03], [w * 0.04, h * 0.17], [w * 0.96, h * 0.17]], a(0.05, 0.2), '#6a5a3a', 6, 72);
  // zikzak merdiven
  const mer = []; for (let i = 0; i <= 6; i++) mer.push([i % 2 ? w * 0.22 : w * 0.78, lerp(h * 0.22, h * 0.78, i / 6)]);
  mum(c, mer, a(0.08, 0.3), '#8a7a6a', 6, 73);
  // dipte kilitli kapı
  const kf = a(0.3, 0.3), kx = w * 0.56, ky = h * 0.79, kw = w * 0.3, kh = h * 0.18;
  tara(c, [[kx, ky + kh], [kx, ky], [kx + kw, ky], [kx + kw, ky + kh]], kf, '#3a3a40', 9, 74, 0.7);
  mum(c, [[kx, ky + kh], [kx, ky], [kx + kw, ky], [kx + kw, ky + kh]], kf, '#1a1a1e', 7, 75);
  // asma kilit
  mum(c, D.daire(kx + kw * 0.8, ky + kh * 0.45, 14), kf, '#e8b04a', 5, 76);
  tara(c, [[kx + kw * 0.8 - 18, ky + kh * 0.5], [kx + kw * 0.8 + 18, ky + kh * 0.5], [kx + kw * 0.8 + 18, ky + kh * 0.75], [kx + kw * 0.8 - 18, ky + kh * 0.75]], kf, '#e8b04a', 5, 77, 0.95);
  // amca + Emine (el ele)
  const sc = w / 430;
  cizimNecdetA(c, w * 0.36, h * 0.5, 1.15 * sc, a(0.4, 0.3), 80, { elX: 52, elY: 86, ax: -50, ay: 96, as: 1.6 });
  cizimEmine(c, w * 0.6, h * 0.42, 1.1 * sc, a(0.55, 0.3), 90, { kolX: -48, kolY: 76 });
  // "EMİNE TEYZE" yazısı + ok
  const yf = a(0.75, 0.25);
  if (yf > 0) {
    c.save(); c.globalAlpha = yf; c.font = `bold ${Math.round(26 * sc)}px ElYazisi`; c.fillStyle = '#b8607e'; c.textAlign = 'center'; c.fillText('EMİNE TEYZE', w * 0.78, h * 0.28); c.restore();
    mum(c, [[w * 0.76, h * 0.3], [w * 0.68, h * 0.35]], yf, '#b8607e', 4, 91);
  }
  // anahtarın üstüne kırmızı halka (o.halka 0..1)
  if (o.halka > 0) mum(c, D.daire(w * 0.36 - 50 * 1.15 * sc + 8 * sc, h * 0.5 + 118 * 1.15 * sc, 46 * sc, 22, 62 * sc), o.halka, '#c0392b', 7, 92);
}

// ---------- kömürlük demir kapısı ----------
// (x,y) sol üst, w,h; o: { ac (0..1), ici(ctx), t, isik (turuncu) , anahtar (0..1 dönüş), anahtarVar }
function demirKapi(ctx, x, y, w, h, o = {}) {
  const ac = o.ac || 0;
  sekil(ctx, yuvarlakDik(x - 22, y - 22, w + 44, h + 22, 3), '#2a2624', { lw: 5 });
  ctx.fillStyle = '#030203'; ctx.fillRect(x, y, w, h);
  if (ac > 0 && o.ici) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.ici(ctx); ctx.restore(); }
  // kanat dışarı (bize doğru) açılır: menteşe solda, kanat sola doğru genişler
  const kw = w * (1 - ac * 0.75), dis = ac * w * 0.3;
  const p = [[x - dis * 0.2, y - ac * 40], [x - dis * 0.2 + kw, y + ac * 10], [x - dis * 0.2 + kw, y + h - ac * 4], [x - dis * 0.2, y + h + ac * 30]];
  sekil(ctx, cokgen(p), '#3a3c40', { lw: 5, golge: (c) => {
    const L = p[0][0], R = p[1][0];
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(L, y + h * 0.5, R - L, h);
    c.fillStyle = '#1e1f22'; for (let i = 0; i < 7; i++) for (const yy of [y + 26, y + h * 0.5, y + h - 26]) { c.beginPath(); c.arc(L + 22 + i * (R - L - 44) / 6, yy, 7, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 8; for (const yy of [y + h * 0.5]) { c.beginPath(); c.moveTo(L, yy + 12); c.lineTo(R, yy + 12); c.stroke(); }
    c.fillStyle = 'rgba(130,60,20,0.4)'; const r = tohum(81); for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(L + r() * (R - L), y + r() * h, 10 + r() * 18, 16 + r() * 30, 0, 0, 7); c.fill(); }
    // şablon yazı
    if (ac < 0.6) { c.save(); c.translate((L + R) / 2, y + h * 0.27); c.scale((R - L) / w, 1); c.font = `bold ${Math.round(w * 0.15)}px Sans2`; c.fillStyle = 'rgba(232,226,210,0.78)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '3px'; c.fillText('KÖMÜRLÜK', 0, 0); c.letterSpacing = '0px';
      c.fillStyle = 'rgba(58,60,64,0.9)'; for (let i = 0; i < 6; i++) c.fillRect(-w * 0.42 + i * w * 0.15, -3, 5, 8); c.restore(); }
  } });
  // menteşeler
  for (const yy of [y + 80, y + h - 110]) sekil(ctx, yuvarlakDik(x - 34 - dis * 0.2, yy, 40, 40, 6), '#2a2a2e', { lw: 3 });
  // eski kutu kilit
  if (ac < 0.5) {
    const lx = x + kw - 120, ly = y + h * 0.56;
    sekil(ctx, yuvarlakDik(lx, ly, 96, 130, 6), '#2e2c2a', { lw: 4, golge: (c) => { c.fillStyle = 'rgba(140,70,30,0.35)'; c.fillRect(lx, ly + 80, 96, 50); c.fillStyle = '#1a1816'; for (const [px, py] of [[lx + 14, ly + 14], [lx + 82, ly + 14], [lx + 14, ly + 116], [lx + 82, ly + 116]]) { c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); } } });
    sekil(ctx, elips(lx + 48, ly + 62, 26, 38), '#8a7440', { lw: 3, golge: (c) => { c.fillStyle = 'rgba(255,230,170,0.25)'; c.beginPath(); c.ellipse(lx + 42, ly + 50, 12, 18, 0, 0, 7); c.fill(); } });
    anahtarDelikSekli(ctx, lx + 48, ly + 58, 0.5, '#070505');
    if (o.isikDelik) { ctx.save(); ctx.globalAlpha = o.isikDelik; anahtarDelikSekli(ctx, lx + 48, ly + 58, 0.5, '#ffb04a'); ctx.restore(); }
    if (o.anahtarVar) { // anahtar halkası dışarıda, dönüş
      const d = o.anahtar || 0, cs = Math.cos(d * Math.PI / 2);
      ctx.save(); ctx.translate(lx + 48, ly + 60); ctx.scale(1, 1); ctx.rotate(d * Math.PI / 2);
      sekil(ctx, yuvarlakDik(-6, -6, 12, 12, 3), '#4a4c52', { lw: 2 });
      ctx.restore();
      ctx.save(); ctx.translate(lx + 48, ly + 60); ctx.scale(Math.max(0.15, Math.abs(cs)), 1);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, -62, 22, 28, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#4a4c52'; ctx.lineWidth = 8; ctx.stroke();
      sekil(ctx, yuvarlakDik(-6, -34, 12, 30, 4), '#4a4c52', { lw: 3 });
      ctx.restore();
    }
  }
}
function anahtarDelikSekli(ctx, x, y, s, renk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = renk;
  ctx.beginPath(); ctx.arc(0, -20, 26, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(14, -6); ctx.lineTo(22, 60); ctx.lineTo(-22, 60); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function kilitDeligiYol(ctx, x, y, s) { // kilit deliği yolu (ekran)
  ctx.moveTo(x + 150 * s, y); ctx.arc(x, y, 150 * s, 0, Math.PI * 2);
  ctx.moveTo(x - 70 * s, y + 90 * s); ctx.lineTo(x + 70 * s, y + 90 * s); ctx.lineTo(x + 118 * s, y + 470 * s); ctx.lineTo(x - 118 * s, y + 470 * s); ctx.closePath();
}
// kilit deliğinden bakış: ciz(ctx) ekran koordinatında dışarıyı çizer
function kilitDeligi(ctx, ciz, o = {}) {
  const x = o.x == null ? 540 : o.x, y = o.y == null ? 760 : o.y, s = o.s || 1;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.beginPath(); kilitDeligiYol(ctx, x, y, s); ctx.clip(); ciz(ctx); ctx.restore();
  // demir yüzey (delik dışında)
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); kilitDeligiYol(ctx, x, y, s); ctx.clip('evenodd');
  ctx.fillStyle = '#0c0b0c'; ctx.fillRect(0, 0, W, H);
  const r = tohum(91); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${90 + r() * 40},${40 + r() * 20},20,${0.08 + r() * 0.1})`; ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 20 + r() * 80, 20 + r() * 60, r() * 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = radyalGrad(ctx, x, y + 150 * s, 120 * s, 700 * s, [[0, rgba('#ff8a3a', 0.22 * (o.parla == null ? 1 : o.parla))], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,170,90,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); kilitDeligiYol(ctx, x, y, s); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; ctx.beginPath(); kilitDeligiYol(ctx, x + 4, y + 4, s); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ---------- kömürlük ----------
const AGIZ = { x: 600, y: 760, w: 280, h: 240 }; // kazanın besleme ağzı (arka duvar)
function komurParcalari(ctx, pts, seed, n, rmin, rmax, a = 1) { // pts: poligon üst sınırı içinde topak
  const r = tohum(seed);
  const [x0, x1] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];
  for (let i = 0; i < n; i++) {
    const px = x0 + r() * (x1 - x0);
    let ust = 9999; for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1]; if ((px - ax) * (px - bx) <= 0 && ax !== bx) ust = Math.min(ust, lerp(ay, by, (px - ax) / (bx - ax))); }
    if (ust > 9000) continue;
    const py = ust + 8 + Math.pow(r(), 1.6) * 520, rr = rmin + r() * (rmax - rmin);
    ctx.fillStyle = r() < 0.5 ? rgba('#26262c', a) : rgba('#131317', a); ctx.beginPath(); ctx.ellipse(px, py, rr, rr * 0.75, r() * 3, 0, 7); ctx.fill();
    ctx.fillStyle = rgba('#8a8a98', 0.22 * a); ctx.beginPath(); ctx.ellipse(px - rr * 0.3, py - rr * 0.35, rr * 0.4, rr * 0.22, -0.4, 0, 7); ctx.fill();
  }
}
const TERLIKLER = [ // [x, y, rot, no, renk, ayna]
  [120, 1290, 0.2, 9, '#ef9fbd'], [200, 1300, 0.05, 9, '#ef9fbd', true],
  [430, 1200, -0.3, 6, '#7fa6d6'], [500, 1215, -0.1, 6, '#7fa6d6', true],
  [780, 1300, 0.35, 2, '#b07a4a'], [850, 1290, 0.15, 2, '#b07a4a', true],
  [-140, 1420, 0.1, 7, '#8fb88a'], [1020, 1180, -0.4, 10, '#c9a14a'], [1180, 1420, 0.3, 3, '#9a8ac4'],
  [300, 1480, -0.2, 8, '#d9cbb0'], [640, 1460, 0.25, 5, '#c0392b'], [-40, 1180, -0.5, 1, '#5a6a7a'],
  [-330, 1300, 0.3, 4, '#ef9fbd'], [1380, 1250, -0.2, 6, '#7fa6d6'], [960, 1470, 0.4, 9, '#b07a4a'], [-260, 1560, -0.1, 2, '#9a8ac4'],
  [1450, 1520, 0.2, 7, '#c9a14a'], [560, 1580, -0.35, 3, '#8fb88a'], [1120, 1170, 0.1, 1, '#d9cbb0'], [20, 1620, 0.3, 10, '#5a6a7a'],
];
// o: { t, agiz (0..1 ağız açıklığı), aralik (kapalıyken turuncu sızıntı 0..1), terlikler (bool / dizi), kayma (0..1), onPlan(ctx), komurOn(ctx) }
function komurluk(ctx, o = {}) {
  const t = o.t || 0, ag = o.agiz || 0, ti = Y.titre(t);
  // tavan + arka duvar
  ctx.fillStyle = '#2a201c'; ctx.fillRect(-900, -900, 3000, 3000);
  const r = tohum(97); for (let j = 0; j < 30; j++) for (let i = -8; i < 20; i++) { if (r() < 0.4) continue; ctx.fillStyle = karis('#3a2a22', '#4a3226', r()); ctx.fillRect(i * 110 + (j % 2) * 55, 200 + j * 60, 104, 54); }
  ctx.fillStyle = 'rgba(10,8,8,0.35)'; ctx.fillRect(-900, 200, 3000, 1200); // is
  for (let i = -3; i < 6; i++) uzuv(ctx, [[i * 360, 120], [i * 360 + 140, 380]], 70, '#2a1c14', 5); // kirişler
  uzuv(ctx, [[-900, 250], [2100, 250]], 60, '#2e2018', 5);
  // besleme ağzı
  const { x, y, w, h } = AGIZ;
  sekil(ctx, yuvarlakDik(x - 40, y - 40, w + 80, h + 80, 6), '#2a2a2e', { lw: 5, golge: (c) => { c.fillStyle = '#18181c'; for (let i = 0; i < 6; i++) for (const yy of [y - 22, y + h + 22]) { c.beginPath(); c.arc(x - 16 + i * (w + 32) / 5, yy, 7, 0, 7); c.fill(); } } });
  ctx.fillStyle = '#0a0604'; ctx.fillRect(x, y, w, h);
  if (ag > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#ff6a1a'], [1, '#ffd060']]); ctx.globalAlpha = Math.min(1, ag * 1.4) * ti; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
    B.alev(ctx, x + w / 2, y + h, w, h * 1.3, t, Math.min(1, ag * 1.4));
    ctx.restore();
  }
  // kapak (menteşe üstte: aşağıdan yukarı kalkar)
  const kh = h * (1 - ag * 0.86);
  sekil(ctx, cokgen([[x - 6, y - 6 - ag * 30], [x + w + 6, y - 6 - ag * 30], [x + w + 6 + ag * 20, y - 6 + kh], [x - 6 - ag * 20, y - 6 + kh]]), '#3a3a40', { lw: 5, golge: (c) => { c.fillStyle = '#1e1e22'; for (let i = 0; i < 5; i++) c.fillRect(x + 20 + i * (w - 40) / 5, y + 10, (w - 40) / 10, Math.max(4, kh - 30)); } });
  const ar = o.aralik == null ? 0.6 : o.aralik;
  if (ag < 0.05 && ar > 0) { ctx.fillStyle = rgba('#ffa040', 0.9 * ar * ti); ctx.fillRect(x - 4, y + kh - 8, w + 8, 7); ctx.fillRect(x - 6, y - 4, 6, kh); ctx.fillRect(x + w, y - 4, 6, kh); }
  // kömür: arka duvardan öne alçalan yığın (ağzın altına kadar)
  const ust = [[-900, 1240], [-500, 1180], [-100, 1120], [300, 1060], [560, 1010], [740, 990], [900, 1010], [1200, 1100], [1600, 1180], [2100, 1260]];
  sekil(ctx, cokgen([...ust, [2100, 2600], [-900, 2600]]), '#151418', { lw: 0, kontur: false });
  komurParcalari(ctx, ust, 11, 520, 10, 30);
  // numaralı terlikler
  if (o.terlikler !== false) (Array.isArray(o.terlikler) ? o.terlikler : TERLIKLER).forEach(([tx, ty, tr, no, renk, ay], i) => terlik(ctx, tx, ty, 0.95, tr, { no, renk, ayna: ay, seed: 20 + i, ponpon: renk === '#ef9fbd' }));
  // kayan kömür: ağza doğru akan topaklar
  const ky = o.kayma || 0;
  if (ky > 0) {
    const rr = tohum(5);
    for (let i = 0; i < 90; i++) {
      const sx = -600 + rr() * 2200, sy = 1150 + rr() * 650, hz = 0.25 + rr() * 0.5, f = (rr() + t * hz) % 1;
      const px = lerp(sx, x + w / 2 + (rr() - 0.5) * w * 0.6, f * f), py = lerp(sy, y + h * 0.8, f * f) + Math.sin(f * Math.PI) * -20;
      const rad = (8 + rr() * 18) * (1 - f * 0.5);
      ctx.globalAlpha = ky * (f < 0.9 ? 1 : (1 - f) * 10);
      ctx.fillStyle = rr() < 0.5 ? '#26262c' : '#131317'; ctx.beginPath(); ctx.ellipse(px, py, rad, rad * 0.75, f * 6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,150,70,0.25)'; ctx.beginPath(); ctx.arc(px - rad * 0.3, py - rad * 0.3, rad * 0.35, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (o.onPlan) o.onPlan(ctx);
  if (o.komurOn) o.komurOn(ctx);
}
// komurluk ışık maskesi: ekranı karart, fener dairelerini ve ağız ışığını aç. isiklar: [{x,y,r,ry,g}] dünya koordinatı
let _km = null;
function karanlikMaske(ctx, isiklar, koyuluk = 0.97, renk = '2,2,4') {
  if (!_km) _km = C.createCanvas(W, H);
  const k = _km.getContext('2d'), m = ctx.getTransform(), sc = Math.hypot(m.a, m.b);
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, W, H);
  k.fillStyle = `rgba(${renk},${koyuluk})`; k.fillRect(0, 0, W, H);
  k.globalCompositeOperation = 'destination-out';
  for (const L of isiklar) {
    if (!(L.g > 0)) continue;
    const [sx, sy] = tp(m, L.x, L.y), R = L.r * sc;
    // not: bu tuval kütüphanesinde destination-out + dönüşümlü yol yalnızca bir çeyreği siler; mutlak koordinatla dikdörtgen doldurulur
    k.fillStyle = radyalGrad(k, sx, sy, R * (L.ic == null ? 0.35 : L.ic), R, [[0, `rgba(0,0,0,${L.g})`], [1, 'rgba(0,0,0,0)']]);
    k.fillRect(sx - R, sy - R, R * 2, R * 2);
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(_km, 0, 0); ctx.restore();
}
// fener ışığı: maske + huzme + sıcak renk
function fenerIsigi(ctx, kaynak, hedef, r, g = 1, ek = [], koyuluk = 0.97) {
  karanlikMaske(ctx, [{ x: hedef[0], y: hedef[1], r, g: 0.98 * g, ry: 0.8 }, ...ek], koyuluk);
  if (g > 0 && kaynak) {
    const aci = Math.atan2(hedef[1] - kaynak[1], hedef[0] - kaynak[0]), uz = Math.hypot(hedef[0] - kaynak[0], hedef[1] - kaynak[1]);
    Y.fener(ctx, kaynak[0], kaynak[1], aci, uz + r * 0.3, r * 0.75, 0.32 * g);
  }
  if (g > 0) isik(ctx, hedef[0], hedef[1], r * 0.9, '#eef4ff', 0.12 * g);
}
function agizIsigi(ctx, t, ag, ar = 0.6) { // ağzın turuncu ışığı (maske üstüne)
  const ti = Y.titre(t), { x, y, w, h } = AGIZ, g = Math.max(ar * 0.35, ag) * ti;
  isik(ctx, x + w / 2, y + h / 2, 300 + 900 * ag, '#ff7a2a', 0.45 * g);
  isik(ctx, x + w / 2, y + h / 2, 200 + 200 * ag, '#ffc060', 0.35 * g);
}

// ---------- isli karakter: çiz, üstüne kurum ----------
function isliKisi(ctx, ciz, kurum = 0.7, seed = 7, merkez = [540, 900], yaricap = 600) {
  D.katmanli(ctx, ciz, (c) => {
    c.fillStyle = rgba('#1e1a1c', 0.45 * kurum); c.fillRect(-2000, -2000, 6000, 6000);
    const r = tohum(seed);
    for (let i = 0; i < 70; i++) { c.fillStyle = rgba(r() < 0.5 ? '#141214' : '#2e2a2c', (0.2 + r() * 0.35) * kurum); c.beginPath(); c.ellipse(merkez[0] + (r() - 0.5) * yaricap * 2, merkez[1] + (r() - 0.5) * yaricap * 2.4, 14 + r() * yaricap * 0.12, 8 + r() * yaricap * 0.07, r() * 3, 0, 7); c.fill(); }
  });
}
// karanlıkta karakter (yalnızca bıyık çevresi seçilir) + ateş gözler — 2. bölümden
let _oc = null;
function _katman(c, ciz) {
  if (!_oc) _oc = C.createCanvas(W, H);
  const oc = _oc.getContext('2d'), m = c.getTransform();
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, W, H);
  oc.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  const r = ciz(oc, m);
  return { oc, r };
}
function _bas(c, a = 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(_oc, 0, 0); c.restore(); }
function karanlikKisi(c, ad, x, basY, sc, o, koyuluk = 0.9, a = 1) {
  const { r } = _katman(c, (oc, m) => {
    const r = O.kisi(oc, ad, x, basY, sc, o);
    const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
    const [mx, my] = tp(m, x + (o.don || 0) * b.bw * 0.12 * ss, basY + b.bh * 0.33 * ss);
    const R = b.bw * 0.3 * ss * Math.hypot(m.a, m.b);
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop';
    oc.fillStyle = radyalGrad(oc, mx, my, R * 0.15, R * 1.5, [[0, 'rgba(10,6,5,0.12)'], [1, `rgba(10,6,5,${koyuluk})`]]); oc.fillRect(0, 0, W, H);
    return r;
  });
  _bas(c, a); return r;
}
function gozParilti(c, ad, x, basY, sc, g = 1, don = 0) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  for (const tr of [-1, 1]) {
    const ex = x + tr * b.bw * 0.205 * ss + don * b.bw * 0.1 * ss, ey = basY + b.bh * 0.06 * ss;
    isik(c, ex, ey, 30 * ss, '#ff9a3a', 0.85 * g);
    c.fillStyle = rgba('#ffe0a0', 0.95 * g); c.beginPath(); c.arc(ex + 3 * ss, ey - 3 * ss, 3.4 * ss, 0, 7); c.fill();
  }
}
// telefon (küçük, elde)
function elTelefon(ctx, x, y, s, rot = 0, fener = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-26, -50, 52, 100, 9), '#1e1e24', { lw: 3, golge: (c) => { c.fillStyle = '#2e3a52'; c.fillRect(-21, -44, 42, 88); } });
  if (fener) { sekil(ctx, elips(-12, -40, 5, 5), '#ffffff', { lw: 1.5 }); }
  ctx.restore();
}

module.exports = {
  ELGRI, PEMBE, KAPI1, AGIZ, PANO, TERLIKLER, tp,
  ilan, kapiAhsap, terlik, bigudi, ciplakIz, emineKoridor, kapi4, holKapi1, anahtar, demirAnahtar, anahtarPanosu, necdetHol, necdetIci,
  zarf, isaretEl, katliKagit, kagitResim, cizimEmine, cizimNecdetA, resim3, demirKapi, anahtarDelikSekli, kilitDeligi,
  komurParcalari, komurluk, karanlikMaske, fenerIsigi, agizIsigi, isliKisi, karanlikKisi, gozParilti, elTelefon,
};
