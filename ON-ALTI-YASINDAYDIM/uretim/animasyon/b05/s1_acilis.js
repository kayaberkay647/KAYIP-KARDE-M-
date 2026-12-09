// 16 YAŞINDAYDIM 5. Bölüm — Çekim 1–10: buz deliği; Gülizar buzda "Şirin'e selam söyle, ağa"; buzdan uzanan el;
// Hatice kapıyı açar; Zelal koridordan koşar; avluda Fadime, fenerli köylüler ve Berfin.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=05 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const R = require('../b03/oda3');
const E4 = require('../b04/ortak4');
const E = require('./ortak5');
const { W, H, kis, lerp, ioCubic, yumusak, cikis, sekil, elips, rgba } = C;

const S = {};
const AY = '170,190,255';
const flas = (c, g) => { if (g <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${Math.min(1, g)})`; c.fillRect(0, 0, W, H); c.restore(); };
const sonra = (u, V, h = 7) => (u >= V ? Math.exp(-(u - V) * h) : 0);
const sicrama = (c, x, y, f, n = 14, boy = 1) => {
  if (f <= 0 || f >= 1) return;
  c.fillStyle = rgba('#d8ecff', 0.9 * (1 - f));
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * i / (n - 1)), v = (220 + (i * 53) % 160) * boy; c.beginPath(); c.arc(x + Math.cos(a) * v * f, y + Math.sin(a) * v * f + 600 * f * f * boy, 8 * boy, 0, 7); c.fill(); }
};

// 1 — Buzda kara delik, yan yatmış fener; buz çatlar, su kıpırdar. Vuruş. "O gece yükselen çığlık / Gülizar'ın değildi."
S[1] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.51);
  O.kamera(c, s, { x: 540, y: 1100, z: 1.0 }, { x: 560, y: 1040, z: 1.22 + B.yumruk(s.u, V, 0.12) }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, 0.0, 0.5) * 6 + B.darbe(s.u, V, 0.4) * 7 });
  E.buzDelikYakin(c, s, { kabarcik: kis((s.u - 1.4) / 1.5), fener: A.titre(s.t * 2) });
  A.karanlik(c, [[760, 1300, 800, 1], [540, 980, 500, 0.35]], 0.62);
  flas(c, 0.6 * sonra(s.u, V, 9));
};

// 2 — Gülizar buzun üstünde, deliğin başında; fener ayağının dibinde; aşağı bakar, fısıldar. "Şirin'e selam söyle, / ağa."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1460, z: 1.14 }, { x: 560, y: 1480, z: 1.22 }, { ease: yumusak, el: 0.3 });
  E.buzDere(c, s, { delik: { x: 400, y: 1920, r: 210 } });
  // kabarcıklar
  c.fillStyle = rgba('#a8c8e8', 0.7); for (let i = 0; i < 8; i++) { const f = (s.t * 1.3 + i * 0.41) % 1; c.beginPath(); c.arc(350 + (i * 31) % 110, 1930 - f * 30, 5 + (i % 3) * 2, 0, 7); c.fill(); }
  A.kisi(c, s, 'GULIZAR', 640, 1760, 0.62, { bakis: [-0.6, 0.7], don: -0.25, egim: 0.04, ifade: { kas: 0.4, gulus: 0.15 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.4 });
  A.gazLambasi(c, 800, 1800, 0.62, s.t, 1);
  A.karanlik(c, [[800, 1720, 700 * A.titre(s.t), 1], [860, 420, 900, 0.4]], 0.66, '6,10,24');
};

// 3 — Deliğin kenarını bir el kavrar (su sıçrar). Vuruş + flaş. "Ama buzun altından / bir el uzandı."
S[3] = (c, s) => {
  const SU = A.efektAn(s, 'su_sicrama', 0.05, 0.2), V = A.efektAn(s, 'korku_vurus', 0.03, 2.75);
  O.kamera(c, s, { x: 540, y: 1080, z: 1.06 }, { x: 560, y: 1160, z: 1.26 + B.yumruk(s.u, V, 0.14) }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, SU, 0.4) * 6 + B.darbe(s.u, V, 0.5) * 9 });
  E.buzDelikYakin(c, s, { el: kis((s.u - SU) / 1.4), kabarcik: 1, fener: 1 });
  sicrama(c, 560, 1220, kis((s.u - SU) / 0.8), 16, 1.4);
  A.karanlik(c, [[760, 1300, 800, 1], [560, 1150, 500, 0.6]], 0.58);
  flas(c, sonra(s.u, V, 6));
};

// 4 — (flaş) Gece, kilitli oda: kilit döner, kapı açılır; eşikte fenerli Hatice. "Kalk kızım! / Ağa dereden dönmedi."
const haticeKapi = (c, s, o = {}) => {
  A.kisi(c, s, 'HATICE', R.HX, R.HZ, R.HS, { bakis: [-0.7, 0.1], don: -0.2, ifade: { korku: 0.5, kasKalk: 0.8 }, kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t), ...o });
  return A.lambaAlevi('HATICE', R.HX, R.HZ, R.HS, 'fener', s.t);
};
S[4] = (c, s) => {
  const KA = A.efektAn(s, 'kilit_acilir', 0.35, 0.35);
  O.kamera(c, s, { x: 660, y: 1280, z: 1.04 }, { x: 680, y: 1280, z: 1.1 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, KA, 0.3) * 4 });
  const ac = ioCubic(kis((s.u - KA) / 0.8));
  R.oda(c, s, { kapiAcik: ac, sabah: 0.7, renk: AY, besikX: 560 });
  let L = null;
  if (ac > 0.03) { c.save(); c.beginPath(); c.rect(R.KO.kx + R.KO.kw * (1 - ac), -2000, 4000, 6000); c.clip(); L = haticeKapi(c, s); c.restore(); }
  const don = kis((s.u - KA) / 0.4);
  A.kisi(c, s, 'ZELAL_GECE', 600, 1700, 0.7, { yon: don > 0.5 ? undefined : 'arka', bakis: [0.8, -0.05], don: 0.35, ifade: { korku: 0.8, kasKalk: 1 }, kolL: 'yan', kolR: 'yan', nefes: true });
  A.karanlik(c, [[620, 900, 700, 0.6], ...(L ? [[L[0], L[1], 800 * ac, 1]] : [])], 0.84);
  flas(c, 1 - kis(s.u / 0.35));
};

// 5 — Zelal etrafına bakınır; Hatice eşikte. "Gülizar? / Gülizar nerede?"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1280, z: 1.08 }, { x: 700, y: 1280, z: 1.14 }, { ease: yumusak, el: 0.5 });
  R.oda(c, s, { kapiAcik: 1, sabah: 0.7, renk: AY, besikX: 560 });
  const L = haticeKapi(c, s);
  const bak = Math.sin(s.t * 3) > 0 ? -0.7 : 0.7;
  A.kisi(c, s, 'ZELAL_GECE', 640, 1700, 0.7, { bakis: [bak, 0], don: bak * 0.3, ifade: { korku: 0.9, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[620, 900, 700, 0.5], [L[0], L[1], 800, 1]], 0.82);
};

// 6 — Hatice içeri bir adım; feneri Zelal'e uzatır. "Dereye koş. / Ben köyü kaldırırım."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1300, z: 1.06 }, { x: 710, y: 1300, z: 1.12 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 0.7, renk: AY, besikX: 560 });
  const g = cikis(kis(s.u / 0.8)), hx = lerp(R.HX, 820, g), hz = lerp(R.HZ, 1680, g), hs = lerp(R.HS, 0.66, g);
  A.kisi(c, s, 'HATICE', hx, hz, hs, { yuru: g > 0 && g < 1 ? s.t * 6 : null, bakis: [-0.8, 0.05], don: -0.3, ifade: { kas: 0.7 }, kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t) });
  const L = A.lambaAlevi('HATICE', hx, hz, hs, 'fener', s.t);
  A.kisi(c, s, 'ZELAL_GECE', 560, 1700, 0.7, { bakis: [0.8, -0.05], don: 0.35, ifade: { korku: 0.6, kasKalk: 0.8, kas: 0.3 }, kolL: 'yan', kolR: 'yan', nefes: true });
  A.karanlik(c, [[620, 900, 600, 0.4], [L[0], L[1], 820, 1]], 0.82);
};

// 7 — Zelal karanlık koridordan bize doğru koşar, saçları uçuşur. "İlk kez o kapıdan / koşarak çıktım."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1240, z: 1.0 }, { x: 540, y: 1300, z: 1.04 }, { ease: (x) => x, el: 0.8 });
  A.konakKoridor(c, s, { lamba: 0.4, kapiIsik: 0.6 });
  const zy = lerp(1260, 1700, ioCubic(kis(s.u / (s.d - 0.2)))), sc = B.korSc(zy);
  A.kisi(c, s, 'ZELAL_GECE', 540, zy, sc, { yuru: s.t * 11, bakis: [0, -0.05], egim: 0.07, ifade: { korku: 0.6, kas: 0.5 }, kolL: 'yan2', kolR: 'yan2', ruzgar: 1, nefes: true });
};

// köylüler (fenerli) bahçe kapısında
const kapidakiler = (c, s, isiklar, kay = 0) => {
  [['MUHTAR', 300, 1600], ['KADIN', 470, 1590], ['NINE', 640, 1600], ['SOFOR', 790, 1610]].forEach(([ad, x, zy], i) => E.koyluFener(c, s, ad, x + kay, zy, 0.34, { bakis: [0.1 * (i - 1.5), 0.1] }, isiklar));
};

// 8 — Avlu, gece: bahçe kapısında fenerli köylüler; önde fenerli Fadime ve Berfin; Zelal sağdan girer. "Üç gecedir bu kapıyı / gözlüyorum, kızım."
S[8] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1360, z: 1.0 }, { x: 560, y: 1380, z: 1.05 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  O.gece(c, 0.55, '#2a3458');
  const I = [];
  kapidakiler(c, s, I);
  E.koyluFener(c, s, 'FADIME', 380, 1800, 0.62, { bakis: [0.7, 0], don: 0.3, ifade: { kas: 0.3, gulus: 0.15 } }, I);
  A.kisi(c, s, 'BERFIN_GECE', 230, 1810, 0.62, { bakis: [0.7, 0], don: 0.3, ifade: { kasKalk: 0.8 }, kolL: 'yan', kolR: 'yan' });
  const g = cikis(kis(s.u / 0.9));
  A.kisi(c, s, 'ZELAL_GECE', lerp(1000, 820, g), 1800, 0.64, { yuru: g > 0 && g < 1 ? s.t * 8 : null, bakis: [-0.8, 0], don: -0.35, ifade: { korku: 0.4, kasKalk: 0.8 }, kolL: 'yan', kolR: 'yan', nefes: true, ruzgar: 0.5 });
  A.karanlik(c, [...I, [860, 420, 600, 0.3]], 0.72, '6,10,24');
};

// 9 — Berfin Zelal'e koşar; Zelal kollarını açar. "Abla! / Ablaaa!"
S[9] = (c, s) => {
  O.kamera(c, s, { x: 580, y: 1400, z: 1.06 }, { x: 600, y: 1400, z: 1.1 }, { ease: yumusak, el: 0.5 });
  B.bahce(c, s);
  O.gece(c, 0.55, '#2a3458');
  const I = [];
  kapidakiler(c, s, I);
  E.koyluFener(c, s, 'FADIME', 300, 1800, 0.62, { bakis: [0.7, 0], don: 0.3, ifade: { gulus: 0.3 } }, I);
  const g = ioCubic(kis((s.u - 0.1) / 1.6));
  A.kisi(c, s, 'BERFIN_GECE', lerp(420, 700, g), 1810, 0.62, { yuru: g > 0 && g < 1 ? s.t * 12 : null, bakis: [0.8, -0.1], don: 0.35, egim: 0.06, ifade: { yas: 0.8, gulus: 0.4 }, kolL: 'isaret', kolR: 'isaret' });
  A.kisi(c, s, 'ZELAL_GECE', 880, 1800, 0.64, { bakis: [-0.8, 0.1], don: -0.35, ifade: { yas: 0.9, gulus: 0.5 }, kolL: [60, -20], kolR: [60, -20], nefes: true });
  A.karanlik(c, [...I, [740, 1500, 500, 0.4]], 0.72, '6,10,24');
};

// 10 — Fadime fenerini başının üstüne kaldırır, köylülere döner. "Herkes dereye! / Fenerleri yakın!"
S[10] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1380, z: 1.04 }, { x: 540, y: 1360, z: 1.1 }, { ease: yumusak, el: 0.5 });
  B.bahce(c, s);
  O.gece(c, 0.55, '#2a3458');
  const I = [];
  kapidakiler(c, s, I);
  const kalk = kis((s.u - 0.2) / 0.4);
  E.koyluFener(c, s, 'FADIME', 520, 1790, 0.64, { bakis: [-0.2, -0.3], don: -0.1, ifade: { kas: 0.8 }, kolR: kalk > 0.5 ? 'uzan' : 'fener' }, I);
  A.kisi(c, s, 'BERFIN_GECE', 820, 1810, 0.6, { bakis: [-0.5, -0.2], don: -0.3, kolL: 'saril', kolR: 'saril' });
  A.kisi(c, s, 'ZELAL_GECE', 940, 1800, 0.6, { bakis: [-0.6, -0.1], don: -0.3, ifade: { kas: 0.5 }, kolL: 'yan', kolR: 'yan', nefes: true });
  A.karanlik(c, [...I, [860, 420, 600, 0.3]], 0.72, '6,10,24');
};

module.exports = S;
