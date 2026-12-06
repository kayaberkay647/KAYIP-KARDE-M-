// KAPICI DAİRESİ 5. Bölüm — Çekim 1–12: ekmekli kapılar, bir numara hariç; Necdet'in yalvarışı
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = F.K, KP1 = F.KP1;
const daireIci = (c) => { c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.6, K.y + 300, 400, '#ffd9a0', 0.35); };
const necdetIci = T.necdetIci({ bakX: 640, isik: 0.6 });
const necdet = (c, s, x, zy, o = {}) => F.kisi(c, s, 'NECDET_GECE', x, zy, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { korku: 0.6, kasKalk: 0.6 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff6d0', 0.3), ...o });
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE', x, zy, 0.84, { bakis: [0.55, 0], don: 0.3, ifade: { kas: 0.4 }, kolL: 'yan', kolR: 'yan', ...o });
const titre = (s, g = 1) => Math.sin(s.t * 47) * 3 * g;
// 4. kat sahanlığı, Defne'nin kapısı (9)
const kat4 = (ctx, s, ciz, o = {}) => { B.sahanlik(ctx, { t: s.t, kapiNo: 9, isik: 1, kapiAc: o.ac || 0, kapiIci: daireIci, onPlan: ciz }); F.sabahIsik(ctx, 0.8); };

// 1 — Siyahtan açılış. Merdiven boşluğu, sabah: kapı kolunda buharı tüten ekmek poşeti. "Sabah bütün kapılarda ekmek vardı."
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1000, z: 1.0 }, { x: 600, y: 1080, z: 1.15 }, { ease: yumusak, el: 0.4 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 7, isik: 1, poset: true });
  F.sabahIsik(ctx, 1);
};

// 2 — Hol: "1" numaralı kapının kolu boş. "Bir numara hariç."
S[2] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.05 }, { x: 640, y: 1080, z: 1.55 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, {});
  F.sabahIsik(ctx, 0.7);
};

// 3 — Necdet kapıyı açar, boş kola bakar. "Ekmeğim... gelmemiş."
S[3] = (ctx, s) => {
  const ac = ioCubic(kis(s.u / 0.6));
  O.kamera(ctx, s, { x: 600, y: 1260, z: 1.25 }, { x: 600, y: 1270, z: 1.32 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.6 * ac, ici: necdetIci, onPlan: (c) => {
    if (ac > 0.6) necdet(c, s, 560, 1700, { bakis: [0.6, 0.3], don: 0.3, ifade: { korku: 0.7, kasKalk: 0.9 } });
  } });
  F.sabahIsik(ctx, 0.6);
};

// 4 — 4. kat: Necdet "9" numaralı kapıyı yumruklar. "Defne Hanım! Açın lütfen!"
S[4] = (ctx, s) => {
  const vur = Math.max(0, Math.sin(s.t * 14));
  O.kamera(ctx, s, { x: 600, y: 1230, z: 1.15 }, { x: 600, y: 1240, z: 1.2 }, { ease: yumusak, el: 0.5, sars: 2 * vur });
  kat4(ctx, s, (c) => {
    necdet(c, s, 720, 1700, { bakis: [-0.7, -0.1], don: -0.4, egim: -0.05, ifade: { korku: 0.9, kasKalk: 0.8 }, kolL: [lerp(30, 70, vur), lerp(-40, -10, vur)], kolR: 'yan' });
  });
};

// 5 — Defne kapıyı açar; ikisi kapının önünde. "Ekmeğiniz mi gelmedi?"
S[5] = (ctx, s) => {
  O.kamera(ctx, s, { x: 600, y: 1260, z: 1.25 }, { x: 600, y: 1265, z: 1.3 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => {
    defne(c, s, 430, 1690, { bakis: [0.6, 0], ifade: { kas: 0.5 } });
    necdet(c, s, 790, 1710, { bakis: [-0.6, 0], ifade: { korku: 0.8, kasKalk: 0.7 } });
  }, { ac: 0.6 });
};

// 6 — Necdet titrer. "Kazan beni seçti! Siz seçtirdiniz!"
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 780, y: 1310, z: 1.62 }, { x: 780, y: 1315, z: 1.7 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => necdet(c, s, 790 + titre(s), 1710, { bakis: [-0.6, 0], ifade: { korku: 1, kas: 0.6 }, kolL: [30, -60], kolR: [20, -40] }), { ac: 0.6 });
};

// 7 — Defne. "Siz de Arda'yı seçtirecektiniz."
S[7] = (ctx, s) => {
  O.kamera(ctx, s, { x: 440, y: 1300, z: 1.62 }, { x: 440, y: 1305, z: 1.7 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => defne(c, s, 430, 1690, { bakis: [0.6, 0], ifade: { kas: 0.9 }, kolL: 'bel', kolR: 'bel' }), { ac: 0.6 });
};

// 8 — Necdet yalvarır. "Bu gece kazana ne isterseniz veririm."
S[8] = (ctx, s) => {
  O.kamera(ctx, s, { x: 780, y: 1310, z: 1.62 }, { x: 780, y: 1300, z: 1.7 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => necdet(c, s, 790 + titre(s, 0.5), 1710, { bakis: [-0.6, -0.1], egim: -0.05, ifade: { korku: 0.8, kasKalk: 0.9 }, kolL: [40, -80], kolR: [-30, -80] }), { ac: 0.6 });
};

// 9 — Defne. "Selin'i geri verin."
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 440, y: 1300, z: 1.7 }, { x: 440, y: 1300, z: 1.78 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => defne(c, s, 430, 1690, { bakis: [0.6, 0], ifade: { kas: 0.9, korku: 0.1 } }), { ac: 0.6 });
};

// 10 — Necdet donar, gözlüğü parlar. "Selin'i kazan aldı."
S[10] = (ctx, s) => {
  const g = kis((s.u - 0.3) / 0.8);
  O.kamera(ctx, s, { x: 780, y: 1300, z: 1.7 }, { x: 780, y: 1290, z: 1.85 }, { ease: yumusak, el: 0.3 });
  kat4(ctx, s, (c) => necdet(c, s, 790, 1710, { bakis: [-0.4, 0.1], ifade: { korku: 0.2, kas: 0.5 }, gozlukIsik: rgba('#fff6d0', 0.3 + 0.5 * g) }), { ac: 0.6 });
  O.karartma(ctx, 0.15 * g);
};

// 11 — Necdet merdivenden iner; koltuğunun altında aidat defteri. "Koltuğunun altında aidat defteri vardı."
S[11] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.1) / 2.6));
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.05 }, { x: 520, y: 1210, z: 1.08 }, { ease: yumusak, el: 0.5 });
  kat4(ctx, s, (c) => {
    defne(c, s, 470, 1670, { bakis: [0.2, 0.2], ifade: { kasKalk: 0.6 } });
    necdet(c, s, lerp(820, 230, p), 1740, { yuru: p < 1 ? s.u * 9 : null, bakis: [-0.6, 0.2], don: -0.35, ifade: { korku: 0.3, kas: 0.6 }, kolL: [-12, -60], sonEl: F.defterSol });
  }, { ac: 0.6 });
};

// 12 — Defne sahanlıkta yalnız. RIZA (iç ses): "O defterde bütün kapıcıların adı yazılı."
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.08 }, { x: 560, y: 1260, z: 1.28 }, { ease: yumusak, el: 0.4 });
  kat4(ctx, s, (c) => defne(c, s, 560, 1700, { bakis: [-0.6, 0.15], don: -0.3, ifade: { kasKalk: 0.5, korku: 0.2 } }), { ac: 0.6 });
  isik(ctx, 300, 1700, 500, '#ff8a3a', 0.1 * kis(s.u / s.d));
};

module.exports = S;
