// ANNEM ŞAFİ — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- eşyalar: kedi, mama kabı, rakı bardağı, kola kutusu, terazi, fes, külah, diploma, tespih, konfeti
function kedi(ctx, x, y, s, t, renk = '#e89a4a', yon = 1, uyku = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * yon, s);
  ctx.beginPath(); ctx.moveTo(50, -20); ctx.bezierCurveTo(110, -20, 120, -70, 100 + 10 * Math.sin(t * 2.5 + x), -110); ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = renk; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, -40, 70, 48, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 6);
  ctx.beginPath(); ctx.arc(-50, -90, 42, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 6);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-50 + sg * 14, -124); ctx.lineTo(-50 + sg * 36, -148); ctx.lineTo(-50 + sg * 40, -104); ctx.closePath(); boya(ctx, renk, KONTUR, 5); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5;
  for (const sg of [-1, 1]) { ctx.beginPath(); if (uyku) { ctx.moveTo(-50 + sg * 16 - 8, -94); ctx.quadraticCurveTo(-50 + sg * 16, -86, -50 + sg * 16 + 8, -94); } else { ctx.arc(-50 + sg * 16, -94, 5, 0, Math.PI * 2); ctx.fillStyle = KONTUR; ctx.fill(); } ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-55, -80); ctx.lineTo(-45, -80); ctx.lineTo(-50, -74); ctx.closePath(); ctx.fillStyle = '#e5737a'; ctx.fill();
  ctx.restore();
}
function mama(ctx, x, y, s, renk = '#4a8ac8') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, 0, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 6); for (let k = 0; k < 5; k++) daire(ctx, -36 + k * 18, -10, 10, '#a86a3a', 3); ctx.restore(); }
// beyaz içkili ince uzun bardak (markasız)
function rakiBardak(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-30, -170, 60, 170); boya(ctx, 'rgba(220,235,245,0.6)', KONTUR, 5); ctx.fillStyle = '#f4f2ec'; ctx.fillRect(-26, -110, 52, 106); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-20, -160, 8, 140); ctx.restore(); }
// markasız kırmızı kola kutusu
function kolaKutu(ctx, x, y, s, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.beginPath(); ctx.roundRect(-40, -130, 80, 130, 10); boya(ctx, '#d02a2a', KONTUR, 6); ctx.beginPath(); ctx.ellipse(0, -130, 40, 10, 0, 0, Math.PI * 2); boya(ctx, '#c8c8d0', KONTUR, 4); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(0, -95, 40, -70); ctx.lineTo(40, -58); ctx.quadraticCurveTo(0, -83, -40, -58); ctx.closePath(); ctx.fill(); ctx.restore(); }
const kolaEl = (c, el, R) => kolaKutu(c, el[0], el[1] + 0.4 * R, R / 130);
const rakiEl = (c, el, R) => rakiBardak(c, el[0], el[1] + 0.5 * R, R / 140);
function carpi(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; for (const [lw, r] of [[34 * s, KONTUR], [20 * s, '#e03a3a']]) { ctx.strokeStyle = r; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-90 * s, -90 * s); ctx.lineTo(90 * s, 90 * s); ctx.moveTo(90 * s, -90 * s); ctx.lineTo(-90 * s, 90 * s); ctx.stroke(); } ctx.restore(); }
// terazi: egim > 0 → sol kefe aşağı
function terazi(ctx, x, y, s, egim, sol, sag) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-20, -380, 40, 520); boya(ctx, '#c8a040', KONTUR, 7); ctx.beginPath(); ctx.ellipse(0, 150, 170, 40, 0, 0, Math.PI * 2); boya(ctx, '#b89038', KONTUR, 7);
  ctx.save(); ctx.translate(0, -380); ctx.rotate(-egim);
  ctx.beginPath(); ctx.rect(-380, -16, 760, 32); boya(ctx, '#d8b04a', KONTUR, 7); daire(ctx, 0, 0, 34, '#e8c05a', 6);
  for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * 360, 0); ctx.rotate(egim);
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-130, 260); ctx.moveTo(0, 0); ctx.lineTo(130, 260); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-170, 260); ctx.quadraticCurveTo(0, 360, 170, 260); ctx.closePath(); boya(ctx, '#e8c05a', KONTUR, 7);
    (sg < 0 ? sol : sag)(ctx); ctx.restore(); }
  ctx.restore(); ctx.restore();
}
function diploma(ctx, x, y, s, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.beginPath(); ctx.roundRect(-30, -120, 60, 240, 26); boya(ctx, '#f4efe0', KONTUR, 6); ctx.fillStyle = '#c83a3a'; ctx.fillRect(-32, -14, 64, 28); ctx.restore(); }
const diplomaEl = (c, el, R) => diploma(c, el[0], el[1] - 0.3 * R, R / 120, 0.5);
// başlıklar: fes (kesik koni + püskül) ve derviş külahı (uzun keçe); kafaya göre ek katmanda çizilir
function fes(ctx, k, p, t) { const R = k.z * p.R, a = Math.atan2(...((q, r) => [r[1] - q[1], r[0] - q[0]])(ekrana(k, kafaDunya(p, -1, -0.7)), ekrana(k, kafaDunya(p, 1, -0.7))));
  const [x, y] = ekrana(k, kafaDunya(p, 0, -0.62)); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-0.98 * R, 0); ctx.lineTo(-0.74 * R, -1.05 * R); ctx.lineTo(0.74 * R, -1.05 * R); ctx.lineTo(0.98 * R, 0); ctx.quadraticCurveTo(0, 0.16 * R, -0.98 * R, 0); ctx.closePath(); boya(ctx, '#c8302a', KONTUR, 0.07 * R);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(0.4 * R, -1.05 * R); ctx.lineTo(0.74 * R, -1.05 * R); ctx.lineTo(0.98 * R, 0); ctx.lineTo(0.6 * R, 0.08 * R); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -1.05 * R, 0.74 * R, 0.14 * R, 0, 0, Math.PI * 2); boya(ctx, '#a82420', KONTUR, 0.06 * R);
  const sw = 0.25 * Math.sin(t * 4); ctx.save(); ctx.translate(0.05 * R, -1.08 * R); ctx.rotate(0.5 + sw); ctx.strokeStyle = '#1e1a22'; ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 0.55 * R); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.1 * R, 0.5 * R); ctx.lineTo(0.1 * R, 0.5 * R); ctx.lineTo(0.15 * R, 0.95 * R); ctx.lineTo(-0.15 * R, 0.95 * R); ctx.closePath(); boya(ctx, '#1e1a22', KONTUR, 0.04 * R); ctx.restore(); ctx.restore(); }
function kulah(ctx, k, p) { const R = k.z * p.R; const [x, y] = ekrana(k, kafaDunya(p, 0, -0.6)); const [x2] = ekrana(k, kafaDunya(p, 0.3, -0.6)); const d = x2 > x ? 1 : -1;
  ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
  ctx.beginPath(); ctx.moveTo(-0.95 * R, 0); ctx.quadraticCurveTo(-0.9 * R, -1.2 * R, -0.7 * R, -2.35 * R); ctx.quadraticCurveTo(0, -2.6 * R, 0.7 * R, -2.35 * R); ctx.quadraticCurveTo(0.9 * R, -1.2 * R, 0.95 * R, 0); ctx.quadraticCurveTo(0, 0.18 * R, -0.95 * R, 0); ctx.closePath(); boya(ctx, '#c8a46a', KONTUR, 0.07 * R);
  ctx.fillStyle = 'rgba(90,60,20,0.25)'; ctx.beginPath(); ctx.moveTo(0.35 * R, -2.45 * R); ctx.quadraticCurveTo(0.9 * R, -1.2 * R, 0.95 * R, 0); ctx.lineTo(0.55 * R, 0.08 * R); ctx.quadraticCurveTo(0.6 * R, -1.2 * R, 0.35 * R, -2.45 * R); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,20,0.5)'; ctx.lineWidth = 0.05 * R; ctx.beginPath(); ctx.moveTo(-0.92 * R, -0.25 * R); ctx.quadraticCurveTo(0, -0.08 * R, 0.92 * R, -0.25 * R); ctx.stroke(); ctx.restore(); }
// tespih (elde)
const tespihEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); for (let k = 0; k < 11; k++) { const a = Math.PI * 0.15 + k * 0.26; daire(c, Math.cos(a) * 0.32 * R, 0.25 * R + Math.sin(a) * 0.42 * R, 0.07 * R, '#5a8a6a', LW * 0.35); } c.restore(); };
// konfeti
function konfeti(ctx, t, t0, x, y) { if (t < t0) return; const u = t - t0; for (let k = 0; k < 24; k++) { const a = k * 2.4, v = 300 + (k % 5) * 90; const px = x + Math.cos(a) * v * u, py = y - Math.sin(a) * v * u + 500 * u * u; ctx.save(); ctx.translate(px, py); ctx.rotate(u * 6 + k); ctx.fillStyle = ['#ffd84a', '#ff5a6a', '#5ab0ff', '#5ae07a'][k % 4]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); } }
const mikEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(0.35); tup(c, [[0, 0.15 * R], [0, -0.75 * R]], 0.18 * R, '#2a2a30'); daire(c, 0, -0.95 * R, 0.26 * R, '#5a5a66', LW * 0.8); c.restore(); };
