// ANNEM ARIYOR 1. Bölüm — Çekim 19–26: Ege'nin odası (pencereden ninni) ve annenin son mesajı ("Uyuma.").
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const Y = require('./yardim');
const A = require('./ortak1');
const E = require('./ev');
const { kis, lerp, ioCubic, yumusak, cikis, sekil, elips, egri, cizgi, rgba } = C;

const S = {};
const G = 'EGE_GECE', D = 'DEFNE_EV';
const KY = 1452, ZY = 1650;
const koken = (ad, oturakY, sc) => { const k = Kr.K[ad], b = Kr.TIP[k.tip]; return oturakY - (b.kalcaY + 40) * sc * (k.olcek || 1); };
const otKol = (ad, x, oturakY, sc, taraf, wx, wy) => Y.kolIK(Kr.K[ad].tip, taraf, Y.yerel(ad, x, koken(ad, oturakY, sc), sc, wx, wy));
const otEl = (ad, x, oturakY, sc, kol, taraf, t) => A.elDunya(ad, x, koken(ad, oturakY, sc), sc, kol, taraf, t);

// oyuncak tavşan (yerel koordinat, kolların arasında)
function tavsan(q, x, y, sc = 1) {
  q.save(); q.translate(x, y); q.scale(sc, sc);
  for (const tr of [-1, 1]) sekil(q, egri([[tr * 14, -70], [tr * 30, -170], [tr * 46, -178], [tr * 40, -80]], true, 0.5), '#ece6dc', { lw: 4, golge: (c) => { c.fillStyle = '#f2b8c4'; c.beginPath(); c.ellipse(tr * 32, -125, 6, 34, tr * 0.2, 0, 7); c.fill(); } });
  sekil(q, elips(0, -40, 58, 50), '#ece6dc', { lw: 4 });
  sekil(q, elips(0, 50, 62, 70), '#e2dace', { lw: 4 });
  q.fillStyle = '#2a2224'; for (const tr of [-1, 1]) { q.beginPath(); q.arc(tr * 20, -46, 6, 0, 7); q.fill(); }
  sekil(q, elips(0, -28, 8, 6), '#e88a9a', { lw: 2 });
  cizgi(q, [[-14, 0], [0, 10], [14, 0]], 3, '#a84a5a');
  q.restore();
}
const tavsanEl = (q, eL, eR) => tavsan(q, (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 - 30, 1.05);

// 19 — Siyahtan: Ege yatağında oturur, tavşanına sarılı: "Abla, annem dün gece bana ninni söyledi."
S[19] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1255, z: 1.3 }, { x: 560, y: 1262, z: 1.38 }, { ease: (x) => x, el: 0.4 });
  const L = E.egeOda(c, s);
  A.oturan(c, s, G, 560, KY, ZY, 0.85, { goz: s.goz('EGE', 0.72), bakis: [-0.6, 0.05], don: -0.2, kolL: 'saril', kolR: 'saril', onEl: tavsanEl, ifade: { kas: 0, gulus: 0.1 } });
  A.karanlik(c, L, 0.8);
};

// 20 — Defne yatağın kenarına oturur: "Rüya görmüşsün, bir tanem."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 500, y: 1255, z: 1.12 }, { x: 505, y: 1260, z: 1.16 }, { ease: (x) => x, el: 0.4 });
  const L = E.egeOda(c, s);
  A.oturan(c, s, D, 330, KY, ZY, 0.8, { bakis: [0.7, 0.2], don: 0.25, egim: 0.04, kolL: 'onde', kolR: otKol(D, 330, KY, 0.8, 1, 575, 1290), ifade: { kas: -0.4, gulus: 0.15, yas: 0.2 } });
  A.oturan(c, s, G, 650, KY, ZY, 0.85, { goz: s.goz('EGE', 0.8), bakis: [-0.7, -0.1], don: -0.25, kolL: 'saril', kolR: 'saril', onEl: tavsanEl, ifade: { kas: -0.1 } });
  A.karanlik(c, L, 0.8);
};

// 21 — Ege pencereyi gösterir: "Hayır. Pencereden söyledi."
S[21] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1225, z: 1.1 }, { x: 522, y: 1180, z: 1.13 }, { ease: yumusak, el: 0.4 });
  const L = E.egeOda(c, s);
  const f = ioCubic(kis((s.u - 0.5) / 0.6)), bak = ioCubic(kis((s.u - 1.1) / 0.6));
  const isaret = otKol(G, 650, KY, 0.85, -1, 400, 960);
  A.oturan(c, s, D, 330, KY, ZY, 0.8, { bakis: [lerp(0.7, 0.4, bak), lerp(0.2, -0.9, bak)], don: lerp(0.25, 0.1, bak), egim: -0.03 * bak, kolL: 'onde', kolR: 'onde', ifade: { kas: -0.3, korku: 0.6 * bak, kasKalk: 0.6 * bak } });
  A.oturan(c, s, G, 650, KY, ZY, 0.85, { bakis: [lerp(-0.6, -0.4, f), lerp(-0.1, -0.9, f)], don: -0.2, kolL: E.kolLerp('saril', isaret, f), kolR: 'saril',
    onEl: (q, eL, eR) => tavsan(q, lerp((eL[0] + eR[0]) / 2, eR[0] - 55, f), lerp((eL[1] + eR[1]) / 2 - 30, eR[1] - 10, f), 1.05), ifade: { kas: 0.35, gulus: 0 } });
  A.karanlik(c, L, 0.8);
};

// 22 — Pencere (insert): camın dışında buğulu bir el izi. (korku vuruşu, ninni)
S[22] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 0.4);
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 + E.yumruk(s.u, kv, 0.08) }, { x: 540, y: 940, z: 1.12 + E.yumruk(s.u, kv, 0.08) }, { ease: (x) => x, el: 0.3, sars: E.darbe(s.u, kv) * 5 });
  E.pencereYakin(c, s, cikis(kis((s.u - kv + 0.05) / 0.5)));
};

// 23 — Siyahtan: Defne yatağında oturur, telefona bakar: "Annemin son mesajını açtım."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 500, y: 1280, z: 1.2 }, { x: 505, y: 1288, z: 1.28 }, { ease: (x) => x, el: 0.4 });
  const L = E.defneOda(c, s, { telefon: false });
  const x = 480, sc = 0.8;
  A.oturan(c, s, D, x, 1440, 1650, sc, { bakis: [0.1, 0.85], egim: 0.05, kolL: 'telefon', kolR: 'telefon',
    sonEl: (q, eL, eR) => { const mx = (eL[0] + eR[0]) / 2, my = (eL[1] + eR[1]) / 2 - 20; sekil(q, C.yuvarlakDik(mx - 34, my - 64, 68, 128, 10), '#1d1f24', { lw: 4 }); },
    ifade: { kas: -0.6, yas: 0.4 } });
  const [lx] = otEl(D, x, 1440, sc, 'telefon', -1, s.t), [rx, ry] = otEl(D, x, 1440, sc, 'telefon', 1, s.t);
  const px = (lx + rx) / 2, py = ry - 30;
  C.isik(c, px, py - 120, 360, E.EKRAN_ISIK, 0.3);
  A.karanlik(c, [...L.slice(1), [px, py - 120, 640, 0.95]], 0.9);
};

// 24 — Telefon (insert): "Annem" sohbeti — 18.42 mesajı: "Kızım akşam konuşalım. Sana söylemem gereken bir şey var." "Kaza günü yazmıştı. Hiç konuşamadık."
S[24] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 850, z: 1.3 }, { ease: yumusak, el: 0.3 });
  E.telefonYakin(c, s, { ekran: E.ekranSohbet({ t: s.t, vurgu: kis((s.u - 0.6) / 0.6), saat: '03:14' }), rot: -0.03 });
};

// 25 — Telefon (insert): "Annem yazıyor..." "Sonra ekranda 'yazıyor' çıktı."
S[25] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 880, z: 1.3 }, { x: 540, y: 975, z: 1.38 }, { ease: yumusak, el: 0.3 });
  const yz = kis((s.u - 1.3) / 0.25);
  E.telefonYakin(c, s, { ekran: E.ekranSohbet({ t: s.t, yaziyor: yz, bugun: yz > 0, saat: '03:16', cevrim: yz > 0 ? 'çevrimiçi' : 'son görülme dün 18:44' }), rot: -0.03 });
};

// 26 — Telefon (insert): yeni mesaj "Uyuma." (mesaj sesi, korku vuruşu) → flaş
S[26] = (c, s) => {
  const ms = A.efektAn(s, 'mesaj', 0, 0.3), kv = A.efektAn(s, 'korku_vurus', 0, 0.45);
  O.kamera(c, s, { x: 540, y: 975, z: 1.38 + E.yumruk(s.u, kv, 0.14) }, { x: 540, y: 990, z: 1.5 + E.yumruk(s.u, kv, 0.14) }, { ease: (x) => x, el: 0.3, sars: E.darbe(s.u, kv, 0.5) * 7 });
  const g = kis((s.u - ms) / 0.12);
  E.telefonYakin(c, s, { ekran: E.ekranSohbet({ t: s.t, yaziyor: g > 0 ? 0 : 1, bugun: true, uyuma: g, saat: '03:16', cevrim: 'çevrimiçi' }), rot: -0.03 });
};

module.exports = S;
