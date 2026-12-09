// YAYLADA AYAK İZİ — kadraj kontrolü: hiçbir karakter yarım görünmesin.
// Her çekimi birkaç anda çizer; çizilen her kişinin baştan ayağa kutusu ekranın dışına taşıyorsa,
// yalnızca belden yukarısı çizildiyse (bacak:false / sadeceBas) ya da kopuk el çizildiyse bildirir.
// Kullanım: BOLUM=04 node kadraj.js [1-54] [--an 0.05,0.5,0.95]
const C = require('./cekirdek');
const O = require('./ortak');
const Kr = require('./karakter');
const Y = require('./b01/yardim');
C.fontlar();
const BOLUM = process.env.BOLUM || '04';
const Z = require(`../bolum${BOLUM}/veri/zaman.json`);
const PAY = 4; // piksel tolerans

let kayit = [];
const asil = Kr.ciz;
Kr.ciz = function (ctx, ad, o) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = (o.s || 1) * (k.olcek || 1), m = ctx.getTransform();
  const yer = [[o.x - (b.omuzW + 60) * ss, o.y + (b.basY - b.bh * (k.bere ? 0.9 : 0.55) - 12) * ss], [o.x + (b.omuzW + 60) * ss, o.y + 12 * ss]]; // baş merkezi basY'de: tepe = basY - bh/2 (+ saç)
  const ek = [[yer[0][0], yer[0][1]], [yer[1][0], yer[0][1]], [yer[0][0], yer[1][1]], [yer[1][0], yer[1][1]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
  const xs = ek.map((p) => p[0]), ys = ek.map((p) => p[1]);
  kayit.push({ ad, kutu: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], yarim: (o.bacak === false && o.zeminGolge !== false) || !!o.sadeceBas, alfa: ctx.globalAlpha });
  return asil.call(this, ctx, ad, o);
};
for (const [mod, ad] of [[O, 'el'], [Y, 'acikEl'], [Y, 'telefonluEl'], [Y, 'koliTut']]) {
  const f = mod[ad]; mod[ad] = function (...a) { kayit.push({ ad: 'kopuk ' + ad, kopuk: true }); return f.apply(this, a); };
}
const SAHNE = require(`./b${BOLUM}/sahneler`);

const arg = process.argv.slice(2);
const anlar = (arg.includes('--an') ? arg[arg.indexOf('--an') + 1] : '0.03,0.25,0.5,0.75,0.97').split(',').map(Number);
const liste = (arg[0] && !arg[0].startsWith('--') ? arg[0] : '1-54').split(',').flatMap((p) => { if (p.includes('-')) { const [a, b] = p.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); } return [Number(p)]; });
const tuval = C.createCanvas(C.W, C.H), ctx = tuval.getContext('2d');
let hata = 0;
for (const no of liste) {
  const c = Z.cekimler.find((x) => x.no === no); if (!c) continue;
  const sorun = new Set();
  for (const an of anlar) {
    const t = c.a + (c.b - c.a) * an, u = t - c.a;
    const S = { t, u, d: c.b - c.a, p: an, kare: Math.round(t * 30), no, efektler: [], agiz: () => 0, goz: () => 1 };
    kayit = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); SAHNE[no](ctx, S); ctx.restore();
    for (const r of kayit) {
      if (r.kopuk) { sorun.add(r.ad); continue; }
      if (r.alfa < 0.05) continue;
      const [x0, y0, x1, y1] = r.kutu;
      if (x1 < 0 || x0 > C.W || y1 < 0 || y0 > C.H) continue; // tamamen dışarıda (görünmüyor)
      const tas = [];
      if (x0 < -PAY) tas.push(`sol ${Math.round(-x0)}`); if (x1 > C.W + PAY) tas.push(`sağ ${Math.round(x1 - C.W)}`);
      if (y0 < -PAY) tas.push(`üst ${Math.round(-y0)}`); if (y1 > C.H + PAY) tas.push(`alt ${Math.round(y1 - C.H)}`);
      if (r.yarim) tas.push('belden yukarı');
      if (tas.length) sorun.add(`${r.ad} (${tas.join(', ')}) @${an}`);
    }
  }
  if (sorun.size) { hata++; console.log(`çekim ${no}: ` + [...sorun].join(' · ')); }
}
console.log(hata ? `${hata} çekimde kadraj sorunu` : 'Kadraj tamam: bütün karakterler tam boy ve kadrajda.');
process.exit(hata ? 1 : 0);
