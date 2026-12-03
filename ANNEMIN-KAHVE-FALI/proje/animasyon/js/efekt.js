// Efektler: renk derecelendirme, ışık huzmeleri, toz, altyazı, filigran, telefon ekranı, mum boya finali.

function carp(c, renk, a) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = mixc('#ffffff', renk, a); c.fillRect(0, 0, W, H); c.restore(); }
function isik(c, g) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(-1200, -1200, W + 2400, H + 2400); c.restore(); }
function huzme(c, pts, a0, a1, renk) {
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]); g.addColorStop(0, rgba(renk, a0)); g.addColorStop(1, rgba(renk, a1));
  poly(c, pts); c.fillStyle = g; c.fill(); c.restore();
}
function parilti(c, x, y, r, renk, a) { const g = c.createRadialGradient(x, y, r * .05, x, y, r); g.addColorStop(0, rgba(renk, a)); g.addColorStop(1, rgba(renk, 0)); isik(c, g); }

// dünya uzayında ışık (kamera dönüşümü açıkken)
function isikDunya(c, ad, t, o) {
  if (ad === 'aksam' || ad === 'yemekGece') {
    if (o.lamba !== false) parilti(c, 540, 700, 760, '#ffc982', ad === 'aksam' ? .26 : .34);
    if (ad === 'aksam') huzme(c, [[640, 190], [1000, 190], [1180, 1400], [260, 1400]], .08, 0, '#ffb877');
  } else if (ad === 'gece') {
    huzme(c, [[640, 700], [1000, 700], [760, 1700], [180, 1500]], .26, .04, '#9db8ff'); parilti(c, 820, 450, 520, '#7f9bff', .22);
    if (o.lamba) parilti(c, 540, 700, 700, '#ffc982', .30);
  } else if (ad === 'sabah') {
    huzme(c, [[640, 190], [1000, 190], [1150, 1500], [330, 1500]], .30, .05, '#fff0b8'); parilti(c, 820, 400, 560, '#fff6d8', .30);
  } else if (ad === 'mutfak') {
    parilti(c, 330, 620, 760, '#ffd79a', .28); parilti(c, 610, 380, 380, '#9dc2ff', .10);
  } else if (ad === 'mutfakSabah') {
    parilti(c, 610, 380, 460, '#fff3d0', .42); huzme(c, [[470, 200], [760, 200], [930, 1300], [250, 1300]], .26, .02, '#fff0c0'); parilti(c, 330, 700, 700, '#ffe8c0', .12);
  } else if (ad === 'odaAkşam') {
    parilti(c, 1055, 1060, 640, '#ffc982', .46); huzme(c, [[800, 330], [1080, 330], [1250, 1300], [640, 1300]], .26, .03, '#ffd9a0');
  } else if (ad === 'odaGece') {
    parilti(c, 1010, 1085, 300, '#ff4a3b', .20); if (o.kapi > .05) { parilti(c, 950, 780, 560, '#ffc884', .62 * o.kapi); huzme(c, [[830, 1190], [1090, 1190], [1090, 1560], [260, 1560]], .30 * o.kapi, 0, '#ffc884'); } huzme(c, [[60, 230], [340, 230], [720, 1250], [60, 1250]], .26, .02, '#9db8ff'); parilti(c, 200, 430, 520, '#7f9bff', .16);
  }
}
function renkDerece(c, ad) {
  if (ad === 'aksam') carp(c, '#ffe0b4', .42);
  else if (ad === 'yemekGece') carp(c, '#4e5c94', .8);
  else if (ad === 'gece') carp(c, '#6a82c4', .74);
  else if (ad === 'sabah') { carp(c, '#f3ead6', .22); }
  else if (ad === 'mutfak') carp(c, '#f9d9a6', .52);
  else if (ad === 'mutfakSabah') carp(c, '#fff0d6', .3);
  else if (ad === 'odaAkşam') carp(c, '#ffe2bd', .46);
  else if (ad === 'odaGece') carp(c, '#5766a8', .78);
}

// toz zerrecikleri
function toz(c, t, a = .5) {
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 38; i++) {
    const r1 = hash(i * 1.7), r2 = hash(i * 3.3 + 5), r3 = hash(i * 7.1 + 2), sp = 6 + r3 * 14;
    const x = ((r1 * W + t * sp * (r2 - .3) * 3) % W + W) % W, y = ((r2 * H - t * sp * .6) % H + H) % H, tw = .35 + .65 * Math.abs(Math.sin(t * (.6 + r3) + i));
    c.fillStyle = `rgba(255,236,200,${a * .5 * tw * (.4 + r3)})`; c.beginPath(); c.arc(x, y, 1.4 + r3 * 2.4, 0, 7); c.fill();
  }
  c.restore();
}
function gren(c, kare, a = .05) {
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; const p = c.createPattern(grenDoku(), 'repeat'); const ox = hash(kare * 1.3) * 256, oy = hash(kare * 2.9) * 256;
  c.translate(-ox, -oy); c.fillStyle = p; c.fillRect(0, 0, W + 256, H + 256); c.restore();
}

// ---- altyazı ----
function altyazi(c, t) {
  for (const s of Z.satirlar) {
    if (t < s.t0 - .3 || t > s.t1 + .8) continue;
    for (const p of s.cumleler) {
      if (t < p.t0 || t > p.t1) continue;
      const a = clamp(Math.min((t - p.t0) / .08, (p.t1 - t) / .1)), ic = s.tip === 'ic';
      c.save(); c.globalAlpha = a; c.font = `${ic ? 'italic ' : ''}700 58px "EB Garamond", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '.5px';
      let txt = p.metin; const x = W / 2, y = 1340;
      let w = c.measureText(txt).width; let satirlar = [txt];
      if (w > 960) { const k = txt.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < k.length; i++) { const d = Math.abs(c.measureText(k.slice(0, i).join(' ')).width - c.measureText(k.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } } satirlar = [k.slice(0, best).join(' '), k.slice(best).join(' ')]; }
      satirlar.forEach((l, i) => {
        const yy = y + (i - (satirlar.length - 1) / 2) * 66;
        c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = 'rgba(20,10,8,.88)'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.strokeText(l, x, yy); c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.fillStyle = ic ? '#f4efff' : '#ffffff'; c.fillText(l, x, yy);
      });
      c.restore(); return;
    }
  }
}

// ---- filigran: küçük fincan işareti + dizi adı ----
function filigran(c) {
  c.save(); c.globalAlpha = .55; c.translate(64, 78); c.lineWidth = 3; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(4, 14); c.lineTo(8, 40); c.quadraticCurveTo(22, 46, 36, 40); c.lineTo(40, 14); c.closePath(); c.stroke();
  c.beginPath(); c.arc(41, 24, 8, -Math.PI * .5, Math.PI * .5); c.stroke(); c.beginPath(); c.moveTo(0, 48); c.lineTo(46, 48); c.stroke();
  c.beginPath(); c.moveTo(16, 8); c.quadraticCurveTo(12, 3, 17, -2); c.moveTo(27, 8); c.quadraticCurveTo(23, 3, 28, -2); c.stroke();
  c.font = '600 21px "EB Garamond", serif'; c.letterSpacing = '4px'; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 5; c.fillText('ANNEMİN KAHVE FALI', 62, 38);
  c.restore();
}

// ---- telefon: sabah, Alper'in izlediği güvenlik kaydı ----
let _vid = null, _vid2 = null;
function telefonEkrani(c, t, kare, videoCiz) {
  const tp0 = T('L36.end', .45), tp1 = tp0 + 1.15;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#3a2d27'); bg.addColorStop(1, '#241b18'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  parilti(c, 540, 900, 900, '#9bb8ff', .10);
  // gövde
  rr(c, 96, 118, 888, 1690, 90); c.fillStyle = '#0d0d10'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#34353d'; c.stroke();
  rr(c, 112, 134, 856, 1658, 76); c.fillStyle = '#15161b'; c.fill();
  // ekran
  c.save(); rr(c, 124, 146, 832, 1634, 66); c.clip(); c.fillStyle = '#101116'; c.fillRect(124, 146, 832, 1634);
  c.font = '600 30px Inter, system-ui, sans-serif'; c.fillStyle = '#e8e8ee'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('07:42', 170, 190);
  rr(c, 840, 176, 56, 26, 6); c.lineWidth = 3; c.strokeStyle = '#e8e8ee'; c.stroke(); c.fillStyle = '#e8e8ee'; c.fillRect(846, 182, 30, 14);
  c.font = '700 40px Inter, system-ui, sans-serif'; c.fillText('Kayıtlar', 170, 262); c.font = '500 28px Inter, system-ui, sans-serif'; c.fillStyle = '#8f93a0'; c.fillText('Salon · Kamera 1', 170, 310);
  // video penceresi
  const vx = 150, vy = 350, vw = 780, vh = 1170;
  c.save(); rr(c, vx, vy, vw, vh, 22); c.clip(); c.fillStyle = '#000'; c.fillRect(vx, vy, vw, vh);
  c.translate(vx, vy); videoCiz(c, vw, vh, t, kare, tp0, tp1);
  c.restore(); rr(c, vx, vy, vw, vh, 22); c.lineWidth = 3; c.strokeStyle = '#2b2d36'; c.stroke();
  // zaman çubuğu
  const sec = t < tp0 ? 21 * 3600 + 47 * 60 : t < tp1 ? lerp(21 * 3600 + 47 * 60, 3 * 3600 + 12 * 60 + 30 + 86400, easeIO((t - tp0) / (tp1 - tp0))) : 3 * 3600 + 12 * 60 + 30 + 86400 + (t - tp1);
  const ss = Math.floor(sec) % 86400, hh = Math.floor(ss / 3600), mm = Math.floor(ss % 3600 / 60), sn = ss % 60, p2 = n => String(n).padStart(2, '0');
  const oran = clamp((sec - (21 * 3600 + 47 * 60)) / (6 * 3600 + 30 * 60 + 1800));
  rr(c, 170, 1600, 740, 10, 5); c.fillStyle = '#34363f'; c.fill(); rr(c, 170, 1600, Math.max(12, 740 * oran), 10, 5); c.fillStyle = '#ff5a4a'; c.fill(); ell(c, 170 + 740 * oran, 1605, 14, 14); c.fillStyle = '#fff'; c.fill();
  c.font = '600 30px "JetBrains Mono", monospace'; c.fillStyle = '#e8e8ee'; c.fillText(`${p2(hh)}:${p2(mm)}:${p2(sn)}`, 170, 1660); c.textAlign = 'right'; c.fillStyle = '#8f93a0'; c.fillText('04:00:00', 910, 1660); c.textAlign = 'left';
  // oynat/ileri sar simgesi
  c.fillStyle = '#e8e8ee'; const ileri = t < tp1; if (ileri) { poly(c, [[480, 1706], [480, 1760], [520, 1733]]); c.fill(); poly(c, [[524, 1706], [524, 1760], [564, 1733]]); c.fill(); } else { rr(c, 506, 1708, 16, 50, 3); c.fill(); rr(c, 538, 1708, 16, 50, 3); c.fill(); }
  c.restore(); c.restore();
}

// geceleri kamera görüntüsü stili
function geceKamera(c, w, h, t, kare, ic) {
  if (!_vid || _vid.width !== w || _vid.height !== h) { _vid = tuval(w, h); }
  const v = _vid.getContext('2d'); v.save(); v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, w, h); ic(v, w, h); v.restore();
  c.save(); c.filter = 'grayscale(1) contrast(1.35) brightness(1.55)'; c.drawImage(_vid, 0, 0, w, h, 0, 0, w, h); c.filter = 'none'; c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(130,255,170)'; c.fillRect(0, 0, w, h); c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = (kare % 3); y < h; y += 4) c.fillRect(0, y, w, 1.5); c.restore();
  gren(c, kare, .16);
  const g = c.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .75); g.addColorStop(0, 'rgba(0,30,10,0)'); g.addColorStop(1, 'rgba(0,20,8,.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
}

// ---- mum boya final ----
let _kagit = null;
function kagit() {
  if (_kagit) return _kagit; const k = tuval(W, H), c = k.getContext('2d'); c.fillStyle = '#f3ead3'; c.fillRect(0, 0, W, H);
  const r = rng(3); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 50},${100 + r() * 40},${.03 + r() * .05})`; c.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
  const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(120,90,50,0)'); g.addColorStop(1, 'rgba(120,90,50,.16)'); c.fillStyle = g; c.fillRect(0, 0, W, H); return _kagit = k;
}
function crayon(c, pts, renk, lw, p, tohum) {                 // pts [[x,y]..] (piksel); p=0..1 ilerleme
  if (p <= 0) return; let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  const lim = tot * clamp(p); const r = rng(tohum || 1);
  for (let pass = 0; pass < 3; pass++) {
    c.beginPath(); let acc = 0, started = false;
    for (let i = 0; i < pts.length; i++) {
      let [x, y] = pts[i]; if (i > 0) { if (acc + seg[i - 1] > lim) { const u = (lim - acc) / seg[i - 1], px = pts[i - 1][0], py = pts[i - 1][1]; x = px + (x - px) * u; y = py + (y - py) * u; c.lineTo(x + (r() - .5) * 2.5, y + (r() - .5) * 2.5); break; } acc += seg[i - 1]; }
      const jx = (r() - .5) * 3.4, jy = (r() - .5) * 3.4; started ? c.lineTo(x + jx, y + jy) : (c.moveTo(x + jx, y + jy), started = true);
    }
    c.lineWidth = lw * (1 - pass * .18); c.strokeStyle = renk; c.globalAlpha = .62 - pass * .1; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  c.globalAlpha = 1;
}
const _dg = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

function final(c, u) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(kagit(), 0, 0);
  const gy = 1010;                                             // çim çizgisi
  crayon(c, [[90, gy], [330, gy + 6], [600, gy - 4], [990, gy + 3]], '#74a85a', 11, (u - .25) / .9, 1);
  crayon(c, [[110, gy - 8], [110, 760], [250, 640], [390, 760], [390, gy - 8], [110, gy - 8]], '#c4553e', 9, (u - .5) / 1.3, 2);          // ev
  crayon(c, [[190, gy - 8], [190, 890], [290, 890], [290, gy - 8]], '#c4553e', 8, (u - 1.6) / .5, 3);
  crayon(c, _dg(250, 450, 56, 56), '#f0b429', 9, (u - 1.1) / .7, 4);                                                                       // güneş
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; crayon(c, [[250 + Math.cos(a) * 78, 450 + Math.sin(a) * 78], [250 + Math.cos(a) * 112, 450 + Math.sin(a) * 112]], '#f0b429', 7, (u - 1.8 - i * .04) / .25, 5 + i); }
  const kisi = (cx, boy, elbise, sac, bas, tohum, uz) => {
    const hy = gy - boy, r = boy * .12;
    crayon(c, _dg(cx, hy, r, r), sac, 8, (u - bas) / .4, tohum); crayon(c, [[cx, hy + r], [cx, gy - boy * .42]], elbise, 8, (u - bas - .15) / .3, tohum + 1);
    crayon(c, [[cx - r * 1.1, hy + r * 2], [cx, gy - boy * .42], [cx + r * 1.1, hy + r * 2]], elbise, 8, (u - bas - .25) / .3, tohum + 2);
    crayon(c, [[cx, gy - boy * .42], [cx - r * .9, gy]], elbise, 8, (u - bas - .4) / .2, tohum + 3); crayon(c, [[cx, gy - boy * .42], [cx + r * .9, gy]], elbise, 8, (u - bas - .45) / .2, tohum + 4);
    if (uz) uz(cx, hy, r, bas, tohum);
  };
  kisi(520, 350, '#b5533f', '#2d2522', 1.7, 10, (cx, hy, r, b, h) => crayon(c, [[cx - r * .55, hy + r * .5], [cx, hy + r * .38], [cx + r * .55, hy + r * .5]], '#2d2522', 6, (u - b - .3) / .2, h + 9));      // baba: bıyık
  kisi(650, 335, '#a8323a', '#6a4332', 2.4, 20, (cx, hy, r, b, h) => { crayon(c, _dg(cx, hy + r * .4, r * 1.25, r * 1.1, Math.PI * 1.05, Math.PI * 1.95, 14), '#6a4332', 7, (u - b - .3) / .2, h + 9); crayon(c, _dg(cx + 70, gy - 160, 16, 12, 0, Math.PI, 10), '#8a5a3c', 6, (u - 4.3) / .4, h + 11); });   // anne: kâhül + elinde fincan
  kisi(790, 325, '#3f8f8c', '#26191a', 3.1, 30, (cx, hy, r, b, h) => {                                                                       // Defne: uzun saç + kürek
    crayon(c, [[cx - r * 1.15, hy], [cx - r * 1.3, hy + r * 2.6]], '#26191a', 7, (u - b - .3) / .2, h + 9); crayon(c, [[cx + r * 1.15, hy], [cx + r * 1.3, hy + r * 2.6]], '#26191a', 7, (u - b - .35) / .2, h + 10);
    crayon(c, [[cx + 22, gy - 170], [cx + 100, gy - 20]], '#3a3a40', 8, (u - 4.0) / .7, h + 20); crayon(c, [[cx + 84, gy - 8], [cx + 126, gy - 22], [cx + 118, gy + 10], [cx + 80, gy + 12]], '#3a3a40', 8, (u - 4.7) / .4, h + 21); });
  // büyük fincan, buharı ile (sağ üst)
  crayon(c, [[780, 430], [800, 520], [880, 540], [960, 520], [980, 430], [780, 430]], '#8a5a3c', 9, (u - 4.3) / .9, 41);
  crayon(c, _dg(990, 465, 26, 30, -Math.PI * .45, Math.PI * .5, 10), '#8a5a3c', 8, (u - 5.0) / .3, 42);
  crayon(c, [[760, 550], [880, 560], [1000, 550]], '#8a5a3c', 8, (u - 4.9) / .3, 43);
  for (let i = 0; i < 3; i++) crayon(c, [[830 + i * 50, 400], [820 + i * 50, 360], [840 + i * 50, 320], [828 + i * 50, 280]], '#9b9488', 6, (u - 5.1 - i * .12) / .3, 44 + i);
  const yaz = (txt, yy, font, renk, bas, ls) => { const a = clamp((u - bas) / .5); if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = font; c.letterSpacing = ls || '0px'; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, yy); c.restore(); };
  const tx = 'Fincanda kimi gördün, anne?'; const n = Math.floor(clamp((u - 5.0) / 1.5) * tx.length);
  if (n > 0) { c.save(); c.font = '400 76px "Patrick Hand", cursive'; c.fillStyle = u < 6.3 ? '#8a8174' : '#2b2420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx.slice(0, n), W / 2, 1230); c.restore(); }
  yaz('2. BÖLÜM YAKINDA', 1350, '600 52px "EB Garamond", serif', '#c4553e', 6.3, '9px');
  yaz('ANNEMİN  KAHVE  FALI', 1440, '600 38px "EB Garamond", serif', '#7c7468', 6.9, '10px');
  const vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(60,40,20,.12)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  c.restore();
}
