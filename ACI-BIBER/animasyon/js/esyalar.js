// ACI BİBER — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// acı sivri biber (ince, kıvrık)
function aciBiber(ctx, x, y, s = 1, aci = 0, renk = '#4a9a3e') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-70, -6); ctx.bezierCurveTo(-20, -16, 40, -12, 76, 14); ctx.quadraticCurveTo(80, 20, 72, 18); ctx.bezierCurveTo(40, 6, -20, 12, -70, 8); ctx.closePath();
  boya(ctx, renk, KONTUR, 4);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, -4); ctx.quadraticCurveTo(10, -10, 50, 2); ctx.stroke();
  tup(ctx, [[-70, 1], [-86, -10]], 7, '#3e6a2a');
  ctx.restore();
}
// çorba kâsesi (mercimek) + buhar
function corbaKase(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const u = (t * 0.4 + k / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo((k - 1) * 30, -60 - u * 80); ctx.bezierCurveTo((k - 1) * 30 + 14, -80 - u * 80, (k - 1) * 30 - 14, -100 - u * 80, (k - 1) * 30, -120 - u * 80); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.ellipse(0, -52, 84, 18, 0, 0, Math.PI * 2); boya(ctx, '#e8a040', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-84, -52); ctx.quadraticCurveTo(-80, 0, -40, 0); ctx.lineTo(40, 0); ctx.quadraticCurveTo(80, 0, 84, -52); boya(ctx, '#fbfaf4', KONTUR, 5);
  daire(ctx, 20, -54, 7, '#c0302a', 0); daire(ctx, -16, -50, 5, '#c0302a', 0);
  ctx.restore();
}
// biber tabağı: n biber (z: [zamanlar] varsa tek tek belirir)
function biberTabak(ctx, x, y, n, z, t) {
  ctx.beginPath(); ctx.ellipse(x, y - 6, 110, 24, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5);
  for (let k = 0; k < n; k++) { const a = z ? belir(t, z[k]) : 1; if (a < 0.01) continue; aciBiber(ctx, x - 6 + ((k % 3) - 1) * 8, y - 14 - k * 9, 0.95 * a, 0.08 * ((k % 2) * 2 - 1)); }
}
// yeşillik yığını: maydanoz, roka, soğan halkası, marul; m 0..1+ (büyüdükçe yığın)
function yesillik(ctx, x, y, m) {
  ctx.beginPath(); ctx.ellipse(x, y - 6, 120, 26, 0, 0, Math.PI * 2); boya(ctx, '#e8e4dc', KONTUR, 5);
  const r = rastgele(7), n = Math.round(18 * m), hmax = 50 + 140 * Math.max(0, m - 1);
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n), xx = x + (r() - 0.5) * 200 * (1 - 0.5 * u), yy = y - 20 - u * hmax - r() * 30;
    const tip = i % 4;
    if (tip === 3) { ctx.beginPath(); ctx.ellipse(xx, yy, 22, 12, r() * 3, 0, Math.PI * 2); boya(ctx, '#f6e8f0', '#a04a7a', 5); }
    else { ctx.beginPath(); ctx.ellipse(xx, yy, 34, 16, r() * 3, 0, Math.PI * 2); boya(ctx, ['#4a9a3e', '#6ab04a', '#3e7a2e'][tip], KONTUR, 3.5); }
  }
}
// su bardağı
function suBardak(ctx, x, y, s, dolu = 0.8) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -100); ctx.lineTo(30, -100); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); boya(ctx, 'rgba(220,240,250,0.6)', KONTUR, 4.5);
  ctx.fillStyle = 'rgba(120,190,230,0.6)'; ctx.beginPath(); ctx.moveTo(-30 + 6 * (1 - dolu), -100 * dolu); ctx.lineTo(30 - 6 * (1 - dolu), -100 * dolu); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
const eldeBiber1 = (ctx, el, R) => aciBiber(ctx, el[0] + 0.1 * R, el[1] - 0.25 * R, R / 120, -1.1);
const eldeSu = (ctx, el, R) => suBardak(ctx, el[0], el[1] + 0.3 * R, R / 95);
const eldeBiberTabak = n => (ctx, el, R) => biberTabak(ctx, el[0], el[1] + 0.1 * R, n, null, 0);
// kulaktan duman
function kulakDuman(ctx, x, y, yon, t, alfa = 1) {
  if (alfa <= 0.01) return;
  for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; ctx.save(); ctx.globalAlpha = alfa * Math.sin(u * Math.PI) * 0.85; daire(ctx, x + yon * (20 + u * 90), y - u * 120, 18 + u * 26, '#f4f4f4', 4); ctx.restore(); }
}
// gözyaşı fışkırması (iki gözden yay çizerek)
function gozYasi(ctx, x, y, R, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) {
    const u = (t * 1.6 + k / 4) % 1, px = x + sg * (0.4 + u * 1.3) * R, py = y - Math.sin(u * Math.PI) * 0.6 * R + u * 0.9 * R;
    damla(ctx, px, py, 0.16 * R * (1 - 0.3 * u), '#8fd3f4', 1);
  }
  ctx.restore();
}
// kaçan yüz organları: minik bacaklı burun, göz, kulak (merkezden dışarı koşar)
function kacanOrgan(ctx, x, y, tip, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  const f = Math.sin(t * 14);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 10, 20); ctx.lineTo(sg * 10 + sg * f * 12, 52); ctx.stroke(); }
  if (tip === 'burun') { ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, 0, Math.PI * 2); boya(ctx, '#e86a5a', KONTUR, 5); }
  else if (tip === 'goz') { ctx.beginPath(); ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5); daire(ctx, 6, 2, 10, KONTUR, 0); }
  else { ctx.beginPath(); ctx.ellipse(0, 0, 22, 32, 0, 0, Math.PI * 2); boya(ctx, '#e8a88a', KONTUR, 5); ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(2, 0, 12, -1.2, 1.2); ctx.stroke(); }
  ctx.restore();
}
// acı göstergesi: ibre yavaşça kırmızıya döner; seviye yazısı
function aciOlcer(ctx, x, y, s, u, etiket, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, alfa); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-230, -170, 460, 300, 30); boya(ctx, '#fffaf0', KONTUR, 7);
  const renk = ['#6ab04a', '#f0c040', '#f08030', '#e0443a', '#9a1a2a'];
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(0, 40, 160, Math.PI + k * Math.PI / 5, Math.PI + (k + 1) * Math.PI / 5); ctx.strokeStyle = renk[k]; ctx.lineWidth = 40; ctx.lineCap = 'butt'; ctx.stroke(); }
  const a = Math.PI + Math.PI * Math.min(1.08, u);
  tup(ctx, [[0, 40], [Math.cos(a) * 130, 40 + Math.sin(a) * 130]], 14, '#2e2420'); daire(ctx, 0, 40, 18, '#2e2420', 0);
  yaziKonturlu(ctx, etiket, 0, 100, 46, '#e0443a', 0);
  ctx.restore();
}
