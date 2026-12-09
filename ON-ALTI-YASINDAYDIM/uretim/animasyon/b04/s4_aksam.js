// 16 YAŞINDAYDIM 4. Bölüm — Çekim 25–32: Hatice anahtarı verir; gün batımında kilit döner: kapıda Hüsnü; Hatice'nin yanağı; avuçta kırmızı toka
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=04 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const R = require('../b03/oda3');
const E = require('./ortak4');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, yuvarlakDik, rgba } = C;
const KO = R.KO;

const S = {};
const KIZIL = '255,130,80';
const ogle = (c, ek = [], g = 0.66) => A.karanlik(c, [[440, 1350, 900, 1], ...ek], g);
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 120, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22');
const anahtarSol = (q, eL, eR) => B.elAnahtar(q, eR, eL);
// katlanmış kundak örtüsü (iki el arasında)
const elOrtu = (q, eL, eR) => { const x = (eL[0] + eR[0]) / 2, y = (eL[1] + eR[1]) / 2; sekil(q, yuvarlakDik(x - 60, y - 24, 120, 48, 6), '#cdbfa6', { lw: 3, golge: (k) => { k.strokeStyle = rgba('#8a7a62', 0.7); k.lineWidth = 2; k.beginPath(); k.moveTo(x - 56, y); k.lineTo(x + 56, y); k.stroke(); } }); D.hilal(q, x + 30, y - 8, 9, '#e8c25a', 3); };

// 25 — Öğleden sonra: Hatice tek bir anahtarı Zelal'in avucuna kapatır, fısıldar. "Akşam ezanında / bu kapı açık olacak."
S[25] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1300, z: 1.1 }, { x: 620, y: 1310, z: 1.18 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 0.8 });
  R.gulizarOtur(c, s, { bakis: [0.7, -0.1], ifade: { kasKalk: 0.5 } });
  const uz = ioCubic(kis((s.u - 0.2) / 0.6)), ver = s.u > 1.2;
  A.kisi(c, s, 'HATICE', 580, 1690, 0.68, { bakis: [0.7, 0.2], don: 0.3, egim: 0.03, ifade: { kas: 0.4 }, kolL: 'onde', kolR: uz > 0.5 ? 'isaret' : 'onde', sonEl: ver ? null : B.elAnahtar });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1700, 0.7, { bakis: [-0.6, 0.3], don: -0.3, ifade: { kasKalk: 0.9, korku: 0.3 }, kolL: uz > 0.5 ? 'isaret' : 'onde', kolR: 'onde', sonEl: ver ? anahtarSol : null });
  ogle(c);
};

// 26 — Hatice (orta plan), kapıya kaçamak bakışlarla fısıldar. "Kardeşini al, kaçın. / Dereden değil, köprüden."
S[26] = (c, s) => {
  O.kamera(c, s, { x: 660, y: 1350, z: 1.3 }, { x: 660, y: 1350, z: 1.36 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 0.8 });
  const bak = (Math.sin(s.t * 0.9) > 0.6) ? 0.8 : 0.5;
  A.kisi(c, s, 'HATICE', 580, 1690, 0.68, { bakis: [bak, 0.15], don: 0.3, egim: 0.04, ifade: { kas: 0.6 }, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1700, 0.7, { bakis: [-0.6, 0.3], don: -0.3, ifade: { kasKalk: 0.7 }, kolL: 'saril', kolR: 'saril', sonEl: anahtarSol });
  ogle(c);
};

// 27 — Hatice çıkmış; kapı kapanır, kilit. Zelal anahtarı göğsüne bastırır. "Anahtar avucumda / yanıyordu."
S[27] = (c, s) => {
  const KK = A.efektAn(s, 'kilit_kapanir', 0.03, 0.33);
  O.kamera(c, s, { x: 660, y: 1290, z: 1.08 }, { x: 680, y: 1300, z: 1.16 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, KK, 0.3) * 3 });
  const ac = s.u < 0.25 ? 0.3 * (1 - s.u / 0.25) : 0;
  R.oda(c, s, { kapiAcik: ac, sabah: 0.8 });
  R.gulizarOtur(c, s, { bakis: [0.7, -0.1], ifade: { kasKalk: 0.4 } });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1700, 0.7, { bakis: [0.1, 0.5], ifade: { gulus: 0.2, yas: 0.3, kasKalk: 0.5 }, kolL: 'saril', kolR: 'saril', sonEl: anahtarSol, nefes: true });
  ogle(c, [[760, 1350, 300, 0.4]]);
};

// 28 — Gülizar beşiğin başında, kundak örtüsünü katlar; sakin. "On yıl bekledim. / Bir akşam daha beklerim."
S[28] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1380, z: 1.24 }, { x: 510, y: 1390, z: 1.3 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 0.6, besikX: 640 });
  R.gulizarOtur(c, s, { x: 420, bakis: [0.2, 0.6], don: 0.1, egim: 0.04, ifade: { gulus: 0.2 }, kolL: 'onde', kolR: 'onde', sonEl: elOrtu });
  ogle(c, [[420, 1400, 400, 0.5]]);
};

// 29 — Hava deliğinden kızıl gün batımı. Zelal kapının dibinde bekler; kilit döner: ikisi de kapıya bakar. "Güneş batarken / kilitte bir anahtar döndü."
S[29] = (c, s) => {
  const KA = A.efektAn(s, 'kilit_acilir', 0.35, 3.63);
  O.kamera(c, s, { x: 620, y: 1290, z: 1.04 }, { x: 640, y: 1290, z: 1.1 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, KA, 0.3) * 3 });
  R.oda(c, s, { sabah: 1.2, renk: KIZIL });
  const don = kis((s.u - KA) / 0.3);
  R.gulizarOtur(c, s, { bakis: [lerp(0.5, 0.9, don), lerp(0.4, -0.1, don)], ifade: { kasKalk: 0.6 * don } });
  A.kisi(c, s, 'ZELAL_GECE', 790, 1700, 0.7, { bakis: [lerp(-0.3, 0.8, don), 0.05], don: lerp(-0.1, 0.35, don), ifade: { kasKalk: don, gulus: 0.3 * don }, kolL: 'saril', kolR: 'saril', sonEl: anahtarSol, nefes: true });
  A.karanlik(c, [[440, 1350, 900, 1]], 0.7);
  C.isik(c, 400, 1300, 900, '#ff7040', 0.18, 'screen');
};

// 30 — Kapı açılır: eşikte Hatice değil, Hüsnü (vuruş). Zelal geri çekilir. "Bir şey mi / bekliyordunuz?"
S[30] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.68);
  O.kamera(c, s, { x: 680, y: 1280, z: 1.04 }, { x: 690, y: 1280, z: 1.08 + B.yumruk(s.u, V, 0.06) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  const ac = ioCubic(kis(s.u / 0.8));
  R.oda(c, s, { kapiAcik: ac, sabah: 1.2, renk: KIZIL });
  R.gulizarOtur(c, s, { bakis: [0.9, -0.1], ifade: { korku: 0.8, kasKalk: 1 }, kolL: 'saril', kolR: 'saril' });
  if (ac > 0.03) {
    c.save(); c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip();
    A.kisi(c, s, 'HUSNU', R.HX, R.HZ, R.HS, { bakis: [-0.6, 0.1], don: -0.2, ifade: { kas: 0.4, gulus: 0.5 }, kolL: 'yan', kolR: [10, -70], sonEl: tespihSag(s) });
    c.restore();
  }
  const geri = cikis(kis((s.u - 0.6) / 0.6));
  A.kisi(c, s, 'ZELAL_GECE', lerp(790, 690, geri), 1700, 0.7, { yuru: geri > 0 && geri < 1 ? s.t * 8 : null, bakis: [0.8, -0.05], don: 0.35, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[440, 1350, 900, 1], [R.HX, 1250, 380, 0.7]], 0.72);
  C.isik(c, 400, 1300, 900, '#ff7040', 0.16, 'screen');
};

// 31 — Hüsnü içeri girer; arkasında eşikte Hatice, başı önünde, eli yanağında. "Hatice'nin yanağı / kıpkırmızıydı."
S[31] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1270, z: 1.12 }, { x: 780, y: 1270, z: 1.18 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 1, sabah: 1.2, renk: KIZIL });
  A.kisi(c, s, 'HATICE', R.HX + 10, R.HZ, R.HS, { bakis: [-0.2, 0.6], egim: 0.05, ifade: { yas: 0.9 }, kolL: 'yan', kolR: 'cene' });
  const g = cikis(kis(s.u / 0.9));
  A.kisi(c, s, 'HUSNU', lerp(R.HX, 820, g) - 40 * g, lerp(1600, 1700, g), lerp(0.6, 0.72, g), { yuru: g > 0 && g < 1 ? s.t * 6 : null, bakis: [-0.7, 0.05], don: -0.3, ifade: { kas: 0.5, gulus: 0.3 }, kolL: 'yan', kolR: [10, -70], sonEl: tespihSag(s) });
  A.kisi(c, s, 'ZELAL_GECE', 600, 1700, 0.7, { bakis: [0.8, -0.05], don: 0.35, ifade: { korku: 0.9, kasKalk: 0.9 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[500, 1350, 900, 1], [R.HX, 1250, 420, 0.8]], 0.7);
  C.isik(c, 400, 1300, 900, '#ff7040', 0.16, 'screen');
};

// 32 — Avuçta Berfin'in kırmızı tokası, birkaç saç teliyle (insert). "Kardeşin yolda düşürmüş. / Yarın burada."
S[32] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 1060, z: 1.16 }, { ease: (x) => x, el: 0.3 });
  E.tokaAvuc(c, s);
  A.karanlik(c, [[540, 1100, 900, 1]], 0.55);
};

module.exports = S;
