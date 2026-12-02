/* KAYNANAMIN MUSKASI — yakın plan ara çekimler (insert) ve kapanış eskizi. Koordinatlar: ara çekime özel birim, merkez (0,0). */
'use strict';

function bulanikZemin(ctx, renk1, renk2, noktalar, t) {
  const g = ctx.createRadialGradient(0, -20, 10, 0, 0, 160);
  g.addColorStop(0, renk1); g.addColorStop(1, renk2);
  ctx.fillStyle = g; ctx.fillRect(-200, -300, 400, 600);
  for (const [x, y, r, c, a] of (noktalar || [])) isikTopu(ctx, x + Math.sin(t * 0.5 + x) * 2, y, r, c, a);
}

// Açık avuç (parmaklar yukarı). kina: 0..1 kına hamuru, altin: avuçtaki altın görünür mü
function avucCiz(ctx, lw, ten, tenG, kolRenk, kolG, sirma) {
  // kol
  const kol = new Path2D(); kol.moveTo(-20, 34); kol.lineTo(-26, 140); kol.lineTo(26, 140); kol.lineTo(20, 34); kol.closePath();
  boya(ctx, kol, kolRenk, { r: kolG, dx: 4, dy: 0 }, KONTUR, lw);
  if (sirma) { ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-21, 40); ctx.lineTo(21, 40); ctx.stroke(); ctx.lineWidth = 1.2; for (let x = -16; x <= 16; x += 8) { ctx.beginPath(); ctx.arc(x, 48, 3, PI, TAU); ctx.stroke(); } }
  // bilek + avuç
  const p = new Path2D();
  p.moveTo(-16, 36); p.lineTo(-19, 8); p.quadraticCurveTo(-21, -14, -16, -22); p.lineTo(16, -22); p.quadraticCurveTo(21, -12, 19, 8); p.lineTo(16, 36); p.closePath();
  // parmaklar
  const parmak = (x, uz, a) => { ctx.save(); ctx.translate(x, -18); ctx.rotate(a); const f = new Path2D(); f.roundRect(-3.9, -uz, 7.8, uz + 4, 3.9); boya(ctx, f, ten, { r: tenG, dx: 1.2, dy: 0 }, KONTUR, lw); ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(-2, -uz * 0.45); ctx.lineTo(2, -uz * 0.45); ctx.moveTo(-2, -uz * 0.75); ctx.lineTo(2, -uz * 0.75); ctx.stroke(); ctx.restore(); };
  parmak(-11.5, 24, -0.08); parmak(-3.8, 29, -0.02); parmak(4, 28, 0.03); parmak(11.6, 22, 0.1);
  boya(ctx, p, ten, { r: tenG, dx: 2, dy: 0 }, KONTUR, lw);
  // başparmak
  ctx.save(); ctx.translate(-18, 6); ctx.rotate(-0.75); const b = new Path2D(); b.roundRect(-4.4, -22, 8.8, 24, 4.4); boya(ctx, b, ten, { r: tenG, dx: 1.2, dy: 0 }, KONTUR, lw); ctx.restore();
  // avuç çizgileri
  ctx.strokeStyle = rgba(KONTUR, 0.4); ctx.lineWidth = lw * 0.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-15, -6); ctx.quadraticCurveTo(0, -3, 16, -12); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-2, 4, 10, -2); ctx.moveTo(-8, 30); ctx.quadraticCurveTo(-14, 14, -10, 0); ctx.stroke();
}
function altinCiz(ctx, x, y, r, lw, t) {
  const p = new Path2D(); p.arc(x, y, r, 0, TAU);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff1b0'); g.addColorStop(0.6, '#e5b941'); g.addColorStop(1, '#b8862a');
  ctx.fillStyle = g; ctx.fill(p); ctx.strokeStyle = '#7a5410'; ctx.lineWidth = lw * 0.8; ctx.stroke(p);
  ctx.strokeStyle = rgba('#8a6418', 0.9); ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, TAU); ctx.stroke();
  ctx.fillStyle = rgba('#8a6418', 0.85); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, r * 0.05, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0.4, TAU - 0.4); ctx.arc(x + r * 0.12, y, r * 0.24, TAU - 0.5, 0.5, true); ctx.fill();
  const pir = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba('#fff6d0', 0.6 * pir); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + r * 0.4, y - r * 1.2); ctx.lineTo(x + r * 0.4, y - r * 0.2); ctx.moveTo(x - r * 0.1, y - r * 0.7); ctx.lineTo(x + r * 0.9, y - r * 0.7); ctx.stroke(); ctx.restore();
}
// Ara çekim: kaynananın eli avuca altını bırakır, sonra kına konur
function insertAvuc(ctx, c, o = {}) {
  const lw = c.lw, t = c.T, k = c.k;
  bulanikZemin(ctx, '#5a1a1e', '#14070a', [[-60, -120, 40, '#ffb04a', 0.35], [70, -60, 30, '#ffc86a', 0.3], [-80, 60, 26, '#ff9a3a', 0.25], [60, 110, 34, '#ffb04a', 0.2]], t);
  ctx.save(); ctx.translate(0, 30); ctx.rotate(-0.06);
  avucCiz(ctx, lw, TASARIM.ZEYNEP.ten, TASARIM.ZEYNEP.tenG, '#a3162b', '#7a0f20', true);
  const altinGorunur = k > (o.altinAn ?? 0.34);
  const kina = clamp((k - (o.kinaAn ?? 0.62)) / 0.12);
  if (altinGorunur) altinCiz(ctx, 0, 0, 7.5, lw, t);
  if (kina > 0) {
    ctx.save(); ctx.globalAlpha = kina;
    const h = new Path2D(); h.moveTo(-11, 2); h.bezierCurveTo(-12, -9, -4, -12, 0, -11); h.bezierCurveTo(6, -12, 12, -7, 11, 1); h.bezierCurveTo(10, 7, -9, 8, -11, 2); h.closePath();
    boya(ctx, h, '#7a3612', { r: '#5a2508', dx: 1.5, dy: 0 }, KONTUR, lw);
    ctx.fillStyle = rgba('#b0602e', 0.8); ctx.beginPath(); ctx.ellipse(-3, -6, 4, 2, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // kaynananın eli (sağ üstten gelir)
  const gel = o.elYol ? o.elYol(k) : anim(k, [[0, 0], [0.18, 0], [0.34, 1], [0.46, 1], [0.6, 0]]);
  if (gel > 0.001) {
    const N = TASARIM.NERMIN;
    const hx = lerp(90, 14, gel), hy = lerp(-150, -26, gel);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(2.45);
    const kol = new Path2D(); kol.moveTo(-17, 30); kol.lineTo(-22, 160); kol.lineTo(22, 160); kol.lineTo(17, 30); kol.closePath();
    boya(ctx, kol, '#6b4a3a', { r: '#4f3428', dx: 4, dy: 0 }, KONTUR, lw);
    const el = new Path2D(); el.moveTo(-14, 32); el.lineTo(-16, 4); el.quadraticCurveTo(-15, -10, -6, -14); el.lineTo(10, -12); el.quadraticCurveTo(17, -6, 15, 8); el.lineTo(14, 32); el.closePath();
    boya(ctx, el, N.ten, { r: N.tenG, dx: 2, dy: 0 }, KONTUR, lw);
    // tutuşan parmaklar
    for (const [x, uz, a] of [[-8, 13, -0.4], [0, 15, -0.1], [8, 13, 0.25]]) { ctx.save(); ctx.translate(x, -10); ctx.rotate(a); const f = new Path2D(); f.roundRect(-3.4, -uz, 6.8, uz + 3, 3.4); boya(ctx, f, N.ten, { r: N.tenG, dx: 1, dy: 0 }, KONTUR, lw); ctx.restore(); }
    ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = lw * 0.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 7, 18); ctx.lineTo(-6 + i * 7, 26); ctx.stroke(); }
    // yüzük
    ctx.fillStyle = '#e5b941'; ctx.fillRect(-11.5, -16, 7, 3);
    if (!altinGorunur || gel > 0.97) altinCiz(ctx, 0, -27, 7.5, lw, t);
    ctx.restore();
  }
}

// Yastıkta birkaç tel saç ve kırmızı iplik
function insertYastik(ctx, c, o = {}) {
  const lw = c.lw, t = c.T;
  const g = ctx.createLinearGradient(-120, -200, 120, 200); g.addColorStop(0, '#fbf7f1'); g.addColorStop(1, '#ddd3c6');
  ctx.fillStyle = g; ctx.fillRect(-200, -300, 400, 600);
  ctx.strokeStyle = rgba('#c7baa9', 0.9); ctx.lineWidth = 2.2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-160, -150 + i * 60); ctx.bezierCurveTo(-60, -170 + i * 64, 40, -120 + i * 58, 170, -140 + i * 62); ctx.stroke(); }
  ctx.fillStyle = rgba('#b8ab98', 0.35); ctx.beginPath(); ctx.ellipse(-40, 60, 90, 40, -0.3, 0, TAU); ctx.fill();
  const r = rng(77);
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x0 = -110 + r() * 60, y0 = -60 + r() * 120, x1 = 60 + r() * 70, y1 = -90 + r() * 160;
    ctx.strokeStyle = rgba(i % 3 ? '#3d2518' : '#26150c', 0.95); ctx.lineWidth = 0.9 + r() * 0.6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + 50, y0 - 40 + r() * 80, x1 - 60, y1 + 50 - r() * 100, x1, y1); ctx.stroke();
  }
  // kırmızı iplik (kıvrımlı)
  const ip = o.ipYok ? 0 : 1;
  if (ip) {
    ctx.strokeStyle = '#b3121f'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-20, 40);
    for (let i = 0; i <= 40; i++) { const u = i / 40; const x = -20 + u * 90 + Math.sin(u * 14) * 8, y = 40 + Math.sin(u * 5) * 18 + Math.cos(u * 14) * 7; ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = rgba('#ff6b6b', 0.5); ctx.lineWidth = 0.8; ctx.stroke();
  }
}

// Kapı kilidi yakın: anahtar 0→aci döner
function insertKilit(ctx, c, o = {}) {
  const lw = c.lw;
  ctx.fillStyle = '#7e5132'; ctx.fillRect(-200, -300, 400, 600);
  ctx.strokeStyle = rgba('#5a3620', 0.6); ctx.lineWidth = 1.5;
  for (let i = -12; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 18 + 5, -300); ctx.bezierCurveTo(i * 18 - 6, -100, i * 18 + 10, 100, i * 18, 300); ctx.stroke(); }
  // pirinç ayna
  const pl = new Path2D(); pl.roundRect(-22, -110, 44, 190, 10); boya(ctx, pl, '#d4ad5a', { r: '#a8843a', dx: 4, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#8a6a2a', 0.8); ctx.lineWidth = 1.2; const pl2 = new Path2D(); pl2.roundRect(-16, -104, 32, 178, 7); ctx.stroke(pl2);
  // kol (üstte)
  ctx.save(); ctx.translate(0, -78); ctx.rotate(o.kolAci || 0);
  const kol = new Path2D(); kol.roundRect(-8, -8, 110, 16, 8); boya(ctx, kol, '#dcb764', { r: '#a8843a', dx: 0, dy: -3 }, KONTUR, lw);
  const go = new Path2D(); go.arc(0, 0, 14, 0, TAU); boya(ctx, go, '#e0bd6c', { r: '#a8843a', dx: 2, dy: 0 }, KONTUR, lw);
  ctx.restore();
  // anahtar deliği + anahtar
  ctx.fillStyle = '#1a120c'; ctx.beginPath(); ctx.arc(0, 30, 6, 0, TAU); ctx.fill(); ctx.fillRect(-3, 30, 6, 16);
  if (o.anahtar !== false) {
    const a = o.aci || 0, cw = Math.max(0.12, Math.abs(Math.cos(a)));
    ctx.save(); ctx.translate(0, 34);
    const gov = new Path2D(); gov.roundRect(-4, -4, 8, 40, 3); boya(ctx, gov, '#b9b3a8', { r: '#8f897e', dx: 1.5, dy: 0 }, KONTUR, lw);
    ctx.save(); ctx.translate(0, 58); ctx.scale(cw, 1);
    const halka = new Path2D(); halka.arc(0, 0, 22, 0, TAU); halka.arc(0, 0, 9, 0, TAU, true);
    boya(ctx, halka, '#c8c2b6', { r: '#8f897e', dx: 3, dy: 0 }, KONTUR, lw / Math.max(cw, 0.4));
    ctx.restore();
    if (o.parla) isikTopu(ctx, 6, 50, 18, '#ffffff', 0.25);
    ctx.restore();
  }
}

// Gece: kapı kolu yavaşça iner (dışarıdan biri basıyor)
function insertKol(ctx, c, o = {}) {
  insertKilit(ctx, c, { kolAci: o.kolAci || 0, aci: o.aci || 0, anahtar: true });
  // kapı aralığından sızan ince ışık
  ctx.fillStyle = rgba('#d9c39a', 0.25 * (o.sizinti || 0)); ctx.fillRect(-200, -300, 8, 600);
}

// Makas: ay ışığında çelik makas, yastığa yayılmış saç tutamını dikine keser
function insertMakas(ctx, c, o = {}) {
  const lw = c.lw, k = c.k;
  const g = ctx.createLinearGradient(-200, -300, 200, 300); g.addColorStop(0, '#2a3352'); g.addColorStop(1, '#0d1122');
  ctx.fillStyle = g; ctx.fillRect(-250, -350, 500, 700);
  ctx.fillStyle = '#4c5574'; ctx.beginPath(); ctx.ellipse(-20, 40, 230, 170, -0.2, 0, TAU); ctx.fill();
  const kesAn = o.kesAn ?? 0.62, kes = clamp((k - kesAn) / 0.05);
  const KX = 30;
  ctx.save(); ctx.rotate(-0.32);
  // saç tutamı (yatay, dalgalı)
  const r = rng(12), teller = [];
  for (let i = 0; i < 34; i++) teller.push({ y: -26 + i * 1.6 + (r() - 0.5) * 2, f: r() * 6, renk: ['#5a3a2a', '#3d2518', '#2a1810', '#6e4a34'][i % 4] });
  const tel = (x0, x1, tl) => { ctx.beginPath(); for (let x = x0; x <= x1; x += 8) { const y = tl.y + Math.sin(x * 0.02 + tl.f) * 6 + Math.sin(x * 0.05 + tl.f * 2) * 2; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); };
  ctx.lineCap = 'round';
  for (const tl of teller) { ctx.strokeStyle = tl.renk; ctx.lineWidth = 3; tel(-320, KX, tl); }
  ctx.save(); ctx.translate(kes * 10, kes * 16); ctx.rotate(kes * 0.05);
  for (const tl of teller) { ctx.strokeStyle = tl.renk; ctx.lineWidth = 3; tel(KX, 320, tl); }
  ctx.restore();
  ctx.strokeStyle = rgba('#b9c8f4', 0.55); ctx.lineWidth = 1.4; for (let i = 0; i < 8; i++) { tel(-300, KX, teller[i * 4]); ctx.save(); ctx.translate(kes * 10, kes * 16); ctx.rotate(kes * 0.05); tel(KX, 300, teller[i * 4]); ctx.restore(); }
  // makas: uçlar aşağı, saçın üstünden iner
  const yak = anim(k, [[0, 0], [0.42, 1, eo]]);
  const ac = anim(k, [[0, 0.75], [0.42, 0.8], [0.52, 0.72], [kesAn, 0.02, ei], [0.82, 0.02], [0.92, 0.5], [1, 0.12, ei]]);
  ctx.save(); ctx.translate(KX, lerp(-260, -70, yak));
  for (const s of [-1, 1]) {
    ctx.save(); ctx.rotate(s * ac * 0.5);
    const bl = new Path2D(); bl.moveTo(-11, -4); bl.quadraticCurveTo(-6, 70, -1 * s, 128); bl.quadraticCurveTo(7, 60, 11, -4); bl.closePath();
    const gb = ctx.createLinearGradient(-11, 0, 11, 0); gb.addColorStop(0, '#f2f5fb'); gb.addColorStop(0.45, '#aeb7c9'); gb.addColorStop(1, '#5d6678');
    ctx.fillStyle = gb; ctx.fill(bl); ctx.strokeStyle = '#0a0c14'; ctx.lineWidth = lw * 1.1; ctx.stroke(bl);
    ctx.strokeStyle = rgba('#ffffff', 0.95); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5 * s, 4); ctx.lineTo(-1 * s, 122); ctx.stroke();
    // sap + halka
    ctx.fillStyle = '#1a1c24'; ctx.fillRect(-4.5, -40, 9, 38);
    const h = new Path2D(); h.ellipse(s * 14, -58, 17, 22, s * 0.3, 0, TAU); h.ellipse(s * 14, -58, 9, 13, s * 0.3, 0, TAU, true);
    ctx.fillStyle = '#1a1c24'; ctx.fill(h, 'evenodd'); ctx.strokeStyle = rgba('#9fb0e0', 0.8); ctx.lineWidth = 1.4; ctx.stroke(h);
    ctx.restore();
  }
  const vida = new Path2D(); vida.arc(0, 0, 6, 0, TAU); boya(ctx, vida, '#d6dbe6', null, '#000', lw);
  // makası tutan el (siluet + ay ışığı kenarı)
  ctx.fillStyle = '#04050a'; ctx.strokeStyle = rgba('#9fb0e0', 0.55); ctx.lineWidth = 2;
  const el = new Path2D(); el.moveTo(-34, -84); el.quadraticCurveTo(0, -70, 34, -84); el.lineTo(52, -560); el.lineTo(-40, -560); el.closePath();
  ctx.fill(el); ctx.stroke(el);
  ctx.restore();
  ctx.restore();
  if (kes > 0 && kes < 1) isikTopu(ctx, KX, 0, 60, '#dfe8ff', 0.55 * (1 - kes));
  isikTopu(ctx, -80, -180, 180, '#8fa4ff', 0.08);
}

// Kaynananın çantasından kırmızı iple bağlı saç tutamı kayar
function insertCanta(ctx, c, o = {}) {
  const lw = c.lw, k = c.k, t = c.T;
  // kapı pervazı + hırka
  ctx.fillStyle = '#efe6d8'; ctx.fillRect(-200, -300, 120, 600);
  ctx.fillStyle = '#6b4a3a'; ctx.fillRect(-80, -300, 280, 600);
  ctx.strokeStyle = rgba('#4f3428', 0.9); ctx.lineWidth = 1.5; for (let y = -300; y < 300; y += 9) { ctx.beginPath(); ctx.moveTo(-80, y); ctx.lineTo(200, y + 4); ctx.stroke(); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-80, -300); ctx.lineTo(-80, 300); ctx.stroke();
  // çanta
  const sal = Math.sin(t * 3) * 1.5 * (1 - k);
  ctx.save(); ctx.translate(30 + sal, 20);
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(0, -240, 60, -60); ctx.stroke();
  const ct = new Path2D(); ct.moveTo(-80, -60); ct.lineTo(90, -60); ct.quadraticCurveTo(102, 70, 70, 96); ct.lineTo(-62, 96); ct.quadraticCurveTo(-94, 70, -80, -60); ct.closePath();
  boya(ctx, ct, '#5a3a24', { r: '#3e2616', dx: 8, dy: 0 }, KONTUR, lw);
  ctx.save(); ctx.clip(ct); ctx.strokeStyle = '#b8873e'; ctx.lineWidth = 2; for (let x = -70; x < 90; x += 22) { ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 11, -30); ctx.lineTo(x, -10); ctx.lineTo(x - 11, -30); ctx.closePath(); ctx.stroke(); } ctx.restore();
  // ağız (açık): içi karanlık
  ctx.fillStyle = '#1a0f08'; ctx.beginPath(); ctx.ellipse(5, -60, 84, 10, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.stroke();
  // saç tutamı
  const cik = o.cik ? o.cik(k) : anim(k, [[0.1, 0], [0.45, 1, eo], [0.8, 1], [0.95, 0.15]]);
  if (cik > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -400, 400, 340); ctx.rect(-200, -60, 400, 300); ctx.clip();
    const uz = 30 + 150 * cik;
    ctx.translate(-10, -62);
    for (let i = 0; i < 14; i++) {
      const dx = (i - 7) * 1.6;
      ctx.strokeStyle = i % 2 ? '#3d2518' : '#26150c'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(dx * 0.4, 10); ctx.bezierCurveTo(dx - 20, -uz * 0.3, dx + 30, -uz * 0.6, dx * 2.2 - 40 * cik, -uz); ctx.stroke();
    }
    // kırmızı bağ
    ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 3.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-2 - 6 * cik, -uz * 0.36 + i * 4, 9, 3.4, -0.2, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(4, -uz * 0.36); ctx.bezierCurveTo(30, -uz * 0.3, 20, -uz * 0.1 + 20, 40, 10); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Duvar saati yakın plan
function insertSaat(ctx, c, o = {}) {
  desenliDuvar(ctx, -200, 200, -300, 300, '#ead6c0', '#d6bea2', 26, 'cicek', c.lw);
  saatCiz(ctx, 0, 0, 70, o.saat ?? 3.0, c.lw, c.T);
}

/* ---------- kapanış eskizi: kâğıt üzerinde karakalem + kırmızı kalem ---------- */
const ESKIZ = (() => {
  const r = rng(2024), cizgiler = [];
  const yol = (pts, renk, kal) => cizgiler.push({ pts, renk, kal });
  // saç tutamı (S kıvrımlı uzun teller)
  for (let i = 0; i < 11; i++) {
    const pts = [], dx = (i - 5) * 3.2;
    for (let j = 0; j <= 40; j++) { const u = j / 40; pts.push([-70 + dx * (1 - u * 0.6) + Math.sin(u * 5.5 + i * 0.3) * 18 * u + u * 40 + (r() - 0.5) * 0.8, -150 + u * 300 + (r() - 0.5) * 0.8]); }
    yol(pts, '#3e3936', 1.6 + r() * 0.8);
  }
  // kırmızı bağ (sarım)
  for (let i = 0; i < 5; i++) { const pts = []; for (let j = 0; j <= 24; j++) { const a = j / 24 * TAU; pts.push([-58 + Math.cos(a) * 20 + i * 0.6, -62 + i * 5 + Math.sin(a) * 5]); } yol(pts, '#b3202c', 2.4); }
  { const pts = []; for (let j = 0; j <= 30; j++) { const u = j / 30; pts.push([-40 + u * 60 + Math.sin(u * 8) * 6, -58 + u * 40 + Math.cos(u * 6) * 8]); } yol(pts, '#b3202c', 2.0); }
  // üçgen muska (katlanmış kâğıt), dikişli kenar
  const M = [[40, 20], [130, 20], [85, 105]];
  for (let s = 0; s < 3; s++) { const a = M[s], b = M[(s + 1) % 3], pts = []; for (let j = 0; j <= 20; j++) { const u = j / 20; pts.push([lerp(a[0], b[0], u) + (r() - 0.5) * 1.2, lerp(a[1], b[1], u) + (r() - 0.5) * 1.2]); } yol(pts, '#3e3936', 2.2); }
  for (let s = 0; s < 3; s++) { const a = M[s], b = M[(s + 1) % 3], c = [85, 48]; for (let j = 1; j < 9; j++) { const u = j / 9, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), ix = lerp(x, c[0], 0.12), iy = lerp(y, c[1], 0.12); yol([[ix, iy], [lerp(ix, x, 0.6), lerp(iy, y, 0.6)]], '#3e3936', 1.3); } }
  { const pts = []; for (let j = 0; j <= 30; j++) { const u = j / 30; pts.push([85 + Math.sin(u * 9) * 4, 20 - u * 70]); } yol(pts, '#b3202c', 1.8); }
  // gölge taramaları
  for (let i = 0; i < 9; i++) yol([[60 + i * 7, 112 + i * 0.4], [72 + i * 7, 96 + i * 0.4]], '#8a8480', 1.0);
  return cizgiler;
})();
function insertEskiz(ctx, c) {
  const k = c.k, t = c.T;
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(-300, -500, 600, 1000);
  const r = rng(5); ctx.fillStyle = rgba('#d9ceb6', 0.35); for (let i = 0; i < 400; i++) ctx.fillRect(-300 + r() * 600, -500 + r() * 1000, 1, 1);
  const top = ESKIZ.length, ilerle = clamp(k / 0.82) * top;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ESKIZ.forEach((cz, i) => {
    const f = clamp(ilerle - i); if (f <= 0) return;
    const n = Math.max(2, Math.floor(cz.pts.length * f));
    ctx.strokeStyle = cz.renk; ctx.lineWidth = cz.kal; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(cz.pts[0][0], cz.pts[0][1]); for (let j = 1; j < n; j++) ctx.lineTo(cz.pts[j][0], cz.pts[j][1]); ctx.stroke();
  });
  ctx.globalAlpha = 1;
}
