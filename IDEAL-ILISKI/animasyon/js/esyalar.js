// İDEAL İLİŞKİ — eşyalar: kart, rozet, ikonlar (araba, ev), ıstakoz tabağı, telefon (canlı yayın), Zzz, ter damlası.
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

// küçük ikon kartı: içine çizilen simge (araba / ev) + isteğe bağlı yasak işareti
function ikonKart(ctx, x, y, olcek, ciz, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-112, -92, 230, 196, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-120, -100, 230, 196, 30); boya(ctx, '#fbf7ef', KONTUR, 7);
  ciz(ctx); ctx.restore();
}
const arabaIkon = ctx => {
  ctx.beginPath(); ctx.moveTo(-80, 20); ctx.lineTo(-70, -20); ctx.lineTo(-35, -50); ctx.lineTo(35, -50); ctx.lineTo(65, -20); ctx.lineTo(85, -12); ctx.lineTo(90, 20); ctx.closePath(); boya(ctx, '#d9534f', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-50, -20); ctx.lineTo(-30, -40); ctx.lineTo(30, -40); ctx.lineTo(50, -20); ctx.closePath(); boya(ctx, '#bfe2f2', KONTUR, 5);
  for (const x of [-45, 50]) daire(ctx, x, 24, 22, '#3a3a40', 6);
};
const evIkon = ctx => {
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.lineTo(0, -75); ctx.lineTo(80, -10); ctx.closePath(); boya(ctx, '#c0644e', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-62, -12, 124, 80); boya(ctx, '#f2dca2', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-18, 20, 36, 48); boya(ctx, '#7a4a2e', KONTUR, 5);
};

// ıstakoz tabağı
function istakoz(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 20, 150, 40, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 7);
  ctx.beginPath(); ctx.ellipse(0, 0, 80, 34, 0, 0, Math.PI * 2); boya(ctx, '#e2503a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(70, 0); ctx.lineTo(120, -18); ctx.lineTo(120, 18); ctx.closePath(); boya(ctx, '#e2503a', KONTUR, 6);
  for (const sg of [-1, 1]) { tup(ctx, [[-60, sg * 14], [-95, sg * 34]], 10, '#e2503a'); ctx.beginPath(); ctx.ellipse(-112, sg * 42, 24, 14, sg * 0.4, 0, Math.PI * 2); boya(ctx, '#e2503a', KONTUR, 6); }
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 4; for (const dx of [-20, 10, 40]) { ctx.beginPath(); ctx.moveTo(dx, -28); ctx.lineTo(dx, 28); ctx.stroke(); }
  daire(ctx, -55, -10, 5, KONTUR, 2);
  ctx.restore();
}

// "Zzz" (yavaş yükselen)
function zzz(ctx, x, y, t, alfa = 1) {
  if (alfa <= 0.01) return;
  for (let k = 0; k < 3; k++) { const u = (t * 0.4 + k / 3) % 1; ctx.save(); ctx.globalAlpha = alfa * Math.sin(u * Math.PI); yaziKonturlu(ctx, 'Z', x + u * 90 + k * 8, y - u * 160, 46 + k * 10, '#ffffff', 6); ctx.restore(); }
}

// telefon (sehpada, ön kamerası bize dönük): ekranda canlı yayın görüntüsü çizilir
function telefon(ctx, x, y, w, h, ekran) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, w * 0.12); boya(ctx, '#26262c', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2 + w * 0.05, y - h / 2 + w * 0.05, w * 0.9, h - w * 0.1, w * 0.08); ctx.clip();
  ekran(ctx, x - w / 2 + w * 0.05, y - h / 2 + w * 0.05, w * 0.9, h - w * 0.1); ctx.restore();
  ctx.beginPath(); ctx.roundRect(x - w * 0.12, y - h / 2 + w * 0.025, w * 0.24, w * 0.04, w * 0.02); ctx.fillStyle = '#111'; ctx.fill();
}
// "CANLI" rozeti (kırmızı nokta + yazı)
function canliRozet(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-90, -30, 180, 60, 14); boya(ctx, '#e2504f', KONTUR, 5);
  daire(ctx, -58, 0, 11, '#ffffff', 3); yaziKonturlu(ctx, 'CANLI', 16, 2, 34, '#ffffff', 4);
  ctx.restore();
}
