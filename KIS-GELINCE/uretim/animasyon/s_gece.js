// KIŞ GELİNCE — Çekim 44–54: gece, tarla, dağdaki ışık
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
const Kr = require('./karakter');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, giris, ioCubic, yumusak } = C;
const EV = require('./s_ev')._yardim;

// dağdaki ışığın konumu (f: 0 zirve → 1 yamacın ortası)
function isikKonum(cx, taban, gen, yuk, f) {
  return [cx + gen * 0.05 + Math.sin(f * 9) * gen * 0.07 * f, taban - yuk * (0.93 - 0.48 * f)];
}
function ay(ctx, x, y, r) {
  isik(ctx, x, y, r * 5, '#9fb2d8', 0.25);
  sekil(ctx, elips(x, y, r, r), '#e9ecf2', { kontur: false, golge: (c) => { c.fillStyle = 'rgba(160,170,190,0.35)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.2, r * 0.22, 0, 7); c.fill(); c.beginPath(); c.arc(x + r * 0.3, y + r * 0.3, r * 0.15, 0, 7); c.fill(); } });
}
// gece tarla + köy + dağ (ışıklar hariç)
function geceArka(ctx, t, o = {}) {
  M.gok(ctx, -400, -600, 1900, 2200, 'gece', t);
  if (o.ay !== false) ay(ctx, o.ayX || 200, o.ayY || 260, 70);
  const d = o.dag || [560, 1050, 640, 820];
  M.dag(ctx, d[0], d[1], d[2], d[3], { gece: true });
  M.tepe(ctx, d[1] + 20, '#161b28', 40, 51, -400, 1600);
  if (o.koy !== false) {
    const ev = o.evler || [[-140, d[1] + 150, 300, 230], [880, d[1] + 160, 280, 220]];
    ev.forEach(([x, y, w, h], i) => M.tasEv(ctx, x, y, w, h, { gece: true, t: t + i, isikli: true, duman: false }));
  }
  ctx.fillStyle = '#1e2433'; ctx.fillRect(-400, d[1] + 120, 1900, 1400);
  const r = tohum(61);
  ctx.fillStyle = 'rgba(160,175,205,0.16)'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(-300 + r() * 1700, d[1] + 200 + r() * 900, 60 + r() * 140, 10 + r() * 14, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#2e3648'; ctx.lineWidth = 3;
  for (let i = 0; i < 140; i++) { const gx = -300 + r() * 1700, gy = d[1] + 160 + r() * 1100; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 6 + Math.sin(t * 2 + i) * 3, gy - 22); ctx.moveTo(gx, gy); ctx.lineTo(gx + 6 + Math.sin(t * 2 + i) * 3, gy - 20); ctx.stroke(); }
}
function rüzgar(t, k = 1) { return (0.35 + 0.25 * Math.sin(t * 1.7) + 0.15 * Math.sin(t * 4.3)) * k; }
const geceB = () => O.onbellek('geceB', (c) => { geceArka(c, 2, { ay: false, dag: [560, 1150, 640, 820], evler: [[60, 1330, 320, 250], [700, 1320, 300, 240]] }); }, W, H, 9);

const S = {};

// 44 — pencereden: Baran gece tarlada
S[44] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 560, y: 860, z: 1.12 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#2a2c38'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#2a2c38', { desen: true });
  const px = 140, py = 260, pw = 800, ph = 1080;
  M.pencere(ctx, px, py, pw, ph, (c, x, y, w, h) => {
    c.save(); c.translate(x, y); c.scale(w / 1080, w / 1080);
    geceArka(c, s.t, { dag: [560, 900, 640, 760], ayX: 900, ayY: 200, evler: [[-160, 1060, 300, 230], [900, 1070, 280, 220]] });
    O.kisi(c, 'BARAN', 600, 1240 - 594 * 0.3, 0.3, { t: s.t, yon: 'arka', ruzgar: rüzgar(s.t) });
    O.gece(c, 0.35, '#4a5a8a');
    const [lx, ly] = isikKonum(560, 900, 640, 760, 0); M.fenerIsigi(c, lx, ly, 1.1, s.t);
    c.restore();
  }, { bugu: 0.3, cerceve: '#3a3030' });
  // Elif'in omzu (arkadan, ön planda)
  O.kisi(ctx, 'ELIF_EV', 120, 1350, 1.7, { t: s.t, yon: 'arka', bacak: false, kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.55, '#2a3560');
};

// 45 — Elif lojmanın kapısından çıkar, seslenir
S[45] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1000, z: 1.0 }, { x: 560, y: 960, z: 1.06 });
  geceArka(ctx, s.t, { koy: false, dag: [900, 950, 500, 640], ayX: 200, ayY: 480 });
  M.tasEv(ctx, 80, 1720, 880, 900, { gece: true, t: s.t, kapi: false, pencere: false, baca: false });
  // kapı (içerisi sıcak)
  const dx = 300, dy = 1720, dw = 300, dh = 560, ac = cikis(kis(s.u / 0.35));
  sekil(ctx, yuvarlakDik(dx - 20, dy - dh - 20, dw + 40, dh + 20, 4), '#241c1e', { lw: 5 });
  ctx.fillStyle = '#ffcf8a'; ctx.fillRect(dx, dy - dh, dw, dh);
  O.kisi(ctx, 'ELIF', 470, 1760 - 860 * 0.92, 0.92, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF', 1.1), bakis: [0.8, -0.1], don: 0.35, ifade: { korku: 0.25, kas: -0.3, kasKalk: 0.3 }, kolL: 'yan', kolR: 'cene' });
  const kw = dw * (1 - ac * 0.8);
  sekil(ctx, yuvarlakDik(dx, dy - dh, kw, dh, 3), '#3a2a24', { lw: 4 });
  O.gece(ctx, 0.5, '#3a4a80');
  isik(ctx, dx + dw / 2, dy - dh / 2, 520, '#ffb35a', 0.4 * ac);
  O.nefesBuhar(ctx, 560, 1760 - 860 * 0.92 + 70, s.u + 1.2, 1);
};

// 46 — Baran arkadan, dağa bakıyor
S[46] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.05 }, { el: 0.6 });
  geceArka(ctx, s.t, { koy: false, ayX: 920, ayY: 220 });
  O.kisi(ctx, 'BARAN', 520, 1820 - 594 * 1.25, 1.25, { t: s.t, yon: 'arka', ruzgar: rüzgar(s.t, 1.2), kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.42, '#4a5a8a');
  const [lx, ly] = isikKonum(560, 1050, 640, 820, 0.05); M.fenerIsigi(ctx, lx, ly, 0.9, s.t);
};

// 47 — Baran yakın, atkı rüzgârda
function baranGece(ctx, s, o = {}) {
  ctx.drawImage(geceB(), -200, -200, W * 1.4, H * 1.2);
  O.kisi(ctx, 'BARAN', 540, 860, 1.8, { t: s.t, goz: s.goz('BARAN', o.goz == null ? 1 : o.goz), agiz: s.agiz('BARAN'), bakis: o.bakis || [0.15, -0.5], don: o.don || 0, egim: o.egim || 0, ifade: o.ifade || { kas: -0.2 }, ruzgar: rüzgar(s.t, 1.4), kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.42, '#4a5a8a');
  // dağdan gelen sıcak ışık yansıması
  isik(ctx, 540 + (o.isikX || 0), 700, 520, '#ffcf7a', o.sicak == null ? 0.12 : o.sicak);
  isik(ctx, 900, 200, 700, '#9fb2d8', 0.1);
  O.nefesBuhar(ctx, 575 + (o.don || 0) * 60, 1000, s.t, 1.3);
}
S[47] = (ctx, s) => { O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 540, y: 900, z: 1.1 }, { ease: yumusak }); baranGece(ctx, s, { ifade: { kas: -0.3, kasKalk: 0.2 } }); };

// 48 — fener ışığı dağdan iniyor, uzaktan çan
S[48] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 545, y: 880, z: 1.12 }, { ease: yumusak, el: 0.5 });
  const D = [560, 1180, 700, 950];
  geceArka(ctx, s.t, { koy: false, dag: D, ayX: 900, ayY: 330 });
  O.kisi(ctx, 'ELIF', 330, 1900 - 860 * 0.78, 0.78, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: rüzgar(s.t) * 0.5 });
  O.kisi(ctx, 'BARAN', 640, 1900 - 594 * 0.74, 0.74, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: rüzgar(s.t) });
  O.gece(ctx, 0.42, '#4a5a8a');
  const f = ioCubic(kis((s.u - 0.3) / 3.0)) * 0.75;
  // iz: inerken bıraktığı soluk çizgi
  for (let k = 0; k < 12; k++) { const ff = f * k / 12; const [x, y] = isikKonum(D[0], D[1], D[2], D[3], ff); isik(ctx, x, y, 26, '#ffcf7a', 0.08); }
  const [lx, ly] = isikKonum(D[0], D[1], D[2], D[3], f);
  M.fenerIsigi(ctx, lx, ly, 1.0 + f * 0.4, s.t);
};

// 49 — Baran döner, şaşkın
S[49] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 930, z: 1.05 }, { x: 540, y: 920, z: 1.1 });
  const d = ioCubic(kis((s.u - 0.05) / 0.35));
  baranGece(ctx, s, { don: lerp(0.45, -0.45, d), bakis: [lerp(0.6, -0.85, d), lerp(-0.45, -0.1, d)], ifade: { kasKalk: 0.7, korku: 0.25 }, isikX: lerp(200, -100, d) });
};
// 50 — Baran yakın, umut ve korku
S[50] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.12 }, { x: 540, y: 860, z: 1.3 }, { ease: yumusak });
  baranGece(ctx, s, { don: -0.45, bakis: [-0.85, -0.1], ifade: { kas: -0.5, yas: 0.35 }, isikX: -100 });
};

// 51 — nine kapıda, fenerle
function fener(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  uzuv(ctx, [[-30, -10], [0, -60], [30, -10]], 6, '#3a3a3e', 3);
  sekil(ctx, yuvarlakDik(-44, -10, 88, 26, 6), '#3a3a3e', { lw: 4 });
  const ti = 0.9 + 0.1 * Math.sin(t * 12);
  sekil(ctx, yuvarlakDik(-36, 16, 72, 110, 14), `rgba(255,214,140,${0.8 * ti})`, { lw: 4 });
  sekil(ctx, egri([[0, 92], [-12, 66], [0, 38 - ti * 6], [12, 66]]), '#fff2c0', { lw: 2, kontur: '#ff9a3c' });
  sekil(ctx, yuvarlakDik(-46, 124, 92, 22, 6), '#3a3a3e', { lw: 4 });
  ctx.restore();
}
S[51] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 545, y: 930, z: 1.08 }, { sars: s.u < 0.25 ? 2 : 0 });
  geceArka(ctx, s.t, { koy: false, ayX: 900, ayY: 200, dag: [200, 900, 400, 560] });
  M.tasEv(ctx, -100, 1880, 1280, 1300, { gece: true, t: s.t, kapi: false, pencere: false, baca: false });
  const dx = 330, dy = 1880, dw = 420, dh = 940;
  sekil(ctx, yuvarlakDik(dx - 28, dy - dh - 28, dw + 56, dh + 28, 4), '#241c1e', { lw: 5 });
  ctx.fillStyle = '#3a2a20'; ctx.fillRect(dx, dy - dh, dw, dh);
  let elR;
  O.kisi(ctx, 'NINE', 540, 1040, 1.15, { t: s.t, bacak: false, goz: s.goz('NINE'), agiz: s.agiz('NINE', 1.15), bakis: [0.5, -0.05], don: 0.25, ifade: { kizgin: 0.5, kas: 0.8, korku: 0.2 }, kolL: 'kapi', kolR: 'fener',
    sonEl: (c, eL, eR) => { fener(c, eR[0], eR[1] + 8, 1.0, s.t); } });
  sekil(ctx, yuvarlakDik(dx, dy - dh, dw * 0.18, dh, 3), '#3a2a24', { lw: 4 });
  O.gece(ctx, 0.5, '#3a4a80');
  // fener ışığı (ninenin sağ elinde)
  const k = Kr.K.NINE, b = Kr.TIP.yasli, sc = 1.15, fy = 1040 - b.basY * sc;
  const kn = Kr.kolNoktalari(b, 1, 'fener', s.t);
  const lx = 540 + kn.El[0] * sc, ly = fy + (kn.El[1] + 8 + 70) * sc;
  const ti = 0.9 + 0.1 * Math.sin(s.t * 12);
  isik(ctx, lx, ly, 700, '#ffb35a', 0.38 * ti);
  isik(ctx, lx, ly, 160, '#fff1c2', 0.5 * ti);
};

// 52 — Baran eve koşar, Elif yalnız kalır, ışık söner
S[52] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1000, z: 1.0 }, { x: 540, y: 980, z: 1.05 });
  const D = [480, 1120, 620, 820];
  geceArka(ctx, s.t, { koy: false, dag: D, ayX: 930, ayY: 380 });
  M.tasEv(ctx, 720, 1420, 460, 330, { gece: true, t: s.t, kapi: false, pencere: false, duman: false });
  // ninenin kapısı
  const dx = 800, dy = 1420, dw = 120, dh = 210, kap = cikis(kis((s.u - 1.35) / 0.2));
  sekil(ctx, yuvarlakDik(dx - 8, dy - dh - 8, dw + 16, dh + 8, 3), '#241c1e', { lw: 4 });
  ctx.fillStyle = '#ffcf8a'; ctx.fillRect(dx, dy - dh, dw, dh);
  if (s.u < 1.3) O.kisi(ctx, 'NINE', dx + 60, dy - 798 * 0.24, 0.24, { t: s.t, bacak: false, kolL: 'kapi', kolR: 'fener', sonEl: (c, eL, eR) => fener(c, eR[0], eR[1] + 8, 1, s.t) });
  // Baran koşar
  const k = kis(s.u / 1.25), bx = lerp(430, dx + 60, k), by = lerp(1640, dy, k), bs = lerp(0.42, 0.24, k);
  if (s.u < 1.3) O.kisi(ctx, 'BARAN', bx, by - 594 * bs, bs, { t: s.t, yon: 'arka', yuru: s.t * 16, kolL: [30 + Math.sin(s.t * 16) * 30, -60], kolR: [30 - Math.sin(s.t * 16) * 30, -60], ruzgar: 0.6 });
  sekil(ctx, yuvarlakDik(dx, dy - dh, dw * Math.max(0.12, kap), dh, 3), '#3a2a24', { lw: 3 });
  // Elif ön planda arkadan
  O.kisi(ctx, 'ELIF', 220, 1960 - 860 * 1.1, 1.1, { t: s.t, yon: 'arka', kolL: 'yan', kolR: s.u < 0.6 ? [40, -30] : 'yan', ruzgar: rüzgar(s.t) * 0.5 });
  O.gece(ctx, 0.45, '#3a4a80');
  if (kap < 1) isik(ctx, dx + dw / 2, dy - dh / 2, 300, '#ffb35a', 0.4 * (1 - kap));
  const son = 1 - kis((s.u - 2.1) / 0.7);
  const [lx, ly] = isikKonum(D[0], D[1], D[2], D[3], 0.42);
  M.fenerIsigi(ctx, lx, ly, son * (0.9 + 0.1 * Math.sin(s.t * 20)), s.t);
};

// 53 — Baran içeride sürgüleri çeker, kapıya yaslanır
S[53] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 960, z: 1.1 }, { ease: yumusak });
  ctx.fillStyle = '#5a5a66'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#5a5a66', { lekeli: true });
  M.zemin(ctx, -300, 1680, 1700, 800, '#3a2e26');
  const dx = 250, dy = 260, dw = 580, dh = 1420;
  sekil(ctx, yuvarlakDik(dx - 34, dy - 34, dw + 68, dh + 34, 6), '#241c1e', { lw: 5 });
  sekil(ctx, yuvarlakDik(dx, dy, dw, dh, 4), '#5a4030', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#140c08', 0.6); c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx + dw * i / 4, dy); c.lineTo(dx + dw * i / 4, dy + dh); c.stroke(); } } });
  [0.2, 0.42, 0.64].forEach((f, i) => {
    const y = dy + dh * f, k = cikis(kis((s.u - [0, 0.35, 0.7][i]) / 0.16));
    sekil(ctx, yuvarlakDik(dx + dw - 190, y - 22, 52, 44, 6), '#2e2c2d', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw - 270 + k * 110, y - 11, 210, 22, 10), '#5c5a5c', { lw: 4 });
    sekil(ctx, yuvarlakDik(dx + dw + 12, y - 22, 44, 44, 6), '#2e2c2d', { lw: 4 });
    if (k > 0 && k < 1) isik(ctx, dx + dw, y, 80, '#ffffff', 0.2);
  });
  const yas = cikis(kis((s.u - 1.0) / 0.6));
  O.kisi(ctx, 'BARAN', 470, lerp(985, 1000, yas), 1.2, { t: s.t * 1.8, goz: s.goz('BARAN'), bakis: [lerp(0.7, 0, yas), lerp(0, -0.55, yas)], don: lerp(0.4, 0, yas), egim: lerp(0, -0.06, yas), ifade: { korku: 0.6 - yas * 0.2, kas: -0.6 }, kolL: 'yan', kolR: s.u < 1.0 ? [100, -10] : 'yan' });
  O.gece(ctx, 0.4, '#3a4a80');
  isik(ctx, 1100, 1300, 800, '#ffb35a', 0.18);
};

// 54 — Baran pencere önünde; tek bir kar tanesi düşer
S[54] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 560, y: 880, z: 1.16 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#4a4a58'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#4a4a58', { lekeli: true });
  M.zemin(ctx, -300, 1640, 1700, 900, '#5a4232'); // tahta zemin: Baran ayakta duruyor
  const px = 560, py = 280, pw = 460, ph = 760;
  M.pencere(ctx, px, py, pw, ph, (c, x, y, w, h) => EV.aksamManzara(c, x, y, w, h, s.t, { gece: true, isik: false }), { bugu: 0.35, cerceve: '#3a3030' });
  // tek kar tanesi
  const f = kis((s.u - 0.2) / 3.2);
  const kx = px + pw * 0.42 + Math.sin(f * 7) * 60, ky = py + 30 + f * (ph - 60);
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  isik(ctx, kx, ky, 40, '#ffffff', 0.5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * 3; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(kx + Math.cos(a) * 10, ky + Math.sin(a) * 10); ctx.stroke(); }
  ctx.restore();
  const by = (ky - 880) / 700;
  O.kisi(ctx, 'BARAN', 400, 880, 1.6, { t: s.t, goz: s.goz('BARAN'), bakis: [0.85, kis(by, -0.7, 0.8)], don: 0.4, egim: -0.03, ifade: { kas: -0.4 }, kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.42, '#3a4a80');
  isik(ctx, px + pw / 2, py + ph / 2, 600, '#8fa6d8', 0.15);
};

module.exports = S;
module.exports._yardim = { geceArka, isikKonum, ay, rüzgar, fener, geceB, baranGece };
