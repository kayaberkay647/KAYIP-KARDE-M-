// ÇOCUK VE BALON — eski İstanbul mekânları: panorama, çınarlı park, gece odası, gökyüzü, Boğaz kıyısı, akşam yolu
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
// ---------------------------------------------------------------- ESKİ İSTANBUL: suluboya havasında mekânlar (sabit parçalar önbelleğe bir kez çizilir)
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
function selvi(g, x, y, h, renk, isik) {
  const w = h * 0.13; g.fillStyle = renk; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w * 0.9, y - h * 0.7, x + w * 1.35, y - h * 0.2, x + w * 0.5, y); g.lineTo(x - w * 0.5, y); g.bezierCurveTo(x - w * 1.35, y - h * 0.2, x - w * 0.9, y - h * 0.7, x, y - h); g.fill();
  if (isik) { g.strokeStyle = isik; g.lineWidth = Math.max(1, h * 0.008); g.lineCap = 'round'; const r = rastgele(Math.round(x * 7 + h)); for (let i = 0; i < 16; i++) { const v = 0.15 + r() * 0.75, d = (r() - 0.2) * w * v * 1.1; g.beginPath(); g.moveTo(x + d, y - h * (1 - v)); g.quadraticCurveTo(x + d + 3, y - h * (1 - v) - h * 0.03, x + d * 0.8, y - h * (1 - v) - h * 0.07); g.stroke(); } }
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
function yelkenli(ctx, x, y, s, t, renk = '#5c4632', yelken = '#f4e6c6') {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.9 + x) * 2.5 * s); ctx.rotate(Math.sin(t * 0.7 + x) * 0.02); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(60,48,40,0.22)'; ctx.beginPath(); ctx.ellipse(0, 10, 66, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(-62, -12); ctx.quadraticCurveTo(-40, 14, 0, 14); ctx.quadraticCurveTo(48, 14, 70, -18); ctx.quadraticCurveTo(0, -4, -62, -12); ctx.fill();
  ctx.fillRect(-3, -120, 5, 112);
  ctx.fillStyle = yelken; ctx.beginPath(); ctx.moveTo(-40, -28); ctx.quadraticCurveTo(-6, -92, 44, -132); ctx.quadraticCurveTo(60, -74, 34, -22); ctx.quadraticCurveTo(0, -30, -40, -28); ctx.fill();
  ctx.fillStyle = 'rgba(150,110,70,0.25)'; ctx.beginPath(); ctx.moveTo(10, -26); ctx.quadraticCurveTo(38, -70, 44, -132); ctx.quadraticCurveTo(60, -74, 34, -22); ctx.fill();
  ctx.restore();
}
function marti(ctx, x, y, s, t, faz, renk = '#fdf6e6') {
  const k = Math.sin(t * 5 + faz) * 0.5; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = renk; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-34, -8 - k * 18); ctx.quadraticCurveTo(-16, -16 - k * 6, 0, 0); ctx.quadraticCurveTo(16, -16 - k * 6, 34, -8 - k * 18); ctx.stroke(); ctx.restore();
}
function suPariltisi(ctx, x0, x1, y0, y1, t, gx, renk, a) {        // sudaki ışık yolu + küçük dalga çizgileri
  const r = rastgele(71); ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const v = r(), y = y0 + (y1 - y0) * v * v, yak = 0.25 + v, by = gx + (r() - 0.5) * (120 + 620 * v), ph = r() * 6.28, genis = r() < 0.55;
    const x = genis ? by : x0 + r() * (x1 - x0), al = a * (genis ? 1 : 0.35) * (0.35 + 0.65 * Math.max(0, Math.sin(t * (1 + r()) + ph)));
    ctx.strokeStyle = rgba(renk, al); ctx.lineWidth = 1.5 + 4 * yak * (genis ? 1 : 0.6); const L = (10 + 34 * r()) * yak; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.quadraticCurveTo(x, y - 3 * yak, x + L, y); ctx.stroke();
  }
}
// ---- yapraklar
const YESIL = ['#5a6330', '#6d763a', '#8a8a42', '#a89a4c', '#c4a654', '#d8b866'];
function yaprakKumesi(g, cx, cy, rx, ry, n, r, boy = 11, renkler = YESIL, koyu = 0) {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
    const isik = sinirla(0.5 - (y - cy) / ry * 0.38 + (x - cx) / rx * 0.16 + (r() - 0.5) * 0.55 - koyu), j = Math.min(renkler.length - 1, Math.floor(isik * renkler.length));
    g.fillStyle = renkler[j]; g.save(); g.translate(x, y); g.rotate(r() * 3.14); g.beginPath(); g.ellipse(0, 0, boy * (0.7 + r() * 0.7), boy * (0.34 + r() * 0.3), 0, 0, 7); g.fill(); g.restore();
  }
}
// ulu çınar: açık benekli kalın gövde, kökler, kollar, yaprak kümeleri. (x, y) = dip ortası, s ölçek
function cinarGovde(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const yol = () => { g.beginPath(); g.moveTo(-190, 12); g.quadraticCurveTo(-120, -10, -104, -110); g.quadraticCurveTo(-88, -300, -112, -470); g.quadraticCurveTo(-170, -600, -330, -720); g.lineTo(-300, -752); g.quadraticCurveTo(-150, -670, -66, -590); g.quadraticCurveTo(-60, -720, -110, -900); g.lineTo(-58, -910); g.quadraticCurveTo(-6, -760, 6, -640); g.quadraticCurveTo(50, -740, 150, -850); g.lineTo(190, -820); g.quadraticCurveTo(110, -700, 82, -570); g.quadraticCurveTo(180, -620, 320, -650); g.lineTo(330, -608); g.quadraticCurveTo(170, -560, 108, -440); g.quadraticCurveTo(84, -280, 106, -120); g.quadraticCurveTo(124, -14, 210, 12); g.quadraticCurveTo(110, 2, 60, 20); g.quadraticCurveTo(0, 0, -60, 20); g.quadraticCurveTo(-110, 0, -190, 12); g.closePath(); };
  yol(); const gr = g.createLinearGradient(-120, 0, 130, 0); gr.addColorStop(0, '#6f5a42'); gr.addColorStop(0.4, '#a08864'); gr.addColorStop(0.72, '#c4ab82'); gr.addColorStop(1, '#8a7252'); g.fillStyle = gr; g.fill();
  g.save(); yol(); g.clip(); const r = rastgele(33);
  for (let i = 0; i < 95; i++) { g.fillStyle = ['rgba(226,208,168,0.55)', 'rgba(104,84,58,0.45)', 'rgba(150,140,96,0.45)'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(-120 + r() * 240, -r() * 900, 10 + r() * 20, 16 + r() * 34, (r() - 0.5) * 0.7, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(50,32,20,0.28)'; g.beginPath(); g.moveTo(-200, 30); g.lineTo(-60, 30); g.quadraticCurveTo(-52, -300, -90, -620); g.lineTo(-340, -760); g.closePath(); g.fill(); g.restore();
  g.strokeStyle = 'rgba(58,40,26,0.75)'; g.lineWidth = 5; g.lineJoin = 'round'; yol(); g.stroke(); g.restore();
}
function cinarTac(g, x, y, s, tohum = 5, n = 1) {
  const r = rastgele(tohum), K = [[-330, -800, 230, 150], [0, -960, 300, 190], [300, -820, 260, 160], [-160, -1080, 260, 150], [200, -1090, 250, 150], [-470, -640, 170, 100], [460, -640, 180, 105], [-20, -760, 210, 90]];
  for (const [kx, ky, rx, ry] of K) { g.fillStyle = 'rgba(74,78,38,0.9)'; g.beginPath(); g.ellipse(x + kx * s, y + ky * s, rx * s * 0.86, ry * s * 0.82, 0, 0, 7); g.fill(); }
  for (const [kx, ky, rx, ry] of K) yaprakKumesi(g, x + kx * s, y + ky * s, rx * s, ry * s, 420 * n, r, 15 * s);
}
// yere düşen yapraklar (yavaş, salınarak)
function yaprakDus(ctx, t, n, o = {}) {
  const r = rastgele(o.tohum || 21), ren = ['#c99a45', '#b9803a', '#d8b25a', '#9c8a42', '#c2703a'];
  for (let i = 0; i < n; i++) { const x0 = r() * 1300 - 110, hz = 60 + r() * 60, ph = r() * 6.28, b = (o.boy || 13) * (0.6 + r() * 0.8), y0 = r() * 2000;
    const y = (y0 + t * hz) % 2000 - 60, x = x0 + Math.sin(t * 1.1 + ph) * 60 + (o.ruzgar || 0) * ((y + 60) / 2000);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.4 + ph) * 1.1 + ph); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.7 + ph))); ctx.fillStyle = ren[i % 5]; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(0, -b * 1.2); ctx.quadraticCurveTo(b, -b * 0.4, b * 0.55, b * 0.5); ctx.quadraticCurveTo(0, b * 1.1, -b * 0.55, b * 0.5); ctx.quadraticCurveTo(-b, -b * 0.4, 0, -b * 1.2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,56,28,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -b); ctx.lineTo(0, b * 1.4); ctx.stroke(); ctx.restore(); }
}
// yapraklar arasından süzülen ışık huzmeleri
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

// ---------------------------------------------------------------- 1) İstanbul panoraması (altın sabah)
function istanbul(ctx, t, o = {}) {
  const u = o.u || 0;
  ctx.fillStyle = gradD(ctx, -200, 1100, [[0, '#8fb0b4'], [0.35, '#d8cba6'], [0.7, '#f3d79e'], [1, '#f6c787']]); ctx.fillRect(-300, -300, 1700, 1500);
  hale(ctx, 720, 760, 620, '#fff0c0', 0.95); ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(720, 760, 62, 0, 7); ctx.fill();
  bulut(ctx, 250 + t * 9, 380, 0.85, 0.85, 1); bulut(ctx, 860 + t * 6, 300, 0.7, 0.75, 2); bulut(ctx, 560 + t * 7, 600, 0.55, 0.6, 3); bulut(ctx, 60 + t * 8, 640, 0.6, 0.55, 4);
  const uzak = onbellek('ist_uzak', 1700, 600, g => {
    g.fillStyle = gradD(g, 200, 560, [[0, '#c9ac7e'], [1, '#e8cd9c']]); g.beginPath(); g.moveTo(0, 420); g.quadraticCurveTo(220, 300, 480, 350); g.quadraticCurveTo(760, 240, 1040, 330); g.quadraticCurveTo(1340, 260, 1700, 390); g.lineTo(1700, 600); g.lineTo(0, 600); g.fill();
    cami(g, 330, 372, 62, '#bd9e70', 2); cami(g, 1290, 330, 70, '#bd9e70', 2); for (let i = 0; i < 14; i++) selvi(g, 60 + i * 122, 420 - (i % 3) * 26, 60 + (i % 4) * 12, '#b39668');
  });
  ctx.drawImage(uzak, -310 - u * 16, 560);
  const orta = onbellek('ist_orta', 1700, 900, g => {
    g.fillStyle = gradD(g, 380, 880, [[0, '#8f7350'], [1, '#c8a878']]); g.beginPath(); g.moveTo(0, 660); g.quadraticCurveTo(260, 540, 520, 560); g.quadraticCurveTo(740, 440, 980, 540); g.quadraticCurveTo(1300, 500, 1700, 690); g.lineTo(1700, 900); g.lineTo(0, 900); g.fill();
    cami(g, 800, 565, 118, '#866a49', 4); cami(g, 1330, 640, 88, '#957856', 2);
    const r = rastgele(12); for (let i = 0; i < 95; i++) { const x = r() * 1700, y = 640 + r() * 200 + Math.abs(x - 800) * 0.02, w = 34 + r() * 34, h = 30 + r() * 34; g.fillStyle = ['#a78761', '#b7966c', '#9b7c58', '#c3a479'][i % 4]; g.fillRect(x, y - h, w, h); g.fillStyle = ['#8a5c42', '#7d543e'][i % 2]; g.beginPath(); g.moveTo(x - 5, y - h); g.lineTo(x + w / 2, y - h - 16); g.lineTo(x + w + 5, y - h); g.fill(); g.fillStyle = 'rgba(70,48,32,0.5)'; for (let q = 0; q < 2; q++) g.fillRect(x + 7 + q * (w - 22), y - h + 9, 7, 11); }
    for (let i = 0; i < 26; i++) selvi(g, r() * 1700, 700 + r() * 150, 80 + r() * 70, '#6b5a3c');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 560, 890, [[0, 'rgba(246,214,160,0)'], [1, 'rgba(248,220,170,0.85)']]); g.fillRect(0, 0, 1700, 900);
  });
  ctx.drawImage(orta, -310 - u * 34, 290);
  ctx.fillStyle = gradD(ctx, 1150, 1640, [[0, '#f0d09a'], [0.35, '#c7b48c'], [1, '#76827a']]); ctx.fillRect(-300, 1150, 1700, 800);
  suPariltisi(ctx, -200, 1300, 1160, 1640, t, 700, '#fff4cf', 0.8);
  yelkenli(ctx, 250 + t * 14, 1262, 0.62, t); yelkenli(ctx, 900 - t * 9, 1230, 0.44, t + 2); yelkenli(ctx, 560 + t * 8, 1384, 1.0, t + 4);
  for (let i = 0; i < 6; i++) marti(ctx, (150 + i * 170 + t * (34 + i * 6)) % 1300 - 60, 520 + (i * 97) % 330 + Math.sin(t * 0.8 + i) * 14, 0.5 + (i % 3) * 0.2, t, i * 1.3);
  const yakinKiyi = onbellek('ist_yakin', 1800, 760, g => {
    g.fillStyle = '#5c4c34'; g.fillRect(0, 330, 1800, 430);
    [[20, 300, 330, '#a9835a', '#7a4632'], [330, 250, 380, '#8d9080', '#74432f'], [590, 310, 300, '#b89468', '#84503a'], [1010, 270, 350, '#9a6f55', '#6e3e2c'], [1290, 330, 320, '#a89b7c', '#7a4632']].forEach(([x, w, h, r, c]) => ahsapEv(g, x, 700, w, h, r, c));
    for (const [x, h] of [[300, 430], [560, 350], [930, 520], [985, 420], [1610, 470], [1690, 380]]) selvi(g, x, 720, h, '#4c4a2c', 'rgba(180,164,96,0.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 180, 760, [[0, 'rgba(255,220,160,0.18)'], [1, 'rgba(48,30,18,0.55)']]); g.fillRect(0, 0, 1800, 760);
  });
  ctx.drawImage(yakinKiyi, -340 - u * 80, 1290);
  // ön planda çınar dalı (hafif salınır)
  const dal = onbellek('ist_dal', 900, 700, g => { g.strokeStyle = '#5a452e'; g.lineCap = 'round'; for (const [x0, y0, x1, y1, x2, y2, w] of [[900, 60, 620, 120, 330, 260, 22], [700, 105, 560, 260, 520, 380, 12], [520, 170, 330, 160, 170, 200, 10]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); } const r = rastgele(8); for (const [x, y, a, b] of [[780, 90, 170, 100], [560, 130, 170, 90], [360, 230, 140, 90], [200, 200, 110, 60], [520, 360, 110, 90], [700, 220, 130, 90]]) yaprakKumesi(g, x, y, a, b, 190, r, 19, ['#4c5228', '#5f682f', '#7b7d3a', '#9a8d44', '#bb9c4c']); });
  ctx.save(); ctx.translate(1200 - u * 60, -40); ctx.rotate(Math.sin(t * 0.7) * 0.012); ctx.filter = 'blur(2.5px)'; ctx.drawImage(dal, -900, 0); ctx.restore();
}

// ---------------------------------------------------------------- 2) çınarlı park (yatay kaydırılabilir katmanlar; zemin çizgisi 1330)
function cesmeCiz(g, x, y, s) {              // mermer mahalle çeşmesi (yazısız kitabe)
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 4; g.strokeStyle = 'rgba(70,50,34,0.7)'; g.lineJoin = 'round';
  const kut = (a, b, w, h, r) => { g.fillStyle = r; g.beginPath(); g.rect(a, b, w, h); g.fill(); g.stroke(); };
  kut(-150, -380, 300, 380, gradD(g, -380, 0, [[0, '#eadfc6'], [1, '#cdbd9c']]));
  g.fillStyle = '#8a5a42'; g.beginPath(); g.moveTo(-200, -380); g.lineTo(-150, -440); g.lineTo(150, -440); g.lineTo(200, -380); g.closePath(); g.fill(); g.stroke(); kut(-176, -392, 352, 20, '#b98a62');
  g.fillStyle = '#b8a684'; g.beginPath(); g.moveTo(-96, -60); g.lineTo(-96, -190); g.quadraticCurveTo(-92, -270, 0, -300); g.quadraticCurveTo(92, -270, 96, -190); g.lineTo(96, -60); g.closePath(); g.fill(); g.stroke();
  kut(-70, -352, 140, 34, '#6f8468'); g.strokeStyle = 'rgba(232,204,130,0.8)'; g.lineWidth = 3; g.strokeRect(-62, -346, 124, 22); g.strokeStyle = 'rgba(70,50,34,0.7)'; g.lineWidth = 4;
  for (const sg of [-1, 1]) kut(sg * 124 - 12, -368, 24, 330, '#e2d5b8');
  g.fillStyle = 'rgba(120,96,64,0.55)'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(Math.cos(a) * 20, -226 + Math.sin(a) * 20, 15, 7, a, 0, 7); g.fill(); }
  g.fillStyle = '#a8823c'; g.beginPath(); g.roundRect(-9, -166, 18, 26, 6); g.fill(); g.stroke();
  kut(-120, -66, 240, 66, '#d9caa8'); g.fillStyle = '#7d9896'; g.beginPath(); g.ellipse(0, -62, 100, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore();
}
function parkGok(ctx, t) {
  ctx.fillStyle = gradD(ctx, 0, 1200, [[0, '#a9c0b4'], [0.4, '#dfd3a8'], [0.8, '#f5dca6'], [1, '#f4cf94']]); ctx.fillRect(-900, -500, 2900, 1750);
  hale(ctx, 780, 640, 640, '#fff2c8', 0.8); bulut(ctx, 200 + t * 6, 420, 0.8, 0.7, 5); bulut(ctx, 900 + t * 5, 300, 0.7, 0.6, 6);
}
function parkUzak(ctx, kay) {
  const c = onbellek('park_uzak', 3000, 760, g => {
    g.fillStyle = '#d8c092'; g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 3000; x += 300) g.quadraticCurveTo(x + 150, 440 + (x / 300 % 3) * 34, x + 300, 510); g.lineTo(3000, 760); g.lineTo(0, 760); g.fill();
    cami(g, 700, 560, 128, '#c2a475', 2); cami(g, 1700, 550, 108, '#c6a97b', 4); cami(g, 2560, 560, 118, '#c2a475', 2);
    const r = rastgele(3); for (let i = 0; i < 34; i++) { const x = i * 92 + r() * 40; if (i % 3) { g.fillStyle = ['#b7a46c', '#ab9a62', '#c2ae76'][i % 3]; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 90, 620 - r() * 60, 40 + r() * 26, 30 + r() * 20, 0, 0, 7); g.fill(); } } else selvi(g, x, 680, 150 + r() * 90, '#a08f5c'); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 380, 740, [[0, 'rgba(250,226,176,0.1)'], [1, 'rgba(250,226,176,0.65)']]); g.fillRect(0, 0, 3000, 760);
  });
  ctx.drawImage(c, -900 - kay * 0.18, 460);
}
function parkOrta(ctx, kay, t) {
  const c = onbellek('park_orta', 3800, 1500, g => {
    // alçak taş duvar
    const r = rastgele(44); g.fillStyle = '#b6a27a'; g.fillRect(0, 1130, 3800, 150); g.strokeStyle = 'rgba(80,58,38,0.4)'; g.lineWidth = 3;
    for (let s = 0; s < 4; s++) for (let x = -(s % 2) * 45; x < 3800; x += 90) { g.fillStyle = ['#b9a57e', '#c4b189', '#ab966e', '#bda981'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, 1130 + s * 37, 86, 34, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#d2c199'; g.beginPath(); g.rect(-10, 1112, 3820, 24); g.fill(); g.stroke();
    for (const x of [180, 1010, 1500, 2350, 3300]) { yaprakKumesi(g, x, 1120, 130, 70, 260, r, 13); }
    cesmeCiz(g, 1760, 1290, 0.98); cesmeCiz(g, 3560, 1290, 0.98);
    for (const [x, s, q] of [[620, 1.02, 5], [2820, 1.05, 11]]) { cinarGovde(g, x, 1300, s); cinarTac(g, x, 1300, s, q); }
    for (const [x, s, q] of [[1330, 0.72, 17], [2160, 0.76, 23], [3300, 0.72, 29]]) { cinarGovde(g, x, 1275, s); cinarTac(g, x, 1275, s, q); }
    // havagazı feneri
    for (const x of [1050, 2480]) { g.strokeStyle = '#4a3a2a'; g.lineWidth = 13; g.beginPath(); g.moveTo(x, 1285); g.lineTo(x, 800); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 34, 830); g.lineTo(x + 34, 830); g.stroke(); g.fillStyle = '#4a3a2a'; g.fillRect(x - 22, 1262, 44, 26); g.fillStyle = '#f6e2ac'; g.beginPath(); g.moveTo(x - 22, 800); g.lineTo(x - 32, 728); g.lineTo(x + 32, 728); g.lineTo(x + 22, 800); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#4a3a2a'; g.beginPath(); g.moveTo(x - 40, 728); g.lineTo(x, 690); g.lineTo(x + 40, 728); g.closePath(); g.fill(); }
    // tahta sıra
    for (const x of [1180, 3010]) { g.fillStyle = "#8a6440"; g.strokeStyle = 'rgba(58,38,24,0.8)'; g.lineWidth = 4; for (const [yy, h] of [[1120, 20], [1148, 20], [1196, 22]]) { g.beginPath(); g.roundRect(x, yy, 270, h, 5); g.fill(); g.stroke(); } for (const q of [24, 232]) { g.beginPath(); g.rect(x + q, 1110, 16, 190); g.fill(); g.stroke(); } }
  });
  ctx.drawImage(c, -900 - kay, 0);
}
function parkZemin(ctx, kay) {
  const c = onbellek('park_zemin', 3800, 760, g => {
    g.fillStyle = gradD(g, 0, 700, [[0, '#cdb482'], [0.25, '#d9c190'], [1, '#a98a5c']]); g.fillRect(0, 0, 3800, 760); const r = rastgele(61);
    g.fillStyle = '#9d9a56'; g.beginPath(); g.moveTo(0, 0); g.lineTo(3800, 0); g.lineTo(3800, 26); for (let x = 3800; x >= 0; x -= 40) g.lineTo(x, 22 + r() * 20); g.fill();
    for (let i = 0; i < 900; i++) { const y = 30 + r() * 720, s = 1 + y / 260; g.fillStyle = r() < 0.5 ? 'rgba(120,92,56,0.22)' : 'rgba(255,240,205,0.28)'; g.beginPath(); g.ellipse(r() * 3800, y, (6 + r() * 26) * s, (1.6 + r() * 2.6) * s, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 190; i++) { const y = 30 + r() * 700; g.fillStyle = ['#c99a45', '#b9803a', '#d8b25a', '#a8743a'][i % 4]; g.save(); g.translate(r() * 3800, y); g.rotate(r() * 6); g.scale(1 + y / 500, 0.6 + y / 900); g.beginPath(); g.ellipse(0, 0, 10, 5, 0, 0, 7); g.fill(); g.restore(); }
    // yaprak gölgesi benekleri
    g.filter = 'blur(9px)'; for (let i = 0; i < 260; i++) { const y = 20 + r() * 720; g.fillStyle = r() < 0.6 ? 'rgba(92,72,44,0.20)' : 'rgba(255,238,190,0.30)'; g.beginPath(); g.ellipse(r() * 3800, y, 40 + r() * 70, 9 + r() * 14, 0, 0, 7); g.fill(); }
  });
  ctx.drawImage(c, -900 - kay, 1275);
}
function parkOn(ctx, kay) {        // önde, bulanık otlar
  const c = onbellek('park_on', 3000, 420, g => { const r = rastgele(15); g.filter = 'blur(5px)'; g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = r() * 3000, h = 60 + r() * 150 * (0.5 + 0.5 * Math.sin(x * 0.008)); g.strokeStyle = ['#565c2c', '#6b6f34', '#48502a', '#847e3c'][i % 4]; g.lineWidth = 7 + r() * 7; g.beginPath(); g.moveTo(x, 420); g.quadraticCurveTo(x + (r() - 0.5) * 30, 420 - h * 0.6, x + (r() - 0.5) * 80, 420 - h); g.stroke(); } });
  ctx.drawImage(c, -900 - kay * 1.7, 1560);
}
function park(ctx, t, kay = 0, o = {}) { parkGok(ctx, t); parkUzak(ctx, kay); parkOrta(ctx, kay, t); parkZemin(ctx, kay); }
// yakın çekim arka planı: aynı park, bulanık (alan derinliği) + ışık benekleri
function parkBulanik(ctx, t, kay = 0, px = 11) {
  const c = onbellek('park_bul' + kay + '_' + px, 700, 1100, g => { const k = onbellek('park_ham' + kay, 1400, 2200, h => { h.translate(160, 140); park(h, 0, kay); }); g.filter = `blur(${px / 2}px)`; g.drawImage(k, 0, 0, 700, 1100); });
  ctx.drawImage(c, -160, -140, 1400, 2200);
  const r = rastgele(27); for (let i = 0; i < 20; i++) { const x = r() * 1240 - 80, y = 60 + r() * 900, s = 20 + r() * 44, a = 0.10 + 0.13 * (0.5 + 0.5 * Math.sin(t * (0.5 + r() * 0.7) + r() * 6)); ctx.fillStyle = `rgba(255,240,190,${a})`; ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.4 + i) * 8, y, s, 0, 7); ctx.fill(); }
}

// ---------------------------------------------------------------- 3) gece: ahşap evde çocuk odası
function yildizlar(ctx, t, x0, y0, w, h, n, tohum = 6, a = 1) { const r = rastgele(tohum); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = 1 + r() * 2.6, al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r() * 1.6) + r() * 6.28))); ctx.fillStyle = `rgba(255,248,224,${al})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); if (s > 3.1) { ctx.strokeStyle = `rgba(255,248,224,${al * 0.5})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - s * 3, y); ctx.lineTo(x + s * 3, y); ctx.moveTo(x, y - s * 3); ctx.lineTo(x, y + s * 3); ctx.stroke(); } } }
function hilal(ctx, x, y, r) { hale(ctx, x, y, r * 5.5, '#dfe8ff', 0.42); ctx.fillStyle = '#fbf4dc'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68, false); ctx.arc(x + r * 0.42, y, r * 0.86, Math.PI * 1.62, Math.PI * 0.38, true); ctx.closePath(); ctx.fill(); }
function geceOda(ctx, t) {
  const c = onbellek('gece_oda', 1500, 2300, g => {
    g.translate(210, 190);
    g.fillStyle = gradD(g, -190, 1300, [[0, '#2c2b40'], [0.5, '#3d3a50'], [1, '#4a4152']]); g.fillRect(-210, -190, 1500, 2300);
    g.strokeStyle = 'rgba(20,16,30,0.35)'; g.lineWidth = 4; for (let x = -200; x < 1300; x += 74) { g.beginPath(); g.moveTo(x, -190); g.lineTo(x, 1240); g.stroke(); }
    g.fillStyle = '#54424a'; g.fillRect(-210, -190, 1500, 150); g.fillStyle = '#3a2f3c'; for (let x = -200; x < 1300; x += 180) g.fillRect(x, -190, 46, 170); g.fillStyle = '#6a4f4c'; g.fillRect(-210, -44, 1500, 22);
    // raf: ibrik, kâse
    g.fillStyle = '#6a4a3c'; g.fillRect(-150, 560, 250, 20); g.fillRect(980, 560, 260, 20); g.fillStyle = '#a07a4a'; g.beginPath(); g.ellipse(10, 520, 34, 40, 0, 0, 7); g.fill(); g.fillRect(2, 456, 16, 40); g.strokeStyle = '#a07a4a'; g.lineWidth = 9; g.beginPath(); g.arc(-34, 516, 24, 1.6, 4.7); g.stroke(); g.beginPath(); g.moveTo(40, 520); g.quadraticCurveTo(66, 500, 64, 470); g.stroke();
    g.fillStyle = '#7f95a0'; g.beginPath(); g.moveTo(1010, 520); g.lineTo(1090, 520); g.quadraticCurveTo(1080, 560, 1050, 560); g.quadraticCurveTo(1020, 560, 1010, 520); g.fill();
    // pencere boşluğu (gökyüzü altta çizilir)
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(270, 1010); g.lineTo(270, 430); g.quadraticCurveTo(290, 210, 540, 170); g.quadraticCurveTo(790, 210, 810, 430); g.lineTo(810, 1010); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#2c2026'; g.lineWidth = 40; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#7a5644'; g.lineWidth = 28; g.stroke(); g.strokeStyle = 'rgba(255,220,170,0.25)'; g.lineWidth = 5; g.stroke();
    // açık kafesli kepenkler
    for (const sg of [-1, 1]) { const x0 = 540 + sg * 290, x1 = 540 + sg * 420; g.fillStyle = '#6a4a3c'; g.strokeStyle = '#2c2026'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, 330); g.lineTo(x1, 270); g.lineTo(x1, 1070); g.lineTo(x0, 1010); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = '#94694e'; g.lineWidth = 7; for (let k = -30; k < 40; k++) { g.beginPath(); g.moveTo(x0 - sg * 200, 200 + k * 40); g.lineTo(x1 + sg * 200, 200 + k * 40 + 330); g.moveTo(x0 - sg * 200, 200 + k * 40 + 330); g.lineTo(x1 + sg * 200, 200 + k * 40); g.stroke(); } g.restore(); }
    // sedir + kilim örtü + yastıklar
    g.fillStyle = '#5a3a34'; g.fillRect(-210, 1090, 1500, 330); g.fillStyle = gradD(g, 1080, 1180, [[0, '#8a4a40'], [1, '#6c3832']]); g.beginPath(); g.roundRect(-220, 1076, 1520, 110, 22); g.fill();
    for (let x = -200; x < 1300; x += 96) { g.fillStyle = '#c8975a'; g.beginPath(); g.moveTo(x, 1262); g.lineTo(x + 44, 1212); g.lineTo(x + 88, 1262); g.lineTo(x + 44, 1312); g.fill(); g.fillStyle = '#3f5a66'; g.beginPath(); g.moveTo(x + 20, 1262); g.lineTo(x + 44, 1234); g.lineTo(x + 68, 1262); g.lineTo(x + 44, 1290); g.fill(); }
    g.fillStyle = '#c8975a'; g.fillRect(-210, 1196, 1500, 9); g.fillRect(-210, 1322, 1500, 9); g.strokeStyle = '#d8b88a'; g.lineWidth = 4; for (let x = -205; x < 1300; x += 14) { g.beginPath(); g.moveTo(x, 1380); g.lineTo(x, 1412); g.stroke(); }
    for (const [x, r] of [[-60, '#a8693e'], [930, '#4f6b62']]) { g.fillStyle = r; g.strokeStyle = 'rgba(30,18,22,0.7)'; g.lineWidth = 5; g.beginPath(); g.roundRect(x, 930, 230, 158, 44); g.fill(); g.stroke(); g.strokeStyle = 'rgba(240,206,140,0.5)'; g.lineWidth = 5; g.beginPath(); g.roundRect(x + 24, 952, 182, 112, 30); g.stroke(); }
    // zemin + halı
    g.fillStyle = gradD(g, 1410, 2100, [[0, '#4a3634'], [1, '#2c2026']]); g.fillRect(-210, 1412, 1500, 700); g.strokeStyle = 'rgba(20,12,16,0.5)'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-210, 1450 + k * k * 14); g.lineTo(1300, 1450 + k * k * 14); g.stroke(); }
    g.fillStyle = '#7a3c38'; g.beginPath(); g.moveTo(120, 1520); g.lineTo(960, 1520); g.lineTo(1160, 1960); g.lineTo(-80, 1960); g.fill(); g.strokeStyle = '#c8975a'; g.lineWidth = 8; g.stroke();
  });
  // pencereden gece
  ctx.fillStyle = gradD(ctx, 170, 1020, [[0, '#14224a'], [0.6, '#2f4a7c'], [1, '#6a7aa0']]); ctx.fillRect(250, 150, 580, 880);
  yildizlar(ctx, t, 270, 180, 540, 560, 70, 6); hilal(ctx, 700, 350, 44);
  const s = onbellek('gece_siluet', 600, 300, g => { cami(g, 170, 260, 66, '#22345c', 2, 'rgba(255,214,130,0.85)'); g.fillStyle = '#1d2c50'; g.beginPath(); g.moveTo(0, 270); g.quadraticCurveTo(150, 232, 300, 262); g.quadraticCurveTo(450, 230, 600, 262); g.lineTo(600, 300); g.lineTo(0, 300); g.fill(); for (let i = 0; i < 6; i++) selvi(g, 330 + i * 44, 280, 80 + (i % 3) * 26, '#1a2748'); });
  ctx.drawImage(s, 245, 740);
  ctx.fillStyle = '#1d2c50'; ctx.fillRect(250, 1030, 580, 20);
  ctx.drawImage(c, -210, -190);
}
function gazLambasi(ctx, x, y, s, t) {
  const al = 1 + 0.06 * Math.sin(t * 9) + 0.04 * Math.sin(t * 14.3); hale(ctx, x, y - 60 * s, 520 * s * al, '#ffb95a', 0.42); hale(ctx, x, y - 60 * s, 170 * s * al, '#ffe2a0', 0.65);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#3a2218'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.fillStyle = '#b58238'; ctx.beginPath(); ctx.moveTo(-46, 60); ctx.lineTo(46, 60); ctx.lineTo(30, 44); ctx.quadraticCurveTo(58, 20, 24, -4); ctx.lineTo(-24, -4); ctx.quadraticCurveTo(-58, 20, -30, 44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.beginPath(); ctx.moveTo(-20, -4); ctx.quadraticCurveTo(-46, -50, -16, -92); ctx.lineTo(-14, -140); ctx.lineTo(14, -140); ctx.lineTo(16, -92); ctx.quadraticCurveTo(46, -50, 20, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd67a'; ctx.beginPath(); ctx.moveTo(-12, -10); ctx.quadraticCurveTo(-18, -44, 2 + 3 * Math.sin(t * 7), -72 * al); ctx.quadraticCurveTo(18, -40, 12, -10); ctx.fill(); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(0, -20, 5, 13, 0, 0, 7); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- 4) gökyüzü: gece → şafak (n: 0 gece, 1 sabah)
function gokGece(ctx, t, n) {
  const k = (a, m, b) => n < 0.5 ? hexKar(a, m, n * 2) : hexKar(m, b, n * 2 - 1);
  ctx.fillStyle = gradD(ctx, 0, 1920, [[0, k('#0f1b3e', '#4d5c98', '#7fa6b4')], [0.42, k('#22386a', '#a27fae', '#d6cda8')], [0.68, k('#46608f', '#eba392', '#f8d796')], [1, k('#6a7aa0', '#f7bd84', '#f6bf80')]]); ctx.fillRect(-300, -300, 1700, 2600);
  if (n < 0.98) yildizlar(ctx, t, -100, -100, 1300, 1300, 150, 14, 1 - n);
  if (n > 0.02) { hale(ctx, 300, 1330, 760, '#fff0c0', 0.8 * n); }
  ctx.save(); ctx.globalAlpha = 0.3 + 0.55 * n; bulut(ctx, 180 + t * 8, 1090, 0.8, 1, 7, n > 0.5 ? '#fff2d8' : '#c9d2ee', n > 0.5 ? '#e8b98c' : '#5a6a96'); bulut(ctx, 880 + t * 6, 960, 0.75, 1, 8, n > 0.5 ? '#fff2d8' : '#c9d2ee', n > 0.5 ? '#e8b98c' : '#5a6a96'); ctx.restore();
  const s = (ad, r1, r2, r3, is) => onbellek(ad, 1700, 760, g => { g.fillStyle = r1; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(300, 240, 620, 300); g.quadraticCurveTo(1000, 200, 1700, 330); g.lineTo(1700, 760); g.lineTo(0, 760); g.fill(); cami(g, 560, 330, 112, r2, 2, is); cami(g, 1200, 320, 132, r2, 4, is); g.fillStyle = r3; g.beginPath(); g.moveTo(0, 470); g.quadraticCurveTo(420, 360, 860, 440); g.quadraticCurveTo(1260, 370, 1700, 470); g.lineTo(1700, 760); g.lineTo(0, 760); g.fill();
    const r = rastgele(19); for (let i = 0; i < 80; i++) { const x = r() * 1700, y = 480 + r() * 230, w = 40 + r() * 40, h = 36 + r() * 34; g.fillStyle = r1; g.fillRect(x, y - h, w, h); g.fillStyle = r2; g.beginPath(); g.moveTo(x - 6, y - h); g.lineTo(x + w / 2, y - h - 20); g.lineTo(x + w + 6, y - h); g.fill(); g.fillStyle = is; if (r() < 0.6) g.fillRect(x + w * 0.3, y - h + 11, 9, 13); } for (let i = 0; i < 22; i++) selvi(g, r() * 1700, 540 + r() * 180, 90 + r() * 80, r3); });
  const a = s('sil_gece', '#2a3d68', '#22345c', '#182648', 'rgba(255,214,130,0.9)'), b = s('sil_sabah', '#a98a62', '#94754f', '#6d5638', 'rgba(255,236,180,0.35)');
  const c = s('sil_safak', '#7a5f86', '#69507a', '#4d3c62', 'rgba(255,222,150,0.75)'); ctx.save(); ctx.drawImage(n < 0.5 ? a : c, -310, 1230); ctx.globalAlpha = n < 0.5 ? n * 2 : n * 2 - 1; ctx.drawImage(n < 0.5 ? c : b, -310, 1230); ctx.restore();
}

// ---------------------------------------------------------------- 5) Boğaz kıyısı (yatay kaydırılır; rıhtım zemini 1340)
function sahil(ctx, t, kay) {
  ctx.fillStyle = gradD(ctx, 0, 1000, [[0, '#7fa9b4'], [0.45, '#cfd0ae'], [0.85, '#f6d296'], [1, '#f6c283']]); ctx.fillRect(-300, -300, 1700, 1400);
  hale(ctx, 300, 800, 620, '#fff2c4', 0.95); ctx.fillStyle = '#fff8de'; ctx.beginPath(); ctx.arc(300, 800, 54, 0, 7); ctx.fill();
  bulut(ctx, 760 - kay * 0.03, 420, 0.9, 0.85, 9); bulut(ctx, 180 - kay * 0.03, 300, 0.7, 0.7, 10); bulut(ctx, 1180 - kay * 0.03, 620, 0.6, 0.7, 2);
  const c = onbellek('sahil_uzak', 2400, 620, g => { g.fillStyle = gradD(g, 160, 560, [[0, '#a08a66'], [1, '#d8bc8c']]); g.beginPath(); g.moveTo(0, 420); g.quadraticCurveTo(320, 250, 700, 330); g.quadraticCurveTo(1100, 210, 1500, 330); g.quadraticCurveTo(1950, 240, 2400, 400); g.lineTo(2400, 560); g.lineTo(0, 560); g.fill();
    cami(g, 620, 335, 74, '#95794f', 2); cami(g, 1560, 325, 82, '#95794f', 4); const r = rastgele(50); for (let i = 0; i < 60; i++) { const x = r() * 2400; if (i % 2) selvi(g, x, 500, 70 + r() * 60, '#8a7a4c'); else { g.fillStyle = '#a4965a'; g.beginPath(); g.ellipse(x, 470, 50 + r() * 30, 26 + r() * 16, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 24; i++) { const x = i * 102 + r() * 20, w = 70 + r() * 20, h = 60 + r() * 30; g.fillStyle = ['#b86a50', '#e2d0a8', '#c79a64', '#a9b09a'][i % 4]; g.fillRect(x, 548 - h, w, h); g.fillStyle = '#7d4c38'; g.beginPath(); g.moveTo(x - 6, 548 - h); g.lineTo(x + w / 2, 522 - h); g.lineTo(x + w + 6, 548 - h); g.fill(); g.fillStyle = 'rgba(70,48,32,0.6)'; for (let q = 0; q < 3; q++) g.fillRect(x + 9 + q * (w / 3.3), 548 - h + 14, 9, 17); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 300, 560, [[0, 'rgba(250,216,160,0.15)'], [1, 'rgba(250,216,160,0.5)']]); g.fillRect(0, 0, 2400, 620); });
  ctx.drawImage(c, -360 - kay * 0.14, 440);
  ctx.fillStyle = gradD(ctx, 985, 1300, [[0, '#f2cf98'], [0.3, '#b9b592'], [1, '#6f8a88']]); ctx.fillRect(-300, 985, 1700, 330); suPariltisi(ctx, -250, 1300, 992, 1290, t, 300, '#fff4cf', 0.85);
  for (const [x, y, s, h] of [[900, 1060, 0.62, 0.22], [1700, 1120, 0.95, 0.34], [380, 1030, 0.42, 0.17]]) yelkenli(ctx, x - kay * h, y, s, t + x);
  for (let i = 0; i < 6; i++) marti(ctx, 1200 - ((i * 230 + kay * 0.3 + t * 26) % 1500), 520 + (i * 83) % 300 + Math.sin(t + i) * 16, 0.6 + (i % 3) * 0.25, t, i * 1.7);
  const z = onbellek('sahil_zemin', 3800, 720, g => { const r = rastgele(77); g.fillStyle = gradD(g, 0, 700, [[0, '#c9b68e'], [1, '#97805a']]); g.fillRect(0, 30, 3800, 690); g.strokeStyle = 'rgba(84,62,40,0.45)'; g.lineWidth = 3.5; let y = 58; for (let s = 0; y < 720; s++) { const h = 34 + s * 11; for (let x = -(s % 2) * 60 - r() * 30; x < 3800; x += 120 + s * 16) { g.fillStyle = ['#c8b48a', '#d2bf96', '#bda87e', '#c4ad82'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, y, 116 + s * 16, h - 4, 9); g.fill(); g.stroke(); } y += h; }
    g.fillStyle = '#dccba2'; g.beginPath(); g.rect(-5, 22, 3810, 38); g.fill(); g.stroke(); for (let x = 0; x < 3800; x += 150) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 60); g.stroke(); }
    for (let x = 140; x < 3800; x += 520) { g.fillStyle = '#5a4a3a'; g.beginPath(); g.roundRect(x - 24, -14 + 14, 48, 50, 10); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, 4, 32, 11, 0, 0, 7); g.fill(); g.stroke(); } });
  ctx.drawImage(z, -300 - kay, 1262);
}

// ---------------------------------------------------------------- 6) günbatımı yolu (arkadan yürüyüş)
function aksamYolu(ctx, t, ilerle) {
  ctx.fillStyle = gradD(ctx, 0, 1200, [[0, '#7c93a0'], [0.4, '#d9b68c'], [0.8, '#f7c983'], [1, '#f8b56c']]); ctx.fillRect(-300, -700, 1700, 2000); ctx.fillStyle = '#7c93a0'; ctx.fillRect(-300, -900, 1700, 902);
  hale(ctx, 540, 760, 800, '#fff0bc', 1); ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(540, 700, 118, 0, 7); ctx.fill();
  bulut(ctx, 200 + t * 6, 500, 0.85, 0.85, 4, '#fff0d4', '#dc9a72'); bulut(ctx, 900 + t * 5, 380, 0.9, 0.8, 5, '#fff0d4', '#dc9a72'); bulut(ctx, 620 + t * 4, 210, 0.7, 0.6, 3, '#fff0d4', '#dc9a72'); bulut(ctx, 330 + t * 5, -120, 0.9, 0.6, 1, '#f2e2cc', '#c8977c');
  const c = onbellek('aksam_uzak', 1700, 700, g => { cami(g, 850, 470, 116, '#9c7048', 4); g.fillStyle = gradD(g, 420, 700, [[0, '#a07a50'], [1, '#d2a068']]); g.beginPath(); g.moveTo(0, 480); g.quadraticCurveTo(420, 420, 850, 510); g.quadraticCurveTo(1280, 420, 1700, 480); g.lineTo(1700, 700); g.lineTo(0, 700); g.fill(); for (let i = 0; i < 24; i++) { const x = i * 74, k = Math.abs(x - 850) / 850; selvi(g, x, 590 + k * 40, 110 + k * 160 + (i % 3) * 20, '#86683f'); } g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 300, 690, [[0, 'rgba(255,216,150,0.12)'], [1, 'rgba(255,214,150,0.5)']]); g.fillRect(0, 0, 1700, 700); });
  ctx.drawImage(c, -310, 560);
  const y = onbellek('aksam_zemin', 1700, 1000, g => { const r = rastgele(88); g.fillStyle = gradD(g, 0, 900, [[0, '#b98f58'], [1, '#6a5a34']]); g.fillRect(0, 0, 1700, 1000); for (let i = 0; i < 2600; i++) { const yy = r() * 980, s = 0.4 + yy / 420; g.strokeStyle = ['#8d8442', '#a6954c', '#746c36', '#c2a458'][i % 4]; g.lineWidth = 2.4 * s; g.lineCap = 'round'; const x = r() * 1700; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + (r() - 0.5) * 14 * s, yy - 20 * s); g.stroke(); }
    g.fillStyle = gradD(g, 0, 900, [[0, '#f3d296'], [1, '#c39c66']]); g.beginPath(); g.moveTo(818, 0); g.quadraticCurveTo(760, 300, 420, 1000); g.lineTo(1280, 1000); g.quadraticCurveTo(940, 300, 882, 0); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 420; i++) { const yy = r() * 980; g.fillStyle = r() < 0.5 ? 'rgba(130,96,56,0.24)' : 'rgba(255,238,196,0.3)'; g.beginPath(); g.ellipse(420 + r() * 860, yy, (4 + yy / 34) * (0.6 + r()), 1.5 + yy / 190, 0, 0, 7); g.fill(); } g.restore(); });
  ctx.drawImage(y, -310, 1140);
  // yolun iki yanındaki ulu ağaçlar (ilerledikçe yavaşça açılır)
  const ag = onbellek('aksam_agac', 1300, 1500, g => { cinarGovde(g, 650, 1440, 1.0); cinarTac(g, 650, 1440, 1.02, 41); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(74,44,24,0.35)'; g.fillRect(0, 0, 1300, 1500); });
  for (const [x, yy, s, k] of [[96, 1225, 0.34, 22], [984, 1225, 0.34, -22], [-90, 1400, 0.82, 60], [1170, 1400, 0.82, -60]]) { const S = s * (1 + ilerle * 0.05), X = x - k * ilerle; ctx.drawImage(ag, X - 650 * S, yy - 1440 * S, 1300 * S, 1500 * S); }
}
