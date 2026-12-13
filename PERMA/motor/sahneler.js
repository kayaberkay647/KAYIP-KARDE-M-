// PERMA — sahneler (referans: mutfak, tam boy, skala)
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
const MY = 1330;   // masa üstü hizası
const kiz = (o = {}) => kisi('KIZ', { s: SB, x: 540, agiz: ag('KIZ'), kolR: KOL.el[0], kolL: KOL.el[1], ...o });
const kizp = (o = {}) => kisi('KIZP', { s: SB, x: 540, agiz: ag('KIZ'), kolR: KOL.el[0], kolL: KOL.el[1], ...o });
KOL.el = [{ h: [-34, -500] }, { h: [34, -500] }];      // eller önde kenetli (referanstaki gibi)
KOL.gobek = [{ h: [-50, -440] }, { h: [50, -440] }];
const masaEl = (ad, px, wx) => hedef(px, 1640, sk(ad), wx, MY - 14, 1);
const konusuyor = () => ag('KIZ') > 0.05;
const GENIS = (p) => kam([540, 1150, 0.92], [540, 1146, 0.95], p);
const ORTA = (p, x = 540) => kam([x, 1190, 1.25], [x, 1184, 1.29], p);
const YAKIN = (p, x = 540) => kam([x, 1060, 1.75], [x, 1054, 1.8], p);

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
function puf(x, y, t0, r = 150) {   // saç dönüşümünde duman
  const u = (T - t0) / 0.55; if (u < 0 || u > 1) return;
  q.save(); q.globalAlpha = 1 - u;
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, d = r * (0.4 + u * 0.9); sekil(el(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 40 + u * 30, 36 + u * 26), '#f4efe6', 6); }
  q.restore();
}

// ---------- mekânlar ----------
function permaKafa(x, y, r) {
  q.save(); q.translate(x, y);
  const bul = [[-0.9, -0.6], [-0.5, -1.0], [0, -1.15], [0.5, -1.0], [0.9, -0.6], [1.05, -0.1], [-1.05, -0.1], [1.0, 0.4], [-1.0, 0.4]];
  q.beginPath(); for (const [a, b] of bul) { q.moveTo(a * r + r * 0.42, b * r); q.arc(a * r, b * r, r * 0.42, 0, TAU); } q.lineWidth = 10; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#4a2e20'; q.fill();
  sekil(el(0, 0, r * 0.78, r * 0.85), '#efc4a2', 7);
  q.beginPath(); for (let i = -2; i <= 2; i++) { q.moveTo(i * r * 0.3 + r * 0.22, -r * 0.72); q.arc(i * r * 0.3, -r * 0.72, r * 0.22, 0, TAU); } q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#4a2e20'; q.fill();
  for (const sx of [-1, 1]) { sekil(el(sx * r * 0.28, -r * 0.05, r * 0.17, r * 0.17), '#fff', 5); q.fillStyle = CIZ; q.beginPath(); q.arc(sx * r * 0.28, -r * 0.03, r * 0.07, 0, TAU); q.fill(); }
  q.beginPath(); q.arc(0, r * 0.25, r * 0.22, 0.2 * PI, 0.8 * PI); q.lineWidth = 6; q.strokeStyle = CIZ; q.stroke();
  q.restore();
}
function koridor(fx = 760) {   // duvar kâğıtlı koridor + duvarda eski perma fotoğrafı
  q.fillStyle = '#e6d6b6'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(150,110,60,0.10)'; for (let y = -760; y < 1200; y += 120) for (let x = -1200 + ((y / 120) % 2 ? 60 : 0); x < 2300; x += 120) { q.beginPath(); q.moveTo(x, y - 34); q.lineTo(x + 26, y); q.lineTo(x, y + 34); q.lineTo(x - 26, y); q.closePath(); q.fill(); }
  q.fillStyle = '#b98a58'; q.fillRect(-1200, 1180, 3480, 340); cizgi([-1200, 1180, 2300, 1180], 8); sekil(rr(-1220, 1166, 3520, 28, 6), '#a0703e', 6);
  for (let x = -1200; x < 2300; x += 160) cizgi([x, 1194, x, 1520], 4, 'rgba(90,50,20,0.3)');
  q.fillStyle = '#a8784a'; q.fillRect(-1200, 1520, 3480, 1300); cizgi([-1200, 1520, 2300, 1520], 8);
  q.strokeStyle = 'rgba(80,45,20,0.28)'; q.lineWidth = 4; for (let y = 1600; y < 2800; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  cerceve(fx, 640, 260, 320, '#8a6a4a', () => { q.fillStyle = '#e8c9b8'; q.fillRect(fx - 140, 470, 280, 340); permaKafa(fx, 650, 92); q.fillStyle = '#34343c'; q.fillRect(fx - 90, 750, 180, 70); });
}
const elAyna = () => { q.save(); q.rotate(-0.15); sekil(rr(-14, -10, 28, 110, 10), '#c87a9a', 6); sekil(el(0, -90, 70, 82), '#d88aaa', 8); sekil(el(0, -90, 46, 56), '#e8a8c0', 4); q.restore(); };
function kuafor() {
  q.fillStyle = '#e9dcc0'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = '#f2ece0'; q.fillRect(-1200, 560, 3480, 960); q.strokeStyle = 'rgba(160,140,110,0.45)'; q.lineWidth = 4;
  for (let y = 560; y < 1520; y += 70) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2280, y); q.stroke(); for (let x = -1200 + ((y - 560) / 70 % 2) * 50; x < 2280; x += 100) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + 70); q.stroke(); } }
  sekil(rr(170, 280, 740, 560, 40), '#c48a4e', 10); sekil(rr(200, 310, 680, 500, 24), '#c6d6dc', 5);
  q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.moveTo(280, 790); q.lineTo(430, 330); q.lineTo(490, 330); q.lineTo(340, 790); q.closePath(); q.fill();
  sekil(rr(980, 760, 320, 24, 6), '#b07a42', 6);
  for (const [x, h, c] of [[1010, 90, '#d86a8a'], [1060, 120, '#6aa8c8'], [1110, 80, '#e8c060'], [1155, 110, '#8ac06a']]) { sekil(rr(x, 760 - h, 36, h, 10), c, 5); sekil(rr(x + 10, 760 - h - 18, 16, 20, 4), '#3a3a42', 4); }
  sekil(rr(-180, 1000, 30, 640, 10), '#9aa0a8', 6); sekil(el(-160, 900, 150, 120), '#e8d0d8', 9); sekil(el(-160, 960, 110, 50), '#c8b0b8', 6);
  q.fillStyle = '#d6bd8f'; q.fillRect(-1200, 1520, 3480, 1300); cizgi([-1200, 1520, 2300, 1520], 8);
  q.strokeStyle = 'rgba(120,90,50,0.3)'; q.lineWidth = 4;
  for (let y = 1600; y < 2800; y += 110) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  for (let i = -16; i <= 16; i++) { q.beginPath(); q.moveTo(540 + i * 150, 1520); q.lineTo(540 + i * 260, 2800); q.stroke(); }
  sekil(rr(380, 800, 320, 620, 110), '#8a3a4a');
  sekil(rr(340, 1400, 400, 86, 40), '#8a3a4a');
  sekil(rr(520, 1486, 40, 120, 6), '#9aa0a8', 6); sekil(el(540, 1616, 150, 26), '#9aa0a8', 6);
}
function yol() {
  gok('#b8ccd0', '#ece2c8', 1300);
  for (const [x, y, s] of [[-200, 380, 0.9], [700, 260, 1.1], [1500, 420, 0.8], [2400, 300, 1]]) bulut(x, y, s);
  q.fillStyle = '#a8b886'; q.fillRect(-1200, 1240, 4600, 1600); cizgi([-1200, 1240, 3400, 1240], 8);
  for (const [x, s] of [[-500, 0.8], [250, 0.7], [1500, 0.9], [2300, 0.75], [3000, 0.8]]) agac(x, 1260, s, '#86a066');
  q.fillStyle = '#c8b898'; q.fillRect(-1200, 1560, 4600, 260); cizgi([-1200, 1560, 3400, 1560], 7); cizgi([-1200, 1820, 3400, 1820], 7);
  q.fillStyle = '#ece2c8'; for (let x = -1200; x < 3400; x += 200) q.fillRect(x, 1684, 110, 14);
  const tx = 330; sekil(rr(tx - 14, 1180, 28, 420, 8), '#8a6a4a', 6);
  sekil(() => { q.moveTo(tx - 190, 1100); q.lineTo(tx + 150, 1100); q.lineTo(tx + 200, 1160); q.lineTo(tx + 150, 1220); q.lineTo(tx - 190, 1220); q.closePath(); }, '#e8c060', 8);
  yazi('PERMA', tx - 10, 1162, { px: 66, renk: '#5a3a2a', cizgi: 0 });
}

// ---------- çekimler ----------
// 1 — "Ay hatırlıyorsunuz değil mi?"  (mutfakta, eller önde)
CK.giris = (s) => { mutfak2(); ORTA(s.p); kiz({ ifade: 'mutlu', basEgim: Math.sin(T * 2.4) * 0.05 + 0.04, bak: [0, 0] }); };
// 2 — "Ben bir dönem saçıma perma yaptırmıştım."  (kuaförde saç perma olur)
CK.perma1 = (s) => {
  kuafor(); kam([540, 1220, 1.12], [540, 1214, 1.16], s.p);
  const tp = kz('perma'), oldu = T > tp + 0.12;
  const o = { x: 540, otur: 1, agiz: 0, bak: [0, 0], kolR: { h: [-40, -470] }, kolL: oldu ? { h: [160, -760] } : { h: [40, -470] }, elL: oldu ? elAyna : null };
  if (oldu) kizp({ ...o, ifade: 'mutlu', ikon: [['kalp', tp + 0.3]] }); else kiz({ ...o, ifade: 'normal' });
  ustte(() => puf(540, 940, tp, 160));
};
// 3 — "Ne kadar hayatımın en kötü kararlarından biriydi"  (KÖTÜ KARAR SKALASI)
CK.perma2 = (s) => {
  mutfak2(); ORTA(s.p);
  const tk = kz('kötü'), v = anahtar([[s.c.a + 0.2, 0.08], [tk, 0.3], [tk + 0.6, 0.94]], T);
  kizp({ ifade: T < tk ? 'normal' : 'uzgun', bak: [0, 0], basEgim: -0.03 });
  POST.ekran = () => skala(540, 300, 0.95, v, 'KÖTÜ KARAR SKALASI', geri((T - s.c.a - 0.1) / 0.35));
};
// 4 — "ve yaptım."
CK.yaptim = (s) => {
  mutfak2(); YAKIN(s.p);
  const ty = kz('yaptım');
  kizp({ ifade: T < ty ? 'uzgun' : 'mahcup', ter: T > ty ? 1 : 0, bak: [0, 0], basEgim: T > ty ? Math.sin((T - ty) * 5) * 0.06 : 0 });
};
// 5 — "Neyse, Allah'tan ondan daha kötü kararlar verdik"  (skala patlar)
CK.neyse = (s) => {
  mutfak2(); ORTA(s.p);
  const tn = kz('neyse'), tk = kz('kötü'), sall = T > tn - 0.1 && T < tn + 0.7;
  kiz({ ifade: T < tk ? 'mahcup' : 'sasir', kolL: sall ? { h: [170 + Math.sin(T * 16) * 45, -690] } : KOL.el[1], bak: [0, 0] });
  const v = anahtar([[tk - 0.3, 0.3], [tk + 0.5, 1.2]], T);
  if (T > tk - 0.3) POST.ekran = () => skala(540, 300, 0.95, v, 'KÖTÜ KARAR SKALASI', geri((T - tk + 0.3) / 0.3));
};
// 6 — "de o biraz gölgede kaldı."  (duvardaki perma fotoğrafı gölgede kalır)
CK.golge = (s) => {
  koridor(720); kam([560, 1140, 1.0], [560, 1130, 1.03], s.p);
  kiz({ x: 330, ifade: 'supheli', bak: [1, -0.5] });
  const tg = kz('gölgede'), k = anahtar([[tg - 0.25, 0], [tg + 0.45, 1]], T);
  if (k > 0) { q.save(); q.beginPath(); q.rect(570, 460, 300, 360); q.clip(); q.fillStyle = 'rgba(30,18,18,0.72)'; q.beginPath(); q.ellipse(440 + k * 280, 640, 170 + k * 120, 300, 0, 0, TAU); q.fill(); q.restore(); }
};
// 7 — "Çok şükür. Hıhı."
CK.sukur = (s) => {
  mutfak2(); YAKIN(s.p);
  const th = kz('hıhı');
  kiz({ ifade: T < th ? 'keyif' : 'gurur', kolR: KOL.dua[0], kolL: KOL.dua[1], basEgim: T > th ? Math.sin((T - th) * 14) * 0.08 : -0.05 });
};
// 8 — "Valla gerçekten hani ondan daha kötü kararlar vermiş olduğum için hayatımda"  (masada çay)
CK.valla = (s) => {
  mutfak2(); kam([540, 1185, 1.5], [540, 1180, 1.54], s.p);
  kiz({ otur: 1, ifade: 'normal', basEgim: Math.sin(T * 1.8) * 0.05, kolR: masaEl('KIZ', 540, 500), kolL: konusuyor() ? anlat(1) : masaEl('KIZ', 540, 600) });
  masaOrtu(90, 990); bardak(450);
};
// 9 — "böyle perma çok geride kaldı."  (perma tabelası geride kalır)
CK.geride = (s) => {
  yol(); kam([600, 1240, 1.05], [1040, 1240, 1.05], s.p, (x) => x);
  kiz({ x: 560 + S.u * 520, y: 1700, agiz: 0, ifade: 'mutlu', yuru: T * 9, kolR: [0.15 + Math.sin(T * 9) * 0.35, 0.3], kolL: [0.15 - Math.sin(T * 9) * 0.35, 0.3], bak: [1, 0] });
};
// 10 — "Yani perma yaptırmış olduğum o kötü günlerim."  (başında kara bulut)
CK.gunler = (s) => {
  mutfak2(); ORTA(s.p);
  kizp({ ifade: 'uzgun', bak: [0, 0.2], basEgim: -0.05 });
  const g = kis((T - s.c.a - 0.2) / 0.8);
  ustte(() => firtina(545, 560, 1.15, g));
};
// 11 — "Çok daha berbat kararlar var çünkü bildiğiniz üzere."
CK.berbat = (s) => {
  mutfak2(); YAKIN(s.p);
  const tb = kz('berbat'), tc = kz('çünkü');
  kiz({ ifade: T < tc ? 'mahcup' : 'supheli', ter: T > tb ? 1 : 0, bak: T > tc ? [0.5, 0] : [0, 0], basEgim: Math.sin(T * 1.7) * 0.05 });
  if (T > tb) POST.ekran = () => skala(900, 190, 0.38, 1.2, 'KARAR', geri((T - tb) / 0.3));
};
// 12 — kahkaha
CK.gul = (s) => {
  mutfak2(); ORTA(s.p);
  kiz({ ifade: 'keyif', agiz: 0, kolR: KOL.gobek[0], kolL: KOL.gobek[1], zipla: Math.abs(Math.sin(T * 13)) * 10, basEgim: Math.sin(T * 6.5) * 0.08 });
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
