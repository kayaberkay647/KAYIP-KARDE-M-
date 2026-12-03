// KIŞ GELİNCE — Çekim 15–25: sınıf
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
const Kr = require('./karakter');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;
const Y = require('./s_yol')._yardim;

function duvarZemin(ctx, x0 = -400, x1 = 1500) {
  ctx.fillStyle = '#ece0c4'; ctx.fillRect(x0, -400, x1 - x0, 1560);
  M.duvar(ctx, x0, -400, x1 - x0, 1560, '#ece0c4', { lekeli: true });
  ctx.fillStyle = '#8fae9a'; ctx.fillRect(x0, 1160, x1 - x0, 400);
  ctx.fillStyle = '#6d8d78'; ctx.fillRect(x0, 1150, x1 - x0, 18);
  M.zemin(ctx, x0, 1500, x1 - x0, 900, '#8a6544');
}

// arka duvar (çocukların arkası): pencere, 4 sınıf fotoğrafı, saat
const FOTO = [{ yil: 2022, x: 150, buz: 2 }, { yil: 2023, x: 360, buz: 5 }, { yil: 2024, x: 570, buz: 4, dilan: 4 }, { yil: 2025, x: 780, buz: 1 }];
const FOTO_Y = 330, FOTO_W = 180, FOTO_H = 140;
function arkaDuvar(ctx, t, o = {}) {
  duvarZemin(ctx);
  // pencere (sağda), dışarıda dağ
  M.pencere(ctx, 900, 560, 300, 420, (c, x, y, w, h) => {
    Y.gokIkindi(c, x, y, w, h); M.dag(c, x + w * 0.45, y + h * 0.85, w * 0.7, h * 0.7); c.fillStyle = '#a48e6c'; c.fillRect(x, y + h * 0.84, w, h * 0.2);
    if (o.isik) M.fenerIsigi(c, x + w * 0.47, y + h * 0.18, 0.5, t);
  }, { bugu: 0.25 });
  M.perde(ctx, 860, 540, 120, 470, '#d9c27a', 0.7, 1, t);
  // fotoğraflar
  FOTO.forEach((f) => O.duvarFotosu(ctx, f.x - FOTO_W / 2, FOTO_Y, FOTO_W, FOTO_H, f.yil, { egim: (f.yil % 3 - 1) * 0.02, buz: f.buz, buzG: o.buz || 0, dilan: f.dilan, gulus: 0.5 }));
  // saat
  M.duvarSaati(ctx, 1010, 260, 62, t);
  // askılar
  for (let i = 0; i < 6; i++) { cizgi(ctx, [[-60 + i * 150, 690], [-60 + i * 150, 710]], 8, '#6b4a32'); }
}

// ön duvar: tahta, alfabe, bayrak, soba
function onDuvar(ctx, t, o = {}) {
  duvarZemin(ctx);
  // alfabe şeridi
  const harf = 'ABCÇDEFGĞHIİJ';
  for (let i = 0; i < harf.length; i++) { const x = 160 + i * 62; sekil(ctx, yuvarlakDik(x, 380, 54, 64, 6), ['#f4d06f', '#9fd0e6', '#f2a7a0', '#b6dba0'][i % 4], { lw: 3 }); ctx.fillStyle = '#3a2a22'; ctx.font = 'bold 40px Sans2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(harf[i], x + 27, 413); }
  // tahta
  sekil(ctx, yuvarlakDik(210, 490, 740, 470, 8), '#7a5236', { lw: 5 });
  sekil(ctx, yuvarlakDik(232, 510, 696, 426, 4), '#2f4a3c', { lw: 3, golge: (c) => {
    const r = tohum(3); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(232 + r() * 696, 510 + r() * 426, 60 + r() * 80, 20 + r() * 20, r(), 0, 7); c.fill(); }
  } });
  ctx.fillStyle = 'rgba(245,245,235,0.88)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '96px ElYazisi'; ctx.fillText('Hoş geldiniz!', 580, 640);
  ctx.font = '34px ElYazisi'; ctx.textAlign = 'right'; ctx.fillText('3 Kasım 2025', 910, 545);
  if (o.soru) { const g = kis(o.soru); ctx.save(); ctx.globalAlpha = g; ctx.font = '52px ElYazisi'; ctx.textAlign = 'left'; ctx.fillText('Kışın neler', 380, 770); ctx.fillText('yaparız?', 400, 830); ctx.restore(); }
  // tebeşir güneş + kar tanesi
  ctx.strokeStyle = 'rgba(245,230,140,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(300, 860, 30, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(300 + Math.cos(a) * 40, 860 + Math.sin(a) * 40); ctx.lineTo(300 + Math.cos(a) * 56, 860 + Math.sin(a) * 56); ctx.stroke(); }
  sekil(ctx, yuvarlakDik(220, 950, 720, 22, 4), '#6b4a32', { lw: 3 });
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(300 + i * 40, 938, 30, 10, 4), ['#fff', '#f4d06f', '#f2a7a0'][i], { lw: 2 });
  // bayrak
  uzuv(ctx, [[60, 980], [60, 400]], 8, '#c9a14a', 3); M.bayrak(ctx, 64, 404, 120, 80, t);
  // dolap
  sekil(ctx, yuvarlakDik(-130, 900, 200, 620, 6), '#8a5e3c', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#3a2618', 0.5); c.lineWidth = 4; c.strokeRect(-110, 930, 160, 260); c.strokeRect(-110, 1220, 160, 260); } });
  // soba
  M.soba(ctx, 1030, 1560, 0.85, t, true);
  uzuv(ctx, [[1030, 1560 - 900 * 0.85], [1030, -300]], 38, '#3a3a3e', 4);
  // masa (öğretmen)
  if (o.masa !== false) {
    sekil(ctx, yuvarlakDik(640, 1330, 420, 26, 6), '#a9794f', { lw: 4 });
    sekil(ctx, yuvarlakDik(660, 1356, 380, 210, 4), '#8c6040', { lw: 4 });
  }
}

// önden çocuklar + sıralar
function cocuklar(ctx, s, o = {}) {
  const poz = o.poz || {};
  const sira2 = O.cocukYerlesim(2), sira1 = O.cocukYerlesim(1);
  const ciz = (k) => {
    const p = poz[k.ad] || {};
    const ortak = { t: s.t + k.x * 0.01, faz: k.x * 0.03, bacak: false, goz: s.goz(k.ad, p.goz == null ? 1 : p.goz), agiz: (o.agiz !== false ? s.agiz(k.ad) : 0), bakis: [0, 0], kolL: 'yan', kolR: 'yan', ifade: {} };
    O.kisi(ctx, k.ad, k.x + (p.dx || 0), k.basY, k.s, { ...ortak, ...(o.hepsi || {}), ...p });
  };
  sira2.forEach(ciz);
  for (const k of sira2) M.sira(ctx, k.x, k.basY + 160, 250, 0.95);
  sira1.forEach(ciz);
  for (const k of sira1) M.sira(ctx, k.x, k.basY + 200, 240, 1.15);
  if (o.defter) { // Baran'ın defteri
    const b = sira2[2];
    ctx.save(); ctx.translate(b.x, b.basY + 148); ctx.rotate(-0.05);
    sekil(ctx, cokgen([[-80, -8], [80, -8], [90, 14], [-90, 14]]), '#f4f1ea', { lw: 3 });
    ctx.restore();
  }
}

const arkaB = () => O.onbellek('sinifArkaB', (c) => { arkaDuvar(c, 2); }, W, H, 10);
const onB = () => O.onbellek('sinifOnB', (c) => { onDuvar(c, 2); }, W, H, 10);
const sinifB = () => O.onbellek('sinifCocukB', (c) => {
  arkaDuvar(c, 2);
  const sahte = { t: 2, goz: () => 1, agiz: () => 0 };
  cocuklar(c, sahte, { agiz: false, hepsi: { ifade: { gulus: 0.2 } } });
}, W, H, 12);

const S = {};

// 15 — geniş: arkadan sınıf, Elif tahtada
S[15] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 930, z: 1.0 }, { x: 580, y: 900, z: 1.07 }, { ease: yumusak });
  onDuvar(ctx, s.t);
  O.kisi(ctx, 'ELIF', 640, 1470 + Kr.TIP.kadin.basY * 0.8, 0.8, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), ifade: { gulus: 0.55 }, kolL: s.u < 1.6 ? 'salla' : 'yan', kolR: 'yan2', bakis: [0, 0.1] });
  // uzak sıra (arkadan): 4 çocuk
  const uzak = [['ZEHRA', 160], ['COCUK_A', 420], ['COCUK_B', 680], ['COCUK_E', 930]];
  uzak.forEach(([ad, x], i) => {
    O.kisi(ctx, ad, x, 1300, 0.66, { t: s.t + i, yon: 'arka', bacak: false, kolL: 'yan', kolR: 'yan', egim: Math.sin(s.t * 0.7 + i) * 0.03 });
    sekil(ctx, yuvarlakDik(x - 120, 1500, 240, 26, 6), '#8c6040', { lw: 4 });
  });
  const yakin = [['COCUK_C', 210], ['COCUK_D', 560], ['BARAN', 900]];
  yakin.forEach(([ad, x], i) => {
    O.kisi(ctx, ad, x, 1600, 0.9, { t: s.t + i * 2, yon: 'arka', bacak: false, kolL: 'yan', kolR: 'yan', egim: ad === 'BARAN' ? 0.12 : Math.sin(s.t * 0.6 + i) * 0.03 });
    sekil(ctx, yuvarlakDik(x - 150, 1880, 300, 34, 6), '#8c6040', { lw: 5 });
  });
};

// 16 — çocuklar: "Günaydın öğretmenim!" — Zehra el sallar, Baran çizer
S[16] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 930, z: 1.04 }, { x: 545, y: 925, z: 1.08 });
  arkaDuvar(ctx, s.t);
  cocuklar(ctx, s, { defter: true, hepsi: { ifade: { gulus: 0.5 } }, poz: {
    ZEHRA: { kolL: 'salla', ifade: { gulus: 0.8, yanak: 0.2 } },
    BARAN: { egim: 0.14, bakis: [0, 0.95], ifade: { kas: -0.3 }, agiz: 0 },
  } });
};

// 17 — Baran yakın, defterine bakıyor
S[17] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 950, z: 1.0 }, { x: 540, y: 935, z: 1.06 });
  ctx.drawImage(arkaB(), -500, -200, W * 1.6, H * 1.3);
  O.kisi(ctx, 'BARAN', 540, 860, 1.75, { t: s.t, bacak: false, goz: s.goz('BARAN', 0.75), bakis: [0.05, 0.95], egim: 0.08, ifade: { kas: -0.45 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 540, 1560, 1300, 1.0);
};

// 18 — defter: dağ çizimi, sarı ışık
function mumBoya(ctx, pts, renk, lw, seed, a = 0.85) {
  const r = tohum(seed);
  ctx.save(); ctx.strokeStyle = renk; ctx.lineCap = 'round'; ctx.globalAlpha = a;
  for (let k = 0; k < 3; k++) { ctx.lineWidth = lw * (0.6 + r() * 0.5); ctx.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (r() - 0.5) * lw * 0.6, jy = y + (r() - 0.5) * lw * 0.6; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); }); ctx.stroke(); }
  ctx.restore();
}
function taraMum(ctx, poly, renk, aralik, seed, a = 0.75, egim = 0.6) { // poligonu mum boya taramasıyla doldur
  const p = C.cokgen(poly); ctx.save(); ctx.clip(p);
  const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
  const x0 = Math.min(...xs) - 300, x1 = Math.max(...xs) + 300, y0 = Math.min(...ys), y1 = Math.max(...ys);
  const r = tohum(seed);
  ctx.strokeStyle = renk; ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let x = x0; x < x1; x += aralik) { ctx.lineWidth = aralik * (0.9 + r() * 0.6); ctx.beginPath(); ctx.moveTo(x + r() * 4, y1 + 10); ctx.lineTo(x + (y1 - y0) * egim + r() * 6, y0 - 10); ctx.stroke(); }
  ctx.restore();
}
S[18] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.0 }, { x: 600, y: 820, z: 1.12 }, { ease: yumusak, el: 0.5 });
  // masa ahşabı
  ctx.fillStyle = '#9a6b45'; ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = tohum(8); ctx.strokeStyle = rgba('#5e3c22', 0.35);
  for (let i = 0; i < 40; i++) { ctx.lineWidth = 2 + r() * 3; ctx.beginPath(); const y = -200 + i * 60 + r() * 20; ctx.moveTo(-200, y); ctx.bezierCurveTo(300, y + 30 * (r() - 0.5), 700, y + 30 * (r() - 0.5), 1300, y); ctx.stroke(); }
  // defter
  ctx.save(); ctx.translate(540, 940); ctx.rotate(-0.05);
  ctx.fillStyle = rgba('#000', 0.25); ctx.fillRect(-470, -530, 960, 1100);
  sekil(ctx, yuvarlakDik(-480, -560, 960, 1100, 10), '#f7f3e9', { lw: 4, golge: (c) => {
    c.strokeStyle = rgba('#8fb3d9', 0.6); c.lineWidth = 2; for (let y = -480; y < 540; y += 46) { c.beginPath(); c.moveTo(-480, y); c.lineTo(480, y); c.stroke(); }
    c.strokeStyle = rgba('#d98f8f', 0.7); c.beginPath(); c.moveTo(-400, -560); c.lineTo(-400, 540); c.stroke();
    c.fillStyle = rgba('#000', 0.12); c.fillRect(-12, -560, 24, 1100);
  } });
  // sol sayfa: çetele (ışığı sayıyor)
  ctx.fillStyle = rgba('#3a3a50', 0.8); ctx.font = '40px ElYazisi'; ctx.textAlign = 'left'; ctx.fillText('IŞIK', -360, -440);
  for (let g = 0; g < 3; g++) for (let i = 0; i < 5; i++) {
    if (g === 2 && i > 2) break;
    const x = -350 + g * 120 + i * 18;
    if (i === 4) mumBoya(ctx, [[x - 82, -330], [x + 4, -390]], '#3a3a50', 5, g * 10 + i, 0.8);
    else mumBoya(ctx, [[x, -400], [x + 2, -320]], '#3a3a50', 5, g * 10 + i, 0.8);
  }
  // sağ sayfa: Kara Dağ
  const dag = [[40, 380], [250, -260], [300, -330], [350, -270], [460, 380]];
  taraMum(ctx, dag, '#2d2f3d', 9, 4, 0.8);
  mumBoya(ctx, dag, '#1d1f2a', 7, 5, 0.9);
  taraMum(ctx, [[240, -240], [300, -330], [355, -255], [330, -230], [300, -250], [270, -225]], '#ffffff', 7, 6, 0.9, -0.3);
  // köy evleri
  for (let i = 0; i < 3; i++) { const x = 30 + i * 140, y = 470; mumBoya(ctx, [[x, y], [x, y - 70], [x + 45, y - 110], [x + 90, y - 70], [x + 90, y], [x, y]], '#7a4a2c', 6, 20 + i); }
  // sarı ışık (giderek boyanıyor)
  const g = kis((s.u - 0.1) / 1.8);
  for (let k = 0; k < 40 * g; k++) { const a = k * 0.9, rr = 6 + (k % 7) * 3.4; mumBoya(ctx, [[300 + Math.cos(a) * rr, -380 + Math.sin(a) * rr * 0.8], [300 + Math.cos(a + 2.4) * rr, -380 + Math.sin(a + 2.4) * rr * 0.8]], '#f2c230', 9, 50 + k, 0.85); }
  ctx.restore();
  // mum boyalar
  [['#c0392b', -60, 1560, 0.3], ['#2d6fb0', 80, 1600, -0.2], ['#3b8a4a', 200, 1530, 0.5]].forEach(([rk, x, y, a]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); sekil(ctx, yuvarlakDik(-90, -16, 180, 32, 10), rk, { lw: 4 }); ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-40, -16, 60, 32); ctx.restore();
  });
  // çocuk eli + sarı boya (daire çizer)
  const a = s.u * 9, hx = 840 + Math.cos(a) * 14 - 40, hy = 560 + Math.sin(a) * 10 + 70;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.7);
  sekil(ctx, yuvarlakDik(-14, -150, 28, 170, 12), '#f2c230', { lw: 4 });
  ctx.restore();
  O.el(ctx, hx + 70, hy + 90, 1.25, -0.6, '#f0cfb6', '#2f3d63');
};

// 19 — Elif tahtada soruyor
S[19] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.0 }, { x: 570, y: 880, z: 1.06 });
  onDuvar(ctx, s.t, { soru: (s.u - 0.2) / 0.8, masa: false });
  O.kisi(ctx, 'ELIF', 850, 800, 1.2, { t: s.t, bacak: false, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), don: -0.15, bakis: [-0.2, 0.05], ifade: { gulus: 0.5, kasKalk: 0.3 }, kolL: 'tahta', kolR: 'yan2',
    sonEl: (c, eL) => { c.save(); c.translate(eL[0], eL[1]); c.rotate(-0.6); sekil(c, yuvarlakDik(-8, -60, 16, 50, 6), '#ffffff', { lw: 3 }); c.restore(); } });
};

// 20 — sessiz sınıf, saat tıklıyor
S[20] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 820, z: 1.0 }, { x: 560, y: 760, z: 1.12 }, { ease: yumusak, el: 0.4 });
  arkaDuvar(ctx, s.t);
  cocuklar(ctx, s, { defter: true, agiz: false, hepsi: { bakis: [0, 0.75], egim: 0.04, nefes: true, ifade: { kas: -0.3 } }, poz: {
    BARAN: { bakis: [-0.2, 0.3], egim: 0, ifade: { kas: 0.4 } },
    ZEHRA: { bakis: [0.3, 0.6], ifade: { kas: -0.6 } },
  } });
};

// 21 — Zehra yakın
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 950, z: 1.0 }, { x: 540, y: 920, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(arkaB(), -200, -250, W * 1.6, H * 1.3);
  O.kisi(ctx, 'ZEHRA', 540, 880, 1.7, { t: s.t, bacak: false, goz: s.goz('ZEHRA'), agiz: s.agiz('ZEHRA'), bakis: [0, s.u > 2.8 ? 0.4 : 0], ifade: { kas: -0.5, kasKalk: 0.1 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 540, 1600, 1300, 1.0);
};

// 22 — Elif şok
S[22] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 870, z: 1.1 }, { ease: cikis });
  ctx.drawImage(onB(), -300, -250, W * 1.5, H * 1.3);
  O.kisi(ctx, 'ELIF', 540, 820, 1.85, { t: s.t, bacak: false, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [-0.1, 0.1], ifade: { korku: 0.7, kas: -0.6 }, kolL: 'yan', kolR: 'yan' });
};

// 23 — Baran sertçe döner: "Zehra! Sus."
S[23] = (ctx, s) => {
  const z = 1.0 + 0.12 * (1 - cikis(kis(s.u / 0.25)));
  O.kamera(ctx, s, { x: 540, y: 900, z }, { x: 540, y: 900, z }, { sars: s.u < 0.3 ? 4 : 0 });
  ctx.drawImage(arkaB(), -620, -250, W * 1.6, H * 1.3);
  const d = cikis(kis(s.u / 0.16));
  O.kisi(ctx, 'BARAN', 560, 860, 1.7, { t: s.t, bacak: false, goz: s.goz('BARAN'), agiz: s.agiz('BARAN', 1.2), don: lerp(0.5, -0.35, d), bakis: [lerp(0.8, -0.8, d), 0.25], egim: lerp(0.08, -0.03, d), ifade: { kizgin: 0.9, kas: 0.9 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 540, 1600, 1300, 1.0);
};

// 24 — Zehra başını eğer, kamera fotoğraf duvarına kayar
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 230, y: 960, z: 1.9 }, { x: 470, y: 420, z: 1.25 }, { bas: 1.0, son: 3.6, ease: ioCubic });
  arkaDuvar(ctx, s.t);
  const e = yumusak(kis((s.u - 0.1) / 0.9));
  cocuklar(ctx, s, { defter: true, agiz: false, hepsi: { bakis: [0, 0.7], ifade: { kas: -0.3 } }, poz: {
    ZEHRA: { egim: 0.16 * e, bakis: [0, lerp(0, 0.95, e)], goz: lerp(1, 0.55, e), ifade: { kas: -0.7 } },
  } });
};

// 25 — telefonla sınıf fotoğrafı
function kameraEkran(u) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
    const fh = w * 1350 / 1080, fy = y + (h - fh) / 2 - h * 0.03;
    O.sinifFotografi(ctx, x, fy, w, fh, 'yeni', { gulus: 0.65, t: 2 });
    // ızgara
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (const f of [1 / 3, 2 / 3]) { ctx.beginPath(); ctx.moveTo(x + w * f, fy); ctx.lineTo(x + w * f, fy + fh); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, fy + fh * f); ctx.lineTo(x + w, fy + fh * f); ctx.stroke(); }
    // odak karesi Baran'da
    const fx = x + w * 830 / 1080, fyy = fy + fh * 820 / 1350;
    const of = 1 + 0.15 * Math.max(0, 1 - u * 2);
    ctx.strokeStyle = '#ffd34a'; ctx.lineWidth = 3; ctx.strokeRect(fx - 50 * of, fyy - 50 * of, 100 * of, 100 * of);
    // deklanşör anı
    const d = u - 2.0;
    if (d > 0 && d < 0.12) { ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h); }
    else if (d >= 0.12 && d < 0.4) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - (d - 0.12) / 0.28)})`; ctx.fillRect(x, y, w, h); }
    // alt arayüz
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x, y + h * 0.83, w, h * 0.17);
    ctx.fillStyle = '#ffd34a'; ctx.font = `bold ${w * 0.045}px Sans2`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FOTOĞRAF', x + w / 2, y + h * 0.855);
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('VİDEO', x + w * 0.22, y + h * 0.855); ctx.fillText('PORTRE', x + w * 0.8, y + h * 0.855);
    const bas = d > 0 && d < 0.2 ? 0.85 : 1;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.93, w * 0.085 * bas, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.93, w * 0.105, 0, 7); ctx.stroke();
    // küçük resim
    if (d > 0.3) { const g = cikis(kis((d - 0.3) / 0.4)); ctx.save(); ctx.beginPath(); ctx.rect(x + w * 0.1, y + h * 0.9, w * 0.12, w * 0.12); ctx.clip(); O.sinifFotografi(ctx, x + w * 0.1, y + h * 0.9, w * 0.12, w * 0.12 * 1.25, 'yeni', { gulus: 0.65 }); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(x + w * 0.1, y + h * 0.9, w * 0.12 * g, w * 0.12 * g); }
    else { ctx.fillStyle = '#333'; ctx.fillRect(x + w * 0.1, y + h * 0.9, w * 0.12, w * 0.12); }
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, w, h * 0.05);
    O.durumCubugu(ctx, x, y, w, 1, true, '12:20');
  };
}
S[25] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 950, z: 1.04 }, { el: 1.4 });
  ctx.drawImage(sinifB(), -100, -150, W * 1.2, H * 1.2);
  const ten = '#f6d5bd';
  O.el(ctx, 250, 1500, 2.2, 0.35, ten, '#8e2f3a', { basparmak: false });
  O.el(ctx, 830, 1500, 2.2, -0.35, ten, '#8e2f3a', { basparmak: false, ayna: true });
  O.telefon(ctx, 540, 840, 640, 1180, kameraEkran(s.u), { rot: 0.02 });
  for (const [x, y, a] of [[230, 1290, 0.3], [850, 1290, -0.3]]) sekil(ctx, egri([[x - 40, y + 120], [x - 46, y - 10], [x, y - 40], [x + 46, y - 10], [x + 40, y + 120]], true, 0.5), ten, { lw: 4.5 });
};

module.exports = S;
module.exports._yardim = { arkaDuvar, onDuvar, cocuklar, FOTO, FOTO_Y, FOTO_W, FOTO_H, mumBoya, taraMum, arkaB, onB };
