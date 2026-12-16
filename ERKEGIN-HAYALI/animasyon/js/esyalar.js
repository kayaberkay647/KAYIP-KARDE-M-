// ERKEĞİN HAYALİ — eşyalar ve kartlar: kart, çay bardağı, ter damlası, yıldız, banknot, kredi kâğıdı ("ÖDENDİ"
// damgası), uzayan fiş, alışveriş poşeti, "DUR" tabelası. Hepsi sakin: titreme/parlama yok.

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

function yildiz(ctx, x, y, s, renk = '#ffd23f', kal = 5) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); boya(ctx, renk, KONTUR, kal);
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ince belli çay bardağı (tabaklı): (x, y) tabağın ortası
function cayBardagi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-0.32 * s, -1.0 * s); ctx.quadraticCurveTo(-0.12 * s, -0.55 * s, -0.27 * s, -0.08 * s); ctx.lineTo(0.27 * s, -0.08 * s); ctx.quadraticCurveTo(0.12 * s, -0.55 * s, 0.32 * s, -1.0 * s); ctx.closePath();
  boya(ctx, '#c4532c', KONTUR, Math.max(3, s * 0.09));
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-0.2 * s, -0.92 * s, 0.09 * s, 0.68 * s);
  ctx.beginPath(); ctx.ellipse(0, -0.02 * s, 0.55 * s, 0.13 * s, 0, 0, Math.PI * 2); boya(ctx, '#f6f1e6', KONTUR, Math.max(3, s * 0.08));
  ctx.restore();
}

const cayBardagiEl = (c, el, R) => cayBardagi(c, el[0], el[1] + 0.15 * R, 0.62 * R);

// banknot: yeşil kâğıt para, ortada "₺"; (x, y) merkez
function banknot(ctx, x, y, s, aci = 0, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.roundRect(-s, -s * 0.5, 2 * s, s, s * 0.1); boya(ctx, '#8cc98a', KONTUR, Math.max(3, s * 0.08));
  ctx.beginPath(); ctx.roundRect(-s * 0.82, -s * 0.34, 1.64 * s, 0.68 * s, s * 0.08); ctx.strokeStyle = 'rgba(40,90,50,0.45)'; ctx.lineWidth = s * 0.05; ctx.stroke();
  daire(ctx, 0, 0, s * 0.27, '#b5e0b2', Math.max(2, s * 0.05));
  ctx.font = `800 ${s * 0.38}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2f6a3a'; ctx.fillText('₺', 0, s * 0.02);
  ctx.restore();
}

// kredi kâğıdı: "İHTİYAÇ KREDİSİ" + satırlar + yeşil "ÖDENDİ" damgası (damga 0..1)
function krediKagidi(ctx, x, y, olcek, damga, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 300, h = 360;
  ctx.fillStyle = 'rgba(58,42,34,0.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 7, -h / 2 + 9, w, h, 14); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); boya(ctx, '#fbf9f2', KONTUR, 6);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 14); ctx.clip(); ctx.fillStyle = '#5f86b8'; ctx.fillRect(-w / 2, -h / 2, w, 70); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 70); ctx.lineTo(w / 2, -h / 2 + 70); boya(ctx, null, KONTUR, 5);
  ctx.font = `800 34px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText('İHTİYAÇ KREDİSİ', 0, -h / 2 + 37);
  ctx.strokeStyle = rgba('#2f3a4a', 0.35); ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const yy = -h / 2 + 110 + k * 40; ctx.beginPath(); ctx.moveTo(-w / 2 + 30, yy); ctx.lineTo(w / 2 - 30 - (k % 3) * 40, yy); ctx.stroke(); }
  if (damga > 0.01) {
    const s = kar(1.6, 1, yumusak(damga));
    ctx.save(); ctx.translate(0, 50); ctx.rotate(derece(-14)); ctx.scale(s, s); ctx.globalAlpha = sinirla(damga * 2.5);
    ctx.beginPath(); ctx.roundRect(-120, -42, 240, 84, 12); ctx.strokeStyle = '#3f9a4f'; ctx.lineWidth = 9; ctx.stroke();
    ctx.font = `800 58px ${YAZI_TIPI}`; ctx.fillStyle = '#3f9a4f'; ctx.fillText('ÖDENDİ', 0, 4);
    ctx.restore();
  }
  ctx.restore();
}

// uzayan fiş: üst kenar (x, y), boy L; altı zigzag
function fis(ctx, x, y, w, L, aci = 0) {
  if (L < 4) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, L);
  for (let k = 0, n = Math.max(2, Math.round(w / 18)); k <= n; k++) ctx.lineTo(w / 2 - k * w / n, L + (k % 2 ? 9 : 0));
  ctx.closePath(); boya(ctx, '#fbf9f2', KONTUR, 5);
  ctx.save(); ctx.clip();
  ctx.strokeStyle = rgba('#2f3a4a', 0.4); ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let yy = 22; yy < L - 6; yy += 26) { ctx.beginPath(); ctx.moveTo(-w / 2 + 12, yy); ctx.lineTo(w / 2 - 34, yy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(w / 2 - 26, yy); ctx.lineTo(w / 2 - 12, yy); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}

// alışveriş poşeti (elde): (x, y) sapın ortası
function alisverisPoseti(ctx, x, y, s, renk = '#f29bb5') {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-0.32 * s, 0.32 * s); ctx.quadraticCurveTo(-0.3 * s, -0.12 * s, 0, -0.12 * s); ctx.quadraticCurveTo(0.3 * s, -0.12 * s, 0.32 * s, 0.32 * s);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.08 * s + LW * 1.2; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 0.08 * s; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.6 * s, 0.25 * s); ctx.lineTo(0.6 * s, 0.25 * s); ctx.lineTo(0.7 * s, 1.35 * s); ctx.lineTo(-0.7 * s, 1.35 * s); ctx.closePath(); boya(ctx, renk, KONTUR, LW * 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-0.48 * s, 0.4 * s, 0.14 * s, 0.8 * s);
  kalp(ctx, 0.08 * s, 0.82 * s, 0.32 * s, 1, 0, '#ffffff');
  ctx.restore();
}
const posetEl = (renk) => (c, el, R) => alisverisPoseti(c, el[0], el[1] + 0.1 * R, 0.62 * R, renk);

// "DUR" tabelası (sekizgen): (x, y) merkez
function durTabelasi(ctx, x, y, r, olcek, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.rect(-r * 0.07, r * 0.9, r * 0.14, r * 1.2); boya(ctx, '#a6adb6', KONTUR, 5);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
  boya(ctx, '#e2504f', KONTUR, 7);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); } ctx.closePath();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.05; ctx.stroke();
  ctx.font = `800 ${r * 0.62}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText('DUR', 0, r * 0.04);
  ctx.restore();
}
