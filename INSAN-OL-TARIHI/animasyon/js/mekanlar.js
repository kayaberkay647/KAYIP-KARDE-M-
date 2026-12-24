// İNSAN OL — tarihî mekânlar: eski Mısır taht salonu, Nil kıyısı, saray taraçası (gündüz, fırtına, gece), bakırcı atölyesi ve kapısı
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
function kerpicEv(g, x, y, w, h, renk, koyu, o = {}) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 5, y - h); g.lineTo(x + w - 5, y - h); g.lineTo(x + w + 4, y); g.closePath(); g.fill(); g.fillStyle = koyu; g.beginPath(); g.moveTo(x + w * 0.74, y - h); g.lineTo(x + w - 5, y - h); g.lineTo(x + w + 4, y); g.lineTo(x + w * 0.76, y); g.fill();
  g.fillStyle = renk; for (let k = 0; k <= 5; k++) g.fillRect(x + 2 + k * (w - 22) / 5, y - h - 11, 16, 13); g.fillStyle = koyu; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 18 + k * (w - 36) / 4, y - h + 20, 4.5, 0, 7); g.fill(); }
  g.fillStyle = o.isik || koyu; g.beginPath(); g.roundRect(x + w * 0.16, y - h * 0.56, w * 0.27, h * 0.56, [w * 0.14, w * 0.14, 0, 0]); g.fill(); g.fillStyle = o.pen || koyu; g.beginPath(); g.roundRect(x + w * 0.54, y - h * 0.6, w * 0.13, h * 0.2, [w * 0.07, w * 0.07, 0, 0]); g.fill();
}
function kerpicDuvar(g, x0, y0, w, h, r, ust, alt) { g.fillStyle = gradD(g, y0, y0 + h, [[0, ust], [1, alt]]); g.fillRect(x0, y0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,36,0.07)' : 'rgba(255,236,196,0.10)'; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 20 + r() * 80, 8 + r() * 24, (r() - 0.5) * 0.5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(96,66,40,0.28)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = x0 + r() * w, y = y0 + r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }
function aksam(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r); g.addColorStop(0, '#fff6e0'); g.addColorStop(0.35, hexKar('#ffffff', '#d9b48c', a)); g.addColorStop(1, hexKar('#ffffff', '#5a4868', a)); ctx.fillStyle = g; ctx.fillRect(-900, -900, 3000, 4000); ctx.restore(); }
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
// ---------------------------------------------------------------- 8) havuzlu konak avlusu
const HAVUZ = [540, 1452, 330, 86];
function konakSabit(g) {
  const r = rastgele(71); g.fillStyle = gradD(g, -200, 700, [[0, '#7fa6ba'], [0.6, '#d3d3bb'], [1, '#f6dca8']]); g.fillRect(-320, -200, 1720, 1100); bulut(g, 260, 110, 0.9, 0.8, 4); bulut(g, 860, 210, 0.7, 0.7, 6); hale(g, 860, 60, 700, '#fff2c8', 0.8);
  // iki katlı revaklı cephe
  g.strokeStyle = 'rgba(74,46,28,0.62)'; g.lineWidth = 5; g.lineJoin = 'round'; g.fillStyle = gradD(g, 360, 1270, [[0, '#ecd7aa'], [1, '#c9a878']]); g.beginPath(); g.rect(-330, 360, 1760, 920); g.fill(); g.stroke(); g.fillStyle = '#b5684a'; g.beginPath(); g.moveTo(-340, 362); g.lineTo(-340, 310); g.lineTo(1440, 310); g.lineTo(1440, 362); g.closePath(); g.fill(); g.stroke(); for (let x = -340; x < 1440; x += 34) { g.beginPath(); g.arc(x + 17, 362, 16, 0, Math.PI); g.fillStyle = '#c97a56'; g.fill(); g.lineWidth = 3; g.stroke(); } g.lineWidth = 5;
  for (let i = 0; i < 8; i++) { const c = -230 + i * 220; g.fillStyle = '#6b4a30'; g.beginPath(); g.moveTo(c - 76, 690); g.lineTo(c - 76, 540); g.quadraticCurveTo(c - 70, 440, c, 416); g.quadraticCurveTo(c + 70, 440, c + 76, 540); g.lineTo(c + 76, 690); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); hale(g, c, 640, 130, '#ffcf86', 0.4); g.restore(); g.fillStyle = '#f0e0b8'; g.beginPath(); g.rect(c + 90, 520, 40, 190); g.fill(); g.stroke(); g.fillStyle = '#a87850'; g.fillRect(c - 110, 640, 220, 14); for (let k = 0; k < 9; k++) g.fillRect(c - 104 + k * 25, 652, 8, 56); }
  g.fillStyle = '#d9b878'; g.beginPath(); g.rect(-330, 706, 1760, 34); g.fill(); g.stroke(); g.fillStyle = '#3f8a88'; g.fillRect(-330, 740, 1760, 44); g.fillStyle = '#f0d28a'; for (let i = 0; i < 44; i++) { const X = -310 + i * 40; g.beginPath(); g.moveTo(X - 12, 762); g.lineTo(X, 748); g.lineTo(X + 12, 762); g.lineTo(X, 776); g.fill(); }
  for (let i = 0; i < 6; i++) { const c = -230 + i * 310; if (Math.abs(c - 540) < 200 && 0) continue; g.fillStyle = gradD(g, 820, 1270, [[0, '#5a3e28'], [1, '#8a6a48']]); g.beginPath(); g.moveTo(c - 112, 1276); g.lineTo(c - 112, 1000); g.quadraticCurveTo(c - 104, 860, c, 824); g.quadraticCurveTo(c + 104, 860, c + 112, 1000); g.lineTo(c + 112, 1276); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); hale(g, c, 1120, 170, '#ffd08a', 0.35); g.restore(); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; g.strokeStyle = k % 2 ? '#b0704e' : '#f3e6c6'; g.lineWidth = 20; g.beginPath(); g.moveTo(c + Math.cos(a) * 114, 986 + Math.sin(a) * 158); g.lineTo(c + Math.cos(a) * 134, 986 + Math.sin(a) * 180); g.stroke(); } g.strokeStyle = 'rgba(74,46,28,0.62)'; g.lineWidth = 5; g.fillStyle = gradD(g, 1000, 1276, [[0, '#f5ead0'], [1, '#dcc8a0']]); g.beginPath(); g.rect(c + 136, 1000, 38, 276); g.fill(); g.stroke(); g.fillStyle = '#d9c497'; g.beginPath(); g.roundRect(c + 124, 974, 62, 28, 5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(c + 126, 1256, 58, 24, 4); g.fill(); g.stroke(); }
  // sarmaşık gül
  for (const [x, y, w, h, n] of [[-120, 720, 190, 120, 420], [1140, 720, 200, 130, 460], [-240, 980, 100, 200, 260], [1290, 980, 110, 210, 260]]) { yaprakKumesi(g, x, y, w, h, n, r, 11); for (let i = 0; i < n / 10; i++) { const a = r() * 6.28, q = Math.sqrt(r()); g.fillStyle = ['#d9566a', '#f0a0a4', '#f7d2c8'][i % 3]; g.beginPath(); g.arc(x + Math.cos(a) * w * q, y + Math.sin(a) * h * q, 8 + r() * 5, 0, 7); g.fill(); } }
  // zemin
  g.fillStyle = gradD(g, 1274, 2150, [[0, '#cdb084'], [1, '#e0c696']]); g.fillRect(-320, 1274, 1720, 900); tasDoseme(g, -340, 1420, 1278, 2150, ['#d9be90', '#ceb182', '#e0c89c', '#c8a878'], 'rgba(96,66,38,0.3)', 23, 30, 11);
  g.save(); g.filter = 'blur(13px)'; for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(92,60,34,0.15)' : 'rgba(255,244,210,0.4)'; g.beginPath(); g.ellipse(-300 + r() * 1700, 1300 + r() * 800, 50 + r() * 110, 9 + r() * 18, 0, 0, 7); g.fill(); } g.restore();
}
function havuzCiz(ctx, t, fis = 1) { const [x, y, a, b] = HAVUZ, yol = (q, h = 0) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const w = (i + 0.5) * Math.PI / 4; ctx.lineTo(x + Math.cos(w) * (a + q) * 1.06, y + h + Math.sin(w) * (b + q * 0.3) * 1.06); } ctx.closePath(); }; ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(74,46,28,0.65)'; ctx.lineWidth = 5; yol(44, 30); ctx.fillStyle = '#b8955f'; ctx.fill(); ctx.stroke(); yol(44); ctx.fillStyle = '#f0e0ba'; ctx.fill(); ctx.stroke(); yol(0); ctx.fillStyle = gradD(ctx, y - b, y + b, [[0, '#2f7f88'], [1, '#6fc0bd']]); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(236,255,250,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const Y = y - b + 14 + i * 20, X = x + 200 * Math.sin(i * 2.2 + t * 0.4); ctx.beginPath(); ctx.moveTo(X - 60, Y); ctx.quadraticCurveTo(X, Y + 5 * Math.sin(t * 2 + i), X + 60, Y); ctx.stroke(); } for (const k of [0, 0.5]) halkalar(ctx, x, y, a * 0.8, (t * 0.5 + k) % 1, 0.27, '#eafffb'); ctx.restore(); if (!fis) { ctx.restore(); return; }
  ctx.fillStyle = '#efe0ba'; ctx.beginPath(); ctx.moveTo(x - 16, y + 6); ctx.lineTo(x - 9, y - 60); ctx.lineTo(x + 9, y - 60); ctx.lineTo(x + 16, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, y - 62, 58, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(214,250,248,0.9)'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const q = (i - 3) / 3, h = 52 + 8 * Math.sin(t * 5 + i); ctx.beginPath(); ctx.moveTo(x, y - 74); ctx.quadraticCurveTo(x + q * 44, y - 74 - h, x + q * 84, y - 6); ctx.stroke(); } ctx.restore(); }
function konak(ctx, t, o = {}) { ctx.drawImage(onbellek('konak', 1720, 2350, g => { g.translate(320, 200); konakSabit(g); }), -320, -200); if (o.havuz !== 0) havuzCiz(ctx, t); }
function minderCiz(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(58,30,18,0.8)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.fillStyle = '#7a4a6a'; ctx.beginPath(); ctx.roundRect(-150, -300, 300, 210, 48); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#e0c07a'; ctx.lineWidth = 5; ctx.strokeRect(-116, -264, 232, 140); yildiz8(ctx, 0, -194, 42, '#e0c07a', '#7a4a6a'); ctx.strokeStyle = 'rgba(58,30,18,0.8)'; ctx.lineWidth = 6; ctx.fillStyle = '#a4483f'; ctx.beginPath(); ctx.moveTo(-210, -84); ctx.quadraticCurveTo(0, -128, 210, -84); ctx.quadraticCurveTo(236, -40, 206, -4); ctx.quadraticCurveTo(0, 22, -206, -4); ctx.quadraticCurveTo(-236, -40, -210, -84); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(70,20,18,0.35)'; ctx.beginPath(); ctx.ellipse(0, -74, 120, 20, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e0c07a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-216, -40); ctx.quadraticCurveTo(0, -14, 216, -40); ctx.stroke(); ctx.restore(); }
function basak(ctx, x, y, h, e, k, c) { const X = x + e, Y = y - h; ctx.strokeStyle = c[1]; ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + e * 0.2, y - h * 0.6, X, Y); ctx.stroke(); const a = Math.atan2(e * 1.5, h * 0.8); ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = c[0]; ctx.strokeStyle = c[2]; ctx.lineWidth = 1.6 * k; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 7 * k, -i * 12 * k, 6 * k, 10.5 * k, s * 0.42, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, -76 * k, 5.6 * k, 11 * k, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1.8 * k; for (const q of [-0.3, -0.1, 0.1, 0.3]) { ctx.beginPath(); ctx.moveTo(q * 20 * k, -66 * k); ctx.lineTo(q * 70 * k, -122 * k); ctx.stroke(); } ctx.restore(); }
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
function lotusCicek(g, x, y, s, r1 = LAC, r2 = ALT) { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2.4; g.strokeStyle = MK2; for (const [a, r] of [[-0.95, r1], [0.95, r1], [-0.48, r2], [0.48, r2], [0, r1]]) { g.save(); g.rotate(a); g.fillStyle = r; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-15, -28, 0, -54); g.quadraticCurveTo(15, -28, 0, 0); g.fill(); g.stroke(); g.restore(); } g.fillStyle = TUR; g.beginPath(); g.arc(0, 0, 8, Math.PI, 0); g.fill(); g.stroke(); g.restore(); }
function lotusBant(g, x0, x1, y, h) { g.fillStyle = '#ead7a8'; g.fillRect(x0, y, x1 - x0, h); g.strokeStyle = MK2; g.lineWidth = 2; for (const [q, w, r] of [[0, 0.1, LAC], [0.1, 0.05, ALT], [0.85, 0.05, ALT], [0.9, 0.1, LAL]]) { g.fillStyle = r; g.fillRect(x0, y + q * h, x1 - x0, w * h); } const a = h * 0.95; for (let x = x0 + a / 2, i = 0; x < x1; x += a, i++) { lotusCicek(g, x, y + h * 0.82, h / 92, i % 2 ? LAL : LAC, i % 2 ? ALT : TUR); g.strokeStyle = 'rgba(74,138,126,0.8)'; g.lineWidth = h * 0.035; g.beginPath(); g.arc(x + a / 2, y + h * 0.84, a * 0.42, Math.PI, 0); g.stroke(); } }
// papirüs başlıklı boyalı sütun
function papirus(g, x, y0, y1, w) {
  const h = y1 - y0, k = w * 0.62, gov = () => { g.beginPath(); g.moveTo(x - w * 0.42, y0 + k * 1.5); g.bezierCurveTo(x - w * 0.52, y0 + h * 0.4, x - w * 0.54, y0 + h * 0.8, x - w * 0.46, y1 - w * 0.2); g.lineTo(x + w * 0.46, y1 - w * 0.2); g.bezierCurveTo(x + w * 0.54, y0 + h * 0.8, x + w * 0.52, y0 + h * 0.4, x + w * 0.42, y0 + k * 1.5); g.closePath(); };
  g.lineJoin = 'round'; g.strokeStyle = MK2; g.lineWidth = Math.max(3, w * 0.03); g.fillStyle = '#cdb07c'; g.beginPath(); g.ellipse(x, y1 - w * 0.08, w * 0.72, w * 0.17, 0, 0, 7); g.fill(); g.stroke();
  gov(); const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, '#d9bd86'); q.addColorStop(0.3, '#f3e2b8'); q.addColorStop(0.65, '#dcc08a'); q.addColorStop(1, '#a98757'); g.fillStyle = q; g.fill(); g.save(); g.clip();
  const bant = (y, b, r) => { g.fillStyle = r; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + w * 0.12, x + w, y); g.lineTo(x + w, y + b); g.quadraticCurveTo(x, y + b + w * 0.12, x - w, y + b); g.closePath(); g.fill(); };
  for (const [v, r1, r2] of [[0.0, LAC, ALT], [0.33, LAL, ALT], [0.7, TUR, ALT]]) { const y = y0 + k * 1.5 + v * (h - k * 1.8); for (let i = 0; i < 5; i++) bant(y + i * w * 0.13, w * 0.1, i % 2 ? r2 : r1); }
  for (let i = -3; i <= 3; i++) lotusCicek(g, x + i * w * 0.27, y0 + k * 1.5 + 0.33 * (h - k * 1.8) - w * 0.1, w / 260, LAC, ALT);
  for (let i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? 'rgba(74,138,126,0.75)' : 'rgba(216,168,69,0.7)'; g.beginPath(); g.moveTo(x + i * w * 0.13, y1); g.quadraticCurveTo(x + i * w * 0.12 - w * 0.07, y1 - w * 0.5, x + i * w * 0.12, y1 - w * 0.95); g.quadraticCurveTo(x + i * w * 0.12 + w * 0.07, y1 - w * 0.5, x + i * w * 0.13, y1); g.fill(); }
  const s = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); s.addColorStop(0, 'rgba(70,40,30,0.16)'); s.addColorStop(0.3, 'rgba(255,240,200,0.10)'); s.addColorStop(0.6, 'rgba(70,40,30,0.10)'); s.addColorStop(1, 'rgba(60,34,30,0.48)'); g.fillStyle = s; g.fillRect(x - w, y0, w * 2, h); g.restore(); gov(); g.stroke();
  const bas = () => { g.beginPath(); g.moveTo(x - w * 0.42, y0 + k * 1.52); g.bezierCurveTo(x - w * 0.5, y0 + k * 0.9, x - w * 0.62, y0 + k * 0.6, x - w * 0.88, y0 + k * 0.34); g.lineTo(x + w * 0.88, y0 + k * 0.34); g.bezierCurveTo(x + w * 0.62, y0 + k * 0.6, x + w * 0.5, y0 + k * 0.9, x + w * 0.42, y0 + k * 1.52); g.closePath(); };
  bas(); g.fillStyle = '#e3cb96'; g.fill(); g.save(); g.clip(); for (let i = -5; i <= 5; i++) { g.fillStyle = [TUR, LAC, LAL][(i + 6) % 3]; g.beginPath(); g.moveTo(x + i * w * 0.075, y0 + k * 1.55); g.quadraticCurveTo(x + i * w * 0.13 - w * 0.08, y0 + k * 0.9, x + i * w * 0.17, y0 + k * 0.42); g.quadraticCurveTo(x + i * w * 0.13 + w * 0.08, y0 + k * 0.9, x + i * w * 0.075, y0 + k * 1.55); g.fill(); g.strokeStyle = 'rgba(240,214,150,0.8)'; g.lineWidth = w * 0.012; g.stroke(); } g.fillStyle = s; g.fillRect(x - w, y0, w * 2, k * 2); g.restore(); g.strokeStyle = MK2; g.lineWidth = Math.max(3, w * 0.03); bas(); g.stroke();
  g.fillStyle = '#d5b984'; g.beginPath(); g.rect(x - w * 0.5, y0, w, k * 0.36); g.fill(); g.stroke();
}
const SAL = { x: 540, y: 880 }, der = s => ({ g: 290 * s, z: SAL.y + 300 * s, t: SAL.y - 560 * s });
function tahtSalonSabit(g) {
  const a = der(1), b = der(4.4), r = rastgele(12); g.lineJoin = 'round';
  // tavan: gece mavisi, altın yıldızlı kirişler
  g.fillStyle = gradD(g, -200, a.t, [[0, '#1f3346'], [1, '#33566c']]); g.fillRect(-320, -200, 1720, 1000);
  for (let s = 3.4; s > 1; s *= 0.88) { const d = der(s); g.strokeStyle = 'rgba(216,168,69,0.55)'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(SAL.x - d.g, d.t); g.lineTo(SAL.x + d.g, d.t); g.stroke(); const n = 9; for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(242,214,138,0.8)'; const X = SAL.x - d.g + (i + 0.5) * 2 * d.g / n, Y = der(s * 0.94).t; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? 2.2 * s : 5.4 * s, w = k * Math.PI / 5; g.lineTo(X + Math.sin(w) * q, Y - Math.cos(w) * q * 0.7); } g.fill(); } }
  // yan duvarlar
  for (const y of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(SAL.x + y * a.g, a.t); g.lineTo(SAL.x + y * b.g, b.t); g.lineTo(SAL.x + y * b.g, b.z); g.lineTo(SAL.x + y * a.g, a.z); g.closePath(); const q = g.createLinearGradient(SAL.x + y * a.g, 0, SAL.x + y * 860, 0); q.addColorStop(0, '#d9bd88'); q.addColorStop(1, y < 0 ? '#a7855a' : '#8f6f4c'); g.fillStyle = q; g.fill(); g.clip();
    for (const [v, w, c] of [[0.12, 0.03, LAC], [0.155, 0.018, ALT], [0.62, 0.02, LAL], [0.645, 0.015, ALT], [0.9, 0.1, '#7d5a40']]) { g.fillStyle = rgba(c, 0.75); g.beginPath(); const Y = (d, u) => d.t + (d.z - d.t) * u; g.moveTo(SAL.x + y * a.g, Y(a, v)); g.lineTo(SAL.x + y * b.g, Y(b, v)); g.lineTo(SAL.x + y * b.g, Y(b, v + w)); g.lineTo(SAL.x + y * a.g, Y(a, v + w)); g.fill(); } g.restore(); }
  // arka duvar
  g.fillStyle = gradD(g, a.t, a.z, [[0, '#f0dcae'], [1, '#d3b27a']]); g.fillRect(SAL.x - a.g, a.t, a.g * 2, a.z - a.t); lotusBant(g, SAL.x - a.g, SAL.x + a.g, a.t + 18, 72); g.save(); g.beginPath(); g.rect(SAL.x - a.g, a.t, a.g * 2, a.z - a.t); g.clip();
  g.strokeStyle = 'rgba(110,74,44,0.25)'; g.lineWidth = 2; for (let y = a.t + 120; y < a.z; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  for (const y of [-1, 1]) for (const [dx, h] of [[222, 330], [258, 270], [190, 250]]) { const X = SAL.x + y * dx; g.strokeStyle = TUR; g.lineWidth = 7; g.beginPath(); g.moveTo(X, a.z); g.quadraticCurveTo(X + y * 14, a.z - h * 0.5, X, a.z - h); g.stroke(); lotusCicek(g, X, a.z - h, 0.95, LAL, ALT); } g.restore();
  // yüksek pencere: ışığın kaynağı
  g.fillStyle = '#fff3cf'; g.strokeStyle = MK2; g.lineWidth = 5; g.beginPath(); g.rect(SAL.x - 70, a.t + 112, 140, 78); g.fill(); g.stroke(); for (let i = 1; i < 5; i++) { g.fillStyle = '#c9a872'; g.fillRect(SAL.x - 70 + i * 28 - 5, a.t + 112, 10, 78); } hale(g, SAL.x, a.t + 150, 260, '#fff0c0', 0.6);
  // zemin: cilalı taş, ortada dokuma yol
  g.save(); g.beginPath(); g.moveTo(SAL.x - a.g, a.z); g.lineTo(SAL.x - b.g, b.z); g.lineTo(SAL.x + b.g, b.z); g.lineTo(SAL.x + a.g, a.z); g.closePath(); g.fillStyle = gradD(g, a.z, 2150, [[0, '#dcc493'], [1, '#b18f60']]); g.fill(); g.clip(); g.strokeStyle = 'rgba(92,60,36,0.35)'; g.lineWidth = 3; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(SAL.x + i * 36.25, a.z); g.lineTo(SAL.x + i * 36.25 * 4.4, b.z); g.stroke(); } for (let s = 1; s < 4; s *= 1.13) { g.beginPath(); g.moveTo(-320, der(s).z); g.lineTo(1400, der(s).z); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,58,36,0.06)' : 'rgba(255,240,206,0.12)'; g.beginPath(); g.ellipse(-300 + r() * 1700, a.z + r() * 960, 40 + r() * 120, 8 + r() * 20, 0, 0, 7); g.fill(); }
  const yol = (w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(SAL.x - w, a.z); g.lineTo(SAL.x - w * 4.4, b.z); g.lineTo(SAL.x + w * 4.4, b.z); g.lineTo(SAL.x + w, a.z); g.fill(); }; yol(74, ALT); yol(68, LAC); yol(58, '#d6b468'); yol(54, '#a04a38'); for (let s = 1.02, i = 0; s < 4.4; s *= 1.075, i++) lotusCicek(g, SAL.x, der(s).z + 14 * s, 0.42 * s, ALT, '#ecd9a8'); g.restore();
  // kürsü basamakları
  for (let i = 2; i >= 0; i--) { const w = 176 + i * 44, y = 1228 + i * 30; g.strokeStyle = MK2; g.lineWidth = 4; g.fillStyle = ['#e8d1a0', '#dcc18c', '#cfb079'][i]; g.beginPath(); g.moveTo(SAL.x - w + 26, y - 34); g.lineTo(SAL.x + w - 26, y - 34); g.lineTo(SAL.x + w, y); g.lineTo(SAL.x - w, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = ['#b98f58', '#aa8150', '#9b7347'][i]; g.beginPath(); g.rect(SAL.x - w, y, w * 2, 30); g.fill(); g.stroke(); for (let k = -5; k <= 5; k++) { g.fillStyle = k % 2 ? LAC : LAL; g.beginPath(); g.arc(SAL.x + k * w / 6, y + 15, 6, 0, 7); g.fill(); } }
  // sütunlar (arkadan öne)
  for (const s of [1.24, 1.66, 2.4]) { const d = der(s); for (const y of [-1, 1]) { g.save(); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(60,36,24,0.35)'; g.beginPath(); g.ellipse(SAL.x + y * d.g + 40 * s, d.z, 90 * s, 14 * s, 0, 0, 7); g.fill(); g.restore(); papirus(g, SAL.x + y * d.g, d.t, d.z + 10, 84 * s); } }
  g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(540, 980, 200, 540, 960, 1150); v.addColorStop(0, '#ffffff'); v.addColorStop(0.55, '#e6cfae'); v.addColorStop(1, '#7c6058'); g.fillStyle = v; g.fillRect(-320, -200, 1720, 2350); g.globalCompositeOperation = 'source-over';
}
function taht(ctx, t, isik = 0.7) { ctx.drawImage(onbellek('taht', 1720, 2350, g => { g.translate(320, 200); tahtSalonSabit(g); }), -320, -200); tahtKoltuk(ctx, 540, 1226, 1); ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = ctx.createLinearGradient(540, 430, 540, 1320); q.addColorStop(0, `rgba(255,236,186,${0.62 * isik})`); q.addColorStop(1, `rgba(255,226,160,${0.1 * isik})`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(476, 432); ctx.lineTo(604, 432); ctx.lineTo(820, 1330); ctx.lineTo(260, 1330); ctx.closePath(); ctx.filter = 'blur(14px)'; ctx.fill(); ctx.filter = 'none'; ctx.restore(); }
const tahtBulanik = (ctx, t, px, hx, hy, z) => bulanikSahne(ctx, `taht_${px}_${hx}_${z}`, g => { tahtSalonSabit(g); tahtKoltuk(g, 540, 1226, 1); }, px, hx, hy, z, t, '#ffd98c', 12);
function tahtKoltuk(ctx, x, z, s) {              // altın kaplama, lacivert sırtlı koltuk
  ctx.save(); ctx.translate(x, z); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(66,38,20,0.8)'; ctx.lineWidth = 5; const al = gradD(ctx, -430, 0, [[0, '#f2d07a'], [0.5, '#d9a744'], [1, '#a87630']]);
  ctx.fillStyle = al; ctx.beginPath(); ctx.moveTo(-124, -90); ctx.lineTo(-134, -400); ctx.quadraticCurveTo(-124, -436, -96, -430); ctx.quadraticCurveTo(0, -470, 96, -430); ctx.quadraticCurveTo(124, -436, 134, -400); ctx.lineTo(124, -90); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = LAC; ctx.beginPath(); ctx.moveTo(-98, -96); ctx.lineTo(-106, -386); ctx.quadraticCurveTo(0, -432, 106, -386); ctx.lineTo(98, -96); ctx.closePath(); ctx.fill(); ctx.stroke(); for (let i = -2; i <= 2; i++) lotusCicek(ctx, i * 42, -346 + Math.abs(i) * 6, 0.62, ALT, '#efe0b4');
  for (const q of [-1, 1]) { ctx.fillStyle = al; ctx.beginPath(); ctx.roundRect(q * 122 - 20, -206, 40, 206, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(q * 122, -210, 25, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = LAL; ctx.beginPath(); ctx.arc(q * 122, -210, 11, 0, 7); ctx.fill(); }
  ctx.fillStyle = al; ctx.beginPath(); ctx.rect(-126, -120, 252, 34); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8c5f2c'; ctx.beginPath(); ctx.rect(-112, -86, 224, 86); ctx.fill(); ctx.stroke(); for (let i = -3; i <= 3; i++) { ctx.fillStyle = i % 2 ? LAC : LAL; ctx.fillRect(i * 30 - 9, -78, 18, 70); } ctx.restore();
}
function ates(ctx, x, y, s, t) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y - 30 * s, 260 * s, '#ffb35a', 0.42 + 0.05 * Math.sin(t * 9 + x)); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [w, h, c, f] of [[34, 92, '#e2702c', 0], [24, 66, '#f6a53c', 1.3], [13, 40, '#ffe9a6', 2.1]]) { const e = 9 * Math.sin(t * 7.1 + f + x), H2 = h * (0.92 + 0.1 * Math.sin(t * 11 + f * 2 + x)); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.15, -H2 * 0.45, -w * 0.2 + e * 0.4, -H2 * 0.5, e, -H2); ctx.bezierCurveTo(w * 0.35 + e * 0.5, -H2 * 0.55, w * 1.2, -H2 * 0.4, w, 0); ctx.quadraticCurveTo(0, 16, -w, 0); ctx.fill(); } ctx.restore(); }
function mangal(ctx, x, z, s, t) { golge(ctx, x, z, 90 * s); ctx.save(); ctx.translate(x, z); ctx.scale(s, s); ctx.strokeStyle = 'rgba(54,30,16,0.85)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; for (const q of [-1, 0, 1]) { ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(q * 30 - 7, -170); ctx.lineTo(q * 30 + 7, -170); ctx.lineTo(q * 56 + 6, 0); ctx.lineTo(q * 56 - 6, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.fillStyle = gradD(ctx, -200, -140, [[0, '#d39a4a'], [1, '#8a5a30']]); ctx.beginPath(); ctx.moveTo(-68, -200); ctx.quadraticCurveTo(-52, -140, 0, -138); ctx.quadraticCurveTo(52, -140, 68, -200); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -200, 68, 15, 0, 0, 7); ctx.fillStyle = '#5a3218'; ctx.fill(); ctx.stroke(); ctx.restore(); ates(ctx, x, z - 196 * s, s, t); }

// ---------------------------------------------------------------- Nil kıyısı: ırmak, hurmalıklar, uzakta ehramlar; önde olgun ekinler
function nilArka(g, V) {                       // gök, uzak kayalıklar, ehramlar, karşı kıyı  (ufuk y≈930)
  g.fillStyle = gradD(g, -260, 940, V.gok); g.fillRect(-900, -320, 2900, 1320); hale(g, 760, 640, 760, V.gunes, V.gh);
  if (V.gd) { g.fillStyle = V.gd; g.beginPath(); g.arc(760, 640, 58, 0, 7); g.fill(); }
  for (const [x, y, s, a, n] of [[180, 330, 1.0, 0.75, 3], [860, 250, 1.2, 0.7, 5], [1240, 430, 0.8, 0.6, 7], [-320, 460, 0.9, 0.6, 9], [1620, 280, 1.0, 0.6, 11]]) bulut(g, x, y, s, a * V.bul, n, V.bu, V.ba);
  g.save(); g.translate(-540, 0); g.scale(1.6, 1); dagSirasi(g, 905, 90, V.dag, 5, V.dagI); g.restore();
  for (const [x, h] of [[240, 235], [468, 165], [66, 118]]) { const w = h * 0.86; g.fillStyle = V.eh; g.beginPath(); g.moveTo(x - w, 925); g.lineTo(x, 925 - h); g.lineTo(x + w, 925); g.fill(); g.fillStyle = V.ehK; g.beginPath(); g.moveTo(x, 925 - h); g.lineTo(x + w, 925); g.lineTo(x + w * 0.16, 925); g.fill(); g.strokeStyle = V.ciz; g.lineWidth = 1.5; for (let k = 1; k < 12; k++) { const v = k / 12; g.beginPath(); g.moveTo(x - w * v, 925 - h * (1 - v)); g.lineTo(x + w * v * 0.2, 925 - h * (1 - v)); g.stroke(); } }
  g.fillStyle = V.kiyi; g.beginPath(); g.moveTo(-900, 918); g.quadraticCurveTo(100, 904, 700, 920); g.quadraticCurveTo(1300, 934, 2000, 912); g.lineTo(2000, 980); g.lineTo(-900, 980); g.fill();
  const r = rastgele(21); for (let i = 0; i < 9; i++) kerpicEv(g, 640 + i * 66 + r() * 20, 938, 50 + r() * 26, 36 + r() * 34, V.ev, V.evK, { isik: V.pen, pen: V.pen }); for (let i = 0; i < 26; i++) { const x = -860 + i * 112 + r() * 60; hurma(g, x, 946, 92 + r() * 74, V.hg, V.hy, (r() - 0.5) * 0.2, i); }
  for (let i = 0; i < 80; i++) { g.fillStyle = V.cali[i % 3]; g.beginPath(); g.ellipse(-880 + r() * 2860, 946 + r() * 6, 22 + r() * 30, 9 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = gradD(g, 945, 1190, V.su); g.fillRect(-900, 948, 2900, 260); for (let i = 0; i < 26; i++) { g.fillStyle = V.yan; const x = -880 + i * 112 + r() * 60; g.beginPath(); g.ellipse(x, 990, 16, 44, 0, 0, 7); g.fill(); }
  g.save(); g.globalCompositeOperation = 'screen'; g.translate(760, 948); g.scale(1, 2.4); hale(g, 0, 40, 150, V.gunes, V.gh * 0.9); g.restore();
}
const NIL_GUN = { gok: [[0, '#8fb2b4'], [0.45, '#d5d2ae'], [0.8, '#f6dda6'], [1, '#f3c98a']], gunes: '#fff2c4', gh: 0.95, gd: '#fffbe6', bul: 1, dag: '#d9ac86', dagI: 'rgba(255,226,180,0.5)', eh: '#ecca92', ehK: '#c79a68', ciz: 'rgba(130,86,50,0.22)', kiyi: '#c9b06e', ev: '#ddba85', evK: '#a9804f', pen: '#7b5535', hg: '#7d5c3c', hy: ['#6e7f42', '#86954e', '#5b6c38'], cali: ['#7d8a48', '#909a56', '#68773c'], su: [[0, '#a8c4b4'], [0.4, '#6fa3a2'], [1, '#4a8288']], yan: 'rgba(92,110,70,0.20)' };
const NIL_FIRTINA = { gok: [[0, '#343c48'], [0.5, '#5d6066'], [0.85, '#a08a72'], [1, '#c39a6a']], gunes: '#ffd9a0', gh: 0.35, bul: 1, bu: '#8a8680', ba: '#3c3c44', dag: '#8a705e', dagI: 'rgba(220,180,140,0.25)', eh: '#a48a6c', ehK: '#77604c', ciz: 'rgba(50,34,28,0.25)', kiyi: '#7f744e', ev: '#94795a', evK: '#665040', pen: '#4a3526', hg: '#54402e', hy: ['#4b5736', '#5b6640', '#3f4a2f'], cali: ['#545e38', '#626b44', '#48522f'], su: [[0, '#7c8a86'], [0.5, '#52686c'], [1, '#3a4e56']], yan: 'rgba(40,50,40,0.25)' };
const NIL_GECE = { gok: [[0, '#0f1c33'], [0.5, '#223a56'], [0.85, '#4d6276'], [1, '#7d8084']], gunes: '#cfdcf2', gh: 0.0, bul: 0.35, bu: '#7f92a8', ba: '#36485e', dag: '#3d4d62', dagI: 'rgba(150,176,206,0.16)', eh: '#59687a', ehK: '#364558', ciz: 'rgba(16,26,40,0.25)', kiyi: '#36443e', ev: '#4d5560', evK: '#333d4a', pen: '#f6c878', hg: '#2b3440', hy: ['#2a3f3c', '#334b44', '#223532'], cali: ['#2b3d38', '#35483e', '#243430'], su: [[0, '#4a6076'], [0.4, '#2e4a62'], [1, '#1d3449']], yan: 'rgba(12,24,32,0.3)' };
const nilKat = (ctx, ad, V, kay = 0) => ctx.drawImage(onbellek('nil_' + ad, 2900, 1560, g => { g.translate(900, 320); nilArka(g, V); }), -900 + kay, -320);
function nilIsil(ctx, t, a = 1, x0 = 760) { const r = rastgele(31); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; for (let i = 0; i < 80; i++) { const v = r(), y = 958 + v * v * 220, x = x0 + (r() - 0.5) * (240 + 1200 * v), w = 14 + 46 * v * r(), k = 0.5 + 0.5 * Math.sin(t * (1 + r() * 1.6) + r() * 6.3); ctx.strokeStyle = `rgba(255,244,206,${a * 0.55 * k})`; ctx.lineWidth = 2 + 4 * v; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.stroke(); } ctx.restore(); }
function yelkenli(ctx, x, y, s, t, yon = 1, ren = '#f3e6c6') {   // üçgen yelkenli, tahıl çuvalı yüklü ırmak kayığı
  ctx.save(); ctx.translate(x, y + 3 * Math.sin(t * 1.1 + x * 0.01)); ctx.rotate(0.018 * Math.sin(t * 0.9 + x)); ctx.scale(s * yon, s); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(40,50,46,0.22)'; ctx.beginPath(); ctx.ellipse(0, 22, 150, 12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(66,40,22,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-8, -210); ctx.stroke();
  const e = 12 * Math.sin(t * 0.8 + x * 0.01); ctx.fillStyle = ren; ctx.beginPath(); ctx.moveTo(-96, -40); ctx.quadraticCurveTo(-20, -190, 78, -318); ctx.quadraticCurveTo(116 + e, -160, 92, -34); ctx.quadraticCurveTo(10, -18 + e * 0.3, -96, -40); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(150,110,66,0.4)'; ctx.lineWidth = 3; for (const q of [0.3, 0.55, 0.78]) { ctx.beginPath(); ctx.moveTo(-96 + 174 * q, -40 - 278 * q * 0.94); ctx.quadraticCurveTo(20 + 80 * q, -70 - 120 * q, 95 + 6 * q, -34 - 60 * q); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(66,40,22,0.85)'; ctx.lineWidth = 4; for (const [a, b, w] of [[-66, -14, 28], [-30, -20, 30], [6, -14, 28], [-46, -40, 26], [-12, -42, 26]]) { ctx.fillStyle = b < -30 ? '#ecd7a4' : '#dcc18a'; ctx.beginPath(); ctx.ellipse(a, b, w, 17, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#9b6a40'; ctx.beginPath(); ctx.moveTo(-148, -30); ctx.quadraticCurveTo(-100, 4, 0, 2); ctx.quadraticCurveTo(100, 4, 152, -36); ctx.quadraticCurveTo(120, 26, 60, 28); ctx.lineTo(-70, 28); ctx.quadraticCurveTo(-124, 24, -148, -30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = ALT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-132, -8); ctx.quadraticCurveTo(0, 22, 134, -12); ctx.stroke(); ctx.restore();
}
function ekinler(ctx, t, L, tohum = 1) { const C = [['#f0cb6a', '#b98a34', 'rgba(120,76,20,0.5)'], ['#f8dc88', '#c69a42', 'rgba(120,76,20,0.5)'], ['#dca944', '#a87a2a', 'rgba(100,60,14,0.5)']]; for (const [y, n, k, h, x0 = -160, x1 = 1240] of L) { const r = rastgele(Math.floor(y) + tohum); for (let i = 0; i < n; i++) { const x = x0 + (i + r() * 0.8) * (x1 - x0) / n, e = (10 + 16 * Math.sin(t * 1.3 + x * 0.006 + y) + (r() - 0.5) * 14) * k * 1.6; basak(ctx, x, y + r() * 40 * k + 60, h * (0.85 + r() * 0.3), e, k, C[i % 3]); } } }
function nilTarla(ctx, t) {                    // ırmak + yelkenliler + olgun ekin
  nilKat(ctx, 'gun', NIL_GUN); nilIsil(ctx, t); yelkenli(ctx, 330 + t * 15, 1052, 0.62, t, 1); yelkenli(ctx, 1010 + t * -9, 1000, 0.4, t + 2, -1, '#e8cfa0');
  ctx.drawImage(onbellek('nil_on', 1720, 1100, g => { g.translate(320, -1050); g.fillStyle = gradD(g, 1120, 2100, [[0, '#d9b968'], [0.4, '#c89b48'], [1, '#9c7030']]); g.beginPath(); g.moveTo(-320, 1168); g.quadraticCurveTo(200, 1128, 620, 1160); g.quadraticCurveTo(1000, 1186, 1400, 1140); g.lineTo(1400, 2150); g.lineTo(-320, 2150); g.fill(); const r = rastgele(8); for (let i = 0; i < 60; i++) { g.fillStyle = ['#7d8a48', '#909a56', '#68773c'][i % 3]; g.beginPath(); g.ellipse(-310 + r() * 1700, 1158 + r() * 10, 26 + r() * 30, 11 + r() * 10, 0, 0, 7); g.fill(); } }), -320, 1050);
}

// ---------------------------------------------------------------- saray taraçası: iki sütun, gölgelik, alçak korkuluk; ardında ırmak
function tarasOn(g, V = {}) {
  g.lineJoin = 'round'; g.strokeStyle = MK2; g.fillStyle = gradD(g, 1240, 2150, [[0, V.z1 || '#e2ca98'], [1, V.z2 || '#b7935f']]); g.fillRect(-320, 1262, 1720, 900); tasDoseme(g, -340, 1420, 1266, 2150, V.tas || ['#e3cb98', '#d8bd88', '#ead5a6', '#cfb27c'], 'rgba(96,66,38,0.26)', 12, 26, 13);
  g.fillStyle = V.k1 || '#dcc08a'; g.lineWidth = 5; g.beginPath(); g.rect(-330, 1120, 1740, 150); g.fill(); g.stroke(); lotusBant(g, -330, 1410, 1140, 96); g.fillStyle = V.k2 || '#efdcae'; g.beginPath(); g.rect(-336, 1098, 1752, 30); g.fill(); g.stroke();
  if (V.g) { g.fillStyle = V.g; g.fillRect(-330, 1098, 1740, 1060); }
}
function golgelik(ctx, t, y = 150) { const n = 9, w = 190; ctx.save(); ctx.lineJoin = 'round'; for (let i = 0; i < n; i++) { const x = -330 + i * w, s = 18 * Math.sin(t * 1.1 + i * 0.7); ctx.fillStyle = i % 2 ? '#efe0b8' : '#b35a42'; ctx.strokeStyle = 'rgba(78,44,26,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -260); ctx.lineTo(x + w, -260); ctx.lineTo(x + w, y); ctx.quadraticCurveTo(x + w / 2, y + 74 + s, x, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } const g = gradD(ctx, -260, y + 80, [[0, 'rgba(60,30,24,0.55)'], [1, 'rgba(60,30,24,0)']]); ctx.fillStyle = g; ctx.fillRect(-400, -260, 1900, y + 340); ctx.restore(); }
function taras(ctx, t) { ctx.save(); nilKat(ctx, 'gun', NIL_GUN); nilIsil(ctx, t); yelkenli(ctx, 250 + t * 14, 1040, 0.5, t, 1); ctx.restore(); ctx.drawImage(onbellek('taras', 1720, 2350, g => { g.translate(320, 200); tarasOn(g); papirus(g, 26, 40, 1330, 150); papirus(g, 1054, 40, 1330, 150); }), -320, -200); golgelik(ctx, t); }

// fırtınalı gök altında aynı taraça
function karaBulut(ctx, t) { for (const [x, y, s, v, n, a] of [[-60, 120, 2.1, 16, 21, 0.95], [620, 40, 2.4, 11, 22, 1], [1120, 260, 1.8, 19, 23, 0.9], [330, 330, 1.5, 24, 24, 0.75], [900, 480, 1.3, 28, 25, 0.6], [-120, 520, 1.3, 22, 26, 0.6]]) bulut(ctx, x + v * (t % 30), y, s, a, n, '#6b6a6e', '#2c2e38'); }
function tarasFirtina(ctx, t, sim = 0) { nilKat(ctx, 'firtina', NIL_FIRTINA); karaBulut(ctx, t); if (sim > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 250, 420, 560, '#c9d4e6', 0.34 * sim); ctx.restore(); } ctx.drawImage(onbellek('tarasF', 1720, 2350, g => { g.translate(320, 200); tarasOn(g, { z1: '#a8977c', z2: '#6c5a4c', tas: ['#a59272', '#978464', '#b09d7c', '#8c7a5e'], k1: '#a28c6a', k2: '#b8a480', g: 'rgba(40,36,52,0.34)' }); }), -320, -200); }
// yıldızlı gece: ırmak uyur, pencerelerde kandil
function nilGece(ctx, t, oy = 0) { ctx.save(); const gg = gradD(ctx, -2600, -250, [[0, '#0a1326'], [1, '#0f1c33']]); ctx.fillStyle = gg; ctx.fillRect(-900, -2700, 2900, 2460); nilKat(ctx, 'gece', NIL_GECE); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(540, -760); ctx.rotate(-0.5); ctx.scale(1, 0.24); hale(ctx, 0, 0, 1700, '#8fa8d8', 0.32); hale(ctx, 200, 60, 1000, '#e8dcf0', 0.22); ctx.restore(); yildizlar(ctx, t, -300, -2300, 1700, 2900, 420, 6, 0.95); nilIsil(ctx, t, 0.4, 540); ctx.restore(); }

