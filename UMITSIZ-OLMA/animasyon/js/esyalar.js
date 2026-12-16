// ÜMİTSİZ OLMA — eşyalar ve kartlar: kart, gözyaşı damlası, günah çuvalı, kara taşlar, nur küreleri (sevap),
// rahmet bulutu ve yağmuru, ayet kartı. Hepsi sakin: titreme/parlama yok, hareketler yavaş.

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

// ayet kartı: krem zemin, iki yanda küçük yıldız süsü; üstte sure adı ve ayet no, altta "ayet" yazısı
function ayetKarti(ctx, x, y, sure, no, olcek, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.globalAlpha = alfa;
  const w = 470, h = 150;
  ctx.fillStyle = 'rgba(58,42,34,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 30); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); boya(ctx, '#fbf3df', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 20); ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 5; ctx.stroke();
  for (const sg of [-1, 1]) sekizKose(ctx, sg * (w / 2 - 52), 0, 22, '#d8b25a');
  yaziKonturlu(ctx, `${sure} ${no}`, 0, -10, 62, '#2f6e66', 2);
  ctx.font = `700 28px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8a6a3a'; ctx.fillText('— ayet —', 0, 40);
  ctx.restore();
}
// sekiz köşeli yıldız süsü (iki kare üst üste)
function sekizKose(ctx, x, y, s, renk) {
  ctx.save(); ctx.translate(x, y);
  for (const a of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); boya(ctx, renk, KONTUR, 3); ctx.restore(); }
  daire(ctx, 0, 0, s * 0.35, '#fbf3df', 3);
  ctx.restore();
}

function damla(ctx, x, y, s, renk = '#8fd3f4', alfa = 1) {        // gözyaşı / ter damlası
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.5, -s * 0.2, s * 0.75, s * 0.35, 0, s * 0.75); ctx.bezierCurveTo(-s * 0.75, s * 0.35, -s * 0.5, -s * 0.2, 0, -s); ctx.closePath();
  boya(ctx, renk, KONTUR, Math.max(2.5, s * 0.16));
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.22, s * 0.1, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// günah çuvalı: koyu, ağır, yamalı; (x, y) ağzı (bağlı ip), s boy ölçüsü, aci dönüş; govde aşağı sarkar
function cuval(ctx, x, y, s, aci = 0, cokme = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  const sx = 1 + 0.18 * cokme, sy = 1 - 0.16 * cokme;
  ctx.save(); ctx.scale(sx, sy);
  ctx.beginPath(); ctx.moveTo(-0.16 * s, 0.05 * s);
  ctx.bezierCurveTo(-0.95 * s, 0.25 * s, -1.0 * s, 1.55 * s, -0.25 * s, 1.72 * s);
  ctx.quadraticCurveTo(0.15 * s, 1.85 * s, 0.55 * s, 1.68 * s);
  ctx.bezierCurveTo(1.1 * s, 1.4 * s, 0.85 * s, 0.25 * s, 0.16 * s, 0.05 * s); ctx.closePath();
  boya(ctx, '#4d4559', KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(-0.35 * s, 0.75 * s, 0.22 * s, 0.45 * s, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgba('#000000', 0.25); ctx.lineWidth = 0.035 * s; ctx.lineCap = 'round';
  for (const [a, b, c, d] of [[-0.1, 0.2, -0.3, 1.0], [0.12, 0.2, 0.3, 0.9], [0.0, 0.25, 0.05, 0.7]]) { ctx.beginPath(); ctx.moveTo(a * s, b * s); ctx.quadraticCurveTo((a + c) / 2 * s, (b + d) / 2 * s + 0.1 * s, c * s, d * s); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(0.18 * s, 1.0 * s, 0.34 * s, 0.3 * s, 0.05 * s); boya(ctx, '#5f566c', KONTUR, 4);       // yama
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.roundRect(0.21 * s, 1.03 * s, 0.28 * s, 0.24 * s, 0.04 * s); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  // bağlı ağız + ip
  ctx.beginPath(); ctx.moveTo(-0.16 * s, 0.05 * s); ctx.lineTo(-0.24 * s, -0.22 * s); ctx.lineTo(0.24 * s, -0.22 * s); ctx.lineTo(0.16 * s, 0.05 * s); ctx.closePath(); boya(ctx, '#4d4559', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(-0.2 * s, -0.02 * s, 0.4 * s, 0.1 * s, 0.04 * s); boya(ctx, '#b08a5a', KONTUR, 4);
  ctx.restore();
}

// kara taş (günah): yuvarlatılmış düzensiz çokgen, koyu mor-gri; tohum şekli belirler
function karaTas(ctx, x, y, s, tohum, alfa = 1) {
  if (alfa <= 0.01 || s < 1) return;
  const r = rastgele(tohum), p = [];
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr = s * (0.75 + r() * 0.3); p.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.8]); }
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alfa;
  ctx.beginPath(); egriYol(ctx, p, true, 0.8); boya(ctx, '#3f3a4c', KONTUR, Math.max(3, s * 0.12));
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * 0.25, s * 0.28, s * 0.14, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// nur küresi (sevap): yumuşak ışık halesi + sıcak altın çekirdek + küçük parıltı
function nurKure(ctx, x, y, s, alfa = 1, t = 0) {
  if (alfa <= 0.01 || s < 1) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const h = ctx.createRadialGradient(x, y, s * 0.2, x, y, s * 2.4);
  h.addColorStop(0, 'rgba(255,236,160,0.65)'); h.addColorStop(1, 'rgba(255,236,160,0)');
  ctx.fillStyle = h; ctx.fillRect(x - s * 2.5, y - s * 2.5, s * 5, s * 5);
  ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); boya(ctx, '#ffd866', KONTUR, Math.max(3, s * 0.11));
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(x - s * 0.2, y - s * 0.2, s * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  isilti(ctx, x + s * 0.75, y - s * 0.8, s * 0.55 * (0.85 + 0.15 * Math.sin(t * 2 + x)), alfa);
}

// rahmet bulutu (yumuşak, açık gri-beyaz) ve altından süzülen ince yağmur
function rahmetBulutu(ctx, x, y, w, olcek, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.globalAlpha = alfa;
  const d = [[-0.32, 0.05, 0.2], [-0.12, -0.1, 0.27], [0.12, -0.06, 0.25], [0.32, 0.06, 0.19], [0, 0.1, 0.22]].map(([a, b, r]) => [a * w, b * w, r * w]);
  daireKumesi(ctx, d, '#eef2fb', 7);
  ctx.fillStyle = '#d7deef'; ctx.beginPath(); ctx.ellipse(0, 0.2 * w, 0.45 * w, 0.07 * w, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function rahmetYagmuru(ctx, x0, x1, y0, y1, t, t0, guc) {
  if (guc <= 0.01) return;
  const r = rastgele(77);
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < 46; k++) {
    const x = kar(x0, x1, r()), hiz = 420 + r() * 120, faz = r();
    const u = (((t - t0) * hiz / (y1 - y0)) + faz) % 1;
    const y = kar(y0, y1, u), L = 34;
    ctx.strokeStyle = `rgba(214,236,255,${0.75 * guc * Math.sin(u * Math.PI)})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + L); ctx.stroke();
  }
  ctx.restore();
}
