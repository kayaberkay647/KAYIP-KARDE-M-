// KAPICI DAİRESİ 2. Sezon 1. Bölüm — Çekim 39–54: Rıza'nın anahtarı; altıncı kat, 11 numara, "KAPICI DAİRESİ"
// Kadraj kuralı: her karakter baştan ayağa kadrajda (kontrol: node kadraj.js).
const C = require('../cekirdek');
const O = require('../ortak');
const B = require('../b01/ortak1');
const Y = require('../b01/yardim');
const F = require('../b04/ortak4');
const A = require('./ortak6');
const { sekil, yuvarlakDik, cizgi, rgba, isik, kis, lerp, ioCubic, yumusak, W, H } = C;

const S = {};
const SC = 0.84;
const AS = A.AS, KD = A.KD;
// SON_TIK: plan.py ile aynı formül (0,7 + L54 süresi + 0,4)
const SES = (() => { try { return require('../../bolum06/veri/seslendirme.json'); } catch (e) { return {}; } })();
const SON_TIK = Math.round((0.7 + ((SES.L54 && SES.L54.sure) || 1.9) + 0.4) * 100) / 100;

const defne = (c, s, x, zy, o = {}) => F.kisi(c, s, 'DEFNE', x, zy, SC, { bakis: [0.5, 0], don: 0.25, ifade: { korku: 0.3 }, kolL: 'yan', kolR: 'yan', ...o });
const daireIci = (c, K) => { c.fillStyle = '#2a2230'; c.fillRect(K.x, K.y, K.w, K.h); };
const kat4 = (c, s, o = {}) => A.kat(c, s, { tur: 'kat4', gece: true, isik: 0.7, kapi: { no: 9, ac: 0, ici: daireIci }, asansor: o.asansor || {}, onPlan: o.onPlan });
// Arda'nın torbası: mavi kurdeleyle bağlı
function ardaTorba(c, x, y, s) { B.torba(c, x, y, s, { renk: '#1c2233' }); c.save(); c.translate(x, y); c.scale(s, s); cizgi(c, [[-30, -236], [30, -236]], 14, '#3f6fb5'); sekil(c, C.elips(0, -238, 16, 12), '#3f6fb5', { lw: 3 }); c.restore(); }
const torbalar = (c) => { B.torba(c, 110, 1610, 0.5, { yazi: '2' }); ardaTorba(c, 215, 1640, 0.55); B.torba(c, 320, 1612, 0.5, { yazi: '7' }); B.torba(c, 420, 1636, 0.5, { yazi: '9' }); };
// 6. kat: 11 numara (kapı üstünde "KAPICI DAİRESİ"), sağda asansör, hiç merdiven yok
const kat6 = (c, s, o = {}) => {
  const ac = o.kapiAc || 0;
  A.kat(c, s, { tur: 'kat6', isik: o.isik == null ? 1 : o.isik,
    kapi: { no: 11, ac, ici: A.kazanIci(1, s.t), ustPlaka: 'KAPICI DAİRESİ', ustPlakaIsik: Math.min(1, ac * 4), renk: '#5a3420', paspas: '#5a2a22' },
    asansor: { gosterge: '6', cagriVar: false, ...(o.asansor || {}) }, torbalar, onPlan: (q) => { A.kapiIsigi(q, s.t, ac); if (o.onPlan) o.onPlan(q); } });
};

// 39 — Siyahtan: gece salon; sehpada Rıza'nın anahtarlığı, Defne bakar. "Rıza Amca'nın anahtarlığı / hâlâ bendeydi."
S[39] = (c, s) => {
  O.kamera(c, s, { x: 480, y: 1250, z: 1.2 }, { x: 470, y: 1265, z: 1.3 }, { ease: yumusak, el: 0.4 });
  B.salon(c, { gece: true, t: s.t, onPlan: (q) => {
    // küçük sehpa + anahtarlık
    sekil(q, yuvarlakDik(150, 1320, 300, 34, 6), '#6a4630', { lw: 4 });
    for (const lx of [175, 405]) sekil(q, yuvarlakDik(lx, 1350, 20, 150, 4), '#4a2e1c', { lw: 3 });
    Y.anahtarlik(q, 300, 1300, 1.3);
    isik(q, 300, 1310, 200, '#ffd9a0', 0.35);
    defne(q, s, 590, 1700, { bakis: [-0.7, 0.6], don: -0.3, egim: 0.05, ifade: { kasKalk: 0.3 } });
  } });
};

// 40 — Anahtarlık yakın: "6" etiketli anahtar. "Altı yazan anahtarı / hiç görmemiştim."
S[40] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 900, z: 1.05 }, { x: 640, y: 880, z: 1.4 }, { ease: yumusak, el: 0.3 });
  A.anahtarlikMasa(c, s, { vurgu: kis((s.u - 0.6) / 0.8) });
};

// 41 — Gece 4. kat: Defne asansörü çağırır; kapı açılır (ding). "Saat yarımda / asansörü çağırdım."
S[41] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1160, z: 1.0 }, { x: 590, y: 1170, z: 1.05 }, { ease: yumusak, el: 0.4 });
  const bas = s.u > 0.3 && s.u < 0.6, ac = ioCubic(kis((s.u - 1.5) / 0.7));
  const m = s.u < 0.6 ? '' : s.u < 1.0 ? '6' : s.u < 1.4 ? '5' : '4';
  kat4(c, s, { asansor: { ac, gosterge: m, ok: s.u > 0.6 && s.u < 1.4 ? 'asagi' : null, cagri: s.u > 0.4 && s.u < 1.5, kabinIsik: 0.9 },
    onPlan: (q) => defne(q, s, 220, 1690, { bakis: [0.7, -0.2], don: 0.35, ifade: { korku: 0.2, kas: 0.4 }, kolR: s.u < 0.8 ? 'isaret' : 'yan', agiz: 0 }) });
};

// 42 — Kabinin içi: Defne panele bakar. "Altının yanında / bir kilit vardı."
S[42] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1230, z: 1.05 }, { x: 600, y: 1240, z: 1.12 }, { ease: yumusak, el: 0.4 });
  A.kabin(c, s, { yanan: { '4': 1 }, onPlan: (q) => defne(q, s, 540, 1720, { bakis: [0.8, -0.4], don: 0.4, ifade: { kas: 0.4, korku: 0.2 } }) });
};

// 43 — Panel yakın: anahtar kilide girer, döner; 6 yanar. (repliksiz — kilit, tık)
S[43] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 620, z: 1.62 }, { x: 600, y: 560, z: 1.8 }, { ease: yumusak, el: 0.3 });
  A.panel(c, s, { anahtar: kis((s.u - 0.1) / 0.9), yanan: { '4': 1, '6': kis((s.u - 1.0) / 0.08) }, ekran: '4' });
};

// 44 — Kabin sarsılır, ışıklar titrer. "Asansör / yukarı çıktı."
S[44] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1230, z: 1.08 }, { x: 560, y: 1230, z: 1.14 }, { ease: yumusak, el: 0.6, sars: 2.5 });
  A.kabin(c, s, { isik: A.titrek(s.t, 0.8), yanan: { '6': 1 }, onPlan: (q) => defne(q, s, 540, 1720, { bakis: [0, -0.8], don: 0, ifade: { korku: 0.8, kasKalk: 0.9 }, kolL: [30, -40], kolR: [30, -40] }) });
};

// 45 — Beyaz flaş: kapılar açılır; sarı ampullü bir sahanlık. "Kapı açıldı. / Bizim kat gibiydi."
S[45] = (c, s) => {
  O.kamera(c, s, { x: 620, y: 1160, z: 1.0 }, { x: 640, y: 1170, z: 1.06 }, { ease: yumusak, el: 0.4 });
  const ac = ioCubic(kis((s.u - 0.1) / 0.6));
  kat6(c, s, { asansor: { ac, kabinIsik: 0.9, ici: (q) => defne(q, s, AS.x + AS.w / 2, AS.y + AS.h - 6, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 0.6, kasKalk: 0.8 } }) } });
};

// 46 — Defne kapıya bakar: "11". "Ama kapıda / on bir yazıyordu."
S[46] = (c, s) => {
  O.kamera(c, s, { x: 420, y: 1180, z: 1.12 }, { x: 400, y: 1170, z: 1.2 }, { ease: yumusak, el: 0.4 });
  kat6(c, s, { asansor: { ac: 1, kabinIsik: 0.8 }, onPlan: (q) => defne(q, s, 600, 1700, { bakis: [-0.8, -0.2], don: -0.35, ifade: { korku: 0.6, kasKalk: 0.8 } }) });
};

// 47 — Kapının önünde torbalar; biri mavi kurdeleli: Arda'nınki. "Arda'nın torbası / kapının önündeydi."
S[47] = (c, s) => {
  O.kamera(c, s, { x: 270, y: 1490, z: 2.0 }, { x: 240, y: 1500, z: 2.3 }, { ease: yumusak, el: 0.3 });
  kat6(c, s, { asansor: { ac: 1 } });
};

// 48 — Kapının arkasından Neriman'ın sesi. "Torbaları içeri al, / kapıcı."
S[48] = (c, s) => {
  O.kamera(c, s, { x: 400, y: 1220, z: 1.22 }, { x: 410, y: 1230, z: 1.3 }, { ease: yumusak, el: 0.4 });
  kat6(c, s, { asansor: { ac: 1, kabinIsik: 0.8 }, onPlan: (q) => defne(q, s, 590, 1700, { bakis: [-0.8, -0.1], don: -0.35, ifade: { korku: 0.9, kasKalk: 0.9 } }) });
};

// 49 — Defne fısıldar: "Neriman Hanım?"
S[49] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1265, z: 1.55 }, { x: 560, y: 1265, z: 1.62 }, { ease: yumusak, el: 0.4 });
  kat6(c, s, { asansor: { ac: 1, kabinIsik: 0.8 }, onPlan: (q) => defne(q, s, 590, 1700, { bakis: [-0.8, -0.1], don: -0.35, ifade: { korku: 0.7, kasKalk: 0.7 } }) });
};

// 50 — Kapı aralanır; içeriden turuncu kazan ışığı. "İçeriden kazan / ışığı geliyordu."
S[50] = (c, s) => {
  O.kamera(c, s, { x: 420, y: 1210, z: 1.15 }, { x: 420, y: 1215, z: 1.22 }, { ease: yumusak, el: 0.5, sars: s.u > 0.6 && s.u < 1.4 ? 2 : 0 });
  const ac = 0.2 * ioCubic(kis((s.u - 0.1) / 0.7)), geri = ioCubic(kis((s.u - 0.5) / 0.8));
  kat6(c, s, { kapiAc: ac, asansor: { ac: 1, kabinIsik: 0.8 }, onPlan: (q) => defne(q, s, lerp(590, 650, geri), 1700, { bakis: [-0.8, 0], don: -0.35, ifade: { korku: 1, kasKalk: 1 } }) });
};

// 51 — Defne asansöre döner: kapılar kapalı, gösterge boş. "Asansör / gitmişti."
S[51] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1170, z: 1.0 }, { x: 600, y: 1170, z: 1.04 }, { ease: yumusak, el: 0.5 });
  kat6(c, s, { kapiAc: 0.2, asansor: { ac: 0, gosterge: '' }, onPlan: (q) => defne(q, s, 520, 1700, { bakis: [0.8, -0.2], don: 0.35, ifade: { korku: 1, kasKalk: 1 }, kolR: [40, -20] }) });
};

// 52 — Tık: ampul söner; yalnızca kapı aralığından turuncu ışık. Merdiven yok. "Altıncı katın / merdiveni yoktu."
S[52] = (c, s) => {
  O.kamera(c, s, { x: 560, y: 1150, z: 0.94 }, { x: 560, y: 1160, z: 0.98 }, { ease: yumusak, el: 0.5 });
  const isk = s.u < 0.25 ? 1 : 0;
  kat6(c, s, { isik: isk, kapiAc: 0.2, asansor: { ac: 0, gosterge: '' }, onPlan: (q) => defne(q, s, 520, 1700, { bakis: [-0.6, 0], don: -0.3, ifade: { korku: 1, kasKalk: 1 }, kolL: [20, -60], kolR: [20, -60] }) });
  if (s.u >= 0.25) { A.kapiIsigi(c, s.t, 0.2); }
};

// 53 — Kapı üstündeki pirinç levha, turuncu ışıkta: "KAPICI DAİRESİ". "Kapının üstünde / iki kelime yazıyordu."
S[53] = (c, s) => {
  O.kamera(c, s, { x: 230, y: 720, z: 2.1 }, { x: 230, y: 640, z: 2.6 }, { ease: yumusak, el: 0.3 });
  kat6(c, s, { isik: 0, kapiAc: 0.22 });
  A.kapiIsigi(c, s.t, 0.22);
  isik(c, 230, 600, 320, '#ff8a3a', 0.4 * Y.titre(s.t));
};

// 54 — Defne turuncu ışıkta, kapı arkasında açılır. NERİMAN: "Hoş geldin, / kapıcı." — Tık. Siyah.
S[54] = (c, s) => {
  if (s.u >= SON_TIK) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; }
  O.kamera(c, s, { x: 430, y: 1240, z: 1.3 }, { x: 430, y: 1250, z: 1.4 }, { ease: yumusak, el: 0.4 });
  const ac = lerp(0.22, 0.5, ioCubic(kis((s.u - 0.4) / 1.6)));
  kat6(c, s, { isik: 0, kapiAc: ac, asansor: { ac: 0, gosterge: '' }, onPlan: (q) => defne(q, s, 520, 1700, { bakis: [0, 0], don: 0, ifade: { korku: 0.7, kasKalk: 0.8 } }) });
  A.kapiIsigi(c, s.t, ac);
};

module.exports = S;
