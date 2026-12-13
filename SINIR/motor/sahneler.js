// SINIR — sahneler (referans: mutfak, tam boy, sinir skalası)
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

// ---------- ekran üstü göstergeler (referanstaki "SİNİR SKALASI" gibi) ----------
function skala(cx, cy, s, deger, yazi, g = 1) {
  if (g <= 0) return;
  q.save(); q.translate(cx, cy); q.scale(s * g, s * g);
  sekil(rr(-290, -210, 580, 330, 28), '#f6f1e6', 9);
  const r = 190, oy = 50, renk = ['#6aa84f', '#e8c040', '#e8893a', '#d0443a'];
  q.lineWidth = 64; q.strokeStyle = CIZ; q.beginPath(); q.arc(0, oy, r, PI - 0.02, TAU + 0.02); q.stroke();
  for (let i = 0; i < 4; i++) { q.lineWidth = 48; q.strokeStyle = renk[i]; q.beginPath(); q.arc(0, oy, r, PI + i * PI / 4 - 0.005, PI + (i + 1) * PI / 4 + 0.005); q.stroke(); }
  const a = PI + Math.min(deger, 1.08) * PI + (deger > 1 ? Math.sin(T * 40) * 0.05 : 0);
  cizgi([0, oy, Math.cos(a) * 165, oy + Math.sin(a) * 165], 16); cizgi([0, oy, Math.cos(a) * 160, oy + Math.sin(a) * 160], 8, '#8a2a24');
  sekil(el(0, oy, 16, 16), '#8a2a24', 6);
  q.font = `900 ${yazi.length > 8 ? 44 : 56}px Nunito`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#3a2a22'; q.fillText(yazi, 0, oy + 50);
  q.restore();
}
function firtina(x, y, s = 1, g = 1) {   // başın üstünde kara bulut + şimşek
  if (g <= 0) return;
  q.save(); q.translate(x, y + Math.sin(T * 2) * 4); q.scale(s, s); q.globalAlpha = g;
  for (let i = 0; i < 3; i++) { const dx = -40 + i * 40, yy = 70 + ((T * 7 + i) % 1 < 0.5 ? 0 : 6); sekil(() => { q.moveTo(dx + 6, yy); q.lineTo(dx - 10, yy + 34); q.lineTo(dx + 4, yy + 34); q.lineTo(dx - 6, yy + 66); q.lineTo(dx + 20, yy + 24); q.lineTo(dx + 6, yy + 24); q.lineTo(dx + 16, yy); q.closePath(); }, '#f2c641', 4); }
  q.beginPath(); for (const [a, b, r] of [[-70, 10, 46], [-20, -20, 58], [44, -6, 50], [80, 20, 36], [0, 24, 50]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } q.lineWidth = 10; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#5c606c'; q.fill();
  q.fillStyle = 'rgba(255,255,255,0.12)'; q.beginPath(); q.arc(-30, -36, 22, 0, TAU); q.fill();
  q.restore();
}
const MY = 1330;
const TEN0 = '#e0a882';
const kadin = (o = {}) => kisi('KADIN', { s: SB, x: 330, agiz: ag('KADIN'), kolR: KOL.el[0], kolL: KOL.el[1], bak: [1, 0], ...o });
const adam = (o = {}) => { KAR.ADAM.ten = renkKar(TEN0, '#d6463a', o.kizil || 0); return kisi('ADAM', { s: SB, x: 760, agiz: ag('ADAM'), kolR: KOL.el[0], kolL: KOL.el[1], bak: [-1, 0], ...o }); };
const cocuk = (o = {}) => kisi('COCUK', { s: SB, x: 760, agiz: 0, kolR: KOL.yan, kolL: KOL.yan, ...o });
KOL.el = [{ h: [-34, -500] }, { h: [34, -500] }];
const masaEl = (ad, px, wx) => hedef(px, 1640, sk(ad), wx, MY - 14, 1);
const sallan = (k = 1) => [[0.12 + Math.sin(T * 9) * 0.25 * k, 0.15], [0.12 - Math.sin(T * 9) * 0.25 * k, 0.15]];
const GENIS = (p) => kam([540, 1160, 0.92], [540, 1156, 0.95], p);
const IKILI = (p) => kam([545, 1210, 1.2], [545, 1204, 1.24], p);
const YS = (x, p) => kam([x, 1185, 1.74], [x, 1180, 1.78], p);
const YB = (x, p) => kam([x, 1130, 1.7], [x, 1126, 1.74], p);
const telEl = () => { q.rotate(0.15); sekil(rr(-18, -52, 36, 74, 8), '#2a2a32', 5); q.fillStyle = '#8ec4e8'; q.fillRect(-12, -46, 24, 56); };
const bardakEl = (e = 0) => () => { q.rotate(e); sekil(() => { q.moveTo(-30, -70); q.lineTo(30, -70); q.lineTo(24, 30); q.lineTo(-24, 30); q.closePath(); }, '#e4f2fa', 6); q.fillStyle = '#6fb0dc'; q.beginPath(); q.moveTo(-27, -40); q.lineTo(27, -40); q.lineTo(23, 26); q.lineTo(-23, 26); q.closePath(); q.fill(); q.fillStyle = 'rgba(255,255,255,0.6)'; q.fillRect(-20, -64, 8, 54); };
const bademEl = () => { sekil(el(0, -20, 16, 24, 0.5), '#a8683a', 5); };

// ---------- ekran üstü telefon (kedi videosu) ----------
function telefon(cx, cy, s, g, gond) {
  if (g <= 0) return;
  q.save(); q.translate(cx, cy + (1 - g) * 700); q.scale(s, s);
  sekil(rr(-230, -400, 460, 800, 52), '#2a2a32', 11);
  q.save(); q.beginPath(); q.roundRect(-208, -378, 416, 756, 36); q.clip(); q.fillStyle = '#f6ecd8'; q.fillRect(-210, -380, 420, 760);
  for (const sx of [-1, 1]) sekil(() => { q.moveTo(sx * 40, -250); q.lineTo(sx * 100, -340); q.lineTo(sx * 118, -220); q.closePath(); }, '#f0a24a', 8);
  sekil(el(0, -150, 112, 98), '#f0a24a', 8);
  for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * 42, -165, 18, 1.1 * PI, 1.9 * PI); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); }
  sekil(el(0, -108, 14, 9), '#e8707a', 5);
  const a = 0.5 + 0.5 * Math.abs(Math.sin(T * 9)); sekil(el(0, -78, 28, 12 + 14 * a), '#8a2a30', 6);
  yazi('HA HA HA!', 0, 20, { px: 54, renk: '#3a2a22', cizgi: 0 });
  q.fillStyle = 'rgba(120,100,80,0.28)'; for (let i = 0; i < 4; i++) q.fillRect(-150, 90 + i * 40, i % 2 ? 230 : 300, 14);
  if (gond) { const gg = geri((T - gond) / 0.3); if (gg > 0) { q.save(); q.translate(0, 300); q.scale(gg, gg); sekil(rr(-120, -34, 240, 68, 34), '#4aa860', 6); yazi('✓ Gönderildi', 0, 0, { px: 32, renk: '#fff', cizgi: 0 }); q.restore(); } }
  q.restore(); q.restore();
}
function saat(cx, cy, r, dk) {
  sekil(el(cx, cy, r + 26, r + 26), '#8a6a4a', 10); sekil(el(cx, cy, r, r), '#fbf7ee', 8);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; cizgi([cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14), cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40)], 8); }
  const am = -PI / 2 + dk / 60 * TAU, ah = -PI / 2 + (7 + dk / 60) / 12 * TAU;
  cizgi([cx, cy, cx + Math.cos(ah) * r * 0.5, cy + Math.sin(ah) * r * 0.5], 16); cizgi([cx, cy, cx + Math.cos(am) * r * 0.78, cy + Math.sin(am) * r * 0.78], 10); sekil(el(cx, cy, 14, 14), CIZ, 0);
}

// ---------- mekânlar ----------
function minyMasa() {   // arkada küçük masa + iki sandalye
  for (const x of [-30, 200]) { sekil(rr(x + 140, 1380, 70, 14, 4), '#9e6a36', 5); sekil(rr(x + 140, 1380, 12, 150, 4), '#9e6a36', 5); sekil(rr(x + 190, 1294, 14, 100, 4), '#9e6a36', 5); }
}
function cocukOdasi() {
  q.fillStyle = '#9fb0c8'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = -760; y < 1300; y += 90) for (let x = -1200 + ((y / 90) % 2 ? 45 : 0); x < 2300; x += 90) { q.beginPath(); q.arc(x, y, 6, 0, TAU); q.fill(); }
  sekil(rr(780, 260, 300, 360, 6), '#e8dcc0'); q.fillStyle = '#1e2a48'; q.fillRect(800, 280, 260, 320);
  q.fillStyle = '#f6eeb8'; q.beginPath(); q.arc(990, 350, 30, 0, TAU); q.fill(); q.fillStyle = '#1e2a48'; q.beginPath(); q.arc(1002, 342, 27, 0, TAU); q.fill();
  for (const [x, y] of [[830, 330], [890, 440], [950, 520], [1030, 470]]) { q.fillStyle = '#f6eeb8'; yildiz(x, y, 8, 4); }
  cizgi([930, 280, 930, 600], 10, '#e8dcc0'); cizgi([800, 440, 1060, 440], 10, '#e8dcc0'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(800, 280, 260, 320);
  sekil(rr(750, 230, 40, 440, 8), '#c8a060', 6);
  q.fillStyle = '#c8b890'; q.fillRect(-1200, 1300, 3480, 1500); cizgi([-1200, 1300, 2300, 1300], 8);
  q.fillStyle = '#3a6ea8'; q.beginPath(); q.ellipse(540, 1640, 520, 120, 0, 0, TAU); q.fill(); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  q.strokeStyle = '#e8c860'; q.lineWidth = 6; q.beginPath(); q.ellipse(540, 1640, 400, 88, 0, 0, TAU); q.stroke();
  sekil(rr(60, 1380, 560, 80, 12), '#8a6a4a'); sekil(rr(70, 1330, 540, 64, 14), '#c8d8e8'); sekil(rr(80, 1300, 150, 50, 18), '#f6f2ea'); sekil(rr(40, 1260, 30, 280, 8), '#8a6a4a');
  for (const lx of [80, 560]) sekil(rr(lx, 1450, 22, 160, 4), '#8a6a4a', 5);
}
function yatakCift() {   // evli çiftin yatak odası
  q.fillStyle = '#b8906e'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(80,45,20,0.12)'; for (let x = -1200; x < 2300; x += 140) q.fillRect(x, -800, 60, 2400);
  for (const x of [-10, 1090]) { sekil(rr(x - 20, 560, 40, 70, 8), '#e8c060', 6); q.fillStyle = 'rgba(255,240,190,0.35)'; q.beginPath(); q.moveTo(x - 20, 630); q.lineTo(x + 20, 630); q.lineTo(x + 70, 800); q.lineTo(x - 70, 800); q.fill(); }
  q.fillStyle = '#8a4a40'; q.fillRect(-1200, 1560, 3480, 1300); cizgi([-1200, 1560, 2300, 1560], 8);
  sekil(rr(110, 640, 860, 640, 40), '#7a5236'); sekil(rr(140, 670, 800, 120, 24), '#8a6244', 5);
  for (const px of [380, 700]) sekil(rr(px - 140, 880, 280, 160, 40), '#f6f2ea');
}
function yorganCift(y = 1200) {
  ustte(() => {
    sekil(rr(110, y, 860, 800, 30), '#d08a72');
    q.save(); q.beginPath(); q.roundRect(110, y, 860, 800, 30); q.clip(); q.fillStyle = 'rgba(255,255,255,0.2)'; for (let x = 140; x < 960; x += 100) q.fillRect(x, y, 40, 800); q.restore();
    sekil(rr(100, y - 24, 880, 80, 30), '#f6f2ea');
  });
}
function yatakTek(y = 1060) {   // çocuk yatağı (üst kat odası)
  ustte(() => { sekil(rr(230, y, 620, 700, 30), '#5a7ab8'); q.save(); q.beginPath(); q.roundRect(230, y, 620, 700, 30); q.clip(); q.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 260; x < 860; x += 90) q.fillRect(x, y, 36, 700); q.restore(); sekil(rr(222, y - 22, 636, 80, 30), '#f6f2ea'); });
}
function yatakOdasiCocuk() {
  q.fillStyle = '#9fb0c8'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = -760; y < 1300; y += 90) for (let x = -1200 + ((y / 90) % 2 ? 45 : 0); x < 2300; x += 90) { q.beginPath(); q.arc(x, y, 6, 0, TAU); q.fill(); }
  sekil(rr(760, 220, 320, 380, 6), '#e8dcc0'); q.fillStyle = '#1e2a48'; q.fillRect(780, 240, 280, 340);
  q.fillStyle = '#f6eeb8'; q.beginPath(); q.arc(990, 310, 34, 0, TAU); q.fill(); q.fillStyle = '#1e2a48'; q.beginPath(); q.arc(1004, 300, 30, 0, TAU); q.fill();
  cizgi([920, 240, 920, 580], 10, '#e8dcc0'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(780, 240, 280, 340);
  q.fillStyle = '#c8b890'; q.fillRect(-1200, 1300, 3480, 1500); cizgi([-1200, 1300, 2300, 1300], 8);
  sekil(rr(250, 620, 580, 520, 30), '#8a5a32'); sekil(rr(340, 780, 400, 230, 60), '#f6f2ea');
}

// ---------- çekimler ----------
// 1 — "Kadına bazen sebepsiz gelen bir sinir var."  (kafasında kara bulut büyür)
CK.sinir = (s) => {
  mutfak2(); kam([540, 1190, 1.0], [540, 1184, 1.03], s.p);
  const ts = kz('sinir');
  kadin({ x: 540, ifade: T > ts ? 'kizgin' : 'normal', bak: [0, 0], agiz: 0, ikon: T > ts ? [['sinir', ts]] : null });
  ustte(() => firtina(545, 600, 1.15, anahtar([[0.6, 0], [1.6, 0.45], [ts, 1]], T)));
};
// 2 — "Abi, bizim küçük oda var."
CK.oda = (s) => {
  cocukOdasi(); kam([540, 1180, 0.98], [540, 1176, 1.0], s.p);
  cocuk({ x: 800, y: 1640, ifade: 'mutlu', bak: [0, 0], kolL: { h: [140, -760 + Math.sin(T * 9) * 40] }, zipla: 0 });
};
// 3 — "Çocuğu yatırıyoruz,"
CK.yatir = (s) => {
  yatakOdasiCocuk(); kam([540, 1170, 0.82], [540, 1166, 0.85], s.p);
  cocuk({ x: 540, y: 1254, otur: 1, ifade: 'uyku', bak: [0, 0] });
  yatakTek(1060);
  kadin({ x: 170, ifade: 'mutlu', bak: [1, 0.3], basEgim: 0.05, kolR: hedef(170, 1640, sk('KADIN'), 330, 1090) });
  adam({ x: 930, ifade: 'mutlu', bak: [-1, 0.3], agiz: 0 });
};
// 4 — "sonra mutfağa geçiyoruz."
CK.mutfak = (s) => {
  mutfak2(); GENIS(s.p); minyMasa();
  const g = yum((T - s.c.a) / 1.5), y = g < 1 ? T * 9 : null, w = sallan();
  kadin({ x: lerp(1000, 330, g), yuru: y, agiz: 0, ifade: 'normal', bak: [-1, 0], kolR: y != null ? w[0] : KOL.el[0], kolL: y != null ? w[1] : KOL.el[1] });
  adam({ x: lerp(1260, 760, g), yuru: y != null ? T * 9 + 1 : null, agiz: 0, ifade: 'normal', bak: [-1, 0], kolR: y != null ? w[1] : KOL.el[0], kolL: y != null ? w[0] : KOL.el[1] });
};
const sofra = () => { masaOrtu(110, 970); bardak(340); bardak(800); tabak(560); };
const ciftOturma = (o = {}, p = {}) => { kadin({ otur: 1, kolR: masaEl('KADIN', 330, 290), kolL: masaEl('KADIN', 330, 380), ...o }); adam({ otur: 1, kolR: masaEl('ADAM', 760, 700), kolL: masaEl('ADAM', 760, 820), ...p }); };
// 5 — "Her evli çiftin yapması gerektiği gibi"
CK.cift = (s) => { mutfak2(); IKILI(s.p); ciftOturma({ ifade: 'mutlu', agiz: 0 }, { ifade: 'mutlu', bak: [-1, 0] }); sofra(); };
// 6 — "birbirimize Instagram'dan komik video gönderiyoruz."
CK.video = (s) => {
  mutfak2(); IKILI(s.p);
  ciftOturma({ ifade: 'mutlu', agiz: 0, kolL: { h: [60, -430] }, elL: telEl }, { ifade: 'mutlu', bak: [-1, 0], kolR: { h: [-60, -430] }, elR: telEl });
  sofra();
  const ti = kz('instagram'), tg = kz('gönderiyoruz');
  POST.ekran = () => telefon(540, 640, 0.95, geri((T - ti) / 0.45), tg);
};
// 7 — kahkaha
CK.gulus = (s) => {
  mutfak2(); IKILI(s.p);
  const z = Math.abs(Math.sin(T * 13)) * 8;
  ciftOturma({ ifade: 'keyif', agiz: 0, zipla: z, basEgim: Math.sin(T * 6.5) * 0.08, kolL: { h: [60, -430] }, elL: telEl }, { ifade: 'keyif', zipla: z * 0.8, basEgim: -Math.sin(T * 6.5) * 0.08, kolR: { h: [-60, -430] }, elR: telEl, bak: [0, 0] });
  sofra();
  ustte(() => { sesYazi('HA HA', 330, 820, { t0: s.c.a, px: 80, rot: -0.12 }); sesYazi('HA HA', 770, 780, { t0: s.c.a + 0.2, px: 80, rot: 0.1 }); });
};
// 8 — "Ben de mutfağa geçince hanıma daha önceden"
CK.hanim = (s) => {
  mutfak2(); YS(760, s.p);
  adam({ otur: 1, ifade: 'supheli', bak: [-0.6, 0], kolR: { h: [-50, -420] }, kolL: { h: [50, -420] }, elL: telEl, basEgim: Math.sin(T * 2) * 0.04 });
  masaOrtu(330, 1300); bardak(820);
};
// 9 — "güldüğüne referans bir video gönderirim ki"
CK.referans = (s) => {
  mutfak2(); YS(760, s.p);
  adam({ otur: 1, ifade: 'mutlu', bak: [0, 0.3], kolR: { h: [-50, -420] }, kolL: { h: [50, -420] }, elL: telEl });
  masaOrtu(330, 1300); bardak(820);
  const tg = kz('gönderirim');
  POST.ekran = () => telefon(540, 640, 0.95, geri((T - s.c.a - 0.1) / 0.45), tg);
};
// 10 — "sinir skalasını ölçeyim."
CK.skala = (s) => {
  mutfak2(); YS(330, s.p);
  kadin({ otur: 1, ifade: 'normal', bak: [0, 0], agiz: 0, kolR: { h: [-50, -420] }, kolL: { h: [50, -420] }, elL: telEl });
  masaOrtu(-200, 760); bardak(330);
  const v = anahtar([[s.c.a, 0.12], [s.c.a + 0.5, 0.2], [s.c.a + 1.0, 0.5]], T);
  POST.ekran = () => skala(540, 300, 0.95, v, 'SİNİR SKALASI', geri((T - s.c.a) / 0.3));
};
// 11 — "O gün gönderdim, gülmedi."
CK.gulmedi = (s) => {
  mutfak2(); YS(330, s.p);
  const tg = kz('gülmedi');
  kadin({ otur: 1, ifade: T > tg ? 'kizgin' : 'duz', bak: [0, 0], agiz: 0, kolR: { h: [-50, -420] }, kolL: { h: [50, -420] }, elL: telEl, ikon: T > tg + 0.2 ? [['sinir', tg + 0.2]] : null });
  masaOrtu(-200, 760); bardak(330);
  POST.ekran = () => skala(900, 200, 0.4, anahtar([[s.c.a, 0.4], [tg, 0.62]], T), 'SİNİR', 1);
};
// 12 — "Badem yiyorum. O da kıtır kıtır gidiyor galiba."
CK.badem = (s) => {
  mutfak2(); YS(760, s.p);
  const tk = kz('kıtır'), ye = Math.sin(T * 9) * 0.5 + 0.5;
  adam({ otur: 1, ifade: T > tk ? 'sasir' : 'mutlu', bak: [-1, 0], kolR: { h: [-50, -430] }, kolL: T < tk - 0.5 ? { h: [30 + 20, -690] } : { h: [60, -520] }, elL: bademEl, agiz: T > tk ? 0.15 + ye * 0.3 : ag('ADAM'), basEgim: T > tk ? Math.sin(T * 9) * 0.04 : 0 });
  masaOrtu(330, 1300); tabak(800);
  if (T > tk) ustte(() => { const v = (T - tk) % 0.7; q.globalAlpha = Math.min(1, (0.7 - v) * 4); yazi('KITIR KITIR', 760 + Math.sin(T * 12) * 8, 740 - v * 50, { px: 46, renk: '#f2c641', cizgi: 12, rot: 0.12 }); q.globalAlpha = 1; });
};
// 13 — '"Kıtır kıtır ses çıkararak yeme şunu." dedi.'  (karısı uyarır)
CK.kitir = (s) => {
  mutfak2(); IKILI(s.p);
  ciftOturma({ ifade: 'kizgin', bak: [1, 0], kolL: { h: [200, -470] }, ikon: [['sinir', s.c.a + 0.1]], basEgim: 0.08 }, { ifade: 'sasir', bak: [-1, 0], kolR: { h: [-60, -430] }, elR: bademEl, agiz: 0 });
  sofra();
  POST.ekran = () => skala(900, 200, 0.4, anahtar([[s.c.a, 0.62], [s.c.a + 1.0, 0.82]], T), 'SİNİR', 1);
};
// 14 — "Ben sinyali aldım."
CK.sinyal = (s) => {
  mutfak2(); YS(760, s.p);
  adam({ otur: 1, ifade: 'korku', ter: 1, titre: 0.4, bak: [-0.5, 0], kolR: { h: [-50, -430] }, kolL: { h: [50, -430] }, ikon: [['!', s.c.a + 0.15]] });
  masaOrtu(330, 1300); tabak(800);
};
// 15 — "Ağzımdaki bitsin diye su içiyordum."
CK.su = (s) => {
  mutfak2(); YS(760, s.p);
  const k = anahtar([[s.c.a, 0], [s.c.a + 0.5, 1]], T), ic = Math.sin(T * 7);
  adam({ otur: 1, ifade: 'korku', ter: 1, bak: [-0.4, -0.3], kolR: { h: [-50, -430] }, kolL: { h: [lerp(50, 28, k), lerp(-430, -640, k)] }, elL: bardakEl(-0.5 * k + ic * 0.05 * k), basEgim: -0.08 * k });
  masaOrtu(330, 1300);
};
// 16 — 'Ses geldi. "Ses çıkararak içme demiyor muyum?" dedi.'
CK.ses = (s) => {
  mutfak2(); IKILI(s.p);
  ciftOturma({ ifade: 'kizgin', bak: [1, 0], kolL: { h: [200, -470] }, ikon: [['sinir', s.c.a + 0.2]], basEgim: 0.08 }, { ifade: 'sasir', ter: 1, bak: [-1, 0], kolR: { h: [-50, -430] }, elR: bardakEl(0), agiz: 0 });
  sofra();
  POST.ekran = () => skala(900, 200, 0.4, anahtar([[s.c.a, 0.82], [s.c.a + 2.2, 0.96]], T) + Math.sin(T * 30) * 0.01, 'SİNİR', 1);
};
// 17 — "Abi, ben geçtim içeriye, yattım."
CK.yattim = (s) => {
  yatakCift(); kam([540, 1150, 1.1], [540, 1146, 1.14], s.p);
  adam({ x: 700, y: 1640, otur: 1, ifade: T > kz('yattım') ? 'keyif' : 'normal', bak: [0, 0], basEgim: 0.04 });
  yorganCift(1200);
};
// 18 — "Bir 10 dakika geçti, geldi, yattı."
CK.dakika = (s) => {
  const tg = kz('geldi'), dk = anahtar([[s.c.a, 0], [tg - 0.15, 10]], T);
  if (T < tg - 0.1) {
    q.fillStyle = '#e8dcc0'; q.fillRect(-1200, -800, 3480, 4000); q.fillStyle = 'rgba(150,110,60,0.10)'; for (let y = -760; y < 3000; y += 120) for (let x = -1200 + ((y / 120) % 2 ? 60 : 0); x < 2300; x += 120) { q.beginPath(); q.moveTo(x, y - 34); q.lineTo(x + 26, y); q.lineTo(x, y + 34); q.lineTo(x - 26, y); q.closePath(); q.fill(); }
    kam([540, 960, 1], [540, 960, 1.03], s.p); saat(540, 860, 280, dk);
    ustte(() => etiket('10 dk sonra', 540, 440, { t0: s.c.a, px: 56 }));
    return;
  }
  yatakCift(); kam([540, 1150, 1.1], [540, 1146, 1.14], s.p);
  const g = geri((T - tg) / 0.4);
  adam({ x: 700, y: 1640, otur: 1, ifade: 'keyif', bak: [0, 0] });
  if (g > 0) kadin({ x: lerp(130, 380, Math.min(1, g)), y: 1640, otur: 1, agiz: 0, ifade: 'duz', bak: [1, 0] });
  yorganCift(1200);
};
// 19 — '"Yapma." dedi.'
CK.yapma = (s) => {
  yatakCift(); kam([540, 1140, 1.35], [540, 1136, 1.4], s.p);
  adam({ x: 720, y: 1640, otur: 1, ifade: 'duz', bak: [-1, 0], agiz: 0 });
  kadin({ x: 380, y: 1640, otur: 1, ifade: 'kizgin', bak: [1, 0], ikon: [['sinir', s.c.a + 0.15]] });
  yorganCift(1200);
};
// 20 — 'Dayanamadım. "Neyi?" dedim.'
CK.neyi = (s) => {
  yatakCift(); kam([700, 1130, 1.7], [700, 1126, 1.74], s.p);
  const tn = kz('neyi');
  adam({ x: 700, y: 1640, otur: 1, ifade: T > tn ? 'sasir' : 'supheli', bak: [-1, T > tn ? -0.2 : 0.3], ikon: T > tn ? [['?', tn]] : null });
  yorganCift(1200);
};
// 21 — '"Böyle nefes alıp verme." dedi.'  (adamın yüzü kızarır)
CK.nefes = (s) => {
  yatakCift(); kam([550, 1150, 1.2], [550, 1146, 1.24], s.p);
  const k = anahtar([[s.c.a, 0], [s.c.a + 1.6, 1]], T), br = Math.sin(T * 8) * 0.05 * k;
  adam({ x: 720, y: 1640, otur: 1, ifade: 'duz', kizil: k, bak: [-1, 0], basEgim: br });
  kadin({ x: 380, y: 1640, otur: 1, ifade: 'kizgin', bak: [1, 0], ikon: [['sinir', s.c.a + 0.15]] });
  yorganCift(1200);
  POST.ekran = () => skala(540, 300, 0.95, anahtar([[s.c.a, 0.85], [s.c.a + 1.0, 1.15]], T), 'SİNİR SKALASI', geri((T - s.c.a - 0.1) / 0.3));
};
// 22 — kahkaha
CK.son = (s) => {
  yatakCift(); kam([550, 1150, 1.2], [550, 1146, 1.24], s.p);
  adam({ x: 720, y: 1640, otur: 1, ifade: 'keyif', kizil: 1, bak: [0, 0], zipla: Math.abs(Math.sin(T * 13)) * 8, basEgim: Math.sin(T * 6.5) * 0.08 });
  kadin({ x: 380, y: 1640, otur: 1, ifade: 'kizgin', bak: [1, 0], agiz: 0, titre: 0.4 });
  yorganCift(1200);
  ustte(() => sesYazi('HA HA', 760, 760, { t0: s.c.a, px: 80, rot: 0.1 }));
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
