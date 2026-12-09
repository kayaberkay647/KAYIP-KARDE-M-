// 16 YAŞINDAYDIM 3. Bölüm — Çekim 15–20: bahçe kapısında ablasını arayan Berfin; Fadime Ana; konak kapısında Hüsnü'nün yalanı
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const { kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const BX = 480, BZ = 1600, BS = 0.62;
const gun = (c) => C.isik(c, 900, 260, 1500, '#fff4d8', 0.12, 'screen');
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 130, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');

// 15 — Bahçe kapısının aralığında Berfin, ellerini ağzına götürüp seslenir. "Abla! / Neredesin abla?"
S[15] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1240, z: 1.06 }, { x: 510, y: 1260, z: 1.14 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const zip = Math.max(0, Math.sin(s.t * 5)) * 8;
  A.kisi(c, s, 'BERFIN', BX, BZ - zip, BS, { bakis: [0.2, -0.3], ifade: { kasKalk: 0.8, korku: 0.3 }, kolL: 'cene', kolR: 'cene' });
  gun(c);
};

// 16 — Fadime Ana patikadan gelir, şaşkın. "Berfin? Ne işin var / burada kızım?"
S[16] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1260, z: 1.04 }, { x: 610, y: 1270, z: 1.08 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  const p = cikis(kis(s.u / 1.4));
  A.kisi(c, s, 'BERFIN', BX, BZ, BS, { bakis: [lerp(0.2, 0.7, kis((s.u - 0.3) / 0.4)), 0], don: 0.25, ifade: { korku: 0.3 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'FADIME', lerp(980, 760, p), 1680, 0.72, { yuru: p < 1 ? s.t * 8 : null, bakis: [-0.7, 0.1], don: -0.3, ifade: { kasKalk: 0.8 }, kolL: 'yan', kolR: p < 1 ? 'yan' : 'bel' });
  gun(c);
};

// 17 — Berfin başını kaldırıp Fadime'ye bakar, gözleri dolu. "Ablam üç gündür / dereye gelmiyor."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1320, z: 1.24 }, { x: 610, y: 1330, z: 1.3 }, { ease: yumusak, el: 0.4 });
  B.bahce(c, s);
  A.kisi(c, s, 'BERFIN', 520, 1640, BS * 1.04, { bakis: [0.6, -0.4], don: 0.3, ifade: { yas: 0.8, kas: -0.6 }, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, 'FADIME', 760, 1680, 0.72, { bakis: [-0.6, 0.4], don: -0.3, egim: 0.05, ifade: { kas: 0.3, korku: 0.3 }, kolL: 'onde', kolR: 'yan' });
  gun(c);
};

// 18 — Konak kapısında tespih çeken Hüsnü; önde (arkadan) Fadime ile Berfin. "Gelin baba evine gitti, / Fadime Ana."
S[18] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1330, z: 1.0 }, { x: 550, y: 1320, z: 1.06 }, { ease: yumusak, el: 0.4 });
  B.konakCephe(c, s);
  A.kisi(c, s, 'HUSNU', 540, 1650, 0.74, { bakis: [0.3, 0.2], don: 0.1, ifade: { kas: 0.4, gulus: 0.2 }, kolL: 'bel', kolR: [10, -70], sonEl: tespihSag(s) });
  A.kisi(c, s, 'BERFIN', 340, 1880, 0.66, { yon: 'arka', kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'FADIME', 800, 1870, 0.8, { yon: 'arka', kolL: 'yan', kolR: 'yan' });
  gun(c);
};

// 19 — Fadime, Berfin'in elinden tutup eğilir, fısıldar; gözü konakta. "Gitmedi. / Gitseydi ben görürdüm."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1380, z: 1.1 }, { x: 560, y: 1390, z: 1.16 }, { ease: yumusak, el: 0.4 });
  B.konakCephe(c, s);
  A.kisi(c, s, 'BERFIN', 400, 1840, 0.66, { bakis: [0.6, -0.3], don: 0.3, ifade: { korku: 0.5, kasKalk: 0.6 }, kolL: 'yan', kolR: 'tut' });
  A.kisi(c, s, 'FADIME', 680, 1830, 0.8, { bakis: [-0.6, 0.3], don: -0.3, egim: 0.06, ifade: { kas: 0.8 }, kolL: 'yan', kolR: 'tut' });
  gun(c);
};

// 20 — İkisi el ele uzaklaşır; Fadime dönüp konağa uzun uzun bakar. "O gün Fadime Ana / konağı gözüne kestirdi."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1360, z: 1.06 }, { x: 540, y: 1370, z: 1.12 }, { ease: yumusak, el: 0.4 });
  B.konakCephe(c, s);
  const p = ioCubic(kis(s.u / 2.4)), bak = kis((s.u - 2.2) / 0.5);
  A.kisi(c, s, 'BERFIN', lerp(560, 300, p), 1850, 0.66, { yuru: p < 1 ? s.t * 9 : null, bakis: [-0.7, 0], don: -0.4, kolL: 'yan', kolR: 'tut' });
  A.kisi(c, s, 'FADIME', lerp(820, 580, p), 1840, 0.8, { yuru: p < 1 ? s.t * 7 : null, bakis: [lerp(-0.6, 0.8, bak), lerp(0, -0.4, bak)], don: lerp(-0.4, 0.2, bak),
    ifade: { kas: 0.4 + 0.5 * bak }, kolL: 'tut', kolR: 'yan' });
  gun(c);
};

module.exports = S;
