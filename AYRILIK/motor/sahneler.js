// AYRILIK — sahneler (referans: mutfak, tam boy)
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
const KX = 330, EX = 760;   // kız ve Enes'in yeri
const kiz = (o = {}) => kisi('KIZ', { s: SB, x: KX, agiz: ag('KIZ'), kolR: KOL.el[0], kolL: KOL.el[1], bak: [1, 0], ...o });
const enes = (o = {}) => kisi('ENES', { s: SB, x: EX, agiz: 0, kolR: KOL.el[0], kolL: KOL.el[1], bak: [-1, 0], ...o });
KOL.el = [{ h: [-34, -500] }, { h: [34, -500] }];
const ovus = () => { const d = Math.sin(T * 11) * 22; return [{ h: [-30 + d, -540] }, { h: [30 + d, -540] }]; };
const GENIS = (p) => kam([545, 1160, 0.95], [545, 1156, 0.98], p);
const YAKIN = (x, p, y = 1060) => kam([x, y, 1.75], [x, y - 6, 1.8], p);

function yatakOdasi() {   // gece, mavi puantiyeli duvar, pencerede ay
  q.fillStyle = '#9fb0c8'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = -760; y < 1200; y += 90) for (let x = -1200 + ((y / 90) % 2 ? 45 : 0); x < 2300; x += 90) { q.beginPath(); q.arc(x, y, 6, 0, TAU); q.fill(); }
  // pencere
  sekil(rr(760, 220, 320, 380, 6), '#e8dcc0'); q.fillStyle = '#1e2a48'; q.fillRect(780, 240, 280, 340);
  q.fillStyle = '#f6eeb8'; q.beginPath(); q.arc(990, 310, 34, 0, TAU); q.fill(); q.fillStyle = '#1e2a48'; q.beginPath(); q.arc(1004, 300, 30, 0, TAU); q.fill();
  q.fillStyle = '#f6eeb8'; for (const [x, y] of [[820, 290], [880, 380], [940, 470], [1030, 430], [850, 520]]) yildiz(x, y, 8, 4);
  cizgi([920, 240, 920, 580], 10, '#e8dcc0'); cizgi([780, 410, 1060, 410], 10, '#e8dcc0'); q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(780, 240, 280, 340);
  sekil(rr(730, 190, 40, 470, 8), '#c8a060', 6);
  q.fillStyle = '#c8b890'; q.fillRect(-1200, 1300, 3480, 1500); cizgi([-1200, 1300, 2300, 1300], 8);
  // başlık + yastık
  sekil(rr(250, 620, 580, 520, 30), '#8a5a32'); sekil(rr(280, 650, 520, 120, 20), '#9e6a3e', 5);
  sekil(rr(340, 780, 400, 230, 60), '#f6f2ea');
  // komodin + çalar saat
  sekil(rr(-40, 1040, 230, 300, 10), '#9e6a3e'); sekil(rr(-20, 1100, 190, 18, 6), '#7a4e2a', 4);
  sekil(el(75, 990, 50, 50), '#d8473a'); sekil(el(75, 990, 36, 36), '#fbf7ee', 4); cizgi([75, 990, 75, 966], 5); cizgi([75, 990, 92, 998], 5);
  for (const sx of [-1, 1]) sekil(el(75 + sx * 34, 946, 14, 10), '#d8473a', 4);
}
function yorgan() {   // karakterin önüne çizilir
  ustte(() => {
    sekil(rr(230, 1060, 620, 700, 30), '#5a7ab8');
    q.save(); q.beginPath(); q.roundRect(230, 1060, 620, 700, 30); q.clip(); q.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 260; x < 860; x += 90) q.fillRect(x, 1060, 36, 700); q.restore();
    sekil(rr(222, 1040, 636, 80, 30), '#f6f2ea');
  });
}

// ---------- çekimler ----------
// 1 — "Sana şey diyeyim mi?"  (tatlı tatlı başlıyor)
CK.giris = (s) => { mutfak2(); GENIS(s.p); kiz({ ifade: 'mutlu', basEgim: 0.06 }); enes({ ifade: 'mutlu' }); };
// 2 — "Allah senin belanı versin."
CK.bela = (s) => {
  mutfak2(); YAKIN(KX, s.p);
  const tb = kz('belanı');
  kiz({ ifade: 'kizgin', bak: [0.6, 0], kolL: T > tb - 0.2 ? { h: [175, -640 + Math.sin(T * 12) * 14] } : KOL.el[1], ikon: T > tb ? [['sinir', tb]] : null });
};
// 3 — "Ömür boyu inşallah mutlu olursun."  (Enes rahatlıyor)
CK.mutlu = (s) => {
  mutfak2(); YAKIN(EX, s.p, 1030);
  const tm = kz('mutlu');
  enes({ ifade: T < tm ? 'normal' : 'gurur', bak: [-0.5, 0], basEgim: Math.sin(T * 2) * 0.05, ikon: T > tm ? [['kalp', tm]] : null });
};
// 4 — "Ben dilerim Allah'tan bu gece yatarsın,"
CK.dilerim = (s) => { mutfak2(); YAKIN(KX, s.p); const o = ovus(); kiz({ ifade: 'supheli', bak: [0.5, 0], kolR: o[0], kolL: o[1], basEgim: -0.05 }); };
// 5 — "sabaha kalkamazsın inşallah."  (Enes mışıl mışıl uyuyor)
CK.yatak = (s) => {
  yatakOdasi(); kam([540, 1000, 1.35], [540, 990, 1.42], s.p);
  enes({ x: 540, y: 1640, ifade: 'uyku', bak: [0, 0], basEgim: 0.12 + Math.sin(T * 1.5) * 0.03 });
  yorgan();
  ustte(() => { for (let i = 0; i < 3; i++) { const v = (T * 0.6 + i / 3) % 1; q.globalAlpha = Math.min(1, (1 - v) * 2.5); yazi('Z', 700 + v * 90 + i * 10, 760 - v * 220, { px: 56 + i * 14, renk: '#fbf7ee', cizgi: 10, rot: -0.2 }); } q.globalAlpha = 1; });
  POST.tvIsik = 0;
};
// 6 — "Cesedin çıkar,"  (Enes korkuyor)
CK.korku = (s) => { mutfak2(); YAKIN(EX, s.p, 1030); enes({ ifade: 'korku', ter: 1, titre: 0.6, bak: [-0.6, 0], ikon: [['!', s.c.a + 0.1]] }); };
// 7 — "ölürsün Enes."  (SİNİR SKALASI son noktada)
CK.skala = (s) => {
  mutfak2(); kam([KX + 40, 1200, 1.3], [KX + 40, 1194, 1.34], s.p);
  kiz({ ifade: 'kizgin', titre: 0.5, bak: [0.6, 0], kolR: [{ h: [-80, -470] }][0], kolL: [1.5 + Math.sin(T * 12) * 0.08, 0.2], ikon: [['sinir', s.c.a]] });
  const v = anahtar([[s.c.a, 0.6], [s.c.a + 0.5, 1.15]], T);
  POST.ekran = () => skala(540, 300, 0.95, v, 'SİNİR SKALASI', geri((T - s.c.a) / 0.3));
};
// 8 — "Duyuyor musun beni?"  (üstüne yürüyor)
CK.duyuyor = (s) => {
  mutfak2(); GENIS(s.p);
  const g = yum((T - s.c.a) / 0.6);
  kiz({ x: lerp(KX, 400, g), ifade: 'kizgin', kolL: [1.55 + Math.sin(T * 10) * 0.08, 0.1], yuru: g < 1 ? T * 10 : null, ikon: [['sinir', s.c.a]] });
  enes({ ifade: 'sasir', egim: 0.06, bak: [-1, 0], ter: 1 });
};
// 9 — "Yazıklar olsun sana ben diyeyim."  (kollarını bağlayıp arkasını döner)
CK.yazik = (s) => {
  mutfak2(); GENIS(s.p);
  const ty = kz('yazıklar');
  kiz({ x: 400, ifade: 'kizgin', bak: T > ty + 0.3 ? [-1, -0.3] : [1, 0], kolR: T > ty + 0.3 ? { h: [60, -560] } : KOL.el[0], kolL: T > ty + 0.3 ? { h: [-60, -580] } : [1.5, 0.15], basEgim: T > ty + 0.3 ? -0.12 : 0 });
  enes({ ifade: 'mahcup', ter: 1, bak: [-1, 0] });
  ustte(() => firtina(385, 600, 1.0, kis((T - ty - 0.3) / 0.5)));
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
