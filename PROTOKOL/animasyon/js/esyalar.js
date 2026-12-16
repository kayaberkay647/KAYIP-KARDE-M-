// PROTOKOL — eşyalar ve kartlar: kart, unvan rozeti ("VEKİL?"…), aşağı oklu kart, kırmızı vurgu halkası, kulak
// buharı, ter damlası, sekiz köşeli süs. Hepsi sakin: titreme/parlama yok, hareketler yavaş.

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

// aşağıyı gösteren oklu kart (ör. "PROTOKOL" → tabut)
function okluKart(ctx, x, y, metin, renk, olcek, okBoy = 150) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.moveTo(-26, 50); ctx.lineTo(26, 50); ctx.lineTo(26, 50 + okBoy - 50); ctx.lineTo(60, 50 + okBoy - 50); ctx.lineTo(0, 50 + okBoy + 10); ctx.lineTo(-60, 50 + okBoy - 50); ctx.lineTo(-26, 50 + okBoy - 50); ctx.closePath();
  boya(ctx, STIL.sari, KONTUR, 7);
  ctx.font = `800 64px ${YAZI_TIPI}`; const w = ctx.measureText(metin).width + 80, h = 110;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); boya(ctx, renk, KONTUR, 7);
  yaziKonturlu(ctx, metin, 0, 3, 64, '#ffffff', 6);
  ctx.restore();
}

// kırmızı vurgu halkası (elle çizilmiş gibi, hafif eğik elips); u: 0..1 çizilme oranı
function vurguHalkasi(ctx, x, y, rx, ry, u, aci = -0.2) {
  if (u <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.15 * u);
  ctx.lineCap = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = '#e2504f'; ctx.lineWidth = 9; ctx.stroke();
  ctx.restore();
}

// kulaktan yükselen yumuşak buhar bulutçukları
function buhar(ctx, x, y, yon, t, t0, alfa) {
  if (alfa <= 0.01 || t < t0) return;
  ctx.save();
  for (let k = 0; k < 4; k++) {
    const u = ((t - t0) * 0.9 + k / 4) % 1;
    const px = x + yon * (u * 70 + Math.sin(u * 6 + k) * 10), py = y - u * 120, r = 14 + u * 22;
    ctx.globalAlpha = alfa * Math.sin(u * Math.PI) * 0.9;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); boya(ctx, '#ffffff', rgba(KONTUR, 0.5), 4);
  }
  ctx.restore();
}
