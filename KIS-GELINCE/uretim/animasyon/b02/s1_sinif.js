// KIŞ GELİNCE 2. Bölüm — Çekim 1–22: sınıf, yoklama, teneffüs
const C = require('../cekirdek');
const M = require('../mekan');
const O = require('../ortak');
const Kr = require('../karakter');
const SS = require('../s_sinif')._yardim;
const Y = require('../s_yol')._yardim;
const B = require('./ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const lerp2 = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];

// ---------- defter yakın plan ----------
const SAYFA_X = 130, SAYFA_Y = 300, SAYFA_R = -0.03;
function tikNoktasi(i, f) {
  const x = B.SAYFA.tikX, y = B.satirY(i);
  const p = [[x - 28, y - 4], [x - 8, y + 20], [x + 34, y - 34]], L1 = 31.2, L2 = 68.4, L = (L1 + L2) * kis(f);
  return L <= L1 ? lerp2(p[0], p[1], L / L1) : lerp2(p[1], p[2], (L - L1) / L2);
}
// anahtar kareler: [[u, [x,y]]] → konum
function yol(kf, u) {
  if (u <= kf[0][0]) return kf[0][1];
  for (let i = 0; i < kf.length - 1; i++) if (u < kf[i + 1][0]) return lerp2(kf[i][1], kf[i + 1][1], ioCubic((u - kf[i][0]) / (kf[i + 1][0] - kf[i][0])));
  return kf[kf.length - 1][1];
}
function defterSahne(ctx, s, o) {
  B.masaAhsap(ctx);
  ctx.save(); ctx.translate(SAYFA_X, SAYFA_Y); ctx.rotate(SAYFA_R);
  B.defterSayfa(ctx, o);
  if (o.kalem) { B.kalemEl(ctx, o.kalem[0], o.kalem[1] - (o.kalkik || 0), 1.0); }
  ctx.restore();
  O.sicakIsik(ctx, 900, 200, 900, 0.1, '#ffe0b0');
}
const sayfaEkran = (px, py) => [SAYFA_X + px * Math.cos(SAYFA_R) - py * Math.sin(SAYFA_R), SAYFA_Y + px * Math.sin(SAYFA_R) + py * Math.cos(SAYFA_R)];

// 1 — defter yakın; kalem ilk isimlere tik atar
S[1] = (ctx, s) => {
  const [cx, cy] = sayfaEkran(430, 360);
  O.kamera(ctx, s, { x: cx, y: cy, z: 1.18 }, { x: cx + 10, y: cy + 30, z: 1.24 }, { ease: yumusak, el: 0.6 });
  const u = s.u;
  let tk = 0, kalem;
  const t0 = 0.25, t1 = 0.95;
  if (u < t0) kalem = lerp2([B.SAYFA.tikX + 90, B.satirY(0) - 80], tikNoktasi(0, 0), ioCubic(u / t0));
  else if (u < t0 + 0.28) { tk = (u - t0) / 0.28; kalem = tikNoktasi(0, tk); }
  else if (u < t1) { tk = 1; kalem = lerp2(tikNoktasi(0, 1), tikNoktasi(1, 0), ioCubic((u - t0 - 0.28) / (t1 - t0 - 0.28))); }
  else if (u < t1 + 0.28) { tk = 1 + (u - t1) / 0.28; kalem = tikNoktasi(1, tk - 1); }
  else { tk = 2; kalem = lerp2(tikNoktasi(1, 1), tikNoktasi(2, 0), ioCubic(kis((u - t1 - 0.28) / 0.6))); }
  const kalkik = (u > t0 + 0.28 && u < t1) || u > t1 + 0.28 ? 14 : 0;
  defterSahne(ctx, s, { tik: tk, kalem, kalkik });
};

// 2 — kamera sekiz ismin üzerinden aşağı kayar
S[2] = (ctx, s) => {
  const a = sayfaEkran(410, B.satirY(0) - 40), b = sayfaEkran(410, B.satirY(7) - 20);
  O.kamera(ctx, s, { x: a[0], y: a[1], z: 1.3 }, { x: b[0], y: b[1], z: 1.3 }, { ease: ioCubic, bas: 0.15, son: s.d - 0.2, el: 0.4 });
  defterSahne(ctx, s, { tik: 2 });
};

// 3 — sınıf geniş: yedi çocuk, Baran'ın yanında boş sıra
S[3] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 650, y: 880, z: 1.1 }, { ease: yumusak, el: 0.6 });
  B.sinif2(ctx, s, { hepsi: { ifade: { gulus: 0.3 } }, poz: {
    BARAN: { bakis: [0, 0.9], egim: 0.1, ifade: { kas: -0.3 } },
    ZEHRA: { ifade: { gulus: 0.7, yanak: 0.15 } },
  } });
};

// Elif tahtanın önünde / yakın — yoklama defterini okur
function elifOkur(ctx, s, o) {
  const bak = o.bak == null ? 1 : o.bak;
  O.kisi(ctx, 'ELIF', o.x, o.basY, o.sc, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [lerp(0, 0.05, bak), lerp(-0.05, 0.75, bak)], egim: 0.04 * bak, don: o.don || 0, ifade: o.ifade || { gulus: 0.4 },
    kolL: o.kol || [-8, -130], kolR: o.kol || [-8, -130], onEl: B.defterTut({ dy: 30 }) });
}

// 4 — "Zehra Demir?"
S[4] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 960, z: 1.0 }, { x: 560, y: 930, z: 1.05 });
  SS.onDuvar(ctx, s.t, { yazi: 'Günaydın!', tarih: '4 Kasım 2025', masa: false });
  elifOkur(ctx, s, { x: 600, basY: 800, sc: 1.2, bak: 1 - kis((s.u - 1.4) / 0.3), ifade: { gulus: 0.5 } });
};

// 5 — Zehra parmak kaldırır
S[5] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.06 }, { ease: yumusak });
  ctx.drawImage(B.arkaB(), -200, -250, W * 1.6, H * 1.3);
  const k = cikis(kis((s.u - 0.05) / 0.3));
  O.kisi(ctx, 'ZEHRA', 540, 900, 1.7, { t: s.t, goz: s.goz('ZEHRA'), agiz: s.agiz('ZEHRA'), bakis: [0, -0.1], ifade: { gulus: 0.85, yanak: 0.2, kasKalk: 0.2 }, kolL: [lerp(7, 168, k), lerp(3, 4, k) + Math.sin(s.t * 6) * 4 * k], kolR: 'yan' });
  M.sira(ctx, 540, 1600, 1300, 1.0);
};

// 6 — "Baran Yıldız?"
S[6] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 940, z: 1.0 }, { x: 540, y: 920, z: 1.05 });
  ctx.drawImage(B.onB2(), -300, -250, W * 1.5, H * 1.3);
  elifOkur(ctx, s, { x: 560, basY: 780, sc: 1.5, bak: 1 - kis((s.u - 0.15) / 0.25) * (1 - kis((s.u - 1.3) / 0.3)), ifade: { gulus: 0.45 } });
};

// 7 — Baran başını kaldırmadan: "Burada."
S[7] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 950, z: 1.0 }, { x: 540, y: 935, z: 1.05 });
  ctx.drawImage(B.arkaB(), -560, -220, W * 1.6, H * 1.3);
  O.kisi(ctx, 'BARAN', 440, 860, 1.75, { t: s.t, goz: s.goz('BARAN', 0.75), agiz: s.agiz('BARAN', 0.7), bakis: [0.05, 0.95], egim: 0.08, ifade: { kas: -0.45 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 440, 1560, 1000, 1.0);
  // yandaki boş sıra
  isik(ctx, 1080, 1500, 420, '#b8d4f0', 0.22);
  M.sira(ctx, 1220, 1540, 620, 1.0);
};

// 8 — defter: kalem son satırda durur — "Dilan Yıldız"
S[8] = (ctx, s) => {
  const a = sayfaEkran(410, B.satirY(6)), b = sayfaEkran(400, B.satirY(7) + 30);
  O.kamera(ctx, s, { x: a[0], y: a[1], z: 1.3 }, { x: b[0], y: b[1], z: 1.65 }, { ease: yumusak, el: 0.4 });
  const k = ioCubic(kis((s.u - 0.1) / 0.9));
  const kalem = lerp2([B.SAYFA.tikX + 40, B.satirY(6) - 30], tikNoktasi(7, 0), k);
  const titre = s.u > 1.0 ? Math.sin(s.t * 31) * 1.5 : 0;
  defterSahne(ctx, s, { tik: 7, kalem: [kalem[0] + titre, kalem[1]], kalkik: 10, vurgu: 7, vurguG: kis((s.u - 1.0) / 0.6), buz: 0.4 * kis((s.u - 1.6) / 1.6) });
};

// 9 — Elif tereddütle: "Dilan... Yıldız?"
S[9] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 880, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(B.onB2(), -300, -250, W * 1.5, H * 1.3);
  const bak = 1 - kis((s.u - 1.3) / 0.4);
  O.kisi(ctx, 'ELIF', 540, 820, 1.85, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [0.05 * bak, lerp(0, 0.7, bak)], egim: 0.03 * bak, ifade: { kasKalk: 0.45, kas: -0.2, gulus: 0.05 }, kolL: [-2, -30], kolR: [-2, -30], onEl: B.defterTut({ dy: 30 }) });
};

// 10 — bütün sınıf başını eğer; yalnız saat
S[10] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 600, y: 820, z: 1.12 }, { ease: yumusak, el: 0.4 });
  const e = yumusak(kis((s.u - 0.1) / 1.0));
  B.sinif2(ctx, s, { agiz: false, soguk: 0.3, hepsi: { bakis: [0, lerp(0, 0.95, e)], egim: 0.12 * e, ifade: { kas: -0.4 } }, poz: {
    BARAN: { bakis: [lerp(0, 0.9, e), 0.15], don: 0.45 * e, egim: 0, ifade: { kas: -0.7, yas: 0.2 * e } },
    ZEHRA: { goz: lerp(1, 0.6, e) },
  } });
  O.karartma(ctx, 0.1 * e);
};

// 11 — boş sıra yakın, kırağı kaplar — "Burada." (fısıltı)
S[11] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 1020, z: 1.2 }, { ease: yumusak, el: 0.3 });
  ctx.drawImage(B.arkaB(), -900, -500, W * 1.9, H * 1.4);
  O.karartma(ctx, 0.1);
  B.sandalye(ctx, 540, 1060, 1.6);
  const g = cikis(kis((s.u - 0.15) / 1.6));
  B.sira3(ctx, 540, 2000, 440, 2.3, { kiragi: g, seed: 13 });
  // soğuk nefes buharı (fısıltı anında)
  const f = s.u - 1.6;
  if (f > 0) for (let i = 0; i < 4; i++) {
    const ff = kis((f - i * 0.15) / 1.6); if (ff <= 0 || ff >= 1) continue;
    const mx = 540 + (i - 1.5) * 60 + ff * 40, my = 930 - ff * 300, mr = 70 + ff * 150;
    ctx.fillStyle = radyalGrad(ctx, mx, my, 0, mr, [[0, `rgba(235,242,252,${0.22 * Math.sin(ff * Math.PI)})`], [1, 'rgba(235,242,252,0)']]); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
  }
  O.gece(ctx, 0.12 + 0.12 * g, '#7a98c8');
  isik(ctx, 560, 880, 700, '#cfe2ff', 0.12 + 0.1 * g);
};

// 12 — Elif korkmuş: "Kim... kim söyledi onu?"
S[12] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.04 }, { x: 540, y: 880, z: 1.1 }, { ease: cikis, sars: s.u < 0.3 ? 3 : 0 });
  ctx.drawImage(B.onB2(), -300, -250, W * 1.5, H * 1.3);
  O.kisi(ctx, 'ELIF', 540, 820, 1.85, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), bakis: [0.55 + Math.sin(s.t * 2.5) * 0.15, 0.05], don: 0.15, ifade: { korku: 0.75, kas: -0.6 }, kolL: [-2, -34], kolR: [-2, -34], onEl: B.defterTut({ dy: 10, rot: -0.12 }) });
  O.gece(ctx, 0.1, '#7a98c8');
};

// 13 — Zehra önüne bakarak fısıldar
S[13] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 940, z: 1.04 }, { x: 540, y: 920, z: 1.1 }, { ease: yumusak });
  ctx.drawImage(B.arkaB(), -200, -250, W * 1.6, H * 1.3);
  O.kisi(ctx, 'ZEHRA', 540, 900, 1.7, { t: s.t, goz: s.goz('ZEHRA', 0.8), agiz: s.agiz('ZEHRA', 0.7), bakis: [0.1, 0.9], egim: 0.1, ifade: { korku: 0.35, kas: -0.6 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 540, 1600, 1300, 1.0);
  O.gece(ctx, 0.1, '#7a98c8');
};

// 14 — Baran boş sıraya bakar, gözleri dolu
S[14] = (ctx, s) => {
  O.kamera(ctx, s, { x: 520, y: 930, z: 1.04 }, { x: 500, y: 900, z: 1.12 }, { ease: yumusak });
  ctx.drawImage(B.arkaB(), -560, -220, W * 1.6, H * 1.3);
  O.kisi(ctx, 'BARAN', 420, 860, 1.7, { t: s.t, goz: s.goz('BARAN', 0.85), bakis: [0.9, 0.2], don: 0.45, ifade: { yas: 0.85 * kis((s.u - 0.2) / 1.2), kas: -0.85 }, kolL: 'yan', kolR: 'yan' });
  M.sira(ctx, 420, 1560, 900, 1.0);
  isik(ctx, 1100, 1450, 460, '#b8d4f0', 0.3);
  M.sira(ctx, 1200, 1540, 620, 1.0);
  B.bosSiraKiragi(ctx, 1200, 1540, 620, 1.0, 0.9, 17);
  O.gece(ctx, 0.1, '#7a98c8');
};

// ---------- teneffüs ----------
// 15 — zil; boş sınıf, Elif arka sıradaki boş sıraya yürür
S[15] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1000, z: 1.0 }, { x: 700, y: 980, z: 1.1 }, { ease: yumusak, el: 0.6 });
  SS.arkaDuvar(ctx, s.t, {});
  [170, 410, 650].forEach((x) => B.sira3(ctx, x, 1560, 230, 0.72));
  isik(ctx, 890, 1300, 360, '#b8d4f0', 0.25);
  B.sira3(ctx, 890, 1560, 230, 0.72, { kiragi: 0.85, seed: 21 });
  const k = kis((s.u - 0.2) / (s.d - 0.4));
  const ayak = lerp(2080, 1700, yumusak(k)), sc = lerp(1.3, 0.92, yumusak(k)), x = lerp(470, 740, yumusak(k));
  O.kisi(ctx, 'ELIF', x, ayak - 860 * sc, sc, { t: s.t, yon: 'arka', yuru: k < 0.97 ? s.t * 7 : null, kolL: [8 + Math.sin(s.t * 7) * 10, -10], kolR: [8 - Math.sin(s.t * 7) * 10, -10] });
  for (const [x2, y2] of [[-40, 2050], [1120, 2050]]) B.sira3(ctx, x2, y2, 240, 1.05);
  // zil anında kapıdan koşarak çıkan çocukların gölgeleri
  const f = s.u - 0.3;
  if (f > 0 && f < 1.2) { ctx.fillStyle = `rgba(30,22,16,${0.25 * (1 - f / 1.2)})`; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-60 + f * 300 - i * 120, 1700 + i * 30, 60, 160, 0.3, 0, 7); ctx.fill(); } }
};

// 16 — sıranın kırağısında el izi ve "ÜŞÜYORUM"
const kiragiYazi = () => O.onbellek('b02_kiragiYazi', (c) => {
  // kırağı katmanı (sonra delinir)
  c.fillStyle = 'rgba(214,230,246,0.86)'; c.fillRect(0, 0, W, H);
  const r = tohum(5);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 160; i++) { c.beginPath(); c.ellipse(r() * W, r() * H, 20 + r() * 70, 10 + r() * 40, r() * 3, 0, 7); c.fill(); }
  B.kiragi(c, 0, 0, W, H, 1, 33, { n: 120, boy: 90, lw: 3, yaricap: 3000 });
  // parmakla yazılmış yazı ve küçük el izi: kırağıyı sil (dönüşümlü şekiller ayrı maskede çizilir)
  const mk = C.createCanvas(W, H), mc = mk.getContext('2d');
  { const c = mc;
  c.save(); c.translate(540, 900); c.rotate(-0.06);
  c.font = '210px ElYazisi'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 26; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,0.92)'; c.fillStyle = 'rgba(0,0,0,0.92)';
  c.strokeText('ÜŞÜYORUM', 0, 0); c.fillText('ÜŞÜYORUM', 0, 0);
  c.restore();
  c.save(); c.translate(780, 1330); c.rotate(0.35); c.fillStyle = 'rgba(0,0,0,0.85)';
  c.beginPath(); c.ellipse(0, 0, 62, 74, 0, 0, 7); c.fill();
  [[-50, -86, 15, 44, -0.35], [-20, -112, 14, 52, -0.12], [12, -116, 14, 54, 0.05], [42, -100, 13, 46, 0.25], [70, -20, 13, 40, 0.95]].forEach(([x, y, rx, ry, a]) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); });
  c.restore(); }
  c.globalCompositeOperation = 'destination-out'; c.drawImage(mk, 0, 0);
  c.globalCompositeOperation = 'source-over';
}, W, H);
function masaKiragi(ctx, s) {
  B.masaAhsap(ctx, '#a07048', 12);
  // ıslak iz: yazı ve el izi koyu
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.06);
  ctx.font = '210px ElYazisi'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 26; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(60,36,20,0.35)'; ctx.strokeText('ÜŞÜYORUM', 0, 0);
  ctx.restore();
  ctx.save(); ctx.translate(780, 1330); ctx.rotate(0.35); ctx.fillStyle = 'rgba(60,36,20,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 62, 74, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.drawImage(kiragiYazi(), 0, 0);
  // masanın arka kenarı
  ctx.fillStyle = '#2a2622'; ctx.fillRect(-600, -600, W + 1200, 690);
  sekil(ctx, yuvarlakDik(-600, 70, W + 1200, 26, 6), '#7a5236', { lw: 4 });
  // parıltılar
  const r = tohum(91);
  for (let i = 0; i < 18; i++) { const x = r() * W, y = 150 + r() * 1700, f = 0.5 + 0.5 * Math.sin(s.t * (2 + r() * 3) + i); if (f < 0.7) continue; isik(ctx, x, y, 26, '#ffffff', (f - 0.7) * 2); }
  O.gece(ctx, 0.12, '#7a98c8');
}
S[16] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 560, y: 960, z: 1.12 }, { ease: yumusak, el: 0.5 });
  masaKiragi(ctx, s);
};

// 17 — Elif'in eli yazıya uzanır — "Silmeyin öğretmenim!"
S[17] = (ctx, s) => {
  const bag = s.u > 0.55 ? 1 : 0, sars = bag ? Math.exp(-(s.u - 0.55) * 8) * 5 : 0;
  O.kamera(ctx, s, { x: 560, y: 980, z: 1.12 }, { x: 560, y: 1000, z: 1.14 }, { sars });
  masaKiragi(ctx, s);
  const uz = yumusak(kis(s.u / 0.6)), geri = cikis(kis((s.u - 0.6) / 0.25));
  const hx = lerp(760, 620, uz) + geri * 40, hy = lerp(2400, 1380, uz) + geri * 220;
  O.el(ctx, hx, hy, 2.1, 0.12, B.TEN.elif, B.KOL.elif);
};

// 18 — Elif döner: "Bunu sen mi yazdın Baran?"
S[18] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 900, z: 1.05 });
  ctx.drawImage(B.arkaB(), -700, -260, W * 1.75, H * 1.3);
  const d = ioCubic(kis((s.u - 0.02) / 0.45));
  O.kisi(ctx, 'ELIF', 560, 840, 1.75, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), don: lerp(0.6, -0.25, d), bakis: [lerp(0.8, -0.7, d), 0.05], ifade: { kasKalk: 0.45, gulus: 0.12 }, kolL: 'yan', kolR: 'yan' });
};

// ---------- sınıf kapısı ----------
function kapiSahne(ctx, s) {
  ctx.fillStyle = '#ece0c4'; ctx.fillRect(-600, -600, 2300, 3200);
  M.duvar(ctx, -600, -600, 2300, 1900, '#ece0c4', { lekeli: true });
  ctx.fillStyle = '#8fae9a'; ctx.fillRect(-600, 1180, 2300, 560); ctx.fillStyle = '#6d8d78'; ctx.fillRect(-600, 1170, 2300, 18);
  M.zemin(ctx, -600, 1720, 2300, 900, '#8a6544');
  // koridor
  const x0 = 300, x1 = 780, y0 = 500, y1 = 1720;
  ctx.fillStyle = '#9c8f76'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = dogrusalGrad(ctx, 0, y0, 0, y1, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0.05)']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = '#6e5a44'; ctx.fillRect(x0, 1600, x1 - x0, 120);
  sekil(ctx, yuvarlakDik(x0 + 200, y0 + 180, 200, 260, 4), '#c9d6e2', { lw: 4 });
  isik(ctx, x0 + 300, y0 + 320, 300, '#e8f0ff', 0.25);
  // kasa + açık kanat
  sekil(ctx, cokgen([[x0 - 40, y1], [x0 - 40, y0 - 40], [x1 + 40, y0 - 40], [x1 + 40, y1], [x1, y1], [x1, y0], [x0, y0], [x0, y1]]), '#6b4a32', { lw: 5 });
  sekil(ctx, cokgen([[x1 + 40, y0 - 20], [x1 + 210, y0 + 40], [x1 + 210, y1 + 40], [x1 + 40, y1]]), '#7a5236', { lw: 5 });
}
const kapiB = () => O.onbellek('b02_kapiB', (c) => kapiSahne(c, { t: 2 }), W, H, 12);

// 19 — Baran sınıf kapısında, tam boy: "Ablam yazdı. Her kış yazar."
S[19] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1060, z: 1.0 }, { x: 540, y: 1020, z: 1.06 }, { ease: yumusak });
  kapiSahne(ctx, s);
  const sc = 1.1;
  O.kisi(ctx, 'BARAN', 540, 1720 - 594 * sc, sc, { t: s.t, goz: s.goz('BARAN'), agiz: s.agiz('BARAN'), bakis: [0.45, 0.05], don: 0.2, ifade: { kas: -0.4 }, kolL: 'yan', kolR: [12, -30] });
};

// 20 — Baran yakın: "Kar yaklaşınca / sınıfa geri gelir."
S[20] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 880, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(kapiB(), -500, -500, W * 1.9, H * 1.5);
  O.kisi(ctx, 'BARAN', 540, 860, 1.8, { t: s.t, goz: s.goz('BARAN'), agiz: s.agiz('BARAN'), bakis: [0.55, 0.15], don: 0.2, ifade: { kas: -0.55, yas: 0.25 }, kolL: 'yan', kolR: 'yan' });
};

// 21 — Elif yakın, şefkatli
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 920, z: 1.0 }, { x: 540, y: 890, z: 1.07 }, { ease: yumusak });
  ctx.drawImage(B.arkaB(), -700, -260, W * 1.75, H * 1.3);
  O.kisi(ctx, 'ELIF', 560, 840, 1.85, { t: s.t, goz: s.goz('ELIF'), agiz: s.agiz('ELIF'), don: -0.2, bakis: [-0.65, 0.05], egim: -0.04, ifade: { gulus: 0.1, kas: -0.55 }, kolL: 'yan', kolR: 'yan' });
};

// ---------- kurşuni gök + bulut ----------
function gokKursun(ctx, x, y, w, h, t, o = {}) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#5f6670'], [0.55, '#8d9198'], [1, '#b5b2aa']]); ctx.fillRect(x, y, w, h);
  const r = tohum(o.seed || 14);
  for (let i = 0; i < 9; i++) {
    const bx = x + ((r() * w + t * (8 + r() * 10)) % (w + 600)) - 300, by = y + h * (0.06 + r() * 0.42), bw = 420 + r() * 520;
    ctx.fillStyle = rgba(r() < 0.5 ? '#4a505a' : '#6e737c', 0.35 + r() * 0.25);
    ctx.fill(egri([[bx - bw / 2, by], [bx - bw / 4, by - 40 - r() * 50], [bx + bw / 8, by - 70], [bx + bw / 2, by - 14], [bx + bw / 2 - 20, by + 30], [bx - bw / 2 + 30, by + 30]]));
  }
}
// dağın üstüne inen bulutlar (bulanık doku)
const bulutDoku = () => O.onbellek('b02_bulut', (c, w, h) => {
  const r = tohum(71);
  for (let i = 0; i < 40; i++) { c.fillStyle = rgba(r() < 0.5 ? '#3c414b' : '#555a64', 0.55 + r() * 0.3); c.beginPath(); c.ellipse(120 + r() * (w - 240), 120 + r() * (h - 240), 90 + r() * 160, 60 + r() * 90, 0, 0, 7); c.fill(); }
}, 1400, 700, 22);

// 22 — Baran pencereden dağa bakar: "Kaybolmadı. Çağrıldı."
S[22] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 900, z: 1.08 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#ece0c4'; ctx.fillRect(-400, -400, 1900, 2800);
  M.duvar(ctx, -400, -400, 1900, 1900, '#ece0c4', { lekeli: true });
  ctx.fillStyle = '#8fae9a'; ctx.fillRect(-400, 1240, 1900, 500); ctx.fillStyle = '#6d8d78'; ctx.fillRect(-400, 1230, 1900, 18);
  M.zemin(ctx, -400, 1700, 1900, 900, '#8a6544');
  M.pencere(ctx, 140, 200, 800, 960, (c, x, y, w, h) => {
    gokKursun(c, x, y, w, h, s.t);
    M.dag(c, x + w * 0.5, y + h * 0.9, w * 0.62, h * 0.72);
    c.save(); c.globalAlpha = 0.85; c.drawImage(bulutDoku(), x - 300 + s.t * 6, y + h * 0.02 + s.u * 18, w + 600, h * 0.4); c.restore();
    c.fillStyle = '#a48e6c'; c.fillRect(x, y + h * 0.88, w, h * 0.2);
    M.tasEv(c, x + 40, y + h * 0.95, 200, 130, { duman: false }); M.tasEv(c, x + w - 260, y + h * 0.96, 220, 140, { duman: false, kapi: false });
  }, { bugu: 0.3 });
  M.perde(ctx, 60, 180, 150, 1020, '#d9c27a', 0.7, 1, s.t);
  M.perde(ctx, 870, 180, 150, 1020, '#d9c27a', 0.7, -1, s.t);
  O.kisi(ctx, 'BARAN', 540, 1730 - 594 * 1.4, 1.4, { t: s.t, yon: 'arka', kolL: 'yan', kolR: [20, -20] });
  isik(ctx, 540, 700, 700, '#c8d4e0', 0.12);
};

module.exports = S;
module.exports._yardim = { gokKursun, bulutDoku, kapiB, masaKiragi, defterSahne, sayfaEkran, tikNoktasi };
