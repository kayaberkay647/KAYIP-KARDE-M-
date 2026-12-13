// DUA — sahneler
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
const YAKIN = (cx, p, y = 1150) => kam([cx, y, 1.6], [cx, y - 4, 1.64], p);
const ORTA = (cx, p, y = 1130) => kam([cx, y, 1.2], [cx, y - 4, 1.23], p);
KOL.masa = [{ h: [-135, -480] }, { h: [135, -480] }];
let AX = 540;
const adam = (o = {}) => kisi('ADAM', { s: SB, x: AX, otur: 1, agiz: ag('ADAM'), kolR: KOL.masa[0], kolL: KOL.masa[1], ...o });
const konusuyor = () => ag('ADAM') > 0.05;
const oda = (o = {}) => yayinOda({ duvar: '#b3bfae', rafX: 60, koltuk: '#2e2e34', koltuk2: '#3a6ab8', poster: '#d8c8a8', halka: [930, 300], ...o });
const YAKIN_A = (p) => kam([540, 1140, 1.45], [540, 1136, 1.49], p);
const ORTA_A = (p) => kam([540, 1100, 1.2], [540, 1096, 1.23], p);
const ACIK = [{ h: [-165, -690] }, { h: [165, -690] }];          // avuçlar yukarı
const ovus = () => { const d = Math.sin(T * 11) * 26; return [{ h: [-34 + d, -560] }, { h: [34 + d, -560] }]; };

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

// ---------- çekimler ----------
// 1 — "İnşallah"
CK.insallah = (s) => { oda(); ORTA_A(s.p); adam({ bak: [0, -0.7], ifade: 'normal', kolR: ACIK[0], kolL: ACIK[1] }); POST.nur = anahtar([[0, 0.3], [2.3, 0.7]], T); };
// 2 — "Rabbim her zaman kapısını açıyor."
CK.kapi = (s) => { oda(); YAKIN_A(s.p); adam({ bak: [0, -0.6], ifade: 'gurur', kolR: ACIK[0], kolL: ACIK[1], basEgim: Math.sin(T * 1.5) * 0.04 }); POST.nur = 0.8; };
// 3 — "Rabbim sen bana şöyle en güzel, en çıtırından yolla."
CK.yolla = (s) => {
  oda(); YAKIN_A(s.p);
  const tc = kz('çıtırından');
  adam({ bak: T < tc ? [0, -0.5] : [0, 0], ifade: T < tc ? 'normal' : 'mutlu', kolL: konusuyor() ? anlat(1) : ACIK[1], kolR: T < tc ? ACIK[0] : KOL.masa[0], basEgim: Math.sin(T * 2.2) * 0.05 });
  POST.nur = 0.5;
};
// 4 — hayal kuruyor
CK.hayal = (s) => { oda(); ORTA_A(s.p); adam({ ifade: 'keyif', bak: [0, -0.3], kolR: { h: [-40, -640] }, kolL: { h: [40, -640] }, basEgim: Math.sin(T * 1.8) * 0.08 }); };
// 5 — "Beyaz tenli olsun,"  (eller ovuşturuluyor)
CK.beyaz = (s) => { oda(); YAKIN_A(s.p); const o = ovus(); adam({ ifade: 'mutlu', kolR: o[0], kolL: o[1], basEgim: Math.sin(T * 2.6) * 0.05 }); };
// 6 — "güzel kıvamlı olsun,"  (parmak öpücüğü)
CK.kivam = (s) => {
  oda(); YAKIN_A(s.p);
  const tk = kz('kıvamlı'), k = anahtar([[tk - 0.3, 0], [tk, 1], [tk + 0.35, 1], [tk + 0.7, 0]], T);
  adam({ ifade: k > 0.5 ? 'keyif' : 'mutlu', kolL: { h: [lerp(135, 40, k), lerp(-480, -760, k)] }, kolR: KOL.masa[0] });
};
// 7 — "çıtır olsun."
CK.citir = (s) => { oda(); ORTA_A(s.p); const o = ovus(); adam({ ifade: 'mutlu', kolR: o[0], kolL: o[1], zipla: Math.abs(Math.sin(T * 6)) * 8 }); };
// 8 — "Yani en baba iki tane olsa iki tane yeter."  (iki parmak)
CK.iki = (s) => {
  oda(); kam([540, 1130, 1.3], [540, 1140, 1.6], s.p);
  const ti = kz('iki');
  adam({ ifade: T < ti ? 'normal' : 'gurur', kolL: T > ti - 0.2 ? { h: [210, -820] } : (konusuyor() ? anlat(0.8) : KOL.masa[1]), basEgim: Math.sin(T * 2) * 0.05 });
  if (T > ti) ustte(() => sesYazi('2', 820, 790, { t0: ti, px: 150 }));
};
// 9 — "İki tane yeter."
CK.yeter = (s) => {
  oda(); YAKIN_A(s.p);
  const k = Math.max(0, Math.sin((T - s.c.a) * 7));
  adam({ ifade: 'gurur', kolL: { h: [200, lerp(-640, -520, k)] }, basEgim: Math.sin((T - s.c.a) * 7) * 0.1 });
};
// 10 — "Varlığım çok olsun, param tonla olsun."  (düşünce: para)
CK.varlik = (s) => {
  AX = 400; oda({ cx: 400 }); kam([560, 1000, 1.2], [560, 996, 1.23], s.p);
  adam({ bak: [0.6, -0.6], ifade: 'keyif', kolR: KOL.masa[0], kolL: { h: [40, -640] } });
  const g = geri((T - s.c.a - 0.15) / 0.35);
  ustte(() => dusunce(760, 560, 400, 290, 560, 860, () => { desteler(760, 640, 0.9); if (T > kz('tonla')) for (let i = 0; i < 3; i++) banknot(660 + i * 100, 470 + Math.sin(T * 3 + i) * 10, -0.2 + i * 0.2, 0.6); }, g));
  AX = 540;
};
// 11 — "Evim, arabam hazır olsun."  (düşünce: ev + araba)
CK.ev = (s) => {
  AX = 400; oda({ cx: 400 }); kam([560, 1000, 1.2], [560, 996, 1.23], s.p);
  adam({ bak: [0.6, -0.6], ifade: 'mutlu', kolR: KOL.masa[0], kolL: { h: [40, -640] } });
  const ta = kz('arabam');
  ustte(() => dusunce(760, 560, 400, 290, 560, 860, () => { ev(T > ta ? 680 : 760, 650, 0.75); if (T > ta) oto(lerp(1060, 860, cik((T - ta) / 0.4)), 660, 0.55); }, 1));
  AX = 540;
};
// 12 — "Tonla para gelsin Ya Rabbim inşallah."  (para yağıyor)
CK.para = (s) => {
  oda(); ORTA_A(s.p);
  const tp = kz('para');
  if (T > tp) { q.globalAlpha = kis((T - tp) / 0.4); paraYagmuru(22); q.globalAlpha = 1; }
  adam({ ifade: 'mutlu', bak: [0, -0.4], kolR: T > tp ? [2.6 + Math.sin(T * 6) * 0.1, 0.4] : ACIK[0], kolL: T > tp ? [2.6 - Math.sin(T * 6) * 0.1, 0.4] : ACIK[1], zipla: T > tp ? Math.abs(Math.sin(T * 7)) * 10 : 0 });
  if (T > tp) ustte(() => { q.globalAlpha = kis((T - tp) / 0.4); paraYagmuru(30, 1); q.globalAlpha = 1; });
};
// 13 — "Amin."  (elleri yüzüne sürer)
CK.amin = (s) => {
  oda(); YAKIN_A(s.p);
  const ta = kz('Amin.'), k = anahtar([[ta - 0.2, 0], [ta + 0.3, 1], [ta + 0.9, 0.1]], T);
  const y = k < 1 ? lerp(-640, -830, kis(k * 1.3)) : -830, yy = T > ta + 0.3 ? lerp(-830, -560, kis((T - ta - 0.3) / 0.6)) : y;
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
