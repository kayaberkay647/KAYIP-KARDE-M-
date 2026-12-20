// DÜĞÜN YEMEĞİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- koyun (sevimli, yandan)
function koyun(ctx, x, y, s, t = 0, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  for (const dx of [-60, -25, 30, 65]) tup(ctx, [[dx, 40], [dx, 120]], 16, '#3a3236');
  daireKumesi(ctx, [[-70, -10, 50], [-20, -40, 56], [40, -36, 54], [80, 0, 46], [20, 20, 56], [-50, 28, 48]], '#f6f2ea', 6);
  ctx.save(); ctx.translate(-120, -30 + Math.sin(t * 2) * 4); ctx.rotate(-0.15);
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 50, 0, 0, Math.PI * 2); boya(ctx, '#4a4044', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(-36, -16, 22, 12, -0.5, 0, Math.PI * 2); boya(ctx, '#5a5054', KONTUR, 4); ctx.beginPath(); ctx.ellipse(34, -20, 22, 12, 0.5, 0, Math.PI * 2); boya(ctx, '#5a5054', KONTUR, 4);
  daire(ctx, -12, -6, 6, '#ffffff', 0); daire(ctx, 14, -6, 6, '#ffffff', 0);
  daireKumesi(ctx, [[-14, -44, 18], [8, -48, 18], [26, -40, 14]], '#f6f2ea', 4);
  ctx.restore();
  ctx.restore();
}
// kazan (et yemeği, buharlı)
function kazan(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(120, -60); ctx.quadraticCurveTo(130, 60, 0, 70); ctx.quadraticCurveTo(-130, 60, -120, -60); boya(ctx, '#8a8e98', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(0, -60, 124, 26, 0, 0, Math.PI * 2); boya(ctx, '#a0582e', KONTUR, 6);
  daireKumesi(ctx, [[-50, -66, 20], [0, -70, 24], [50, -64, 20]], '#b86a3a', 4);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 130, -30, 18, 10, 0, 0, Math.PI * 2); boya(ctx, '#6a6e78', KONTUR, 4); }
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let k = -1; k <= 1; k++) { const u = (t * 0.6 + k * 0.3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(k * 50, -100 - u * 120); ctx.quadraticCurveTo(k * 50 + 24, -130 - u * 120, k * 50, -160 - u * 120); ctx.stroke(); }
  ctx.restore();
}
// yer sofrası (hasır) + hurma kâsesi + kavrulmuş un kâsesi
function yerSofrasi(ctx, x, y, s, hurmaA = 1, unA = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 380, 90, 0, 0, Math.PI * 2); boya(ctx, '#c8a060', KONTUR, 6);
  ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 380 - k * 80, 90 - k * 19, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (hurmaA > 0.01) { ctx.save(); ctx.globalAlpha = hurmaA; ctx.translate(-130, -30);
    ctx.beginPath(); ctx.moveTo(-100, -20); ctx.quadraticCurveTo(0, 70, 100, -20); ctx.closePath(); boya(ctx, '#8a5a3a', KONTUR, 5);
    for (const [hx, hy] of [[-50, -34], [-10, -42], [30, -36], [60, -28], [-30, -24], [10, -26]]) { ctx.beginPath(); ctx.ellipse(hx, hy, 24, 14, 0.3, 0, Math.PI * 2); boya(ctx, '#6a2e1e', KONTUR, 3); }
    ctx.restore(); }
  if (unA > 0.01) { ctx.save(); ctx.globalAlpha = unA; ctx.translate(150, -30);
    ctx.beginPath(); ctx.moveTo(-100, -20); ctx.quadraticCurveTo(0, 70, 100, -20); ctx.closePath(); boya(ctx, '#7a6a5a', KONTUR, 5);
    ctx.beginPath(); ctx.moveTo(-90, -20); ctx.quadraticCurveTo(0, -80, 90, -20); ctx.closePath(); boya(ctx, '#d8b47a', KONTUR, 4);
    ctx.restore(); }
  ctx.restore();
}
// simit
function simit(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 44, 0, 0, Math.PI * 2); ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2, true); boya(ctx, '#c47a3a', KONTUR, 5);
  ctx.fillStyle = '#f4e6c4'; for (let k = 0; k < 14; k++) { const a = k * 0.45; ctx.fillRect(Math.cos(a) * 42 - 3, Math.sin(a) * 30 - 2, 6, 4); }
  ctx.restore();
}
const eldeSimitTepsi = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1] - 0.15 * R);
  ctx.beginPath(); ctx.ellipse(0, 0, 1.5 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(ctx, '#b8bcc4', KONTUR, LW * 0.8);
  [[-0.8, -0.2], [0, -0.28], [0.8, -0.2], [-0.4, -0.5], [0.4, -0.5]].forEach(([dx, dy], i) => simit(ctx, dx * R, dy * R, 0.011 * R, i * 0.3));
  ctx.restore();
};
const eldeSimit = (ctx, el, R) => simit(ctx, el[0], el[1] - 0.1 * R, 0.01 * R, 0.2);
// banknot ve uçuşan paralar (kaynaktan hedefe kavis)
function banknot(ctx, x, y, s, aci, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-50, -26, 100, 52, 6); boya(ctx, '#8ac88a', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 16, 0, 0, Math.PI * 2); boya(ctx, '#c8e8c0', KONTUR, 3);
  ctx.fillStyle = '#4a8a4a'; ctx.fillRect(-42, -18, 14, 8); ctx.fillRect(28, 10, 14, 8);
  ctx.restore();
}
function paraAkisi(ctx, t, t0, [x0, y0], [x1, y1], alfa = 1, n = 8) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const u = ((t - t0) * 0.7 + k / n) % 1;
    const x = kar(x0, x1, u), y = kar(y0, y1, u) - Math.sin(u * Math.PI) * 220;
    banknot(ctx, x, y, 1.3, t * 2 + k, alfa * Math.min(1, (t - t0) / 0.4) * Math.sin(u * Math.PI));
  }
}
// belge (sertifika): "DÜĞÜN SALONUNU ZENGİN ETTİK" — kırmızı mühür + kurdele
function belge(ctx, x, y, s, alfa = 1, aci = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-300, -210, 600, 420, 18); boya(ctx, '#fbf4e2', KONTUR, 8);
  ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-270, -180, 540, 360, 10); ctx.stroke();
  yaziKonturlu(ctx, 'BELGE', 0, -110, 60, '#b8862e', 0);
  yaziKonturlu(ctx, 'DÜĞÜN SALONUNU', 0, -20, 40, '#3a2e28', 0);
  yaziKonturlu(ctx, 'ZENGİN ETTİK', 0, 36, 46, '#c0444e', 0);
  ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-220, 120); ctx.lineTo(-40, 120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 150); ctx.lineTo(120, 230); ctx.lineTo(150, 210); ctx.lineTo(180, 230); ctx.closePath(); boya(ctx, '#c0444e', KONTUR, 4);
  daire(ctx, 150, 130, 50, '#d9534f', 6); daire(ctx, 150, 130, 32, '#e8746a', 3);
  ctx.restore();
}
// masraf kolisi (sırtta taşınan)
function koli(ctx, x, y, w, h, yazi, renk = '#c89a62') {
  ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); boya(ctx, renk, KONTUR, 6);
  ctx.fillStyle = 'rgba(120,80,40,0.25)'; ctx.fillRect(x - 12, y - h, 24, h);
  yaziKonturlu(ctx, yazi, x, y - h / 2 + 12, Math.min(40, w * 0.16), '#ffffff', 8);
}
// fatura yığını (masada)
function faturalar(ctx, x, y, s, n, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < n; k++) {
    ctx.save(); ctx.translate(Math.sin(k * 2.3) * 30, -k * 22); ctx.rotate(Math.sin(k * 1.7) * 0.12);
    ctx.beginPath(); ctx.rect(-120, -16, 240, 32); boya(ctx, k % 2 ? '#f4f0e8' : '#ece6da', KONTUR, 4); ctx.restore();
  }
  ctx.save(); ctx.translate(0, -n * 22 - 70); ctx.rotate(-0.06);
  ctx.beginPath(); ctx.rect(-130, -60, 260, 120); boya(ctx, '#ffffff', KONTUR, 5);
  yaziKonturlu(ctx, 'BORÇ', 0, -6, 44, '#d9534f', 0);
  ctx.strokeStyle = '#b0a89a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-90, 30); ctx.lineTo(90, 30); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// dalgalı gelir grafiği kartı
function dalgaKart(ctx, x, y, s, alfa, t) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-280, -170, 560, 340, 30); boya(ctx, '#fbf6ec', KONTUR, 7);
  yaziKonturlu(ctx, 'GELİR', -180, -110, 40, '#3a2e28', 0);
  ctx.strokeStyle = '#b8b0a2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-240, 110); ctx.lineTo(240, 110); ctx.moveTo(-240, 110); ctx.lineTo(-240, -70); ctx.stroke();
  const u = sinirla((t % 100)), n = 60;
  ctx.strokeStyle = '#2f7f8a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= n; i++) { const xx = -230 + i * 460 / n, yy = 20 - 70 * Math.sin(i / n * Math.PI * 3); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke();
  ctx.restore();
}
// ikon kartı: kare kart + çizim + alt yazı
function ikonKart(ctx, x, y, s, alfa, ciz, yazi, renk = '#fbf6ec') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s * (0.9 + 0.1 * alfa), s * (0.9 + 0.1 * alfa));
  ctx.beginPath(); ctx.roundRect(-170, -170, 340, 340, 34); boya(ctx, renk, KONTUR, 7);
  ctx.save(); ctx.translate(0, -20); ciz(ctx); ctx.restore();
  if (yazi) yaziKonturlu(ctx, yazi, 0, 138, 38, '#3a2e28', 0);
  ctx.restore();
}
const ikonTabak = (c, dolu) => {
  c.beginPath(); c.ellipse(0, 30, 120, 36, 0, 0, Math.PI * 2); boya(c, '#f4f4f0', KONTUR, 6);
  c.beginPath(); c.ellipse(0, 26, 80, 22, 0, 0, Math.PI * 2); boya(c, '#e8e4dc', KONTUR, 3);
  if (dolu) daireKumesi(c, [[-40, 6, 30], [0, -4, 36], [40, 6, 30], [-10, -30, 26], [24, -24, 22]], '#c06a3a', 4);
};
const ikonUnCuvali = c => {
  c.beginPath(); c.moveTo(-80, 90); c.quadraticCurveTo(-100, -20, -60, -80); c.lineTo(60, -80); c.quadraticCurveTo(100, -20, 80, 90); c.closePath(); boya(c, '#f0e6d0', KONTUR, 6);
  c.beginPath(); c.moveTo(-60, -80); c.lineTo(-40, -110); c.lineTo(40, -110); c.lineTo(60, -80); boya(c, '#e4d6bc', KONTUR, 5);
  yaziKonturlu(c, 'UN', 0, 20, 56, '#b8862e', 0);
};
const ikonEt = c => { c.beginPath(); c.ellipse(0, 0, 100, 70, -0.3, 0, Math.PI * 2); boya(c, '#d0605a', KONTUR, 6); c.beginPath(); c.ellipse(-20, -10, 50, 30, -0.3, 0, Math.PI * 2); boya(c, '#f0e0d0', KONTUR, 4); tup(c, [[70, 40], [120, 80]], 22, '#f4ecdc'); };
const ikonSimit = c => simit(c, 0, 0, 1.6, 0.1);
const ikonKoyun = c => koyun(c, 20, -10, 0.75);
// dans eden kalabalık (siluet, zıplayan)
function dansKalabalik(ctx, t, y, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa;
  const renk = ['#7a5a8a', '#5a7a9a', '#9a5a6a', '#6a8a6a', '#8a6a4a', '#5a6a8a', '#9a7a5a'];
  for (let k = 0; k < 9; k++) {
    const x = 60 + k * 120, z = Math.abs(Math.sin(t * 5 + k * 1.3)) * 40, yy = y - z - (k % 2) * 30;
    ctx.fillStyle = renk[k % 7];
    ctx.beginPath(); ctx.arc(x, yy - 210, 40, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x - 44, yy - 170, 88, 150, 30); ctx.fill();
    ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = renk[k % 7];
    const a = Math.sin(t * 5 + k) * 0.5;
    ctx.beginPath(); ctx.moveTo(x - 40, yy - 150); ctx.lineTo(x - 90, yy - 250 + a * 40); ctx.moveTo(x + 40, yy - 150); ctx.lineTo(x + 90, yy - 250 - a * 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 20, yy - 30); ctx.lineTo(x - 30, yy + 40); ctx.moveTo(x + 20, yy - 30); ctx.lineTo(x + 30, yy + 40); ctx.stroke();
  }
  ctx.restore();
}
function takvim(ctx, x, y, olcek, gun, renk, alt, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek); ctx.globalAlpha = Math.min(1, olcek);
  ctx.beginPath(); ctx.roundRect(-230, -150, 460, 300, 24); boya(ctx, '#ffffff', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-230, -150, 460, 100, [24, 24, 0, 0]); boya(ctx, renk, KONTUR, 7);
  for (const sx of [-120, 120]) { daire(ctx, sx, -150, 16, '#5a5a60', 4); }
  yaziKonturlu(ctx, gun, 0, -98, 58, '#ffffff', 10);
  yaziKonturlu(ctx, alt, 0, 52, 50, renk, 0);
  ctx.restore();
}
function konfeti(ctx, t, t0, alfa = 1) {
  if (t < t0) return;
  const r = rastgele(7), renk = ['#ffd23f', '#e5383b', '#5fb84a', '#8fd3f4', '#f27a9b'];
  ctx.save(); ctx.globalAlpha = alfa;
  for (let i = 0; i < 26; i++) {
    const x = r() * W, h = r(), y = ((t - t0) * (120 + 80 * h) + r() * 400) - 120;
    ctx.save(); ctx.translate(x + Math.sin(t * 2 + i) * 30, y); ctx.rotate(t * (1 + h) + i);
    ctx.fillStyle = renk[i % 5]; ctx.fillRect(-12, -6, 24, 12); ctx.restore();
  }
  ctx.restore();
}
