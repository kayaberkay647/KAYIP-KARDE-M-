// ÜZÜM AĞACI — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
function nurSutun(ctx, x, y, h, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.save(); ctx.translate(x, y - h * 0.5); ctx.scale(1, h / 520);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 300);
  g.addColorStop(0, 'rgba(255,253,244,1)'); g.addColorStop(0.3, 'rgba(255,246,214,0.85)'); g.addColorStop(0.65, 'rgba(255,232,170,0.32)'); g.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const n = ctx.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, h * 0.75);
  n.addColorStop(0, `rgba(255,240,200,${0.25 + 0.05 * Math.sin(t * 1.2)})`); n.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = n; ctx.beginPath(); ctx.arc(x, y - h * 0.5, h * 0.75, 0, Math.PI * 2); ctx.fill();
  zerreler(ctx, x, y, h * 0.32, h, t, 1);
  ctx.restore();
}
// yükselen küçük ışık zerreleri
function zerreler(ctx, x, y, gen, boy, t, alfa = 1, n = 12, hiz = 0.18) {
  if (alfa <= 0.01) return;
  const r = rastgele(17);
  for (let k = 0; k < n; k++) {
    const dx = (r() - 0.5) * 2 * gen, faz = r(), s = 3 + r() * 5;
    const u = (t * hiz + faz) % 1;
    const a = alfa * Math.sin(u * Math.PI) * 0.85;
    ctx.fillStyle = `rgba(255,248,220,${a})`; ctx.beginPath(); ctx.arc(x + dx + Math.sin(t * 0.8 + k) * 10, y - u * boy, s, 0, Math.PI * 2); ctx.fill();
  }
}
// gökten inen ışık huzmesi
function huzme(ctx, x0, y0, x1, y1, w0, w1, alfa) {
  if (alfa <= 0.01) return;
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,246,214,${0.05 * alfa})`); g.addColorStop(0.7, `rgba(255,244,206,${0.42 * alfa})`); g.addColorStop(1, `rgba(255,250,232,${0.6 * alfa})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1 - w1, y1); ctx.closePath(); ctx.fill();
  const p = ctx.createRadialGradient(x1, y1, 10, x1, y1, w1 * 3); p.addColorStop(0, `rgba(255,250,230,${0.75 * alfa})`); p.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = p; ctx.beginPath(); ctx.arc(x1, y1, w1 * 3, 0, Math.PI * 2); ctx.fill();
}
// isim madalyonu (yüz yok, yalnız isim): altın çerçeve, krem zemin, arkada hafif ışık
function madalyon(ctx, x, y, r, metin, olcek = 1, isik = 0, alt = '') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  if (isik > 0.01) { const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.2); g.addColorStop(0, `rgba(255,240,190,${0.6 * isik})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.arc(6, 8, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); boya(ctx, '#d8a83e', KONTUR, 6);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); boya(ctx, '#fbf3df', KONTUR, 4);
  ctx.strokeStyle = 'rgba(216,168,62,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2); ctx.stroke();
  let fs = r * 0.36; ctx.font = `800 ${fs}px ${YAZI_TIPI}`; const mw = ctx.measureText(metin).width; if (mw > r * 1.42) { fs *= r * 1.42 / mw; ctx.font = `800 ${fs}px ${YAZI_TIPI}`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8a5a2a';
  if (alt) { ctx.fillText(metin, 0, -r * 0.12); ctx.font = `700 ${r * 0.2}px ${YAZI_TIPI}`; ctx.fillStyle = '#a07a4a'; ctx.fillText(alt, 0, r * 0.28); }
  else ctx.fillText(metin, 0, 2);
  ctx.restore();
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
function kandil(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(10, -60, 6, 10, -60, 170); g.addColorStop(0, 'rgba(255,214,140,0.55)'); g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(10, -60, 170, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-70, -10); ctx.quadraticCurveTo(-70, -46, -10, -46); ctx.lineTo(50, -40); ctx.lineTo(70, -30); ctx.lineTo(50, -18); ctx.quadraticCurveTo(20, 0, -40, 0); ctx.quadraticCurveTo(-70, 0, -70, -10); ctx.closePath(); boya(ctx, '#a8603a', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(-14, -44, 16, 6, 0, 0, Math.PI * 2); boya(ctx, '#6a3a24', KONTUR, 3);
  ctx.save(); ctx.translate(62, -34); ctx.rotate(Math.sin(t * 1.3) * 0.08);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(18, -10, 14, -40, 0, -62); ctx.bezierCurveTo(-14, -40, -18, -10, 0, 0); ctx.closePath(); boya(ctx, '#ffc24e', KONTUR, 3);
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.bezierCurveTo(8, -12, 6, -28, 0, -40); ctx.bezierCurveTo(-6, -28, -8, -12, 0, -4); ctx.closePath(); ctx.fillStyle = '#fff4c8'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
// asma kandil (zincirle tavandan)
function yildiz(ctx, x, y, r, alfa = 1, renk = '#ffe9a8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 3); g.addColorStop(0, 'rgba(255,246,210,0.6)'); g.addColorStop(1, 'rgba(255,246,210,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); boya(ctx, renk, KONTUR, 4);
  ctx.restore();
}
// çiçek (açılma oranıyla)

// ---------------------------------------------------------------- şeytan: yüzsüz koyu duman gölgesi (iki soluk göz), yavaşça süzülür
function golge(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y + Math.sin(t * 1.1) * 8); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, -120, 20, 0, -120, 320); g.addColorStop(0, 'rgba(40,30,60,0.35)'); g.addColorStop(1, 'rgba(40,30,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -120, 320, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -300);
  ctx.bezierCurveTo(110, -300, 130, -160, 110, -40);
  for (let k = 0; k < 5; k++) { const xx = 110 - k * 55, dy = 30 + 18 * Math.sin(t * 2 + k * 1.7); ctx.quadraticCurveTo(xx - 10, dy + 40, xx - 27, dy); }
  ctx.bezierCurveTo(-130, -160, -110, -300, 0, -300); ctx.closePath();
  boya(ctx, '#2e2440', '#1a1426', 6);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.ellipse(-40, -230, 30, 60, -0.3, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-34, 34]) { ctx.save(); ctx.translate(dx, -190); ctx.rotate(dx > 0 ? -0.25 : 0.25); ctx.beginPath(); ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2); ctx.fillStyle = '#f2d06a'; ctx.fill(); ctx.restore(); }
  // duman kıvrımları
  for (let k = 0; k < 4; k++) { const u = (t * 0.3 + k / 4) % 1; ctx.fillStyle = `rgba(46,36,64,${0.5 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(Math.sin(k * 2 + t) * 60, -300 - u * 160, 16 + u * 20, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// ---------------------------------------------------------------- hayvan simgeleri (yuvarlak madalyon içinde sade yüzler)
function hayvanYuz(ctx, tur, r) {
  const goz = (dx, dy, s = 1) => { for (const sg of [-1, 1]) { daire(ctx, sg * dx * r, dy * r, 0.1 * r * s, '#2a2220', 0); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sg * dx * r - 0.03 * r, dy * r - 0.035 * r, 0.035 * r * s, 0, Math.PI * 2); ctx.fill(); } };
  const burun = (y, renk = '#3a2a22', w = 0.13) => { ctx.beginPath(); ctx.ellipse(0, y * r, w * r, w * 0.7 * r, 0, 0, Math.PI * 2); ctx.fillStyle = renk; ctx.fill(); };
  const kulakU = (renk, dx = 0.55, dy = -0.6) => { for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * (dx - 0.25) * r, dy * r + 0.2 * r); ctx.lineTo(sg * dx * r, (dy - 0.42) * r); ctx.lineTo(sg * (dx + 0.18) * r, dy * r + 0.25 * r); ctx.closePath(); boya(ctx, renk, KONTUR, 4); } };
  const kulakY = (renk, dx = 0.62, dy = -0.6, rr = 0.22) => { for (const sg of [-1, 1]) daire(ctx, sg * dx * r, dy * r, rr * r, renk, 4); };
  if (tur === 'arslan') {
    for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; daire(ctx, Math.cos(a) * 0.62 * r, Math.sin(a) * 0.62 * r, 0.3 * r, '#c8782a', 4); }
    daire(ctx, 0, 0, 0.62 * r, '#f0b44a', 5); kulakY('#f0b44a', 0.45, -0.5, 0.14); goz(0.22, -0.1); burun(0.18); ctx.strokeStyle = KONTUR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0.24 * r); ctx.lineTo(0, 0.34 * r); ctx.stroke();
  } else if (tur === 'kaplan') {
    kulakY('#f09a3a', 0.55, -0.6, 0.2); daire(ctx, 0, 0, 0.7 * r, '#f09a3a', 5);
    ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 0.07 * r; for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sg * 0.68 * r, (-0.2 + k * 0.18) * r); ctx.lineTo(sg * 0.45 * r, (-0.15 + k * 0.18) * r); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-0.1 * r, -0.66 * r); ctx.lineTo(0, -0.45 * r); ctx.lineTo(0.1 * r, -0.66 * r); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0.25 * r, 0.32 * r, 0.22 * r, 0, 0, Math.PI * 2); ctx.fillStyle = '#fbf0dc'; ctx.fill(); goz(0.24, -0.12); burun(0.14, '#d8606a');
  } else if (tur === 'maymun') {
    kulakY('#8a5a3a', 0.72, -0.05, 0.22); daire(ctx, 0, 0, 0.68 * r, '#8a5a3a', 5);
    ctx.beginPath(); ctx.ellipse(-0.2 * r, -0.12 * r, 0.24 * r, 0.26 * r, 0, 0, Math.PI * 2); ctx.ellipse(0.2 * r, -0.12 * r, 0.24 * r, 0.26 * r, 0, 0, Math.PI * 2); ctx.fillStyle = '#e8c09a'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.28 * r, 0.36 * r, 0.24 * r, 0, 0, Math.PI * 2); ctx.fill(); goz(0.2, -0.12); burun(0.2, '#5a3a2a', 0.08);
  } else if (tur === 'kelp') {
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 0.6 * r, -0.05 * r, 0.2 * r, 0.42 * r, sg * 0.25, 0, Math.PI * 2); boya(ctx, '#8a6a4a', KONTUR, 4); }
    daire(ctx, 0, 0, 0.62 * r, '#d8b48a', 5); ctx.beginPath(); ctx.ellipse(0, 0.26 * r, 0.3 * r, 0.22 * r, 0, 0, Math.PI * 2); ctx.fillStyle = '#f2e0c4'; ctx.fill(); goz(0.22, -0.12); burun(0.16);
  } else if (tur === 'horoz') {
    for (let k = 0; k < 3; k++) daire(ctx, (-0.2 + k * 0.2) * r, -0.62 * r - (k === 1 ? 0.06 * r : 0), 0.17 * r, '#d84a3a', 4);
    daire(ctx, 0, 0, 0.6 * r, '#f6f0e4', 5); ctx.beginPath(); ctx.moveTo(-0.14 * r, 0.06 * r); ctx.lineTo(0.14 * r, 0.06 * r); ctx.lineTo(0, 0.32 * r); ctx.closePath(); boya(ctx, '#f2b440', KONTUR, 4);
    ctx.beginPath(); ctx.ellipse(0, 0.42 * r, 0.08 * r, 0.12 * r, 0, 0, Math.PI * 2); boya(ctx, '#d84a3a', KONTUR, 3); goz(0.24, -0.14, 0.9);
  } else if (tur === 'tilki') {
    kulakU('#e8803a', 0.5, -0.42); ctx.beginPath(); ctx.moveTo(-0.68 * r, -0.25 * r); ctx.quadraticCurveTo(0, -0.7 * r, 0.68 * r, -0.25 * r); ctx.quadraticCurveTo(0.4 * r, 0.4 * r, 0, 0.62 * r); ctx.quadraticCurveTo(-0.4 * r, 0.4 * r, -0.68 * r, -0.25 * r); ctx.closePath(); boya(ctx, '#e8803a', KONTUR, 5);
    ctx.beginPath(); ctx.moveTo(-0.5 * r, 0.0); ctx.quadraticCurveTo(0, 0.2 * r, 0.5 * r, 0); ctx.quadraticCurveTo(0.3 * r, 0.42 * r, 0, 0.6 * r); ctx.quadraticCurveTo(-0.3 * r, 0.42 * r, -0.5 * r, 0); ctx.fillStyle = '#fbf0dc'; ctx.fill(); goz(0.24, -0.14, 0.9); burun(0.52, '#3a2a22', 0.09);
  } else if (tur === 'ayi') {
    kulakY('#7a5236', 0.52, -0.55, 0.2); daire(ctx, 0, 0, 0.66 * r, '#7a5236', 5);
    ctx.beginPath(); ctx.ellipse(0, 0.24 * r, 0.3 * r, 0.22 * r, 0, 0, Math.PI * 2); ctx.fillStyle = '#c8a07a'; ctx.fill(); goz(0.24, -0.12); burun(0.16);
  } else if (tur === 'kedi') {
    kulakU('#9aa0a8', 0.48, -0.42); daire(ctx, 0, 0, 0.62 * r, '#9aa0a8', 5);
    goz(0.24, -0.08); ctx.beginPath(); ctx.moveTo(-0.07 * r, 0.14 * r); ctx.lineTo(0.07 * r, 0.14 * r); ctx.lineTo(0, 0.22 * r); ctx.closePath(); ctx.fillStyle = '#e88a9a'; ctx.fill();
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; for (const sg of [-1, 1]) for (const dy of [0.16, 0.26]) { ctx.beginPath(); ctx.moveTo(sg * 0.2 * r, dy * r); ctx.lineTo(sg * 0.52 * r, (dy - 0.04) * r); ctx.stroke(); }
  }
}
function hayvanMadalyon(ctx, x, y, r, tur, olcek = 1, soluk = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.arc(5, 7, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); boya(ctx, '#fbf3df', KONTUR, 6);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, Math.PI * 2); ctx.clip(); hayvanYuz(ctx, tur, r * 0.85); ctx.restore();
  if (soluk > 0.01) { ctx.fillStyle = `rgba(60,50,70,${0.6 * soluk})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// ---------------------------------------------------------------- asma: çardak, gövde, yaprak (yeşillik 0..1), salkımlar (sayı/renk)
const UZUM_RENK = ['#7a4a8a', '#5a8a3a', '#d84a5a', '#e8b04a', '#4a6ab0', '#a84aa0', '#3a3a5a', '#e8803a', '#8ac04a', '#c83a6a'];
function asma(ctx, x, zemin, t, yesil = 0, uzum = 0, renkli = false, kuru = 0) {
  // çardak
  for (const dx of [-260, 260]) { ctx.beginPath(); ctx.rect(x + dx - 12, zemin - 520, 24, 520); boya(ctx, '#8a6a4a', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(x - 300, zemin - 540, 600, 24); boya(ctx, '#8a6a4a', KONTUR, 5);
  // gövde (kuruyken gri-kahve, ince)
  const g = renkKar('#7a6a5a', '#6a4a30', yesil);
  ctx.beginPath(); ctx.moveTo(x - 16, zemin); ctx.bezierCurveTo(x - 40, zemin - 160, x + 30, zemin - 300, x - 6, zemin - 420 - 100 * yesil); ctx.lineTo(x + 12, zemin - 420 - 100 * yesil); ctx.bezierCurveTo(x + 50, zemin - 300, x - 18, zemin - 160, x + 16, zemin); ctx.closePath(); boya(ctx, g, KONTUR, 5);
  // kuru dallar
  if (yesil < 0.99) { ctx.save(); ctx.globalAlpha = 1 - yesil; ctx.strokeStyle = KONTUR; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (const [a, b, c, d] of [[0, -380, -120, -440], [0, -300, 110, -360], [0, -420, 60, -500]]) { ctx.beginPath(); ctx.moveTo(x + a, zemin + b); ctx.quadraticCurveTo(x + (a + c) / 2, zemin + b - 40 - kuru * 20, x + c, zemin + d + kuru * 40); ctx.stroke(); } ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 5; for (const [a, b, c, d] of [[0, -380, -120, -440], [0, -300, 110, -360], [0, -420, 60, -500]]) { ctx.beginPath(); ctx.moveTo(x + a, zemin + b); ctx.quadraticCurveTo(x + (a + c) / 2, zemin + b - 40 - kuru * 20, x + c, zemin + d + kuru * 40); ctx.stroke(); } ctx.restore(); }
  // yapraklar çardağın üstünde (sırayla belirir)
  const n = 16;
  for (let k = 0; k < n; k++) {
    const u = sinirla(yesil * 1.3 - k / n * 0.3); if (u <= 0.01) continue;
    const xx = x - 280 + (k % 8) * 80, yy = zemin - 560 + Math.floor(k / 8) * 70 + Math.sin(k * 2.3) * 14;
    ctx.save(); ctx.translate(xx, yy); ctx.scale(u, u); asmaYaprak(ctx, 0, 0, 56, Math.sin(k) * 0.4); ctx.restore();
  }
  // salkımlar
  const m = renkli ? 10 : 3;
  for (let k = 0; k < m; k++) {
    const u = sinirla(uzum * 1.6 - k / m * 0.6); if (u <= 0.01) continue;
    const xx = x - 250 + k * (500 / (m - 1)), yy = zemin - 470 + (k % 2) * 30;
    salkim(ctx, xx, yy, 0.8 * u, renkli ? UZUM_RENK[k % UZUM_RENK.length] : '#8ac04a');
  }
}
function asmaYaprak(ctx, x, y, s, aci = 0, renk = '#5a9a3a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.bezierCurveTo(-s * 0.9, s * 0.2, -s * 0.8, -s * 0.6, -s * 0.3, -s * 0.5); ctx.quadraticCurveTo(0, -s * 0.8, s * 0.3, -s * 0.5); ctx.bezierCurveTo(s * 0.8, -s * 0.6, s * 0.9, s * 0.2, 0, s * 0.5); ctx.closePath(); boya(ctx, renk, KONTUR, 4);
  ctx.strokeStyle = rgba('#2a4a2a', 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, s * 0.45); ctx.lineTo(0, -s * 0.45); ctx.moveTo(0, 0); ctx.lineTo(-s * 0.45, -s * 0.2); ctx.moveTo(0, 0); ctx.lineTo(s * 0.45, -s * 0.2); ctx.stroke();
  ctx.restore();
}
function salkim(ctx, x, y, s, renk) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 0); ctx.stroke();
  const d = []; for (let row = 0; row < 5; row++) for (let k = 0; k <= 4 - row; k++) d.push([(k - (4 - row) / 2) * 30, 14 + row * 26, 17]);
  daireKumesi(ctx, d, renk, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (const [a, b] of d) { ctx.beginPath(); ctx.arc(a - 5, b - 5, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// şarap kadehi (el kancası)
const kadehEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.25 * R); const s = R / 100;
  ctx.beginPath(); ctx.moveTo(-34 * s, -60 * s); ctx.lineTo(34 * s, -60 * s); ctx.quadraticCurveTo(34 * s, 0, 0, 6 * s); ctx.quadraticCurveTo(-34 * s, 0, -34 * s, -60 * s); ctx.closePath(); boya(ctx, 'rgba(230,240,250,0.85)', KONTUR, 4 * s);
  ctx.beginPath(); ctx.moveTo(-30 * s, -36 * s); ctx.lineTo(30 * s, -36 * s); ctx.quadraticCurveTo(28 * s, -2 * s, 0, 2 * s); ctx.quadraticCurveTo(-28 * s, -2 * s, -30 * s, -36 * s); ctx.closePath(); ctx.fillStyle = '#8a2a3a'; ctx.fill();
  ctx.beginPath(); ctx.rect(-4 * s, 6 * s, 8 * s, 40 * s); boya(ctx, 'rgba(230,240,250,0.9)', KONTUR, 3 * s);
  ctx.beginPath(); ctx.ellipse(0, 48 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2); boya(ctx, 'rgba(230,240,250,0.9)', KONTUR, 3 * s);
  ctx.restore();
};
