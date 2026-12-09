// 16 YAŞINDAYDIM 3. Bölüm — yeni eşyalar ve yakın çekimler: beşik (insert), hilal işlemeli kundak, karlı eşikte kundak,
// kapının altı (içeriden), yerde mum, kilitli odaya sabah ışığı (hava deliği + kapı altı).
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;
const KO = B.KO;

// yerde mum; yanik 0..1 (0: söndü, ince duman)
function mum(c, x, y, sc, t, yanik = 1) {
  sekil(c, elips(x, y, 34 * sc, 10 * sc), '#8a8a86', { lw: 2.5 });
  sekil(c, yuvarlakDik(x - 9 * sc, y - 60 * sc, 18 * sc, 60 * sc, 4 * sc), '#efe4c8', { lw: 2.5 });
  sekil(c, egri([[x - 9 * sc, y - 50 * sc], [x - 14 * sc, y - 30 * sc], [x - 10 * sc, y - 20 * sc]], false), 'rgba(0,0,0,0)', { lw: 4 * sc, kontur: '#efe4c8' });
  if (yanik > 0.02) {
    const f = A.titre(t, 1.3) * yanik, fy = y - 76 * sc;
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = radyalGrad(c, x, fy, 1, 18 * sc, [[0, 'rgba(255,250,220,1)'], [0.5, `rgba(255,190,90,${0.85 * f})`], [1, 'rgba(255,140,40,0)']]);
    c.beginPath(); c.ellipse(x, fy, 8 * sc * f, 18 * sc * f, 0, 0, 7); c.fill(); c.restore();
    isik(c, x, fy, 200 * sc, '#ffb050', 0.35 * f, 'screen');
  } else {
    c.save(); c.strokeStyle = rgba('#c8c8c8', 0.35); c.lineWidth = 3 * sc; c.beginPath(); c.moveTo(x, y - 62 * sc);
    for (let i = 1; i < 8; i++) c.lineTo(x + Math.sin(t * 3 + i) * 6 * sc, y - 62 * sc - i * 14 * sc); c.stroke(); c.restore();
  }
}
const mumAlev = (x, y, sc) => [x, y - 76 * sc];

// kilitli odaya sabah ışığı: arka duvarda yüksekte küçük hava deliği + eğik ışık huzmesi; kapı altından ince ışık
function havaDeligi(c, g = 1, t = 0, renk = '255,236,200') {
  const x = 700, y = 330;
  sekil(c, yuvarlakDik(x - 26, y - 16, 52, 32, 4), '#0c0a0a', { lw: 3 });
  if (g <= 0) return;
  c.save(); c.globalCompositeOperation = 'screen';
  c.fillStyle = dogrusalGrad(c, x, y, x - 260, 1650, [[0, `rgba(${renk},${0.32 * g})`], [1, `rgba(${renk},0)`]]);
  c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x - 170, 1650); c.lineTo(x - 420, 1650); c.closePath(); c.fill();
  const r = tohum(5); c.fillStyle = `rgba(255,240,210,${0.5 * g})`;
  for (let i = 0; i < 18; i++) { const f = (r() + t * 0.02 * (0.5 + r())) % 1; c.beginPath(); c.arc(lerp(x, x - 300, f) + (r() - 0.5) * 120, lerp(y, 1650, f), 1.5 + r() * 2, 0, 7); c.fill(); }
  c.restore();
  isik(c, x - 300, 1640, 380, '#' + renk.split(',').map((v) => (+v).toString(16).padStart(2, '0')).join(''), 0.25 * g, 'screen');
}
function kapiAltIsik(c, g = 1, golge = null) {
  if (g <= 0.01) return;
  const x0 = KO.kx + 6, x1 = KO.kx + KO.kw - 6, y = KO.zem;
  c.save(); c.globalCompositeOperation = 'screen';
  const gr = c.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, `rgba(255,190,100,${0.4 * g})`); gr.addColorStop(0.5, `rgba(255,200,110,${0.95 * g})`); gr.addColorStop(1, `rgba(255,190,100,${0.4 * g})`);
  c.fillStyle = gr; c.fillRect(x0, y - 8, x1 - x0, 8);
  c.fillStyle = dogrusalGrad(c, 0, y, 0, y + 200, [[0, `rgba(255,180,90,${0.35 * g})`], [1, 'rgba(255,180,90,0)']]);
  c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 + 160, y + 200); c.lineTo(x0 - 160, y + 200); c.closePath(); c.fill();
  c.restore();
  if (golge) { c.fillStyle = 'rgba(0,0,0,0.85)'; for (const gx of golge) c.fillRect(lerp(x0, x1, gx) - 16, y - 8, 32, 8); }
}

// karanlık taş zemin + duvar (insert arka planı)
function tasZemin(c, yUfuk = 1100) {
  M.duvar(c, -400, -400, W + 800, yUfuk + 400, '#3a342e');
  const r = tohum(77);
  for (let sy = -380; sy < yUfuk; sy += 90) for (let sx = -420 + (Math.round(sy) % 180 ? 70 : 0); sx < 1480; sx += 160 + r() * 40) { c.strokeStyle = rgba('#14100e', 0.5); c.lineWidth = 4; c.stroke(yuvarlakDik(sx, sy, 150, 80, 18)); }
  sekil(c, cokgen([[-400, yUfuk], [1480, yUfuk], [1480, 2400], [-400, 2400]]), '#2e2018', { kontur: false });
  c.save(); c.strokeStyle = rgba('#120a06', 0.5); c.lineWidth = 4; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(540 + i * 110, yUfuk); c.lineTo(540 + i * 330, 2400); c.stroke(); } c.restore();
}

// boş beşik (yakın çekim)
function besikYakin(c, s, o = {}) {
  tasZemin(c, 1150);
  B.besik(c, 560, 1560, 1.75, o.aci || 0);
}

// solmuş kundak örtüsü, köşesinde ipek hilal (yakın çekim)
function hilal(c, x, y, r, renk = '#e8c25a', lw = 9) {
  c.save(); c.strokeStyle = KONTUR; c.lineWidth = lw + 5; c.lineCap = 'round';
  const yol = () => { c.beginPath(); c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); c.arc(x + r * 0.42, y - r * 0.12, r * 0.78, Math.PI * 1.55, Math.PI * 0.45, true); c.closePath(); };
  yol(); c.stroke(); c.fillStyle = renk; c.fill();
  c.strokeStyle = rgba('#fff6d0', 0.6); c.lineWidth = 2; c.setLineDash([6, 6]); yol(); c.stroke(); c.restore();
}
function kundakYakin(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#20140e'; c.fillRect(-400, -400, W + 800, H + 800);
  // beşiğin tahtası (üstte) + kumaş
  for (let i = 0; i < 6; i++) sekil(c, yuvarlakDik(-300 + i * 300, -400, 70, 700, 10), '#7a4e30', { lw: 6 });
  sekil(c, egri([[-200, 300], [400, 220], [1300, 320], [1320, 2300], [-240, 2300]], true, 0.3), '#cdbfa6', { lw: 6, golge: (q) => {
    q.strokeStyle = rgba('#8a7a62', 0.5); q.lineWidth = 10; for (const [a, b] of [[300, 600], [900, 1100], [1400, 1500]]) { q.beginPath(); q.moveTo(-200, a); q.quadraticCurveTo(540, a + 160, 1300, b); q.stroke(); }
    q.strokeStyle = rgba('#b0a08a', 0.5); q.lineWidth = 4; for (let y = 400; y < 2300; y += 70) { q.beginPath(); q.moveTo(-200, y); q.lineTo(1300, y + 40); q.stroke(); }
    q.fillStyle = rgba('#6a5040', 0.18); for (let i = 0; i < 12; i++) { const r = tohum(i + 3); q.beginPath(); q.ellipse(r() * 1080, 400 + r() * 1600, 60 + r() * 100, 30 + r() * 60, r(), 0, 7); q.fill(); }
  } });
  // işleme: hilal + küçük yıldız + kenar sırması
  hilal(c, 600, 1040, 150);
  c.save(); c.translate(820, 880); c.strokeStyle = '#e8c25a'; c.lineWidth = 7; for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 36); c.stroke(); } c.restore();
  c.save(); c.strokeStyle = '#b8902e'; c.lineWidth = 6; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(-200, 1420); c.quadraticCurveTo(540, 1520, 1300, 1400); c.stroke(); c.restore();
  isik(c, 300, 600, 1200, '#ffb050', 0.3 * A.titre(t), 'screen');
}

// karlı eşikte kundak (dokuz yıl önce): kapı, taş basamak, fener, kar
function esikKundak(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#1a2030'; c.fillRect(-400, -400, W + 800, H + 800);
  // ahşap kapı
  sekil(c, yuvarlakDik(200, -200, 680, 1300, 8), '#4a3426', { lw: 8, golge: (q) => { q.strokeStyle = rgba('#1a100c', 0.6); q.lineWidth = 6; for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(200 + i * 136, -200); q.lineTo(200 + i * 136, 1100); q.stroke(); } } });
  sekil(c, elips(780, 560, 22, 22), '#8a8a8a', { lw: 4 });
  // basamak
  sekil(c, yuvarlakDik(60, 1080, 960, 160, 14), '#7a7266', { lw: 6 });
  sekil(c, cokgen([[-400, 1230], [1480, 1230], [1480, 2400], [-400, 2400]]), '#d8dde4', { kontur: false });
  // kar birikintisi basamakta
  sekil(c, egri([[60, 1092], [300, 1070], [700, 1080], [1020, 1094], [1020, 1110], [60, 1110]], true, 0.3), '#eef2f6', { lw: 4 });
  // kundak (bebek görünmez: sıkıca sarılı bohça)
  sekil(c, egri([[330, 1080], [360, 900], [540, 860], [730, 900], [760, 1080]], true, 0.4), '#cdbfa6', { lw: 6, golge: (q) => {
    q.strokeStyle = rgba('#8a7a62', 0.6); q.lineWidth = 6; q.beginPath(); q.moveTo(360, 960); q.quadraticCurveTo(540, 1010, 740, 950); q.stroke(); q.beginPath(); q.moveTo(380, 1040); q.quadraticCurveTo(560, 990, 740, 1040); q.stroke();
  } });
  hilal(c, 470, 1010, 30, '#e8c25a', 5);
  // yağan kar
  const r = tohum(8); c.fillStyle = 'rgba(240,244,250,0.85)';
  for (let i = 0; i < 90; i++) { const sp = 0.06 + r() * 0.06, x = (r() * 1400 - 160 + Math.sin(t + i) * 30), y = ((r() + t * sp) % 1) * 2200 - 200; c.beginPath(); c.arc(x, y, 2 + r() * 5, 0, 7); c.fill(); }
  // fener ışığı (sağ alttan)
  isik(c, 900, 1300, 1000, '#ffb050', 0.4 * A.titre(t), 'screen');
}

// kapının altı, içeriden (yakın çekim): ışık çizgisi ve iki ayağın gölgesi
function kapiAltiIc(c, s, o = {}) {
  const t = s.t, g = o.isik == null ? 1 : o.isik;
  B.tahtalar(c, '#2e2016', '#281c14');
  c.fillStyle = '#0a0606'; c.fillRect(-400, 1180, W + 800, 30);
  // zemin (bize doğru)
  sekil(c, cokgen([[-400, 1210], [1480, 1210], [1480, 2400], [-400, 2400]]), '#2a1c14', { kontur: false });
  c.save(); c.strokeStyle = rgba('#120a06', 0.6); c.lineWidth = 4; for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(540 + i * 80, 1210); c.lineTo(540 + i * 300, 2400); c.stroke(); } c.restore();
  if (g > 0.01) {
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = `rgba(255,196,110,${0.95 * g * A.titre(t, 0.7)})`; c.fillRect(-400, 1184, W + 800, 22);
    c.fillStyle = dogrusalGrad(c, 0, 1206, 0, 1900, [[0, `rgba(255,180,90,${0.45 * g})`], [1, 'rgba(255,180,90,0)']]); c.fillRect(-400, 1206, W + 800, 700);
    c.restore();
    for (const [gx, gk] of (o.ayak || [])) if (gk > 0) {
      c.fillStyle = `rgba(0,0,0,${0.92 * gk})`; c.fillRect(gx - 90, 1182, 180, 26);
      c.fillStyle = `rgba(0,0,0,${0.5 * gk})`; c.beginPath(); c.moveTo(gx - 90, 1206); c.lineTo(gx + 90, 1206); c.lineTo(gx + 260, 1900); c.lineTo(gx - 260, 1900); c.closePath(); c.fill();
    }
  }
}

module.exports = { mum, mumAlev, havaDeligi, kapiAltIsik, besikYakin, kundakYakin, esikKundak, kapiAltiIc, hilal, tasZemin };
