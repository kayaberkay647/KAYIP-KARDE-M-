/* KAYNANAMIN MUSKASI — 1. Bölüm: "Kına Gecesi Saçımı Kim Kesti?"  (2. kurgu, ~2,5 dk)
   Kural: duyulan her replik ekranda konuşan karakterin ağzından çıkar (dudak senkronu). İstisna: kapı arkası, karanlık siluet.
   Kamera anahtar kareleri replik zamanlarına bağlıdır: 'L07' = replik başı, 'L07$' = bitişi, 'son' = çekim sonu.
   Süreler replik kayıtlarından otomatik hesaplanır (ana.js → zamanKur). */
'use strict';
const Z = 'ZEYNEP', N = 'NERMIN', S = 'SELIN';
const MISAFIR = [0, 1, 2, 3, 4, 5].map(i => misafirTasarim(i));
const MISAFIR_YER = [[-246, 'misafir1'], [-200, 'misafir2'], [-154, 'misafir3'], [154, 'misafir4'], [200, 'misafir3'], [246, 'misafir2']];

/* ---------- yardımcılar ---------- */
const isikPencere = { dx: -0.6, dy: 0.5 }, isikMum = { dx: 0.4, dy: -0.7 }, isikAy = { dx: -0.8, dy: 0.3 };
const K = (x, y, z, r) => ({ x, y, z, r });
function oda(ctx, c, o = {}) { odaCiz(ctx, { t: c.T, lw: c.lw, ...o }); }
// Yatakta Zeynep: yat=1 başı yastıkta, yat=0 doğrulmuş
function yatakZeynep(ctx, c, o = {}, od = {}) {
  oda(ctx, c, od);
  const yat = o.yat ?? 1;
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -600, 800, 604); ctx.clip();
  kisi(ctx, Z, { x: 0, y: lerp(-2, 23, yat), otur: 1, kiyafet: 'gecelik', egim: lerp(0, 0.1, yat), golge: 0, isik: od.gece ? isikAy : isikPencere, ...o });
  ctx.restore();
  yorganCiz(ctx, { lw: c.lw }, lerp(-46, -70, yat), lerp(4, 0, yat));
}
function ayPerdesi(ctx, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 * a;
  const g = ctx.createLinearGradient(0, -260, 40, 40); g.addColorStop(0, '#b9c8ff'); g.addColorStop(1, 'rgba(185,200,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-58, -258); ctx.lineTo(58, -258); ctx.lineTo(120, 40); ctx.lineTo(-40, 40); ctx.closePath(); ctx.fill(); ctx.restore();
}
// Ayna yakın planı: yansımada Zeynep
function aynaYakin(ctx, c, o = {}) {
  desenliDuvar(ctx, -200, 200, -500, 300, '#ead6c0', '#d6bea2', 26, 'cicek', c.lw);
  const cx = 0, cy = -118, rx = 52, ry = 74;
  const fr = new Path2D(); fr.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, TAU);
  boya(ctx, fr, '#b07a48', { r: '#8a5a34', dx: 3, dy: 0 }, KONTUR, c.lw);
  const cam = new Path2D(); cam.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.save(); ctx.clip(cam);
  ctx.fillStyle = '#d9c7b2'; ctx.fillRect(-200, -300, 400, 400);
  desenliDuvar(ctx, -200, 200, -300, -10, '#ddc8b0', '#ccb397', 26, 'cicek', c.lw);
  ctx.fillStyle = rgba('#fff5e0', 0.5); ctx.fillRect(28, -240, 50, 90);
  kisi(ctx, Z, { x: 0, y: 40, kiyafet: 'gecelik', isik: { dx: 0.7, dy: 0.5 }, ...o.z });
  ctx.fillStyle = rgba('#e8f0f2', 0.12); ctx.fillRect(-200, -300, 400, 400);
  ctx.fillStyle = rgba('#ffffff', 0.16); ctx.beginPath(); ctx.moveTo(cx - rx, cy - 10); ctx.lineTo(cx - 10, cy - ry); ctx.lineTo(cx + 8, cy - ry); ctx.lineTo(cx - rx, cy + 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = c.lw; ctx.stroke(cam);
  kutuCiz(ctx, -140, -8, 280, 10, '#a06c42', '#7d5232', c.lw, 2);
  kutuCiz(ctx, -132, 2, 264, 60, '#8f5e38', '#704628', c.lw, 1);
  const sise = new Path2D(); sise.roundRect(60, -26, 14, 20, 3); boya(ctx, sise, rgba('#e9b7c4', 0.9), null, KONTUR, c.lw);
}
function salon(ctx, c) { salonCiz(ctx, { t: c.T, lw: c.lw }); }
function misafirler(ctx, c, o = {}) {
  const t = c.T;
  MISAFIR_YER.forEach(([x, kiy], i) => {
    const T = MISAFIR[i];
    const alkis = (o.alkis ?? 1) * (0.5 + 0.5 * Math.cos(t * TAU * 1.85 + i * 0.7));
    const def = i === 1;
    const hedef = o.bakis ?? 0, bas = clamp((hedef - x) / 260, -0.75, 0.75);
    const r = kisi(ctx, T.ad, {
      T, x, y: -36, s: 0.95, otur: 1, kiyafet: kiy, golge: 0, isik: isikMum, bas, govde: bas * 0.4,
      ifade: o.ifade || (i % 2 ? 'mutlu' : 'gulumseme'),
      eller: def ? { sol: { x: -10, y: 26, on: true }, sag: { x: 12 + alkis * 4, y: 24 - alkis * 4, on: true } }
        : { sol: { x: -2 - 5 * alkis, y: 34, on: true }, sag: { x: 2 + 5 * alkis, y: 34, on: true } },
      agiz: { acik: 0.1 + 0.12 * Math.max(0, Math.sin(t * 3.1 + i)), sekil: 'A' },
    });
    if (def) { const p = new Path2D(); p.ellipse(r.el.sol[0] - 2, r.el.sol[1] - 8, 15, 15, 0, 0, TAU); boya(ctx, p, '#e9d2a2', { r: '#c9a970', dx: 2, dy: 0 }, KONTUR, c.lw); ctx.strokeStyle = '#7a4e30'; ctx.lineWidth = 2.6; ctx.stroke(p); }
  });
}
function zeynepKoltuk(ctx, c, o = {}) {
  return kisi(ctx, Z, { x: 0, y: -2, otur: 1, kiyafet: 'bindalli', duvak: 1, golge: 0, isik: isikMum,
    eller: { sol: { x: -6, y: 52, on: true }, sag: { x: 6, y: 52, on: true } }, ...o });
}
function selinYan(ctx, c, o = {}) {
  return kisi(ctx, S, { x: -66, y: 10, kiyafet: 'selin', golge: 0.15, isik: isikMum, bas: 0.25, ...o });
}
function nerminTepsi(ctx, c, o = {}) {
  const r = kisi(ctx, N, { kiyafet: 'nermin', isik: isikMum, eller: { sol: { x: -9, y: 40, on: true }, sag: { x: 9, y: 40, on: true } }, ...o });
  if (o.tepsi !== false) { const tx = (r.el.sol[0] + r.el.sag[0]) / 2, ty = (r.el.sol[1] + r.el.sag[1]) / 2 - 3; kinaTepsisi(ctx, tx, ty, o.s || 1, c.lw, c.T, o.kina ?? 1); }
  return r;
}
function kapidakiNermin(ctx, c, o = {}) {
  return kisi(ctx, N, { x: 194, y: -26, s: 0.97, kiyafet: 'nermin', golge: 0, isik: { dx: -0.4, dy: 0.5 }, ...o });
}
function omuzCanta(ctx, r, lw) { // elden sarkan çanta (sapı elde)
  const x = r.el.sag[0], y = r.el.sag[1] + 4;
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 6, y + 6); ctx.quadraticCurveTo(x, y - 6, x + 6, y + 6); ctx.stroke();
  const p = new Path2D(); p.roundRect(x - 11, y + 5, 22, 18, 4); boya(ctx, p, '#5a3a24', { r: '#3e2616', dx: 2, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(p); ctx.strokeStyle = '#b8873e'; ctx.lineWidth = 0.8; for (let i = -8; i <= 8; i += 5.5) { ctx.beginPath(); ctx.moveTo(x + i, y + 9); ctx.lineTo(x + i + 2.7, y + 12); ctx.lineTo(x + i, y + 15); ctx.lineTo(x + i - 2.7, y + 12); ctx.closePath(); ctx.stroke(); } ctx.restore();
}
// konuşurken el hareketi (jest): genlik a, eller tabanı e
const jest = (t, a, faz = 0) => a * (0.5 + 0.5 * Math.sin(t * 5.3 + faz)) * (0.6 + 0.4 * Math.sin(t * 1.7 + faz));

/* =========================================================================
   ÇEKİMLER
   ========================================================================= */
const BOLUM = {
  no: 1, baslik: 'Kına Gecesi Saçımı Kim Kesti?',
  muzik: [
    { ad: 'tema', bas: 'S01', son: 'S03', ofset: 0, db: -21, giris: 2.0, cikis: 0.8 },
    { ad: 'drone', bas: 'S04', son: 'S07', ofset: 0, db: -16, giris: 0.6, cikis: 1.2, efekt: true },
    { ad: 'drone', bas: 'S13', son: 'S17', ofset: 2, db: -19, giris: 1.2, cikis: 1.2, efekt: true },
    { ad: 'drone', bas: 'S20', son: 'S29', ofset: 0, db: -14, giris: 1.5, cikis: 0.6, efekt: true },
    { ad: 'drone', bas: 'S35', son: 'S39', ofset: 4, db: -18, giris: 0.8, cikis: 1.2, efekt: true },
    { ad: 'tema', bas: 'S40', son: 'S41', ofset: 40, db: -17, giris: 1.2, cikis: 2.0 },
  ],
  cekimler: [
  /* ================= AÇILIŞ: SABAH, ODA ================= */
  { id: 'S01', ton: 'sabah', ortam: 'sabah', giris: { tip: 'karart', sure: 1.0 }, rep: [['L01', 1.25]], son: 0.35,
    yazi: [{ metin: 'Kaynanamın Muskası', alt: '1. Bölüm', a: 0.3, b: 'son', boy: 72 }],
    kam: [[0, K(3, -86, 24.5)], ['son', K(0, -88, 28)]],
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: true, ifade: 'uykulu', kirp: c.t < 0.8 ? 1 : c.t < 1.3 ? 1 - (c.t - 0.8) / 0.5 : 0, nefesHiz: 4.5, bakY: 0.2 }); } },

  { id: 'S02', ton: 'sabah', ortam: 'sabah', rep: [['L02', 1.15]], son: 0.25, ses: [['kumas', 0.1, -6]],
    kam: [[0, K(0, -118, 10.5)], [1.0, K(0, -116, 11)], ['L02', K(0, -114, 12)], ['L02$', K(1, -110, 18), eo]],
    ciz(ctx, c) {
      const yat = anim(c.t, [[0.05, 1], [0.95, 0, eio]]);
      yatakZeynep(ctx, c, { yat, kesik: true, ifade: c.t < 1.0 ? 'uykulu' : 'gulumseme', bakY: -0.15, bas: -0.08,
        eller: { sol: { x: -12, y: 56, on: true }, sag: { x: 12, y: 56, on: true } }, nod: 0.04 });
    } },

  { id: 'S03', ton: 'sabah', ortam: 'sabah', rep: [['L03', 0.65]], son: 0.2, ses: [['vurgu', 'L03', -4]], darbe: [['L03', 0.7]],
    kam: [[0, K(4, -108, 20)], ['L03', K(4, -108, 21)], ['L03+0.25', K(3, -110, 29), eo], ['son', K(3, -110, 30)]],
    ciz(ctx, c) {
      const el = anim(c.t, [[0.0, 0], [0.55, 1, eo]]), sas = anim(c.t, [[0.55, 0], [0.8, 1, eo]]);
      yatakZeynep(ctx, c, { yat: 0, kesik: true, ifade: ifadeKaris('gulumseme', 'dehset', sas), bakX: lerp(-0.2, 0.45, sas), bas: lerp(-0.12, 0.2, sas),
        eller: { sol: { x: -12, y: 56, on: true }, sag: { x: 15, y: lerp(-20, -4, el), on: true } }, nefesHiz: 1.6, nefesGenlik: 1.6 });
    } },

  { id: 'S04', ton: 'soguk', ortam: 'sabah_kis', rep: [['L04', 0.15]], son: 0.2, ses: [['stinger', 0.0, -4], ['nefes_korku', 0.0, -12]], darbe: [[0, 1.1]],
    kam: [[0, K(0, -116, 9)], [0.5, K(0, -114, 12), eo], ['son', K(0, -113, 13)]],
    ciz(ctx, c) { aynaYakin(ctx, c, { z: { kesik: true, ifade: 'dehset', gozyasi: 0.5, nefesHiz: 1.4, nefesGenlik: 1.8, eller: { sol: { x: -15, y: -16, on: true }, sag: { x: 15, y: -16, on: true } } } }); } },

  { id: 'S05', ton: 'soguk', ortam: 'sabah_kis', rep: [['L05', 0.25]], son: 0.35,
    kam: [[0, K(0, -112, 17)], ['L05+1.6', K(0, -111, 20)], ['son', K(0, -110, 24)]],
    ciz(ctx, c) { aynaYakin(ctx, c, { z: { kesik: true, ifade: 'aglamakli', gozyasi: anim(c.t, [[0, 0.6], [2.5, 1]]), bas: 0.05, egim: -0.06, nod: 0.08, bakY: 0.1 } }); } },

  { id: 'S06', ton: 'soguk', ortam: 'sabah_kis', sure: 2.4,
    kam: [[0, K(-40, 0, 7.2)], ['son', K(14, 28, 9.5)]],
    ciz(ctx, c) { insertYastik(ctx, c); } },

  { id: 'S07', ton: 'soguk', ortam: 'sabah_kis', rep: [['L06', 0.35]], son: 0.8, ses: [['vurgu', 'L06$+0.05', -7]],
    kam: [[0, K(172, -118, 16)], ['L06+1.1', K(168, -121, 15.5)], ['L06+2.0', K(128, -140, 11.5)], ['L06+3.0', K(122, -140, 12)], ['son', K(118, -139, 19), eo]],
    ciz(ctx, c) {
      oda(ctx, c);
      const don = anim(c.t, [[c.zc('L06+3.0'), 0], [c.zc('L06+3.4'), 1]]);
      kisi(ctx, Z, { x: 118, y: 10, kiyafet: 'gecelik', kesik: true, govde: 0.55, bas: lerp(0.7, 0.08, don), ifade: don > 0.5 ? 'dehset' : 'korkmus', bakX: lerp(0.65, 0.02, don), gozyasi: 0.6, isik: isikPencere,
        eller: { sag: { x: 40, y: 2, on: true }, sol: { x: -6, y: 30, on: true } } });
    } },

  /* ================= GERİ DÖNÜŞ: KINA GECESİ ================= */
  { id: 'S08', ton: 'ani', ortam: 'kina', giris: { tip: 'beyaz', sure: 0.8 }, sure: 3.5, ses: [['gecis', 0.0, -6]],
    yazi: [{ metin: 'Dün gece', alt: 'Kına gecesi', a: 0.4, b: 'son', boy: 68 }],
    kam: [[0, K(0, -232, 3.1)], ['son', K(0, -150, 3.7), sio]],
    ciz(ctx, c) {
      salon(ctx, c); misafirler(ctx, c, { bakis: 0 });
      zeynepKoltuk(ctx, c, { ifade: 'mutlu', gozyasi: 0.5, agizKapali: true });
      selinYan(ctx, c, { ifade: 'mutlu', agizKapali: true, eller: { sol: { x: -2 - 5 * Math.abs(Math.cos(c.T * 5.8)), y: 34, on: true }, sag: { x: 2 + 5 * Math.abs(Math.cos(c.T * 5.8)), y: 34, on: true } } });
    } },

  { id: 'S09', ton: 'ani', ortam: 'kina', rep: [['L07', 0.2], ['L08', 0.15], ['L09', 0.15]], son: 0.3,
    kam: [[0, K(-62, -136, 12.5)], ['L07$-0.3', K(-60, -136, 13)], ['L08', K(-4, -112, 14)], ['L08$-0.3', K(-2, -111, 15)], ['L09', K(-33, -124, 9.6)], ['son', K(-33, -124, 10.4)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const t = c.t, g = jest(t, 1, 0);
      selinYan(ctx, c, { ifade: 'mutlu', bas: 0.45, govde: 0.15, govdeEgim: 0.2, bakX: 0.4, eller: { sol: { x: -18, y: 58 }, sag: { x: 14 + g * 6, y: 30 - g * 8, on: true } } });
      zeynepKoltuk(ctx, c, { ifade: t < c.zc('L08') ? 'aglamakli' : 'mutlu', gozyasi: 0.8, bas: -0.35, bakX: -0.4, kizar: 0.6 });
    } },

  { id: 'S10', ton: 'ani', ortam: 'kina', rep: [['L10', 0.2]], sure: 0, son: 3.2,
    kam: (yt, k) => null, // aşağıda ciz içinde hesaplanır
    ciz(ctx, c) {} },

  { id: 'S11', ton: 'ani', ortam: 'kina', rep: [['L11', 0.2]], son: 0.3,
    kam: [[0, K(62, -112, 14.5)], ['son', K(62, -120, 18)]],
    ciz(ctx, c) {
      salon(ctx, c);
      nerminTepsi(ctx, c, { x: 64, y: 26, s: 1.04, ifade: 'tatli', bas: -0.3, govde: -0.3, bakX: -0.4, bakY: 0.3, nod: 0.12, isik: { dx: 0.2, dy: -0.9 } });
      isikTopu(ctx, 60, -64, 70, '#ffb050', 0.25);
    } },

  { id: 'S12', ton: 'ani', ortam: 'kina', sure: 3.3, ses: [['altin', 1.05, -3]], zemin: '#14070a',
    kam: [[0, K(0, -12, 7.2)], ['son', K(0, -2, 8.4)]],
    ciz(ctx, c) {
      const s = c.sure;
      insertAvuc(ctx, c, { altinAn: 1.05 / s, kinaAn: 2.1 / s, elYol: k => anim(k * s, [[0.0, 0], [1.0, 1, eo], [1.35, 1], [2.0, 0]]) });
    } },

  { id: 'S13', ton: 'ani', ortam: 'kina_kis', sure: 1.9, ses: [['fisilti_dua', 0.0, -8]],
    kam: [[0, K(61, -117, 34)], ['son', K(61, -116, 44)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const t = c.T, m = Math.abs(Math.sin(t * 13)) * 0.5 + Math.abs(Math.sin(t * 7.3)) * 0.25;
      nerminTepsi(ctx, c, { x: 64, y: 26, s: 1.04, ifade: 'soguk', bas: -0.25, govde: -0.3, bakX: -0.3, bakY: 0.6, nod: 0.25, tepsi: false, isik: { dx: 0.2, dy: -0.9 },
        agiz: { acik: 0.12 + m * 0.35, sekil: 'AEUOM'[Math.floor(t * 9) % 5] } });
      isikTopu(ctx, 60, -100, 50, '#ffb050', 0.2);
    } },

  { id: 'S14', ton: 'ani', ortam: 'kina_kis', rep: [['L12', 0.15]], son: 0.35,
    kam: [[0, K(-6, -114, 17)], ['L12$-0.4', K(-18, -120, 14)], ['son', K(-22, -122, 13.5)]],
    ciz(ctx, c) {
      salon(ctx, c);
      selinYan(ctx, c, { ifade: 'merakli', bas: 0.55, govde: 0.2, govdeEgim: 0.3, bakX: 0.5, agizKapali: true });
      zeynepKoltuk(ctx, c, { ifade: 'endiseli', bas: -0.45, govdeEgim: -0.25, bakX: -0.5, gozyasi: 0.4, kafaX: -2 });
    } },

  { id: 'S15', ton: 'ani', ortam: 'kina_kis', rep: [['L13', 0.25]], son: 0.2,
    kam: [[0, K(26, -118, 9.5)], ['L13+2.2', K(24, -118, 10)], ['L13+3.4', K(14, -100, 17), sio], ['son', K(14, -98, 19)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const ok = Math.sin(c.t * 1.6) * 3;
      zeynepKoltuk(ctx, c, { ifade: c.t > c.zc('L13+2.5') ? 'korkmus' : 'endiseli', bas: 0.35, bakX: 0.5, bakY: -0.2, gozyasi: 0.45, nefesHiz: 2.2 });
      kisi(ctx, N, { x: 48, y: 22, s: 1.02, kiyafet: 'nermin', isik: isikMum, ifade: 'hayran', bas: -0.45, govde: -0.35, govdeEgim: -0.15, bakX: -0.5, bakY: 0.35,
        eller: { sol: { x: -33, y: 24 + ok, on: true, dis: 1 }, sag: { x: 4, y: 52 } } });
    } },

  { id: 'S16', ton: 'ani', ortam: 'kina_kis', rep: [['L14', 0.15]], son: 0.9, ses: [['vurgu', 'L14$+0.05', -4]], darbe: [['L14$+0.05', 0.35]],
    kam: [[0, K(47, -124, 20)], ['L14$', K(47, -126, 25)], ['son', K(47, -126, 27)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const don = anim(c.t, [[c.zc('L14$') - 0.3, 0], [c.zc('L14$') + 0.3, 1]]);
      kisi(ctx, N, { x: 48, y: 22, s: 1.02, kiyafet: 'nermin', isik: { dx: 0.2, dy: -0.9 }, ifade: ifadeKaris('hayran', 'soguk', don), bas: -0.35, govde: -0.35, bakX: lerp(-0.5, -0.08, don), bakY: lerp(0.35, 0, don),
        eller: { sol: { x: -33, y: 26, on: true, dis: 1 }, sag: { x: 4, y: 52 } } });
    } },

  { id: 'S17', ton: 'ani', ortam: 'kina_kis', sure: 1.5,
    kam: [[0, K(-66, -142, 21)], ['son', K(-66, -143, 23)]],
    ciz(ctx, c) { salon(ctx, c); selinYan(ctx, c, { ifade: 'supheli', bas: 0.55, bakX: 0.6, kirpEk: [c.T - c.t + 0.7] }); } },

  { id: 'S18', ton: 'ani', ortam: 'kina_gec', giris: { tip: 'karart', sure: 0.6 }, rep: [['L15', 0.45], ['L16', 0.2]], son: 0.4,
    kam: [[0, K(-60, -140, 14)], ['L15$-0.3', K(-58, -140, 15)], ['L16', K(-2, -112, 14)], ['L16+2.2', K(-1, -112, 15)], ['son', K(0, -111, 20)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const z = c.t > c.zc('L16');
      selinYan(ctx, c, { ifade: z ? 'endiseli' : 'ciddi', bas: 0.5, govde: 0.2, govdeEgim: 0.35, bakX: 0.45, eller: { sol: { x: -18, y: 58 }, sag: { x: 16, y: 26, on: true } } });
      zeynepKoltuk(ctx, c, { duvak: 0, ifade: z ? (c.t > c.zc('L16+2.2') ? 'tatli' : 'gulumseme') : 'merakli', bas: -0.4, bakX: -0.45, gozyasi: 0.25, kizar: 0.3 });
    } },

  { id: 'S19', ton: 'ani', ortam: 'kina_gec', rep: [['L17', 0.25]], son: 0.6, cikis: { sure: 0.6 },
    kam: [[0, K(150, -126, 10.5)], ['son', K(150, -134, 15)]],
    ciz(ctx, c) {
      salon(ctx, c);
      const r = kisi(ctx, N, { x: 150, y: 12, kiyafet: 'nermin', isik: isikMum, ifade: 'tatli', bas: -0.35, govde: -0.15, bakX: -0.4, eller: { sol: { x: -14 - jest(c.t, 4), y: 40 - jest(c.t, 6, 1), on: true }, sag: { x: 18, y: 58 } } });
      omuzCanta(ctx, r, c.lw);
    } },

  /* ================= O GECE: ODA ================= */
  { id: 'S20', ton: 'ani_gece', ortam: 'gece', giris: { tip: 'karart', sure: 0.7 }, sure: 1.9, ses: [['anahtar', 0.65, -4]],
    kam: [[0, K(0, -8, 5.8)], ['son', K(0, 4, 6.4)]],
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.6, 0], [1.05, PI / 2]]) }); } },

  { id: 'S21', ton: 'ani_gece', ortam: 'gece', sure: 2.6, ses: [['saat', 0.0, -12]],
    kam: [[0, K(0, -150, 4.3)], ['son', K(0, -132, 5.2)]],
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'bos', kirp: 1, nefesHiz: 5 }, { gece: true }); ayPerdesi(ctx); } },

  { id: 'S22', ton: 'ani_gece', ortam: 'gece', sure: 1.35, ses: [['kalp', 0.1, -10]],
    kam: [[0, K(0, 0, 5.2)], ['son', K(0, 0, 6.2)]],
    ciz(ctx, c) { insertSaat(ctx, c, { saat: 3.0 }); } },

  { id: 'S23', ton: 'ani_gece', ortam: 'gece', sure: 2.0, ses: [['kapi_kolu', 0.15, -3]],
    kam: [[0, K(10, -70, 6.2)], ['son', K(10, -70, 7.2)]],
    ciz(ctx, c) { insertKol(ctx, c, { kolAci: anim(c.t, [[0.25, 0], [1.5, 0.55, sio], [1.9, 0.5]]), aci: PI / 2 }); } },

  { id: 'S24', ton: 'ani_gece', ortam: 'gece', rep: [['L18', 0.75]], son: 0.3, ses: [['nefes_korku', 0.4, -8]], darbe: [[0.4, 0.4]],
    kam: [[0, K(0, -88, 24)], [0.5, K(0, -88, 26)], ['L18', K(0, -86, 30)], ['son', K(0, -85, 36)]],
    ciz(ctx, c) {
      const ac = c.t > 0.4;
      yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: ac ? 'dehset' : 'bos', kirp: ac ? 0 : 1, kirpYok: true, bakX: 0.55, gozyasi: ac ? anim(c.t, [[0.5, 0.3], [3, 1]]) : 0, nefesHiz: 1.1, nefesGenlik: 0.5, mikro: 0.2 }, { gece: true });
    } },

  { id: 'S25', ton: 'ani_gece', ortam: 'gece', sure: 1.35, ses: [['anahtar', 0.2, -3]],
    kam: [[0, K(0, -4, 6.4)], ['son', K(0, 6, 7.4)]],
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.2, PI / 2], [0.7, 0]]) }); } },

  { id: 'S26', ton: 'ani_gece', ortam: 'gece', sure: 2.5, ses: [['kapi_gicirti', 0.1, -3]],
    kam: [[0, K(186, -132, 6.6)], ['son', K(192, -136, 8.6)]],
    ciz(ctx, c) {
      const ac = anim(c.t, [[0.1, 0], [2.0, 0.75, sio]]);
      oda(ctx, c, { gece: true, kapiAci: ac, anahtar: true, koridorIsik: 1,
        kapiArkasi: g => { kisi(g, N, { x: 194, y: -30, s: 0.96, kiyafet: 'nermin', siluet: 0.96, kenar: 'rgba(233,200,138,0.9)', golge: 0, ifade: 'soguk', agizKapali: true, mikro: 0.1, eller: { sol: { x: -19, y: 60 }, sag: { x: 19, y: 60 } } }); } });
    } },

  { id: 'S27', ton: 'ani_gece', ortam: 'gece', rep: [['L19', 0.45]], son: 0.3, ses: [['adim', 0.0, -8]],
    kam: [[0, K(36, -112, 8.6)], ['L19', K(30, -108, 9.4)], ['son', K(14, -96, 14)]],
    ciz(ctx, c) {
      yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'dehset', kirpYok: true, bakX: 0.6, bakY: -0.3, gozyasi: 1, nefesHiz: 1.1, nefesGenlik: 0.4, mikro: 0.1, agizKapali: true }, { gece: true });
      ayPerdesi(ctx, 0.8);
      const yak = anim(c.t, [[0, 0], [1.2, 1, eo]]);
      // siluetin başı fısıltıyla hafifçe sallanır
      const f = konusmaEnerjisi('FIGUR', c.T);
      kisi(ctx, N, { x: lerp(96, 76, yak), y: 40, s: 1.14, kiyafet: 'nermin', siluet: 0.96, kenar: 'rgba(170,190,255,0.85)', kenarDx: -6, kenarDy: -2, golge: 0, govdeEgim: lerp(0.05, 0.4, yak), egim: -0.2 + 0.04 * f, nod: 0.08 * f, bas: -0.5, govde: -0.45, agizKapali: true, mikro: 0.1,
        eller: { sol: { x: -60, y: lerp(64, 28, yak), on: true, dis: 1 }, sag: { x: 12, y: 58 } } });
    } },

  { id: 'S28', ton: 'ani_gece', ortam: 'gece', sure: 2.4, ses: [['makas', 1.35, -1], ['stinger', 1.7, -7]], darbe: [[1.5, 0.8]],
    kam: [[0, K(0, -20, 4.8)], ['son', K(10, -10, 5.8)]],
    ciz(ctx, c) { insertMakas(ctx, c, { kesAn: 1.5 / c.sure }); } },

  { id: 'S29', ton: 'ani_gece', ortam: 'gece', sure: 1.9, cikis: { sure: 0.8 },
    kam: [[0, K(0, -84, 30)], ['son', K(0, -84, 36)]],
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'dehset', kirpYok: true, bakX: 0.3, gozyasi: 1, mikro: 0.05, nefesHiz: 1, nefesGenlik: 0.3 }, { gece: true }); } },

  /* ================= BUGÜN: ODA ================= */
  { id: 'S30', ton: 'soguk', ortam: 'sabah_kis', giris: { tip: 'karart', sure: 0.5 }, rep: [['L20', 0.75]], son: 0.3, ses: [['kapi_vurma', 0.25, -2]], darbe: [[0.3, 0.25]],
    kam: [[0, K(0, -111, 18)], ['L20', K(0, -112, 15)], ['son', K(0, -114, 12)]],
    ciz(ctx, c) {
      const don = anim(c.t, [[0.35, 0], [0.75, 1]]);
      aynaYakin(ctx, c, { z: { kesik: true, ifade: don > 0.5 ? 'korkmus' : 'bos', gozyasi: 0.8, bas: lerp(0, -0.7, don), bakX: lerp(0, -0.7, don), eller: { sol: { x: -19, y: 60 }, sag: { x: 19, y: 60 } } } });
    } },

  { id: 'S31', ton: 'soguk', ortam: 'sabah_kis', sure: 1.1, ses: [['anahtar', 0.15, -4]],
    kam: [[0, K(0, -6, 6.2)], ['son', K(0, 2, 6.8)]],
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.15, PI / 2], [0.6, 0]]) }); } },

  { id: 'S32', ton: 'soguk', ortam: 'sabah_kis', rep: [['L21', 0.85]], son: 0.25, ses: [['kapi_gicirti', 0.0, -12]],
    kam: [[0, K(178, -140, 7.2)], [0.8, K(160, -142, 7.6)], ['L21+0.6', K(152, -150, 14), eo], ['son', K(152, -151, 16)]],
    ciz(ctx, c) {
      const gir = anim(c.t, [[0.0, 0], [0.8, 1, eo]]);
      const sok = anim(c.t, [[0.8, 0], [1.05, 1, eo]]);
      oda(ctx, c, { kapiAci: 0.9 });
      kisi(ctx, S, { x: lerp(196, 150, gir), y: lerp(-24, 4, gir), s: lerp(0.97, 1, gir), kiyafet: 'selin', golge: 0.15, ifade: ifadeKaris('mutlu', 'dehset', sok), bas: -0.45, govde: -0.3, bakX: -0.5,
        eller: sok > 0.5 ? { sol: { x: -21, y: -12, on: true }, sag: { x: 8, y: 30, on: true } } : undefined, yuru: gir < 1 ? 1 : 0, faz: c.t * 7, isik: isikPencere });
    } },

  { id: 'S33', ton: 'soguk', ortam: 'sabah_kis', rep: [['L22', 0.15]], son: 0.3,
    kam: [[0, K(40, -132, 8.2)], ['L22+0.8', K(36, -132, 8.6)], ['L22+2.9', K(10, -138, 15)], ['son', K(8, -139, 18)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      kisi(ctx, S, { x: 86, y: 6, kiyafet: 'selin', golge: 0.15, ifade: 'korkmus', bas: -0.5, govde: -0.3, bakX: -0.5, isik: isikPencere, eller: { sol: { x: -24, y: 30, on: true }, sag: { x: 16, y: 56 } } });
      const g = jest(c.t, 1, 2);
      kisi(ctx, Z, { x: 6, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.5, ifade: 'aglamakli', bakX: 0.5, gozyasi: 1, isik: isikPencere,
        eller: { sol: { x: -8, y: 30 - g * 10, on: true }, sag: { x: 10 + g * 4, y: 24 - g * 12, on: true } } });
    } },

  { id: 'S34', ton: 'soguk', ortam: 'sabah_kis', rep: [['L23', 0.3], ['L24', 0.35]], son: 0.3,
    kam: [[0, K(36, -112, 18)], ['L23$-0.2', K(38, -116, 17)], ['L24', K(44, -136, 20)], ['son', K(44, -137, 23)]],
    ciz(ctx, c) {
      yatakZeynep(ctx, c, { yat: 0, alfa: 0 });
      const b = c.t > c.zc('L24') - 0.2;
      const r = kisi(ctx, S, { x: 44, y: 22, s: 1.04, kiyafet: 'selin', golge: 0, ifade: b ? 'korkmus' : 'supheli', bas: b ? -0.4 : 0.0, nod: b ? 0 : 0.3, bakY: b ? 0 : 0.5, bakX: b ? -0.5 : 0, isik: isikPencere,
        eller: { sol: { x: -4, y: 20, on: true }, sag: { x: 16, y: 56 } } });
      const [x, y] = r.el.sol;
      ctx.strokeStyle = '#b3121f'; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 2); for (let i = 0; i <= 20; i++) { const u = i / 20; ctx.lineTo(x + Math.sin(u * 9 + c.T * 2) * 1.6, y - 2 + u * 22); } ctx.stroke();
    } },

  { id: 'S35', ton: 'soguk', ortam: 'sabah_kis', rep: [['L25', 0.55]], son: 0.3, ses: [['vurgu', 0.25, -8]], darbe: [[0.4, 0.45]],
    kam: [[0, K(40, -140, 8)], [0.2, K(44, -140, 8)], [0.5, K(194, -160, 10.5), eo], ['son', K(194, -164, 12)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      kapidakiNermin(ctx, c, { ifade: 'tatli', bas: -0.3, bakX: -0.5 });
      kisi(ctx, S, { x: 92, y: 8, kiyafet: 'selin', golge: 0.15, ifade: 'korkmus', bas: 0.6, govde: -0.2, bakX: 0.5, isik: isikPencere });
      kisi(ctx, Z, { x: 4, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.6, ifade: 'korkmus', bakX: 0.6, gozyasi: 0.9, isik: isikPencere, eller: { sol: { x: -8, y: 30, on: true }, sag: { x: 6, y: 28, on: true } } });
    } },

  { id: 'S36', ton: 'soguk', ortam: 'sabah_kis', rep: [['L26', 0.2]], son: 0.3,
    kam: [[0, K(188, -152, 12)], ['L26+1.6', K(188, -154, 13)], ['L26+2.8', K(190, -168, 20), sio], ['son', K(190, -170, 23)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      const r = kapidakiNermin(ctx, c, { ifade: c.t < c.zc('L26+1.2') ? 'sasirmis' : 'sinsi', bas: -0.35, bakX: -0.55, bakY: c.t > 1.0 && c.t < 2.4 ? -0.3 : 0,
        eller: { sol: { x: -12 - jest(c.t, 4), y: 42 - jest(c.t, 6, 1), on: true }, sag: { x: 18, y: 58 } } });
      omuzCanta(ctx, r, c.lw);
    } },

  { id: 'S37', ton: 'soguk', ortam: 'sabah_kis', sure: 2.3, ses: [['canta', 0.2, -4], ['stinger', 0.85, -5]], darbe: [[0.9, 0.7]],
    kam: [[0, K(0, -40, 4.8)], ['son', K(0, -62, 6)]],
    ciz(ctx, c) { insertCanta(ctx, c, { cik: k => anim(k * c.sure, [[0.2, 0], [1.0, 1, eo], [2.3, 1]]) }); } },

  { id: 'S38', ton: 'soguk', ortam: 'sabah_kis', rep: [['L27', 0.25]], son: 0.3,
    kam: [[0, K(-6, -142, 26)], ['son', K(-6, -143, 34)]],
    ciz(ctx, c) { oda(ctx, c, { kapiAci: 0.9 }); kisi(ctx, Z, { x: 4, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.55, ifade: 'dehset', bakX: 0.6, bakY: 0.4, gozyasi: 1, kirpYok: true, mikro: 0.4, isik: isikPencere }); } },

  { id: 'S39', ton: 'soguk', ortam: 'sabah_kis', rep: [['L28', 0.3]], son: 0.4,
    kam: [[0, K(190, -160, 16)], ['son', K(192, -164, 21)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      kapidakiNermin(ctx, c, { govde: 2.6, bas: anim(c.t, [[0, 2.6], [0.35, 0.55]]), ifade: 'sinsi', bakX: -0.6, eller: { sol: { x: -18, y: 58 }, sag: { x: 10, y: 44, on: true } } });
    } },

  { id: 'S40', ton: 'soguk', ortam: 'sabah_kis', rep: [['L29', 0.6]], son: 1.2, cikis: { sure: 0.7 },
    kam: [[0, K(-8, -132, 9)], ['L29', K(-6, -136, 11)], ['son', K(-4, -140, 19), k => k]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.55 });
      kisi(ctx, Z, { x: -4, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.12, bas: 0.08, ifade: 'aglamakli', bakX: 0.05, bakY: 0.05, nod: 0.05, gozyasi: 1, isik: isikPencere,
        eller: { sol: { x: -8, y: 46, on: true }, sag: { x: 8, y: 46, on: true } } });
    } },

  { id: 'S41', ton: 'eskiz', ortam: null, sure: 5.4, ses: [['kalem', 0.15, -6]], altyaziYok: true, zemin: '#f2ead8', giris: { tip: 'karart', sure: 0.5 }, sars: 0,
    yazi: [{ metin: '2. Bölüm', alt: 'Gelinliğimin Astarına Dikilmiş Muska', a: 2.4, b: 'son', konum: 'alt', boy: 52, renk: '#5a2a2a' }],
    kam: [[0, K(20, 18, 4.0)], ['son', K(20, 18, 4.15)]],
    ciz(ctx, c) { insertEskiz(ctx, c); } },
  ],
};

// S10: Selin fısıldar, kamera sağa döner ve kına tepsisiyle giren kaynanayı takip eder
(() => {
  const c = BOLUM.cekimler.find(q => q.id === 'S10');
  const nx = (c2) => anim(c2.t, [[c2.zc('L10$'), 232], [c2.sure - 0.25, 64, sio]]);
  c.kam = (yt) => {
    const t1 = c.zc('L10$') - 0.1, t2 = t1 + 0.55;
    const A = K(-62, -140, 17), x = anim(yt, [[t2, 232], [c.sure - 0.25, 64, sio]]);
    const B = K(x - 18, -138, 6.4);
    if (yt < t1) return { ...A, z: lerp(16, 18, yt / t1) };
    const e = eio(clamp((yt - t1) / (t2 - t1)));
    return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  };
  c.ciz = (ctx, c2) => {
    salon(ctx, c2);
    const x = anim(c2.t, [[c.zc('L10$') + 0.45, 232], [c2.sure - 0.25, 64, sio]]);
    misafirler(ctx, c2, { bakis: c2.t > c.zc('L10$') ? x : 0 });
    zeynepKoltuk(ctx, c2, { ifade: 'merakli', bas: c2.t > c.zc('L10$') ? 0.4 : -0.3, bakX: c2.t > c.zc('L10$') ? 0.5 : -0.4 });
    selinYan(ctx, c2, { ifade: c2.t < c.zc('L10$') ? 'merakli' : 'endiseli', bas: c2.t < c.zc('L10$') ? 0.5 : 0.65, govdeEgim: 0.3, bakX: 0.5, eller: { sol: { x: -18, y: 58 }, sag: { x: 14, y: 30, on: true } } });
    nerminTepsi(ctx, c2, { x, y: 26, s: 1.04, ifade: 'tatli', bas: -0.35, govde: -0.4, yuru: x > 66 ? 1 : 0, faz: c2.t * TAU * 0.85, adimX: 6 });
  };
})();
