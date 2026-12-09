// 16 YAŞINDAYDIM 5. Bölüm — Çekim 11–24: köy fenerlerle dereye iner; ıslak Hüsnü buzda Gülizar'ı tutar;
// Fadime, Berfin, Zelal; "O kız benim!" — buz çatlar, Hüsnü kara suya düşer; sabaha kadar aranır.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=05 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const E = require('./ortak5');
const { W, H, kis, lerp, ioCubic, yumusak, cikis, sekil, elips, rgba } = C;

const S = {};
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');
const gece = (c, I = [], g = 0.66) => { A.karanlik(c, [[860, 420, 900, 0.35], ...HI, ...I], g, '6,10,24'); HI.length = 0; };
// ıslak: düşen damlalar + ayak dibinde su birikintisi
function islak(c, x, zy, sc, t) {
  c.fillStyle = rgba('#1a2436', 0.6); c.beginPath(); c.ellipse(x, zy + 4, 130 * sc, 22 * sc, 0, 0, 7); c.fill();
  c.fillStyle = rgba('#cfe4ff', 0.8);
  for (let i = 0; i < 9; i++) { const f = (t * 1.4 + i / 9) % 1, dx = (i % 2 ? 1 : -1) * (30 + (i * 37) % 70) * sc, y0 = zy - (380 + (i * 61) % 200) * sc; c.beginPath(); c.ellipse(x + dx, y0 + f * (zy - y0), 3.5, 6, 0, 0, 7); c.fill(); }
}
const HI = [];
const husnu = (c, s, x, zy, sc, o = {}) => { HI.push([x, zy - 420 * sc, 520 * sc / 0.62, 0.55]); A.kisi(c, s, 'HUSNU', x, zy, sc, { bakis: [0.6, 0.05], don: 0.2, ifade: { kas: 0.8 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.3, ...o }); islak(c, x, zy, sc, s.t); };
// uzak kıyıda fenerli köylüler
const kiyidakiler = (c, s, I, n = 6, x0 = 140) => {
  const AD = ['MUHTAR', 'KADIN', 'NINE', 'SOFOR', 'BABA', 'KADIN', 'MUHTAR'];
  for (let i = 0; i < n; i++) E.koyluFener(c, s, AD[i], x0 + i * 140 + (i % 2) * 20, 1335 + (i % 2) * 10, 0.26, { bakis: [0, 0.1] }, I);
};
const fadime = (c, s, x, zy, sc, I, o = {}) => E.koyluFener(c, s, 'FADIME', x, zy, sc, { bakis: [-0.6, 0], don: -0.3, ifade: { kas: 0.5 }, ...o }, I);
const buzFener = (c, s, x, y, sc, I) => { A.gazLambasi(c, x, y, sc, s.t, 1); I.push([x, y - 128 * sc, 520, 1]); };

// 11 — Fener kafilesi köyden dereye iner. "Bütün köy fenerleriyle / dereye indi."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1100, z: 1.0 }, { x: 540, y: 1260, z: 1.08 }, { ease: yumusak, el: 0.4 });
  E.fenerKafile(c, s, { p: s.u / s.d });
};

// 12 — Buzda ıslak Hüsnü doğrulur; deliğin başında. Gülizar geri çekilir. "Hüsnü buzdan / çıkmıştı."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1400, z: 1.0 }, { x: 520, y: 1420, z: 1.08 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, 0, 0.5) * 6 });
  E.buzDere(c, s, { delik: { x: 300, y: 1830, r: 180 } });
  const I = [];
  buzFener(c, s, 860, 1800, 0.6, I);
  const dog = cikis(kis(s.u / 1.4));
  husnu(c, s, 400, 1760, 0.64, { egim: lerp(0.18, 0, dog), bakis: [0.7, lerp(0.5, 0.05, dog)], ifade: { kas: 0.9 } });
  const g = cikis(kis((s.u - 0.6) / 1.2));
  A.kisi(c, s, 'GULIZAR', lerp(680, 740, g), 1760, 0.62, { yuru: g > 0 && g < 1 ? -s.t * 4 : null, bakis: [-0.8, 0], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', ruzgar: 0.4 });
  gece(c, I);
};

// 13 — Hüsnü Gülizar'ın bileğini yakalar. "Nereye, Gülizar? / Daha işimiz bitmedi."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1420, z: 1.12 }, { x: 520, y: 1430, z: 1.18 }, { ease: yumusak, el: 0.4 });
  E.buzDere(c, s, { delik: { x: 180, y: 1860, r: 160 } });
  const I = [];
  buzFener(c, s, 820, 1820, 0.6, I);
  const yak = kis((s.u - 0.2) / 0.3);
  husnu(c, s, 400, 1760, 0.64, { bakis: [0.8, 0.05], don: 0.3, ifade: { kas: 0.8, gulus: 0.3 }, kolR: yak > 0.5 ? [68, -14] : 'yan' });
  A.kisi(c, s, 'GULIZAR', 610, 1760, 0.62, { bakis: [-0.8, 0], don: -0.3, egim: -0.04, ifade: { korku: 0.9, kas: 0.4 }, kolL: yak > 0.5 ? [52, -8] : 'saril', kolR: 'saril', ruzgar: 0.4 });
  gece(c, I);
};

// 14 — Zelal kıyıdan buza koşar; arkada fenerli köylüler dizilir. "Bırak onu! / Bütün köy burada!"
S[14] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1400, z: 1.0 }, { x: 560, y: 1400, z: 1.05 }, { ease: yumusak, el: 0.5 });
  E.buzDere(c, s, { delik: { x: 140, y: 1860, r: 150 } });
  const I = [];
  kiyidakiler(c, s, I);
  husnu(c, s, 300, 1760, 0.62, { bakis: [0.8, 0], don: 0.3, kolR: [68, -14] });
  A.kisi(c, s, 'GULIZAR', 500, 1760, 0.6, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: 0.9 }, kolL: [52, -8], kolR: 'saril' });
  const g = cikis(kis(s.u / 0.8));
  A.kisi(c, s, 'ZELAL_GECE', lerp(980, 850, g), 1770, 0.62, { yuru: g > 0 && g < 1 ? s.t * 10 : null, bakis: [-0.8, 0], don: -0.35, egim: 0.04, ifade: { kas: 1, yas: 0.4 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.7, nefes: true });
  gece(c, I, 0.62);
};

// 15 — Hüsnü bağırır, serbest elini kalabalığa savurur. "Dağılın! / Bu benim evimin işi!"
S[15] = (c, s) => {
  O.kamera(c, s, { x: 480, y: 1430, z: 1.14 }, { x: 480, y: 1430, z: 1.2 }, { ease: yumusak, el: 0.5, sars: B.darbe(s.u, 0.2, 0.4) * 3 });
  E.buzDere(c, s);
  const I = [];
  kiyidakiler(c, s, I, 5, 200);
  const sav = Math.sin(kis(s.u / 0.6) * Math.PI);
  husnu(c, s, 400, 1760, 0.66, { bakis: [0.2, -0.1], don: 0.1, ifade: { kas: 1, kizgin: 1 }, kolL: [lerp(20, 120, sav), -20], kolR: [68, -14] });
  A.kisi(c, s, 'GULIZAR', 620, 1760, 0.62, { bakis: [-0.8, 0.2], don: -0.3, ifade: { korku: 0.8 }, kolL: [52, -8], kolR: 'saril' });
  gece(c, I, 0.62);
};

// 16 — Fadime fenerle öne çıkar; yanında Berfin. "Senin evin yıllardır / bu köyün yarası, Hüsnü."
S[16] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1420, z: 1.1 }, { x: 600, y: 1420, z: 1.16 }, { ease: yumusak, el: 0.4 });
  E.buzDere(c, s);
  const I = [];
  kiyidakiler(c, s, I, 6, 220);
  const g = cikis(kis(s.u / 1.0));
  fadime(c, s, lerp(700, 600, g), 1760, 0.64, I, { yuru: g > 0 && g < 1 ? s.t * 5 : null, ifade: { kas: 0.7 } });
  A.kisi(c, s, 'BERFIN_GECE', 820, 1770, 0.6, { bakis: [-0.6, -0.1], don: -0.3, ifade: { korku: 0.5 }, kolL: 'saril', kolR: 'saril' });
  gece(c, I, 0.64);
};

// 17 — Gülizar Berfin'i görür; Hüsnü'nün elindeyken gözleri dolar. "Hilal... / Kızım."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1420, z: 1.0 }, { x: 540, y: 1420, z: 1.04 }, { ease: yumusak, el: 0.4 });
  E.buzDere(c, s);
  const I = [];
  husnu(c, s, 200, 1760, 0.62, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.6 }, kolR: [68, -14] });
  A.kisi(c, s, 'GULIZAR', 400, 1760, 0.62, { bakis: [0.8, 0.1], don: 0.3, ifade: { yas: 1, gulus: 0.3 }, kolL: 'yan', kolR: [40, -40] });
  A.kisi(c, s, 'BERFIN_GECE', 760, 1770, 0.6, { bakis: [-0.7, -0.1], don: -0.3, ifade: { kasKalk: 0.8 }, kolL: 'yan', kolR: 'yan' });
  fadime(c, s, 900, 1760, 0.58, I);
  gece(c, I, 0.64);
};

// 18 — Berfin Zelal'in eteğine sığınır. "Abla... / bu kadın kim?"
S[18] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1450, z: 1.14 }, { x: 640, y: 1450, z: 1.2 }, { ease: yumusak, el: 0.4 });
  E.buzDere(c, s);
  const I = [];
  fadime(c, s, 380, 1760, 0.62, I, { bakis: [0.6, 0], don: 0.3, ifade: { yas: 0.3 } });
  A.kisi(c, s, 'BERFIN_GECE', 640, 1770, 0.6, { bakis: [0.7, -0.4], don: 0.3, ifade: { kasKalk: 1, korku: 0.4 }, kolL: 'yan', kolR: [40, -20] });
  A.kisi(c, s, 'ZELAL_GECE', 800, 1770, 0.62, { bakis: [-0.7, 0.4], don: -0.3, ifade: { yas: 0.5 }, kolL: [30, -30], kolR: 'yan', nefes: true });
  gece(c, I, 0.64);
};

// 19 — Zelal Berfin'e eğilir, ellerini tutar. "Seni dünyaya getiren kadın, / Berfin."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1460, z: 1.2 }, { x: 700, y: 1470, z: 1.26 }, { ease: yumusak, el: 0.4 });
  E.buzDere(c, s);
  const I = [];
  buzFener(c, s, 480, 1800, 0.55, I);
  A.kisi(c, s, 'BERFIN_GECE', 620, 1770, 0.6, { bakis: [0.6, -0.4], don: 0.3, ifade: { kasKalk: 1, yas: 0.4 }, kolL: 'yan', kolR: 'onde' });
  A.kisi(c, s, 'ZELAL_GECE', 790, 1770, 0.62, { bakis: [-0.6, 0.5], don: -0.35, egim: -0.12, ifade: { yas: 0.8, gulus: 0.3 }, kolL: [40, -50], kolR: 'onde', nefes: true });
  gece(c, I, 0.66);
};

// 20 — Hüsnü Gülizar'ı bırakır, Berfin'e atılır (vuruş); ayağının altında buz çatlamaya başlar. "O kız / benim!"
S[20] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 1.37);
  O.kamera(c, s, { x: 540, y: 1420, z: 1.02 }, { x: 540, y: 1430, z: 1.04 + B.yumruk(s.u, V, 0.1) }, { ease: yumusak, el: 0.5, sars: B.darbe(s.u, V, 0.5) * 8 });
  const g = ioCubic(kis((s.u - 0.3) / 1.1)), hx = lerp(260, 520, g);
  E.buzDere(c, s, { catlak: { x: hx, y: 1770, p: kis((s.u - 1.4) / 0.8) } });
  const I = [];
  A.kisi(c, s, 'GULIZAR', 170, 1760, 0.58, { bakis: [0.8, 0], don: 0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'yan', kolR: 'isaret' });
  husnu(c, s, hx, 1770, 0.64, { yuru: g > 0 && g < 1 ? s.t * 10 : null, egim: 0.1 * g, bakis: [0.8, 0.1], don: 0.3, ifade: { kas: 1, kizgin: 1 }, kolL: 'yan', kolR: g > 0.4 ? 'isaret' : 'yan', sonEl: tespihSag(s) });
  A.kisi(c, s, 'BERFIN_GECE', 860, 1780, 0.58, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril' });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1770, 0.62, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: 0.8, kas: 0.6 }, kolL: [70, -10], kolR: 'yan', nefes: true });
  buzFener(c, s, 980, 1800, 0.5, I);
  gece(c, [...I, [hx, 1400, 500, 0.5]], 0.62);
};

// 21 — Çatlak (insert): Hüsnü'nün çizmesinin altında buz yarılır.
S[21] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 900, z: 1.0 }, { x: 500, y: 920, z: 1.14 }, { ease: (x) => x, el: 0.4, sars: 5 });
  E.catlakYakin(c, s, { p: kis(s.u / s.d) });
};

// 22 — Geniş: buz kırılır, Hüsnü kara suya gömülür; su sıçrar. "Buz bu kez / onu bırakmadı."
S[22] = (c, s) => {
  const SU = A.efektAn(s, 'su_sicrama', 0.05, 0.15);
  O.kamera(c, s, { x: 540, y: 1400, z: 1.04 }, { x: 540, y: 1420, z: 1.0 }, { ease: yumusak, el: 0.5, sars: B.darbe(s.u, SU, 0.6) * 8 });
  const HX = 520, HY = 1790;
  E.buzDere(c, s, { delik: { x: HX, y: HY, r: 200, a: lerp(0.4, 1, kis(s.u / 0.3)) } });
  const I = [];
  kiyidakiler(c, s, I, 6, 160);
  const bat = kis((s.u - SU) / 0.4);
  if (bat < 1) {
    c.save(); c.beginPath(); c.rect(-1000, -1000, 3200, HY + 1000 - 6); c.clip();
    husnu(c, s, HX, HY + bat * 640, 0.62, { bakis: [0, -0.6], egim: 0.05, ifade: { korku: 1, kasKalk: 1, kizgin: 1 }, kolL: 'uzan', kolR: 'uzan' });
    c.restore();
  }
  // sıçrama
  const f = kis((s.u - SU) / 0.9);
  if (f > 0 && f < 1) { c.fillStyle = rgba('#d8ecff', 0.85 * (1 - f)); for (let i = 0; i < 18; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 17), v = 200 + (i * 53) % 200; c.beginPath(); c.arc(HX + Math.cos(a) * v * f, HY + Math.sin(a) * v * f * 1.4 + 500 * f * f, 9, 0, 7); c.fill(); } }
  A.kisi(c, s, 'GULIZAR', 160, 1770, 0.58, { bakis: [0.8, 0.3], don: 0.3, ifade: { korku: 1 }, kolL: 'saril', kolR: 'saril' });
  A.kisi(c, s, 'ZELAL_GECE', 860, 1780, 0.6, { bakis: [-0.8, 0.3], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.kisi(c, s, 'BERFIN_GECE', 960, 1790, 0.54, { bakis: [-0.6, 0.2], don: -0.3, ifade: { korku: 1 }, kolL: 'saril', kolR: 'saril' });
  gece(c, [...I, [HX, HY - 100, 500, 0.5]], 0.62);
};

// 23 — Fadime bağırır; köylüler sırıklarla buza koşar. "Sırık getirin! / Çabuk!"
const sirik = (q, eL, eR) => { C.cizgi(q, [[eR[0] - 200, eR[1] + 90], [eR[0] + 220, eR[1] - 110]], 12, '#6a4a30'); };
S[23] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1420, z: 1.04 }, { x: 560, y: 1420, z: 1.1 }, { ease: yumusak, el: 0.6 });
  E.buzDere(c, s, { delik: { x: 300, y: 1860, r: 200 } });
  const I = [];
  const g = (k) => cikis(kis((s.u - k * 0.2) / 1.6));
  [['MUHTAR', 940, 760, 1560], ['SOFOR', 960, 860, 1600], ['BABA', 930, 680, 1620]].forEach(([ad, x0, x1, zy], i) => {
    const f = g(i); A.kisi(c, s, ad, lerp(x0, x1, f), zy, 0.44, { yuru: f > 0 && f < 1 ? s.t * 9 : null, bakis: [-0.8, 0.1], don: -0.3, kolL: 'yan', kolR: 'tut', sonEl: sirik });
  });
  fadime(c, s, 500, 1770, 0.64, I, { bakis: [0.6, -0.1], don: 0.3, ifade: { kas: 1, kizgin: 1 }, kolL: 'isaret' });
  gece(c, [...I, [800, 1400, 500, 0.5]], 0.64);
};

// 24 — Kara su (insert): buzun altında yalnız kabarcıklar; fener ışıkları geçip gider. "Sabaha kadar aradılar. / Hüsnü'yü bulamadılar."
S[24] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1100, z: 1.12 }, { ease: (x) => x, el: 0.3 });
  E.karaSu(c, s, { p: kis((s.u - 2.5) / 2.2) });
};

module.exports = S;
