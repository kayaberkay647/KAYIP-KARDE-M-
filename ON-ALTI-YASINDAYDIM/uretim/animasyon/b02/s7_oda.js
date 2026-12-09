// 16 YAŞINDAYDIM 2. Bölüm — Çekim 36–42: kilitli odanın içi; çizikli duvarlar, beşik, duvara dönük Gülizar, Hüsnü kapıda, kapı kilitlenir, lamba söner
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const KO = B.KO;
const LKOL = [22, -40], LSC = A.LSC;
const GX = 340, GZ = 1640, GS = 0.72;   // Gülizar köşede, duvara dönük
const BESX = 610;
const besikAci = (t) => Math.sin(t * 2.2) * 0.07;
const gulizar = (c, s, o = {}) => A.kisi(c, s, 'GULIZAR', GX, GZ, GS, { yon: 'arka', kolL: 'yan', kolR: 'yan', egim: Math.sin(s.t * 0.9) * 0.012, ...o });
const zelalLamba = (c, s, x, zy, sc, o = {}) => {
  const kol = o.kolR || LKOL;
  A.kisi(c, s, 'ZELAL_GECE', x, zy, sc, { kolL: 'yan', sonEl: A.elLamba(s.t, o.yanik == null ? 1 : o.yanik), ...o, kolR: kol });
  return A.lambaAlevi('ZELAL_GECE', x, zy, sc, kol, s.t);
};
const alevSol = (ad, x, zy, sc, kol, t) => { const k = require('../karakter').K[ad], ss = sc * (k.olcek || 1); const [ex, ey] = A.elDunya(ad, x, zy, sc, kol, -1, t); return [ex, ey + (226 - 128) * LSC * ss]; };
// Hüsnü: sağ elde lamba, sol elde tespih
const husnuEl = (s) => (q, eL, eR) => { A.gazLambasi(q, eR[0], eR[1] + 226 * LSC, LSC, s.t, 1); O.tespih(q, eL[0], eL[1] + 4, 120, 0.12 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22'); };
const HX = KO.kx + KO.kw / 2, HZ = KO.zem, HS = 0.6;

// 36 — Oda içinden: kapı gıcırdayarak açılır; eşikte lambasıyla Zelal. Lamba duvarları aydınlatır: her yer çizik. Beşik kendi kendine sallanır.
// "Duvarlar çizik doluydu. / Yıllarca gün saymıştı."
S[36] = (c, s) => {
  O.kamera(c, s, { x: 700, y: 1250, z: 1.05 }, { x: 600, y: 1260, z: 1.04 }, { ease: yumusak, el: 0.6 });
  const ac = ioCubic(kis((s.u - 0.1) / 1.5));
  B.kilitliOda(c, s, { kapiAcik: ac, besikX: BESX, besikAci: besikAci(s.t) });
  gulizar(c, s);
  const gir = ioCubic(kis((s.u - 1.9) / 1.2));
  const x = lerp(955, 900, gir), zy = lerp(1600, 1680, gir), sc = lerp(0.6, 0.66, gir);
  let fx = x, fy = 1300;
  if (ac > 0.05) {
    c.save(); if (gir < 0.05) { c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip(); }
    [fx, fy] = zelalLamba(c, s, x, zy, sc, { bakis: [-0.5, -0.1], don: -0.2, ifade: { korku: 0.6, kasKalk: 0.7 }, yuru: gir > 0 && gir < 1 ? s.t * 4 : null });
    c.restore();
  }
  A.karanlik(c, [[fx, fy - 40, (480 + 260 * gir) * A.titre(s.t), ac], [HX, 1300, 260, 0.3 * ac]], 0.93);
};

// 37 — Duvar (insert): sıra sıra çentikler; kamera aşağı iner: "GÜLİZAR 16" ve altında taze kazınmış "ZELAL 16". (vuruş)
// "En altta taze kazınmış / bir isim vardı. Benimki."
S[37] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.87);
  O.kamera(c, s, { x: 540, y: 820, z: 1.1 }, { x: 560, y: 1560, z: 1.22 + B.yumruk(s.u, V, 0.12) }, { ease: yumusak, el: 0.3, bas: 0.2, son: 3.6, sars: B.darbe(s.u, V, 0.4) * 5 });
  B.duvarYakin(c, s, { parla: s.u > V ? Math.exp(-(s.u - V) * 1.4) : 0 });
  A.karanlik(c, [[1000, 1000, 1300 * A.titre(s.t), 1]], 0.6);
};

// 38 — Geniş: köşede, beşiğin yanında, yüzü duvara dönük bir kız; uzun saçları. Zelal lambasıyla donakalır. (ninni)
S[38] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1260, z: 1.0 }, { x: 540, y: 1280, z: 1.08 }, { ease: (x) => x, el: 0.4 });
  B.kilitliOda(c, s, { kapiAcik: 1, besikX: BESX, besikAci: besikAci(s.t) });
  gulizar(c, s);
  const [fx, fy] = zelalLamba(c, s, 880, 1700, 0.72, { bakis: [-0.8, 0], don: -0.35, ifade: { korku: 0.9, kasKalk: 0.9 }, kolL: 'saril', nefes: true });
  A.karanlik(c, [[fx, fy - 40, 1000 * A.titre(s.t), 1], [GX, 1250, 380, 0.25]], 0.92);
};

// 39 — Yakın: Gülizar dönmeden konuşur; beşik durur. "Kapıyı kapat, Zelal. / Ağa geliyor."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1300, z: 1.28 }, { x: 450, y: 1290, z: 1.36 }, { ease: yumusak, el: 0.4 });
  const dur = 1 - kis((s.u - 0.3) / 1.2);
  B.kilitliOda(c, s, { kapiAcik: 1, besikX: BESX, besikAci: besikAci(s.t) * dur });
  gulizar(c, s, { egim: 0.03 * kis((s.u - 2.0) / 0.6) });
  A.karanlik(c, [[1000, 1280, 1000 * A.titre(s.t), 1], [GX, 1250, 300, 0.2]], 0.92);
};

// 40 — Kapıda, elinde lamba ve tespihle Hüsnü belirir; Zelal döner. "Demek odayı / buldun, gelin."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 650, y: 1280, z: 1.04 }, { x: 680, y: 1280, z: 1.1 }, { ease: yumusak, el: 0.5 });
  B.kilitliOda(c, s, { kapiAcik: 1, besikX: BESX });
  gulizar(c, s);
  const p = cikis(kis(s.u / 0.6));
  A.kisi(c, s, 'HUSNU', HX, lerp(1585, HZ, p), HS, { bakis: [-0.6, 0.1], don: -0.2, ifade: { kas: 0.85 }, kolL: 'onde', kolR: LKOL, sonEl: husnuEl(s) });
  const [hx, hy] = A.lambaAlevi('HUSNU', HX, HZ, HS, LKOL, s.t);
  const don = ioCubic(kis((s.u - 0.3) / 0.5));
  const KL = [-6, -40];
  A.kisi(c, s, 'ZELAL_GECE', 640, 1700, 0.72, { bakis: [lerp(-0.6, 0.8, don), 0], don: lerp(-0.3, 0.4, don), ifade: { korku: 1, kasKalk: 1 }, kolL: KL, kolR: 'saril',
    sonEl: (q, eL, eR) => A.gazLambasi(q, eL[0], eL[1] + 226 * LSC, LSC, s.t, 1), nefes: true });
  const [zx, zy] = alevSol('ZELAL_GECE', 640, 1700, 0.72, KL, s.t);
  A.karanlik(c, [[hx, hy - 40, 700 * A.titre(s.t) * p, 1], [zx, zy - 40, 800 * A.titre(s.t), 1]], 0.92);
};

// 41 — Hüsnü geri çekilir, kapıyı çarparak kapatır; Zelal kapıya atılır. "O zaman artık / burada kalırsın."
S[41] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.03, 2.99);
  O.kamera(c, s, { x: 670, y: 1280, z: 1.06 }, { x: 680, y: 1280, z: 1.12 }, { ease: yumusak, el: 0.5, sars: s.u > CARP && s.u < CARP + 0.35 ? 7 * (1 - (s.u - CARP) / 0.35) : 0 });
  const k0 = CARP - 0.55, ac = s.u < k0 ? 1 : 1 - Math.pow(kis((s.u - k0) / 0.55), 2);
  B.kilitliOda(c, s, { kapiAcik: ac, kapiSars: s.u > CARP ? s.u - CARP : 0, besikX: BESX });
  gulizar(c, s);
  let hx = 0, hy = 0;
  if (ac > 0.02) {
    const geri = kis((s.u - (k0 - 0.2)) / 0.6);
    c.save(); c.beginPath(); c.rect(KO.kx + KO.kw * (1 - ac), -2000, 4000, 6000); c.clip();
    A.kisi(c, s, 'HUSNU', HX, lerp(HZ, 1575, geri), HS * lerp(1, 0.95, geri), { bakis: [-0.6, 0.1], don: -0.2, ifade: { kas: 0.95 }, kolL: 'onde', kolR: LKOL, sonEl: husnuEl(s) });
    c.restore();
    [hx, hy] = A.lambaAlevi('HUSNU', HX, HZ, HS, LKOL, s.t);
  }
  const at = ioCubic(kis((s.u - (k0 + 0.1)) / 0.6));
  const KL = [-6, -40], zx = lerp(640, 720, at);
  A.kisi(c, s, 'ZELAL_GECE', zx, 1700, 0.72, { bakis: [0.8, 0], don: 0.4, ifade: { korku: 1, kasKalk: 1, yas: s.u > CARP ? 0.6 : 0 }, kolL: KL, kolR: at > 0 ? [lerp(-14, 150, at), lerp(-142, -30, at)] : 'saril',
    yuru: at > 0 && at < 1 ? s.t * 10 : null, sonEl: (q, eL, eR) => A.gazLambasi(q, eL[0], eL[1] + 226 * LSC, LSC, s.t, 1), nefes: true });
  const [lx, ly] = alevSol('ZELAL_GECE', zx, 1700, 0.72, KL, s.t);
  const isiklar = [[lx, ly - 40, 780 * A.titre(s.t), 1]];
  if (ac > 0.02) isiklar.push([hx, hy - 40, 700 * A.titre(s.t) * ac, 1]);
  A.karanlik(c, isiklar, 0.92 + (s.u > CARP ? 0.03 : 0));
};

// 42 — Dışarıda asma kilit kapanır (insert). İçeride karanlık: Zelal kapıya yaslanmış; yerde lamba titrer. Lamba bir an söner, yanar:
// köşedeki kız artık Zelal'in hemen arkasında. Lamba söner. Siyah. "Ben de böyle / başlamıştım."
S[42] = (c, s) => {
  const KK = A.efektAn(s, 'kilit_kapanir', 0.03, 0.18), SON = A.efektAn(s, 'lamba_ufle', 0.12, 3.95);
  const ARA = 1.05;
  if (s.u < ARA) {
    O.kamera(c, s, { x: 540, y: 1000, z: 1.12 }, { x: 540, y: 990, z: 1.2 }, { ease: yumusak, el: 0.3, sars: B.darbe(s.u, KK, 0.35) * 6 });
    B.asmaKilitYakin(c, s, { acik: 1 - kis((s.u - KK + 0.06) / 0.06), sars: s.u > KK ? Math.exp(-(s.u - KK) * 4) : 0, isikX: 900, isikY: 600 });
    A.karanlik(c, [[900, 700, 1000 * A.titre(s.t), 1]], 0.6);
    return;
  }
  if (s.u >= SON) { B.siyah(c, 1); return; }
  const f = (s.u - ARA) / (SON - ARA);
  O.kamera(c, s, { x: 680, y: 1280, z: 1.1 }, { x: 720, y: 1300, z: 1.18 }, { ease: (x) => x, el: 0.5, bas: ARA });
  B.kilitliOda(c, s, { kapiAcik: 0, besikX: BESX });
  // titreme: SON'dan önce lamba bir an söner (0.25 sn), yeniden yanınca Gülizar yer değiştirmiş
  const KARA0 = SON - 1.05, KARA1 = KARA0 + 0.25;
  const yakin = s.u > KARA0;
  if (!yakin) gulizar(c, s);
  A.gazLambasi(c, 760, 1720, 0.42, s.t, 1);
  A.kisi(c, s, 'ZELAL_GECE', 930, 1650, 0.68, { yon: 'arka', egim: 0.05, kolL: 'kapi', kolR: 'kapi', nefes: true });
  if (yakin) A.kisi(c, s, 'GULIZAR', 820, 1700, 0.74, { yon: 'arka', kolL: 'yan', kolR: 'yan' });
  const titrek = s.u > SON - 1.4 ? A.titre(s.t * 3, 2.5) * (0.75 + 0.25 * Math.sin(s.t * 47)) : A.titre(s.t);
  const kara = s.u > KARA0 && s.u < KARA1;
  if (kara) { B.siyah(c, 0.97); return; }
  A.karanlik(c, [[760, 1660, 640 * titrek * (1 - 0.25 * f), 1]], 0.95);
};

module.exports = S;
