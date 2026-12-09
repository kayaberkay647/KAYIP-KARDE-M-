// 16 YAŞINDAYDIM 1. Bölüm — ortak mekânlar ve nesneler: konak koridoru, kilitli kapı, köy, okul, baba evi, kına, düğün, konak, Zelal'in odası
// Kadraj kuralı: kişiler her zaman baştan ayağa (kisi / oturan); yakın çekimler yalnızca eşyalar.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const Kr = require('../karakter');
const Y = require('./yardim');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

const SC = 0.84;
const titre = (t, h = 1) => 0.86 + 0.14 * Math.sin(t * 11 * h) * Math.sin(t * 6.7 * h + 1);

// ---------- kişi (ağız + göz zamanlaması) ----------
function kisi(c, s, ad, x, zy, sc, o = {}) {
  const ses = ad.split('_')[0];
  return Y.ayakta(c, ad, x, zy, sc, { t: s.t, goz: s.goz(ses), agiz: s.agiz(ses), ...o });
}
function oturan(c, s, ad, x, oturakY, zy, sc, o = {}) {
  const ses = ad.split('_')[0];
  return Y.oturan(c, ad, x, oturakY, zy, sc, { t: s.t, goz: s.goz(ses), agiz: s.agiz(ses), ...o });
}
// kişinin elinin dünya konumu (ışık, nesne için)
function elDunya(ad, x, zy, sc, kol, taraf, t = 0) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const n = Kr.kolNoktalari(b, taraf, kol, t);
  return [x + n.El[0] * ss, zy + n.El[1] * ss];
}

// çekimdeki efektin (plan.py) başladığı an + sesin vurduğu ofset; efekt yoksa varsayılan
function efektAn(s, ad, ofset = 0, vars = 0) { const e = (s.efektler || []).find((x) => x.ad === ad); return e ? e.u + ofset : vars; }

// ---------- ışık ----------
// tek kaynaklı karanlık: verilen ışık noktaları dışında her yer kararır
function karanlik(c, isiklar, g = 0.85, renk = '6,8,18') {
  c.save();
  const m = c.getTransform();
  c.setTransform(1, 0, 0, 1, 0, 0);
  const tmp = karanlikKatman(isiklar.map(([x, y, r, a]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f, r * Math.hypot(m.a, m.b), a == null ? 1 : a]), g, renk);
  c.drawImage(tmp, 0, 0);
  c.restore();
}
let _kk = null;
function karanlikKatman(isiklar, g, renk) {
  if (!_kk) _kk = C.createCanvas(W, H);
  const x = _kk.getContext('2d');
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
  x.fillStyle = `rgba(${renk},${g})`; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'destination-out';
  for (const [px, py, r, a] of isiklar) {
    x.fillStyle = radyalGrad(x, px, py, r * 0.08, r, [[0, `rgba(0,0,0,${a})`], [0.45, `rgba(0,0,0,${0.7 * a})`], [1, 'rgba(0,0,0,0)']]);
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  x.globalCompositeOperation = 'source-over';
  return _kk;
}
const sicak = (c, x, y, r, a = 0.35, renk = '#ffb050') => isik(c, x, y, r, renk, a, 'screen');

// ---------- gaz lambası ----------
// (x, y): lambanın tabanı; sc ölçek; yanik 0..1
function gazLambasi(c, x, y, sc, t, yanik = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, egri([[-46, 0], [-52, -26], [-36, -70], [36, -70], [52, -26], [46, 0]], true, 0.4), '#a8742e', { lw: 4, golge: (q) => { q.fillStyle = rgba('#fff', 0.25); q.fillRect(-30, -64, 14, 60); } });
  sekil(c, yuvarlakDik(-28, -86, 56, 18, 6), '#7a5422', { lw: 3.5 });
  // cam şişe
  const cam = egri([[-20, -86], [-30, -120], [-22, -170], [-12, -210], [12, -210], [22, -170], [30, -120], [20, -86]], true, 0.45);
  c.save(); c.fillStyle = rgba(yanik > 0.05 ? '#ffe6b0' : '#9aa0b0', yanik > 0.05 ? 0.35 : 0.2); c.fill(cam); c.lineWidth = 3; c.strokeStyle = rgba(KONTUR, 0.7); c.stroke(cam); c.restore();
  if (yanik > 0.02) {
    const f = titre(t) * yanik;
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = radyalGrad(c, 0, -128, 2, 34, [[0, `rgba(255,250,220,${f})`], [0.5, `rgba(255,190,90,${0.8 * f})`], [1, 'rgba(255,140,40,0)']]);
    c.beginPath(); c.ellipse(0, -128, 18 * f, 34 * f, 0, 0, 7); c.fill();
    c.restore();
    isik(c, 0, -128, 260, '#ffb050', 0.42 * f, 'screen');
  } else { // fitil izi
    c.fillStyle = '#2a1a12'; c.fillRect(-4, -112, 8, 12);
  }
  cizgi(c, [[-26, -210], [0, -232], [26, -210]], 4, '#6a4a22', true);
  c.restore();
}

// ---------- kilitli kapı ----------
// (cx, zy) kapı alt-orta; w, h; o: { isik 0..1 kapı altı mum ışığı, golge 0..1 ışığın önünden geçen ayak, sars (kilit sarsıntısı), vur (kapı titremesi), t }
function kilitliKapi(c, cx, zy, w, h, o = {}) {
  const t = o.t || 0, x = cx - w / 2, y = zy - h;
  const vur = o.vur || 0;
  // kasa
  sekil(c, yuvarlakDik(x - w * 0.09, y - w * 0.09, w * 1.18, h + w * 0.09, 6), '#2a1d18', { lw: 5 });
  c.save(); c.translate(Math.sin(vur * 40) * 3 * vur, 0);
  const yol = yuvarlakDik(x, y, w, h, 4);
  sekil(c, yol, '#4a3426', { lw: 5, golge: (q) => {
    q.strokeStyle = rgba('#1a100c', 0.6); q.lineWidth = 4;
    for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(x + w * i / 5, y); q.lineTo(x + w * i / 5, zy); q.stroke(); }
    const r = tohum(41); q.fillStyle = rgba('#2a1a12', 0.35); for (let i = 0; i < 40; i++) q.fillRect(x + r() * w, y + r() * h, 2, 10 + r() * 30);
    // demir kuşaklar + perçinler
    for (const f of [0.16, 0.84]) { q.fillStyle = '#2a2628'; q.fillRect(x, y + h * f - 12, w, 24); q.fillStyle = '#6a6466'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(x + w * (0.08 + i * 0.168), y + h * f, 5, 0, 7); q.fill(); } }
    q.fillStyle = rgba('#000', 0.25); q.fillRect(x + w * 0.7, y, w * 0.3, h);
  } });
  // asma kilit (sağ ortada)
  const kx = x + w * 0.84, ky = y + h * 0.52, ks = w / 220;
  sekil(c, yuvarlakDik(kx - 40 * ks, ky - 18 * ks, 60 * ks, 36 * ks, 5 * ks), '#3a3436', { lw: 3 }); // menteşe dili
  sekil(c, elips(kx + 6 * ks, ky, 12 * ks, 12 * ks), '#5a5456', { lw: 3 });
  const sars = o.sars || 0, aci = Math.sin(t * 46) * 0.32 * sars;
  c.save(); c.translate(kx + 6 * ks, ky + 6 * ks); c.rotate(aci);
  c.lineWidth = 9 * ks; c.strokeStyle = '#8a8486'; c.beginPath(); c.arc(0, 26 * ks, 22 * ks, Math.PI, 0); c.stroke();
  c.lineWidth = 3; c.strokeStyle = KONTUR; c.beginPath(); c.arc(0, 26 * ks, 27 * ks, Math.PI, 0); c.stroke();
  sekil(c, yuvarlakDik(-32 * ks, 22 * ks, 64 * ks, 58 * ks, 9 * ks), '#56504c', { lw: 3.5, golge: (q) => {
    q.fillStyle = rgba('#8a4a2a', 0.5); const r = tohum(9); for (let i = 0; i < 9; i++) { q.beginPath(); q.arc((r() - 0.5) * 50 * ks, (30 + r() * 44) * ks, (3 + r() * 6) * ks, 0, 7); q.fill(); }
    q.fillStyle = rgba('#fff', 0.15); q.fillRect(-28 * ks, 26 * ks, 12 * ks, 50 * ks);
    q.fillStyle = '#1a1416'; q.beginPath(); q.arc(0, 46 * ks, 6 * ks, 0, 7); q.fill(); q.fillRect(-2.5 * ks, 46 * ks, 5 * ks, 16 * ks);
  } });
  c.restore();
  c.restore();
  // kapı altı ışık (mum: titrek) + önünden geçen gölge
  const isikG = (o.isik == null ? 1 : o.isik) * titre(t, 0.8);
  if (isikG > 0.01) {
    const yuk = Math.max(6, w * 0.035);
    c.save(); c.globalCompositeOperation = 'screen';
    const gr = c.createLinearGradient(x, 0, x + w, 0);
    const gp = o.golge || 0, gx = 0.15 + 0.7 * (o.golgeX == null ? 0.5 : o.golgeX);
    gr.addColorStop(0, `rgba(255,170,70,${0.25 * isikG})`);
    gr.addColorStop(Math.max(0, gx - 0.2), `rgba(255,190,90,${0.95 * isikG})`);
    gr.addColorStop(gx, `rgba(255,190,90,${0.95 * isikG * (1 - gp)})`);
    gr.addColorStop(Math.min(1, gx + 0.2), `rgba(255,190,90,${0.95 * isikG})`);
    gr.addColorStop(1, `rgba(255,170,70,${0.25 * isikG})`);
    c.fillStyle = gr; c.fillRect(x + 4, zy - yuk, w - 8, yuk);
    c.restore();
    // zemine vuran ışık yelpazesi
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = dogrusalGrad(c, 0, zy, 0, zy + h * 0.45, [[0, `rgba(255,170,70,${0.4 * isikG})`], [1, 'rgba(255,170,70,0)']]);
    c.beginPath(); c.moveTo(x, zy); c.lineTo(x + w, zy); c.lineTo(x + w * 1.6, zy + h * 0.45); c.lineTo(x - w * 0.6, zy + h * 0.45); c.closePath(); c.fill();
    c.restore();
  }
}

// ---------- yerdeki al duvak ----------
function yerdeDuvak(c, x, y, sc, t = 0, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  const yol = egri([[-180, 10], [-150, -40], [-60, -62], [20, -44], [110, -66], [190, -20], [170, 30], [60, 50], [-40, 40], [-130, 52]], true, 0.45);
  sekil(c, yol, '#a5142a', { lw: 4, golge: (q) => {
    q.strokeStyle = rgba('#5a0a16', 0.6); q.lineWidth = 6;
    for (const [a, b] of [[[-120, -20], [-20, 20]], [[0, -40], [80, 20]], [[60, -50], [150, 0]]]) { q.beginPath(); q.moveTo(...a); q.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - 20, ...b); q.stroke(); }
    q.fillStyle = rgba('#ff6a7a', 0.18); q.beginPath(); q.ellipse(-40, -20, 70, 18, -0.2, 0, 7); q.fill();
  } });
  // altın pul kenar
  c.fillStyle = '#e8c25a'; const r = tohum(3);
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, px = Math.cos(a) * 165 * (0.9 + r() * 0.1), py = Math.sin(a) * 50 - 6; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill(); }
  for (let i = 0; i < 9; i++) cizgi(c, [[-150 + i * 34, 40 + Math.sin(i) * 6], [-152 + i * 34, 62 + Math.sin(i) * 6]], 3, '#e8c25a');
  c.restore();
}

// ---------- konak koridoru (tek kaçış noktalı) ----------
// o: { lamba: 0..1 duvar lambası, kapiIsik, golge, sars, vur, duvak, t }
const KOR = { vx: 540, vy: 930, ex0: 400, ex1: 680, ey0: 690, ey1: 1170, kapiW: 150, kapiH: 300 };
function konakKoridor(c, s, o = {}) {
  const t = s.t;
  const { ex0, ex1, ey0, ey1 } = KOR;
  c.fillStyle = '#120d0e'; c.fillRect(-600, -600, W + 1200, H + 1200);
  // tavan (ahşap kirişler)
  const tavan = cokgen([[ex0, ey0], [ex1, ey0], [1700, -900], [-620, -900]]);
  sekil(c, tavan, '#2e2018', { kontur: false });
  for (let i = 0; i < 9; i++) { const f = Math.pow(i / 8, 1.6), y = lerp(ey0, -900, f), xl = lerp(ex0, -620, f), xr = lerp(ex1, 1700, f), kal = lerp(6, 70, f);
    c.fillStyle = '#1c1410'; c.fillRect(xl, y - kal / 2, xr - xl, kal); c.fillStyle = rgba('#6a4a32', 0.35); c.fillRect(xl, y - kal / 2, xr - xl, kal * 0.25); }
  // zemin (tahta)
  const zem = cokgen([[ex0, ey1], [ex1, ey1], [1700, 2900], [-620, 2900]]);
  sekil(c, zem, '#4a3224', { kontur: false });
  c.save(); c.clip(zem); c.strokeStyle = rgba('#1a100a', 0.6); c.lineWidth = 3;
  for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(540 + i * 20, ey1); c.lineTo(540 + i * 165, 2900); c.stroke(); }
  for (let k = 1; k < 12; k++) { const f = Math.pow(k / 11, 1.8), y = lerp(ey1, 2900, f); c.strokeStyle = rgba('#1a100a', 0.3); c.beginPath(); c.moveTo(-700, y); c.lineTo(1800, y); c.stroke(); }
  c.restore();
  // yan duvarlar (taş)
  for (const tr of [-1, 1]) {
    const yak = tr < 0 ? -620 : 1700, uz = tr < 0 ? ex0 : ex1;
    const d = cokgen([[uz, ey0], [uz, ey1], [yak, 2900], [yak, -900]]);
    sekil(c, d, tr < 0 ? '#4e443c' : '#453c35', { kontur: false });
    c.save(); c.clip(d);
    const r = tohum(tr < 0 ? 12 : 13);
    for (let k = 0; k <= 16; k++) { const f = k / 16; c.strokeStyle = rgba('#1a1412', 0.55); c.lineWidth = 3;
      c.beginPath(); c.moveTo(uz, lerp(ey0, ey1, f)); c.lineTo(yak, lerp(-900, 2900, f)); c.stroke(); }
    for (let j = 0; j < 70; j++) { const f = r(), g = Math.pow(r(), 1.3), xx = lerp(uz, yak, g), y0 = lerp(ey0, -900, g), y1 = lerp(ey1, 2900, g), yy = lerp(y0, y1, f);
      c.fillStyle = rgba(r() < 0.5 ? '#6a5e52' : '#2e2622', 0.35); c.beginPath(); c.ellipse(xx, yy, 10 + g * 60, 6 + g * 30, 0, 0, 7); c.fill(); }
    c.restore();
  }
  // uç duvar + kapı
  sekil(c, cokgen([[ex0, ey0], [ex1, ey0], [ex1, ey1], [ex0, ey1]]), '#3e352e', { kontur: false });
  kilitliKapi(c, 540, ey1, KOR.kapiW, KOR.kapiH, { t, isik: o.kapiIsik, golge: o.golge, golgeX: o.golgeX, sars: o.sars, vur: o.vur });
  if (o.duvak) yerdeDuvak(c, 520, ey1 + 40, 0.32, t);
  // sol duvarda lamba nişi
  const lg = o.lamba == null ? 1 : o.lamba;
  sekil(c, cokgen([[150, 820], [250, 860], [250, 1010], [150, 1010]]), '#1e1614', { lw: 3 });
  gazLambasi(c, 205, 1000, 0.5, t, lg);
  // ışıklar
  const isiklar = [];
  if (lg > 0.02) isiklar.push([205, 935, 900 * titre(t), lg]);
  const ki = (o.kapiIsik == null ? 1 : o.kapiIsik) * titre(t, 0.8);
  if (ki > 0.02) isiklar.push([540, ey1, 300, 0.9 * ki]);
  return isiklar;
}

// ---------- köy ----------
function bahar(c, x, y, w, h) { c.fillStyle = dogrusalGrad(c, 0, y, 0, y + h, [[0, '#7fb0d8'], [0.6, '#c4dce6'], [1, '#eef0e0']]); c.fillRect(x, y, w, h); }
function aksamGok(c, x, y, w, h) { c.fillStyle = dogrusalGrad(c, 0, y, 0, y + h, [[0, '#2a2f52'], [0.45, '#6a5a7a'], [0.8, '#d98a5a'], [1, '#f0b070']]); c.fillRect(x, y, w, h); }
function cicekler(c, x0, x1, y0, y1, seed = 4, n = 90) {
  const r = tohum(seed);
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), rk = ['#f2e6f0', '#f6d64a', '#e8708a', '#ffffff'][Math.floor(r() * 4)];
    c.fillStyle = rk; c.beginPath(); c.arc(x, y, 3 + r() * 4, 0, 7); c.fill(); }
}
// küçük taş konak (uzak, tepede)
function konakSiluet(c, x, y, sc, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  const gece = o.gece;
  sekil(c, yuvarlakDik(-260, -300, 520, 300, 4), gece ? '#2c2a34' : '#a89880', { lw: 5, golge: (q) => {
    const r = tohum(77); for (let sy = -290; sy < 0; sy += 30) for (let sx = -260 + (sy % 60 ? 0 : 20); sx < 260; sx += 44 + r() * 14) { q.strokeStyle = rgba(gece ? '#15141a' : '#6b5d4a', 0.5); q.lineWidth = 2; q.stroke(yuvarlakDik(sx, sy, 38, 24, 8)); }
    q.fillStyle = rgba('#000', 0.18); q.fillRect(140, -300, 120, 300);
  } });
  sekil(c, yuvarlakDik(-200, -420, 400, 130, 4), gece ? '#2a2830' : '#9c8c74', { lw: 5 });
  sekil(c, cokgen([[-300, -290], [0, -300], [300, -290], [240, -330], [-240, -330]]), gece ? '#1a181e' : '#5a4434', { lw: 4 });
  sekil(c, cokgen([[-240, -410], [0, -500], [240, -410]]), gece ? '#1a181e' : '#6a4a38', { lw: 4 });
  // cumba
  sekil(c, yuvarlakDik(-70, -440, 140, 110, 3), gece ? '#2a2026' : '#6a4a32', { lw: 4 });
  const pen = [[-200, -230], [-90, -230], [90, -230], [200, -230], [-130, -400], [130, -400]];
  pen.forEach(([px, py], i) => {
    const kilitli = i === 4, isikli = kilitli && (o.mum || 0) > 0;
    sekil(c, yuvarlakDik(px - 26, py - 40, 52, 70, 4), isikli ? '#f0a040' : (gece ? '#0e0c12' : '#3a3440'), { lw: 4 });
    cizgi(c, [[px, py - 40], [px, py + 30]], 4, '#2a1a14');
    if (isikli) isik(c, px, py, 120, '#ffa040', 0.5 * o.mum * titre(o.t || 0, 0.7), 'screen');
  });
  sekil(c, yuvarlakDik(-40, -110, 80, 110, 4), '#3a2418', { lw: 4 });
  c.restore();
}
function okulBina(c, x, y, sc, t) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-300, -260, 600, 260, 4), '#ece6d6', { lw: 5, golge: (q) => { q.fillStyle = '#5a7aa8'; q.fillRect(-300, -60, 600, 60); q.fillStyle = rgba('#000', 0.1); q.fillRect(180, -260, 120, 260); } });
  sekil(c, cokgen([[-330, -250], [0, -370], [330, -250]]), '#b0463a', { lw: 5 });
  for (const px of [-220, -120, 120, 220]) sekil(c, yuvarlakDik(px - 36, -200, 72, 90, 3), '#8fb0c8', { lw: 4, golge: (q) => { q.fillStyle = rgba('#fff', 0.35); q.fill(cokgen([[px - 36, -150], [px, -200], [px + 14, -200], [px - 36, -130]])); } });
  sekil(c, yuvarlakDik(-44, -170, 88, 170, 3), '#6a4a32', { lw: 4 });
  sekil(c, yuvarlakDik(-120, -244, 240, 44, 4), '#f7f2e6', { lw: 3 });
  c.fillStyle = '#2a2a2e'; c.font = 'bold 30px Sans2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KÖY OKULU', 0, -221);
  uzuv(c, [[360, 0], [360, -460]], 10, '#9a9a9e', 3);
  M.bayrak(c, 365, -455, 150, 100, t);
  c.restore();
}
// köy panoraması (bahar, gündüz)
function koyPanorama(c, s, o = {}) {
  const t = s.t;
  bahar(c, -400, -400, W + 800, 1500);
  M.dag(c, 300, 980, 620, 560); M.dag(c, 860, 1000, 520, 430);
  M.tepe(c, 1000, '#8aa86a', 70, 3); M.tepe(c, 1080, '#7a9a5a', 60, 5);
  konakSiluet(c, 200, 1010, 0.32, { t });
  M.tepe(c, 1180, '#6f9050', 50, 7);
  const evler = [[620, 1170, 0.38], [760, 1200, 0.42], [480, 1230, 0.36], [920, 1240, 0.4], [100, 1260, 0.4]];
  for (const [x, y, k] of evler) { c.save(); c.translate(x, y); c.scale(k, k); M.tasEv(c, -200, 0, 400, 260, { t, duman: true }); c.restore(); }
  for (const [x, y, h] of [[40, 1300, 260], [300, 1290, 300], [560, 1300, 240], [1020, 1320, 300], [860, 1310, 220]]) M.kavak(c, x, y, h, '#5f8a3a', t);
  M.tepe(c, 1330, '#668a46', 40, 9);
  okulBina(c, 760, 1520, 0.7, t);
  sekil(c, cokgen([[-400, 1560], [1480, 1500], [1480, 2400], [-400, 2400]]), '#7aa050', { kontur: false });
  sekil(c, egri([[380, 2400], [500, 1560], [580, 1560], [820, 2400]], true, 0.3), '#c4a676', { kontur: false });
  cicekler(c, -100, 1180, 1560, 2000, 4, 140);
}
// okul avlusu (5–7)
function okulAvlu(c, s, o = {}) {
  const t = s.t;
  bahar(c, -400, -400, W + 800, 1400);
  M.dag(c, 700, 900, 600, 420);
  M.tepe(c, 960, '#7a9a5a', 60, 5);
  c.save(); c.translate(540, 1420); c.scale(1.5, 1.5);
  c.translate(-540, -1420);
  okulBina(c, 420, 1420, 1.0, t);
  c.restore();
  M.kavak(c, 1020, 1430, 520, '#5f8a3a', t); M.kavak(c, 60, 1440, 460, '#5f8a3a', t);
  sekil(c, cokgen([[-400, 1420], [1480, 1420], [1480, 2400], [-400, 2400]]), '#c8ae80', { kontur: false });
  c.fillStyle = rgba('#7a9a5a', 0.8); c.fillRect(-400, 1420, 1880, 26);
  const r = tohum(8); c.fillStyle = rgba('#8a7050', 0.5); for (let i = 0; i < 60; i++) { c.beginPath(); c.ellipse(r() * 1080, 1460 + r() * 500, 4 + r() * 8, 2 + r() * 3, 0, 0, 7); c.fill(); }
}
// köy yolu (8): yanal kayan manzara
function koyYolu(c, s, kay = 0) {
  const t = s.t;
  bahar(c, -400, -400, W + 800, 1500);
  c.save(); c.translate(-kay * 0.15, 0); M.dag(c, 500, 1000, 700, 520); M.dag(c, 1200, 1000, 500, 400); c.restore();
  c.save(); c.translate(-kay * 0.35, 0); M.tepe(c, 1120, '#7a9a5a', 70, 5, -400, 3000); for (let i = 0; i < 8; i++) { c.save(); c.translate(200 + i * 420, 1180); c.scale(0.34, 0.34); M.tasEv(c, -200, 0, 400, 260, { t }); c.restore(); } c.restore();
  c.save(); c.translate(-kay * 0.7, 0); M.tepe(c, 1340, '#6f9050', 40, 9, -400, 4000); for (let i = 0; i < 12; i++) M.kavak(c, 80 + i * 330, 1380, 300 + (i % 3) * 50, '#5f8a3a', t); c.restore();
  sekil(c, cokgen([[-400, 1440], [1480, 1440], [1480, 2400], [-400, 2400]]), '#7aa050', { kontur: false });
  sekil(c, cokgen([[-400, 1560], [1480, 1560], [1480, 1800], [-400, 1800]]), '#c4a676', { kontur: false });
  c.save(); c.translate(-(kay % 300), 0); const r = tohum(6); c.fillStyle = rgba('#8a7050', 0.55); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(r() * 1500, 1580 + r() * 200, 5 + r() * 8, 2 + r() * 3, 0, 0, 7); c.fill(); } c.restore();
  c.save(); c.translate(-(kay % 500) * 1.2, 0); cicekler(c, -100, 1700, 1810, 2100, 2, 120); c.restore();
}

// ---------- siyah araba (yandan) ----------
function siyahAraba(c, x, y, sc, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc * (o.ayna ? -1 : 1), sc);
  const zip = o.hareket ? Math.sin((o.t || 0) * 24) * 2 : 0; c.translate(0, zip);
  const gov = egri([[-380, -60], [-390, -150], [-330, -180], [-200, -190], [-120, -290], [140, -295], [230, -200], [370, -175], [395, -110], [390, -60]], true, 0.25);
  sekil(c, gov, '#17171c', { lw: 5, golge: (q) => { q.fillStyle = rgba('#9aa6c0', 0.22); q.fill(egri([[-360, -150], [-200, -175], [360, -165], [380, -140], [-370, -128]])); q.fillStyle = rgba('#000', 0.3); q.fillRect(-400, -90, 800, 30); } });
  sekil(c, egri([[-100, -275], [0, -280], [0, -195], [-180, -195]], true, 0.2), o.camIsik ? '#5a6070' : '#2a3040', { lw: 4 });
  sekil(c, egri([[20, -280], [130, -280], [205, -198], [20, -195]], true, 0.2), o.camIsik ? '#5a6070' : '#2a3040', { lw: 4 });
  if (o.icinde) { c.save(); c.beginPath(); c.rect(-180, -280, 180, 85); c.clip(); c.fillStyle = '#c0182c'; c.beginPath(); c.arc(-80, -220, 32, 0, 7); c.fill(); c.fillStyle = '#f1d0b5'; c.beginPath(); c.arc(-80, -218, 18, 0, 7); c.fill(); c.restore(); }
  cizgi(c, [[-390, -110], [395, -110]], 3, rgba('#c0c4cc', 0.5));
  for (const wx of [-240, 250]) {
    sekil(c, elips(wx, -55, 66, 66), '#121214', { lw: 5 });
    sekil(c, elips(wx, -55, 34, 34), '#a8aab0', { lw: 3, golge: (q) => { q.strokeStyle = '#5a5a60'; q.lineWidth = 4; const a = o.tekerAci || 0; for (let k = 0; k < 5; k++) { q.beginPath(); q.moveTo(wx, -55); q.lineTo(wx + Math.cos(a + k * 1.256) * 30, -55 + Math.sin(a + k * 1.256) * 30); q.stroke(); } } });
  }
  sekil(c, elips(382, -140, 12, 16), '#ffe9a8', { lw: 3 }); sekil(c, elips(-382, -140, 10, 14), '#c0182c', { lw: 3 });
  c.restore();
}

// ---------- baba evi (iç) ----------
// o: { aksam: lamba ışığı, pencere: 'aksam'|'gece', kapiX (sağ duvarda kapı) }
const EV = { sedirY: 1360, zem: 1560, kapiX: 790, kapiW: 260, kapiH: 740 };
function babaEviIc(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -400, -400, W + 800, 1960, '#e2d6bc', { lekeli: true });
  c.fillStyle = '#9a7050'; c.fillRect(-400, 1180, W + 800, 30);
  // pencere (akşam köyü)
  M.pencere(c, 290, 640, 280, 290, (q, x, y, w, h) => { aksamGok(q, x, y, w, h); q.fillStyle = '#2a2638'; q.fill(egri([[x - 20, y + h], [x + w * 0.2, y + h * 0.4], [x + w * 0.5, y + h * 0.55], [x + w * 0.8, y + h * 0.3], [x + w + 20, y + h]])); }, {});
  M.perde(c, 270, 620, 110, 330, '#d8c8a0', 0.7, 1, t); M.perde(c, 480, 620, 110, 330, '#d8c8a0', 0.7, -1, t);
  M.cerceveliFoto(c, 40, 700, 150, 190, (q, x, y, w, h) => { q.fillStyle = '#c8b898'; q.fillRect(x, y, w, h); q.fillStyle = '#6a5a48'; q.beginPath(); q.arc(x + w / 2, y + h * 0.4, 28, 0, 7); q.fill(); q.fillRect(x + w * 0.25, y + h * 0.6, w * 0.5, h * 0.4); });
  // raf + gaz lambası
  c.fillStyle = '#6a4a32'; c.fillRect(600, 840, 150, 22);
  gazLambasi(c, 675, 842, 0.5, t, 1);
  // kapı (sağ)
  if (o.kapi !== false) M.kapiCiz(c, EV.kapiX, EV.zem, EV.kapiW, EV.kapiH, { acik: o.kapiAcik || 0, icRenk: '#1a1210' });
  // zemin + kilim
  M.zemin(c, -400, EV.zem, W + 800, 900, '#7a5a3c');
  M.kilim(c, 100, 1620, 820, 240);
  // sedir (arka duvar boyunca)
  if (o.sedir !== false) {
    sekil(c, yuvarlakDik(-300, 1200, 1040, 110, 20), '#8a2f2f', { lw: 5, golge: (q) => { q.strokeStyle = '#e2b25a'; q.lineWidth = 5; for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(-280 + i * 130, 1210); q.lineTo(-215 + i * 130, 1300); q.lineTo(-150 + i * 130, 1210); q.stroke(); } } });
    sekil(c, yuvarlakDik(-320, EV.sedirY - 60, 1080, 80, 16), '#b04a3a', { lw: 5 });
    sekil(c, yuvarlakDik(-320, EV.sedirY + 10, 1080, EV.zem - EV.sedirY - 10, 8), '#6a3a2a', { lw: 5, golge: (q) => { q.fillStyle = '#e2b25a'; for (let i = 0; i < 14; i++) q.fillRect(-300 + i * 76, EV.sedirY + 20, 6, EV.zem - EV.sedirY - 30); } });
  }
  sicak(c, 675, 720, 600, 0.22);
}
function babaEviIsik(c, s, g = 0.35) { O.gece(c, g, '#4a3a5a'); sicak(c, 675, 720, 900, 0.18 * titre(s.t)); }
// kahve tepsisi (iki elle önde)
function tepsi(c, eL, eR, fincanlar = 3, dusen = null) {
  const cx = (eL[0] + eR[0]) / 2, y = Math.min(eL[1], eR[1]) - 14;
  sekil(c, elips(cx, y, 120, 26), '#c9a14a', { lw: 4, golge: (q) => { q.strokeStyle = rgba('#7a5a22', 0.7); q.lineWidth = 3; q.beginPath(); q.ellipse(cx, y, 100, 18, 0, 0, 7); q.stroke(); } });
  for (let i = 0; i < fincanlar; i++) {
    const fx = cx - 60 + i * 60, fy = y - 8;
    sekil(c, elips(fx, fy + 6, 26, 8), '#f4f0e6', { lw: 2.5 });
    sekil(c, egri([[fx - 18, fy - 30], [fx + 18, fy - 30], [fx + 14, fy + 2], [fx - 14, fy + 2]], true, 0.3), '#f8f4ec', { lw: 2.5, golge: (q) => { q.fillStyle = '#c0392b'; q.fillRect(fx - 17, fy - 20, 34, 6); } });
    c.fillStyle = '#3a2214'; c.beginPath(); c.ellipse(fx, fy - 30, 16, 5, 0, 0, 7); c.fill();
  }
}
// kâğıt (zarf / kayıt formu)
function kayitKagidi(c, x, y, sc, rot = 0, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-70, -95, 140, 190, 3), '#fbf8ef', { lw: 3, golge: (q) => {
    q.fillStyle = '#c0392b'; q.fillRect(-56, -80, 112, 10);
    q.fillStyle = '#4a4a52'; for (let i = 0; i < 7; i++) q.fillRect(-56, -50 + i * 20, i % 3 === 2 ? 70 : 112, 5);
    q.strokeStyle = '#2a4a8a'; q.lineWidth = 2; q.beginPath(); q.arc(36, 64, 16, 0, 7); q.stroke();
  } });
  c.restore();
}

// yırtık kâğıt parçası: kayıt kâğıdının [x0,y0,x1,y1] bölgesi (yerel −70..70, −95..95), iç kenarlar tırtıklı
function kagitParca(c, x, y, sc, rot, bolge, seed = 1) {
  const [x0, y0, x1, y1] = bolge, r = tohum(seed);
  const pts = [];
  const kenar = (ax, ay, bx, by, ic) => { const n = ic ? 9 : 1; for (let i = 0; i < n; i++) { const f = i / n, j = ic ? (r() - 0.5) * 10 : 0; pts.push([lerp(ax, bx, f) + (ax === bx ? j : 0), lerp(ay, by, f) + (ay === by ? j : 0)]); } };
  kenar(x0, y0, x1, y0, y0 > -95); kenar(x1, y0, x1, y1, x1 < 70); kenar(x1, y1, x0, y1, y1 < 95); kenar(x0, y1, x0, y0, x0 > -70);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
  const yol = cokgen(pts);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.save(); c.translate(4, 6); c.fill(yol); c.restore();
  c.save(); c.clip(yol); kayitKagidi(c, 0, 0, 1, 0); c.restore();
  c.lineWidth = 2.5; c.strokeStyle = rgba(KONTUR, 0.6); c.stroke(yol);
  c.restore();
}
const YARI = { sol: [-70, -95, 0, 95], sag: [0, -95, 70, 95] };
const DORT = [[-70, -95, 0, 0], [0, -95, 70, 0], [-70, 0, 0, 95], [0, 0, 70, 95]];

// ---------- kına odası ----------
function mum(c, x, y, sc, t, seed = 0) {
  sekil(c, yuvarlakDik(x - 7 * sc, y - 46 * sc, 14 * sc, 46 * sc, 3 * sc), '#f4ead6', { lw: 2.5 });
  const f = titre(t + seed, 1.3);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = radyalGrad(c, x, y - 58 * sc, 1, 16 * sc, [[0, 'rgba(255,250,220,1)'], [0.5, `rgba(255,190,90,${0.8 * f})`], [1, 'rgba(255,140,40,0)']]);
  c.beginPath(); c.ellipse(x, y - 58 * sc, 8 * sc * f, 16 * sc * f, 0, 0, 7); c.fill(); c.restore();
  isik(c, x, y - 58 * sc, 140 * sc, '#ffb050', 0.3 * f, 'screen');
}
function kinaTasi(c, x, y, sc, t) {
  sekil(c, elips(x, y, 150 * sc, 34 * sc), '#c9a14a', { lw: 4 });
  sekil(c, egri([[x - 80 * sc, y - 4], [x - 40 * sc, y - 46 * sc], [x + 40 * sc, y - 46 * sc], [x + 80 * sc, y - 4]], true, 0.4), '#8a3a1e', { lw: 3.5, golge: (q) => { q.fillStyle = rgba('#c05a2a', 0.6); q.beginPath(); q.ellipse(x - 20 * sc, y - 30 * sc, 30 * sc, 8 * sc, 0, 0, 7); q.fill(); } });
  for (let i = 0; i < 5; i++) mum(c, x - 100 * sc + i * 50 * sc, y + (i % 2 ? 6 : -2) * sc, sc * 0.8, t, i * 1.7);
}
function kinaOdasi(c, s, o = {}) {
  M.duvar(c, -400, -400, W + 800, 1960, '#6a4a3c', { lekeli: true });
  c.fillStyle = '#4a3228'; c.fillRect(-400, 1180, W + 800, 30);
  // duvarda kilim + al örtü
  M.kilim(c, 160, 600, 760, 300);
  M.zemin(c, -400, 1560, W + 800, 900, '#5a3e2a');
  M.kilim(c, 60, 1600, 960, 300);
}
function kinaIsik(c, isiklar) { karanlik(c, isiklar, 0.86, '20,8,6'); }

// ---------- düğün avlusu ----------
function dugunAvlu(c, s, o = {}) {
  const t = s.t;
  bahar(c, -400, -400, W + 800, 1500);
  M.dag(c, 540, 880, 700, 460);
  M.tepe(c, 960, '#7a9a5a', 60, 5);
  for (const [x, y, k] of [[150, 1240, 0.75], [900, 1250, 0.8]]) { c.save(); c.translate(x, y); c.scale(k, k); M.tasEv(c, -220, 0, 440, 300, { t }); c.restore(); }
  M.kavak(c, 520, 1250, 420, '#5f8a3a', t);
  sekil(c, cokgen([[-400, 1240], [1480, 1240], [1480, 2400], [-400, 2400]]), '#c8ae80', { kontur: false });
  // bayrak dizisi
  for (const [x0, y0, x1, y1] of [[-60, 760, 1140, 820], [-60, 900, 1140, 860]]) {
    c.strokeStyle = '#3a2a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 80, x1, y1); c.stroke();
    for (let i = 1; i < 16; i++) { const f = i / 16, x = lerp(x0, x1, f), y = lerp(y0, y1, f) + Math.sin(f * Math.PI) * 80 * 0.5 * 2 * (1 - Math.abs(0.5 - f)) * 0.9, rk = ['#c0392b', '#f2c94c', '#2e86de', '#27ae60', '#ffffff'][i % 5];
      sekil(c, cokgen([[x - 22, y], [x + 22, y], [x + Math.sin(t * 3 + i) * 4, y + 50]]), rk, { lw: 2.5 }); }
  }
}
// davul ve zurna
function davul(c, eL, eR, t) {
  const cx = (eL[0] + eR[0]) / 2, cy = Math.max(eL[1], eR[1]) + 40;
  sekil(c, yuvarlakDik(cx - 110, cy - 70, 220, 140, 60), '#c0392b', { lw: 5, golge: (q) => { q.strokeStyle = '#f2e6c8'; q.lineWidth = 4; for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(cx - 100 + i * 40, cy - 66); q.lineTo(cx - 80 + i * 40, cy + 66); q.stroke(); } } });
  sekil(c, elips(cx - 108, cy, 18, 70), '#f4ead6', { lw: 4 });
}
function zurna(c, eL, eR) {
  const x = (eL[0] + eR[0]) / 2, y = Math.min(eL[1], eR[1]);
  sekil(c, egri([[x - 10, y - 60], [x + 10, y - 60], [x + 22, y + 120], [x + 50, y + 170], [x - 50, y + 170], [x - 22, y + 120]], true, 0.2), '#a8742e', { lw: 4 });
}
// okul çantası
function canta(c, x, y, sc, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-90, -110, 180, 200, 26), '#c0392b', { lw: 5, golge: (q) => { q.fillStyle = rgba('#000', 0.15); q.fillRect(30, -110, 60, 200); } });
  sekil(c, yuvarlakDik(-70, -20, 140, 90, 18), '#a52f24', { lw: 4 });
  sekil(c, yuvarlakDik(-40, -150, 80, 50, 22), 'rgba(0,0,0,0)', { lw: 10, kontur: '#3a2a22' });
  cizgi(c, [[-20, 10], [20, 10]], 6, '#f2c94c');
  c.restore();
}

// ---------- konak (dış, tepede, alacakaranlık) ----------
function konakDis(c, s, o = {}) {
  const t = s.t;
  aksamGok(c, -400, -400, W + 800, 1700);
  M.dag(c, 300, 1000, 700, 520, { gece: true }); M.dag(c, 900, 1050, 520, 380, { gece: true });
  sekil(c, egri([[-400, 2400], [-400, 1250], [200, 1180], [540, 1120], [900, 1170], [1480, 1260], [1480, 2400]], true, 0.4), '#2a3028', { kontur: false });
  konakSiluet(c, 540, 1160, 1.05, { gece: true, mum: o.mum == null ? 1 : o.mum, t });
  for (const [x, y, h] of [[90, 1240, 420], [980, 1250, 380]]) M.kavak(c, x, y, h, '#1e2638', t, true);
  sekil(c, egri([[-400, 2400], [-400, 1500], [540, 1400], [1480, 1500], [1480, 2400]], true, 0.4), '#1e241e', { kontur: false });
  for (let i = 0; i < 6; i++) { const f = ((t * 0.07 + i * 0.17) % 1); O.karga(c, -100 + f * 1300, 420 + Math.sin(i * 2 + t) * 60 + i * 40, 1.6, t * 8 + i); }
}

// ---------- konak holü (taş duvar, niş, lamba) ----------
function konakHol(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -400, -400, W + 800, 1960, '#4a423a');
  const r = tohum(55);
  for (let sy = 180; sy < 1560; sy += 64) for (let sx = -400 + (sy % 128 ? 40 : 0); sx < 1480; sx += 110 + r() * 30) { c.strokeStyle = rgba('#1a1412', 0.45); c.lineWidth = 3; c.stroke(yuvarlakDik(sx, sy, 100, 56, 14)); }
  for (let i = 0; i < 5; i++) { c.fillStyle = '#1c1410'; c.fillRect(-400, 60 + i * 40, W + 800, 22); }
  // koridora açılan kemer
  sekil(c, egri([[640, 1560], [640, 860], [780, 760], [920, 860], [920, 1560]], true, 0.1), '#0c0a0c', { lw: 6, kontur: '#2a1d18' });
  // niş + lamba
  sekil(c, egri([[110, 1010], [110, 830], [190, 770], [270, 830], [270, 1010]], true, 0.2), '#241a16', { lw: 4 });
  gazLambasi(c, 190, 1000, 0.55, t, o.lamba == null ? 1 : o.lamba);
  M.zemin(c, -400, 1560, W + 800, 900, '#3a2a20');
  M.kilim(c, 60, 1640, 900, 220);
  return [[190, 930, 1100 * titre(t), 1]];
}
function konakKarart(c, isiklar, g = 0.8) { karanlik(c, isiklar, g, '8,8,20'); }

// yer sofrası (sini + yemek)
function sini(c, x, y, sc) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-160, -10, 320, 60, 10), '#6a4a32', { lw: 4 });
  sekil(c, elips(0, -14, 240, 52), '#c9a14a', { lw: 5 });
  sekil(c, elips(-80, -26, 56, 20), '#f4ead6', { lw: 3, golge: (q) => { q.fillStyle = '#d8902a'; q.beginPath(); q.ellipse(-80, -30, 40, 12, 0, 0, 7); q.fill(); } });
  sekil(c, elips(60, -30, 50, 18), '#f4ead6', { lw: 3, golge: (q) => { q.fillStyle = '#7a3a1e'; q.beginPath(); q.ellipse(60, -34, 34, 10, 0, 0, 7); q.fill(); } });
  sekil(c, yuvarlakDik(-20, -60, 70, 30, 10), '#d8b070', { lw: 3 });
  c.restore();
}
// minder (yer yastığı)
function minder(c, x, y, w = 260) { sekil(c, yuvarlakDik(x - w / 2, y - 46, w, 56, 18), '#8a2f2f', { lw: 4, golge: (q) => { q.strokeStyle = '#e2b25a'; q.lineWidth = 4; q.strokeRect(x - w / 2 + 14, y - 36, w - 28, 36); } }); }

// ---------- Zelal'in odası ----------
const ODA = { zem: 1560, sx: 610, sy: 1610, kx: 780, kw: 260, kh: 740 };
function zelalOda(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -400, -400, W + 800, 1960, '#5a5048');
  const r = tohum(66);
  for (let sy = 200; sy < 1560; sy += 64) for (let sx = -400 + (sy % 128 ? 40 : 0); sx < 1480; sx += 110 + r() * 30) { c.strokeStyle = rgba('#1a1412', 0.4); c.lineWidth = 3; c.stroke(yuvarlakDik(sx, sy, 100, 56, 14)); }
  // pencere (ay ışığı)
  M.pencere(c, 120, 620, 220, 260, (q, x, y, w, h) => { M.gok(q, x, y, w, h, 'gece', t); q.fillStyle = '#e8e4d0'; q.beginPath(); q.arc(x + w * 0.65, y + h * 0.3, 30, 0, 7); q.fill(); }, { cerceve: '#3a2a20' });
  // duvar nişinde lamba
  sekil(c, egri([[460, 1000], [460, 840], [530, 790], [600, 840], [600, 1000]], true, 0.2), '#241a16', { lw: 4 });
  gazLambasi(c, 530, 992, 0.5, t, o.lamba == null ? 1 : o.lamba);
  // kapı (sağ)
  M.kapiCiz(c, ODA.kx, ODA.zem, ODA.kw, ODA.kh, { acik: o.kapiAcik || 0, icRenk: '#0a0808', gece: true, sars: o.kapiSars });
  M.zemin(c, -400, ODA.zem, W + 800, 900, '#3e2c20');
  // yer yatağı (sol)
  if (o.yatak !== false) {
    sekil(c, yuvarlakDik(-120, 1600, 560, 90, 20), '#e8dcc8', { lw: 4 });
    O.yorgan(c, [[-130, 1640], [430, 1630], [450, 1700], [-140, 1712]], '#7a2f3a');
    sekil(c, yuvarlakDik(-100, 1570, 150, 60, 22), '#f2ead8', { lw: 4 });
  }
  // çeyiz sandığı (sağ önde)
  if (o.sandik !== false) sandik(c, ODA.sx, ODA.sy, 0.85, { acik: o.sandikAcik || 0, t });
  const isiklar = [[530, 925, 1000 * titre(t), o.lamba == null ? 1 : o.lamba]];
  return isiklar;
}
// oyma çeyiz sandığı; (x, y) taban ortası; acik 0..1 kapak
function sandik(c, x, y, sc, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  const w = 300, h = 170;
  // kapak (arka menteşe; açılınca yukarı kalkar)
  const ac = o.acik || 0;
  if (ac > 0.02) { // içi karanlık + kırmızı duvak ucu
    sekil(c, yuvarlakDik(-w / 2 + 10, -h - 6, w - 20, 26, 4), '#140c0a', { lw: 3 });
    if (ac > 0.3) { c.fillStyle = '#a5142a'; c.fill(egri([[-60, -h + 6], [-20, -h - 10], [40, -h - 4], [70, -h + 8]])); }
  }
  sekil(c, yuvarlakDik(-w / 2, -h, w, h, 8), '#7a4a2a', { lw: 5, golge: (q) => {
    q.strokeStyle = rgba('#3a2214', 0.7); q.lineWidth = 4; q.strokeRect(-w / 2 + 18, -h + 18, w - 36, h - 36);
    q.fillStyle = rgba('#3a2214', 0.55); for (let i = 0; i < 3; i++) { const cx = -90 + i * 90; q.beginPath(); q.ellipse(cx, -h / 2, 28, 34, 0, 0, 7); q.fill(); q.fillStyle = rgba('#c9a14a', 0.7); q.beginPath(); q.arc(cx, -h / 2, 8, 0, 7); q.fill(); q.fillStyle = rgba('#3a2214', 0.55); }
    q.fillStyle = rgba('#000', 0.18); q.fillRect(w * 0.25, -h, w * 0.25, h);
  } });
  sekil(c, yuvarlakDik(-20, -h + 10, 40, 36, 4), '#c9a14a', { lw: 3 });
  c.save(); c.translate(0, -h); c.transform(1, 0, 0, Math.cos(ac * 1.3), 0, 0); c.translate(0, -Math.sin(ac * 1.3) * 60 * 0);
  const kap = egri([[-w / 2 - 10, 0], [-w / 2 - 6, -46], [0, -62], [w / 2 + 6, -46], [w / 2 + 10, 0]], true, 0.3);
  c.translate(0, -ac * 50);
  sekil(c, kap, '#8a5432', { lw: 5, golge: (q) => { q.strokeStyle = rgba('#3a2214', 0.6); q.lineWidth = 3; q.beginPath(); q.moveTo(-w / 2, -10); q.quadraticCurveTo(0, -48, w / 2, -10); q.stroke(); } });
  c.restore();
  c.restore();
}
// sandığın içi (üstten): katlı al duvak + işlenmiş isim
function sandikIci(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#2a1810'; c.fillRect(-400, -400, W + 800, H + 800);
  sekil(c, yuvarlakDik(60, 360, 960, 1200, 20), '#4a2a18', { lw: 8, golge: (q) => { q.fillStyle = '#1a0e08'; q.fillRect(110, 410, 860, 1100); } });
  // katlı duvak
  sekil(c, yuvarlakDik(170, 520, 740, 900, 30), '#a5142a', { lw: 5, golge: (q) => {
    q.strokeStyle = rgba('#5a0a16', 0.55); q.lineWidth = 8; for (const y of [700, 980, 1240]) { q.beginPath(); q.moveTo(180, y); q.quadraticCurveTo(540, y + 30, 900, y); q.stroke(); }
    q.fillStyle = rgba('#ff7a8a', 0.15); q.fillRect(170, 520, 740, 120);
  } });
  c.fillStyle = '#e8c25a'; for (let i = 0; i < 60; i++) { const f = i / 60; const x = 190 + f * 700; c.beginPath(); c.arc(x, 548, 6, 0, 7); c.fill(); c.beginPath(); c.arc(x, 1392, 6, 0, 7); c.fill(); }
  // işlenmiş isim
  const g = o.isim == null ? 1 : o.isim;
  c.save(); c.globalAlpha = g; c.font = '130px ElYazisi'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 6; c.strokeStyle = '#8a6a1a'; c.strokeText('Gülizar', 540, 860); c.fillStyle = '#f2d27a'; c.fillText('Gülizar', 540, 860);
  c.setLineDash([10, 8]); c.strokeStyle = '#f2d27a'; c.lineWidth = 4; c.beginPath(); c.ellipse(540, 860, 320, 120, 0, 0, 7); c.stroke(); c.setLineDash([]);
  for (const tr of [-1, 1]) for (let i = 0; i < 5; i++) { c.fillStyle = '#e8c25a'; c.beginPath(); c.ellipse(540 + tr * (360 + i * 18), 860 - 80 + i * 40, 10, 22, tr * 0.5, 0, 7); c.fill(); }
  c.restore();
  // lamba ışığı (sağ üstten)
  isik(c, 900, 300, 1000, '#ffb050', 0.18 * titre(t), 'screen');
}
// not kâğıdı (el yazısı)
function notKagidi(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = '#a5142a'; c.fillRect(-400, -400, W + 800, H + 800);
  c.strokeStyle = rgba('#5a0a16', 0.5); c.lineWidth = 10; for (const y of [300, 700, 1500]) { c.beginPath(); c.moveTo(-200, y); c.quadraticCurveTo(540, y + 60, 1300, y); c.stroke(); }
  const ac = o.ac == null ? 1 : o.ac;
  c.save(); c.translate(540, 980); c.rotate(-0.04); c.scale(1, lerp(0.15, 1, ac));
  sekil(c, yuvarlakDik(-360, -420, 720, 840, 6), '#efe4c8', { lw: 5, golge: (q) => {
    q.fillStyle = rgba('#8a6a3a', 0.25); q.fillRect(-360, -10, 720, 16);
    const r = tohum(5); for (let i = 0; i < 12; i++) { q.fillStyle = rgba('#8a6a3a', 0.08 + r() * 0.1); q.beginPath(); q.ellipse((r() - 0.5) * 600, (r() - 0.5) * 700, 30 + r() * 60, 20 + r() * 40, 0, 0, 7); q.fill(); }
    q.strokeStyle = rgba('#7a9ac8', 0.4); q.lineWidth = 2; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(-330, -320 + i * 80); q.lineTo(330, -320 + i * 80); q.stroke(); }
  } });
  c.restore();
  if (ac > 0.85) {
    const g = kis((ac - 0.85) / 0.15);
    c.save(); c.globalAlpha = g; c.translate(540, 980); c.rotate(-0.04);
    c.fillStyle = '#2a2230'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '150px ElYazisi'; c.fillText('KAÇ.', 0, -200);
    c.font = '92px ElYazisi'; c.fillText('BENİ DERE', 0, 0); c.fillText('ALMADI.', 0, 110);
    c.font = '80px ElYazisi'; c.fillText('— G.', 150, 280);
    c.restore();
  }
}

// elde taşınan gaz lambası: onEl/sonEl (yerel) + alevin dünya konumu
const LSC = 0.8;
const elLamba = (t, yanik = 1, lsc = LSC) => (q, eL, eR) => gazLambasi(q, eR[0], eR[1] + 226 * lsc, lsc, t, yanik);
function lambaAlevi(ad, x, zy, sc, kol, t, lsc = LSC) {
  const k = Kr.K[ad], ss = sc * (k.olcek || 1);
  const [ex, ey] = elDunya(ad, x, zy, sc, kol, 1, t);
  return [ex, ey + (226 - 128) * lsc * ss];
}
// elde mum (yerel)
const elMum = (t, seed = 0) => (q, eL, eR) => mum(q, eR[0], eR[1] + 6, 1.1, t, seed);

module.exports = {
  SC, titre, efektAn, kisi, oturan, elDunya, karanlik, sicak, gazLambasi, kilitliKapi, yerdeDuvak, KOR, konakKoridor,
  bahar, aksamGok, cicekler, konakSiluet, okulBina, koyPanorama, okulAvlu, koyYolu, siyahAraba,
  EV, babaEviIc, babaEviIsik, tepsi, kayitKagidi, kagitParca, YARI, DORT, mum, kinaTasi, kinaOdasi, kinaIsik, dugunAvlu, davul, zurna, canta,
  konakDis, konakHol, konakKarart, LSC, elLamba, lambaAlevi, elMum, sini, minder, ODA, zelalOda, sandik, sandikIci, notKagidi,
};
