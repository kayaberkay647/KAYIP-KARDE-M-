// KAPICI DAİRESİ 3. Bölüm — Çekim 31–38: gece, bodrum, Rıza, kömürlük kapısı
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('./ortak3');
const { W, H, sekil, uzuv, yuvarlakDik, rgba, radyalGrad, dogrusalGrad, tohum, karis, isik, kis, lerp, cikis, ioCubic, yumusak, KONTUR } = C;

const S = {};
const K = B.KAPI;
const ELGRI = T.ELGRI, HIRKA = Kr.K.DEFNE.ust.renk;
const KK = { x: 1080, y: 990, w: 270, h: 510 };     // kömürlük kapısı (kazan dairesinde)
const KOMUR = { x: 600, w: 520, h: 330 };
const kurekSag = (dy = -170, s = 0.6) => (c, eL, eR) => B.kurek(c, eR[0] + 4, eR[1] + dy, s, 0.06, {});
const geceIsik = (ctx) => { O.gece(ctx, 0.5, '#2a3a6e'); isik(ctx, 560, 300, 700, '#ffd27a', 0.14); };

function kazan(ctx, s, o = {}) {
  B.kazanDairesi(ctx, { t: s.t, kapak: o.kapak == null ? 1 : o.kapak, komur: KOMUR,
    arka: (c) => T.demirKapi(c, KK.x, KK.y, KK.w, KK.h, { ac: o.ac || 0, ici: o.ici, isikDelik: o.isikDelik }), onPlan: o.onPlan });
}
// karanlık tuğla arka plan + soldan ateş ışığı (yakın çekimler)
function tuglaArka(ctx, ti, sol = true) {
  ctx.fillStyle = '#1e1410'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(31); for (let j = 0; j < 40; j++) for (let i = -6; i < 16; i++) { if (r() < 0.55) continue; ctx.fillStyle = karis('#3a261c', '#5a3626', r()); ctx.fillRect(i * 110 + (j % 2) * 55, -900 + j * 60, 104, 54); }
  if (sol) { isik(ctx, -200, 900, 1300, '#ff7a2a', 0.45 * ti); isik(ctx, -100, 1100, 500, '#ffb04a', 0.3 * ti); }
  O.gece(ctx, 0.3, '#3a2020');
}
function kulZerre(ctx, t, n = 24) {
  const rr = tohum(5); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const px = (rr() * 1300 + t * 30 * (0.5 + rr())) % 1300 - 100, py = 1800 - ((rr() * 1900 + t * 60 * (0.5 + rr())) % 1900); ctx.fillStyle = `rgba(255,${150 + Math.floor(rr() * 80)},80,${0.5 * rr()})`; ctx.beginPath(); ctx.arc(px, py, 2 + rr() * 4, 0, 7); ctx.fill(); }
  ctx.restore();
}

// 31 — Gece 23.00: Defne "9" yazılı torbasını kapısının önüne koyar; elinde kürek, gözü aşağı inen merdivende
S[31] = (ctx, s) => {
  const u = s.u, birak = ioCubic(kis((u - 0.75) / 0.35)), bak = ioCubic(kis((u - 1.5) / 0.6));
  O.kamera(ctx, s, { x: 700, y: 1190, z: 1.3 }, { x: 600, y: 1240, z: 1.42 }, { ease: yumusak, el: 0.5 });
  const x = 800, zy = 1700, sc = 0.86, elx = x + 120;
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, isik: 1, kapiAc: 0.3, kapiIci: (c) => { c.fillStyle = '#3a2e28'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.8, K.y + 300, 400, '#ffd9a0', 0.35); }, onPlan: (c) => {
    if (birak >= 1) B.torba(c, elx, 1712, 0.95, { yazi: '9' });
    Y.ayakta(c, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [lerp(0.6, -0.8, bak), lerp(0.7, 0.35, bak)], don: lerp(0.25, -0.3, bak), egim: 0.04 * (1 - bak), ifade: { kas: 0.35 * bak, korku: 0.3 },
      kolL: [10, -60], kolR: [lerp(7, 16, birak), lerp(3, -12, birak)], elRenk: ELGRI,
      onEl: (cc, eL) => B.kurek(cc, eL[0] - 4, eL[1] - 170, 0.6, -0.06, {}),
      sonEl: (cc, eL, eR) => { if (birak < 1) B.torba(cc, eR[0] + 10, eR[1] + 300 + birak * 90, 1.1, { yazi: '9' }); } });
  } });
  geceIsik(ctx);
};

// 32 — Merdiven: Defne bir elinde telefon feneri, öbüründe kürekle bodruma iner
S[32] = (ctx, s) => {
  const u = s.u;
  const adim = []; for (let i = 6; i >= 0; i--) adim.push([820 + 60 * i + 50, 1470 - 70 * i]); adim.push([760, 1620]);
  const f = kis(u / 2.5) * (adim.length - 1), k = Math.min(adim.length - 2, Math.floor(f)), fr = f - k;
  const nx = lerp(adim[k][0], adim[k + 1][0], fr), ny = lerp(adim[k][1], adim[k + 1][1], fr) - Math.abs(Math.sin(fr * Math.PI)) * 14;
  O.kamera(ctx, s, { x: 840, y: 1130, z: 1.1 }, { x: 720, y: 1230, z: 1.2 }, { ease: yumusak, el: 0.6 });
  let el = null; const sc = 0.8;
  B.bodrumKapi(ctx, { t: s.t, isik: 0.1, sizinti: 0.85, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', nx, ny, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.75, 0.35], don: -0.4, yuru: u * 9, ifade: { korku: 0.45, kas: 0.3 }, kolL: 'fener', kolR: [10, -60], elRenk: ELGRI,
      onEl: kurekSag(-170, 0.58), sonEl: (cc, eL) => { T.elTelefon(cc, eL[0] - 6, eL[1] - 20, 1.0, -0.25, true); el = [nx + (eL[0] - 18) * sc, ny + (eL[1] - 60) * sc]; } });
  } });
  if (el) { const hedef = [500, 1150]; Y.fener(ctx, el[0], el[1], Math.atan2(hedef[1] - el[1], hedef[0] - el[0]), Math.hypot(hedef[0] - el[0], hedef[1] - el[1]) + 200, 200, 0.85); isik(ctx, hedef[0], hedef[1], 220, '#eef4ff', 0.18); }
};

// 33 — Kazan dairesi: Rıza sırtı dönük kazanı besler. Defne duvar dibinden kömür yığınının arkasındaki kapıya süzülür
S[33] = (ctx, s) => {
  O.kamera(ctx, s, { x: 820, y: 1150, z: 0.93 }, { x: 860, y: 1175, z: 0.97 }, { ease: yumusak, el: 0.5 });
  const u = s.u, ph = ((u + 0.18) % 1.7) / 1.7, at = ioCubic(kis((ph - 0.1) / 0.3)), don = ioCubic(kis((ph - 0.6) / 0.35));
  const th = lerp(lerp(0.55, 2.2, at), 0.55, don);
  const hx = lerp(lerp(640, 570, at), 640, don), hy = lerp(lerp(1350, 1320, at), 1350, don);
  const dir = [-Math.sin(th), Math.cos(th)];
  const x = 470, zy = 1620, sc = 0.9;
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x + 50, zy, sc, hx, hy));
  const g2 = Y.kolIK('yasli', -1, Y.yerel('RIZA', x + 50, zy, sc, hx + dir[0] * 120, hy + dir[1] * 120));
  const f = ioCubic(kis((u - 0.1) / 2.8)), dx = lerp(880, 1200, f);
  kazan(ctx, s, { onPlan: (c) => {
    B.kurek(c, hx, hy, 0.55, th, { komur: ph < 0.38 });
    Y.ayakta(c, 'RIZA', x + 50, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: g2, kolR: g1, egim: -0.05 * at });
    Y.ayakta(c, 'DEFNE', dx, 1700, 0.8, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.8, 0.15], don: 0.3, yuru: u * 5, egim: 0.07, ifade: { korku: 0.6, kasKalk: 0.5 },
      kolL: [24, -40], kolR: [10, -60], elRenk: ELGRI, onEl: kurekSag(-170, 0.58), sonEl: (cc, eL) => T.elTelefon(cc, eL[0] - 4, eL[1] - 10, 1.0, -0.4) });
  } });
  Y.kivilcim(ctx, 410, 1150, ph * 2, 0.78, 22);
};

// 34 — Rıza'nın sırtı, dönmeden: "Kömürlüğe mi gidiyorsun, kızım?"
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 960, z: 1.6 }, { x: 560, y: 930, z: 1.75 }, { ease: yumusak, el: 0.5 });
  const eg = ioCubic(kis((s.u - 0.3) / 1.4));
  const x = 560, zy = 1640, sc = 0.95, hx = 735, hy = 1230;
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x, zy, sc, hx, hy));
  kazan(ctx, s, { onPlan: (c) => {
    B.kurek(c, hx, hy, 0.55, 0.05, {});
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: 'yan', kolR: g1, egim: -0.14 * eg });
  } });
  O.karartma(ctx, 0.08);
};

// 35 — Defne donar, yakın: "Emine Teyze orada mı?"
S[35] = (ctx, s) => {
  const nb = Math.pow(Math.max(0, Math.sin(s.t * 7.2)), 10), ti = Y.titre(s.t);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 + nb * 0.012 }, { x: 540, y: 950, z: 1.08 + nb * 0.012 }, { el: 0.8 });
  tuglaArka(ctx, ti);
  O.kisi(ctx, 'DEFNE', 540, 860, 1.45, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE', 1.1), bakis: [-0.6, 0.05], don: -0.2, egim: 0.02,
    ifade: { korku: 0.75, kasKalk: 0.7 }, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, gozlukIsik: rgba('#ff8a3a', 0.45 * ti) });
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = dogrusalGrad(ctx, 200, 0, 560, 0, [[0, rgba('#ff8a3a', 0.3 * ti)], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(200, -400, 360, 2800);
  ctx.restore();
  kulZerre(ctx, s.t);
};

// 36 — Rıza'nın karanlık silueti, gözlerinde ateş: "Kömürlük kapıcınındır. Anahtar sende."
S[36] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.7 }, { x: 560, y: 870, z: 2.0 }, { ease: yumusak, el: 0.4 });
  const x = 560, zy = 1640, sc = 0.95, basY = Y.basYeri('RIZA', zy, sc);
  kazan(ctx, s, { onPlan: (c) => {
    T.karanlikKisi(c, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [0.3, 0.25], don: 0.12, egim: 0.03, ifade: { kas: 0.15 }, kolL: 'yan', kolR: 'yan' }, 0.88);
    T.gozParilti(c, 'RIZA', x, basY, sc, 0.6 + 0.3 * kis((s.u - 1.5) / 1.0), 0.12);
  } });
};

// 37 — Yakın: demir anahtar eski kilide girer, döner
function anahtarOn(ctx, x, y, d, sc = 1) { // önden görünen anahtar halkası (kilitten dışarıda kalan kısım)
  const cs = Math.max(0.12, Math.abs(Math.cos(d * Math.PI / 2)));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * cs, sc);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, -62, 22, 28, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#4a4c52'; ctx.lineWidth = 8; ctx.stroke();
  sekil(ctx, yuvarlakDik(-7, -36, 14, 36, 4), '#4a4c52', { lw: 3 });
  ctx.restore();
}
S[37] = (ctx, s) => {
  const u = s.u, gir = ioCubic(kis((u - 0.05) / 0.44)), d = 0.5 * ioCubic(kis((u - 1.06) / 0.15)) + 0.5 * ioCubic(kis((u - 1.3) / 0.15));
  const tik = Math.max(...[0.49, 1.21, 1.45].map((k) => Math.exp(-Math.pow((u - k) / 0.04, 2))));
  const lx = KK.x + KK.w - 120, ly = KK.y + KK.h * 0.56, kx = lx + 48, ky = ly + 60;
  O.kamera(ctx, s, { x: kx - 10, y: ky - 40, z: 3.3 }, { x: kx - 10, y: ky - 30, z: 3.6 }, { ease: yumusak, el: 0.5, sars: tik * 3 });
  kazan(ctx, s, { isikDelik: 0.6 * (1 - gir) });
  isik(ctx, kx, ky - 20, 180, '#eef4ff', 0.22);
  const ox = lerp(70, 0, gir), oy = lerp(120, 0, gir), sc = lerp(1.5, 1, gir);
  O.el(ctx, kx + ox + 26 * sc, ky + oy + 6 * sc, 0.24 * sc, -0.7 + d * 0.9, ELGRI, HIRKA, { basparmak: false });
  anahtarOn(ctx, kx + ox, ky + oy, d, sc * 1.25);
};

// 38 — Kapı açılır: zifiri karanlık. Fener bir pembe terliği bulur
S[38] = (ctx, s) => {
  const u = s.u, ac = ioCubic(kis((u - 0.05) / 1.1)) * 0.85, bul = ioCubic(kis((u - 1.0) / 0.6));
  O.kamera(ctx, s, { x: 1180, y: 1230, z: 1.85 }, { x: 1225, y: 1300, z: 2.25 }, { ease: yumusak, el: 0.5 });
  const tx = KK.x + KK.w * 0.55, ty = KK.y + KK.h - 60;
  const hedef = [lerp(KK.x + KK.w * 0.85, tx, bul), lerp(KK.y + KK.h * 0.45, ty - 10, bul)];
  let el = null;
  kazan(ctx, s, { ac, ici: (c) => {
    c.fillStyle = '#030203'; c.fillRect(KK.x, KK.y, KK.w, KK.h);
    T.komurParcalari(c, [[KK.x - 20, KK.y + KK.h - 120], [KK.x + KK.w + 20, KK.y + KK.h - 160]], 13, 40, 8, 16, 0.9);
    T.terlik(c, tx, ty, 0.42, 0.15, { seed: 3 });
    c.fillStyle = radyalGrad(c, hedef[0], hedef[1], 30, 150, [[0, 'rgba(2,2,4,0)'], [1, 'rgba(2,2,4,0.97)']]); c.fillRect(KK.x, KK.y, KK.w, KK.h);
  }, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', 1440, 1770, 0.95, { t: s.t, yon: 'arka', kolL: [30, -60], kolR: [10, -60],
      onEl: kurekSag(-170, 0.58), sonEl: (cc, eL) => { el = [1440 + eL[0] * 0.95, 1770 + (eL[1] - 30) * 0.95]; } });
  } });
  if (el && ac > 0.25) Y.fener(ctx, el[0], el[1], Math.atan2(hedef[1] - el[1], hedef[0] - el[0]), Math.hypot(hedef[0] - el[0], hedef[1] - el[1]) + 60, 90, 0.8 * kis((ac - 0.25) / 0.3));
};

module.exports = S;
