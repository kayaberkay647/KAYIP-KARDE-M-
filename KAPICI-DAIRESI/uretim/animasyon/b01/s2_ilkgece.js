// KAPICI DAİRESİ 1. Bölüm — Çekim 13–21: ilk gece
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('./ortak1');
const Y = require('./yardim');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const TEN = Kr.K.DEFNE.ten;

// gece salonu (bulanık arka plan)
const salonGeceB = () => O.onbellek('b01_salonGeceB', (c) => B.salon(c, { t: 0, gece: true }), W, H, 9);
const mutfakGeceB = () => O.onbellek('b01_mutfakGeceB', (c) => { c.translate(-520, -60); B.mutfak(c, { t: 0, gece: true, kova: 'bos' }); }, W, H, 8);

// 13 — Daire 9: koliler, Defne kanepede tabletiyle uyuyakalmış
S[13] = (ctx, s) => {
  O.kamera(ctx, s, { x: 620, y: 1160, z: 1.05 }, { x: 900, y: 1180, z: 1.55 }, { ease: yumusak });
  B.salon(ctx, { t: s.t, gece: true, onPlan: (c) => {
    Y.oturan(c, 'DEFNE_GECE', 960, 1330, 1500, 0.6, { t: s.t, goz: 0, egim: 0.32, don: 0.3, ifade: { uyku: 1 }, kolL: [-8, -40], kolR: [-4, -50],
      kucak: (cc, x, y, ss) => { sekil(cc, yuvarlakDik(x - 90 * ss, y - 60 * ss, 180 * ss, 120 * ss, 10 * ss), '#2a2a30', { lw: 4 }); sekil(cc, yuvarlakDik(x - 78 * ss, y - 50 * ss, 156 * ss, 100 * ss, 6 * ss), '#7fa0d8', { lw: 2 }); } });
    // yerde açık koli, dağınık çizimler
    B.koli(c, 520, 1720, 220, 120, '');
    for (let i = 0; i < 4; i++) { c.save(); c.translate(420 + i * 70, 1760 + (i % 2) * 30); c.rotate(-0.3 + i * 0.25); sekil(c, yuvarlakDik(-50, -36, 100, 72, 2), '#f6f2ea', { lw: 3 }); cizgi(c, [[-30, 0], [0, -14], [30, 10]], 3, '#5a6a9a', true); c.restore(); }
  } });
  isik(ctx, 960, 1330, 260, '#9fb8ff', 0.25); // tablet ışığı
};

// 14 — Mutfakta ağzı bağlı çöp torbası. Duvar saati 23.00
S[14] = (ctx, s) => {
  O.kamera(ctx, s, { x: 800, y: 1520, z: 1.55 }, { x: 760, y: 360, z: 1.6 }, { ease: ioCubic, bas: 0.5, son: 1.8 });
  const dk = s.u < 1.95 ? 59 : 0, sa = s.u < 1.95 ? 22 : 23;
  B.mutfak(ctx, { t: s.t, gece: true, kova: 'bos', torbaYerde: true, saat: [sa, dk] });
  isik(ctx, 760, 220, 300, '#9fb4e8', 0.12);
};

// --- pencereden aşağı: sokak ve bodrum penceresinin ışığı ---
function sokakUstten(ctx, t, yan, golge) {
  ctx.fillStyle = '#23242c'; ctx.fillRect(-400, -400, 1900, 2800);
  // kaldırım (solda, binanın dibi)
  ctx.fillStyle = '#4a4a52'; ctx.fillRect(-400, -400, 760, 2800);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let y = -400; y < 2400; y += 110) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(360, y); ctx.stroke(); } for (let x = -360; x < 360; x += 110) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 2400); ctx.stroke(); }
  ctx.fillStyle = '#6a6a72'; ctx.fillRect(360, -400, 26, 2800); // bordür
  // bina duvarının dibi (en solda, dik)
  ctx.fillStyle = '#5a5446'; ctx.fillRect(-400, -400, 330, 2800);
  // bodrum penceresinin ızgarası (kaldırımda); ışık yanınca turuncu parlar
  const gx = -60, gy = 880, gw = 250, gh = 320;
  ctx.fillStyle = '#0c0c10'; ctx.fillRect(gx, gy, gw, gh);
  if (yan > 0) {
    isik(ctx, gx + gw / 2, gy + gh / 2, 560, '#ff9a3a', 0.4 * yan);
    ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
    ctx.fillStyle = dogrusalGrad(ctx, gx, 0, gx + gw, 0, [[0, rgba('#ffc060', 0.95 * yan)], [1, rgba('#ff8a2a', 0.85 * yan)]]); ctx.fillRect(gx, gy, gw, gh);
    if (golge != null) { const sy = lerp(gy - 160, gy + gh + 60, golge); ctx.fillStyle = `rgba(24,10,4,${0.88 * yan})`; ctx.beginPath(); ctx.ellipse(gx + gw * 0.45, sy + 60, gw * 0.42, 110, 0.2, 0, 7); ctx.fill(); ctx.fillRect(gx + gw * 0.3, sy - 200, gw * 0.3, 200); }
    ctx.restore();
  }
  for (let i = 1; i < 8; i++) cizgi(ctx, [[gx + i * gw / 8, gy], [gx + i * gw / 8, gy + gh]], 9, '#22232a');
  for (const yy of [gy + gh / 3, gy + gh * 2 / 3]) cizgi(ctx, [[gx, yy], [gx + gw, yy]], 9, '#22232a');
  sekil(ctx, yuvarlakDik(gx - 8, gy - 8, gw + 16, gh + 16, 4), 'rgba(0,0,0,0)', { lw: 14, kontur: '#3a3b42' });
  // park etmiş araba (üstten)
  sekil(ctx, yuvarlakDik(520, 700, 300, 620, 110), '#5a2a2e', { lw: 5, golge: (c) => { c.fillStyle = '#1a1e2a'; c.fill(yuvarlakDik(560, 840, 220, 160, 30)); c.fill(yuvarlakDik(560, 1080, 220, 120, 30)); } });
  // sokak lambası ışık dairesi
  isik(ctx, 900, 1700, 500, '#ffcf7a', 0.25);
  // yaprak
  const r = tohum(4); for (let i = 0; i < 14; i++) { ctx.fillStyle = ['#a8553a', '#d9a033', '#8a6a3a'][i % 3]; ctx.beginPath(); ctx.ellipse(-60 + r() * 1100, r() * 2000, 18, 9, r() * 3, 0, 7); ctx.fill(); }
}
// 15 — Pencereden aşağı: bodrum penceresinin ışığı yanar
S[15] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 520, y: 1000, z: 1.12 }, { el: 0.5 });
  const u = s.u, yan = u < 0.15 ? 0 : u < 0.19 ? 1 : u < 0.23 ? 0.3 : 1;
  ctx.save(); ctx.translate(540, 960); ctx.scale(0.9, 0.9); ctx.translate(-330, -1000);
  sokakUstten(ctx, s.t, yan, u > 1.2 && u < 3.2 ? (u - 1.2) / 2.0 : null);
  ctx.restore();
  O.gece(ctx, 0.5, '#2a3a6e');
  // pencere çerçevesi (içeriden)
  ctx.fillStyle = '#141826'; ctx.fillRect(-200, -200, 260, 2400); ctx.fillRect(1020, -200, 300, 2400); ctx.fillRect(-200, -200, 1600, 150); ctx.fillRect(-200, 1780, 1600, 400);
  sekil(ctx, yuvarlakDik(40, -60, 1000, 1860, 6), 'rgba(0,0,0,0)', { lw: 26, kontur: '#3a4054' });
  cizgi(ctx, [[540, -60], [540, 1800]], 28, '#3a4054'); cizgi(ctx, [[40, 560], [1040, 560]], 28, '#3a4054');
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(150,170,220,0.06)'; ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(420, 0); ctx.lineTo(160, 1800); ctx.lineTo(60, 1800); ctx.fill(); ctx.restore();
};

// 16 — Karanlık daire, Defne gözlerini açar. Telefonda 03.04
S[16] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.06 });
  ctx.drawImage(salonGeceB(), 0, 0);
  const ac = kis((s.u - 0.35) / 0.25);
  O.kisi(ctx, 'DEFNE_GECE', 600, 820, 1.35, { t: s.t, goz: ac * s.goz('DEFNE'), egim: lerp(0.25, 0.08, ac), don: 0.15, bakis: [-0.3, 0.6], ifade: { korku: 0.25 * ac, kasKalk: 0.5 * ac }, bacak: false, kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.7, '#2a3a6e'); O.karartma(ctx, 0.15);
  Y.telefonluEl(ctx, 330, 1560, 0.62, -0.12, '03:04', 'Cumartesi, 1 Kasım', { kol: '#6a5530', ten: karis(TEN, '#3a4a78', 0.3) });
  isik(ctx, 520, 820, 420, '#9fb8ff', 0.2 * (0.5 + 0.5 * ac));
};

// --- kapı deliği: ıslak merdiven ---
function delik(ctx, s, o) {
  const sal = [Math.sin(s.t * 1.3) * 6, Math.cos(s.t * 1.1) * 5];
  B.kapiDeligi(ctx, (c) => B.karsiSahanlik(c, { t: s.t, ...o }), { x: 540 + sal[0], y: 900 + sal[1] });
}
// 17 — Kapı deliğinden: merdiven ıslak ve parlak, kimse yok
S[17] = (ctx, s) => {
  delik(ctx, s, { isik: 1, islak: 1, izler: 0 });
  // damlalar (kapı deliği dışında, mercek önünde değil) — ses yeterli
};
// 18 — Işık "tık" diye söner; tekrar yanar: ıslak terlik izleri kapısına kadar gelir
S[18] = (ctx, s) => {
  const u = s.u;
  let g = 1; if (u >= 0.2 && u < 0.75) g = 0; else if (u >= 0.75 && u < 0.79) g = 1; else if (u >= 0.79 && u < 0.83) g = 0.2;
  delik(ctx, s, { isik: g, islak: 1, izler: u >= 0.75 ? 1 : 0 });
};

// 19 — Defne geri çekilir, zincir takılı. Petek tıkırdar; Defne eliyle peteğe dokunur
S[19] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1080, z: 1.0 }, { x: 460, y: 1120, z: 1.12 });
  const geri = cikis(kis(s.u / 0.6)), x = lerp(640, 420, geri), zy = 1640, sc = 0.84;
  const dok = cikis(kis((s.u - 0.7) / 0.5));
  const T = Y.yerel('DEFNE_GECE', x, zy, sc, 170, 1190);
  const ik = Y.kolIK('kadin', -1, T);
  B.kapiIc(ctx, { t: s.t, gece: true, zincir: 'takili', petekSicak: 1, onPlan: (c) => {
    Y.ayakta(c, 'DEFNE_GECE', x, zy, sc, { t: s.t, goz: s.goz('DEFNE'), bakis: [lerp(0.6, -0.6, dok), lerp(-0.1, 0.5, dok)], don: lerp(0.2, -0.2, dok), yuru: geri < 1 ? s.t * 8 : null,
      ifade: { korku: 0.3, kasKalk: 0.5 }, kolL: [lerp(7, ik[0], dok), lerp(3, ik[1], dok)], kolR: 'yan' });
  } });
  isik(ctx, 700, 600, 700, '#9fb4e8', 0.1);
};

// 20 — Defne yakın, şaşkın. Mutfakta kombinin ekranı kapalı
S[20] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 600, y: 900, z: 1.08 }, { ease: yumusak });
  ctx.drawImage(mutfakGeceB(), 0, 0);
  // kombi ekranı: kapalı (net, vurgulu)
  sekil(ctx, yuvarlakDik(730, 520, 100, 46, 6), '#1a1e24', { lw: 3 }); isik(ctx, 780, 543, 120, '#9fb4e8', 0.12);
  O.kisi(ctx, 'DEFNE_GECE', 330, 1020, 1.4, { t: s.t, goz: s.goz('DEFNE'), bakis: [0.75, -0.35], don: 0.3, ifade: { kasKalk: 0.7, kas: 0.2, korku: 0.15 }, bacak: false, kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.55, '#2a3a6e');
  isik(ctx, 760, 300, 600, '#9fb4e8', 0.08);
};

// 21 — Bodrum: kazanın ateş kapağı açılır, kürek kömür atar (sadece el ve kürek)
S[21] = (ctx, s) => {
  O.kamera(ctx, s, { x: 430, y: 1180, z: 1.35 }, { x: 410, y: 1160, z: 1.45 }, { sars: 0 });
  const u = s.u, kap = cikis(kis(u / 0.32));
  const at = ioCubic(kis((u - 0.12) / 0.5)), geri = ioCubic(kis((u - 0.95) / 0.7));
  const hx = lerp(lerp(880, 690, at), 900, geri), hy = lerp(lerp(1800, 1530, at), 1820, geri);
  const rot = lerp(lerp(2.3, 2.5, at), 2.3, geri);
  B.kazanDairesi(ctx, { t: s.t, kapak: kap, onPlan: (c) => {
    B.kurek(c, hx, hy, 0.62, rot, { komur: u < 0.62 });
    O.el(c, hx, hy, 0.5, rot + Math.PI, Kr.K.RIZA.ten, Kr.K.RIZA.ust.ic);
  } });
  Y.kivilcim(ctx, 410, 1150, u, 0.62, 24);
};

module.exports = S;
