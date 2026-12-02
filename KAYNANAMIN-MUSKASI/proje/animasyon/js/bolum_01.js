/* KAYNANAMIN MUSKASI — 1. Bölüm: "Kına Gecesi Saçımı Kim Kesti?"
   Çekim listesi. Her çekim: rep (replikler ve aralarındaki bekleme), kamera, ton, ortam sesi, efektler ve çizim.
   Süreler replik kayıtlarından otomatik hesaplanır (ana.js → zamanKur). */
'use strict';
const Z = 'ZEYNEP', N = 'NERMIN', S = 'SELIN';
const MISAFIR = [0, 1, 2, 3, 4, 5].map(i => misafirTasarim(i));
const MISAFIR_YER = [[-246, 'misafir1'], [-200, 'misafir2'], [-154, 'misafir3'], [154, 'misafir4'], [200, 'misafir3'], [246, 'misafir2']];

/* ---------- yardımcılar ---------- */
const isikPencere = { dx: -0.6, dy: 0.5 }, isikMum = { dx: 0.4, dy: -0.7 }, isikAy = { dx: -0.8, dy: 0.3 };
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
function ayPerdesi(ctx, a = 1) { // pencereden düşen ay ışığı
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
  ctx.fillStyle = o.gece ? '#3a3f55' : '#d9c7b2'; ctx.fillRect(-200, -300, 400, 400);
  desenliDuvar(ctx, -200, 200, -300, -10, o.gece ? '#3b3f52' : '#ddc8b0', o.gece ? '#33374a' : '#ccb397', 26, 'cicek', c.lw);
  ctx.fillStyle = rgba('#fff5e0', 0.5); ctx.fillRect(28, -240, 50, 90);
  kisi(ctx, Z, { x: 0, y: 40, kiyafet: 'gecelik', isik: { dx: 0.7, dy: 0.5 }, ...o.z });
  ctx.fillStyle = rgba('#e8f0f2', 0.12); ctx.fillRect(-200, -300, 400, 400);
  ctx.fillStyle = rgba('#ffffff', 0.16); ctx.beginPath(); ctx.moveTo(cx - rx, cy - 10); ctx.lineTo(cx - 10, cy - ry); ctx.lineTo(cx + 8, cy - ry); ctx.lineTo(cx - rx, cy + 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = c.lw; ctx.stroke(cam);
  // masanın kenarı
  kutuCiz(ctx, -140, -8, 280, 10, '#a06c42', '#7d5232', c.lw, 2);
  kutuCiz(ctx, -132, 2, 264, 60, '#8f5e38', '#704628', c.lw, 1);
  const sise = new Path2D(); sise.roundRect(60, -26, 14, 20, 3); boya(ctx, sise, rgba('#e9b7c4', 0.9), null, KONTUR, c.lw);
}
function salon(ctx, c) { salonCiz(ctx, { t: c.T, lw: c.lw }); }
// Kına gecesi misafirleri: sedirlerde oturur, alkış tutar; bakis: başlarını çevirdikleri x
function misafirler(ctx, c, o = {}) {
  const t = c.T;
  MISAFIR_YER.forEach(([x, kiy], i) => {
    if (o.sadece && !o.sadece.includes(i)) return;
    const T = MISAFIR[i];
    const alkis = (o.alkis ?? 1) * (0.5 + 0.5 * Math.cos(t * TAU * 1.85 + i * 0.7));
    const def = i === 1 && (o.def ?? 1);
    const hedef = o.bakis ?? 0, bas = clamp((hedef - x) / 260, -0.75, 0.75);
    const r = kisi(ctx, T.ad, {
      T, x, y: -36, s: 0.95, otur: 1, kiyafet: kiy, golge: 0, isik: isikMum, bas, govde: bas * 0.4,
      ifade: o.ifade || (i % 2 ? 'mutlu' : 'gulumseme'),
      eller: def ? { sol: { x: -10, y: 26, on: true }, sag: { x: 12 + alkis * 4, y: 24 - alkis * 4, on: true } }
        : { sol: { x: -2 - 5 * alkis, y: 34, on: true }, sag: { x: 2 + 5 * alkis, y: 34, on: true } },
      agiz: o.sarki ? { acik: 0.18 + 0.15 * Math.abs(Math.sin(t * 3.1 + i)), sekil: 'A' } : { acik: 0, sekil: 'X' },
    });
    if (def) { const p = new Path2D(); const dx = r.el.sol[0] - 2, dy = r.el.sol[1] - 8; p.ellipse(dx, dy, 15, 15, 0, 0, TAU); boya(ctx, p, '#e9d2a2', { r: '#c9a970', dx: 2, dy: 0 }, KONTUR, c.lw); ctx.strokeStyle = '#7a4e30'; ctx.lineWidth = 2.6; ctx.stroke(p); }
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
// Çanta (kaynananın omzunda)
function omuzCanta(ctx, r, lw, k = 0) {
  const x = r.el.sag[0] + 2, y = r.el.sag[1] - 6;
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x - 14, y - 52); ctx.stroke();
  const p = new Path2D(); p.roundRect(x - 10, y - 4, 22, 18, 4); boya(ctx, p, '#5a3a24', { r: '#3e2616', dx: 2, dy: 0 }, KONTUR, lw);
}

/* =========================================================================
   ÇEKİMLER
   ========================================================================= */
const YATAK_YAKIN = { x: 0, y: -90, z: 23 };
const BOLUM = {
  no: 1, baslik: 'Kına Gecesi Saçımı Kim Kesti?',
  muzik: [
    { ad: 'tema', bas: 'S01', son: 'S05', ofset: 0, db: -21, giris: 2.5, cikis: 1.2 },
    { ad: 'drone', bas: 'S06', son: 'S09', ofset: 0, db: -16, giris: 1.0, cikis: 1.5, efekt: true },
    { ad: 'drone', bas: 'S16', son: 'S20', ofset: 2, db: -19, giris: 1.5, cikis: 1.5, efekt: true },
    { ad: 'drone', bas: 'S25', son: 'S33', ofset: 0, db: -14, giris: 2.0, cikis: 0.6, efekt: true },
    { ad: 'drone', bas: 'S40', son: 'S45', ofset: 4, db: -18, giris: 1.0, cikis: 1.5, efekt: true },
    { ad: 'tema', bas: 'S46', son: 'S47', ofset: 40, db: -17, giris: 1.5, cikis: 2.5 },
  ],
  cekimler: [
  /* ---------------- AÇILIŞ: SABAH, ODA ---------------- */
  { id: 'S01', ton: 'sabah', ortam: 'sabah', giris: { tip: 'karart', sure: 1.2 }, rep: [['L01', 1.4]], son: 0.5,
    kam: { a: { x: 2, y: -86, z: 25 }, b: { x: 0, y: -88, z: 27.5 } },
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: true, ifade: 'uykulu', kirp: c.t < 1.3 ? 1 : c.t < 1.9 ? 1 - (c.t - 1.3) / 0.6 : 0, nefesHiz: 4.5, bakY: 0.2 }); } },

  { id: 'S02', ton: 'sabah', ortam: 'sabah', rep: [['L02', 1.1]], son: 0.4, ses: [['kumas', 0.15, -6]],
    kam: { a: { x: 0, y: -118, z: 10.5 }, b: { x: 0, y: -116, z: 11.5 } },
    kesler: [['L02+2.0', { a: { x: 2, y: -110, z: 21 }, b: { x: 2, y: -110, z: 23 } }]],
    ciz(ctx, c) {
      const yat = anim(c.t, [[0.1, 1], [1.0, 0, eio]]);
      const elG = anim(c.t, [[1.0, 0], [1.4, 1], [2.6, 1], [3.0, 0]]);
      yatakZeynep(ctx, c, { yat, kesik: true, ifade: c.t < 2.8 ? 'uykulu' : 'rahat', kirpEk: [3.1],
        eller: { sol: { x: lerp(-12, 4, elG), y: lerp(56, -6, elG), on: true }, sag: { x: 12, y: 56, on: true } }, nod: 0.06 });
    } },

  { id: 'S03', ton: 'sabah', ortam: 'sabah', rep: [['L03', 0.35]], son: 0.25,
    kam: { a: { x: 0, y: -110, z: 21 }, b: { x: 2, y: -111, z: 23 } },
    ciz(ctx, c) {
      const el = anim(c.t, [[1.6, 0], [2.4, 1, eo]]);
      yatakZeynep(ctx, c, { yat: 0, kesik: true, ifade: 'gulumseme', bakX: -0.2, bakY: -0.2, bas: -0.12,
        eller: { sol: { x: -12, y: 56, on: true }, sag: { x: lerp(12, 15, el), y: lerp(56, -14, el), on: true } } });
    } },

  { id: 'S04', ton: 'sabah', ortam: 'sabah', rep: [['L04', 0.55]], son: 0.35, ses: [['vurgu', 0.35, -5]],
    kam: { a: { x: 4, y: -108, z: 24 }, b: { x: 3, y: -110, z: 30 }, e: eo },
    ciz(ctx, c) {
      const sas = anim(c.t, [[0.3, 0], [0.55, 1, eo]]);
      yatakZeynep(ctx, c, { yat: 0, kesik: true, ifade: ifadeKaris('gulumseme', 'dehset', sas), bakX: lerp(-0.2, 0.45, sas), bas: lerp(-0.12, 0.2, sas),
        eller: { sol: { x: -12, y: 56, on: true }, sag: { x: 15, y: lerp(-14, -4, sas), on: true } }, nefesHiz: 1.6, nefesGenlik: 1.6 });
    } },

  { id: 'S05', ton: 'soguk', ortam: 'sabah', rep: [['L05', 0.25]], son: 0.35, ses: [['stinger', 0.0, -4], ['nefes_korku', 0.05, -10]],
    kam: { a: { x: 0, y: -116, z: 11 }, b: { x: 0, y: -114, z: 12 } }, sars: 1.2,
    ciz(ctx, c) {
      aynaYakin(ctx, c, { z: { kesik: true, ifade: 'dehset', gozyasi: 0.5, nefesHiz: 1.4, nefesGenlik: 1.8, eller: { sol: { x: -15, y: -16, on: true }, sag: { x: 15, y: -16, on: true } } } });
    } },

  { id: 'S06', ton: 'soguk', ortam: 'sabah', rep: [['L06', 0.35]], son: 0.5,
    kam: { a: { x: 0, y: -112, z: 19 }, b: { x: 0, y: -111, z: 23 } },
    ciz(ctx, c) {
      aynaYakin(ctx, c, { z: { kesik: true, ifade: 'aglamakli', gozyasi: anim(c.t, [[0, 0.5], [2.5, 1]]), bas: 0.05, egim: -0.06, nod: 0.12, bakY: 0.15 } });
    } },

  { id: 'S07', ton: 'soguk', ortam: 'sabah', rep: [['L07', 0.4]], son: 0.5,
    kam: { a: { x: -30, y: 10, z: 7.5 }, b: { x: 10, y: 20, z: 8.8 } },
    ciz(ctx, c) { insertYastik(ctx, c); } },

  { id: 'S08', ton: 'soguk', ortam: 'sabah', rep: [['L08', 0.3]], son: 0.5,
    kam: { a: { x: 0, y: -10, z: 5.6 }, b: { x: 0, y: 10, z: 6.6 } },
    ciz(ctx, c) { insertKilit(ctx, c, { aci: PI / 2, parla: true }); } },

  { id: 'S09', ton: 'soguk', ortam: 'sabah', rep: [['L09', 0.3]], son: 0.7, ses: [['vurgu', 'L09$+0.1', -6]],
    kam: { a: { x: -40, y: -140, z: 8.5 }, b: { x: -30, y: -138, z: 9.6 } },
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, Z, { x: -60, y: 6, kiyafet: 'gecelik', kesik: true, govde: 0.35, bas: 0.7, ifade: 'korkmus', bakX: 0.6, gozyasi: 0.6, nefesHiz: 2, isik: isikPencere,
        eller: { sol: { x: -6, y: 30, on: true }, sag: { x: 4, y: 28, on: true } } });
    } },

  /* ---------------- GERİ DÖNÜŞ: KINA GECESİ ---------------- */
  { id: 'S10', ton: 'ani', ortam: 'kina', giris: { tip: 'beyaz', sure: 0.9 }, rep: [['L10', 1.3]], son: 0.6, ses: [['gecis', 0.0, -6]],
    kam: { a: { x: 0, y: -150, z: 3.0 }, b: { x: 0, y: -140, z: 3.6 } },
    ciz(ctx, c) {
      salon(ctx, c); misafirler(ctx, c, { bakis: 0 });
      zeynepKoltuk(ctx, c, { ifade: 'mutlu', gozyasi: 0.4, bas: 0 });
      selinYan(ctx, c, { ifade: 'mutlu', eller: { sol: { x: -2 - 5 * Math.abs(Math.cos(c.T * 5.8)), y: 34, on: true }, sag: { x: 2 + 5 * Math.abs(Math.cos(c.T * 5.8)), y: 34, on: true } } });
    } },

  { id: 'S11', ton: 'ani', ortam: 'kina', rep: [['L11', 0.25]], son: 0.4,
    kam: { a: { x: 0, y: -104, z: 10.5 }, b: { x: 0, y: -106, z: 11.5 } },
    kesler: [['L11+2.4', { a: { x: 0, y: -111, z: 24 }, b: { x: 0, y: -112, z: 27 } }]],
    ciz(ctx, c) { salon(ctx, c); zeynepKoltuk(ctx, c, { ifade: c.kes ? 'aglamakli' : 'mutlu', gozyasi: anim(c.t, [[0, 0.5], [3, 1]]), nod: 0.1, bakY: 0.2, kizar: 0.6 }); } },

  { id: 'S12', ton: 'ani', ortam: 'kina', rep: [['L12', 0.2], ['L13', 0.15]], son: 0.4,
    kam: { a: { x: -36, y: -122, z: 8.6 }, b: { x: -32, y: -122, z: 9.4 } },
    kesler: [['L13-0.05', { a: { x: 0, y: -111, z: 21 }, b: { x: 0, y: -111, z: 23 } }]],
    ciz(ctx, c) {
      salon(ctx, c);
      const gul = c.kes === 1;
      selinYan(ctx, c, { ifade: 'mutlu', bas: 0.45, govde: 0.15, govdeEgim: 0.25, bakX: 0.4, eller: { sol: { x: -18, y: 58 }, sag: { x: 14, y: 30, on: true } } });
      zeynepKoltuk(ctx, c, { ifade: gul ? 'mutlu' : 'aglamakli', gozyasi: gul ? 0.55 : 0.9, bas: -0.35, bakX: -0.4, kizar: 0.6 });
    } },

  { id: 'S13', ton: 'ani', ortam: 'kina', rep: [['L14', 0.6]], son: 0.5,
    kam: { a: { x: 120, y: -140, z: 4.6 }, b: { x: 40, y: -135, z: 4.9 } },
    ciz(ctx, c) {
      salon(ctx, c);
      const nx = anim(c.t, [[0, 230], [c.sure - 0.6, 64, sio]]);
      misafirler(ctx, c, { bakis: nx, alkis: 1 });
      zeynepKoltuk(ctx, c, { ifade: 'merakli', bas: 0.4, bakX: 0.5 });
      selinYan(ctx, c, { ifade: 'merakli', bas: 0.6, bakX: 0.5 });
      nerminTepsi(ctx, c, { x: nx, y: 26, s: 1.04, ifade: 'tatli', bas: -0.35, govde: -0.4, yuru: nx > 66 ? 1 : 0, faz: c.t * TAU * 0.85, adimX: 6 });
    } },

  { id: 'S14', ton: 'ani', ortam: 'kina', rep: [['L15', 0.25]], son: 0.45,
    kam: { a: { x: 60, y: -112, z: 15 }, b: { x: 60, y: -116, z: 17 } },
    ciz(ctx, c) {
      salon(ctx, c);
      nerminTepsi(ctx, c, { x: 64, y: 26, s: 1.04, ifade: 'tatli', bas: -0.3, govde: -0.3, bakX: -0.4, bakY: 0.3, nod: 0.12, isik: { dx: 0.2, dy: -0.9 } });
      isikTopu(ctx, 60, -64, 70, '#ffb050', 0.25);
    } },

  { id: 'S15', ton: 'ani', ortam: 'kina', rep: [['L16', 0.6]], son: 0.9, ses: [['altin', 1.7, -3]], zemin: '#14070a',
    kam: { a: { x: 0, y: -10, z: 7.2 }, b: { x: 0, y: -4, z: 8.0 } },
    ciz(ctx, c) {
      const s = c.sure;
      insertAvuc(ctx, c, { altinAn: 1.7 / s, kinaAn: Math.min(0.9, 3.0 / s),
        elYol: k => { const t = k * s; return anim(t, [[0.2, 0], [1.6, 1, eo], [2.1, 1], [2.9, 0]]); } });
    } },

  { id: 'S16', ton: 'ani', ortam: 'kina_kis', rep: [['L17', 0.35]], son: 0.5, ses: [['fisilti_dua', 0.1, -9]],
    kam: { a: { x: 61, y: -118, z: 30 }, b: { x: 61, y: -117, z: 35 } },
    kesler: [['L17+2.9', { a: { x: 0, y: -112, z: 22 }, b: { x: 0, y: -113, z: 25 } }]],
    ciz(ctx, c) {
      salon(ctx, c);
      if (c.kes) { zeynepKoltuk(ctx, c, { ifade: 'endiseli', bas: 0.25, bakX: 0.55, bakY: 0.1, gozyasi: 0.4, kirpEk: [c.T - c.t + 4.0] }); return; }
      const t = c.T, m = Math.abs(Math.sin(t * 13)) * 0.5 + Math.abs(Math.sin(t * 7.3)) * 0.25;
      nerminTepsi(ctx, c, { x: 64, y: 26, s: 1.04, ifade: 'soguk', bas: -0.25, govde: -0.3, bakX: -0.3, bakY: 0.6, nod: 0.25, tepsi: false, isik: { dx: 0.2, dy: -0.9 },
        agiz: { acik: 0.12 + m * 0.35, sekil: 'AEUOM'[Math.floor(t * 9) % 5] } });
      isikTopu(ctx, 60, -100, 50, '#ffb050', 0.2);
    } },

  { id: 'S18', ton: 'ani', ortam: 'kina_kis', rep: [['L18', 0.3]], son: 0.4,
    kam: { a: { x: 26, y: -118, z: 9.5 }, b: { x: 24, y: -120, z: 10.8 } },
    kesler: [['L18+2.6', { a: { x: 2, y: -108, z: 20 }, b: { x: 4, y: -110, z: 23 } }]],
    ciz(ctx, c) {
      salon(ctx, c);
      const ok = Math.sin(c.t * 1.6) * 3;
      zeynepKoltuk(ctx, c, { ifade: c.kes ? 'korkmus' : 'endiseli', bas: 0.35, bakX: 0.5, bakY: -0.2, gozyasi: 0.45, nefesHiz: 2.2 });
      kisi(ctx, N, { x: 48, y: 22, s: 1.02, kiyafet: 'nermin', isik: isikMum, ifade: 'hayran', bas: -0.45, govde: -0.35, govdeEgim: -0.15, bakX: -0.5, bakY: 0.35,
        eller: { sol: { x: -33, y: 24 + ok, on: true, dis: 1 }, sag: { x: 4, y: 52 } } });
    } },

  { id: 'S19', ton: 'ani', ortam: 'kina_kis', rep: [['L19', 0.2]], son: 0.8, ses: [['vurgu', 'L19$+0.05', -4]],
    kam: { a: { x: 47, y: -125, z: 22 }, b: { x: 47, y: -126, z: 26 }, e: eo },
    ciz(ctx, c) {
      salon(ctx, c);
      const don = anim(c.t, [[c.sure - 1.4, 0], [c.sure - 0.7, 1]]);
      kisi(ctx, N, { x: 48, y: 22, s: 1.02, kiyafet: 'nermin', isik: { dx: 0.2, dy: -0.9 }, ifade: ifadeKaris('hayran', 'soguk', don), bas: -0.35, govde: -0.35, bakX: lerp(-0.5, -0.1, don), bakY: lerp(0.35, 0, don),
        eller: { sol: { x: -33, y: 26, on: true, dis: 1 }, sag: { x: 4, y: 52 } } });
    } },

  { id: 'S20', ton: 'ani', ortam: 'kina_kis', sure: 1.6,
    kam: { a: { x: -66, y: -142, z: 22 }, b: { x: -66, y: -143, z: 24 } },
    ciz(ctx, c) { salon(ctx, c); selinYan(ctx, c, { ifade: 'supheli', bas: 0.55, bakX: 0.6, kirpEk: [0.9] }); } },

  { id: 'S21', ton: 'ani', ortam: 'kina_gec', giris: { tip: 'karart', sure: 0.7 }, rep: [['L20', 0.6], ['L21', 0.3]], son: 0.5,
    kam: { a: { x: -34, y: -124, z: 9.2 }, b: { x: -30, y: -122, z: 10 } },
    kesler: [['L20+2.2', { a: { x: -60, y: -140, z: 20 }, b: { x: -60, y: -140, z: 22 } }], ['L21-0.05', { a: { x: 0, y: -111, z: 20 }, b: { x: 0, y: -111, z: 22 } }]],
    ciz(ctx, c) {
      salon(ctx, c);
      const z = c.kes === 2;
      selinYan(ctx, c, { ifade: z ? 'endiseli' : 'ciddi', bas: 0.5, govde: 0.2, govdeEgim: 0.35, bakX: 0.45, eller: { sol: { x: -18, y: 58 }, sag: { x: 16, y: 26, on: true } } });
      zeynepKoltuk(ctx, c, { duvak: 0, ifade: z ? 'tatli' : 'merakli', bas: -0.4, bakX: -0.45, gozyasi: 0.2 });
    } },

  { id: 'S22', ton: 'ani', ortam: 'kina_gec', rep: [['L22', 0.3]], son: 0.5,
    kam: { a: { x: 150, y: -128, z: 10.5 }, b: { x: 150, y: -130, z: 11.5 } },
    ciz(ctx, c) {
      salon(ctx, c);
      const r = kisi(ctx, N, { x: 150, y: 12, kiyafet: 'nermin', isik: isikMum, ifade: 'tatli', bas: -0.35, govde: -0.15, bakX: -0.4, eller: { sol: { x: -14, y: 40, on: true }, sag: { x: 18, y: 58 } } });
      omuzCanta(ctx, r, c.lw);
    } },

  { id: 'S23', ton: 'ani', ortam: 'kina_gec', rep: [['L23', 0.3]], son: 0.7, cikis: { sure: 0.6 },
    kam: { a: { x: 0, y: -112, z: 19 }, b: { x: 0, y: -113, z: 22 } },
    kesler: [['L23+2.3', { a: { x: 150, y: -132, z: 15 }, b: { x: 150, y: -133, z: 17 } }]],
    ciz(ctx, c) {
      salon(ctx, c);
      if (c.kes) { const r = kisi(ctx, N, { x: 150, y: 12, kiyafet: 'nermin', isik: isikMum, ifade: 'tatli', bas: -0.45, govde: -0.15, bakX: -0.5, eller: { sol: { x: -14, y: 40, on: true }, sag: { x: 18, y: 58 } } }); omuzCanta(ctx, r, c.lw); return; }
      zeynepKoltuk(ctx, c, { duvak: 0, ifade: 'tatli', bas: 0.3, bakX: 0.5, gozyasi: 0.6, kizar: 0.4 });
    } },

  /* ---------------- O GECE: ODA ---------------- */
  { id: 'S24', ton: 'ani_gece', ortam: 'gece', giris: { tip: 'karart', sure: 0.8 }, rep: [['L24', 0.5]], son: 0.4, ses: [['anahtar', 0.9, -4]],
    kam: { a: { x: 0, y: -10, z: 5.8 }, b: { x: 0, y: 4, z: 6.4 } },
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.6, 0], [1.1, PI / 2]]) }); } },

  { id: 'S25', ton: 'ani_gece', ortam: 'gece', sure: 2.8, ses: [['saat', 0.0, -12]],
    kam: { a: { x: 0, y: -150, z: 4.3 }, b: { x: 0, y: -140, z: 4.8 } },
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'bos', kirp: 1, nefesHiz: 5 }, { gece: true }); ayPerdesi(ctx); } },

  { id: 'S26', ton: 'ani_gece', ortam: 'gece', sure: 1.9, ses: [['kalp', 0.2, -10]],
    kam: { a: { x: 0, y: 0, z: 5.2 }, b: { x: 0, y: 0, z: 5.9 } },
    ciz(ctx, c) { insertSaat(ctx, c, { saat: 3.0 }); } },

  { id: 'S27', ton: 'ani_gece', ortam: 'gece', sure: 2.6, ses: [['kapi_kolu', 0.3, -3]],
    kam: { a: { x: 10, y: -70, z: 6.2 }, b: { x: 10, y: -70, z: 7 } },
    ciz(ctx, c) { insertKol(ctx, c, { kolAci: anim(c.t, [[0.4, 0], [1.9, 0.55, sio], [2.4, 0.5]]), aci: PI / 2 }); } },

  { id: 'S28', ton: 'ani_gece', ortam: 'gece', rep: [['L25', 0.9]], son: 0.4, ses: [['nefes_korku', 0.55, -8]],
    kam: { a: { x: 0, y: -88, z: 24 }, b: { x: 0, y: -88, z: 26 } },
    kesler: [['L25+2.2', { a: { x: 0, y: -84, z: 42 }, b: { x: 0, y: -84, z: 46 } }]],
    ciz(ctx, c) {
      const ac = c.t > 0.55;
      yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: ac ? 'dehset' : 'bos', kirp: ac ? 0 : 1, kirpYok: true, bakX: c.kes ? -0.1 : 0.5, bakY: c.kes ? -0.4 : 0, gozyasi: ac ? anim(c.t, [[0.6, 0.3], [4, 1]]) : 0, nefesHiz: 1.1, nefesGenlik: 0.5, mikro: 0.2 }, { gece: true });
    } },

  { id: 'S29', ton: 'ani_gece', ortam: 'gece', sure: 1.8, ses: [['anahtar', 0.4, -3]],
    kam: { a: { x: 0, y: -4, z: 6.4 }, b: { x: 0, y: 6, z: 7.2 } },
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.4, PI / 2], [0.95, 0]]) }); } },

  { id: 'S30', ton: 'ani_gece', ortam: 'gece', sure: 3.0, ses: [['kapi_gicirti', 0.2, -3]],
    kam: { a: { x: 186, y: -132, z: 6.8 }, b: { x: 190, y: -130, z: 7.6 } },
    ciz(ctx, c) {
      const ac = anim(c.t, [[0.2, 0], [2.2, 0.75, sio]]);
      oda(ctx, c, { gece: true, kapiAci: ac, anahtar: true, koridorIsik: 1,
        kapiArkasi: g => { kisi(g, N, { x: 194, y: -30, s: 0.96, kiyafet: 'nermin', siluet: 0.96, kenar: 'rgba(233,200,138,0.9)', golge: 0, ifade: 'soguk', agizKapali: true, mikro: 0.1, eller: { sol: { x: -19, y: 60 }, sag: { x: 19, y: 60 } } }); } });
    } },

  { id: 'S31', ton: 'ani_gece', ortam: 'gece', rep: [['L26', 0.9]], son: 0.5, ses: [['adim', 0.0, -8]],
    kam: { a: { x: 34, y: -112, z: 8.6 }, b: { x: 28, y: -106, z: 9.8 } },
    ciz(ctx, c) {
      yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'dehset', kirpYok: true, bakX: 0.6, bakY: -0.3, gozyasi: 1, nefesHiz: 1.1, nefesGenlik: 0.4, mikro: 0.1 }, { gece: true });
      ayPerdesi(ctx, 0.8);
      const yak = anim(c.t, [[0, 0], [1.4, 1, eo]]);
      kisi(ctx, N, { x: lerp(96, 76, yak), y: 40, s: 1.14, kiyafet: 'nermin', siluet: 0.96, kenar: 'rgba(170,190,255,0.85)', kenarDx: -6, kenarDy: -2, golge: 0, govdeEgim: lerp(0.05, 0.4, yak), egim: -0.2, bas: -0.5, govde: -0.45, agizKapali: true, mikro: 0.1,
        eller: { sol: { x: -60, y: lerp(64, 28, yak), on: true, dis: 1 }, sag: { x: 12, y: 58 } } });
    } },

  { id: 'S32', ton: 'ani_gece', ortam: 'gece', sure: 2.9, ses: [['makas', 1.55, -1], ['stinger', 1.95, -7]],
    kam: { a: { x: 0, y: -20, z: 4.8 }, b: { x: 10, y: -10, z: 5.6 } }, sars: 0.8,
    ciz(ctx, c) { insertMakas(ctx, c, { kesAn: 1.8 / c.sure }); } },

  { id: 'S33', ton: 'ani_gece', ortam: 'gece', sure: 2.0, cikis: { sure: 0.9 },
    kam: { a: { x: 0, y: -84, z: 30 }, b: { x: 0, y: -84, z: 34 } },
    ciz(ctx, c) { yatakZeynep(ctx, c, { yat: 1, kesik: false, ifade: 'dehset', kirpYok: true, bakX: 0.3, gozyasi: 1, mikro: 0.05, nefesHiz: 1, nefesGenlik: 0.3 }, { gece: true }); } },

  /* ---------------- BUGÜN: ODA ---------------- */
  { id: 'S34', ton: 'soguk', ortam: 'sabah_kis', giris: { tip: 'karart', sure: 0.6 }, rep: [['L27', 0.8]], son: 0.5,
    kam: { a: { x: 0, y: -111, z: 17 }, b: { x: 0, y: -111, z: 19.5 } },
    ciz(ctx, c) { aynaYakin(ctx, c, { z: { kesik: true, ifade: 'bos', gozyasi: 0.8, bakY: 0.05, eller: { sol: { x: -19, y: 60 }, sag: { x: 19, y: 60 } } } }); } },

  { id: 'S35', ton: 'soguk', ortam: 'sabah_kis', rep: [['L28', 0.75]], son: 0.35, ses: [['kapi_vurma', 0.1, -2]],
    kam: { a: { x: -40, y: -134, z: 7.2 }, b: { x: -36, y: -134, z: 7.8 } },
    ciz(ctx, c) {
      oda(ctx, c);
      const don = anim(c.t, [[0.25, 0], [0.7, 1]]);
      kisi(ctx, Z, { x: -60, y: 6, kiyafet: 'gecelik', kesik: true, govde: lerp(-0.4, 0.4, don), bas: lerp(-0.6, 0.8, don), ifade: 'korkmus', bakX: 0.6, gozyasi: 0.6, isik: isikPencere,
        eller: { sol: { x: -8, y: 34, on: true }, sag: { x: 6, y: 32, on: true } } });
    } },

  { id: 'S36', ton: 'soguk', ortam: 'sabah_kis', sure: 1.5, ses: [['anahtar', 0.3, -4]],
    kam: { a: { x: 0, y: -6, z: 6.2 }, b: { x: 0, y: 2, z: 6.6 } },
    ciz(ctx, c) { insertKilit(ctx, c, { aci: anim(c.t, [[0.3, PI / 2], [0.8, 0]]) }); } },

  { id: 'S37', ton: 'soguk', ortam: 'sabah_kis', rep: [['L29', 0.95]], son: 0.4, ses: [['kapi_gicirti', 0.0, -12]],
    kam: { a: { x: 150, y: -140, z: 7.2 }, b: { x: 150, y: -142, z: 8.2 } },
    ciz(ctx, c) {
      const gir = anim(c.t, [[0.0, 0], [0.8, 1, eo]]);
      const sok = anim(c.t, [[0.8, 0], [1.05, 1, eo]]);
      oda(ctx, c, { kapiAci: 0.9 });
      kisi(ctx, S, { x: lerp(196, 150, gir), y: lerp(-24, 4, gir), s: lerp(0.97, 1, gir), kiyafet: 'selin', golge: 0.15, ifade: ifadeKaris('mutlu', 'dehset', sok), bas: -0.45, govde: -0.3, bakX: -0.5,
        eller: sok > 0.5 ? { sol: { x: -6, y: -12, on: true }, sag: { x: 8, y: 30, on: true } } : undefined, yuru: gir < 1 ? 1 : 0, faz: c.t * 7, isik: isikPencere });
    } },

  { id: 'S38', ton: 'soguk', ortam: 'sabah_kis', rep: [['L30', 0.2]], son: 0.45,
    kam: { a: { x: 36, y: -132, z: 8.0 }, b: { x: 32, y: -132, z: 8.8 } },
    kesler: [['L30+2.2', { a: { x: -10, y: -136, z: 20 }, b: { x: -10, y: -137, z: 23 } }]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      kisi(ctx, S, { x: 82, y: 6, kiyafet: 'selin', golge: 0.15, ifade: 'korkmus', bas: -0.5, govde: -0.3, bakX: -0.5, isik: isikPencere, eller: { sol: { x: -24, y: 30, on: true }, sag: { x: 16, y: 56 } } });
      kisi(ctx, Z, { x: -10, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.55, ifade: 'aglamakli', bakX: 0.5, gozyasi: 1, isik: isikPencere,
        eller: { sol: { x: -10, y: -10, on: true }, sag: { x: 12, y: -14, on: true } } });
    } },

  { id: 'S39', ton: 'soguk', ortam: 'sabah_kis', rep: [['L31', 0.35], ['L32', 0.45]], son: 0.45,
    kam: { a: { x: 36, y: -128, z: 13 }, b: { x: 38, y: -130, z: 15 } },
    kesler: [['L32-0.1', { a: { x: 44, y: -134, z: 22 }, b: { x: 44, y: -135, z: 25 } }]],
    ciz(ctx, c) {
      yatakZeynep(ctx, c, { yat: 0, alfa: 0 });
      const b = c.kes === 1;
      const r = kisi(ctx, S, { x: 44, y: 22, s: 1.04, kiyafet: 'selin', golge: 0, ifade: b ? 'korkmus' : 'supheli', bas: b ? -0.4 : 0.0, nod: b ? 0 : 0.3, bakY: b ? 0 : 0.5, bakX: b ? -0.5 : 0, isik: isikPencere,
        eller: { sol: { x: -4, y: 20, on: true }, sag: { x: 16, y: 56 } } });
      const [x, y] = r.el.sol;
      ctx.strokeStyle = '#b3121f'; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 2); for (let i = 0; i <= 20; i++) { const u = i / 20; ctx.lineTo(x + Math.sin(u * 9 + c.T * 2) * 1.6, y - 2 + u * 22); } ctx.stroke();
    } },

  { id: 'S40', ton: 'soguk', ortam: 'sabah_kis', rep: [['L33', 0.7]], son: 0.5, ses: [['vurgu', 0.4, -8]],
    kam: { a: { x: 92, y: -150, z: 4.5 }, b: { x: 100, y: -146, z: 4.9 } },
    ciz(ctx, c) {
      const gel = anim(c.t, [[0, 0], [0.7, 1]]);
      oda(ctx, c, { kapiAci: 0.9 });
      kapidakiNermin(ctx, c, { ifade: 'tatli', bas: -0.3, bakX: -0.5, alfa: 1, x: lerp(214, 194, gel) });
      kisi(ctx, S, { x: 92, y: 8, kiyafet: 'selin', golge: 0.15, ifade: 'korkmus', bas: lerp(-0.5, 0.6, gel), govde: -0.2, bakX: 0.5, isik: isikPencere });
      kisi(ctx, Z, { x: 4, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.6, ifade: 'korkmus', bakX: 0.6, gozyasi: 0.9, isik: isikPencere,
        eller: { sol: { x: -8, y: 30, on: true }, sag: { x: 6, y: 28, on: true } } });
    } },

  { id: 'S41', ton: 'soguk', ortam: 'sabah_kis', sure: 1.3,
    kam: { a: { x: -12, y: -136, z: 22 }, b: { x: -12, y: -137, z: 25 } },
    ciz(ctx, c) { oda(ctx, c, { kapiAci: 0.9 }); kisi(ctx, Z, { x: -12, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.7, ifade: 'dehset', bakX: 0.7, gozyasi: 0.9, isik: isikPencere }); } },

  { id: 'S42', ton: 'soguk', ortam: 'sabah_kis', rep: [['L34', 0.25], ['L35', 0.35]], son: 0.5,
    kam: { a: { x: 186, y: -152, z: 12 }, b: { x: 188, y: -154, z: 13 } },
    kesler: [['L35-0.05', { a: { x: 190, y: -170, z: 21 }, b: { x: 190, y: -171, z: 24 } }]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      const r = kapidakiNermin(ctx, c, { ifade: c.t < 1.2 ? 'sasirmis' : 'sinsi', bas: -0.35, bakX: -0.55, bakY: c.t > 1.0 && c.t < 2.2 ? -0.3 : 0, eller: { sol: { x: -12, y: 42, on: true }, sag: { x: 18, y: 58 } } });
      omuzCanta(ctx, r, c.lw);
    } },

  { id: 'S43', ton: 'soguk', ortam: 'sabah_kis', sure: 2.8, ses: [['canta', 0.35, -4], ['stinger', 1.05, -5]],
    kam: { a: { x: 0, y: -40, z: 4.8 }, b: { x: 0, y: -60, z: 5.8 } }, sars: 0.9,
    ciz(ctx, c) { insertCanta(ctx, c, { cik: k => anim(k * c.sure, [[0.3, 0], [1.2, 1, eo], [2.8, 1]]) }); } },

  { id: 'S44', ton: 'soguk', ortam: 'sabah_kis', rep: [['L36', 0.35]], son: 0.5,
    kam: { a: { x: -10, y: -147, z: 36 }, b: { x: -10, y: -147, z: 44 } },
    ciz(ctx, c) { oda(ctx, c, { kapiAci: 0.9 }); kisi(ctx, Z, { x: -12, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.4, bas: 0.55, ifade: 'dehset', bakX: 0.6, bakY: 0.4, gozyasi: 1, kirpYok: true, mikro: 0.4, isik: isikPencere }); } },

  { id: 'S45', ton: 'soguk', ortam: 'sabah_kis', rep: [['L37', 0.45]], son: 0.5,
    kam: { a: { x: 190, y: -158, z: 17 }, b: { x: 192, y: -160, z: 20 } },
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.9 });
      const r = kapidakiNermin(ctx, c, { govde: 2.6, bas: anim(c.t, [[0, 2.6], [0.4, 0.55]]), ifade: 'sinsi', bakX: -0.6, eller: { sol: { x: -18, y: 58 }, sag: { x: 10, y: 44, on: true } } });
    } },

  { id: 'S46', ton: 'soguk', ortam: 'sabah_kis', rep: [['L38', 0.7]], son: 1.3, cikis: { sure: 1.0 },
    kam: { a: { x: -20, y: -138, z: 9 }, b: { x: -16, y: -140, z: 13 }, e: k => k },
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.55 });
      kisi(ctx, Z, { x: -12, y: 14, s: 1.02, kiyafet: 'gecelik', kesik: true, govde: 0.15, bas: 0.1, ifade: 'aglamakli', bakX: 0.1, bakY: 0.1, nod: 0.08, gozyasi: 1, isik: isikPencere,
        eller: { sol: { x: -8, y: 46, on: true }, sag: { x: 8, y: 46, on: true } } });
    } },

  { id: 'S47', ton: 'eskiz', ortam: null, sure: 6.8, ses: [['kalem', 0.25, -6]], altyaziYok: true, zemin: '#f2ead8', giris: { tip: 'karart', sure: 0.6 }, sars: 0,
    kam: { a: { x: 20, y: -10, z: 3.9 }, b: { x: 20, y: -10, z: 4.1 } },
    ciz(ctx, c) { insertEskiz(ctx, c); } },
  ],
};
