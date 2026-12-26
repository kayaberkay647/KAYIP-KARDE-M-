// BEŞ YÜZ DOKTOR — mekânlar: gündüz hastane odası, muayene odası, eczane, oturma odası, hastane bahçesi, şehre bakan çiçekli tepe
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
function saksi(g, x, y, s, tur = 0) {            // salon bitkisi
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; const Y = tur ? ['#5f9a72', '#7fb884'] : ['#4f8a68', '#79b07c'];
  for (const [a, l, w] of tur ? [[-1.1, 150, 26], [-0.66, 200, 28], [-0.24, 236, 30], [0.2, 244, 30], [0.62, 206, 28], [1.06, 156, 26]] : [[-1.0, 190, 50], [-0.5, 250, 56], [0.0, 286, 58], [0.5, 244, 56], [1.0, 186, 50]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(-w, -l * 0.5, -w * 0.7, -l * 0.86, 0, -l - 40); g.bezierCurveTo(w * 0.7, -l * 0.86, w, -l * 0.5, 0, -60); g.closePath(); g.fillStyle = Y[Math.abs(Math.round(a * 10)) % 2]; g.fill(); g.strokeStyle = KON; g.lineWidth = 4 / s; g.stroke(); g.strokeStyle = 'rgba(30,60,40,0.35)'; g.lineWidth = 3 / s; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -l - 16); g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(-66, -92); g.lineTo(66, -92); g.lineTo(50, 0); g.lineTo(-50, 0); g.closePath(); g.fillStyle = tur ? '#f3e4d0' : '#d98a68'; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.4 / s; g.stroke(); g.fillStyle = 'rgba(60,30,40,0.14)'; g.beginPath(); g.moveTo(20, -90); g.lineTo(64, -90); g.lineTo(49, -2); g.lineTo(14, -2); g.closePath(); g.fill(); kut(g, -74, -110, 148, 26, 8, tur ? '#fff4e2' : '#e59d7a', 4.4 / s); g.restore();
}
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
function tablo(g, x, y, w, h, tur, cer = '#fffaf0') {    // yazısız, soyut/çiçekli tablo
  kut(g, x, y, w, h, 8, cer, 4.6); g.save(); g.beginPath(); g.rect(x + 18, y + 18, w - 36, h - 36); g.clip(); const X = x + w / 2, Y = y + h / 2; if (tur === 0) { g.fillStyle = '#f7d9c4'; g.fillRect(x, y, w, h); for (const [a, b, r, c] of [[-0.12, -0.06, 0.24, '#e58a72'], [0.16, 0.12, 0.2, '#7fb0a4'], [-0.1, 0.24, 0.16, '#f0c35e']]) { g.fillStyle = c; g.beginPath(); g.arc(X + a * w, Y + b * h, r * w, 0, 7); g.fill(); } } else if (tur === 1) { g.fillStyle = '#d6e6d2'; g.fillRect(x, y, w, h); g.strokeStyle = '#5f8f72'; g.lineWidth = 6; g.lineCap = 'round'; for (const a of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(X, y + h); g.quadraticCurveTo(X + a * w * 0.3, Y, X + a * w * 0.8, Y - h * 0.12); g.stroke(); gulCiz(g, X + a * w * 0.8, Y - h * 0.14, w * 0.14, Math.round(a * 10) & 3, a); } } else { g.fillStyle = gradD(g, y, y + h, [[0, '#8cc3dc'], [1, '#f8dfb8']]); g.fillRect(x, y, w, h); g.fillStyle = '#7ba67a'; g.beginPath(); g.moveTo(x, y + h * 0.7); g.quadraticCurveTo(X, y + h * 0.4, x + w, y + h * 0.66); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x + w * 0.7, y + h * 0.34, w * 0.1, 0, 7); g.fill(); }
  g.restore(); g.strokeStyle = 'rgba(75,49,66,0.45)'; g.lineWidth = 3; g.strokeRect(x + 18, y + 18, w - 36, h - 36);
}
function kanepe(g, x, y, w, ren = '#6fa39c', isik = '#8dbab1', koyu = '#4f8079') {     // üçlü kanepe: y = oturma yüzeyinin önü, x = sol kenar
  g.lineJoin = 'round'; g.fillStyle = 'rgba(60,30,50,0.2)'; g.beginPath(); g.ellipse(x + w / 2, y + 196, w * 0.56, 24, 0, 0, 7); g.fill(); for (const q of [0.08, 0.92]) kut(g, x + w * q - 14, y + 150, 28, 44, 6, '#8a5e48', 4);
  kut(g, x + 26, y - 264, w - 52, 330, [64, 64, 10, 10], ren, 5); const n = 2, cw = (w - 120) / n; for (let i = 0; i < n; i++) { kut(g, x + 60 + i * cw + 5, y - 232, cw - 10, 236, 38, isik, 4); g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(x + 60 + (i + 0.4) * cw, y - 184, cw * 0.28, 22, -0.05, 0, 7); g.fill(); }
  kut(g, x + 40, y + 70, w - 80, 92, 14, koyu, 5); for (let i = 0; i < n; i++) kut(g, x + 58 + i * cw, y - 8, cw - 2, 92, 26, isik, 4.6); for (const q of [0, 1]) kut(g, q ? x + w - 82 : x - 4, y - 92, 86, 250, [42, 42, 16, 16], ren, 5);
}
function kirlent(g, x, y, s, ren, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.moveTo(-60, -56); g.quadraticCurveTo(0, -44, 60, -58); g.quadraticCurveTo(48, 0, 62, 56); g.quadraticCurveTo(0, 46, -60, 58); g.quadraticCurveTo(-48, 0, -60, -56); g.closePath(); g.fillStyle = ren; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.4 / s; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 6; for (const q of [-22, 0, 22]) { g.beginPath(); g.moveTo(q, -44); g.lineTo(q, 44); g.stroke(); } g.restore(); }
function salonM(ctx, t, gece = 0) {               // aydınlık oturma odası: pencere, kanepe (oturma y=1190), parke, halı
  sabit(ctx, 'salonM' + gece, g => {
    g.fillStyle = gradD(g, -200, 1240, gece ? [[0, '#5c5480'], [1, '#75689a']] : [[0, '#f3dfc6'], [0.5, '#fbecd8'], [1, '#f2dbc2']]); g.fillRect(-320, -200, 1720, 1460); doku(g, -320, -200, 1720, 1440, 150, 31, 0.6); g.strokeStyle = gece ? 'rgba(255,240,255,0.07)' : 'rgba(214,170,134,0.22)'; g.lineWidth = 5; for (const [x, w] of [[-270, 240], [596, 300], [936, 320]]) { g.strokeRect(x, -120, w, 940); g.strokeRect(x, 880, w, 240); }
    kut(g, -330, 1206, 1740, 40, 0, gece ? '#a79cc4' : '#fff7ea', 4); g.fillStyle = gradD(g, 1246, 2150, gece ? [[0, '#6a5068'], [1, '#43335a']] : [[0, '#dba878'], [0.4, '#d19a6a'], [1, '#b37d56']]); g.fillRect(-320, 1246, 1720, 910); g.strokeStyle = gece ? 'rgba(30,18,44,0.35)' : 'rgba(120,68,44,0.3)'; g.lineWidth = 3.4; let k = 0; for (let y = 1246; y < 2150; y += 34 + k * 9, k++) { g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); for (let x = -320 + (k * 137) % 260; x < 1400; x += 260 + k * 24) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34 + k * 9); g.stroke(); } }
    pencereM(g, 44, 330, 420, 560, gece, gece ? '#8f7bb0' : '#e8a994'); tablo(g, 640, 420, 210, 270, 1); tablo(g, 884, 380, 160, 200, 0); tablo(g, 884, 604, 160, 160, 2); saksi(g, -60, 1300, 1.15, 0); saksi(g, 548, 1262, 0.8, 1);
    g.save(); g.translate(560, 1560); g.scale(1, 0.27); for (const [r, c] of gece ? [[640, '#7a5e86'], [590, '#b89ab4'], [540, '#8d6f98'], [330, '#a486aa']] : [[640, '#c97a66'], [590, '#f8e2c8'], [540, '#dd9680'], [330, '#efb8a0']]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); } g.strokeStyle = gece ? 'rgba(255,240,255,0.3)' : 'rgba(255,250,236,0.75)'; g.lineWidth = 16; g.setLineDash([46, 40]); g.beginPath(); g.arc(0, 0, 440, 0, 7); g.stroke(); g.restore();
  });
}
const salonKanepe = (g, gece = 0) => { gece ? kanepe(g, 470, 1190, 700, '#6b6a9c', '#8483b4', '#514f80') : kanepe(g, 470, 1190, 700); kirlent(g, 580, 1104, 0.86, gece ? '#c48aa0' : '#f0b45e', -0.2); };
const salonBulanik = (ctx, t, px = 13, z = 1.06, gece = 0) => { bulanik(ctx, 'salonBul' + gece, g => { salonM(g, 0, gece); salonKanepe(g, gece); }, px, 540, 960, z); bokeh(ctx, t, [[150, 420, 44, '#fff2c0', 0], [330, 620, 30, '#ffe6b0', 1], [820, 300, 38, '#fff6d8', 2], [980, 720, 26, '#ffd9a8', 3]], 0.45); };
function mutfakM(ctx, t, gece = 0) {              // mutfak: dolaplar, tezgâh, pencere, sarkıt lamba (masa ayrı çizilir)
  sabit(ctx, 'mutfakM' + gece, g => {
    g.fillStyle = gradD(g, -200, 1300, gece ? [[0, '#5a5a86'], [1, '#7a729c']] : [[0, '#e3efe6'], [1, '#f6efdc']]); g.fillRect(-320, -200, 1720, 1600); doku(g, -320, -200, 1720, 1500, 140, 17, 0.5);
    g.fillStyle = gece ? '#8d87ae' : '#fbf6ea'; g.fillRect(-320, 800, 1720, 230); g.strokeStyle = gece ? 'rgba(60,50,90,0.4)' : 'rgba(180,150,130,0.35)'; g.lineWidth = 3; for (let y = 800; y <= 1030; y += 57.5) { g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); } for (let i = 0; i < 24; i++) for (let k = 0; k < 4; k++) { const x = -320 + i * 78 + (k % 2) * 39; g.beginPath(); g.moveTo(x, 800 + k * 57.5); g.lineTo(x, 857.5 + k * 57.5); g.stroke(); }
    const D = gece ? '#6d86a0' : '#8fb9ac', D2 = gece ? '#5c7490' : '#7ba99b'; pencereM(g, 330, 330, 420, 400, gece, gece ? '#a58fc0' : '#f3cf8c'); for (const x of [-300, -120, 900, 1080]) { kut(g, x, 260, 176, 440, 12, D, 5); kut(g, x + 20, 284, 136, 392, 8, D2, 3); kut(g, x + 132, 470, 14, 64, 7, '#f0d9a0', 3); }
    kut(g, -330, 1030, 1740, 40, 6, gece ? '#c3b4c4' : '#fff4e0', 5); for (let i = 0; i < 9; i++) { const x = -320 + i * 194; kut(g, x, 1070, 190, 330, 8, D, 5); kut(g, x + 20, 1094, 150, 282, 8, D2, 3); kut(g, x + 60, 1110, 70, 12, 6, '#f0d9a0', 3); }
    // tezgâh üstü: çaydanlık, kavanozlar, ekmek tahtası
    kut(g, 40, 960, 130, 70, 20, '#e58a72', 5); kut(g, 66, 900, 78, 62, 16, '#f0a58c', 5); g.strokeStyle = KON; g.lineWidth = 14; g.beginPath(); g.moveTo(170, 980); g.quadraticCurveTo(206, 966, 200, 930); g.stroke(); g.strokeStyle = '#e58a72'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(105, 894, 10, 0, 7); g.fillStyle = '#4b3142'; g.fill(); for (const [x, c] of [[810, '#f3c26a'], [872, '#c97a66'], [934, '#8fb08a']]) { kut(g, x, 944, 52, 86, 12, '#f6fbf6', 4); g.fillStyle = c; g.beginPath(); g.roundRect(x + 5, 972, 42, 54, 8); g.fill(); kut(g, x - 2, 930, 56, 20, 6, '#c99a62', 4); } saksi(g, 270, 1034, 0.46, 1);
    g.fillStyle = gradD(g, 1400, 2150, gece ? [[0, '#6a5a78'], [1, '#43365a']] : [[0, '#e8cfae'], [1, '#c9a27e']]); g.fillRect(-320, 1400, 1720, 760);
  });
  const s = 2.2 * Math.sin(t * 0.9); ctx.save(); ctx.translate(540, -60); ctx.rotate(s * 0.004); ctx.strokeStyle = KON; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 210); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-34, 206); ctx.quadraticCurveTo(-120, 236, -136, 318); ctx.lineTo(136, 318); ctx.quadraticCurveTo(120, 236, 34, 206); ctx.closePath(); boya(ctx, '#f0b45e', KON, 5); ctx.beginPath(); ctx.ellipse(0, 318, 134, 20, 0, 0, 7); boya(ctx, '#fff6d0', KON, 4); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, 300, 460, '#ffe6a8', gece ? 0.55 : 0.3); ctx.restore();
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

// ---------------------------------------------------------------- kış akşamı salon
function salon(g) {
  g.fillStyle = gradD(g, -200, 1500, [[0, '#d99a86'], [0.6, '#eab596'], [1, '#d99c84']]); g.fillRect(-400, -400, 1900, 2000); g.strokeStyle = 'rgba(255,236,214,0.18)'; g.lineWidth = 22; for (let x = -380; x < 1500; x += 110) { g.beginPath(); g.moveTo(x, -400); g.lineTo(x, 1500); g.stroke(); } g.fillStyle = '#a56b62'; g.fillRect(-400, 1420, 1900, 900);
  g.save(); g.translate(50, 40); g.scale(0.7, 0.78); g.translate(-610, -240); g.fillStyle = gradD(g, 240, 900, [[0, '#33427c'], [1, '#7688ba']]); g.fillRect(610, 240, 400, 640); g.fillStyle = '#e9eff8'; g.beginPath(); g.moveTo(610, 800); g.quadraticCurveTo(760, 740, 1010, 790); g.lineTo(1010, 880); g.lineTo(610, 880); g.fill(); agac(g, 730, 800, 0.55, KISAG, 3); agac(g, 900, 810, 0.65, KISAG, 7); const r = rastgele(4); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(610 + r() * 400, 250 + r() * 600, 2 + r() * 5, 0, 7); g.fill(); } g.strokeStyle = '#fff2e0'; g.lineWidth = 30; g.strokeRect(610, 240, 400, 640); g.lineWidth = 16; g.beginPath(); g.moveTo(810, 240); g.lineTo(810, 880); g.moveTo(610, 540); g.lineTo(1010, 540); g.stroke(); for (const q of [0, 1]) { const x = q ? 1050 : 570; g.fillStyle = '#c96f7e'; g.beginPath(); g.moveTo(x - 60, 180); g.lineTo(x + 60, 180); g.lineTo(x + (q ? 60 : 20), 1060); g.lineTo(x - (q ? 20 : 60), 1060); g.fill(); }
  g.restore(); g.save(); g.translate(790, 190); g.scale(0.82, 0.82); g.translate(-60, -330); kut(g, 60, 330, 300, 380, 10, '#fff2e0', 6); kut(g, 86, 356, 248, 328, 4, '#bcd3ac', 0); for (const [x, y, b] of [[150, 560, 46], [210, 480, 54], [270, 570, 48], [200, 610, 40]]) gulCiz(g, x, y, b, Math.round(x) % 4, x); g.restore(); g.fillStyle = '#8a5a4c'; g.fillRect(-120, 880, 420, 26); for (let i = 0; i < 8; i++) kut(g, -90 + i * 40, 780 - (i % 3) * 16, 34, 100 + (i % 3) * 16, 3, ['#7fb5b0', '#e9a3ae', '#f0c35e', '#8fb08a'][i % 4], 3);
}
function masa(ctx, y) { const c = onbellek('masa', 1500, 900, g => { g.beginPath(); g.ellipse(750, 330, 720, 170, 0, 0, 7); g.fillStyle = 'rgba(30,20,44,0.35)'; g.fill(); g.beginPath(); g.ellipse(750, 300, 720, 170, 0, 0, 7); g.fillStyle = '#7d4d44'; g.fill(); g.strokeStyle = KONTUR; g.lineWidth = 5; g.stroke(); g.beginPath(); g.ellipse(750, 276, 720, 168, 0, 0, 7); g.fillStyle = gradD(g, 110, 440, [[0, '#c98a62'], [1, '#a96a50']]); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(90,46,44,0.28)'; g.lineWidth = 4; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(0, 130 + k * 36); g.bezierCurveTo(400, 118 + k * 38, 900, 150 + k * 34, 1500, 128 + k * 36); g.stroke(); } g.fillStyle = 'rgba(255,226,170,0.25)'; g.beginPath(); g.ellipse(560, 190, 420, 60, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#6a4248'; g.fillRect(690, 470, 120, 430); }); ctx.drawImage(c, -210, y - 276); }

function oda(ctx, t, o = {}) {
  const c = onbellek('oda', 1700, 2500, g => { g.translate(310, 290); g.fillStyle = gradD(g, -290, 1350, [[0, '#262f5c'], [0.6, '#36417a'], [1, '#3c4680']]); g.fillRect(-310, -290, 1700, 1700); doku(g, -310, -290, 1700, 1650, 200, 41); g.strokeStyle = 'rgba(150,168,230,0.09)'; g.lineWidth = 16; for (let x = -290; x < 1400; x += 96) { g.beginPath(); g.moveTo(x, -290); g.lineTo(x, 1330); g.stroke(); }
    g.fillStyle = '#2a3264'; g.fillRect(-310, 1326, 1700, 44); g.strokeStyle = KON; g.lineWidth = 4; g.strokeRect(-320, 1326, 1720, 44); g.fillStyle = gradD(g, 1370, 2210, [[0, '#4a4570'], [1, '#2a2850']]); g.fillRect(-310, 1370, 1700, 900); g.strokeStyle = 'rgba(22,20,50,0.5)'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(-310, 1410 + k * k * 13); g.lineTo(1390, 1410 + k * k * 13); g.stroke(); }
    // raf ve kitaplar
    kut(g, 880, 1000, 330, 20, 5, '#6a5a86', 4); let x = 896; for (const [w, h, r] of [[26, 104, '#7a6fb0'], [34, 126, '#5d87a8'], [24, 92, '#a8727c'], [30, 116, '#6a9a8c'], [22, 100, '#8d86b8']]) { kut(g, x, 1000 - h, w, h, 3, r, 4); x += w + 3; } kut(g, 1090, 930, 74, 70, 8, '#8a6a7c', 4); g.fillStyle = '#5f8f7c'; for (const a of [-0.8, -0.3, 0.3, 0.8]) { g.save(); g.translate(1127, 934); g.rotate(a); g.beginPath(); g.ellipse(0, -48, 15, 50, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.restore(); }
    // pencere boşluğu
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(70, 420, 380, 560, 14); g.fill(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.roundRect(56, 406, 408, 588, 18); g.strokeStyle = '#161c40'; g.lineWidth = 38; g.stroke(); g.strokeStyle = '#7c8ac6'; g.lineWidth = 27; g.stroke(); g.lineWidth = 15; g.strokeStyle = '#161c40'; g.beginPath(); g.moveTo(260, 420); g.lineTo(260, 980); g.moveTo(70, 690); g.lineTo(450, 690); g.stroke(); g.lineWidth = 9; g.strokeStyle = '#7c8ac6'; g.stroke(); kut(g, 22, 1000, 476, 30, 7, '#8f9cd4', 5);
    // perde
    for (const q of [-1, 1]) { const X = 260 + q * 262; g.fillStyle = '#56629c'; g.beginPath(); g.moveTo(X - q * 90, 350); g.lineTo(X + q * 60, 350); g.quadraticCurveTo(X + q * 66, 800, X + q * 52, 1190); g.lineTo(X - q * 34, 1190); g.quadraticCurveTo(X - q * 14, 800, X - q * 90, 350); g.closePath(); g.fill(); g.strokeStyle = KON; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(180,196,250,0.25)'; g.lineWidth = 7; for (const k of [-46, -6, 30]) { g.beginPath(); g.moveTo(X + q * k, 356); g.quadraticCurveTo(X + q * (k * 0.6 + 18), 800, X + q * (k * 0.5 + 14), 1184); g.stroke(); } } kut(g, -120, 334, 760, 18, 9, '#9a86a8', 5);
    // yatak
    kut(g, 380, 1010 + 90, 1000, 60, 20, '#5c5384', 5); g.fillStyle = 'rgba(16,16,44,0.4)'; g.beginPath(); g.ellipse(860, 1610, 640, 46, 0, 0, 7); g.fill(); kut(g, 330, 1330, 1080, 260, 18, '#51497a', 5); kut(g, 316, 1230, 1100, 190, 40, '#c4cdf0', 5); g.beginPath(); g.moveTo(310, 1290); g.bezierCurveTo(480, 1236, 700, 1290, 900, 1250); g.lineTo(1420, 1236); g.lineTo(1420, 1530); g.bezierCurveTo(1100, 1566, 760, 1500, 322, 1546); g.closePath(); g.fillStyle = gradD(g, 1240, 1560, [[0, '#7683c4'], [1, '#505b9c']]); g.fill(); g.strokeStyle = KON; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(28,30,74,0.35)'; g.lineWidth = 6; for (const [a, b, d, e] of [[420, 1300, 470, 1520], [640, 1296, 600, 1510], [860, 1280, 900, 1520], [1060, 1270, 1040, 1530]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + d) / 2 + 40, (b + e) / 2, d, e); g.stroke(); } kut(g, 1080, 1150, 260, 130, 50, '#e2e7fb', 5);
    // kilim
    g.save(); g.translate(540, 1790); g.scale(1, 0.24); for (const [r, k] of [[620, '#6d5a96'], [540, '#8a74ae'], [440, '#6d5a96'], [330, '#a58abf']]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = k; g.fill(); } g.restore(); });
  ctx.fillStyle = gradD(ctx, 420, 980, [[0, '#1b2552'], [1, '#4a5c98']]); ctx.fillRect(60, 410, 400, 580); yildizlar(ctx, t, 74, 430, 372, 330, 26, 9, 0.9); hale(ctx, 350, 540, 230, '#dfe8ff', 0.5); ctx.fillStyle = '#f6f3e4'; ctx.beginPath(); ctx.arc(350, 540, 42, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(190,196,214,0.5)'; for (const [x, y, r] of [[336, 530, 9], [364, 552, 7], [352, 522, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.fillStyle = '#232d5e'; for (const [x, w, h] of [[60, 80, 120], [140, 66, 170], [206, 90, 104], [296, 70, 150], [366, 96, 118]]) { ctx.fillRect(x, 990 - h, w, h); } ctx.fillStyle = 'rgba(255,212,130,0.85)'; for (const [x, y] of [[92, 910], [160, 850], [178, 890], [240, 920], [316, 870], [340, 910], [410, 900]]) ctx.fillRect(x, y, 11, 15);
  ctx.drawImage(c, -310, -290);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(150,176,255,0.13)'; ctx.beginPath(); ctx.moveTo(90, 440); ctx.lineTo(440, 440); ctx.lineTo(1000, 1980); ctx.lineTo(330, 1980); ctx.closePath(); ctx.filter = 'blur(14px)'; ctx.fill(); ctx.restore();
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
// ---------------------------------------------------------------- hastane (logosuz, yazısız): oda, yatak, koridor, bina
function hastaneOda(ctx, t, gece = 0) {
  sabit(ctx, 'hastaneOda' + gece, g => {
    g.fillStyle = gradD(g, -200, 1300, gece ? [[0, '#3f5278'], [1, '#5c7196']] : [[0, '#e0f0ea'], [1, '#f4f3e6']]); g.fillRect(-320, -200, 1720, 1560); doku(g, -320, -200, 1720, 1440, 110, 27, 0.35);
    g.fillStyle = gece ? '#4b6188' : '#c5e2da'; g.fillRect(-320, 900, 1720, 380); kut(g, -330, 884, 1740, 22, 4, gece ? '#7f93b8' : '#f6fbf6', 4); pencereM(g, -150, 270, 330, 470, gece, gece ? '#7f8fc0' : '#9fd0c4');
    // baş üstü paneli + lamba
    kut(g, 300, 560, 520, 74, 16, gece ? '#8ea0c0' : '#fbf8ee', 4.6); kut(g, 330, 580, 220, 34, 14, gece ? '#ffe9b4' : '#fff6d2', 4); for (const x of [600, 650, 700, 750]) { g.beginPath(); g.arc(x, 597, 13, 0, 7); g.fillStyle = gece ? '#6d80a8' : '#cfe0da'; g.fill(); g.strokeStyle = KON; g.lineWidth = 3.4; g.stroke(); } tablo(g, 420, 280, 260, 200, 1);
    // perde rayı ve bölme perdesi (sağda)
    g.strokeStyle = KON; g.lineWidth = 13; g.beginPath(); g.moveTo(900, 214); g.lineTo(1410, 214); g.stroke(); g.strokeStyle = '#e8edf0'; g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(1130, 224); g.bezierCurveTo(1110, 600, 1150, 900, 1120, 1300); g.lineTo(1420, 1300); g.lineTo(1420, 224); g.closePath(); g.fillStyle = gece ? '#7b93bd' : '#a8d6da'; g.fill(); g.strokeStyle = KON; g.lineWidth = 4.6; g.stroke(); g.strokeStyle = 'rgba(50,70,110,0.22)'; g.lineWidth = 7; for (const x of [1180, 1240, 1300, 1360]) { g.beginPath(); g.moveTo(x, 230); g.quadraticCurveTo(x + 20, 760, x - 8, 1296); g.stroke(); }
    kut(g, -330, 1262, 1740, 34, 0, gece ? '#8598bc' : '#fffaf0', 4); g.fillStyle = gradD(g, 1296, 2150, gece ? [[0, '#46587f'], [1, '#2d3b60']] : [[0, '#dfe6e0'], [1, '#b9c8c6']]); g.fillRect(-320, 1296, 1720, 860); g.strokeStyle = gece ? 'rgba(20,30,60,0.35)' : 'rgba(90,120,120,0.25)'; g.lineWidth = 3.4; for (let y = 1296, k = 0; y < 2150; y += 60 + k * 18, k++) { g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); } for (let i = -10; i <= 10; i++) { g.beginPath(); g.moveTo(540 + i * 130, 1296); g.lineTo(540 + i * 250, 2150); g.stroke(); }
  });
  if (gece) { ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 440, 620, 520, '#ffe2a8', 0.5); ctx.restore(); }
}
// serum askısı
function serumAski(g, x, y, h, t) { g.lineCap = 'round'; g.strokeStyle = KONTUR; g.lineWidth = 15; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.moveTo(x - 46, y - h); g.lineTo(x + 46, y - h); g.stroke(); g.strokeStyle = '#d9e0e6'; g.lineWidth = 8; g.stroke(); kut(g, x - 74, y - h + 16, 62, 118, [10, 10, 26, 26], 'rgba(226,244,250,0.95)', 4.6, KONTUR); g.fillStyle = 'rgba(150,208,226,0.85)'; g.beginPath(); g.roundRect(x - 69, y - h + 66, 52, 62, [2, 2, 22, 22]); g.fill(); g.strokeStyle = 'rgba(120,170,190,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 43, y - h + 134); g.bezierCurveTo(x - 60, y - h + 300, x - 20, y - h + 380, x - 80, y - h + 560); g.stroke(); const u = (t * 0.7) % 1; g.fillStyle = '#bfe6f2'; g.beginPath(); g.arc(x - 43, y - h + 138 + 24 * u, 4, 0, 7); g.fill(); }
// hasta yatağı (ayak ucundan bakış): önce yatakArka, sonra kişi, sonra yatakOn. (x, y): başın ortası
function yatakArka(g, x, y) { g.lineJoin = 'round'; kut(g, x - 330, y - 236, 660, 520, [74, 74, 10, 10], '#c9d8de', 5, KONTUR); kut(g, x - 296, y - 202, 592, 440, [54, 54, 6, 6], '#e6eff1', 4, KONTUR); g.beginPath(); g.moveTo(x - 262, y - 96); g.bezierCurveTo(x - 200, y - 176, x + 200, y - 176, x + 262, y - 96); g.bezierCurveTo(x + 306, y - 10, x + 292, y + 90, x + 250, y + 142); g.quadraticCurveTo(x, y + 190, x - 250, y + 142); g.bezierCurveTo(x - 292, y + 90, x - 306, y - 10, x - 262, y - 96); g.closePath(); boya(g, '#fffdf8', KONTUR, 5); g.strokeStyle = 'rgba(150,160,190,0.4)'; g.lineWidth = 6; g.lineCap = 'round'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x + q * 226, y - 70); g.quadraticCurveTo(x + q * 170, y - 40, x + q * 156, y + 10); g.moveTo(x + q * 220, y + 110); g.quadraticCurveTo(x + q * 180, y + 90, x + q * 160, y + 60); g.stroke(); } }
function yatakOn(g, x, y, ren = '#a9d3cf', ren2 = '#dff0ec', nef = 0) {
  g.lineJoin = 'round'; const U = y + 236 - nef; for (const q of [-1, 1]) { g.save(); g.translate(x, 0); g.scale(q, 1); kut(g, 330, y + 170, 36, 640, 16, '#dfe7ea', 4.6, KONTUR); g.restore(); }
  g.beginPath(); g.moveTo(x - 270, U + 20); g.bezierCurveTo(x - 150, U - 26, x + 150, U - 26, x + 270, U + 20); g.bezierCurveTo(x + 350, y + 500, x + 390, y + 700, x + 400, y + 900); g.lineTo(x - 400, y + 900); g.bezierCurveTo(x - 390, y + 700, x - 350, y + 500, x - 270, U + 20); g.closePath(); boya(g, ren, KONTUR, 5); g.save(); g.clip(); g.fillStyle = 'rgba(40,60,100,0.10)'; g.beginPath(); g.moveTo(x + 120, U); g.quadraticCurveTo(x + 230, y + 560, x + 210, y + 900); g.lineTo(x + 420, y + 900); g.lineTo(x + 420, U); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.42)'; g.lineWidth = 9; g.lineCap = 'round'; for (const [a, b] of [[-150, -210], [-40, -60], [80, 110]]) { g.beginPath(); g.moveTo(x + a, U + 130); g.quadraticCurveTo(x + a * 1.1, y + 560, x + b, y + 880); g.stroke(); } g.restore();
  g.beginPath(); g.moveTo(x - 276, U + 24); g.bezierCurveTo(x - 150, U - 26, x + 150, U - 26, x + 276, U + 24); g.lineTo(x + 292, U + 96); g.bezierCurveTo(x + 150, U + 50, x - 150, U + 50, x - 292, U + 96); g.closePath(); boya(g, ren2, KONTUR, 5);
  kut(g, x - 440, y + 840, 880, 220, 30, '#c9d8de', 5, KONTUR); kut(g, x - 404, y + 874, 808, 150, 20, '#e6eff1', 4, KONTUR);
}
// hastane binası (dıştan); gece: ışıklı pencereler
function hastaneDisM(ctx, t, gece = 0) {
  sabit(ctx, 'hastaneDisM' + gece, g => {
    g.fillStyle = gradD(g, -200, 1500, gece ? [[0, '#141c48'], [0.5, '#34407f'], [1, '#8a84c0']] : [[0, '#6cb6ea'], [0.6, '#bfe4f3'], [1, '#fdf0d4']]); g.fillRect(-320, -200, 1720, 1800); if (!gece) hale(g, 160, 260, 560, '#fff6d8', 0.7); sehirSilueti(g, -320, 1400, 1290, 21, gece ? [[0, 180, 380, '#3a457e', '#8a90c8'], [1, 90, 240, '#2a3468', '#ffdf98']] : [[0, 180, 380, '#bcd4e2', '#dfeaf0'], [1, 90, 240, '#ecccb4', '#fff2de']], gece ? 0.7 : 0);
    const G = gece ? ['#7f8fc0', '#9aa8d2', '#66769f', '#ffe2a0', '#5a6a9c'] : ['#f6f3e8', '#ffffff', '#a9d3cf', '#8fc4dc', '#d9e8e4']; kut(g, 60, 560, 960, 820, 12, G[0], 5); kut(g, 40, 524, 1000, 52, 10, G[2], 5); kut(g, 330, 420, 420, 116, 14, G[1], 5); g.fillStyle = gece ? '#ff9aa6' : '#ee7f8e'; g.beginPath(); kalpYol(g, 540, 482, 40); g.fill(); g.strokeStyle = KON; g.lineWidth = 5; g.stroke();
    const r = rastgele(3); for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) { if (y === 3 && x > 1 && x < 5) continue; const X = 100 + x * 130, Y = 620 + y * 176, on = r() < 0.62; kut(g, X - 6, Y - 6, 102, 132, 8, G[1], 4); kut(g, X, Y, 90, 120, 5, gece ? (on ? G[3] : G[4]) : G[3], 4); g.strokeStyle = KON; g.lineWidth = 4; g.beginPath(); g.moveTo(X + 45, Y); g.lineTo(X + 45, Y + 120); g.stroke(); if (!gece) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(X + 8, Y + 4); g.lineTo(X + 36, Y + 4); g.lineTo(X + 8, Y + 76); g.closePath(); g.fill(); } }
    kut(g, 350, 1140, 380, 240, 10, G[1], 5); kut(g, 320, 1108, 440, 44, 10, G[2], 5); for (const X of [380, 546]) { kut(g, X, 1170, 154, 210, 6, gece ? '#ffeec0' : '#cfe9f0', 4.6); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(X + 20, 1176); g.lineTo(X + 64, 1176); g.lineTo(X + 14, 1320); g.closePath(); g.fill(); }
    const A = gece ? ['#1c2856', '#223062', '#2a3a70', '#34467c', '#40538a', '#5066a0'] : null; agac(g, -110, 1420, 1.05, A || YESIL, 5); agac(g, 1200, 1420, 1.1, A || BAHAR, 9); g.fillStyle = gradD(g, 1370, 2150, gece ? [[0, '#4b5a92'], [1, '#27315c']] : [[0, '#f2e6d2'], [1, '#d9c2a8']]); g.fillRect(-320, 1378, 1720, 780); g.strokeStyle = KON; g.lineWidth = 4.4; g.beginPath(); g.moveTo(-320, 1378); g.lineTo(1400, 1378); g.stroke(); g.beginPath(); g.moveTo(330, 1378); g.lineTo(750, 1378); g.lineTo(1060, 2150); g.lineTo(20, 2150); g.closePath(); g.fillStyle = gece ? '#6475a8' : '#fbf3e2'; g.fill(); g.stroke(); for (let i = 0; i < 9; i++) { const y = 1410 + i * i * 9; g.strokeStyle = gece ? 'rgba(30,40,90,0.3)' : 'rgba(160,120,90,0.3)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(330 - (y - 1378) * 0.4, y); g.lineTo(750 + (y - 1378) * 0.4, y); g.stroke(); }
    if (gece) { g.save(); g.globalCompositeOperation = 'screen'; hale(g, 540, 1280, 420, '#ffd890', 0.6); g.restore(); }
  });
  if (gece) yildizlar(ctx, t, -300, -180, 1680, 640, 110, 9, 1); else { bulut(ctx, 210 + 8 * t, 300, 0.8, 0.95, 3, '#ffffff', '#cfe2f0'); bulut(ctx, 900 + 6 * t, 210, 0.6, 0.9, 5, '#ffffff', '#cfe2f0'); }
}

// boş yemek masası (ön kenarı yuvarlak): y = yüzeyin ortası
function sofraBos(ctx, y) { ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-60, y + 40); ctx.lineTo(1140, y + 40); ctx.lineTo(1100, 2200); ctx.lineTo(-20, 2200); ctx.closePath(); boya(ctx, '#a96f4e', KONTUR, 5); ctx.beginPath(); ctx.ellipse(540, y + 20, 690, 118, 0, 0, 7); boya(ctx, '#d79f70', KONTUR, 5); ctx.beginPath(); ctx.ellipse(540, y + 8, 672, 106, 0, 0, 7); ctx.fillStyle = '#e8b684'; ctx.fill(); ctx.strokeStyle = 'rgba(150,92,60,0.3)'; ctx.lineWidth = 4; for (const q of [-60, -20, 24, 66]) { ctx.beginPath(); ctx.moveTo(-60, y + q); ctx.quadraticCurveTo(540, y + q + 14, 1140, y + q); ctx.stroke(); } }

