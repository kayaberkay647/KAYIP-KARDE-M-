// ANNEN ARIYORSA — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- gelen arama kartı (ekran üstü): "ANNE ❤", yeşil / kırmızı tuş; açılınca süre sayar
function aramaKarti(ctx, x, y, s, t, t0, acildi = 0, alfa = 1) {
  if (s <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-150, -270, 300, 540, 44); boya(ctx, '#2a2a30', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-132, -250, 264, 500, 32);
  const g = ctx.createLinearGradient(0, -250, 0, 250); g.addColorStop(0, '#5a4a7a'); g.addColorStop(1, '#2e3a5a'); ctx.fillStyle = g; ctx.fill();
  // kişi rozeti: başörtülü anne silueti
  daire(ctx, 0, -130, 64, '#f4efe4', 5);
  ctx.fillStyle = '#e2ac86'; ctx.beginPath(); ctx.ellipse(0, -122, 30, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-10, -126, 4, Math.PI, 0); ctx.moveTo(14, -126); ctx.arc(10, -126, 4, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -110, 9, 0.2, Math.PI - 0.2); ctx.stroke();
  yaziKonturlu(ctx, 'ANNE', 0, -20, 54, '#ffffff', 0);
  kalp(ctx, 0, 34, 34, 1, 0, '#f27a9b');
  if (acildi < 0.5) {
    yaziKonturlu(ctx, 'arıyor...', 0, 90, 30, 'rgba(255,255,255,0.85)', 0);
    const nab = 1 + 0.08 * Math.sin((t - t0) * 9);
    for (const [bx, renk] of [[-70, '#e5383b'], [70, '#3cbf6a']]) { ctx.save(); ctx.translate(bx, 178); ctx.scale(bx > 0 ? nab : 1, bx > 0 ? nab : 1); daire(ctx, 0, 0, 38, renk, 4); ctx.restore(); }
    telAhize(ctx, 70, 178, 1, 0); telAhize(ctx, -70, 178, 1, 2.4);
  } else {
    const sn = Math.max(0, Math.floor(t - t0));
    yaziKonturlu(ctx, '00:0' + Math.min(9, sn), 0, 90, 34, '#7ef0a8', 0);
    daire(ctx, 0, 178, 38, '#e5383b', 4); telAhize(ctx, 0, 178, 1, 2.4);
  }
  ctx.restore();
}
function telAhize(ctx, x, y, s, aci) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-16, -14); ctx.quadraticCurveTo(-22, 8, -4, 20); ctx.lineTo(4, 12); ctx.quadraticCurveTo(-6, 4, -6, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-12, -16, 8, 5, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, 18, 8, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// ses dalgaları: (x0,y0)'dan (x1,y1)'e doğru akan yaylar
function sesDalgasi(ctx, x0, y0, x1, y1, t, alfa = 1, renk = '#ffffff') {
  if (alfa <= 0.01) return;
  const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const u = ((t * 0.6 + k / 4) % 1), r = 40 + u * (d - 40);
    ctx.globalAlpha = alfa * Math.sin(u * Math.PI); ctx.strokeStyle = KONTUR; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, r, -0.35, 0.35); ctx.stroke();
    ctx.strokeStyle = renk; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
}
// kâğıt uçak
function kagitUcak(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-50, -34); ctx.lineTo(-24, 0); ctx.closePath(); boya(ctx, '#ffffff', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-50, 30); ctx.lineTo(-24, 0); ctx.closePath(); boya(ctx, '#e8eef4', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(-30, 12); ctx.lineTo(-24, 0); ctx.closePath(); boya(ctx, '#c8d4e0', KONTUR, 3);
  ctx.restore();
}
// elde tutulan telefon (ekran bize dönük) — mesaj yazma sahnesi için
const elTelefon = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0] - 0.05 * R, el[1] - 0.45 * R);
  ctx.beginPath(); ctx.roundRect(-0.3 * R, -0.5 * R, 0.6 * R, 1.0 * R, 0.1 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.fillStyle = '#e8f0f8'; ctx.fillRect(-0.24 * R, -0.42 * R, 0.48 * R, 0.84 * R);
  ctx.fillStyle = '#7ab8e8'; ctx.beginPath(); ctx.roundRect(-0.2 * R, -0.34 * R, 0.3 * R, 0.12 * R, 0.04 * R); ctx.fill();
  ctx.fillStyle = '#c8e8c0'; ctx.beginPath(); ctx.roundRect(-0.06 * R, -0.16 * R, 0.26 * R, 0.12 * R, 0.04 * R); ctx.fill();
  kalp(ctx, 0, 0.12 * R, 0.16 * R, 1, 0, '#f27a9b');
  ctx.restore();
};
