// KAPICI DAİRESİ 1. Bölüm — Çekim 22–30: sabah
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak1');
const Y = require('./yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const TEN = Kr.K.DEFNE.ten, HIRKA = Kr.K.DEFNE.ust.renk;
const sabahIsik = (ctx, g = 1) => { isik(ctx, 900, 700, 900, '#ffe1a8', 0.22 * g); };

// 22 — Sabah. Çöp kovası bomboş, yeni torba takılmış
S[22] = (ctx, s) => {
  O.kamera(ctx, s, { x: 720, y: 1080, z: 1.0 }, { x: 560, y: 1330, z: 1.75 }, { ease: yumusak });
  B.mutfak(ctx, { t: s.t, sabah: true, kova: 'bos', saat: [8, 12] });
  // tertemiz kovaya vuran güneş
  isik(ctx, 560, 1330, 320, '#fff1c8', 0.25);
};

// 23 — Kapı zinciri hâlâ içeriden takılı; Defne'nin eli dokunur, zincir şıngırdar
S[23] = (ctx, s) => {
  O.kamera(ctx, s, { x: 860, y: 1010, z: 2.3 }, { x: 850, y: 995, z: 2.55 }, { el: 0.6 });
  const yak = cikis(kis(s.u / 0.42)), sal = s.u > 0.42 && s.u < 1.4 ? 6 * (1 - (s.u - 0.42) / 0.98) : 1.5;
  B.kapiIc(ctx, { t: s.t, zincir: 'takili', zincirSal: Math.max(1.5, sal), onPlan: (c) => {
    O.el(c, lerp(1120, 930, yak), lerp(1240, 1035, yak), 0.42, -0.55, TEN, HIRKA);
  } });
  sabahIsik(ctx, 0.8);
  isik(ctx, 860, 990, 220, '#fff1c8', 0.12);
};

// --- kapı aralığında gece kıyafetli Defne ---
function kapidaDefne(s, o = {}) {
  return (c) => {
    c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.7, K.y + 300, 500, '#ffd9a0', 0.3);
    Y.ayakta(c, o.ad || 'DEFNE_GECE', K.x + K.w * 0.72, K.y + K.h, 0.82, { t: s.t, goz: s.goz('DEFNE'), bakis: o.bakis || [0.5, 0.8], don: 0.25, egim: o.egim || 0.06, ifade: o.ifade || { kasKalk: 0.4 }, kolL: 'kapi' });
  };
}
// 24 — Kapıyı açar: kolda yine sıcak ekmek poşeti, içinde bir not
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1130, z: 1.45 }, { x: 560, y: 1150, z: 2.1 }, { ease: ioCubic, bas: 0.7, son: s.d });
  const ac = cikis(kis((s.u - 0.05) / 0.5)) * 0.42;
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, poset: true, not: true, kapiAc: ac, kapiIci: kapidaDefne(s, { bakis: [0.55, 0.9], ifade: { kasKalk: 0.7, kas: 0.2 } }) });
  sabahIsik(ctx);
};

// 25 — Not: "Hoş geldin kızım. Çöpünü unutmuşsun. — Rıza" (ses ile birlikte yazılır)
const sahanlikB = () => O.onbellek('b01_sahanlikB', (c) => { c.translate(540, 960); c.scale(1.6, 1.6); c.translate(-560, -1150); B.sahanlik(c, { t: 0, kapiNo: 9 }); isik(c, 900, 700, 900, '#ffe1a8', 0.22); }, W, H, 10);
S[25] = (ctx, s) => {
  ctx.drawImage(sahanlikB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.12 }, { ease: yumusak, el: 0.7 });
  const f = kis((s.u - 0.35) / 2.75);
  B.elNotu(ctx, 540, 940, 780, 640, [
    { metin: 'Hoş geldin kızım.', x: -330, y: -176, boy: 70 },
    { metin: 'Çöpünü unutmuşsun.', x: -330, y: -44, boy: 70 },
    { metin: '— Rıza', x: 60, y: 154, boy: 66 },
  ], { rot: -0.035, ilerle: f });
  O.el(ctx, 170, 1270, 0.62, 0.42, TEN, HIRKA, { ayna: true });
  O.el(ctx, 910, 1250, 0.62, -0.38, TEN, HIRKA);
  isik(ctx, 700, 600, 700, '#ffe8c0', 0.12);
};

// --- Emine'nin kapısı (2. kat) ---
function emineKapi(s, o = {}) {
  return (c) => {
    c.fillStyle = '#4a3a30'; c.fillRect(K.x, K.y, K.w, K.h);
    c.fillStyle = '#6a5040'; c.fillRect(K.x, K.y + K.h - 140, K.w, 140);
    isik(c, K.x + 60, K.y + 260, 300, '#ffcf8a', 0.35);
    Y.ayakta(c, 'EMINE', K.x + K.w * 0.6 + (o.dx || 0), K.y + K.h + 8, 0.84, { t: s.t, goz: s.goz('EMINE', o.goz == null ? 1 : o.goz), agiz: s.agiz('EMINE', 1.1), bakis: o.bakis || [0.6, 0], don: o.don == null ? 0.25 : o.don, egim: o.egim || 0,
      ifade: o.ifade || { kasKalk: 0.4 }, kolL: 'kapi', kolR: o.kolR || 'yan', sonEl: o.sonEl });
  };
}
const kucukNot = (c, e) => { c.save(); c.translate(e[0], e[1] - 40); c.rotate(-0.25); sekil(c, cokgen([[-46, -60], [46, -56], [44, 54], [-44, 58]]), '#f2e7c9', { lw: 4 }); for (let i = 0; i < 3; i++) cizgi(c, [[-30, -30 + i * 26], [30 - i * 8, -28 + i * 26]], 4, '#3a3456'); c.restore(); };

// 26 — Emine kapıda; Defne notu gösterir: "Rıza Efendi'ye teşekkür etmek istiyorum."
S[26] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1130, z: 1.12 }, { x: 640, y: 1120, z: 1.2 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(s, { bakis: [0.6, 0.1], ifade: { gulus: 0.55, kasKalk: 0.3 } }),
    onPlan: (c) => Y.ayakta(c, 'DEFNE', 860, 1640, 0.8, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [-0.7, 0], don: -0.25, ifade: { gulus: 0.45, kasKalk: 0.3 },
      kolL: [62, -62], kolR: 'yan', sonEl: (cc, eL) => kucukNot(cc, eL) }) });
  sabahIsik(ctx);
};

// 27 — Emine'nin yüzü düşer: "İlk gecenden mi unuttun?"
S[27] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 1010, z: 1.85 }, { x: 500, y: 995, z: 2.05 });
  const d = cikis(kis((s.u - 0.05) / 0.45));
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(s, { bakis: [0.6, lerp(0.1, 0.3, d)], egim: -0.03 * d, ifade: { gulus: 0.5 * (1 - d), korku: 0.55 * d, kasKalk: 0.3 + 0.5 * d } }) });
  sabahIsik(ctx, 1 - 0.3 * d);
};

// 28 — Emine ciddi: "Rıza Efendi beş yıl önce öldü kızım."
S[28] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 985, z: 2.2 }, { x: 500, y: 975, z: 2.45 }, { ease: yumusak });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(s, { bakis: [0.5, 0.05], egim: -0.05, ifade: { kas: 0.5, korku: 0.25 } }) });
  O.karartma(ctx, 0.06);
};

// 29 — Çok yakın, fısıltı: "Bodrumda, kazanın başında bulmuşlar onu." Ton kararır
S[29] = (ctx, s) => {
  O.kamera(ctx, s, { x: 505, y: 955, z: 2.9 }, { x: 505, y: 950, z: 3.15 }, { ease: yumusak, el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(s, { bakis: [0.35, 0.15], egim: -0.1, ifade: { korku: 0.55, kas: 0.35 } }) });
  O.gece(ctx, 0.25, '#3a3058'); O.karartma(ctx, 0.12 + 0.08 * kis(s.u / s.d));
  isik(ctx, 470, 1000, 260, '#ffcf8a', 0.1);
};

// 30 — Arda simitle merdivenden zıplayarak iner: "Rıza amca bana her sabah simit bırakıyor!" Emine'nin yüzü bembeyaz
S[30] = (ctx, s) => {
  O.kamera(ctx, s, { x: 700, y: 1170, z: 1.08 }, { x: 680, y: 1160, z: 1.16 });
  // basamak tepeleri: i = 4..0, sonra sahanlık
  const adimlar = [];
  for (let i = 4; i >= 0; i--) adimlar.push([760 + i * 70 + 35, 1500 - (i + 1) * 64]);
  adimlar.push([700, 1560]);
  const f = kis(s.u / 1.1) * (adimlar.length - 1), k = Math.min(adimlar.length - 2, Math.floor(f)), fr = f - k;
  const a = adimlar[k], b = adimlar[k + 1];
  const ax = lerp(a[0], b[0], fr), ay = lerp(a[1], b[1], fr) - Math.sin(fr * Math.PI) * (f < adimlar.length - 1 ? 34 : 0);
  const korku = cikis(kis((s.u - 0.6) / 0.6));
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(s, { bakis: [0.8, -0.05], ifade: { korku: 0.7 * korku, kasKalk: 0.5 + 0.4 * korku }, egim: -0.04 * korku }),
    onPlan: (c) => Y.ayakta(c, 'ARDA', ax, ay, 0.8, { t: s.t, goz: s.goz('ARDA'), agiz: s.agiz('ARDA', 1.2), bakis: [-0.6, 0], don: -0.3, ifade: { gulus: 0.9 },
      yuru: f < adimlar.length - 1 ? s.t * 10 : null, kolL: 'yan', kolR: [150, -40], sonEl: (cc, eL, eR) => Y.simit(cc, eR[0], eR[1] - 20, 0.75, s.t * 2) }) });
  sabahIsik(ctx);
};

module.exports = S;
