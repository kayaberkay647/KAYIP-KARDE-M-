// YEŞİLİ GETİRİN — mekânlar: hastane hazırlık odası, anlatıcının çalışma odası, koridor.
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
// ---------------------------------------------------------------- hastane: nane yeşili duvar, zemin karoları
const HST = { zemin: 1600 };
function hastaneIc(ctx, t, zemin = HST.zemin) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-700, 1080, W + 1400, zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  ctx.fillStyle = '#ece8e0'; ctx.fillRect(-700, zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.16); ctx.lineWidth = 4;
  for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
}
// hazırlık odası: ilaç dolabı (sağ), monitör, perde; sol önde hasta yatağı
const ODA = { zemin: 1600, yatak: 1290 };
function hazirlikOdasi(ctx, t, yesilAlfa = 0, siseYok = false) {
  hastaneIc(ctx, t, ODA.zemin);
  // perde rayı + yeşil perde (sol arka)
  ctx.beginPath(); ctx.rect(-300, 330, 560, 16); boya(ctx, '#b8bcc4', KONTUR, 4);
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.roundRect(-290 + k * 90, 346, 90, 760, 30); boya(ctx, k % 2 ? '#8cc6b0' : '#9cd2bc', KONTUR, 5); }
  // ilaç dolabı (sağ)
  ctx.beginPath(); ctx.rect(800, 420, 330, 1180); boya(ctx, '#e8f2ee', KONTUR, 7);
  for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.rect(830, 460 + r * 190, 270, 160); boya(ctx, '#bfe3f0', KONTUR, 5);
    for (let c = 0; c < 4; c++) { const x = 860 + c * 62, renk = ['#e2504f', '#f0b030', '#7a9ac0', '#c08ad0'][(r + c) % 4]; ctx.beginPath(); ctx.roundRect(x, 520 + r * 190, 34, 80, 8); boya(ctx, renk, KONTUR, 4); } }
  // yeşil şişe (en altta, ayrı raf) — vurgulanınca yumuşak hale
  ctx.beginPath(); ctx.rect(830, 1060, 270, 180); boya(ctx, '#bfe3f0', KONTUR, 5);
  if (yesilAlfa > 0) { const g = ctx.createRadialGradient(965, 1150, 10, 965, 1150, 160); g.addColorStop(0, `rgba(140,230,120,${0.55 * yesilAlfa})`); g.addColorStop(1, 'rgba(140,230,120,0)'); ctx.fillStyle = g; ctx.fillRect(805, 990, 320, 320); }
  if (!siseYok) {
  ctx.beginPath(); ctx.roundRect(925, 1090, 80, 130, 14); boya(ctx, '#4cae4c', KONTUR, 5); ctx.beginPath(); ctx.rect(945, 1066, 40, 28); boya(ctx, '#f2efe8', KONTUR, 4); }
  ctx.beginPath(); ctx.rect(830, 1280, 270, 300); boya(ctx, '#d4e4de', KONTUR, 5);
  // monitör (orta arka)
  tup(ctx, [[600, 1600], [600, 900]], 14, '#8a8e98');
  ctx.beginPath(); ctx.roundRect(500, 640, 210, 160, 14); boya(ctx, '#3a3f4a', KONTUR, 6); ctx.fillStyle = '#1e2a2a'; ctx.fillRect(516, 656, 178, 128);
  ctx.strokeStyle = '#6ad89a'; ctx.lineWidth = 5; ctx.beginPath();
  for (let k = 0; k <= 34; k++) { const x = 520 + k * 5, u = ((k / 34) + t * 0.5) % 1; ctx.lineTo(x, 720 - (Math.abs(u - 0.5) < 0.03 ? 40 : 0)); } ctx.stroke();
}
// hasta yatağı (oturanın arkasında kalan şilte + başlık)
function yatakArka(ctx, x0, x1) {
  ctx.beginPath(); ctx.roundRect(x0 - 20, 1000, 40, 420, 14); boya(ctx, '#c8ccd4', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0, 1220, x1 - x0, 90, 30); boya(ctx, '#f4f6f8', KONTUR, 6);
  ctx.beginPath(); ctx.roundRect(x0 + 20, 1150, 200, 90, 40); boya(ctx, '#ffffff', KONTUR, 5);
}
function yatakOn(ctx, x0, x1) {
  ctx.beginPath(); ctx.rect(x0, 1300, x1 - x0, 40); boya(ctx, '#c8ccd4', KONTUR, 6);
  for (const x of [x0 + 30, x1 - 30]) { tup(ctx, [[x, 1340], [x, 1560]], 14, '#a8acb4'); daire(ctx, x, 1575, 22, '#4a4e58', 5); }
}
// anlatıcının odası: kitaplık, masa, dizüstü, mikrofon
const MASA = { ust: 1330, oturak: 1420 };
function anlaticiOdasi(ctx, t) {
  ctx.fillStyle = '#4a3a34'; ctx.fillRect(-700, -700, W + 1400, 3200);
  for (let r = 0; r < 6; r++) {
    const y = 120 + r * 220; ctx.beginPath(); ctx.rect(-200, y + 190, 1480, 26); boya(ctx, '#7a5a3e', KONTUR, 5);
    const rn = rastgele(7 + r); let x = -180;
    while (x < 1260) { const w = 34 + rn() * 30, h = 140 + rn() * 46; ctx.beginPath(); ctx.rect(x, y + 190 - h, w, h); boya(ctx, ['#8a3a3a', '#3a5a7a', '#5a7a4a', '#b08a3a', '#6a4a7a', '#d8cfc0'][Math.floor(rn() * 6)], KONTUR, 4); x += w + 4; }
  }
  ctx.fillStyle = 'rgba(30,20,16,0.35)'; ctx.fillRect(-700, -700, W + 1400, 3200);
  // koltuk sırtı
  ctx.beginPath(); ctx.roundRect(330, 780, 420, 640, 80); boya(ctx, '#2a2a30', KONTUR, 7);
}
function masaOn(ctx) {
  ctx.beginPath(); ctx.rect(-200, MASA.ust, 1480, 40); boya(ctx, '#8a6a4a', KONTUR, 7);
  ctx.beginPath(); ctx.rect(-180, MASA.ust + 40, 1440, 600); boya(ctx, '#6e5238', KONTUR, 7);
  // dizüstü (sol) + masa mikrofonu (sağ)
  ctx.beginPath(); ctx.moveTo(60, MASA.ust); ctx.lineTo(110, MASA.ust - 170); ctx.lineTo(330, MASA.ust - 170); ctx.lineTo(300, MASA.ust); ctx.closePath(); boya(ctx, '#9aa0aa', KONTUR, 6);
  daire(ctx, 210, MASA.ust - 90, 16, '#c8ccd4', 4);
  tup(ctx, [[860, MASA.ust], [860, MASA.ust - 120], [780, MASA.ust - 250]], 12, '#3a3a40');
  ctx.save(); ctx.translate(770, MASA.ust - 270); ctx.rotate(-0.6); ctx.beginPath(); ctx.roundRect(-36, -70, 72, 140, 36); boya(ctx, '#2a2a30', KONTUR, 6); ctx.restore();
}
// koridor (sedye çekimleri): kapılar, tavan lambaları
function koridor(ctx, t, kay = 0) {
  hastaneIc(ctx, t);
  ctx.save(); ctx.translate(-((t * kay) % 600), 0);
  for (let x = -600; x < W + 1200; x += 600) {
    ctx.beginPath(); ctx.rect(x + 60, 700, 300, 900); boya(ctx, '#f2ece0', KONTUR, 7);
    ctx.beginPath(); ctx.rect(x + 100, 760, 220, 840); boya(ctx, '#9cc8d8', KONTUR, 5);
    ctx.beginPath(); ctx.roundRect(x + 380, 300, 180, 40, 16); boya(ctx, '#fff6d8', KONTUR, 4);
  }
  ctx.restore();
}
function tabela(ctx, x, y, w, metin, renk = '#ffffff', yazi = '#3f8f8a', boy = 50) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 48, w, 96, 16); boya(ctx, renk, KONTUR, 6);
  yaziKonturlu(ctx, metin, x, y + 2, boy, yazi, 0);
}
