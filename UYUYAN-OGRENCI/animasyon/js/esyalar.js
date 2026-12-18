// UYUYAN ÖĞRENCİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// tekerlekli sandalye (önden): arka parça kişiden önce, tekerlekler kişiden sonra; (x, zemin), R ölçeği
function sandalyeArka(ctx, x, zemin, R) {
  ctx.save(); ctx.translate(x, zemin);
  for (const sg of [-1, 1]) tup(ctx, [[sg * 1.05 * R, -1.0 * R], [sg * 1.05 * R, -4.3 * R], [sg * 1.25 * R, -4.45 * R]], 0.12 * R, '#5a5e66');
  ctx.beginPath(); ctx.rect(-1.0 * R, -4.1 * R, 2.0 * R, 1.9 * R); boya(ctx, '#3e4a66', KONTUR, LW);
  ctx.beginPath(); ctx.rect(-1.05 * R, -1.75 * R, 2.1 * R, 0.3 * R); boya(ctx, '#3e4a66', KONTUR, LW);
  ctx.restore();
}
function sandalyeOn(ctx, x, zemin, R) {
  ctx.save(); ctx.translate(x, zemin);
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(sg * 1.38 * R, -1.15 * R, 0.24 * R, 1.15 * R, 0, 0, Math.PI * 2); boya(ctx, '#2e3036', KONTUR, LW);
    ctx.beginPath(); ctx.ellipse(sg * 1.38 * R, -1.15 * R, 0.12 * R, 0.95 * R, 0, 0, Math.PI * 2); boya(ctx, '#9aa0aa', KONTUR, LW * 0.6);
    daire(ctx, sg * 0.8 * R, -0.18 * R, 0.18 * R, '#2e3036', LW * 0.8);
    tup(ctx, [[sg * 1.2 * R, -1.9 * R], [sg * 0.55 * R, -1.9 * R]], 0.12 * R, '#5a5e66');
  }
  ctx.restore();
}
// valiz (elde)
const valizEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.08 * R; ctx.beginPath(); ctx.moveTo(-0.2 * R, 0.25 * R); ctx.lineTo(-0.2 * R, 0); ctx.lineTo(0.2 * R, 0); ctx.lineTo(0.2 * R, 0.25 * R); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-0.6 * R, 0.22 * R, 1.2 * R, 0.95 * R, 0.1 * R); boya(ctx, '#3e5a7a', KONTUR, LW);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-0.5 * R, 0.32 * R, 0.25 * R, 0.75 * R);
  ctx.restore();
};
// uyku "z"leri
function zzz(ctx, x, y, t, alfa = 1, s = 1) {
  if (alfa <= 0.01) return;
  for (let k = 0; k < 3; k++) {
    const u = ((t * 0.45) + k / 3) % 1;
    ctx.save(); ctx.globalAlpha = alfa * Math.sin(u * Math.PI);
    yaziKonturlu(ctx, 'z', x + (u * 70 + k * 6) * s, y - u * 150 * s, (44 + k * 10) * s, '#ffffff', 7 * s);
    ctx.restore();
  }
}
// kollar sıranın üstünde kavuşmuş (kapüşon rengi)
function kavusukKollar(ctx, x, y, R, renk) {
  ctx.beginPath(); ctx.ellipse(x - 0.55 * R, y, 0.95 * R, 0.36 * R, 0.08, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
  ctx.beginPath(); ctx.ellipse(x + 0.55 * R, y + 0.04 * R, 0.95 * R, 0.36 * R, -0.08, 0, Math.PI * 2); boya(ctx, renk, KONTUR, LW);
  daire(ctx, x + 1.2 * R, y - 0.02 * R, 0.24 * R, KARAKTER.ogrenci.deri, LW * 0.8);
}
// kızarmış göz kenarları
function kizarikGoz(ctx, k, p, alfa) {
  if (alfa <= 0.01) return;
  for (const sg of [-1, 1]) {
    const [x, y] = ekrana(k, kafaDunya(p, sg * 0.38, 0.22)); const r = 0.2 * p.R * k.z;
    ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = '#e06060'; ctx.lineWidth = 0.06 * p.R * k.z; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 0.1 * r, r, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); ctx.restore();
  }
}
