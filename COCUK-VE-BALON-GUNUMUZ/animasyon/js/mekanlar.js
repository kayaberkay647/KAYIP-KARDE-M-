// ÇOCUK VE BALON (GÜNÜMÜZ) — mekânlar: oyun parkı (salıncak, kaydırak), çocuk odası (gece), geceden sabaha şehir göğü, bahar yolu, gün batımında çiçekli tepe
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
function sehirSilueti(g, x0, x1, y, tohum, L, sicak = 0) {      // ufukta apartmanlar
  const r = rastgele(tohum); for (const [k, h0, h1, ren, cam] of L) { let x = x0; while (x < x1) { const w = 54 + r() * 70, h = h0 + r() * (h1 - h0); g.fillStyle = ren; g.beginPath(); g.roundRect(x, y - h, w, h + 40, [5, 5, 0, 0]); g.fill(); if (r() < 0.3) g.fillRect(x + w * 0.4, y - h - 26, 6, 28); if (cam) for (let a = x + 11; a < x + w - 14; a += 20) for (let b = y - h + 14; b < y - 16; b += 26) if (r() < 0.62) { g.fillStyle = r() < sicak ? '#ffe2a0' : cam; g.fillRect(a, b, 10, 14); } x += w + (r() < 0.35 ? 14 : -4); } }
}
function pencereM(g, x, y, w, h, gece, perde = '#e9b3a0') {      // geniş modern pencere: dışarıda ağaçlı şehir
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = gradD(g, y, y + h, gece ? [[0, '#202a5c'], [1, '#5a65a4']] : [[0, '#86c4ea'], [0.6, '#cdeaf4'], [1, '#fdf2d6']]); g.fillRect(x, y, w, h);
  if (gece) { const r = rastgele(8); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,250,230,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(x + r() * w, y + r() * h * 0.5, 1.4 + r() * 2, 0, 7); g.fill(); } hale(g, x + w * 0.72, y + h * 0.2, 150, '#dfe6ff', 0.55); g.fillStyle = '#fbf6e2'; g.beginPath(); g.arc(x + w * 0.72, y + h * 0.2, 32, 0, 7); g.fill(); }
  else { bulut(g, x + w * 0.3, y + h * 0.22, 0.42, 0.95, 3); bulut(g, x + w * 0.84, y + h * 0.36, 0.34, 0.85, 5); }
  sehirSilueti(g, x - 20, x + w + 20, y + h * 0.88, 12, gece ? [[0, h * 0.2, h * 0.42, '#38427e', '#6a74b0'], [1, h * 0.1, h * 0.28, '#2a3268', '#ffdf98']] : [[0, h * 0.2, h * 0.42, '#c2d5e2', '#dfeaf0'], [1, h * 0.1, h * 0.28, '#e9c7ae', '#fdf0dc']], gece ? 0.5 : 0);
  const yy = gece ? ['#1f2c50', '#27375e', '#2f436a', '#3a5074'] : YESIL; for (const [q, b, s] of [[0.1, 1.06, 0.5], [0.5, 1.1, 0.42], [0.9, 1.05, 0.56]]) agac(g, x + w * q, y + h * b, s, yy, Math.round(q * 20) + 3); g.restore();
  g.strokeStyle = KON; g.lineWidth = 34; g.strokeRect(x, y, w, h); g.strokeStyle = gece ? '#cfc8e0' : '#fffaf0'; g.lineWidth = 25; g.strokeRect(x, y, w, h); g.lineWidth = 19; g.strokeStyle = KON; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke(); g.strokeStyle = gece ? '#cfc8e0' : '#fffaf0'; g.lineWidth = 11; g.stroke(); kut(g, x - 34, y + h + 8, w + 68, 26, 8, gece ? '#cfc8e0' : '#fffaf0', 4);
  for (const q of [-1, 1]) { const X = x + w / 2 + q * (w / 2 + 14), p = perde; g.beginPath(); g.moveTo(X - q * 64, y - 62); g.lineTo(X + q * 74, y - 62); g.quadraticCurveTo(X + q * 82, y + h * 0.6, X + q * 70, y + h + 200); g.lineTo(X - q * 26, y + h + 200); g.quadraticCurveTo(X - q * 10, y + h * 0.5, X - q * 64, y - 62); g.closePath(); g.fillStyle = p; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.4; g.stroke(); g.strokeStyle = 'rgba(90,40,50,0.22)'; g.lineWidth = 6; for (const k of [-26, 8, 42]) { g.beginPath(); g.moveTo(X + q * k, y - 56); g.quadraticCurveTo(X + q * (k + 14), y + h * 0.6, X + q * (k + 8), y + h + 192); g.stroke(); } }
  g.strokeStyle = KON; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 110, y - 70); g.lineTo(x + w + 110, y - 70); g.stroke(); g.strokeStyle = '#c99a62'; g.lineWidth = 10; g.stroke();
}
// şehre bakan çiçekli tepe: kapanışlar için ferah gökyüzü
function tepeM(ctx, t, v = 0) {                    // v: 0 sabah, 1 gün batımı
  sabit(ctx, 'tepeM' + v, g => {
    g.fillStyle = gradD(g, -200, 1240, v ? [[0, '#5a5aa6'], [0.35, '#b276ae'], [0.62, '#f29c84'], [0.85, '#ffcf90'], [1, '#ffe6b4']] : [[0, '#5fb0e6'], [0.5, '#a9dcf2'], [0.82, '#e6f4ee'], [1, '#fdf0d0']]); g.fillRect(-320, -200, 1720, 1460); hale(g, 540, 1000, 720, v ? '#ffe2a0' : '#fff7da', 0.85);
    const u = v ? ['#c98a9c', '#a86c94', '#8a5a8a'] : ['#bcd4de', '#a9c4cf', '#e3c4ac']; sehirSilueti(g, -320, 1400, 1150, 21, [[0, 110, 250, u[0], v ? '#ffd9a0' : '#dfeaf0'], [1, 60, 170, v ? u[1] : u[2], v ? '#ffe2a6' : '#fdf0dc']], v ? 0.6 : 0); g.fillStyle = v ? '#8a6a92' : '#93c08a'; g.beginPath(); g.moveTo(-320, 1190); g.quadraticCurveTo(100, 1090, 560, 1160); g.quadraticCurveTo(1000, 1090, 1400, 1180); g.lineTo(1400, 1500); g.lineTo(-320, 1500); g.fill(); const Y = v ? ['#5f5480', '#76628c', '#94749a', '#c08a98', '#e2a890', '#ffcf9a'] : YESIL; for (const [x, s] of [[-140, 0.7], [70, 0.5], [250, 0.42], [840, 0.46], [1010, 0.6], [1220, 0.74]]) agac(g, x, 1230, s, Y, Math.round(x) & 15);
    g.fillStyle = gradD(g, 1200, 2150, v ? [[0, '#8f7a86'], [0.4, '#6a6078'], [1, '#463f64']] : [[0, '#a9d483'], [0.4, '#86bf72'], [1, '#5a9a60']]); g.beginPath(); g.moveTo(-320, 1330); g.quadraticCurveTo(540, 1180, 1400, 1330); g.lineTo(1400, 2150); g.lineTo(-320, 2150); g.fill(); const r = rastgele(41); g.lineCap = 'round'; for (let i = 0; i < 620; i++) { const q = r(), y = 1330 + q * 800, x = -320 + r() * 1720, s = 10 + q * 28; g.strokeStyle = rgba(r() < 0.5 ? (v ? '#d8a48e' : '#d6eb9c') : (v ? '#3d3860' : '#4a8a5a'), 0.5); g.lineWidth = 2.4 + q * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - s * 0.6, x + (r() - 0.5) * s, y - s); g.stroke(); }
    for (let i = 0; i < 150; i++) { const q = r(), y = 1350 + q * 780, x = -320 + r() * 1720, b = 5 + q * 12, c = ['#ffffff', '#ffe07a', '#f79ab0', '#ffb38a'][i % 4]; g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.257; g.beginPath(); g.arc(x + Math.cos(a) * b * 0.62, y + Math.sin(a) * b * 0.5, b * 0.44, 0, 7); g.fill(); } g.fillStyle = '#f0a83e'; g.beginPath(); g.arc(x, y, b * 0.34, 0, 7); g.fill(); }
  });
  const c1 = v ? ['#ffe0c8', '#c08ab0'] : ['#ffffff', '#c4dcec']; bulut(ctx, 200 + 9 * t, 700, 0.8, 0.85, 3, ...c1); bulut(ctx, 900 + 6 * t, 830, 0.6, 0.8, 5, ...c1); for (let i = 0; i < 4; i++) kus(ctx, 120 + i * 70 + 26 * t % 1400, 880 - i * 26 + (i % 2) * 40 - 3 * t, 0.5, t, i * 1.3);
}
// oyun parkı: şehir, ağaçlar, kaydırak, kum havuzu, salıncak iskeleti (salıncaklar ayrı çizilir)
function oyunParki(ctx, t, o = {}) {
  sabit(ctx, 'oyunParki', g => {
    g.fillStyle = gradD(g, -200, 1150, [[0, '#63b2e8'], [0.55, '#b4e0f3'], [1, '#fdf2d6']]); g.fillRect(-320, -200, 1720, 1500); hale(g, 860, 160, 620, '#fff6d8', 0.8); sehirSilueti(g, -320, 1400, 1080, 9, [[0, 120, 270, '#bcd4e2', '#dfeaf0'], [1, 70, 190, '#ecccb4', '#fff2de']]);
    for (const [x, y, s, r] of [[-190, 1140, 1.0, YESIL], [20, 1110, 0.72, BAHAR], [230, 1100, 0.6, YESIL], [470, 1096, 0.54, YESIL], [660, 1100, 0.62, BAHAR], [900, 1104, 0.7, YESIL], [1130, 1120, 0.86, BAHAR], [1330, 1150, 1.0, YESIL]]) agac(g, x, y, s, r, Math.abs(x) % 17 + 2);
    g.fillStyle = gradD(g, 1080, 2150, [[0, '#b4da8c'], [0.35, '#92c878'], [1, '#62a566']]); g.beginPath(); g.moveTo(-320, 1120); g.quadraticCurveTo(300, 1060, 700, 1090); g.quadraticCurveTo(1100, 1060, 1400, 1110); g.lineTo(1400, 2150); g.lineTo(-320, 2150); g.fill();
    for (let i = 0; i < 24; i++) { const x = -310 + i * 74; g.beginPath(); g.moveTo(x - 17, 1172); g.lineTo(x - 17, 1072); g.lineTo(x, 1048); g.lineTo(x + 17, 1072); g.lineTo(x + 17, 1172); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = KON; g.lineWidth = 3.4; g.stroke(); } for (const y of [1092, 1136]) { g.fillStyle = '#f4e9da'; g.fillRect(-320, y, 1720, 14); g.strokeRect(-330, y, 1740, 14); }
    // toprak yol + kum havuzu
    g.fillStyle = gradD(g, 1360, 1600, [[0, '#f8e4c4'], [1, '#e8caa2']]); g.beginPath(); g.moveTo(-320, 1392); g.quadraticCurveTo(200, 1350, 540, 1372); g.quadraticCurveTo(960, 1396, 1400, 1356); g.lineTo(1400, 1590); g.quadraticCurveTo(900, 1620, 500, 1590); g.quadraticCurveTo(80, 1570, -320, 1604); g.closePath(); g.fill();
    // kaydırak (solda, arkada)
    g.save(); g.translate(40, 1330); g.lineJoin = 'round'; g.lineCap = 'round'; for (const x of [-150, -40]) kut(g, x - 9, -330, 18, 336, 5, '#e5694f', 4.4); for (let i = 0; i < 6; i++) kut(g, -150, -290 + i * 48, 110, 13, 5, '#f4c25a', 3.6); kut(g, -168, -346, 150, 24, 8, '#4a9ab0', 4.6); g.beginPath(); g.moveTo(-22, -346); g.bezierCurveTo(90, -330, 90, -70, 250, -32); g.lineTo(300, -30); g.lineTo(300, 4); g.lineTo(236, 6); g.bezierCurveTo(50, -40, 60, -290, -22, -312); g.closePath(); g.fillStyle = '#f4c25a'; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 8; g.beginPath(); g.moveTo(4, -334); g.bezierCurveTo(96, -300, 96, -66, 246, -24); g.stroke(); for (const x of [-168, -36]) { kut(g, x, -470, 14, 130, 5, '#4a9ab0', 4); } g.beginPath(); g.moveTo(-196, -462); g.lineTo(-95, -556); g.lineTo(6, -462); g.closePath(); g.fillStyle = '#ee7f6a'; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.8; g.stroke(); g.restore();
    const r = rastgele(57); g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const v = r(), y = v < 0.36 ? 1180 + r() * 170 : 1610 + r() * 520, x = -320 + r() * 1720, s = 9 + ((y - 1100) / 1000) * 26; g.strokeStyle = rgba(r() < 0.5 ? '#dcefa4' : '#4f9460', 0.55); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - s * 0.6, x + (r() - 0.5) * s, y - s); g.stroke(); }
    for (let i = 0; i < 90; i++) { const y = i < 26 ? 1190 + r() * 150 : 1620 + r() * 500, x = -320 + r() * 1720, b = 4 + ((y - 1100) / 1000) * 11, c = ['#fff', '#ffe07a', '#f79ab0'][i % 3]; g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.257; g.beginPath(); g.arc(x + Math.cos(a) * b * 0.62, y + Math.sin(a) * b * 0.5, b * 0.44, 0, 7); g.fill(); } g.fillStyle = '#f0a83e'; g.beginPath(); g.arc(x, y, b * 0.34, 0, 7); g.fill(); }
  });
  bulut(ctx, 240 + 9 * t, 330, 0.9, 0.95, 3, '#ffffff', '#cfe2f0'); bulut(ctx, 880 + 6 * t, 560, 0.62, 0.9, 5, '#ffffff', '#cfe2f0');
  if (o.salincak !== 0) salincakIskelet(ctx, 940, 1340, 1);
}
function salincakIskelet(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; for (const [w, c] of [[30, KON], [20, '#4a9ab0']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const q of [-1, 1]) { ctx.moveTo(q * 200, -520); ctx.lineTo(q * 270, 0); ctx.moveTo(q * 200, -520); ctx.lineTo(q * 150, -30); } ctx.moveTo(-220, -520); ctx.lineTo(220, -520); ctx.stroke(); } ctx.restore(); }
const parkBul = (ctx, t, px = 11, hx = 540, hy = 960, z = 1.06) => { bulanik(ctx, 'parkBul' + px + '_' + hx, g => oyunParki(g, 0), px, hx, hy, z); bokeh(ctx, t, [[140, 300, 46, '#fff2c0', 0], [360, 520, 30, '#ffe6b0', 1], [800, 260, 40, '#fff6d8', 2], [980, 640, 30, '#ffd9e0', 3], [90, 900, 26, '#fff2c0', 2]], 0.55); };
// çocuk odası (gece): pencere, yıldızlı duvar, yatak, oyuncak rafı
function cocukOdasi(ctx, t) {
  sabit(ctx, 'cocukOdasi', g => {
    g.fillStyle = gradD(g, -200, 1240, [[0, '#3f4a86'], [1, '#5d68a6']]); g.fillRect(-320, -200, 1720, 1460); const r = rastgele(5); for (let i = 0; i < 60; i++) { const x = -300 + r() * 1680, y = -180 + r() * 1300; g.save(); g.translate(x, y); g.rotate(r()); g.fillStyle = 'rgba(255,240,190,0.2)'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, q = k % 2 ? 6 : 15; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore(); }
    kut(g, -330, 1200, 1740, 42, 0, '#a8b0dc', 4); g.fillStyle = gradD(g, 1242, 2150, [[0, '#7a6088'], [1, '#4a3a66']]); g.fillRect(-320, 1242, 1720, 920); g.strokeStyle = 'rgba(40,24,60,0.35)'; g.lineWidth = 3.4; for (let y = 1242, k = 0; y < 2150; y += 36 + k * 10, k++) { g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); }
    pencereM(g, 330, 300, 420, 560, 1, '#8f9ad8');
    // raf + oyuncaklar
    kut(g, 850, 640, 300, 20, 6, '#c99a62', 4); let x = 866; for (const [w, h, c] of [[28, 96, '#ee7f6a'], [24, 110, '#7fb5b0'], [34, 88, '#f4c25a'], [26, 104, '#b58ac0']]) { kut(g, x, 640 - h, w, h, 4, c, 4); x += w + 3; } g.save(); g.translate(1060, 636); g.scale(0.36, 0.36); ayicik(g, 0, 0, 1.5, 0); g.restore();
    kut(g, -130, 760, 330, 20, 6, '#c99a62', 4); kut(g, -100, 700, 60, 60, 8, '#ee7f6a', 4); kut(g, -34, 700, 60, 60, 8, '#7fb5b0', 4); kut(g, -68, 640, 60, 60, 8, '#f4c25a', 4); g.beginPath(); g.arc(120, 716, 44, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.4; g.stroke(); g.fillStyle = '#ee7f6a'; g.beginPath(); g.arc(120, 716, 18, 0, 7); g.fill();
    // yatak (sağda)
    kut(g, 800, 960, 50, 420, 18, '#c98f66', 5); kut(g, 820, 1190, 620, 170, 18, '#d9a47a', 5); kut(g, 812, 1100, 640, 130, 40, '#f4f0fa', 5); g.beginPath(); g.moveTo(960, 1130); g.quadraticCurveTo(1180, 1070, 1460, 1110); g.lineTo(1460, 1300); g.quadraticCurveTo(1200, 1330, 950, 1296); g.closePath(); g.fillStyle = '#6f8fd0'; g.fill(); g.strokeStyle = KON; g.lineWidth = 5; g.stroke(); g.save(); g.clip(); g.fillStyle = 'rgba(255,244,200,0.8)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(970 + (i * 97) % 480, 1120 + (i * 53) % 190, 9, 0, 7); g.fill(); } g.restore(); kut(g, 846, 1062, 130, 76, 30, '#fffaf4', 5);
    g.save(); g.translate(540, 1500); g.scale(1, 0.27); for (const [q, c] of [[520, '#8f7ab8'], [470, '#c9b6e4'], [420, '#9d88c4'], [250, '#b5a2d6']]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.fillStyle = c; g.fill(); } g.restore();
  });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(16px)'; ctx.fillStyle = 'rgba(176,200,255,0.17)'; ctx.beginPath(); ctx.moveTo(350, 330); ctx.lineTo(730, 330); ctx.lineTo(930, 1900); ctx.lineTo(180, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
}
// geceden sabaha şehir göğü; n: 0 gece, 1 sabah
function gokSehir(ctx, t, n) {
  const k = (a, m, b) => n < 0.5 ? hexKar(a, m, n * 2) : hexKar(m, b, n * 2 - 1); ctx.fillStyle = gradD(ctx, 0, 1920, [[0, k('#16224e', '#5560a8', '#63b2e8')], [0.42, k('#2a3a78', '#a57fb8', '#b4e0f3')], [0.68, k('#4e5ea0', '#f0a096', '#fdeccb')], [1, k('#7280b8', '#ffc890', '#ffe0b0')]]); ctx.fillRect(-300, -300, 1700, 2600);
  if (n < 0.98) yildizlar(ctx, t, -100, -100, 1300, 1300, 150, 14, 1 - n); if (n > 0.02) hale(ctx, 540, 1420, 820, '#fff0c0', 0.8 * n); ctx.save(); ctx.globalAlpha = 0.3 + 0.6 * n; bulut(ctx, 200 + t * 6, 1120, 0.8, 1, 7, n > 0.5 ? '#ffffff' : '#c9d2ee', n > 0.5 ? '#f0c8b0' : '#5a6a96'); bulut(ctx, 880 + t * 4, 980, 0.75, 1, 8, n > 0.5 ? '#ffffff' : '#c9d2ee', n > 0.5 ? '#f0c8b0' : '#5a6a96'); ctx.restore();
  const s = (ad, a, b, c, w1, w2, p) => onbellek(ad, 1700, 760, g => { sehirSilueti(g, 0, 1700, 520, 31, [[0, 180, 400, a, w1], [1, 110, 280, b, w2]], p); g.fillStyle = c[1]; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(420, 440, 860, 500); g.quadraticCurveTo(1300, 440, 1700, 510); g.lineTo(1700, 760); g.lineTo(0, 760); g.fill(); for (let i = 0; i < 15; i++) agac(g, 40 + i * 118, 560 + (i % 3) * 46, 0.3 + (i % 4) * 0.05, c, i + 2); });
  const G = s('sehGece', '#34407c', '#283366', ['#1c2850', '#22305c', '#2a3a68', '#324474'], '#7f8ac4', '#ffdf98', 0.7), S = s('sehSabah', '#b8cfe0', '#ecccb4', YESIL, '#e4eef4', '#fff4e0', 0); ctx.save(); ctx.drawImage(G, -310, 1230); ctx.globalAlpha = yumusak(n); ctx.drawImage(S, -310, 1230); ctx.restore();
}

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
function yaprakKumesi(g, cx, cy, rx, ry, n, r, boy, renkler, koyu = 0) { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry, isik = sinirla(0.5 - (y - cy) / ry * 0.38 + (x - cx) / rx * 0.16 + (r() - 0.5) * 0.55 - koyu), j = Math.min(renkler.length - 1, Math.floor(isik * renkler.length)); g.fillStyle = renkler[j]; g.save(); g.translate(x, y); g.rotate(r() * 3.14); g.beginPath(); g.ellipse(0, 0, boy * (0.7 + r() * 0.7), boy * (0.34 + r() * 0.3), 0, 0, 7); g.fill(); g.restore(); } }
const YESIL = ['#4f7a5c', '#618f63', '#7ba66a', '#98bb74', '#b8d088', '#d8e5a6'], PAS = ['#6a4a5c', '#8a5a58', '#a96f55', '#c78b58', '#dcaa68', '#ecc98a'];
function agac(g, x, y, s, renk, tohum = 3) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8a6458'; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-10, -160, -14, -300); g.lineTo(14, -300); g.quadraticCurveTo(12, -160, 24, 0); g.closePath(); g.fill(); g.strokeStyle = KON; g.lineWidth = 4; g.stroke(); g.lineWidth = 13; g.strokeStyle = '#8a6458'; g.lineCap = 'round'; for (const [a, b] of [[-80, -400], [80, -420], [0, -470]]) { g.beginPath(); g.moveTo(0, -260); g.quadraticCurveTo(a * 0.4, -330, a, b); g.stroke(); } const r = rastgele(tohum); for (const [cx, cy, rx, ry] of [[-90, -400, 120, 90], [90, -420, 125, 95], [0, -510, 145, 105], [0, -390, 140, 76]]) { g.fillStyle = renk[0]; g.beginPath(); g.ellipse(cx, cy, rx * 0.9, ry * 0.88, 0, 0, 7); g.fill(); yaprakKumesi(g, cx, cy, rx, ry, 230, r, 15, renk); } g.restore(); }
// bir sahneyi alan derinliğiyle bulanık arka plan yapar (önbellekli)
function bulanik(ctx, ad, ciz, px, hx, hy, z) { const c = onbellek('bul_' + ad, 700, 1100, g => { const k = document.createElement('canvas'); k.width = 1400; k.height = 2200; const h = k.getContext('2d'); h.translate(700, 1100); h.scale(z, z); h.translate(-hx, -hy); ciz(h); g.filter = `blur(${px / 2}px)`; g.drawImage(k, 0, 0, 700, 1100); g.filter = 'none'; }); ctx.drawImage(c, -160, -140, 1400, 2200); }
function bokeh(ctx, t, L, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [x, y, s, r, f] of L) { const q = a * (0.5 + 0.16 * Math.sin(t * 0.9 + f)); ctx.fillStyle = rgba(r, q); ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); ctx.strokeStyle = rgba(r, q * 0.6); ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); }

const doser = (ctx, c, X, y) => { const w = c.width, k = -(((X % w) + w) % w); for (let x = k - w; x < 1500; x += w) if (x + w > -420) ctx.drawImage(c, x, y); };

const BAHAR = ['#d98a9c', '#e8a1ae', '#f2b7bf', '#f8ccd0', '#fde0de', '#fff1ec'], GUZ = ['#b5653f', '#cc7c45', '#de9650', '#ecb062', '#f5c97e', '#fbdf9f'], KISAG = ['#a9bdd2', '#bccde0', '#d0dcea', '#e2eaf3', '#f1f5fa', '#ffffff'];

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

// ---------------------------------------------------------------- koşu yolu: evin yanındaki bahçe (kayan katmanlar)
function kosuYolu(ctx, t, X) {
  gok(ctx, t, 0.1); doser(ctx, onbellek('kosuUzak', 1500, 500, g => { g.fillStyle = '#bcd3ac'; g.beginPath(); g.moveTo(0, 240); g.quadraticCurveTo(370, 90, 750, 220); g.quadraticCurveTo(1130, 110, 1500, 240); g.lineTo(1500, 500); g.lineTo(0, 500); g.fill(); const r = rastgele(3); for (let i = 0; i < 15; i++) agac(g, 40 + i * 100, 290 + r() * 30, 0.34 + r() * 0.2, i % 4 ? YESIL : BAHAR, i + 9); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(220,232,230,0.42)'; g.fillRect(0, 0, 1500, 500); }), X * 0.2, 880);
  doser(ctx, onbellek('kosuOrta', 2100, 1300, g => { g.translate(0, 300); agac(g, 260, 940, 1.7, BAHAR, 4); agac(g, 980, 940, 1.45, YESIL, 8); agac(g, 1680, 940, 1.75, BAHAR, 12); const r = rastgele(71); for (let i = 0; i < 13; i++) { const x = i * 162 + 60, y = 910; g.fillStyle = YESIL[1]; g.beginPath(); g.ellipse(x, y, 100, 74, 0, 0, 7); g.fill(); yaprakKumesi(g, x, y, 112, 84, 130, r, 13, YESIL); for (let k = 0; k < 7; k++) gulCiz(g, x + (r() - 0.5) * 170, y - 10 + (r() - 0.5) * 110, 17 + r() * 13, k + i, r() * 6); } }), X * 0.62, 180);
  ctx.fillStyle = gradD(ctx, 1380, 2000, [[0, '#a9cd82'], [0.5, '#8cbb72'], [1, '#6fa767']]); ctx.fillRect(-400, 1376, 1900, 900); doser(ctx, onbellek('kosuCit', 1480, 190, g => { for (let i = 0; i < 20; i++) { const x = 37 + i * 74; g.beginPath(); g.moveTo(x - 20, 180); g.lineTo(x - 20, 44); g.lineTo(x, 12); g.lineTo(x + 20, 44); g.lineTo(x + 20, 180); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = KON; g.lineWidth = 3.8; g.stroke(); } for (const y of [72, 132]) { g.beginPath(); g.rect(-10, y, 1500, 17); g.fillStyle = '#f4e9da'; g.fill(); g.strokeStyle = KON; g.lineWidth = 3.6; g.stroke(); } }), X * 0.86, 1230);
  doser(ctx, onbellek('kosuYer', 1600, 560, g => { g.fillStyle = gradD(g, 60, 300, [[0, '#f6e2c4'], [1, '#e6c9a2']]); g.beginPath(); g.moveTo(0, 86); for (let x = 0; x <= 1600; x += 100) g.quadraticCurveTo(x + 25, 80 + (x / 100 % 2) * 10, x + 50, 86); g.lineTo(1600, 290); for (let x = 1600; x >= 0; x -= 100) g.quadraticCurveTo(x - 25, 300 - (x / 100 % 2) * 10, x - 50, 292); g.lineTo(0, 292); g.closePath(); g.fill(); const r = rastgele(14); for (let i = 0; i < 60; i++) { g.fillStyle = ['rgba(200,160,124,0.5)', 'rgba(255,244,224,0.7)'][i % 2]; g.beginPath(); g.ellipse(r() * 1600, 110 + r() * 160, 10 + r() * 26, 5 + r() * 9, 0, 0, 7); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const v = r(), y = v < 0.3 ? 20 + r() * 66 : 306 + r() * 240, x = r() * 1600, s = 12 + r() * 22; g.strokeStyle = rgba(r() < 0.5 ? '#d8e9a2' : '#568c5a', 0.55); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - s * 0.6, x + (r() - 0.5) * s, y - s); g.stroke(); } for (let i = 0; i < 70; i++) { g.fillStyle = ['#fff', '#ffe39a', '#f7b9c2'][i % 3]; g.beginPath(); g.arc(r() * 1600, 316 + r() * 220, 5 + r() * 6, 0, 7); g.fill(); } }), X, 1400);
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
