// KAPIDAKİ ZİYARETÇİ — mekânlar: gece Medine, evin kapısı, kandilli oda, kapı (içeriden), ay ışığında ağaç.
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
// ---------------------------------------------------------------- ortak: hurma ağacı, kerpiç ev
function hurma(ctx, x, y, s, renk = '#3a5a46', govde = '#6a5040') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, -200, 6, -400); ctx.lineTo(22, -400); ctx.quadraticCurveTo(-8, -200, 14, 0); ctx.closePath(); boya(ctx, govde, KONTUR, 5);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI / 2 + (k - 3) * 0.48, L = 190 - Math.abs(k - 3) * 14;
    ctx.save(); ctx.translate(14, -400); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -34, L, 30); ctx.quadraticCurveTo(L * 0.5, 8, 0, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 4);
    ctx.restore();
  }
  ctx.restore();
}
function kerpicEv(ctx, x, zemin, w, h, renk, pencere, isik) {
  ctx.beginPath(); ctx.rect(x - w / 2, zemin - h, w, h); boya(ctx, renk, KONTUR, 5);
  ctx.fillStyle = rgba(KONTUR, 0.18); ctx.fillRect(x - w / 2, zemin - h, w, 14);
  for (const [px, py] of pencere) {
    ctx.beginPath(); ctx.rect(x + px - 18, zemin - h + py, 36, 46); boya(ctx, isik > 0.01 ? rgba('#ffcf7a', 0.25 + 0.65 * isik) : '#2a2a3a', KONTUR, 4);
  }
}
// ---------------------------------------------------------------- gece (veya şafak) Medine: düz damlı kerpiç evler, hurmalar, hilal; şafakta yeşil kubbe
const MDN = { zemin: 1400, kapiX: 540 };
function medineGece(ctx, t, safak = 0, kubbe = 0) {
  gokyuzu(ctx, 1250, safak, t, 7);
  hilal(ctx, 820, 260, 54, 1 - safak);
  const uzak = renkKar('#2e3462', '#c8a8a0', safak), yakin = renkKar('#4a4670', '#d8b48a', safak), duvar = renkKar('#5a5478', '#e2c49a', safak);
  ctx.fillStyle = uzak;
  for (const [x, w, h] of [[-120, 260, 300], [140, 220, 360], [360, 240, 280], [700, 260, 340], [960, 240, 300], [1180, 260, 360]]) ctx.fillRect(x - w / 2, MDN.zemin - 180 - h, w, h + 200);
  if (kubbe > 0.01) {
    ctx.save(); ctx.globalAlpha = kubbe;
    const kx = 380, ky = MDN.zemin - 470;
    ctx.beginPath(); ctx.rect(kx - 120, ky, 240, 200); boya(ctx, renkKar('#5a5478', '#e8d4b4', safak), KONTUR, 5);
    ctx.beginPath(); ctx.moveTo(kx - 110, ky); ctx.quadraticCurveTo(kx - 110, ky - 170, kx, ky - 190); ctx.quadraticCurveTo(kx + 110, ky - 170, kx + 110, ky); ctx.closePath(); boya(ctx, '#3e8a5a', KONTUR, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(kx - 40, ky - 110, 22, 50, 0.3, 0, Math.PI * 2); ctx.fill();
    tup(ctx, [[kx, ky - 190], [kx, ky - 250]], 8, '#c9a046'); hilal(ctx, kx + 4, ky - 268, 16, 1, '#e0b850');
    // minare
    ctx.beginPath(); ctx.rect(kx + 200, ky - 260, 50, 460); boya(ctx, renkKar('#5a5478', '#eadcc4', safak), KONTUR, 5);
    ctx.beginPath(); ctx.rect(kx + 186, ky - 200, 78, 22); boya(ctx, renkKar('#4a4670', '#d8c4a4', safak), KONTUR, 4);
    ctx.beginPath(); ctx.moveTo(kx + 196, ky - 260); ctx.lineTo(kx + 225, ky - 360); ctx.lineTo(kx + 254, ky - 260); ctx.closePath(); boya(ctx, '#3e8a5a', KONTUR, 5);
    ctx.restore();
  }
  const isik = 1 - safak;
  kerpicEv(ctx, 60, MDN.zemin, 300, 330, yakin, [[-70, 70], [60, 70]], isik * 0.8);
  kerpicEv(ctx, 1020, MDN.zemin, 320, 360, yakin, [[-80, 80], [70, 80]], isik * 0.6);
  hurma(ctx, 230, MDN.zemin, 1.0, renkKar('#2a3a4a', '#4a7a4a', safak), renkKar('#3a3444', '#7a5a40', safak));
  hurma(ctx, 880, MDN.zemin, 0.85, renkKar('#2a3a4a', '#4a7a4a', safak), renkKar('#3a3444', '#7a5a40', safak));
  // ortadaki ev (kapısı çalınan)
  kerpicEv(ctx, 540, MDN.zemin, 420, 420, duvar, [[120, 90]], isik);
  ctx.beginPath(); ctx.rect(480, MDN.zemin - 230, 120, 230); boya(ctx, renkKar('#4a3a3a', '#7a5236', safak), KONTUR, 5);
  daire(ctx, 580, MDN.zemin - 120, 8, '#c9a046', 3);
  ctx.fillStyle = renkKar('#3a3450', '#d8bc90', safak); ctx.fillRect(-700, MDN.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, MDN.zemin); ctx.lineTo(W + 700, MDN.zemin); boya(ctx, null, KONTUR, 5);
}
// ---------------------------------------------------------------- evin dışı, yakın: kerpiç duvar, ahşap kapı, ışıklı küçük pencere
const EVD = { zemin: 1560 };
function evKapisi(ctx, t, acik = 0, isik = 0) {
  gokyuzu(ctx, 700, 0, t, 11);
  hilal(ctx, 860, 180, 46, 1);
  ctx.beginPath(); ctx.rect(-700, 420, W + 1400, EVD.zemin - 420); boya(ctx, '#5a5478', KONTUR, 6);
  ctx.fillStyle = rgba(KONTUR, 0.15); for (const [x, y, w] of [[60, 600, 120], [760, 700, 160], [200, 1150, 140], [880, 1250, 100]]) { ctx.beginPath(); ctx.roundRect(x, y, w, 18, 9); ctx.fill(); }
  // pencere (kandil ışığı)
  ctx.beginPath(); ctx.roundRect(800, 760, 150, 180, [75, 75, 0, 0]); boya(ctx, '#ffcf7a', KONTUR, 6);
  const pg = ctx.createRadialGradient(875, 860, 10, 875, 860, 220); pg.addColorStop(0, 'rgba(255,207,122,0.35)'); pg.addColorStop(1, 'rgba(255,207,122,0)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(875, 860, 220, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(875, 760); ctx.lineTo(875, 940); ctx.stroke();
  // kapı boşluğu + kapı kanadı
  const x0 = 380, x1 = 700, y0 = 980, y1 = EVD.zemin;
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); boya(ctx, '#ffdc9a', KONTUR, 6);
  if (isik > 0.01) { const g = ctx.createRadialGradient(540, 1280, 20, 540, 1280, 420); g.addColorStop(0, `rgba(255,248,220,${0.6 * isik})`); g.addColorStop(1, 'rgba(255,248,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(540, 1280, 420, 0, Math.PI * 2); ctx.fill(); }
  const c = Math.cos(acik * 1.3), xe = x0 + (x1 - x0) * c;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, y0 - 20 * (1 - c)); ctx.lineTo(xe, y1 + 20 * (1 - c)); ctx.lineTo(x0, y1); ctx.closePath(); boya(ctx, '#6a4a34', KONTUR, 6);
  if (c > 0.3) { ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 4; for (let k = 1; k < 4; k++) { const xx = x0 + (xe - x0) * k / 4; ctx.beginPath(); ctx.moveTo(xx, y0 + 10); ctx.lineTo(xx, y1 - 10); ctx.stroke(); } daire(ctx, x0 + (xe - x0) * 0.85, 1270, 12, '#c9a046', 3); }
  ctx.beginPath(); ctx.rect(x0 - 30, y0 - 40, x1 - x0 + 60, 40); boya(ctx, '#7a5a44', KONTUR, 5);
  ctx.fillStyle = '#3a3450'; ctx.fillRect(-700, EVD.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, EVD.zemin); ctx.lineTo(W + 700, EVD.zemin); boya(ctx, null, KONTUR, 6);
  if (isik > 0.01) { ctx.fillStyle = `rgba(255,236,190,${0.3 * isik})`; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 160, y1 + 260); ctx.lineTo(x0 - 160, y1 + 260); ctx.closePath(); ctx.fill(); }
  hurma(ctx, 1080, EVD.zemin, 1.2, '#2a3a4a', '#3a3444');
}
// ---------------------------------------------------------------- oda içi: sıvalı duvar, nişte kandil, sağda perde (arkasında ılık ışık), hasır
const ODA = { zemin: 1480 };
function odaDuvar(ctx) {
  ctx.fillStyle = '#c8a87e'; ctx.fillRect(-700, -700, W + 1400, ODA.zemin + 700);
  ctx.fillStyle = 'rgba(255,240,210,0.12)'; for (const [x, y, w, h] of [[80, 260, 200, 120], [700, 520, 260, 140], [140, 980, 220, 110], [820, 1180, 180, 90]]) { ctx.beginPath(); ctx.ellipse(x, y, w, h, 0.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#7a5a40'; ctx.fillRect(-700, 120, W + 1400, 26);
  ctx.fillStyle = '#b89468'; ctx.fillRect(-700, ODA.zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.18); ctx.lineWidth = 4;
  for (let y = ODA.zemin + 50; y < ODA.zemin + 1200; y += 50) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, ODA.zemin); ctx.lineTo(W + 700, ODA.zemin); boya(ctx, null, KONTUR, 6);
}
function testi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -220); ctx.lineTo(30, -220); ctx.lineTo(24, -180); ctx.quadraticCurveTo(90, -150, 80, -70); ctx.quadraticCurveTo(70, 0, 0, 0); ctx.quadraticCurveTo(-70, 0, -80, -70); ctx.quadraticCurveTo(-90, -150, -24, -180); ctx.closePath(); boya(ctx, '#b0643e', KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-70, -110); ctx.quadraticCurveTo(0, -95, 70, -110); ctx.stroke();
  ctx.restore();
}
function odaIc(ctx, t, serit = 0) {
  odaDuvar(ctx);
  // niş + kandil
  ctx.beginPath(); ctx.roundRect(170, 640, 240, 300, [120, 120, 0, 0]); boya(ctx, '#a8875e', KONTUR, 6);
  kandil(ctx, 290, 900, 1.1, t);
  testi(ctx, 150, ODA.zemin + 40, 1.0);
  // perde: arkasında ılık ışık
  const g = ctx.createRadialGradient(860, 1000, 30, 860, 1000, 520); g.addColorStop(0, 'rgba(255,224,160,0.55)'); g.addColorStop(1, 'rgba(255,224,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(860, 1000, 520, 0, Math.PI * 2); ctx.fill();
  tup(ctx, [[540, 420], [1250, 420]], 14, '#7a5a40');
  for (let k = 0; k < 6; k++) {
    const x = 560 + k * 110, sal = Math.sin(t * 0.6 + k) * 6;
    ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x + 115, 430); ctx.quadraticCurveTo(x + 125 + sal, 950, x + 118 + sal, ODA.zemin + 20); ctx.lineTo(x - 4 + sal, ODA.zemin + 20); ctx.quadraticCurveTo(x + 6 + sal, 950, x, 430); ctx.closePath();
    ctx.fillStyle = k % 2 ? 'rgba(236,222,190,0.92)' : 'rgba(228,212,178,0.92)'; ctx.fill();
    ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(556, 430); ctx.lineTo(556, ODA.zemin + 20); ctx.stroke();
  if (serit > 0.01) {          // soldan, kapıdan gelen yumuşak ışık şeridi
    const lg = ctx.createLinearGradient(-200, 0, 900, 0); lg.addColorStop(0, `rgba(255,248,225,${0.55 * serit})`); lg.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(-300, ODA.zemin + 40); ctx.lineTo(-300, ODA.zemin + 260); ctx.lineTo(900, ODA.zemin + 140); ctx.lineTo(900, ODA.zemin + 60); ctx.closePath(); ctx.fill();
    const wg = ctx.createRadialGradient(-150, 1000, 20, -150, 1000, 600); wg.addColorStop(0, `rgba(255,248,225,${0.35 * serit})`); wg.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(-150, 1000, 600, 0, Math.PI * 2); ctx.fill();
  }
}
// ---------------------------------------------------------------- kapı (içeriden): kapanan/açılan kanat, altından ışık, eşikte bekleyen ışık (figür yok)
const KPI = { x0: 390, x1: 690, y0: 820, y1: 1480 };
function kapiIc(ctx, t, acik = 0, altIsik = 0, esikIsik = 0) {
  odaDuvar(ctx);
  const { x0, x1, y0, y1 } = KPI;
  // dışarısı: gece sokağı
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#1e2654'); g.addColorStop(1, '#46508a'); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const r = rastgele(4); for (let k = 0; k < 14; k++) { ctx.fillStyle = `rgba(255,250,225,${0.4 + 0.3 * Math.sin(t * 0.8 + k)})`; ctx.beginPath(); ctx.arc(x0 + r() * (x1 - x0), y0 + r() * 300, 2 + r() * 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#2e2c4a'; ctx.fillRect(x0, y1 - 300, 140, 300); ctx.fillRect(x0 + 200, y1 - 240, 160, 240);
  hurma(ctx, x0 + 170, y1 - 120, 0.55, '#1e2a3a', '#2a2838');
  ctx.fillStyle = '#3a3450'; ctx.fillRect(x0, y1 - 120, x1 - x0, 120);
  if (esikIsik > 0.01) {
    const lg = ctx.createRadialGradient(540, 1180, 10, 540, 1180, 360); lg.addColorStop(0, `rgba(255,250,232,${0.95 * esikIsik})`); lg.addColorStop(0.5, `rgba(255,244,214,${0.55 * esikIsik})`); lg.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = lg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  ctx.restore();
  // açılan kanat (menteşe solda, içeri doğru açılır)
  const c = Math.cos(acik * 1.35), xe = x0 + (x1 - x0) * c, b = 26 * (1 - c);
  if (c > 0.02) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, y0 - b); ctx.lineTo(xe, y1 + b); ctx.lineTo(x0, y1); ctx.closePath(); boya(ctx, '#7a5236', KONTUR, 6);
    ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 4; for (let k = 1; k < 4; k++) { const xx = x0 + (xe - x0) * k / 4; ctx.beginPath(); ctx.moveTo(xx, y0 + 12); ctx.lineTo(xx, y1 - 12); ctx.stroke(); }
    if (c > 0.4) { tup(ctx, [[x0 + (xe - x0) * 0.82, 1130], [x0 + (xe - x0) * 0.82, 1210]], 12, '#c9a046'); }
  }
  // kasa
  ctx.beginPath(); ctx.rect(x0 - 34, y0 - 40, x1 - x0 + 68, 40); boya(ctx, '#6a4a34', KONTUR, 6);
  for (const x of [x0 - 34, x1]) { ctx.beginPath(); ctx.rect(x, y0, 34, y1 - y0); boya(ctx, '#6a4a34', KONTUR, 6); }
  // eşikten içeri yayılan ışık (eşikte durur)
  if (esikIsik > 0.01 && acik > 0.5) {
    ctx.fillStyle = `rgba(255,246,220,${0.35 * esikIsik})`; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 200, y1 + 320); ctx.lineTo(x0 - 200, y1 + 320); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.rect(x0 - 50, y1, x1 - x0 + 100, 22); boya(ctx, '#8a6a4a', KONTUR, 5);          // eşik
  // kapı altından ve kenarlarından süzülen ışık (kapı kapalıyken)
  if (altIsik > 0.01 && acik < 0.05) {
    ctx.fillStyle = `rgba(255,248,222,${0.95 * altIsik})`; ctx.fillRect(x0 + 4, y1 - 12, x1 - x0 - 8, 12);
    ctx.fillRect(x1 - 7, y0 + 30, 5, y1 - y0 - 40);
    const ag = ctx.createLinearGradient(0, y1 + 22, 0, y1 + 260); ag.addColorStop(0, `rgba(255,248,222,${0.7 * altIsik})`); ag.addColorStop(1, 'rgba(255,248,222,0)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.moveTo(x0 - 50, y1 + 22); ctx.lineTo(x1 + 50, y1 + 22); ctx.lineTo(x1 + 190, y1 + 260); ctx.lineTo(x0 - 190, y1 + 260); ctx.closePath(); ctx.fill();
  }
  // yandaki nişte kandil
  ctx.beginPath(); ctx.roundRect(800, 760, 170, 230, [85, 85, 0, 0]); boya(ctx, '#a8875e', KONTUR, 6);
  kandil(ctx, 885, 960, 0.85, t);
}
// ---------------------------------------------------------------- ay ışığında tepe ve büyük ağaç; aşağıda uyuyan kasaba
function tepeAgac(ctx, t) {
  gokyuzu(ctx, 1250, 0, t, 13);
  hilal(ctx, 260, 300, 60, 1);
  ctx.fillStyle = '#2e3462'; ctx.beginPath(); ctx.moveTo(-700, 1300); for (let x = -700; x <= W + 700; x += 40) ctx.lineTo(x, 1240 - 40 * Math.sin(x / 300)); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  // kasaba
  for (const [x, w, h, l] of [[-40, 120, 110, 1], [90, 100, 140, 0], [200, 130, 100, 1], [330, 110, 130, 0], [440, 120, 90, 0]]) { ctx.fillStyle = '#3e4470'; ctx.fillRect(x, 1280 - h, w, h); if (l) { ctx.fillStyle = 'rgba(255,207,122,0.8)'; ctx.fillRect(x + w / 2 - 10, 1280 - h + 30, 20, 26); } }
  ctx.fillStyle = '#3a3e6a'; ctx.beginPath(); ctx.moveTo(-700, 1500); ctx.quadraticCurveTo(300, 1300, 1400, 1360); ctx.lineTo(1400, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1500); ctx.quadraticCurveTo(300, 1300, 1400, 1360); boya(ctx, null, rgba(KONTUR, 0.5), 5);
  // ağaç
  ctx.beginPath(); ctx.moveTo(730, 1380); ctx.quadraticCurveTo(740, 1100, 700, 900); ctx.lineTo(760, 900); ctx.quadraticCurveTo(790, 1100, 810, 1370); ctx.closePath(); boya(ctx, '#4a3a40', KONTUR, 6);
  tup(ctx, [[730, 1050], [600, 930]], 22, '#4a3a40'); tup(ctx, [[770, 1000], [900, 880]], 20, '#4a3a40');
  daireKumesi(ctx, [[730, 760, 230], [560, 860, 150], [920, 850, 160], [620, 650, 150], [860, 640, 150]], '#2e5a4a', 6);
  ctx.fillStyle = 'rgba(255,241,184,0.08)'; ctx.beginPath(); ctx.arc(620, 680, 150, 0, Math.PI * 2); ctx.fill();
  // dökülen yapraklar
  for (let k = 0; k < 9; k++) {
    const u = ((t - 63.9) * 0.11 + k / 9) % 1, x0 = 520 + (k * 53) % 420;
    const x = x0 + Math.sin(u * 7 + k) * 50 - u * 80, y = 820 + u * 700;
    yaprak(ctx, x, y, 1, Math.sin(u * 6 + k) * 0.9, k % 2 ? '#7a8a4a' : '#9a8a4a', Math.sin(u * Math.PI));
  }
}
// ---------------------------------------------------------------- sembol panelleri sahnesi (koyu ılık zemin)
function panelZemin(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#3a3044'); g.addColorStop(1, '#5a4a54');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
}
