// BUZ — sahneler (referans: mutfak, tam boy)
const CK = {};
const SB = 0.95;
const sk = (ad) => SB * KAR[ad].boy;
const hedef = (px, py, s, wx, wy, otur = 0) => ({ h: [(wx - px) / s, (wy - py) / s - otur * 140] });
const anlat = (k = 1) => [0.62 + Math.sin(T * 4.1) * 0.14 * k, 1.35 + Math.sin(T * 2.7) * 0.14 * k];
const KOL = { yan: [0.12, 0.08], kucak: [0.35, 0.9], gogus: [{ h: [-60, -520] }, { h: [60, -520] }], dua: [{ h: [-24, -600] }, { h: [24, -600] }], bel: [{ h: [-205, -410] }, { h: [205, -410] }], masa: [{ h: [-110, -330] }, { h: [110, -330] }], ac: [{ h: [-215, -560] }, { h: [215, -560] }] };
function anahtar(dizi, t) {
  if (t <= dizi[0][0]) return dizi[0][1];
  for (let i = 1; i < dizi.length; i++) if (t < dizi[i][0]) { const [a, va] = dizi[i - 1], [b, vb] = dizi[i]; return lerp(va, vb, yum((t - a) / (b - a))); }
  return dizi[dizi.length - 1][1];
}
// yayın odası: duvar, raf, çerçeve, oyuncu koltuğu; önde masa (karakterin önüne çizilir)
function yayinOda(o = {}) {
  const cx = o.cx ?? 540;
  q.fillStyle = o.duvar || '#a8877c'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(0,0,0,0.05)'; for (let x = -1200; x < 2300; x += 180) q.fillRect(x, -800, 90, 2400);
  // raf
  const rx = o.rafX ?? -60;
  for (const ry of [560, 840]) { sekil(rr(rx, ry, 360, 26, 6), '#5a4038', 6); }
  sekil(rr(rx + 30, 450, 60, 110, 8), '#c8a060', 5); sekil(rr(rx + 100, 470, 46, 90, 8), '#6a7f9a', 5); sekil(rr(rx + 150, 440, 40, 120, 8), '#b8433a', 5);
  sekil(() => { q.moveTo(rx + 250, 560); q.lineTo(rx + 310, 560); q.lineTo(rx + 300, 500); q.lineTo(rx + 260, 500); q.closePath(); }, '#b8644a', 5); for (const a of [-0.5, 0, 0.5]) { q.save(); q.translate(rx + 280, 500); q.rotate(a); sekil(el(0, -40, 14, 40), '#6f8a5a', 4); q.restore(); }
  sekil(el(rx + 80, 800, 40, 40), o.top || '#e8d9a8', 5); sekil(rr(rx + 160, 730, 120, 110, 10), '#3a3a42', 5); sekil(rr(rx + 176, 746, 88, 60, 6), '#7a8a9a', 3);
  // çerçeve / ışık
  if (o.cerceve) o.cerceve(); else { sekil(rr(800, 380, 230, 300, 6), '#5a4038'); q.fillStyle = o.poster || '#d8c0a0'; q.fillRect(818, 398, 194, 264); q.fillStyle = 'rgba(184,67,58,0.6)'; q.beginPath(); q.arc(915, 500, 60, 0, TAU); q.fill(); q.fillStyle = 'rgba(80,90,110,0.5)'; q.fillRect(840, 580, 150, 50); q.lineWidth = 5; q.strokeStyle = CIZ; q.strokeRect(818, 398, 194, 264); }
  if (o.halka) { q.beginPath(); q.arc(o.halka[0], o.halka[1], 70, 0, TAU); q.lineWidth = 34; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 22; q.strokeStyle = '#f4f0f8'; q.stroke(); }
  // oyuncu koltuğu
  if (!o.koltukYok) {
  const k1 = o.koltuk || '#2a2a30', k2 = o.koltuk2 || '#b8433a';
  sekil(rr(cx - 220, 720, 440, 800, 80), k1);
  q.save(); q.beginPath(); q.roundRect(cx - 220, 720, 440, 800, 80); q.clip(); q.fillStyle = k2; q.fillRect(cx - 220, 720, 60, 800); q.fillRect(cx + 160, 720, 60, 800); q.restore();
  q.beginPath(); q.roundRect(cx - 220, 720, 440, 800, 80); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  sekil(rr(cx - 100, 760, 200, 90, 36), k2, 6);
  }
  // masa (önde)
  ustte(() => {
    q.fillStyle = '#4a342e'; q.fillRect(-1200, 1420, 3480, 1400);
    sekil(rr(-1220, 1376, 3520, 50, 10), o.masa || '#7a5644', 8);
    q.fillStyle = 'rgba(255,255,255,0.12)'; q.fillRect(-1200, 1384, 3480, 10);
    const mx = cx + 300; sekil(rr(mx - 40, 1290, 80, 92, 14), o.kupa || '#e8e0d0', 6); q.beginPath(); q.arc(mx + 44, 1334, 22, -PI / 2, PI / 2); q.lineWidth = 16; q.strokeStyle = CIZ; q.stroke(); q.lineWidth = 7; q.strokeStyle = o.kupa || '#e8e0d0'; q.stroke();
  });
}
// soluk mutfak (referans: krem duvar, beyaz fayans, turuncu ahşap dolaplar, kırmızı çaydanlık, bej yer karosu)
function mutfak2() {
  q.fillStyle = '#e9dcc0'; q.fillRect(-1200, -800, 3480, 2400);
  // fayans bandı
  q.fillStyle = '#f2ece0'; q.fillRect(-1200, 560, 3480, 560); q.strokeStyle = 'rgba(160,140,110,0.45)'; q.lineWidth = 4;
  for (let y = 560; y < 1120; y += 70) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); for (let x = -1200 + ((y - 560) / 70 % 2) * 50; x < 2280; x += 100) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 70); q.stroke(); } }
  // pencere (gündüz, soluk)
  sekil(rr(-40, 150, 300, 400, 6), '#f4ede0');
  q.fillStyle = '#1e2a48'; q.fillRect(-20, 170, 260, 360); q.fillStyle = '#f6eeb8'; q.beginPath(); q.arc(170, 270, 30, 0, TAU); q.fill(); q.fillStyle = '#1e2a48'; q.beginPath(); q.arc(184, 260, 27, 0, TAU); q.fill(); q.fillStyle = '#f6eeb8'; for (const [sx, sy] of [[30, 230], [80, 330], [150, 420], [200, 480], [50, 460]]) yildiz(sx, sy, 7, 4);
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
// sinir işareti (referanstaki kırmızı damar)
const ikonEski = ikon;
ikon = function (tip, bx, by, br, p) {
  const [ad, t0 = 0] = Array.isArray(tip) ? tip : [tip, 0];
  if (ad !== 'sinir') return ikonEski(tip, bx, by, br, p);
  const u = T - t0; if (u < 0) return;
  const g = geri(u / 0.3) * (1 + Math.sin(T * 12) * 0.06);
  q.save(); q.translate(bx + br * 0.75, by - br * 0.95); q.scale(g, g); q.rotate(0.2);
  for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * PI / 2); q.beginPath(); q.moveTo(10, -30); q.quadraticCurveTo(12, -12, 30, -10); q.lineWidth = 15; q.strokeStyle = CIZ; q.lineCap = 'round'; q.stroke(); q.lineWidth = 8; q.strokeStyle = '#d8392e'; q.stroke(); q.restore(); }
  q.restore();
};

const MY = 1330;
const genc = (o = {}) => kisi('GENC', { s: SB, x: 300, agiz: ag('GENC'), kolR: KOL.el[0], kolL: KOL.el[1], bak: [1, 0], ...o });
const ark1 = (o = {}) => kisi('ARK1', { s: SB, x: 650, otur: 1, agiz: 0, kolR: masaEl('ARK1', 650, 610), kolL: masaEl('ARK1', 650, 700), bak: [-1, 0], ...o });
const ark2 = (o = {}) => kisi('ARK2', { s: SB, x: 910, otur: 1, agiz: 0, kolR: masaEl('ARK2', 910, 870), kolL: masaEl('ARK2', 910, 960), bak: [-1, 0], ...o });
KOL.el = [{ h: [-34, -500] }, { h: [34, -500] }];
const masaEl = (ad, px, wx) => hedef(px, 1640, sk(ad), wx, MY - 14, 1);
const konusuyor = () => ag('GENC') > 0.05;
const sallar = (k = 1) => [0.75 + Math.sin(T * 5.2) * 0.3 * k, 1.5 + Math.sin(T * 3.3) * 0.25 * k];
const GENIS = (p) => kam([540, 1150, 0.95], [540, 1146, 0.98], p);
const YAKIN = (p, x = 300) => kam([x, 1020, 1.55], [x, 1014, 1.6], p);
const BAL = (p, x = 420) => kam([x + 120, 1040, 1.05], [x + 120, 1036, 1.08], p);   // balonlu çekim

// ---------- sahne ----------
function oda() {
  mutfak2();
}
function masaUstu() {   // masa + kola + kırmızı kavanoz + atıştırmalık (karakterlerin önüne)
  masaOrtu(110, 1040);
  ustte(() => {
    sekil(rr(500, MY - 120, 110, 110, 14), '#c8392f', 6); sekil(rr(490, MY - 138, 130, 26, 10), '#d8473a', 6); sekil(el(555, MY - 146, 14, 8), '#8a2a24', 4);
    kolaSise(800, MY - 8, 0.8);
    sekil(el(380, MY - 10, 80, 16), '#f4efe6', 6); q.fillStyle = '#e8b050'; for (const dx of [-40, -10, 22, 46]) { q.beginPath(); q.ellipse(380 + dx, MY - 22, 14, 9, 0.3, 0, TAU); q.fill(); q.lineWidth = 3; q.strokeStyle = CIZ; q.stroke(); }
  });
}
function arkadaslar(a = {}, b = {}) { ark1(a); ark2(b); }

// ---------- balon içerikleri ----------
function kutupZemin(x, y, w, h) { const g = q.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#bfe4f4'); g.addColorStop(1, '#eaf6fc'); q.fillStyle = g; q.fillRect(x - w / 2 - 40, y - h / 2 - 40, w + 80, h + 80); q.fillStyle = '#fbfdff'; q.beginPath(); q.ellipse(x, y + h * 0.34, w * 0.62, h * 0.22, 0, 0, TAU); q.fill(); }
function kup(x, y, s = 1, a = 0) { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); sekil(rr(-34, -34, 68, 68, 12), '#a8dcf2', 6); q.fillStyle = 'rgba(255,255,255,0.6)'; q.fillRect(-24, -24, 14, 38); q.restore(); }
function penguen(x, y, s = 1, o = {}) {
  q.save(); q.translate(x, y); q.scale(s, s); q.rotate(o.rot || 0);
  sekil(el(0, -60, 44, 62), '#2a2a34', 6); sekil(el(0, -48, 28, 44), '#f6f2ea', 4);
  sekil(el(0, -126, 32, 30), '#2a2a34', 6);
  for (const sx of [-1, 1]) { sekil(el(sx * 13, -130, 9, 10), '#fff', 3); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 13 + (o.bak || 0), -129, 4, 0, TAU); q.fill(); }
  sekil(() => { q.moveTo(-9, -116); q.lineTo(9, -116); q.lineTo(0, -102); q.closePath(); }, '#f0a030', 4);
  for (const sx of [-1, 1]) { sekil(el(sx * 52, -58, 12, 30, sx * -0.4), '#2a2a34', 4); sekil(el(sx * 16, 4, 18, 8), '#f0a030', 4); }
  q.restore();
}
function minikAdam(x, y, s = 1, o = {}) {   // balonun içindeki küçük anlatıcı
  q.save(); q.translate(x, y); q.scale(s, s);
  const yur = o.yur ? Math.sin(T * 8) * 12 : 0;
  cizgi([-14, -40, -14 + yur, 0], 16, '#33415c'); cizgi([14, -40, 14 - yur, 0], 16, '#33415c');
  sekil(rr(-34, -120, 68, 84, 16), '#2c2c34', 6);
  cizgi([-34, -108, -52, -70 + (o.kol || 0)], 14, '#e4ac86'); cizgi([34, -108, 52, -70 + (o.kol || 0)], 14, '#e4ac86');
  sekil(el(0, -154, 30, 32), '#e4ac86', 6); sekil(() => { q.moveTo(-30, -160); q.quadraticCurveTo(0, -204, 30, -160); q.lineTo(30, -172); q.quadraticCurveTo(0, -196, -30, -172); q.closePath(); }, '#1e1818', 4);
  q.restore();
}
function dunya(x, y, r) {
  sekil(el(x, y, r, r), '#4a8ad8', 8);
  q.save(); q.beginPath(); q.arc(x, y, r, 0, TAU); q.clip(); q.fillStyle = '#6aa84f'; q.beginPath(); q.ellipse(x - r * 0.3, y - r * 0.2, r * 0.45, r * 0.35, 0.3, 0, TAU); q.ellipse(x + r * 0.35, y + r * 0.3, r * 0.3, r * 0.4, -0.2, 0, TAU); q.fill();
  q.fillStyle = `rgba(232,70,40,${0.25 + 0.15 * Math.sin(T * 6)})`; q.fillRect(x - r, y - r, 2 * r, 2 * r); q.restore();
  q.beginPath(); q.arc(x, y, r, 0, TAU); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.5, v = (T * 1.5 + i * 0.3) % 1; q.fillStyle = '#f2893a'; q.beginPath(); q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); q.lineTo(x + Math.cos(a - 0.1) * (r + 30 + v * 20), y + Math.sin(a - 0.1) * (r + 30 + v * 20)); q.lineTo(x + Math.cos(a + 0.1) * (r + 30 + v * 20), y + Math.sin(a + 0.1) * (r + 30 + v * 20)); q.closePath(); q.fill(); }
}
function termometre(x, y, h, v) {
  sekil(rr(x - 18, y - h, 36, h, 18), '#fbf7ee', 7); sekil(el(x, y + 6, 32, 32), '#d8392e', 7);
  q.fillStyle = '#d8392e'; q.fillRect(x - 9, y - h * v, 18, h * v);
}
function gunes(x, y, r) { q.save(); q.translate(x, y); q.rotate(T * 0.6); for (let i = 0; i < 10; i++) { q.rotate(TAU / 10); sekil(() => { q.moveTo(-10, -r - 10); q.lineTo(10, -r - 10); q.lineTo(0, -r - 44); q.closePath(); }, '#f6c43a', 4); } sekil(el(0, 0, r, r), '#f6c43a', 7); q.restore(); }
function cami(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-110, -120, 220, 120, 6), '#f0e4cc', 7);
  sekil(() => { q.moveTo(-90, -120); q.bezierCurveTo(-90, -250, 90, -250, 90, -120); q.closePath(); }, '#7aa8b8', 7);
  cizgi([0, -218, 0, -270], 6); sekil(el(0, -276, 8, 8), '#e8c060', 3);
  for (const sx of [-1, 1]) { sekil(rr(sx * 140 - 18, -260, 36, 260, 6), '#f0e4cc', 6); sekil(() => { q.moveTo(sx * 140 - 24, -260); q.lineTo(sx * 140, -330); q.lineTo(sx * 140 + 24, -260); q.closePath(); }, '#7aa8b8', 6); }
  sekil(rr(-26, -70, 52, 70, 26), '#5a4a38', 5);
  q.restore();
}
function banknot(x, y, a = 0, s = 1) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s);
  sekil(rr(-70, -36, 140, 72, 8), '#9cc48a', 6); q.lineWidth = 4; q.strokeStyle = '#4a7a3a'; q.strokeRect(-56, -24, 112, 48);
  q.fillStyle = '#4a7a3a'; q.beginPath(); q.arc(0, 0, 15, 0, TAU); q.fill(); q.restore();
}
const balon = (ic, g = 1, kx = 380, ky = 760) => ustte(() => dusunce(640, 470, 540, 390, kx, ky, () => { q.translate(-120, 0); ic(); }, g));

// ---------- ekran üstü telefon ----------
function telefon(cx, cy, s, g, ic) {
  if (g <= 0) return;
  q.save(); q.translate(cx, cy + (1 - g) * 700); q.scale(s, s);
  sekil(rr(-230, -400, 460, 800, 52), '#2a2a32', 11);
  q.save(); q.beginPath(); q.roundRect(-208, -378, 416, 756, 36); q.clip(); q.fillStyle = '#1c1c24'; q.fillRect(-210, -380, 420, 760); ic(); q.restore();
  q.restore();
}

// ---------- çekimler ----------
// 1 — "Bizim kriz bu."
CK.giris = (s) => {
  oda(); GENIS(s.p);
  genc({ ifade: 'normal', kolR: hedef(300, 1640, sk('GENC'), 330, MY - 30), kolL: hedef(300, 1640, sk('GENC'), 420, MY - 30), basEgim: 0.1 });
  arkadaslar({ ifade: 'mutlu' }, { ifade: 'mutlu' }); masaUstu();
};
// 2 — "Diyorlar ki neymiş kardeşim?"
CK.diyorlar = (s) => {
  oda(); YAKIN(s.p);
  const tn = kz('neymiş');
  genc({ ifade: 'supheli', bak: [0.5, 0], kolL: konusuyor() ? sallar(1) : KOL.el[1], kolR: [0.5, 1.3], ikon: T > tn ? [['?', tn]] : null, basEgim: Math.sin(T * 2.4) * 0.05 });
  masaUstu();
};
// 3 — "Küresel ısınma var."
CK.kuresel = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'supheli', bak: [0.6, -0.3], kolL: [0.6 + Math.sin(T * 5) * 0.1, 1.4], kolR: KOL.el[0] });
  masaUstu();
  const g = geri((T - s.c.a - 0.1) / 0.35);
  balon(() => { q.fillStyle = '#cfe8f6'; q.fillRect(400, 250, 700, 450); gunes(900, 360, 40); dunya(720, 470, 110); termometre(560, 600, 260, 0.3 + 0.6 * kis((T - s.c.a) / 1.0)); }, g, 380, 780);
};
// 4 — "Kardeşim çıkacaksın kutuplara gideceksin."
CK.kutup = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'normal', bak: [0.7, -0.2], kolR: [0.7 + Math.sin(T * 4) * 0.1, 1.5], kolL: konusuyor() ? sallar(0.7) : KOL.el[1] });
  masaUstu();
  const g = geri((T - s.c.a - 0.4) / 0.35), ty = kz('kutuplara');
  balon(() => { kutupZemin(760, 470, 560, 390); penguen(900, 560, 0.7); const k = kis((T - s.c.a) / 2.2); minikAdam(lerp(520, 740, k), 600, 0.6, { yur: k < 1 }); for (const [x, y] of [[640, 380], [860, 400]]) { q.fillStyle = '#fff'; yildiz(x, y, 6, 4); } }, g, 380, 780);
};
// 5 — "Oradaki buz kalıplarını aldın geldin."
CK.buz = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'mutlu', bak: [0.6, -0.2], kolR: [0.9, 1.4], kolL: konusuyor() ? sallar(0.6) : KOL.el[1] });
  masaUstu();
  const g = geri((T - s.c.a - 0.05) / 0.35), tk = kz('kalıplarını'), tg = kz('geldin');
  balon(() => { kutupZemin(760, 470, 560, 390); const k = yum((T - tk) / 0.6), gel = yum((T - tg + 0.2) / 0.5); minikAdam(lerp(740, 560, gel), 600, 0.6, { yur: gel < 1 && T > tk, kol: -30 }); for (let i = 0; i < 3; i++) kup(lerp(860, lerp(740, 560, gel), k) + i * 6 - 6, lerp(580, 520 - i * 34, k), 0.55, 0); }, g, 380, 780);
};
// 6 — "Doğru mu kardeşim?"
CK.dogru = (s) => {
  oda(); GENIS(s.p);
  genc({ ifade: 'supheli', bak: [1, 0], kolL: [0.8 + Math.sin(T * 6) * 0.2, 1.5], kolR: KOL.el[0], basEgim: 0.08 });
  arkadaslar({ ifade: 'normal', basEgim: Math.sin((T - s.c.a) * 7) * 0.05 }, { ifade: 'mutlu', basEgim: -Math.sin((T - s.c.a) * 7) * 0.05 }); masaUstu();
};
// 7 — "Küresel ısınma olan yerlere bir yaydın."
CK.yayma = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'normal', bak: [0.7, -0.2], kolR: [1.1 + Math.sin(T * 7) * 0.2, 0.6], kolL: KOL.el[1] });
  masaUstu();
  const g = geri((T - s.c.a - 0.1) / 0.35);
  balon(() => { q.fillStyle = '#f8dc9a'; q.fillRect(400, 250, 700, 450); gunes(940, 330, 44); q.fillStyle = '#e8c070'; q.beginPath(); q.ellipse(760, 700, 420, 120, 0, 0, TAU); q.fill(); minikAdam(540, 620, 0.6, { kol: -30 }); for (let i = 0; i < 6; i++) { const v = (((T - s.c.a) * 0.9 + i / 6) % 1), er = kis((v - 0.5) * 2.4); q.globalAlpha = 1 - er * 0.8; kup(600 + v * 330 + i * 14, 470 + v * 170, 0.42 * (1 - er * 0.6), v * 4); } q.globalAlpha = 1; }, g, 380, 780);
};
// 8 — "Oradaki buzlar zaten boş duruyor orada."
CK.bos = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'supheli', bak: [0.7, -0.3], kolR: KOL.el[0], kolL: [0.9, 1.9], basEgim: 0.05 });
  masaUstu();
  const g = geri((T - s.c.a - 0.05) / 0.35);
  balon(() => { kutupZemin(760, 470, 560, 390); penguen(760, 620, 0.8, { bak: 2 }); yazi('?', 860, 430 + Math.sin(T * 4) * 6, { px: 90, renk: '#ffd23a', cizgi: 12 }); }, g, 380, 780);
};
// 9 — "Ondan sonra ekosistemin a*ına koyuyorlar kanka."
CK.ekosistem = (s) => {
  oda(); YAKIN(s.p);
  const tk = kz('ekosistemin');
  genc({ ifade: 'kizgin', bak: [0.5, 0], kolL: sallar(1.2), kolR: [0.9, 1.1], ikon: T > tk ? [['sinir', tk]] : null, titre: 0.3 });
  masaUstu();
};
// 10 — "Lan kardeşim Ekrem İmamoğlu'yla ne alakası var konunun ya?"
CK.alaka = (s) => {
  oda(); GENIS(s.p);
  genc({ ifade: 'sasir', bak: [1, 0], kolR: { h: [-210, -560] }, kolL: { h: [210, -560] }, basEgim: Math.sin(T * 3) * 0.05 });
  arkadaslar({ ifade: 'supheli', ikon: [['?', s.c.a + 0.6]] }, { ifade: 'normal' }); masaUstu();
};
// 11 — "İmamların ne alakası var şimdi?"
CK.imam = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'sasir', bak: [0.7, -0.3], kolR: { h: [-210, -600] }, kolL: { h: [210, -600] } });
  masaUstu();
  const g = geri((T - s.c.a - 0.1) / 0.35);
  balon(() => { q.fillStyle = '#9ac4e0'; q.fillRect(400, 250, 700, 450); q.fillStyle = '#e8d8a8'; q.fillRect(400, 560, 700, 140); cami(760, 650, 0.9); yazi('?', 960, 380 + Math.sin(T * 4) * 6, { px: 100, renk: '#ffd23a', cizgi: 12 }); }, g, 380, 780);
};
// 12 — "Beş vakit namazını kıldırıyor adamlar. Maaşını da alıyor. Ondan dolayı değil mi?"
CK.namaz = (s) => {
  oda(); BAL(s.p, 300);
  genc({ ifade: 'normal', bak: [0.7, -0.3], kolL: konusuyor() ? sallar(0.9) : KOL.el[1], kolR: KOL.el[0], basEgim: Math.sin(T * 2) * 0.05 });
  masaUstu();
  const g = geri((T - s.c.a - 0.1) / 0.35), tm = kz('maaşını');
  balon(() => { q.fillStyle = '#9ac4e0'; q.fillRect(400, 250, 700, 450); q.fillStyle = '#e8d8a8'; q.fillRect(400, 560, 700, 140); cami(700, 650, 0.85); if (T > tm) for (let i = 0; i < 3; i++) { const v = kis((T - tm - i * 0.25) / 0.5); if (v > 0) banknot(930, 420 + i * 70 - (1 - v) * 80, -0.2 + i * 0.2, 0.6 * v); } }, g, 380, 780);
};
// 13 — "Lan kardeşim ben bu cehaletle savaşacağım. Ben gidiyorum."
CK.cehalet = (s) => {
  oda(); kam([540, 1150, 0.95], [540, 1146, 0.98], s.p);
  const tg = kz('gidiyorum'), g = yum((T - tg - 0.3) / 0.7);
  genc({ x: lerp(300, 120, g), ifade: T > tg ? 'gurur' : 'kizgin', bak: [g > 0 ? -1 : 1, 0], yuru: g > 0 && g < 1 ? T * 9 : null, kolR: T < tg ? { h: [190, -600 + Math.sin(T * 9) * 20] } : KOL.el[0], kolL: T < tg ? [0.5, 1.2] : KOL.el[1], cevir: g > 0 ? -1 : 1 });
  arkadaslar({ ifade: 'mutlu' }, { ifade: 'keyif', basEgim: Math.sin(T * 12) * 0.04 }); masaUstu();
};
// 14 — "Net çığlıkçı Rafet Bazıviz'i izleyeceğim."
CK.izle = (s) => {
  oda(); GENIS(s.p);
  genc({ ifade: 'mutlu', bak: [1, 0], kolR: { h: [-170, -420] }, kolL: { h: [140, -560] }, elL: () => { q.rotate(0.1); sekil(rr(-18, -52, 36, 74, 8), '#2a2a32', 5); q.fillStyle = '#8ec4e8'; q.fillRect(-12, -46, 24, 56); } });
  arkadaslar({ ifade: 'mutlu' }, { ifade: 'normal', bak: [-1, 0] }); masaUstu();
  ustte(() => telefon(700, 560, 0.62, geri((T - s.c.a - 0.2) / 0.4), () => {
    q.fillStyle = '#3a2a4a'; q.fillRect(-210, -380, 420, 760);
    sekil(el(0, -60, 120, 130), '#e4ac86', 8); sekil(() => { q.moveTo(-120, -90); q.quadraticCurveTo(0, -250, 120, -90); q.lineTo(110, -130); q.quadraticCurveTo(0, -220, -110, -130); q.closePath(); }, '#2a2018', 6);
    for (const sx of [-1, 1]) { sekil(el(sx * 44, -80, 20, 24), '#fff', 5); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * 44, -76, 8, 0, TAU); q.fill(); }
    const a = 40 + Math.abs(Math.sin(T * 10)) * 36; sekil(el(0, 10, 44, a / 2 + 10), '#6a1a24', 7);
    sekil(rr(-190, -360, 130, 50, 12), '#d8392e', 4); yazi('CANLI', -125, -335, { px: 34, renk: '#fff', cizgi: 0 });
    yazi('ÇIĞLIK!', 0, 240, { px: 56, renk: '#f2c641', cizgi: 10 });
  }));
};
// 15 — "Çıkarın bunu."
CK.cikar = (s) => {
  oda(); GENIS(s.p);
  const g = yum((T - s.c.a) / 0.4);
  genc({ x: lerp(300, 210, g), ifade: 'sasir', bak: [1, 0], kolL: [1.4, 0.5], titre: 0.3 });
  arkadaslar({ ifade: 'kizgin', kolR: { h: [-210, -540] }, ikon: [['sinir', s.c.a + 0.05]] }, { ifade: 'kizgin', kolR: { h: [-210, -540] } }); masaUstu();
};
// ---------- son işlem ----------
let DOKU = null;
function dokuKur() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const d = c.getContext('2d'); const im = d.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < 0.55 ? 20 : 0; }
  d.putImageData(im, 0, 0); DOKU = c;
}
function sonIslem() {
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.globalCompositeOperation = 'saturation'; q.fillStyle = 'rgba(128,128,128,0.3)'; q.fillRect(0, 0, W, H);
  if (POST.sepya) { q.globalCompositeOperation = 'color'; q.fillStyle = 'rgba(150,110,60,0.78)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'screen'; q.fillStyle = 'rgba(70,50,30,0.25)'; q.fillRect(0, 0, W, H); }
  q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,196,130,0.24)'; q.fillRect(0, 0, W, H);
  if (POST.nur) { q.globalCompositeOperation = 'screen'; const gn = q.createLinearGradient(0, 0, 0, 1300); gn.addColorStop(0, `rgba(255,236,190,${0.42 * POST.nur})`); gn.addColorStop(1, 'rgba(255,236,190,0)'); q.fillStyle = gn; q.beginPath(); q.moveTo(380, -10); q.lineTo(700, -10); q.lineTo(900, 1300); q.lineTo(180, 1300); q.closePath(); q.fill(); }
  if (POST.tvIsik) { q.globalCompositeOperation = 'screen'; const g2 = q.createLinearGradient(W, 0, W * 0.3, 0); g2.addColorStop(0, `rgba(120,160,230,${0.16 + Math.sin(T * 17) * 0.03 + Math.sin(T * 7.3) * 0.03})`); g2.addColorStop(1, 'rgba(120,160,230,0)'); q.fillStyle = g2; q.fillRect(0, 0, W, H); }
  q.globalCompositeOperation = 'source-over';
  const g = q.createLinearGradient(1080, 0, 300, 1400); g.addColorStop(0, 'rgba(255,246,220,0.16)'); g.addColorStop(1, 'rgba(255,246,220,0)');
  q.fillStyle = g; q.beginPath(); q.moveTo(620, -20); q.lineTo(1100, -20); q.lineTo(1100, 260); q.lineTo(420, 1700); q.lineTo(60, 1700); q.closePath(); q.fill();
  const vg = q.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(40,22,8,0)'); vg.addColorStop(1, 'rgba(40,22,8,0.36)'); q.fillStyle = vg; q.fillRect(0, 0, W, H);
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
  if (POST.ekran) { q.setTransform(1, 0, 0, 1, 0, 0); POST.ekran(); }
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
