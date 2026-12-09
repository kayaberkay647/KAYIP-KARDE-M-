// 16 YAŞINDAYDIM 1. Bölüm — Çekim 9–19: akşam, baba evi; Hüsnü Ağa, "söz verdim", yırtılan kâğıt
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('./ortak1');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const EV = A.EV;
const OT = 1330, OS = 0.72; // sedirde oturma yüksekliği, ölçek
const baba = (c, s, o = {}) => A.oturan(c, s, 'BABA', 170, OT, EV.zem, OS, { bakis: [0.5, 0], don: 0.25, ...o });
const tespihSag = (s) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] + 4, 130, 0.15 + Math.sin(s.t * 2) * 0.1, s.t, '#7a2f22');
const husnu = (c, s, o = {}) => A.oturan(c, s, 'HUSNU', 440, OT, EV.zem, OS, { bakis: [-0.4, 0], don: -0.2, ifade: { kas: 0.35 }, kolL: 'bel', kolR: [10, -70], sonEl: tespihSag(s), ...o });
const tepsiEl = (n = 3) => (q, eL, eR) => A.tepsi(q, eL, eR, n);

// 9 — Alacakaranlıkta baba evi; kapıda siyah bir araba. "Eve geldiğimde kapıda / siyah bir araba vardı."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1230, z: 1.0 }, { x: 600, y: 1260, z: 1.1 }, { ease: yumusak, el: 0.4 });
  A.aksamGok(c, -400, -400, C.W + 800, 1700);
  M.dag(c, 300, 1100, 700, 480, { gece: true });
  M.tepe(c, 1240, '#3a3a40', 50, 5);
  c.save(); c.translate(320, 1560); c.scale(1.05, 1.05); M.tasEv(c, -280, 0, 560, 400, { t: s.t, isikli: true, gece: true, kapiX: 0.12 }); c.restore();
  M.kavak(c, 980, 1560, 520, '#2a3040', s.t, true);
  c.fillStyle = '#4a4038'; c.fillRect(-400, 1560, C.W + 800, 900);
  c.fillStyle = '#6a5a4a'; c.fillRect(-400, 1600, C.W + 800, 160);
  A.siyahAraba(c, 820, 1720, 0.52, { t: s.t });
  const p = cikis(kis(s.u / 2.6));
  A.kisi(c, s, 'ZELAL', lerp(120, 330, p), 1760, 0.66, { yuru: p < 0.98 ? s.t * 10 * (1 - p) : null, don: 0.35, bakis: [0.7, -0.1], ifade: { kas: lerp(0, 0.5, p), korku: lerp(0, 0.3, p) }, kolR: [10, -80], sonEl: (q, eL, eR) => A.kayitKagidi(q, eR[0] + 6, eR[1] - 40, 0.8, 0.15) });
  O.gece(c, 0.22, '#5a4a7a');
};

// 10 — İçeride: sedirde baba ve tespihli Hüsnü Ağa. Anne tepsiyi Zelal'e verir. "Kahveleri sen götür, / kızım."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1250, z: 1.0 }, { x: 540, y: 1260, z: 1.04 }, { ease: yumusak, el: 0.4 });
  A.babaEviIc(c, s);
  baba(c, s, { ifade: { gulus: 0.3 }, kolL: 'onde', kolR: 'onde' });
  husnu(c, s, { bakis: [0.6, 0], don: 0.2 });
  const ver = s.u > 1.7;
  A.kisi(c, s, 'ANNE', 650, 1760, 0.8, { bakis: [0.6, 0.1], don: 0.3, ifade: { kas: -0.5 }, kolL: ver ? 'yan' : 'onde', kolR: ver ? 'yan' : 'onde', onEl: ver ? null : tepsiEl() });
  A.kisi(c, s, 'ZELAL', 910, 1760, 0.8, { bakis: [-0.5, 0], don: -0.3, ifade: { kas: 0.5, korku: 0.2 }, kolL: ver ? 'onde' : 'yan', kolR: ver ? 'onde' : 'yan', onEl: ver ? tepsiEl() : null, sonEl: ver ? null : (q, eL, eR) => A.kayitKagidi(q, eR[0] + 4, eR[1] - 36, 0.8, 0.1) });
  A.babaEviIsik(c, s);
};

// 11 — Zelal tepsiyle durur; Hüsnü ona bakar. "Adam babamdan bile / yaşlı görünüyordu."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 590, y: 1320, z: 1.22 }, { x: 590, y: 1320, z: 1.28 }, { ease: yumusak, el: 0.4 });
  A.babaEviIc(c, s);
  husnu(c, s, { bakis: [0.8, -0.3], don: 0.3, ifade: { kas: 0.2, gulus: 0.15 } });
  A.kisi(c, s, 'ZELAL', 760, 1740, 0.8, { bakis: [-0.4, 0.4], don: -0.25, egim: 0.04, ifade: { kas: -0.6, korku: 0.3 }, kolL: 'onde', kolR: 'onde', onEl: tepsiEl() });
  A.babaEviIsik(c, s);
};

// 12 — Hüsnü babaya döner. "Okumuş kız / laf dinlemez, Ahmet."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 330, y: 1320, z: 1.3 }, { x: 340, y: 1320, z: 1.38 }, { ease: yumusak, el: 0.35 });
  A.babaEviIc(c, s);
  baba(c, s, { ifade: { gulus: 0.2, kasKalk: 0.3 }, kolL: 'onde', kolR: 'onde' });
  husnu(c, s, { bakis: [-0.8, 0], don: -0.35, ifade: { kas: 0.6, kizgin: 0.3 } });
  A.babaEviIsik(c, s);
};

// 13 — Baba eğilir. "Bizim kız laf dinler, / Ağam."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 300, y: 1320, z: 1.34 }, { x: 290, y: 1320, z: 1.4 }, { ease: yumusak, el: 0.35 });
  A.babaEviIc(c, s);
  baba(c, s, { egim: 0.1 * yumusak(kis(s.u / 0.6)), bakis: [0.8, 0.1], ifade: { gulus: 0.45, kasKalk: 0.4 }, kolL: [-30, -140], kolR: 'onde' });
  husnu(c, s, { bakis: [-0.6, 0], don: -0.3, ifade: { kas: 0.3 } });
  A.babaEviIsik(c, s);
};

// 14 — Misafirler gitmiş: baba ve tepsili Zelal. "Seni Hüsnü Ağa'ya / söz verdim." Fincan düşüp kırılır.
S[14] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1300, z: 1.12 }, { x: 560, y: 1300, z: 1.18 }, { ease: yumusak, el: 0.4 });
  A.babaEviIc(c, s);
  const FD = A.efektAn(s, 'fincan', 0, 2.94), dus = s.u > FD - 0.2;
  A.kisi(c, s, 'BABA', 380, 1740, 0.82, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.5 }, kolL: 'bel', kolR: 'yan' });
  const sok = kis((s.u - 2.2) / 0.3);
  A.kisi(c, s, 'ZELAL', 760, 1740, 0.82, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 0.7 * sok, kas: -0.6 * sok, kasKalk: 0.3 }, kolL: 'onde', kolR: 'onde', egim: -0.03 * sok, onEl: (q, eL, eR) => { q.save(); const p = (eL[0] + eR[0]) / 2, y = eL[1]; q.translate(p, y); q.rotate(dus ? 0.12 : 0); q.translate(-p, -y); A.tepsi(q, eL, eR, dus ? 2 : 3); q.restore(); } });
  // düşen fincan (dünya koordinatı)
  const [lx, ly] = A.elDunya('ZELAL', 760, 1740, 0.82, 'onde', 1, s.t);
  if (dus) {
    const f = kis((s.u - (FD - 0.2)) / 0.2);
    if (f < 1) {
      const x = lerp(lx + 20, lx + 60, f), y = lerp(ly - 30, 1770, giris(f));
      c.save(); c.translate(x, y); c.rotate(f * 4);
      C.sekil(c, C.egri([[-15, -24], [15, -24], [12, 2], [-12, 2]], true, 0.3), '#f8f4ec', { lw: 2.5 }); c.restore();
    } else {
      const r = C.tohum(4);
      for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 20 + r() * 70 * kis((s.u - FD) / 0.15); c.save(); c.translate(lx + 60 + Math.cos(a) * d, 1772 + Math.sin(a) * d * 0.25); c.rotate(r() * 6); C.sekil(c, C.cokgen([[-8, -5], [9, -3], [2, 7]]), i % 3 ? '#f8f4ec' : '#c0392b', { lw: 2 }); c.restore(); }
      c.fillStyle = 'rgba(58,34,20,0.7)'; c.beginPath(); c.ellipse(lx + 50, 1776, 46, 10, 0, 0, 7); c.fill();
    }
  }
  A.babaEviIsik(c, s);
};

// 15 — Zelal kâğıdı uzatır. "Baba, ben okulu / kazandım!"
S[15] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1300, z: 1.16 }, { x: 580, y: 1300, z: 1.22 }, { ease: yumusak, el: 0.45 });
  A.babaEviIc(c, s);
  A.kisi(c, s, 'BABA', 380, 1740, 0.82, { bakis: [0.6, 0], don: 0.3, ifade: { kas: 0.6 }, kolL: 'bel', kolR: 'yan' });
  const u = ioCubic(kis(s.u / 0.4));
  A.kisi(c, s, 'ZELAL', 740, 1740, 0.82, { bakis: [-0.7, -0.1], don: -0.35, ifade: { kas: -0.8, kasKalk: 0.5, yas: 0.3 }, kolL: [lerp(7, 72, u), lerp(3, -30, u)], kolR: [20, -60], sonEl: (q, eL, eR) => A.kayitKagidi(q, eL[0] - 10, eL[1] - 30, 0.9, -0.2) });
  A.babaEviIsik(c, s);
};

// 16 — Baba kâğıdı yırtar. "Kız kısmı okuyup / ne olacak?"
S[16] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1300, z: 1.16 }, { x: 500, y: 1300, z: 1.24 }, { ease: yumusak, el: 0.45 });
  A.babaEviIc(c, s);
  const yirt = kis((s.u - 0.8) / 0.7), birak = s.u > 1.9;
  const kL = [lerp(-10, 30, yirt), lerp(-62, -40, yirt)], kR = [lerp(-10, 30, yirt), lerp(-62, -40, yirt)];
  A.kisi(c, s, 'BABA', 380, 1740, 0.82, { bakis: [0.4, 0.2], don: 0.2, ifade: { kas: 0.9, kizgin: 0.5 }, kolL: birak ? 'yan' : kL, kolR: birak ? 'yan' : kR,
    sonEl: birak ? null : (q, eL, eR) => {
      if (yirt <= 0) { A.kayitKagidi(q, (eL[0] + eR[0]) / 2, eL[1] - 30, 0.9, 0); return; }
      A.kagitParca(q, eL[0] + 30, eL[1] - 30, 0.9, -0.3 * yirt, A.YARI.sol, 3); A.kagitParca(q, eR[0] - 30, eR[1] - 30, 0.9, 0.3 * yirt, A.YARI.sag, 4);
    } });
  if (birak) { // parçalar yere düşer (dünya)
    const f = kis((s.u - 1.9) / 0.45);
    for (const [i, b] of A.DORT.entries()) A.kagitParca(c, 300 + i * 52 + Math.sin(i * 2) * 20, lerp(1260, 1752, giris(f)), 0.75, lerp(0, [0.6, -0.9, 1.4, -0.4][i], f), b, 10 + i);
  }
  A.kisi(c, s, 'ZELAL', 760, 1740, 0.82, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 0.8, kas: -0.6 }, kolL: [-14, -150], kolR: [-14, -150] });
  A.babaEviIsik(c, s);
};

// 17 — Yerde dört parça kâğıt (eşya yakın çekimi). "Hayalim yerde / dört parçaydı."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 970, z: 1.1 }, { ease: yumusak, el: 0.3 });
  c.fillStyle = '#7a5a3c'; c.fillRect(-400, -400, C.W + 800, C.H + 800);
  c.save(); c.translate(540, 960); c.scale(2.2, 2.2); c.translate(-540, -960); M.kilim(c, 120, 700, 840, 520); c.restore();
  const yer = [[330, 760, -0.3], [720, 820, 0.5], [390, 1180, 1.2], [760, 1240, -0.7]];
  yer.forEach(([x, y, r], i) => A.kagitParca(c, x, y, 2.4, r, A.DORT[i], 10 + i));
  O.gece(c, 0.25, '#4a3a5a');
  A.sicak(c, 540, 600, 900, 0.15);
};

// 18 — Kapıda annesi, sessizce ağlar. "Sabret kızım. / Biz de sabrettik."
S[18] = (c, s) => {
  O.kamera(c, s, { x: 860, y: 1240, z: 1.3 }, { x: 870, y: 1240, z: 1.36 }, { ease: yumusak, el: 0.35 });
  A.babaEviIc(c, s, { kapiAcik: 1 });
  A.kisi(c, s, 'ANNE', 920, 1560, 0.78, { bakis: [-0.6, 0.2], don: -0.3, egim: -0.05, ifade: { kas: -0.8, yas: 0.7 }, kolL: [-14, -150], kolR: 'yan' });
  A.babaEviIsik(c, s, 0.4);
};

// 19 — Berfin gecelikle kapıda. "Abla, sen gidersen / ben kiminle uyurum?"
S[19] = (c, s) => {
  O.kamera(c, s, { x: 900, y: 1300, z: 1.36 }, { x: 900, y: 1310, z: 1.48 }, { ease: yumusak, el: 0.35 });
  A.babaEviIc(c, s, { kapiAcik: 1 });
  A.kisi(c, s, 'BERFIN_GECE', 920, 1560, 0.86, { bakis: [-0.6, -0.1], don: -0.3, ifade: { kas: -0.9, yas: 0.9 }, kolL: 'saril', kolR: 'yan' });
  A.babaEviIsik(c, s, 0.42);
};

module.exports = S;
