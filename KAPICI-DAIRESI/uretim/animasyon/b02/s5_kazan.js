// KAPICI DAİRESİ 2. Bölüm — Çekim 39–54: kazan dairesi, eksik torba, Necdet
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const K = B.KAPI, KZ = B.KAZAN;
const ELK = '#3a3436';
// SON_TIK: plan.py ile aynı formül (0,45 + L54 süresi + 0,45)
const SES = (() => { try { return require('../../bolum02/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.45 + ((SES.L54 && SES.L54.sure) || 1.94) + 0.45) * 100) / 100;

// ---------- yardımcılar ----------
const tp = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
let _oc = null;
function _katman(c, ciz) {
  if (!_oc) _oc = C.createCanvas(W, H);
  const oc = _oc.getContext('2d'), m = c.getTransform();
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, W, H);
  oc.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  const r = ciz(oc, m);
  return { oc, r };
}
function _bas(c) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(_oc, 0, 0); c.restore(); }
// karanlıkta karakter: yalnızca bıyık çevresi seçilir (ateş arkada)
function karanlikKisi(c, ad, x, basY, sc, o, koyuluk = 0.9) {
  const { oc, r } = _katman(c, (oc, m) => {
    const r = O.kisi(oc, ad, x, basY, sc, o);
    const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
    const [mx, my] = tp(m, x + (o.don || 0) * b.bw * 0.12 * ss, basY + b.bh * 0.33 * ss);
    const R = b.bw * 0.3 * ss * Math.hypot(m.a, m.b);
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop';
    oc.fillStyle = radyalGrad(oc, mx, my, R * 0.15, R * 1.5, [[0, 'rgba(10,6,5,0.12)'], [1, `rgba(10,6,5,${koyuluk})`]]); oc.fillRect(0, 0, W, H);
    return r;
  });
  _bas(c); return r;
}
// duvara düşen gölge: karakterin düz koyu silueti, kaydırılmış ve büyütülmüş
function golge(c, ad, x, zy, sc, o, a = 0.5) {
  _katman(c, (oc) => { Y.ayakta(oc, ad, x, zy, sc, { ...o, zeminGolge: false }); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = '#140c08'; oc.fillRect(0, 0, W, H); });
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(_oc, 0, 0); c.restore();
}
function gozParilti(c, ad, x, basY, sc, g = 1) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  for (const tr of [-1, 1]) {
    const ex = x + tr * b.bw * 0.205 * ss, ey = basY + b.bh * 0.06 * ss;
    isik(c, ex, ey, 26 * ss, '#ff9a3a', 0.8 * g);
    c.fillStyle = rgba('#ffe0a0', 0.95 * g); c.beginPath(); c.arc(ex + 3 * ss, ey - 3 * ss, 3.2 * ss, 0, 7); c.fill();
  }
}
const kurekEl = (dy = -170, s = 0.62) => (c, eL, eR) => B.kurek(c, eR[0] + 4, eR[1] + dy, s, 0.06, { komur: true });
// karanlık tuğla arka plan + soldan ateş ışığı (yakın çekimler için)
function tuglaArka(ctx, ti, sol = true) {
  ctx.fillStyle = '#1e1410'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(31); for (let j = 0; j < 40; j++) for (let i = -6; i < 16; i++) { if (r() < 0.55) continue; ctx.fillStyle = karis('#3a261c', '#5a3626', r()); ctx.fillRect(i * 110 + (j % 2) * 55, -900 + j * 60, 104, 54); }
  ctx.save(); ctx.filter = 'blur(10px)'; ctx.restore();
  if (sol) { isik(ctx, -200, 900, 1300, '#ff7a2a', 0.45 * ti); isik(ctx, -100, 1100, 500, '#ffb04a', 0.3 * ti); }
  O.gece(ctx, 0.3, '#3a2020');
}
function kulZerre(ctx, t, n = 24) {
  const rr = tohum(5); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const px = (rr() * 1300 + t * 30 * (0.5 + rr())) % 1300 - 100, py = 1800 - ((rr() * 1900 + t * 60 * (0.5 + rr())) % 1900); ctx.fillStyle = `rgba(255,${150 + Math.floor(rr() * 80)},80,${0.5 * rr()})`; ctx.beginPath(); ctx.arc(px, py, 2 + rr() * 4, 0, 7); ctx.fill(); }
  ctx.restore();
}

// 39 — Kazan dairesi: önlüklü Defne, elinde kürek, ateşin önünde gözlerini açar
S[39] = (ctx, s) => {
  const u = s.u, ac = kis((u - 0.85) / 0.12);
  O.kamera(ctx, s, { x: 700, y: 860, z: 2.6 }, { x: 640, y: 1100, z: 1.45 }, { ease: ioCubic, bas: 1.0, son: s.d });
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c, { ti }) => {
    B.torba(c, 470, 1700, 0.48, { yazi: '7' });
    Y.ayakta(c, 'DEFNE_ONLUK', 720, 1650, 0.88, { t: s.t, goz: ac > 0 ? s.goz('DEFNE') : 0, bakis: ac > 0 ? [-0.3 + 0.5 * Math.sin(u * 3), 0.1] : [0, 0.3], don: -0.15,
      ifade: { korku: 0.6 * ac, kasKalk: 0.8 * ac }, kolL: 'yan', kolR: [10, -60], elRenk: ELK, nefes: ac > 0, gozlukIsik: rgba('#ff8a3a', 0.35 * ti), onEl: kurekEl() });
  } });
  kulZerre(ctx, s.t, 16);
};

// 40 — Geniş: Rıza sırtı dönük, torbaları ateşe atar. Duvarda yalnızca Defne'nin gölgesi
S[40] = (ctx, s) => {
  O.kamera(ctx, s, { x: 620, y: 1180, z: 1.06 }, { x: 600, y: 1170, z: 1.12 }, { el: 0.5 });
  const u = s.u, ph = ((u + 0.4) % 2.0) / 2.0, at = ioCubic(kis((ph - 0.1) / 0.3)), don = ioCubic(kis((ph - 0.6) / 0.35));
  const th = lerp(lerp(0.55, 2.2, at), 0.55, don);
  const hx = lerp(lerp(640, 570, at), 640, don), hy = lerp(lerp(1350, 1320, at), 1350, don);
  const dir = [-Math.sin(th), Math.cos(th)];
  const x = 520, zy = 1620, sc = 0.9;
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x, zy, sc, hx, hy));
  const g2 = Y.kolIK('yasli', -1, Y.yerel('RIZA', x, zy, sc, hx + dir[0] * 120, hy + dir[1] * 120));
  const dO = { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, 0.1], don: -0.25, ifade: { korku: 0.5 }, kolL: 'yan', kolR: [10, -60], elRenk: ELK, onEl: kurekEl() };
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    golge(c, 'DEFNE_ONLUK', 1000 + Math.sin(s.t * 9) * 8, 1500, 1.2, { t: s.t, kolL: 'yan', kolR: [10, -60], onEl: kurekEl() }, 0.45);
    B.torba(c, 380, 1700, 0.45, { yazi: '9' }); B.torba(c, 300, 1690, 0.42, { yazi: '8' });
    B.kurek(c, hx, hy, 0.55, th, { komur: false });
    if (ph < 0.38) { const bx = hx + dir[0] * 390, by = hy + dir[1] * 390; c.save(); c.translate(bx, by); c.rotate(th - Math.PI); B.torba(c, 0, 40, 0.34); c.restore(); }
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: g2, kolR: g1, egim: -0.05 * at });
    Y.ayakta(c, 'DEFNE_ONLUK', 900, 1680, 0.86, dO);
  } });
  Y.kivilcim(ctx, 410, 1150, ph * 2, 0.78, 22);
};

// 41 — Rıza'nın sırtı yakın, başı hafif yana döner: "Uyandın mı kızım?"
S[41] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 960, z: 1.6 }, { x: 560, y: 930, z: 1.75 }, { ease: yumusak, el: 0.5 });
  const u = s.u, eg = ioCubic(kis((u - 0.2) / 1.2));
  const x = 560, zy = 1640, sc = 0.95, hx = 735, hy = 1230;
  const g1 = Y.kolIK('yasli', 1, Y.yerel('RIZA', x, zy, sc, hx, hy));
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    B.kurek(c, hx, hy, 0.55, 0.05, {});
    Y.ayakta(c, 'RIZA', x, zy, sc, { t: s.t, yon: 'arka', zeminGolge: false, kolL: 'yan', kolR: g1, egim: -0.16 * eg });
  } });
  O.karartma(ctx, 0.08);
};

// 42 / 47 — Defne yakın, gözlüğünde ateş
function defneYakin(ctx, s, o) {
  const nabiz = Math.pow(Math.max(0, Math.sin(s.t * 7.2)), 10), ti = Y.titre(s.t);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 + nabiz * 0.012 }, { x: 540, y: 950, z: (o.z || 1.06) + nabiz * 0.012 }, { el: o.el || 0.8 });
  tuglaArka(ctx, ti);
  O.kisi(ctx, 'DEFNE_ONLUK', 540, 860, 1.45, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE', o.gain || 1), bakis: o.bakis || [-0.6, 0.05], don: -0.2, egim: o.egim || 0,
    ifade: o.ifade, bacak: false, kolL: 'yan', kolR: 'yan', elRenk: ELK, gozlukIsik: rgba('#ff8a3a', 0.45 * ti) });
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = dogrusalGrad(ctx, 200, 0, 560, 0, [[0, rgba('#ff8a3a', 0.3 * ti)], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(200, -400, 360, 2800);
  ctx.restore();
  kulZerre(ctx, s.t);
}
S[42] = (ctx, s) => defneYakin(ctx, s, { ifade: { korku: 0.7, kasKalk: 0.7 } });

// 43 — Rıza döner: yüzü karanlık, ateş arkasında; yalnızca bıyığı ve göz pırıltısı. "Beş yıldır kazanı tek başıma besliyorum."
S[43] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 900, z: 1.75 }, { x: 560, y: 880, z: 1.95 }, { ease: yumusak, el: 0.4 });
  const x = 560, zy = 1640, sc = 0.95, basY = Y.basYeri('RIZA', zy, sc);
  B.kazanDairesi(ctx, { t: s.t, kapak: 1, onPlan: (c) => {
    karanlikKisi(c, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [-0.2, 0.25], don: -0.1, egim: 0.03, ifade: { kas: 0.1 }, kolL: 'yan', kolR: 'yan' }, 0.86);
    gozParilti(c, 'RIZA', x, basY, sc, 0.7);
  } });
};

// 44 — Rıza'nın eli küreğin sapında, titrer: "Yoruldum kızım."
S[44] = (ctx, s) => {
  const ti = Y.titre(s.t), tit = Math.sin(s.t * 31) * 4 + Math.sin(s.t * 17) * 3;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.1 }, { ease: yumusak, el: 0.5 });
  tuglaArka(ctx, ti, false);
  isik(ctx, 1200, 1200, 1100, '#ff7a2a', 0.45 * ti);
  // kürek sapı (dikey)
  uzuv(ctx, [[560 + tit * 0.3, -200], [540, 2400]], 70, '#8a5a32', 6);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff8a3a', 0.25 * ti); ctx.fillRect(560, -200, 30, 2600); ctx.restore();
  const R = Kr.K.RIZA;
  O.el(ctx, 440 + tit, 880, 1.6, 1.15, R.ten, R.ust.ic);
  O.el(ctx, 436 + tit * 0.7, 1300, 1.6, 0.95, R.ten, R.ust.ic);
  // kömür kiri
  D.komurTozu(ctx, 360, 840, 170, 70, 44, 0.45);
  O.karartma(ctx, 0.08);
};

// 45 — Duvar dibinde numaralı torbalar: 10, 9, 8, 7, 6, 5 … boşluk … 3, 2, 1
const TORBA_X = (i) => 200 + i * 250;
S[45] = (ctx, s) => {
  const u = s.u, ti = Y.titre(s.t);
  const p = kis((u - 0.6) / 1.3);
  const kx = lerp(TORBA_X(0.5), TORBA_X(6.5), ioCubic(p)) + 40 * kis((u - 1.9) / 1.8);
  O.kamera(ctx, s, { x: kx, y: 1430, z: 1.7 }, { x: kx, y: 1430, z: 1.7 }, { el: 0.5 });
  ctx.fillStyle = '#2a1c16'; ctx.fillRect(-W, -H, W * 5, H * 3);
  const r = tohum(41); for (let j = 0; j < 30; j++) for (let i = -6; i < 34; i++) { if (r() < 0.5) continue; ctx.fillStyle = karis('#3a261c', '#5a3626', r()); ctx.fillRect(i * 110 + (j % 2) * 55, 400 + j * 60, 104, 54); }
  ctx.fillStyle = '#2f2a28'; ctx.fillRect(-W, 1560, W * 5, H);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-W, 1560, W * 5, 36);
  D.komurTozu(ctx, 0, 1580, 2900, 120, 3, 0.5);
  const nolar = [10, 9, 8, 7, 6, 5, null, 3, 2, 1];
  nolar.forEach((no, i) => {
    const x = TORBA_X(i + 0.5);
    if (no == null) { // boş yer: tozda torba izi
      ctx.fillStyle = 'rgba(70,60,55,0.55)'; ctx.beginPath(); ctx.ellipse(x, 1640, 110, 24, 0, 0, 7); ctx.fill();
      isik(ctx, x, 1560, 260, '#ffd090', 0.12 * kis((p - 0.6) / 0.2));
      return;
    }
    B.torba(ctx, x + (i % 3 - 1) * 10, 1650 + (i % 2) * 8, 0.72 + (i % 3) * 0.03, { yazi: String(no) });
  });
  isik(ctx, kx - 1200, 1200, 1400, '#ff7a2a', 0.35 * ti);
  O.gece(ctx, 0.25, '#3a2020');
  const nabiz = Math.pow(Math.max(0, Math.sin(s.t * 7.5)), 8);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.6, 300, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.5 + 0.15 * nabiz})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// 46 — Basınç saati: ibre kırmızıya dayanır, kazan gürler. "Emine'nin torbası gelmedi."
S[46] = (ctx, s) => {
  const u = s.u, ti = Y.titre(s.t), d = Math.min(1, 0.45 + 0.55 * cikis(kis((u - 0.1) / 1.8))) + Math.sin(s.t * 23) * 0.01;
  const sars = kis((u - 1.4) / 1.0) * 10;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.18 }, { ease: yumusak, sars });
  // kazan gövdesi (perçinli metal)
  ctx.fillStyle = '#26262a'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = '#1a1a1e'; for (let i = 0; i < 10; i++) for (const yy of [300, 1620]) { ctx.beginPath(); ctx.arc(-40 + i * 130, yy, 18, 0, 7); ctx.fill(); }
  cizgi(ctx, [[-300, 330], [1400, 330]], 14, 'rgba(0,0,0,0.5)'); cizgi(ctx, [[-300, 1650], [1400, 1650]], 14, 'rgba(0,0,0,0.5)');
  uzuv(ctx, [[540, -300], [540, 520]], 90, '#3a3a40', 6);
  D.basincSaati(ctx, 540, 940, 330, d, s.t);
  isik(ctx, 1100, 1700, 900, '#ff7a2a', 0.4 * ti);
  // buhar
  const bg = kis((u - 1.6) / 0.6);
  if (bg > 0) { const r = tohum(Math.floor(s.t * 10)); ctx.fillStyle = `rgba(230,230,230,${0.25 * bg})`; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(540 + (r() - 0.5) * 300, 520 - r() * 300 * bg, 40 + r() * 60, 0, 7); ctx.fill(); } }
  O.karartma(ctx, 0.08);
};

// 47 — Defne yakın, haykırır: "Ama ben kendi elimle kapısına koydum!"
S[47] = (ctx, s) => defneYakin(ctx, s, { ifade: { korku: 0.5, kas: 0.6, kasKalk: 0.3 }, gain: 1.4, bakis: [-0.75, 0], egim: 0.03, z: 1.14, el: 0.9 });

// 48 — Ateş kapağı kendiliğinden açılır, alevler dışarı uzanır: "Doymazsa... kendisi seçer."
S[48] = (ctx, s) => {
  const u = s.u, kap = cikis(kis(u / 0.25)), patla = Math.exp(-u * 1.6);
  O.kamera(ctx, s, { x: 410, y: 1120, z: 1.55 }, { x: 410, y: 1060, z: 1.3 }, { ease: cikis, son: 1.2, sars: 26 * patla + 3 });
  B.kazanDairesi(ctx, { t: s.t, kapak: Math.max(0.05, kap) });
  const { kx, ky, kw, kh } = KZ;
  alev(ctx, kx + kw / 2, ky + kh, kw * (1.2 + patla), kh * (1.6 + 2.6 * patla), s.t, kap);
  isik(ctx, kx + kw / 2, ky + kh / 2, 1300, '#ff7a2a', 0.5 * kap);
  Y.kivilcim(ctx, kx + kw / 2, ky + kh / 2, u, 0.05, 40, 1.5);
  // Rıza'nın karanlık silueti ön planda (sağ)
  const x = 720, zy = 1760, sc = 1.0, basY = Y.basYeri('RIZA', zy, sc);
  karanlikKisi(ctx, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [-0.5, 0.2], don: -0.35, ifade: { kas: 0.2 }, kolL: 'yan', kolR: 'yan' }, 0.92);
  gozParilti(ctx, 'RIZA', x, basY, sc, 0.8);
};
function alev(ctx, x, y, w, h, t, g) { B.alev(ctx, x, y, w, h, t, g); }

// 49 — Merdiven, gece: Defne elinde kürekle basamakları koşarak çıkar
S[49] = (ctx, s) => {
  const adim = []; for (let i = 0; i < 6; i++) adim.push([760 + i * 70 + 35, 1500 - (i + 1) * 64]);
  adim.unshift([560, 1600]);
  const f = kis((s.u - 0.1) / 2.0) * (adim.length - 1), k = Math.min(adim.length - 2, Math.floor(f)), fr = f - k;
  const nx = lerp(adim[k][0], adim[k + 1][0], fr), ny = lerp(adim[k][1], adim[k + 1][1], fr) - Math.abs(Math.sin(fr * Math.PI)) * 18;
  O.kamera(ctx, s, { x: 700, y: 1200, z: 1.2 }, { x: 900, y: 1000, z: 1.2 }, { ease: yumusak, el: 1.2 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 5, isik: 0.7, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE_ONLUK', nx, ny, 0.8, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.8, -0.3], don: 0.35, egim: 0.08, yuru: s.t * 15, ifade: { korku: 0.8, kasKalk: 0.6 },
      kolL: [20 + 25 * Math.sin(s.t * 15), -40], kolR: [10, -60], elRenk: ELK, onEl: kurekEl(-200, 0.6) });
  } });
  O.gece(ctx, 0.5, '#2a3a6e'); O.karartma(ctx, 0.1);
  isik(ctx, 560, 300, 700, '#ffd27a', 0.12);
};

// 50 — 4 numaranın önü: paspas boş. "Torba kapının önünde değildi."
const sahanlik4 = (ctx, s, o = {}) => B.sahanlik(ctx, { t: s.t, kapiNo: 4, isik: o.isik == null ? 1 : o.isik, onPlan: o.onPlan });
S[50] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.05 }, { x: 470, y: 1460, z: 1.5 }, { ease: ioCubic });
  sahanlik4(ctx, s, { onPlan: (c) => {
    Y.ayakta(c, 'DEFNE_ONLUK', 980, 1720, 0.9, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [10, -60], onEl: kurekEl(-200, 0.6) });
  } });
  O.gece(ctx, 0.5, '#2a3a6e'); O.karartma(ctx, 0.1);
  isik(ctx, 560, 300, 700, '#ffd27a', 0.12);
};

// 51 — Tık: ışık söner. Karanlıkta yukarıdan poşet hışırtısı; otomat turuncu parlar
S[51] = (ctx, s) => {
  const u = s.u, isikVar = u < 0.05;
  O.kamera(ctx, s, { x: 700, y: 1150, z: 1.1 }, { x: 760, y: 1080, z: 1.14 }, { el: 0.4 });
  sahanlik4(ctx, s, { isik: isikVar ? 1 : 0, onPlan: (c) => {
    // üst basamakta kıpırdayan bir şey
    const k = kis((u - 0.85) / 0.4);
    if (k > 0) { c.save(); c.globalAlpha = 0.5 * k; c.fillStyle = '#0a0d18'; c.beginPath(); c.ellipse(1150 + k * 10, 1060, 70, 130, 0.1, 0, 7); c.fill(); c.restore(); }
    Y.ayakta(c, 'DEFNE_ONLUK', 520, 1720, 0.9, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [10, -60], onEl: kurekEl(-200, 0.6) });
  } });
  O.gece(ctx, 0.5, '#2a3a6e');
  if (!isikVar) B.karanlikMavi(ctx, 1);
  B.otomat(ctx, 700, 1060, isikVar);
};

// 52 — Tık: ışık yanar. Üst basamakta Necdet, elinde "4" yazılı torba
S[52] = (ctx, s) => {
  const u = s.u, vur = Math.exp(-u * 4);
  O.kamera(ctx, s, { x: 860, y: 1000, z: 1.25 + vur * 0.12 }, { x: 900, y: 900, z: 1.5 }, { ease: cikis, sars: vur * 10 });
  const st = [760 + 4 * 70 + 35, 1500 - 5 * 64];
  sahanlik4(ctx, s, { onPlan: (c) => {
    Y.ayakta(c, 'NECDET', st[0], st[1], 0.8, { t: s.t, goz: s.goz('NECDET'), bakis: [-0.4, 0.55], don: -0.2, ifade: { kas: 0.15 }, kolL: 'yan', kolR: [8, -20],
      gozlukIsik: rgba('#fff3c0', 0.5), sonEl: (cc, eL, eR) => B.torba(cc, eR[0] + 10, eR[1] + 300, 1.1, { yazi: '4' }) });
    Y.ayakta(c, 'DEFNE_ONLUK', 420, 1760, 0.95, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [10, -60], onEl: kurekEl(-200, 0.6) });
  } });
  O.gece(ctx, 0.35, '#2a3a6e');
  isik(ctx, 560, 300, 700, '#ffd27a', 0.16);
};

// 53 — Necdet yakın, sakin; gözlüğünde ampul: "Siz kurallara uyun, yeter."
const merdivenGeceB = () => O.onbellek('b02_merdivenGeceB', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-760, -900); B.sahanlik(c, { t: 0, kapiNo: 4 }); O.gece(c, 0.35, '#2a3a6e'); B.ampul(c, 700, 200, 1); }, W, H, 12);
S[53] = (ctx, s) => {
  ctx.drawImage(merdivenGeceB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.1 }, { ease: yumusak, el: 0.4 });
  Y.ayakta(ctx, 'NECDET', 540, 2400, 1.65, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [-0.15, 0.45], don: -0.08,
    ifade: { kas: 0.1 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff3c0', 0.55) });
  // gözlük camlarında ampul yansıması
  const hy = Y.basYeri('NECDET', 2400, 1.65), b = Kr.TIP.erkek, ss = 1.65;
  for (const tr of [-1, 1]) { const ex = 540 + tr * b.bw * 0.205 * ss - 14 * ss, ey = hy + b.bh * 0.06 * ss - 8 * ss; isik(ctx, ex, ey, 30, '#ffffff', 0.9); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, 7); ctx.fill(); }
  O.karartma(ctx, 0.05);
};

// 54 — Necdet torbayla Defne'nin yanından geçip bodruma iner; aşağıdan turuncu ışık. "Kazan bu gece doyacak." — Tık, siyah
S[54] = (ctx, s) => {
  const u = s.u;
  if (u >= SON_TIK) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.1 }, { x: 420, y: 1240, z: 1.16 }, { ease: yumusak });
  const g = kis((u - 0.3) / (SON_TIK - 0.5));
  const yol = [[1100, 1220], [900, 1500], [640, 1660], [300, 1720], [40, 1900]];
  const f = g * (yol.length - 1), k = Math.min(yol.length - 2, Math.floor(f)), fr = f - k;
  const nx = lerp(yol[k][0], yol[k + 1][0], fr), ny = lerp(yol[k][1], yol[k + 1][1], fr);
  const kizil = 0.6 + 0.4 * Math.sin(s.t * 3);
  sahanlik4(ctx, s, { onPlan: (c) => {
    isik(c, -100, 1500, 700, '#ff7a2a', 0.45 * kizil);
    c.save(); c.beginPath(); c.rect(-800, -900, 2800, 2600 - 220 * kis((g - 0.75) / 0.25)); c.clip();
    Y.ayakta(c, 'NECDET', nx, ny, 0.82, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), yon: g > 0.45 ? 'arka' : undefined, bakis: [-0.6, 0.3], don: -0.25, yuru: s.t * 7,
      kolL: 'yan', kolR: [8, -20], sonEl: (cc, eL, eR) => B.torba(cc, eR[0] + 10, eR[1] + 300, 1.1, { yazi: '4' }) });
    c.restore();
    Y.ayakta(c, 'DEFNE_ONLUK', 860, 1820, 1.0, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, 0.3], don: -0.35, ifade: { korku: 0.8, kasKalk: 0.5 }, kolL: 'yan', kolR: [10, -60], elRenk: ELK, onEl: kurekEl(-200, 0.6) });
  } });
  O.gece(ctx, 0.35, '#2a3a6e');
  isik(ctx, 560, 300, 700, '#ffd27a', 0.14);
};

module.exports = S;
