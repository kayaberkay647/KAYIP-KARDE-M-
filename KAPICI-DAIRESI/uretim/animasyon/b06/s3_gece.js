// KAPICI DAİRESİ 2. Sezon 1. Bölüm — Çekim 22–30: gece yarısı asansör kendi kendine çalışır; Arda'nın torbası altıncı kata çıkar
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const F = require('../b04/ortak4');
const A = require('./ortak6');
const { rgba, isik, kis, lerp, ioCubic, yumusak, tohum } = C;

const S = {};
const SC = 0.84;
const AS = A.AS, KD = A.KD;
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE_GECE', x, zy, SC, { bakis: [0.5, 0], don: 0.25, ifade: { korku: 0.3 }, kolL: 'yan', kolR: 'yan', ...o });
const arda = (c, s, x, zy, o = {}) => F.kisi(c, s, 'ARDA_PIJAMA', x, zy, SC, { bakis: [-0.4, 0], don: -0.2, ifade: { uyku: 0 }, kolL: 'yan', kolR: 'yan', ...o });
const torbaSol = (c, eL) => B.torba(c, eL[0] - 4, eL[1] + 150, 0.55);
const daireIci = (c, K) => { c.fillStyle = '#2a2230'; c.fillRect(K.x, K.y, K.w, K.h); isik(c, K.x + K.w * 0.6, K.y + 300, 300, '#ffd9a0', 0.18); };
// gece 4. kat: Defne'nin kapısı (9) açık
const kat4 = (c, s, o = {}) => A.kat(c, s, { tur: 'kat4', gece: true, isik: o.isik == null ? 0.7 : o.isik, kapi: { no: 9, ac: o.kapiAc == null ? 0.55 : o.kapiAc, ici: daireIci }, asansor: o.asansor || {}, onPlan: o.onPlan });

// 22 — Siyahtan: duvar saati 00.12. "Gece yarısı / asansör çalıştı."
S[22] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 900, z: 1.0 }, { x: 540, y: 900, z: 1.22 }, { ease: yumusak, el: 0.3 });
  A.saatYakin(c, s, 0, 12);
};

// 23 — 4. kat: Defne kapısında; göstergede sayılar yükselir. "Kimse / çağırmamıştı."
S[23] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1150, z: 1.0 }, { x: 600, y: 1130, z: 1.06 }, { ease: yumusak, el: 0.4 });
  const m = s.u < 0.8 ? '2' : s.u < 1.6 ? '3' : '4';
  kat4(c, s, { asansor: { gosterge: m, ok: 'yukari' }, onPlan: (q) => defne(q, s, 230, 1690, { bakis: [0.6, -0.6], don: 0.3, ifade: { korku: 0.35, kasKalk: 0.6 } }) });
};

// 24 — Ding: kapılar açılır; kabinde pijamalı Arda, elinde çöp torbası. ARDA: "Üçe bastım abla. / Kendi kendine çıktı."
S[24] = (c, s) => {
  O.kamera(c, s, { x: 580, y: 1170, z: 1.0 }, { x: 600, y: 1180, z: 1.05 }, { ease: yumusak, el: 0.4 });
  const ac = ioCubic(kis((s.u - 0.1) / 0.7));
  kat4(c, s, { asansor: { ac, gosterge: '4', kabinIsik: 0.95, ici: (q) => arda(q, s, AS.x + AS.w / 2, AS.y + AS.h - 6, { bakis: [-0.6, 0], ifade: { uyku: s.u < 0.9 ? 1 : 0, kasKalk: 0.4 }, kolL: [-10, -40], sonEl: torbaSol }) },
    onPlan: (q) => defne(q, s, 230, 1690, { bakis: [0.6, 0], ifade: { korku: 0.6, kasKalk: 0.8 } }) });
};

// 25 — Defne bağırır, el uzatır: "Arda! / Çık oradan, hemen!"
S[25] = (c, s) => {
  O.kamera(c, s, { x: 300, y: 1265, z: 1.5 }, { x: 300, y: 1265, z: 1.58 }, { ease: yumusak, el: 0.6 });
  kat4(c, s, { asansor: { ac: 1, gosterge: '4' }, onPlan: (q) => defne(q, s, 280, 1690, { bakis: [0.7, 0], don: 0.35, ifade: { korku: 0.9, kasKalk: 0.9 }, agiz: Math.max(0.5, s.agiz('DEFNE')), kolR: [80, -12] }) });
};

// 26 — Kabin paneli: 3 yanıyor; sonra 6 kendiliğinden yanar (tık). "Altı / kendiliğinden yandı."
S[26] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 640, z: 1.55 }, { x: 560, y: 620, z: 1.72 }, { ease: yumusak, el: 0.4 });
  A.panel(c, s, { yanan: { '3': 1, '6': kis((s.u - 0.6) / 0.1) }, ekran: '4', kabinIsik: s.u > 0.6 ? A.titrek(s.t, 0.5) * 0.4 + 0.5 : 0.85 });
};

// 27 — Defne Arda'yı kabinden çeker; torba içeride kalır, kapı kapanır. ARDA: "Çöpüm / içeride kaldı!"
S[27] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1170, z: 1.0 }, { x: 560, y: 1180, z: 1.04 }, { ease: yumusak, el: 0.6 });
  const p = ioCubic(kis(s.u / 0.75)), kap = 1 - ioCubic(kis((s.u - 0.9) / 0.8));
  kat4(c, s, { asansor: { ac: kap, gosterge: '4', kabinIsik: 0.9, ici: (q) => B.torba(q, AS.x + AS.w / 2 + 60, AS.y + AS.h - 30, 0.6) },
    onPlan: (q) => {
      defne(q, s, lerp(330, 250, p), 1690, { bakis: [0.6, 0], ifade: { korku: 0.8, kasKalk: 0.8 }, kolR: [lerp(80, 40, p), -30] });
      arda(q, s, lerp(780, 500, p), 1700, { yuru: p < 1 ? s.u * 14 : null, bakis: [0.7, 0], don: 0.35, ifade: { korku: 0.6, kasKalk: 0.8 }, kolR: [70, -20] });
    } });
};

// 28 — Gösterge: 5… 6 (ding). "Asansör torbayla / altıncı kata çıktı."
S[28] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 940, z: 1.05 }, { x: 540, y: 920, z: 1.2 }, { ease: yumusak, el: 0.4 });
  const m = s.u < 0.6 ? '4' : s.u < 1.4 ? '5' : '6';
  const d = kis((s.u - 1.6) / 0.08) * (1 - kis((s.u - 1.9) / 0.6));
  A.gosterge(c, s, m, { ok: s.u < 1.6 ? 'yukari' : null, gece: true, ding: d });
};

// 29 — İkisi tavana bakar; yukarıdan sürüklenme, tavandan toz dökülür. "Tepemizde biri / torbayı sürükledi."
S[29] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1220, z: 1.12 }, { x: 560, y: 1160, z: 1.12 }, { ease: yumusak, el: 0.5, sars: s.u > 0.3 && s.u < 2.0 ? 1.5 : 0 });
  kat4(c, s, { asansor: { gosterge: '6' }, onPlan: (q) => {
    defne(q, s, 420, 1690, { bakis: [0.2, -1], don: 0.1, egim: -0.05, ifade: { korku: 0.8, kasKalk: 0.9 } });
    arda(q, s, 640, 1700, { bakis: [-0.1, -1], don: -0.1, egim: 0.05, ifade: { korku: 0.8, kasKalk: 0.9 }, kolL: [-12, -130] });
    // tavandan dökülen toz
    const r = tohum(7);
    for (let i = 0; i < 40; i++) { const x0 = 150 + r() * 800, hz = 0.4 + r() * 0.6, f = ((s.u - 0.3) * hz + r()) % 1; if (s.u < 0.3) continue;
      q.fillStyle = rgba('#d9d0c0', 0.6 * (1 - f)); q.fillRect(x0 + Math.sin(f * 6 + i) * 10, -200 + f * 1700, 4, 4); }
  } });
};

// 30 — Arda fısıldar, Defne'ye sokulur: "Abla... / Rıza amca mı?"
S[30] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 1270, z: 1.42 }, { x: 545, y: 1275, z: 1.5 }, { ease: yumusak, el: 0.4 });
  kat4(c, s, { asansor: { gosterge: '6' }, onPlan: (q) => {
    defne(q, s, 430, 1690, { bakis: [0.5, 0.2], don: 0.25, ifade: { korku: 0.5, kasKalk: 0.5 }, kolR: [30, -60] });
    arda(q, s, 620, 1700, { bakis: [-0.7, -0.4], don: -0.3, ifade: { korku: 0.7, kasKalk: 0.8 }, kolL: [-10, -100], kolR: [-10, -100] });
  } });
};

module.exports = S;
