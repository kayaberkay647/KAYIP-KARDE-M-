// BİR ÖKSÜZÜN NAMAZI — mekânlar: gece ve gündüz Medine, kerpiç evin kapısı, nurlu perdenin önü, ilk mescid, eski Mekke, ufka uzanan çöl yolu, şafakta yeşil kubbe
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
function kerpicEv(g, x, y, w, h, renk, koyu, o = {}) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 5, y - h); g.lineTo(x + w - 5, y - h); g.lineTo(x + w + 4, y); g.closePath(); g.fill(); g.fillStyle = koyu; g.beginPath(); g.moveTo(x + w * 0.74, y - h); g.lineTo(x + w - 5, y - h); g.lineTo(x + w + 4, y); g.lineTo(x + w * 0.76, y); g.fill();
  g.fillStyle = renk; for (let k = 0; k <= 5; k++) g.fillRect(x + 2 + k * (w - 22) / 5, y - h - 11, 16, 13); g.fillStyle = koyu; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 18 + k * (w - 36) / 4, y - h + 20, 4.5, 0, 7); g.fill(); }
  g.fillStyle = o.isik || koyu; g.beginPath(); g.roundRect(x + w * 0.16, y - h * 0.56, w * 0.27, h * 0.56, [w * 0.14, w * 0.14, 0, 0]); g.fill(); g.fillStyle = o.pen || koyu; g.beginPath(); g.roundRect(x + w * 0.54, y - h * 0.6, w * 0.13, h * 0.2, [w * 0.07, w * 0.07, 0, 0]); g.fill();
}
function kerpicDuvar(g, x0, y0, w, h, r, ust, alt) { g.fillStyle = gradD(g, y0, y0 + h, [[0, ust], [1, alt]]); g.fillRect(x0, y0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,36,0.07)' : 'rgba(255,236,196,0.10)'; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 20 + r() * 80, 8 + r() * 24, (r() - 0.5) * 0.5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(96,66,40,0.28)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = x0 + r() * w, y = y0 + r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }
function hatayi(g, x, y, s, r1, r2) { g.save(); g.translate(x, y); g.scale(s, s); for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillStyle = r1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-9, -8, -8, -20, 0, -25); g.bezierCurveTo(8, -20, 9, -8, 0, 0); g.fill(); g.fillStyle = r2; g.beginPath(); g.ellipse(0, -14, 2.6, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f3dc9a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); }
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
function yolHurma(ctx, kam, t) { for (const [x, y, s, i] of [[60, 1330, 1.25, 1], [900, 1316, 1.15, 2], [1720, 1332, 1.3, 3], [2380, 1320, 1.2, 4]]) hurmaS(ctx, x + kam * 0.0, y, s, i); }
function medine(ctx, t, n) {
  const k = (a, m, b) => n < 0.5 ? hexKar(a, m, n * 2) : hexKar(m, b, n * 2 - 1);
  ctx.fillStyle = gradD(ctx, -100, 1250, [[0, k('#1b2748', '#5a6398', '#86acb8')], [0.45, k('#3b4a74', '#a884a8', '#d8cfae')], [0.78, k('#93788c', '#ec9f8c', '#f8dca0')], [1, k('#d39a80', '#f8c28a', '#f8c888')]]); ctx.fillRect(-300, -1300, 1700, 2700); ctx.fillStyle = k('#1b2748', '#5a6398', '#86acb8'); ctx.fillRect(-300, -1300, 1700, 1202);
  if (n < 0.95) yildizlar(ctx, t, -200, -900, 1500, 1750, 190, 14, 1 - n); if (n < 0.6) { ctx.save(); ctx.globalAlpha = 1 - n / 0.6; hilal(ctx, 830, 330, 40); ctx.restore(); }
  if (n > 0.02) { const gy = 1130 - 240 * yumusak(sinirla((n - 0.35) / 0.65)); hale(ctx, 330, gy, 780, '#fff0be', 0.95 * n); if (n > 0.35) { ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(330, gy, 66, 0, 7); ctx.fill(); } }
  ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * n; bulut(ctx, 220 + t * 5, 760, 0.8, 1, 7, n > 0.5 ? '#fff2d8' : '#d8cbe0', n > 0.5 ? '#e8b98c' : '#8a7a9c'); bulut(ctx, 900 + t * 4, 640, 0.7, 1, 8, n > 0.5 ? '#fff2d8' : '#d8cbe0', n > 0.5 ? '#e8b98c' : '#8a7a9c'); ctx.restore();
  const yer = (ad, c) => onbellek('medine' + ad, 1720, 1250, g => { const r = rastgele(31);
    g.fillStyle = c.dag; g.beginPath(); g.moveTo(0, 330); g.lineTo(190, 190); g.lineTo(330, 250); g.lineTo(520, 120); g.lineTo(700, 230); g.lineTo(860, 170); g.lineTo(1080, 290); g.lineTo(1300, 180); g.lineTo(1500, 260); g.lineTo(1720, 210); g.lineTo(1720, 700); g.lineTo(0, 700); g.fill();
    g.fillStyle = c.tepe; g.beginPath(); g.moveTo(0, 430); g.quadraticCurveTo(420, 330, 860, 410); g.quadraticCurveTo(1300, 340, 1720, 430); g.lineTo(1720, 1250); g.lineTo(0, 1250); g.fill();
    for (let i = 0; i < 26; i++) { const x = i * 68 + r() * 30; hurma(g, x, 450 + r() * 20, 110 + r() * 70, c.gov2, c.yap2, (r() - 0.5) * 0.3, i); }
    for (const [x, y, w, h] of [[60, 560, 200, 130], [290, 540, 150, 104], [470, 556, 190, 150], [1010, 548, 180, 126], [1220, 566, 220, 146], [1480, 550, 180, 120]]) kerpicEv(g, x, y, w, h, c.ev2, c.evK2, { isik: c.isik2, pen: c.isik2 });
    g.fillStyle = c.kum; g.beginPath(); g.moveTo(0, 610); g.quadraticCurveTo(400, 540, 900, 600); g.quadraticCurveTo(1300, 550, 1720, 610); g.lineTo(1720, 1250); g.lineTo(0, 1250); g.fill();
    kerpicEv(g, 780, 720, 330, 230, c.ev, c.evK, { isik: '#fff2c2', pen: '#ffe9ae' }); kerpicEv(g, 1130, 740, 260, 176, c.ev, c.evK, { pen: c.isik2 }); kerpicEv(g, 430, 744, 270, 170, c.ev, c.evK, { pen: c.isik2 });
    g.fillStyle = c.yol; g.beginPath(); g.moveTo(850, 724); g.lineTo(956, 724); g.quadraticCurveTo(990, 900, 1190, 1250); g.lineTo(520, 1250); g.quadraticCurveTo(800, 930, 850, 724); g.fill(); for (let i = 0; i < 260; i++) { const y = 640 + r() * 600, s = 0.5 + (y - 640) / 420; g.fillStyle = r() < 0.5 ? c.leke1 : c.leke2; g.beginPath(); g.ellipse(r() * 1720, y, (8 + r() * 30) * s, (2 + r() * 3) * s, 0, 0, 7); g.fill(); } });
  const A = { dag: '#5c5274', tepe: '#6a5a76', gov2: '#4a4060', yap2: ['#4c4a66', '#565272'], ev2: '#87708a', evK2: '#6b5876', isik2: '#f0b878', kum: '#8c7480', ev: '#a3868a', evK: '#7f6a7c', yol: '#ad9094', leke1: 'rgba(60,44,70,0.20)', leke2: 'rgba(230,190,170,0.18)' };
  const B = { dag: '#c9a684', tepe: '#c4a070', gov2: '#8a7048', yap2: ['#7f8248', '#939050'], ev2: '#dabf90', evK2: '#bd9f70', isik2: '#8a6844', kum: '#dcbf88', ev: '#e6cf9f', evK: '#c8aa78', yol: '#f0dcae', leke1: 'rgba(130,96,54,0.18)', leke2: 'rgba(255,244,212,0.32)' };
  ctx.drawImage(yer('A', A), -320, 700); if (n > 0.01) { ctx.save(); ctx.globalAlpha = yumusak(n); ctx.drawImage(yer('B', B), -320, 700); ctx.restore(); }
  // öndeki hurmalar
  const on = (ad, gv, yp) => onbellek('hurmaOn' + ad, 1300, 1500, g => hurma(g, 580, 1490, 900, gv, yp, 0.14, 5)); const c = n < 0.5 ? on('A', '#3f3450', ['#3e3f5c', '#4a4966', '#353650']) : on('B', '#7d6040', ['#5f6a34', '#77803f', '#8d8f4a']);
  for (const [x, y, s, d] of [[-120, 1820, 0.98, 1], [1200, 1790, 0.84, -1]]) { ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s); ctx.rotate(Math.sin(t * 0.7 + x) * 0.006); ctx.drawImage(c, -580, -1490); ctx.restore(); }
}

function hasir(g, x0, x1, y0, y1, px, renk = '#c9a867') { g.fillStyle = renk; g.beginPath(); g.moveTo(x0 + px, y0); g.lineTo(x1 - px, y0); g.lineTo(x1, y1); g.lineTo(x0, y1); g.closePath(); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(112,78,38,0.42)'; g.lineWidth = 3; for (let k = 0; k < 40; k++) { const y = y0 + (y1 - y0) * (k / 40) ** 1.35; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } for (let k = -30; k < 60; k++) { const u = k / 30; g.beginPath(); g.moveTo(kar(x0 + px, x1 - px, u), y0); g.lineTo(kar(x0, x1, u), y1); g.stroke(); } g.restore(); g.strokeStyle = 'rgba(96,60,28,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + px, y0); g.lineTo(x1 - px, y0); g.lineTo(x1, y1); g.lineTo(x0, y1); g.closePath(); g.stroke(); }
function hurmaDali(g, y, r) { for (let x = -340; x < 1420; x += 150) { g.fillStyle = '#7b5a3a'; g.beginPath(); g.roundRect(x, y - 300, 50, 330, 14); g.fill(); g.strokeStyle = 'rgba(50,32,18,0.6)'; g.lineWidth = 4; g.stroke(); } g.strokeStyle = '#8a7440'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 460; i++) { const x = -340 + r() * 1760; g.strokeStyle = ['#8f7a44', '#a28c52', '#776436', '#b49c60'][i % 4]; g.beginPath(); g.moveTo(x, y - 220 + r() * 150); g.lineTo(x + (r() - 0.5) * 90, y - 90 + r() * 130); g.stroke(); } }
function medineOda(ctx, t) {
  ctx.drawImage(onbellek('medine_oda', 1720, 2350, g => { g.translate(320, 200); const r = rastgele(72); kerpicDuvar(g, -320, -200, 1720, 1500, r, '#a98660', '#cfaa7a'); hurmaDali(g, 60, r);
    g.fillStyle = gradD(g, 460, 800, [[0, '#4a527e'], [0.7, '#c08a90'], [1, '#f0b888']]); g.beginPath(); g.roundRect(760, 470, 190, 300, [95, 95, 8, 8]); g.fill(); g.save(); g.clip(); hurma(g, 850, 800, 210, '#3f3450', ['#3e3f5c', '#4a4966'], 0.1, 2); const q = rastgele(5); for (let i = 0; i < 14; i++) { g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(770 + q() * 170, 490 + q() * 120, 1.5 + q() * 2, 0, 7); g.fill(); } g.restore(); g.strokeStyle = '#86633f'; g.lineWidth = 26; g.stroke(); g.strokeStyle = 'rgba(60,38,22,0.6)'; g.lineWidth = 4; g.beginPath(); g.roundRect(746, 456, 218, 328, [108, 108, 10, 10]); g.stroke();
    g.fillStyle = '#8b6844'; g.fillRect(40, 720, 240, 18); g.fillStyle = '#a5714a'; for (const [x, h] of [[80, 74], [150, 54], [220, 88]]) { g.beginPath(); g.moveTo(x - 22, 720); g.quadraticCurveTo(x - 38, 720 - h * 0.6, x - 12, 720 - h); g.lineTo(x + 12, 720 - h); g.quadraticCurveTo(x + 38, 720 - h * 0.6, x + 22, 720); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,38,22,0.6)'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = gradD(g, 1300, 2150, [[0, '#b18a5c'], [1, '#7f6040']]); g.fillRect(-320, 1296, 1720, 900); g.fillStyle = 'rgba(70,44,24,0.28)'; g.fillRect(-320, 1290, 1720, 12); hasir(g, -140, 1220, 1360, 1900, 130); }), -320, -200);
}
// ---------------------------------------------------------------- 5) hurma gövdesi direkli ilk mescid
function mescid(ctx, t, o = {}) {
  ctx.drawImage(onbellek('mescid' + (o.sabah ? 'S' : ''), 1720, 2350, g => { g.translate(320, 200); const r = rastgele(38), s = o.sabah; kerpicDuvar(g, -320, -200, 1720, 1420, r, s ? '#c7a677' : '#9c7a56', s ? '#ecd1a0' : '#c5a074');
    for (const x of [60, 470, 880]) { g.fillStyle = s ? gradD(g, 640, 960, [[0, '#a8c4bc'], [1, '#fbe6b0']]) : gradD(g, 640, 960, [[0, '#6f7596'], [1, '#e8b48c']]); g.beginPath(); g.roundRect(x, 640, 150, 300, [75, 75, 6, 6]); g.fill(); g.save(); g.clip(); hurma(g, x + 80, 960, 220, s ? '#8a7048' : '#4a4060', s ? ['#7f8248', '#939050'] : ['#4c4a66', '#565272'], 0.1, x); g.restore(); g.strokeStyle = 'rgba(70,44,24,0.55)'; g.lineWidth = 8; g.stroke(); }
    g.fillStyle = gradD(g, 1200, 2150, [[0, s ? '#dcbd86' : '#b8946a'], [1, s ? '#ab8656' : '#866646']]); g.fillRect(-320, 1200, 1720, 1000); g.fillStyle = 'rgba(70,44,24,0.25)'; g.fillRect(-320, 1194, 1720, 12); hasir(g, -260, 1340, 1270, 2050, 150, s ? '#d9bb7c' : '#c2a064');
    const direk = (x, w, y1) => { g.fillStyle = '#8f6c46'; g.beginPath(); g.moveTo(x - w * 0.44, -200); g.lineTo(x - w * 0.55, y1); g.lineTo(x + w * 0.55, y1); g.lineTo(x + w * 0.44, -200); g.closePath(); const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#b38a5a'); gr.addColorStop(0.5, '#96704a'); gr.addColorStop(1, '#6b4c30'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(56,34,18,0.7)'; g.lineWidth = 5; g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(66,42,22,0.55)'; for (let y = -190; y < y1 - 10; y += w * 0.36) { g.beginPath(); g.moveTo(x - w * 0.5, y); g.quadraticCurveTo(x - w * 0.2, y + w * 0.26, x, y + w * 0.06); g.quadraticCurveTo(x + w * 0.2, y + w * 0.26, x + w * 0.5, y); g.stroke(); } };
    direk(290, 74, 1236); direk(770, 74, 1236); direk(-40, 120, 1330); direk(1100, 120, 1330); hurmaDali(g, 120, r); }), -320, -200);
}
const mescidBulanik = (ctx, t, px, hx, z, sabah) => bulanikSahne(ctx, `mescid${sabah ? 1 : 0}_${px}_${hx}`, g => { g.save(); mescid(g, 0, { sabah }); g.restore(); }, px, hx, 1000, z, t);
// ---------------------------------------------------------------- 1) evin önü: gece, kerpiç duvar, hurma ağacından kapı (kapı ağzı x 400–680, y 800–1352)
const EV_KAPI = [400, 800, 280, 552];
function ahsapKapi(g, x, y, w, h, koyu = 0) {      // hurma gövdesinden biçilmiş kaba tahtalar, demir halka
  g.save(); g.lineJoin = 'round'; const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#6e4a30'); gr.addColorStop(0.5, '#8d633f'); gr.addColorStop(1, '#5e3e28'); g.fillStyle = gr; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(40,22,14,0.75)'; g.lineWidth = 4; for (let k = 1; k < 6; k++) { const X = x + w * k / 6; g.beginPath(); g.moveTo(X, y); g.lineTo(X + 2, y + h); g.stroke(); }
  g.strokeStyle = 'rgba(48,28,18,0.4)'; g.lineWidth = 2.5; const r = rastgele(14); for (let i = 0; i < 40; i++) { const X = x + 8 + r() * (w - 16), Y = y + r() * h * 0.9; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + (r() - 0.5) * 12, Y + 24, X + (r() - 0.5) * 6, Y + 40 + r() * 40); g.stroke(); }
  for (const q of [0.16, 0.52, 0.86]) { g.fillStyle = '#5a3b26'; g.beginPath(); g.rect(x + 6, y + h * q, w - 12, 30); g.fill(); g.strokeStyle = 'rgba(34,18,10,0.8)'; g.lineWidth = 4; g.stroke(); for (let k = 0; k < 6; k++) { g.fillStyle = '#c0a070'; g.beginPath(); g.arc(x + w * (k + 0.5) / 6, y + h * q + 15, 6, 0, 7); g.fill(); } }
  if (koyu) { g.fillStyle = `rgba(16,12,30,${koyu})`; g.fillRect(x, y, w, h); } g.restore();
}
function kapiHalka(g, x, y, s, aci = 0) { g.save(); g.translate(x, y); g.fillStyle = '#4a3a30'; g.strokeStyle = '#241610'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 11 * s, 0, 7); g.fill(); g.stroke(); g.rotate(aci); g.strokeStyle = '#241610'; g.lineWidth = 13 * s; g.beginPath(); g.arc(0, 27 * s, 24 * s, 0, 7); g.stroke(); g.strokeStyle = '#c9a868'; g.lineWidth = 7 * s; g.stroke(); g.restore(); }
function evDisSabit(g) {
  const r = rastgele(58); g.fillStyle = gradD(g, 100, 1360, [[0, '#1b2748'], [0.4, '#35436f'], [0.75, '#75658c'], [1, '#c08f84']]); g.fillRect(-320, -200, 1720, 1700); g.fillStyle = '#1b2748'; g.fillRect(-320, -1500, 1720, 1610); for (const [x, y, h, e, i] of [[-150, 1300, 620, 0.1, 3], [1180, 1320, 760, -0.14, 6], [1330, 1330, 560, 0.05, 8]]) hurma(g, x, y, h, '#3a3150', ['#38395a', '#454564', '#302f4c'], e, i);
  // arka evler
  for (const [x, w, h] of [[-320, 330, 330], [1060, 380, 390]]) { g.fillStyle = gradD(g, 1360 - h, 1360, [[0, '#6d5d78'], [1, '#54465f']]); g.fillRect(x, 1360 - h, w, h); g.fillStyle = '#4a3d56'; for (let k = 0; k < w; k += 44) g.fillRect(x + k, 1360 - h - 12, 22, 26); g.fillStyle = '#f2b874'; g.beginPath(); g.roundRect(x + w * 0.4, 1360 - h * 0.66, 54, 72, [27, 27, 4, 4]); g.fill(); }
  // evin gövdesi
  const govde = () => { g.beginPath(); g.moveTo(40, 1370); g.lineTo(66, 610); g.quadraticCurveTo(70, 572, 112, 570); g.lineTo(968, 566); g.quadraticCurveTo(1010, 568, 1012, 606); g.lineTo(1040, 1370); g.closePath(); }; govde(); g.fillStyle = gradD(g, 560, 1370, [[0, '#a4866f'], [0.6, '#8f7160'], [1, '#6f5650']]); g.fill(); g.save(); govde(); g.clip(); for (let i = 0; i < 240; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,38,40,0.09)' : 'rgba(255,226,186,0.09)'; g.beginPath(); g.ellipse(40 + r() * 1000, 570 + r() * 800, 20 + r() * 70, 8 + r() * 22, (r() - 0.5) * 0.5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(60,38,30,0.34)'; g.lineWidth = 3; for (let i = 0; i < 15; i++) { let x = 60 + r() * 960, y = 580 + r() * 740; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 56; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
  for (const [x, y, n] of [[90, 1290, 5], [760, 1310, 6], [300, 700, 4], [820, 660, 4]]) for (let k = 0; k < n; k++) { g.fillStyle = 'rgba(120,88,70,0.5)'; g.strokeStyle = 'rgba(56,34,28,0.4)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + (k % 3) * 62, y - Math.floor(k / 3) * 32, 56, 27, 6); g.fill(); g.stroke(); } g.restore(); govde(); g.strokeStyle = 'rgba(48,28,24,0.75)'; g.lineWidth = 6; g.stroke();
  // hurma dalı saçak ve hatıl uçları
  g.strokeStyle = 'rgba(40,24,18,0.75)'; g.lineWidth = 4; for (let x = 96; x < 1000; x += 88) { g.fillStyle = '#6b4c38'; g.beginPath(); g.arc(x, 622, 21, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(180,140,100,0.4)'; g.beginPath(); g.arc(x - 3, 619, 10, 0, 7); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = 20 + r() * 1040, y = 566 - r() * 34; g.strokeStyle = ['#7a6a4a', '#8d7c56', '#5f5240', '#9b8960'][i % 4]; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 70, y + 26 + r() * 40); g.stroke(); }
  // perdeli küçük pencere, kandil oyuğu
  g.fillStyle = '#5a3f34'; g.beginPath(); g.roundRect(776, 850, 156, 196, [60, 60, 8, 8]); g.fill(); g.fillStyle = '#4f6b52'; g.beginPath(); g.roundRect(790, 864, 128, 170, [50, 50, 4, 4]); g.fill(); g.strokeStyle = 'rgba(40,24,18,0.7)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(24,40,30,0.5)'; g.lineWidth = 5; for (const x of [816, 838, 862, 886, 902]) { g.beginPath(); g.moveTo(x, 880); g.quadraticCurveTo(x + 6, 950, x - 2, 1032); g.stroke(); }
  // kapı söveleri ve basamak
  const [kx, ky, kw, kh] = EV_KAPI; g.fillStyle = '#2a1c1c'; g.fillRect(kx - 4, ky - 4, kw + 8, kh + 8); g.fillStyle = '#6a4a36'; g.strokeStyle = 'rgba(38,20,14,0.85)'; g.lineWidth = 5; for (const q of [[kx - 40, ky - 14, 38, kh + 16], [kx + kw + 2, ky - 14, 38, kh + 16], [kx - 62, ky - 58, kw + 124, 48]]) { g.beginPath(); g.roundRect(...q, 8); g.fill(); g.stroke(); }
  // yer
  g.fillStyle = gradD(g, 1356, 2150, [[0, '#9a7f7a'], [0.3, '#8a6f6c'], [1, '#5c4a56']]); g.beginPath(); g.moveTo(-320, 1366); g.quadraticCurveTo(540, 1346, 1400, 1366); g.lineTo(1400, 2150); g.lineTo(-320, 2150); g.fill(); for (let i = 0; i < 330; i++) { const y = 1376 + Math.pow(r(), 1.3) * 740, s = 0.4 + (y - 1360) / 340; g.fillStyle = r() < 0.5 ? 'rgba(54,36,50,0.2)' : 'rgba(240,206,180,0.13)'; g.beginPath(); g.ellipse(-300 + r() * 1700, y, (8 + r() * 30) * s, (2 + r() * 3.4) * s, 0, 0, 7); g.fill(); }
  g.fillStyle = '#a48c80'; g.strokeStyle = 'rgba(48,28,24,0.7)'; g.lineWidth = 5; g.beginPath(); g.roundRect(kx - 66, 1350, kw + 132, 40, 12); g.fill(); g.stroke();
  // testiler, taşlar
  for (const [x, y, s] of [[214, 1372, 1.1], [296, 1384, 0.8]]) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#93644c'; g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-66, -50, -54, -112, -20, -124); g.lineTo(-24, -146); g.lineTo(24, -146); g.lineTo(20, -124); g.bezierCurveTo(54, -112, 66, -50, 30, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(230,190,150,0.4)'; g.beginPath(); g.moveTo(-44, -76); g.quadraticCurveTo(0, -62, 44, -76); g.stroke(); g.restore(); g.strokeStyle = 'rgba(48,28,24,0.7)'; }
}
// ac: kapı aralığı (0–1), alt: kapı altından sızan ışık, pen: perdeli pencerenin nuru, tik: kapının titremesi
function evDis(ctx, t, o = {}) {
  const [kx, ky, kw, kh] = EV_KAPI, ac = o.ac || 0, tik = o.tik || 0; ctx.drawImage(onbellek('evDis', 1720 * 1.25, 3650 * 1.25, g => { g.scale(1.25, 1.25); g.translate(320, 1500); evDisSabit(g); }), -320, -1500, 1720, 3650); yildizlar(ctx, t, -300, -1450, 1680, 1960, 170, 12, 1); hilal(ctx, 210, 300, 46);
  if (ac > 0) { ctx.save(); ctx.beginPath(); ctx.rect(kx, ky, kw, kh); ctx.clip(); ctx.fillStyle = gradD(ctx, ky, ky + kh, [[0, '#8a6242'], [1, '#c39258']]); ctx.fillRect(kx, ky, kw, kh); hale(ctx, kx + 60, ky + 230, 420, '#ffe2a0', 0.9); ctx.restore(); }
  { const w = kw * (1 - 0.8 * ac), dx = Math.sin(t * 60) * 1.6 * tik; ctx.save(); ctx.beginPath(); ctx.rect(kx, ky, kw, kh); ctx.clip(); ctx.translate(kx + kw - w + dx, 0); ctx.scale(w / kw, 1); ctx.drawImage(onbellek('kapiTahta', kw * 1.25, kh * 1.25, g => { g.scale(1.25, 1.25); ahsapKapi(g, 0, 0, kw, kh, 0.16); }), 0, ky, kw, kh); kapiHalka(ctx, 36, ky + 288, 1, 0.16 * tik * Math.sin(t * 40)); ctx.restore(); }
  if (o.alt) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(kx + kw / 2, ky + kh); ctx.scale(1, 0.14); hale(ctx, 0, 0, 260, '#ffe6ae', 0.9 * o.alt); ctx.restore(); }
  const n = o.pen === undefined ? 0.7 : o.pen; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 854, 950, 230, '#ffe3a2', (0.62 + 0.04 * Math.sin(t * 1.3)) * n); hale(ctx, 854, 950, 100, '#fff4d0', 0.5 * n); ctx.restore();
}
// ---------------------------------------------------------------- 2) hücre: solda perdenin ardı, sağda kapı (kapı ağzı x 640–900, y 740–1300)
const HK = [640, 740, 260, 560], HP = [10, 440, 456, 1330];      // kapı: x y w h | perde: x0 x1 y0 y1
// yeşil perde: ağır kıvrımlar, altın kenar suyu, ardında nur
function perdeNur(ctx, t, n) {
  const [x0, x1, y0, y1] = HP, N = 15, w = (x1 - x0) / N, ky = X => y1 - 6 + 7 * Math.sin(X * 0.03 + t * 0.7); ctx.save();
  for (let i = 0; i < N; i++) { const s = 4 * Math.sin(t * 0.7 + i * 0.8), a = x0 + i * w, gr = ctx.createLinearGradient(a, 0, a + w + 2, 0); gr.addColorStop(0, '#254a3d'); gr.addColorStop(0.45, '#4b7f68'); gr.addColorStop(1, '#2a5244'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(a + w + 1.5, y0); ctx.quadraticCurveTo(a + w + s, (y0 + y1) / 2, a + w + 1.5 + s * 1.4, ky(a + w)); ctx.lineTo(a + s * 1.4, ky(a)); ctx.quadraticCurveTo(a + s, (y0 + y1) / 2, a, y0); ctx.fill(); ctx.fillStyle = '#c99e4c'; ctx.beginPath(); ctx.arc(a + w / 2, y0 - 14, 7, 0, 7); ctx.fill(); }
  const s0 = i => 4 * Math.sin(t * 0.7 + i * 0.8) * 1.3; ctx.lineCap = 'butt'; for (const [d, b, c] of [[34, 34, '#c69a45'], [34, 4, '#7a5520'], [62, 5, '#e2c274'], [8, 5, '#e2c274']]) { ctx.strokeStyle = c; ctx.lineWidth = b; ctx.beginPath(); for (let i = 0; i <= N; i++) ctx[i ? 'lineTo' : 'moveTo'](x0 + i * w + s0(i), ky(x0 + i * w) - d); ctx.stroke(); } for (let i = 0; i < 10; i++) yildiz8(ctx, x0 + 22 + i * 43 + s0(i * 1.5), ky(x0 + i * 43) - 34, 13, '#f3dfa4', '#8a6426');
  const mx = (x0 + x1) / 2 + 3 * Math.sin(t * 0.7), my = 860; ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = '#c69a45'; ctx.beginPath(); ctx.moveTo(mx, my - 128); ctx.bezierCurveTo(mx + 40, my - 76, mx + 84, my - 60, mx + 84, my); ctx.bezierCurveTo(mx + 84, my + 60, mx + 40, my + 76, mx, my + 128); ctx.bezierCurveTo(mx - 40, my + 76, mx - 84, my + 60, mx - 84, my); ctx.bezierCurveTo(mx - 84, my - 60, mx - 40, my - 76, mx, my - 128); ctx.fill(); ctx.fillStyle = '#2d5a4a'; ctx.beginPath(); ctx.ellipse(mx, my, 64, 86, 0, 0, 7); ctx.fill(); hatayi(ctx, mx, my, 1.15, '#e6c878', '#f6e9c4'); ctx.restore();
  // perdenin ardındaki nur: hiçbir suret çizilmez
  ctx.globalCompositeOperation = 'screen'; const q = n * (1 + 0.05 * Math.sin(t * 1.3)); ctx.save(); ctx.beginPath(); ctx.rect(x0 - 40, y0 - 30, x1 - x0 + 80, y1 - y0 + 60); ctx.clip(); hale(ctx, (x0 + x1) / 2, 980, 520, '#ffdf92', 0.95 * q); hale(ctx, (x0 + x1) / 2, 980, 270, '#fff2c6', 0.85 * q); ctx.restore(); hale(ctx, (x0 + x1) / 2, 960, 900, '#ffd98a', 0.30 * q);
  for (const [X, a] of [[x0 - 3, 1], [x1 + 3, 1]]) { const g = ctx.createLinearGradient(X - 26, 0, X + 26, 0); g.addColorStop(0, 'rgba(255,236,180,0)'); g.addColorStop(0.5, `rgba(255,244,206,${0.95 * q * a})`); g.addColorStop(1, 'rgba(255,236,180,0)'); ctx.fillStyle = g; ctx.fillRect(X - 26, y0, 52, y1 - y0 - 10); } ctx.save(); ctx.translate((x0 + x1) / 2, y1 + 8); ctx.scale(1, 0.2); hale(ctx, 0, 0, 430, '#ffeab4', 0.95 * q); ctx.restore(); ctx.restore();
}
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

function kemer(g, x, y0, y1, w, q = 0) { const a = w / 2 + q, d = y0 - q; g.beginPath(); g.moveTo(x - a, y1); g.lineTo(x - a, d + a * 1.1); g.quadraticCurveTo(x - a * 0.92, d + a * 0.34, x, d); g.quadraticCurveTo(x + a * 0.92, d + a * 0.34, x + a, d + a * 1.1); g.lineTo(x + a, y1); g.closePath(); }
// ---------------------------------------------------------------- eski Mısır: boyalı kum taşı, lotus süsleri (kutsal simge ve yazı kullanılmaz)
const MK2 = 'rgba(78,48,28,0.62)', LAL = '#a5503a', LAC = '#33607c', TUR = '#4a8a7e', ALT = '#d8a845';
// ---------------------------------------------------------------- nurlu oda: ortada yeşil perde, iki yanda küçük pencere (vakit: 0 gece, 0.5 şafak, 1 gündüz)
const NPX = [96, 984];
function naasSabit(g) {
  const r = rastgele(63); kerpicDuvar(g, -320, -200, 1720, 1520, r, '#77583f', '#a9825c'); hurmaDali(g, 170, r); g.fillStyle = 'rgba(24,14,10,0.28)'; g.fillRect(-320, -200, 1720, 420); g.strokeStyle = 'rgba(40,22,14,0.8)'; g.lineWidth = 5;
  g.fillStyle = '#2f221c'; g.fillRect(222, 450, 636, 876); g.fillStyle = '#6a4a34'; g.beginPath(); g.roundRect(160, 428, 760, 24, 12); g.fill(); g.stroke();
  for (const x of NPX) { g.fillStyle = '#5f4430'; g.beginPath(); g.roundRect(x - 58, 660, 116, 190, [58, 58, 8, 8]); g.fill(); g.stroke(); }
  for (const x of [-60, 1140]) { g.fillStyle = '#7a5638'; g.beginPath(); g.rect(x - 90, 1010, 180, 16); g.fill(); g.stroke(); for (const [d, h, c] of [[-44, 74, '#a06e4e'], [20, 54, '#8b6a50'], [62, 66, '#b08058']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + d - 14, 1010); g.quadraticCurveTo(x + d - 34, 1010 - h * 0.6, x + d - 10, 1010 - h); g.lineTo(x + d + 10, 1010 - h); g.quadraticCurveTo(x + d + 34, 1010 - h * 0.6, x + d + 14, 1010); g.closePath(); g.fill(); g.stroke(); } }
  g.fillStyle = gradD(g, 1300, 2150, [[0, '#94714c'], [1, '#5c4432']]); g.fillRect(-320, 1296, 1720, 900); g.fillStyle = 'rgba(40,24,16,0.35)'; g.fillRect(-320, 1290, 1720, 12); hasir(g, -240, 1320, 1356, 2050, 130, '#b3925c');
}
function naasOda(ctx, t, o = {}) {
  const v = o.vakit || 0, n = o.n === undefined ? 0.8 : o.n; ctx.drawImage(onbellek('naas', 1720 * 1.3, 2350 * 1.3, g => { g.scale(1.3, 1.3); g.translate(320, 200); naasSabit(g); }), -320, -200, 1720, 2350);
  for (const x of NPX) { ctx.save(); ctx.beginPath(); ctx.roundRect(x - 44, 674, 88, 164, [44, 44, 4, 4]); ctx.clip(); ctx.fillStyle = gradD(ctx, 674, 840, [[0, v < 0.5 ? hexKar('#1b2748', '#6a6c9c', v * 2) : hexKar('#6a6c9c', '#9cc4cc', v * 2 - 1)], [1, v < 0.5 ? hexKar('#6d6690', '#f3b48c', v * 2) : hexKar('#f3b48c', '#f8e2ae', v * 2 - 1)]]); ctx.fillRect(x - 60, 660, 120, 200); if (v < 0.4) yildizlar(ctx, t, x - 44, 680, 88, 90, 9, x, 1 - v * 2.5); ctx.restore(); ctx.strokeStyle = '#4a3222'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - 44, 674, 88, 164, [44, 44, 4, 4]); ctx.stroke(); }
  ctx.save(); ctx.translate(540 - 225 * 1.44, 0); ctx.scale(1.44, 1); perdeNur(ctx, t, n); ctx.restore();
  if (v > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const s of [-1, 1]) { const X = s < 0 ? NPX[0] : NPX[1]; ctx.fillStyle = gradD(ctx, 680, 1700, [[0, `rgba(255,232,180,${0.34 * v})`], [1, 'rgba(255,232,180,0)']]); ctx.beginPath(); ctx.moveTo(X - 44, 690); ctx.lineTo(X + 44, 690); ctx.lineTo(X - s * 420 + 160, 1720); ctx.lineTo(X - s * 420 - 160, 1720); ctx.closePath(); ctx.fill(); } ctx.fillStyle = `rgba(255,236,196,${0.10 * v})`; ctx.fillRect(-320, -200, 1720, 2350); ctx.restore(); }
  if (o.kandil !== 0) for (const x of [236, 844]) asmaKandil(ctx, x, 400, 0.72, 1 - 0.5 * v, t);
}
const naasBulanik = (ctx, t, px, hx, hy, z, n = 0.8) => { bulanikSahne(ctx, `naas_${px}_${hx}_${z}`, g => naasOda(g, 0, { n: 0.8 }), px, hx, hy, z, t, '#ffe6a8', 12); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 700, 900, '#ffdf9c', 0.25 * n); ctx.restore(); };

