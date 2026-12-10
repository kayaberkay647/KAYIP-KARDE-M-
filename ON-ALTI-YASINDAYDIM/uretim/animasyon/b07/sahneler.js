// 16 YAŞINDAYDIM 7. Bölüm — "Şirin": 20 çekim.
// Hava deliğindeki kadın Şirin; beşiğin altındaki geçit; köy konağın önünde; değirmende Hüsnü ve Berfin; fener söner.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=07 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const R = require('../b03/oda3');
const E4 = require('../b04/ortak4');
const E = require('../b06/ortak6');
const { W, H, kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const AY = '170,190,255';
const GECE = '6,10,24';
const sonra = (u, V, h = 7) => (u >= V ? Math.exp(-(u - V) * h) : 0);
const fenerli = (c, s, ad, x, zy, sc, o = {}) => { A.kisi(c, s, ad, x, zy, sc, { kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t + x), ...o }); return A.lambaAlevi(ad, x, zy, sc, 'fener', s.t); };
const { ARKA, DEG, DIC } = E;

// konağın arkası: diz çökmüş Şirin hava deliğine fısıldar
const sirinDiz = (c, s, o = {}) => R.otur(c, s, 'SIRIN', o.x || 860, ARKA.zem, o.sc || 0.62, { minder: false, bakis: [-0.8, -0.3], don: -0.3, ifade: { yas: 0.3, kas: 0.4 }, kolL: 'onde', kolR: 'onde', ruzgar: 0.4, ...o });
const arka = (c, s, I = [], g = 0.55, o = {}) => { E.arkaDuvar(c, s, { delikIsik: 0.7, ...o }); return () => A.karanlik(c, [[ARKA.delikX, ARKA.delikY, 300, 0.7], [180, 260, 500, 0.5], ...I], g, GECE); };
// kilitli oda, ay ışığı; Zelal fenerle hava deliğinin altında
const odaZelal = (c, s, o = {}) => {
  R.oda(c, s, { sabah: 0.9, renk: AY, besikX: 420 });
  const L = fenerli(c, s, 'ZELAL_GECE', 700, 1700, 0.68, { bakis: [0, -0.9], ifade: { korku: 0.4, kasKalk: 1 }, nefes: true, ...o });
  A.karanlik(c, [[L[0], L[1], 700, 1], [700, 330, 300, 0.8], [560, 1300, 500, 0.4]], 0.82);
};

// 1 — Hava deliğinde iki göz (insert). Vuruş. "Hava deliğindeki kadın / Şirin'di."
S[1] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.65);
  O.kamera(c, s, { x: 540, y: 900, z: 1.3 }, { x: 540, y: 920, z: 1.05 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.delikGoz(c, s, { a: 1 });
};
// 2 — Dışarıda, konağın arka duvarında karda diz çökmüş Şirin. "On beş yıl önce / buz beni de yuttu."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1250, z: 1.0 }, { x: 640, y: 1290, z: 1.08 }, { ease: yumusak, el: 0.4 });
  const k = arka(c, s);
  sirinDiz(c, s);
  k();
};
// 3 — İçeride hava deliğinin altında Zelal. "Ama herkes / öldün sanıyor!"
S[3] = (c, s) => {
  O.kamera(c, s, { x: 660, y: 1240, z: 1.02 }, { x: 680, y: 1260, z: 1.08 }, { ease: yumusak, el: 0.4 });
  odaZelal(c, s, { ifade: { korku: 0.3, kasKalk: 1 }, kolL: [30, -30] });
};
// 4 — Şirin (daha yakın). "Dere beni / değirmene taşıdı."
S[4] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1360, z: 1.18 }, { x: 770, y: 1370, z: 1.24 }, { ease: yumusak, el: 0.4 });
  const k = arka(c, s);
  sirinDiz(c, s, { ifade: { yas: 0.5, kas: 0.6 } });
  k();
};
// 5 — Zelal. "Tespihi kapımıza / sen mi astın?"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1290, z: 1.12 }, { x: 700, y: 1290, z: 1.18 }, { ease: yumusak, el: 0.4 });
  odaZelal(c, s, { bakis: [0, -0.8], ifade: { kas: 0.6, kasKalk: 0.4 } });
};
// 6 — Şirin. "Sizi uyarmak için. / O yaşıyor."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 780, y: 1370, z: 1.2 }, { x: 790, y: 1380, z: 1.3 }, { ease: yumusak, el: 0.4 });
  const k = arka(c, s);
  sirinDiz(c, s, { ifade: { korku: 0.6, kas: 0.8 } });
  k();
};
// 7 — Şirin işaret eder. "Beşiğin altındaki / tahtayı kaldır."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1290, z: 1.06 }, { x: 640, y: 1290, z: 1.1 }, { ease: yumusak, el: 0.4 });
  const k = arka(c, s);
  sirinDiz(c, s, { kolL: 'isaret', bakis: [-0.9, -0.2] });
  k();
};
// 8 — Tahta kalkar, altında kara bir geçit (insert). "Beşiğin altında / bir geçit vardı."
S[8] = (c, s) => {
  const V = A.efektAn(s, 'sandik', 0.03, 0.1);
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.14 }, { ease: yumusak, el: 0.3, sars: B.darbe(s.u, V, 0.3) * 3 });
  E.gecitYakin(c, s, { p: ioCubic(kis((s.u - V) / 1.2)) });
  A.karanlik(c, [[700, 700, 900, 1]], 0.5);
};
// 9 — Zelal fenerle dar geçitte ilerler (arkadan). "Şirin de bir zamanlar / buradan kaçmıştı."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.0 }, { x: 540, y: 1260, z: 1.06 }, { ease: yumusak, el: 0.4 });
  E.tunel(c, s);
  const g = s.u / s.d, zy = lerp(1880, 1780, g), sc = lerp(0.6, 0.52, g);
  const L = fenerli(c, s, 'ZELAL_GECE', 540, zy, sc, { yon: 'arka', egim: 0.12, yuru: s.t * 3 });
  A.karanlik(c, [[L[0], L[1], 700, 1], [540, 1100, 200, 0.5]], 0.85);
};
// 10 — Konağın arkasında Zelal delikten çıkmış; Şirin elini tutar, değirmeni gösterir. "Kızı değirmene / götürdü."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1290, z: 1.04 }, { x: 540, y: 1300, z: 1.1 }, { ease: yumusak, el: 0.4 });
  const k = arka(c, s, [], 0.55, { cikis: 1, delikIsik: 0.3 });
  const L = fenerli(c, s, 'ZELAL_GECE', 360, ARKA.zem, 0.62, { bakis: [0.7, 0], don: 0.3, ifade: { korku: 0.6 }, kolL: 'saril', nefes: true, ruzgar: 0.3 });
  A.kisi(c, s, 'SIRIN', 680, ARKA.zem, 0.64, { bakis: [-0.6, 0], don: -0.25, ifade: { kas: 0.8 }, kolL: [60, -20], kolR: 'isaret', ruzgar: 0.5 });
  k(); A.karanlik(c, [[L[0], L[1], 500, 0.8]], 0.2, GECE);
};
// 11 — Konağın önü: fenerli köylüler; Gülizar Şirin'i görür. "Şirin? / Sen yaşıyor musun?"
const kalabalik = (c, s, o = {}) => {
  A.konakDis(c, s, { mum: 0 });
  O.gece(c, 0.5, '#2a3458');
  const I = [], k = (ad) => !o.kimler || o.kimler.includes(ad);
  if (k('BABA')) I.push(fenerli(c, s, 'BABA', 190, 1790, 0.56, { bakis: [0.6, 0], don: 0.2, ifade: { kas: 0.5 } }));
  if (k('FADIME')) I.push(fenerli(c, s, 'FADIME', 300, 1800, 0.56, { bakis: [0.6, 0], don: 0.2, ifade: { korku: 0.4 }, ...(o.fadime || {}) }));
  if (k('HATICE')) A.kisi(c, s, 'HATICE', o.haticeX || 450, 1800, 0.56, { bakis: [0.6, 0], don: 0.2, ifade: { yas: 0.4 }, kolL: 'yan', kolR: 'yan', ...(o.hatice || {}) });
  I.push(fenerli(c, s, 'GULIZAR', 620, 1810, 0.56, { bakis: [0.7, 0], don: 0.3, ...(o.gulizar || {}) }));
  if (k('SIRIN')) A.kisi(c, s, 'SIRIN', 900, 1820, 0.6, { bakis: [-0.7, 0], don: -0.3, ifade: { kas: 0.7 }, kolL: 'yan', kolR: 'yan', ruzgar: 0.5, ...(o.sirin || {}) });
  E4.karYagar(c, s.t, 60);
  A.karanlik(c, I.map(([x, y]) => [x, y, 420, 1]), 0.55, GECE);
};
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1380, z: 1.0 }, { x: 600, y: 1400, z: 1.06 }, { ease: yumusak, el: 0.4 });
  kalabalik(c, s, { gulizar: { ifade: { korku: 0.8, kasKalk: 1, yas: 0.5 }, kolL: 'saril' } });
};
// 12 — Şirin. "Ağlamanın sırası değil. / Kız tehlikede."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 780, y: 1440, z: 1.24 }, { x: 790, y: 1440, z: 1.3 }, { ease: yumusak, el: 0.4 });
  kalabalik(c, s, { kimler: ['GULIZAR', 'SIRIN'], gulizar: { ifade: { yas: 0.7 } }, sirin: { ifade: { kas: 1, kizgin: 0.3 }, kolR: [40, -30] } });
};
// 13 — Hatice öne çıkar. "Değirmen... / Oğlum orada saklanırdı."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1420, z: 1.14 }, { x: 540, y: 1420, z: 1.2 }, { ease: yumusak, el: 0.4 });
  const g = cikis(kis(s.u / 0.9));
  kalabalik(c, s, { kimler: ['FADIME', 'HATICE', 'GULIZAR'], haticeX: lerp(450, 520, g), hatice: { yuru: g < 1 ? s.t * 5 : null, bakis: [0.3, 0.2], ifade: { yas: 0.6, kas: 0.5 }, kolR: 'isaret' } });
};
// 14 — Fadime. "Muhtar jandarmayı / çağırdı."
S[14] = (c, s) => {
  O.kamera(c, s, { x: 360, y: 1430, z: 1.16 }, { x: 360, y: 1430, z: 1.2 }, { ease: yumusak, el: 0.4 });
  kalabalik(c, s, { kimler: ['BABA', 'FADIME', 'HATICE', 'GULIZAR'], fadime: { bakis: [0.7, 0], ifade: { kas: 0.7 } } });
};
// 15 — Dere kıyısında eski değirmen; penceresinde fener. "Değirmenin penceresinde / bir fener yanıyordu."
S[15] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: DEG.penX - 40, y: 1220, z: 1.24 }, { ease: yumusak, el: 0.3 });
  E.degirmenDis(c, s, { fener: 1 });
  A.karanlik(c, [[DEG.penX, DEG.penY, 500, 1], [880, 380, 500, 0.5]], 0.5, GECE);
};
// değirmenin içi: Hüsnü ve Berfin; asılı fener
const icHB = (c, s, o = {}) => {
  E.degirmenIc(c, s, { fener: 1, ay: 0.6 });
  A.kisi(c, s, 'HUSNU', 780, DIC.zem + 60, 0.66, { bakis: [-0.7, 0.1], don: -0.3, ifade: { gulus: 0.3, kas: 0.4 }, kolL: 'yan', kolR: 'yan', ...(o.husnu || {}) });
  if (o.berfinAyakta) A.kisi(c, s, 'BERFIN_GECE', 300, DIC.zem + 60, 0.6, { bakis: [0.8, 0], don: 0.35, ifade: { kizgin: 0.9, yas: 0.4 }, kolL: 'yan', kolR: 'yan', nefes: true, ...(o.berfin || {}) });
  else R.otur(c, s, 'BERFIN_GECE', 260, DIC.zem + 60, 0.58, { minder: false, bakis: [0.8, 0], don: 0.35, ifade: { korku: 0.7, yas: 0.5 }, kolL: 'saril', kolR: 'saril' });
  A.karanlik(c, [[700, 820, 750, 1], [260, 1400, 300, 0.4]], 0.72, '10,6,4');
};
// 16 — Hüsnü ve Berfin. "Annen gelecek. / Sonra hep birlikte gideceğiz."
S[16] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1360, z: 1.0 }, { x: 560, y: 1370, z: 1.06 }, { ease: yumusak, el: 0.4 });
  icHB(c, s);
};
// 17 — Berfin ayağa fırlar. "Sen benim / babam değilsin!"
S[17] = (c, s) => {
  O.kamera(c, s, { x: 460, y: 1390, z: 1.1 }, { x: 440, y: 1400, z: 1.16 }, { ease: yumusak, el: 0.4, sars: Math.max(0, 1 - s.u * 2) * 3 });
  icHB(c, s, { berfinAyakta: true, husnu: { ifade: { kas: 0.9, kizgin: 0.4 } }, berfin: { kolL: [20, -30], kolR: [20, -30] } });
};
// 18 — Dışarıda Zelal'in ayağı altında dal kırılır; üçü donakalır. Vuruş.
S[18] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 0.12);
  O.kamera(c, s, { x: 700, y: 1340, z: 1.1 }, { x: 700, y: 1350, z: 1.16 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.degirmenDis(c, s, { fener: 1 });
  const ruz = { ifade: { korku: 1, kasKalk: 1 }, nefes: true };
  A.kisi(c, s, 'SIRIN', 560, DEG.zem + 60, 0.5, { bakis: [-0.6, 0], don: -0.2, kolL: 'yan', kolR: 'yan', ruzgar: 0.4, ...ruz });
  A.kisi(c, s, 'ZELAL_GECE', 720, DEG.zem + 70, 0.5, { bakis: [-0.4, 0.6], don: -0.15, kolL: 'saril', kolR: 'saril', ...ruz });
  A.kisi(c, s, 'GULIZAR', 860, DEG.zem + 80, 0.48, { bakis: [-0.6, 0], don: -0.2, kolL: 'saril', kolR: 'yan', ...ruz });
  // kırık dal
  const k = kis(s.u / 0.12);
  c.save(); c.strokeStyle = '#2a1c12'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(640, DEG.zem + 80); c.lineTo(712, DEG.zem + 80 - 12 * k); c.moveTo(800, DEG.zem + 82); c.lineTo(728, DEG.zem + 80 - 12 * k); c.stroke(); c.restore();
  A.karanlik(c, [[DEG.penX, DEG.penY, 500, 1], [720, 1500, 500, 0.6]], 0.55, GECE);
};
// 19 — Değirmen kapısında fenerli Hüsnü. "Hoş geldin, / Gülizar."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 440, y: 1330, z: 1.12 }, { x: 430, y: 1340, z: 1.22 }, { ease: yumusak, el: 0.4 });
  E.degirmenDis(c, s, { fener: 1, kapiAcik: kis(s.u / 0.6), penKarart: true });
  const L = fenerli(c, s, 'HUSNU', DEG.kapiX, DEG.zem + 20, 0.62, { bakis: [0.7, 0], don: 0.3, ifade: { gulus: 0.5, kas: 0.5 } });
  A.karanlik(c, [[L[0], L[1], 600, 1]], 0.6, GECE);
};
// 20 — Hüsnü feneri üfler; karanlık. "Sonra / fener söndü."
S[20] = (c, s) => {
  const UF = A.efektAn(s, 'lamba_ufle', 0.03, 2.73);
  if (s.u >= UF) { B.siyah(c, 1); return; }
  O.kamera(c, s, { x: DEG.kapiX + 20, y: 1260, z: 1.3 }, { x: DEG.kapiX + 20, y: 1250, z: 1.4 }, { ease: yumusak, el: 0.4, son: UF });
  E.degirmenDis(c, s, { fener: 1, kapiAcik: 1, penKarart: true });
  const L = fenerli(c, s, 'HUSNU', DEG.kapiX, DEG.zem + 20, 0.62, { bakis: [0.2, 0.2], don: 0.1, ifade: { gulus: 0.2, kas: 0.8 }, egim: -0.03 });
  A.karanlik(c, [[L[0], L[1], 520, 1]], 0.7, GECE);
};

for (let i = 1; i <= 20; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
