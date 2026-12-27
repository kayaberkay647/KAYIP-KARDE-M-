// ANNESİNİ KAYBEDENLERE MÜJDE — karakterler (referans tarzı: düz renk, her yerde aynı kalın kahverengi kontur)
// Tüm ölçüler R (kafa yarıçapı) cinsinden; (x, y) = boyun dibi (yaka ortası).
// Çocuk: kafa R, gövde/kol/bacak R·cocuk (daha büyük kafa, kısa beden).
const KONTUR = "#50363a";
const LW = 2.9;

const KARAKTER = {
  // hikâyenin sahibi: büyümüş hâli
  gencA: {
    modern: true, deri: '#ecba94', deriKoyu: '#cf956f', burun: '#dfa680', yanak: '#e68872', kas: '#43302a', iris: '#4a3a22',
    sac: { tip: 'kisa', renk: '#5a3d30', isik: '#86624f' }, ust: { tip: 'hirkaE', renk: '#7d9a66', isik: '#a4bd8c', bant: '#637f4e', gomlek: '#fbf4e4' }, alt: '#585a72', altKoyu: '#464860', corap: '#585a72', ayakkabi: '#7a5240', omuz: 1.08,
  },
  // küçükken
  cocA: {
    modern: true, cocuk: 0.56, deri: '#f4c6a4', deriKoyu: '#d8a07c', burun: '#ebb692', yanak: '#f08e7c', kas: '#5a4038', iris: '#4a3a22',
    sac: { tip: 'kisa', renk: '#6a4838', isik: '#96705c' }, ust: { tip: 'kazak', renk: '#8aa870', isik: '#b2cb98', bant: '#6d8a54' }, alt: '#6a7390', altKoyu: '#565e7a', corap: '#fffaf3', ayakkabi: '#8a5a46', omuz: 0.94,
  },
  // arkadaşları
  dostA: {
    modern: true, deri: '#dca27a', deriKoyu: '#bf8058', burun: '#cf9068', yanak: '#d87c66', kas: '#2c2428', iris: '#3a2c22',
    sac: { tip: 'dagin', renk: '#2f282e', isik: '#5a4e56' }, sakal: { tip: 'tam', renk: '#3a3036', golge: '#2a2228', gri: '#3a3036' }, biyik: '#3a3036', ust: { tip: 'kazak', renk: '#e2a24e', isik: '#f2c484', bant: '#c48434' }, alt: '#4e5870', altKoyu: '#3e475c', corap: '#4e5870', ayakkabi: '#4a3830', omuz: 1.12,
  },
  dostB: {
    modern: true, deri: '#f0c4a0', deriKoyu: '#d49e7a', burun: '#e2b08c', yanak: '#ea8c78', kas: '#8a5a3a', iris: '#4a5a6a', gozluk: { w: 0.56, h: 0.5, kal: 0.05, renk: '#4a4658', yuvarlak: true },
    sac: { tip: 'kisa', renk: '#a86e44', isik: '#cc9668' }, ust: { tip: 'kazak', renk: '#6a90c0', isik: '#96b4da', bant: '#5074a2' }, alt: '#5c5450', altKoyu: '#4a4440', corap: '#5c5450', ayakkabi: '#3e3a42', omuz: 1.04,
  },
  // teyzesi ve kuzenleri
  teyzeA: {
    kadin: true, modern: true, uzun: true, deri: '#eebf98', deriKoyu: '#d29a74', burun: '#e0aa84', yanak: '#e88a78', kas: '#4a3028', iris: '#4a3a22',
    sac: { tip: 'basortu', renk: '#a9cbb0', koyu: '#7fa88a' }, ust: { tip: 'hirka', renk: '#d98a5e', isik: '#ecae88', bant: '#bc6e44', bluz: '#fff4e4' }, etek: '#6a6488', alt: '#6a6488', altKoyu: '#565072', corap: '#d9c7b4', ayakkabi: '#8a5f58', omuz: 1.02,
  },
  kuzA: {
    modern: true, cocuk: 0.56, deri: '#eebe98', deriKoyu: '#d29a74', burun: '#e0aa84', yanak: '#ea8a78', kas: '#2c2428', iris: '#3a2c22',
    sac: { tip: 'dagin', renk: '#352a2e', isik: '#5e5058' }, ust: { tip: 'kazak', renk: '#e0705e', isik: '#f09c8c', bant: '#be5444' }, alt: '#54708e', altKoyu: '#425a74', corap: '#fffaf3', ayakkabi: '#f0b04e', omuz: 0.94,
  },
  kuzB: {
    kadin: true, modern: true, cocuk: 0.52, yaka: '#fffaf3', deri: '#f4caa6', deriKoyu: '#d8a482', burun: '#e8b490', yanak: '#f2907e', kas: '#3a2c30', iris: '#3a2c22',
    sac: { tip: 'ikili', renk: '#453338', isik: '#705a60', kurdele: '#ffd06a' }, ust: { tip: 'duz', renk: '#b08ad0', isik: '#ccb0e4', bant: '#906cb0' }, etek: '#b08ad0', alt: '#b08ad0', altKoyu: '#906cb0', corap: '#fffaf3', ayakkabi: '#d86a7a', omuz: 0.94,
  },
  // hatıradaki annesi ve babası
  anneM: {
    kadin: true, modern: true, uzun: true, deri: '#f6d2b2', deriKoyu: '#dcac8a', burun: '#ecbe9a', yanak: '#f29a8a', kas: '#6a4a3a', iris: '#4a5a3a',
    sac: { tip: 'basortu', renk: '#fdf4e2', koyu: '#dcc8a4' }, ust: { tip: 'hirka', renk: '#8fb8de', isik: '#b6d2ee', bant: '#6f9ac4', bluz: '#fffaf0' }, etek: '#7a86b4', alt: '#7a86b4', altKoyu: '#646f9a', corap: '#e6d8c6', ayakkabi: '#a87a70', omuz: 0.98,
  },
  babaM: {
    modern: true, deri: '#e8b48e', deriKoyu: '#cb8f69', burun: '#dba27c', yanak: '#e08470', kas: '#4a3428', biyik: '#4a3428', iris: '#4a3422',
    sac: { tip: 'kisa', renk: '#4f382c', isik: '#7a5e4e' }, ust: { tip: 'hirkaE', renk: '#c8a878', isik: '#e0c8a0', bant: '#a8885a', gomlek: '#fffaf0' }, alt: '#6a6470', altKoyu: '#56505c', corap: '#6a6470', ayakkabi: '#5a4238', omuz: 1.12,
  },
  // genç sahabi: yalnız arkadan görünür, yüzü hiçbir karede çizilmez
  sahabi: {
    deri: '#dfae84', deriKoyu: '#c38f66', burun: '#d29c74', yanak: '#db8a70', kas: '#3a2618', iris: '#4a2c14', sac: { tip: 'sarik', renk: '#f6edd8', golge: '#cdbb94', sac: '#33211a' },
    ust: { tip: 'kaftan', renk: '#2f7478', isik: '#4f9a9a', ic: '#f3e8cd', cizgi: '#e2c98a', kusak: '#c98a3c', kusakKoyu: '#9c6628', sirma: '#e6c06a' }, entari: true, alt: '#2f7478', corap: '#efe3c8', ayakkabi: '#6b4228', omuz: 1.06,
  },
  // annesi (yaşlılığı)
  anne: {
    kadin: true, yasli: true, deri: '#e6b892', deriKoyu: '#c9966e', burun: '#d8a67e', yanak: '#e08e7a', kas: '#cfc4b8', kasKontur: true, iris: '#5a4028', sac: { tip: 'basortu', renk: '#f3e6cf', koyu: '#cdb893' },
    ust: { tip: 'kaftan', renk: '#a65a68', isik: '#c27c86', ic: '#f7ead0', cizgi: '#ecc79a', kusak: '#d9a24c', kusakKoyu: '#ac7c34', sirma: '#e6c06a' }, entari: true, alt: '#a65a68', corap: '#f3e4c6', ayakkabi: '#8a4a44', omuz: 0.96,
  },
  // annesinin gençliği
  anneG: {
    kadin: true, deri: '#f0c49e', deriKoyu: '#d6a27a', burun: '#e4b08a', yanak: '#ee9280', kas: '#4a2e20', iris: '#5a3c20', sac: { tip: 'basortu', renk: '#f7ead2', koyu: '#d2bd96' },
    ust: { tip: 'kaftan', renk: '#c0506a', isik: '#da7688', ic: '#f7ead0', cizgi: '#f0cfa0', kusak: '#e0a84c', kusakKoyu: '#b28236', sirma: '#ecc870' }, entari: true, alt: '#c0506a', corap: '#f3e4c6', ayakkabi: '#8a4a44', omuz: 0.98,
  },
  cocuk: {
    cocuk: 0.62, deri: '#f3c8a2', deriKoyu: '#dcaa82', burun: '#eab792', yanak: '#ef9480', kas: '#5a3a22', iris: '#6b4322', sac: { tip: 'takke', renk: '#4a2e20', takke: '#f0d59a', golge: '#c9a45c', boy: 1.24 },
    ust: { tip: 'kaftan', renk: '#4fa09a', isik: '#74bfb6', ic: '#f7ead0', cizgi: '#e2c98a', kusak: '#d59b48', kusakKoyu: '#b07c34', sirma: '#efcb74' }, entari: true, alt: '#4fa09a', corap: '#f7eed8', ayakkabi: '#8a5a38', omuz: 0.94,
  },
  kisi1: {
    deri: '#d59f74', deriKoyu: '#b98158', burun: '#c98f66', yanak: '#d07f62', kas: '#2c1c12', iris: '#4a2c14', sac: { tip: 'sarik', renk: '#efe4cc', golge: '#c9b68e', sac: '#2c1c12' },
    ust: { tip: 'kaftan', renk: '#96804e', isik: '#b09a68', ic: '#f0e4c8', cizgi: '#d9c79c', kusak: '#6d4a30', kusakKoyu: '#543722', sirma: '#a58c56' }, entari: true, alt: '#96804e', corap: '#e4d3ac', ayakkabi: '#6b4a30', omuz: 1.1,
  },
  kisi2: {
    deri: '#a97149', deriKoyu: '#8c5936', burun: '#9c653f', yanak: '#b86850', kas: '#1f130c', iris: '#321c0c', sac: { tip: 'sarik', renk: '#dcbc86', golge: '#b08f58', sac: '#1f130c' },
    ust: { tip: 'kaftan', renk: '#a4604a', isik: '#bf7e64', ic: '#f0e2c4', cizgi: '#d6b88c', kusak: '#5d4a34', kusakKoyu: '#473725', sirma: '#a58c56' }, entari: true, alt: '#a4604a', corap: '#e4d3ac', ayakkabi: '#5b3d28', omuz: 1.12,
  },
  kisi3: {
    yasli: true, deri: '#e0ae86', deriKoyu: '#c58e66', burun: '#d49c76', yanak: '#dc8a70', kas: '#e8e0d0', kasKontur: true, iris: '#5a4428', sac: { tip: 'sarik', renk: '#fbf6ea', golge: '#d4c8ae', sac: '#e8e0d0' },
    ust: { tip: 'kaftan', renk: '#6c6a8e', isik: '#8a88aa', ic: '#efe5cc', cizgi: '#d2c4a0', kusak: '#8b6a42', kusakKoyu: '#6c5030', sirma: '#a58c56' }, entari: true, alt: '#6c6a8e', corap: '#e4d3ac', ayakkabi: '#6b4a30', omuz: 1.08,
  },
};

// ---------------------------------------------------------------- gerçekçi görünüm: oran, ışık-gölge, doğal göz, burun, dudak ve saç
const basOran = K => K.cocuk ? 0.88 : 0.8;                       // baş küçülür, çene yerinde kalır
const basKucult = (ctx, K, R) => { const h = basOran(K); ctx.translate(0, R * (1 - h) * 0.94); ctx.scale(h, h); };
const acikRenk = (h, u) => hexKar(h, '#fff6e4', u), koyuRenk = (h, u) => hexKar(h, '#2a1626', u);
const kumasG = (ctx, renk, a, b) => { if (typeof renk !== 'string' || renk[0] !== '#' || renk.length !== 7) return renk; const g = ctx.createLinearGradient(a, 0, b, 0); g.addColorStop(0, acikRenk(renk, 0.16)); g.addColorStop(0.36, renk); g.addColorStop(0.72, koyuRenk(renk, 0.1)); g.addColorStop(1, koyuRenk(renk, 0.3)); return g; };
const yumusakLeke = (ctx, x, y, rx, ry, renk, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(renk, a)); g.addColorStop(0.55, rgba(renk, a * 0.5)); g.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); };
function tup(ctx, noktalar, kalinlik, renk, kontur = true) {
  const yol = (dx, dy) => { ctx.beginPath(); ctx.moveTo(noktalar[0][0] + dx, noktalar[0][1] + dy); for (const n of noktalar.slice(1)) ctx.lineTo(n[0] + dx, n[1] + dy); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; yol(0, 0);
  if (kontur) { ctx.strokeStyle = KONTUR; ctx.lineWidth = kalinlik + LW * 1.7; ctx.stroke(); }
  ctx.strokeStyle = renk; ctx.lineWidth = kalinlik; ctx.stroke(); if (kalinlik < 12) return; const d = kalinlik;
  for (let i = 0; i < 7; i++) { const v = i / 6; yol(kar(0.17, 0.4, v) * d, kar(0.05, 0.12, v) * d); ctx.strokeStyle = 'rgba(38,16,46,0.052)'; ctx.lineWidth = kar(0.62, 0.15, v) * d; ctx.stroke(); } for (let i = 0; i < 5; i++) { const v = i / 4; yol(kar(-0.1, -0.24, v) * d, kar(-0.02, -0.07, v) * d); ctx.strokeStyle = 'rgba(255,246,224,0.05)'; ctx.lineWidth = kar(0.66, 0.2, v) * d; ctx.stroke(); }
}
// yüzün dış hattı: şakak, elmacık, çene
function yuzYol(ctx, K, R) {
  const c = K.cocuk ? 1 : 0, k = K.kadin ? 1 : 0, j = 0.8 + 0.1 * c - 0.05 * k, cy = 1.05 - 0.03 * c, cw = 0.4 + 0.06 * c - 0.05 * k;
  ctx.beginPath(); ctx.moveTo(-0.93 * R, -0.2 * R); ctx.bezierCurveTo(-0.98 * R, -0.86 * R, -0.54 * R, -1.05 * R, 0, -1.05 * R); ctx.bezierCurveTo(0.54 * R, -1.05 * R, 0.98 * R, -0.86 * R, 0.93 * R, -0.2 * R);
  ctx.bezierCurveTo(0.95 * R, 0.24 * R, j * R, 0.6 * R, cw * R, 0.92 * R); ctx.quadraticCurveTo(0.2 * R, cy * R, 0, cy * R); ctx.quadraticCurveTo(-0.2 * R, cy * R, -cw * R, 0.92 * R); ctx.bezierCurveTo(-j * R, 0.6 * R, -0.95 * R, 0.24 * R, -0.93 * R, -0.2 * R); ctx.closePath();
}
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const c = !!K.cocuk, a = (c ? 0.225 : 0.205) * R, h0 = (c ? 0.165 : 0.125) * R * (tip === 'genis' ? 1.22 : 1), CZ = '#33201f';
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (tip === 'mutlu' || tip === 'kapali' || tip === 'sikik') {
    const m = tip === 'mutlu', yy = m ? 0.05 * R : -0.01 * R, q = m ? -0.17 * R : 0.14 * R, ql = tip === 'sikik' ? 0.03 * R : q;
    yumusakLeke(ctx, 0, m ? -0.03 * R : 0, a * 1.2, h0 * 1.3, K.deriKoyu, 0.34); ctx.strokeStyle = CZ; ctx.lineWidth = 0.044 * R; ctx.beginPath(); ctx.moveTo(-a, yy); ctx.quadraticCurveTo(0, yy + ql, a, yy); ctx.stroke();
    ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.3), 0.5); ctx.lineWidth = 0.022 * R; ctx.beginPath(); if (m) { ctx.moveTo(-a * 0.7, yy + 0.07 * R); ctx.quadraticCurveTo(0, yy + 0.02 * R, a * 0.7, yy + 0.07 * R); } else { ctx.moveTo(-a * 0.9, yy - 0.09 * R); ctx.quadraticCurveTo(0, yy - 0.11 * R, a * 0.9, yy - 0.08 * R); } ctx.stroke();
    ctx.strokeStyle = CZ; ctx.lineWidth = 0.02 * R; for (const u of K.kadin || c ? [0.45, 0.68, 0.88] : [0.8]) { const X = s * a * (2 * u - 1), Y = yy + 2 * u * (1 - u) * ql; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + s * 0.035 * R, Y + (m ? -0.035 : 0.045) * R); ctx.stroke(); }
    ctx.restore(); return;
  }
  const kap = tip === 'yari' ? (c ? 0.2 : 0.3) : tip === 'bezgin' ? 0.46 : Math.min(1, kapak), U = h0 / 0.75 * kar(1, -0.62, kap), L = h0 / 0.75 * 0.86, yi = 0.02 * R, yd = -0.018 * R, xi = -s * a, xd = s * a;
  const goz = () => { ctx.beginPath(); ctx.moveTo(xi, yi); ctx.bezierCurveTo(xi * 0.5, yi - U * 1.04, xd * 0.42, yd - U, xd, yd); ctx.bezierCurveTo(xd * 0.5, yd + L, xi * 0.5, yi + L, xi, yi); ctx.closePath(); };
  yumusakLeke(ctx, 0, -0.03 * R, a * 1.35, h0 * 1.9, K.deriKoyu, 0.4); goz(); const bg = ctx.createLinearGradient(0, -h0, 0, h0); bg.addColorStop(0, '#d9d2d4'); bg.addColorStop(0.45, '#fbf8f4'); bg.addColorStop(1, '#f4ece8'); ctx.fillStyle = bg; ctx.fill(); ctx.save(); goz(); ctx.clip();
  const ir = (c ? 0.132 : 0.112) * R, ix = bak[0] * a * 0.42, iy = Math.max(-1, Math.min(1, bak[1])) * h0 * 0.52 + (kap > 0.3 ? h0 * 0.22 : 0), ig = ctx.createRadialGradient(ix, iy + ir * 0.3, ir * 0.1, ix, iy, ir); ig.addColorStop(0, acikRenk(K.iris || '#5a3c20', 0.34)); ig.addColorStop(0.62, K.iris || '#5a3c20'); ig.addColorStop(1, koyuRenk(K.iris || '#5a3c20', 0.62));
  ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#140c10'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.46, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.4, ir * 0.25, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(ix + ir * 0.36, iy + ir * 0.42, ir * 0.16, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,34,0.30)'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.moveTo(xi, yi); ctx.bezierCurveTo(xi * 0.5, yi - U * 1.04, xd * 0.42, yd - U, xd, yd); ctx.stroke(); ctx.fillStyle = rgba('#d98a80', 0.6); ctx.beginPath(); ctx.arc(xi * 0.94, yi, 0.022 * R, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.35), 0.55); ctx.lineWidth = 0.02 * R; ctx.beginPath(); ctx.moveTo(xi * 0.8, yi + L * 0.36); ctx.bezierCurveTo(xi * 0.45, yi + L * 0.98, xd * 0.5, yd + L * 1.02, xd, yd); ctx.stroke();
  ctx.strokeStyle = CZ; ctx.lineWidth = (K.kadin ? 0.045 : 0.038) * R; ctx.beginPath(); ctx.moveTo(xi, yi); ctx.bezierCurveTo(xi * 0.5, yi - U * 1.04, xd * 0.42, yd - U, xd * 1.03, yd); ctx.stroke();
  if (K.kadin || c) { ctx.lineWidth = 0.017 * R; for (const u of [0.76, 0.88, 1]) { const v = 1 - u, X = v * v * v * xi + 3 * v * v * u * xi * 0.5 + 3 * v * u * u * xd * 0.42 + u * u * u * xd, Y = v * v * v * yi + 3 * v * v * u * (yi - U * 1.04) + 3 * v * u * u * (yd - U) + u * u * u * yd; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + s * 0.035 * R, Y - 0.012 * R, X + s * 0.05 * R, Y - (K.kadin ? 0.042 : 0.03) * R); ctx.stroke(); } }
  ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.3), 0.5); ctx.lineWidth = 0.022 * R; ctx.beginPath(); ctx.moveTo(xi * 0.86, yi - 0.05 * R - Math.max(0, U) * 0.4); ctx.bezierCurveTo(xi * 0.4, yi - h0 * 1.62, xd * 0.4, yd - h0 * 1.62, xd * 0.98, yd - 0.055 * R); ctx.stroke();
  ctx.restore();
}
function burunCiz(ctx, K, R) {
  const c = K.cocuk ? 0.8 : K.kadin ? 0.86 : 1, D = koyuRenk(K.deriKoyu, 0.18); ctx.save(); ctx.translate(0, 0.02 * R); ctx.lineCap = 'round'; yumusakLeke(ctx, 0.11 * c * R, 0.2 * R, 0.09 * R, 0.26 * R, K.deriKoyu, 0.5); yumusakLeke(ctx, 0.015 * R, 0.33 * R, 0.17 * c * R, 0.13 * c * R, K.burun, 0.95); yumusakLeke(ctx, 0.02 * R, 0.43 * R, 0.17 * c * R, 0.06 * R, K.deriKoyu, 0.75); yumusakLeke(ctx, -0.03 * R, 0.14 * R, 0.05 * R, 0.24 * R, acikRenk(K.deri, 0.7), 0.42); yumusakLeke(ctx, -0.035 * R, 0.31 * R, 0.06 * R, 0.05 * R, '#ffffff', 0.45);
  ctx.strokeStyle = rgba(D, 0.85); ctx.lineWidth = 0.026 * R; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.135 * c * R, 0.3 * R); ctx.quadraticCurveTo(s * 0.185 * c * R, 0.38 * R, s * 0.115 * c * R, 0.415 * R); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-0.06 * c * R, 0.425 * R); ctx.quadraticCurveTo(0, 0.45 * R, 0.06 * c * R, 0.425 * R); ctx.stroke(); ctx.fillStyle = rgba('#4a2424', 0.62); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.068 * c * R, 0.412 * R, 0.03 * c * R, 0.015 * R, -s * 0.3, 0, 7); ctx.fill(); } ctx.restore();
}
function agizCiz(ctx, K, R, a) {
  const S = { A: [0.34, 1.0, 0, 0.6], E: [0.37, 0.72, 0, 0.9], I: [0.39, 0.5, 0, 1], O: [0.25, 0.9, 1, 0.3], U: [0.2, 0.7, 1, 0], M: [0.32, 0.1, 0, 0], '-': [0.34, 1, 0.2, 0.5] };
  const [gen0, yuk, yuv, dis] = S[a.sekil] || S['-'], gu = a.gulum || 0, sm = a.smirk || 0, c = K.cocuk ? 0.86 : 1, w = gen0 * R * (1 + (a.genis || 0)) * (K.kadin ? 0.95 : 1.04) * c * (1 + 0.24 * Math.max(0, gu)), h = sinirla(a.acik) * 0.3 * R * yuk;
  const du = K.ruj || hexKar(K.deriKoyu, K.kadin ? '#cc5c62' : K.cocuk ? '#d8706c' : '#b4605a', K.kadin ? 0.62 : 0.46), da = K.ruj || hexKar(du, K.deri, 0.24), KC = '#5a2a2c', uc = -gu * 0.075 * R, us = uc - sm * 0.07 * R; ctx.save(); ctx.translate((a.kay || 0) * R, 0.655 * R); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  yumusakLeke(ctx, 0, 0.135 * R + h * 0.6, w * 0.6, 0.05 * R, K.deriKoyu, 0.55);
  if (h < 0.035 * R) {
    const oy = (0.012 + gu * 0.07) * R, D = K.cocuk ? 0.8 : 1; ctx.beginPath(); ctx.moveTo(-w / 2, uc); ctx.bezierCurveTo(-w * 0.28, uc * 0.5 - 0.046 * R * D, -w * 0.12, oy - 0.085 * R * D, 0, oy - 0.056 * R * D); ctx.bezierCurveTo(w * 0.12, oy - 0.085 * R * D, w * 0.28, us * 0.5 - 0.046 * R * D, w / 2, us); ctx.quadraticCurveTo(0, oy * 2 - uc * 0.2 + 0.01 * R, -w / 2, uc); ctx.closePath(); ctx.fillStyle = du; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-w * 0.42, uc * 0.72); ctx.quadraticCurveTo(0, oy * 2 + 0.005 * R, w * 0.42, us * 0.72); ctx.quadraticCurveTo(w * 0.2, oy + 0.112 * R * D, 0, oy + 0.108 * R * D); ctx.quadraticCurveTo(-w * 0.2, oy + 0.112 * R * D, -w * 0.42, uc * 0.72); ctx.closePath(); ctx.fillStyle = da; ctx.fill(); yumusakLeke(ctx, -w * 0.06, oy + 0.055 * R, w * 0.2, 0.024 * R, '#ffffff', 0.34);
    ctx.strokeStyle = KC; ctx.lineWidth = 0.03 * R; ctx.beginPath(); ctx.moveTo(-w / 2, uc); if (a.duz) ctx.lineTo(w / 2, uc); else ctx.quadraticCurveTo(0, oy * 2 - uc * 0.2 + 0.006 * R, w / 2, us); ctx.stroke(); if (gu > 0.55) { ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.2), 0.55 * Math.min(1, (gu - 0.55) * 3)); ctx.lineWidth = 0.022 * R; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (w / 2 - 0.01 * R), uc - 0.005 * R, 0.07 * R, s > 0 ? -0.9 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.9); ctx.stroke(); } } ctx.restore(); return;
  }
  const ust = h * 0.32, alt = h * 0.72 + gu * 0.05 * R, yol = (e = 0) => { const us2 = 0.55 + 0.6 * yuv; ctx.beginPath(); for (let i = 0; i <= 36; i++) { const th = i / 36 * Math.PI * 2, c2 = Math.cos(th), s = Math.sin(th), x = (w / 2 + e * 0.7) * Math.sign(c2) * Math.pow(Math.abs(c2), us2), y = (s < 0 ? s * (ust + e * (1 + 0.18 * Math.cos(th * 2 + Math.PI))) : s * (alt + e * 1.25)) - gu * 0.07 * R * c2 * c2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); };
  yol(0.048 * R * c); const lg = ctx.createLinearGradient(0, -ust - 0.05 * R, 0, alt + 0.07 * R); lg.addColorStop(0, du); lg.addColorStop(0.5, du); lg.addColorStop(1, da); ctx.fillStyle = lg; ctx.fill(); yol(); ctx.fillStyle = '#4a161e'; ctx.fill(); ctx.save(); yol(); ctx.clip(); ctx.fillStyle = '#c4585e'; ctx.beginPath(); ctx.ellipse(0, alt * 1.0, w * 0.34, Math.max(alt * 0.5, 0.05 * R), 0, 0, 7); ctx.fill(); if (dis > 0.05) { ctx.fillStyle = '#f6f0ea'; ctx.beginPath(); ctx.roundRect(-w * 0.38, -ust - R, w * 0.76, R + 0.075 * R * dis, 0.03 * R); ctx.fill(); ctx.strokeStyle = 'rgba(90,50,50,0.16)'; ctx.lineWidth = 0.012 * R; for (const q of [-0.2, -0.07, 0.07, 0.2]) { ctx.beginPath(); ctx.moveTo(q * w, -ust - 0.05 * R); ctx.lineTo(q * w, 0.075 * R * dis - ust); ctx.stroke(); } } yumusakLeke(ctx, 0, -ust, w * 0.6, 0.06 * R, '#2a0a12', 0.4); ctx.restore(); yol(); ctx.strokeStyle = rgba(KC, 0.75); ctx.lineWidth = 0.02 * R; ctx.stroke(); ctx.restore();
}
function kasCiz(ctx, K, R, s, kas) {
  const tek = s > 0 ? (kas.tekSag || 0) : 0, y = -0.265 * R - ((kas.yuk || 0) + tek) * 0.085 * R, ic = (kas.kiz || 0) * 0.1 * R - (kas.yuk || 0) * 0.05 * R - 0.025 * R, k = (K.kadin ? 0.034 : K.cocuk ? 0.036 : 0.052) * R, X = q => s * q * R, dis = y + 0.045 * R - ic * 0.25, tepe = y - 0.055 * R - tek * 0.05 * R;
  const yol = () => { ctx.beginPath(); ctx.moveTo(X(0.15), y + ic - k * 0.6); ctx.quadraticCurveTo(X(0.4), tepe - k, X(0.6), dis); ctx.quadraticCurveTo(X(0.4), tepe + k * 1.1, X(0.16), y + ic + k); ctx.closePath(); }; yol(); ctx.fillStyle = rgba(K.kas, 0.78); ctx.fill(); ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = rgba(koyuRenk(K.kas, 0.4), 0.5); ctx.lineWidth = 0.014 * R; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = i / 8, x = X(0.15 + 0.43 * u), yy = kar(kar(y + ic, tepe, u), kar(tepe, dis, u), u); ctx.beginPath(); ctx.moveTo(x - s * 0.02 * R, yy + k); ctx.lineTo(x + s * 0.05 * R, yy - k * 1.1); ctx.stroke(); } ctx.restore();
}
// saç telleri: verilen hat içinde ayrımdan yanlara akan açık/koyu tutamlar
function sacTel(ctx, hat, s, R, ayr = 0.3, n = 30, tepe = -1.28) {
  ctx.save(); hat(); ctx.clip(); const g = ctx.createRadialGradient(-0.42 * R, -0.9 * R, 0.05 * R, -0.1 * R, -0.4 * R, 1.35 * R); g.addColorStop(0, rgba(s.isik || acikRenk(s.renk, 0.3), 0.75)); g.addColorStop(0.45, rgba(s.renk, 0)); g.addColorStop(1, rgba(koyuRenk(s.renk, 0.6), 0.6)); ctx.fillStyle = g; ctx.fillRect(-1.6 * R, -1.8 * R, 3.2 * R, 3.4 * R); const r = rastgele(17); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = i / (n - 1), y = u < 0.4 ? -1 : 1, q = u < 0.4 ? 1 - u / 0.4 : (u - 0.4) / 0.6, x0 = ayr + y * 0.05 * r(), x2 = ayr + y * (0.12 + (y < 0 ? 1.28 + ayr * 0.4 : 1.0 - ayr) * (0.12 + 0.95 * q)), y2 = -0.42 + 0.62 * q * q + (r() - 0.5) * 0.1, cx = kar(x0, x2, 0.72), cy = tepe + 0.08 + 0.32 * q; ctx.strokeStyle = i % 3 ? rgba(koyuRenk(s.renk, 0.42), 0.34) : rgba(s.isik || acikRenk(s.renk, 0.35), 0.5); ctx.lineWidth = (0.018 + 0.03 * r()) * R; ctx.beginPath(); ctx.moveTo(x0 * R, tepe * R); ctx.quadraticCurveTo(cx * R, cy * R, x2 * R, y2 * R); ctx.stroke(); } ctx.restore();
}
function kisaSac(ctx, K, R) {
  const s = K.sac, hat = () => { ctx.beginPath(); ctx.moveTo(-0.95 * R, 0.16 * R); ctx.bezierCurveTo(-1.1 * R, -0.62 * R, -0.82 * R, -1.26 * R, -0.08 * R, -1.29 * R); ctx.bezierCurveTo(0.7 * R, -1.34 * R, 1.12 * R, -0.7 * R, 0.95 * R, 0.16 * R); ctx.lineTo(0.85 * R, 0.1 * R); ctx.quadraticCurveTo(0.88 * R, -0.3 * R, 0.7 * R, -0.48 * R); ctx.quadraticCurveTo(0.5 * R, -0.62 * R, 0.3 * R, -0.66 * R); ctx.quadraticCurveTo(-0.06 * R, -0.5 * R, -0.42 * R, -0.52 * R); ctx.quadraticCurveTo(-0.66 * R, -0.48 * R, -0.76 * R, -0.34 * R); ctx.quadraticCurveTo(-0.87 * R, -0.16 * R, -0.85 * R, 0.1 * R); ctx.closePath(); };
  hat(); boya(ctx, s.renk, KONTUR, LW); sacTel(ctx, hat, s, R, 0.32);
}
function daginSac(ctx, K, R) {
  const s = K.sac, hat = () => { const Q = (a, b, c, d) => ctx.quadraticCurveTo(a * R, b * R, c * R, d * R); ctx.beginPath(); ctx.moveTo(-0.95 * R, 0.16 * R); Q(-1.1, -0.26, -1.04, -0.6); Q(-1.1, -0.7, -1.16, -0.78); Q(-0.98, -0.88, -0.84, -1.02); Q(-0.8, -1.14, -0.74, -1.22); Q(-0.56, -1.18, -0.4, -1.2); Q(-0.24, -1.32, -0.02, -1.38); Q(0.02, -1.3, 0.16, -1.26); Q(0.34, -1.34, 0.56, -1.32); Q(0.56, -1.22, 0.7, -1.1); Q(0.9, -1.04, 1.04, -0.9); Q(0.98, -0.76, 1.03, -0.56); Q(1.1, -0.26, 0.95, 0.16);
    ctx.lineTo(0.85 * R, 0.08 * R); Q(0.89, -0.26, 0.76, -0.48); Q(0.66, -0.42, 0.52, -0.4); Q(0.52, -0.5, 0.42, -0.6); Q(0.26, -0.46, 0.05, -0.42); Q(0.08, -0.52, 0.0, -0.62); Q(-0.2, -0.46, -0.46, -0.42); Q(-0.44, -0.5, -0.52, -0.6); Q(-0.84, -0.4, -0.85, 0.08); ctx.closePath(); };
  hat(); boya(ctx, s.renk, KONTUR, LW); sacTel(ctx, hat, s, R, 0.18, 34, -1.3);
}
function basortuKumas(ctx, s, R, y0, y1) { const g = ctx.createLinearGradient(-1.2 * R, y0 * R, 1.2 * R, y1 * R); g.addColorStop(0, acikRenk(s.renk, 0.4)); g.addColorStop(0.42, s.renk); g.addColorStop(1, hexKar(s.renk, koyuRenk(s.koyu, 0.2), 0.72)); return g; }
function basortuArka(ctx, K, R) {
  const s = K.sac; ctx.beginPath(); ctx.moveTo(-1.1 * R, -0.1 * R); ctx.bezierCurveTo(-1.2 * R, -1.38 * R, 1.2 * R, -1.38 * R, 1.1 * R, -0.1 * R); ctx.quadraticCurveTo(1.2 * R, 0.9 * R, 1.5 * R, 1.75 * R); ctx.lineTo(-1.5 * R, 1.75 * R); ctx.quadraticCurveTo(-1.2 * R, 0.9 * R, -1.1 * R, -0.1 * R); ctx.closePath(); boya(ctx, hexKar(s.renk, s.koyu, 0.45), KONTUR, LW);
}
function basortuOn(ctx, K, R) {
  const s = K.sac, dis = () => { ctx.moveTo(-1.08 * R, 0.1 * R); ctx.bezierCurveTo(-1.16 * R, -0.86 * R, -0.68 * R, -1.3 * R, 0, -1.3 * R); ctx.bezierCurveTo(0.68 * R, -1.3 * R, 1.16 * R, -0.86 * R, 1.08 * R, 0.1 * R); ctx.bezierCurveTo(1.06 * R, 0.62 * R, 0.66 * R, 1.16 * R, 0, 1.2 * R); ctx.bezierCurveTo(-0.66 * R, 1.16 * R, -1.06 * R, 0.62 * R, -1.08 * R, 0.1 * R); }, ic = () => { ctx.moveTo(0, -0.74 * R); ctx.bezierCurveTo(-0.52 * R, -0.74 * R, -0.82 * R, -0.42 * R, -0.82 * R, 0.0); ctx.bezierCurveTo(-0.82 * R, 0.44 * R, -0.56 * R, 0.96 * R, 0, 1.0 * R); ctx.bezierCurveTo(0.56 * R, 0.96 * R, 0.82 * R, 0.44 * R, 0.82 * R, 0.0); ctx.bezierCurveTo(0.82 * R, -0.42 * R, 0.52 * R, -0.74 * R, 0, -0.74 * R); };
  ctx.save(); ctx.beginPath(); ic(); ctx.closePath(); ctx.clip(); ctx.strokeStyle = 'rgba(60,26,40,0.16)'; for (const w of [0.3, 0.18, 0.09]) { ctx.lineWidth = w * R; ctx.beginPath(); ic(); ctx.stroke(); } ctx.restore();
  const halka = () => { ctx.beginPath(); dis(); ctx.closePath(); ic(); ctx.closePath(); }; halka(); ctx.fillStyle = basortuKumas(ctx, s, R, -1.2, 1.0); ctx.fill('evenodd'); ctx.save(); halka(); ctx.clip('evenodd'); ctx.lineCap = 'round';
  for (const [a, w, r, al] of [[-1, 0.07, 0.94, 0.34], [-1, 0.045, 1.05, 0.26], [1, 0.08, 0.93, 0.42], [1, 0.06, 1.04, 0.34], [1, 0.04, 1.13, 0.24]]) { ctx.strokeStyle = rgba(koyuRenk(s.koyu, 0.24), al); ctx.lineWidth = w * R; ctx.beginPath(); ctx.moveTo(a * 0.1 * R, -r * 1.02 * R); ctx.bezierCurveTo(a * 0.74 * r * R, -r * 0.98 * R, a * 0.98 * r * R, -0.3 * R, a * 0.9 * r * R, 0.28 * R); ctx.quadraticCurveTo(a * 0.76 * r * R, 0.84 * R, a * 0.1 * R, 1.1 * R); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.moveTo(-0.92 * R, -0.36 * R); ctx.quadraticCurveTo(-0.78 * R, -0.94 * R, -0.22 * R, -1.08 * R); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.62; ctx.beginPath(); dis(); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ic(); ctx.closePath(); ctx.stroke();
}
function sakalTam(ctx, K, R, don) {
  const sk = K.sakal, renk = sk.renk; ctx.save(); yuzYol(ctx, K, R * 1.03); ctx.clip(); const hat = () => { ctx.beginPath(); ctx.moveTo(-1.0 * R, -0.06 * R); ctx.quadraticCurveTo(-0.84 * R, 0.4 * R, -0.46 * R, 0.5 * R); ctx.quadraticCurveTo(-0.2 * R, 0.44 * R, 0, 0.5 * R); ctx.quadraticCurveTo(0.2 * R, 0.44 * R, 0.46 * R, 0.5 * R); ctx.quadraticCurveTo(0.84 * R, 0.4 * R, 1.0 * R, -0.06 * R); ctx.lineTo(1.2 * R, 1.3 * R); ctx.lineTo(-1.2 * R, 1.3 * R); ctx.closePath(); };
  hat(); const g = ctx.createLinearGradient(-0.8 * R, 0, 0.9 * R, 0.6 * R); g.addColorStop(0, acikRenk(renk, 0.12)); g.addColorStop(0.5, renk); g.addColorStop(1, koyuRenk(renk, 0.4)); ctx.globalAlpha *= 0.93; ctx.fillStyle = g; ctx.fill(); hat(); ctx.clip(); const r = rastgele(9); ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = (r() * 2 - 1) * 0.92, y = 0.05 + r() * 1.0; ctx.strokeStyle = i % 3 ? rgba(koyuRenk(renk, 0.5), 0.4) : rgba(acikRenk(renk, 0.34), 0.42); ctx.lineWidth = 0.018 * R; ctx.beginPath(); ctx.moveTo(x * R, y * R); ctx.lineTo((x * 0.95 + 0.01) * R, (y + 0.11) * R); ctx.stroke(); } ctx.restore(); yumusakLeke(ctx, don, 0.68 * R, 0.27 * R, 0.13 * R, K.deri, 0.95); yumusakLeke(ctx, don, 0.68 * R, 0.24 * R, 0.11 * R, K.deri, 0.9);
}
// ayakkabı: burnu ışıklı, tabanı koyu
function ayakkabiG(ctx, x, y, rx, ry, renk) { const g = ctx.createLinearGradient(x - rx * 0.5, y - ry, x + rx * 0.5, y + ry); g.addColorStop(0, acikRenk(renk, 0.3)); g.addColorStop(0.45, renk); g.addColorStop(1, koyuRenk(renk, 0.5)); ctx.beginPath(); ctx.moveTo(x - rx, y + ry * 0.5); ctx.bezierCurveTo(x - rx * 1.05, y - ry * 0.5, x - rx * 0.6, y - ry * 1.1, x, y - ry * 1.1); ctx.bezierCurveTo(x + rx * 0.6, y - ry * 1.1, x + rx * 1.05, y - ry * 0.5, x + rx, y + ry * 0.5); ctx.quadraticCurveTo(x, y + ry * 1.15, x - rx, y + ry * 0.5); ctx.closePath(); boya(ctx, g, KONTUR, LW); ctx.strokeStyle = 'rgba(30,14,20,0.55)'; ctx.lineWidth = ry * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - rx * 0.92, y + ry * 0.55); ctx.quadraticCurveTo(x, y + ry * 1.08, x + rx * 0.92, y + ry * 0.55); ctx.stroke(); yumusakLeke(ctx, x - rx * 0.2, y - ry * 0.35, rx * 0.42, ry * 0.34, '#ffffff', 0.3); }

// kabarık "pos" saç (peruk gibi): arkada başı saran yumak, önde düzensiz perçem, birkaç kır tutam
function posArka(ctx, K, R) {
  daireKumesi(ctx, [[-0.95 * R, -0.15 * R, 0.5 * R], [0.95 * R, -0.15 * R, 0.5 * R], [-0.6 * R, -0.78 * R, 0.56 * R], [0.6 * R, -0.78 * R, 0.56 * R],
    [0, -0.98 * R, 0.6 * R], [-1.08 * R, 0.32 * R, 0.36 * R], [1.08 * R, 0.32 * R, 0.36 * R]], K.sac.renk, LW);
}
function posOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.0);
  ctx.bezierCurveTo(-1.1 * R, -0.95 * R, -0.5 * R, -1.32 * R, 0.05 * R, -1.3 * R);
  ctx.bezierCurveTo(0.65 * R, -1.3 * R, 1.12 * R, -0.95 * R, 1.02 * R, 0.0);
  const dis = [[0.9, -0.3], [0.72, -0.5], [0.55, -0.32], [0.36, -0.55], [0.15, -0.36], [-0.05, -0.58], [-0.25, -0.38], [-0.45, -0.6], [-0.62, -0.38], [-0.8, -0.55], [-0.92, -0.2]];
  for (const [x, y] of dis) ctx.lineTo(x * R, y * R);
  ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * R;
  ctx.beginPath(); ctx.arc(-0.1 * R, -0.3 * R, 0.85 * R, derece(-150), derece(-115)); ctx.stroke();
  if (s.gri) {
    ctx.strokeStyle = s.gri; ctx.lineWidth = 0.06 * R;
    for (const [x0, y0, x1, y1] of [[-0.75, -0.95, -0.55, -0.6], [0.45, -1.15, 0.3, -0.7], [0.85, -0.7, 0.7, -0.4]]) { ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo((x0 + x1) / 2 * R + 0.06 * R, (y0 + y1) / 2 * R, x1 * R, y1 * R); ctx.stroke(); }
  }
}

// steteskop: boynun iki yanından inen hortum + göğüste kulaklık ucu (gövde koordinatı, Rb)
function steteskop(ctx, R) {
  tup(ctx, [[-0.42 * R, -0.02 * R], [-0.5 * R, 0.6 * R], [-0.3 * R, 1.25 * R], [0.05 * R, 1.55 * R]], 0.09 * R, '#4a4e58');
  tup(ctx, [[0.42 * R, -0.02 * R], [0.5 * R, 0.6 * R], [0.35 * R, 1.1 * R]], 0.09 * R, '#4a4e58');
  daire(ctx, 0.35 * R, 1.16 * R, 0.08 * R, '#c9ced6', LW * 0.6);
  daire(ctx, 0.08 * R, 1.62 * R, 0.2 * R, '#c9ced6', LW * 0.8);
  daire(ctx, 0.08 * R, 1.62 * R, 0.1 * R, '#9aa1ab', LW * 0.5);
}
// hemşire bonesi (topuzun önünde, alnın üstünde)
function boneCiz(ctx, K, R) {
  ctx.beginPath(); ctx.moveTo(-0.62 * R, -0.78 * R); ctx.lineTo(-0.5 * R, -1.28 * R); ctx.quadraticCurveTo(0, -1.4 * R, 0.5 * R, -1.28 * R); ctx.lineTo(0.62 * R, -0.78 * R);
  ctx.quadraticCurveTo(0, -0.9 * R, -0.62 * R, -0.78 * R); ctx.closePath(); boya(ctx, K.bone, KONTUR, LW);
  ctx.strokeStyle = '#3f8f8a'; ctx.lineWidth = 0.09 * R; ctx.beginPath(); ctx.moveTo(-0.58 * R, -0.95 * R); ctx.quadraticCurveTo(0, -1.06 * R, 0.58 * R, -0.95 * R); ctx.stroke();
}

function daire(ctx, x, y, r, dolgu, lw = LW) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, dolgu, KONTUR, lw); }

// birleşik daire kümesi: dış hatta kontur, içte tek renk (kıvırcık saç, bulut)
function daireKumesi(ctx, daireler, dolgu, kal = LW) {
  ctx.fillStyle = KONTUR;
  for (const [x, y, r] of daireler) { ctx.beginPath(); ctx.arc(x, y, r + kal, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = dolgu;
  for (const [x, y, r] of daireler) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------------------------------------------------------- kollar ve eller
function dirsekHesap(omuz, el, Lu, Lf, yon) {
  const dx = el[0] - omuz[0], dy = el[1] - omuz[1];
  let d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  if (d > Lu + Lf - 1) { d = Lu + Lf - 1; el = [omuz[0] + ux * d, omuz[1] + uy * d]; }
  const a = (Lu * Lu - Lf * Lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, Lu * Lu - a * a));
  const mx = omuz[0] + ux * a, my = omuz[1] + uy * a;
  const c1 = [mx - uy * h, my + ux * h], c2 = [mx + uy * h, my - ux * h];
  const p = c => yon * c[0] * 0.5 + c[1];
  return { dirsek: p(c1) > p(c2) ? c1 : c2, el };
}

function elCiz(ctx, K, R, el, yon, tip, t, aci = 0) {
  const [x, y] = el, r = 0.3 * R, lw = Math.min(LW, r * 0.2), s = yon < 0 ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = [], cizgi = [], on = [];
  const kap = (ax, ay, bx, by, w) => P.push([1, ax * r, ay * r, bx * r, by * r, w * r]);
  const elp = (cx, cy, rx, ry) => P.push([0, cx * r, cy * r, rx * r, ry * r]);
  if (tip === 'acik') {                       // açık el: avuç + dört parmak + başparmak
    elp(0, 0, 0.74, 0.7);
    const d = Math.sin(t * 2.1) * 0.03;
    const F = [[-0.46, 0.86, -0.14], [-0.155, 1.02, -0.045], [0.155, 0.98, 0.045], [0.46, 0.8, 0.14]];
    F.forEach(([fx, L, q]) => { const a_ = q + d * (fx > 0 ? 1 : -1); kap(fx, -0.42, fx + Math.sin(a_) * L, -0.42 - Math.cos(a_) * L, 0.33); });
    for (let i = 0; i < 3; i++) { const m = (F[i][0] + F[i + 1][0]) / 2; cizgi.push([m, -0.5, m + (F[i][2] + F[i + 1][2]) * 0.35, -1.05]); }
    kap(s * 0.5, 0.18, s * 1.02, -0.34, 0.34);
  } else if (tip === 'isaret') {              // işaret: kenardaki işaret parmağı uzun, öbür üç parmak kıvrık (boğumlar), başparmak önde
    elp(0, 0, 0.8, 0.74);
    kap(-s * 0.46, -0.3, -s * 0.46, -1.7, 0.36);
    elp(-s * 0.04, -0.6, 0.2, 0.17); elp(s * 0.3, -0.57, 0.2, 0.17); elp(s * 0.6, -0.45, 0.17, 0.15);
    on.push([1, s * 0.66 * r, 0.22 * r, -s * 0.12 * r, -0.12 * r, 0.32 * r]);
  } else if (tip === 'bas') {                 // başparmak yukarı
    elp(0.05, 0.05, 0.86, 0.8);
    kap(-0.25, -0.3, -0.3, -1.45, 0.42);
    for (let k = 0; k < 3; k++) cizgi.push([0.2, -0.35 + k * 0.33, 0.8, -0.35 + k * 0.33]);
  } else {                                    // yumruk: üstte dört boğum, önde başparmak
    elp(0, 0, 0.86, 0.78);
    for (const k of [-0.5, -0.17, 0.17, 0.5]) kap(k, -0.3, k * 0.98, -0.6 + Math.abs(k) * 0.2, 0.36); for (const k of [-0.335, 0, 0.335]) cizgi.push([k * 1.02, -0.72 + Math.abs(k) * 0.2, k * 0.92, -0.16]);
    on.push([1, s * 0.66 * r, 0.24 * r, -s * 0.08 * r, -0.14 * r, 0.32 * r]);
  }
  const yol = (q, ek) => {
    ctx.beginPath();
    if (q[0]) { ctx.moveTo(q[1], q[2]); ctx.lineTo(q[3], q[4]); ctx.lineWidth = q[5] + 2 * ek; ctx.stroke(); }
    else { ctx.ellipse(q[1], q[2], q[3] + ek, q[4] + ek, 0, 0, Math.PI * 2); ctx.fill(); }
  };
  ctx.strokeStyle = ctx.fillStyle = KONTUR; for (const q of P) yol(q, lw);
  const eg = ctx.createRadialGradient(-0.35 * r, -0.5 * r, 0.1 * r, 0, 0, 2.0 * r); eg.addColorStop(0, acikRenk(K.deri, 0.2)); eg.addColorStop(0.5, K.deri); eg.addColorStop(1, K.deriKoyu); ctx.strokeStyle = ctx.fillStyle = eg; for (const q of P) yol(q, 0);
  for (const q of on) { ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.42), 0.85); yol(q, lw * 0.42); ctx.strokeStyle = hexKar(K.deri, K.deriKoyu, 0.12); yol(q, 0); }
  ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.4), 0.7); ctx.lineWidth = lw * 0.5;
  for (const [x1, y1, x2, y2] of cizgi) { ctx.beginPath(); ctx.moveTo(x1 * r, y1 * r); ctx.lineTo(x2 * r, y2 * r); ctx.stroke(); }
  ctx.restore();
}

function kolCiz(ctx, K, R, yon, hedef, tip, t, aci, esya, dir) {
  if (!hedef) return;
  const om = K.omuz || 1;
  const omuz = [yon * 0.92 * om * R, 0.46 * R];
  const { dirsek, el } = dir ? { dirsek: [dir[0] * R, dir[1] * R], el: [hedef[0] * R, hedef[1] * R] } : dirsekHesap(omuz, [hedef[0] * R, hedef[1] * R], 1.25 * R, 1.15 * R, yon);
  const kal = (K.kadin ? 0.46 : 0.52) * R;
  const vx = el[0] - dirsek[0], vy = el[1] - dirsek[1], vl = Math.hypot(vx, vy) || 1;
  if (K.ust.kisaKol) {         // kısa kol: önkol çıplak, yen dirseğin üstünde biter
    tup(ctx, [dirsek, el], kal * 0.86, K.deri);
    tup(ctx, [omuz, [kar(omuz[0], dirsek[0], 0.72), kar(omuz[1], dirsek[1], 0.72)]], kal * 1.12, K.ust.renk);
  } else {
    tup(ctx, [omuz, dirsek, el], kal, K.ust.renk); { const oc = typeof K.ust.renk === 'string' && K.ust.renk.length === 7 && !(K.modern && K.sac.tip === 'basortu') ? (yon < 0 ? acikRenk(K.ust.renk, 0.08) : koyuRenk(K.ust.renk, 0.13)) : null; if (oc) for (const [e, f, r2] of [[0.2, -0.02, 0.32], [0.12, 0.02, 0.27]]) { const X = omuz[0] - yon * e * R, Y = omuz[1] + f * R, og = ctx.createRadialGradient(X, Y, 0, X, Y, r2 * R); og.addColorStop(0, oc); og.addColorStop(0.62, rgba(oc, 0.92)); og.addColorStop(1, rgba(oc, 0)); ctx.fillStyle = og; ctx.beginPath(); ctx.arc(X, Y, r2 * R, 0, 7); ctx.fill(); } }
    ctx.lineCap = 'butt'; ctx.strokeStyle = K.ust.bant || K.ust.isik; ctx.lineWidth = kal;
    ctx.beginPath(); ctx.moveTo(el[0] - vx / vl * 0.34 * R, el[1] - vy / vl * 0.34 * R); ctx.lineTo(el[0] - vx / vl * 0.2 * R, el[1] - vy / vl * 0.2 * R); ctx.stroke();
  }
  if (esya) esya(ctx, el, R);
  elCiz(ctx, K, R, el, yon, tip, t, aci === undefined ? Math.atan2(vy, vx) + Math.PI / 2 : aci);
}

// ---------------------------------------------------------------- gövde, bacaklar
function bacakCiz(ctx, K, R, bacak) {
  if (!bacak || bacak.bagdas || bacak.cok) return;
  if (K.salvar && !bacak.diz && !bacak.oturma) { salvarCiz(ctx, K, R, bacak); return; }
  if (K.entari && !bacak.oturma) { entariCiz(ctx, K, R, bacak); return; }
  if (bacak.diz && K.etek) { dizEtek(ctx, K, R); return; }
  if (bacak.diz) {
    // yerde diz çökmüş oturuş (önden): uyluklar öne-yana, dizler yerde, ayaklar altta gizli
    const renk = K.alt;
    ctx.beginPath(); ctx.ellipse(0, 3.95 * R, 1.35 * R, 0.34 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
    for (const s of [-1, 1]) {
      const kalca = [s * 0.5 * R, 3.25 * R], diz = [s * 0.92 * R, 3.82 * R];
      tup(ctx, [kalca, diz], 0.82 * R, renk);
      ctx.beginPath(); ctx.ellipse(diz[0], diz[1], 0.47 * R, 0.33 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.ellipse(diz[0] - s * 0.06 * R, diz[1] - 0.12 * R, 0.26 * R, 0.12 * R, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (bacak.oturma && (K.etek || K.entari)) { oturEtek(ctx, K, R, bacak); return; }
  if (bacak.oturma) {
    // önden oturuş: uyluk kısalmış (bize doğru), diz kapağı öne çıkık, baldır aşağı
    const renk = K.alt || K.etek || K.corap;
    for (const s of [-1, 1]) {
      const kalca = [s * 0.5 * R, 3.2 * R], diz = [s * 0.6 * R, 3.72 * R], ayak = [s * (0.64 + (bacak.ayakAcik || 0)) * R, 4.95 * R];
      tup(ctx, [diz, ayak], 0.5 * R, K.alt || K.corap);
      ayakkabiG(ctx, ayak[0] + s * 0.04 * R, ayak[1] + 0.1 * R, 0.36 * R, 0.25 * R, K.ayakkabi);
      tup(ctx, [kalca, diz], 0.74 * R, renk);
      ctx.beginPath(); ctx.ellipse(diz[0], diz[1] - 0.02 * R, 0.37 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(diz[0] - s * 0.04 * R, diz[1] - 0.1 * R, 0.22 * R, 0.13 * R, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const etek = !!K.etek;
  for (const s of [-1, 1]) {
    const ayak = bacak[s < 0 ? 'A' : 'B'];
    const kalca = [s * 0.45 * R, (etek ? 4.2 : 3.15) * R], f = [ayak[0] * R, ayak[1] * R];
    const diz = [kar(kalca[0], f[0], 0.5) + s * 0.12 * R * (bacak.bukum || 0), kar(kalca[1], f[1], 0.5)];
    tup(ctx, [kalca, diz, f], (etek ? 0.36 : 0.6) * R, etek ? K.corap : K.alt);
    ayakkabiG(ctx, f[0] + s * 0.08 * R, f[1] + 0.1 * R, 0.38 * R, 0.23 * R, K.ayakkabi);
  }
  if (etek) {
    ctx.beginPath(); ctx.moveTo(-1.08 * R, 3.1 * R); ctx.lineTo(1.08 * R, 3.1 * R); const eB = K.uzun ? 5.36 : 4.75; ctx.lineTo(1.3 * R, eB * R);
    ctx.quadraticCurveTo(0, (eB + 0.15) * R, -1.3 * R, eB * R); ctx.closePath(); boya(ctx, kumasG(ctx, K.etek, -1.4 * R, 1.4 * R), KONTUR, LW);
    ctx.strokeStyle = rgba('#000000', 0.15); ctx.lineWidth = 0.05 * R;
    for (const x of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(x * R, 3.5 * R); ctx.lineTo(x * 1.18 * R, eB * R); ctx.stroke(); }
  }
}

function govdeCiz(ctx, K, R) {
  const o = K.omuz || 1, u = K.ust;
  const g = [[-0.45, -0.04], [-1.0 * o, 0.08], [-1.22 * o, 0.5], [-1.04 * o, 2.1], [-1.1 * o, 3.45], [1.1 * o, 3.45], [1.04 * o, 2.1], [1.22 * o, 0.5], [1.0 * o, 0.08], [0.45, -0.04]].map(([x, y]) => [x * R, y * R]);
  ctx.beginPath(); egriYol(ctx, g, true, 0.55); boya(ctx, kumasG(ctx, u.renk, -1.3 * o * R, 1.35 * o * R), KONTUR, LW);
  ctx.save(); ctx.beginPath(); egriYol(ctx, g, true, 0.55); ctx.clip(); yumusakLeke(ctx, -0.72 * o * R, 0.5 * R, 0.7 * R, 0.62 * R, acikRenk(u.isik, 0.3), 0.5);
  if (u.tip === 'kazak') {
    ctx.fillStyle = u.bant; ctx.fillRect(-1.5 * R, 3.18 * R, 3 * R, 0.3 * R);
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.03 * R;
    for (let x = -1.4; x < 1.4; x += 0.12) { ctx.beginPath(); ctx.moveTo(x * R, 3.2 * R); ctx.lineTo(x * R, 3.48 * R); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-1.5 * R, 3.18 * R); ctx.lineTo(1.5 * R, 3.18 * R); boya(ctx, null, KONTUR, LW * 0.7);
  }
  if (u.tip === 'kapson') {
    ctx.fillStyle = u.bant; ctx.fillRect(-1.5 * R, 3.15 * R, 3 * R, 0.33 * R);
    ctx.beginPath(); ctx.moveTo(-1.5 * R, 3.15 * R); ctx.lineTo(1.5 * R, 3.15 * R); boya(ctx, null, KONTUR, LW * 0.7);
    ctx.beginPath(); ctx.moveTo(-0.8 * R, 3.15 * R); ctx.lineTo(-0.62 * R, 2.3 * R); ctx.lineTo(0.62 * R, 2.3 * R); ctx.lineTo(0.8 * R, 3.15 * R);
    boya(ctx, null, KONTUR, LW * 0.7);
    ctx.fillStyle = rgba('#000000', 0.07); ctx.beginPath(); ctx.moveTo(-0.8 * R, 3.15 * R); ctx.lineTo(-0.62 * R, 2.3 * R); ctx.lineTo(0.62 * R, 2.3 * R); ctx.lineTo(0.8 * R, 3.15 * R); ctx.closePath(); ctx.fill();
  }
  if (K.tulum) {               // iş tulumu: göğüslük + askılar + bel
    ctx.fillStyle = K.tulum;
    ctx.beginPath(); ctx.roundRect(-0.72 * R, 1.15 * R, 1.44 * R, 2.6 * R, 0.12 * R); ctx.fill();
    ctx.fillRect(-1.6 * R, 2.55 * R, 3.2 * R, 1.2 * R);
    ctx.beginPath(); ctx.roundRect(-0.72 * R, 1.15 * R, 1.44 * R, 1.5 * R, 0.12 * R); boya(ctx, null, KONTUR, LW * 0.8);
    ctx.beginPath(); ctx.moveTo(-1.6 * R, 2.55 * R); ctx.lineTo(-0.72 * R, 2.55 * R); ctx.moveTo(0.72 * R, 2.55 * R); ctx.lineTo(1.6 * R, 2.55 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.55 * R, 1.2 * R); ctx.lineTo(sg * 0.78 * R, 0.0); ctx.lineCap = 'butt';
      ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.2 * R + LW * 1.6; ctx.stroke(); ctx.strokeStyle = K.tulum; ctx.lineWidth = 0.2 * R; ctx.stroke();
      daire(ctx, sg * 0.52 * R, 1.32 * R, 0.07 * R, '#f2c14e', LW * 0.5);
    }
    ctx.beginPath(); ctx.roundRect(-0.36 * R, 1.55 * R, 0.72 * R, 0.55 * R, 0.06 * R); boya(ctx, K.tulumIsik, KONTUR, LW * 0.6);
  }
  if (u.tip === 'cubbe') {     // cübbe: önde gömlek (kareli olabilir), iki yaka kenarı, dikiş
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    if (u.kareli) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = rgba(u.kareli, 0.75); ctx.lineWidth = 0.07 * R;
      for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 0.16 * R, -0.2 * R); ctx.lineTo(k * 0.16 * R, 1.8 * R); ctx.stroke(); }
      for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-0.5 * R, (k * 0.16 - 0.1) * R); ctx.lineTo(0.5 * R, (k * 0.16 - 0.1) * R); ctx.stroke(); }
      ctx.restore(); ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.1 * R, 1.75 * R); ctx.lineTo(0.1 * R, 1.75 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, null, KONTUR, LW);
    }
    ctx.strokeStyle = rgba('#000000', 0.1); ctx.lineWidth = 0.04 * R; ctx.beginPath(); ctx.moveTo(0, 0.3 * R); ctx.lineTo(0, 1.7 * R); ctx.stroke();
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.5 * R, -0.12 * R); ctx.lineTo(sg * 0.12 * R, 1.8 * R); ctx.lineTo(sg * 0.12 * R, 3.6 * R);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.9; ctx.stroke();
      ctx.strokeStyle = u.isik; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.62 * R, 0.0); ctx.lineTo(sg * 0.24 * R, 1.8 * R); ctx.stroke();
    }
    ctx.strokeStyle = rgba('#ffffff', 0.06); ctx.lineWidth = 0.03 * R;
    for (let x = -1.0; x < 1.05; x += 0.16) { if (Math.abs(x) < 0.4) continue; ctx.beginPath(); ctx.moveTo(x * R, 0.7 * R); ctx.lineTo(x * 1.03 * R, 3.4 * R); ctx.stroke(); }
  }
  if (u.tip === 'takim') {     // takım elbise: beyaz gömlek, kırmızı kravat, açık renk yakalar, düğmeler, cep mendili
    ctx.beginPath(); ctx.moveTo(-0.44 * R, -0.1 * R); ctx.lineTo(0, 1.6 * R); ctx.lineTo(0.44 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    if (u.kravat) {
      ctx.beginPath(); ctx.moveTo(-0.1 * R, 0.2 * R); ctx.lineTo(0.1 * R, 0.2 * R); ctx.lineTo(0.17 * R, 1.22 * R); ctx.lineTo(0, 1.48 * R); ctx.lineTo(-0.17 * R, 1.22 * R); ctx.closePath(); boya(ctx, u.kravat, KONTUR, LW * 0.8);
      ctx.strokeStyle = rgba('#000000', 0.18); ctx.lineWidth = 0.05 * R; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-0.12 * R, (0.45 + k * 0.24) * R); ctx.lineTo(0.12 * R, (0.33 + k * 0.24) * R); ctx.stroke(); }
    } else for (const y of [0.55, 1.0]) daire(ctx, 0, y * R, 0.045 * R, '#c9c4b8', LW * 0.4);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.5 * R, -0.12 * R); ctx.lineTo(sg * 0.04 * R, 1.68 * R); ctx.lineTo(sg * 0.68 * R, 0.85 * R); ctx.lineTo(sg * 0.6 * R, 0.4 * R); ctx.closePath(); boya(ctx, u.isik, KONTUR, LW * 0.8); }
    ctx.beginPath(); ctx.moveTo(0, 1.68 * R); ctx.lineTo(0, 3.5 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (const y of [2.05, 2.7]) daire(ctx, 0.13 * R, y * R, 0.07 * R, '#1e2438', LW * 0.5);
    ctx.beginPath(); ctx.moveTo(0.62 * R, 1.2 * R); ctx.lineTo(0.95 * R, 1.2 * R); ctx.lineTo(0.88 * R, 1.38 * R); ctx.lineTo(0.68 * R, 1.38 * R); ctx.closePath(); boya(ctx, '#f6f6f2', KONTUR, LW * 0.5);
    ctx.beginPath(); ctx.moveTo(0.6 * R, 1.38 * R); ctx.lineTo(1.0 * R, 1.38 * R); boya(ctx, null, KONTUR, LW * 0.6);
  }
  if (u.tip === 'hirkaE') {
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.1 * R); ctx.lineTo(-0.08 * R, 2.0 * R); ctx.lineTo(0.08 * R, 2.0 * R); ctx.lineTo(0.46 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW);
    ctx.beginPath(); ctx.moveTo(0, 2.0 * R); ctx.lineTo(0, 3.6 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (let k = 0; k < 3; k++) daire(ctx, 0.16 * R, (2.3 + k * 0.42) * R, 0.065 * R, '#2f3038', LW * 0.5);
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.03 * R;
    for (let x = -1.1; x < 1.1; x += 0.14) { if (Math.abs(x) < 0.5) continue; ctx.beginPath(); ctx.moveTo(x * R, 0.6 * R); ctx.lineTo(x * R, 3.4 * R); ctx.stroke(); }
  }
  if (u.tip === 'hirka') {
    ctx.beginPath(); ctx.moveTo(-0.42 * R, -0.1 * R); ctx.lineTo(0, 1.75 * R); ctx.lineTo(0.42 * R, -0.1 * R); ctx.closePath(); boya(ctx, u.bluz, KONTUR, LW);
    ctx.beginPath(); ctx.moveTo(0, 1.75 * R); ctx.lineTo(0, 3.6 * R); boya(ctx, null, KONTUR, LW * 0.8);
    for (let k = 0; k < 3; k++) daire(ctx, 0.16 * R, (2.1 + k * 0.45) * R, 0.07 * R, '#f3e3c3', LW * 0.6);
    ctx.fillStyle = rgba('#000000', 0.12); ctx.beginPath(); ctx.roundRect(-0.95 * R, 2.15 * R, 0.55 * R, 0.5 * R, 0.08 * R); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-0.95 * R, 2.15 * R, 0.55 * R, 0.5 * R, 0.08 * R); boya(ctx, null, KONTUR, LW * 0.6);
  }
  if (u.tip === 'cepken') cepkenCiz(ctx, K, R);
  if (u.tip === 'kaftan') kaftanCiz(ctx, K, R);
  { yumusakLeke(ctx, 0.06 * R, 0.02 * R, 1.0 * R, 0.5 * R, '#2a1030', 0.4); ctx.lineCap = 'round'; for (const [x0, y0, cx, cy, x1, y1, w, a] of [[-1.0, 1.05, -0.72, 1.5, -0.62, 2.2, 0.09, 0.1], [1.0, 1.0, 0.74, 1.5, 0.66, 2.3, 0.1, 0.14], [-0.92, 2.5, -0.5, 2.74, -0.1, 2.72, 0.07, 0.09], [0.94, 2.4, 0.5, 2.72, 0.16, 2.74, 0.08, 0.12], [-0.86, 2.95, -0.4, 3.12, 0.0, 3.06, 0.06, 0.08], [0.9, 2.9, 0.5, 3.1, 0.2, 3.1, 0.07, 0.1]]) { for (const [e, q, ww] of [[0, a, w], [0, a, w * 0.5], [-0.07, -a * 0.8, w * 0.6]]) { ctx.strokeStyle = q > 0 ? `rgba(34,14,40,${q})` : `rgba(255,250,236,${-q})`; ctx.lineWidth = ww * R; ctx.beginPath(); ctx.moveTo((x0 + e) * o * R, y0 * R); ctx.quadraticCurveTo((cx + e) * o * R, cy * R, (x1 + e) * o * R, y1 * R); ctx.stroke(); } } }
  ctx.restore();
}

function boyunCiz(ctx, K, R) {
  const bw = K.kadin ? 0.19 : 0.23, u = K.ust;
  if (u.tip === 'kapson') {             // kapüşon: boynun arkasında kalın, yumuşak bir yığın
    ctx.beginPath(); ctx.moveTo(-0.98 * R, 0.12 * R);
    ctx.bezierCurveTo(-1.0 * R, -0.42 * R, -0.62 * R, -0.62 * R, 0, -0.62 * R);
    ctx.bezierCurveTo(0.62 * R, -0.62 * R, 1.0 * R, -0.42 * R, 0.98 * R, 0.12 * R); ctx.closePath();
    boya(ctx, u.bant, KONTUR, LW);
    ctx.fillStyle = rgba('#000000', 0.1); ctx.beginPath(); ctx.ellipse(0, -0.18 * R, 0.62 * R, 0.3 * R, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.rect(-bw * R, -0.55 * R, 2 * bw * R, 0.6 * R); { const bg = ctx.createLinearGradient(0, -0.5 * R, 0, 0.1 * R); bg.addColorStop(0, koyuRenk(K.deriKoyu, 0.22)); bg.addColorStop(1, hexKar(K.deriKoyu, K.deri, 0.5)); boya(ctx, bg, KONTUR, LW); }
  if (u.tip === 'kapson') {
    for (const sg of [-1, 1]) {          // kapüşon ağzının kenarları: boynu saran, önde kesişen iki bant
      ctx.beginPath(); ctx.moveTo(sg * 0.62 * R, -0.12 * R); ctx.quadraticCurveTo(sg * 0.42 * R, 0.42 * R, -sg * 0.12 * R, 0.62 * R);
      ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.26 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.renk; ctx.lineWidth = 0.26 * R; ctx.stroke();
    }
    ctx.strokeStyle = rgba('#000000', 0.12); ctx.lineWidth = 0.04 * R;
    ctx.beginPath(); ctx.moveTo(0.62 * R, -0.12 * R); ctx.quadraticCurveTo(0.42 * R, 0.42 * R, -0.12 * R, 0.62 * R); ctx.stroke();
    for (const sg of [-1, 1]) {          // ipler
      const x0 = sg * 0.2 * R, y0 = 0.5 * R;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sg * 0.05 * R, 1.0 * R, x0 + sg * 0.02 * R, 1.45 * R);
      ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.06 * R + LW * 1.2; ctx.stroke(); ctx.strokeStyle = u.ip; ctx.lineWidth = 0.06 * R; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(x0 + sg * 0.02 * R - 0.045 * R, 1.42 * R, 0.09 * R, 0.16 * R, 0.03 * R); boya(ctx, '#c9c4ba', KONTUR, LW * 0.5);
    }
  }
  if (u.tip === 'tisort') {             // oval yaka: göğüs açık
    ctx.beginPath(); ctx.moveTo(-0.5 * R, -0.02 * R); ctx.quadraticCurveTo(0, 0.62 * R, 0.5 * R, -0.02 * R); ctx.closePath();
    boya(ctx, K.deri, KONTUR, LW);
    ctx.fillStyle = K.deriKoyu; ctx.beginPath(); ctx.moveTo(-0.3 * R, -0.02 * R); ctx.quadraticCurveTo(0, 0.12 * R, 0.3 * R, -0.02 * R); ctx.closePath(); ctx.fill();
  } else if (u.tip === 'kazak' || u.tip === 'tisortE') {
    ctx.beginPath(); ctx.moveTo(-0.5 * R, -0.04 * R); ctx.quadraticCurveTo(0, 0.42 * R, 0.5 * R, -0.04 * R);
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.2 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.bant; ctx.lineWidth = 0.2 * R; ctx.stroke();
  } else if (u.tip === 'bluz') {        // lacivert yaka + fiyonk
    ctx.beginPath(); ctx.moveTo(-0.46 * R, -0.04 * R); ctx.quadraticCurveTo(0, 0.36 * R, 0.46 * R, -0.04 * R);
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.15 * R + LW * 2; ctx.stroke(); ctx.strokeStyle = u.fiyonk; ctx.lineWidth = 0.15 * R; ctx.stroke();
    const fy = 0.2 * R;
    for (const sg of [-1, 1]) {              // kuyruklar
      ctx.beginPath(); ctx.moveTo(sg * 0.04 * R, fy); ctx.lineTo(sg * 0.2 * R, fy + 0.62 * R); ctx.lineTo(sg * 0.08 * R, fy + 0.55 * R); ctx.lineTo(sg * 0.0, fy + 0.05 * R); ctx.closePath();
      boya(ctx, u.fiyonk, KONTUR, LW * 0.8);
    }
    for (const sg of [-1, 1]) {              // ilmekler
      ctx.beginPath(); ctx.moveTo(0, fy);
      ctx.bezierCurveTo(sg * 0.22 * R, fy - 0.3 * R, sg * 0.5 * R, fy - 0.2 * R, sg * 0.46 * R, fy + 0.06 * R);
      ctx.bezierCurveTo(sg * 0.42 * R, fy + 0.26 * R, sg * 0.2 * R, fy + 0.2 * R, 0, fy); ctx.closePath();
      boya(ctx, u.fiyonk, KONTUR, LW * 0.8);
      ctx.strokeStyle = u.fiyonkIsik; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.12 * R, fy - 0.08 * R); ctx.quadraticCurveTo(sg * 0.3 * R, fy - 0.18 * R, sg * 0.38 * R, fy - 0.04 * R); ctx.stroke();
    }
    ctx.beginPath(); ctx.roundRect(-0.09 * R, fy - 0.08 * R, 0.18 * R, 0.17 * R, 0.05 * R); boya(ctx, u.fiyonkIsik, KONTUR, LW * 0.8);
  } else if (u.tip === 'hirkaE') {      // açık gömlek yakası + yaka mikrofonu
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.06 * R, 0.16 * R); ctx.lineTo(sg * 0.4 * R, -0.12 * R); ctx.lineTo(sg * 0.36 * R, 0.3 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
    daire(ctx, -0.22 * R, 0.55 * R, 0.07 * R, '#26262b', LW * 0.4);
  } else if (u.tip === 'takim') {      // gömlek yakası + kravat düğümü
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.04 * R, 0.24 * R); ctx.lineTo(sg * 0.36 * R, -0.12 * R); ctx.lineTo(sg * 0.34 * R, 0.3 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
    if (u.kravat) { ctx.beginPath(); ctx.moveTo(-0.12 * R, 0.05 * R); ctx.lineTo(0.12 * R, 0.05 * R); ctx.lineTo(0.08 * R, 0.26 * R); ctx.lineTo(-0.08 * R, 0.26 * R); ctx.closePath(); boya(ctx, u.kravat, KONTUR, LW * 0.8); }
  } else if (u.tip === 'cubbe') {      // beyaz gömlek yakası (sakalın iki yanından görünür)
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.06 * R, 0.22 * R); ctx.lineTo(sg * 0.44 * R, -0.14 * R); ctx.lineTo(sg * 0.42 * R, 0.34 * R); ctx.closePath(); boya(ctx, u.gomlek, KONTUR, LW * 0.8); }
  } else if (u.tip === 'hirka' && K.kadin) {       // inci kolye (yalnız kadınlarda)
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.15 + 0.7 * i / 10); daire(ctx, Math.cos(a) * 0.42 * R, -0.12 * R + Math.sin(a) * 0.42 * R, 0.055 * R, '#fbf7ef', LW * 0.45); }
  }
  if (K.steteskop) steteskop(ctx, R);
}

// ---------------------------------------------------------------- saç
const KIVIRCIK_HAT = [[-1.3, 1.85], [-1.55, 1.35], [-1.62, 0.8], [-1.6, 0.25], [-1.52, -0.3], [-1.38, -0.78], [-1.08, -1.12], [-0.6, -1.33],
  [0, -1.4], [0.6, -1.33], [1.08, -1.12], [1.38, -0.78], [1.52, -0.3], [1.6, 0.25], [1.62, 0.8], [1.55, 1.35], [1.3, 1.85], [0.7, 2.0], [0, 1.9], [-0.7, 2.0]];
function kivircikArka(ctx, K, R, t) {
  const s = K.sac, r = rastgele(17), d = [];
  const hat = KIVIRCIK_HAT.map(([x, y]) => [x * R, y * R]);
  const n = hat.length;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = hat[i], [x1, y1] = hat[(i + 1) % n];
    for (let k = 0; k < 2; k++) {
      const u = k / 2, x = kar(x0, x1, u), y = kar(y0, y1, u);
      const nx = x / (Math.hypot(x, y) || 1), ny = y / (Math.hypot(x, y) || 1);
      d.push([x - nx * 0.22 * R + (r() - 0.5) * 0.08 * R, y - ny * 0.22 * R + (r() - 0.5) * 0.08 * R + Math.sin(t * 2 + i) * 0.008 * R, (0.25 + r() * 0.1) * R]);
    }
  }
  ctx.fillStyle = KONTUR;
  for (const [x, y, rr] of d) { ctx.beginPath(); ctx.arc(x, y, rr + LW, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); egriYol(ctx, hat.map(([x, y]) => [x * 0.86, y * 0.86]), true, 0.8); ctx.fillStyle = s.renk; ctx.fill();
  ctx.fillStyle = s.renk;
  for (const [x, y, rr] of d) { ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); }
  // bukle çizgileri (yüzün arkasında kalmayanlar)
  ctx.lineCap = 'round'; ctx.lineWidth = 0.05 * R;
  const r2 = rastgele(5);
  for (let i = 0; i < 40; i++) {
    const x = (r2() - 0.5) * 3.0 * R, y = (-1.25 + r2() * 3.0) * R;
    if (Math.abs(x) < 1.08 * R && y > -0.95 * R && y < 1.2 * R) continue;
    const ic = Math.abs(x) / 1.45 / R, dy = y / R;
    if (ic * ic + Math.pow((dy - 0.25) / 1.55, 2) > 0.95) continue;
    ctx.strokeStyle = i % 3 ? s.isik : s.koyu;
    const a = r2() * Math.PI * 2;
    ctx.beginPath(); ctx.arc(x, y, (0.07 + r2() * 0.05) * R, a, a + 3.4); ctx.stroke();
  }
}

function kivircikOn(ctx, K, R) {
  const s = K.sac, d = [];
  for (let i = 0; i <= 9; i++) {
    const a = Math.PI * (1.1 + 0.8 * i / 9);
    d.push([Math.cos(a) * 0.9 * R, -0.2 * R + Math.sin(a) * 0.9 * R, (0.2 + 0.05 * Math.sin(i * 2.3)) * R]);
  }
  for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) d.push([sg * (1.0 + 0.05 * (k % 2)) * R, (-0.35 + k * 0.32) * R, (0.19 + 0.04 * (k % 2)) * R]);
  daireKumesi(ctx, d, s.renk);
  ctx.lineCap = 'round'; ctx.lineWidth = 0.045 * R;
  d.forEach(([x, y, r], i) => { ctx.strokeStyle = i % 2 ? s.isik : s.koyu; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0.4 + i, 3.2 + i); ctx.stroke(); });
}

function atkuyruguArka(ctx, K, R, t) {
  const s = K.sac, sal = Math.sin(t * 2.4) * 0.12;
  ctx.save(); ctx.translate(0.75 * R, -0.75 * R); ctx.rotate(0.5 + sal);
  ctx.beginPath(); ctx.moveTo(-0.18 * R, 0); ctx.bezierCurveTo(0.55 * R, 0.1 * R, 0.62 * R, 1.1 * R, 0.25 * R, 1.75 * R);
  ctx.bezierCurveTo(0.28 * R, 1.0 * R, 0.0, 0.45 * R, -0.12 * R, 0.25 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(0.05 * R, 0.25 * R); ctx.quadraticCurveTo(0.42 * R, 0.8 * R, 0.3 * R, 1.35 * R); ctx.stroke();
  ctx.restore();
  daire(ctx, 0.72 * R, -0.78 * R, 0.13 * R, '#e2476b');
}
function kadinSacOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath();
  ctx.moveTo(-1.02 * R, 0.25 * R);
  ctx.bezierCurveTo(-1.12 * R, -0.85 * R, -0.55 * R, -1.2 * R, 0.05 * R, -1.18 * R);
  ctx.bezierCurveTo(0.7 * R, -1.16 * R, 1.12 * R, -0.8 * R, 1.02 * R, 0.25 * R);
  ctx.lineTo(0.9 * R, 0.2 * R); ctx.quadraticCurveTo(0.9 * R, -0.45 * R, 0.25 * R, -0.62 * R);     // yana yatık perçem
  ctx.quadraticCurveTo(-0.45 * R, -0.42 * R, -0.75 * R, -0.12 * R); ctx.lineTo(-0.9 * R, 0.2 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.08 * R;
  ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.82 * R, derece(-150), derece(-108)); ctx.stroke();
}

function topuzArka(ctx, K, R) {
  daire(ctx, 0.05 * R, -1.22 * R, 0.48 * R, K.sac.renk);
  ctx.strokeStyle = K.sac.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0.05 * R, -1.22 * R, 0.3 * R, 0.4, 3.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0.05 * R, -1.22 * R, 0.15 * R, 2, 5.6); ctx.stroke();
}
function topuzOn(ctx, K, R) {
  const s = K.sac;
  ctx.beginPath();
  ctx.moveTo(-1.04 * R, 0.15 * R);
  ctx.bezierCurveTo(-1.1 * R, -0.85 * R, -0.55 * R, -1.15 * R, 0, -1.12 * R);
  ctx.bezierCurveTo(0.55 * R, -1.15 * R, 1.1 * R, -0.85 * R, 1.04 * R, 0.15 * R);
  ctx.lineTo(0.92 * R, 0.1 * R); ctx.quadraticCurveTo(0.85 * R, -0.5 * R, 0.0, -0.6 * R);
  ctx.quadraticCurveTo(-0.85 * R, -0.5 * R, -0.92 * R, 0.1 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -1.1 * R); ctx.lineTo(0, -0.62 * R); ctx.stroke();
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.2 * R, -1.02 * R); ctx.quadraticCurveTo(sg * 0.7 * R, -0.85 * R, sg * 0.82 * R, -0.25 * R); ctx.stroke(); }
}

// iş şapkası (kasket): yanlarda kısa saç, önde siper
function sapkaCiz(ctx, K, R) {
  const s = K.sac;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.98 * R, -0.25 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.1 * R, sg * 0.9 * R, 0.28 * R); ctx.lineTo(sg * 0.84 * R, -0.25 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.8); }
  ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.28 * R);
  ctx.bezierCurveTo(-1.1 * R, -1.3 * R, 1.1 * R, -1.3 * R, 1.04 * R, -0.28 * R); ctx.closePath();
  boya(ctx, s.sapka, KONTUR, LW);
  ctx.strokeStyle = s.sapkaKoyu; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(0, -1.02 * R); ctx.lineTo(0, -0.32 * R); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-0.45 * R, -0.78 * R, 0.25 * R, 0.12 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  daire(ctx, 0.42 * R, -0.62 * R, 0.13 * R, '#ffffff', LW * 0.5);
  ctx.beginPath(); ctx.ellipse(0, -0.3 * R, 1.08 * R, 0.17 * R, 0, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(0, -0.05 * R, -1.08 * R, -0.3 * R);
  boya(ctx, s.sapkaKoyu, KONTUR, LW);
}

// beyaz sarık: kafanın üstünde yüksek, yuvarlak sargı; çapraz kıvrımlar, alında kalın sargı kenarı; şakaklarda ak saç
function sarikCiz(ctx, K, R) {
  const s = K.sac;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.99 * R, -0.3 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.05 * R, sg * 0.92 * R, 0.22 * R); ctx.lineTo(sg * 0.85 * R, -0.3 * R); ctx.closePath(); boya(ctx, s.sac, KONTUR, LW * 0.8); }
  const kubbe = () => { ctx.beginPath(); ctx.moveTo(-1.06 * R, -0.36 * R); ctx.bezierCurveTo(-1.22 * R, -1.25 * R, -0.62 * R, -1.62 * R, 0.02 * R, -1.6 * R);
    ctx.bezierCurveTo(0.66 * R, -1.62 * R, 1.22 * R, -1.25 * R, 1.06 * R, -0.36 * R); ctx.quadraticCurveTo(0, -0.5 * R, -1.06 * R, -0.36 * R); ctx.closePath(); };
  kubbe(); boya(ctx, s.renk, KONTUR, LW);
  ctx.save(); kubbe(); ctx.clip();
  ctx.fillStyle = rgba(s.golge, 0.55); ctx.beginPath(); ctx.ellipse(0.75 * R, -0.85 * R, 0.5 * R, 0.8 * R, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.06 * R; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1, cx, cy] of [[-1.0, -0.75, 0.55, -1.52, -0.3, -1.35], [-1.05, -0.5, 0.95, -1.2, 0.0, -1.1], [-0.7, -0.42, 1.08, -0.82, 0.3, -0.75], [-0.3, -1.55, 0.9, -1.35, 0.35, -1.62]]) {
    ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo(cx * R, cy * R, x1 * R, y1 * R); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.5 * R, -1.22 * R, 0.24 * R, 0.1 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // alındaki sargı kenarı (yuvarlak, kalın bant)
  ctx.beginPath(); ctx.moveTo(-1.08 * R, -0.32 * R); ctx.quadraticCurveTo(0, -0.58 * R, 1.08 * R, -0.32 * R);
  ctx.quadraticCurveTo(1.1 * R, -0.52 * R, 1.0 * R, -0.62 * R); ctx.quadraticCurveTo(0, -0.84 * R, -1.0 * R, -0.62 * R); ctx.quadraticCurveTo(-1.1 * R, -0.52 * R, -1.08 * R, -0.32 * R); ctx.closePath();
  boya(ctx, s.renk, KONTUR, LW * 0.9);
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(-0.9 * R, -0.45 * R); ctx.quadraticCurveTo(0, -0.66 * R, 0.9 * R, -0.45 * R); ctx.stroke();
}

// takke: başın üstünde yuvarlak beyaz başlık; şakaklarda saç
function takkeCiz(ctx, K, R) {
  const s = K.sac, h = s.boy || 1.32;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.99 * R, -0.28 * R); ctx.quadraticCurveTo(sg * 1.04 * R, 0.05 * R, sg * 0.92 * R, 0.24 * R); ctx.lineTo(sg * 0.84 * R, -0.28 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW * 0.8); }
  const yol = () => { ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.3 * R); ctx.bezierCurveTo(-1.12 * R, -0.95 * h * R, -0.6 * R, -h * R, 0, -h * R);
    ctx.bezierCurveTo(0.6 * R, -h * R, 1.12 * R, -0.95 * h * R, 1.04 * R, -0.3 * R); ctx.quadraticCurveTo(0, -0.46 * R, -1.04 * R, -0.3 * R); ctx.closePath(); };
  yol(); boya(ctx, s.takke, KONTUR, LW);
  ctx.save(); yol(); ctx.clip();
  ctx.fillStyle = rgba(s.golge, 0.6); ctx.beginPath(); ctx.ellipse(0.8 * R, -0.75 * h * R, 0.45 * R, 0.7 * h * R, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = s.golge; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(-1.04 * R, -0.5 * R); ctx.quadraticCurveTo(0, -0.68 * R, 1.04 * R, -0.5 * R); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.48 * R, -0.85 * h * R, 0.2 * R, 0.09 * R, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// başörtüsü: arkada omuzlara dökülen örtü, önde yüzü çevreleyen bant + küçük desen
// ---------------------------------------------------------------- yüz
function gozlukCiz(ctx, K, R, parilti) {
  const g = K.gozluk; if (!g) return;
  const w = g.w * R, h = g.h * R, kal = g.kal * R;
  for (const sg of [-1, 1]) {
    const cx = sg * 0.38 * R, cy = 0.04 * R;
    ctx.beginPath();
    if (g.yuvarlak) ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2); else ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h * 0.42);
    ctx.fillStyle = 'rgba(200,230,255,0.16)'; ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = kal + LW * 0.45; ctx.stroke();
    ctx.strokeStyle = g.renk; ctx.lineWidth = kal; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.moveTo(cx - w * 0.15, cy - h); ctx.lineTo(cx + w * 0.05, cy - h); ctx.lineTo(cx - w * 0.35, cy + h); ctx.lineTo(cx - w * 0.55, cy + h); ctx.closePath(); ctx.fill();
    ctx.restore();
    // sap
    ctx.beginPath(); ctx.moveTo(cx + sg * w / 2, cy - h * 0.15); ctx.lineTo(sg * 1.0 * R, cy - h * 0.05);
    ctx.strokeStyle = g.renk; ctx.lineWidth = kal * 0.7; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-0.38 * R + w / 2, 0.0); ctx.quadraticCurveTo(0, -0.08 * R, 0.38 * R - w / 2, 0.0);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = kal * 0.9 + LW * 0.6; ctx.stroke(); ctx.strokeStyle = g.renk; ctx.lineWidth = kal * 0.9; ctx.stroke();
  if (parilti > 0) {        // parlayan cam (bilmiş bakış)
    const cx = 0.38 * R - w * 0.22, cy = -h * 0.2, s = 0.32 * R * parilti;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? s * 0.2 : s; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function biyikCiz(ctx, K, R, a) {
  const renk = K.biyik || K.sakal.renk, ac = sinirla(a.acik || 0) * 0.06 * R;
  ctx.save(); ctx.translate(0, 0.53 * R - ac * 0.3);
  if (K.biyikBuyuk) {              // gür, kalın, uçları aşağı kıvrık bıyık
    ctx.beginPath(); ctx.moveTo(0, -0.1 * R);
    for (const sg of [1, -1]) ctx.bezierCurveTo(sg * 0.3 * R, -0.24 * R, sg * 0.62 * R, -0.05 * R, sg * 0.6 * R, 0.24 * R), ctx.quadraticCurveTo(sg * 0.32 * R, 0.08 * R, 0, 0.1 * R);
    ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.7);
    ctx.strokeStyle = rgba('#ffffff', 0.12); ctx.lineWidth = 0.03 * R;
    for (const sg of [1, -1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sg * (0.1 + k * 0.12) * R, -0.08 * R); ctx.lineTo(sg * (0.14 + k * 0.13) * R, 0.06 * R); ctx.stroke(); }
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.moveTo(0, -0.04 * R);
  for (const sg of [1, -1]) ctx.bezierCurveTo(sg * 0.18 * R, -0.12 * R, sg * 0.38 * R, -0.04 * R, sg * 0.4 * R, 0.1 * R), ctx.quadraticCurveTo(sg * 0.2 * R, 0.02 * R, 0, 0.04 * R);
  ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.6);
  ctx.restore();
}

function kafaCiz(ctx, K, R, p, t) {
  const tip = K.sac.tip;
  const kulakVar = tip !== 'kivircik' && tip !== 'basortu';
  if (kulakVar) for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 0.95 * R, 0.1 * R, 0.13 * R, 0.24 * R, s * 0.16, 0, 7); boya(ctx, s < 0 ? K.deri : hexKar(K.deri, K.deriKoyu, 0.6), KONTUR, LW); ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.25), 0.7); ctx.lineWidth = 0.028 * R; ctx.beginPath(); ctx.ellipse(s * 0.96 * R, 0.09 * R, 0.065 * R, 0.14 * R, s * 0.16, s < 0 ? 1.2 : -1.9, s < 0 ? 5.0 : 1.9); ctx.stroke();
    if (tip === 'topuz') daire(ctx, s * 0.98 * R, 0.36 * R, 0.07 * R, '#fbf7ef', LW * 0.5);
  }
  yuzYol(ctx, K, R); const yg = ctx.createRadialGradient(-0.3 * R, -0.3 * R, 0.1 * R, -0.05 * R, 0, 1.28 * R); yg.addColorStop(0, acikRenk(K.deri, 0.26)); yg.addColorStop(0.5, K.deri); yg.addColorStop(0.86, hexKar(K.deri, K.deriKoyu, 0.7)); yg.addColorStop(1, K.deriKoyu); boya(ctx, yg, KONTUR, LW);
  ctx.save(); yuzYol(ctx, K, R); ctx.clip(); yumusakLeke(ctx, 0, -0.66 * R, 1.0 * R, 0.34 * R, koyuRenk(K.deriKoyu, 0.2), 0.42); yumusakLeke(ctx, 0.72 * R, 0.36 * R, 0.42 * R, 0.62 * R, K.deriKoyu, 0.5); yumusakLeke(ctx, 0, 1.1 * R, 0.62 * R, 0.2 * R, K.deriKoyu, 0.6); yumusakLeke(ctx, -0.02 * R, 0.86 * R, 0.16 * R, 0.09 * R, acikRenk(K.deri, 0.5), 0.45); yumusakLeke(ctx, -0.46 * R, 0.3 * R, 0.24 * R, 0.16 * R, acikRenk(K.deri, 0.6), 0.4); ctx.restore();
  if (K.sakal && K.sakal.tip === 'tam') { sakalTam(ctx, K, R, (p.don || 0) * 0.08 * R); } else if (false) {        // dolgun sakal: çene ve yanaklar, dudak çevresi açık
    const sk = K.sakal;
    ctx.beginPath(); ctx.moveTo(-0.62 * R, 0.82 * R); ctx.quadraticCurveTo(0, 1.32 * R, 0.62 * R, 0.82 * R); ctx.closePath(); boya(ctx, sk.renk, KONTUR, LW);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R - LW / 2, 1.03 * R - LW / 2, 0, 0, Math.PI * 2);
    ctx.moveTo(-0.62 * R, 0.82 * R); ctx.quadraticCurveTo(0, 1.32 * R - LW / 2, 0.62 * R, 0.82 * R); ctx.closePath(); ctx.clip();
    const hat = () => { ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.0); ctx.quadraticCurveTo(-0.92 * R, 0.4 * R, -0.5 * R, 0.4 * R); ctx.quadraticCurveTo(0, 0.3 * R, 0.5 * R, 0.4 * R); ctx.quadraticCurveTo(0.92 * R, 0.4 * R, 1.02 * R, 0.0); };
    hat(); ctx.lineTo(1.1 * R, 1.4 * R); ctx.lineTo(-1.1 * R, 1.4 * R); ctx.closePath(); ctx.fillStyle = sk.renk; ctx.fill();
    hat(); ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = LW * 0.5; ctx.stroke();
    ctx.restore();
    const dx0 = (p.don || 0) * 0.08 * R;
    ctx.fillStyle = K.deriKoyu; ctx.beginPath(); ctx.ellipse(dx0, 0.68 * R, 0.3 * R, 0.17 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sk.gri; ctx.lineWidth = 0.035 * R; ctx.lineCap = 'round';
    for (const [x, y] of [[-0.12, 0.98], [0.08, 1.02], [0.22, 0.95], [-0.3, 0.9]]) { ctx.beginPath(); ctx.moveTo(x * R, y * R); ctx.lineTo((x + 0.03) * R, (y + 0.09) * R); ctx.stroke(); }
  } else if (K.sakal && K.sakal.tip === 'uzun') {   // uzun ak sakal: yanaklardan inip göğse uzanan, ucu yuvarlak
    const sk = K.sakal;
    ctx.beginPath(); ctx.moveTo(-0.97 * R, -0.08 * R);
    ctx.bezierCurveTo(-1.12 * R, 0.75 * R, -0.8 * R, 1.5 * R, -0.2 * R, 1.88 * R);
    ctx.quadraticCurveTo(0, 2.0 * R, 0.2 * R, 1.88 * R);
    ctx.bezierCurveTo(0.8 * R, 1.5 * R, 1.12 * R, 0.75 * R, 0.97 * R, -0.08 * R);
    ctx.lineTo(0.88 * R, 0.1 * R); ctx.quadraticCurveTo(0.8 * R, 0.44 * R, 0.48 * R, 0.46 * R);
    ctx.quadraticCurveTo(0, 0.38 * R, -0.48 * R, 0.46 * R); ctx.quadraticCurveTo(-0.8 * R, 0.44 * R, -0.88 * R, 0.1 * R); ctx.closePath();
    boya(ctx, sk.renk, KONTUR, LW);
    ctx.strokeStyle = sk.golge; ctx.lineWidth = 0.045 * R; ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-0.62, 0.75, -0.48, 1.25], [-0.32, 1.0, -0.2, 1.55], [0.3, 1.0, 0.22, 1.5], [0.6, 0.75, 0.46, 1.28], [-0.05, 1.25, 0.02, 1.72], [-0.82, 0.35, -0.75, 0.75], [0.82, 0.35, 0.75, 0.75]]) {
      ctx.beginPath(); ctx.moveTo(x0 * R, y0 * R); ctx.quadraticCurveTo((x0 + x1) / 2 * R + 0.05 * R, (y0 + y1) / 2 * R, x1 * R, y1 * R); ctx.stroke();
    }
    const dx0 = (p.don || 0) * 0.08 * R;
    ctx.fillStyle = '#d9a28a'; ctx.beginPath(); ctx.ellipse(dx0, 0.68 * R, 0.26 * R, 0.14 * R, 0, 0, Math.PI * 2); ctx.fill();
  } else if (K.sakal) {         // sakal gölgesi
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 0.98 * R - LW / 2, 1.03 * R - LW / 2, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = rgba(K.sakal, 0.45); ctx.beginPath(); ctx.ellipse(0, 0.62 * R, 0.82 * R, 0.5 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = K.deri; ctx.beginPath(); ctx.ellipse(0, 0.25 * R, 0.62 * R, 0.32 * R, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const s of [-1, 1]) yumusakLeke(ctx, s * 0.54 * R, 0.38 * R, 0.3 * R, 0.2 * R, K.yanak, p.kizar ? 0.8 : K.cocuk || K.kadin ? 0.5 : 0.3);
  if (K.kirisik || K.yasli) {
    ctx.strokeStyle = rgba(koyuRenk(K.deriKoyu, 0.3), 0.5); ctx.lineWidth = 0.022 * R; ctx.lineCap = 'round'; for (const s of [-1, 1]) { for (const q of [-0.07, 0, 0.07]) { ctx.beginPath(); ctx.moveTo(s * 0.64 * R, (0.02 + q * 0.6) * R); ctx.lineTo(s * 0.76 * R, (0.0 + q * 1.4) * R); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(s * 0.2 * R, 0.4 * R); ctx.quadraticCurveTo(s * 0.36 * R, 0.5 * R, s * 0.34 * R, 0.66 * R); ctx.stroke(); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.4 * R, 0.2 * R, 0.17 * R, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }   // göz altı
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 0.34 * R, 0.5 * R, 0.16 * R, s < 0 ? 2.2 : 0.2, s < 0 ? 2.9 : 0.9); ctx.stroke(); }
    for (const yy of [-0.5, -0.42]) { ctx.beginPath(); ctx.moveTo(-0.3 * R, yy * R); ctx.quadraticCurveTo(0, (yy - 0.04) * R, 0.3 * R, yy * R); ctx.stroke(); }
  }
  const dx = (p.don || 0) * 0.08 * R;          // başı hafif çevirince yüz kayar
  ctx.save(); ctx.translate(dx, 0);
  const g = p.goz || {}; const gt = g.tip || 'acik'; const bak = g.bak || [0, 0];
  const kirp = p.kirp && (gt === 'acik' || gt === 'genis' || gt === 'yari' || gt === 'bezgin');
  gozCiz(ctx, K, R, -0.38 * R, 0.04 * R, kirp ? 'kapali' : gt, bak, -1, g.kapak || 0);
  gozCiz(ctx, K, R, 0.38 * R, 0.04 * R, g.kirpSag ? 'mutlu' : kirp ? 'kapali' : gt, bak, 1, g.kapak || 0);
  const kas = p.kas || {};
  kasCiz(ctx, K, R, -1, kas); kasCiz(ctx, K, R, 1, kas);
  burunCiz(ctx, K, R);
  if (!p.agizGizli) agizCiz(ctx, K, R, p.agiz || { acik: 0 });
  if (K.biyik || (K.sakal && K.sakal.tip)) biyikCiz(ctx, K, R, p.agiz || {});
  gozlukCiz(ctx, K, R, p.parilti || 0);
  ctx.restore();
  if (tip === 'kivircik') kivircikOn(ctx, K, R);
  else if (tip === 'kisa') kisaSac(ctx, K, R);
  else if (tip === 'pos') posOn(ctx, K, R);
  else if (tip === 'sapka') sapkaCiz(ctx, K, R);
  else if (tip === 'atkuyrugu' || tip === 'uzun') { kadinSacOn(ctx, K, R); if (K.orgu) orguCiz(ctx, K, R, t); }
  else if (tip === 'sarik') sarikCiz(ctx, K, R);
  else if (tip === 'fes') fesCiz(ctx, K, R, p, t);
  else if (tip === 'dagin') daginSac(ctx, K, R);
  else if (tip === 'takke') takkeCiz(ctx, K, R);
  else if (tip === 'kel') {          // kel kafa: tepede parlama
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-0.35 * R, -0.62 * R, 0.26 * R, 0.13 * R, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(K.deriKoyu, 0.9); ctx.lineWidth = 0.04 * R; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 0.93 * R, -0.25 * R); ctx.quadraticCurveTo(sg * 0.98 * R, 0.0, sg * 0.92 * R, 0.2 * R); ctx.stroke(); }
  }
  if (K.kulaklik) {                   // ten rengi kafa mikrofonu: kulaktan ağız köşesine ince kol
    ctx.beginPath(); ctx.moveTo(-0.98 * R, 0.0); ctx.quadraticCurveTo(-0.9 * R, 0.55 * R, -0.42 * R, 0.6 * R);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.05 * R + LW * 0.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.strokeStyle = '#e9c3a0'; ctx.lineWidth = 0.05 * R; ctx.stroke();
    daire(ctx, -0.4 * R, 0.6 * R, 0.065 * R, '#2a2a2e', LW * 0.5);
  }
  else if (tip === 'topuz') topuzOn(ctx, K, R);
  else if (tip === 'ikili') ikiliOn(ctx, K, R);
  else if (tip === 'basortu') basortuOn(ctx, K, R);
  else if (tip === 'kelYan') {       // tepesi açık, kulak üstlerinde koyu saç
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-0.3 * R, -0.66 * R, 0.3 * R, 0.13 * R, -0.4, 0, Math.PI * 2); ctx.fill();
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * 0.7 * R, -0.62 * R); ctx.quadraticCurveTo(sg * 1.12 * R, -0.45 * R, sg * 1.06 * R, 0.05 * R);
      ctx.lineTo(sg * 0.96 * R, 0.12 * R); ctx.quadraticCurveTo(sg * 0.92 * R, -0.3 * R, sg * 0.62 * R, -0.5 * R); ctx.closePath();
      boya(ctx, K.sac.renk, KONTUR, LW * 0.8);
    }
  }
  if (K.bone) boneCiz(ctx, K, R);
}

// p: {x, y, R, egim, basEgim, basX, basY, goz{tip,bak,kapak,kirpSag}, kas, agiz, kirp, kizar, don, parilti,
//     elA, elB, elTipA, elTipB, elAciA, elAciB, esyaA, esyaB, bacak, onKol}
function insanCiz(ctx, K, p, t) {
  const R = p.R, Rb = R * (K.cocuk || 1);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0));
  const kafaT = () => { ctx.translate((p.basX || 0) * R, -(1.0 * R + 0.3 * Rb) + (p.basY || 0) * R); ctx.rotate(derece(p.basEgim || 0)); basKucult(ctx, K, R); };
  ctx.save(); kafaT();
  if (K.sac.tip === 'kivircik') kivircikArka(ctx, K, R, t);
  if (K.sac.tip === 'atkuyrugu') atkuyruguArka(ctx, K, R, t);
  if (K.sac.tip === 'topuz') topuzArka(ctx, K, R);
  if (K.sac.tip === 'uzun') uzunArka(ctx, K, R, t);
  if (K.sac.tip === 'pos') posArka(ctx, K, R);
  if (K.sac.tip === 'ikili') for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * 0.98 * R, 0.06 * R); ctx.rotate(-q * (0.62 + 0.07 * Math.sin(t * 2.6 + q) + (p.sacSal || 0) * Math.sin(t * 9))); ikiliKuyruk(ctx, K.sac, R, q); ctx.restore(); }
  if (K.sac.tip === 'basortu') basortuArka(ctx, K, R);
  ctx.restore();
  bacakCiz(ctx, K, Rb, p.bacak);
  govdeCiz(ctx, K, Rb);
  boyunCiz(ctx, K, Rb);
  if (K.yaka) yakaCiz(ctx, K, Rb);
  if (K.modern && K.sac.tip === 'basortu') { ctx.save(); kafaT(); basortuGogus(ctx, K, R); ctx.restore(); }
  if (p.bacak && p.bacak.cok) comelikCiz(ctx, K, Rb);
  ctx.save(); kafaT(); kafaCiz(ctx, K, R, p, t); if (K.toka) tokaCiz(ctx, K, R); ctx.restore();
  if (p.bacak && p.bacak.bagdas) bagdasCiz(ctx, K, Rb);
  if (p.onKol) p.onKol(ctx, Rb);
  kolCiz(ctx, K, Rb, -1, p.elA, p.elTipA || 'yumruk', t, p.elAciA, p.esyaA, p.dirA);
  kolCiz(ctx, K, Rb, 1, p.elB, p.elTipB || 'yumruk', t, p.elAciB, p.esyaB, p.dirB);
  if (K.modern && K.sac.tip === 'basortu' && (p.elA || p.elB)) { ctx.save(); ctx.beginPath(); for (const q of [-1, 1]) { ctx.moveTo(q * 0.62 * Rb + 0.36 * Rb, 0.34 * Rb); ctx.arc(q * 0.62 * Rb, 0.34 * Rb, 0.36 * Rb, 0, 7); } ctx.clip(); kafaT(); basortuGogus(ctx, K, R); ctx.restore(); }
  ctx.restore();
}
function kafaMerkezi(p) {
  const a = derece(p.egim || 0), x = (p.basX || 0) * p.R, y = -(1.0 + 0.3 * (p.cocuk || 1)) * p.R + (p.basY || 0) * p.R;
  return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)];
}

// ---------------------------------------------------------------- bebek (kundakta)
function bebekCiz(ctx, x, y, s, durum, t) {
  // durum: 'uyku' | 'mutlu' | 'aglama'
  ctx.save(); ctx.translate(x, y);
  const sal = durum === "aglama" ? Math.sin(t * 10) * 0.03 : 0;
  ctx.rotate(sal);
  // kundak
  ctx.beginPath(); ctx.ellipse(0.35 * s, 0.25 * s, 1.15 * s, 0.72 * s, -0.12, 0, Math.PI * 2); boya(ctx, '#9fd0f0', KONTUR, LW);
  ctx.strokeStyle = '#7fb8e0'; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.2 * s); ctx.quadraticCurveTo(0.6 * s, 0.4 * s, 1.3 * s, 0.1 * s); ctx.stroke();
  // kafa
  daire(ctx, -0.35 * s, -0.05 * s, 0.55 * s, '#f6d0b2');
  ctx.beginPath(); ctx.moveTo(-0.38 * s, -0.58 * s); ctx.quadraticCurveTo(-0.2 * s, -0.85 * s, -0.08 * s, -0.62 * s); ctx.quadraticCurveTo(-0.22 * s, -0.7 * s, -0.25 * s, -0.56 * s); boya(ctx, '#8a5a3c', KONTUR, LW * 0.7);
  ctx.fillStyle = rgba('#f08c88', 0.6); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-0.35 * s + sg * 0.3 * s, 0.1 * s, 0.09 * s, 0.06 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = 0.07 * s;
  for (const sg of [-1, 1]) {
    const ex = -0.35 * s + sg * 0.2 * s, ey = -0.08 * s;
    ctx.beginPath();
    if (durum === 'aglama') { ctx.moveTo(ex - 0.08 * s, ey - 0.05 * s); ctx.lineTo(ex + 0.08 * s, ey); ctx.lineTo(ex - 0.08 * s, ey + 0.05 * s); if (sg > 0) { ctx.moveTo(ex + 0.08 * s, ey - 0.05 * s); ctx.lineTo(ex - 0.08 * s, ey); ctx.lineTo(ex + 0.08 * s, ey + 0.05 * s); } }
    else if (durum === 'uyku') ctx.arc(ex, ey, 0.07 * s, 0.2, Math.PI - 0.2);
    else ctx.arc(ex, ey + 0.03 * s, 0.07 * s, Math.PI + 0.3, -0.3);
    ctx.stroke();
  }
  if (durum === 'aglama') {
    const ac = 0.7 + 0.3 * Math.abs(Math.sin(t * 9));
    ctx.beginPath(); ctx.ellipse(-0.35 * s, 0.22 * s, 0.14 * s, 0.16 * s * ac, 0, 0, Math.PI * 2); boya(ctx, '#7a2a30', KONTUR, LW * 0.6);
    // gözyaşı fışkırması
    ctx.fillStyle = '#8fd3f4'; ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.4;
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) {
      const u = ((t * 3 + k / 3) % 1);
      const px = -0.35 * s + sg * (0.3 + u * 0.7) * s, py = -0.08 * s - Math.sin(u * Math.PI) * 0.35 * s + u * 0.2 * s;
      ctx.beginPath(); ctx.arc(px, py, 0.06 * s * (1 - u * 0.4), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else {
    // emzik
    daire(ctx, -0.35 * s, 0.2 * s, 0.11 * s, '#f6a6c1', LW * 0.6);
    daire(ctx, -0.35 * s, 0.2 * s, 0.04 * s, '#fbe3ec', LW * 0.4);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Osmanlı kıyafetleri
function fesCiz(ctx, K, R, p, t) {               // kısa saç + bordo fes + sallanan püskül
  kisaSac(ctx, K, R);
  const s = K.sac, yol = () => { ctx.beginPath(); ctx.moveTo(-0.86 * R, -0.5 * R); ctx.quadraticCurveTo(0, -0.74 * R, 0.86 * R, -0.5 * R); ctx.lineTo(0.62 * R, -1.42 * R); ctx.quadraticCurveTo(0, -1.58 * R, -0.62 * R, -1.42 * R); ctx.closePath(); };
  yol(); boya(ctx, s.fes, KONTUR, LW);
  ctx.save(); yol(); ctx.clip(); ctx.fillStyle = s.fesKoyu; ctx.beginPath(); ctx.moveTo(0.3 * R, -1.7 * R); ctx.quadraticCurveTo(0.5 * R, -1.0 * R, 0.42 * R, -0.4 * R); ctx.lineTo(1.1 * R, -0.4 * R); ctx.lineTo(1.0 * R, -1.7 * R); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(s.fesIsik, 0.9); ctx.beginPath(); ctx.ellipse(-0.42 * R, -1.02 * R, 0.12 * R, 0.34 * R, 0.16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -1.45 * R, 0.62 * R, 0.1 * R, 0, 0, Math.PI * 2); boya(ctx, s.fesIsik, KONTUR, LW * 0.8);
  const sl = Math.sin(t * 2.3) * 0.05 - derece(p.basEgim || 0) * 0.5, ux = (0.66 + sl) * R, uy = -0.86 * R;
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -1.5 * R); ctx.quadraticCurveTo(0.5 * R, -1.6 * R, ux, uy); ctx.strokeStyle = s.pus; ctx.lineWidth = 0.06 * R; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ux - 0.05 * R, uy); ctx.lineTo(ux - 0.11 * R + sl * 0.4 * R, uy + 0.34 * R); ctx.lineTo(ux + 0.11 * R + sl * 0.4 * R, uy + 0.34 * R); ctx.lineTo(ux + 0.05 * R, uy); ctx.closePath(); boya(ctx, s.pus, KONTUR, LW * 0.4);
  daire(ctx, 0, -1.5 * R, 0.06 * R, s.pus, 0);
}
function orguCiz(ctx, K, R, t) {                 // iki yanda kurdeleli saç örgüsü
  const s = K.sac; for (const q of [-1, 1]) { const sal = 0.05 * Math.sin(t * 2 + q); for (let i = 0; i < 5; i++) { const u = i / 5; ctx.beginPath(); ctx.ellipse(q * (0.98 + 0.05 * Math.sin(u * 3) + sal * u) * R, (0.42 + 0.27 * i) * R, (0.2 - 0.018 * i) * R, 0.17 * R, q * 0.3 * (i % 2 ? 1 : -1), 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.8); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.035 * R; ctx.beginPath(); ctx.arc(q * (0.98 + sal * u) * R, (0.42 + 0.27 * i) * R, 0.09 * R, 3.6, 5.2); ctx.stroke(); }
    const x = q * (1.0 + sal) * R, y = 1.74 * R; ctx.beginPath(); ctx.ellipse(x, y + 0.13 * R, 0.1 * R, 0.17 * R, 0, 0, 7); boya(ctx, s.renk, KONTUR, LW * 0.7); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 0.24 * R, y - 0.13 * R); ctx.lineTo(x + k * 0.24 * R, y + 0.13 * R); ctx.closePath(); boya(ctx, K.ust.kusak, KONTUR, LW * 0.6); } daire(ctx, x, y, 0.065 * R, K.ust.kusak, LW * 0.6); }
}
function cepkenCiz(ctx, K, R) {
  const u = K.ust;
  ctx.strokeStyle = rgba(u.cizgi, 0.75); ctx.lineWidth = 0.05 * R; for (let x = -1.2; x <= 1.2; x += 0.17) { ctx.beginPath(); ctx.moveTo(x * R, -0.1 * R); ctx.lineTo(x * 0.96 * R, 2.5 * R); ctx.stroke(); }
  for (const y of [0.55, 1.05, 1.55]) daire(ctx, 0, y * R, 0.05 * R, u.sirma, LW * 0.4);
  ctx.strokeStyle = rgba('#5a3a20', 0.35); ctx.lineWidth = 0.035 * R; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 2.4 * R); ctx.stroke();
  for (const sg of [-1, 1]) {
    const yol = () => { ctx.beginPath(); ctx.moveTo(sg * 0.34 * R, -0.12 * R); ctx.bezierCurveTo(sg * 0.3 * R, 0.7 * R, sg * 0.62 * R, 1.5 * R, sg * 0.5 * R, 2.42 * R); ctx.lineTo(sg * 1.5 * R, 2.42 * R); ctx.lineTo(sg * 1.5 * R, -0.2 * R); ctx.closePath(); };
    yol(); boya(ctx, u.yelek, KONTUR, LW * 0.9); ctx.save(); yol(); ctx.clip();
    if (sg < 0) { ctx.fillStyle = rgba(u.yelekIsik, 0.8); ctx.beginPath(); ctx.ellipse(-0.95 * R, 0.5 * R, 0.34 * R, 0.6 * R, 0.2, 0, Math.PI * 2); ctx.fill(); } else { ctx.fillStyle = 'rgba(20,16,10,0.16)'; ctx.fillRect(0.7 * R, -0.2 * R, R, 3 * R); }
    ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.055 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg * 0.44 * R, -0.12 * R); ctx.bezierCurveTo(sg * 0.4 * R, 0.7 * R, sg * 0.73 * R, 1.5 * R, sg * 0.61 * R, 2.42 * R); ctx.stroke();
    ctx.lineWidth = 0.04 * R; for (const y of [0.62, 1.12, 1.62]) { ctx.beginPath(); ctx.arc(sg * (0.72 + (y > 1 ? 0.06 : 0)) * R, y * R, 0.1 * R, 0.4, 5.2); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = K.alt; ctx.fillRect(-1.6 * R, 3.0 * R, 3.2 * R, 0.6 * R);
  const kus = () => { ctx.beginPath(); ctx.moveTo(-1.4 * R, 2.3 * R); ctx.quadraticCurveTo(0, 2.42 * R, 1.4 * R, 2.3 * R); ctx.lineTo(1.4 * R, 3.05 * R); ctx.quadraticCurveTo(0, 3.18 * R, -1.4 * R, 3.05 * R); ctx.closePath(); };
  kus(); boya(ctx, u.kusak, KONTUR, LW * 0.8); ctx.strokeStyle = u.kusakKoyu; ctx.lineWidth = 0.045 * R; for (const y of [2.5, 2.68, 2.88]) { ctx.beginPath(); ctx.moveTo(-1.3 * R, y * R); ctx.quadraticCurveTo(0, (y + 0.16) * R, 1.3 * R, (y - 0.06) * R); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-0.62 * R, 2.4 * R); ctx.lineTo(-0.38 * R, 2.42 * R); ctx.lineTo(-0.34 * R, 3.4 * R); ctx.lineTo(-0.7 * R, 3.36 * R); ctx.closePath(); boya(ctx, u.kusak, KONTUR, LW * 0.6);
}
function entariSerit(ctx, K, R, y0, y1, w0, w1) {   // önde görünen çizgili entari paneli
  const u = K.ust, yol = () => { ctx.beginPath(); ctx.moveTo(-w0 * R, y0 * R); ctx.lineTo(w0 * R, y0 * R); ctx.lineTo(w1 * R, y1 * R); ctx.lineTo(-w1 * R, y1 * R); ctx.closePath(); };
  yol(); ctx.fillStyle = u.ic; ctx.fill(); ctx.save(); yol(); ctx.clip(); ctx.strokeStyle = rgba(u.cizgi, 0.8); ctx.lineWidth = 0.055 * R; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * 0.13 * R, y0 * R); ctx.lineTo(k * 0.16 * R, y1 * R); ctx.stroke(); } ctx.restore();
}
function kaftanCiz(ctx, K, R) {
  const u = K.ust; entariSerit(ctx, K, R, -0.2, 3.7, 0.52, 0.42);
  ctx.beginPath(); ctx.rect(-0.7 * R, 2.05 * R, 1.4 * R, 0.62 * R); boya(ctx, u.kusak, KONTUR, LW * 0.7); ctx.strokeStyle = u.kusakKoyu; ctx.lineWidth = 0.04 * R; for (const y of [2.2, 2.36, 2.52]) { ctx.beginPath(); ctx.moveTo(-0.7 * R, y * R); ctx.lineTo(0.7 * R, (y + 0.05) * R); ctx.stroke(); }
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sg * 0.42 * R, -0.14 * R); ctx.bezierCurveTo(sg * 0.5 * R, 0.9 * R, sg * 0.36 * R, 2.2 * R, sg * 0.4 * R, 3.8 * R); ctx.lineTo(sg * 1.6 * R, 3.8 * R); ctx.lineTo(sg * 1.6 * R, -0.2 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW * 0.9);
    ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.54 * R, -0.14 * R); ctx.bezierCurveTo(sg * 0.62 * R, 0.9 * R, sg * 0.48 * R, 2.2 * R, sg * 0.52 * R, 3.8 * R); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.22)'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(sg * 0.86 * R, 1.3 * R); ctx.quadraticCurveTo(sg * 0.8 * R, 2.4 * R, sg * 0.88 * R, 3.6 * R); ctx.stroke();
  }
  ctx.fillStyle = rgba(u.isik, 0.7); ctx.beginPath(); ctx.ellipse(-0.98 * R, 0.55 * R, 0.24 * R, 0.6 * R, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(20,16,10,0.15)'; ctx.fillRect(0.82 * R, -0.2 * R, R, 4.2 * R);
}
function yemeni(ctx, K, R, x, y, s) { ctx.beginPath(); ctx.moveTo(x - 0.26 * R, y - 0.16 * R); ctx.quadraticCurveTo(x - 0.36 * R, y + 0.26 * R, x, y + 0.3 * R); ctx.quadraticCurveTo(x + 0.36 * R, y + 0.26 * R, x + 0.26 * R, y - 0.16 * R); ctx.quadraticCurveTo(x, y - 0.02 * R, x - 0.26 * R, y - 0.16 * R); ctx.closePath(); boya(ctx, K.ayakkabi, KONTUR, LW * 0.9); }
function salvarCiz(ctx, K, R, bacak) {
  for (const s of [-1, 1]) { const f = bacak[s < 0 ? 'A' : 'B'], x = f[0] * R, y = f[1] * R; tup(ctx, [[x, y - 0.7 * R], [x, y - 0.02 * R]], 0.3 * R, K.corap); yemeni(ctx, K, R, x, y + 0.02 * R, s); }
  for (const s of [-1, 1]) { const f = bacak[s < 0 ? 'A' : 'B'], x = f[0] * R, y = f[1] * R - 0.42 * R;
    ctx.beginPath(); ctx.moveTo(s * -0.06 * R, 2.9 * R); ctx.lineTo(s * 1.1 * R, 2.9 * R); ctx.bezierCurveTo(s * 1.5 * R, 3.7 * R, x + s * 0.72 * R, y - 0.34 * R, x + s * 0.3 * R, y); ctx.quadraticCurveTo(x, y + 0.12 * R, x - s * 0.3 * R, y); ctx.bezierCurveTo(x - s * 0.42 * R, y - 0.42 * R, s * 0.02 * R, 4.5 * R, s * -0.06 * R, 4.3 * R); ctx.closePath(); boya(ctx, K.alt, KONTUR, LW);
    ctx.strokeStyle = K.altKoyu; ctx.lineWidth = 0.05 * R; for (const q of [0.35, 0.66, 0.92]) { ctx.beginPath(); ctx.moveTo(s * q * R, 3.2 * R); ctx.quadraticCurveTo(s * (q + 0.22) * R, 4.1 * R, x + s * (q - 0.55) * 0.5 * R, y - 0.12 * R); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - 0.31 * R, y); ctx.quadraticCurveTo(x, y + 0.13 * R, x + 0.31 * R, y); ctx.strokeStyle = K.ust.sirma || K.altKoyu; ctx.lineWidth = 0.07 * R; ctx.stroke(); }
}
function entariCiz(ctx, K, R, bacak) {
  if (bacak.diz) {                 // diz çökmüş: etek yere yayılır, bir diz önde
    const u = K.ust; ctx.beginPath(); ctx.moveTo(-1.06 * R, 2.9 * R); ctx.bezierCurveTo(-1.5 * R, 3.5 * R, -2.0 * R, 4.0 * R, -1.9 * R, 4.28 * R); ctx.quadraticCurveTo(0, 4.62 * R, 1.9 * R, 4.28 * R); ctx.bezierCurveTo(2.0 * R, 4.0 * R, 1.5 * R, 3.5 * R, 1.06 * R, 2.9 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW);
    entariSerit(ctx, K, R, 3.0, 4.42, 0.42, 0.62); ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.5 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.6 * R, 3.8 * R, s * 0.76 * R, 4.4 * R); ctx.stroke(); }
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 1.12 * R, 3.86 * R, 0.6 * R, 0.4 * R, s * 0.25, 0, Math.PI * 2); boya(ctx, u.renk, null, 0); ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.ellipse(s * 1.12 * R, 3.86 * R, 0.6 * R, 0.4 * R, s * 0.25, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = rgba(u.isik, 0.7); ctx.beginPath(); ctx.ellipse(s * 1.1 * R, 3.72 * R, 0.36 * R, 0.16 * R, s * 0.2, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  for (const s of [-1, 1]) { const f = (bacak[s < 0 ? 'A' : 'B']) || [s * 0.5, 5.55]; yemeni(ctx, K, R, f[0] * R, f[1] * R + 0.02 * R, s); }
  const u = K.ust, dal = bacak.A && bacak.B ? (bacak.A[1] - bacak.B[1]) * 0.25 : 0;
  ctx.beginPath(); ctx.moveTo(-1.08 * R, 3.0 * R); ctx.lineTo(1.08 * R, 3.0 * R); ctx.quadraticCurveTo(1.3 * R, 4.3 * R, (1.42 + dal) * R, 5.34 * R); ctx.quadraticCurveTo(0, 5.6 * R, (-1.42 + dal) * R, 5.34 * R); ctx.quadraticCurveTo(-1.3 * R, 4.3 * R, -1.08 * R, 3.0 * R); ctx.closePath(); boya(ctx, u.renk, KONTUR, LW);
  entariSerit(ctx, K, R, 3.0, 5.44, 0.42, 0.6);
  for (const s of [-1, 1]) { ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.9; ctx.beginPath(); ctx.moveTo(s * 0.4 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.42 * R, 4.4 * R, s * 0.6 * R, 5.46 * R); ctx.stroke(); ctx.strokeStyle = u.sirma; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(s * 0.52 * R, 3.0 * R); ctx.quadraticCurveTo(s * 0.54 * R, 4.4 * R, s * 0.72 * R, 5.44 * R); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,20,10,0.2)'; ctx.beginPath(); ctx.moveTo(s * 0.86 * R, 3.2 * R); ctx.quadraticCurveTo(s * 0.98 * R, 4.4 * R, s * 1.08 * R, 5.36 * R); ctx.stroke(); }
}

// yerde bağdaş kurmuş bacaklar (önden)
function bagdasCiz(ctx, K, R) {
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(-s * 0.72 * R, 4.06 * R); ctx.rotate(s * 0.2); ctx.beginPath(); ctx.ellipse(0, 0, 0.46 * R, 0.25 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); ctx.restore(); tup(ctx, [[s * 0.56 * R, 3.16 * R], [s * 1.5 * R, 3.62 * R], [-s * 0.42 * R, 3.98 * R]], 0.62 * R, s < 0 ? K.altKoyu : K.alt); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 0.1 * R; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 0.86 * R, 3.18 * R); ctx.quadraticCurveTo(s * 1.3 * R, 3.34 * R, s * 1.58 * R, 3.5 * R); ctx.stroke(); }
}
// omuzlara dökülen uzun saç (arka kat)
function uzunArka(ctx, K, R, t) {
  const s = K.sac, h = 0.03 * Math.sin(t * 1.9); ctx.beginPath(); ctx.moveTo(-0.9 * R, -0.7 * R); ctx.bezierCurveTo(-1.4 * R, -0.1 * R, -1.16 * R, 0.6 * R, -1.34 * R, 1.1 * R); ctx.bezierCurveTo(-1.4 * R, 1.5 * R, (-1.1 + h) * R, 1.76 * R, -0.72 * R, 1.62 * R); ctx.lineTo(0.72 * R, 1.62 * R); ctx.bezierCurveTo((1.1 + h) * R, 1.76 * R, 1.4 * R, 1.5 * R, 1.34 * R, 1.1 * R); ctx.bezierCurveTo(1.16 * R, 0.6 * R, 1.4 * R, -0.1 * R, 0.9 * R, -0.7 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.isik; ctx.lineWidth = 0.06 * R; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 1.12 * R, 0.5 * R); ctx.quadraticCurveTo(q * 1.04 * R, 0.96 * R, q * 1.14 * R, 1.34 * R); ctx.stroke(); }
}
// dağınık saç: tepede ve alında tutamlar
// ikiye ayrılmış, perçemli küçük kız saçı (ön kat)
function ikiliOn(ctx, K, R) {
  const s = K.sac; ctx.beginPath(); ctx.moveTo(-1.02 * R, 0.2 * R); ctx.bezierCurveTo(-1.14 * R, -0.84 * R, -0.58 * R, -1.18 * R, 0, -1.18 * R); ctx.bezierCurveTo(0.58 * R, -1.18 * R, 1.14 * R, -0.84 * R, 1.02 * R, 0.2 * R); ctx.lineTo(0.9 * R, 0.1 * R); ctx.quadraticCurveTo(0.92 * R, -0.24 * R, 0.76 * R, -0.42 * R); ctx.quadraticCurveTo(0.62 * R, -0.3 * R, 0.42 * R, -0.34 * R); ctx.quadraticCurveTo(0.24 * R, -0.28 * R, 0.06 * R, -0.36 * R); ctx.quadraticCurveTo(-0.14 * R, -0.28 * R, -0.36 * R, -0.36 * R); ctx.quadraticCurveTo(-0.56 * R, -0.3 * R, -0.76 * R, -0.42 * R); ctx.quadraticCurveTo(-0.92 * R, -0.24 * R, -0.9 * R, 0.1 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW);
  ctx.strokeStyle = s.isik; ctx.lineCap = 'round'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); ctx.arc(0, -0.2 * R, 0.8 * R, derece(-150), derece(-112)); ctx.stroke(); ctx.lineWidth = 0.05 * R; ctx.strokeStyle = 'rgba(60,30,30,0.3)'; for (const [a, b] of [[-0.36, -0.2], [0.06, 0.06], [0.42, 0.3]]) { ctx.beginPath(); ctx.moveTo(a * R, -0.4 * R); ctx.quadraticCurveTo(b * R, -0.7 * R, b * 0.7 * R, -0.96 * R); ctx.stroke(); }
}
function yakaCiz(ctx, K, R) { for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0.12 * R); ctx.quadraticCurveTo(q * 0.3 * R, 0.1 * R, q * 0.52 * R, -0.1 * R); ctx.bezierCurveTo(q * 0.86 * R, 0.14 * R, q * 0.72 * R, 0.62 * R, q * 0.34 * R, 0.6 * R); ctx.quadraticCurveTo(q * 0.08 * R, 0.52 * R, 0, 0.12 * R); ctx.closePath(); boya(ctx, K.yaka, KONTUR, LW * 0.8); } }
// başörtüsünün boynu ve göğsü örten ön parçası
function basortuGogus(ctx, K, R) { const s = K.sac; ctx.beginPath(); ctx.moveTo(-0.96 * R, 0.4 * R); ctx.bezierCurveTo(-1.16 * R, 1.0 * R, -1.3 * R, 1.5 * R, -1.24 * R, 1.86 * R); ctx.quadraticCurveTo(-0.3 * R, 2.5 * R, 0.1 * R, 2.52 * R); ctx.quadraticCurveTo(0.6 * R, 2.4 * R, 1.24 * R, 1.86 * R); ctx.bezierCurveTo(1.3 * R, 1.5 * R, 1.16 * R, 1.0 * R, 0.96 * R, 0.4 * R); ctx.closePath(); boya(ctx, s.renk, KONTUR, LW); ctx.strokeStyle = s.koyu; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round'; for (const [a, b, c, e, f, g] of [[-0.86, 0.9, -0.5, 1.5, 0.5, 1.86], [-0.6, 1.1, -0.2, 1.5, 0.7, 1.5], [0.86, 0.8, 0.7, 1.2, 0.2, 1.3]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo(c * R, e * R, f * R, g * R); ctx.stroke(); } }
function tokaCiz(ctx, K, R) { const b = K.sac.tip === 'basortu', x = b ? 0.94 * R : 0.7 * R, y = b ? -0.62 * R : -0.66 * R; gulYaprak(ctx, x, y, 0.36 * R, -0.5, 0); gulYaprak(ctx, x, y, 0.36 * R, 2.4, 1); gulCiz(ctx, x, y, 0.27 * R, 3); }
// yere çömelmiş, eteği yayılmış oturuş
function comelikCiz(ctx, K, R) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.62 * R, 4.02 * R, 0.44 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); } ctx.beginPath(); ctx.moveTo(-1.02 * R, 2.4 * R); ctx.bezierCurveTo(-1.5 * R, 2.9 * R, -1.84 * R, 3.4 * R, -1.76 * R, 3.86 * R); ctx.quadraticCurveTo(0, 4.14 * R, 1.76 * R, 3.86 * R); ctx.bezierCurveTo(1.84 * R, 3.4 * R, 1.5 * R, 2.9 * R, 1.02 * R, 2.4 * R); ctx.quadraticCurveTo(0, 2.66 * R, -1.02 * R, 2.4 * R); ctx.closePath(); boya(ctx, kumasG(ctx, K.etek, -1.4 * R, 1.4 * R), KONTUR, LW); ctx.strokeStyle = 'rgba(90,30,50,0.2)'; ctx.lineWidth = 0.07 * R; ctx.lineCap = 'round'; for (const q of [-0.8, -0.3, 0.3, 0.8]) { ctx.beginPath(); ctx.moveTo(q * R, 2.7 * R); ctx.quadraticCurveTo(q * 1.3 * R, 3.2 * R, q * 1.5 * R, 3.82 * R); ctx.stroke(); } }

// etekle koltukta oturuş: dizlerden aşağı dökülen etek, altta ayaklar
function oturEtek(ctx, K, R, bacak) {
  const c = K.etek || K.ust.renk; for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 0.52 * R, 5.06 * R, 0.4 * R, 0.24 * R, 0, 0, 7); boya(ctx, K.ayakkabi, KONTUR, LW); }
  ctx.beginPath(); ctx.moveTo(-1.04 * R, 2.9 * R); ctx.bezierCurveTo(-1.3 * R, 3.3 * R, -1.34 * R, 3.7 * R, -1.22 * R, 4.1 * R); ctx.quadraticCurveTo(-1.26 * R, 4.6 * R, -1.18 * R, 4.94 * R); ctx.quadraticCurveTo(0, 5.14 * R, 1.18 * R, 4.94 * R); ctx.quadraticCurveTo(1.26 * R, 4.6 * R, 1.22 * R, 4.1 * R); ctx.bezierCurveTo(1.34 * R, 3.7 * R, 1.3 * R, 3.3 * R, 1.04 * R, 2.9 * R); ctx.closePath(); boya(ctx, kumasG(ctx, c, -1.4 * R, 1.4 * R), KONTUR, LW);
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * 0.56 * R, 3.62 * R, 0.44 * R, 0.17 * R, 0, 0, 7); ctx.fill(); } ctx.strokeStyle = 'rgba(40,20,50,0.24)'; ctx.lineWidth = 0.06 * R; for (const q of [-0.72, -0.24, 0.24, 0.72]) { ctx.beginPath(); ctx.moveTo(q * R, 3.86 * R); ctx.quadraticCurveTo(q * 1.1 * R, 4.4 * R, q * 1.16 * R, 4.96 * R); ctx.stroke(); }
}
// etekle diz çökmüş oturuş
function dizEtek(ctx, K, R) {
  ctx.beginPath(); ctx.moveTo(-1.04 * R, 2.9 * R); ctx.bezierCurveTo(-1.44 * R, 3.4 * R, -1.8 * R, 3.86 * R, -1.7 * R, 4.14 * R); ctx.quadraticCurveTo(0, 4.42 * R, 1.7 * R, 4.14 * R); ctx.bezierCurveTo(1.8 * R, 3.86 * R, 1.44 * R, 3.4 * R, 1.04 * R, 2.9 * R); ctx.closePath(); boya(ctx, kumasG(ctx, K.etek, -1.4 * R, 1.4 * R), KONTUR, LW);
  for (const q of [-1, 1]) { ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.ellipse(q * 0.9 * R, 3.66 * R, 0.4 * R, 0.17 * R, q * 0.25, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,50,0.26)'; ctx.lineWidth = 0.06 * R; ctx.beginPath(); ctx.moveTo(q * 0.36 * R, 3.3 * R); ctx.quadraticCurveTo(q * 0.6 * R, 3.8 * R, q * 0.76 * R, 4.24 * R); ctx.stroke(); }
}
