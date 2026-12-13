// DUA — sahneler (referans: ev, tam boy)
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
// para destesi / banknot
function banknot(x, y, a = 0, s = 1) {
  q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s);
  sekil(rr(-70, -36, 140, 72, 8), '#9cc48a', 6); q.lineWidth = 4; q.strokeStyle = '#4a7a3a'; q.strokeRect(-56, -24, 112, 48);
  q.fillStyle = '#4a7a3a'; q.beginPath(); q.arc(0, 0, 15, 0, TAU); q.fill();
  q.restore();
}
function desteler(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  for (const [dx, n] of [[-110, 5], [0, 7], [110, 4]]) for (let i = 0; i < n; i++) { sekil(rr(dx - 70, -i * 22 - 30, 140, 30, 6), i % 2 ? '#8ab87a' : '#9cc48a', 5); if (i === n - 1) { q.fillStyle = '#e8d080'; q.fillRect(dx - 14, -i * 22 - 30, 28, 30); } }
  q.restore();
}
function ev(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(rr(-120, -150, 240, 150, 4), '#e8d8b8');
  sekil(() => { q.moveTo(-150, -140); q.lineTo(0, -260); q.lineTo(150, -140); q.closePath(); }, '#c25a3c');
  sekil(rr(-28, -84, 56, 84, 4), '#8a5a3a', 6);
  for (const sx of [-1, 1]) { sekil(rr(sx * 78 - 26, -120, 52, 46, 4), '#9ac4d8', 5); cizgi([sx * 78, -120, sx * 78, -74], 4); }
  q.restore();
}
function oto(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  sekil(() => { q.moveTo(-170, -30); q.lineTo(-160, -80); q.lineTo(-90, -90); q.lineTo(-50, -150); q.lineTo(70, -150); q.lineTo(120, -90); q.lineTo(170, -80); q.lineTo(175, -30); q.closePath(); }, '#c8433a');
  sekil(() => { q.moveTo(-36, -136); q.lineTo(0, -136); q.lineTo(0, -94); q.lineTo(-70, -94); q.closePath(); }, '#bcd8e4', 5);
  sekil(() => { q.moveTo(14, -136); q.lineTo(62, -136); q.lineTo(96, -94); q.lineTo(14, -94); q.closePath(); }, '#bcd8e4', 5);
  for (const dx of [-100, 100]) { sekil(el(dx, -26, 36, 36), '#2a2a2e', 7); sekil(el(dx, -26, 14, 14), '#b8b8c0', 4); }
  q.restore();
}
function paraYagmuru(n = 22, on = 0) {
  for (let i = 0; i < n; i++) {
    const hz = 0.3 + (i * 37 % 11) / 22, v = (T * hz + i * 0.137) % 1;
    const x = 120 + (i * 173) % 860 + Math.sin(T * 2 + i) * 40, y = 400 + v * 1300;
    if (on && x > 300 && x < 780) continue;
    banknot(x, y, Math.sin(T * 3 + i * 1.7) * 0.8, 0.9);
  }
}

let AX = 540;
const adam = (o = {}) => kisi('ADAM', { s: SB, x: AX, agiz: ag('ADAM'), kolR: KOL.el[0], kolL: KOL.el[1], ...o });
KOL.el = [{ h: [-34, -520] }, { h: [34, -520] }];
const ACIK = [{ h: [-165, -690] }, { h: [165, -690] }];          // avuçlar yukarı
const ovus = () => { const d = Math.sin(T * 11) * 26; return [{ h: [-34 + d, -560] }, { h: [34 + d, -560] }]; };
const konusuyor = () => ag('ADAM') > 0.05;
const ORTA = (p, x = 540) => kam([x, 1160, 1.1], [x, 1154, 1.14], p);
const YAKIN = (p, x = 540) => kam([x, 1000, 1.75], [x, 994, 1.8], p);

function kapiliDuvar(dx, acik) {   // koridor: duvar kâğıdı, lambri, kapı (açılınca ışık)
  q.fillStyle = '#e6d6b6'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(150,110,60,0.10)'; for (let y = -760; y < 1200; y += 120) for (let x = -1200 + ((y / 120) % 2 ? 60 : 0); x < 2300; x += 120) { q.beginPath(); q.moveTo(x, y - 34); q.lineTo(x + 26, y); q.lineTo(x, y + 34); q.lineTo(x - 26, y); q.closePath(); q.fill(); }
  q.fillStyle = '#b98a58'; q.fillRect(-1200, 1180, 3480, 340); cizgi([-1200, 1180, 2300, 1180], 8); sekil(rr(-1220, 1166, 3520, 28, 6), '#a0703e', 6);
  for (let x = -1200; x < 2300; x += 160) cizgi([x, 1194, x, 1520], 4, 'rgba(90,50,20,0.3)');
  q.fillStyle = '#a8784a'; q.fillRect(-1200, 1520, 3480, 1300); cizgi([-1200, 1520, 2300, 1520], 8);
  q.strokeStyle = 'rgba(80,45,20,0.28)'; q.lineWidth = 4; for (let y = 1600; y < 2800; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
  // kapı
  const x0 = dx - 150, y0 = 760, w = 300, h = 760;
  sekil(rr(x0 - 34, y0 - 34, w + 68, h + 34, 6), '#8a5a32');
  q.fillStyle = acik > 0 ? '#fff1c4' : '#5a3a22'; q.fillRect(x0, y0, w, h);
  if (acik > 0) {
    q.fillStyle = `rgba(255,236,170,${0.55 * acik})`; q.beginPath(); q.moveTo(x0, y0 + h); q.lineTo(x0 + w, y0 + h); q.lineTo(x0 + w + 260 * acik, 2000); q.lineTo(x0 - 260 * acik, 2000); q.closePath(); q.fill();
    q.save(); q.globalCompositeOperation = 'screen'; const g = q.createRadialGradient(dx, y0 + h / 2, 40, dx, y0 + h / 2, 600); g.addColorStop(0, `rgba(255,230,160,${0.6 * acik})`); g.addColorStop(1, 'rgba(255,230,160,0)'); q.fillStyle = g; q.fillRect(dx - 700, y0 - 300, 1400, 1400); q.restore();
  }
  const kw = w * (1 - acik * 0.82);
  sekil(rr(x0, y0, kw, h, 4), '#9a6a3e', 7);
  if (kw > 80) { q.lineWidth = 5; q.strokeStyle = 'rgba(60,30,10,0.4)'; q.strokeRect(x0 + kw * 0.15, y0 + 60, kw * 0.7, 260); q.strokeRect(x0 + kw * 0.15, y0 + 400, kw * 0.7, 300); sekil(el(x0 + kw - 34, y0 + 400, 14, 14), '#e8c060', 5); }
  q.lineWidth = 7; q.strokeStyle = CIZ; q.strokeRect(x0, y0, w, h);
}

// ---------- çekimler ----------
// 1 — "İnşallah"  (mutfakta, avuçlar açık)
CK.insallah = (s) => { mutfak2(); ORTA(s.p); adam({ bak: [0, -0.7], ifade: 'normal', kolR: ACIK[0], kolL: ACIK[1] }); POST.nur = anahtar([[0, 0.25], [2.3, 0.6]], T); };
// 2 — "Rabbim her zaman kapısını açıyor."  (kapı açılır, ışık dolar)
CK.kapi = (s) => {
  const tk = kz('kapısını'), a = anahtar([[tk - 0.1, 0], [tk + 0.6, 1]], T);
  kapiliDuvar(800, a); kam([590, 1140, 1.0], [590, 1130, 1.03], s.p);
  adam({ x: 340, bak: [1, -0.2], ifade: a > 0.3 ? 'mutlu' : 'normal', kolR: KOL.el[0], kolL: a > 0.3 ? ACIK[1] : KOL.el[1] });
};
// 3 — "Rabbim sen bana şöyle en güzel, en çıtırından yolla."
CK.yolla = (s) => {
  mutfak2(); ORTA(s.p);
  const tc = kz('çıtırından');
  adam({ bak: T < tc ? [0, -0.5] : [0, 0], ifade: T < tc ? 'normal' : 'mutlu', kolL: konusuyor() ? anlat(1) : ACIK[1], kolR: T < tc ? ACIK[0] : KOL.el[0], basEgim: Math.sin(T * 2.2) * 0.05 });
  POST.nur = 0.4;
};
// 4 — hayal kuruyor
CK.hayal = (s) => { mutfak2(); YAKIN(s.p); adam({ ifade: 'keyif', bak: [0, -0.3], kolR: { h: [-40, -640] }, kolL: { h: [40, -640] }, basEgim: Math.sin(T * 1.8) * 0.08 }); };
// 5 — "Beyaz tenli olsun,"  (eller ovuşturuluyor)
CK.beyaz = (s) => { mutfak2(); YAKIN(s.p); const o = ovus(); adam({ ifade: 'mutlu', kolR: o[0], kolL: o[1], basEgim: Math.sin(T * 2.6) * 0.05 }); };
// 6 — "güzel kıvamlı olsun,"  (parmak öpücüğü)
CK.kivam = (s) => {
  mutfak2(); YAKIN(s.p);
  const tk = kz('kıvamlı'), k = anahtar([[tk - 0.3, 0], [tk, 1], [tk + 0.35, 1], [tk + 0.7, 0]], T);
  adam({ ifade: k > 0.5 ? 'keyif' : 'mutlu', kolL: { h: [lerp(34, 40, k), lerp(-520, -760, k)] } });
};
// 7 — "çıtır olsun."
CK.citir = (s) => { mutfak2(); ORTA(s.p); const o = ovus(); adam({ ifade: 'mutlu', kolR: o[0], kolL: o[1], zipla: Math.abs(Math.sin(T * 6)) * 10 }); };
// 8 — "Yani en baba iki tane olsa iki tane yeter."  (iki parmak)
CK.iki = (s) => {
  mutfak2(); kam([540, 1150, 1.2], [540, 1040, 1.65], s.p);
  const ti = kz('iki');
  adam({ ifade: T < ti ? 'normal' : 'gurur', kolL: T > ti - 0.2 ? { h: [200, -860] } : (konusuyor() ? anlat(0.8) : KOL.el[1]), basEgim: Math.sin(T * 2) * 0.05 });
  if (T > ti) ustte(() => sesYazi('2', 820, 620, { t0: ti, px: 150 }));
};
// 9 — "İki tane yeter."
CK.yeter = (s) => {
  mutfak2(); YAKIN(s.p);
  const k = Math.max(0, Math.sin((T - s.c.a) * 7));
  adam({ ifade: 'gurur', kolL: { h: [150, lerp(-640, -540, k)] }, basEgim: Math.sin((T - s.c.a) * 7) * 0.1 });
};
// 10 — "Varlığım çok olsun, param tonla olsun."  (düşünce: para)
CK.varlik = (s) => {
  AX = 380; mutfak2(); kam([560, 1080, 1.15], [560, 1076, 1.18], s.p);
  adam({ bak: [0.6, -0.6], ifade: 'keyif', kolR: KOL.el[0], kolL: { h: [40, -640] } });
  const g = geri((T - s.c.a - 0.15) / 0.35);
  ustte(() => dusunce(760, 470, 400, 290, 540, 720, () => { desteler(760, 550, 0.9); if (T > kz('tonla')) for (let i = 0; i < 3; i++) banknot(660 + i * 100, 380 + Math.sin(T * 3 + i) * 10, -0.2 + i * 0.2, 0.6); }, g));
  AX = 540;
};
// 11 — "Evim, arabam hazır olsun."  (düşünce: ev + araba)
CK.ev = (s) => {
  AX = 380; mutfak2(); kam([560, 1080, 1.15], [560, 1076, 1.18], s.p);
  adam({ bak: [0.6, -0.6], ifade: 'mutlu', kolR: KOL.el[0], kolL: { h: [40, -640] } });
  const ta = kz('arabam');
  ustte(() => dusunce(760, 470, 400, 290, 540, 720, () => { ev(T > ta ? 680 : 760, 560, 0.75); if (T > ta) oto(lerp(1060, 860, cik((T - ta) / 0.4)), 570, 0.55); }, 1));
  AX = 540;
};
// 12 — "Tonla para gelsin Ya Rabbim inşallah."  (para yağıyor)
CK.para = (s) => {
  mutfak2(); ORTA(s.p);
  const tp = kz('para');
  if (T > tp) { q.globalAlpha = kis((T - tp) / 0.4); paraYagmuru(22); q.globalAlpha = 1; }
  adam({ ifade: 'mutlu', bak: [0, -0.4], kolR: T > tp ? [2.6 + Math.sin(T * 6) * 0.1, 0.4] : ACIK[0], kolL: T > tp ? [2.6 - Math.sin(T * 6) * 0.1, 0.4] : ACIK[1], zipla: T > tp ? Math.abs(Math.sin(T * 7)) * 12 : 0 });
  if (T > tp) ustte(() => { q.globalAlpha = kis((T - tp) / 0.4); paraYagmuru(30, 1); q.globalAlpha = 1; });
};
// 13 — "Amin."  (elleri yüzüne sürer)
CK.amin = (s) => {
  mutfak2(); YAKIN(s.p);
  const ta = kz('amin'), k = anahtar([[ta - 0.2, 0], [ta + 0.3, 1], [ta + 0.9, 0.1]], T);
  const y = k < 1 ? lerp(-690, -830, kis(k * 1.3)) : -830, yy = T > ta + 0.3 ? lerp(-830, -560, kis((T - ta - 0.3) / 0.6)) : y;
  adam({ ifade: 'keyif', kolR: { h: [lerp(-165, -60, kis(k * 2)), T < ta ? -690 : yy] }, kolL: { h: [lerp(165, 60, kis(k * 2)), T < ta ? -690 : yy] } });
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
