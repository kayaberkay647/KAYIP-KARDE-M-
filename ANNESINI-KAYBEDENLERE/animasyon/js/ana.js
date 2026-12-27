// ANNESİNİ KAYBEDENLERE MÜJDE — kare çizimi: çekimler, renk tonu, sinema geçişleri (perde, mürekkep, gökyüzü, sütun, ışık halkası, odak), altyazı
const FPS = 30, SURE = 117.2;
const KAPANIS = 6.4, TOPLAM_SURE = SURE + KAPANIS;   // sözler bitince: kapanış sahnesi + TAKİP ET
let ANA, CTX, TA, TAC, TB, TBC, MK, MKC, KN, KNC, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval(); [MK, MKC] = tuval(270, 480); [KN, KNC] = tuval(270, 480);
  await Promise.all(['800 72px "Nunito"', '900 72px "Nunito"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla();
}

// ---- altyazı: sakin, yumuşakça belirip kaybolan krem yazı
const duzMetin = m => m.replace(/[\[\]]/g, '');
function satirBol(ctx, metin, enGen) {        // iki satıra bölünecekse satırlar dengeli olsun
  const g = m => ctx.measureText(duzMetin(m)).width, K = metin.split(' '); if (g(metin) <= enGen) return [metin]; let en = null; for (let i = 1; i < K.length; i++) { const a = K.slice(0, i).join(' '), b = K.slice(i).join(' '), w = Math.max(g(a), g(b)); if (!en || w < en[0]) en = [w, a, b]; } return [en[1], en[2]];
}
function altyaziCiz(ctx, t, ogeler, boyut = 72, y0 = 1500) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue; const g = yumusak(aralik(t, o.a, o.a + 0.18)), alfa = g * (1 - yumusak(aralik(t, o.b - 0.1, o.b)));
    ctx.save(); ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = alfa; ctx.translate(W / 2, y0 + 10 * (1 - g)); const sat = satirBol(ctx, o.m, 860); let vur = false;
    sat.forEach((m, i) => { const y = (i - (sat.length - 1) / 2) * boyut * 1.14, L = m.split(/([\[\]])/), P = []; let x = -ctx.measureText(duzMetin(m)).width / 2; for (const q of L) { if (q === '[') { vur = true; continue; } if (q === ']') { vur = false; continue; } if (!q) continue; P.push([q, x, vur]); x += ctx.measureText(q).width; }
      ctx.save(); ctx.shadowColor = 'rgba(30,14,40,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5; ctx.strokeStyle = '#3d2347'; ctx.lineWidth = boyut * 0.2; for (const [q, X] of P) ctx.strokeText(q, X, y); ctx.restore(); for (const [q, X, v] of P) { ctx.fillStyle = v ? '#ffd05a' : '#fffaf2'; ctx.fillText(q, X, y); } });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → renk tonu → canlı renk katmanı (su, ışık, yavrular) → ekran efektleri
// kamera göğe kalkarken sahnenin üstünde kesintisiz uzanan gök
function gokUzat(ctx, gece, t, hx = 540) {
  if (gece) { ctx.translate(hx - 540, 0); ctx.fillStyle = '#1b2748'; ctx.fillRect(-320, -2620, 1720, 2424); yildizlar(ctx, t, -300, -2600, 1680, 2380, 190, 5, 1); for (const [x, y, s, i] of [[200, -760, 0.9, 3], [880, -1120, 1.0, 5], [420, -1560, 0.8, 7]]) bulut(ctx, x + 5 * t, y, s, 0.4, i, '#d8cbe0', '#8a7a9c'); return; }
  const C = '#8fc3e6', c = onbellek('gok_uzat', 1720, 2900, g => { g.fillStyle = C; g.fillRect(0, 0, 1720, 2420); const q = g.createLinearGradient(0, 2418, 0, 2880); q.addColorStop(0, C); q.addColorStop(1, 'rgba(125,162,180,0)'); g.fillStyle = q; g.fillRect(0, 2418, 1720, 470); const r = rastgele(23); for (let i = 0; i < 26; i++) bulut(g, 60 + r() * 1600, 60 + i * 92 + r() * 40, 0.7 + r() * 0.9, 0.62 + 0.3 * r(), 3 + i, '#fff4dc', '#a9b8ba'); });
  ctx.drawImage(c, -320, -2620);
}
let IS1 = null, IS2;
function isima(ctx) {                 // filmsi ışıma: görüntünün bulanık eşi yumuşak ışıkla üstüne biner, kenarlar hafif koyulur
  if (!IS1) { [IS1] = tuval(180, 320); [IS2] = tuval(180, 320); } const a = IS1.getContext('2d'), b = IS2.getContext('2d'); a.drawImage(ctx.canvas, 0, 0, 180, 320); b.filter = 'blur(5px)'; b.drawImage(IS1, 0, 0); b.filter = 'none';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.42; ctx.drawImage(IS2, 0, 0, W, H); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.5, H * 0.66); g.addColorStop(0, 'rgba(70,40,60,0)'); g.addColorStop(1, 'rgba(70,40,60,0.34)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function cekimCiz(ctx, c, t, dy = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#f0dcd0'; ctx.fillRect(0, 0, W, H);
  const L = t - c.a, u = sinirla(L / (c.b - c.a), -0.5, 1.5), k = c.kam(u, t); if (dy) k.sy += dy;
  ctx.save(); kamera(ctx, k); c.k = k; c.ciz(ctx, t, u); if (dy) gokUzat(ctx, c.gece, t, k.hx); ctx.restore();
  isima(ctx); tonla(ctx, c.ton === undefined ? tonDegeri(t) : c.ton);
  if (c.ust) { ctx.save(); kamera(ctx, k); c.ust(ctx, t, u); ctx.restore(); }
  if (c.on) { ctx.save(); if (dy) ctx.translate(0, dy); c.on(ctx, t, u); ctx.restore(); }
}

// ---- mürekkep maskesi: pürüzlü, suluboya gibi yayılan kenar
const ALAN = {}, PARA = {};
function murekkepAlani(tur) {       // 'orta': ortadan yayılır | 'kose': sağ üstten suluboya gibi akar
  if (ALAN[tur]) return ALAN[tur]; const w = 270, h = 480, a = new Float32Array(w * h);
  const hs = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
  const gr = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, U = f * f * (3 - 2 * f), V = g * g * (3 - 2 * g); return kar(kar(hs(i, j, s), hs(i + 1, j, s), U), kar(hs(i, j + 1, s), hs(i + 1, j + 1, s), U), V); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = gr(x / 60, y / 60, 1) * 0.5 + gr(x / 26, y / 26, 2) * 0.27 + gr(x / 11, y / 11, 3) * 0.15 + gr(x / 4, y / 4, 4) * 0.08, d = Math.hypot((x - 135) / 135, (y - 215) / 240) / 1.5; a[y * w + x] = tur === 'kose' ? (gr(x / 70, y / 70, 1) * 0.6 + gr(x / 28, y / 28, 2) * 0.28 + gr(x / 12, y / 12, 3) * 0.12) * 0.34 + Math.hypot((x - 270) / 270, y / 400) * 0.62 : n * 0.45 + d * 0.62; }
  let mn = 9, mx = -9; for (const v of a) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < a.length; i++) a[i] = (a[i] - mn) / (mx - mn); return ALAN[tur] = a;
}
function murekkepMaske(u, yum = 0.1, tur = 'orta') {          // MK: alfa maske, KN: ıslak kenar çizgisi
  const a = murekkepAlani(tur), im = MKC.createImageData(270, 480), ke = KNC.createImageData(270, 480), e = u * (1 + yum * 1.2);
  for (let i = 0; i < a.length; i++) { const v = (e - a[i]) / yum, m = v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v), q = (e - a[i] - yum * 0.35) / (yum * 0.42), j = i * 4; im.data[j + 3] = m * 255; ke.data[j] = 92; ke.data[j + 1] = 58; ke.data[j + 2] = 32; ke.data[j + 3] = 150 * Math.exp(-q * q); }
  MKC.putImageData(im, 0, 0); KNC.putImageData(ke, 0, 0);
}
function maskele(c, cx) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-in'; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(MK, 0, 0, W, H); cx.restore(); }
// kâğıt üstünde suluboya: açılışta resim kâğıda yayılır, sonda kenarlardan kâğıda çekilir
function kagitta(ctx, u) {
  if (u >= 1) return; TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'source-over'; TBC.globalAlpha = 1; TBC.filter = 'none'; TBC.clearRect(0, 0, W, H); TBC.drawImage(ANA, 0, 0);
  murekkepMaske(u, 0.13); maskele(TB, TBC); ctx.save(); ctx.drawImage(KAGIT, 0, 0, W, H); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.6; ctx.drawImage(KN, 0, 0, W, H); ctx.restore();
}

// ---- geçişler: A (TA) → B (TB), u 0..1
let BL = null, BLC, BM, BMC;                     // odak: görüntüyü px kadar bulanık, a saydamlıkta, (px, py) çevresinde z kat çizer
function odak(ctx, im, px, a = 1, z = 1, mx = 540, my = 960) {
  if (!BL) { [BL, BLC] = tuval(W / 2, H / 2); [BM, BMC] = tuval(); } ctx.save(); ctx.globalAlpha = a; ctx.setTransform(z, 0, 0, z, mx * (1 - z), my * (1 - z)); ctx.imageSmoothingQuality = 'high';
  if (px < 0.4) ctx.drawImage(im, 0, 0); else { BMC.setTransform(1, 0, 0, 1, 0, 0); BMC.filter = 'none'; BMC.drawImage(im, 0, 0); if (px < 5) { BMC.filter = `blur(${px}px)`; BMC.drawImage(im, 0, 0); BMC.filter = 'none'; } else { BLC.filter = 'none'; BLC.drawImage(im, 0, 0, W / 2, H / 2); BLC.filter = `blur(${px / 2}px)`; BLC.drawImage(im, 0, 0, W / 2, H / 2); BMC.drawImage(BL, 0, 0, W, H); } ctx.drawImage(BM, 0, 0); }
  ctx.restore();
}
const GECISLER = {
  sis(ctx, u) {                                 // odak kaydırarak erime: A bulanıklaşır, B bulanıktan netleşir (çift görüntü oluşmaz)
    const e = yumusak(aralik(u, 0.12, 0.88)); odak(ctx, TA, 7 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 7 * yumusak(aralik(u, 1, 0.5)), e); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,226,170,${0.05 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyüp yumuşarken B netleşerek yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; odak(ctx, TA, 6 * yumusak(aralik(u, 0.1, 0.55)), 1, z, px, py); const a = yumusak(aralik(u, 0.34, 0.74)); if (a > 0) odak(ctx, TB, 6 * yumusak(aralik(u, 0.98, 0.5)), a);
  },
  disari(ctx, u, o) {                           // yakından geriye çekilme: B büyükten normale iner
    const [px, py] = o.p || [540, 900], z = 1 + (o.g || 0.6) * Math.pow(1 - yumusak(u), 2); odak(ctx, TA, 6 * yumusak(aralik(u, 0, 0.5)), 1); const a = yumusak(aralik(u, 0.26, 0.66)); if (a > 0) odak(ctx, TB, 6 * yumusak(aralik(u, 0.95, 0.45)), a, z, px, py);
  },
  damla(ctx, u, o) {                            // gözyaşı düşer, açılan su halkasının içinden yeni sahne doğar
    const [px, py] = o.p, [hx, hy] = o.h || [px, 1240], f = 0.4; ctx.drawImage(TA, 0, 0);
    if (u < f) { const v = u / f; damlaCiz(ctx, kar(px, hx, v), kar(py, hy, v * v), (o.r || 25) * Math.min(1, v * 5), { hale: 0.55, boy: 1 + 0.3 * v, hr: o.hr, renk: o.renk, cizgi: o.cizgi }); return; }
    const v = (u - f) / (1 - f), e = Math.pow(v, 1.55) * (1 + 0.12 * Math.sin(v * Math.PI)), r = 1720 * e + 4;
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createRadialGradient(hx, hy, Math.max(0, r - 60 - 170 * v), hx, hy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    for (const [k, w, c] of [[1.0, 26, '#ffffff'], [0.9, 12, '#a9ece8'], [0.74, 16, '#ffffff'], [0.52, 9, '#c9f5f1']]) { ctx.strokeStyle = rgba(c, 0.62 * Math.pow(1 - v, 1.2)); ctx.lineWidth = w * (1 + v); ctx.beginPath(); ctx.arc(hx, hy, Math.max(1, (r - 60 * v) * k), 0, 7); ctx.stroke(); }
  },
  yaprak(ctx, u, o) {                           // rüzgârla savrulan çiçek yaprakları ekranı süpürür
    const e = yumusak(u), x = kar(-420, W + 420, e); ctx.drawImage(TA, 0, 0);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createLinearGradient(x - 110, 0, x + 110, 20); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    const r = rastgele(55), ren = o.ren || ['#fff4ee', '#ffdcd6', '#f8c3bf', '#fbe9dc', '#f3b0ae']; for (let i = 0; i < 104; i++) { const dx = (r() - 0.5) * 520, y0 = r() * (H + 200) - 100, b = 44 + r() * 86, ph = r() * 6.28, Y = y0 + Math.sin(u * 5 + ph) * 90 + 120 * u, X = x + dx * 0.9 + (r() - 0.5) * 120 * e - Y * 0.09; ctx.save(); ctx.translate(X, Y); ctx.rotate(ph + u * (3 + r() * 4)); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(u * 5 + ph))); ctx.globalAlpha = 0.96 * Math.min(1, Math.sin(u * Math.PI) * 3); ctx.fillStyle = ren[i % 5]; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.72); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.strokeStyle = 'rgba(190,120,112,0.45)'; ctx.lineWidth = b * 0.04; ctx.beginPath(); ctx.moveTo(0, b * 0.8); ctx.lineTo(0, -b * 0.3); ctx.stroke(); ctx.restore(); }
  },
  murekkep(ctx, u) {                            // hatıraya geçiş: mürekkep gibi yayılan leke
    const e = yumusak(u); ctx.drawImage(TA, 0, 0); murekkepMaske(e, 0.13, 'kose'); maskele(TB, TBC); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * Math.min(1, 4 * u, 4 * (1 - u)); ctx.drawImage(KN, 0, 0, W, H);
  },
  goge(ctx, u) {                                // kamera göğe kalkar, gökte vakit değişir, yeni sahneye iner (kaydırma çekimlerin kendisinde)
    ctx.drawImage(TA, 0, 0); ctx.globalAlpha = yumusak(aralik(u, 0.4, 0.6)); ctx.drawImage(TB, 0, 0);
  },
  isik(ctx, u, o) {                             // güneş ışığında kamaşarak geçiş (yumuşak, flaş değil)
    const e = yumusak(u), [x, y] = o.p || [540, 800]; odak(ctx, TA, 7 * yumusak(aralik(u, 0, 0.5)), 1); const q = yumusak(aralik(u, 0.3, 0.7)); if (q > 0) odak(ctx, TB, 7 * yumusak(aralik(u, 1, 0.5)), q); ctx.globalCompositeOperation = 'screen'; const s = Math.sin(u * Math.PI); hale(ctx, x, y, 700 + 700 * e, '#ffe2a6', 0.4 * s); ctx.fillStyle = `rgba(255,222,160,${0.14 * s})`; ctx.fillRect(0, 0, W, H);
  },
  daire(ctx, u, o) {                            // ışık halkası: saatten güneşe, göğüsteki ışıktan gün doğumuna
    const [x, y] = o.p, v = yumusak(aralik(u, 0.24, 1)), r = (o.r0 || 120) * yumusak(aralik(u, 0, 0.3)) + 2250 * Math.pow(v, 2.1); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, (o.r0 || 120) * (2.4 + 3 * u), '#ffcf7a', 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.15))); ctx.restore();
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const y0 = 10 + 190 * v, g = TBC.createRadialGradient(x, y, Math.max(0, r - y0), x, y, Math.max(1, r)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0); if (r > y0) { ctx.save(); ctx.globalAlpha = 0.96 * Math.pow(1 - v, 5); const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fff8df'); q.addColorStop(0.75, '#ffe3a0'); q.addColorStop(1, 'rgba(255,214,130,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
    const a = Math.pow(1 - v, 1.4) * Math.min(1, u * 5); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [k, w, c, q] of [[1, 34, '#ffb95a', 0.5], [0.985, 12, '#fff2cf', 0.9], [1.1, 8, '#ffd88f', 0.4]]) { ctx.strokeStyle = rgba(c, q * a); ctx.lineWidth = w * (1 + 1.4 * v); ctx.beginPath(); ctx.arc(x, y, Math.max(1, (r - y0 * 0.5) * k), 0, 7); ctx.stroke(); } ctx.restore();
  },
  altin(ctx, u, o) {                            // dönen altın: para döne döne büyür, içinden yeni sahne açılır
    const [px, py] = o.p, v = yumusak(u), D = 1 + 1.5 * (1 - Math.pow(1 - Math.min(1, u / 0.72), 2)), cs = u < 0.72 ? Math.cos(D * Math.PI * 2) : 1, r = 26 + 1500 * Math.pow(v, 2.5), x = kar(px, 540, v), y = kar(py, 900, v), ac = yumusak(aralik(u, 0.52, 0.86)); odak(ctx, TA, 18 * yumusak(aralik(u, 0.1, 0.6)), 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r * 2.2 + 120, '#ffd061', 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.1))); ctx.restore();
    const Yx = Math.max(0.06, Math.abs(cs)); if (ac < 1) { if (!PARA.c) { PARA.c = document.createElement('canvas'); PARA.c.width = W; PARA.c.height = H; } const q = PARA.c.getContext('2d'); q.clearRect(0, 0, W, H); q.save(); q.translate(x, y); q.scale(Yx, 1); sikke(q, 0, 0, r, 0, 1, 0.6); q.restore(); ctx.save(); ctx.globalAlpha = Math.min(1, u * 9) * (1 - yumusak(aralik(u, 0.8, 1))); ctx.drawImage(PARA.c, 0, 0); ctx.restore(); }
    if (ac > 0) { TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const q = r * 0.8 * (0.3 + 1.6 * ac), g = TBC.createRadialGradient(x, y, q * 0.55, x, y, q); g.addColorStop(0, `rgba(0,0,0,${ac})`); g.addColorStop(1, `rgba(0,0,0,${ac > 0.985 ? 1 : 0})`); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0); if (u > 0.86) { ctx.globalAlpha = yumusak(aralik(u, 0.86, 1)); ctx.drawImage(TB, 0, 0); } }
  },
  sutun(ctx, u, o) {                            // önden geçen mermer sütun (takip çekiminde doğal perde); ters: soldan sağa
    const e0 = u < 0.5 ? 2 * u * u * 0.6 + u * 0.4 : 1 - (2 * (1 - u) * (1 - u) * 0.6 + (1 - u) * 0.4), x = o.ters ? kar(-420, W + 420, e0) : kar(W + 420, -420, e0); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); if (o.ters) ctx.rect(-W, 0, x + W, H); else ctx.rect(x, 0, W * 2, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const c = onbellek('gecis_sutun', 840, H, g => { g.filter = 'blur(8px)'; const q = g.createLinearGradient(150, 0, 690, 0); q.addColorStop(0, '#6f5538'); q.addColorStop(0.28, '#c9ae80'); q.addColorStop(0.55, '#f0dfb8'); q.addColorStop(0.8, '#b7986a'); q.addColorStop(1, '#5f482f'); g.fillStyle = q; g.fillRect(150, -20, 540, H + 40); g.fillRect(84, -20, 672, 190); g.fillStyle = 'rgba(70,46,26,0.5)'; g.fillRect(84, 160, 672, 26); g.fillRect(150, 230, 540, 12); g.fillStyle = q; g.fillRect(96, H - 170, 648, 200); g.fillStyle = 'rgba(70,46,26,0.5)'; g.fillRect(96, H - 186, 648, 20); const r = rastgele(4); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(110,80,50,0.22)' : 'rgba(255,248,226,0.3)'; g.lineWidth = 3 + r() * 6; let X = 160 + r() * 520, Y = r() * H; g.beginPath(); g.moveTo(X, Y); for (let k = 0; k < 4; k++) { X += (r() - 0.5) * 90; Y += 30 + r() * 80; g.lineTo(X, Y); } g.stroke(); } }); ctx.drawImage(c, x - 420, 0);
  },
  perde(ctx, u, o) {                            // çarşının ipek kumaşı rüzgârla savrulup önümüzden geçer
    const e = u < 0.5 ? 0.5 * Math.pow(2 * u, 1.3) : 1 - 0.5 * Math.pow(2 * (1 - u), 1.3), x = kar(W + 760, -760, e); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W * 3, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const R = o.renk || '#a4483f', c = onbellek('gecis_perde' + R, 1520, H + 120, g => { const ken = (X, f) => { const L = []; for (let y = -20; y <= H + 140; y += 20) L.push([X + 60 * Math.sin(y / 300 + f) + 22 * Math.sin(y / 97 + f * 2), y]); return L; }, a = ken(140, 0.6), b = ken(1380, 2.4).reverse(), yol = () => { g.beginPath(); g.moveTo(...a[0]); for (const p of a) g.lineTo(...p); for (const p of b) g.lineTo(...p); g.closePath(); }; g.save(); g.shadowColor = 'rgba(40,18,8,0.6)'; g.shadowBlur = 50; yol(); g.fillStyle = R; g.fill(); g.restore(); g.save(); yol(); g.clip(); const r = rastgele(12); g.filter = 'blur(14px)'; for (let i = 0; i < 30; i++) { const X = 100 + r() * 1320, q = (r() - 0.5) * 180; g.strokeStyle = i % 2 ? 'rgba(50,14,10,0.34)' : 'rgba(255,226,180,0.26)'; g.lineWidth = 16 + r() * 44; g.beginPath(); g.moveTo(X, -40); g.bezierCurveTo(X + q, H * 0.3, X - q, H * 0.7, X + q * 0.6, H + 140); g.stroke(); } g.filter = 'none'; g.restore(); for (const [L, s] of [[a, 1], [b, -1]]) for (const [w, d, k] of [[34, 34, '#e4b84e'], [7, 34, '#8a5a1c'], [5, 66, '#e4b84e']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0] + s * d, p[1]) : g.moveTo(p[0] + s * d, p[1])); g.stroke(); } }); ctx.drawImage(c, x - 760, -60 + 14 * Math.sin(u * 5));
  },
};

function kare(t) {
  const ctx = CTX; t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  let g = null, A, B;                          // geçiş penceresi: kesme anının iki yanı
  for (const j of [i, i + 1]) { const c = CEKIMLER[j]; if (!c || !c.gec || j === 0) continue; const s = c.gec.s, a = c.a - s * (c.gec.o === undefined ? 0.5 : c.gec.o); if (t >= a && t < a + s) { g = c.gec; g.u = (t - a) / s; A = CEKIMLER[j - 1]; B = c; } }
  if (g) { const D = g.tip === 'goge' ? 2120 : 0; cekimCiz(TAC, A, t, D * yumusak(aralik(g.u, 0, 0.62))); cekimCiz(TBC, B, t, (D && D + 133) * (1 - yumusak(aralik(g.u, 0.38, 1)))); g.k = B.k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); GECISLER[g.tip](ctx, g.u, g); ctx.restore(); }
  else cekimCiz(ctx, CEKIMLER[i], t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  sonKat(ctx, t);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
}
