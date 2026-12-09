// 16 YAŞINDAYDIM 5. Bölüm — Çekim 25–33: şafakta dere kıyısı; battaniyeli Gülizar, Berfin'in avucundaki hilal;
// Anne gelir; "Bundan sonra ikimiz büyütürüz"; Hatice köprüden anahtarları atar; Baba uzakta.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=05 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const E4 = require('../b04/ortak4');
const E = require('./ortak5');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, egri, rgba, yuvarlakDik, KONTUR } = C;

const S = {};
const safak = (c, s, o = {}) => E.buzDere(c, s, { safak: 1, delik: { x: 160, y: 1900, r: 170 }, ...o });
// omuzlara sarılmış battaniye (kişiden sonra çizilir)
function battaniye(c, x, zy, sc) {
  const y0 = zy - 705 * sc, y1 = zy - 300 * sc;
  sekil(c, egri([[x - 70 * sc, y0], [x + 70 * sc, y0], [x + 140 * sc, y0 + 70 * sc], [x + 160 * sc, y1], [x, y1 + 30 * sc], [x - 160 * sc, y1], [x - 140 * sc, y0 + 70 * sc]], true, 0.35), '#8a4a34', { lw: 5,
    golge: (q) => { q.strokeStyle = rgba('#e8c25a', 0.8); q.lineWidth = 6 * sc / 0.6; for (const f of [0.55, 0.8]) { q.beginPath(); q.moveTo(x - 155 * sc, lerp(y0, y1, f)); q.lineTo(x + 155 * sc, lerp(y0, y1, f)); q.stroke(); } } });
  sekil(c, egri([[x - 6 * sc, y0 + 40 * sc], [x + 40 * sc, y0 + 120 * sc], [x + 10 * sc, y0 + 260 * sc]], false, 0.4), 'rgba(0,0,0,0)', { lw: 4, kontur: '#4a2418' });
}
const gulizar = (c, s, x, zy, sc, o = {}) => { A.kisi(c, s, 'GULIZAR', x, zy, sc, { bakis: [0.6, 0.1], don: 0.3, kolL: 'yan', kolR: 'yan', ruzgar: 0.3, ...o }); battaniye(c, x, zy, sc); };
const sicak = (c) => C.isik(c, 300, 1100, 1400, '#ffc890', 0.16, 'screen');

// 25 — Şafak; Gülizar battaniyeye sarılı, Berfin yanında; Zelal ayakta. "Kundağına bir hilal / işlemiştim."
S[25] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1420, z: 1.06 }, { x: 560, y: 1430, z: 1.12 }, { ease: yumusak, el: 0.4 });
  safak(c, s);
  gulizar(c, s, 400, 1760, 0.64, { bakis: [0.7, 0.4], ifade: { yas: 0.5, gulus: 0.3 } });
  A.kisi(c, s, 'BERFIN_GECE', 620, 1770, 0.6, { bakis: [-0.7, -0.3], don: -0.3, ifade: { kasKalk: 0.6 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ZELAL_GECE', 830, 1770, 0.62, { bakis: [-0.7, 0.1], don: -0.3, ifade: { yas: 0.3, gulus: 0.2 }, kolL: 'saril', kolR: 'saril', nefes: true });
  sicak(c);
};

// 26 — Berfin avucunu açar: ortasında hilal biçiminde leke; Gülizar'ın parmağı dokunur (insert). "Elimdeki gibi mi? / Ay gibi."
S[26] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1020, z: 1.12 }, { ease: yumusak, el: 0.3 });
  E.avucHilal(c, s, { dokun: kis((s.u - 1.4) / 1.2) });
};

// 27 — Gülizar Berfin'e eğilir, elini yanağına koyar. "Evet kızım. / Tıpkı onun gibi."
S[27] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1440, z: 1.16 }, { x: 540, y: 1450, z: 1.22 }, { ease: yumusak, el: 0.4 });
  safak(c, s);
  gulizar(c, s, 440, 1760, 0.64, { bakis: [0.6, 0.6], egim: -0.1, ifade: { yas: 0.8, gulus: 0.5 }, kolR: [44, -60] });
  A.kisi(c, s, 'BERFIN_GECE', 640, 1770, 0.6, { bakis: [-0.6, -0.6], don: -0.3, ifade: { gulus: 0.3, yas: 0.3 }, kolL: 'yan', kolR: 'yan' });
  sicak(c);
};

// 28 — Anne kıyıdan koşarak gelir; Berfin döner. "Berfin! / Kızım!"
S[28] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1420, z: 1.02 }, { x: 580, y: 1420, z: 1.06 }, { ease: yumusak, el: 0.5 });
  safak(c, s);
  gulizar(c, s, 300, 1760, 0.62, { bakis: [0.7, 0], ifade: { kasKalk: 0.6 } });
  const don = kis((s.u - 0.4) / 0.4);
  A.kisi(c, s, 'BERFIN_GECE', 520, 1770, 0.58, { bakis: [lerp(-0.6, 0.8, don), -0.1], don: lerp(-0.3, 0.3, don), ifade: { kasKalk: 1, gulus: 0.4 * don }, kolL: 'yan', kolR: 'yan' });
  const g = cikis(kis(s.u / 2.2));
  A.kisi(c, s, 'ANNE', lerp(1010, 800, g), 1770, 0.62, { yuru: g < 1 ? s.t * 10 : null, bakis: [-0.8, 0], don: -0.35, egim: 0.06, ifade: { yas: 1, gulus: 0.3 }, kolL: [60, -20], kolR: [60, -20], nefes: true });
  sicak(c);
};

// 29 — Anne Berfin'e sarılır, Gülizar'a bakar. "Dokuz yıl / ben büyüttüm onu."
S[29] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1440, z: 1.12 }, { x: 560, y: 1450, z: 1.18 }, { ease: yumusak, el: 0.4 });
  safak(c, s);
  gulizar(c, s, 330, 1760, 0.62, { bakis: [0.7, 0.1], ifade: { yas: 0.5 } });
  A.kisi(c, s, 'BERFIN_GECE', 620, 1770, 0.58, { bakis: [0.6, -0.4], don: 0.3, ifade: { gulus: 0.2 }, kolL: 'yan', kolR: 'onde' });
  A.kisi(c, s, 'ANNE', 760, 1770, 0.62, { bakis: [-0.8, 0.05], don: -0.3, ifade: { yas: 0.8, kas: 0.4 }, kolL: [36, -70], kolR: 'yan' });
  sicak(c);
};

// 30 — Gülizar ve Anne, Berfin'in iki yanında; ikisi de elini omzuna koyar. "Bundan sonra / ikimiz büyütürüz."
S[30] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1440, z: 1.1 }, { x: 560, y: 1440, z: 1.16 }, { ease: yumusak, el: 0.4 });
  safak(c, s);
  const el = kis((s.u - 0.8) / 0.6);
  gulizar(c, s, 380, 1760, 0.62, { bakis: [0.8, 0.1], ifade: { yas: 0.4, gulus: 0.6 }, kolR: el > 0.5 ? [42, -50] : 'yan' });
  A.kisi(c, s, 'BERFIN_GECE', 560, 1770, 0.58, { bakis: [lerp(-0.4, 0.4, Math.sin(s.t) * 0.5 + 0.5), -0.4], ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'ANNE', 740, 1770, 0.62, { bakis: [-0.8, 0.1], don: -0.3, ifade: { yas: 0.3, gulus: 0.5 * el }, kolL: el > 0.5 ? [42, -50] : 'yan', kolR: 'yan' });
  sicak(c);
};

// 31 — Köprüde Hatice; anahtar halkasını kaldırır ve dereye atar. "O evin kapıları / bir daha kilitlenmeyecek."
S[31] = (c, s) => {
  const SU = A.efektAn(s, 'anahtar_su', 0, 2.4), AT = SU - 0.55;
  O.kamera(c, s, { x: 540, y: 1420, z: 1.04 }, { x: 560, y: 1460, z: 1.0 }, { ease: yumusak, el: 0.4 });
  E.kopru(c, s, { halka: [[720, 1900, s.t - s.u + SU]] });
  const kalk = kis((s.u - (AT - 0.6)) / 0.5), atti = s.u >= AT;
  A.kisi(c, s, 'HATICE', 520, E.KOPRU_Y, 0.6, { bakis: [0.5, lerp(0, -0.3, kalk)], don: 0.3, ifade: { yas: 0.4, kas: 0.4 }, kolL: 'yan', kolR: atti ? 'isaret' : (kalk > 0.5 ? 'uzan' : 'tut'), sonEl: atti ? null : E4.elHalka(s.t) });
  if (atti && s.u < SU) {
    const f = (s.u - AT) / (SU - AT), x = lerp(620, 720, f), y = lerp(1080, 1900, f * f) - Math.sin(f * Math.PI) * 120;
    c.save(); c.translate(x, y); c.rotate(f * 9); c.lineWidth = 3; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.stroke();
    [[-0.5, 34], [0.4, 42], [1.2, 30]].forEach(([a, L]) => { c.save(); c.rotate(a); sekil(c, yuvarlakDik(-2.5, 8, 5, L, 2), '#8a8486', { lw: 1.5 }); c.restore(); });
    c.restore();
  }
  if (s.u >= SU) { const f = kis((s.u - SU) / 0.6); c.fillStyle = rgba('#e8f4ff', 0.9 * (1 - f)); for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 7); c.beginPath(); c.arc(720 + Math.cos(a) * 90 * f, 1900 + Math.sin(a) * 120 * f + 200 * f * f, 6, 0, 7); c.fill(); } }
};

// 32 — Anahtarlar suyun dibine iner (insert). "O odada kimse / bir daha gün saymadı."
S[32] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 800, z: 1.06 }, { x: 540, y: 1300, z: 1.12 }, { ease: yumusak, el: 0.3 });
  E.anahtarBatar(c, s, { p: kis(s.u / (s.d - 0.4)) });
};

// 33 — Kıyının uzağında Baba, başı önünde; köylüler dağılır. "Babam o gün / kimsenin yüzüne bakamadı."
S[33] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1340, z: 1.0 }, { x: 700, y: 1340, z: 1.2 }, { ease: yumusak, el: 0.3 });
  E.buzDere(c, s, { safak: 1 });
  const g = s.u / s.d;
  A.kisi(c, s, 'KADIN', lerp(430, 360, g), 1360, 0.24, { yon: 'arka', yuru: s.t * 5, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'MUHTAR', lerp(500, 430, g), 1350, 0.25, { yon: 'arka', yuru: s.t * 5 + 1, kolL: 'yan', kolR: 'yan' });
  A.kisi(c, s, 'BABA', 760, 1480, 0.4, { bakis: [-0.2, 0.7], egim: 0.08, ifade: { yas: 0.3, kas: -0.4 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.3 });
  C.isik(c, 300, 1100, 1400, '#ffc890', 0.12, 'screen');
};

module.exports = S;
