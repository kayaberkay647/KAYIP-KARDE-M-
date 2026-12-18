// HOROZLA TAVUĞUN NİKÂHI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// horoz (kırmızı ibik, kuyruk tüyleri) ve tavuk (krem, küçük ibik) — yandan, sakin
function kumes(ctx, x, y, s, horozMu, yon = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s);
  if (horozMu) for (const [a, r, c] of [[-2.3, 1.0, '#2a5a4a'], [-2.0, 0.95, '#c4562a'], [-1.7, 0.85, '#2a5a4a']]) {
    ctx.save(); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -70 * r, 22, 70 * r, 0, 0, Math.PI * 2); boya(ctx, c, KONTUR, 5); ctx.restore();
  }
  for (const dx of [-14, 14]) tup(ctx, [[dx, 50], [dx, 92]], 5, '#e0a030');
  ctx.beginPath(); ctx.ellipse(0, 10, 70, 56, 0, 0, Math.PI * 2); boya(ctx, horozMu ? '#c4562a' : '#f2e6cc', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(-6, 18, 36, 24, 0.2, 0, Math.PI * 2); boya(ctx, horozMu ? '#a8441e' : '#e2d2b2', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(52, -42, 30, 34, 0, 0, Math.PI * 2); boya(ctx, horozMu ? '#d8763a' : '#f2e6cc', KONTUR, 6);
  const ib = horozMu ? [[40, -78, 14], [54, -84, 15], [68, -78, 13]] : [[48, -76, 9], [60, -78, 9]];
  for (const [ix, iy, r] of ib) daire(ctx, ix, iy, r, '#d9342b', 4);
  ctx.beginPath(); ctx.moveTo(78, -48); ctx.lineTo(104, -40); ctx.lineTo(78, -32); ctx.closePath(); boya(ctx, '#f0b030', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(76, -18, 8, horozMu ? 14 : 9, 0, 0, Math.PI * 2); boya(ctx, '#d9342b', KONTUR, 3);
  daire(ctx, 60, -48, 6, KONTUR, 0);
  ctx.restore();
}
// yasak halkası (kırmızı çember + çapraz çizgi), alfa ile belirir
function yasakHalka(ctx, x, y, r, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = '#d9534f'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.7); ctx.lineTo(x + r * 0.7, y + r * 0.7); ctx.stroke(); ctx.restore();
}
// yumurta tabağı (üç yumurta)
function yumurtaTabagi(ctx, x, y, s) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  ctx.beginPath(); ctx.ellipse(0, 40, 170, 44, 0, 0, Math.PI * 2); boya(ctx, '#f4f2ec', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(0, 34, 130, 28, 0, 0, Math.PI * 2); boya(ctx, '#e4e0d6', null, 0);
  for (const [dx, a] of [[-70, -0.15], [70, 0.15], [0, 0]]) { ctx.beginPath(); ctx.ellipse(dx, dx === 0 ? -6 : 8, 44, 58, a, 0, Math.PI * 2); boya(ctx, '#f6e8cc', KONTUR, 6); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(dx - 14, (dx === 0 ? -6 : 8) - 22, 9, 15, -0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// terazi: SEVAP kefesi yukarı, GÜNAH kefesi aşağı (f: eğilme 0..1)
function terazi(ctx, x, y, s, f, aSevap, aGunah) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, s);
  tup(ctx, [[0, -10], [0, 170]], 12, '#c9a23a'); ctx.beginPath(); ctx.roundRect(-80, 160, 160, 26, 10); boya(ctx, '#c9a23a', KONTUR, 5);
  const a = -0.22 * f; ctx.save(); ctx.rotate(a); tup(ctx, [[-230, 0], [230, 0]], 10, '#c9a23a'); ctx.restore();
  daire(ctx, 0, -10, 16, '#e0b84a', 5);
  for (const [sx, renk, yazi, al] of [[-1, '#5a9a4a', 'SEVAP', aSevap], [1, '#d9534f', 'GÜNAH', aGunah]]) {
    const px = sx * 230 * Math.cos(a), py = sx * 230 * Math.sin(a);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 70, py + 90); ctx.moveTo(px, py); ctx.lineTo(px + 70, py + 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 90, py + 90); ctx.quadraticCurveTo(px, py + 140, px + 90, py + 90); ctx.closePath(); boya(ctx, '#e0b84a', KONTUR, 5);
    if (al > 0.01) { ctx.save(); ctx.globalAlpha = Math.min(1, s) * al; ctx.beginPath(); ctx.roundRect(px - 125, py + 150, 250, 84, 20); boya(ctx, renk, KONTUR, 6); yaziKonturlu(ctx, yazi, px, py + 194, 54, '#ffffff', 0); ctx.restore(); }
  }
  ctx.restore();
}
