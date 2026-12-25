// BİR YETİMİN TEBESSÜMÜ — mekânlar: yağmur sonrası çamurlu kasaba yolu, babanın hırkasının asılı olduğu oda, şafakta avlu, yıldızlı gök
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
function asma(ctx, t) {                      // üstte asma çardağı (hafif salınır)
  const c = onbellek('asma', 1500, 620, g => { g.strokeStyle = '#6e4d33'; g.lineCap = 'round'; for (const [a, b, d, e, w] of [[0, 90, 1500, 60, 24], [0, 230, 1500, 190, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const r = rastgele(31); for (let i = 0; i < 24; i++) yaprakKumesi(g, r() * 1500, 40 + r() * 200, 90 + r() * 60, 50 + r() * 40, 62, r, 24, ['#505a2a', '#646f34', '#818643', '#9f9750', '#bfa758']); for (let i = 0; i < 9; i++) { const x = 60 + i * 165 + r() * 50, y = 250 + r() * 90; for (let k = 0; k < 22; k++) { const v = k / 22; g.fillStyle = ['#6d4a66', '#836083', '#5a3a56'][k % 3]; g.beginPath(); g.arc(x + (r() - 0.5) * 54 * (1 - v), y + v * 84, 10, 0, 7); g.fill(); } } });
  ctx.save(); ctx.translate(540, -90); ctx.rotate(Math.sin(t * 0.6) * 0.006); ctx.filter = 'blur(2px)'; ctx.drawImage(c, -750, -30); ctx.restore();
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
function kemer(g, x, y0, y1, w, q = 0) { const a = w / 2 + q, d = y0 - q; g.beginPath(); g.moveTo(x - a, y1); g.lineTo(x - a, d + a * 1.1); g.quadraticCurveTo(x - a * 0.92, d + a * 0.34, x, d); g.quadraticCurveTo(x + a * 0.92, d + a * 0.34, x + a, d + a * 1.1); g.lineTo(x + a, y1); g.closePath(); }
// ---------------------------------------------------------------- eski Mısır: boyalı kum taşı, lotus süsleri (kutsal simge ve yazı kullanılmaz)
const MK2 = 'rgba(78,48,28,0.62)', LAL = '#a5503a', LAC = '#33607c', TUR = '#4a8a7e', ALT = '#d8a845';
// ---------------------------------------------------------------- yağmur sonrası çamurlu kasaba
const YAGMUR_GOK = [[0, '#5e7687'], [0.3, '#8a9a9f'], [0.55, '#c3b9a2'], [0.78, '#ecd3a0'], [1, '#f8e4b6']];
const GUNES_GOK = [[0, '#6fa3b8'], [0.35, '#a5c5c4'], [0.62, '#e6dfbd'], [0.82, '#fbe2a8'], [1, '#fff0c8']];
const EVLER = [[-330, 330, 560, '#a88763', '#6f4334'], [60, 290, 470, '#8f9a8b', '#6a4436'], [400, 320, 610, '#b49a74', '#75473a'], [780, 280, 500, '#98795f', '#643e33'], [1110, 330, 590, '#a3a08c', '#6d4538'], [1500, 300, 480, '#b08d6a', '#734639'], [1850, 330, 620, '#8d8f86', '#66423a'], [2230, 300, 520, '#ae9070', '#6e4335']];
function bulutlar(g, x0, x1, a, ust, alt, tohum) { const r = rastgele(tohum); for (let i = 0; i < 13; i++) bulut(g, x0 + r() * (x1 - x0), -60 + r() * 720, 0.8 + r() * 1.1, a * (0.55 + 0.45 * r()), 3 + i, ust, alt); }
// çamur zemin: tekerlek izleri, topaklar, su birikintilerinin yatakları
function camurZemin(g, x0, x1, y0, y1, tohum = 4) {
  g.fillStyle = gradD(g, y0, y1, [[0, '#a58462'], [0.16, '#8a6748'], [0.5, '#735338'], [1, '#4d3524']]); g.fillRect(x0, y0, x1 - x0, y1 - y0); const r = rastgele(tohum); g.lineCap = 'round';
  for (const [v, w] of [[0.2, 12], [0.27, 13], [0.46, 20], [0.55, 21], [0.78, 28]]) { const y = y0 + (y1 - y0) * v; for (const [dy, c] of [[0, 'rgba(56,36,22,0.42)'], [w * 0.7, 'rgba(206,172,128,0.28)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = x0; x <= x1; x += 60) { const yy = y + dy + 10 * Math.sin(x * 0.006 + v * 20) + 4 * Math.sin(x * 0.031 + v * 9); x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); } }
  for (let i = 0; i < (x1 - x0) / 9; i++) { const v = Math.pow(r(), 0.85), x = x0 + r() * (x1 - x0), y = y0 + 14 + v * (y1 - y0 - 20), s = 4 + 13 * v; g.fillStyle = 'rgba(52,33,20,0.36)'; g.beginPath(); g.ellipse(x + s * 0.3, y + s * 0.3, s * 1.5, s * 0.5, 0, 0, 7); g.fill(); g.fillStyle = ['#8d6a4a', '#7a593c', '#9b7956'][i % 3]; g.beginPath(); g.ellipse(x, y, s * 1.2, s * 0.55, r() * 0.6 - 0.3, 0, 7); g.fill(); g.fillStyle = 'rgba(240,210,160,0.32)'; g.beginPath(); g.ellipse(x - s * 0.3, y - s * 0.2, s * 0.6, s * 0.18, 0, 0, 7); g.fill(); }
}
function birikinti(ctx, x, y, w, t, gun = 0) {        // göğü yansıtan su birikintisi
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.24); const r = rastgele(Math.round(x * 3 + y)), n = 48, yol = k => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = w * k * (0.86 + 0.16 * Math.sin(a * 3 + x) + 0.08 * Math.sin(a * 5 + y)); i ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(q, 0); } ctx.closePath(); };
  ctx.lineJoin = 'round'; yol(1.1); ctx.fillStyle = 'rgba(48,30,18,0.5)'; ctx.fill(); yol(1); const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, gun ? '#fbe3ae' : '#e2cfa8'); g.addColorStop(0.45, gun ? '#bcd2c8' : '#a8b0aa'); g.addColorStop(1, gun ? '#7fa9b4' : '#66808c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,248,224,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, w * 0.86, 3.6, 5.1); ctx.stroke();
  yol(1); ctx.clip(); for (let i = 0; i < 2; i++) { const u = (t * 0.32 + i * 0.5 + r()) % 1; ctx.strokeStyle = `rgba(255,252,236,${0.5 * (1 - u)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(w * (0.2 - 0.36 * i), w * 0.1, w * 0.6 * u, 0, 7); ctx.stroke(); } ctx.restore();
}
function kasabaSabit(g, gun = 0) {                    // yandan sokak: x −320..2700, zemin çizgisi y=1240
  g.fillStyle = gradD(g, -200, 1200, gun ? GUNES_GOK : YAGMUR_GOK); g.fillRect(-340, -300, 3080, 2600); hale(g, 1500, 900, 900, '#fff0c4', gun ? 0.95 : 0.7); hale(g, 400, 860, 620, '#fbe6b8', 0.6); bulutlar(g, -300, 2700, gun ? 0.55 : 0.85, gun ? '#fffaf0' : '#d8d4c8', gun ? '#d9cba8' : '#8f979a', gun ? 5 : 3);
  g.fillStyle = gun ? '#b9b69a' : '#a39c8c'; g.beginPath(); g.moveTo(-340, 1250); for (let x = -340; x <= 2740; x += 40) g.lineTo(x, 1010 - 60 * Math.sin(x * 0.0027 + 1) - 22 * Math.sin(x * 0.009)); g.lineTo(2740, 1250); g.fill(); cami(g, 1330, 1090, 118, gun ? '#a59c86' : '#8f897f', 2);
  EVLER.forEach(([x, w, h, c, k], i) => { if (i % 3 === 2) selvi(g, x - 44, 1244, 520, '#46583f', 'rgba(190,196,130,0.4)'); ahsapEv(g, x, 1244, w, h, c, k, { lw: 4, pencere: i % 2 ? '#5b4b3f' : '#d9a95c', kapi: '#5f3f2c' }); });
  for (const [x, y] of [[-350, 1244], [360, 1244], [1072, 1244], [1812, 1244]]) { g.fillStyle = '#b9a07c'; g.strokeStyle = 'rgba(60,40,26,0.5)'; g.lineWidth = 4; g.beginPath(); g.rect(x, y - 150, 44, 150); g.fill(); g.stroke(); }
  g.fillStyle = '#9a8f7c'; g.fillRect(-340, 1236, 3080, 30); g.strokeStyle = 'rgba(50,36,26,0.45)'; g.lineWidth = 3; for (let x = -340; x < 2740; x += 74) g.strokeRect(x, 1238, 72, 26); camurZemin(g, -340, 2740, 1264, 2300, 4); const r = rastgele(12); for (let i = 0; i < 70; i++) { const x = -330 + r() * 3040; g.strokeStyle = ['#6f7a45', '#8a9152', '#596538'][i % 3]; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 4, 1270); g.quadraticCurveTo(x + k * 7, 1254, x + k * 11, 1240 - r() * 16); g.stroke(); } }
}
const kasaba = (ctx, t, gun = 0, su = [[130, 1500, 120], [760, 1420, 90], [1210, 1560, 150], [1740, 1450, 110], [2160, 1580, 140]]) => { ctx.drawImage(onbellek('kasaba' + gun, 3080, 2600, g => { g.translate(340, 300); kasabaSabit(g, gun); }), -340, -300); for (const [x, y, w] of su) birikinti(ctx, x, y, w, t, gun); };
// ufka giden çamurlu yol: evlerin arasından, ucunda cami
function derinSabit(g, gun = 0) {
  g.fillStyle = gradD(g, -200, 1120, gun ? GUNES_GOK : YAGMUR_GOK); g.fillRect(-340, -300, 1780, 2600); hale(g, 540, 930, 760, '#fff1c8', gun ? 1 : 0.8); bulutlar(g, -320, 1400, gun ? 0.55 : 0.85, gun ? '#fffaf0' : '#d8d4c8', gun ? '#d9cba8' : '#8f979a', gun ? 8 : 6); g.fillStyle = gun ? '#bcb898' : '#aaa290'; g.beginPath(); g.moveTo(-340, 1150); for (let x = -340; x <= 1440; x += 40) g.lineTo(x, 1000 - 40 * Math.sin(x * 0.004 + 2) - 14 * Math.sin(x * 0.013)); g.lineTo(1440, 1150); g.fill(); cami(g, 540, 1052, 96, gun ? '#a59c86' : '#8f897f', 2);
  camurZemin(g, -340, 1440, 1050, 2300, 9); for (const s of [-1, 1]) { g.fillStyle = gradD(g, 1050, 2200, [[0, '#a8a67c'], [0.4, '#7f8654'], [1, '#4e5738']]); g.beginPath(); g.moveTo(540 + s * 64, 1050); g.lineTo(540 + s * 900, 1050); g.lineTo(540 + s * 1400, 2300); g.lineTo(540 + s * 860, 2300); g.quadraticCurveTo(540 + s * 330, 1420, 540 + s * 64, 1050); g.closePath(); g.fill(); }
  const ev = [[1080, 96, 170, 118], [1112, 140, 250, 186], [1166, 210, 380, 300], [1264, 330, 620, 470]]; ev.forEach(([y, w, h, d], i) => { for (const s of [-1, 1]) { const c = EVLER[(i * 2 + (s > 0 ? 1 : 0)) % 8], x = s < 0 ? 540 - d - w : 540 + d; ahsapEv(g, x, y, w, h, c[3], c[4], { lw: 2 + i * 0.8, pencere: (i + (s > 0)) % 2 ? '#d9a95c' : '#5b4b3f', kapi: '#5f3f2c' }); g.fillStyle = 'rgba(50,34,24,0.22)'; g.beginPath(); g.ellipse(x + w / 2, y + 4, w * 0.62, 9 + 3 * i, 0, 0, 7); g.fill(); } });
  selvi(g, 296, 1120, 260, '#4a5d42', 'rgba(190,196,130,0.4)'); selvi(g, 790, 1126, 280, '#4a5d42', 'rgba(190,196,130,0.4)'); const r = rastgele(3); g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const v = r(), s = r() < 0.5 ? -1 : 1, y = 1070 + 900 * v * v, k = (y - 1050) / 1250, x = 540 + s * (90 + 760 * Math.pow(k, 0.8) + r() * 300 * (0.3 + k)); g.strokeStyle = ['#8f9a56', '#6c7a42', '#a8a864'][i % 3]; g.lineWidth = 2 + 5 * k; for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(x + q * 5 * (0.4 + k), y); g.quadraticCurveTo(x + q * 9 * (0.4 + k), y - 26 * (0.3 + k), x + q * 16 * (0.4 + k), y - 46 * (0.3 + k)); g.stroke(); } }
}
const derinYol = (ctx, t, gun = 0) => { ctx.drawImage(onbellek('derin' + gun, 1780, 2600, g => { g.translate(340, 300); derinSabit(g, gun); }), -340, -300); for (const [x, y, w] of [[570, 1130, 26], [500, 1200, 46], [640, 1300, 74], [360, 1420, 104], [760, 1600, 150], [250, 1780, 190]]) birikinti(ctx, x, y, w, t, gun); };
// gece odası: askıda babanın hırkası, altında boş ayakkabılar, camda ay
function babaOda(ctx, t, isikA = 0) {
  ctx.drawImage(onbellek('babaOda', 1780, 2600, g => { g.translate(340, 300); g.fillStyle = gradD(g, -300, 1300, [[0, '#33304e'], [0.6, '#4d4257'], [1, '#5e4a50']]); g.fillRect(-340, -300, 1780, 1600); const r = rastgele(5); for (let i = 0; i < 240; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,14,34,0.10)' : 'rgba(200,180,200,0.05)'; g.beginPath(); g.ellipse(-340 + r() * 1780, -300 + r() * 1580, 20 + r() * 70, 8 + r() * 18, r(), 0, 7); g.fill(); }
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
// babanın askıdaki hırkası ve sarığı
function asiliHirka(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.rotate(0.012 * Math.sin(t * 0.9)); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 5; const c = '#3d6480', k = '#2e4d66';
  for (const q of [-1, 1]) { g.fillStyle = k; g.beginPath(); g.moveTo(q * 74, 40); g.bezierCurveTo(q * 128, 120, q * 134, 260, q * 118, 352); g.lineTo(q * 66, 356); g.bezierCurveTo(q * 74, 250, q * 70, 170, q * 52, 100); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-60, 10, -84, 46); g.bezierCurveTo(-92, 200, -104, 360, -112, 500); g.quadraticCurveTo(0, 528, 112, 500); g.bezierCurveTo(104, 360, 92, 200, 84, 46); g.quadraticCurveTo(60, 10, 0, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ecdcb6'; g.beginPath(); g.moveTo(-14, 18); g.lineTo(14, 18); g.lineTo(26, 508); g.lineTo(-26, 508); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#d8b25a'; g.lineWidth = 7; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 16, 20); g.lineTo(q * 30, 508); g.stroke(); } g.strokeStyle = 'rgba(16,28,44,0.35)'; g.lineWidth = 5; for (const q of [-66, -46, 50, 72]) { g.beginPath(); g.moveTo(q, 150); g.quadraticCurveTo(q * 1.1, 320, q * 1.24, 490); g.stroke(); }
  g.fillStyle = '#b5603c'; g.strokeStyle = KONTUR; g.lineWidth = 5; g.beginPath(); g.rect(-93, 236, 186, 46); g.fill(); g.stroke(); g.restore();
}

// yıldızlar + samanyolu
function samanyolu(ctx, t, a) {                       // yıldızlar + samanyolu
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(onbellek('samanyolu', 1720, 1300, g => { g.translate(320, 200); g.save(); g.filter = 'blur(34px)'; g.translate(620, 420); g.rotate(-0.74); for (const [w, h, c, q] of [[1100, 150, '#8fa0e0', 0.30], [1000, 90, '#cdbdf0', 0.34], [860, 44, '#fff0dc', 0.34]]) { g.fillStyle = c; g.globalAlpha = q; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); } g.restore(); const r = rastgele(41); for (let i = 0; i < 520; i++) { const u = (r() - 0.5) * 2100, v = (r() + r() + r() - 1.5) * 200, X = 620 + u * Math.cos(-0.74) - v * Math.sin(-0.74), Y = 420 + u * Math.sin(-0.74) + v * Math.cos(-0.74); g.globalAlpha = 0.25 + 0.6 * r(); g.fillStyle = ['#ffffff', '#ffe9c8', '#cfdcff'][i % 3]; g.beginPath(); g.arc(X, Y, 0.8 + r() * 1.5, 0, 7); g.fill(); } }), -320, -200); yildizlar(ctx, t, -320, -200, 1720, 1160, 170, 6, 1); ctx.restore();
}

