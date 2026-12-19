// ALIŞVERİŞ YAPANI MAKBUL — efektler: yazılar, ölçer kartı, balonlar, kalp, ampul, yasak işareti,
// doku katmanları. "Göz yormasın" diye: titreşen/parlayan efekt yok, hareketler yavaş, dokular kısık ve sabit.
const STIL = { kontur: '#3a2a22', sari: '#ffd23f', kirmizi: '#e5383b', beyaz: '#ffffff', mavi: '#8fd3f4', yesil: '#5fb84a', turuncu: '#f6a623', pembe: '#f27a9b' };
const YAZI_TIPI = '"Baloo 2", system-ui, sans-serif';

// yumuşak beliriş: küçük bir taşma ile 0 → 1 (sert "pat" yerine)
const yumusakGeriAt = x => { const c = 0.9; x = sinirla(x); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const belir = (t, t0, sure = 0.42) => t < t0 ? 0 : yumusakGeriAt((t - t0) / sure);
const solar = (t, t0, sure = 0.35) => 1 - yumusak((t - t0) / sure);

function yaziKonturlu(ctx, metin, x, y, boyut, dolgu, kalinlik, hiza = 'center') {
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = hiza; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  ctx.strokeStyle = STIL.kontur; ctx.lineWidth = kalinlik * 2; ctx.strokeText(metin, x, y);
  ctx.fillStyle = dolgu; ctx.fillText(metin, x, y);
}

// çizgi roman yazısı: kontur + hafif alt gölge
function sfxYazi(ctx, metin, x, y, boyut, aci, olcek, renk = STIL.sari, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek); ctx.globalAlpha = alfa;
  ctx.font = `800 ${boyut}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  const k = boyut * 0.1;
  ctx.fillStyle = STIL.kontur; ctx.strokeStyle = STIL.kontur; ctx.lineWidth = k * 2;
  ctx.strokeText(metin, boyut * 0.03, boyut * 0.06); ctx.fillText(metin, boyut * 0.03, boyut * 0.06);
  ctx.strokeText(metin, 0, 0);
  ctx.fillStyle = renk; ctx.fillText(metin, 0, 0);
  ctx.restore();
}

// "HIRÇINLIK" ölçeri: deger 0 (yeşil) … 1 (kırmızı)
function olcerKart(ctx, x, y, s, deger, etiket, olcek = 1, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 2.5 * s, h = 1.72 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.06 * s, -h / 2 + 0.08 * s, w, h, 0.2 * s); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.2 * s); boya(ctx, '#fffaf0', STIL.kontur, 0.06 * s);
  const cx = 0, cy = 0.28 * s, r = 0.72 * s;
  const dilim = [['#7cc46a', 0, 0.36], ['#f2cd5c', 0.36, 0.66], ['#f2a15a', 0.66, 0.82], ['#e3625f', 0.82, 1]];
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

// düşünce bulutu (kuyruk: küçük daireler hedefe doğru)
function dusunceBulutu(ctx, x, y, w, h, kuyruk, olcek, icerik) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const d = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; d.push([Math.cos(a) * w * 0.4, Math.sin(a) * h * 0.36, Math.min(w, h) * 0.22]); }
  d.push([0, 0, Math.min(w, h) * 0.42]); d.push([-w * 0.18, 0, h * 0.4]); d.push([w * 0.18, 0, h * 0.4]);
  daireKumesi(ctx, d, '#ffffff', 7);
  if (kuyruk) for (let k = 0; k < 3; k++) {
    const u = 0.45 + k * 0.2; daire(ctx, kar(0, (kuyruk[0] - x) / olcek, u), kar(h * 0.35, (kuyruk[1] - y) / olcek, u), 20 - k * 5, '#ffffff', 6);
  }
  if (icerik) icerik(ctx);
  ctx.restore();
}

// konuşma balonu: (x, y) merkez; kuyruk ucu (kx, ky)
function konusmaBalonu(ctx, x, y, w, h, kx, ky, olcek, icerik) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const ux = (kx - x) / olcek, uy = (ky - y) / olcek;
  const a = Math.atan2(uy, ux), b = 0.16;
  ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, a + b, a - b + Math.PI * 2);
  ctx.lineTo(ux, uy); ctx.closePath(); boya(ctx, '#ffffff', KONTUR, 7);
  if (icerik) icerik(ctx);
  ctx.restore();
}

// ham düşünce sembolleri: "#?!" + şimşek (filtrelenmemiş laf)
function hamLaf(ctx, s) {
  yaziKonturlu(ctx, '#?!', -0.12 * s, 0.04 * s, 0.62 * s, STIL.kirmizi, 0.05 * s);
  ctx.save(); ctx.translate(0.55 * s, -0.05 * s); ctx.rotate(0.2);
  ctx.beginPath(); ctx.moveTo(0.05 * s, -0.32 * s); ctx.lineTo(-0.14 * s, 0.04 * s); ctx.lineTo(0.0, 0.04 * s); ctx.lineTo(-0.08 * s, 0.32 * s); ctx.lineTo(0.16 * s, -0.06 * s); ctx.lineTo(0.02 * s, -0.06 * s); ctx.closePath();
  boya(ctx, STIL.sari, KONTUR, 0.045 * s);
  ctx.restore();
}

function kalp(ctx, x, y, s, alfa = 1, aci = 0, renk = STIL.pembe) {
  if (alfa <= 0.01 || s <= 0.5) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.moveTo(0, 0.35 * s);
  ctx.bezierCurveTo(-0.9 * s, -0.25 * s, -0.45 * s, -0.95 * s, 0, -0.45 * s);
  ctx.bezierCurveTo(0.45 * s, -0.95 * s, 0.9 * s, -0.25 * s, 0, 0.35 * s); ctx.closePath();
  boya(ctx, renk, KONTUR, 0.13 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-0.3 * s, -0.4 * s, 0.09 * s, 0.14 * s, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ampul (ışınlar sabit, titremez)
function ampul(ctx, x, y, s, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = derece(-90 + (i - 3) * 30), r0 = s * 0.85, L = s * 0.36;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 0.1 * s); ctx.lineTo(Math.cos(a) * (r0 + L), Math.sin(a) * (r0 + L) - 0.1 * s);
    ctx.strokeStyle = STIL.kontur; ctx.lineWidth = s * 0.16; ctx.stroke();
    ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = s * 0.07; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, -0.1 * s, 0.6 * s, derece(140), derece(40));
  ctx.lineTo(0.26 * s, 0.62 * s); ctx.lineTo(-0.26 * s, 0.62 * s); ctx.closePath();
  boya(ctx, '#ffe58a', STIL.kontur, s * 0.09);
  ctx.strokeStyle = '#e0a447'; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.moveTo(-0.12 * s, 0.55 * s); ctx.lineTo(-0.12 * s, 0.1 * s); ctx.lineTo(0, 0.2 * s); ctx.lineTo(0.12 * s, 0.1 * s); ctx.lineTo(0.12 * s, 0.55 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-0.28 * s, -0.3 * s, 0.09 * s, 0.2 * s, 0.5, 0, Math.PI * 2); ctx.fill();
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-0.28 * s, (0.62 + k * 0.14) * s, 0.56 * s, 0.14 * s, 0.05 * s); boya(ctx, k === 1 ? '#b9bec6' : '#9aa0a8', STIL.kontur, s * 0.07); }
  ctx.restore();
}

// yasak işareti (yarı saydam kırmızı daire + çapraz çizgi)
function yasakIsareti(ctx, x, y, r, olcek, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.globalAlpha = alfa;
  ctx.lineCap = 'butt';
  for (const [renk, k] of [[STIL.kontur, 0.24], ['#e2504f', 0.15]]) {
    ctx.strokeStyle = renk; ctx.lineWidth = r * k;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(Math.cos(derece(-135)) * r, Math.sin(derece(-135)) * r); ctx.lineTo(Math.cos(derece(45)) * r, Math.sin(derece(45)) * r); ctx.stroke();
  }
  ctx.restore();
}

// yeşil onay rozeti
function onayRozeti(ctx, x, y, s, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); boya(ctx, '#6cc15a', KONTUR, s * 0.1);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(-0.2 * s, -0.25 * s, 0.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-0.45 * s, 0.0); ctx.lineTo(-0.12 * s, 0.33 * s); ctx.lineTo(0.48 * s, -0.33 * s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.3 * s; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.17 * s; ctx.stroke();
  ctx.restore();
}

function isilti(ctx, x, y, s, alfa) {
  if (alfa <= 0) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * 0.22 : s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); boya(ctx, '#fff3a6', KONTUR, s * 0.12);
  ctx.restore();
}

// ---------------------------------------------------------------- doku katmanları (ekran uzayı) — kısık ve sabit
const DOKU = { grein: null };
function dokulariHazirla() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const g = c.getContext('2d'), im = g.createImageData(540, 960), r = rastgele(91);
  for (let i = 0; i < im.data.length; i += 4) { const v = 118 + r() * 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); DOKU.grein = c;
}

function isikSeritleri(ctx, t) {
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(derece(-32));
  const kay = t * 4;
  for (const [x, w, a] of [[-620, 150, 0.035], [-380, 60, 0.03], [150, 220, 0.03]]) {
    ctx.fillStyle = `rgba(255,248,230,${a})`; ctx.fillRect(x + kay, -H, w, H * 2);
  }
  ctx.restore();
}

function vinyet(ctx) {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.36, W / 2, H * 0.5, H * 0.8);
  g.addColorStop(0, 'rgba(40,30,30,0)'); g.addColorStop(1, 'rgba(40,30,30,0.2)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function grein(ctx) {
  if (!DOKU.grein) return;
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.12; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(DOKU.grein, 0, 0, W, H);
  ctx.restore();
}
