// İNSAN OL — mekânlar: Mısır taht salonu, Nil kıyısı, saray terası, ofis, ofis binası önü.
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
// ---------------------------------------------------------------- taht salonu (Mısır): kum taşı duvar, lotus sütunlar, yüksek pencereden ışık
const TAHT = { zemin: 1560, oturak: 1380, x: 540 };
function tahtSalonu(ctx, t, isik = 0) {
  ctx.fillStyle = '#e2c48e'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#d6b67c'; for (let y = 260; y < TAHT.zemin; y += 120) ctx.fillRect(-700, y, W + 1400, 6);
  // üst friz: mavi-altın şeritler
  for (const [y, h, r] of [[150, 40, '#2e5aa0'], [190, 22, '#e8b84a'], [212, 30, '#3a8a7a'], [242, 18, '#e8b84a']]) { ctx.fillStyle = r; ctx.fillRect(-700, y, W + 1400, h); }
  ctx.strokeStyle = rgba(KONTUR, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-700, 150); ctx.lineTo(W + 700, 150); ctx.moveTo(-700, 260); ctx.lineTo(W + 700, 260); ctx.stroke();
  // yüksek pencere (ortada)
  ctx.beginPath(); ctx.rect(440, 330, 200, 150); boya(ctx, '#f6e8c4', KONTUR, 6);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; for (const x of [490, 540, 590]) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x, 480); ctx.stroke(); }
  // taht arkasında duvar paneli
  ctx.beginPath(); ctx.rect(300, 600, 480, TAHT.zemin - 600); boya(ctx, '#c9a46e', KONTUR, 6);
  ctx.beginPath(); ctx.rect(330, 630, 420, 120); boya(ctx, '#2e5aa0', KONTUR, 4);
  for (let k = 0; k < 6; k++) { daire(ctx, 370 + k * 68, 690, 18, '#e8b84a', 3); }
  // sütunlar
  for (const x of [-60, 170, 910, 1140]) {
    ctx.beginPath(); ctx.rect(x - 60, 420, 120, TAHT.zemin - 420); boya(ctx, '#e8d0a0', KONTUR, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + 20, 420, 40, TAHT.zemin - 420);
    for (const y of [700, 1000, 1300]) { ctx.fillStyle = '#3a8a7a'; ctx.fillRect(x - 60, y, 120, 16); ctx.fillStyle = '#e8b84a'; ctx.fillRect(x - 60, y + 16, 120, 10); }
    ctx.beginPath(); ctx.moveTo(x - 60, 420); ctx.quadraticCurveTo(x - 110, 360, x - 90, 300); ctx.lineTo(x + 90, 300); ctx.quadraticCurveTo(x + 110, 360, x + 60, 420); ctx.closePath(); boya(ctx, '#3a8a7a', KONTUR, 6);
    ctx.beginPath(); ctx.rect(x - 100, 270, 200, 34); boya(ctx, '#e8b84a', KONTUR, 5);
  }
  // zemin
  ctx.fillStyle = '#c9a46e'; ctx.fillRect(-700, TAHT.zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.18); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 150) { ctx.beginPath(); ctx.moveTo(x, TAHT.zemin); ctx.lineTo(x + (x - 540) * 0.6, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, TAHT.zemin); ctx.lineTo(W + 700, TAHT.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#8a3a40'; ctx.beginPath(); ctx.moveTo(420, TAHT.zemin); ctx.lineTo(660, TAHT.zemin); ctx.lineTo(760, 2600); ctx.lineTo(320, 2600); ctx.closePath(); ctx.fill();
  // ışık huzmesi
  if (isik > 0.01) {
    const g = ctx.createLinearGradient(540, 400, 540, TAHT.zemin); g.addColorStop(0, `rgba(255,244,210,${0.5 * isik})`); g.addColorStop(1, `rgba(255,244,210,${0.12 * isik})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(450, 480); ctx.lineTo(630, 480); ctx.lineTo(820, TAHT.zemin + 60); ctx.lineTo(260, TAHT.zemin + 60); ctx.closePath(); ctx.fill();
  }
}
function tahtArka(ctx, x = TAHT.x) {
  ctx.beginPath(); ctx.roundRect(x - 190, 880, 380, 560, 30); boya(ctx, '#e8b84a', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x - 150, 920, 300, 460, 20); boya(ctx, '#2e5aa0', KONTUR, 5);
  ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 8; for (let y = 960; y < 1380; y += 60) { ctx.beginPath(); ctx.moveTo(x - 150, y); ctx.lineTo(x + 150, y); ctx.stroke(); }
  ctx.beginPath(); ctx.rect(x - 200, TAHT.oturak - 20, 400, 70); boya(ctx, '#e8b84a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x - 180, TAHT.oturak + 50, 360, TAHT.zemin - TAHT.oturak - 50); boya(ctx, '#c9963a', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x - 280, TAHT.zemin - 40, 560, 40); boya(ctx, '#b8863a', KONTUR, 6);
}
function tahtOn(ctx, x = TAHT.x) {
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + sg * 200 - 34, TAHT.oturak - 140, 68, 220, 20); boya(ctx, '#e8b84a', KONTUR, 6); daire(ctx, x + sg * 200, TAHT.oturak - 140, 30, '#2e5aa0', 5); }
}

// ---------------------------------------------------------------- Nil kıyısı: ekin tarlası, nehir, hurmalar, uzakta piramitler
function nilTarlasi(ctx, t, aksam = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1000);
  g.addColorStop(0, renkKar('#8cc0e6', '#5a6aa8', aksam)); g.addColorStop(1, renkKar('#f6e6bc', '#f2b88a', aksam));
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1800);
  const gs = ctx.createRadialGradient(820, 360, 20, 820, 360, 260); gs.addColorStop(0, 'rgba(255,246,200,0.95)'); gs.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(820, 360, 260, 0, Math.PI * 2); ctx.fill(); daire(ctx, 820, 360, 70, '#fff1b0', 0);
  // piramitler
  for (const [x, h, w] of [[200, 260, 300], [420, 180, 220], [-60, 150, 180]]) { ctx.beginPath(); ctx.moveTo(x - w, 1000); ctx.lineTo(x, 1000 - h); ctx.lineTo(x + w, 1000); ctx.closePath(); boya(ctx, '#e4c48a', rgba(KONTUR, 0.6), 4); ctx.fillStyle = 'rgba(160,110,60,0.25)'; ctx.beginPath(); ctx.moveTo(x, 1000 - h); ctx.lineTo(x + w, 1000); ctx.lineTo(x + w * 0.2, 1000); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#e8cf98'; ctx.fillRect(-700, 1000, W + 1400, 40);
  // nehir
  ctx.fillStyle = '#4a9ac4'; ctx.fillRect(-700, 1040, W + 1400, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const x = ((k * 170 + t * 30) % 1900) - 500, y = 1070 + (k % 3) * 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 8, x + 60, y); ctx.stroke(); }
  // hurmalar (karşı kıyı)
  for (const [x, h] of [[640, 240], [960, 280], [-120, 220]]) {
    ctx.strokeStyle = KONTUR; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x, 1040); ctx.quadraticCurveTo(x + 20, 1040 - h / 2, x + 10, 1040 - h); ctx.stroke();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 16; ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 0.8 + k) * 0.04; ctx.beginPath(); ctx.moveTo(x + 10, 1040 - h); ctx.quadraticCurveTo(x + 10 + Math.cos(a) * 80, 1040 - h + Math.sin(a) * 40 - 20, x + 10 + Math.cos(a) * 150, 1040 - h + Math.sin(a) * 30 + 40); ctx.strokeStyle = KONTUR; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = '#5a9a4a'; ctx.lineWidth = 12; ctx.stroke(); }
  }
  // tarla
  ctx.fillStyle = '#d8b04a'; ctx.fillRect(-700, 1160, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, 1160); ctx.lineTo(W + 700, 1160); boya(ctx, null, KONTUR, 5);
  const r = rastgele(5);
  for (let k = 0; k < 160; k++) {
    const x = r() * (W + 400) - 200, y = 1180 + r() * 760, s = 0.6 + (y - 1180) / 760 * 0.9, sal = Math.sin(t * 1.2 + x * 0.01) * 6 * s;
    ctx.strokeStyle = '#b8902e'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sal * 0.5, y - 40 * s, x + sal, y - 80 * s); ctx.stroke();
    ctx.fillStyle = '#f0c858'; ctx.beginPath(); ctx.ellipse(x + sal, y - 92 * s, 7 * s, 18 * s, sal * 0.02, 0, Math.PI * 2); ctx.fill();
  }
}
// ekmek sepeti + tahıl çuvalı (bolluk)
function bolluk(ctx, x, y, s, olcek = 1) {
  if (olcek <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * olcek, s * olcek);
  ctx.beginPath(); ctx.moveTo(-200, -120); ctx.quadraticCurveTo(-210, 20, -150, 40); ctx.lineTo(-30, 40); ctx.quadraticCurveTo(20, 20, 10, -120); ctx.closePath(); boya(ctx, '#e8dcc0', KONTUR, 6);
  ctx.beginPath(); ctx.ellipse(-95, -120, 108, 26, 0, 0, Math.PI * 2); boya(ctx, '#e8b84a', KONTUR, 5);
  for (const [dx, dy] of [[-140, -128], [-90, -138], [-40, -126]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 26, 12, 0, 0, Math.PI * 2); boya(ctx, '#f2d070', KONTUR, 3); }
  ctx.beginPath(); ctx.ellipse(140, -10, 130, 50, 0, 0, Math.PI * 2); boya(ctx, '#c08a4a', KONTUR, 6);
  ctx.beginPath(); ctx.moveTo(30, -10); ctx.quadraticCurveTo(140, -110, 250, -10); ctx.quadraticCurveTo(140, 50, 30, -10); ctx.closePath(); boya(ctx, '#d8a058', KONTUR, 5);
  for (const [dx, dy] of [[100, -40], [140, -60], [180, -40], [120, -20], [160, -20]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 20, 10, 0.3, 0, Math.PI * 2); boya(ctx, '#e8a850', KONTUR, 3); }
  ctx.restore();
}

// ---------------------------------------------------------------- saray terası (akşam): korkuluk, sütunlar, uzakta Nil ve piramitler
const TRS = { zemin: 1560 };
function sarayTeras(ctx, t) {
  gokyuzu(ctx, 1080, 0.45, t, 4);
  for (const [x, h, w] of [[180, 220, 260], [440, 150, 180]]) { ctx.beginPath(); ctx.moveTo(x - w, 1080); ctx.lineTo(x, 1080 - h); ctx.lineTo(x + w, 1080); ctx.closePath(); boya(ctx, '#7a6a8a', null, 0); }
  ctx.fillStyle = '#4a5a8a'; ctx.fillRect(-700, 1080, W + 1400, 80);
  ctx.fillStyle = '#3a3e5a'; ctx.fillRect(-700, 1160, W + 1400, 200);
  for (const x of [-40, 1120]) { ctx.beginPath(); ctx.rect(x - 70, 200, 140, TRS.zemin - 200); boya(ctx, '#d6b67c', KONTUR, 6); ctx.fillStyle = '#3a8a7a'; ctx.fillRect(x - 70, 700, 140, 16); }
  ctx.fillStyle = '#c9a46e'; ctx.fillRect(-700, TRS.zemin, W + 1400, 1400);
  ctx.beginPath(); ctx.moveTo(-700, TRS.zemin); ctx.lineTo(W + 700, TRS.zemin); boya(ctx, null, KONTUR, 6);
}
function terasKorkuluk(ctx) {
  ctx.beginPath(); ctx.rect(-700, 1330, W + 1400, 40); boya(ctx, '#e2c48e', KONTUR, 6);
  for (let x = -660; x < W + 700; x += 90) { ctx.beginPath(); ctx.roundRect(x, 1370, 40, TRS.zemin - 1370, 10); boya(ctx, '#d6b67c', KONTUR, 4); }
}

// ---------------------------------------------------------------- ofis: açık duvar, pencere, raf, kapı (sağda), saat ayrı çizilir
const OFS = { zemin: 1560, oturak: 1390 };
function ofis(ctx, t, kapiAcik = 0) {
  ctx.fillStyle = '#e6ecee'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#cfd8dc'; ctx.fillRect(-700, 1180, W + 1400, OFS.zemin - 1180);
  ctx.beginPath(); ctx.moveTo(-700, 1180); ctx.lineTo(W + 700, 1180); boya(ctx, null, rgba(KONTUR, 0.5), 4);
  // pencere (sol): şehir
  ctx.beginPath(); ctx.rect(-160, 380, 400, 480); boya(ctx, '#bfe0f0', KONTUR, 7);
  for (const [x, w, h] of [[-140, 90, 260], [-40, 110, 340], [80, 80, 220], [170, 60, 300]]) { ctx.fillStyle = '#9cb8cc'; ctx.fillRect(x, 860 - h, w, h); }
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, 380); ctx.lineTo(40, 860); ctx.moveTo(-160, 620); ctx.lineTo(240, 620); ctx.stroke();
  // raf
  ctx.beginPath(); ctx.rect(300, 760, 300, 300); boya(ctx, '#b8865a', KONTUR, 6);
  for (const y of [860, 960]) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(300, y, 300, 10); }
  const kr = ['#3e7ab0', '#c0444e', '#5fb84a', '#f2c14e', '#8a5a9a'];
  for (let k = 0; k < 12; k++) { const x = 315 + (k % 6) * 46, y = [860, 960][Math.floor(k / 6)]; ctx.beginPath(); ctx.rect(x, y - 80, 34, 80); boya(ctx, kr[k % 5], rgba(KONTUR, 0.7), 3); }
  // kapı (sağ)
  ctx.beginPath(); ctx.rect(860, 760, 280, 800); boya(ctx, '#3a4250', KONTUR, 7);
  ctx.save(); ctx.translate(860, 760); ctx.scale(1 - 0.75 * kapiAcik, 1);
  ctx.beginPath(); ctx.rect(0, 0, 280, 800); boya(ctx, '#d8c8a8', KONTUR, 7);
  ctx.beginPath(); ctx.rect(40, 60, 200, 240); boya(ctx, '#bfe0f0', KONTUR, 5);
  daire(ctx, 240, 430, 15, '#9aa0a8', 4);
  ctx.restore();
  // zemin
  ctx.fillStyle = '#b8a48a'; ctx.fillRect(-700, OFS.zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.15); ctx.lineWidth = 4; for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, OFS.zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, OFS.zemin); ctx.lineTo(W + 700, OFS.zemin); boya(ctx, null, KONTUR, 6);
}
// masa: oturan kişiden sonra (önünü kapatır); üstünde dizüstü ve kâğıtlar
function ofisMasa(ctx, x0 = 60, x1 = 700) {
  ctx.beginPath(); ctx.rect(x0, 1290, x1 - x0, 34); boya(ctx, '#8a5a3a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 20, 1324, x1 - x0 - 40, OFS.zemin - 1324); boya(ctx, '#a06a44', KONTUR, 6);
  ctx.beginPath(); ctx.rect(x0 + 60, 1370, x1 - x0 - 120, 120); boya(ctx, null, rgba(KONTUR, 0.4), 4);
  ctx.beginPath(); ctx.moveTo(x1 - 260, 1290); ctx.lineTo(x1 - 230, 1170); ctx.lineTo(x1 - 60, 1170); ctx.lineTo(x1 - 40, 1290); ctx.closePath(); boya(ctx, '#5a6270', KONTUR, 5);
  ctx.beginPath(); ctx.ellipse(x0 + 130, 1284, 60, 10, 0, 0, Math.PI * 2); boya(ctx, '#f4f2ec', KONTUR, 4);
}
// duvar saati
function duvarSaati(ctx, x, y, r, saat, dakika) {
  daire(ctx, x, y, r, '#ffffff', 7); daire(ctx, x, y, r - 14, null, 3);
  ctx.strokeStyle = KONTUR; ctx.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 26), y - Math.cos(a) * (r - 26)); ctx.lineTo(x + Math.sin(a) * (r - 16), y - Math.cos(a) * (r - 16)); ctx.stroke(); }
  const as = (saat % 12 + dakika / 60) * Math.PI / 6, ad = dakika * Math.PI / 30;
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(as) * r * 0.5, y - Math.cos(as) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ad) * r * 0.72, y - Math.cos(ad) * r * 0.72); ctx.stroke();
  daire(ctx, x, y, 8, KONTUR, 0);
}
// ofis binası önü
function ofisDis(ctx, t) {
  const g = ctx.createLinearGradient(0, -500, 0, 600); g.addColorStop(0, '#9cc6e4'); g.addColorStop(1, '#e2eef2');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 1400);
  ctx.beginPath(); ctx.rect(-700, 200, W + 1400, OFS.zemin - 200); boya(ctx, '#c8ccd2', KONTUR, 7);
  for (let y = 260; y < 1000; y += 180) for (let x = -640; x < W + 700; x += 200) { ctx.beginPath(); ctx.rect(x, y, 150, 130); boya(ctx, '#a8cce0', rgba(KONTUR, 0.6), 4); }
  // cam giriş
  ctx.beginPath(); ctx.rect(560, 1020, 420, OFS.zemin - 1020); boya(ctx, '#5a6270', KONTUR, 7);
  for (const x of [580, 780]) { ctx.beginPath(); ctx.rect(x, 1040, 180, OFS.zemin - 1060); boya(ctx, '#bcdcec', KONTUR, 5); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x + 20, OFS.zemin - 40); ctx.lineTo(x + 110, 1060); ctx.lineTo(x + 140, 1060); ctx.lineTo(x + 50, OFS.zemin - 40); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(1040, OFS.zemin); ctx.lineTo(1020, OFS.zemin - 150); ctx.lineTo(1160, OFS.zemin - 150); ctx.lineTo(1140, OFS.zemin); ctx.closePath(); boya(ctx, '#7a8088', KONTUR, 5);
  daireKumesi(ctx, [[1090, OFS.zemin - 240, 80], [1030, OFS.zemin - 200, 56], [1150, OFS.zemin - 200, 56]], '#6aa056', 5);
  ctx.fillStyle = '#d6d2ca'; ctx.fillRect(-700, OFS.zemin, W + 1400, 260);
  ctx.beginPath(); ctx.moveTo(-700, OFS.zemin); ctx.lineTo(W + 700, OFS.zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = '#6a6e76'; ctx.fillRect(-700, OFS.zemin + 260, W + 1400, 1200);
}
