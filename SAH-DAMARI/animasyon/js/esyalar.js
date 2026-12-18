// ŞAH DAMARI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// körüklü pipet (düşünce bulutunda)
function korukluPipet(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  tup(ctx, [[0, 120], [0, -20]], 22, '#f4f2ee');
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(6 + k * 6, -30 - k * 12, 14, 6, -0.5, 0, Math.PI * 2); boya(ctx, '#f4f2ee', KONTUR, 4); }
  tup(ctx, [[36, -86], [110, -140]], 22, '#f4f2ee');
  ctx.strokeStyle = '#e2504f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-8, 100); ctx.lineTo(8, 60); ctx.moveTo(-8, 40); ctx.lineTo(8, 0); ctx.stroke();
  ctx.restore();
}
// sigara (elde) + ince duman
const sigaraEl = (t) => (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.2 * R); ctx.rotate(-0.4);
  ctx.beginPath(); ctx.rect(-0.05 * R, -0.45 * R, 0.1 * R, 0.4 * R); boya(ctx, '#f4f2ee', KONTUR, LW * 0.35);
  ctx.fillStyle = '#e0a060'; ctx.fillRect(-0.05 * R, -0.12 * R, 0.1 * R, 0.08 * R);
  ctx.strokeStyle = 'rgba(220,220,230,0.6)'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(0, -0.47 * R);
  for (let k = 1; k <= 5; k++) ctx.lineTo(Math.sin(t * 2 + k) * 0.08 * R, -0.47 * R - k * 0.16 * R); ctx.stroke();
  ctx.restore();
};
// cep telefonu (kulakta)
const telKulak = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.roundRect(-0.2 * R, -0.62 * R, 0.4 * R, 0.78 * R, 0.08 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.7);
  ctx.restore();
};
// derece (ateşli hastanın ağzında değil, elinde)
const dereceEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.3 * R); ctx.rotate(0.3);
  tup(ctx, [[0, -0.4 * R], [0, 0.3 * R]], 0.12 * R, '#f4f2ee'); daire(ctx, 0, 0.36 * R, 0.09 * R, '#e2504f', LW * 0.4);
  ctx.restore();
};
// kol askısı (kolu burkulmuş adam): göğüste üçgen bez
function kolAskisi(ctx, p) {
  const R = p.R; ctx.save(); ctx.translate(p.x, p.y);
  ctx.beginPath(); ctx.moveTo(-0.9 * R, 0.2 * R); ctx.lineTo(0.6 * R, 1.8 * R); ctx.lineTo(-0.7 * R, 2.1 * R); ctx.closePath(); boya(ctx, '#f4f2ee', KONTUR, LW * 0.8);
  ctx.restore();
}
// boyun "çatlak" işareti (kırmızı zikzak, yumuşak)
function catlak(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#d9534f'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-10, -10); ctx.lineTo(-25, 10); ctx.lineTo(10, 40); ctx.stroke();
  ctx.restore();
}
// mutluluk yıldızları (diazem): başın çevresinde yavaş dönen küçük yıldızlar
function yildizlar(ctx, x, y, r, t, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  for (let k = 0; k < 5; k++) {
    const a = t * 0.8 + k * Math.PI * 2 / 5, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.35;
    ctx.save(); ctx.translate(px, py); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? 10 : 24, aa = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    ctx.closePath(); boya(ctx, ['#f6d04a', '#f08ac0', '#8ad0f0'][k % 3], KONTUR, 4); ctx.restore();
  }
  ctx.restore();
}
