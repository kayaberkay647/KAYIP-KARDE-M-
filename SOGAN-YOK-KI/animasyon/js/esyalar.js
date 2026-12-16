// SOĞAN YOK Kİ — eşyalar ve efektler: çay bardağı, soğan, kara delik, saat, hayal ikonları, kayıt çerçevesi,
// stres bulutu, Photoshop seçim çerçevesi, ter damlası

function cayBardagi(ctx, x, y, s) {               // ince belli çay bardağı + tabak
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.13, 0, 0, Math.PI * 2); boya(ctx, '#e5463c', KONTUR, 4);
  const yol = () => { ctx.beginPath(); ctx.moveTo(-s * 0.32, -s); ctx.quadraticCurveTo(-s * 0.12, -s * 0.5, -s * 0.3, -s * 0.06); ctx.lineTo(s * 0.3, -s * 0.06); ctx.quadraticCurveTo(s * 0.12, -s * 0.5, s * 0.32, -s); };
  yol(); ctx.closePath(); boya(ctx, 'rgba(255,255,255,0.55)', null, 0);
  ctx.save(); yol(); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#c0532a'; ctx.fillRect(-s, -s * 0.82, 2 * s, s); ctx.restore();
  yol(); boya(ctx, null, KONTUR, 4);
  ctx.restore();
}

// soğan: (x, y) = alt orta, s = yükseklik
function sogan(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  const w = s * 0.5;
  const govde = () => { ctx.beginPath(); ctx.moveTo(0, -s * 0.78); ctx.bezierCurveTo(w * 0.35, -s * 0.62, w * 1.05, -s * 0.5, w * 0.95, -s * 0.22);
    ctx.bezierCurveTo(w * 0.88, -s * 0.02, w * 0.4, 0, 0, 0); ctx.bezierCurveTo(-w * 0.4, 0, -w * 0.88, -s * 0.02, -w * 0.95, -s * 0.22);
    ctx.bezierCurveTo(-w * 1.05, -s * 0.5, -w * 0.35, -s * 0.62, 0, -s * 0.78); ctx.closePath(); };
  // filiz
  ctx.beginPath(); ctx.moveTo(-w * 0.08, -s * 0.74); ctx.quadraticCurveTo(-w * 0.2, -s * 0.95, -w * 0.05, -s * 1.05); ctx.quadraticCurveTo(w * 0.05, -s * 0.92, w * 0.08, -s * 0.74); ctx.closePath();
  boya(ctx, '#8cc063', KONTUR, Math.max(3, s * 0.04));
  govde(); boya(ctx, '#c98a4b', KONTUR, Math.max(4, s * 0.05));
  ctx.save(); govde(); ctx.clip();
  ctx.strokeStyle = '#a86c35'; ctx.lineWidth = s * 0.03;
  for (const k of [-0.55, -0.2, 0.2, 0.55]) { ctx.beginPath(); ctx.moveTo(0, -s * 0.76); ctx.quadraticCurveTo(k * w * 1.6, -s * 0.4, k * w * 0.5, 0); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-w * 0.45, -s * 0.38, w * 0.14, s * 0.13, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = s * 0.025; ctx.lineCap = 'round';
  for (const k of [-0.15, 0, 0.15]) { ctx.beginPath(); ctx.moveTo(k * w, 0); ctx.lineTo(k * w * 1.6, s * 0.06); ctx.stroke(); }
  ctx.restore();
}

// kara delik: yavaş dönen sarmal disk (olcek 0..1)
function karaDelik(ctx, x, y, r, olcek, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#120c1c'); g.addColorStop(0.55, '#3b2a5c'); g.addColorStop(1, 'rgba(120,96,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(-t * 0.9);
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = k * Math.PI / 2 + u * 4.2, rr = r * (0.18 + 0.72 * u); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.strokeStyle = 'rgba(190,170,235,0.55)'; ctx.lineWidth = r * 0.05; ctx.stroke();
  }
  daire(ctx, 0, 0, r * 0.2, '#0b0712', 5);
  ctx.restore();
}

// saat ikonu + "30 DK" yazısı
function saatIkonu(ctx, x, y, s, olcek, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.roundRect(-s * 1.1, -s * 0.9, s * 2.2, s * 2.25, s * 0.3); boya(ctx, '#fffaf0', KONTUR, 7);
  daire(ctx, 0, -s * 0.05, s * 0.62, '#ffffff', 6);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.09;
  const a = -Math.PI / 2 + (t % 6) * Math.PI / 3;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(0, -s * 0.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(Math.cos(a) * s * 0.4, -s * 0.05 + Math.sin(a) * s * 0.4); ctx.stroke();
  // geçen süre dilimi
  ctx.fillStyle = 'rgba(229,56,59,0.25)'; ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.arc(0, -s * 0.05, s * 0.58, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill();
  yaziKonturlu(ctx, '30 DK', 0, s * 0.92, s * 0.48, STIL.kirmizi, s * 0.05);
  ctx.restore();
}

// hayal ikonları: ev, araba, yıldız (soluk = 0 renkli … 1 gri)
function hayalEv(ctx, x, y, s, soluk) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.rect(-s * 0.5, -s * 0.5, s, s * 0.7); boya(ctx, renkKar('#f6c26b', '#c9c5bf', soluk), KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-s * 0.65, -s * 0.45); ctx.lineTo(0, -s * 0.95); ctx.lineTo(s * 0.65, -s * 0.45); ctx.closePath(); boya(ctx, renkKar('#d9574a', '#a9a5a0', soluk), KONTUR, 5);
  ctx.beginPath(); ctx.rect(-s * 0.12, -s * 0.15, s * 0.24, s * 0.35); boya(ctx, renkKar('#8a5a3c', '#8f8b86', soluk), KONTUR, 4);
  ctx.restore();
}
function hayalAraba(ctx, x, y, s, soluk) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-s * 0.75, 0); ctx.lineTo(-s * 0.75, -s * 0.3); ctx.lineTo(-s * 0.4, -s * 0.32); ctx.lineTo(-s * 0.2, -s * 0.6); ctx.lineTo(s * 0.35, -s * 0.6); ctx.lineTo(s * 0.55, -s * 0.32); ctx.lineTo(s * 0.75, -s * 0.28); ctx.lineTo(s * 0.75, 0); ctx.closePath();
  boya(ctx, renkKar('#4f86c6', '#b5b1ac', soluk), KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-s * 0.14, -s * 0.52); ctx.lineTo(s * 0.3, -s * 0.52); ctx.lineTo(s * 0.44, -s * 0.33); ctx.lineTo(-s * 0.3, -s * 0.33); ctx.closePath(); boya(ctx, renkKar('#bfe0f4', '#d8d5d0', soluk), KONTUR, 4);
  for (const k of [-0.42, 0.42]) daire(ctx, k * s, 0, s * 0.16, '#36363c', 4);
  ctx.restore();
}
function hayalYildiz(ctx, x, y, s, soluk) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.22 : s * 0.5; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); boya(ctx, renkKar('#ffd23f', '#c9c5bf', soluk), KONTUR, 5);
}

// kayıt çerçevesi: köşe çizgileri + yavaşça nabız atan kırmızı nokta + "KAYIT"
function kayitCercevesi(ctx, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa * 0.9;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const m = 60, L = 80;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke();
  }
  const nabiz = 0.6 + 0.4 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 0.7));
  ctx.globalAlpha = alfa * nabiz; daire(ctx, 112, 128, 16, '#e5383b', 4);
  ctx.globalAlpha = alfa * 0.9; yaziKonturlu(ctx, 'KAYIT', 142, 130, 40, '#ffffff', 4, 'left');
  ctx.restore();
}

// stres bulutu (yağmurlu), olcek 0..1
function stresBulutu(ctx, x, y, s, olcek, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.strokeStyle = '#7fb8e0'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const u = ((t * 0.9 + k * 0.37) % 1), dx = (k - 2) * s * 0.28;
    ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.moveTo(dx - u * s * 0.05, s * 0.35 + u * s * 0.6); ctx.lineTo(dx - u * s * 0.05 - s * 0.04, s * 0.35 + u * s * 0.6 + s * 0.16); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  daireKumesi(ctx, [[-s * 0.5, s * 0.05, s * 0.32], [-s * 0.12, -s * 0.18, s * 0.42], [s * 0.35, -s * 0.02, s * 0.36], [s * 0.05, s * 0.15, s * 0.3], [s * 0.7, s * 0.14, s * 0.24]], '#8f96a3', 6);
  ctx.beginPath(); ctx.moveTo(s * 0.1, s * 0.25); ctx.lineTo(-s * 0.06, s * 0.52); ctx.lineTo(s * 0.06, s * 0.52); ctx.lineTo(-s * 0.08, s * 0.8); ctx.lineTo(s * 0.2, s * 0.45); ctx.lineTo(s * 0.08, s * 0.45); ctx.lineTo(s * 0.2, s * 0.25); ctx.closePath();
  boya(ctx, STIL.sari, KONTUR, 5);
  ctx.restore();
}

// Photoshop seçim çerçevesi: yavaş akan kesik çizgi
function secimCercevesi(ctx, x, y, w, h, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.lineWidth = 5; ctx.setLineDash([18, 14]);
  ctx.strokeStyle = '#ffffff'; ctx.lineDashOffset = -t * 20; ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#2a1d18'; ctx.lineDashOffset = -t * 20 + 16; ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);
  for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { ctx.beginPath(); ctx.rect(a - 9, b - 9, 18, 18); boya(ctx, '#ffffff', KONTUR, 4); }
  ctx.restore();
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter / gözyaşı
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// "UMUT" pili: doluluk 0..1 (yeşil → kırmızı), altında yüzde
function umutPili(ctx, x, y, s, doluluk, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const w = 2.4 * s, h = 1.9 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.06 * s, -h / 2 + 0.08 * s, w, h, 0.2 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.2 * s); boya(ctx, '#fffaf0', KONTUR, 0.06 * s);
  const bw = 1.7 * s, bh = 0.72 * s, by = -0.3 * s;
  ctx.beginPath(); ctx.roundRect(bw / 2, by - bh * 0.2, 0.14 * s, bh * 0.4, 0.04 * s); boya(ctx, '#d8cfc4', KONTUR, 0.05 * s);
  ctx.beginPath(); ctx.roundRect(-bw / 2, by - bh / 2, bw, bh, 0.1 * s); boya(ctx, '#efe6da', KONTUR, 0.06 * s);
  const d = sinirla(doluluk), renk = d > 0.5 ? '#7cc46a' : d > 0.2 ? '#f2cd5c' : '#e3625f';
  if (d > 0.005) { ctx.beginPath(); ctx.roundRect(-bw / 2 + 0.08 * s, by - bh / 2 + 0.08 * s, (bw - 0.16 * s) * d, bh - 0.16 * s, 0.05 * s); ctx.fillStyle = renk; ctx.fill(); }
  ctx.font = `800 ${0.34 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR;
  ctx.fillText('UMUT  %' + Math.round(d * 100), 0, 0.5 * s);
  ctx.restore();
}
