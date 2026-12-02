/* MERDİVENDEKİ YAĞ — katmanlı 2D karakter rigi (5 karakter)
   Katmanlar: topuz/arka saç → bacaklar → etek → gövde → boyun → kulak → kafa → yüz (göz, yaş, kaş, burun, ağız) → ön saç → örgüler → kollar/eller
   Yerel birim: santimetre. Orijin: iki ayağın ortası, zemin. y negatif = yukarı. */
'use strict';
const KONTUR = '#2a201d';

const TASARIM = {
  ZEYNEP: {
    ad: 'ZEYNEP', boy: 164, R: 11.9, cene: 0.25, kafaUzun: 1.02, kadin: true, kulak: false,
    ten: '#f4d2b8', tenG: '#dfae92', tenA: '#fde6d6', yanak: '#ee9a92', dudak: '#c9837c',
    sac: '#4b2e22', sacG: '#2f1b13', sacP: '#7b5040',
    sacTip: 'uzun', sacP_: -0.32, sacUst: -0.97, solY: -0.42, sagY: -0.3, yanAlt: 2.35, D: { ust: 1.18, yan: 1.1, alt: 2.35, uc: 1.3 },
    iris: '#7a5232', irisK: '#3d2614', kas: '#3a2418', kasKalin: 0.62,
    ust: '#9db89a', ustG: '#7c9a7a', ustP: '#bcd2b8',
    etek: 9, etekRenk: '#ebe0c8', etekG: '#cdbf9f', bacak: '#f4d2b8', bacakG: '#dfae92',
    corap: '#8d9aa8', corapG: '#6d7887',
    ayakY: 6.5, dizY: 44.5, kalcaY: 82, belY: 94, omuzY: 131,
    omuz: 17.2, bel: 12.4, kalca: 14.4, gogus: 15.6,
    kolUst: 26, kolAlt: 23.5, el: 8.2, kolK: 6.2, bilekK: 4.8, uylukK: 15.5, baldirK: 10.4,
    kisaKol: false, oturmaY: 44, boyunK: 0.35, gozW: 0.24, gozH: 0.27, kirpik: 1, gozY: 0.17,
  },
  EMRE: {
    ad: 'EMRE', boy: 180, R: 12.3, cene: 0.9, kafaUzun: 1.05, kadin: false, kulak: true, sakal: true,
    ten: '#e9bf98', tenG: '#cb9a72', tenA: '#f5d6b6', yanak: null,
    sac: '#231915', sacG: '#120c0a', sacP: '#4a3a33',
    sacTip: 'kisa',
    iris: '#4f3320', irisK: '#2a1a10', kas: '#1e1511', kasKalin: 0.95,
    ust: '#34466a', ustG: '#26344f', ustP: '#4a5f88',
    alt: '#3c3f47', altG: '#2a2c32',
    corap: '#2e3036', corapG: '#1e2024',
    ayakY: 7, dizY: 48, kalcaY: 91, belY: 104, omuzY: 145,
    omuz: 20.5, bel: 15.2, kalca: 12.6, gogus: 18.5,
    kolUst: 29, kolAlt: 26, el: 9.2, kolK: 7.4, bilekK: 5.6, uylukK: 15.5, baldirK: 11.5,
    kisaKol: false, oturmaY: 46, boyunK: 0.42, gozW: 0.22, gozH: 0.235, kirpik: 0, gozY: 0.16,
  },
  NEHIR: {
    ad: 'NEHIR', boy: 114, R: 11.0, cene: 0.05, kafaUzun: 0.98, kadin: true, kulak: false, cocuk: true,
    ten: '#f8dcc8', tenG: '#e6b8a0', tenA: '#fff0e4', yanak: '#f2948f', dudak: '#d98f8a',
    sac: '#8a5532', sacG: '#5e3519', sacP: '#b7805a',
    sacTip: 'orgu', sacP_: 0, sacUst: -0.98, solY: -0.36, sagY: -0.36, yanAlt: 0.7, D: { ust: 1.15, yan: 1.08, alt: 0.72, uc: 1.1 }, kurdele: '#f2c230',
    iris: '#6d4a2c', irisK: '#36220f', kas: '#6b4428', kasKalin: 0.55,
    ust: '#f6dc84', ustG: '#dfbf5e', ustP: '#fbeab0', desen: '#ffffff',
    etek: 38, etekRenk: '#f6dc84', etekG: '#dfbf5e', bacak: '#f7f3ec', bacakG: '#ddd6ca', elbise: true,
    corap: '#f1ece4', corapG: '#d4cdc2',
    ayakY: 5, dizY: 31, kalcaY: 55, belY: 64, omuzY: 86,
    omuz: 11.6, bel: 10.2, kalca: 10.6, gogus: 11.0,
    kolUst: 17, kolAlt: 15.5, el: 6.0, kolK: 4.6, bilekK: 3.7, uylukK: 10.5, baldirK: 7.6,
    kisaKol: true, oturmaY: 30, boyunK: 0.3, gozW: 0.27, gozH: 0.3, kirpik: 0.8, gozY: 0.2,
  },
  SANIYE: {
    ad: 'SANIYE', boy: 160, R: 11.9, cene: 0.55, kafaUzun: 1.03, kadin: true, kulak: true, kirisik: true,
    ten: '#e8c3a3', tenG: '#cc9f80', tenA: '#f3d9c2', yanak: '#d98a7e', dudak: '#a8665f',
    sac: '#a7a29e', sacG: '#7d7874', sacP: '#d9d5d0',
    sacTip: 'topuz', sacP_: 0, sacUst: -0.99, solY: -0.6, sagY: -0.6, yanAlt: 0.22, D: { ust: 1.1, yan: 1.05, alt: 0.24, uc: 1.04 },
    iris: '#4a3324', irisK: '#241810', kas: '#6e6660', kasKalin: 0.72, gozKapak: 0.86,
    ust: '#6a2632', ustG: '#4e1a24', ustP: '#87394a',
    hirka: '#2b2628', hirkaG: '#1b1819', hirkaP: '#433c3f',
    etek: 8, etekRenk: '#6a2632', etekG: '#4e1a24', bacak: '#5b4a46', bacakG: '#463936', elbise: true,
    corap: '#e996b2', corapG: '#c97592',
    ayakY: 6.5, dizY: 43.5, kalcaY: 80, belY: 92, omuzY: 128,
    omuz: 17.6, bel: 15.4, kalca: 16.2, gogus: 17.4,
    kolUst: 25.5, kolAlt: 23, el: 8.2, kolK: 6.8, bilekK: 5.0, uylukK: 16.5, baldirK: 11.4,
    kisaKol: false, oturmaY: 44, boyunK: 0.37, gozW: 0.215, gozH: 0.235, kirpik: 0.6, gozY: 0.17,
  },
  SEVDA: {
    ad: 'SEVDA', boy: 168, R: 11.9, cene: 0.35, kafaUzun: 1.03, kadin: true, kulak: false, ruj: '#b8323f',
    ten: '#f0ccb0', tenG: '#d9a88a', tenA: '#fbe2cf', yanak: '#e98d8a', dudak: '#b8323f',
    sac: '#1f1717', sacG: '#0d0909', sacP: '#4a3b3c',
    sacTip: 'kisaDalga', sacP_: 0.45, sacUst: -0.97, solY: -0.28, sagY: -0.46, yanAlt: 1.15, D: { ust: 1.26, yan: 1.22, alt: 1.15, uc: 1.36 },
    iris: '#3a2a22', irisK: '#1a120d', kas: '#1d1513', kasKalin: 0.7,
    ust: '#7b4a8c', ustG: '#5d3570', ustP: '#9a6aab',
    alt: '#25232a', altG: '#16151a',
    corap: '#f2a6c0', corapG: '#d4859f', ponpon: '#f9c6d8',
    ayakY: 6.5, dizY: 45.5, kalcaY: 84, belY: 96, omuzY: 134,
    omuz: 16.8, bel: 12.2, kalca: 14.2, gogus: 15.4,
    kolUst: 26.5, kolAlt: 24, el: 8.2, kolK: 6.0, bilekK: 4.7, uylukK: 15.2, baldirK: 10.4,
    kisaKol: false, oturmaY: 45, boyunK: 0.34, gozW: 0.235, gozH: 0.25, kirpik: 1.5, gozY: 0.17,
  },
};

const IFADE = {
  notr:     { kasY: 0,    kasCat: 0,    kasUzgun: 0,    gozAc: 1,    gozbebek: 1,    gulus: 0.12 },
  rahat:    { kasY: 0.1,  kasCat: 0,    kasUzgun: 0,    gozAc: 0.94, gozbebek: 1,    gulus: 0.55 },
  gulumse:  { kasY: 0.12, kasCat: 0,    kasUzgun: 0,    gozAc: 0.86, gozbebek: 1,    gulus: 0.85 },
  sinsi:    { kasY: -0.05,kasCat: 0.25, kasUzgun: 0,    gozAc: 0.8,  gozbebek: 0.95, gulus: 0.7 },
  merakli:  { kasY: 0.35, kasCat: 0,    kasUzgun: 0.1,  gozAc: 1.06, gozbebek: 1.05, gulus: 0.12 },
  supheli:  { kasY: -0.1, kasCat: 0.65, kasUzgun: 0,    gozAc: 0.88, gozbebek: 1,    gulus: -0.08 },
  sasirmis: { kasY: 0.85, kasCat: 0,    kasUzgun: 0.15, gozAc: 1.17, gozbebek: 1.05, gulus: 0 },
  ciddi:    { kasY: -0.05,kasCat: 0.5,  kasUzgun: 0,    gozAc: 0.96, gozbebek: 1.05, gulus: -0.15 },
  sert:     { kasY: -0.15,kasCat: 0.85, kasUzgun: 0,    gozAc: 0.9,  gozbebek: 0.95, gulus: -0.3 },
  ofkeli:   { kasY: -0.2, kasCat: 1.0,  kasUzgun: 0,    gozAc: 1.05, gozbebek: 0.9,  gulus: -0.4 },
  igrenmis: { kasY: -0.1, kasCat: 0.7,  kasUzgun: 0.2,  gozAc: 0.8,  gozbebek: 1,    gulus: -0.5 },
  endiseli: { kasY: 0.25, kasCat: 0.1,  kasUzgun: 0.65, gozAc: 1.06, gozbebek: 1.12, gulus: -0.25 },
  uzgun:    { kasY: 0.15, kasCat: 0,    kasUzgun: 0.95, gozAc: 0.9,  gozbebek: 1.1,  gulus: -0.35 },
  aci:      { kasY: 0.1,  kasCat: 0.35, kasUzgun: 0.8,  gozAc: 0.72, gozbebek: 1,    gulus: -0.3 },
  korkmus:  { kasY: 0.55, kasCat: 0.05, kasUzgun: 0.85, gozAc: 1.2,  gozbebek: 1.3,  gulus: -0.35 },
  dehset:   { kasY: 0.95, kasCat: 0,    kasUzgun: 1,    gozAc: 1.32, gozbebek: 1.45, gulus: -0.45 },
  yorgun:   { kasY: 0.05, kasCat: 0.1,  kasUzgun: 0.4,  gozAc: 0.78, gozbebek: 1,    gulus: -0.1 },
  bos:      { kasY: 0.02, kasCat: 0,    kasUzgun: 0,    gozAc: 1.0,  gozbebek: 0.92, gulus: 0.0 },
  kararli:  { kasY: -0.08,kasCat: 0.45, kasUzgun: 0.2,  gozAc: 0.95, gozbebek: 1.05, gulus: -0.1 },
};
function ifadeKaris(a, b, k) { const A = IFADE[a] || a, B = IFADE[b] || b, o = {}; for (const q in A) o[q] = lerp(A[q], B[q], k); return o; }

// İki kemikli ters kinematik (2B). dis: dirseğin dışa bakacağı yön (+1 sağ / -1 sol)
function ik(sx, sy, tx, ty, a, b, dis) {
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(a - b) + 0.5, a + b - 0.3);
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const c1 = [sx + a * Math.cos(th + al), sy + a * Math.sin(th + al)], c2 = [sx + a * Math.cos(th - al), sy + a * Math.sin(th - al)];
  const e = (c1[0] - sx) * dis > (c2[0] - sx) * dis ? c1 : c2;
  const ux = Math.cos(th), uy = Math.sin(th);
  return { dirsek: e, el: [sx + ux * d, sy + uy * d] };
}
function norm(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }

/* =========================================================================
   KAFA
   ========================================================================= */
function kafaYolu(T, yaw) {
  const R = T.R, U = T.kafaUzun, c = T.cene, sy = Math.sin(yaw);
  const kay = (x, y) => [x + sy * 0.15 * R * clamp((y / R - 0.15) / 0.85), y];
  const p = new Path2D();
  const jx = lerp(0.62, 0.74, c) * R, jy = lerp(0.84, 0.8, c) * R * U;
  const seq = [
    ['M', 0, -1.04 * R * U],
    ['C', 0.62 * R, -1.05 * R * U, 1.0 * R, -0.72 * R * U, 1.0 * R, -0.1 * R * U],
    ['C', 1.0 * R, lerp(0.38, 0.5, c) * R * U, lerp(0.86, 0.9, c) * R, jy - 0.08 * R, jx, jy],
    ['C', lerp(0.48, 0.55, c) * R, lerp(0.98, 0.98, c) * R * U, 0.22 * R, 1.03 * R * U, 0, 1.03 * R * U],
    ['C', -0.22 * R, 1.03 * R * U, -lerp(0.48, 0.55, c) * R, 0.98 * R * U, -jx, jy],
    ['C', -lerp(0.86, 0.9, c) * R, jy - 0.08 * R, -1.0 * R, lerp(0.38, 0.5, c) * R * U, -1.0 * R, -0.1 * R * U],
    ['C', -1.0 * R, -0.72 * R * U, -0.62 * R, -1.05 * R * U, 0, -1.04 * R * U],
  ];
  for (const s of seq) {
    if (s[0] === 'M') { const q = kay(s[1], s[2]); p.moveTo(q[0], q[1]); }
    else { const a = kay(s[1], s[2]), b = kay(s[3], s[4]), d = kay(s[5], s[6]); p.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }
  }
  p.closePath(); return p;
}

// Saç çizgisi yüksekliği (θ: kafa etrafındaki açı, 0 = ön; + ekranda sağ). Değer R biriminde.
function sacCizgisiKisa(th) {
  const a = Math.abs(th), P = -0.5;
  let y;
  if (a <= 1.02) {
    if (th < P) y = lerp(-0.86, -0.36, Math.pow((P - th) / (1.02 + P), 0.8));
    else y = lerp(-0.86, -0.34, Math.pow((th - P) / (1.02 - P), 0.75)) + 0.075 * Math.abs(Math.sin((th - P) * 7.2)) * (1 - (th - P) / 1.6);
  }
  else if (a < 1.38) y = lerp(-0.34, 0.3, ss((a - 1.02) / 0.36));
  else if (a < 1.62) y = lerp(0.3, 0.18, (a - 1.38) / 0.24);
  else if (a < 2.0) y = lerp(0.18, 0.86, ss((a - 1.62) / 0.38));
  else y = 0.86 + 0.04 * ss((a - 2.0) / (Math.PI - 2.0));
  return y;
}
function sacCizgisiKadin(th, T) {
  const a = Math.abs(th), P = T.sacP_;
  let y;
  if (a <= 1.0) {
    if (th < P) y = lerp(T.sacUst, T.solY, Math.pow((P - th) / (1.0 + P), 0.62)) + (T.sacTip === 'topuz' ? 0 : 0.03 * Math.abs(Math.sin(th * 9)));
    else y = lerp(T.sacUst, T.sagY, Math.pow((th - P) / (1.0 - P), 0.55));
  }
  else if (a < 1.2) { const e = th < 0 ? T.solY : T.sagY; y = lerp(e, T.yanAlt, ss((a - 1.0) / 0.2)); }
  else y = T.yanAlt;
  return y;
}
function sacR(T) { return T.sacTip === 'kisa' ? sacCizgisiKisa : th => sacCizgisiKadin(th, T); }

function kulakCiz(ctx, T, d, L, yaw, nod) {
  const R = T.R, g = d.isik;
  for (const tar of [-1, 1]) {
    const a = tar * Math.PI / 2 + yaw, v = Math.cos(a);
    if (v < -0.5) continue;
    const kx = R * 0.97 * Math.sin(a), ky = 0.16 * R + nod * 0.1 * R, sg = Math.sign(kx) || tar;
    const k = new Path2D(); k.ellipse(kx + sg * 0.1 * R, ky, 0.19 * R * (0.6 + 0.4 * Math.abs(Math.sin(a))), 0.29 * R, sg * 0.15, 0, TAU);
    boya(ctx, k, T.ten, { r: T.tenG, dx: g.dx * 0.06 * R, dy: g.dy * 0.06 * R }, KONTUR, L);
    ctx.beginPath(); ctx.arc(kx + sg * 0.1 * R, ky, 0.1 * R, sg > 0 ? -0.8 : Math.PI - 0.9, sg > 0 ? 0.9 : Math.PI + 0.8);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.6; ctx.stroke();
  }
}

function topuzCiz(ctx, T, d, L) {
  const R = T.R, g = d.isik, kay = -Math.sin(d.yaw) * 0.12 * R;
  const arka = Math.cos(d.yaw) < 0;
  const cx = kay * 1.4, cy = arka ? -0.7 * R : -1.02 * R, r = arka ? 0.5 * R : 0.44 * R;
  const p = new Path2D(); p.ellipse(cx, cy, r * 1.08, r, 0, 0, TAU);
  boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.12 * R, dy: g.dy * 0.1 * R }, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(T.sacG, 0.8); ctx.lineWidth = L * 0.6;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, r * (0.95 - i * 0.2), r * (0.75 - i * 0.16), 0.2, Math.PI * 1.1, Math.PI * 2.2); ctx.stroke(); }
  ctx.strokeStyle = rgba(T.sacP, 0.7); ctx.lineWidth = L; ctx.beginPath(); ctx.ellipse(cx - r * 0.2, cy - r * 0.25, r * 0.6, r * 0.42, 0, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
}

function kafaCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw;
  const cy = Math.cos(yaw), on = cy > -0.05;
  const g = d.isik;
  const nod = d.nod || 0;
  const kafa = kafaYolu(T, yaw);
  const SR_ = sacR(T);
  if (T.sacTip === 'topuz') topuzCiz(ctx, T, d, L);
  if (T.kulak) kulakCiz(ctx, T, d, L, yaw, nod);
  boya(ctx, kafa, T.ten, { r: T.tenG, dx: g.dx * 0.15 * R, dy: g.dy * 0.1 * R }, null, 0);
  if (on) { // saçın alına düşen gölgesi
    ctx.save(); ctx.clip(kafa); ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const th = -Math.PI / 2 + Math.PI * i / 40 - yaw; const x = R * Math.sin(th + yaw), y = (Math.min(SR_(norm(th)), 0.6) + 0.13) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.lineTo(R * 1.2, -R * 1.4); ctx.lineTo(-R * 1.2, -R * 1.4); ctx.closePath();
    ctx.fillStyle = rgba(T.tenG, 0.8); ctx.fill(); ctx.restore();
  }
  if (cy > -0.25) yuzCiz(ctx, T, d, L, kafa);
  ctx.lineWidth = L; ctx.strokeStyle = KONTUR; ctx.lineJoin = 'round'; ctx.stroke(kafa);
  sacCiz(ctx, T, d, L);
  if (T.sacTip === 'orgu') orguCiz(ctx, T, d, L);
}

// Saç: dış siluet (üst kemer + yanlar) ile görünen saç çizgisi arasındaki bölge
function sacCiz(ctx, T, d, L) {
  const R = T.R, yaw = d.yaw, sy = Math.sin(yaw);
  const SR_ = sacR(T);
  const sal = (d.sacSal || 0) * 0.1 * R;
  const kay = -sy * 0.1 * R;
  const p = new Path2D();
  const thR = Math.PI / 2 - yaw, thL = -Math.PI / 2 - yaw;
  const yR = SR_(norm(thR)) * R, yL = SR_(norm(thL)) * R;
  const kisa = T.sacTip === 'kisa', dalga = T.sacTip === 'kisaDalga';
  if (kisa) {
    const sx = 1.09 * R, ust = 1.24;
    p.moveTo(-sx + kay, yL);
    p.bezierCurveTo(-sx * 1.04 + kay, -0.7 * R, -0.66 * R + kay, -ust * R - 0.02 * R, -0.12 * R + kay * 0.5, -ust * R - 0.04 * R);
    p.bezierCurveTo(0.5 * R + kay * 0.5, -ust * R + 0.02 * R, sx * 1.04 + kay, -0.72 * R, sx + kay, yR);
  } else {
    const D = T.D, sx = D.yan * R, ux = D.uc * R;
    p.moveTo(-ux + kay + sal, D.alt * R);
    if (dalga) {
      p.bezierCurveTo(-sx * 1.12 + kay, 0.85 * R, -sx * 0.98 + kay, 0.55 * R, -sx * 1.06 + kay, 0.2 * R);
      p.bezierCurveTo(-sx * 1.12 + kay, -0.1 * R, -sx * 0.96 + kay, -0.3 * R, -sx + kay, -0.45 * R);
    } else p.bezierCurveTo(-sx * 1.06 + kay, Math.min(1.1, D.alt * 0.5) * R, -sx * 1.04 + kay, 0.1 * R, -sx + kay, -0.45 * R);
    p.bezierCurveTo(-sx * 0.98 + kay, -1.0 * R, -0.6 * R + kay, -D.ust * R, 0.05 * R + kay * 0.5, -D.ust * R);
    p.bezierCurveTo(0.65 * R + kay, -D.ust * R, sx * 0.98 + kay, -1.0 * R, sx + kay, -0.45 * R);
    if (dalga) {
      p.bezierCurveTo(sx * 0.96 + kay, -0.3 * R, sx * 1.12 + kay, -0.1 * R, sx * 1.06 + kay, 0.2 * R);
      p.bezierCurveTo(sx * 0.98 + kay, 0.55 * R, sx * 1.12 + kay, 0.85 * R, ux + kay + sal, D.alt * R);
    } else p.bezierCurveTo(sx * 1.04 + kay, 0.1 * R, sx * 1.06 + kay, Math.min(1.1, D.alt * 0.5) * R, ux + kay + sal, D.alt * R);
    const N = 4; const xr = R * Math.sin(thR + yaw);
    for (let i = 1; i <= N; i++) p.lineTo(lerp(ux + kay + sal, xr + sal, i / N), D.alt * R + (i % 2 ? (dalga ? 0.1 : 0.06) * R : 0));
  }
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const th = thR - Math.PI * i / N;
    const y = SR_(norm(th)) * R;
    p.lineTo(R * 1.0 * Math.sin(th + yaw) + (y > 0.5 * R ? sal * clamp((y / R - 0.5) / 1.5) : 0), y);
  }
  if (!kisa) { const xl = -R * T.D.uc + kay + sal; for (let i = 1; i <= 4; i++) p.lineTo(lerp(R * Math.sin(thL + yaw) + sal, xl, i / 4), T.D.alt * R + (i % 2 ? (dalga ? 0.1 : 0.06) * R : 0)); }
  p.closePath();
  const g = d.isik;
  boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.2 * R, dy: g.dy * 0.12 * R }, KONTUR, L);
  // iç detaylar: tel çizgileri ve parlaklık
  ctx.save(); ctx.clip(p);
  const P = kisa ? -0.5 : T.sacP_;
  const px = R * Math.sin(P + yaw);
  const altUc = kisa ? 0.8 : T.D.alt;
  ctx.lineCap = 'round';
  if (Math.cos(P + yaw) > 0) {
    ctx.strokeStyle = rgba(T.sacG, 0.75); ctx.lineWidth = L * 0.55;
    for (let i = -3; i <= 4; i++) {
      if (i === 0) continue;
      const th = P + i * 0.24; if (Math.cos(th + yaw) < 0.05) continue;
      const ex = R * Math.sin(th + yaw), ey = SR_(norm(th)) * R - 0.06 * R;
      const bx = px + (ex - px) * 0.18;
      ctx.beginPath(); ctx.moveTo(bx, -1.0 * R); ctx.quadraticCurveTo(lerp(bx, ex, 0.6), -1.02 * R + (ey + R) * 0.25, ex, Math.min(ey, 0.3 * R)); ctx.stroke();
    }
    if (!kisa && T.D.alt > 0.8) { // yanlardan inen saç telleri
      for (const tar of [-1, 1]) for (let j = 0; j < 3; j++) {
        const x0 = tar * (1.02 + j * 0.05) * R + kay;
        ctx.beginPath(); ctx.moveTo(x0, -0.2 * R); ctx.quadraticCurveTo(x0 + tar * 0.08 * R, altUc * 0.5 * R, x0 + tar * (T.D.uc - 1.0) * R * 0.8 + sal, (altUc - 0.12) * R); ctx.stroke();
      }
    }
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.7;
    ctx.beginPath(); ctx.moveTo(px, SR_(P) * R + 0.02 * R); ctx.lineTo(px + 0.02 * R, -1.04 * R); ctx.stroke();
  } else {
    ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
    for (let i = 0; i < 7; i++) { const x = (-0.9 + i * 0.3) * R; ctx.beginPath(); ctx.moveTo(x * 0.4, -1.05 * R); ctx.quadraticCurveTo(x * 1.0, 0.2 * R, x * 1.08 + sal, (kisa ? 0.8 : Math.max(0.2, altUc - 0.05)) * R); ctx.stroke(); }
  }
  // gri saçta beyaz teller
  if (T.sacTip === 'topuz') {
    ctx.strokeStyle = rgba('#f4f1ec', 0.55); ctx.lineWidth = L * 0.6;
    for (let i = -3; i <= 3; i++) { const x = i * 0.26 * R + kay; ctx.beginPath(); ctx.moveTo(x * 0.6, -1.05 * R); ctx.quadraticCurveTo(x * 1.05, -0.5 * R, x * 1.15, 0.1 * R); ctx.stroke(); }
  }
  ctx.strokeStyle = rgba(T.sacP, 0.85); ctx.lineWidth = L * 1.2;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.42 * R, R * 0.78, R * 0.5, 0, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ctx.lineWidth = L * 0.8;
  ctx.beginPath(); ctx.ellipse(kay * 0.6 + sy * 0.15 * R, -0.42 * R, R * 0.78, R * 0.5, 0, Math.PI * 1.5, Math.PI * 1.62); ctx.stroke();
  ctx.restore();
}

// Uzun ve kısa dalgalı saçta: ön bakışta boynun arkasında görünen saç (daha koyu)
function arkaSac(ctx, T, d, L) {
  if (!(T.sacTip === 'uzun' || T.sacTip === 'kisaDalga')) return;
  const R = T.R, g = d.isik, sal = (d.sacSal || 0) * 0.1 * R, kay = -Math.sin(d.yaw) * 0.1 * R, A = T.D.alt;
  const w = T.sacTip === 'kisaDalga' ? 1.3 : 1.22;
  const p = new Path2D();
  p.moveTo(-R * 1.0 + kay, -0.2 * R);
  p.lineTo(R * 1.0 + kay, -0.2 * R);
  p.bezierCurveTo(R * 1.1 + kay, 0.6 * R, R * w + sal, (A - 0.5) * R, R * w + sal, (A - 0.02) * R);
  p.lineTo(-R * w + sal, (A - 0.02) * R);
  p.bezierCurveTo(-R * w + sal, (A - 0.5) * R, -R * 1.1 + kay, 0.6 * R, -R * 1.0 + kay, -0.2 * R);
  p.closePath();
  boya(ctx, p, karis(T.sacG, T.sac, 0.25), null, KONTUR, L);
}

// Nehir: iki örgü + kurdele
function orguCiz(ctx, T, d, L) {
  const R = T.R, g = d.isik, sal = (d.sacSal || 0) * 0.12 * R, yaw = d.yaw;
  for (const tar of [-1, 1]) {
    const a = tar * 1.45 + yaw; if (Math.cos(a) < -0.6) continue;
    const x0 = R * 1.0 * Math.sin(a) * 1.02, y0 = 0.45 * R;
    const pts = [];
    for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push([x0 + tar * 0.1 * R * Math.sin(k * 3) + sal * k, y0 + k * 2.05 * R]); }
    for (let i = 0; i < 6; i++) {
      const [x, y] = pts[i], [x2, y2] = pts[i + 1];
      const p = new Path2D(); p.ellipse((x + x2) / 2 + (i % 2 ? 0.05 : -0.05) * R, (y + y2) / 2, 0.24 * R * (1 - i * 0.07), 0.24 * R, (i % 2 ? 0.4 : -0.4), 0, TAU);
      boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.06 * R, dy: 0.05 * R }, KONTUR, L * 0.9);
    }
    const [ex, ey] = pts[6];
    const uc = new Path2D(); uc.moveTo(ex - 0.12 * R, ey); uc.quadraticCurveTo(ex, ey + 0.5 * R, ex + 0.14 * R, ey); uc.closePath();
    boya(ctx, uc, T.sac, null, KONTUR, L * 0.8);
    // kurdele
    const [kx, ky] = pts[5];
    for (const s of [-1, 1]) {
      const k = new Path2D(); k.moveTo(kx, ky); k.quadraticCurveTo(kx + s * 0.5 * R, ky - 0.32 * R, kx + s * 0.42 * R, ky + 0.16 * R); k.closePath();
      boya(ctx, k, T.kurdele, { r: karis(T.kurdele, '#a07010', 0.4), dx: 0.05 * R, dy: 0.05 * R }, KONTUR, L * 0.8);
    }
    const dg = new Path2D(); dg.arc(kx, ky, 0.09 * R, 0, TAU); boya(ctx, dg, T.kurdele, null, KONTUR, L * 0.7);
  }
}

function gozCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, w = T.gozW * R, ac = d.ifade.gozAc * (T.gozKapak || 1);
  let h = T.gozH * R * ac;
  const kir = clamp(d.kirp);
  const ic = -taraf;
  const iX = ex + ic * w * sx, dX = ex - ic * w * sx;
  const iY = ey + 0.12 * h, dY = ey - 0.02 * h - T.kirpik * 0.08 * h;
  const ustY = ey - h * 1.02, altY = ey + h * 0.82;
  const kapakY = lerp(ustY, altY - 0.1 * h, kir);
  const ustYol = (yy) => { ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), yy, lerp(dX, ex, 0.25), yy - 0.05 * h, dX, dY); };
  const goz = new Path2D();
  goz.moveTo(iX, iY); goz.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
  goz.bezierCurveTo(lerp(dX, ex, 0.3), altY, lerp(iX, ex, 0.35), altY, iX, iY); goz.closePath();
  const yas = clamp(d.gozyasi || 0);
  if (kir < 0.93) {
    ctx.save(); ctx.clip(goz);
    ctx.fillStyle = yas > 0.2 ? karis('#fbf7f2', '#f6dcdc', yas * 0.5) : '#fbf7f2'; ctx.fillRect(ex - w * 2, ey - h * 2, w * 4, h * 4);
    const ir = w * 0.66, lx = (d.bakX || 0) * w * 0.42 * sx, ly = (d.bakY || 0) * h * 0.32;
    const ix = ex + lx, iy = ey + ly + 0.06 * h;
    const gr = ctx.createLinearGradient(0, iy - ir, 0, iy + ir);
    gr.addColorStop(0, T.irisK); gr.addColorStop(0.55, T.iris); gr.addColorStop(1, karis(T.iris, '#ffffff', 0.18));
    ctx.beginPath(); ctx.ellipse(ix, iy, ir * sx, ir, 0, 0, TAU); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = L * 0.45; ctx.strokeStyle = rgba(T.irisK, 0.9); ctx.stroke();
    const pr = ir * 0.42 * d.ifade.gozbebek;
    ctx.beginPath(); ctx.ellipse(ix, iy, pr * sx, pr, 0, 0, TAU); ctx.fillStyle = '#16100e'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(ix - ir * 0.34 * sx, iy - ir * 0.38, ir * 0.27 * sx, ir * 0.27, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(ix + ir * 0.33 * sx, iy + ir * 0.33, ir * 0.11 * sx, ir * 0.11, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    if (yas > 0.15) { // ıslak göz: ek parıltılar ve alt kapakta su çizgisi
      ctx.globalAlpha = 0.85 * yas; ctx.beginPath(); ctx.ellipse(ix + ir * 0.05 * sx, iy + ir * 0.55, ir * 0.55 * sx, ir * 0.12, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ix - ir * 0.05 * sx, iy - ir * 0.05, ir * 0.12 * sx, ir * 0.12, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = rgba('#a9d6f7', 0.65 * yas); ctx.beginPath(); ctx.ellipse(ex, altY - 0.05 * h, w * 0.9 * sx, h * 0.22, 0, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ustYol(kapakY + 0.28 * h); ctx.lineTo(dX, ey - h * 3); ctx.lineTo(iX, ey - h * 3); ctx.closePath();
    ctx.fillStyle = 'rgba(70,55,60,0.22)'; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.3), lerp(iY, altY, 0.7)); ctx.quadraticCurveTo(lerp(iX, dX, 0.65), altY + 0.05 * h, dX, dY);
    ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.bezierCurveTo(lerp(iX, ex, 0.2), kapakY, lerp(dX, ex, 0.25), kapakY - 0.05 * h, dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * (1.25 + T.kirpik * 0.35); ctx.stroke();
    if (T.kirpik) {
      ctx.beginPath(); ctx.moveTo(dX, dY); ctx.quadraticCurveTo(dX - ic * 0.15 * w * sx, dY - 0.2 * h, dX - ic * 0.32 * w * sx * (T.kirpik > 1.2 ? 1.25 : 1), dY - 0.34 * h * (T.kirpik > 1.2 ? 1.3 : 1));
      ctx.lineWidth = L * 0.9 * Math.min(1.3, T.kirpik); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(lerp(iX, ex, 0.25), ustY - 0.28 * h - kir * 0.1 * h); ctx.quadraticCurveTo(ex, ustY - 0.42 * h, lerp(dX, ex, 0.15), ustY - 0.22 * h);
    ctx.strokeStyle = rgba(KONTUR, T.kirisik ? 0.45 : 0.32); ctx.lineWidth = L * 0.5; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(iX, iY); ctx.quadraticCurveTo(ex, altY - 0.25 * h, dX, dY);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 1.15; ctx.stroke();
    if (T.kirpik) { ctx.beginPath(); ctx.moveTo(dX, dY); ctx.lineTo(dX - ic * 0.2 * w * sx, dY + 0.15 * h); ctx.lineWidth = L * 0.8; ctx.stroke(); }
  }
  if (T.kirisik) { // göz altı ve kaz ayağı
    ctx.strokeStyle = rgba(KONTUR, 0.28); ctx.lineWidth = L * 0.45;
    ctx.beginPath(); ctx.moveTo(lerp(iX, dX, 0.2), altY + 0.35 * h); ctx.quadraticCurveTo(ex, altY + 0.6 * h, lerp(iX, dX, 0.85), altY + 0.25 * h); ctx.stroke();
    for (const k of [-0.25, 0.15]) { ctx.beginPath(); ctx.moveTo(dX - ic * 0.15 * w * sx, dY + k * h); ctx.lineTo(dX - ic * 0.5 * w * sx, dY + k * 1.8 * h); ctx.stroke(); }
  }
}

// Gözyaşı akıntısı (yanağa inen parlak mavi şerit + damla)
function yasCiz(ctx, T, d, L, ex, ey, sx, taraf, R) {
  const yas = clamp(d.gozyasi || 0), ak = clamp(d.yasAkis ?? (yas > 0.5 ? (yas - 0.5) * 2 : 0));
  if (ak <= 0.02) return;
  const h = T.gozH * R, ic = -taraf;
  const x0 = ex + ic * 0.35 * T.gozW * R * sx, y0 = ey + h * 0.75;
  const uz = ak * 0.95 * R, t = d.t || 0;
  const sall = 0.015 * R * Math.sin(t * 2.1 + taraf);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgba('#7fbde9', 0.9); ctx.lineWidth = 0.075 * R;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + sall, y0 + uz * 0.4, x0 - ic * 0.02 * R, y0 + uz * 0.7, x0 - ic * 0.03 * R + sall, y0 + uz); ctx.stroke();
  ctx.strokeStyle = rgba('#e8f6ff', 0.95); ctx.lineWidth = 0.025 * R;
  ctx.beginPath(); ctx.moveTo(x0 - 0.015 * R, y0 + 0.05 * R); ctx.lineTo(x0 - 0.015 * R + sall, y0 + uz * 0.65); ctx.stroke();
  // damla
  const dy = y0 + uz + 0.04 * R + ((t * 0.6) % 1) * 0.05 * R;
  ctx.fillStyle = rgba('#7fbde9', 0.95); ctx.beginPath(); ctx.ellipse(x0 - ic * 0.03 * R + sall, dy, 0.055 * R, 0.07 * R, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x0 - ic * 0.03 * R + sall - 0.018 * R, dy - 0.02 * R, 0.016 * R, 0, TAU); ctx.fill();
  ctx.restore();
}

function kasCiz(ctx, T, d, L, ex, ey, sx, taraf) {
  const R = T.R, f = d.ifade, w = T.gozW * R;
  const ic = -taraf;
  const baz = ey - T.gozH * R * 1.0 - 0.2 * R - f.kasY * 0.13 * R - (f.gozAc - 1) * 0.12 * R;
  const icX = ex + ic * w * 1.0 * sx - ic * f.kasCat * 0.06 * R * sx, disX = ex - ic * w * 1.15 * sx;
  const icY = baz + f.kasCat * 0.13 * R - f.kasUzgun * 0.16 * R + 0.02 * R;
  const disY = baz + 0.05 * R + f.kasUzgun * 0.05 * R - f.kasCat * 0.03 * R;
  const tepeY = baz - 0.07 * R - f.kasY * 0.03 * R + f.kasUzgun * 0.02 * R;
  const k = T.kasKalin * 0.11 * R;
  const p = new Path2D();
  p.moveTo(icX, icY - k * 0.55);
  p.quadraticCurveTo(lerp(icX, disX, 0.45), tepeY - k * 0.5, disX, disY);
  p.quadraticCurveTo(lerp(icX, disX, 0.5), tepeY + k * 0.65, icX, icY + k * 0.55);
  p.closePath();
  ctx.fillStyle = T.kas; ctx.fill(p);
  ctx.lineWidth = L * 0.35; ctx.strokeStyle = T.kas; ctx.stroke(p);
}

function agizCiz(ctx, T, d, L, mx, my, sx) {
  const R = T.R, f = d.ifade;
  const a = d.agiz || { acik: 0, sekil: 'X' };
  const ac = clamp(a.acik);
  const sek = a.sekil;
  const SH = { A: [1.0, 0.5], E: [1.12, 0.3], I: [0.92, 0.24], O: [0.66, 0.44], U: [0.48, 0.32], C: [0.82, 0.26], S: [0.9, 0.14], F: [0.86, 0.13], M: [0.85, 0.02], X: [0.85, 0.1] };
  const sh = SH[sek] || SH.X;
  const gw = (T.kadin ? (T.cocuk ? 0.27 : 0.32) : 0.36) * R * sx;
  const w = gw * lerp(1, sh[0], clamp(ac * 1.6)) * (1 + 0.12 * Math.max(0, f.gulus));
  const h = sh[1] * R * ac * 0.95;
  const kose = -f.gulus * 0.09 * R;
  if (h < 0.035 * R) {
    if (T.ruj) { // dolgun kırmızı dudaklar
      const p = new Path2D();
      p.moveTo(mx - w * 0.55, my + kose);
      p.bezierCurveTo(mx - w * 0.3, my - 0.07 * R + kose * 0.3, mx - w * 0.1, my - 0.08 * R, mx, my - 0.045 * R);
      p.bezierCurveTo(mx + w * 0.1, my - 0.08 * R, mx + w * 0.3, my - 0.07 * R + kose * 0.3, mx + w * 0.55, my + kose);
      p.bezierCurveTo(mx + w * 0.3, my + 0.12 * R, mx - w * 0.3, my + 0.12 * R, mx - w * 0.55, my + kose);
      p.closePath(); boya(ctx, p, T.ruj, { r: karis(T.ruj, '#5a1018', 0.35), dx: 0, dy: -0.03 * R }, KONTUR, L * 0.7);
      ctx.beginPath(); ctx.moveTo(mx - w * 0.5, my + kose); ctx.quadraticCurveTo(mx, my + f.gulus * 0.06 * R + 0.012 * R, mx + w * 0.5, my + kose);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.75; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(mx + w * 0.12, my + 0.06 * R, w * 0.12, 0.018 * R, 0, 0, TAU); ctx.fill();
      return;
    }
    ctx.beginPath(); ctx.moveTo(mx - w * 0.5, my + kose);
    ctx.quadraticCurveTo(mx, my + f.gulus * 0.07 * R + 0.01 * R, mx + w * 0.5, my + kose);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.95; ctx.lineCap = 'round'; ctx.stroke();
    if (T.kadin) { ctx.beginPath(); ctx.moveTo(mx - w * 0.18, my + 0.13 * R); ctx.quadraticCurveTo(mx, my + 0.17 * R, mx + w * 0.18, my + 0.13 * R); ctx.strokeStyle = rgba(T.dudak, 0.6); ctx.lineWidth = L * 0.6; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(mx - w * 0.16, my + 0.16 * R); ctx.lineTo(mx + w * 0.16, my + 0.16 * R); ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = L * 0.6; ctx.stroke(); }
    return;
  }
  const ust = my - h * 0.18, alt = my + h * 0.82;
  const yuvarlak = (sek === 'O' || sek === 'U') ? 0.55 : 0.15;
  const p = new Path2D();
  p.moveTo(mx - w * 0.5, my + kose * 0.6);
  p.bezierCurveTo(mx - w * 0.38, ust - h * yuvarlak * 0.3, mx + w * 0.38, ust - h * yuvarlak * 0.3, mx + w * 0.5, my + kose * 0.6);
  p.bezierCurveTo(mx + w * (0.48 - yuvarlak * 0.1), alt + h * 0.1, mx - w * (0.48 - yuvarlak * 0.1), alt + h * 0.1, mx - w * 0.5, my + kose * 0.6);
  p.closePath();
  ctx.fillStyle = '#4b1b22'; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  ctx.beginPath(); ctx.ellipse(mx, alt + h * 0.12, w * 0.32, h * 0.42, 0, 0, TAU); ctx.fillStyle = '#c56d6b'; ctx.fill();
  if (sek !== 'O' && sek !== 'U') { ctx.fillStyle = '#fbf7f0'; ctx.fillRect(mx - w * 0.42, ust - h, w * 0.84, h * (sek === 'S' || sek === 'F' ? 1.55 : 1.24)); }
  ctx.restore();
  ctx.lineWidth = L * (T.ruj ? 1.5 : 0.9); ctx.strokeStyle = T.ruj || KONTUR; ctx.lineJoin = 'round'; ctx.stroke(p);
  if (T.ruj) { ctx.lineWidth = L * 0.5; ctx.strokeStyle = KONTUR; ctx.stroke(p); }
  if (T.kadin && !T.ruj) { ctx.beginPath(); ctx.moveTo(mx - w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.quadraticCurveTo(mx, alt + h * 0.3 + 0.08 * R, mx + w * 0.2, alt + h * 0.22 + 0.06 * R); ctx.strokeStyle = rgba(T.dudak, 0.55); ctx.lineWidth = L * 0.55; ctx.stroke(); }
}

function yuzCiz(ctx, T, d, L, kafa) {
  const R = T.R, yaw = d.yaw, nod = d.nod || 0;
  const g = d.isik;
  ctx.save(); ctx.clip(kafa);
  const ny = nod * 0.22 * R;
  const kiz = clamp(d.kizar || 0);
  // yanaklar (allık / ağlarken kızarma)
  if (T.yanak || kiz > 0) for (const tar of [-1, 1]) {
    const a = tar * 0.78 + yaw, v = Math.cos(a); if (v < 0.1) continue;
    ctx.save(); ctx.globalAlpha = (0.22 + kiz * 0.35) * v; ctx.fillStyle = T.yanak || '#e88a80';
    ctx.beginPath(); ctx.ellipse(R * 0.93 * Math.sin(a), 0.5 * R + ny, 0.19 * R * v, 0.11 * R, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  // sakal gölgesi
  if (T.sakal) {
    const v = Math.cos(yaw);
    if (v > 0) {
      ctx.save(); ctx.globalAlpha = 0.2 * v; ctx.fillStyle = '#3e3a44';
      const mx = R * 0.93 * Math.sin(yaw);
      ctx.beginPath(); ctx.moveTo(mx - 0.75 * R, 0.45 * R + ny); ctx.quadraticCurveTo(mx - 0.6 * R, 1.3 * R, mx, 1.15 * R); ctx.quadraticCurveTo(mx + 0.6 * R, 1.3 * R, mx + 0.75 * R, 0.45 * R + ny);
      ctx.quadraticCurveTo(mx + 0.35 * R, 0.75 * R + ny, mx + 0.2 * R, 0.6 * R + ny); ctx.quadraticCurveTo(mx, 0.56 * R + ny, mx - 0.2 * R, 0.6 * R + ny); ctx.quadraticCurveTo(mx - 0.35 * R, 0.75 * R + ny, mx - 0.75 * R, 0.45 * R + ny);
      ctx.fill(); ctx.restore();
    }
  }
  // gözler + kaşlar + yaşlar
  const gozler = [];
  for (const tar of [-1, 1]) {
    const a = tar * 0.5 + yaw, v = Math.cos(a); if (v < 0.12) continue;
    const sx = Math.pow(v, 0.8);
    const ex = R * 0.98 * Math.sin(a), ey = T.gozY * R + ny;
    gozCiz(ctx, T, d, L, ex, ey, sx, tar);
    kasCiz(ctx, T, d, L, ex, ey, sx, tar);
    gozler.push([ex, ey, sx, tar]);
  }
  // kırışıklıklar
  if (T.kirisik && Math.cos(yaw) > 0.2) {
    const mx = R * 0.93 * Math.sin(yaw);
    ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = L * 0.55; ctx.lineCap = 'round';
    for (const tar of [-1, 1]) { ctx.beginPath(); ctx.moveTo(mx + tar * 0.2 * R, 0.5 * R + ny); ctx.quadraticCurveTo(mx + tar * 0.36 * R, 0.66 * R + ny, mx + tar * 0.32 * R, 0.86 * R + ny); ctx.stroke(); }
    ctx.strokeStyle = rgba(KONTUR, 0.2);
    for (const y of [-0.58, -0.47]) { ctx.beginPath(); ctx.moveTo(mx - 0.32 * R, y * R + ny); ctx.quadraticCurveTo(mx, (y - 0.04) * R + ny, mx + 0.32 * R, y * R + ny); ctx.stroke(); }
  }
  // burun
  {
    const v = Math.cos(yaw);
    if (v > 0.05) {
      const nx = R * 1.06 * Math.sin(yaw), nyy = 0.47 * R + ny;
      const yon = Math.abs(yaw) < 0.08 ? -g.dx || 1 : -Math.sign(yaw);
      const nk = T.cocuk ? 0.7 : 1;
      ctx.beginPath();
      ctx.moveTo(nx + yon * -0.02 * R, nyy - 0.2 * R * nk);
      ctx.quadraticCurveTo(nx - yon * 0.1 * R * nk, nyy + 0.04 * R, nx - yon * 0.01 * R, nyy + 0.07 * R);
      ctx.strokeStyle = rgba(KONTUR, T.kadin ? 0.55 : 0.75); ctx.lineWidth = L * 0.75; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = kiz > 0.2 ? rgba('#e07b74', 0.35 * kiz + 0.3) : rgba(T.tenG, 0.7);
      ctx.beginPath(); ctx.ellipse(nx + 0.02 * R * Math.sign(g.dx || 1), nyy + 0.1 * R, 0.1 * R * v, 0.035 * R, 0, 0, TAU); ctx.fill();
    }
  }
  // ağız
  {
    const v = Math.cos(yaw);
    if (v > 0.1) agizCiz(ctx, T, d, L, R * 0.93 * Math.sin(yaw), 0.71 * R * T.kafaUzun + ny, Math.pow(v, 0.7));
  }
  for (const [ex, ey, sx, tar] of gozler) yasCiz(ctx, T, d, L, ex, ey, sx, tar, R);
  ctx.restore();
}

/* =========================================================================
   GÖVDE + KOLLAR + BACAKLAR + ETEK
   d: { x, y, s, zoom, govdeYaw, yaw, egim, nod, otur, yuru, faz, adimX, nefes, eller{sol,sag}, ifade, bakX, bakY, kirp, agiz,
        isik{dx,dy}, sacSal, golgeAlfa, gozyasi, yasAkis, kizar, oneEgil }
   ========================================================================= */
function elNesne(ctx, T, L, tut, es) {
  if (tut === 'bez') {
    const p = new Path2D(); p.moveTo(-0.9 * es, 0.4 * es); p.quadraticCurveTo(-0.3 * es, 0.1 * es, 0.4 * es, 0.3 * es); p.quadraticCurveTo(1.0 * es, 0.5 * es, 0.9 * es, 1.3 * es);
    p.quadraticCurveTo(0.2 * es, 1.6 * es, -0.6 * es, 1.4 * es); p.quadraticCurveTo(-1.1 * es, 1.0 * es, -0.9 * es, 0.4 * es); p.closePath();
    boya(ctx, p, '#e9e4d6', { r: '#c4bca8', dx: 0.1 * es, dy: 0.1 * es }, KONTUR, L);
    ctx.strokeStyle = rgba('#9a917c', 0.8); ctx.lineWidth = L * 0.5; ctx.beginPath(); ctx.moveTo(-0.5 * es, 0.6 * es); ctx.quadraticCurveTo(0, 0.9 * es, 0.5 * es, 0.7 * es); ctx.stroke();
  } else if (tut === 'kasik') {
    ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0.6 * es); ctx.lineTo(0, 2.3 * es); ctx.stroke();
    ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = L * 1.4; ctx.stroke();
    const k = new Path2D(); k.ellipse(0, 2.55 * es, 0.32 * es, 0.42 * es, 0, 0, TAU); boya(ctx, k, '#d7dadf', { r: '#a8acb4', dx: 0.05 * es, dy: 0 }, KONTUR, L);
  } else if (tut === 'bardak') { // ince belli çay bardağı
    const p = new Path2D(); p.moveTo(-0.55 * es, -1.2 * es); p.lineTo(0.55 * es, -1.2 * es); p.quadraticCurveTo(0.2 * es, -0.3 * es, 0.42 * es, 0.4 * es); p.lineTo(-0.42 * es, 0.4 * es); p.quadraticCurveTo(-0.2 * es, -0.3 * es, -0.55 * es, -1.2 * es); p.closePath();
    boya(ctx, p, '#b5401f', { r: '#8a2c12', dx: 0.1 * es, dy: 0 }, KONTUR, L * 0.8);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-0.35 * es, -1.0 * es, 0.12 * es, 1.0 * es);
  } else if (tut === 'sise') {
    const p = new Path2D(); p.roundRect(-0.5 * es, 0.1 * es, 1.0 * es, 2.4 * es, 0.25 * es); boya(ctx, p, rgba('#d9b44a', 0.85), { r: '#b08a2a', dx: 0.12 * es, dy: 0 }, KONTUR, L);
    const b = new Path2D(); b.rect(-0.22 * es, -0.5 * es, 0.44 * es, 0.65 * es); boya(ctx, b, '#3b5a2a', null, KONTUR, L);
  }
}

function elCiz(ctx, T, L, el, ang, tar, tip, tut) {
  const es = T.el;
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(ang - Math.PI / 2);
  if (tut && tut !== 'bez') elNesne(ctx, T, L, tut, es);
  const p = new Path2D();
  if (tip === 'yumruk' || tut) {
    p.roundRect(-0.46 * es, -0.05 * es, 0.92 * es, 0.85 * es, 0.34 * es);
  } else {
    p.moveTo(-0.4 * es, -0.05 * es);
    p.lineTo(-0.45 * es, 0.52 * es);
    p.quadraticCurveTo(-0.44 * es, 1.02 * es, -0.04 * es, 1.04 * es);
    p.quadraticCurveTo(0.4 * es, 1.02 * es, 0.43 * es, 0.56 * es);
    p.lineTo(0.4 * es, -0.05 * es); p.closePath();
  }
  boya(ctx, p, T.ten, { r: T.tenG, dx: 0.12 * es * tar, dy: 0 }, KONTUR, L);
  ctx.strokeStyle = rgba(KONTUR, 0.55); ctx.lineWidth = L * 0.55; ctx.lineCap = 'round';
  if (tip !== 'yumruk' && !tut) for (const fx of [-0.15, 0.12]) { ctx.beginPath(); ctx.moveTo(fx * es, 0.68 * es); ctx.lineTo(fx * es + 0.01 * es, 0.95 * es); ctx.stroke(); }
  const th = new Path2D(); th.ellipse(-tar * 0.44 * es, 0.34 * es, 0.15 * es, 0.32 * es, -tar * 0.35, 0, TAU);
  boya(ctx, th, T.ten, { r: T.tenG, dx: 0.05 * es, dy: 0 }, KONTUR, L * 0.85);
  if (tut === 'bez') elNesne(ctx, T, L, tut, es);
  ctx.restore();
}

function karakterCiz(ctx, T, d) {
  if (d.oturY != null) T = { ...T, oturmaY: d.oturY };
  const S = d.s * (d.zoom || 1);
  const L = cizgiPx(S) / S;
  const g = d.isik || { dx: 1, dy: 0.4 };
  const by = d.govdeYaw || 0, sb = Math.sin(by), arka = Math.cos(by) < 0;
  const yaw = d.yaw ?? by, kafaArka = Math.cos(yaw) < 0;
  ctx.save();
  ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  const ot = clamp(d.otur || 0), yu = clamp(d.yuru || 0), faz = d.faz || 0;
  if (d.golgeAlfa !== 0) {
    ctx.fillStyle = `rgba(20,14,12,${d.golgeAlfa ?? 0.22})`;
    ctx.beginPath(); ctx.ellipse(0, ot > 0.5 ? 7 : 0, T.omuz * 1.3, 4.8, 0, 0, TAU); ctx.fill();
  }
  const nef = d.nefes || 0;
  const bob = -yu * 1.8 * Math.abs(Math.cos(faz)) * (T.cocuk ? 0.7 : 1);
  const kalcaY = lerp(-T.kalcaY, -T.oturmaY, ot) + bob;
  const govdeBoy = T.kalcaY - T.omuzY;
  const one = d.oneEgil || 0;  // öne eğilme (cm, gövde üstü aşağı kayar)
  const omuzY = kalcaY + govdeBoy - nef * 0.9 + ot * 1.5 + one;
  const belY = kalcaY + (T.kalcaY - T.belY);
  const egim = d.egim || 0;
  const kx = sb * 3.5 + (d.govdeEgim || 0) * 8;
  const kafaCY = omuzY - (T.boy - 1.2 * T.R - T.omuzY) + nef * 0.3;
  const hx = kx * 1.25 + Math.sin(egim) * 4 + (d.kafaX || 0), hy = kafaCY + (d.kafaY || 0);
  const omz = T.omuz;
  const kolRenk = T.hirka || T.ust, kolG = T.hirkaG || T.ustG, kolP = T.hirkaP || T.ustP;

  // ---- kol çözümü ----
  const kollar = {};
  for (const tar of [-1, 1]) {
    const ad = tar < 0 ? 'sol' : 'sag';
    let e = (d.eller && d.eller[arka ? (ad === 'sol' ? 'sag' : 'sol') : ad]) || { x: tar * (omz + 0.5), y: T.cocuk ? 40 : 61 };
    if (arka && d.eller && d.eller[ad === 'sol' ? 'sag' : 'sol']) e = { ...e, x: -e.x };
    const sx = tar * (omz - 3.2 * (T.cocuk ? 0.65 : 1)) + kx * 0.5, sy = omuzY + 4.5 * (T.cocuk ? 0.7 : 1);
    const ph = faz + (tar > 0 ? 0 : Math.PI);
    const tx = kx + e.x + yu * 1.2 * Math.sin(ph) * tar, ty = omuzY + e.y - yu * 2.6 * Math.sin(ph);
    const r = ik(sx, sy, tx, ty, T.kolUst, T.kolAlt * (e.kisalt ?? 1), tar);
    kollar[ad] = { tar, s: [sx, sy], dirsek: r.dirsek, el: r.el, ang: Math.atan2(r.el[1] - r.dirsek[1], r.el[0] - r.dirsek[0]), tip: e.tip, tut: e.tut, onde: Math.abs(tx - kx) < omz - 3, oneGel: !!e.on };
  }
  const ustKol = (k) => {
    const { s, dirsek } = k;
    if (T.kisaKol) {
      uzuv(ctx, [s, dirsek], T.bilekK * 1.22, T.ten, KONTUR, L, T.tenG);
      const son = [lerp(s[0], dirsek[0], 0.5), lerp(s[1], dirsek[1], 0.5)];
      uzuv(ctx, [s, son], T.kolK * 1.45, T.ust, KONTUR, L, T.ustG);
    } else uzuv(ctx, [s, dirsek], T.kolK * 1.18, kolRenk, KONTUR, L, kolG);
  };
  const altKol = (k) => {
    const { dirsek, el, ang, tar } = k;
    if (T.kisaKol) uzuv(ctx, [dirsek, el], T.bilekK * 1.1, T.ten, KONTUR, L, T.tenG);
    else {
      const m = [lerp(dirsek[0], el[0], 0.86), lerp(dirsek[1], el[1], 0.86)];
      uzuv(ctx, [dirsek, m], T.kolK * 1.08, kolRenk, KONTUR, L, kolG);
      uzuv(ctx, [[lerp(dirsek[0], el[0], 0.78), lerp(dirsek[1], el[1], 0.78)], m], T.kolK * 1.12, kolP, KONTUR, L);
    }
    elCiz(ctx, T, L, el, ang, tar, k.tip, k.tut);
  };

  // ---- bacaklar ----
  const bacak = (tar) => {
    const ph = faz + (tar > 0 ? Math.PI : 0);
    const kald = yu * Math.max(0, Math.sin(ph));
    const adim = (d.adimX || 0) * Math.cos(ph) * yu;
    const hip = [tar * T.kalca * 0.52 + kx * 0.3, kalcaY + 2];
    const diz = [lerp(tar * T.kalca * 0.55 + adim * 0.5, tar * (T.kalca * 0.6 + 1.2), ot), lerp(-T.dizY - kald * 4 + bob * 0.5, kalcaY + 3, ot)];
    const bilek = [lerp(tar * T.kalca * 0.5 + adim, tar * (T.kalca * 0.56 + 0.8), ot), lerp(-T.ayakY - kald * 7, 2, ot)];
    return { hip, diz, bilek, tar, kald };
  };
  const bs = [bacak(-1), bacak(1)];
  const ayakCiz = (b) => {
    const fx = b.bilek[0] + b.tar * 1.2, fy = b.bilek[1] + 0.5, fs = (ot > 0.5 ? 1.1 : 1) * (T.cocuk ? 0.72 : 1);
    const f = new Path2D();
    if (arka) { f.moveTo(fx - 4.6 * fs, fy); f.quadraticCurveTo(fx - 5 * fs, fy + 5 * fs, fx, fy + 5.3 * fs); f.quadraticCurveTo(fx + 5 * fs, fy + 5 * fs, fx + 4.6 * fs, fy); }
    else { f.moveTo(fx - 5 * fs, fy); f.quadraticCurveTo(fx - 6.2 * fs, fy + 6.5 * fs, fx, fy + 6.9 * fs); f.quadraticCurveTo(fx + 6.2 * fs, fy + 6.5 * fs, fx + 5 * fs, fy); }
    f.closePath();
    boya(ctx, f, T.corap, { r: T.corapG, dx: g.dx * 1.2, dy: -1.5 }, KONTUR, L);
    if (T.ponpon && !arka) { const p = new Path2D(); p.arc(fx, fy + 2.6 * fs, 2.3 * fs, 0, TAU); boya(ctx, p, T.ponpon, { r: T.corap, dx: 0.6, dy: 0.6 }, KONTUR, L * 0.8); }
  };
  const ofs = (a, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l * w, dx / l * w]; };
  const etekli = !!T.etek;
  const ayakta = (b) => {
    const { hip, diz, bilek } = b;
    const wU = T.uylukK * 0.5, wD = T.baldirK * 0.5;
    const o1 = ofs(hip, diz, wU), o2 = ofs(diz, bilek, wD);
    const p = new Path2D();
    p.moveTo(hip[0] + o1[0], hip[1] + o1[1]); p.lineTo(diz[0] + o1[0] * 0.85, diz[1] + o1[1]);
    p.lineTo(bilek[0] + o2[0] * 1.06, bilek[1] + o2[1]); p.lineTo(bilek[0] - o2[0] * 1.06, bilek[1] - o2[1]);
    p.lineTo(diz[0] - o1[0] * 0.85, diz[1] - o1[1]); p.lineTo(hip[0] - o1[0], hip[1] - o1[1]); p.closePath();
    boya(ctx, p, etekli ? T.bacak : T.alt, { r: etekli ? T.bacakG : T.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const baldirOtur = (b) => {
    const { diz, bilek } = b, wD = T.baldirK * 0.52;
    const p = new Path2D();
    p.moveTo(diz[0] - wD * 1.05, diz[1] + 2); p.lineTo(bilek[0] - wD, bilek[1]); p.lineTo(bilek[0] + wD, bilek[1]); p.lineTo(diz[0] + wD * 1.05, diz[1] + 2); p.closePath();
    boya(ctx, p, etekli ? T.bacak : T.alt, { r: etekli ? T.bacakG : T.altG, dx: g.dx * 2.2, dy: 0 }, KONTUR, L);
    ayakCiz(b);
  };
  const dizOtur = (b) => {
    const { diz } = b, w = T.uylukK * 0.62;
    const p = new Path2D();
    p.moveTo(diz[0] - w, diz[1] + 6);
    p.bezierCurveTo(diz[0] - w * 1.08, diz[1] - 3, diz[0] - w * 0.6, diz[1] - 7.5, diz[0], diz[1] - 7.5);
    p.bezierCurveTo(diz[0] + w * 0.6, diz[1] - 7.5, diz[0] + w * 1.08, diz[1] - 3, diz[0] + w, diz[1] + 6);
    p.quadraticCurveTo(diz[0], diz[1] + 8.5, diz[0] - w, diz[1] + 6); p.closePath();
    const r = etekli ? T.etekRenk : T.alt, rg = etekli ? T.etekG : T.altG;
    boya(ctx, p, r, { r: rg, dx: g.dx * 2.6, dy: 1.2 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.fillStyle = rgba(rg, 0.5);
    ctx.beginPath(); ctx.ellipse(diz[0], diz[1] + 8, w * 1.1, 4, 0, 0, TAU); ctx.fill(); ctx.restore();
  };
  const kucak = () => {
    if (etekli) return;
    const p = new Path2D(), w = T.kalca + 1.5;
    p.moveTo(-w, kalcaY - 4); p.lineTo(w, kalcaY - 4); p.lineTo(w * 0.95, kalcaY + 6); p.quadraticCurveTo(0, kalcaY + 13, -w * 0.95, kalcaY + 6); p.closePath();
    boya(ctx, p, T.alt, { r: T.altG, dx: g.dx * 3, dy: 0 }, KONTUR, L);
  };
  // etek (ayakta): belden etek boyuna kadar, yürürken salınır
  const etekCiz = () => {
    if (!etekli) return;
    const sal = yu * 2.2 * Math.sin(faz * 2) + (d.etekSal || 0);
    const ustY = belY - 1, altY = -T.etek;
    const wu = T.bel + 1.2, wa = T.kalca * (T.cocuk ? 1.45 : 1.32);
    const p = new Path2D();
    p.moveTo(-wu + kx * 0.4, ustY);
    p.bezierCurveTo(-T.kalca - 2, ustY + (altY - ustY) * 0.3, -wa - 0.5 + sal, altY - 6, -wa + sal, altY);
    // dalgalı etek ucu
    const n = 6;
    for (let i = 1; i <= n; i++) { const x = lerp(-wa + sal, wa + sal, i / n), xm = lerp(-wa + sal, wa + sal, (i - 0.5) / n); p.quadraticCurveTo(xm, altY + 2.2 + (i % 2) * 0.8, x, altY); }
    p.bezierCurveTo(wa + 0.5 + sal, altY - 6, T.kalca + 2, ustY + (altY - ustY) * 0.3, wu + kx * 0.4, ustY);
    p.closePath();
    boya(ctx, p, T.etekRenk, { r: T.etekG, dx: g.dx * 3.2, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(p);
    ctx.strokeStyle = rgba(T.etekG, 0.9); ctx.lineWidth = L * 0.6;
    for (const k of [-0.55, -0.15, 0.3, 0.65]) { ctx.beginPath(); ctx.moveTo(k * wu * 0.7 + kx * 0.4, ustY + 6); ctx.quadraticCurveTo(k * wa * 0.85 + sal * 0.5, (ustY + altY) / 2, k * wa + sal, altY + 1); ctx.stroke(); }
    if (T.desen) { ctx.fillStyle = rgba(T.desen, 0.75); const r = rng(T.ad.length * 31); for (let i = 0; i < 26; i++) { const x = lerp(-wa, wa, r()), y = lerp(ustY + 3, altY - 2, r()); ctx.beginPath(); ctx.arc(x + sal * 0.5, y, 0.75, 0, TAU); ctx.fill(); } }
    ctx.restore();
  };
  // oturur etek: kucak + dizlerden sarkan kumaş
  const etekOturCiz = () => {
    if (!etekli) return;
    const w = T.kalca * 1.25, dzY = kalcaY + 3;
    const altY = Math.min(-T.etek, -T.ayakY - 4) ;
    const sark = Math.max(dzY + 4, altY);
    const p = new Path2D();
    p.moveTo(-w, dzY - 2); p.lineTo(w, dzY - 2); p.lineTo(w * 1.02, sark); p.quadraticCurveTo(0, sark + 2.5, -w * 1.02, sark); p.closePath();
    boya(ctx, p, T.etekRenk, { r: T.etekG, dx: g.dx * 2.6, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(T.etekG, 0.85); ctx.lineWidth = L * 0.6;
    for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(k * w, dzY + 2); ctx.lineTo(k * w * 1.05, sark); ctx.stroke(); }
    ctx.restore();
  };

  // yerde oturma / diz çökme: dizler yukarıda, etek ya da pantolon bir tepe gibi
  const yerde = ot >= 0.5 && T.oturmaY < 26;
  const yerdeCiz = () => {
    const w = T.kalca * 1.25, dzY = kalcaY - 13 * (T.cocuk ? 0.7 : 1), r = etekli ? T.etekRenk : T.alt, rg = etekli ? T.etekG : T.altG;
    for (const tar of [-1, 1]) { // terlik uçları
      const fx = tar * T.kalca * 0.62, fs = T.cocuk ? 0.75 : 1, f = new Path2D();
      f.moveTo(fx - 5.5 * fs, 1); f.quadraticCurveTo(fx - 6.5 * fs, 7.5 * fs, fx, 8 * fs); f.quadraticCurveTo(fx + 6.5 * fs, 7.5 * fs, fx + 5.5 * fs, 1); f.closePath();
      boya(ctx, f, T.corap, { r: T.corapG, dx: g.dx, dy: -1 }, KONTUR, L);
    }
    const p = new Path2D();
    p.moveTo(-w * 1.15, 2);
    p.bezierCurveTo(-w * 1.25, kalcaY * 0.5, -w * 1.05, dzY - 2, -w * 0.55, dzY - 3);
    p.quadraticCurveTo(-w * 0.12, dzY - 2, 0, dzY + 2.5);
    p.quadraticCurveTo(w * 0.12, dzY - 2, w * 0.55, dzY - 3);
    p.bezierCurveTo(w * 1.05, dzY - 2, w * 1.25, kalcaY * 0.5, w * 1.15, 2);
    if (etekli) { const n = 6; for (let i = 1; i <= n; i++) p.quadraticCurveTo(lerp(w * 1.15, -w * 1.15, (i - 0.5) / n), 3.5, lerp(w * 1.15, -w * 1.15, i / n), 2); }
    p.closePath();
    boya(ctx, p, r, { r: rg, dx: g.dx * 3, dy: 1.5 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(rg, 0.9); ctx.lineWidth = L * 0.6;
    for (const k of [-0.6, -0.2, 0.25, 0.65]) { ctx.beginPath(); ctx.moveTo(k * w * 0.9, dzY + 2); ctx.quadraticCurveTo(k * w * 1.05, dzY * 0.5, k * w * 1.15, 1); ctx.stroke(); }
    if (T.desen) { ctx.fillStyle = rgba(T.desen, 0.75); const rr = rng(T.ad.length * 13); for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(lerp(-w, w, rr()), lerp(dzY, 0, rr()), 0.7, 0, TAU); ctx.fill(); } }
    ctx.restore();
  };

  // ---- gövde yolu ----
  const gW = T.gogus, bW = T.bel;
  const etekY = kalcaY - 3 + (T.kadin ? -1 : 1) + ot * 1.5;
  const nk = T.R * T.boyunK * 1.08;
  const uzak = 1 - Math.abs(sb) * 0.18;
  const sagO = sb > 0 ? omz * uzak : omz, solO = sb < 0 ? omz * uzak : omz;
  const govdeAlt = etekli ? belY + 3 : etekY;
  const govde = new Path2D();
  govde.moveTo(-nk + kx, omuzY - 1.2);
  govde.bezierCurveTo(-nk * 0.6 + kx, omuzY - 1, -solO * 0.7, omuzY - 0.5, -solO, omuzY + 3.2);
  govde.bezierCurveTo(-solO - 1.5, omuzY + 9, -gW - 0.5, omuzY + 14, -gW, omuzY + 18 * (T.cocuk ? 0.65 : 1));
  govde.bezierCurveTo(-gW + 1, belY - 6, -bW - 0.5, belY - 2, -bW - 0.3, belY);
  if (etekli) { govde.lineTo(-bW - 0.6, govdeAlt); govde.quadraticCurveTo(0, govdeAlt + 1.5, bW + 0.6, govdeAlt); govde.lineTo(bW + 0.3, belY); }
  else {
    govde.bezierCurveTo(-bW - 1, etekY - 6, -T.kalca - 1.5, etekY - 2, -T.kalca - 1.8 - ot, etekY);
    govde.quadraticCurveTo(0, etekY + 2.2, T.kalca + 1.8 + ot, etekY);
    govde.bezierCurveTo(T.kalca + 1.5, etekY - 2, bW + 1, etekY - 6, bW + 0.3, belY);
  }
  govde.bezierCurveTo(bW + 0.5, belY - 2, gW - 1, belY - 6, gW, omuzY + 18 * (T.cocuk ? 0.65 : 1));
  govde.bezierCurveTo(gW + 0.5, omuzY + 14, sagO + 1.5, omuzY + 9, sagO, omuzY + 3.2);
  govde.bezierCurveTo(sagO * 0.7, omuzY - 0.5, nk * 0.6 + kx, omuzY - 1, nk + kx, omuzY - 1.2);
  govde.closePath();
  const govdeCiz = () => {
    boya(ctx, govde, kolRenk, { r: kolG, dx: g.dx * 3.4, dy: g.dy * 1.5 }, KONTUR, L);
    ctx.save(); ctx.clip(govde);
    if (T.hirka && !arka) { // hırkanın ortasından görünen elbise
      const p = new Path2D(); p.moveTo(-nk * 1.1 + kx, omuzY - 2); p.lineTo(nk * 1.1 + kx, omuzY - 2); p.lineTo(4.2 + kx * 0.6, govdeAlt + 2); p.lineTo(-4.2 + kx * 0.6, govdeAlt + 2); p.closePath();
      boya(ctx, p, T.ust, { r: T.ustG, dx: g.dx, dy: 0 }, KONTUR, L * 0.9);
      ctx.fillStyle = rgba(KONTUR, 0.6); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-4.6 + kx * 0.6, omuzY + 10 + i * 8, 0.6, 0, TAU); ctx.fill(); }
    }
    if (T.desen) { ctx.fillStyle = rgba(T.desen, 0.75); const r = rng(T.ad.length * 17); for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(lerp(-gW, gW, r()), lerp(omuzY + 2, govdeAlt, r()), 0.7, 0, TAU); ctx.fill(); } }
    if (!arka) {
      const yd = T.kadin ? 5.8 * (T.cocuk ? 0.6 : 1) : 4.2;
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + yd, nk + kx, omuzY - 1.2);
      ctx.lineTo(nk + kx + 0.6, omuzY - 2.5); ctx.lineTo(-nk + kx - 0.6, omuzY - 2.5); ctx.closePath();
      ctx.fillStyle = T.ten; ctx.fill(); ctx.fillStyle = rgba(T.tenG, 0.65); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + yd, nk + kx, omuzY - 1.2);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = L; ctx.stroke();
      if (T.cocuk) { // yuvarlak yaka
        ctx.beginPath(); ctx.moveTo(-nk * 1.5 + kx, omuzY - 0.6); ctx.quadraticCurveTo(kx - nk * 0.6, omuzY + yd + 2.6, kx, omuzY + yd + 0.4); ctx.quadraticCurveTo(kx + nk * 0.6, omuzY + yd + 2.6, nk * 1.5 + kx, omuzY - 0.6);
        ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.8; ctx.fillStyle = '#fffaf0'; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-nk * 1.18 + kx, omuzY - 0.5); ctx.quadraticCurveTo(kx, omuzY + yd + 1.5, nk * 1.18 + kx, omuzY - 0.5);
        ctx.strokeStyle = rgba(KONTUR, 0.32); ctx.lineWidth = L * 0.6; ctx.stroke();
      }
    } else {
      ctx.beginPath(); ctx.moveTo(-nk + kx, omuzY - 1.2); ctx.quadraticCurveTo(kx, omuzY + 0.8, nk + kx, omuzY - 1.2);
      ctx.strokeStyle = KONTUR; ctx.lineWidth = L * 0.9; ctx.stroke();
      ctx.strokeStyle = rgba(kolG, 0.8); ctx.lineWidth = L * 0.55;
      ctx.beginPath(); ctx.moveTo(-gW + 3, omuzY + 10); ctx.quadraticCurveTo(-4, omuzY + 13, -2, omuzY + 22); ctx.stroke();
    }
    ctx.strokeStyle = rgba(kolG, 0.9); ctx.lineWidth = L * 0.55;
    ctx.beginPath(); ctx.moveTo(-bW + 2, belY + 1); ctx.quadraticCurveTo(-bW + 5, belY + 3, -bW + 7, belY + 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bW - 2.5, belY - 3); ctx.quadraticCurveTo(bW - 5, belY - 1, bW - 7.5, belY - 1.5); ctx.stroke();
    if (ot > 0.5 && !etekli) { ctx.beginPath(); ctx.moveTo(-bW, etekY - 4); ctx.quadraticCurveTo(0, etekY - 1, bW, etekY - 4); ctx.stroke(); }
    ctx.restore();
  };
  const boyunCiz = () => {
    const bw = T.R * T.boyunK;
    const p = new Path2D(), ust = hy + T.R * 0.6;
    p.moveTo(hx - bw, ust); p.lineTo(kx - bw * 1.05, omuzY + 1); p.lineTo(kx + bw * 1.05, omuzY + 1); p.lineTo(hx + bw, ust); p.closePath();
    boya(ctx, p, T.ten, { r: T.tenG, dx: g.dx * 1.6, dy: 0 }, KONTUR, L);
    ctx.save(); ctx.clip(p); ctx.fillStyle = T.tenG;
    ctx.beginPath(); ctx.ellipse(hx, hy + T.R * 1.02, T.R * 0.66, T.R * 0.36, 0, 0, TAU); ctx.fill(); ctx.restore();
  };
  const kafaD = { ...d, yaw, isik: g };
  const kafaCizFn = () => {
    ctx.save(); ctx.translate(hx, hy + T.R); ctx.rotate(egim); ctx.translate(0, -T.R);
    kafaCiz(ctx, T, kafaD, L);
    ctx.restore();
  };
  const arkaSacFn = () => { if (!kafaArka) { ctx.save(); ctx.translate(hx, hy + T.R); ctx.rotate(egim); ctx.translate(0, -T.R); arkaSac(ctx, T, kafaD, L); ctx.restore(); } };

  // ==== ÇİZİM SIRASI ====
  if (!arka) {
    arkaSacFn();
    const arkada = k => !k.onde && !k.oneGel;
    for (const k of [kollar.sol, kollar.sag]) { ustKol(k); if (arkada(k)) altKol(k); }
    if (ot < 0.5) { kucak(); bs.slice().sort((a, b) => a.kald - b.kald).forEach(ayakta); etekCiz(); }
    else if (!yerde) bs.forEach(baldirOtur);
    boyunCiz(); govdeCiz();
    if (ot >= 0.5) { if (yerde) yerdeCiz(); else { bs.forEach(dizOtur); etekOturCiz(); } }
    kafaCizFn();
    for (const k of [kollar.sol, kollar.sag]) if (!arkada(k)) altKol(k);
  } else {
    if (ot < 0.5) { kucak(); bs.slice().sort((a, b) => a.kald - b.kald).forEach(ayakta); etekCiz(); } else if (yerde) yerdeCiz(); else bs.forEach(baldirOtur);
    for (const k of [kollar.sol, kollar.sag]) if (!k.onde) { ustKol(k); altKol(k); }
    boyunCiz(); govdeCiz();
    for (const k of [kollar.sol, kollar.sag]) if (k.onde) ustKol(k);
    kafaCizFn();
    if (kafaArka && (T.sacTip === 'uzun' || T.sacTip === 'kisaDalga')) { // arkadan uzun saç gövdenin önüne düşer
      ctx.save(); ctx.translate(hx, hy + T.R); ctx.rotate(egim); ctx.translate(0, -T.R);
      const R = T.R, A = T.D.alt, sal = (d.sacSal || 0) * 0.1 * R, w = T.sacTip === 'kisaDalga' ? 1.3 : 1.24;
      const p = new Path2D(); p.moveTo(-R * 1.05, 0); p.bezierCurveTo(-R * 1.15, 0.8 * R, -R * w + sal, (A - 0.6) * R, -R * w + sal, A * R);
      for (let i = 1; i <= 6; i++) p.lineTo(lerp(-R * w, R * w, i / 6) + sal, A * R + (i % 2 ? 0.08 * R : 0));
      p.bezierCurveTo(R * w + sal, (A - 0.6) * R, R * 1.15, 0.8 * R, R * 1.05, 0); p.closePath();
      boya(ctx, p, T.sac, { r: T.sacG, dx: g.dx * 0.2 * R, dy: 0 }, KONTUR, L);
      ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(T.sacG, 0.7); ctx.lineWidth = L * 0.55;
      for (let i = 0; i < 7; i++) { const x = (-0.9 + i * 0.3) * R; ctx.beginPath(); ctx.moveTo(x * 0.9, 0); ctx.quadraticCurveTo(x * 1.05, A * 0.5 * R, x * 1.1 + sal, A * R); ctx.stroke(); }
      ctx.restore(); ctx.restore();
    }
  }
  ctx.restore();
  return { kafa: [d.x + hx * d.s, d.y + hy * d.s], R: T.R * d.s };
}

// Yatakta yan yatan karakter (sırtı kameraya): kafa yastıkta, gövde yorgan altında
function yatanCiz(ctx, T, d) {
  const S = d.s * (d.zoom || 1), L = cizgiPx(S) / S, g = d.isik || { dx: 1, dy: 0.4 };
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  const nef = d.nefes || 0;
  // kafa (arkadan), yastığa yaslı
  ctx.save(); ctx.translate(-62, -14); ctx.rotate(-Math.PI / 2 + 0.12);
  const kd = { ...d, yaw: Math.PI, isik: g, ifade: IFADE.notr, kirp: 0, agiz: { acik: 0, sekil: 'X' } };
  const kafa = kafaYolu(T, Math.PI); boya(ctx, kafa, T.ten, { r: T.tenG, dx: 1, dy: 1 }, KONTUR, L);
  if (T.kulak) kulakCiz(ctx, T, kd, L, Math.PI, 0);
  sacCiz(ctx, T, kd, L);
  ctx.restore();
  // omuz + yorgan
  const p = new Path2D();
  p.moveTo(-80, 8); p.bezierCurveTo(-76, -24 - nef, -46, -38 - nef, -14, -32 - nef);
  p.bezierCurveTo(26, -26 - nef * 0.6, 58, -30, 96, -14); p.lineTo(112, 10); p.closePath();
  boya(ctx, p, d.yorgan || '#b7a6c9', { r: d.yorganG || '#9583ab', dx: 3, dy: 3 }, KONTUR, L);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = rgba(d.yorganG || '#9583ab', 0.9); ctx.lineWidth = L * 0.7;
  for (const x of [-30, 10, 50]) { ctx.beginPath(); ctx.moveTo(x, -22); ctx.quadraticCurveTo(x + 8, -6, x + 2, 10); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
