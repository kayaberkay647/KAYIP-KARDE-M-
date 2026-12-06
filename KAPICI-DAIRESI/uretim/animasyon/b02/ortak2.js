// KAPICI DAİRESİ 2. Bölüm — yeni mekânlar ve nesneler
// Yatak odası (demir karyola, oda kapısı, askıda önlük), banyo lavabosu, kirli eller, Arda'nın resim defteri
// (mum boya çizimler), aidat defterindeki "KAPICILAR" listesi, basınç saati, gece kaydı (telefon, gece görüşü)
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const { mum, tara } = require('../mumboya');
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

const TEN = Kr.K.DEFNE.ten;
const KOMUR = '#2a2628';

// ---------- ekran dışı katman: nesneyi çiz, yalnızca onun üstüne leke at ----------
let _ko = null;
function katmanli(ctx, ciz, ust) {
  if (!_ko) _ko = C.createCanvas(W, H);
  const oc = _ko.getContext('2d'), m = ctx.getTransform();
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, W, H);
  oc.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  ciz(oc);
  oc.globalCompositeOperation = 'source-atop'; ust(oc); oc.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(_ko, 0, 0); ctx.restore();
}

// açık avuç, kömür karası (kir 0..1). o.ayna: sol el
function kirliAvuc(ctx, x, y, s, rot, kir = 1, o = {}) {
  const ten = o.ten || TEN;
  ctx.save(); ctx.translate(x, y); if (o.ayna) ctx.scale(-1, 1); ctx.rotate(rot); ctx.scale(s, s);
  if (o.kol) { uzuv(ctx, [[0, 60], [0, 460]], 118, o.kol, 5); uzuv(ctx, [[0, 60], [0, 92]], 122, koyu(o.kol, 0.12), 4); }
  katmanli(ctx, (c) => Y.acikEl(c, 0, 0, 1, 0, ten, null), (c) => {
    if (kir <= 0) return;
    c.fillStyle = dogrusalGrad(c, 0, -170, 0, 70, [[0, rgba(KOMUR, 0.92 * kir)], [0.45, rgba(KOMUR, 0.7 * kir)], [1, rgba(KOMUR, 0.25 * kir)]]); c.fillRect(-140, -200, 280, 300);
    const r = tohum(o.seed || 5);
    for (let i = 0; i < 26; i++) { c.fillStyle = rgba(r() < 0.5 ? '#141214' : '#3a3436', (0.25 + r() * 0.4) * kir); c.beginPath(); c.ellipse(-60 + r() * 120, -150 + r() * 210, 6 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); c.fill(); }
    // tırnak dipleri (her zaman koyu)
    for (const [fx, a, L] of [[-38, -0.12, 96], [-13, -0.04, 112], [13, 0.03, 108], [37, 0.1, 90]]) { c.save(); c.translate(fx, -52); c.rotate(a); c.fillStyle = rgba('#100e10', 0.5 + 0.5 * kir); c.beginPath(); c.ellipse(0, -L + 6, 11, 12, 0, 0, 7); c.fill(); c.restore(); }
    c.save(); c.translate(-72, -44); c.fillStyle = rgba('#100e10', 0.5 + 0.4 * kir); c.beginPath(); c.ellipse(-10, -6, 12, 11, 0, 0, 7); c.fill(); c.restore();
  });
  ctx.restore();
}

// ---------- yardımcı izler ----------
function komurIzi(ctx, x, y, s, rot, a = 0.7, sol = true) { // kara ayak izi
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (sol ? 1 : -1), s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(22,20,22,0.8)';
  ctx.beginPath(); ctx.ellipse(0, -14, 14, 24, 0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1, 22, 11, 14, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function komurTozu(ctx, x, y, w, h, seed, a = 0.6) {
  const r = tohum(seed); ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 46; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(25,22,24,0.55)' : 'rgba(45,40,42,0.35)'; ctx.beginPath(); ctx.ellipse(x + (r() - 0.5) * w, y + (r() - 0.5) * h, 4 + r() * 18, 3 + r() * 7, r() * 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
// askıda gri kapıcı önlüğü (x,y: kanca)
function onlukAski(ctx, x, y, s = 1, sal = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(sal * 0.04);
  sekil(ctx, yuvarlakDik(-14, -18, 28, 22, 6), '#b88f3e', { lw: 3 });
  cizgi(ctx, [[-40, 70], [0, 6], [40, 70]], 7, '#6e7175');
  sekil(ctx, egri([[-46, 64], [46, 64], [60, 200], [92, 230], [96, 470], [0, 486], [-96, 470], [-92, 230], [-60, 200]], true, 0.22), '#8e9194', { lw: 5, golge: (c) => {
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(30, 60, 80, 440);
    c.strokeStyle = 'rgba(60,62,66,0.45)'; c.lineWidth = 3; for (const xx of [-50, 10, 60]) { c.beginPath(); c.moveTo(xx, 250); c.lineTo(xx * 1.1, 476); c.stroke(); }
  } });
  cizgi(ctx, [[-96, 226], [96, 226]], 7, '#7a7d80');
  sekil(ctx, yuvarlakDik(-52, 290, 104, 84, 8), '#868a8d', { lw: 3.5 });
  cizgi(ctx, [[-96, 228], [-118, 300], [-110, 360]], 6, '#7a7d80'); cizgi(ctx, [[96, 228], [116, 296], [108, 350]], 6, '#7a7d80');
  // kömür lekeleri
  komurTozu(ctx, 10, 420, 140, 60, 9, 0.7);
  ctx.restore();
}

// ---------- yatak odası ----------
const YATAK = { x0: 60, x1: 745, ust: 1222, alt: 1330, zemin: 1500 };
const ODA_KAPI = { x: 840, y: 620, w: 236, h: 880 };
// o: { t, gece, kayit (gece görüşü için aydınlık), kurek, onluk ('aski'|false), izler (0..1), kapiAc (0..1), kapiIci(ctx),
//      yatan(ctx) (şilte ile battaniye arası), battaniye: { sol, ust } veya 'yok', onPlan, sabah }
function yatakOdasi(ctx, o = {}) {
  const t = o.t || 0;
  // duvar kâğıdı
  ctx.fillStyle = '#dccbb3'; ctx.fillRect(-600, -900, 2400, 2400);
  ctx.fillStyle = 'rgba(160,96,90,0.14)';
  for (let j = 0; j < 42; j++) for (let i = 0; i < 30; i++) { const x = -600 + i * 84 + (j % 2) * 42, y = -900 + j * 60; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 6, y); ctx.fill(); }
  // parke + süpürgelik
  ctx.fillStyle = '#a8794a'; ctx.fillRect(-600, 1500, 2400, 1200);
  const r = tohum(29); for (let j = 0; j < 12; j++) for (let i = -4; i < 14; i++) { ctx.fillStyle = karis('#a8794a', r() < 0.5 ? '#8a5e34' : '#c08e5a', r() * 0.6); ctx.fillRect(i * 130 + (j % 2) * 65, 1500 + j * 60, 128, 58); }
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-600, 1500, 2400, 30);
  sekil(ctx, cokgen([[-600, 1470], [1800, 1470], [1800, 1502], [-600, 1502]]), '#efe6d2', { lw: 3 });
  // kilim
  sekil(ctx, cokgen([[130, 1560], [820, 1560], [900, 1760], [60, 1760]]), '#9a3a34', { lw: 4, golge: (c) => { c.strokeStyle = 'rgba(240,210,150,0.5)'; c.lineWidth = 6; c.strokeRect(160, 1590, 690, 140); c.fillStyle = 'rgba(240,210,150,0.35)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(240 + i * 110, 1600); c.lineTo(280 + i * 110, 1660); c.lineTo(240 + i * 110, 1720); c.lineTo(200 + i * 110, 1660); c.fill(); } } });
  // pencere
  const px = 150, py = 300, pw = 380, ph = 520, gece = !!o.gece || !!o.kayit;
  sekil(ctx, yuvarlakDik(px - 22, py - 22, pw + 44, ph + 44, 4), '#f2ede2', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  if (gece) {
    ctx.fillStyle = dogrusalGrad(ctx, 0, py, 0, py + ph, [[0, '#0c1230'], [1, '#26305a']]); ctx.fillRect(px, py, pw, ph);
    const rr = tohum(5); for (let i = 0; i < 7; i++) { const bx = px - 30 + i * 66, bh = 160 + rr() * 260; ctx.fillStyle = '#141a34'; ctx.fillRect(bx, py + ph - bh, 62, bh); if (rr() < 0.4) { ctx.fillStyle = '#ffcf7a'; ctx.fillRect(bx + 18, py + ph - bh + 30, 14, 18); } }
    ctx.fillStyle = '#f4efe0'; ctx.beginPath(); ctx.arc(px + pw * 0.72, py + 110, 32, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = dogrusalGrad(ctx, 0, py, 0, py + ph, [[0, '#a9cbe2'], [1, '#f6e3c0']]); ctx.fillRect(px, py, pw, ph);
    const rr = tohum(5); for (let i = 0; i < 7; i++) { const bx = px - 30 + i * 66, bh = 160 + rr() * 260; ctx.fillStyle = ['#c46e4f', '#d9b26a', '#e8dcc0', '#b9806a'][i % 4]; ctx.fillRect(bx, py + ph - bh, 62, bh); ctx.fillStyle = '#a8553a'; ctx.fillRect(bx - 4, py + ph - bh - 14, 70, 16); }
    B.guvercin(ctx, px + 250, py + 170, 0.5, t, 3);
  }
  ctx.restore();
  cizgi(ctx, [[px + pw / 2, py], [px + pw / 2, py + ph]], 12, '#f2ede2'); cizgi(ctx, [[px, py + ph * 0.34], [px + pw, py + ph * 0.34]], 12, '#f2ede2');
  // perdeler (hardal) + korniş
  cizgi(ctx, [[px - 80, py - 50], [px + pw + 80, py - 50]], 10, '#6b4a32');
  for (const [a0, a1] of [[px - 70, px + 40], [px + pw - 40, px + pw + 70]]) {
    sekil(ctx, egri([[a0, py - 52], [a1, py - 52], [a1 + 10, py + 300], [a1 - 6, py + 640], [a0 + 4, py + 650], [a0 - 8, py + 300]], true, 0.25), '#d39a35', { lw: 4, golge: (c) => { c.strokeStyle = 'rgba(120,70,10,0.35)'; c.lineWidth = 6; for (let k = 1; k < 4; k++) { const xx = lerp(a0, a1, k / 4); c.beginPath(); c.moveTo(xx, py - 40); c.lineTo(xx + 4, py + 640); c.stroke(); } } });
  }
  // duvarda Defne'nin çizimi (çerçeveli)
  sekil(ctx, yuvarlakDik(600, 380, 170, 210, 4), '#3a2a22', { lw: 4 });
  sekil(ctx, yuvarlakDik(614, 394, 142, 182, 2), '#f2ead8', { lw: 2, golge: (c) => { c.fillStyle = '#e8b04a'; c.beginPath(); c.arc(685, 460, 30, 0, 7); c.fill(); c.fillStyle = '#5a7a8a'; c.fillRect(630, 510, 110, 50); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(640, 510); c.lineTo(685, 476); c.lineTo(730, 510); c.fill(); } });
  // oda kapısı (menteşe sağda) + askı
  const { x, y, w, h } = ODA_KAPI, ac = o.kapiAc || 0;
  sekil(ctx, yuvarlakDik(x - 22, y - 22, w + 44, h + 22, 4), '#efe6d2', { lw: 5 });
  ctx.fillStyle = '#17110e'; ctx.fillRect(x, y, w, h);
  if (ac > 0) {
    ctx.fillStyle = dogrusalGrad(ctx, x, y, x, y + h, [[0, '#2a2420'], [1, '#3a302a']]); ctx.fillRect(x, y, w, h);
    if (o.kapiIci) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.kapiIci(ctx, ODA_KAPI); ctx.restore(); }
  }
  const kw = w * (1 - ac * 0.8);
  sekil(ctx, cokgen([[x + w - kw, y + ac * 26], [x + w, y], [x + w, y + h], [x + w - kw, y + h - ac * 10]]), '#9a6a48', { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#3a2214', 0.5); c.lineWidth = 5; c.strokeRect(x + w - kw + kw * 0.14, y + 60, kw * 0.72, h * 0.36); c.strokeRect(x + w - kw + kw * 0.14, y + h * 0.5, kw * 0.72, h * 0.42);
  } });
  if (ac < 0.3) {
    ctx.save(); ctx.translate(x + 40, y + h * 0.55); ctx.scale(-0.8, 0.8); B.kapiKolu(ctx, 0, 0, 1); ctx.restore();
    if (o.onluk === 'aski') onlukAski(ctx, x + w * 0.56, y + 150, 0.62, Math.sin(t * 1.3));
    else sekil(ctx, yuvarlakDik(x + w * 0.56 - 9, y + 140, 18, 16, 5), '#b88f3e', { lw: 3 });
  }
  // yatak: başlık (demir, solda)
  const Y0 = YATAK, demir = '#2c3434';
  for (const bx of [36, 108]) uzuv(ctx, [[bx, 1500], [bx, 900]], 20, demir, 4);
  uzuv(ctx, [[36, 905], [72, 862], [108, 905]], 16, demir, 4);
  for (const yy of [990, 1180]) uzuv(ctx, [[36, yy], [108, yy]], 12, demir, 3);
  for (const bx of [60, 84]) cizgi(ctx, [[bx, 990], [bx, 1180]], 7, '#3a4444');
  for (const bx of [36, 108]) sekil(ctx, elips(bx, 890, 15, 15), '#b88f3e', { lw: 3 });
  // şilte + çarşaf
  sekil(ctx, yuvarlakDik(Y0.x0, Y0.ust, Y0.x1 - Y0.x0, Y0.alt - Y0.ust, 18), '#f3efe6', { lw: 5, golge: (c) => { c.fillStyle = 'rgba(150,140,130,0.18)'; c.fillRect(Y0.x0, Y0.ust + 60, Y0.x1 - Y0.x0, 60); } });
  uzuv(ctx, [[Y0.x0 - 10, Y0.alt + 18], [Y0.x1 + 10, Y0.alt + 18]], 26, demir, 4);
  for (const bx of [Y0.x0 + 6, Y0.x1 - 6]) uzuv(ctx, [[bx, Y0.alt + 18], [bx, 1500]], 16, demir, 4);
  // yastık
  sekil(ctx, egri([[96, 1232], [92, 1170], [150, 1140], [280, 1146], [318, 1186], [306, 1236]], true, 0.4), '#f8f4ec', { lw: 4.5, golge: (c) => { c.strokeStyle = 'rgba(160,150,140,0.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 1200); c.quadraticCurveTo(200, 1175, 260, 1200); c.stroke(); } });
  if (o.kirliCarsaf) komurTozu(ctx, 420, 1236, 260, 20, 3, 0.8);
  if (o.yatan) o.yatan(ctx);
  // battaniye
  const bt = o.battaniye == null ? { sol: 230, ust: 1176 } : o.battaniye;
  if (bt !== 'yok') {
    const sol = bt.sol, ust = bt.ust, kab = bt.kabarik == null ? 1 : bt.kabarik;
    sekil(ctx, egri([[sol, ust + 30], [sol + 30, ust - 4], [lerp(sol, Y0.x1, 0.35), ust - 18 * kab], [lerp(sol, Y0.x1, 0.7), ust + 6], [Y0.x1 + 16, ust + 30], [Y0.x1 + 22, 1408], [lerp(sol, Y0.x1, 0.5), 1418], [sol - 6, 1400]], true, 0.3), '#3f7f84', { lw: 5, golge: (c) => {
      c.strokeStyle = 'rgba(240,230,200,0.5)'; c.lineWidth = 4; c.setLineDash([12, 9]);
      c.beginPath(); c.moveTo(sol + 20, 1250); c.lineTo(Y0.x1, 1250); c.stroke(); c.beginPath(); c.moveTo(sol + 10, 1340); c.lineTo(Y0.x1 + 16, 1340); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(sol - 20, 1330, Y0.x1 - sol + 60, 100);
    } });
  }
  // ayak ucu
  for (const bx of [700, 760]) uzuv(ctx, [[bx, 1500], [bx, 1080]], 18, demir, 4);
  uzuv(ctx, [[700, 1086], [730, 1060], [760, 1086]], 14, demir, 4); uzuv(ctx, [[700, 1150], [760, 1150]], 10, demir, 3);
  for (const bx of [700, 760]) sekil(ctx, elips(bx, 1074, 13, 13), '#b88f3e', { lw: 3 });
  // kürek (ayak ucuna dayalı), toz, izler
  if (o.kurek) { komurTozu(ctx, 880, 1500, 140, 26, 21, 0.85); B.kurek(ctx, 770, 1066, 0.55, -0.25, { komur: true }); }
  const iz = o.izler || 0;
  if (iz > 0) { const n = 7; for (let i = 0; i < n * iz; i++) { const f = i / (n - 1); komurIzi(ctx, lerp(960, 560, f) + (i % 2 ? 18 : -18), lerp(1530, 1640, f) + Math.sin(f * 4) * 14, 1.05 + f * 0.2, Math.PI / 2 + 0.25, 0.75, i % 2 === 0); } }
  if (o.onPlan) o.onPlan(ctx);
  // ışık
  if (o.gece) { O.gece(ctx, 0.8, '#2a3a6e'); O.karartma(ctx, 0.3); isik(ctx, px + pw * 0.7, py + 110, 360, '#cfdcff', 0.12); }
  else if (o.kayit) { isik(ctx, 420, 1100, 900, '#ffffff', 0.12); }
  else {
    isik(ctx, px + pw / 2, py + ph / 2, 700, '#ffe7b8', 0.3);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,228,170,0.13)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw + 360, 1500); ctx.lineTo(px + 120, 1500); ctx.fill(); ctx.restore();
  }
}

// yatakta yatan / doğrulan karakter: kalça (hx,hy) pivot; a: -PI/2 yatık (baş solda) → 0 oturur
function yataktaKisi(ctx, ad, hx, hy, s, a, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = s * (k.olcek || 1);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  const r = O.kisi(ctx, ad, 0, (b.basY - b.kalcaY) * ss, s, { ...o, bacak: false, zeminGolge: false });
  ctx.restore();
  return r;
}

// ---------- banyo ----------
// lavabo yukarıdan-önden; o: { t, kara (suyun kirliliği 0..1), akis (musluk 0..1), onPlan }
function lavabo(ctx, o = {}) {
  const t = o.t || 0, kara = o.kara == null ? 1 : o.kara;
  // fayans
  ctx.fillStyle = '#d6e4e0'; ctx.fillRect(-600, -900, 2400, 3000);
  ctx.strokeStyle = 'rgba(90,120,115,0.35)'; ctx.lineWidth = 3;
  for (let x = -600; x < 1800; x += 120) { ctx.beginPath(); ctx.moveTo(x, -900); ctx.lineTo(x, 2100); ctx.stroke(); }
  for (let y = -900; y < 2100; y += 120) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1800, y); ctx.stroke(); }
  // ayna kenarı (üstte)
  sekil(ctx, yuvarlakDik(240, 60, 600, 380, 20), '#b9c6cc', { lw: 5, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(300, 80); c.lineTo(420, 80); c.lineTo(280, 300); c.lineTo(260, 260); c.fill(); } });
  // tezgâh + lavabo
  sekil(ctx, yuvarlakDik(-200, 700, 1480, 1500, 30), '#f4f2ee', { lw: 6, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(-200, 700, 1480, 40); } });
  sekil(ctx, elips(540, 1240, 420, 330), '#e6e6e2', { lw: 6 });
  ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1240, 400, 312, 0, 0, 7); ctx.clip();
  ctx.fillStyle = radyalGrad(ctx, 540, 1300, 40, 420, [[0, '#cfd2d4'], [1, '#f4f4f2']]); ctx.fillRect(0, 900, 1080, 700);
  // kara su: dönen sarmal
  if (kara > 0) {
    ctx.fillStyle = radyalGrad(ctx, 540, 1300, 10, 330, [[0, rgba('#1c1a1c', 0.95 * kara)], [0.6, rgba('#3a3638', 0.7 * kara)], [1, rgba('#5a5658', 0.15 * kara)]]); ctx.fillRect(0, 900, 1080, 700);
    ctx.strokeStyle = rgba('#141214', 0.6 * kara); ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { ctx.lineWidth = 14 - k * 2; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.22 + t * 3 + k * 1.57, rr = 300 * (1 - i / 60); const xx = 540 + Math.cos(a) * rr * 1.25, yy = 1300 + Math.sin(a) * rr * 0.8; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.strokeStyle = rgba('#ffffff', 0.18); ctx.lineWidth = 6; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.25 + t * 3 + k * 2.1 + 0.6, rr = 260 * (1 - i / 40); const xx = 540 + Math.cos(a) * rr * 1.25, yy = 1300 + Math.sin(a) * rr * 0.8; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  }
  sekil(ctx, elips(540, 1300, 34, 22), '#9a9ea4', { lw: 4 });
  ctx.restore();
  // musluk
  uzuv(ctx, [[540, 760], [540, 880], [540, 960]], 70, '#c9a14a', 5);
  sekil(ctx, yuvarlakDik(500, 940, 80, 40, 12), '#b88f3e', { lw: 4 });
  for (const tx of [380, 700]) { sekil(ctx, elips(tx, 820, 46, 36), '#c9a14a', { lw: 4 }); cizgi(ctx, [[tx - 30, 820], [tx + 30, 820]], 8, '#8a6a2a'); }
  // su akışı
  const ak = o.akis == null ? 1 : o.akis;
  if (ak > 0) { ctx.save(); ctx.globalAlpha = 0.75 * ak; ctx.fillStyle = dogrusalGrad(ctx, 520, 0, 560, 0, [[0, 'rgba(200,225,240,0.6)'], [0.5, 'rgba(255,255,255,0.95)'], [1, 'rgba(200,225,240,0.6)']]); ctx.fillRect(526 + Math.sin(t * 30) * 2, 970, 28, 330); ctx.restore(); }
  if (o.onPlan) o.onPlan(ctx);
  isik(ctx, 540, 300, 900, '#fff6e0', 0.18);
}

// ---------- Arda'nın resim defteri ----------
function daire(cx, cy, r, n = 18, ry = r) { const p = []; for (let i = 0; i <= n; i++) p.push([cx + Math.cos(i / n * 6.283) * r, cy + Math.sin(i / n * 6.283) * ry]); return p; }
function cizimTorba(ctx, x, y, f, seed, sc = 1, yazi) {
  const p = [[-20, 0], [-24, -26], [-10, -42], [-4, -50], [-12, -60], [0, -52], [12, -60], [4, -50], [10, -42], [24, -26], [20, 0], [-20, 0]].map(([a, b]) => [x + a * sc, y + b * sc]);
  tara(ctx, p, f, '#1d1e22', 5 * sc, seed, 0.9); mum(ctx, p, f, '#111114', 4 * sc, seed + 1);
  if (yazi && f > 0.6) { ctx.save(); ctx.globalAlpha = kis((f - 0.6) / 0.4); ctx.font = `bold ${Math.round(26 * sc)}px ElYazisi`; ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(yazi, x, y - 24 * sc); ctx.restore(); }
}
// gri önlüklü bıyıklı amca (baş merkezi x,y; sc ölçek)
function cizimAmca(ctx, x, y, sc, f, seed, o = {}) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, daire(0, 0, 19), f, '#e2b896', 5, seed, 0.9); mum(ctx, daire(0, 0, 20), f, '#5a4030', 5, seed + 1);
  mum(ctx, [[-14, 9], [0, 4], [14, 9]], f, '#e8e4dc', 7, seed + 2);
  mum(ctx, [[0, 20], [0, 110]], f, '#5a4f45', 7, seed + 3);
  tara(ctx, [[-18, 45], [18, 45], [24, 115], [-24, 115]], f, '#8e9194', 6, seed + 4, 0.9);
  mum(ctx, [[0, 110], [-16, 170]], f, '#3d3a38', 7, seed + 5); mum(ctx, [[0, 110], [16, 170]], f, '#3d3a38', 7, seed + 6);
  mum(ctx, [[0, 45], [o.kol || 34, 70]], f, '#d8d2c4', 6, seed + 7); mum(ctx, [[0, 45], [-30, 76]], f, '#d8d2c4', 6, seed + 8);
  if (o.goz !== false) { ctx.globalAlpha = 0.9 * f; ctx.fillStyle = '#ffb04a'; for (const dx of [-7, 7]) { ctx.beginPath(); ctx.arc(dx, -4, 3.5, 0, 7); ctx.fill(); } }
  ctx.restore();
}
// gözlüklü kız, elinde kürek (baş merkezi)
function cizimKiz(ctx, x, y, sc, f, seed, o = {}) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, daire(0, 0, 19), f, '#f3d2bb', 5, seed, 0.9);
  tara(ctx, [[-24, -24], [24, -24], [24, -8], [-24, -8]], f, '#211c26', 5, seed + 1, 0.95);
  mum(ctx, [[-21, -8], [-24, 18]], f, '#211c26', 6, seed + 2); mum(ctx, [[21, -8], [24, 18]], f, '#211c26', 6, seed + 3);
  mum(ctx, daire(0, 0, 20), f, '#4a3328', 5, seed + 4);
  mum(ctx, daire(-8, 2, 7, 10), f, '#4a3328', 3, seed + 5); mum(ctx, daire(8, 2, 7, 10), f, '#4a3328', 3, seed + 6);
  if (o.kapali) { mum(ctx, [[-12, 3], [-4, 3]], f, '#211c26', 3, seed + 20); mum(ctx, [[4, 3], [12, 3]], f, '#211c26', 3, seed + 21); }
  const govde = o.onluk ? '#8e9194' : '#d9a033';
  tara(ctx, [[0, 22], [-30, 112], [30, 112]], f, govde, 6, seed + 7, 0.85);
  mum(ctx, [[0, 22], [-30, 112], [30, 112], [0, 22]], f, koyu(govde, 0.25), 5, seed + 8);
  mum(ctx, [[-10, 112], [-14, 166]], f, '#c9bfe0', 7, seed + 9); mum(ctx, [[10, 112], [14, 166]], f, '#c9bfe0', 7, seed + 10);
  if (o.kurek !== false) {
    const kf = kis((f - 0.4) / 0.6);
    mum(ctx, [[40, 160], [70, -20]], kf, '#8a5a32', 7, seed + 11);
    tara(ctx, [[54, -20], [92, -14], [88, -78], [62, -84]], kf, '#7b7e86', 5, seed + 12, 0.9);
    mum(ctx, [[54, -20], [92, -14], [88, -78], [62, -84], [54, -20]], kf, '#4a4c54', 4, seed + 13);
    mum(ctx, [[0, 50], [52, 64]], f, '#f3d2bb', 6, seed + 14);
  }
  ctx.restore();
}
// kahverengi hırkalı, kalın gözlüklü kel amca (Necdet), elinde torba
function cizimNecdet(ctx, x, y, sc, f, seed, yazi = '4') {
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  tara(ctx, daire(0, 0, 21), f, '#ecc3a3', 5, seed, 0.9); mum(ctx, daire(0, 0, 22), f, '#5a4030', 5, seed + 1);
  mum(ctx, daire(-9, 0, 8, 7), f, '#1a1412', 6, seed + 2); mum(ctx, daire(9, 0, 8, 7), f, '#1a1412', 6, seed + 3); mum(ctx, [[-2, 0], [2, 0]], f, '#1a1412', 5, seed + 4);
  tara(ctx, [[-26, 24], [26, 24], [34, 126], [-34, 126]], f, '#7a5a3e', 6, seed + 5, 0.9);
  mum(ctx, [[-26, 24], [26, 24], [34, 126], [-34, 126], [-26, 24]], f, '#4a3422', 5, seed + 6);
  mum(ctx, [[-14, 126], [-18, 186]], f, '#4a4542', 8, seed + 7); mum(ctx, [[14, 126], [18, 186]], f, '#4a4542', 8, seed + 8);
  mum(ctx, [[22, 36], [50, 96]], f, '#7a5a3e', 8, seed + 9);
  ctx.restore();
  cizimTorba(ctx, x + 56 * sc, y + 150 * sc, kis((f - 0.3) / 0.7), seed + 10, 1.3 * sc, yazi);
}
// mum boya kapı (sol üst x,y)
function cizimKapi(ctx, x, y, w, h, no, f, seed, o = {}) {
  const p = [[x, y + h], [x, y], [x + w, y], [x + w, y + h]];
  mum(ctx, p, f, '#5a3a26', 8, seed);
  tara(ctx, [[x + 8, y + h], [x + 8, y + 8], [x + w - 8, y + 8], [x + w - 8, y + h]], kis((f - 0.2) / 0.8), '#8a5a3a', 9, seed + 1, 0.55);
  const nf = kis((f - 0.5) / 0.5);
  if (nf > 0) { ctx.save(); ctx.globalAlpha = nf; ctx.font = `bold ${Math.round(w * 0.32)}px ElYazisi`; ctx.fillStyle = '#2a1a10'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(no, x + w / 2, y + h * 0.2); ctx.restore(); }
  mum(ctx, daire(x + w * 0.82, y + h * 0.55, 6), nf, '#c9a14a', 5, seed + 2);
}

// spiralli resim defteri; icerik(ctx, w, h) sayfanın sol üstü orijinli
function resimDefteri(ctx, x, y, w, h, rot, icerik, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  sekil(ctx, yuvarlakDik(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 10), '#c0392b', { lw: 5 }); // kapak
  const sy = o.sayfaOlcek == null ? 1 : o.sayfaOlcek; // sayfa çevirme
  ctx.save(); ctx.translate(0, -h / 2); ctx.scale(1, Math.max(0.02, Math.abs(sy))); ctx.translate(0, h / 2);
  sekil(ctx, yuvarlakDik(-w / 2, -h / 2, w, h, 6), sy < 0 ? '#e6dcc6' : '#f6f0e2', { lw: 4 });
  if (sy > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.translate(-w / 2, -h / 2); icerik(ctx, w, h); ctx.restore(); }
  ctx.restore();
  // spiral halkalar
  for (let i = 0; i < 12; i++) { const hx = -w / 2 + 30 + i * (w - 60) / 11; ctx.strokeStyle = KONTUR; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(hx, -h / 2 - 4, 8, 18, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#b9bcc4'; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
}
// 1. resim: merdivenden inen amca ve elinde kürekle gözlüklü kız; dipte ateş
function resim1(c, w, h, f, t) {
  const a = (t0, s) => kis((f - t0) / s);
  c.drawImage(C.kagitDoku(), 0, 0, w, h);
  // zikzak merdiven
  const mer = []; for (let i = 0; i <= 6; i++) mer.push([i % 2 ? w * 0.3 : w * 0.78, lerp(h * 0.12, h * 0.8, i / 6)]);
  mum(c, mer, a(0, 0.35), '#8a7a6a', 6, 3);
  // dipte ateş
  const at = a(0.25, 0.25), tt = Math.sin(t * 9) * 4;
  tara(c, [[w * 0.12, h * 0.95], [w * 0.16, h * 0.82], [w * 0.36, h * 0.82], [w * 0.4, h * 0.95]], at, '#2b2b30', 7, 4, 0.85);
  mum(c, [[w * 0.18, h * 0.84], [w * 0.22, h * 0.74 + tt], [w * 0.26, h * 0.8], [w * 0.3, h * 0.72 - tt], [w * 0.34, h * 0.84]], at, '#ff8a2a', 9, 5);
  tara(c, [[w * 0.19, h * 0.84], [w * 0.26, h * 0.76], [w * 0.33, h * 0.84]], at, '#e0331f', 6, 6, 0.8);
  cizimAmca(c, w * 0.32, h * 0.48, 1.25, a(0.35, 0.3), 10);
  cizimKiz(c, w * 0.66, h * 0.26, 1.25, a(0.55, 0.35), 30, { kapali: true, onluk: true });
}
// 2. resim: "4" numaralı kapı, kırmızı halka, altında ateş ve yukarı uzanan kara el
function resim2(c, w, h, f, t) {
  const a = (t0, s) => kis((f - t0) / s);
  c.drawImage(C.kagitDoku(), 0, 0, w, h);
  cizimKapi(c, w * 0.3, h * 0.12, w * 0.4, h * 0.5, '4', a(0, 0.35), 50);
  cizimTorba(c, w * 0.8, h * 0.62, a(0.2, 0.2), 60, 1.4, '');
  mum(c, [[w * 0.1, h * 0.64], [w * 0.9, h * 0.64]], a(0.1, 0.3), '#6a5a3a', 6, 61);
  // aşağıda ateş
  const at = a(0.3, 0.3), tt = Math.sin(t * 9) * 5;
  tara(c, [[w * 0.2, h * 0.97], [w * 0.25, h * 0.78 + tt], [w * 0.35, h * 0.86], [w * 0.45, h * 0.74 - tt], [w * 0.55, h * 0.86], [w * 0.65, h * 0.76 + tt], [w * 0.8, h * 0.97]], at, '#ff8a2a', 8, 62, 0.9);
  mum(c, [[w * 0.2, h * 0.97], [w * 0.25, h * 0.78 + tt], [w * 0.35, h * 0.86], [w * 0.45, h * 0.74 - tt], [w * 0.55, h * 0.86], [w * 0.65, h * 0.76 + tt], [w * 0.8, h * 0.97]], at, '#e0331f', 6, 63);
  const hf = a(0.6, 0.35);
  if (hf > 0) mum(c, daire(w * 0.5, h * 0.37, w * 0.33, 24, h * 0.32), hf, '#c0392b', 9, 64);
}

// ---------- aidat defteri: KAPICILAR sayfası ----------
// (x,y) merkez; f: yazı ilerleyişi, cizik: Selin'in üstünü çizen çizgi (0..1)
function kapicilarSayfasi(ctx, x, y, w, h, rot, f = 1, cizik = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  sekil(ctx, yuvarlakDik(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 8), '#2f5a3a', { lw: 5 });
  sekil(ctx, cokgen([[-w / 2, -h / 2], [w / 2, -h / 2 + 4], [w / 2 - 4, h / 2], [-w / 2 + 4, h / 2 - 4]]), '#efe6cf', { lw: 4, golge: (c) => {
    c.strokeStyle = 'rgba(120,140,190,0.35)'; c.lineWidth = 2; for (let yy = -h / 2 + 150; yy < h / 2; yy += 96) { c.beginPath(); c.moveTo(-w / 2, yy); c.lineTo(w / 2, yy); c.stroke(); }
    c.strokeStyle = 'rgba(200,80,80,0.45)'; c.beginPath(); c.moveTo(-w / 2 + 90, -h / 2); c.lineTo(-w / 2 + 90, h / 2); c.stroke();
    c.fillStyle = 'rgba(150,110,50,0.14)'; c.beginPath(); c.ellipse(w * 0.25, h * 0.32, w * 0.2, h * 0.12, 0.4, 0, 7); c.fill();
  } });
  const satirlar = [
    { m: 'KAPICILAR', x: -w / 2 + 120, y: -h / 2 + 120, b: 78, kalin: true },
    { m: 'Hüsnü Usta', x: -w / 2 + 120, y: -h / 2 + 236, b: 62 }, { m: '1974 – 1991', x: w / 2 - 50, y: -h / 2 + 236, b: 54, sag: true },
    { m: 'Rıza Efendi', x: -w / 2 + 120, y: -h / 2 + 332, b: 62 }, { m: '1991 – 2021', x: w / 2 - 50, y: -h / 2 + 332, b: 54, sag: true },
    { m: 'Selin A.', x: -w / 2 + 120, y: -h / 2 + 428, b: 62 }, { m: '2025', x: w / 2 - 50, y: -h / 2 + 428, b: 54, sag: true },
  ];
  const n = satirlar.length;
  satirlar.forEach((s, i) => {
    const g = kis(f * n - i); if (g <= 0) return;
    ctx.font = `${s.kalin ? 'bold ' : ''}${s.b}px ElYazisi`; ctx.fillStyle = '#2a2440'; ctx.textBaseline = 'alphabetic';
    ctx.textAlign = s.sag ? 'right' : 'left';
    const L = Math.max(1, Math.round(s.m.length * g));
    ctx.fillText(s.m.slice(0, L), s.x, s.y);
    if (s.kalin) { const gw = ctx.measureText(s.m).width; cizgi(ctx, [[s.x, s.y + 14], [s.x + gw * g, s.y + 12]], 4, '#2a2440'); }
  });
  // Selin'in üstü çizili (kırmızı)
  if (cizik > 0) { ctx.font = '62px ElYazisi'; ctx.textAlign = 'left'; const gw = ctx.measureText('Selin A.').width; const x0 = -w / 2 + 108, y0 = -h / 2 + 410; cizgi(ctx, [[x0, y0 + 4], [x0 + (gw + w * 0.55) * cizik, y0 - 6]], 7, '#b8322a'); }
  // sonraki satır boş: noktalı çizgi
  ctx.strokeStyle = 'rgba(42,36,64,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([6, 12]); ctx.beginPath(); ctx.moveTo(-w / 2 + 120, -h / 2 + 520); ctx.lineTo(w / 2 - 60, -h / 2 + 520); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// ---------- basınç saati ----------
function basincSaati(ctx, x, y, r, deger, t, o = {}) {
  ctx.save(); ctx.translate(x, y);
  sekil(ctx, elips(0, 0, r * 1.12, r * 1.12), '#8a6a2a', { lw: 6, golge: (c) => { c.fillStyle = 'rgba(255,220,150,0.25)'; c.beginPath(); c.arc(-r * 0.3, -r * 0.5, r * 0.6, 0, 7); c.fill(); } });
  sekil(ctx, elips(0, 0, r, r), '#efe8d6', { lw: 5 });
  const a0 = -Math.PI * 1.25, a1 = Math.PI * 0.25;
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, lerp(a0, a1, 0.75), a1); ctx.stroke();
  if (o.yesil) { ctx.strokeStyle = `rgba(46,160,80,${o.yesil})`; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, lerp(a0, a1, 0.08), lerp(a0, a1, 0.45)); ctx.stroke(); }
  ctx.strokeStyle = '#2a2a2e'; ctx.fillStyle = '#2a2a2e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(r * 0.16)}px Sans2`;
  for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10), L = i % 2 ? 0.08 : 0.15; ctx.lineWidth = i % 2 ? 3 : 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.lineTo(Math.cos(a) * r * (0.9 - L), Math.sin(a) * r * (0.9 - L)); ctx.stroke(); if (i % 2 === 0) ctx.fillText(String(i), Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); }
  ctx.font = `bold ${Math.round(r * 0.11)}px Sans2`; ctx.fillText('kg/cm²', 0, r * 0.42);
  const a = lerp(a0, a1, deger) + Math.sin(t * 40) * 0.012 * deger;
  uzuv(ctx, [[-Math.cos(a) * r * 0.15, -Math.sin(a) * r * 0.15], [Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78]], r * 0.05, '#b8322a', 3);
  sekil(ctx, elips(0, 0, r * 0.08, r * 0.08), '#2a2a2e', { lw: 3 });
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.45, r * 0.5, r * 0.22, -0.5, 0, 7); ctx.fill();
  ctx.restore();
}

// ---------- gece kaydı: telefon kamerası, yeşil gece görüşü ----------
let _kc = null, _nz = null;
function gurultuDoku() {
  if (_nz) return _nz;
  const c = C.createCanvas(360, 640), x = c.getContext('2d'), img = x.createImageData(360, 640), r = tohum(17);
  for (let i = 0; i < img.data.length; i += 4) { const v = r() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0); _nz = c; return c;
}
// ciz(c): sahneyi (kamera dahil) çizer. o: { saat (sn, 03:00:00'dan sonra), bozul (0..1), zoom ('2x'), kayitYok }
function geceKaydi(ctx, s, ciz, o = {}) {
  if (!_kc) _kc = C.createCanvas(W, H);
  const k = _kc.getContext('2d');
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.filter = 'none';
  k.fillStyle = '#000'; k.fillRect(0, 0, W, H);
  k.save(); ciz(k); k.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const boz = o.bozul || 0, r = tohum((s.kare || 0) * 13 + 7);
  ctx.filter = `grayscale(1) brightness(${o.parlak || 1.2}) contrast(1.4)`;
  if (boz > 0.02) {
    const n = 14;
    for (let i = 0; i < n; i++) { const y0 = i * H / n, dx = (r() < boz ? (r() - 0.5) * 220 * boz : 0); ctx.drawImage(_kc, 0, y0, W, H / n + 1, dx, y0, W, H / n + 1); }
  } else ctx.drawImage(_kc, 0, 0);
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7dffa0'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#0c2a12'; ctx.fillRect(0, 0, W, H);
  // gürültü
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.32 + boz * 0.4;
  const nz = gurultuDoku(), ox = Math.floor(r() * 360), oy = Math.floor(r() * 640);
  ctx.save(); ctx.translate(-ox * 3, -oy * 3); ctx.scale(3, 3); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ctx.drawImage(nz, i * 360, j * 640); ctx.restore();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // tarama çizgileri + kayan bant
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 2);
  const by = ((s.t * 260) % (H + 400)) - 200; ctx.fillStyle = dogrusalGrad(ctx, 0, by - 120, 0, by + 120, [[0, 'rgba(160,255,180,0)'], [0.5, 'rgba(160,255,180,0.07)'], [1, 'rgba(160,255,180,0)']]); ctx.fillRect(0, by - 120, W, 240);
  // vinyet
  ctx.fillStyle = radyalGrad(ctx, W / 2, H / 2, H * 0.25, H * 0.68, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.7)']]); ctx.fillRect(0, 0, W, H);
  if (boz > 0.5) { ctx.fillStyle = `rgba(200,255,210,${(boz - 0.5) * 0.5 * r()})`; ctx.fillRect(0, 0, W, H); }
  // arayüz
  if (!o.kayitYok) {
    const ui = 'rgba(230,255,235,0.85)';
    ctx.strokeStyle = ui; ctx.lineWidth = 5;
    const kose = (x, y, sx, sy) => { ctx.beginPath(); ctx.moveTo(x, y + sy * 70); ctx.lineTo(x, y); ctx.lineTo(x + sx * 70, y); ctx.stroke(); };
    kose(70, 190, 1, 1); kose(W - 70, 190, -1, 1); kose(70, H - 120, 1, -1); kose(W - 70, H - 120, -1, -1);
    if (Math.floor(s.t * 1.6) % 2 === 0) { ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.arc(130, 262, 16, 0, 7); ctx.fill(); }
    ctx.fillStyle = ui; ctx.font = 'bold 46px Sans2'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('REC', 160, 264);
    // pil
    ctx.strokeRect(W - 200, 244, 90, 40); ctx.fillRect(W - 108, 254, 8, 20); ctx.fillRect(W - 194, 250, 26, 28);
    const sn = Math.floor(o.saat || 0), hh = 3 + Math.floor(sn / 3600), mm = Math.floor((sn % 3600) / 60), ss = sn % 60;
    ctx.font = 'bold 50px Sans2'; ctx.textAlign = 'right'; ctx.fillText(`0${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, W - 110, H - 190);
    ctx.font = '36px Sans2'; ctx.textAlign = 'left'; ctx.fillText('GECE MODU', 110, H - 190);
    if (o.zoom) { ctx.font = 'bold 40px Sans2'; ctx.textAlign = 'center'; ctx.fillText(o.zoom, W / 2, 268); }
  }
  ctx.restore();
}

module.exports = {
  TEN, KOMUR, YATAK, ODA_KAPI, katmanli, kirliAvuc, komurIzi, komurTozu, onlukAski, yatakOdasi, yataktaKisi, lavabo,
  daire, cizimTorba, cizimAmca, cizimKiz, cizimNecdet, cizimKapi, resimDefteri, resim1, resim2, kapicilarSayfasi, basincSaati, geceKaydi,
};
