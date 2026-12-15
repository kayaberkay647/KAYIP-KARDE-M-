// SALI GÜNÜNÜN GEREKSİZLİĞİ (hikâye tarzı) — efektler ve arayüz parçaları:
// çizgi roman yazısı, ünlem, ter damlası, öfke damarı, ampul, ölçer kartı, abone düğmesi, toz, sinek, doku katmanları
const STIL = { kontur: '#3a2a22', sari: '#ffd23f', kirmizi: '#e5383b', beyaz: '#ffffff', mavi: '#8fd3f4', yesil: '#6cc04a', turuncu: '#f6a623' };
const YAZI_TIPI = '"Baloo 2", system-ui, sans-serif';

function yaziKonturlu(ctx, metin, x, y, boyut, dolgu, kalinlik, hiza = 'center') {
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = hiza; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.strokeStyle = STIL.kontur; ctx.lineWidth = kalinlik * 2; ctx.strokeText(metin, x, y);
  ctx.fillStyle = dolgu; ctx.fillText(metin, x, y);
}

// "KLAK!" türü ses efekti yazısı: sarı, kalın kontur, alt gölge
function sfxYazi(ctx, metin, x, y, boyut, aci, olcek, renk = STIL.sari) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  const k = boyut * 0.11;
  ctx.fillStyle = STIL.kontur; ctx.strokeStyle = STIL.kontur; ctx.lineWidth = k * 2;
  ctx.strokeText(metin, boyut * 0.04, boyut * 0.07); ctx.fillText(metin, boyut * 0.04, boyut * 0.07);
  ctx.strokeText(metin, 0, 0);
  ctx.fillStyle = renk; ctx.fillText(metin, 0, 0);
  // üst parlak şerit
  ctx.save(); ctx.beginPath(); ctx.rect(-boyut * 4, -boyut, boyut * 8, boyut * 0.62); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillText(metin, 0, 0); ctx.restore();
  ctx.restore();
}

// kırmızı ünlem (s = yükseklik)
function unlem(ctx, x, y, s, aci = 0, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.beginPath();
  ctx.moveTo(-0.17 * s, -0.95 * s); ctx.quadraticCurveTo(0, -1.08 * s, 0.17 * s, -0.95 * s);
  ctx.lineTo(0.07 * s, -0.3 * s); ctx.quadraticCurveTo(0, -0.24 * s, -0.07 * s, -0.3 * s); ctx.closePath();
  boya(ctx, STIL.kirmizi, STIL.kontur, s * 0.07);
  ctx.beginPath(); ctx.arc(0, -0.06 * s, 0.11 * s, 0, Math.PI * 2); boya(ctx, STIL.kirmizi, STIL.kontur, s * 0.07);
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-0.06 * s, -0.8 * s, 0.035 * s, 0.1 * s, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function soruUnlem(ctx, x, y, s, aci = 0, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  yaziKonturlu(ctx, '?', -0.2 * s, 0, s, STIL.kirmizi, s * 0.07);
  ctx.restore();
  unlem(ctx, x + Math.cos(derece(aci)) * 0.22 * s, y + Math.sin(derece(aci)) * 0.22 * s + 0.42 * s * olcek, s * 0.85, aci + 8, olcek);
}

function terDamlasi(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci));
  ctx.beginPath(); ctx.moveTo(0, -s);
  ctx.bezierCurveTo(0.25 * s, -0.5 * s, 0.6 * s, -0.05 * s, 0.6 * s, 0.25 * s);
  ctx.arc(0, 0.25 * s, 0.6 * s, 0, Math.PI);
  ctx.bezierCurveTo(-0.6 * s, -0.05 * s, -0.25 * s, -0.5 * s, 0, -s); ctx.closePath();
  boya(ctx, STIL.mavi, STIL.kontur, s * 0.13);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-0.22 * s, 0.15 * s, 0.1 * s, 0.2 * s, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function ofkeDamari(ctx, x, y, s, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(Math.PI / 2 * i + Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(0.18 * s, -0.62 * s); ctx.quadraticCurveTo(0.2 * s, -0.2 * s, 0.62 * s, -0.18 * s);
    ctx.lineCap = 'round'; ctx.strokeStyle = STIL.kontur; ctx.lineWidth = 0.3 * s; ctx.stroke();
    ctx.strokeStyle = STIL.kirmizi; ctx.lineWidth = 0.16 * s; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function ampul(ctx, x, y, s, olcek, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  // ışınlar
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = derece(-90 + (i - 4) * 26), L = s * (0.42 + 0.08 * Math.sin(t * 14 + i));
    const r0 = s * 0.82;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 0.1 * s); ctx.lineTo(Math.cos(a) * (r0 + L), Math.sin(a) * (r0 + L) - 0.1 * s);
    ctx.strokeStyle = STIL.kontur; ctx.lineWidth = s * 0.17; ctx.stroke();
    ctx.strokeStyle = STIL.sari; ctx.lineWidth = s * 0.08; ctx.stroke();
  }
  // cam
  ctx.beginPath(); ctx.arc(0, -0.1 * s, 0.6 * s, derece(140), derece(40));
  ctx.lineTo(0.26 * s, 0.62 * s); ctx.lineTo(-0.26 * s, 0.62 * s); ctx.closePath();
  boya(ctx, '#ffe36e', STIL.kontur, s * 0.09);
  ctx.strokeStyle = '#e8a33a'; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.moveTo(-0.12 * s, 0.55 * s); ctx.lineTo(-0.12 * s, 0.1 * s); ctx.lineTo(0, 0.2 * s); ctx.lineTo(0.12 * s, 0.1 * s); ctx.lineTo(0.12 * s, 0.55 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-0.28 * s, -0.3 * s, 0.09 * s, 0.2 * s, 0.5, 0, Math.PI * 2); ctx.fill();
  // duy
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-0.28 * s, (0.62 + k * 0.14) * s, 0.56 * s, 0.14 * s, 0.05 * s); boya(ctx, k === 1 ? '#b9bec6' : '#9aa0a8', STIL.kontur, s * 0.07); }
  ctx.restore();
}

// "KORKU ÖLÇER" benzeri kart: deger 0 (yeşil) … 1 (kırmızı)
function olcerKart(ctx, x, y, s, deger, etiket, olcek = 1, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 2.5 * s, h = 1.72 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.06 * s, -h / 2 + 0.08 * s, w, h, 0.2 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.2 * s); boya(ctx, '#fffaf0', STIL.kontur, 0.06 * s);
  const cx = 0, cy = 0.28 * s, r = 0.72 * s;
  const dilim = [[STIL.yesil, 0, 0.36], ['#f4c542', 0.36, 0.66], [STIL.turuncu, 0.66, 0.82], [STIL.kirmizi, 0.82, 1]];
  for (const [renk, a, b] of dilim) {
    ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * (1 + a), Math.PI * (1 + b));
    ctx.strokeStyle = renk; ctx.lineWidth = 0.24 * s; ctx.lineCap = 'butt'; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r + 0.12 * s, Math.PI, Math.PI * 2); ctx.arc(cx, cy, r - 0.12 * s, Math.PI * 2, Math.PI, true); ctx.closePath();
  boya(ctx, null, STIL.kontur, 0.045 * s);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 + i / 10);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 0.2 * s), cy + Math.sin(a) * (r - 0.2 * s)); ctx.lineTo(cx + Math.cos(a) * (r - (i % 5 ? 0.27 : 0.33) * s), cy + Math.sin(a) * (r - (i % 5 ? 0.27 : 0.33) * s));
    ctx.strokeStyle = STIL.kontur; ctx.lineWidth = 0.035 * s; ctx.stroke();
  }
  const a = Math.PI * (1 + sinirla(deger, -0.02, 1.02));
  ctx.beginPath(); ctx.moveTo(cx + Math.cos(a + Math.PI / 2) * 0.07 * s, cy + Math.sin(a + Math.PI / 2) * 0.07 * s);
  ctx.lineTo(cx + Math.cos(a) * (r - 0.05 * s), cy + Math.sin(a) * (r - 0.05 * s));
  ctx.lineTo(cx + Math.cos(a - Math.PI / 2) * 0.07 * s, cy + Math.sin(a - Math.PI / 2) * 0.07 * s); ctx.closePath();
  boya(ctx, '#2a1d18', STIL.kontur, 0.03 * s);
  ctx.beginPath(); ctx.arc(cx, cy, 0.11 * s, 0, Math.PI * 2); boya(ctx, '#4a3a33', STIL.kontur, 0.04 * s);
  ctx.font = `800 ${0.27 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = STIL.kontur; ctx.fillText(etiket, 0, 0.6 * s);
  ctx.restore();
}

function aboneDugmesi(ctx, x, y, s, olcek, t) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const w = 3.6 * s, h = 0.95 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.05 * s, -h / 2 + 0.08 * s, w, h, h / 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); boya(ctx, '#e62b1e', STIL.kontur, 0.06 * s);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.42); ctx.restore();
  ctx.font = `800 ${0.48 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff'; ctx.fillText('ABONE OL', -0.35 * s, 0.04 * s);
  // zil
  ctx.save(); ctx.translate(1.22 * s, -0.02 * s); ctx.rotate(Math.sin(t * 22) * 0.35 * Math.exp(-Math.max(0, t) * 2.5));
  ctx.fillStyle = '#fff'; ctx.beginPath();
  ctx.moveTo(-0.22 * s, 0.16 * s); ctx.quadraticCurveTo(-0.2 * s, -0.26 * s, 0, -0.26 * s); ctx.quadraticCurveTo(0.2 * s, -0.26 * s, 0.22 * s, 0.16 * s); ctx.closePath(); ctx.fill();
  ctx.fillRect(-0.27 * s, 0.13 * s, 0.54 * s, 0.07 * s);
  ctx.beginPath(); ctx.arc(0, 0.25 * s, 0.07 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function zzz(ctx, x, y, s, t) {
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.9 + i / 3) % 1);
    const a = Math.min(1, u * 4) * (1 - u);
    if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha = a;
    yaziKonturlu(ctx, 'Z', x + u * s * 0.9 + Math.sin(u * 7) * s * 0.12, y - u * s * 1.6, s * (0.35 + u * 0.4), '#ffffff', s * 0.04);
    ctx.restore();
  }
}

function tozBulutu(ctx, x, y, s, u, tohum = 1) {
  if (u <= 0 || u >= 1) return;
  const r = rastgele(tohum);
  for (let i = 0; i < 7; i++) {
    const yon = (i / 6 - 0.5) * 2, hiz = 0.6 + r() * 0.6;
    const px = x + yon * s * (0.4 + u * 1.3 * hiz), py = y - s * 0.12 - Math.sin(u * Math.PI) * s * 0.25 * r();
    const rr = s * (0.16 + 0.12 * r()) * (1 - u * 0.7) * (0.5 + u);
    ctx.globalAlpha = 1 - u * u;
    ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); boya(ctx, '#ffffff', STIL.kontur, s * 0.05);
  }
  ctx.globalAlpha = 1;
}

function sinek(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y);
  const k = Math.sin(t * 90) * 0.5 + 0.5;
  ctx.fillStyle = 'rgba(200,235,255,0.8)'; ctx.strokeStyle = STIL.kontur; ctx.lineWidth = s * 0.08;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * s * 0.35, -s * 0.45, s * 0.3, s * (0.18 + 0.25 * k), sg * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); boya(ctx, '#3b3b40', STIL.kontur, s * 0.08);
  ctx.fillStyle = '#c0392b'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * s * 0.18, -s * 0.12, s * 0.1, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// patlama zemini (YOK! anı)
function patlama(ctx, x, y, r, n, a0, renk1, renk2, alfa) {
  if (alfa <= 0) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * Math.PI * 2, b = a + Math.PI / n;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); ctx.closePath();
    ctx.fillStyle = i % 2 ? renk1 : renk2; ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- doku katmanları (ekran uzayı)
const DOKU = { grein: [], parilti: null };
function dokulariHazirla() {
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960;
    const g = c.getContext('2d'), im = g.createImageData(540, 960), r = rastgele(91 + k * 7);
    for (let i = 0; i < im.data.length; i += 4) { const v = 110 + r() * 40; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); DOKU.grein.push(c);
  }
}

function isikSeritleri(ctx, t) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(derece(-32));
  const kay = (t * 18) % 400;
  for (const [x, w, a] of [[-620, 150, 0.06], [-380, 60, 0.05], [150, 220, 0.045], [470, 70, 0.04]]) {
    ctx.fillStyle = `rgba(255,248,230,${a})`; ctx.fillRect(x + kay * 0.2, -H, w, H * 2);
  }
  ctx.restore();
}

function vinyet(ctx) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.32, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(50,25,10,0)'); g.addColorStop(1, 'rgba(50,25,10,0.32)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function grein(ctx, kare) {
  if (!DOKU.grein.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.22; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(DOKU.grein[(kare >> 1) % DOKU.grein.length], 0, 0, W, H);
  ctx.restore();
}
