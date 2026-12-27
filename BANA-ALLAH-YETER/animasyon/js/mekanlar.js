// BANA ALLAH YETER — mekânlar: Nemrut'un taht salonu, eski şehrin önündeki ova (kuyu, odun yığını, mancınık), alevlerin üstündeki gece göğü, gül bahçesine dönen ateş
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
// ---------------------------------------------------------------- GÜNÜMÜZ MEKÂNLARI
const sabit = (ctx, ad, ciz) => ctx.drawImage(onbellek(ad, 1720, 2350, g => { g.translate(320, 200); ciz(g); }), -320, -200);
// ---------------------------------------------------------------- ortak: önbellek, ışık, bulut, yağmur, cam damlaları
const ONB = {};
function onbellek(ad, w, h, ciz) { if (!ONB[ad]) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); ONB[ad] = c; } return ONB[ad]; }
function gradD(ctx, y0, y1, d) { const g = ctx.createLinearGradient(0, y0, 0, y1); d.forEach(([o, r]) => g.addColorStop(o, r)); return g; }
function hale(ctx, x, y, r, renk, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(renk, a)); g.addColorStop(0.45, rgba(renk, a * 0.38)); g.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
const KON = 'rgba(75,49,66,0.62)';
function kut(g, x, y, w, h, r, renk, lw = 4, cizgi = KON) { g.beginPath(); g.roundRect(x, y, w, h, r); if (renk) { g.fillStyle = renk; g.fill(); } if (lw) { g.strokeStyle = cizgi; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
function doku(g, x0, y0, w, h, n, tohum, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.03 * a})` : `rgba(60,30,40,${0.07 * a})`; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 20 + r() * 90, 8 + r() * 26, (r() - 0.5) * 0.3, 0, 7); g.fill(); } }
function bulut(ctx, x, y, s, alfa = 1, tohum = 1, ust = '#ffffff', alt = '#b9c6e6') {
  const c = onbellek('bulut' + tohum + ust + alt, 900, 360, g => { const r = rastgele(tohum * 131 + 7); g.filter = 'blur(12px)'; for (let i = 0; i < 34; i++) { const u = (r() - 0.5) * 2, bx = 450 + u * 320, by = 235 - (1 - u * u) * 130 * r(), b = 30 + r() * 62 * (1 - 0.5 * Math.abs(u)); g.fillStyle = rgba(ust, 0.6); g.beginPath(); g.ellipse(bx, by, b * 1.5, b, 0, 0, 7); g.fill(); } g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 90, 300, [[0, rgba(ust, 0)], [1, rgba(alt, 0.8)]]); g.fillRect(0, 0, 900, 360); });
  ctx.save(); ctx.globalAlpha *= alfa; ctx.drawImage(c, x - 450 * s, y - 200 * s, 900 * s, 360 * s); ctx.restore();
}
function yildizlar(ctx, t, x0, y0, w, h, n, tohum = 6, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 1 + r() * 2.4, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28))); ctx.fillStyle = `rgba(240,244,255,${al})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } }
function havadaToz(ctx, t, n = 34, a = 0.7, renk = '#fff1cc') { const r = rastgele(9); for (let k = 0; k < n; k++) { const bx = r() * W, by = r() * H, hz = 0.3 + r() * 0.5, ph = r() * 6.28, s = 1.8 + r() * 3.4, x = (bx + 34 * Math.sin(t * hz + ph) + t * 10) % W, y = (by - t * (8 + 14 * r()) + H * 4) % H; ctx.fillStyle = rgba(renk, a * (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.2 + ph)))); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } }
function huzme(ctx, t, a = 1, x0 = 1000, renk = '#ffe9b4') { ctx.save(); ctx.globalCompositeOperation = 'screen'; [[0, 150, 0.20], [-210, 90, 0.13], [170, 120, 0.12], [-400, 130, 0.10]].forEach(([dx, w, al], i) => { const k = a * al * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 1.7)); ctx.save(); ctx.translate(x0 + dx, -120); ctx.rotate(0.42); const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, rgba(renk, 0)); g.addColorStop(0.5, rgba(renk, k)); g.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = g; ctx.fillRect(-w / 2, 0, w, 1900); ctx.restore(); }); ctx.restore(); }
// ---------------------------------------------------------------- gün döngüsü: gökyüzü (f: 0 sabah, 0.25 öğle, 0.5 akşam, 0.75 gece, 1 sabah)
const GUNLER = [['#8fc4e8', '#cfe5ee', '#ffe9cf'], ['#6fb7ea', '#b5dcf2', '#eaf5ee'], ['#8a78b8', '#f0a08c', '#ffd79a'], ['#1f2a5a', '#3a4a86', '#6a6fa6']];
function gunRenk(f) { const v = ((f % 1) + 1) % 1 * 4, i = Math.floor(v), q = yumusak(v - i); return [0, 1, 2].map(k => hexKar(GUNLER[i][k], GUNLER[(i + 1) % 4][k], q)); }
const geceMi = f => { const v = ((f % 1) + 1) % 1; return yumusak(aralik(v, 0.52, 0.68)) * (1 - yumusak(aralik(v, 0.84, 0.98))); };
function gok(ctx, t, f, o = {}) {
  const r = gunRenk(f), n = geceMi(f), v = ((f % 1) + 1) % 1; ctx.fillStyle = gradD(ctx, -200, 1300, [[0, r[0]], [0.6, r[1]], [1, r[2]]]); ctx.fillRect(-400, -2600, 1900, 4100); if (n > 0.02) yildizlar(ctx, t, -200, -200, 1500, 1000, 90, 6, n);
  const gun = (u, ciz) => { if (u < 0 || u > 1) return; ciz(kar(-140, 1220, u), 900 - 760 * Math.sin(u * Math.PI)); };                       // yay çizen güneş ve ay
  gun((v < 0.62 ? v + 0.14 : v - 0.86) / 0.76, (x, y) => { const s = hexKar('#fff2c4', '#ffb46a', yumusak(aralik(v, 0.3, 0.55))); hale(ctx, x, y, 520, s, 0.7); ctx.fillStyle = '#fff8e2'; ctx.beginPath(); ctx.arc(x, y, 66, 0, 7); ctx.fill(); }); gun((v - 0.56) / 0.4, (x, y) => { hale(ctx, x, y, 330, '#dfe8ff', 0.6); ctx.fillStyle = '#f9f5e6'; ctx.beginPath(); ctx.arc(x, y, 50, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(190,196,214,0.5)'; for (const [a, b, q] of [[-16, -10, 11], [14, 12, 8], [4, -20, 6]]) { ctx.beginPath(); ctx.arc(x + a, y + b, q, 0, 7); ctx.fill(); } });
  const bs = (o.bulut === undefined ? 1 : o.bulut) * (1 - 0.72 * n), ust = hexKar('#ffffff', '#ffd9c4', yumusak(aralik(v, 0.3, 0.5)) * (1 - n)), k = (o.hiz || 10) * t + f * 900; for (const [x, y, s, i] of [[120, 330, 0.95, 2], [820, 210, 0.8, 5], [1240, 430, 1.0, 7], [500, 90, 0.6, 9], [260, -430, 1.0, 5], [980, -620, 0.9, 2], [420, -980, 1.15, 7], [1080, -1240, 0.85, 9], [200, -1420, 0.9, 2]]) bulut(ctx, ((x + (y < 0 ? 9 * t : k) * (0.7 + s * 0.4) + 500) % 2000) - 500, y, s, 0.9 * bs, i, v > 0.3 && v < 0.6 ? '#ffd9c4' : '#ffffff', v > 0.3 && v < 0.6 ? '#d99aa0' : '#c3d6ec');
}

function kus(ctx, x, y, s, t, f) { const k = Math.sin(t * 6 + f) * 0.5; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(74,54,98,0.85)'; ctx.lineWidth = 6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-34, -8 - k * 18); ctx.quadraticCurveTo(-16, -16 - k * 6, 0, 0); ctx.quadraticCurveTo(16, -16 - k * 6, 34, -8 - k * 18); ctx.stroke(); ctx.restore(); }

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
// ışık sütunu (melekler yalnız ışıkla anlatılır): renk 0 altın-beyaz … 1 kehribar
function isikSutun(ctx, x, y, h, a, t, r = 0) { if (a <= 0.01) return; const C = hexKar('#fff6dc', '#ffb070', r); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha *= a; h = Math.max(h, 1900); for (const [w, q] of [[150, 0.34], [80, 0.55], [30, 0.95]]) { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, rgba(C, 0)); g.addColorStop(0.5, rgba(C, q)); g.addColorStop(1, rgba(C, 0)); ctx.fillStyle = g; const s = 6 * Math.sin(t * 1.3 + x); ctx.beginPath(); ctx.moveTo(x - w + s, y - h); ctx.quadraticCurveTo(x - w * 1.1, y - h * 0.4, x - w * 0.9, y); ctx.lineTo(x + w * 0.9, y); ctx.quadraticCurveTo(x + w * 1.1, y - h * 0.4, x + w + s, y - h); ctx.fill(); }  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); hale(ctx, 0, 0, 260, C, 0.9); ctx.restore(); const n = 12; for (let i = 0; i < n; i++) { const v = (t * 0.22 + i / n) % 1; hale(ctx, x + 60 * Math.sin(i * 2.4 + t), y - 1200 * v, 9 + 7 * Math.sin(i), '#ffffff', 0.9 * Math.sin(Math.PI * v)); } ctx.restore(); }
function alevU(ctx, x, y, s, t, a = 1) { const n = 1 + 0.12 * Math.sin(t * 9) + 0.07 * Math.sin(t * 17 + 1), w = 5 * Math.sin(t * 3.1); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, -34, 190 * n, '#ff9a3c', 0.5); hale(ctx, 0, -34, 70 * n, '#ffe0a0', 0.8); ctx.restore(); for (const [b, c] of [[1, '#ff9a34'], [0.68, '#ffd35a'], [0.36, '#fffbe6']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-15 * b, -6); ctx.bezierCurveTo(-21 * b, -32 * b * n, -5 * b + w * b, -48 * b * n, w * b, -76 * b * n); ctx.bezierCurveTo(7 * b + w * b, -44 * b * n, 21 * b, -30 * b * n, 15 * b, -6); ctx.quadraticCurveTo(0, 4, -15 * b, -6); ctx.fill(); } ctx.restore(); }
// ---------------------------------------------------------------- gökyüzü (0 altın akşam, 1 gece, 2 şafak)
function gokY(ctx, t, k) {
  const C = [[[0, '#6d86bc'], [0.36, '#b99bb8'], [0.66, '#f4b28a'], [1, '#ffe2ac']], [[0, '#10163a'], [0.42, '#2a2f66'], [0.76, '#5c4680'], [1, '#b4677a']], [[0, '#7db4dc'], [0.5, '#c8d8e6'], [0.8, '#ffd9b4'], [1, '#fff0c8']]][k];
  sabit(ctx, 'gokY' + k, g => { g.fillStyle = gradD(g, -200, 1130, C); g.fillRect(-340, -220, 1800, 1500); if (k === 1) { const r = rastgele(12); for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,246,220,${0.3 + 0.6 * r()})`; g.beginPath(); g.arc(-320 + 1720 * r(), -200 + 1000 * r() * r() + 20, 1.4 + 2.4 * r(), 0, 7); g.fill(); } } });
  const B = [['#ffe9cf', '#d99e98'], ['#6a5c92', '#342f62'], ['#ffffff', '#e8c8bc']][k], s = 10 * Math.sin(t * 0.12);
  ctx.save(); ctx.translate(s, 0); for (const [x, y, z, i] of [[120, 300, 1.25, 3], [860, 190, 1.5, 5], [1010, 520, 0.9, 8], [-60, 620, 0.8, 11]]) bulut(ctx, x, y, z, k === 1 ? 0.55 : 0.9, i, B[0], B[1]); ctx.restore();
}
// ---------------------------------------------------------------- eski şehir: kerpiç evler, konik kubbeler, sur ve basamaklı saray
function evY(g, x, y, w, h, c, r) { kut(g, x, y - h, w, h, 3, c, 3.6, 'rgba(96,58,52,0.75)'); g.fillStyle = 'rgba(80,44,44,0.16)'; g.fillRect(x + w * 0.68, y - h + 2, w * 0.32 - 2, h - 2); g.fillStyle = '#6e4640'; for (let i = 0; i < 2; i++) g.fillRect(x + w * (0.2 + 0.36 * i), y - h * 0.7, w * 0.12, h * 0.2); if (r > 0.5) { g.beginPath(); g.moveTo(x + w * 0.42, y); g.lineTo(x + w * 0.42, y - h * 0.34); g.quadraticCurveTo(x + w * 0.52, y - h * 0.46, x + w * 0.62, y - h * 0.34); g.lineTo(x + w * 0.62, y); g.fill(); } }
function kubbeY(g, x, y, w, h, c) { g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.46, y - h * 0.56, x - w * 0.12, y - h * 0.94, x, y - h); g.bezierCurveTo(x + w * 0.12, y - h * 0.94, x + w * 0.46, y - h * 0.56, x + w / 2, y); g.closePath(); boya(g, c, 'rgba(96,58,52,0.75)', 3.6); g.save(); g.clip(); g.fillStyle = 'rgba(80,44,44,0.16)'; g.fillRect(x + w * 0.12, y - h, w, h); g.strokeStyle = 'rgba(110,70,56,0.32)'; g.lineWidth = 2.6; for (let q = 0.2; q < 0.95; q += 0.2) { g.beginPath(); g.moveTo(x - w / 2, y - h * q); g.quadraticCurveTo(x, y - h * q + 9, x + w / 2, y - h * q); g.stroke(); } g.restore(); }
function sehirY(g, y) {
  const r = rastgele(17), C = ['#e4b98c', '#d8a87c', '#eac69c', '#cf9c74'];
  // basamaklı saray
  for (const [w, h, d] of [[330, 86, 0], [250, 80, 86], [176, 74, 166], [104, 66, 240]]) { kut(g, 860 - w / 2, y - 40 - d - h, w, h, 3, gradD(g, y - 40 - d - h, y - 40 - d, [[0, '#dca67c'], [1, '#c48a66']]), 4, 'rgba(96,58,52,0.8)'); g.fillStyle = '#4a7a9a'; g.fillRect(860 - w / 2 + 6, y - 40 - d - h + 9, w - 12, 9); g.fillStyle = 'rgba(80,44,44,0.16)'; g.fillRect(860 + w * 0.22, y - 40 - d - h + 2, w * 0.28 - 2, h - 2); }
  g.beginPath(); g.moveTo(828, y - 40); g.lineTo(845, y - 346); g.lineTo(875, y - 346); g.lineTo(892, y - 40); g.closePath(); boya(g, '#ecc79c', 'rgba(96,58,52,0.6)', 3); g.strokeStyle = 'rgba(96,58,52,0.35)'; g.lineWidth = 2.4; for (let i = 1; i < 16; i++) { g.beginPath(); g.moveTo(829 + i, y - 40 - i * 19); g.lineTo(891 - i, y - 40 - i * 19); g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = -330 + i * 70 + 24 * r(), w = 62 + 40 * r(), h = 60 + 74 * r(), c = C[i % 4]; if (x > 660 && x < 1010) continue; if (i % 3 === 1) kubbeY(g, x + w / 2, y - 26, w * 1.1, h * 1.25, c); else evY(g, x, y - 26, w, h, c, r()); }
  // sur
  g.beginPath(); g.moveTo(-340, y + 30); g.lineTo(-340, y - 44); for (let x = -340; x < 1440; x += 52) { g.lineTo(x, y - 62); g.lineTo(x + 28, y - 62); g.lineTo(x + 28, y - 44); g.lineTo(x + 52, y - 44); } g.lineTo(1440, y + 30); g.closePath(); boya(g, gradD(g, y - 62, y + 30, [[0, '#dba87e'], [1, '#bd865f']]), 'rgba(96,58,52,0.85)', 4.4);
  g.strokeStyle = 'rgba(110,66,52,0.28)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { const X = -340 + 1780 * r(), Y = y - 34 + 54 * r(); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 24, Y); g.stroke(); }
  for (const x of [150, 420]) { kut(g, x - 42, y - 112, 84, 142, 4, '#d09a70', 4.4, 'rgba(96,58,52,0.85)'); for (let i = 0; i < 3; i++) kut(g, x - 42 + i * 31, y - 130, 22, 22, 2, '#d09a70', 4, 'rgba(96,58,52,0.85)'); } g.beginPath(); g.moveTo(236, y + 30); g.lineTo(236, y - 20); g.quadraticCurveTo(285, y - 84, 334, y - 20); g.lineTo(334, y + 30); g.closePath(); boya(g, '#5a3a3c', 'rgba(96,58,52,0.85)', 4.4);
}
const OVY = 1080;
function ovaYer(g, k) {
  g.fillStyle = k === 1 ? '#6a5a8c' : '#c9a3a4'; g.beginPath(); g.moveTo(-340, 1100); for (let x = -340; x <= 1460; x += 40) g.lineTo(x, 960 - 60 * (0.45 + 0.35 * Math.sin(x * 0.0042 + 2) + 0.2 * Math.sin(x * 0.0113 + 4.6))); g.lineTo(1460, 1100); g.closePath(); g.fill(); sehirY(g, OVY);
  g.beginPath(); g.moveTo(-340, 1112); g.quadraticCurveTo(300, 1086, 700, 1108); g.quadraticCurveTo(1100, 1126, 1460, 1100); g.lineTo(1460, 2200); g.lineTo(-340, 2200); g.closePath(); boya(g, gradD(g, 1090, 2100, [[0, '#ecca96'], [0.4, '#d9ab78'], [1, '#a87a58']]), 'rgba(96,58,52,0.6)', 4);
  const r = rastgele(8); g.lineCap = 'round'; for (let i = 0; i < 120; i++) { const v = r(), x = -330 + 1780 * r(), y = 1140 + 960 * v; g.strokeStyle = i % 2 ? 'rgba(120,76,56,0.22)' : 'rgba(255,236,196,0.34)'; g.lineWidth = 3 + 3 * v; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40 + 50 * v, y - 6 - 8 * v, x + 90 + 110 * v, y); g.stroke(); }
  for (let i = 0; i < 26; i++) { const v = r(), x = -330 + 1780 * r(), y = 1160 + 900 * v; g.beginPath(); g.ellipse(x, y, 9 + 16 * v, 5 + 9 * v, 0, 0, 7); boya(g, '#bc9478', 'rgba(96,58,52,0.6)', 3); }
  for (let i = 0; i < 22; i++) { const v = r(), x = -330 + 1780 * r(), y = 1170 + 900 * v, h = 16 + 30 * v; g.strokeStyle = '#a08a4e'; g.lineWidth = 3 + 2 * v; for (const q of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + q * h * 0.5, y - h * 0.6, x + q * h, y - h); g.stroke(); } }
}
// k: 0 akşam, 1 gece, 2 şafak
function ovaY(ctx, t, k = 0) { gokY(ctx, t, k); sabit(ctx, 'ovaYer' + k, g => { ovaYer(g, k); if (k === 1) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(38,30,92,0.52)'; g.fillRect(-340, 600, 1820, 1600); } }); if (k === 1) { const r = rastgele(31); for (let i = 0; i < 16; i++) isikHale(ctx, -120 + 1300 * r(), 990 + 40 * r(), 26 + 10 * Math.sin(t * 2 + i), 0.5, '#ffc070'); } }
const ovaBulY = (ctx, t, k, b, hx, hy, z) => { ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-hx, -hy); ctx.drawImage(onbellek('ovaBul' + k + b, 860, 1175, g => { g.scale(0.5, 0.5); g.filter = `blur(${b}px)`; g.translate(320, 200); const n = document.createElement('canvas'); n.width = 1720; n.height = 2350; const c = n.getContext('2d'); c.translate(320, 200); gokY(c, 0, k); ovaYer(c, k); if (k === 1) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(38,30,92,0.4)'; c.fillRect(-340, 780, 1820, 1500); } g.drawImage(n, -320, -200); }), -320, -200, 1720, 2350); ctx.restore(); };
// ---------------------------------------------------------------- odun, kuyu
function kutukY(g, x, y, L, r, a, i) { g.save(); g.translate(x, y); g.rotate(a); kut(g, -L / 2, -r, L, 2 * r, r * 0.7, ['#9a6a48', '#855a40', '#ae7c54', '#74503a'][i % 4], 4, KONTUR); g.strokeStyle = 'rgba(60,34,30,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-L * 0.36, -r * 0.2); g.lineTo(L * 0.2, -r * 0.3); g.moveTo(-L * 0.1, r * 0.4); g.lineTo(L * 0.34, r * 0.3); g.stroke(); g.beginPath(); g.ellipse(L / 2 - r * 0.2, 0, r * 0.62, r * 0.96, 0, 0, 7); boya(g, '#e0b684', KONTUR, 3.6); g.strokeStyle = 'rgba(120,76,48,0.7)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(L / 2 - r * 0.2, 0, r * 0.3, r * 0.5, 0, 0, 7); g.stroke(); g.restore(); }
function yiginY(ctx, x, y, w, h, u) { if (u <= 0) return; ctx.drawImage(onbellek('yiginY', 1000, 760, g => { const r = rastgele(5); g.translate(500, 720); for (let s = 0; s < 9; s++) { const W2 = 450 * Math.pow(1 - s / 9.4, 0.8), n = Math.max(1, Math.round(W2 / 78)); for (let i = 0; i < n; i++) kutukY(g, (n > 1 ? -W2 + 2 * W2 * i / (n - 1) : 0) * 0.82 + 20 * (r() - 0.5), -26 - s * 66, 210 - s * 6, 25, (r() - 0.5) * 1.1 + (i % 2 ? 0.25 : -0.25), Math.floor(r() * 9)); } }), x - w / 2, y - h * u, w, h * u + h * 0.055); }
function demetY(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); for (const [X, Y, i] of [[-6, -44, 0], [8, -22, 1], [-10, 0, 2], [6, 22, 3], [0, 42, 0], [14, -8, 2]]) kutukY(g, X, Y, 230, 15, 0.03 * (i - 1), i); for (const q of [-58, 52]) { g.strokeStyle = KONTUR; g.lineWidth = 15; g.beginPath(); g.ellipse(q, 0, 12, 62, 0, -1.5, 1.5); g.stroke(); g.strokeStyle = '#e2c48c'; g.lineWidth = 8; g.stroke(); } g.restore(); }
function kuyuY(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.ellipse(0, 8, 440, 128, 0, 0, 7); boya(g, gradD(g, -110, 130, [[0, '#c4926a'], [1, '#e6bd8c']]), 'rgba(96,58,52,0.8)', 5); g.save(); g.beginPath(); g.ellipse(0, 0, 366, 94, 0, 0, 7); boya(g, gradD(g, -94, 94, [[0, '#3a2430'], [1, '#7a4e42']]), KONTUR, 5); g.clip(); g.fillStyle = '#a3704e'; g.beginPath(); g.ellipse(0, 78, 366, 94, 0, 0, 7); g.rect(-400, -200, 800, 480); g.fill('evenodd'); g.fillStyle = 'rgba(30,16,26,0.5)'; g.beginPath(); g.ellipse(0, -30, 330, 70, 0, 0, 7); g.fill(); g.restore(); const r = rastgele(3); for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283, X = 408 * Math.cos(q), Y = 8 + 112 * Math.sin(q); g.beginPath(); g.ellipse(X, Y, 17 + 13 * r(), 10 + 7 * r(), 0, 0, 7); boya(g, i % 2 ? '#c79a78' : '#b0846a', 'rgba(96,58,52,0.75)', 3.6); } g.restore(); }
const kuyuOn = (g, x, y, s) => { g.save(); g.beginPath(); g.rect(x - 460 * s, y + 30 * s, 920 * s, 160 * s); g.clip(); kuyuY(g, x, y, s); g.restore(); };
// ---------------------------------------------------------------- büyük ateş: renkler kat kat birleşir
function atesY(ctx, x, y, w, h, t, a = 1, renk) {
  if (a <= 0.01) return; const n = w > 1300 ? 13 : 9, C = renk || ['#c8361e', '#f4682a', '#ffa636', '#ffe08a', '#fffbe0']; isikHale(ctx, x, y - h * 0.42, Math.max(w, h) * 1.15, 0.5 * a, '#ff9a48'); ctx.save(); ctx.globalAlpha *= a;
  C.forEach((c, k) => { const b = 1 - k * 0.19; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, w * 0.5 * (0.45 + 0.55 * b), Math.min(60, w * 0.06) * b + 4, 0, 0, 7); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) / ((n - 1) / 2), env = (0.4 + 0.6 * Math.pow(1 - Math.abs(q), 0.8)) * (i % 2 ? 0.8 : 1), W2 = w / n * (i % 2 ? 1.7 : 2.3) * (0.3 + 0.7 * b), X = x + q * w * 0.4 * (0.5 + 0.5 * b), H = h * env * (0.2 + 0.8 * b * b) * (1 + 0.1 * Math.sin(t * (3.8 + i * 0.4) + i * 1.9)), m = Math.sin(t * 2.0 + i * 1.7), E0 = Math.min(W2, H * 0.46), e = E0 * (0.42 * m + 0.16 * Math.sin(t * 4.1 + i)) - q * w * 0.03, c1 = -E0 * 0.3 * m; ctx.moveTo(X - W2 / 2, y); ctx.bezierCurveTo(X - W2 * 0.86, y - H * 0.24, X - W2 * 0.5 + c1, y - H * 0.42, X - W2 * 0.2 + c1 * 0.7, y - H * 0.6); ctx.bezierCurveTo(X - W2 * 0.02 + c1 * 0.4, y - H * 0.74, X + e * 0.7 - W2 * 0.04, y - H * 0.86, X + e, y - H); ctx.bezierCurveTo(X + e * 0.9 + W2 * 0.2, y - H * 0.84, X + W2 * 0.24 + c1 * 0.3, y - H * 0.72, X + W2 * 0.36 + c1 * 0.4, y - H * 0.54); ctx.bezierCurveTo(X + W2 * 0.62 + c1 * 0.4, y - H * 0.38, X + W2 * 0.86, y - H * 0.22, X + W2 / 2, y); ctx.closePath(); } ctx.lineJoin = 'round'; ctx.lineWidth = Math.min(16, w * 0.018); ctx.strokeStyle = c; ctx.stroke(); ctx.fill(); });
  ctx.restore(); kivilcimY(ctx, x, y - h * 0.3, w * 0.5, h * 1.05, t, 20, a);
}
function kivilcimY(ctx, x, y, w, h, t, n, a) { const r = rastgele(61); ctx.save(); for (let i = 0; i < n; i++) { const v = (t * (0.22 + 0.2 * r()) + r()) % 1, X = x + (r() * 2 - 1) * w * (0.5 + 0.6 * v) + 20 * Math.sin(t * 2.2 + i), Y = y - v * h, R = 3 + 4 * r(); ctx.globalAlpha = a * Math.sin(v * Math.PI) * 0.95; ctx.fillStyle = i % 3 ? '#ffc25a' : '#fff0b8'; ctx.beginPath(); ctx.arc(X, Y, R * (1 - 0.4 * v), 0, 7); ctx.fill(); } ctx.restore(); }
function mesaleY(ctx, x, y, s, t, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); kut(ctx, -8, -150, 16, 230, 7, '#8a5e42', 4, KONTUR); kut(ctx, -17, -172, 34, 44, 8, '#c98f48', 4, KONTUR); alevU(ctx, 0, -168, 1.7, t + x); ctx.restore(); }
// ---------------------------------------------------------------- mancınık: a kol açısı (-1 kurulu, 1 atılmış); sepetin yerini döndürür
function mancinikY(g, x, y, s, a, sepet = 1) {
  const kol = kar(-2.24, 0.42, (a + 1) / 2), ux = Math.sin(kol), uy = -Math.cos(kol), PY = -440, bx = ux * 470, by = PY + uy * 470; g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const kiris = (P, Q, w, c = '#a87450') => { g.beginPath(); g.moveTo(...P); g.lineTo(...Q); g.strokeStyle = KONTUR; g.lineWidth = w + 9; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,230,180,0.28)'; g.lineWidth = w * 0.24; g.stroke(); };
  kiris([-190, 0], [20, PY], 24, '#7e5640'); kiris([210, 0], [20, PY], 24, '#7e5640'); kiris([-300, -4], [300, -4], 34, '#8e6246'); kiris([-120, -170], [130, -170], 18, '#7e5640');
  kiris([-ux * 170, PY - uy * 170], [bx, by], 28, '#c08a5c'); for (const q of [120, 250, 380]) { g.save(); g.translate(ux * q, PY + uy * q); g.rotate(kol); kut(g, -19, -9, 38, 18, 4, '#6a5a62', 3.6, KONTUR); g.restore(); }
  g.save(); g.translate(-ux * 170, PY - uy * 170); g.strokeStyle = KONTUR; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(-32, 44); g.moveTo(0, 0); g.lineTo(32, 44); g.stroke(); kut(g, -58, 40, 116, 96, 8, '#8c8494', 5, KONTUR); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-52, 46, 104, 20); g.restore();
  kiris([-160, 0], [0, PY], 28); kiris([180, 0], [0, PY], 28); g.beginPath(); g.arc(0, PY, 32, 0, 7); boya(g, '#6a5a62', KONTUR, 5); g.beginPath(); g.arc(0, PY, 12, 0, 7); boya(g, '#c98f48', KONTUR, 4);
  for (const X of [-220, 220]) { g.beginPath(); g.arc(X, -2, 62, 0, 7); boya(g, '#9a6a48', KONTUR, 6); g.beginPath(); g.arc(X, -2, 44, 0, 7); boya(g, '#7e5640', KONTUR, 4); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 4; kiris([X - 40 * Math.cos(q), -2 - 40 * Math.sin(q)], [X + 40 * Math.cos(q), -2 + 40 * Math.sin(q)], 8, '#b98458'); } g.beginPath(); g.arc(X, -2, 14, 0, 7); boya(g, '#c98f48', KONTUR, 4); }
  if (sepet) sepetY(g, bx, by); g.restore(); return [x + bx * s, y + by * s];
}
function sepetY(g, bx, by, on) { if (!on) { g.strokeStyle = KONTUR; g.lineWidth = 6; for (const q of [-92, 92]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + q, by + 60); g.stroke(); } } g.beginPath(); g.moveTo(bx - 98, by + 56); g.lineTo(bx + 98, by + 56); g.quadraticCurveTo(bx + 92, by + 132, bx, by + 136); g.quadraticCurveTo(bx - 92, by + 132, bx - 98, by + 56); g.closePath(); boya(g, '#c98f5c', KONTUR, 5); g.strokeStyle = 'rgba(110,64,44,0.5)'; g.lineWidth = 4; for (const q of [78, 100, 120]) { g.beginPath(); g.moveTo(bx - 90, by + q); g.quadraticCurveTo(bx, by + q + 10, bx + 90, by + q); g.stroke(); } kut(g, bx - 104, by + 46, 208, 20, 9, '#e0ae74', 4.6, KONTUR); }
// ---------------------------------------------------------------- Nemrut'un taht salonu
function tahtY(ctx, t, k = 0) {
  sabit(ctx, 'tahtY', g => {
    g.fillStyle = gradD(g, -200, 1330, [[0, '#23456e'], [0.6, '#2f6690'], [1, '#3c7c9c']]); g.fillRect(-340, -220, 1800, 1600); const r = rastgele(6); g.lineWidth = 3; for (let y = -200, i = 0; y < 1330; y += 46, i++) for (let x = -340 + (i % 2) * 44; x < 1440; x += 88) { const q = r(); g.fillStyle = q > 0.72 ? 'rgba(120,190,210,0.22)' : q < 0.2 ? 'rgba(10,20,60,0.2)' : 'rgba(255,255,255,0.03)'; g.fillRect(x + 2, y + 2, 84, 42); g.strokeStyle = 'rgba(14,30,64,0.32)'; g.strokeRect(x, y, 88, 46); }
    for (const y of [-4, 1160]) { g.fillStyle = '#c98f48'; g.fillRect(-340, y, 1800, 96); g.strokeStyle = KONTUR; g.lineWidth = 5; g.strokeRect(-350, y, 1820, 96); g.fillStyle = '#23456e'; g.fillRect(-340, y + 12, 1800, 72); for (let x = -300; x < 1440; x += 108) { g.save(); g.translate(x, y + 48); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -18, 7.4, 14, 0, 0, 7); g.fillStyle = '#fdf0cc'; g.fill(); } g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fillStyle = '#e8b04c'; g.fill(); g.restore(); } }
    g.beginPath(); g.moveTo(270, 1330); g.lineTo(270, 660); g.quadraticCurveTo(540, 380, 810, 660); g.lineTo(810, 1330); g.closePath(); boya(g, gradD(g, 480, 1330, [[0, '#6a2438'], [1, '#8e3848']]), KONTUR, 7); g.save(); g.clip(); g.strokeStyle = 'rgba(40,8,24,0.32)'; g.lineWidth = 12; for (let x = 300; x < 820; x += 54) { g.beginPath(); g.moveTo(x, 420); g.quadraticCurveTo(x + 14, 900, x, 1330); g.stroke(); } g.restore(); g.strokeStyle = '#d8a648'; g.lineWidth = 16; g.beginPath(); g.moveTo(252, 1330); g.lineTo(252, 652); g.quadraticCurveTo(540, 354, 828, 652); g.lineTo(828, 1330); g.stroke();
    g.fillStyle = gradD(g, 1320, 2150, [[0, '#b98a68'], [1, '#7a5250']]); g.fillRect(-340, 1320, 1800, 900); g.strokeStyle = 'rgba(70,36,44,0.35)'; g.lineWidth = 4; for (const y of [1400, 1510, 1660, 1860]) { g.beginPath(); g.moveTo(-340, y); g.lineTo(1460, y); g.stroke(); } for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(540 + i * 110, 1320); g.lineTo(540 + i * 250, 2200); g.stroke(); }
    g.beginPath(); g.moveTo(400, 1480); g.lineTo(680, 1480); g.lineTo(860, 2200); g.lineTo(220, 2200); g.closePath(); boya(g, gradD(g, 1480, 2200, [[0, '#a83c4a'], [1, '#7c2a3c']]), KONTUR, 5); g.strokeStyle = '#e0b456'; g.lineWidth = 9; g.beginPath(); g.moveTo(420, 1480); g.lineTo(254, 2200); g.moveTo(660, 1480); g.lineTo(826, 2200); g.stroke();
    for (const [w, y, h] of [[620, 1420, 66], [480, 1360, 62]]) kut(g, 540 - w / 2, y, w, h, 6, gradD(g, y, y + h, [[0, '#e2bb84'], [1, '#b58858']]), 5, KONTUR);
    // taht
    g.beginPath(); g.moveTo(400, 1366); g.lineTo(386, 900); g.quadraticCurveTo(430, 760, 540, 730); g.quadraticCurveTo(650, 760, 694, 900); g.lineTo(680, 1366); g.closePath(); boya(g, gradD(g, 730, 1366, [[0, '#f0c866'], [1, '#b87c30']]), KONTUR, 6); g.beginPath(); g.moveTo(430, 1300); g.lineTo(420, 920); g.quadraticCurveTo(460, 810, 540, 790); g.quadraticCurveTo(620, 810, 660, 920); g.lineTo(650, 1300); g.closePath(); boya(g, '#7c2a40', KONTUR, 5);
    for (const x of [-10, 1090]) { kut(g, x - 74, 210, 148, 1240, 10, gradD(g, 210, 1450, [[0, '#e6c08c'], [1, '#c0926a']]), 6, KONTUR); g.fillStyle = 'rgba(80,44,44,0.16)'; g.fillRect(x + 26, 214, 44, 1232); for (const y of [420, 800, 1100]) { kut(g, x - 82, y, 164, 40, 8, '#2f6690', 5, KONTUR); g.fillStyle = '#e8b04c'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(x + i * 30, y + 20, 8, 0, 7); g.fill(); } } kut(g, x - 100, 170, 200, 60, 12, '#d8a648', 6, KONTUR); kut(g, x - 100, 1420, 200, 60, 10, '#c0926a', 6, KONTUR); }
  });
  for (const x of [178, 902]) { ctx.save(); kut(ctx, x - 9, 1010, 18, 420, 6, '#a87432', 4.6, KONTUR); ctx.beginPath(); ctx.moveTo(x - 62, 966); ctx.lineTo(x + 62, 966); ctx.quadraticCurveTo(x + 46, 1026, x, 1030); ctx.quadraticCurveTo(x - 46, 1026, x - 62, 966); ctx.closePath(); boya(ctx, '#d8a648', KONTUR, 5); kut(ctx, x - 52, 1424, 104, 22, 8, '#a87432', 4.6, KONTUR); ctx.restore(); for (const [q, z] of [[-26, 1.5], [26, 1.4], [0, 2.1]]) alevU(ctx, x + q, 972, z, t + q); isikHale(ctx, x, 900, 360, 0.4, '#ffb868'); }
  if (k) kararti(ctx, k, '16,10,40');
}
// ---------------------------------------------------------------- gül bahçesi (k: ateşten güle dönüş)
const GRY = [['#a82a40', '#dc4a5a', '#f47c84'], ['#d86a80', '#f49aa6', '#ffd0d0'], ['#dcb898', '#fff0dc', '#ffffff']];
function gulBasY(g, x, y, r, k) { const [d, o, a] = GRY[k % 3]; g.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const q = i * 1.2566 + 0.5; g.beginPath(); g.ellipse(x + 0.52 * r * Math.cos(q), y + 0.46 * r * Math.sin(q), 0.6 * r, 0.52 * r, q, 0, 7); boya(g, o, KONTUR, Math.max(2.4, r * 0.1)); } g.beginPath(); g.ellipse(x, y, 0.72 * r, 0.64 * r, 0, 0, 7); g.fillStyle = o; g.fill(); g.beginPath(); g.ellipse(x - 0.12 * r, y - 0.2 * r, 0.5 * r, 0.36 * r, -0.3, 0, 7); g.fillStyle = a; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1; g.strokeStyle = d; g.lineWidth = Math.max(2, r * 0.11); g.lineCap = 'round'; for (const [R1, a0, a1] of [[0.6, 0.3, 2.6], [0.46, 2.4, 5.2], [0.3, 0.2, 3.4], [0.15, 3, 6.6]]) { g.beginPath(); g.ellipse(x, y, R1 * r, R1 * 0.86 * r, 0, a0, a1); g.stroke(); } }
function gulCaliY(g, x, y, s, tohum) { const r = rastgele(tohum); g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(30,70,50,0.28)'; g.beginPath(); g.ellipse(0, 4, 120, 20, 0, 0, 7); g.fill(); const L = []; for (let i = 0; i < 46; i++) { const a = Math.PI * r(), d = Math.sqrt(r()); L.push([112 * d * Math.cos(a), -14 - 120 * d * Math.sin(a), r()]); } L.sort((a, b) => a[2] - b[2]); g.beginPath(); g.moveTo(-104, 2); g.bezierCurveTo(-140, -70, -80, -132, 0, -128); g.bezierCurveTo(80, -132, 140, -70, 104, 2); g.closePath(); boya(g, '#3f7a4e', KONTUR, 5); for (const [X, Y, q] of L) { g.save(); g.translate(X, Y); g.rotate(-Math.PI / 2 + X * 0.009 + (q - 0.5)); g.beginPath(); g.ellipse(0, 0, 24, 12, 0, 0, 7); g.fillStyle = q > 0.66 ? '#8cc070' : q > 0.33 ? '#63a05e' : '#4d8a56'; g.fill(); g.restore(); } const k0 = Math.floor(r() * 3); for (const [X, Y, R] of [[-66, -48, 25], [58, -40, 26], [-22, -98, 25], [36, -94, 22], [-4, -40, 29]]) gulBasY(g, X + 10 * (r() - 0.5), Y + 10 * (r() - 0.5), R, k0 + (r() > 0.75 ? 1 : 0)); g.restore(); }
function gulSiraY(g, r, n, y0, y1, q0, q1) { const L = []; for (let i = 0; i < n; i++) L.push([-320 + 1720 * (i + 0.2 + 0.6 * r()) / n, y0 + (y1 - y0) * r(), Math.floor(r() * 99)]); L.sort((a, b) => a[1] - b[1]); for (const [x, y, q] of L) { if (x > q0 && x < q1) continue; gulCaliY(g, x, y, 0.42 + 0.72 * (y - 1240) / 800, q + 3); } }
function cimenY(ctx) {
  sabit(ctx, 'cimenY', g => { g.beginPath(); g.ellipse(540, 1760, 1080, 560, 0, 0, 7); g.fillStyle = gradD(g, 1200, 2150, [[0, '#a5cc78'], [0.4, '#7fb266'], [1, '#4f8a56']]); g.fill(); g.save(); g.clip(); const r = rastgele(19); for (let i = 0; i < 340; i++) { const v = r(), x = -330 + 1740 * r(), y = 1210 + 900 * v, h = 12 + 26 * v; g.strokeStyle = i % 3 ? 'rgba(50,110,66,0.55)' : 'rgba(222,240,160,0.7)'; g.lineWidth = 3 + 2 * v; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - h * 0.6, x + 9 * (r() - 0.5), y - h); g.stroke(); } g.restore(); gulSiraY(g, r, 19, 1258, 1350, 9999, 9999); });
}
function gulOnY(ctx) { sabit(ctx, 'gulOnY', g => { const r = rastgele(29); gulSiraY(g, r, 9, 1500, 1640, 190, 890); gulSiraY(g, r, 8, 1800, 1960, 270, 810); }); }
// k 0→1: çimen ve güller ortadan yayılır
function gulBahceY(ctx, t, k) { if (k <= 0.01) return; ctx.save(); if (k < 1) { ctx.beginPath(); ctx.ellipse(540, 1600, 1300 * k, 900 * k, 0, 0, 7); ctx.clip(); } cimenY(ctx); ctx.restore(); }
function gulOnyuz(ctx, t, k) { if (k <= 0.01) return; ctx.save(); if (k < 1) { ctx.beginPath(); ctx.ellipse(540, 1600, 1300 * k, 900 * k, 0, 0, 7); ctx.clip(); } gulOnY(ctx); ctx.restore(); }
// göl: şafakta, balıklar
function golY(ctx, t) { ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1240, 640, 60, 0, 0, 7); boya(ctx, gradD(ctx, 1180, 1300, [[0, '#cfe9ea'], [1, '#6fb2c4']]), 'rgba(96,58,52,0.6)', 5); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 120 + i * 104 + 14 * Math.sin(t + i), y = 1206 + (i * 37) % 68; ctx.beginPath(); ctx.moveTo(x - 36, y); ctx.quadraticCurveTo(x, y - 7, x + 36, y); ctx.stroke(); } for (let i = 0; i < 4; i++) { const x = 180 + ((i * 250 + t * 26) % 780), y = 1226 + (i % 2) * 34, q = Math.sin(t * 5 + i) * 6; ctx.fillStyle = '#4e7c8c'; ctx.beginPath(); ctx.ellipse(x, y, 24, 8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 38, y - 9 + q); ctx.lineTo(x - 38, y + 9 + q); ctx.closePath(); ctx.fill(); } ctx.restore(); }

