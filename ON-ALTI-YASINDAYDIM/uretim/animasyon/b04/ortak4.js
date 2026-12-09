// 16 YAŞINDAYDIM 4. Bölüm — yeni eşyalar ve mekânlar: sıvanın altındaki isim, anahtar halkası, kese, kırmızı toka,
// baba evinin kapısı (kış), karlı gece yolu (geçmiş), hava deliğinden donmuş dere.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('../b03/ortak3');
const { W, H, egri, elips, cokgen, sekil, karis, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

// kazınmış isim (duvar yakın çekimi üzerinde)
function kaziIsim(c, metin, x, y, sc, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(o.aci || -0.02);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '64px ElYazisi';
  c.lineWidth = o.taze ? 5 : 3; c.strokeStyle = rgba('#e8dcc4', o.a == null ? 0.6 : o.a); c.strokeText(metin, 0, 0); c.fillStyle = rgba('#1a1412', 0.35); c.fillText(metin, 0, 0);
  if (o.ciz) { c.strokeStyle = rgba('#d8ccb4', 0.28); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-10 + i * 50, -26); c.lineTo(30 + i * 50, 24); c.stroke(); } }
  c.restore();
}
// sıva dökülen duvar (yakın): dok 0..1 — sıva parça parça düşer, altında "ŞİRİN 16"
function sivaDuvar(c, s, o = {}) {
  const t = s.t, dok = o.dok || 0;
  M.duvar(c, -400, -400, W + 800, H + 1200, '#4a433c');
  const r = tohum(73);
  for (let sy = -380; sy < 2600; sy += 128) for (let sx = -420 + (Math.round(sy) % 256 ? 80 : 0); sx < 1480; sx += 220 + r() * 50) { c.strokeStyle = rgba('#1a1412', 0.45); c.lineWidth = 5; c.stroke(yuvarlakDik(sx, sy, 200, 112, 24)); }
  kaziIsim(c, 'ŞİRİN 16', 250, 960, 2.4, { a: 0.75 });
  // sıva: düzensiz açık renkli kabuk; parçalar sırayla düşer
  const P = [[150, 760, 300, 220], [440, 740, 260, 240], [660, 780, 240, 220], [160, 960, 260, 220], [420, 980, 300, 220], [700, 960, 260, 220], [250, 1150, 300, 160], [560, 1150, 300, 160]];
  P.forEach(([x, y, w, h], i) => {
    const f0 = i / P.length * 0.85, f = kis((dok - f0) / 0.18);
    if (f >= 1) return;
    const dy = f * f * 900, rot = f * (i % 2 ? 0.6 : -0.5);
    c.save(); c.translate(x + w / 2, y + h / 2 + dy); c.rotate(rot); c.globalAlpha = 1 - f * 0.3;
    const q = tohum(200 + i);
    sekil(c, egri([[-w / 2, -h / 2 + q() * 20], [0, -h / 2 - q() * 16], [w / 2, -h / 2 + q() * 20], [w / 2 + q() * 10, h / 2], [0, h / 2 + q() * 14], [-w / 2 - q() * 10, h / 2]], true, 0.2), '#bfb39c', { lw: 3, kontur: '#5a5040',
      golge: (k) => { k.strokeStyle = rgba('#7a6e5a', 0.6); k.lineWidth = 3; k.beginPath(); k.moveTo(-w / 3, -h / 4); k.lineTo(w / 5, h / 5); k.stroke(); } });
    c.restore();
  });
  // toz
  if (dok > 0 && dok < 1) { const q = tohum(9); c.fillStyle = rgba('#d8ccb4', 0.5); for (let i = 0; i < 50; i++) { const yy = 800 + ((q() + t * 0.3) % 1) * 1000; c.beginPath(); c.arc(150 + q() * 800, yy, 2 + q() * 4, 0, 7); c.fill(); } }
  isik(c, 1000, 1200, 1300, '#ffb050', 0.3 * A.titre(t), 'screen');
}

// kese (elde)
const elKese = (q, eL, eR) => { const [x, y] = eR; sekil(q, egri([[x - 26, y + 6], [x - 30, y + 50], [x, y + 66], [x + 30, y + 50], [x + 26, y + 6]], true, 0.5), '#7a5030', { lw: 3, golge: (k) => { k.strokeStyle = '#3a2418'; k.lineWidth = 3; k.beginPath(); k.moveTo(x - 22, y + 14); k.lineTo(x + 22, y + 14); k.stroke(); } }); };
// kırmızı toka (elde)
const elToka = (q, eL, eR) => { const [x, y] = eR; q.save(); q.translate(x, y + 6); q.rotate(-0.4); sekil(q, yuvarlakDik(-22, -8, 44, 16, 8), '#d8263a', { lw: 3 }); sekil(q, elips(0, 0, 9, 9), '#f2c84a', { lw: 2 }); q.restore(); };
// anahtar halkası (elde)
const elHalka = (t) => (q, eL, eR) => { const [x, y] = eR; q.save(); q.translate(x, y + 8); q.rotate(Math.sin(t * 9) * 0.2); q.lineWidth = 3; q.strokeStyle = KONTUR; q.beginPath(); q.arc(0, 8, 11, 0, 7); q.stroke(); q.strokeStyle = '#8a8486'; q.lineWidth = 2; q.stroke();
  [[-0.5, 38, '#7a7476'], [0.1, 48, '#a8803a'], [0.6, 34, '#6a6466']].forEach(([a, L, rk]) => { q.save(); q.translate(0, 18); q.rotate(a); sekil(q, yuvarlakDik(-3, 0, 6, L, 3), rk, { lw: 2 }); sekil(q, yuvarlakDik(-1, L - 8, 10, 7, 2), rk, { lw: 1.5 }); q.restore(); }); q.restore(); };

// anahtar halkası yakın çekim: siyah entari, belde halka; el (Zelal) halkayı kapıp çeker. p 0..1
function anahtarYakin(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = '#16141a'; c.fillRect(-400, -400, W + 800, H + 800);
  c.strokeStyle = rgba('#2c2834', 0.9); c.lineWidth = 16; for (const x of [80, 300, 560, 820, 1040]) { c.beginPath(); c.moveTo(x, -200); c.quadraticCurveTo(x + 40, 900, x - 20, 2200); c.stroke(); }
  sekil(c, yuvarlakDik(-300, 820, 1700, 90, 10), '#3a3440', { lw: 6 });  // kuşak
  const hx = lerp(500, 760, p * p), hy = lerp(980, 900, p);
  c.save(); c.translate(hx, hy); c.scale(3.2, 3.2); c.rotate(Math.sin(t * 14) * 0.25 * (1 - p) + p * 0.6);
  c.lineWidth = 4; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, 10, 14, 0, 7); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#8a8486'; c.stroke();
  [[-0.5, 48, '#7a7476'], [0.1, 62, '#a8803a'], [0.6, 44, '#6a6466']].forEach(([a, L, rk]) => { c.save(); c.translate(0, 22); c.rotate(a + Math.sin(t * 12 + a * 4) * 0.25); sekil(c, yuvarlakDik(-3.5, 0, 7, L, 3), rk, { lw: 2 }); sekil(c, yuvarlakDik(-1, L - 10, 12, 8, 2), rk, { lw: 1.5 }); c.restore(); });
  c.restore();
  // el (sağdan uzanır, halkayı kavrar)
  const ex = lerp(1300, hx + 70, kis(p * 2.5)), ey = hy - 10;
  if (p > 0) {
    sekil(c, cokgen([[ex + 40, ey - 60], [1600, ey - 120], [1600, ey + 120], [ex + 40, ey + 70]]), '#ece6da', { lw: 5 });  // gecelik kolu
    sekil(c, egri([[ex - 60, ey - 40], [ex - 10, ey - 70], [ex + 50, ey - 50], [ex + 60, ey + 40], [ex, ey + 60], [ex - 60, ey + 30]], true, 0.4), '#f1d0b5', { lw: 5 });
  }
  isik(c, 700, 800, 1000, '#fff0d8', 0.2, 'screen');
}

// avuçta kırmızı toka (yakın): koyu takım, iri el
function tokaAvuc(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#1c1a20'; c.fillRect(-400, -400, W + 800, H + 800);
  c.strokeStyle = rgba('#2e2a34', 0.9); c.lineWidth = 18; for (const x of [120, 400, 700, 980]) { c.beginPath(); c.moveTo(x, -200); c.quadraticCurveTo(x + 60, 1000, x - 30, 2200); c.stroke(); }
  // avuç (açık, yukarı bakan)
  const x = 540, y = 1050;
  sekil(c, egri([[x - 300, y + 260], [x - 330, y - 40], [x - 250, y - 150], [x + 250, y - 160], [x + 330, y - 40], [x + 300, y + 260], [x + 120, y + 400], [x - 120, y + 400]], true, 0.35), '#dfb08b', { lw: 7, kontur: KONTUR,
    golge: (k) => { k.strokeStyle = rgba('#a87a5a', 0.7); k.lineWidth = 6; for (const [a, b] of [[-200, 40], [-160, 140]]) { k.beginPath(); k.moveTo(x + a, y + b); k.quadraticCurveTo(x, y + b + 60, x - a, y + b - 20); k.stroke(); } } });
  for (let i = 0; i < 4; i++) sekil(c, yuvarlakDik(x - 250 + i * 130, y - 420, 110, 300, 55), '#dfb08b', { lw: 7 });  // parmaklar (geride, hafif kıvrık)
  // toka + birkaç kopmuş saç teli
  c.save(); c.translate(x, y + 60); c.rotate(-0.25 + Math.sin(t * 0.8) * 0.02);
  c.strokeStyle = '#1d1517'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-160, -20 + i * 8); c.bezierCurveTo(-60, -60 + i * 10, 60, 30 - i * 6, 200, -10 + i * 12); c.stroke(); }
  sekil(c, yuvarlakDik(-150, -38, 300, 76, 38), '#d8263a', { lw: 7, golge: (k) => { k.fillStyle = rgba('#ff8a8a', 0.5); k.fillRect(-120, -26, 240, 12); } });
  sekil(c, elips(0, 0, 40, 40), '#f2c84a', { lw: 5 });
  c.restore();
  isik(c, 540, 900, 900, '#ffb070', 0.3, 'screen');
}

// baba evi (kış, gündüz): taş ev, kapı; karlı avlu
const EVX = 700;  // ev çevirme noktası; kapı ≈ x 496–870, üstü 920
const KAPIX = 683;
function babaEviDis(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#9fb3c8'], [0.7, '#d6dee6'], [1, '#eef1f4']]); c.fillRect(-400, -400, W + 800, 1800);
  M.dag(c, 200, 1000, 700, 560); M.dag(c, 950, 1040, 560, 420);
  c.save(); c.translate(EVX, 1600); c.scale(3.4, 3.4); M.tasEv(c, -150, 0, 300, 230, { t, kapiX: 0.3, kapiAcik: o.kapiAcik || 0, duman: true }); c.restore();
  sekil(c, egri([[EVX - 560, 818], [EVX - 200, 796], [EVX + 200, 800], [EVX + 560, 816], [EVX + 560, 840], [EVX - 560, 846]], true, 0.3), '#f4f6f8', { lw: 4 });
  sekil(c, cokgen([[-400, 1600], [1480, 1600], [1480, 2400], [-400, 2400]]), '#e6ebf0', { kontur: false });
  c.save(); c.strokeStyle = rgba('#b4bfcc', 0.6); c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-400, 1660 + i * 110); c.quadraticCurveTo(540, 1630 + i * 120, 1480, 1670 + i * 110); c.stroke(); } c.restore();
  // odun yığını
  for (let i = 0; i < 5; i++) sekil(c, elips(80 + (i % 3) * 60, 1580 - Math.floor(i / 3) * 44, 34, 22), '#8a5a3a', { lw: 3 });
  C.isik(c, 900, 260, 1500, '#fff4d8', 0.12, 'screen');
}
function karYagar(c, t, n = 70, a = 0.85) { const r = tohum(19); c.fillStyle = `rgba(245,248,252,${a})`; for (let i = 0; i < n; i++) { const sp = 0.05 + r() * 0.06, x = r() * 1400 - 160 + Math.sin(t + i) * 30, y = ((r() + t * sp) % 1) * 2300 - 200; c.beginPath(); c.arc(x, y, 2 + r() * 4, 0, 7); c.fill(); } }

// karlı gece yolu (geçmiş): uzakta ışığı yanan tek bir ev
function karliYol(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1400, [[0, '#0a1020'], [1, '#2a3450']]); c.fillRect(-400, -400, W + 800, 1900);
  M.dag(c, 300, 1100, 800, 500); M.dag(c, 950, 1150, 600, 380);
  sekil(c, egri([[-400, 1200], [200, 1150], [700, 1180], [1480, 1140], [1480, 2400], [-400, 2400]], true, 0.3), '#b8c4d6', { kontur: false });
  c.save(); c.translate(860, 1230); c.scale(0.6, 0.6); M.tasEv(c, -150, 0, 300, 230, { gece: true, t, isikli: true, duman: false }); c.restore();
  isik(c, 870, 1110, 200, '#ffc060', 0.5, 'screen');
  // patika
  sekil(c, egri([[-400, 1900], [200, 1760], [600, 1500], [820, 1240], [880, 1240], [700, 1520], [380, 1820], [-400, 2100]], true, 0.4), '#9aa8bc', { kontur: false });
  karYagar(c, t, 90);
}

// hava deliğinden görünen: karlı yamaç, donmuş dere, iki fener. fenerA/fenerB 0..1 (parlaklık), p yürüyüş ilerlemesi
function delikVadi(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = '#0c0a0a'; c.fillRect(-400, -400, W + 800, H + 800);
  const PX = 90, PY = 560, PW = 900, PH = 700;
  c.save(); c.beginPath(); c.rect(PX, PY, PW, PH); c.clip();
  c.fillStyle = dogrusalGrad(c, 0, PY, 0, PY + PH, [[0, '#0e1630'], [1, '#33405e']]); c.fillRect(PX, PY, PW, PH);
  // ay
  sekil(c, elips(840, 640, 34, 34), '#eef0d8', { lw: 2 }); isik(c, 840, 640, 260, '#dfe6ff', 0.25, 'screen');
  // yamaçlar
  sekil(c, egri([[PX - 20, 900], [400, 820], [700, 880], [PX + PW + 20, 840], [PX + PW + 20, PY + PH + 20], [PX - 20, PY + PH + 20]], true, 0.3), '#8a98b2', { kontur: false });
  sekil(c, egri([[PX - 20, 1020], [300, 980], [600, 1040], [PX + PW + 20, 1000], [PX + PW + 20, PY + PH + 20], [PX - 20, PY + PH + 20]], true, 0.3), '#a8b4c8', { kontur: false });
  // donmuş dere (yamacın dibinde kıvrılan buz şeridi)
  sekil(c, egri([[PX - 20, 1190], [260, 1160], [520, 1200], [780, 1170], [PX + PW + 20, 1190], [PX + PW + 20, 1230], [780, 1215], [520, 1245], [260, 1205], [PX - 20, 1235]], true, 0.4), '#c8dcec', { lw: 3, kontur: '#5a6a84',
    golge: (k) => { k.strokeStyle = rgba('#7a90b0', 0.7); k.lineWidth = 2; for (let i = 0; i < 8; i++) { k.beginPath(); k.moveTo(150 + i * 100, 1190); k.lineTo(180 + i * 100, 1210); k.stroke(); } } });
  if (o.delik) { sekil(c, elips(520, 1218, 30 * o.delik, 9 * o.delik), '#0a0e18', { lw: 2 }); }
  // iki küçük karaltı + fener (yamaçtan dereye iner)
  const yol = (f) => [lerp(260, 500, f), lerp(980, 1180, f)];
  const [ax, ay] = yol(p), [bx, by] = yol(Math.max(0, p - 0.06));
  const kucuk = (x, y, ad, fn) => {
    if (o.kisiler !== false) A.kisi(c, s, ad, x, y, 0.09, { yon: 'arka', kolL: 'yan', kolR: 'yan', yuru: p < 1 ? t * 5 : null });
    if (fn > 0.02) { isik(c, x + 8, y - 40, 90 * fn, '#ffb050', 0.9 * fn, 'screen'); sekil(c, elips(x + 8, y - 40, 4, 5), `rgba(255,220,140,${fn})`, { lw: 1 }); }
  };
  kucuk(bx, by, 'GULIZAR', o.fenerB == null ? 0 : o.fenerB);
  kucuk(ax + 22, ay, 'HUSNU', o.fenerA == null ? 1 : o.fenerA);
  karYagar(c, t, 50, 0.7);
  c.restore();
  // taş çerçeve
  sekil(c, yuvarlakDik(PX - 30, PY - 30, PW + 60, PH + 60, 10), 'rgba(0,0,0,0)', { lw: 30, kontur: '#2a2420' });
  c.save(); c.strokeStyle = rgba('#0a0806', 0.8); c.lineWidth = 60; c.strokeRect(PX - 60, PY - 60, PW + 120, PH + 120); c.restore();
}

module.exports = { kaziIsim, sivaDuvar, elKese, elToka, elHalka, anahtarYakin, tokaAvuc, babaEviDis, KAPIX, karYagar, karliYol, delikVadi };
