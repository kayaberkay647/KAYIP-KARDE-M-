// 16 YAŞINDAYDIM 6. Bölüm — "Tespih": 20 çekim.
// Boş yatak, ıslak izler; izler konağa; kapanmış kapı; kilitli oda, "BERFİN 9"; kapı kilitlenir; hava deliğinde gözler.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=06 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const R = require('../b03/oda3');
const E4 = require('../b04/ortak4');
const E = require('./ortak6');
const { W, H, kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const AY = '170,190,255';
const flas = (c, g) => { if (g <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${Math.min(1, g)})`; c.fillRect(0, 0, W, H); c.restore(); };
const sonra = (u, V, h = 7) => (u >= V ? Math.exp(-(u - V) * h) : 0);
// elinde fenerle kişi; ışık konumunu döndürür
const fenerli = (c, s, ad, x, zy, sc, o = {}) => { A.kisi(c, s, ad, x, zy, sc, { kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t + x), ...o }); return A.lambaAlevi(ad, x, zy, sc, 'fener', s.t); };
const odaGece = (c, I, g = 0.8) => A.karanlik(c, [[430, 790, 520, 0.6], [675, 740, 300, 0.5], ...I], g, '6,8,20');

// 1 — Boş yatak, açık pencere, içeri kar giriyor. Vuruş. "O gece Berfin'in / yatağı boştu."
S[1] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 2.8);
  O.kamera(c, s, { x: 520, y: 1300, z: 1.0 }, { x: 440, y: 1420, z: 1.24 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.geceOda(c, s, { pencereAcik: true, izler: 0.8 });
  odaGece(c, [[420, 1600, 600, 0.7]], 0.8);
  flas(c, 0.4 * sonra(s.u, V, 9));
};
// 2 — Tahtada pencereden yatağa ıslak izler (insert). "Pencereden içeri / ıslak izler girmişti."
S[2] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 600, z: 1.1 }, { x: 540, y: 1300, z: 1.0 }, { ease: yumusak, el: 0.3 });
  E.izTahta(c, s);
  A.karanlik(c, [[540, 300, 900, 0.8]], 0.5, '6,8,20');
};
// 3 — Kapı açılır; elinde lambayla Gülizar, boş yatağı görür, haykırır. "Hilal! / Kızım!"
S[3] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 1.8);
  O.kamera(c, s, { x: 640, y: 1280, z: 1.0 }, { x: 680, y: 1270, z: 1.08 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.geceOda(c, s, { pencereAcik: true, kapiAcik: 1, izler: 0.8 });
  const L = fenerli(c, s, 'GULIZAR', 920, 1560, 0.6, { bakis: [-0.7, 0.4], don: -0.3, ifade: { korku: 1, kasKalk: 1, yas: 0.5 }, kolL: 'saril' });
  odaGece(c, [[L[0], L[1], 800, 1]], 0.8);
};
// 4 — Baba fenerle pencereye eğilir. "İzler konağa / gidiyor."
S[4] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1300, z: 1.02 }, { x: 600, y: 1300, z: 1.08 }, { ease: yumusak, el: 0.4 });
  E.geceOda(c, s, { pencereAcik: true, kapiAcik: 1, yatak: true });
  const L1 = fenerli(c, s, 'BABA', 470, 1700, 0.66, { bakis: [-0.3, -0.3], don: -0.1, egim: 0.04, ifade: { kas: 0.7 } });
  A.kisi(c, s, 'ZELAL_GECE', 760, 1720, 0.64, { bakis: [-0.7, 0], don: -0.3, ifade: { korku: 0.7 }, kolL: 'saril', kolR: 'saril', nefes: true });
  const L2 = fenerli(c, s, 'GULIZAR', 940, 1720, 0.6, { bakis: [-0.7, 0], don: -0.3, ifade: { yas: 0.6, korku: 0.5 } });
  odaGece(c, [[L1[0], L1[1], 700, 1], [L2[0], L2[1], 600, 0.9]], 0.8);
};
// 5 — Zelal. "Konak boştu. / Kapısı açıktı!"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1320, z: 1.08 }, { x: 560, y: 1320, z: 1.14 }, { ease: yumusak, el: 0.4 });
  E.geceOda(c, s, { pencereAcik: true, kapiAcik: 1, yatak: false });
  const L1 = fenerli(c, s, 'BABA', 300, 1720, 0.66, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.5 } });
  A.kisi(c, s, 'ZELAL_GECE', 560, 1720, 0.64, { bakis: [0.2, 0], ifade: { korku: 0.8, kasKalk: 1 }, kolL: 'yan', kolR: [40, -40], nefes: true });
  const L2 = fenerli(c, s, 'GULIZAR', 800, 1720, 0.6, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 0.4 } });
  odaGece(c, [[L1[0], L1[1], 700, 1], [L2[0], L2[1], 600, 0.9]], 0.8);
};
// 6 — Gülizar, taş kesilmiş. "Hüsnü ölmedi. / Ben biliyordum."
S[6] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1330, z: 1.14 }, { x: 650, y: 1340, z: 1.22 }, { ease: yumusak, el: 0.4 });
  E.geceOda(c, s, { pencereAcik: true, kapiAcik: 1, yatak: false });
  A.kisi(c, s, 'ZELAL_GECE', 470, 1720, 0.64, { bakis: [0.7, 0], don: 0.3, ifade: { korku: 0.6 }, kolL: 'saril', kolR: 'saril', nefes: true });
  const L = fenerli(c, s, 'GULIZAR', 720, 1720, 0.6, { bakis: [-0.2, 0.1], don: -0.1, ifade: { kas: 0.8, yas: 0.3 } });
  odaGece(c, [[L[0], L[1], 700, 1]], 0.8);
};
// 7 — Karlı gece yolu: üçü fenerlerle izleri takip eder (arkadan). "İzler bizi / konağa götürdü."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1400, z: 1.0 }, { x: 560, y: 1360, z: 1.08 }, { ease: yumusak, el: 0.4 });
  E4.karliYol(c, s);
  const g = s.u / s.d, I = [];
  [['BABA', 300, 0.5], ['ZELAL_GECE', 430, 0.46], ['GULIZAR', 560, 0.46]].forEach(([ad, x0, sc], i) => {
    const zy = lerp(1900, 1760, g) - i * 20, x = x0 + g * 60;
    A.kisi(c, s, ad, x, zy, sc, { yon: 'arka', yuru: s.t * 5 + i, kolL: 'yan', kolR: 'fener', sonEl: A.elLamba(s.t + i) });
    const [lx, ly] = A.lambaAlevi(ad, x, zy, sc, 'fener', s.t); I.push([lx, ly, 360, 1]);
  });
  A.karanlik(c, [[870, 1110, 300, 0.7], ...I], 0.6, '6,10,24');
};
// 8 — Karda Berfin'in kırmızı tokası (insert).
S[8] = (c, s) => {
  O.kamera(c, s, { x: 500, y: 980, z: 1.0 }, { x: 460, y: 1000, z: 1.12 }, { ease: (x) => x, el: 0.3 });
  E.tokaKar(c, s);
  A.karanlik(c, [[440, 1000, 700, 1]], 0.55, '6,10,24');
};
// 9 — Konak gece; ardına kadar açık bıraktıkları kapı şimdi kapalı. "Ardına kadar açık kapı / kapanmıştı."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1100, z: 1.0 }, { x: 540, y: 1080, z: 1.3 }, { ease: yumusak, el: 0.3 });
  A.konakDis(c, s, { mum: 0 });
  O.gece(c, 0.5, '#2a3458');
  E4.karYagar(c, s.t, 60);
};
// 10 — Konağın önünde Baba ikisine döner. "Burada bekleyin. / Köyü çağırırım."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1360, z: 1.0 }, { x: 540, y: 1380, z: 1.06 }, { ease: yumusak, el: 0.4 });
  A.konakDis(c, s, { mum: 0 });
  O.gece(c, 0.5, '#2a3458');
  const I = [];
  const L1 = fenerli(c, s, 'BABA', 760, 1780, 0.62, { bakis: [-0.7, 0], don: -0.3, ifade: { kas: 0.6 } }); I.push([L1[0], L1[1], 600, 1]);
  A.kisi(c, s, 'ZELAL_GECE', 520, 1790, 0.6, { bakis: [0.7, 0], don: 0.3, ifade: { korku: 0.5 }, kolL: 'saril', kolR: 'saril', nefes: true });
  const L2 = fenerli(c, s, 'GULIZAR', 320, 1790, 0.58, { bakis: [0.7, 0], don: 0.3, ifade: { yas: 0.4 } }); I.push([L2[0], L2[1], 500, 1]);
  E4.karYagar(c, s.t, 60);
  A.karanlik(c, I, 0.6, '6,10,24');
};
// 11 — Karanlık koridor: Zelal fenerle tek başına ilerler (arkadan). "Ama ben / bekleyemedim."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1260, z: 1.0 }, { x: 540, y: 1220, z: 1.06 }, { ease: yumusak, el: 0.4 });
  A.konakKoridor(c, s, { lamba: 0, kapiIsik: 0.4 });
  const zy = lerp(1740, 1430, ioCubic(kis(s.u / s.d))), sc = B.korSc(zy);
  const L = fenerli(c, s, 'ZELAL_GECE', 540, zy, sc, { yon: 'arka', yuru: s.t * 4 });
  A.karanlik(c, [[L[0], L[1], 700 * sc / 0.7, 1], [540, 1000, 300, 0.4]], 0.8);
};
// 12 — Kilitli oda; beşik kendi kendine sallanır; Zelal duvara döner. "Duvarda yeni / bir isim vardı."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1290, z: 1.04 }, { x: 580, y: 1290, z: 1.1 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 0.4, besikAci: R.besikAci(s.t, 1.6), sabah: 0.5, renk: AY });
  const L = fenerli(c, s, 'ZELAL_GECE', 760, 1700, 0.68, { bakis: [-0.8, -0.2], don: -0.35, ifade: { korku: 0.8, kasKalk: 1 }, nefes: true });
  A.karanlik(c, [[L[0], L[1], 800, 1]], 0.84);
};
// 13 — Duvarda taze kazıntı "BERFİN 9" ve ilk çentik (insert). Vuruş.
S[13] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 0.18);
  O.kamera(c, s, { x: 520, y: 1000, z: 1.06 }, { x: 540, y: 1040, z: 1.18 + B.yumruk(s.u, V, 0.1) }, { ease: (x) => x, el: 0.3, sars: B.darbe(s.u, V, 0.4) * 6 });
  E.duvarIsim(c, s, { p: 1 });
  A.karanlik(c, [[700, 1100, 900, 1]], 0.6);
};
// 14 — Zelal kapıya döner; kapının ardından Berfin'in sesi. "Abla... / burası çok soğuk."
S[14] = (c, s) => {
  O.kamera(c, s, { x: 680, y: 1290, z: 1.08 }, { x: 700, y: 1290, z: 1.14 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { kapiAcik: 0.4, besikAci: R.besikAci(s.t, 1.2), sabah: 0.5, renk: AY });
  const don = kis((s.u - 0.6) / 0.4);
  const L = fenerli(c, s, 'ZELAL_GECE', 640, 1700, 0.68, { bakis: [lerp(-0.6, 0.8, don), 0], don: lerp(-0.3, 0.35, don), ifade: { korku: 0.6, kasKalk: 1, yas: 0.3 * don }, nefes: true });
  A.karanlik(c, [[L[0], L[1], 800, 1]], 0.84);
};
// 15 — Kapı çarpar, kilit döner.
S[15] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.03, 0.13), KK = A.efektAn(s, 'kilit_kapanir', 0.03, 0.93);
  O.kamera(c, s, { x: 700, y: 1290, z: 1.06 }, { x: 720, y: 1280, z: 1.1 }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, CARP, 0.35) * 8 + B.darbe(s.u, KK, 0.2) * 3 });
  const ac = s.u < CARP ? 0.4 * (1 - s.u / CARP) : 0;
  R.oda(c, s, { kapiAcik: ac, kapiSars: s.u > CARP ? s.u - CARP : 0, sabah: 0.5, renk: AY });
  const L = fenerli(c, s, 'ZELAL_GECE', 640, 1700, 0.68, { bakis: [0.8, 0], don: 0.35, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', nefes: true });
  A.karanlik(c, [[L[0], L[1], 800, 1]], 0.84);
};
// 16 — Zelal kapıya yapışır, vurur (arkadan). "Kim var orada? / Aç kapıyı!"
S[16] = (c, s) => {
  const vur = Math.abs(Math.sin(s.t * 9));
  O.kamera(c, s, { x: 720, y: 1290, z: 1.12 }, { x: 720, y: 1290, z: 1.16 }, { ease: yumusak, el: 0.5, sars: vur * 2 });
  R.oda(c, s, { kapiAcik: 0, kapiSars: (s.t * 3) % 1, sabah: 0.5, renk: AY });
  A.kisi(c, s, 'ZELAL_GECE', 920, 1660, 0.68, { yon: 'arka', egim: 0.05, kolL: 'kapi', kolR: [lerp(30, 70, vur), -40], nefes: true });
  A.karanlik(c, [[620, 900, 700, 0.5], [900, 1300, 400, 0.5]], 0.84);
};
// 17 — Kapının altındaki ışıkta iki gölge: iri ve küçük. "Kapının altında / iki gölge vardı."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1220, z: 1.0 }, { x: 540, y: 1220, z: 1.12 }, { ease: yumusak, el: 0.3 });
  D.kapiAltiIc(c, s, { isik: 1, ayak: [[400, 1], [700, kis((s.u - 0.6) / 0.5) * 0.8]] });
};
// 18 — Zelal kapıdan geri çekilir; kapı altında gölgeler; arkadan Hüsnü'nün sesi. "Gün saymaya başla, / gelin."
S[18] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0.03, 3.0);
  O.kamera(c, s, { x: 700, y: 1290, z: 1.08 }, { x: 720, y: 1290, z: 1.16 + B.yumruk(s.u, V, 0.08) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 6 });
  R.oda(c, s, { kapiAcik: 0, sabah: 0.5, renk: AY });
  D.kapiAltIsik(c, 1, [0.3, 0.7]);
  const g = cikis(kis(s.u / 1.4));
  A.kisi(c, s, 'ZELAL_GECE', lerp(820, 640, g), 1700, 0.68, { yuru: g > 0 && g < 1 ? -s.t * 5 : null, bakis: [0.8, 0], don: 0.35, ifade: { korku: 1, kasKalk: 1 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[R.KO.kx + R.KO.kw / 2, 1600, 600, 0.9], [620, 900, 600, 0.5]], 0.84);
};
// 19 — Ay ışığında Zelal hava deliğine döner. "Sonra hava deliğinden / biri bana baktı."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1150, z: 1.0 }, { x: 660, y: 1020, z: 1.06 }, { ease: yumusak, el: 0.4 });
  R.oda(c, s, { sabah: 0.9, renk: AY, besikX: 500 });
  const don = kis((s.u - 0.8) / 0.5);
  A.kisi(c, s, 'ZELAL_GECE', 700, 1640, 0.68, { yon: don > 0.5 ? 'arka' : undefined, bakis: [0.2, -0.6], ifade: { korku: 0.8 }, kolL: 'saril', kolR: 'saril', nefes: true });
  A.karanlik(c, [[600, 900, 800, 0.8]], 0.86);
};
// 20 — Hava deliğinde iki göz (insert); fısıltı; vuruşta siyah. "Sus. / Onu ben kurtaracağım."
S[20] = (c, s) => {
  const SON = A.efektAn(s, 'korku_vurus', 0.03, 3.1);
  if (s.u >= SON) { B.siyah(c, 1); return; }
  O.kamera(c, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 900, z: 1.3 }, { ease: (x) => x, el: 0.3, son: SON });
  E.delikGoz(c, s, { a: kis((s.u - 0.2) / 0.6) });
};

for (let i = 1; i <= 20; i++) if (!S[i]) S[i] = (ctx) => { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, 1080, 1920); };
module.exports = S;
