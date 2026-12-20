// AMELİYAT SABAHI — hastane odası, karanlık oda, WC koridoru, anlatıcı odası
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
// ---------------------------------------------------------------- hastane: nane yeşili duvar
const HST = { zemin: 1600 };
function hastaneIc(ctx, t, zemin = HST.zemin, karanlik = 0) {
  ctx.fillStyle = renkKar('#d6ede4', '#5a6e72', karanlik); ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = renkKar('#c3e2d6', '#4e6266', karanlik); ctx.fillRect(-700, 1080, W + 1400, zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, renkKar('#a9d3c4', '#40545a', karanlik), KONTUR, 5);
  ctx.fillStyle = renkKar('#ece8e0', '#6a6a66', karanlik); ctx.fillRect(-700, zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.16); ctx.lineWidth = 4;
  for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
}
// hasta odası (gece): pencere, kapı (sağ), yatak (sol), refakatçi koltuğu
function hastaOdasi(ctx, t, kapi = 0) {
  hastaneIc(ctx, t, HST.zemin, 0.45);
  ctx.beginPath(); ctx.rect(330, 400, 340, 400); boya(ctx, '#26305a', KONTUR, 7); daire(ctx, 600, 480, 30, '#f4ecc8', 4);
  ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(500, 400); ctx.lineTo(500, 800); ctx.stroke();
  // kapı: koridor ışığı
  ctx.beginPath(); ctx.rect(820, 700, 300, 900); ctx.fillStyle = '#fff4cc'; ctx.fill(); boya(ctx, null, KONTUR, 7);
  ctx.save(); ctx.translate(820, 700); ctx.scale(1 - 0.8 * kapi, 1); ctx.beginPath(); ctx.rect(0, 0, 300, 900); boya(ctx, '#9cb8b0', KONTUR, 7); daire(ctx, 260, 470, 14, '#d8dce2', 4); ctx.restore();
  if (kapi > 0.01) { ctx.fillStyle = `rgba(255,240,190,${0.3 * kapi})`; ctx.beginPath(); ctx.moveTo(820, 1600); ctx.lineTo(1120, 1600); ctx.lineTo(900, 2200); ctx.lineTo(300, 2200); ctx.closePath(); ctx.fill(); }
}
function yatakArka(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0 - 20, 1000, 40, 420, 14); boya(ctx, '#c8ccd4', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0, 1220, x1 - x0, 90, 30); boya(ctx, '#f4f6f8', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0 + 20, 1150, 200, 90, 40); boya(ctx, '#ffffff', KONTUR, 5);
}
function yatakOn(ctx, x0, x1) {
  ctx.beginPath(); ctx.rect(x0, 1300, x1 - x0, 40); boya(ctx, '#c8ccd4', KONTUR, 6);
  for (const x of [x0 + 30, x1 - 30]) { tup(ctx, [[x, 1340], [x, 1560]], 14, '#a8acb4'); daire(ctx, x, 1575, 22, '#4a4e58', 5); }
}
// karanlık oda: loş tavan lambası, camlı dolaplar, muayene sedyesi
function karanlikOda(ctx, t) {
  hastaneIc(ctx, t, HST.zemin, 0.75);
  for (const x0 of [-200, 760]) {
    ctx.beginPath(); ctx.rect(x0, 380, 400, 1220); boya(ctx, '#5a6a6e', KONTUR, 7);
    for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.rect(x0 + 24, 410 + r * 230, 352, 200); boya(ctx, 'rgba(150,200,220,0.45)', KONTUR, 5);
      for (let c = 0; c < 4; c++) { ctx.beginPath(); ctx.roundRect(x0 + 50 + c * 82, 450 + r * 230 + (c % 2) * 20, 40, 120, 8); boya(ctx, ['#8a9aa0', '#a0907a', '#7a8a9a', '#9a8a9a'][(r + c) % 4], KONTUR, 3.5); } }
  }
  tup(ctx, [[540, -100], [540, 200]], 6, '#3a3e48');
  ctx.beginPath(); ctx.moveTo(470, 260); ctx.lineTo(610, 260); ctx.lineTo(570, 200); ctx.lineTo(510, 200); ctx.closePath(); boya(ctx, '#e8d090', KONTUR, 5);
  const gl = ctx.createRadialGradient(540, 300, 20, 540, 600, 900); gl.addColorStop(0, 'rgba(255,230,160,0.4)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gl; ctx.fillRect(-300, 0, 1700, 1900);
}
// koridor + WC kapısı (sallanır)
function wcKoridor(ctx, t, salla = 0) {
  hastaneIc(ctx, t, HST.zemin, 0.2);
  ctx.beginPath(); ctx.roundRect(280, 320, 520, 44, 18); boya(ctx, '#fff6d8', KONTUR, 5);
  ctx.save(); ctx.translate(540, 1600); ctx.rotate(Math.sin(t * 22) * 0.006 * salla);
  ctx.beginPath(); ctx.rect(-200, -950, 400, 950); boya(ctx, '#f2ece0', KONTUR, 8);
  ctx.beginPath(); ctx.rect(-160, -900, 320, 900); boya(ctx, '#8ab8c8', KONTUR, 6);
  daire(ctx, 120, -460, 16, '#d8dce2', 4);
  ctx.beginPath(); ctx.roundRect(-90, -800, 180, 110, 16); boya(ctx, '#ffffff', KONTUR, 5); yaziKonturlu(ctx, 'WC', 0, -738, 66, '#3a6a8a', 0);
  ctx.restore();
}
// anlatıcının odası: sıcak duvar, raf, masa (önde), monitör
const MASA = { ust: 1500, oturak: 1560 };
function anlaticiOdasi(ctx, t) {
  ctx.fillStyle = '#d8c8e0'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#cebcd8'; for (let x = -660; x < W + 700; x += 130) ctx.fillRect(x, -700, 56, 2600);
  for (const y of [520, 820]) { ctx.beginPath(); ctx.rect(-100, y, 460, 24); boya(ctx, '#a8784e', KONTUR, 5); const rn = rastgele(y); let x = -80; while (x < 320) { const w = 30 + rn() * 24, h = 110 + rn() * 50; ctx.beginPath(); ctx.rect(x, y - h, w, h); boya(ctx, ['#9a4a3a', '#3a6a8a', '#6a8a4a', '#c8a04a', '#7a5a8a'][Math.floor(rn() * 5)], KONTUR, 3.5); x += w + 3; } }
  ctx.beginPath(); ctx.rect(760, 420, 280, 340); boya(ctx, '#f6efe2', KONTUR, 6); daire(ctx, 900, 590, 80, '#9cc8e6', 5); ctx.beginPath(); ctx.moveTo(840, 640); ctx.lineTo(960, 640); boya(ctx, null, KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(330, 800, 420, 640, 80); boya(ctx, '#3a3a44', KONTUR, 7);
}
function masaOn(ctx) {
  ctx.beginPath(); ctx.rect(-200, MASA.ust, 1480, 40); boya(ctx, '#8a6a4a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-180, MASA.ust + 40, 1440, 600); boya(ctx, '#6e5238', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(60, MASA.ust - 240, 300, 190, 14); boya(ctx, '#2a2e36', KONTUR, 6); tup(ctx, [[210, MASA.ust - 50], [210, MASA.ust]], 16, '#5a5e68');
  tup(ctx, [[880, MASA.ust], [880, MASA.ust - 120], [800, MASA.ust - 250]], 12, '#3a3a40');
  ctx.save(); ctx.translate(790, MASA.ust - 270); ctx.rotate(-0.6); ctx.beginPath(); ctx.roundRect(-36, -70, 72, 140, 36); boya(ctx, '#2a2a30', KONTUR, 6); ctx.restore();
}
