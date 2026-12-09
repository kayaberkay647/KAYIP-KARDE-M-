// 16 YAŞINDAYDIM 2. Bölüm — Çekim 31–35: bu gece; Zelal anahtarı oyuktan alır, kapıya fısıldar, anahtar deliğindeki göz, kilit açılır
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const Y = require('../b01/yardim');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const LKOL = [22, -40];
const LSC = A.LSC;
// lamba sol elde (sağ el boşta kalsın)
const lambaSol = (t, ek) => (q, eL, eR) => { A.gazLambasi(q, eL[0], eL[1] + 226 * LSC, LSC, t, 1); if (ek) ek(q, eL, eR); };
const alevSol = (ad, x, zy, sc, kol, t) => { const k = require('../karakter').K[ad], ss = sc * (k.olcek || 1); const [ex, ey] = A.elDunya(ad, x, zy, sc, kol, -1, t); return [ex, ey + (226 - 128) * LSC * ss]; };
const zelalLamba = (c, s, x, zy, sc, o = {}) => {
  const kol = o.kolR || LKOL;
  A.kisi(c, s, 'ZELAL_GECE', x, zy, sc, { kolL: 'yan', sonEl: A.elLamba(s.t), ...o, kolR: kol });
  return A.lambaAlevi('ZELAL_GECE', x, zy, sc, kol, s.t);
};

// 31 — Zelal lambasıyla oyuğa uzanır, anahtarı alır, döner; elinde anahtar. "Bu gece, herkes uyuyunca / anahtarı aldım."
S[31] = (c, s) => {
  const AH = A.efektAn(s, 'anahtar_halka', 0.3, 1.5);
  O.kamera(c, s, { x: 640, y: 1080, z: 1.6 }, { x: 640, y: 1090, z: 1.7 }, { ease: yumusak, el: 0.5 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.35 });
  B.deliklik(c);
  B.oyuk(c, { anahtar: s.u < AH });
  const x = 680, zy = 1290, sc = B.korSc(zy), KL = [-6, -40];
  const uz = kis((s.u - 0.4) / 0.6) * (1 - kis((s.u - AH - 0.1) / 0.5));
  const T = Y.kolIK('kadin', 1, Y.yerel('ZELAL_GECE', x, zy, sc, B.OYUK[0] - 2, B.OYUK[1] + 12));
  const don = s.u > AH + 0.7;
  const kolR = don ? 'tut' : [lerp(7, T[0], uz), lerp(3, T[1], uz)];
  const anahtarda = s.u > AH;
  A.kisi(c, s, 'ZELAL_GECE', x, zy, sc, { ...(don ? { bakis: [0.1, 0.1], ifade: { korku: 0.7, kasKalk: 0.6 }, nefes: true } : { yon: 'arka' }),
    kolL: KL, kolR, sonEl: lambaSol(s.t, anahtarda ? B.elAnahtar : null) });
  const [fx, fy] = alevSol('ZELAL_GECE', x, zy, sc, KL, s.t);
  A.karanlik(c, [...L, [fx, fy - 30, 560 * A.titre(s.t), 1]], 0.9);
};

// 32 — Kilitli kapının dibinde Zelal (arkadan), eğilip fısıldar. "Sen... / Gülizar mısın?"
S[32] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1080, z: 1.75 }, { x: 545, y: 1070, z: 1.92 }, { ease: yumusak, el: 0.5 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.55 });
  B.deliklik(c);
  const zy = 1290, sc = B.korSc(zy);
  const [fx, fy] = zelalLamba(c, s, 600, zy, sc, { yon: 'arka', egim: 0.06 * ioCubic(kis(s.u / 0.8)) });
  A.karanlik(c, [...L, [fx, fy - 30, 620 * sc * A.titre(s.t), 1]], 0.9);
};

// 33 — Anahtar deliği (insert): içeride göz; yavaşça kırpar, ıslanır. Kapının ardından: "Yıllardır bana kimse / adımla seslenmedi."
S[33] = (c, s) => {
  O.kamera(c, s, { x: 544, y: 905, z: 2.2 }, { x: 544, y: 900, z: 2.45 }, { ease: (x) => x, el: 0.3 });
  const kirp = (an) => (s.u > an && s.u < an + 0.3 ? Math.sin((s.u - an) / 0.3 * Math.PI) : 0);
  const ac = 0.75 * (1 - Math.max(kirp(1.6), kirp(3.7)));
  B.anahtarDeligi(c, s, { goz: ac, bak: [Math.sin(s.t * 0.7) * 0.2, 0.35 + Math.sin(s.t * 0.5) * 0.1] });
  A.karanlik(c, [[380, 1250, 700 * A.titre(s.t), 0.85], [544, 900, 220, 0.9]], 0.8);
};

// 34 — Zelal (önden) kapının önünde; anahtarı göğsüne bastırır, kararlı. "Seni buradan / çıkaracağım."
S[34] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1130, z: 1.95 }, { x: 540, y: 1135, z: 2.05 }, { ease: yumusak, el: 0.4 });
  const L = A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.55 });
  B.deliklik(c);
  const zy = 1330, sc = B.korSc(zy), KL = [-6, -40];
  A.kisi(c, s, 'ZELAL_GECE', 540, zy, sc, { bakis: [0.05, 0], ifade: { kas: 0.35, korku: 0.45, yas: 0.5 }, kolL: KL, kolR: 'saril', sonEl: lambaSol(s.t, B.elAnahtar), nefes: true });
  const [fx, fy] = alevSol('ZELAL_GECE', 540, zy, sc, KL, s.t);
  A.karanlik(c, [...L, [fx, fy - 30, 540 * A.titre(s.t), 1]], 0.9);
};

// 35 — Asma kilit (insert): titreyen anahtar döner; kilit açılır. "Elim titriyordu. / Kilit açıldı."
S[35] = (c, s) => {
  const KA = A.efektAn(s, 'kilit_acilir', 0.35, 0.85);
  O.kamera(c, s, { x: 540, y: 1000, z: 1.05 }, { x: 540, y: 980, z: 1.2 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, KA, 0.3) * 3 });
  const cevir = ioCubic(kis((s.u - (KA - 0.35)) / 0.35));
  B.asmaKilitYakin(c, s, { anahtar: true, cevir, acik: cikis(kis((s.u - KA) / 0.15)), sars: s.u < KA ? 0.25 : 0.05 });
  A.karanlik(c, [[240, 1400, 1100 * A.titre(s.t), 1]], 0.6);
};

module.exports = S;
