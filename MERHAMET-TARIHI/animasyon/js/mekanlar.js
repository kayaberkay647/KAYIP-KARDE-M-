// MERHAMET — tarihî mekânlar: ahşap evin avlusu, cami avlusu, eski Medine, kerpiç oda, mescid, murakka sayfası, gece odası, mahşer meydanı, havz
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
// ---------------------------------------------------------------- ortak: önbellek, ışık, bulut, cami, ağaç, ev, toz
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
// durağan bir sahneyi bulanık arka plana çevirir (alan derinliği): hx,hy bakılan nokta, z yakınlık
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

// ---------------------------------------------------------------- 1) ahşap evin avlusu (bahar: açan ağaç)
function avluSabit(g, bahar) {
  g.fillStyle = gradD(g, -200, 1200, [[0, '#a5bcb0'], [0.45, '#e0d3a8'], [0.85, '#f6dca4'], [1, '#f5d098']]); g.fillRect(-320, -200, 1720, 1500); hale(g, 820, 520, 640, '#fff3ca', 0.9);
  bulut(g, 560, 300, 0.7, 0.8, 5); bulut(g, 960, 180, 0.7, 0.65, 6);
  cami(g, 700, 900, 104, '#cdb184', 2); g.fillStyle = '#c4aa78'; g.beginPath(); g.moveTo(300, 930); g.quadraticCurveTo(700, 850, 1400, 920); g.lineTo(1400, 1100); g.lineTo(300, 1100); g.fill(); for (const [x, h] of [[500, 210], [560, 170], [900, 230], [1010, 180], [1180, 240]]) selvi(g, x, 960, h, '#a2935e');
  // avlu duvarı + kemerli ahşap kapı
  const r = rastgele(14); g.lineWidth = 3; g.strokeStyle = 'rgba(80,58,38,0.42)'; for (let s = 0; s < 9; s++) for (let x = 420 - (s % 2) * 44; x < 1420; x += 88) { g.fillStyle = ['#bfa982', '#cbb68e', '#b29c74', '#c5af87'][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 2, 948 + s * 38, 84, 35, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#8a5a42'; for (let x = 420; x < 1420; x += 46) { g.beginPath(); g.ellipse(x + 23, 944, 25, 17, 0, Math.PI, 0); g.fill(); g.stroke(); } g.fillStyle = '#a57052'; g.fillRect(410, 940, 1010, 9);
  g.fillStyle = '#8f7a58'; g.beginPath(); g.moveTo(758, 1292); g.lineTo(758, 1010); g.quadraticCurveTo(770, 880, 880, 868); g.quadraticCurveTo(990, 880, 1002, 1010); g.lineTo(1002, 1292); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = gradD(g, 900, 1290, [[0, '#fdeec2'], [1, '#e5c88e']]); g.beginPath(); g.moveTo(786, 1292); g.lineTo(786, 1016); g.quadraticCurveTo(796, 906, 880, 898); g.quadraticCurveTo(964, 906, 974, 1016); g.lineTo(974, 1292); g.closePath(); g.fill();
  g.fillStyle = '#d9b77c'; g.beginPath(); g.moveTo(786, 1240); g.quadraticCurveTo(880, 1200, 974, 1236); g.lineTo(974, 1292); g.lineTo(786, 1292); g.fill(); g.strokeStyle = 'rgba(60,36,20,0.75)'; g.lineWidth = 5; g.fillStyle = '#7b5236'; g.beginPath(); g.moveTo(974, 1292); g.lineTo(974, 1010); g.lineTo(1046, 962); g.lineTo(1046, 1312); g.closePath(); g.fill(); g.stroke(); for (const u of [0.33, 0.66]) { g.beginPath(); g.moveTo(974 + 72 * u, 1010 - 48 * u); g.lineTo(974 + 72 * u, 1292 + 20 * u); g.stroke(); }
  // ulu ağaç duvarın ardından avluya sarkar
  g.save(); g.translate(1190, 1296); g.scale(0.94, 0.94); cinarGovde(g, 0, 0, 1); g.restore();
  if (bahar) { cinarTac(g, 1190, 1296, 0.96, 8); const q = rastgele(61); for (const [kx, ky, a, b] of [[-330, -800, 230, 150], [0, -960, 300, 190], [-160, -1080, 260, 150], [-470, -640, 170, 100]]) for (let i = 0; i < 120; i++) { const an = q() * 6.28, d = Math.sqrt(q()); g.fillStyle = ['#fff4ee', '#ffdcd6', '#f8c3bf'][i % 3]; g.beginPath(); g.arc(1190 + (kx + Math.cos(an) * d * a) * 0.96, 1296 + (ky + Math.sin(an) * d * b) * 0.96, 6 + q() * 9, 0, 7); g.fill(); } } else cinarTac(g, 1190, 1296, 0.96, 8);
  // ahşap ev
  ahsapEv(g, -210, 1300, 600, 960, '#b48a5e', '#7f4a34', { lw: 5, pencere: '#6b5340', kapi: '#6d4831' });
  g.fillStyle = 'rgba(255,232,180,0.16)'; g.fillRect(-60, 340, 450, 960); g.fillStyle = gradD(g, 700, 1300, [[0, 'rgba(70,40,24,0)'], [1, 'rgba(70,40,24,0.24)']]); g.fillRect(-210, 340, 600, 960);
  // zemin: taş döşeme + yumuşak yaprak gölgeleri
  g.fillStyle = '#c9b184'; g.fillRect(-320, 1290, 1720, 900); tasDoseme(g, -340, 1420, 1296, 2150, ['#d3bd92', '#c7b085', '#dac69c', '#bfa87d'], 'rgba(96,72,46,0.32)', 9, 28, 10);
  g.save(); g.filter = 'blur(12px)'; for (let i = 0; i < 120; i++) { const y = 1310 + r() * 800; g.fillStyle = r() < 0.55 ? 'rgba(98,74,46,0.20)' : 'rgba(255,240,196,0.30)'; g.beginPath(); g.ellipse(-300 + r() * 1700, y, 50 + r() * 90, 12 + r() * 20, 0, 0, 7); g.fill(); } g.restore();
  // kapı önü sediri, küp, saksılar
  g.strokeStyle = 'rgba(60,36,20,0.75)'; g.lineWidth = 5; g.fillStyle = '#8b613f'; g.beginPath(); g.roundRect(410, 1216, 270, 24, 6); g.fill(); g.stroke(); for (const x of [430, 640]) { g.beginPath(); g.rect(x, 1240, 20, 66); g.fill(); g.stroke(); }
  g.fillStyle = '#b06a42'; g.beginPath(); g.moveTo(1052, 1330); g.bezierCurveTo(1000, 1300, 1000, 1190, 1066, 1168); g.lineTo(1070, 1144); g.lineTo(1122, 1144); g.lineTo(1126, 1168); g.bezierCurveTo(1192, 1190, 1192, 1300, 1140, 1330); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,220,170,0.3)'; g.beginPath(); g.ellipse(1050, 1240, 14, 46, 0.1, 0, 7); g.fill();
  saksi(g, 60, 1326, 0.9, ['#d8604c', '#f0a08a']); saksi(g, 166, 1334, 0.74, ['#f4ead0', '#e8c46a']); saksi(g, 716, 1322, 0.7, ['#e79a88', '#d8604c']);
}
function asma(ctx, t) {                      // üstte asma çardağı (hafif salınır)
  const c = onbellek('asma', 1500, 620, g => { g.strokeStyle = '#6e4d33'; g.lineCap = 'round'; for (const [a, b, d, e, w] of [[0, 90, 1500, 60, 24], [0, 230, 1500, 190, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } const r = rastgele(31); for (let i = 0; i < 24; i++) yaprakKumesi(g, r() * 1500, 40 + r() * 200, 90 + r() * 60, 50 + r() * 40, 62, r, 24, ['#505a2a', '#646f34', '#818643', '#9f9750', '#bfa758']); for (let i = 0; i < 9; i++) { const x = 60 + i * 165 + r() * 50, y = 250 + r() * 90; for (let k = 0; k < 22; k++) { const v = k / 22; g.fillStyle = ['#6d4a66', '#836083', '#5a3a56'][k % 3]; g.beginPath(); g.arc(x + (r() - 0.5) * 54 * (1 - v), y + v * 84, 10, 0, 7); g.fill(); } } });
  ctx.save(); ctx.translate(540, -90); ctx.rotate(Math.sin(t * 0.6) * 0.006); ctx.filter = 'blur(2px)'; ctx.drawImage(c, -750, -30); ctx.restore();
}
function avlu(ctx, t, o = {}) { const ad = 'avlu' + (o.bahar ? 'B' : ''); ctx.drawImage(onbellek(ad, 1720, 2350, g => { g.translate(320, 200); avluSabit(g, o.bahar); }), -320, -200); if (o.asma !== 0) asma(ctx, t); }
const avluBulanik = (ctx, t, px, hx = 640, hy = 1000, z = 1.5, bahar = 0) => bulanikSahne(ctx, `avlu${bahar}_${px}_${hx}_${z}`, g => avluSabit(g, bahar), px, hx, hy, z, t);

// ---------------------------------------------------------------- 2) cami avlusu (genel bir selatin camisi)
function camiAvlu(ctx, t) {
  ctx.drawImage(onbellek('cami_avlu', 1720, 2350, g => { g.translate(320, 200);
    g.fillStyle = gradD(g, -200, 1000, [[0, '#a4b7ae'], [0.5, '#dccfaa'], [1, '#f4d9a2']]); g.fillRect(-320, -200, 1720, 1400); hale(g, 260, 420, 640, '#fff2c8', 0.8); bulut(g, 250, 260, 0.9, 0.75, 7); bulut(g, 900, 160, 0.8, 0.6, 3);
    cami(g, 540, 800, 250, '#b79b72', 2); g.globalCompositeOperation = 'source-over'; g.save(); g.globalAlpha = 0.5; cami(g, 556, 800, 246, '#cdb286', 2); g.restore();
    // revak: sütunlar, sivri kemerler, küçük kubbeler
    const y0 = 1080, ks = 216; g.strokeStyle = 'rgba(74,52,34,0.6)'; g.lineWidth = 5; g.lineJoin = 'round';
    for (let i = -3; i < 6; i++) { const x = 540 + (i - 1) * ks; g.fillStyle = gradD(g, 640, 760, [[0, '#a99a7c'], [1, '#8b7c62']]); g.beginPath(); g.ellipse(x, 752, 98, 74, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#caa64e'; g.fillRect(x - 3, 652, 6, 28); g.beginPath(); g.arc(x, 650, 7, 0, 7); g.fill(); }
    g.fillStyle = gradD(g, 748, y0, [[0, '#e6d8b6'], [1, '#d3c199']]); g.beginPath(); g.rect(-320, 748, 1720, y0 - 748); g.fill(); g.stroke(); g.fillStyle = '#c7b388'; g.fillRect(-320, 748, 1720, 16); g.fillRect(-320, 782, 1720, 6);
    for (let i = -4; i < 6; i++) { const x = 540 + (i - 0.5) * ks - ks / 2; g.fillStyle = gradD(g, 830, y0, [[0, '#7f6a4c'], [1, '#a89069']]); g.beginPath(); g.moveTo(x - 82, y0); g.lineTo(x - 82, 920); g.quadraticCurveTo(x - 74, 850, x, 820); g.quadraticCurveTo(x + 74, 850, x + 82, 920); g.lineTo(x + 82, y0); g.closePath(); g.fill(); g.stroke();
      for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; g.strokeStyle = k % 2 ? '#a9604a' : '#efe3c6'; g.lineWidth = 17; g.beginPath(); g.moveTo(x + Math.cos(a) * 84, 922 + Math.sin(a) * 100); g.lineTo(x + Math.cos(a) * 101, 922 + Math.sin(a) * 118); g.stroke(); } g.strokeStyle = 'rgba(74,52,34,0.6)'; g.lineWidth = 5;
      g.fillStyle = '#5c4731'; g.beginPath(); g.roundRect(x - 34, 960, 68, 120, [34, 34, 0, 0]); g.fill(); g.fillStyle = 'rgba(255,214,130,0.5)'; g.beginPath(); g.roundRect(x - 20, 978, 40, 60, [20, 20, 0, 0]); g.fill(); }
    for (let i = -4; i < 7; i++) { const x = 540 + (i - 0.5) * ks; g.fillStyle = '#e9dcbd'; g.beginPath(); g.rect(x - 15, 926, 30, y0 - 926); g.fill(); g.stroke(); g.fillStyle = '#d8c69c'; g.beginPath(); g.rect(x - 24, 908, 48, 20); g.fill(); g.stroke(); g.beginPath(); g.rect(x - 22, y0 - 18, 44, 20); g.fill(); g.stroke(); }
    // mermer döşeme
    g.fillStyle = '#d6c69f'; g.fillRect(-320, y0, 1720, 1100); g.strokeStyle = 'rgba(110,86,56,0.32)'; g.lineWidth = 3; for (let k = 0; k < 13; k++) { const y = y0 + 8 + k * k * 6.4 + k * 14; g.beginPath(); g.moveTo(-320, y); g.lineTo(1400, y); g.stroke(); } for (let k = -14; k <= 14; k++) { g.beginPath(); g.moveTo(540 + k * 90, y0); g.lineTo(540 + k * 330, 2150); g.stroke(); }
    const r = rastgele(23); g.filter = 'blur(12px)'; for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(96,74,46,0.16)' : 'rgba(255,242,206,0.34)'; g.beginPath(); g.ellipse(-300 + r() * 1700, y0 + 20 + r() * 1000, 60 + r() * 110, 10 + r() * 22, 0, 0, 7); g.fill(); } g.filter = 'none';
    cinarGovde(g, -120, 1230, 0.92); cinarTac(g, -120, 1230, 0.98, 19); }), -320, -200);
}

// ---------------------------------------------------------------- 3) eski Medine: hurmalıklar ve kerpiç evler (n: 0 akşam, 1 şafak-sabah)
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

// ---------------------------------------------------------------- 4) kerpiç oda: hasır, küçük pencere, nur
function kerpicDuvar(g, x0, y0, w, h, r, ust, alt) { g.fillStyle = gradD(g, y0, y0 + h, [[0, ust], [1, alt]]); g.fillRect(x0, y0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,36,0.07)' : 'rgba(255,236,196,0.10)'; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 20 + r() * 80, 8 + r() * 24, (r() - 0.5) * 0.5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(96,66,40,0.28)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { let x = x0 + r() * w, y = y0 + r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }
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
// nur: hiçbir suret çizilmez; yalnız yumuşak, ağır ağır dönen ışık
function nur(ctx, x, y, r, a, t, renk = '#fff3c8') {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r * 1.5, '#ffe3a0', 0.55 * a); hale(ctx, x, y, r * 0.8, renk, 0.95 * a); hale(ctx, x, y, r * 0.34, '#ffffff', 0.9 * a);
  ctx.translate(x, y); for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2 + t * 0.05, g = 0.05 + 0.035 * Math.sin(i * 2.3), L = r * (1.5 + 0.4 * Math.sin(i * 1.7 + t * 0.5)), gr = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, L); gr.addColorStop(0, rgba(renk, 0.34 * a)); gr.addColorStop(1, rgba(renk, 0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q - g) * L, Math.sin(q - g) * L); ctx.lineTo(Math.cos(q + g) * L, Math.sin(q + g) * L); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// ---------------------------------------------------------------- 6) tezhipli murakka sayfası: iki kemerli pencere (sol: rahmet, sağ: isyan)
const PEN = { L: [92, 560, 416, 790], R: [572, 560, 416, 790] };       // x, y, w, h
function kemerYol(g, [x, y, w, h], ic = 0) { const a = x + ic, b = x + w - ic, ust = y + ic, alt = y + h - ic, m = x + w / 2, om = ust + w * 0.52; g.beginPath(); g.moveTo(a, alt); g.lineTo(a, om); g.bezierCurveTo(a, ust + w * 0.2, m - w * 0.2, ust + w * 0.14, m, ust); g.bezierCurveTo(m + w * 0.2, ust + w * 0.14, b, ust + w * 0.2, b, om); g.lineTo(b, alt); g.closePath(); }
function hatayi(g, x, y, s, r1, r2) { g.save(); g.translate(x, y); g.scale(s, s); for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * Math.PI / 3); g.fillStyle = r1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-9, -8, -8, -20, 0, -25); g.bezierCurveTo(8, -20, 9, -8, 0, 0); g.fill(); g.fillStyle = r2; g.beginPath(); g.ellipse(0, -14, 2.6, 7, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f3dc9a'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.restore(); }
function kivrim(g, x, y, s, a, yon = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * yon); g.strokeStyle = '#c39a42'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(20, -26, 52, -26, 60, -4); g.bezierCurveTo(64, 12, 44, 18, 40, 4); g.stroke(); g.fillStyle = '#3f9c98'; for (const [px, py, q] of [[18, -17, -0.7], [38, -24, 0.2], [58, -14, 1.2]]) { g.save(); g.translate(px, py); g.rotate(q); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -9, 0, -17); g.quadraticCurveTo(7, -8, 0, 0); g.fill(); g.restore(); } g.fillStyle = '#b8543e'; g.beginPath(); g.arc(40, 4, 4.5, 0, 7); g.fill(); g.restore(); }
function murakkaSabit(g) {
  g.fillStyle = '#b99a68'; g.fillRect(-400, -700, 1900, 3300); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(KAGIT, -400, -700, 1900, 3300); g.restore();
  g.save(); g.shadowColor = 'rgba(60,34,14,0.5)'; g.shadowBlur = 40; g.fillStyle = '#f1e2bd'; g.fillRect(18, 130, 1044, 1540); g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; g.drawImage(KAGIT, 18, 130, 1044, 1540); g.restore();
  const cer = (i, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(18 + i, 130 + i, 1044 - 2 * i, 1540 - 2 * i); }; cer(14, 5, '#b98e3a'); cer(38, 34, '#2f4b7a'); cer(18, 3, '#7a4a26'); cer(58, 4, '#d9b45c'); cer(66, 3, '#b8543e');
  // lacivert şeritte altın yapraklar ve küçük çiçekler
  const dal = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#d9b45c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-17, -14, 0, 0); g.quadraticCurveTo(17, 14, 34, 0); g.stroke(); g.fillStyle = '#e8c873'; g.beginPath(); g.ellipse(-17, 5, 7, 3.4, 0.5, 0, 7); g.ellipse(17, -5, 7, 3.4, 0.5, 0, 7); g.fill(); g.fillStyle = '#f2ead0'; for (let k = 0; k < 5; k++) { const q = k * 1.257; g.beginPath(); g.arc(Math.cos(q) * 6, Math.sin(q) * 6, 4, 0, 7); g.fill(); } g.fillStyle = '#c9543e'; g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); g.restore(); };
  for (let x = 90; x < 1010; x += 69) { dal(x, 168, 0); dal(x, 1632, 0); } for (let y = 210; y < 1620; y += 69.5) { dal(56, y, Math.PI / 2); dal(1024, y, Math.PI / 2); }
  // üstte şemse (salbekli madalyon)
  g.save(); g.translate(540, 348); const sem = (rx, ry) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, d = 1 + 0.045 * Math.cos(a * 16), X = Math.cos(a) * rx * d * (1 - 0.1 * Math.abs(Math.sin(a * 2))), Y = Math.sin(a) * ry * d; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }; sem(172, 136); g.fillStyle = '#c39a42'; g.fill(); sem(162, 127); g.fillStyle = '#2f4b7a'; g.fill(); sem(120, 92); g.fillStyle = '#ecd9a6'; g.fill(); g.strokeStyle = '#b8543e'; g.lineWidth = 4; g.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; hatayi(g, Math.cos(a) * 139, Math.sin(a) * 108, 0.62, k % 2 ? '#e7c46c' : '#6fc3bd', '#fbf2d6'); } for (const s of [-1, 1]) { g.fillStyle = '#c39a42'; g.beginPath(); g.moveTo(s * 176, 0); g.quadraticCurveTo(s * 214, -30, s * 252, 0); g.quadraticCurveTo(s * 214, 30, s * 176, 0); g.fill(); hatayi(g, s * 213, 0, 0.7, '#2f4b7a', '#ecd9a6'); } g.restore();
  for (const s of [-1, 1]) { for (const [x, y, k, a, yy] of [[300, 300, 1.35, 0.2, 1], [300, 400, 1.35, -0.25, -1], [390, 262, 1.0, 0.5, 1], [390, 440, 1.0, -0.5, -1]]) { g.save(); g.translate(540, 0); g.scale(s, 1); kivrim(g, x - 24, y, k, a, yy); g.restore(); } }
  // kemerli pencerelerin çerçeveleri
  for (const [p, c] of [[PEN.L, '#3f9c98'], [PEN.R, '#7c3f46']]) { kemerYol(g, p, -22); g.fillStyle = '#c39a42'; g.fill(); kemerYol(g, p, -16); g.fillStyle = c; g.fill(); kemerYol(g, p, -4); g.fillStyle = '#e8cc82'; g.fill(); g.strokeStyle = '#6d451f'; g.lineWidth = 3; g.stroke(); const [x, y, w] = p; for (const s of [-1, 1]) { hatayi(g, x + w / 2 + s * w * 0.4, y + 44, 1.15, c, '#f1e2bd'); hatayi(g, x + w / 2 + s * w * 0.26, y + 2, 0.72, '#b8543e', '#f1e2bd'); } }
  // alt kitabeler
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [p, m, c] of [[PEN.L, 'Rahmet', '#2b7f7d'], [PEN.R, 'İsyan', '#7c3f46']]) { const x = p[0] + p[2] / 2, y = 1436; g.fillStyle = '#c39a42'; g.beginPath(); g.moveTo(x - 186, y); g.quadraticCurveTo(x - 164, y - 44, x - 120, y - 44); g.lineTo(x + 120, y - 44); g.quadraticCurveTo(x + 164, y - 44, x + 186, y); g.quadraticCurveTo(x + 164, y + 44, x + 120, y + 44); g.lineTo(x - 120, y + 44); g.quadraticCurveTo(x - 164, y + 44, x - 186, y); g.fill(); g.fillStyle = '#f6e9c6'; g.beginPath(); g.moveTo(x - 172, y); g.quadraticCurveTo(x - 152, y - 35, x - 116, y - 35); g.lineTo(x + 116, y - 35); g.quadraticCurveTo(x + 152, y - 35, x + 172, y); g.quadraticCurveTo(x + 152, y + 35, x + 116, y + 35); g.lineTo(x - 116, y + 35); g.quadraticCurveTo(x - 152, y + 35, x - 172, y); g.fill(); g.font = `800 56px ${YAZI_TIPI}`; g.fillStyle = c; g.fillText(m, x, y + 2); hatayi(g, x - 142, y, 0.6, c, '#f1e2bd'); hatayi(g, x + 142, y, 0.6, c, '#f1e2bd'); }
  for (let x = 130; x < 980; x += 82) kivrim(g, x, 1560, 0.95, 0, (Math.round(x / 82) % 2) ? 1 : -1);
}
function murakka(ctx) { ctx.drawImage(onbellek('murakka', 1900 * 1.7, 2500 * 1.7, g => { g.scale(1.7, 1.7); g.translate(400, 300); murakkaSabit(g); }), -400, -300, 1900, 2500); }
// pencerelerin içi: minyatür bahçe (sol) ve fırtına (sağ; f: 1 fırtına, 0 dinmiş)
function rahmetBahce(ctx, t, ac) {
  ctx.drawImage(onbellek('rahmet_bg', 1000, 1900, g => { g.scale(2.2, 2.2); g.translate(-PEN.L[0] + 20, -PEN.L[1] + 20); g.fillStyle = gradD(g, 560, 1120, [[0, '#7fb2b4'], [0.55, '#e9dcae'], [1, '#f6d79c']]); g.fillRect(60, 540, 480, 640); hale(g, 210, 860, 260, '#fff4cc', 1); bulut(g, 380, 760, 0.3, 0.9, 2); bulut(g, 180, 700, 0.26, 0.8, 4);
    g.fillStyle = '#c9b97e'; g.beginPath(); g.moveTo(60, 1080); g.quadraticCurveTo(190, 980, 330, 1040); g.quadraticCurveTo(440, 1000, 540, 1050); g.lineTo(540, 1400); g.lineTo(60, 1400); g.fill(); for (const [x, h] of [[120, 170], [158, 130], [462, 190], [500, 150]]) selvi(g, x, 1090, h, '#6f7a48', 'rgba(210,200,130,0.4)');
    g.fillStyle = gradD(g, 1070, 1360, [[0, '#a7ad66'], [1, '#6f7f45']]); g.beginPath(); g.moveTo(60, 1120); g.quadraticCurveTo(300, 1070, 540, 1124); g.lineTo(540, 1400); g.lineTo(60, 1400); g.fill(); const r = rastgele(9); for (let i = 0; i < 260; i++) { const x = 70 + r() * 460, y = 1120 + r() * 240; g.strokeStyle = ['#5f713a', '#87964c', '#a4ab5e'][i % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 9 - r() * 9); g.stroke(); } for (let i = 0; i < 46; i++) { g.fillStyle = ['#f6efe0', '#e59a86', '#efc968'][i % 3]; g.beginPath(); g.arc(70 + r() * 460, 1130 + r() * 220, 3 + r() * 2.4, 0, 7); g.fill(); } }), PEN.L[0] - 20, PEN.L[1] - 20, 1000 / 2.2, 1900 / 2.2);
}
function isyanFirtina(ctx, t, f) {
  const ciz = (ad, c) => onbellek('isyan' + ad, 1000, 1900, g => { g.scale(2.2, 2.2); g.translate(-PEN.R[0] + 20, -PEN.R[1] + 20); g.fillStyle = gradD(g, 560, 1120, c.gok); g.fillRect(540, 540, 480, 640); const r = rastgele(12); g.filter = 'blur(9px)'; for (let i = 0; i < 40; i++) { g.fillStyle = c.bul[i % 3]; g.beginPath(); g.ellipse(560 + r() * 440, 580 + r() * 250, 60 + r() * 60, 22 + r() * 24, 0, 0, 7); g.fill(); } g.filter = 'none';
    g.fillStyle = c.dag; g.beginPath(); g.moveTo(540, 1090); g.lineTo(640, 990); g.lineTo(720, 1050); g.lineTo(860, 960); g.lineTo(1020, 1080); g.lineTo(1020, 1400); g.lineTo(540, 1400); g.fill(); g.fillStyle = gradD(g, 1080, 1360, c.yer); g.beginPath(); g.moveTo(540, 1120); g.quadraticCurveTo(780, 1080, 1020, 1124); g.lineTo(1020, 1400); g.lineTo(540, 1400); g.fill();
    g.strokeStyle = c.agac; g.lineCap = 'round'; for (const [a, b, d, e, m, n, w] of [[930, 1160, 915, 1000, 880, 880, 17], [905, 1000, 860, 930, 800, 900, 9], [890, 930, 900, 860, 860, 800, 8], [900, 960, 950, 900, 940, 850, 7], [838, 916, 810, 880, 780, 872, 4], [872, 850, 850, 800, 812, 790, 4]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(d, e, m, n); g.stroke(); } });
  const A = ciz('A', { gok: [[0, '#33303f'], [0.6, '#5f5260'], [1, '#8f6f68']], bul: ['rgba(34,30,44,0.75)', 'rgba(74,64,80,0.7)', 'rgba(54,46,62,0.7)'], dag: '#4c4250', yer: [[0, '#6e5c54'], [1, '#463a3c']], agac: '#2f2428' }), B = ciz('B', { gok: [[0, '#8fb0b2'], [0.6, '#e6d7ac'], [1, '#f3d199']], bul: ['rgba(255,246,226,0.55)', 'rgba(240,220,184,0.5)', 'rgba(255,250,236,0.5)'], dag: '#c2ab7c', yer: [[0, '#b7a468'], [1, '#857a48']], agac: '#6b4f36' });
  const [x, y, w, h] = [PEN.R[0] - 20, PEN.R[1] - 20, 1000 / 2.2, 1900 / 2.2]; ctx.drawImage(B, x, y, w, h); ctx.save(); ctx.globalAlpha = f; ctx.drawImage(A, x, y, w, h); if (f > 0.05) { const r = rastgele(3); ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const X = 560 + ((r() * 460 + t * 90) % 460), Y = 560 + ((r() * 800 + t * (520 + r() * 200)) % 800), L = 16 + r() * 18; ctx.strokeStyle = `rgba(196,204,222,${0.16 + r() * 0.2})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - L * 0.2, Y + L); ctx.stroke(); } } ctx.restore();
}

// ---------------------------------------------------------------- 7) mahşer meydanı: uçsuz bucaksız düzlük, bekleyen insanlar, yukarıdan ışık
function minikInsan(g, x, y, s, r) {           // uzaktaki insan (arkadan): sade örtüler
  const k = ['#e6dabf', '#d9c9a4', '#cfbd95', '#efe5cd', '#c7b48c', '#ddd0b0'][Math.floor(r() * 6)], b = ['#3a281c', '#5a4030', '#e9dfc8', '#8b7a62', '#2a1c14', '#efe6d2'][Math.floor(r() * 6)], w = s * (0.34 + r() * 0.07), h = s * (0.9 + r() * 0.2);
  g.fillStyle = 'rgba(96,70,44,0.22)'; g.beginPath(); g.ellipse(x, y, w * 1.25, w * 0.26, 0, 0, 7); g.fill(); g.fillStyle = k; g.beginPath(); g.moveTo(x - w * 0.9, y); g.bezierCurveTo(x - w * 1.0, y - h * 0.6, x - w * 0.86, y - h * 0.74, x, y - h * 0.76); g.bezierCurveTo(x + w * 0.86, y - h * 0.74, x + w * 1.0, y - h * 0.6, x + w * 0.9, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(90,64,40,0.20)'; g.fillRect(x + w * 0.2, y - h * 0.66, w * 0.6, h * 0.66); g.strokeStyle = 'rgba(96,70,46,0.55)'; g.lineWidth = Math.max(1, s * 0.022); g.stroke();
  g.fillStyle = b; g.beginPath(); g.arc(x, y - h * 0.93, s * 0.2, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,246,214,0.75)'; g.lineWidth = s * 0.035; g.beginPath(); g.arc(x, y - h * 0.93, s * 0.19, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
}
function insanSeridi(ad, n, s0, s1, tohum, pus) { return onbellek('serit' + ad, 2400, 420, g => { const r = rastgele(tohum), L = []; for (let i = 0; i < n; i++) { const v = Math.sqrt(r()); L.push([r() * 2400, 120 + v * 290, s0 + (s1 - s0) * v]); } L.sort((a, b) => a[1] - b[1]); for (const [x, y, s] of L) minikInsan(g, x, y, s, r); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 60, 410, [[0, `rgba(253,238,204,${pus})`], [1, `rgba(253,238,204,${pus * 0.25})`]]); g.fillRect(0, 0, 2400, 420); }); }
function mahserGok(ctx, t, ix = 540, iy = 260) {
  ctx.fillStyle = gradD(ctx, -200, 1120, [[0, '#f3dca6'], [0.35, '#f9e7bd'], [0.8, '#fbeccb'], [1, '#f6dcae']]); ctx.fillRect(-400, -1500, 1900, 2700); ctx.fillStyle = '#f3dca6'; ctx.fillRect(-400, -1500, 1900, 1302);
  for (const [x, y, s, a, q] of [[180, 620, 1.1, 0.75, 1], [920, 560, 1.15, 0.7, 2], [560, 800, 0.95, 0.6, 3], [60, 340, 1.0, 0.6, 4], [1040, 250, 1.0, 0.55, 5]]) bulut(ctx, x + t * 3, y, s, a, q, '#fffaf0', '#eccf98');
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, ix, iy, 900, '#fff6d8', 0.95); ctx.translate(ix, iy - 260); for (let i = 0; i < 11; i++) { const q = Math.PI / 2 + (i - 5) * 0.2 + 0.02 * Math.sin(t * 0.4 + i), g = 0.035 + 0.02 * Math.sin(i * 2.1), L = 1700, gr = ctx.createRadialGradient(0, 0, 60, 0, 0, L); gr.addColorStop(0, `rgba(255,248,220,${0.34 + 0.1 * Math.sin(t * 0.5 + i * 1.9)})`); gr.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q - g) * L, Math.sin(q - g) * L); ctx.lineTo(Math.cos(q + g) * L, Math.sin(q + g) * L); ctx.closePath(); ctx.fill(); } ctx.restore();
}
function mahserYer(ctx, kay) {
  ctx.drawImage(onbellek('mahser_yer', 3000, 1100, g => { g.fillStyle = gradD(g, 0, 1000, [[0, '#f0d8a6'], [0.2, '#e2c48e'], [1, '#bd9862']]); g.fillRect(0, 0, 3000, 1100); const r = rastgele(83); g.lineCap = 'round'; for (let i = 0; i < 230; i++) { let y = 20 + Math.pow(r(), 1.5) * 1050, x = r() * 3000; const s = 0.3 + y / 520; g.strokeStyle = 'rgba(120,84,46,0.30)'; g.lineWidth = 1.6 + 2.6 * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 190 * s; y += (r() - 0.3) * 34 * s; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 700; i++) { const y = r() * 1080, s = 0.4 + y / 440; g.fillStyle = r() < 0.5 ? 'rgba(130,92,52,0.14)' : 'rgba(255,246,216,0.30)'; g.beginPath(); g.ellipse(r() * 3000, y, (10 + r() * 34) * s, (2 + r() * 3) * s, 0, 0, 7); g.fill(); } }), -900 - kay, 1090);
}
function mahser(ctx, t, kay = 0, o = {}) {
  mahserGok(ctx, t, o.ix, o.iy); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#e9cf9c'; ctx.beginPath(); ctx.moveTo(-400, 1110); ctx.quadraticCurveTo(200, 1060, 640, 1090); ctx.quadraticCurveTo(1100, 1056, 1500, 1108); ctx.lineTo(1500, 1140); ctx.lineTo(-400, 1140); ctx.fill(); ctx.restore(); mahserYer(ctx, kay);
  ctx.drawImage(insanSeridi('uzak', 900, 14, 40, 5, 0.75), -650 - kay * 0.35, 1010, 2400, 230); if (o.orta !== 0) ctx.drawImage(insanSeridi('orta', 260, 58, 112, 9, 0.42), -650 - kay * 0.7, 1046);
}
const mahserBulanik = (ctx, t, px, hx, z) => bulanikSahne(ctx, `mahser_${px}_${hx}`, g => mahser(g, 0, 0), px, hx, 1060, z, t, '#fff6d8', 12);

// ---------------------------------------------------------------- 8) havz: turkuaz, ışıklı su; kenarında yıldızlar kadar kadeh
function cicekAgaci(g, x, y, s, tohum, ren) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#8d6b4c'; g.lineCap = 'round'; for (const [a, b, c, d, e, f, w] of [[0, 0, -14, -150, 6, -290, 34], [0, -200, -60, -300, -130, -350, 18], [4, -230, 60, -320, 140, -370, 16], [0, -280, 0, -360, -20, -430, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); } const r = rastgele(tohum); for (const [cx, cy, a, b] of [[-130, -380, 130, 96], [120, -400, 140, 100], [0, -480, 160, 110], [-30, -350, 110, 70]]) { g.fillStyle = rgba(ren[0], 0.85); g.beginPath(); g.ellipse(cx, cy, a * 0.86, b * 0.84, 0, 0, 7); g.fill(); for (let i = 0; i < 230; i++) { const q = r() * 6.28, d = Math.sqrt(r()); g.fillStyle = ren[Math.floor(r() * ren.length)]; g.beginPath(); g.arc(cx + Math.cos(q) * d * a, cy + Math.sin(q) * d * b, 7 + r() * 10, 0, 7); g.fill(); } } g.restore(); }
function kadeh(g, x, y, s, su = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = 'rgba(70,86,100,0.75)'; g.lineWidth = 3.4; const gr = g.createLinearGradient(-26, 0, 26, 0); gr.addColorStop(0, '#fbfdff'); gr.addColorStop(0.45, '#cfdde4'); gr.addColorStop(1, '#8fa5b3'); g.fillStyle = gr; g.beginPath(); g.moveTo(-28, -30); g.bezierCurveTo(-28, 2, -14, 12, -6, 14); g.lineTo(-13, 24); g.lineTo(13, 24); g.lineTo(6, 14); g.bezierCurveTo(14, 12, 28, 2, 28, -30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = su ? '#56cdd0' : '#e9f2f4'; g.beginPath(); g.ellipse(0, -30, 28, 7.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(-14, -14, 4, 10, 0.2, 0, 7); g.fill(); g.restore(); }
function havzArka(ctx, t) {
  ctx.fillStyle = gradD(ctx, -100, 1100, [[0, '#9fd0cf'], [0.4, '#e6ecd0'], [0.8, '#fdf0cc'], [1, '#fdeabf']]); ctx.fillRect(-400, -900, 1900, 2100); ctx.fillStyle = '#9fd0cf'; ctx.fillRect(-400, -900, 1900, 802);
  for (const [x, y, s, a, q] of [[150, 420, 1.0, 0.9, 1], [930, 340, 1.05, 0.85, 2], [560, 200, 0.8, 0.7, 3]]) bulut(ctx, x + t * 4, y, s, a, q, '#ffffff', '#f3dcb4');
  ctx.drawImage(onbellek('havz_arka', 1900, 900, g => { g.fillStyle = '#d8dfb4'; g.beginPath(); g.moveTo(0, 560); g.quadraticCurveTo(420, 430, 950, 520); g.quadraticCurveTo(1450, 420, 1900, 550); g.lineTo(1900, 900); g.lineTo(0, 900); g.fill(); for (let i = 0; i < 17; i++) selvi(g, 40 + i * 112, 610, 120 + (i % 4) * 34, i % 2 ? '#a9ba84' : '#b9c694'); g.fillStyle = gradD(g, 560, 860, [[0, '#c9d591'], [1, '#a3bb6c']]); g.beginPath(); g.moveTo(0, 640); g.quadraticCurveTo(480, 560, 950, 610); g.quadraticCurveTo(1420, 560, 1900, 640); g.lineTo(1900, 900); g.lineTo(0, 900); g.fill();
    for (const [x, y, s, q, p] of [[190, 720, 0.94, 3, 0], [500, 680, 0.62, 5, 1], [1330, 676, 0.62, 7, 0], [1660, 716, 0.98, 9, 1], [760, 660, 0.44, 11, 0], [1120, 660, 0.46, 13, 1]]) cicekAgaci(g, x, y, s, q, p ? ['#fffaf4', '#fdeee2', '#f7ded0'] : ['#ffe9e4', '#f9cfca', '#fff6f2']); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gradD(g, 250, 760, [[0, 'rgba(255,248,220,0.42)'], [1, 'rgba(255,248,220,0.10)']]); g.fillRect(0, 0, 1900, 900); }), -410, 420);
}
function havzSu(ctx, t) {
  ctx.drawImage(onbellek('havz_kenar', 1900, 1000, g => { g.translate(410, 0); g.fillStyle = gradD(g, 60, 900, [[0, '#b7cb7e'], [1, '#86a358']]); g.fillRect(-410, 60, 1900, 960); const r = rastgele(41); for (let i = 0; i < 900; i++) { const y = 70 + r() * 900, s = 0.5 + y / 600, x = -410 + r() * 1900; g.strokeStyle = ['#8aa657', '#a9c070', '#c4d389'][i % 3]; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y - 16 * s); g.stroke(); } for (let i = 0; i < 150; i++) { const y = 90 + r() * 860; g.fillStyle = ['#fffdf6', '#f9cfca', '#f6dd8c'][i % 3]; g.beginPath(); g.arc(-410 + r() * 1900, y, 4 + y / 170, 0, 7); g.fill(); }
    // mermer bilezik
    g.fillStyle = 'rgba(70,90,50,0.35)'; g.beginPath(); g.ellipse(540, 322, 668, 236, 0, 0, 7); g.fill(); g.fillStyle = gradD(g, 80, 560, [[0, '#fffaf0'], [1, '#d9c9a6']]); g.beginPath(); g.ellipse(540, 296, 650, 226, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,100,70,0.6)'; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(214,176,92,0.85)'; g.lineWidth = 6; g.beginPath(); g.ellipse(540, 288, 622, 208, 0, 0, 7); g.stroke();
    const su = g.createRadialGradient(540, 210, 40, 540, 290, 600); su.addColorStop(0, '#e6fffa'); su.addColorStop(0.35, '#8be3df'); su.addColorStop(0.75, '#3dbcc0'); su.addColorStop(1, '#2496a2'); g.fillStyle = su; g.beginPath(); g.ellipse(540, 286, 590, 188, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,100,112,0.55)'; g.lineWidth = 5; g.stroke(); }), -410, 1000);
  ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1286, 588, 186, 0, 0, 7); ctx.clip(); const r = rastgele(18); ctx.lineCap = 'round'; for (let i = 0; i < 90; i++) { const v = r(), y = 1110 + v * 350, x = -30 + r() * 1140, a = 0.7 * Math.max(0, Math.sin(t * (0.8 + r()) + r() * 6.28)), L = (14 + r() * 34) * (0.6 + v); ctx.strokeStyle = `rgba(240,255,252,${a})`; ctx.lineWidth = 2 + 3 * v; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.quadraticCurveTo(x, y - 4, x + L, y); ctx.stroke(); }
  for (let k = 0; k < 3; k++) { const u = (t * 0.22 + k / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.45 * (1 - u)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(540, 1270, 60 + 460 * u, 18 + 140 * u, 0, 0, 7); ctx.stroke(); } ctx.restore();
}
function havz(ctx, t) { havzArka(ctx, t); havzSu(ctx, t); }
const havzBulanik = (ctx, t, px, hx, z, hy = 1000) => bulanikSahne(ctx, `havz_${px}_${hx}_${hy}`, g => havz(g, 0), px, hx, hy, z, t, '#ffffff', 16);

// ---------------------------------------------------------------- ön planda bulanık çiçek ve yapraklar (alan derinliği)
function onCicek(ctx, t, tip) {
  const c = onbellek('on_cicek_' + tip, 1500, 760, g => { const r = rastgele(tip === 'havz' ? 71 : 43), yap = tip === 'havz' ? ['#7f9c50', '#96b364', '#6f8c45'] : ['#6d6a3a', '#827c46', '#5b5930'], cic = tip === 'havz' ? ['#fffdf6', '#f9cfca', '#ffe9e4', '#f6dd8c'] : ['#e9b9a2', '#f3dcc0', '#d99a80', '#f0d9b8']; g.filter = 'blur(9px)';
    for (let i = 0; i < 190; i++) { const x = r() * 1500, b = 200 + 70 * Math.sin(x / 130) + 44 * Math.sin(x / 61 + 1), y = b + r() * 540, q = 24 + r() * 46; g.fillStyle = yap[i % 3]; g.beginPath(); g.ellipse(x, y, q * 0.55, q * 1.3, (r() - 0.5) * 1.6, 0, 7); g.fill(); }
    for (let i = 0; i < 34; i++) { const x = r() * 1500, b = 180 + 70 * Math.sin(x / 130) + 44 * Math.sin(x / 61 + 1), y = b + r() * 400, q = 17 + r() * 18; for (let k = 0; k < 5; k++) { g.fillStyle = cic[i % 4]; g.beginPath(); g.arc(x + Math.cos(k * 1.257) * q, y + Math.sin(k * 1.257) * q, q * 0.72, 0, 7); g.fill(); } g.fillStyle = '#e2aa4c'; g.beginPath(); g.arc(x, y, q * 0.5, 0, 7); g.fill(); } g.filter = 'none'; });
  ctx.drawImage(c, -210 + 12 * Math.sin(t * 0.7), 1392 + 6 * Math.sin(t * 0.9));
}
// akşam karanlığı: ışığın çevresi aydınlık, kenarlar koyu ve serin
function aksam(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r); g.addColorStop(0, '#fff6e0'); g.addColorStop(0.35, hexKar('#ffffff', '#d9b48c', a)); g.addColorStop(1, hexKar('#ffffff', '#5a4868', a)); ctx.fillStyle = g; ctx.fillRect(-900, -900, 3000, 4000); ctx.restore(); }
