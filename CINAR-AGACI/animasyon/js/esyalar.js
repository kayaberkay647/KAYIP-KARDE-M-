// ÇINAR AĞACI — eşyalar ve efektler: kart, bağırma balonu, çay bardağı, salyangoz, klaket, film şeridi,
// baş dönmesi yıldızları, ölçü çizgisi, hilal + yıldızlar. Hepsi sakin: titreme/parlama yok.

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

// köşeli bağırma balonu (içinde kısa yazı)
function bagirmaBalonu(ctx, x, y, w, h, kx, ky, olcek, metin, renk = '#ffffff') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const n = 16, ux = (kx - x) / olcek, uy = (ky - y) / olcek, ka = Math.atan2(uy, ux);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, r = i % 2 ? 0.82 : 1.0;
    const px = Math.cos(a) * w / 2 * r, py = Math.sin(a) * h / 2 * r;
    let d = Math.abs(((a - ka + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 0.2) { ctx.lineTo(ux, uy); continue; }
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); boya(ctx, renk, KONTUR, 7);
  if (metin) yaziKonturlu(ctx, metin, 0, 4, Math.min(h * 0.34, w * 0.9 / Math.max(3, metin.length) * 1.7), STIL.kirmizi, h * 0.03);
  ctx.restore();
}

// salyangoz (yavaş): (x, y) kabuğun altı; ilerleme: gövde hafifçe uzar-kısalır
function salyangoz(ctx, x, y, s, t, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const u = 1 + 0.04 * Math.sin(t * 2.2);
  ctx.beginPath(); ctx.moveTo(-1.2 * s * u, 0); ctx.quadraticCurveTo(-1.2 * s * u, -0.32 * s, -0.4 * s, -0.3 * s); ctx.lineTo(0.75 * s, -0.42 * s);
  ctx.quadraticCurveTo(1.1 * s, -0.55 * s, 1.05 * s, -0.12 * s); ctx.quadraticCurveTo(1.0 * s, 0, 0.6 * s, 0); ctx.closePath();
  boya(ctx, '#c9d68a', KONTUR, Math.max(3, s * 0.08));
  for (const [dx, dy] of [[0.82, -1.0], [1.02, -0.92]]) { tup(ctx, [[0.85 * s, -0.4 * s], [dx * s, dy * s]], s * 0.06, '#c9d68a'); daire(ctx, dx * s, dy * s, s * 0.1, '#c9d68a', Math.max(2, s * 0.05)); }
  daire(ctx, 0.92 * s, -0.32 * s, s * 0.05, KONTUR, 0);
  ctx.beginPath(); ctx.arc(-0.2 * s, -0.62 * s, 0.6 * s, 0, Math.PI * 2); boya(ctx, '#d99a5a', KONTUR, Math.max(3, s * 0.08));
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4.2, r = 0.5 * s * (1 - i / 46); ctx.lineTo(-0.2 * s + Math.cos(a) * r, -0.62 * s + Math.sin(a) * r); }
  ctx.strokeStyle = '#a8683a'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

// klaket: açılıp kapanan üst çubuk (k: 0 açık … 1 kapalı)
function klaket(ctx, x, y, s, k, olcek = 1, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.rect(-s, -0.3 * s, 2 * s, 1.3 * s); boya(ctx, '#2c2c32', KONTUR, 7);
  ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 5; for (const yy of [0.15, 0.55]) { ctx.beginPath(); ctx.moveTo(-0.9 * s, yy * s); ctx.lineTo(0.9 * s, yy * s); ctx.stroke(); }
  ctx.font = `800 ${0.32 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f6f1e6';
  ctx.fillText('AKSİYON!', 0, 0.8 * s);
  const cubuk = (yy, aciC) => {
    ctx.save(); ctx.translate(-s, yy); ctx.rotate(aciC);
    ctx.beginPath(); ctx.rect(0, -0.28 * s, 2 * s, 0.28 * s); boya(ctx, '#f6f1e6', KONTUR, 6);
    ctx.save(); ctx.clip(); ctx.fillStyle = '#2c2c32';
    for (let i = -1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * 0.34 * s, 0); ctx.lineTo(i * 0.34 * s + 0.17 * s, 0); ctx.lineTo(i * 0.34 * s + 0.34 * s, -0.28 * s); ctx.lineTo(i * 0.34 * s + 0.17 * s, -0.28 * s); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.restore();
  };
  cubuk(-0.02 * s, 0);
  cubuk(-0.32 * s, -derece(28) * (1 - k));
  ctx.restore();
}

// film şeridi çerçevesi (ekran uzayında): üst ve alt koyu bant + delikler; delikler yavaşça kayar
function filmSeridi(ctx, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  for (const y0 of [0, H - 110]) {
    ctx.fillStyle = '#1c1c22'; ctx.fillRect(0, y0, W, 110);
    ctx.fillStyle = '#f6f1e6';
    const kay = (t * 40) % 90;
    for (let x = -90 + kay; x < W + 90; x += 90) { ctx.beginPath(); ctx.roundRect(x, y0 + 38, 46, 34, 8); ctx.fill(); }
  }
  ctx.restore();
}

// baş dönmesi: başın üstünde dönen küçük yıldızlar
function basDonmesi(ctx, x, y, r, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  for (let i = 0; i < 4; i++) {
    const a = t * 2.2 + i * Math.PI / 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.32;
    yildiz(ctx, px, py, r * 0.26, '#ffd23f');
  }
  ctx.restore();
}
function yildiz(ctx, x, y, s, renk = '#ffd23f', kal = 5) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); boya(ctx, renk, KONTUR, kal);
}

// ölçü çizgisi: iki uçta çentik, ortada etiket kartı (dünya uzayında)
function olcuCizgisi(ctx, x, y0, y1, etiket, olcek = 1, renk = '#ffffff') {
  if (olcek <= 0.01) return;
  const yy = kar(y0, y1, olcek);
  ctx.save(); ctx.lineCap = 'round';
  for (const [c, k] of [[KONTUR, 16], [renk, 7]]) {
    ctx.strokeStyle = c; ctx.lineWidth = k;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, yy); ctx.moveTo(x - 34, y0); ctx.lineTo(x + 34, y0);
    if (olcek > 0.98) { ctx.moveTo(x - 34, y1); ctx.lineTo(x + 34, y1); }
    ctx.stroke();
  }
  ctx.restore();
  if (etiket && olcek > 0.98) kart(ctx, x, (y0 + y1) / 2, 300, 110, '#ffd23f', etiket, null, 1, -4);
}

// hilal + yıldızlar (karanlık yüz)
function hilal(ctx, x, y, r, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const cx = r * 0.42, cy = -r * 0.18, r2 = r * 0.82, d = Math.hypot(cx, cy);
  const aa = (r * r - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(r * r - aa * aa);
  const px = aa * cx / d, py = aa * cy / d, nx = -cy / d, ny = cx / d;
  const i1 = [px + hh * nx, py + hh * ny], i2 = [px - hh * nx, py - hh * ny];
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.atan2(i1[1], i1[0]), Math.atan2(i2[1], i2[0]), false);
  ctx.arc(cx, cy, r2, Math.atan2(i2[1] - cy, i2[0] - cx), Math.atan2(i1[1] - cy, i1[0] - cx), true);
  ctx.closePath();
  boya(ctx, '#ffe58a', KONTUR, 6);
  ctx.restore();
}
