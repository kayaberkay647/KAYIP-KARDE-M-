// KAPICI DAİRESİ 5. Bölüm — Çekim 13–21: gündüz bodrum; Rıza'nın sırrı
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, sekil, yuvarlakDik, cizgi, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI;
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, zy, 0.84, { bakis: [0.6, 0], don: 0.3, ifade: { kasKalk: 0.4 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, ...o });
const gunduz = (ctx, s, ciz, o = {}) => { F.kazan(ctx, s, { kapak: 0.15, ates: 0.35, onPlan: ciz }); isik(ctx, 760, 200, 900, '#e8f0ff', 0.12); O.karartma(ctx, o.kar == null ? 0.05 : o.kar); };
const rizaYakin = (ctx, s, o = {}) => {
  O.kamera(ctx, s, { x: 900, y: 1300, z: 1.5 }, { x: 900, y: 1295, z: 1.58 }, { ease: yumusak, el: 0.4 });
  gunduz(ctx, s, (c) => F.rizaArka(c, s, 900, 1690, 0.9, o), { kar: 0.12 });
};
const defneYakin = (ctx, s, o = {}) => {
  O.kamera(ctx, s, { x: 520, y: 1310, z: 1.6 }, { x: 520, y: 1312, z: 1.68 }, { ease: yumusak, el: 0.4 });
  gunduz(ctx, s, (c) => defne(c, s, 520, 1700, o));
};

// 13 — Siyaha geçiş. Bodrum kapısı, gündüz: Defne merdivenden iner. "Öğlen bodruma kendim indim."
S[13] = (ctx, s) => {
  const u = s.u, p = kis((u - 0.1) / 2.6);
  O.kamera(ctx, s, { x: 900, y: 1080, z: 1.0 }, { x: 860, y: 1180, z: 1.0 }, { ease: yumusak, el: 0.6 });
  const bas = [...F.BODRUM_BASAMAK].reverse().concat([[700, 1650]]);
  const [dx, dy] = F.yol(bas, 0.05 + p * 0.95, 12);
  B.bodrumKapi(ctx, { t: s.t, isik: 0.8, sizinti: 0.3, onPlan: (c) => {
    defne(c, s, dx + 40, dy, { bakis: [-0.6, 0.25], don: -0.3, yuru: p < 1 ? u * 8 : null, ifade: { kas: 0.5 }, kolL: 'yan', kolR: [-10, -40] });
  } });
  F.sabahIsik(ctx, 0.6);
};

// 14 — Kazan dairesi, gündüz: kazan sönük; Rıza'nın sırtı. "Gündüz gelmezdin, kızım."
S[14] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.1) / 1.4));
  O.kamera(ctx, s, { x: 620, y: 1200, z: 1.02 }, { x: 640, y: 1210, z: 1.08 }, { ease: yumusak, el: 0.5 });
  gunduz(ctx, s, (c) => {
    F.rizaArka(c, s, 920, 1680, 0.88);
    defne(c, s, lerp(260, 420, p), 1710, { yuru: p < 1 ? s.u * 8 : null, bakis: [0.6, -0.1] });
  });
};

// 15 — Defne. "Kazanı nasıl söndürürüm?"
S[15] = (ctx, s) => defneYakin(ctx, s, { ifade: { kas: 0.7, korku: 0.1 } });

// 16 — Rıza'nın sırtı. "Kazan o defterle yanar. Adımız orada."
S[16] = (ctx, s) => rizaYakin(ctx, s);

// 17 — Defne. "Defter yanarsa?"
S[17] = (ctx, s) => defneYakin(ctx, s, { ifade: { kasKalk: 0.8 } });

// 18 — Rıza'nın sırtı, başını eğer. "Kazan söner. Biz de gideriz."
S[18] = (ctx, s) => rizaYakin(ctx, s, { egim: 0.05 * ioCubic(kis((s.u - 0.3) / 0.8)) });

// 19 — Defne. "Selin de mi?"
S[19] = (ctx, s) => defneYakin(ctx, s, { ifade: { korku: 0.5, kasKalk: 0.7 } });

// 20 — Rıza'nın sırtı. "Selin de, ben de."
S[20] = (ctx, s) => rizaYakin(ctx, s, { egim: 0.05 });

// 21 — Duvarda asılı gri önlük (insert, kişi yok). RIZA (iç ses): "Ama defteri Necdet bırakmaz."
function asiliOnluk(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.2) * 0.015);
  sekil(ctx, C.elips(0, -20, 14, 14), '#3a3a40', { lw: 4 }); // çivi
  cizgi(ctx, [[-60, 40], [0, -16], [60, 40]], 9, '#6e7175');           // boyun askısı
  sekil(ctx, C.cokgen([[-80, 40], [80, 40], [96, 200], [150, 230], [130, 640], [-130, 640], [-150, 230], [-96, 200]]), '#4e5156', { lw: 5, golge: (c) => {
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(40, 40, 120, 600);
    sekil(c, yuvarlakDik(-70, 340, 140, 110, 8), '#5e6166', { lw: 4 });   // cep
  } });
  cizgi(ctx, [[-150, 230], [-230, 280]], 8, '#6e7175'); cizgi(ctx, [[150, 230], [230, 270]], 8, '#6e7175'); // bel bağları
  ctx.restore();
}
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 1450, y: 1060, z: 1.7 }, { x: 1450, y: 1040, z: 1.8 }, { ease: yumusak, el: 0.4 });
  gunduz(ctx, s, () => {}, { kar: 0.1 });
  asiliOnluk(ctx, 1450, 760, 0.95, s.t);
  O.karartma(ctx, 0.12);
  isik(ctx, 1450, 1000, 500, '#ff9a4a', 0.12);
};

module.exports = S;
