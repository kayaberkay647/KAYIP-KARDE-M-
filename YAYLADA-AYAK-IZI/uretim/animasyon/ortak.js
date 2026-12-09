// YAYLADA AYAK İZİ — sahneler için ortak yardımcılar: kamera, kişi yerleşimi, eller, telefon, fotoğraflar, buz
const C = require('./cekirdek');
const M = require('./mekan');
const Kr = require('./karakter');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

// ---------- önbellek ----------
const _onb = new Map();
function onbellek(anahtar, fn, w = W, h = H, bulanik = 0) {
  if (_onb.has(anahtar)) return _onb.get(anahtar);
  const c = C.createCanvas(w, h), x = c.getContext('2d'); fn(x, w, h);
  let son = c;
  if (bulanik) { const c2 = C.createCanvas(w, h), y = c2.getContext('2d'); y.filter = `blur(${bulanik}px)`; y.drawImage(c, 0, 0); y.filter = 'none'; son = c2; }
  _onb.set(anahtar, son); return son;
}

// ---------- kamera ----------
// a, b: {x, y, z, r}  — sahne koordinatında bakılan nokta, yakınlık, dönüş
function kamera(ctx, S, a, b = a, o = {}) {
  const f = (o.ease || C.ioCubic)(o.p != null ? o.p : kis((S.u - (o.bas || 0)) / ((o.son || S.d) - (o.bas || 0))));
  let x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), z = lerp(a.z || 1, b.z || 1, f), r = lerp(a.r || 0, b.r || 0, f);
  const el = o.el == null ? 1 : o.el; // elde çekim titremesi
  x += C.gurultu1(S.t * 0.55 + 3) * 4 * el; y += C.gurultu1(S.t * 0.47 + 9) * 3 * el; r += C.gurultu1(S.t * 0.3 + 1) * 0.0025 * el;
  if (o.sars) { x += Math.sin(S.t * 70) * o.sars; y += Math.cos(S.t * 63) * o.sars; }
  ctx.translate(W / 2, H / 2); ctx.rotate(r); ctx.scale(z, z); ctx.translate(-x, -y);
  return { x, y, z };
}

// ---------- kişi yerleşimi: başın merkezi verilir ----------
function kisi(ctx, ad, x, basY, s, o = {}) {
  const k = Kr.K[ad], b = Kr.TIP[k.tip], ss = s * (k.olcek || 1);
  return Kr.ciz(ctx, ad, { x, y: basY - b.basY * ss, s, ...o });
}
function ayakY(ad, basY, s) { const k = Kr.K[ad], b = Kr.TIP[k.tip]; return basY - b.basY * s * (k.olcek || 1); }

// ---------- el (yakın plan) ----------
function el(ctx, x, y, s, rot, ten, kol = null, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (o.ayna ? -1 : 1), s);
  if (kol) uzuv(ctx, [[0, 70], [0, 420]], 120, kol, 5);
  if (kol) uzuv(ctx, [[0, 70], [0, 96]], 124, koyu(kol, 0.12), 4);
  // avuç + parmaklar (yumruk/tutuş)
  sekil(ctx, egri([[-52, 60], [-58, -10], [-44, -52], [0, -62], [44, -52], [58, -10], [52, 60]], true, 0.5), ten, { lw: 5 });
  for (let i = 0; i < 4; i++) { const px = -36 + i * 24; sekil(ctx, yuvarlakDik(px - 12, -78 + Math.abs(i - 1.5) * 6, 24, 54, 12), ten, { lw: 4 }); }
  if (o.basparmak !== false) sekil(ctx, egri([[-50, 10], [-80, -30], [-84, -62], [-66, -70], [-46, -36], [-30, -6]], true, 0.5), ten, { lw: 4.5 });
  ctx.restore();
}

// ---------- telefon ----------
function telefon(ctx, x, y, w, h, ekran, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  const r = w * 0.12;
  ctx.fillStyle = rgba('#000', 0.3); ctx.fill(yuvarlakDik(-w / 2 + 10, -h / 2 + 14, w, h, r));
  sekil(ctx, yuvarlakDik(-w / 2, -h / 2, w, h, r), '#1d1f24', { lw: 5 });
  const p = w * 0.045;
  const ex = -w / 2 + p, ey = -h / 2 + p, ew = w - p * 2, eh = h - p * 2;
  ctx.save(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ex, ey, ew, eh, r * 0.8) : ctx.rect(ex, ey, ew, eh); ctx.clip();
  if (ekran) ekran(ctx, ex, ey, ew, eh);
  // cam yansıması
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(cokgen([[ex, ey], [ex + ew * 0.55, ey], [ex, ey + eh * 0.45]]));
  ctx.restore();
  sekil(ctx, yuvarlakDik(-w * 0.12, -h / 2 + p + 8, w * 0.24, w * 0.06, w * 0.03), '#0b0c0e', { kontur: false });
  ctx.restore();
}
function sinyal(ctx, x, y, n, renk = '#fff', boy = 1) {
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i < n ? renk : rgba(renk, 0.25); const hh = (8 + i * 6) * boy; ctx.fillRect(x + i * 10 * boy, y - hh, 7 * boy, hh); }
}
function durumCubugu(ctx, x, y, w, n, koyuTema = false, saat = '16:42') {
  const r = koyuTema ? '#fff' : '#222';
  ctx.fillStyle = r; ctx.font = `bold ${w * 0.05}px Sans2`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(saat, x + w * 0.07, y + w * 0.06);
  sinyal(ctx, x + w * 0.66, y + w * 0.085, n, r, w / 420);
  ctx.strokeStyle = r; ctx.lineWidth = 2.5; ctx.strokeRect(x + w * 0.8, y + w * 0.04, w * 0.09, w * 0.045); ctx.fillStyle = r; ctx.fillRect(x + w * 0.8 + 3, y + w * 0.04 + 3, w * 0.035, w * 0.045 - 6);
}

// ---------- tespih ----------
function tespih(ctx, x, y, uzun, aci, t, renk = '#7a2f22', hareket = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(aci);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, bx = Math.sin(a) * uzun * 0.22, by = uzun * 0.5 - Math.cos(a) * uzun * 0.5 + Math.sin(t * 3 + i) * 1.5 * hareket;
    sekil(ctx, elips(bx, by, 9, 9), i % 2 ? renk : koyu(renk, 0.1), { lw: 2.5 });
  }
  cizgi(ctx, [[0, uzun], [0, uzun + 40]], 6, '#c9a14a'); sekil(ctx, elips(0, uzun + 44, 8, 10), '#c9a14a', { lw: 2.5 });
  ctx.restore();
}

// ---------- bavul ----------
function bavul(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-90, -300, 180, 70, 20), 'rgba(0,0,0,0)', { lw: 12, kontur: '#3a2a22' });
  sekil(ctx, yuvarlakDik(-130, -250, 260, 250, 18), '#7a4a2c', { lw: 5, golge: (c) => { c.fillStyle = rgba('#000', 0.15); c.fillRect(40, -250, 90, 250); c.fillStyle = '#5a341e'; c.fillRect(-130, -140, 260, 18); } });
  for (const k of [-80, 80]) sekil(ctx, yuvarlakDik(k - 10, -255, 20, 30, 4), '#c9a14a', { lw: 3 });
  ctx.restore();
}

// ---------- karga ----------
function karga(ctx, x, y, s, faz) {
  const k = Math.sin(faz) * 0.8;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#1b1a1f';
  ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-24, -30 * k, -48, -26 * k + 6); ctx.lineTo(-10, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(24, -30 * k, 48, -26 * k + 6); ctx.lineTo(10, 4); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -3, 6, 0, 7); ctx.fill();
  ctx.restore();
}

// ---------- buz tutmuş yüz ----------
function buzYuz(ctx, x, y, r, g = 1, seed = 1) {
  if (g <= 0) return;
  ctx.save();
  ctx.globalAlpha = g;
  ctx.fillStyle = radyalGrad(ctx, x, y, r * 0.1, r, [[0, 'rgba(235,246,255,0.92)'], [0.6, 'rgba(190,220,245,0.78)'], [1, 'rgba(170,205,240,0)']]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  const rr = tohum(seed);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = rr() * Math.PI * 2, L = r * (0.35 + rr() * 0.5) * kis(g * 1.4);
    const x0 = x + Math.cos(a) * r * 0.1, y0 = y + Math.sin(a) * r * 0.1;
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); ctx.stroke();
    for (const d of [0.4, 0.65]) for (const sg of [-1, 1]) {
      const bx = x0 + Math.cos(a) * L * d, by = y0 + Math.sin(a) * L * d, l2 = L * 0.22;
      ctx.lineWidth = Math.max(0.8, r * 0.022);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + sg * 0.7) * l2, by + Math.sin(a + sg * 0.7) * l2); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 20; i++) { const a = rr() * 7, d = rr() * r * 0.8; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.03, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------- sınıf kadrosu (önden; fotoğraflar ve çekimler için) ----------
// kadro: [{ad, x, basY, s, o}]
const SINIF_KADRO = [
  { ad: 'COCUK_C', x: 250, basY: 760, s: 0.62 }, { ad: 'COCUK_D', x: 540, basY: 750, s: 0.62 }, { ad: 'BARAN', x: 830, basY: 770, s: 0.62, baran: true },
  { ad: 'ZEHRA', x: 200, basY: 1010, s: 0.74 }, { ad: 'COCUK_A', x: 455, basY: 1000, s: 0.74 }, { ad: 'COCUK_B', x: 690, basY: 1010, s: 0.74 }, { ad: 'COCUK_E', x: 920, basY: 1000, s: 0.74 },
];
function cocukYerlesim(sira) { return SINIF_KADRO.filter((_, i) => (sira === 2 ? i < 3 : i >= 3)); }

// eski yıllardan "hayalet" çocuklar: renk varyasyonlu kopyalar
const _eski = {};
function eskiCocuk(yil, i) {
  const ad = `ESKI_${yil}_${i}`;
  if (_eski[ad]) return ad;
  const r = tohum(yil * 31 + i * 7);
  const tabanlar = ['COCUK_A', 'COCUK_B', 'COCUK_C', 'COCUK_D', 'COCUK_E', 'ZEHRA'];
  const taban = Kr.K[tabanlar[Math.floor(r() * tabanlar.length)]];
  const renkler = ['#6a8f5a', '#b8577a', '#a8743a', '#6f86b8', '#8a3f3f', '#5a6a8a', '#c98a3a', '#7a5a8a', '#4f7f7f'];
  Kr.K[ad] = { ...taban, ust: { ...taban.ust, renk: renkler[Math.floor(r() * renkler.length)] }, ten: karis(taban.ten, r() < 0.5 ? '#e0b08a' : '#f8dcc8', r() * 0.5) };
  _eski[ad] = true; return ad;
}

// sınıf fotoğrafı: x,y,w,h kutusuna; yil: 2022..2025 veya 'yeni'
// o: { buz: hangi indeks, buzG, gulus, dilan }
function sinifFotografi(ctx, x, y, w, h, yil, o = {}) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x, y); ctx.scale(w / 1080, h / 1350);
  // arka plan: okul duvarı + pencere
  ctx.fillStyle = '#e9dcc0'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#8fae9a'; ctx.fillRect(0, 820, 1080, 530);
  ctx.fillStyle = '#6d8d78'; ctx.fillRect(0, 812, 1080, 16);
  // tahta kenarı
  ctx.fillStyle = '#2f4a3c'; ctx.fillRect(160, 90, 760, 330); ctx.strokeStyle = '#7a5236'; ctx.lineWidth = 18; ctx.strokeRect(160, 90, 760, 330);
  ctx.fillStyle = 'rgba(240,240,230,0.85)'; ctx.font = '64px ElYazisi'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(yil === 'yeni' ? '2025 - 2026' : `${yil - 1} - ${yil}`, 540, 250);
  const t = o.t || 0;
  let liste;
  if (yil === 'yeni') liste = SINIF_KADRO.map((k) => ({ ...k, basY: k.basY - 10 + 40 }));
  else {
    const r = tohum(yil);
    const n = 7 + (yil % 2);
    liste = [];
    for (let i = 0; i < n; i++) {
      const arka = i < Math.ceil(n / 2) - 1;
      const sira = arka ? i : i - (Math.ceil(n / 2) - 1);
      const say = arka ? Math.ceil(n / 2) - 1 : n - (Math.ceil(n / 2) - 1);
      const xx = 1080 * (sira + 1) / (say + 1) + (r() - 0.5) * 30;
      liste.push({ ad: eskiCocuk(yil, i), x: xx, basY: arka ? 800 : 1050, s: arka ? 0.6 : 0.72 });
    }
    if (o.dilan != null) liste[o.dilan] = { ...liste[o.dilan], ad: 'DILAN', s: liste[o.dilan].s * 0.95 };
  }
  liste.forEach((k, i) => {
    const gul = k.baran ? 0 : (o.gulus != null ? o.gulus : 0.6);
    const ad = k.ad;
    kisi(ctx, ad, k.x, k.basY, k.s, { t: 1 + i, nefes: false, ifade: { gulus: gul, kas: k.baran ? -0.3 : 0 }, agiz: k.baran ? 0 : 0.25, bakis: [0, 0], kolL: 'yan', kolR: 'yan', bacak: false, atkiYok: ad === 'BARAN' && o.atkisiz });
  });
  // alt bant gölgesi (sıra)
  ctx.fillStyle = '#8c6040'; ctx.fillRect(0, 1240, 1080, 110); ctx.fillStyle = '#a9794f'; ctx.fillRect(0, 1225, 1080, 22);
  // buz
  if (o.buz != null) { const k = liste[o.buz]; const b = Kr.TIP[Kr.K[k.ad].tip]; const ss = k.s * (Kr.K[k.ad].olcek || 1); buzYuz(ctx, k.x, k.basY + b.bh * ss * 0.08, b.bw * ss * 0.62, o.buzG == null ? 1 : o.buzG, (typeof yil === 'number' ? yil : 9)); }
  // eski fotoğraf tonu
  if (yil !== 'yeni') {
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(236,214,170,${0.35 + (2025 - yil) * 0.08})`; ctx.fillRect(0, 0, 1080, 1350);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  return liste;
}

// fotoğraf kâğıdı (duvarda): beyaz kenarlı, iğneli
function duvarFotosu(ctx, x, y, w, h, yil, o = {}) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.egim || 0); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = rgba('#000', 0.25); ctx.fillRect(6, 8, w, h + h * 0.16);
  sekil(ctx, yuvarlakDik(0, 0, w, h + h * 0.16, 2), '#f4efe4', { lw: 3 });
  const p = w * 0.05;
  sinifFotografi(ctx, p, p, w - p * 2, h - p * 1.2, yil, o);
  ctx.fillStyle = '#5a4a3a'; ctx.font = `${Math.round(h * 0.1)}px ElYazisi`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(yil), w / 2, h + h * 0.04);
  sekil(ctx, elips(w / 2, p * 0.6, w * 0.025, w * 0.025), '#c0392b', { lw: 2 });
  ctx.restore();
}

// ---------- ışık / gece katmanları ----------
function gece(ctx, g = 0.6, renk = '#3a4a78') {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(renk, g); ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore();
}
function karartma(ctx, g) { if (g <= 0) return; ctx.save(); ctx.fillStyle = `rgba(0,0,0,${g})`; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore(); }
function sicakIsik(ctx, x, y, r, a = 0.4, renk = '#ffb35a') { isik(ctx, x, y, r, renk, a, 'screen'); }
function nefesBuhar(ctx, x, y, t, s = 1) { // soğukta nefes
  const f = (t % 3.6) / 3.6; if (f > 0.5) return;
  const g = Math.sin(f / 0.5 * Math.PI);
  ctx.save(); ctx.fillStyle = `rgba(235,240,250,${0.35 * g})`;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (f * 140 + i * 18) * s, y - (f * 40 + i * 6) * s, (14 + f * 40 + i * 6) * s, 0, 7); ctx.fill(); }
  ctx.restore();
}

// yorgan (yer yatağı)
function yorgan(ctx, pts, renk = '#b5454a') {
  sekil(ctx, egri(pts, true, 0.35), renk, { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#f0d9a0', 0.6); c.lineWidth = 5; c.setLineDash([14, 10]);
    for (let i = -6; i < 12; i++) { c.beginPath(); c.moveTo(-200 + i * 120, 0); c.lineTo(400 + i * 120, 2400); c.stroke(); c.beginPath(); c.moveTo(1400 - i * 120, 0); c.lineTo(800 - i * 120, 2400); c.stroke(); }
    c.setLineDash([]);
    c.fillStyle = rgba('#000', 0.12); c.fillRect(0, 1500, 1200, 800);
  } });
}

module.exports = { onbellek, kamera, kisi, ayakY, el, telefon, sinyal, durumCubugu, tespih, bavul, karga, buzYuz, SINIF_KADRO, cocukYerlesim, sinifFotografi, duvarFotosu, gece, karartma, sicakIsik, nefesBuhar, yorgan, eskiCocuk };
