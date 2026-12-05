// KAPICI DAİRESİ 2. Bölüm — Çekim 1–12: kömür karası eller, ekmeksiz kapı
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI;
const ELKIR = '#3a3436';
const HIRKA = Kr.K.DEFNE_GECE.ust.renk;
const sabahIsik = (ctx, g = 1) => isik(ctx, 900, 700, 900, '#ffe1a8', 0.22 * g);

// --- yatakta Defne: sit 0 = yatıyor (baş yastıkta), 1 = oturuyor ---
const HX = 470, SC = 0.7;
function yatanDefne(s, sit, o = {}) {
  const hy = lerp(1152, 1212, sit), a = lerp(-Math.PI / 2, 0, sit);
  const kol = (k0, k1) => [lerp(k0[0], k1[0], kis((sit - 0.4) / 0.6)), lerp(k0[1], k1[1], kis((sit - 0.4) / 0.6))];
  return {
    yatan: (c) => {
      const r = D.yataktaKisi(c, 'DEFNE_GECE', HX, hy, SC, a, { t: s.t, goz: o.goz == null ? 0 : o.goz, bakis: o.bakis || [0, 0.6], ifade: o.ifade || {}, nefes: false,
        kolL: kol([7, 3], o.kol || [4, -128]), kolR: kol([7, 3], o.kol || [4, -128]), elRenk: ELKIR, egim: o.egim || 0 });
      const ga = kis((sit - 0.75) / 0.25);
      if (ga > 0) { // kalkan kara avuçlar
        const b = Kr.TIP.kadin, ty = hy - b.kalcaY * SC;
        c.save(); c.globalAlpha = ga;
        D.kirliAvuc(c, HX + r.kL.El[0] * SC, ty + r.kL.El[1] * SC - 8, 0.24, -0.25, 1, { seed: 2, ayna: true });
        D.kirliAvuc(c, HX + r.kR.El[0] * SC, ty + r.kR.El[1] * SC - 8, 0.24, 0.25, 1, { seed: 6 });
        c.restore();
      }
    },
    battaniye: { sol: lerp(250, 400, sit), ust: lerp(1066, 1180, sit), kabarik: lerp(1.6, 1, sit) },
  };
}

// 1 — Beyaz çarşafın üstünde kömür karası eller; parmaklar kıpırdar. Geri çekilince uyuyan yüz
S[1] = (ctx, s) => {
  O.kamera(ctx, s, { x: 400, y: 1080, z: 3.3 }, { x: 300, y: 1075, z: 2.4 }, { ease: yumusak, el: 0.5 });
  const kip = Math.sin(s.t * 5) * Math.max(0, Math.sin(s.t * 1.3)) * 0.06;
  const yd = yatanDefne(s, 0);
  D.yatakOdasi(ctx, { t: s.t, kurek: true, onluk: 'aski', izler: 1, kirliCarsaf: true, ...yd, onPlan: (c) => {
    D.komurTozu(c, 360, 1080, 180, 30, 4, 0.7);
    D.kirliAvuc(c, 335, 1086, 0.3, -1.42 + kip, 1, { seed: 3 });
    D.kirliAvuc(c, 410, 1104, 0.3, -1.66 - kip * 0.7, 1, { seed: 8 });
  } });
};

// 2 — Kamera kayar: ayak ucuna dayalı kömürlü kürek, kara ayak izleri, kapı askısında gri önlük
S[2] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1290, z: 1.75 }, { x: 860, y: 1180, z: 1.5 }, { ease: yumusak, el: 0.6 });
  D.yatakOdasi(ctx, { t: s.t, kurek: true, onluk: 'aski', izler: 1, kirliCarsaf: true, ...yatanDefne(s, 0) });
  isik(ctx, 880, 1300, 260, '#ffe7b8', 0.08);
};

// 3 — Defne yatakta doğrulur, ellerine bakar
S[3] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1110, z: 1.32 }, { x: 470, y: 1020, z: 1.55 }, { ease: yumusak, el: 0.7 });
  const sit = ioCubic(kis((s.u - 0.08) / 0.75)), bak = kis((s.u - 0.9) / 0.4);
  const yd = yatanDefne(s, sit, { goz: s.goz('DEFNE', sit > 0.3 ? 1 : 0), bakis: [0, lerp(0.2, 0.75, bak)], ifade: { korku: 0.6 * bak, kasKalk: 0.3 + 0.4 * bak }, egim: -0.06 * bak });
  D.yatakOdasi(ctx, { t: s.t, kurek: true, onluk: 'aski', izler: 1, kirliCarsaf: true, ...yd });
};

// --- kapı aralığında Defne (gecelik + hırka), kara eller ---
function kapidaDefne(s, o = {}) {
  return (c) => {
    c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.7, K.y + 300, 500, '#ffd9a0', 0.3);
    Y.ayakta(c, 'DEFNE_GECE', K.x + K.w * 0.72, K.y + K.h, 0.82, { t: s.t, goz: s.goz('DEFNE'), bakis: o.bakis || [0.5, 0.8], don: 0.25, egim: 0.06, ifade: o.ifade || { kasKalk: 0.4 }, kolL: 'kapi', elRenk: ELKIR });
  };
}
// 4 — Defne kapıyı açar: kolda yine sıcak ekmek
S[4] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1130, z: 1.4 }, { x: 560, y: 1150, z: 2.0 }, { ease: ioCubic, bas: 0.5, son: s.d });
  const ac = cikis(kis((s.u - 0.05) / 0.5)) * 0.42;
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, poset: true, kapiAc: ac, kapiIci: kapidaDefne(s, { bakis: [0.55, 0.9], ifade: { kasKalk: 0.5, kas: 0.2 } }) });
  sabahIsik(ctx);
};

// 5 — Kamera katlar boyunca aşağı iner: her kapı kolunda buharı tüten ekmek
S[5] = (ctx, s) => {
  const DK = 1500;
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 1000 + DK * 1.75, z: 1.0 }, { ease: yumusak, el: 0.5 });
  ['10', '8', '6'].forEach((no, i) => {
    ctx.save(); ctx.beginPath(); ctx.rect(-700, i * DK + 280, 2500, DK); ctx.clip(); ctx.translate(0, i * DK);
    B.sahanlik(ctx, { t: s.t + i * 0.7, kapiNo: no, poset: true });
    sabahIsik(ctx, 0.9);
    ctx.restore();
  });
  for (let i = 1; i < 3; i++) { ctx.fillStyle = dogrusalGrad(ctx, 0, i * DK + 250, 0, i * DK + 310, [[0, '#4a4440'], [1, '#2a2622']]); ctx.fillRect(-700, i * DK + 250, 2500, 60); }
};

// 6 — Emine'nin kapısı (4): kolda ekmek yok, buhar yok
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 500, y: 1150, z: 1.25 }, { x: 585, y: 1090, z: 2.3 }, { ease: yumusak, el: 0.4 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4 });
  sabahIsik(ctx, 0.6);
  O.gece(ctx, 0.12, '#5a6a8a');
};

// 7 — Yakın: Emine'nin paspası boş; ıslak terlik izleri tam eşikte biter
S[7] = (ctx, s) => {
  O.kamera(ctx, s, { x: 260, y: 1640, z: 1.7 }, { x: 440, y: 1575, z: 2.15 }, { ease: yumusak, el: 0.5 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, izler: 1, islak: 0.35 });
  O.gece(ctx, 0.2, '#3a4a78');
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.55, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// --- Emine'nin zincirli kapı aralığı ---
const ARALIK = 0.42;
const kwAc = (ac) => K.w * (1 - ac * 0.82);
function emineIci(s, o = {}) {
  return (c) => {
    c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h);
    c.fillStyle = '#5a4436'; c.fillRect(K.x, K.y + K.h - 150, K.w, 150);
    isik(c, K.x + K.w - 40, K.y + 240, 260, '#ffcf8a', 0.3);
    if (o.torba) { const bx = K.x + kwAc(ARALIK) + 82; isik(c, bx, K.y + K.h - 90, 170, '#ffd9a0', 0.4); B.torba(c, bx, K.y + K.h - 12, 0.44, { yazi: '4' }); }
    const ac = o.ac == null ? ARALIK : o.ac;
    Y.ayakta(c, 'EMINE', K.x + kwAc(ac) + 58 + (o.dx || 0), K.y + K.h + 8, 0.84, { t: s.t, goz: s.goz('EMINE', o.goz == null ? 1 : o.goz), agiz: s.agiz('EMINE', 1.1),
      bakis: o.bakis || [0.5, 0], don: o.don == null ? 0.15 : o.don, egim: o.egim || 0, ifade: o.ifade || { korku: 0.45, kasKalk: 0.5 }, kolL: o.kolL || 'kapi', kolR: o.kolR || 'yan', sonEl: o.sonEl });
  };
}
function aralikZinciri(c, ac, t, sal = 1.5) { // kapı kenarından kasaya gerilen zincir (dışarıdan)
  const x0 = K.x + kwAc(ac) - 6, x1 = K.x + K.w + 14, y0 = K.y + 400;
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const f = i / n, x = lerp(x0, x1, f), y = y0 + Math.sin(f * Math.PI) * 22 + Math.sin(t * 3 + f * 2) * sal * Math.sin(f * Math.PI);
    c.save(); c.translate(x, y); c.rotate(i % 2 ? Math.PI / 2 : 0); c.strokeStyle = C.KONTUR; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 12, 7, 0, 0, 7); c.stroke(); c.strokeStyle = '#d9b25a'; c.lineWidth = 5; c.stroke(); c.restore();
  }
  sekil(c, yuvarlakDik(x1 - 10, y0 - 30, 40, 60, 8), '#c9a14a', { lw: 3 });
}
function emineKapi(ctx, s, ac, o = {}) {
  B.sahanlik(ctx, { t: s.t, kapiNo: 4, kapiAc: ac, kapiIci: emineIci(s, { ...o, ac }), onPlan: (c) => { if (ac > 0.05) aralikZinciri(c, ac, s.t, o.zincirSal); if (o.onPlan) o.onPlan(c); } });
}

// 8 — Kapı zincirli aralanır: solgun Emine. "Ekmeğim gelmedi kızım."
S[8] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1060, z: 1.45 }, { x: 585, y: 990, z: 1.85 }, { ease: yumusak });
  const ac = cikis(kis((s.u - 0.02) / 0.3)) * ARALIK;
  emineKapi(ctx, s, ac, { zincirSal: s.u < 0.6 ? 6 : 1.5, bakis: [0.45, 0.05] });
  sabahIsik(ctx, 0.7); O.gece(ctx, 0.12, '#5a6a8a');
};
// 9 — Emine yakın: "Otuz yıldır bir sabah bile aksamadı."
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 585, y: 870, z: 2.55 }, { x: 588, y: 860, z: 2.8 }, { ease: yumusak, el: 0.6 });
  emineKapi(ctx, s, ARALIK, { bakis: [0.4, 0.1], egim: -0.05, ifade: { korku: 0.55, kasKalk: 0.6, kas: 0.1 } });
  sabahIsik(ctx, 0.5); O.gece(ctx, 0.15, '#5a6a8a');
};

// 10 — Defne yakın (sahanlıkta): "Dün gece çöpünüzü koydunuz mu?"
const sahanlik4B = () => O.onbellek('b02_sahanlik4B', (c) => { c.translate(540, 960); c.scale(1.6, 1.6); c.translate(-520, -1100); B.sahanlik(c, { t: 0, kapiNo: 4, kapiAc: ARALIK, kapiIci: (cc) => { cc.fillStyle = '#3a2e28'; cc.fillRect(K.x, K.y, K.w, K.h); } }); isik(c, 900, 700, 900, '#ffe1a8', 0.18); }, W, H, 10);
S[10] = (ctx, s) => {
  ctx.drawImage(sahanlik4B(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.08 }, { ease: yumusak, el: 0.6 });
  O.kisi(ctx, 'DEFNE_GECE', 600, 760, 1.55, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [-0.65, 0.05], don: -0.22, egim: 0.04, ifade: { kasKalk: 0.6, korku: 0.25 }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELKIR });
  isik(ctx, 300, 700, 500, '#ffe1a8', 0.12);
};

// 11 — Emine içeri bakar: koridorda unutulmuş çöp torbası. "Unutmuşum..."
S[11] = (ctx, s) => {
  O.kamera(ctx, s, { x: 590, y: 1140, z: 1.6 }, { x: 590, y: 1090, z: 1.85 }, { ease: yumusak, el: 0.5 });
  const don = ioCubic(kis((s.u - 0.1) / 0.5)), geri = ioCubic(kis((s.u - 1.2) / 0.5));
  emineKapi(ctx, s, ARALIK, { torba: true, dx: -150 * (don - geri), don: lerp(0.15, 0.55, don - geri * 0.8), bakis: [lerp(0.4, 0.9, don - geri), lerp(0.1, 0.5, don - geri * 0.5)], egim: -0.04, ifade: { korku: 0.4 + 0.45 * geri, kasKalk: 0.6 + 0.3 * geri } });
  sabahIsik(ctx, 0.5); O.gece(ctx, 0.18, '#5a6a8a');
  isik(ctx, K.x + K.w - 70, K.y + K.h - 110, 160, '#ffe1a8', 0.12);
};

// 12 — Emine aralıktan Defne'nin bileğini tutar, kapkara eli görür
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 585, y: 900, z: 2.3 }, { x: 590, y: 880, z: 2.45 }, { ease: yumusak, el: 0.6 });
  emineKapi(ctx, s, ARALIK, { bakis: [0.45, 0.85], egim: -0.08, ifade: { korku: 0.85, kasKalk: 0.9 } });
  sabahIsik(ctx, 0.5); O.gece(ctx, 0.14, '#5a6a8a');
  // ön plan (ekran): Defne'nin kara eli alttan uzanır; Emine'nin eli aralık yönünden (sol üst) bileğini kavrar
  const u = s.u, gel = cikis(kis(u / 0.45)), tut = cikis(kis((u - 0.35) / 0.3)), cek = Math.sin(kis((u - 0.7) / 0.5) * Math.PI) * 24;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hx = lerp(760, 610, gel), hy = lerp(2200, 1330, gel) - cek;
  D.kirliAvuc(ctx, hx, hy, 1.3, -0.2, 1, { kol: HIRKA, seed: 12 });
  const ex = lerp(-150, hx + 20, tut), ey = hy + 118;
  O.el(ctx, ex, ey, 0.85, 1.57, Kr.K.EMINE.ten, '#e99ab4');
  ctx.restore();
};

module.exports = S;
