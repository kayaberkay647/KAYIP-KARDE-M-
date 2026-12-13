// BÜLBÜL — çekimler, son işlem, altyazı, kare çizimi (cizgi.js'ten sonra yüklenir)
// Referans üslup: soluk sıcak renkler, sabit kamera, her cümlede bir kesme, çok az ikon; başlık/logo/abone yok.
/* global ZAMAN */
const CK = {};
const SB = 0.95, MY = 1330;   // ölçek, masa üstü hizası
const sk = (ad) => SB * KAR[ad].boy;
const anne = (o = {}) => kisi('ANNE', { s: SB, agiz: ag('ANNE'), ...o });
const komsu = (o = {}) => kisi('KOMSU', { s: SB, agiz: ag('KOMSU'), ...o });
const koca = (o = {}) => kisi('KOCA', { s: SB, agiz: ag('KOCA'), ...o });
const hedef = (px, py, s, wx, wy, otur = 0) => ({ h: [(wx - px) / s, (wy - py) / s - otur * 140] });
const anlat = (k = 1) => [0.62 + Math.sin(T * 4.1) * 0.14 * k, 1.35 + Math.sin(T * 2.7) * 0.14 * k];
const sallan = (k = 1) => [[0.12 + Math.sin(T * 9) * 0.25 * k, 0.15], [0.12 - Math.sin(T * 9) * 0.25 * k, 0.15]];
const KOL = { yan: [0.12, 0.08], gogus: [{ h: [-60, -520] }, { h: [60, -520] }] };
// masada oturan: elin masa üstündeki dünya noktasına uzanması
const masaEl = (ad, px, wx) => hedef(px, 1640, sk(ad), wx, MY - 14, 1);
// kuşun öttüğü anlar (araclar/mix.py OTUS ile aynı; her ötüş 0.76 sn)
const OTUS = [16.62, 18.85, 20.05, 21.12];
const otuyor = () => OTUS.some((a) => T >= a && T < a + 0.76);

// ---------- yardımcı çizimler ----------
function anahtar(dizi, t) {   // [[t, v], ...] arasında yumuşak geçiş
  if (t <= dizi[0][0]) return dizi[0][1];
  for (let i = 1; i < dizi.length; i++) if (t < dizi[i][0]) { const [a, va] = dizi[i - 1], [b, vb] = dizi[i]; return lerp(va, vb, yum((t - a) / (b - a))); }
  return dizi[dizi.length - 1][1];
}
// bülbül (yandan). x,y = ayak; o.ot: gaga açıklığı 0..1, o.uc: uçuyor, o.yon: 1 sağa / -1 sola bakar
function kus(x, y, s = 1, o = {}) {
  const ot = o.ot || 0, uc = o.uc || 0;
  q.save(); q.translate(x, y); q.scale(s * (o.yon || 1), s);
  if (!uc) { cizgi([-8, -24, -12, 0], 5); cizgi([12, -24, 10, 0], 5); cizgi([-20, 0, -2, 0], 5); cizgi([0, 0, 18, 0], 5); }
  q.save(); q.translate(-30, -52); q.rotate(-0.25 + (uc ? Math.sin(T * 30) * 0.15 : Math.sin(T * 3) * 0.05));
  sekil(() => { q.moveTo(0, -10); q.lineTo(-86, -26); q.lineTo(-90, 4); q.lineTo(0, 12); q.closePath(); }, '#6e5034', 6); q.restore();
  const govde = el(0, -56, 58, 38, -0.12);
  sekil(govde, '#94704a', 7);
  q.save(); q.beginPath(); govde(); q.clip(); q.fillStyle = '#dcc7a2'; q.beginPath(); q.ellipse(22, -36, 44, 26, -0.3, 0, TAU); q.fill(); q.restore();
  q.beginPath(); govde(); q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke();
  // kanat
  q.save(); q.translate(-6, -62);
  if (uc) { q.rotate(-0.9 + Math.sin(T * 34) * 0.9); sekil(el(-14, -30, 24, 46, 0.2), '#7a5a3c', 6); }
  else { q.rotate(0.12 + ot * 0.25 * Math.sin(T * 18)); sekil(el(-16, 0, 42, 22, 0.08), '#7a5a3c', 6); cizgi([-40, 4, -6, 4], 4, 'rgba(0,0,0,0.25)'); }
  q.restore();
  // baş (öterken yukarı kalkar)
  q.save(); q.translate(40, -84); q.rotate(-ot * 0.35);
  // gaga
  const ac = ot * 0.42;
  q.save(); q.translate(26, -2); q.rotate(-ac); sekil(() => { q.moveTo(0, -7); q.lineTo(30, 1); q.lineTo(0, 4); q.closePath(); }, '#d9a441', 5); q.restore();
  q.save(); q.translate(26, 2); q.rotate(ac); sekil(() => { q.moveTo(0, -3); q.lineTo(26, 2); q.lineTo(0, 7); q.closePath(); }, '#c48f30', 5); q.restore();
  sekil(el(0, 0, 30, 28), '#94704a', 7);
  q.fillStyle = CIZ; q.beginPath(); q.arc(12, -6, 6, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(14, -8, 2, 0, TAU); q.fill();
  q.fillStyle = '#efe4cc'; q.beginPath(); q.arc(12, -6, 10, 0.1 * PI, 0.9 * PI); q.lineWidth = 3; q.strokeStyle = '#efe4cc'; q.stroke();
  q.restore();
  q.restore();
}
// kuşun gagasından yükselen notalar (k = görünürlük)
function notalar(x, y, k, faz = 0) {
  if (k <= 0) return;
  for (let i = 0; i < 3; i++) {
    const v = (T * 0.9 + faz + i / 3) % 1;
    q.globalAlpha = Math.min(1, (1 - v) * 2.2) * k;
    nota(x + v * 120 + Math.sin(v * 7 + i) * 16, y - v * 200, 0.7 + i * 0.08);
  }
  q.globalAlpha = 1;
}
// soluk mutfak (referans: krem duvar, beyaz fayans, turuncu ahşap dolaplar, kırmızı çaydanlık, bej yer karosu)
function mutfak2() {
  q.fillStyle = '#e9dcc0'; q.fillRect(-1200, -800, 3480, 2400);
  // fayans bandı
  q.fillStyle = '#f2ece0'; q.fillRect(-1200, 560, 3480, 560); q.strokeStyle = 'rgba(160,140,110,0.45)'; q.lineWidth = 4;
  for (let y = 560; y < 1120; y += 70) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); for (let x = -1200 + ((y - 560) / 70 % 2) * 50; x < 2280; x += 100) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 70); q.stroke(); } }
  // pencere (gündüz, soluk)
  sekil(rr(-40, 150, 300, 400, 6), '#f4ede0');
  q.fillStyle = '#b9cdd2'; q.fillRect(-20, 170, 260, 360); q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.moveTo(40, 170); q.lineTo(120, 170); q.lineTo(20, 530); q.lineTo(-20, 530); q.fill();
  cizgi([110, 170, 110, 530], 10, '#f4ede0'); cizgi([-20, 350, 240, 350], 10, '#f4ede0'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(-20, 170, 260, 360);
  // üst dolaplar
  for (let x = 300; x < 1500; x += 250) { sekil(rr(x, 130, 240, 410, 6), '#c48a4e'); q.strokeStyle = 'rgba(80,40,10,0.35)'; q.lineWidth = 4; q.strokeRect(x + 22, 152, 196, 366); sekil(el(x + ((x / 250) % 2 ? 210 : 30), 500, 10, 10), '#6a4220', 4); }
  sekil(rr(280, 540, 1400, 26, 4), '#b07a42', 6);
  // sarkıt lamba
  cizgi([560, -800, 560, 250], 6); sekil(() => { q.moveTo(470, 330); q.lineTo(650, 330); q.lineTo(600, 250); q.lineTo(520, 250); q.closePath(); }, '#d8b25a'); q.fillStyle = 'rgba(255,240,190,0.5)'; q.beginPath(); q.ellipse(560, 334, 80, 10, 0, 0, TAU); q.fill();
  // tezgâh + alt dolaplar
  for (let x = -760; x < 1600; x += 250) { sekil(rr(x + 6, 1140, 238, 380, 6), '#c48a4e'); sekil(rr(x + 30, 1166, 190, 16, 8), '#9e6a36', 4); }
  sekil(rr(-800, 1104, 2420, 40, 6), '#e4d8c2');
  // kırmızı çaydanlık
  q.save(); q.translate(930, 1104);
  sekil(() => { q.moveTo(-60, 0); q.quadraticCurveTo(-74, -86, -36, -104); q.lineTo(36, -104); q.quadraticCurveTo(74, -86, 60, 0); q.closePath(); }, '#b8433a');
  sekil(rr(-30, -122, 60, 20, 8), '#b8433a', 6); sekil(el(0, -128, 10, 8), CIZ, 0);
  q.beginPath(); q.arc(0, -112, 46, 1.15 * PI, 1.85 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  cizgi([62, -40, 96, -78], 16); cizgi([62, -40, 96, -78], 7, '#b8433a');
  q.fillStyle = 'rgba(255,255,255,0.25)'; q.fillRect(-46, -90, 12, 70);
  q.restore();
  // kavanozlar
  for (const [x, h, c] of [[150, 96, '#d9c9a2'], [216, 76, '#cdb98e']]) { sekil(rr(x - 28, 1104 - h, 56, h, 10), c, 6); sekil(rr(x - 30, 1104 - h - 14, 60, 18, 6), '#9e6a36', 5); }
  // yer karosu
  q.fillStyle = '#d6bd8f'; q.fillRect(-1200, 1520, 3480, 1300); cizgi([-1200, 1520, 2300, 1520], 8);
  q.strokeStyle = 'rgba(120,90,50,0.3)'; q.lineWidth = 4;
  for (let y = 1600; y < 2800; y += 110) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  for (let i = -16; i <= 16; i++) { q.beginPath(); q.moveTo(540 + i * 150, 1520); q.lineTo(540 + i * 260, 2800); q.stroke(); }
}
// beyaz, kırmızı noktalı örtülü masa (karakterlerin önüne çizilir)
function masaOrtu(x0, x1, y = MY) {
  ustte(() => {
    q.fillStyle = 'rgba(60,35,15,0.25)'; q.beginPath(); q.ellipse((x0 + x1) / 2, 1636, (x1 - x0) / 2 + 30, 22, 0, 0, TAU); q.fill();
    for (const lx of [x0 + 40, x1 - 70]) sekil(rr(lx, y + 200, 30, 1640 - y - 196, 6), '#9e6a36');
    sekil(rr(x0 - 10, y - 22, x1 - x0 + 20, 30, 8), '#fbf8f1', 7);
    const ortu = () => { q.moveTo(x0 - 10, y); q.lineTo(x1 + 10, y); q.lineTo(x1 + 18, y + 226); q.lineTo(x0 - 18, y + 226); q.closePath(); };
    sekil(ortu, '#f6f1e6', 8);
    q.save(); q.beginPath(); ortu(); q.clip(); q.fillStyle = 'rgba(120,90,60,0.08)'; for (let x = x0 + 90; x < x1; x += 180) q.fillRect(x, y, 14, 240); q.restore();
    q.fillStyle = '#c8392f'; for (let x = x0 + 26; x < x1; x += 56) { q.beginPath(); q.arc(x, y + 60, 9, 0, TAU); q.fill(); }
    cizgi([x0 - 14, y + 196, x1 + 14, y + 196], 4, 'rgba(200,57,47,0.55)');
    q.fillStyle = 'rgba(0,0,0,0.06)'; q.fillRect(x0 - 12, y + 6, x1 - x0 + 24, 14);
  });
}
function bardak(x, y = MY - 8, s = 1.05) { ustte(() => caybardak(x, y, s)); }
function tabak(x, y = MY - 8) { ustte(() => { sekil(el(x, y, 74, 16), '#f4efe6', 6); q.fillStyle = '#b07a42'; for (const [dx, dy] of [[-30, -10], [-6, -14], [18, -10], [38, -6], [-16, -4], [6, -2]]) { q.beginPath(); q.ellipse(x + dx, y + dy, 13, 8, 0.3, 0, TAU); q.fill(); q.lineWidth = 3; q.strokeStyle = CIZ; q.stroke(); } }); }
// komşunun salonu: baklava desenli duvar kâğıdı, pencere, yeşil kanepe, siyah kurdeleli fotoğraf
function komsuSalon(o = {}) {
  q.fillStyle = '#d2b48a'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(150,110,60,0.22)';
  for (let y = -760; y < 1500; y += 120) for (let x = -1200 + ((y + 760) / 120 % 2) * 60; x < 2300; x += 120) { q.beginPath(); q.moveTo(x, y - 34); q.lineTo(x + 22, y); q.lineTo(x, y + 34); q.lineTo(x - 22, y); q.closePath(); q.fill(); }
  // süpürgelik + parke
  q.fillStyle = '#b98a58'; q.fillRect(-1200, 1500, 3480, 1300);
  q.strokeStyle = 'rgba(90,55,25,0.3)'; q.lineWidth = 4; for (let y = 1580; y < 2800; y += 80) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); for (let x = -1200 + ((y / 80) % 3) * 90; x < 2300; x += 270) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 80); q.stroke(); } }
  sekil(rr(-1220, 1470, 3520, 40, 0), '#8a5e36', 7);
  // pencere
  const wx = o.wx ?? 120, ww = 380, wy = 400, wh = 480;
  sekil(rr(wx - 26, wy - 26, ww + 52, wh + 52, 8), '#efe6d4');
  q.save(); q.beginPath(); q.rect(wx, wy, ww, wh); q.clip();
  const g = q.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#a9c3c8'); g.addColorStop(1, '#d9dcc8'); q.fillStyle = g; q.fillRect(wx, wy, ww, wh);
  q.fillStyle = '#8fa688'; q.beginPath(); q.ellipse(wx + ww * 0.8, wy + wh * 0.25, 150, 110, 0, 0, TAU); q.fill();
  cizgi([wx + ww + 20, wy + 120, wx + ww * 0.55, wy + 210], 14, '#6e5236');
  q.fillStyle = '#a6745a'; q.fillRect(wx, wy + wh - 70, ww, 70);   // karşı çatı
  sekil(rr(wx - 10, wy + wh - 16, ww + 20, 26, 4), '#cfc4b0', 6);   // dış pervaz
  if (o.disari) o.disari(wx, wy, ww, wh);
  q.fillStyle = 'rgba(255,255,255,0.22)'; q.beginPath(); q.moveTo(wx + 40, wy); q.lineTo(wx + 120, wy); q.lineTo(wx + 10, wy + wh); q.lineTo(wx - 70, wy + wh); q.fill();
  q.restore();
  cizgi([wx, wy + 150, wx + ww, wy + 150], 12, '#efe6d4');
  q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(wx, wy, ww, wh); cizgi([wx, wy + 150, wx + ww, wy + 150], 6);
  sekil(rr(wx - 50, wy + wh + 10, ww + 100, 34, 6), '#efe6d4');   // iç denizlik
  // perdeler (soluk kırmızı)
  sekil(rr(wx - 120, wy - 90, ww + 240, 26, 10), '#8a5e36', 6);
  for (const [px, d] of [[wx - 110, 1], [wx + ww + 20, -1]]) { sekil(() => { q.moveTo(px, wy - 66); q.lineTo(px + 90, wy - 66); q.quadraticCurveTo(px + 90 + d * 30, wy + 300, px + 90 - (d < 0 ? 0 : 10), wy + wh + 150); q.lineTo(px - (d > 0 ? 0 : 10), wy + wh + 150); q.closePath(); }, '#a95a4c'); for (let k = 1; k < 3; k++) cizgi([px + k * 30, wy - 60, px + k * 30, wy + wh + 140], 4, 'rgba(0,0,0,0.15)'); }
  // fotoğraf (siyah kurdeleli)
  if (o.foto !== 0) {
    const fx = o.fx ?? 860, fy = 640;
    sekil(rr(fx - 120, fy - 150, 240, 300, 8), '#6e4a2c');
    q.fillStyle = '#e9dcc0'; q.fillRect(fx - 96, fy - 126, 192, 252);
    q.save(); q.beginPath(); q.rect(fx - 96, fy - 126, 192, 252); q.clip(); q.translate(fx, fy + 10); vesikaKoca(); q.restore();
    q.lineWidth = 6; q.strokeStyle = CIZ; q.strokeRect(fx - 96, fy - 126, 192, 252);
    q.save(); q.beginPath(); q.rect(fx - 120, fy - 150, 240, 300); q.clip(); q.translate(fx + 80, fy - 110); q.rotate(PI / 4); sekil(rr(-120, -18, 240, 36, 0), '#1e1a1a', 5); q.restore();
  }
  // kanepe
  if (o.kanepe !== 0) {
    const kx = o.kx ?? 820;
    sekil(rr(kx - 280, 1150, 560, 330, 50), '#7c8a68');
    for (const dx of [-130, 130]) sekil(rr(kx + dx - 120, 1190, 240, 230, 36), '#8a9876', 6);
    for (const dx of [-250, 250]) sekil(rr(kx + dx - 4, 1600, 16, 40, 4), '#5a3a20', 5);
    ustte(() => { sekil(rr(kx - 270, 1450, 540, 150, 30), '#728060', 7); for (const sx of [-1, 1]) sekil(rr(kx + sx * 280 - 50, 1330, 100, 280, 40), '#6e7c5c', 7); });
  }
  // sehpa + saksı
  if (o.saksi !== 0) { const sx = o.sx ?? -120; sekil(rr(sx - 60, 1280, 120, 220, 12), '#9e6a36'); sekil(() => { q.moveTo(sx - 50, 1280); q.lineTo(sx + 50, 1280); q.lineTo(sx + 38, 1200); q.lineTo(sx - 38, 1200); q.closePath(); }, '#b8644a', 6); for (const a of [-0.5, 0, 0.5]) { q.save(); q.translate(sx, 1200); q.rotate(a); sekil(el(0, -70, 22, 70), '#6f8a5a', 5); q.restore(); } }
}
function vesikaKoca() {   // fotoğraftaki koca (göğüs portresi)
  sekil(rr(-90, 60, 180, 140, 50), '#8c6a48', 6);
  sekil(el(0, -10, 62, 70), '#e0a882', 6);
  for (const sx of [-1, 1]) { sekil(() => { q.moveTo(sx * 62, 0); q.quadraticCurveTo(sx * 68, -40, sx * 46, -56); q.lineTo(sx * 40, -44); q.quadraticCurveTo(sx * 54, -28, sx * 52, 4); q.closePath(); }, '#8a8078', 4); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 22, -12, 6, 0, TAU); q.fill(); sekil(el(sx * 14, 22, 18, 8, sx * 0.3), '#4a3a30', 4); }
  q.beginPath(); q.arc(0, 30, 14, 0.2 * PI, 0.8 * PI); q.lineWidth = 4; q.strokeStyle = CIZ; q.stroke();
}
// çamaşır sepeti (önde)
function sepet(x, y = 1700) {
  ustte(() => {
    for (const [dx, dy, c] of [[-50, -200, '#c9a7a0'], [30, -206, '#9fb3bf'], [-4, -186, '#e6dccb']]) sekil(el(x + dx, y + dy, 70, 30, 0.1), c, 6);
    sekil(() => { q.moveTo(x - 140, y - 190); q.lineTo(x + 140, y - 190); q.lineTo(x + 116, y); q.lineTo(x - 116, y); q.closePath(); }, '#c8a46a', 8);
    q.strokeStyle = 'rgba(90,60,20,0.35)'; q.lineWidth = 5; for (let k = 1; k < 4; k++) { q.beginPath(); q.moveTo(x - 140 + k * 6, y - 190 + k * 46); q.lineTo(x + 140 - k * 6, y - 190 + k * 46); q.stroke(); }
    sekil(rr(x - 150, y - 204, 300, 24, 10), '#b48e56', 6);
  });
}
const havlu = (renk) => (sag) => { q.save(); q.translate(0, 10); q.rotate(Math.sin(T * 3) * 0.06); sekil(rr(-56, -10, 112, 150, 10), renk, 6); cizgi([-46, 110, 46, 110], 5, 'rgba(255,255,255,0.5)'); q.restore(); };
// eğilip doğrulma: [eğilme başı, eğik, doğrulma başı, dik] çiftleri
const egil = (dizi) => anahtar(dizi, T);
// çamaşır toplayan komşu (eğildikçe eller sepete, doğruldukça havlu göğüs hizasında)
function camasirci(x, ot, o = {}) {
  const s = sk('KOMSU'), elY = lerp(1640 - 560 * s, 1500, ot);
  komsu({ x, y: 1640, otur: ot, agiz: 0, ifade: o.ifade || 'normal', bak: [o.bakX ?? 0, lerp(0, 0.9, ot)], basEgim: o.basEgim || 0,
    kolR: hedef(x, 1640, s, x - 70, elY, ot), kolL: hedef(x, 1640, s, x + 70, elY, ot), elL: ot < 0.5 ? havlu('#c9a7a0') : null });
  sepet(x, 1760);
}

// ---------- çekimler ----------
// 1 — "Bizim komşunun kocası öldü."
CK.giris = (s) => {
  komsuSalon({ kanepe: 0, wx: -200, fx: 760 }); kam([600, 1120, 1.0], [620, 1100, 1.04], s.p);
  const to = kz('öldü');
  komsu({ x: 420, y: 1660, agiz: 0, ifade: 'uzgun', bak: [0.8, -0.5], basEgim: 0.05, kolR: KOL.gogus[0], kolL: KOL.gogus[1], gozyasi: T > to ? 1 : 0 });
};
// 2 — "Geçen komşu anama gelmiş diyormuş ki"
CK.geldi = (s) => {
  mutfak2(); kam([540, 1150, 0.88], [540, 1150, 0.9], s.p);
  const g = yum((T - s.c.a) / 1.1), yur = T < s.c.a + 1.1, kx = lerp(960, 770, g);
  anne({ x: 320, ifade: 'mutlu', agiz: 0, bak: [T > s.c.a + 0.5 ? 1 : 0, 0], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  komsu({ x: kx, agiz: 0, yuru: yur ? T * 9 : null, ifade: 'normal', bak: [-1, 0], kolR: yur ? sallan()[0] : (T > kz('diyormuş') ? [0.9, 1.3] : KOL.yan), kolL: yur ? sallan()[1] : KOL.yan });
};
// 3 — "Abla, reenkarnasyon var herhalde." diyormuş.
CK.reenk = (s) => {
  mutfak2(); kam([540, 1200, 1.2], [540, 1196, 1.23], s.p);
  const tr = kz('reenkarnasyon');
  anne({ x: 320, otur: 1, ifade: T > tr + 0.6 ? 'supheli' : 'normal', bak: [1, 0], kolR: masaEl('ANNE', 320, 300), kolL: masaEl('ANNE', 320, 380) });
  komsu({ x: 760, otur: 1, ifade: 'normal', bak: [-1, 0], kolR: ag('KOMSU') > 0.05 || T < 5.4 ? anlat() : masaEl('KOMSU', 760, 700), kolL: masaEl('KOMSU', 760, 820) });
  masaOrtu(110, 970); bardak(340); bardak(800); tabak(560);
};
// 4 — "Nereden çıkardın kızım bunu?" demiş.
CK.nereden = (s) => {
  mutfak2(); kam([330, 1185, 1.74], [330, 1180, 1.78], s.p);
  const tb = kz('bunu');
  anne({ x: 320, otur: 1, ifade: 'supheli', bak: [1, 0], kolR: masaEl('ANNE', 320, 300), kolL: ag('ANNE') > 0.05 ? anlat(0.8) : masaEl('ANNE', 320, 390), ikon: T > tb ? [['?', tb]] : null });
  masaOrtu(-200, 760); bardak(330);
};
// 5 — "Abla," demiş, "bizimki," demiş, "ölmeden önce sürekli bana
CK.abla = (s) => {
  mutfak2(); kam([760, 1185, 1.74], [760, 1180, 1.78], s.p);
  komsu({ x: 760, otur: 1, ifade: T > kz('bizimki') ? 'uzgun' : 'normal', bak: [-0.8, 0], kolR: ag('KOMSU') > 0.05 ? anlat() : masaEl('KOMSU', 760, 720), kolL: masaEl('KOMSU', 760, 820) });
  masaOrtu(330, 1300); bardak(780);
};
// 6 — 'O g*te bülbül öte.' diyordu.  (geçmiş: koca kanepede, komşu çamaşır topluyor)
CK.gecmis = (s) => {
  komsuSalon({ foto: 0, wx: -360 }); kam([560, 1150, 0.96], [570, 1140, 0.99], s.p);
  const ot = egil([[12.25, 0], [12.4, 0], [12.75, 1], [13.15, 1], [13.5, 0], [13.85, 0], [14.2, 1], [14.6, 1]]);
  camasirci(330, ot, { ifade: 'normal', bakX: 0.3 });
  koca({ x: 820, otur: 1, ifade: 'mutlu', bak: [-1, 0.3], kolR: T < 13.3 ? [0.9 + Math.sin(T * 5) * 0.12, 1.3] : [0.35, 0.9], kolL: [0.35, 0.9] });
  POST.sepya = 1;
};
// 7 — "Öldüğünden beri camın önüne bir bülbül geliyor."
CK.bulbul = (s) => {
  const ti = 15.7, tk = 16.35, g = kis((T - ti) / (tk - ti));
  komsuSalon({ kanepe: 0, wx: 100, fx: 1240, disari: (wx, wy, ww, wh) => {
    if (T < ti) return;
    const bx = lerp(wx - 60, wx + 250, cik(g)), by = lerp(wy + 120, wy + wh - 16, yum(g)) - Math.sin(g * PI) * 40;
    kus(bx, by, 0.95, { uc: g < 1, yon: 1, ot: otuyor() ? 0.5 + 0.5 * Math.abs(Math.sin(T * 10)) : 0 });
    notalar(bx + 70, by - 110, otuyor() ? 1 : 0);
  } });
  kam([540, 1110, 1.0], [540, 1100, 1.03], s.p);
  komsu({ x: 760, y: 1660, agiz: 0, ifade: T > tk ? 'sasir' : 'uzgun', bak: T > tk - 0.3 ? [-1, -0.4] : [0, 0.2], kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
};
// 8 — "Eğilip doğruldukça bülbül bir güzel ötüyor ki abla."
CK.egilip = (s) => {
  const ot = egil([[18.45, 0], [18.62, 0], [18.98, 1], [19.12, 1], [19.5, 0], [19.82, 0], [20.15, 1], [20.4, 1], [20.75, 0], [20.92, 0], [21.25, 1], [21.45, 1], [21.72, 0]]);
  const kusY = 400 + 480 - 16;
  komsuSalon({ kanepe: 0, wx: 100, fx: 1240, disari: (wx) => {
    const sar = otuyor() ? 1 : 0;
    kus(wx + 250, kusY, 0.95, { yon: 1, ot: sar * (0.5 + 0.5 * Math.abs(Math.sin(T * 10))) });
    notalar(wx + 320, kusY - 110, sar, 0.3);
  } });
  kam([560, 1120, 1.0], [560, 1115, 1.02], s.p);
  camasirci(720, ot, { ifade: ot > 0.5 ? 'mahcup' : 'normal', bakX: -0.5 });
};
// 9 — diyormuş.  (anne şaşkın)
CK.son = (s) => {
  mutfak2(); kam([330, 1185, 1.74], [330, 1176, 1.8], s.p);
  anne({ x: 320, otur: 1, agiz: 0, ifade: 'sasir', ter: 1, bak: [0, 0], kolR: masaEl('ANNE', 320, 300), kolL: masaEl('ANNE', 320, 380) });
  masaOrtu(-200, 760); bardak(330);
};

// ---------- son işlem ----------
let DOKU = null, OFF = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.55 ? 20 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  // rengi soldur
  q.globalCompositeOperation = 'saturation'; q.fillStyle = 'rgba(128,128,128,0.3)'; q.fillRect(0, 0, W, H);
  if (POST.sepya) { q.globalCompositeOperation = 'color'; q.fillStyle = 'rgba(150,110,60,0.78)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'screen'; q.fillStyle = 'rgba(70,50,30,0.25)'; q.fillRect(0, 0, W, H); }
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,196,130,0.24)'; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'source-over';
  // çapraz ışık huzmesi
  const g = q.createLinearGradient(1080, 0, 300, 1400); g.addColorStop(0, 'rgba(255,246,220,0.16)'); g.addColorStop(1, 'rgba(255,246,220,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(620, -20); q.lineTo(1100, -20); q.lineTo(1100, 260); q.lineTo(420, 1700); q.lineTo(60, 1700); q.closePath(); q.fill();
  const vg = q.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(40,22,8,0)'); vg.addColorStop(1, `rgba(40,22,8,${POST.sepya ? 0.5 : 0.36})`); q.fillStyle = vg; q.fillRect(0, 0, W, H);
  q.globalAlpha = 0.7; q.drawImage(DOKU, (T * 977 % 7) * 6 - 20, (T * 613 % 5) * 6 - 14, W + 40, H + 30); q.globalAlpha = 1;
}
function satirla(m) {
  if (m.length <= 15) return [m];
  const w = m.split(' '); if (w.length === 1) return [m];
  let best = 1, bd = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best), w.slice(best)].map((x) => x.join(' '));
}
function altyazi(t) {
  const g = ZAMAN.grup.find((x) => t >= x.a - 0.03 && t < x.son); if (!g) return;
  const kelimeler = g.m.map((k, i) => ({ k, s: g.sari[i] }));
  const sl = satirla(g.m.join(' ')); let i0 = 0;
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.translate(W / 2, 1420);
  q.font = '900 64px Nunito'; q.textBaseline = 'middle'; q.lineJoin = 'round';
  const lh = 76, y0 = -(sl.length - 1) * lh / 2;
  sl.forEach((sat, li) => {
    const ks = kelimeler.slice(i0, i0 + sat.split(' ').length); i0 += ks.length;
    const bosluk = q.measureText(' ').width, gen = ks.reduce((a, k) => a + q.measureText(k.k).width, 0) + bosluk * (ks.length - 1);
    let x = -gen / 2; const y = y0 + li * lh;
    for (const k of ks) { q.textAlign = 'left'; q.lineWidth = 13; q.strokeStyle = '#24160e'; q.strokeText(k.k, x, y); q.fillStyle = k.s ? '#f2c641' : '#fbf7ee'; q.fillText(k.k, x, y); x += q.measureText(k.k).width + bosluk; }
  });
  q.restore();
}
function ciz(t) {
  if (!DOKU) dokuKur();
  T = t; POST = {}; KISILER.length = 0;
  const c = ZAMAN.cekim.find((x) => t >= x.a && t < x.b) || ZAMAN.cekim[ZAMAN.cekim.length - 1];
  S = { t, u: t - c.a, d: c.b - c.a, c }; S.p = kis(S.u / S.d);
  q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const asil = CK[c.ad];
  KAM = [540, 960, 1];
  kamOnce(asil, S);
  kamUygula();
  asil(S);
  kamUygula(); kisileriCiz();
  for (const f of UST) { kamUygula(); q.save(); f(); q.restore(); } UST.length = 0;
  sonIslem();
  altyazi(t);
  return cv.toDataURL('image/jpeg', 0.92);
}
function kamOnce(f, s) {
  const gercek = q; const sahte = new Proxy({}, { get: (o, k) => (k in gercek && typeof gercek[k] === 'function') ? () => (k === 'measureText' ? { width: 10 } : k.startsWith('create') ? { addColorStop() {} } : undefined) : undefined, set: () => true });
  const yedekQ = q; q = sahte; const yedekPost = { ...POST };
  try { f(s); } finally { q = yedekQ; KISILER.length = 0; UST.length = 0; POST = yedekPost; }
}
window.ciz = ciz;
