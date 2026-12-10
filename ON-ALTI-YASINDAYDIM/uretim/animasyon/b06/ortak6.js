// 16 YAŞINDAYDIM 6.–8. bölüm ortak mekânları: gece baba evi odası (boş yatak, açık pencere), tahtada ıslak izler,
// karda kırmızı toka, duvarda taze isim, hava deliğinde gözler, konağın arka duvarı, beşik altındaki geçit, tünel,
// değirmen (dış/iç), karlı tarla, sınıf, sofra, kütüphane tabelası.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const E4 = require('../b04/ortak4');
const { W, H, egri, elips, cokgen, sekil, karis, rgba, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp, cizgi, cikis } = C;

// ---------- gece baba evi odası ----------
// babaEviIc üstüne: gece penceresi (açık kanat, kar), yer yatağı (boş), zemin 1560
const YATAK = { x: 180, y: 1660, w: 470, h: 130 };
function geceOda(c, s, o = {}) {
  const t = s.t;
  A.babaEviIc(c, s, { kapiAcik: o.kapiAcik || 0 });
  // pencereyi gece yap
  c.save(); c.beginPath(); c.rect(300, 650, 260, 270); c.clip();
  c.fillStyle = dogrusalGrad(c, 0, 650, 0, 920, [[0, '#0a1024'], [1, '#2a3450']]); c.fillRect(300, 650, 260, 270);
  sekil(c, elips(500, 700, 18, 18), '#eef0d8', { lw: 2 });
  c.fillStyle = '#c8d0e0'; c.fill(egri([[290, 920], [360, 860], [460, 880], [570, 850], [570, 930], [290, 930]], true, 0.3));
  E4.karYagar(c, t, 40);
  c.restore();
  if (o.pencereAcik) {  // içeri açılmış kanat
    sekil(c, cokgen([[560, 650], [660, 630], [660, 940], [560, 920]]), '#6a4a32', { lw: 4, golge: (q) => { q.fillStyle = rgba('#9ab0cc', 0.4); q.fillRect(575, 660, 70, 250); } });
    c.fillStyle = rgba('#eef2f6', 0.85); for (let i = 0; i < 12; i++) { const f = (t * 0.4 + i / 12) % 1; c.beginPath(); c.arc(lerp(430, 380 + i * 30, f), lerp(860, 1500, f), 4, 0, 7); c.fill(); }
    // eşikte kar
    sekil(c, egri([[290, 930], [430, 918], [570, 930], [570, 944], [290, 944]], true, 0.3), '#eef2f6', { lw: 2 });
  }
  if (o.yatak !== false) {
    const { x, y, w, h } = YATAK;
    sekil(c, yuvarlakDik(x, y - h, w, h, 30), '#e8dcc4', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#a89878', 0.6); q.lineWidth = 3; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(x + i * w / 4, y - h); q.lineTo(x + i * w / 4, y); q.stroke(); } } });
    sekil(c, yuvarlakDik(x + 20, y - h - 30, 120, 60, 26), '#f4efe4', { lw: 4 });  // yastık
    O.yorgan(c, [[x + w - 40, y - h - 10], [x + w + 120, y - h + 10], [x + w + 140, y + 10], [x + w - 60, y + 6], [x + w - 120, y - h + 40]], '#b5454a');  // kenara atılmış yorgan
  }
  if (o.izler) izSira(c, o.izler);
}
function izSira(c, a) {  // pencereden yatağa ıslak izler (oda zemininde)
  for (let i = 0; i < 6; i++) {
    const f = i / 5, x = lerp(440, 520, f) + (i % 2 ? 26 : -26), y = lerp(1580, 1840, f), sc = lerp(0.5, 0.9, f);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc * 0.45);
    c.fillStyle = rgba('#3a4a5a', 0.75); c.beginPath(); c.ellipse(0, 20, 14, 18, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, -20, 18, 26, 0, 0, 7); c.fill();
    c.restore();
  }
}

// ---------- tahtada ıslak ayak izleri (insert): pencereden yatağa ----------
function izTahta(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#5a3e28'; c.fillRect(-500, -500, W + 1000, H + 1000);
  for (let i = -6; i < 14; i++) { const x = -300 + i * 130; sekil(c, cokgen([[x, -500], [x + 126, -500], [x + 126 + 60, 2500], [x + 60, 2500]]), i % 2 ? '#62442c' : '#5a3e28', { lw: 4, kontur: '#2a1a10' }); }
  // pencere ışığı (ay)
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = dogrusalGrad(c, 0, -200, 0, 1200, [[0, 'rgba(170,190,255,0.35)'], [1, 'rgba(170,190,255,0)']]); c.beginPath(); c.moveTo(200, -300); c.lineTo(800, -300); c.lineTo(980, 1300); c.lineTo(80, 1300); c.closePath(); c.fill(); c.restore();
  // erimiş kar birikintisi (üstte, pencere dibi)
  c.fillStyle = rgba('#dfe8f4', 0.9); c.beginPath(); c.ellipse(500, 140, 260, 50, 0, 0, 7); c.fill();
  for (let i = 0; i < 8; i++) {
    const f = i / 7, y = lerp(320, 1800, f), x = 540 + (i % 2 ? 1 : -1) * 70, sc = lerp(1.0, 1.9, f);
    c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(i % 2 ? 0.1 : -0.1); if (i % 2) c.scale(-1, 1);
    c.fillStyle = rgba('#20262e', 0.85);
    c.beginPath(); c.ellipse(0, 34, 15, 20, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, -16, 20, 30, 0.08, 0, 7); c.fill(); c.beginPath(); c.ellipse(-6, 10, 10, 18, 0, 0, 7); c.fill();
    [[-14, -54, 7], [-3, -58, 6], [7, -56, 5.5], [15, -51, 5], [21, -43, 4.5]].forEach(([tx, ty, tr]) => { c.beginPath(); c.arc(tx, ty, tr, 0, 7); c.fill(); });
    c.fillStyle = rgba('#a8c4e8', 0.5); c.beginPath(); c.ellipse(-6, -20, 6, 16, 0.1, 0, 7); c.fill();
    c.restore();
  }
  c.fillStyle = rgba('#cfe4ff', 0.8); for (let i = 0; i < 6; i++) { const f = (t * 0.7 + i / 6) % 1; c.beginPath(); c.ellipse(300 + i * 90, 200 + f * 120, 4, 7, 0, 0, 7); c.fill(); }
}

// ---------- karda kırmızı toka (insert) ----------
function tokaKar(c, s) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, H + 400, [[0, '#6a7894'], [1, '#a8b4cc']]); c.fillRect(-500, -500, W + 1000, H + 1000);
  const r = tohum(31); c.fillStyle = rgba('#eef2fa', 0.45); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(-300 + r() * 1700, -300 + r() * 2400, 40 + r() * 110, 8 + r() * 14, 0, 0, 7); c.fill(); }
  // izler toka yanından geçer
  for (let i = 0; i < 5; i++) { const y = 200 + i * 380, x = 780 + (i % 2 ? 50 : -50); c.save(); c.translate(x, y); c.scale(1.4, 0.8); c.fillStyle = rgba('#2a3448', 0.7); c.beginPath(); c.ellipse(0, 20, 16, 20, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, -20, 20, 30, 0, 0, 7); c.fill(); c.restore(); }
  c.save(); c.translate(440, 1000); c.rotate(-0.3); c.scale(2.6, 2.6);
  c.strokeStyle = '#1d1517'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-60, -6 + i * 4); c.bezierCurveTo(-20, -20 + i * 5, 20, 10 - i * 3, 70, -4 + i * 5); c.stroke(); }
  sekil(c, yuvarlakDik(-52, -14, 104, 28, 14), '#d8263a', { lw: 4, golge: (k) => { k.fillStyle = rgba('#ff8a8a', 0.5); k.fillRect(-40, -9, 80, 6); } });
  sekil(c, elips(0, 0, 14, 14), '#f2c84a', { lw: 3 });
  c.restore();
  E4.karYagar(c, t, 50);
  isik(c, 440, 1000, 600, '#ffb050', 0.25, 'screen');
}

// ---------- duvarda taze isim (insert): eski isimler soluk, "BERFİN 9" taze ----------
function duvarIsim(c, s, o = {}) {
  const t = s.t, p = o.p == null ? 1 : o.p;
  M.duvar(c, -500, -500, W + 1000, H + 1000, '#4a433c');
  const r = tohum(73);
  for (let sy = -380; sy < 2600; sy += 128) for (let sx = -420 + (Math.round(sy) % 256 ? 80 : 0); sx < 1480; sx += 220 + r() * 50) { c.strokeStyle = rgba('#1a1412', 0.45); c.lineWidth = 5; c.stroke(yuvarlakDik(sx, sy, 200, 112, 24)); }
  E4.kaziIsim(c, 'ŞİRİN 16', 140, 520, 1.6, { a: 0.3 });
  E4.kaziIsim(c, 'GÜLİZAR 16', 160, 760, 1.6, { a: 0.35 });
  E4.kaziIsim(c, 'ZELAL 16', 520, 600, 1.6, { a: 0.4 });
  // taze kazıntı: harf harf belirir
  const metin = 'BERFİN 9', n = Math.ceil(metin.length * p);
  E4.kaziIsim(c, metin.slice(0, n), 200, 1080, 2.6, { a: 0.95, taze: true });
  // ilk çentik
  if (p >= 1) { c.strokeStyle = rgba('#efe4cc', 0.9); c.lineWidth = 9; c.beginPath(); c.moveTo(860, 1000); c.lineTo(850, 1150); c.stroke(); }
  // sıva tozu
  c.fillStyle = rgba('#d8ccb4', 0.6); for (let i = 0; i < 20; i++) { const f = (t * 0.3 + i / 20) % 1; c.beginPath(); c.arc(260 + (i * 47) % 600, 1120 + f * 500, 3, 0, 7); c.fill(); }
  isik(c, 700, 1100, 1000, '#ffb050', 0.3 * A.titre(t), 'screen');
}

// ---------- hava deliğinde iki göz (insert) ----------
function delikGoz(c, s, o = {}) {
  const t = s.t, a = o.a == null ? 1 : o.a;
  M.duvar(c, -500, -500, W + 1000, H + 1000, '#3a342e');
  const r = tohum(12);
  for (let sy = -380; sy < 2600; sy += 150) for (let sx = -420 + (Math.round(sy) % 300 ? 90 : 0); sx < 1480; sx += 260 + r() * 50) { c.strokeStyle = rgba('#14100e', 0.5); c.lineWidth = 6; c.stroke(yuvarlakDik(sx, sy, 240, 132, 26)); }
  // delik
  const x = 540, y = 900, w = 620, h = 360;
  sekil(c, yuvarlakDik(x - w / 2, y - h / 2, w, h, 20), '#070809', { lw: 10, kontur: '#1a1612' });
  c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip();
  // ay ışıklı dış (çok koyu mavi) + saç telleri
  c.fillStyle = rgba('#1a2238', 0.8); c.fillRect(x - w / 2, y - h / 2, w, h);
  if (a > 0) {
    c.globalAlpha = a;
    c.fillStyle = '#c4b2a4'; c.beginPath(); c.ellipse(x, y + 60, 230, 200, 0, 0, 7); c.fill();  // yüz (yarısı karanlıkta)
    c.fillStyle = rgba('#0a0c14', 0.55); c.fillRect(x - w / 2, y + 60, w, h);
    const kirp = Math.sin(t * 0.7) > 0.97 ? 0.15 : 1;
    for (const ex of [-90, 90]) {
      sekil(c, elips(x + ex, y + 10, 46, 24 * kirp), '#efe8e0', { lw: 4 });
      if (kirp > 0.5) { sekil(c, elips(x + ex + 6, y + 12, 18, 18), '#2a1a14', { lw: 2 }); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + ex + 12, y + 6, 5, 0, 7); c.fill(); }
      c.strokeStyle = '#1a1214'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + ex - 50, y - 34); c.quadraticCurveTo(x + ex, y - 48, x + ex + 48, y - 30); c.stroke();
    }
    // dağınık saç: üstten yüze düşen kalın tutamlar + birkaç ağarmış tel
    for (let i = 0; i < 7; i++) { const sx = x - 290 + i * 95 + (i % 2) * 20, L = 220 + (i * 61) % 180; c.fillStyle = rgba(i % 3 === 1 ? '#6a6466' : '#1a1416', 0.95); c.beginPath(); c.moveTo(sx - 40, y - h / 2); c.bezierCurveTo(sx - 30, y - h / 2 + L * 0.4, sx + 30 + Math.sin(t + i) * 8, y - h / 2 + L * 0.7, sx + 6, y - h / 2 + L); c.bezierCurveTo(sx + 40, y - h / 2 + L * 0.6, sx + 40, y - h / 2 + L * 0.3, sx + 50, y - h / 2); c.closePath(); c.fill(); }
    c.strokeStyle = rgba('#b8b2b4', 0.8); c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const sx = x - 250 + i * 100; c.beginPath(); c.moveTo(sx, y - h / 2); c.bezierCurveTo(sx + 40, y - 80, sx - 30, y + 20, sx + 20 + Math.sin(t * 0.8 + i) * 10, y + 90 + (i % 3) * 40); c.stroke(); }
    c.globalAlpha = 1;
  }
  c.restore();
  isik(c, x, y, 500, '#c8d4ff', 0.18, 'screen');
}

// ---------- konağın arka duvarı (gece, dışarıdan) — hava deliği x 640, y 1020; zemin 1700 ----------
const ARKA = { delikX: 640, delikY: 1020, zem: 1700, cikisX: 300 };
function arkaDuvar(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 700, [[0, '#05081a'], [1, '#1e2842']]); c.fillRect(-500, -500, W + 1000, 1300);
  sekil(c, elips(180, 260, 40, 40), '#eef0d8', { lw: 2 }); isik(c, 180, 260, 320, '#dfe6ff', 0.2, 'screen');
  M.duvar(c, -500, 560, W + 1000, ARKA.zem - 560, '#5a5450');
  const r = tohum(44);
  for (let sy = 580; sy < ARKA.zem; sy += 70) for (let sx = -480 + (Math.round(sy) % 140 ? 40 : 0); sx < 1560; sx += 100 + r() * 30) { c.fillStyle = karis('#5a5450', r() < 0.5 ? '#3a3632' : '#7a746c', 0.3 + r() * 0.3); c.strokeStyle = rgba('#24201c', 0.6); c.lineWidth = 3; const p = yuvarlakDik(sx, sy, 88 + r() * 16, 60, 14); c.fill(p); c.stroke(p); }
  sekil(c, cokgen([[-500, 520], [1580, 520], [1580, 580], [-500, 580]]), '#c8d0e0', { lw: 3 });  // saçakta kar
  // hava deliği (içerisi mum ışıklı)
  sekil(c, yuvarlakDik(ARKA.delikX - 50, ARKA.delikY - 30, 100, 60, 6), o.delikIsik ? '#d89a50' : '#0c0a0a', { lw: 5, kontur: '#24201c' });
  if (o.delikIsik) isik(c, ARKA.delikX, ARKA.delikY, 160, '#ffb050', 0.4 * o.delikIsik, 'screen');
  // tünel çıkışı (duvar dibinde)
  if (o.cikis) { sekil(c, egri([[ARKA.cikisX - 110, ARKA.zem], [ARKA.cikisX - 90, ARKA.zem - 120], [ARKA.cikisX + 90, ARKA.zem - 120], [ARKA.cikisX + 110, ARKA.zem]], true, 0.3), '#050404', { lw: 5, kontur: '#24201c' }); }
  // kar zemin
  sekil(c, cokgen([[-500, ARKA.zem], [1580, ARKA.zem], [1580, 2400], [-500, 2400]]), '#8a98b4', { kontur: false });
  sekil(c, egri([[-500, ARKA.zem + 10], [300, ARKA.zem - 20], [800, ARKA.zem + 5], [1580, ARKA.zem - 10], [1580, ARKA.zem + 40], [-500, ARKA.zem + 40]], true, 0.3), '#a8b4cc', { kontur: false });
  E4.karYagar(c, t, 60);
}

// ---------- beşiğin altındaki geçit (insert): tahta kalkar ----------
function gecitYakin(c, s, o = {}) {
  const t = s.t, p = o.p || 0;
  c.fillStyle = '#2e2016'; c.fillRect(-500, -500, W + 1000, H + 1000);
  for (let i = -3; i < 8; i++) { const y = -200 + i * 260; sekil(c, cokgen([[-500, y], [1580, y + 30], [1580, y + 280], [-500, y + 250]]), i % 2 ? '#3a2a1c' : '#34251a', { lw: 5, kontur: '#140c08' }); }
  // kalkan tahta: y 820–1080 arası; menteşe solda
  const y0 = 840, y1 = 1100;
  c.fillStyle = '#030202'; c.fill(cokgen([[140, y0], [940, y0 + 10], [940, y1 + 10], [140, y1]]));
  // aşağı inen taş basamaklar
  c.save(); c.beginPath(); c.rect(140, y0, 800, y1 - y0 + 10); c.clip();
  for (let i = 0; i < 4; i++) { const yy = y0 + 40 + i * 50, k = 1 - i * 0.18; sekil(c, cokgen([[540 - 300 * k, yy], [540 + 300 * k, yy], [540 + 280 * k, yy + 30], [540 - 280 * k, yy + 30]]), karis('#3a3632', '#000000', i * 0.25), { lw: 2, kontur: '#14100e' }); }
  c.restore();
  // tahta kalkıyor: menteşe üst kenarda, bize doğru döner
  const L = y1 - y0, alt = y0 + L * Math.cos(p * Math.PI / 2), ust = y0 - L * 0.7 * Math.sin(p * Math.PI / 2);
  if (p < 0.98) sekil(c, cokgen([[140, y0], [940, y0 + 10], [940, alt + 10], [140, alt]]), '#4a3422', { lw: 5, kontur: '#140c08' });
  if (p > 0.02) sekil(c, cokgen([[140, y0], [940, y0 + 10], [960, ust + 10], [120, ust]]), '#5a4030', { lw: 5, kontur: '#140c08' });
  // fener ışığı
  isik(c, 700, 600, 900, '#ffb050', 0.35 * A.titre(t), 'screen');
  // soğuk hava / toz
  if (p > 0.6) { c.fillStyle = rgba('#a8b4cc', 0.3); for (let i = 0; i < 12; i++) { const f = (t * 0.5 + i / 12) % 1; c.beginPath(); c.arc(300 + i * 50, y1 - f * 300, 6, 0, 7); c.fill(); } }
}

// ---------- dar taş tünel (perspektif); fener ışığı ----------
function tunel(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#060504'; c.fillRect(-500, -500, W + 1000, H + 1000);
  // halkalar: uzaktan yakına
  for (let i = 8; i >= 0; i--) {
    const k = Math.pow(0.72, i), cx = 540, cy = 1150, w = 1300 * k, h = 1300 * k;
    const g = karis('#3a3430', '#060504', Math.min(1, i / 7));
    sekil(c, egri([[cx - w / 2, cy + h * 0.45], [cx - w / 2, cy - h * 0.15], [cx, cy - h * 0.5], [cx + w / 2, cy - h * 0.15], [cx + w / 2, cy + h * 0.45]], true, 0.35), g, { lw: Math.max(1, 5 * k), kontur: '#0a0806' });
  }
  sekil(c, cokgen([[-500, 1730], [1580, 1730], [1580, 2400], [-500, 2400]]), '#2a2420', { kontur: false });
  c.save(); c.strokeStyle = rgba('#14100e', 0.7); c.lineWidth = 4; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(540 + i * 40, 1300); c.lineTo(540 + i * 260, 2400); c.stroke(); } c.restore();
  c.fillStyle = rgba('#8a9ab8', 0.25); c.beginPath(); c.ellipse(540, 1100, 40, 50, 0, 0, 7); c.fill();  // uzakta çıkış (ay ışığı)
}

// ---------- değirmen (dış, gece): dere kıyısında taş değirmen, su çarkı; kapı x 330–470, pencere 640,1140 ----------
const DEG = { kapiX: 400, zem: 1640, penX: 660, penY: 1180 };
function degirmenDis(c, s, o = {}) {
  const t = s.t, fener = o.fener == null ? 1 : o.fener;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#05081a'], [1, '#1e2842']]); c.fillRect(-500, -500, W + 1000, 1900);
  const r = tohum(5); c.fillStyle = 'rgba(230,236,255,0.6)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(-300 + r() * 1700, -300 + r() * 1100, 1 + r() * 2, 0, 7); c.fill(); }
  sekil(c, elips(880, 380, 40, 40), '#eef0d8', { lw: 2 }); isik(c, 880, 380, 320, '#dfe6ff', 0.2, 'screen');
  M.dag(c, 300, 1100, 800, 500, { gece: true }); M.dag(c, 950, 1150, 600, 380, { gece: true });
  sekil(c, egri([[-500, 1150], [400, 1130], [1580, 1160], [1580, 1400], [-500, 1400]], true, 0.3), '#7d8aa6', { kontur: false });
  for (const [x, y, h, sd] of [[60, 1200, 280, 1], [1000, 1190, 300, 2]]) B.ciplakAgac(c, x, y, h, sd);
  // değirmen binası
  sekil(c, yuvarlakDik(200, 1000, 620, DEG.zem - 1000, 6), '#4a4440', { lw: 6, golge: (q) => {
    const rr = tohum(8); for (let sy = 1010; sy < DEG.zem; sy += 54) for (let sx = 190 + (Math.round(sy) % 108 ? 30 : 0); sx < 820; sx += 80 + rr() * 20) { q.fillStyle = karis('#4a4440', rr() < 0.5 ? '#2a2624' : '#6a625c', 0.3 + rr() * 0.3); q.strokeStyle = rgba('#14100e', 0.6); q.lineWidth = 2.5; const p = yuvarlakDik(sx, sy, 70, 46, 10); q.fill(p); q.stroke(p); }
    q.fillStyle = rgba('#000', 0.25); q.fillRect(660, 1000, 160, DEG.zem - 1000); } });
  sekil(c, cokgen([[170, 1010], [510, 820], [850, 1010]]), '#2a2226', { lw: 5 });
  sekil(c, egri([[180, 1000], [510, 830], [840, 1000], [820, 1016], [510, 860], [200, 1016]], true, 0.2), '#c8d0e0', { lw: 3 });  // çatıda kar
  // kapı
  const ac = o.kapiAcik || 0;
  sekil(c, yuvarlakDik(DEG.kapiX - 80, DEG.zem - 300, 160, 300, 6), ac > 0 ? (fener > 0 ? '#3a2410' : '#050404') : '#3a281a', { lw: 5, kontur: '#14100e' });
  if (ac > 0) sekil(c, cokgen([[DEG.kapiX - 80, DEG.zem - 300], [DEG.kapiX - 80 - 60 * ac, DEG.zem - 290], [DEG.kapiX - 80 - 60 * ac, DEG.zem + 10], [DEG.kapiX - 80, DEG.zem]]), '#3a281a', { lw: 4 });
  // pencere
  sekil(c, yuvarlakDik(DEG.penX - 60, DEG.penY - 60, 120, 110, 4), fener > 0 && !o.penKarart ? '#f0a040' : '#0a0c12', { lw: 5, kontur: '#14100e' });
  cizgi(c, [[DEG.penX, DEG.penY - 60], [DEG.penX, DEG.penY + 50]], 5, '#14100e');
  if (fener > 0 && !o.penKarart) isik(c, DEG.penX, DEG.penY, 260, '#ffb050', 0.5 * fener * A.titre(t), 'screen');
  // su çarkı (sağ yanda) + dere
  c.save(); c.translate(900, 1500); c.rotate(t * 0.4);
  c.strokeStyle = '#2a1e16'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 170, 0, 7); c.stroke();
  for (let i = 0; i < 10; i++) { c.save(); c.rotate(i / 10 * Math.PI * 2); sekil(c, yuvarlakDik(-12, -190, 24, 190, 4), '#3a2a1e', { lw: 3 }); sekil(c, yuvarlakDik(-30, -210, 60, 34, 4), '#4a3424', { lw: 3 }); c.restore(); }
  c.restore();
  c.fillStyle = dogrusalGrad(c, 0, DEG.zem, 0, 2400, [[0, '#2a3a54'], [1, '#141c2c']]); c.fill(egri([[640, 2400], [760, DEG.zem + 20], [1580, DEG.zem], [1580, 2400]], true, 0.3));
  c.strokeStyle = rgba('#b8cce8', 0.4); c.lineWidth = 3; for (let i = 0; i < 12; i++) { const f = (r() + t * 0.15) % 1, y = DEG.zem + 60 + r() * 600; c.beginPath(); c.moveTo(lerp(1500, 700, f), y); c.lineTo(lerp(1500, 700, f) - 40, y + 4); c.stroke(); }
  // karlı kıyı
  sekil(c, egri([[-500, DEG.zem], [200, DEG.zem + 4], [700, DEG.zem], [760, DEG.zem + 30], [640, 2400], [-500, 2400]], true, 0.3), '#8a98b4', { kontur: false });
  E4.karYagar(c, t, 50);
}

// ---------- değirmen (iç): ahşap kirişler, değirmen taşı x 560, çuvallar; arka kapı sağda; ön kapı solda ----------
const DIC = { zem: 1640, tasX: 560, kapiSol: 120, kapiSag: 960 };
function degirmenIc(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#1e1610'; c.fillRect(-500, -500, W + 1000, H + 1000);
  // tahta duvar
  for (let i = -4; i < 14; i++) { const x = -300 + i * 110; sekil(c, yuvarlakDik(x, 300, 106, DIC.zem - 300, 4), i % 2 ? '#3a2a1c' : '#34251a', { lw: 4, kontur: '#140c08' }); }
  // ay ışığı aralıkları
  if (o.ay) { c.save(); c.globalCompositeOperation = 'screen'; for (const x of [260, 600, 860]) { c.fillStyle = dogrusalGrad(c, x, 300, x + 200, 1700, [[0, `rgba(170,190,255,${0.35 * o.ay})`], [1, 'rgba(170,190,255,0)']]); c.beginPath(); c.moveTo(x - 6, 300); c.lineTo(x + 6, 300); c.lineTo(x + 240, 1700); c.lineTo(x + 200, 1700); c.closePath(); c.fill(); } c.restore(); }
  // kirişler
  for (const y of [300, 520]) sekil(c, yuvarlakDik(-500, y, W + 1000, 50, 4), '#4a3422', { lw: 5 });
  sekil(c, yuvarlakDik(400, 300, 50, DIC.zem - 300, 4), '#4a3422', { lw: 5 });
  // kapılar
  sekil(c, yuvarlakDik(DIC.kapiSol - 90, DIC.zem - 420, 180, 420, 6), o.solAcik ? '#0e1424' : '#2a1c12', { lw: 5, kontur: '#140c08' });
  if (o.solAcik) { isik(c, DIC.kapiSol, DIC.zem - 200, 260, '#9ab0e0', 0.25, 'screen'); }
  sekil(c, yuvarlakDik(DIC.kapiSag - 80, DIC.zem - 400, 160, 400, 6), o.sagAcik ? '#0e1424' : '#2a1c12', { lw: 5, kontur: '#140c08' });
  // zemin
  sekil(c, cokgen([[-500, DIC.zem], [1580, DIC.zem], [1580, 2400], [-500, 2400]]), '#2e2218', { kontur: false });
  c.fillStyle = rgba('#d8ccb4', 0.12); for (let i = 0; i < 30; i++) c.fillRect(-200 + (i * 97) % 1400, DIC.zem + 40 + (i * 53) % 500, 30, 4);  // un tozu
  // değirmen taşı (büyük, yuvarlak, kaidesinde)
  sekil(c, yuvarlakDik(DIC.tasX - 200, DIC.zem - 140, 400, 140, 10), '#4a3a2a', { lw: 5 });
  sekil(c, elips(DIC.tasX, DIC.zem - 180, 210, 56), '#8a847c', { lw: 5, golge: (q) => { q.fillStyle = rgba('#5a5450', 0.6); q.beginPath(); q.ellipse(DIC.tasX, DIC.zem - 180, 40, 12, 0, 0, 7); q.fill(); } });
  sekil(c, yuvarlakDik(DIC.tasX - 200, DIC.zem - 186, 400, 50, 8), '#7a746c', { lw: 4, kontur: KONTUR });
  // çuvallar
  for (const [x, y, k] of (o.cuvallar || [[220, DIC.zem, 1], [300, DIC.zem, 0.8], [820, DIC.zem, 1]])) sekil(c, egri([[x - 60 * k, y], [x - 70 * k, y - 80 * k], [x - 40 * k, y - 150 * k], [x + 40 * k, y - 150 * k], [x + 70 * k, y - 80 * k], [x + 60 * k, y]], true, 0.4), '#b89c72', { lw: 4, golge: (q) => { q.strokeStyle = rgba('#7a6448', 0.7); q.lineWidth = 3; q.beginPath(); q.moveTo(x - 30 * k, y - 140 * k); q.lineTo(x + 30 * k, y - 140 * k); q.stroke(); } });
  // asılı fener
  if (o.fener != null) { cizgi(c, [[700, 520], [700, 640]], 3, '#14100e'); A.gazLambasi(c, 700, 860, 0.9, t, o.fener); }
}

// ---------- karlı tarla (gece, değirmenin arkası): uzakta değirmen siluet ----------
function karTarla(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#05081a'], [1, '#1e2842']]); c.fillRect(-500, -500, W + 1000, 1900);
  M.dag(c, 300, 1150, 800, 500, { gece: true });
  sekil(c, egri([[-500, 1200], [400, 1180], [1580, 1210], [1580, 2400], [-500, 2400]], true, 0.3), '#7d8aa6', { kontur: false });
  // uzakta değirmen siluet
  c.save(); c.translate(860, 1220); c.scale(0.3, 0.3); sekil(c, yuvarlakDik(-300, -600, 600, 600, 6), '#24222a', { lw: 8 }); sekil(c, cokgen([[-340, -590], [0, -800], [340, -590]]), '#1a181e', { lw: 8 }); c.restore();
  const r = tohum(15); c.fillStyle = rgba('#a8b4cc', 0.5); for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(-300 + r() * 1700, 1300 + r() * 900, 60 + r() * 120, 10 + r() * 14, 0, 0, 7); c.fill(); }
  E4.karYagar(c, t, 70);
}
// el feneri (elde) + ışık hüzmesi
const elFeneri = (yon = -1) => (q, eL, eR) => {
  const [x, y] = eR;
  q.save(); q.translate(x, y); q.rotate(yon * 0.2);
  sekil(q, yuvarlakDik(-8, -8, 40 * -yon, 16, 4), '#2a2a2e', { lw: 2 });
  q.globalCompositeOperation = 'screen'; q.fillStyle = dogrusalGrad(q, 0, 0, 700 * yon, 0, [[0, 'rgba(255,250,220,0.6)'], [1, 'rgba(255,250,220,0)']]);
  q.beginPath(); q.moveTo(0, 0); q.lineTo(700 * yon, -110); q.lineTo(700 * yon, 110); q.closePath(); q.fill();
  q.restore();
};

// ---------- sınıf: kara tahta, pencere, sıralar ----------
function sinif(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -500, -500, W + 1000, 2160, '#e8dcc0');
  c.fillStyle = '#9ab07a'; c.fillRect(-500, 1300, W + 1000, 360);  // lambri
  // kara tahta
  sekil(c, yuvarlakDik(80, 640, 640, 380, 8), '#2e4a3a', { lw: 8, kontur: '#6a4a32' });
  c.save(); c.font = '64px ElYazisi'; c.fillStyle = rgba('#f4f1ea', 0.9); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(o.yazi || 'Günaydın kızlar', 130, 760); c.font = '46px ElYazisi'; c.fillText('Bugün: Okumak özgürlüktür.', 130, 870); c.restore();
  // pencere (bahar)
  M.pencere(c, 790, 640, 240, 300, (q, x, y, w, h) => { A.bahar(q, x, y, w, h); M.kavak(q, x + w * 0.6, y + h, h * 0.8, '#5f8a3a', t); }, {});
  // Atatürk köşesi yerine bayrak + harita
  sekil(c, yuvarlakDik(-160, 700, 200, 260, 6), '#e8d8b0', { lw: 5, golge: (q) => { q.fillStyle = '#7aa0c8'; q.fillRect(-150, 720, 180, 220); q.fillStyle = '#a8c890'; q.beginPath(); q.ellipse(-60, 830, 70, 50, 0.3, 0, 7); q.fill(); } });
  M.zemin(c, -500, 1660, W + 1000, 800, '#8a6a4a');
}
// sıra (öğrencinin önünde)
function sira(c, x, y, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-120, -200, 240, 30, 6), '#a87a4a', { lw: 4 });
  for (const lx of [-100, 90]) sekil(c, yuvarlakDik(lx, -170, 12, 170, 3), '#4a3a2a', { lw: 3 });
  sekil(c, yuvarlakDik(-40, -226, 80, 26, 4), '#f4f1ea', { lw: 2 });  // defter
  c.restore();
}

// ---------- sofra (yer sofrası, çaylar) ----------
function sofra(c, x, y, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, elips(0, 0, 240, 60), '#c89a5a', { lw: 5 });
  sekil(c, yuvarlakDik(-200, 0, 400, 40, 10), '#8a6438', { lw: 4 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, gx = Math.cos(a) * 150, gy = Math.sin(a) * 30 - 14; sekil(c, yuvarlakDik(gx - 12, gy - 34, 24, 36, 5), '#a8401e', { lw: 2.5 }); }
  sekil(c, elips(0, -20, 70, 20), '#e8d8b0', { lw: 3 });
  c.restore();
}

// ---------- kütüphane tabelası (konak cephesine) ----------
function tabela(c, x, y, metin, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-260, -50, 520, 100, 10), '#2a4a6a', { lw: 6, kontur: '#14202e' });
  c.font = 'bold 40px Sans2'; c.fillStyle = '#f4f1ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(metin, 0, 2);
  c.restore();
}

module.exports = { YATAK, geceOda, izTahta, tokaKar, duvarIsim, delikGoz, ARKA, arkaDuvar, gecitYakin, tunel, DEG, degirmenDis, DIC, degirmenIc, karTarla, elFeneri, sinif, sira, sofra, tabela };
