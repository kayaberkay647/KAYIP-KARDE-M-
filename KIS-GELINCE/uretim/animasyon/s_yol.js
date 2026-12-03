// KIŞ GELİNCE — Çekim 1–14: dolmuş, yol, köy, muhtar
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

// ================= ortak arka planlar =================
function gokIkindi(ctx, x, y, w, h) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#8e9fb2'], [0.55, '#c6c4bb'], [1, '#e6cfa8']]); ctx.fillRect(x, y, w, h);
  const r = tohum(12);
  for (let i = 0; i < 8; i++) {
    const bx = x + r() * w, by = y + h * (0.1 + r() * 0.4), bw = 300 + r() * 500;
    ctx.fillStyle = rgba('#eef0ec', 0.28 + r() * 0.2);
    ctx.fill(egri([[bx - bw / 2, by], [bx - bw / 4, by - 30 - r() * 40], [bx + bw / 8, by - 50], [bx + bw / 2, by - 10], [bx + bw / 2 - 20, by + 16], [bx - bw / 2 + 30, by + 16]]));
  }
}

// pencereden kayan manzara
function kayanManzara(ctx, x, y, w, h, u, hiz = 1) {
  gokIkindi(ctx, x, y, w, h);
  M.dag(ctx, x + w * 0.62 - u * 5 * hiz, y + h * 0.78, w * 0.55, h * 0.62);
  const kay = u * 70 * hiz;
  ctx.save(); ctx.translate(-kay, 0); M.tepe(ctx, y + h * 0.78, '#8f8466', 50, 3, x - 200, x + w + 900); ctx.restore();
  ctx.save(); ctx.translate(-kay * 2.2, 0); M.tepe(ctx, y + h * 0.86, '#a6926a', 40, 8, x - 200, x + w + 1500); ctx.restore();
  // kavak sırası (hızlı)
  const ara = 190, kk = u * 520 * hiz, bas = Math.floor(kk / ara);
  for (let i = -1; i < Math.ceil(w / ara) + 2; i++) {
    const n = bas + i, px = x + i * ara - (kk % ara) + 40, r = tohum(n * 13 + 5);
    M.kavak(ctx, px + r() * 40, y + h * 0.95, h * (0.38 + r() * 0.12), r() < 0.3 ? '#c98d34' : '#dcaa3e', u);
  }
  ctx.fillStyle = '#9c8a66'; ctx.fillRect(x, y + h * 0.94, w, h * 0.08);
}

function dolmusIci(ctx, S, o = {}) {
  const u = S.u + (o.ofs || 0);
  // tavan + duvar
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, H, [[0, '#a99b84'], [0.2, '#d3c6ad'], [1, '#bfb198']]); ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.fillStyle = '#8b7e69'; ctx.fillRect(-200, -200, W + 400, 330);
  ctx.fillStyle = rgba('#000', 0.08); for (let i = 0; i < 8; i++) ctx.fillRect(-200 + i * 180, -200, 6, 330);
  // pencere
  const px = 50, py = 330, pw = 660, ph = 720;
  ctx.save(); const ic = yuvarlakDik(px, py, pw, ph, 54); ctx.clip(ic);
  kayanManzara(ctx, px, py, pw, ph, u, 1);
  // cam yansıması + toz
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(cokgen([[px, py + 200], [px + 260, py], [px + 360, py], [px, py + 330]]));
  ctx.restore();
  sekil(ctx, yuvarlakDik(px, py, pw, ph, 54), 'rgba(0,0,0,0)', { lw: 26, kontur: '#3a3633' });
  sekil(ctx, yuvarlakDik(px - 14, py - 14, pw + 28, ph + 28, 64), 'rgba(0,0,0,0)', { lw: 6, kontur: '#5d544a' });
  cizgi(ctx, [[px + pw * 0.52, py], [px + pw * 0.52, py + ph]], 14, '#3a3633');
  // dolmuş perdesi (püsküllü)
  const pp = C.P(); pp.moveTo(px - 30, py - 40);
  for (let i = 0; i <= 14; i++) { const xx = px - 30 + (pw + 60) * i / 14; pp.quadraticCurveTo(xx - (pw + 60) / 28, py + 70 + Math.sin(u * 3 + i) * 3, xx, py + 40); }
  pp.lineTo(px + pw + 30, py - 40); pp.closePath();
  sekil(ctx, pp, '#7a2433', { lw: 4, golge: (c) => { c.strokeStyle = rgba('#000', 0.18); c.lineWidth = 5; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(px - 30 + (pw + 60) * (i + 0.5) / 14, py - 40); c.lineTo(px - 30 + (pw + 60) * (i + 0.5) / 14, py + 50); c.stroke(); } } });
  for (let i = 0; i <= 28; i++) { const xx = px - 30 + (pw + 60) * i / 28; cizgi(ctx, [[xx, py + 52 + (i % 2) * 14], [xx + Math.sin(u * 4 + i) * 3, py + 82 + (i % 2) * 14]], 4, '#d9a840'); }
  // koltuk sırtı (Elif'in)
  if (o.koltuk !== false) {
    sekil(ctx, yuvarlakDik(590, 700, 460, 1500, 60), '#2f4f7a', { lw: 5, golge: (c) => {
      c.fillStyle = rgba('#1d3557', 0.6); for (let yy = 740; yy < 2200; yy += 60) for (let xx = 610; xx < 1050; xx += 60) c.fill(cokgen([[xx + 30, yy], [xx + 50, yy + 30], [xx + 30, yy + 60], [xx + 10, yy + 30]]));
      c.fillStyle = rgba('#fff', 0.08); c.fillRect(590, 700, 60, 1500);
    } });
    sekil(ctx, yuvarlakDik(690, 705, 260, 230, 50), '#e9e2d0', { lw: 4 }); // başlık örtüsü
  }
}

function onKoltuk(ctx, x, y, w) { // ön koltuk sırtı + tutamak
  sekil(ctx, yuvarlakDik(x, y, w, 900, 60), '#2c4870', { lw: 5, golge: (c) => { c.fillStyle = rgba('#000', 0.2); c.fillRect(x, y + 40, w, 900); } });
  uzuv(ctx, [[x + 60, y + 10], [x + 60, y - 40], [x + w - 60, y - 40], [x + w - 60, y + 10]], 18, '#c8ccd2', 4);
}

// yol / dış manzara
function yolManzara(ctx, S, o = {}) {
  gokIkindi(ctx, -400, -400, W + 800, 1550);
  M.tepe(ctx, 1110, '#7d8496', 60, 21, -500, 1600);
  M.dag(ctx, 600, 1150, 560, 860);
  M.tepe(ctx, 1210, '#968a66', 60, 2, -500, 1600);
  for (let i = 0; i < 9; i++) { const r = tohum(i + 40); M.kavak(ctx, -100 + i * 160 + r() * 60, 1290 + r() * 20, 120 + r() * 60, r() < 0.4 ? '#c98d34' : '#dcaa3e', S.t); }
  M.tepe(ctx, 1300, '#ad9667', 40, 5, -500, 1600);
  ctx.fillStyle = '#b39b72'; ctx.fillRect(-500, 1330, W + 1000, 1200);
  // yol (yatay, uzakta sola kıvrılır)
  ctx.fillStyle = '#a19583';
  ctx.fill(egri([[-500, 1470], [300, 1460], [700, 1450], [1600, 1440], [1600, 1700], [-500, 1720]], true, 0.2));
  ctx.fill(egri([[180, 1462], [120, 1400], [60, 1350], [20, 1336], [70, 1336], [200, 1390], [320, 1460]], true, 0.3));
  const r = tohum(77); ctx.fillStyle = rgba('#6e6254', 0.55);
  for (let i = 0; i < 160; i++) { ctx.beginPath(); ctx.ellipse(-300 + r() * 1700, 1470 + r() * 240, 4 + r() * 6, 2 + r() * 3, 0, 0, 7); ctx.fill(); }
  // çimen tutamları
  ctx.strokeStyle = '#8a7a4e'; ctx.lineWidth = 3;
  for (let i = 0; i < 120; i++) { const gx = -300 + r() * 1700, gy = r() < 0.5 ? 1340 + r() * 110 : 1730 + r() * 300; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 6, gy - 18); ctx.moveTo(gx, gy); ctx.lineTo(gx + 5, gy - 16); ctx.stroke(); }
  if (o.tabela !== false) M.tabela(ctx, 900, 1470, 0.95);
}

// köy
function koyManzara(ctx, t, o = {}) {
  const gece = !!o.gece;
  if (gece) M.gok(ctx, -400, -400, 2600, 1650, 'gece', t); else gokIkindi(ctx, -400, -400, 2600, 1650);
  M.dag(ctx, o.dagX || 900, 1020, 640, 800, { gece });
  M.tepe(ctx, 1150, gece ? '#1a2030' : '#8c8164', 50, 31, -400, 2200);
  const evler = o.evler || [[-80, 1330, 380, 300], [400, 1320, 330, 280], [840, 1335, 390, 320], [1320, 1325, 350, 290], [1760, 1330, 360, 300]];
  for (let i = 0; i < 6; i++) { const r = tohum(i + 90); M.kavak(ctx, -60 + i * 380 + r() * 80, 1260, 260 + r() * 80, r() < 0.4 ? '#c98d34' : '#dcaa3e', t, gece); }
  M.tepe(ctx, 1260, gece ? '#232a3a' : '#a38f68', 30, 32, -400, 2200);
  ctx.fillStyle = gece ? '#2a2c38' : '#a48e6c'; ctx.fillRect(-400, 1280, 2600, 1000);
  ctx.fillStyle = gece ? '#33343f' : '#b7a07a'; ctx.fill(egri([[-400, 1420], [600, 1400], [1600, 1430], [2200, 1420], [2200, 1560], [1000, 1580], [-400, 1560]], true, 0.3));
  evler.forEach(([x, y, w, h], i) => {
    M.tasEv(ctx, x, y, w, h, { gece, t: t + i, isikli: gece && (o.isikli || []).includes(i), kapiAcik: (o.kapiAcik || {})[i] || 0 });
    if (i % 2 === 0) M.odun(ctx, x + w + 10, y, 4, 3, 18);
  });
}

function okul(ctx, x, y, w, h, t, o = {}) {
  sekil(ctx, yuvarlakDik(x, y - h, w, h, 4), '#ece2c8', { lw: 5, golge: (c) => { c.fillStyle = '#9fb5a2'; c.fillRect(x, y - 90, w, 90); c.fillStyle = rgba('#000', 0.12); c.fillRect(x + w * 0.8, y - h, w * 0.2, h); } });
  sekil(ctx, cokgen([[x - 40, y - h + 6], [x + w + 40, y - h + 6], [x + w - 20, y - h - 130], [x + 20, y - h - 130]]), '#a8442e', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#5a2016', 0.5); c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 40, y - h - i * 22); c.lineTo(x + w + 40, y - h - i * 22); c.stroke(); } } });
  for (let i = 0; i < 3; i++) { const wx = x + 60 + i * (w - 160) / 2.4; if (Math.abs(wx + 60 - (x + w / 2)) < 90) continue;
    sekil(ctx, yuvarlakDik(wx, y - h + 90, 120, 140, 4), '#7f93a6', { lw: 5, golge: (c) => { c.fillStyle = rgba('#fff', 0.3); c.fill(cokgen([[wx, y - h + 150], [wx + 50, y - h + 90], [wx + 80, y - h + 90], [wx, y - h + 190]])); } });
    cizgi(ctx, [[wx + 60, y - h + 90], [wx + 60, y - h + 230]], 7, '#3d6b9a'); sekil(ctx, yuvarlakDik(wx - 6, y - h + 84, 132, 152, 6), 'rgba(0,0,0,0)', { lw: 7, kontur: '#3d6b9a' }); }
  // kapı + tabela
  sekil(ctx, yuvarlakDik(x + w / 2 - 70, y - 230, 140, 230, 6), '#3d6b9a', { lw: 5 });
  sekil(ctx, yuvarlakDik(x + w / 2 - 210, y - h + 14, 420, 64, 6), '#f4f1ea', { lw: 4 });
  ctx.fillStyle = '#2b2b2b'; ctx.font = 'bold 30px Sans2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KARAKAYA KÖYÜ İLKOKULU', x + w / 2, y - h + 47);
  // bayrak direği
  if (o.direk !== false) { uzuv(ctx, [[x + w + 120, y], [x + w + 120, y - h - 300]], 10, '#c9ccd2', 3); M.bayrak(ctx, x + w + 126, y - h - 296, 150, 100, t); }
}

// ===== önbellekli bulanık arka planlar =====
const koyBulanik = () => O.onbellek('koyB', (c) => { koyManzara(c, 2, {}); }, W, H, 9);
const dagBulanik = () => O.onbellek('dagB', (c) => {
  gokIkindi(c, 0, 0, W, H);
  M.dag(c, 760, 1500, 700, 1250);
  M.tepe(c, 1450, '#8c8164', 60, 33, -200, 1300);
  for (let i = 0; i < 4; i++) M.kavak(c, 80 + i * 300, 1600, 420, '#d0a03a', 0);
  c.fillStyle = '#a48e6c'; c.fillRect(0, 1560, W, 400);
}, W, H, 6);

// ================= çekimler =================
const S = {};

// 1 — Elif dolmuşta, pencereden bakıyor
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.0 }, { x: 600, y: 880, z: 1.08 }, { el: 0.6 });
  ctx.translate(0, Math.sin(s.t * 23) * 1.6 + Math.sin(s.t * 7) * 1.2);
  dolmusIci(ctx, s);
  O.kisi(ctx, 'ELIF', 815, 860, 1.45, { t: s.t, bacak: false, don: -0.5, bakis: [-0.9, -0.05], goz: s.goz('ELIF'), kolL: 'cep', kolR: 'cep', ifade: { kas: -0.15 } });
  // pencereden gelen kayan ışık
  const f = (s.t * 0.9) % 1; isik(ctx, 700 + f * 200, 820, 420, '#fff1d0', 0.12, 'screen');
  onKoltuk(ctx, 470, 1520, 640);
};

// 2 — telefon: konum bulunamadı
function haritaEkran(u) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = '#ece6d8'; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.translate(x, y);
    // yeşil alanlar, dere
    ctx.fillStyle = '#cfdcb8'; ctx.fill(egri([[-20, h * 0.15], [w * 0.4, h * 0.1], [w * 0.5, h * 0.35], [w * 0.1, h * 0.45], [-20, h * 0.4]]));
    ctx.fill(egri([[w * 0.6, h * 0.55], [w + 20, h * 0.5], [w + 20, h * 0.85], [w * 0.7, h * 0.8]]));
    ctx.strokeStyle = '#a9c9e6'; ctx.lineWidth = 14; ctx.stroke(egri([[-20, h * 0.7], [w * 0.3, h * 0.62], [w * 0.55, h * 0.72], [w + 20, h * 0.66]], false));
    // yollar: biri aniden kesiliyor
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.stroke(egri([[-20, h * 0.9], [w * 0.25, h * 0.78], [w * 0.4, h * 0.6], [w * 0.48, h * 0.5]], false));
    ctx.stroke(egri([[w * 0.1, -20], [w * 0.2, h * 0.3], [w * 0.15, h * 0.55]], false));
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 12; ctx.stroke(egri([[-20, h * 0.9], [w * 0.25, h * 0.78], [w * 0.4, h * 0.6], [w * 0.48, h * 0.5]], false));
    ctx.setLineDash([10, 14]); ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 6; ctx.stroke(egri([[w * 0.48, h * 0.5], [w * 0.52, h * 0.42], [w * 0.5, h * 0.33]], false)); ctx.setLineDash([]);
    // gri pin + dönen halka
    const px = w * 0.5, py = h * 0.33;
    const nab = (u * 1.4) % 1;
    ctx.strokeStyle = `rgba(120,120,120,${1 - nab})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py, 20 + nab * 70, 0, 7); ctx.stroke();
    sekil(ctx, egri([[px, py + 46], [px - 30, py - 4], [px - 26, py - 36], [px, py - 50], [px + 26, py - 36], [px + 30, py - 4]]), '#8d8d8d', { lw: 4, kontur: '#555' });
    ctx.fillStyle = '#fff'; ctx.font = 'bold 40px Sans2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', px, py - 14);
    // arama çubuğu
    sekil(ctx, yuvarlakDik(w * 0.06, h * 0.075, w * 0.88, h * 0.065, 30), '#fff', { lw: 2, kontur: '#ccc' });
    ctx.fillStyle = '#333'; ctx.font = `bold ${w * 0.05}px Sans2`; ctx.textAlign = 'left'; ctx.fillText('Karakaya Köyü', w * 0.15, h * 0.108);
    ctx.strokeStyle = '#777'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(w * 0.105, h * 0.104, 10, 0, 7); ctx.stroke();
    // alt kart
    const g = cikis(kis((u - 0.35) / 0.35));
    const ky = h * 0.74 + (1 - g) * h * 0.3;
    sekil(ctx, yuvarlakDik(w * 0.05, ky, w * 0.9, h * 0.2, 26), '#ffffff', { lw: 2, kontur: '#ddd' });
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(w * 0.16, ky + h * 0.07, 24, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 34px Sans2'; ctx.textAlign = 'center'; ctx.fillText('!', w * 0.16, ky + h * 0.072);
    ctx.fillStyle = '#222'; ctx.font = `bold ${w * 0.062}px Sans2`; ctx.textAlign = 'left'; ctx.fillText('Konum bulunamadı', w * 0.25, ky + h * 0.07);
    ctx.fillStyle = '#777'; ctx.font = `${w * 0.045}px Sans2`; ctx.fillText('İnternet bağlantınızı kontrol edin', w * 0.25, ky + h * 0.13);
    ctx.restore();
    ctx.fillStyle = rgba('#ece6d8', 0.9); ctx.fillRect(x, y, w, h * 0.05);
    durumCubuguYaz(ctx, x, y, w, u);
  };
}
function durumCubuguYaz(ctx, x, y, w, u) {
  const n = u < 0.9 ? 1 : (Math.floor(u * 3) % 2 ? 1 : 0);
  O.durumCubugu(ctx, x, y, w, n, false, '15:47');
}
const dolmusBulanik = () => O.onbellek('dolmusB', (c) => { dolmusIci(c, { u: 1, t: 1 }, {}); }, W, H, 16);
S[2] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.06 }, { el: 1.2 });
  ctx.drawImage(dolmusBulanik(), -200, -300, W * 1.4, H * 1.4);
  ctx.translate(0, Math.sin(s.t * 23) * 2);
  const ten = '#f6d5bd';
  O.el(ctx, 600, 1420, 2.4, -0.1, ten, '#8e2f3a', { basparmak: false });
  O.telefon(ctx, 540, 800, 530, 1060, haritaEkran(s.u), { rot: -0.06 });
  // parmak uçları sağ kenarda, başparmak solda
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(770 + i * 4, 1010 + i * 92, 70, 66, 30), ten, { lw: 4.5 });
  sekil(ctx, egri([[270, 1420], [258, 1290], [292, 1200], [340, 1210], [342, 1320], [330, 1420]], true, 0.5), ten, { lw: 4.5 });
};

// 3 — dolmuş tabelanın yanında durur
S[3] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 560, y: 990, z: 1.03 });
  yolManzara(ctx, s);
  const g = cikis(kis(s.u / 1.1));
  const x = lerp(-260, 400, g);
  const hiz = 1 - g;
  // toz bulutu
  for (let i = 0; i < 7; i++) { const f = kis((s.u - 0.2 - i * 0.05) / 1.8); if (f <= 0 || f >= 1) continue; ctx.fillStyle = `rgba(200,185,160,${0.45 * (1 - f)})`; ctx.beginPath(); ctx.arc(x - 300 - i * 30 + f * 60, 1600 - f * 80 - i * 6, 40 + f * 90, 0, 7); ctx.fill(); }
  M.dolmus(ctx, x, 1640, 0.9, { t: s.t, hareket: hiz > 0.05, sofor: true, tekerAci: g * 18 });
  ctx.fillStyle = rgba('#000', 0.18); ctx.beginPath(); ctx.ellipse(x, 1645, 320, 22, 0, 0, 7); ctx.fill();
};

// 4 — Elif şaşkın (yakın)
S[4] = (ctx, s) => {
  O.kamera(ctx, s, { x: 790, y: 900, z: 1.45 }, { x: 800, y: 890, z: 1.52 }, { el: 0.8 });
  dolmusIci(ctx, s, { ofs: 8 });
  O.kisi(ctx, 'ELIF', 815, 860, 1.45, { t: s.t, bacak: false, don: 0.35, bakis: [0.85, -0.1], goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), kolL: 'cep', kolR: 'cep', ifade: { kasKalk: 0.7, kas: -0.2 } });
  onKoltuk(ctx, 470, 1520, 640);
};

// 5 — şoför direksiyonda, dağa bakıyor
S[5] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 940, z: 1.0 }, { x: 540, y: 920, z: 1.06 }, { el: 0.6 });
  ctx.translate(0, Math.sin(s.t * 21) * 1.2);
  // iç: sol yan, sağ ön cam
  ctx.fillStyle = '#8f8270'; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save(); const cam = egri([[480, 240], [1200, 200], [1200, 1180], [520, 1160]], true, 0.08); ctx.clip(cam);
  gokIkindi(ctx, 400, 150, 900, 1100);
  M.dag(ctx, 860, 1150, 420, 760);
  M.tepe(ctx, 1140, '#968a66', 40, 9, 400, 1300);
  ctx.fillStyle = '#a19583'; ctx.fill(cokgen([[700, 1180], [820, 1120], [860, 1120], [1100, 1180]]));
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(cokgen([[480, 600], [900, 200], [1000, 200], [480, 760]]));
  ctx.restore();
  sekil(ctx, cam, 'rgba(0,0,0,0)', { lw: 30, kontur: '#3a3633' });
  // gösterge paneli
  sekil(ctx, egri([[-200, 1250], [600, 1150], [1300, 1180], [1300, 2200], [-200, 2200]], true, 0.2), '#34302d', { lw: 5, golge: (c) => { c.fillStyle = rgba('#fff', 0.06); c.fillRect(-200, 1160, 1600, 40); } });
  // şoför
  O.kisi(ctx, 'SOFOR', 380, 800, 1.38, { t: s.t, bacak: false, don: 0.5, bakis: [0.9, -0.25], goz: s.goz('SOFOR'), agiz: s.agiz('SOFOR'), kolL: [20, -60], kolR: [30, -95], ifade: { kas: 0.35 } });
  // direksiyon
  ctx.save(); ctx.translate(430, 1540); ctx.scale(1, 0.42);
  ctx.lineWidth = 46; ctx.strokeStyle = '#1c1b1d'; ctx.beginPath(); ctx.arc(0, 0, 330, 0, 7); ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = '#3a3a3e'; ctx.beginPath(); ctx.arc(0, -8, 330, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
  // dikiz aynası + tespih
  sekil(ctx, yuvarlakDik(700, 150, 300, 90, 30), '#2a2a2c', { lw: 5, golge: (c) => { c.fillStyle = '#6f7d8e'; c.fillRect(715, 165, 270, 60); } });
  O.tespih(ctx, 820, 240, 170, Math.sin(s.t * 2.2) * 0.13 + Math.sin(s.t * 21) * 0.01, s.t);
};

// 6 — Elif yolda yalnız, dolmuş gider; geri çekilen kamera dağı açar
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 610, y: 1240, z: 1.65 }, { x: 545, y: 990, z: 1.0 }, { ease: ioCubic, bas: 0.2 });
  yolManzara(ctx, s);
  // kargalar
  for (let i = 0; i < 4; i++) { const f = (s.u - 0.8 - i * 0.18); if (f < 0) continue; O.karga(ctx, 1250 - f * 420 - i * 80, 330 + i * 60 + Math.sin(f * 2 + i) * 20, 1.6 - i * 0.18, s.t * 9 + i); }
  // dolmuş uzaklaşır (sola)
  const g = C.giris(kis((s.u - 0.3) / 2.6));
  const dx = lerp(330, -900, g);
  M.dolmus(ctx, dx, 1630, 0.88, { t: s.t, hareket: true, ayna: true, tekerAci: -s.t * 8 });
  for (let i = 0; i < 5; i++) { const f = kis((s.u - 0.3 - i * 0.12) / 1.6); if (f <= 0 || f >= 1) continue; ctx.fillStyle = `rgba(200,185,160,${0.4 * (1 - f)})`; ctx.beginPath(); ctx.arc(dx + 320 + i * 20, 1600 - f * 70, 40 + f * 80, 0, 7); ctx.fill(); }
  O.bavul(ctx, 770, 1652, 0.5);
  O.kisi(ctx, 'ELIF', 610, 1652 + Kr_basY('ELIF') * 0.62, 0.62, { t: s.t, goz: s.goz('ELIF'), bakis: [-0.5, -0.2], don: -0.15, kolL: 'yan', kolR: [10, -12], ifade: { kas: -0.4 } });
};
function Kr_basY(ad) { const Kr = require('./karakter'); return Kr.TIP[Kr.K[ad].tip].basY; }

// 7 — köy, çocuklar koşarak evlerine girer
S[7] = (ctx, s) => {
  O.kamera(ctx, s, { x: 600, y: 1000, z: 1.0 }, { x: 760, y: 980, z: 1.04 }, { ease: yumusak });
  koyManzara(ctx, s.t, { kapiAcik: { 2: 0.9 } });
  const kapiX = 840 + 390 * 0.22 + 55, kapiY = 1335;
  for (const [ad, gec, dx] of [['COCUK_A', 0, -110], ['COCUK_C', 0.25, 120]]) {
    const k = C.giris(kis((s.u - gec) / 1.9)) * 0.55 + kis((s.u - gec) / 1.9) * 0.45;
    if (k >= 1) continue;
    const x = lerp(560 + dx, kapiX, k), ay = lerp(1830, kapiY, k), sc = lerp(0.62, 0.24, k);
    ctx.save(); ctx.globalAlpha = kis((1 - k) / 0.08);
    O.kisi(ctx, ad, x, ay + Kr_basY(ad) * sc, sc, { t: s.t, yon: 'arka', yuru: s.t * 15 + dx, kolL: [30 + Math.sin(s.t * 15 + dx) * 25, -60], kolR: [30 - Math.sin(s.t * 15 + dx) * 25, -60] });
    ctx.restore();
  }
};
function Kr_basYFeet(ad, ayak, s) { return ayak + Kr_basY(ad) * s; }

// 8 — kadın kapıyı kapatır, üç sürgü
S[8] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 1020, z: 1.05 });
  gokIkindi(ctx, -300, -300, 1700, 900);
  M.tasEv(ctx, -150, 2100, 1380, 1880, { kapi: false, pencere: false, baca: false });
  const fx = 320, fy = 1720, fw = 440, fh = 1000;
  sekil(ctx, yuvarlakDik(fx - 34, fy - fh - 40, fw + 68, fh + 40, 6), '#4a3426', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(fx, fy - fh, fw, fh); ctx.clip();
  ctx.fillStyle = '#1a1210'; ctx.fillRect(fx, fy - fh, fw, fh);
  isik(ctx, fx + fw * 0.7, fy - fh * 0.6, 500, '#ffb35a', 0.18);
  const kapan = cikis(kis((s.u - 0.25) / 0.5));
  O.kisi(ctx, 'KADIN', fx + fw * 0.55 - kapan * 30, 1000, 1.05, { t: s.t, bacak: false, goz: s.goz('KADIN'), bakis: [-0.3, 0], ifade: { kas: -0.5 }, kolL: 'kapi', kolR: 'yan' });
  ctx.restore();
  // kapı kanadı
  const ac = 0.82 * (1 - kapan);
  const sars = [0.9, 1.25, 1.6].reduce((a, t0) => a + (s.u > t0 ? Math.sin((s.u - t0) * 70) * 6 * Math.exp(-(s.u - t0) * 14) : 0), 0) + (s.u > 0.75 ? Math.sin((s.u - 0.75) * 60) * 3 * Math.exp(-(s.u - 0.75) * 12) : 0);
  const kw = fw * (1 - ac);
  if (kw > 3) {
    sekil(ctx, yuvarlakDik(fx + sars, fy - fh, kw, fh, 4), '#7a5236', { lw: 5, golge: (c) => {
      c.strokeStyle = rgba('#2a1a12', 0.5); c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(fx + sars + kw * i / 4, fy - fh); c.lineTo(fx + sars + kw * i / 4, fy); c.stroke(); }
      c.fillStyle = rgba('#000', 0.15); c.fillRect(fx, fy - fh, kw, 20);
    } });
    // üç demir sürgü yuvası
    [0.22, 0.5, 0.78].forEach((f, i) => {
      const t0 = [0.9, 1.25, 1.6][i], z = s.u > t0 ? Math.exp(-(s.u - t0) * 10) : 0;
      const yy = fy - fh * (1 - f);
      sekil(ctx, yuvarlakDik(fx + sars + kw - 150, yy - 18, 150, 36, 6), '#3d3b3c', { lw: 4 });
      sekil(ctx, elips(fx + sars + kw - 130, yy, 10, 10), '#6a6a6a', { lw: 3 });
      if (z > 0) isik(ctx, fx + sars + kw - 70, yy, 90, '#ffffff', 0.25 * z);
    });
  }
  // toz
  for (const t0 of [0.75, 0.9, 1.25, 1.6]) { const f = s.u - t0; if (f < 0 || f > 1.2) continue; const r = tohum(Math.round(t0 * 100)); ctx.fillStyle = `rgba(220,200,170,${0.6 * (1 - f / 1.2)})`; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(fx + r() * fw, fy - fh - 10 + f * f * 500 * (0.5 + r()), 3 + r() * 3, 0, 7); ctx.fill(); } }
};

// 9 — muhtar karşılar
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 540, y: 920, z: 1.05 });
  ctx.drawImage(koyBulanik(), -380, -260, W * 1.6, H * 1.4);
  const salla = s.u < 1.5;
  O.kisi(ctx, 'MUHTAR', 560, 760, 1.25, { t: s.t, bacak: false, goz: s.goz('MUHTAR'), agiz: s.agiz('MUHTAR'), bakis: [-0.25, 0], don: -0.15, ifade: { gulus: 0.55, yanak: 0.1 }, kolL: salla ? 'salla' : 'yan2', kolR: 'tut',
    sonEl: (c, eL, eR) => O.tespih(c, eR[0], eR[1] + 10, 120, Math.sin(s.t * 2) * 0.1, s.t) });
};

// 10 — Elif ve muhtar yürür, arkada okul
S[10] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.08 }, { x: 540, y: 990, z: 1.0 });
  gokIkindi(ctx, -300, -300, 1700, 1500);
  M.dag(ctx, 250, 1000, 520, 700);
  M.tepe(ctx, 1080, '#8c8164', 50, 41, -400, 1600);
  okul(ctx, 120, 1180, 760, 360, s.t);
  ctx.fillStyle = '#b39f78'; ctx.fillRect(-300, 1180, 1700, 900);
  ctx.fillStyle = '#c4b08a'; ctx.fill(egri([[300, 1180], [700, 1180], [1300, 2000], [-300, 2000]], true, 0.1));
  const sc = lerp(0.86, 0.96, s.p), fy = lerp(1700, 1760, s.p);
  O.kisi(ctx, 'MUHTAR', 380, fy + Kr_basY('MUHTAR') * sc, sc, { t: s.t, yuru: s.t * 6, goz: s.goz('MUHTAR'), agiz: s.agiz('MUHTAR'), bakis: [0.5, 0], don: 0.25, ifade: { gulus: 0.35 }, kolL: s.u > 0.6 && s.u < 2.2 ? 'isaret' : 'yan', kolR: 'tut' });
  O.kisi(ctx, 'ELIF', 720, fy + Kr_basY('ELIF') * sc, sc, { t: s.t, yuru: s.t * 6 + 1.3, goz: s.goz('ELIF'), bakis: [-0.6, 0], don: -0.3, ifade: { gulus: 0.3 }, kolL: 'yan', kolR: [8, -20] });
  O.bavul(ctx, 860, fy, 0.46 * sc / 0.9);
};

// 11, 12 — muhtar ciddi (yakın), arkada dağ
function muhtarYakin(ctx, s, o) {
  ctx.drawImage(dagBulanik(), -100, -150, W * 1.2, H * 1.2);
  if (o.karart) O.karartma(ctx, o.karart);
  O.kisi(ctx, 'MUHTAR', 520, 820, 1.85, { t: s.t, bacak: false, goz: s.goz('MUHTAR'), agiz: s.agiz('MUHTAR'), bakis: o.bakis || [-0.15, 0], don: o.don || -0.1, ifade: { kas: o.kas || 0.45 }, kolL: 'yan', kolR: 'yan', ruzgar: o.ruzgar || 0 });
}
S[11] = (ctx, s) => { O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 535, y: 930, z: 1.06 }); muhtarYakin(ctx, s, {}); };
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 535, y: 930, z: 1.08 }, { x: 525, y: 860, z: 1.32 }, { ease: yumusak });
  muhtarYakin(ctx, s, { karart: 0.1 + 0.12 * s.p, kas: 0.7, ruzgar: 0.2 });
};

// 13 — Elif yarım gülümseme
S[13] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 545, y: 925, z: 1.05 });
  ctx.drawImage(koyBulanik(), -700, -320, W * 1.7, H * 1.45);
  O.kisi(ctx, 'ELIF', 540, 820, 1.85, { t: s.t, bacak: false, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [0.45, 0], don: 0.2, ifade: { gulus: 0.35, kasKalk: 0.35 }, kolL: 'yan', kolR: 'yan' });
};

// 14 — muhtar dağa bakar, tespih durur
S[14] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 560, y: 960, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(dagBulanik(), -420, -150, W * 1.45, H * 1.2);
  O.karartma(ctx, 0.12);
  const dur = kis((s.u - 1.9) / 0.6), har = 1 - dur;
  O.kisi(ctx, 'MUHTAR', 400, 820, 1.7, { t: s.t, bacak: false, goz: s.goz('MUHTAR'), agiz: s.agiz('MUHTAR'), bakis: [0.95, -0.35], don: 0.55, ifade: { kas: 0.6 }, kolL: 'yan', kolR: 'tut',
    sonEl: (c, eL, eR) => O.tespih(c, eR[0], eR[1] + 10, 130, Math.sin(s.t * 2) * 0.08 * har, s.t * har + 2.0 * dur, '#7a2f22', har) });
};

module.exports = S;
module.exports._yardim = { gokIkindi, koyManzara, okul, yolManzara, Kr_basY };
