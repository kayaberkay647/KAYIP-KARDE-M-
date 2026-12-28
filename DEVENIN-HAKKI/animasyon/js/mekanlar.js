// DEVENİN HELAL ETMEDİĞİ TEK HAK — mekânlar: çöl, hurmalar ve çadır, kervan yolu, yıldızlı gece, seher vakti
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
function bulut(ctx, x, y, s, alfa = 1, tohum = 1, ust = '#ffffff', alt = '#b9c6e6') {
  const c = onbellek('bulut' + tohum + ust + alt, 900, 360, g => { const r = rastgele(tohum * 131 + 7); g.filter = 'blur(12px)'; for (let i = 0; i < 34; i++) { const u = (r() - 0.5) * 2, bx = 450 + u * 320, by = 235 - (1 - u * u) * 130 * r(), b = 30 + r() * 62 * (1 - 0.5 * Math.abs(u)); g.fillStyle = rgba(ust, 0.6); g.beginPath(); g.ellipse(bx, by, b * 1.5, b, 0, 0, 7); g.fill(); } g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 90, 300, [[0, rgba(ust, 0)], [1, rgba(alt, 0.8)]]); g.fillRect(0, 0, 900, 360); });
  ctx.save(); ctx.globalAlpha *= alfa; ctx.drawImage(c, x - 450 * s, y - 200 * s, 900 * s, 360 * s); ctx.restore();
}
function yildizlar(ctx, t, x0, y0, w, h, n, tohum = 6, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 1 + r() * 2.4, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28))); ctx.fillStyle = `rgba(240,244,255,${al})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } }
function havadaToz(ctx, t, n = 34, a = 0.7, renk = '#fff1cc') { const r = rastgele(9); for (let k = 0; k < n; k++) { const bx = r() * W, by = r() * H, hz = 0.3 + r() * 0.5, ph = r() * 6.28, s = 1.8 + r() * 3.4, x = (bx + 34 * Math.sin(t * hz + ph) + t * 10) % W, y = (by - t * (8 + 14 * r()) + H * 4) % H; ctx.fillStyle = rgba(renk, a * (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.2 + ph)))); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); } }
function huzme(ctx, t, a = 1, x0 = 1000, renk = '#ffe9b4') { ctx.save(); ctx.globalCompositeOperation = 'screen'; [[0, 150, 0.20], [-210, 90, 0.13], [170, 120, 0.12], [-400, 130, 0.10]].forEach(([dx, w, al], i) => { const k = a * al * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 1.7)); ctx.save(); ctx.translate(x0 + dx, -120); ctx.rotate(0.42); const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, rgba(renk, 0)); g.addColorStop(0.5, rgba(renk, k)); g.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = g; ctx.fillRect(-w / 2, 0, w, 1900); ctx.restore(); }); ctx.restore(); }
// bir sahneyi alan derinliğiyle bulanık arka plan yapar (önbellekli)
function bulanik(ctx, ad, ciz, px, hx, hy, z) { const c = onbellek('bul_' + ad, 700, 1100, g => { const k = document.createElement('canvas'); k.width = 1400; k.height = 2200; const h = k.getContext('2d'); h.translate(700, 1100); h.scale(z, z); h.translate(-hx, -hy); ciz(h); g.filter = `blur(${px / 2}px)`; g.drawImage(k, 0, 0, 700, 1100); g.filter = 'none'; }); ctx.drawImage(c, -160, -140, 1400, 2200); }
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

function masa(ctx, y) { const c = onbellek('masa', 1500, 900, g => { g.beginPath(); g.ellipse(750, 330, 720, 170, 0, 0, 7); g.fillStyle = 'rgba(30,20,44,0.35)'; g.fill(); g.beginPath(); g.ellipse(750, 300, 720, 170, 0, 0, 7); g.fillStyle = '#7d4d44'; g.fill(); g.strokeStyle = KONTUR; g.lineWidth = 5; g.stroke(); g.beginPath(); g.ellipse(750, 276, 720, 168, 0, 0, 7); g.fillStyle = gradD(g, 110, 440, [[0, '#c98a62'], [1, '#a96a50']]); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(90,46,44,0.28)'; g.lineWidth = 4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(0, 130 + k * 36); g.bezierCurveTo(400, 118 + k * 38, 900, 150 + k * 34, 1500, 128 + k * 36); g.stroke(); } g.fillStyle = 'rgba(255,226,170,0.25)'; g.beginPath(); g.ellipse(560, 190, 420, 60, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#6a4248'; g.fillRect(690, 470, 120, 430); }); ctx.drawImage(c, -210, y - 276); }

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
// ---------------- çöl ve bozkır: kum sırtları, hurmalar, çadır. o: { v, cadir, hurma, yol }
const hurmaDY = (g, x, y, h, r, eg = 0.1) => { const X = x + eg * h; g.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const u = i / 25, px = x + eg * h * u * u, py = y - h * u, w = kar(h * 0.075, h * 0.046, u); g.fillStyle = i % 2 ? '#8a6242' : '#a67c54'; g.beginPath(); g.moveTo(px - w * 0.62, py); g.lineTo(px + w * 0.62, py); g.lineTo(px + w * 0.46, py - h / 23); g.lineTo(px - w * 0.46, py - h / 23); g.fill(); g.fillStyle = 'rgba(50,28,20,0.32)'; g.fillRect(px + w * 0.12, py - h / 25, w * 0.42, h / 26); } g.fillStyle = '#b0682c'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(X + (r() - 0.5) * h * 0.16, y - h * (0.93 - 0.08 * r()), h * 0.016, 0, 7); g.fill(); } for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.02 + 0.96 * i / 12), L = h * (0.44 + 0.1 * r()), ex = X + Math.cos(a) * L, ey = y - h + Math.sin(a) * L * 0.62 + L * 0.34, mx = X + Math.cos(a) * L * 0.6, my = y - h + Math.sin(a) * L * 0.9; const yp = ['#3a6a38', '#5a8c44', '#86ae56'][i % 3]; g.strokeStyle = yp; for (let j = 1; j < 26; j++) { const u = j / 26, v = 1 - u, px = v * v * X + 2 * u * v * mx + u * u * ex, py = v * v * (y - h) + 2 * u * v * my + u * u * ey, b = h * 0.13 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.86)); g.lineWidth = h * 0.011; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.sign(Math.cos(a) || 1) * b * 0.3, py + b * 0.4, px + Math.sign(Math.cos(a) || 1) * b * 0.42, py + b); g.stroke(); } g.lineWidth = h * 0.014; g.beginPath(); g.moveTo(X, y - h); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); } };
const cadirDY = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(50,28,34,0.3)'; g.beginPath(); g.ellipse(10, 6, 300, 26, 0, 0, 7); g.fill(); const q = g.createLinearGradient(-270, 0, 270, 0); q.addColorStop(0, '#f2e2c0'); q.addColorStop(0.45, '#d8bc8c'); q.addColorStop(1, '#a07c58'); g.fillStyle = q; g.beginPath(); g.moveTo(-270, 0); g.quadraticCurveTo(-190, -150, 0, -290); g.quadraticCurveTo(190, -150, 270, 0); g.closePath(); g.fill(); g.save(); g.clip(); for (const [a, c] of [[-200, '#a8443a'], [-100, '#3f7478'], [100, '#3f7478'], [200, '#a8443a']]) { g.strokeStyle = rgba(c, 0.8); g.lineWidth = 17; g.beginPath(); g.moveTo(0, -300); g.quadraticCurveTo(a * 0.6, -140, a, 10); g.stroke(); } g.restore(); g.fillStyle = '#4a2c2a'; g.beginPath(); g.moveTo(-64, 0); g.quadraticCurveTo(-30, -110, 0, -196); g.quadraticCurveTo(30, -110, 64, 0); g.fill(); g.fillStyle = '#e8d0a4'; g.beginPath(); g.moveTo(-64, 0); g.quadraticCurveTo(-30, -110, 0, -196); g.quadraticCurveTo(-56, -90, -104, 0); g.fill(); g.strokeStyle = '#6a4630'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -284); g.lineTo(0, -330); g.stroke(); g.fillStyle = '#c84a3c'; g.beginPath(); g.moveTo(3, -330); g.lineTo(60, -314); g.lineTo(3, -298); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,60,40,0.8)'; for (const s1 of [-1, 1]) { g.beginPath(); g.moveTo(s1 * 200, -92); g.lineTo(s1 * 330, 8); g.stroke(); } g.restore(); };
function colDY(ctx, t, k, o = {}) {
  const v = o.v || 'gun'; gokDs(ctx, t, k, v, o.gok || {});
  katDs(ctx, k, 0.2, 'clA' + v, g => { const V = VKT[v].dag; for (const [y, h, f, p, c] of [[1130, 120, 0.004, 1, hexKar(V[0], '#e8c8a0', 0.4)], [1180, 90, 0.006, 3, hexKar(V[1], '#e0b888', 0.55)]]) { g.fillStyle = gradD(g, y - h, y + 160, [[0, c], [1, hexKar(c, VKT[v].gok[3][1], 0.5)]]); g.beginPath(); g.moveTo(-330, 2200); for (let x = -330; x <= 1410; x += 12) g.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * f + p)) - 10 * Math.sin(x * f * 3.7)); g.lineTo(1410, 2200); g.fill(); } });
  katDs(ctx, k, 0.5, 'clB' + v, g => { const r = rastgele(5); for (const [y, h, f, p, c1, c2] of [[1230, 90, 0.0052, 0.4, '#f2cf94', '#c98f58'], [1290, 60, 0.0074, 2.6, '#eec488', '#c08450']]) { const Y = x => y - h * Math.pow(0.5 + 0.5 * Math.sin(x * f + p), 1.5); g.fillStyle = gradD(g, y - h, y + 90, [[0, c1], [1, c2]]); g.beginPath(); g.moveTo(-330, 2200); for (let x = -330; x <= 1410; x += 10) g.lineTo(x, Y(x)); g.lineTo(1410, 2200); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(150,90,50,0.16)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { g.beginPath(); for (let x = -330; x <= 1410; x += 24) g[x === -330 ? 'moveTo' : 'lineTo'](x, Y(x) + 12 + i * 9 + 5 * Math.sin(x * 0.02 + i)); g.stroke(); } g.restore(); } if (o.hurma !== 0) { hurmaDY(g, 80, 1270, 250, r, 0.12); hurmaDY(g, 170, 1276, 190, r, -0.14); hurmaDY(g, 1000, 1262, 220, r, 0.1); } vaktiSur(g, v); });
  katDs(ctx, k, 1, 'clC' + v + (o.cadir || 0), g => { const r = rastgele(15); const Y = x => 1330 + 14 * Math.sin(x * 0.006 + 1); g.fillStyle = gradD(g, 1310, 2200, [[0, '#f0c98e'], [0.4, '#d9a468'], [1, '#a8744a']]); g.beginPath(); g.moveTo(-330, 2200); for (let x = -330; x <= 1410; x += 14) g.lineTo(x, Y(x)); g.lineTo(1410, 2200); g.fill(); g.save(); g.clip(); for (let i = 0; i < 34; i++) { const y = 1350 + 26 * i * (0.6 + i * 0.022); g.strokeStyle = i % 2 ? 'rgba(130,78,44,0.16)' : 'rgba(255,240,206,0.28)'; g.lineWidth = 2 + i * 0.12; g.beginPath(); for (let x = -330; x <= 1410; x += 26) g[x === -330 ? 'moveTo' : 'lineTo'](x, y + 7 * Math.sin(x * 0.012 + i * 1.3) + 4 * Math.sin(x * 0.031 + i)); g.stroke(); } for (let i = 0; i < 46; i++) { const u = r(), x = -330 + r() * 1740, y = 1360 + u * 800, w = 5 + 14 * u; g.fillStyle = '#8a6a50'; g.beginPath(); g.ellipse(x, y + w * 0.3, w, w * 0.6, 0, 0, 7); g.fill(); g.fillStyle = '#d4b48c'; g.beginPath(); g.ellipse(x - 1, y, w * 0.84, w * 0.48, 0, 0, 7); g.fill(); } for (let i = 0; i < 26; i++) { const u = r(), x = -330 + r() * 1740, y = 1370 + u * 780; for (let j = 0; j < 7; j++) { g.strokeStyle = rgba(j % 2 ? '#8a8a4a' : '#b0a45a', 0.9); g.lineWidth = 2 + 2 * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (j - 3) * 4, y - 14 - 16 * u, x + (j - 3) * (8 + 6 * u), y - 20 - 28 * u); g.stroke(); } } g.restore(); if (o.cadir) cadirDY(g, 880, 1392, 1.15); vaktiSur(g, v); });
}
// ================================================================ AÇIK HAVA MEKÂNLARI: katmanlı derinlik, dört vakit (safak, gun, aksam, gece)
const VKT = {
  safak: { gok: [[0, '#6d8fcb'], [0.32, '#a9bfe2'], [0.52, '#f2cdbd'], [0.66, '#ffdcab'], [1, '#fff1d2']], isik: [800, 900, 62, '#fffbe8', '#ffd48c'], dag: ['#c4bfd9', '#a3aec6', '#86a5a0'], cizgi: '#8a94ac', tint: '#ffe9d6', bul: ['#fff6ee', '#e6b6b4'] },
  gun: { gok: [[0, '#3f8fd6'], [0.36, '#83bdeb'], [0.62, '#c9e6f4'], [1, '#f4f6e6']], isik: [830, 330, 66, '#ffffff', '#fff2c0'], dag: ['#b4cfe0', '#93bbc2', '#7eae92'], cizgi: '#7da2a8', tint: null, bul: ['#ffffff', '#b8cfe4'] },
  aksam: { gok: [[0, '#454a92'], [0.28, '#8d63a4'], [0.46, '#dd8078'], [0.6, '#ffb468'], [1, '#ffe2a2']], isik: [250, 985, 92, '#fff4c4', '#ffb550'], dag: ['#c98896', '#9c6488', '#6e4c74'], cizgi: '#5c4068', tint: '#ffcfa4', bul: ['#ffcf9e', '#a8608c'] },
  gece: { gok: [[0, '#070c2a'], [0.42, '#172456'], [0.68, '#34467f'], [1, '#6474a2']], isik: [806, 320, 58, '#fdf6dc', '#b8c8ff'], dag: ['#2f3c70', '#232e5a', '#182046'], cizgi: '#161d40', tint: '#6e80c4', bul: ['#5c6ca4', '#232c5c'] },
};
// katman boyası: vaktin rengi yalnız çizili yerlere işler
function vaktiSur(g, v) { const T = VKT[v].tint; if (!T) return; const c = g.canvas, q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = T; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(q, 0, 0); g.restore(); }
const katDs = (ctx, k, d, ad, ciz) => kat(ctx, k, d, c => sabit(c, ad, ciz));
// tek bulut kümesi (bir kez çizilir, sonra yavaşça süzülür)
function bulutDs(ctx, x, y, s, a, v, n = 1) { const [U, A] = VKT[v].bul, c = onbellek('blD' + v + n, 620, 300, g => { const r = rastgele(77 * n + 5), L = []; for (let i = 0; i < 26; i++) { const q = r(); L.push([310 + (q - 0.5) * 430, 190 - (1 - Math.abs(q - 0.5) * 2) * 90 * r(), 34 + 56 * (1 - Math.abs(q - 0.5) * 1.7) * (0.5 + 0.5 * r())]); } g.filter = 'blur(9px)'; for (const [X, Y, R] of L) { g.fillStyle = rgba(A, 0.55); g.beginPath(); g.ellipse(X, Y + 16, R * 1.2, R * 0.72, 0, 0, 7); g.fill(); } g.filter = 'blur(6px)'; for (const [X, Y, R] of L) { g.fillStyle = rgba(U, 0.6); g.beginPath(); g.ellipse(X - 5, Y - 8, R, R * 0.66, 0, 0, 7); g.fill(); } g.filter = 'none'; }); ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(c, x - 310 * s, y - 170 * s, 620 * s, 300 * s); ctx.restore(); }
function gokDs(ctx, t, k, v, o = {}) {
  const V = VKT[v], [ix, iy, ir, ic, ih] = o.isik ? [...o.isik, ...V.isik.slice(o.isik.length)] : V.isik;
  kat(ctx, k, 0.05, c => { sabit(c, 'gokD' + v, g => { g.fillStyle = gradD(g, -200, 1400, V.gok); g.fillRect(-320, -200, 1720, 2350); }); if (v === 'gece') yildizlar(c, t, -300, -180, 1680, 1150, 130, 6, 0.95); c.save(); c.globalCompositeOperation = 'screen'; hale(c, ix, iy, ir * (v === 'gun' ? 8 : 9), ih, 0.62 + 0.04 * Math.sin(t * 1.1)); hale(c, ix, iy, ir * 3.2, ic, 0.6); c.restore(); c.fillStyle = ic; c.beginPath(); c.arc(ix, iy, ir, 0, 7); c.fill(); if (v === 'gece') { c.fillStyle = 'rgba(150,160,200,0.28)'; for (const [x, y, q] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.42, 0.14], [0.36, -0.4, 0.1]]) { c.beginPath(); c.arc(ix + x * ir, iy + y * ir, q * ir, 0, 7); c.fill(); } } });
  kat(ctx, k, 0.12, c => { const L = o.bulut || [[120, 380, 1.0, 1, 7], [760, 560, 1.25, 2, 5], [1080, 250, 0.8, 3, 9], [380, 180, 0.7, 4, 6]]; for (const [x, y, s, n, h] of L) { const X = ((x + t * h + 500) % 2000 + 2000) % 2000 - 460; bulutDs(c, X, y, s, v === 'gece' ? 0.55 : 0.92, v, n); } });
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

// ================================================================ DEVE: yük, yemlik, alçak masa, yol levhası
// çuval ve sandıktan yük; n: 1 olağan yük, 2 iki katı. (x,y): devenin sırtı
function yukD(g, x, y, s, n, t) {
  const cuv = (X, Y, w, h, a, c) => { g.save(); g.translate(X, Y); g.rotate(a); const q = g.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, hexKar(c, '#ffffff', 0.25)); q.addColorStop(0.55, c); q.addColorStop(1, hexKar(c, '#3a2020', 0.32)); g.fillStyle = q; g.strokeStyle = KONTUR; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-w * 0.34, -h); g.bezierCurveTo(-w * 1.1, -h * 0.7, -w * 1.1, h * 0.8, -w * 0.7, h); g.quadraticCurveTo(0, h * 1.12, w * 0.7, h); g.bezierCurveTo(w * 1.1, h * 0.8, w * 1.1, -h * 0.7, w * 0.34, -h); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(-w * 0.3, -h); g.lineTo(-w * 0.42, -h * 1.26); g.lineTo(w * 0.42, -h * 1.26); g.lineTo(w * 0.3, -h); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#7a4a2c'; g.lineWidth = 6; g.beginPath(); g.moveTo(-w * 0.34, -h); g.lineTo(w * 0.34, -h); g.stroke(); g.restore(); };
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; const h = 1.6 * Math.sin(t * 3);
  if (n > 1) { g.save(); g.translate(0, -8 + h); for (const [X, Y, w, H, c] of [[-4, -118, 118, 62, '#a4683c']]) { g.fillStyle = gradD(g, Y - H, Y + H, [[0, '#c88a54'], [1, '#7a4a2c']]); g.strokeStyle = KONTUR; g.lineWidth = 3.4; g.beginPath(); g.roundRect(X - w, Y - H / 2, w * 2, H, 10); g.fill(); g.stroke(); g.fillStyle = '#d9a83c'; for (const q of [-0.62, 0.62]) g.fillRect(X + q * w - 9, Y - H / 2, 18, H); g.beginPath(); g.roundRect(X - 14, Y - 14, 28, 26, 5); g.fill(); g.stroke(); } cuv(-72, -204, 56, 50, -0.1, '#c9a878'); cuv(66, -206, 58, 52, 0.1, '#b8946a'); g.fillStyle = '#b8443c'; g.strokeStyle = KONTUR; g.lineWidth = 3.4; g.beginPath(); g.roundRect(-108, -298, 216, 46, 23); g.fill(); g.stroke(); g.fillStyle = '#f0d9a0'; for (const q of [-70, 0, 70]) g.fillRect(q - 6, -297, 12, 44); g.restore(); cuv(-128, 8, 62, 74, 0.16, '#c9a878'); cuv(128, 8, 62, 74, -0.16, '#c49c6a'); }
  cuv(-66, 26 + h * 0.4, 66, 74, 0.1, '#d2b184'); cuv(70, 28 + h * 0.4, 66, 74, -0.1, '#c49f70');
  g.strokeStyle = '#6e4630'; g.lineWidth = 6; g.beginPath(); g.moveTo(-136, 4); g.quadraticCurveTo(0, -56, 140, 4); g.stroke(); if (n > 1) { g.beginPath(); g.moveTo(-124, -40); g.quadraticCurveTo(-134, -300, 0, -306); g.quadraticCurveTo(134, -300, 124, -40); g.stroke(); } g.restore();
}
// yemlik: arpa sepeti ve su kovası; a, w: doluluk 0..1. Kesik çizgi, gereken miktarı gösterir
function yemlikD(g, x, z, s, a, w, t) {
  g.save(); g.translate(x, z); g.scale(s, s); g.lineJoin = 'round'; golge(g, -120, 6, 130, 0.34); golge(g, 130, 6, 110, 0.34); g.strokeStyle = KONTUR; g.lineWidth = 3.6;
  const H = 40 + 130 * a, tep = () => { g.beginPath(); g.moveTo(-232, -92); g.quadraticCurveTo(-170, -92 - H * 1.02, -120, -92 - H); g.quadraticCurveTo(-70, -92 - H * 1.02, -8, -92); g.closePath(); }; tep(); g.fillStyle = gradD(g, -92 - H, -80, [[0, '#ffe09a'], [1, '#d49a44']]); g.fill(); g.stroke(); g.save(); g.clip(); { const r = rastgele(8); for (let i = 0; i < 110; i++) { g.save(); g.translate(-232 + 224 * r(), -92 - 170 * r()); g.rotate(r() * 3); g.fillStyle = r() < 0.5 ? '#fff0c0' : '#b87c34'; g.beginPath(); g.ellipse(0, 0, 8, 3.4, 0, 0, 7); g.fill(); g.restore(); } } g.restore();
  g.fillStyle = gradD(g, -96, 0, [[0, '#b87e4e'], [1, '#7c4e30']]); g.beginPath(); g.moveTo(-244, -96); g.lineTo(4, -96); g.lineTo(-22, 0); g.lineTo(-218, 0); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(60,30,20,0.4)'; g.lineWidth = 5; for (const Y of [-70, -44, -20]) { g.beginPath(); g.moveTo(-236 - Y * 0.2, Y); g.lineTo(-4 + Y * 0.2, Y); g.stroke(); }
  g.strokeStyle = KONTUR; g.lineWidth = 3.6; g.fillStyle = '#e8eef4'; g.beginPath(); g.moveTo(44, -176); g.lineTo(220, -176); g.lineTo(200, 0); g.lineTo(64, 0); g.closePath(); g.fill(); g.save(); g.clip(); const wy = -14 - 140 * w; g.fillStyle = gradD(g, wy, 0, [[0, '#8fd4f4'], [1, '#3a86c4']]); g.beginPath(); g.moveTo(30, 10); for (let X = 30; X <= 236; X += 14) g.lineTo(X, wy + 4 * Math.sin(X * 0.05 + t * 3)); g.lineTo(236, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(70, -170, 14, 160); g.restore(); g.beginPath(); g.moveTo(44, -176); g.lineTo(220, -176); g.lineTo(200, 0); g.lineTo(64, 0); g.closePath(); g.stroke(); g.fillStyle = '#8a5c3a'; for (const Y of [-182, -16]) { g.beginPath(); g.roundRect(Y < -100 ? 36 : 56, Y, Y < -100 ? 192 : 152, 18, 7); g.fill(); g.stroke(); }
  if (a < 0.98) { g.strokeStyle = 'rgba(180,50,50,0.85)'; g.lineWidth = 6; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-232, -96); g.quadraticCurveTo(-170, -265, -120, -262); g.quadraticCurveTo(-70, -265, -8, -96); g.stroke(); g.beginPath(); g.moveTo(52, -154); g.lineTo(212, -154); g.stroke(); g.setLineDash([]); } g.restore();
}
// alçak yer masası: üstünde yazısız bir hesap defteri ve iki fincan
function masaD(g, x, z, s) { g.save(); g.translate(x, z); g.scale(s, s); golge(g, 0, 6, 150, 0.34); g.strokeStyle = KONTUR; g.lineWidth = 3.4; g.lineJoin = 'round'; for (const X of [-104, 84]) { g.fillStyle = '#7a4c2e'; g.beginPath(); g.roundRect(X, -78, 22, 80, 5); g.fill(); g.stroke(); } g.fillStyle = gradD(g, -106, -66, [[0, '#d49a62'], [1, '#9a6038']]); g.beginPath(); g.ellipse(0, -84, 150, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c98c56'; g.beginPath(); g.ellipse(0, -92, 150, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fbf0d6'; g.beginPath(); g.moveTo(-62, -92); g.lineTo(-44, -112); g.quadraticCurveTo(-18, -118, 0, -108); g.quadraticCurveTo(20, -118, 46, -112); g.lineTo(62, -92); g.quadraticCurveTo(24, -100, 0, -88); g.quadraticCurveTo(-24, -100, -62, -92); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(120,80,50,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -108); g.lineTo(0, -89); g.stroke(); g.restore(); }
// yol ayrımı levhası: yazısız iki ok
function levhaD(g, x, z, s) { g.save(); g.translate(x, z); g.scale(s, s); golge(g, 0, 4, 60, 0.3); g.strokeStyle = KONTUR; g.lineWidth = 3.4; g.lineJoin = 'round'; g.fillStyle = '#8a5a38'; g.beginPath(); g.roundRect(-11, -330, 22, 334, 5); g.fill(); g.stroke(); for (const [y, d, c] of [[-306, 1, '#d8a868'], [-232, -1, '#c48e54']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-86 * d, y - 28); g.lineTo(76 * d, y - 28); g.lineTo(118 * d, y); g.lineTo(76 * d, y + 28); g.lineTo(-86 * d, y + 28); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
// kervan yolu: ufka kıvrılan iz (düş balonu içinde)
function yolIzD(c) { c.save(); c.beginPath(); c.ellipse(0, 6, 168, 104, 0, 0, 7); c.clip(); c.fillStyle = '#cfe6f6'; c.fillRect(-200, -140, 400, 300); c.fillStyle = gradD(c, -100, 100, [[0, '#ffe2a8'], [1, '#e4a860']]); c.beginPath(); c.moveTo(-190, 20); c.quadraticCurveTo(-60, -20, 190, 10); c.lineTo(190, 130); c.lineTo(-190, 130); c.fill(); c.strokeStyle = '#a86a3c'; c.lineWidth = 9; c.lineCap = 'round'; c.setLineDash([18, 16]); c.beginPath(); c.moveTo(-110, 84); c.bezierCurveTo(-20, 60, -90, 24, 10, 18); c.bezierCurveTo(80, 12, 60, -14, 104, -22); c.stroke(); c.setLineDash([]); c.fillStyle = '#4f9a5a'; for (const [x, y] of [[104, -46], [126, -40]]) { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); } c.restore(); }

