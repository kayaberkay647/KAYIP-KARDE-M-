// 16 YAŞINDAYDIM 2. Bölüm — Çekim 14–19: dere boyu; kadınlar çamaşır yıkar, Fadime Ana'nın fısıltısı, taşa takılı al saçak
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=02 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('./ortak2');
const { kis, lerp, ioCubic, yumusak, cikis, giris, sekil, elips, egri, rgba } = C;

const S = {};
// oturulan taş + önünde ıslak çamaşır
const tas = (c, x, y, w = 150) => sekil(c, elips(x, y + 18, w, w * 0.32), '#8f9294', { lw: 4, golge: (q) => { q.fillStyle = rgba('#fff', 0.16); q.beginPath(); q.ellipse(x - w * 0.2, y + 4, w * 0.5, w * 0.08, 0, 0, 7); q.fill(); } });
const camasir = (c, x, y, renk = '#e8e2d4') => sekil(c, egri([[x - 90, y], [x - 40, y - 22], [x + 30, y - 16], [x + 90, y - 4], [x + 70, y + 18], [x - 80, y + 16]], true, 0.4), renk, { lw: 3 });
// tokmak vuruşu: kol yukarı kalkar, aşağı iner (faz 0..1)
const tokmakKol = (f) => { const v = Math.pow(Math.max(0, Math.sin(f * Math.PI * 2)), 1.5); return [lerp(20, 128, v), lerp(-20, -40, v)]; };
const gunIsik = (c) => C.isik(c, 900, 300, 1500, '#fff4d8', 0.16, 'screen');

// 14 — Geniş: sabah, dere boyu; iki kadın taşta tokmakla çamaşır döver, Fadime Ana yıkar; Zelal sepetle gelir. "Çamaşırları dereye / ben taşırdım."
S[14] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1180, z: 1.0 }, { x: 540, y: 1200, z: 1.03 }, { ease: yumusak, el: 0.3 });
  B.dere(c, s);
  for (const [x, y, k, faz] of [[130, 1640, 'KOYLU_K1', 0], [380, 1610, 'KOYLU_K2', 0.45]]) {
    tas(c, x, y + 10, 120); camasir(c, x - 120, y + 120, k === 'KOYLU_K1' ? '#e8e2d4' : '#c8d8e8');
    A.oturan(c, s, k, x, y, y + 130, 0.56, { bakis: [-0.2, 0.6], egim: 0.05, kolL: 'onde', kolR: tokmakKol(s.t * 0.9 + faz), sonEl: B.elTokmak });
  }
  tas(c, 630, 1600, 120); camasir(c, 530, 1730, '#d8c8a8');
  A.oturan(c, s, 'FADIME', 630, 1590, 1720, 0.56, { bakis: [-0.3, 0.6], egim: 0.06, kolL: 'onde', kolR: tokmakKol(s.t * 0.7 + 0.2), sonEl: B.elTokmak, ifade: {} });
  const p = cikis(kis(s.u / (s.d - 0.4)));
  A.kisi(c, s, 'ZELAL_GELIN', lerp(1000, 880, p), 1860, 0.62, { yuru: p < 1 ? s.t * 6 : null, bakis: [-0.5, 0.2], don: -0.3, kolL: 'onde', kolR: 'onde', sonEl: B.elSepet, ifade: { kas: -0.3 } });
  gunIsik(c);
};

// ---- Fadime ile Zelal yan yana ----
const FX = 400, ZX2 = 760;
const ikili = (c, s, o = {}) => {
  B.dere(c, s, { taslar: [[980, 1320, 80]] });
  tas(c, FX, 1600, 140); camasir(c, FX + 150, 1760, '#d8c8a8');
  tas(c, ZX2, 1600, 140); camasir(c, ZX2 + 140, 1770, '#e8e2d4');
  A.oturan(c, s, 'FADIME', FX, 1590, 1740, 0.78, { bakis: [0.6, 0.2], don: 0.25, kolL: 'onde', kolR: 'onde', ...(o.f || {}) });
  A.oturan(c, s, 'ZELAL_GELIN', ZX2, 1590, 1740, 0.78, { bakis: [-0.6, 0.1], don: -0.25, kolL: 'onde', kolR: 'onde', ...(o.z || {}) });
  gunIsik(c);
};

// 15 — Fadime tokmağı indirir, dereye bakar. "Gülizar da her sabah / burada yıkardı."
S[15] = (c, s) => {
  const T0 = A.efektAn(s, 'tokmak', 0.2, 0.2);
  O.kamera(c, s, { x: 560, y: 1330, z: 1.12 }, { x: 540, y: 1330, z: 1.18 }, { ease: yumusak, el: 0.35 });
  const vur = s.u < T0 ? tokmakKol(0.25 + 0.25 * (s.u / T0)) : [lerp(128, 20, kis((s.u - T0) / 0.12)), -20];
  ikili(c, s, { f: { kolR: vur, sonEl: B.elTokmak, bakis: [s.u < 0.9 ? -0.4 : 0.55, s.u < 0.9 ? 0.5 : 0.15], ifade: { kas: -0.2 } }, z: { bakis: [-0.6, 0.15] } });
};

// 16 — Zelal sorar. "Fadime Ana, Gülizar / nasıl düştü?"
S[16] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1330, z: 1.2 }, { x: 670, y: 1330, z: 1.26 }, { ease: yumusak, el: 0.35 });
  ikili(c, s, { f: { kolR: [20, -20], sonEl: B.elTokmak, bakis: [0.55, 0.15], ifade: { kas: -0.2 } }, z: { bakis: [-0.65, 0.05], egim: -0.02, ifade: { kasKalk: 0.6, korku: 0.25 } } });
};

// 17 — Fadime tokmağı bırakır, etrafına bakınır, Zelal'e eğilip fısıldar. "Kış ortasıydı kızım. / O gece dere buz tutmuştu."
S[17] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1330, z: 1.2 }, { x: 560, y: 1340, z: 1.32 }, { ease: yumusak, el: 0.5 });
  const bak = s.u < 0.7 ? [lerp(-0.7, 0.7, kis(s.u / 0.6)), -0.1] : [0.65, 0.1];
  const egil = ioCubic(kis((s.u - 0.7) / 0.6));
  ikili(c, s, { f: { kolR: 'onde', bakis: bak, egim: -0.07 * egil, ifade: { kas: 0.3, korku: 0.4 } }, z: { bakis: [-0.65, 0.05], egim: 0.03 * egil, ifade: { korku: 0.35 } } });
};

// 18 — Yakın ikili: Fadime'nin gözleri büyür. "Buz tutmuş dereye / kimse düşmez." (vuruş)
S[18] = (c, s) => {
  const V = A.efektAn(s, 'korku_vurus', 0, 3.11);
  O.kamera(c, s, { x: 580, y: 1330, z: 1.3 }, { x: 590, y: 1320, z: 1.42 + B.yumruk(s.u, V, 0.07) }, { ease: yumusak, el: 0.4, sars: B.darbe(s.u, V, 0.4) * 4 });
  ikili(c, s, { f: { kolR: 'onde', bakis: [0.65, 0.1], egim: -0.07, ifade: { kas: 0.5, korku: 0.6, kasKalk: 0.5 } },
    z: { bakis: [-0.65, 0.05], egim: 0.03, kolL: s.u > V ? 'saril' : 'onde', ifade: { korku: s.u > V ? 0.95 : 0.5, kasKalk: s.u > V ? 0.9 : 0.3 }, nefes: true } });
};

// 19 — Suyun içi (insert): taşa takılmış, akıntıda dalgalanan al duvak saçağı. "Gülizar dereye / hiç gelmemişti."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1000, z: 1.0 }, { x: 420, y: 1100, z: 1.3 }, { ease: (x) => x, el: 0.3 });
  B.dereYakin(c, s, { gorun: kis((s.u - 0.3) / 0.8) });
};

module.exports = S;
