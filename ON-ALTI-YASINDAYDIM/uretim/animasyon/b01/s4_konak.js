// 16 YAŞINDAYDIM 1. Bölüm — Çekim 29–37: Hüsnü'nün konağı; Hatice'nin iki kuralı, kilitli kapı, yer sofrası, Zelal'in odası
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('./ortak1');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
// ---- hol yerleşimi ----
const HZ = 1720; // holde ayak çizgisi
const HT = { sc: 0.84 }, ZG = { sc: 0.8 };
const tespihH = (s, hiz = 1) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.12 + Math.sin(s.t * 2 * hiz) * 0.1, s.t * hiz, '#3a2a22');
const hatice = (c, s, x, o = {}) => A.kisi(c, s, 'HATICE', x, HZ, HT.sc, { bakis: [0.6, 0], don: 0.25, ifade: { kas: 0.5 }, kolL: 'onde', kolR: [10, -70], sonEl: tespihH(s), ...o });
const zelalH = (c, s, x, o = {}) => A.kisi(c, s, 'ZELAL_GELIN', x, HZ, ZG.sc, { bakis: [-0.6, 0.15], don: -0.25, ifade: { kas: -0.6, korku: 0.3 }, kolL: 'onde', kolR: 'onde', ...o });
const holIsik = (c, L, ek = []) => A.konakKarart(c, [...L, [560, 1300, 1000, 0.55], ...ek], 0.8);

// 29 — Siyahtan: tepede taş konak, alacakaranlık, kargalar; uzakta kurt ulur. "Hüsnü'nün konağı / köyün en tepesindeydi."
S[29] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 930, z: 1.2 }, { ease: (x) => x, el: 0.3 });
  A.konakDis(c, s, { mum: A.titre(s.t, 0.7) });
  O.gece(c, 0.25, '#3a3050');
};

// 30 — Holde siyahlar içinde Hatice; karşısında al duvaklı Zelal. "Bana anne deme. / Ben sana gelin derim."
S[30] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.0 }, { x: 540, y: 1270, z: 1.07 }, { ease: yumusak, el: 0.4 });
  const L = A.konakHol(c, s);
  hatice(c, s, 330);
  zelalH(c, s, 760);
  holIsik(c, L);
};

// 31 — Hatice tespih çeker (tık tık). "Bu evde iki kural var, / gelin."
S[31] = (c, s) => {
  O.kamera(c, s, { x: 330, y: 1330, z: 1.3 }, { x: 330, y: 1340, z: 1.36 }, { ease: yumusak, el: 0.3 });
  const L = A.konakHol(c, s);
  hatice(c, s, 330, { sonEl: tespihH(s, 2.2), ifade: { kas: 0.7 } });
  holIsik(c, L);
};

// 32 — Hatice ağır ağır yaklaşır; ikinci kuralda eğilir. "Gece odandan çıkmazsın. / Kilitli odaya yaklaşmazsın."
S[32] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.0 }, { x: 640, y: 1290, z: 1.32 }, { ease: yumusak, el: 0.75, sars: s.u > 1.8 && s.u < 2.1 ? 2 : 0 });
  const L = A.konakHol(c, s);
  const p = ioCubic(kis((s.u - 0.3) / 1.3));
  const egil = kis((s.u - 1.8) / 0.4);
  hatice(c, s, lerp(330, 520, p), { yuru: p > 0 && p < 1 ? s.t * 7 : null, egim: 0.06 * egil, ifade: { kas: 0.6 + 0.3 * egil }, bakis: [0.7, 0.05] });
  zelalH(c, s, 760, { ifade: { kas: -0.7, korku: 0.3 + 0.5 * egil }, egim: -0.03 * egil });
  holIsik(c, L);
};

// 33 — Koridor: Zelal arkadan; koridorun sonunda asma kilitli kapı, kilit hafifçe kıpırdar. "Koridorun sonunda / kilitli bir kapı vardı."
S[33] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1190, z: 1.0 }, { x: 540, y: 1150, z: 1.12 }, { ease: yumusak, el: 0.6 });
  const sars = s.u > 1.55 && s.u < 2.15 ? 0.45 * Math.sin((s.u - 1.55) / 0.6 * Math.PI) : 0;
  const L = A.konakKoridor(c, s, { lamba: 0.9, kapiIsik: 0.35, sars });
  A.kisi(c, s, 'ZELAL_GELIN', 540, 1700, 0.74, { yon: 'arka', kolL: 'yan', kolR: 'yan' });
  A.karanlik(c, L, 0.8);
};

// 34 — Holde Zelal, gözü koridorda, sorar. "O oda kimin?"
S[34] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1300, z: 1.28 }, { x: 660, y: 1300, z: 1.32 }, { ease: yumusak, el: 0.3 });
  const L = A.konakHol(c, s);
  hatice(c, s, 520, { bakis: [0.6, 0.05] });
  zelalH(c, s, 760, { bakis: [s.u < 0.9 ? 0.5 : -0.5, -0.05], don: s.u < 0.9 ? 0.2 : -0.25, ifade: { kas: 0.4, korku: 0.25 }, kolL: 'yan', kolR: 'onde' });
  holIsik(c, L);
};

// 35 — Hatice, elinde gaz lambası, kilitli kapının önünde; soğuk. Arkasında kapı altındaki ışık söner. "Hiç kimsenin."
S[35] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.15 }, { x: 540, y: 1320, z: 1.25 }, { ease: yumusak, el: 0.6, sars: s.u > 0.6 && s.u < 0.8 ? 2 : 0 });
  const son = s.u > 1.5 ? 1 - kis((s.u - 1.5) / 0.15) : 1;
  const L = A.konakKoridor(c, s, { lamba: 0.4, kapiIsik: 0.8 * son });
  const kol = [22, -40];
  A.kisi(c, s, 'HATICE', 540, 1720, 0.76, { bakis: [0, 0.05], ifade: { kas: 0.75 }, kolL: 'onde', kolR: kol, sonEl: A.elLamba(s.t) });
  const [fx, fy] = A.lambaAlevi('HATICE', 540, 1720, 0.76, kol, s.t);
  A.karanlik(c, [...L, [fx, fy - 60, 760 * A.titre(s.t), 1]], 0.86);
};

// 36 — Yer sofrası: Hüsnü minderde yer, Zelal ayakta; "okul" der demez eli siniye iner. "Bu evde okul lafı / bir daha geçmeyecek."
S[36] = (c, s) => {
  const vur = s.u > 1.4 && s.u < 1.75;
  O.kamera(c, s, { x: 600, y: 1320, z: 1.05 }, { x: 600, y: 1330, z: 1.1 }, { ease: yumusak, el: 0.4, sars: vur ? 3 : 0 });
  const L = A.konakHol(c, s);
  A.minder(c, 340, 1630, 300);
  const kalk = kis((s.u - 1.0) / 0.3) * (1 - kis((s.u - 1.4) / 0.08));
  const kolR = s.u < 1.0 ? 'onde' : s.u < 1.4 ? [lerp(-10, 120, kalk), lerp(-62, -40, kalk)] : [62, -10];
  A.oturan(c, s, 'HUSNU', 340, 1590, 1750, 0.8, { bakis: s.u < 1.4 ? [0.3, 0.4] : [0.7, -0.05], don: 0.2, ifade: { kas: s.u < 1.4 ? 0.3 : 0.9 }, kolL: 'onde', kolR });
  c.save(); if (vur) c.translate(Math.sin(s.t * 90) * 3, 0); A.sini(c, 640, 1770, 0.9); c.restore();
  A.kisi(c, s, 'ZELAL_GELIN', 900, 1750, 0.8, { bakis: [-0.4, 0.5], don: -0.2, egim: 0.03, ifade: { kas: -0.8, korku: vur || s.u > 1.4 ? 0.6 : 0.2 }, kolL: 'onde', kolR: 'onde' });
  holIsik(c, L);
};

// 37 — Zelal küçük odasında, yer yatağının ucunda tek başına; sessizce ağlar. "O gün kimse bana / adımla seslenmedi."
S[37] = (c, s) => {
  O.kamera(c, s, { x: 380, y: 1320, z: 1.15 }, { x: 360, y: 1330, z: 1.2 }, { ease: yumusak, el: 0.4 });
  const L = A.zelalOda(c, s, { lamba: 0.85 });
  A.oturan(c, s, 'ZELAL_GELIN', 200, 1630, 1712, 0.78, { bakis: [0.1, 0.55], egim: 0.04, ifade: { kas: -0.9, yas: 1 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [...L, [230, 750, 520, 0.45]], 0.8);
};

module.exports = S;
