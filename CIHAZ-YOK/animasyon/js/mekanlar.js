// CİHAZ YOK — mekânlar: stand-up sahnesi (kırmızı perde), devlet hastanesi (dış, muayene odası, koridor, danışma).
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

// ---------------------------------------------------------------- stand-up sahnesi: perde, spot, tabure
function standupSahne(ctx, t, renk = ['#5a1620', '#7a2430', '#3e0e16'], zemin = 1560) {
  ctx.fillStyle = renk[2]; ctx.fillRect(-700, -700, W + 1400, 2600);
  for (let x = -680; x < W + 700; x += 80) {
    const g = ctx.createLinearGradient(x, 0, x + 80, 0); g.addColorStop(0, renk[0]); g.addColorStop(0.45, renk[1]); g.addColorStop(1, renk[2]);
    ctx.fillStyle = g; ctx.fillRect(x, -700, 80, zemin + 700);
  }
  const sp = ctx.createRadialGradient(540, 950, 80, 540, 1000, 760); sp.addColorStop(0, 'rgba(255,235,200,0.30)'); sp.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = sp; ctx.fillRect(-700, -700, W + 1400, 2600);
  // arkada tabure
  ctx.beginPath(); ctx.roundRect(840, zemin - 330, 190, 34, 10); boya(ctx, '#b88a5a', KONTUR, 6);
  for (const x of [860, 1010]) tup(ctx, [[x, zemin - 300], [x + (x < 900 ? -14 : 14), zemin]], 16, '#9a7048');
  ctx.beginPath(); ctx.moveTo(870, zemin - 140); ctx.lineTo(1000, zemin - 140); boya(ctx, null, '#9a7048', 10);
  ctx.fillStyle = '#2a2224'; ctx.fillRect(-700, zemin, W + 1400, 1200);
  ctx.strokeStyle = '#231c1e'; ctx.lineWidth = 5; for (let k = 1; k < 8; k++) { const y = zemin + 22 * k + 5 * k * k; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(W + 700, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, KONTUR, 6);
  ctx.fillStyle = 'rgba(255,235,200,0.10)'; ctx.beginPath(); ctx.ellipse(540, zemin + 200, 420, 80, 0, 0, Math.PI * 2); ctx.fill();
}
// elde tutulan mikrofon (kablolu)
const mikrofonEl = (c, el, R) => {
  c.save(); c.translate(el[0], el[1]); c.rotate(-0.08);
  c.strokeStyle = '#1a1a1e'; c.lineWidth = 0.07 * R; c.beginPath(); c.moveTo(0, 0.45 * R); c.quadraticCurveTo(0.1 * R, 3 * R, -0.3 * R, 6 * R); c.stroke();
  tup(c, [[0, 0.45 * R], [0, -0.75 * R]], 0.2 * R, '#2b2b30');
  c.beginPath(); c.ellipse(0, -0.98 * R, 0.27 * R, 0.3 * R, 0, 0, Math.PI * 2); boya(c, '#b9bdc4', KONTUR, LW * 0.8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(70,70,80,0.45)'; c.lineWidth = 0.03 * R;
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 0.08 * R, -1.3 * R); c.lineTo(k * 0.08 * R, -0.66 * R); c.stroke(); c.beginPath(); c.moveTo(-0.3 * R, -0.98 * R + k * 0.08 * R); c.lineTo(0.3 * R, -0.98 * R + k * 0.08 * R); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.1 * R, -1.08 * R, 0.07 * R, 0.1 * R, -0.4, 0, Math.PI * 2); c.fill();
  c.restore();
  c.beginPath(); c.roundRect(-0.15 * R, -0.75 * R, 0.3 * R, 0.1 * R, 0.03 * R); boya(c, '#1f1f24', KONTUR, LW * 0.5);
  c.restore();
};
// ---------------------------------------------------------------- devlet hastanesi (dış)
const HST = { zemin: 1600 };
function hastaneDis(ctx, t) {
  const g = ctx.createLinearGradient(0, -700, 0, 900); g.addColorStop(0, '#8cc8ec'); g.addColorStop(1, '#d8eef6');
  ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 2400);
  ctx.beginPath(); ctx.rect(-160, 260, 1400, 1340); boya(ctx, '#e8e2d4', KONTUR, 7);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = -110 + c * 230, y = 330 + r * 230; if (r === 2 && c > 1 && c < 4) continue; ctx.beginPath(); ctx.rect(x, y, 150, 150); boya(ctx, '#bfe0f0', KONTUR, 6); ctx.strokeStyle = KONTUR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 75, y); ctx.lineTo(x + 75, y + 150); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(250, 120, 580, 120, 16); boya(ctx, '#3e6fb0', KONTUR, 7);
  yaziKonturlu(ctx, 'DEVLET HASTANESİ', 540, 182, 60, '#ffffff', 0);
  // kırmızı artı
  ctx.fillStyle = '#e2504f'; ctx.fillRect(500, 1000, 80, 24); ctx.fillRect(528, 972, 24, 80);
  // kapı (otomatik cam)
  ctx.beginPath(); ctx.rect(330, 1100, 420, 500); boya(ctx, '#9ccbe0', KONTUR, 7);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540, 1100); ctx.lineTo(540, 1600); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(350, 1120, 60, 460); ctx.fillRect(560, 1120, 60, 460);
  ctx.fillStyle = '#b8b2a6'; ctx.fillRect(-700, HST.zemin, W + 1400, 1200);
  ctx.beginPath(); ctx.moveTo(-700, HST.zemin); ctx.lineTo(W + 700, HST.zemin); boya(ctx, null, KONTUR, 6);
}
// ---------------------------------------------------------------- iç mekân: nane yeşili duvar, zemin karoları
function hastaneIc(ctx, t, zemin = HST.zemin) {
  ctx.fillStyle = '#d6ede4'; ctx.fillRect(-700, -700, W + 1400, 3200);
  ctx.fillStyle = '#c3e2d6'; ctx.fillRect(-700, 1080, W + 1400, zemin - 1080);
  ctx.beginPath(); ctx.rect(-700, 1068, W + 1400, 18); boya(ctx, '#a9d3c4', KONTUR, 5);
  ctx.fillStyle = '#e6e2d8'; ctx.fillRect(-700, zemin, W + 1400, 1400);
  ctx.strokeStyle = rgba(KONTUR, 0.18); ctx.lineWidth = 4;
  for (let x = -660; x < W + 700; x += 140) { ctx.beginPath(); ctx.moveTo(x, zemin); ctx.lineTo(x - 60, 2600); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-700, zemin); ctx.lineTo(W + 700, zemin); boya(ctx, null, rgba(KONTUR, 0.6), 5);
}
function tabela(ctx, x, y, w, metin, renk = '#ffffff', yazi = '#3f8f8a', boy = 50) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 48, w, 96, 16); boya(ctx, renk, KONTUR, 6);
  yaziKonturlu(ctx, metin, x, y + 2, boy, yazi, 0);
}
// muayene odası: masa, pencere, duvarda cihazın boş yeri (kesikli çerçeve)
function muayene(ctx, t, bosYer = 1) {
  hastaneIc(ctx, t);
  ctx.beginPath(); ctx.rect(-60, 320, 330, 420); boya(ctx, '#f6fbff', KONTUR, 7);
  ctx.save(); ctx.beginPath(); ctx.rect(-60, 320, 330, 420); ctx.clip(); ctx.fillStyle = '#bfe3f5'; ctx.fillRect(-60, 320, 330, 420);
  for (let y = 338; y < 740; y += 34) { ctx.beginPath(); ctx.rect(-60, y, 330, 16); boya(ctx, '#f4f1ea', rgba(KONTUR, 0.55), 2); }
  ctx.restore(); ctx.beginPath(); ctx.rect(-60, 320, 330, 420); boya(ctx, null, KONTUR, 7);
  tabela(ctx, 540, 200, 400, 'POLİKLİNİK');
  if (bosYer > 0) {
    ctx.save(); ctx.globalAlpha = bosYer; ctx.setLineDash([26, 18]); ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 7;
    ctx.strokeRect(700, 420, 330, 560); ctx.setLineDash([]);
    yaziKonturlu(ctx, 'CİHAZ', 865, 700, 54, rgba(KONTUR, 0.45), 0); ctx.restore();
  }
}
function doktorMasasi(ctx, x0, x1, y) {
  ctx.beginPath(); ctx.rect(x0, y, x1 - x0, 40); boya(ctx, '#c48a55', KONTUR, 7);
  ctx.beginPath(); ctx.rect(x0 + 20, y + 40, x1 - x0 - 40, HST.zemin - y - 40); boya(ctx, '#b07a48', KONTUR, 7);
  ctx.beginPath(); ctx.roundRect(x1 - 200, y - 150, 150, 110, 8); boya(ctx, '#3a3f4a', KONTUR, 5); ctx.fillStyle = '#9ccbe0'; ctx.fillRect(x1 - 188, y - 138, 126, 84);
  tup(ctx, [[x1 - 125, y - 40], [x1 - 125, y]], 14, '#3a3f4a');
}
// koridor: yön tabelaları (hangi hastane?)
function koridor(ctx, t) {
  hastaneIc(ctx, t);
  for (const x of [-120, 900]) { ctx.beginPath(); ctx.rect(x, 560, 300, 1040); boya(ctx, '#f2ece0', KONTUR, 7); ctx.beginPath(); ctx.rect(x + 40, 620, 220, 980); boya(ctx, '#b9d6e6', KONTUR, 5); }
  // bekleme sandalyeleri
  for (let k = 0; k < 4; k++) { const x = 250 + k * 150; ctx.beginPath(); ctx.roundRect(x, 1300, 120, 110, 18); boya(ctx, '#3e6fb0', KONTUR, 6); tup(ctx, [[x + 60, 1410], [x + 60, 1480]], 14, '#6a6e78'); }
  ctx.beginPath(); ctx.rect(230, 1480, 620, 20); boya(ctx, '#6a6e78', KONTUR, 5);
}
// yön levhası: direk + oklar
function yonLevhasi(ctx, x, y, t, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa;
  tup(ctx, [[x, y], [x, HST.zemin]], 26, '#8a8e98');
  const ok = [['1. HASTANE', -1, '#5fa05a'], ['2. HASTANE', 1, '#c0644e'], ['3. HASTANE', -1, '#6a4a8a'], ['4. HASTANE', 1, '#c9a23a']];
  ok.forEach(([m, yon, renk], n) => {
    const yy = y + 40 + n * 120, aci = Math.sin(t * 0.8 + n) * 0.02;
    ctx.save(); ctx.translate(x, yy); ctx.rotate(aci); ctx.scale(yon, 1);
    ctx.beginPath(); ctx.moveTo(-20, -42); ctx.lineTo(260, -42); ctx.lineTo(310, 0); ctx.lineTo(260, 42); ctx.lineTo(-20, 42); ctx.closePath(); boya(ctx, renk, KONTUR, 6);
    ctx.scale(yon, 1); yaziKonturlu(ctx, m, yon * 140, 2, 40, '#ffffff', 0); ctx.restore();
  });
  ctx.restore();
}
// danışma bankosu
function danismaBanko(ctx, x0, x1, y) {
  ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, HST.zemin - y, [20, 20, 0, 0]); boya(ctx, '#f6f2ea', KONTUR, 7);
  ctx.fillStyle = '#3e6fb0'; ctx.fillRect(x0 + 10, y + 40, x1 - x0 - 20, 30);
  ctx.beginPath(); ctx.rect(x0 - 20, y - 30, x1 - x0 + 40, 36); boya(ctx, '#c48a55', KONTUR, 6);
}
// hastane yatağı / ev: hasta anne evde (battaniye)
