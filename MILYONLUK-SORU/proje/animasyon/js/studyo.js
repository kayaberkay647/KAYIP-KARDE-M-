/* MİLYONLUK SORU — stüdyo, seyirci ve hatıra mekânları
   Tüm mekânlar 1080x1920 ekran koordinatında, kamera2B ile yakınlaştırılır.
   g: gerilim (0 = sıcak altın ışık, 1 = karanlık lacivert + tek spot) */
'use strict';
const RENK = {
  lac0: '#040817', lac1: '#0a1532', lac2: '#13265c', lac3: '#1d3a85',
  altin: '#e9b949', altinA: '#ffe08a', altinK: '#9a6a1a', turkuaz: '#3fd6ec', mor: '#7b3fe4',
};
const ISIK_SICAK = { dx: 0.85, dy: 0.5 }, ISIK_SPOT = { dx: 0.3, dy: 0.95 };

/* ---------- arka plan önbelleği (statik katmanlar bir kez çizilir) ---------- */
const _onbellek = {};
function onbellek(ad, w, h, ciz) {
  if (_onbellek[ad]) return _onbellek[ad];
  const c = tuval(w, h); ciz(c.getContext('2d')); return (_onbellek[ad] = c);
}

/* ---------- LED duvar: altın ışınlar + ampul halkaları ---------- */
function ledDuvar(ctx, t, g, cx, cy, olc) {
  // zemin degrade
  const gr = ctx.createLinearGradient(0, cy - 1400 * olc, 0, cy + 700 * olc);
  gr.addColorStop(0, karis('#0b1840', '#050a1c', g)); gr.addColorStop(0.6, karis('#0f2052', '#07102a', g)); gr.addColorStop(1, '#050918');
  ctx.fillStyle = gr; ctx.fillRect(cx - 1600 * olc, cy - 1600 * olc, 3200 * olc, 3000 * olc);
  // dönen ışınlar
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.04);
  const n = 28, r = 1500 * olc;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU, a1 = (i + 0.5) / n * TAU;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
    ctx.fillStyle = g < 0.5 ? rgba(RENK.altin, 0.075 * (1 - g * 1.6)) : rgba('#3d6bff', 0.05 * (g - 0.3));
    ctx.fill();
  }
  ctx.restore();
  // iç parıltı
  isikTopu(ctx, cx, cy, 620 * olc, g < 0.5 ? '#ffcf6a' : '#3a66ff', 0.32 * (1 - g * 0.6), 'lighter');
  // ampul halkaları
  for (const [rr, adet, kalin] of [[430, 56, 1], [560, 72, 0.8]]) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = rgba(RENK.altin, 0.55 * (1 - g * 0.6)); ctx.lineWidth = 5 * olc * kalin;
    ctx.beginPath(); ctx.arc(0, 0, rr * olc, 0, TAU); ctx.stroke();
    for (let i = 0; i < adet; i++) {
      const a = i / adet * TAU, yan = 0.55 + 0.45 * Math.sin(t * 3 - i * 0.6 + rr);
      const x = Math.cos(a) * rr * olc, y = Math.sin(a) * rr * olc;
      ctx.fillStyle = g < 0.5 ? `rgba(255,226,140,${0.5 + 0.5 * yan})` : `rgba(120,170,255,${0.25 + 0.3 * yan})`;
      ctx.beginPath(); ctx.arc(x, y, 6 * olc, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  // merkezde amblem
  amblem(ctx, cx, cy, 230 * olc, t, g);
}

// Dizinin amblemi: altın çerçeveli elmas içinde soru işareti (logo ile aynı motif)
function amblem(ctx, x, y, r, t, g, alfa = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alfa;
  const kat = (rr, dolgu, kenar, lw) => { ctx.beginPath(); ctx.moveTo(0, -rr); ctx.lineTo(rr * 0.82, 0); ctx.lineTo(0, rr); ctx.lineTo(-rr * 0.82, 0); ctx.closePath(); if (dolgu) { ctx.fillStyle = dolgu; ctx.fill(); } if (kenar) { ctx.strokeStyle = kenar; ctx.lineWidth = lw; ctx.stroke(); } };
  const gr = ctx.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#1c3478'); gr.addColorStop(1, '#0a1433');
  kat(r, gr, null, 0);
  const ag = ctx.createLinearGradient(-r, -r, r, r); ag.addColorStop(0, RENK.altinA); ag.addColorStop(0.5, RENK.altin); ag.addColorStop(1, RENK.altinK);
  kat(r, null, ag, r * 0.07); kat(r * 0.8, null, rgba(RENK.altin, 0.6), r * 0.025);
  ctx.fillStyle = ag; ctx.font = `900 ${r * 1.05}px "Montserrat", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('?', 0, r * 0.06);
  // parıltı
  const p = (t * 0.25) % 1;
  if (p < 0.35) { ctx.save(); kat(r * 0.98, null, null, 0); ctx.clip(); const k = p / 0.35; const sx = lerp(-r * 1.5, r * 1.5, k); const sg = ctx.createLinearGradient(sx - r * 0.3, 0, sx + r * 0.3, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, `rgba(255,255,255,${0.35 * (1 - g)})`); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
  ctx.restore();
}

/* ---------- tavan ışık halkası + ışık hüzmeleri ---------- */
function tavanHalka(ctx, t, g, cx, cy, olc) {
  const rx = 470 * olc, ry = 78 * olc;
  ctx.save();
  ctx.strokeStyle = '#141a2a'; ctx.lineWidth = 34 * olc; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
  const gr = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0); gr.addColorStop(0, RENK.altinK); gr.addColorStop(0.5, RENK.altinA); gr.addColorStop(1, RENK.altinK);
  ctx.strokeStyle = gr; ctx.lineWidth = 10 * olc; ctx.beginPath(); ctx.ellipse(cx, cy + 12 * olc, rx, ry, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU, x = cx + Math.cos(a) * rx, y = cy + 12 * olc + Math.sin(a) * ry;
    const on = g < 0.5 || i % 6 === 0;
    ctx.fillStyle = on ? (g < 0.5 ? '#fff3c4' : '#d9e6ff') : '#2a3350';
    ctx.beginPath(); ctx.arc(x, y, 9 * olc, 0, TAU); ctx.fill();
    if (on) isikTopu(ctx, x, y, 40 * olc, g < 0.5 ? '#ffd27a' : '#8fb4ff', 0.5, 'lighter');
  }
  ctx.restore();
}
function huzmeler(ctx, t, g, cx, cy, olc, zeminY) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * Math.PI, x0 = cx + Math.cos(a) * 430 * olc, sal = Math.sin(t * 0.5 + i) * 60 * olc;
    const x1 = cx + (x0 - cx) * 1.7 + sal;
    const gr = ctx.createLinearGradient(0, cy, 0, zeminY);
    const renk = g < 0.5 ? '255,214,130' : '110,150,255';
    gr.addColorStop(0, `rgba(${renk},${0.16 * (1 - g * 0.7)})`); gr.addColorStop(1, `rgba(${renk},0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0 - 14 * olc, cy); ctx.lineTo(x0 + 14 * olc, cy); ctx.lineTo(x1 + 110 * olc, zeminY); ctx.lineTo(x1 - 110 * olc, zeminY); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// Tek beyaz spot (gerilim): üstten masaya/koltuğa
function spotIsik(ctx, x, y0, y1, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(230,240,255,${0.28 * a})`); gr.addColorStop(1, `rgba(230,240,255,${0.06 * a})`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - r * 0.12, y0); ctx.lineTo(x + r * 0.12, y0); ctx.lineTo(x + r, y1); ctx.lineTo(x - r, y1); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const e = ctx.createRadialGradient(x, y1, 0, x, y1, r * 1.1); e.addColorStop(0, `rgba(230,240,255,${0.3 * a})`); e.addColorStop(1, 'rgba(230,240,255,0)');
  ctx.fillStyle = e; ctx.beginPath(); ctx.ellipse(x, y1, r * 1.1, r * 0.28, 0, 0, TAU); ctx.fill(); ctx.restore();
}

/* ---------- zemin ---------- */
function zemin(ctx, t, g, cx, y0, olc) {
  const gr = ctx.createLinearGradient(0, y0, 0, y0 + 1100 * olc);
  gr.addColorStop(0, karis('#0c1636', '#060b1c', g)); gr.addColorStop(1, '#03060f');
  ctx.fillStyle = gr; ctx.fillRect(cx - 1600 * olc, y0, 3200 * olc, 1600 * olc);
  // yansımalar
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = -5; i <= 5; i++) {
    const x = cx + i * 150 * olc, gg = ctx.createLinearGradient(0, y0, 0, y0 + 500 * olc);
    gg.addColorStop(0, g < 0.5 ? 'rgba(255,200,110,0.09)' : 'rgba(90,130,255,0.06)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg; ctx.fillRect(x - 18 * olc, y0, 36 * olc, 500 * olc);
  }
  ctx.restore();
  // altın halkalar
  const hy = y0 + 330 * olc;
  for (const [rx, ry, lw, a] of [[560, 120, 7, 0.85], [470, 98, 3, 0.6], [300, 62, 3, 0.45]]) {
    ctx.strokeStyle = rgba(g < 0.5 ? RENK.altin : '#6f8fe8', a * (1 - g * 0.4)); ctx.lineWidth = lw * olc;
    ctx.beginPath(); ctx.ellipse(cx, hy, rx * olc, ry * olc, 0, 0, TAU); ctx.stroke();
  }
  isikTopu(ctx, cx, hy, 420 * olc, g < 0.5 ? '#ffcc66' : '#4d79ff', 0.12, 'lighter');
}

/* ---------- yan LED kuleleri ---------- */
function kuleler(ctx, t, g, cx, y0, olc) {
  for (const s of [-1, 1]) {
    const x = cx + s * 520 * olc, w = 70 * olc, ust = y0 - 900 * olc;
    const gr = ctx.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, '#0a1230'); gr.addColorStop(0.5, '#18306e'); gr.addColorStop(1, '#0a1230');
    ctx.fillStyle = gr; ctx.fillRect(x - w / 2, ust, w, 900 * olc);
    for (let i = 0; i < 12; i++) {
      const y = ust + 40 * olc + i * 72 * olc, yan = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 0.7 + s);
      ctx.fillStyle = g < 0.5 ? `rgba(255,214,120,${0.35 + 0.5 * yan})` : `rgba(110,150,255,${0.15 + 0.3 * yan})`;
      ctx.fillRect(x - w * 0.32, y, w * 0.64, 10 * olc);
    }
    ctx.strokeStyle = rgba(RENK.altin, 0.6); ctx.lineWidth = 2 * olc; ctx.strokeRect(x - w / 2, ust, w, 900 * olc);
  }
}

/* ---------- konsollar (sunucu solda, yarışmacı sağda) ---------- */
// konsol üst yüzeyi + ön paneli; karakterin önünde çizilir
function konsol(ctx, x, y, olc, yon, g, t, ad) {
  // yon: +1 sola bakan (sağ konsol), -1 sağa bakan (sol konsol)
  ctx.save(); ctx.translate(x, y); ctx.scale(olc, olc);
  const w = 250, d = 60, h = 235, egik = -yon * 26;
  // ön panel
  const on = new Path2D();
  on.moveTo(-w, 0 + egik); on.quadraticCurveTo(0, d * 0.9, w, 0 - egik); on.lineTo(w * 0.94, h - egik * 0.6); on.quadraticCurveTo(0, h + d * 0.7, -w * 0.94, h + egik * 0.6); on.closePath();
  const pg = ctx.createLinearGradient(0, 0, 0, h);
  pg.addColorStop(0, karis('#1a2f6e', '#0e1a3e', g)); pg.addColorStop(1, '#060b1d');
  ctx.fillStyle = pg; ctx.fill(on);
  ctx.save(); ctx.clip(on);
  // dikey ışık çizgileri
  for (let i = -4; i <= 4; i++) { const xx = i * w / 4.6; ctx.fillStyle = g < 0.5 ? 'rgba(255,214,120,0.12)' : 'rgba(110,150,255,0.08)'; ctx.fillRect(xx - 2, 0, 4, h + 80); }
  // altın şerit
  const sg = ctx.createLinearGradient(-w, 0, w, 0); sg.addColorStop(0, RENK.altinK); sg.addColorStop(0.5, RENK.altinA); sg.addColorStop(1, RENK.altinK);
  ctx.strokeStyle = sg; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w, 60 + egik * 0.8); ctx.quadraticCurveTo(0, 60 + d * 0.85, w, 60 - egik * 0.8); ctx.stroke();
  amblem(ctx, 0, 140, 46, t, g, 0.9);
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.stroke(on);
  // üst yüzey (cam, altın kenar)
  const ust = new Path2D();
  ust.moveTo(-w, egik); ust.quadraticCurveTo(0, d * 0.9, w, -egik); ust.quadraticCurveTo(w * 1.02, -egik - 12, w * 0.9, -egik - 20); ust.quadraticCurveTo(0, d * 0.2, -w * 0.9, egik - 20); ust.quadraticCurveTo(-w * 1.02, egik - 12, -w, egik); ust.closePath();
  const ug = ctx.createLinearGradient(0, -60, 0, 40); ug.addColorStop(0, 'rgba(150,180,255,0.35)'); ug.addColorStop(1, 'rgba(40,60,120,0.55)');
  ctx.fillStyle = '#0b1430'; ctx.fill(ust); ctx.fillStyle = ug; ctx.fill(ust);
  ctx.strokeStyle = sg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w, egik); ctx.quadraticCurveTo(0, d * 0.9, w, -egik); ctx.stroke();
  ctx.strokeStyle = rgba(RENK.altin, 0.7); ctx.lineWidth = 3; ctx.stroke(ust);
  // küçük monitör (karşıya dönük, arkası görünür)
  ctx.save(); ctx.translate(-yon * 175, -6 + egik * yon * 0.5); ctx.scale(0.8, 0.8);
  ctx.fillStyle = '#0d1226'; ctx.beginPath(); ctx.roundRect(-46, -58, 92, 56, 6); ctx.fill(); ctx.strokeStyle = '#3b4a7a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#222b45'; ctx.fillRect(-6, -4, 12, 12);
  isikTopu(ctx, yon * 30, -30, 70, '#7fb2ff', 0.18 + 0.08 * Math.sin(t * 2), 'lighter');
  ctx.restore();
  ctx.restore();
}

/* ---------- koltuk (deri, yüksek sırtlı) — karakterin arkasında ---------- */
function koltukArka(ctx, x, y, olc, yon, g) {
  ctx.save(); ctx.translate(x, y); ctx.scale(olc, olc);
  const p = new Path2D();
  p.moveTo(-70, 0); p.quadraticCurveTo(-82, -150, -50 + yon * 10, -250); p.quadraticCurveTo(0, -282, 50 + yon * 10, -250); p.quadraticCurveTo(82, -150, 70, 0); p.closePath();
  const gr = ctx.createLinearGradient(-80, 0, 80, 0); gr.addColorStop(0, '#2a0f16'); gr.addColorStop(0.5, '#5a1d2a'); gr.addColorStop(1, '#2a0f16');
  ctx.fillStyle = gr; ctx.fill(p); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.stroke(p);
  ctx.strokeStyle = rgba(RENK.altin, 0.75); ctx.lineWidth = 3; ctx.save(); ctx.clip(p);
  ctx.beginPath(); ctx.moveTo(-55, -10); ctx.quadraticCurveTo(-64, -150, -38 + yon * 10, -232); ctx.quadraticCurveTo(0, -258, 38 + yon * 10, -232); ctx.quadraticCurveTo(64, -150, 55, -10); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(-50, -70 - i * 55); ctx.quadraticCurveTo(0, -60 - i * 55, 50, -70 - i * 55); ctx.stroke(); }
  ctx.restore();
  if (g > 0.5) { ctx.fillStyle = `rgba(4,8,20,${0.35 * g})`; ctx.fill(p); }
  ctx.restore();
}

/* ---------- geniş stüdyo (masa iki yanda) ----------
   o: { k2 (kamera), g, tarik:D, hasan:D, ayakta:[...], karanlik, spot } */
const GENIS = { tarik: { x: 262, y: 1515 }, hasan: { x: 818, y: 1515 }, olc: 3.25, konsolY: 1272, duvarY: 760, zeminY: 1150 };

function genisArka(ctx, t, g) {
  ledDuvar(ctx, t, g, 540, GENIS.duvarY, 1);
  kuleler(ctx, t, g, 540, GENIS.zeminY, 1);
  zemin(ctx, t, g, 540, GENIS.zeminY, 1);
  tavanHalka(ctx, t, g, 540, 330, 1);
  huzmeler(ctx, t, g, 540, 345, 1, GENIS.zeminY + 400);
}

/* ---------- yakın plan arka planı (bulanık bokeh) ---------- */
function bokehTuval(taraf, g) {
  return onbellek('bokeh_' + taraf + '_' + g, 1400, 2200, c => {
    const gr = c.createLinearGradient(0, 0, 0, 2200);
    if (g) { gr.addColorStop(0, '#040a1e'); gr.addColorStop(0.55, '#081536'); gr.addColorStop(1, '#03060f'); }
    else { gr.addColorStop(0, '#0b1a48'); gr.addColorStop(0.55, '#16306f'); gr.addColorStop(1, '#070e26'); }
    c.fillStyle = gr; c.fillRect(0, 0, 1400, 2200);
    // ışın dilimleri
    c.save(); c.translate(taraf > 0 ? 1250 : 150, 700);
    for (let i = 0; i < 18; i++) { const a0 = i / 18 * TAU; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 2400, a0, a0 + TAU / 36); c.closePath(); c.fillStyle = g ? 'rgba(70,110,255,0.05)' : 'rgba(255,200,100,0.07)'; c.fill(); }
    c.restore();
    const r = rng(taraf > 0 ? 7 : 3);
    c.filter = 'blur(22px)';
    for (let i = 0; i < 46; i++) {
      const x = r() * 1400, y = r() * 1300, rr = 30 + r() * 80;
      const renk = g ? (r() < 0.75 ? '80,130,255' : '200,220,255') : (r() < 0.7 ? '255,205,110' : r() < 0.5 ? '120,170,255' : '255,240,200');
      c.fillStyle = `rgba(${renk},${0.18 + r() * 0.3})`; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill();
    }
    c.filter = 'blur(6px)';
    // ampul halkası parçası
    c.strokeStyle = g ? 'rgba(120,160,255,0.35)' : 'rgba(255,215,120,0.55)'; c.lineWidth = 10;
    c.beginPath(); c.arc(taraf > 0 ? 1250 : 150, 700, 620, 0, TAU); c.stroke();
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = (taraf > 0 ? 1250 : 150) + Math.cos(a) * 620, y = 700 + Math.sin(a) * 620; c.fillStyle = g ? 'rgba(150,190,255,0.6)' : 'rgba(255,236,170,0.85)'; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); }
    c.filter = 'none';
  });
}
function yakinArka(ctx, t, g, taraf, kay) {
  const A = bokehTuval(taraf, 0), B = bokehTuval(taraf, 1);
  const ox = -160 + (kay || 0) * 60 + Math.sin(t * 0.1) * 10, oy = -140;
  if (g < 1) ctx.drawImage(A, ox, oy);
  if (g > 0) { ctx.save(); ctx.globalAlpha = g; ctx.drawImage(B, ox, oy); ctx.restore(); }
}
// Yakın planda konsolun ön kenarı (alt kadraj)
function konsolKenar(ctx, y, g, yon, olc = 1) {
  ctx.save();
  const p = new Path2D(); p.moveTo(-200, y + yon * 40 * olc); p.quadraticCurveTo(540, y - 30 * olc, 1280, y - yon * 40 * olc); p.lineTo(1280, 2400); p.lineTo(-200, 2400); p.closePath();
  const gr = ctx.createLinearGradient(0, y - 40, 0, y + 400 * olc); gr.addColorStop(0, 'rgba(120,150,230,0.85)'); gr.addColorStop(0.08, '#0c1636'); gr.addColorStop(1, '#050a18');
  ctx.fillStyle = gr; ctx.fill(p);
  const sg = ctx.createLinearGradient(0, 0, 1080, 0); sg.addColorStop(0, RENK.altinK); sg.addColorStop(0.5, RENK.altinA); sg.addColorStop(1, RENK.altinK);
  ctx.strokeStyle = sg; ctx.lineWidth = 12 * olc; ctx.beginPath(); ctx.moveTo(-200, y + yon * 40 * olc); ctx.quadraticCurveTo(540, y - 30 * olc, 1280, y - yon * 40 * olc); ctx.stroke();
  if (g > 0) { ctx.fillStyle = `rgba(3,6,16,${0.35 * g})`; ctx.fill(p); }
  ctx.restore();
}

/* ---------- seyirci ---------- */
const SEYIRCI_RENK = ['#7a2e3b', '#2f5d8a', '#3f6b45', '#8a6a2e', '#5a3a7a', '#2e6a6a', '#8a4a2e', '#405070', '#6a2e5a', '#7a7a7a', '#304a8a', '#9a5040'];
const TEN_RENK = ['#f1c9a5', '#d9a174', '#c58a5c', '#f6d7c2', '#a8754d', '#e8b48a'];
const SAC_RENK = ['#2a1a10', '#4a2c1a', '#111111', '#6b4a2a', '#8a8a8a', '#3a2a20', '#c9a35a'];
function seyirciKisi(ctx, x, y, s, tohum, t, m) {
  const r = rng(tohum), renk = SEYIRCI_RENK[Math.floor(r() * SEYIRCI_RENK.length)], ten = TEN_RENK[Math.floor(r() * TEN_RENK.length)], sac = SAC_RENK[Math.floor(r() * SAC_RENK.length)];
  const kadin = r() < 0.5, faz = r() * TAU, hiz = 6 + r() * 3;
  const al = m.alkis || 0, gu = m.gulme || 0, oo = m.ooo || 0;
  const bob = gu * Math.abs(Math.sin(t * 7 + faz)) * 3 + al * Math.sin(t * hiz + faz) * 1;
  ctx.save(); ctx.translate(x, y - bob * s); ctx.scale(s, s);
  // gövde
  ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(-22, 40); ctx.quadraticCurveTo(-24, 2, -8, -2); ctx.lineTo(8, -2); ctx.quadraticCurveTo(24, 2, 22, 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  // kafa
  ctx.fillStyle = ten; ctx.beginPath(); ctx.ellipse(0, -14 - oo * 1.5, 11, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = sac; ctx.beginPath();
  if (kadin) { ctx.ellipse(0, -18 - oo * 1.5, 13, 12, 0, Math.PI, TAU); ctx.lineTo(13, -6); ctx.quadraticCurveTo(14, 4, 9, 6); ctx.lineTo(11, -10); ctx.lineTo(-11, -10); ctx.lineTo(-9, 6); ctx.quadraticCurveTo(-14, 4, -13, -6); }
  else ctx.ellipse(0, -19 - oo * 1.5, 11.5, 9, 0, Math.PI * 1.05, TAU * 0.98);
  ctx.fill();
  // ağız (gülme / ooo)
  if (gu > 0.2 || oo > 0.2) { ctx.fillStyle = '#4b1b22'; ctx.beginPath(); if (oo > gu) ctx.ellipse(0, -7 - oo * 1.5, 2.6, 3.4 * oo, 0, 0, TAU); else ctx.ellipse(0, -8, 4.5, 2.8 * gu, 0, 0, Math.PI); ctx.fill(); }
  // eller
  if (al > 0.05) {
    const k = Math.abs(Math.sin(t * hiz + faz)), ay = 6 + (1 - al) * 20;
    ctx.fillStyle = ten;
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * (2 + 6 * k), ay, 4.5, 5.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  } else if (oo > 0.4) {
    ctx.fillStyle = ten; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * 9, -8 - oo * 2, 4.5, 5.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
  ctx.restore();
}
function seyirciSiralari(ctx, t, m, g, haric) {
  // arka sıralar → ön sıra; her sıra daha büyük
  const sira = [[640, 1.25, 11], [790, 1.55, 9], [970, 1.95, 7]];
  sira.forEach(([y, s, adet], si) => {
    // sıra basamağı
    ctx.fillStyle = karis('#141c3a', '#0a0f22', g); ctx.fillRect(-100, y + 30 * s, 1280, 400);
    ctx.strokeStyle = rgba(RENK.altin, 0.55 * (1 - g * 0.5)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-100, y + 30 * s); ctx.lineTo(1180, y + 30 * s); ctx.stroke();
    for (let i = 0; i < adet; i++) {
      const x = (i + 0.5 + (si % 2) * 0.5) * (1180 / adet) - 50;
      if (haric && haric(si, x)) continue;
      seyirciKisi(ctx, x, y, s, si * 100 + i * 7 + 1, t, m);
    }
    // ışık kararması (arka sıralar daha karanlık)
    ctx.fillStyle = `rgba(4,7,18,${0.18 + (2 - si) * 0.12 + g * 0.25})`; ctx.fillRect(-100, y - 80 * s, 1280, 160 * s + 30 * s);
  });
}
function seyirciArka(ctx, t, g) {
  const gr = ctx.createLinearGradient(0, 0, 0, 1920);
  gr.addColorStop(0, karis('#0c173f', '#050a1c', g)); gr.addColorStop(1, '#03060f');
  ctx.fillStyle = gr; ctx.fillRect(-200, -200, 1480, 2400);
  // tribün korkuluğu ışıkları
  for (let i = 0; i < 24; i++) {
    const x = i * 48 + 10, y = 420 + Math.sin(i * 0.3) * 6, yan = 0.5 + 0.5 * Math.sin(t * 2 + i * 0.5);
    ctx.fillStyle = g < 0.5 ? `rgba(255,220,140,${0.3 + 0.4 * yan})` : `rgba(120,160,255,${0.2 + 0.2 * yan})`;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
  }
  isikTopu(ctx, 540, 200, 700, g < 0.5 ? '#ffcf6a' : '#3a66ff', 0.18, 'lighter');
  ctx.strokeStyle = rgba(RENK.altin, 0.5); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-100, 440); ctx.lineTo(1180, 440); ctx.stroke();
}

/* ---------- hatıra: evin salonu (sepya) ---------- */
function hatiraSalon(ctx, t) {
  // duvar
  const gr = ctx.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#e9d9b8'); gr.addColorStop(1, '#cdb48a');
  ctx.fillStyle = gr; ctx.fillRect(-200, -200, 1480, 2400);
  // duvar kâğıdı deseni
  ctx.fillStyle = 'rgba(150,110,60,0.12)';
  for (let y = 40; y < 1200; y += 120) for (let x = (y / 120 % 2) * 60; x < 1100; x += 120) { ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill(); }
  // pencere (gün ışığı)
  ctx.fillStyle = '#fff5dc'; ctx.fillRect(640, 210, 330, 430);
  ctx.fillStyle = '#cfe3ef'; ctx.fillRect(660, 230, 290, 390);
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 12; ctx.strokeRect(640, 210, 330, 430); ctx.beginPath(); ctx.moveTo(805, 210); ctx.lineTo(805, 640); ctx.moveTo(640, 425); ctx.lineTo(970, 425); ctx.stroke();
  // perde
  ctx.fillStyle = '#c98f6a'; ctx.beginPath(); ctx.moveTo(610, 180); ctx.quadraticCurveTo(650, 420, 610, 700); ctx.lineTo(680, 700); ctx.quadraticCurveTo(700, 420, 680, 180); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1000, 180); ctx.quadraticCurveTo(960, 420, 1000, 700); ctx.lineTo(930, 700); ctx.quadraticCurveTo(910, 420, 930, 180); ctx.closePath(); ctx.fill();
  isikTopu(ctx, 805, 420, 520, '#fff1c8', 0.4, 'lighter');
  // çerçeveli fotoğraf (Hasan, Zeynep çocukken)
  ctx.save(); ctx.translate(220, 420); ctx.rotate(-0.03);
  ctx.fillStyle = '#7a5530'; ctx.fillRect(-110, -90, 220, 180); ctx.fillStyle = '#efe3c8'; ctx.fillRect(-92, -72, 184, 144);
  ctx.fillStyle = '#d9a174'; ctx.beginPath(); ctx.arc(-28, -10, 26, 0, TAU); ctx.fill(); ctx.fillStyle = '#211b18'; ctx.fillRect(-44, 4, 32, 7);
  ctx.fillStyle = '#403f43'; ctx.beginPath(); ctx.arc(-28, -22, 24, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#f6d7c2'; ctx.beginPath(); ctx.arc(34, 6, 18, 0, TAU); ctx.fill(); ctx.fillStyle = '#4b2d1b'; ctx.beginPath(); ctx.arc(34, -2, 18, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#7c5535'; ctx.fillRect(-58, 18, 60, 54); ctx.fillStyle = '#4f8f63'; ctx.fillRect(18, 26, 34, 46);
  ctx.restore();
  // halı + zemin
  ctx.fillStyle = '#a77d52'; ctx.fillRect(-200, 1320, 1480, 800);
  ctx.fillStyle = '#8c3a32'; ctx.beginPath(); ctx.ellipse(540, 1640, 640, 210, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#d6a65a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 1640, 560, 170, 0, 0, TAU); ctx.stroke();
  // lamba
  ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(130, 1330); ctx.lineTo(130, 760); ctx.stroke();
  ctx.fillStyle = '#f1dcae'; ctx.beginPath(); ctx.moveTo(60, 760); ctx.lineTo(200, 760); ctx.lineTo(170, 660); ctx.lineTo(90, 660); ctx.closePath(); ctx.fill();
  isikTopu(ctx, 130, 740, 260, '#ffe2a8', 0.35, 'lighter');
}
// koltuk (kanepe) — karakterin arkasında
function kanepeArka(ctx) {
  ctx.fillStyle = '#6f8a6a'; ctx.beginPath(); ctx.roundRect(110, 900, 860, 420, 60); ctx.fill();
  ctx.strokeStyle = '#3a4a36'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#7f9c79'; ctx.beginPath(); ctx.roundRect(70, 1100, 130, 330, 50); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(880, 1100, 130, 330, 50); ctx.fill(); ctx.stroke();
  // yastık
  ctx.fillStyle = '#d9a65a'; ctx.beginPath(); ctx.roundRect(200, 980, 170, 150, 40); ctx.fill(); ctx.strokeStyle = '#8a6a34'; ctx.stroke();
}
function kanepeOn(ctx) {
  ctx.fillStyle = '#7f9c79'; ctx.beginPath(); ctx.roundRect(140, 1290, 800, 170, 40); ctx.fill(); ctx.strokeStyle = '#3a4a36'; ctx.lineWidth = 6; ctx.stroke();
}
// dizüstü bilgisayar (ekranı kameraya dönük, ekranda ahtapot belgeseli)
function dizustu(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#9aa1ab'; ctx.beginPath(); ctx.roundRect(-105, 0, 210, 20, 6); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#2b2f38'; ctx.beginPath(); ctx.roundRect(-100, -150, 200, 150, 8); ctx.fill(); ctx.stroke();
  // ekran
  ctx.save(); ctx.beginPath(); ctx.rect(-90, -140, 180, 128); ctx.clip();
  const gr = ctx.createLinearGradient(0, -140, 0, -12); gr.addColorStop(0, '#1d6f9a'); gr.addColorStop(1, '#0b3550'); ctx.fillStyle = gr; ctx.fillRect(-90, -140, 180, 128);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(-70 + i * 30 + Math.sin(t * 2 + i) * 4, -110 + ((t * 20 + i * 17) % 90), 3, 0, TAU); ctx.fill(); }
  // ahtapot
  ctx.save(); ctx.translate(0, -78 + Math.sin(t * 1.5) * 4);
  ctx.fillStyle = '#e8735a'; ctx.strokeStyle = '#7a2e22'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) { const a = -0.3 + i * 0.09; const xx = (i - 3.5) * 9; ctx.beginPath(); ctx.moveTo(xx, 8); ctx.quadraticCurveTo(xx + Math.sin(t * 3 + i) * 10, 30, xx + (i - 3.5) * 5 + Math.sin(t * 2 + i) * 6, 46); ctx.lineWidth = 7 - i % 2; ctx.strokeStyle = '#e8735a'; ctx.stroke(); void a; }
  ctx.beginPath(); ctx.ellipse(0, -6, 28, 26, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#7a2e22'; ctx.stroke();
  ctx.fillStyle = '#fff'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * 10, 0, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(s2 * 10 + 1, 1, 3, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; }
  // üç kalp
  const kalp = (hx, hy, r0, a) => { ctx.fillStyle = `rgba(255,70,100,${a})`; ctx.beginPath(); ctx.moveTo(hx, hy + r0 * 1.2); ctx.bezierCurveTo(hx - r0 * 1.6, hy, hx - r0 * 0.8, hy - r0 * 1.3, hx, hy - r0 * 0.4); ctx.bezierCurveTo(hx + r0 * 0.8, hy - r0 * 1.3, hx + r0 * 1.6, hy, hx, hy + r0 * 1.2); ctx.fill(); };
  const at = 0.7 + 0.3 * Math.sin(t * 6);
  kalp(-40, -28, 7, at); kalp(0, -44, 8, at); kalp(40, -28, 7, at);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '700 13px "Montserrat", sans-serif'; ctx.textAlign = 'left'; ctx.fillText('BELGESEL', -84, -124);
  ctx.restore();
  ctx.restore();
}

// Seyirci tribününün ön korkuluğu (ön sıradaki kişinin bacaklarını örter)
function korkuluk(ctx, y, g, t) {
  const gr = ctx.createLinearGradient(0, y, 0, y + 500);
  gr.addColorStop(0, karis('#1a2f6e', '#0c1636', g)); gr.addColorStop(1, '#040814');
  ctx.fillStyle = gr; ctx.fillRect(-300, y, 1700, 900);
  for (let i = -6; i <= 6; i++) { ctx.fillStyle = g < 0.5 ? 'rgba(255,214,120,0.10)' : 'rgba(110,150,255,0.07)'; ctx.fillRect(540 + i * 110 - 3, y + 20, 6, 600); }
  const sg = ctx.createLinearGradient(0, 0, 1080, 0); sg.addColorStop(0, RENK.altinK); sg.addColorStop(0.5, RENK.altinA); sg.addColorStop(1, RENK.altinK);
  ctx.fillStyle = sg; ctx.fillRect(-300, y - 6, 1700, 16);
  for (let i = 0; i < 22; i++) { const x = i * 52 + 14, a = 0.5 + 0.5 * Math.sin(t * 2.5 + i * 0.8); ctx.fillStyle = g < 0.5 ? `rgba(255,232,160,${0.4 + 0.5 * a})` : `rgba(140,180,255,${0.2 + 0.3 * a})`; ctx.beginPath(); ctx.arc(x, y + 40, 5, 0, TAU); ctx.fill(); }
}
