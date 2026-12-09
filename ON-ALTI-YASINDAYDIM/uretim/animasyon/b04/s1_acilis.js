// 16 YAŞINDAYDIM 4. Bölüm — Çekim 1–11: sıvanın altında "ŞİRİN 16"; Hüsnü Berfin'i almaya gider; Gülizar bayılmış gibi yapar; anahtarlar; Hatice'nin itirafı
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=04 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const R = require('../b03/oda3');
const E = require('./ortak4');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, yuvarlakDik } = C;
const KO = R.KO;

const S = {};
const sabahIsik = (c, ek = [], g = 0.64) => A.karanlik(c, [[440, 1350, 900, 1], [R.HX, 1250, 420, 0.6], ...ek], g);
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');
const hatice = (c, s, x, zy, sc, o = {}, sal = 0.3) => { A.kisi(c, s, 'HATICE', x, zy, sc, o); if (o.yon !== 'arka') B.belAnahtar(c, x - 6 * sc, zy, sc, s.t, sal, 0); };

// 1 — Mum ışığında sıva parça parça dökülür; altında kazınmış "ŞİRİN 16". Vuruş. "Bu odada benden önce / iki gelin vardı."
S[1] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.5);
  O.kamera(c, s, { x: 560, y: 1000, z: 1.0 }, { x: 600, y: 980, z: 1.16 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.2, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.sivaDuvar(c, s, { dok: kis((s.u - 0.15) / 2.6) });
  A.karanlik(c, [[900, 1100, 1150 * A.titre(s.t), 1]], 0.72);
  if (s.u > V) B.siyah(c, 0.3 * Math.exp(-(s.u - V) * 6));
};

// 2 — Zelal duvarı kazırken arkasından Gülizar yaklaşır; mum yüzünü aşağıdan aydınlatır. "Biri bendim. / Öbürünü dere aldı."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.12 }, { x: 520, y: 1310, z: 1.18 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  const kaz = (Math.sin(s.t * 9) + 1) / 2;
  A.kisi(c, s, 'ZELAL_GECE', 620, 1640, 0.68, { yon: 'arka', kolL: 'yan', kolR: [lerp(96, 110, kaz), -30], egim: 0.02 });
  const g = cikis(kis(s.u / 1.6));
  A.kisi(c, s, 'GULIZAR', lerp(300, 400, g), 1690, 0.72, { yuru: g > 0 && g < 1 ? s.t * 5 : null, bakis: [0.6, -0.1], don: 0.2, ifade: { kas: 0.2, yas: 0.2 }, kolL: 'yan', kolR: 'yan' });
  D.mum(c, 500, 1790, 0.9, s.t);
  const [fx, fy] = D.mumAlev(500, 1790, 0.9);
  A.karanlik(c, [[fx, fy - 30, 780 * A.titre(s.t), 1]], 0.93);
};

// 3 — Zelal döner; elindeki kaşık yere düşer. "Ama o kış / dere donmuştu."
S[3] = (c, s) => {
  const KD = A.efektAn(s, 'kasik_dusme', 0.05, 0.2);
  O.kamera(c, s, { x: 540, y: 1300, z: 1.16 }, { x: 540, y: 1310, z: 1.26 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  A.kisi(c, s, 'GULIZAR', 400, 1690, 0.72, { bakis: [0.6, -0.1], don: 0.2, ifade: { kas: 0.2, yas: 0.3 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ZELAL_GECE', 640, 1680, 0.7, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: 'yan', kolR: s.u < KD ? 'onde' : 'yan', nefes: true });
  // kaşık
  const d = kis(s.u / KD), kx = lerp(690, 720, d), ky = lerp(1420, 1700, d * d);
  c.save(); c.translate(kx, ky); c.rotate(s.u < KD ? d * 3 : 1.45); sekil(c, yuvarlakDik(-3, -26, 6, 40, 3), '#b8b8b4', { lw: 2 }); sekil(c, C.elips(0, 18, 9, 13), '#c8c8c4', { lw: 2 }); c.restore();
  D.mum(c, 500, 1790, 0.9, s.t);
  const [fx, fy] = D.mumAlev(500, 1790, 0.9);
  A.karanlik(c, [[fx, fy - 30, 800 * A.titre(s.t), 1]], 0.93);
};

// 4 — Sabah: kilit açılır; eşikte Hüsnü, arkasında tepsiyle Hatice. "Günaydın gelin. / Kardeşini almaya gidiyorum."
const husnuKapi = (c, s, o = {}) => A.kisi(c, s, 'HUSNU', R.HX, R.HZ, R.HS, { bakis: [-0.6, 0.1], don: -0.2, ifade: { kas: 0.3, gulus: 0.3 }, kolL: 'yan', kolR: [10, -70], sonEl: tespihSag(s), ...o });
S[4] = (c, s) => {
  O.kamera(c, s, { x: 690, y: 1260, z: 1.04 }, { x: 710, y: 1270, z: 1.1 }, { ease: yumusak, el: 0.4 });
  const ac = ioCubic(kis((s.u - 0.4) / 0.9));
  R.oda(c, s, { kapiAcik: ac, sabah: 1 });
  A.kisi(c, s, 'GULIZAR', R.GX, R.GZ, R.GS, { bakis: [0.8, 0], don: 0.3, ifade: { korku: 0.5 }, kolL: 'yan', kolR: 'yan' });
  if (ac > 0.03) {
    c.save(); c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip();
    husnuKapi(c, s);
    c.restore();
  }
  A.kisi(c, s, 'ZELAL_GECE', 680, 1700, 0.7, { bakis: [0.7, -0.05], don: 0.35, ifade: { korku: 0.7, kasKalk: 0.9 }, kolL: 'saril', kolR: 'saril', nefes: true });
  sabahIsik(c);
};

// 5 — Zelal kapıya atılır, yalvarır. "Ne olur ağam! / Bana ne yaparsan yap!"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 720, y: 1270, z: 1.12 }, { x: 740, y: 1270, z: 1.18 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  husnuKapi(c, s, { ifade: { kas: 0.4, gulus: 0.4 } });
  const at = cikis(kis(s.u / 0.5));
  A.kisi(c, s, 'ZELAL_GECE', lerp(640, 720, at), 1700, 0.7, { yuru: at > 0 && at < 1 ? s.t * 10 : null, bakis: [0.7, -0.1], don: 0.35, egim: 0.04, ifade: { korku: 0.5, kas: -0.9, yas: 0.9 },
    kolL: 'onde', kolR: 'isaret', nefes: true });
  sabahIsik(c);
};

// 6 — Hüsnü (eşikte, orta plan) tespihini çeker, gülümser. "Akşama burada olur. / Beşiği hazırlayın."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 850, y: 1260, z: 1.28 }, { x: 860, y: 1250, z: 1.34 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  husnuKapi(c, s, { ifade: { kas: 0.3, gulus: 0.55 }, bakis: [-0.7, 0.15] });
  A.kisi(c, s, 'ZELAL_GECE', 680, 1700, 0.7, { bakis: [0.7, -0.1], don: 0.35, ifade: { korku: 0.6, kas: -0.9, yas: 0.7 }, kolL: 'onde', kolR: 'onde', nefes: true });
  sabahIsik(c);
};

// 7 — Hüsnü gitmiş; Hatice içeri girip tepsiyi bırakmak için eğilir; belinde anahtarlar şıngırdar. "Hatice'nin belinde / anahtarlar şıngırdıyordu."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 650, y: 1270, z: 1.04 }, { x: 680, y: 1290, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.kisi(c, s, 'GULIZAR', R.GX, R.GZ, R.GS, { bakis: [0.6, 0.1], don: 0.2, kolL: 'yan', kolR: 'yan' });
  const g = cikis(kis(s.u / 0.8)), B0 = 1.6, egil = s.u < B0 ? kis((s.u - 0.8) / (B0 - 0.8)) : 1 - kis((s.u - B0 - 0.1) / 0.5);
  const birakti = s.u >= B0, hx = lerp(R.HX, 860, g), hz = lerp(1600, 1650, g), hs = lerp(0.6, 0.66, g);
  if (birakti) A.sini(c, 790, 1690, 0.45);
  hatice(c, s, hx, hz, hs, { yuru: g > 0 && g < 1 ? s.t * 6 : null, bakis: [-0.6, 0.4], don: -0.2, egim: 0.14 * egil, ifade: { kas: 0.5 }, kolL: 'onde', kolR: 'onde', sonEl: birakti ? null : R.tepsiEl() }, 1);
  A.kisi(c, s, 'ZELAL_GECE', 620, 1700, 0.7, { bakis: [0.7, 0.35], don: 0.3, ifade: { kasKalk: 0.6, kas: 0.3 }, kolL: 'onde', kolR: 'onde' });
  sabahIsik(c);
};

// 8 — Gülizar göğsünü tutup yere yığılır; Hatice ona koşar. "Hatice ana... / nefes alamıyorum!"
S[8] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1290, z: 1.04 }, { x: 600, y: 1300, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.sini(c, 790, 1690, 0.45);
  if (s.u < 0.25) A.kisi(c, s, 'GULIZAR', R.GX, R.GZ, R.GS, { kolL: 'saril', kolR: 'saril', egim: 0.1 * s.u / 0.25, ifade: { korku: 0.8 } });
  else R.otur(c, s, 'GULIZAR', 380, 1740, 0.72, { minder: false, bakis: [0.5, -0.2], don: 0.2, egim: 0.14, ifade: { korku: 0.8, yas: 0.4, kasKalk: 0.7 }, kolL: 'saril', kolR: 'saril', nefes: true });
  const k = ioCubic(kis((s.u - 0.5) / 1.1));
  hatice(c, s, lerp(860, 560, k), 1690, 0.68, { yuru: k > 0 && k < 1 ? s.t * 9 : null, bakis: [-0.7, 0.3], don: -0.3, egim: 0.12 * k, ifade: { korku: 0.6, kasKalk: 0.8 }, kolL: 'onde', kolR: k > 0.8 ? 'isaret' : 'onde' }, k > 0 && k < 1 ? 1 : 0.3);
  A.kisi(c, s, 'ZELAL_GECE', 850, 1710, 0.7, { bakis: [-0.7, 0.3], don: -0.3, ifade: { kasKalk: 0.8, korku: 0.4 }, kolL: 'onde', kolR: 'onde', nefes: true });
  sabahIsik(c);
};

// 9 — Anahtar halkası (insert): bir el Hatice'nin kuşağından halkayı kapıp çeker.
S[9] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 960, z: 1.0 }, { x: 600, y: 960, z: 1.08 }, { ease: (x) => x, el: 0.3 });
  E.anahtarYakin(c, s, { p: ioCubic(kis((s.u - 0.15) / 1.3)) });
  A.karanlik(c, [[700, 900, 900, 1]], 0.5);
};

// 10 — Zelal anahtarlarla kapıya koşar; Hatice dönüp seslenir. "Dur kızım! / Avluda ağanın adamları var."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1290, z: 1.04 }, { x: 660, y: 1290, z: 1.08 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.sini(c, 790, 1690, 0.45);
  R.otur(c, s, 'GULIZAR', 380, 1740, 0.72, { minder: false, bakis: [0.8, -0.1], don: 0.3, egim: 0.06, ifade: { korku: 0.6 }, kolL: 'saril', kolR: 'onde' });
  hatice(c, s, 560, 1690, 0.68, { bakis: [0.8, 0], don: 0.3, egim: 0.04, ifade: { korku: 0.7, kasKalk: 0.9 }, kolL: 'onde', kolR: 'isaret' }, 0);
  const k = cikis(kis(s.u / 0.7)), dur = s.u > 0.8;
  A.kisi(c, s, 'ZELAL_GECE', lerp(780, 880, k), 1700, 0.7, { yuru: k > 0 && k < 1 ? s.t * 12 : null, yon: dur ? undefined : 'arka', bakis: [-0.8, 0], don: -0.3, ifade: { korku: 0.9, kasKalk: 1 },
    kolL: 'onde', kolR: 'onde', sonEl: dur ? E.elHalka(s.t) : null, nefes: true });
  sabahIsik(c);
};

// 11 — Zelal donakalır, elinde anahtarlar; Hatice doğrulur. (vuruş) "O kundağı / o kapıya ben bıraktım."
S[11] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.78);
  O.kamera(c, s, { x: 700, y: 1290, z: 1.12 }, { x: 710, y: 1290, z: 1.2 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1 });
  A.sini(c, 790, 1690, 0.45);
  const k = ioCubic(kis((s.u - 0.2) / 1.0));
  hatice(c, s, lerp(560, 620, k), 1690, 0.68, { yuru: k > 0 && k < 1 ? s.t * 5 : null, bakis: [0.8, 0], don: 0.3, ifade: { kas: 0.2, yas: 0.5 }, kolL: 'onde', kolR: 'onde' }, 0);
  A.kisi(c, s, 'ZELAL_GECE', 880, 1700, 0.7, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: s.u > V ? 1 : 0.7, kasKalk: 1 }, kolL: 'onde', kolR: 'onde', sonEl: E.elHalka(s.t * 0.2), nefes: true });
  sabahIsik(c, [[700, 1300, 400, 0.4]]);
  if (s.u > V) B.siyah(c, 0.3 * Math.exp(-(s.u - V) * 6));
};

module.exports = S;
