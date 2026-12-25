// GARİBİN DUASI — mekânlar: eski bir Anadolu köyü, taşra yolu, çiçekli kabir, köy odası, rüyadaki cennet bahçesi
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
function nur(ctx, x, y, r, a, t, renk = '#fff3c8') {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r * 1.5, '#ffe3a0', 0.55 * a); hale(ctx, x, y, r * 0.8, renk, 0.95 * a); hale(ctx, x, y, r * 0.34, '#ffffff', 0.9 * a);
  ctx.translate(x, y); for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2 + t * 0.05, g = 0.05 + 0.035 * Math.sin(i * 2.3), L = r * (1.5 + 0.4 * Math.sin(i * 1.7 + t * 0.5)), gr = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, L); gr.addColorStop(0, rgba(renk, 0.34 * a)); gr.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q - g) * L, Math.sin(q - g) * L); ctx.lineTo(Math.cos(q + g) * L, Math.sin(q + g) * L); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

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
function asma(ctx, t) {                      // üstte asma çardağı (hafif salınır)
  const c = onbellek('asma', 1500, 620, g => { g.strokeStyle = '#6e4d33'; g.lineCap = 'round'; for (const [a, b, d, e, w] of [[0, 90, 1500, 60, 24], [0, 230, 1500, 190, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const r = rastgele(31); for (let i = 0; i < 24; i++) yaprakKumesi(g, r() * 1500, 40 + r() * 200, 90 + r() * 60, 50 + r() * 40, 62, r, 24, ['#505a2a', '#646f34', '#818643', '#9f9750', '#bfa758']); for (let i = 0; i < 9; i++) { const x = 60 + i * 165 + r() * 50, y = 250 + r() * 90; for (let k = 0; k < 22; k++) { const v = k / 22; g.fillStyle = ['#6d4a66', '#836083', '#5a3a56'][k % 3]; g.beginPath(); g.arc(x + (r() - 0.5) * 54 * (1 - v), y + v * 84, 10, 0, 7); g.fill(); } } });
  ctx.save(); ctx.translate(540, -90); ctx.rotate(Math.sin(t * 0.6) * 0.006); ctx.filter = 'blur(2px)'; ctx.drawImage(c, -750, -30); ctx.restore();
}
// babanın askıdaki hırkası ve sarığı
function asiliHirka(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.rotate(0.012 * Math.sin(t * 0.9)); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; const c = '#3d6480', k = '#2e4d66';
  for (const q of [-1, 1]) { g.fillStyle = k; g.beginPath(); g.moveTo(q * 74, 40); g.bezierCurveTo(q * 128, 120, q * 134, 260, q * 118, 352); g.lineTo(q * 66, 356); g.bezierCurveTo(q * 74, 250, q * 70, 170, q * 52, 100); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-60, 10, -84, 46); g.bezierCurveTo(-92, 200, -104, 360, -112, 500); g.quadraticCurveTo(0, 528, 112, 500); g.bezierCurveTo(104, 360, 92, 200, 84, 46); g.quadraticCurveTo(60, 10, 0, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ecdcb6'; g.beginPath(); g.moveTo(-14, 18); g.lineTo(14, 18); g.lineTo(26, 508); g.lineTo(-26, 508); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#d8b25a'; g.lineWidth = 7; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 16, 20); g.lineTo(q * 30, 508); g.stroke(); } g.strokeStyle = 'rgba(16,28,44,0.35)'; g.lineWidth = 5; for (const q of [-66, -46, 50, 72]) { g.beginPath(); g.moveTo(q, 150); g.quadraticCurveTo(q * 1.1, 320, q * 1.24, 490); g.stroke(); }
  g.fillStyle = '#b5603c'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.beginPath(); g.rect(-93, 236, 186, 46); g.fill(); g.stroke(); g.restore();
}

const testi = (g, x, z, s) => { g.save(); g.translate(x, z); g.scale(s, s); golge(g, 0, 2, 66, 0.4); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.fillStyle = gradD(g, -130, 0, [[0, '#d08a58'], [1, '#94543a']]); g.beginPath(); g.moveTo(-20, -128); g.lineTo(20, -128); g.quadraticCurveTo(16, -104, 24, -94); g.bezierCurveTo(62, -72, 56, -10, 26, 0); g.lineTo(-26, 0); g.bezierCurveTo(-56, -10, -62, -72, -24, -94); g.quadraticCurveTo(-16, -104, -20, -128); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(22, -116); g.quadraticCurveTo(66, -112, 40, -66); g.stroke(); g.strokeStyle = '#f0d3a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-44, -56); g.quadraticCurveTo(0, -44, 44, -56); g.stroke(); g.restore(); };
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
function tepsi2(g, x, y, r, gece) { g.save(); g.translate(x, y); g.strokeStyle = 'rgba(66,30,14,0.8)'; g.lineWidth = 4; const q = g.createRadialGradient(-r * 0.3, -r * 0.4, 4, 0, 0, r); q.addColorStop(0, '#f6cf98'); q.addColorStop(1, '#ab6634'); g.fillStyle = q; g.beginPath(); g.arc(0, -6, r, 0, 7); g.fill(); g.stroke(); g.lineWidth = 2.5; for (const k of [0.76, 0.42]) { g.beginPath(); g.arc(0, -6, r * k, 0, 7); g.stroke(); } g.restore(); }
function evOda(ctx, t, gece = 0) {
  ctx.drawImage(onbellek('evOda' + gece, 1720, 2350, g => { g.translate(320, 200); evSabit(g, gece); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen';
  if (gece) { hale(ctx, 524, 870, 520 + 14 * Math.sin(t * 7), '#ffa648', 0.42); ctx.globalAlpha = 0.24; ctx.fillStyle = '#9db2ee'; ctx.filter = 'blur(20px)'; ctx.beginPath(); ctx.moveTo(712, 470); ctx.lineTo(940, 470); ctx.lineTo(800, 1700); ctx.lineTo(420, 1700); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  else for (const [x, y, w, h] of PEN) { ctx.globalAlpha = 0.22 + 0.03 * Math.sin(t * 0.9 + x); ctx.fillStyle = '#fff1c4'; ctx.filter = 'blur(22px)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 90, 1750); ctx.lineTo(x - 260, 1750); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; }
  ctx.restore(); if (gece) kandilMasa(ctx, 524, 806, 0.62, t);
}
const evBulanik = (ctx, t, px, hx, hy, z, gece = 0) => bulanikSahne(ctx, `ev${gece}_${px}_${hx}_${z}`, g => evSabit(g, gece), px, hx, hy, z, t, gece ? '#ffb860' : '#fff1c8', 12);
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
// ---------------------------------------------------------------- eski bir Anadolu köyü: gün (0), gece (1), şafak (2)
const GOK3 = [[[0, '#6f8190'], [0.35, '#98a3a3'], [0.62, '#c8c1aa'], [0.84, '#e8d6ac'], [1, '#f2e2bd']], [[0, '#0c1636'], [0.45, '#233160'], [0.78, '#4a5488'], [1, '#77729c']], [[0, '#7fa6c6'], [0.34, '#c3c6cf'], [0.6, '#f3d3b2'], [0.82, '#fde0a2'], [1, '#fff2c8']]];
const UZAK3 = ['#93958c', '#35406a', '#a9a59a'], YAKIN3 = ['#8b8a64', '#37406a', '#9aa468'], GUZ = ['#c98f3e', '#dcae58', '#b0702f', '#e6c27a', '#a8632c'], BAHAR = ['#f7cfd0', '#fbe6e2', '#efaeb4', '#fff4ee', '#e994a0'];
function gok3(g, v, x0 = -340, x1 = 1440, dip = 1200) { g.fillStyle = gradD(g, -200, dip, GOK3[v]); g.fillRect(x0, -320, x1 - x0, dip + 420); const r = rastgele(17 + v); if (v === 1) return; const w = x1 - x0; hale(g, x0 + w * 0.56, dip - 180, 760, '#fff0c4', v ? 0.95 : 0.55); for (let i = 0; i < Math.round(w / 130); i++) bulut(g, x0 + r() * w, -60 + r() * 760, 0.8 + r() * 1.1, (v ? 0.55 : 0.8) * (0.55 + 0.45 * r()), 3 + i, v ? '#fff6ea' : '#dcd8cc', v ? '#e8c3a4' : '#92999c'); }
function daglar(g, y, boy, renk, tohum, x0 = -340, x1 = 1440) { g.fillStyle = renk; g.beginPath(); g.moveTo(x0, y + 400); for (let x = x0; x <= x1 + 40; x += 40) g.lineTo(x, y - boy * (0.45 + 0.35 * Math.sin(x * 0.0042 + tohum) + 0.2 * Math.sin(x * 0.0113 + tohum * 2.3))); g.lineTo(x1, y + 400); g.closePath(); g.fill(); }
// taş temelli, ahşap hatıllı köy evi; v=1 iken karanlık, isik: camı yanan
function koyEvi(g, x, y, w, h, v, o = {}) {
  const r = rastgele(Math.round(x * 7 + y)), G = v === 1, C = G ? ['#4c4a68', '#3c3b5a', '#5d5a78', '#46304a'] : v === 2 ? ['#d2b48c', '#b8966e', '#e6cfa8', '#a4583c'] : ['#b9a486', '#9d886a', '#d2c0a0', '#84523c'], lw = Math.max(2, w * 0.012), c = G ? '#231f3c' : 'rgba(62,42,28,0.85)'; g.save(); g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = lw; if (o.baca !== 0) { g.fillStyle = C[1]; g.beginPath(); g.rect(x + w * 0.7, y - h * 1.42, w * 0.1, h * 0.4); g.fill(); g.stroke(); }
  g.fillStyle = gradD(g, y - h, y, [[0, C[2]], [1, C[0]]]); g.beginPath(); g.rect(x, y - h, w, h); g.fill(); g.save(); g.clip(); for (let i = 0; i < 70; i++) { const s = w * (0.03 + 0.045 * r()); g.fillStyle = [C[1], C[0], C[2]][i % 3]; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(x + r() * w, y - r() * h * 0.42, s, s * 0.56, r() * 0.4 - 0.2, 0, 7); g.fill(); g.globalAlpha = 0.3; g.stroke(); } g.globalAlpha = 1; g.fillStyle = G ? '#332c4c' : '#7d5a3e'; for (const q of [0.44, 0.8]) g.fillRect(x, y - h * q, w, h * 0.045); g.fillStyle = 'rgba(30,20,20,0.16)'; g.fillRect(x + w * 0.84, y - h, w * 0.16, h); g.restore(); g.beginPath(); g.rect(x, y - h, w, h); g.stroke();
  // çatı
  g.fillStyle = C[3]; g.beginPath(); g.moveTo(x - w * 0.09, y - h * 0.98); g.lineTo(x + w * 0.16, y - h * 1.34); g.lineTo(x + w * 0.84, y - h * 1.34); g.lineTo(x + w * 1.09, y - h * 0.98); g.closePath(); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(30,14,14,0.3)'; g.lineWidth = lw * 0.8; for (let i = 0; i <= 14; i++) { g.beginPath(); g.moveTo(x + w * (0.16 + 0.68 * i / 14), y - h * 1.34); g.lineTo(x + w * (-0.09 + 1.18 * i / 14), y - h * 0.98); g.stroke(); } g.restore(); g.stroke();
  // kapı ve pencere
  const kx = x + w * (o.kapi === undefined ? 0.2 : o.kapi), kw = w * 0.19, kh = h * 0.52; g.fillStyle = G ? '#2a2342' : '#6b4630'; g.beginPath(); g.roundRect(kx, y - kh, kw, kh, [kw * 0.3, kw * 0.3, 0, 0]); g.fill(); g.stroke(); g.lineWidth = lw * 0.6; for (const q of [0.33, 0.66]) { g.beginPath(); g.moveTo(kx + kw * q, y - kh * 0.96); g.lineTo(kx + kw * q, y); g.stroke(); } g.lineWidth = lw;
  for (const q of (o.pen || [0.55, 0.76])) { const px = x + w * q, py = y - h * 0.72, pw = w * 0.13, ph = h * 0.24; g.fillStyle = o.isik ? '#ffcf74' : G ? '#1d1a36' : '#5a5048'; g.beginPath(); g.rect(px, py, pw, ph); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px + pw / 2, py); g.lineTo(px + pw / 2, py + ph); g.moveTo(px, py + ph / 2); g.lineTo(px + pw, py + ph / 2); g.stroke(); if (o.isik) hale(g, px + pw / 2, py + ph / 2, w * 0.36, '#ffb850', 0.55); } g.restore();
}
function kavak(g, x, y, h, v, tohum) { const r = rastgele(tohum), R = v === 1 ? ['#2f3860', '#3b456e', '#28305a'] : v === 2 ? ['#8fae62', '#a9c274', '#779652'] : ['#c99a45', '#dcb665', '#b3802f']; g.save(); g.strokeStyle = v === 1 ? '#241f3c' : '#6f5238'; g.lineWidth = h * 0.026; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * 0.8); g.stroke(); for (let i = 0; i < 190; i++) { const u = r(), w = h * 0.13 * Math.pow(Math.sin(Math.PI * (0.08 + 0.86 * u)), 0.8), q = r() * 2 - 1; g.fillStyle = R[i % 3]; g.beginPath(); g.ellipse(x + q * w, y - h * (0.14 + 0.86 * u), h * 0.02 + r() * h * 0.014, h * 0.03, 0.3 * q, 0, 7); g.fill(); } g.restore(); }
function ot(g, x0, x1, y0, y1, n, v, tohum) { const r = rastgele(tohum), R = [['#8f8a50', '#a89c5c', '#6e7040'], ['#3f4a72', '#35406a', '#4d5880'], ['#8fae58', '#a8c06c', '#6f9044']][v], L = []; for (let i = 0; i < n; i++) L.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r()]); L.sort((a, b) => a[1] - b[1]); g.lineCap = 'round'; for (const [x, y, q] of L) { const s = 0.5 + (y - 1150) / 700; g.strokeStyle = R[Math.floor(q * 3)]; g.lineWidth = 4 * s; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 4 * s, y); g.quadraticCurveTo(x + k * 7 * s, y - 20 * s, x + k * 13 * s, y - (28 + 12 * q) * s); g.stroke(); } } }
const TOPRAK = [[[0, '#b39c74'], [0.4, '#99805a'], [1, '#6b563b']], [[0, '#4a4c74'], [1, '#22284a']], [[0, '#d0b584'], [0.4, '#b99a68'], [1, '#86693f']]], CAYIR = [[[0, '#a39a66'], [0.5, '#86804e'], [1, '#5f5c36']], [[0, '#3e4872'], [1, '#1d2446']], [[0, '#b3c47a'], [0.5, '#93aa58'], [1, '#64803a']]];
function koySabit(g, v) {                            // köy meydanı: solda köy odası, sağda kızın evi
  gok3(g, v); daglar(g, 960, 260, UZAK3[v], 1.2); g.globalAlpha = 0.9; daglar(g, 1060, 150, YAKIN3[v], 3.4); g.globalAlpha = 1; const L = [[60, 1010, 130, 84], [230, 984, 140, 92], [420, 1000, 126, 80], [600, 972, 150, 96], [800, 1004, 134, 86], [980, 986, 140, 90], [330, 1072, 160, 104], [560, 1066, 150, 98], [740, 1080, 166, 108]]; for (const [x, y, w, h] of L) koyEvi(g, x, y, w, h, v, { pen: [0.6] }); cami(g, 500, 960, 62, v === 1 ? '#43456c' : v === 2 ? '#d8c39c' : '#b3a68c', 1); for (const [x, y, h] of [[196, 1080, 260], [710, 1050, 250], [930, 1080, 290], [520, 1090, 220]]) kavak(g, x, y, h, v, x);
  g.fillStyle = gradD(g, 1090, 2200, CAYIR[v]); g.beginPath(); g.moveTo(-340, 1130); g.quadraticCurveTo(540, 1070, 1440, 1130); g.lineTo(1440, 2300); g.lineTo(-340, 2300); g.closePath(); g.fill(); g.fillStyle = gradD(g, 1100, 2200, TOPRAK[v]); g.beginPath(); g.moveTo(500, 1098); g.quadraticCurveTo(420, 1240, 120, 1420); g.quadraticCurveTo(-120, 1640, -200, 2300); g.lineTo(1240, 2300); g.quadraticCurveTo(1080, 1560, 860, 1400); g.quadraticCurveTo(620, 1240, 580, 1098); g.closePath(); g.fill();
  const r = rastgele(5); for (let i = 0; i < 130; i++) { const y = 1160 + 900 * Math.pow(r(), 1.3), k = (y - 1100) / 1000; g.fillStyle = v === 1 ? 'rgba(20,22,50,0.3)' : 'rgba(92,70,44,0.28)'; g.beginPath(); g.ellipse(540 + (r() - 0.5) * 1100 * (0.15 + k), y, 10 + 22 * k, 3 + 5 * k, 0, 0, 7); g.fill(); } ot(g, -320, 60, 1200, 1700, 34, v, 8); ot(g, 960, 1400, 1240, 1800, 34, v, 9);
  kavak(g, -90, 1300, 640, v, 21); koyEvi(g, -40, 1330, 380, 262, v, { kapi: 0.62, pen: [0.12, 0.36], isik: 0 }); koyEvi(g, 730, 1350, 340, 236, v, { kapi: 0.16, pen: [0.5, 0.74] }); kavak(g, 1170, 1350, 700, v, 34);
}
const koy = (ctx, t, v = 0) => { ctx.drawImage(onbellek('koy' + v, 1780, 2640, g => { g.translate(340, 320); koySabit(g, v); }), -340, -320); if (v === 1) yildizlar(ctx, t, -320, -300, 1720, 1080, 120, 6, 0.9); };
const camYak = (ctx, L, a, t) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; for (const [x, y, w, h] of L) { ctx.fillStyle = '#ffcf74'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4); ctx.strokeStyle = '#3a2a3c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x + w / 2, y + h / 2, 150 + 8 * Math.sin(t * 6), '#ffb850', 0.7); ctx.restore(); } ctx.restore(); };
const CAM_ODA = [[5.6, 1141, 49, 63], [96.8, 1141, 49, 63]], CAM_KIZ = [[900, 1180, 44, 57], [981.6, 1180, 44, 57]];
// köyün dışı: uzayıp giden taşra yolu (x −320..2100); köy solda uzakta
function kirSabit(g) {
  gok3(g, 0, -340, 2140); daglar(g, 980, 280, UZAK3[0], 2.1, -340, 2140); daglar(g, 1080, 150, '#a09a72', 4.4, -340, 2140); for (const [x, y, w, h] of [[-250, 1120, 120, 78], [-110, 1104, 130, 84], [40, 1124, 120, 76], [-190, 1160, 140, 90], [-20, 1168, 130, 84]]) koyEvi(g, x, y, w, h, 0, { pen: [0.6] }); cami(g, -60, 1096, 52, '#b3a68c', 1); for (const [x, h] of [[150, 260], [214, 220], [-280, 240]]) kavak(g, x, 1170, h, 0, x + 400);
  g.fillStyle = gradD(g, 1130, 2200, CAYIR[0]); g.beginPath(); g.moveTo(-340, 1180); g.bezierCurveTo(400, 1130, 1200, 1190, 2140, 1140); g.lineTo(2140, 2300); g.lineTo(-340, 2300); g.closePath(); g.fill(); g.strokeStyle = 'rgba(96,84,46,0.3)'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(500 + i * 70, 1172); g.quadraticCurveTo(620 + i * 110, 1230, 700 + i * 170, 1330); g.stroke(); }
  g.fillStyle = gradD(g, 1320, 1760, [[0, '#c0a67a'], [0.5, '#a98e64'], [1, '#8d7350']]); g.beginPath(); g.moveTo(-340, 1360); g.bezierCurveTo(300, 1330, 1300, 1390, 2140, 1340); g.lineTo(2140, 1700); g.bezierCurveTo(1300, 1760, 300, 1680, -340, 1730); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,60,38,0.32)'; g.lineWidth = 12; for (const y of [1440, 1590]) { g.beginPath(); g.moveTo(-340, y + 10); g.bezierCurveTo(300, y - 16, 1300, y + 30, 2140, y - 10); g.stroke(); } const r = rastgele(6); for (let i = 0; i < 130; i++) { const x = -330 + r() * 2460, y = 1365 + r() * 320; g.fillStyle = ['#cdb68c', '#8a7050', '#b89c70'][i % 3]; g.beginPath(); g.ellipse(x, y, 5 + r() * 9, 3 + r() * 4, 0, 0, 7); g.fill(); } ot(g, -320, 2120, 1230, 1350, 60, 0, 11); ot(g, -320, 2120, 1740, 2100, 70, 0, 12); for (const [x, h] of [[860, 560], [960, 500], [1880, 640]]) kavak(g, x, 1330, h, 0, x);
}
const kir = (ctx, t) => ctx.drawImage(onbellek('kir', 2480, 2640, g => { g.translate(340, 320); kirSabit(g); }), -340, -320);
// evin avlusu
function avluSabit(g) {
  gok3(g, 0); daglar(g, 940, 240, UZAK3[0], 0.6); for (const [x, y, w, h] of [[-60, 1080, 170, 110], [170, 1062, 180, 118], [420, 1078, 160, 104], [650, 1058, 180, 116], [900, 1080, 170, 110]]) koyEvi(g, x, y, w, h, 0, { pen: [0.6] }); kavak(g, 360, 1100, 380, 0, 3); kavak(g, 850, 1100, 420, 0, 4); g.fillStyle = gradD(g, 1100, 2200, TOPRAK[0]); g.fillRect(-340, 1130, 1780, 1180);
  const r = rastgele(13); g.lineJoin = 'round'; g.fillStyle = '#9d8a6c'; g.fillRect(-340, 1070, 1780, 170); for (let y = 0; y < 4; y++) for (let x = -350 - (y % 2) * 40; x < 1440; x += 84) { g.fillStyle = ['#b39f80', '#a08c6c', '#c2af90', '#94805f'][Math.floor(r() * 4)]; g.strokeStyle = 'rgba(62,44,28,0.55)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x + r() * 6, 1066 + y * 43, 76 + r() * 8, 38, 13); g.fill(); g.stroke(); } g.fillStyle = 'rgba(54,38,24,0.3)'; g.fillRect(-340, 1236, 1780, 16); koyEvi(g, 860, 1330, 560, 520, 0, { kapi: 0.12, pen: [0.5, 0.74] }); kavak(g, -210, 1290, 760, 0, 9);
  for (let i = 0; i < 160; i++) { const y = 1270 + 760 * r(); g.fillStyle = 'rgba(92,70,44,0.26)'; g.beginPath(); g.ellipse(-320 + r() * 1720, y, 12 + r() * 24, 4 + r() * 5, 0, 0, 7); g.fill(); } ot(g, -320, 800, 1246, 1290, 26, 0, 14); ot(g, -320, 1400, 1760, 2060, 40, 0, 15);
}
const avlu3 = (ctx, t) => ctx.drawImage(onbellek('avlu3', 1780, 2640, g => { g.translate(340, 320); avluSabit(g); }), -340, -320);
// kabir başı: tek ağaçlı yamaç
function mezarSabit(g, v) {
  gok3(g, v); daglar(g, 980, 250, UZAK3[v], 2.8); daglar(g, 1070, 140, YAKIN3[v], 5.1); for (const [x, y, w, h] of [[-120, 1110, 110, 72], [10, 1098, 120, 78], [140, 1114, 104, 68], [60, 1140, 120, 78]]) koyEvi(g, x, y, w, h, v, { pen: [0.6] }); for (const [x, h] of [[-170, 220], [260, 200]]) kavak(g, x, 1150, h, v, x + 500);
  g.fillStyle = gradD(g, 1130, 2200, CAYIR[v]); g.beginPath(); g.moveTo(-340, 1190); g.bezierCurveTo(200, 1200, 760, 1080, 1440, 1130); g.lineTo(1440, 2300); g.lineTo(-340, 2300); g.closePath(); g.fill(); const T = v === 1 ? ['#5a5c84', '#484a72'] : v === 2 ? ['#e2d6bc', '#c2b190'] : ['#b8b09c', '#968c76']; g.lineJoin = 'round'; for (const [x, y, s, a] of [[640, 1180, 0.6, 0.05], [780, 1160, 0.62, -0.06], [920, 1172, 0.66, 0.08], [1080, 1160, 0.62, -0.03], [1210, 1190, 0.7, 0.05]]) tasBas(g, x, y, s, a, T); ot(g, -320, 1400, 1210, 1400, 70, v, 16); ot(g, -320, 1400, 1700, 2100, 80, v, 17); cicekAgaci(g, 1090, 1420, 1.5, 5, v === 1 ? ['#3a4470', '#465082', '#303a66'] : v === 2 ? BAHAR : GUZ); if (v === 2) { const r = rastgele(3); for (let i = 0; i < 150; i++) { const x = -320 + r() * 1720, y = 1230 + 860 * r(), s = 4 + (y - 1200) / 130; g.fillStyle = ['#fff6ea', '#f4b6bc', '#f7d57a', '#e98f98'][i % 4]; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = '#e9b23e'; g.beginPath(); g.arc(x, y, s * 0.36, 0, 7); g.fill(); } }
}
function tasBas(g, x, y, s, a, T) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.strokeStyle = 'rgba(52,38,34,0.75)'; g.lineWidth = 6; g.fillStyle = T[0]; g.beginPath(); g.moveTo(-38, 8); g.lineTo(-40, -110); g.quadraticCurveTo(-38, -158, 0, -164); g.quadraticCurveTo(38, -158, 40, -110); g.lineTo(38, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = T[1]; g.beginPath(); g.moveTo(16, 4); g.lineTo(18, -148); g.quadraticCurveTo(36, -140, 36, -110); g.lineTo(34, 4); g.closePath(); g.fill(); g.restore(); }
const mezar = (ctx, t, v = 0) => { ctx.drawImage(onbellek('mezar' + v, 1780, 2640, g => { g.translate(340, 320); mezarSabit(g, v); }), -340, -320); if (v === 1) yildizlar(ctx, t, -320, -300, 1720, 1100, 120, 7, 0.9); };
// taze kabir; c: üstünde açan çiçekler (0..1)
function kabir(g, x, y, s, t, c = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; golge(g, 0, 18, 300, 0.36); tasBas(g, -236, -6, 0.98, -0.03, ['#c9bca2', '#a4967a']); g.strokeStyle = 'rgba(58,38,24,0.8)'; g.lineWidth = 6; g.fillStyle = gradD(g, -96, 34, [[0, '#a98058'], [0.6, '#8a6442'], [1, '#6a4a30']]); g.beginPath(); g.moveTo(-250, 22); g.bezierCurveTo(-230, -70, -120, -104, 0, -100); g.bezierCurveTo(130, -100, 226, -64, 250, 22); g.quadraticCurveTo(0, 60, -250, 22); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); const r = rastgele(9); for (let i = 0; i < 70; i++) { g.fillStyle = ['rgba(60,38,22,0.4)', '#b89066', '#96704a'][i % 3]; g.beginPath(); g.ellipse(-240 + r() * 480, -90 + r() * 130, 6 + r() * 12, 4 + r() * 6, 0, 0, 7); g.fill(); } g.restore(); tasBas(g, 238, 8, 0.6, 0.04, ['#c9bca2', '#a4967a']);
  if (c > 0.01) { const q = rastgele(4); for (let i = 0; i < 46; i++) { const u = q() * 2 - 1, X = u * 226, tepe = -98 * Math.pow(1 - u * u, 0.6), Y = tepe + 6 + q() * (24 - tepe) * 0.9, a = yumusak(sinirla((c * 1.5 - 0.5 * q()) / 0.6)); if (a <= 0.02) continue; const h = 30 * a, b = 10 * a * (0.8 + 0.5 * q()), sl = 3 * Math.sin(t * 1.5 + i); g.strokeStyle = '#6f9044'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + sl * 0.4, Y - h * 0.6, X + sl, Y - h); g.stroke(); g.fillStyle = ['#fff6ea', '#f4b6bc', '#e98f98', '#f7d57a'][i % 4]; for (let k = 0; k < 5; k++) { const A = k * 1.257 + i; g.beginPath(); g.arc(X + sl + Math.cos(A) * b * 0.9, Y - h + Math.sin(A) * b * 0.9, b * 0.72, 0, 7); g.fill(); } g.fillStyle = '#e9b23e'; g.beginPath(); g.arc(X + sl, Y - h, b * 0.5, 0, 7); g.fill(); } } g.restore();
}
// mektep: güneşli pencere, alçak yazı tahtası
function mektepSabit(g) {
  g.fillStyle = gradD(g, -300, 1300, [[0, '#e2cba0'], [0.6, '#efdcb4'], [1, '#e0c698']]); g.fillRect(-340, -320, 1780, 1640); const r = rastgele(8); for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,110,64,0.07)' : 'rgba(255,250,230,0.14)'; g.beginPath(); g.ellipse(-330 + r() * 1760, -300 + r() * 1580, 30 + r() * 80, 10 + r() * 20, r(), 0, 7); g.fill(); } g.fillStyle = '#7a5236'; for (let i = 0; i < 8; i++) g.fillRect(-340 + i * 250, -320, 60, 420); g.fillStyle = '#8d6442'; g.fillRect(-340, 90, 1780, 40); g.lineJoin = 'round';
  g.fillStyle = '#6d4a30'; g.beginPath(); g.roundRect(170, 420, 330, 430, [160, 160, 8, 8]); g.fill(); g.fillStyle = gradD(g, 440, 840, [[0, '#a9d3dc'], [0.6, '#e9efd2'], [1, '#cfdc9c']]); g.beginPath(); g.roundRect(192, 442, 286, 398, [140, 140, 4, 4]); g.fill(); g.strokeStyle = '#6d4a30'; g.lineWidth = 14; g.beginPath(); g.moveTo(335, 444); g.lineTo(335, 838); g.moveTo(194, 660); g.lineTo(476, 660); g.stroke(); g.fillStyle = '#94683f'; g.fillRect(146, 846, 378, 28);
  g.fillStyle = '#6d4a30'; g.beginPath(); g.roundRect(640, 470, 470, 330, 14); g.fill(); g.fillStyle = '#33483f'; g.beginPath(); g.roundRect(662, 492, 426, 286, 8); g.fill(); g.strokeStyle = 'rgba(244,240,222,0.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(720, 690); g.lineTo(760, 560); g.lineTo(800, 690); g.moveTo(736, 648); g.lineTo(784, 648); g.stroke(); g.beginPath(); g.moveTo(850, 560); g.lineTo(850, 690); g.moveTo(850, 562); g.quadraticCurveTo(912, 566, 902, 610); g.quadraticCurveTo(896, 622, 852, 622); g.quadraticCurveTo(924, 624, 912, 672); g.quadraticCurveTo(900, 692, 850, 690); g.stroke(); g.beginPath(); g.arc(1006, 625, 62, -0.8, 0.8, true); g.stroke();
  g.fillStyle = gradD(g, 1290, 2300, [[0, '#a5744a'], [1, '#6f4a2e']]); g.fillRect(-340, 1300, 1780, 1020); g.strokeStyle = 'rgba(56,32,18,0.3)'; g.lineWidth = 5; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(540 + i * 104, 1300); g.lineTo(540 + i * 250, 2300); g.stroke(); } g.fillStyle = '#7a5236'; g.fillRect(-340, 1274, 1780, 32);
}
const mektep = (ctx, t) => { ctx.drawImage(onbellek('mektep', 1780, 2640, g => { g.translate(340, 320); mektepSabit(g); }), -340, -320); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(22px)'; ctx.fillStyle = `rgba(255,240,196,${0.24 + 0.03 * Math.sin(t)})`; ctx.beginPath(); ctx.moveTo(192, 460); ctx.lineTo(478, 460); ctx.lineTo(900, 1720); ctx.lineTo(420, 1720); ctx.closePath(); ctx.fill(); ctx.restore(); };
function siraRahle(g, x, y, w, h = 190) {      // önü kapaklı alçak yazı sırası
  g.save(); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 6; golge(g, x, y + 80 + h, w * 0.62, 0.34); g.fillStyle = gradD(g, y + 60, y + 80 + h, [[0, '#8f6239'], [1, '#6b4527']]); g.beginPath(); g.rect(x - w * 0.46, y + 60, w * 0.92, 20 + h); g.fill(); g.stroke(); g.strokeStyle = 'rgba(48,28,16,0.45)'; g.lineWidth = 4; const n = Math.max(2, Math.round(w / 165)); for (let i = 0; i < n; i++) { const a = x - w * 0.43 + (w * 0.86) * i / n + 8, b = w * 0.86 / n - 16; g.beginPath(); g.roundRect(a, y + 100, b, h - 36, 12); g.stroke(); g.beginPath(); g.arc(a + b / 2, y + 100 + (h - 36) / 2, Math.min(b, h) * 0.22, 0, 7); g.stroke(); }
  g.strokeStyle = KONTUR; g.lineWidth = 6; g.fillStyle = gradD(g, y - 20, y + 60, [[0, '#c1905c'], [1, '#96683e']]); g.beginPath(); g.moveTo(x - w * 0.5, y + 46); g.lineTo(x - w * 0.45, y - 22); g.lineTo(x + w * 0.45, y - 22); g.lineTo(x + w * 0.5, y + 46); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#85592f'; g.beginPath(); g.rect(x - w * 0.5, y + 46, w, 30); g.fill(); g.stroke(); g.restore();
}
// rüyadaki bahçe: nur ufkundan gelen süt beyazı ırmak
function cennetSabit(g) {
  g.fillStyle = gradD(g, -320, 1140, [[0, '#7cc3c8'], [0.32, '#b5dccb'], [0.6, '#f0edca'], [0.84, '#fff3cd'], [1, '#fffdf0']]); g.fillRect(-340, -320, 1780, 1500); const r = rastgele(27); for (let i = 0; i < 12; i++) bulut(g, -300 + r() * 1700, -120 + r() * 760, 0.9 + r(), 0.5 + 0.3 * r(), 3 + i, '#fffdf4', '#f4dcc0'); hale(g, 540, 1040, 900, '#fffbe4', 1); hale(g, 540, 1060, 460, '#ffffff', 1); g.globalAlpha = 0.6; daglar(g, 1040, 170, '#bfdcb4', 1.7); g.globalAlpha = 0.85; daglar(g, 1090, 110, '#a6cf98', 4.0); g.globalAlpha = 1; hale(g, 540, 1070, 420, '#fffef0', 0.95);
  for (const s of [-1, 1]) { g.fillStyle = gradD(g, 1080, 2200, [[0, '#cfe6a0'], [0.3, '#a5cf7a'], [1, '#5f9c52']]); g.beginPath(); g.moveTo(540 + s * 30, 1090); g.lineTo(540 + s * 1000, 1080); g.lineTo(540 + s * 1000, 2320); g.lineTo(540 + s * 480, 2320); g.bezierCurveTo(540 + s * 560, 1800, 540 + s * 200, 1560, 540 + s * 230, 1400); g.bezierCurveTo(540 + s * 240, 1260, 540 + s * 70, 1210, 540 + s * 30, 1090); g.closePath(); g.fill(); }
  const A = []; for (const s of [-1, 1]) for (const [d, y, q] of [[330, 1190, 0.42], [560, 1230, 0.6], [720, 1330, 0.86]]) A.push([540 + s * d, y, q]); A.sort((a, b) => a[1] - b[1]); A.forEach(([x, y, q], i) => cicekAgaci(g, x, y, q, 5 + i, i % 2 ? BAHAR : ['#fff3c4', '#f7dc8a', '#fffbe6', '#ecc668', '#ffe9a6'])); for (let i = 0; i < 420; i++) { const s = r() < 0.5 ? -1 : 1, y = 1200 + 900 * Math.pow(r(), 1.1), k = (y - 1100) / 900, x = 540 + s * (270 + 30 * k + r() * 620); const b = 3 + 9 * k; g.strokeStyle = '#6fa757'; g.lineWidth = 1 + 3 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - b * 2.6); g.stroke(); g.fillStyle = ['#ffffff', '#ffc9cf', '#ffe48e', '#c9b8f0', '#ff9fae'][i % 5]; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.257) * b * 0.8, y - b * 2.6 + Math.sin(q * 1.257) * b * 0.8, b * 0.62, 0, 7); g.fill(); } g.fillStyle = '#f2b93c'; g.beginPath(); g.arc(x, y - b * 2.6, b * 0.42, 0, 7); g.fill(); }
}
function kevserYol(c) { c.beginPath(); c.moveTo(512, 1088); c.bezierCurveTo(470, 1210, 300, 1260, 310, 1400); c.bezierCurveTo(340, 1560, -20, 1800, 60, 2320); c.lineTo(1020, 2320); c.bezierCurveTo(1100, 1800, 740, 1560, 770, 1400); c.bezierCurveTo(780, 1260, 610, 1210, 568, 1088); c.closePath(); }
function cennet(ctx, t) {
  ctx.fillStyle = '#fffdf0'; ctx.fillRect(-340, 1000, 1780, 1320); ctx.save(); kevserYol(ctx); ctx.fillStyle = gradD(ctx, 1090, 2200, [[0, '#ffffff'], [0.14, '#eefaf4'], [0.4, '#b4e4df'], [1, '#78c6c8']]); ctx.fill(); ctx.clip(); const r = rastgele(12); ctx.lineCap = 'round'; for (let i = 0; i < 70; i++) { const v = (r() + t * 0.045 * (0.7 + r())) % 1, y = 1100 + 1100 * v * v, k = (y - 1090) / 1100, w = (20 + 110 * r()) * (0.2 + k), x = 540 + (r() - 0.5) * (90 + 900 * Math.pow(k, 0.7)); ctx.strokeStyle = `rgba(255,255,255,${0.85 * Math.sin(v * Math.PI)})`; ctx.lineWidth = 2 + 6 * k; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + 8 * k + 3 * Math.sin(t * 2 + i), x + w, y); ctx.stroke(); } ctx.restore();
  ctx.drawImage(onbellek('cennet', 1780, 2640, g => { g.translate(340, 320); cennetSabit(g); g.globalCompositeOperation = 'destination-out'; kevserYol(g); g.fill(); g.globalCompositeOperation = 'source-over'; }), -340, -320); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 7; kevserYol(ctx); ctx.stroke(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 1090, 520 + 16 * Math.sin(t * 1.2), '#fffbe0', 0.8); ctx.restore(); const q = rastgele(33); for (let i = 0; i < 26; i++) { const y = 1130 + 900 * q(), k = (y - 1090) / 1000; parilti(ctx, 540 + (q() - 0.5) * (120 + 760 * k), y, 6 + 14 * k, 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7), '#ffffff'); }
}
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

const PEN = [[96, 440, 250, 470], [700, 440, 250, 470]];

