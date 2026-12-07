// KAPICI DAİRESİ 2. Sezon 1. Bölüm — Çekim 13–21: yeni asansör kuralları, Necdet'in gece telefonu
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const T = require('../b03/ortak3');
const F = require('../b04/ortak4');
const A = require('./ortak6');
const { sekil, yuvarlakDik, rgba, isik, kis, lerp, ioCubic, yumusak } = C;

const S = {};
const SC = 0.84;
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE', x, zy, SC, { bakis: [-0.5, 0], don: -0.25, kolL: 'yan', kolR: 'yan', ...o });
const emine = (c, s, x, zy, o = {}) => F.kisi(c, s, 'EMINE', x, zy, SC, { bakis: [0.5, 0], don: 0.25, ifade: { korku: 0.3, kasKalk: 0.5 }, kolL: 'yan', kolR: 'yan', ...o });
// akşam hol: panoda yeni "ASANSÖR KURALLARI"
const holAksam = (c, s, onPlan, vurgu = 0.0001) => {
  A.kat(c, s, { tur: 'hol', kurallar: vurgu, kapi: { no: 1, plaka: 'N. GÜVERCİN', renk: '#4a2a18', paspas: '#2e3a2e' }, asansor: { gosterge: 'Z', kurdele: 0.001 }, onPlan });
  F.geceIsik(c, 0.45); isik(c, -330, 820, 600, '#ffd9a0', 0.12);
};
const telefonSag = (c, eL, eR) => T.elTelefon(c, eR[0] + 4, eR[1] - 30, 1.0, 0.25);

// 13 — Siyahtan: akşam, hol panosu; Defne arkası dönük yeni kâğıdı okur. "Akşam panoya / yeni kurallar asıldı."
S[13] = (c, s) => {
  O.kamera(c, s, { x: -260, y: 1180, z: 1.1 }, { x: -290, y: 1150, z: 1.2 }, { ease: yumusak, el: 0.4 });
  holAksam(c, s, (q) => F.kisi(q, s, 'DEFNE', -200, 1680, SC, { yon: 'arka', kolL: 'yan', kolR: 'yan' }));
};

// 14 — Kurallar kâğıdı yakın: üçüncü kuralın altı çizilir. "Üçüncü kural: / Çöpünüzü asansöre koymayın."
S[14] = (c, s) => {
  O.kamera(c, s, { x: -330, y: 905, z: 2.9 }, { x: -330, y: 915, z: 3.1 }, { ease: yumusak, el: 0.25 });
  holAksam(c, s, null, Math.max(0.0001, kis((s.u - 1.0) / 1.2)));
};

// 15 — Emine panonun önünde fısıldar: "Kızım, bu kurallar / bana tanıdık geldi."
S[15] = (c, s) => {
  O.kamera(c, s, { x: -300, y: 1240, z: 1.3 }, { x: -300, y: 1245, z: 1.36 }, { ease: yumusak, el: 0.4 });
  holAksam(c, s, (q) => {
    emine(q, s, -480, 1665, { bakis: [0.6, 0], ifade: { korku: 0.35, kasKalk: 0.6 }, kolR: [6, -100] });
    defne(q, s, -150, 1675, { bakis: [-0.6, 0], ifade: { kasKalk: 0.4 } });
  });
};

// 16 — Defne: "Rıza Amca'nın / kuralları gibi."
S[16] = (c, s) => {
  O.kamera(c, s, { x: -160, y: 1265, z: 1.55 }, { x: -160, y: 1265, z: 1.6 }, { ease: yumusak, el: 0.4 });
  holAksam(c, s, (q) => defne(q, s, -150, 1675, { bakis: [-0.4, -0.2], ifade: { kas: 0.3, korku: 0.15 } }));
};

// 17 — Emine: "Eski binalar / boş durmaz derler."
S[17] = (c, s) => {
  O.kamera(c, s, { x: -470, y: 1245, z: 1.5 }, { x: -470, y: 1255, z: 1.66 }, { ease: yumusak, el: 0.3 });
  holAksam(c, s, (q) => emine(q, s, -480, 1665, { bakis: [0.3, 0.1], ifade: { korku: 0.5, kasKalk: 0.7 }, kolL: [-8, -110], kolR: [-8, -110] }));
  O.karartma(c, 0.15 * kis(s.u / s.d));
};

// 18 — Siyahtan: gece salon, kanepede telefon titreyerek parlar; Defne döner. "O gece / telefonum çaldı."
S[18] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1230, z: 1.1 }, { x: 640, y: 1240, z: 1.16 }, { ease: yumusak, el: 0.4 });
  const don = kis((s.u - 0.6) / 0.5);
  B.salon(c, { gece: true, t: s.t, onPlan: (q) => {
    const tt = Math.sin(s.t * 70) * 3;
    sekil(q, yuvarlakDik(870 + tt, 1292, 90, 46, 8), '#1e1e24', { lw: 3, golge: (g) => { g.fillStyle = '#9fc4ff'; g.fillRect(876 + tt, 1298, 78, 34); } });
    isik(q, 915, 1300, 320, '#9fc4ff', 0.7 + 0.25 * Math.sin(s.t * 8));
    defne(q, s, 420, 1700, { bakis: [lerp(-0.3, 0.7, don), 0.2], don: lerp(-0.2, 0.35, don), ifade: { kasKalk: 0.5 * don } });
  } });
};

// 19 — Telefon ekranı: "NECDET BEY arıyor". NECDET: "Defne Hanım, / asansör mü yaptırdılar?"
S[19] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.05 }, { x: 540, y: 940, z: 1.14 }, { ease: yumusak, el: 0.3 });
  A.telefonEkran(c, s, { durum: s.u < 0.35 ? 'gelen' : 'gorusme', titre: s.u < 0.35 ? 1 : 0, sure: '00:0' + Math.min(9, Math.floor(s.u)), saat: '23:48' });
};

// 20 — Defne telefonla, pencerenin önünde: "Evet. Yeni yönetici / yaptırdı."
S[20] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1265, z: 1.5 }, { x: 520, y: 1265, z: 1.56 }, { ease: yumusak, el: 0.4 });
  B.salon(c, { gece: true, t: s.t, onPlan: (q) => defne(q, s, 520, 1700, { bakis: [0.3, 0.1], don: 0.1, ifade: { kasKalk: 0.4 }, kolR: 'telefon', sonEl: telefonSag }) });
};

// 21 — Ekran: Necdet bağırır, hat kesilir → "Arama sonlandı". "Asansör, kazanın / bacasından geçiyor!"
S[21] = (c, s) => {
  const kes = s.u >= 2.2;
  O.kamera(c, s, { x: 540, y: 950, z: 1.12 }, { x: 540, y: 960, z: 1.2 }, { ease: yumusak, el: 0.3, sars: s.u > 2.2 && s.u < 2.45 ? 6 : 0 });
  A.telefonEkran(c, s, { durum: kes ? 'bitti' : 'gorusme', sure: kes ? '00:14' : '00:1' + Math.min(4, Math.floor(s.u + 1)), saat: '23:49' });
  if (s.u > 2.2 && s.u < 2.3) O.karartma(c, 0.4);
};

module.exports = S;
