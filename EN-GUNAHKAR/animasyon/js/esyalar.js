// EN GÜNAHKÂR — eşyalar: kart, rozet, ter damlası, fırtına bulutu, cep telefonu, iki yüzlü maske, engelleme ekranı.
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
// ---------------------------------------------------------------- nur ve ışık (peygamberler tasvir edilmez)
// nur sütunu: insan boyunda, yumuşak, ılık ışık; çevresinde ağır ağır yükselen zerreler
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
// ---------------------------------------------------------------- eşyalar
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
function asmaKandil(ctx, x, y, s, t) {
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, y - 40 * s); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 10, 6, 0, 10, 200); g.addColorStop(0, 'rgba(255,214,140,0.5)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 10, 200, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(0, 70, 50, -10); ctx.closePath(); boya(ctx, '#c9a046', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(0, -40); ctx.lineTo(40, -10); ctx.closePath(); boya(ctx, '#b08a3a', KONTUR, 4);
  ctx.beginPath(); ctx.ellipse(0, 12, 26, 22, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,236,170,${0.85 + 0.1 * Math.sin(t * 1.7 + x)})`; ctx.fill();
  ctx.restore();
}
function besik(ctx, x, y, s, t, isik = 0, ortu = '#f2ead8') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.7) * 0.015); ctx.scale(s, s);
  if (isik > 0.01) { const g = ctx.createRadialGradient(0, -150, 20, 0, -150, 420); g.addColorStop(0, `rgba(255,250,230,${0.95 * isik})`); g.addColorStop(0.4, `rgba(255,240,200,${0.5 * isik})`); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -150, 420, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-260, 0); ctx.quadraticCurveTo(0, 60, 260, 0); boya(ctx, null, '#7a5236', 16);
  for (const dx of [-170, 170]) { ctx.beginPath(); ctx.rect(dx - 14, -190, 28, 200); boya(ctx, '#8a5a34', KONTUR, 5); }
  ctx.beginPath(); ctx.rect(-220, -200, 440, 150); boya(ctx, '#a06a40', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 55, -195); ctx.lineTo(k * 55, -55); ctx.stroke(); }
  if (ortu) { ctx.beginPath(); ctx.moveTo(-200, -200); ctx.quadraticCurveTo(-120, -250, 0, -238); ctx.quadraticCurveTo(140, -250, 200, -200); ctx.closePath(); boya(ctx, ortu, KONTUR, 5); }
  ctx.beginPath(); ctx.rect(-240, -220, 480, 26); boya(ctx, '#8a5a34', KONTUR, 5);
  ctx.restore();
}
// açık tomar (yazı yerine sade çizgiler)
function tomarAcik(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-120, -70, 240, 140); boya(ctx, '#f4e6c4', KONTUR, 5);
  ctx.strokeStyle = rgba('#8a6a4a', 0.55); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-90, -42 + k * 21); ctx.lineTo(90 - (k % 2) * 30, -42 + k * 21); ctx.stroke(); }
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sg * 128 - 16, -84, 32, 168, 14); boya(ctx, '#c8a070', KONTUR, 5); }
  ctx.restore();
}
const tomarEl = (ctx, el, R) => tomarAcik(ctx, el[0], el[1] - 0.1 * R, R / 210);
// meyve sepeti (kışın yaz meyvesi)
function meyveSepeti(ctx, x, y, s, isik = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (isik > 0.01) { const g = ctx.createRadialGradient(0, -60, 10, 0, -60, 220); g.addColorStop(0, `rgba(255,240,190,${0.5 * isik})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -60, 220, 0, Math.PI * 2); ctx.fill(); }
  daireKumesi(ctx, [[-70, -70, 34], [-20, -88, 36], [36, -80, 34], [80, -62, 28]], '#d84a3a', 5);
  daireKumesi(ctx, [[-44, -100, 14], [-30, -112, 14], [-16, -100, 14], [-30, -90, 14], [-44, -84, 13]], '#7a4a8a', 3);
  daire(ctx, 50, -104, 28, '#f2b440', 5); daire(ctx, 10, -66, 26, '#8ac04a', 5);
  ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(120, -60); ctx.lineTo(96, 0); ctx.lineTo(-96, 0); ctx.closePath(); boya(ctx, '#c08a4a', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 4; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 32, -58); ctx.lineTo(k * 26, -2); ctx.stroke(); }
  ctx.restore();
}
// rende ve talaş
function rende(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-110, -44, 220, 44, 10); boya(ctx, '#b8804a', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-40, -44); ctx.quadraticCurveTo(-40, -90, 0, -96); ctx.quadraticCurveTo(36, -90, 36, -44); ctx.closePath(); boya(ctx, '#8a5a34', KONTUR, 5);
  ctx.beginPath(); ctx.arc(70, -58, 18, 0, Math.PI * 2); boya(ctx, '#8a5a34', KONTUR, 4);
  ctx.beginPath(); ctx.rect(-8, -60, 12, 20); boya(ctx, '#9aa0a8', KONTUR, 3);
  ctx.restore();
}
function talas(ctx, x, y, s, aci = 0, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 18, 0.3, Math.PI * 1.9); ctx.stroke();
  ctx.strokeStyle = '#f0c88a'; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}
// sessizlik balonu: "…" üstünde yumuşak çarpı
function sessizBalon(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 100, 0, 0, Math.PI * 2); ctx.moveTo(-40, 86); ctx.lineTo(-90, 150); ctx.lineTo(10, 96); boya(ctx, '#ffffff', KONTUR, 7);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 144, 94, 0, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-50, 0, 50]) daire(ctx, dx, 0, 14, '#8a7a6a', 0);
  ctx.strokeStyle = '#d8606a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(80, 50); ctx.stroke();
  ctx.restore();
}
// güneş simgesi (gün sayacı)
function gunes(ctx, x, y, r, olcek = 1, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65); ctx.stroke(); ctx.strokeStyle = '#f6c84a'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = KONTUR; }
  daire(ctx, 0, 0, r, '#f6c84a', 6);
  ctx.restore();
}
// meşale
function mesale(ctx, x, y, s, t, k = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, -70, 10, 0, -70, 260); g.addColorStop(0, 'rgba(255,190,110,0.45)'); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -70, 260, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.rect(-9, -40, 18, 150); boya(ctx, '#6a4a30', KONTUR, 4);
  ctx.save(); ctx.translate(0, -40); ctx.rotate(Math.sin(t * 2 + k) * 0.06);
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.bezierCurveTo(-30, -40, -6, -60, 0, -96); ctx.bezierCurveTo(10, -60, 34, -40, 26, 0); ctx.closePath(); boya(ctx, '#f6a04a', KONTUR, 4);
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.bezierCurveTo(-14, -26, -2, -40, 0, -60); ctx.bezierCurveTo(6, -40, 16, -26, 12, 0); ctx.closePath(); ctx.fillStyle = '#ffe48a'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
// koyu siluet (gece, meşaleli kalabalık): yüz çizilmez
function siluet(ctx, x, zemin, s, renk = '#2a2638') {
  ctx.save(); ctx.translate(x, zemin); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-70, -250); ctx.quadraticCurveTo(-66, -300, 0, -304); ctx.quadraticCurveTo(66, -300, 70, -250); ctx.lineTo(80, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -350, 54, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -386, 60, 30, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
}
// zaman oku: "6 AY"
function zamanOku(ctx, x0, x1, y, u, metin) {
  if (u <= 0.01) return;
  const x = kar(x0, x1, u);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = '#e8a23a'; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 30, y); ctx.lineTo(x - 14, y - 32); ctx.lineTo(x - 14, y + 32); ctx.closePath(); boya(ctx, '#e8a23a', KONTUR, 5);
  if (u > 0.5) rozet(ctx, (x0 + x1) / 2, y - 90, metin, '#c07a3a', belir(u, 0.5, 0.3), 0, 0.9);
}
// yıldız
function yildiz(ctx, x, y, r, alfa = 1, renk = '#ffe9a8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 3); g.addColorStop(0, 'rgba(255,246,210,0.6)'); g.addColorStop(1, 'rgba(255,246,210,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); boya(ctx, renk, KONTUR, 4);
  ctx.restore();
}
// çiçek (açılma oranıyla)
function cicek(ctx, x, y, s, acik, renk = '#f28aa0') {
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 70 * s); ctx.stroke();
  ctx.strokeStyle = '#5a9a4a'; ctx.lineWidth = 5; ctx.stroke();
  if (acik <= 0.02) { daire(ctx, x, y - 74 * s, 10 * s, '#7aba5a', 3); return; }
  ctx.save(); ctx.translate(x, y - 78 * s); ctx.scale(s * acik, s * acik);
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 16, 11, a, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 3); }
  daire(ctx, 0, 0, 10, '#f6d04a', 3);
  ctx.restore();
}
// ---------------------------------------------------------------- Musa'ya özel
// günah bulutu (koyu gri, ağır): çözülürken ışık zerrelerine döner
function gunahBulutu(ctx, x, y, s, t, alfa = 1, cozul = 0) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.9) * 4); ctx.scale(s, s);
  ctx.globalAlpha = alfa * (1 - cozul);
  daireKumesi(ctx, [[-70, 10, 44], [-20, -16, 56], [40, -4, 50], [84, 16, 36], [10, 26, 44]], '#6a6a78', 6);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(-26, -34, 24, 10, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = alfa;
  if (cozul > 0.01) for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 30 + cozul * (80 + (k % 4) * 30); ctx.fillStyle = `rgba(255,246,210,${Math.sin(cozul * Math.PI) * 0.9})`; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * 0.6 - cozul * 60, 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// kum taneleri parıltısı
function kumParilti(ctx, x, y, w, h, t, alfa = 1) {
  if (alfa <= 0.01) return;
  const r = rastgele(23);
  for (let k = 0; k < 40; k++) { const xx = x + r() * w, yy = y + r() * h, f = r() * 6; const a = alfa * (0.3 + 0.5 * Math.max(0, Math.sin(t * 2 + f))); ctx.fillStyle = `rgba(255,250,220,${a})`; ctx.beginPath(); ctx.arc(xx, yy, 3 + (k % 3), 0, Math.PI * 2); ctx.fill(); }
}
// rahmet: gökten yumuşakça inen ışık damlaları
function rahmetYagmuru(ctx, x0, x1, y0, y1, t, alfa = 1) {
  if (alfa <= 0.01) return;
  const r = rastgele(31);
  for (let k = 0; k < 26; k++) { const x = kar(x0, x1, r()), f = r(); const u = (t * 0.25 + f) % 1; const a = alfa * Math.sin(u * Math.PI); damla(ctx, x, kar(y0, y1, u), 14 + (k % 3) * 4, '#fff1c0', a * 0.9); }
}
// küçük simgeler (balon içi): kum yığını, damla, bulut, kalp
function kumSimge(ctx, s) { ctx.save(); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-20, -40, 10, -30); ctx.quadraticCurveTo(40, -20, 60, 30); ctx.closePath(); boya(ctx, '#e8c07a', KONTUR, 5); for (const [x, y] of [[-20, 0], [6, -12], [24, 6], [-34, 18], [36, 20]]) daire(ctx, x, y, 4, '#b8904a', 0); ctx.restore(); }
function damlaSimge(ctx, s) { damla(ctx, -30, 0, 26 * s, '#6ab4e0'); damla(ctx, 10, -14, 22 * s, '#8fd3f4'); damla(ctx, 40, 8, 18 * s, '#6ab4e0'); }
function bulutSimge(ctx, s, t) { gunahBulutu(ctx, 0, 6, 0.55 * s, t); }
function kalpSimge(ctx, s) { kalp(ctx, 0, 0, 58 * s, 1, 0, '#f27a9b'); }
