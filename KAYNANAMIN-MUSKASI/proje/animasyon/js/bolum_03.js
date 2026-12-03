/* KAYNANAMIN MUSKASI — 3. Bölüm: "Arkamdan Su Döktüler, Ben Geri Dönemedim"  (~2,5 dk)
   Baba evinden çıkış (öğle) → gelin arabası → kaynananın evi (akşam).
   Kural: duyulan her replik ekranda konuşan karakterin ağzından çıkar (Nermin'in arabadaki repliği dikiz aynasında, yüzü görünür).
   Sokak yerleşimi: Hatice üst basamakta x -100 (y -60), Zeynep x -45; Selin x -200; araba önü x 140, zemin 175. */
'use strict';
const E = 'EMRE', HA = 'HATICE';
const gelin3 = (o = {}) => ({ s: 1.02, kiyafet: 'gelinlik', kesik: true, duvak: 1, duvakTip: 'beyaz', kusak: true, isik: { dx: 0.6, dy: 0.5 }, golge: 0.18, ...o });
const isikGun = { dx: 0.6, dy: 0.5 }, isikAksam = { dx: -0.6, dy: 0.3 };
function sokak(ctx, c) { apartmanCiz(ctx, { t: c.T, lw: c.lw }); }
function komsular(ctx, c, o = {}) {
  const t = c.T;
  [[-262, 'misafir3', 2], [-312, 'misafir4', 3]].forEach(([x, kiy, i]) => {
    const a = 0.5 + 0.5 * Math.cos(t * TAU * 1.7 + i);
    kisi(ctx, MISAFIR[i].ad, { T: MISAFIR[i], x, y: -16, s: 0.96, kiyafet: kiy, golge: 0.15, isik: isikGun, ifade: o.ifade || 'mutlu', bas: o.bas ?? 0.3,
      eller: { sol: { x: -2 - 5 * a, y: 30, on: true }, sag: { x: 2 + 5 * a, y: 30, on: true } }, agiz: { acik: 0.15 + 0.1 * Math.max(0, Math.sin(t * 4 + i)), sekil: 'A' } });
  });
}
function hatice(ctx, o = {}) { return kisi(ctx, HA, { x: -100, y: -60, kiyafet: 'hatice', golge: 0.15, isik: isikGun, bas: 0.45, bakX: 0.5, ...o }); }
function tasElde(ctx, r, lw, dolu = 1) {
  const x = (r.el.sol[0] + r.el.sag[0]) / 2, y = (r.el.sol[1] + r.el.sag[1]) / 2 - 2;
  const p = new Path2D(); p.moveTo(x - 11, y - 4); p.quadraticCurveTo(x - 10, y + 7, x, y + 7.5); p.quadraticCurveTo(x + 10, y + 7, x + 11, y - 4); p.closePath();
  const g = ctx.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, '#9a5a2a'); g.addColorStop(0.4, '#e0a060'); g.addColorStop(1, '#8a4a20');
  ctx.fillStyle = g; ctx.fill(p); ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.stroke(p);
  ctx.fillStyle = dolu ? '#a8d0ea' : '#c9803e'; ctx.beginPath(); ctx.ellipse(x, y - 4, 11, 2, 0, 0, TAU); ctx.fill(); ctx.stroke();
}
function araba(ctx, c, x = 140, o = {}) { arabaCiz(ctx, x, 175, c.lw, c.T, o); }
// Araba içi: arka koltukta Zeynep (solda) ve Emre (sağda)
function arabaIci(ctx, c, oz = {}, oe = {}) {
  arabaIciCiz(ctx, { t: c.T, lw: c.lw });
  kisi(ctx, E, { x: 46, y: 0, otur: 1, kiyafet: 'damatlik', golge: 0, isik: { dx: 0.4, dy: 0.5 }, bas: -0.35, govde: -0.15, bakX: -0.4, eller: { sol: { x: -8, y: 50, on: true }, sag: { x: 10, y: 52, on: true } }, ...oe });
  kisi(ctx, Z, { x: -40, y: 0, otur: 1, ...gelin3(), s: 1, isik: { dx: 0.4, dy: 0.5 }, bas: 0.3, govde: 0.1, bakX: 0.35, eller: { sol: { x: -6, y: 50, on: true }, sag: { x: 8, y: 50, on: true } }, ...oz });
}
// Dikiz aynası: aynada Nermin'in yüzü (ayna ters çevirir), önde iki kafa arkadan
function dikiz(ctx, c, on = {}) {
  dikizCiz(ctx, { t: c.T, lw: c.lw, aynaIci: (g, M) => {
    g.save(); g.translate(M.x, M.y); g.scale(-1, 1);
    const s = 2.3, T = TASARIM.NERMIN;
    kisi(g, N, { x: 0, y: 145.1 * s - 0.44 * T.R * T.kafaUzun * s, s, kiyafet: 'nermin', golge: 0, isik: { dx: -0.3, dy: 0.4 }, ifade: 'sinsi', bakX: 0.1, bakY: -0.1, ...on });
    g.restore();
  } });
  // öndekiler (arkadan): sürücü ve Nermin
  ctx.fillStyle = '#1e1a18'; ctx.beginPath(); ctx.arc(-110, -44, 30, 0, TAU); ctx.fill(); ctx.fillRect(-170, -16, 120, 200);
  kisi(ctx, N, { x: 108, y: 120, s: 1.45, otur: 1, kiyafet: 'nermin', golge: 0, govde: PI, bas: PI, isik: { dx: 0.3, dy: 0.4 }, agizKapali: true, mikro: 0.3 });
  for (const s of [-1, 1]) { const p = new Path2D(); p.roundRect(s * 110 - 85, 30, 170, 260, 26); boya(ctx, p, '#3a3b40', { r: '#26272b', dx: 6 * s, dy: 0 }, KONTUR, c.lw); }
}
function ev(ctx, c, o = {}) { evCiz(ctx, { t: c.T, lw: c.lw, ...o }); }

const BOLUM = {
  no: 3, baslik: 'Arkamdan Su Döktüler, Ben Geri Dönemedim', ritim: 1.6, sureCarpan: 1.12,
  muzik: [
    { ad: 'tema', bas: 'S02', son: 'S05', ofset: 20, db: -24, giris: 2.0, cikis: 1.5 },
    { ad: 'drone', bas: 'S12', son: 'S18', ofset: 0, db: -16, giris: 0.8, cikis: 1.5, efekt: true },
    { ad: 'drone', bas: 'S24', son: 'S26', ofset: 4, db: -19, giris: 1.0, cikis: 1.0, efekt: true },
    { ad: 'drone', bas: 'S28', son: 'S33', ofset: 2, db: -15, giris: 1.5, cikis: 0.8, efekt: true },
    { ad: 'tema', bas: 'S34', son: 'S34', ofset: 40, db: -17, giris: 1.0, cikis: 2.0 },
  ],
  cekimler: [
  /* ================= BABA EVİNİN ÖNÜ (ÖĞLE) ================= */
  { id: 'S01', ton: 'gun', ortam: 'sokak', giris: { tip: 'karart', sure: 1.0 }, sure: 3.6, ses: [['korna', 1.2, -12]],
    yazi: [{ metin: 'Kaynanamın Muskası', alt: '3. Bölüm', a: 0.4, b: 'son', boy: 72 }],
    kam: [[0, K(-40, -560, 3.0)], ['son', K(-70, -170, 3.6), sio]],
    ciz(ctx, c) {
      sokak(ctx, c); komsular(ctx, c);
      kisi(ctx, S, { x: -205, y: -10, kiyafet: 'selin', golge: 0.15, isik: isikGun, ifade: 'endiseli', bas: 0.4, bakX: 0.4 });
      const r = hatice(ctx, { ifade: 'aglamakli', gozyasi: 0.5, eller: { sol: { x: -8, y: 40, on: true }, sag: { x: 8, y: 40, on: true } } }); tasElde(ctx, r, c.lw);
      kisi(ctx, Z, gelin3({ x: -45, y: -60, bas: -0.5, govde: -0.3, bakX: -0.5, ifade: 'aglamakli', gozyasi: 0.6 }));
      araba(ctx, c);
    } },

  { id: 'S02', ton: 'gun', ortam: 'sokak_kis', rep: [['L01', 0.3], ['L02', 0.2]], son: 0.3,
    kam: [[0, K(-100, -192, 14)], ['L01$-0.2', K(-98, -192, 15)], ['L02', K(-46, -194, 14)], ['son', K(-48, -194, 16)]],
    ciz(ctx, c) {
      sokak(ctx, c);
      const r = hatice(ctx, { ifade: 'aglamakli', gozyasi: 0.9, eller: { sol: { x: -8, y: 40, on: true }, sag: { x: 8, y: 40, on: true } } }); tasElde(ctx, r, c.lw);
      kisi(ctx, Z, gelin3({ x: -45, y: -60, bas: -0.5, govde: -0.3, bakX: -0.5, ifade: c.t > c.zc('L02') ? 'gulumseme' : 'aglamakli', gozyasi: 0.8 }));
    } },

  { id: 'S03', ton: 'gun', ortam: 'sokak_kis', rep: [['L03', 0.25]], son: 0.3,
    kam: [[0, K(-100, -186, 18)], ['son', K(-100, -188, 22)]],
    ciz(ctx, c) {
      sokak(ctx, c);
      const r = hatice(ctx, { ifade: 'ciddi', gozyasi: 0.7, nod: 0.05, eller: { sol: { x: -8, y: 40, on: true }, sag: { x: 8, y: 40, on: true } } }); tasElde(ctx, r, c.lw);
    } },

  { id: 'S04', ton: 'gun', ortam: 'sokak_kis', rep: [['L04', 0.2]], son: 0.3,
    kam: [[0, K(-45, -196, 20)], ['son', K(-45, -197, 23)]],
    ciz(ctx, c) { sokak(ctx, c); kisi(ctx, Z, gelin3({ x: -45, y: -60, bas: -0.45, govde: -0.3, bakX: -0.5, ifade: 'gulumseme', gozyasi: 0.9 })); } },

  { id: 'S05', ton: 'gun', ortam: 'sokak_kis', rep: [['L05', 0.25]], son: 0.35,
    kam: [[0, K(-205, -142, 15)], ['son', K(-205, -144, 18)]],
    ciz(ctx, c) {
      sokak(ctx, c); komsular(ctx, c, { ifade: 'gulumseme' });
      kisi(ctx, S, { x: -205, y: -10, kiyafet: 'selin', golge: 0.15, isik: isikGun, ifade: 'aglamakli', gozyasi: 0.6, bas: 0.45, bakX: 0.5,
        eller: { sol: { x: -16, y: 56 }, sag: { x: 16 + jest(c.t, 4), y: 30 - jest(c.t, 8, 1), on: true } } });
    } },

  { id: 'S06', ton: 'gun', ortam: 'sokak_kis', rep: [['L06', 1.3]], son: 0.3,
    kam: [[0, K(60, -150, 6.5)], [1.2, K(20, -150, 7.5)], ['son', K(14, -150, 12)]],
    ciz(ctx, c) {
      sokak(ctx, c);
      const yur = anim(c.t, [[0, 0], [1.2, 1, sio]]);
      kisi(ctx, E, { x: lerp(140, 70, yur), y: 30, kiyafet: 'damatlik', golge: 0.18, isik: isikGun, ifade: 'rahat', bas: -0.4, govde: -0.3, bakX: -0.4, yuru: yur < 1 ? 1 : 0, faz: c.t * 7, agizKapali: true });
      kisi(ctx, N, { x: lerp(100, 14, yur), y: 12, kiyafet: 'nermin', golge: 0.18, isik: isikGun, ifade: 'tatli', bas: -0.4, govde: -0.3, bakX: -0.5, yuru: yur < 1 ? 1 : 0, faz: c.t * 7 + 1,
        eller: { sol: { x: -14 - jest(c.t, 4), y: 40, on: true }, sag: { x: 18, y: 58 } } });
    } },

  { id: 'S07', ton: 'gun', ortam: 'sokak_kis', rep: [['L22', 0.3]], son: 0.3,
    kam: [[0, K(-90, -190, 17)], ['son', K(-92, -191, 19)]],
    ciz(ctx, c) {
      sokak(ctx, c);
      const r = hatice(ctx, { ifade: 'ciddi', gozyasi: 0.6, bas: 0.7, bakX: 0.6, eller: { sol: { x: -8, y: 40, on: true }, sag: { x: 8, y: 40, on: true } } }); tasElde(ctx, r, c.lw);
    } },

  { id: 'S08', ton: 'gun', ortam: 'sokak_kis', rep: [['L23', 0.3]], son: 0.6, ses: [['vurgu', 'L23$+0.1', -10]],
    kam: [[0, K(14, -128, 15)], ['L23+1.2', K(14, -128, 16)], ['son', K(14, -130, 24), eo]],
    ciz(ctx, c) {
      sokak(ctx, c);
      kisi(ctx, N, { x: 14, y: 12, kiyafet: 'nermin', golge: 0.18, isik: isikGun, ifade: c.t > c.zc('L23+1.2') ? 'sinsi' : 'tatli', bas: -0.6, govde: -0.3, bakX: -0.6, bakY: -0.3 });
    } },

  { id: 'S09', ton: 'gun', ortam: 'sokak_kis', rep: [['L07', 0.3]], son: 0.3,
    kam: [[0, K(70, -146, 14)], ['son', K(70, -148, 18)]],
    ciz(ctx, c) { sokak(ctx, c); kisi(ctx, E, { x: 70, y: 30, kiyafet: 'damatlik', golge: 0.18, isik: isikGun, ifade: 'gulumseme', bas: -0.55, govde: -0.3, bakX: -0.6, bakY: -0.3, kizar: 0.4 }); } },

  { id: 'S10', ton: 'gun', ortam: 'sokak_kis', rep: [['L08', 0.2]], son: 0.5,
    kam: [[0, K(-45, -196, 20)], ['son', K(-45, -196, 24)]],
    ciz(ctx, c) { sokak(ctx, c); kisi(ctx, Z, gelin3({ x: -45, y: -60, bas: 0.5, govde: 0.2, bakX: 0.6, bakY: 0.2, ifade: 'tatli', gozyasi: 0.5, kizar: 0.6 })); } },

  { id: 'S11', ton: 'gun', ortam: 'sokak', sure: 3.4, ses: [['alkis_dis', 0.0, -8], ['korna', 1.6, -10]],
    kam: (yt) => { const x = anim(yt, [[0, -40], [3.4, 170]]); return K(x, -150, 4.8); },
    ciz(ctx, c) {
      sokak(ctx, c); komsular(ctx, c);
      kisi(ctx, S, { x: -205, y: -10, kiyafet: 'selin', golge: 0.15, isik: isikGun, ifade: 'aglamakli', gozyasi: 0.6, bas: 0.6, bakX: 0.6 });
      const r = hatice(ctx, { ifade: 'aglamakli', gozyasi: 0.9, bas: 0.7, eller: { sol: { x: -8, y: 40, on: true }, sag: { x: 8, y: 40, on: true } } }); tasElde(ctx, r, c.lw);
      const u = anim(c.t, [[0.1, 0], [3.4, 1, k => k]]);
      const x = lerp(-45, 210, u), y = x < 0 ? lerp(-60, -30, clamp((x + 45) / 45)) : lerp(-30, 30, clamp(x / 210));
      kisi(ctx, E, { x: x + 46, y: y + 10, kiyafet: 'damatlik', golge: 0.18, isik: isikGun, ifade: 'gulumseme', bas: -0.4, bakX: -0.4, yuru: 1, faz: c.t * 7.5, agizKapali: true });
      kisi(ctx, Z, gelin3({ x, y, bas: 0.4, govde: 0.5, bakX: 0.4, ifade: 'tatli', gozyasi: 0.5, yuru: 1, faz: c.t * 7.5 + 1, bilekIp: null }));
      araba(ctx, c);
    } },

  { id: 'S12', ton: 'gun', ortam: 'sokak', sure: 2.0, ses: [['su_dokme', 1.1, -2]],
    kam: [[0, K(20, 40, 3.6)], ['son', K(30, 60, 4.2)]],
    ciz(ctx, c) { insertSuDokme(ctx, c); } },

  { id: 'S13', ton: 'soguk', ortam: 'sokak_kis', sure: 2.6, ses: [['tislama', 0.3, -2]], darbe: [[1.4, 0.35]],
    kam: [[0, K(10, 0, 3.6)], ['son', K(60, 0, 4.3)]],
    ciz(ctx, c) { insertKaraSu(ctx, c); } },

  { id: 'S14', ton: 'soguk', ortam: 'sokak_kis', rep: [['L09', 0.2]], son: 0.35, darbe: [['L09', 0.5]],
    kam: [[0, K(-100, -186, 16)], ['son', K(-100, -186, 22)]],
    ciz(ctx, c) {
      sokak(ctx, c);
      const r = hatice(ctx, { ifade: 'dehset', bas: 0.2, nod: 0.35, bakY: 0.7, bakX: 0.3, eller: { sol: { x: -10, y: 30, on: true }, sag: { x: 10, y: 30, on: true } } }); tasElde(ctx, r, c.lw, 0);
    } },

  { id: 'S15', ton: 'soguk', ortam: 'sokak_kis', rep: [['L10', 0.6]], son: 0.35,
    kam: [[0, K(346, 46, 8.2)], ['L10', K(350, 44, 9.2)], ['son', K(362, 52, 13.5)]],
    ciz(ctx, c) {
      sokak(ctx, c); araba(ctx, c);
      const don = anim(c.t, [[0.1, 0], [0.6, 0.6]]);
      kisi(ctx, Z, gelin3({ x: 320, y: 196, bas: lerp(0, -1.1, don), govde: -0.2, bakX: -0.6, ifade: 'korkmus', gozyasi: 0.6, eller: { sol: { x: -12, y: 50, on: true }, sag: { x: 10, y: 46, on: true } } }));
      kisi(ctx, N, { x: 380, y: 200, kiyafet: 'nermin', golge: 0.18, isik: isikGun, ifade: 'soguk', bas: -0.4, govde: -0.4, bakX: -0.5, eller: { sol: { x: -46, y: 30, on: true, dis: 1 }, sag: { x: 18, y: 58 } } });
    } },

  { id: 'S16', ton: 'soguk', ortam: 'sokak_kis', sure: 2.5, ses: [['stinger', 0.6, -5]], darbe: [[0.65, 0.6]],
    kam: [[0, K(0, 0, 3.8)], ['son', K(0, 6, 4.6)]],
    ciz(ctx, c) { insertYanAyna(ctx, c); } },

  { id: 'S17', ton: 'soguk', ortam: 'sokak_kis', rep: [['L11', 0.2]], son: 0.35,
    kam: [[0, K(320, 50, 20)], ['son', K(320, 50, 25)]],
    ciz(ctx, c) { sokak(ctx, c); araba(ctx, c); kisi(ctx, Z, gelin3({ x: 320, y: 196, bas: 0.25, bakX: 0.5, bakY: 0.1, ifade: 'dehset', gozyasi: 0.9, kirpYok: true })); } },

  { id: 'S18', ton: 'soguk', ortam: 'sokak', sure: 3.3, ses: [['araba_kapi', 0.15, -3], ['korna', 0.9, -9]], cikis: { sure: 0.8 },
    kam: [[0, K(0, -140, 3.4)], ['son', K(-20, -150, 3.7)]],
    ciz(ctx, c) {
      sokak(ctx, c); komsular(ctx, c, { ifade: 'korkmus', bas: 0.4 });
      kisi(ctx, S, { x: -205, y: -10, kiyafet: 'selin', golge: 0.15, isik: isikGun, ifade: 'korkmus', bas: 0.5, bakX: 0.5, bakY: 0.5 });
      const r = hatice(ctx, { ifade: 'dehset', bas: 0.3, nod: 0.3, bakY: 0.6, eller: { sol: { x: -10, y: 30, on: true }, sag: { x: 10, y: 30, on: true } } }); tasElde(ctx, r, c.lw, 0);
      karaSuLeke(ctx, 40, 22, 34, 1, c.T);
      const git = anim(c.t, [[0.6, 0], [3.3, 1, ei]]);
      araba(ctx, c, lerp(140, -700, git), { don: -git * 40 });
    } },

  /* ================= GELİN ARABASI ================= */
  { id: 'S19', ton: 'gun', ortam: 'araba', giris: { tip: 'karart', sure: 0.5 }, rep: [['L12', 0.6], ['L13', 0.2]], son: 0.3, sars: 1.1,
    kam: [[0, K(4, -122, 7.4)], ['L12', K(30, -128, 11)], ['L12$-0.2', K(32, -128, 12)], ['L13', K(-34, -112, 13)], ['son', K(-36, -112, 15)]],
    ciz(ctx, c) {
      const z = c.t > c.zc('L13') - 0.3;
      arabaIci(ctx, c, { ifade: z ? 'korkmus' : 'endiseli', bas: z ? 0.4 : 0.1, bakX: z ? 0.4 : 0, gozyasi: 0.6, nefesHiz: 2, nefesGenlik: 1.3 },
        { ifade: 'endiseli', bas: -0.4, bakX: -0.5 });
    } },

  { id: 'S20', ton: 'gun', ortam: 'araba', rep: [['L14', 0.25], ['L24', 0.3], ['L25', 0.25]], son: 0.3, sars: 1.1,
    kam: [[0, K(40, -130, 13)], ['L14$-0.2', K(40, -130, 14)], ['L24', K(-36, -112, 13)], ['L24$-0.2', K(-36, -112, 14)], ['L25', K(38, -130, 13)], ['son', K(38, -130, 15)]],
    ciz(ctx, c) {
      arabaIci(ctx, c, { ifade: c.t > c.zc('L24') - 0.3 && c.t < c.zc('L25') ? 'endiseli' : 'korkmus', bas: 0.4, bakX: 0.45, gozyasi: 0.5 },
        { ifade: 'gulumseme', bas: -0.4, bakX: -0.5, eller: { sol: { x: -14 - jest(c.t, 5), y: 40 - jest(c.t, 8, 1), on: true }, sag: { x: 10, y: 52, on: true } } });
    } },

  { id: 'S21', ton: 'gun', ortam: 'araba', rep: [['L15', 0.3]], son: 0.35, sars: 1.1,
    kam: [[0, K(40, -128, 12)], ['son', K(40, -130, 15)]],
    ciz(ctx, c) { arabaIci(ctx, c, { ifade: 'endiseli', bas: 0.4, bakX: 0.4 }, { ifade: 'mutlu', bas: -0.35, bakX: -0.4, eller: { sol: { x: -14 - jest(c.t, 5), y: 40 - jest(c.t, 8, 1), on: true }, sag: { x: 10, y: 52, on: true } } }); } },

  { id: 'S22', ton: 'gun', ortam: 'araba', rep: [['L16', 0.6]], son: 0.6, sars: 0.9, ses: [['vurgu', 'L16$+0.1', -9]],
    kam: [[0, K(0, -170, 4.6)], ['L16', K(0, -205, 7.5)], ['son', K(0, -228, 11), sio]],
    ciz(ctx, c) { dikiz(ctx, c); } },

  { id: 'S23', ton: 'gun', ortam: 'araba', sure: 2.4, ses: [['vurgu', 0.6, -8]],
    kam: [[0, K(0, 0, 4.2)], ['son', K(10, -4, 5.4)]],
    ciz(ctx, c) { insertBilek(ctx, c); } },

  { id: 'S24', ton: 'soguk', ortam: 'araba', rep: [['L17', 0.25]], son: 0.35, sars: 0.9,
    kam: [[0, K(-38, -110, 17)], ['son', K(-38, -111, 21)]],
    ciz(ctx, c) { arabaIci(ctx, c, { ifade: 'korkmus', nod: 0.35, bakY: 0.7, bas: -0.1, gozyasi: 0.6, eller: { sol: { x: 4, y: 36, on: true }, sag: { x: 14, y: 30, on: true } } }); } },

  { id: 'S25', ton: 'soguk', ortam: 'araba', rep: [['L26', 0.3]], son: 0.3, sars: 0.9,
    kam: [[0, K(-38, -104, 13)], ['son', K(-38, -108, 17)]],
    ciz(ctx, c) {
      const ce = Math.sin(c.t * 9) * 2.5;
      arabaIci(ctx, c, { ifade: 'dehset', nod: 0.3, bakY: 0.7, gozyasi: 0.9, eller: { sol: { x: 4 + ce, y: 34, on: true }, sag: { x: 16 - ce, y: 30, on: true } } });
    } },

  { id: 'S26', ton: 'soguk', ortam: 'araba', sure: 2.3, sars: 0.8,
    kam: [[0, K(0, -230, 9)], ['son', K(0, -230, 13)]],
    ciz(ctx, c) { dikiz(ctx, c, { ifade: 'sinsi', agizKapali: true, bakX: 0.25 }); } },

  /* ================= KAYNANANIN EVİ (AKŞAM) ================= */
  { id: 'S27', ton: 'aksam', ortam: 'aksam', giris: { tip: 'karart', sure: 0.9 }, sure: 3.4,
    yazi: [{ metin: 'Aynı akşam', alt: 'Kaynananın evi', a: 0.5, b: 'son', boy: 62 }],
    kam: [[0, K(0, -480, 2.8)], ['son', K(0, -250, 3.2), sio]],
    ciz(ctx, c) { ev(ctx, c); } },

  { id: 'S28', ton: 'aksam', ortam: 'aksam', rep: [['L18', 0.4], ['L27', 0.3]], son: 0.4,
    kam: [[0, K(18, -36, 8)], ['L18$', K(22, -40, 9)], ['L27', K(46, -48, 13)], ['son', K(48, -50, 15)]],
    ciz(ctx, c) {
      ev(ctx, c);
      kisi(ctx, Z, gelin3({ x: -14, y: 110, isik: isikAksam, bas: -0.2, nod: -0.25, bakY: -0.6, ifade: 'endiseli', gozyasi: 0.4 }));
      kisi(ctx, E, { x: 50, y: 116, kiyafet: 'damatlik', golge: 0.2, isik: isikAksam, ifade: 'gulumseme', bas: -0.45, govde: -0.2, bakX: -0.4,
        eller: { sol: { x: -24 - jest(c.t, 6), y: 10 - jest(c.t, 12, 1), on: true }, sag: { x: 18, y: 58 } } });
    } },

  { id: 'S29', ton: 'aksam', ortam: 'aksam', sure: 2.4, ses: [['vurgu', 0.9, -7]], darbe: [[0.95, 0.3]],
    kam: [[0, K(-2, -400, 6.5)], ['son', K(-2, -434, 11), eo]],
    ciz(ctx, c) { ev(ctx, c, { pencereSiluet: c.t > 0.8 }); } },

  { id: 'S30', ton: 'aksam', ortam: 'aksam', rep: [['L19', 0.4]], son: 0.35,
    kam: [[0, K(0, -210, 11)], ['son', K(0, -214, 15)]],
    ciz(ctx, c) {
      ev(ctx, c, { kapiAci: 0.55 });
      kisi(ctx, N, { x: 0, y: -90, kiyafet: 'nermin', golge: 0, isik: isikAksam, ifade: 'tatli', nod: 0.15, bakY: 0.4, eller: { sol: { x: -20 - jest(c.t, 6), y: 30, on: true }, sag: { x: 18, y: 58 } } });
    } },

  { id: 'S31', ton: 'aksam', ortam: 'aksam', sure: 2.9, ses: [['esik', 0.75, -1], ['vurgu', 1.5, -8]],
    kam: [[0, K(-10, -40, 5.0)], ['son', K(-10, -24, 6.2)]],
    ciz(ctx, c) { insertEsik(ctx, c); } },

  { id: 'S32', ton: 'aksam', ortam: 'aksam', rep: [['L20', 0.3]], son: 0.35,
    kam: [[0, K(-8, -232, 19)], ['son', K(-8, -233, 24)]],
    ciz(ctx, c) {
      ev(ctx, c, { kapiAci: 0.55 });
      kisi(ctx, Z, gelin3({ x: -8, y: -90, isik: isikAksam, nod: 0.4, bakY: 0.8, ifade: 'korkmus', gozyasi: 0.6 }));
    } },

  { id: 'S33', ton: 'aksam', ortam: 'aksam', rep: [['L21', 0.45]], son: 1.0, ses: [['kapi_gicirti', 'L21$+0.3', -6], ['stinger', 'L21$+0.2', -8]], darbe: [['L21$+0.2', 0.4]], cikis: { sure: 0.8 },
    kam: [[0, K(14, -240, 13)], ['L21', K(14, -240, 14)], ['son', K(16, -244, 22), k => k]],
    ciz(ctx, c) {
      ev(ctx, c, { kapiAci: lerp(0.55, 0.1, anim(c.t, [[c.zc('L21$') + 0.3, 0], [c.zc('L21$') + 1.0, 1]])) });
      kisi(ctx, Z, gelin3({ x: -8, y: -86, isik: isikAksam, bas: 0.5, bakX: 0.6, ifade: 'dehset', gozyasi: 0.8, kirpYok: true }));
      kisi(ctx, N, { x: 34, y: -76, s: 1.04, kiyafet: 'nermin', golge: 0, isik: isikAksam, ifade: 'sinsi', bas: -0.5, govde: -0.3, govdeEgim: -0.2, bakX: -0.6 });
    } },

  { id: 'S34', ton: 'eskiz', ortam: null, sure: 5.6, ses: [['kalem', 0.15, -6]], altyaziYok: true, zemin: '#f2ead8', giris: { tip: 'karart', sure: 0.5 }, sars: 0,
    yazi: [{ metin: '4. Bölüm', alt: 'Eşiğin Altına Gömülen Kara Yazı', a: 2.6, b: 'son', konum: 'alt', boy: 52, renk: '#5a2a2a' }],
    kam: [[0, K(0, -10, 4.0)], ['son', K(0, -10, 4.15)]],
    ciz(ctx, c) { insertEskiz3(ctx, c); } },
  ],
};
