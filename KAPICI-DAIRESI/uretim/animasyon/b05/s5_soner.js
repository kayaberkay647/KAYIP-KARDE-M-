// KAPICI DAİRESİ 5. Bölüm — Çekim 39–54: son torba; kazan söner, Rıza ile Selin gider; yeni sabah
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { mum, tara } = require('../mumboya');
const { W, H, sekil, yuvarlakDik, rgba, radyalGrad, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI, KZ = F.KZ;
const AGIZ = [KZ.kx + KZ.kw / 2, KZ.ky + KZ.kh * 0.55];
// SON_TIK: plan.py ile aynı formül (0,4 + L54 süresi + 0,45)
const SES = (() => { try { return require('../../bolum05/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.4 + ((SES.L54 && SES.L54.sure) || 3.3) + 0.45) * 100) / 100;

const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, zy, 0.84, { bakis: [0.55, 0], don: 0.3, ifade: { kas: 0.3 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, ...o });
const riza = (c, s, x, zy, o = {}) => F.kisi(c, s, 'RIZA', x, zy, 0.9, { bakis: [-0.5, 0], don: -0.3, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', ...o });
const selin = (c, s, x, zy, o = {}) => F.kisi(c, s, 'SELIN', x, zy, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { gulus: 0.6 }, kolL: 'yan', kolR: 'yan', agiz: 0, ...o });
function ucanTorba(c, x0, y0, f, yazi, s = 0.7) {
  if (f <= 0 || f >= 1) return;
  const x = lerp(x0, AGIZ[0], f), y = lerp(y0, AGIZ[1], f) - Math.sin(f * Math.PI) * 220;
  c.save(); c.translate(x, y); c.rotate(-f * 4); c.scale(1 - 0.35 * f, 1 - 0.35 * f); B.torba(c, 0, 0, s, { yazi }); c.restore();
}
// ruh ışıltısı: yükselen küçük parıltılar
function isilti(ctx, t, x, y, w, h, g) {
  if (g <= 0) return;
  const r = tohum(77);
  for (let i = 0; i < 26; i++) {
    const f = (r() + t * (0.2 + r() * 0.25)) % 1, px = x + (r() - 0.5) * w + Math.sin(t * 2 + i) * 14, py = y - f * h;
    isik(ctx, px, py, 16 + r() * 16, '#fff2c0', 0.7 * g * Math.sin(f * Math.PI));
  }
}
const sonmus = (ctx, s, ciz, o = {}) => { F.kazan(ctx, s, { kapak: o.kapak == null ? 1 : o.kapak, ates: o.ates == null ? 0 : o.ates, onPlan: ciz }); isik(ctx, 700, 900, 1000, '#ffe9c0', 0.12 * (o.sicak == null ? 1 : o.sicak)); };

// 39 — Siyaha geçiş. Kazan: Defne torbayla kazanın önünde, yanında Rıza; kapak kendiliğinden açılır. "Kazanın kapağı kendiliğinden açıldı."
S[39] = (ctx, s) => {
  const k = ioCubic(kis((s.u - 0.8) / 1.0));
  O.kamera(ctx, s, { x: 600, y: 1200, z: 1.02 }, { x: 600, y: 1210, z: 1.08 }, { ease: yumusak, el: 0.5, sars: 3 * Math.exp(-Math.pow((s.u - 1.3) / 0.2, 2)) });
  F.kazan(ctx, s, { kapak: k, ates: 0.6 + 0.6 * k, onPlan: (c) => {
    defne(c, s, 620, 1700, { bakis: [-0.6, -0.1], don: -0.3, ifade: { korku: 0.3, kas: 0.5 }, kolR: [12, -8], sonEl: F.torbaSag('1', 0.72, 200) });
    F.rizaArka(c, s, 900, 1680, 0.86);
  } });
  O.karartma(ctx, 0.08);
};

// 40 — Rıza'nın sırtı, ateşe bakar. "Otuz beş yıldır bu anı bekledim."
S[40] = (ctx, s) => {
  O.kamera(ctx, s, { x: 880, y: 1300, z: 1.5 }, { x: 880, y: 1295, z: 1.58 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, ates: 1.2, onPlan: (c) => F.rizaArka(c, s, 880, 1690, 0.9) });
  T.karanlikMaske(ctx, [{ x: 880, y: 1300, r: 640, g: 0.75 }, { x: AGIZ[0], y: AGIZ[1], r: 500, g: 0.9 }], 0.5);
};

// 41 — Defne. "Korkuyor musun, Rıza Amca?"
S[41] = (ctx, s) => {
  O.kamera(ctx, s, { x: 620, y: 1310, z: 1.6 }, { x: 620, y: 1312, z: 1.68 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, ates: 1.2, onPlan: (c) => defne(c, s, 620, 1700, { ifade: { korku: 0.3, kasKalk: 0.6 }, kolR: [12, -8], sonEl: F.torbaSag('1', 0.72, 200) }) });
  O.karartma(ctx, 0.08);
};

// 42 — Rıza'nın sırtı. "Hayır kızım. Yoruldum sadece."
S[42] = (ctx, s) => {
  O.kamera(ctx, s, { x: 880, y: 1295, z: 1.55 }, { x: 880, y: 1290, z: 1.65 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, ates: 1.2, onPlan: (c) => F.rizaArka(c, s, 880, 1690, 0.9, { egim: 0.04 }) });
  T.karanlikMaske(ctx, [{ x: 880, y: 1300, r: 640, g: 0.75 }], 0.5);
};

// 43 — Defne torbayı ateşe atar. "Son torbayı ateşe attım."
S[43] = (ctx, s) => {
  const u = s.u, f = kis((u - 0.3) / 1.1), sal = Math.sin(Math.min(1, f / 0.5) * Math.PI / 2), uc = (f - 0.5) / 0.45;
  const kuk = Math.exp(-Math.pow((u - 1.6) / 0.4, 2));
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.04 }, { x: 560, y: 1200, z: 1.1 }, { ease: yumusak, el: 0.4, sars: 7 * kuk });
  F.kazan(ctx, s, { kapak: 1, ates: 1.2 + kuk, onPlan: (c) => {
    F.atesTasma(c, s.t, 0.3 + 0.6 * kuk);
    defne(c, s, 660, 1700, { bakis: [-0.7, -0.1], don: -0.35, egim: -0.06 * Math.sin(f * Math.PI), ifade: { kas: 0.8 },
      kolL: [lerp(7, 85, sal), lerp(3, -30, sal)], kolR: 'yan', sonEl: f < 0.5 ? F.torbaSol('1', 0.66, 190) : null });
    ucanTorba(c, 520, 1300, uc, '1', 0.66);
  } });
  O.karartma(ctx, 0.06);
};

// 44 — Beyaz flaş. Kazanın ağzında beyaz bir parlama (kişi yok, replik yok)
S[44] = (ctx, s) => {
  const g = Math.exp(-Math.pow((s.u - 0.5) / 0.45, 2));
  O.kamera(ctx, s, { x: 420, y: 1180, z: 1.6 }, { x: 420, y: 1180, z: 1.75 }, { ease: yumusak, el: 0.4, sars: 10 * g });
  F.kazan(ctx, s, { kapak: 1, ates: 1.6 * (1 - kis((s.u - 1.0) / 1.0)) });
  isik(ctx, AGIZ[0], AGIZ[1], 900, '#ffffff', 0.9 * g);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${0.55 * g})`; ctx.fillRect(0, 0, W, H); ctx.restore();
};

// 45 — Basınç saati: ibre sıfıra iner. "İbre ilk kez sıfıra indi."
S[45] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.1) / 2.0));
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.12 }, { x: 540, y: 960, z: 1.0 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#2b2b30'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(-W, 300 + i * 340, W * 3, 14);
  isik(ctx, 100, 1500, 1100, '#ff8a2a', 0.35 * (1 - p));
  D.basincSaati(ctx, 540, 900, 330, lerp(0.6, 0, p), s.t, { yesil: 0.4 + 0.5 * p });
};

// 46 — Kömürlük: numaralı terlikler bir bir kaybolur (kişi yok). "Terlikler bir bir kayboldu."
S[46] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1300, z: 0.82 }, { x: 540, y: 1320, z: 0.88 }, { ease: yumusak, el: 0.4 });
  const n = T.TERLIKLER.length;
  T.komurluk(ctx, { t: s.t, aralik: 0, terlikler: false, onPlan: (c) => {
    T.TERLIKLER.forEach(([tx, ty, tr, no, renk, ay], i) => {
      const t0 = 0.2 + (i / n) * 2.6, a = 1 - kis((s.u - t0) / 0.35);
      if (a > 0) { c.save(); c.globalAlpha = a; T.terlik(c, tx, ty, 0.95, tr, { no, renk, ayna: ay, seed: 20 + i }); c.restore(); }
      const pa = Math.sin(Math.PI * kis((s.u - t0) / 0.6));
      if (pa > 0.01) { isik(c, tx, ty - 30, 90, '#fff2c0', 0.8 * pa); isilti(c, s.t, tx, ty, 80, 260, pa); }
    });
  } });
  T.karanlikMaske(ctx, [{ x: 540, y: 1300, r: 1100, g: 0.7 }], 0.5);
};

// 47 — Rıza döner: sezonda ilk kez yüzü görünür, gülümser. "Kürek artık kimsenin değil."
S[47] = (ctx, s) => {
  const don = s.u > 0.45;
  O.kamera(ctx, s, { x: 860, y: 1300, z: 1.5 }, { x: 860, y: 1295, z: 1.6 }, { ease: yumusak, el: 0.4 });
  sonmus(ctx, s, (c) => {
    isik(c, 860, 1300, 520, '#fff2c0', 0.25);
    if (!don) F.rizaArka(c, s, 860, 1690, 0.9);
    else riza(c, s, 860, 1690, { bakis: [-0.5, 0.05], don: -0.2, ifade: { gulus: 0.75 }, kolR: [10, -60], onEl: F.kurekSag(-170, 0.62) });
  });
  isilti(ctx, s.t, 860, 1650, 300, 900, 0.5);
};

// 48 — Rıza ile Defne sönmüş kazanın önünde; yanında genç bir kadın belirir (Selin). "Selin'i de yanıma alıyorum."
S[48] = (ctx, s) => {
  const sa = kis((s.u - 0.5) / 1.2);
  O.kamera(ctx, s, { x: 680, y: 1240, z: 1.15 }, { x: 680, y: 1245, z: 1.2 }, { ease: yumusak, el: 0.4 });
  sonmus(ctx, s, (c) => {
    defne(c, s, 400, 1710, { bakis: [0.6, 0], ifade: { korku: 0.1, kasKalk: 0.6 } });
    riza(c, s, 700, 1690, { bakis: [-0.5, 0], ifade: { gulus: 0.6 } });
    if (sa > 0) { c.save(); c.globalAlpha = 0.65 * sa; selin(c, s, 930, 1680, { bakis: [-0.5, -0.05] }); c.restore(); isilti(c, s.t, 930, 1680, 200, 800, 0.6 * sa); }
  });
};

// 49 — Defne. "Teşekkür ederim, Rıza Amca."
S[49] = (ctx, s) => {
  O.kamera(ctx, s, { x: 420, y: 1310, z: 1.62 }, { x: 420, y: 1312, z: 1.7 }, { ease: yumusak, el: 0.4 });
  sonmus(ctx, s, (c) => defne(c, s, 400, 1710, { bakis: [0.6, 0], ifade: { gulus: 0.45, korku: 0.15, kasKalk: 0.4 } }));
};

// 50 — Rıza ile Selin yavaşça soluklaşır; gölgeleri yoktur. "Gölgesi yoktu. Ama gülümsüyordu."
S[50] = (ctx, s) => {
  const a = 1 - kis((s.u - 0.6) / 3.0);
  O.kamera(ctx, s, { x: 820, y: 1260, z: 1.3 }, { x: 820, y: 1220, z: 1.38 }, { ease: yumusak, el: 0.4 });
  sonmus(ctx, s, (c) => {
    c.save(); c.globalAlpha = Math.max(0.02, a);
    F.kisi(c, s, 'RIZA', 740, 1690, 0.9, { zeminGolge: false, bakis: [0.2, 0.05], don: 0, ifade: { gulus: 0.8 }, kolL: 'yan', kolR: [150, -30] });
    F.kisi(c, s, 'SELIN', 950, 1680, 0.84, { zeminGolge: false, agiz: 0, bakis: [-0.3, 0], don: -0.1, ifade: { gulus: 0.8 }, kolL: 'yan', kolR: 'yan' });
    c.restore();
    isilti(c, s.t, 840, 1700, 500, 1100, 0.4 + 0.6 * (1 - a));
  }, { sicak: 1.4 });
};

// 51 — Tık. Sabah, sahanlık: kapı kolunda ekmek yok (kişi yok). "Sabah kapılarda ekmek yoktu."
S[51] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 1080, z: 1.05 }, { x: 520, y: 1100, z: 1.18 }, { ease: yumusak, el: 0.4 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, isik: 1 });
  F.sabahIsik(ctx, 1.2);
};

// 52 — Emine elinde fırın poşetiyle merdivenden çıkar. "Ekmeği bundan sonra fırından alırız kızım."
S[52] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.1) / 1.6));
  O.kamera(ctx, s, { x: 560, y: 1230, z: 1.15 }, { x: 560, y: 1240, z: 1.2 }, { ease: yumusak, el: 0.4 });
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, isik: 1, kapiAc: 0.6, kapiIci: (c) => { c.fillStyle = '#3a2e28'; c.fillRect(F.K.x, F.K.y, F.K.w, F.K.h); }, onPlan: (c) => {
    F.kisi(c, s, 'DEFNE', 760, 1720, 0.84, { bakis: [-0.6, 0], don: -0.3, ifade: { gulus: 0.5 }, kolL: 'yan', kolR: 'yan' });
    F.kisi(c, s, 'EMINE', lerp(240, 430, p), 1690, 0.8, { yuru: p < 1 ? s.u * 8 : null, bakis: [0.6, 0], don: 0.3, ifade: { gulus: 0.7 }, kolL: 'yan', kolR: [12, -10],
      sonEl: (cc, eL, eR) => B.ekmekPoset(cc, eR[0] + 4, eR[1] - 4, 0.8, s.t, { buhar: true }) });
  } });
  F.sabahIsik(ctx, 1);
};

// 53 — Hol: "1" numaralı kapıda SATILIK ilanı; Necdet bavuluyla çıkar. "Bir numara o hafta satılığa çıktı."
function bavul(c, x, y) {
  sekil(c, yuvarlakDik(x - 60, y, 120, 150, 12), '#6a4a3a', { lw: 4, golge: (cc) => { cc.fillStyle = 'rgba(0,0,0,0.15)'; cc.fillRect(x - 60, y + 70, 120, 10); } });
  sekil(c, yuvarlakDik(x - 22, y - 16, 44, 20, 6), '#3a2a22', { lw: 3 });
}
S[53] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.4) / 2.6));
  O.kamera(ctx, s, { x: 600, y: 1220, z: 1.12 }, { x: 620, y: 1230, z: 1.16 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { satilik: true, onPlan: (c) => {
    F.kisi(c, s, 'NECDET', lerp(620, 860, p), 1720, 0.84, { yuru: p > 0 && p < 1 ? s.u * 8 : null, bakis: [0.6, 0.15], don: 0.35, ifade: { korku: 0.2, kas: 0.4 }, kolL: 'yan', kolR: [8, -4],
      sonEl: (cc, eL, eR) => bavul(cc, eR[0] + 10, eR[1] + 10) });
  } });
  F.sabahIsik(ctx, 0.9);
};

// 54 — Hol: Arda resmiyle Defne'ye koşar. "Abla! Rıza amca rüyamda el salladı!" — tık, siyah
function resim5(c, w, h) {
  const f = 1, mor = (pts, r, k, sd) => mum(c, pts, f, r, k, sd);
  tara(c, [[0, 0], [w, 0], [w, h * 0.7], [0, h * 0.7]], f, '#bcd8f0', 6, 3, 0.4);
  mum(c, D.daire(w * 0.82, h * 0.18, w * 0.08), f, '#f0b020', 6, 4);
  D.cizimAmca(c, w * 0.35, h * 0.3, w / 520, f, 7, { kol: -120 });
  mor([[w * 0.62, h * 0.32], [w * 0.62, h * 0.6]], '#8fa8c8', 8, 9);
  mum(c, D.daire(w * 0.62, h * 0.27, w * 0.04), f, '#6a4a30', 5, 10);
}
S[54] = (ctx, s) => {
  if (s.u >= SON_TIK) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const p = ioCubic(kis((s.u - 0.05) / 1.0));
  O.kamera(ctx, s, { x: 560, y: 1260, z: 1.3 }, { x: 560, y: 1280, z: 1.38 }, { ease: yumusak, el: 0.5 });
  F.holPano(ctx);
  F.kisi(ctx, s, 'DEFNE', 380, 1650, 0.84, { bakis: [0.6, 0.1], don: 0.3, ifade: { gulus: 0.55 }, kolL: 'yan', kolR: 'yan' });
  F.kisi(ctx, s, 'ARDA', lerp(860, 650, p), 1660, 0.84, { yuru: p < 1 ? s.u * 14 : null, bakis: [-0.6, -0.25], don: -0.3, ifade: { gulus: 0.95 },
    kolL: [-40, -50], kolR: [-40, -50], sonEl: (cc, eL, eR) => T.kagitResim(cc, (eL[0] + eR[0]) / 2, Math.min(eL[1], eR[1]) - 40, 150, 120, -0.05, resim5) });
  F.sabahIsik(ctx, 0.9);
};

module.exports = S;
