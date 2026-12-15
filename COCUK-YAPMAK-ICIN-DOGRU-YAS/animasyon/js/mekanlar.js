// ÇOCUK YAPMAK İÇİN DOĞRU YAŞ — mekânlar ve eşyalar
// hocanın odası (çerçeveli çizimler, kitaplık, masa), oturma odası (turuncu kanepe), ışınlı sahne, kartlar, damga
const MR = {
  duvar: '#f4ecdf', duvarCizgi: '#ebe0cf', cerceve: '#2f2a28', kagit: '#faf6ee', kapi: '#fbf8f2',
  salonDuvar: '#f1dfbf', salonDesen: '#e6cfa6', parke: '#c98f5a', parkeCizgi: '#b27a49', supurgelik: '#a8703f',
  kanepe: '#e3963a', kanepeKoyu: '#c77d26', kanepeAcik: '#f0ae52', hali: '#c9503e', haliIc: '#a83d2f',
  masa: '#b9794a', masaAcik: '#d39462', masaKoyu: '#94592f',
};

// ------------------------------------------------ hocanın odası (dünya 1080x1920)
function cerceveliResim(ctx, x, y, w, h, ciz) {
  ctx.fillStyle = 'rgba(58,42,34,0.18)'; ctx.fillRect(x + 8, y + 10, w, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, MR.cerceve, KONTUR, 5);
  ctx.beginPath(); ctx.rect(x + 14, y + 14, w - 28, h - 28); boya(ctx, MR.kagit, null, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 14, y + 14, w - 28, h - 28); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ciz(ctx); ctx.restore();
}
function hocaOdasi(ctx, t) {
  ctx.fillStyle = MR.duvar; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = MR.duvarCizgi; for (let x = -300; x < W + 300; x += 90) ctx.fillRect(x, -300, 4, H + 600);
  // kapı (sağda)
  ctx.beginPath(); ctx.rect(930, 180, 260, 1700); boya(ctx, MR.kapi, KONTUR, 6);
  ctx.beginPath(); ctx.rect(965, 240, 200, 520); boya(ctx, null, '#e3dccf', 5);
  ctx.beginPath(); ctx.roundRect(952, 960, 22, 70, 8); boya(ctx, '#c9ccd2', KONTUR, 4);
  // çerçeveli çizimler: deniz atı, plak, gramofon
  cerceveliResim(ctx, 170, 420, 200, 250, c => {
    c.strokeStyle = KONTUR; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -55, 26, Math.PI * 0.9, Math.PI * 2.3); c.quadraticCurveTo(-5, 10, 15, 40); c.arc(5, 55, 16, -0.4, Math.PI * 1.4); c.stroke();
    c.beginPath(); c.moveTo(20, -62); c.lineTo(45, -58); c.stroke();
    c.beginPath(); c.arc(-4, -60, 4, 0, Math.PI * 2); c.fillStyle = KONTUR; c.fill();
  });
  cerceveliResim(ctx, 455, 330, 210, 210, c => {
    c.beginPath(); c.arc(0, 0, 70, 0, Math.PI * 2); c.fillStyle = '#26211f'; c.fill();
    c.strokeStyle = '#4a423e'; c.lineWidth = 3; for (const r of [55, 42, 32]) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fillStyle = '#e5463c'; c.fill();
    c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
  });
  cerceveliResim(ctx, 730, 470, 180, 230, c => {
    c.strokeStyle = KONTUR; c.lineWidth = 5; c.lineJoin = 'round';
    c.beginPath(); c.rect(-45, 30, 90, 45); c.fillStyle = '#c8a27a'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 30); c.lineTo(5, -10); c.stroke();
    c.beginPath(); c.moveTo(5, -10); c.quadraticCurveTo(10, -60, 55, -80); c.lineTo(65, -30); c.quadraticCurveTo(25, -35, 5, -10); c.fillStyle = '#e0b75c'; c.fill(); c.stroke();
  });
  // kitaplık (solda)
  ctx.beginPath(); ctx.rect(-40, 820, 300, 1100); boya(ctx, '#d7a66f', KONTUR, 6);
  const renkler = ['#e5463c', '#4f80c4', '#f2b33d', '#6cc04a', '#b9466a', '#2f8f8a', '#f08c3a'];
  for (let raf = 0; raf < 3; raf++) {
    const y0 = 860 + raf * 260;
    ctx.beginPath(); ctx.rect(-10, y0, 240, 220); boya(ctx, '#b8844e', KONTUR, 5);
    let x = 0;
    for (let k = 0; x < 215; k++) {
      const w = 26 + ((k * 37 + raf * 11) % 18), h = 150 + ((k * 53 + raf * 7) % 55);
      ctx.beginPath(); ctx.rect(x, y0 + 220 - h, w, h); boya(ctx, renkler[(k + raf * 3) % renkler.length], KONTUR, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 5, y0 + 220 - h + 18, w - 10, 6);
      x += w + 2;
    }
    ctx.beginPath(); ctx.rect(-20, y0 + 220, 280, 22); boya(ctx, '#c79458', KONTUR, 5);
  }
  // saksı bitkisi (kapının önü)
  ctx.save(); ctx.translate(900, 1240);
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(-1.0 + i * 0.4 + Math.sin(t * 1.2 + i) * 0.03); ctx.beginPath(); ctx.ellipse(0, -110, 30, 110, 0, 0, Math.PI * 2); boya(ctx, i % 2 ? '#5ca24b' : '#47883b', KONTUR, 5); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-70, -10); ctx.lineTo(70, -10); ctx.lineTo(55, 120); ctx.lineTo(-55, 120); ctx.closePath(); boya(ctx, '#f6f1e8', KONTUR, 6);
  ctx.restore();
}

// ön plan: masa (ekran uzayında)
function masaCiz(ctx, yUst, o = 1, t = 0, kupa = true) {
  ctx.beginPath(); ctx.rect(-20, yUst + 40 * o, W + 40, H); boya(ctx, MR.masa, KONTUR, 6 * o);
  ctx.strokeStyle = MR.masaKoyu; ctx.lineWidth = 5 * o; ctx.lineCap = 'round';
  for (const [x, y, w] of [[90, 120, 260], [520, 170, 330], [240, 240, 210], [760, 280, 250]]) { ctx.beginPath(); ctx.moveTo(x * 1, yUst + y * o); ctx.quadraticCurveTo(x + w / 2, yUst + (y - 14) * o, x + w, yUst + y * o); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-30, yUst, W + 60, 46 * o, 12 * o); boya(ctx, MR.masaAcik, KONTUR, 6 * o);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-20, yUst + 8 * o, W + 40, 9 * o);
  if (kupa) {               // kahve kupası
    const x = 900, y = yUst + 10 * o, s = o;
    ctx.beginPath(); ctx.arc(x + 62 * s, y - 70 * s, 26 * s, -Math.PI / 2, Math.PI / 2); boya(ctx, null, KONTUR, 16 * s);
    ctx.beginPath(); ctx.arc(x + 62 * s, y - 70 * s, 26 * s, -Math.PI / 2, Math.PI / 2); boya(ctx, null, '#e5463c', 7 * s);
    ctx.beginPath(); ctx.roundRect(x - 50 * s, y - 120 * s, 112 * s, 125 * s, 14 * s); boya(ctx, '#e5463c', KONTUR, 6 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - 36 * s, y - 108 * s, 12 * s, 95 * s);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6 * s;
    for (let k = 0; k < 2; k++) { ctx.beginPath(); const ox = x - 15 * s + k * 34 * s; ctx.moveTo(ox, y - 135 * s); ctx.bezierCurveTo(ox - 14 * s, y - 165 * s, ox + 14 * s, y - 185 * s, ox + Math.sin(t * 3 + k) * 6 * s, y - 210 * s); ctx.stroke(); }
  }
}

// ------------------------------------------------ oturma odası (dünya 1080x1920)
const KOLTUK_Y = 1150;      // oturanların kalça hizası
function salon(ctx, t) {
  ctx.fillStyle = MR.salonDuvar; ctx.fillRect(-300, -300, W + 600, 1480 + 300);
  ctx.fillStyle = MR.salonDesen;
  for (let y = -260, s = 0; y < 1180; y += 110, s++) for (let x = -260 + (s % 2) * 70; x < W + 300; x += 140) {
    ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 12, y); ctx.closePath(); ctx.fill();
  }
  // pencere + perde
  ctx.beginPath(); ctx.rect(40, 260, 330, 420); boya(ctx, '#9fd0ee', KONTUR, 6);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(150, 380, 40, 0, Math.PI * 2); ctx.arc(200, 370, 50, 0, Math.PI * 2); ctx.arc(250, 390, 36, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fbf7ef'; ctx.lineWidth = 16; ctx.strokeRect(40, 260, 330, 420); ctx.beginPath(); ctx.moveTo(205, 260); ctx.lineTo(205, 680); ctx.moveTo(40, 470); ctx.lineTo(370, 470); ctx.stroke();
  ctx.beginPath(); ctx.rect(32, 252, 346, 436); boya(ctx, null, KONTUR, 5);
  for (const [x0, yon] of [[0, 1], [410, -1]]) {
    ctx.beginPath(); ctx.moveTo(x0, 220); ctx.lineTo(x0 + yon * 95, 220); ctx.quadraticCurveTo(x0 + yon * 70, 500, x0 + yon * 110, 760); ctx.lineTo(x0, 760); ctx.closePath(); boya(ctx, '#2f8f8a', KONTUR, 6);
  }
  ctx.beginPath(); ctx.roundRect(-20, 205, 450, 24, 10); boya(ctx, '#8a5a3c', KONTUR, 5);
  // duvar saati + çerçeveler
  ctx.beginPath(); ctx.arc(870, 330, 80, 0, Math.PI * 2); boya(ctx, '#fffaf0', KONTUR, 9);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(870 + Math.cos(a) * 60, 330 + Math.sin(a) * 60); ctx.lineTo(870 + Math.cos(a) * 68, 330 + Math.sin(a) * 68); boya(ctx, null, KONTUR, 5); }
  ctx.beginPath(); ctx.moveTo(870, 330); ctx.lineTo(870 + Math.cos(t * 2.5 - 1.5) * 52, 330 + Math.sin(t * 2.5 - 1.5) * 52); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(870, 330); ctx.lineTo(905, 345); boya(ctx, null, KONTUR, 8);
  cerceveliResim(ctx, 520, 470, 150, 120, c => { c.fillStyle = '#9fd0ee'; c.fillRect(-60, -50, 120, 100); c.fillStyle = '#6cc04a'; c.beginPath(); c.moveTo(-60, 40); c.lineTo(-20, -10); c.lineTo(10, 20); c.lineTo(35, 0); c.lineTo(60, 40); c.closePath(); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(30, -25, 10, 0, Math.PI * 2); c.fill(); });
  cerceveliResim(ctx, 700, 520, 110, 140, c => { c.fillStyle = '#f08c88'; c.beginPath(); c.arc(0, -10, 26, 0, Math.PI * 2); c.fill(); c.fillStyle = '#e5463c'; c.fillRect(-30, 20, 60, 40); });
  // zemin
  ctx.fillStyle = MR.parke; ctx.fillRect(-300, 1180, W + 600, 1200);
  ctx.strokeStyle = MR.parkeCizgi; ctx.lineWidth = 4; ctx.beginPath();
  for (let k = 1; k < 12; k++) { const y = 1180 + 26 * k + 6 * k * k; ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); }
  ctx.stroke();
  ctx.beginPath(); ctx.rect(-300, 1158, W + 600, 26); boya(ctx, MR.supurgelik, KONTUR, 6);
  // halı
  ctx.beginPath(); ctx.ellipse(600, 1500, 470, 100, 0, 0, Math.PI * 2); boya(ctx, MR.hali, KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(600, 1500, 410, 78, 0, 0, Math.PI * 2); boya(ctx, null, MR.haliIc, 8);
  // lambader (sağ)
  ctx.beginPath(); ctx.moveTo(1010, 1440); ctx.lineTo(1010, 760); boya(ctx, null, KONTUR, 10);
  ctx.beginPath(); ctx.moveTo(940, 760); ctx.lineTo(1080, 760); ctx.lineTo(1050, 640); ctx.lineTo(970, 640); ctx.closePath(); boya(ctx, '#ffd36b', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(1010, 1445, 60, 14, 0, 0, Math.PI * 2); boya(ctx, '#5a4a42', KONTUR, 5);
}
function kanepeArka(ctx) {
  ctx.beginPath(); ctx.roundRect(250, 860, 700, 330, 46); boya(ctx, MR.kanepe, KONTUR, 7);
  for (const x of [282, 612]) { ctx.beginPath(); ctx.roundRect(x, 890, 306, 250, 34); boya(ctx, MR.kanepeAcik, KONTUR, 6); }
}
function kanepeOn(ctx) {
  ctx.beginPath(); ctx.roundRect(230, KOLTUK_Y - 20, 740, 150, 26); boya(ctx, MR.kanepe, KONTUR, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(250, KOLTUK_Y - 12, 700, 12);
  ctx.beginPath(); ctx.moveTo(600, KOLTUK_Y - 20); ctx.lineTo(600, KOLTUK_Y + 130); boya(ctx, null, MR.kanepeKoyu, 6);
  for (const x of [190, 910]) { ctx.beginPath(); ctx.roundRect(x, 1000, 100, 300, 34); boya(ctx, MR.kanepeKoyu, KONTUR, 7); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 12, 1010, 76, 14); }
  for (const x of [230, 940]) { ctx.beginPath(); ctx.rect(x, 1300, 30, 40); boya(ctx, '#5a3a28', KONTUR, 5); }
}

// ------------------------------------------------ ışınlı sahne (S4 / S5)
function isinliSahne(ctx, t, r1, r2, zemin, isik = 1) {
  ctx.fillStyle = r1; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.12);
  ctx.fillStyle = r2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2200, a, a + Math.PI / 16); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = zemin; ctx.fillRect(-300, 1420, W + 600, 900);
  ctx.beginPath(); ctx.moveTo(-300, 1420); ctx.lineTo(W + 300, 1420); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = `rgba(255,255,255,${0.35 * isik})`; ctx.beginPath(); ctx.ellipse(540, 1570, 400, 80, 0, 0, Math.PI * 2); ctx.fill();
}

// ------------------------------------------------ eşyalar, kartlar
function telefon(ctx, x, y, s, aci, parla = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  ctx.beginPath(); ctx.roundRect(-0.32 * s, -0.6 * s, 0.64 * s, 1.2 * s, 0.1 * s); boya(ctx, '#2a2a30', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.roundRect(-0.25 * s, -0.5 * s, 0.5 * s, 0.98 * s, 0.05 * s); ctx.fillStyle = renkKar('#6f8fb0', '#dff1ff', parla); ctx.fill();
  if (parla > 0.3) { ctx.fillStyle = '#1e1e22'; ctx.fillRect(-0.19 * s, -0.3 * s, 0.38 * s, 0.1 * s); ctx.fillStyle = '#fff'; ctx.fillRect(-0.19 * s, -0.18 * s, 0.38 * s, 0.24 * s); }
  ctx.restore();
}

function soruKarti(ctx, x, y, s, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const w = 6.6 * s, h = 2.45 * s, bas = 0.72 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.08 * s, -h / 2 + 0.12 * s, w, h, 0.3 * s); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.3 * s); ctx.clip();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#26211f'; ctx.fillRect(-w / 2, -h / 2, w, bas);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.3 * s); boya(ctx, null, KONTUR, 0.08 * s);
  ctx.font = `700 ${0.36 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.fillText('Hocana sor', 0, -h / 2 + bas / 2 + 0.02 * s);
  ctx.font = `800 ${0.5 * s}px ${YAZI_TIPI}`; ctx.fillStyle = '#26211f';
  ctx.fillText('Hocam çocuk yapmak için', 0, -h / 2 + bas + 0.48 * s);
  ctx.fillText('doğru yaş nedir?', 0, -h / 2 + bas + 1.12 * s);
  ctx.restore();
}

function yasKarti(ctx, x, y, s, baslik, sayi, renk, olcek, aci = 0) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek);
  const w = 4.6 * s, h = 3.1 * s, bas = 0.85 * s;
  ctx.fillStyle = 'rgba(58,42,34,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 0.08 * s, -h / 2 + 0.12 * s, w, h, 0.3 * s); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.3 * s); ctx.clip();
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = renk; ctx.fillRect(-w / 2, -h / 2, w, bas);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-w / 2, -h / 2, w, bas * 0.3);
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 0.3 * s); boya(ctx, null, KONTUR, 0.08 * s);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + bas); ctx.lineTo(w / 2, -h / 2 + bas); boya(ctx, null, KONTUR, 0.08 * s);
  yaziKonturlu(ctx, baslik, 0, -h / 2 + bas / 2 + 0.03 * s, 0.46 * s, '#ffffff', 0.05 * s);
  ctx.font = `800 ${1.7 * s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2b2220';
  ctx.fillText(sayi, 0, bas / 2 + 0.12 * s);
  ctx.restore();
}

function damga(ctx, x, y, s, metin, renk, aci, olcek, alfa = 1) {
  if (olcek <= 0.01 || alfa <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(derece(aci)); ctx.scale(olcek, olcek); ctx.globalAlpha = alfa;
  ctx.font = `800 ${s}px ${YAZI_TIPI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(metin).width + s * 0.7, h = s * 1.3;
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, s * 0.2); ctx.fill();
  ctx.strokeStyle = renk; ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, s * 0.2); ctx.stroke();
  ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.roundRect(-w / 2 + s * 0.12, -h / 2 + s * 0.12, w - s * 0.24, h - s * 0.24, s * 0.12); ctx.stroke();
  ctx.fillStyle = renk; ctx.fillText(metin, 0, s * 0.06);
  // mürekkep boşlukları
  ctx.globalCompositeOperation = 'destination-out';
  const r = rastgele(metin.length * 13);
  for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.35 * alfa; ctx.beginPath(); ctx.arc((r() - 0.5) * w, (r() - 0.5) * h, s * (0.03 + r() * 0.06), 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function dusunceBalonu(ctx, x, y, w, h, kuyruklar, olcek) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek);
  const d = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; d.push([Math.cos(a) * w * 0.42, Math.sin(a) * h * 0.38, Math.min(w, h) * 0.2]); }
  d.push([0, 0, Math.min(w, h) * 0.42]); d.push([-w * 0.2, 0, h * 0.4]); d.push([w * 0.2, 0, h * 0.4]);
  daireKumesi(ctx, d, '#ffffff', 7);
  for (const [kx, ky] of kuyruklar) for (let k = 0; k < 3; k++) {
    const u = 0.25 + k * 0.28; daire(ctx, kar(0, kx - x, u) / olcek, kar(h * 0.4, ky - y, u) / olcek, (22 - k * 6), '#ffffff', 6);
  }
  ctx.restore();
}

function misirKovasi(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  for (const [px, py, r] of [[-0.3, -0.62, 0.2], [0, -0.72, 0.22], [0.3, -0.6, 0.2], [-0.12, -0.5, 0.18], [0.16, -0.52, 0.18]]) daire(ctx, px * s, py * s, r * s, '#fff6d8', LW * 0.6);
  ctx.beginPath(); ctx.moveTo(-0.5 * s, -0.5 * s); ctx.lineTo(0.5 * s, -0.5 * s); ctx.lineTo(0.38 * s, 0.5 * s); ctx.lineTo(-0.38 * s, 0.5 * s); ctx.closePath();
  boya(ctx, '#ffffff', KONTUR, LW);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#e5463c'; for (let k = -2; k <= 2; k += 2) { ctx.beginPath(); ctx.moveTo((k * 0.17 - 0.08) * s, -0.5 * s); ctx.lineTo((k * 0.17 + 0.08) * s, -0.5 * s); ctx.lineTo((k * 0.13 + 0.06) * s, 0.5 * s); ctx.lineTo((k * 0.13 - 0.06) * s, 0.5 * s); ctx.fill(); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-0.5 * s, -0.5 * s); ctx.lineTo(0.5 * s, -0.5 * s); ctx.lineTo(0.38 * s, 0.5 * s); ctx.lineTo(-0.38 * s, 0.5 * s); ctx.closePath(); boya(ctx, null, KONTUR, LW);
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
