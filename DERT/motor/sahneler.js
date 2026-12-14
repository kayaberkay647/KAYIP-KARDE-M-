// DERT — sahneler (çay bahçesi masası)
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
// ===== DERT: çay bahçesi masası, dört karakter =====
const GY = 1330, TY = 1215, SZ = SB * 0.88;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const SEAT = { ARK1: 150, HALK1: 395, ARK2: 640, DERT1: 885 };
const oturan = (ad, o = {}) => kisi(ad, { x: SEAT[ad], y: GY, s: SZ, otur: 1, ...tem(o) });
const oe = (ad, wx, wy) => hedef(SEAT[ad], GY, SZ * KAR[ad].boy, wx, wy, 1);
const sl = (u, a, b) => yum((u - a) / (b - a));
const gez = (ad, x0, x1, p, o = {}) => {
  const mv = p > 0.001 && p < 0.999, sw = Math.sin(T * 10), yon = x1 >= x0 ? 1 : -1;
  return kisi(ad, { x: lerp(x0, x1, p), y: GY, s: SB, yuru: mv ? T * 10 : null, kolR: mv ? [0.16 + sw * 0.35, 0.1] : [0.12, 0.08], kolL: mv ? [0.16 - sw * 0.35, 0.1] : [0.12, 0.08], egim: mv ? 0.03 * yon : 0, ...tem(o) });
};
const ye = (ad, x, wx, wy, s = SB) => hedef(x, GY, s * KAR[ad].boy, wx, wy);

// ---------- çizimler ----------
function sandalye(x) { sekil(rr(x - 140, 900, 280, 330, 22), '#a8784a', 8); for (let i = -1; i <= 1; i++) cizgi([x + i * 84, 920, x + i * 84, 1210], 6, '#8a5a32'); }
function masaCay(x0, x1) {
  sekil(rr(x0, TY, x1 - x0, 420, 8), '#fbf7ee', 8);
  q.save(); q.beginPath(); q.roundRect(x0 + 4, TY + 4, x1 - x0 - 8, 412, 6); q.clip();
  q.fillStyle = '#efc2b8'; for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < 20; xx++) if ((xx + yy) % 2 === 0) q.fillRect(x0 + xx * 56, TY + yy * 56, 56, 56);
  q.restore();
  sekil(rr(x0 - 16, TY - 26, x1 - x0 + 32, 36, 10), '#b0804e', 8);
  for (const x of [215, 460, 705, 950]) caybardak(x, TY - 22, 1.0);
  sekil(el(560, TY - 30, 70, 16), '#fff', 6); for (const [dx, dy] of [[-30, -16], [6, -22], [38, -14]]) sekil(el(560 + dx, TY - 30 + dy, 26, 12), '#e0a24a', 5);
}
function masa4(o = {}, kimler = Object.keys(SEAT)) {
  for (const ad of kimler) if (o[ad] !== null) { sandalye(SEAT[ad]); oturan(ad, { ifade: 'normal', ...(o[ad] || {}) }); }
  ustte(() => masaCay(30, 1010));
}
function cayArka() {
  gok('#e2a98a', '#f5dcb8', 1235);
  q.fillStyle = 'rgba(255,255,255,0.18)'; q.beginPath(); q.arc(180, 760, 260, 0, TAU); q.fill();
  for (const [x, w, h, r] of [[-120, 240, 230, '#d7a48c'], [140, 200, 300, '#c98f80'], [350, 260, 200, '#d7a48c'], [640, 220, 280, '#c98f80'], [850, 260, 220, '#d7a48c'], [1100, 200, 260, '#c98f80']]) {
    sekil(rr(x, 1020 - h, w, h, 0), r, 6); sekil(() => { q.moveTo(x - 14, 1020 - h); q.lineTo(x + w / 2, 1020 - h - 70); q.lineTo(x + w + 14, 1020 - h); q.closePath(); }, '#a85f58', 6);
    for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) sekil(rr(x + 36 + k * (w / 2 - 20), 1020 - h + 50 + m * 90, 36, 50, 4), '#fbe8a8', 5);
  }
  agac(60, 1235, 1.1, '#5e8a56'); agac(1030, 1235, 1.05, '#5e8a56');
  zeminSerit('#bf9f7c', 1235);
  q.strokeStyle = 'rgba(120,90,60,0.25)'; q.lineWidth = 4; for (let y = 1300; y < 1930; y += 80) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  q.beginPath(); for (let x = -100; x <= 1180; x += 20) { const y = 200 + 100 * (1 - Math.pow((x - 540) / 640, 2)); if (x === -100) q.moveTo(x, y); else q.lineTo(x, y); } q.lineWidth = 5; q.strokeStyle = CIZ; q.stroke();
  for (let x = -60; x <= 1140; x += 80) { const y = 200 + 100 * (1 - Math.pow((x - 540) / 640, 2)) + 16; q.fillStyle = 'rgba(255,230,140,0.4)'; q.beginPath(); q.arc(x, y, 30, 0, TAU); q.fill(); sekil(el(x, y, 13, 16), '#ffe58a', 5); }
}
function kronometre(cx, cy, s, ilerleme, cal = 0, yaz = '3 DK') {
  q.save(); q.translate(cx + (cal ? Math.sin(T * 40) * 5 : 0), cy); q.scale(s, s);
  sekil(rr(-18, -150, 36, 34, 8), '#8a8a94', 6);
  sekil(el(0, 0, 112, 112), '#fbf7ee', 9);
  const a = -PI / 2 + ilerleme * TAU;
  q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, 100, -PI / 2, a); q.closePath(); q.fillStyle = 'rgba(216,57,46,0.28)'; q.fill();
  for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * TAU / 12); cizgi([0, -96, 0, -80], 5); q.restore(); }
  cizgi([0, 0, Math.cos(a) * 74, Math.sin(a) * 74], 8, '#d8392e'); sekil(el(0, 0, 10, 10), '#3a2a22', 4);
  if (cal) for (const sx of [-1, 1]) { cizgi([sx * 134, -100, sx * 166, -132], 7); cizgi([sx * 146, -56, sx * 184, -66], 7); }
  if (yaz) yazi(yaz, 0, 152, { px: 44, renk: '#fff', cizgi: 10 });
  q.restore();
}
function yagmurBulut(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (let i = 0; i < 6; i++) { const v = (T * 1.4 + i * 0.37) % 1; q.fillStyle = '#6aa8e0'; q.beginPath(); q.ellipse(-90 + i * 36, 30 + v * 110, 7, 14, 0, 0, TAU); q.fill(); }
  q.beginPath(); for (const [a, b, r] of [[-80, 0, 44], [-20, -26, 56], [44, -8, 50], [90, 8, 36], [0, 14, 52]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } q.lineWidth = 9; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#7a8090'; q.fill();
  yazi('DERT', 0, 4, { px: 40, renk: '#fff', cizgi: 8 });
  q.restore();
}
function sepet(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  cizgi([-110, -110, -80, -110, -60, -20], 9); cizgi([-60, -20, 80, -20], 9);
  sekil(() => { q.moveTo(-84, -100); q.lineTo(100, -100); q.lineTo(76, -26); q.lineTo(-60, -26); q.closePath(); }, '#dfe6ee', 7);
  q.strokeStyle = CIZ; q.lineWidth = 4; for (let i = -2; i <= 2; i++) { q.beginPath(); q.moveTo(i * 36 + 8, -98); q.lineTo(i * 30 + 8, -28); q.stroke(); }
  sekil(el(-40, 6, 14, 14), '#3a3a44', 5); sekil(el(56, 6, 14, 14), '#3a3a44', 5);
  sekil(rr(-30, -150, 40, 50, 8), '#f0a050', 5); sekil(rr(30, -142, 34, 42, 8), '#9ac8e8', 5);
  q.restore();
}
function esyaKutusu(cx, by, k = 1) {
  q.save(); q.translate(cx, by); q.scale(k, k);
  cizgi([60, -130, 60, -210], 8, '#3f7a44'); for (const [dx, dy, a] of [[40, -230, -0.7], [60, -250, 0], [82, -230, 0.7]]) { q.save(); q.translate(dx + 20, dy + 20); q.rotate(a); sekil(el(0, 0, 18, 42), '#5e9a56', 5); q.restore(); }
  sekil(rr(-80, -200, 70, 70, 8), '#fbf7ee', 6); sekil(el(-45, -170, 18, 18), '#e0a24a', 4);
  sekil(rr(-110, -150, 40, 30, 8), '#fff', 6);
  sekil(rr(-125, -130, 250, 130, 8), '#c2985e', 8); cizgi([-125, -86, 125, -86], 5, '#9a7440');
  sekil(() => { q.moveTo(-125, -130); q.lineTo(-165, -170); q.lineTo(-120, -190); q.closePath(); }, '#d0a86a', 6);
  q.restore();
}
function sapka(x, y, k = 1) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(() => { q.moveTo(-70, -58); q.lineTo(-50, 0); q.quadraticCurveTo(0, 16, 50, 0); q.lineTo(70, -58); q.closePath(); }, '#8a5a3a', 8);
  sekil(el(0, -58, 70, 22), '#4a2e1e', 8);
  q.restore();
}
function kurus(x, y, r = 14) { sekil(el(x, y, r, r), '#f0c040', 5); q.strokeStyle = 'rgba(160,110,20,0.7)'; q.lineWidth = 3; q.beginPath(); q.arc(x, y, r * 0.55, 0, TAU); q.stroke(); }
function banknot(x, y, a = 0, s = 1) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s);
  sekil(rr(-70, -36, 140, 72, 8), '#9cc48a', 6); q.lineWidth = 4; q.strokeStyle = '#4a7a3a'; q.strokeRect(-56, -24, 112, 48);
  q.fillStyle = '#4a7a3a'; q.beginPath(); q.arc(0, 0, 15, 0, TAU); q.fill(); q.restore();
}
function cuzdanProp() {
  sekil(rr(-72, -104, 144, 110, 12), '#8a5a32', 8);
  sekil(rr(-72, -104, 66, 76, 8), '#e8d8b8', 6); sekil(rr(6, -104, 66, 76, 8), '#e8d8b8', 6);
}
function guve(x, y) {
  q.save(); q.translate(x, y); const f = Math.sin(T * 22) * 0.5;
  for (const sx of [-1, 1]) { q.save(); q.scale(sx, 1); q.rotate(-f * 0.6); sekil(() => { q.moveTo(0, 0); q.quadraticCurveTo(30, -40, 56, -10); q.quadraticCurveTo(40, 14, 0, 6); q.closePath(); }, '#d8c8b0', 5); q.restore(); }
  sekil(el(0, 4, 8, 16), '#6a5a48', 4);
  q.restore();
}
function gulus(ts) { for (const [t, x, y, m] of ts) sesYazi(m, x, y, { t0: t, px: 62, rot: x % 2 ? -0.12 : 0.1 }); }

// ================= ÇEKİMLER =================
// 1 — "Erkek erkeğe derdini bile anlatmaz kankasına."
CK.giris = (s) => {
  kam([540, 1120, 0.9], [540, 1112, 0.94], s.p);
  cayArka();
  masa4({
    ARK1: { ifade: 'mutlu', kolL: [0.9 + Math.sin(T * 4) * 0.25, 1.3], bak: [1, 0], zipla: Math.abs(Math.sin(T * 5)) * 4 },
    HALK1: { ifade: 'normal', bak: [1, 0] },
    ARK2: { ifade: 'mutlu', bak: [1, 0], kolR: [0.7 + Math.sin(T * 3.4) * 0.2, 1.3] },
    DERT1: { ifade: 'duz', ter: 1, bak: [-1, 0.2], basEgim: 0.05 },
  });
  const g = geri((s.u - 0.35) / 0.4);
  ustte(() => firtina(780, 600, 1.5, g));
};
// 2 — "Çünkü bilir,"
CK.cunku = (s) => {
  kam([770, 1100, 1.4], [770, 1092, 1.48], s.p);
  cayArka();
  masa4({ ARK2: { ifade: 'normal', bak: [1, 0] }, DERT1: { ifade: 'supheli', bak: [-1, -0.3], ter: 1 } }, ['ARK2', 'DERT1']);
  dusunce(790, 560, 300, 230, 860, 690, () => { q.fillStyle = '#fdeccd'; q.fillRect(500, 300, 600, 600); kronometre(790, 550, 0.55, kis(s.u / 1.0), 0, '3 DK'); }, geri((s.u - 0.25) / 0.35));
};
// 3 — "erkek erkeğe derdini anlattığında"
CK.anlat = (s) => {
  kam([560, 1120, 0.9], [600, 1112, 0.95], s.p);
  cayArka();
  masa4({
    DERT1: { ifade: 'uzgun', agiz: ag('DERT1'), kolL: anlat(1), kolR: [0.15, 0.1], bak: [-1, 0], basEgim: Math.sin(T * 3) * 0.04 },
    ARK2: { ifade: 'normal', bak: [1, 0], basEgim: 0.06 },
    HALK1: { ifade: 'sasir', bak: [1, 0] },
    ARK1: { ifade: 'normal', bak: [1, 0] },
  });
  dusunce(860, 500, 360, 270, 880, 680, () => { q.fillStyle = '#dfe8f2'; q.fillRect(600, 250, 600, 520); yagmurBulut(860, 490, 1.0); }, geri((s.u - 0.3) / 0.35));
};
// 4 — "ilk üç dakika derdine üzülürler."
CK.uzul = (s) => {
  kam([540, 1120, 0.9], [540, 1116, 0.93], s.p);
  cayArka();
  masa4({
    DERT1: { ifade: 'uzgun', basEgim: 0.08, bak: [-1, 0.2] },
    ARK2: { ifade: 'uzgun', gozyasi: true, bak: [1, 0.2], kolL: oe('ARK2', 790, 1040), basEgim: 0.05 },
    HALK1: { ifade: 'uzgun', gozyasi: true, bak: [1, 0.2] },
    ARK1: { ifade: 'uzgun', gozyasi: true, kolR: oe('ARK1', 100, 880), bak: [1, 0.2] },
  });
  ustte(() => { kronometre(200, 360, 0.8, kis(s.u / s.d), 0, '3 DK'); skala(800, 330, 0.55, 0.98, 'ÜZÜNTÜ', 1); });
};
// 5 — "Sonra ortamdaki tüm şakalar"
CK.kahkaha = (s) => {
  kam([540, 1120, 0.9], [520, 1112, 0.94], s.p);
  cayArka();
  const z = Math.abs(Math.sin(T * 9)) * 8;
  masa4({
    ARK1: { ifade: 'keyif', zipla: z, kolL: [0.5, 1.0], titre: 0.25 },
    HALK1: { ifade: 'keyif', zipla: z * 0.8, kolL: oe('HALK1', 640, 960), titre: 0.2 },
    ARK2: { ifade: 'keyif', zipla: z, kolL: oe('ARK2', 850, 960), titre: 0.25 },
    DERT1: { ifade: 'mahcup', ter: 1, basEgim: 0.08, bak: [-1, 0.3] },
  });
  gulus([[s.c.a + 0.1, 200, 640, 'HA HA'], [s.c.a + 0.45, 650, 620, 'HE HE'], [s.c.a + 0.8, 430, 540, 'HA HA!']]);
  ustte(() => { kronometre(200, 330, 0.7, 1, 1, ''); skala(810, 330, 0.55, 0.1 + 0.9 * sl(s.u, 0.1, 1.4), 'ŞAKA', 1); });
};
// 6 — "senin derdin üzerinden döner."
CK.senin = (s) => {
  kam([770, 1100, 1.4], [770, 1092, 1.46], s.p);
  cayArka();
  masa4({ DERT1: { ifade: 'mahcup', ter: 1, basEgim: 0.1, bak: [0, 1] }, ARK2: { ifade: 'keyif', zipla: Math.abs(Math.sin(T * 9)) * 8, kolL: oe('ARK2', 740, 980), titre: 0.2 } }, ['ARK2', 'DERT1']);
  gulus([[s.c.a + 0.1, 520, 690, 'HA HA'], [s.c.a + 0.6, 990, 700, 'HE HE'], [s.c.a + 1.1, 620, 600, 'HA HA!'], [s.c.a + 1.6, 1000, 580, 'HO HO']]);
};
// 7 — "Git de ki "Kanka, ben kovuldum, işsizim." de."
CK.kovuldum = (s) => {
  kam([600, 1115, 0.86], [620, 1110, 0.88], s.p);
  cayArka();
  const sit = s.u < 0.2, pk = sl(s.u, 0.2, 0.9), tk = kz('kovuldum');
  masa4({ DERT1: sit ? { ifade: 'uzgun', bak: [-1, 0] } : null, ARK1: { ifade: 'uzgun', bak: [1, 0] }, HALK1: { ifade: 'sasir', bak: [1, 0] }, ARK2: { ifade: 'sasir', bak: [1, 0] } });
  if (!sit) {
    const x = lerp(885, 1035, pk);
    gez('DERT1', 885, 1035, pk, { ifade: 'uzgun', agiz: ag('DERT1'), kolR: ye('DERT1', x, x - 128, 970), kolL: ye('DERT1', x, x + 128, 970), basEgim: Math.sin(T * 3) * 0.03 });
    ustte(() => esyaKutusu(x, 1020, 0.95));
    sesYazi('KOVULDUM!', 780, 470, { t0: tk, px: 92 });
  }
};
// 8 — "Ah kardeşim, tüh kardeşim."
CK.tuh = (s) => {
  kam([540, 1120, 0.9], [540, 1116, 0.93], s.p);
  cayArka();
  masa4({
    DERT1: { ifade: 'uzgun', gozyasi: true, basEgim: 0.1, bak: [-1, 0.2] },
    ARK2: { ifade: 'uzgun', agiz: ag('ARK2'), kolL: oe('ARK2', 790, 1040), bak: [1, 0.2], basEgim: 0.05 },
    HALK1: { ifade: 'uzgun', gozyasi: true, bak: [1, 0.2] },
    ARK1: { ifade: 'uzgun', gozyasi: true, kolR: oe('ARK1', 100, 880), bak: [1, 0.2] },
  });
  ustte(() => { esyaKutusu(560, TY - 26, 0.6); skala(800, 330, 0.55, 0.98, 'ÜZÜNTÜ', 1); });
};
// 9 — "Üçüncü dakika, "Ya, biri markete gitsin ya."
CK.market = (s) => {
  kam([540, 1120, 0.9], [540, 1112, 0.94], s.p);
  cayArka();
  masa4({
    ARK1: { ifade: 'duz', agiz: ag('ARK1'), bak: [1, 0], kolL: [0.8 + Math.sin(T * 3) * 0.1, 1.4], basEgim: -0.04 },
    HALK1: { ifade: 'normal', bak: [1, 0] }, ARK2: { ifade: 'duz', bak: [1, 0] },
    DERT1: { ifade: 'uzgun', bak: [-1, 0.2], basEgim: 0.08 },
  });
  ustte(() => { kronometre(740, 410, 0.95, 1, 1, '3. DAKİKA'); });
  dusunce(320, 480, 380, 280, 170, 690, () => { q.fillStyle = '#f2e6c8'; q.fillRect(100, 300, 500, 400); sepet(320, 540, 1.1); }, geri((s.u - 0.35) / 0.35));
};
// 10 — "Şu boş lan, şu gitsin."
CK.sugitsin = (s) => {
  kam([540, 1120, 0.9], [560, 1112, 0.94], s.p);
  cayArka();
  masa4({
    ARK1: { ifade: 'duz', agiz: ag('ARK1'), kolL: oe('ARK1', 500, 960), bak: [1, 0] },
    HALK1: { ifade: 'duz', kolL: oe('HALK1', 700, 960), bak: [1, 0] },
    ARK2: { ifade: 'mutlu', kolL: oe('ARK2', 850, 950), bak: [1, 0] },
    DERT1: { ifade: 'korku', bak: [-1, 0], ikon: [['!', s.c.a + 0.25]], titre: 0.15 },
  });
};
// 11 — (kahkaha)
CK.gulus = (s) => {
  kam([540, 1120, 0.9], [530, 1114, 0.93], s.p);
  cayArka();
  const z = Math.abs(Math.sin(T * 9)) * 8;
  masa4({
    ARK1: { ifade: 'keyif', zipla: z, kolL: [0.5, 1.0], titre: 0.25 }, HALK1: { ifade: 'keyif', zipla: z * 0.8, titre: 0.2 },
    ARK2: { ifade: 'keyif', zipla: z, titre: 0.25 }, DERT1: { ifade: 'mahcup', ter: 1, bak: [-1, 0.3], basEgim: 0.08 },
  });
  gulus([[s.c.a + 0.05, 260, 640, 'HA HA'], [s.c.a + 0.3, 560, 560, 'HE HE']]);
};
// 12 — "Boş adamsın oğlum."
CK.bosadam = (s) => {
  kam([272, 1100, 1.4], [272, 1092, 1.46], s.p);
  cayArka();
  masa4({ ARK1: { ifade: 'duz', agiz: ag('ARK1'), kolL: [2.4 + Math.sin(T * 8) * 0.12, 0.4], bak: [1, 0] }, HALK1: { ifade: 'normal', bak: [-1, 0] } }, ['ARK1', 'HALK1']);
};
// 13 — "Oğlum, onun parası yoktur."
CK.cuzdan = (s) => {
  kam([770, 1100, 1.4], [770, 1092, 1.46], s.p);
  cayArka();
  masa4({ ARK2: { ifade: 'duz', bak: [1, 0] }, DERT1: { ifade: 'mahcup', ter: 1, bak: [-1, 0.3], kolL: oe('DERT1', 1000, 930), elL: cuzdanProp } }, ['ARK2', 'DERT1']);
  ustte(() => { const u = s.u; guve(1000 + Math.sin(u * 3) * 30, 790 - u * 40); });
};
// 14 — "Gel lan, para verelim."
CK.parayi = (s) => {
  kam([540, 1150, 0.95], [520, 1142, 0.99], s.p);
  cayArka();
  masa4({
    ARK1: { ifade: 'mutlu', kolL: oe('ARK1', 420, 1010), bak: [1, 0] }, HALK1: { ifade: 'mutlu', kolL: oe('HALK1', 520, 1010), bak: [1, 0] },
    ARK2: { ifade: 'mutlu', agiz: ag('HALK1'), kolR: oe('ARK2', 600, 1010), bak: [-1, 0] }, DERT1: { ifade: 'sasir', bak: [-1, 0] },
  });
  ustte(() => {
    sapka(560, TY - 30, 1.0);
    const kay = [[200, 0.0], [330, 0.15], [610, 0.3], [260, 0.45], [520, 0.6]];
    kay.forEach(([x, d], i) => { const u = s.u - d; if (u < 0) return; const f = kis(u / 0.5); if (f < 1) { if (i % 2) kurus(lerp(x, 560, f), lerp(900, TY - 60, f) - Math.sin(f * PI) * 90, 14); else banknot(lerp(x, 560, f), lerp(900, TY - 90, f) - Math.sin(f * PI) * 90, f * 3, 0.45); } });
    for (let i = 0; i < Math.min(5, Math.floor(s.u / 0.15)); i++) kurus(530 + i * 16, TY - 84, 11);
  });
};
// 15 — "Fakir, gel."
CK.fakir = (s) => {
  kam([540, 1120, 0.9], [580, 1112, 0.94], s.p);
  cayArka();
  const hp = sl(s.u, 0.4, 1.1);
  masa4({
    ARK1: { ifade: 'keyif', bak: [1, 0], titre: 0.2 }, HALK1: { ifade: 'mutlu', bak: [1, 0] },
    ARK2: { ifade: 'mutlu', agiz: ag('HALK1'), kolL: [1.1 + Math.sin(T * 6) * 0.35, 1.3], bak: [1, 0] },
    DERT1: { ifade: 'mahcup', ter: 0, bak: [-1, 0.2], kolR: oe('DERT1', lerp(1000, 830, hp), 1010), basEgim: 0.06 },
  });
  ustte(() => { const x = lerp(560, 820, hp); sapka(x, lerp(TY - 30, TY - 10, hp), 1.0); for (let i = 0; i < 5; i++) kurus(x - 40 + i * 20, lerp(TY - 84, TY - 64, hp), 11); });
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
