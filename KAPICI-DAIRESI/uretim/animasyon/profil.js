// KAPICI DAİRESİ — sayfa profil resmi (1080×1080, daire kırpmaya uygun)
// Kullanım: node profil.js [cikti klasörü]
const fs = require('fs');
const path = require('path');
const C = require('./cekirdek');
const O = require('./ortak');
const Kr = require('./karakter');
const B = require('./b01/ortak1');
const Y = require('./b01/yardim');
C.fontlar();
const { isik, rgba, radyalGrad, dogrusalGrad, egri, sekil, elips, cokgen, uzuv, cizgi, yuvarlakDik, tohum, karis, koyu } = C;

const N = 1080;
const T = 1.3; // sabit an (buhar, alev)

function katman(ciz) { const c = C.createCanvas(N, N), x = c.getContext('2d'); ciz(x); return c; }
// sahanlık arka planı: kapı 9 solda, dünya → tuval ölçeği
function sahanlikArka(ctx, o = {}) {
  ctx.save(); ctx.scale(0.95, 0.95); ctx.translate(-165, -380);
  B.sahanlik(ctx, { t: T, kapiNo: 9, isik: o.isik == null ? 1 : o.isik });
  ctx.restore();
}
// kürek gölgesi (duvarda)
function kurekGolgesi(ctx, x, y, r, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = `rgba(30,16,8,${a})`;
  ctx.fillRect(-11, -20, 22, 420);
  ctx.beginPath(); ctx.moveTo(-80, 400); ctx.lineTo(80, 400); ctx.lineTo(88, 580); ctx.lineTo(0, 610); ctx.lineTo(-88, 580); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// Defne: ekmek poşetini indirdiği elinde tutar
function defne(ctx, o = {}) {
  O.kisi(ctx, 'DEFNE', o.x || 520, o.y || 395, o.s || 1.3, {
    t: 0.4, goz: 1, agiz: 0, nefes: false, bakis: o.bakis || [-0.08, 0.04], egim: -0.03, don: -0.08,
    ifade: o.ifade || { gulus: 0.6, yanak: 0.3, kasKalk: 0.22 }, kolL: 'yan', kolR: [12, -62], zeminGolge: false,
    sonEl: (c, eL, eR) => B.ekmekPoset(c, eR[0] + 2, eR[1] - 8, 0.5, T, { buharA: 0.65 }),
  });
}
let _oc = null;
function karanlikKisi(c, ad, x, basY, sc, o, koyuluk = 0.9) {
  if (!_oc) _oc = C.createCanvas(N, N);
  const oc = _oc.getContext('2d');
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, N, N);
  O.kisi(oc, ad, x, basY, sc, o);
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = sc * (k.olcek || 1);
  const mx = x, my = basY + b.bh * 0.33 * ss, R = b.bw * 0.3 * ss;
  oc.globalCompositeOperation = 'source-atop';
  oc.fillStyle = radyalGrad(oc, mx, my, R * 0.15, R * 1.6, [[0, 'rgba(10,6,5,0.1)'], [1, `rgba(10,6,5,${koyuluk})`]]); oc.fillRect(0, 0, N, N);
  oc.globalCompositeOperation = 'source-over';
  c.drawImage(_oc, 0, 0);
  for (const tr of [-1, 1]) {
    const ex = x + tr * b.bw * 0.205 * ss, ey = basY + b.bh * 0.06 * ss;
    isik(c, ex, ey, 30 * ss, '#ff9a3a', 0.85); c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(ex + 3 * ss, ey - 3 * ss, 3.6 * ss, 0, 7); c.fill();
  }
}
function vinyet(ctx, a = 0.45) {
  ctx.fillStyle = radyalGrad(ctx, N / 2, N * 0.46, N * 0.32, N * 0.75, [[0, 'rgba(10,8,12,0)'], [1, `rgba(10,8,12,${a})`]]);
  ctx.fillRect(0, 0, N, N);
}

const VARYANT = {
  // A — Defne kapı 9'un önünde, elinde sıcak ekmek; yerde "9" yazılı torba, duvarda kürek gölgesi (önerilen)
  defne_kapi: (ctx) => {
    const arka = katman((x) => {
      sahanlikArka(x);
      // aşağıdan, bodrumdan gelen turuncu ışık + duvarda kürek gölgesi
      isik(x, 1060, 1080, 620, '#ff8a2a', 0.45, 'screen');
      kurekGolgesi(x, 900, 120, 0.3, 0.5);
      isik(x, 560, 140, 700, '#ffe1a8', 0.22, 'screen');
    });
    ctx.drawImage(arka, 0, 0);
    ctx.drawImage(katman((x) => { x.filter = 'blur(2.5px)'; x.drawImage(arka, 0, 0); x.filter = 'none'; }), 0, 0);
    B.torba(ctx, 285, 1000, 0.62, { yazi: '9' });
    ctx.fillStyle = radyalGrad(ctx, 560, 520, 80, 520, [[0, 'rgba(255,240,215,0.3)'], [1, 'rgba(255,240,215,0)']]); ctx.fillRect(0, 0, N, N);
    defne(ctx);
    isik(ctx, 980, 980, 380, '#ff9a3a', 0.16, 'screen'); // yüzün sağ altına sıcak dolgu
    vinyet(ctx, 0.32);
  },
  // B — Gece: Defne gülümsüyor; arkasında merdiven karanlığında Rıza Efendi, gözlerinde ateş
  defne_riza: (ctx) => {
    const arka = katman((x) => {
      sahanlikArka(x, { isik: 1 });
      O.gece(x, 0.7, '#2a3a6e'); O.karartma(x, 0.25);
      isik(x, 1080, 1080, 700, '#ff7a2a', 0.38, 'screen');
    });
    ctx.drawImage(arka, 0, 0);
    // Rıza: sağ arkada, karanlıkta, elinde kürek
    B.kurek(ctx, 950, 745, 0.5, Math.PI + 0.14, {});
    karanlikKisi(ctx, 'RIZA', 840, 245, 0.62, { t: 0.4, goz: 1, nefes: false, bakis: [-0.45, 0.2], don: -0.2, ifade: { kas: 0.25 }, kolL: 'yan', kolR: [18, -30], zeminGolge: false }, 0.93);
    isik(ctx, 840, 330, 260, '#ff7a2a', 0.14, 'screen');
    B.torba(ctx, 285, 1000, 0.62, { yazi: '9' });
    defne(ctx, { ifade: { gulus: 0.55, yanak: 0.3, kasKalk: 0.15 } });
    isik(ctx, 520, 260, 520, '#ffd27a', 0.1, 'screen'); // ampul ışığı Defne'nin üstüne
    vinyet(ctx, 0.5);
  },
  // C — Logo: yeşil bodrum kapısında emaye "KAPICI DAİRESİ" levhası, kapı altından turuncu ışık
  levha: (ctx) => {
    ctx.fillStyle = dogrusalGrad(ctx, 0, 0, 0, N, [[0, '#46775a'], [1, '#2f5340']]); ctx.fillRect(0, 0, N, N);
    const r = tohum(7);
    ctx.fillStyle = 'rgba(120,60,20,0.3)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse(r() * N, r() * N, 16 + r() * 20, 26 + r() * 30, r(), 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 8; ctx.strokeRect(90, 70, N - 180, 880);
    ctx.fillStyle = '#24402f'; for (let i = 0; i < 10; i++) for (const yy of [40, 1000]) { ctx.beginPath(); ctx.arc(60 + i * 107, yy, 10, 0, 7); ctx.fill(); }
    // kapı altından sızan ışık
    ctx.fillStyle = '#ffb04a'; ctx.fillRect(0, 1030, N, 50);
    isik(ctx, 540, 1080, 700, '#ff8a2a', 0.55, 'screen');
    // emaye levha
    const x = 140, y = 250, w = 800, h = 470;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill(yuvarlakDik(x + 10, y + 16, w, h, 40));
    ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h, [[0, '#2d4f8e'], [1, '#1b3366']]); ctx.fill(yuvarlakDik(x, y, w, h, 40));
    ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 10; ctx.stroke(yuvarlakDik(x + 20, y + 20, w - 40, h - 40, 26));
    ctx.fillStyle = dogrusalGrad(ctx, 0, y, 0, y + h * 0.5, [[0, 'rgba(255,255,255,0.16)'], [1, 'rgba(255,255,255,0)']]); ctx.fill(yuvarlakDik(x + 26, y + 26, w - 52, h * 0.45, 20));
    for (const [vx, vy] of [[x + 50, y + 50], [x + w - 50, y + 50], [x + 50, y + h - 50], [x + w - 50, y + h - 50]]) { ctx.fillStyle = '#c9c3b4'; ctx.beginPath(); ctx.arc(vx, vy, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#6b6658'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx - 8, vy - 3); ctx.lineTo(vx + 8, vy + 3); ctx.stroke(); }
    // anahtar
    ctx.save(); ctx.translate(540, y + 112); ctx.rotate(-Math.PI / 2); ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-58, 0, 24, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(56, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, 22); ctx.moveTo(52, 0); ctx.lineTo(52, 26); ctx.stroke(); ctx.restore();
    // yazı
    ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 150px Serif2'; ctx.letterSpacing = '8px'; ctx.fillText('KAPICI', 544, y + 268);
    ctx.font = 'bold 74px Serif2'; ctx.letterSpacing = '20px'; ctx.fillText('DAİRESİ', 550, y + 384);
    ctx.letterSpacing = '0px';
    // ışıkta pas ve eskime
    ctx.fillStyle = 'rgba(150,90,40,0.25)'; ctx.beginPath(); ctx.ellipse(x + w - 90, y + h - 70, 40, 18, 0.3, 0, 7); ctx.fill();
    isik(ctx, 540, 900, 520, '#ff9a3a', 0.12, 'screen');
    vinyet(ctx, 0.4);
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
