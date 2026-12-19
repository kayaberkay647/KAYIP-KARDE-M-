// ELEKTRİK KESİNTİSİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// şimşek işareti (elektrik)
function simsek(ctx, x, y, s, renk = '#f6d04a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(14, -60); ctx.lineTo(-30, 8); ctx.lineTo(-2, 8); ctx.lineTo(-16, 60); ctx.lineTo(32, -12); ctx.lineTo(4, -12); ctx.closePath();
  boya(ctx, renk, KONTUR, 6 / Math.max(0.5, s));
  ctx.restore();
}
// ince belli çay bardağı (tabağıyla)
function cayBardagi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -4, 38, 9, 0, 0, Math.PI * 2); boya(ctx, '#e8e0cc', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-6, -42, -20, -80); ctx.lineTo(20, -80); ctx.quadraticCurveTo(6, -42, 18, -8); ctx.closePath();
  boya(ctx, 'rgba(176,74,34,0.88)', KONTUR, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-12, -72, 5, 50);
  ctx.restore();
}
// mum: sehpada; yanik 0..1 (elektrik kesilince yanar). Alev yavaşça salınır, titremez.
function mum(ctx, x, y, t, yanik) {
  ctx.beginPath(); ctx.ellipse(x, y - 4, 40, 10, 0, 0, Math.PI * 2); boya(ctx, '#c8b070', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(x - 20, y - 96, 40, 92, 6); boya(ctx, '#f4ecd8', KONTUR, 5);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 96); ctx.lineTo(x, y - 108); ctx.stroke();
  if (yanik > 0.02) {
    ctx.save(); ctx.globalAlpha = yanik; ctx.translate(x, y - 112); ctx.rotate(0.06 * Math.sin(t * 1.6));
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(16, -18, 15, 2, 0, 6); ctx.bezierCurveTo(-15, 2, -16, -18, 0, -40); ctx.closePath(); boya(ctx, '#ffc24a', KONTUR, 3);
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.bezierCurveTo(7, -10, 7, 0, 0, 3); ctx.bezierCurveTo(-7, 0, -7, -10, 0, -20); ctx.closePath(); ctx.fillStyle = '#fff2c0'; ctx.fill();
    ctx.restore();
  }
}
// elektrik kabı (direk dibindeki gri kutu, sarı uyarı levhası)
function elektrikKabi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-80, -10, 160, 190); boya(ctx, '#8a929e', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(90, -10); ctx.lineTo(80, -30); ctx.lineTo(-80, -30); ctx.closePath(); boya(ctx, '#6e7682', KONTUR, 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, 174); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(42, 98); ctx.lineTo(-42, 98); ctx.closePath(); boya(ctx, '#f6d04a', KONTUR, 5);
  simsek(ctx, 0, 72, 0.36, KONTUR);
  ctx.restore();
}
// görevli: kulaklık bandı + kulak yastığı (kafa mikrofonu karakterde)
function kulaklikBant(ctx, p) {
  const R = p.R, a = kafaDunya(p, -1.0, -0.05), b = kafaDunya(p, 1.0, -0.05), c = kafaDunya(p, 0, -1.25);
  ctx.save(); ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.16 * R; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(2 * c[0] - (a[0] + b[0]) / 2, 2 * c[1] - (a[1] + b[1]) / 2, b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 0.09 * R; ctx.stroke();
  for (const q of [a, b]) { ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.13 * R, 0.22 * R, 0, 0, Math.PI * 2); boya(ctx, '#4a4e58', KONTUR, LW * 0.6); }
  ctx.restore();
}
// yaka kartı (göğüste, şimşekli)
function yakaKarti(ctx, p) {
  const R = p.R, x = p.x + 0.5 * R, y = p.y + 1.15 * R;
  ctx.save(); ctx.strokeStyle = '#3e6fb0'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(p.x + 0.15 * R, p.y + 0.15 * R); ctx.lineTo(x, y - 0.2 * R); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - 0.17 * R, y - 0.2 * R, 0.34 * R, 0.44 * R, 0.04 * R); boya(ctx, '#ffffff', KONTUR, LW * 0.5);
  ctx.fillStyle = '#f6d04a'; ctx.fillRect(x - 0.11 * R, y - 0.12 * R, 0.22 * R, 0.08 * R);
  ctx.restore();
}
// telefondan gelen ses: telefonun yanında yavaşça beliren küçük yaylar
function telSesi(ctx, x, y, t, alfa, yon = -1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const r = 26 + k * 22, g = 0.55 + 0.45 * Math.sin(t * 5 - k);
    ctx.globalAlpha = alfa * g; ctx.beginPath();
    if (yon < 0) ctx.arc(x, y, r, Math.PI - 0.6, Math.PI + 0.6); else ctx.arc(x, y, r, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}
