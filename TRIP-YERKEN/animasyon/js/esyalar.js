// TRİP YERKEN — eşyalar: çamaşır makinesi, telefon (kilit / Reels / ses %100 ekranları), hoparlör simgesi, buhar,
// kart, bağırma balonu, fısıltı balonu

// su bardağı: (x, y) = alt orta, s = boy
function bardak(ctx, x, y, s, su = 0.6) {
  const w0 = s * 0.36, w1 = s * 0.46;
  ctx.fillStyle = 'rgba(58,42,34,0.18)'; ctx.beginPath(); ctx.ellipse(x + s * 0.05, y + s * 0.02, w0 * 1.2, s * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x - w1, y - s); ctx.lineTo(x + w1, y - s); ctx.lineTo(x + w0, y); ctx.lineTo(x - w0, y); ctx.closePath();
  ctx.fillStyle = 'rgba(220,240,250,0.7)'; ctx.fill(); ctx.clip();
  const ys = y - s * su;
  ctx.fillStyle = 'rgba(143,211,244,0.75)'; ctx.fillRect(x - w1, ys, 2 * w1, s);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.moveTo(x - w1 * 0.55, y - s * 0.88); ctx.lineTo(x - w0 * 0.6, y - s * 0.12); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, ys, kar(w0, w1, su), s * 0.05, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(90,160,200,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w1, y - s); ctx.lineTo(x - w0, y); ctx.lineTo(x + w0, y); ctx.lineTo(x + w1, y - s); boya(ctx, null, KONTUR, Math.max(4, s * 0.035));
  ctx.beginPath(); ctx.ellipse(x, y - s, w1, s * 0.07, 0, 0, Math.PI * 2); boya(ctx, 'rgba(235,248,255,0.85)', KONTUR, Math.max(4, s * 0.035));
}
// elde bardak (eli üstten kavrar)
const bardakEl = (c, el, R) => bardak(c, el[0], el[1] + 0.55 * R, 0.95 * R, 0.6);

// oyun kumandası: (x, y) merkez, s ölçek (R)
function kumanda(ctx, x, y, s, aci = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath();
  ctx.moveTo(-0.55 * s, -0.22 * s); ctx.quadraticCurveTo(0, -0.34 * s, 0.55 * s, -0.22 * s);
  ctx.quadraticCurveTo(0.82 * s, -0.12 * s, 0.86 * s, 0.25 * s); ctx.quadraticCurveTo(0.84 * s, 0.48 * s, 0.62 * s, 0.4 * s);
  ctx.quadraticCurveTo(0.42 * s, 0.18 * s, 0, 0.18 * s); ctx.quadraticCurveTo(-0.42 * s, 0.18 * s, -0.62 * s, 0.4 * s);
  ctx.quadraticCurveTo(-0.84 * s, 0.48 * s, -0.86 * s, 0.25 * s); ctx.quadraticCurveTo(-0.82 * s, -0.12 * s, -0.55 * s, -0.22 * s); ctx.closePath();
  boya(ctx, '#3c3f48', KONTUR, LW * 0.7);
  ctx.fillStyle = '#4c505b'; ctx.beginPath(); ctx.ellipse(0, -0.12 * s, 0.4 * s, 0.07 * s, 0, 0, Math.PI * 2); ctx.fill();
  [[0.46, -0.1, '#7fd38a'], [0.56, 0.0, '#f27a7a'], [0.36, 0.0, '#8fb7f4'], [0.46, 0.1, '#f2d06a']].forEach(([dx, dy, rk]) => daire(ctx, dx * s, dy * s, 0.06 * s, rk, 3));
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-0.56 * s, -0.04 * s, 0.24 * s, 0.07 * s); ctx.fillRect(-0.475 * s, -0.12 * s, 0.07 * s, 0.24 * s);
  ctx.restore();
}
// iki elle tutulan kumanda: sol elin (A) eşyası olarak çizilir, ortası iki elin ortası
const kumandaEl = (c, el, R) => kumanda(c, el[0] + 0.34 * R, el[1] + 0.02 * R, 0.62 * R);

// kulakta telefon
const telefonEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1] - 0.1 * R); c.rotate(-0.25);
  c.beginPath(); c.roundRect(-0.2 * R, -0.62 * R, 0.4 * R, 0.78 * R, 0.08 * R); boya(c, '#2c2c32', KONTUR, LW * 0.6);
  c.fillStyle = '#7fb8e0'; c.fillRect(-0.14 * R, -0.54 * R, 0.28 * R, 0.56 * R);
  c.restore();
};
// telefon ekranı (dik): (x, y) merkez, h boy; durum: 'ariyor' | 'gelen' | 'story'
function telefon(ctx, x, y, h, durum, t = 0, aci = 0) {
  const w = h * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.16); boya(ctx, '#2c2c32', KONTUR, Math.max(4, h * 0.025));
  const sw = w * 0.86, sh = h * 0.86;
  ctx.beginPath(); ctx.roundRect(-sw / 2, -sh / 2, sw, sh, w * 0.1);
  ctx.fillStyle = durum === 'story' ? '#f3e6f7' : durum === 'kilit' ? '#26304a' : durum === 'reels' ? '#1d1d24' : durum === 'sesli' ? '#2f3b5a' : '#2f5f8a'; ctx.fill();
  ctx.save(); ctx.clip();
  if (durum === 'kilit' || durum === 'reels' || durum === 'sesli') { ekranCiz(ctx, durum, sw, sh, h, t); }
  else if (durum === 'story') {

    // story halkası: renkli çember içinde kalp
    ctx.lineWidth = h * 0.035;
    const g = ctx.createLinearGradient(-sw * 0.3, -sh * 0.3, sw * 0.3, sh * 0.1);
    g.addColorStop(0, '#f6b04a'); g.addColorStop(0.5, '#e5578b'); g.addColorStop(1, '#8f74c9');
    ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(0, -sh * 0.12, sw * 0.32, 0, Math.PI * 2); ctx.stroke();
    daire(ctx, 0, -sh * 0.12, sw * 0.26, '#ffffff', 3);
    kalp(ctx, 0, -sh * 0.1, sw * 0.28, 1, 0, '#e5578b');
    ctx.font = `800 ${h * 0.09}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = KONTUR;
    ctx.fillText('STORY', 0, sh * 0.25);
  } else {
    // arama ekranı: avatar + yazı + yeşil/kırmızı tuş
    daire(ctx, 0, -sh * 0.22, sw * 0.24, '#f2c6cf', 3);
    kalp(ctx, 0, -sh * 0.2, sw * 0.22, 1, 0, '#e5578b');
    ctx.font = `800 ${h * 0.085}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
    ctx.fillText(durum === 'ariyor' ? 'ARANIYOR' : 'ARIYOR', 0, sh * 0.05);
    const n = Math.floor(t * 2.5) % 4;
    ctx.fillText('.'.repeat(n), 0, sh * 0.14);
    daire(ctx, -sw * 0.24, sh * 0.32, sw * 0.12, '#5fb84a', 3); daire(ctx, sw * 0.24, sh * 0.32, sw * 0.12, '#e5574a', 3);
  }
  ctx.restore();
  ctx.restore();
}
// elde telefon (ekranı karşıya dönük)
const telefonOnEl = (durum, t) => (c, el, R) => telefon(c, el[0], el[1] - 0.5 * R, 1.25 * R, durum, t, 0.05);
// masada çalan telefon (yatık, üstten hafif): (x, y) merkez — titreşim izi çizgileri sakin, kendisi milim kıpırdar
function telefonMasada(ctx, x, y, s, t, caliyor = true) {
  const z = caliyor ? Math.sin(t * 40) * 1.5 * (Math.sin(t * 5.6) > 0 ? 1 : 0) : 0;
  ctx.save(); ctx.translate(x + z, y);
  ctx.beginPath(); ctx.roundRect(-s * 0.55, -s * 0.2, s * 1.1, s * 0.4, s * 0.08); boya(ctx, '#2c2c32', KONTUR, 5);
  ctx.fillStyle = caliyor ? '#3f78a8' : '#1e2a36'; ctx.beginPath(); ctx.roundRect(-s * 0.48, -s * 0.14, s * 0.96, s * 0.28, s * 0.05); ctx.fill();
  if (caliyor) { kalp(ctx, -s * 0.25, 0, s * 0.18, 1, 0, '#e5578b'); daire(ctx, s * 0.18, 0, s * 0.07, '#5fb84a', 2); daire(ctx, s * 0.36, 0, s * 0.07, '#e5574a', 2); }
  ctx.restore();
  if (caliyor && Math.sin(t * 5.6) > 0) {
    ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const yon of [-1, 1]) for (let k = 0; k < 2; k++) {
      const r = s * (0.72 + k * 0.16);
      ctx.beginPath(); ctx.arc(x, y, r, yon < 0 ? Math.PI - 0.3 : -0.3, yon < 0 ? Math.PI + 0.3 : 0.3); ctx.stroke();
    }
  }
}

// kar tanesi: (x, y) merkez, s yarıçap
function karTanesi(ctx, x, y, s, aci = 0, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.globalAlpha = alfa;
  ctx.lineCap = 'round';
  for (const [renk, k] of [[rgba('#5c7fa8', 0.9), 0.34], ['#ffffff', 0.18]]) {
    ctx.strokeStyle = renk; ctx.lineWidth = s * k;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s); ctx.stroke();
    }
  }
  ctx.restore();
}

// asma kilit: (x, y) gövde merkezi, s boy
function kilit(ctx, x, y, s, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  ctx.beginPath(); ctx.arc(0, -s * 0.38, s * 0.3, Math.PI, 0); ctx.lineWidth = s * 0.2; ctx.strokeStyle = KONTUR; ctx.stroke();
  ctx.lineWidth = s * 0.1; ctx.strokeStyle = '#b9bec6'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.38); ctx.lineTo(-s * 0.3, -s * 0.2); ctx.moveTo(s * 0.3, -s * 0.38); ctx.lineTo(s * 0.3, -s * 0.2);
  ctx.lineWidth = s * 0.2; ctx.strokeStyle = KONTUR; ctx.stroke(); ctx.lineWidth = s * 0.1; ctx.strokeStyle = '#b9bec6'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-s * 0.45, -s * 0.25, s * 0.9, s * 0.7, s * 0.1); boya(ctx, '#f2c14e', KONTUR, s * 0.07);
  daire(ctx, 0, s * 0.03, s * 0.08, KONTUR, 0); ctx.fillStyle = KONTUR; ctx.fillRect(-s * 0.035, s * 0.05, s * 0.07, s * 0.18);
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

// fısıltı balonu (kesik çizgili oval, içinde kısa yazı)
function fisiltiBalonu(ctx, x, y, w, h, kx, ky, olcek, metin, renk = '#5c7fa8') {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const ux = (kx - x) / olcek, uy = (ky - y) / olcek, a = Math.atan2(uy, ux), b = 0.2;
  ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, a + b, a - b + Math.PI * 2); ctx.lineTo(ux, uy); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.setLineDash([16, 12]); ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
  if (metin) yaziKonturlu(ctx, metin, 0, 3, h * 0.34, renk, h * 0.035);
  ctx.restore();
}

// telefon ekranları: kilit (saat), reels (dikey video + kalp), sesli (hoparlör + %100 ses çubuğu)
function ekranCiz(ctx, durum, sw, sh, h, t) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (durum === 'kilit') {
    const g = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2); g.addColorStop(0, '#3b4a7c'); g.addColorStop(1, '#c995a8');
    ctx.fillStyle = g; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    ctx.font = `800 ${h * 0.14}px ${YAZI_TIPI}`; ctx.fillStyle = '#ffffff'; ctx.fillText('21:47', 0, -sh * 0.25);
    ctx.font = `700 ${h * 0.045}px ${YAZI_TIPI}`; ctx.fillText('kilidi açmak için kaydır', 0, sh * 0.38);
  } else if (durum === 'reels') {
    const g = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2); g.addColorStop(0, '#f6b04a'); g.addColorStop(1, '#e5578b');
    ctx.fillStyle = g; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    // videoda dans eden küçük çöp adam
    const z = Math.sin(t * 6);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.02; ctx.lineCap = 'round';
    daire(ctx, 0, -sh * 0.12, h * 0.05, '#ffffff', 3);
    ctx.beginPath(); ctx.moveTo(0, -sh * 0.07); ctx.lineTo(0, sh * 0.08);
    ctx.moveTo(0, -sh * 0.03); ctx.lineTo(-sw * 0.18, -sh * 0.1 + z * sh * 0.05); ctx.moveTo(0, -sh * 0.03); ctx.lineTo(sw * 0.18, -sh * 0.1 - z * sh * 0.05);
    ctx.moveTo(0, sh * 0.08); ctx.lineTo(-sw * 0.12, sh * 0.2); ctx.moveTo(0, sh * 0.08); ctx.lineTo(sw * 0.12, sh * 0.2); ctx.stroke();
    kalp(ctx, sw * 0.33, sh * 0.12, h * 0.07, 1, 0, '#ffffff');
    for (let k = 0; k < 2; k++) daire(ctx, sw * 0.33, sh * (0.24 + k * 0.1), h * 0.025, '#ffffff', 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-sw * 0.4, sh * 0.36, sw * 0.5, h * 0.02); ctx.fillRect(-sw * 0.4, sh * 0.41, sw * 0.32, h * 0.02);
  } else {
    // ses %100: hoparlör + dalgalar + dolu çubuk
    hoparlor(ctx, 0, -sh * 0.12, h * 0.13, t, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.roundRect(-sw * 0.36, sh * 0.16, sw * 0.72, h * 0.035, h * 0.02); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-sw * 0.36, sh * 0.16, sw * 0.72, h * 0.035, h * 0.02); ctx.fill();
    ctx.font = `800 ${h * 0.08}px ${YAZI_TIPI}`; ctx.fillStyle = '#ffffff'; ctx.fillText('%100', 0, sh * 0.32);
  }
}
// hoparlör simgesi + ses dalgaları (dalgalar sakin büyür)
function hoparlor(ctx, x, y, s, t, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.moveTo(-s * 0.9, -s * 0.35); ctx.lineTo(-s * 0.45, -s * 0.35); ctx.lineTo(s * 0.1, -s * 0.85); ctx.lineTo(s * 0.1, s * 0.85); ctx.lineTo(-s * 0.45, s * 0.35); ctx.lineTo(-s * 0.9, s * 0.35); ctx.closePath();
  boya(ctx, '#ffffff', KONTUR, Math.max(3, s * 0.1));
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const r = s * (0.45 + k * 0.38 + 0.1 * ((t * 1.5) % 1));
    ctx.beginPath(); ctx.arc(s * 0.15, 0, r, -0.8, 0.8); ctx.strokeStyle = KONTUR; ctx.lineWidth = s * 0.2; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.1; ctx.stroke();
  }
  ctx.restore();
}

// önden çamaşır makinesi: (x, y) = alt orta, w = genişlik; donus = tambur açısı; ekran = gösterge yazısı; sik 0..1 (sıkmada milim sallanır)
function camasirMakinesi(ctx, x, y, w, t, donus, ekran, sik = 0) {
  const h = w * 1.15, z = Math.sin(t * 28) * 2.2 * sik;
  ctx.save(); ctx.translate(x + z, y);
  ctx.fillStyle = 'rgba(58,42,34,0.2)'; ctx.beginPath(); ctx.ellipse(0, 6, w * 0.55, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 26); boya(ctx, '#f6f7f8', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h + h * 0.2); ctx.lineTo(w / 2, -h + h * 0.2); boya(ctx, null, KONTUR, 5);
  // panel: deterjan çekmecesi, gösterge, düğme
  ctx.beginPath(); ctx.roundRect(-w * 0.44, -h + h * 0.05, w * 0.28, h * 0.1, 8); boya(ctx, '#e6e9ec', KONTUR, 4);
  ctx.beginPath(); ctx.roundRect(-w * 0.08, -h + h * 0.045, w * 0.3, h * 0.11, 10); boya(ctx, '#2b3b35', KONTUR, 5);
  ctx.font = `800 ${h * 0.075}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#7dffb0';
  ctx.fillText(ekran, w * 0.07, -h + h * 0.103);
  daire(ctx, w * 0.36, -h + h * 0.1, h * 0.06, '#c9ccd2', 5); ctx.save(); ctx.translate(w * 0.36, -h + h * 0.1); ctx.rotate(0.6); ctx.fillStyle = KONTUR; ctx.fillRect(-2, -h * 0.05, 4, h * 0.04); ctx.restore();
  // kapak + tambur
  const cy = -h * 0.42, R = w * 0.34;
  ctx.beginPath(); ctx.arc(0, cy, R + 18, 0, Math.PI * 2); boya(ctx, '#c9ccd2', KONTUR, 6);
  ctx.beginPath(); ctx.arc(0, cy, R, 0, Math.PI * 2); boya(ctx, '#3f4a58', KONTUR, 6);
  ctx.save(); ctx.beginPath(); ctx.arc(0, cy, R - 4, 0, Math.PI * 2); ctx.clip();
  if (sik < 0.5) { ctx.fillStyle = 'rgba(143,211,244,0.55)'; ctx.fillRect(-R, cy + R * 0.15 + Math.sin(t * 2) * 4, 2 * R, R); }
  ctx.translate(0, cy); ctx.rotate(donus);
  for (const [a, rr, renk] of [[0, 0.55, '#e5574a'], [2.1, 0.5, '#f6b04a'], [4.2, 0.58, '#8f74c9'], [1.0, 0.3, '#5fb84a'], [3.2, 0.32, '#ffffff']]) {
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * R * rr, Math.sin(a) * R * rr, R * 0.28, R * 0.17, a, 0, Math.PI * 2); boya(ctx, renk, KONTUR, 4);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-R * 0.35, cy - R * 0.4, R * 0.28, R * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(R + 8, cy - 30, 22, 60, 8); boya(ctx, '#e6e9ec', KONTUR, 4);
  ctx.restore();
}

// buhar bulutçuğu (sinirlenen başın üstünde, yavaşça yükselip solar)
function buhar(ctx, x, y, s, alfa) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y);
  daireKumesi(ctx, [[-s * 0.5, 0, s * 0.45], [0, -s * 0.25, s * 0.55], [s * 0.5, 0, s * 0.42]], '#ffffff', Math.max(3, s * 0.1));
  ctx.restore();
}
