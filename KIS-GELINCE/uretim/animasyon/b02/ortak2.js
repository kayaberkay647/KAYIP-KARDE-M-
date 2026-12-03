// KIŞ GELİNCE — 2. Bölüm ortak yardımcıları: yoklama defteri, boş sıra, kırağı, lojman kapısı, efekt zamanları
const C = require('../cekirdek');
const M = require('../mekan');
const O = require('../ortak');
const Kr = require('../karakter');
const SS = require('../s_sinif')._yardim;
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

// kapıdaki çocuk: çıplak ayaklı Dilan
if (!Kr.K.DILAN_GECE) Kr.K.DILAN_GECE = { ...Kr.K.DILAN, ayakkabi: '#e9c3ab' };

const TEN = { elif: '#f6d5bd', cocuk: '#f0cfb6', nine: '#e8c4a8', muhtar: '#eac3a2' };
const KOL = { elif: '#8e2f3a', elifEv: '#eee2cc', baran: '#2f3d63', nine: '#efe8dc', muhtar: '#7a5a3e' };

// ---------- efekt zamanları (zaman.json'dan; render.js S.efektler) ----------
function anlar(s, ad) { return (s.efektler || []).filter((e) => e.ad === ad).map((e) => e.u); }
function vuruslar(s, ad = 'kapi_vurus3') { const out = []; for (const u0 of anlar(s, ad)) for (const d of [0, 0.22, 0.43]) out.push(u0 + d); return out; }
function sarsinti(s, zamanlar, sonum = 22) { let v = 0; for (const t0 of zamanlar) { const f = s.u - t0; if (f > 0) v += Math.exp(-f * sonum); } return v; }
function surguAnlari(s) { const out = []; for (const u0 of anlar(s, 'surgu3')) for (const d of [0, 0.35, 0.7]) out.push(u0 + d); return out; }

// ---------- kırağı ----------
function dal(ctx, x, y, a, L, d, r, lw) {
  const x1 = x + Math.cos(a) * L, y1 = y + Math.sin(a) * L;
  ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.stroke();
  if (d <= 0 || L < 8) return;
  for (const f of [0.4, 0.75]) for (const sg of [-1, 1]) {
    if (r() < 0.2) continue;
    dal(ctx, x + Math.cos(a) * L * f, y + Math.sin(a) * L * f, a + sg * (0.95 + r() * 0.3), L * 0.38, d - 1, r, lw * 0.7);
  }
}
// x,y,w,h kutusunda büyüyen kırağı; g: 0..1, o.merkez: büyümenin başladığı nokta
function kiragi(ctx, x, y, w, h, g, seed = 1, o = {}) {
  if (g <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const m = o.merkez || [x + w / 2, y + h / 2];
  const Rmax = o.yaricap || Math.hypot(w, h) * 0.62, R = Math.max(2, Rmax * g);
  ctx.fillStyle = radyalGrad(ctx, m[0], m[1], 0, R, [[0, `rgba(228,240,252,${0.78 * kis(g * 1.4)})`], [0.7, `rgba(210,228,246,${0.6 * g})`], [1, 'rgba(210,228,246,0)']]);
  ctx.fillRect(x, y, w, h);
  const r = tohum(seed);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineCap = 'round';
  const n = o.n || 28, boy = o.boy || 60;
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, a0 = r() * Math.PI * 2, L0 = boy * (0.5 + r());
    const uzak = Math.hypot(px - m[0], py - m[1]) / R;
    const gi = kis((1 - uzak) * 2.5);
    if (gi <= 0) continue;
    dal(ctx, px, py, a0, L0 * gi, 2, r, (o.lw || 2.6) * (0.7 + gi * 0.3));
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < n * 2; i++) { const px = x + r() * w, py = y + r() * h; if (Math.hypot(px - m[0], py - m[1]) > R * 0.85) continue; ctx.beginPath(); ctx.arc(px, py, 1.2 + r() * 2.2, 0, 7); ctx.fill(); }
  ctx.restore();
}
// kenarlardan içe doğru (kapı/pencere) kırağı
function kenarKiragi(ctx, x, y, w, h, g, seed = 3) {
  if (g <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const d = Math.min(w, h) * 0.55 * g;
  const kat = (x0, y0, x1, y1) => dogrusalGrad(ctx, x0, y0, x1, y1, [[0, `rgba(225,238,252,${0.8 * kis(g * 1.5)})`], [1, 'rgba(225,238,252,0)']]);
  ctx.fillStyle = kat(x, 0, x + d, 0); ctx.fillRect(x, y, d, h);
  ctx.fillStyle = kat(x + w, 0, x + w - d, 0); ctx.fillRect(x + w - d, y, d, h);
  ctx.fillStyle = kat(0, y + h, 0, y + h - d * 1.4); ctx.fillRect(x, y + h - d * 1.4, w, d * 1.4);
  ctx.fillStyle = kat(0, y, 0, y + d * 0.7); ctx.fillRect(x, y, w, d * 0.7);
  const r = tohum(seed);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const kenar = Math.floor(r() * 4), f = r();
    const px = kenar === 0 ? x : kenar === 1 ? x + w : x + f * w, py = kenar === 2 ? y + h : kenar === 3 ? y : y + f * h;
    const a = kenar === 0 ? 0 : kenar === 1 ? Math.PI : kenar === 2 ? -Math.PI / 2 : Math.PI / 2;
    dal(ctx, px, py, a + (r() - 0.5) * 1.2, d * (0.4 + r() * 0.6), 2, r, 3);
  }
  ctx.restore();
}

// ---------- yoklama defteri ----------
const ISIMLER = ['Zehra Demir', 'Ali Kaya', 'Ayşe Polat', 'Mert Aydın', 'Sena Çelik', 'Emre Şahin', 'Baran Yıldız', 'Dilan Yıldız'];
const SAYFA = { w: 820, h: 1180, satir0: 200, satirH: 100, tikX: 730 };
function satirY(i) { return SAYFA.satir0 + SAYFA.satirH * i + SAYFA.satirH / 2; }
function tik(ctx, x, y, f, renk = '#1f3f8a') {
  if (f <= 0) return;
  const pts = [[x - 28, y - 4], [x - 8, y + 20], [x + 34, y - 34]];
  const L1 = Math.hypot(20, 24), L2 = Math.hypot(42, 54), L = (L1 + L2) * kis(f);
  ctx.save(); ctx.strokeStyle = renk; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  if (L <= L1) ctx.lineTo(lerp(pts[0][0], pts[1][0], L / L1), lerp(pts[0][1], pts[1][1], L / L1));
  else { ctx.lineTo(...pts[1]); const g = (L - L1) / L2; ctx.lineTo(lerp(pts[1][0], pts[2][0], g), lerp(pts[1][1], pts[2][1], g)); }
  ctx.stroke(); ctx.restore();
}
// yerel koordinat: sayfanın sol üstü (0,0); o.tik: işaretlenen satır sayısı (kesirli = yarım çizim)
function defterSayfa(ctx, o = {}) {
  const { w, h } = SAYFA;
  ctx.fillStyle = rgba('#000', 0.28); ctx.fillRect(18, 26, w + 40, h + 30);
  sekil(ctx, yuvarlakDik(-26, -22, w + 52, h + 44, 18), '#2d5a9a', { lw: 5 });
  sekil(ctx, yuvarlakDik(0, 0, w, h, 6), '#f8f5ec', { lw: 4, golge: (c) => {
    c.strokeStyle = rgba('#8fb3d9', 0.6); c.lineWidth = 2;
    for (let y = SAYFA.satir0; y < h; y += SAYFA.satirH) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = rgba('#d98f8f', 0.75); c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(88, 0); c.lineTo(88, h); c.stroke();
    c.beginPath(); c.moveTo(660, SAYFA.satir0 - 60); c.lineTo(660, h); c.stroke();
    const r = tohum(41); c.fillStyle = rgba('#b09a70', 0.07); for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(r() * w, r() * h, 60 + r() * 80, 40 + r() * 50, r(), 0, 7); c.fill(); }
  } });
  // spiral
  for (let i = 0; i < 14; i++) { const y = 50 + i * 82; sekil(ctx, elips(-8, y, 10, 10), '#2a2a30', { kontur: false }); cizgi(ctx, [[-30, y - 8], [12, y + 6]], 6, '#9a9aa4'); }
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#23305a'; ctx.font = 'bold 64px ElYazisi'; ctx.textAlign = 'left'; ctx.fillText('YOKLAMA', 110, 78);
  ctx.font = '40px ElYazisi'; ctx.textAlign = 'right'; ctx.fillStyle = '#2a3a6a'; ctx.fillText(o.tarih || '4 Kasım 2025', w - 30, 84);
  ctx.textAlign = 'center'; ctx.font = '36px ElYazisi'; ctx.fillText('4 Kas', SAYFA.tikX, SAYFA.satir0 - 30);
  ctx.textAlign = 'left'; ctx.font = '34px ElYazisi'; ctx.fillStyle = '#5a5a70'; ctx.fillText('Adı Soyadı', 110, SAYFA.satir0 - 30);
  ISIMLER.forEach((ad, i) => {
    const y = satirY(i);
    const eski = i === 7;
    ctx.fillStyle = eski ? '#6a6872' : '#28386a';
    ctx.font = '40px ElYazisi'; ctx.textAlign = 'right'; ctx.fillText(`${i + 1}.`, 76, y + 2);
    ctx.save(); if (eski) { ctx.globalAlpha = 0.82; ctx.translate(110, y + 2); ctx.rotate(-0.012); ctx.translate(-110, -y - 2); }
    ctx.font = (eski ? '' : '') + '60px ElYazisi'; ctx.textAlign = 'left'; ctx.fillText(ad, 110, y + 2);
    ctx.restore();
    if (o.vurgu === i && o.vurguG > 0) { ctx.save(); ctx.globalAlpha = o.vurguG * 0.25; ctx.fillStyle = '#f2d24a'; ctx.fillRect(100, y - 40, 540, 78); ctx.restore(); }
    tik(ctx, SAYFA.tikX, y, kis((o.tik || 0) - i));
  });
  if (o.buz) kiragi(ctx, 0, satirY(7) - 120, w, 260, o.buz, 77, { merkez: [SAYFA.tikX, satirY(7)], boy: 40, n: 20, yaricap: 360 });
}
// yakın plan: masa ahşabı
function masaAhsap(ctx, renk = '#9a6b45', seed = 8) {
  ctx.fillStyle = renk; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  const r = tohum(seed); ctx.strokeStyle = rgba('#5e3c22', 0.33);
  for (let i = 0; i < 70; i++) { ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); const y = -600 + i * 48 + r() * 20; ctx.moveTo(-600, y); ctx.bezierCurveTo(300, y + 30 * (r() - 0.5), 900, y + 30 * (r() - 0.5), 1700, y); ctx.stroke(); }
}
// kalem tutan el; uç (x,y)
function kalemEl(ctx, x, y, s = 1, o = {}) {
  const yon = [0.5, -0.86];
  ctx.save();
  O.el(ctx, x + 118 * s, y - 40 * s, 1.05 * s, -0.55, o.ten || TEN.elif, o.kol || KOL.elif);
  ctx.translate(x, y); ctx.rotate(Math.atan2(yon[1], yon[0]) + Math.PI / 2);
  sekil(ctx, yuvarlakDik(-9 * s, -330 * s, 18 * s, 300 * s, 8 * s), '#2a4a9a', { lw: 3 });
  sekil(ctx, cokgen([[-9 * s, -30 * s], [9 * s, -30 * s], [0, 0]]), '#d8c8a8', { lw: 2.5 });
  sekil(ctx, yuvarlakDik(-11 * s, -340 * s, 22 * s, 40 * s, 6 * s), '#1a1a22', { lw: 2.5 });
  ctx.restore();
}

// ---------- elde tutulan defter (karakter onEl) ----------
function defterTut(o = {}) {
  return (c, eL, eR) => {
    const ox = (eL[0] + eR[0]) / 2, oy = (eL[1] + eR[1]) / 2 - 62 + (o.dy || 0);
    c.save(); c.translate(ox, oy); c.rotate(o.rot || -0.06);
    c.fillStyle = rgba('#000', 0.2); c.fillRect(-128, -84, 266, 186);
    sekil(c, yuvarlakDik(-136, -96, 272, 186, 10), '#2d5a9a', { lw: 4 });
    sekil(c, yuvarlakDik(-136, 84, 272, 12, 4), '#f4f1ea', { lw: 3 });
    sekil(c, yuvarlakDik(-100, -78, 200, 54, 6), '#f4f1ea', { lw: 3 });
    c.fillStyle = '#23305a'; c.font = 'bold 28px Sans2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YOKLAMA', 0, -50);
    c.restore();
  };
}

// ---------- sınıf (2. bölüm yerleşimi: Baran'ın yanında boş sıra) ----------
const ARKA = { basY: 700, s: 0.58, w: 232, sira: 150, ss: 0.95, kisiler: [['COCUK_C', 170], ['COCUK_D', 410], ['BARAN', 650], [null, 890]] };
const ON = { basY: 1080, s: 0.72, w: 238, sira: 190, ss: 1.1, kisiler: [['ZEHRA', 150], ['COCUK_A', 400], ['COCUK_B', 650], ['COCUK_E', 900]] };
const BOS_X = 890, BOS_Y = ARKA.basY + ARKA.sira;
function onSira(ctx, x, y, w, sc) { M.sira(ctx, x, y, w, sc); }
function bosSiraKiragi(ctx, x, y, w, sc, g, seed = 11) {
  if (g <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.save(); ctx.clip(cokgen([[-w / 2 - 10, -16], [w / 2 + 10, -16], [w / 2, 10], [-w / 2, 10]]));
  kiragi(ctx, -w / 2 - 12, -18, w + 24, 30, g, seed, { boy: 26, n: 22, lw: 1.8 });
  ctx.restore();
  kiragi(ctx, -w / 2, 10, w, 150, g * 0.75, seed + 1, { merkez: [0, 10], boy: 34, n: 18, lw: 2 });
  ctx.restore();
}
function sinif2(ctx, s, o = {}) {
  SS.arkaDuvar(ctx, s.t, { isik: o.isik });
  const poz = o.poz || {};
  const ciz = (ad, x, R) => {
    const p = poz[ad] || {};
    const ortak = { t: s.t + x * 0.01, faz: x * 0.03, bacak: false, goz: s.goz(ad, p.goz == null ? 1 : p.goz), agiz: o.agiz === false ? 0 : s.agiz(ad), bakis: [0, 0], kolL: 'yan', kolR: 'yan', ifade: {} };
    O.kisi(ctx, ad, x + (p.dx || 0), R.basY + (p.dy || 0), R.s, { ...ortak, ...(o.hepsi || {}), ...p });
  };
  for (const [ad, x] of ARKA.kisiler) if (ad) ciz(ad, x, ARKA);
  // boş sıraya pencereden soğuk ışık
  isik(ctx, BOS_X, ARKA.basY + 40, 260, '#b8d4f0', 0.16 + (o.soguk || 0) * 0.25);
  for (const [, x] of ARKA.kisiler) onSira(ctx, x, ARKA.basY + ARKA.sira, ARKA.w, ARKA.ss);
  bosSiraKiragi(ctx, BOS_X, BOS_Y, ARKA.w, ARKA.ss, o.kiragi || 0);
  // Baran'ın defteri
  ctx.save(); ctx.translate(650, ARKA.basY + ARKA.sira - 12); ctx.rotate(-0.05);
  sekil(ctx, cokgen([[-70, -6], [70, -6], [78, 12], [-78, 12]]), '#f4f1ea', { lw: 3 }); ctx.restore();
  for (const [ad, x] of ON.kisiler) ciz(ad, x, ON);
  for (const [, x] of ON.kisiler) onSira(ctx, x, ON.basY + ON.sira, ON.w, ON.ss);
}
const sinif2B = () => O.onbellek('b02_sinifB', (c) => {
  const sahte = { t: 2, goz: () => 1, agiz: () => 0 };
  sinif2(c, sahte, { agiz: false, hepsi: { ifade: { gulus: 0.15 } } });
}, W, H, 12);
const onB2 = () => O.onbellek('b02_onB', (c) => { SS.onDuvar(c, 2, { yazi: 'Günaydın!', tarih: '4 Kasım 2025' }); }, W, H, 10);
const arkaB = SS.arkaB;

// ---------- ayakları yerde duran sıra (yakın çekimler için) ----------
// x: orta, y: zemin; tabla yüksekliği 400*s
function sira3(ctx, x, y, w, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ust = -400;
  ctx.save(); ctx.scale(1, 0.12); ctx.fillStyle = radyalGrad(ctx, 0, 0, 0, w * 0.7, [[0, 'rgba(20,14,10,0.35)'], [1, 'rgba(20,14,10,0)']]); ctx.beginPath(); ctx.arc(0, 0, w * 0.7, 0, 7); ctx.fill(); ctx.restore();
  for (const k of [-1, 1]) { uzuv(ctx, [[k * (w / 2 - 34), ust + 170], [k * (w / 2 - 30), -6]], 20, '#4a4448', 4); sekil(ctx, elips(k * (w / 2 - 30), -2, 24, 8), '#2e2a2c', { lw: 3 }); }
  uzuv(ctx, [[-(w / 2 - 34), -70], [w / 2 - 34, -70]], 12, '#4a4448', 3);
  sekil(ctx, yuvarlakDik(-w / 2, ust + 8, w, 180, 4), '#8c6040', { lw: 4, golge: (c) => { c.fillStyle = rgba('#000', 0.14); c.fillRect(-w / 2, ust + 8, w, 22); c.strokeStyle = rgba('#3a2618', 0.3); c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2, ust + 98); c.lineTo(w / 2, ust + 98); c.stroke(); } });
  const yuzey = [[-w / 2 - 12, ust + 10], [w / 2 + 12, ust + 10], [w / 2 - 26, ust - 66], [-w / 2 + 26, ust - 66]];
  sekil(ctx, cokgen(yuzey), '#a9794f', { lw: 4 });
  if (o.kiragi) { ctx.save(); ctx.clip(cokgen(yuzey)); kiragi(ctx, -w / 2 - 12, ust - 68, w + 24, 80, o.kiragi, o.seed || 5, { boy: 38, n: 26, merkez: [0, ust - 28], yaricap: w * 0.62 }); ctx.restore();
    kiragi(ctx, -w / 2, ust + 8, w, 180, o.kiragi * 0.45, (o.seed || 5) + 3, { merkez: [0, ust + 8], boy: 40, n: 16, yaricap: w * 0.45 }); }
  ctx.restore();
}
// sıranın arkasında boş sandalye sırtı
function sandalye(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const k of [-1, 1]) uzuv(ctx, [[k * 110, 0], [k * 112, -330]], 22, '#7a5236', 4);
  for (const yy of [-300, -220]) sekil(ctx, yuvarlakDik(-128, yy, 256, 46, 8), '#8c6040', { lw: 4 });
  ctx.restore();
}

// ---------- oturan kişi (minderde, bağdaş) ----------
function oturan(ctx, s, ad, x, basY, sc, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const kY = basY - b.basY * ss + b.kalcaY * ss; // = ayak - kalça
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 5000, kY + 30 * ss + 2000); ctx.clip();
  O.kisi(ctx, ad, x, basY, sc, { t: s.t, bacak: false, goz: s.goz(o.gozAd || ad, o.goz == null ? 1 : o.goz), agiz: s.agiz(o.agizAd || ad), ...o.k });
  ctx.restore();
  // minder
  const my = kY + 70 * ss;
  sekil(ctx, yuvarlakDik(x - 270 * ss, my, 540 * ss, 120 * ss, 40 * ss), o.minder || '#7a2f3a', { lw: 5, golge: (c) => { c.fillStyle = rgba('#e8b4b8', 0.7); const r = tohum(9); for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(x + (r() - 0.5) * 500 * ss, my + 20 * ss + r() * 80 * ss, 5 * ss, 0, 7); c.fill(); } } });
  // bağdaş kurmuş bacaklar
  const pr = k.alt.tur === 'etek' ? k.alt.renk : k.alt.renk;
  sekil(ctx, egri([[x - 250 * ss, kY + 92 * ss], [x - 210 * ss, kY + 10 * ss], [x - 60 * ss, kY - 6 * ss], [x, kY + 30 * ss], [x + 60 * ss, kY - 6 * ss], [x + 210 * ss, kY + 10 * ss], [x + 250 * ss, kY + 92 * ss], [x, kY + 108 * ss]], true, 0.45), pr, { lw: 5 });
  for (const tr of [-1, 1]) sekil(ctx, egri([[x + tr * 40 * ss, kY + 96 * ss], [x + tr * 70 * ss, kY + 70 * ss], [x + tr * 140 * ss, kY + 78 * ss], [x + tr * 120 * ss, kY + 106 * ss]], true, 0.5), o.ayak || koyu(pr, 0.25), { lw: 4 });
}

// ---------- lojman kapısı (içeriden) ----------
// o: { surgu:[0..1 x3] (1=kapalı), kar: sızan kar 0..1, ayak: kapı altında ayak gölgesi 0..1, buz: kapıda kırağı, sars: px, kol: sap titremesi }
const KAPI = { dx: 230, dy: 200, dw: 620, dh: 1460, f: [0.24, 0.47, 0.7] };
function lojmanKapi(ctx, s, o = {}) {
  const { dx, dy, dw, dh } = KAPI;
  ctx.fillStyle = '#b9b2a2'; ctx.fillRect(-600, -600, 2300, 3200);
  M.duvar(ctx, -600, -600, 2300, 2400, '#b9b2a2', { desen: true });
  M.zemin(ctx, -600, dy + dh, 2300, 900, '#5e4632');
  sekil(ctx, yuvarlakDik(dx - 44, dy - 44, dw + 88, dh + 44, 6), '#4a3a2e', { lw: 5 });
  // kapı altı ışığı (dış: soğuk mavi kar ışığı)
  ctx.fillStyle = '#cfe0ff'; ctx.fillRect(dx, dy + dh - 8, dw, 16);
  if (o.ayak > 0) { // iki küçük ayak gölgesi
    const gx = dx + dw * (0.5 + 0.04 * Math.sin(s.t * 0.7));
    ctx.fillStyle = `rgba(16,18,28,${0.85 * o.ayak})`; ctx.fillRect(gx - 74, dy + dh - 8, 52, 16); ctx.fillRect(gx + 20, dy + dh - 8, 52, 16);
  }
  const sx = o.sars || 0;
  sekil(ctx, yuvarlakDik(dx + sx, dy, dw, dh - 8, 4), '#6e5240', { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#140c08', 0.55); c.lineWidth = 5;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(dx + sx + dw * i / 5, dy); c.lineTo(dx + sx + dw * i / 5, dy + dh); c.stroke(); }
    c.fillStyle = rgba('#000', 0.12); c.fillRect(dx + sx, dy, dw, 26);
    c.fillStyle = radyalGrad(c, dx + dw / 2, dy + dh, 10, 380, [[0, 'rgba(220,235,255,0.5)'], [1, 'rgba(220,235,255,0)']]); c.fillRect(dx, dy + dh - 380, dw, 380);
  } });
  // kapı kolu (solda)
  const kolT = o.kol ? Math.sin(s.t * 40) * 0.12 * o.kol : 0;
  sekil(ctx, yuvarlakDik(dx + sx + 40, dy + dh * 0.52 - 70, 34, 140, 10), '#8a8a8e', { lw: 3 });
  ctx.save(); ctx.translate(dx + sx + 57, dy + dh * 0.52); ctx.rotate(kolT); sekil(ctx, yuvarlakDik(0, -12, 110, 24, 12), '#a4a4a8', { lw: 3 }); ctx.restore();
  // üç sürgü (sağ kenar)
  const sur = o.surgu || [1, 1, 1];
  KAPI.f.forEach((f, i) => surgu(ctx, dx + dw + sx, dy + dh * f, sur[i], o.parla ? o.parla[i] : 0));
  if (o.buz) kenarKiragi(ctx, dx + sx, dy, dw, dh - 8, o.buz, 7);
  if (o.kar) karSizinti(ctx, s, dx, dy + dh, dw, o.kar);
}
// sağ kenardaki sürgü: kx = kapının sağ kenarı; k: 1 kapalı (yuvaya girmiş), 0 açık
function surgu(ctx, kx, y, k, parla = 0) {
  sekil(ctx, yuvarlakDik(kx - 230, y - 28, 64, 56, 6), '#2e2c2d', { lw: 4 });
  const bx = kx - 200 + k * 110;
  sekil(ctx, yuvarlakDik(bx, y - 12, 230, 24, 10), '#5c5a5c', { lw: 4 });
  sekil(ctx, elips(bx + 50, y - 36, 15, 24), '#6a686a', { lw: 3 });
  cizgi(ctx, [[bx + 50, y - 12], [bx + 50, y - 22]], 8, '#6a686a');
  sekil(ctx, yuvarlakDik(kx + 18, y - 28, 52, 56, 6), '#2e2c2d', { lw: 4 });
  if (parla > 0) isik(ctx, kx + 30, y, 110, '#ffffff', 0.3 * parla);
}
function surguTopuz(kx, y, k) { return [kx - 200 + k * 110 + 50, y - 40]; }
function karSizinti(ctx, s, x, y, w, g) {
  const r = tohum(30);
  ctx.save(); ctx.fillStyle = 'rgba(240,246,255,0.9)';
  for (let i = 0; i < 90 * g; i++) {
    const bx = x + r() * w, hz = 60 + r() * 160 * g, f = ((s.t * 0.5 + r()) % 1);
    ctx.globalAlpha = (1 - f) * 0.9; ctx.beginPath(); ctx.arc(bx + Math.sin(f * 6 + i) * 22, y + 6 + f * hz, 2 + r() * 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#e9eef6';
  const k = 20 + 50 * g;
  ctx.fill(egri([[x - 60, y + 14], [x + w * 0.3, y + 6], [x + w * 0.7, y + 10], [x + w + 60, y + 18], [x + w + 40, y + k], [x - 40, y + k]], true, 0.3));
  ctx.restore();
}

// ---------- gece: pencereden kapının önü (48, 52) ----------
// 800x1000 yerel manzara
function kapiOnuManzara(ctx, t, o = {}) {
  M.gok(ctx, 0, 0, 800, 600, 'gece', t);
  M.dag(ctx, 260, 470, 380, 360, { gece: true });
  ctx.fillStyle = dogrusalGrad(ctx, 0, 460, 0, 1000, [[0, '#9aa8c2'], [1, '#d6deec']]); ctx.fillRect(0, 460, 800, 540);
  const r = tohum(52); ctx.fillStyle = 'rgba(140,155,185,0.35)';
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.ellipse(r() * 800, 520 + r() * 460, 80 + r() * 120, 10 + r() * 10, 0, 0, 7); ctx.fill(); }
  // Baran'ın evi (uzakta, ışıklı pencere)
  M.tasEv(ctx, 40, 600, 230, 170, { gece: true, t, isikli: true, duman: false, kapi: true });
  ctx.fillStyle = '#e6ecf5'; ctx.fill(egri([[20, 430], [150, 405], [290, 432], [290, 446], [20, 446]], true, 0.3));
  // lojman duvarı + kapı (sağda, açılı)
  sekil(ctx, cokgen([[560, 300], [800, 230], [800, 1000], [560, 900]]), '#3a3a48', { lw: 4 });
  sekil(ctx, cokgen([[600, 470], [720, 450], [720, 870], [600, 885]]), '#3a2a24', { lw: 4 });
  ctx.fillStyle = '#e6ecf5'; ctx.fill(egri([[545, 905], [650, 880], [800, 870], [800, 1000], [545, 1000]], true, 0.2));
  // ayak izleri: kapıdan Baran'ın evine
  if (o.iz > 0) {
    const n = 26;
    for (let i = 0; i < n * o.iz; i++) {
      const f = i / n, x = lerp(630, 175, Math.pow(f, 0.9)) + (i % 2 ? 10 : -10) * (1 - f * 0.6), y = lerp(900, 612, Math.pow(f, 0.8)), sc = 1 - f * 0.65;
      ctx.fillStyle = 'rgba(45,55,90,0.75)'; ctx.beginPath(); ctx.ellipse(x, y, 10 * sc, 11 * sc * 0.6, 0.3, 0, 7); ctx.fill();
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 7 * sc + k * 7 * sc, y - 10 * sc * 0.6, 3 * sc, 0, 7); ctx.fill(); }
    }
  }
  // kapının önündeki çocuk
  if (o.cocuk) { const rz = 0.4 + 0.3 * Math.sin(t * 1.7), by = 905 - 594 * 0.3 * 1.08; O.kisi(ctx, 'DILAN_GECE', 640, by, 0.3, { t, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: rz }); atkiArka(ctx, 'DILAN_GECE', 640, by, 0.3, t, rz); }
  O.gece(ctx, 0.42, '#4a5a8a');
  if (o.cocuk) isik(ctx, 640, 840, 170, '#cfe0ff', 0.13);
  isik(ctx, 160, 520, 160, '#ffc46a', 0.12);
  M.kar(ctx, 0, 0, 800, 1000, t, 200, 120, 44, 1.2);
}

// arkadan görünüşte atkının rüzgârda uçuşan ucu (uzun saç atkıyı örtmesin)
function atkiArka(ctx, ad, x, basY, sc, t, r = 0.5) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  ctx.save(); ctx.translate(x, basY - b.basY * ss); ctx.scale(ss, ss);
  const y = b.boyunY + 16, dl = Math.sin(t * 6) * 10 * (0.4 + r), L = 130 + r * 110;
  sekil(ctx, egri([[24, y - 14], [L * 0.5, y - 12 + dl * 0.5], [L, y + 2 + dl], [L - 8, y + 34 + dl], [L * 0.5, y + 24 + dl * 0.4], [24, y + 20]], true, 0.4), k.atki, { lw: b.lw });
  for (let i = 0; i < 3; i++) cizgi(ctx, [[L - 4, y + 8 + i * 9 + dl], [L + 18, y + 10 + i * 10 + dl * 1.2]], 4, k.atki);
  sekil(ctx, egri([[-24, y - 14], [-60, y - 6], [-64, y + 16], [-24, y + 20]], true, 0.4), koyu(k.atki, 0.08), { lw: b.lw });
  ctx.restore();
}

// ---------- kol IK: el, yerel T noktasına (ayak tabanı orijinli, ölçeksiz) ----------
function kolIK(tip, taraf, T, dirsekYukari = false) {
  const b = Kr.TIP[tip];
  const S = [taraf * (b.omuzW - b.kolG * 0.45), b.omuzY + b.kolG * 0.42];
  const L1 = b.kolU, L2 = b.kolA;
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  const dm = Math.min(Math.max(d, Math.abs(L1 - L2) + 1), L1 + L2 - 1);
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const a = (L1 * L1 - L2 * L2 + dm * dm) / (2 * dm), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const P = [S[0] + ux * a, S[1] + uy * a];
  const sg = dirsekYukari ? -1 : 1;
  let E = [P[0] - uy * h * sg * taraf, P[1] + ux * h * sg * taraf];
  const El = [S[0] + ux * dm, S[1] + uy * dm];
  const r1 = Math.atan2((E[0] - S[0]) / (taraf * L1), (E[1] - S[1]) / L1);
  const r2 = Math.atan2((El[0] - E[0]) / (taraf * L2), (El[1] - E[1]) / L2);
  return [r1 * 180 / Math.PI, (r2 - r1) * 180 / Math.PI];
}
function battaniye(ctx, y, renk = '#4f6f8a') {
  sekil(ctx, egri([[-300, y], [300, y - 30], [700, y - 10], [1400, y - 40], [1400, 2400], [-300, 2400]], true, 0.3), renk, { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#e8dcc0', 0.5); c.lineWidth = 6; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(-300 + i * 120, y - 40); c.lineTo(-300 + i * 120 + 60, 2400); c.stroke(); }
  } });
}

module.exports = {
  kolIK, battaniye, atkiArka,
  TEN, KOL, anlar, vuruslar, sarsinti, surguAnlari, kiragi, kenarKiragi, ISIMLER, SAYFA, satirY, defterSayfa, masaAhsap, kalemEl, defterTut,
  ARKA, ON, BOS_X, BOS_Y, sinif2, sinif2B, onB2, arkaB, sira3, sandalye, oturan, KAPI, lojmanKapi, surgu, surguTopuz, karSizinti, kapiOnuManzara, bosSiraKiragi,
};
