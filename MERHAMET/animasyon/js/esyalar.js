// MERHAMET — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// gümüş su kabı (çocuğun B elinde, göğsünün önünde)
const bardakEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.15 * R);
  ctx.beginPath(); ctx.moveTo(-0.32 * R, -0.5 * R); ctx.lineTo(0.32 * R, -0.5 * R); ctx.lineTo(0.24 * R, 0.25 * R); ctx.lineTo(-0.24 * R, 0.25 * R); ctx.closePath(); boya(ctx, '#d8dce2', KONTUR, LW * 0.5);
  ctx.beginPath(); ctx.ellipse(0, -0.5 * R, 0.32 * R, 0.08 * R, 0, 0, Math.PI * 2); boya(ctx, '#9fd4ee', KONTUR, LW * 0.4);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-0.2 * R, -0.38 * R, 0.07 * R, 0.5 * R);
  ctx.restore();
};
function sembolPanel(ctx, x, y, w, h, olcek, icerik) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.fillStyle = 'rgba(20,16,24,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); boya(ctx, '#f4ecdc', KONTUR, 6);
  icerik(ctx);
  ctx.restore();
}
// yeşil onay işareti (yuvarlak içinde)
function tikIsareti(ctx, x, y, r, olcek, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(olcek, olcek);
  daire(ctx, 0, 0, r, '#4aa06a', 6);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke();
  ctx.restore();
}
// koyu, sakin bulut (isyan)
function isyanBulutu(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#7a8aa0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const u = (t * 0.6 + k * 0.23) % 1, xx = -80 + k * 40; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(xx, 40 + u * 70); ctx.lineTo(xx - 5, 60 + u * 70); ctx.stroke(); }
  ctx.globalAlpha = 1;
  daireKumesi(ctx, [[-70, 10, 48], [-20, -18, 60], [40, -6, 54], [86, 16, 40], [10, 26, 46]], '#5a6272', 6);
  ctx.restore();
}
// ışıklı büyük gözyaşı damlası (hâleli)
function isikliDamla(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90 * s); g.addColorStop(0, 'rgba(220,240,255,0.7)'); g.addColorStop(1, 'rgba(220,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 90 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  damla(ctx, x, y, 44 * s, '#bfe4f6', alfa);
}
// camda süzülen damla (u: 0..1 iniş)
function camDamla(ctx, x, y0, y1, u, alfa = 1) {
  if (u <= 0 || alfa <= 0.01) return;
  const y = kar(y0, y1, yumusak(u));
  ctx.save(); ctx.globalAlpha = alfa * 0.6; ctx.strokeStyle = '#cfe6f4'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + Math.sin(u * 3) * 4, y - 20); ctx.stroke(); ctx.restore();
  damla(ctx, x, y, 22, '#cfe6f4', alfa);
}
// koku dalgası: burun hizasında yavaşça kıvrılan üç ince çizgi
function kokuDalgasi(ctx, x, y, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = '#e88aa8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.5 + k / 3) % 1; ctx.globalAlpha = alfa * Math.sin(u * Math.PI);
    ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = y - i * 10 - u * 40; ctx.lineTo(x + (k - 1) * 34 + Math.sin(i * 0.8 + t * 2 + k) * 10, yy); } ctx.stroke();
  }
  ctx.restore();
}
// uyuyan, sarılı küçük (yatay): baş solda, gövde sağda; gözler kapalı
function uyuyanBebek(ctx, x, y, s, renk = '#f4ecdc', aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(60, 10, 120, 62, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 5);
  ctx.strokeStyle = rgba(KONTUR, 0.2); ctx.lineWidth = 5; for (const dx of [40, 100]) { ctx.beginPath(); ctx.moveTo(dx, -46); ctx.quadraticCurveTo(dx + 16, 10, dx, 66); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(-50, 0, 66, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 5);
  daire(ctx, -50, 4, 50, '#f4cdb0', 4);
  ctx.beginPath(); ctx.moveTo(-80, -40); ctx.quadraticCurveTo(-50, -62, -20, -40); ctx.quadraticCurveTo(-50, -50, -80, -40); boya(ctx, '#7a5a3a', KONTUR, 3);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const dx of [-68, -32]) { ctx.beginPath(); ctx.arc(dx, 0, 8, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.fillStyle = rgba('#f08c88', 0.5); for (const dx of [-80, -20]) { ctx.beginPath(); ctx.ellipse(dx, 18, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(-50, 26, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore();
}
// babanın kucağındaki beyaza sarılı oğul (gövde önünde, kollardan önce)
const kucakBebek = (ctx, Rb) => { uyuyanBebek(ctx, 0.15 * Rb, 1.7 * Rb, 0.95 * Rb / 100, '#fbfaf4', -0.12); };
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
