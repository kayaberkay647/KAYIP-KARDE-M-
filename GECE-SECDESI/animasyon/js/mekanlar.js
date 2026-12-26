// GECE SECDESİ — mekânlar: ay ışığı vuran kerpiç oda, kapı aralığı, gün batımında çöl, şafakta kubbeler, avlu, eski ev, uyuyan gece şehri, yıldızlı çöl
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// @@ÖZEL
// ---------------------------------------------------------------- ortak: önbellek, ışık, bulut, ağaç, hurma, taş, tezhip
const ONB = {};
function onbellek(ad, w, h, ciz) {
  if (!ONB[ad]) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); ONB[ad] = c; }
  return ONB[ad];
}
function gradD(ctx, y0, y1, duraklar) { const g = ctx.createLinearGradient(0, y0, 0, y1); duraklar.forEach(([o, r]) => g.addColorStop(o, r)); return g; }
function hale(ctx, x, y, r, renk, a) {            // yumuşak ışık halesi
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(renk, a)); g.addColorStop(0.45, rgba(renk, a * 0.38)); g.addColorStop(1, rgba(renk, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// yumuşak bulut (önbellekli)
function bulut(ctx, x, y, s, alfa = 1, tohum = 1, ust = '#fff6e2', alt = '#d9b98c') {
  const c = onbellek('bulut' + tohum + ust, 900, 360, g => {
    const r = rastgele(tohum * 131 + 7); g.filter = 'blur(13px)';
    for (let i = 0; i < 34; i++) { const u = (r() - 0.5) * 2, bx = 450 + u * 320, by = 235 - (1 - u * u) * 130 * r(), b = 30 + r() * 62 * (1 - 0.5 * Math.abs(u)); g.fillStyle = rgba(ust, 0.55); g.beginPath(); g.ellipse(bx, by, b * 1.5, b, 0, 0, 7); g.fill(); }
    g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 90, 300, [[0, rgba(ust, 0)], [1, rgba(alt, 0.75)]]); g.fillRect(0, 0, 900, 360);
  });
  ctx.save(); ctx.globalAlpha *= alfa; ctx.drawImage(c, x - 450 * s, y - 200 * s, 900 * s, 360 * s); ctx.restore();
}
// cami silueti: ana kubbe, yarım kubbeler, revak, kalem minareler (genel bir selatin camisi, belirli bir yapı değil)
function selvi(g, x, y, h, renk, isik) {
  const w = h * 0.13; g.fillStyle = renk; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w * 0.9, y - h * 0.7, x + w * 1.35, y - h * 0.2, x + w * 0.5, y); g.lineTo(x - w * 0.5, y); g.bezierCurveTo(x - w * 1.35, y - h * 0.2, x - w * 0.9, y - h * 0.7, x, y - h); g.fill();
  if (isik) { g.strokeStyle = isik; g.lineWidth = Math.max(1, h * 0.008); g.lineCap = 'round'; const r = rastgele(Math.round(x * 7 + h)); for (let i = 0; i < 16; i++) { const v = 0.15 + r() * 0.75, d = (r() - 0.2) * w * v * 1.1; g.beginPath(); g.moveTo(x + d, y - h * (1 - v)); g.quadraticCurveTo(x + d + 3, y - h * (1 - v) - h * 0.03, x + d * 0.8, y - h * (1 - v) - h * 0.07); g.stroke(); } }
}
// eski ahşap ev (cumbalı): renk + pencere + kiremit çatı
const YESIL = ['#5a6330', '#6d763a', '#8a8a42', '#a89a4c', '#c4a654', '#d8b866'];
function yaprakKumesi(g, cx, cy, rx, ry, n, r, boy = 11, renkler = YESIL, koyu = 0) {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
    const isik = sinirla(0.5 - (y - cy) / ry * 0.38 + (x - cx) / rx * 0.16 + (r() - 0.5) * 0.55 - koyu), j = Math.min(renkler.length - 1, Math.floor(isik * renkler.length));
    g.fillStyle = renkler[j]; g.save(); g.translate(x, y); g.rotate(r() * 3.14); g.beginPath(); g.ellipse(0, 0, boy * (0.7 + r() * 0.7), boy * (0.34 + r() * 0.3), 0, 0, 7); g.fill(); g.restore();
  }
}
function havadaToz(ctx, t, n = 34, a = 0.7, renk = '#fff1cc') {
  const r = rastgele(9); for (let k = 0; k < n; k++) { const bx = r() * W, by = r() * H, hz = 0.3 + r() * 0.5, ph = r() * 6.28, s = 1.8 + r() * 3.6, x = (bx + 34 * Math.sin(t * hz + ph) + t * 10) % W, y = (by - t * (8 + 14 * r()) + H * 4) % H;
    ctx.fillStyle = rgba(renk, a * (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.2 + ph)))); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
}
function yildizlar(ctx, t, x0, y0, w, h, n, tohum = 6, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 1 + r() * 2.6, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28))); ctx.fillStyle = `rgba(255,248,224,${al})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); if (s > 3.1) { ctx.strokeStyle = `rgba(255,248,224,${al * 0.5})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - s * 3, y); ctx.lineTo(x + s * 3, y); ctx.moveTo(x, y - s * 3); ctx.lineTo(x, y + s * 3); ctx.stroke(); } } }
function hilal(ctx, x, y, r) { hale(ctx, x, y, r * 5.5, '#dfe8ff', 0.42); ctx.fillStyle = '#fbf4dc'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68, false); ctx.arc(x + r * 0.42, y, r * 0.86, Math.PI * 1.62, Math.PI * 0.38, true); ctx.closePath(); ctx.fill(); }
function bulanikSahne(ctx, ad, ciz, px, hx, hy, z, t, bokeh = '#fff0be', n = 18) {
  const c = onbellek('bul_' + ad, 700, 1100, g => { const k = document.createElement('canvas'); k.width = 1400; k.height = 2200; const h = k.getContext('2d'); h.translate(700, 1100); h.scale(z, z); h.translate(-hx, -hy); ciz(h); g.filter = `blur(${px / 2}px)`; g.drawImage(k, 0, 0, 700, 1100); });
  ctx.drawImage(c, -160, -140, 1400, 2200); if (!n) return;
  const r = rastgele(27); for (let i = 0; i < n; i++) { const x = r() * 1240 - 80, y = 40 + r() * 1000, s = 18 + r() * 44, a = 0.07 + 0.11 * (0.5 + 0.5 * Math.sin(t * (0.5 + r() * 0.7) + r() * 6)); ctx.fillStyle = rgba(bokeh, a); ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.4 + i) * 8, y, s, 0, 7); ctx.fill(); }
}
// taş döşeme (perspektifli sıra)
function tasDoseme(g, x0, x1, y0, y1, renkler, cizgi, tohum = 5, h0 = 26, art = 9) {
  const r = rastgele(tohum); g.lineWidth = 3; g.strokeStyle = cizgi; let y = y0; for (let s = 0; y < y1; s++) { const h = h0 + s * art, w = 100 + s * 26; for (let x = x0 - (s % 2) * w * 0.5 - r() * 30; x < x1; x += w) { g.fillStyle = renkler[Math.floor(r() * renkler.length)]; g.beginPath(); g.roundRect(x + 2, y, w - 4, h - 4, 8); g.fill(); g.stroke(); } y += h; }
}
function saksi(g, x, y, s, cicek) {          // toprak saksıda çiçek
  g.save(); g.translate(x, y); g.scale(s, s); const r = rastgele(Math.round(x)); g.strokeStyle = 'rgba(70,40,24,0.7)'; g.lineWidth = 4; g.lineJoin = 'round';
  yaprakKumesi(g, 0, -96, 62, 52, 90, r, 13, ['#4e5c2c', '#63733a', '#7f8a46', '#99a055']); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = Math.sqrt(r()); g.fillStyle = cicek[i % cicek.length]; g.beginPath(); g.arc(Math.cos(a) * d * 58, -104 + Math.sin(a) * d * 48, 7 + r() * 6, 0, 7); g.fill(); }
  g.fillStyle = '#b26c44'; g.beginPath(); g.moveTo(-44, -58); g.lineTo(44, -58); g.lineTo(32, 0); g.lineTo(-32, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c98458'; g.beginPath(); g.roundRect(-50, -72, 100, 20, 5); g.fill(); g.stroke(); g.restore();
}
function hurma(g, x, y, h, renk, yap, egim = 0, tohum = 1) {      // hurma ağacı: sivrilen yaprakçıklı, kendi ağırlığıyla sarkan dallar
  const r = rastgele(tohum * 17 + 3), tx = x + egim * h, ty = y - h, n = 16; g.lineCap = 'round'; g.strokeStyle = renk; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; g.lineWidth = h * (0.058 - 0.022 * u); g.beginPath(); g.moveTo(x + egim * h * u * u, y - h * u); g.lineTo(x + egim * h * v * v, y - h * v); g.stroke(); }
  if (h > 400) { g.strokeStyle = 'rgba(40,24,30,0.28)'; g.lineWidth = h * 0.006; for (let i = 2; i < 40; i++) { const u = i / 40, w = h * (0.029 - 0.011 * u), X = x + egim * h * u * u, Yy = y - h * u; g.beginPath(); g.moveTo(X - w, Yy); g.quadraticCurveTo(X, Yy + w * 0.7, X + w, Yy); g.stroke(); } }
  const A = [-2.95, -0.2, -2.6, -0.55, -2.25, -0.9, 0.12, -3.28, -1.95, -1.2, -1.57, 0.42, -3.56], M = h > 400 ? 30 : 13;
  A.forEach((a0, k) => { const a = a0 + (r() - 0.5) * 0.14, L = h * (0.44 + r() * 0.08), dik = Math.max(0, -Math.sin(a)), ex = tx + Math.cos(a) * L * (0.62 + 0.4 * (1 - dik)), ey = ty + Math.sin(a) * L * 0.8 + L * (0.2 + 0.24 * (1 - dik)), mx = tx + Math.cos(a) * L * 0.52, my = ty + Math.sin(a) * L * 0.66 - L * 0.24, c = yap[k % yap.length];
    const P = u => [(1 - u) ** 2 * tx + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) ** 2 * ty + 2 * u * (1 - u) * my + u * u * ey];
    for (let i = 2; i <= M; i++) { const u = i / M, [X, Yy] = P(u), [X2, Y2] = P(Math.min(1, u + 0.02)), [X0, Y0] = P(u - 0.02), q = Math.atan2(Y2 - Y0, X2 - X0), l = h * 0.125 * Math.pow(Math.sin(Math.PI * (0.1 + 0.84 * u)), 0.7) * (0.9 + r() * 0.2), w = h * (h > 400 ? 0.0085 : 0.013);
      for (const sg of [-1, 1]) { const b = q + sg * (0.72 - 0.34 * u), dx = Math.cos(b) * l, dy = Math.sin(b) * l + l * 0.42, nx = -dy / l * w, ny = dx / l * w; g.fillStyle = sg < 0 ? c : hexKar(c, '#1e1a24', 0.16); g.beginPath(); g.moveTo(X, Yy); g.quadraticCurveTo(X + dx * 0.45 + nx, Yy + dy * 0.36 + ny, X + dx, Yy + dy); g.quadraticCurveTo(X + dx * 0.45 - nx, Yy + dy * 0.36 - ny, X, Yy); g.fill(); } }
    g.strokeStyle = hexKar(c, '#e8d8a0', 0.22); g.lineWidth = h * 0.007; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); });
  g.fillStyle = renk; g.beginPath(); g.ellipse(tx, ty + h * 0.012, h * 0.034, h * 0.045, 0, 0, 7); g.fill(); if (h > 400) for (const q of [-1, 1]) for (let i = 0; i < 26; i++) { g.fillStyle = ['#b9743a', '#9a5a2c', '#d08e4c'][i % 3]; g.beginPath(); g.ellipse(tx + q * h * 0.034 + (r() - 0.5) * h * 0.05, ty + h * (0.04 + r() * 0.075), h * 0.007, h * 0.0095, 0, 0, 7); g.fill(); }
}
function kerpicDuvar(g, x0, y0, w, h, r, ust, alt) { g.fillStyle = gradD(g, y0, y0 + h, [[0, ust], [1, alt]]); g.fillRect(x0, y0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,36,0.07)' : 'rgba(255,236,196,0.10)'; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 20 + r() * 80, 8 + r() * 24, (r() - 0.5) * 0.5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(96,66,40,0.28)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = x0 + r() * w, y = y0 + r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }
function kemerYol(g, [x, y, w, h], ic = 0) { const a = x + ic, b = x + w - ic, ust = y + ic, alt = y + h - ic, m = x + w / 2, om = ust + w * 0.52; g.beginPath(); g.moveTo(a, alt); g.lineTo(a, om); g.bezierCurveTo(a, ust + w * 0.2, m - w * 0.2, ust + w * 0.14, m, ust); g.bezierCurveTo(m + w * 0.2, ust + w * 0.14, b, ust + w * 0.2, b, om); g.lineTo(b, alt); g.closePath(); }
function hatayi(g, x, y, s, r1, r2) { g.save(); g.translate(x, y); g.scale(s, s); for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillStyle = r1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-9, -8, -8, -20, 0, -25); g.bezierCurveTo(8, -20, 9, -8, 0, 0); g.fill(); g.fillStyle = r2; g.beginPath(); g.ellipse(0, -14, 2.6, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f3dc9a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); }
function kivrim(g, x, y, s, a, yon = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * yon); g.strokeStyle = '#c39a42'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(20, -26, 52, -26, 60, -4); g.bezierCurveTo(64, 12, 44, 18, 40, 4); g.stroke(); g.fillStyle = '#3f9c98'; for (const [px, py, q] of [[18, -17, -0.7], [38, -24, 0.2], [58, -14, 1.2]]) { g.save(); g.translate(px, py); g.rotate(q); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -9, 0, -17); g.quadraticCurveTo(7, -8, 0, 0); g.fill(); g.restore(); } g.fillStyle = '#b8543e'; g.beginPath(); g.arc(40, 4, 4.5, 0, 7); g.fill(); g.restore(); }
function aksam(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r); g.addColorStop(0, '#fff6e0'); g.addColorStop(0.35, hexKar('#ffffff', '#d9b48c', a)); g.addColorStop(1, hexKar('#ffffff', '#5a4868', a)); ctx.fillStyle = g; ctx.fillRect(-900, -900, 3000, 4000); ctx.restore(); }
function cicekAgaci(g, x, y, s, tohum, ren) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#8d6b4c'; g.lineCap = 'round'; for (const [a, b, c, d, e, f, w] of [[0, 0, -14, -150, 6, -290, 34], [0, -200, -60, -300, -130, -350, 18], [4, -230, 60, -320, 140, -370, 16], [0, -280, 0, -360, -20, -430, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); } const r = rastgele(tohum); for (const [cx, cy, a, b] of [[-130, -380, 130, 96], [120, -400, 140, 100], [0, -480, 160, 110], [-30, -350, 110, 70]]) { g.fillStyle = rgba(ren[0], 0.85); g.beginPath(); g.ellipse(cx, cy, a * 0.86, b * 0.84, 0, 0, 7); g.fill(); for (let i = 0; i < 230; i++) { const q = r() * 6.28, d = Math.sqrt(r()); g.fillStyle = ren[Math.floor(r() * ren.length)]; g.beginPath(); g.arc(cx + Math.cos(q) * d * a, cy + Math.sin(q) * d * b, 7 + r() * 10, 0, 7); g.fill(); } } g.restore(); }
// ---------------------------------------------------------------- 1) eski Harem avlusu: dağlar, revaklar, mermer metaf ve Kâbe (örtüde yazı yok, yalnız sade altın bezeme)
const VAKIT = {
  gun:   { gok: [[0, '#8fb2bb'], [0.5, '#d9d3b2'], [0.85, '#f6dfac'], [1, '#f5d29a']], dag: ['#c5a884', '#b1906a', '#9d7b57'], rev: '#e3d2aa', revK: '#bfa678', ic: '#8f744f', yer: ['#e9ddc0', '#d5c39c'], bul: ['#fff6e2', '#d9b98c'], gx: 250, gy: 330, gr: '#fff3ca' },
  sabah: { gok: [[0, '#7f97ab'], [0.45, '#cbb7a6'], [0.8, '#f3cf9c'], [1, '#f7c88c']], dag: ['#b89a84', '#a1806a', '#8b6a55'], rev: '#dcc6a0', revK: '#b2946c', ic: '#846848', yer: ['#e2d0ae', '#c9b18a'], bul: ['#ffeeda', '#d3a184'], gx: 860, gy: 560, gr: '#ffe6b2' },
  aksam: { gok: [[0, '#6d7ba0'], [0.4, '#c79a96'], [0.75, '#f2b880'], [1, '#f8c878']], dag: ['#a07a72', '#8a6460', '#744f4e'], rev: '#d9b48a', revK: '#a98060', ic: '#7a5842', yer: ['#e3c198', '#c39c78'], bul: ['#ffdcb8', '#c98676'], gx: 540, gy: 720, gr: '#ffdf9c' },
};
function dagSirasi(g, y, boy, renk, tohum, isik) {
  const r = rastgele(tohum), P = []; for (let x = -340; x <= 1440; x += 74) P.push([x, y - boy * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.0037 + tohum) * 0.7 + Math.sin(x * 0.011 + tohum * 2) * 0.3)) - r() * boy * 0.14]);
  g.fillStyle = renk; g.beginPath(); g.moveTo(-340, y + 200); for (const p of P) g.lineTo(...p); g.lineTo(1440, y + 200); g.closePath(); g.fill();
  g.save(); g.clip(); for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], q = P[i + 1]; g.fillStyle = q[1] > b ? 'rgba(70,40,24,0.13)' : isik; g.beginPath(); g.moveTo(a, b); g.lineTo(q[0], q[1]); g.lineTo(q[0] + 20 - r() * 60, y + 200); g.lineTo(a - 10 + r() * 40, y + 200); g.closePath(); g.fill(); } g.restore();
}
function revakSerit(g, y0, y1, ks, V, kubbe = true) {      // uzaktaki kemer dizisi
  const h = y1 - y0; g.lineWidth = Math.max(2, h * 0.012); g.strokeStyle = 'rgba(84,56,34,0.5)'; g.lineJoin = 'round';
  if (kubbe) for (let x = -340; x < 1440; x += ks * 1.5) { g.fillStyle = V.rev; g.beginPath(); g.ellipse(x, y0 + 3, ks * 0.52, ks * 0.44, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = V.revK; g.beginPath(); g.ellipse(x + ks * 0.2, y0 + 3, ks * 0.3, ks * 0.38, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c79b45'; g.fillRect(x - 1.5, y0 - ks * 0.56, 3, ks * 0.14); }
  g.fillStyle = gradD(g, y0, y1, [[0, V.rev], [1, V.revK]]); g.beginPath(); g.rect(-340, y0, 1800, h); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,244,214,0.4)'; g.fillRect(-340, y0, 1800, h * 0.05);
  for (let x = -340; x < 1440; x += ks) { g.fillStyle = V.ic; g.beginPath(); g.moveTo(x + ks * 0.12, y1); g.lineTo(x + ks * 0.12, y0 + h * 0.46); g.quadraticCurveTo(x + ks * 0.16, y0 + h * 0.2, x + ks * 0.5, y0 + h * 0.13); g.quadraticCurveTo(x + ks * 0.84, y0 + h * 0.2, x + ks * 0.88, y0 + h * 0.46); g.lineTo(x + ks * 0.88, y1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(40,24,14,0.28)'; g.fillRect(x + ks * 0.12, y0 + h * 0.5, ks * 0.2, h * 0.5); }
}
function minareCiz(g, x, y, h, V) { g.strokeStyle = 'rgba(84,56,34,0.5)'; g.lineWidth = 3; const b = (w, a, c) => { g.fillStyle = V.rev; g.beginPath(); g.rect(x - w, y - h * c, w * 2, h * (c - a)); g.fill(); g.stroke(); g.fillStyle = 'rgba(90,56,32,0.2)'; g.fillRect(x + w * 0.2, y - h * c, w * 0.8, h * (c - a)); }; b(h * 0.075, 0, 0.45); b(h * 0.06, 0.45, 0.78); b(h * 0.045, 0.78, 0.9); g.fillStyle = V.revK; for (const q of [0.45, 0.78]) g.fillRect(x - h * 0.095, y - h * q - 5, h * 0.19, 10); g.fillStyle = V.rev; g.beginPath(); g.ellipse(x, y - h * 0.9, h * 0.05, h * 0.07, 0, Math.PI, 0); g.fill(); g.stroke(); }
function haremArka(vakit) {
  const V = VAKIT[vakit]; return onbellek('harem_' + vakit, 1720, 2350, g => { g.translate(320, 200); const r = rastgele(77);
    g.fillStyle = gradD(g, -200, 960, V.gok); g.fillRect(-320, -200, 1720, 1300); hale(g, V.gx, V.gy, 760, V.gr, 0.95); if (vakit === 'aksam') { g.fillStyle = '#fff4d2'; g.beginPath(); g.arc(V.gx + 250, 640, 58, 0, 7); g.fill(); }
    bulut(g, 210, 250, 0.85, 0.8, 5, ...V.bul); bulut(g, 860, 330, 0.7, 0.7, 6, ...V.bul); bulut(g, 620, 120, 0.8, 0.5, 3, ...V.bul);
    dagSirasi(g, 850, 260, V.dag[0], 1.3, 'rgba(255,236,196,0.16)'); dagSirasi(g, 900, 190, V.dag[1], 4.1, 'rgba(255,230,180,0.14)');
    // yamaçtaki kerpiç evler
    for (let i = 0; i < 22; i++) { const x = -310 + i * 80 + r() * 30, y = 850 + r() * 40, w = 46 + r() * 34, h = 34 + r() * 34; g.fillStyle = [V.rev, V.revK, V.dag[0]][i % 3]; g.fillRect(x, y - h, w, h + 40); g.fillStyle = 'rgba(70,40,24,0.35)'; g.fillRect(x + w * 0.3, y - h * 0.6, 7, 12); g.fillRect(x + w * 0.62, y - h * 0.6, 7, 12); g.fillStyle = 'rgba(70,40,24,0.12)'; g.fillRect(x + w * 0.7, y - h, w * 0.3, h + 40); }
    minareCiz(g, 120, 980, 330, V); minareCiz(g, 962, 980, 350, V); revakSerit(g, 890, 1040, 104, V);
    // zemin: kum + Kâbe çevresinde halka halka mermer metaf
    g.fillStyle = gradD(g, 1036, 2150, [[0, V.yer[1]], [1, V.yer[0]]]); g.fillRect(-320, 1036, 1720, 1200); g.fillStyle = 'rgba(84,56,34,0.25)'; g.fillRect(-320, 1034, 1720, 7);
    g.save(); g.beginPath(); g.rect(-320, 1040, 1720, 1200); g.clip(); g.translate(560, 1168); g.scale(1, 0.3); for (let k = 9; k > 0; k--) { const R = 330 + k * 190; g.fillStyle = k % 2 ? V.yer[0] : hexKar(V.yer[0], V.yer[1], 0.45); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(110,82,50,0.34)'; g.lineWidth = 5; g.stroke(); const n = 26 + k * 6; for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) * 6.2832 / n; g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * (R - 190), Math.sin(a) * (R - 190)); g.stroke(); } } g.restore();
    g.save(); g.filter = 'blur(14px)'; for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? 'rgba(96,66,38,0.13)' : 'rgba(255,248,222,0.4)'; g.beginPath(); g.ellipse(-300 + r() * 1700, 1080 + r() * 1050, 60 + r() * 130, 9 + r() * 20, 0, 0, 7); g.fill(); } g.restore(); });
}
// ---------------------------------------------------------------- 2) Harem'in revakları (karşı taraf): yakın kemerler
function revakSabit(g, vakit = 'gun') {
  const V = VAKIT[vakit], r = rastgele(19); g.fillStyle = gradD(g, -200, 700, V.gok); g.fillRect(-320, -200, 1720, 1000); hale(g, 860, 200, 700, V.gr, 0.8); bulut(g, 240, 190, 0.8, 0.7, 5, ...V.bul); bulut(g, 800, 90, 0.7, 0.6, 6, ...V.bul); dagSirasi(g, 420, 230, V.dag[0], 2.2, 'rgba(255,236,196,0.16)'); minareCiz(g, 210, 560, 420, V);
  const y0 = 520, y1 = 1240, ks = 390; g.strokeStyle = 'rgba(74,48,30,0.62)'; g.lineWidth = 5; g.lineJoin = 'round';
  for (let x = -330; x < 1450; x += ks) { g.fillStyle = gradD(g, 360, 540, [[0, V.rev], [1, V.revK]]); g.beginPath(); g.ellipse(x + ks / 2, y0 + 4, 168, 138, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#c79b45'; g.fillRect(x + ks / 2 - 3, 352, 6, 34); g.beginPath(); g.arc(x + ks / 2, 348, 8, 0, 7); g.fill(); }
  g.fillStyle = gradD(g, y0, y1, [[0, V.rev], [1, V.revK]]); g.beginPath(); g.rect(-330, y0, 1760, y1 - y0); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,246,220,0.45)'; g.fillRect(-330, y0, 1760, 18); g.fillStyle = 'rgba(96,64,38,0.35)'; g.fillRect(-330, y0 + 46, 1760, 6);
  for (let x = -330; x < 1450; x += ks) { const c = x + ks / 2, w = 150; g.fillStyle = gradD(g, 640, y1, [[0, '#6b5238'], [0.6, V.ic], [1, '#a88a60']]); g.beginPath(); g.moveTo(c - w, y1); g.lineTo(c - w, 820); g.quadraticCurveTo(c - w + 14, 668, c, 608); g.quadraticCurveTo(c + w - 14, 668, c + w, 820); g.lineTo(c + w, y1); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(40,24,14,0.3)'; g.fillRect(c - w, 560, 74, 800); g.fillStyle = 'rgba(66,42,24,0.85)'; g.beginPath(); g.moveTo(c - 64, y1); g.lineTo(c - 64, 980); g.quadraticCurveTo(c - 56, 900, c, 872); g.quadraticCurveTo(c + 56, 900, c + 64, 980); g.lineTo(c + 64, y1); g.fill(); g.restore(); g.stroke();
    for (let k = 0; k < 11; k++) { const a = Math.PI + (k + 0.5) / 11 * Math.PI, X = Math.cos(a), Yy = Math.sin(a); g.strokeStyle = k % 2 ? '#b0704e' : '#f0e2c2'; g.lineWidth = 25; g.beginPath(); g.moveTo(c + X * (w + 4), 806 + Yy * 190); g.lineTo(c + X * (w + 28), 806 + Yy * 218); g.stroke(); } g.strokeStyle = 'rgba(74,48,30,0.62)'; g.lineWidth = 5;
    // asma kandil
    g.lineWidth = 3; g.beginPath(); g.moveTo(c, 612); g.lineTo(c, 742); g.stroke(); g.fillStyle = '#c4913e'; g.beginPath(); g.moveTo(c - 18, 742); g.lineTo(c + 18, 742); g.quadraticCurveTo(c + 34, 780, c + 12, 806); g.lineTo(c - 12, 806); g.quadraticCurveTo(c - 34, 780, c - 18, 742); g.fill(); g.stroke(); hale(g, c, 778, 90, '#ffd98c', 0.5); g.lineWidth = 5; }
  for (let x = -330; x < 1450; x += ks) { g.fillStyle = gradD(g, 820, y1, [[0, '#f3e8cd'], [1, '#dccaa2']]); g.beginPath(); g.rect(x - 26, 826, 52, y1 - 826); g.fill(); g.stroke(); g.fillStyle = 'rgba(96,64,38,0.2)'; g.fillRect(x + 6, 826, 20, y1 - 826); g.fillStyle = '#d9c497'; g.beginPath(); g.roundRect(x - 42, 790, 84, 38, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - 40, y1 - 30, 80, 32, 4); g.fill(); g.stroke(); }
  g.fillStyle = gradD(g, y1, 2150, [[0, V.yer[1]], [1, V.yer[0]]]); g.fillRect(-320, y1, 1720, 1000); g.strokeStyle = 'rgba(110,82,50,0.32)'; g.lineWidth = 3; for (let k = 0; k < 12; k++) { const y = y1 + 10 + k * k * 6 + k * 14; g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); } for (let k = -14; k <= 14; k++) { g.beginPath(); g.moveTo(540 + k * 96, y1); g.lineTo(540 + k * 330, 2150); g.stroke(); }
  g.save(); g.filter = 'blur(12px)'; for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(96,66,38,0.15)' : 'rgba(255,248,222,0.4)'; g.beginPath(); g.ellipse(-300 + r() * 1700, y1 + 20 + r() * 860, 60 + r() * 110, 10 + r() * 20, 0, 0, 7); g.fill(); } g.restore();
}
function revak(ctx, t, vakit = 'gun') { ctx.drawImage(onbellek('revak_' + vakit, 1720, 2350, g => { g.translate(320, 200); revakSabit(g, vakit); }), -320, -200); }
// ---------------------------------------------------------------- 3) kuytu köşe: kemer altı, geniş boş duvar (gölge burada konuşur)
function koseSabit(g) {
  const r = rastgele(52); kerpicDuvar(g, -320, -200, 1720, 1560, r, '#a8845a', '#cfa877');
  for (let s = 0; s < 4; s++) for (let x = -320 - (s % 2) * 60; x < 1400; x += 128) { g.fillStyle = ['#b8976a', '#c2a176', '#ae8c60'][Math.floor(r() * 3)]; g.strokeStyle = 'rgba(84,56,34,0.38)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 2, 1184 + s * 44, 124, 41, 7); g.fill(); g.stroke(); }
  // sağda ışıklı kemer: avluya açılır
  g.save(); g.beginPath(); g.moveTo(900, 1360); g.lineTo(900, 640); g.quadraticCurveTo(920, 400, 1140, 330); g.lineTo(1420, 330); g.lineTo(1420, 1360); g.closePath(); g.clip(); g.fillStyle = gradD(g, 330, 1360, [[0, '#f3d9a2'], [0.6, '#fbeec6'], [1, '#ecd6a4']]); g.fillRect(880, 300, 560, 1100); g.translate(700, 420); g.scale(0.66, 0.66); g.drawImage(haremArka('sabah'), -320, -200); g.fillStyle = 'rgba(255,240,200,0.42)'; g.fillRect(-400, -300, 2400, 2400); g.restore();
  g.strokeStyle = '#8a6844'; g.lineWidth = 46; g.lineJoin = 'round'; g.beginPath(); g.moveTo(900, 1360); g.lineTo(900, 640); g.quadraticCurveTo(920, 400, 1140, 330); g.stroke(); g.strokeStyle = '#dcc294'; g.lineWidth = 34; g.stroke(); g.strokeStyle = 'rgba(84,56,34,0.45)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = gradD(g, 1356, 2150, [[0, '#c0a070'], [1, '#97774c']]); g.fillRect(-320, 1356, 1720, 900); tasDoseme(g, -340, 1420, 1362, 2150, ['#c9ab7c', '#bfa071', '#d1b488', '#b59667'], 'rgba(84,56,34,0.34)', 12, 32, 12);
  g.save(); g.filter = 'blur(20px)'; g.fillStyle = 'rgba(255,234,180,0.5)'; g.beginPath(); g.moveTo(900, 1362); g.lineTo(1420, 1362); g.lineTo(1100, 2150); g.lineTo(380, 2150); g.closePath(); g.fill(); g.restore(); g.fillStyle = 'rgba(66,40,22,0.24)'; g.fillRect(-320, 1348, 1200, 12);
  // duvarda küçük niş, testi
  g.fillStyle = '#7d5f3e'; g.beginPath(); g.moveTo(-150, 900); g.lineTo(-150, 760); g.quadraticCurveTo(-90, 660, -30, 760); g.lineTo(-30, 900); g.closePath(); g.fill(); g.strokeStyle = 'rgba(84,56,34,0.5)'; g.lineWidth = 5; g.stroke();
}
function kose(ctx) { ctx.drawImage(onbellek('kose', 1720, 2350, g => { g.translate(320, 200); koseSabit(g); }), -320, -200); }
function fenerCiz(ctx, x, y, s, t = 0, yan = 1) { const sal = Math.sin(t * 1.1 + x) * 0.035; ctx.save(); ctx.translate(x, y); ctx.rotate(sal); ctx.scale(s, s); ctx.strokeStyle = '#4a2f1c'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke(); if (yan) hale(ctx, 0, 122, 190, '#ffcf80', 0.45 * yan); ctx.fillStyle = '#b8823a'; ctx.beginPath(); ctx.moveTo(-10, 70); ctx.lineTo(10, 70); ctx.lineTo(34, 92); ctx.lineTo(-34, 92); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = yan ? '#ffdf96' : '#d8b878'; ctx.beginPath(); ctx.moveTo(-34, 92); ctx.lineTo(34, 92); ctx.lineTo(42, 128); ctx.lineTo(20, 156); ctx.lineTo(-20, 156); ctx.lineTo(-42, 128); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(110,64,26,0.75)'; for (const q of [-14, 14]) { ctx.beginPath(); ctx.moveTo(q, 92); ctx.lineTo(q * 1.3, 128); ctx.lineTo(q * 0.6, 156); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-42, 128); ctx.lineTo(42, 128); ctx.stroke(); ctx.strokeStyle = '#4a2f1c'; ctx.fillStyle = '#b8823a'; ctx.beginPath(); ctx.moveTo(-20, 156); ctx.lineTo(20, 156); ctx.lineTo(0, 184); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
const hurmaS = (g, x, y, s, i = 1) => { const h = 560 * s, c = onbellek('hurma' + i + '_' + Math.round(s * 50), Math.ceil(h * 1.6), Math.ceil(h * 1.7), q => hurma(q, h * 0.8, h * 1.6, h, '#8a6644', ['#6f8a4c', '#86a05a', '#5d7a44', '#98aa62'], 0.1 * Math.sin(i * 2.3), i)); g.drawImage(c, x - h * 0.8, y - h * 1.6); };      // önbellekli hurma
// ---------------------------------------------------------------- 6) hurmalı yol: şehrin dışı, 2800 birim
function yolSabit(g) {
  const r = rastgele(63); g.fillStyle = gradD(g, -200, 1150, [[0, '#86aab8'], [0.5, '#d6d2b4'], [0.82, '#f7dba4'], [1, '#f6cf92']]); g.fillRect(-400, -200, 2900, 1500); hale(g, 1500, 520, 900, '#fff0c0', 0.9); for (const [x, y, s] of [[100, 260, 0.9], [820, 180, 0.8], [1500, 290, 0.9], [2200, 200, 0.8]]) bulut(g, x, y, s, 0.75, Math.floor(x) % 5 + 2);
  g.save(); g.translate(0, 0); dagSirasi(g, 1000, 230, '#c7ab88', 1.9, 'rgba(255,236,196,0.18)'); g.translate(1200, 0); dagSirasi(g, 1000, 220, '#c7ab88', 1.9, 'rgba(255,236,196,0.18)'); g.restore();
  // uzakta kerpiç şehir ve bahçe duvarı
  for (let i = 0; i < 30; i++) kerpicUzak(g, -380 + i * 96 + r() * 30, 1080, 74 + r() * 40, 60 + r() * 90, r); minareCiz(g, 640, 1080, 260, VAKIT.gun); minareCiz(g, 1780, 1080, 240, VAKIT.gun);
  g.fillStyle = gradD(g, 1070, 1230, [[0, '#a9b06e'], [1, '#c7b67a']]); g.fillRect(-400, 1072, 2900, 180); for (let i = 0; i < 34; i++) { const x = -390 + i * 86 + r() * 40; hurmaS(g, x, 1130 + r() * 40, [0.42, 0.5, 0.58][i % 3], i % 6); }
  g.fillStyle = gradD(g, 1200, 2150, [[0, '#d6b985'], [0.25, '#e2c896'], [1, '#c9a872']]); g.fillRect(-400, 1210, 2900, 1000); g.save(); g.filter = 'blur(12px)'; for (let i = 0; i < 170; i++) { g.fillStyle = r() < 0.5 ? 'rgba(110,76,42,0.16)' : 'rgba(255,240,204,0.36)'; g.beginPath(); g.ellipse(-400 + r() * 2900, 1240 + r() * 860, 60 + r() * 130, 8 + r() * 18, 0, 0, 7); g.fill(); } g.restore();
  for (let i = 0; i < 90; i++) { const x = -400 + r() * 2900, y = 1236 + Math.pow(r(), 2) * 130; g.strokeStyle = ['#8a9450', '#a3a55e', '#7a8446'][i % 3]; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + k * 5, y - 16, x + k * 12, y - 26 - r() * 10); g.stroke(); } }
}
function kerpicUzak(g, x, zemin, w, h, r) { const c = ['#d9c092', '#cfb282', '#e2cba0'][Math.floor(r() * 3)]; g.fillStyle = c; g.strokeStyle = 'rgba(96,64,38,0.4)'; g.lineWidth = 2.5; g.beginPath(); g.rect(x, zemin - h, w, h); g.fill(); g.stroke(); g.fillStyle = 'rgba(96,64,38,0.16)'; g.fillRect(x + w * 0.66, zemin - h, w * 0.34, h); g.fillStyle = 'rgba(70,44,26,0.5)'; for (const q of [0.25, 0.6]) g.fillRect(x + w * q, zemin - h * 0.7, 9, 15); if (r() < 0.3) { g.fillStyle = c; g.beginPath(); g.ellipse(x + w / 2, zemin - h + 2, w * 0.34, w * 0.3, 0, Math.PI, 0); g.fill(); g.stroke(); } }
function yol(ctx, t) { ctx.drawImage(onbellek('yol', 2900, 2350, g => { g.translate(400, 200); yolSabit(g); }), -400, -200); }
function haliCiz(g, x0, x1, y0, y1, dar) { const X = (u, v) => kar(kar(x0 + dar, x0, v), kar(x1 - dar, x1, v), u), Y = v => kar(y0, y1, v), poly = (a, b, c, d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(X(a, b), Y(b)); g.lineTo(X(c, b), Y(b)); g.lineTo(X(c, d), Y(d)); g.lineTo(X(a, d), Y(d)); g.closePath(); g.fill(); }; g.strokeStyle = 'rgba(58,30,18,0.7)'; g.lineWidth = 5; poly(0, 0, 1, 1, '#8f3a35'); g.stroke(); poly(0.03, 0.06, 0.97, 0.94, '#d9b878'); poly(0.045, 0.09, 0.955, 0.91, '#2f5f6a'); poly(0.09, 0.18, 0.91, 0.82, '#d9b878'); poly(0.1, 0.2, 0.9, 0.8, '#a4483f'); for (let i = 0; i < 17; i++) { const u = 0.07 + i * 0.054; for (const v of [0.135, 0.865]) { const cx = X(u, v), cy = Y(v), q = 13 + 9 * v; g.fillStyle = i % 2 ? '#e8cf98' : '#c9573f'; g.beginPath(); g.moveTo(cx - q, cy); g.lineTo(cx, cy - q * 0.5); g.lineTo(cx + q, cy); g.lineTo(cx, cy + q * 0.5); g.fill(); } } g.save(); g.translate(X(0.5, 0.5), Y(0.5)); g.scale(1, (y1 - y0) / (x1 - x0) * 1.5); g.fillStyle = '#d9b878'; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.2832, R = 230 * (1 + 0.07 * Math.cos(a * 12)); g.lineTo(Math.cos(a) * R * 1.3, Math.sin(a) * R); } g.fill(); g.fillStyle = '#2f5f6a'; g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.2832, R = 200 * (1 + 0.07 * Math.cos(a * 12)); g.lineTo(Math.cos(a) * R * 1.3, Math.sin(a) * R); } g.fill(); for (let k = 0; k < 10; k++) { const a = k * 0.6283; hatayi(g, Math.cos(a) * 170, Math.sin(a) * 130, 1.5, '#e8cf98', '#c9573f'); } hatayi(g, 0, 0, 3.2, '#c9573f', '#e8cf98'); g.restore(); }
function rahleCiz(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 6; ctx.fillStyle = '#7d4d2c'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * 96, -150); ctx.lineTo(q * -60, 0); ctx.lineTo(q * -88, 0); ctx.lineTo(q * 70, -160); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#f6ecd2'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -136); ctx.quadraticCurveTo(q * 50, -176, q * 112, -168); ctx.lineTo(q * 116, -154); ctx.quadraticCurveTo(q * 54, -160, 0, -120); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
// ---------------------------------------------------------------- 11) nasip madalyonu: dönen tezhip çemberi
function madalyonSabit(g, n) {                 // n: 0 dış halka, 1 orta halka, 2 göbek (ayrı hızlarda döner), merkez (600, 600)
  const say = [16, 12, 8][n], R = [560, 392, 214][n], r = [392, 214, 0][n]; g.translate(600, 600); g.fillStyle = ['#2f4b7a', '#7c3f46', '#1f6a5c'][n]; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.closePath(); if (r) { g.moveTo(r, 0); g.arc(0, 0, r, Math.PI * 2, 0, true); g.closePath(); } g.fill(); const D = (Q, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, Q, 0, 7); g.stroke(); }; D(R - 6, 12, '#c39a42'); D(R - 18, 3, '#f3dc9a'); if (r) { D(r + 6, 10, '#c39a42'); }
  const m = (R + r) / 2 + (n === 2 ? 30 : 0); for (let i = 0; i < say; i++) { g.save(); g.rotate(i / say * 6.2832); g.translate(0, -m); if (n < 2) { hatayi(g, 0, 0, n ? 2.4 : 2.1, i % 2 ? '#e7c46c' : '#6fc3bd', '#fbf2d6'); g.save(); g.rotate(0.2); kivrim(g, 34, 6, 1.2, 0.1, i % 2 ? 1 : -1); g.restore(); } else hatayi(g, 0, 0, 1.7, i % 2 ? '#e7c46c' : '#f0a08a', '#fbf2d6'); g.restore(); }
  if (n === 2) { yildiz8(g, 0, 0, 116, '#e4b84e', '#1f6a5c'); yildiz8(g, 0, 0, 60, '#f6e3a8'); } if (n === 0) for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * 6.2832); g.fillStyle = i % 2 ? '#c39a42' : '#b8543e'; g.beginPath(); g.moveTo(-15, -R + 2); g.quadraticCurveTo(0, -R - 46 - (i % 2) * 20, 15, -R + 2); g.fill(); g.restore(); }
}
function madalyon(ctx, x, y, s, a) { for (let n = 0; n < 3; n++) { const c = onbellek('madalyon' + n, 1200, 1300, g => madalyonSabit(g, n)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(a * [0.5, -0.8, 1.3][n]); ctx.drawImage(c, -600, -600); ctx.restore(); } }

// ---------------------------------------------------------------- 1) ahşap evin avlusu (bahar: açan ağaç)
function avluSabit(g, bahar) {
  g.fillStyle = gradD(g, -200, 1200, [[0, '#a5bcb0'], [0.45, '#e0d3a8'], [0.85, '#f6dca4'], [1, '#f5d098']]); g.fillRect(-320, -200, 1720, 1500); hale(g, 820, 520, 640, '#fff3ca', 0.9);
  bulut(g, 560, 300, 0.7, 0.8, 5); bulut(g, 960, 180, 0.7, 0.65, 6);
  cami(g, 700, 900, 104, '#cdb184', 2); g.fillStyle = '#c4aa78'; g.beginPath(); g.moveTo(300, 930); g.quadraticCurveTo(700, 850, 1400, 920); g.lineTo(1400, 1100); g.lineTo(300, 1100); g.fill(); for (const [x, h] of [[500, 210], [560, 170], [900, 230], [1010, 180], [1180, 240]]) selvi(g, x, 960, h, '#a2935e');
  // avlu duvarı + kemerli ahşap kapı
  const r = rastgele(14); g.lineWidth = 3; g.strokeStyle = 'rgba(80,58,38,0.42)'; for (let s = 0; s < 9; s++) for (let x = 420 - (s % 2) * 44; x < 1420; x += 88) { g.fillStyle = ['#bfa982', '#cbb68e', '#b29c74', '#c5af87'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, 948 + s * 38, 84, 35, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#8a5a42'; for (let x = 420; x < 1420; x += 46) { g.beginPath(); g.ellipse(x + 23, 944, 25, 17, 0, Math.PI, 0); g.fill(); g.stroke(); } g.fillStyle = '#a57052'; g.fillRect(410, 940, 1010, 9);
  g.fillStyle = '#8f7a58'; g.beginPath(); g.moveTo(758, 1292); g.lineTo(758, 1010); g.quadraticCurveTo(770, 880, 880, 868); g.quadraticCurveTo(990, 880, 1002, 1010); g.lineTo(1002, 1292); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = gradD(g, 900, 1290, [[0, '#fdeec2'], [1, '#e5c88e']]); g.beginPath(); g.moveTo(786, 1292); g.lineTo(786, 1016); g.quadraticCurveTo(796, 906, 880, 898); g.quadraticCurveTo(964, 906, 974, 1016); g.lineTo(974, 1292); g.closePath(); g.fill();
  g.fillStyle = '#d9b77c'; g.beginPath(); g.moveTo(786, 1240); g.quadraticCurveTo(880, 1200, 974, 1236); g.lineTo(974, 1292); g.lineTo(786, 1292); g.fill(); g.strokeStyle = 'rgba(60,36,20,0.75)'; g.lineWidth = 5; g.fillStyle = '#7b5236'; g.beginPath(); g.moveTo(974, 1292); g.lineTo(974, 1010); g.lineTo(1046, 962); g.lineTo(1046, 1312); g.closePath(); g.fill(); g.stroke(); for (const u of [0.33, 0.66]) { g.beginPath(); g.moveTo(974 + 72 * u, 1010 - 48 * u); g.lineTo(974 + 72 * u, 1292 + 20 * u); g.stroke(); }
  // ulu ağaç duvarın ardından avluya sarkar
  g.save(); g.translate(1190, 1296); g.scale(0.94, 0.94); cinarGovde(g, 0, 0, 1); g.restore();
  if (bahar) { cinarTac(g, 1190, 1296, 0.96, 8); const q = rastgele(61); for (const [kx, ky, a, b] of [[-330, -800, 230, 150], [0, -960, 300, 190], [-160, -1080, 260, 150], [-470, -640, 170, 100]]) for (let i = 0; i < 120; i++) { const an = q() * 6.28, d = Math.sqrt(q()); g.fillStyle = ['#fff4ee', '#ffdcd6', '#f8c3bf'][i % 3]; g.beginPath(); g.arc(1190 + (kx + Math.cos(an) * d * a) * 0.96, 1296 + (ky + Math.sin(an) * d * b) * 0.96, 6 + q() * 9, 0, 7); g.fill(); } } else cinarTac(g, 1190, 1296, 0.96, 8);
  // ahşap ev
  ahsapEv(g, -210, 1300, 600, 960, '#b48a5e', '#7f4a34', { lw: 5, pencere: '#6b5340', kapi: '#6d4831' });
  g.fillStyle = 'rgba(255,232,180,0.16)'; g.fillRect(-60, 340, 450, 960); g.fillStyle = gradD(g, 700, 1300, [[0, 'rgba(70,40,24,0)'], [1, 'rgba(70,40,24,0.24)']]); g.fillRect(-210, 340, 600, 960);
  // zemin: taş döşeme + yumuşak yaprak gölgeleri
  g.fillStyle = '#c9b184'; g.fillRect(-320, 1290, 1720, 900); tasDoseme(g, -340, 1420, 1296, 2150, ['#d3bd92', '#c7b085', '#dac69c', '#bfa87d'], 'rgba(96,72,46,0.32)', 9, 28, 10);
  g.save(); g.filter = 'blur(12px)'; for (let i = 0; i < 120; i++) { const y = 1310 + r() * 800; g.fillStyle = r() < 0.55 ? 'rgba(98,74,46,0.20)' : 'rgba(255,240,196,0.30)'; g.beginPath(); g.ellipse(-300 + r() * 1700, y, 50 + r() * 90, 12 + r() * 20, 0, 0, 7); g.fill(); } g.restore();
  // kapı önü sediri, küp, saksılar
  g.strokeStyle = 'rgba(60,36,20,0.75)'; g.lineWidth = 5; g.fillStyle = '#8b613f'; g.beginPath(); g.roundRect(410, 1216, 270, 24, 6); g.fill(); g.stroke(); for (const x of [430, 640]) { g.beginPath(); g.rect(x, 1240, 20, 66); g.fill(); g.stroke(); }
  g.fillStyle = '#b06a42'; g.beginPath(); g.moveTo(1052, 1330); g.bezierCurveTo(1000, 1300, 1000, 1190, 1066, 1168); g.lineTo(1070, 1144); g.lineTo(1122, 1144); g.lineTo(1126, 1168); g.bezierCurveTo(1192, 1190, 1192, 1300, 1140, 1330); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,220,170,0.3)'; g.beginPath(); g.ellipse(1050, 1240, 14, 46, 0.1, 0, 7); g.fill();
  saksi(g, 60, 1326, 0.9, ['#d8604c', '#f0a08a']); saksi(g, 166, 1334, 0.74, ['#f4ead0', '#e8c46a']); saksi(g, 716, 1322, 0.7, ['#e79a88', '#d8604c']);
}
function asma(ctx, t) {                      // üstte asma çardağı (hafif salınır)
  const c = onbellek('asma', 1500, 620, g => { g.strokeStyle = '#6e4d33'; g.lineCap = 'round'; for (const [a, b, d, e, w] of [[0, 90, 1500, 60, 24], [0, 230, 1500, 190, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const r = rastgele(31); for (let i = 0; i < 24; i++) yaprakKumesi(g, r() * 1500, 40 + r() * 200, 90 + r() * 60, 50 + r() * 40, 62, r, 24, ['#505a2a', '#646f34', '#818643', '#9f9750', '#bfa758']); for (let i = 0; i < 9; i++) { const x = 60 + i * 165 + r() * 50, y = 250 + r() * 90; for (let k = 0; k < 22; k++) { const v = k / 22; g.fillStyle = ['#6d4a66', '#836083', '#5a3a56'][k % 3]; g.beginPath(); g.arc(x + (r() - 0.5) * 54 * (1 - v), y + v * 84, 10, 0, 7); g.fill(); } } });
  ctx.save(); ctx.translate(540, -90); ctx.rotate(Math.sin(t * 0.6) * 0.006); ctx.filter = 'blur(2px)'; ctx.drawImage(c, -750, -30); ctx.restore();
}
function avlu(ctx, t, o = {}) { const ad = 'avlu' + (o.bahar ? 'B' : ''); ctx.drawImage(onbellek(ad, 1720, 2350, g => { g.translate(320, 200); avluSabit(g, o.bahar); }), -320, -200); if (o.asma !== 0) asma(ctx, t); }
// ---------------------------------------------------------------- 6) tezhipli murakka sayfası: iki kemerli pencere (sol: rahmet, sağ: isyan)
const PEN = { L: [92, 560, 416, 790], R: [572, 560, 416, 790] };       // x, y, w, h
function murakkaSabit(g) {
  g.fillStyle = '#b99a68'; g.fillRect(-400, -700, 1900, 3300); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(KAGIT, -400, -700, 1900, 3300); g.restore();
  g.save(); g.shadowColor = 'rgba(60,34,14,0.5)'; g.shadowBlur = 40; g.fillStyle = '#f1e2bd'; g.fillRect(18, 130, 1044, 1540); g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; g.drawImage(KAGIT, 18, 130, 1044, 1540); g.restore();
  const cer = (i, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(18 + i, 130 + i, 1044 - 2 * i, 1540 - 2 * i); }; cer(14, 5, '#b98e3a'); cer(38, 34, '#2f4b7a'); cer(18, 3, '#7a4a26'); cer(58, 4, '#d9b45c'); cer(66, 3, '#b8543e');
  // lacivert şeritte altın yapraklar ve küçük çiçekler
  const dal = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#d9b45c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-17, -14, 0, 0); g.quadraticCurveTo(17, 14, 34, 0); g.stroke(); g.fillStyle = '#e8c873'; g.beginPath(); g.ellipse(-17, 5, 7, 3.4, 0.5, 0, 7); g.ellipse(17, -5, 7, 3.4, 0.5, 0, 7); g.fill(); g.fillStyle = '#f2ead0'; for (let k = 0; k < 5; k++) { const q = k * 1.257; g.beginPath(); g.arc(Math.cos(q) * 6, Math.sin(q) * 6, 4, 0, 7); g.fill(); } g.fillStyle = '#c9543e'; g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); g.restore(); };
  for (let x = 90; x < 1010; x += 69) { dal(x, 168, 0); dal(x, 1632, 0); } for (let y = 210; y < 1620; y += 69.5) { dal(56, y, Math.PI / 2); dal(1024, y, Math.PI / 2); }
  // üstte şemse (salbekli madalyon)
  g.save(); g.translate(540, 348); const sem = (rx, ry) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, d = 1 + 0.045 * Math.cos(a * 16), X = Math.cos(a) * rx * d * (1 - 0.1 * Math.abs(Math.sin(a * 2))), Y = Math.sin(a) * ry * d; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }; sem(172, 136); g.fillStyle = '#c39a42'; g.fill(); sem(162, 127); g.fillStyle = '#2f4b7a'; g.fill(); sem(120, 92); g.fillStyle = '#ecd9a6'; g.fill(); g.strokeStyle = '#b8543e'; g.lineWidth = 4; g.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; hatayi(g, Math.cos(a) * 139, Math.sin(a) * 108, 0.62, k % 2 ? '#e7c46c' : '#6fc3bd', '#fbf2d6'); } for (const s of [-1, 1]) { g.fillStyle = '#c39a42'; g.beginPath(); g.moveTo(s * 176, 0); g.quadraticCurveTo(s * 214, -30, s * 252, 0); g.quadraticCurveTo(s * 214, 30, s * 176, 0); g.fill(); hatayi(g, s * 213, 0, 0.7, '#2f4b7a', '#ecd9a6'); } g.restore();
  for (const s of [-1, 1]) { for (const [x, y, k, a, yy] of [[300, 300, 1.35, 0.2, 1], [300, 400, 1.35, -0.25, -1], [390, 262, 1.0, 0.5, 1], [390, 440, 1.0, -0.5, -1]]) { g.save(); g.translate(540, 0); g.scale(s, 1); kivrim(g, x - 24, y, k, a, yy); g.restore(); } }
  // kemerli pencerelerin çerçeveleri
  for (const [p, c] of [[PEN.L, '#3f9c98'], [PEN.R, '#7c3f46']]) { kemerYol(g, p, -22); g.fillStyle = '#c39a42'; g.fill(); kemerYol(g, p, -16); g.fillStyle = c; g.fill(); kemerYol(g, p, -4); g.fillStyle = '#e8cc82'; g.fill(); g.strokeStyle = '#6d451f'; g.lineWidth = 3; g.stroke(); const [x, y, w] = p; for (const s of [-1, 1]) { hatayi(g, x + w / 2 + s * w * 0.4, y + 44, 1.15, c, '#f1e2bd'); hatayi(g, x + w / 2 + s * w * 0.26, y + 2, 0.72, '#b8543e', '#f1e2bd'); } }
  // alt kitabeler
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [p, m, c] of [[PEN.L, 'Rahmet', '#2b7f7d'], [PEN.R, 'İsyan', '#7c3f46']]) { const x = p[0] + p[2] / 2, y = 1436; g.fillStyle = '#c39a42'; g.beginPath(); g.moveTo(x - 186, y); g.quadraticCurveTo(x - 164, y - 44, x - 120, y - 44); g.lineTo(x + 120, y - 44); g.quadraticCurveTo(x + 164, y - 44, x + 186, y); g.quadraticCurveTo(x + 164, y + 44, x + 120, y + 44); g.lineTo(x - 120, y + 44); g.quadraticCurveTo(x - 164, y + 44, x - 186, y); g.fill(); g.fillStyle = '#f6e9c6'; g.beginPath(); g.moveTo(x - 172, y); g.quadraticCurveTo(x - 152, y - 35, x - 116, y - 35); g.lineTo(x + 116, y - 35); g.quadraticCurveTo(x + 152, y - 35, x + 172, y); g.quadraticCurveTo(x + 152, y + 35, x + 116, y + 35); g.lineTo(x - 116, y + 35); g.quadraticCurveTo(x - 152, y + 35, x - 172, y); g.fill(); g.font = `800 56px ${YAZI_TIPI}`; g.fillStyle = c; g.fillText(m, x, y + 2); hatayi(g, x - 142, y, 0.6, c, '#f1e2bd'); hatayi(g, x + 142, y, 0.6, c, '#f1e2bd'); }
  for (let x = 130; x < 980; x += 82) kivrim(g, x, 1560, 0.95, 0, (Math.round(x / 82) % 2) ? 1 : -1);
}
function murakka(ctx) { ctx.drawImage(onbellek('murakka', 1900 * 1.7, 2500 * 1.7, g => { g.scale(1.7, 1.7); g.translate(400, 300); murakkaSabit(g); }), -400, -300, 1900, 2500); }
// ---------------------------------------------------------------- 5) şafak: yeşil kubbe, minareler, avluda ümmet
function safakSabit(g) {
  const r = rastgele(15); g.fillStyle = gradD(g, -200, 1120, [[0, '#6d86a8'], [0.4, '#c8b2b4'], [0.75, '#f6cf9c'], [1, '#fbe3b0']]); g.fillRect(-320, -200, 1720, 1500); hale(g, 540, 1040, 900, '#fff2c8', 0.95); for (const [x, y, s, i] of [[180, 330, 1.0, 3], [900, 230, 1.0, 5], [620, 520, 0.8, 6]]) bulut(g, x, y, s, 0.8, i, '#fff0dc', '#e3a99a'); const K = 'rgba(80,54,40,0.7)'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = K;
  const minare = (x, y, w, h) => { g.fillStyle = gradD(g, y - h, y, [[0, '#f0dcb4'], [1, '#d6b98a']]); for (const [a, b, q] of [[0, 0.42, 1], [0.42, 0.72, 0.8], [0.72, 0.88, 0.6]]) { g.beginPath(); g.rect(x - w * q / 2, y - h * b, w * q, h * (b - a)); g.fill(); g.stroke(); } for (const [b, q] of [[0.42, 1.4], [0.72, 1.15]]) { g.beginPath(); g.roundRect(x - w * q / 2, y - h * b - 12, w * q, 24, 6); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(x - w * 0.34, y - h * 0.88); g.quadraticCurveTo(x - w * 0.3, y - h * 0.95, x, y - h); g.quadraticCurveTo(x + w * 0.3, y - h * 0.95, x + w * 0.34, y - h * 0.88); g.closePath(); g.fillStyle = '#8f9a86'; g.fill(); g.stroke(); g.fillStyle = '#d0a548'; g.fillRect(x - 3, y - h - 40, 6, 42); };
  minare(-30, 1110, 66, 780); minare(1110, 1110, 66, 780); minare(250, 1100, 56, 660);
  g.fillStyle = gradD(g, 860, 1130, [[0, '#ecd6aa'], [1, '#d2b384']]); g.beginPath(); g.rect(-320, 880, 1720, 260); g.fill(); g.stroke(); g.fillStyle = '#e4cb9c'; for (let x = -320; x < 1400; x += 46) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x + 23, 852); g.lineTo(x + 46, 880); g.fill(); g.stroke(); }
  for (const [x, w] of [[430, 74], [900, 74], [80, 70]]) { g.fillStyle = '#e9e0cc'; g.beginPath(); g.ellipse(x, 862, w, w * 0.86, 0, Math.PI, 0); g.fill(); g.stroke(); }
  // yeşil kubbe
  g.fillStyle = '#e6cfa2'; g.beginPath(); g.rect(552, 700, 256, 180); g.fill(); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = '#8a6a4c'; g.beginPath(); g.roundRect(572 + i * 38, 740, 22, 70, [11, 11, 2, 2]); g.fill(); } const kb = () => { g.beginPath(); g.moveTo(546, 704); g.bezierCurveTo(520, 560, 600, 470, 680, 446); g.bezierCurveTo(760, 470, 840, 560, 814, 704); g.closePath(); }; const gr = g.createLinearGradient(540, 0, 820, 0); gr.addColorStop(0, '#5fa07a'); gr.addColorStop(0.45, '#3f8562'); gr.addColorStop(1, '#2a6048'); kb(); g.fillStyle = gr; g.fill(); g.stroke(); g.save(); kb(); g.clip(); g.strokeStyle = 'rgba(20,60,44,0.4)'; for (const q of [-96, -50, 0, 50, 96]) { g.beginPath(); g.moveTo(680 + q * 1.3, 704); g.quadraticCurveTo(680 + q * 1.2, 540, 680, 446); g.stroke(); } g.restore(); g.fillStyle = '#d0a548'; g.fillRect(677, 384, 6, 64); for (const [y, q] of [[436, 11], [412, 8], [394, 6]]) { g.beginPath(); g.arc(680, y, q, 0, 7); g.fill(); } g.lineWidth = 4; g.strokeStyle = '#d0a548'; g.beginPath(); g.arc(680, 372, 13, 0.5, 5.2); g.stroke();
  g.strokeStyle = K; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const x = -290 + i * 142; g.fillStyle = '#a07e58'; g.beginPath(); g.moveTo(x, 1130); g.lineTo(x, 990); g.quadraticCurveTo(x + 8, 930, x + 50, 910); g.quadraticCurveTo(x + 92, 930, x + 100, 990); g.lineTo(x + 100, 1130); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = gradD(g, 1120, 2150, [[0, '#f6e0b4'], [0.4, '#dcbd8c'], [1, '#ab8860']]); g.fillRect(-320, 1124, 1720, 1100); g.strokeStyle = 'rgba(120,86,56,0.28)'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const y = 1130 + 14 * k + 3.4 * k * k; g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); } for (let k = -16; k < 17; k++) { g.beginPath(); g.moveTo(540 + k * 60, 1124); g.lineTo(540 + k * 240, 2150); g.stroke(); }
}
function safak(ctx, t) { ctx.drawImage(onbellek('safak', 1720 * 1.2, 2350 * 1.2, g => { g.scale(1.2, 1.2); g.translate(320, 200); safakSabit(g); }), -320, -200, 1720, 2350); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 680, 640, 420, '#fff2c0', 0.32 + 0.05 * Math.sin(t * 1.2)); ctx.restore(); }

// kızın gece odası: askıda babasının hırkası için boş bir askı, camda ay
function kizOda(ctx, t, isikA = 0) {
  ctx.drawImage(onbellek('kizOda', 1780, 2600, g => { g.translate(340, 300); g.fillStyle = gradD(g, -300, 1300, [[0, '#33304e'], [0.6, '#4d4257'], [1, '#5e4a50']]); g.fillRect(-340, -300, 1780, 1600); const r = rastgele(5); for (let i = 0; i < 240; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,14,34,0.10)' : 'rgba(200,180,200,0.05)'; g.beginPath(); g.ellipse(-340 + r() * 1780, -300 + r() * 1580, 20 + r() * 70, 8 + r() * 18, r(), 0, 7); g.fill(); }
    g.fillStyle = '#3c2c30'; for (const y of [120, 300]) g.fillRect(-340, y - 240, 1780, 34); g.fillStyle = gradD(g, 1290, 2300, [[0, '#6b4a3c'], [1, '#33222a']]); g.fillRect(-340, 1290, 1780, 1010); g.strokeStyle = 'rgba(24,12,18,0.4)'; g.lineWidth = 5; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(540 + i * 110, 1290); g.lineTo(540 + i * 260, 2300); g.stroke(); } g.fillStyle = '#4a342e'; g.fillRect(-340, 1262, 1780, 34);
    // pencere
    g.fillStyle = '#2a1e24'; g.beginPath(); g.roundRect(96, 520, 330, 440, 14); g.fill(); g.fillStyle = gradD(g, 540, 940, [[0, '#101a3e'], [1, '#3c4a7c']]); g.fillRect(118, 542, 286, 396); g.fillStyle = '#fbf4dc'; g.beginPath(); g.arc(300, 660, 44, 0, 7); g.fill(); hale(g, 300, 660, 170, '#dfe8ff', 0.5); g.strokeStyle = '#4a342e'; g.lineWidth = 16; g.beginPath(); g.moveTo(261, 542); g.lineTo(261, 938); g.moveTo(118, 720); g.lineTo(404, 720); g.stroke(); g.lineWidth = 10; g.strokeRect(118, 542, 286, 396); g.fillStyle = '#5b4038'; g.fillRect(80, 950, 362, 30);
    // askı tahtası
    g.fillStyle = '#6a4a38'; g.strokeStyle = 'rgba(30,16,16,0.6)'; g.lineWidth = 5; g.beginPath(); g.roundRect(560, 640, 400, 36, 10); g.fill(); g.stroke(); for (const x of [620, 760, 900]) { g.beginPath(); g.arc(x, 676, 13, 0, 7); g.fillStyle = '#8a6448'; g.fill(); g.stroke(); }
    // sedir
    g.fillStyle = '#7a4a44'; g.beginPath(); g.roundRect(-340, 1130, 560, 160, 20); g.fill(); g.stroke(); g.fillStyle = '#94604f'; g.beginPath(); g.roundRect(-340, 1100, 566, 60, 24); g.fill(); g.stroke(); g.fillStyle = 'rgba(240,206,150,0.4)'; for (let x = -320; x < 200; x += 60) { g.beginPath(); g.arc(x, 1212, 11, 0, 7); g.fill(); }
  }), -340, -300);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(150,170,240,0.10)'; ctx.beginPath(); ctx.moveTo(118, 542); ctx.lineTo(404, 542); ctx.lineTo(980, 1700); ctx.lineTo(420, 1700); ctx.closePath(); ctx.fill(); hale(ctx, 760, 900, 460, '#ffcf88', 0.18 + 0.5 * isikA); ctx.restore();
}

// ---------------------------------------------------------------- çöl: ışıklı ve gölgeli yüzleri ayrı kum tepeleri, uçsuz ufuk (akşam / gece)
const COL_AKSAM = { gok: [[0, '#3d5a78'], [0.26, '#7d7f94'], [0.46, '#c98f7e'], [0.62, '#eca672'], [0.78, '#f6c27e'], [1, '#fcdc9e']], uzak: ['#d79a78', '#b97763'], T: [['#f0bd84', '#d79a66', '#b3704f', '#8f5443'], ['#f2bf7e', '#d59457', '#a65f3f', '#7f4634'], ['#efb671', '#c98348', '#97543a', '#6c3b2c']], yer: ['#ecb673', '#cf8d4f', '#8f5838'], cizgi: 'rgba(120,62,34,0.22)', isik: 'rgba(255,232,176,0.55)' };
const COL_GECE = { gok: [[0, '#0b1433'], [0.3, '#16244f'], [0.52, '#2c3a6c'], [0.68, '#4f5587'], [0.82, '#7f7598'], [1, '#a88f9f']], uzak: ['#4c5480', '#3a4270'], T: [['#737ba2', '#565f8c', '#3b4270', '#2b315a'], ['#7982a6', '#545d89', '#363d69', '#262c52'], ['#7d86a8', '#525a84', '#323860', '#222748']], yer: ['#7f88a8', '#59628a', '#2e3358'], cizgi: 'rgba(20,26,62,0.26)', isik: 'rgba(214,226,255,0.42)' };
function kumTepe(g, x, y, w, h, yon, C, P) {          // x,y: doruk; yon=1 → gölgeli yüz sağda
  const sil = () => { g.beginPath(); g.moveTo(x - w * 2.6, 2300); g.lineTo(x - w * 2.6, y + h * 2.1); g.quadraticCurveTo(x - w * 1.8, y + h * 1.16, x - w * 1.25, y + h * 1.04); g.bezierCurveTo(x - w * 0.62, y + h * 0.96, x - w * 0.34, y + h * 0.16, x, y); g.bezierCurveTo(x + w * 0.26, y + h * 0.12, x + w * 0.62, y + h * 0.92, x + w * 1.25, y + h * 1.04); g.quadraticCurveTo(x + w * 1.8, y + h * 1.16, x + w * 2.6, y + h * 2.1); g.lineTo(x + w * 2.6, 2300); g.closePath(); };
  sil(); g.fillStyle = gradD(g, y, y + h * 1.7, [[0, C[0]], [1, C[1]]]); g.fill(); g.save(); g.clip();
  const sirt = () => { g.moveTo(x, y - 4); g.bezierCurveTo(x - yon * w * 0.05, y + h * 0.26, x + yon * w * 0.27, y + h * 0.42, x + yon * w * 0.1, y + h * 0.78); g.bezierCurveTo(x - yon * w * 0.1, y + h * 1.14, x + yon * w * 0.3, y + h * 1.4, x + yon * w * 0.12, y + h * 2.3); };
  g.beginPath(); sirt(); g.lineTo(x + yon * w * 2.8, y + h * 2.3); g.lineTo(x + yon * w * 2.8, y - 4); g.closePath(); g.fillStyle = gradD(g, y, y + h * 1.7, [[0, C[2]], [1, C[3]]]); g.fill();
  g.beginPath(); sirt(); g.strokeStyle = P.isik; g.lineWidth = Math.max(3, h * 0.022); g.lineCap = 'round'; g.stroke();
  g.strokeStyle = P.cizgi; g.lineWidth = Math.max(2, h * 0.012); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x - yon * w * (0.1 + 0.05 * i), y + h * (0.1 + i * 0.13)); g.quadraticCurveTo(x - yon * w * (0.34 + 0.07 * i), y + h * (0.24 + i * 0.13), x - yon * w * (0.62 + 0.08 * i), y + h * (0.3 + i * 0.15)); g.stroke(); }
  g.restore();
}
function colYer(g, y, P, tohum = 3) {                 // öndeki düz kum: rüzgâr izleri, çakıl, çöl otu
  g.save(); g.fillStyle = gradD(g, y, y + 860, [[0, P.yer[0]], [0.42, P.yer[1]], [1, P.yer[2]]]); g.beginPath(); g.moveTo(-320, y + 14); g.quadraticCurveTo(120, y - 26, 560, y + 4); g.quadraticCurveTo(1000, y + 30, 1400, y - 10); g.lineTo(1400, 2300); g.lineTo(-320, 2300); g.closePath(); g.fill(); g.clip(); const r = rastgele(tohum); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const v = i / 26, yy = y + 26 + 800 * Math.pow(v, 1.5), h = 5 + 15 * v; g.strokeStyle = i % 2 ? P.cizgi : P.isik; g.globalAlpha = i % 2 ? 1 : 0.55; g.lineWidth = 2.4 + 4 * v; let x = -320 + r() * 160; while (x < 1400) { const L = (120 + r() * 200) * (0.6 + v); g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + L * 0.3, yy - h, x + L * 0.65, yy + h, x + L, yy - h * 0.2); g.stroke(); x += L + 40 + r() * 170; } }
  g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const v = Math.pow(r(), 0.8), x = -280 + r() * 1640, yy = y + 40 + 780 * v, s = 6 + 16 * v; g.fillStyle = P.cizgi; g.beginPath(); g.ellipse(x + s * 0.5, yy + s * 0.35, s * 1.5, s * 0.45, 0, 0, 7); g.fill(); g.fillStyle = P.yer[2]; g.beginPath(); g.ellipse(x, yy, s, s * 0.66, 0, 0, 7); g.fill(); g.fillStyle = P.isik; g.beginPath(); g.ellipse(x - s * 0.3, yy - s * 0.22, s * 0.42, s * 0.22, -0.4, 0, 7); g.fill(); }
  g.restore();
}
const colOt = (g, x, y, s, t, gece = 0) => { g.save(); g.lineCap = 'round'; const r = rastgele(Math.round(x + 1000)); for (let i = 0; i < 13; i++) { const a = -1.1 + 2.2 * (i / 12) + 0.05 * Math.sin(t * 1.6 + i), L = (46 + r() * 52) * s; g.strokeStyle = gece ? ['#3f4a62', '#55617c', '#2f3950'][i % 3] : ['#8b7a42', '#a8924f', '#6d5c34'][i % 3]; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(x + (i - 6) * 3 * s, y); g.quadraticCurveTo(x + Math.sin(a) * L * 0.4, y - Math.cos(a) * L * 0.7, x + Math.sin(a) * L, y - Math.cos(a) * L * 0.86); g.stroke(); } g.restore(); };
function colUfuk(g, P, gece) {                        // gökyüzü + uzak sıradağ + üç kat tepe
  g.fillStyle = gradD(g, -300, 1130, P.gok); g.fillRect(-400, -400, 1900, 2700);
  if (!gece) { hale(g, 250, 960, 560, '#ffe9ae', 0.9); hale(g, 250, 960, 230, '#fffbe6', 0.9); g.fillStyle = '#fffdf0'; g.beginPath(); g.arc(250, 960, 104, 0, 7); g.fill(); for (const [x, y, s, n, a] of [[820, 210, 1.15, 5, 0.5], [120, 380, 1.0, 9, 0.42], [1080, 520, 0.9, 4, 0.5], [520, 610, 0.7, 11, 0.5]]) bulut(g, x, y, s, a, n, '#ffe3bc', '#c98a80'); }
  g.fillStyle = gradD(g, 960, 1140, [[0, P.uzak[0]], [1, P.uzak[1]]]); g.beginPath(); g.moveTo(-400, 1074); for (let x = -400; x <= 1500; x += 36) g.lineTo(x, 1058 - 30 * Math.sin(x * 0.0052 + 1) - 18 * Math.sin(x * 0.013 + 2)); g.lineTo(1500, 2300); g.lineTo(-400, 2300); g.closePath(); g.fill();
  if (!gece) hale(g, 250, 1010, 520, '#ffe6ac', 0.55);
}
function colGenis(g, P, gece) {                       // 1. sahne: Mecnun'un yürüdüğü tepeler (sırt: SIRT)
  colUfuk(g, P, gece); kumTepe(g, 640, 1010, 330, 150, 1, P.T[0], P); kumTepe(g, 1210, 960, 420, 230, 1, P.T[0], P); kumTepe(g, -60, 1080, 380, 170, 1, P.T[1], P);
  g.fillStyle = gradD(g, 1080, 1900, [[0, P.T[1][0]], [0.3, P.yer[0]], [0.62, P.yer[1]], [1, P.yer[2]]]); g.beginPath(); g.moveTo(-400, 2300); for (let x = -400; x <= 1500; x += 20) g.lineTo(x, SIRT(x)); g.lineTo(1500, 2300); g.closePath(); g.fill(); g.save(); g.clip();
  g.beginPath(); g.moveTo(900, SIRT(900)); g.bezierCurveTo(850, 1290, 1080, 1420, 930, 1620); g.bezierCurveTo(840, 1780, 1010, 1960, 900, 2300); g.lineTo(1500, 2300); g.lineTo(1500, 1000); g.closePath(); g.fillStyle = gradD(g, 1080, 2000, [[0, P.T[2][2]], [1, P.T[2][3]]]); g.globalAlpha = 0.82; g.fill(); g.globalAlpha = 1; g.strokeStyle = P.isik; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(900, SIRT(900)); g.bezierCurveTo(850, 1290, 1080, 1420, 930, 1620); g.bezierCurveTo(840, 1780, 1010, 1960, 900, 2300); g.stroke();
  g.strokeStyle = P.cizgi; for (let i = 1; i < 17; i++) { g.lineWidth = 3 + i * 0.3; g.beginPath(); for (let x = -400; x <= 1000; x += 40) { const y = SIRT(x) + i * 40 * (1 + i * 0.045) + 9 * Math.sin(x * 0.021 + i * 1.7); x === -400 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } g.restore();
  g.strokeStyle = P.isik; g.lineWidth = 6; g.beginPath(); for (let x = -400; x <= 1500; x += 20) x === -400 ? g.moveTo(x, SIRT(x)) : g.lineTo(x, SIRT(x) + 1); g.stroke();
}
const SIRT = x => 1330 - 230 * Math.exp(-Math.pow((x - 900) / 400, 2)) + 14 * Math.sin(x * 0.009);
const colKat = (ctx, ad, ciz, n) => { const c = (k, P, gece) => onbellek(ad + k, 1900, 2700, g => { g.translate(400, 400); ciz(g, P, gece); }); if (n < 0.995) ctx.drawImage(c('A', COL_AKSAM, 0), -400, -400); if (n > 0.005) { ctx.save(); ctx.globalAlpha *= n; ctx.drawImage(c('G', COL_GECE, 1), -400, -400); ctx.restore(); } };
function samanyolu(ctx, t, a) {                       // yıldızlar + samanyolu
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(onbellek('samanyolu', 1720, 1300, g => { g.translate(320, 200); g.save(); g.filter = 'blur(34px)'; g.translate(620, 420); g.rotate(-0.74); for (const [w, h, c, q] of [[1100, 150, '#8fa0e0', 0.30], [1000, 90, '#cdbdf0', 0.34], [860, 44, '#fff0dc', 0.34]]) { g.fillStyle = c; g.globalAlpha = q; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); } g.restore(); const r = rastgele(41); for (let i = 0; i < 520; i++) { const u = (r() - 0.5) * 2100, v = (r() + r() + r() - 1.5) * 200, X = 620 + u * Math.cos(-0.74) - v * Math.sin(-0.74), Y = 420 + u * Math.sin(-0.74) + v * Math.cos(-0.74); g.globalAlpha = 0.25 + 0.6 * r(); g.fillStyle = ['#ffffff', '#ffe9c8', '#cfdcff'][i % 3]; g.beginPath(); g.arc(X, Y, 0.8 + r() * 1.5, 0, 7); g.fill(); } }), -320, -200); yildizlar(ctx, t, -320, -200, 1720, 1160, 170, 6, 1); ctx.restore();
}
// kıl çadır: kapısından kandil ışığı sızar
function cadir(g, x, z, s, t, n) {
  g.save(); g.translate(x, z); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; const K1 = n > 0.5 ? '#4b3f57' : '#8a5f45', K2 = n > 0.5 ? '#372f4a' : '#6c4634', C = n > 0.5 ? '#6a5f86' : '#c99a68'; golge(g, 0, 8, 430, 0.4);
  g.strokeStyle = '#5a3d28'; g.lineWidth = 5; for (const [a, b, c, d] of [[-330, -190, -440, 6], [330, -200, 450, 4], [-20, -386, -20, -430]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  const yol = () => { g.beginPath(); g.moveTo(-380, 0); g.lineTo(-330, -196); g.quadraticCurveTo(-190, -230, -20, -396); g.quadraticCurveTo(170, -240, 334, -204); g.lineTo(386, 0); g.closePath(); }; yol(); g.fillStyle = gradD(g, -396, 0, [[0, K1], [1, K2]]); g.fill(); g.strokeStyle = KONTUR; g.lineWidth = 5; g.stroke(); g.save(); yol(); g.clip();
  for (const [a, w] of [[-250, 34], [-130, 26], [130, 26], [250, 34]]) { g.fillStyle = C; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-20 + (a) * 0.1, -400); g.lineTo(a - w, 10); g.lineTo(a + w, 10); g.closePath(); g.fill(); } g.globalAlpha = 1; g.strokeStyle = 'rgba(30,16,14,0.22)'; g.lineWidth = 4; for (const y of [-300, -240, -180, -120, -60]) { g.beginPath(); g.moveTo(-400, y + 46); g.quadraticCurveTo(-20, y - 60, 400, y + 40); g.stroke(); } g.restore();
  g.beginPath(); g.moveTo(-70, 2); g.quadraticCurveTo(-60, -170, -20, -268); g.quadraticCurveTo(38, -168, 62, 2); g.closePath(); g.fillStyle = gradD(g, -268, 0, [[0, '#5a3020'], [0.5, '#c9803c'], [1, '#f2bd66']]); g.fill(); g.strokeStyle = KONTUR; g.lineWidth = 5; g.stroke(); g.fillStyle = K1; g.beginPath(); g.moveTo(-20, -268); g.quadraticCurveTo(-74, -150, -84, 2); g.lineTo(-128, 2); g.quadraticCurveTo(-96, -160, -20, -268); g.closePath(); g.fill(); g.stroke();
  g.globalCompositeOperation = 'screen'; hale(g, 0, -90, 250, '#ffc66a', (0.34 + 0.34 * n) * (0.95 + 0.05 * Math.sin(t * 7))); g.restore();
}
const testi = (g, x, z, s) => { g.save(); g.translate(x, z); g.scale(s, s); golge(g, 0, 2, 66, 0.4); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.fillStyle = gradD(g, -130, 0, [[0, '#d08a58'], [1, '#94543a']]); g.beginPath(); g.moveTo(-20, -128); g.lineTo(20, -128); g.quadraticCurveTo(16, -104, 24, -94); g.bezierCurveTo(62, -72, 56, -10, 26, 0); g.lineTo(-26, 0); g.bezierCurveTo(-56, -10, -62, -72, -24, -94); g.quadraticCurveTo(-16, -104, -20, -128); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(22, -116); g.quadraticCurveTo(66, -112, 40, -66); g.stroke(); g.strokeStyle = '#f0d3a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, -56); g.quadraticCurveTo(0, -44, 44, -56); g.stroke(); g.restore(); };
function namazSabit(g, P, gece) { colUfuk(g, P, gece); kumTepe(g, 980, 960, 420, 230, 1, P.T[0], P); kumTepe(g, 110, 1030, 430, 180, 1, P.T[1], P); colYer(g, 1196, P, 7); }
// namaz yeri: seccade, çadır, hurma, testi
function namazYeri(ctx, t, n = 0, o = {}) {
  colKat(ctx, 'namazYeri', namazSabit, n); samanyolu(ctx, t, n); if (n > 0.3) { ctx.save(); ctx.globalAlpha *= (n - 0.3) / 0.7; hilal(ctx, 250, 330, 62); ctx.restore(); }
  hurma(ctx, 92, 1262, 500, n > 0.5 ? '#3b3f5c' : '#8a5c3c', n > 0.5 ? ['#2f4a58', '#3f5d68', '#263c4c'] : ['#5f7440', '#7b8d4c', '#4b5d36'], 0.03 + 0.008 * Math.sin(t * 0.9), 3); if (!o.cadirsiz) cadir(ctx, 906, 1262, 0.82, t, n); testi(ctx, 246, 1306, 0.72); colOt(ctx, 40, 1420, 1.2, t, n > 0.5); colOt(ctx, 1010, 1470, 1.3, t, n > 0.5);
  seccade(ctx, 540, 1308, 1452, 128, 184);
}

function evPencere(g, [x, y, w, h], gece, r) {
  g.save(); g.lineJoin = 'round'; const yol = q => { g.beginPath(); g.moveTo(x - q, y + h + q); g.lineTo(x - q, y + 70); g.quadraticCurveTo(x + w / 2, y - 56 - q * 1.6, x + w + q, y + 70); g.lineTo(x + w + q, y + h + q); g.closePath(); }; yol(26); g.fillStyle = gece ? '#54382a' : '#8a5c38'; g.fill(); g.strokeStyle = 'rgba(58,32,18,0.8)'; g.lineWidth = 5; g.stroke(); yol(0); g.save(); g.clip();
  if (gece) { g.fillStyle = gradD(g, y - 40, y + h, [[0, '#1b2748'], [1, '#5b5b8e']]); g.fillRect(x - 10, y - 60, w + 20, h + 80); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,248,224,${0.4 + r() * 0.6})`; g.beginPath(); g.arc(x + r() * w, y - 30 + r() * h * 0.7, 1.4 + r() * 2.4, 0, 7); g.fill(); } if (x > 400) hilal(g, x + w * 0.6, y + 130, 40); selvi(g, x + w * 0.2, y + h + 30, 250, '#262b52', 'rgba(130,140,200,0.25)'); selvi(g, x + w * 0.44, y + h + 30, 180, '#2c315c', 'rgba(130,140,200,0.25)'); }
  else { g.fillStyle = gradD(g, y - 40, y + h, [[0, '#a9cdd2'], [0.6, '#f3ecc6'], [1, '#cfd59a']]); g.fillRect(x - 10, y - 60, w + 20, h + 80); g.fillStyle = '#a9ba78'; g.beginPath(); g.ellipse(x + w / 2, y + h + 40, w, 150, 0, 0, 7); g.fill(); cicekAgaci(g, x + (x > 400 ? 60 : 190), y + h + 60, 0.62, x, ['#f7d3d0', '#fbe9e2', '#f0b4b4', '#fff6ee']); }
  g.restore(); yol(0); g.strokeStyle = 'rgba(58,32,18,0.8)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = gece ? '#54382a' : '#8a5c38'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + w / 2, y - 14); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + 190); g.lineTo(x + w, y + 190); g.stroke();
  // işlemeli tül perde
  for (const s of [-1, 1]) { const X = s < 0 ? x : x + w; g.fillStyle = gece ? 'rgba(188,190,220,0.62)' : 'rgba(255,250,236,0.80)'; g.strokeStyle = 'rgba(120,90,60,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, y + 20); g.lineTo(X - s * 92, y + 6); g.quadraticCurveTo(X - s * 76, y + h * 0.42, X - s * 22, y + h * 0.60); g.quadraticCurveTo(X - s * 40, y + h * 0.8, X - s * 52, y + h); g.lineTo(X, y + h); g.closePath(); g.fill(); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(X - s * i * 22, y + 14); g.quadraticCurveTo(X - s * i * 18, y + h * 0.4, X - s * i * 5, y + h * 0.6); g.stroke(); } g.fillStyle = '#b5603c'; g.fillRect(Math.min(X, X - s * 28), y + h * 0.58, 28, 13); }
  g.fillStyle = gece ? '#6a4a34' : '#a87548'; g.fillRect(x - 40, y + h + 20, w + 80, 22); g.strokeRect(x - 40, y + h + 20, w + 80, 22); g.restore();
}
function evSabit(g, gece) {
  const r = rastgele(71); g.fillStyle = gradD(g, 100, 1340, gece ? [[0, '#6d5a5e'], [1, '#8a705f']] : [[0, '#e9d6b2'], [1, '#f6e8ca']]); g.fillRect(-320, -200, 1720, 1600); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(130,92,54,0.05)' : 'rgba(255,250,230,0.08)'; g.beginPath(); g.ellipse(-320 + r() * 1720, 150 + r() * 1100, 60 + r() * 130, 30 + r() * 60, 0, 0, 7); g.fill(); }
  // ahşap tavan
  g.fillStyle = gradD(g, -200, 150, gece ? [[0, '#33221a'], [1, '#54392a']] : [[0, '#6d4527'], [1, '#94633c']]); g.fillRect(-320, -200, 1720, 350); g.strokeStyle = 'rgba(40,22,12,0.4)'; g.lineWidth = 4; for (let i = -16; i < 17; i++) { g.beginPath(); g.moveTo(540 + i * 74, 150); g.lineTo(540 + i * 104, -200); g.stroke(); } g.fillStyle = gece ? '#5e4030' : '#a26d42'; g.fillRect(-320, 130, 1720, 44); g.strokeStyle = 'rgba(58,32,18,0.7)'; g.lineWidth = 5; g.strokeRect(-330, 130, 1740, 44); for (let i = 0; i < 23; i++) { g.fillStyle = i % 2 ? '#c79c50' : '#b5603c'; yildiz8(g, -290 + i * 74, 152, 13, gece ? '#a07c44' : '#d8a845', gece ? '#6b3f2c' : '#9c4a34'); }
  // terek: bakırlar
  g.fillStyle = gece ? '#5e4030' : '#a26d42'; g.fillRect(-320, 336, 1720, 18); g.strokeRect(-330, 336, 1740, 18); for (let i = 0; i < 15; i++) { const x = -260 + i * 112 + r() * 16; if (i % 3 === 0) tepsi2(g, x, 300, 44, gece); else guvec(g, x, 336, 0.72 + r() * 0.16, [0, 1, 3][i % 3], BKR[i % BKR.length]); } g.save(); if (gece) { g.fillStyle = 'rgba(36,32,66,0.42)'; g.fillRect(-320, 176, 1720, 162); } g.restore();
  evPencere(g, PEN[0], gece, r); evPencere(g, PEN[1], gece, r);
  // iki pencere arasında: hat değil, çiçek işlemeli yuvarlak levha ve kandil nişi
  g.strokeStyle = 'rgba(58,32,18,0.7)'; g.lineWidth = 5; g.fillStyle = gece ? '#5b4438' : '#caa470'; g.beginPath(); g.moveTo(466, 900); g.lineTo(466, 720); g.quadraticCurveTo(524, 620, 582, 720); g.lineTo(582, 900); g.closePath(); g.fill(); g.stroke(); testi(g, 524, 898, 0.72, '#c07a4c'); g.save(); g.translate(524, 540); g.fillStyle = '#2f5f6a'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d8b25a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 49, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); hatayi(g, 0, -27, 0.42, '#f6e3b4', '#c8574a'); g.restore(); } g.restore();
  // zemin
  g.fillStyle = gradD(g, 1330, 2150, gece ? [[0, '#4e382e'], [1, '#6a4c38']] : [[0, '#a87850'], [1, '#c89a6a']]); g.fillRect(-320, 1330, 1720, 900); g.strokeStyle = 'rgba(58,32,18,0.3)'; g.lineWidth = 4; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(540 + i * 74, 1334); g.lineTo(540 + i * 150, 2150); g.stroke(); }
  // sedir: minderler, yastıklar, işlemeli örtü
  g.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const x = -300 + i * 292; g.strokeStyle = 'rgba(58,28,20,0.75)'; g.lineWidth = 5; g.fillStyle = ['#8e3f45', '#33606a', '#a8783a'][i % 3]; g.beginPath(); g.roundRect(x, 962, 268, 190, 34); g.fill(); g.stroke(); g.strokeStyle = '#e4c98c'; g.lineWidth = 5; g.beginPath(); g.roundRect(x + 20, 982, 228, 150, 22); g.stroke(); hatayi(g, x + 134, 1056, 1.05, '#f1dfae', '#e4c98c'); for (const [a, b] of [[46, 1008], [222, 1008], [46, 1108], [222, 1108]]) hatayi(g, x + a, b, 0.34, '#f1dfae', '#e4c98c'); }
  g.strokeStyle = 'rgba(58,28,20,0.75)'; g.lineWidth = 5; g.fillStyle = gradD(g, 1130, 1210, [[0, '#c9685a'], [1, '#9c4540']]); g.beginPath(); g.roundRect(-330, 1132, 1740, 80, 14); g.fill(); g.stroke(); g.fillStyle = '#f0e2c2'; g.beginPath(); g.moveTo(-330, 1206); g.lineTo(1410, 1206); g.lineTo(1410, 1330); for (let x = 1410; x > -330; x -= 58) g.quadraticCurveTo(x - 29, 1364, x - 58, 1330); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b5534a'; g.fillRect(-330, 1218, 1740, 8); g.fillRect(-330, 1304, 1740, 7); for (let i = 0; i < 23; i++) { const x = -296 + i * 76; if (i % 2) hatayi(g, x, 1264, 0.72, '#b5534a', '#33606a'); else { g.fillStyle = '#33606a'; g.beginPath(); g.moveTo(x, 1238); g.lineTo(x + 15, 1264); g.lineTo(x, 1290); g.lineTo(x - 15, 1264); g.closePath(); g.fill(); } }
  if (gece) { g.fillStyle = 'rgba(38,30,72,0.36)'; g.fillRect(-320, 940, 1720, 420); } haliCiz(g, 40, 1040, 1384, 1840, 120); if (gece) { g.fillStyle = 'rgba(38,30,72,0.32)'; g.fillRect(-320, 1370, 1720, 800); }
}
function evOda(ctx, t, gece = 0) {
  ctx.drawImage(onbellek('evOda' + gece, 1720, 2350, g => { g.translate(320, 200); evSabit(g, gece); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen';
  if (gece) { hale(ctx, 524, 870, 520 + 14 * Math.sin(t * 7), '#ffa648', 0.42); ctx.globalAlpha = 0.24; ctx.fillStyle = '#9db2ee'; ctx.filter = 'blur(20px)'; ctx.beginPath(); ctx.moveTo(712, 470); ctx.lineTo(940, 470); ctx.lineTo(800, 1700); ctx.lineTo(420, 1700); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  else for (const [x, y, w, h] of PEN) { ctx.globalAlpha = 0.22 + 0.03 * Math.sin(t * 0.9 + x); ctx.fillStyle = '#fff1c4'; ctx.filter = 'blur(22px)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 90, 1750); ctx.lineTo(x - 260, 1750); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  ctx.restore(); if (gece) kandilMasa(ctx, 524, 806, 0.62, t);
}
// cami silueti: ana kubbe, yarım kubbeler, revak, kalem minareler (genel bir selatin camisi, belirli bir yapı değil)
function cami(g, x, y, s, renk, minare = 2, isik = null) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = renk;
  const kubbe = (cx, cy, r, yr = 1) => { g.beginPath(); g.ellipse(cx, cy, r, r * yr, 0, Math.PI, 0); g.fill(); g.fillRect(cx - 0.015, cy - r * yr - 0.16 * r - 0.05, 0.03, 0.2 * r + 0.05); g.beginPath(); g.arc(cx, cy - r * yr - 0.06 * r, 0.035, 0, 7); g.fill(); };
  g.fillRect(-1.55, -0.75, 3.1, 0.76); g.fillRect(-1.05, -1.12, 2.1, 0.5); g.fillRect(-0.72, -1.5, 1.44, 0.5);
  kubbe(0, -1.48, 0.7, 0.92); kubbe(-0.82, -1.1, 0.42, 0.8); kubbe(0.82, -1.1, 0.42, 0.8); kubbe(-1.32, -0.74, 0.24, 0.85); kubbe(1.32, -0.74, 0.24, 0.85);
  for (const [cx, cy] of [[-0.78, -1.5], [0.78, -1.5]]) { g.fillRect(cx - 0.06, cy - 0.12, 0.12, 0.5); g.beginPath(); g.moveTo(cx - 0.07, cy - 0.1); g.lineTo(cx, cy - 0.3); g.lineTo(cx + 0.07, cy - 0.1); g.fill(); }
  const mx = minare === 4 ? [-1.95, -1.6, 1.6, 1.95] : [-1.78, 1.78];
  mx.forEach((m, i) => { const h = minare === 4 && (i === 1 || i === 2) ? 2.7 : 3.15, w = 0.075;
    g.fillRect(m - w, -h, w * 2, h); g.fillRect(m - w * 1.7, -h * 0.62, w * 3.4, 0.07); g.fillRect(m - w * 1.5, -h * 0.8, w * 3, 0.06);
    g.beginPath(); g.moveTo(m - w * 1.25, -h); g.lineTo(m, -h - 0.62); g.lineTo(m + w * 1.25, -h); g.closePath(); g.fill(); });
  if (isik) { g.fillStyle = isik; for (let k = -4; k <= 4; k++) { g.beginPath(); g.roundRect(k * 0.3 - 0.045, -0.5, 0.09, 0.24, [0.045, 0.045, 0, 0]); g.fill(); } for (let k = -2; k <= 2; k++) { g.beginPath(); g.roundRect(k * 0.24 - 0.035, -1.36, 0.07, 0.17, [0.035, 0.035, 0, 0]); g.fill(); } }
  g.restore();
}
// eski ahşap ev (cumbalı): renk + pencere + kiremit çatı
function ahsapEv(g, x, y, w, h, renk, cati, o = {}) {
  const k = o.kontur || 'rgba(60,40,26,0.55)', lw = o.lw || 3; g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = k;
  g.fillStyle = renk; g.beginPath(); g.rect(x, y - h, w, h); g.fill(); g.stroke();
  g.fillStyle = 'rgba(40,24,14,0.10)'; for (let j = 1; j < h / 16; j++) g.fillRect(x, y - h + j * 16, w, 2);        // ahşap kaplama
  // cumba
  const cx = x + w * 0.2, cw = w * 0.6, cy = y - h * 0.82, ch = h * 0.42;
  g.fillStyle = 'rgba(40,24,14,0.22)'; g.fillRect(cx - 4, cy + ch, cw + 8, 14);
  g.fillStyle = renk; g.beginPath(); g.rect(cx - 8, cy, cw + 16, ch); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(cx - 8, cy, cw + 16, ch);
  g.beginPath(); g.moveTo(cx - 4, cy + ch); g.lineTo(cx + 14, cy + ch + 26); g.moveTo(cx + cw + 4, cy + ch); g.lineTo(cx + cw - 14, cy + ch + 26); g.stroke();
  const pn = (px, py, pw, ph) => { g.fillStyle = o.pencere || '#5b4a3c'; g.beginPath(); g.rect(px, py, pw, ph); g.fill(); g.strokeStyle = 'rgba(246,232,204,0.85)'; g.lineWidth = lw * 1.5; g.stroke(); g.lineWidth = lw * 0.7; g.beginPath(); g.moveTo(px + pw / 2, py); g.lineTo(px + pw / 2, py + ph); g.moveTo(px, py + ph * 0.42); g.lineTo(px + pw, py + ph * 0.42); g.stroke(); g.strokeStyle = k; g.lineWidth = lw; };
  const pw = cw / 3.9; for (let i = 0; i < 3; i++) pn(cx + pw * 0.25 + i * pw * 1.24, cy + ch * 0.16, pw, ch * 0.68);
  g.fillStyle = o.kapi || '#6a4630'; g.beginPath(); g.rect(x + w * 0.4, y - h * 0.3, w * 0.2, h * 0.3); g.fill(); g.stroke();
  pn(x + w * 0.1, y - h * 0.28, w * 0.16, h * 0.17); pn(x + w * 0.74, y - h * 0.28, w * 0.16, h * 0.17);
  g.fillStyle = cati; g.beginPath(); g.moveTo(x - w * 0.09, y - h); g.lineTo(x + w * 0.16, y - h - h * 0.2); g.lineTo(x + w * 0.84, y - h - h * 0.2); g.lineTo(x + w * 1.09, y - h); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(40,20,10,0.22)'; g.lineWidth = 2; for (let i = 1; i < 14; i++) { const u = i / 14; g.beginPath(); g.moveTo(x + w * (0.16 + 0.68 * u), y - h - h * 0.2); g.lineTo(x - w * 0.09 + w * 1.18 * u, y - h); g.stroke(); }
}
// ulu çınar: açık benekli kalın gövde, kökler, kollar, yaprak kümeleri. (x, y) = dip ortası, s ölçek
function cinarGovde(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const yol = () => { g.beginPath(); g.moveTo(-190, 12); g.quadraticCurveTo(-120, -10, -104, -110); g.quadraticCurveTo(-88, -300, -112, -470); g.quadraticCurveTo(-170, -600, -330, -720); g.lineTo(-300, -752); g.quadraticCurveTo(-150, -670, -66, -590); g.quadraticCurveTo(-60, -720, -110, -900); g.lineTo(-58, -910); g.quadraticCurveTo(-6, -760, 6, -640); g.quadraticCurveTo(50, -740, 150, -850); g.lineTo(190, -820); g.quadraticCurveTo(110, -700, 82, -570); g.quadraticCurveTo(180, -620, 320, -650); g.lineTo(330, -608); g.quadraticCurveTo(170, -560, 108, -440); g.quadraticCurveTo(84, -280, 106, -120); g.quadraticCurveTo(124, -14, 210, 12); g.quadraticCurveTo(110, 2, 60, 20); g.quadraticCurveTo(0, 0, -60, 20); g.quadraticCurveTo(-110, 0, -190, 12); g.closePath(); };
  yol(); const gr = g.createLinearGradient(-120, 0, 130, 0); gr.addColorStop(0, '#6f5a42'); gr.addColorStop(0.4, '#a08864'); gr.addColorStop(0.72, '#c4ab82'); gr.addColorStop(1, '#8a7252'); g.fillStyle = gr; g.fill();
  g.save(); yol(); g.clip(); const r = rastgele(33);
  for (let i = 0; i < 95; i++) { g.fillStyle = ['rgba(226,208,168,0.55)', 'rgba(104,84,58,0.45)', 'rgba(150,140,96,0.45)'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(-120 + r() * 240, -r() * 900, 10 + r() * 20, 16 + r() * 34, (r() - 0.5) * 0.7, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(50,32,20,0.28)'; g.beginPath(); g.moveTo(-200, 30); g.lineTo(-60, 30); g.quadraticCurveTo(-52, -300, -90, -620); g.lineTo(-340, -760); g.closePath(); g.fill(); g.restore();
  g.strokeStyle = 'rgba(58,40,26,0.75)'; g.lineWidth = 5; g.lineJoin = 'round'; yol(); g.stroke(); g.restore();
}
function cinarTac(g, x, y, s, tohum = 5, n = 1) {
  const r = rastgele(tohum), K = [[-330, -800, 230, 150], [0, -960, 300, 190], [300, -820, 260, 160], [-160, -1080, 260, 150], [200, -1090, 250, 150], [-470, -640, 170, 100], [460, -640, 180, 105], [-20, -760, 210, 90]];
  for (const [kx, ky, rx, ry] of K) { g.fillStyle = 'rgba(74,78,38,0.9)'; g.beginPath(); g.ellipse(x + kx * s, y + ky * s, rx * s * 0.86, ry * s * 0.82, 0, 0, 7); g.fill(); }
  for (const [kx, ky, rx, ry] of K) yaprakKumesi(g, x + kx * s, y + ky * s, rx * s, ry * s, 420 * n, r, 15 * s);
}
function kemer(g, x, y0, y1, w, q = 0) { const a = w / 2 + q, d = y0 - q; g.beginPath(); g.moveTo(x - a, y1); g.lineTo(x - a, d + a * 1.1); g.quadraticCurveTo(x - a * 0.92, d + a * 0.34, x, d); g.quadraticCurveTo(x + a * 0.92, d + a * 0.34, x + a, d + a * 1.1); g.lineTo(x + a, y1); g.closePath(); }
// ---------------------------------------------------------------- bakırcı atölyesi (ustanın dükkânı): raflar, ocak, sokağa açılan kapı
const BKR = ['#c9713c', '#b8602f', '#d98a4e', '#a8522a'];
function guvec(g, x, y, s, tip, ren = BKR[0]) {   // bakır kap: 0 ibrik, 1 tencere, 2 sini, 3 güğüm
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = 'rgba(66,30,14,0.8)'; g.lineWidth = 4; const q = g.createLinearGradient(-60, 0, 60, 0); q.addColorStop(0, hexKar(ren, '#ffd9a0', 0.35)); q.addColorStop(0.35, hexKar(ren, '#ffe6b8', 0.6)); q.addColorStop(0.6, ren); q.addColorStop(1, hexKar(ren, '#4a2010', 0.45)); g.fillStyle = q;
  if (tip === 2) { g.beginPath(); g.ellipse(0, -62, 60, 62, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,40,18,0.5)'; g.lineWidth = 2.5; for (const r of [48, 30, 14]) { g.beginPath(); g.ellipse(0, -62, r, r * 1.03, 0, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { g.save(); g.translate(0, -62); g.rotate(i * Math.PI / 6); g.beginPath(); g.ellipse(0, -39, 5, 8, 0, 0, 7); g.stroke(); g.restore(); } }
  else if (tip === 1) { g.beginPath(); g.moveTo(-54, -70); g.lineTo(54, -70); g.quadraticCurveTo(58, -4, 34, 0); g.lineTo(-34, 0); g.quadraticCurveTo(-58, -4, -54, -70); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -72, 56, 12, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-34, -78); g.quadraticCurveTo(0, -112, 34, -78); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -100, 7, 0, 7); g.fill(); g.stroke(); }
  else { const k = tip === 3 ? 1.12 : 1; g.beginPath(); g.moveTo(-14, -128 * k); g.lineTo(14, -128 * k); g.lineTo(12, -96 * k); g.bezierCurveTo(62, -76, 56, -10, 28, 0); g.lineTo(-28, 0); g.bezierCurveTo(-56, -10, -62, -76, -12, -96 * k); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -130 * k, 18, 6, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(14, -120 * k); g.bezierCurveTo(62, -124 * k, 60, -72, 46, -52); g.stroke(); if (!tip) { g.lineWidth = 4; g.beginPath(); g.moveTo(-46, -46); g.quadraticCurveTo(-78, -62, -76, -108); g.lineTo(-66, -106); g.quadraticCurveTo(-62, -80, -42, -70); g.closePath(); g.fill(); g.stroke(); } }
  g.restore();
}
// eski ev: halı, sedir, terek (gündüz ve gece)
const EVPEN = [[96, 440, 250, 470], [700, 440, 250, 470]];
function evPencereS(g, [x, y, w, h], gece, r) {
  g.save(); g.lineJoin = 'round'; const yol = q => { g.beginPath(); g.moveTo(x - q, y + h + q); g.lineTo(x - q, y + 70); g.quadraticCurveTo(x + w / 2, y - 56 - q * 1.6, x + w + q, y + 70); g.lineTo(x + w + q, y + h + q); g.closePath(); }; yol(26); g.fillStyle = gece ? '#54382a' : '#8a5c38'; g.fill(); g.strokeStyle = 'rgba(58,32,18,0.8)'; g.lineWidth = 5; g.stroke(); yol(0); g.save(); g.clip();
  if (gece) { g.fillStyle = gradD(g, y - 40, y + h, [[0, '#1b2748'], [1, '#5b5b8e']]); g.fillRect(x - 10, y - 60, w + 20, h + 80); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,248,224,${0.4 + r() * 0.6})`; g.beginPath(); g.arc(x + r() * w, y - 30 + r() * h * 0.7, 1.4 + r() * 2.4, 0, 7); g.fill(); } if (x > 400) hilal(g, x + w * 0.6, y + 130, 40); selvi(g, x + w * 0.2, y + h + 30, 250, '#262b52', 'rgba(130,140,200,0.25)'); selvi(g, x + w * 0.44, y + h + 30, 180, '#2c315c', 'rgba(130,140,200,0.25)'); }
  else { g.fillStyle = gradD(g, y - 40, y + h, [[0, '#a9cdd2'], [0.6, '#f3ecc6'], [1, '#cfd59a']]); g.fillRect(x - 10, y - 60, w + 20, h + 80); g.fillStyle = '#a9ba78'; g.beginPath(); g.ellipse(x + w / 2, y + h + 40, w, 150, 0, 0, 7); g.fill(); cicekAgaci(g, x + (x > 400 ? 60 : 190), y + h + 60, 0.62, x, ['#f7d3d0', '#fbe9e2', '#f0b4b4', '#fff6ee']); }
  g.restore(); yol(0); g.strokeStyle = 'rgba(58,32,18,0.8)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = gece ? '#54382a' : '#8a5c38'; g.lineWidth = 12; g.beginPath(); g.moveTo(x + w / 2, y - 14); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + 190); g.lineTo(x + w, y + 190); g.stroke();
  // işlemeli tül perde
  for (const s of [-1, 1]) { const X = s < 0 ? x : x + w; g.fillStyle = gece ? 'rgba(188,190,220,0.62)' : 'rgba(255,250,236,0.80)'; g.strokeStyle = 'rgba(120,90,60,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, y + 20); g.lineTo(X - s * 92, y + 6); g.quadraticCurveTo(X - s * 76, y + h * 0.42, X - s * 22, y + h * 0.60); g.quadraticCurveTo(X - s * 40, y + h * 0.8, X - s * 52, y + h); g.lineTo(X, y + h); g.closePath(); g.fill(); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(X - s * i * 22, y + 14); g.quadraticCurveTo(X - s * i * 18, y + h * 0.4, X - s * i * 5, y + h * 0.6); g.stroke(); } g.fillStyle = '#b5603c'; g.fillRect(Math.min(X, X - s * 28), y + h * 0.58, 28, 13); }
  g.fillStyle = gece ? '#6a4a34' : '#a87548'; g.fillRect(x - 40, y + h + 20, w + 80, 22); g.strokeRect(x - 40, y + h + 20, w + 80, 22); g.restore();
}
function evSabitS(g, gece) {
  const r = rastgele(71); g.fillStyle = gradD(g, 100, 1340, gece ? [[0, '#6d5a5e'], [1, '#8a705f']] : [[0, '#e9d6b2'], [1, '#f6e8ca']]); g.fillRect(-320, -200, 1720, 1600); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(130,92,54,0.05)' : 'rgba(255,250,230,0.08)'; g.beginPath(); g.ellipse(-320 + r() * 1720, 150 + r() * 1100, 60 + r() * 130, 30 + r() * 60, 0, 0, 7); g.fill(); }
  // ahşap tavan
  g.fillStyle = gradD(g, -200, 150, gece ? [[0, '#33221a'], [1, '#54392a']] : [[0, '#6d4527'], [1, '#94633c']]); g.fillRect(-320, -200, 1720, 350); g.strokeStyle = 'rgba(40,22,12,0.4)'; g.lineWidth = 4; for (let i = -16; i < 17; i++) { g.beginPath(); g.moveTo(540 + i * 74, 150); g.lineTo(540 + i * 104, -200); g.stroke(); } g.fillStyle = gece ? '#5e4030' : '#a26d42'; g.fillRect(-320, 130, 1720, 44); g.strokeStyle = 'rgba(58,32,18,0.7)'; g.lineWidth = 5; g.strokeRect(-330, 130, 1740, 44); for (let i = 0; i < 23; i++) { g.fillStyle = i % 2 ? '#c79c50' : '#b5603c'; yildiz8(g, -290 + i * 74, 152, 13, gece ? '#a07c44' : '#d8a845', gece ? '#6b3f2c' : '#9c4a34'); }
  // terek: bakırlar
  g.fillStyle = gece ? '#5e4030' : '#a26d42'; g.fillRect(-320, 336, 1720, 18); g.strokeRect(-330, 336, 1740, 18); for (let i = 0; i < 15; i++) { const x = -260 + i * 112 + r() * 16; if (i % 3 === 0) tepsi2(g, x, 300, 44, gece); else guvec(g, x, 336, 0.72 + r() * 0.16, [0, 1, 3][i % 3], BKR[i % BKR.length]); } g.save(); if (gece) { g.fillStyle = 'rgba(36,32,66,0.42)'; g.fillRect(-320, 176, 1720, 162); } g.restore();
  evPencereS(g, EVPEN[0], gece, r); evPencereS(g, EVPEN[1], gece, r);
  // iki pencere arasında: hat değil, çiçek işlemeli yuvarlak levha ve kandil nişi
  g.strokeStyle = 'rgba(58,32,18,0.7)'; g.lineWidth = 5; g.fillStyle = gece ? '#5b4438' : '#caa470'; g.beginPath(); g.moveTo(466, 900); g.lineTo(466, 720); g.quadraticCurveTo(524, 620, 582, 720); g.lineTo(582, 900); g.closePath(); g.fill(); g.stroke(); testi(g, 524, 898, 0.72, '#c07a4c'); g.save(); g.translate(524, 540); g.fillStyle = '#2f5f6a'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d8b25a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 49, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); hatayi(g, 0, -27, 0.42, '#f6e3b4', '#c8574a'); g.restore(); } g.restore();
  // zemin
  g.fillStyle = gradD(g, 1330, 2150, gece ? [[0, '#4e382e'], [1, '#6a4c38']] : [[0, '#a87850'], [1, '#c89a6a']]); g.fillRect(-320, 1330, 1720, 900); g.strokeStyle = 'rgba(58,32,18,0.3)'; g.lineWidth = 4; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(540 + i * 74, 1334); g.lineTo(540 + i * 150, 2150); g.stroke(); }
  // sedir: minderler, yastıklar, işlemeli örtü
  g.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const x = -300 + i * 292; g.strokeStyle = 'rgba(58,28,20,0.75)'; g.lineWidth = 5; g.fillStyle = ['#8e3f45', '#33606a', '#a8783a'][i % 3]; g.beginPath(); g.roundRect(x, 962, 268, 190, 34); g.fill(); g.stroke(); g.strokeStyle = '#e4c98c'; g.lineWidth = 5; g.beginPath(); g.roundRect(x + 20, 982, 228, 150, 22); g.stroke(); hatayi(g, x + 134, 1056, 1.05, '#f1dfae', '#e4c98c'); for (const [a, b] of [[46, 1008], [222, 1008], [46, 1108], [222, 1108]]) hatayi(g, x + a, b, 0.34, '#f1dfae', '#e4c98c'); }
  g.strokeStyle = 'rgba(58,28,20,0.75)'; g.lineWidth = 5; g.fillStyle = gradD(g, 1130, 1210, [[0, '#c9685a'], [1, '#9c4540']]); g.beginPath(); g.roundRect(-330, 1132, 1740, 80, 14); g.fill(); g.stroke(); g.fillStyle = '#f0e2c2'; g.beginPath(); g.moveTo(-330, 1206); g.lineTo(1410, 1206); g.lineTo(1410, 1330); for (let x = 1410; x > -330; x -= 58) g.quadraticCurveTo(x - 29, 1364, x - 58, 1330); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#b5534a'; g.fillRect(-330, 1218, 1740, 8); g.fillRect(-330, 1304, 1740, 7); for (let i = 0; i < 23; i++) { const x = -296 + i * 76; if (i % 2) hatayi(g, x, 1264, 0.72, '#b5534a', '#33606a'); else { g.fillStyle = '#33606a'; g.beginPath(); g.moveTo(x, 1238); g.lineTo(x + 15, 1264); g.lineTo(x, 1290); g.lineTo(x - 15, 1264); g.closePath(); g.fill(); } }
  if (gece) { g.fillStyle = 'rgba(38,30,72,0.36)'; g.fillRect(-320, 940, 1720, 420); } haliCiz(g, 40, 1040, 1384, 1840, 120); if (gece) { g.fillStyle = 'rgba(38,30,72,0.32)'; g.fillRect(-320, 1370, 1720, 800); }
}
function tepsi2(g, x, y, r, gece) { g.save(); g.translate(x, y); g.strokeStyle = 'rgba(66,30,14,0.8)'; g.lineWidth = 4; const q = g.createRadialGradient(-r * 0.3, -r * 0.4, 4, 0, 0, r); q.addColorStop(0, '#f6cf98'); q.addColorStop(1, '#ab6634'); g.fillStyle = q; g.beginPath(); g.arc(0, -6, r, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2.5; for (const k of [0.76, 0.42]) { g.beginPath(); g.arc(0, -6, r * k, 0, 7); g.stroke(); } g.restore(); }
function evOdaS(ctx, t, gece = 0) {
  ctx.drawImage(onbellek('evOda' + gece, 1720, 2350, g => { g.translate(320, 200); evSabitS(g, gece); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen';
  if (gece) { hale(ctx, 524, 870, 520 + 14 * Math.sin(t * 7), '#ffa648', 0.42); ctx.globalAlpha = 0.24; ctx.fillStyle = '#9db2ee'; ctx.filter = 'blur(20px)'; ctx.beginPath(); ctx.moveTo(712, 470); ctx.lineTo(940, 470); ctx.lineTo(800, 1700); ctx.lineTo(420, 1700); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  else for (const [x, y, w, h] of EVPEN) { ctx.globalAlpha = 0.22 + 0.03 * Math.sin(t * 0.9 + x); ctx.fillStyle = '#fff1c4'; ctx.filter = 'blur(22px)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 90, 1750); ctx.lineTo(x - 260, 1750); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  ctx.restore(); if (gece) kandilMasa(ctx, 524, 806, 0.62, t);
}

