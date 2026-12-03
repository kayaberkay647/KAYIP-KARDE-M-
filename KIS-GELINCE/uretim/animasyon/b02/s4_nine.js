// KIŞ GELİNCE 2. Bölüm — Çekim 31–38: Baran'ın evi, akşam (Nine)
const C = require('../cekirdek');
const M = require('../mekan');
const O = require('../ortak');
const Kr = require('../karakter');
const EV = require('../s_ev')._yardim;
const G = require('../s_gece')._yardim;
const B = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};

// açık avuç (üstten kavrayan el); arka: kol (0,70)→(0,420)
function acikEl(ctx, x, y, s, rot, ten, kol, kirisik = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  uzuv(ctx, [[0, 60], [0, 420]], 118, kol, 5);
  uzuv(ctx, [[0, 60], [0, 90]], 122, koyu(kol, 0.12), 4);
  sekil(ctx, egri([[-54, 60], [-60, -20], [-40, -62], [40, -62], [60, -20], [54, 60]], true, 0.5), ten, { lw: 5 });
  [[-38, -0.12, 96], [-13, -0.04, 112], [13, 0.03, 108], [37, 0.1, 90]].forEach(([fx, a, L]) => { ctx.save(); ctx.translate(fx, -52); ctx.rotate(a); sekil(ctx, yuvarlakDik(-12, -L, 24, L + 10, 12), ten, { lw: 4 }); if (kirisik) cizgi(ctx, [[-6, -L * 0.45], [6, -L * 0.45]], 2.5, rgba('#7a5a4a', 0.6)); ctx.restore(); });
  sekil(ctx, egri([[-50, 20], [-84, -10], [-96, -46], [-80, -56], [-58, -26], [-40, 0]], true, 0.5), ten, { lw: 4.5 });
  if (kirisik) for (let i = 0; i < 3; i++) cizgi(ctx, [[-30 + i * 6, 10 + i * 12], [26 - i * 4, 4 + i * 14]], 2.5, rgba('#7a5a4a', 0.45));
  ctx.restore();
}

// minderde örgü ören nine; o.sis: şiş hareketi (1 → 0 durur)
function nineOturan(ctx, s, x, basY, sc, o = {}) {
  const sis = o.sis == null ? 1 : o.sis, ts = o.sisT == null ? s.t : o.sisT;
  ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 2400, basY + 560 * sc + 600); ctx.clip();
  O.kisi(ctx, 'NINE', x, basY, sc, { t: s.t, bacak: false, goz: s.goz('NINE', o.goz == null ? 1 : o.goz), agiz: s.agiz('NINE'), kolL: 'orgu', kolR: 'orgu', ifade: o.ifade || { kas: 0.3 }, bakis: o.bakis || [0.2, 0.5], don: o.don || 0, egim: o.egim || 0,
    sonEl: (c, eL, eR) => {
      const orta = [(eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 + 20], k = Math.sin(ts * 6) * 6 * sis;
      cizgi(c, [[eL[0] - 30, eL[1] - 60 + k], [eR[0] + 20, eR[1] + 40]], 6, '#c9c9c9'); cizgi(c, [[eR[0] + 30, eR[1] - 60 - k], [eL[0] - 20, eL[1] + 40]], 6, '#c9c9c9');
      sekil(c, egri([[orta[0] - 50, orta[1]], [orta[0] + 50, orta[1]], [orta[0] + 40, orta[1] + 70], [orta[0] - 40, orta[1] + 70]]), '#c0392b', { lw: 3 });
    } });
  ctx.restore();
  const my = basY + 560 * sc;
  sekil(ctx, egri([[x - 260 * sc, my + 60 * sc], [x - 200 * sc, my - 20 * sc], [x + 200 * sc, my - 20 * sc], [x + 260 * sc, my + 60 * sc], [x + 200 * sc, my + 140 * sc], [x - 200 * sc, my + 140 * sc]]), '#7a2f3a', { lw: 5, golge: (c) => { c.fillStyle = '#e8b4b8'; const r = tohum(4); for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(x + (r() - 0.5) * 480 * sc, my + r() * 140 * sc, 5 * sc, 0, 7); c.fill(); } } });
  sekil(ctx, yuvarlakDik(x - 300 * sc, my + 120 * sc, 600 * sc, 110 * sc, 30 * sc), '#3f5a7a', { lw: 5 });
  sekil(ctx, elips(x + 320 * sc, my + 190 * sc, 44 * sc, 40 * sc), '#c0392b', { lw: 4 });
}
function icAksam(ctx, s, o = {}) {
  EV.evIci(ctx, s.t, { isikGuc: 0.5, ...o });
  M.soba(ctx, o.sobaX || 560, 1520, 0.62, s.t, true); uzuv(ctx, [[o.sobaX || 560, 1520 - 900 * 0.62], [o.sobaX || 560, -300]], 30, '#3a3a3e', 4);
}
const icB = () => O.onbellek('b02_icB', (c) => { icAksam(c, { t: 2 }, {}); O.gece(c, 0.3, '#3a4a78'); O.sicakIsik(c, 560, 1400, 900, 0.22); }, W, H, 11);
function sicak(ctx, x, y, t, g = 1) { const ti = 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 5.3); O.sicakIsik(ctx, x, y, 900, 0.2 * g * ti); }

// 31 — taş evin kapısı aralanır; Nine elinde fenerle
S[31] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 545, y: 960, z: 1.06 }, { ease: yumusak });
  M.gok(ctx, -300, -300, 1700, 1300, 'aksam', s.t);
  M.dag(ctx, 900, 900, 420, 520, { gece: true });
  M.tasEv(ctx, -100, 1880, 1280, 1300, { gece: true, t: s.t, kapi: false, pencere: false, baca: false });
  ctx.fillStyle = '#3a3634'; ctx.fillRect(-300, 1880, 1700, 600);
  const dx = 330, dy = 1880, dw = 420, dh = 940;
  sekil(ctx, yuvarlakDik(dx - 28, dy - dh - 28, dw + 56, dh + 28, 4), '#241c1e', { lw: 5 });
  const ac = cikis(kis((s.u - 0.1) / 0.8));
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy - dh, dw, dh); ctx.clip();
  ctx.fillStyle = '#5a3a26'; ctx.fillRect(dx, dy - dh, dw, dh);
  isik(ctx, dx + dw * 0.4, dy - dh * 0.4, 500, '#ffb35a', 0.5 * ac);
  const sc = 0.92, by = dy - 798 * sc;
  O.kisi(ctx, 'NINE', 540, by, sc, { t: s.t, goz: s.goz('NINE'), agiz: s.agiz('NINE', 1.1), bakis: [0.1, 0], don: 0.1, ifade: { kasKalk: 0.6, kas: 0.3, korku: 0.15 }, kolL: 'kapi', kolR: 'fener',
    sonEl: (c, eL, eR) => G.fener(c, eR[0], eR[1] + 8, 1.0, s.t) });
  ctx.restore();
  // kapı kanadı
  const kw = dw * (1 - ac * 0.78);
  sekil(ctx, yuvarlakDik(dx, dy - dh, kw, dh, 3), '#3a2a24', { lw: 4, golge: (c) => { c.strokeStyle = rgba('#140c08', 0.5); c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx + kw * i / 4, dy - dh); c.lineTo(dx + kw * i / 4, dy); c.stroke(); } } });
  O.gece(ctx, 0.45, '#3a4a80');
  const kn = Kr.kolNoktalari(Kr.TIP.yasli, 1, 'fener', s.t);
  const lx = 540 + kn.El[0] * sc, ly = dy + (kn.El[1] + 8 + 70) * sc;
  const ti = 0.9 + 0.1 * Math.sin(s.t * 12);
  isik(ctx, lx, ly, 650, '#ffb35a', 0.4 * ti * ac);
  isik(ctx, lx, ly, 150, '#fff1c2', 0.5 * ti * ac);
  isik(ctx, dx + dw / 2, dy - 20, 420, '#ffb35a', 0.2 * ac);
};

// 32 — içeride: Elif minderde, soba yanıyor
S[32] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1100, z: 1.0 }, { x: 520, y: 1080, z: 1.05 });
  icAksam(ctx, s, {});
  O.gece(ctx, 0.28, '#3a4a78');
  nineOturan(ctx, s, 840, 1110, 0.82, { bakis: [-0.6, 0.1], don: -0.3, ifade: { kas: 0.4 } });
  B.oturan(ctx, s, 'ELIF', 280, 1215, 0.85, { k: { bakis: [0.75, 0], don: 0.3, ifade: { kas: -0.5, kasKalk: 0.3 }, kolL: [-4, -60], kolR: [-4, -60] } });
  sicak(ctx, 560, 1380, s.t, 1.2);
};

// 33 — Nine örer, şişler durur: "Korksun. Korkan çocuk / kapıyı açmaz."
S[33] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 950, z: 1.06 }, { ease: yumusak });
  ctx.drawImage(icB(), -300, -300, W * 1.5, H * 1.3);
  const dur = kis((s.u - 0.15) / 0.3);
  nineOturan(ctx, s, 540, 860, 1.45, { sis: 1 - dur, bakis: [lerp(0.1, -0.2, dur), lerp(0.6, 0, dur)], ifade: { kas: 0.6 } });
  sicak(ctx, 900, 1500, s.t, 1.2);
};

// 34 — Nine yakın: "Dağdaki ışık / çocukları adıyla çağırır."
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 890, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(icB(), -500, -400, W * 1.7, H * 1.4);
  nineOturan(ctx, s, 540, 820, 1.8, { sis: 0, bakis: [-0.25, 0], ifade: { kas: 0.55 } });
  O.karartma(ctx, 0.08);
  sicak(ctx, 1000, 1400, s.t, 1.4);
};

// 35 — Nine yakın, alçak: "Hem de sevdikleri birinin sesiyle."
S[35] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 860, z: 1.18 }, { x: 540, y: 830, z: 1.32 }, { ease: yumusak, el: 0.4 });
  ctx.drawImage(icB(), -500, -400, W * 1.7, H * 1.4);
  nineOturan(ctx, s, 540, 820, 1.8, { sis: 0, bakis: [-0.1, 0.05], egim: 0.05, ifade: { kas: 0.7, korku: 0.15 } });
  O.karartma(ctx, 0.18);
  sicak(ctx, 1000, 1400, s.t, 1.4);
};

// 36 — Elif yakın: "Dilan'ı da / annesinin sesiyle çağırmışlardı..."
S[36] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 870, z: 1.1 }, { ease: yumusak });
  ctx.drawImage(icB(), -100, -400, W * 1.7, H * 1.4);
  B.oturan(ctx, s, 'ELIF', 540, 820, 1.75, { k: { bakis: [0.1 * Math.sin(s.t * 1.5), 0.35], ifade: { korku: 0.6, kas: -0.7 }, kolL: [-4, -60], kolR: [-4, -60] } });
  O.karartma(ctx, 0.1);
  sicak(ctx, 0, 1500, s.t, 1.3);
};

// 37 — Nine Elif'in elini tutar
S[37] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 980, z: 1.07 }, { ease: yumusak, el: 0.5 });
  // ninenin çiçekli eteği + kilim
  ctx.fillStyle = '#7a2f3a'; ctx.fillRect(-300, -300, 1700, 2500);
  const r = tohum(37); ctx.fillStyle = '#e8b4b8';
  for (let i = 0; i < 120; i++) { const x = -200 + r() * 1500, y = -200 + r() * 2300; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.256) * 14, y + Math.sin(k * 1.256) * 14, 8, 0, 7); ctx.fill(); } }
  ctx.fillStyle = rgba('#000', 0.18); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-100 + i * 260, 900, 50, 1400, 0.1, 0, 7); ctx.fill(); }
  M.kilim(ctx, -100, 1600, 1300, 500);
  const sik = 0.5 + 0.5 * Math.sin(s.u * 2.2);
  O.el(ctx, 450, 1180, 2.4, 0.55, B.TEN.elif, B.KOL.elif);
  acikEl(ctx, 600 - sik * 6, 1000 + sik * 6, 2.5, -2.35, B.TEN.nine, B.KOL.nine, true);
  sicak(ctx, 1000, 700, s.t, 1.4);
  O.karartma(ctx, 0.08);
};

// 38 — Baran perdenin aralığından bakar: ışık köyün hemen üstünde
S[38] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.0 }, { x: 600, y: 820, z: 1.12 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#3e3e4a'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#3e3e4a', { lekeli: true });
  const px = 160, py = 240, pw = 800, ph = 1000;
  M.pencere(ctx, px, py, pw, ph, (c, x, y, w, h) => {
    M.gok(c, x, y, w, h, 'gece', s.t);
    M.dag(c, x + w * 0.45, y + h * 0.62, w * 0.6, h * 0.5, { gece: true });
    c.fillStyle = '#1a1f2c'; c.fillRect(x, y + h * 0.62, w, h * 0.5);
    [[x - 20, y + h * 0.86, 280, 200], [x + w * 0.42, y + h * 0.88, 260, 190], [x + w * 0.72, y + h * 0.84, 300, 220]].forEach(([hx, hy, hw, hh], i) => M.tasEv(c, hx, hy, hw, hh, { gece: true, t: s.t + i, isikli: i === 1, duman: false }));
    const yak = yumusak(kis(s.u / s.d));
    M.fenerIsigi(c, x + w * 0.6, y + h * lerp(0.6, 0.66, yak), 1.6 + yak * 0.3, s.t);
    isik(c, x + w * 0.6, y + h * 0.7, 420, '#ffcf7a', 0.18);
  }, { bugu: 0.25, cerceve: '#3a3030' });
  // perde aralığı: sağ kanadı Baran'ın eli tutar
  const sc = 1.7, bx = 540, ayak = 1150 + 594 * sc;
  const kolR = [160 + Math.sin(s.t * 1.3) * 2, 20];
  const kn = Kr.kolNoktalari(Kr.TIP.cocuk, 1, kolR, s.t);
  const hx = bx + kn.El[0] * sc;
  M.perde(ctx, 100, 220, 470, 1100, '#b8684a', 0.05, 1, s.t);
  M.perde(ctx, hx - 30, 220, 560, 1100, '#b8684a', 0.0, -1, s.t);
  // aralıktan sızan sıcak ışık şeridi
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = dogrusalGrad(ctx, 540, 0, hx, 0, [[0, 'rgba(255,200,120,0)'], [0.5, 'rgba(255,200,120,0.24)'], [1, 'rgba(255,200,120,0)']]);
  ctx.fill(cokgen([[555, 300], [hx, 300], [hx + 260, 2000], [430, 2000]]));
  ctx.restore();
  O.kisi(ctx, 'BARAN', bx, 1150, sc, { t: s.t, yon: 'arka', kolL: 'yan', kolR, atkiYok: true });
  isik(ctx, 640, 1100, 360, '#ffcf7a', 0.16);
  O.gece(ctx, 0.25, '#2a3560');
};

module.exports = S;
module.exports._yardim = { nineOturan, icB, acikEl };
