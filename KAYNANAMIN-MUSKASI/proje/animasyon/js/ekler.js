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

/* =========================================================================
   2. BÖLÜM ARA ÇEKİMLERİ
   ========================================================================= */
// Saten kumaş zemini (gelinlik)
function satenZemin(ctx, t) {
  const g = ctx.createLinearGradient(-200, -300, 200, 300); g.addColorStop(0, '#fbf7f1'); g.addColorStop(1, '#e2d8cc');
  ctx.fillStyle = g; ctx.fillRect(-260, -400, 520, 800);
  for (let i = -6; i < 8; i++) {
    const x = i * 46 + Math.sin(i * 1.7) * 12;
    const gr = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, i % 2 ? 'rgba(255,255,255,0.55)' : 'rgba(180,165,150,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 22, -400); ctx.bezierCurveTo(x + 10, -100, x - 30, 100, x - 10, 400); ctx.lineTo(x + 30, 400); ctx.bezierCurveTo(x + 10, 100, x + 50, -100, x + 22, -400); ctx.closePath(); ctx.fill();
  }
}
// Kırmızı iplikle dikilmiş üçgen kabartı. dikis: görünen dikiş oranı (soldan), yeni: parlak taze dikiş
function astarKabarti(ctx, lw, o = {}) {
  const A = [[-52, -14], [52, -14], [0, 66]];
  // kabartı gölgesi
  ctx.save(); ctx.filter = 'blur(6px)';
  ctx.fillStyle = 'rgba(120,100,85,0.35)'; cokgen(ctx, A.map(([x, y]) => [x + 4, y + 8])); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; cokgen(ctx, A.map(([x, y]) => [x - 3, y - 4])); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = rgba('#c9bcae', 0.9); ctx.lineWidth = 1.2; cokgen(ctx, A); ctx.stroke();
  // dikişler
  const nokta = []; for (let s = 0; s < 3; s++) { const a = A[s], b = A[(s + 1) % 3]; for (let j = 0; j < 9; j++) { const u = j / 9; nokta.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); } }
  const n = Math.floor(nokta.length * clamp(o.dikis ?? 1));
  ctx.strokeStyle = o.yeni ? '#d8121f' : '#b3121f'; ctx.lineWidth = o.yeni ? 2.6 : 2.2; ctx.lineCap = 'round';
  for (let i = nokta.length - n; i < nokta.length; i++) {
    const [x, y] = nokta[i], [cx, cy] = [0, 13];
    const dx = (x - cx), dy = (y - cy), l = Math.hypot(dx, dy) || 1;
    ctx.beginPath(); ctx.moveTo(x - dx / l * 5, y - dy / l * 5); ctx.lineTo(x + dx / l * 5, y + dy / l * 5); ctx.stroke();
  }
  if (o.yeni) { ctx.strokeStyle = rgba('#ffb0b0', 0.6); ctx.lineWidth = 0.7; for (let i = 0; i < nokta.length; i += 2) { const [x, y] = nokta[i]; ctx.beginPath(); ctx.moveTo(x - 1.5, y - 1.5); ctx.lineTo(x + 1.5, y + 1.5); ctx.stroke(); } }
  // yarık + görünen muska ucu
  if (o.acik > 0) {
    ctx.fillStyle = '#4a3a2e'; ctx.beginPath(); ctx.moveTo(-46, -12); ctx.quadraticCurveTo(0, -12 + 12 * o.acik, 46, -12); ctx.quadraticCurveTo(0, -12 + 2 * o.acik, -46, -12); ctx.fill();
    ctx.save(); ctx.translate(0, -12 + 10 * o.acik); muskaCiz(ctx, 0, 0, 0.55, lw, { yari: true });
    ctx.restore();
  }
}
// Kumaşla sarılı, kırmızı iple dikilmiş üçgen muska. ac: kapağın açılması (0..1) → içinde saç tutamı
function muskaCiz(ctx, x, y, s, lw, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const T = [[-50, -30], [50, -30], [0, 52]];
  const p = new Path2D(); p.moveTo(...T[0]); p.lineTo(...T[1]); p.lineTo(...T[2]); p.closePath();
  boya(ctx, p, '#7d6a4a', { r: '#5c4c32', dx: 3, dy: 0 }, KONTUR, lw / s * 1.2);
  ctx.save(); ctx.clip(p); ctx.fillStyle = rgba('#3a2e1e', 0.25); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(-40 + i * 11, -10 + (i % 3) * 14, 6, 3, 0.4, 0, TAU); ctx.fill(); } ctx.restore();
  if (!o.yari) {
    ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3]; for (let j = 1; j < 8; j++) { const u = j / 8, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u); const ix = lerp(px, 0, 0.12), iy = lerp(py, -3, 0.12); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(px + (px - ix) * 0.4, py + (py - iy) * 0.4); ctx.stroke(); } }
    ctx.beginPath(); ctx.moveTo(-50, -30); ctx.quadraticCurveTo(0, 10, 0, 52); ctx.moveTo(50, -30); ctx.quadraticCurveTo(0, 10, 0, 52); ctx.lineWidth = 1.6; ctx.stroke();
  }
  const ac = clamp(o.ac || 0);
  if (ac > 0) { // kapak açılır: içinde sararmış kâğıt, mürekkep karalamalar ve kıvrılmış saç
    const ic = new Path2D(); ic.moveTo(-42, -24); ic.lineTo(42, -24); ic.lineTo(0, 44); ic.closePath();
    ctx.globalAlpha = ac; boya(ctx, ic, '#e8d7ab', { r: '#cdb987', dx: 2, dy: 0 }, KONTUR, lw / s);
    ctx.save(); ctx.clip(ic); ctx.strokeStyle = rgba('#2a1e14', 0.75); ctx.lineWidth = 1.2;
    const r = rng(31); for (let i = 0; i < 7; i++) { const yy = -16 + i * 7; ctx.beginPath(); ctx.moveTo(-30 + i * 2, yy); for (let x = -30 + i * 2; x < 30 - i * 3; x += 4) ctx.lineTo(x, yy + (r() - 0.5) * 3); ctx.stroke(); }
    ctx.restore();
    const sacK = clamp((ac - 0.35) / 0.4);
    if (sacK > 0) { ctx.globalAlpha = sacK; ctx.lineWidth = 1.5;
      for (let i = 0; i < 16; i++) { ctx.strokeStyle = i % 2 ? '#3d2518' : '#26150c'; ctx.beginPath(); for (let a = 0; a <= 1; a += 0.04) { const rr = 6 + a * 18 + i * 0.5, an = a * 9 + i * 0.4; const px = Math.cos(an) * rr * 0.9, py = 2 + Math.sin(an) * rr * 0.55; a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); }
      ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, 2, 8, 3, 0.3, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // açılan kapak (yukarı katlanır)
    ctx.save(); ctx.translate(0, -30); ctx.scale(1, lerp(1, -0.55, ac));
    const kp = new Path2D(); kp.moveTo(-50, 0); kp.lineTo(50, 0); kp.lineTo(0, 30); kp.closePath();
    boya(ctx, kp, '#8a7552', { r: '#5c4c32', dx: 2, dy: 0 }, KONTUR, lw / s);
    ctx.restore();
  }
  ctx.restore();
}
// Ara çekim: gelinliğin beli, kabartı ve dikiş. o: { dikis, yeni, acik, makas:{x,ac}, parmak, el(ten) }
function insertAstar(ctx, c, o = {}) {
  satenZemin(ctx, c.T);
  // inci kemer
  for (let i = -10; i <= 10; i++) { const x = i * 22; const p = new Path2D(); p.arc(x, -96, 7, 0, TAU); boya(ctx, p, '#ffffff', { r: '#d8d2ca', dx: 2, dy: -1 }, rgba(KONTUR, 0.5), c.lw * 0.6); }
  ctx.strokeStyle = rgba('#cfc3b5', 0.9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-250, -84); ctx.lineTo(250, -84); ctx.stroke();
  astarKabarti(ctx, c.lw, o);
  if (o.makas) { // küçük nakış makası
    const m = o.makas; ctx.save(); ctx.translate(m.x, m.y ?? -14); ctx.rotate(-0.9);
    for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * m.ac * 0.35); const b = new Path2D(); b.moveTo(-3, -3); b.lineTo(46, -0.6 * s); b.lineTo(-3, 4); b.closePath(); boya(ctx, b, '#c9d0db', null, KONTUR, c.lw * 0.9);
      const h = new Path2D(); h.ellipse(-18, 7 * s, 10, 7, 0, 0, TAU); h.ellipse(-18, 7 * s, 6, 4, 0, 0, TAU, true); ctx.fillStyle = '#b89a52'; ctx.fill(h, 'evenodd'); ctx.strokeStyle = KONTUR; ctx.lineWidth = c.lw * 0.7; ctx.stroke(h); ctx.restore(); }
    ctx.fillStyle = '#e8ecf2'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
    ctx.restore();
  }
  if (o.el) { // titreyen el (Zeynep)
    const T = TASARIM.ZEYNEP, tt = c.T, x = o.el.x + Math.sin(tt * 23) * 1.2, y = o.el.y + Math.cos(tt * 19) * 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.el.a ?? 0.5);
    const kol = new Path2D(); kol.moveTo(-15, 20); kol.lineTo(-20, 180); kol.lineTo(22, 180); kol.lineTo(15, 20); kol.closePath(); boya(ctx, kol, '#fbf8f3', { r: '#e0d6cb', dx: 3, dy: 0 }, KONTUR, c.lw);
    const e = new Path2D(); e.moveTo(-13, 24); e.lineTo(-15, -2); e.quadraticCurveTo(-14, -26, 0, -28); e.quadraticCurveTo(14, -26, 15, -2); e.lineTo(13, 24); e.closePath(); boya(ctx, e, T.ten, { r: T.tenG, dx: 2, dy: 0 }, KONTUR, c.lw);
    ctx.strokeStyle = rgba(KONTUR, 0.4); ctx.lineWidth = c.lw * 0.6; for (const fx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(fx, -22); ctx.lineTo(fx, -8); ctx.stroke(); }
    ctx.restore();
  }
  if (o.parmak) { // Selin'in bastıran parmağı
    const T = TASARIM.SELIN, k = o.parmak;
    ctx.save(); ctx.translate(lerp(110, 26, k), lerp(-30, 18, k)); ctx.rotate(-1.1);
    const kol = new Path2D(); kol.moveTo(-14, 10); kol.lineTo(-18, 200); kol.lineTo(18, 200); kol.lineTo(14, 10); kol.closePath(); boya(ctx, kol, '#d9a43a', { r: '#b68427', dx: 3, dy: 0 }, KONTUR, c.lw);
    const e = new Path2D(); e.roundRect(-13, -14, 26, 30, 10); boya(ctx, e, T.ten, { r: T.tenG, dx: 2, dy: 0 }, KONTUR, c.lw);
    const f = new Path2D(); f.roundRect(-4, -38, 9, 28, 4.5); boya(ctx, f, T.ten, { r: T.tenG, dx: 1, dy: 0 }, KONTUR, c.lw);
    ctx.restore();
  }
}
// Ara çekim: Selin'in avucunda muska; ac ile açılır
function insertMuska(ctx, c, o = {}) {
  const T = TASARIM.SELIN;
  const g = ctx.createRadialGradient(0, -20, 10, 0, 0, 220); g.addColorStop(0, '#d8c4ac'); g.addColorStop(1, '#6a5646');
  ctx.fillStyle = g; ctx.fillRect(-260, -400, 520, 800);
  ctx.save(); ctx.translate(0, 60);
  const kol = new Path2D(); kol.moveTo(-34, 70); kol.lineTo(-44, 300); kol.lineTo(44, 300); kol.lineTo(34, 70); kol.closePath(); boya(ctx, kol, '#d9a43a', { r: '#b68427', dx: 5, dy: 0 }, KONTUR, c.lw);
  const avuc = new Path2D(); avuc.moveTo(-60, 0); avuc.quadraticCurveTo(-66, 60, -30, 80); avuc.lineTo(30, 80); avuc.quadraticCurveTo(66, 60, 60, 0); avuc.quadraticCurveTo(0, 18, -60, 0); avuc.closePath();
  boya(ctx, avuc, T.ten, { r: T.tenG, dx: 4, dy: 0 }, KONTUR, c.lw);
  for (let i = 0; i < 4; i++) { const f = new Path2D(); f.roundRect(-52 + i * 28, -26 + Math.abs(i - 1.5) * 6, 22, 40, 11); boya(ctx, f, T.ten, { r: T.tenG, dx: 2, dy: 0 }, KONTUR, c.lw); }
  ctx.restore();
  muskaCiz(ctx, 0, 10, 1.15, c.lw, { ac: o.ac || 0 });
}
// Ara çekim: komodin çekmecesi. ac: açıklık, muska: içinde mi, el: Zeynep'in eli muskayı bırakır (0..1)
function insertCekmece(ctx, c, o = {}) {
  const lw = c.lw;
  ctx.fillStyle = '#ead6c0'; ctx.fillRect(-260, -400, 520, 800);
  desenliDuvar(ctx, -260, 260, -400, -150, '#ead6c0', '#d6bea2', 26, 'cicek', lw);
  const govde = new Path2D(); govde.roundRect(-170, -150, 340, 420, 8); boya(ctx, govde, '#9a6a44', { r: '#7a4f30', dx: 8, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#5a3a22', 0.5); ctx.lineWidth = 1.2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-170, -130 + i * 46); ctx.bezierCurveTo(-60, -140 + i * 46, 60, -120 + i * 46, 170, -130 + i * 46); ctx.stroke(); }
  const ac = clamp(o.ac || 0), dy = ac * 90;
  // açılan çekmecenin içi (üstten görünüm)
  if (ac > 0.02) {
    const ic = new Path2D(); ic.moveTo(-140, -40); ic.lineTo(140, -40); ic.lineTo(150, -40 + dy); ic.lineTo(-150, -40 + dy); ic.closePath();
    boya(ctx, ic, '#6a4428', null, KONTUR, lw);
    ctx.save(); ctx.clip(ic);
    const fx = new Path2D(); fx.roundRect(-110, -36 + dy * 0.2, 60, dy * 0.6, 6); boya(ctx, fx, '#7b2d3a', null, KONTUR, lw * 0.8);
    const tr = new Path2D(); tr.roundRect(40, -30 + dy * 0.3, 80, 12, 5); boya(ctx, tr, '#3d2a20', null, KONTUR, lw * 0.8);
    if (o.muska) muskaCiz(ctx, -10, -40 + dy * 0.55, 0.62, lw, {});
    ctx.restore();
  }
  // çekmece önü
  const on = new Path2D(); on.roundRect(-150, -40 + dy, 300, 110, 6); boya(ctx, on, '#a6744a', { r: '#7d5232', dx: 5, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#5a3a22', 0.9); ctx.lineWidth = 2; const ic2 = new Path2D(); ic2.roundRect(-136, -28 + dy, 272, 86, 4); ctx.stroke(ic2);
  const top = new Path2D(); top.arc(0, 14 + dy, 11, 0, TAU); boya(ctx, top, '#d4ad5a', { r: '#a8843a', dx: 2, dy: 0 }, KONTUR, lw);
  // komodinin üstü
  kutuCiz(ctx, -186, -160, 372, 16, '#a6744a', '#7d5232', lw, 4);
  if (o.canta) { const p = new Path2D(); p.roundRect(40, -250, 120, 92, 14); boya(ctx, p, '#5a3a24', { r: '#3e2616', dx: 5, dy: 0 }, KONTUR, lw); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(60, -248); ctx.quadraticCurveTo(100, -330, 140, -248); ctx.stroke(); }
  if (o.el != null) { // Zeynep'in eli (beyaz dantel kol) muskayı bırakır
    const k = o.el, T = TASARIM.ZEYNEP;
    ctx.save(); ctx.translate(lerp(-230, -30, k), lerp(-300, -30 + dy * 0.3, k)); ctx.rotate(0.95);
    const kol = new Path2D(); kol.moveTo(-15, -30); kol.lineTo(-19, -300); kol.lineTo(19, -300); kol.lineTo(15, -30); kol.closePath(); boya(ctx, kol, '#fbf8f3', { r: '#e0d6cb', dx: 3, dy: 0 }, KONTUR, lw);
    ctx.save(); ctx.clip(kol); ctx.fillStyle = rgba('#e4dace', 0.9); for (let yy = -290; yy < -30; yy += 9) for (let xx = -16; xx < 18; xx += 9) { ctx.beginPath(); ctx.arc(xx + (yy % 2 ? 4 : 0), yy, 1.6, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = rgba('#d9cfc2', 1); ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 7, -30, 3.5, 0, PI); ctx.stroke(); }
    const e = new Path2D(); e.moveTo(-15, -30); e.lineTo(-18, 0); e.quadraticCurveTo(-17, 26, 0, 28); e.quadraticCurveTo(17, 26, 18, 0); e.lineTo(15, -30); e.closePath(); boya(ctx, e, T.ten, { r: T.tenG, dx: 3, dy: 0 }, KONTUR, lw);
    ctx.strokeStyle = rgba(KONTUR, 0.45); ctx.lineWidth = lw * 0.6; for (const fx of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(fx, 6); ctx.lineTo(fx, 22); ctx.stroke(); }
    if (k < 0.85) muskaCiz(ctx, 0, 40, 0.42, lw, {});
    ctx.restore();
  }
}
// Ara çekim: kaynananın eli iğneyle kırmızı ipliği satenden geçirir
function insertIgne(ctx, c, o = {}) {
  const t = c.t, lw = c.lw;
  satenZemin(ctx, c.T);
  astarKabarti(ctx, lw, { dikis: clamp(0.15 + t * 0.32), yeni: true });
  const fz = (t * 1.4) % 1, ust = fz < 0.5;
  const nx = 60 + Math.sin(fz * TAU) * 30, ny = -20 + (ust ? -1 : 1) * Math.sin(fz * PI) * 40;
  // iplik
  ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(30, 8); ctx.quadraticCurveTo(nx - 10, ny + 40, nx, ny); ctx.stroke();
  // iğne
  ctx.save(); ctx.translate(nx, ny); ctx.rotate(-0.7);
  ctx.strokeStyle = '#d6dbe4'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(30, 0); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-30, -0.8); ctx.lineTo(26, -0.8); ctx.stroke();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(-30, 0, 3, 1.2, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  // yaşlı el (hırka kolu)
  const N = TASARIM.NERMIN;
  ctx.save(); ctx.translate(nx + 20, ny - 10); ctx.rotate(2.3);
  const kol = new Path2D(); kol.moveTo(-17, 30); kol.lineTo(-22, 220); kol.lineTo(22, 220); kol.lineTo(17, 30); kol.closePath(); boya(ctx, kol, '#6b4a3a', { r: '#4f3428', dx: 4, dy: 0 }, KONTUR, lw);
  const e = new Path2D(); e.moveTo(-14, 32); e.lineTo(-16, 4); e.quadraticCurveTo(-15, -10, -6, -14); e.lineTo(10, -12); e.quadraticCurveTo(17, -6, 15, 8); e.lineTo(14, 32); e.closePath(); boya(ctx, e, N.ten, { r: N.tenG, dx: 2, dy: 0 }, KONTUR, lw);
  for (const [x, uz, a] of [[-7, 13, -0.4], [1, 15, -0.1]]) { ctx.save(); ctx.translate(x, -10); ctx.rotate(a); const f = new Path2D(); f.roundRect(-3.4, -uz, 6.8, uz + 3, 3.4); boya(ctx, f, N.ten, { r: N.tenG, dx: 1, dy: 0 }, KONTUR, lw); ctx.restore(); }
  ctx.fillStyle = '#e5b941'; ctx.fillRect(-11.5, -16, 7, 3);
  ctx.restore();
}

/* ---------- kapanış eskizleri (bölüme göre) ---------- */
function eskizUret(tohum, kur) { const r = rng(tohum), out = []; kur((pts, renk, kal) => out.push({ pts, renk, kal }), r); return out; }
const ESKIZ_2 = eskizUret(77, (yol, r) => {
  // iğne
  const ig = []; for (let j = 0; j <= 20; j++) { const u = j / 20; ig.push([-110 + u * 120 + (r() - 0.5) * 0.6, -120 + u * 70 + (r() - 0.5) * 0.6]); } yol(ig, '#3e3936', 2.6);
  { const p = []; for (let j = 0; j <= 20; j++) { const a = j / 20 * TAU; p.push([-104 + Math.cos(a) * 5, -117 + Math.sin(a) * 2.2]); } yol(p, '#3e3936', 1.6); }
  // iğneden sarkan uzun kırmızı iplik, muskaya dolanır
  { const p = []; for (let j = 0; j <= 80; j++) { const u = j / 80; p.push([-104 + u * 150 + Math.sin(u * 9) * 30 * (1 - u), -117 + u * 170 + Math.cos(u * 7) * 14]); } yol(p, '#b3202c', 2.2); }
  // muska
  const M = [[10, 30], [120, 30], [65, 125]];
  for (let s = 0; s < 3; s++) { const a = M[s], b = M[(s + 1) % 3], p = []; for (let j = 0; j <= 20; j++) { const u = j / 20; p.push([lerp(a[0], b[0], u) + (r() - 0.5), lerp(a[1], b[1], u) + (r() - 0.5)]); } yol(p, '#3e3936', 2.2); }
  for (let s = 0; s < 3; s++) { const a = M[s], b = M[(s + 1) % 3]; for (let j = 1; j < 9; j++) { const u = j / 9, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), ix = lerp(x, 65, 0.12), iy = lerp(y, 62, 0.12); yol([[ix, iy], [lerp(ix, x, 1.4), lerp(iy, y, 1.4)]], '#b3202c', 1.6); } }
  for (let i = 0; i < 9; i++) yol([[40 + i * 7, 132], [52 + i * 7, 116]], '#8a8480', 1.0);
});
function insertEskiz2(ctx, c) { eskizCiz(ctx, c, ESKIZ_2); }
function eskizCiz(ctx, c, liste) {
  const k = c.k;
  ctx.fillStyle = '#f2ead8'; ctx.fillRect(-300, -500, 600, 1000);
  const r = rng(5); ctx.fillStyle = rgba('#d9ceb6', 0.35); for (let i = 0; i < 400; i++) ctx.fillRect(-300 + r() * 600, -500 + r() * 1000, 1, 1);
  const ilerle = clamp(k / 0.8) * liste.length;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  liste.forEach((cz, i) => {
    const f = clamp(ilerle - i); if (f <= 0) return;
    const n = Math.max(2, Math.floor(cz.pts.length * f));
    ctx.strokeStyle = cz.renk; ctx.lineWidth = cz.kal; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(cz.pts[0][0], cz.pts[0][1]); for (let j = 1; j < n; j++) ctx.lineTo(cz.pts[j][0], cz.pts[j][1]); ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

/* =========================================================================
   3. BÖLÜM ARA ÇEKİMLERİ
   ========================================================================= */
// Bakır tas: annenin elleri tası devirir, su yay çizerek kaldırıma dökülür
function insertSuDokme(ctx, c, o = {}) {
  const lw = c.lw, k = c.k, t = c.t;
  const g = ctx.createLinearGradient(0, -300, 0, 300); g.addColorStop(0, '#d9cbb5'); g.addColorStop(0.55, '#c9c4bb'); g.addColorStop(1, '#a8a49c');
  ctx.fillStyle = g; ctx.fillRect(-260, -400, 520, 800);
  ctx.strokeStyle = rgba('#8c8882', 0.6); ctx.lineWidth = 2; for (let y = 80; y < 400; y += 34) { ctx.beginPath(); ctx.moveTo(-260, y); ctx.lineTo(260, y); ctx.stroke(); }
  const devir = anim(t, [[0.2, 0], [0.75, 1, eo]]);
  const H = TASARIM.HATICE;
  ctx.save(); ctx.translate(-60, -120); ctx.rotate(devir * 1.25);
  // eller + kollar
  for (const s of [-1, 1]) { const kol = new Path2D(); kol.moveTo(s * 50 - 14, 10); kol.lineTo(s * 70 - 20, 260); kol.lineTo(s * 70 + 20, 260); kol.lineTo(s * 50 + 14, 10); kol.closePath(); boya(ctx, kol, '#7f9a83', { r: '#647d68', dx: 4, dy: 0 }, KONTUR, lw);
    const e = new Path2D(); e.roundRect(s * 50 - 16, -14, 32, 34, 12); boya(ctx, e, H.ten, { r: H.tenG, dx: 2, dy: 0 }, KONTUR, lw); }
  // tas
  const tas = new Path2D(); tas.moveTo(-62, -30); tas.quadraticCurveTo(-58, 34, 0, 38); tas.quadraticCurveTo(58, 34, 62, -30); tas.closePath();
  const gt = ctx.createLinearGradient(-60, 0, 60, 0); gt.addColorStop(0, '#9a5a2a'); gt.addColorStop(0.4, '#e0a060'); gt.addColorStop(1, '#8a4a20');
  ctx.fillStyle = gt; ctx.fill(tas); ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.stroke(tas);
  ctx.fillStyle = rgba('#5a2a10', 0.3); for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-44 + (i % 7) * 14, -10 + Math.floor(i / 7) * 18, 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#c9803e'; ctx.beginPath(); ctx.ellipse(0, -30, 62, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (devir < 0.6) { ctx.fillStyle = rgba('#a8d0ea', 0.85); ctx.beginPath(); ctx.ellipse(0, -28, 56 * (1 - devir), 7, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  // su yayı + damlalar
  const akis = clamp((t - 0.45) / 0.9);
  if (akis > 0 && t < 2.1) {
    const sx = -60 + Math.cos(1.25) * 62, sy = -120 + Math.sin(1.25) * 62 - 20;
    ctx.strokeStyle = rgba('#cfe6f5', 0.85); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.lineWidth = 14 - i * 4; ctx.beginPath(); ctx.moveTo(sx + 10, sy); ctx.quadraticCurveTo(sx + 120, sy - 60, sx + 150 + i * 6, lerp(sy, 240, akis)); ctx.stroke(); }
    ctx.fillStyle = rgba('#e6f4fc', 0.9); for (let i = 0; i < 18; i++) { const u = (t * 2 + i / 18) % 1; ctx.beginPath(); ctx.arc(sx + 60 + u * 110 + Math.sin(i) * 14, sy - 40 + u * u * 280, 3, 0, TAU); ctx.fill(); }
  }
  if (t > 1.2) { const sp = clamp((t - 1.2) / 0.6); ctx.fillStyle = rgba('#d8ecf8', 0.8 * (1 - sp * 0.6)); for (let i = 0; i < 12; i++) { const a = -PI + i * PI / 11; ctx.beginPath(); ctx.arc(110 + Math.cos(a) * 60 * sp, 240 + Math.sin(a) * 30 * sp, 4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = rgba('#8fb4cc', 0.55); ctx.beginPath(); ctx.ellipse(110, 250, 90 * sp, 18 * sp, 0, 0, TAU); ctx.fill(); }
}
// Kaldırımdaki su birikintisi kararır ve gelinliğin eteğine doğru sürünür
function karaSuLeke(ctx, x, y, r, kara, t, tohum = 3) {
  ctx.save(); ctx.translate(x, y);
  const p = new Path2D(); const N = 40;
  for (let i = 0; i <= N; i++) { const a = i / N * TAU; const rr = r * (1 + 0.18 * Math.sin(a * 3 + tohum) + 0.1 * Math.sin(a * 7 + t * 0.8)); const px = Math.cos(a) * rr * 1.6, py = Math.sin(a) * rr * 0.5; i ? p.lineTo(px, py) : p.moveTo(px, py); }
  p.closePath();
  ctx.fillStyle = karis('#8fb4cc', '#050407', kara); ctx.globalAlpha = 0.85; ctx.fill(p); ctx.globalAlpha = 1;
  if (kara > 0.3) { ctx.save(); ctx.clip(p); const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, rgba('#3a2a5a', 0.4 * kara)); g.addColorStop(0.5, rgba('#1a4a3a', 0.3 * kara)); g.addColorStop(1, rgba('#4a1a2a', 0.4 * kara)); ctx.fillStyle = g; ctx.fillRect(-r * 2, -r, r * 4, r * 2); ctx.restore(); }
  ctx.fillStyle = rgba('#ffffff', 0.25 * (1 - kara * 0.6)); ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.12, r * 0.4, r * 0.06, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function insertKaraSu(ctx, c, o = {}) {
  const lw = c.lw, t = c.t;
  ctx.fillStyle = '#b5b1aa'; ctx.fillRect(-300, -400, 600, 800);
  ctx.strokeStyle = rgba('#8c8882', 0.9); ctx.lineWidth = 2.4;
  for (let y = -400; y < 400; y += 60) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(300, y); ctx.stroke(); for (let x = -300 + ((y / 60) % 2) * 50; x < 300; x += 100) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke(); } }
  const kara = anim(t, [[0.3, 0], [1.6, 1, sio]]);
  const r = lerp(70, 95, anim(t, [[0, 0], [2.4, 1]]));
  karaSuLeke(ctx, -40, 0, r, kara, c.T);
  // sürünen dallar (gelinliğe doğru)
  const uz = anim(t, [[0.9, 0], [2.4, 1, sio]]);
  if (uz > 0) { ctx.strokeStyle = '#060508'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.lineWidth = 8 - i; ctx.beginPath(); const y0 = -20 + i * 9; ctx.moveTo(60, y0); for (let j = 1; j <= 12; j++) { const u = j / 12 * uz; ctx.lineTo(60 + u * 96, y0 + Math.sin(u * 9 + i) * 10 + (i - 2.5) * u * 16); } ctx.stroke(); } }
  // kabarcıklar
  if (kara > 0.4) { ctx.strokeStyle = rgba('#3a3a46', 0.9); ctx.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const fz = (c.T * 1.3 + i * 0.37) % 1; ctx.globalAlpha = 1 - fz; ctx.beginPath(); ctx.arc(-80 + i * 18, -10 + Math.sin(i * 3) * 14, 2 + fz * 6, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; }
  // sağda gelinliğin eteği
  const e = new Path2D(); e.moveTo(300, -260); e.lineTo(168, -260); e.quadraticCurveTo(138, 0, 164, 260); e.lineTo(300, 260); e.closePath();
  boya(ctx, e, '#fbf8f3', { r: '#e0d6cb', dx: -6, dy: 0 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#d9cfc2', 1); ctx.lineWidth = 2; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.arc(156 + Math.abs(i) * 1.2, i * 36, 6, -PI / 2, PI / 2); ctx.stroke(); }
}
// Arabanın yan aynası: yansımada kararan su ve kapıdaki anne
function insertYanAyna(ctx, c, o = {}) {
  const lw = c.lw, t = c.t;
  ctx.fillStyle = '#f2f2ee'; ctx.fillRect(-300, -400, 600, 800);
  ctx.fillStyle = '#2e3a46'; ctx.fillRect(-300, -400, 600, 260);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-300, -140); ctx.lineTo(300, -140); ctx.stroke();
  const ay = new Path2D(); ay.moveTo(-150, -110); ay.quadraticCurveTo(-160, 90, -110, 110); ay.lineTo(150, 110); ay.quadraticCurveTo(175, -60, 130, -110); ay.closePath();
  boya(ctx, ay, '#f7f7f4', { r: '#d6dbe0', dx: 6, dy: 0 }, KONTUR, lw * 1.2);
  const cam = new Path2D(); cam.moveTo(-132, -92); cam.quadraticCurveTo(-140, 74, -100, 92); cam.lineTo(136, 92); cam.quadraticCurveTo(156, -50, 118, -92); cam.closePath();
  ctx.save(); ctx.clip(cam);
  ctx.save(); ctx.scale(-1, 1); // ayna: sağ-sol ters
  ctx.fillStyle = '#e6d8c2'; ctx.fillRect(-200, -120, 400, 120);
  ctx.fillStyle = '#4b5866'; ctx.fillRect(-30, -100, 44, 100); ctx.strokeStyle = '#8e959e'; ctx.lineWidth = 3; ctx.strokeRect(-30, -100, 44, 100);
  ctx.fillStyle = '#b5b1aa'; ctx.fillRect(-200, 0, 400, 120);
  kisi(ctx, 'HATICE', { x: -8, y: 2, s: 0.42, kiyafet: 'hatice', golge: 0, ifade: 'dehset', agizKapali: true, mikro: 0.3, eller: { sol: { x: -12, y: 20, on: true }, sag: { x: 12, y: 20, on: true } } });
  const kara = anim(t, [[0, 0.4], [1.2, 1]]);
  karaSuLeke(ctx, 40, 60, lerp(30, 46, anim(t, [[0, 0], [2, 1]])), kara, c.T, 5);
  ctx.restore();
  ctx.fillStyle = rgba('#ffffff', 0.18); ctx.beginPath(); ctx.moveTo(-132, 0); ctx.lineTo(-20, -92); ctx.lineTo(10, -92); ctx.lineTo(-132, 30); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = lw; ctx.stroke(cam);
}
// Bilekteki kırmızı ip: Zeynep'in parmakları düğümü çözmeye çalışır
function insertBilek(ctx, c, o = {}) {
  const lw = c.lw, t = c.t, Z0 = TASARIM.ZEYNEP;
  satenZemin(ctx, c.T);
  ctx.save(); ctx.rotate(-0.25);
  const kol = new Path2D(); kol.moveTo(-300, -40); kol.lineTo(-40, -44); kol.lineTo(-40, 44); kol.lineTo(-300, 40); kol.closePath();
  boya(ctx, kol, '#fbf8f3', { r: '#e0d6cb', dx: 0, dy: 6 }, KONTUR, lw);
  ctx.save(); ctx.clip(kol); ctx.fillStyle = rgba('#e4dace', 0.9); for (let x = -290; x < -40; x += 12) for (let y = -36; y < 40; y += 12) { ctx.beginPath(); ctx.arc(x + (y % 24 ? 6 : 0), y, 2, 0, TAU); ctx.fill(); } ctx.restore();
  const bil = new Path2D(); bil.moveTo(-44, -36); bil.lineTo(120, -40); bil.quadraticCurveTo(190, -42, 200, 0); bil.quadraticCurveTo(190, 44, 120, 42); bil.lineTo(-44, 36); bil.closePath();
  boya(ctx, bil, Z0.ten, { r: Z0.tenG, dx: 0, dy: 6 }, KONTUR, lw);
  ctx.strokeStyle = rgba(Z0.tenG, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 8); ctx.quadraticCurveTo(40, 14, 70, 8); ctx.stroke();
  // kırmızı ip: iki tur + düğüm + uçlar
  ctx.strokeStyle = '#c0141f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dx of [0, 12]) { ctx.beginPath(); ctx.moveTo(20 + dx, -38); ctx.quadraticCurveTo(26 + dx, 0, 20 + dx, 38); ctx.stroke(); }
  const cek = o.cek ? Math.sin(t * 9) * 4 * o.cek : 0;
  const d = new Path2D(); d.arc(28, -4 + cek * 0.3, 8, 0, TAU); boya(ctx, d, '#a8101a', null, KONTUR, lw);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, 2); ctx.quadraticCurveTo(50 + cek, 30, 40 + cek, 70); ctx.moveTo(26, 2); ctx.quadraticCurveTo(10 - cek, 34, 22 - cek, 72); ctx.stroke();
  ctx.restore();
  if (o.cek) { // diğer elin parmakları düğümü çeker
    ctx.save(); ctx.translate(70 + cek * 2, 110); ctx.rotate(-0.9);
    const kol2 = new Path2D(); kol2.moveTo(-14, 30); kol2.lineTo(-20, 300); kol2.lineTo(22, 300); kol2.lineTo(14, 30); kol2.closePath(); boya(ctx, kol2, '#fbf8f3', { r: '#e0d6cb', dx: 3, dy: 0 }, KONTUR, lw);
    const e = new Path2D(); e.roundRect(-16, -6, 32, 40, 12); boya(ctx, e, Z0.ten, { r: Z0.tenG, dx: 2, dy: 0 }, KONTUR, lw);
    for (const [x, uz] of [[-8, 26], [4, 30]]) { const f = new Path2D(); f.roundRect(x - 4, -uz, 8, uz + 4, 4); boya(ctx, f, Z0.ten, { r: Z0.tenG, dx: 1, dy: 0 }, KONTUR, lw); }
    ctx.restore();
  }
}
// Eşik: Zeynep'in beyaz ayakkabısı eski tahtaya basar, çatlaktan siyah mürekkepli kâğıt görünür
function insertEsik(ctx, c, o = {}) {
  const lw = c.lw, t = c.t;
  ctx.fillStyle = '#1a1210'; ctx.fillRect(-300, -400, 600, 330);
  isikTopu(ctx, 0, -200, 220, '#ff9a40', 0.18);
  const es = new Path2D(); es.rect(-300, -70, 600, 110); boya(ctx, es, '#4a3222', { r: '#2e1e14', dx: 0, dy: -10 }, KONTUR, lw);
  ctx.strokeStyle = rgba('#2a1a10', 0.9); ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-300, -55 + i * 17); ctx.bezierCurveTo(-100, -60 + i * 17, 100, -50 + i * 17, 300, -56 + i * 17); ctx.stroke(); }
  ctx.fillStyle = '#7a7268'; ctx.fillRect(-300, 40, 600, 360);
  // çatlak
  const at = anim(t, [[0.9, 0], [1.5, 1]]);
  ctx.strokeStyle = '#050304'; ctx.lineWidth = 3 + at * 4; ctx.beginPath(); ctx.moveTo(-160, -10); ctx.lineTo(-90, -4); ctx.lineTo(-40, -14); ctx.lineTo(20, -2); ctx.lineTo(90, -12); ctx.stroke();
  if (at > 0) { // aralıktan görünen kara yazılı kâğıt
    ctx.save(); ctx.globalAlpha = at; const k = new Path2D(); k.moveTo(-70, -8); k.lineTo(30, -12); k.lineTo(40, 6); k.lineTo(-62, 8); k.closePath(); boya(ctx, k, '#d9c9a0', null, KONTUR, lw * 0.7);
    ctx.save(); ctx.clip(k); ctx.strokeStyle = '#120c08'; ctx.lineWidth = 1.4; const r = rng(4); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60, -6 + i * 4); for (let x = -60; x < 36; x += 5) ctx.lineTo(x, -6 + i * 4 + (r() - 0.5) * 3); ctx.stroke(); } ctx.restore();
    ctx.restore();
  }
  // beyaz gelin ayakkabısı iner
  const in_ = anim(t, [[0.1, 0], [0.8, 1, eo]]);
  ctx.save(); ctx.translate(-20, lerp(-300, -86, in_));
  const ay = new Path2D(); ay.moveTo(-70, 10); ay.quadraticCurveTo(-80, -30, -30, -34); ay.lineTo(60, -24); ay.quadraticCurveTo(96, -14, 90, 14); ay.closePath();
  boya(ctx, ay, '#f4efe6', { r: '#d6cfc4', dx: 0, dy: -5 }, KONTUR, lw);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(40, -20, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 1; ctx.stroke();
  const etek = new Path2D(); etek.moveTo(-160, -300); etek.lineTo(160, -300); etek.lineTo(130, -30); etek.quadraticCurveTo(0, -10, -140, -30); etek.closePath(); boya(ctx, etek, '#fbf8f3', { r: '#e0d6cb', dx: 6, dy: 0 }, KONTUR, lw);
  ctx.restore();
}
const ESKIZ_3 = eskizUret(91, (yol, r) => {
  const tas = []; for (let j = 0; j <= 40; j++) { const a = PI + j / 40 * PI; tas.push([Math.cos(a) * 100 + (r() - 0.5), 20 - Math.sin(a) * 70 + (r() - 0.5)]); } yol(tas, '#3e3936', 2.4);
  const ag = []; for (let j = 0; j <= 50; j++) { const a = j / 50 * TAU; ag.push([Math.cos(a) * 100, 20 + Math.sin(a) * 20]); } yol(ag, '#3e3936', 2.0);
  for (let i = 0; i < 16; i++) { const y = 8 + i * 1.6, w = Math.sqrt(Math.max(0, 1 - ((y - 20) / 20) ** 2)) * 92; yol([[-w, y], [w, y + (r() - 0.5) * 2]], '#1e1a18', 1.6); }
  for (let i = 0; i < 6; i++) { const p = []; for (let j = 0; j <= 20; j++) { const u = j / 20; p.push([60 + u * 60 + i * 6, 34 + u * 90 + Math.sin(u * 8 + i) * 8]); } yol(p, '#1e1a18', 2.2); }
  { const p = []; for (let j = 0; j <= 60; j++) { const u = j / 60; p.push([-120 + u * 240 + Math.sin(u * 10) * 6, -60 + Math.sin(u * PI) * -30 + Math.cos(u * 14) * 6]); } yol(p, '#b3202c', 2.2); }
  for (let i = 0; i < 9; i++) yol([[-80 + i * 18, 108], [-68 + i * 18, 92]], '#8a8480', 1.0);
});
function insertEskiz3(ctx, c) { eskizCiz(ctx, c, ESKIZ_3); }
