// KIŞ GELİNCE — sayfa profil resmi (1080×1080, daire kırpmaya uygun)
// Kullanım: node profil.js [cikti klasörü]
const fs = require('fs');
const path = require('path');
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
C.fontlar();
const { isik, rgba, radyalGrad, tohum } = C;

const N = 1080;
const T = 1.3; // sabit an (rüzgâr, kar, yıldız)

function katman(ciz) { const c = C.createCanvas(N, N), x = c.getContext('2d'); ciz(x); return c; }
// kişiyi ayrı katmanda çizip kendi gece tonunu ver (atkı kırmızısı ölmesin)
function tonluKisi(ciz, g, renk) {
  const a = katman(ciz);
  const kenar = katman((x) => { x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffd88a'; x.fillRect(0, 0, N, N); });
  return katman((x) => {
    x.globalAlpha = 0.55; x.drawImage(kenar, 0, -5); x.globalAlpha = 1;
    const ton = katman((y) => {
      y.drawImage(a, 0, 0);
      y.globalCompositeOperation = 'multiply'; y.fillStyle = rgba(renk, g); y.fillRect(0, 0, N, N);
      y.globalCompositeOperation = 'destination-in'; y.drawImage(a, 0, 0);
    });
    x.drawImage(ton, 0, 0);
  });
}

function sahne(ctx, o) {
  const D = o.dag; // [cx, taban, gen, yuk]
  M.gok(ctx, -100, -100, N + 200, N + 200, 'gece', T);
  // dağın arkasında soğuk hale: siluet gökten ayrılsın
  ctx.fillStyle = radyalGrad(ctx, D[0], D[1] - D[3] * 0.55, 60, D[2] * 1.1, [[0, 'rgba(70,92,140,0.75)'], [1, 'rgba(70,92,140,0)']]);
  ctx.fillRect(-100, -100, N + 200, N + 200);
  M.dag(ctx, D[0], D[1], D[2], D[3], { gece: true });
  M.tepe(ctx, D[1] + 20, '#161b28', 34, 51, -100, N + 100);
  o.evler.forEach(([x, y, k], i) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); M.tasEv(ctx, 0, 0, 300, 230, { gece: true, t: T + i, isikli: true, duman: false }); ctx.restore(); });
  ctx.fillStyle = '#1e2433'; ctx.fillRect(-100, D[1] + 110, N + 200, N);
  const r = tohum(61);
  ctx.fillStyle = 'rgba(160,175,205,0.16)';
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(r() * N, D[1] + 150 + r() * 400, 50 + r() * 110, 8 + r() * 10, 0, 0, 7); ctx.fill(); }
  O.gece(ctx, 0.42, '#4a5a8a');
}

function isikVeKar(ctx, o) {
  const D = o.dag, lx = D[0] + D[2] * 0.05, ly = D[1] - D[3] * 0.93;
  // ışığın dağ yamacına vuran sıcaklığı
  isik(ctx, lx, ly + 90, 430, '#ffb35a', 0.2, 'screen');
  isik(ctx, lx, ly, 240, '#ffc23a', 0.38, 'screen');
  M.fenerIsigi(ctx, lx, ly, o.isikGuc || 1.5, 0.4);
  M.kar(ctx, 0, 0, N, N, 4.2, 55, 70, 7, 1.8); // küçük boyutta gürültü olmasın: az ama iri
  M.kar(ctx, 0, 0, N, N, 2.1, 40, 70, 19, 1.0);
}

function vinyet(ctx) {
  ctx.fillStyle = radyalGrad(ctx, N / 2, N * 0.46, N * 0.3, N * 0.75, [[0, 'rgba(8,10,20,0)'], [1, 'rgba(8,10,20,0.55)']]);
  ctx.fillRect(0, 0, N, N);
}

const VARYANT = {
  // A — Baran arkadan, dağdaki ışığa bakıyor
  baran: (ctx) => {
    const o = { dag: [530, 800, 600, 600], evler: [[70, 905, 0.62], [820, 915, 0.58]], isikGuc: 1.7 };
    sahne(ctx, o);
    const b = tonluKisi((x) => O.kisi(x, 'BARAN', 540, 755, 1.0, { t: T, yon: 'arka', ruzgar: 0.75, kolL: 'yan', kolR: 'yan' }), 0.28, '#5a6a98');
    ctx.drawImage(b, 0, 0);
    isik(ctx, 540, 660, 280, '#ffcf7a', 0.1, 'screen');
    isikVeKar(ctx, o);
    vinyet(ctx);
  },
  // B — Elif ve Baran yan yana, dağa bakıyor (dizinin ana görseli)
  ikisi: (ctx) => {
    const o = { dag: [530, 760, 620, 580], evler: [[70, 880, 0.6], [830, 890, 0.56]], isikGuc: 1.6 };
    sahne(ctx, o);
    const b = tonluKisi((x) => {
      O.kisi(x, 'ELIF', 420, 640, 0.7, { t: T, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: 0.35 });
      O.kisi(x, 'BARAN', 665, 775, 0.68, { t: T, yon: 'arka', kolL: 'yan', kolR: 'yan', ruzgar: 0.7 });
    }, 0.3, '#5a6a98');
    ctx.drawImage(b, 0, 0);
    isik(ctx, 540, 560, 360, '#ffcf7a', 0.09, 'screen');
    isikVeKar(ctx, o);
    vinyet(ctx);
  },
};

const cikti = process.argv[2] || path.join(__dirname, '..', 'cikti', 'profil');
fs.mkdirSync(cikti, { recursive: true });
for (const [ad, ciz] of Object.entries(VARYANT)) {
  const c = C.createCanvas(N, N), ctx = c.getContext('2d');
  ciz(ctx);
  const dosya = path.join(cikti, `profil_${ad}.png`);
  fs.writeFileSync(dosya, c.toBuffer('image/png'));
  console.log(dosya);
}
