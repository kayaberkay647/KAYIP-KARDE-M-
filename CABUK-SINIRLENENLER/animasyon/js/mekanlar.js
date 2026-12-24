// ÇABUK SİNİRLENENLER — tarihî mekânlar: bakırcı atölyesi, eski çarşı (gündüz ve akşam), gönül bahçesi, gün batımında çarşının damları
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
// ---------------------------------------------------------------- eski çarşı sokağı
function carsiSabit(g) {                      // x: −400..3400
  const r = rastgele(8); g.fillStyle = gradD(g, -200, 900, [[0, '#93b0b2'], [0.5, '#dccfa8'], [1, '#f6d9a0']]); g.fillRect(-400, -200, 3800, 1700); for (const x of [200, 1100, 2100, 3000]) { hale(g, x, 300, 640, '#fff0c4', 0.55); bulut(g, x + 160, 130, 0.8, 0.7, x % 5 + 1); }
  for (const x of [640, 1980, 3080]) minareCiz(g, x, 560, 520, VAKIT.gun); for (let i = 0; i < 9; i++) dukkanCephe(g, -400 + i * 460 + (i % 3 - 1) * 6, i, r);
  g.fillStyle = gradD(g, 1296, 2150, [[0, '#c9ab7a'], [1, '#d9bf90']]); g.fillRect(-400, 1312, 3800, 900); tasDoseme(g, -420, 3420, 1316, 2150, ['#d3b888', '#c8ab7a', '#dac294', '#bfa070'], 'rgba(96,66,38,0.28)', 31, 24, 10);
  { const c = document.createElement('canvas'); c.width = 950; c.height = 210; const q = c.getContext('2d'); q.scale(0.25, 0.25); q.translate(400, -1310); for (let i = 0; i < 180; i++) { q.fillStyle = r() < 0.5 ? 'rgba(92,60,34,0.17)' : 'rgba(255,240,200,0.32)'; q.beginPath(); q.ellipse(-400 + r() * 3800, 1330 + r() * 780, 50 + r() * 100, 9 + r() * 18, 0, 0, 7); q.fill(); } const d = document.createElement('canvas'); d.width = 950; d.height = 210; const e = d.getContext('2d'); e.filter = 'blur(3.3px)'; e.drawImage(c, 0, 0); g.drawImage(d, -400, 1310, 3800, 840); }      // benekli yumuşak ışık (küçük tuvalde bir kez bulanıklaştırılır)
}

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
// ulu çınar: açık benekli kalın gövde, kökler, kollar, yaprak kümeleri. (x, y) = dip ortası, s ölçek
function huzme(ctx, t, a = 1, x0 = 1000, renk = '#ffe9b4') {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  [[0, 150, 0.20], [-210, 90, 0.13], [170, 120, 0.12], [-400, 130, 0.10]].forEach(([dx, w, al], i) => { const k = a * al * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 1.7));
    ctx.save(); ctx.translate(x0 + dx, -120); ctx.rotate(0.42); const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, rgba(renk, 0)); g.addColorStop(0.5, rgba(renk, k)); g.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = g; ctx.fillRect(-w / 2, 0, w, 1900);
    ctx.restore(); }); ctx.restore();
}
function havadaToz(ctx, t, n = 34, a = 0.7, renk = '#fff1cc') {
  const r = rastgele(9); for (let k = 0; k < n; k++) { const bx = r() * W, by = r() * H, hz = 0.3 + r() * 0.5, ph = r() * 6.28, s = 1.8 + r() * 3.6, x = (bx + 34 * Math.sin(t * hz + ph) + t * 10) % W, y = (by - t * (8 + 14 * r()) + H * 4) % H;
    ctx.fillStyle = rgba(renk, a * (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.2 + ph)))); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
}
function yildizlar(ctx, t, x0, y0, w, h, n, tohum = 6, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 1 + r() * 2.6, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28))); ctx.fillStyle = `rgba(255,248,224,${al})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); if (s > 3.1) { ctx.strokeStyle = `rgba(255,248,224,${al * 0.5})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - s * 3, y); ctx.lineTo(x + s * 3, y); ctx.moveTo(x, y - s * 3); ctx.lineTo(x, y + s * 3); ctx.stroke(); } } }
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
function hatayi(g, x, y, s, r1, r2) { g.save(); g.translate(x, y); g.scale(s, s); for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillStyle = r1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-9, -8, -8, -20, 0, -25); g.bezierCurveTo(8, -20, 9, -8, 0, 0); g.fill(); g.fillStyle = r2; g.beginPath(); g.ellipse(0, -14, 2.6, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f3dc9a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); }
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
// ---------------------------------------------------------------- 4) eski çarşı: 3800 birimlik sokak (yana kayan kamera)
const KUMAS = ['#a8453a', '#2f6f73', '#c98f3a', '#4a5f8a', '#7a4a6a', '#6c7f45', '#b8683c'];
function kumasTopu(g, x, y, w, h, c) { g.fillStyle = c; g.strokeStyle = 'rgba(58,34,20,0.7)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, h * 0.45); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,210,0.3)'; g.fillRect(x + h * 0.4, y + h * 0.18, w - h * 0.8, h * 0.16); g.fillStyle = hexKar(c, '#fff0d0', 0.4); g.beginPath(); g.ellipse(x + w - h * 0.4, y + h / 2, h * 0.3, h * 0.4, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x + w - h * 0.4, y + h / 2, h * 0.12, h * 0.18, 0, 0, 7); g.stroke(); }
function fenerCiz(ctx, x, y, s, t = 0, yan = 1) { const sal = Math.sin(t * 1.1 + x) * 0.035; ctx.save(); ctx.translate(x, y); ctx.rotate(sal); ctx.scale(s, s); ctx.strokeStyle = '#4a2f1c'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke(); if (yan) hale(ctx, 0, 122, 190, '#ffcf80', 0.45 * yan); ctx.fillStyle = '#b8823a'; ctx.beginPath(); ctx.moveTo(-10, 70); ctx.lineTo(10, 70); ctx.lineTo(34, 92); ctx.lineTo(-34, 92); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = yan ? '#ffdf96' : '#d8b878'; ctx.beginPath(); ctx.moveTo(-34, 92); ctx.lineTo(34, 92); ctx.lineTo(42, 128); ctx.lineTo(20, 156); ctx.lineTo(-20, 156); ctx.lineTo(-42, 128); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(110,64,26,0.75)'; for (const q of [-14, 14]) { ctx.beginPath(); ctx.moveTo(q, 92); ctx.lineTo(q * 1.3, 128); ctx.lineTo(q * 0.6, 156); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-42, 128); ctx.lineTo(42, 128); ctx.stroke(); ctx.strokeStyle = '#4a2f1c'; ctx.fillStyle = '#b8823a'; ctx.beginPath(); ctx.moveTo(-20, 156); ctx.lineTo(20, 156); ctx.lineTo(0, 184); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function dukkanCephe(g, x, i, r) {
  const w = 460, y1 = 1300, D = ['#d6b988', '#c9a878', '#dcc296', '#c2a070'][i % 4], k = 'rgba(70,44,26,0.65)'; g.strokeStyle = k; g.lineWidth = 5; g.lineJoin = 'round';
  g.fillStyle = gradD(g, 300, y1, [[0, D], [1, hexKar(D, '#8a6844', 0.35)]]); const h = 860 + (i * 53) % 120; g.beginPath(); g.rect(x, y1 - h, w, h); g.fill(); g.stroke(); g.fillStyle = hexKar(D, '#8a6844', 0.25); for (let q = 0; q < 6; q++) { g.beginPath(); g.rect(x + 8 + q * 78, y1 - h - 26, 46, 28); g.fill(); g.stroke(); }
  // üst kat: ahşap kafesli pencere
  for (const q of (i % 2 ? [0.5] : [0.27, 0.73])) { const px = x + w * q, py = y1 - h + 90, pw = i % 2 ? 150 : 92, ph = 180; const yol = () => { g.beginPath(); g.moveTo(px - pw / 2, py + ph); g.lineTo(px - pw / 2, py + 40); g.quadraticCurveTo(px, py - 34, px + pw / 2, py + 40); g.lineTo(px + pw / 2, py + ph); g.closePath(); }; g.fillStyle = '#7a5232'; yol(); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = '#b58a58'; g.lineWidth = 4; for (let a = -20; a < 24; a++) { g.beginPath(); g.moveTo(px - 160 + a * 18, py - 40); g.lineTo(px + 90 + a * 18, py + 210); g.moveTo(px + 160 - a * 18, py - 40); g.lineTo(px - 90 - a * 18, py + 210); g.stroke(); } g.restore(); g.strokeStyle = k; g.lineWidth = 5; yol(); g.stroke(); g.fillStyle = '#8a5f3c'; g.fillRect(px - pw / 2 - 10, py + ph, pw + 20, 16); }
  // dükkân ağzı
  const a = x + 44, b = x + w - 44, u = 860; g.fillStyle = gradD(g, u, y1, [[0, '#4a3322'], [1, '#6b4c32']]); g.beginPath(); g.moveTo(a, y1); g.lineTo(a, u + 90); g.quadraticCurveTo(x + w / 2, u - 60, b, u + 90); g.lineTo(b, y1); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); hale(g, x + w / 2, u + 170, 240, '#ffcb7c', 0.55);
  if (i % 4 === 0) { for (let s = 0; s < 3; s++) { g.fillStyle = '#7a5434'; g.fillRect(a, u + 130 + s * 100, w, 12); for (let q = 0; q < 3; q++) kumasTopu(g, a + 14 + q * 118, u + 74 + s * 100, 108, 52, KUMAS[(q + s * 2 + i) % 7]); } }
  else if (i % 4 === 1) { for (let s = 0; s < 3; s++) { g.fillStyle = '#7a5434'; g.fillRect(a, u + 140 + s * 104, w, 12); for (let q = 0; q < 4; q++) { const X = a + 50 + q * 90, Y = u + 140 + s * 104, c = ['#b0683e', '#c98a4a', '#5f8a88', '#d8b070'][(q + s) % 4]; g.fillStyle = c; g.strokeStyle = 'rgba(58,34,20,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 18, Y); g.quadraticCurveTo(X - 36, Y - 42, X - 11, Y - 62); g.lineTo(X + 11, Y - 62); g.quadraticCurveTo(X + 36, Y - 42, X + 18, Y); g.closePath(); g.fill(); g.stroke(); } } }
  else if (i % 4 === 2) { for (let q = 0; q < 3; q++) { const X = a + 14 + q * 122, c = KUMAS[(q * 2 + 1) % 7]; g.fillStyle = c; g.strokeStyle = 'rgba(58,34,20,0.7)'; g.lineWidth = 3; g.fillRect(X, u + 30, 108, 330); g.strokeRect(X, u + 30, 108, 330); g.strokeStyle = '#e8cf98'; g.lineWidth = 5; g.strokeRect(X + 12, u + 44, 84, 302); for (let m = 0; m < 4; m++) { g.fillStyle = m % 2 ? '#e8cf98' : '#7a2f2a'; g.beginPath(); g.moveTo(X + 54, u + 66 + m * 70); g.lineTo(X + 84, u + 98 + m * 70); g.lineTo(X + 54, u + 130 + m * 70); g.lineTo(X + 24, u + 98 + m * 70); g.closePath(); g.fill(); } } }
  else { for (let q = 0; q < 5; q++) { g.strokeStyle = '#4a2f1c'; g.lineWidth = 3; const X = a + 44 + q * 72, Y = u + 40 + (q % 2) * 60; g.beginPath(); g.moveTo(X, u); g.lineTo(X, Y); g.stroke(); g.fillStyle = '#c4913e'; g.beginPath(); g.ellipse(X, Y + 26, 22, 28, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,200,0.5)'; g.beginPath(); g.ellipse(X - 7, Y + 18, 5, 12, 0.2, 0, 7); g.fill(); } }
  g.restore();
  // tente
  const T = KUMAS[(i * 3) % 7]; g.save(); g.beginPath(); g.moveTo(x + 14, u + 10); g.lineTo(x + w - 14, u + 10); g.lineTo(x + w + 24, u + 126); for (let q = 0; q < 8; q++) { const X = x + w + 24 - (q + 1) * (w + 48) / 8; g.quadraticCurveTo(X + (w + 48) / 16, u + 164, X, u + 126); } g.closePath(); g.fillStyle = '#f0e2c0'; g.fill(); g.save(); g.clip(); g.fillStyle = T; for (let q = 0; q < 8; q += 2) { g.beginPath(); g.moveTo(x + 14 + q * (w - 28) / 8, u); g.lineTo(x + 14 + (q + 1) * (w - 28) / 8, u); g.lineTo(x - 24 + (q + 1) * (w + 48) / 8, u + 170); g.lineTo(x - 24 + q * (w + 48) / 8, u + 170); g.fill(); } g.fillStyle = 'rgba(60,34,18,0.16)'; g.fillRect(x - 30, u + 100, w + 60, 70); g.restore(); g.strokeStyle = k; g.lineWidth = 5; g.stroke(); g.restore();
  // tezgâh önü
  g.lineWidth = 4; g.strokeStyle = k; if (i % 2) for (let q = 0; q < 4; q++) { const X = x + 70 + q * 92, c = ['#c1552e', '#d9a53c', '#7d8a3e', '#8a4a34'][q]; g.fillStyle = '#c9ad7a'; g.beginPath(); g.moveTo(X - 42, y1 + 14); g.quadraticCurveTo(X - 52, y1 - 50, X - 38, y1 - 66); g.lineTo(X + 38, y1 - 66); g.quadraticCurveTo(X + 52, y1 - 50, X + 42, y1 + 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(X - 38, y1 - 64); g.quadraticCurveTo(X, y1 - 118, X + 38, y1 - 64); g.closePath(); g.fill(); g.stroke(); }
  else { g.fillStyle = '#8a6040'; g.beginPath(); g.rect(x + 50, y1 - 86, w - 100, 100); g.fill(); g.stroke(); g.fillStyle = '#a87850'; g.beginPath(); g.rect(x + 38, y1 - 98, w - 76, 18); g.fill(); g.stroke(); g.strokeStyle = 'rgba(50,30,16,0.4)'; for (let q = 1; q < 6; q++) { g.beginPath(); g.moveTo(x + 50 + q * 60, y1 - 78); g.lineTo(x + 50 + q * 60, y1 + 12); g.stroke(); } for (let q = 0; q < 6; q++) { g.fillStyle = ['#c1552e', '#d9a53c', '#8a9a48'][q % 3]; g.strokeStyle = 'rgba(58,34,20,0.7)'; for (let m = 0; m < 3; m++) { g.beginPath(); g.arc(x + 74 + q * 56 + m * 14, y1 - 108 - (m === 1 ? 13 : 0), 11, 0, 7); g.fill(); g.stroke(); } } }
}
function carsi(ctx, t) { ctx.drawImage(onbellek('carsi', 3800, 2350, g => { g.translate(400, 200); carsiSabit(g); }), -400, -200); }
function carsiTente(ctx, t, kay = 0) {         // sokağın üstüne gerilmiş kumaşlar ve fenerler (öndeki katman)
  for (let i = 0; i < 6; i++) { const x = -300 + i * 640 + kay, c = KUMAS[(i * 2 + 1) % 7], s = 18 * Math.sin(t * 0.8 + i); ctx.save(); ctx.globalAlpha *= 0.94; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, 60); ctx.quadraticCurveTo(x + 230, 250 + s, x + 470, 90); ctx.lineTo(x + 520, 20); ctx.quadraticCurveTo(x + 250, 130 + s, x + 40, -20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(58,34,20,0.55)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,206,0.55)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + 12, 40); ctx.quadraticCurveTo(x + 236, 214 + s, x + 486, 70); ctx.stroke(); ctx.restore(); fenerCiz(ctx, x + 560, 120, 1.0, t, 0.6); }
}
const carsiBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `carsi_${px}_${hx}_${z}`, g => carsiSabit(g), px, hx, hy, z, t);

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
function minderCiz(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(58,30,18,0.8)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.fillStyle = '#7a4a6a'; ctx.beginPath(); ctx.roundRect(-150, -300, 300, 210, 48); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#e0c07a'; ctx.lineWidth = 5; ctx.strokeRect(-116, -264, 232, 140); yildiz8(ctx, 0, -194, 42, '#e0c07a', '#7a4a6a'); ctx.strokeStyle = 'rgba(58,30,18,0.8)'; ctx.lineWidth = 6; ctx.fillStyle = '#a4483f'; ctx.beginPath(); ctx.moveTo(-210, -84); ctx.quadraticCurveTo(0, -128, 210, -84); ctx.quadraticCurveTo(236, -40, 206, -4); ctx.quadraticCurveTo(0, 22, -206, -4); ctx.quadraticCurveTo(-236, -40, -210, -84); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(70,20,18,0.35)'; ctx.beginPath(); ctx.ellipse(0, -74, 120, 20, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e0c07a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-216, -40); ctx.quadraticCurveTo(0, -14, 216, -40); ctx.stroke(); ctx.restore(); }
function asma(ctx, t) {                      // üstte asma çardağı (hafif salınır)
  const c = onbellek('asma', 1500, 620, g => { g.strokeStyle = '#6e4d33'; g.lineCap = 'round'; for (const [a, b, d, e, w] of [[0, 90, 1500, 60, 24], [0, 230, 1500, 190, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const r = rastgele(31); for (let i = 0; i < 24; i++) yaprakKumesi(g, r() * 1500, 40 + r() * 200, 90 + r() * 60, 50 + r() * 40, 62, r, 24, ['#505a2a', '#646f34', '#818643', '#9f9750', '#bfa758']); for (let i = 0; i < 9; i++) { const x = 60 + i * 165 + r() * 50, y = 250 + r() * 90; for (let k = 0; k < 22; k++) { const v = k / 22; g.fillStyle = ['#6d4a66', '#836083', '#5a3a56'][k % 3]; g.beginPath(); g.arc(x + (r() - 0.5) * 54 * (1 - v), y + v * 84, 10, 0, 7); g.fill(); } } });
  ctx.save(); ctx.translate(540, -90); ctx.rotate(Math.sin(t * 0.6) * 0.006); ctx.filter = 'blur(2px)'; ctx.drawImage(c, -750, -30); ctx.restore();
}
function havzArka(ctx, t) {
  ctx.fillStyle = gradD(ctx, -100, 1100, [[0, '#9fd0cf'], [0.4, '#e6ecd0'], [0.8, '#fdf0cc'], [1, '#fdeabf']]); ctx.fillRect(-400, -900, 1900, 2100); ctx.fillStyle = '#9fd0cf'; ctx.fillRect(-400, -900, 1900, 802);
  for (const [x, y, s, a, q] of [[150, 420, 1.0, 0.9, 1], [930, 340, 1.05, 0.85, 2], [560, 200, 0.8, 0.7, 3]]) bulut(ctx, x + t * 4, y, s, a, q, '#ffffff', '#f3dcb4');
  ctx.drawImage(onbellek('havz_arka', 1900, 900, g => { g.fillStyle = '#d8dfb4'; g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(420, 430, 950, 520); g.quadraticCurveTo(1450, 420, 1900, 550); g.lineTo(1900, 900); g.lineTo(0, 900); g.fill(); for (let i = 0; i < 17; i++) selvi(g, 40 + i * 112, 610, 120 + (i % 4) * 34, i % 2 ? '#a9ba84' : '#b9c694'); g.fillStyle = gradD(g, 560, 860, [[0, '#c9d591'], [1, '#a3bb6c']]); g.beginPath(); g.moveTo(0, 640); g.quadraticCurveTo(480, 560, 950, 610); g.quadraticCurveTo(1420, 560, 1900, 640); g.lineTo(1900, 900); g.lineTo(0, 900); g.fill();
    for (const [x, y, s, q, p] of [[190, 720, 0.94, 3, 0], [500, 680, 0.62, 5, 1], [1330, 676, 0.62, 7, 0], [1660, 716, 0.98, 9, 1], [760, 660, 0.44, 11, 0], [1120, 660, 0.46, 13, 1]]) cicekAgaci(g, x, y, s, q, p ? ['#fffaf4', '#fdeee2', '#f7ded0'] : ['#ffe9e4', '#f9cfca', '#fff6f2']); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 250, 760, [[0, 'rgba(255,248,220,0.42)'], [1, 'rgba(255,248,220,0.10)']]); g.fillRect(0, 0, 1900, 900); }), -410, 420);
}
function havzSu(ctx, t) {
  ctx.drawImage(onbellek('havz_kenar', 1900, 1000, g => { g.translate(410, 0); g.fillStyle = gradD(g, 60, 900, [[0, '#b7cb7e'], [1, '#86a358']]); g.fillRect(-410, 60, 1900, 960); const r = rastgele(41); for (let i = 0; i < 900; i++) { const y = 70 + r() * 900, s = 0.5 + y / 600, x = -410 + r() * 1900; g.strokeStyle = ['#8aa657', '#a9c070', '#c4d389'][i % 3]; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y - 16 * s); g.stroke(); } for (let i = 0; i < 150; i++) { const y = 90 + r() * 860; g.fillStyle = ['#fffdf6', '#f9cfca', '#f6dd8c'][i % 3]; g.beginPath(); g.arc(-410 + r() * 1900, y, 4 + y / 170, 0, 7); g.fill(); }
    // mermer bilezik
    g.fillStyle = 'rgba(70,90,50,0.35)'; g.beginPath(); g.ellipse(540, 322, 668, 236, 0, 0, 7); g.fill(); g.fillStyle = gradD(g, 80, 560, [[0, '#fffaf0'], [1, '#d9c9a6']]); g.beginPath(); g.ellipse(540, 296, 650, 226, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,100,70,0.6)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(214,176,92,0.85)'; g.lineWidth = 6; g.beginPath(); g.ellipse(540, 288, 622, 208, 0, 0, 7); g.stroke();
    const su = g.createRadialGradient(540, 210, 40, 540, 290, 600); su.addColorStop(0, '#e6fffa'); su.addColorStop(0.35, '#8be3df'); su.addColorStop(0.75, '#3dbcc0'); su.addColorStop(1, '#2496a2'); g.fillStyle = su; g.beginPath(); g.ellipse(540, 286, 590, 188, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,100,112,0.55)'; g.lineWidth = 5; g.stroke(); }), -410, 1000);
  ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1286, 588, 186, 0, 0, 7); ctx.clip(); const r = rastgele(18); ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const v = r(), y = 1110 + v * 350, x = -30 + r() * 1140, a = 0.7 * Math.max(0, Math.sin(t * (0.8 + r()) + r() * 6.28)), L = (14 + r() * 34) * (0.6 + v); ctx.strokeStyle = `rgba(240,255,252,${a})`; ctx.lineWidth = 2 + 3 * v; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.quadraticCurveTo(x, y - 4, x + L, y); ctx.stroke(); }
  for (let k = 0; k < 3; k++) { const u = (t * 0.22 + k / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.45 * (1 - u)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(540, 1270, 60 + 460 * u, 18 + 140 * u, 0, 0, 7); ctx.stroke(); } ctx.restore();
}
function havz(ctx, t) { havzArka(ctx, t); havzSu(ctx, t); }
// ---------------------------------------------------------------- bakırcı atölyesi (ustanın dükkânı): raflar, ocak, sokağa açılan kapı
const BKR = ['#c9713c', '#b8602f', '#d98a4e', '#a8522a'];
function guvec(g, x, y, s, tip, ren = BKR[0]) {   // bakır kap: 0 ibrik, 1 tencere, 2 sini, 3 güğüm
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = 'rgba(66,30,14,0.8)'; g.lineWidth = 4; const q = g.createLinearGradient(-60, 0, 60, 0); q.addColorStop(0, hexKar(ren, '#ffd9a0', 0.35)); q.addColorStop(0.35, hexKar(ren, '#ffe6b8', 0.6)); q.addColorStop(0.6, ren); q.addColorStop(1, hexKar(ren, '#4a2010', 0.45)); g.fillStyle = q;
  if (tip === 2) { g.beginPath(); g.ellipse(0, -62, 60, 62, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,40,18,0.5)'; g.lineWidth = 2.5; for (const r of [48, 30, 14]) { g.beginPath(); g.ellipse(0, -62, r, r * 1.03, 0, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { g.save(); g.translate(0, -62); g.rotate(i * Math.PI / 6); g.beginPath(); g.ellipse(0, -39, 5, 8, 0, 0, 7); g.stroke(); g.restore(); } }
  else if (tip === 1) { g.beginPath(); g.moveTo(-54, -70); g.lineTo(54, -70); g.quadraticCurveTo(58, -4, 34, 0); g.lineTo(-34, 0); g.quadraticCurveTo(-58, -4, -54, -70); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -72, 56, 12, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-34, -78); g.quadraticCurveTo(0, -112, 34, -78); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -100, 7, 0, 7); g.fill(); g.stroke(); }
  else { const k = tip === 3 ? 1.12 : 1; g.beginPath(); g.moveTo(-14, -128 * k); g.lineTo(14, -128 * k); g.lineTo(12, -96 * k); g.bezierCurveTo(62, -76, 56, -10, 28, 0); g.lineTo(-28, 0); g.bezierCurveTo(-56, -10, -62, -76, -12, -96 * k); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -130 * k, 18, 6, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(14, -120 * k); g.bezierCurveTo(62, -124 * k, 60, -72, 46, -52); g.stroke(); if (!tip) { g.lineWidth = 4; g.beginPath(); g.moveTo(-46, -46); g.quadraticCurveTo(-78, -62, -76, -108); g.lineTo(-66, -106); g.quadraticCurveTo(-62, -80, -42, -70); g.closePath(); g.fill(); g.stroke(); } }
  g.restore();
}
function atolyeSabit(g, o = {}) {
  const r = rastgele(33); g.lineJoin = 'round'; g.fillStyle = gradD(g, -200, 1240, [[0, '#8b6a4a'], [0.5, '#c5a273'], [1, '#a98457']]); g.fillRect(-320, -200, 1720, 1500);
  g.strokeStyle = 'rgba(84,54,32,0.30)'; g.lineWidth = 3; for (let y = -180, s = 0; y < 1240; y += 74, s++) for (let x = -330 - (s % 2) * 70; x < 1400; x += 140) { g.fillStyle = ['rgba(214,180,130,0.5)', 'rgba(190,154,106,0.5)', 'rgba(226,196,148,0.45)', 'rgba(170,132,88,0.45)'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, y + 2, 136, 70, 8); g.fill(); g.stroke(); }
  // tavan kirişleri
  g.fillStyle = '#5a3a24'; g.fillRect(-320, -200, 1720, 250); for (let x = -300; x < 1400; x += 190) { g.fillStyle = gradD(g, 0, 100, [[0, '#6e482c'], [1, '#4b2f1d']]); g.beginPath(); g.rect(x, 20, 74, 92); g.fill(); g.strokeStyle = 'rgba(40,22,12,0.7)'; g.lineWidth = 4; g.stroke(); } g.fillStyle = '#6b462b'; g.fillRect(-320, 40, 1720, 30);
  // solda ocak
  g.strokeStyle = 'rgba(60,34,20,0.75)'; g.lineWidth = 6; g.fillStyle = gradD(g, 480, 1240, [[0, '#b38a60'], [1, '#8a6442']]); g.beginPath(); g.moveTo(-190, 1242); g.lineTo(-170, 760); g.lineTo(-100, 520); g.lineTo(-60, 60); g.lineTo(130, 60); g.lineTo(170, 520); g.lineTo(226, 760); g.lineTo(246, 1242); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6d4a30'; g.beginPath(); g.rect(-196, 742, 448, 40); g.fill(); g.stroke(); const oc = () => { g.beginPath(); g.moveTo(-96, 1242); g.lineTo(-96, 960); g.quadraticCurveTo(28, 800, 152, 960); g.lineTo(152, 1242); g.closePath(); }; oc(); g.fillStyle = gradD(g, 860, 1242, [[0, '#2c1810'], [1, '#6b2e14']]); g.fill(); g.stroke(); g.save(); oc(); g.clip(); hale(g, 28, 1200, 260, '#ff9a3c', 0.9); for (let i = 0; i < 26; i++) { g.fillStyle = ['#3a1c10', '#c4481c', '#f08a30', '#5a2814'][i % 4]; g.beginPath(); g.ellipse(-80 + r() * 220, 1218 + r() * 22, 22, 13, r(), 0, 7); g.fill(); } g.restore();
  for (const [x, tip, s, c] of [[-140, 1, 0.7, 1], [-40, 3, 0.8, 0], [70, 0, 0.76, 2], [180, 1, 0.66, 3]]) guvec(g, x, 744, s, tip, BKR[c]);
  // raflar
  for (const [x0, x1, y, L] of [[300, 720, 470, [[350, 3, 0.95, 0], [452, 2, 0.95, 2], [562, 0, 0.95, 1], [664, 1, 0.95, 0]]], [300, 720, 660, [[356, 1, 1.0, 3], [470, 0, 0.95, 0], [572, 3, 0.9, 2], [664, 2, 0.8, 1]]], [300, 720, 850, [[350, 2, 0.9, 1], [458, 1, 1.0, 2], [574, 3, 0.9, 0], [670, 0, 0.86, 3]]]]) { g.fillStyle = 'rgba(56,32,18,0.28)'; g.fillRect(x0, y - 140, x1 - x0, 140); for (const [x, tip, s, c] of L) guvec(g, x, y, s, tip, BKR[c]); g.fillStyle = '#7a5032'; g.strokeStyle = 'rgba(50,28,14,0.8)'; g.lineWidth = 4; g.beginPath(); g.rect(x0 - 14, y, x1 - x0 + 28, 20); g.fill(); g.stroke(); }
  for (const [x, y, s] of [[330, 190, 0.8], [440, 176, 1.0], [560, 188, 0.86], [670, 178, 0.95]]) { g.strokeStyle = 'rgba(50,28,14,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 100); g.lineTo(x, y); g.stroke(); guvec(g, x, y + 118 * s, s, 2, BKR[Math.round(x) % 4]); }
  // sağda sokağa açılan kemerli kapı
  const kap = (e = 0) => { g.beginPath(); g.moveTo(790 - e, 1300); g.lineTo(790 - e, 620); g.quadraticCurveTo(800 - e, 400 - e, 985, 384 - e); g.quadraticCurveTo(1170 + e, 400 - e, 1180 + e, 620); g.lineTo(1180 + e, 1300); g.closePath(); }; kap(40); g.fillStyle = '#a5815a'; g.fill(); g.strokeStyle = 'rgba(60,34,20,0.75)'; g.lineWidth = 6; g.stroke(); g.save(); kap(); g.clip(); g.fillStyle = gradD(g, 380, 1000, [[0, '#b9cbbd'], [0.6, '#f3deaa'], [1, '#f7dda0']]); g.fillRect(700, 300, 600, 1100); hale(g, 1010, 640, 420, '#fff4cf', 0.9); g.filter = 'blur(3px)'; for (const [x, w, h, c] of [[770, 130, 520, '#cdb083'], [1100, 160, 580, '#bf9f70'], [900, 90, 330, '#dcc497'], [1010, 100, 300, '#d2b788']]) { g.fillStyle = c; g.fillRect(x, 1190 - h, w, h); g.fillStyle = 'rgba(110,74,44,0.5)'; g.fillRect(x + w * 0.3, 1190 - h * 0.7, w * 0.25, h * 0.16); } minareCiz(g, 985, 900, 330, { rev: '#d8bf92', revK: '#b1925f' }); g.fillStyle = '#d9bd86'; g.fillRect(700, 1184, 600, 160); tasDoseme(g, 760, 1240, 1190, 1310, ['#dcc290', '#cfb27e', '#e6cf9f'], 'rgba(96,66,38,0.25)', 4, 20, 8); g.filter = 'none'; g.restore();
  g.strokeStyle = 'rgba(60,34,20,0.75)'; kap(); g.stroke();
  // ahşap zemin
  g.fillStyle = gradD(g, 1240, 2150, [[0, '#a87a50'], [1, '#6f4a30']]); g.fillRect(-320, 1240, 1720, 920); g.strokeStyle = 'rgba(56,30,16,0.42)'; g.lineWidth = 4; for (let i = 0; i < 15; i++) { const x = -900 + i * 206; g.beginPath(); g.moveTo(540 + (x - 540) * 0.62, 1240); g.lineTo(540 + (x - 540) * 1.5, 2150); g.stroke(); } for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,30,14,0.10)' : 'rgba(255,214,150,0.10)'; g.beginPath(); g.ellipse(-300 + r() * 1700, 1250 + r() * 880, 60 + r() * 130, 5 + r() * 10, 0, 0, 7); g.fill(); }
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,214,140,0.30)'; g.filter = 'blur(16px)'; g.beginPath(); g.moveTo(800, 1250); g.lineTo(1180, 1250); g.lineTo(900, 1760); g.lineTo(330, 1760); g.closePath(); g.fill(); g.restore(); g.fillStyle = 'rgba(50,28,16,0.35)'; g.fillRect(-320, 1236, 1100, 10);
  for (const [x, z, s, tip, c] of [[-230, 1300, 1.5, 3, 1], [-120, 1330, 1.3, 1, 0], [722, 1282, 1.25, 3, 2]]) { golge(g, x, z, 70 * s, 0.4); guvec(g, x, z, s, tip, BKR[c]); }
  g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(640, 900, 260, 600, 920, 1150); v.addColorStop(0, '#ffffff'); v.addColorStop(0.6, '#e2c7a4'); v.addColorStop(1, '#6f5450'); g.fillStyle = v; g.fillRect(-320, -200, 1720, 2350); g.globalCompositeOperation = 'source-over';
}
function atolye(ctx, t) { ctx.drawImage(onbellek('atolye', 1720, 2350, g => { g.translate(320, 200); atolyeSabit(g); }), -320, -200); ctx.save(); ctx.beginPath(); ctx.moveTo(-96, 1242); ctx.lineTo(-96, 960); ctx.quadraticCurveTo(28, 800, 152, 960); ctx.lineTo(152, 1242); ctx.closePath(); ctx.clip(); for (const [x, s] of [[-30, 1.0], [76, 0.9], [26, 1.4]]) ates(ctx, x, 1226, s, t); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 28, 1160, 520, '#ff9a48', 0.16 + 0.03 * Math.sin(t * 7)); ctx.restore(); }
const atolyeBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `atolye_${px}_${hx}_${z}`, g => atolyeSabit(g), px, hx, hy, z, t, '#ffc478', 14);

// ---------------------------------------------------------------- atölyenin dışarıdan görünüşü: ağır ahşap kapı (ac 1 → açık, 0 → kapalı)
function kapiDisSabit(g) {
  const r = rastgele(44); g.lineJoin = 'round'; g.fillStyle = gradD(g, -200, 1300, [[0, '#a88a63'], [1, '#c9a978']]); g.fillRect(-320, -200, 1720, 1560); g.strokeStyle = 'rgba(84,56,34,0.34)'; g.lineWidth = 3; for (let y = -190, s = 0; y < 1300; y += 82, s++) for (let x = -340 - (s % 2) * 76; x < 1400; x += 152) { g.fillStyle = ['rgba(220,190,142,0.55)', 'rgba(196,162,114,0.55)', 'rgba(232,206,160,0.5)', 'rgba(178,142,98,0.5)'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, y + 2, 148, 78, 9); g.fill(); g.stroke(); }
  // kemer taşları
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12, q = Math.PI / 12; g.fillStyle = i % 2 ? '#d9bf8e' : '#b98d66'; g.beginPath(); g.arc(560, 700, 318, a, a + q); g.arc(560, 700, 238, a + q, a, true); g.closePath(); if (i < 12) { g.fill(); g.stroke(); } } for (const s of [-1, 1]) for (let y = 700, k = 0; y < 1300; y += 75, k++) { g.fillStyle = k % 2 ? '#d9bf8e' : '#b98d66'; g.beginPath(); g.rect(s < 0 ? 242 : 798, y, 80, 75); g.fill(); g.stroke(); }
  // tabela yerine asılı bakır kaplar, küçük pencere
  for (const [x, s, tip, c] of [[80, 1.2, 2, 0], [985, 1.1, 0, 2], [1120, 1.2, 2, 1], [-60, 1.1, 3, 3]]) { g.strokeStyle = 'rgba(50,28,14,0.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 560); g.lineTo(x, 640); g.stroke(); guvec(g, x, 640 + (tip === 2 ? 124 : 134) * s, s, tip, BKR[c]); } g.fillStyle = '#6b462b'; g.strokeStyle = 'rgba(50,28,14,0.8)'; for (const [a, b] of [[-320, 180], [900, 1400]]) { g.beginPath(); g.rect(a, 548, b - a, 22); g.fill(); g.stroke(); }
  // saçak
  g.fillStyle = '#7d4d34'; for (let x = -340; x < 1420; x += 58) { g.beginPath(); g.ellipse(x + 29, 236, 31, 26, 0, Math.PI, 0); g.fill(); g.stroke(); } g.fillStyle = '#5a3a24'; g.fillRect(-330, 236, 1740, 24); for (let x = -300; x < 1400; x += 120) { g.fillStyle = '#6e482c'; g.beginPath(); g.moveTo(x, 260); g.lineTo(x + 36, 260); g.lineTo(x + 28, 330); g.lineTo(x, 300); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = gradD(g, 1300, 2150, [[0, '#c3a273'], [1, '#8f6f4b']]); g.fillRect(-320, 1300, 1720, 860); tasDoseme(g, -340, 1420, 1310, 2150, ['#c7a878', '#b99a6a', '#d2b688', '#ab8b5e'], 'rgba(84,56,34,0.34)', 15, 30, 13); g.fillStyle = '#d2b688'; g.beginPath(); g.rect(212, 1276, 696, 40); g.fill(); g.stroke();
}
function kapiDis(ctx, t, ac) {
  ctx.drawImage(onbellek('kapiDis', 1720, 2350, g => { g.translate(320, 200); kapiDisSabit(g); }), -320, -200); const yol = () => { ctx.beginPath(); ctx.moveTo(322, 1278); ctx.lineTo(322, 700); ctx.arc(560, 700, 238, Math.PI, 0); ctx.lineTo(798, 1278); ctx.closePath(); };
  ctx.save(); yol(); ctx.clip(); ctx.fillStyle = gradD(ctx, 460, 1278, [[0, '#4a2d1c'], [1, '#8a5630']]); ctx.fillRect(300, 440, 520, 860); hale(ctx, 560, 960, 420, '#ffb35c', 0.75); for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(60,34,18,0.8)'; ctx.fillRect(340, 760 + i * 150, 440, 10); for (let k = 0; k < 4; k++) guvec(ctx, 396 + k * 108, 760 + i * 150, 0.72, (k + i) % 4, BKR[(k + i * 2) % 4]); }
  for (const s of [-1, 1]) { const w = 238 * (1 - 0.86 * ac), x = s < 0 ? 322 : 798 - w, sk = 60 * ac; ctx.save(); ctx.beginPath(); ctx.moveTo(s < 0 ? 322 : 798, 440); ctx.lineTo(s < 0 ? 322 + w : 798 - w, 440 + sk); ctx.lineTo(s < 0 ? 322 + w : 798 - w, 1278 + sk * 0.7); ctx.lineTo(s < 0 ? 322 : 798, 1278); ctx.closePath(); ctx.fillStyle = kapiTahta(ctx, x, w); ctx.fill(); ctx.strokeStyle = 'rgba(40,22,12,0.85)'; ctx.lineWidth = 6; ctx.stroke(); ctx.clip(); ctx.lineWidth = 4; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + w * k / 5, 430); ctx.lineTo(x + w * k / 5, 1340); ctx.stroke(); } for (const y of [620, 880, 1140]) { ctx.fillStyle = '#4b3a30'; ctx.beginPath(); ctx.rect(x, y, w, 30); ctx.fill(); ctx.stroke(); for (let k = 0; k < 5; k++) { ctx.fillStyle = '#9b8568'; ctx.beginPath(); ctx.ellipse(x + w * (k + 0.5) / 5, y + 15, 7 * (w / 238), 7, 0, 0, 7); ctx.fill(); } } ctx.fillStyle = `rgba(30,16,10,${0.35 * ac})`; ctx.fillRect(x, 430, w, 900); ctx.restore(); const hx = s < 0 ? 322 + w - 30 * w / 238 : 798 - w + 30 * w / 238; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx, 1010, 18 * w / 238, 24, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.stroke(); } ctx.restore(); ctx.strokeStyle = 'rgba(50,28,14,0.8)'; ctx.lineWidth = 6; yol(); ctx.stroke();
}
function kapiTahta(ctx, x, w) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#7a4c2c'); g.addColorStop(0.5, '#9a653c'); g.addColorStop(1, '#6c4226'); return g; }

// ---------------------------------------------------------------- eski Mısır: boyalı kum taşı, lotus süsleri (kutsal simge ve yazı kullanılmaz)
const MK2 = 'rgba(78,48,28,0.62)', LAL = '#a5503a', LAC = '#33607c', TUR = '#4a8a7e', ALT = '#d8a845';
function ates(ctx, x, y, s, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y - 30 * s, 260 * s, '#ffb35a', 0.42 + 0.05 * Math.sin(t * 9 + x)); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [w, h, c, f] of [[34, 92, '#e2702c', 0], [24, 66, '#f6a53c', 1.3], [13, 40, '#ffe9a6', 2.1]]) { const e = 9 * Math.sin(t * 7.1 + f + x), H2 = h * (0.92 + 0.1 * Math.sin(t * 11 + f * 2 + x)); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.15, -H2 * 0.45, -w * 0.2 + e * 0.4, -H2 * 0.5, e, -H2); ctx.bezierCurveTo(w * 0.35 + e * 0.5, -H2 * 0.55, w * 1.2, -H2 * 0.4, w, 0); ctx.quadraticCurveTo(0, 16, -w, 0); ctx.fill(); } ctx.restore(); }
function kemer(g, x, y0, y1, w, q = 0) { const a = w / 2 + q, d = y0 - q; g.beginPath(); g.moveTo(x - a, y1); g.lineTo(x - a, d + a * 1.1); g.quadraticCurveTo(x - a * 0.92, d + a * 0.34, x, d); g.quadraticCurveTo(x + a * 0.92, d + a * 0.34, x + a, d + a * 1.1); g.lineTo(x + a, y1); g.closePath(); }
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
// ---------------------------------------------------------------- çarşının damları: gün batımı, kubbeler, bacalar, güvercinler
function kubbeSira(g, y, r, n, x0, adim, renk, isik, tohum) { const q = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + i * adim + (q() - 0.5) * adim * 0.12, R = r * (0.86 + q() * 0.26); const gr = g.createRadialGradient(x + R * 0.4, y - R * 0.6, R * 0.1, x, y, R * 1.15); gr.addColorStop(0, isik); gr.addColorStop(1, renk); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, R, R * 0.82, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8a845'; g.beginPath(); g.arc(x, y - R * 0.82 - 7, 5, 0, 7); g.fill(); g.fillRect(x - 1.8, y - R * 0.82 - 24, 3.6, 18); g.strokeStyle = 'rgba(84,48,40,0.28)'; g.save(); g.lineWidth = 2.5; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x + k * R * 1.4, y); g.quadraticCurveTo(x + k * R * 1.2, y - R * 0.55, x, y - R * 0.82); g.stroke(); } g.restore(); g.strokeStyle = 'rgba(84,48,40,0.55)'; } }
function damlarSabit(g) {
  const r = rastgele(27); g.fillStyle = gradD(g, -200, 1180, [[0, '#6f7fa6'], [0.3, '#c59fae'], [0.62, '#f3b98a'], [0.86, '#fbd99a'], [1, '#fdeab8']]); g.fillRect(-320, -200, 1720, 1500); hale(g, 760, 1040, 900, '#fff0bc', 0.95); g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(760, 1040, 74, 0, 7); g.fill();
  for (const [x, y, s, i] of [[140, 210, 1.0, 3], [900, 150, 1.05, 5], [470, 60, 0.8, 7]]) bulut(g, x, y, s, 0.8, i, '#fff0dc', '#dd9a94');
  g.save(); g.globalAlpha = 0.75; cami(g, 250, 1130, 150, '#c08f88', 2); g.globalAlpha = 0.6; cami(g, 1010, 1130, 96, '#cf9f8c', 2); g.restore();
  g.lineWidth = 3; g.strokeStyle = 'rgba(84,48,40,0.45)'; g.fillStyle = '#c69482'; g.fillRect(-320, 1118, 1720, 70); kubbeSira(g, 1126, 50, 15, -300, 122, '#b9857a', '#f0c4a2', 3);
  g.lineWidth = 4; g.fillStyle = gradD(g, 1180, 1330, [[0, '#c98f6e'], [1, '#a36f58']]); g.fillRect(-320, 1186, 1720, 150); kubbeSira(g, 1206, 78, 10, -250, 184, '#a56f60', '#f2bd8e', 9);
  // kiremit damlar ve bacalar
  for (const [x, w, y, h, c] of [[-330, 420, 1290, 120, '#a8563e'], [70, 360, 1310, 110, '#b9654a'], [700, 380, 1300, 120, '#ad5a42'], [1060, 360, 1286, 130, '#b9654a'], [410, 310, 1326, 100, '#a04f3a']]) { g.strokeStyle = 'rgba(70,34,24,0.7)'; g.lineWidth = 4.5; g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.13, y); g.lineTo(x + w * 0.87, y); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.save(); g.clip(); g.lineWidth = 3; g.strokeStyle = 'rgba(70,30,20,0.35)'; for (let j = 0; j < 5; j++) for (let i = -1; i < w / 24 + 1; i++) { g.beginPath(); g.arc(x + i * 24 + (j % 2) * 12, y + j * 26, 13, 0.15, Math.PI - 0.15); g.stroke(); } g.fillStyle = 'rgba(255,214,150,0.22)'; g.fillRect(x, y, w, 18); g.restore(); g.stroke(); const bx = x + w * (0.25 + 0.5 * r()); g.fillStyle = '#c9a07c'; g.lineWidth = 4; g.beginPath(); g.rect(bx, y - 62, 40, 78); g.fill(); g.stroke(); g.beginPath(); g.rect(bx - 6, y - 72, 52, 14); g.fill(); g.stroke(); }
}
function damOn(g) {                       // öndeki düz dam: kerpiç korkuluk, kilim, saksılar (taban y 1500+)
  const r = rastgele(6); g.lineJoin = 'round'; g.strokeStyle = 'rgba(70,40,26,0.75)'; g.lineWidth = 5; g.fillStyle = gradD(g, 1392, 1520, [[0, '#e9c493'], [1, '#c0946a']]); g.beginPath(); g.rect(-320, 1396, 1720, 130); g.fill(); g.stroke(); g.fillStyle = '#f2d3a2'; g.beginPath(); g.roundRect(-330, 1380, 1740, 34, 8); g.fill(); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,56,36,0.3)'; for (let i = 0; i < 40; i++) { const x = -310 + r() * 1700, y = 1424 + r() * 84; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 6); g.stroke(); }
  g.fillStyle = gradD(g, 1520, 2150, [[0, '#d9b084'], [1, '#8d6547']]); g.fillRect(-320, 1522, 1720, 640); tasDoseme(g, -340, 1420, 1524, 2150, ['#d4a97c', '#c4976c', '#dfb98c', '#b98d64'], 'rgba(90,56,36,0.3)', 8, 34, 9);
  haliCiz(g, 196, 884, 1560, 1760, 60); saksi(g, 120, 1392, 1.0, 0); saksi(g, 962, 1392, 1.0, 1); saksi(g, 1064, 1394, 0.8, 2);
}
function damlar(ctx, t, figur) {
  ctx.drawImage(onbellek('damlar', 1720, 2350, g => { g.translate(320, 200); damlarSabit(g); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 760, 1040, 430, '#ffe9a8', 0.42 + 0.05 * Math.sin(t * 1.3)); ctx.restore();
  // bacalardan ince duman
  ctx.save(); ctx.lineCap = 'round'; for (const [x, y, f] of [[150, 1230, 0], [905, 1222, 2]]) for (let i = 0; i < 9; i++) { const v = (t * 0.12 + i / 9 + f) % 1; ctx.fillStyle = `rgba(255,236,214,${0.26 * Math.sin(v * Math.PI)})`; ctx.beginPath(); ctx.arc(x + 46 * v + 16 * Math.sin(v * 6 + t * 0.8 + f), y - 260 * v, 10 + 30 * v, 0, 7); ctx.fill(); } ctx.restore();
  // güvercin sürüsü geniş bir halka çizer
  for (let i = 0; i < 9; i++) { const a = t * 0.42 + i * 0.27 + 0.3 * Math.sin(i * 2.1), X = 540 + 520 * Math.cos(a), Y = 1090 + 70 * Math.sin(a) - 40 * Math.sin(i * 1.7), s = 0.30 + 0.10 * Math.sin(a); guvercin(ctx, X, Y, s, t, i * 1.3, Math.sin(a) > 0 ? -1 : 1); }
  ctx.drawImage(onbellek('damOn', 1720, 1100, g => { g.translate(320, -1250); damOn(g); }), -320, 1250); if (figur) figur(ctx);
}

