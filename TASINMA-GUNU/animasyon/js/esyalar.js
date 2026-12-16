// TAŞINMA GÜNÜ — eşyalar: mikrofon, buzdolabı (iple), kurutma makinesi, kamyonet, çay bardağı, melek halesi/kanat,
// nota, bağırma balonu

// elde mikrofon (el noktasından yukarı doğru)
function mikrofon(ctx, el, R, aci = -0.35) {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(aci);
  ctx.beginPath(); ctx.moveTo(-0.09 * R, 0.25 * R); ctx.lineTo(0.09 * R, 0.25 * R); ctx.lineTo(0.13 * R, -0.75 * R); ctx.lineTo(-0.13 * R, -0.75 * R); ctx.closePath();
  boya(ctx, '#2c2c32', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.roundRect(-0.15 * R, -0.85 * R, 0.3 * R, 0.14 * R, 0.04 * R); boya(ctx, '#9aa0a8', KONTUR, LW * 0.6);
  daire(ctx, 0, -1.02 * R, 0.24 * R, '#b9bec6', LW * 0.8);
  ctx.strokeStyle = rgba('#5a6068', 0.8); ctx.lineWidth = 0.025 * R;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.08 * R, -1.22 * R); ctx.lineTo(k * 0.08 * R, -0.82 * R); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.22 * R, -1.02 * R + k * 0.08 * R); ctx.lineTo(0.22 * R, -1.02 * R + k * 0.08 * R); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(-0.08 * R, -1.1 * R, 0.06 * R, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// buzdolabı: (x, y) = alt orta, s = yükseklik; ip = 0…1 (sarılan ip bantları)
function buzdolabi(ctx, x, y, s, ip = 0, aci = 0) {
  const w = s * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(-w / 2, -s, w, s, s * 0.04); boya(ctx, '#f4f6f8', KONTUR, 6);
  ctx.fillStyle = '#dfe5ea'; ctx.fillRect(w * 0.28, -s + 6, w * 0.2 - 6, s - 12);
  ctx.beginPath(); ctx.moveTo(-w / 2, -s * 0.66); ctx.lineTo(w / 2, -s * 0.66); boya(ctx, null, KONTUR, 5);
  for (const [y0, h] of [[-s * 0.9, s * 0.16], [-s * 0.58, s * 0.3]]) { ctx.beginPath(); ctx.roundRect(-w * 0.36, y0, w * 0.07, h, 4); boya(ctx, '#b9bec6', KONTUR, 4); }
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-w * 0.2, -s * 0.95, w * 0.07, s * 0.25);
  // ip bantları
  const bantlar = [-s * 0.82, -s * 0.5, -s * 0.18];
  bantlar.forEach((by, i) => {
    const u = sinirla(ip * 3 - i); if (u <= 0) return;
    ctx.beginPath(); ctx.moveTo(-w / 2 - 6, by); ctx.lineTo(-w / 2 - 6 + (w + 12) * u, by + 10 * u);
    ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = '#c8a46a'; ctx.lineWidth = 11; ctx.stroke();
    ctx.setLineDash([8, 10]); ctx.strokeStyle = '#a98446'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
  });
  if (ip >= 1) { daire(ctx, w / 2 + 6, -s * 0.5 + 10, 14, '#c8a46a', 5); }
  ctx.restore();
}

// kurutma makinesi: (x, y) = alt orta, s = yükseklik
function kurutmaMakinesi(ctx, x, y, s, aci = 0, etiket = true) {
  const w = s * 0.9;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(-w / 2, -s, w, s, s * 0.06); boya(ctx, '#f4f6f8', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-w / 2, -s * 0.8); ctx.lineTo(w / 2, -s * 0.8); boya(ctx, null, KONTUR, 4);
  for (let k = 0; k < 3; k++) daire(ctx, w * (0.12 + k * 0.1), -s * 0.9, s * 0.035, k ? '#9aa0a8' : '#6cc15a', 4);
  ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.27, 0, Math.PI * 2); boya(ctx, '#c9ccd2', KONTUR, 6);
  ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.19, 0, Math.PI * 2); boya(ctx, '#a9cbe6', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-s * 0.07, -s * 0.47, s * 0.04, s * 0.08, 0.6, 0, Math.PI * 2); ctx.fill();
  if (etiket) {                                   // ağırlık etiketi
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.42, -s * 0.8); ctx.lineTo(w * 0.52, -s * 0.66); ctx.stroke();
    ctx.save(); ctx.translate(w * 0.52, -s * 0.6); ctx.rotate(0.18);
    ctx.beginPath(); ctx.roundRect(-s * 0.16, -s * 0.07, s * 0.32, s * 0.15, 6); boya(ctx, '#ffe58a', KONTUR, 4);
    ctx.font = `800 ${s * 0.1}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText('60 KG', 0, s * 0.005);
    ctx.restore();
  }
  ctx.restore();
}

// kamyonet (yandan, burnu solda): (x, y) = ön tampon / yer hizası, s = ölçek; t: tekerlek dönüşü
function kamyon(ctx, x, y, s, don, yuk = true, arkaKatman = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // kasa
  ctx.beginPath(); ctx.rect(150, -120, 430, 40); boya(ctx, '#4a4a52', KONTUR, 6);
  if (yuk) {
    buzdolabi(ctx, 520, -150, 250, 1);
    koli(ctx, 250, -150, 120, 95, 'KİTAP'); koli(ctx, 360, -150, 100, 80, 'TABAK'); koli(ctx, 300, -245, 110, 80, 'OYUNCAK');
    kurutmaMakinesi(ctx, 420, -230, 80, 0, false);
  }
  if (arkaKatman) arkaKatman(ctx);
  ctx.beginPath(); ctx.rect(170, -165, 410, 40); boya(ctx, '#b88452', KONTUR, 6);
  ctx.strokeStyle = '#8f6236'; ctx.lineWidth = 4; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(170 + k * 82, -163); ctx.lineTo(170 + k * 82, -127); ctx.stroke(); }
  // kabin
  ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, -230); ctx.quadraticCurveTo(10, -300, 70, -305); ctx.lineTo(175, -305); ctx.lineTo(175, -80); ctx.closePath();
  boya(ctx, '#4f80c4', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(22, -225); ctx.quadraticCurveTo(30, -280, 75, -283); ctx.lineTo(150, -283); ctx.lineTo(150, -205); ctx.lineTo(22, -205); ctx.closePath(); boya(ctx, '#bfe0f4', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.moveTo(40, -215); ctx.lineTo(70, -275); ctx.lineTo(90, -275); ctx.lineTo(60, -215); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(100, -200); ctx.lineTo(100, -90); boya(ctx, null, KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(110, -175, 30, 10, 4); boya(ctx, '#c9ccd2', KONTUR, 3);
  ctx.beginPath(); ctx.roundRect(-14, -110, 40, 34, 8); boya(ctx, '#9aa0a8', KONTUR, 5);
  daire(ctx, 10, -140, 14, '#ffe58a', 4);
  // tekerlekler
  for (const tx of [90, 470]) {
    daire(ctx, tx, -42, 48, '#36363c', 6); daire(ctx, tx, -42, 22, '#c9ccd2', 5);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4;
    for (let k = 0; k < 3; k++) { const a = don + k * Math.PI * 2 / 3; ctx.beginPath(); ctx.moveTo(tx, -42); ctx.lineTo(tx + Math.cos(a) * 20, -42 + Math.sin(a) * 20); ctx.stroke(); }
  }
  ctx.restore();
}

function cayBardagi(ctx, x, y, s) {               // ince belli çay bardağı + tabak
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.13, 0, 0, Math.PI * 2); boya(ctx, '#e5463c', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-s * 0.32, -s); ctx.quadraticCurveTo(-s * 0.12, -s * 0.5, -s * 0.3, -s * 0.06); ctx.lineTo(s * 0.3, -s * 0.06); ctx.quadraticCurveTo(s * 0.12, -s * 0.5, s * 0.32, -s); ctx.closePath();
  boya(ctx, 'rgba(255,255,255,0.55)', KONTUR, 4);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#c0532a'; ctx.fillRect(-s, -s * 0.82, 2 * s, s); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-s * 0.32, -s); ctx.quadraticCurveTo(-s * 0.12, -s * 0.5, -s * 0.3, -s * 0.06); ctx.lineTo(s * 0.3, -s * 0.06); ctx.quadraticCurveTo(s * 0.12, -s * 0.5, s * 0.32, -s); boya(ctx, null, KONTUR, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-s * 0.1 + k * s * 0.22, -s * 1.1); ctx.quadraticCurveTo(-s * 0.25 + k * s * 0.22, -s * 1.35, -s * 0.05 + k * s * 0.22, -s * 1.6); ctx.stroke(); }
  ctx.restore();
}

// melek: kanatlar (gövdenin arkasında) ve hale
function kanatlar(ctx, x, y, s, cirp) {
  for (const sg of [-1, 1]) {
    ctx.save(); ctx.translate(x + sg * 0.5 * s, y); ctx.rotate(sg * (0.25 + 0.12 * cirp));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sg * 0.9 * s, -1.1 * s, sg * 1.9 * s, -0.6 * s, sg * 1.75 * s, 0.1 * s);
    ctx.quadraticCurveTo(sg * 1.45 * s, 0.25 * s, sg * 1.35 * s, 0.5 * s); ctx.quadraticCurveTo(sg * 1.0 * s, 0.45 * s, sg * 0.85 * s, 0.75 * s);
    ctx.quadraticCurveTo(sg * 0.4 * s, 0.6 * s, 0, 0.3 * s); ctx.closePath();
    boya(ctx, '#ffffff', KONTUR, LW);
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 0.06 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sg * 0.4 * s, -0.05 * s); ctx.quadraticCurveTo(sg * 1.0 * s, -0.5 * s, sg * 1.5 * s, -0.2 * s); ctx.stroke();
    ctx.restore();
  }
}
function hale(ctx, x, y, s) {
  ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.3, 0, 0, Math.PI * 2);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = s * 0.3; ctx.stroke(); ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = s * 0.16; ctx.stroke();
}

function nota(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.22, -0.4, 0, Math.PI * 2); boya(ctx, KONTUR, null, 0);
  ctx.beginPath(); ctx.moveTo(s * 0.26, -0.05 * s); ctx.lineTo(s * 0.26, -s); ctx.quadraticCurveTo(s * 0.6, -0.8 * s, s * 0.55, -0.5 * s); boya(ctx, null, KONTUR, s * 0.1);
  ctx.restore();
}

// köşeli bağırma balonu (içinde kısa yazı)
function bagirmaBalonu(ctx, x, y, w, h, kx, ky, olcek, metin, renk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const n = 16, ux = (kx - x) / olcek, uy = (ky - y) / olcek, ka = Math.atan2(uy, ux);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, r = i % 2 ? 0.82 : 1.0;
    const px = Math.cos(a) * w / 2 * r, py = Math.sin(a) * h / 2 * r;
    let d = Math.abs(((a - ka + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 0.2) { ctx.lineTo(ux, uy); continue; }
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); boya(ctx, renk, KONTUR, 7);
  if (metin) yaziKonturlu(ctx, metin, 0, 4, Math.min(h * 0.34, w * 0.9 / Math.max(3, metin.length) * 1.7), STIL.kirmizi, h * 0.03);
  ctx.restore();
}
