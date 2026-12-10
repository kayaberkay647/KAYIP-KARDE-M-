// 16 YAŞINDAYDIM 8. Bölüm (FİNAL) — "Dört Gelin": 20 çekim.
// Karanlık değirmen; dört gelin Hüsnü'nün karşısında; jandarma; kilit kırılır; on yıl sonra okul, Berfin şehre, sofra, kütüphane.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=08 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const R = require('../b03/oda3');
const E4 = require('../b04/ortak4');
const E5 = require('../b05/ortak5');
const E = require('../b06/ortak6');
const { W, H, kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const AY = '170,190,255';
const GECE = '6,10,24';
const { DIC } = E;
const fenerli = (c, s, ad, x, zy, sc, o = {}) => { A.kisi(c, s, ad, x, zy, sc, { kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t + x), ...o }); return A.lambaAlevi(ad, x, zy, sc, 'fener', s.t); };
const Z = DIC.zem + 60;
// karanlık değirmen: ay ışığı aralıkları
const degIc = (c, s, I = [], g = 0.72, o = {}) => { E.degirmenIc(c, s, { ay: 1, ...o }); return () => A.karanlik(c, [[380, 1200, 420, 0.6], [720, 1250, 420, 0.6], [960, 1300, 360, 0.5], ...I], g, GECE); };
const husnu = (c, s, x, o = {}) => A.kisi(c, s, 'HUSNU', x, Z, 0.66, { bakis: [-0.7, 0], don: -0.3, ifade: { kas: 0.9, kizgin: 0.5 }, kolL: [60, -10], kolR: 'yan', ...o });
const berfin = (c, s, x, o = {}) => A.kisi(c, s, 'BERFIN_GECE', x, Z, 0.6, { bakis: [-0.8, 0], don: -0.3, ifade: { korku: 0.8, yas: 0.6 }, kolL: [40, -30], kolR: [70, -10], nefes: true, ...o });
const zelal = (c, s, x, o = {}) => A.kisi(c, s, 'ZELAL_GECE', x, Z, 0.64, { bakis: [0.8, 0], don: 0.3, ifade: { kas: 0.7 }, kolL: 'yan', kolR: 'yan', nefes: true, ...o });
const sonra = (u, V, h = 7) => (u >= V ? Math.exp(-(u - V) * h) : 0);

// 1 — Karanlık değirmen; Zelal el yordamıyla ilerler. "Karanlıkta Berfin'in / sesini takip ettim."
S[1] = (c, s) => {
  O.kamera(c, s, { x: 460, y: 1320, z: 1.0 }, { x: 520, y: 1330, z: 1.08 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s, [], 0.8);
  const g = s.u / s.d;
  zelal(c, s, lerp(200, 420, g), { yuru: s.t * 3, bakis: [0.6, 0], ifade: { korku: 0.7, kasKalk: 1 }, kolL: 'onde', kolR: 'onde' });
  k();
};
// 2 — Taşın yanında Hüsnü Berfin'i bileğinden tutar. "Abla! / Buradayım!"
S[2] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1340, z: 1.06 }, { x: 650, y: 1340, z: 1.12 }, { ease: yumusak, el: 0.4, sars: Math.sin(s.t * 20) * 1.5 });
  const k = degIc(c, s);
  berfin(c, s, 560 + Math.sin(s.t * 9) * 8, { ifade: { korku: 1, yas: 0.8, kasKalk: 1 } });
  husnu(c, s, 780);
  k();
};
// 3 — Hüsnü. Vuruş. "Yaklaşma! / O benim evimin kızı!"
S[3] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.8);
  O.kamera(c, s, { x: 720, y: 1360, z: 1.2 }, { x: 730, y: 1370, z: 1.28 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  const k = degIc(c, s);
  berfin(c, s, 560, { ifade: { korku: 1, yas: 0.8 } });
  husnu(c, s, 780, { ifade: { kizgin: 1, kas: 1 } });
  k();
};
// 4 — Zelal bir adım öne çıkar. "Hiçbir kız / kimsenin malı değil!"
S[4] = (c, s) => {
  O.kamera(c, s, { x: 400, y: 1360, z: 1.12 }, { x: 420, y: 1360, z: 1.18 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s);
  const g = cikis(kis(s.u / 0.6));
  zelal(c, s, lerp(300, 360, g), { yuru: g < 1 ? s.t * 5 : null, ifade: { kizgin: 0.9, kas: 1 }, kolL: 'yan', kolR: [30, -10] });
  berfin(c, s, 600, { ifade: { korku: 0.6, yas: 0.5 } });
  k();
};
// 5 — Kapıda fenerli Gülizar. "On yıl kilitledin beni. / Bitti, Hüsnü."
S[5] = (c, s) => {
  O.kamera(c, s, { x: 340, y: 1340, z: 1.1 }, { x: 330, y: 1340, z: 1.16 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s, [], 0.72, { solAcik: true });
  const L = fenerli(c, s, 'GULIZAR', 170, Z, 0.64, { bakis: [0.8, 0], don: 0.3, ifade: { kas: 0.9, kizgin: 0.4 } });
  zelal(c, s, 420, { bakis: [-0.6, 0], don: -0.2, ifade: { kasKalk: 0.7 } });
  k(); A.karanlik(c, [[L[0], L[1], 600, 1]], 0.15, GECE);
};
// 6 — Yanında Şirin belirir. Vuruş. "Beni de unuttun mu, / ağa?"
S[6] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.27);
  O.kamera(c, s, { x: 300, y: 1340, z: 1.1 }, { x: 310, y: 1340, z: 1.16 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 5 });
  const k = degIc(c, s, [], 0.72, { solAcik: true });
  const L = fenerli(c, s, 'GULIZAR', 170, Z, 0.64, { bakis: [0.8, 0], don: 0.3, ifade: { kas: 0.8 } });
  c.save(); c.globalAlpha = kis(s.u / 0.7);
  A.kisi(c, s, 'SIRIN', 400, Z, 0.66, { bakis: [0.8, 0], don: 0.3, ifade: { kas: 1, kizgin: 0.4 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.3 });
  c.restore();
  k(); A.karanlik(c, [[L[0], L[1], 600, 1]], 0.15, GECE);
};
// 7 — Hüsnü sendeler. "Şirin? / Sen öldün!"
S[7] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1360, z: 1.2 }, { x: 770, y: 1370, z: 1.26 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s);
  const g = cikis(kis(s.u / 0.8));
  husnu(c, s, lerp(760, 820, g), { egim: Math.sin(s.t * 6) * 0.04 - 0.05 * g, bakis: [-0.8, -0.1], ifade: { korku: 1, kasKalk: 1 }, kolL: [40, -40], kolR: [20, 0] });
  k();
};
// 8 — Hatice içeri girer. "Yeter oğlum. / Bırak o çocuğu."
S[8] = (c, s) => {
  O.kamera(c, s, { x: 400, y: 1340, z: 1.08 }, { x: 420, y: 1340, z: 1.12 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s, [], 0.7, { solAcik: true });
  const g = cikis(kis(s.u / 1.0));
  const L = fenerli(c, s, 'GULIZAR', 140, Z, 0.62, { bakis: [0.8, 0], don: 0.3 });
  A.kisi(c, s, 'HATICE', lerp(200, 420, g), Z, 0.64, { yuru: g < 1 ? s.t * 5 : null, bakis: [0.8, 0], don: 0.3, ifade: { yas: 0.7, kas: 0.7 }, kolL: 'yan', kolR: g > 0.8 ? [40, -30] : 'yan' });
  A.kisi(c, s, 'SIRIN', 660, Z, 0.64, { bakis: [0.6, 0], don: 0.2, ifade: { kas: 0.8 }, kolL: 'yan', kolR: 'yan' });
  k(); A.karanlik(c, [[L[0], L[1], 600, 1]], 0.15, GECE);
};
// 9 — Hüsnü'nün eli gevşer; Berfin Zelal'e koşar. "Annesinin sesiyle / eli gevşedi."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1340, z: 1.0 }, { x: 540, y: 1340, z: 1.04 }, { ease: yumusak, el: 0.4 });
  const k = degIc(c, s);
  const g = ioCubic(kis((s.u - 0.3) / 1.4));
  husnu(c, s, 850, { kolL: 'yan', ifade: { korku: 0.6, yas: 0.3 }, bakis: [-0.4, 0.3] });
  zelal(c, s, 220, { kolL: 'yan', kolR: g > 0.85 ? 'saril' : [lerp(20, 70, g), -20], ifade: { yas: 0.5, gulus: 0.3 * g } });
  berfin(c, s, lerp(640, 330, g), { yuru: g > 0 && g < 1 ? s.t * 12 : null, bakis: [-0.8, 0], ifade: { yas: 0.8, korku: 0.4 }, kolL: g > 0.85 ? 'saril' : [70, -20], kolR: 'yan', egim: g > 0 && g < 1 ? -0.06 : 0 });
  k();
};
// 10 — Hüsnü karlı tarlada kaçar; el fenerli jandarma. "Jandarma! / Kıpırdama!"
S[10] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1400, z: 1.0 }, { x: 520, y: 1400, z: 1.05 }, { ease: yumusak, el: 0.4 });
  E.karTarla(c, s);
  const g = cikis(kis(s.u / 1.6));
  A.kisi(c, s, 'HUSNU', lerp(900, 640, g), 1820, 0.56, { yuru: g < 1 ? s.t * 12 : null, bakis: [-0.6, 0], don: -0.3, egim: g < 1 ? -0.06 : 0, ifade: { korku: 0.9 }, kolL: g < 1 ? [Math.sin(s.t * 12) * 30, -30] : 'uzan', kolR: g < 1 ? [-Math.sin(s.t * 12) * 30, -30] : 'uzan' });
  A.kisi(c, s, 'JANDARMA', 230, 1830, 0.58, { bakis: [0.8, 0], don: 0.3, ifade: { kas: 0.9 }, kolL: 'yan', kolR: 'isaret', sonEl: E.elFeneri(1) });
  A.karanlik(c, [[600, 1500, 500, 0.9], [900, 1300, 300, 0.5]], 0.5, GECE);
};
// 11 — Uzaktan: Hüsnü karda diz çökmüş, iki jandarma yanında. "Bu kez buz değil, / adalet onu tuttu."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.06 }, { x: 540, y: 1300, z: 1.0 }, { ease: yumusak, el: 0.3 });
  E.karTarla(c, s);
  R.otur(c, s, 'HUSNU', 560, 1560, 0.4, { minder: false, bakis: [0, 0.6], egim: 0.08, ifade: { yas: 0.3 }, kolL: 'arka', kolR: 'arka' });
  A.kisi(c, s, 'JANDARMA', 420, 1570, 0.42, { bakis: [0.6, 0.3], don: 0.3, kolL: 'yan', kolR: 'isaret', sonEl: E.elFeneri(1) });
  A.kisi(c, s, 'JANDARMA', 720, 1570, 0.42, { bakis: [-0.6, 0.3], don: -0.3, kolL: [40, -20], kolR: 'yan' });
  A.karanlik(c, [[560, 1400, 500, 0.9]], 0.5, GECE);
};
// 12 — Hatice ağlar; Gülizar yanında. "Ben de on altı yaşındaydım. / Kimse beni korumadı."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1380, z: 1.1 }, { x: 560, y: 1380, z: 1.18 }, { ease: yumusak, el: 0.4 });
  E.karTarla(c, s);
  const L = fenerli(c, s, 'GULIZAR', 760, 1800, 0.6, { bakis: [-0.7, 0.1], don: -0.3, ifade: { yas: 0.6 } });
  A.kisi(c, s, 'HATICE', 480, 1790, 0.62, { bakis: [0.2, 0.4], egim: 0.04, ifade: { yas: 1, kas: 0.6 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[L[0], L[1], 700, 1]], 0.55, GECE);
};
// 13 — Sabah, kilitli odada dört gelin. "O odanın kilidini / dört gelin birlikte kırdık."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1280, z: 1.0 }, { x: 600, y: 1280, z: 1.06 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 1, kapiAcik: 0 });
  const kz = { bakis: [0.7, -0.1], don: 0.3, kolL: 'yan', kolR: 'yan' };
  A.kisi(c, s, 'HATICE', 230, 1720, 0.6, { ...kz, ifade: { kas: 0.5 } });
  A.kisi(c, s, 'SIRIN', 420, 1720, 0.6, { ...kz, ifade: { kas: 0.6 } });
  A.kisi(c, s, 'GULIZAR', 600, 1720, 0.6, { ...kz, ifade: { kas: 0.4 } });
  A.kisi(c, s, 'ZELAL', 780, 1720, 0.6, { ...kz, ifade: { kas: 0.6 }, kolR: [70, -40] });
};
// 14 — Paslı asma kilit kırılıp düşer (insert).
S[14] = (c, s) => {
  const V = A.efektAn(s, 'asma_kilit', 0.03, 0.0);
  O.kamera(c, s, { x: 540, y: 960, z: 1.1 }, { x: 540, y: 980, z: 1.14 }, { ease: yumusak, el: 0.3, sars: B.darbe(s.u, V, 0.4) * 8 });
  B.asmaKilitYakin(c, s, { acik: cikis(kis((s.u - V) / 0.15)), sars: Math.exp(-(s.u - V) * 4) });
  const f = kis((s.u - 1.3) / 0.5); if (f > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,252,240,${f})`; c.fillRect(0, 0, W, H); c.restore(); }
};
// 15 — On yıl sonra: bahar, köy okulu; önünde yetişkin Zelal. "On yıl sonra / o okula geri döndüm."
S[15] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: 540, y: 1260, z: 1.06 }, { ease: yumusak, el: 0.3 });
  A.okulAvlu(c, s);
  A.kisi(c, s, 'ZELAL_BUYUK', 560, 1700, 0.72, { bakis: [0.2, -0.2], ifade: { gulus: 0.7 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.3 });
  const f = 1 - kis(s.u / 0.5); if (f > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,252,240,${f})`; c.fillRect(0, 0, W, H); c.restore(); }
};
// 16 — Sınıf: öğretmen Zelal; kızlar sıraların yanında ayakta. "Günaydın kızlar. / Defterlerinizi açın."
S[16] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1260, z: 1.0 }, { x: 560, y: 1270, z: 1.04 }, { ease: yumusak, el: 0.4 });
  E.sinif(c, s, { yazi: 'Günaydın kızlar' });
  A.kisi(c, s, 'ZELAL_BUYUK', 880, 1700, 0.62, { bakis: [-0.6, 0.1], don: -0.3, ifade: { gulus: 0.7 }, kolL: [60, -30], kolR: 'yan' });
  for (const x of [290, 660]) E.sira(c, x, 1790, 0.62);
  [['COCUK_B', 180], ['ZEHRA', 400], ['COCUK_D', 550], ['DILAN', 770]].forEach(([ad, x], i) =>
    A.kisi(c, s, ad, x, 1880, 0.56, { bakis: [0.7, -0.2], don: 0.25, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', egim: Math.sin(s.t * 2 + i) * 0.01 }));
};
// 17 — Köy yolunda bavullu yetişkin Berfin el sallar. "Berfin doktor olmak için / şehre gitti."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.0 }, { x: 540, y: 1300, z: 1.06 }, { ease: yumusak, el: 0.3 });
  A.koyYolu(c, s, 0);
  A.kisi(c, s, 'BERFIN_BUYUK', 500, 1720, 0.72, { bakis: [0.2, -0.1], ifade: { gulus: 0.9 }, kolL: 'yan', kolR: Math.sin(s.t * 6) > 0 ? 'salla' : [130, -40], ruzgar: 0.4 });
  O.bavul(c, 330, 1720, 0.6);
};
// 18 — Bahçede sofra: anneler gülüşür. "Annelerimiz hâlâ / aynı sofrada."
S[18] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1320, z: 1.0 }, { x: 540, y: 1330, z: 1.05 }, { ease: yumusak, el: 0.3 });
  E5.babaEviBahar(c, s);
  [['GULIZAR', 140, 0.3], ['SIRIN', 340, 0.2], ['ANNE', 540, 0], ['HATICE', 740, -0.2], ['FADIME', 940, -0.3]].forEach(([ad, x, b], i) =>
    R.otur(c, s, ad, x, 1720, 0.46, { bakis: [b + Math.sin(s.t + i) * 0.2, 0.1], don: b * 0.6, ifade: { gulus: 0.6 + 0.3 * Math.max(0, Math.sin(s.t * 3 + i)) }, kolL: 'onde', kolR: 'onde', egim: Math.sin(s.t * 4 + i) * 0.02 }));
  E.sofra(c, 540, 1810, 1.6);
};
// 19 — Konak: "KIZ ÇOCUKLARI KÜTÜPHANESİ"; kızlar içeri girer. "Konak şimdi / kızların kütüphanesi."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: 540, y: 1260, z: 1.05 }, { ease: yumusak, el: 0.3 });
  B.konakCephe(c, s);
  E.tabela(c, 540, 1000, 'KIZ ÇOCUKLARI KÜTÜPHANESİ', 1.4);
  const g = s.u / s.d;
  [['ZEHRA', 360, 0], ['COCUK_B', 720, 0.6], ['DILAN', 560, 1.2]].forEach(([ad, x0, f]) => {
    const zy = lerp(1880, 1800, g);
    A.kisi(c, s, ad, lerp(x0, (x0 + 540) / 2, g), zy, 0.5, { yon: 'arka', yuru: s.t * 6 + f, kolL: 'yan', kolR: 'yan' });
  });
};
// 20 — Okulun önünde Zelal. "On altı yaşındaydım. / Ama hikâyem orada bitmedi."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1330, z: 1.14 }, { x: 540, y: 1220, z: 1.0 }, { ease: yumusak, el: 0.3 });
  A.okulAvlu(c, s);
  A.kisi(c, s, 'ZELAL_BUYUK', 560, 1700, 0.72, { bakis: [0, 0], ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.3, nefes: true });
};

for (let i = 1; i <= 20; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
