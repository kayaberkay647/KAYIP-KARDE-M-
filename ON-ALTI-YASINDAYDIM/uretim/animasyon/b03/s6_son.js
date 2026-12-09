// 16 YAŞINDAYDIM 3. Bölüm — Çekim 36–42: çıkış yolu; "O kapı yalnızca Hatice'ye açılır"; duvarda eski bir isim: HATİCE 16; Gülizar'ın kararı; mum söner
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=03 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const R = require('./oda3');
const { kis, lerp, ioCubic, yumusak, cikis, rgba } = C;

const S = {};
const MX = 565, MY = 1810, MS = 1.0;
const mumIsik = (c, s, ek = [], g = 0.93, r = 820) => { const [fx, fy] = D.mumAlev(MX, MY, MS); A.karanlik(c, [[fx, fy - 40, r * A.titre(s.t), 1], ...ek], g); };

// 36 — Zelal kapıdan döner, Gülizar'a gelir. "Bir yolu olmalı, Gülizar. / Bir çıkış..."
S[36] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1320, z: 1.02 }, { x: 620, y: 1320, z: 1.08 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  R.gulizarOtur(c, s, { bakis: [0.6, 0], ifade: { yas: 0.6 }, kolL: 'onde', kolR: 'onde' });
  const g = ioCubic(kis((s.u - 0.2) / 1.2));
  A.kisi(c, s, 'ZELAL_GECE', lerp(920, 800, g), lerp(1680, 1720, g), 0.7, { yuru: g > 0 && g < 1 ? s.t * 8 : null, bakis: [-0.8, 0.1], don: -0.35, ifade: { kas: -0.6, korku: 0.5, yas: 0.4 }, kolL: 'onde', kolR: g > 0.8 ? 'isaret' : 'onde' });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s);
};

// 37 — Gülizar gözünü kapıdan ayırmadan. "On yıldır / o kapıyı izliyorum."
S[37] = (c, s) => {
  O.kamera(c, s, { x: 380, y: 1440, z: 1.42 }, { x: 370, y: 1450, z: 1.5 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  R.gulizarOtur(c, s, { bakis: [0.9, -0.15], don: 0.3, ifade: { kas: 0.3 }, kolL: 'onde', kolR: 'onde' });
  D.mum(c, MX, MY, MS, s.t);
  mumIsik(c, s, [[330, 1400, 380, 0.5]], 0.92, 900);
};

// 38 — Anahtar deliği (insert, mum ışığında). "O kapı yalnızca / Hatice'ye açılır."
S[38] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 970, z: 1.14 }, { ease: (x) => x, el: 0.3 });
  B.anahtarDeligi(c, s);
  A.karanlik(c, [[300, 1300, 1000 * A.titre(s.t), 1]], 0.7);
};

// 39 — Gülizar, Zelal'e doğru eğilip fısıldar; ikisi yan yana yerde. "Hatice de bir zamanlar / bu evin geliniydi."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1420, z: 1.2 }, { x: 560, y: 1430, z: 1.27 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s);
  const e = ioCubic(kis((s.u - 0.2) / 0.8));
  R.gulizarOtur(c, s, { x: 400, bakis: [0.8, 0.1], don: 0.3, egim: 0.07 * e, ifade: { kas: 0.4 }, kolL: 'onde', kolR: 'onde' });
  R.zelalOtur(c, s, { x: 730, bakis: [-0.8, 0.05], don: -0.3, ifade: { kasKalk: 0.8, korku: 0.4 }, kolL: 'onde', kolR: 'onde' });
  D.mum(c, MX, MY + 20, MS, s.t);
  const [fx, fy] = D.mumAlev(MX, MY + 20, MS);
  A.karanlik(c, [[fx, fy - 60, 860 * A.titre(s.t), 1]], 0.92);
};

// 40 — Duvar (insert): kamera çiziklerin üstüne çıkar; en eski, yarı silinmiş bir isim: "HATİCE 16". (vuruş)
// "Hatice de bir zamanlar / on altı yaşındaymış."
function eskiIsim(c, x, y, sc, parla = 0) {
  c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(0.02);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '64px ElYazisi';
  c.lineWidth = 3; c.strokeStyle = rgba('#d8ccb4', 0.32 + 0.4 * parla); c.strokeText('HATİCE 16', 0, 0); c.fillStyle = rgba('#1a1412', 0.3); c.fillText('HATİCE 16', 0, 0);
  // üstü sonradan çizilmiş gibi kazıntılar
  c.strokeStyle = rgba('#d8ccb4', 0.28); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-10 + i * 50, -26); c.lineTo(30 + i * 50, 24); c.stroke(); }
  c.restore();
  if (parla > 0) C.isik(c, x + 160 * sc, y, 420, '#ffd890', 0.35 * parla, 'screen');
}
S[40] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 4.2);
  O.kamera(c, s, { x: 560, y: 1560, z: 1.2 }, { x: 520, y: 900, z: 1.34 + B.yumruk(s.u, V, 0.12) }, { ease: yumusak, el: 0.3, bas: 0.3, son: V, sars: B.darbe(s.u, V, 0.4) * 5 });
  B.duvarYakin(c, s, {});
  eskiIsim(c, 220, 880, 2.0, s.u > V ? Math.exp(-(s.u - V) * 1.4) : 0);
  A.karanlik(c, [[1000, 1000, 1300 * A.titre(s.t), 1]], 0.6);
};

// 41 — Gülizar ayağa kalkıp beşiği sallar; yüzü kararlı. "Kızımı bu odada / büyütmeyecekler."
S[41] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1300, z: 1.12 }, { x: 540, y: 1310, z: 1.2 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { besikAci: R.besikAci(s.t, 1.2) });
  const kol = [lerp(30, 44, (Math.sin(s.t * 2.2) + 1) / 2), -6];
  A.kisi(c, s, 'GULIZAR', 440, 1680, 0.72, { bakis: [0.2, 0.05], don: 0.1, ifade: { kas: 0.7 }, kolL: 'yan', kolR: kol, egim: 0.03 });
  D.mum(c, MX + 60, MY, MS, s.t);
  const [fx, fy] = D.mumAlev(MX + 60, MY, MS);
  A.karanlik(c, [[fx, fy - 40, 820 * A.titre(s.t), 1], [440, 1300, 380, 0.5]], 0.93);
};

// 42 — Beşiğin yanında Gülizar kameraya bakar; mum aşağıdan yüzünü aydınlatır. Fısıltı. Mum söner. Siyah.
// "Beşik... / artık boş kalmayacak."
S[42] = (c, s) => {
  const SON = A.efektAn(s, 'lamba_ufle', 0.12, 3.89);
  if (s.u >= SON) { B.siyah(c, 1); return; }
  O.kamera(c, s, { x: 540, y: 1320, z: 1.12 }, { x: 520, y: 1330, z: 1.3 }, { ease: (x) => x, el: 0.3 });
  R.oda(c, s, { besikAci: R.besikAci(s.t, 0.8) });
  A.kisi(c, s, 'GULIZAR', 420, 1690, 0.72, { bakis: [0.05, 0.1], ifade: { kas: 0.6, gulus: 0.15 }, kolL: 'yan', kolR: 'yan', nefes: true });
  const yan = s.u > SON - 0.9 ? 0.6 + 0.4 * Math.abs(Math.sin(s.t * 23)) : 1;
  D.mum(c, MX, MY, MS, s.t, yan);
  const [fx, fy] = D.mumAlev(MX, MY, MS);
  A.karanlik(c, [[fx, fy - 40, 760 * A.titre(s.t) * yan, 1], [420, 1250, 300, 0.45 * yan]], 0.94);
};

module.exports = S;
