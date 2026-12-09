// 16 YAŞINDAYDIM 3. Bölüm — kilitli odanın ortak kuruluşu: Gülizar, Zelal, mum, beşik, Hatice kapıda, geçmiş (flashback) renk filtresi
const C = require('../cekirdek');
const O = require('../ortak');
const A = require('../b01/ortak1');
const B = require('../b02/ortak2');
const D = require('./ortak3');
const { W, H, lerp, sekil, elips, egri, rgba } = C;

const KO = B.KO;
const BESX = 600;
const besikAci = (t, g = 1) => Math.sin(t * 2.2) * 0.07 * g;
const GX = 380, GZ = 1660, GS = 0.72;          // Gülizar ayakta (köşe)
const HX = KO.kx + KO.kw / 2, HZ = KO.zem, HS = 0.6;  // kapı eşiği

function oda(c, s, o = {}) {
  B.kilitliOda(c, s, { kapiAcik: o.kapiAcik || 0, kapiSars: o.kapiSars, besikX: o.besikX || BESX, besikAci: o.besikAci || 0, besik: o.besik });
  if (o.sabah) D.havaDeligi(c, o.sabah, s.t, o.renk);
}
// oturan kişi: minder + oturan
function otur(c, s, ad, x, zy, sc, o = {}) {
  const oy = zy - 200 * sc;
  if (o.minder !== false) A.minder(c, x, oy + 40, 300 * sc);
  return A.oturan(c, s, ad, x, oy, zy, sc, o);
}
const gulizarOtur = (c, s, o = {}) => otur(c, s, 'GULIZAR', o.x || 330, o.zy || 1740, o.sc || 0.72, { bakis: [0.6, 0.1], don: 0.25, kolL: 'onde', kolR: 'onde', ...o });
const zelalOtur = (c, s, o = {}) => otur(c, s, 'ZELAL_GECE', o.x || 790, o.zy || 1740, o.sc || 0.7, { bakis: [-0.6, 0.1], don: -0.25, kolL: 'onde', kolR: 'onde', ...o });
const tepsiEl = (sc = 0.42) => (q, eL, eR) => A.sini(q, (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2 + 10, sc);
const husnuEl = (s) => (q, eL, eR) => { A.gazLambasi(q, eR[0], eR[1] + 226 * A.LSC, A.LSC, s.t, 1); O.tespih(q, eL[0], eL[1] + 4, 120, 0.12 + Math.sin(s.t * 2) * 0.1, s.t, '#3a2a22'); };

// kundak (kucakta, iki el arasında)
const elKundak = (q, eL, eR) => {
  const x = (eL[0] + eR[0]) / 2, y = (eL[1] + eR[1]) / 2 - 16;
  q.save(); q.translate(x, y); q.rotate(-0.25);
  sekil(q, egri([[-70, 10], [-60, -34], [0, -46], [66, -30], [76, 12], [10, 40], [-50, 34]], true, 0.4), '#cdbfa6', { lw: 4, golge: (k) => { k.strokeStyle = rgba('#8a7a62', 0.7); k.lineWidth = 3; k.beginPath(); k.moveTo(-50, 0); k.quadraticCurveTo(0, 20, 60, -4); k.stroke(); } });
  sekil(q, elips(-40, -14, 22, 20), '#e8c8b0', { lw: 3 });
  D.hilal(q, 30, 10, 10, '#e8c25a', 3);
  q.restore();
};

// geçmiş (flashback): soluk sepya + kenar kararması
function gecmis(c, g = 1, renk = 'rgba(150,112,72,') {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${0.75 * g})`; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = renk + (0.45 * g) + ')'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'source-over';
  const v = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,12,6,${0.7 * g})`);
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.restore();
}

module.exports = { KO, BESX, besikAci, GX, GZ, GS, HX, HZ, HS, oda, otur, gulizarOtur, zelalOtur, tepsiEl, husnuEl, elKundak, gecmis };
