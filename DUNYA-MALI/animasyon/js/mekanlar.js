// DÜNYA MALI — mekânlar: varlıklı oda, sofra, giyinme odası, arka sokak, konak, çöl harabesi, yol, rahle.
// Renkler düz ve sakin (göz yormasın).
// Dünya ölçüsü: 1080 genişlik.

// gökyüzü: gece laciverti → şafak pembesi/turuncusu; yıldızlar şafakla söner
function gokyuzu(ctx, ufuk, safak, t, tohum = 3) {
  const g = ctx.createLinearGradient(0, -400, 0, ufuk);
  g.addColorStop(0, renkKar('#1b2350', '#7f95cf', safak));
  g.addColorStop(0.6, renkKar('#2c3670', '#e9b7b4', safak));
  g.addColorStop(1, renkKar('#46508a', '#f8d6a2', safak));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, ufuk + 700);
  const r = rastgele(tohum);
  for (let k = 0; k < 70; k++) {
    const x = r() * (W + 600) - 300, y = r() * (ufuk - 150) - 300, s = 1.5 + r() * 3;
    const a = (1 - safak) * (0.45 + 0.35 * Math.sin(t * 0.8 + k));
    if (a > 0.02) { ctx.fillStyle = `rgba(255,250,225,${a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (safak > 0.01) {          // ufukta ılık ışık
    const gs = ctx.createRadialGradient(W * 0.55, ufuk, 30, W * 0.55, ufuk, 700);
    gs.addColorStop(0, `rgba(255,226,170,${0.75 * safak})`); gs.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = gs; ctx.fillRect(-700, ufuk - 800, W + 1400, 800);
  }
}

// hilal (ince ay)
function hilal(ctx, x, y, r, alfa = 1, renk = '#fff1b8') {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa;
  const pa = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.6); pa.addColorStop(0, rgba('#fff1b8', 0.25)); pa.addColorStop(1, rgba('#fff1b8', 0));
  ctx.fillStyle = pa; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  ctx.fillStyle = renk; ctx.fill('evenodd');
  ctx.restore();
}

// ince, yavaş kayan bulut şeritleri
function bulutSeritleri(ctx, t, liste, renk) {
  ctx.fillStyle = renk;
  for (const [x, y, w] of liste) {
    const xx = x + t * 5; ctx.beginPath(); ctx.roundRect(xx - w / 2, y, w, 26, 13); ctx.fill(); ctx.beginPath(); ctx.roundRect(xx - w / 2 + 40, y - 22, w * 0.5, 26, 13); ctx.fill();
  }
}

// cami silueti (kubbe + yarım kubbeler + minare, alemli); pencereleri sıcak ışıkla yanar
function camiSiluet(ctx, x, taban, s, renk, pencere, mx = 300) {
  ctx.save(); ctx.translate(x, taban); ctx.scale(s, s);
  ctx.fillStyle = renk;
  ctx.fillRect(-260, -170, 520, 170);                                  // gövde
  ctx.beginPath(); ctx.arc(0, -170, 150, Math.PI, 0); ctx.fill();      // ana kubbe
  ctx.fillRect(-150, -200, 300, 32);
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 190, -170, 70, Math.PI, 0); ctx.fill(); }
  ctx.fillRect(-4, -360, 8, 50);                                       // kubbe alemi
  ctx.beginPath(); ctx.arc(0, -372, 14, 0, Math.PI * 2); ctx.arc(5, -376, 12, 0, Math.PI * 2, true); ctx.fill('evenodd');
  // minare (sağda): gövde, şerefe, külah, alem
  ctx.fillRect(mx, -560, 40, 560);
  ctx.fillRect(mx - 12, -430, 64, 16);
  ctx.beginPath(); ctx.moveTo(mx - 4, -560); ctx.lineTo(mx + 20, -680); ctx.lineTo(mx + 44, -560); ctx.closePath(); ctx.fill();
  ctx.fillRect(mx + 18, -712, 4, 34);
  ctx.beginPath(); ctx.arc(mx + 20, -722, 10, 0, Math.PI * 2); ctx.arc(mx + 24, -725, 8.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.fillStyle = pencere;                                             // kemerli pencereler
  for (const px of [-180, -90, 0, 90, 180]) { ctx.beginPath(); ctx.roundRect(px - 18, -120, 36, 70, [18, 18, 4, 4]); ctx.fill(); }
  for (const px of [-60, 0, 60]) { ctx.beginPath(); ctx.roundRect(px - 10, -232, 20, 30, [10, 10, 2, 2]); ctx.fill(); }
  ctx.restore();
}

// yaprak kümesi (ağaç tacı): kontur + tek renk + ışık lekeleri
function yaprakKumesi(ctx, x, y, s, renk, isik, tohum = 1) {
  const r = rastgele(tohum), d = [];
  for (let k = 0; k < 9; k++) d.push([x + (r() - 0.5) * 1.6 * s, y + (r() - 0.5) * 1.0 * s, s * (0.42 + r() * 0.25)]);
  daireKumesi(ctx, d, renk, 7);
  ctx.fillStyle = isik; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(d[k][0] - d[k][2] * 0.3, d[k][1] - d[k][2] * 0.35, d[k][2] * 0.35, d[k][2] * 0.18, -0.5, 0, Math.PI * 2); ctx.fill(); }
}

// @@ÖZEL
// ---------------------------------------------------------------- varlıklı ev içi: koyu yeşil duvar, altın pervaz, avize, pencere + perde
const ZNG = { zemin: 1560, oturak: 1390 };
function zenginDuvar(ctx, t) {
  ctx.fillStyle = '#3e5a4a'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#466452'; for (let x = -660; x < W + 700; x += 180) ctx.fillRect(x, 300, 120, ZNG.zemin - 400);
  ctx.fillStyle = '#c9a046'; ctx.fillRect(-700, 260, W + 1400, 16); ctx.fillRect(-700, ZNG.zemin - 120, W + 1400, 14);
  ctx.fillStyle = '#2e4638'; ctx.fillRect(-700, ZNG.zemin - 106, W + 1400, 106);
  // avize
  tup(ctx, [[540, -100], [540, 170]], 8, '#c9a046');
  ctx.beginPath(); ctx.ellipse(540, 200, 150, 34, 0, 0, Math.PI * 2); boya(ctx, '#e0b850', KONTUR, 5);
  for (let k = -2; k <= 2; k++) { const x = 540 + k * 62; tup(ctx, [[x, 170], [x, 140]], 10, '#f6efe2'); const g = ctx.createRadialGradient(x, 128, 2, x, 128, 40); g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 128, 40, 0, Math.PI * 2); ctx.fill(); }
  // zemin: koyu parke + halı
  ctx.fillStyle = '#7a5236'; ctx.fillRect(-700, ZNG.zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.2); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 120) { ctx.beginPath(); ctx.moveTo(x, ZNG.zemin); ctx.lineTo(x + (x - 540) * 0.5, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, ZNG.zemin); ctx.lineTo(W + 700, ZNG.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#8a2e3a'; ctx.beginPath(); ctx.ellipse(540, ZNG.zemin + 120, 520, 90, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a046'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(540, ZNG.zemin + 120, 480, 74, 0, 0, Math.PI * 2); ctx.stroke();
}
function perdeliPencere(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.rect(x, y, w, h); boya(ctx, '#bcdcec', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  for (const sg of [0, 1]) { const px = sg ? x + w - 60 : x - 40; ctx.beginPath(); ctx.moveTo(px, y - 40); ctx.lineTo(px + 100, y - 40); ctx.quadraticCurveTo(px + 70, y + h / 2, px + 100, y + h + 40); ctx.lineTo(px, y + h + 40); ctx.closePath(); boya(ctx, '#8a2e3a', KONTUR, 6); }
  ctx.beginPath(); ctx.rect(x - 70, y - 60, w + 140, 26); boya(ctx, '#c9a046', KONTUR, 5);
}
// hazine sandığı (açık, altın dolu)
function hazineSandigi(ctx, x, y, s, alfa = 1) {
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-170, -150); ctx.lineTo(-150, -320); ctx.lineTo(150, -320); ctx.lineTo(170, -150); ctx.closePath(); boya(ctx, '#8a5a34', KONTUR, 6);
  const r = rastgele(9); for (let i = 0; i < 22; i++) daire(ctx, -140 + r() * 280, -150 - r() * 40, 24, i % 3 ? '#f2c14e' : '#e0a830', 4);
  ctx.beginPath(); ctx.rect(-180, -150, 360, 150); boya(ctx, '#a06a40', KONTUR, 7);
  for (const dx of [-120, 120]) { ctx.fillStyle = '#c9a046'; ctx.fillRect(dx - 14, -150, 28, 150); }
  ctx.beginPath(); ctx.rect(-26, -110, 52, 50); boya(ctx, '#e0b850', KONTUR, 4);
  ctx.restore();
}
function altinYigini(ctx, x, y, s, tohum = 21) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const r = rastgele(tohum); for (let i = 0; i < 26; i++) { const row = Math.floor(Math.sqrt(i * 2)); daire(ctx, -110 + r() * 220 * (1 - row * 0.15), -row * 26 - r() * 10, 22, i % 3 ? '#f2c14e' : '#e0a830', 4); }
  ctx.restore();
}
// ayaklı yerküre
function yerkure(ctx, x, y, r, t, isik = 0) {
  tup(ctx, [[x, y + r + 10], [x, y + r + 260]], 18, '#8a5a34');
  ctx.beginPath(); ctx.ellipse(x, y + r + 270, 110, 26, 0, 0, Math.PI * 2); boya(ctx, '#8a5a34', KONTUR, 5);
  if (isik > 0.01) { const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 1.8); g.addColorStop(0, `rgba(255,236,170,${0.5 * isik})`); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, Math.PI * 2); ctx.fill(); }
  dunyaTopu(ctx, x, y, r, t);
  ctx.beginPath(); ctx.arc(x, y, r + 18, -Math.PI * 0.85, Math.PI * 0.15); ctx.strokeStyle = KONTUR; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = '#c9a046'; ctx.lineWidth = 8; ctx.stroke();
}
// dünya topu: mavi okyanus, yumuşak yeşil kara lekeleri (gerçek harita değil), yavaş döner
function dunyaTopu(ctx, x, y, r, t) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#4a9ac4'; ctx.fill(); ctx.clip();
  const kay = (t * 18) % (r * 4);
  ctx.fillStyle = '#6aa056';
  for (const [dx, dy, a, b] of [[-0.4, -0.3, 0.45, 0.3], [0.5, -0.1, 0.35, 0.5], [-0.1, 0.45, 0.4, 0.22], [1.3, 0.3, 0.4, 0.3], [-1.3, 0.1, 0.35, 0.4]]) {
    for (const off of [0, -r * 4]) { ctx.beginPath(); ctx.ellipse(x + dx * r + kay + off - r, y + dy * r, a * r, b * r, 0.3, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.45, r * 0.35, r * 0.18, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); boya(ctx, null, KONTUR, 7);
}
// ---------------------------------------------------------------- yemek masası (önden): örtü, tabaklar, tepsiler
function yemekMasasi(ctx, t) {
  ctx.beginPath(); ctx.rect(-200, 1290, W + 400, 40); boya(ctx, '#f6efe2', KONTUR, 7);
  ctx.beginPath(); ctx.moveTo(-200, 1330); ctx.lineTo(W + 200, 1330); ctx.lineTo(W + 200, 1600); ctx.lineTo(-200, 1600); ctx.closePath(); boya(ctx, '#efe4cc', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 4; for (let x = -160; x < W + 200; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1340); ctx.quadraticCurveTo(x + 20, 1460, x, 1600); ctx.stroke(); }
  ctx.fillStyle = '#c9a046'; ctx.fillRect(-200, 1560, W + 400, 14);
  // yemekler
  const tabak = (x, rx) => { ctx.beginPath(); ctx.ellipse(x, 1290, rx, rx * 0.28, 0, 0, Math.PI * 2); boya(ctx, '#ffffff', KONTUR, 5); };
  tabak(60, 110); ctx.beginPath(); ctx.ellipse(60, 1262, 80, 46, 0, Math.PI, 0); boya(ctx, '#c8783a', KONTUR, 5); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(40, 1240, 26, 10, -0.3, 0, Math.PI * 2); ctx.fill();
  tabak(300, 90); for (const [dx, dy, r, c] of [[-34, 0, 24, '#e5383b'], [6, 0, 26, '#f2c14e'], [42, 0, 22, '#7ab04a'], [-12, -30, 22, '#e88a3a']]) daire(ctx, 300 + dx, 1264 + dy, r, c, 4);
  tabak(540, 120); ctx.beginPath(); ctx.ellipse(540, 1276, 84, 30, 0, Math.PI, 0); boya(ctx, '#f6efe2', KONTUR, 5); for (const dx of [-30, 0, 30]) daire(ctx, 540 + dx, 1262, 10, '#7ab04a', 3);
  tabak(780, 90); ctx.beginPath(); ctx.ellipse(780, 1270, 70, 26, 0, Math.PI, 0); boya(ctx, '#e8c070', KONTUR, 5);
  tabak(1010, 100); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(970 + k * 40, 1268, 34, 18, 0, 0, Math.PI * 2); boya(ctx, '#d8a058', KONTUR, 4); }
  for (const x of [200, 880]) { ctx.beginPath(); ctx.moveTo(x - 24, 1180); ctx.lineTo(x + 24, 1180); ctx.lineTo(x + 16, 1286); ctx.lineTo(x - 16, 1286); ctx.closePath(); boya(ctx, 'rgba(200,230,255,0.6)', KONTUR, 4); ctx.fillStyle = 'rgba(200,60,70,0.55)'; ctx.fillRect(x - 18, 1230, 36, 50); }
}
// kaşık (elde)
const kasikEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.6);
  tup(ctx, [[0, 0], [0, -0.8 * R]], 0.07 * R, '#c9ccd2');
  ctx.beginPath(); ctx.ellipse(0, -0.95 * R, 0.13 * R, 0.18 * R, 0, 0, Math.PI * 2); boya(ctx, '#d8dce2', KONTUR, LW * 0.5);
  ctx.restore();
};
// ---------------------------------------------------------------- giyinme odası: gardırop (sol), boy aynası (sağ)
function giyinmeOdasi(ctx, t) {
  zenginDuvar(ctx, t);
  ctx.beginPath(); ctx.rect(-260, 560, 420, 1000); boya(ctx, '#8a5a34', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-230, 600, 360, 760); boya(ctx, '#3a2a22', KONTUR, 5);
  tup(ctx, [[-230, 660], [130, 660]], 10, '#c9a046', false);
  const renk = ['#2e3e5a', '#6a2e3a', '#4a6a4a', '#8a7a64', '#3a3a42', '#7a5a8a'];
  for (let k = 0; k < 6; k++) { const x = -200 + k * 56; ctx.beginPath(); ctx.moveTo(x, 670); ctx.lineTo(x + 50, 670); ctx.lineTo(x + 56, 1100); ctx.lineTo(x - 6, 1100); ctx.closePath(); boya(ctx, renk[k], KONTUR, 4); }
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.roundRect(-210 + k * 85, 1300, 70, 40, 14); boya(ctx, k % 2 ? '#3a2a22' : '#6a3a2a', KONTUR, 4); }
  // ayna
  ctx.beginPath(); ctx.roundRect(820, 520, 300, 1000, 150); boya(ctx, '#c9a046', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(850, 550, 240, 940, 120); boya(ctx, '#cfe4ee', KONTUR, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(880, 1300); ctx.lineTo(1000, 640); ctx.lineTo(1040, 640); ctx.lineTo(920, 1300); ctx.closePath(); ctx.fill();
}
// ---------------------------------------------------------------- arka sokak: çöp konteyneri (kapaklı)
const CPL = { zemin: 1560 };
function arkaSokak(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 600); g.addColorStop(0, '#a8c4d8'); g.addColorStop(1, '#e2e8ea');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1400);
  ctx.beginPath(); ctx.rect(-700, 250, W + 1400, CPL.zemin - 250); boya(ctx, '#c8b8a0', KONTUR, 6);
  ctx.strokeStyle = rgba(KONTUR, 0.2); ctx.lineWidth = 4;
  for (let y = 330; y < CPL.zemin; y += 80) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); for (let x = -660 + ((y / 80) % 2) * 80; x < W + 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 80); ctx.stroke(); } }
  ctx.fillStyle = '#9a9488'; ctx.fillRect(-700, CPL.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, CPL.zemin); ctx.lineTo(W + 700, CPL.zemin); boya(ctx, null, KONTUR, 6);
}
function copKonteyner(ctx, x, kapak, on) {        // on=false: gövde + iç; on=true: ön yüz
  const y0 = CPL.zemin;
  if (!on) {
    ctx.beginPath(); ctx.moveTo(x - 300, y0 - 560); ctx.lineTo(x + 300, y0 - 560); ctx.lineTo(x + 280, y0 - 60); ctx.lineTo(x - 280, y0 - 60); ctx.closePath(); boya(ctx, '#2e4a3e', KONTUR, 7);
    ctx.save(); ctx.translate(x - 310, y0 - 560); ctx.rotate(-derece(70) * (1 - kapak));
    ctx.beginPath(); ctx.rect(0, -30, 620, 30); boya(ctx, '#3e5a4a', KONTUR, 6); ctx.restore();
  } else {
    ctx.beginPath(); ctx.moveTo(x - 300, y0 - 470); ctx.lineTo(x + 300, y0 - 470); ctx.lineTo(x + 280, y0 - 60); ctx.lineTo(x - 280, y0 - 60); ctx.closePath(); boya(ctx, '#4a7a5e', KONTUR, 7);
    ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 6; for (const dx of [-150, 0, 150]) { ctx.beginPath(); ctx.moveTo(x + dx, y0 - 450); ctx.lineTo(x + dx * 0.95, y0 - 80); ctx.stroke(); }
    for (const dx of [-220, 220]) daire(ctx, x + dx, y0 - 30, 32, '#2a2a30', 6);
  }
}
// ---------------------------------------------------------------- konak: yeni → harap (h: 0..1)
function konak(ctx, t, h = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1100);
  g.addColorStop(0, renkKar('#8cc0e6', '#9aa6b4', h)); g.addColorStop(1, renkKar('#e8f2f4', '#d6d6d0', h));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1900);
  ctx.fillStyle = renkKar('#7ab05a', '#a09a6a', h); ctx.fillRect(-700, 1300, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 5);
  const duvar = renkKar('#f6efe2', '#b8b0a2', h), cati = renkKar('#c0504a', '#7a6a62', h), ahsap = renkKar('#8a5a34', '#5a4a40', h);
  // gövde
  ctx.beginPath(); ctx.rect(90, 700, 900, 600); boya(ctx, duvar, KONTUR, 7);
  ctx.beginPath(); ctx.rect(300, 560, 480, 160); boya(ctx, duvar, KONTUR, 6);       // cumba
  ctx.beginPath(); ctx.moveTo(40, 720); ctx.lineTo(540, 470); ctx.lineTo(1040, 720); ctx.closePath(); boya(ctx, cati, KONTUR, 7);
  if (h > 0.3) { ctx.fillStyle = rgba('#3a3a40', (h - 0.3) * 1.2); for (const [x, y] of [[300, 640], [420, 600], [700, 650]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y - 20); ctx.lineTo(x + 70, y + 30); ctx.closePath(); ctx.fill(); } }
  // pencereler
  for (const [x, y, w, hh] of [[340, 590, 110, 110], [485, 590, 110, 110], [630, 590, 110, 110], [150, 820, 130, 170], [800, 820, 130, 170], [150, 1060, 130, 170], [800, 1060, 130, 170]]) {
    ctx.beginPath(); ctx.rect(x, y, w, hh); boya(ctx, renkKar('#bcdcec', '#3a3e48', h), KONTUR, 5);
    ctx.strokeStyle = ahsap; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + hh); ctx.moveTo(x, y + hh / 2); ctx.lineTo(x + w, y + hh / 2); ctx.stroke();
  }
  // kapı + merdiven
  ctx.beginPath(); ctx.roundRect(440, 960, 200, 340, [100, 100, 0, 0]); boya(ctx, ahsap, KONTUR, 6);
  ctx.beginPath(); ctx.rect(400, 1290, 280, 26); boya(ctx, renkKar('#d8d0c4', '#9a948a', h), KONTUR, 5);
  // bahçe: çiçekler (yeni) / kuru otlar (harap)
  for (let k = 0; k < 14; k++) {
    const x = -100 + k * 95, y = 1380 + (k % 3) * 40;
    if (h < 0.5) { ctx.globalAlpha = 1 - h * 2; daire(ctx, x, y, 16, ['#e5383b', '#f2c14e', '#f27a9b'][k % 3], 3); tup(ctx, [[x, y + 14], [x, y + 60]], 6, '#5a8a4a', false); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = (h - 0.5) * 2; ctx.strokeStyle = '#8a7a4a'; ctx.lineWidth = 5; for (const a of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(x, y + 60); ctx.lineTo(x + Math.sin(a) * 50, y + 60 - Math.cos(a) * 70); ctx.stroke(); } ctx.globalAlpha = 1; }
  }
  // çatlaklar, sarmaşık
  if (h > 0.05) {
    ctx.strokeStyle = rgba(KONTUR, 0.8 * h); ctx.lineWidth = 5; ctx.lineJoin = 'round';
    for (const p of [[[200, 720], [240, 800], [220, 880], [260, 960]], [[880, 1000], [840, 1080], [870, 1160]], [[560, 760], [600, 820], [580, 900]], [[330, 1100], [380, 1150], [360, 1240]]]) { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
    ctx.strokeStyle = rgba('#5a7a3a', h); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(990, 1300); ctx.bezierCurveTo(1020, 1100, 940, 1000, 990, 800); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(90, 1300); ctx.bezierCurveTo(60, 1150, 130, 1050, 90, 900); ctx.stroke();
    ctx.fillStyle = rgba('#6a8a4a', h); for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.ellipse(k < 5 ? 990 + Math.sin(k) * 30 : 90 + Math.sin(k) * 30, 1260 - (k % 5) * 90, 22, 12, k, 0, Math.PI * 2); ctx.fill(); }
  }
}
// ---------------------------------------------------------------- çöl harabesi: kuma gömülü sütunlar, yıkık kemer
function colHarabe(ctx, t) {
  const g = ctx.createLinearGradient(0, -400, 0, 1100); g.addColorStop(0, '#9cc0dc'); g.addColorStop(1, '#f6e2b4');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1900);
  ctx.fillStyle = '#e8c88a'; ctx.beginPath(); ctx.moveTo(-700, 1100); for (let x = -700; x <= W + 700; x += 50) ctx.lineTo(x, 1080 - 50 * Math.sin(x / 260)); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  // kemer kalıntısı
  ctx.beginPath(); ctx.moveTo(380, 1250); ctx.lineTo(380, 760); ctx.quadraticCurveTo(540, 600, 700, 760); ctx.lineTo(700, 900); ctx.lineTo(640, 900); ctx.lineTo(640, 790); ctx.quadraticCurveTo(540, 690, 440, 790); ctx.lineTo(440, 1250); ctx.closePath(); boya(ctx, '#d8b888', KONTUR, 6);
  // sütunlar (kırık)
  for (const [x, h, k] of [[120, 520, 0], [880, 420, 1], [1060, 260, 1], [-80, 300, 0]]) {
    ctx.beginPath(); ctx.moveTo(x - 50, 1300); ctx.lineTo(x - 50, 1300 - h); ctx.lineTo(x - 10, 1300 - h - 30); ctx.lineTo(x + 20, 1300 - h + 10); ctx.lineTo(x + 50, 1300 - h - 20); ctx.lineTo(x + 50, 1300); ctx.closePath(); boya(ctx, '#e2c89a', KONTUR, 6);
    ctx.strokeStyle = rgba(KONTUR, 0.25); ctx.lineWidth = 4; for (const dx of [-25, 0, 25]) { ctx.beginPath(); ctx.moveTo(x + dx, 1300); ctx.lineTo(x + dx, 1300 - h + 20); ctx.stroke(); }
  }
  ctx.save(); ctx.translate(700, 1330); ctx.rotate(0.15); ctx.beginPath(); ctx.roundRect(-140, -45, 280, 90, 20); boya(ctx, '#d8bc8e', KONTUR, 6); ctx.restore();
  // ön kum
  ctx.fillStyle = '#f0d49a'; ctx.beginPath(); ctx.moveTo(-700, 1300); for (let x = -700; x <= W + 700; x += 50) ctx.lineTo(x, 1290 - 30 * Math.sin(x / 180 + 1)); ctx.lineTo(W + 700, 2600); ctx.lineTo(-700, 2600); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 1300); for (let x = -700; x <= W + 700; x += 50) ctx.lineTo(x, 1290 - 30 * Math.sin(x / 180 + 1)); boya(ctx, null, rgba(KONTUR, 0.5), 4);
  // rüzgârda kum çizgileri
  ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const u = (t * 0.25 + k / 8) % 1, x = -200 + u * 1500, y = 1150 + (k % 4) * 90; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y - 6); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
// ---------------------------------------------------------------- gün batımı / yol: tepeler, yatay patika, sağda ışıklı kemerli kapı
const YOL = { zemin: 1580, kapiX: 900 };
function yolManzara(ctx, t, aksam = 0, kapi = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200);
  g.addColorStop(0, renkKar('#8cc0e6', '#6a6aa0', aksam)); g.addColorStop(1, renkKar('#eaf2f0', '#f6b882', aksam));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2000);
  const gy = kar(320, 980, aksam), gs = ctx.createRadialGradient(300, gy, 10, 300, gy, 240); gs.addColorStop(0, 'rgba(255,240,190,0.9)'); gs.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(300, gy, 240, 0, Math.PI * 2); ctx.fill(); daire(ctx, 300, gy, 64, renkKar('#fff1b0', '#ffcf8a', aksam), 0);
  for (const [renk, y0, a, f, fz] of [[renkKar('#9ab88a', '#7a6a8a', aksam), 1060, 80, 280, 0], [renkKar('#86ac76', '#64607a', aksam), 1200, 60, 200, 2]]) {
    ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(-700, 2600); for (let x = -700; x <= W + 700; x += 40) ctx.lineTo(x, y0 - a * Math.sin(x / f + fz)); ctx.lineTo(W + 700, 2600); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = renkKar('#78a866', '#56566a', aksam); ctx.fillRect(-700, 1330, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1330); ctx.lineTo(W + 700, 1330); boya(ctx, null, rgba(KONTUR, 0.4), 4);
  ctx.fillStyle = renkKar('#e6d2a6', '#c0a88e', aksam); ctx.beginPath(); ctx.moveTo(-700, 1530); ctx.lineTo(W + 700, 1530); ctx.lineTo(W + 700, 1650); ctx.lineTo(-700, 1650); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(KONTUR, 0.3); ctx.lineWidth = 4; for (const y of [1530, 1650]) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  for (const [x, y, s] of [[-30, 1400, 1.2], [1080, 1390, 1.0], [620, 1340, 0.55], [160, 1335, 0.5]]) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-14, -80, 28, 80); boya(ctx, renkKar('#7a5236', '#5a4a46', aksam), KONTUR, 5); daireKumesi(ctx, [[0, -150, 70], [-50, -110, 50], [50, -110, 50]], renkKar('#5a9a4a', '#4a5a50', aksam), 5); ctx.restore(); }
  if (kapi > 0.01) {
    const X = YOL.kapiX, Z = YOL.zemin;
    ctx.save(); ctx.globalAlpha = kapi;
    const lg = ctx.createRadialGradient(X, Z - 300, 20, X, Z - 300, 420); lg.addColorStop(0, 'rgba(255,248,215,0.85)'); lg.addColorStop(1, 'rgba(255,248,215,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(X, Z - 300, 420, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,228,0.95)'; ctx.beginPath(); ctx.moveTo(X - 130, Z); ctx.lineTo(X - 130, Z - 420); ctx.quadraticCurveTo(X, Z - 600, X + 130, Z - 420); ctx.lineTo(X + 130, Z); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X - 180, Z); ctx.lineTo(X - 180, Z - 430); ctx.quadraticCurveTo(X, Z - 660, X + 180, Z - 430); ctx.lineTo(X + 180, Z); ctx.lineTo(X + 130, Z); ctx.lineTo(X + 130, Z - 420); ctx.quadraticCurveTo(X, Z - 600, X - 130, Z - 420); ctx.lineTo(X - 130, Z); ctx.closePath(); boya(ctx, '#e2d4b4', KONTUR, 6);
    ctx.restore();
  }
}
// ---------------------------------------------------------------- sakin oda: pencere ışığı, halı, rahle üstünde açık Mushaf (yazı yok, yalnız çizgiler)
function rahleOda(ctx, t) {
  ctx.fillStyle = '#efe4cc'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.beginPath(); ctx.roundRect(360, 300, 360, 520, [180, 180, 0, 0]); boya(ctx, '#cfe4ee', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 300); ctx.lineTo(540, 820); ctx.moveTo(360, 560); ctx.lineTo(720, 560); ctx.stroke();
  const g = ctx.createLinearGradient(540, 600, 540, 1700); g.addColorStop(0, 'rgba(255,244,210,0.45)'); g.addColorStop(1, 'rgba(255,244,210,0.05)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(360, 820); ctx.lineTo(720, 820); ctx.lineTo(900, 1700); ctx.lineTo(180, 1700); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8b48a'; ctx.fillRect(-700, 1300, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1300); ctx.lineTo(W + 700, 1300); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(60, 1360); ctx.lineTo(1020, 1360); ctx.lineTo(1180, 1900); ctx.lineTo(-100, 1900); ctx.closePath(); boya(ctx, '#8a2e3a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(110, 1400); ctx.lineTo(970, 1400); ctx.lineTo(1100, 1860); ctx.lineTo(-20, 1860); ctx.closePath(); boya(ctx, null, '#e0b850', 6);
}
function rahle(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // X ayaklar
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * -150, 120); ctx.lineTo(sg * 150, -120); ctx.lineTo(sg * 175, -100); ctx.lineTo(sg * -125, 140); ctx.closePath(); boya(ctx, '#8a5a34', KONTUR, 6); }
  // açık kitap
  for (const sg of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -110); ctx.quadraticCurveTo(sg * 90, -150, sg * 190, -130); ctx.lineTo(sg * 190, 10); ctx.quadraticCurveTo(sg * 90, -10, 0, 30); ctx.closePath(); boya(ctx, '#2e6a4e', KONTUR, 6);
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(sg * 90, -160, sg * 176, -142); ctx.lineTo(sg * 176, -4); ctx.quadraticCurveTo(sg * 90, -24, 0, 16); ctx.closePath(); boya(ctx, '#fbf6e8', KONTUR, 5);
    ctx.strokeStyle = rgba(KONTUR, 0.35); ctx.lineWidth = 4;
    for (let k = 0; k < 5; k++) { const yy = -110 + k * 24; ctx.beginPath(); ctx.moveTo(sg * 24, yy + 4); ctx.quadraticCurveTo(sg * 90, yy - 22, sg * 156, yy - 10); ctx.stroke(); }
    ctx.strokeStyle = '#c9a046'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sg * 16, -112); ctx.quadraticCurveTo(sg * 90, -150, sg * 166, -134); ctx.lineTo(sg * 166, -10); ctx.stroke();
  }
  ctx.restore();
}
