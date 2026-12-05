// KAPICI DAİRESİ 3. Bölüm — Çekim 13–21: kapı altından gelen resim, korkmuş Arda, kömürlük
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('./ortak3');
const { W, H, rgba, radyalGrad, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const ELGRI = T.ELGRI, HIRKA = Kr.K.DEFNE.ust.renk, KAZAK = Kr.K.ARDA.ust.renk, TEN_A = Kr.K.ARDA.ten;
const gunIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.2 * g);
const vinyet = (ctx, a = 0.4, r0 = 320, renk = '0,0,0') => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.48, r0, 1150, [[0, `rgba(${renk},0)`], [1, `rgba(${renk},${a})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); };
const RESIM = { x: 540, y: 800, w: 800, h: 940, r: -0.03 };

// 13 — Daire 9, kapı içi: kapının altından katlanmış bir kâğıt kayar; aralıktaki ayak gölgeleri uzaklaşır
S[13] = (ctx, s) => {
  const u = s.u, k = ioCubic(kis((u - 0.25) / 1.1)), git = kis((u - 1.5) / 0.6);
  O.kamera(ctx, s, { x: 710, y: 1240, z: 1.5 }, { x: 705, y: 1330, z: 1.9 }, { ease: yumusak, el: 0.5 });
  B.kapiIc(ctx, { t: s.t, zincir: 'takili', isikAralik: 0.8, onPlan: (c) => {
    // aralıkta iki ayak gölgesi
    c.fillStyle = `rgba(30,20,14,${0.85 * (1 - git)})`; for (const fx of [640, 760]) c.fillRect(fx + git * 120, 1491, 70, 9);
    c.save(); c.beginPath(); c.rect(-600, 1498, 2400, 1200); c.clip();
    T.katliKagit(c, lerp(705, 700, k), lerp(1470, 1600, k), 0.9, lerp(0.02, -0.12, k));
    c.restore();
  } });
  isik(ctx, 700, 1500, 300, '#fff0d0', 0.12);
};

// 14 — Resim (mum boya): kalın gözlüklü amca, bigudili pembe teyzeyi elinden tutup merdivenden indiriyor; dipte kilitli kapı
const salonB = () => O.onbellek('b03_salonB', (c) => { c.translate(540, 960); c.scale(1.2, 1.2); c.translate(-560, -1000); B.salon(c, { t: 0 }); }, W, H, 14);
function resimTut(ctx, s, f, o = {}) {
  ctx.drawImage(salonB(), 0, 0);
  O.karartma(ctx, 0.15);
  T.kagitResim(ctx, RESIM.x, RESIM.y, RESIM.w, RESIM.h, RESIM.r, (c, w, h) => T.resim3(c, w, h, f, s.t, { halka: o.halka || 0 }));
  O.el(ctx, 190, 1290, 0.62, 0.35, ELGRI, HIRKA, { ayna: true });
  O.el(ctx, 890, 1280, 0.62, -0.35, ELGRI, HIRKA);
}
S[14] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 880, z: 1.08 }, { ease: yumusak, el: 0.7 });
  resimTut(ctx, s, kis((s.u - 0.1) / 2.6));
  vinyet(ctx, 0.2 + 0.3 * kis((s.u - 1.5) / 1.8), 380, '20,8,8');
};

// --- kapıda Defne / sahanlıkta Arda ---
function kapidaDefne(s, o = {}) {
  return (c) => {
    c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.7, K.y + 300, 500, '#ffd9a0', 0.3);
    Y.ayakta(c, 'DEFNE', K.x + K.w * 0.72, K.y + K.h, 0.82, { t: s.t, goz: s.goz('DEFNE'), bakis: o.bakis || [0.6, 0.6], don: 0.25, egim: 0.04, ifade: o.ifade || { kasKalk: 0.5 }, kolL: 'kapi', kolR: 'yan', elRenk: ELGRI });
  };
}
const ardaO = (s, o = {}) => ({ t: s.t, goz: s.goz('ARDA'), agiz: s.agiz('ARDA', o.gain || 0.85), bakis: o.bakis || [-0.55, -0.2], don: o.don == null ? -0.25 : o.don, egim: o.egim || 0,
  ifade: o.ifade || { korku: 0.7, kasKalk: 0.6 }, kolL: o.kolL || 'onde', kolR: o.kolR || 'onde' });

// 15 — Defne kapıyı açar: Arda sahanlıkta, solgun, fısıldar: "Abla... gece pencereden baktım."
S[15] = (ctx, s) => {
  const ac = cikis(kis((s.u - 0.05) / 0.5)) * 0.44;
  O.kamera(ctx, s, { x: 600, y: 1190, z: 1.32 }, { x: 650, y: 1130, z: 1.55 }, { ease: yumusak, el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, kapiAc: ac, kapiIci: kapidaDefne(s), onPlan: (c) => {
    Y.ayakta(c, 'ARDA', 800, 1690, 0.86, ardaO(s, { bakis: [-0.6, -0.35] }));
  } });
  gunIsik(ctx, 0.7); O.gece(ctx, 0.12, '#6a7a9a');
};

// yakın çekim arka planı (sahanlık 9)
const sahanlik9B = () => O.onbellek('b03_sahanlik9B', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-700, -1150); B.sahanlik(c, { t: 0, kapiNo: 9, kapiAc: 0.44, kapiIci: (cc) => { cc.fillStyle = '#3a2e28'; cc.fillRect(K.x, K.y, K.w, K.h); } }); isik(c, 900, 700, 900, '#ffe1a8', 0.16); O.gece(c, 0.1, '#6a7a9a'); }, W, H, 12);
const sahanlik9BD = () => O.onbellek('b03_sahanlik9BD', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-950, -1150); B.sahanlik(c, { t: 0, kapiNo: 9 }); isik(c, 900, 700, 900, '#ffe1a8', 0.16); O.gece(c, 0.1, '#6a7a9a'); }, W, H, 12);

// 16 — Arda yakın: "Necdet amca, Emine teyzeyi elinden tutup indirdi."
S[16] = (ctx, s) => {
  ctx.drawImage(sahanlik9B(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.1 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'ARDA', 540, 820, 1.9, { ...ardaO(s, { bakis: [-0.4, -0.25], don: -0.12 }), bacak: false });
  vinyet(ctx, 0.3);
};

// 17 — Defne çömelir, yakın: "Kazana mı götürdü?"
S[17] = (ctx, s) => {
  ctx.drawImage(sahanlik9BD(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 975, z: 1.07 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'DEFNE', 520, 800, 1.6, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.55, 0.35], don: 0.22, egim: 0.06, ifade: { korku: 0.55, kasKalk: 0.6 }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  vinyet(ctx, 0.25);
};

// 18 — Arda başını sallar: "Hayır. Kömürlüğe."
S[18] = (ctx, s) => {
  ctx.drawImage(sahanlik9B(), 0, 0);
  const u = s.u, sal = Math.sin(u * 13) * 0.28 * (1 - kis((u - 0.15) / 0.75)) * kis(u / 0.1);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 900, z: 1.2 }, { ease: ioCubic, bas: 0.9, son: s.d, el: 0.5 });
  O.kisi(ctx, 'ARDA', 540, 820, 1.9, { ...ardaO(s, { bakis: [-0.35 + sal, -0.15], don: -0.1 + sal, egim: sal * 0.15, ifade: { korku: 0.85, kasKalk: 0.75 } }), bacak: false });
  vinyet(ctx, 0.3 + 0.2 * kis((u - 0.9) / 1.0));
};

// 19 — Arda resimdeki anahtarı gösterir: "Kapıyı kilitledi, anahtarı cebine koydu."
S[19] = (ctx, s) => {
  const u = s.u, gel = ioCubic(kis((u - 0.35) / 0.6)), dur = Math.sin(u * 6) * 4 * gel;
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.04 }, { x: 420, y: 960, z: 1.3 }, { ease: yumusak, bas: 0.4, son: s.d, el: 0.6 });
  resimTut(ctx, s, 1, { halka: kis((u - 1.1) / 0.9) });
  T.isaretEl(ctx, lerp(760, 452, gel) + dur, lerp(1720, 1170, gel), 0.9, -0.55, TEN_A, KAZAK);
  vinyet(ctx, 0.3, 380, '20,8,8');
};

// 20 — Defne yakın, kararlı (iç ses): "Emine Teyze belki hâlâ yaşıyordu."
S[20] = (ctx, s) => {
  ctx.drawImage(sahanlik9BD(), 0, 0);
  const g = kis((s.u - 0.4) / 1.6);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 905, z: 1.2 }, { ease: yumusak, el: 0.4 });
  O.kisi(ctx, 'DEFNE', 540, 800, 1.6, { t: s.t, goz: s.goz('DEFNE'), bakis: [lerp(0.4, 0, g), lerp(0.3, 0.02, g)], don: lerp(0.18, 0, g), egim: 0, ifade: { kas: 0.55 * g, korku: 0.3 * (1 - g) }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  vinyet(ctx, 0.2 + 0.2 * g);
};

// 21 — Bodrum kapısı, gündüz: altından ve kilit deliğinden turuncu ışık; aralıktan bir gölge geçer. RIZA (iç ses): "Kömürlüğe yalnız kapıcı girer."
S[21] = (ctx, s) => {
  const u = s.u, sz = 0.85 + 0.15 * Math.sin(s.t * 3);
  O.kamera(ctx, s, { x: 560, y: 1100, z: 1.0 }, { x: 640, y: 1150, z: 1.75 }, { ease: yumusak, el: 0.5 });
  B.bodrumKapi(ctx, { t: s.t, isik: 0.7, sizinti: sz, onPlan: (c) => {
    const g = kis((u - 2.2) / 1.2); // aralıktan geçen gölge
    if (g > 0 && g < 1) { c.fillStyle = 'rgba(20,10,6,0.9)'; c.fillRect(lerp(260, 760, g), 1490, 90, 14); }
  } });
  O.karartma(ctx, 0.08);
  isik(ctx, 510, 1530, 520, '#ff8a3a', 0.3 * sz);
  isik(ctx, 670, 1090, 90, '#ffb04a', 0.35 * sz);
};

module.exports = S;
