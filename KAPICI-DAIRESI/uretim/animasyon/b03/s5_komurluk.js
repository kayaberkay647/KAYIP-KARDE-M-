// KAPICI DAİRESİ 3. Bölüm — Çekim 39–54: kömürlük, terlikler, Emine, kazanın ağzı, kilit deliği, karanlıkta Rıza
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const D = require('../b02/ortak2');
const T = require('./ortak3');
const { W, H, sekil, uzuv, cokgen, yuvarlakDik, koyu, rgba, radyalGrad, dogrusalGrad, tohum, karis, isik, kis, lerp, cikis, ioCubic, yumusak, KONTUR } = C;

const S = {};
const ELGRI = T.ELGRI, HIRKA = Kr.K.DEFNE.ust.renk, AG = T.AGIZ;
const AGM = [AG.x + AG.w / 2, AG.y + AG.h / 2];
// SON_TIK: plan.py ile aynı formül (0,45 + L54 süresi + 0,45)
const SES = (() => { try { return require('../../bolum03/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.45 + ((SES.L54 && SES.L54.sure) || 3.3) + 0.45) * 100) / 100;

const agizL = (ag, ar = 0.6, ek = 1) => ({ x: AGM[0], y: AGM[1], r: (220 + 800 * ag) * ek, g: Math.min(1, 0.35 * ar + 0.9 * ag), ic: 0.2 });
const kurekEl = (dy = -170, s = 0.58) => (c, eL, eR) => B.kurek(c, eR[0] + 4, eR[1] + dy, s, 0.06, {});
const dunya = (x, zy, ss, e) => [x + e[0] * ss, zy + e[1] * ss];
function onKomur(ctx, pts, seed = 3, a = 1) { // ön plan kömür tümseği (kişinin alt gövdesini örter)
  sekil(ctx, cokgen([...pts, [pts[pts.length - 1][0], 2800], [pts[0][0], 2800]]), '#141317', { lw: 0, kontur: false });
  T.komurParcalari(ctx, pts, seed, 160, 10, 26, a);
}
function isliEmine(ctx, s, x, basY, sc, o = {}) {
  const ss = sc * (Kr.K.EMINE.olcek || 1), b = Kr.TIP.yasli;
  let r = null;
  T.isliKisi(ctx, (c) => { r = O.kisi(c, 'EMINE', x, basY, sc, { t: s.t, goz: s.goz('EMINE'), agiz: s.agiz('EMINE', o.gain || 1), bakis: o.bakis || [0.3, 0], don: o.don || 0, egim: o.egim || 0,
    ifade: o.ifade || { korku: 0.7, kasKalk: 0.7 }, bacak: o.bacak == null ? false : o.bacak, kolL: o.kolL || 'yan', kolR: o.kolR || 'yan', sonEl: o.sonEl }); }, o.kurum == null ? 1.0 : o.kurum, o.seed || 7, [x, basY + 260 * ss], 300 * ss);
  // isin içinde parlayan göz akları
  for (const tr of [-1, 1]) { ctx.fillStyle = 'rgba(255,250,240,0.55)'; ctx.beginPath(); ctx.arc(x + tr * b.bw * 0.205 * ss + (o.don || 0) * b.bw * 0.1 * ss + 4 * ss, basY + b.bh * 0.06 * ss - 4 * ss, 3.2 * ss, 0, 7); ctx.fill(); }
  return r;
}

// 39 — Kömürlük: fener ışığı kömür duvarlarında gezinir. "Kömürlükte terlikler vardı. Onlarca."
S[39] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis((u - 0.2) / 3.8));
  O.kamera(ctx, s, { x: 420, y: 1170, z: 0.98 }, { x: 520, y: 1190, z: 1.05 }, { ease: yumusak, el: 0.6 });
  const yol = [[-120, 1380], [180, 1290], [470, 1210], [830, 1300], [1100, 1240]];
  const f = p * (yol.length - 1), k = Math.min(yol.length - 2, Math.floor(f)), fr = ioCubic(f - k);
  const hedef = [lerp(yol[k][0], yol[k + 1][0], fr), lerp(yol[k][1], yol[k + 1][1], fr)];
  let el = null;
  T.komurluk(ctx, { t: s.t, aralik: 0.6, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE', 120, 2060, 1.12, { t: s.t, yon: 'arka', kolL: [10, -60], kolR: [40, -80], onEl: kurekEl(), sonEl: (cc, eL, eR) => { el = dunya(120, 2060, 1.12, [eR[0], eR[1] - 50]); } });
  } });
  T.fenerIsigi(ctx, el, hedef, 340, 1, [agizL(0, 0.6)]);
  T.agizIsigi(ctx, s.t, 0, 0.6);
};

// 40 — Kayan kamera: kömürün üstünde numara etiketli terlik çiftleri: 9, 6, 2...
S[40] = (ctx, s) => {
  const u = s.u, p = ioCubic(kis((u - 0.1) / 3.6));
  const cx = lerp(150, 830, p), cy = lerp(1290, 1290, p) - Math.sin(p * Math.PI) * 60;
  O.kamera(ctx, s, { x: cx, y: cy, z: 2.15 }, { x: cx, y: cy, z: 2.15 }, { el: 0.7 });
  T.komurluk(ctx, { t: s.t, aralik: 0.6 });
  T.fenerIsigi(ctx, [cx + 300, cy + 600], [cx + 10, cy - 10], 260, 1, [agizL(0, 0.6)]);
  T.agizIsigi(ctx, s.t, 0, 0.6);
};

// 41 — Kömürün derininden boğuk bir ses: "Defne... kızım..." Kömür kıpırdar
const GOMU = [260, 1520];
S[41] = (ctx, s) => {
  const u = s.u, kip = 0.5 + 0.5 * Math.sin(u * 3), sars = (Math.sin(s.t * 37) + Math.sin(s.t * 23)) * 1.6 * kis((u - 0.4) / 0.3);
  O.kamera(ctx, s, { x: GOMU[0] + 20, y: GOMU[1] - 90, z: 2.0 }, { x: GOMU[0], y: GOMU[1] - 60, z: 2.35 }, { ease: yumusak, el: 0.6 });
  T.komurluk(ctx, { t: s.t, aralik: 0.6, komurOn: (c) => {
    const r = tohum(41);
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = r() * 120, rr = 10 + r() * 18, j = sars * (1 - d / 140); c.fillStyle = r() < 0.5 ? '#26262c' : '#131317'; c.beginPath(); c.ellipse(GOMU[0] + Math.cos(a) * d * 1.4 + j, GOMU[1] + Math.sin(a) * d * 0.5 + j * 0.6, rr, rr * 0.75, a, 0, 7); c.fill(); c.fillStyle = 'rgba(150,150,165,0.22)'; c.beginPath(); c.arc(GOMU[0] + Math.cos(a) * d * 1.4 + j - rr * 0.3, GOMU[1] + Math.sin(a) * d * 0.5 - rr * 0.3, rr * 0.35, 0, 7); c.fill(); }
    // yuvarlanan topaklar + toz
    for (let i = 0; i < 6; i++) { const f = ((u * 0.8 + i / 6) % 1); c.fillStyle = '#1c1c22'; c.beginPath(); c.arc(GOMU[0] - 60 + i * 26 + f * 40, GOMU[1] - 40 + f * f * 120, 9, 0, 7); c.fill(); }
    D.komurTozu(c, GOMU[0], GOMU[1] - 60, 220, 80, Math.floor(s.t * 6), 0.25 * kip);
  } });
  T.fenerIsigi(ctx, [GOMU[0] + 420, GOMU[1] + 700], [GOMU[0] + 10, GOMU[1] - 30], 280, 1, [agizL(0, 0.6)]);
};

// 42 — Defne küreği kömüre daldırır, kazar. "Küreği ilk kez kendim için kullandım."
const TEL = [470, 1690];
S[42] = (ctx, s) => {
  const u = s.u, p = ((u + 0.2) % 1.3) / 1.3, sp = Math.sin(p * Math.PI);
  O.kamera(ctx, s, { x: 500, y: 1350, z: 1.42 }, { x: 480, y: 1380, z: 1.52 }, { ease: yumusak, el: 0.7 });
  const x = 790, zy = 1760, sc = 0.9, ss = sc;
  const th = lerp(0.8, -0.1, sp), hx = lerp(610, 650, sp), hy = lerp(1330, 1250, sp), dir = [-Math.sin(th), Math.cos(th)];
  const g1 = Y.kolIK('kadin', -1, Y.yerel('DEFNE', x, zy, sc, hx, hy));
  const g2 = Y.kolIK('kadin', 1, Y.yerel('DEFNE', x, zy, sc, hx + dir[0] * 140, hy + dir[1] * 140));
  T.komurluk(ctx, { t: s.t, aralik: 0.6, komurOn: (c) => {
    // fırlayan kömür
    if (p > 0.35 && p < 0.85) { const r = tohum(Math.floor(u / 1.3) + 3); for (let i = 0; i < 10; i++) { const f = (p - 0.35) / 0.5; c.fillStyle = '#1a1a20'; c.beginPath(); c.arc(lerp(300, 900 + r() * 200, f), lerp(1500, 1300, f) + f * f * 300 * r(), 8 + r() * 10, 0, 7); c.fill(); } }
    T.elTelefon(c, TEL[0], TEL[1], 0.9, 1.5, true);
    B.kurek(c, hx, hy, 0.55, th, { komur: p > 0.3 && p < 0.7 });
    Y.ayakta(c, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, 0.5], don: -0.4, egim: -0.06 * sp, ifade: { kas: 0.6, korku: 0.3 }, kolL: g1, kolR: g2, elRenk: ELGRI });
  } });
  T.fenerIsigi(ctx, null, [380, 1480], 520, 1, [agizL(0, 0.6), { x: TEL[0], y: TEL[1], r: 200, g: 0.9 }], 0.95);
  Y.fener(ctx, TEL[0] - 30, TEL[1] - 10, -2.7, 500, 260, 0.35);
};

// 43 — Kömürün içinden isli bir el çıkar, pembe yen. "Çok sıcak burası..."
S[43] = (ctx, s) => {
  const u = s.u, cik = cikis(kis((u - 0.15) / 1.1)), ac = Math.sin(u * 3) * 0.06;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.08 }, { ease: yumusak, el: 0.7 });
  ctx.fillStyle = '#0e0d10'; ctx.fillRect(-W, -H, W * 3, H * 3);
  T.komurParcalari(ctx, [[-200, 700], [1300, 650]], 21, 260, 26, 60);
  const hx = 560, hy = lerp(1900, 1120, cik);
  D.kirliAvuc(ctx, hx, hy, 1.5, -0.12 + ac, 1, { kol: koyu(T.PEMBE, 0.45), seed: 43 });
  // elin önünü örten kömür (yüzey)
  sekil(ctx, cokgen([[-200, 1420], [300, 1380], [700, 1400], [1300, 1450], [1300, 2400], [-200, 2400]]), '#121115', { lw: 0, kontur: false });
  T.komurParcalari(ctx, [[-200, 1420], [300, 1380], [700, 1400], [1300, 1450]], 22, 220, 24, 54);
  if (cik > 0.2) for (let i = 0; i < 8; i++) { const f = ((u * 1.2 + i / 8) % 1); ctx.fillStyle = '#1c1c22'; ctx.beginPath(); ctx.arc(hx - 120 + i * 32, 1360 + f * f * 160, 14, 0, 7); ctx.fill(); }
  T.fenerIsigi(ctx, [1000, 2100], [560, 1150], 520, 1, [], 0.93);
};

// 44 — Defne Emine'yi çeker: yüzü isten kapkara, bigudileri dağınık, ama sağ. "Necdet beni buraya, kazanın yanına koydu."
S[44] = (ctx, s) => {
  const u = s.u, cek = ioCubic(kis(u / 0.9));
  O.kamera(ctx, s, { x: 520, y: 1260, z: 1.45 }, { x: 500, y: 1210, z: 1.6 }, { ease: yumusak, el: 0.6 });
  const ex = 380, eb = lerp(1600, 1150, cek), esc = 0.95, ess = esc * (Kr.K.EMINE.olcek || 1), ezy = eb - Kr.TIP.yasli.basY * ess;
  let elE = null;
  T.komurluk(ctx, { t: s.t, aralik: 0.6, komurOn: (c) => {
    isliEmine(c, s, ex, eb, esc, { bakis: [0.6, -0.1], don: 0.2, egim: 0.05 * (1 - cek), ifade: { korku: 0.6, kasKalk: 0.7 }, kolL: [30, -60], kolR: [lerp(150, 92, cek), lerp(-20, 4, cek)],
      sonEl: (cc, eL, eR) => { elE = dunya(ex, ezy, ess, eR); } });
    onKomur(c, [[-300, 1570], [150, 1545], [480, 1560], [760, 1600], [1100, 1640]], 4);
    T.elTelefon(c, TEL[0] + 120, TEL[1] + 20, 0.9, 1.5, true);
    const x = 720, zy = 1790, sc = 0.92;
    const g = elE ? Y.kolIK('kadin', -1, Y.yerel('DEFNE', x, zy, sc, elE[0] + 10, elE[1])) : 'isaret';
    Y.ayakta(c, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [-0.7, 0.1], don: -0.35, egim: -0.05 * (1 - cek), ifade: { korku: 0.5, kasKalk: 0.6 }, kolL: g, kolR: [30, -60], elRenk: ELGRI });
  } });
  T.fenerIsigi(ctx, null, [520, 1300], 640, 1, [agizL(0, 0.6), { x: TEL[0] + 120, y: TEL[1], r: 200, g: 0.9 }], 0.94);
  T.agizIsigi(ctx, s.t, 0, 0.6);
};

// 45 — Emine yakın: "Kazan acıkınca buradan alıyor."
S[45] = (ctx, s) => {
  const ti = Y.titre(s.t);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 935, z: 1.1 }, { ease: yumusak, el: 0.6 });
  ctx.fillStyle = '#0e0d10'; ctx.fillRect(-W, -H, W * 3, H * 3);
  T.komurParcalari(ctx, [[-200, 300], [1300, 280]], 45, 200, 30, 70);
  isik(ctx, 1150, 500, 900, '#ff7a2a', 0.35 * ti);
  isliEmine(ctx, s, 540, 830, 1.62, { bakis: [0.35, 0.05], don: 0.12, egim: -0.03, ifade: { korku: 0.75, kasKalk: 0.8 }, gain: 1.1 });
  T.fenerIsigi(ctx, null, [520, 960], 760, 1, [{ x: 1150, y: 500, r: 700, g: 0.5 }], 0.9);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, 1080, 0, 700, 0, [[0, rgba('#ff8a3a', 0.25 * ti)], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(700, -400, 500, 2800); ctx.restore();
};

// 46 — Arka duvar: kazanın besleme ağzı turuncu parlar, gıcırdayarak aralanır
S[46] = (ctx, s) => {
  const u = s.u, ag = 0.38 * ioCubic(kis((u - 0.7) / 1.8)), nb = Math.pow(Math.max(0, Math.sin(s.t * 7.5)), 10);
  O.kamera(ctx, s, { x: AGM[0], y: AGM[1] + 120, z: 1.55 + nb * 0.02 }, { x: AGM[0], y: AGM[1] + 60, z: 1.95 + nb * 0.02 }, { ease: yumusak, el: 0.5, sars: 3 * kis((u - 0.7) / 0.3) });
  T.komurluk(ctx, { t: s.t, agiz: ag, aralik: 0.6 + 0.4 * kis(u / 0.6) });
  const sp = ioCubic(kis((u - 0.1) / 0.6));
  T.fenerIsigi(ctx, [AGM[0] + 400, AGM[1] + 1100], [lerp(AGM[0] - 300, AGM[0], sp), lerp(AGM[1] + 380, AGM[1] + 60, sp)], 300, 1, [agizL(ag, 1)], 0.95);
  T.agizIsigi(ctx, s.t, ag, 1);
};

// --- içeriden kömürlük kapısı ---
const IK = { x: 600, y: 640, w: 400, h: 860 };
function icKapi(ctx, t, o = {}) {
  ctx.fillStyle = '#241a16'; ctx.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(53); for (let j = 0; j < 40; j++) for (let i = -6; i < 16; i++) { if (r() < 0.45) continue; ctx.fillStyle = karis('#33241c', '#46302a', r()); ctx.fillRect(i * 110 + (j % 2) * 55, -900 + j * 60, 104, 54); }
  const { x, y, w, h } = IK;
  sekil(ctx, yuvarlakDik(x - 24, y - 24, w + 48, h + 24, 3), '#1e1c1c', { lw: 5 });
  sekil(ctx, yuvarlakDik(x, y, w, h, 2), '#2c2d30', { lw: 5, golge: (c) => {
    c.fillStyle = '#18181b'; for (let i = 0; i < 7; i++) for (const yy of [y + 26, y + h * 0.5, y + h - 26]) { c.beginPath(); c.arc(x + 24 + i * (w - 48) / 6, yy, 8, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x, y + h * 0.5 + 14); c.lineTo(x + w, y + h * 0.5 + 14); c.stroke();
    c.fillStyle = 'rgba(120,60,20,0.35)'; const rr = tohum(54); for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(x + rr() * w, y + rr() * h, 12 + rr() * 20, 18 + rr() * 30, 0, 0, 7); c.fill(); }
  } });
  // kilidin iç yüzü + parlayan kilit deliği
  const lx = x + 40, ly = y + h * 0.56;
  sekil(ctx, yuvarlakDik(lx, ly, 100, 130, 6), '#232224', { lw: 4 });
  const ti = Y.titre(t);
  T.anahtarDelikSekli(ctx, lx + 50, ly + 58, 0.5, o.anahtarli ? '#151416' : rgba('#ffb04a', 0.95 * ti));
  if (!o.anahtarli) isik(ctx, lx + 50, ly + 62, 80, '#ff9a3a', 0.4 * ti);
  // kapı altından sızan ışık
  ctx.fillStyle = rgba('#ffa040', 0.9 * ti); ctx.fillRect(x + 4, y + h - 6, w - 8, 8);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, 0, y + h, 0, y + h + 240, [[0, rgba('#ff9a3a', 0.45 * ti)], [1, rgba('#ff9a3a', 0)]]); ctx.fillRect(x - 200, y + h, w + 400, 240); ctx.restore();
  // zemin: kömür
  sekil(ctx, cokgen([[-600, 1500], [1700, 1500], [1700, 2600], [-600, 2600]]), '#17161a', { lw: 0, kontur: false });
  T.komurParcalari(ctx, [[-600, 1500], [1700, 1500]], 55, 200, 10, 24);
}

// 47 — Kömürlük kapısı çarparak kapanır. Defne kapıya vurur: "Açın! Burada biri var!"
const VUR47 = [0.56, 0.88, 1.28];
S[47] = (ctx, s) => {
  const u = s.u, carp = Math.exp(-u * 6), vur = Math.max(...VUR47.map((k) => Math.exp(-Math.pow((u - k) / 0.06, 2))));
  O.kamera(ctx, s, { x: 640, y: 1100, z: 1.3 }, { x: 640, y: 1080, z: 1.38 }, { el: 1.0, sars: 18 * carp + 6 * vur });
  icKapi(ctx, s.t);
  const x = 470, zy = 1720, sc = 0.92, kal = kis((u - 0.35) / 0.15);
  const yk = 1 - vur, tx = IK.x + 30 + 50 * yk;
  const gL = Y.kolIK('kadin', 1, Y.yerel('DEFNE', x, zy, sc, tx, 1100 + 20 * yk));
  const gR = Y.kolIK('kadin', 1, Y.yerel('DEFNE', x, zy, sc, tx + 10, 1220 - 10 * yk));
  Y.ayakta(ctx, 'DEFNE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), agiz: s.agiz('DEFNE', 1.4), bakis: [0.7, -0.1], don: 0.55, egim: 0.05, ifade: { korku: 0.8, kas: 0.4, kasKalk: 0.4 },
    kolL: kal > 0 ? [lerp(7, gL[0], kal), lerp(3, gL[1], kal)] : 'yan', kolR: kal > 0 ? [lerp(7, gR[0], kal), lerp(3, gR[1], kal)] : 'yan', elRenk: ELGRI });
  T.karanlikMaske(ctx, [{ x: IK.x + IK.w * 0.4, y: IK.y + IK.h, r: 650, g: 0.9, ry: 0.7 }, { x: IK.x + 90, y: IK.y + IK.h * 0.56 + 60, r: 260, g: 0.8 }, { x: 470, y: 1200, r: 420, g: 0.6 }], 0.93);
  isik(ctx, IK.x + IK.w / 2, IK.y + IK.h, 500, '#ff8a3a', 0.3);
};

// --- kilit deliğinden dışarısı: kazan dairesi ışığında Necdet ---
function disari(c, s, nsc, nx, ny, o = {}) {
  const ti = Y.titre(s.t);
  c.fillStyle = '#5a3a2a'; c.fillRect(0, 0, W, H);
  const r = tohum(31); for (let j = 0; j < 40; j++) for (let i = -2; i < 12; i++) { if (r() < 0.5) continue; c.fillStyle = karis('#6a4232', '#8a5238', r()); c.fillRect(i * 110 + (j % 2) * 55, j * 60, 104, 54); }
  isik(c, 100, 1200, 1000, '#ff8a2a', 0.5 * ti);
  if (nsc > 0) {
    O.kisi(c, 'NECDET', nx, ny, nsc, { t: s.t, goz: s.goz('NECDET'), agiz: s.agiz('NECDET', 0.9), bakis: o.bakis || [0, 0.05], don: o.don || 0, ifade: o.ifade || { gulus: 0.25, kas: 0.2 }, bacak: false, kolL: 'yan', kolR: 'yan',
      gozlukIsik: rgba('#ff9a3a', 0.35 * ti) });
    isik(c, nx - 300, ny + 200, 600, '#ff7a2a', 0.3 * ti);
  }
  O.gece(c, 0.15, '#5a3a3a');
}
// 48 — Kilit deliğinden: Necdet'in kalın gözlüğü ve gözü. "Biliyorum, Defne Hanım."
S[48] = (ctx, s) => {
  const u = s.u, nsc = 4.4, b = Kr.TIP.erkek;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.06 }, { el: 0.6 });
  const nx = 540 + b.bw * 0.205 * nsc + Math.sin(u * 1.3) * 6, ny = 760 - b.bh * 0.06 * nsc + Math.sin(u * 1.7) * 5;
  T.kilitDeligi(ctx, (c) => disari(c, s, nsc, nx, ny, { bakis: [0.15, 0.05] }), { x: 540, y: 760, s: 1 });
};

// 49 — Kilit deliği: Necdet çekilir, anahtar döner. "Kazan bu gece iki kişilik acıktı."
S[49] = (ctx, s) => {
  const u = s.u, b = Kr.TIP.erkek, cek = ioCubic(kis((u - 0.2) / 1.2)), gir = ioCubic(kis((u - 2.3) / 0.25)), don = 0.5 * ioCubic(kis((u - 3.16) / 0.12)) + 0.5 * ioCubic(kis((u - 3.4) / 0.12));
  const tik = Math.max(...[2.54, 3.26, 3.5].map((k) => Math.exp(-Math.pow((u - k) / 0.04, 2))));
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.06 }, { x: 540, y: 960, z: 1.12 }, { el: 0.6, sars: tik * 5 });
  const nsc = lerp(4.4, 2.1, cek), nx = lerp(540 + b.bw * 0.205 * 4.4, 560, cek), ny = lerp(760 - b.bh * 0.06 * 4.4, 700, cek);
  T.kilitDeligi(ctx, (c) => {
    disari(c, s, nsc, nx + 200 * kis((u - 2.1) / 0.4), ny, { bakis: [0, 0.05], ifade: { gulus: 0.35 + 0.2 * cek } });
    if (gir > 0) { // anahtar ucu deliğe girer, döner
      const cs = Math.max(0.15, Math.abs(Math.cos(don * Math.PI / 2)));
      c.save(); c.translate(540, 760 + 150); c.scale(cs, 1); c.globalAlpha = gir;
      c.fillStyle = '#0c0c0e'; c.fillRect(-260, -420, 520, 900);
      sekil(c, cokgen([[-46, -180], [46, -180], [70, 300], [-70, 300]]), '#3e4046', { lw: 4, golge: (g) => { g.fillStyle = 'rgba(255,170,90,0.25)'; g.fillRect(-46, -180, 20, 480); } });
      c.restore();
    }
  }, { x: 540, y: 760, s: 1, parla: 1 - gir * 0.8 });
};

// 50 — İçeride: ağız tamamen açılır, kömür ağza doğru kayar; Emine Defne'ye sarılır. "Kömür ayaklarımızın altından kayıyordu."
S[50] = (ctx, s) => {
  const u = s.u, ag = lerp(0.38, 1, cikis(kis((u - 0.1) / 0.5))), kay = kis((u - 0.5) / 0.4), sars = 10 * Math.exp(-Math.max(0, u - 0.15) * 2.5) + 3;
  O.kamera(ctx, s, { x: 560, y: 1150, z: 1.05 }, { x: 600, y: 1120, z: 1.12 }, { ease: yumusak, el: 0.8, sars });
  const kx = 60 * ioCubic(kis((u - 0.6) / 2.2));
  T.komurluk(ctx, { t: s.t, agiz: ag, kayma: kay, komurOn: (c) => {
    const dx = 330 + kx, ezy = 1740;
    Y.ayakta(c, 'EMINE', dx - 120, ezy + 10, 0.84, { t: s.t, goz: s.goz('EMINE'), bakis: [0.6, -0.2], don: 0.35, egim: 0.05, ifade: { korku: 0.95, kasKalk: 0.9 }, kolL: 'saril', kolR: 'saril' });
    Y.ayakta(c, 'DEFNE', dx + 60, ezy, 0.9, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.75, -0.25], don: 0.3, egim: -0.06, ifade: { korku: 0.85, kasKalk: 0.8 }, kolL: [30, -60], kolR: [10, -60], elRenk: ELGRI, onEl: kurekEl() });
    onKomur(c, [[-300, 1700], [200, 1690], [600, 1720], [1000, 1700], [1500, 1730]], 6);
  } });
  T.karanlikMaske(ctx, [agizL(ag, 1, 1.15), { x: 380 + kx, y: 1350, r: 460, g: 0.85 }], 0.95);
  T.agizIsigi(ctx, s.t, ag, 1);
  Y.kivilcim(ctx, AGM[0], AGM[1], u, 0.1, 30, 1.2);
};

// 51 — Tık. Fener söner. Zifiri karanlık
S[51] = (ctx, s) => {
  const u = s.u, acik = u < 0.23;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.02 }, { el: 0.9 });
  ctx.fillStyle = '#0b0a0c'; ctx.fillRect(-W, -H, W * 3, H * 3);
  T.komurParcalari(ctx, [[-200, 1500], [1300, 1480]], 51, 160, 20, 46);
  T.elTelefon(ctx, 620, 1180, 2.4, -0.25, true);
  O.el(ctx, 640, 1330, 0.9, -0.3, ELGRI, HIRKA);
  if (acik) { Y.fener(ctx, 600, 1060, -2.4, 900, 380, 0.9); isik(ctx, 590, 1070, 140, '#ffffff', 0.9); }
  T.karanlikMaske(ctx, acik ? [{ x: 600, y: 1100, r: 700, g: 0.9 }] : [{ x: 1400, y: 1100, r: 500, g: 0.35 }], 0.97);
  if (!acik) isik(ctx, 1250, 1100, 500, '#ff7a2a', 0.08);
};

// 52 — Karanlıkta yanlarında iki ateş gözü ve bıyık belirir: "Kapıyı açarım, kızım."
S[52] = (ctx, s) => {
  const u = s.u, gz = cikis(kis((u - 0.02) / 0.35)), ti = Y.titre(s.t);
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.25 }, { x: 560, y: 860, z: 1.4 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#050405'; ctx.fillRect(-W, -H, W * 3, H * 3);
  // sol: Defne ve Emine'nin turuncu kenar ışıklı siluetleri
  const sil = (c) => { Y.ayakta(c, 'EMINE', 130, 1720, 0.84, { t: s.t, goz: 1, bakis: [0.5, -0.2], don: 0.3, ifade: { korku: 0.9 }, kolL: 'saril', kolR: 'saril' }); Y.ayakta(c, 'DEFNE', 290, 1710, 0.9, { t: s.t, goz: 1, bakis: [0.8, -0.2], don: 0.35, ifade: { korku: 0.9 }, kolL: [30, -60], kolR: [10, -60], onEl: kurekEl() }); };
  sil(ctx);
  T.karanlikMaske(ctx, [{ x: 360, y: 1000, r: 300, g: 0.25 }], 0.98);
  isik(ctx, 420, 1050, 260, '#ff7a2a', 0.12 * ti);
  const x = 760, zy = 1720, sc = 0.95, basY = Y.basYeri('RIZA', zy, sc);
  T.karanlikKisi(ctx, 'RIZA', x, basY, sc, { t: s.t, agiz: s.agiz('RIZA', 0.8), goz: 1, bakis: [-0.4, 0.2], don: -0.2, ifade: { kas: 0.1 }, kolL: 'yan', kolR: 'yan' }, 0.985, 0.25 + 0.6 * gz);
  T.gozParilti(ctx, 'RIZA', x, basY, sc, gz * (0.85 + 0.15 * ti), -0.2);
};

// 53 — Defne yakın, turuncu aralığın ışığında, küreği sıkı tutar. RIZA: "Ama küreği bana vereceksin."
S[53] = (ctx, s) => {
  const ti = Y.titre(s.t), nb = Math.pow(Math.max(0, Math.sin(s.t * 7.5)), 10), tit = Math.sin(s.t * 29) * 2;
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 + nb * 0.015 }, { x: 540, y: 930, z: 1.12 + nb * 0.015 }, { ease: yumusak, el: 0.6 });
  ctx.fillStyle = '#060506'; ctx.fillRect(-W, -H, W * 3, H * 3);
  isik(ctx, 1200, 800, 900, '#ff7a2a', 0.35 * ti);
  // kürek sapı: sağ omzunun yanından aşağı; iki eli (kendi kollarıyla) sapta
  uzuv(ctx, [[720 + tit, 260], [690, 2400]], 52, '#8a5a32', 5);
  const x = 450 + tit, sc = 1.45, zy = 850 - Kr.TIP[Kr.K.DEFNE.tip].basY * sc * (Kr.K.DEFNE.olcek || 1);
  const sapX = (y) => lerp(720 + tit, 690, (y - 260) / 2140);
  const gR = Y.kolIK('kadin', 1, Y.yerel('DEFNE', x, zy, sc, sapX(1180), 1180));
  const gL = Y.kolIK('kadin', -1, Y.yerel('DEFNE', x, zy, sc, sapX(1400), 1400));
  O.kisi(ctx, 'DEFNE', x, 850, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.55, 0], don: 0.15, egim: -0.02, ifade: { korku: 0.6, kas: 0.5 }, bacak: false, kolL: gL, kolR: gR, elRenk: ELGRI, gozlukIsik: rgba('#ff8a3a', 0.5 * ti) });
  T.karanlikMaske(ctx, [{ x: 760, y: 900, r: 900, g: 0.85 }], 0.9);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, 1080, 0, 520, 0, [[0, rgba('#ff8a3a', 0.4 * ti)], [1, 'rgba(255,120,40,0)']]); ctx.fillRect(520, -400, 600, 2800); ctx.restore();
};

// 54 — Defne'nin eli kürek sapında; Rıza'nın kocaman eli uzanır. Defne duraksar. "Selin de küreği geri vermek istemişti." — Tık, siyah
S[54] = (ctx, s) => {
  const u = s.u;
  if (u >= SON_TIK) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const ti = Y.titre(s.t), uz = ioCubic(kis((u - 0.3) / 3.4)), tit = Math.sin(s.t * 31) * 3 * (0.4 + 0.6 * uz);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.14 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#0a0708'; ctx.fillRect(-W, -H, W * 3, H * 3);
  isik(ctx, 1150, 900, 1000, '#ff7a2a', 0.42 * ti);
  // kürek sapı
  uzuv(ctx, [[560, -300], [530, 2400]], 70, '#8a5a32', 6);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = rgba('#ff8a3a', 0.25 * ti); ctx.fillRect(560, -300, 26, 2700); ctx.restore();
  // Defne'nin gri eli sapı kavrar
  O.el(ctx, 470 + tit, 1240, 1.45, 1.35, ELGRI, HIRKA);
  O.el(ctx, 466 + tit * 0.6, 1600, 1.45, 1.25, ELGRI, HIRKA);
  // Rıza'nın kocaman eli sağ üstten uzanır
  const R = Kr.K.RIZA, rx = lerp(1250, 700, uz), ry = lerp(140, 760, uz);
  Y.acikEl(ctx, rx, ry, 1.6, -2.25 + 0.15 * uz, R.ten, R.ust.ic);
  D.komurTozu(ctx, rx - 40, ry + 40, 200, 90, 12, 0.5);
  T.karanlikMaske(ctx, [{ x: 760, y: 900, r: 1000, g: 0.85 }], 0.9);
  O.karartma(ctx, 0.05);
};

module.exports = S;
