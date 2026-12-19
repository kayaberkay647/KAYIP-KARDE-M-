// DÜNYA MALI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
// Hepsi sakin: titreme/parlama yok, hareketler yavaş.

// yuvarlak köşeli kart: üstte büyük yazı, altta küçük
function kart(ctx, x, y, w, h, renk, buyuk, kucuk, olcek, aci = 0, yaziRenk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.rotate(derece(aci));
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); boya(ctx, renk, KONTUR, 7);
  if (kucuk) {
    yaziKonturlu(ctx, buyuk, 0, -h * 0.12, h * 0.42, yaziRenk, 6);
    ctx.font = `800 ${h * 0.2}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR; ctx.fillText(kucuk, 0, h * 0.28);
  } else yaziKonturlu(ctx, buyuk, 0, 2, h * 0.5, yaziRenk, 6);
  ctx.restore();
}

// sekiz köşeli yıldız süsü (iki kare üst üste)
function sekizKose(ctx, x, y, s, renk) {
  ctx.save(); ctx.translate(x, y);
  for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); boya(ctx, renk, KONTUR, 3); ctx.restore(); }
  daire(ctx, 0, 0, s * 0.35, '#fbf3df', 3);
  ctx.restore();
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// unvan rozeti: madalya gibi yuvarlak uçlu kurdele + kart (VEKİL? BAŞKAN? …)
function rozet(ctx, x, y, metin, renk, olcek, aci = 0, boyut = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek * boyut, olcek * boyut);
  ctx.font = `800 54px ${YAZI_TIPI}`; const w = Math.max(200, ctx.measureText(metin).width + 70), h = 92;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 7, -h / 2 + 9, w, h, 46); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 46); boya(ctx, renk, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 36); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.stroke();
  yaziKonturlu(ctx, metin, 0, 3, 54, '#ffffff', 6);
  ctx.restore();
}

// fırtına bulutu (kızgın kadının başının üstünde; yağmur çizgileri yavaşça iner)
function firtinaBulutu(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#7a8aa0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const u = (t * 0.8 + k * 0.23) % 1, xx = -80 + k * 40; ctx.globalAlpha = alfa * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(xx - u * 10, 40 + u * 90); ctx.lineTo(xx - u * 10 - 6, 62 + u * 90); ctx.stroke(); }
  ctx.globalAlpha = alfa;
  daireKumesi(ctx, [[-70, 10, 48], [-20, -18, 60], [40, -6, 54], [86, 16, 40], [10, 26, 46]], '#5a6272', 7);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.ellipse(-30, -38, 26, 12, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// cep telefonu (kulağa tutulan eşya kancası)
const cepTel = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.roundRect(-0.2 * R, -0.62 * R, 0.4 * R, 0.78 * R, 0.08 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#5a6a8a'; ctx.fillRect(-0.14 * R, -0.54 * R, 0.28 * R, 0.56 * R);
  ctx.restore();
};
// @@ÖZEL
// askıda yeni palto (B eline bağlı; gövdenin önünde durur: "üstüne tutup aynada bakar")
const paltoAski = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0] - 0.45 * R, el[1]); ctx.scale(1.3, 1.3);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.05 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -0.12 * R, 0.1 * R, Math.PI, Math.PI * 2.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.85 * R, 0.25 * R); ctx.lineTo(0, 0); ctx.lineTo(0.85 * R, 0.25 * R); boya(ctx, null, '#8a5a34', 0.07 * R);
  ctx.beginPath(); ctx.moveTo(-0.85 * R, 0.25 * R); ctx.lineTo(-0.95 * R, 2.8 * R); ctx.lineTo(0.95 * R, 2.8 * R); ctx.lineTo(0.85 * R, 0.25 * R); ctx.quadraticCurveTo(0, 0.05 * R, -0.85 * R, 0.25 * R); ctx.closePath();
  boya(ctx, '#2e3e5a', KONTUR, LW * 0.6);
  ctx.beginPath(); ctx.moveTo(-0.55 * R, 0.15 * R); ctx.lineTo(0, 1.1 * R); ctx.lineTo(0.55 * R, 0.15 * R); ctx.quadraticCurveTo(0, 0.35 * R, -0.55 * R, 0.15 * R); ctx.closePath(); boya(ctx, '#e8dcc4', KONTUR, LW * 0.5);
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = 0.04 * R; ctx.beginPath(); ctx.moveTo(0, 1.1 * R); ctx.lineTo(0, 2.8 * R); ctx.stroke();
  for (let k = 0; k < 3; k++) daire(ctx, 0.12 * R, (1.4 + k * 0.45) * R, 0.07 * R, '#e0b850', LW * 0.3);
  ctx.restore();
};
// artık yemek tabağı (eğik; içindekiler düşer)
function artikTabak(ctx, x, y, s, aci) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 32, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
  for (const [dx, dy, r, c] of [[-40, -14, 20, '#c8783a'], [-5, -20, 16, '#e8c070'], [30, -12, 18, '#7ab04a'], [10, -4, 14, '#c8783a']]) { ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.6, 0.3, 0, Math.PI * 2); boya(ctx, c, KONTUR, 3); }
  ctx.restore();
}
// buruşmuş eski giysi (soluk renk)
function eskiGiysi(ctx, x, y, s, aci) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -40); ctx.quadraticCurveTo(-30, -70, 20, -50); ctx.quadraticCurveTo(90, -60, 100, 0); ctx.quadraticCurveTo(80, 50, 10, 46); ctx.quadraticCurveTo(-70, 60, -96, 10); ctx.closePath();
  boya(ctx, '#7a6a7a', KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 4;
  for (const p of [[[-60, -20], [-10, 0], [30, -20]], [[-40, 24], [20, 14], [70, 24]]]) { ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(60, -30); ctx.lineTo(120, -60); ctx.lineTo(130, -36); ctx.lineTo(80, -10); boya(ctx, '#6a5a6a', KONTUR, 4);
  ctx.restore();
}
// kum saati (u: 0..1 akan kum oranı)
function kumSaati(ctx, x, y, s, u, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-80, -130, 160, 20, 8); boya(ctx, '#8a5a34', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-80, 110, 160, 20, 8); boya(ctx, '#8a5a34', KONTUR, 5);
  for (const dx of [-70, 70]) tup(ctx, [[dx, -110], [dx, 110]], 9, '#8a5a34', false);
  const cam = new Path2D(); cam.moveTo(-54, -110); cam.lineTo(54, -110); cam.quadraticCurveTo(50, -30, 6, 0); cam.quadraticCurveTo(50, 30, 54, 110); cam.lineTo(-54, 110); cam.quadraticCurveTo(-50, 30, -6, 0); cam.quadraticCurveTo(-50, -30, -54, -110); cam.closePath();
  ctx.fillStyle = 'rgba(220,240,250,0.7)'; ctx.fill(cam);
  ctx.save(); ctx.clip(cam); ctx.fillStyle = '#e8c070';
  const ust = kar(-80, -10, u), alt = kar(105, 40, u);
  ctx.fillRect(-60, ust, 120, -8 - ust); ctx.beginPath(); ctx.moveTo(-60, 110); ctx.lineTo(-60, alt + 20); ctx.quadraticCurveTo(0, alt - 20, 60, alt + 20); ctx.lineTo(60, 110); ctx.closePath(); ctx.fill();
  if (u < 0.99) ctx.fillRect(-2.5, -4, 5, alt - 4);
  ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.stroke(cam);
  ctx.restore();
}
// terazi (iki kefe; yavaşça dengeye gelir)
function terazi(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  tup(ctx, [[0, -20], [0, 300]], 14, '#c9a046');
  ctx.beginPath(); ctx.moveTo(-110, 330); ctx.lineTo(110, 330); ctx.lineTo(70, 290); ctx.lineTo(-70, 290); ctx.closePath(); boya(ctx, '#c9a046', KONTUR, 5);
  daire(ctx, 0, -34, 18, '#e0b850', 5);
  const c = Math.cos(aci), sn = Math.sin(aci);
  ctx.save(); ctx.rotate(aci); tup(ctx, [[-230, 0], [230, 0]], 12, '#c9a046'); ctx.restore();
  for (const sg of [-1, 1]) {
    const px = sg * 230 * c, py = sg * 230 * sn;
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 70, py + 150); ctx.moveTo(px, py); ctx.lineTo(px + 70, py + 150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 90, py + 150); ctx.quadraticCurveTo(px, py + 210, px + 90, py + 150); ctx.closePath(); boya(ctx, '#e0b850', KONTUR, 5);
  }
  ctx.restore();
}
// pencereden süzülen ışıkta yavaş toz zerreleri
function isikZerre(ctx, t, x0, x1, y0, y1, alfa = 1) {
  const r = rastgele(31);
  for (let k = 0; k < 16; k++) {
    const bx = kar(x0, x1, r()), by = kar(y0, y1, r()), f = r() * 6;
    const x = bx + Math.sin(t * 0.3 + f) * 30, y = by - ((t * 12 + f * 40) % 160);
    ctx.fillStyle = `rgba(255,248,220,${0.55 * alfa * (0.5 + 0.5 * Math.sin(t * 0.8 + f))})`;
    ctx.beginPath(); ctx.arc(x, y, 4 + r() * 4, 0, Math.PI * 2); ctx.fill();
  }
}
// uçan kuşlar (uzakta, yavaş)
function kuslar(ctx, t, x0, y0, n = 3) {
  ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const x = x0 + ((t * 30 + k * 90) % 1500) - 300, y = y0 + k * 34 + Math.sin(t + k) * 8, a = 14 + 4 * Math.sin(t * 4 + k);
    ctx.beginPath(); ctx.moveTo(x - 18, y - a * 0.4); ctx.quadraticCurveTo(x - 8, y - a, x, y); ctx.quadraticCurveTo(x + 8, y - a, x + 18, y - a * 0.4); ctx.stroke();
  }
}
