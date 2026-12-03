// KIŞ GELİNCE — Çekim 26–43: Baran'ın evi, geçmiş (anı), lojman
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
const Kr = require('./karakter');
const KT = require('./katman');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, giris, ioCubic, yumusak } = C;
const SS = require('./s_sinif')._yardim;

// ---------- dış manzara pencereden ----------
function aksamManzara(c, x, y, w, h, t, o = {}) {
  M.gok(c, x, y, w, h, o.gece ? 'gece' : 'aksam', t);
  M.dag(c, x + w * 0.5, y + h * 0.92, w * 0.62, h * 0.78, { gece: true });
  c.fillStyle = o.gece ? '#1a1f2c' : '#2a2a38'; c.fillRect(x, y + h * 0.9, w, h * 0.12);
  if (o.isik !== false) M.fenerIsigi(c, x + w * 0.53, y + h * 0.17, o.isikGuc || 0.6, t);
  if (o.kar) M.kar(c, x, y, w, h, t, o.kar, 90, 3, 1.2);
}

// ---------- Baran'ın evi ----------
function evIci(ctx, t, o = {}) {
  const gece = !!o.gece;
  ctx.fillStyle = gece ? '#5a5a66' : '#d9cdb5'; ctx.fillRect(-400, -400, 1900, 2800);
  M.duvar(ctx, -400, -400, 1900, 1900, gece ? '#5a5a66' : '#d9cdb5', { lekeli: true });
  // tavan kirişleri
  for (let i = 0; i < 6; i++) sekil(ctx, yuvarlakDik(-400, -60 + i * 0, 1900, 70, 4), gece ? '#2e2622' : '#5a3e2a', { lw: 4 });
  for (let i = 0; i < 6; i++) sekil(ctx, yuvarlakDik(-300 + i * 300, -200, 50, 200, 4), gece ? '#2e2622' : '#5a3e2a', { lw: 4 });
  // pencere
  if (o.pencere !== false) {
    const [px, py, pw, ph] = o.pencereKutu || [620, 420, 360, 470];
    M.pencere(ctx, px, py, pw, ph, (c, x, y, w, h) => aksamManzara(c, x, y, w, h, t, { gece, isik: o.isik, kar: o.kar, isikGuc: o.isikGuc }), { bugu: 0.3, cerceve: '#4a3426' });
    if (o.perdeler !== false) { M.perde(ctx, px - 60, py - 30, 120, ph + 80, '#b8684a', 0.75, 1, t); M.perde(ctx, px + pw - 60, py - 30, 120, ph + 80, '#b8684a', 0.75, -1, t); }
  }
  // raf + çerçeveli fotoğraf
  if (o.raf !== false) {
    sekil(ctx, yuvarlakDik(40, 760, 420, 26, 4), '#6b4a32', { lw: 4 });
    M.cerceveliFoto(ctx, 120, 560, 160, 200, fotoIcerik, { cerceve: '#5a3e2a', pad: 12 });
    sekil(ctx, egri([[340, 760], [330, 700], [350, 650], [380, 650], [400, 700], [390, 760]]), '#3d6b9a', { lw: 4 });
  }
  M.zemin(ctx, -400, 1450, 1900, 900, gece ? '#3a2e26' : '#7a5a3e');
  if (o.kilim !== false) M.kilim(ctx, -60, 1560, 1200, 300);
}
function fotoIcerik(c, x, y, w, h) {
  c.fillStyle = dogrusalGrad(c, 0, y, 0, y + h, [[0, '#9fc3e0'], [0.6, '#d8e6c8'], [1, '#b7c77a']]); c.fillRect(x, y, w, h);
  c.fillStyle = '#7f9a5a'; c.fill(egri([[x - 10, y + h * 0.62], [x + w * 0.3, y + h * 0.55], [x + w * 0.7, y + h * 0.6], [x + w + 10, y + h * 0.55], [x + w + 10, y + h + 10], [x - 10, y + h + 10]]));
  c.save(); c.translate(x, y); c.scale(w / 600, h / 750);
  O.kisi(c, 'DILAN', 210, 360, 0.9, { t: 1, nefes: false, bacak: false, ifade: { gulus: 0.8 }, agiz: 0.4, kolL: 'yan', kolR: [-20, -120] });
  O.kisi(c, 'BARAN', 400, 450, 0.82, { t: 1, nefes: false, bacak: false, ifade: { gulus: 0.7 }, agiz: 0.3, atkiYok: true, kolL: 'yan', kolR: 'yan' });
  c.restore();
}

function oturanNine(ctx, s, x, basY, sc, o = {}) {
  const fy = basY + 798 * sc;
  ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, 2200, basY + 560 * sc + 500); ctx.clip();
  O.kisi(ctx, 'NINE', x, basY, sc, { t: s.t, bacak: false, goz: s.goz('NINE', o.goz == null ? 1 : o.goz), agiz: s.agiz('NINE'), kolL: 'orgu', kolR: 'orgu', ifade: o.ifade || { kas: 0.3 }, bakis: o.bakis || [0.2, 0.5], don: o.don || 0,
    sonEl: (c, eL, eR) => { // şişler
      const orta = [(eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 + 20], k = Math.sin(s.t * 6) * 6;
      cizgi(c, [[eL[0] - 30, eL[1] - 60 + k], [eR[0] + 20, eR[1] + 40]], 6, '#c9c9c9'); cizgi(c, [[eR[0] + 30, eR[1] - 60 - k], [eL[0] - 20, eL[1] + 40]], 6, '#c9c9c9');
      sekil(c, egri([[orta[0] - 50, orta[1]], [orta[0] + 50, orta[1]], [orta[0] + 40, orta[1] + 70], [orta[0] - 40, orta[1] + 70]]), '#c0392b', { lw: 3 });
    } });
  ctx.restore();
  // minder + etek yayılımı
  const my = basY + 560 * sc;
  sekil(ctx, egri([[x - 260 * sc, my + 60 * sc], [x - 200 * sc, my - 20 * sc], [x + 200 * sc, my - 20 * sc], [x + 260 * sc, my + 60 * sc], [x + 200 * sc, my + 140 * sc], [x - 200 * sc, my + 140 * sc]]), '#7a2f3a', { lw: 5, golge: (c) => { c.fillStyle = '#e8b4b8'; const r = tohum(4); for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(x + (r() - 0.5) * 480 * sc, my + r() * 140 * sc, 5 * sc, 0, 7); c.fill(); } } });
  sekil(ctx, yuvarlakDik(x - 300 * sc, my + 120 * sc, 600 * sc, 110 * sc, 30 * sc), '#3f5a7a', { lw: 5 });
  // yün yumağı
  sekil(ctx, elips(x + 320 * sc, my + 190 * sc, 44 * sc, 40 * sc), '#c0392b', { lw: 4, golge: (c) => { c.strokeStyle = rgba('#7a1f18', 0.6); c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + 320 * sc, my + 190 * sc, (12 + i * 8) * sc, i, i + 2.4); c.stroke(); } } });
}

const evB = () => O.onbellek('evB', (c) => { evIci(c, 2, {}); }, W, H, 10);
const evGeceB = () => O.onbellek('evGeceB', (c) => { evIci(c, 2, { gece: true, perdeler: false }); }, W, H, 10);

const S = {};

// 26 — nine örgü örüyor, Baran pencerede
S[26] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 560, y: 980, z: 1.05 });
  evIci(ctx, s.t, { isikGuc: 0.45 });
  M.soba(ctx, 470, 1520, 0.75, s.t, true); uzuv(ctx, [[470, 1520 - 900 * 0.75], [470, -300]], 34, '#3a3a3e', 4);
  O.kisi(ctx, 'BARAN', 800, 1560 - 594 * 0.85, 0.85, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan' });
  oturanNine(ctx, s, 190, 1000, 0.92, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.4 } });
  O.sicakIsik(ctx, 470, 1380, 700, 0.12);
};

// 27 — Baran perdeyi çeker, dağda ışık
S[27] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 860, z: 1.0 }, { x: 560, y: 820, z: 1.1 }, { ease: yumusak });
  ctx.fillStyle = '#d9cdb5'; ctx.fillRect(-200, -200, 1500, 2400);
  M.duvar(ctx, -200, -200, 1500, 2400, '#d9cdb5', { lekeli: true });
  M.pencere(ctx, 140, 300, 800, 1000, (c, x, y, w, h) => aksamManzara(c, x, y, w, h, s.t, { isikGuc: 1.2 }), { bugu: 0.35, cerceve: '#4a3426' });
  const ac = lerp(1, 0.55, ioCubic(kis((s.u - 0.15) / 1.3)));
  M.perde(ctx, 400, 240, 620, 1120, '#b8684a', ac, -1, s.t);
  M.perde(ctx, 60, 240, 300, 1120, '#b8684a', 1, 1, s.t);
  const x0 = 1020 - 620 * (1 - ac * 0.7);
  O.el(ctx, x0 - 6, 900, 0.9, -0.2, '#f0cfb6', '#2f3d63');
  // Baran'ın başı (arkadan, alt köşe)
  O.kisi(ctx, 'BARAN', 820, 1520, 1.6, { t: s.t, yon: 'arka', sadeceBas: true });
  O.sicakIsik(ctx, 1000, 1700, 600, 0.12);
};

// 28 — çerçeveli fotoğrafa yaklaşma
S[28] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 880, z: 1.32 }, { ease: yumusak, el: 0.4 });
  ctx.drawImage(evB(), -400, -300, W * 1.7, H * 1.3);
  O.karartma(ctx, 0.15);
  sekil(ctx, yuvarlakDik(-100, 1290, 1280, 50, 6), '#6b4a32', { lw: 5 });
  sekil(ctx, yuvarlakDik(-100, 1338, 1280, 600, 0), '#4a3426', { kontur: false });
  M.cerceveliFoto(ctx, 270, 600, 540, 690, fotoIcerik, { cerceve: '#5a3e2a', pad: 30, egim: -0.02 });
  // gaz lambası
  sekil(ctx, egri([[870, 1290], [850, 1220], [880, 1160], [940, 1160], [970, 1220], [950, 1290]]), '#a98a4a', { lw: 4 });
  sekil(ctx, egri([[880, 1160], [870, 1060], [895, 990], [925, 990], [950, 1060], [940, 1160]]), 'rgba(240,235,220,0.5)', { lw: 4 });
  const ti = 0.9 + 0.1 * Math.sin(s.t * 11);
  sekil(ctx, egri([[910, 1110], [896, 1080], [910, 1040 - ti * 10], [924, 1080]]), '#ffcf5a', { lw: 2, kontur: '#e08a2a' });
  O.sicakIsik(ctx, 910, 1080, 520, 0.35 * ti);
};

// ---------- geçmiş (anı) ----------
function anı(ctx, g = 1) { KT.anıTonu(ctx, g, 'ani'); }
function geceOda(ctx, s, o = {}) {
  evIci(ctx, s.t, { gece: true, kar: 120, isikGuc: 0.5, perdeler: false, raf: false, kilim: false, pencereKutu: o.pencere || [330, 300, 420, 480] });
}
// 29 — o gece ilk kar: iki kardeş yer yatağında, kapı vurulur
S[29] = (ctx, s) => {
  const vur = [2.2, 2.42, 2.63].reduce((a, t0) => a + (s.u > t0 ? Math.exp(-(s.u - t0) * 25) : 0), 0);
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 1000, z: 1.06 }, { sars: vur * 6 });
  geceOda(ctx, s);
  // yastıklar
  sekil(ctx, yuvarlakDik(230, 930, 280, 150, 50), '#e9e4f0', { lw: 5 }); sekil(ctx, yuvarlakDik(570, 940, 260, 140, 50), '#e9e4f0', { lw: 5 });
  const uyan1 = s.u > 2.32, uyan2 = s.u > 2.52;
  O.kisi(ctx, 'DILAN', 370, 960, 0.95, { t: s.t, sadeceBas: true, goz: uyan1 ? 1 : 0, ifade: uyan1 ? { kasKalk: 0.5 } : { uyku: 1 }, bakis: [-0.5, 0], egim: -0.08 });
  O.kisi(ctx, 'BARAN', 700, 975, 0.9, { t: s.t, sadeceBas: true, goz: uyan2 ? 1 : 0, ifade: uyan2 ? { korku: 0.5 } : { uyku: 1 }, bakis: [-0.6, 0], egim: 0.06 });
  O.yorgan(ctx, [[140, 1080], [500, 1050], [900, 1070], [980, 1300], [1000, 1800], [100, 1800], [110, 1300]], '#b5454a');
  // pencereden ay ışığı
  isik(ctx, 540, 1100, 600, '#9fb8e0', 0.18);
  anı(ctx);
  M.kar(ctx, 0, 0, W, H, s.t, 30, 60, 11, 1.6);
};
// 30 — kapı yakın: altından kar sızar, anne sesi
S[30] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 1080, z: 1.12 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#76768a'; ctx.fillRect(-200, -200, 1500, 2400);
  M.duvar(ctx, -200, -200, 1500, 2400, '#76768a', { lekeli: true });
  const dx = 190, dy = 160, dw = 700, dh = 1640;
  sekil(ctx, yuvarlakDik(dx - 40, dy - 40, dw + 80, dh + 40, 6), '#241c1e', { lw: 5 });
  // kapı altı ışık
  ctx.fillStyle = '#cfe0ff'; ctx.fillRect(dx, dy + dh - 6, dw, 14);
  const golgeX = dx + dw * (0.45 + 0.08 * Math.sin(s.u * 0.8));
  ctx.fillStyle = 'rgba(20,20,30,0.85)'; ctx.fillRect(golgeX - 90, dy + dh - 6, 60, 14); ctx.fillRect(golgeX + 30, dy + dh - 6, 60, 14);
  sekil(ctx, yuvarlakDik(dx, dy, dw, dh - 6, 4), '#6a4c3a', { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#140c08', 0.6); c.lineWidth = 5; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(dx + dw * i / 5, dy); c.lineTo(dx + dw * i / 5, dy + dh); c.stroke(); }
    // kapı altında buz
    c.fillStyle = radyalGrad(c, dx + dw / 2, dy + dh, 10, 420, [[0, 'rgba(220,235,255,0.6)'], [1, 'rgba(220,235,255,0)']]); c.fillRect(dx, dy + dh - 420, dw, 420);
  } });
  // üç sürgü
  [0.22, 0.5, 0.78].forEach((f) => {
    const y = dy + dh * f;
    sekil(ctx, yuvarlakDik(dx + dw - 210, y - 26, 60, 52, 6), '#2e2c2d', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw - 180, y - 12, 230, 24, 10), '#5c5a5c', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw + 20, y - 26, 50, 52, 6), '#2e2c2d', { lw: 4 });
    sekil(ctx, elips(dx + dw - 150, y - 34, 14, 22), '#5c5a5c', { lw: 3 });
  });
  // sızan kar
  const r = tohum(30);
  ctx.fillStyle = 'rgba(240,246,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const bx = dx + r() * dw, hz = 60 + r() * 120, f = ((s.t * 0.5 + r()) % 1);
    ctx.globalAlpha = (1 - f) * 0.9; ctx.beginPath(); ctx.arc(bx + Math.sin(f * 6 + i) * 20, dy + dh + 6 + f * hz, 2 + r() * 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e9eef6'; ctx.fill(egri([[dx - 60, dy + dh + 20], [dx + dw * 0.3, dy + dh + 10], [dx + dw * 0.7, dy + dh + 14], [dx + dw + 60, dy + dh + 24], [dx + dw + 40, dy + dh + 60], [dx - 40, dy + dh + 60]], true, 0.3));
  anı(ctx);
};
// 31 — Dilan doğrulur, sevinçli
S[31] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 530, y: 940, z: 1.06 });
  ctx.drawImage(evGeceB(), -300, -200, W * 1.5, H * 1.25);
  const kalk = cikis(kis(s.u / 0.5));
  O.kisi(ctx, 'DILAN', 520, lerp(980, 820, kalk), 1.45, { t: s.t, bacak: false, goz: s.goz('DILAN'), agiz: s.agiz('DILAN'), bakis: [-0.7, -0.1], don: -0.35, ifade: { gulus: 0.8, kasKalk: 0.6, yanak: 0.2 }, kolL: 'yan', kolR: 'yan' });
  O.yorgan(ctx, [[-100, 1420], [400, 1380], [1200, 1400], [1200, 2000], [-100, 2000]], '#b5454a');
  isik(ctx, 300, 700, 700, '#9fb8e0', 0.15);
  anı(ctx);
};
// 32 — Baran yorganın altında, korkmuş
S[32] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.1 }, { ease: yumusak });
  ctx.drawImage(evGeceB(), -500, -400, W * 1.7, H * 1.4);
  sekil(ctx, yuvarlakDik(150, 700, 780, 380, 120), '#e9e4f0', { lw: 5 });
  O.kisi(ctx, 'BARAN', 540, 920, 1.7, { t: s.t, sadeceBas: true, goz: s.goz('BARAN'), bakis: [-0.75 + Math.sin(s.t * 3) * 0.08, 0], ifade: { korku: 1, kas: -0.7 } });
  O.yorgan(ctx, [[-100, 1060], [300, 1030], [540, 1050], [800, 1030], [1200, 1060], [1200, 2000], [-100, 2000]], '#b5454a');
  for (const x of [380, 690]) sekil(ctx, egri([[x - 46, 1080], [x - 50, 1030], [x - 20, 1010], [x + 20, 1010], [x + 50, 1030], [x + 46, 1080]], true, 0.5), '#f0cfb6', { lw: 4.5 });
  anı(ctx);
};
// 33 — Dilan sürgüleri açar, kapı beyaz ışığa açılır
S[33] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 980, z: 1.1 }, { ease: yumusak });
  ctx.fillStyle = '#4a4a56'; ctx.fillRect(-200, -200, 1500, 2400);
  M.duvar(ctx, -200, -200, 1500, 2400, '#4a4a56', { lekeli: true });
  M.zemin(ctx, -200, 1640, 1500, 600, '#3a2e26');
  const dx = 260, dy = 260, dw = 560, dh = 1400;
  sekil(ctx, yuvarlakDik(dx - 34, dy - 34, dw + 68, dh + 34, 6), '#241c1e', { lw: 5 });
  // açılan kapının ardındaki beyaz
  const ac = ioCubic(kis((s.u - 1.0) / 1.2));
  ctx.fillStyle = '#f4f8ff'; ctx.fillRect(dx, dy, dw, dh);
  const kw = dw * (1 - ac * 0.85);
  sekil(ctx, yuvarlakDik(dx, dy, kw, dh, 4), '#3a2a24', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#140c08', 0.6); c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx + kw * i / 4, dy); c.lineTo(dx + kw * i / 4, dy + dh); c.stroke(); } } });
  // sürgüler kayar
  if (ac < 0.05) [0.22, 0.5, 0.78].forEach((f, i) => {
    const y = dy + dh * f, k = cikis(kis((s.u - [0, 0.35, 0.7][i]) / 0.18));
    sekil(ctx, yuvarlakDik(dx + dw - 200, y - 22, 52, 44, 6), '#2e2c2d', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw - 170 - k * 110, y - 11, 210, 22, 10), '#5c5a5c', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw + 12, y - 22, 44, 44, 6), '#2e2c2d', { lw: 4 });
  });
  // Dilan arkadan
  const rz = kis((s.u - 1.5) / 0.6);
  O.kisi(ctx, 'DILAN', 470, 1700 - 594 * 1.08 * 1.05, 1.05, { t: s.t, yon: 'arka', kolL: 'yan', kolR: s.u < 1.0 ? [70, -40] : 'yan', ruzgar: -rz * (0.6 + 0.3 * Math.sin(s.t * 8)) });
  // ışık taşar + kar savrulur
  if (ac > 0) {
    isik(ctx, dx + dw * 0.6, dy + dh * 0.5, 900, '#ffffff', 0.55 * ac);
    ctx.fillStyle = `rgba(255,255,255,${0.18 * ac})`; ctx.fillRect(-200, -200, 1500, 2400);
    const r = tohum(33); ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 90 * rz; i++) { const f = ((s.t * 0.9 + r()) % 1), a = r() * Math.PI * 2; const d = f * 900; ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.arc(dx + dw * 0.6 + Math.cos(a) * d * 0.6 - f * 200, dy + dh * 0.5 + Math.sin(a) * d * 0.4 + f * 300, 3 + f * 8, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  anı(ctx, 0.85);
};
// 34 — sabah: izler dağa gider, geri dönen yok (yukarı pan)
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1260, z: 1.0 }, { x: 540, y: -120, z: 1.0 }, { bas: 0.5, son: 5.0, ease: ioCubic, el: 0.5 });
  M.gok(ctx, -300, -2400, 1700, 3200, 'sabah', s.t);
  M.dag(ctx, 540, 760, 760, 1880);
  // dağın alt yamaçları karlı
  ctx.fillStyle = 'rgba(238,242,248,0.85)'; ctx.fill(egri([[-300, 760], [-100, 420], [300, 260], [540, 330], [800, 240], [1200, 440], [1400, 760]], true, 0.3));
  ctx.fillStyle = '#eef2f7'; ctx.fillRect(-300, 700, 1700, 1700);
  ctx.fillStyle = 'rgba(170,190,215,0.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-100 + i * 260, 900 + (i % 2) * 300, 300, 40, 0, 0, 7); ctx.fill(); }
  // ayak izleri
  for (let i = 0; i < 46; i++) {
    const f = i / 46, y = lerp(1700, 760, Math.pow(f, 0.75)), x = 540 + Math.sin(f * 7) * 60 * (1 - f) + (i % 2 ? 1 : -1) * 22 * (1 - f * 0.8);
    const sc = 1 - f * 0.85;
    ctx.fillStyle = 'rgba(120,140,170,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, 13 * sc, 22 * sc, (i % 2 ? 0.15 : -0.15), 0, 7); ctx.fill();
  }
  // kapı eşiği
  sekil(ctx, yuvarlakDik(150, 1780, 780, 60, 6), '#7a7066', { lw: 5 });
  sekil(ctx, yuvarlakDik(220, 1840, 640, 400, 0), '#3a2a24', { lw: 5 });
  M.kar(ctx, -300, -2400, 1700, 4400, s.t, 120, 40, 7, 1);
  anı(ctx, 0.7);
  // kırmızı atkı (tonlamadan sonra, rengini korur)
  ctx.save(); ctx.translate(330, 1700); ctx.rotate(-0.2);
  sekil(ctx, egri([[-120, 0], [-40, -30], [60, -10], [140, 20], [120, 50], [20, 30], [-80, 40]], true, 0.4), '#c0392b', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#7a1f18', 0.5); c.lineWidth = 3; for (let i = -4; i < 6; i++) { c.beginPath(); c.moveTo(i * 26, -40); c.lineTo(i * 26 + 10, 60); c.stroke(); } } });
  for (let i = 0; i < 4; i++) cizgi(ctx, [[140 + i * 3, 20 + i * 8], [166 + i * 3, 26 + i * 8]], 4, '#c0392b');
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(0, -10, 50, 10, 0, 0, 7); ctx.fill();
  ctx.restore();
};
// 35 — şimdi: Baran atkıya sarılır, ağlar
S[35] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 920, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(evB(), -100, -150, W * 1.4, H * 1.2);
  O.karartma(ctx, 0.12);
  O.kisi(ctx, 'BARAN', 540, 830, 1.7, { t: s.t, atkiYok: true, goz: s.goz('BARAN', 0.8), bakis: [0, 0.6], egim: 0.05, ifade: { yas: kis(s.u / 1.2), kas: -0.9 }, kolL: 'saril', kolR: 'saril',
    onEl: (c, eL, eR) => {
      const ox = (eL[0] + eR[0]) / 2, oy = (eL[1] + eR[1]) / 2 + 10;
      c.save(); c.translate(ox, oy); c.scale(0.62, 0.62); c.translate(-ox, -oy);
      sekil(c, egri([[ox - 110, oy - 50], [ox, oy - 80], [ox + 110, oy - 50], [ox + 120, oy + 60], [ox, oy + 90], [ox - 120, oy + 60]], true, 0.5), '#c0392b', { lw: 5, golge: (g) => { g.strokeStyle = rgba('#7a1f18', 0.45); g.lineWidth = 4; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(ox + i * 26, oy - 90); g.lineTo(ox + i * 26 + 8, oy + 100); g.stroke(); } } });
      for (let i = 0; i < 5; i++) cizgi(c, [[ox - 40 + i * 18, oy + 88], [ox - 42 + i * 18, oy + 120]], 5, '#c0392b');
      c.restore();
    } });
  O.sicakIsik(ctx, 200, 1600, 800, 0.15);
};

// ---------- lojman ----------
function lojmanIci(ctx, t, o = {}) {
  ctx.fillStyle = '#b9b2a2'; ctx.fillRect(-400, -400, 1900, 2800);
  M.duvar(ctx, -400, -400, 1900, 1900, '#b9b2a2', { desen: true });
  M.pencere(ctx, 700, 380, 300, 420, (c, x, y, w, h) => aksamManzara(c, x, y, w, h, t, { gece: true, isikGuc: 0.35 }), { bugu: 0.25, cerceve: '#5a4a3a' });
  M.perde(ctx, 660, 350, 100, 500, '#7f9a8a', 0.8, 1, t);
  // komodin + lamba
  sekil(ctx, yuvarlakDik(-60, 1180, 240, 400, 6), '#6b4a32', { lw: 5 });
  sekil(ctx, egri([[40, 1180], [30, 1080], [60, 1080], [70, 1180]]), '#c9a14a', { lw: 4 });
  sekil(ctx, cokgen([[-10, 1080], [120, 1080], [90, 980], [20, 980]]), '#efe2c0', { lw: 4 });
  // yatak başlığı
  sekil(ctx, yuvarlakDik(200, 820, 760, 520, 30), '#7a5236', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#3a2618', 0.4); c.lineWidth = 6; c.strokeRect(240, 860, 680, 440); } });
  sekil(ctx, yuvarlakDik(260, 1100, 640, 200, 60), '#efe9df', { lw: 5 });
  M.zemin(ctx, -400, 1560, 1900, 800, '#5e4632');
}
function battaniye(ctx, y) {
  sekil(ctx, egri([[-100, y], [300, y - 30], [700, y - 10], [1200, y - 40], [1200, 2100], [-100, 2100]], true, 0.3), '#4f6f8a', { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#e8dcc0', 0.5); c.lineWidth = 6; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-100 + i * 120, y - 40); c.lineTo(-100 + i * 120 + 60, 2100); c.stroke(); }
  } });
}
const lojB = () => O.onbellek('lojB', (c) => { lojmanIci(c, 2); }, W, H, 12);

// 36 — Elif yatakta telefonla annesiyle konuşur
S[36] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 980, z: 1.0 }, { x: 570, y: 960, z: 1.06 });
  lojmanIci(ctx, s.t);
  O.kisi(ctx, 'ELIF_EV', 580, 900, 1.15, { t: s.t, bacak: false, goz: s.goz('ELIF_EV'), agiz: s.agiz('ELIF'), bakis: [-0.3, 0.1], don: -0.1, ifade: { gulus: 0.35 }, kolL: 'yan', kolR: 'kulak',
    sonEl: (c, eL, eR) => { c.save(); c.translate(eR[0] - 10, eR[1] - 20); c.rotate(0.2); sekil(c, yuvarlakDik(-24, -70, 48, 120, 10), '#1d1f24', { lw: 3 }); c.restore(); } });
  battaniye(ctx, 1380);
  O.gece(ctx, 0.35, '#5a6a9a');
  O.sicakIsik(ctx, 55, 1030, 520, 0.45, '#ffc070');
};
// 37 — ekran: Arama sonlandı
function aramaEkran(u) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#2b3446'], [1, '#141822']]); ctx.fillRect(x, y, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    sekil(ctx, elips(x + w / 2, y + h * 0.26, w * 0.17, w * 0.17), '#8e6a8a', { kontur: false });
    ctx.fillStyle = '#fff'; ctx.font = `bold ${w * 0.15}px Sans2`; ctx.fillText('A', x + w / 2, y + h * 0.265);
    ctx.font = `bold ${w * 0.085}px Sans2`; ctx.fillText('Annem', x + w / 2, y + h * 0.4);
    const bitti = u > 0.15;
    ctx.font = `${w * 0.055}px Sans2`; ctx.fillStyle = bitti ? '#ff5a5a' : '#cfd6e4'; ctx.fillText(bitti ? 'Arama sonlandı' : '04:12', x + w / 2, y + h * 0.45);
    if (u > 0.5) { ctx.fillStyle = '#9aa3b5'; ctx.font = `${w * 0.045}px Sans2`; ctx.fillText('Şebeke yok', x + w / 2, y + h * 0.49); }
    const n = u < 0.15 ? 2 : u < 0.4 ? 1 : 0;
    O.durumCubugu(ctx, x, y, w, n, true, '21:47');
    // tuşlar
    const tus = [['#3a4256', 'Sessiz'], ['#3a4256', 'Tuşlar'], ['#3a4256', 'Hoparlör']];
    tus.forEach(([r, ad], i) => { sekil(ctx, elips(x + w * (0.22 + i * 0.28), y + h * 0.66, w * 0.09, w * 0.09), r, { kontur: false }); ctx.fillStyle = '#cfd6e4'; ctx.font = `${w * 0.038}px Sans2`; ctx.fillText(ad, x + w * (0.22 + i * 0.28), y + h * 0.72); });
    sekil(ctx, elips(x + w / 2, y + h * 0.86, w * 0.11, w * 0.11), bitti ? '#6a2a2a' : '#e04848', { kontur: false });
    ctx.save(); ctx.translate(x + w / 2, y + h * 0.86); ctx.rotate(2.36); ctx.fillStyle = '#fff'; ctx.fill(yuvarlakDik(-w * 0.05, -w * 0.018, w * 0.1, w * 0.036, w * 0.018)); ctx.restore();
  };
}
S[37] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.05 }, { el: 0.8 });
  ctx.drawImage(lojB(), -200, -200, W * 1.4, H * 1.2); O.gece(ctx, 0.6, '#3a4a78');
  const ten = '#f6d5bd';
  O.el(ctx, 600, 1420, 2.4, -0.1, ten, '#eee2cc', { basparmak: false });
  O.telefon(ctx, 540, 800, 530, 1060, aramaEkran(s.u), { rot: -0.05 });
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(770 + i * 4, 1010 + i * 92, 70, 66, 30), ten, { lw: 4.5 });
  sekil(ctx, egri([[270, 1420], [258, 1290], [292, 1200], [340, 1210], [342, 1320], [330, 1420]], true, 0.5), ten, { lw: 4.5 });
  isik(ctx, 540, 800, 700, '#9fb8ff', 0.12);
};
// 38, 42, 43 — telefon ışığında Elif
function elifTelefonda(ctx, s, o) {
  ctx.drawImage(lojB(), -300, -300, W * 1.5, H * 1.3);
  O.kisi(ctx, 'ELIF_EV', 540, 820, 1.7, { t: s.t, bacak: false, goz: s.goz('ELIF_EV', o.goz == null ? 1 : o.goz), bakis: o.bakis || [0, 0.85], don: o.don || 0, egim: o.egim || 0.03, ifade: o.ifade, kolL: [-4, -100], kolR: [-4, -100],
    onEl: (c, eL, eR) => { const ox = (eL[0] + eR[0]) / 2, oy = (eL[1] + eR[1]) / 2 + 20; c.save(); c.translate(ox, oy); c.rotate(0.05); sekil(c, yuvarlakDik(-80, -130, 160, 250, 22), '#1d1f24', { lw: 4 }); c.fillStyle = '#3a3f4a'; c.beginPath(); c.arc(-40, -95, 14, 0, 7); c.fill(); c.restore(); } });
  battaniye(ctx, 1590); // yatakta oturuyor (36 ile aynı battaniye): gövde havada kalmasın
  O.gece(ctx, 0.62, '#2a3560');
  // telefon ışığı yüze vurur
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = radyalGrad(ctx, 540, 1150, 40, 820, [[0, 'rgba(170,200,255,0.42)'], [0.45, 'rgba(120,150,220,0.2)'], [1, 'rgba(120,150,220,0)']]); ctx.fillRect(-300, 300, 1700, 1600);
  ctx.restore();
}
S[38] = (ctx, s) => { O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 540, y: 930, z: 1.04 }); elifTelefonda(ctx, s, { ifade: { gulus: 0.45, yanak: 0.1 } }); };
// 39 — galeri: fotoğrafa yakınlaş, Baran'ın yüzü buz tutmuş
function galeriEkran(u) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
    const fh = w * 1350 / 1080, fy = y + (h - fh) / 2;
    const z = lerp(1, 3.1, ioCubic(kis((u - 0.15) / 1.0)));
    const hx = x + w * 830 / 1080, hy = fy + fh * 790 / 1350; // Baran'ın yüzü
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(lerp(hx, x + w / 2, kis((z - 1) / 2.1)), lerp(hy, y + h * 0.45, kis((z - 1) / 2.1))); ctx.scale(z, z); ctx.translate(-hx, -hy);
    O.sinifFotografi(ctx, x, fy, w, fh, 'yeni', { gulus: 0.65, buz: 2, buzG: kis((u - 0.8) / 0.7) });
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y, w, h * 0.09);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${w * 0.045}px Sans2`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('3 Kasım 12:20', x + w / 2, y + h * 0.07);
    O.durumCubugu(ctx, x, y, w, 0, true, '21:49');
  };
}
S[39] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.06 }, { el: 0.7 });
  ctx.fillStyle = '#0d0f16'; ctx.fillRect(-200, -200, 1500, 2400);
  O.telefon(ctx, 540, 860, 760, 1500, galeriEkran(s.u), { rot: 0 });
  const ten = '#f6d5bd';
  for (const [x, a] of [[170, 0.2], [910, -0.2]]) sekil(ctx, egri([[x - 46, 1680], [x - 50, 1520], [x, 1480], [x + 50, 1520], [x + 46, 1680]], true, 0.5), ten, { lw: 4.5 });
  isik(ctx, 540, 900, 900, '#9fb8ff', 0.08);
};
// 40 — anı: sınıf duvarındaki fotoğraflar (pan)
S[40] = (ctx, s) => {
  O.kamera(ctx, s, { x: 140, y: 430, z: 2.3 }, { x: 800, y: 430, z: 2.3 }, { ease: yumusak, el: 0.6 });
  SS.arkaDuvar(ctx, s.t, { buz: kis((s.u - 0.6) / 1.6) });
  anı(ctx, 0.9);
};
// 41 — fotoğraflar yakın: her birinde buz tutmuş bir yüz; 2024'te Dilan
S[41] = (ctx, s) => {
  const F = SS.FOTO, fy = SS.FOTO_Y + SS.FOTO_H * 0.55;
  const kf = [[0, F[0].x], [0.9, F[0].x], [1.2, F[1].x], [2.0, F[1].x], [2.3, F[2].x]];
  let x = F[2].x;
  for (let i = 0; i < kf.length - 1; i++) if (s.u >= kf[i][0] && s.u < kf[i + 1][0]) { x = lerp(kf[i][1], kf[i + 1][1], ioCubic((s.u - kf[i][0]) / (kf[i + 1][0] - kf[i][0]))); break; }
  const z = s.u > 2.3 ? lerp(5.2, 6.4, yumusak(kis((s.u - 2.3) / 1.7))) : 5.2;
  const yy = s.u > 2.3 ? lerp(fy, fy + 10, kis((s.u - 2.3) / 1.7)) : fy;
  O.kamera(ctx, s, { x, y: yy, z }, { x, y: yy, z }, { el: 0.25 });
  SS.arkaDuvar(ctx, s.t, { buz: 1 });
  anı(ctx, 0.35);
};
S[42] = (ctx, s) => { O.kamera(ctx, s, { x: 540, y: 920, z: 1.05 }, { x: 540, y: 900, z: 1.14 }, { ease: yumusak }); elifTelefonda(ctx, s, { ifade: { korku: 0.6, kas: -0.6 } }); };
S[43] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.14 }, { x: 540, y: 860, z: 1.3 }, { ease: yumusak });
  const bak = yumusak(kis((s.u - 2.3) / 0.4));
  elifTelefonda(ctx, s, { ifade: { korku: 0.85, kas: -0.8 }, bakis: [lerp(0, 0.85, bak), lerp(0.85, -0.1, bak)], don: 0.25 * bak });
};

module.exports = S;
module.exports._yardim = { aksamManzara, evIci, evB, evGeceB, lojmanIci, oturanNine };
