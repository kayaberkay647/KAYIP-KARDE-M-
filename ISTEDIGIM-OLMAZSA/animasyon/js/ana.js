// İSTEDİĞİN OLMADIYSA İKİ KEZ SEVİN — kare çizimi: derinlikli kamera, film ışığı, kesintisiz geçişler, kelime kelime canlanan altyazı
const FPS = 30, SURE = 38.0;
const KAPANIS = 6.2, TOPLAM_SURE = SURE + KAPANIS;   // sözler bitince: kapanış sahnesi + TAKİP ET
let ANA, CTX, TA, TAC, TB, TBC, MK, MKC, KN, KNC, PS, PSC, PB, PBC, KE_, KEC_, ALTYAZI_ACIK = true;

const tuval = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
async function hazirla() {
  ANA = document.getElementById('c'); CTX = ANA.getContext('2d');
  [TA, TAC] = tuval(); [TB, TBC] = tuval(); [MK, MKC] = tuval(270, 480); [KN, KNC] = tuval(270, 480); [PS, PSC] = tuval(270, 480); [PB, PBC] = tuval(270, 480);
  await Promise.all(['800 72px "Montserrat"', '900 72px "Montserrat"', '800 72px "Baloo 2"'].map(f => document.fonts.load(f, 'Aa ğüşıöçİĞÜŞÖÇ')));
  await document.fonts.ready;
  dokulariHazirla(); altyaziEsle();
}

// ---- altyazı: her kelime söylendiği anda belirir, söylenen kelime ışıldar; [köşeli] kelimeler altın kalır
function altyaziEsle() {
  let j = 0; for (const o of ALTYAZI) {
    let v = false; o.k = o.m.split(' ').map(q => { if (q.includes('[')) v = true; const r = { m: q.replace(/[\[\]]/g, ''), v }; if (q.includes(']')) v = false; return r; });
    const L = SOZCUK.filter(s => (s[1] + s[2]) / 2 >= o.a - 0.05 && (s[1] + s[2]) / 2 < o.b + 0.02);
    if (L.length === o.k.length) o.k.forEach((q, i) => { q.a = L[i][1]; q.b = L[i][2]; });
    else { const T = o.k.reduce((n, q) => n + q.m.length + 1, 0); let c = 0; o.k.forEach(q => { q.a = kar(o.a, o.b, c / T * 0.92); c += q.m.length + 1; q.b = kar(o.a, o.b, c / T * 0.92); }); o.eslesmedi = [L.length, o.k.length]; }
    o.k[0].a = Math.min(o.k[0].a, o.a + 0.06);
  }
}
function altyaziCiz(ctx, t, ogeler, boyut = 76, y0 = 1490) {
  for (const o of ogeler) {
    if (t < o.a || t >= o.b) continue; const cik = yumusak(aralik(t, o.b - 0.12, o.b)); ctx.save(); ctx.font = `900 ${boyut}px ${YAZI_TIPI}`; ctx.letterSpacing = '-1px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const bos = ctx.measureText(' ').width, G = o.k.map(q => ctx.measureText(q.m).width), top = G.reduce((a, b) => a + b, 0) + bos * (G.length - 1); let bol = G.length;
    if (top > 860) { let en = 1e9; for (let i = 1; i < G.length; i++) { const a = G.slice(0, i).reduce((x, y) => x + y + bos, -bos), b = G.slice(i).reduce((x, y) => x + y + bos, -bos), w = Math.max(a, b); if (w < en) { en = w; bol = i; } } }
    const SAT = bol < G.length ? [[0, bol], [bol, G.length]] : [[0, G.length]], sg = SAT.map(([a, b]) => G.slice(a, b).reduce((x, y) => x + y + bos, -bos)), kuc = Math.min(1, 940 / Math.max(...sg)); ctx.translate(540, y0); ctx.scale(kuc, kuc);
    for (const kat of [0, 1]) SAT.forEach(([a, b], s) => { let x = -sg[s] / 2; const y = (s - (SAT.length - 1) / 2) * boyut * 1.16; for (let i = a; i < b; i++) {
      const q = o.k[i], p = yumusak(aralik(t, q.a - 0.06, q.a + 0.12)), ak = yumusak(aralik(t, q.a - 0.03, q.a + 0.1)) * (1 - yumusak(aralik(t, q.b, q.b + 0.16))); if (p > 0) { ctx.save(); ctx.globalAlpha = p * (1 - cik); ctx.translate(x + G[i] / 2, y + 16 * (1 - p)); const z = 0.86 + 0.14 * p + 0.055 * ak; ctx.scale(z, z);
        if (!kat) { ctx.shadowColor = 'rgba(10,4,20,0.75)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(24,12,34,0.92)'; ctx.lineWidth = boyut * 0.17; ctx.strokeText(q.m, 0, 0); }
        else { const g = ctx.createLinearGradient(0, -boyut * 0.42, 0, boyut * 0.42); if (q.v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, hexKar('#ece4f2', '#fff3c4', ak)); } if (ak > 0.02) { ctx.shadowColor = rgba(q.v ? '#ffb02e' : '#fff2c8', 0.75 * ak); ctx.shadowBlur = 30 * ak; } ctx.fillStyle = g; ctx.fillText(q.m, 0, 0); } ctx.restore(); }
      x += G[i] + bos; } });
    ctx.restore();
  }
}

// ---- tek çekimi çiz: dünya → ekran efektleri. Kamera, elde taşınan bir film kamerası gibi çok hafif nefes alır.
function gimbal(k, t) { const a = (k.gim === undefined ? 1 : k.gim) / k.z; k.hx += a * (5 * Math.sin(t * 0.83) + 3.5 * Math.sin(t * 0.37 + 1.2)); k.hy += a * (4 * Math.sin(t * 0.61 + 2) + 3 * Math.sin(t * 0.29)); k.don = (k.don || 0) + 0.0022 * Math.sin(t * 0.43 + 0.7) * (k.gim === undefined ? 1 : k.gim); return k; }
function kamKur(ctx, k) { ctx.translate(k.sx, k.sy); ctx.rotate(k.don || 0); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
function cekimCiz(ctx, c, t, ek = null) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.fillStyle = '#120c1c'; ctx.fillRect(0, 0, W, H);
  const u = sinirla((t - c.a) / (c.b - c.a), -0.5, 1.5), k = gimbal(c.kam(u, t), t); c.k = k;
  ctx.save(); if (ek) ek(ctx, k); kamKur(ctx, k); c.ciz(ctx, t, u, k); ctx.restore();
  if (c.ust) { ctx.save(); if (ek) ek(ctx, k); kamKur(ctx, k); c.ust(ctx, t, u, k); ctx.restore(); }
  if (c.on) { ctx.save(); if (ek) ek(ctx, k); c.on(ctx, t, u, k); ctx.restore(); }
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

// ---- geçişler: A (TA) → B (TB), u 0..1
let BL = null, BLC, BM, BMC;                     // odak: görüntüyü px kadar bulanık, a saydamlıkta, (px, py) çevresinde z kat çizer
function odak(ctx, im, px, a = 1, z = 1, mx = 540, my = 960) {
  if (!BL) { [BL, BLC] = tuval(W / 2, H / 2); [BM, BMC] = tuval(); } ctx.save(); ctx.globalAlpha = a; ctx.setTransform(z, 0, 0, z, mx * (1 - z), my * (1 - z)); ctx.imageSmoothingQuality = 'high';
  if (px < 0.4) ctx.drawImage(im, 0, 0); else { BMC.setTransform(1, 0, 0, 1, 0, 0); BMC.filter = 'none'; BMC.drawImage(im, 0, 0); if (px < 5) { BMC.filter = `blur(${px}px)`; BMC.drawImage(im, 0, 0); BMC.filter = 'none'; } else { BLC.filter = 'none'; BLC.drawImage(im, 0, 0, W / 2, H / 2); BLC.filter = `blur(${px / 2}px)`; BLC.drawImage(im, 0, 0, W / 2, H / 2); BMC.drawImage(BL, 0, 0, W, H); } ctx.drawImage(BM, 0, 0); }
  ctx.restore();
}
function suzCiz(ctx, im, dx, px, a) { const z = 1 + 2.1 * Math.abs(dx) / W; ctx.save(); const [c, cc] = suzCiz.t || (suzCiz.t = tuval()); cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalAlpha = 1; cc.fillStyle = '#120c1c'; cc.fillRect(0, 0, W, H); cc.drawImage(im, 540 * (1 - z) + dx, 960 * (1 - z), W * z, H * z); odak(ctx, c, px, a); ctx.restore(); }
const GECISLER = {
  gecit(ctx, u, o) {                            // kapının, pencerenin, ekranın İÇİNDEN geçiş: kamera A'daki açıklığa dalar, içeride B zaten yaşamaktadır
    const G = o.G; ctx.drawImage(TA, 0, 0); if (!G) return; const a = yumusak(aralik(u, o.bas || 0.02, o.dol || 0.34)); if (a <= 0) return; const s = G.sB;
    const yol = () => { const w = G.w / 2, h = G.h / 2; ctx.beginPath(); if (o.sekil === 'daire') ctx.ellipse(G.cx, G.cy, w, h, 0, 0, 7); else if (o.sekil === 'kemer') { ctx.moveTo(G.cx - w, G.cy + h); ctx.lineTo(G.cx - w, G.cy - h + w); ctx.bezierCurveTo(G.cx - w, G.cy - h + w * 0.35, G.cx - w * 0.3, G.cy - h + w * 0.1, G.cx, G.cy - h - w * 0.14); ctx.bezierCurveTo(G.cx + w * 0.3, G.cy - h + w * 0.1, G.cx + w, G.cy - h + w * 0.35, G.cx + w, G.cy - h + w); ctx.lineTo(G.cx + w, G.cy + h); ctx.closePath(); } else ctx.roundRect(G.cx - w, G.cy - h, 2 * w, 2 * h, (o.r || 0) * G.Z); };
    const koy = () => ctx.drawImage(TB, G.cx - W / 2 * s, G.cy - H / 2 * s, W * s, H * s); ctx.imageSmoothingQuality = 'high'; ctx.save(); yol(); ctx.clip(); ctx.globalAlpha = a; koy(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, G.cx, G.cy, Math.min(1500, Math.max(G.w, G.h) * 0.9), o.renk || '#ffe6b0', 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.15))); ctx.restore(); const f = yumusak(aralik(u, 0.84, 0.97)); if (f > 0) { ctx.save(); ctx.globalAlpha = f; koy(); ctx.restore(); }
  },
  akis(ctx, u, o) {                             // kamera A'dan komşu mekâna kayar (yön: [x, y]); hızla orantılı hareket bulanıklığı ve önden geçen gölgeli kat
    const [dx, dy] = o.yon || [0, 1], f = x => { x = sinirla(x); return x < 0.5 ? 0.5 * Math.pow(2 * x, 2.6) : 1 - 0.5 * Math.pow(2 * (1 - x), 2.6); }, D = dx ? W + 260 : H + 300, n = 13, dt = 0.62 / (o.s * FPS); ctx.fillStyle = o.renk || '#1c1218'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const e = f(u + (i / (n - 1) - 0.5) * dt); ctx.globalAlpha = 1 / (i + 1); ctx.save(); ctx.translate(-e * D * dx, -e * D * dy); ctx.drawImage(TA, 0, 0); ctx.drawImage(TB, D * dx, D * dy); const b = D - (dx ? W : H); ctx.translate(dx > 0 ? W : dx < 0 ? -b : 0, dy > 0 ? H : dy < 0 ? -b : 0); if (o.ara) o.ara(ctx, b); else { ctx.fillStyle = o.renk || '#1c1218'; ctx.fillRect(-2, -2, dx ? b + 4 : W + 4, dy ? b + 4 : H + 4); } ctx.restore(); } ctx.globalAlpha = 1;
  },
  golgeli(ctx, u, o) {                          // önden geçen bulanık karaltı (sütun, ağaç, omuz) perdeyi doğal biçimde değiştirir
    const e = u < 0.5 ? 0.5 * Math.pow(2 * u, 1.5) : 1 - 0.5 * Math.pow(2 * (1 - u), 1.5), w = o.w || 900, x = o.ters ? kar(-w, W + w, e) : kar(W + w, -w, e); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); if (o.ters) ctx.rect(-W, 0, x + W, H); else ctx.rect(x, 0, W * 3, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0), r = o.renk || '#160e1e'; g.addColorStop(0, rgba(r, 0)); g.addColorStop(0.24, rgba(r, 0.97)); g.addColorStop(0.5, rgba(r, 1)); g.addColorStop(0.76, rgba(r, 0.97)); g.addColorStop(1, rgba(r, 0)); ctx.fillStyle = g; ctx.fillRect(x - w / 2, 0, w, H);
  },
  sis(ctx, u) {                                 // odak kaydırarak erime: A bulanıklaşır, B bulanıktan netleşir (çift görüntü oluşmaz)
    const e = yumusak(aralik(u, 0.3, 0.7)); odak(ctx, TA, 20 * yumusak(aralik(u, 0, 0.5)), 1); if (e > 0) odak(ctx, TB, 20 * yumusak(aralik(u, 1, 0.5)), e); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,226,170,${0.12 * Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  },
  suzul(ctx, u, o) {                            // kibar süzülüş: eski kare yana kayarak uzaklaşır, yenisi aynı yönde yavaşça yerine oturur
    const e = yumusak(u), y = o.yon || 1, D = 86, a = yumusak(aralik(u, 0.26, 0.74)); suzCiz(ctx, TA, -y * D * e, 14 * yumusak(aralik(u, 0.05, 0.6)), 1); if (a > 0) suzCiz(ctx, TB, y * D * (1 - e), 14 * yumusak(aralik(u, 0.95, 0.4)), a);
  },
  iceri(ctx, u, o) {                            // kameranın içeri süzülmesi: A büyüyüp yumuşarken B netleşerek yerine oturur
    const [px, py] = o.p || [540, 900], e = yumusak(u), z = 1 + (o.g || 0.55) * e * e; odak(ctx, TA, 18 * yumusak(aralik(u, 0.1, 0.55)), 1, z, px, py); const a = yumusak(aralik(u, 0.34, 0.74)); if (a > 0) odak(ctx, TB, 18 * yumusak(aralik(u, 0.98, 0.5)), a);
  },
  disari(ctx, u, o) {                           // yakından geriye çekilme: B büyükten normale iner
    const [px, py] = o.p || [540, 900], z = 1 + (o.g || 0.6) * Math.pow(1 - yumusak(u), 2); odak(ctx, TA, 18 * yumusak(aralik(u, 0, 0.5)), 1); const a = yumusak(aralik(u, 0.26, 0.66)); if (a > 0) odak(ctx, TB, 18 * yumusak(aralik(u, 0.95, 0.45)), a, z, px, py);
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
    const r = rastgele(55), ren = o.ren || ['#fff4ee', '#ffdcd6', '#f8c3bf', '#fbe9dc', '#f3b0ae']; for (let i = 0; i < 104; i++) { const dx = (r() - 0.5) * 520, y0 = r() * (H + 200) - 100, b = 44 + r() * 86, ph = r() * 6.28, Y = y0 + Math.sin(u * 5 + ph) * 90 + 120 * u, X = x + dx * 0.9 + (r() - 0.5) * 120 * e - Y * 0.09; ctx.save(); ctx.translate(X, Y); ctx.rotate(ph + u * (3 + r() * 4)); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(u * 5 + ph))); ctx.globalAlpha = 0.96 * Math.min(1, Math.sin(u * Math.PI) * 3); ctx.fillStyle = ren[i % ren.length]; ctx.beginPath(); ctx.moveTo(0, b); ctx.bezierCurveTo(-b * 1.1, b * 0.2, -b * 0.7, -b, 0, -b * 0.72); ctx.bezierCurveTo(b * 0.7, -b, b * 1.1, b * 0.2, 0, b); ctx.fill(); ctx.strokeStyle = 'rgba(190,120,112,0.45)'; ctx.lineWidth = b * 0.04; ctx.beginPath(); ctx.moveTo(0, b * 0.8); ctx.lineTo(0, -b * 0.3); ctx.stroke(); ctx.restore(); }
  },
  murekkep(ctx, u) {                            // hatıraya geçiş: mürekkep gibi yayılan leke
    const e = yumusak(u); ctx.drawImage(TA, 0, 0); murekkepMaske(e, 0.13, 'kose'); maskele(TB, TBC); ctx.drawImage(TB, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * Math.min(1, 4 * u, 4 * (1 - u)); ctx.drawImage(KN, 0, 0, W, H);
  },
  isik(ctx, u, o) {                             // güneş ışığında kamaşarak geçiş (yumuşak, flaş değil)
    const e = yumusak(u), [x, y] = o.p || [540, 800]; odak(ctx, TA, 18 * yumusak(aralik(u, 0, 0.5)), 1); const q = yumusak(aralik(u, 0.3, 0.7)); if (q > 0) odak(ctx, TB, 18 * yumusak(aralik(u, 1, 0.5)), q); ctx.globalCompositeOperation = 'screen'; const s = Math.sin(u * Math.PI); hale(ctx, x, y, 700 + 700 * e, '#ffe2a6', 0.72 * s); ctx.fillStyle = `rgba(255,222,160,${0.14 * s})`; ctx.fillRect(0, 0, W, H);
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
  bulut(ctx, u, o) {                            // kamera bulutların içinden geçer: sis topları üstümüze gelir, dağılınca yeni sahne
    const [px, py] = o.p || [540, 860], e = yumusak(u), a = yumusak(aralik(u, 0.36, 0.6)); odak(ctx, TA, 16 * yumusak(aralik(u, 0.1, 0.5)), 1, 1 + 0.5 * e * e, px, py); if (a > 0) odak(ctx, TB, 16 * yumusak(aralik(u, 0.95, 0.5)), a, 1 + 0.42 * Math.pow(1 - e, 2), 540, 900);
    const c = onbellek('gecis_bulut' + (o.renk || ''), 560, 420, g => { const r = rastgele(23), U = o.renk || '#fffaf2', A = hexKar(U, '#8f86b8', 0.55), L = []; for (let i = 0; i < 30; i++) { const q = r(); L.push([280 + (q - 0.5) * 350, 236 - (1 - Math.abs(q - 0.5) * 2) * 110 * r(), 34 + 52 * r()]); } for (const [bl, dx, dy, k, al, q] of [[18, 6, 26, A, 0.5, 1.1], [13, 0, 4, hexKar(U, A, 0.35), 0.5, 1], [9, -10, -16, U, 0.62, 0.74]]) { g.filter = `blur(${bl}px)`; g.fillStyle = rgba(k, al); for (const [x, y, R] of L) { g.beginPath(); g.ellipse(x + dx, y + dy, R * 1.12 * q, R * 0.86 * q, 0, 0, 7); g.fill(); } } g.filter = 'none'; });
    const r = rastgele(77); ctx.imageSmoothingQuality = 'medium'; for (let i = 0; i < 24; i++) { const a0 = i * 2.399 + r(), q0 = 0.12 + 0.5 * r(), g0 = r() * 0.4, don = (r() - 0.5) * 0.8, v = aralik(u, g0, g0 + 0.6); if (v <= 0 || v >= 1) continue; const d = (60 + 1300 * Math.pow(v, 2.1)) * (0.35 + q0), s = 0.7 + 4.2 * Math.pow(v, 1.7); ctx.globalAlpha = 0.9 * Math.pow(Math.sin(Math.PI * v), 0.8); ctx.save(); ctx.translate(px + Math.cos(a0) * d, py + Math.sin(a0) * d * 1.2); ctx.rotate(don); ctx.drawImage(c, -280 * s, -210 * s, 560 * s, 420 * s); ctx.restore(); }
  },
  serit(ctx, u, o) {                            // altın ışık şeridi: kıvrılarak süzülen ışık, ardından yeni sahneyi çizer
    const e = yumusak(u), ters = o.ters ? -1 : 1, R = o.renk || '#ffd98a', L = [], f = kar(-0.34, 1.34, e); for (let i = 0; i <= 44; i++) { const y = -80 + i * (H + 160) / 44, x = f * W + (190 * Math.sin(y / 420 + u * 4.2) + 60 * Math.sin(y / 170 - u * 6)) - (y - H / 2) * 0.22; L.push([ters > 0 ? x : W - x, y]); }
    ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.moveTo(ters > 0 ? -W : 2 * W, -90); for (const p of L) ctx.lineTo(...p); ctx.lineTo(ters > 0 ? -W : 2 * W, H + 90); ctx.closePath(); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const g = Math.min(1, 7 * u, 7 * (1 - u)); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, q, c] of [[190, 0.1, R], [110, 0.17, R], [54, 0.34, R], [20, 0.8, '#fff0c4'], [7, 1, '#ffffff']]) { ctx.strokeStyle = rgba(c, q * g); ctx.lineWidth = w * (0.8 + 0.3 * Math.sin(u * 9)); ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
    const r = rastgele(31); for (let i = 0; i < 90; i++) { const p = L[(r() * 44) | 0], v = r(), X = p[0] - ters * (r() * r() * 420) + 30 * Math.sin(u * 8 + i), Y = p[1] + (r() - 0.5) * 80 + 60 * u; parilti(ctx, X, Y, 9 + 26 * v * v, g * (0.4 + 0.6 * Math.abs(Math.sin(u * 14 + i))), i % 3 ? '#ffe9b0' : '#ffffff'); }
  },
  kuslar(ctx, u, o) {                           // beyaz güvercin sürüsü önümüzden havalanır, kanatların ardında yeni sahne belirir
    const e = yumusak(u), x = o.ters ? kar(W + 520, -520, e) : kar(-520, W + 520, e), y = o.ters ? 1 : -1; ctx.drawImage(TA, 0, 0);
    TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createLinearGradient(x + y * 230, 0, x - y * 230, 120); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    const r = rastgele(19), kus1 = n => onbellek('gecis_kus' + n, 460, 440, q => {
      q.translate(230, 230); q.filter = 'blur(1.6px)'; const k = [1, 0.62, 0.05, -0.55, -0.85, -0.3][n];
      const kanat = (dx, a, c1, c2, olc) => { q.save(); q.translate(dx, -6); q.scale(olc, olc); const U = [-70 - 40 * Math.abs(k), -196 * k - 6], g = q.createLinearGradient(0, 0, U[0], U[1]); g.addColorStop(0, c1); g.addColorStop(1, c2); q.fillStyle = g; q.beginPath(); q.moveTo(46, 4); q.bezierCurveTo(56, -70 * k, 10, -170 * k, U[0], U[1]); const m = 6; for (let i = 1; i <= m; i++) { const v = i / m, X = kar(U[0], -58, v) - 46 * Math.sin(Math.PI * v) * (1 - v * 0.4), Y = kar(U[1], 14, v) + 10; q.quadraticCurveTo(X - 26, Y - (k > 0 ? 6 : -10), X, Y); q.lineTo(X + 13, Y - 6 * Math.sign(k || 1)); } q.closePath(); q.fill(); q.strokeStyle = 'rgba(120,126,164,0.3)'; q.lineWidth = 2.4; for (let i = 1; i < m; i++) { const v = i / m; q.beginPath(); q.moveTo(20, -24 * k); q.lineTo(kar(U[0], -58, v) - 34 * Math.sin(Math.PI * v), kar(U[1], 14, v) + 6); q.stroke(); } q.restore(); };
      kanat(26, 0, '#c4c8de', '#aab0cc', 0.86); q.fillStyle = '#eceef8'; q.beginPath(); q.moveTo(-84, 14); q.lineTo(-168, -10); q.lineTo(-160, 6); q.lineTo(-176, 18); q.lineTo(-160, 30); q.lineTo(-164, 46); q.lineTo(-80, 34); q.closePath(); q.fill();
      q.fillStyle = gradD(q, -34, 46, [[0, '#ffffff'], [0.6, '#f0f1fa'], [1, '#c2c7de']]); q.beginPath(); q.moveTo(-100, 20); q.bezierCurveTo(-60, -22, 20, -34, 66, -30); q.bezierCurveTo(84, -50, 124, -48, 130, -20); q.bezierCurveTo(130, 0, 108, 8, 96, 16); q.bezierCurveTo(60, 50, -30, 52, -100, 28); q.closePath(); q.fill(); q.fillStyle = '#e8a25a'; q.beginPath(); q.moveTo(127, -28); q.lineTo(150, -16); q.lineTo(127, -12); q.fill(); q.fillStyle = '#3a3040'; q.beginPath(); q.arc(110, -27, 4.6, 0, 7); q.fill(); kanat(0, 0, '#ffffff', '#e2e5f2', 1); q.filter = 'none'; });
    for (let i = 0; i < 34; i++) { const d = r(), s = 0.75 + 2.0 * d * d, X = x + (r() - 0.5) * 860 + (o.ters ? -1 : 1) * 240 * (u - 0.5) * (0.4 + d), Y = r() * (H + 300) - 60 - 460 * (u - 0.5) * (0.4 + d), ph = (u * (4.4 - 1.6 * d) + r()) % 1; ctx.save(); ctx.globalAlpha = Math.min(1, 6 * u, 6 * (1 - u)) * 0.98; ctx.translate(X, Y); ctx.scale(o.ters ? -s : s, s); ctx.rotate(-0.3 + 0.2 * (r() - 0.5)); ctx.drawImage(kus1((ph * 6) | 0), -230, -230); ctx.restore(); }
  },
  sayfa(ctx, u, o) {                            // defter yaprağı çevrilir: A sayfası sağdan sola kıvrılıp açılır, altından B çıkar
    const e = yumusak(u), x = kar(W + 60, -W * 0.62, e), eg = 0.16 * Math.sin(Math.PI * e), kv = 150 * Math.sin(Math.PI * Math.min(1, e * 1.02)) + 10; ctx.drawImage(TB, 0, 0); { const g = ctx.createLinearGradient(x, 0, x + 360, 0); g.addColorStop(0, `rgba(20,8,24,${0.62 * Math.min(1, 5 * (1 - u))})`); g.addColorStop(1, 'rgba(20,8,24,0)'); ctx.fillStyle = g; ctx.fillRect(x - 300, 0, W + 900, H); }
    const X = y => x + (H / 2 - y) * eg; ctx.save(); ctx.beginPath(); ctx.moveTo(-W, -10); ctx.lineTo(X(-10), -10); ctx.lineTo(X(H + 10), H + 10); ctx.lineTo(-W, H + 10); ctx.closePath(); ctx.clip(); ctx.drawImage(TA, 0, 0); const q = ctx.createLinearGradient(x - 260, 0, x, 0); q.addColorStop(0, 'rgba(30,12,30,0)'); q.addColorStop(1, 'rgba(30,12,30,0.4)'); ctx.fillStyle = q; ctx.fillRect(-W, 0, 3 * W, H); ctx.restore();
    ctx.save(); ctx.beginPath(); const D = Math.min(W * 1.02, (W - x) * 0.9); ctx.moveTo(X(-10), -10); ctx.bezierCurveTo(X(-10) + kv, 30, X(-10) - D * 0.3, 60, X(-10) - D * 0.92, 90 * eg * 6 - 10); ctx.lineTo(X(H + 10) - D * 1.04, H + 10); ctx.bezierCurveTo(X(H + 10) - D * 0.3, H - 40, X(H + 10) + kv, H - 10, X(H + 10), H + 10); ctx.closePath(); ctx.shadowColor = 'rgba(20,8,24,0.5)'; ctx.shadowBlur = 60; const k = ctx.createLinearGradient(x - D, 0, x + kv * 0.6, 0); for (const [a, c] of [[0, '#fff6e0'], [0.55, '#f4e4c2'], [0.8, '#d9c096'], [0.9, '#fff3d6'], [1, '#c4a678']]) k.addColorStop(a, c); ctx.fillStyle = k; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.clip(); ctx.globalAlpha = 0.12; ctx.translate(2 * x, 0); ctx.scale(-1, 1); ctx.drawImage(TA, 0, 0); ctx.restore();
  },
  toz(ctx, u, o) {                              // altın toz fırtınası: rüzgârla savrulan toz perdesi sahneyi alır götürür
    const e = yumusak(u), x = kar(-700, W + 700, e); ctx.drawImage(TA, 0, 0); TBC.save(); TBC.setTransform(1, 0, 0, 1, 0, 0); TBC.globalCompositeOperation = 'destination-in'; const g = TBC.createLinearGradient(x - 320, 0, x + 320, 160); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); TBC.fillStyle = g; TBC.fillRect(0, 0, W, H); TBC.restore(); ctx.drawImage(TB, 0, 0);
    const R = o.renk || '#d9b27a', c = onbellek('gecis_toz' + R, 700, 520, q => { const r = rastgele(9); q.filter = 'blur(22px)'; for (let i = 0; i < 60; i++) { q.fillStyle = rgba(i % 3 ? R : hexKar(R, '#fff4d8', 0.6), 0.2); q.beginPath(); q.ellipse(140 + r() * 420, 120 + r() * 280, 50 + r() * 90, 20 + r() * 46, -0.2, 0, 7); q.fill(); } q.filter = 'none'; }), r = rastgele(5), A = Math.min(1, 5 * u, 5 * (1 - u)); for (let i = 0; i < 26; i++) { const X = x + (r() - 0.5) * 900, Y = r() * (H + 200) - 100, s = 0.9 + 1.4 * r(); ctx.save(); ctx.globalAlpha = 0.9 * A; ctx.translate(X, Y); ctx.rotate(0.5 * Math.sin(u * 3 + i)); ctx.drawImage(c, -350 * s, -260 * s, 700 * s, 520 * s); ctx.restore(); }
    ctx.lineCap = 'round'; for (let i = 0; i < 170; i++) { const X = x + (r() - 0.5) * 1300, Y = r() * H, L = 30 + 130 * r(), w = 1.5 + 4 * r(); ctx.strokeStyle = rgba(i % 2 ? '#fff2cc' : R, 0.7 * A * r()); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X - L, Y + 10); ctx.quadraticCurveTo(X, Y - 14, X + L * 0.6, Y - 6); ctx.stroke(); }
  },
  perde(ctx, u, o) {                            // çarşının ipek kumaşı rüzgârla savrulup önümüzden geçer
    const e = u < 0.5 ? 0.5 * Math.pow(2 * u, 1.3) : 1 - 0.5 * Math.pow(2 * (1 - u), 1.3), x = kar(W + 760, -760, e); ctx.drawImage(TA, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W * 3, H); ctx.clip(); ctx.drawImage(TB, 0, 0); ctx.restore();
    const R = o.renk || '#a4483f', c = onbellek('gecis_perde' + R, 1520, H + 120, g => { const ken = (X, f) => { const L = []; for (let y = -20; y <= H + 140; y += 20) L.push([X + 60 * Math.sin(y / 300 + f) + 22 * Math.sin(y / 97 + f * 2), y]); return L; }, a = ken(140, 0.6), b = ken(1380, 2.4).reverse(), yol = () => { g.beginPath(); g.moveTo(...a[0]); for (const p of a) g.lineTo(...p); for (const p of b) g.lineTo(...p); g.closePath(); }; g.save(); g.shadowColor = 'rgba(40,18,8,0.6)'; g.shadowBlur = 50; yol(); g.fillStyle = R; g.fill(); g.restore(); g.save(); yol(); g.clip(); const r = rastgele(12); g.filter = 'blur(14px)'; for (let i = 0; i < 30; i++) { const X = 100 + r() * 1320, q = (r() - 0.5) * 180; g.strokeStyle = i % 2 ? 'rgba(50,14,10,0.34)' : 'rgba(255,226,180,0.26)'; g.lineWidth = 16 + r() * 44; g.beginPath(); g.moveTo(X, -40); g.bezierCurveTo(X + q, H * 0.3, X - q, H * 0.7, X + q * 0.6, H + 140); g.stroke(); } g.filter = 'none'; g.restore(); for (const [L, s] of [[a, 1], [b, -1]]) for (const [w, d, k] of [[34, 34, '#e4b84e'], [7, 34, '#8a5a1c'], [5, 66, '#e4b84e']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p[0] + s * d, p[1]) : g.moveTo(p[0] + s * d, p[1])); g.stroke(); } }); ctx.drawImage(c, x - 760, -60 + 14 * Math.sin(u * 5));
  },
};

// geçit hesabı: açıklığın A'daki yeri → büyüyen kamera
function gecitKur(g, A, t) {
  const k = gimbal(A.kam(sinirla((t - A.a) / (A.b - A.a), -0.5, 1.5), t), t), [px, py] = ekrana(k, g.pd), w = g.w * k.z, h = g.h * k.z, Zm = Math.max(W / w, H / h), u = g.u, e = u < 0.5 ? 0.5 * Math.pow(2 * u, 1.9) : 1 - 0.5 * Math.pow(2 * (1 - u), 1.9), Z = Math.pow(Zm, e), m = yumusak(aralik(e, 0, 0.9)), cx = kar(px, 540, m), cy = kar(py, 960, m), sP = Math.max(Math.min(w * Z / W, 1), Math.min(h * Z / H, 1));
  g.G = { cx, cy, w: w * Z, h: h * Z, Z, sB: sP * (1 + 0.16 * (1 - e)) }; g.ekA = c => { c.translate(cx, cy); c.scale(Z, Z); c.translate(-px, -py); };
}
const renkAl = c => typeof c.renk === 'object' ? Object.assign({ net: 1 }, c.renk) : RENK[c.renk || 'gun'];
const renkKaris = (a, b, u) => { const o = {}; for (const n of ['ug', 'ag', 'parla', 'vin', 'net']) o[n] = kar(a[n], b[n], u); for (const n of ['ust', 'alt', 'vr']) o[n] = hexKar(a[n], b[n], u); return o; };
function kare(t) {
  const ctx = CTX; t = sinirla(t, 0, TOPLAM_SURE - 1e-4);
  let i = CEKIMLER.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = CEKIMLER.length - 1;
  let g = null, A, B;                          // geçiş penceresi: kesme anının iki yanı
  for (const j of [i, i + 1]) { const c = CEKIMLER[j]; if (!c || !c.gec || j === 0) continue; const s = c.gec.s, a = c.a - s * (c.gec.o === undefined ? 0.5 : c.gec.o); if (t >= a && t < a + s) { g = c.gec; g.u = (t - a) / s; A = CEKIMLER[j - 1]; B = c; } }
  let R; if (g) { if (g.tip === 'gecit') gecitKur(g, A, t); cekimCiz(TAC, A, t, g.tip === 'gecit' ? g.ekA : null); cekimCiz(TBC, B, t); g.k = B.k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.save(); GECISLER[g.tip](ctx, g.u, g); ctx.restore(); R = renkKaris(renkAl(A), renkAl(B), yumusak(g.u)); }
  else { cekimCiz(ctx, CEKIMLER[i], t); R = renkAl(CEKIMLER[i]); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  filmIsigi(ctx, R, t); sonKat(ctx, t);
  if (ALTYAZI_ACIK) altyaziCiz(ctx, t, ALTYAZI);
}
