// KIŞ GELİNCE — sayfa profil resmi (1080×1080, daire kırpmaya uygun)
// Kullanım: node profil.js [cikti klasörü]
const fs = require('fs');
const path = require('path');
const C = require('./cekirdek');
const M = require('./mekan');
const O = require('./ortak');
const Kr = require('./karakter');
C.fontlar();
const { isik, rgba, radyalGrad, dogrusalGrad, egri, sekil, elips, tohum } = C;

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

// ---------- neşeli, renkli (gündüz) ----------
function bulut(ctx, x, y, s, renk = '#ffffff', golge = 'rgba(170,200,235,0.35)') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, egri([[-150, 30], [-130, -20], [-80, -40], [-40, -85], [30, -80], [70, -40], [130, -45], [160, 5], [140, 35]]), renk, { lw: 4, kontur: 'rgba(120,150,190,0.35)',
    golge: (c) => { c.fillStyle = golge; c.fillRect(-160, 12, 330, 40); } });
  ctx.restore();
}
function kartanesi(ctx, x, y, r, renk, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; ctx.strokeStyle = renk; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, r * 0.16);
  for (let k = 0; k < 6; k++) {
    ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.25, -r * 0.78); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.78); ctx.stroke();
  }
  ctx.restore();
}
function gunduzKoy(ctx) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, N, [[0, '#5fb4ec'], [0.5, '#a9dcf6'], [0.78, '#fde7bf'], [1, '#f6c98a']]); ctx.fillRect(0, 0, N, N);
  // Kara Dağ (gündüz, karlı) — arkada, sağda; hava perspektifiyle açılır
  M.dag(ctx, 760, 820, 520, 520);
  ctx.fillStyle = 'rgba(160,205,240,0.25)'; ctx.fillRect(0, 0, N, N);
  // güneş + bulutlar
  isik(ctx, 880, 180, 380, '#fff1b0', 0.6, 'screen');
  sekil(ctx, elips(880, 180, 74, 74), '#ffd23a', { lw: 5, kontur: '#f0a020' });
  bulut(ctx, 200, 190, 0.9); bulut(ctx, 690, 320, 0.6); bulut(ctx, 990, 460, 0.5);
  M.tepe(ctx, 790, '#9cc06a', 40, 33, -100, N + 100);
  const r = tohum(41);
  for (let i = 0; i < 7; i++) M.kavak(ctx, -20 + i * 175 + r() * 50, 860, 210 + r() * 70, ['#f4b42e', '#ef8f2a', '#f6c84a'][i % 3], 0);
  [[30, 905, 0.55], [700, 915, 0.5]].forEach(([x, y, k], i) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); M.tasEv(ctx, 0, 0, 300, 230, { t: i, duman: false }); ctx.restore(); });
  M.tepe(ctx, 900, '#8bb85a', 30, 34, -100, N + 100);
  ctx.fillStyle = '#86b055'; ctx.fillRect(0, 940, N, 200);
}
// ikindi: altın ışık, pembe karlı zirve, zirvede küçük sarı ışık (hikâyeye gönderme)
function ikindiKoy(ctx) {
  ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, N, [[0, '#5d7ccc'], [0.42, '#e6a0b0'], [0.72, '#ffc98a'], [1, '#ffe2aa']]); ctx.fillRect(0, 0, N, N);
  isik(ctx, 170, 720, 520, '#ffd27a', 0.55, 'screen');
  sekil(ctx, elips(170, 730, 70, 70), '#ffd65a', { lw: 4, kontur: '#f2a33a' });
  bulut(ctx, 230, 170, 0.85, '#ffe3e6', 'rgba(230,150,170,0.45)'); bulut(ctx, 980, 250, 0.6, '#ffe3e6', 'rgba(230,150,170,0.45)');
  M.dag(ctx, 760, 820, 520, 520);
  const zx = 760 + 520 * 0.05, zy = 820 - 520 * 0.93;
  isik(ctx, zx, zy + 60, 200, '#ff9fb0', 0.35, 'screen'); // zirvede pembe akşam ışığı
  ctx.fillStyle = 'rgba(255,190,160,0.2)'; ctx.fillRect(0, 0, N, N);
  M.fenerIsigi(ctx, zx, zy, 0.85, 0.4);
  M.tepe(ctx, 790, '#c4aa55', 40, 33, -100, N + 100);
  const r = tohum(41);
  for (let i = 0; i < 7; i++) M.kavak(ctx, -20 + i * 175 + r() * 50, 860, 210 + r() * 70, ['#f4b42e', '#ef8f2a', '#f6c84a'][i % 3], 0);
  [[30, 905, 0.55], [700, 915, 0.5]].forEach(([x, y, k], i) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); M.tasEv(ctx, 0, 0, 300, 230, { t: i, isikli: true, duman: false }); ctx.restore(); });
  M.tepe(ctx, 900, '#b39a4c', 30, 34, -100, N + 100);
  ctx.fillStyle = '#a99050'; ctx.fillRect(0, 940, N, 200);
}

// Elif: kolları aşağıda, yoklama defterini göğsüne bastırmış, sakin gülümseme
const KOL_DEFTER = [-5, -125];
function defter(ctx) {
  ctx.save(); ctx.translate(18, -600); ctx.rotate(-0.1);
  sekil(ctx, C.yuvarlakDik(-74, -112, 156, 224, 8), '#f4efe2', { lw: 5, golge: (c) => { c.strokeStyle = 'rgba(120,100,80,0.45)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(82, -100 + i * 8); c.lineTo(82, 100 - i * 8); c.stroke(); } } });
  sekil(ctx, C.yuvarlakDik(-84, -120, 156, 224, 8), '#3d6b9a', { lw: 5, golge: (c) => { c.fillStyle = '#2c5078'; c.fillRect(-84, -120, 24, 224); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(-56, -120, 10, 224); } });
  sekil(ctx, C.yuvarlakDik(-54, -106, 104, 42, 5), '#f6f1e4', { lw: 3 });
  ctx.fillStyle = '#2b2b2b'; ctx.font = 'bold 17px Sans2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('YOKLAMA', -2, -84);
  ctx.restore();
  // defteri saran kol önde kalsın: kolu (manşetiyle) yeniden çiz
  const b = Kr.TIP.kadin, kn = Kr.kolNoktalari(b, 1, KOL_DEFTER, 0), renk = Kr.K.ELIF.ust.renk;
  C.uzuv(ctx, [kn.S, kn.E, kn.El], b.kolG, renk, b.lw);
  const yx = kn.El[0] - kn.E[0], yy = kn.El[1] - kn.E[1], L = Math.hypot(yx, yy);
  const m = [kn.El[0] - yx / L * b.el * 0.9, kn.El[1] - yy / L * b.el * 0.9];
  C.uzuv(ctx, [[m[0] - yx / L * 6, m[1] - yy / L * 6], m], b.kolG * 1.02, C.koyu(renk, 0.12), b.lw * 0.6);
}
function elifDuran(ctx) {
  O.kisi(ctx, 'ELIF', 530, 455, 1.35, { t: 0.4, goz: 1, agiz: 0, bakis: [-0.05, 0.05], egim: -0.04, ifade: { gulus: 0.75, yanak: 0.35, kasKalk: 0.12 }, kolL: 'yan', kolR: KOL_DEFTER, nefes: false, onEl: (c) => defter(c) });
}
function segUzak(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy);
}
// kar taneleri yüzün ve gövdenin üstüne düşmesin
function karSerp(ctx, seed, n, a0, a1, r0, r1) {
  const r = tohum(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * N, y = r() * N, rr = r0 + r() * (r1 - r0), a = a0 + r() * (a1 - a0), rot = r() * 3;
    if (Math.hypot(x - 530, y - 440) < 260 || (x > 300 && x < 790 && y > 560)) continue;
    kartanesi(ctx, x, y, rr, '#ffffff', a, rot);
  }
}

const VARYANT = {
  // C — Elif yoklama defteriyle, ikindi ışığında köy (önerilen)
  elif_ikindi: (ctx) => {
    const arka = katman(ikindiKoy);
    const bul = katman((x) => { x.filter = 'blur(3px)'; x.drawImage(arka, 0, 0); x.filter = 'none'; });
    ctx.drawImage(arka, 0, 0); ctx.drawImage(bul, 0, 0); // altta keskin kopya: bulanıklığın kenar halesini örter
    ctx.fillStyle = radyalGrad(ctx, 540, 560, 80, 520, [[0, 'rgba(255,240,225,0.35)'], [1, 'rgba(255,240,225,0)']]); ctx.fillRect(0, 0, N, N);
    elifDuran(ctx);
    isik(ctx, 160, 700, 600, '#ffcf8a', 0.12, 'screen'); // güneşten sıcak dolgu
    karSerp(ctx, 88, 26, 0.75, 0.95, 12, 22);
  },
  // D — aynı duruş, güneşli gündüz köy
  elif_gunduz: (ctx) => {
    const arka = katman(gunduzKoy);
    const bul = katman((x) => { x.filter = 'blur(3px)'; x.drawImage(arka, 0, 0); x.filter = 'none'; });
    ctx.drawImage(arka, 0, 0); ctx.drawImage(bul, 0, 0);
    ctx.fillStyle = radyalGrad(ctx, 540, 560, 80, 520, [[0, 'rgba(255,250,235,0.45)'], [1, 'rgba(255,250,235,0)']]); ctx.fillRect(0, 0, N, N);
    elifDuran(ctx);
    karSerp(ctx, 88, 26, 0.75, 0.95, 12, 22);
  },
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
