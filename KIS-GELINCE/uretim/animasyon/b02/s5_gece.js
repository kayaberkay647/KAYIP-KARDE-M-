// KIŞ GELİNCE 2. Bölüm — Çekim 39–54: gece, kapı çalınır
const C = require('../cekirdek');
const M = require('../mekan');
const O = require('../ortak');
const Kr = require('../karakter');
const KT = require('../katman');
const EV = require('../s_ev')._yardim;
const G = require('../s_gece')._yardim;
const B = require('./ortak2');
const KOY = require('./s3_koy')._yardim;
const NN = require('./s4_nine')._yardim; // acikEl
const { W, H, egri, elips, cokgen, sekil, uzuv, cizgi, koyu, rgba, dogrusalGrad, yuvarlakDik, tohum, isik, kis, lerp, cikis, ioCubic, yumusak } = C;

const S = {};
const { dx: KDX, dy: KDY, dw: KDW, dh: KDH } = B.KAPI;
const KX = KDX + KDW; // lojman kapısının sürgülü kenarı
const SY = B.KAPI.f.map((f) => KDY + KDH * f);
const lp = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];

// lojman kapısı, gece; ust: gece tonundan önce çizilecekler (eller vb.)
function kapiGece(ctx, s, o = {}, ust) {
  B.lojmanKapi(ctx, s, o);
  if (ust) ust();
  O.gece(ctx, o.gece == null ? 0.56 : o.gece, '#2a3560');
  isik(ctx, KDX + KDW / 2, KDY + KDH, 560, '#9fc0ff', 0.2 * (o.altIsik || 1));
  O.sicakIsik(ctx, 1260, 760, 900, 0.14);
}
const lojGeceB = () => O.onbellek('b02_lojGeceB', (c) => { EV.lojmanIci(c, 2); }, W, H, 12);

// kolu kafanın önüne yeniden çiz (el ağızda): ön kol + avuç + parmaklar
function elAgizda(ctx, ad, x, basY, sc, taraf, kol, t) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const kn = Kr.kolNoktalari(b, taraf, kol, t);
  ctx.save(); ctx.translate(x, basY - b.basY * ss); ctx.scale(ss, ss);
  const renk = k.ust.tur === 'yelek' ? k.ust.ic : k.ust.renk;
  uzuv(ctx, [kn.E, kn.El], b.kolG, renk, b.lw);
  const yon = [kn.El[0] - kn.E[0], kn.El[1] - kn.E[1]], L = Math.hypot(...yon) || 1;
  const m = [kn.El[0] - yon[0] / L * b.el * 0.9, kn.El[1] - yon[1] / L * b.el * 0.9];
  uzuv(ctx, [[m[0] - yon[0] / L * 6, m[1] - yon[1] / L * 6], m], b.kolG * 1.02, koyu(renk, 0.12), b.lw * 0.6);
  const [hx, hy] = kn.El, e = b.el, yonX = -taraf;
  sekil(ctx, elips(hx, hy, e * 1.2, e * 1.08), k.ten, { lw: b.lw * 0.9 });
  for (let i = 0; i < 4; i++) {
    const L2 = e * (2.1 - Math.abs(i - 1.4) * 0.35), yy = hy - e * 0.95 + i * e * 0.52;
    const x0 = yonX > 0 ? hx + e * 0.2 : hx - e * 0.2 - L2;
    sekil(ctx, yuvarlakDik(x0, yy, L2, e * 0.5, e * 0.25), k.ten, { lw: b.lw * 0.65 });
  }
  ctx.restore();
}

// ---------- 39 — üç sürgü: "Hayatımda ilk kez / kapımı sürgüledim." ----------
S[39] = (ctx, s) => {
  let cc = B.surguAnlari(s); if (cc.length !== 3) cc = [0.25, 0.6, 0.95];
  const T = 0.16;
  const k = cc.map((ci) => cikis(kis((s.u - (ci - T)) / T)));
  const parla = cc.map((ci) => (s.u > ci ? Math.exp(-(s.u - ci) * 7) : 0));
  const vur = B.sarsinti(s, cc, 30);
  O.kamera(ctx, s, { x: KX - 110, y: SY[1] - 20, z: 1.34 }, { x: KX - 170, y: SY[1] + 20, z: 1.12 }, { ease: yumusak, el: 0.6, sars: vur * 1.6, bas: 1.3 });
  const top = (i) => B.surguTopuz(KX, SY[i], k[i]);
  let p;
  if (s.u < cc[0] - T) p = lp([KX + 520, SY[0] + 320], top(0), yumusak(kis((s.u - (cc[0] - T - 0.3)) / 0.3)));
  else if (s.u < cc[0]) p = top(0);
  else if (s.u < cc[1] - T) p = lp(top(0), top(1), ioCubic(kis((s.u - cc[0]) / (cc[1] - T - cc[0]))));
  else if (s.u < cc[1]) p = top(1);
  else if (s.u < cc[2] - T) p = lp(top(1), top(2), ioCubic(kis((s.u - cc[1]) / (cc[2] - T - cc[1]))));
  else p = lp(top(2), [KX + 560, SY[2] + 420], ioCubic(kis((s.u - 1.9) / 0.8)));
  const tit = s.u > cc[2] ? 2 : 0.8;
  kapiGece(ctx, s, { surgu: k, parla, kar: 0.2 }, () => {
    O.el(ctx, p[0] + 8 + Math.sin(s.t * 37) * tit, p[1] + 4 + Math.cos(s.t * 31) * tit, 0.6, -0.95, B.TEN.elif, B.KOL.elifEv);
  });
};

// ---------- 40 — pencere: "Gece yarısı kar başladı." ----------
S[40] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 860, z: 1.12 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#b9b2a2'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#b9b2a2', { desen: true });
  const px = 170, py = 300, pw = 740, ph = 960, f = kis(s.u / s.d);
  M.pencere(ctx, px, py, pw, ph, (c, x, y, w, h) => {
    M.gok(c, x, y, w, h, 'gece', s.t);
    M.dag(c, x + w * 0.55, y + h * 0.7, w * 0.75, h * 0.56, { gece: true });
    c.fillStyle = dogrusalGrad(c, 0, y + h * 0.66, 0, y + h, [[0, '#8e9ab4'], [1, '#c9d3e6']]); c.fillRect(x, y + h * 0.66, w, h * 0.4);
    [[x - 40, y + h * 0.86, 280, 200], [x + w * 0.58, y + h * 0.88, 300, 210]].forEach(([hx, hy, hw, hh], i) => M.tasEv(c, hx, hy, hw, hh, { gece: true, t: s.t + i, isikli: i === 0, duman: false }));
    O.gece(c, 0.3, '#4a5a8a');
    M.kar(c, x, y, w, h, s.t, lerp(30, 200, f), 70, 40, 0.9);
    M.kar(c, x, y, w, h, s.t, lerp(6, 70, f), 130, 41, 1.7);
    const kb = 12 + 50 * f; // pervazda biriken kar
    c.fillStyle = '#eef3fa'; c.fill(egri([[x - 10, y + h + 4], [x + w * 0.2, y + h - kb * 0.8], [x + w * 0.5, y + h - kb], [x + w * 0.8, y + h - kb * 0.85], [x + w + 10, y + h + 4]], true, 0.4));
  }, { bugu: 0.3, cerceve: '#5a4a3a' });
  B.kenarKiragi(ctx, px, py, pw, ph, lerp(0.15, 0.4, f), 40);
  M.perde(ctx, px - 90, py - 40, 230, ph + 140, '#7f9a8a', 0.55, 1, s.t);
  M.perde(ctx, px + pw - 140, py - 40, 230, ph + 140, '#7f9a8a', 0.55, -1, s.t);
  O.gece(ctx, 0.56, '#2a3560');
  isik(ctx, px + pw / 2, py + ph / 2, 720, '#9fb8e0', 0.14);
};

// ---------- 41 — kilit ekranı 03:07: "Saat üçü geçiyordu..." ----------
function kilitEkran(u) {
  return (ctx, x, y, w, h) => {
    ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#1b2442'], [0.55, '#2d3b60'], [1, '#0e1220']]); ctx.fillRect(x, y, w, h);
    M.dag(ctx, x + w * 0.52, y + h * 1.02, w * 0.95, h * 0.42, { gece: true });
    const r = tohum(41); ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h * 0.55, 1 + r() * 1.6, 0, 7); ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    // kilit
    ctx.strokeStyle = '#fff'; ctx.lineWidth = w * 0.008; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.085, w * 0.022, Math.PI, 0); ctx.stroke();
    ctx.fillRect(x + w / 2 - w * 0.032, y + h * 0.085, w * 0.064, w * 0.05);
    ctx.font = `${w * 0.052}px Sans2`; ctx.fillText('5 Kasım Çarşamba', x + w / 2, y + h * 0.15);
    ctx.font = `bold ${w * 0.25}px Sans2`; ctx.fillText('03:07', x + w / 2, y + h * 0.245);
    O.durumCubugu(ctx, x, y, w, 0, true, '');
    ctx.textAlign = 'left'; ctx.font = `${w * 0.042}px Sans2`; ctx.fillStyle = '#cfd6e4'; ctx.fillText('Şebeke yok', x + w * 0.07, y + w * 0.06);
    // alt kısayollar
    for (const [fx, ic] of [[0.18, 'f'], [0.82, 'k']]) {
      sekil(ctx, elips(x + w * fx, y + h * 0.9, w * 0.075, w * 0.075), 'rgba(40,46,64,0.8)', { kontur: false });
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      if (ic === 'f') { ctx.strokeRect(x + w * fx - 8, y + h * 0.9 - 16, 16, 30); }
      else { ctx.strokeRect(x + w * fx - 18, y + h * 0.9 - 12, 36, 26); ctx.beginPath(); ctx.arc(x + w * fx, y + h * 0.9 + 1, 8, 0, 7); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(yuvarlakDik(x + w * 0.35, y + h * 0.965, w * 0.3, 8, 4));
    // ekran uyanır
    const ac = kis(u / 0.18);
    if (ac < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - ac})`; ctx.fillRect(x, y, w, h); }
  };
}
S[41] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.06 }, { el: 0.8 });
  ctx.drawImage(lojGeceB(), -200, -200, W * 1.4, H * 1.2); O.gece(ctx, 0.66, '#2a3560');
  const ten = B.TEN.elif;
  O.el(ctx, 600, 1420, 2.4, -0.1, ten, B.KOL.elifEv, { basparmak: false });
  O.telefon(ctx, 540, 800, 530, 1060, kilitEkran(s.u), { rot: -0.05 });
  for (let i = 0; i < 3; i++) sekil(ctx, yuvarlakDik(770 + i * 4, 1010 + i * 92, 70, 66, 30), ten, { lw: 4.5 });
  sekil(ctx, egri([[270, 1420], [258, 1290], [292, 1200], [340, 1210], [342, 1320], [330, 1420]], true, 0.5), ten, { lw: 4.5 });
  isik(ctx, 540, 800, 760, '#9fb8ff', 0.16 * kis(s.u / 0.18));
};

// ---------- 42 — üç vuruş ----------
S[42] = (ctx, s) => {
  const sar = B.sarsinti(s, B.vuruslar(s), 18);
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.02 }, { x: 540, y: 990, z: 1.08 }, { sars: sar * 4, el: 0.5 });
  kapiGece(ctx, s, { kar: 0.55, sars: sar * 7 });
};

// ---------- 43 — Elif yatakta doğrulur: "Biri kapıyı çalıyordu." ----------
S[43] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 570, y: 940, z: 1.08 }, { ease: yumusak, el: 0.6 });
  ctx.drawImage(lojGeceB(), -300, -300, W * 1.5, H * 1.3);
  const kalk = cikis(kis(s.u / 0.45)), bak = yumusak(kis((s.u - 0.7) / 0.5));
  O.kisi(ctx, 'ELIF_EV', 520, lerp(1090, 840, kalk), 1.6, { t: s.t, bacak: false, goz: s.goz('ELIF_EV'), bakis: [lerp(0, 0.85, bak), lerp(-0.4, 0, bak)], don: 0.3 * bak, egim: lerp(-0.16, 0.03, kalk),
    ifade: { korku: 0.75, kas: -0.6 }, kolL: [-6, -70], kolR: [-6, -70] });
  B.battaniye(ctx, 1570);
  O.gece(ctx, 0.62, '#2a3560');
  isik(ctx, 1150, 1100, 620, '#9fc0ff', 0.14);
};

// ---------- 44 — kapının altında iki ayak gölgesi: "Öğretmenim... benim, Baran." ----------
S[44] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 980, z: 1.0 }, { x: 560, y: 1250, z: 1.3 }, { ease: yumusak, el: 0.5 });
  kapiGece(ctx, s, { kar: 0.6, ayak: kis((s.u - 0.05) / 0.35) });
};

// ---------- 45 — kar sızar, sonra kapı kolu oynar: "Çok üşüyorum. / Aç kapıyı lütfen." ----------
S[45] = (ctx, s) => {
  O.kamera(ctx, s, { x: 560, y: 1560, z: 1.9 }, { x: 400, y: 960, z: 1.7 }, { p: kis((s.u - 0.9) / 0.9), el: 0.6 });
  kapiGece(ctx, s, { kar: 0.95, ayak: 1, buz: 0.25, kol: s.u > 1.6 && s.u < 2.9 ? 1 : 0 });
};

// ---------- 46 — Elif'in eli sürgüye uzanır, titrer: "Sesi tıpkı Baran'ın sesiydi." ----------
S[46] = (ctx, s) => {
  O.kamera(ctx, s, { x: KX - 50, y: SY[0] + 70, z: 2.0 }, { x: KX - 70, y: SY[0] + 40, z: 2.25 }, { ease: yumusak, el: 0.5 });
  const tp = B.surguTopuz(KX, SY[0], 1);
  const yak = ioCubic(kis((s.u - 0.1) / 1.7)) - ioCubic(kis((s.u - 2.35) / 0.45)) * 0.12;
  const p = lp([tp[0] + 470, tp[1] + 600], [tp[0] + 95, tp[1] + 125], yak);
  const tit = 1.5 + 2.5 * yak;
  kapiGece(ctx, s, { kar: 0.6, ayak: 1 }, () => {
    NN.acikEl(ctx, p[0] + Math.sin(s.t * 31) * tit, p[1] + Math.cos(s.t * 27) * tit, 0.55, -0.68, B.TEN.elif, B.KOL.elifEv);
  });
};

// ---------- 47 — anı (flaş): Muhtar "Kim çalarsa çalsın hocam. Açma." ----------
S[47] = (ctx, s) => {
  O.kamera(ctx, s, { x: 530, y: 880, z: 1.2 }, { x: 525, y: 840, z: 1.38 }, { ease: yumusak, el: 0.3 });
  KOY.muhtar(ctx, s, { ifade: { kas: 0.9, kizgin: 0.25 }, bakis: [-0.05, 0], golge: 0.35, ruzgar: 0.3 });
  KT.anıTonu(ctx, 0.9, 'ani');
};

// ---------- 48, 52 — pencereden kapının önü ----------
const PX = 140, PY = 260, PW = 800, PH = 1000;
function pencereGece(ctx, s, o) {
  ctx.fillStyle = '#3a3a46'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#3a3a46', { desen: true });
  M.pencere(ctx, PX, PY, PW, PH, (c, x, y, w, h) => { c.save(); c.translate(x, y); c.scale(w / 800, h / 1000); B.kapiOnuManzara(c, s.t, o); c.restore(); }, { bugu: 0.28, cerceve: '#3a3030' });
  B.kenarKiragi(ctx, PX, PY, PW, PH, 0.45, 48);
}
// 48 — "Kapının önünde / kırmızı atkılı bir çocuk vardı."
S[48] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 770, y: 1080, z: 1.9 }, { ease: yumusak, el: 0.5, bas: 0.3 });
  pencereGece(ctx, s, { cocuk: true });
  O.kisi(ctx, 'ELIF_EV', 120, 1380, 1.7, { t: s.t, yon: 'arka', bacak: false, kolL: 'yan', kolR: 'yan' });
  O.gece(ctx, 0.5, '#2a3560');
};

// ---------- 49 — dışarıda: uzun saçlı, yalınayak çocuk: "Ama Baran'ın saçları uzun değildi..." ----------
S[49] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 1080, z: 1.0 }, { x: 540, y: 990, z: 1.14 }, { ease: yumusak, el: 0.5 });
  ctx.fillStyle = '#3a3a48'; ctx.fillRect(-300, -300, 1700, 2500);
  M.tasEv(ctx, -200, 1650, 1480, 2000, { gece: true, t: s.t, kapi: false, pencere: false, baca: false });
  const dx = 330, dw = 420, dy = 1650, dh = 1000;
  sekil(ctx, yuvarlakDik(dx - 30, dy - dh - 30, dw + 60, dh + 30, 4), '#241c1e', { lw: 5 });
  sekil(ctx, yuvarlakDik(dx, dy - dh, dw, dh, 3), '#3a2a24', { lw: 4, golge: (c) => { c.strokeStyle = rgba('#140c08', 0.55); c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx + dw * i / 4, dy - dh); c.lineTo(dx + dw * i / 4, dy); c.stroke(); } } });
  ctx.fillStyle = 'rgba(255,196,120,0.85)'; ctx.fillRect(dx + 6, dy - 7, dw - 12, 7); // içerideki lamba
  // karlı zemin + eşikte biriken kar
  ctx.fillStyle = dogrusalGrad(ctx, 0, 1640, 0, 2200, [[0, '#a7b3ca'], [1, '#dde4ef']]);
  ctx.fill(egri([[-300, 1660], [300, 1640], [800, 1652], [1400, 1636], [1400, 2400], [-300, 2400]], true, 0.3));
  ctx.fillStyle = '#e8eef7'; ctx.fill(egri([[dx - 60, dy + 6], [dx + dw * 0.5, dy - 18], [dx + dw + 60, dy + 6], [dx + dw + 40, dy + 26], [dx - 40, dy + 26]], true, 0.3));
  // çıplak ayak izleri: soldan gelir
  const r = tohum(49);
  for (let i = 0; i < 9; i++) {
    const f = i / 9, x = lerp(-120, 500, f) + (i % 2 ? 26 : -26), y = lerp(1960, 1830, f);
    ctx.fillStyle = 'rgba(70,85,120,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, 16, 9, 0.1, 0, 7); ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 12 + k * 9 + r() * 2, y - 14, 4, 0, 7); ctx.fill(); }
  }
  const sc = 1.05, ayak = 1810;
  const rz = G.rüzgar(s.t, 1.3), by = ayak - 594 * sc * 1.08;
  O.kisi(ctx, 'DILAN_GECE', 540, by, sc, { t: s.t, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: rz });
  B.atkiArka(ctx, 'DILAN_GECE', 540, by, sc, s.t, rz);
  O.gece(ctx, 0.48, '#3a4a80');
  isik(ctx, dx + dw / 2, dy, 260, '#ffb35a', 0.14);
  M.kar(ctx, -300, -300, 1700, 2500, s.t, 240, 150, 49, 1.4);
};

// ---------- 50 — kapı buz tutar, iki ayak gölgesi: "Öğretmenim... / yoklamada adımı okudun." ----------
S[50] = (ctx, s) => {
  const b0 = B.anlar(s, 'buz')[0];
  const g = lerp(0.2, 0.7, cikis(kis((s.u - (b0 == null ? 0.55 : b0)) / 2.0)));
  O.kamera(ctx, s, { x: 540, y: 960, z: 1.05 }, { x: 540, y: 1010, z: 1.2 }, { ease: yumusak, el: 0.4 });
  kapiGece(ctx, s, { kar: 0.75, ayak: 1, buz: g, altIsik: 1.4 });
};

// ---------- 51 — Elif sırtı duvarda, eli ağzında: "Okunan isim cevap verir..." ----------
S[51] = (ctx, s) => {
  O.kamera(ctx, s, { x: 540, y: 900, z: 1.0 }, { x: 545, y: 860, z: 1.1 }, { ease: yumusak, el: 0.8 });
  ctx.fillStyle = '#b9b2a2'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#b9b2a2', { desen: true });
  sekil(ctx, yuvarlakDik(930, -300, 70, 2600, 4), '#4a3a2e', { lw: 5 }); // kapı pervazı
  const ad = 'ELIF_EV', x = 500, bY = 830, sc = 1.55, b = Kr.TIP.kadin;
  // duvardaki gölge
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(60,60,80,0.22)';
  ctx.beginPath(); ctx.ellipse(x - 50, bY + 620, 260, 780, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 45, bY + 20, 150, 180, 0, 0, 7); ctx.fill(); ctx.restore();
  const kol = B.kolIK('kadin', -1, [-36, b.basY + b.bh * 0.36]);
  const o = { t: s.t, goz: s.goz(ad), bakis: [0.75, -0.05], don: 0.18, ifade: { korku: 1, kas: -0.8 }, kolL: kol, kolR: 'yan2' };
  O.kisi(ctx, ad, x, bY, sc, o);
  elAgizda(ctx, ad, x, bY, sc, -1, kol, s.t);
  O.gece(ctx, 0.6, '#2a3560');
  O.nefesBuhar(ctx, x + 70 * sc, bY + 80 * sc, s.t + 0.4, 1.1);
  isik(ctx, 1100, 900, 700, '#9fc0ff', 0.12);
};

// 52 — izler Baran'ın evine: "İzler Baran'ın evine gidiyordu."
S[52] = (ctx, s) => {
  O.kamera(ctx, s, { x: 780, y: 1070, z: 1.55 }, { x: 340, y: 890, z: 1.6 }, { p: kis((s.u - 0.25) / 2.5), el: 0.5 });
  pencereGece(ctx, s, { iz: 1 });
  O.gece(ctx, 0.45, '#2a3560');
};

// ---------- 53 — Baran yer yatağında, gözleri açık; yanında boş yastık ----------
S[53] = (ctx, s) => {
  const sar = B.sarsinti(s, B.vuruslar(s), 18);
  O.kamera(ctx, s, { x: 560, y: 1030, z: 1.05 }, { x: 620, y: 1010, z: 1.22 }, { ease: yumusak, sars: sar * 3, el: 0.5 });
  EV.evIci(ctx, s.t, { gece: true, kar: 140, isik: false, isikGuc: 0.4, perdeler: false, raf: false, kilim: false, pencereKutu: [110, 300, 380, 440] });
  sekil(ctx, yuvarlakDik(170, 1010, 300, 160, 55), '#e9e4f0', { lw: 5 }); // Dilan'ın yastığı (boş)
  sekil(ctx, yuvarlakDik(540, 1020, 300, 160, 55), '#e9e4f0', { lw: 5 });
  const kalk = ioCubic(kis((s.u - 4.3) / 0.9));
  const yas = kis((s.u - 1.8) / 2.0);
  O.kisi(ctx, 'BARAN', 690, lerp(1060, 1000, kalk), 1.05, { t: s.t, sadeceBas: true, goz: s.goz('BARAN'), bakis: [-0.85, lerp(0.05, -0.1, kalk)], egim: lerp(0.1, 0.03, kalk),
    ifade: { korku: 0.4 - yas * 0.2, kasKalk: 0.5, yas: yas * 0.55 } });
  O.yorgan(ctx, [[80, 1150], [500, 1130], [960, 1140], [1040, 1400], [1060, 2100], [40, 2100], [60, 1400]], '#b5454a');
  O.gece(ctx, 0.5, '#2a3560');
  isik(ctx, -120, 1450, 760, '#9fc0ff', 0.2);
};

// ---------- 54 — Baran kapıda: üst sürgüyü açar ----------
// sürgüler kapının sol kenarında; açılınca dil sağa kayar
const BK = { dx: 600, dy: 300, dw: 460, dh: 1480, sy: [1180, 1420, 1640], kay: 80 };
function baranSurgu(ctx, y, k) { // k: 0 kapalı, 1 açık
  const kx = BK.dx, bx = kx - 60 + k * BK.kay;
  sekil(ctx, yuvarlakDik(kx + 116, y - 26, 60, 52, 6), '#2e2c2d', { lw: 4 });
  sekil(ctx, yuvarlakDik(bx, y - 11, 170, 22, 10), '#5c5a5c', { lw: 4 });
  sekil(ctx, elips(bx + 110, y - 34, 14, 22), '#6a686a', { lw: 3 });
  cizgi(ctx, [[bx + 110, y - 11], [bx + 110, y - 20]], 8, '#6a686a');
  sekil(ctx, yuvarlakDik(kx - 58, y - 26, 46, 52, 6), '#2e2c2d', { lw: 4 });
}
function baranTopuz(k) { return [BK.dx - 60 + k * BK.kay + 110, BK.sy[0] - 30]; }
S[54] = (ctx, s) => {
  const a0 = B.anlar(s, 'surgu1')[0], ac = a0 == null ? 3.03 : a0;
  const k = cikis(kis((s.u - (ac - 0.14)) / 0.14));
  const klik = s.u > ac ? Math.exp(-(s.u - ac) * 10) : 0;
  O.kamera(ctx, s, { x: 560, y: 1120, z: 1.0 }, { x: 600, y: 1130, z: 1.32 }, { ease: yumusak, el: 0.5, sars: klik * 1.5 });
  ctx.fillStyle = '#5a5a66'; ctx.fillRect(-300, -300, 1700, 2500);
  M.duvar(ctx, -300, -300, 1700, 2500, '#5a5a66', { lekeli: true });
  M.zemin(ctx, -300, 1780, 1700, 800, '#3a2e26');
  const { dx, dy, dw, dh } = BK;
  sekil(ctx, yuvarlakDik(dx - 40, dy - 40, dw + 80, dh + 40, 6), '#241c1e', { lw: 5 });
  ctx.fillStyle = '#cfe0ff'; ctx.fillRect(dx, dy + dh - 8, dw, 16);
  const gx = dx + dw * (0.5 + 0.03 * Math.sin(s.t * 0.6));
  ctx.fillStyle = 'rgba(16,18,28,0.85)'; ctx.fillRect(gx - 70, dy + dh - 8, 48, 16); ctx.fillRect(gx + 22, dy + dh - 8, 48, 16);
  sekil(ctx, yuvarlakDik(dx, dy, dw, dh - 8, 4), '#5a4030', { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#140c08', 0.6); c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx + dw * i / 4, dy); c.lineTo(dx + dw * i / 4, dy + dh); c.stroke(); }
  } });
  B.kenarKiragi(ctx, dx, dy, dw, dh - 8, 0.3, 54);
  BK.sy.forEach((y, i) => baranSurgu(ctx, y, i === 0 ? k : 0));
  if (klik > 0) isik(ctx, dx, BK.sy[0], 120, '#ffffff', 0.35 * klik);
  // Baran: eli üst sürgünün topuzunda; açarken sürgüyle birlikte öne eğilir
  const sc = 1.25, ayak = 1780, egil = 36 * ioCubic(kis((s.u - (ac - 1.3)) / 1.3));
  const bx = 420 + egil, tp = baranTopuz(k);
  const kolR = B.kolIK('cocuk', 1, [(tp[0] + 4 - bx) / sc, (tp[1] + 14 - ayak) / sc]);
  O.kisi(ctx, 'BARAN', bx, ayak - 594 * sc, sc, { t: s.t, goz: s.goz('BARAN'), bakis: [0.85, 0.1], don: 0.4, egim: 0.05 * egil / 36, ifade: { yas: 0.45, kas: -0.45, korku: 0.15 }, kolL: 'yan', kolR, atkiYok: true });
  O.gece(ctx, 0.46, '#2a3560');
  O.sicakIsik(ctx, 60, 900, 700, 0.16);
  isik(ctx, dx + dw / 2, dy + dh, 520, '#9fc0ff', 0.2);
};

module.exports = S;
