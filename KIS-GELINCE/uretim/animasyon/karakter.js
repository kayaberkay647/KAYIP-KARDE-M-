// KIŞ GELİNCE — karakter çizimi (önden / arkadan), eklemli kollar, ifadeler
const C = require('./cekirdek');
const { P, egri, elips, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, KONTUR } = C;

// ---------- vücut tipleri (yerel birim; ayak tabanı = 0, yukarı = negatif y) ----------
const TIP = {
  erkek:  { h: 1000, bw: 186, bh: 228, basY: -896, boyunY: -780, boyunW: 46, omuzY: -756, omuzW: 122, belY: -520, belW: 96, kalcaY: -462, kalcaW: 100, kolU: 182, kolA: 170, kolG: 50, el: 27, bacakG: 58, lw: 5 },
  kadin:  { h: 960,  bw: 178, bh: 220, basY: -860, boyunY: -748, boyunW: 38, omuzY: -726, omuzW: 104, belY: -500, belW: 80, kalcaY: -448, kalcaW: 96, kolU: 170, kolA: 160, kolG: 42, el: 24, bacakG: 50, lw: 5 },
  yasli:  { h: 900,  bw: 182, bh: 220, basY: -798, boyunY: -688, boyunW: 40, omuzY: -668, omuzW: 112, belY: -450, belW: 100, kalcaY: -410, kalcaW: 112, kolU: 158, kolA: 150, kolG: 44, el: 24, bacakG: 50, lw: 5 },
  cocuk:  { h: 700,  bw: 178, bh: 206, basY: -594, boyunY: -490, boyunW: 34, omuzY: -474, omuzW: 82, belY: -326, belW: 70, kalcaY: -296, kalcaW: 74, kolU: 118, kolA: 108, kolG: 38, el: 21, bacakG: 42, lw: 4.5 },
};

// ---------- karakterler ----------
const TEN = { acik: '#f6d5bd', bugday: '#eac3a2', esmer: '#d9a982', yasli: '#e8c4a8' };
const K = {
  ELIF:   { tip: 'kadin', ten: TEN.acik, goz: '#6b4a2e', kas: '#4a3022', sac: { stil: 'atkuyrugu', renk: '#5b3b29', parlak: '#86593d' }, kiz: true,
            ust: { tur: 'mont', renk: '#8e2f3a', ic: '#efe4d2' }, alt: { tur: 'pantolon', renk: '#4b5f86' }, ayakkabi: '#4a3328', yanak: 0.35 },
  ELIF_EV:{ tip: 'kadin', ten: TEN.acik, goz: '#6b4a2e', kas: '#4a3022', sac: { stil: 'atkuyrugu', renk: '#5b3b29', parlak: '#86593d' }, kiz: true,
            ust: { tur: 'balikci', renk: '#eee2cc' }, alt: { tur: 'pantolon', renk: '#4b5f86' }, ayakkabi: '#4a3328', yanak: 0.35 },
  BARAN:  { tip: 'cocuk', ten: '#f0cfb6', goz: '#2b2220', kas: '#1d1718', sac: { stil: 'kisa', renk: '#211b1e', parlak: '#3d3a4a' },
            ust: { tur: 'kazak', renk: '#2f3d63', bol: true }, alt: { tur: 'pantolon', renk: '#6b6b70', yama: '#7d6a55' }, ayakkabi: '#3a2c26', atki: '#c0392b', yanak: 0.18, soluk: true },
  ZEHRA:  { tip: 'cocuk', ten: '#f7d7c0', goz: '#5b3a24', kas: '#5b3a24', sac: { stil: 'orgu', renk: '#7a4a2a', parlak: '#a06a40', toka: '#e86a8a' }, kiz: true,
            ust: { tur: 'hirka', renk: '#e9b949', ic: '#f2a0a8' }, alt: { tur: 'etek', renk: '#c8667a' }, ayakkabi: '#7a3b3b', yanak: 0.6 },
  DILAN:  { tip: 'cocuk', ten: '#f0cfb6', goz: '#2b2220', kas: '#1d1718', sac: { stil: 'uzun', renk: '#1f1a1d', parlak: '#3f3a4a' }, kiz: true,
            ust: { tur: 'pijama', renk: '#d9cfe6' }, alt: { tur: 'pantolon', renk: '#c9bfdc' }, ayakkabi: '#6b5a5a', atki: '#c0392b', yanak: 0.35, olcek: 1.08 },
  NINE:   { tip: 'yasli', ten: TEN.yasli, goz: '#4a3a30', kas: '#b9b2aa', sac: { stil: 'tulbent', renk: '#f3eee4', kenar: '#d8cfbf', tel: '#c9c3bb' }, kiz: true,
            ust: { tur: 'yelek', renk: '#6a4a7c', ic: '#efe8dc' }, alt: { tur: 'etek', renk: '#7a2f3a', cicek: '#e8b4b8' }, ayakkabi: '#3a2c26', yanak: 0.25, kirisik: 1 },
  MUHTAR: { tip: 'erkek', ten: TEN.bugday, goz: '#3a2a20', kas: '#8b847c', sac: { stil: 'kasket', renk: '#8b847c', sapka: '#5a4b3c' },
            ust: { tur: 'ceket', renk: '#7a5a3e', ic: '#d9d2c2' }, alt: { tur: 'pantolon', renk: '#3d3a3a' }, ayakkabi: '#2a201c', biyik: '#8d8680', yanak: 0.12, kirisik: 0.5 },
  SOFOR:  { tip: 'erkek', ten: TEN.esmer, goz: '#2e221c', kas: '#2e2626', sac: { stil: 'kisa_yetiskin', renk: '#3a3434', parlak: '#6a6464' },
            ust: { tur: 'kazak', renk: '#6d7268' }, alt: { tur: 'pantolon', renk: '#3a3a40' }, ayakkabi: '#2a201c', sakal: true, yanak: 0.08, kirisik: 0.4 },
  KADIN:  { tip: 'kadin', ten: TEN.bugday, goz: '#3a2a20', kas: '#3a2a22', sac: { stil: 'basortu', renk: '#8a6aa0', kenar: '#6d5282', desen: '#e7d27a' }, kiz: true,
            ust: { tur: 'hirka', renk: '#5a6b4a', ic: '#d9cdb5' }, alt: { tur: 'etek', renk: '#4a3a52' }, ayakkabi: '#2a201c', yanak: 0.2, kirisik: 0.3 },
  COCUK_A:{ tip: 'cocuk', ten: '#e6bb98', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#3a2a22', parlak: '#5a4636' }, ust: { tur: 'kazak', renk: '#5f8a5a' }, alt: { tur: 'pantolon', renk: '#4b4f60' }, ayakkabi: '#3a2c26', yanak: 0.3 },
  COCUK_B:{ tip: 'cocuk', ten: '#f2cdb0', goz: '#4a3020', kas: '#4a3020', sac: { stil: 'uzun', renk: '#4a2f22', parlak: '#6c4632' }, kiz: true, ust: { tur: 'kazak', renk: '#b8577a' }, alt: { tur: 'etek', renk: '#555a78' }, ayakkabi: '#5a3030', yanak: 0.45 },
  COCUK_C:{ tip: 'cocuk', ten: '#dcae8a', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#141012', parlak: '#33303c' }, ust: { tur: 'kazak', renk: '#a8743a' }, alt: { tur: 'pantolon', renk: '#3f4552' }, ayakkabi: '#3a2c26', yanak: 0.3 },
  COCUK_D:{ tip: 'cocuk', ten: '#f0c8a8', goz: '#3a2a22', kas: '#3a2a22', sac: { stil: 'orgu', renk: '#2a1e1a', parlak: '#4a3a32', toka: '#5aa0d8' }, kiz: true, ust: { tur: 'kazak', renk: '#6f86b8' }, alt: { tur: 'etek', renk: '#6a4a5a' }, ayakkabi: '#3a2c26', yanak: 0.4 },
  COCUK_E:{ tip: 'cocuk', ten: '#e9c09c', goz: '#2b2220', kas: '#2b2220', sac: { stil: 'kisa', renk: '#5a3b26', parlak: '#7d5638' }, ust: { tur: 'kazak', renk: '#8a3f3f' }, alt: { tur: 'pantolon', renk: '#4b4f60' }, ayakkabi: '#3a2c26', yanak: 0.3 },
};

// ---------- kol pozları: [üst kol açısı, dirsek bükümü] derece; 0 = aşağı, + = dışa ----------
const KOL = {
  yan: [7, 3], yan2: [12, -6], bel: [38, -105], onde: [-10, -62], telefon: [-6, -128], kulak: [22, -168],
  salla: [150, -30], uzan: [168, 6], fotograf: [-18, -150], fener: [24, -62], saril: [-14, -142], isaret: [96, 8],
  orgu: [-12, -96], arka: [-8, 18], cep: [6, -20], kapi: [32, -40], tut: [10, -70], cene: [-14, -158], tahta: [62, -40],
};

const RENK_KONTUR = KONTUR;

function kolNoktalari(b, taraf, kol, t) {
  // taraf: -1 ekranın solu (karakterin sağ kolu), +1 sağı
  let [a1, buk] = Array.isArray(kol) ? kol : (KOL[kol] || KOL.yan);
  if (kol === 'salla') buk += Math.sin(t * 9) * 22;
  const S = [taraf * (b.omuzW - b.kolG * 0.45), b.omuzY + b.kolG * 0.42];
  const r1 = a1 * Math.PI / 180, r2 = (a1 + buk) * Math.PI / 180;
  const E = [S[0] + Math.sin(r1) * taraf * b.kolU, S[1] + Math.cos(r1) * b.kolU];
  const El = [E[0] + Math.sin(r2) * taraf * b.kolA, E[1] + Math.cos(r2) * b.kolA];
  return { S, E, El };
}

// ---------- saç ----------
function sacArka(ctx, k, b, o) {
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw;
  const r = o.ruzgar || 0;
  if (s.stil === 'atkuyrugu') {
    // kafanın arkasındaki hacim + boyun arkasına düşen kuyruk ucu
    sekil(ctx, egri([[-w * 0.56, y0 - h * 0.05], [-w * 0.5, y0 - h * 0.45], [0, y0 - h * 0.6], [w * 0.5, y0 - h * 0.45], [w * 0.56, y0 - h * 0.05], [w * 0.46, y0 + h * 0.3], [-w * 0.46, y0 + h * 0.3]]), s.renk, { lw });
    sekil(ctx, egri([[w * 0.28, y0 + h * 0.2], [w * 0.5 + r * 10, y0 + h * 0.5], [w * 0.44 + r * 18, y0 + h * 0.95], [w * 0.3 + r * 14, y0 + h * 1.05], [w * 0.3, y0 + h * 0.6]]), koyu(s.renk, 0.08), { lw });
  } else if (s.stil === 'uzun') {
    const L = o.yon === 'arka' ? 1.25 : 1.15;
    sekil(ctx, egri([[-w * 0.58, y0 - h * 0.1], [-w * 0.5, y0 - h * 0.5], [0, y0 - h * 0.6], [w * 0.5, y0 - h * 0.5], [w * 0.58, y0 - h * 0.1],
      [w * 0.62 + r * 12, y0 + h * 0.6], [w * 0.6 + r * 22, y0 + h * L], [0, y0 + h * (L + 0.05)], [-w * 0.6 + r * 16, y0 + h * L], [-w * 0.62 + r * 8, y0 + h * 0.6]]), s.renk, { lw });
  } else if (s.stil === 'orgu') {
    for (const tr of [-1, 1]) {
      const x0 = tr * w * 0.47, sal = Math.sin((o.t || 0) * 2 + tr) * 4 + r * 10;
      for (let i = 0; i < 6; i++) {
        const yy = y0 + h * 0.25 + i * h * 0.14, xx = x0 + tr * 6 + sal * (i / 5);
        sekil(ctx, elips(xx, yy, w * 0.085, h * 0.085, tr * 0.3), i % 2 ? koyu(s.renk, 0.06) : s.renk, { lw: lw * 0.8 });
      }
      const yy = y0 + h * 0.25 + 6 * h * 0.14 - 8, xx = x0 + tr * 6 + sal;
      sekil(ctx, elips(xx, yy - 10, w * 0.06, h * 0.035), s.toka, { lw: lw * 0.7 });
      cizgi(ctx, [[xx - 8, yy - 2], [xx - 10, yy + 26]], 7, s.renk); cizgi(ctx, [[xx + 6, yy - 2], [xx + 9, yy + 24]], 7, s.renk);
    }
  } else if (s.stil === 'tulbent' || s.stil === 'basortu') {
    // başörtüsü arka kütlesi: başı sarar, omuzlara iner
    sekil(ctx, egri([[-w * 0.62, y0 - h * 0.05], [-w * 0.55, y0 - h * 0.5], [0, y0 - h * 0.64], [w * 0.55, y0 - h * 0.5], [w * 0.62, y0 - h * 0.05],
      [w * 0.66, y0 + h * 0.45], [w * 0.8, y0 + h * 0.75], [0, y0 + h * 0.8], [-w * 0.8, y0 + h * 0.75], [-w * 0.66, y0 + h * 0.45]]), s.renk, { lw,
      golge: (c) => { c.fillStyle = rgba(s.kenar, 0.5); c.fill(egri([[-w, y0 + h * 0.3], [w, y0 + h * 0.3], [w, y0 + h], [-w, y0 + h]])); } });
  }
}

function sacOn(ctx, k, b, o) {
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw;
  const dx = (o.don || 0) * w * 0.06;
  if (s.stil === 'atkuyrugu') {
    const yol = egri([[-w * 0.53, y0 + h * 0.06], [-w * 0.52, y0 - h * 0.3], [-w * 0.2, y0 - h * 0.52], [w * 0.25, y0 - h * 0.5], [w * 0.52, y0 - h * 0.28],
      [w * 0.53, y0 + h * 0.05], [w * 0.42, y0 - h * 0.12], [w * 0.1 + dx, y0 - h * 0.26], [-w * 0.18 + dx, y0 - h * 0.16], [-w * 0.42, y0 - h * 0.02]]);
    sekil(ctx, yol, s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.9); c.lineWidth = 7; c.lineCap = 'round';
      c.stroke(egri([[-w * 0.3, y0 - h * 0.36], [-w * 0.05, y0 - h * 0.45], [w * 0.2, y0 - h * 0.44]], false)); } });
    // yüzü çerçeveleyen tutamlar
    sekil(ctx, egri([[-w * 0.5, y0 - h * 0.1], [-w * 0.42, y0 + h * 0.1], [-w * 0.46, y0 + h * 0.36], [-w * 0.54, y0 + h * 0.2]]), s.renk, { lw: lw * 0.8 });
    sekil(ctx, egri([[w * 0.5, y0 - h * 0.1], [w * 0.43, y0 + h * 0.1], [w * 0.46, y0 + h * 0.34], [w * 0.54, y0 + h * 0.2]]), s.renk, { lw: lw * 0.8 });
  } else if (s.stil === 'kisa' || s.stil === 'kisa_yetiskin') {
    const ad = s.stil === 'kisa' ? 1 : 0.7;
    const pts = [[-w * 0.53, y0 + h * 0.02], [-w * 0.54, y0 - h * 0.32], [-w * 0.25, y0 - h * 0.56], [w * 0.2, y0 - h * 0.56], [w * 0.52, y0 - h * 0.34], [w * 0.54, y0 + h * 0.0]];
    // kâkül: zikzak alt kenar
    const kakul = [[w * 0.46, y0 - h * 0.12], [w * 0.36 + dx, y0 - h * (0.2 - 0.06 * ad)], [w * 0.26 + dx, y0 - h * 0.15], [w * 0.14 + dx, y0 - h * (0.22 - 0.07 * ad)],
      [w * 0.02 + dx, y0 - h * 0.16], [-w * 0.12 + dx, y0 - h * (0.24 - 0.08 * ad)], [-w * 0.24 + dx, y0 - h * 0.17], [-w * 0.36 + dx, y0 - h * (0.22 - 0.05 * ad)], [-w * 0.46, y0 - h * 0.12]];
    const yol = P(); yol.moveTo(...pts[0]);
    const e = egri([...pts], false); // dış kontur
    const tum = egri([...pts, ...kakul.map(p => p)], true, 0.3);
    sekil(ctx, tum, s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.lineCap = 'round';
      c.stroke(egri([[-w * 0.28, y0 - h * 0.42], [0, y0 - h * 0.5], [w * 0.22, y0 - h * 0.45]], false)); } });
    if (s.stil === 'kisa_yetiskin') { // şakaklarda kır
      cizgi(ctx, [[-w * 0.5, y0 - h * 0.12], [-w * 0.5, y0 + h * 0.02]], 6, '#9a9494'); cizgi(ctx, [[w * 0.5, y0 - h * 0.12], [w * 0.5, y0 + h * 0.02]], 6, '#9a9494');
    }
  } else if (s.stil === 'orgu') {
    sekil(ctx, egri([[-w * 0.53, y0 + h * 0.08], [-w * 0.52, y0 - h * 0.3], [-w * 0.22, y0 - h * 0.54], [w * 0.22, y0 - h * 0.54], [w * 0.52, y0 - h * 0.3], [w * 0.53, y0 + h * 0.08],
      [w * 0.44, y0 - h * 0.1], [w * 0.18 + dx, y0 - h * 0.28], [dx, y0 - h * 0.36], [-w * 0.18 + dx, y0 - h * 0.28], [-w * 0.44, y0 - h * 0.1]]), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.stroke(egri([[-w * 0.3, y0 - h * 0.4], [-w * 0.08, y0 - h * 0.5]], false)); c.stroke(egri([[w * 0.1, y0 - h * 0.5], [w * 0.3, y0 - h * 0.42]], false)); } });
    cizgi(ctx, [[dx, y0 - h * 0.36], [dx * 0.5, y0 - h * 0.52]], 3, koyu(s.renk, 0.3));
  } else if (s.stil === 'uzun') {
    sekil(ctx, egri([[-w * 0.55, y0 + h * 0.4], [-w * 0.54, y0 - h * 0.3], [-w * 0.2, y0 - h * 0.55], [w * 0.2, y0 - h * 0.55], [w * 0.54, y0 - h * 0.3], [w * 0.55, y0 + h * 0.4],
      [w * 0.42, y0 + h * 0.3], [w * 0.4, y0 - h * 0.08], [w * 0.12 + dx, y0 - h * 0.3], [dx, y0 - h * 0.38], [-w * 0.12 + dx, y0 - h * 0.3], [-w * 0.4, y0 - h * 0.08], [-w * 0.42, y0 + h * 0.3]]), s.renk,
      { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak, 0.8); c.lineWidth = 6; c.stroke(egri([[-w * 0.36, y0 - h * 0.3], [-w * 0.12, y0 - h * 0.46]], false)); } });
  } else if (s.stil === 'tulbent' || s.stil === 'basortu') {
    // alında başörtüsü kenarı (yüz oval açıklık)
    const kenar = egri([[-w * 0.6, y0 + h * 0.2], [-w * 0.58, y0 - h * 0.35], [0, y0 - h * 0.62], [w * 0.58, y0 - h * 0.35], [w * 0.6, y0 + h * 0.2], [w * 0.52, y0 + h * 0.42],
      [w * 0.44, y0 + h * 0.1], [w * 0.4, y0 - h * 0.2], [0, y0 - h * 0.34], [-w * 0.4, y0 - h * 0.2], [-w * 0.44, y0 + h * 0.1], [-w * 0.52, y0 + h * 0.42]], true, 0.4);
    if (s.stil === 'tulbent' && s.tel) { // alında kır saç
      sekil(ctx, egri([[-w * 0.36, y0 - h * 0.18], [0, y0 - h * 0.32], [w * 0.36, y0 - h * 0.18], [0, y0 - h * 0.24]]), s.tel, { lw: lw * 0.7 });
    }
    sekil(ctx, kenar, s.renk, { lw, golge: (c) => {
      c.strokeStyle = rgba(s.kenar, 0.9); c.lineWidth = 4; c.setLineDash([3, 9]);
      c.stroke(egri([[-w * 0.44, y0 + h * 0.1], [-w * 0.4, y0 - h * 0.2], [0, y0 - h * 0.34], [w * 0.4, y0 - h * 0.2], [w * 0.44, y0 + h * 0.1]], false)); c.setLineDash([]);
      if (s.desen) { c.fillStyle = s.desen; const r = C.tohum(5); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, rr = 0.4 + r() * 0.3; c.beginPath(); c.arc(Math.cos(a) * w * rr * 1.1, y0 + Math.sin(a) * h * rr - h * 0.1, 4, 0, 7); c.fill(); } }
    } });
    // çene altında düğüm
    sekil(ctx, elips(w * 0.05, y0 + h * 0.56, w * 0.07, h * 0.04), s.renk, { lw: lw * 0.8 });
  } else if (s.stil === 'kasket') {
    cizgi(ctx, [[-w * 0.5, y0 - h * 0.15], [-w * 0.52, y0 + h * 0.05]], 9, s.renk); cizgi(ctx, [[w * 0.5, y0 - h * 0.15], [w * 0.52, y0 + h * 0.05]], 9, s.renk);
    sekil(ctx, egri([[-w * 0.56, y0 - h * 0.18], [-w * 0.5, y0 - h * 0.48], [0, y0 - h * 0.6], [w * 0.52, y0 - h * 0.5], [w * 0.6, y0 - h * 0.2], [0, y0 - h * 0.25]]), s.sapka,
      { lw, golge: (c) => { c.strokeStyle = rgba('#ffffff', 0.12); c.lineWidth = 5; for (let i = -3; i <= 3; i++) c.stroke(egri([[i * w * 0.12, y0 - h * 0.56], [i * w * 0.14, y0 - h * 0.22]], false)); } });
    sekil(ctx, egri([[-w * 0.6, y0 - h * 0.2], [0, y0 - h * 0.28], [w * 0.62, y0 - h * 0.2], [w * 0.4, y0 - h * 0.12], [0, y0 - h * 0.15], [-w * 0.4, y0 - h * 0.12]]), koyu(s.sapka, 0.15), { lw });
  }
}

function sacArkadan(ctx, k, b, o) { // arka görünüşte kafayı örten saç
  const s = k.sac, w = b.bw, h = b.bh, y0 = b.basY, lw = b.lw, r = o.ruzgar || 0;
  if (s.stil === 'tulbent' || s.stil === 'basortu') {
    sekil(ctx, egri([[-w * 0.6, y0], [-w * 0.55, y0 - h * 0.5], [0, y0 - h * 0.64], [w * 0.55, y0 - h * 0.5], [w * 0.6, y0], [w * 0.75, y0 + h * 0.75], [0, y0 + h * 0.85], [-w * 0.75, y0 + h * 0.75]]), s.renk, { lw });
    return;
  }
  const alt = s.stil === 'uzun' ? 1.25 : (s.stil === 'atkuyrugu' ? 0.35 : 0.42);
  sekil(ctx, egri([[-w * 0.54, y0 + h * 0.1], [-w * 0.52, y0 - h * 0.32], [0, y0 - h * 0.56], [w * 0.52, y0 - h * 0.32], [w * 0.54, y0 + h * 0.1], [w * 0.4, y0 + h * alt], [0, y0 + h * (alt + 0.05)], [-w * 0.4, y0 + h * alt]]),
    s.stil === 'kasket' ? '#8b847c' : s.renk, { lw, golge: (c) => { c.strokeStyle = rgba(s.parlak || '#ffffff', 0.5); c.lineWidth = 6; c.stroke(egri([[-w * 0.25, y0 - h * 0.4], [0, y0 - h * 0.48], [w * 0.25, y0 - h * 0.4]], false)); } });
  if (s.stil === 'atkuyrugu') {
    sekil(ctx, elips(0, y0 + h * 0.1, w * 0.08, h * 0.05), '#b04a4a', { lw: lw * 0.7 });
    sekil(ctx, egri([[-w * 0.12, y0 + h * 0.12], [w * 0.12, y0 + h * 0.12], [w * 0.14 + r * 30, y0 + h * 0.7], [r * 40, y0 + h * 1.0], [-w * 0.1 + r * 20, y0 + h * 0.7]]), s.renk, { lw });
  }
  if (s.stil === 'kasket') sekil(ctx, egri([[-w * 0.56, y0 - h * 0.15], [-w * 0.5, y0 - h * 0.48], [0, y0 - h * 0.6], [w * 0.52, y0 - h * 0.5], [w * 0.58, y0 - h * 0.15], [0, y0 - h * 0.2]]), s.sapka, { lw });
  if (s.stil === 'orgu') for (const tr of [-1, 1]) for (let i = 0; i < 6; i++) sekil(ctx, elips(tr * w * 0.2, y0 + h * 0.3 + i * h * 0.13, w * 0.08, h * 0.08), s.renk, { lw: lw * 0.8 });
}

// ---------- yüz ----------
function yuzYolu(w, h, cocuk) {
  const yan = cocuk ? 0.5 : 0.49, yanak = cocuk ? 0.48 : 0.45, cene = cocuk ? 0.34 : 0.3;
  return egri([[0, -h * 0.5], [w * 0.36, -h * 0.44], [w * yan, -h * 0.16], [w * yanak, h * 0.14], [w * cene, h * 0.36], [w * 0.13, h * 0.48], [0, h * 0.5],
    [-w * 0.13, h * 0.48], [-w * cene, h * 0.36], [-w * yanak, h * 0.14], [-w * yan, -h * 0.16], [-w * 0.36, -h * 0.44]], true, 0.55);
}

function goz(ctx, x, y, rx, ry, k, o, taraf) {
  const ac = C.kis(o.goz == null ? 1 : o.goz, 0, 1);
  const f = o.ifade || {};
  const buyu = 1 + (f.korku || 0) * 0.18;
  ry *= buyu; rx *= 1 + (f.korku || 0) * 0.06;
  const lw = 3.2;
  if (ac < 0.18 || f.uyku) { // kapalı göz
    const p = P(); p.moveTo(x - rx, y); p.quadraticCurveTo(x, y + ry * (f.uyku ? 0.7 : 0.45), x + rx, y);
    ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineWidth = lw * 1.6; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore();
    if (k.kiz) cizgi(ctx, [[x + taraf * rx, y], [x + taraf * (rx + 9), y - 6]], 3, RENK_KONTUR);
    return;
  }
  const ryA = ry * ac;
  const ust = (f.kizgin || 0) > 0 ? f.kizgin * ry * 0.35 : 0;
  const yol = P();
  yol.moveTo(x - rx, y);
  yol.bezierCurveTo(x - rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust * 0.2 : ust), x + rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust : ust * 0.2), x + rx, y);
  yol.bezierCurveTo(x + rx * 0.6, y + ryA * 1.05, x - rx * 0.6, y + ryA * 1.05, x - rx, y);
  yol.closePath();
  ctx.save();
  ctx.fillStyle = '#fbf8f4'; ctx.fill(yol);
  ctx.clip(yol);
  const bx = (o.bakis ? o.bakis[0] : 0) * rx * 0.42, by = (o.bakis ? o.bakis[1] : 0) * ry * 0.3;
  const ir = ry * (0.92 - (f.korku || 0) * 0.15);
  ctx.fillStyle = radyalGrad(ctx, x + bx, y + by + ir * 0.3, 1, ir * 1.1, [[0, acik(k.goz, 0.35)], [0.7, k.goz], [1, koyu(k.goz, 0.35)]]);
  ctx.beginPath(); ctx.arc(x + bx, y + by, ir, 0, 7); ctx.fill();
  ctx.fillStyle = '#140e0e'; ctx.beginPath(); ctx.arc(x + bx, y + by, ir * 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(x + bx + ir * 0.35, y + by - ir * 0.38, ir * 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x + bx - ir * 0.35, y + by + ir * 0.35, ir * 0.13, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(60,30,30,0.18)'; ctx.fillRect(x - rx, y - ryA * 1.3, rx * 2, ryA * 0.45); // üst kapak gölgesi
  ctx.restore();
  // üst kapak çizgisi
  const kp = P(); kp.moveTo(x - rx * 1.02, y + 1);
  kp.bezierCurveTo(x - rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust * 0.2 : ust), x + rx * 0.6, y - ryA * 1.25 + (taraf < 0 ? ust : ust * 0.2), x + rx * 1.02, y + 1);
  ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = lw * 1.8; ctx.stroke(kp);
  if (k.kiz) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + taraf * rx, y - 1); ctx.lineTo(x + taraf * (rx + 10), y - ryA * 0.7 - 6); ctx.stroke(); }
  ctx.lineWidth = 2; ctx.strokeStyle = rgba(RENK_KONTUR, 0.5);
  const ap = P(); ap.moveTo(x - rx * 0.8, y + ryA * 0.85); ap.quadraticCurveTo(x, y + ryA * 1.15, x + rx * 0.8, y + ryA * 0.85); ctx.stroke(ap);
  ctx.restore();
}

function yuz(ctx, k, b, o) {
  const w = b.bw, h = b.bh, y0 = b.basY, cocuk = b === TIP.cocuk, f = o.ifade || {};
  const dx = (o.don || 0) * w * 0.12;
  ctx.save(); ctx.translate(0, y0);
  // kulaklar
  for (const tr of [-1, 1]) sekil(ctx, elips(tr * w * 0.49 + dx * 0.3, h * 0.04, w * 0.07, h * 0.1), k.ten, { lw: b.lw * 0.9 });
  const yy = yuzYolu(w, h, cocuk);
  sekil(ctx, yy, k.ten, { lw: b.lw, golge: (c) => {
    c.fillStyle = rgba(koyu(k.ten, 0.3), 0.22); // yan gölge
    c.fill(egri([[w * 0.52, -h * 0.4], [w * 0.52, h * 0.5], [w * 0.28, h * 0.45], [w * 0.4, 0], [w * 0.3, -h * 0.4]]));
    c.fillStyle = rgba(koyu(k.ten, 0.4), 0.18); c.fillRect(-w, -h * 0.5, w * 2, h * 0.12); // saç gölgesi
  } });
  // allık
  const yan = (k.yanak || 0.2) + (f.yanak || 0);
  if (yan > 0) for (const tr of [-1, 1]) {
    ctx.fillStyle = radyalGrad(ctx, tr * w * 0.3 + dx, h * 0.2, 1, w * 0.13, [[0, rgba('#f08a8a', 0.55 * yan)], [1, rgba('#f08a8a', 0)]]);
    ctx.fillRect(tr * w * 0.3 + dx - w * 0.14, h * 0.06, w * 0.28, h * 0.28);
  }
  if (k.soluk) { ctx.fillStyle = rgba('#9aa6c8', 0.12); ctx.fill(yy); }
  // sakal gölgesi
  if (k.sakal) { ctx.save(); ctx.clip(yy); ctx.fillStyle = radyalGrad(ctx, 0, h * 0.5, h * 0.05, h * 0.3, [[0, rgba('#3a3030', 0.2)], [1, rgba('#3a3030', 0)]]); ctx.fillRect(-w, h * 0.22, w * 2, h * 0.4); ctx.restore(); }
  // gözler
  const gy = h * 0.06, gx = w * 0.205, grx = w * (cocuk ? 0.128 : 0.112), gry = h * (cocuk ? 0.092 : 0.074);
  goz(ctx, -gx + dx, gy, grx, gry, k, o, -1);
  goz(ctx, gx + dx, gy, grx, gry, k, o, 1);
  // kaşlar
  const kas = f.kas || 0, kalk = (f.kasKalk || 0) + (f.korku || 0) * 0.6;
  for (const tr of [-1, 1]) {
    const ky = gy - gry - h * 0.07 - kalk * h * 0.05;
    const ic = [tr * w * 0.08 + dx, ky + kas * h * 0.045 - (kas < 0 ? 0 : 0)];
    const dis = [tr * w * 0.33 + dx, ky + h * 0.01 - kas * h * 0.015];
    const orta = [tr * w * 0.2 + dx, ky - h * 0.025 + (kas < 0 ? kas * h * 0.01 : 0)];
    if (kas < 0) ic[1] = ky + kas * h * 0.05; // üzgün: iç uç yukarı
    cizgi(ctx, [ic, orta, dis], cocuk ? 7 : 7.5, k.kas, true);
  }
  // kırışıklık
  if (k.kirisik) {
    const a = rgba(koyu(k.ten, 0.45), 0.55 * k.kirisik);
    for (const tr of [-1, 1]) {
      cizgi(ctx, [[tr * (gx + grx + 8) + dx, gy - 4], [tr * (gx + grx + 18) + dx, gy - 10]], 2.5, a);
      cizgi(ctx, [[tr * (gx + grx + 8) + dx, gy + 6], [tr * (gx + grx + 18) + dx, gy + 10]], 2.5, a);
      cizgi(ctx, [[tr * w * 0.13 + dx, h * 0.22], [tr * w * 0.18 + dx, h * 0.33]], 3, a, true);
    }
    cizgi(ctx, [[-w * 0.15 + dx, -h * 0.26], [w * 0.15 + dx, -h * 0.26]], 2.5, a, true);
  }
  // burun
  cizgi(ctx, [[-w * 0.02 + dx * 1.1, h * 0.17], [w * 0.035 + dx * 1.1, h * 0.215], [w * 0.0 + dx * 1.1, h * 0.235]], 3.5, rgba(koyu(k.ten, 0.5), 0.9), true);
  // bıyık
  const my = h * 0.33;
  if (k.biyik) sekil(ctx, egri([[-w * 0.2 + dx, my - h * 0.02], [-w * 0.1 + dx, my - h * 0.075], [dx, my - h * 0.06], [w * 0.1 + dx, my - h * 0.075], [w * 0.2 + dx, my - h * 0.02], [dx, my - h * 0.035]]), k.biyik, { lw: b.lw * 0.8 });
  // ağız
  const ag = C.kis(o.agiz || 0, 0, 1), gul = f.gulus || 0, mw = w * (0.17 + Math.max(0, gul) * 0.06);
  const mx = dx;
  if (ag < 0.07) {
    const p = P(); p.moveTo(mx - mw / 2, my); p.quadraticCurveTo(mx, my + gul * mw * 0.45, mx + mw / 2, my);
    ctx.save(); ctx.strokeStyle = RENK_KONTUR; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore();
  } else {
    const ah = h * (0.03 + ag * 0.075), aw = mw * (0.75 + ag * 0.15);
    const p = P(); p.moveTo(mx - aw / 2, my); p.quadraticCurveTo(mx, my - ah * 0.25 + gul * 6, mx + aw / 2, my);
    p.quadraticCurveTo(mx, my + ah * 1.6 + gul * 6, mx - aw / 2, my); p.closePath();
    sekil(ctx, p, '#6e2a2e', { lw: 3.5, golge: (c) => {
      c.fillStyle = '#e07a82'; c.beginPath(); c.ellipse(mx, my + ah * 1.1, aw * 0.3, ah * 0.45, 0, 0, 7); c.fill();
      if (ag > 0.45) { c.fillStyle = '#fbf6f0'; c.fillRect(mx - aw / 2, my - ah, aw, ah * 1.05); }
    } });
  }
  // gözyaşı
  if (f.yas) for (const tr of [-1, 1]) {
    const x = tr * gx + dx + tr * 4, y1 = gy + gry * 0.9, y2 = y1 + h * 0.18 * f.yas;
    cizgi(ctx, [[x, y1], [x - tr * 3, (y1 + y2) / 2], [x, y2]], 7, rgba('#a8d4f0', 0.85), true);
    cizgi(ctx, [[x - 1.5, y1 + 4], [x - 2, y2 - 4]], 2, rgba('#ffffff', 0.8));
  }
  ctx.restore();
}

// ---------- gövde ----------
function govdeYolu(b, kalin = 0) {
  const sw = b.omuzW + kalin, bw = b.belW + kalin, kw = b.kalcaW + kalin;
  return egri([[-b.boyunW * 0.7, b.boyunY + 6], [-sw * 0.8, b.omuzY + 2], [-sw, b.omuzY + 30], [-sw + 6, b.omuzY + 110], [-bw, b.belY], [-kw, b.kalcaY + 30],
    [kw, b.kalcaY + 30], [bw, b.belY], [sw - 6, b.omuzY + 110], [sw, b.omuzY + 30], [sw * 0.8, b.omuzY + 2], [b.boyunW * 0.7, b.boyunY + 6]], true, 0.4);
}

function ustGiysi(ctx, k, b, o, arka) {
  const u = k.ust, lw = b.lw, kal = u.bol ? 14 : 0;
  const g = govdeYolu(b, kal);
  sekil(ctx, g, u.renk, { lw, golge: (c) => {
    c.fillStyle = rgba(koyu(u.renk, 0.35), 0.35); c.fill(egri([[b.omuzW * 0.55, b.omuzY], [b.omuzW + 30, b.omuzY], [b.kalcaW + 30, b.kalcaY + 40], [b.kalcaW * 0.5, b.kalcaY + 40]]));
    if (u.tur === 'kazak' || u.tur === 'balikci') { // örgü dokusu
      c.strokeStyle = rgba(koyu(u.renk, 0.3), 0.25); c.lineWidth = 3;
      for (let x = -b.omuzW; x <= b.omuzW; x += 22) { c.beginPath(); c.moveTo(x, b.omuzY + 40); c.lineTo(x * 0.85, b.kalcaY + 20); c.stroke(); }
      c.fillStyle = rgba(koyu(u.renk, 0.25), 0.7); c.fillRect(-b.kalcaW - 20, b.kalcaY + 6, (b.kalcaW + 20) * 2, 22);
    }
  } });
  if (arka) return;
  if (u.tur === 'mont' || u.tur === 'ceket' || u.tur === 'hirka' || u.tur === 'yelek') {
    // iç giysi V alanı + yakalar
    const v = egri([[-b.boyunW * 0.75, b.boyunY + 6], [b.boyunW * 0.75, b.boyunY + 6], [0, b.omuzY + (u.tur === 'mont' ? 70 : 150)]]);
    sekil(ctx, v, u.ic || '#ddd', { lw: lw * 0.8 });
    if (u.tur === 'mont') {
      sekil(ctx, egri([[-b.boyunW * 1.25, b.boyunY - 4], [-b.boyunW * 0.4, b.boyunY + 8], [-6, b.omuzY + 80], [-b.boyunW * 1.6, b.omuzY + 30]]), koyu(u.renk, 0.12), { lw: lw * 0.8 });
      sekil(ctx, egri([[b.boyunW * 1.25, b.boyunY - 4], [b.boyunW * 0.4, b.boyunY + 8], [6, b.omuzY + 80], [b.boyunW * 1.6, b.omuzY + 30]]), koyu(u.renk, 0.12), { lw: lw * 0.8 });
      cizgi(ctx, [[0, b.omuzY + 80], [0, b.kalcaY + 30]], 3, rgba(RENK_KONTUR, 0.8));
      for (let i = 0; i < 4; i++) sekil(ctx, elips(-16, b.omuzY + 120 + i * 70, 6, 6), '#d9c9a8', { lw: 2 });
      for (const tr of [-1, 1]) cizgi(ctx, [[tr * b.belW * 0.55, b.belY + 10], [tr * b.belW * 0.2, b.belY + 4]], 4, rgba(RENK_KONTUR, 0.7)); // cepler
    } else {
      cizgi(ctx, [[0, b.omuzY + 150], [0, b.kalcaY + 30]], 3, rgba(RENK_KONTUR, 0.6));
      for (let i = 0; i < 3; i++) sekil(ctx, elips(-12, b.omuzY + 175 + i * 60, 5.5, 5.5), koyu(u.renk, 0.3), { lw: 1.8 });
      if (u.tur === 'ceket') for (const tr of [-1, 1]) sekil(ctx, egri([[tr * b.boyunW * 0.8, b.boyunY + 8], [tr * b.boyunW * 1.4, b.omuzY + 20], [tr * 8, b.omuzY + 150]]), koyu(u.renk, 0.1), { lw: lw * 0.8 });
    }
  } else if (u.tur === 'balikci') {
    sekil(ctx, C.yuvarlakDik(-b.boyunW * 1.05, b.boyunY - 30, b.boyunW * 2.1, 52, 16), acik(u.renk, 0.05), { lw, golge: (c) => {
      c.strokeStyle = rgba(koyu(u.renk, 0.25), 0.6); c.lineWidth = 3; for (let x = -b.boyunW; x < b.boyunW; x += 10) { c.beginPath(); c.moveTo(x, b.boyunY - 30); c.lineTo(x, b.boyunY + 22); c.stroke(); } } });
  } else if (u.tur === 'kazak' || u.tur === 'pijama') {
    sekil(ctx, egri([[-b.boyunW * 1.05, b.boyunY + 2], [0, b.boyunY + 26], [b.boyunW * 1.05, b.boyunY + 2], [0, b.boyunY + 12]]), koyu(u.renk, 0.15), { lw: lw * 0.8 });
    if (u.tur === 'pijama') for (let i = 0; i < 3; i++) sekil(ctx, elips(0, b.omuzY + 60 + i * 55, 5, 5), '#ffffff', { lw: 1.8 });
  }
}

function altGiysi(ctx, k, b, o, bacaklar) {
  const a = k.alt, lw = b.lw;
  if (a.tur === 'etek') {
    const uz = b === TIP.cocuk ? 0.45 : 0.9;
    const alt = b.kalcaY + (-b.kalcaY) * uz;
    const sal = Math.sin((o.t || 0) * 2.2) * 6 + (o.ruzgar || 0) * 20;
    sekil(ctx, egri([[-b.belW, b.belY + 10], [b.belW, b.belY + 10], [b.kalcaW * 1.35 + sal, alt], [sal * 0.5, alt + 8], [-b.kalcaW * 1.35 + sal, alt]], true, 0.3), a.renk, { lw, golge: (c) => {
      c.strokeStyle = rgba(koyu(a.renk, 0.3), 0.5); c.lineWidth = 3; for (const x of [-0.6, -0.2, 0.25, 0.65]) { c.beginPath(); c.moveTo(x * b.belW, b.belY + 30); c.lineTo(x * b.kalcaW * 1.3 + sal, alt); c.stroke(); }
      if (a.cicek) { c.fillStyle = a.cicek; const r = C.tohum(9); for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((r() - 0.5) * b.kalcaW * 2.6, b.belY + r() * (alt - b.belY), 5, 0, 7); c.fill(); } }
    } });
  }
}

function bacakCiz(ctx, k, b, o) {
  const a = k.alt, lw = b.lw, faz = o.yuru || 0;
  const ay = [];
  for (const tr of [-1, 1]) {
    const kal = [tr * b.kalcaW * 0.5, b.kalcaY + 30];
    const adim = o.yuru != null ? Math.sin(faz + (tr > 0 ? Math.PI : 0)) : 0;
    const ayak = [tr * b.kalcaW * 0.55 + adim * 6, -Math.max(0, adim) * 18];
    const diz = [tr * b.kalcaW * 0.52, (kal[1] + ayak[1]) / 2];
    const renk = a.tur === 'etek' ? (b === TIP.cocuk ? '#efe6dc' : '#3a3036') : a.renk;
    uzuv(ctx, [kal, diz, [ayak[0], ayak[1] - 20]], b.bacakG, renk, lw);
    if (a.yama && tr < 0) sekil(ctx, C.yuvarlakDik(diz[0] - 16, diz[1] - 14, 30, 28, 4), a.yama, { lw: 2.5 });
    ay.push(ayak);
  }
  for (const [x, y] of ay) sekil(ctx, egri([[x - b.bacakG * 0.6, y - 4], [x - b.bacakG * 0.55, y - 30], [x + b.bacakG * 0.55, y - 30], [x + b.bacakG * 0.7, y - 4], [x, y + 2]]), k.ayakkabi, { lw });
}

function atki(ctx, k, b, o) {
  const r = o.ruzgar || 0, t = o.t || 0, lw = b.lw;
  const y = b.boyunY + 4;
  sekil(ctx, egri([[-b.boyunW * 1.5, y - 22], [0, y - 4], [b.boyunW * 1.5, y - 22], [b.boyunW * 1.7, y + 12], [0, y + 30], [-b.boyunW * 1.7, y + 12]], true, 0.45), k.atki, { lw,
    golge: (c) => { c.strokeStyle = rgba('#7a1f18', 0.5); c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 14, y - 20); c.lineTo(i * 14, y + 30); c.stroke(); } } });
  // sarkan uç (rüzgârda dalgalanır)
  const sal = Math.sin(t * 5) * 6 * (0.3 + Math.abs(r)) + r * 70;
  const x0 = b.boyunW * 0.9;
  sekil(ctx, egri([[x0 - 18, y + 14], [x0 + 18, y + 10], [x0 + 22 + sal * 0.5, y + 90], [x0 + 18 + sal, y + 160], [x0 - 18 + sal, y + 162], [x0 - 16 + sal * 0.5, y + 90]], true, 0.4), koyu(k.atki, 0.05), { lw });
  for (let i = 0; i < 4; i++) cizgi(ctx, [[x0 - 14 + sal + i * 10, y + 162], [x0 - 14 + sal * 1.05 + i * 10, y + 180]], 4, k.atki);
}

// ---------- ana çizim ----------
/*
 o: { x, y, s, yon:'on'|'arka', kolL, kolR, ifade, agiz, goz, bakis:[x,y], don, egim, t, nefes, bacak:true|false, yuru, ruzgar,
      onEl:(ctx, sol, sag)=>{}, govdeYok, sadeceBas }
*/
function ciz(ctx, ad, o) {
  const k = K[ad]; const b = TIP[k.tip];
  const t = o.t || 0;
  const nf = o.nefes === false ? 0 : Math.sin(t * 2 * Math.PI / 3.6 + (o.faz || 0));
  ctx.save();
  ctx.translate(o.x, o.y);
  const s = (o.s || 1) * (k.olcek || 1);
  ctx.scale(s * (o.ayna ? -1 : 1), s);
  // zemine temas gölgesi: ayakta duran karakter havada durmasın (yürürken zeminde kalır)
  if (!o.sadeceBas && o.bacak !== false && o.zeminGolge !== false) {
    const gr = b.kalcaW * 1.9;
    ctx.save(); ctx.scale(1, 0.15);
    ctx.fillStyle = radyalGrad(ctx, 0, 0, 0, gr, [[0, 'rgba(24,16,12,0.34)'], [0.55, 'rgba(24,16,12,0.18)'], [1, 'rgba(24,16,12,0)']]);
    ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (o.yuru != null) ctx.translate(0, -Math.abs(Math.sin(o.yuru)) * 10);
  const arka = o.yon === 'arka';
  const kolL = o.kolL || 'yan', kolR = o.kolR || 'yan';
  const kL = kolNoktalari(b, -1, kolL, t), kR = kolNoktalari(b, 1, kolR, t);
  const kolCiz = (kn, renk) => {
    const elRenk = k.ten;
    uzuv(ctx, [kn.S, kn.E, kn.El], b.kolG, renk, b.lw);
    // manşet
    const yon = [kn.El[0] - kn.E[0], kn.El[1] - kn.E[1]], L = Math.hypot(...yon) || 1;
    const m = [kn.El[0] - yon[0] / L * b.el * 0.9, kn.El[1] - yon[1] / L * b.el * 0.9];
    uzuv(ctx, [[m[0] - yon[0] / L * 6, m[1] - yon[1] / L * 6], m], b.kolG * 1.02, koyu(renk, 0.12), b.lw * 0.6);
    return elRenk;
  };
  const elCiz = (kn) => sekil(ctx, elips(kn.El[0], kn.El[1] + 2, b.el, b.el * 1.12, Math.atan2(kn.El[0] - kn.E[0], kn.El[1] - kn.E[1]) * -0.5), k.ten, { lw: b.lw * 0.9 });
  const kolRenk = k.ust.tur === 'yelek' ? k.ust.ic : k.ust.renk;

  if (!o.sadeceBas) {
    // nefes: gövde hafif ölçek
    ctx.save();
    ctx.translate(0, b.kalcaY); ctx.scale(1 + nf * 0.006, 1 + nf * 0.01); ctx.translate(0, -b.kalcaY);
    if (!arka) sacArka(ctx, k, b, { ...o, t });
    if (o.bacak !== false) bacakCiz(ctx, k, b, o);
    altGiysi(ctx, k, b, o);
    // arkadan görünüşte kollar gövdenin arkasında değil, yanında
    sekil(ctx, C.yuvarlakDik(-b.boyunW / 2, b.boyunY - 30, b.boyunW, 50, 10), koyu(k.ten, 0.06), { lw: b.lw });
    ustGiysi(ctx, k, b, o, arka);
    if (k.atki && !o.atkiYok) atki(ctx, k, b, { ...o, t });
    const sol = kolCiz(kL, kolRenk), sag = kolCiz(kR, kolRenk);
    if (o.onEl) o.onEl(ctx, kL.El, kR.El, s);
    elCiz(kL); elCiz(kR);
    if (o.sonEl) o.sonEl(ctx, kL.El, kR.El, s);
    ctx.restore();
  }
  // baş
  ctx.save();
  const by = b.basY + b.bh * 0.5;
  ctx.translate(0, nf * 2.5);
  ctx.translate(0, by); ctx.rotate(o.egim || 0); ctx.translate(0, -by);
  if (arka) {
    for (const tr of [-1, 1]) sekil(ctx, elips(tr * b.bw * 0.5, b.basY + b.bh * 0.04, b.bw * 0.07, b.bh * 0.1), k.ten, { lw: b.lw * 0.9 });
    sekil(ctx, C.yuvarlakDik(-b.bw * 0.42, b.basY - b.bh * 0.4, b.bw * 0.84, b.bh * 0.85, b.bw * 0.4), k.ten, { lw: b.lw });
    sacArkadan(ctx, k, b, { ...o, t });
  } else {
    if (o.sadeceBas) sacArka(ctx, k, b, { ...o, t });
    yuz(ctx, k, b, o);
    sacOn(ctx, k, b, o);
  }
  ctx.restore();
  ctx.restore();
  return { b, s, kL, kR };
}

module.exports = { ciz, K, TIP, KOL, kolNoktalari };
