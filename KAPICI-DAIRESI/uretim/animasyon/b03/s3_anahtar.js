// KAPICI DAİRESİ 3. Bölüm — Çekim 22–30: aidat bahanesi, anahtar panosu, KÖMÜRLÜK anahtarı
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('./ortak3');
const { W, H, rgba, radyalGrad, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = T.ELGRI, HIRKA = Kr.K.DEFNE.ust.renk;
const aksam = (ctx, g = 1) => O.gece(ctx, 0.2 * g, '#4a5a8a');
const vinyet = (ctx, a = 0.4, r0 = 320) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.48, r0, 1150, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a})`]]); ctx.fillRect(0, 0, W, H); ctx.restore(); };
const nabiz = (t, hz = 7.2) => Math.pow(Math.max(0, Math.sin(t * hz)), 10);
const zarfEl = (c, eL, eR) => T.zarf(c, eR[0] + 10, eR[1] + 30, 0.7, -0.15);
const telefonEl = (c, eL, eR) => T.elTelefon(c, eR[0] - 14, eR[1] - 62, 1.1, 0.12);

// 22 — Hol: Defne, elinde "AİDAT" zarfıyla 1 numaralı kapıyı çalar
const VURUS = [0.52, 0.82, 1.2];
S[22] = (ctx, s) => {
  const u = s.u, yak = Math.max(...VURUS.map((k) => Math.exp(-Math.pow((u - k) / 0.08, 2)))), kalk = kis((u - 0.15) / 0.3) * (1 - kis((u - 1.5) / 0.4));
  O.kamera(ctx, s, { x: 640, y: 1150, z: 1.12 }, { x: 600, y: 1120, z: 1.3 }, { ease: yumusak, el: 0.5 });
  const x = 960, zy = 1690, sc = 0.86;
  const ik = Y.kolIK('kadin', -1, Y.yerel('DEFNE', x, zy, sc, 712 + 34 * (1 - yak), 1080));
  T.holKapi1(ctx, { t: s.t, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.6, -0.05], don: -0.35, ifade: { kas: 0.2, kasKalk: 0.2 }, kolL: [lerp(7, ik[0], kalk), lerp(3, ik[1], kalk)], kolR: 'tut', elRenk: ELGRI, sonEl: zarfEl });
  } });
  aksam(ctx);
};

// 23 — Kapı açılır: hırkalı Necdet. "Aidat ayın beşinde ödenir... ama buyurun."
S[23] = (ctx, s) => {
  const u = s.u, ac = cikis(kis(u / 0.5)) * 0.8, buyur = ioCubic(kis((u - 2.7) / 0.6));
  O.kamera(ctx, s, { x: 620, y: 1080, z: 1.25 }, { x: 600, y: 1000, z: 1.45 }, { ease: yumusak, el: 0.5 });
  T.holKapi1(ctx, { t: s.t, ac, ici: (c, KP) => {
    T.necdetIci({ bakX: 640 })(c, KP);
    Y.ayakta(c, 'NECDET', lerp(650, 690, buyur), 1497, 0.82, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [0.45, 0.25], don: lerp(0.2, -0.1, buyur), ifade: { gulus: 0.3, kas: 0.15 * (1 - buyur) },
      kolL: [lerp(7, 70, buyur), lerp(3, -30, buyur)], kolR: 'yan', gozlukIsik: rgba('#fff3c0', 0.3) });
  }, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', 960, 1900, 1.02, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'tut', egim: 0.02 });
  } });
  aksam(ctx);
};

// 24 — Necdet'in omzunun üstünden: duvarda anahtar panosu
S[24] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 860, z: 1.12 }, { x: 560, y: 850, z: 1.3 }, { ease: yumusak, el: 0.5 });
  T.necdetHol(ctx, { t: s.t });
  const basY = 640;
  T.karanlikKisi(ctx, 'NECDET', 1130, basY, 2.3, { t: s.t, goz: s.goz('NECDET'), bakis: [-0.6, 0.1], don: -0.55, ifade: { gulus: 0.2 }, bacak: false, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff3c0', 0.3) }, 0.45);
  vinyet(ctx, 0.3);
};

// 25 — Pano yakın: 1–10 numaralı anahtarlar; en sonda kırmızı etiketli büyük demir anahtar: KÖMÜRLÜK
S[25] = (ctx, s) => {
  const nb = nabiz(s.t);
  O.kamera(ctx, s, { x: 330, y: 840, z: 2.0 + nb * 0.02 }, { x: 832, y: 880, z: 2.45 + nb * 0.03 }, { ease: ioCubic, el: 0.5 });
  T.necdetHol(ctx, { t: s.t });
  isik(ctx, 830, 860, 260, '#ffe0a0', 0.15 * kis((s.u - 1.8) / 1.0));
  vinyet(ctx, 0.35 + 0.1 * nb);
};

// --- Necdet'in holü: Defne solda, Necdet telefonla sağa döner ---
const NEC_X = (u) => lerp(760, 980, ioCubic(kis((u - 1.0) / 1.2)));
// 26 — Telefon çalar; Necdet arkasını döner: "Alo? Evet... dört numara yarın boşalır."
S[26] = (ctx, s) => {
  const u = s.u, kalk = ioCubic(kis((u - 0.1) / 0.5)), don = kis((u - 0.9) / 0.4), titr = u < 0.6 ? Math.sin(s.t * 60) * 3 : 0;
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.02 }, { x: 600, y: 1120, z: 1.08 }, { ease: yumusak, el: 0.4 });
  T.necdetHol(ctx, { t: s.t, onPlan: null });
  const x = NEC_X(u);
  Y.ayakta(ctx, 'DEFNE', 210, 1720, 0.86, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.55, 0], don: 0.3, ifade: { korku: 0.3, kasKalk: 0.4 }, kolL: 'yan', kolR: 'tut', elRenk: ELGRI, sonEl: zarfEl });
  Y.ayakta(ctx, 'NECDET', x, 1700, 0.86, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), yon: don > 0.5 ? 'arka' : undefined, bakis: [0.4, 0.2], don: lerp(-0.1, 0.5, don), yuru: u > 1.0 && u < 2.2 ? u * 7 : undefined,
    ifade: { gulus: 0.2 }, kolL: 'yan', kolR: [lerp(8, 22, kalk), lerp(-20, -168, kalk)], gozlukIsik: rgba('#fff3c0', 0.3),
    sonEl: (c, eL, eR) => { T.elTelefon(c, eR[0] - lerp(0, 14, kalk) + titr, eR[1] - lerp(10, 62, kalk), 1.1, 0.12); if (u < 0.7) isik(c, eR[0] - 10, eR[1] - 40, 60, '#bfe0ff', 0.5 * (0.5 + 0.5 * Math.sin(s.t * 20))); } });
  aksam(ctx, 0.6);
};

// 27 — Defne'nin gri eli büyük anahtarı sessizce kancadan alır
S[27] = (ctx, s) => {
  const u = s.u, gel = ioCubic(kis((u - 0.15) / 0.8)), al = ioCubic(kis((u - 1.25) / 0.85));
  O.kamera(ctx, s, { x: 840, y: 860, z: 2.5 }, { x: 830, y: 880, z: 2.62 }, { ease: yumusak, el: 0.9 });
  const tutuldu = u >= 1.15;
  T.necdetHol(ctx, { t: s.t, buyuk: !tutuldu });
  const kx = 830, ky = 726;
  const hx = lerp(lerp(1150, kx + 6, gel), kx + 120, al), hy = lerp(lerp(1500, ky + 44, gel), ky + 640, al);
  if (tutuldu) T.demirAnahtar(ctx, hx - 6, hy - 44, 0.84, lerp(0, -0.35, al), { sal: Math.sin(u * 9) * 0.1 });
  O.el(ctx, hx, hy, 0.5, lerp(-0.25, -0.55, al), ELGRI, HIRKA);
  vinyet(ctx, 0.4);
};

// 28 — Necdet döner: "Bir şey mi dediniz?" — Defne'nin eli arkasında, anahtarı saklar
S[28] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.15 }, { x: 560, y: 1130, z: 1.22 }, { ease: yumusak, el: 0.5 });
  T.necdetHol(ctx, { t: s.t, buyuk: false });
  Y.ayakta(ctx, 'NECDET', 800, 1700, 0.86, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [-0.55, 0.2], don: -0.3, ifade: { kas: 0.2, kasKalk: 0.3 }, kolL: 'yan', kolR: [8, -20], gozlukIsik: rgba('#fff3c0', 0.35),
    sonEl: (c, eL, eR) => T.elTelefon(c, eR[0], eR[1] + 16, 1.1, 0.1) });
  Y.ayakta(ctx, 'DEFNE', 380, 1980, 1.08, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [-14, 40], egim: 0.01,
    sonEl: (c, eL, eR) => { T.demirAnahtar(c, eR[0] - 10, eR[1] - 30, 0.75, 0.25, { sal: Math.sin(s.t * 5) * 0.06 }); O.el(c, eR[0], eR[1] - 8, 0.5, 0.4, ELGRI, null); } });
  aksam(ctx, 0.6);
};

// 29 — Defne yakın, zoraki gülümser: "Yok. İyi akşamlar."
const necdetHolB = () => O.onbellek('b03_necdetHolB', (c) => { c.translate(540, 960); c.scale(1.4, 1.4); c.translate(-700, -1000); T.necdetHol(c, { t: 0, buyuk: false }); O.gece(c, 0.12, '#4a5a8a'); }, W, H, 12);
S[29] = (ctx, s) => {
  ctx.drawImage(necdetHolB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 950, z: 1.06 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'DEFNE', 560, 790, 1.55, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.5, 0.05], don: 0.18, egim: -0.03, ifade: { gulus: 0.55, korku: 0.45, kasKalk: 0.5 }, bacak: false, kolL: 'yan', kolR: [-8, 18], elRenk: ELGRI });
  Y.ter(ctx, 470, 740, 1.4, (s.u % 1.6) / 1.6);
};

// 30 — Necdet kapıda, gözlüğü parlar; boş kancaya bakar, kapıyı yavaşça kapatır: "Anahtarlar hep geri gelir."
S[30] = (ctx, s) => {
  const u = s.u, kapa = ioCubic(kis((u - 1.9) / 1.0)), ac = 0.8 * (1 - kapa), carp = Math.exp(-Math.pow((u - 2.92) / 0.06, 2));
  const bak = kis((u - 0.9) / 0.4) * (1 - kis((u - 1.8) / 0.4)), parla = Math.exp(-Math.pow((u - 0.5) / 0.15, 2));
  O.kamera(ctx, s, { x: 570, y: 1080, z: 1.4 }, { x: 590, y: 960, z: 1.75 }, { ease: yumusak, el: 0.4, sars: carp * 12 });
  T.holKapi1(ctx, { t: s.t, ac: Math.max(0.001, ac), ici: (c, KP) => {
    T.necdetIci({ bakX: 570, buyuk: false })(c, KP);
    Y.ayakta(c, 'NECDET', 560, 1497, 0.82, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET', 0.7), bakis: [lerp(0.1, 0.8, bak), lerp(0.25, 0.4, bak)], don: lerp(0, 0.45, bak), ifade: { gulus: 0.3 + 0.2 * bak },
      kolL: 'yan', kolR: [lerp(7, 40, kapa), lerp(3, -40, kapa)], gozlukIsik: rgba('#ffffff', 0.25 + 0.6 * parla) });
  } });
  aksam(ctx);
  if (carp > 0.05) O.karartma(ctx, 0.15 * carp);
};

module.exports = S;
