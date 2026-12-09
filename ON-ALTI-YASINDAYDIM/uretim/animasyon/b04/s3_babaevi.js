// 16 YAŞINDAYDIM 4. Bölüm — Çekim 19–24: baba evinin kapısında Hüsnü; annesi Berfin'i saklar; Berfin sevinir; babası keseyi ikinci kez alır
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=04 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const E = require('./ortak4');
const { kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const KX = E.KAPIX;
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 130, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');
const husnu = (c, s, x, o = {}) => A.kisi(c, s, 'HUSNU', x, 1720, 0.76, { bakis: [0.6, -0.05], don: 0.35, ifade: { kas: 0.3, gulus: 0.25 }, kolL: 'yan', kolR: [10, -70], sonEl: tespihSag(s), ...o });
const baba = (c, s, x, zy, sc, o = {}) => A.kisi(c, s, 'BABA', x, zy, sc, { bakis: [-0.6, 0.05], don: -0.3, ifade: { kas: -0.4 }, kolL: 'yan', kolR: 'yan', ...o });
const kesSol = (q, eL, eR) => E.elKese(q, eR, eL);

// 19 — Köy, karlı avlu: baba evinin kapısına Hüsnü yürür. "Aynı saatlerde Hüsnü / babamın kapısındaydı."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1260, z: 1.0 }, { x: 560, y: 1280, z: 1.05 }, { ease: yumusak, el: 0.4 });
  E.babaEviDis(c, s);
  const g = cikis(kis(s.u / 3.0));
  husnu(c, s, lerp(150, 330, g), { yuru: g < 1 ? s.t * 6 : null, ifade: { kas: 0.4 } });
};

// 20 — Kapı açılır, eşikte Baba. "Gelinim kardeşini istiyor. / Berfin'i alıyorum."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1280, z: 1.02 }, { x: 540, y: 1290, z: 1.08 }, { ease: yumusak, el: 0.4 });
  const ac = ioCubic(kis((s.u - 0.1) / 0.7));
  E.babaEviDis(c, s, { kapiAcik: ac });
  if (ac > 0.05) baba(c, s, KX, 1610, 0.66, { ifade: { kasKalk: 0.5 } });
  husnu(c, s, 330);
};

// 21 — Anne koşup gelir, Berfin'i arkasına alır. "Vermem! / Daha dokuz yaşında!"
S[21] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1280, z: 1.02 }, { x: 570, y: 1290, z: 1.06 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, 0.2, 0.3) * 3 });
  E.babaEviDis(c, s, { kapiAcik: 1 });
  A.kisi(c, s, 'BERFIN', 830, 1640, 0.56, { bakis: [-0.4, 0], don: -0.2, ifade: { kasKalk: 0.6 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ANNE', KX, 1630, 0.68, { bakis: [-0.7, 0], don: -0.3, ifade: { kas: 0.8, korku: 0.5 }, kolL: 'onde', kolR: 'isaret' });
  baba(c, s, 520, 1670, 0.7);
  husnu(c, s, 260);
};

// 22 — Berfin annesinin yanından başını uzatır, sevinçle. "Ablama mı gidiyorum? / Ben gelirim!"
S[22] = (c, s) => {
  O.kamera(c, s, { x: 730, y: 1340, z: 1.34 }, { x: 740, y: 1350, z: 1.4 }, { ease: yumusak, el: 0.4 });
  E.babaEviDis(c, s, { kapiAcik: 1 });
  const zip = Math.max(0, Math.sin(s.t * 6)) * 8;
  A.kisi(c, s, 'BERFIN', 840, 1640 - zip, 0.56, { bakis: [-0.6, -0.2], don: -0.25, ifade: { gulus: 1 }, kolL: 'cene', kolR: 'cene' });
  A.kisi(c, s, 'ANNE', KX, 1630, 0.68, { bakis: [0.6, 0.2], don: 0.2, ifade: { korku: 0.8, yas: 0.5 }, kolL: 'onde', kolR: 'isaret' });
  baba(c, s, 520, 1670, 0.7);
};

// 23 — Hüsnü cebinden bir kese çıkarıp Baba'ya uzatır; Baba alır. "Bu da kızın hakkı. / Akşama getirirsin."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1300, z: 1.12 }, { x: 510, y: 1300, z: 1.18 }, { ease: yumusak, el: 0.4 });
  E.babaEviDis(c, s, { kapiAcik: 1 });
  A.kisi(c, s, 'BERFIN', 830, 1640, 0.56, { bakis: [-0.4, 0], don: -0.2, ifade: { kasKalk: 0.5 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ANNE', KX, 1630, 0.68, { bakis: [-0.6, 0.2], don: -0.2, ifade: { korku: 0.8 }, kolL: 'onde', kolR: 'onde' });
  const AL = A.efektAn(s, 'kese', 0.1, 0.7), uz = ioCubic(kis((s.u - 0.1) / 0.5)), al = s.u >= AL;
  baba(c, s, 560, 1680, 0.7, { bakis: [-0.6, 0.3], ifade: { kas: -0.6 }, kolL: al ? 'onde' : (uz > 0.6 ? 'isaret' : 'yan'), sonEl: al ? kesSol : null });
  husnu(c, s, 330, { kolR: al ? [10, -70] : 'isaret', sonEl: al ? tespihSag(s) : (uz > 0.2 ? E.elKese : null), ifade: { kas: 0.2, gulus: 0.4 } });
};

// 24 — Baba keseye bakar; Anne yüzünü kapatır. (vuruş) "Babam keseyi aldı. / İkinci kez."
S[24] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.58);
  O.kamera(c, s, { x: 560, y: 1290, z: 1.06 }, { x: 570, y: 1300, z: 1.12 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  E.babaEviDis(c, s, { kapiAcik: 1 });
  A.kisi(c, s, 'BERFIN', 830, 1640, 0.56, { bakis: [-0.6, -0.1], don: -0.2, ifade: { kasKalk: 0.7 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ANNE', KX, 1630, 0.68, { bakis: [0, 0.4], ifade: { yas: 1 }, kolL: 'cene', kolR: 'cene', egim: 0.05, nefes: true });
  baba(c, s, 540, 1680, 0.7, { bakis: [0.1, 0.6], don: 0, egim: 0.04, ifade: { kas: -0.6, yas: 0.2 }, kolL: 'onde', kolR: 'onde', sonEl: kesSol });
  husnu(c, s, 270, { ifade: { kas: 0.2, gulus: 0.5 } });
  if (s.u > V) B.siyah(c, 0.3 * Math.exp(-(s.u - V) * 6));
};

module.exports = S;
