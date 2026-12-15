// SALI GÜNÜNÜN GEREKSİZLİĞİ — arka plan: balkon tavanı, kiriş, sıva duvar, büyük pencere, karşı apartman, gökyüzü
// Kamera telefonla aşağıdan yukarı bakıyor (orijinal videodaki kadraj).
const ARKA_CIZGI = '#4b3a33';
const P = (x, y) => [x * W, y * H];

// pencere camının kapladığı alan (gökyüzü + apartman burada görünür)
const CAM = [P(-0.02, 0.300), P(0.548, 0.352), P(0.548, 1.02), P(-0.02, 1.02)];

function gokCiz(ctx, t) {
  const g = ctx.createLinearGradient(0, 0.30 * H, 0, 0.62 * H);
  g.addColorStop(0, '#bfe0f5'); g.addColorStop(0.55, '#e3f2fb'); g.addColorStop(1, '#f7fbfd');
  ctx.fillStyle = g; ctx.fillRect(0, 0.28 * H, 0.56 * W, 0.78 * H);
  // yavaş kayan bulutlar
  const bulutlar = [[0.05, 0.395, 1.0], [0.36, 0.43, 0.8], [0.62, 0.38, 1.2], [0.9, 0.47, 0.7]];
  for (const [x0, y, s] of bulutlar) {
    const x = ((x0 + t * 0.006) % 1.2 - 0.15) * W * 0.7;
    bulut(ctx, x, y * H, 120 * s);
  }
}
function bulut(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  for (const [dx, dy, rr] of [[0, 0, 0.55], [0.5, -0.18, 0.5], [1.0, 0.02, 0.45], [-0.45, 0.08, 0.38], [0.45, 0.16, 0.5]]) {
    ctx.moveTo(x + dx * r + rr * r, y + dy * r); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.fillStyle = 'rgba(205,225,240,0.45)';
  ctx.beginPath(); ctx.ellipse(x + 0.3 * r, y + 0.33 * r, 0.95 * r, 0.16 * r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// karşı apartman (pencereden görünen, turuncu kuşaklı)
function apartmanCiz(ctx) {
  ctx.save();
  // arka blok (açık yan cephe)
  ctx.beginPath(); duzYol(ctx, [P(0.395, 0.520), P(0.50, 0.505), P(0.50, 1.02), P(0.395, 1.02)]);
  boya(ctx, '#e9e2d8', ARKA_CIZGI, 3);
  ctx.fillStyle = 'rgba(160,150,140,0.25)';
  for (let k = 0; k < 6; k++) { const y = 0.56 + k * 0.08; ctx.fillRect(0.405 * W, y * H, 0.085 * W, 0.012 * H); }
  // ana blok
  const sol = -0.03, sag = 0.405, ust = 0.548;
  ctx.beginPath(); duzYol(ctx, [P(sol, ust), P(sag, ust - 0.006), P(sag, 1.02), P(sol, 1.02)]);
  boya(ctx, '#f4ede2', ARKA_CIZGI, 3);
  // çatı kutuları
  for (const [x0, x1] of [[0.10, 0.19], [0.27, 0.37]]) {
    ctx.beginPath(); duzYol(ctx, [P(x0, ust - 0.022), P(x1, ust - 0.024), P(x1, ust - 0.004), P(x0, ust - 0.002)]);
    boya(ctx, '#d9d2c8', ARKA_CIZGI, 3);
    ctx.fillStyle = '#5d6672'; ctx.fillRect((x0 + 0.012) * W, (ust - 0.018) * H, (x1 - x0 - 0.024) * W, 0.008 * H);
  }
  // korniş
  ctx.beginPath(); duzYol(ctx, [P(sol, ust), P(sag + 0.01, ust - 0.007), P(sag + 0.01, ust + 0.006), P(sol, ust + 0.013)]);
  boya(ctx, '#ffffff', ARKA_CIZGI, 3);
  // turuncu kuşak (üst kat)
  ctx.beginPath(); duzYol(ctx, [P(sol, ust + 0.013), P(sag, ust + 0.006), P(sag, 0.655), P(sol, 0.662)]);
  boya(ctx, '#e8955e', null, 0);
  ctx.fillStyle = 'rgba(190,100,50,0.25)'; ctx.fillRect(sol * W, 0.645 * H, (sag - sol) * W, 0.016 * H);
  // pencereler (Fransız balkonlu)
  const katlar = [0.585, 0.675, 0.765, 0.855, 0.945];
  for (const y of katlar) for (const [x0, x1] of [[0.035, 0.16], [0.24, 0.37]]) pencere(ctx, x0, y, x1, y + 0.058);
  ctx.restore();
}
function pencere(ctx, x0, y0, x1, y1) {
  ctx.beginPath(); duzYol(ctx, [P(x0 - 0.006, y0 - 0.004), P(x1 + 0.006, y0 - 0.005), P(x1 + 0.006, y1 + 0.006), P(x0 - 0.006, y1 + 0.006)]);
  boya(ctx, '#ffffff', null, 0);
  ctx.beginPath(); duzYol(ctx, [P(x0, y0), P(x1, y0 - 0.001), P(x1, y1), P(x0, y1)]);
  const g = ctx.createLinearGradient(x0 * W, y0 * H, x1 * W, y1 * H);
  g.addColorStop(0, '#5b6878'); g.addColorStop(1, '#3d4654');
  boya(ctx, g, '#2b2f36', 3);
  // camda gökyüzü yansıması
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(190,220,240,0.35)';
  ctx.beginPath(); duzYol(ctx, [P(x0, y0 + 0.02), P(x0 + 0.05, y0), P(x0 + 0.08, y0), P(x0, y0 + 0.04)]); ctx.fill();
  ctx.restore();
  // beyaz korkuluk ızgarası
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.beginPath();
  const ry = y0 + (y1 - y0) * 0.42;
  ctx.moveTo(x0 * W, ry * H); ctx.lineTo(x1 * W, ry * H);
  ctx.moveTo(x0 * W, y1 * H - 6); ctx.lineTo(x1 * W, y1 * H - 6);
  for (let k = 1; k < 6; k++) { const x = kar(x0, x1, k / 6); ctx.moveTo(x * W, ry * H); ctx.lineTo(x * W, y1 * H - 6); }
  ctx.stroke();
  ctx.setLineDash([6, 8]); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x0 * W, (ry + (y1 - ry) / 2) * H); ctx.lineTo(x1 * W, (ry + (y1 - ry) / 2) * H); ctx.stroke();
  ctx.setLineDash([]);
}

function siva(ctx, yolFn, taban, golge, tohum) {
  ctx.save(); ctx.beginPath(); yolFn(); ctx.clip();
  const r = rastgele(tohum);
  for (let i = 0; i < 2600; i++) {
    const x = r() * W, y = r() * H, s = 1.5 + r() * 3.5;
    ctx.fillStyle = r() < 0.55 ? rgba(golge, 0.18 + r() * 0.2) : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(x, y, s, s * (0.6 + r() * 0.5), r() * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// sabit katman (camın içi şeffaf kalır, gökyüzü her kare altına çizilir)
function arkaplanOlustur() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // apartman (gökyüzü sonradan altına)
  ctx.save(); ctx.beginPath(); duzYol(ctx, CAM); ctx.clip();
  apartmanCiz(ctx);
  // cam parlaması
  ctx.globalCompositeOperation = 'source-atop';
  for (const [x, w, a] of [[0.06, 0.07, 0.22], [0.19, 0.025, 0.18], [0.33, 0.05, 0.16]]) {
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath(); duzYol(ctx, [P(x + 0.2, 0.3), P(x + 0.2 + w, 0.3), P(x + w - 0.08, 1.02), P(x - 0.08, 1.02)]); ctx.fill();
  }
  ctx.restore();

  // pencere doğramaları
  ctx.beginPath(); duzYol(ctx, [P(0.468, 0.345), P(0.478, 0.346), P(0.478, 1.02), P(0.468, 1.02)]); boya(ctx, '#cfd4da', ARKA_CIZGI, 2);
  ctx.beginPath(); duzYol(ctx, [P(-0.02, 0.298), P(0.56, 0.350), P(0.56, 0.371), P(-0.02, 0.320)]); boya(ctx, '#353a42', '#1e2126', 3);
  ctx.beginPath(); duzYol(ctx, [P(0.528, 0.352), P(0.556, 0.355), P(0.556, 1.02), P(0.528, 1.02)]); boya(ctx, '#353a42', '#1e2126', 3);
  // camın önündeki eğik direk ve ip
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1f2227'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(...P(0.272, 0.292)); ctx.lineTo(...P(-0.01, 0.96)); ctx.stroke();
  ctx.strokeStyle = '#4a5059'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(...P(0.270, 0.296)); ctx.lineTo(...P(-0.012, 0.962)); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,46,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([4, 9]);
  ctx.beginPath(); ctx.moveTo(...P(0.286, 0.30)); ctx.lineTo(...P(0.03, 0.985)); ctx.stroke(); ctx.setLineDash([]);

  // sıva duvar (sağ)
  const duvar = () => duzYol(ctx, [P(0.556, 0.352), P(0.87, 0.432), P(0.905, 0.452), P(1.02, 0.452), P(1.02, 1.02), P(0.556, 1.02)]);
  ctx.beginPath(); duvar();
  const gd = ctx.createLinearGradient(0.556 * W, 0, W, 0);
  gd.addColorStop(0, '#ece3d4'); gd.addColorStop(0.7, '#e0d4c0'); gd.addColorStop(1, '#cdbfa8');
  boya(ctx, gd, null, 0);
  siva(ctx, duvar, '#e4d8c6', '#a8977c', 11);
  // duvar köşesindeki gölge (tavan altı)
  ctx.save(); ctx.beginPath(); duvar(); ctx.clip();
  const gg = ctx.createLinearGradient(0, 0.35 * H, 0, 0.47 * H);
  gg.addColorStop(0, 'rgba(120,95,70,0.35)'); gg.addColorStop(1, 'rgba(120,95,70,0)');
  ctx.fillStyle = gg; ctx.fillRect(0.55 * W, 0.34 * H, 0.5 * W, 0.14 * H);
  ctx.restore();
  ctx.beginPath(); duvar(); boya(ctx, null, ARKA_CIZGI, 3);

  // sağdaki küçük pencere girintisi
  ctx.beginPath(); duzYol(ctx, [P(0.905, 0.452), P(1.02, 0.452), P(1.02, 0.66), P(0.93, 0.645)]);
  boya(ctx, '#3a3f47', '#1e2126', 3);
  ctx.beginPath(); duzYol(ctx, [P(0.935, 0.47), P(1.02, 0.47), P(1.02, 0.63), P(0.95, 0.622)]);
  boya(ctx, '#7f8c99', null, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); duzYol(ctx, [P(0.96, 0.48), P(0.99, 0.48), P(0.965, 0.6), P(0.952, 0.6)]); ctx.fill();
  ctx.beginPath(); duzYol(ctx, [P(0.87, 0.432), P(0.905, 0.452), P(0.93, 0.645), P(0.905, 0.66)]); boya(ctx, '#d8ccb8', ARKA_CIZGI, 3);

  // kiriş / kolon alt yüzü (krem)
  const kiris = () => duzYol(ctx, [P(0.672, -0.02), P(1.02, -0.02), P(1.02, 0.30), P(0.905, 0.452), P(0.87, 0.432), P(0.556, 0.352)]);
  ctx.beginPath(); kiris();
  const gk = ctx.createLinearGradient(0.6 * W, 0, 0.95 * W, 0.4 * H);
  gk.addColorStop(0, '#f4ecdf'); gk.addColorStop(1, '#e2d5c1');
  boya(ctx, gk, null, 0);
  siva(ctx, kiris, '#efe6d8', '#b2a189', 23);
  // kirişin yan yüzü (köşeden aşağı inen açık şerit)
  ctx.beginPath(); duzYol(ctx, [P(1.02, 0.27), P(1.02, 0.30), P(0.905, 0.452), P(0.888, 0.44)]); boya(ctx, '#fbf6ee', null, 0);
  ctx.beginPath(); kiris(); boya(ctx, null, ARKA_CIZGI, 3);
  // tavan ile kiriş arasındaki köşe şeridi
  ctx.beginPath(); duzYol(ctx, [P(0.672, -0.02), P(0.700, -0.02), P(0.578, 0.356), P(0.556, 0.352)]); boya(ctx, '#d7c6ac', ARKA_CIZGI, 2);

  // tavan (kiremit rengi)
  const tavan = () => duzYol(ctx, [P(-0.02, -0.02), P(0.672, -0.02), P(0.556, 0.352), P(-0.02, 0.298)]);
  ctx.beginPath(); tavan();
  const gt = ctx.createLinearGradient(0, 0, 0.3 * W, 0.36 * H);
  gt.addColorStop(0, '#7c3d2b'); gt.addColorStop(0.55, '#a65a40'); gt.addColorStop(1, '#c8805f');
  boya(ctx, gt, null, 0);
  siva(ctx, tavan, '#a65a40', '#5e2a1d', 37);
  // pencereden vuran ışık
  ctx.save(); ctx.beginPath(); tavan(); ctx.clip();
  const gi = ctx.createRadialGradient(0.25 * W, 0.33 * H, 10, 0.25 * W, 0.33 * H, 0.45 * W);
  gi.addColorStop(0, 'rgba(255,200,160,0.35)'); gi.addColorStop(1, 'rgba(255,200,160,0)');
  ctx.fillStyle = gi; ctx.fillRect(0, 0, W, 0.4 * H);
  ctx.restore();
  ctx.beginPath(); tavan(); boya(ctx, null, '#4a2219', 3);
  return c;
}

function arkaplanCiz(ctx, t, ARKA) {
  ctx.save(); ctx.beginPath(); duzYol(ctx, CAM); ctx.clip(); gokCiz(ctx, t); ctx.restore();
  ctx.drawImage(ARKA, 0, 0);
}
