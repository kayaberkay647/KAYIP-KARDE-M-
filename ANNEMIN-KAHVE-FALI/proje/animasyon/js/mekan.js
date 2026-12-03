// Mekânlar: katmanlı çizim (far = duvar/arka, mid = masa üstü+tabaklar, near = örtü/ön plan). Dünya koordinatı 1080x1920.
const EW = () => 2.7 * Math.pow(Math.max(CAM_Z, .6), -.5);       // çevre çizgi kalınlığı

let _duvar = {};
function duvarDoku(ad, bg, motif, tipi) {
  if (_duvar[ad]) return _duvar[ad]; const k = tuval(240, 240), c = k.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, 240, 240); c.fillStyle = motif;
  for (const [x, y] of [[40, 40], [160, 130]]) {
    if (tipi === 'yaprak') { c.save(); c.translate(x, y); c.rotate(-.6); c.beginPath(); c.ellipse(0, 0, 9, 4.5, 0, 0, 7); c.fill(); c.restore(); c.save(); c.translate(x + 4, y - 6); c.rotate(.7); c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); c.restore(); }
    else { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  }
  return _duvar[ad] = k;
}
function desenli(c, ad, bg, motif, tipi, x, y, w, h, olcek = .5) {
  const p = c.createPattern(duvarDoku(ad, bg, motif, tipi), 'repeat'); p.setTransform(new DOMMatrix().scale(olcek)); c.fillStyle = p; c.fillRect(x, y, w, h);
}

// ---- ortak parçalar ----
function gokyuzu(c, x, y, w, h, zaman, t) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (zaman === 'gece') { g.addColorStop(0, '#0d1430'); g.addColorStop(1, '#27345f'); }
  else if (zaman === 'sabah') { g.addColorStop(0, '#9fc3dc'); g.addColorStop(1, '#f2e6cf'); }
  else { g.addColorStop(0, '#6f6aa0'); g.addColorStop(.55, '#e98f62'); g.addColorStop(1, '#f7cf93'); }
  c.fillStyle = g; c.fillRect(x, y, w, h);
  if (zaman === 'gece') {                                    // yıldız + ay
    const r = rng(11); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.35 + r() * .6})`; c.fillRect(x + r() * w, y + r() * h * .6, 2.2, 2.2); }
    ell(c, x + w * .72, y + h * .2, 30, 30); c.fillStyle = '#f4f0dc'; c.fill(); ell(c, x + w * .72 + 11, y + h * .2 - 5, 27, 27); c.fillStyle = '#16203f'; c.fill();
  }
  const r = rng(5); let bx = x - 10;                          // gökdelen silüetleri
  const col = zaman === 'gece' ? '#121a36' : zaman === 'sabah' ? '#a5b7c8' : '#51477a';
  while (bx < x + w) {
    const bw = 34 + r() * 40, bh = 90 + r() * 190; c.fillStyle = col; c.fillRect(bx, y + h - bh, bw, bh);
    if (zaman !== 'sabah') for (let wy = y + h - bh + 12; wy < y + h - 10; wy += 20) for (let wx = bx + 6; wx < bx + bw - 8; wx += 14) if (r() < (zaman === 'gece' ? .3 : .45)) { c.fillStyle = zaman === 'gece' ? 'rgba(255,214,120,.8)' : 'rgba(255,225,150,.55)'; c.fillRect(wx, wy, 6, 9); }
    bx += bw + 3 + r() * 6;
  }
}

function perde(c, x, y, w, h, yon, renk) {
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(renk, .84)); g.addColorStop(.5, shade(renk, 1.08)); g.addColorStop(1, shade(renk, .86));
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.bezierCurveTo(x + w * (yon > 0 ? 1.15 : .85), y + h * .5, x + w * (yon > 0 ? .8 : 1.2), y + h * .8, x + w * (yon > 0 ? .9 : 1.0), y + h); c.lineTo(x + (yon > 0 ? w * .1 : 0), y + h); c.bezierCurveTo(x - 6, y + h * .6, x + 6, y + h * .3, x, y); c.closePath();
  fillStroke(c, g, EW());
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + w * i / 4, y + 14); c.quadraticCurveTo(x + w * i / 4 + yon * 8, y + h * .55, x + w * i / 4 + yon * 2, y + h - 6); c.lineWidth = EW() * .6; c.strokeStyle = rgba('#000', .13); c.stroke(); }
}

function pencere(c, x, y, w, h, zaman, t, perdeRenk = '#b4603f') {
  c.fillStyle = '#6b4a32'; rr(c, x - 16, y - 16, w + 32, h + 32, 8); fillStroke(c, '#7a5638', EW());
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); gokyuzu(c, x, y, w, h, zaman, t);
  const cam = c.createLinearGradient(x, y, x + w, y + h); cam.addColorStop(0, 'rgba(255,255,255,.18)'); cam.addColorStop(.4, 'rgba(255,255,255,0)'); cam.addColorStop(.7, 'rgba(255,255,255,.1)'); cam.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cam; c.fillRect(x, y, w, h); c.restore();
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * .5); c.lineTo(x + w, y + h * .5); c.lineWidth = 9; c.strokeStyle = '#7a5638'; c.stroke(); c.lineWidth = 2; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.rect(x, y, w, h); c.lineWidth = EW() * 1.3; c.strokeStyle = OUT; c.stroke();
  c.fillStyle = '#5a3b27'; rr(c, x - 60, y - 40, w + 120, 14, 7); fillStroke(c, '#5a3b27', EW() * .8);
  perde(c, x - 56, y - 26, 90, h + 150, 1, perdeRenk); perde(c, x + w - 34, y - 26, 90, h + 150, -1, perdeRenk);
}

function cerceve(c, x, y, w, h, ic) {
  rr(c, x, y, w, h, 5); fillStroke(c, '#6a4529', EW() * 1.2); rr(c, x + 10, y + 10, w - 20, h - 20, 2); fillStroke(c, '#efe5cf', EW() * .8);
  c.save(); c.beginPath(); c.rect(x + 10, y + 10, w - 20, h - 20); c.clip(); ic(c, x + 10, y + 10, w - 20, h - 20); c.restore();
}
function aileFoto(c, x, y, w, h) {                           // üç kişi: baba, anne, Defne
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#a9bccb'); g.addColorStop(1, '#dbe2d0'); c.fillStyle = g; c.fillRect(x, y, w, h);
  ell(c, x + w * .5, y + h * .98, w * .7, h * .12); c.fillStyle = '#9db88f'; c.fill();
  const fig = (fx, fh, kiyaf, sac, tip) => {
    const by = y + h * .6, cy = by - fh * .5, rx = fh * .12, ry = fh * .14, ln = 1.3;
    rr(c, fx - fh * .21, by - fh * .31, fh * .42, fh * .62, fh * .08); fillStroke(c, kiyaf, ln);
    if (tip === 'genc') for (const sd of [-1, 1]) { ell(c, fx + sd * rx * 1.05, cy + ry * 1.2, rx * .3, ry * 1.5); fillStroke(c, sac, ln); }
    ell(c, fx, cy, rx, ry); fillStroke(c, '#e0b08a', ln);
    if (tip === 'anne') { c.fillStyle = sac; c.beginPath(); c.ellipse(fx, cy - ry * .1, rx * 1.12, ry * 1.0, 0, Math.PI * 1.0, Math.PI * 2); c.closePath(); c.fill(); c.lineWidth = ln; c.strokeStyle = OUT; c.stroke(); for (const sd of [-1, 1]) { ell(c, fx + sd * rx * 1.02, cy + ry * .55, rx * .26, ry * .85); fillStroke(c, sac, ln); } }
    else { c.fillStyle = sac; c.beginPath(); c.ellipse(fx, cy - ry * .15, rx * 1.04, ry * .95, 0, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.lineWidth = ln; c.strokeStyle = OUT; c.stroke(); }
    for (const sd of [-1, 1]) { ell(c, fx + sd * rx * .4, cy + ry * .05, rx * .1, rx * .12); c.fillStyle = '#2b1d17'; c.fill(); }
    c.beginPath(); c.arc(fx, cy + ry * .22, rx * .42, Math.PI * .15, Math.PI * .85); c.lineWidth = ln; c.strokeStyle = '#9d4a42'; c.lineCap = 'round'; c.stroke();
    if (tip === 'baba') { c.beginPath(); c.moveTo(fx - rx * .5, cy + ry * .2); c.quadraticCurveTo(fx, cy + ry * .08, fx + rx * .5, cy + ry * .2); c.lineWidth = ln * 2.2; c.strokeStyle = '#2b2420'; c.stroke(); }
  };
  fig(x + w * .27, h * .78, '#8d4b3c', '#2b2420', 'baba'); fig(x + w * .56, h * .72, '#8f3b3b', '#3a2216', 'anne'); fig(x + w * .8, h * .66, '#4f8f8c', '#26191a', 'genc');
}
function portre(c, x, y, w, h) {                             // Dayı: bıyıklı orta yaşlı adam, köşede siyah kurdele
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d8d2c2'); g.addColorStop(1, '#c4bda9'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const cx = x + w / 2, cy = y + h * .42; rr(c, cx - w * .36, y + h * .62, w * .72, h * .5, w * .1); fillStroke(c, '#59606c', 1.3);
  ell(c, cx, cy, w * .22, h * .19); fillStroke(c, '#d5a584', 1.3); c.fillStyle = '#3a312d'; c.beginPath(); c.ellipse(cx, cy - h * .04, w * .23, h * .17, 0, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
  for (const sd of [-1, 1]) { ell(c, cx + sd * w * .08, cy - h * .01, 3.2, 3.6); c.fillStyle = '#2b1d17'; c.fill(); c.beginPath(); c.moveTo(cx + sd * w * .13, cy - h * .05); c.lineTo(cx + sd * w * .04, cy - h * .045); c.lineWidth = 2.4; c.strokeStyle = '#2b2420'; c.stroke(); }
  c.beginPath(); c.moveTo(cx - w * .12, cy + h * .075); c.quadraticCurveTo(cx - w * .05, cy + h * .045, cx, cy + h * .06); c.quadraticCurveTo(cx + w * .05, cy + h * .045, cx + w * .12, cy + h * .075); c.quadraticCurveTo(cx, cy + h * .09, cx - w * .12, cy + h * .075); c.fillStyle = '#2b2420'; c.fill();
  c.beginPath(); c.arc(cx, cy + h * .105, w * .06, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 2.4; c.strokeStyle = '#8a4a40'; c.lineCap = 'round'; c.stroke();
  poly(c, [[x, y], [x + w * .3, y], [x, y + w * .3]]); c.fillStyle = '#17171a'; c.fill();
}
function ciftFoto(c, x, y, w, h, catlak) {                    // Selma teyze ve eşi; çatlak ilerler
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d9c4c0'); g.addColorStop(1, '#efe3d6'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const kafa = (fx, fy, col, sac) => { rr(c, fx - w * .17, fy + h * .15, w * .34, h * .4, 5); fillStroke(c, col, 1); ell(c, fx, fy, w * .13, h * .11); fillStroke(c, '#dfae8c', 1); c.fillStyle = sac; c.beginPath(); c.ellipse(fx, fy - h * .02, w * .14, h * .1, 0, Math.PI, 0); c.fill(); };
  kafa(x + w * .32, y + h * .36, '#2f3b4f', '#3a2c26'); kafa(x + w * .68, y + h * .38, '#b84a4a', '#6a3a28');
  if (catlak > .01) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.beginPath(); const pts = [[.5, 0], [.46, .18], [.53, .34], [.47, .52], [.54, .7], [.49, .86], [.5, 1]]; const n = Math.max(1, Math.round(pts.length * catlak)); for (let i = 0; i < n; i++) { const p = pts[i]; i ? c.lineTo(x + p[0] * w, y + p[1] * h) : c.moveTo(x + p[0] * w, y + p[1] * h); } c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(40,20,20,.7)'; c.stroke(); c.restore(); }
}
function peyzaj(c, x, y, w, h) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c9d9d4'); g.addColorStop(1, '#e9e1c8'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#7f9a8a'; poly(c, [[x, y + h], [x + w * .3, y + h * .35], [x + w * .55, y + h * .7], [x + w * .8, y + h * .25], [x + w, y + h * .6], [x + w, y + h]]); c.fill();
}
function saat(c, x, y, r, h, m, zaman, sn) {
  ell(c, x, y, r, r); fillStroke(c, '#efe6d2', EW() * 1.4); ell(c, x, y, r * .86, r * .86); c.lineWidth = EW() * .8; c.strokeStyle = OUT; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.sin(a) * r * .72, y - Math.cos(a) * r * .72); c.lineTo(x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8); c.lineWidth = EW(); c.strokeStyle = OUT; c.stroke(); }
  const ah = ((h % 12) + m / 60) / 12 * Math.PI * 2, am = m / 60 * Math.PI * 2;
  c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ah) * r * .45, y - Math.cos(ah) * r * .45); c.lineWidth = EW() * 2.2; c.strokeStyle = OUT; c.stroke();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(am) * r * .68, y - Math.cos(am) * r * .68); c.lineWidth = EW() * 1.5; c.stroke();
  if (sn !== undefined) { const as = sn / 60 * Math.PI * 2; c.beginPath(); c.moveTo(x - Math.sin(as) * r * .14, y + Math.cos(as) * r * .14); c.lineTo(x + Math.sin(as) * r * .76, y - Math.cos(as) * r * .76); c.lineWidth = EW() * .7; c.strokeStyle = '#b3382c'; c.stroke(); ell(c, x, y, 4, 4); c.fillStyle = '#b3382c'; c.fill(); }
}

function sarkitLamba(c, x, acik, t) {
  c.beginPath(); c.moveTo(x, -40); c.lineTo(x, 400); c.lineWidth = 5; c.strokeStyle = '#2f2420'; c.stroke();
  c.beginPath(); c.moveTo(x - 38, 410); c.lineTo(x + 38, 410); c.lineTo(x + 150, 520); c.lineTo(x - 150, 520); c.closePath();
  const g = c.createLinearGradient(x - 150, 0, x + 150, 0); g.addColorStop(0, '#9c5b2e'); g.addColorStop(.5, '#d58a45'); g.addColorStop(1, '#8e5028'); fillStroke(c, g, EW() * 1.2);
  if (acik) { ell(c, x, 522, 130, 18); c.fillStyle = '#ffe9b0'; c.fill(); }
}

// tabak: x,y merkez; kucuk: çocuk tabağı (ördek desenli)
function tabak(c, x, y, rx, ry, yemek, kucuk) {
  ell(c, x + 6, y + ry * .55, rx * 1.02, ry * 1.0); c.fillStyle = 'rgba(40,20,10,.22)'; c.fill();
  ell(c, x, y, rx, ry); fillStroke(c, '#f8f3e8', EW() * 1.1);
  ell(c, x, y + ry * .06, rx * .72, ry * .7); fillStroke(c, '#ebe4d3', EW() * .6);
  if (kucuk) {                                                // ördek motifi
    ell(c, x - rx * .62, y - ry * .05, rx * .1, ry * .3); c.fillStyle = '#f2c94a'; c.fill();
    ell(c, x - rx * .76, y - ry * .02, rx * .05, ry * .12); c.fillStyle = '#e8873c'; c.fill();
  }
  if (yemek > .02) {
    const f = yemek, mx = x + (kucuk ? 4 : -rx * .08), mrx = rx * .48 * (.35 + .65 * f), mry = ry * .55 * (.35 + .65 * f);
    ell(c, mx, y + ry * .02, mrx, mry); fillStroke(c, '#9f4426', EW() * .8);
    const r = rng(Math.round(x)); for (let i = 0; i < Math.round(9 * f); i++) { ell(c, mx + (r() - .5) * mrx * 1.5, y + (r() - .5) * mry * 1.1, 5, 3, r()); c.fillStyle = '#e9d8b4'; c.fill(); }
    if (!kucuk) { ell(c, x + rx * .42, y + ry * .1, rx * .24 * (.4 + .6 * f), ry * .38 * (.4 + .6 * f)); fillStroke(c, '#fbf8ef', EW() * .7); }
  }
}
function buhar(c, x, y, t, guc, h = 150) {
  if (guc <= .02) return; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = t * .9 + i * 2.1, dx = (i - 1) * 22; c.beginPath();
    for (let k = 0; k <= 12; k++) { const u = k / 12, px = x + dx + Math.sin(ph + u * 5) * (8 + u * 12), py = y - u * h; k ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.lineWidth = 8 - i; c.strokeStyle = `rgba(255,255,255,${.22 * guc})`; c.stroke();
  }
  c.restore();
}
function catal(c, x, y, rot, s = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-4, 120); c.lineTo(4, 120); c.lineTo(6, 0); c.closePath(); fillStroke(c, '#cfd3d8', EW() * .8);
  rr(c, -13, -44, 26, 48, 8); fillStroke(c, '#dfe3e8', EW() * .8);
  for (const dx of [-10, -3.3, 3.3, 10]) { c.beginPath(); c.moveTo(dx, -42); c.lineTo(dx, -74); c.lineWidth = 4; c.strokeStyle = '#cfd3d8'; c.stroke(); }
  c.restore();
}


// fincan + tabak (yandan hafif üstten). x,y = tabağın merkezi; d: 'dolu' | 'bos' | 'ters' | 'telve'
function fincan(c, x, y, s, d, t, buharGuc, tabakYok, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  if (!tabakYok) {
    ell(c, 5, 9, 70, 17); c.fillStyle = 'rgba(40,20,10,.22)'; c.fill();
    ell(c, 0, 0, 66, 17); fillStroke(c, '#f6f1e6', EW() * 1.1); ell(c, 0, 1, 40, 9); fillStroke(c, '#e8dfcc', EW() * .6);
    c.lineWidth = EW() * .5; ell(c, 0, 0, 62, 15); c.strokeStyle = '#c9a24a'; c.stroke();
  }
  if (d === 'ters') {                                            // ters çevrilmiş: tabağın üzerinde baş aşağı
    c.beginPath(); c.moveTo(-34, -2); c.lineTo(-27, -50); c.lineTo(27, -50); c.lineTo(34, -2); c.closePath(); fillStroke(c, '#f9f4ea', EW() * 1.1);
    ell(c, 0, -2, 34, 8); fillStroke(c, '#f2ecdd', EW() * .8); ell(c, 0, -50, 27, 6); fillStroke(c, '#efe8d8', EW() * .8);
    c.beginPath(); c.moveTo(-30, -34); c.quadraticCurveTo(0, -27, 30, -34); c.lineWidth = EW() * .5; c.strokeStyle = '#c9a24a'; c.stroke();
  } else {
    c.beginPath(); c.arc(40, -30, 17, -Math.PI * .55, Math.PI * .6); c.lineWidth = 11; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = '#f6f1e6'; c.stroke();     // kulp
    c.beginPath(); c.moveTo(-32, -54); c.lineTo(-24, -2); c.quadraticCurveTo(0, 8, 24, -2); c.lineTo(32, -54); c.closePath(); fillStroke(c, '#f9f4ea', EW() * 1.1);
    const g = c.createLinearGradient(-32, 0, 32, 0); g.addColorStop(0, 'rgba(0,0,0,.10)'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.10)'); c.fillStyle = g; c.fill();
    c.beginPath(); c.moveTo(-29, -40); c.quadraticCurveTo(0, -33, 29, -40); c.lineWidth = EW() * .5; c.strokeStyle = '#c9a24a'; c.stroke();
    ell(c, 0, -54, 32, 7.5); fillStroke(c, '#fbf7ee', EW() * 1.0);
    if (d === 'dolu') { ell(c, 0, -53, 28, 6); c.fillStyle = '#3a2013'; c.fill(); ell(c, -8, -55, 10, 2); c.fillStyle = 'rgba(255,230,190,.35)'; c.fill(); }
    else if (d === 'telve') { ell(c, 0, -53, 28, 6); c.fillStyle = '#4a2c1b'; c.fill(); }
    else { ell(c, 0, -52, 28, 5.5); c.fillStyle = '#d9cdb4'; c.fill(); }
  }
  c.restore();
  if (d === 'dolu' && buharGuc > .02) buhar(c, x, y - 58 * s, t, buharGuc, 90 * s);
}
function cezve(c, x, y, s) {                                     // bakır cezve
  c.save(); c.translate(x, y); c.scale(s, s); ell(c, 4, 6, 40, 9); c.fillStyle = 'rgba(40,20,10,.2)'; c.fill();
  c.beginPath(); c.moveTo(-26, -58); c.lineTo(-38, 0); c.quadraticCurveTo(0, 12, 38, 0); c.lineTo(26, -58); c.closePath(); const g = c.createLinearGradient(-38, 0, 38, 0); g.addColorStop(0, '#9a5b2c'); g.addColorStop(.45, '#d68f4a'); g.addColorStop(1, '#8a4e25'); fillStroke(c, g, EW() * 1.1);
  ell(c, 0, -58, 26, 6); fillStroke(c, '#7a431f', EW() * .9); c.beginPath(); c.moveTo(26, -50); c.lineTo(60, -92); c.lineWidth = 10; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#4a3326'; c.stroke(); c.restore();
}
function lokumTabagi(c, x, y) {
  ell(c, x + 4, y + 8, 78, 17); c.fillStyle = 'rgba(40,20,10,.2)'; c.fill(); ell(c, x, y, 76, 17); fillStroke(c, '#f6f1e6', EW() * 1.0);
  for (let i = 0; i < 6; i++) { const px = x - 42 + (i % 3) * 38 + (i > 2 ? 14 : 0), py = y - 6 - (i > 2 ? 12 : 0); rr(c, px - 16, py - 12, 32, 22, 4); fillStroke(c, i % 2 ? '#e7a6ab' : '#f3e9d8', EW() * .7); rr(c, px - 16, py - 12, 32, 6, 3); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); }
}
function anahtarlik(c, x, y, o) {                                // mutfak duvarındaki anahtar panosu
  rr(c, x, y, 210, 96, 8); fillStroke(c, '#8d5c36', EW() * 1.2); rr(c, x + 8, y + 8, 194, 80, 5); c.lineWidth = EW() * .6; c.strokeStyle = rgba(OUT, .4); c.stroke();
  const ar = o.arabaAnahtar !== false;
  for (let i = 0; i < 4; i++) {
    const hx = x + 34 + i * 48; ell(c, hx, y + 24, 5, 5); fillStroke(c, '#d9c392', EW() * .6);
    if (i === 2) { if (ar) { c.beginPath(); c.arc(hx, y + 44, 10, 0, 7); c.lineWidth = 3; c.strokeStyle = '#c9ccd2'; c.stroke(); rr(c, hx - 11, y + 52, 22, 30, 8); fillStroke(c, '#1d1e23', EW() * .7); ell(c, hx, y + 62, 4, 4); c.fillStyle = '#c0392b'; c.fill(); }
      else { c.save(); c.globalAlpha = .35; ell(c, hx, y + 60, 12, 20); c.fillStyle = '#5a3b27'; c.fill(); c.restore(); } continue; }
    c.beginPath(); c.arc(hx, y + 40, 9, 0, 7); c.lineWidth = 3; c.strokeStyle = '#c9ccd2'; c.stroke(); c.beginPath(); c.moveTo(hx, y + 49); c.lineTo(hx, y + 80); c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3; c.strokeStyle = ['#d8b45a', '#c0c4cc', '', '#d8b45a'][i] || '#c0c4cc'; c.stroke();
  }
}

// ================= YEMEK ODASI =================
// o: {zaman, lamba, sandalye4 (0..1 geri çekilme), tabak:[f0,f1,f2,f3] (null = yok), cat:{x,y,rot}|null, telefon, buhar:[..], saat:[h,m]}
const KOLTUK_X = [190, 430, 670, 910];
const MEKAN = {};
MEKAN.yemek = {
  far(c, t, o) {
    const z = o.zaman || 'aksam';
    desenli(c, 'duvar1', '#efdcb4', '#d9bf84', 'yaprak', 0, 0, W, 1000);
    const wg = c.createLinearGradient(0, 0, 0, 1000); wg.addColorStop(0, rgba('#000', .1)); wg.addColorStop(.3, rgba('#000', 0)); wg.addColorStop(1, rgba('#000', .06)); c.fillStyle = wg; c.fillRect(0, 0, W, 1000);
    c.fillStyle = '#8aa38c'; c.fillRect(0, 990, W, 180); c.fillStyle = '#76907a'; c.fillRect(0, 990, W, 14);    // lambri
    for (let x = 30; x < W; x += 150) { rr(c, x, 1030, 110, 110, 6); c.lineWidth = EW() * .8; c.strokeStyle = rgba(OUT, .55); c.stroke(); }
    c.beginPath(); c.moveTo(0, 990); c.lineTo(W, 990); c.lineWidth = EW(); c.strokeStyle = OUT; c.stroke();
    c.fillStyle = '#6d4a31'; c.fillRect(0, 1160, W, 20); c.beginPath(); c.moveTo(0, 1160); c.lineTo(W, 1160); c.stroke();
    // zemin
    const zg = c.createLinearGradient(0, 1180, 0, H); zg.addColorStop(0, '#a9703f'); zg.addColorStop(1, '#7a4a28'); c.fillStyle = zg; c.fillRect(0, 1180, W, H - 1180);
    c.lineWidth = EW() * .7; c.strokeStyle = rgba(OUT, .35);
    for (let i = -8; i <= 18; i++) { c.beginPath(); c.moveTo(540 + (i - 5) * 70, 1180); c.lineTo(540 + (i - 5) * 220, H); c.stroke(); }
    for (let y = 1240; y < H; y += 62 + (y - 1240) * .12) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#7d3a2e'; poly(c, [[110, 1420], [970, 1420], [1100, 1880], [-20, 1880]]); fillStroke(c, '#7d3a2e', EW());
    c.lineWidth = EW() * 2; c.strokeStyle = '#d6b27a'; poly(c, [[150, 1450], [930, 1450], [1050, 1840], [30, 1840]]); c.stroke();
    // duvar süsleri
    pencere(c, 640, 190, 360, 520, z, t, '#b4603f');
    cerceve(c, 70, 250, 220, 270, (cc, a, b, w, h) => aileFoto(cc, a, b, w, h));
    cerceve(c, 330, 170, 170, 130, (cc, a, b, w, h) => peyzaj(cc, a, b, w, h));
    cerceve(c, 120, 560, 140, 190, (cc, a, b, w, h) => portre(cc, a, b, w, h));
    const sa = o.saat || [9, 40]; saat(c, 420, 640, 62, sa[0], sa[1], z, o.saniye);
    // büfe
    rr(c, -30, 840, 400, 330, 10); fillStroke(c, '#8d5c36', EW() * 1.2);
    rr(c, 10, 880, 150, 270, 6); fillStroke(c, '#a06a3f', EW()); rr(c, 180, 880, 150, 270, 6); fillStroke(c, '#a06a3f', EW());
    for (const hx of [140, 200]) { ell(c, hx, 1010, 7, 7); fillStroke(c, '#d9b36b', EW() * .7); }
    c.fillStyle = '#a06a3f'; rr(c, -30, 826, 400, 24, 6); fillStroke(c, '#a06a3f', EW());
    cerceve(c, 152, 738, 70, 90, (cc, a, b, w, h) => ciftFoto(cc, a, b, w, h, o.catlak || 0));
    ell(c, 250, 800, 36, 8); c.fillStyle = 'rgba(0,0,0,.15)'; c.fill(); rr(c, 224, 740, 52, 60, 14); fillStroke(c, '#d9a76a', EW()); c.fillStyle = '#4f7a58'; for (const a of [-30, 0, 28]) { c.save(); c.translate(250 + a * .5, 744); c.rotate(a * Math.PI / 180); ell(c, 0, -26, 8, 30); c.fill(); c.restore(); }
    for (let i = 0; i < 4; i++) { rr(c, 60 + i * 22, 760, 18, 64, 3); fillStroke(c, ['#b45a4a', '#5f7fa0', '#d6a23b', '#6e9a7a'][i], EW() * .8); }
    sarkitLamba(c, 540, o.lamba !== false, t);
    // sandalyeler (sırt kısımları)
    for (let i = 0; i < 3; i++) {
      const x = KOLTUK_X[i]; rr(c, x - 98, 1085, 196, 230, 12); fillStroke(c, '#7a4b2d', EW() * 1.2);
      rr(c, x - 98, 1085, 196, 34, 12); fillStroke(c, '#8d5a36', EW());
      for (let k = -2; k <= 2; k++) { rr(c, x + k * 36 - 11, 1132, 22, 170, 6); fillStroke(c, '#8a5833', EW() * .8); }
    }
    ell(c, 936, 1180, 54, 12); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill();                   // sağda saksı bitkisi
    rr(c, 896, 1070, 80, 106, 12); fillStroke(c, '#b5654a', EW() * 1.1); rr(c, 890, 1062, 92, 22, 8); fillStroke(c, '#c8765a', EW());
    c.fillStyle = '#4f7a58'; for (const [a, hh] of [[-34, 190], [-12, 230], [10, 210], [32, 170], [0, 150]]) { c.save(); c.translate(936 + a * .6, 1066); c.rotate(a * Math.PI / 180); ell(c, 0, -hh * .5, 22, hh * .55); fillStroke(c, '#4f7a58', EW() * .8); c.restore(); }
    if (o.telefon) { rr(c, 108, 788, 54, 40, 4); fillStroke(c, '#2c2f36', EW() * .9); }
  },
  mid(c, t, o) {                                              // masa üstü + tabaklar
    const gg = c.createLinearGradient(0, 1290, 0, 1430); gg.addColorStop(0, '#fbf5e6'); gg.addColorStop(1, '#e9dfc7');
    poly(c, [[40, 1290], [1040, 1290], [1075, 1430], [5, 1430]]); fillStroke(c, gg, EW() * 1.2);
    c.beginPath(); c.moveTo(40, 1300); c.lineTo(1040, 1300); c.lineWidth = EW() * .6; c.strokeStyle = rgba('#000', .1); c.stroke();
    lokumTabagi(c, 558, 1322); cezve(c, 318, 1332, .85);
    const fc = o.fincan || ['dolu', 'dolu', 'dolu'];
    for (let i = 0; i < 3; i++) if (fc[i]) fincan(c, KOLTUK_X[i], 1352, 1, fc[i], t, 0);
  },
  near(c, t, o) {
    // örtünün ön yüzü
    const g = c.createLinearGradient(0, 1430, 0, 1780); g.addColorStop(0, '#f6efe0'); g.addColorStop(1, '#e3d8bf');
    c.beginPath(); c.moveTo(5, 1430); c.lineTo(1075, 1430); c.lineTo(1075, 1740);
    for (let i = 0; i <= 12; i++) { const x = 1075 - i * (1070 / 12); c.quadraticCurveTo(x - 45, 1790 + (i % 2) * 6, x - 89.2, 1742); }
    c.lineTo(5, 1430); c.closePath(); fillStroke(c, g, EW() * 1.2);
    c.lineWidth = EW() * .7; c.strokeStyle = rgba('#000', .1); for (let x = 80; x < 1075; x += 100) { c.beginPath(); c.moveTo(x, 1440); c.quadraticCurveTo(x + 12, 1600, x - 6, 1750); c.stroke(); }
    c.beginPath(); c.moveTo(5, 1700); c.lineTo(1075, 1700); c.lineWidth = EW() * 2.2; c.strokeStyle = rgba('#c98a82', .7); c.stroke();
    const sh = c.createLinearGradient(0, 1430, 0, 1480); sh.addColorStop(0, 'rgba(0,0,0,.18)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(5, 1430, 1070, 50);
    const fc = o.fincan || ['dolu', 'dolu', 'dolu'], bg = o.buharGuc === undefined ? .5 : o.buharGuc;
    for (let i = 0; i < 3; i++) if (fc[i] === 'dolu' && bg > .02) buhar(c, KOLTUK_X[i], 1300, t + i * 1.7, bg, 100);
  }
};

// ================= MUTFAK =================
// o: {zaman, su (0..1), tabak:[..] (tezgâhta kuru tabaklar), buharTencere}
MEKAN.mutfak = {
  far(c, t, o) {
    const z = o.zaman || 'aksam';
    desenli(c, 'duvar2', '#f1e1ac', '#e3cb86', 'nokta', 0, 0, W, 1000, .5);
    // fayans
    c.fillStyle = '#f5efe0'; c.fillRect(0, 700, W, 580);
    c.lineWidth = EW() * .7; c.strokeStyle = rgba('#8aa38c', .75);
    for (let y = 700; y <= 1280; y += 58) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let r = 0; r < 10; r++) for (let x = (r % 2) * 58; x < W; x += 116) { c.beginPath(); c.moveTo(x, 700 + r * 58); c.lineTo(x, 758 + r * 58); c.stroke(); }
    c.beginPath(); c.moveTo(0, 700); c.lineTo(W, 700); c.lineWidth = EW() * 1.4; c.strokeStyle = OUT; c.stroke();
    // zemin (dama)
    c.fillStyle = '#d9c7a1'; c.fillRect(0, 1280, W, H - 1280);
    for (let r = 0; r < 12; r++) for (let q = -6; q < 14; q++) if ((r + q) % 2) { const y0 = 1280 + r * r * 4 + r * 40, y1 = 1280 + (r + 1) * (r + 1) * 4 + (r + 1) * 40; c.fillStyle = '#b86f4e'; poly(c, [[540 + (q - 4) * (60 + r * 30), y0], [540 + (q - 3) * (60 + r * 30), y0], [540 + (q - 3) * (60 + (r + 1) * 30), y1], [540 + (q - 4) * (60 + (r + 1) * 30), y1]]); c.fill(); }
    // üst dolaplar
    for (let i = 0; i < 2; i++) { rr(c, 10 + i * 190, 110, 180, 480, 10); fillStroke(c, '#b98a58', EW() * 1.3); rr(c, 28 + i * 190, 130, 144, 440, 6); c.lineWidth = EW() * .8; c.strokeStyle = rgba(OUT, .5); c.stroke(); rr(c, 150 + i * 190 - 56 * (1 - i) + 0, 520, 10, 40, 5); fillStroke(c, '#e0c27d', EW() * .7); }
    pencere(c, 460, 190, 300, 380, z, t, '#e0c08a');
    anahtarlik(c, 522, 590, o);                                       // anahtar panosu
    // buzdolabı
    rr(c, 820, 90, 300, 1100, 26); fillStroke(c, '#f1ece0', EW() * 1.4); c.beginPath(); c.moveTo(820, 520); c.lineTo(1120, 520); c.lineWidth = EW() * 1.2; c.strokeStyle = OUT; c.stroke();
    rr(c, 846, 380, 14, 110, 7); fillStroke(c, '#b9bcc2', EW() * .8); rr(c, 846, 560, 14, 150, 7); fillStroke(c, '#b9bcc2', EW() * .8);
    const rf = c.createLinearGradient(820, 0, 1120, 0); rf.addColorStop(0, 'rgba(0,0,0,.10)'); rf.addColorStop(.3, 'rgba(0,0,0,0)'); rf.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = rf; c.fillRect(820, 90, 300, 1100);
    cerceve(c, 892, 250, 130, 160, (cc, a, b, w, h) => aileFoto(cc, a, b, w, h));
    for (const [mx, my, col] of [[880, 450, '#d65a4a'], [1060, 300, '#4f86c6'], [1070, 440, '#e8c24a']]) { ell(c, mx, my, 16, 16); fillStroke(c, col, EW() * .7); }
    // tavan lambası
    c.beginPath(); c.moveTo(330, -40); c.lineTo(330, 300); c.lineWidth = 5; c.strokeStyle = '#2f2420'; c.stroke(); c.beginPath(); c.ellipse(330, 330, 80, 62, 0, Math.PI, 0); c.lineTo(250, 330); c.closePath(); fillStroke(c, '#f0e8d4', EW() * 1.2); ell(c, 330, 332, 78, 12); c.fillStyle = '#fff1c4'; c.fill();
  },
  mid(c, t, o) {
    // tezgâh üstü
    const g = c.createLinearGradient(0, 1285, 0, 1400); g.addColorStop(0, '#d9c8a8'); g.addColorStop(1, '#bfaa86');
    poly(c, [[-20, 1285], [830, 1285], [852, 1400], [-40, 1400]]); fillStroke(c, g, EW() * 1.2);
    // eşyalar: çaydanlık, ekmek
    rr(c, 40, 1218, 120, 74, 24); fillStroke(c, '#c24f43', EW() * 1); c.beginPath(); c.arc(100, 1218, 20, Math.PI, 0); fillStroke(c, '#c24f43', EW()); rr(c, 150, 1236, 38, 12, 6); fillStroke(c, '#c24f43', EW() * .8);
    ell(c, 250, 1296, 76, 16); fillStroke(c, '#b88a52', EW() * .9); rr(c, 190, 1258, 120, 40, 18); fillStroke(c, '#d9a35a', EW() * .9);
    // lavabo
    poly(c, [[500, 1298], [850, 1298], [830, 1384], [520, 1384]]); fillStroke(c, '#9aa3ad', EW() * 1.1); poly(c, [[524, 1308], [826, 1308], [812, 1376], [536, 1376]]); fillStroke(c, '#7d8791', EW() * .8);
    // musluk (duvardan çıkan kuğu boyunlu)
    c.beginPath(); c.moveTo(690, 1290); c.lineTo(690, 1196); c.quadraticCurveTo(690, 1150, 726, 1150); c.quadraticCurveTo(762, 1150, 762, 1196); c.lineWidth = 16; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#cfd5dc'; c.stroke();
    rr(c, 672, 1272, 36, 26, 6); fillStroke(c, '#cfd5dc', EW() * .9);
    const su = o.su || 0;
    if (su > .02) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(762 + i * 2 - 2, 1202); c.lineTo(762 + Math.sin(t * 20 + i) * 2, 1330); c.lineWidth = 4; c.strokeStyle = `rgba(190,225,255,${.7 * su})`; c.stroke(); } ell(c, 762, 1336, 18 + Math.sin(t * 18) * 3, 5); c.fillStyle = `rgba(200,230,255,${.6 * su})`; c.fill(); c.restore(); }
    // kurutma rafı: kuru tabaklar + (varsa) ters çevrilmiş fincan
    rr(c, 330, 1282, 150, 14, 4); fillStroke(c, '#6b6f78', EW() * .9); for (const px of [350, 375]) { ell(c, px, 1250, 7, 30); fillStroke(c, '#f2ede2', EW() * .8); }
    if (o.fincanRaf) fincan(c, 432, 1286, .52, 'ters', t);
    if (o.fincanTezgah) fincan(c, 300, 1294, .8, 'telve', t);
  },
  near(c, t, o) {
    const g = c.createLinearGradient(0, 1400, 0, H); g.addColorStop(0, '#b0794a'); g.addColorStop(1, '#8c5a35');
    poly(c, [[-40, 1400], [852, 1400], [880, H], [-60, H]]); fillStroke(c, g, EW() * 1.3);
    for (let i = 0; i < 4; i++) { const x = -20 + i * 232; rr(c, x, 1440, 214, 420, 8); fillStroke(c, '#c08a58', EW() * 1.1); rr(c, x + 18, 1462, 178, 376, 4); c.lineWidth = EW() * .7; c.strokeStyle = rgba(OUT, .45); c.stroke(); ell(c, x + 164, 1480, 9, 9); fillStroke(c, '#e5c47e', EW() * .7); }
    const sh = c.createLinearGradient(0, 1400, 0, 1450); sh.addColorStop(0, 'rgba(0,0,0,.22)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(-40, 1400, 900, 50);
  }
};

// ================= ELA'NIN ODASI =================
// o: {zaman:'gece', kapi (0..1 açıklık), lambaAcik, tavanIsigi, saat:'03:12'}
function koleksiyon(c, x, y, w, h) {                           // Defne'nin duvarı: küçük fotoğraf ve kartpostal kolajı
  c.fillStyle = '#efe6d2'; c.fillRect(x, y, w, h); const r = rng(8), cols = ['#a9bccb', '#d9b9a0', '#b7c9a8', '#e0c88a', '#c4b0cf', '#9fb8b4'];
  for (let i = 0; i < 6; i++) { c.save(); c.translate(x + 30 + (i % 3) * (w - 50) / 3 + 40, y + 36 + Math.floor(i / 3) * h * .46 + 24); c.rotate((r() - .5) * .22); rr(c, -42, -30, 84, 62, 3); fillStroke(c, '#fbf7ee', 1.6); c.fillStyle = cols[i]; c.fillRect(-35, -24, 70, 44); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-8, -6, 11, 0, 7); c.fill(); c.restore(); }
}
function crayonCizim(c, x, y, w, h, t) {
  c.fillStyle = '#fbf6e8'; c.fillRect(x, y, w, h); c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (pts, col, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(x + p[0] * w, y + p[1] * h) : c.moveTo(x + p[0] * w, y + p[1] * h)); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
  c.fillStyle = '#7bb35a'; c.fillRect(x, y + h * .84, w, h * .03);
  L([[.04, .84], [.04, .5], [.17, .36], [.3, .5], [.3, .84], [.04, .84]], '#c4553e', 4); L([[.1, .84], [.1, .66], [.18, .66], [.18, .84]], '#c4553e', 3);
  ell(c, x + w * .85, y + h * .16, w * .06, w * .06); c.lineWidth = 3; c.strokeStyle = '#f0b429'; c.stroke();
  const kisi = (fx, fh, col, saç) => { ell(c, x + fx * w, y + h * (.84 - fh), w * .035, w * .035); c.lineWidth = 3; c.strokeStyle = saç; c.stroke(); L([[fx, .84 - fh + .05], [fx, .84 - fh * .45]], col, 3); L([[fx - .045, .84 - fh * .85], [fx + .045, .84 - fh * .85]], col, 3); L([[fx, .84 - fh * .45], [fx - .03, .84]], col, 3); L([[fx, .84 - fh * .45], [fx + .03, .84]], col, 3); };
  kisi(.42, .38, '#4f86c6', '#3b2a22'); kisi(.56, .35, '#e0a52c', '#7a4a33'); kisi(.69, .24, '#6aa05f', '#222');
  kisi(.80, .15, '#4a4a50', '#4a4a50');                         // dördüncü, küçük, koyu kurşun kalemle
}
MEKAN.oda = {
  far(c, t, o) {
    const z = o.zaman || 'gece';
    const wg = c.createLinearGradient(0, 0, 0, 1250); wg.addColorStop(0, '#9aa5cf'); wg.addColorStop(1, '#b8c0dd'); c.fillStyle = wg; c.fillRect(0, 0, W, 1250);
    c.fillStyle = '#8d6a49'; c.fillRect(0, 1200, W, H - 1200); c.fillStyle = '#6d4a30'; c.fillRect(0, 1190, W, 16); c.lineWidth = EW() * .7; c.strokeStyle = rgba(OUT, .35);
    for (let i = -6; i < 16; i++) { c.beginPath(); c.moveTo(540 + (i - 5) * 90, 1206); c.lineTo(540 + (i - 5) * 300, H); c.stroke(); }
    pencere(c, 60, 230, 280, 400, 'gece', t, '#d3c6e0');
    cerceve(c, 400, 240, 300, 230, (cc, a, b, w, h) => koleksiyon(cc, a, b, w, h));
    // raf + oyuncak ayı
    rr(c, 400, 560, 300, 18, 5); fillStroke(c, '#8d5c36', EW() * 1.1);
    rr(c, 470, 500, 50, 60, 10); fillStroke(c, '#c8765a', EW()); c.fillStyle = '#4f7a58'; for (const [aa, hh] of [[-26, 70], [0, 90], [24, 64]]) { c.save(); c.translate(495 + aa * .5, 504); c.rotate(aa * Math.PI / 180); ell(c, 0, -hh * .5, 12, hh * .52); fillStroke(c, '#4f7a58', EW() * .7); c.restore(); }
    for (let i = 0; i < 3; i++) { rr(c, 590 + i * 30, 520, 26, 40, 3); fillStroke(c, ['#d0705a', '#5f87a8', '#e0b44a'][i], EW() * .8); }
    // kapı (sağ): aralık ve koridor ışığı
    const ka = o.kapi === undefined ? 1 : o.kapi;
    rr(c, 780, 300, 320, 900, 6); fillStroke(c, '#7a5a42', EW() * 1.3);
    c.fillStyle = '#2a2230'; c.fillRect(800, 320, 280, 880);
    if (ka > .02) { const g = c.createLinearGradient(800, 0, 1080, 0); g.addColorStop(0, `rgba(255,210,140,${.95 * ka})`); g.addColorStop(1, `rgba(255,190,110,${.5 * ka})`); c.fillStyle = g; c.fillRect(800, 320, 280, 880); }
    // kapı kanadı (içe doğru açık, yan görünüm)
    const kw = lerp(250, 60, ka); poly(c, [[800, 320], [800 + kw, 340 - 20 * ka], [800 + kw, 1190 + 20 * ka], [800, 1200]]); fillStroke(c, '#98745a', EW() * 1.2);
    rr(c, 740, 820, 22, 36, 4); fillStroke(c, '#efe6d2', EW() * .9); c.fillStyle = OUT; c.fillRect(746, 830, 10, 8);   // ışık anahtarı
    // karyola başlığı
    c.beginPath(); c.moveTo(130, 1290); c.lineTo(130, 830); c.quadraticCurveTo(540, 700, 950, 830); c.lineTo(950, 1290); c.closePath(); fillStroke(c, '#9a6b43', EW() * 1.4);
    c.beginPath(); c.moveTo(160, 1290); c.lineTo(160, 850); c.quadraticCurveTo(540, 730, 920, 850); c.lineTo(920, 1290); c.lineWidth = EW(); c.strokeStyle = rgba(OUT, .4); c.stroke();
    // yastıklar
    for (const [px, pw] of [[330, 330], [750, 330]]) { rr(c, px - pw / 2, 1010, pw, 190, 60); fillStroke(c, '#f6f1e6', EW() * 1.1); }
    // komodin + abajur + dijital saat
    rr(c, 960, 1110, 200, 300, 10); fillStroke(c, '#8f5f3a', EW() * 1.2); rr(c, 980, 1180, 160, 8, 3); c.fillStyle = rgba(OUT, .5); c.fill();
    c.beginPath(); c.moveTo(1030, 1110); c.lineTo(1080, 1110); c.lineTo(1100, 1040); c.lineTo(1010, 1040); c.closePath(); fillStroke(c, '#e8b866', EW() * 1.1);
    if (o.lambaAcik !== false) { const lg = c.createRadialGradient(1055, 1060, 10, 1055, 1060, 360); lg.addColorStop(0, 'rgba(255,200,110,.38)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = lg; c.fillRect(600, 700, 480, 700); }
    rr(c, 978, 1066, 62, 38, 5); fillStroke(c, '#26272c', EW() * .9); c.font = '700 22px "JetBrains Mono", monospace'; c.fillStyle = '#ff4a3b'; c.shadowColor = '#ff4a3b'; c.shadowBlur = 8; c.fillText(o.saat || '21:30', 985, 1093); c.shadowBlur = 0;
  },
  mid(c, t, o) { },
  near(c, t, o) {                                              // battaniye
    const sq = ['#6fa3a8', '#e0a93e', '#d9735a', '#f1e4c8', '#8b78b0'];
    c.save(); c.beginPath(); c.moveTo(-20, 1300); c.quadraticCurveTo(200, 1262, 540, 1282); c.quadraticCurveTo(880, 1262, 1100, 1300); c.lineTo(1100, H); c.lineTo(-20, H); c.closePath(); c.clip();
    c.fillStyle = '#e7d9b8'; c.fillRect(-20, 1240, 1140, 700);
    for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) { c.fillStyle = sq[(r * 3 + q * 2) % 5]; c.fillRect(q * 150 - 30, 1250 + r * 95, 150, 95); c.lineWidth = EW() * .6; c.strokeStyle = rgba('#fff', .55); c.setLineDash([8, 7]); c.strokeRect(q * 150 - 24, 1256 + r * 95, 138, 83); c.setLineDash([]); }
    const sh = c.createLinearGradient(0, 1260, 0, 1420); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(-20, 1260, 1140, 160);
    c.restore();
    c.beginPath(); c.moveTo(-20, 1300); c.quadraticCurveTo(200, 1262, 540, 1282); c.quadraticCurveTo(880, 1262, 1100, 1300); c.lineWidth = EW() * 1.4; c.strokeStyle = OUT; c.stroke();
    rr(c, 100, 1400, 60, 520, 8); fillStroke(c, '#8d5c36', EW() * 1.2); rr(c, 920, 1400, 60, 520, 8); fillStroke(c, '#8d5c36', EW() * 1.2);
  }
};
