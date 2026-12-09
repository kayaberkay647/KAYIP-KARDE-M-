// 16 YAŞINDAYDIM — Instagram profil resmi (1080×1080, yuvarlak kırpmaya uygun)
// A: koridorda al duvaklı Zelal (tam boy), arkasında asma kilitli kapı
// B: al duvak sarılmış, üstünde "16" kazılı paslı asma kilit (küçük boyda da okunur)
// Kullanım: node profil.js <çıktı klasörü>
const fs = require('fs');
const path = require('path');
const C = require('./cekirdek');
const A = require('./b01/ortak1');
const { createCanvas, rgba, sekil, yuvarlakDik, elips, egri, tohum, radyalGrad, dogrusalGrad, KONTUR } = C;
C.fontlar();

const OUT = process.argv[2] || '.';
fs.mkdirSync(OUT, { recursive: true });
const S = 1080;
const sahte = { t: 1.3, u: 1.3, d: 4, p: 0.3, goz: () => 1, agiz: () => 0, efektler: [] };

function kaydet(c, ad) {
  fs.writeFileSync(path.join(OUT, ad + '.png'), c.toBuffer('image/png'));
  // yuvarlak önizleme (Instagram'da görüneceği gibi)
  const o = createCanvas(S, S), x = o.getContext('2d');
  x.fillStyle = '#fafafa'; x.fillRect(0, 0, S, S);
  x.save(); x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, 7); x.clip(); x.drawImage(c, 0, 0); x.restore();
  fs.writeFileSync(path.join(OUT, ad + '_yuvarlak.png'), o.toBuffer('image/png'));
}

// ---------- A: koridorda Zelal ----------
function profilA() {
  const tam = createCanvas(C.W, C.H), c = tam.getContext('2d');
  const z = 1.15, cx = 520, cy = 1270;
  c.setTransform(z, 0, 0, z, C.W / 2 - cx * z, C.H / 2 - cy * z);
  const L = A.konakKoridor(c, sahte, { lamba: 1, kapiIsik: 1 });
  A.kisi(c, sahte, 'ZELAL_GELIN', 370, 1650, 0.74, { ifade: { korku: 0.6, kas: -0.6 }, bakis: [0.15, -0.05], don: 0.15, kolL: [-14, -120], kolR: [-14, -120] });
  A.karanlik(c, [...L, [400, 1350, 600, 0.55], [540, 1020, 260, 0.6]], 0.8);
  c.setTransform(1, 0, 0, 1, 0, 0);
  // kenar karartma (yuvarlakta odak ortada kalsın)
  c.fillStyle = radyalGrad(c, C.W / 2, C.H / 2, 330, 640, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]);
  c.fillRect(0, 0, C.W, C.H);
  const k = createCanvas(S, S);
  k.getContext('2d').drawImage(tam, 0, (C.H - S) / 2, S, S, 0, 0, S, S);
  return k;
}

// ---------- B: al duvaklı asma kilit ----------
function profilB() {
  const k = createCanvas(S, S), c = k.getContext('2d');
  // eski ahşap kapı
  c.fillStyle = '#3a281e'; c.fillRect(0, 0, S, S);
  const r = tohum(7);
  for (let i = 0; i < 6; i++) {
    const x = i * 180;
    c.fillStyle = i % 2 ? '#42301f' : '#3c2a1c'; c.fillRect(x, 0, 180, S);
    c.strokeStyle = rgba('#140c08', 0.7); c.lineWidth = 6; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S); c.stroke();
    for (let j = 0; j < 14; j++) { c.strokeStyle = rgba('#20140c', 0.35); c.lineWidth = 2 + r() * 2; c.beginPath(); const gx = x + 20 + r() * 140; c.moveTo(gx, r() * S); c.lineTo(gx + (r() - 0.5) * 8, r() * S); c.stroke(); }
  }
  // demir kuşak + perçinler
  for (const y of [190, 890]) { c.fillStyle = '#1e1a1c'; c.fillRect(0, y - 26, S, 52); c.fillStyle = '#5a5456'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(60 + i * 120, y, 10, 0, 7); c.fill(); } }
  // kilit dili (kapıya çakılı)
  sekil(c, yuvarlakDik(330, 470, 420, 96, 16), '#2e2a2c', { lw: 6 });
  // kilit: kulp
  const kx = 540;
  c.lineCap = 'round';
  c.lineWidth = 64; c.strokeStyle = KONTUR; c.beginPath(); c.arc(kx, 560, 150, Math.PI, 0); c.lineTo(kx + 150, 600); c.moveTo(kx - 150, 560); c.lineTo(kx - 150, 600); c.stroke();
  c.lineWidth = 50; c.strokeStyle = '#8a8486'; c.beginPath(); c.arc(kx, 560, 150, Math.PI, 0); c.lineTo(kx + 150, 600); c.moveTo(kx - 150, 560); c.lineTo(kx - 150, 600); c.stroke();
  c.lineWidth = 12; c.strokeStyle = rgba('#ffffff', 0.25); c.beginPath(); c.arc(kx, 560, 162, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  // al duvak kulptan sarkar (soldan)
  const duvak = egri([[kx - 40, 395], [kx - 160, 420], [kx - 250, 540], [kx - 300, 760], [kx - 330, 980], [kx - 210, 1010], [kx - 190, 820], [kx - 170, 640], [kx - 110, 470], [kx - 10, 420]], true, 0.4);
  sekil(c, duvak, '#b0142a', { lw: 6, golge: (q) => {
    q.strokeStyle = rgba('#5a0a16', 0.6); q.lineWidth = 10;
    for (const [a, b] of [[[kx - 120, 470], [kx - 260, 900]], [[kx - 70, 450], [kx - 200, 880]]]) { q.beginPath(); q.moveTo(...a); q.quadraticCurveTo(a[0] - 80, (a[1] + b[1]) / 2, ...b); q.stroke(); }
    q.fillStyle = rgba('#ff7a8a', 0.18); q.beginPath(); q.ellipse(kx - 210, 600, 40, 160, 0.2, 0, 7); q.fill();
  } });
  c.fillStyle = '#f2c94c'; for (let i = 0; i < 14; i++) { const f = i / 13; c.beginPath(); c.arc(C.lerp(kx - 330, kx - 210, f), C.lerp(985, 1008, f) - Math.sin(f * Math.PI) * 14, 7, 0, 7); c.fill(); }
  for (let i = 0; i < 12; i++) { const f = i / 11; c.beginPath(); c.arc(C.lerp(kx - 40, kx - 160, f) , C.lerp(398, 420, f), 6, 0, 7); c.fill(); }
  // kilit gövdesi
  sekil(c, yuvarlakDik(kx - 230, 560, 460, 380, 48), '#5e5650', { lw: 8, golge: (q) => {
    const rr = tohum(9); q.fillStyle = rgba('#8a4a2a', 0.5);
    for (let i = 0; i < 26; i++) { q.beginPath(); q.arc(kx - 200 + rr() * 400, 590 + rr() * 320, 6 + rr() * 22, 0, 7); q.fill(); }
    q.fillStyle = rgba('#fff', 0.14); q.fillRect(kx - 210, 580, 40, 340);
    q.fillStyle = rgba('#000', 0.22); q.fillRect(kx + 150, 560, 80, 380);
  } });
  // kazınmış "16" (altın)
  c.save(); c.font = 'bold 230px Serif2'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 14; c.strokeStyle = '#3a2a14'; c.strokeText('16', kx, 715);
  c.fillStyle = dogrusalGrad(c, 0, 620, 0, 800, [[0, '#ffe08a'], [0.5, '#e0a83a'], [1, '#a8741e']]); c.fillText('16', kx, 715);
  c.restore();
  // anahtar deliği
  c.fillStyle = '#120c0c'; c.beginPath(); c.arc(kx, 850, 22, 0, 7); c.fill(); c.fillRect(kx - 9, 850, 18, 56);
  // aşağıdan kapı altı ışığı + gaz lambası sıcaklığı, kenarlar karanlık
  c.save(); c.globalCompositeOperation = 'screen';
  c.fillStyle = dogrusalGrad(c, 0, 1040, 0, 1080, [[0, 'rgba(255,170,70,0)'], [1, 'rgba(255,170,70,0.9)']]); c.fillRect(0, 1040, S, 40);
  c.restore();
  C.isik(c, 300, 760, 700, '#ffb050', 0.22, 'screen');
  c.fillStyle = radyalGrad(c, 540, 660, 260, 640, [[0, 'rgba(6,4,10,0)'], [1, 'rgba(6,4,10,0.82)']]); c.fillRect(0, 0, S, S);
  return k;
}

// ---------- ana: başrol Zelal, ortada, tam boy ----------
function profilZelal() {
  const k = createCanvas(S, S), c = k.getContext('2d');
  // koyu, sıcak arka plan: arkasında gaz lambası halesi, hafif taş doku
  c.fillStyle = '#140c0e'; c.fillRect(0, 0, S, S);
  const r = tohum(21);
  for (let y = 0; y < S; y += 64) for (let x = (y / 64) % 2 ? -50 : 0; x < S; x += 110) { c.strokeStyle = rgba('#000', 0.35); c.lineWidth = 3; c.stroke(yuvarlakDik(x + r() * 10, y, 100, 56, 14)); }
  c.fillStyle = radyalGrad(c, 540, 470, 40, 560, [[0, 'rgba(255,170,90,0.55)'], [0.45, 'rgba(150,50,40,0.28)'], [1, 'rgba(20,8,10,0)']]);
  c.fillRect(0, 0, S, S);
  // zemin
  c.fillStyle = dogrusalGrad(c, 0, 960, 0, S, [[0, 'rgba(60,36,24,0)'], [1, 'rgba(60,36,24,0.7)']]); c.fillRect(0, 960, S, 120);
  // Zelal: ortada, baştan ayağa
  A.kisi(c, sahte, 'ZELAL_GELIN', 540, 985, 0.93, { ifade: { korku: 0.45, kas: -0.5 }, bakis: [0, 0], kolL: [-14, -120], kolR: [-14, -120] });
  // yüzüne vuran sıcak ışık + kenarlarda karanlık (yuvarlakta göz ortada kalsın)
  C.isik(c, 540, 330, 340, '#ffc080', 0.16, 'screen');
  c.fillStyle = radyalGrad(c, 540, 540, 380, 600, [[0, 'rgba(6,4,8,0)'], [1, 'rgba(6,4,8,0.75)']]); c.fillRect(0, 0, S, S);
  return k;
}

kaydet(profilZelal(), '16-yasindaydim_profil');
kaydet(profilA(), '16-yasindaydim_profil_A');
kaydet(profilB(), '16-yasindaydim_profil_B');
console.log('yazıldı:', OUT);
