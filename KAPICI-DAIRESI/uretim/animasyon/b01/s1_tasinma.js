// KAPICI DAİRESİ 1. Bölüm — Çekim 1–12: soğuk açılış + taşınma günü
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak1');
const Y = require('./yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;

// --- giriş kapısı yakın plan (cephe ×3.2, kapı açık) ---
function girisYakin(ctx, t, o = {}) {
  ctx.save(); ctx.translate(540, 1400); ctx.scale(3.2, 3.2); ctx.translate(-540, -1600);
  B.cephe(ctx, { t });
  // açık kapı: içeride loş hol
  ctx.fillStyle = '#4a4238'; ctx.fillRect(440, 1430, 200, 270);
  ctx.fillStyle = B.R.yagliBoya; ctx.fillRect(440, 1560, 200, 140); ctx.fillStyle = '#efe6d2'; ctx.fillRect(440, 1430, 200, 130);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(440, 1430, 200, 270);
  sekil(ctx, cokgen([[440, 1430], [470, 1440], [470, 1690], [440, 1700]]), '#2e3a34', { lw: 2 });
  ctx.restore();
  if (o.icerde) o.icerde(ctx);
}
const girisBulanik = () => O.onbellek('b01_girisB', (c) => girisYakin(c, 0), W, H, 7);

function kapidaDefne(ctx, s, ac, o = {}) { // sahanlıkta kapı aralığında Defne
  return (c) => {
    c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.7, K.y + 300, 500, '#ffd9a0', 0.3);
    Y.ayakta(c, o.ad || 'DEFNE_GECE', K.x + K.w * 0.72, K.y + K.h, 0.82, { t: s.t, goz: s.goz('DEFNE'), bakis: o.bakis || [0.5, 0.8], don: 0.25, egim: 0.06, ifade: o.ifade || { kasKalk: 0.4 }, kolL: 'kapi' });
  };
}

// 1 — Gece. Bodrum penceresi "tık" diye yanar, içeriden bir gölge geçer
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 430, y: 1330, z: 1.12 }, { x: 290, y: 1590, z: 2.05 }, { ease: yumusak, el: 0.6 });
  const u = s.u;
  const yan = u < 0.06 ? 0 : u < 0.1 ? 1 : u < 0.14 ? 0.25 : 1; // tık
  const g = u > 1.0 && u < 3.6 ? (u - 1.0) / 2.6 : null;
  B.cephe(ctx, { t: s.t, gece: true, bodrumIsik: yan, golge: g });
};

// 2 — Sabah. Kapı kolunda bez ekmek poşeti, buhar
S[2] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1190, z: 2.5 }, { x: 560, y: 1160, z: 2.75 }, { el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, poset: true });
  isik(ctx, 900, 700, 900, '#ffe1a8', 0.25);
};

// 3 — Defne kapı aralığında, poşete bakar
S[3] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1120, z: 1.55 }, { x: 560, y: 1110, z: 1.7 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, poset: true, kapiAc: 0.42, kapiIci: kapidaDefne(ctx, s, 0.42, { ifade: { kasKalk: 0.6, kas: 0.15 } }) });
  isik(ctx, 900, 700, 900, '#ffe1a8', 0.22);
};

// 4 — Sarı taksi durur, Defne kolilerle iner; kamera cepheye çıkar: GÜVERCİN APT. 1974
S[4] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1560, z: 1.02 }, { x: 540, y: 1250, z: 1.55 }, { ease: ioCubic, bas: 0.9, son: s.d });
  B.cephe(ctx, { t: s.t });
  for (const [gx, i] of [[470, 0], [520, 1], [610, 2]]) B.guvercin(ctx, gx, 1268, 0.45, s.t, i * 2); // tabelada güvercinler
  const f = cikis(kis(s.u / 0.9));
  // kaldırımda koliler + Defne
  B.koli(ctx, 700, 1730, 60, 50, ''); B.koli(ctx, 760, 1730, 50, 44, ''); B.koli(ctx, 712, 1680, 44, 38, '');
  Y.ayakta(ctx, 'DEFNE', 860, 1740, 0.2, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.2, -0.6], kolL: 'yan', kolR: 'bel', ifade: { gulus: 0.3 } });
  B.taksi(ctx, lerp(-300, 330, f), 1850, 0.55);
};

// 5 — Necdet Bey giriş kapısında anahtarı uzatır
S[5] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.0 }, { x: 540, y: 1120, z: 1.07 });
  girisYakin(ctx, s.t);
  const uz = cikis(kis((s.u - 0.3) / 0.5));
  Y.ayakta(ctx, 'NECDET', 520, 1730, 0.6, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [0.4, 0.1], don: 0.15, ifade: { kas: 0.15 },
    kolL: 'bel', kolR: [lerp(10, 62, uz), lerp(-20, -70, uz)], sonEl: (c, eL, eR) => { Y.aidatDefteri(c, eL[0] + 10, eL[1] - 60, 0.7, -0.2); Y.anahtarlik(c, eR[0] + 10, eR[1] + 30, 1.8); } });
  // ön planda Defne (arkadan)
  Y.ayakta(ctx, 'DEFNE', 900, 2350, 1.05, { t: s.t, yon: 'arka' });
};

// 6 — Defne gülümser, koliyi kaldırır
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1100, z: 1.0 }, { x: 540, y: 1080, z: 1.06 });
  ctx.drawImage(girisBulanik(), 0, 0);
  const kalk = cikis(kis((s.u - 0.1) / 0.6));
  Y.ayakta(ctx, 'DEFNE', 540, 2100 - kalk * 60, 1.15, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [-0.45, 0], don: -0.15, ifade: { gulus: 0.65, kasKalk: 0.3 },
    kolL: [20, -30], kolR: [20, -30], onEl: (c, eL, eR) => Y.koliTut(c, eL, eR, 'MUTFAK') });
};

// 7 — Necdet yakın, duraksar, gözünü kaçırır
S[7] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.1 });
  ctx.drawImage(girisBulanik(), 0, 0);
  const kac = kis((s.u - 0.9) / 0.4);
  Y.ayakta(ctx, 'NECDET', 540, 2350, 1.6, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [lerp(-0.4, 0.75, kac), lerp(0, 0.45, kac)], don: lerp(-0.1, 0.2, kac),
    ifade: { kas: 0.35, kasKalk: 0.2 * (1 - kac) }, kolL: 'bel', kolR: 'yan', sonEl: (c, eL) => Y.aidatDefteri(c, eL[0] + 10, eL[1] - 60, 0.7, -0.2) });
  Y.ter(ctx, 700, 520, 1.4, kis((s.u - 1.4) / 1.6));
};

// 8 — Giriş holü: ilan panosu, sararmış kâğıt; kamera yaklaşır
S[8] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1040, z: 1.0 }, { x: 330, y: 820, z: 1.85 }, { ease: ioCubic });
  B.hol(ctx, {});
  Y.ayakta(ctx, 'DEFNE', 860, 2380, 1.05, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan' });
  isik(ctx, 300, 300, 900, '#fff1d0', 0.2);
};

// 9 — Kâğıt yakın: APARTMAN KURALLARI … 3) Bodruma inilmez.
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 700, z: 1.06 }, { x: 540, y: 1000, z: 1.2 }, { ease: ioCubic, bas: 0.2, son: 1.6 });
  ctx.fillStyle = '#c9a06a'; ctx.fillRect(-400, -400, 1900, 2800);
  const r = tohum(8); ctx.fillStyle = 'rgba(90,60,20,0.18)'; for (let i = 0; i < 900; i++) ctx.fillRect(-400 + r() * 1900, -400 + r() * 2800, 4, 4);
  B.kuralKagidi(ctx, 540, 900, 900, 1100, { rot: -0.02, vurgu: cikis(kis((s.u - 1.5) / 0.7)) });
  O.karartma(ctx, 0); C.isik(ctx, 540, 900, 900, '#fff1d0', 0.12);
};

// --- 2. kat: Emine Teyze'nin kapısı ---
function emineKapi(ctx, s, ac, o = {}) {
  return (c) => {
    c.fillStyle = '#4a3a30'; c.fillRect(K.x, K.y, K.w, K.h);
    c.fillStyle = '#6a5040'; c.fillRect(K.x, K.y + K.h - 140, K.w, 140);
    isik(c, K.x + 60, K.y + 260, 300, '#ffcf8a', 0.35);
    Y.ayakta(c, 'EMINE', K.x + K.w * 0.6 + (o.dx || 0), K.y + K.h + 8, 0.84, { t: s.t, goz: s.goz('EMINE', o.goz == null ? 1 : o.goz), agiz: s.agiz('EMINE', 1.1), bakis: o.bakis || [0.6, 0], don: o.don == null ? 0.25 : o.don, egim: o.egim || 0,
      ifade: o.ifade || { kasKalk: 0.4 }, kolL: 'kapi', kolR: o.kolR || 'yan', sonEl: o.sonEl });
  };
}

// 10 — Merdiven: Defne koli taşır, 2. katta kapı aralanır, bigudili Emine Teyze
S[10] = (ctx, s) => {
  O.kamera(ctx, s, { x: 620, y: 1150, z: 1.0 }, { x: 600, y: 1130, z: 1.05 });
  const ac = cikis(kis((s.u - 0.1) / 0.55)) * 0.62;
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: ac, kapiIci: emineKapi(ctx, s, ac, { ifade: { kasKalk: 0.6, gulus: 0.3 } }),
    onPlan: (c) => Y.ayakta(c, 'DEFNE', 880, 1640, 0.8, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, 0], don: -0.2, ifade: { kasKalk: 0.5 },
      kolL: [20, -30], kolR: [20, -30], onEl: (cc, eL, eR) => Y.koliTut(cc, eL, eR, 'KİTAP') }) });
};

// 11 — Emine yakın, sesini alçaltır
S[11] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 1010, z: 1.9 }, { x: 500, y: 990, z: 2.05 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62, kapiIci: emineKapi(ctx, s, 0.62, { bakis: [0.55, 0.05], egim: -0.06, ifade: { kas: 0.45 } }) });
};

// 12 — Emine çok yakın, kapıyı kapatırken
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 960, z: 2.55 }, { x: 500, y: 950, z: 2.75 });
  const kapa = cikis(kis((s.u - (s.d - 0.75)) / 0.55));
  const bak = s.u < 0.6 ? [Math.sin(s.u * 9) * 0.6, 0] : [0.55, 0.05];
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: 0.62 * (1 - kapa), kapiIci: emineKapi(ctx, s, 0.62, { bakis: bak, egim: -0.08, ifade: { korku: 0.35, kas: 0.3 } }) });
  O.karartma(ctx, 0.08);
};

module.exports = S;
