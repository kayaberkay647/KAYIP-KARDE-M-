// PERMA — sahneler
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
KAR.KIZD = { ...KAR.KIZ, kulaklik: 0, kulaklikMik: 0 };
KIRPF.KIZD = 1.2;
const kiz = (o = {}) => kisi('KIZ', { s: SB, x: 540, otur: 1, agiz: ag('KIZ'), kolR: KOL.masa, kolL: KOL.masa, ...o });
const kizp = (o = {}) => kisi('KIZP', { s: SB, agiz: 0, ...o });
KOL.masa = [{ h: [-135, -480] }, { h: [135, -480] }];
KOL.gobek = [{ h: [-50, -470] }, { h: [50, -470] }];
const konusuyor = () => ag('KIZ') > 0.05;

// küçük perma kafası (fotoğraf için)
function permaKafa(x, y, r, ifade = 'mutlu') {
  q.save(); q.translate(x, y);
  const bul = [[-0.9, -0.6], [-0.5, -1.0], [0, -1.15], [0.5, -1.0], [0.9, -0.6], [1.05, -0.1], [-1.05, -0.1], [1.0, 0.4], [-1.0, 0.4]];
  q.beginPath(); for (const [a, b] of bul) { q.moveTo(a * r + r * 0.42, b * r); q.arc(a * r, b * r, r * 0.42, 0, TAU); } q.lineWidth = 10; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#4a2e20'; q.fill();
  sekil(el(0, 0, r * 0.78, r * 0.85), '#efc4a2', 7);
  q.beginPath(); for (let i = -2; i <= 2; i++) { q.moveTo(i * r * 0.3 + r * 0.22, -r * 0.72); q.arc(i * r * 0.3, -r * 0.72, r * 0.22, 0, TAU); } q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#4a2e20'; q.fill();
  q.fillStyle = CIZ; for (const sx of [-1, 1]) { q.beginPath(); q.arc(sx * r * 0.28, -r * 0.05, r * 0.08, 0, TAU); q.fill(); }
  q.beginPath(); q.arc(0, r * 0.2, r * 0.25, 0.2 * PI, 0.8 * PI); q.lineWidth = 6; q.stroke();
  q.restore();
}
function permaFoto() {   // duvardaki eski perma fotoğrafı
  cerceve(905, 520, 170, 210, '#8a6a4a', () => { q.fillStyle = '#e8c9b8'; q.fillRect(800, 400, 220, 240); permaKafa(905, 540, 62); q.fillStyle = '#8a5a7a'; q.fillRect(840, 600, 130, 40); });
}
const oda = (o = {}) => yayinOda({ duvar: '#a8877c', rafX: 70, halka: null, cerceve: permaFoto, koltuk: '#6a6470', koltuk2: '#b8433a', ...o });
const YAKIN_K = (p) => kam([540, 1180, 1.6], [540, 1176, 1.64], p);
const ORTA_K = (p) => kam([600, 1100, 1.2], [596, 1096, 1.23], p);

// el aynası (arkası bize dönük)
const elAyna = () => { q.save(); q.rotate(-0.15); sekil(rr(-14, -10, 28, 110, 10), '#c87a9a', 6); sekil(el(0, -90, 70, 82), '#d88aaa', 8); sekil(el(0, -90, 46, 56), '#e8a8c0', 4); q.restore(); };
function kuafor() {
  q.fillStyle = '#cdb3a6'; q.fillRect(-1200, -800, 3480, 2400);
  q.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = -1200; x < 2300; x += 120) for (let y = 300; y < 1500; y += 120) if (((x + y) / 120) % 2 === 0) q.fillRect(x, y, 120, 120);
  // büyük duvar aynası
  sekil(rr(140, 300, 800, 560, 260), '#e2c58a', 10); sekil(rr(170, 330, 740, 500, 240), '#c6d6dc', 5);
  q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.moveTo(260, 760); q.lineTo(420, 380); q.lineTo(480, 380); q.lineTo(320, 760); q.closePath(); q.fill();
  // raf ve şişeler
  sekil(rr(1000, 760, 300, 24, 6), '#8a6a4a', 6);
  for (const [x, h, c] of [[1030, 90, '#d86a8a'], [1080, 120, '#6aa8c8'], [1130, 80, '#e8c060'], [1175, 110, '#8ac06a']]) { sekil(rr(x, 760 - h, 36, h, 10), c, 5); sekil(rr(x + 10, 760 - h - 18, 16, 20, 4), '#3a3a42', 4); }
  // fön makinesi kaskı
  sekil(rr(-170, 1000, 30, 640, 10), '#9aa0a8', 6); sekil(el(-150, 900, 150, 120), '#e8d0d8', 9); sekil(el(-150, 960, 110, 50), '#c8b0b8', 6);
  q.fillStyle = '#8a7068'; q.fillRect(-1200, 1560, 3480, 1400);
  for (let x = -1200; x < 2300; x += 140) for (let y = 1560; y < 2600; y += 140) if (((x + y) / 140) % 2 === 0) { q.fillStyle = '#e8ddd2'; q.fillRect(x, y, 140, 140); }
  cizgi([-1200, 1560, 2300, 1560], 8);
  // kuaför koltuğu
  sekil(rr(370, 780, 340, 640, 120), '#8a3a4a');
  sekil(rr(330, 1400, 420, 90, 40), '#8a3a4a');
  sekil(rr(520, 1490, 40, 120, 6), '#9aa0a8', 6); sekil(el(540, 1620, 150, 26), '#9aa0a8', 6);
}
function yagmurBulutu(x, y, s = 1) {
  q.save(); q.translate(x, y); q.scale(s, s);
  q.strokeStyle = '#6a8ab8'; q.lineWidth = 7; q.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const v = (T * 1.6 + i * 0.37) % 1, dx = -120 + i * 30; q.globalAlpha = 1 - v; q.beginPath(); q.moveTo(dx - 4, 60 + v * 260); q.lineTo(dx - 12, 90 + v * 260); q.stroke(); }
  q.globalAlpha = 1;
  q.beginPath(); for (const [a, b, r] of [[-90, 0, 60], [-20, -30, 78], [60, -10, 66], [110, 20, 50], [0, 25, 60]]) { q.moveTo(a + r, b); q.arc(a, b, r, 0, TAU); } q.lineWidth = 12; q.strokeStyle = CIZ; q.stroke(); q.fillStyle = '#8a8e9a'; q.fill();
  q.restore();
}
function yol() {
  gok('#a8c4d0', '#e8dcc0', 1300);
  for (const [x, y, s] of [[-200, 380, 0.9], [700, 260, 1.1], [1500, 420, 0.8], [2400, 300, 1]]) bulut(x, y, s);
  q.fillStyle = '#9ab07a'; q.fillRect(-1200, 1240, 4600, 1600); cizgi([-1200, 1240, 3400, 1240], 8);
  for (const [x, s] of [[-500, 0.8], [250, 0.7], [1500, 0.9], [2300, 0.75], [3000, 0.8]]) agac(x, 1260, s, '#7a9a5a');
  q.fillStyle = '#b8a88c'; q.fillRect(-1200, 1560, 4600, 260); cizgi([-1200, 1560, 3400, 1560], 7); cizgi([-1200, 1820, 3400, 1820], 7);
  q.fillStyle = '#e8dcc0'; for (let x = -1200; x < 3400; x += 200) q.fillRect(x, 1684, 110, 14);
  // tabela
  const tx = 360; sekil(rr(tx - 14, 1180, 28, 420, 8), '#8a6a4a', 6);
  sekil(() => { q.moveTo(tx - 190, 1100); q.lineTo(tx + 150, 1100); q.lineTo(tx + 200, 1160); q.lineTo(tx + 150, 1220); q.lineTo(tx - 190, 1220); q.closePath(); }, '#e8c060', 8);
  yazi('PERMA', tx - 10, 1162, { px: 66, renk: '#5a3a2a', cizgi: 0 });
}

// ---------- çekimler ----------
// 1 — "Ay hatırlıyorsunuz değil mi?"
CK.giris = (s) => { oda(); ORTA_K(s.p); kiz({ ifade: 'mutlu', basEgim: Math.sin(T * 2.4) * 0.05, kolL: konusuyor() ? anlat(0.8) : KOL.masa[1] }); };
// 2 — "Ben bir dönem saçıma perma yaptırmıştım."  (kuaförde, yeni perma)
CK.perma1 = (s) => {
  kuafor(); kam([540, 1240, 1.25], [540, 1236, 1.28], s.p);
  kizp({ x: 540, otur: 1, ifade: 'mutlu', bak: [0, 0], kolR: [{ h: [-40, -470] }][0], kolL: { h: [160, -760] }, elL: elAyna, basEgim: Math.sin(T * 3) * 0.06, ikon: [['kalp', s.c.a + 0.3]] });
};
// 3 — "Ne kadar hayatımın en kötü kararlarından biriydi ve yaptım."
CK.perma2 = (s) => {
  kuafor(); kam([540, 1210, 1.55], [540, 1206, 1.6], s.p);
  const tk = kz('kötü'), ty = kz('yaptım');
  const f = T < tk ? 'normal' : T < ty - 0.1 ? 'korku' : 'mahcup';
  kizp({ x: 540, otur: 1, ifade: f, bak: T < ty ? [1, -0.2] : [0, 0], ter: T > tk ? 1 : 0, titre: T > tk && T < ty ? 0.5 : 0, kolR: { h: [-40, -470] }, kolL: { h: [160, -760] }, elL: elAyna, ikon: T > tk ? [['!', tk]] : null });
};
// 4 — "Neyse, Allah'tan ondan daha kötü kararlar verdik"
CK.neyse = (s) => {
  oda(); YAKIN_K(s.p);
  const sall = T < s.c.a + 0.8;
  kiz({ ifade: T < s.c.a + 1.1 ? 'mahcup' : 'normal', kolL: sall ? [0.9 + Math.sin(T * 14) * 0.25, 1.9] : konusuyor() ? anlat(1) : KOL.masa[1], basEgim: Math.sin(T * 2) * 0.05 });
};
// 5 — "de o biraz gölgede kaldı."  (duvardaki perma fotoğrafı gölgede kalır)
CK.golge = (s) => {
  oda({ koltukYok: 1 }); kam([905, 640, 2.2], [905, 610, 2.4], s.p);
  const tg = kz('gölgede'), k = anahtar([[tg - 0.3, 0], [tg + 0.5, 1]], T);
  if (k > 0) { q.save(); q.beginPath(); q.rect(790, 380, 240, 290); q.clip(); q.fillStyle = 'rgba(30,18,18,0.72)'; q.beginPath(); q.ellipse(700 + k * 230, 520, 140 + k * 120, 260, 0, 0, TAU); q.fill(); q.restore(); }
};
// 6 — "Çok şükür. Hıhı."
CK.sukur = (s) => {
  oda(); YAKIN_K(s.p);
  const th = kz('Hıhı.');
  kiz({ ifade: T < th ? 'keyif' : 'gurur', kolR: KOL.dua[0], kolL: KOL.dua[1], basEgim: T > th ? Math.sin((T - th) * 14) * 0.08 : -0.05 });
};
// 7 — "Valla gerçekten hani ondan daha kötü kararlar vermiş olduğum için hayatımda"
CK.valla = (s) => { oda(); ORTA_K(s.p); kiz({ ifade: 'normal', basEgim: Math.sin(T * 1.8) * 0.05, kolL: konusuyor() ? anlat(1) : KOL.masa[1], kolR: konusuyor() && T > 13.6 ? anlat(-0.6) : KOL.masa[0] }); };
// 8 — "böyle perma çok geride kaldı."  (perma tabelası geride kalır)
CK.geride = (s) => {
  yol(); kam([620, 1260, 1.05], [1060, 1260, 1.05], s.p, (x) => x);
  kisi('KIZD', { s: SB, x: 560 + S.u * 520, y: 1700, agiz: 0, ifade: 'mutlu', yuru: T * 9, kolR: [0.15 + Math.sin(T * 9) * 0.35, 0.3], kolL: [0.15 - Math.sin(T * 9) * 0.35, 0.3], bak: [1, 0] });
};
// 9 — "Yani perma yaptırmış olduğum o kötü günlerim."  (eski günler, sepya)
CK.gunler = (s) => {
  kuafor(); kam([540, 1230, 1.4], [540, 1226, 1.44], s.p);
  kizp({ x: 540, otur: 1, ifade: 'uzgun', bak: [0, 0.2], basEgim: -0.06, kolR: KOL.gogus[0], kolL: KOL.gogus[1] });
  ustte(() => yagmurBulutu(560, 790 + Math.sin(T * 2) * 8, 0.9));
  POST.sepya = 1;
};
// 10 — "Çok daha berbat kararlar var çünkü bildiğiniz üzere."
CK.berbat = (s) => {
  oda(); YAKIN_K(s.p);
  const tb = kz('berbat'), tc = kz('çünkü');
  kiz({ ifade: T < tc ? 'mahcup' : 'supheli', ter: T > tb ? 1 : 0, bak: T > tc ? [0.4, 0] : [0, 0], kolL: konusuyor() ? anlat(0.9) : KOL.masa[1], basEgim: Math.sin(T * 1.7) * 0.05 });
};
// 11 — kahkaha
CK.gul = (s) => {
  oda(); YAKIN_K(s.p);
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
