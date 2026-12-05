// KAPICI DAİRESİ 2. Bölüm — Çekim 13–21: kömür çıkmayan eller, Arda'nın resmi
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const HIRKA = Kr.K.DEFNE.ust.renk, KAZAK = Kr.K.ARDA.ust.renk, TEN_A = Kr.K.ARDA.ten;
const ELGRI = '#8a7e7a';
const gunIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.2 * g);

// 13 — Banyo: lavaboda kara su döner, Defne ellerini ovalar
S[13] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1120, z: 1.25 }, { x: 540, y: 1150, z: 1.42 }, { ease: yumusak, el: 0.7 });
  const ov = Math.sin(s.t * 9), ov2 = Math.cos(s.t * 9);
  D.lavabo(ctx, { t: s.t, kara: 1, onPlan: (c) => {
    D.kirliAvuc(c, 470 + ov * 26, 1180 + ov2 * 10, 0.62, 0.6 + ov * 0.08, 0.75, { kol: HIRKA, ayna: true, seed: 4 });
    D.kirliAvuc(c, 612 - ov * 26, 1196 - ov2 * 10, 0.62, -0.55 - ov * 0.08, 0.75, { kol: HIRKA, seed: 9 });
    // köpük
    const r = tohum(3); c.fillStyle = 'rgba(240,240,240,0.55)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(480 + r() * 130 + ov * 10, 1110 + r() * 150, 6 + r() * 12, 0, 7); c.fill(); }
  } });
};

// 14 — Eller yakın: avuçlar yukarı, tırnak diplerinde hâlâ kömür
const lavaboB = () => O.onbellek('b02_lavaboB', (c) => { c.translate(540, 960); c.scale(1.3, 1.3); c.translate(-540, -1150); D.lavabo(c, { t: 0, kara: 0.6, akis: 0 }); }, W, H, 12);
S[14] = (ctx, s) => {
  ctx.drawImage(lavaboB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.12 }, { ease: yumusak, el: 0.9 });
  const tit = Math.sin(s.t * 23) * 0.012;
  D.kirliAvuc(ctx, 380, 1080, 1.25, -0.16 + tit, 0.35, { kol: HIRKA, ayna: true, seed: 14 });
  D.kirliAvuc(ctx, 700, 1080, 1.25, 0.16 - tit, 0.35, { kol: HIRKA, seed: 15 });
  // damlalar
  const r = tohum(5);
  for (let i = 0; i < 6; i++) { const x = 300 + r() * 480, y0 = 900 + r() * 300, f = ((s.t * 0.7 + r()) % 1); ctx.fillStyle = `rgba(200,220,235,${0.7 * (1 - f)})`; ctx.beginPath(); ctx.ellipse(x, y0 + f * 260, 7, 11, 0, 0, 7); ctx.fill(); }
  isik(ctx, 540, 600, 800, '#fff6e0', 0.12);
};

// --- merdivende oturan Arda (3. kat sahanlığı) ---
const AX = 860, OTUR = 1380, AYAK = 1540, AS = 0.85;
function oturanArda(c, s, o = {}) {
  return Y.oturan(c, 'ARDA', AX, OTUR, AYAK, AS, { t: s.t, goz: s.goz('ARDA'), agiz: s.agiz('ARDA', 1.2), bakis: o.bakis || [-0.55, -0.1], don: o.don == null ? -0.2 : o.don, egim: o.egim || 0,
    ifade: o.ifade || { gulus: 0.85 }, kolL: o.kolL || [-14, -70], kolR: o.kolR || [-14, -70], onEl: o.onEl, sonEl: o.sonEl });
}
function defterTut(s, kalk, o = {}) { // iki elin arasında, sayfa izleyiciye dönük küçük defter
  return (c, eL, eR) => {
    const cx = (eL[0] + eR[0]) / 2, cy = Math.max(eL[1], eR[1]) + lerp(120, 70, kalk);
    D.resimDefteri(c, cx, cy, 230, 175, -0.08 * (1 - kalk), (cc, w, h) => D.resim1(cc, w, h, o.f == null ? 1 : o.f, s.t));
  };
}
// 15 — Arda basamakta mum boyayla çizer, defteri kaldırır: "Abla, bak! Dün geceyi çizdim!"
S[15] = (ctx, s) => {
  O.kamera(ctx, s, { x: 820, y: 1180, z: 1.4 }, { x: 820, y: 1120, z: 1.6 }, { ease: yumusak });
  const kalk = cikis(kis((s.u - 0.15) / 0.4));
  B.sahanlik(ctx, { t: s.t, kapiNo: 6, onPlan: (c) => {
    // basamakta mum boyalar (Arda'nın yanında)
    for (const [x, y, r, k] of [[1010, 1368, 0.3, '#c0392b'], [1045, 1366, -0.2, '#e8b04a'], [1075, 1369, 0.6, '#3f6fb5']]) { c.save(); c.translate(x, y); c.rotate(r); sekil(c, yuvarlakDik(-22, -7, 44, 14, 6), k, { lw: 2.5 }); c.restore(); }
    oturanArda(c, s, { kolL: [lerp(-8, -30, kalk), lerp(-60, -100, kalk)], kolR: [lerp(-8, -30, kalk), lerp(-60, -100, kalk)], onEl: defterTut(s, kalk) });
  } });
  gunIsik(ctx);
};

// 16 — Resim yakın: bıyıklı amca ve elinde kürekle merdiven inen gözlüklü kız (mum boya kendiliğinden belirir)
const merdivenB = () => O.onbellek('b02_merdivenB', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-820, -1150); B.sahanlik(c, { t: 0, kapiNo: 6 }); isik(c, 900, 700, 900, '#ffe1a8', 0.2); }, W, H, 12);
S[16] = (ctx, s) => {
  ctx.drawImage(merdivenB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.1 }, { ease: yumusak, el: 0.7 });
  const f = kis((s.u - 0.15) / 2.4);
  D.resimDefteri(ctx, 540, 900, 860, 680, -0.035, (c, w, h) => D.resim1(c, w, h, f, s.t));
  O.el(ctx, 150, 1260, 0.55, 0.5, TEN_A, KAZAK, { ayna: true });
  O.el(ctx, 930, 1250, 0.55, -0.45, TEN_A, KAZAK);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.47, 400, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(20,10,10,${0.35 * kis((s.u - 1.2) / 1.5)})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// 17 — Arda yakın, neşeli: "Rıza amcaya yardım ediyordun!"
S[17] = (ctx, s) => {
  ctx.drawImage(merdivenB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 950, z: 1.06 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'ARDA', 540, 820, 1.9, { t: s.t, goz: s.goz('ARDA'), agiz: s.agiz('ARDA', 1.2), bakis: [-0.5, -0.15], don: -0.15, ifade: { gulus: 1, yanak: 0.4 }, bacak: false, kolL: 'yan', kolR: 'yan' });
  gunIsik(ctx, 0.6);
};

// 18 — Defne çömelmiş, yakın: "Arda... beni nerede gördün?"
S[18] = (ctx, s) => {
  ctx.drawImage(merdivenB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 975, z: 1.09 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'DEFNE', 520, 800, 1.6, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.55, 0.35], don: 0.22, egim: 0.06, ifade: { korku: 0.45, kasKalk: 0.6 }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  O.karartma(ctx, 0.05);
};

// 19 — Arda merdivenin dibini gösterir: "Bodruma iniyordun. Gözlerin kapalıydı ama."
S[19] = (ctx, s) => {
  O.kamera(ctx, s, { x: 660, y: 1220, z: 1.25 }, { x: 500, y: 1200, z: 1.05 }, { ease: yumusak, el: 0.6 });
  const g = cikis(kis((s.u - 0.1) / 0.35));
  B.sahanlik(ctx, { t: s.t, kapiNo: 6, onPlan: (c) => {
    oturanArda(c, s, { bakis: [-0.8, 0.35], don: -0.3, ifade: { gulus: 0.5 }, kolL: [lerp(7, 62, g), lerp(3, 6, g)], kolR: [-14, -70],
      sonEl: (cc, eL, eR) => D.resimDefteri(cc, eR[0] - 20, eR[1] - 70, 170, 130, 0.5, (c3, w, h) => D.resim1(c3, w, h, 1, s.t)) });
  } });
  gunIsik(ctx);
  isik(ctx, 40, 1420, 380, '#ff8a3a', 0.12); // aşağıdan sıcak bir sızıntı
};

// 20 — Arda sayfayı çevirir: "4" numaralı kapı, kırmızı mum boyayla halkalı. "Rıza amca dedi ki bu gece sıra dört numarada."
S[20] = (ctx, s) => {
  ctx.drawImage(merdivenB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.14 }, { ease: yumusak, el: 0.7 });
  const p = ioCubic(kis((s.u - 0.08) / 0.45));
  const ikinci = p >= 0.5, sy = ikinci ? (p - 0.5) * 2 : 1 - p * 2;
  D.resimDefteri(ctx, 540, 900, 860, 680, -0.035, (c, w, h) => (ikinci ? D.resim2(c, w, h, kis((s.u - 0.35) / 1.6), s.t) : D.resim1(c, w, h, 1, s.t)), { sayfaOlcek: Math.max(0.02, sy) });
  O.el(ctx, 150, 1260, 0.55, 0.5, TEN_A, KAZAK, { ayna: true });
  O.el(ctx, 930, 1250, 0.55, -0.45, TEN_A, KAZAK);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.47, 380, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(25,8,8,${0.5 * kis((s.u - 0.8) / 1.5)})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// 21 — Gündüz bodrum kapısı; altından turuncu ışık. Rıza: "Kazan dün gece aç kaldı."
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 600, y: 1080, z: 1.0 }, { x: 510, y: 1260, z: 1.5 }, { ease: yumusak, el: 0.6 });
  const sz = 0.8 + 0.2 * Math.sin(s.t * 3);
  B.bodrumKapi(ctx, { t: s.t, isik: 0.75, sizinti: sz });
  O.karartma(ctx, 0.06);
  isik(ctx, 510, 1530, 520, '#ff8a3a', 0.3 * sz);
};

module.exports = S;
