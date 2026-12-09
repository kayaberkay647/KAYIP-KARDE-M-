// ANNEM ARIYOR 1. Bölüm — Çekim 1–5: soğuk açılış. Cenaze gecesi 03.17, telefon çalar: arayan annesi.
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: BOLUM=01 node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const Y = require('./yardim');
const A = require('./ortak1');
const E = require('./ev');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const D = 'DEFNE_EV';
// oturan kişinin elinin dünya konumu
function otEl(ad, x, oturakY, sc, kol, taraf, t = 0) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  return A.elDunya(ad, x, oturakY - (b.kalcaY + 40) * ss, sc, kol, taraf, t);
}
const nabiz = (t) => 0.85 + 0.15 * Math.sin(t * 7);

// 1 — Siyahtan: karanlık oda; komodinde titreyen telefonun ışığı. Defne yatağın kenarında doğrulur. "Annemi bugün toprağa verdik."
S[1] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1280, z: 1.05 }, { x: 600, y: 1300, z: 1.15 }, { ease: (x) => x, el: 0.4 });
  const L = E.defneOda(c, s, { titre: 1, telIsik: nabiz(s.t) });
  const don = ioCubic(kis((s.u - 1.2) / 0.8));
  A.oturan(c, s, D, 470, 1440, 1650, 0.78, { bakis: [lerp(0.2, 0.9, don), lerp(0.4, 0.35, don)], don: 0.3 * don, egim: 0.03 * (1 - don),
    ifade: { kas: -0.5, korku: 0.5 * don, kasKalk: 0.4 * don }, kolL: 'saril', kolR: 'saril' });
  A.karanlik(c, L, 0.9);
};

// 2 — Telefon (insert): kilit ekranı 03.17 — "Annem arıyor". "Gece üçü on yedi geçe telefonum çaldı."
S[2] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 1.6);
  O.kamera(c, s, { x: 540, y: 900, z: 1.0 + E.yumruk(s.u, kv, 0.06) }, { x: 540, y: 880, z: 1.14 + E.yumruk(s.u, kv, 0.06) }, { ease: (x) => x, el: 0.3, sars: E.darbe(s.u, kv) * 6 });
  E.telefonYakin(c, s, { ekran: E.ekranGelen({ t: s.t }), titre: 1 });
};

// 3 — Defne ayağa kalkar, telefonu alır, kulağına götürür. "Arayan annemdi."
S[3] = (c, s) => {
  O.kamera(c, s, { x: 600, y: 1250, z: 1.1 }, { x: 630, y: 1235, z: 1.2 }, { ease: yumusak, el: 0.5 });
  const al = 0.75, x = 650, zy = 1650, sc = 0.8;
  const L = E.defneOda(c, s, { titre: s.u < al ? 1 : 0, telIsik: s.u < al ? nabiz(s.t) : 0, telefon: s.u < al });
  const uzan = Y.kolIK('kadin', 1, Y.yerel(D, x, zy, sc, 815, 1372));
  const f1 = ioCubic(kis(s.u / al)), f2 = ioCubic(kis((s.u - al) / 0.8));
  const kol = s.u < al ? E.kolLerp('yan', uzan, f1) : E.kolLerp(uzan, E.kulakKolu('kadin'), f2);
  const elde = s.u >= al;
  A.kisi(c, s, D, x, zy, sc, { kolL: 'yan', kolR: kol, egim: 0.06 * f1 * (1 - f2), don: 0.25 * (1 - f2), bakis: [lerp(0.8, 0.1, f2), lerp(0.5, 0, f2)],
    ifade: { kas: -0.4, korku: 0.3 + 0.6 * f2, kasKalk: 0.6 * f2 }, sonEl: elde ? E.elTelefon(1) : null });
  const isik = [...L];
  if (elde) { const [hx, hy] = A.elDunya(D, x, zy, sc, kol, 1, s.t); isik.push([hx, hy, 620, 0.85]); }
  A.karanlik(c, isik, 0.9);
};

// 4 — Defne titreyerek, telefon kulağında: "Anne...?"
S[4] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1270, z: 1.32 }, { x: 565, y: 1265, z: 1.38 }, { ease: (x) => x, el: 0.7 });
  const L = E.defneOda(c, s, { telefon: false });
  const tr = Math.sin(s.t * 38) * 2.2, x = 560 + tr, zy = 1680, sc = 0.82;
  A.kisi(c, s, D, x, zy, sc, { kolL: 'saril', kolR: E.kulakKolu('kadin'), bakis: [0.1, 0.15], egim: 0.01 * Math.sin(s.t * 30),
    ifade: { kas: -0.7, korku: 0.9, kasKalk: 0.8 }, sonEl: E.elTelefon(1) });
  const [hx, hy] = A.elDunya(D, x, zy, sc, E.kulakKolu('kadin'), 1, s.t);
  A.karanlik(c, [...L, [hx, hy, 640, 0.9]], 0.9);
};

// 5 — Telefon (insert): arama ekranı, süre işler; parazit. "Defne... Sakın kapıyı açma." → korku vuruşu → flaş
S[5] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 3.0);
  const p = E.darbe(s.u, kv, 0.6);
  O.kamera(c, s, { x: 540, y: 860, z: 1.02 + E.yumruk(s.u, kv, 0.1) }, { x: 540, y: 820, z: 1.2 + E.yumruk(s.u, kv, 0.1) }, { ease: (x) => x, el: 0.4, sars: p * 7 });
  E.telefonYakin(c, s, { ekran: E.ekranKonusma({ t: s.t, sure: 3 + s.u, ses: s.agiz('ANNE'), parazit: 0.25 + 0.75 * p + 0.15 * Math.max(0, Math.sin(s.t * 13)) }) });
};

module.exports = S;
