// KAPIDAKİ ZİYARETÇİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// toprak kandil: sakin, yavaş salınan alev + ılık hâle
function kandil(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(10, -60, 6, 10, -60, 170); g.addColorStop(0, 'rgba(255,214,140,0.55)'); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(10, -60, 170, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-70, -10); ctx.quadraticCurveTo(-70, -46, -10, -46); ctx.lineTo(50, -40); ctx.lineTo(70, -30); ctx.lineTo(50, -18); ctx.quadraticCurveTo(20, 0, -40, 0); ctx.quadraticCurveTo(-70, 0, -70, -10); ctx.closePath(); boya(ctx, '#a8603a', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(-14, -44, 16, 6, 0, 0, Math.PI * 2); boya(ctx, '#6a3a24', KONTUR, 3);
  const sal = Math.sin(t * 1.3) * 0.08;
  ctx.save(); ctx.translate(62, -34); ctx.rotate(sal);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(18, -10, 14, -40, 0, -62); ctx.bezierCurveTo(-14, -40, -18, -10, 0, 0); ctx.closePath(); boya(ctx, '#ffc24e', KONTUR, 3);
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(8, -12, 6, -28, 0, -40); ctx.bezierCurveTo(-6, -28, -8, -12, 0, -4); ctx.closePath(); ctx.fillStyle = '#fff4c8'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
function yaprak(ctx, x, y, s, aci, renk, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -16, 22, 0); ctx.quadraticCurveTo(0, 16, -22, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 3);
  ctx.restore();
}
// kapı vurma halkaları (yumuşak, yavaş genişleyen yaylar)
function tikHalka(ctx, x, y, t, t0, alfa = 1) {
  for (let k = 0; k < 2; k++) {
    const u = aralik(t, t0 + k * 0.45, t0 + k * 0.45 + 0.9); if (u <= 0 || u >= 1) continue;
    ctx.strokeStyle = `rgba(255,244,214,${alfa * 0.8 * (1 - u)})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, 30 + u * 90, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 30 + u * 90, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
  }
}
// ses dalgaları (kapı boşluğundan; yavaş)
function sesDalga(ctx, x, y, t, t0, sure, alfa = 1) {
  if (t < t0 || t > t0 + sure + 1.2) return;
  for (let k = 0; k < 3; k++) {
    const u = ((t - t0) * 0.6 + k / 3) % 1, a = alfa * Math.sin(u * Math.PI) * (1 - aralik(t, t0 + sure, t0 + sure + 1.2));
    if (a <= 0.01) continue;
    ctx.strokeStyle = `rgba(255,250,232,${a * 0.85})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(x, y, 50 + u * 130, sg > 0 ? -0.6 : Math.PI - 0.6, sg > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
  }
}
// ince belli çay bardağı
function cayBardagi(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 6, 64, 14, 0, 0, Math.PI * 2); boya(ctx, '#e8e2d4', KONTUR, 4);
  const p = new Path2D(); p.moveTo(-34, -130); p.lineTo(34, -130); p.quadraticCurveTo(18, -70, 30, -10); p.quadraticCurveTo(0, 6, -30, -10); p.quadraticCurveTo(-18, -70, -34, -130); p.closePath();
  ctx.fillStyle = 'rgba(220,240,250,0.5)'; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = '#b8482a'; ctx.fillRect(-40, -108, 80, 120); ctx.restore();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.stroke(p);
  ctx.restore();
}
// ayakkabı çifti (büyük: yetişkin, küçük: çocuk)
function ayakkabi(ctx, x, y, s, renk, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-38, 38]) { ctx.beginPath(); ctx.moveTo(dx - 26, 0); ctx.lineTo(dx - 26, -40); ctx.quadraticCurveTo(dx, -56, dx + 20, -40); ctx.quadraticCurveTo(dx + 36, -20, dx + 34, 0); ctx.closePath(); boya(ctx, renk, KONTUR, 4); }
  ctx.restore();
}
// alyans
function yuzuk(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 50, 30, 0, 0, Math.PI * 2); ctx.ellipse(0, -4, 36, 18, 0, 0, Math.PI * 2, true); ctx.fillStyle = '#e0b850'; ctx.fill('evenodd');
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 50, 30, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -4, 36, 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// sembol paneli: yuvarlak köşeli çerçeve; içerik geri çağrısı
function sembolPanel(ctx, x, y, w, h, olcek, icerik) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.fillStyle = 'rgba(20,16,24,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); boya(ctx, '#efe2c8', KONTUR, 6);
  icerik(ctx);
  ctx.restore();
}
// yarı saydam insan: önce ayrı tuvale çizilir, sonra tek parça soldurulur (üst üste binen parçalar görünmez)
let _solukTuval = null;
function solukCiz(ctx, alfa, fn) {
  if (alfa <= 0.01) return;
  if (alfa >= 0.99) { fn(ctx); return; }
  const c = ctx.canvas;
  if (!_solukTuval || _solukTuval.width !== c.width || _solukTuval.height !== c.height) { _solukTuval = document.createElement('canvas'); _solukTuval.width = c.width; _solukTuval.height = c.height; }
  const o = _solukTuval.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, c.width, c.height); o.setTransform(ctx.getTransform());
  fn(o);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alfa; ctx.drawImage(_solukTuval, 0, 0); ctx.restore();
}
// yüz peçesi: başörtünün içindeki yüz ovalini tümüyle örten, ışıyan beyaz peçe + yumuşak nur hâlesi
const pece = p => (ctx, Rb) => {
  const R = p.R;
  ctx.save(); ctx.translate((p.basX || 0) * R + (p.don || 0) * 0.08 * R, -(1.0 * R + 0.3 * Rb) + (p.basY || 0) * R); ctx.rotate(derece(p.basEgim || 0));
  const g = ctx.createRadialGradient(0, 0, 0.8 * R, 0, 0, 2.1 * R); g.addColorStop(0, 'rgba(255,244,214,0.38)'); g.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 2.1 * R, 0, Math.PI * 2); ctx.fill();
  const v = ctx.createRadialGradient(0, 0.05 * R, 0.1 * R, 0, 0.05 * R, 0.95 * R); v.addColorStop(0, '#fffdf6'); v.addColorStop(0.75, '#fbf4e2'); v.addColorStop(1, '#efe2c4');
  ctx.beginPath(); ctx.ellipse(0, 0.08 * R, 0.8 * R, 0.92 * R, 0, 0, Math.PI * 2); ctx.fillStyle = v; ctx.fill();
  ctx.strokeStyle = rgba(KONTUR, 0.5); ctx.lineWidth = LW * 0.45; ctx.stroke();
  ctx.restore();
};
