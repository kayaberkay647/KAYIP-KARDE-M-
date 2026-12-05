// KAPICI DAİRESİ 2. Bölüm — Çekim 22–30: küreğin sahibi, aidat defterinin arkasındaki liste
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const ELGRI = '#8a7e7a';
const HIRKA = Kr.K.DEFNE.ust.renk;
const holIsik = (ctx, g = 1) => { isik(ctx, 300, 300, 900, '#fff1d0', 0.2 * g); };
// elinde kürek (sapın ortasından tutar, ağız yerde)
const kurekTut = (dx = 0, dy = -150, rot = 0.1, s = 0.6) => (c, eL, eR) => B.kurek(c, eR[0] + dx, eR[1] + dy, s, rot, { komur: true });

// 22 — Giriş holü: Necdet posta kutularının önünde defterine bakar; Defne elinde kürekle içeri girer
S[22] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1120, z: 1.1 }, { x: 600, y: 1110, z: 1.16 }, { ease: yumusak });
  const g = cikis(kis(s.u / 1.9));
  const dx = lerp(-180, 380, g), dur = g > 0.98;
  B.hol(ctx, {});
  const fark = kis((s.u - 1.5) / 0.4);
  Y.ayakta(ctx, 'NECDET', 820, 1610, 0.78, { t: s.t, goz: s.goz('NECDET'), bakis: [lerp(0, -0.7, fark), lerp(0.6, 0.1, fark)], don: lerp(0.1, -0.3, fark),
    ifade: { kasKalk: fark * 0.7, korku: fark * 0.3 }, kolL: 'yan', kolR: [10, -60], sonEl: (c, eL, eR) => Y.aidatDefteri(c, eR[0] - 10, eR[1] - 50, 0.7, 0.15) });
  Y.ayakta(ctx, 'DEFNE', dx, 1680, 0.84, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.6, -0.05], don: 0.3, yuru: dur ? null : s.t * 8, ifade: { kas: 0.35 },
    kolL: 'yan', kolR: [14, -40], elRenk: ELGRI, onEl: kurekTut(4, -170, 0.08, 0.62) });
  holIsik(ctx);
};

// --- bulanık hol arka planları ---
const holB = () => O.onbellek('b02_holB', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-700, -1000); B.hol(c, {}); isik(c, 300, 300, 900, '#fff1d0', 0.2); }, W, H, 12);
const holB2 = () => O.onbellek('b02_holB2', (c) => { c.translate(540, 960); c.scale(1.5, 1.5); c.translate(-300, -1000); B.hol(c, {}); isik(c, 300, 300, 900, '#fff1d0', 0.2); }, W, H, 12);

// 23 — Necdet yakın: defter elinden düşer. "O kürek... sende ne arıyor?"
S[23] = (ctx, s) => {
  ctx.drawImage(holB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.1 }, { ease: yumusak, el: 0.5 });
  const u = s.u, dus = kis((u - 0.15) / 0.55);
  Y.ayakta(ctx, 'NECDET', 540, 2350, 1.6, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [-0.55, 0.35], don: -0.15,
    ifade: { korku: 0.55, kasKalk: 0.9 }, kolL: 'yan', kolR: dus > 0 ? [10, lerp(-60, -20, cikis(dus))] : [10, -60],
    sonEl: (c, eL, eR) => { if (dus <= 0) Y.aidatDefteri(c, eR[0] - 10, eR[1] - 50, 0.7, 0.15); } });
  if (dus > 0) Y.aidatDefteri(ctx, lerp(800, 860, dus), lerp(1380, 2300, dus * dus), 1.12, 0.15 + dus * 1.4);
};

// 24 — Defne yakın, kürek sapı yüzünün yanında: "Bodrumdaki adam bana verdi."
S[24] = (ctx, s) => {
  ctx.drawImage(holB2(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.07 }, { ease: yumusak, el: 0.6 });
  Y.ayakta(ctx, 'DEFNE', 520, 2440, 1.6, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.6, -0.1], don: 0.25, ifade: { kas: 0.45 },
    kolL: 'yan', kolR: [-4, -96], elRenk: ELGRI, onEl: (c, eL, eR) => B.kurek(c, eR[0] + 6, eR[1] - 360, 0.78, 0.04, { komur: true }) });
  O.karartma(ctx, 0.04);
};

// 25 — Necdet çok yakın, ter: "Kürek kime verilirse... kapıcı odur."
S[25] = (ctx, s) => {
  ctx.drawImage(holB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 860, z: 1.18 }, { ease: yumusak, el: 0.7 });
  const u = s.u;
  Y.ayakta(ctx, 'NECDET', 540, 2720, 2.05, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [-0.25, 0.25], don: -0.06, egim: 0.02,
    ifade: { kas: 0.35, korku: 0.15 }, kolL: 'yan', kolR: 'yan', gozlukIsik: rgba('#ffffff', 0.35 * kis((u - 1.6) / 0.25) * (1 - kis((u - 2.1) / 0.3))) });
  Y.ter(ctx, 760, 400, 1.6, kis((u - 0.3) / 1.6)); Y.ter(ctx, 330, 450, 1.3, kis((u - 1.3) / 1.5));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = radyalGrad(ctx, W / 2, H * 0.42, 420, 1150, [[0, 'rgba(0,0,0,0)'], [1, `rgba(10,10,20,${0.25 + 0.2 * kis(u / 2.5)})`]]); ctx.fillRect(0, 0, W, H); ctx.restore();
};

// --- aidat defteri açılır: yeşil kapak sol kenardan döner, arkasında kapıcılar listesi ---
function defterAc(ctx, x, y, w, h, rot, p, o = {}) {
  D.kapicilarSayfasi(ctx, x, y, w, h, rot, 1, o.cizik == null ? 1 : o.cizik);
  if (p >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-w / 2 - 10, 0);
  const sx = Math.cos(p * Math.PI);
  ctx.scale(sx, 1);
  const ic = sx < 0;
  sekil(ctx, yuvarlakDik(0, -h / 2 - 10, w + 20, h + 20, 8), ic ? '#24472d' : '#2f5a3a', { lw: 5, golge: (c) => {
    if (!ic) { c.fillStyle = '#c9a14a'; c.fillRect(w * 0.18, -h * 0.28, w * 0.64, h * 0.16); }
  } });
  if (!ic) { ctx.font = `bold ${Math.round(w * 0.1)}px Sans2`; ctx.fillStyle = '#2a2a2e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AİDAT', w / 2 + 10, -h * 0.2); }
  ctx.restore();
}
// 26 — Gri parmaklar defterin arka kapağını açar: "Aidat defterinin arkasında bir liste vardı."
S[26] = (ctx, s) => {
  ctx.drawImage(holB2(), 0, 0);
  ctx.fillStyle = 'rgba(20,18,16,0.25)'; ctx.fillRect(0, 0, W, H);
  O.kamera(ctx, s, { x: 540, y: 1000, z: 1.0 }, { x: 540, y: 980, z: 1.1 }, { ease: yumusak, el: 0.6 });
  const p = ioCubic(kis((s.u - 0.35) / 1.0));
  defterAc(ctx, 560, 960, 720, 960, -0.03, p);
  // kapağı çeviren el: kapağın kenarıyla birlikte hareket eder
  const kx = 560 - 370 + Math.cos(p * Math.PI) * 740, ky = 1120;
  D.kirliAvuc(ctx, kx, ky, 0.9, lerp(-0.5, 0.4, p), 0.45, { kol: HIRKA, seed: 26 });
  D.kirliAvuc(ctx, 150, 1500, 0.9, 0.35, 0.45, { kol: HIRKA, ayna: true, seed: 27 });
  isik(ctx, 540, 600, 900, '#fff1d0', 0.12);
};

// 27 — Liste yakın: Hüsnü Usta, Rıza Efendi, Selin A. (kırmızıyla çizik), sonra boş satır. "Rıza'dan sonraki isim Selin'di."
S[27] = (ctx, s) => {
  ctx.fillStyle = '#1a1714'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const u = s.u;
  O.kamera(ctx, s, { x: 590, y: 700, z: 1.2 }, { x: 600, y: 1000, z: 1.38 }, { ease: ioCubic, bas: 0.2, son: s.d - 0.2 });
  D.kapicilarSayfasi(ctx, 560, 960, 900, 1200, -0.02, 1, 1);
  // boş satırda soluk bir kalem izi beliriyor gibi
  const g = kis((u - 2.2) / 1.0);
  if (g > 0) { ctx.save(); ctx.translate(560, 960); ctx.rotate(-0.02); ctx.font = '62px ElYazisi'; ctx.fillStyle = `rgba(42,36,64,${0.25 * g})`; ctx.textAlign = 'left'; ctx.fillText('?', -450 + 120, -600 + 510); ctx.restore(); }
  const nabiz = Math.pow(Math.max(0, Math.sin(s.t * 7.5)), 8);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = radyalGrad(ctx, W / 2, H / 2, 320, 1100, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.5 + 0.2 * nabiz})`]]); ctx.fillRect(0, 0, W, H);
  ctx.restore();
};

// 28 — Defne yakın, fısıltı: "Selin'e ne oldu?"
S[28] = (ctx, s) => {
  ctx.drawImage(holB2(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.05 }, { x: 540, y: 880, z: 1.14 }, { ease: yumusak, el: 0.6 });
  Y.ayakta(ctx, 'DEFNE', 540, 2560, 1.75, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE'), bakis: [0.45, 0.05], don: 0.18, ifade: { korku: 0.6, kasKalk: 0.8 },
    kolL: 'yan', kolR: 'yan', elRenk: ELGRI });
  O.karartma(ctx, 0.08);
};

// 29 — Necdet gözlerini kaçırır, bodrum yönüne bakar: "Küreği geri vermek istedi."
S[29] = (ctx, s) => {
  ctx.drawImage(holB(), 0, 0);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 560, y: 980, z: 1.08 }, { ease: yumusak, el: 0.5 });
  const d = ioCubic(kis((s.u - 0.1) / 0.6));
  Y.ayakta(ctx, 'NECDET', 560, 2400, 1.65, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [lerp(-0.4, 0.85, d), lerp(0.2, 0.7, d)], don: lerp(-0.1, 0.35, d), egim: 0.03 * d,
    ifade: { kas: 0.2, korku: 0.25 }, kolL: 'yan', kolR: 'yan' });
  O.karartma(ctx, 0.06);
  isik(ctx, 1100, 1700, 700, '#ff8a3a', 0.08 * d); // bodrum tarafından sıcak bir yansıma
};

// 30 — Gözlüğünde ışık parlar; sırtını döner, merdivene yürür, yukarıda bir kapı kapanır. "Kazan da onu geri vermedi."
S[30] = (ctx, s) => {
  const u = s.u, don = kis((u - 1.75) / 0.25), git = kis((u - 1.95) / 1.25);
  O.kamera(ctx, s, { x: 700, y: 1100, z: 1.3 }, { x: 660, y: 1110, z: 1.12 }, { ease: yumusak });
  B.hol(ctx, {});
  const parla = kis((u - 0.9) / 0.2) * (1 - kis((u - 1.4) / 0.3));
  if (don < 1) Y.ayakta(ctx, 'NECDET', 820, 1610, 0.78, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET'), bakis: [-0.6, 0.1], don: lerp(-0.35, 0.6, don),
    ifade: { kas: 0.3 }, kolL: 'yan', kolR: [10, -60], gozlukIsik: rgba('#ffffff', 0.75 * parla), sonEl: (c, eL, eR) => Y.aidatDefteri(c, eR[0] - 10, eR[1] - 50, 0.7, 0.15) });
  else Y.ayakta(ctx, 'NECDET', lerp(820, 1250, git), 1610 - 60 * kis((git - 0.6) / 0.4), 0.78, { t: s.t, yon: 'arka', yuru: s.t * 7, kolL: 'yan', kolR: 'yan' });
  Y.ayakta(ctx, 'DEFNE', 380, 1680, 0.84, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.6 + 0.2 * git, -0.05], don: 0.3, ifade: { korku: 0.4 },
    kolL: 'yan', kolR: [14, -40], elRenk: ELGRI, onEl: kurekTut(4, -170, 0.08, 0.62) });
  holIsik(ctx);
  // parlama: gözlük camında yıldız
  if (parla > 0.05) {
    const k = Kr.K.NECDET, b = Kr.TIP.erkek, hy = Y.basYeri('NECDET', 1610, 0.78);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(820 - 24, hy + 18); ctx.rotate(0.3);
    ctx.fillStyle = `rgba(255,255,255,${parla})`;
    for (const r of [0, Math.PI / 2]) { ctx.save(); ctx.rotate(r); ctx.beginPath(); ctx.ellipse(0, 0, 46 * parla, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  O.karartma(ctx, 0.12 * git);
};

module.exports = S;
