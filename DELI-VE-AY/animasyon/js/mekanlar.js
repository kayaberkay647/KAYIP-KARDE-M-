// DELİ VE AY — tarihî mekânlar: mehtaplı gecede eski çarşı, dükkân önündeki peyke, çağların üstünden geçen ay, şehre bakan dam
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
function damOn(g) {                       // öndeki düz dam: kerpiç korkuluk, kilim, saksılar (taban y 1500+)
  const r = rastgele(6); g.lineJoin = 'round'; g.strokeStyle = 'rgba(70,40,26,0.75)'; g.lineWidth = 5; g.fillStyle = gradD(g, 1392, 1520, [[0, '#e9c493'], [1, '#c0946a']]); g.beginPath(); g.rect(-320, 1396, 1720, 130); g.fill(); g.stroke(); g.fillStyle = '#f2d3a2'; g.beginPath(); g.roundRect(-330, 1380, 1740, 34, 8); g.fill(); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,56,36,0.3)'; for (let i = 0; i < 40; i++) { const x = -310 + r() * 1700, y = 1424 + r() * 84; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 6); g.stroke(); }
  g.fillStyle = gradD(g, 1520, 2150, [[0, '#d9b084'], [1, '#8d6547']]); g.fillRect(-320, 1522, 1720, 640); tasDoseme(g, -340, 1420, 1524, 2150, ['#d4a97c', '#c4976c', '#dfb98c', '#b98d64'], 'rgba(90,56,36,0.3)', 8, 34, 9);
  haliCiz(g, 196, 884, 1560, 1760, 60); saksi(g, 120, 1392, 1.0, 0); saksi(g, 962, 1392, 1.0, 1); saksi(g, 1064, 1394, 0.8, 2);
}
// ---------------------------------------------------------------- eski Mısır: boyalı kum taşı, lotus süsleri (kutsal simge ve yazı kullanılmaz)
const MK2 = 'rgba(78,48,28,0.62)', LAL = '#a5503a', LAC = '#33607c', TUR = '#4a8a7e', ALT = '#d8a845';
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
// ---------------------------------------------------------------- mehtap: dolunay, gece çarşısı, dam, çağlar
const GOKG = [[0, '#1b2748'], [0.35, '#243266'], [0.68, '#4a5088'], [0.88, '#8b749a'], [1, '#bd9698']];
function dolunay(ctx, x, y, r, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r * 5.2, '#bccaf4', 0.40 + 0.03 * Math.sin(t * 1.1)); hale(ctx, x, y, r * 2.1, '#fff4d0', 0.72); ctx.restore();
  ctx.drawImage(onbellek('dolunay', 640, 640, g => { g.translate(320, 320); const R = 300, q = rastgele(12); g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); const f = g.createRadialGradient(-90, -110, 30, 0, 0, R * 1.05); f.addColorStop(0, '#fffdf0'); f.addColorStop(0.6, '#fbf0cc'); f.addColorStop(1, '#e2cd9c'); g.fillStyle = f; g.fillRect(-R, -R, 2 * R, 2 * R); g.filter = 'blur(9px)'; for (const [X, Y, A, B, c] of [[-90, -80, 105, 78, 0.34], [70, -120, 80, 52, 0.28], [110, 10, 88, 96, 0.30], [-40, 60, 74, 48, 0.24], [60, 150, 96, 44, 0.24], [-160, 60, 46, 70, 0.22], [-70, 180, 62, 34, 0.18]]) { g.fillStyle = `rgba(176,150,116,${c})`; g.beginPath(); g.ellipse(X, Y, A, B, 0.4, 0, 7); g.fill(); } g.filter = 'blur(1.5px)'; for (let i = 0; i < 34; i++) { const an = q() * 6.28, d = Math.sqrt(q()) * 270, s = 7 + q() * 20, X = Math.cos(an) * d, Y = Math.sin(an) * d; g.strokeStyle = 'rgba(150,120,84,0.34)'; g.lineWidth = 4; g.fillStyle = 'rgba(190,162,120,0.22)'; g.beginPath(); g.arc(X, Y, s, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,253,238,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, s, 0.4, 2.4); g.stroke(); } g.restore(); }), x - r * 1.0667, y - r * 1.0667, r * 2.1333, r * 2.1333); ctx.restore();
}
function tulBulut(ctx, x, y, s, a, i) { ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(onbellek('tul' + i, 900, 260, g => { const r = rastgele(40 + i); g.filter = 'blur(20px)'; for (let k = 0; k < 24; k++) { const u = r(), e = Math.sin(u * Math.PI); g.fillStyle = `rgba(${206 + r() * 40},${206 + r() * 30},${240},${0.13 + 0.2 * r()})`; g.beginPath(); g.ellipse(80 + u * 740, 130 + (r() - 0.5) * 70 * e, 70 + r() * 120, (10 + r() * 24) * (0.4 + e), 0, 0, 7); g.fill(); } }), x, y, 900 * s, 260 * s); ctx.restore(); }
// gündüz çizilmiş yapıyı gece ışığına çevirir (yalnız dolu pikseller)
function geceKat(g, x, y, w, h, koyu = 0.62) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(30,38,92,${koyu})`; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
function geceCarsiSabit(g) {                     // saydam gök: x −320..1400
  const r = rastgele(8); g.save(); g.globalAlpha = 1; cami(g, 330, 1300, 120, '#8a7f9c', 2); g.restore(); g.lineWidth = 4; g.strokeStyle = 'rgba(60,40,50,0.6)'; for (const [x, y, w, h, c] of [[-40, 1310, 210, 250, '#c9a878'], [150, 1310, 150, 190, '#d8bb90'], [420, 1310, 240, 260, '#c2a070'], [286, 1310, 160, 150, '#cfb084']]) { g.fillStyle = c; g.beginPath(); g.rect(x, y - h, w, h); g.fill(); g.stroke(); g.fillStyle = '#a5684c'; g.beginPath(); g.moveTo(x - 14, y - h); g.lineTo(x + w * 0.5, y - h - 54); g.lineTo(x + w + 14, y - h); g.closePath(); g.fill(); g.stroke(); }
  dukkanCephe(g, -450, 2, r); dukkanCephe(g, 604, 3, r); dukkanCephe(g, 1070, 1, r); g.fillStyle = '#c9ab7a'; g.fillRect(-330, 1312, 1740, 900); tasDoseme(g, -340, 1420, 1316, 2150, ['#d3b888', '#c8ab7a', '#dac294', '#bfa070'], 'rgba(96,66,38,0.34)', 31, 24, 10);
  geceKat(g); // pencerelerde ve dükkân ağızlarında ışık
  g.save(); for (const [x, y, w, h] of [[10, 1150, 34, 46], [88, 1190, 30, 40], [196, 1200, 30, 40], [478, 1130, 34, 46], [560, 1180, 32, 44], [340, 1220, 28, 36]]) { hale(g, x + w / 2, y + h / 2, 62, '#ffc46c', 0.6); g.fillStyle = '#ffdc94'; g.beginPath(); g.roundRect(x, y, w, h, [w / 2, w / 2, 2, 2]); g.fill(); } g.globalCompositeOperation = 'screen'; hale(g, 834, 1060, 320, '#ffab4e', 0.95); hale(g, 834, 1010, 170, '#ffd890', 0.7); hale(g, 1300, 1080, 220, '#ff9a48', 0.4); for (const px of [834]) hale(g, px, 600, 130, '#ffb45c', 0.5); g.restore();
  // ay ışığı: sol kenarlarda gümüş çizgi, yerde gümüş iz
  g.save(); g.fillStyle = 'rgba(206,218,255,0.5)'; g.fillRect(606, 402, 7, 440); g.fillRect(1072, 380, 6, 440); g.globalCompositeOperation = 'screen'; g.filter = 'blur(30px)'; g.fillStyle = 'rgba(130,150,220,0.42)'; g.beginPath(); g.ellipse(220, 1480, 420, 90, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,170,90,0.36)'; g.beginPath(); g.ellipse(860, 1470, 330, 74, 0, 0, 7); g.fill(); g.restore();
}
function peykeSabit(g) {                         // dükkân önünde halılı tahta sedir: x 350..1040, üstü y 1300
  g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 6; g.fillStyle = '#6f452a'; for (const x of [372, 676, 978]) { g.beginPath(); g.roundRect(x, 1330, 44, 104, 6); g.fill(); g.stroke(); } g.fillStyle = gradD(g, 1290, 1360, [[0, '#b17a4c'], [1, '#7c4d2e']]); g.beginPath(); g.roundRect(346, 1290, 700, 62, 12); g.fill(); g.stroke(); g.strokeStyle = 'rgba(60,32,18,0.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(360, 1322); g.lineTo(1034, 1322); g.stroke();
  g.strokeStyle = KONTUR; g.lineWidth = 5; g.fillStyle = '#9c3f38'; g.beginPath(); g.moveTo(396, 1276); g.lineTo(998, 1276); g.lineTo(1006, 1398); g.lineTo(388, 1398); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#e2c58c'; g.fillRect(380, 1300, 640, 7); g.fillRect(380, 1382, 640, 6); for (let i = 0; i < 9; i++) { const x = 424 + i * 68; g.fillStyle = ['#2f5f6a', '#e2c58c'][i % 2]; g.beginPath(); g.moveTo(x, 1316); g.lineTo(x + 28, 1344); g.lineTo(x, 1372); g.lineTo(x - 28, 1344); g.closePath(); g.fill(); g.fillStyle = ['#e2c58c', '#9c3f38'][i % 2]; g.beginPath(); g.moveTo(x, 1330); g.lineTo(x + 14, 1344); g.lineTo(x, 1358); g.lineTo(x - 14, 1344); g.closePath(); g.fill(); } g.restore(); g.strokeStyle = '#e2c58c'; g.lineWidth = 4; for (let x = 394; x < 1004; x += 13) { g.beginPath(); g.moveTo(x, 1398); g.lineTo(x + 2 * Math.sin(x), 1414); g.stroke(); }
}
const AYYER = [262, 430, 104];
function geceGok(ctx, t, ust = -900, alt = 1330) { ctx.fillStyle = gradD(ctx, ust, alt, GOKG); ctx.fillRect(-420, ust, 1960, alt - ust + 40); yildizlar(ctx, t, -340, ust + 20, 1800, alt - ust - 520, 260, 19, 1); }
function geceCarsiOn(ctx, t) {              // dükkânlar, yer ve peyke (gök hariç)
  ctx.drawImage(onbellek('geceCarsi', 1720, 2350, g => { g.translate(320, 200); geceCarsiSabit(g); }), -320, -200); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 834, 1040, 330, '#ff9f45', 0.16 + 0.05 * Math.sin(t * 7) * Math.sin(t * 2.3)); ctx.restore();
  ctx.drawImage(onbellek('peykeG', 760, 200, g => { g.translate(-320, -1260); peykeSabit(g); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38,40,96,0.34)'; g.fillRect(320, 1260, 760, 200); }), 320, 1260);
}
function geceCarsi(ctx, t, ay = true) {
  geceGok(ctx, t); if (ay) dolunay(ctx, ...AYYER, t); for (const [x, y, s, a, i, v] of [[-300, 500, 1.0, 0.75, 1, 9], [300, 240, 0.9, 0.5, 2, 6], [-100, -260, 1.2, 0.6, 3, 7], [500, -560, 1.1, 0.5, 4, 8]]) tulBulut(ctx, x + v * t, y, s, a, i);
  geceCarsiOn(ctx, t);
}
const geceBulanik = (ctx, t, px, hx, hy, z, ad = '') => bulanikSahne(ctx, `gcarsi${ad}_${px}_${hx}_${hy}_${z}`, g => { g.fillStyle = gradD(g, -900, 1330, GOKG); g.fillRect(-900, -900, 3000, 2300); g.save(); const r = rastgele(3); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,248,224,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(-300 + r() * 1700, -600 + r() * 1500, 1.4 + r() * 3, 0, 7); g.fill(); } g.restore(); const k = document.createElement('canvas'); k.width = 1720; k.height = 2350; const h = k.getContext('2d'); h.translate(320, 200); geceCarsiSabit(h); g.drawImage(k, -320, -200); }, px, hx, hy, z, t, '#ffd08a', 14);
// ---------------- şehre bakan dam: önde yatan kubbeler, ışıklı pencereler
function sehirGece(g) {
  const r = rastgele(27); g.save(); cami(g, 66, 1240, 126, '#51568c', 2); cami(g, 960, 1240, 104, '#5b5c92', 2); g.restore(); g.lineWidth = 3; g.strokeStyle = 'rgba(24,22,60,0.55)'; const ev = (y, n, h0, c, tohum) => { const q = rastgele(tohum); for (let i = 0; i < n; i++) { const w = 90 + q() * 80, x = -330 + i * (1740 / n) + q() * 30, h = h0 * (0.6 + q() * 0.7); g.fillStyle = c[i % c.length]; g.beginPath(); g.rect(x, y - h, w, h + 60); g.fill(); g.stroke(); if (i % 3 === 0) { g.beginPath(); g.ellipse(x + w / 2, y - h, w * 0.46, w * 0.38, 0, Math.PI, 0); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(x - 8, y - h); g.lineTo(x + w / 2, y - h - 34); g.lineTo(x + w + 8, y - h); g.closePath(); g.fill(); g.stroke(); } for (let k = 0; k < 3; k++) if (q() < 0.62) { const X = x + w * (0.2 + 0.26 * k), Y = y - h * (0.25 + 0.4 * q()); hale(g, X + 6, Y + 8, 34, '#ffc46c', 0.65); g.fillStyle = '#ffdc94'; g.beginPath(); g.roundRect(X, Y, 13, 19, [6, 6, 1, 1]); g.fill(); g.fillStyle = c[i % c.length]; } } };
  ev(1270, 18, 90, ['#474b80', '#50528a', '#434678'], 5); ev(1340, 13, 120, ['#3a3d70', '#424578', '#353866'], 9); ev(1420, 10, 130, ['#2f315e', '#363868', '#2a2c56'], 14); g.fillStyle = '#2a2c56'; g.fillRect(-330, 1420, 1740, 200);
}
function mehtap(ctx, t, ay, figur) {
  geceGok(ctx, t, -300, 1300); dolunay(ctx, ...ay, t); for (const [x, y, s, a, i, v] of [[-260, ay[1] + ay[2] * 0.42, 1.0, 0.7, 1, 11], [420, ay[1] - ay[2] * 0.9, 0.9, 0.45, 2, 7], [-200, 120, 1.1, 0.5, 3, 8]]) tulBulut(ctx, x + v * (t % 60), y, s, a, i);
  ctx.drawImage(onbellek('sehirGece', 1740, 1100, g => { g.translate(330, -600); sehirGece(g); }), -330, 600); ctx.drawImage(onbellek('damOnG', 1720, 1100, g => { g.translate(320, -1250); g.save(); g.translate(0, 40); damOn(g); g.restore(); geceKat(g, 0, 0, 0, 0, 0.56); g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(26px)'; g.fillStyle = 'rgba(140,160,230,0.4)'; g.beginPath(); g.ellipse(540, 1640, 460, 80, 0, 0, 7); g.fill(); g.restore(); }), -320, 1250); if (figur) figur(ctx);
}
// ---------------- "binlerce yıldır orada": ay yerinde durur, altından çağlar geçer (kay: 0..2300)
function caglarSabit(g) {
  const r = rastgele(61), K = 'rgba(26,20,54,0.7)'; g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 5; const yz = 1290;
  g.fillStyle = '#5a5488'; g.beginPath(); g.moveTo(0, 1500); g.lineTo(0, 1230); for (let x = 0; x <= 3800; x += 190) g.quadraticCurveTo(x + 95, 1170 + 50 * Math.sin(x * 0.011), x + 190, 1236 + 14 * Math.sin(x * 0.02)); g.lineTo(3800, 1500); g.fill();
  for (const [x, h, w] of [[330, 420, 640], [800, 300, 460], [1080, 190, 300]]) { g.fillStyle = '#6e6496'; g.beginPath(); g.moveTo(x - w / 2, yz); g.lineTo(x, yz - h); g.lineTo(x + w / 2, yz); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a99cc0'; g.beginPath(); g.moveTo(x - w / 2, yz); g.lineTo(x, yz - h); g.lineTo(x - w * 0.06, yz); g.closePath(); g.fill(); g.save(); g.beginPath(); g.moveTo(x - w / 2, yz); g.lineTo(x, yz - h); g.lineTo(x + w / 2, yz); g.closePath(); g.clip(); g.strokeStyle = 'rgba(40,30,70,0.22)'; g.lineWidth = 3; for (let y = yz - h; y < yz; y += 24) { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); } g.restore(); g.strokeStyle = K; g.lineWidth = 5; }
  for (const [x, h, e, i] of [[60, 330, 0.12, 2], [1210, 300, -0.1, 4]]) hurma(g, x, 1330, h, '#2d2750', ['#34386a', '#40447a', '#2b2c58'], e, i);
  { const x = 1700; g.fillStyle = '#8a7fae'; for (let k = 0; k < 3; k++) { g.beginPath(); g.rect(x - 330 + k * 14, yz - 22 * (k + 1) + 4, 660 - 28 * k, 22); g.fill(); g.stroke(); } for (let i = 0; i < 7; i++) { const X = x - 262 + i * 87; const q = g.createLinearGradient(X - 22, 0, X + 22, 0); q.addColorStop(0, '#d6cce2'); q.addColorStop(1, '#756a9c'); g.fillStyle = q; g.beginPath(); g.rect(X - 21, yz - 330, 42, 268); g.fill(); g.stroke(); g.beginPath(); g.rect(X - 30, yz - 348, 60, 18); g.fill(); g.stroke(); g.strokeStyle = 'rgba(40,30,70,0.25)'; g.lineWidth = 3; for (const d of [-8, 4]) { g.beginPath(); g.moveTo(X + d, yz - 326); g.lineTo(X + d, yz - 66); g.stroke(); } g.strokeStyle = K; g.lineWidth = 5; } g.fillStyle = '#9d91bc'; g.beginPath(); g.rect(x - 312, yz - 392, 624, 44); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 330, yz - 392); g.lineTo(x, yz - 500); g.lineTo(x + 330, yz - 392); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(40,30,70,0.25)'; g.beginPath(); g.moveTo(x - 230, yz - 402); g.lineTo(x, yz - 478); g.lineTo(x + 230, yz - 402); g.closePath(); g.fill(); }
  for (const [x, h] of [[1240 + 160, 230], [2080, 260], [2140, 210]]) selvi(g, x, 1330, h, '#2b2c58', 'rgba(150,150,210,0.3)');
  { const x = 2640; g.fillStyle = '#7b7099'; g.beginPath(); g.rect(x - 330, yz - 190, 660, 200); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { g.beginPath(); g.rect(x - 330 + i * 56, yz - 216, 34, 28); g.fill(); g.stroke(); } for (const [d, h, w] of [[-330, 330, 110], [0, 280, 130], [320, 360, 110]]) { const q = g.createLinearGradient(x + d - w / 2, 0, x + d + w / 2, 0); q.addColorStop(0, '#b9adc9'); q.addColorStop(1, '#665b88'); g.fillStyle = q; g.beginPath(); g.rect(x + d - w / 2, yz - h, w, h + 6); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.rect(x + d - w / 2 - 6 + i * (w - 22) / 2, yz - h - 30, 34, 32); g.fill(); g.stroke(); } g.fillStyle = '#ffd68a'; hale(g, x + d, yz - h + 90, 60, '#ffc46c', 0.6); g.fillStyle = '#ffdc94'; g.beginPath(); g.roundRect(x + d - 10, yz - h + 70, 20, 38, [10, 10, 2, 2]); g.fill(); } g.fillStyle = '#3a3260'; g.beginPath(); g.roundRect(x - 40, yz - 120, 80, 130, [40, 40, 0, 0]); g.fill(); g.stroke(); }
  g.save(); cami(g, 3340, yz + 6, 230, '#8a80ae', 2); g.restore(); for (const [x, y] of [[3190, 1246], [3270, 1252], [3340, 1244], [3420, 1252], [3500, 1246]]) { hale(g, x, y, 46, '#ffc46c', 0.7); g.fillStyle = '#ffdc94'; g.beginPath(); g.roundRect(x - 8, y - 14, 16, 26, [8, 8, 1, 1]); g.fill(); }
  g.fillStyle = gradD(g, 1280, 2150, [[0, '#7d6c94'], [0.2, '#5d5280'], [1, '#2b2850']]); g.beginPath(); g.moveTo(0, 2150); g.lineTo(0, 1298); for (let x = 0; x <= 3800; x += 200) g.quadraticCurveTo(x + 100, 1276 + 12 * Math.sin(x), x + 200, 1294); g.lineTo(3800, 2150); g.closePath(); g.fill(); g.filter = 'blur(6px)'; for (let i = 0; i < 160; i++) { const y = 1330 + Math.pow(r(), 1.2) * 760, s = 0.6 + (y - 1300) / 400; g.fillStyle = r() < 0.5 ? 'rgba(20,14,46,0.22)' : 'rgba(190,190,240,0.14)'; g.beginPath(); g.ellipse(r() * 3800, y, (30 + r() * 70) * s, (4 + r() * 6) * s, 0, 0, 7); g.fill(); } g.filter = 'none';
}
// gökte yıldızların dönüşü: ayın çevresinde ışık halkaları
function yildizIz(ctx, x, y, t, a) { if (a <= 0.01) return; const r = rastgele(33); ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 74; i++) { const R = 150 + r() * 1150, a0 = r() * 6.28 + t * 0.34, L = (0.25 + 0.5 * r()) * a; ctx.strokeStyle = `rgba(${230 + r() * 25},${226 + r() * 20},${200 + r() * 55},${(0.22 + 0.5 * r()) * a})`; ctx.lineWidth = 1.6 + r() * 2.6; ctx.beginPath(); ctx.arc(x, y, R, a0 - L, a0); ctx.stroke(); ctx.fillStyle = `rgba(255,250,226,${0.9 * a})`; ctx.beginPath(); ctx.arc(x + Math.cos(a0) * R, y + Math.sin(a0) * R, 2 + r() * 2, 0, 7); ctx.fill(); } ctx.restore(); }

