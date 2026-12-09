// ANNEM ARIYOR 1. Bölüm — Çekim 11–18: taziye akşamı. Nurten Teyze'nin uyarısı, babanın çıkışı.
// Kadraj kuralı: her karakter baştan ayağa kadrajda.
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const Y = require('./yardim');
const A = require('./ortak1');
const E = require('./ev');
const { kis, lerp, ioCubic, yumusak, cikis, giris } = C;

const S = {};
const D = 'DEFNE_YAS', B = 'BABA_TAKIM', T = 'TEYZE';
const KY = E.SALON_KY, ZY = 1650, SCO = 0.74;
const SICAK = '28,16,10';
const koken = (ad, oturakY, sc) => { const k = Kr.K[ad], b = Kr.TIP[k.tip]; return oturakY - (b.kalcaY + 40) * sc * (k.olcek || 1); };
// oturan kişinin kolunu dünya hedefine uzat
const otKol = (ad, x, sc, taraf, wx, wy) => Y.kolIK(Kr.K[ad].tip, taraf, Y.yerel(ad, x, koken(ad, KY, sc), sc, wx, wy));
const tespihEl = (t) => (q, eL, eR) => O.tespih(q, eR[0], eR[1] - 8, 130, 0.15, t, '#3a2a24');
const mirilti = (t, f) => 0.12 + 0.1 * Math.max(0, Math.sin(t * 9 + f)) * Math.max(0, Math.sin(t * 2.1 + f * 3));

// Teyze + Defne kanepede, el ele. o: { tx (teyze x), egim, korku, defneKorku, tSar (el sıkma) }
function kanepedeIkisi(c, s, o = {}) {
  const dx = 400, tx = o.tx || 650;
  const hx = (dx + tx) / 2 - 10 + (o.tSar || 0) * Math.sin(s.t * 30) * 3, hy = 1488;
  A.oturan(c, s, D, dx, KY, ZY, SCO, { bakis: o.dBakis || [0.7, 0.05], don: 0.2, egim: o.dEgim || 0, kolL: 'onde', kolR: otKol(D, dx, SCO, 1, hx + 8, hy),
    ifade: { kas: -0.6, korku: o.defneKorku || 0, kasKalk: 0.6 * (o.defneKorku || 0), yas: 0.3 } });
  A.oturan(c, s, T, tx, KY, ZY, SCO, { bakis: o.tBakis || [-0.75, 0.05], don: -0.3, egim: o.egim == null ? -0.06 : o.egim, kolL: otKol(T, tx, SCO, -1, hx - 8, hy - 4), kolR: 'tut',
    sonEl: tespihEl(s.t), ifade: { kas: o.tKas == null ? -0.3 : o.tKas, korku: o.korku || 0, kasKalk: o.korku || 0 } });
}

// 11 — Siyahtan: salon; siyah kurdeleli anne fotoğrafı, helva, misafirler. "Akşam ev taziyeye gelenlerle doldu."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1200, z: 1.0 }, { x: 545, y: 1180, z: 1.03 }, { ease: (x) => x, el: 0.4 });
  const L = E.salon(c, s, { tekli: false });
  A.oturan(c, s, D, 300, KY, ZY, 0.72, { bakis: [0, 0.6], egim: 0.02, ifade: { kas: -0.7, yas: 0.3 }, kolL: 'onde', kolR: 'onde' });
  A.oturan(c, s, 'MISAFIR_C', 540, KY, ZY, 0.72, { bakis: [0.6, 0], don: 0.2, agiz: mirilti(s.t, 1), kolL: 'onde', kolR: 'tut', sonEl: tespihEl(s.t) });
  A.oturan(c, s, 'MISAFIR_B', 775, KY, ZY, 0.72, { bakis: [-0.6, 0], don: -0.25, agiz: mirilti(s.t, 4), ifade: { kas: -0.4 }, kolL: 'onde', kolR: 'onde' });
  A.kisi(c, s, 'MISAFIR_A', 945, 1720, 0.7, { bakis: [-0.6, 0.2], don: -0.3, ifade: { kas: -0.3 }, kolL: 'onde', kolR: 'onde' });
  A.karanlik(c, L, 0.42, SICAK);
};

// 12 — Nurten Teyze Defne'nin yanında oturur, elini tutar: "Kızım, sana bir şey diyeceğim. Korkma."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 525, y: 1270, z: 1.28 }, { x: 525, y: 1275, z: 1.34 }, { ease: (x) => x, el: 0.4 });
  const L = E.salon(c, s, { tekli: false });
  kanepedeIkisi(c, s, {});
  A.karanlik(c, L, 0.45, SICAK);
};

// 13 — Teyze yaklaşır: "Kırk gün dolmadan ölü seni ararsa..."
S[13] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1285, z: 1.36 }, { x: 515, y: 1300, z: 1.46 }, { ease: yumusak, el: 0.4 });
  const L = E.salon(c, s, { tekli: false });
  const f = ioCubic(kis(s.u / 1.2));
  kanepedeIkisi(c, s, { tx: lerp(650, 625, f), egim: lerp(-0.06, -0.12, f), korku: 0.3 * f, defneKorku: 0.3 * f, tKas: -0.1 });
  A.karanlik(c, L, lerp(0.45, 0.55, f), SICAK);
};

// 14 — Teyze'nin gözleri büyür: "...sakın açma. Açarsan seni de yanına çağırır." (korku vuruşu)
S[14] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 3.63), p = E.darbe(s.u, kv, 0.5);
  O.kamera(c, s, { x: 515, y: 1300, z: 1.46 + E.yumruk(s.u, kv, 0.12) }, { x: 515, y: 1305, z: 1.5 + E.yumruk(s.u, kv, 0.12) }, { ease: (x) => x, el: 0.5, sars: p * 6 });
  const L = E.salon(c, s, { tekli: false });
  const f = ioCubic(kis((s.u - 0.6) / 1.0));
  kanepedeIkisi(c, s, { tx: 625, egim: -0.12, korku: 0.4 + 0.6 * f, defneKorku: 0.4 + 0.5 * f, tKas: 0, tSar: f });
  const sond = 1 - 0.5 * p; // vuruşta lamba titrer
  A.karanlik(c, L.map(([x, y, r, a]) => [x, y, r, a * sond]), 0.58, SICAK);
};

// 15 — Kapı aralığında babam: "Nurten! Çocuğu korkutma."
S[15] = (c, s) => {
  O.kamera(c, s, { x: 760, y: 1210, z: 0.95 }, { x: 770, y: 1205, z: 0.97 }, { ease: (x) => x, el: 0.4 });
  const L = E.salon(c, s, { tekli: false, kapiAcik: 0.72 });
  const irk = ioCubic(kis((s.u - 0.35) / 0.3));
  kanepedeIkisi(c, s, { tx: 640, egim: lerp(-0.12, 0.04, irk), korku: 0.6, defneKorku: 0.5, tBakis: [0.9, -0.1], dBakis: [0.9, -0.1] });
  A.kisi(c, s, B, 1125, 1565, 0.72, { bakis: [-0.85, 0.15], don: -0.35, ifade: { kas: 0.8 }, kolL: 'yan', kolR: 'kapi' });
  A.karanlik(c, [...L, [1125, 1150, 520, 0.6]], 0.45, SICAK);
};

// koridorda veda (dış kapı açık, sahanlık ışığı)
function veda(c, s, o = {}) {
  const k = E.koridor(c, s, { kapiAcik: 0.85, tavan: 0.8, defneKapi: { acik: 0.9 } });
  const tz = 1290, dz = 1335, tsc = E.korSc(tz), dsc = E.korSc(dz);
  const tx = 505, dx = 600;
  const hx = (tx + dx) / 2 + (o.sar || 0) * Math.sin(s.t * 26) * 2, hy = tz - 360 * tsc;
  A.kisi(c, s, T, tx, tz, tsc, { bakis: [0.8, 0.05], don: 0.35, egim: o.egim || 0.04, kolL: 'yan', kolR: Y.kolIK('yasli', 1, Y.yerel(T, tx, tz, tsc, hx, hy)),
    ifade: { kas: -0.2, korku: o.korku || 0.3, kasKalk: o.korku || 0.3 } });
  A.kisi(c, s, D, dx, dz, dsc, { bakis: [-0.75, -0.05], don: -0.3, kolR: 'yan', kolL: Y.kolIK('kadin', -1, Y.yerel(D, dx, dz, dsc, hx + 6, hy + 4)),
    ifade: { kas: -0.5, korku: o.dKorku || 0.2, kasKalk: o.dKorku || 0.2 } });
  return k;
}
// 16 — Kapıda vedalaşırken teyze fısıldar: "Annen ölmeden önceki gece beni aradı."
S[16] = (c, s) => {
  O.kamera(c, s, { x: 555, y: 1135, z: 1.7 }, { x: 556, y: 1128, z: 1.8 }, { ease: (x) => x, el: 0.4 });
  const k = veda(c, s, { korku: 0.35, dKorku: 0.35 });
  A.karanlik(c, k.isiklar, 0.38, '20,18,26');
};
// 17 — Teyze Defne'nin elini sıkar: "'Bu evde biri var, Nurten' dedi." (korku vuruşu)
S[17] = (c, s) => {
  const kv = A.efektAn(s, 'korku_vurus', 0, 3.61), p = E.darbe(s.u, kv, 0.5);
  O.kamera(c, s, { x: 556, y: 1125, z: 1.95 + E.yumruk(s.u, kv, 0.14) }, { x: 556, y: 1120, z: 2.08 + E.yumruk(s.u, kv, 0.14) }, { ease: yumusak, el: 0.4, sars: p * 6 });
  const f = ioCubic(kis((s.u - 0.8) / 1.2));
  const k = veda(c, s, { korku: 0.5 + 0.5 * f, dKorku: 0.4 + 0.6 * f, sar: 0.5 + 0.5 * f, egim: 0.04 + 0.04 * f });
  A.karanlik(c, k.isiklar.map(([x, y, r, a]) => [x, y, r, a * (1 - 0.6 * p)]), 0.4 + 0.2 * f, '20,18,26');
};

// 18 — Gece: babam montunu giymiş, dış kapıdan çıkar; Defne odasının kapısından bakar. "Gece yarısı babam 'hava alacağım' deyip çıktı."
S[18] = (c, s) => {
  const CARP = A.efektAn(s, 'kapi_kapan', 0.27, 4.56); // plan OZEL: ses 0.4 sn öne kaydırılır, çarpma kaydın 0.67. sn'sinde
  O.kamera(c, s, { x: 560, y: 1210, z: 1.0 }, { x: 560, y: 1190, z: 1.06 }, { ease: (x) => x, el: 0.5, sars: s.u > CARP && s.u < CARP + 0.3 ? 5 : 0 });
  const yur = ioCubic(kis((s.u - 0.15) / 2.3)), cik = kis((s.u - 3.0) / 0.7);
  const ac = 0.85 * ioCubic(kis((s.u - 2.45) / 0.55)) * (1 - ioCubic(kis((s.u - (CARP - 0.75)) / 0.75)));
  const zy = s.u < 3.0 ? lerp(1640, 1182, yur) : lerp(1162, 1110, cik);
  const disarida = zy < 1170;
  const babaCiz = (q) => A.kisi(q, s, 'BABA_MONT', 540, zy, E.korSc(zy), { yon: 'arka', yuru: (yur < 1 || (cik > 0 && cik < 1)) ? s.t * 7 : null, kolL: 'yan', kolR: s.u > 2.3 && s.u < 3.0 ? 'kapi' : 'yan' });
  const k = E.koridor(c, s, { gece: true, kapiAcik: ac, defneKapi: { acik: 0.55, icIsik: 0.3 }, disari: disarida && s.u < CARP ? babaCiz : null });
  const dk = k.dkapi;
  A.kisi(c, s, 'DEFNE_EV', dk.x + 10, dk.zy, E.korSc(dk.zy), { bakis: [-0.8, -0.1], don: -0.45, ifade: { kas: -0.4, korku: 0.4, kasKalk: 0.3 }, kolL: 'kapi', kolR: 'yan' });
  if (!disarida) babaCiz(c);
  A.karanlik(c, [...k.isiklar, [540, 1500, 900, 0.32], [dk.x, dk.zy - 200, 420, 0.4]], 0.82);
};

module.exports = S;
