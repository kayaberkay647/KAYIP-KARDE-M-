// 16 YAŞINDAYDIM 4. Bölüm — Çekim 12–18: Hatice'nin sırrı: o da on altısında gelin; Hüsnü onun oğlu; kundağı karda taşıyıp bir kapıya bırakmış
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=04 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const R = require('../b03/oda3');
const E = require('./ortak4');
const { kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const sabahIsik = (c, ek = [], g = 0.64) => A.karanlik(c, [[440, 1350, 900, 1], [R.HX, 1250, 420, 0.6], ...ek], g);
const haticeOtur = (c, s, o = {}) => { const x = o.x || 600, zy = 1740, sc = 0.7; R.otur(c, s, 'HATICE', x, zy, sc, { bakis: [-0.6, 0.3], don: -0.25, ifade: { yas: 0.5 }, kolL: 'onde', kolR: 'onde', ...o }); };
const zelalAyakta = (c, s, o = {}) => A.kisi(c, s, 'ZELAL_GECE', 870, 1700, 0.7, { bakis: [-0.8, 0.2], don: -0.3, ifade: { kasKalk: 0.8, korku: 0.3 }, kolL: 'onde', kolR: 'onde', sonEl: E.elHalka(s.t * 0.1), ...o });

// 12 — Gülizar yerden doğrulur, Hatice'ye bakar. "Sen mi...? / Sen mi kurtardın onu?"
S[12] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1290, z: 1.04 }, { x: 600, y: 1300, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.sini(c, 790, 1690, 0.45);
  const d = ioCubic(kis(s.u / 0.8));
  R.otur(c, s, 'GULIZAR', 380, 1740, 0.72, { minder: false, bakis: [0.7, -0.2], don: 0.3, egim: lerp(0.12, 0.02, d), ifade: { korku: 0.3, yas: 0.8, kasKalk: 1 }, kolL: 'onde', kolR: 'onde', nefes: true });
  A.kisi(c, s, 'HATICE', 620, 1690, 0.68, { bakis: [-0.7, 0.3], don: -0.25, ifade: { yas: 0.5 }, kolL: 'onde', kolR: 'onde' });
  B.belAnahtar(c, 620 - 6 * 0.68, 1690, 0.68, s.t, 0, 0);
  zelalAyakta(c, s);
  sabahIsik(c);
};

// 13 — Hatice minderin kenarına çöker. "Ben de on altı yaşında / bu eve gelin geldim."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1310, z: 1.04 }, { x: 600, y: 1320, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  R.otur(c, s, 'GULIZAR', 380, 1740, 0.72, { minder: false, bakis: [0.7, 0], don: 0.3, ifade: { yas: 0.6 }, kolL: 'onde', kolR: 'onde' });
  haticeOtur(c, s, { bakis: [-0.2, 0.5], don: 0, egim: 0.05 });
  zelalAyakta(c, s);
  sabahIsik(c);
};

// 14 — Duvar (insert): çiziklerin arasında yarı silinmiş "HATİCE 16". "Ağanın babasına. / Oğlumu bu odada doğurdum."
S[14] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1150, z: 1.2 }, { x: 520, y: 880, z: 1.34 }, { ease: yumusak, el: 0.3 });
  B.duvarYakin(c, s, {});
  E.kaziIsim(c, 'HATİCE 16', 220, 880, 2.0, { a: 0.5, ciz: true, aci: 0.02 });
  A.karanlik(c, [[700, 900, 1100, 1]], 0.55);
};

// 15 — Hatice başını kaldırır (vuruş). "O oğul büyüdü... / Hüsnü Ağa oldu."
S[15] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.82);
  O.kamera(c, s, { x: 620, y: 1440, z: 1.4 }, { x: 620, y: 1440, z: 1.48 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  const k = ioCubic(kis((s.u - 0.8) / 1.0));
  haticeOtur(c, s, { bakis: [lerp(-0.1, 0.05, k), lerp(0.6, -0.05, k)], don: 0, egim: lerp(0.08, 0, k), ifade: { yas: 0.7, kas: 0.3 * k } });
  sabahIsik(c, [[600, 1400, 400, 0.5]]);
};

// 16 — Hatice Gülizar'a döner, sesi kırılır. "Bana 'Kızı dereye götür' dedi. / Götüremedim."
S[16] = (c, s) => {
  O.kamera(c, s, { x: 480, y: 1400, z: 1.22 }, { x: 470, y: 1410, z: 1.28 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  R.otur(c, s, 'GULIZAR', 330, 1740, 0.72, { minder: false, bakis: [0.7, 0], don: 0.3, ifade: { yas: 0.9 }, kolL: 'onde', kolR: 'onde', nefes: true });
  haticeOtur(c, s, { x: 600, bakis: [-0.8, 0.1], don: -0.3, ifade: { yas: 1 } });
  sabahIsik(c, [[460, 1400, 500, 0.5]]);
};

// 17 — Geçmiş: karlı gece; Hatice kundağı bağrına basmış, ışığı yanan uzak eve yürür. "Karda yürüdüm. Işığı yanan / ilk kapıya bıraktım."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1400, z: 1.0 }, { x: 600, y: 1380, z: 1.06 }, { ease: (x) => x, el: 0.3 });
  E.karliYol(c, s);
  const g = s.u / s.d;
  const x = lerp(260, 470, g), zy = lerp(1860, 1720, g), sc = lerp(0.72, 0.62, g);
  A.kisi(c, s, 'HATICE', x, zy, sc, { yuru: s.t * 4, bakis: [0.6, -0.1], don: 0.35, egim: 0.06, ifade: { yas: 0.6 }, kolL: 'onde', kolR: 'onde', sonEl: R.elKundak });
  E.karYagar(c, s.t * 1.3, 40, 0.9);
  A.karanlik(c, [[x, zy - 300, 700, 1], [870, 1110, 300, 1]], 0.4);
  R.gecmis(c, 0.75, 'rgba(110,130,170,');
};

// 18 — Gülizar Hatice'nin ellerine uzanır; ikisi ağlar; Zelal bakar. "O sabah o odada / iki anne ağladı."
S[18] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1320, z: 1.06 }, { x: 620, y: 1330, z: 1.12 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  const k = cikis(kis((s.u - 0.2) / 0.8));
  R.otur(c, s, 'GULIZAR', lerp(380, 440, k), 1740, 0.72, { minder: false, bakis: [0.7, 0], don: 0.3, egim: 0.06 * k, ifade: { yas: 1, gulus: 0.2 }, kolL: 'onde', kolR: k > 0.3 ? [82, 8] : 'onde' });
  haticeOtur(c, s, { x: 650, bakis: [-0.8, 0], don: -0.3, ifade: { yas: 1 }, kolL: k > 0.3 ? [82, 8] : 'onde' });
  zelalAyakta(c, s, { x: 900, ifade: { yas: 0.8, kas: -0.6 }, kolR: 'cene', sonEl: null });
  sabahIsik(c, [[560, 1400, 500, 0.5]]);
};

module.exports = S;
