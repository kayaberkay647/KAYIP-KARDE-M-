// 16 YAŞINDAYDIM 1. Bölüm — Çekim 1–8: soğuk açılış (konak koridoru, kilitli oda) + üç ay önce, köy okulu
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('./ortak1');
const { kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const SC = 0.84;

// ekranda sabit küçük başlık ("ÜÇ AY ÖNCE")
function ustYazi(c, metin, g) {
  if (g <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = g;
  c.font = 'bold 46px Serif2'; c.letterSpacing = '8px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 8; c.strokeStyle = 'rgba(20,12,8,0.7)'; c.strokeText(metin, C.W / 2, 330);
  c.fillStyle = '#fbf3e4'; c.fillText(metin, C.W / 2, 330);
  c.restore();
}

// 1 — Karanlık taş koridor, gaz lambası. Al duvaklı Zelal tam boy, korkuyla durur. "On altı yaşındaydım. / Kocam kırk bir."
S[1] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1190, z: 1.02 }, { x: 540, y: 1160, z: 1.14 }, { ease: yumusak, el: 0.5 });
  const L = A.konakKoridor(c, s, { lamba: 1, kapiIsik: 1 });
  const bak = s.u > 2.2 ? lerp(-0.2, 0.75, ioCubic(kis((s.u - 2.2) / 0.5))) : -0.2;
  A.kisi(c, s, 'ZELAL_GELIN', 540, 1650, 0.74, { ifade: { korku: 0.55, kas: -0.6 }, bakis: [bak * 0.2, -0.05], don: bak * -0.3, kolL: [-14, -120], kolR: [-14, -120], nefes: true });
  A.karanlik(c, L, 0.82);
};

// 2 — Koridorun sonundaki asma kilitli kapı; kapı altından mum ışığı titrer, bir gölge geçer. "Evinde kilitli bir oda vardı. / İçinden ninni gelirdi."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1010, z: 1.0 }, { x: 540, y: 1050, z: 1.9 }, { ease: (x) => x, el: 0.35 });
  const g = kis((s.u - 3.0) / 1.6);
  const L = A.konakKoridor(c, s, { lamba: 0.85, kapiIsik: 1, golge: g > 0 && g < 1 ? 0.95 * Math.sin(g * Math.PI) : 0, golgeX: g });
  A.karanlik(c, L, 0.85);
};

// 3 — Kapının önünde yere düşmüş al duvak; asma kilit kendiliğinden sallanır, ışık söner. "Benden önceki gelin de / on altı yaşındaymış."
S[3] = (c, s) => {
  const sars = s.u > 2.6 && s.u < 3.5 ? Math.sin((s.u - 2.6) / 0.9 * Math.PI) : 0;
  O.kamera(c, s, { x: 540, y: 1100, z: 2.7 }, { x: 540, y: 1110, z: 3.1 }, { ease: yumusak, el: 0.3, sars: sars * 2 });
  const son = s.u > 3.3 ? 1 - kis((s.u - 3.3) / 0.12) : 1;
  const L = A.konakKoridor(c, s, { lamba: lerp(0.35, 0.6, son), kapiIsik: son, sars, duvak: true });
  A.karanlik(c, L, 0.8 + 0.12 * (1 - son));
};

// 4 — Üç ay önce: karlı dağlar, taş evler, kavaklar, bayraklı köy okulu. "Üç ay önce, hayalim / öğretmen olmaktı."
S[4] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1130, z: 1.0 }, { x: 560, y: 1170, z: 1.08 }, { ease: yumusak, el: 0.3 });
  A.koyPanorama(c, s);
  ustYazi(c, 'ÜÇ AY ÖNCE', kis((s.u - 0.3) / 0.4) * (1 - kis((s.u - 3.2) / 0.4)));
};

// okul avlusu: öğretmen (solda) ve Zelal (sağda)
const ogretmen = (c, s, o = {}) => A.kisi(c, s, 'OGRETMEN', 340, 1700, SC, { bakis: [0.6, 0], don: 0.3, ifade: { gulus: 0.5 }, ...o });
const zelal = (c, s, o = {}) => A.kisi(c, s, 'ZELAL', 740, 1700, SC, { bakis: [-0.6, 0], don: -0.3, ...o });
const zarfSag = (c, eL, eR) => A.kayitKagidi(c, eR[0] + 10, eR[1] - 30, 0.9, 0.2);
const zarfGogus = (c, eL, eR) => A.kayitKagidi(c, (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 - 10, 0.9, -0.08);

// 5 — Okul avlusu: Nergis Öğretmen zarfı uzatır. "Zelal, yatılı okulu / kazandın!"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.02 }, { x: 540, y: 1260, z: 1.08 }, { ease: yumusak, el: 0.4 });
  A.okulAvlu(c, s);
  const u = ioCubic(kis((s.u - 0.1) / 0.5));
  ogretmen(c, s, { kolR: [lerp(7, 70, u), lerp(3, -25, u)], sonEl: zarfSag, ifade: { gulus: 0.7, kasKalk: 0.3 } });
  zelal(c, s, { ifade: { kasKalk: 0.6, korku: 0.1 }, kolL: s.u > 1.2 ? [lerp(7, 40, kis((s.u - 1.2) / 0.4)), -40] : 'yan' });
};

// 6 — Zelal zarfı göğsüne bastırır. "Gerçekten mi / öğretmenim?"
S[6] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1290, z: 1.26 }, { x: 570, y: 1285, z: 1.3 }, { ease: yumusak, el: 0.4 });
  A.okulAvlu(c, s);
  ogretmen(c, s, { kolR: 'yan' });
  zelal(c, s, { ifade: { gulus: 0.7, kasKalk: 0.7, yanak: 0.3 }, kolL: 'saril', kolR: 'saril', onEl: zarfGogus, egim: Math.sin(s.u * 3) * 0.03 });
};

// 7 — Öğretmen gülümser. "Baban bu kâğıdı / imzalasın, yeter."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1290, z: 1.26 }, { x: 510, y: 1285, z: 1.3 }, { ease: yumusak, el: 0.4 });
  A.okulAvlu(c, s);
  ogretmen(c, s, { ifade: { gulus: 0.6 }, kolL: 'bel', kolR: [40, -60] });
  zelal(c, s, { ifade: { gulus: 0.6 }, kolL: 'saril', kolR: 'saril', onEl: zarfGogus });
};

// 8 — Zelal toprak yolda zarfla koşar. "O kâğıt benim / bütün dünyamdı."
S[8] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1240, z: 1.0 }, { x: 560, y: 1240, z: 1.04 }, { ease: yumusak, el: 0.6 });
  A.koyYolu(c, s, s.u * 520);
  A.kisi(c, s, 'ZELAL', 500, 1700, 0.8, { yuru: s.t * 15, don: 0.4, bakis: [0.6, -0.1], ifade: { gulus: 0.8 }, kolL: [-20 + Math.sin(s.t * 15) * 25, -60], kolR: [150, -30], sonEl: (q, eL, eR) => A.kayitKagidi(q, eR[0] + 5, eR[1] - 70, 0.85, 0.3 + Math.sin(s.t * 15) * 0.1), ruzgar: 0.4 });
};

module.exports = S;
