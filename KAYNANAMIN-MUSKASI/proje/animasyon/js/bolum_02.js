/* KAYNANAMIN MUSKASI — 2. Bölüm: "Gelinliğimin Astarına Dikilmiş Muska"  (~2,5 dk)
   Düğün sabahı, Zeynep'in baba evindeki odası. Gelinliğin astarında kırmızı iple dikilmiş muska.
   Kural: duyulan her replik ekranda konuşan karakterin ağzından çıkar. İstisna: kapı arkasından seslenen Nermin (S16).
   Yerleşim (ODA): Selin x=-44, Zeynep x=26, komodin 74..122 (çekmece), kapı 152..236. */
'use strict';
const ZX = 26, SX = -44;
const gelin = (o = {}) => ({ x: ZX, y: 12, s: 1.02, kiyafet: 'gelinlik', kesik: true, duvak: 1, duvakTip: 'beyaz', isik: isikPencere, golge: 0.15, ...o });
const selin2 = (o = {}) => ({ x: SX, y: 8, kiyafet: 'selin', isik: isikPencere, golge: 0.15, bas: 0.4, ...o });
// Ayna: yansımada Zeynep (gelinlikli) ve omzunun arkasında Selin
function aynaGelin(ctx, c, oz = {}, os = {}) {
  desenliDuvar(ctx, -200, 200, -500, 300, '#ead6c0', '#d6bea2', 26, 'cicek', c.lw);
  const cx = 0, cy = -118, rx = 56, ry = 78;
  const fr = new Path2D(); fr.ellipse(cx, cy, rx + 9, ry + 9, 0, 0, TAU);
  boya(ctx, fr, '#b07a48', { r: '#8a5a34', dx: 3, dy: 0 }, KONTUR, c.lw);
  const cam = new Path2D(); cam.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.save(); ctx.clip(cam);
  ctx.fillStyle = '#d9c7b2'; ctx.fillRect(-200, -300, 400, 400);
  desenliDuvar(ctx, -200, 200, -300, -10, '#ddc8b0', '#ccb397', 26, 'cicek', c.lw);
  ctx.fillStyle = rgba('#fff5e0', 0.5); ctx.fillRect(-80, -240, 50, 90);
  kisi(ctx, S, { x: 30, y: 30, s: 0.96, kiyafet: 'selin', isik: { dx: 0.7, dy: 0.5 }, bas: -0.3, bakX: -0.4, ...os });
  kisi(ctx, Z, { x: -8, y: 40, kiyafet: 'gelinlik', kesik: true, duvak: 1, duvakTip: 'beyaz', isik: { dx: 0.7, dy: 0.5 }, ...oz });
  ctx.fillStyle = rgba('#e8f0f2', 0.1); ctx.fillRect(-200, -300, 400, 400);
  ctx.fillStyle = rgba('#ffffff', 0.14); ctx.beginPath(); ctx.moveTo(cx - rx, cy - 10); ctx.lineTo(cx - 10, cy - ry); ctx.lineTo(cx + 8, cy - ry); ctx.lineTo(cx - rx, cy + 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = c.lw; ctx.stroke(cam);
  kutuCiz(ctx, -140, -8, 280, 10, '#a06c42', '#7d5232', c.lw, 2);
  kutuCiz(ctx, -132, 2, 264, 60, '#8f5e38', '#704628', c.lw, 1);
}
// Komodinin üstündeki çanta
function cantaKomodin(ctx, lw) {
  const p = new Path2D(); p.roundRect(84, -84, 30, 22, 5); boya(ctx, p, '#5a3a24', { r: '#3e2616', dx: 2, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(90, -83); ctx.quadraticCurveTo(99, -100, 108, -83); ctx.stroke();
  ctx.save(); ctx.clip(p); ctx.strokeStyle = '#b8873e'; ctx.lineWidth = 0.8; for (let x = 88; x < 116; x += 6) { ctx.beginPath(); ctx.moveTo(x, -78); ctx.lineTo(x + 3, -74); ctx.lineTo(x, -70); ctx.lineTo(x - 3, -74); ctx.closePath(); ctx.stroke(); } ctx.restore();
}
// Elde iğne + sarkan kırmızı iplik
function igneTut(ctx, el, lw, t) {
  const [x, y] = el;
  ctx.strokeStyle = '#d6dbe4'; ctx.lineWidth = 0.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 1, y - 2); ctx.lineTo(x + 5, y - 7); ctx.stroke();
  ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(x - 0.6, y - 2.4); ctx.quadraticCurveTo(x - 4 + Math.sin(t * 2) * 1.5, y + 6, x - 1 + Math.sin(t * 1.6) * 2, y + 14); ctx.stroke();
}
function muskaElde(ctx, el, lw, s = 0.15) { muskaCiz(ctx, el[0], el[1] - 6 * s / 0.15, s, lw, {}); }

const BOLUM = {
  no: 2, baslik: 'Gelinliğimin Astarına Dikilmiş Muska', ritim: 1.7, sureCarpan: 1.15,
  muzik: [
    { ad: 'tema', bas: 'S01', son: 'S02', ofset: 8, db: -22, giris: 2.0, cikis: 1.2 },
    { ad: 'drone', bas: 'S08', son: 'S15', ofset: 0, db: -18, giris: 1.2, cikis: 1.0, efekt: true },
    { ad: 'drone', bas: 'S22', son: 'S25', ofset: 3, db: -18, giris: 1.0, cikis: 1.0, efekt: true },
    { ad: 'drone', bas: 'S28', son: 'S35', ofset: 6, db: -15, giris: 1.0, cikis: 0.8, efekt: true },
    { ad: 'tema', bas: 'S36', son: 'S36', ofset: 40, db: -17, giris: 1.0, cikis: 2.0 },
  ],
  cekimler: [
  /* ================= AYNA ================= */
  { id: 'S01', ton: 'sabah', ortam: 'gelin_sabah', giris: { tip: 'karart', sure: 1.0 }, rep: [['L01', 1.1]], son: 0.3,
    yazi: [{ metin: 'Kaynanamın Muskası', alt: '2. Bölüm', a: 0.3, b: 'L01+2.0', boy: 72 }],
    kam: [[0, K(-6, -112, 17)], ['L01-0.4', K(-6, -112, 18)], ['L01+0.4', K(10, -114, 14.5)], ['son', K(10, -114, 16)]],
    ciz(ctx, c) {
      const g = jest(c.t, 1);
      aynaGelin(ctx, c, { ifade: 'endiseli', bas: 0.05, bakX: 0.1, bakY: 0.1, gozyasi: 0.3 },
        { ifade: 'gulumseme', eller: { sol: { x: -20 - g * 3, y: -4 - g * 6, on: true }, sag: { x: -6, y: 10, on: true } } });
    } },

  { id: 'S02', ton: 'sabah', ortam: 'gelin_sabah', rep: [['L24', 0.3], ['L25', 0.25]], son: 0.35,
    kam: [[0, K(14, -138, 13)], ['L24$-0.3', K(12, -138, 14)], ['L25', K(-36, -144, 13)], ['son', K(-38, -144, 14)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ ifade: c.t > c.zc('L25') ? 'gulumseme' : 'endiseli', bakX: 0.5, eller: { sol: { x: -18, y: 58 }, sag: { x: 18 + jest(c.t, 4), y: 34 - jest(c.t, 8, 1), on: true } } }));
      kisi(ctx, Z, gelin({ ifade: 'aglamakli', bas: -0.3, bakX: -0.4, gozyasi: 0.6, eller: { sol: { x: -8, y: 46, on: true }, sag: { x: 8, y: 46, on: true } } }));
    } },

  { id: 'S03', ton: 'sabah', ortam: 'gelin_sabah', rep: [['L02', 0.35]], son: 0.3,
    kam: [[0, K(26, -70, 8)], ['L02', K(26, -78, 8.5)], ['L02+1.6', K(26, -138, 15), sio], ['son', K(26, -139, 17)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, Z, gelin({ ifade: 'endiseli', bas: 0.05, nod: c.t < c.zc('L02+1.6') ? 0.35 : 0.05, bakY: c.t < c.zc('L02+1.6') ? 0.6 : 0, gozyasi: 0.3,
        eller: { sol: { x: -10, y: 48 - jest(c.t, 4), on: true }, sag: { x: 12, y: 46, on: true } } }));
    } },

  { id: 'S04', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L03', 0.2]], son: 0.3, ses: [['vurgu', 'L03+0.1', -8]], darbe: [['L03+0.1', 0.5]],
    kam: [[0, K(26, -138, 17)], ['L03', K(26, -138, 18)], ['L03+0.3', K(26, -136, 24), eo], ['son', K(26, -136, 26)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const a = anim(c.t, [[c.zc('L03'), 0], [c.zc('L03') + 0.3, 1]]);
      kisi(ctx, Z, gelin({ ifade: a > 0.5 ? 'korkmus' : 'endiseli', kirpEk: [c.T - c.t + c.zc('L03') + 0.1], bas: 0.12, gozyasi: 0.35,
        eller: { sol: { x: -10, y: 48, on: true }, sag: { x: lerp(12, 10, a), y: lerp(46, 40, a), on: true } } }));
    } },

  { id: 'S05', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L04', 0.25]], son: 0.3,
    kam: [[0, K(-8, -136, 9.5)], ['L04+0.8', K(-6, -128, 10)], ['son', K(0, -110, 11)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const egil = anim(c.t, [[0.1, 0], [1.2, 1, sio]]);
      kisi(ctx, S, selin2({ x: lerp(SX, -10, egil), ifade: c.t > c.zc('L04+1.5') ? 'endiseli' : 'merakli', govdeEgim: 0.55 * egil, nod: 0.35 * egil, bas: 0.3, bakX: 0.4, bakY: 0.5 * egil,
        eller: { sol: { x: -16, y: 56 }, sag: { x: 22, y: lerp(40, 22, egil), on: true } } }));
      kisi(ctx, Z, gelin({ ifade: 'korkmus', bas: -0.25, nod: 0.25, bakX: -0.3, bakY: 0.5, gozyasi: 0.4, eller: { sol: { x: -10, y: 48, on: true }, sag: { x: 10, y: 40, on: true } } }));
    } },

  { id: 'S06', ton: 'soguk', ortam: 'gelin_gergin', sure: 2.4, ses: [['kumas', 0.4, -8]],
    kam: [[0, K(0, 0, 6.2)], ['son', K(4, 10, 7.4)]],
    ciz(ctx, c) { insertAstar(ctx, c, { dikis: 1, parmak: anim(c.t, [[0.2, 0], [1.0, 1, eo], [1.8, 0.85]]) }); } },

  { id: 'S07', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L05', 0.2]], son: 0.3,
    kam: [[0, K(-12, -128, 17)], ['son', K(-12, -128, 19)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ x: -10, ifade: 'ciddi', govdeEgim: 0.55, nod: -0.15, bas: 0.25, bakX: 0.3, bakY: -0.6, eller: { sol: { x: -16, y: 56 }, sag: { x: 26, y: 8, on: true } } }));
    } },

  { id: 'S08', ton: 'soguk', ortam: 'gelin_gergin', sure: 3.2, ses: [['dikis_kesme', 0.25, -2], ['vurgu', 2.2, -10]],
    kam: [[0, K(0, -4, 6.4)], ['son', K(0, 6, 7.6)]],
    ciz(ctx, c) {
      const kes = anim(c.t, [[0.2, 0], [1.9, 1]]);
      insertAstar(ctx, c, { dikis: 1 - kes * 0.75, acik: anim(c.t, [[1.9, 0], [2.7, 1, eo]]),
        makas: c.t < 2.1 ? { x: lerp(-40, 40, kes), ac: 0.5 + 0.5 * Math.sin(c.t * 18) } : null });
    } },

  { id: 'S09', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L06', 0.3]], son: 0.3,
    kam: [[0, K(26, -136, 21)], ['son', K(26, -136, 24)]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ ifade: 'korkmus', nod: 0.2, bakY: 0.5, bakX: -0.3, gozyasi: 0.5 })); } },

  { id: 'S10', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L07', 0.3]], son: 0.35,
    kam: [[0, K(-20, -132, 11)], ['L07+0.8', K(-16, -136, 13)], ['son', K(-14, -140, 16)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const kalk = anim(c.t, [[0, 0], [0.9, 1]]);
      const r = kisi(ctx, S, selin2({ x: -10, ifade: 'korkmus', govdeEgim: lerp(0.5, 0.1, kalk), nod: 0.15, bas: 0.15, bakX: 0.2, bakY: 0.5,
        eller: { sol: { x: -16, y: 56 }, sag: { x: 16, y: 24, on: true } } }));
      muskaElde(ctx, r.el.sag, c.lw, 0.15);
    } },

  { id: 'S11', ton: 'soguk', ortam: 'gelin_gergin', sure: 1.8, ses: [['vurgu', 0.2, -10]],
    kam: [[0, K(0, 0, 4.6)], ['son', K(0, 6, 5.6)]],
    ciz(ctx, c) { insertMuska(ctx, c, { ac: 0 }); } },

  { id: 'S12', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L08', 0.2]], son: 0.3,
    kam: [[0, K(26, -136, 20)], ['son', K(26, -136, 23)]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ ifade: 'korkmus', bas: -0.2, bakX: -0.4, gozyasi: 0.6, nefesHiz: 1.8, nefesGenlik: 1.4 })); } },

  { id: 'S13', ton: 'soguk', ortam: 'gelin_gergin', sure: 3.2, ses: [['kagit', 0.15, -3], ['stinger', 1.75, -6]], darbe: [[1.8, 0.6]],
    kam: [[0, K(0, 4, 4.8)], [1.7, K(0, 6, 5.6)], ['son', K(0, 10, 7.4), eo]],
    ciz(ctx, c) { insertMuska(ctx, c, { ac: anim(c.t, [[0.2, 0], [2.3, 1, sio]]) }); } },

  { id: 'S14', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L09', 0.2]], son: 0.3,
    kam: [[0, K(-12, -138, 15)], ['son', K(-12, -140, 20)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const r = kisi(ctx, S, selin2({ x: -10, ifade: 'dehset', bas: 0.3, bakX: 0.45, eller: { sol: { x: -16, y: 56 }, sag: { x: 14, y: 20, on: true } } }));
      muskaElde(ctx, r.el.sag, c.lw, 0.14);
    } },

  { id: 'S15', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L10', 0.15]], son: 0.35, darbe: [['L10', 0.45]],
    kam: [[0, K(26, -134, 18)], ['son', K(26, -135, 24)]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ ifade: 'aglamakli', bas: -0.15, gozyasi: 1, nefesHiz: 1.4, nefesGenlik: 1.6, eller: { sol: { x: -14, y: -6, on: true }, sag: { x: 14, y: -8, on: true } } })); } },

  /* ================= KAYNANA GELİYOR ================= */
  { id: 'S16', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L11', 0.7]], son: 0.25, ses: [['kapi_vurma', 0.1, -2]], darbe: [[0.15, 0.25]],
    kam: [[0, K(40, -140, 4.6)], ['son', K(46, -140, 5)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const don = anim(c.t, [[0.2, 0], [0.6, 1]]);
      const r = kisi(ctx, S, selin2({ x: -10, ifade: 'dehset', bas: lerp(0.3, 0.75, don), bakX: 0.6, eller: { sol: { x: -16, y: 56 }, sag: { x: 14, y: 20, on: true } } }));
      muskaElde(ctx, r.el.sag, c.lw, 0.14);
      kisi(ctx, Z, gelin({ ifade: 'dehset', bas: lerp(-0.1, 0.8, don), govde: 0.3 * don, bakX: 0.6, gozyasi: 0.8 }));
    } },

  { id: 'S17', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L12', 0.1]], son: 0.2,
    kam: [[0, K(-4, -132, 11)], ['son', K(0, -132, 12)]],
    ciz(ctx, c) {
      oda(ctx, c);
      const ver = anim(c.t, [[0.2, 0], [0.9, 1]]);
      const r = kisi(ctx, S, selin2({ x: -10, ifade: 'korkmus', bas: 0.45, bakX: 0.5, govdeEgim: 0.2, eller: { sol: { x: -16, y: 56 }, sag: { x: lerp(14, 26, ver), y: lerp(20, 26, ver), on: true } } }));
      if (ver < 0.95) muskaElde(ctx, r.el.sag, c.lw, 0.14);
      const r2 = kisi(ctx, Z, gelin({ ifade: 'korkmus', bas: -0.3, bakX: -0.4, gozyasi: 0.8, eller: { sol: { x: lerp(-10, -26, ver), y: lerp(48, 28, ver), on: true }, sag: { x: 10, y: 46, on: true } } }));
      if (ver >= 0.95) muskaElde(ctx, r2.el.sol, c.lw, 0.14);
    } },

  { id: 'S18', ton: 'soguk', ortam: 'gelin_gergin', sure: 2.5, ses: [['cekmece', 0.15, -3], ['cekmece', 1.7, -6]],
    kam: [[0, K(0, -60, 3.4)], ['son', K(0, -40, 3.9)]],
    ciz(ctx, c) { insertCekmece(ctx, c, { ac: anim(c.t, [[0.1, 0], [0.5, 1], [1.6, 1], [2.0, 0]]), muska: c.t > 1.05, el: c.t < 1.5 ? anim(c.t, [[0.3, 0], [1.1, 1, eo], [1.5, 0.4]]) : null }); } },

  { id: 'S19', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L13', 2.6]], son: 0.3, ses: [['kapi_normal', 0.1, -6]],
    kam: (yt) => null,
    ciz(ctx, c) {} },

  { id: 'S20', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L14', 0.2]], son: 0.35, darbe: [['L14', 0.25]],
    kam: [[0, K(112, -152, 17)], ['son', K(112, -150, 22)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.85 }); cantaKomodin(ctx, c.lw);
      kisi(ctx, N, { x: 112, y: 8, s: 1.02, kiyafet: 'nermin', isik: isikPencere, golge: 0.15, ifade: 'supheli', bas: -0.45, govde: -0.3, nod: 0.35, bakX: -0.5, bakY: 0.6 });
    } },

  { id: 'S21', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L15', 0.2]], son: 0.3,
    kam: [[0, K(-6, -134, 10.5)], ['L15+0.6', K(10, -136, 12)], ['son', K(14, -137, 14)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.85 });
      kisi(ctx, S, selin2({ x: -10, ifade: 'endiseli', bas: 0.25, bakX: 0.3, bakY: 0.4, nod: 0.1, eller: { sol: { x: -16, y: 56 }, sag: { x: 10, y: 50, on: true } } }));
      kisi(ctx, Z, gelin({ ifade: 'korkmus', bas: 0.45, bakX: 0.5, gozyasi: 0.6, eller: { sol: { x: -6, y: 44 + jest(c.t, 4), on: true }, sag: { x: 8, y: 44, on: true } } }));
    } },

  { id: 'S22', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L16', 0.2]], son: 0.5,
    kam: [[0, K(100, -140, 11)], ['son', K(100, -144, 14)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.85 }); cantaKomodin(ctx, c.lw);
      const al = anim(c.t, [[c.zc('L16$') - 0.6, 0], [c.zc('L16$'), 1]]);
      const r = kisi(ctx, N, { x: 100, y: 10, s: 1.02, kiyafet: 'nermin', isik: isikPencere, golge: 0.15, ifade: 'tatli', bas: -0.45, govde: -0.3, bakX: -0.5,
        eller: { sol: { x: lerp(-10, -4, al), y: lerp(42, 12, al), on: true }, sag: { x: 18, y: 58 } } });
      if (al > 0.5) igneTut(ctx, r.el.sol, c.lw, c.T);
    } },

  { id: 'S23', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L17', 0.5]], son: 0.3,
    kam: [[0, K(48, -116, 10)], ['L17', K(48, -118, 11)], ['son', K(52, -122, 15)]],
    ciz(ctx, c) {
      oda(ctx, c, { kapiAci: 0.85 }); cantaKomodin(ctx, c.lw);
      kisi(ctx, Z, gelin({ ifade: 'dehset', bas: 0.2, bakX: 0.4, bakY: 0.5, nod: 0.15, gozyasi: 0.9, mikro: 0.2 }));
      const dik = Math.sin(c.t * 4.4) * 4;
      const r = kisi(ctx, N, { x: 74, y: 24, s: 1.03, kiyafet: 'nermin', isik: isikPencere, golge: 0.15, ifade: 'sinsi', govdeEgim: -0.55, nod: 0.45, bas: -0.35, bakX: -0.3, bakY: 0.7,
        eller: { sol: { x: -38 + dik, y: 22, on: true }, sag: { x: -24, y: 30, on: true } } });
      igneTut(ctx, r.el.sol, c.lw, c.T);
    } },

  { id: 'S24', ton: 'soguk', ortam: 'gelin_gergin', sure: 2.6, ses: [['igne', 0.1, -2]],
    kam: [[0, K(10, -10, 5.4)], ['son', K(14, 0, 6.6)]],
    ciz(ctx, c) { insertIgne(ctx, c); } },

  { id: 'S25', ton: 'soguk', ortam: 'gelin_gergin', sure: 1.7, ses: [['kalp', 0.0, -12]],
    kam: [[0, K(26, -136, 28)], ['son', K(26, -136, 34)]],
    ciz(ctx, c) { oda(ctx, c, { kapiAci: 0.85 }); kisi(ctx, Z, gelin({ ifade: 'dehset', kirpYok: true, bakX: 0.3, bakY: 0.4, gozyasi: 1, mikro: 0.15, nefesHiz: 1.2, nefesGenlik: 0.5 })); } },

  { id: 'S26', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L18', 1.2]], son: 1.4, ses: [['kapi_normal', 'L18$+0.9', -8]],
    kam: [[0, K(150, -140, 7.5)], ['L18', K(176, -150, 9)], ['son', K(180, -150, 9)]],
    ciz(ctx, c) {
      const yur = anim(c.t, [[0, 0], [1.1, 1, sio]]), cik = anim(c.t, [[c.zc('L18$') + 0.1, 0], [c.zc('L18$') + 0.9, 1]]);
      oda(ctx, c, { kapiAci: lerp(0.85, 0.05, anim(c.t, [[c.zc('L18$') + 0.6, 0], [c.zc('L18$') + 1.1, 1]])) });
      if (c.t < 0.45) cantaKomodin(ctx, c.lw);
      const r = kisi(ctx, N, { x: lerp(118, 190, yur) + cik * 20, y: lerp(8, -22, yur), s: lerp(1.02, 0.97, yur), kiyafet: 'nermin', isik: isikPencere, golge: 0,
        alfa: 1 - cik, ifade: 'sinsi', govde: lerp(1.2, -0.3, anim(c.t, [[0.9, 0], [1.3, 1]])), bas: lerp(1.2, -0.5, anim(c.t, [[0.9, 0], [1.3, 1]])), bakX: -0.5,
        yuru: yur > 0.02 && yur < 0.98 ? 1 : 0, faz: c.t * 7, eller: { sol: { x: -18, y: 58 }, sag: { x: 18, y: 56 } } });
      if (c.t >= 0.45 && r) omuzCanta(ctx, r, c.lw);
    } },

  /* ================= MUSKA GERİ GELİR ================= */
  { id: 'S27', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L19', 0.5]], son: 0.3,
    kam: [[0, K(26, -136, 17)], ['L19+1.2', K(20, -136, 15)], ['son', K(-6, -136, 10.5)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ x: -10, ifade: 'endiseli', bas: 0.4, bakX: 0.5 }));
      kisi(ctx, Z, gelin({ ifade: c.t > c.zc('L19+1.2') ? 'ciddi' : 'korkmus', bas: lerp(0.6, -0.35, anim(c.t, [[c.zc('L19+0.9'), 0], [c.zc('L19+1.3'), 1]])), bakX: -0.3, gozyasi: 0.6,
        eller: { sol: { x: -10, y: 46, on: true }, sag: { x: 14 + jest(c.t, 5), y: 38 - jest(c.t, 8, 1), on: true } } }));
    } },

  { id: 'S28', ton: 'soguk', ortam: 'gelin_gergin', sure: 2.0, ses: [['cekmece', 0.3, -3]],
    kam: [[0, K(0, -60, 3.5)], ['son', K(0, -30, 4.3)]],
    ciz(ctx, c) { insertCekmece(ctx, c, { ac: anim(c.t, [[0.3, 0], [0.8, 1, eo]]), muska: false }); } },

  { id: 'S29', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L20', 0.2]], son: 0.35, ses: [['vurgu', 'L20+0.4', -8]],
    kam: [[0, K(82, -118, 15)], ['son', K(82, -120, 18)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ x: 72, y: 20, s: 1.02, ifade: 'dehset', govdeEgim: 0.35, nod: 0.2, bas: -0.5, bakX: -0.6, eller: { sol: { x: -10, y: 30, on: true }, sag: { x: 24, y: 40, on: true } } }));
    } },

  { id: 'S30', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L21', 0.15]], son: 0.3, darbe: [['L21', 0.4]],
    kam: [[0, K(-10, -134, 14)], ['son', K(-10, -134, 18)]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ x: -10, ifade: 'dehset', bas: 0.5, bakX: 0.6, gozyasi: 0.9, eller: { sol: { x: -14, y: -8, on: true }, sag: { x: 12, y: 24, on: true } } })); } },

  { id: 'S31', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L22', 0.4]], son: 0.3,
    kam: [[0, K(72, -134, 12)], ['son', K(72, -138, 18)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ x: 72, y: 20, s: 1.02, ifade: 'dehset', bas: -0.6, bakX: -0.5, bakY: 0.6, nod: 0.2, eller: { sol: { x: -30, y: 34, on: true }, sag: { x: 16, y: 54 } } }));
    } },

  { id: 'S32', ton: 'soguk', ortam: 'gelin_gergin', sure: 2.9, ses: [['stinger', 0.55, -5]], darbe: [[0.6, 0.7]],
    kam: [[0, K(0, -4, 6.0)], [0.6, K(0, 4, 6.6)], ['son', K(0, 14, 8.6), eo]],
    ciz(ctx, c) { insertAstar(ctx, c, { dikis: 1, yeni: true, el: { x: lerp(120, 40, anim(c.t, [[0, 0], [1.2, 1, eo]])), y: 60, a: 0.4 } }); } },

  { id: 'S33', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L23', 0.3]], son: 0.35,
    kam: [[0, K(-10, -142, 26)], ['son', K(-10, -143, 34)]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ x: -10, ifade: 'dehset', bas: 0.1, nod: 0.25, bakY: 0.5, gozyasi: 1, kirpYok: true, mikro: 0.4 })); } },

  { id: 'S34', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L26', 0.3]], son: 0.3,
    kam: [[0, K(60, -140, 14)], ['son', K(58, -141, 17)]],
    ciz(ctx, c) {
      oda(ctx, c);
      kisi(ctx, S, selin2({ x: 64, y: 16, ifade: 'ciddi', bas: -0.5, bakX: -0.5, eller: { sol: { x: -20 - jest(c.t, 5), y: 30 - jest(c.t, 8, 2), on: true }, sag: { x: 16, y: 56 } } }));
    } },

  { id: 'S35', ton: 'soguk', ortam: 'gelin_gergin', rep: [['L27', 0.35]], son: 1.3, ses: [['korna', 'L27$+0.2', -10]], cikis: { sure: 0.8 },
    kam: [[0, K(-10, -136, 12)], ['son', K(-10, -142, 22), k => k]],
    ciz(ctx, c) { oda(ctx, c); kisi(ctx, Z, gelin({ x: -10, ifade: 'aglamakli', bas: 0.08, bakX: 0.05, gozyasi: 1, nod: 0.05, eller: { sol: { x: -8, y: 46, on: true }, sag: { x: 8, y: 46, on: true } } })); } },

  { id: 'S36', ton: 'eskiz', ortam: null, sure: 5.6, ses: [['kalem', 0.15, -6]], altyaziYok: true, zemin: '#f2ead8', giris: { tip: 'karart', sure: 0.5 }, sars: 0,
    yazi: [{ metin: '3. Bölüm', alt: 'Arkamdan Su Döktüler, Ben Geri Dönemedim', a: 2.6, b: 'son', konum: 'alt', boy: 52, renk: '#5a2a2a' }],
    kam: [[0, K(0, 10, 3.9)], ['son', K(0, 10, 4.05)]],
    ciz(ctx, c) { insertEskiz2(ctx, c); } },
  ],
};

// S19: kapı açılır, Nermin girer, çantasını komodinin üstüne bırakır, Zeynep'e döner ve konuşur. Kamera onu takip eder.
(() => {
  const c = BOLUM.cekimler.find(q => q.id === 'S19');
  c.kam = (yt) => {
    const a = K(176, -146, 7), b = K(120, -142, 7.5), d = K(116, -148, 13);
    if (yt < 1.6) { const e = sio(clamp(yt / 1.6)); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e) }; }
    const e = sio(clamp((yt - 2.2) / 1.2)); return { x: lerp(b.x, d.x, e), y: lerp(b.y, d.y, e), z: lerp(b.z, d.z, e) };
  };
  c.ciz = (ctx, c2) => {
    const t = c2.t;
    const ac = anim(t, [[0.05, 0], [0.6, 0.85]]);
    const yur = anim(t, [[0.5, 0], [1.7, 1, sio]]);
    oda(ctx, c2, { kapiAci: ac });
    if (t > 2.0) cantaKomodin(ctx, c2.lw);
    const birak = anim(t, [[1.6, 0], [2.0, 1], [2.3, 0]]);
    const r = kisi(ctx, N, { x: lerp(196, 118, yur), y: lerp(-24, 8, yur), s: lerp(0.97, 1.02, yur), kiyafet: 'nermin', isik: isikPencere, golge: 0.15,
      ifade: t > c.zc('L13') - 0.3 ? 'hayran' : 'tatli', govde: anim(t, [[1.7, -0.4], [2.0, 0.6], [2.4, -0.3]]), bas: anim(t, [[1.7, -0.4], [2.0, 0.6], [2.4, -0.45]]), bakX: -0.5,
      yuru: yur > 0.02 && yur < 0.98 ? 1 : 0, faz: t * 7,
      eller: { sol: { x: -18, y: 58 }, sag: { x: lerp(18, 24, birak), y: lerp(56, 40, birak), on: birak > 0.3 } } });
    if (t <= 2.0 && r) omuzCanta(ctx, r, c2.lw);
  };
})();
