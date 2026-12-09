// 16 YAŞINDAYDIM 5. Bölüm — yeni mekânlar ve eşyalar: gece donmuş dere (ve şafak hâli), buz deliği yakın çekimi,
// buzu kavrayan el, çatlak, buz altındaki kara su, avuçtaki hilal, köprü, batan anahtarlar, fener kafilesi,
// baharda baba evi, gece karlı baba evi, ıslak ayak izleri, tokmakta tespih.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const { W, H, egri, elips, cokgen, sekil, karis, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp, cizgi, cikis } = C;

// ---------- gece donmuş dere (geniş) ----------
// Buz yüzeyi y 1320'den aşağı; uzak kıyı 1180–1330. Karakterler buzda zy 1600–1820 arası durur.
// o.delik: {x, y, r, a} buzda kara delik; o.safak: şafak renkleri; o.catlak: {x, y, p} yayılan çatlak
const BUZ_UST = 1320;
function buzDere(c, s, o = {}) {
  const t = s.t, sf = o.safak || 0;
  const gok = sf ? [[0, '#3a4a78'], [0.55, '#c89aa0'], [1, '#f2c8a4']] : [[0, '#05081a'], [0.7, '#17203c'], [1, '#26304e']];
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, gok); c.fillRect(-500, -500, W + 1000, 1900);
  if (!sf) {
    const r = tohum(5); c.fillStyle = 'rgba(230,236,255,0.7)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(-300 + r() * 1700, -300 + r() * 1200, 1 + r() * 2.2, 0, 7); c.fill(); }
    sekil(c, elips(860, 420, 46, 46), '#eef0d8', { lw: 2 }); isik(c, 860, 420, 380, '#dfe6ff', 0.22, 'screen');
  } else { isik(c, 300, 1150, 700, '#ffd0a0', 0.35, 'screen'); }
  M.dag(c, 240, 1180, 760, 520, { gece: !sf }); M.dag(c, 900, 1200, 620, 400, { gece: !sf });
  // uzak kıyı (karlı)
  const kiyi = sf ? '#d8dce6' : '#7d8aa6';
  sekil(c, egri([[-500, 1200], [100, 1170], [500, 1205], [900, 1180], [1580, 1200], [1580, 1340], [-500, 1340]], true, 0.3), kiyi, { kontur: false });
  for (const [x, y, h, sd] of [[-40, 1250, 300, 1], [180, 1230, 240, 2], [880, 1220, 280, 3], [1080, 1240, 240, 4]]) B.ciplakAgac(c, x, y, h, sd);
  // buz
  const buz = sf ? [[0, '#aebccc'], [1, '#8a9cb2']] : [[0, '#4a5c7a'], [1, '#2c3a54']];
  c.fillStyle = dogrusalGrad(c, 0, BUZ_UST, 0, 2400, buz); c.fillRect(-500, BUZ_UST, W + 1000, 1200);
  sekil(c, egri([[-500, BUZ_UST + 6], [200, BUZ_UST - 8], [700, BUZ_UST + 4], [1580, BUZ_UST - 6]], false, 0.3), 'rgba(0,0,0,0)', { lw: 5, kontur: sf ? '#6a7890' : '#1a2234' });
  // parıltı çizgileri ve kar yığıntıları
  const r = tohum(41);
  c.strokeStyle = rgba(sf ? '#ffffff' : '#b8cce8', sf ? 0.5 : 0.35); c.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const x = -300 + r() * 1700, y = BUZ_UST + 40 + r() * 1000, L = 40 + r() * 120; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + L * 0.08); c.stroke(); }
  c.fillStyle = rgba(sf ? '#eef2f6' : '#8a9ab8', 0.7);
  for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(-300 + r() * 1700, BUZ_UST + 60 + r() * 900, 50 + r() * 110, 10 + r() * 14, 0, 0, 7); c.fill(); }
  // yakın kıyı (sol altta kar yığını)
  sekil(c, egri([[-500, 1880], [-100, 1840], [200, 1900], [300, 2400], [-500, 2400]], true, 0.4), sf ? '#e8ecf2' : '#6a7896', { kontur: false });
  if (o.catlak) catlakCiz(c, o.catlak.x, o.catlak.y, o.catlak.p, 1, sf);
  if (o.delik) buzDelik(c, o.delik.x, o.delik.y, o.delik.r, t, o.delik.a == null ? 1 : o.delik.a, sf);
}
function catlakCiz(c, x, y, p, sc = 1, sf = 0) {
  if (p <= 0) return;
  const r = tohum(77);
  c.save(); c.translate(x, y); c.scale(sc, sc * 0.4);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2 + r() * 0.4, L = (160 + r() * 260) * p;
    let px = 0, py = 0; c.beginPath(); c.moveTo(0, 0);
    for (let j = 1; j <= 6; j++) { const f = j / 6; px = Math.cos(a + (r() - 0.5) * 0.5) * L * f; py = Math.sin(a + (r() - 0.5) * 0.5) * L * f; c.lineTo(px, py); }
    c.strokeStyle = rgba('#0a0e18', 0.9); c.lineWidth = 7; c.stroke(); c.strokeStyle = rgba(sf ? '#ffffff' : '#d8ecff', 0.8); c.lineWidth = 2.5; c.stroke();
  }
  c.restore();
}
function buzDelik(c, x, y, rx, t, a = 1, sf = 0) {
  const ry = rx * 0.32, r = tohum(9);
  const pts = []; for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2, k = 0.82 + r() * 0.3; pts.push([x + Math.cos(ang) * rx * k * a, y + Math.sin(ang) * ry * k * a]); }
  sekil(c, egri(pts, true, 0.2), sf ? '#1a2a3a' : '#03060c', { lw: 5, kontur: sf ? '#dfe8f2' : '#9ab0cc' });
  c.save(); c.clip(egri(pts, true, 0.2));
  c.strokeStyle = rgba('#5a7aa0', 0.35); c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const f = (t * 0.4 + i / 3) % 1; c.beginPath(); c.ellipse(x, y, rx * f * a, ry * f * a, 0, 0, 7); c.stroke(); }
  c.restore();
}

// köylü + asılı fener; ışık listesine ekler
function koyluFener(c, s, ad, x, zy, sc, o = {}, isiklar = []) {
  const kol = o.kolR || 'fener';
  A.kisi(c, s, ad, x, zy, sc, { bakis: [0, 0], kolL: 'yan', kolR: kol, sonEl: A.elLamba(s.t + x), ...o });
  const [lx, ly] = A.lambaAlevi(ad, x, zy, sc, kol, s.t);
  isiklar.push([lx, ly, 560 * sc / 0.6, 0.9]);
  return [lx, ly];
}

// ---------- buz deliği yakın (yukarıdan): kara su, yanında yan yatmış fener; o.el 0..1 buzu kavrayan el ----------
function buzDelikYakin(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#5a6c88'], [1, '#34445e']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  const r = tohum(23);
  c.fillStyle = rgba('#c8d8ec', 0.35); for (let i = 0; i < 30; i++) { c.beginPath(); c.ellipse(-200 + r() * 1500, -200 + r() * 2300, 40 + r() * 120, 8 + r() * 18, r(), 0, 7); c.fill(); }
  catlakCiz(c, 540, 1000, 1.3, 1.4);
  // delik
  const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, k = 0.85 + r() * 0.25; pts.push([540 + Math.cos(a) * 360 * k, 980 + Math.sin(a) * 270 * k]); }
  const yol = egri(pts, true, 0.15);
  sekil(c, yol, '#020409', { lw: 10, kontur: '#b8cce4' });
  c.save(); c.clip(yol);
  c.strokeStyle = rgba('#4a6a90', 0.45); c.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const f = (t * 0.5 + i / 4) % 1; c.beginPath(); c.ellipse(540, 980, 330 * f, 250 * f, 0, 0, 7); c.stroke(); }
  // kabarcıklar
  const k = o.kabarcik || 0; c.fillStyle = rgba('#a8c8e8', 0.7);
  for (let i = 0; i < 14 * k; i++) { const f = (t * 1.6 + i * 0.37) % 1; c.beginPath(); c.arc(480 + (i * 47) % 160, 1060 - f * 120, 4 + (i % 3) * 3, 0, 7); c.fill(); }
  c.restore();
  // buz kenarı kalınlığı
  c.save(); c.strokeStyle = rgba('#e8f2ff', 0.6); c.lineWidth = 4; c.stroke(egri(pts.map(([x, y]) => [x, y + 10]), true, 0.15)); c.restore();
  // el: deliğin alt kenarından çıkıp buzu kavrar
  const e = o.el || 0;
  if (e > 0) buzEl(c, 560, 1235, e, t);
  // yan yatmış fener
  c.save(); c.translate(880, 1330); c.rotate(-1.35); A.gazLambasi(c, 0, 0, 1.0, t, o.fener == null ? 1 : o.fener); c.restore();
  if ((o.fener == null ? 1 : o.fener) > 0) isik(c, 760, 1300, 700, '#ffb050', 0.3 * A.titre(t), 'screen');
}
// buzu kavrayan solgun el (yakın, yukarıdan): kol deliğin içindeki sudan gelir, parmaklar kenardan buzun üstüne kıvrılır; (x, y) buz kenarı
function buzEl(c, x, y, e, t) {
  const cik = kis(e / 0.45), kav = kis((e - 0.4) / 0.35), ten = '#b8c4d0', golge = '#7a8aa0';
  c.save(); c.translate(x, y);
  // kol: sudan (yukarıdan) kenara doğru; suyun içinde koyu, ıslak
  const ky = lerp(-200, 0, cik);
  c.save(); c.globalAlpha = 0.4 + 0.6 * cik;
  c.fillStyle = dogrusalGrad(c, 0, ky - 260, 0, ky - 40, [[0, 'rgba(20,26,38,0)'], [1, 'rgba(70,84,104,1)']]); c.fill(cokgen([[-62, ky - 260], [62, ky - 260], [76, ky - 40], [-76, ky - 40]]));
  // el sırtı
  sekil(c, egri([[-78, ky - 70], [78, ky - 70], [96, ky - 10], [86, ky + 30], [-86, ky + 30], [-96, ky - 10]], true, 0.4), ten, { lw: 6,
    golge: (q) => { q.strokeStyle = rgba(golge, 0.8); q.lineWidth = 3; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(-48 + i * 32, ky - 50); q.lineTo(-54 + i * 34, ky + 18); q.stroke(); } } });
  // parmaklar: kenarı aşıp buza kıvrılır (aşağı doğru)
  for (let i = 0; i < 4; i++) {
    const px = -60 + i * 40, L = lerp(30, 96 - Math.abs(i - 1.5) * 12, kav), bk = (i - 1.5) * 0.06;
    c.save(); c.translate(px, ky + 20); c.rotate(bk);
    sekil(c, yuvarlakDik(-17, -10, 34, L + 14, 16), ten, { lw: 5, golge: (q) => { q.strokeStyle = rgba(golge, 0.8); q.lineWidth = 3; q.beginPath(); q.moveTo(-12, L * 0.45); q.lineTo(12, L * 0.45); q.stroke(); } });
    sekil(c, yuvarlakDik(-11, L - 8, 22, 16, 7), '#5a6476', { lw: 2.5 });  // morarmış tırnak
    c.restore();
  }
  // başparmak (sol yanda, buzu kavrar)
  sekil(c, egri([[-86, ky - 20], [-130, ky + 10], [-140, ky + 50], [-116, ky + 60], [-84, ky + 20]], true, 0.4), ten, { lw: 5 });
  c.restore();
  // buz üstüne akan su
  if (kav > 0) { c.fillStyle = rgba('#cfe4ff', 0.75 * kav); for (let i = 0; i < 7; i++) { const f = (t * 1.5 + i / 7) % 1; c.beginPath(); c.arc(-70 + i * 22, 70 + f * 140, 5, 0, 7); c.fill(); } }
  c.restore();
}

// ---------- buzda çatlak yakın (yan açı): çatlak p ile yayılır, altta kara su görünür ----------
function catlakYakin(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#2a3854'], [1, '#141c2c']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  const r = tohum(61); c.strokeStyle = rgba('#a8c0e0', 0.3); c.lineWidth = 3;
  for (let i = 0; i < 30; i++) { const x = r() * 1200 - 60, y = r() * 2000; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 80, y + 6); c.stroke(); }
  // çizme (sol üstten giren, buza basan)
  sekil(c, cokgen([[310, -500], [520, -500], [510, 600], [320, 600]]), '#1e1e28', { lw: 6, golge: (q) => { q.fillStyle = rgba('#3a3a4a', 0.6); q.fillRect(470, -500, 30, 1100); } });  // pantolon (ıslak)
  sekil(c, egri([[318, 560], [512, 560], [520, 740], [700, 760], [740, 840], [700, 880], [300, 880], [296, 760]], true, 0.25), '#120e10', { lw: 7, golge: (q) => { q.fillStyle = rgba('#5a5060', 0.6); q.fillRect(330, 600, 24, 200); q.fillStyle = '#2a2224'; q.fillRect(300, 850, 440, 30); } });  // çizme
  c.fillStyle = rgba('#cfe4ff', 0.8); for (let i = 0; i < 5; i++) { const f = (t * 1.3 + i / 5) % 1; c.beginPath(); c.ellipse(340 + i * 40, 600 + f * 260, 4, 7, 0, 0, 7); c.fill(); }
  catlakCiz(c, 420, 880, p * 1.8, 2.2);
  if (p > 0.6) { c.save(); c.globalAlpha = kis((p - 0.6) / 0.4); sekil(c, elips(430, 900, 260 * p, 70 * p), '#020409', { lw: 4, kontur: '#c8dcf4' }); c.restore(); }
  isik(c, 800, 600, 900, '#ffb050', 0.16, 'screen');
}

// ---------- buz altı kara su: yukarıda buz tavanı, fener ışıkları bulanık geçer, kabarcıklar ----------
function karaSu(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#0e1a26'], [0.4, '#060c14'], [1, '#010204']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  // buz tavanı
  c.fillStyle = rgba('#3a5068', 0.5); c.fillRect(-500, -500, W + 1000, 760);
  for (let i = 0; i < 4; i++) { const x = ((i * 380 + t * 120) % 1600) - 260; isik(c, x, 200, 360, '#ffb050', 0.25, 'screen'); }
  // kabarcıklar
  const r = tohum(3); c.strokeStyle = rgba('#8ab0d0', 0.5); c.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const f = (r() + t * (0.08 + r() * 0.05)) % 1; c.beginPath(); c.arc(r() * 1080, 1900 - f * 1600, 3 + r() * 6, 0, 7); c.stroke(); }
  // süzülen otlar
  c.strokeStyle = rgba('#1a2a24', 0.9); c.lineWidth = 8;
  for (let i = 0; i < 7; i++) { const x = 80 + i * 150; c.beginPath(); c.moveTo(x, 2000); c.bezierCurveTo(x + Math.sin(t + i) * 40, 1700, x - 30, 1500, x + Math.sin(t * 0.8 + i) * 60, 1300 + (i % 3) * 60); c.stroke(); }
  c.fillStyle = `rgba(0,0,0,${0.2 + 0.5 * p})`; c.fillRect(-500, -500, W + 1000, H + 1000);
}

// ---------- avuçta hilal (yakın): çocuk avucu, ortasında hilal biçiminde doğum lekesi; yetişkin parmağı yaklaşır ----------
function avucHilal(c, s, o = {}) {
  const t = s.t, d = o.dokun || 0;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#d8c0b0'], [1, '#a89080']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  c.fillStyle = rgba('#f2e2d2', 0.5); c.fillRect(-500, 1500, W + 1000, 900);
  const x = 520, y = 1000, ten = '#f2cfb4';
  sekil(c, cokgen([[x - 160, y + 250], [x + 160, y + 250], [x + 200, 2400], [x - 200, 2400]]), '#e07a2a', { lw: 7 });  // kolluk
  sekil(c, egri([[x - 230, y + 230], [x - 260, y - 40], [x - 190, y - 140], [x + 190, y - 150], [x + 260, y - 40], [x + 230, y + 230], [x + 90, y + 320], [x - 90, y + 320]], true, 0.35), ten, { lw: 7,
    golge: (k) => { k.strokeStyle = rgba('#c49a7a', 0.7); k.lineWidth = 5; k.beginPath(); k.moveTo(x - 170, y + 20); k.quadraticCurveTo(x, y + 70, x + 160, y - 10); k.stroke(); k.beginPath(); k.moveTo(x - 150, y + 130); k.quadraticCurveTo(x, y + 170, x + 150, y + 110); k.stroke(); } });
  for (let i = 0; i < 4; i++) sekil(c, yuvarlakDik(x - 200 + i * 104, y - 380, 90, 260, 45), ten, { lw: 7 });
  sekil(c, egri([[x + 220, y + 60], [x + 330, y - 40], [x + 380, y - 130], [x + 330, y - 170], [x + 250, y - 60]], true, 0.4), ten, { lw: 6 });
  // hilal leke
  c.save(); c.translate(x - 10, y + 90); c.rotate(-0.3);
  c.fillStyle = rgba('#9a5a4a', 0.75); c.beginPath(); c.arc(0, 0, 56, 0, 7); c.arc(22, -12, 48, 0, 7, true); c.fill('evenodd');
  c.restore();
  // yetişkin işaret parmağı (sağ üstten)
  if (d > 0) {
    const fx = lerp(1300, x + 120, kis(d)), fy = lerp(300, y + 40, kis(d));
    c.save(); c.translate(fx, fy); c.rotate(-0.75);
    sekil(c, yuvarlakDik(-50, -40, 900, 160, 70), '#e2cfc4', { lw: 7 });
    sekil(c, yuvarlakDik(-80, 10, 280, 80, 40), '#e2cfc4', { lw: 6, golge: (k) => { k.fillStyle = rgba('#f4e4e0', 0.8); k.fillRect(-70, 20, 36, 30); } });
    c.restore();
  }
  isik(c, 700, 600, 1000, '#ffe0c0', 0.25, 'screen');
}

// ---------- köprü (şafak): taş ayaklı ahşap köprü; altında buzu kırılmış dere. Köprü yüzü y 1500 ----------
const KOPRU_Y = 1500;
function kopru(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#4a5a88'], [0.55, '#d0a0a0'], [1, '#f4cca4']]); c.fillRect(-500, -500, W + 1000, 1900);
  isik(c, 820, 1080, 600, '#ffd8a8', 0.4, 'screen');
  M.dag(c, 220, 1180, 760, 500); M.dag(c, 900, 1200, 600, 380);
  sekil(c, egri([[-500, 1190], [300, 1170], [800, 1195], [1580, 1180], [1580, 1700], [-500, 1700]], true, 0.3), '#dde2ea', { kontur: false });
  // su (buzu kırık)
  c.fillStyle = dogrusalGrad(c, 0, 1640, 0, 2400, [[0, '#4a6a84'], [1, '#2a4258']]); c.fillRect(-500, 1640, W + 1000, 800);
  const r = tohum(17); c.fillStyle = rgba('#e4eef6', 0.9);
  for (let i = 0; i < 9; i++) { const x = -300 + r() * 1700, y = 1700 + r() * 600; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120 + r() * 80, y - 10); c.lineTo(x + 140, y + 30); c.lineTo(x - 10, y + 36); c.closePath(); c.fill(); }
  c.strokeStyle = rgba('#d8ecf8', 0.5); c.lineWidth = 3;
  for (let i = 0; i < 20; i++) { const f = (r() + t * 0.1) % 1, x = lerp(1500, -400, f), y = 1700 + r() * 600; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 50, y + 4); c.stroke(); }
  if (o.halka) { for (const [hx, hy, h0] of o.halka) { const f = kis((t - h0) / 1.2); if (f > 0 && f < 1) { c.strokeStyle = rgba('#e8f4ff', 1 - f); c.lineWidth = 4; c.beginPath(); c.ellipse(hx, hy, 30 + f * 140, 8 + f * 34, 0, 0, 7); c.stroke(); } } }
  // taş ayaklar
  for (const x of [120, 960]) sekil(c, yuvarlakDik(x - 70, KOPRU_Y + 40, 140, 420, 10), '#8a8278', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#4a443c', 0.6); q.lineWidth = 3; for (let yy = KOPRU_Y + 90; yy < KOPRU_Y + 460; yy += 60) { q.beginPath(); q.moveTo(x - 70, yy); q.lineTo(x + 70, yy); q.stroke(); } } });
  // köprü yüzü + korkuluk
  sekil(c, yuvarlakDik(-500, KOPRU_Y, W + 1000, 50, 4), '#6a4a32', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#3a2618', 0.6); q.lineWidth = 3; for (let x = -480; x < 1560; x += 70) { q.beginPath(); q.moveTo(x, KOPRU_Y); q.lineTo(x, KOPRU_Y + 50); q.stroke(); } } });
  sekil(c, yuvarlakDik(-500, KOPRU_Y + 6, W + 1000, 10, 3), '#f2f4f6', { lw: 0, kontur: false });
  for (let x = -460; x < 1560; x += 160) sekil(c, yuvarlakDik(x - 9, KOPRU_Y - 230, 18, 232, 5), '#5a3e2a', { lw: 4 });
  sekil(c, yuvarlakDik(-500, KOPRU_Y - 240, W + 1000, 22, 6), '#6a4a32', { lw: 4 });
}

// ---------- batan anahtarlar (su altı) p 0..1 ----------
function anahtarBatar(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#4a7088'], [0.5, '#1e3446'], [1, '#08121a']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) { const x = 200 + i * 180 + Math.sin(t * 0.5 + i) * 30; c.fillStyle = dogrusalGrad(c, x, -200, x + 200, 1600, [[0, 'rgba(200,230,255,0.22)'], [1, 'rgba(200,230,255,0)']]); c.beginPath(); c.moveTo(x - 40, -300); c.lineTo(x + 40, -300); c.lineTo(x + 260, 1800); c.lineTo(x + 120, 1800); c.closePath(); c.fill(); }
  c.restore();
  // dip
  sekil(c, egri([[-500, 1780], [200, 1740], [700, 1770], [1580, 1740], [1580, 2400], [-500, 2400]], true, 0.3), '#2a2a22', { kontur: false });
  const r = tohum(4); for (let i = 0; i < 16; i++) sekil(c, elips(-100 + r() * 1300, 1780 + r() * 120, 20 + r() * 40, 10 + r() * 16), '#4a4a3e', { lw: 2 });
  // anahtar halkası
  const hy = lerp(200, 1730, cikis(p)), hx = 540 + Math.sin(p * 9) * 60 * (1 - p);
  c.save(); c.translate(hx, hy); c.scale(3, 3); c.rotate(Math.sin(t * 3) * 0.3 * (1 - p) + p * 1.2);
  c.lineWidth = 4; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, 10, 14, 0, 7); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#8a8486'; c.stroke();
  [[-0.5, 48, '#7a7476'], [0.1, 62, '#a8803a'], [0.6, 44, '#6a6466'], [1.1, 40, '#7a7476']].forEach(([a, L, rk]) => { c.save(); c.translate(0, 22); c.rotate(a + Math.sin(t * 4 + a * 4) * 0.2 * (1 - p)); sekil(c, yuvarlakDik(-3.5, 0, 7, L, 3), rk, { lw: 2 }); sekil(c, yuvarlakDik(-1, L - 10, 12, 8, 2), rk, { lw: 1.5 }); c.restore(); });
  c.restore();
  c.strokeStyle = rgba('#d0e8f8', 0.6); c.lineWidth = 2;
  for (let i = 0; i < 10; i++) { const f = (t * 0.7 + i / 10) % 1; c.beginPath(); c.arc(hx - 40 + (i * 23) % 80, hy - f * 500, 3 + (i % 3) * 2, 0, 7); c.stroke(); }
  if (p > 0.95) { c.fillStyle = rgba('#6a6a5a', 0.4 * (1 - (p - 0.95) / 0.05)); c.beginPath(); c.ellipse(hx, 1740, 160, 30, 0, 0, 7); c.fill(); }
}

// ---------- fener kafilesi: gece köyden dereye inen fenerler (geniş, uzak) ----------
function fenerKafile(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1400, [[0, '#05081a'], [1, '#1e2842']]); c.fillRect(-500, -500, W + 1000, 2000);
  sekil(c, elips(860, 300, 40, 40), '#eef0d8', { lw: 2 }); isik(c, 860, 300, 320, '#dfe6ff', 0.2, 'screen');
  M.dag(c, 300, 900, 800, 500, { gece: true });
  // köy yamacı
  sekil(c, egri([[-500, 900], [200, 820], [700, 880], [1580, 840], [1580, 2400], [-500, 2400]], true, 0.3), '#6c7894', { kontur: false });
  for (const [x, y, k] of [[120, 940, 0.3], [330, 900, 0.28], [560, 930, 0.3], [800, 900, 0.28], [980, 950, 0.3]]) { c.save(); c.translate(x, y); c.scale(k, k); M.tasEv(c, -200, 0, 400, 260, { gece: true, t, isikli: true, duman: false }); c.restore(); isik(c, x + 30, y - 50, 90, '#ffc060', 0.4, 'screen'); }
  // patika (zikzak)
  const yol = [[560, 960], [300, 1150], [760, 1350], [320, 1560], [700, 1760], [540, 1900]];
  c.strokeStyle = rgba('#a4b0c8', 0.7); c.lineWidth = 34; c.lineJoin = 'round'; c.beginPath(); yol.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  // dere (en altta)
  sekil(c, egri([[-500, 1880], [300, 1860], [800, 1890], [1580, 1870], [1580, 2000], [-500, 2010]], true, 0.3), '#3a4c6a', { lw: 3, kontur: '#8aa0c0' });
  const nokta = (f) => { const n = yol.length - 1, k = Math.min(n - 1, Math.floor(f * n)), g = f * n - k; return [lerp(yol[k][0], yol[k + 1][0], g), lerp(yol[k][1], yol[k + 1][1], g)]; };
  const isiklar = [];
  const AD = ['MUHTAR', 'KADIN', 'NINE', 'SOFOR', 'BABA', 'FADIME'];
  for (let i = 0; i < 12; i++) {
    const f = Math.min(0.98, Math.max(0, p * 0.9 + 0.08 - i * 0.055));
    if (f <= 0) continue;
    const [x, y] = nokta(f), sc = lerp(0.07, 0.13, (y - 960) / 940);
    A.kisi(c, s, AD[i % AD.length], x, y, sc, { yon: 'arka', kolL: 'yan', kolR: 'fener', yuru: t * 6 + i });
    isiklar.push([x + 20 * sc / 0.1, y - 70 * sc / 0.1, 120, 1]);
  }
  M.kar(c, -200, -200, 1500, 2400, t, 60, 50, 3, 0.8);
  A.karanlik(c, [[860, 300, 500, 0.5], ...isiklar], 0.55);
  for (const [x, y] of isiklar) { isik(c, x, y, 70, '#ffb050', 0.9 * A.titre(t + x), 'screen'); sekil(c, elips(x, y, 5, 6), '#ffe0a0', { lw: 1 }); }
}

// ---------- baba evi (bahar): EVX dönüşümü 4. bölümle aynı ----------
function babaEviBahar(c, s, o = {}) {
  const t = s.t;
  A.bahar(c, -500, -500, W + 1000, 1900);
  M.dag(c, 200, 1000, 700, 560); M.dag(c, 950, 1040, 560, 420);
  M.tepe(c, 1150, '#8aa86a', 60, 3);
  M.kavak(c, 60, 1560, 620, '#5f8a3a', t); M.kavak(c, 1050, 1560, 560, '#5f8a3a', t);
  c.save(); c.translate(700, 1600); c.scale(3.4, 3.4); M.tasEv(c, -150, 0, 300, 230, { t, kapiX: 0.3, kapiAcik: o.kapiAcik || 0, duman: true }); c.restore();
  sekil(c, cokgen([[-500, 1600], [1580, 1600], [1580, 2400], [-500, 2400]]), '#7aa050', { kontur: false });
  sekil(c, egri([[420, 1600], [960, 1600], [1100, 2400], [300, 2400]], true, 0.2), '#c4a676', { kontur: false });
  A.cicekler(c, -200, 1300, 1620, 2300, 8, 160);
}

// ---------- baba evi (gece, karlı): kapı ve pencere ışıklı ----------
function babaEviGece(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#05081a'], [1, '#1e2842']]); c.fillRect(-500, -500, W + 1000, 1900);
  sekil(c, elips(200, 360, 40, 40), '#eef0d8', { lw: 2 }); isik(c, 200, 360, 320, '#dfe6ff', 0.2, 'screen');
  M.dag(c, 200, 1000, 700, 560, { gece: true }); M.dag(c, 950, 1040, 560, 420, { gece: true });
  c.save(); c.translate(700, 1600); c.scale(3.4, 3.4); M.tasEv(c, -150, 0, 300, 230, { t, gece: true, kapiX: 0.3, kapiAcik: o.kapiAcik || 0, isikli: true, duman: true }); c.restore();
  sekil(c, egri([[140, 818], [500, 796], [900, 800], [1260, 816], [1260, 840], [140, 846]], true, 0.3), '#c8d0e0', { lw: 4 });  // damda kar
  sekil(c, cokgen([[-500, 1600], [1580, 1600], [1580, 2400], [-500, 2400]]), '#8a98b4', { kontur: false });
  c.save(); c.strokeStyle = rgba('#6a7894', 0.6); c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-500, 1660 + i * 110); c.quadraticCurveTo(540, 1630 + i * 120, 1580, 1670 + i * 110); c.stroke(); } c.restore();
  if (o.izler) izSirasi(c, o.izler, t);
}
// karda ıslak ayak izleri: (683, 1620) kapı eşiğinden (geniş çekimde) aşağı sola dereye doğru
function izSirasi(c, a, t) {
  for (let i = 0; i < 9; i++) {
    const f = i / 8, x = lerp(640, 120, f) + (i % 2 ? 30 : -30), y = lerp(1640, 2300, f), sc = lerp(0.6, 1.3, f);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc * 0.5); c.rotate(-0.5);
    sekil(c, yuvarlakDik(-22, -50, 44, 100, 22), '#2a3448', { lw: 0, kontur: false });
    c.fillStyle = rgba('#9ab4d8', 0.5); c.beginPath(); c.ellipse(-6, -24, 8, 18, 0, 0, 7); c.fill();
    c.restore();
  }
}

// ---------- ıslak ayak izleri yakın (kapı eşiğinden aşağı bakış) p 0..1 kamera izleri takip eder ----------
function izYakin(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#2a3450'], [0.3, '#6a7894'], [1, '#a8b4cc']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  // uzakta donmuş dere ve ay ışığı
  sekil(c, egri([[-500, 360], [300, 330], [800, 370], [1580, 340], [1580, 430], [-500, 440]], true, 0.3), '#3a4c6a', { lw: 3, kontur: '#9ab0cc' });
  isik(c, 540, 380, 500, '#dfe6ff', 0.25, 'screen');
  const r = tohum(13); c.fillStyle = rgba('#eef2fa', 0.35); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(-300 + r() * 1700, 500 + r() * 1800, 30 + r() * 90, 6 + r() * 12, 0, 0, 7); c.fill(); }
  // izler: uzaktan (yukarı) yakına (aşağı)
  for (let i = 0; i < 12; i++) {
    const f = i / 11, y = lerp(470, 1760, f * f), x = 540 + (i % 2 ? 1 : -1) * lerp(10, 90, f) + Math.sin(i) * 20 * (1 - f), sc = lerp(0.25, 2.2, f * f);
    c.save(); c.translate(x, y); c.scale(sc, sc * 0.55);
    c.rotate(i % 2 ? 0.12 : -0.12); if (i % 2) c.scale(-1, 1);
    c.fillStyle = '#1e2838';
    c.beginPath(); c.ellipse(0, 34, 15, 20, 0, 0, 7); c.fill();                 // topuk
    c.beginPath(); c.ellipse(2, -16, 20, 30, 0.08, 0, 7); c.fill();             // taban önü
    c.beginPath(); c.ellipse(-6, 10, 10, 18, 0, 0, 7); c.fill();                // kemer
    [[-14, -54, 7], [-3, -58, 6], [7, -56, 5.5], [15, -51, 5], [21, -43, 4.5]].forEach(([tx, ty, tr]) => { c.beginPath(); c.arc(tx, ty, tr, 0, 7); c.fill(); });  // parmaklar
    c.fillStyle = rgba('#a8c4e8', 0.5); c.beginPath(); c.ellipse(-6, -20, 6, 16, 0.1, 0, 7); c.fill();
    c.fillStyle = rgba('#e0f0ff', 0.7); c.beginPath(); c.arc(6, 36, 4, 0, 7); c.fill();
    c.restore();
  }
  // eşik taşı (altta)
  sekil(c, yuvarlakDik(-500, 1800, W + 1000, 200, 10), '#5a5450', { lw: 6, golge: (q) => { q.fillStyle = rgba('#000', 0.25); q.fillRect(-500, 1800, W + 1000, 30); } });
  sekil(c, elips(560, 1830, 120, 24), '#1e2838', { lw: 0, kontur: false });  // eşikte su birikintisi
  isik(c, 560, 1830, 260, '#ffc070', 0.25, 'screen');  // içeriden ışık
  // ince damlalar
  c.fillStyle = rgba('#cfe4ff', 0.7); for (let i = 0; i < 8; i++) { const f = (t * 0.9 + i / 8) % 1; c.beginPath(); c.arc(400 + i * 40, 1820 - f * 20, 3, 0, 7); c.fill(); }
}

// ---------- tokmak ve tespih (yakın): ahşap kapı, demir halka tokmak; üstüne asılı ıslak siyah tespih ----------
function tokmakTespih(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#3a281c'; c.fillRect(-500, -500, W + 1000, H + 1000);
  for (let x = -400; x < 1500; x += 180) { sekil(c, yuvarlakDik(x, -500, 172, H + 1000, 4), '#4a3424', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#2a1a10', 0.5); q.lineWidth = 3; for (let k = 0; k < 4; k++) { q.beginPath(); q.moveTo(x + 30 + k * 36, -500); q.bezierCurveTo(x + 50 + k * 36, 600, x + 10 + k * 36, 1300, x + 40 + k * 36, 2400); q.stroke(); } } }); }
  // kar tozu (kapının altı)
  c.fillStyle = rgba('#e8eef6', 0.5); c.fillRect(-500, 1700, W + 1000, 900);
  // tokmak plakası + halka
  sekil(c, elips(540, 640, 120, 120), '#2a2a2e', { lw: 7, golge: (q) => { q.fillStyle = rgba('#6a6a72', 0.5); q.beginPath(); q.arc(510, 610, 40, 0, 7); q.fill(); } });
  c.save(); c.lineWidth = 46; c.strokeStyle = KONTUR; c.beginPath(); c.ellipse(540, 900, 200, 230, 0, 0, 7); c.stroke(); c.lineWidth = 34; c.strokeStyle = '#3a3a40'; c.stroke(); c.lineWidth = 6; c.strokeStyle = rgba('#8a8a96', 0.7); c.beginPath(); c.ellipse(540, 900, 200, 230, 0, 3.6, 5.2); c.stroke(); c.restore();
  sekil(c, yuvarlakDik(500, 640, 80, 70, 20), '#2a2a2e', { lw: 6 });
  // tespih: halkanın altından sarkar (büyük)
  c.save(); c.translate(540, 1110); c.scale(3.2, 3.2); O.tespih(c, 0, 0, 120, Math.sin(t * 1.4) * 0.06, t * 0.3, '#18141a', 0.4); c.restore();
  // ıslaklık: boncuklarda parıltı + düşen damlalar
  const d0 = o.damla == null ? 1 : o.damla;
  c.fillStyle = rgba('#cfe4ff', 0.85);
  for (let i = 0; i < 5; i++) { const f = (t * 0.8 + i / 5) % 1; c.beginPath(); c.ellipse(500 + i * 22, 1660 + f * 380, 7, 11, 0, 0, 7); c.fill(); }
  c.fillStyle = rgba('#e0f0ff', 0.9); c.beginPath(); c.ellipse(540, 1700 + Math.sin(t * 3) * 3, 9 * d0, 14 * d0, 0, 0, 7); c.fill();
  isik(c, 700, 500, 900, '#dfe6ff', 0.18, 'screen');
}

module.exports = { BUZ_UST, buzDere, catlakCiz, buzDelik, koyluFener, buzDelikYakin, buzEl, catlakYakin, karaSu, avucHilal, KOPRU_Y, kopru, anahtarBatar, fenerKafile, babaEviBahar, babaEviGece, izSirasi, izYakin, tokmakTespih };
