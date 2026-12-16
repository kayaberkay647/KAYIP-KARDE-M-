// SU İZİ — eşyalar: mikrofon, araba (bavullu), yol tabelası, bavul, telefon, pizza kutusu, takvim, temizlik bezi,
// büyüteç, kart/damga, bağırma balonu

// elde mikrofon (el noktasından yukarı doğru)
function mikrofon(ctx, el, R, aci = -0.35) {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(aci);
  ctx.beginPath(); ctx.moveTo(-0.09 * R, 0.25 * R); ctx.lineTo(0.09 * R, 0.25 * R); ctx.lineTo(0.13 * R, -0.75 * R); ctx.lineTo(-0.13 * R, -0.75 * R); ctx.closePath();
  boya(ctx, '#2c2c32', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.roundRect(-0.15 * R, -0.85 * R, 0.3 * R, 0.14 * R, 0.04 * R); boya(ctx, '#9aa0a8', KONTUR, LW * 0.6);
  daire(ctx, 0, -1.02 * R, 0.24 * R, '#b9bec6', LW * 0.8);
  ctx.strokeStyle = rgba('#5a6068', 0.8); ctx.lineWidth = 0.025 * R;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.08 * R, -1.22 * R); ctx.lineTo(k * 0.08 * R, -0.82 * R); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.22 * R, -1.02 * R + k * 0.08 * R); ctx.lineTo(0.22 * R, -1.02 * R + k * 0.08 * R); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(-0.08 * R, -1.1 * R, 0.06 * R, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}


// küçük araba (yandan): (x, y) = alt orta, s = boy ölçeği, yon = 1 sağa bakar; tepede bavul; camda iki kafa
function araba(ctx, x, y, s, yon = 1, t = 0, yolcu = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(yon * s, s);
  const z = Math.sin(t * 18) * 1.5;                                  // motor titreşimi (çok hafif)
  ctx.translate(0, z * 0.3);
  // tepe bagajı + bavul
  ctx.beginPath(); ctx.roundRect(-150, -268, 250, 16, 6); boya(ctx, '#5a5f66', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(-140, -340, 150, 74, 12); boya(ctx, '#3f7cc0', KONTUR, 5);
  ctx.beginPath(); ctx.roundRect(20, -322, 80, 56, 10); boya(ctx, '#e0a33c', KONTUR, 5);
  ctx.strokeStyle = '#2d3036'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-160, -300); ctx.lineTo(110, -300); ctx.stroke();
  // gövde
  ctx.beginPath(); ctx.moveTo(-230, -40); ctx.lineTo(-230, -120); ctx.quadraticCurveTo(-225, -150, -190, -152); ctx.lineTo(-150, -152);
  ctx.lineTo(-110, -250); ctx.lineTo(90, -250); ctx.lineTo(150, -152); ctx.lineTo(205, -146); ctx.quadraticCurveTo(235, -140, 235, -105); ctx.lineTo(235, -40); ctx.closePath();
  boya(ctx, '#d9574a', KONTUR, 6);
  // camlar + yolcular
  for (const [a, b] of [[-140, -10], [5, 135]]) {
    ctx.beginPath(); ctx.moveTo(a + (a < 0 ? 0 : 0), -152); ctx.lineTo(a < 0 ? -102 : 5, -238); ctx.lineTo(a < 0 ? -8 : 84, -238); ctx.lineTo(b, -152); ctx.closePath();
    boya(ctx, '#bfe0f4', KONTUR, 5);
  }
  if (yolcu) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(-140, -152); ctx.lineTo(-102, -238); ctx.lineTo(-8, -238); ctx.lineTo(-10, -152); ctx.closePath(); ctx.clip();
    daire(ctx, -60, -170, 42, '#f0bf9b', 4); ctx.beginPath(); ctx.arc(-60, -182, 40, Math.PI, 0); boya(ctx, '#b9b0a8', KONTUR, 4);   // anne
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(5, -152); ctx.lineTo(5, -238); ctx.lineTo(84, -238); ctx.lineTo(135, -152); ctx.closePath(); ctx.clip();
    daire(ctx, 60, -172, 44, '#e7b08a', 4); ctx.beginPath(); ctx.arc(60, -186, 42, Math.PI, 0); boya(ctx, '#a39b94', KONTUR, 4);   // baba
    ctx.restore();
  }
  ctx.fillStyle = '#c4473b'; ctx.fillRect(-226, -96, 458, 14);
  ctx.beginPath(); ctx.roundRect(205, -120, 30, 22, 8); boya(ctx, '#fff3c4', KONTUR, 4);          // far
  ctx.beginPath(); ctx.roundRect(-232, -118, 18, 22, 6); boya(ctx, '#e5383b', KONTUR, 4);          // stop
  for (const k of [-140, 140]) { daire(ctx, k, -38, 46, '#36363c', 6); daire(ctx, k, -38, 20, '#c9ccd2', 4); }
  ctx.restore();
}

// yol tabelası: direk + yeşil levha
function tabela(ctx, x, y, s, ust, alt, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek * s, olcek * s);
  ctx.beginPath(); ctx.rect(-8, -300, 16, 300); boya(ctx, '#9aa0a8', KONTUR, 5);
  ctx.beginPath(); ctx.moveTo(-150, -420); ctx.lineTo(130, -420); ctx.lineTo(175, -365); ctx.lineTo(130, -310); ctx.lineTo(-150, -310); ctx.closePath();
  boya(ctx, '#3f8a5a', KONTUR, 6);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-138, -408); ctx.lineTo(124, -408); ctx.lineTo(160, -365); ctx.lineTo(124, -322); ctx.lineTo(-138, -322); ctx.closePath(); ctx.stroke();
  ctx.font = `800 46px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
  ctx.fillText(ust, -5, -380); ctx.font = `700 30px ${YAZI_TIPI}`; ctx.fillText(alt, -5, -342);
  ctx.restore();
}

// bavul: (x, y) = alt orta
function bavul(ctx, x, y, w, h, renk = '#3f7cc0') {
  ctx.beginPath(); ctx.roundRect(x - w * 0.18, y - h - h * 0.22, w * 0.36, h * 0.3, 8); boya(ctx, null, KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, 14); boya(ctx, renk, KONTUR, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 6; for (const k of [-0.25, 0.25]) { ctx.beginPath(); ctx.moveTo(x + k * w, y - h + 10); ctx.lineTo(x + k * w, y - 10); ctx.stroke(); }
}
// elde bavul (sapından tutulur, aşağı sarkar)
const bavulEl = (renk, w = 1.6, h = 1.3) => (c, el, R) => bavul(c, el[0], el[1] + (h + 0.3) * R, w * R, h * R, renk);

// elde telefon (kulağa tutulur)
const telefonEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] - 0.1 * R); c.rotate(-0.25);
  c.beginPath(); c.roundRect(-0.2 * R, -0.62 * R, 0.4 * R, 0.78 * R, 0.08 * R); boya(c, '#2c2c32', KONTUR, LW * 0.6);
  c.fillStyle = '#7fb8e0'; c.fillRect(-0.14 * R, -0.54 * R, 0.28 * R, 0.56 * R);
  c.restore();
};
// elde temizlik bezi (sarı)
const bezEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] + 0.1 * R);
  c.beginPath(); c.moveTo(-0.42 * R, -0.2 * R); c.quadraticCurveTo(0, -0.4 * R, 0.44 * R, -0.18 * R); c.lineTo(0.38 * R, 0.36 * R); c.quadraticCurveTo(0, 0.48 * R, -0.36 * R, 0.32 * R); c.closePath();
  boya(c, '#f2cd5c', KONTUR, LW * 0.6);
  c.strokeStyle = '#d9b03f'; c.lineWidth = 0.05 * R; for (const k of [-0.15, 0.12]) { c.beginPath(); c.moveTo(-0.3 * R, k * R); c.lineTo(0.3 * R, k * R + 0.03 * R); c.stroke(); }
  c.restore();
};
// elde dilim pizza
const pizzaEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] - 0.1 * R); c.rotate(-0.5);
  c.beginPath(); c.moveTo(0, 0.1 * R); c.lineTo(-0.36 * R, -0.85 * R); c.quadraticCurveTo(0, -0.98 * R, 0.36 * R, -0.85 * R); c.closePath(); boya(c, '#f4c35a', KONTUR, LW * 0.6);
  c.beginPath(); c.moveTo(-0.36 * R, -0.85 * R); c.quadraticCurveTo(0, -0.98 * R, 0.36 * R, -0.85 * R); c.lineWidth = 0.14 * R; c.strokeStyle = '#d08a43'; c.stroke();
  for (const [a, b] of [[-0.08, -0.6], [0.1, -0.4], [-0.02, -0.25]]) daire(c, a * R, b * R, 0.07 * R, '#d9574a', LW * 0.3);
  c.restore();
};

// açık pizza kutusu (yerde/sehpada): (x, y) = orta
function pizzaKutusu(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-s, -s * 0.18); ctx.lineTo(s, -s * 0.18); ctx.lineTo(s * 0.86, -s * 0.9); ctx.lineTo(-s * 0.86, -s * 0.9); ctx.closePath(); boya(ctx, '#e7c79a', KONTUR, 5);   // kapak
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.26, 0, 0, Math.PI * 2); boya(ctx, '#d8b282', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(0, -2, s * 0.8, s * 0.2, 0, 0, Math.PI * 2); boya(ctx, '#f4c35a', '#d08a43', 7);
  for (const [a, b] of [[-0.4, -0.02], [0.1, 0.05], [0.45, -0.04], [-0.1, -0.08]]) { ctx.beginPath(); ctx.ellipse(a * s, b * s, s * 0.07, s * 0.035, 0, 0, Math.PI * 2); ctx.fillStyle = '#d9574a'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(s * 0.8, -2); boya(ctx, null, '#d08a43', 4);
  ctx.restore();
}

// duvar takvimi: 7 gün kutusu, gun kadarı çarpı ile işaretli (0..7, kesirli olabilir)
function takvim(ctx, x, y, s, gun = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = KONTUR; ctx.beginPath(); ctx.arc(0, -s * 0.62, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.rect(-s * 0.7, -s * 0.55, s * 1.4, s * 1.1); boya(ctx, '#ffffff', KONTUR, 5);
  ctx.beginPath(); ctx.rect(-s * 0.7, -s * 0.55, s * 1.4, s * 0.3); boya(ctx, '#e5574a', KONTUR, 5);
  ctx.font = `800 ${s * 0.18}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText('HAFTA', 0, -s * 0.4);
  for (let k = 0; k < 7; k++) {
    const cx = -s * 0.5 + (k % 4) * s * 0.33, cy = -s * 0.05 + Math.floor(k / 4) * s * 0.3;
    ctx.beginPath(); ctx.rect(cx - s * 0.13, cy - s * 0.11, s * 0.26, s * 0.22); boya(ctx, null, '#d9d2c6', 3);
    const u = sinirla(gun - k);
    if (u > 0.01) {
      ctx.strokeStyle = '#e5383b'; ctx.lineWidth = s * 0.04; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(cx - s * 0.08, cy - s * 0.07); ctx.lineTo(cx - s * 0.08 + s * 0.16 * Math.min(1, u * 2), cy - s * 0.07 + s * 0.14 * Math.min(1, u * 2));
      if (u > 0.5) { ctx.moveTo(cx + s * 0.08, cy - s * 0.07); ctx.lineTo(cx + s * 0.08 - s * 0.16 * (u - 0.5) * 2, cy - s * 0.07 + s * 0.14 * (u - 0.5) * 2); }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// büyüteç: (x, y) = cam merkezi, r = cam yarıçapı, aci = sapın yönü
function buyutec(ctx, x, y, r, aci = 0.8, olcek = 1, ici = null) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.save(); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(r * 0.95, -r * 0.13, r * 1.1, r * 0.26, r * 0.1); boya(ctx, '#8a5a3c', KONTUR, 6);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(220,240,250,0.55)'; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  if (ici) ici(ctx, r);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.lineWidth = r * 0.16; ctx.strokeStyle = KONTUR; ctx.stroke();
  ctx.lineWidth = r * 0.09; ctx.strokeStyle = '#c9a35a'; ctx.stroke();
  ctx.restore();
}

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
