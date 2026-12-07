// KAPICI DAİRESİ 2. Sezon 1. Bölüm — Çekim 31–38: sabah, 1 numaranın kapısı; Neriman Güvercin ve askıdaki önlük
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const A = require('./ortak6');
const { kis, lerp, ioCubic, yumusak } = C;

const S = {};
const SC = 0.84;
const KD = A.KD;
const neriman = (c, s, x, zy, o = {}) => F.kisi(c, s, 'NERIMAN', x, zy, SC, { bakis: [0.6, 0], don: 0.3, ifade: { gulus: 0.25 }, kolL: 'yan', kolR: 'yan', ...o });
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE', x, zy, SC, { bakis: [-0.6, 0], don: -0.3, ifade: { kas: 0.4 }, kolL: 'yan', kolR: 'yan', ...o });
const anahtar6 = (c, eL, eR) => T.anahtar(c, eR[0] + 2, eR[1] - 10, 1.6, 0.1, { no: '6' });
// sabah hol, 1 numaralı kapı
const hol = (c, s, o = {}) => {
  A.kat(c, s, { tur: 'hol', kapi: { no: 1, plaka: 'N. GÜVERCİN', renk: '#4a2a18', paspas: '#2e3a2e', ac: o.ac || 0, ici: A.nerimanIci({ t: s.t }) }, asansor: { gosterge: 'Z', kurdele: 0.001 }, onPlan: o.onPlan });
  F.sabahIsik(c, 0.8);
};

// 31 — Siyahtan: sabah hol; Defne yürüyüp 1 numarayı çalar. "Sabah yöneticinin / kapısını çaldım."
S[31] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1180, z: 1.0 }, { x: 500, y: 1190, z: 1.05 }, { ease: yumusak, el: 0.4 });
  const p = ioCubic(kis(s.u / 1.0)), vur = s.u > 1.1 && s.u < 1.9 ? Math.max(0, Math.sin((s.u - 1.1) * 22)) : 0;
  hol(c, s, { onPlan: (q) => defne(q, s, lerp(900, 560, p), 1690, { yuru: p < 1 ? s.u * 12 : null, bakis: [-0.7, 0], kolL: p >= 1 ? [lerp(55, 75, vur), lerp(-60, -30, vur)] : 'yan' }) });
};

// 32 — Kapı aralanır, Neriman eşikte. DEFNE: "Dün gece asansör / altıncı kata çıktı."
S[32] = (c, s) => {
  O.kamera(c, s, { x: 430, y: 1200, z: 1.05 }, { x: 430, y: 1205, z: 1.1 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { ac: 0.45 + 0.15 * ioCubic(kis(s.u / 0.4)), onPlan: (q) => {
    neriman(q, s, 230, 1640, { ifade: { gulus: 0.2, kasKalk: 0.3 }, kolL: [20, -40] });
    defne(q, s, 620, 1690, { ifade: { kas: 0.5 } });
  } });
};

// 33 — Neriman: "İmkânsız. / Altı kilitli."
S[33] = (c, s) => {
  O.kamera(c, s, { x: 240, y: 1240, z: 1.5 }, { x: 240, y: 1240, z: 1.56 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { ac: 0.6, onPlan: (q) => neriman(q, s, 230, 1640, { ifade: { gulus: 0.3, kas: 0.1 }, kolL: 'bel', kolR: 'bel' }) });
};

// 34 — Neriman cebinden "6" etiketli anahtarı çıkarıp gösterir: "Anahtarı da / bende."
S[34] = (c, s) => {
  O.kamera(c, s, { x: 240, y: 1240, z: 1.5 }, { x: 250, y: 1230, z: 1.58 }, { ease: yumusak, el: 0.4 });
  const k = ioCubic(kis((s.u - 0.1) / 0.5));
  hol(c, s, { ac: 0.6, onPlan: (q) => neriman(q, s, 230, 1640, { bakis: [0.4, -0.1], ifade: { gulus: 0.55 }, kolL: 'bel', kolR: [lerp(7, 40, k), lerp(3, -130, k)], sonEl: k > 0.4 ? anahtar6 : null }) });
};

// 35 — Defne kızgın: "Bir çocuk az kalsın / onunla gidiyordu."
S[35] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1265, z: 1.52 }, { x: 620, y: 1265, z: 1.58 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { ac: 0.6, onPlan: (q) => defne(q, s, 620, 1690, { ifade: { kas: 0.9, kizgin: 0.4 }, kolL: [30, -60] }) });
};

// 36 — Neriman soğuk, kamera yaklaşır: "Kurallara uysaydı / gitmezdi."
S[36] = (c, s) => {
  O.kamera(c, s, { x: 240, y: 1240, z: 1.5 }, { x: 240, y: 1250, z: 1.66 }, { ease: yumusak, el: 0.3 });
  hol(c, s, { ac: 0.6, onPlan: (q) => neriman(q, s, 230, 1640, { bakis: [0.5, 0.05], ifade: { gulus: -0.1, kas: 0.4 }, kolL: 'onde', kolR: 'onde' }) });
  O.karartma(c, 0.12 * kis(s.u / s.d));
};

// 37 — Kapı aralığından içerisi: askıda gri bir kapıcı önlüğü. "İçeride, askıda / bir kapıcı önlüğü vardı."
S[37] = (c, s) => {
  O.kamera(c, s, { x: 310, y: 1060, z: 1.9 }, { x: 300, y: 1030, z: 2.3 }, { ease: yumusak, el: 0.3 });
  hol(c, s, { ac: 0.6 });
};

// 38 — Kapı kapanır; pirinç levha: N. GÜVERCİN. "Kapıdaki isim: / Neriman Güvercin."
S[38] = (c, s) => {
  const ac = 0.35 * (1 - ioCubic(kis((s.u - 0.6) / 0.7)));
  O.kamera(c, s, { x: 230, y: 1000, z: 1.6 }, { x: 230, y: 880, z: 2.7 }, { ease: yumusak, el: 0.3, bas: 1.3, son: s.d, sars: s.u > 1.3 && s.u < 1.45 ? 3 : 0 });
  hol(c, s, { ac });
};

module.exports = S;
