// KOMBI — sahneler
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
// ---------- ortak arka planlar ----------
function duvarZemin(duvar, zemin, yz = ZY) {
  q.fillStyle = duvar; q.fillRect(-1200, -800, 3480, yz + 800);
  q.fillStyle = zemin; q.fillRect(-1200, yz, 3480, 1500); cizgi([-1200, yz, 2300, yz], 8);
  q.strokeStyle = 'rgba(80,50,30,0.14)'; q.lineWidth = 4; for (let y = yz + 90; y < 1930; y += 90) { q.beginPath(); q.moveTo(-1200, y); q.lineTo(2300, y); q.stroke(); }
}
function tepe(yy, genl, boy, renk, ph = 0, cizgili = true) {
  q.beginPath(); q.moveTo(-200, 2300);
  for (let x = -200; x <= 1300; x += 20) q.lineTo(x, yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)));
  q.lineTo(1300, 2300); q.closePath(); q.fillStyle = renk; q.fill();
  if (cizgili) { q.beginPath(); for (let x = -200; x <= 1300; x += 20) { const y = yy - boy * (0.5 + 0.5 * Math.sin(x / genl + ph)); if (x === -200) q.moveTo(x, y); else q.lineTo(x, y); } q.lineWidth = 7; q.strokeStyle = CIZ; q.stroke(); }
}
// ===== KOMBI: yardımcılar, mekânlar, aksesuarlar =====
const GY = 1330, ZY = 1290;
const tem = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const sl = (u, a, b) => yum((u - a) / (b - a));
const klm = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (v, m) => ((v % m) + m) % m;
const rnd = (i) => mod(Math.sin(i * 127.1 + 311.7) * 43758.5453, 1);
const ik = (ad, px, s, wx, wy, otur = 0, py = GY) => hedef(px, py, s * KAR[ad].boy, wx, wy, otur);
KAR.SOGUK = { ten: '#e4ac86', sac: '#3a2a20', ust: '#c9703c', manset: '#a8582c', alt: '#3a3f55', ayk: '#2a1a14', boy: 0.97, basS: 1.02, sakal: 0.3, sacTip: 'kurk', kurk: '#7a96b4', kol: 'uzun', kurkYaka: 1 };
KAR.KOMSU = { ten: '#e8b894', sac: '#8a8078', ust: '#7aa0a0', manset: '#5e8686', alt: '#6e9494', ayk: '#4a3a2a', boy: 0.97, basS: 1.02, sacTip: 'kel', biyik: 1, kol: 'uzun', gobek: 1 };
KIRPF.SOGUK = 1.2; KIRPF.KOMSU = 0.6;
const sog = (o = {}) => kisi('SOGUK', { x: 540, y: GY, s: 1.0, ...tem(o) });

// ---------- küçük çizimler ----------
function kombi(x, y, k = 1, acik = 0) {
  q.save(); q.translate(x, y); q.scale(k, k);
  for (const dx of [-62, 62]) { cizgi([dx, 300, dx, 470], 24); cizgi([dx, 300, dx, 470], 14, '#a4a9b2'); }
  sekil(rr(-130, 0, 260, 320, 26), '#f3f2ec', 8);
  sekil(rr(-96, 30, 192, 76, 10), acik ? '#26402e' : '#2a3038', 5);
  yazi(acik ? '45°' : 'OFF', 0, 69, { px: 44, renk: acik ? '#8af0a0' : '#7d8ea0', cizgi: 0 });
  for (const dx of [-62, 0, 62]) { sekil(el(dx, 178, 22, 22), '#c9ccd0', 5); cizgi([dx, 178, dx + 8, 166], 5); }
  sekil(el(0, 270, 9, 9), acik ? '#ff9a3a' : '#7aa8d8', 4);
  q.restore();
}
function pencere(x, y, w, h, kar = 1) {
  q.save(); q.beginPath(); q.rect(x, y, w, h); q.clip();
  q.fillStyle = '#e4edf3'; q.fillRect(x, y, w, h);
  q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x, y + h);
  for (let xx = x; xx <= x + w + 20; xx += 20) q.lineTo(xx, y + h * 0.8 - 22 * Math.sin(xx / 70)); q.lineTo(x + w, y + h); q.fill();
  for (let i = 0; i < 30 * kar; i++) { const fx = x + rnd(i) * w + Math.sin(T * 1.2 + i) * 14, fy = y + mod(rnd(i + 40) * h + T * (60 + rnd(i + 8) * 50), h); q.fillStyle = '#fff'; q.beginPath(); q.arc(fx, fy, 4 + rnd(i + 3) * 4, 0, TAU); q.fill(); q.lineWidth = 2; q.strokeStyle = 'rgba(120,150,175,0.5)'; q.stroke(); }
  q.restore();
  q.lineWidth = 9; q.strokeStyle = CIZ; q.strokeRect(x, y, w, h); cizgi([x + w / 2, y, x + w / 2, y + h], 7); cizgi([x, y + h / 2, x + w, y + h / 2], 7);
  q.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + sx * 70, cy); q.quadraticCurveTo(cx + sx * 20, cy + sy * 20, cx, cy + sy * 70); q.closePath(); q.fill(); }
  sekil(rr(x - 22, y + h, w + 44, 22, 6), '#b9a58c', 6);
}
function oda(o = {}) {
  duvarZemin('#d3dce2', '#b89c7c');
  q.fillStyle = '#ece8e0'; q.fillRect(-1200, ZY - 34, 3480, 34); cizgi([-1200, ZY - 34, 2300, ZY - 34], 5);
  if (o.pencere !== false) pencere(...(o.pencere || [100, 270, 250, 380]));
}
function yatak(cx, gen = 600) {
  const x0 = cx - gen / 2;
  sekil(rr(x0, 790, gen, 360, 36), '#8a5a3a', 8);
  sekil(rr(x0, 1100, gen, 190, 22), '#9a6a46', 8);
  sekil(rr(x0 + 22, 1050, gen - 44, 120, 40), '#f4ecde', 7);
  sekil(rr(x0 + 40, 950, 210, 110, 46), '#fff', 7);
  sekil(rr(x0 + 22, 1140, gen - 44, 140, 26), '#8fa9c4', 7);
  q.save(); q.beginPath(); q.roundRect(x0 + 22, 1140, gen - 44, 140, 26); q.clip(); q.strokeStyle = 'rgba(255,255,255,0.35)'; q.lineWidth = 10;
  for (let i = -2; i < 12; i++) { q.beginPath(); q.moveTo(x0 + i * 70, 1140); q.lineTo(x0 + i * 70 + 60, 1280); q.stroke(); } q.restore();
}
function battaniye(px, cy, s, titre = 0, renk = '#c9805a', genis = 1) {
  const x = px + gur(T * 2.6, px) * titre * 9;
  q.save(); q.translate(x, cy); q.scale(s * genis, s);
  const g = () => { q.moveTo(-76, -6); q.quadraticCurveTo(-216, 6, -204, 130); q.quadraticCurveTo(-222, 290, -186, 350); q.lineTo(186, 350); q.quadraticCurveTo(222, 290, 204, 130); q.quadraticCurveTo(216, 6, 76, -6); q.quadraticCurveTo(0, 44, -76, -6); q.closePath(); };
  sekil(g, renk, 8);
  q.save(); q.beginPath(); g(); q.clip(); q.fillStyle = 'rgba(255,255,255,0.25)'; for (let yy = 60; yy < 360; yy += 70) q.fillRect(-240, yy, 480, 22);
  q.fillStyle = 'rgba(0,0,0,0.1)'; for (let xx = -200; xx < 240; xx += 80) q.fillRect(xx, 0, 22, 360); q.restore();
  q.beginPath(); g(); q.lineWidth = 8; q.strokeStyle = CIZ; q.stroke();
  for (const sx of [-1, 1]) sekil(el(sx * 56, 150 + sx * 8, 34, 32), '#e4ac86', 7);
  q.restore();
}
function nefes(p, k = 1) {
  const [bx, by, br] = basKonum(p);
  for (let i = 0; i < 3; i++) {
    const v = mod(T * 0.55 + i / 3, 1), r = (12 + v * 26) * k;
    q.globalAlpha = (1 - v) * 0.9; sekil(el(bx + 40 + v * 90 * k, by + br * 0.6 - v * 40, r * 1.2, r), 'rgba(255,255,255,0.9)', 0);
    q.lineWidth = 3; q.strokeStyle = 'rgba(120,150,175,0.55)'; q.stroke(); q.globalAlpha = 1;
  }
}
function buzKup(cx, y0, w, h) {
  q.save(); q.globalAlpha = 0.85; sekil(rr(cx - w / 2, y0, w, h, 26), '#bfe4f2', 8); q.globalAlpha = 1;
  q.fillStyle = 'rgba(255,255,255,0.5)'; q.beginPath(); q.roundRect(cx - w / 2 + 24, y0 + 18, 70, h - 44, 16); q.fill();
  q.fillStyle = 'rgba(255,255,255,0.35)'; q.fillRect(cx + w / 2 - 80, y0 + 24, 20, 40);
  q.restore();
}
function buzBlok(cx, y0, w, h, a) {
  if (a <= 0) return;
  q.save(); q.globalAlpha = 0.62 * a;
  sekil(rr(cx - w / 2, y0, w, h, 34), '#bfe4f2', 9);
  q.globalAlpha = 0.55 * a; q.fillStyle = '#fff'; q.beginPath(); q.roundRect(cx - w / 2 + 26, y0 + 28, 60, h - 80, 18); q.fill();
  q.globalAlpha = 0.9 * a;
  for (let i = 0; i < 6; i++) { const ix = cx - w / 2 + 40 + i * (w - 80) / 5, il = 40 + rnd(i + 5) * 60; sekil(() => { q.moveTo(ix - 14, y0 + h - 4); q.lineTo(ix + 14, y0 + h - 4); q.lineTo(ix, y0 + h + il * a); q.closePath(); }, '#d8f0fa', 5); }
  q.restore();
}
function termometre(x, y, k, v) {
  q.save(); q.translate(x, y); q.scale(k, k);
  sekil(rr(-34, 0, 68, 520, 34), '#f4f1ea', 8); sekil(el(0, 566, 64, 64), '#f4f1ea', 8);
  const top = 500 - v * 420;
  sekil(rr(-13, top, 26, 520 - top, 13), '#4aa8e8', 0); sekil(el(0, 566, 46, 46), '#4aa8e8', 0);
  for (let i = 0; i < 9; i++) cizgi([34, 60 + i * 50, i % 2 ? 56 : 70, 60 + i * 50], 5);
  q.restore();
}
function saat(x, y, r, hiz) {
  sekil(el(x, y, r, r), '#f6f2ea', 8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cizgi([x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92], 5); }
  const a1 = T * hiz, a2 = T * hiz / 12;
  cizgi([x, y, x + Math.sin(a1) * r * 0.78, y - Math.cos(a1) * r * 0.78], 6); cizgi([x, y, x + Math.sin(a2) * r * 0.5, y - Math.cos(a2) * r * 0.5], 9);
  sekil(el(x, y, 8, 8), CIZ, 0);
}
function askilik(x) {
  cizgi([x, 560, x, 1290], 14, '#6a4a32'); sekil(el(x, 1290, 60, 14), '#6a4a32', 6);
  for (const dx of [-60, 0, 60]) cizgi([x, 580, x + dx, 540], 10, '#6a4a32');
  sekil(rr(x - 44, 560, 40, 190, 14), '#8a9ab0', 7); cizgi([x + 30, 585, x + 40, 760], 22, '#c8a060');
}
function resim(x, y, w, h) { sekil(rr(x, y, w, h, 6), '#8a6a50', 8); q.fillStyle = '#e8dcc0'; q.fillRect(x + 14, y + 14, w - 28, h - 28); q.fillStyle = '#a9c08a'; q.beginPath(); q.moveTo(x + 14, y + h - 14); q.lineTo(x + w * 0.4, y + h * 0.5); q.lineTo(x + w * 0.7, y + h * 0.75); q.lineTo(x + w * 0.85, y + h * 0.55); q.lineTo(x + w - 14, y + h - 14); q.fill(); }
function bolme(o = {}) {
  duvarZemin('#d3dce2', '#b89c7c');
  q.fillStyle = '#ece8e0'; q.fillRect(-1200, ZY - 34, 3480, 34);
  q.fillStyle = '#ecdcbc'; q.fillRect(556, -800, 1800, ZY + 800); q.fillStyle = '#a88a6a'; q.fillRect(556, ZY, 1800, 700);
  q.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 640; x < 2300; x += 150) q.fillRect(x, -800, 70, ZY + 800);
  cizgi([556, ZY, 2300, ZY], 8); q.fillStyle = '#f2ead8'; q.fillRect(556, ZY - 34, 1800, 34); cizgi([556, ZY - 34, 2300, ZY - 34], 5);
  sekil(rr(500, -800, 70, 2800, 0), '#aaa49a', 9); q.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = -700; y < 1900; y += 120) q.fillRect(500, y, 70, 14);
  if (o.pencere !== false) pencere(110, 330, 260, 360, 0.7);
}
function sinyal(x, y, k, ad) { yazi(ad, x, y, { px: 40 * k, renk: '#fff', cizgi: 9 }); }

// ================= ÇEKİMLER =================
const TIT = 0.4;
// 1 — "Bir şey söyleyeceğim. Bu ilk kombiyi kim açıyor?"
CK.kombi1 = (s) => {
  kam([540, 960, 0.95], [580, 950, 1.03], s.p);
  oda(); kombi(850, 330, 1.05, 0); yatak(330, 600);
  const tq = kz('açıyor') - 0.2;
  const p = sog({ x: 330, s: 0.95, otur: 1, ifade: 'normal', bak: [1, -0.3], kolR: KOL.kucak, kolL: KOL.kucak, titre: TIT, agiz: ag('SOGUK'), ikon: [['?', tq]] });
  ustte(() => { battaniye(330, GY - 486 * 0.92, 0.92, TIT); nefes(p); });
};
// 2 — "Annem tutturmuş, 'Komşular daha kombiyi açmamış, biz niye açıyormuşuz?'"
CK.anne = (s) => {
  kam([540, 960, 0.95], [540, 950, 1.0], s.p);
  oda({ pencere: [90, 300, 230, 340] }); kombi(920, 380, 1.0, 0); yatak(260, 520);
  const p = sog({ x: 270, s: 0.92, otur: 1, ifade: 'duz', bak: [1, 0], kolR: KOL.kucak, kolL: KOL.kucak, titre: 0.3 });
  ustte(() => { battaniye(270, GY - 486 * 0.89, 0.89, 0.3, '#c9805a'); });
  const sz = Math.sin(T * 7) * 12;
  kisi('ANNE2', { x: 740, y: GY, s: 0.95, ifade: 'kizgin', bak: [-1, 0.1], kolR: { h: [-130, -760 + sz] }, kolL: { h: [150, -400] }, agiz: ag('ANNE2'), basEgim: -0.04 });
  const g = geri((s.u - 0.5) / 0.3);
  dusunce(470, 190, 560, 300, 690, 480, () => {
    q.fillStyle = '#e8f0f4'; q.fillRect(150, 20, 700, 380);
    kombi(335, 70, 0.5, 0); yazi('KOMŞU', 335, 290, { px: 38, renk: CIZ, cizgi: 0 });
    cizgi([270, 90, 400, 215], 14, '#e8282e'); cizgi([400, 90, 270, 215], 14, '#e8282e');
    kombi(610, 70, 0.5, 0); yazi('BİZ?', 610, 290, { px: 38, renk: CIZ, cizgi: 0 });
    yazi('?', 700, 110, { px: 90, renk: '#ffd23a', cizgi: 12, rot: 0.2 });
  }, g);
};
// 3 — "Ya, benim götüm dondu!"
CK.dondu = (s) => {
  kam([540, 990, 1.0], [540, 970, 1.1], s.p);
  oda(); buzKup(540, 1120, 460, 172);
  const p = sog({ x: 540, s: 1.0, otur: 1, ifade: 'korku', bak: [0, 0.1], kolR: KOL.kucak, kolL: KOL.kucak, titre: 1, agiz: ag('SOGUK') });
  ustte(() => { nefes(p, 1.2); });
  sesYazi('BRRR!', 830, 440, { t0: kz('benim'), px: 110, rot: 0.1, renk: '#9fd8f2' });
  ustte(() => { for (let i = 0; i < 5; i++) { const v = mod(T * 0.5 + i / 5, 1); q.globalAlpha = 1 - v; q.fillStyle = '#fff'; q.strokeStyle = 'rgba(110,150,180,0.8)'; q.lineWidth = 4; const fx = 330 + i * 110 + Math.sin(v * 7 + i) * 20, fy = 1180 + v * 100; cizgi([fx - 14, fy, fx + 14, fy], 5, '#8fc4e4'); cizgi([fx, fy - 14, fx, fy + 14], 5, '#8fc4e4'); q.globalAlpha = 1; } });
};
// 4 — "Geberdim ya soğuktan."
CK.soguk = (s) => {
  kam([540, 960, 0.97], [560, 960, 1.02], s.p);
  oda(); yatak(320, 560);
  const v = lerp(0.62, 0.1, sl(s.u, 0.2, 1.6));
  termometre(840, 300, 1.0, v);
  etiket('5°C', 840, 1020, { t0: kz('geberdim') + 0.4, px: 64, rot: -0.04, zemin: '#bfe4f2' });
  const e = sl(s.u, 0.3, 1.9);
  const p = sog({ x: 320, s: 0.95, otur: 1, ifade: e > 0.5 ? 'uzgun' : 'korku', bak: [1, 0.2], kolR: KOL.kucak, kolL: KOL.kucak, titre: 0.7, egim: e * 0.1, basEgim: e * 0.12, agiz: ag('SOGUK') });
  ustte(() => { battaniye(320, GY - 486 * 0.92, 0.92, 0.7); nefes(p); });
};
// 5 — "Evde montla mı gezeyim yani?"
CK.mont = (s) => {
  kam([540, 970, 0.95], [540, 960, 0.99], s.p);
  oda({ pencere: [740, 300, 260, 360] }); askilik(110); resim(300, 340, 170, 130);
  const x = lerp(360, 740, yum(s.p));
  const p = sog({ x, s: 1.0, yuru: T * 7, ifade: 'duz', bak: [0, 0], kolR: KOL.ac, kolL: KOL.ac, agiz: ag('SOGUK'), egim: Math.sin(T * 7) * 0.03, ikon: [['?', kz('gezeyim')]] });
};
// 6 — "Bu ağzına sıçtığımın komşusu ne zaman açacak bu kombiyi?"
CK.komsu = (s) => {
  kam([540, 960, 0.95], [560, 960, 1.0], s.p);
  bolme(); kombi(900, 330, 1.0, 0); saat(740, 190, 84, 9);
  const sz = Math.sin(T * 8) * 8;
  sog({ x: 290, s: 0.92, ifade: 'kizgin', bak: [1, 0], kolR: [0.12, 0.08], kolL: ik('SOGUK', 290, 0.92, 600, 880 + sz), agiz: ag('SOGUK'), basEgim: 0.03, titre: 0.15 });
  sesYazi('?!', 780, 540, { t0: kz('zaman') - 0.1, px: 120, rot: 0.1, renk: '#ffd23a' });
};
// 7 — "O da ben anlamıyorum, evde hipotermi mi geçirdi, geberdi mi?"
CK.hipotermi = (s) => {
  kam([540, 960, 0.95], [540, 955, 1.0], s.p);
  bolme(); kombi(940, 330, 0.9, 0); saat(740, 190, 70, 0.5);
  const th = kz('hipotermi'), don = sl(T, th - 0.2, th + 1.2);
  sog({ x: 270, s: 0.9, ifade: 'supheli', bak: [1, -0.1], kolR: [0.12, 0.08], kolL: { h: [150, -440] }, agiz: ag('SOGUK'), ikon: [['?', kz('geberdi') - 0.2]] });
  kisi('KOMSU', { x: 800, y: GY, s: 0.95, ifade: don > 0.6 ? 'duz' : 'korku', bak: [-1, 0], kolR: KOL.kucak, kolL: KOL.kucak, titre: 0.8 * (1 - don) });
  ustte(() => buzBlok(800, 520, 430, 800, don));
  etiket('HİPOTERMİ', 800, 440, { t0: th, px: 52, rot: -0.04, zemin: '#bfe4f2' });
};
// 8 — "Bu havada nasıl kalıyor?"
CK.son = (s) => {
  kam([540, 960, 1.02], [540, 960, 0.94], s.p);
  oda({ pencere: false }); pencere(520, 330, 430, 520, 1.6); termometre(1000, 330, 0.55, 0.12);
  yazi('-7°', 1000, 960, { px: 56, renk: '#bfe4f2', cizgi: 10 });
  const p = sog({ x: 300, s: 0.95, ifade: 'duz', bak: [1, -0.1], kolR: { h: [-120, -480] }, kolL: { h: [130, -520 + Math.sin(T * 5) * 8] }, elL: () => caybardak(0, 30, 0.85), agiz: ag('SOGUK'), titre: 0.25, ikon: [['?', kz('nasıl')]] });
  ustte(() => { nefes(p); });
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
