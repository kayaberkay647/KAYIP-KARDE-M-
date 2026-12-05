// KAPICI DAİRESİ 1. Bölüm — Çekim 39–54: ikinci gece, bodrum
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak1');
const Y = require('./yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const TEN = Kr.K.DEFNE.ten, HIRKA = Kr.K.DEFNE.ust.renk;
const TEN_GECE = karis(TEN, '#3a4a78', 0.3);
// SON_TIK: plan.py ile aynı formül (0,3 + L54 süresi + 0,42)
const SES = (() => { try { return require('../../bolum01/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.3 + ((SES.L54 && SES.L54.sure) || 1.56) + 0.42) * 100) / 100;

// ---------- yardımcılar ----------
function delik(ctx, s, o) {
  const sal = [Math.sin(s.t * 1.3) * 6, Math.cos(s.t * 1.1) * 5];
  B.kapiDeligi(ctx, (c) => B.karsiSahanlik(c, { t: s.t, ...o }), { x: 540 + sal[0], y: 900 + sal[1] });
}
const tp = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
let _oc = null;
// karakteri karanlıkta çizer: yalnızca bıyık çevresi seçilir (ateş arkada)
function karanlikKisi(c, ad, x, basY, sc, o, koyuluk = 0.9) {
  if (!_oc) _oc = C.createCanvas(W, H);
  const oc = _oc.getContext('2d'), m = c.getTransform();
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H);
  oc.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  const r = O.kisi(oc, ad, x, basY, sc, o);
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const [mx, my] = tp(m, x + (o.don || 0) * b.bw * 0.12 * ss, basY + b.bh * 0.33 * ss);
  const R = b.bw * 0.3 * ss * Math.hypot(m.a, m.b);
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop';
  oc.fillStyle = radyalGrad(oc, mx, my, R * 0.15, R * 1.5, [[0, 'rgba(10,6,5,0.12)'], [1, `rgba(10,6,5,${koyuluk})`]]); oc.fillRect(0, 0, W, H);
  oc.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(_oc, 0, 0); c.restore();
  return r;
}
function gozParilti(c, ad, x, basY, sc, g = 1) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  for (const tr of [-1, 1]) {
    const ex = x + tr * b.bw * 0.205 * ss, ey = basY + b.bh * 0.06 * ss;
    isik(c, ex, ey, 26 * ss, '#ff9a3a', 0.8 * g);
    c.fillStyle = rgba('#ffe0a0', 0.95 * g); c.beginPath(); c.arc(ex + 3 * ss, ey - 3 * ss, 3.2 * ss, 0, 7); c.fill();
  }
}
function arala(ctx, x0, x1, ti) { // kapı aralığından bakış (ekran koordinatında)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#06070c'; ctx.fillRect(0, 0, x0 - 40, H); ctx.fillRect(x1 + 46, 0, W - x1 - 46, H);
  // yeşil kapı kanadının kenarı (sol) ve kasa (sağ)
  ctx.fillStyle = dogrusalGrad(ctx, x0 - 60, 0, x0, 0, [[0, '#0f1a14'], [1, karis(B.R.yesil, '#ff9a3a', 0.25 * ti)]]); ctx.fillRect(x0 - 60, 0, 60, H);
  ctx.fillStyle = '#1c2420'; ctx.fillRect(x1, 0, 46, H);
  ctx.fillStyle = dogrusalGrad(ctx, x0 - 300, 0, x0 - 40, 0, [[0, 'rgba(255,140,60,0)'], [1, `rgba(255,140,60,${0.12 * ti})`]]); ctx.fillRect(x0 - 300, 0, 260, H);
  ctx.restore();
}

// 39 — İkinci gece. Defne torbasını tam saatinde kapının önüne koyar
S[39] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1240, z: 1.05 }, { x: 700, y: 1300, z: 1.15 }, { ease: yumusak });
  const u = s.u, birak = kis((u - 0.55) / 0.2), dus = birak * birak;
  const x = 930, zy = 1650, sc = 0.82;
  const elY = 1330, torbaY = lerp(elY + 218, 1700, dus);
  const T = Y.yerel('DEFNE_GECE', x, zy, sc, 795, elY - 4), ik = Y.kolIK('kadin', -1, T);
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, kapiAc: 0.36, kapiIci: (c) => { c.fillStyle = '#241c18'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.7, K.y + 320, 420, '#ffd9a0', 0.3); },
    onPlan: (c) => {
      B.torba(c, 790, torbaY, 0.75, { yazi: '9' });
      Y.ayakta(c, 'DEFNE_GECE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.5, 0.75], don: -0.2, egim: -0.08, ifade: { kas: 0.15 }, kolL: birak > 0.05 ? 'yan' : ik, kolR: 'yan' });
    } });
  O.gece(ctx, 0.6, '#2a3a6e'); O.karartma(ctx, 0.12);
  isik(ctx, 560, 300, 700, '#ffd27a', 0.12);
};

// 40 — Kapı deliği: iki torba yan yana; ışık "tık" söner
S[40] = (ctx, s) => {
  delik(ctx, s, { isik: s.u < 1.2 ? 1 : 0, torbaKarsi: 1, torbaBiz: 1 });
};

// 41 — Telefon: 03.00 — "Bu kez uyumadım."
S[41] = (ctx, s) => {
  ctx.fillStyle = '#06080f'; ctx.fillRect(0, 0, W, H);
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.07 });
  // karanlık salon silueti: pencere
  ctx.fillStyle = '#0d1428'; ctx.fillRect(140, 160, 420, 560); ctx.fillStyle = '#06080f'; ctx.fillRect(342, 160, 16, 560); ctx.fillRect(140, 420, 420, 16);
  isik(ctx, 350, 440, 500, '#9fb4e8', 0.08);
  Y.telefonluEl(ctx, 560, 1040, 1.15, -0.06, '03:00', 'Pazar, 2 Kasım', { kol: '#5a4a30', ten: TEN_GECE });
};

// 42 — Kapı deliği: ışık söner–yanar; önce karşı torba, sonra bizimki yok
S[42] = (ctx, s) => {
  const u = s.u;
  let g = 1, karsi = 1, biz = 1, iz = 0;
  if (u >= 0.25 && u < 0.95) g = 0;
  else if (u >= 0.95 && u < 1.75) { karsi = 0; }
  else if (u >= 1.75 && u < 2.45) { g = 0; karsi = 0; }
  else if (u >= 2.45) { karsi = 0; biz = 0; iz = 1; }
  if ((u >= 0.95 && u < 0.99) || (u >= 2.45 && u < 2.49)) g = 1; else if ((u >= 0.99 && u < 1.03) || (u >= 2.49 && u < 2.53)) g = 0.2;
  delik(ctx, s, { isik: g, islak: u >= 2.45 ? 1 : 0, izler: iz, torbaKarsi: karsi, torbaBiz: biz });
};

// 43 — Merdiven boşluğu yukarıdan: en dipte turuncu bir ışık. Mırıltı
function boslukUstten(ctx, t) {
  const cx = 540, cy = 1040, ti = Y.titre(t);
  ctx.fillStyle = '#07070b'; ctx.fillRect(-W, -H, W * 3, H * 3);
  let w = 1500, h = 2300;
  for (let k = 0; k < 8; k++) {
    const kat = karis(karis(B.R.mermer, '#05050a', 0.28 + k * 0.1), '#ff8a3a', 0.02 + k * 0.035 * ti);
    sekil(ctx, yuvarlakDik(cx - w / 2, cy - h / 2, w, h, 6), kat, { lw: 4 });
    // basamak çizgileri (sağ kolda)
    ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(2, 5 * w / 1500);
    for (let i = 1; i < 9; i++) { const yy = cy - h / 2 + h * i / 9; ctx.beginPath(); ctx.moveTo(cx + w * 0.34, yy); ctx.lineTo(cx + w / 2, yy); ctx.stroke(); }
    ctx.restore();
    const iw = w * 0.66, ih = h * 0.66;
    ctx.fillStyle = karis('#0a0a10', '#ff7a2a', k * 0.03 * ti); ctx.fillRect(cx - iw / 2, cy - ih / 2, iw, ih);
    // korkuluk: ahşap küpeşte + demir çubuklar
    ctx.save(); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = Math.max(1.5, 6 * w / 1500);
    for (let i = 0; i <= 12; i++) { const xx = cx - iw / 2 + iw * i / 12; ctx.beginPath(); ctx.moveTo(xx, cy - ih / 2); ctx.lineTo(xx, cy - ih / 2 - 30 * w / 1500); ctx.stroke(); ctx.beginPath(); ctx.moveTo(xx, cy + ih / 2); ctx.lineTo(xx, cy + ih / 2 + 30 * w / 1500); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = karis('#6b4a32', '#000', 0.2 + k * 0.08); ctx.lineWidth = Math.max(3, 26 * w / 1500); ctx.strokeRect(cx - iw / 2, cy - ih / 2, iw, ih);
    w *= 0.6; h *= 0.6;
  }
  isik(ctx, cx, cy, 260, '#ff8a2a', 0.85 * ti); isik(ctx, cx, cy, 90, '#ffd27a', 0.9 * ti); isik(ctx, cx, cy, 700, '#ff6a1a', 0.18 * ti);
}
S[43] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1040, z: 1.0, r: 0 }, { x: 540, y: 1040, z: 1.18, r: 0.07 }, { ease: yumusak, el: 0.6 });
  boslukUstten(ctx, s.t);
  // ön planda küpeşteyi tutan eller
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  uzuv(ctx, [[-60, 1790], [1140, 1730]], 70, '#4a3222', 5);
  O.el(ctx, 330, 1800, 0.5, -0.12, TEN_GECE, karis(HIRKA, '#1c2748', 0.45));
  O.el(ctx, 780, 1780, 0.5, 0.12, TEN_GECE, karis(HIRKA, '#1c2748', 0.45), { ayna: true });
  ctx.restore();
};

// 44 — Defne (arkadan) zinciri çözer; telefon feneri yanık
S[44] = (ctx, s) => {
  O.kamera(ctx, s, { x: 700, y: 1080, z: 1.25 }, { x: 720, y: 1050, z: 1.35 });
  const u = s.u, coz = u > 0.45;
  const x = 690, zy = 1720, sc = 0.95;
  const T = Y.yerel('DEFNE_GECE', x, zy, sc, lerp(850, 875, kis(u / 0.3)), 1000), ik = Y.kolIK('kadin', 1, T);
  let r = null;
  B.kapiIc(ctx, { t: s.t, gece: true, zincir: coz ? 'acik' : 'takili', zincirSal: !coz && u > 0.15 ? 5 : 1.5, onPlan: (c) => {
    r = Y.ayakta(c, 'DEFNE_GECE', x, zy, sc, { t: s.t, yon: 'arka', kolL: 'fener', kolR: ik });
  } });
  if (r) {
    const ss = sc * (Kr.K.DEFNE_GECE.olcek || 1), hx = x + r.kL.El[0] * ss, hy = zy + r.kL.El[1] * ss;
    Y.fener(ctx, hx, hy - 20, Math.atan2(990 - hy, 880 - hx), 560, 170, 0.9);
    isik(ctx, 870, 990, 220, '#e6f0ff', 0.28);
  }
};

// 45 — Bakış açısı: fenerle merdivenden iniş; basamaklarda ıslak terlik izleri
function merdivenPOV(ctx, t, u) {
  const vx = 540, vy = 250, faz = (u * 1.5) % 1, ti = Y.titre(t);
  ctx.fillStyle = '#121218'; ctx.fillRect(-W, -H, W * 3, H * 3);
  // duvarlar
  sekil(ctx, cokgen([[-200, -200], [vx - 120, vy - 60], [vx - 120, vy + 40], [-200, 2200]]), '#4c5c52', { lw: 0, kontur: false });
  sekil(ctx, cokgen([[-200, -200], [vx - 120, vy - 60], [vx - 120, vy - 20], [-200, 900]]), '#cfc6b4', { lw: 0, kontur: false });
  sekil(ctx, cokgen([[1300, -200], [vx + 120, vy - 60], [vx + 120, vy + 40], [1300, 2200]]), '#3a463f', { lw: 0, kontur: false });
  const D = (i) => 1 + (i - faz) * 0.3;
  for (let i = 16; i >= 0; i--) {
    const d0 = D(i), d1 = D(i + 1); if (d0 <= 0.2) continue;
    const y0 = vy + 1750 / d0, y1 = vy + 1750 / d1, h0 = 760 / d0, h1 = 760 / d1;
    const renk = karis(B.R.mermer, '#14141c', kis(0.15 + i * 0.05));
    sekil(ctx, cokgen([[vx - h0, y0], [vx + h0, y0], [vx + h1, y1], [vx - h1, y1]]), renk, { lw: Math.max(1.5, 4 / d0) });
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill(cokgen([[vx - h1, y1], [vx + h1, y1], [vx + h1, y1 + (y0 - y1) * 0.18], [vx - h1, y1 + (y0 - y1) * 0.18]]));
    // ıslak iz
    const iy = (y0 + y1) / 2, ix = vx + (i % 2 ? 70 : -70) / d0;
    B.terlikIzi(ctx, ix, iy, 2.0 / d0, Math.PI, 0.85, i % 2 === 0);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(200,220,255,0.12)'; ctx.beginPath(); ctx.ellipse(ix, iy, 60 / d0, 10 / d0, 0, 0, 7); ctx.fill(); ctx.restore();
    // korkuluk dikmeleri (sağda)
    cizgi(ctx, [[vx + h0 * 0.95, y0], [vx + h0 * 0.95, y0 - 420 / d0]], Math.max(2, 10 / d0), '#1e1e24');
  }
  uzuv(ctx, [[1250, 1000], [vx + 110, vy - 30]], 30, '#4a3222', 4);
  // dipte turuncu ışık
  isik(ctx, vx, vy + 10, 420, '#ff8a2a', 0.45 * ti); isik(ctx, vx, vy + 10, 120, '#ffc070', 0.6 * ti);
  // karanlık + fener dairesi
  const fx = vx + Math.sin(t * 1.7) * 40, fy = 1080 + Math.cos(t * 1.3) * 30;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = radyalGrad(ctx, fx, fy, 160, 760, [[0, 'rgba(4,5,10,0)'], [0.6, 'rgba(4,5,10,0.6)'], [1, 'rgba(4,5,10,0.95)']]); ctx.fillRect(0, 0, W, H);
  isik(ctx, fx, fy, 420, '#dfe8ff', 0.16);
  ctx.restore();
}
S[45] = (ctx, s) => {
  const u = s.u, bob = Math.sin(u * 1.5 * Math.PI * 2) * 14;
  O.kamera(ctx, s, { x: 540, y: 960 - bob, z: 1.0 }, { x: 540, y: 940 - bob, z: 1.04 }, { el: 1.2 });
  merdivenPOV(ctx, s.t, u);
  // telefonu tutan el (sağ alt)
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(820, 1640 + bob * 0.5); ctx.rotate(-0.25);
  uzuv(ctx, [[40, 160], [140, 700]], 150, '#4a3a22', 5);
  sekil(ctx, yuvarlakDik(-90, -170, 180, 340, 26), '#1d1f24', { lw: 5 });
  sekil(ctx, elips(-40, -120, 18, 18), '#2a2c32', { lw: 3 }); isik(ctx, 20, -126, 50, '#ffffff', 0.9);
  sekil(ctx, egri([[-110, 40], [-40, 90], [80, 100], [110, 150], [90, 260], [-90, 260]], true, 0.4), TEN_GECE, { lw: 5 });
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(80, -60 + i * 56, 46, 48, 22), TEN_GECE, { lw: 4 });
  ctx.restore();
};

// 46 — Bodrum kapısı aralık; turuncu ışık
S[46] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1120, z: 1.0 }, { x: 520, y: 1060, z: 1.22 }, { ease: yumusak });
  B.bodrumKapi(ctx, { t: s.t, aralik: 0.55, isik: 0, sizinti: 1 });
  Y.fener(ctx, 860, 1960, Math.atan2(1050 - 1960, 470 - 860), 1000, 230, 0.7);
};

// 47 — Kapı aralığından: Rıza (arkadan) küreğe aldığı torbayı ateşe atar. Yerde gölgesi yok
S[47] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1260, z: 1.12 }, { x: 520, y: 1240, z: 1.2 }, { el: 0.6 });
  const u = s.u, at = ioCubic(kis((u - 0.3) / 0.45)), don = ioCubic(kis((u - 1.4) / 0.6));
  const th = lerp(lerp(0.55, 2.2, at), 0.55, don);
  const hx = lerp(lerp(770, 700, at), 770, don), hy = lerp(lerp(1350, 1320, at), 1350, don);
  const dir = [-Math.sin(th), Math.cos(th)];
  const x = 650, zy = 1610, sc = 0.9;
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x, zy, sc, hx, hy));
  const g2 = Y.kolIK('yasli', -1, Y.yerel('RIZA', x, zy, sc, hx + dir[0] * 120, hy + dir[1] * 120));
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c, { ti }) => {
    B.torba(c, 520, 1700, 0.5); B.torba(c, 430, 1680, 0.45);
    B.kurek(c, hx, hy, 0.55, th, { komur: false });
    if (u < 0.78) { const bx = hx + dir[0] * 390, by = hy + dir[1] * 390; c.save(); c.translate(bx, by); c.rotate(th - Math.PI); B.torba(c, 0, 40, 0.34); c.restore(); }
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: g2, kolR: g1, egim: -0.05 * at });
  } });
  Y.kivilcim(ctx, 410, 1150, u, 0.78, 26);
  arala(ctx, 300, 800, Y.titre(s.t));
};

// 48 — Yerden çekim: terlikler, gri önlük, yerde "9" yazılı torba
S[48] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1040, z: 1.0 }, { x: 440, y: 1160, z: 1.12 }, { ease: yumusak });
  const u = s.u, ti = Y.titre(s.t), ad = kis((u - 2.3) / 0.9);
  ctx.fillStyle = '#2a1c16'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(31); for (let j = 0; j < 26; j++) for (let i = -4; i < 14; i++) { if (r() < 0.55) continue; ctx.fillStyle = karis('#3a261c', '#5a3626', r()); ctx.fillRect(i * 110 + (j % 2) * 55, -600 + j * 60, 104, 54); }
  ctx.fillStyle = '#2a2624'; ctx.fillRect(-W, 1240, W * 3, H * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let x = -600; x < 1800; x += 160) { ctx.beginPath(); ctx.moveTo(540 + (x - 540) * 0.3, 1240); ctx.lineTo(x * 1.6 - 300, 2400); ctx.stroke(); }
  B.kurek(ctx, 930, 560, 1.15, 0.1, {});
  Y.ayakta(ctx, 'RIZA', lerp(640, 540, ad), 1560, 2.4, { t: s.t, yon: 'arka', zeminGolge: false, yuru: ad > 0 && ad < 1 ? s.t * 6 : null, kolL: 'yan', kolR: 'yan', nefes: false });
  B.torba(ctx, 250, 1860, 1.55, { yazi: '9' });
  // ateş ışığı soldan, kül zerreleri
  isik(ctx, -200, 900, 1300, '#ff7a2a', 0.42 * ti); isik(ctx, -100, 1100, 500, '#ffb04a', 0.3 * ti);
  O.gece(ctx, 0.3, '#3a2020');
  const rr = tohum(5); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 24; i++) { const px = (rr() * 1300 + s.t * 30 * (0.5 + rr())) % 1300 - 100, py = 1800 - ((rr() * 1900 + s.t * 60 * (0.5 + rr())) % 1900); ctx.fillStyle = `rgba(255,${150 + Math.floor(rr() * 80)},80,${0.5 * rr()})`; ctx.beginPath(); ctx.arc(px, py, 2 + rr() * 4, 0, 7); ctx.fill(); }
  ctx.restore();
};

// 49 — Defne yakın: eli ağzında, gözlüğünde turuncu yansıma; kalp atışı
S[49] = (ctx, s) => {
  const nabiz = Math.pow(Math.max(0, Math.sin(s.t * 7.2)), 10);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 + nabiz * 0.012 }, { x: 540, y: 950, z: 1.06 + nabiz * 0.012 }, { el: 0.8 });
  const ti = Y.titre(s.t);
  ctx.fillStyle = '#0a0c14'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = '#121a16'; ctx.fillRect(860, -400, 600, 2800); // kapı kanadı
  ctx.fillStyle = rgba('#ff8a3a', 0.5 * ti); ctx.fillRect(840, -400, 26, 2800); // aralıktan sızan çizgi
  O.kisi(ctx, 'DEFNE_GECE', 520, 860, 1.45, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.7, 0.05], don: 0.25, ifade: { korku: 0.9, kasKalk: 0.6 }, bacak: false, kolL: 'yan', kolR: 'yan',
    gozlukIsik: rgba('#ff8a3a', 0.4 * ti) });
  Y.acikEl(ctx, 600, 1000, 0.6, -1.0, TEN, HIRKA);
  // yüzün sağına vuran ateş ışığı
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = dogrusalGrad(ctx, 520, 0, 860, 0, [[0, 'rgba(255,120,40,0)'], [1, rgba('#ff8a3a', 0.32 * ti)]]); ctx.fillRect(520, -400, 340, 2800);
  ctx.restore();
  O.gece(ctx, 0.35, '#1c2748');
  isik(ctx, 860, 900, 400, '#ff8a3a', 0.25 * ti);
};

// 50 — Duvarda kazanın ve küreğin gölgesi; adamın gölgesi yok
S[50] = (ctx, s) => {
  const u = s.u, vur = u > 0.15 ? Math.exp(-(u - 0.15) * 5) : 0;
  O.kamera(ctx, s, { x: 1080, y: 900, z: 1.22 + vur * 0.08 }, { x: 1100, y: 860, z: 1.38 + vur * 0.08 }, { ease: yumusak, el: 0.6 });
  const sal = Math.sin(s.t * 2.6);
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, golgeler: true, kurekGolge: { x: 1230 + sal * 30, y: 330 + Math.abs(sal) * 40, r: 0.45 + 0.4 * sal } });
};

// 51 — Rıza kürek önünde havada, donup kalır. Sessizlik
S[51] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1180, z: 1.08 }, { x: 540, y: 1170, z: 1.1 }, { el: 0 });
  const x = 600, zy = 1620, sc = 0.95, th = Math.PI - 0.42;
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    B.torba(c, 860, 1690, 0.5);
    B.kurek(c, 610, 1110, 0.55, th, {});
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: 0, yon: 'arka', zeminGolge: false, nefes: false, kolL: [28, -118], kolR: [28, -118] });
  } });
};

// 52 — Rıza'nın sırtı, yakın: başı yana eğilir. "Kızım... bodruma inilmez."
S[52] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 960, z: 1.6 }, { x: 560, y: 930, z: 1.78 }, { ease: yumusak, el: 0.5 });
  const u = s.u, in_ = cikis(kis(u / 0.25)), eg = ioCubic(kis((u - 0.6) / 1.4));
  const x = 560, zy = 1640, sc = 0.95;
  const hx = 735, hy = lerp(1170, 1230, in_);
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x, zy, sc, hx, hy));
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    B.kurek(c, hx, hy, 0.55, lerp(-0.4, 0.05, in_), {});
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: 'yan', kolR: g1, egim: -0.2 * eg });
  } });
  O.karartma(ctx, 0.08);
};

// 53 — Rıza yavaşça döner: yüzü karanlık, yalnızca bıyığı ve gözlerinde ateş pırıltısı. "Ama madem indin..."
S[53] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.75 }, { x: 560, y: 880, z: 1.95 }, { ease: yumusak, el: 0.4 });
  const u = s.u, p = ioCubic(kis((u - 0.05) / 0.75)), sx = Math.max(0.04, Math.abs(Math.cos(p * Math.PI))), arka = p < 0.5;
  const x = 560, zy = 1640, sc = 0.95, basY = Y.basYeri('RIZA', zy, sc);
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    c.save(); c.translate(x, 0); c.scale(sx, 1); c.translate(-x, 0);
    if (arka) Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: 'yan', kolR: 'yan', egim: -0.2 * (1 - p * 2) });
    else { karanlikKisi(c, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [0, 0.05], ifade: { kas: 0.2 }, kolL: 'yan', kolR: 'yan' }, 0.9); gozParilti(c, 'RIZA', x, basY, sc, kis((p - 0.6) / 0.3)); }
    c.restore();
  } });
};

// 54 — Kürek sapı kameraya uzanır: "...kürek artık senin." Işık "tık" — karanlık
S[54] = (ctx, s) => {
  const u = s.u;
  if (u >= SON_TIK) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  O.kamera(ctx, s, { x: 560, y: 980, z: 1.5 }, { x: 560, y: 1000, z: 1.62 }, { ease: yumusak, el: 0.4 });
  const p = cikis(kis((u - 0.15) / 1.5));
  const x = 560, zy = 1640, sc = 0.95, basY = Y.basYeri('RIZA', zy, sc);
  let r = null;
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    r = karanlikKisi(c, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [0, 0.1], ifade: { kas: 0.3 }, kolL: [-12, -70], kolR: [-12, -70] }, 0.9);
    gozParilti(c, 'RIZA', x, basY, sc, 1);
  } });
  // kürek: ağzı Rıza'nın elinde (uzakta), sapın ucu kameraya doğru gelir (ekran koordinatı)
  const m = ctx.getTransform(), ss = sc * Kr.K.RIZA.olcek;
  const [ax, ay] = tp(m, x + (r.kL.El[0] + r.kR.El[0]) / 2 * ss, zy + (r.kL.El[1] + r.kR.El[1]) / 2 * ss);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ağız: ellerin arkasında, yukarı bakar (metal, ateş yansımalı)
  sekil(ctx, egri([[ax - 70, ay - 20], [ax + 70, ay - 20], [ax + 78, ay - 180], [ax, ay - 204], [ax - 78, ay - 180]], true, 0.25), '#6b6e78', { lw: 5, golge: (c) => { c.fillStyle = rgba('#ff8a3a', 0.35); c.fillRect(ax + 26, ay - 210, 60, 200); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(ax - 60, ay - 190, 24, 170); } });
  const nx = lerp(ax + 20, 720, p), ny = lerp(ay + 110, 2200, p), g0 = 24, g1 = lerp(30, 230, p);
  const d = [nx - ax, ny - ay], L = Math.hypot(...d) || 1, nrm = [-d[1] / L, d[0] / L];
  sekil(ctx, cokgen([[ax + nrm[0] * g0 / 2, ay + nrm[1] * g0 / 2], [nx + nrm[0] * g1 / 2, ny + nrm[1] * g1 / 2], [nx - nrm[0] * g1 / 2, ny - nrm[1] * g1 / 2], [ax - nrm[0] * g0 / 2, ay - nrm[1] * g0 / 2]]), '#5a3a22', { lw: lerp(4, 9, p), golge: (c) => {
    c.fillStyle = rgba('#ff8a3a', 0.18); c.fill(cokgen([[ax, ay], [nx + nrm[0] * g1 / 2, ny + nrm[1] * g1 / 2], [nx + nrm[0] * g1 * 0.2, ny + nrm[1] * g1 * 0.2]]));
    c.strokeStyle = rgba('#2a1a10', 0.35); c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(nx + nrm[0] * g1 * i / 6, ny + nrm[1] * g1 * i / 6); c.stroke(); }
  } });
  // sapın kesiti: yıllık halkalı ahşap uç
  sekil(ctx, elips(nx, ny, g1 / 2, g1 / 2 * 0.92), '#b8875a', { lw: lerp(4, 10, p), golge: (c) => {
    c.strokeStyle = rgba('#7a5232', 0.65); c.lineWidth = Math.max(1.5, g1 / 90);
    for (let i = 1; i < 7; i++) { c.beginPath(); c.ellipse(nx + g1 * 0.05, ny - g1 * 0.04, g1 / 2 * i / 7, g1 / 2 * i / 7 * 0.9, 0.3, 0, 7); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(nx - g1, ny - g1, g1 * 0.75, g1 * 2);
    c.fillStyle = rgba('#ff8a3a', 0.22); c.fillRect(nx + g1 * 0.1, ny - g1, g1, g1 * 2);
  } });
  ctx.restore();
  // söndü-yandı titremesi son anda
  if (u > SON_TIK - 0.12) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); }
};

module.exports = S;
