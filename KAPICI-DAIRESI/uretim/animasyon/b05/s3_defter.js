// KAPICI DAİRESİ 5. Bölüm — Çekim 22–30: hol, akşam; defter
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI, ZY = 1650;
const aksam = (ctx, g = 1) => { O.gece(ctx, 0.25 * g, '#3a3a6e'); isik(ctx, 560, 300, 700, '#ffd27a', 0.12 * g); };
const hol = (ctx, s, ciz) => { F.holPano(ctx); ciz(ctx); aksam(ctx); };
const necdet = (c, s, x, o = {}) => F.kisi(c, s, 'NECDET', x, ZY + 10, 0.84, { bakis: [0.5, 0], don: 0.3, ifade: { kas: 0.4 }, kolL: [-12, -60], kolR: 'yan', sonEl: F.defterSol, gozlukIsik: rgba('#fff6d0', 0.3), ...o });
const defne = (c, s, x, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, ZY, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { kas: 0.4 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, ...o });

// 22 — Siyaha geçiş. Hol, akşam: Necdet posta kutularının önünde, koltuğunun altında defter; Defne gelir. "Akşam Necdet'e bir teklif yaptım."
S[22] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.2) / 2.2));
  O.kamera(ctx, s, { x: 560, y: 1170, z: 1.05 }, { x: 580, y: 1190, z: 1.12 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    necdet(c, s, 380);
    defne(c, s, lerp(880, 760, p), { yuru: p < 1 ? s.u * 9 : null });
  });
};

// 23 — Defne ile Necdet. "Defteri bana verin. Sizi kurtarayım."
S[23] = (ctx, s) => {
  O.kamera(ctx, s, { x: 570, y: 1280, z: 1.38 }, { x: 570, y: 1290, z: 1.45 }, { ease: yumusak, el: 0.5 });
  hol(ctx, s, (c) => {
    necdet(c, s, 400, { ifade: { kas: 0.5, korku: 0.2 } });
    defne(c, s, 740, { ifade: { kas: 0.3 }, kolR: [lerp(7, 40, ioCubic(kis((s.u - 0.4) / 0.5))), -40] });
  });
};

// 24 — Necdet defteri bastırır. "Bu defter benim sigortam."
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 420, y: 1300, z: 1.7 }, { x: 420, y: 1305, z: 1.78 }, { ease: yumusak, el: 0.4 });
  hol(ctx, s, (c) => necdet(c, s, 410, { ifade: { kas: 0.8 }, kolL: [-20, -85], kolR: [-10, -70] }));
};

// 25 — Necdet. "Kazan, adı yazanı benden önce alır."
S[25] = (ctx, s) => {
  O.kamera(ctx, s, { x: 420, y: 1290, z: 1.78 }, { x: 420, y: 1285, z: 1.9 }, { ease: yumusak, el: 0.3 });
  hol(ctx, s, (c) => necdet(c, s, 410, { bakis: [0.5, 0.1], ifade: { kas: 0.6, gulus: 0.15 }, gozlukIsik: rgba('#fff6d0', 0.55) }));
  O.karartma(ctx, 0.1);
};

// 26 — Arda koşarak gelir, gösterir. "Necdet amca! Kapında ateş var!"
S[26] = (ctx, s) => {
  const p = ioCubic(kis(s.u / 0.7));
  O.kamera(ctx, s, { x: 760, y: 1330, z: 1.6 }, { x: 760, y: 1335, z: 1.66 }, { ease: yumusak, el: 0.4 });
  hol(ctx, s, (c) => F.kisi(c, s, 'ARDA', lerp(880, 790, p), ZY + 20, 0.84, { yuru: p < 1 ? s.u * 14 : null, bakis: [-0.6, -0.2], don: -0.3, ifade: { korku: 0.8, kasKalk: 0.8 }, kolL: [lerp(7, 80, p), -10], kolR: 'yan' }));
};

// 27 — "1" numaralı kapı: altından turuncu ışık ve duman (kişi yok). "Bir numaranın kapısı ısınıyordu."
S[27] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1180, z: 1.08 }, { x: 540, y: 1360, z: 1.5 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { sicak: 0.6 + 0.4 * kis(s.u / 1.2) });
  aksam(ctx);
};

// 28 — Necdet kapısına koşar, defter elinden kayar. "Hayır! Daha gece olmadı!"
S[28] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis(u / 1.6)), d = kis((u - 0.7) / 0.5);
  const x = lerp(900, 640, p);
  O.kamera(ctx, s, { x: 620, y: 1230, z: 1.15 }, { x: 600, y: 1240, z: 1.2 }, { ease: yumusak, el: 0.5 });
  F.kapi1(ctx, s, { sicak: 1, onPlan: (c) => {
    if (d > 0) { const dx = lerp(x - 70, 800, d), dy = lerp(1500, 1760, d * d); Y.aidatDefteri(c, d < 1 ? dx : 800, dy, 0.75, d * 2.6); }
    F.kisi(c, s, 'NECDET', x, 1710, 0.84, { yuru: p < 1 ? u * 15 : null, bakis: [-0.6, 0], don: -0.35, egim: -0.06, ifade: { korku: 1, kasKalk: 0.9 }, kolL: d > 0 ? [60, -20] : [-12, -60], kolR: [30, -30], sonEl: d > 0 ? null : F.defterSol });
  } });
  aksam(ctx);
};

// 29 — Defter yerde, mermerin üstünde (insert, kişi yok). "Defter yere düştü."
S[29] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.08 }, { ease: yumusak, el: 0.4 });
  B.mermerZemin(ctx, -600, 1700, -400, 2600);
  isik(ctx, 1000, 300, 900, '#ff8a3a', 0.3 * Y.titre(s.t));
  Y.aidatDefteri(ctx, 540, 1000, 2.6, -0.25);
  aksam(ctx, 0.8);
};

// 30 — Defne defteri almış, Arda yanında. "Abla, kaç!"
S[30] = (ctx, s) => {
  O.kamera(ctx, s, { x: 700, y: 1250, z: 1.22 }, { x: 720, y: 1255, z: 1.28 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { sicak: 1, onPlan: (c) => {
    F.kisi(c, s, 'DEFNE_KAPICI', 660, 1710, 0.84, { bakis: [-0.4, 0], don: -0.2, ifade: { korku: 0.5, kas: 0.5 }, kolL: [-12, -60], kolR: 'yan', elRenk: ELGRI, sonEl: F.defterSol });
    F.kisi(c, s, 'ARDA', 900, 1720, 0.84, { bakis: [-0.6, -0.2], don: -0.3, ifade: { korku: 0.9 }, kolL: [60, -20], kolR: 'yan' });
  } });
  aksam(ctx);
};

module.exports = S;
