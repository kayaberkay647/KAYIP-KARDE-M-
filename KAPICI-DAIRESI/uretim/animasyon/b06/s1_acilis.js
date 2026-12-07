// KAPICI DAİRESİ 2. Sezon 1. Bölüm — Çekim 1–12: soğuk açılış (altıncı kat), yeni asansörün açılışı, yeni yönetici
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const F = require('../b04/ortak4');
const A = require('./ortak6');
const { sekil, elips, cizgi, egri, rgba, isik, kis, lerp, ioCubic, yumusak, cikis } = C;

const S = {};
const AS = A.AS, KD = A.KD;
const SC = 0.84;
const neriman = (c, s, x, zy, o = {}) => F.kisi(c, s, 'NERIMAN', x, zy, SC, { bakis: [0.2, 0], ifade: { gulus: 0.35 }, kolL: 'yan', kolR: 'yan', ...o });
const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE', x, zy, SC, { bakis: [0.5, 0], don: 0.25, kolL: 'yan', kolR: 'yan', ...o });
const emine = (c, s, x, zy, o = {}) => F.kisi(c, s, 'EMINE', x, zy, SC, { bakis: [0.5, 0], don: 0.25, ifade: { gulus: 0.4 }, kolL: 'yan', kolR: 'yan', ...o });
const arda = (c, s, x, zy, o = {}) => F.kisi(c, s, 'ARDA', x, zy, SC, { bakis: [0.4, 0], kolL: 'yan', kolR: 'yan', ...o });
// Neriman'ın elindeki altın makas (kendi eline bağlı)
function makas(c, x, y, s = 1, ac = 0.3, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const tr of [-1, 1]) {
    c.save(); c.rotate(tr * ac * 0.5);
    sekil(c, egri([[0, -6], [120, -4 * tr], [128, 0], [0, 6]], true, 0.2), '#d9dde0', { lw: 3 });
    c.restore();
    sekil(c, elips(-26, tr * 18, 20, 14), '#d9b25a', { lw: 3 });
  }
  sekil(c, elips(0, 0, 5, 5), '#6a4a1a', { lw: 2 });
  c.restore();
}
const makasSag = (ac) => (c, eL, eR) => makas(c, eR[0] + 10, eR[1] - 4, 0.9, ac, -0.25);
// gündüz hol (sol: 1 numara, Neriman'ın kapısı; sağ: kurdeleli asansör)
const hol = (c, s, o = {}) => A.kat(c, s, { tur: 'hol', kapi: { no: 1, plaka: 'N. GÜVERCİN', renk: '#4a2a18', paspas: '#2e3a2e', ...(o.kapi || {}) }, asansor: { gosterge: 'Z', ...(o.asansor || {}) }, onPlan: o.onPlan });

// 1 — Gece, kabin paneli: altı kendiliğinden yanar. "Güvercin Apartmanı / beş katlı."
S[1] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 820, z: 1.3 }, { x: 560, y: 640, z: 1.62 }, { ease: yumusak, el: 0.4 });
  const g = kis((s.u - 0.9) / 0.15);
  A.panel(c, s, { yanan: { '6': g }, ekran: s.u < 0.9 ? '5' : '6', ok: 'yukari', kabinIsik: 0.55 + 0.15 * A.titrek(s.t, 0.3) });
};

// 2 — Kat göstergesi: 4… 5… 6. "Ama yeni asansör / altıncı kata çıkıyor." (ding)
S[2] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 920, z: 1.18 }, { ease: yumusak, el: 0.4 });
  const m = s.u < 0.7 ? '4' : s.u < 1.5 ? '5' : '6';
  const d = kis((s.u - 1.9) / 0.08) * (1 - kis((s.u - 2.2) / 0.6));
  A.gosterge(c, s, m, { ok: s.u < 1.9 ? 'yukari' : null, gece: true, ding: d, g: 1 - 0.2 * kis((s.u - 1.5) / 0.1) + 0.2 * d });
};

// 3 — Gece hol: asansör kapısı açılır; kabinde tek başına bir çöp torbası. "Ve her sabah içinde / bir çöp torbası oluyor."
S[3] = (c, s) => {
  O.kamera(c, s, { x: 660, y: 1120, z: 1.0 }, { x: 800, y: 1150, z: 1.35 }, { ease: yumusak, el: 0.5 });
  const ac = ioCubic(kis((s.u - 0.05) / 0.9));
  A.kat(c, s, { tur: 'hol', gece: true, isik: 0.55, kapi: { no: 1, plaka: 'N. GÜVERCİN', renk: '#4a2a18', paspas: '#2e3a2e' },
    asansor: { ac, gosterge: 'Z', kabinIsik: 0.85, ici: (q) => B.torba(q, AS.x + AS.w / 2 + 10, AS.y + AS.h - 30, 0.85) } });
};

// 4 — Siyahtan: Güvercin Apt. cephesi; yanına eklenmiş cam asansör kulesi çatıyı aşıyor. "Kazan söneli / altı ay olmuştu."
S[4] = (c, s) => {
  O.kamera(c, s, { x: 640, y: 1250, z: 1.0 }, { x: 650, y: 720, z: 0.92 }, { ease: yumusak, el: 0.4 });
  A.cepheKule(c, s, { pankart: true, balon: true, kabinY: lerp(1450, 1100, kis(s.u / s.d)) });
  F.sabahIsik(c, 0.8);
};

// 5 — Hol: Neriman altın makasla kurdeleyi keser, Emine alkışlar. "Güvercin Apartmanı / artık modern!"
S[5] = (c, s) => {
  O.kamera(c, s, { x: 610, y: 1160, z: 0.95 }, { x: 600, y: 1180, z: 1.0 }, { ease: yumusak, el: 0.4 });
  const kes = kis((s.u - 0.45) / 0.15), sar = kis((s.u - 0.45) / 0.6);
  hol(c, s, { asansor: { kurdele: s.u < 0.45 ? 1 : Math.max(0.001, 1 - sar) }, onPlan: (q) => {
    const alk = Math.max(0, Math.sin(s.t * 16));
    emine(q, s, 230, 1660, { bakis: [0.6, 0], ifade: { gulus: 0.7 }, kolL: [lerp(-20, -36, alk), -100], kolR: [lerp(-20, -36, alk), -100] });
    neriman(q, s, 470, 1680, { bakis: [0.7, 0], don: 0.35, ifade: { gulus: 0.6 }, kolR: [lerp(70, 64, kes), -40], sonEl: makasSag(s.u < 0.45 ? 0.35 : 0.05) });
  } });
  F.sabahIsik(c, 0.7);
};

// 6 — Neriman (yakın, tam boy): "Yeni yöneticiniz Neriman. / Bir numara." — kapısını gösterir
S[6] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1270, z: 1.48 }, { x: 470, y: 1275, z: 1.55 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { asansor: { kurdele: 0.001 }, onPlan: (q) => neriman(q, s, 470, 1680, { bakis: [0, 0], ifade: { gulus: 0.55 }, kolL: s.u > 1.4 ? 'isaret' : 'yan', kolR: 'bel', sonEl: makasSag(0.05) }) });
  F.sabahIsik(c, 0.7);
};

// 7 — Emine ve Defne: "Bu dizlerle merdiven / çıkmıyordu zaten."
S[7] = (c, s) => {
  O.kamera(c, s, { x: 360, y: 1250, z: 1.32 }, { x: 370, y: 1255, z: 1.38 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { asansor: { kurdele: 0.001 }, onPlan: (q) => {
    emine(q, s, 230, 1660, { bakis: [0.6, 0], ifade: { gulus: 0.6 }, kolL: 'yan', kolR: [10, -60] });
    defne(q, s, 500, 1670, { bakis: [-0.6, 0], don: -0.25, ifade: { gulus: 0.3 } });
  } });
  F.sabahIsik(c, 0.7);
};

// 8 — Arda kabinin içinde, panelin tepesini gösterir: "Abla, burada / altı yazıyor!"
S[8] = (c, s) => {
  O.kamera(c, s, { x: 790, y: 1190, z: 1.42 }, { x: 795, y: 1195, z: 1.5 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { asansor: { ac: 1, kurdele: 0.001, ici: (q) => arda(q, s, AS.x + AS.w / 2 - 20, AS.y + AS.h - 6, { bakis: [0.7, -0.4], don: 0.3, ifade: { gulus: 0.5, kasKalk: 0.8 }, kolR: [120, -10] }) } });
  F.sabahIsik(c, 0.6);
};

// 9 — Panel yakın: en üstte "6" ve yanında küçük bir kilit. "Bina beş katlıydı. / Altıncı kat yoktu."
S[9] = (c, s) => {
  O.kamera(c, s, { x: 540, y: 950, z: 1.0 }, { x: 560, y: 640, z: 1.55 }, { ease: yumusak, el: 0.3 });
  A.panel(c, s, { ekran: 'Z' });
  F.sabahIsik(c, 0.5);
};

// 10 — Neriman tatlı tatlı: "Çatı katı canım. / Eski çamaşırhane."
S[10] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1270, z: 1.52 }, { x: 470, y: 1270, z: 1.58 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { asansor: { kurdele: 0.001 }, onPlan: (q) => neriman(q, s, 470, 1680, { bakis: [0.5, -0.3], don: 0.2, ifade: { gulus: 0.6 }, kolR: [150, -20], kolL: 'bel' }) });
  F.sabahIsik(c, 0.7);
};

// 11 — Defne: "Çatıya merdiven / bile çıkmıyor ama."
S[11] = (c, s) => {
  O.kamera(c, s, { x: 520, y: 1265, z: 1.52 }, { x: 520, y: 1265, z: 1.58 }, { ease: yumusak, el: 0.4 });
  hol(c, s, { asansor: { kurdele: 0.001 }, onPlan: (q) => defne(q, s, 520, 1670, { bakis: [-0.6, -0.1], don: -0.25, ifade: { kasKalk: 0.7, kas: 0.2 }, kolL: [20, -90] }) });
  F.sabahIsik(c, 0.7);
};

// 12 — Neriman'ın gülüşü söner: "Altıya basmayın. / Henüz hazır değil."
S[12] = (c, s) => {
  O.kamera(c, s, { x: 470, y: 1275, z: 1.46 }, { x: 470, y: 1285, z: 1.62 }, { ease: yumusak, el: 0.3 });
  const f = kis((s.u - 0.3) / 1.0);
  hol(c, s, { asansor: { kurdele: 0.001 }, onPlan: (q) => neriman(q, s, 470, 1680, { bakis: [0, 0.05], ifade: { gulus: lerp(0.5, -0.15, f), kas: 0.35 * f }, kolL: 'onde', kolR: 'onde' }) });
  F.sabahIsik(c, 0.7 - 0.4 * f);
  O.karartma(c, 0.18 * f);
};

module.exports = S;
