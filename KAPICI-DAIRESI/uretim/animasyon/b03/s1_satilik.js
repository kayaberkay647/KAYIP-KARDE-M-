// KAPICI DAİRESİ 3. Bölüm — Çekim 1–12: ekmekli kapı, SATILIK ilanı, Necdet, terlikler ve kara izler
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('./ortak3');
const { W, H, rgba, radyalGrad, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const ELGRI = T.ELGRI, HIRKA = Kr.K.DEFNE.ust.renk;
const sabahIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.22 * g);
const vinyet = (ctx, a = 0.4, r0 = 320) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.5, r0, 1150, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); };
const nabiz = (t, hz = 7.2) => Math.pow(Math.max(0, Math.sin(t * hz)), 10);
const telefonEl = (c, eL, eR) => T.elTelefon(c, eR[0] - 14, eR[1] - 62, 1.1, 0.12);

// 1 — Yakın: "4" numaralı kapının kolunda ekmek poşeti, buhar tüter. Yavaş geri çekilme
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1190, z: 2.9 }, { x: 500, y: 1130, z: 1.75 }, { ease: yumusak, el: 0.4 });
  T.kapi4(ctx, { t: s.t, poset: true });
  sabahIsik(ctx);
};

// 2 — Defne'nin gri, isli yumruğu kapıyı üç kez çalar
const VURUS = [0.27, 0.57, 0.95];
S[2] = (ctx, s) => {
  const u = s.u, yak = Math.max(...VURUS.map((k) => Math.exp(-Math.pow((u - k) / 0.07, 2)))), carp = Math.max(...VURUS.map((k) => Math.exp(-Math.pow((u - k) / 0.035, 2))));
  O.kamera(ctx, s, { x: 440, y: 1170, z: 2.2 }, { x: 440, y: 1160, z: 2.28 }, { el: 0.4, sars: carp * 5 });
  T.kapi4(ctx, { t: s.t, poset: true });
  sabahIsik(ctx);
  const gel = cikis(kis(u / 0.2)), git = ioCubic(kis((u - 1.4) / 0.6)), z = 1 - yak;
  const hx = 405 + 30 * z + 260 * (1 - gel) + 220 * git, hy = 1290 + 34 * z + 420 * (1 - gel) + 380 * git;
  ctx.fillStyle = `rgba(0,0,0,${0.2 * yak})`; ctx.beginPath(); ctx.ellipse(395, 1262, 56, 62, 0, 0, 7); ctx.fill();
  O.el(ctx, hx, hy, 0.55 + 0.09 * z, -0.32 - 0.06 * z, ELGRI, HIRKA, { basparmak: true });
};

// 3 — Geniş: Defne bekler, kapı açılmaz. Kamera kapıdaki kâğıda yaklaşır
S[3] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1160, z: 1.05 }, { x: 430, y: 1020, z: 1.85 }, { ease: ioCubic, bas: 0.3, son: s.d });
  T.kapi4(ctx, { t: s.t, poset: true, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', 760, 1680, 0.86, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.55, -0.05], don: -0.35, ifade: { kasKalk: 0.45, korku: 0.2 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  } });
  sabahIsik(ctx);
};

// 4 — İlan yakın: SATILIK — Bilgi için: Yönetici Necdet Bey, Daire 1
S[4] = (ctx, s) => {
  const u = s.u, kip = Math.exp(-Math.pow((u - 0.55) / 0.25, 2));
  O.kamera(ctx, s, { x: 540, y: 1170, z: 1.1 }, { x: 540, y: 1185, z: 1.18 }, { ease: yumusak, el: 0.5 });
  T.kapiAhsap(ctx);
  T.ilan(ctx, 540, 960, 760, -0.015, { kivrik: 0.25 + 0.3 * kip * (0.6 + 0.4 * Math.sin(u * 40)) });
  isik(ctx, 900, 400, 1000, '#ffe1a8', 0.2);
  vinyet(ctx, 0.35);
};

// 5 — İlanın altı: "Eşyalı. Hemen teslim."
S[5] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1180, z: 1.45 }, { x: 540, y: 1325, z: 2.35 }, { ease: yumusak, el: 0.4 });
  T.kapiAhsap(ctx);
  T.ilan(ctx, 540, 960, 860, -0.02, { kivrik: 0.25 });
  isik(ctx, 900, 400, 1000, '#ffe1a8', 0.18);
  vinyet(ctx, 0.45 + 0.15 * kis((s.u - 1.5) / 1.5));
};

// 6 — Merdiven: Necdet anahtarlığıyla yukarı çıkar, telefonda konuşur
S[6] = (ctx, s) => {
  const u = s.u, f = ioCubic(kis(u / 2.0)), ad = Math.abs(Math.sin(u * 7)) * (1 - f);
  O.kamera(ctx, s, { x: 430, y: 1035, z: 1.25 }, { x: 440, y: 1025, z: 1.3 }, { ease: yumusak, el: 0.3 });
  const nx = lerp(-30, 170, f), ny = lerp(2520, 1700, f) - ad * 16;
  T.kapi4(ctx, { t: s.t, poset: true, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', 620, 1690, 0.86, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, lerp(0.35, 0.1, f)], don: -0.4, ifade: { kasKalk: 0.4 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
    c.save(); c.beginPath(); c.rect(-900, -900, 2900, 1830 + 900); c.clip();
    Y.ayakta(c, 'NECDET', nx, ny, 0.82, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [0.5, -0.15], don: 0.3, yuru: f < 1 ? u * 7 : undefined, ifade: { gulus: 0.25 },
      kolL: [8, -20], kolR: 'kulak', gozlukIsik: rgba('#fff3c0', 0.35), sonEl: (cc, eL, eR) => { telefonEl(cc, eL, eR); Y.anahtarlik(cc, eL[0] + 6, eL[1] + 24, 1.6); } });
    c.restore();
  } });
  sabahIsik(ctx, 0.8);
};

// --- yakın çekim arka planları ---
const sahanlik4B = () => O.onbellek('b03_sahanlik4B', (c) => { c.translate(540, 960); c.scale(1.6, 1.6); c.translate(-470, -1080); T.kapi4(c, { t: 0, poset: true, buhar: false }); isik(c, 900, 700, 900, '#ffe1a8', 0.18); }, W, H, 10);
const merdivenSolB = () => O.onbellek('b03_merdivenSolB', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-80, -1060); T.kapi4(c, { t: 0, poset: true, buhar: false }); isik(c, 900, 700, 900, '#ffe1a8', 0.18); }, W, H, 10);

// 7 — Defne yakın: "Emine Teyze nerede?"
S[7] = (ctx, s) => {
  ctx.drawImage(sahanlik4B(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 950, z: 1.06 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'DEFNE', 600, 770, 1.55, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [-0.62, 0.12], don: -0.22, ifade: { kasKalk: 0.65, korku: 0.25 }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  sabahIsik(ctx, 0.5);
};

// 8 — Necdet yakın, gülümser: "Taşındı. Kızının yanına."
S[8] = (ctx, s) => {
  ctx.drawImage(merdivenSolB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 945, z: 1.08 }, { ease: yumusak, el: 0.5 });
  const g = kis((s.u - 2.2) / 0.6);
  O.kisi(ctx, 'NECDET', 520, 790, 1.5, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [0.45, 0.12], don: 0.16, egim: -0.02, ifade: { gulus: 0.35 + 0.3 * g }, bacak: false, kolL: 'yan', kolR: 'yan',
    gozlukIsik: rgba('#fff6d0', 0.25 + 0.35 * g) });
  sabahIsik(ctx, 0.6);
  // gözlükte kayan parıltı
  const p = kis((s.u - 2.4) / 0.5); if (p > 0 && p < 1) { const hy = 790 + Kr.TIP.erkek.bh * 0.06 * 1.5; for (const tr of [-1, 1]) isik(ctx, 520 + tr * Kr.TIP.erkek.bw * 0.205 * 1.5 + lerp(-30, 30, p), hy - 6, 26, '#ffffff', 0.9 * Math.sin(p * Math.PI)); }
};

// 9 — Defne yakın (iç ses): "Emine Teyze'nin kimsesi yoktu."
S[9] = (ctx, s) => {
  ctx.drawImage(sahanlik4B(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.04 }, { x: 545, y: 900, z: 1.22 }, { ease: yumusak, el: 0.5 });
  const g = kis((s.u - 0.8) / 1.6);
  O.kisi(ctx, 'DEFNE', 600, 770, 1.55, { t: s.t, goz: s.goz('DEFNE'), bakis: [lerp(-0.55, -0.25, g), lerp(0.1, 0.3, g)], don: -0.2, egim: 0.03 * g, ifade: { kas: 0.35 * g, korku: 0.35, kasKalk: 0.3 * (1 - g) }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  O.gece(ctx, 0.15 * g, '#3a4a78');
  vinyet(ctx, 0.25 + 0.25 * g);
};

// 10 — Necdet kilidi açar, kapı aralanır: eşikte pembe terlikler
S[10] = (ctx, s) => {
  const u = s.u, ac = ioCubic(kis((u - 1.1) / 1.0)) * 0.46, cevir = Math.sin(kis((u - 0.6) / 0.8) * Math.PI * 2) * 0.12;
  O.kamera(ctx, s, { x: 560, y: 1160, z: 1.3 }, { x: 560, y: 1390, z: 1.9 }, { ease: ioCubic, bas: 1.2, son: s.d });
  const x = 760, zy = 1690, sc = 0.84, uz = kis(u / 0.5) * (1 - kis((u - 1.3) / 0.4));
  const hedef = [612, 1150], ik = Y.kolIK('erkek', -1, Y.yerel('NECDET', x, zy, sc, hedef[0], hedef[1]));
  T.kapi4(ctx, { t: s.t, poset: true, kapiAc: ac, kapiIci: (c) => T.emineKoridor(c, { izler: 1 }), onPlan: (c) => {
    const kol = [lerp(7, ik[0], uz), lerp(3, ik[1], uz)];
    Y.ayakta(c, 'NECDET', x, zy, sc, { t: s.t, goz: s.goz('NECDET'), bakis: [-0.6, 0.3], don: -0.45, ifade: { gulus: 0.15 }, kolL: kol, kolR: 'yan',
      sonEl: uz > 0.5 ? (cc) => Y.anahtarlik(cc, hedef[0] - x - 4, hedef[1] - zy + 10, 1.4) : undefined });
    if (uz > 0.5) { c.save(); c.translate(612, 1150); c.rotate(cevir); T.anahtar(c, 0, 0, 0.5, 0, {}); c.restore(); }
  } });
  sabahIsik(ctx, 0.7);
};

// 11 — Yer yakın: koridordan kapıya, oradan merdivene inen kömür karası çıplak ayak izleri
S[11] = (ctx, s) => {
  const nb = nabiz(s.t);
  O.kamera(ctx, s, { x: 560, y: 1500, z: 2.2 + nb * 0.02 }, { x: 150, y: 1650, z: 1.85 + nb * 0.02 }, { ease: yumusak, el: 0.5 });
  T.kapi4(ctx, { t: s.t, poset: true, kapiAc: 0.46, izlerDis: 1, kapiIci: (c) => T.emineKoridor(c, { izler: 1 }) });
  sabahIsik(ctx, 0.5); O.gece(ctx, 0.18, '#3a4a78');
  vinyet(ctx, 0.45 + 0.12 * nb);
};

// 12 — Necdet araya girer, kapıyı kapatır: "Siz kendi kapınıza bakın, Defne Hanım."
S[12] = (ctx, s) => {
  const u = s.u, gir = ioCubic(kis(u / 0.5)), kapa = kis((u - 2.15) / 0.35), ac = 0.46 * (1 - kapa * kapa), carp = Math.exp(-Math.pow((u - 2.52) / 0.06, 2));
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.35 }, { x: 560, y: 1120, z: 1.42 }, { ease: yumusak, el: 0.4, sars: carp * 14 });
  const x = lerp(960, 640, gir), zy = 1930, sc = 1.12, kol = kis((u - 1.95) / 0.35) * (1 - kis((u - 2.7) / 0.4));
  T.kapi4(ctx, { t: s.t, poset: true, kapiAc: ac, kapiIci: (c) => T.emineKoridor(c, { izler: 1 }), onPlan: (c) => {
    Y.ayakta(c, 'NECDET', x, zy, sc, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [0.1, 0.2], don: lerp(-0.3, 0.05, gir), yuru: gir < 1 ? u * 8 : undefined,
      ifade: { gulus: 0.2, kas: 0.25 }, kolL: [lerp(7, 92, kol), lerp(3, 4, kol)], kolR: 'yan', gozlukIsik: rgba('#fff3c0', 0.4) });
  } });
  sabahIsik(ctx, 0.6);
  if (carp > 0.05) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${0.15 * carp})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};

module.exports = S;
