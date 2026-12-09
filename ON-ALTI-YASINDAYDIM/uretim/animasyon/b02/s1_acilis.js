// 16 YAŞINDAYDIM 2. Bölüm — Çekim 1–8: soğuk açılış (anahtar deliğinde göz, "Zelal... sonunda geldin") ve sandık gecesi
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const LKOL = [22, -40];
const KP = Kr.KOL;
const kolLerp = (a, b, f) => { const A2 = Array.isArray(a) ? a : KP[a], B2 = Array.isArray(b) ? b : KP[b]; return [lerp(A2[0], B2[0], f), lerp(A2[1], B2[1], f)]; };
const zelalLamba = (c, s, x, zy, sc, o = {}) => {
  const kol = o.kolR || LKOL;
  A.kisi(c, s, 'ZELAL_GECE', x, zy, sc, { kolL: 'yan', sonEl: A.elLamba(s.t, o.yanik == null ? 1 : o.yanik), ...o, kolR: kol });
  return A.lambaAlevi('ZELAL_GECE', x, zy, sc, kol, s.t);
};

// 1 — Anahtar deliği (insert). Cümlenin ikinci yarısında karanlıkta bir göz açılır. "Kilitli odanın anahtar deliğinden baktım. / İçeriden biri de bana bakıyordu."
S[1] = (c, s) => {
  const G = A.efektAn(s, 'korku_vurus', 0, 2.9);
  const ac = kis((s.u - G) / 0.12) * (1 - (s.u > G + 2.2 && s.u < G + 2.38 ? Math.sin((s.u - G - 2.2) / 0.18 * Math.PI) : 0));
  const bak = [lerp(0.7, 0, ioCubic(kis((s.u - G - 0.25) / 0.5))), lerp(0.3, 0, ioCubic(kis((s.u - G - 0.25) / 0.5)))];
  const p = B.darbe(s.u, G, 0.5);
  O.kamera(c, s, { x: 540, y: 930, z: 1.5 + B.yumruk(s.u, G, 0.2) }, { x: 544, y: 905, z: 2.3 + B.yumruk(s.u, G, 0.2) }, { ease: (x) => x, el: 0.35, sars: p * 6 });
  B.anahtarDeligi(c, s, { goz: ac, bak, kipir: kis((s.u - G + 0.8) / 0.6) * (1 - ac) });
  A.karanlik(c, [[380, 1250, 700 * A.titre(s.t), 0.85], [544, 900, 200, 0.5 + 0.5 * ac]], 0.8);
};

// 2 — Zelal kapıdan geri savrulur; lamba elinde sallanır. Kapının ardından: "Zelal... / sonunda geldin."
S[2] = (c, s) => {
  const p = B.darbe(s.u, 0.0, 0.45);
  O.kamera(c, s, { x: 540, y: 1090, z: 1.7 }, { x: 545, y: 1100, z: 1.85 }, { ease: yumusak, el: 0.7, sars: p * 7 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0 });
  B.deliklik(c);
  const g = giris(kis(s.u / 0.5)), zy = lerp(1250, 1330, cikis(kis(s.u / 0.45))), sc = B.korSc(zy);
  const sal = Math.sin(s.t * 9) * 20 * Math.exp(-s.u * 1.5);
  const x = 560 + Math.sin(s.t * 34) * 1.6;
  const [fx, fy] = zelalLamba(c, s, x, zy, sc, { kolR: [LKOL[0] + sal, LKOL[1]], kolL: 'saril', egim: -0.07 * (1 - kis((s.u - 0.6) / 0.6)), bakis: [-0.2, -0.1],
    ifade: { korku: 1, kasKalk: 1 }, nefes: true });
  A.karanlik(c, [...L, [fx, fy - 40, 650 * sc * A.titre(s.t), 1]], 0.9);
};

// 3 — Geniş: karanlık koridor; Zelal kapıya bakarak geri geri kayar. "O evde bana adımla seslenen / tek kişi oydu."
S[3] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1180, z: 1.08 }, { x: 540, y: 1200, z: 0.98 }, { ease: (x) => x, el: 0.7 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0, golge: 0 });
  B.deliklik(c);
  const zy = lerp(1380, 1640, ioCubic(kis(s.u / (s.d - 0.4)))), sc = B.korSc(zy);
  const [fx, fy] = zelalLamba(c, s, 540, zy, sc, { yon: 'arka', yuru: -s.t * 4, kolL: 'yan' });
  A.karanlik(c, [...L, [fx, fy - 40, 820 * sc * A.titre(s.t), 1]], 0.9);
};

// ---- sandık gecesi (Zelal'in odası) ----
const ODA = A.ODA;
const ZX = 380, ZZ = 1730, ZS = 0.8;
const HZY = 1715, HSC = 0.8;
// iki elin ortası (dünya)
const elOrta = (ad, x, zy, sc, kL, kR, t) => { const a = A.elDunya(ad, x, zy, sc, kL, -1, t), b = A.elDunya(ad, x, zy, sc, kR, 1, t); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };

// 4 — Hatice odaya girer, al duvağı Zelal'in elinden alır. "Bir hafta önce, o gece / Hatice duvağı elimden aldı."
S[4] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1320, z: 1.12 }, { x: 590, y: 1330, z: 1.18 }, { ease: yumusak, el: 0.5 });
  const L = A.zelalOda(c, s, { lamba: 0.75, kapiAcik: 1, sandikAcik: 0.45 });
  const yuru = ioCubic(kis((s.u - 0.1) / 1.3)), hx = lerp(860, 650, yuru);
  const uzan = ioCubic(kis((s.u - 1.5) / 0.5)), al = s.u > 2.05, geri = ioCubic(kis((s.u - 2.1) / 0.7));
  const zKol = al ? kolLerp('onde', 'yan', geri) : 'onde';
  const [vx, vy] = elOrta('ZELAL_GECE', ZX, ZZ, ZS, 'onde', 'onde', s.t);
  const hedef = Y.kolIK('yasli', -1, Y.yerel('HATICE', hx, HZY, HSC, vx + 20, vy));
  const hKolL = al ? kolLerp(hedef, 'onde', geri) : kolLerp('yan', hedef, uzan);
  const hKolR = al ? kolLerp([10, -70], 'onde', geri) : [10, -70];
  A.kisi(c, s, 'ZELAL_GECE', ZX + (al ? lerp(0, 18, geri) : 0), ZZ, ZS, { kolL: zKol, kolR: zKol, sonEl: al ? null : B.elDuvak(0), bakis: [0.6, 0], don: 0.2,
    ifade: { korku: 0.5 + 0.4 * (al ? 1 : 0), kasKalk: 0.5 }, egim: al ? 0.04 * (1 - geri) : 0 });
  A.kisi(c, s, 'HATICE', hx, HZY, HSC, { kolL: hKolL, kolR: hKolR, sonEl: al ? B.elDuvak(0.2 * geri) : null, yuru: yuru > 0 && yuru < 1 ? s.t * 6 : null,
    bakis: [-0.6, 0.15], don: -0.25, ifade: { kas: 0.8 }, egim: 0.05 * uzan * (1 - geri) });
  A.karanlik(c, [...L, [230, 750, 520, 0.4], [520, 1300, 700, 0.45]], 0.82);
};

// 5 — Hatice duvağı ağır ağır katlar. "Bu sandıkta ne gördüysen / unut, gelin."
S[5] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1330, z: 1.3 }, { x: 650, y: 1320, z: 1.38 }, { ease: yumusak, el: 0.4 });
  const L = A.zelalOda(c, s, { lamba: 0.75, kapiAcik: 1, sandikAcik: 0.45 });
  const k = ioCubic(kis((s.u - 0.1) / (s.d - 0.4)));
  A.kisi(c, s, 'HATICE', 650, HZY, HSC, { kolL: 'onde', kolR: 'onde', sonEl: B.elDuvak(0.2 + 0.8 * k), bakis: [-0.5, 0.1], don: -0.2, ifade: { kas: 0.85 } });
  A.karanlik(c, [...L, [520, 1300, 700, 0.45]], 0.82);
};

// 6 — Zelal, yatağın yanında, ürkek. "Gülizar kim, / Hatice Hanım?"
S[6] = (c, s) => {
  O.kamera(c, s, { x: 380, y: 1330, z: 1.3 }, { x: 375, y: 1330, z: 1.36 }, { ease: yumusak, el: 0.4 });
  const L = A.zelalOda(c, s, { lamba: 0.75, kapiAcik: 1, sandikAcik: 0.45 });
  A.kisi(c, s, 'ZELAL_GECE', ZX, ZZ, ZS, { kolL: 'onde', kolR: 'onde', bakis: [0.7, -0.05], don: 0.25, ifade: { korku: 0.55, kasKalk: 0.7 }, nefes: true });
  A.karanlik(c, [...L, [230, 750, 520, 0.4], [520, 1300, 700, 0.45]], 0.82);
};

// 7 — Hatice kapıda; çıkarken döner. "Gülizar dereye düştü. / Dere kimseyi geri vermez."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1310, z: 1.08 }, { x: 680, y: 1310, z: 1.16 }, { ease: yumusak, el: 0.45 });
  const L = A.zelalOda(c, s, { lamba: 0.7, kapiAcik: 1, sandikAcik: 0.45 });
  const don = ioCubic(kis((s.u - 0.1) / 0.6));
  const hx = ODA.kx + ODA.kw / 2;
  A.kisi(c, s, 'ZELAL_GECE', ZX, ZZ, ZS, { kolL: 'onde', kolR: 'onde', bakis: [0.8, -0.05], don: 0.3, ifade: { korku: 0.7, kasKalk: 0.8 } });
  A.kisi(c, s, 'HATICE', hx, ODA.zem + 40, 0.76, { kolL: 'onde', kolR: 'onde', sonEl: B.elDuvak(1), don: lerp(0.5, -0.3, don), bakis: [lerp(0.6, -0.7, don), 0.08], ifade: { kas: 0.9 } });
  A.karanlik(c, [...L, [230, 750, 520, 0.4], [700, 1250, 760, 0.5]], 0.82);
};

// 8 — Koridor: Hatice lambasıyla uzaklaşır; belindeki anahtarlar şıngırdar, biri parlar. "Belinde bir anahtar / şıngırdıyordu."
S[8] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1220, z: 1.05 }, { x: 540, y: 1200, z: 1.2 }, { ease: yumusak, el: 0.6 });
  const L = A.konakKoridor(c, s, { lamba: 0.35, kapiIsik: 0 });
  B.deliklik(c);
  const zy = lerp(1700, 1420, s.u / s.d), sc = B.korSc(zy);
  A.kisi(c, s, 'HATICE', 560, zy, sc, { yon: 'arka', yuru: s.t * 5.5, kolL: 'yan', kolR: LKOL, sonEl: A.elLamba(s.t) });
  const parla = Math.max(0, Math.sin(Math.min(1, kis((s.u - 0.4) / 1.2)) * Math.PI));
  B.belAnahtar(c, 560 - 6 * sc, zy, sc, s.t, 1, parla);
  const [fx, fy] = A.lambaAlevi('HATICE', 560, zy, sc, LKOL, s.t);
  A.karanlik(c, [...L, [fx, fy - 40, 900 * sc * A.titre(s.t), 1]], 0.86);
};

module.exports = S;
