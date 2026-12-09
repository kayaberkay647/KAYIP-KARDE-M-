// 16 YAŞINDAYDIM 2. Bölüm — Çekim 9–13: sabah; iki tepsi, kilitli kapının önündeki boş tepsi, Hüsnü'nün uyarısı
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const holIsik = (c, L, ek = [], g = 0.62) => A.konakKarart(c, [...L, [540, 1250, 1300, 0.85], ...ek], g); // sabah: yumuşak gün ışığı

// 9 — Holde Hatice minderde diz çökmüş, iki siniye ekmek koyar; Zelal kenarda bakar. "Her sabah Hatice / iki tepsi hazırlardı."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1300, z: 1.05 }, { x: 560, y: 1320, z: 1.12 }, { ease: yumusak, el: 0.4 });
  const L = A.konakHol(c, s, { lamba: 0.4 });
  A.minder(c, 400, 1630, 260);
  // sağ el sırayla iki siniye uzanır
  const f = (s.t * 0.55) % 1, hedefX = f < 0.5 ? 620 : 190;
  const uz = Math.sin((f % 0.5) / 0.5 * Math.PI);
  const T = Y.kolIK('yasli', hedefX > 400 ? 1 : -1, Y.yerel('HATICE', 400, 1750, 0.8, hedefX + (hedefX > 400 ? -60 : 60), 1740));
  const kolR = hedefX > 400 ? [lerp(-10, T[0], uz), lerp(-62, T[1], uz)] : 'onde';
  const kolL = hedefX > 400 ? 'onde' : [lerp(-10, T[0], uz), lerp(-62, T[1], uz)];
  A.oturan(c, s, 'HATICE', 400, 1590, 1750, 0.8, { bakis: [hedefX > 400 ? 0.4 : -0.4, 0.5], egim: 0.05 * uz, ifade: { kas: 0.6 }, kolL, kolR });
  A.sini(c, 190, 1830, 0.75);
  A.sini(c, 620, 1830, 0.75);
  A.kisi(c, s, 'ZELAL_GELIN', 900, 1740, 0.78, { bakis: [-0.6, 0.35], don: -0.25, ifade: { kas: -0.5, korku: 0.2 }, kolL: 'onde', kolR: 'onde' });
  holIsik(c, L);
};

// 10 — Koridor: Hatice tepsiyi kilitli kapının dibine bırakır, döner, geri gelir. "Biri bize, / biri kilitli odaya."
S[10] = (c, s) => {
  const TB = A.efektAn(s, 'tepsi', 0.1, 1.4);
  O.kamera(c, s, { x: 540, y: 1100, z: 1.55 }, { x: 540, y: 1130, z: 1.45 }, { ease: yumusak, el: 0.5 });
  const L = A.konakKoridor(c, s, { lamba: 0.7, kapiIsik: 0 });
  B.deliklik(c);
  const birakti = s.u >= TB;
  if (birakti) A.sini(c, 585, 1192, 0.3);
  const egil = s.u < TB ? kis((s.u - 0.2) / (TB - 0.2)) : 1 - kis((s.u - TB - 0.1) / 0.4);
  const don = s.u > TB + 0.55;
  const g = ioCubic(kis((s.u - TB - 0.7) / (s.d - TB - 0.7)));
  const zy = don ? lerp(1240, 1400, g) : 1240, sc = B.korSc(zy);
  const tepsiEl = (q, eL, eR) => A.sini(q, (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 + 10, 0.55);
  if (!don) A.kisi(c, s, 'HATICE', 520, zy, sc, { yon: 'arka', egim: 0.16 * egil, kolL: 'onde', kolR: 'onde', sonEl: birakti ? null : tepsiEl });
  else A.kisi(c, s, 'HATICE', 520, zy, sc, { yuru: g > 0 && g < 1 ? s.t * 6 : null, bakis: [0, 0.2], ifade: { kas: 0.7 }, kolL: 'yan', kolR: 'yan' });
  A.karanlik(c, [...L, [540, 1500, 900, 0.6]], 0.78);
};

// 11 — Öğlen: kilitli kapının önünde tepsi; kâseler bomboş, kaşık yere düşmüş (insert). "Öğlen tepsi / bomboştu."
S[11] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0, 0.3);
  O.kamera(c, s, { x: 540, y: 1150, z: 1.0 }, { x: 560, y: 1180, z: 1.2 }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, V, 0.4) * 4 });
  B.bosTepsi(c, s);
  A.karanlik(c, [[700, 1100, 1100, 1]], 0.55);
};

// ---- yer sofrası ----
const husnu = (c, s, o = {}) => A.oturan(c, s, 'HUSNU', 340, 1590, 1750, 0.8, { bakis: [0.3, 0.4], don: 0.2, ifade: { kas: 0.5 }, kolL: 'onde', kolR: 'onde', sonEl: B.tespihH(s), ...o });

// 12 — Sofra: Zelal'in gözü koridordaki kemerde; Hüsnü tespihini çekerek uyarır. "Gözün o kapıda olmasın, / gelin."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1320, z: 1.05 }, { x: 610, y: 1330, z: 1.12 }, { ease: yumusak, el: 0.4 });
  const L = A.konakHol(c, s, { lamba: 0.4 });
  A.minder(c, 340, 1630, 300);
  const yakalan = kis((s.u - 0.5) / 0.35);
  husnu(c, s, { bakis: [lerp(0.3, 0.75, yakalan), lerp(0.4, -0.05, yakalan)], ifade: { kas: 0.4 + 0.45 * yakalan } });
  A.sini(c, 640, 1770, 0.9);
  A.kisi(c, s, 'ZELAL_GELIN', 900, 1750, 0.8, { bakis: [lerp(0.5, -0.5, yakalan), lerp(-0.3, 0.4, yakalan)], don: lerp(0.15, -0.2, yakalan), egim: 0.02,
    ifade: { kas: -0.7, korku: 0.2 + 0.4 * yakalan }, kolL: 'onde', kolR: 'onde' });
  holIsik(c, L);
};

// 13 — Hüsnü öne eğilir; "dere alır" der demez tespih elinde durur. "Yoksa seni de / dere alır."
S[13] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0, 2.79);
  O.kamera(c, s, { x: 610, y: 1330, z: 1.12 }, { x: 610, y: 1340, z: 1.22 + B.yumruk(s.u, V, 0.06) }, { ease: yumusak, el: 0.5, sars: B.darbe(s.u, V, 0.4) * 4 });
  const L = A.konakHol(c, s, { lamba: 0.4 });
  A.minder(c, 340, 1630, 300);
  const egil = ioCubic(kis((s.u - 0.2) / 1.2));
  husnu(c, s, { bakis: [0.7, 0], egim: 0.06 * egil, ifade: { kas: 0.9 }, sonEl: B.tespihH(s, s.u < V ? 1.6 : 0.05) });
  A.sini(c, 640, 1770, 0.9);
  A.kisi(c, s, 'ZELAL_GELIN', 900, 1750, 0.8, { bakis: [-0.55, 0.3], don: -0.2, ifade: { kas: -0.8, korku: s.u > V ? 0.9 : 0.55, kasKalk: s.u > V ? 0.7 : 0 }, kolL: 'onde', kolR: 'onde', nefes: true });
  holIsik(c, L, [], 0.62 + 0.1 * egil);
};

module.exports = S;
