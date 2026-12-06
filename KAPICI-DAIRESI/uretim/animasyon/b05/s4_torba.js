// KAPICI DAİRESİ 5. Bölüm — Çekim 31–38: defter torbaya; son torba; Necdet yolu keser, Rıza "Çekil"
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const { W, H, sekil, yuvarlakDik, rgba, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = F.ELGRI;
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_KAPICI', x, zy, 0.84, { bakis: [-0.5, 0], don: -0.3, ifade: { kas: 0.5 }, kolL: 'yan', kolR: [12, -8], elRenk: ELGRI, sonEl: F.torbaSag('1', 0.72, 200), ...o });
const necdet = (c, s, x, zy, o = {}) => F.kisi(c, s, 'NECDET_GECE', x, zy, 0.84, { bakis: [0.5, 0], don: 0.3, ifade: { korku: 0.5, kas: 0.7 }, kolL: [70, -10], kolR: [70, -10], gozlukIsik: rgba('#fff6d0', 0.3), ...o });
const bodrum = (ctx, s, o = {}) => { B.bodrumKapi(ctx, { t: s.t, isik: 0.7, sizinti: 1, aralik: o.ar || 0 }); F.geceIsik(ctx, 0.8); };

// 31 — Siyaha geçiş. Defne'nin salonu, gece: defteri siyah torbaya koyar. "Defteri bir torbaya koydum."
S[31] = (ctx, s) => {
  const k = ioCubic(kis((s.u - 0.5) / 1.4));
  O.kamera(ctx, s, { x: 560, y: 1200, z: 1.08 }, { x: 560, y: 1230, z: 1.18 }, { ease: yumusak, el: 0.5 });
  B.salon(ctx, { t: s.t, gece: true, onPlan: (c) => {
    F.kisi(c, s, 'DEFNE_KAPICI', 560, 1650, 0.84, { bakis: [0.1, 0.6], don: 0, ifade: { kas: 0.5 }, elRenk: ELGRI,
      kolL: [lerp(-12, 10, k), lerp(-60, -30, k)], kolR: [12, -30],
      sonEl: (cc, eL, eR) => { B.torba(cc, eR[0] + 6, eR[1] + 180, 0.8, {}); if (k < 0.95) Y.aidatDefteri(cc, lerp(eL[0] + 10, eR[0] + 6, k), lerp(eL[1] - 60, eR[1] + 60, k), 0.7, lerp(-0.2, 1.4, k)); } });
  } });
  isik(ctx, 600, 1100, 650, '#ffd9a0', 0.45);
  isik(ctx, 300, 600, 500, '#9ab0ff', 0.12);
};

// 32 — Masada torba; üstünde keçeliyle yazılmış "1" belirir (insert, kişi yok). "Üstüne bir numara yazdım."
S[32] = (ctx, s) => {
  const f = kis((s.u - 0.3) / 1.0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 980, z: 1.1 }, { ease: yumusak, el: 0.4 });
  ctx.fillStyle = '#6a4428'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 14; i++) ctx.fillRect(-W, i * 170, W * 3, 4);
  B.torba(ctx, 540, 1250, 2.4, {});
  if (f > 0) {
    ctx.save(); ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pts = [[490, 960], [560, 900], [560, 1140]];
    const L1 = 0.35; ctx.beginPath(); ctx.moveTo(...pts[0]);
    if (f < L1) ctx.lineTo(lerp(pts[0][0], pts[1][0], f / L1), lerp(pts[0][1], pts[1][1], f / L1));
    else { ctx.lineTo(...pts[1]); ctx.lineTo(560, lerp(900, 1140, (f - L1) / (1 - L1))); }
    ctx.stroke(); ctx.restore();
  }
  // keçeli kalem masada
  ctx.save(); ctx.translate(860, 1460); ctx.rotate(-0.5);
  sekil(ctx, yuvarlakDik(-120, -20, 200, 40, 14), '#1e1e24', { lw: 4 }); sekil(ctx, yuvarlakDik(80, -14, 50, 28, 8), '#e8e2d4', { lw: 3 });
  ctx.restore();
  F.geceIsik(ctx, 0.7);
};

// 33 — Merdiven: önlüklü Defne torbayla aşağı iner. "Bu gecenin son torbası."
S[33] = (ctx, s) => {
  const u = s.u, p = kis((u - 0.05) / 2.4);
  O.kamera(ctx, s, { x: 860, y: 1100, z: 1.0 }, { x: 760, y: 1200, z: 1.0 }, { ease: yumusak, el: 0.5 });
  const bas = [...F.SAHANLIK_BASAMAK].reverse().concat([[560, 1700]]);
  const [dx, dy] = F.yol(bas, p, 12);
  B.sahanlik(ctx, { t: s.t, kapiNo: 9, isik: 0.9, onPlan: (c) => defne(c, s, dx, dy + (dy > 1500 ? 0 : 0), { yuru: p < 1 ? u * 8 : null, bakis: [-0.6, 0.3] }) });
  F.geceIsik(ctx, 1);
};

// 34 — Hol: Necdet bodrum kapısının önünü keser. "O torbayı veremezsiniz!"
S[34] = (ctx, s) => {
  O.kamera(ctx, s, { x: 650, y: 1240, z: 1.2 }, { x: 650, y: 1245, z: 1.25 }, { ease: yumusak, el: 0.4 });
  bodrum(ctx, s);
  necdet(ctx, s, 500, 1700);
  defne(ctx, s, 880, 1720, { bakis: [-0.6, 0] });
};

// 35 — Defne. "Bu sizin çöpünüz, Necdet Bey."
S[35] = (ctx, s) => {
  O.kamera(ctx, s, { x: 880, y: 1320, z: 1.62 }, { x: 880, y: 1322, z: 1.7 }, { ease: yumusak, el: 0.4 });
  bodrum(ctx, s);
  defne(ctx, s, 880, 1720, { bakis: [-0.6, 0], ifade: { kas: 0.9 } });
};

// 36 — Necdet. "O defter yanarsa her şeyim gider!"
S[36] = (ctx, s) => {
  O.kamera(ctx, s, { x: 510, y: 1290, z: 1.42 }, { x: 510, y: 1290, z: 1.48 }, { ease: yumusak, el: 0.4 });
  bodrum(ctx, s);
  necdet(ctx, s, 500 + Math.sin(s.t * 40) * 2, 1700, { ifade: { korku: 0.9, kasKalk: 0.8 }, kolL: [50, -20], kolR: [50, -20] });
};

// 37 — Necdet'in arkasında bodrum kapısı kendiliğinden açılır; eşikte Rıza'nın silueti. "Çekil, yönetici."
S[37] = (ctx, s) => {
  const ar = ioCubic(kis((s.u - 0.1) / 0.8)), ra = kis((s.u - 0.5) / 0.5), don = s.u > 1.6;
  O.kamera(ctx, s, { x: 580, y: 1200, z: 1.1 }, { x: 580, y: 1200, z: 1.14 }, { ease: yumusak, el: 0.4, sars: 4 * Math.exp(-Math.pow((s.u - 0.2) / 0.15, 2)) });
  bodrum(ctx, s, { ar });
  if (ra > 0) { ctx.save(); ctx.globalAlpha = ra; F.rizaSiluet(ctx, s, 650, 1500, 0.8, { bakis: [-0.3, 0.2], don: -0.15 }); ctx.restore(); }
  necdet(ctx, s, 430, 1720, { yon: don ? undefined : 'arka', bakis: [0.6, 0], ifade: { korku: 1, kasKalk: 1 }, kolL: don ? [20, -30] : [70, -10], kolR: don ? [20, -30] : [70, -10] });
  defne(ctx, s, 880, 1730, { bakis: [-0.6, -0.15], ifade: { korku: 0.4, kasKalk: 0.7 } });
};

// 38 — Necdet titreyerek kenara çekilir. "Necdet ilk kez yol verdi."
S[38] = (ctx, s) => {
  const p = ioCubic(kis((s.u - 0.2) / 1.6));
  O.kamera(ctx, s, { x: 580, y: 1200, z: 1.1 }, { x: 580, y: 1210, z: 1.14 }, { ease: yumusak, el: 0.4 });
  bodrum(ctx, s, { ar: 1 });
  F.rizaSiluet(ctx, s, 650, 1500, 0.8, { bakis: [0.2, 0.2], don: 0.1 });
  necdet(ctx, s, lerp(430, 285, p) + Math.sin(s.t * 40) * 2, 1720, { yuru: p > 0 && p < 1 ? s.u * 7 : null, bakis: [0.6, -0.1], ifade: { korku: 1 }, kolL: [20, -30], kolR: [20, -30] });
  defne(ctx, s, lerp(880, 800, p), 1730, { yuru: p > 0 && p < 1 ? s.u * 7 : null, bakis: [-0.6, -0.2], ifade: { kas: 0.6 } });
};

module.exports = S;
