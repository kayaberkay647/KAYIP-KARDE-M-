// YEŞİL PERİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// yeşil şişe (etiket: kanatlı peri simgesi + %92), hafif yeşil parıltı
function periSise(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, -120, 10, 0, -120, 200); g.addColorStop(0, `rgba(170,240,90,${0.35 + 0.08 * Math.sin(t * 2)})`); g.addColorStop(1, 'rgba(170,240,90,0)');
  ctx.fillStyle = g; ctx.fillRect(-200, -320, 400, 400);
  ctx.beginPath(); ctx.moveTo(-18, -290); ctx.lineTo(18, -290); ctx.lineTo(18, -200); ctx.quadraticCurveTo(62, -180, 62, -130); ctx.lineTo(62, 0); ctx.lineTo(-62, 0); ctx.lineTo(-62, -130); ctx.quadraticCurveTo(-62, -180, -18, -200); ctx.closePath();
  boya(ctx, '#8ad04a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(-22, -310, 44, 30); boya(ctx, '#2e2420', KONTUR, 4);
  ctx.beginPath(); ctx.rect(-50, -130, 100, 110); boya(ctx, '#f6f0dc', KONTUR, 4);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 14, -104, 14, 9, sg * 0.5, 0, Math.PI * 2); boya(ctx, '#6ab04a', KONTUR, 2.5); }
  daire(ctx, 0, -104, 6, KONTUR, 0);
  yaziKonturlu(ctx, '%92', 0, -56, 34, '#2e2420', 0);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-48, -190, 12, 170);
  ctx.restore();
}
// küçük kadeh (yeşil)
function kadeh(ctx, x, y, s, dolu = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-26, -80); ctx.lineTo(26, -80); ctx.lineTo(20, 0); ctx.lineTo(-20, 0); ctx.closePath(); boya(ctx, 'rgba(230,245,240,0.5)', KONTUR, 4);
  if (dolu > 0.02) { ctx.fillStyle = 'rgba(150,220,70,0.85)'; const h = 72 * dolu; ctx.beginPath(); ctx.moveTo(-20 - 5 * h / 80, -h); ctx.lineTo(20 + 5 * h / 80, -h); ctx.lineTo(20, 0); ctx.lineTo(-20, 0); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// yeşil peri: parlayan küçük peri (yaprak kanatlar, yıldız uçlu değnek)
function yesilPeri(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y + Math.sin(t * 2) * 10 / s); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, 5, 0, 0, 140); g.addColorStop(0, 'rgba(190,250,110,0.7)'); g.addColorStop(1, 'rgba(190,250,110,0)'); ctx.fillStyle = g; ctx.fillRect(-140, -140, 280, 280);
  const k = 0.85 + 0.15 * Math.sin(t * 12);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 46, -20, 44 * k, 22, sg * -0.6, 0, Math.PI * 2); boya(ctx, 'rgba(200,250,170,0.85)', KONTUR, 4); ctx.beginPath(); ctx.ellipse(sg * 36, 18, 30 * k, 14, sg * 0.5, 0, Math.PI * 2); boya(ctx, 'rgba(200,250,170,0.85)', KONTUR, 4); }
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(26, 40, 20, 70); ctx.lineTo(-20, 70); ctx.quadraticCurveTo(-26, 40, 0, -10); ctx.closePath(); boya(ctx, '#7ac84a', KONTUR, 4);
  daire(ctx, 0, -34, 26, '#c8f0a0', 4);
  for (const sg of [-1, 1]) ctx.fillStyle = KONTUR, ctx.beginPath(), ctx.arc(sg * 9, -36, 3.5, 0, Math.PI * 2), ctx.fill();
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 9, 0.3, Math.PI - 0.3); ctx.stroke();
  tup(ctx, [[18, 20], [56, -20]], 5, '#f6d04a'); isilti(ctx, 60, -26, 20, 0.6 + 0.4 * Math.sin(t * 5));
  ctx.restore();
}
// hazırlık (yakın plan): bardak, üstünde delikli kaşık + şeker; şişeden dökülür, şeker yanar (yeşil alev)
function hazirlik(ctx, t, tDok, tYak) {
  ctx.fillStyle = '#3a2a30'; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  lambaIsigi(ctx, 540, 600, 900, 1.2);
  ctx.fillStyle = '#c8b090'; ctx.fillRect(-700, 1300, W + 1400, 1200);
  ctx.fillStyle = 'rgba(160,60,50,0.25)'; for (let x = -680; x < W + 700; x += 120) ctx.fillRect(x, 1300, 60, 1200);
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 6);
  // su bardağı
  ctx.save(); ctx.translate(540, 1420);
  ctx.beginPath(); ctx.moveTo(-130, -420); ctx.lineTo(130, -420); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.closePath(); boya(ctx, 'rgba(220,240,240,0.35)', KONTUR, 7);
  const dolu = 0.15 + 0.45 * yumusak(aralik(t, tDok, tDok + 1.6));
  ctx.fillStyle = 'rgba(150,220,70,0.8)'; const h = 420 * dolu; ctx.beginPath(); ctx.moveTo(-110 - 20 * dolu, -h); ctx.lineTo(110 + 20 * dolu, -h); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-100, -400, 18, 380);
  // delikli kaşık + şeker
  ctx.beginPath(); ctx.roundRect(-230, -440, 460, 26, 12); boya(ctx, '#c8ccd4', KONTUR, 5);
  for (let k = -3; k <= 3; k++) daire(ctx, k * 26, -427, 5, '#7a7e88', 0);
  ctx.beginPath(); ctx.rect(-50, -520, 100, 80); boya(ctx, '#fbfaf4', KONTUR, 5);
  ctx.restore();
  // dökülen ince akış (şişe sağ üstten)
  const dk = aralik(t, tDok - 0.3, tDok + 1.8);
  if (dk > 0 && dk < 1) { periSise(ctx, 830, 560, 1.1, t, 1); ctx.strokeStyle = 'rgba(150,220,70,0.9)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(720, 400); ctx.quadraticCurveTo(600, 520, 545, 900); ctx.stroke(); }
  // yeşil alev
  if (t > tYak) { const a = belir(t, tYak, 0.5); ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 3; k++) { const f = 1 + 0.12 * Math.sin(t * 9 + k * 2); ctx.beginPath(); ctx.moveTo(540 - 50 + k * 10, 900); ctx.quadraticCurveTo(540 - 70 + k * 30, 900 - 120 * f, 540 - 10 + k * 15, 900 - 230 * f + k * 40); ctx.quadraticCurveTo(540 + 60 - k * 10, 900 - 110 * f, 540 + 50 - k * 10, 900); ctx.closePath(); boya(ctx, ['rgba(120,220,90,0.8)', 'rgba(170,240,110,0.85)', 'rgba(230,255,190,0.9)'][k], null, 0); } ctx.restore(); }
}
// haber ekranı (telefon): "İçip sokakta koşmuş!" + koşan siluet
function haberTel(ctx, t) {
  ctx.fillStyle = '#2a3442'; ctx.fillRect(-700, -700, W + 1400, H + 1400);
  ctx.save(); ctx.translate(540, 960);
  ctx.beginPath(); ctx.roundRect(-330, -640, 660, 1280, 70); boya(ctx, '#1e1e24', KONTUR, 8);
  ctx.beginPath(); ctx.roundRect(-300, -600, 600, 1200, 46); boya(ctx, '#fbfaf6', null, 0);
  ctx.beginPath(); ctx.roundRect(-270, -540, 540, 70, 14); boya(ctx, '#e0443a', null, 0);
  yaziKonturlu(ctx, 'HABER', 0, -503, 44, '#ffffff', 0);
  ctx.beginPath(); ctx.roundRect(-270, -440, 540, 420, 20); boya(ctx, '#cfe0ea', KONTUR, 5);
  ctx.fillStyle = '#9ab0c0'; for (let k = 0; k < 4; k++) ctx.fillRect(-250 + k * 130, -260 - (k % 2) * 60, 100, 240 + (k % 2) * 60);
  // koşan siluet
  const f = Math.sin(t * 8), x = -120 + ((t * 90) % 260);
  ctx.fillStyle = '#2e2420'; daire(ctx, x, -230, 26, '#2e2420', 0);
  tup(ctx, [[x, -200], [x + 6, -120]], 26, '#2e2420');
  tup(ctx, [[x + 6, -120], [x + 6 + 30 * f, -60]], 18, '#2e2420'); tup(ctx, [[x + 6, -120], [x + 6 - 30 * f, -60]], 18, '#2e2420');
  tup(ctx, [[x, -190], [x + 34 * f, -150]], 14, '#2e2420'); tup(ctx, [[x, -190], [x - 34 * f, -150]], 14, '#2e2420');
  ctx.font = `800 46px ${YAZI_TIPI}`; ctx.textAlign = 'left'; ctx.fillStyle = '#2a2a30';
  ctx.fillText('Yeşil periyi içti,', -260, 70); ctx.fillText('sokaklarda koştu!', -260, 130);
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.roundRect(-260, 200 + k * 60, 500 - (k % 2) * 120, 24, 12); ctx.fillStyle = '#e2dcd0'; ctx.fill(); }
  ctx.restore();
}
function kagitPara(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-60, -30, 120, 60, 6); boya(ctx, '#9fd08a', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-50, -21, 100, 42, 4); boya(ctx, null, '#5a9a4a', 3);
  daire(ctx, 0, 0, 14, '#c8e6b4', 3);
  ctx.restore();
}
// lastik (yandan, sırtı dişli); s ölçek, aci dönüş
function lastik(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  daire(ctx, 0, 0, 60, '#2e2e34', 6);
  ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); ctx.stroke(); }
  daire(ctx, 0, 0, 30, '#9aa0aa', 5); daire(ctx, 0, 0, 12, '#5a5e68', 3);
  ctx.restore();
}
// lastik adam: üst üste siyah lastiklerden gövde, lastik kafa (kızgın yüz), kollarında lastikler
// o: {kol: 0..1 (fırlatma: sağ kol öne), kiz: 0..1, yuruF}
function lastikAdam(ctx, x, zemin, s, t, o = {}) {
  ctx.save(); ctx.translate(x, zemin); ctx.scale(s, s);
  const sal = Math.sin(t * 2.2) * 4, yf = o.yuruF ? Math.sin(t * 7) : 0;
  // bacaklar (kısa lastik yığınları)
  for (const sg of [-1, 1]) { for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.roundRect(sg * 60 - 52, -70 - k * 60 - (sg * yf > 0 ? 14 * Math.abs(yf) : 0), 104, 62, 30); boya(ctx, '#2e2e34', KONTUR, 6); } ctx.beginPath(); ctx.roundRect(sg * 60 - 60, -20, 120, 30, 14); boya(ctx, '#4a4a52', KONTUR, 5); }
  // gövde: 4 kalın lastik
  for (let k = 0; k < 4; k++) { const w = [230, 260, 250, 210][k]; ctx.beginPath(); ctx.roundRect(-w / 2, -250 - k * 90 + sal * (k / 4), w, 96, 46); boya(ctx, '#34343c', KONTUR, 7); ctx.strokeStyle = '#4a4a54'; ctx.lineWidth = 6; for (let j = -3; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(j * w / 8, -244 - k * 90 + sal * (k / 4)); ctx.lineTo(j * w / 8 + 10, -166 - k * 90 + sal * (k / 4)); ctx.stroke(); } }
  // kollar: lastik halkalar; sağ kol fırlatma
  for (const sg of [-1, 1]) {
    const kol = sg > 0 ? (o.kol || 0) : 0;
    const omuz = [sg * 120, -470], el = [sg * (200 - 40 * kol), -330 - 200 * kol];
    for (let k = 0; k <= 3; k++) { const u = k / 3; lastik(ctx, kar(omuz[0], el[0], u), kar(omuz[1], el[1], u), 0.62, t * (sg > 0 ? 2 : -2)); }
    daire(ctx, el[0] + sg * 10, el[1] + 20, 34, '#5a5a62', 6);
  }
  // kafa: lastik + yüz
  ctx.save(); ctx.translate(0, -640 + sal * 0.6);
  daire(ctx, 0, 0, 120, '#2e2e34', 7);
  ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 8; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 100, Math.sin(a) * 100); ctx.lineTo(Math.cos(a) * 116, Math.sin(a) * 116); ctx.stroke(); }
  daire(ctx, 0, 0, 90, '#c8ccd4', 6);
  const kz = o.kiz === undefined ? 1 : o.kiz;
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(sg * 32, 0, 20, 24, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 4); daire(ctx, sg * 30, 4, 9, KONTUR, 0);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sg * 56, -30 - 14 * kz); ctx.lineTo(sg * 12, -26 + 4 * kz); ctx.stroke();
  }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 7; ctx.beginPath(); if (kz > 0.5) { ctx.moveTo(-28, 52); ctx.quadraticCurveTo(0, 36, 28, 52); } else { ctx.moveTo(-28, 44); ctx.quadraticCurveTo(0, 58, 28, 44); } ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// uçan lastik: (x0,y0)'dan kameraya doğru büyüyerek gelir
function ucanLastik(ctx, x0, y0, x1, y1, t, t0, sure = 1.1, s0 = 0.5, s1 = 2.4) {
  const u = (t - t0) / sure; if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, (1 - u) * 4);
  lastik(ctx, kar(x0, x1, u), kar(y0, y1, u) - Math.sin(u * Math.PI) * 120, kar(s0, s1, u * u), t * 6);
  ctx.restore();
}
// baş dönmesi sarmalı + yıldızlar
function basDonme(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s * 0.45);
  ctx.strokeStyle = '#c8f0a0'; ctx.lineWidth = 8; ctx.beginPath();
  for (let a = 0; a < 12; a += 0.2) { const r = 10 + a * 9; const px = Math.cos(a + t * 3) * r, py = Math.sin(a + t * 3) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  ctx.restore();
  for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; isilti(ctx, x + Math.cos(a) * 120 * s, y + Math.sin(a) * 40 * s, 24 * s, alfa); }
}
