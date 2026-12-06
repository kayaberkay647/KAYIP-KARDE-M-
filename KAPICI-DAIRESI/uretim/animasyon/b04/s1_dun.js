// KAPICI DAİRESİ 4. Bölüm — Çekim 1–12: ilan panosu, dün gece kömürlükte, Emine'nin kapısı
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('./ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = F.K, ELGRI = F.ELGRI;
const AG = T.AGIZ, AGM = [AG.x + AG.w / 2, AG.y + AG.h / 2];
const agizL = (ag, ar = 0.6, ek = 1) => ({ x: AGM[0], y: AGM[1], r: (220 + 800 * ag) * ek, g: Math.min(1, 0.35 * ar + 0.9 * ag), ic: 0.2 });
const anıTon = (ctx) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(70,35,10,0.16)'; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// 1 — İlan panosu, yavaş yaklaşma: yeni beyaz kâğıt
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 360, y: 880, z: 1.35 }, { x: 335, y: 840, z: 1.95 }, { ease: yumusak, el: 0.4 });
  F.holPano(ctx);
  F.sabahIsik(ctx, 0.8);
};

// 2 — Kâğıt yakın: YENİ KAPICIMIZ: DEFNE HANIM
S[2] = (ctx, s) => {
  O.kamera(ctx, s, { x: 332, y: 905, z: 2.85 }, { x: 330, y: 900, z: 3.15 }, { ease: yumusak, el: 0.35 });
  F.holPano(ctx);
  F.sabahIsik(ctx, 0.8);
};

// 3 — Geniş: Defne panonun önünde, tam boy, elinde kürek
S[3] = (ctx, s) => {
  const bak = ioCubic(kis((s.u - 1.4) / 0.7));
  O.kamera(ctx, s, { x: 520, y: 1150, z: 1.12 }, { x: 540, y: 1180, z: 1.22 }, { ease: yumusak, el: 0.5 });
  F.holPano(ctx);
  F.kisi(ctx, s, 'DEFNE', 650, 1640, 0.85, { bakis: [lerp(-0.7, 0.3, bak), lerp(-0.25, 0.05, bak)], don: lerp(-0.45, 0.1, bak), ifade: { kasKalk: 0.4, korku: 0.15 },
    kolL: 'yan', kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag() });
  F.sabahIsik(ctx, 0.8);
};

// --- kömürlük (dün gece) yerleşimi: Emine 300, Defne 530, Rıza 800 ---
function komurlukGece(ctx, s, o = {}) {
  T.komurluk(ctx, { t: s.t, agiz: o.agiz || 0, aralik: 0.6, komurOn: o.ciz });
  T.karanlikMaske(ctx, [agizL(o.agiz || 0, 1, 1.1), ...(o.isiklar || [{ x: 520, y: 1350, r: 620, g: 0.8 }])], 0.93);
  T.agizIsigi(ctx, s.t, o.agiz || 0, 1);
  anıTon(ctx);
}
const emineGece = (c, s, x = 300, o = {}) => F.kisi(c, s, 'EMINE', x, 1745, 0.82, { bakis: [0.6, -0.15], don: 0.3, ifade: { korku: 0.85, kasKalk: 0.8 }, kolL: 'saril', kolR: [20, -40], ...o });
const defneGece = (c, s, x = 530, o = {}) => F.kisi(c, s, 'DEFNE', x, 1740, 0.88, { bakis: [0.75, -0.2], don: 0.3, ifade: { korku: 0.6, kas: 0.5 }, kolL: 'yan', kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag(), ...o });

// 4 — Kömürlük: Defne küreği tutar, arkasında Emine; karşılarında Rıza'nın silueti. RIZA: "Küreği ver, kızım."
S[4] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1230, z: 1.0 }, { x: 580, y: 1220, z: 1.06 }, { ease: yumusak, el: 0.6 });
  komurlukGece(ctx, s, { ciz: (c) => { emineGece(c, s); defneGece(c, s); F.rizaSiluet(c, s, 800, 1730, 0.9, { bakis: [-0.5, 0.2], don: -0.25, kolR: [60, -20] }); },
    isiklar: [{ x: 420, y: 1350, r: 520, g: 0.8 }, { x: 800, y: 1300, r: 380, g: 0.5 }] });
};

// 5 — Defne bir adım geri çekilir, küreği göğsüne bastırır. "Hayır. Kürek bende kalacak."
S[5] = (ctx, s) => {
  const u = s.u, geri = ioCubic(kis((u - 0.1) / 0.6));
  O.kamera(ctx, s, { x: 470, y: 1280, z: 1.25 }, { x: 450, y: 1290, z: 1.32 }, { ease: yumusak, el: 0.6 });
  komurlukGece(ctx, s, { ciz: (c) => {
    emineGece(c, s, 280);
    defneGece(c, s, lerp(560, 520, geri), { agiz: s.agiz('DEFNE', 1.2), bakis: [0.8, -0.15], ifade: { kas: 0.7, korku: 0.4 }, kolL: [lerp(7, -14, geri), lerp(3, -120, geri)], kolR: [lerp(10, -10, geri), lerp(-60, -110, geri)],
      onEl: (cc, eL, eR) => B.kurek(cc, eR[0] + 4, eR[1] - 210, 0.6, lerp(0.06, -0.18, geri), {}) });
  }, isiklar: [{ x: 420, y: 1350, r: 560, g: 0.85 }] });
};

// 6 — Rıza'nın silueti, gözleri parlar. "O zaman kapıcı sensin."
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 790, y: 1330, z: 1.45 }, { x: 790, y: 1310, z: 1.55 }, { ease: yumusak, el: 0.5 });
  komurlukGece(ctx, s, { ciz: (c) => F.rizaSiluet(c, s, 800, 1730, 0.9, { bakis: [-0.5, 0.25], don: -0.2, goz: 0.9 + 0.3 * kis((s.u - 1.2) / 0.5) }),
    isiklar: [{ x: 800, y: 1300, r: 460, g: 0.55 }] });
};

// 7 — Demir kömürlük kapısı: kilit kendiliğinden döner, kapı aralanır (içeriden)
S[7] = (ctx, s) => {
  const u = s.u, ac = ioCubic(kis((u - 0.9) / 1.4)), sars = 6 * Math.exp(-Math.pow((u - 0.35) / 0.08, 2));
  O.kamera(ctx, s, { x: 760, y: 1100, z: 1.35 }, { x: 740, y: 1120, z: 1.25 }, { ease: yumusak, el: 0.5, sars });
  F.icKapi(ctx, s.t, { ac });
  T.karanlikMaske(ctx, [{ x: F.IK.x + F.IK.w * 0.5, y: F.IK.y + F.IK.h * 0.6, r: 700 + 500 * ac, g: 0.9 }], 0.9);
  anıTon(ctx);
};

// 8 — Merdiven: Defne, Emine'yi koluna girip yukarı çıkarır
S[8] = (ctx, s) => {
  const u = s.u, p = kis((u - 0.1) / 2.8);
  O.kamera(ctx, s, { x: 860, y: 1180, z: 1.0 }, { x: 900, y: 1080, z: 1.0 }, { ease: yumusak, el: 0.6 });
  const bas = [[700, 1640], ...F.BODRUM_BASAMAK];
  const [ex, ey] = F.yol(bas, p * 0.85, 12), [dx, dy] = F.yol(bas, p * 0.85 + 0.12, 12);
  B.bodrumKapi(ctx, { t: s.t, isik: 0.15, sizinti: 0.7, onPlan: (c) => {
    F.kisi(c, s, 'DEFNE', dx + 60, dy, 0.78, { bakis: [-0.6, 0.2], don: 0.3, yuru: u * 8, ifade: { korku: 0.3, kas: 0.3 }, kolL: [-20, -40], kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag() });
    F.kisi(c, s, 'EMINE', ex - 40, ey, 0.74, { bakis: [0.5, -0.2], don: 0.35, yuru: u * 8 + 1, egim: 0.06, ifade: { korku: 0.5 }, kolL: 'yan', kolR: [-10, -50] });
  } });
  F.geceIsik(ctx, 0.9);
  isik(ctx, 300, 1600, 700, '#ff8a3a', 0.18);
};

// --- bugün: 2. kat, Emine'nin kapısı (ilan sökülmüş, bant izleri) ---
function emineKapi(ctx, s, onPlan, ac = 0.75) {
  T.kapi4(ctx, { t: s.t, ilan: false, kapiAc: ac, kapiIci: (c) => T.emineKoridor(c, { terlik: false, bigudi: true }), onPlan: (c) => {
    // sökülen ilanın bant izleri
    const kw = K.w * (1 - ac * 0.82);
    c.save(); c.translate(K.x, K.y); c.scale(kw / K.w, 1);
    c.fillStyle = 'rgba(250,245,225,0.55)'; for (const [bx, by, r] of [[40, 270, -0.4], [200, 268, 0.45], [42, 455, 0.4], [198, 452, -0.4]]) { c.save(); c.translate(bx, by); c.rotate(r); c.fillRect(-22, -8, 44, 16); c.restore(); }
    c.restore();
    onPlan(c);
  } });
  F.sabahIsik(ctx, 0.9);
}
const emineBugun = (c, s, x, o = {}) => F.kisi(c, s, 'EMINE', x, 1645, 0.8, { bakis: [0.6, 0], don: 0.3, ifade: { korku: 0.25 }, kolL: 'yan', kolR: 'orgu', ...o });
const defneBugun = (c, s, x, o = {}) => F.kisi(c, s, 'DEFNE', x, 1700, 0.85, { bakis: [-0.6, -0.05], don: -0.35, ifade: { kasKalk: 0.3 }, kolL: 'yan', kolR: [10, -60], elRenk: ELGRI, onEl: F.kurekSag(), ...o });

// 9 — Beyaz flaş. Bugün, 2. kat: "4" numaralı kapı, ilan sökülmüş. Emine eşikte. "Necdet ilanı sabah sessizce söktü."
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.08 }, { x: 590, y: 1220, z: 1.18 }, { ease: yumusak, el: 0.5 });
  emineKapi(ctx, s, (c) => { emineBugun(c, s, 470); defneBugun(c, s, 830); });
};

// 10 — Emine ile Defne kapının önünde. "Kimse bir şey sormadı kızım."
S[10] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1290, z: 1.42 }, { x: 640, y: 1300, z: 1.48 }, { ease: yumusak, el: 0.5 });
  emineKapi(ctx, s, (c) => { emineBugun(c, s, 490, { bakis: [0.65, -0.05], ifade: { korku: 0.35, kasKalk: 0.4 } }); defneBugun(c, s, 790); });
};

// 11 — Emine fısıldar, Defne'ye yaklaşır. "Bu apartmanda kapıcılar emekli olmaz."
S[11] = (ctx, s) => {
  const yak = ioCubic(kis((s.u - 0.1) / 0.8));
  O.kamera(ctx, s, { x: 620, y: 1310, z: 1.5 }, { x: 640, y: 1320, z: 1.62 }, { ease: yumusak, el: 0.5 });
  emineKapi(ctx, s, (c) => {
    emineBugun(c, s, lerp(490, 560, yak), { bakis: [0.75, -0.1], don: 0.4, egim: 0.06 * yak, ifade: { korku: 0.55, kasKalk: 0.7 }, kolL: 'yan', kolR: [lerp(-12, 40, yak), lerp(-96, -60, yak)] });
    defneBugun(c, s, 790, { ifade: { kasKalk: 0.5, korku: 0.25 } });
  });
};

// 12 — Defne kararlı. "Ben kimseyi kazana vermeyeceğim."
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 720, y: 1320, z: 1.55 }, { x: 730, y: 1330, z: 1.68 }, { ease: yumusak, el: 0.5 });
  emineKapi(ctx, s, (c) => {
    emineBugun(c, s, 560, { bakis: [0.7, -0.1], don: 0.4, ifade: { korku: 0.4, kasKalk: 0.5 } });
    defneBugun(c, s, 820, { bakis: [-0.55, 0], don: -0.3, ifade: { kas: 0.6 }, kolR: [-10, -110], onEl: (cc, eL, eR) => B.kurek(cc, eR[0] + 4, eR[1] - 210, 0.6, -0.12, {}) });
  });
};

module.exports = S;
