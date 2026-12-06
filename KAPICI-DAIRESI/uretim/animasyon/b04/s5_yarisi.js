// KAPICI DAİRESİ 4. Bölüm — Çekim 39–54: gece yarısı, kazan dokuz torbayla doymaz; ateş merdivene çıkar, Defne bir numarayı seçer
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('../b03/ortak3');
const F = require('./ortak4');
const { W, H, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI, KZ = F.KZ, KP1 = F.KP1;
const AGIZ = [KZ.kx + KZ.kw / 2, KZ.ky + KZ.kh * 0.55];
// SON_TIK: plan.py ile aynı formül (0,45 + L54 süresi + 0,45)
const SES = (() => { try { return require('../../bolum04/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.45 + ((SES.L54 && SES.L54.sure) || 2.6) + 0.45) * 100) / 100;

const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, zy, 0.84, { bakis: [-0.55, 0.1], don: -0.35, ifade: { kas: 0.4 }, kolL: 'yan', kolR: 'yan', elRenk: ELGRI, ...o });
const necdetGece = (c, s, x, zy, o = {}) => F.kisi(c, s, 'NECDET_GECE', x, zy, 0.84, { bakis: [0.5, 0], don: 0.3, ifade: { korku: 0.4, kasKalk: 0.6 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#fff6d0', 0.3), ...o });
// havada kazana uçan torba (nesne; kimsenin eli değil)
function ucanTorba(c, x0, y0, f, yazi, s = 0.7) {
  if (f <= 0 || f >= 1) return;
  const x = lerp(x0, AGIZ[0], f), y = lerp(y0, AGIZ[1], f) - Math.sin(f * Math.PI) * 220;
  c.save(); c.translate(x, y); c.rotate(-f * 4); c.scale(1 - 0.35 * f, 1 - 0.35 * f); B.torba(c, 0, 0, s, { yazi }); c.restore();
}
// atış döngüsü: kol kazana doğru savrulur (sol kol, Defne sola bakar)
function atis(f) { return { kol: [lerp(7, 85, Math.sin(Math.min(1, f / 0.5) * Math.PI / 2)), lerp(3, -30, Math.min(1, f / 0.5))], elde: f < 0.5, uc: (f - 0.5) / 0.4 }; }

// 39 — Siyaha geçiş. Kazan, 00.00: Defne torbaları birer birer ateşe atar; geride Rıza'nın sırtı. "Gece yarısı kazanı doyurmaya başladım."
S[39] = (ctx, s) => {
  const u = s.u, per = 1.0, n = Math.floor(Math.max(0, u - 0.2) / per), f = u < 0.2 ? 0 : ((u - 0.2) % per) / per, a = atis(f);
  const kalan = [9, 8, 7, 6, 5, 4, 3, 2].slice(n);
  O.kamera(ctx, s, { x: 560, y: 1190, z: 1.02 }, { x: 580, y: 1210, z: 1.08 }, { ease: yumusak, el: 0.5 });
  F.kazan(ctx, s, { kapak: 1, onPlan: (c) => {
    F.atesTasma(c, s.t, 0.25 + 0.25 * kis((f - 0.85) / 0.1) * (f > 0.85 ? 1 : 0));
    F.rizaArka(c, s, 930, 1640, 0.82);
    F.torbaSirasi(c, kalan, 560, 1840, 66, 0.5);
    defne(c, s, 640, 1700, { bakis: [-0.7, -0.1], ifade: { kas: 0.5 }, egim: -0.06 * Math.sin(f * Math.PI), kolL: a.kol, kolR: [10, -60], onEl: F.kurekSag(),
      sonEl: a.elde ? F.torbaSol(String(10 - n), 0.62, 190) : null });
    ucanTorba(c, 500, 1300, a.uc, String(10 - n), 0.62);
  } });
  B.duvarSaati(ctx, 880, 420, 60, 0, 0, {});
  O.karartma(ctx, 0.1);
};

// 40 — Rıza'nın sırtı, dönmeden konuşur. "Dokuz torba yetmez, kızım."
S[40] = (ctx, s) => {
  O.kamera(ctx, s, { x: 900, y: 1310, z: 1.45 }, { x: 900, y: 1300, z: 1.52 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, onPlan: (c) => { F.rizaArka(c, s, 900, 1690, 0.9); } });
  T.karanlikMaske(ctx, [{ x: 900, y: 1300, r: 620, g: 0.75 }, { x: AGIZ[0], y: AGIZ[1], r: 500, g: 0.9 }], 0.6);
};

// 41 — Defne. "Necdet bilerek koymadı!"
S[41] = (ctx, s) => {
  O.kamera(ctx, s, { x: 640, y: 1310, z: 1.55 }, { x: 640, y: 1315, z: 1.62 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, onPlan: (c) => {
    defne(c, s, 640, 1690, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.9, korku: 0.3 }, kolL: 'yan', kolR: [10, -60], onEl: F.kurekSag() });
  } });
  O.karartma(ctx, 0.1);
};

// 42 — Rıza'nın sırtı. "Kazan bilmez. Sayar."
S[42] = (ctx, s) => {
  O.kamera(ctx, s, { x: 900, y: 1290, z: 1.5 }, { x: 905, y: 1280, z: 1.62 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 1, onPlan: (c) => { F.rizaArka(c, s, 900, 1690, 0.9); } });
  T.karanlikMaske(ctx, [{ x: 900, y: 1300, r: 600, g: 0.75 }], 0.65);
};

// 43 — Beyaz flaş. Kazanın kapağı sonuna dek açılır, alevler dışarı taşar; Defne geri çekilir. "Bir kapı boş kalırsa kazan kendisi seçer."
S[43] = (ctx, s) => {
  const u = s.u, g = ioCubic(kis(u / 1.2)), geri = ioCubic(kis((u - 0.2) / 0.8));
  O.kamera(ctx, s, { x: 560, y: 1180, z: 1.0 }, { x: 560, y: 1150, z: 1.04 }, { ease: yumusak, el: 0.4, sars: 7 * Math.exp(-u * 1.5) + 1.5 });
  F.kazan(ctx, s, { kapak: 1, ates: 1 + g, onPlan: (c) => {
    F.atesTasma(c, s.t, 0.4 + 0.6 * g);
    defne(c, s, lerp(700, 800, geri), 1710, { bakis: [-0.7, -0.2], don: -0.3, egim: 0.06 * geri, ifade: { korku: 0.9, kasKalk: 0.8 }, kolL: [lerp(7, 60, geri), lerp(3, -120, geri)], kolR: [10, -60], onEl: F.kurekSag() });
  } });
  isik(ctx, AGIZ[0], AGIZ[1], 1100, '#ff7a2a', 0.25 * g);
};

// 44 — Merdiven boşluğu: turuncu ışık basamaklardan yukarı tırmanır (kişi yok). "Ateşin ışığı merdivenden yukarı çıktı."
S[44] = (ctx, s) => {
  const p = ioCubic(kis(s.u / s.d));
  O.kamera(ctx, s, { x: 860, y: 1300, z: 1.0 }, { x: 900, y: 960, z: 1.0 }, { ease: yumusak, el: 0.5 });
  B.bodrumKapi(ctx, { t: s.t, isik: 1, sizinti: 1.8 });
  F.geceIsik(ctx, 0.9);
  F.atesDalgasi(ctx, s.t, p, 0.7);
};

// 45 — 3. kat: "6" numaralı kapının altından turuncu ışık ve duman (Arda içeride, görünmez). "Abla? Kapım çok sıcak!"
S[45] = (ctx, s) => {
  const g = kis(s.u / 0.8), sars = 3 * Math.sin(s.t * 40) * Math.exp(-Math.pow((s.u - 1.4) / 0.2, 2));
  O.kamera(ctx, s, { x: 470, y: 1150, z: 1.1 }, { x: 465, y: 1260, z: 1.35 }, { ease: yumusak, el: 0.4, sars: Math.abs(sars) });
  B.sahanlik(ctx, { t: s.t, kapiNo: 6, isik: 0.8, onPlan: (c) => {
    F.kapiAltiAtes(c, s.t, 0.6 + 0.4 * g);
    B.torba(c, 600, 1620, 0.8, { yazi: '6' });
  } });
  F.geceIsik(ctx, 1);
};

// 46 — Defne küreğiyle bodrumdan merdivene koşar. "Kazan Arda'yı seçiyordu."
S[46] = (ctx, s) => {
  const u = s.u, p = kis((u - 0.05) / 2.4);
  O.kamera(ctx, s, { x: 860, y: 1200, z: 1.0 }, { x: 900, y: 1080, z: 1.0 }, { ease: yumusak, el: 0.6 });
  const bas = [[640, 1660], ...F.BODRUM_BASAMAK];
  const [dx, dy] = F.yol(bas, p * 0.92, 18);
  B.bodrumKapi(ctx, { t: s.t, isik: 1, sizinti: 1.5, onPlan: (c) => {
    defne(c, s, dx + 60, dy, { bakis: [0.6, -0.3], don: 0.35, yuru: u * 15, egim: -0.08, ifade: { korku: 0.7, kas: 0.6 }, kolL: [-20, -40], kolR: [10, -60], onEl: F.kurekSag() });
  } });
  F.geceIsik(ctx, 0.9);
  F.atesDalgasi(ctx, s.t, 0.5 + 0.1 * Math.sin(s.t * 3), 0.6);
};

// 47 — Hol: Defne "1" numaralı kapının önünde, kapıcı anahtarlığıyla. "Kapıcının her kapıda anahtarı vardır."
S[47] = (ctx, s) => {
  const k = ioCubic(kis((s.u - 0.3) / 0.7));
  O.kamera(ctx, s, { x: 580, y: 1230, z: 1.15 }, { x: 600, y: 1270, z: 1.25 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { onPlan: (c) => {
    defne(c, s, 790, 1720, { bakis: [-0.7, -0.1], don: -0.4, ifade: { kas: 0.7 }, kolL: [10, -60], kolR: [lerp(7, -40, k), lerp(3, -60, k)], onEl: F.kurekSol(), sonEl: F.anahtarlikSag });
  } });
  F.geceIsik(ctx, 1);
  isik(ctx, 1000, 1700, 600, '#ff7a2a', 0.15 * Y.titre(s.t));
};

// 48 — Beyaz flaş. Kapı açılır: kapının arkasında üstünde "1" yazan torba. "Necdet'in torbası kapının arkasındaydı."
const ic1 = (c) => {
  c.fillStyle = '#2a2220'; c.fillRect(KP1.x, KP1.y, KP1.w, KP1.h);
  c.fillStyle = '#3a2e2a'; c.fillRect(KP1.x, KP1.y + KP1.h - 120, KP1.w, 120);
  B.torba(c, KP1.x + KP1.w * 0.72, KP1.y + KP1.h - 40, 0.82, { yazi: '1' });
};
S[48] = (ctx, s) => {
  const ac = ioCubic(kis((s.u - 0.1) / 0.7));
  O.kamera(ctx, s, { x: 600, y: 1230, z: 1.15 }, { x: 590, y: 1280, z: 1.28 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.65 * ac, ici: ic1, onPlan: (c) => {
    defne(c, s, 820, 1720, { bakis: [-0.7, 0.3], don: -0.4, ifade: { kasKalk: 0.8, korku: 0.2 }, kolL: [10, -60], kolR: 'yan', onEl: F.kurekSol() });
  } });
  F.geceIsik(ctx, 1);
};

// 49 — Koridordan sabahlıklı Necdet belirir. "Ne yapıyorsunuz?!"
S[49] = (ctx, s) => {
  const p = ioCubic(kis(s.u / 0.6));
  O.kamera(ctx, s, { x: 560, y: 1300, z: 1.45 }, { x: 560, y: 1305, z: 1.52 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.65, ici: (c) => { c.fillStyle = '#2a2220'; c.fillRect(KP1.x, KP1.y, KP1.w, KP1.h); }, onPlan: (c) => {
    B.torba(c, 720, 1660, 0.82, { yazi: '1' });
    necdetGece(c, s, lerp(470, 520, p), 1700, { bakis: [0.6, 0.1], yuru: p < 1 ? s.u * 9 : null, ifade: { korku: 0.5, kas: 0.8 }, kolL: 'yan', kolR: [40, -30] });
  } });
  F.geceIsik(ctx, 1);
};

// 50 — Defne torbayı alır. "Kapıcılık, Necdet Bey."
S[50] = (ctx, s) => {
  O.kamera(ctx, s, { x: 690, y: 1300, z: 1.42 }, { x: 695, y: 1305, z: 1.5 }, { ease: yumusak, el: 0.4 });
  F.kapi1(ctx, s, { ac: 0.65, ici: (c) => { c.fillStyle = '#2a2220'; c.fillRect(KP1.x, KP1.y, KP1.w, KP1.h); }, onPlan: (c) => {
    necdetGece(c, s, 520, 1700, { ifade: { korku: 0.6, kasKalk: 0.6 }, kolL: 'yan', kolR: 'yan' });
    defne(c, s, 820, 1720, { bakis: [-0.6, 0], ifade: { kas: 0.8 }, kolL: [12, -8], kolR: [10, -60], onEl: F.kurekSag(), sonEl: F.torbaSol('1', 0.72, 200) });
  } });
  F.geceIsik(ctx, 1);
};

// 51 — Kazan: Defne "1" torbasını ateşe atar; kazan kükrer. "Bir numarayı kazana verdim."
S[51] = (ctx, s) => {
  const u = s.u, f = kis((u - 0.2) / 1.0), a = atis(f), kuk = Math.exp(-Math.pow((u - 1.3) / 0.35, 2));
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.04 }, { x: 560, y: 1200, z: 1.1 }, { ease: yumusak, el: 0.4, sars: 8 * kuk });
  F.kazan(ctx, s, { kapak: 1, ates: 1 + kuk, onPlan: (c) => {
    F.atesTasma(c, s.t, 0.3 + 0.7 * kuk);
    defne(c, s, 660, 1700, { bakis: [-0.7, -0.1], ifade: { kas: 0.7 }, egim: -0.06 * Math.sin(f * Math.PI), kolL: a.kol, kolR: [10, -60], onEl: F.kurekSag(), sonEl: a.elde ? F.torbaSol('1', 0.66, 190) : null });
    ucanTorba(c, 520, 1300, a.uc, '1', 0.66);
  } });
  O.karartma(ctx, 0.08);
};

// 52 — Basınç saati: ibre yeşile iner. RIZA: "Kazan doydu."
S[52] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.1) / 1.4));
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.12 }, { x: 540, y: 960, z: 1.0 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#2b2b30'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(-W, 300 + i * 340, W * 3, 14);
  isik(ctx, 100, 1500, 1100, '#ff8a2a', 0.35 * (1 - 0.6 * p));
  D.basincSaati(ctx, 540, 900, 330, lerp(0.92, 0.3, p) + Math.sin(s.t * 31) * 0.006 * (1 - p), s.t, { yesil: 0.35 + 0.6 * p });
};

// 53 — Rıza'nın silueti döner, gözlerinde ateş. "İlk seçimini yaptın, kapıcı."
S[53] = (ctx, s) => {
  O.kamera(ctx, s, { x: 880, y: 1320, z: 1.45 }, { x: 880, y: 1300, z: 1.58 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 0.6, onPlan: (c) => F.rizaSiluet(c, s, 880, 1700, 0.9, { bakis: [-0.4, 0.15], don: -0.2, goz: 1 + 0.4 * kis((s.u - 1.5) / 0.6) }) });
  T.karanlikMaske(ctx, [{ x: 880, y: 1300, r: 620, g: 0.7 }], 0.6);
};

// 54 — Defne kazanın önünde, elinde kürek. "Kazan artık bir numarayı tanıyordu." — tık, siyah
S[54] = (ctx, s) => {
  if (s.u >= SON_TIK) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.04 }, { x: 600, y: 1260, z: 1.2 }, { ease: yumusak, el: 0.4 });
  F.kazan(ctx, s, { kapak: 0.5, ates: 0.7, onPlan: (c) => {
    defne(c, s, 650, 1700, { bakis: [-0.6, 0.3], don: -0.2, ifade: { korku: 0.25, kas: 0.3 }, kolL: 'yan', kolR: [10, -60], onEl: F.kurekSag() });
  } });
  T.karanlikMaske(ctx, [{ x: 640, y: 1300, r: 700, g: 0.8 }, { x: AGIZ[0], y: AGIZ[1], r: 380, g: 0.8 }], 0.55);
};

module.exports = S;
