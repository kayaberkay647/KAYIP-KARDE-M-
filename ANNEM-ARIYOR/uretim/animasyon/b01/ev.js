// ANNEM ARIYOR 1. Bölüm — mekânlar ve eşyalar: Defne'nin odası, telefon ekranları, mezarlık, salon, koridor, Ege'nin odası,
// yakın çekim eşyalar (mezar tahtası, pencere el izi, çamurlu ayakkabı, montun cebi).
// Kadraj kuralı: kişiler her zaman baştan ayağa (A.kisi / A.oturan); yakın çekimler yalnızca eşyalar.
const C = require('../cekirdek');
const O = require('../ortak');
const M = require('../mekan');
const A = require('./ortak1');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

const titre = A.titre;
const EKRAN_ISIK = '#8fb4ff';

// =====================================================================
// TELEFON EKRANLARI  (her biri (c, x, y, w, h) imzalı çizim döndürür)
// =====================================================================
// annenin profil fotoğrafı: pembe karanfil (insan yüzü yok)
function karanfilAvatar(c, x, y, r) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.fillStyle = dogrusalGrad(c, 0, y - r, 0, y + r, [[0, '#cfe3c0'], [1, '#6f9a5a']]); c.fillRect(x - r, y - r, r * 2, r * 2);
  cizgi(c, [[x, y + r], [x + r * 0.05, y + r * 0.1]], r * 0.07, '#3f6a32');
  sekil(c, egri([[x + r * 0.05, y + r * 0.55], [x + r * 0.5, y + r * 0.3], [x + r * 0.25, y + r * 0.7]], true, 0.5), '#4f7a3a', { lw: r * 0.03 });
  const rr = tohum(5);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + k * 0.3, d = r * (0.32 - k * 0.09);
    sekil(c, elips(x + Math.cos(a) * d, y - r * 0.1 + Math.sin(a) * d * 0.8, r * (0.2 - k * 0.04), r * (0.13 - k * 0.025), a), karis('#e8607a', '#f7b7c4', k * 0.35 + rr() * 0.15), { lw: r * 0.02, kontur: '#a03050' });
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = r * 0.04; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
}
// Defne'nin profil fotoğrafı: ay ve deniz
function ayAvatar(c, x, y, r) {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.fillStyle = dogrusalGrad(c, 0, y - r, 0, y + r, [[0, '#1c2448'], [0.6, '#4a4a7a'], [1, '#1a2a44']]); c.fillRect(x - r, y - r, r * 2, r * 2);
  c.fillStyle = '#f4ecc8'; c.beginPath(); c.arc(x + r * 0.25, y - r * 0.25, r * 0.28, 0, 7); c.fill();
  c.fillStyle = '#16203a'; c.fillRect(x - r, y + r * 0.25, r * 2, r);
  c.fillStyle = 'rgba(244,236,200,0.6)'; for (let i = 0; i < 4; i++) c.fillRect(x + r * (0.05 - i * 0.04), y + r * (0.35 + i * 0.12), r * (0.4 - i * 0.05), r * 0.03);
  c.restore();
}
function ekranZemin(c, x, y, w, h, ust = '#141a30', alt = '#05060c') {
  c.fillStyle = dogrusalGrad(c, 0, y, 0, y + h, [[0, ust], [1, alt]]); c.fillRect(x, y, w, h);
}
function yazi(c, metin, x, y, boy, renk = '#fff', o = {}) {
  c.save(); c.font = `${o.kalin ? 'bold ' : ''}${Math.round(boy)}px Sans2`; c.fillStyle = renk; c.textAlign = o.hiza || 'center'; c.textBaseline = 'middle';
  if (o.aralik) c.letterSpacing = o.aralik; c.fillText(metin, x, y); c.restore();
}
function durum(c, x, y, w, saat) { O.durumCubugu(c, x + w * 0.04, y + w * 0.02, w * 0.92, 2, true, saat); }
// yuvarlak düğme (ikon: 'kapat' | 'ac' | 'ses' | 'tus' | 'sessiz')
function dugme(c, x, y, r, renk, ikon, g = 1) {
  c.save(); c.globalAlpha *= g;
  c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = r * 0.12; c.lineCap = 'round';
  if (ikon === 'kapat' || ikon === 'ac') { // ahize
    c.translate(x, y); c.rotate(ikon === 'kapat' ? Math.PI * 0.75 : 0);
    const p = P(); p.moveTo(-r * 0.45, -r * 0.1); p.quadraticCurveTo(0, -r * 0.42, r * 0.45, -r * 0.1);
    c.lineWidth = r * 0.17; c.stroke(p);
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.42, r * 0.02, r * 0.13, r * 0.16, 0, 0, 7); c.fill(); }
  } else if (ikon === 'ses') {
    c.beginPath(); c.moveTo(x - r * 0.35, y - r * 0.15); c.lineTo(x - r * 0.15, y - r * 0.15); c.lineTo(x + r * 0.08, y - r * 0.38); c.lineTo(x + r * 0.08, y + r * 0.38); c.lineTo(x - r * 0.15, y + r * 0.15); c.lineTo(x - r * 0.35, y + r * 0.15); c.closePath(); c.fill();
    c.beginPath(); c.arc(x + r * 0.1, y, r * 0.3, -0.7, 0.7); c.stroke();
  } else if (ikon === 'tus') {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + (i - 1) * r * 0.28, y + (j - 1) * r * 0.28, r * 0.08, 0, 7); c.fill(); }
  } else if (ikon === 'sessiz') {
    c.beginPath(); c.roundRect(x - r * 0.12, y - r * 0.4, r * 0.24, r * 0.5, r * 0.12); c.fill();
    c.beginPath(); c.arc(x, y - r * 0.05, r * 0.25, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.moveTo(x, y + r * 0.2); c.lineTo(x, y + r * 0.38); c.stroke();
  }
  c.restore();
}
// parazit: yatay bozulma şeritleri
function parazit(c, x, y, w, h, t, g) {
  if (g <= 0) return;
  const r = tohum(Math.floor(t * 24));
  c.save();
  for (let i = 0; i < 7; i++) { const yy = y + r() * h, hh = 4 + r() * 26; c.fillStyle = `rgba(${r() < 0.5 ? '200,220,255' : '20,24,40'},${(0.12 + r() * 0.3) * g})`; c.fillRect(x, yy, w, hh); }
  c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(160,190,255,${0.05 * g})`; c.fillRect(x, y, w, h);
  c.restore();
}
// gelen arama (kilit ekranı): büyük saat + "Annem arıyor"
function ekranGelen(o = {}) {
  return (c, x, y, w, h) => {
    const t = o.t || 0;
    ekranZemin(c, x, y, w, h, '#1c2140', '#06070d');
    durum(c, x, y, w, '');
    if (!o.ust) {
      yazi(c, o.tarih || 'Perşembe, 10 Aralık', x + w / 2, y + h * 0.09, w * 0.05, 'rgba(255,255,255,0.8)');
      yazi(c, o.saat || '03:17', x + w / 2, y + h * 0.17, w * 0.22, '#fff', { kalin: true });
    }
    const ay = y + h * (o.ust ? 0.16 : 0.42), ar = w * (o.ust ? 0.12 : 0.16);
    for (let k = 0; k < 2; k++) { const f = ((t * 0.9 + k * 0.5) % 1); c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - f)})`; c.lineWidth = w * 0.006; c.beginPath(); c.arc(x + w / 2, ay, ar * (1 + f * 0.6), 0, 7); c.stroke(); }
    (o.avatar || karanfilAvatar)(c, x + w / 2, ay, ar);
    yazi(c, o.ad || 'Annem', x + w / 2, y + h * (o.ust ? 0.27 : 0.56), w * (o.ust ? 0.13 : 0.11), '#fff', { kalin: true });
    yazi(c, o.alt || 'arıyor…', x + w / 2, y + h * (o.ust ? 0.325 : 0.615), w * (o.ust ? 0.065 : 0.055), 'rgba(255,255,255,0.8)');
    dugme(c, x + w * 0.25, y + h * 0.84, w * 0.1, '#e5484d', 'kapat');
    const nab = 1 + 0.06 * Math.sin(t * 9);
    dugme(c, x + w * 0.75, y + h * 0.84, w * 0.1 * nab, '#34c759', 'ac');
    yazi(c, 'Reddet', x + w * 0.25, y + h * 0.91, w * 0.04, 'rgba(255,255,255,0.7)');
    yazi(c, 'Kabul et', x + w * 0.75, y + h * 0.91, w * 0.04, 'rgba(255,255,255,0.7)');
  };
}
// süren arama: sayaç, düğmeler, parazit
function ekranKonusma(o = {}) {
  return (c, x, y, w, h) => {
    const t = o.t || 0;
    ekranZemin(c, x, y, w, h, '#1a2030', '#07080c');
    durum(c, x, y, w, o.saat || '03:17');
    karanfilAvatar(c, x + w / 2, y + h * 0.22, w * 0.15);
    yazi(c, 'Annem', x + w / 2, y + h * 0.35, w * 0.1, '#fff', { kalin: true });
    const sn = Math.floor(o.sure || 0);
    yazi(c, `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`, x + w / 2, y + h * 0.4, w * 0.055, 'rgba(255,255,255,0.75)');
    const gx = [0.22, 0.5, 0.78], gi = ['sessiz', 'tus', 'ses'], ga = ['sessiz', 'tuş takımı', 'hoparlör'];
    gx.forEach((f, i) => { dugme(c, x + w * f, y + h * 0.62, w * 0.09, 'rgba(255,255,255,0.16)', gi[i]); yazi(c, ga[i], x + w * f, y + h * 0.68, w * 0.035, 'rgba(255,255,255,0.65)'); });
    dugme(c, x + w / 2, y + h * 0.84, w * 0.1, '#e5484d', 'kapat');
    // ses dalgası (konuşma anında)
    if (o.ses) { c.save(); c.strokeStyle = `rgba(150,190,255,${0.7 * o.ses})`; c.lineWidth = w * 0.008; c.beginPath();
      for (let i = 0; i <= 40; i++) { const px = x + w * (0.2 + i * 0.015), py = y + h * 0.47 + Math.sin(i * 0.9 + t * 20) * h * 0.012 * o.ses * (1 - Math.abs(i - 20) / 22); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }
    parazit(c, x, y, w, h, t, o.parazit || 0);
  };
}
function ekranBitti(o = {}) {
  return (c, x, y, w, h) => {
    ekranZemin(c, x, y, w, h, '#16141c', '#050506');
    durum(c, x, y, w, '03:18');
    c.save(); c.globalAlpha = 0.55; karanfilAvatar(c, x + w / 2, y + h * 0.22, w * 0.15); c.restore();
    yazi(c, 'Annem', x + w / 2, y + h * 0.35, w * 0.1, 'rgba(255,255,255,0.8)', { kalin: true });
    yazi(c, 'Arama sona erdi', x + w / 2, y + h * 0.41, w * 0.058, '#ff6b6b');
    yazi(c, '00:31', x + w / 2, y + h * 0.46, w * 0.055, 'rgba(255,255,255,0.6)');
    dugme(c, x + w / 2, y + h * 0.84, w * 0.1, '#5a2a2e', 'kapat', 0.6);
    parazit(c, x, y, w, h, o.t || 0, o.parazit || 0);
  };
}
function ekranGiden(o = {}) {
  return (c, x, y, w, h) => {
    const t = o.t || 0;
    ekranZemin(c, x, y, w, h, '#1a2030', '#07080c');
    durum(c, x, y, w, '03:21');
    for (let k = 0; k < 2; k++) { const f = ((t * 0.7 + k * 0.5) % 1); c.strokeStyle = `rgba(140,180,255,${0.4 * (1 - f)})`; c.lineWidth = w * 0.006; c.beginPath(); c.arc(x + w / 2, y + h * 0.24, w * 0.15 * (1 + f * 0.6), 0, 7); c.stroke(); }
    karanfilAvatar(c, x + w / 2, y + h * 0.24, w * 0.15);
    yazi(c, 'Annem', x + w / 2, y + h * 0.37, w * 0.1, '#fff', { kalin: true });
    const n = 1 + Math.floor(t * 2.5) % 3;
    yazi(c, 'aranıyor' + '.'.repeat(n), x + w / 2, y + h * 0.42, w * 0.055, 'rgba(255,255,255,0.75)');
    dugme(c, x + w / 2, y + h * 0.84, w * 0.1, '#e5484d', 'kapat');
  };
}
// mesajlaşma: "Annem" sohbeti
function sar(c, metin, gen) { const k = metin.split(' '), sat = []; let s = ''; for (const w of k) { const d = s ? s + ' ' + w : w; if (c.measureText(d).width > gen && s) { sat.push(s); s = w; } else s = d; } if (s) sat.push(s); return sat; }
function balon(c, x, y, w, metin, saat, sol, boy, g = 1) {
  c.save(); c.globalAlpha *= g;
  c.font = `${Math.round(boy)}px Sans2`;
  const sat = sar(c, metin, w * 0.66), sh = boy * 1.3, bw = Math.max(...sat.map((s) => c.measureText(s).width)) + boy * 1.2 + boy * 2.2, bh = sat.length * sh + boy * 1.3;
  const bx = sol ? x + w * 0.04 : x + w * 0.96 - bw;
  c.fillStyle = sol ? '#262d36' : '#1f5c4a'; c.beginPath(); c.roundRect(bx, y, bw, bh, boy * 0.7); c.fill();
  c.fillStyle = '#eef2f6'; c.textAlign = 'left'; c.textBaseline = 'top';
  sat.forEach((s, i) => c.fillText(s, bx + boy * 0.6, y + boy * 0.55 + i * sh));
  c.font = `${Math.round(boy * 0.62)}px Sans2`; c.fillStyle = 'rgba(230,236,240,0.55)'; c.textAlign = 'right'; c.textBaseline = 'bottom';
  c.fillText(saat, bx + bw - boy * 0.5, y + bh - boy * 0.3);
  c.restore();
  return bh;
}
function tarihCip(c, x, y, w, metin, boy) {
  c.font = `${Math.round(boy)}px Sans2`; const gw = c.measureText(metin).width + boy * 1.6;
  c.fillStyle = 'rgba(40,46,56,0.9)'; c.beginPath(); c.roundRect(x + w / 2 - gw / 2, y, gw, boy * 1.7, boy * 0.8); c.fill();
  yazi(c, metin, x + w / 2, y + boy * 0.85, boy, 'rgba(230,236,240,0.75)');
}
function ekranSohbet(o = {}) {
  return (c, x, y, w, h) => {
    const t = o.t || 0, b = w * 0.05;
    c.fillStyle = '#0c1317'; c.fillRect(x, y, w, h);
    // duvar kâğıdı deseni
    c.strokeStyle = 'rgba(255,255,255,0.03)'; c.lineWidth = 2; const r = tohum(3);
    for (let i = 0; i < 60; i++) { const px = x + r() * w, py = y + r() * h; c.beginPath(); c.arc(px, py, 6 + r() * 10, 0, 7); c.stroke(); }
    // üst bar
    c.fillStyle = '#1c242b'; c.fillRect(x, y, w, h * 0.13);
    durum(c, x, y, w, o.saat || '03:16');
    cizgi(c, [[x + w * 0.07, y + h * 0.085], [x + w * 0.045, y + h * 0.1], [x + w * 0.07, y + h * 0.115]], w * 0.012, '#dfe6ea');
    karanfilAvatar(c, x + w * 0.17, y + h * 0.1, w * 0.065);
    yazi(c, 'Annem', x + w * 0.27, y + h * 0.088, w * 0.06, '#fff', { kalin: true, hiza: 'left' });
    const yz = o.yaziyor || 0;
    if (yz > 0) yazi(c, 'yazıyor…', x + w * 0.27, y + h * 0.118, w * 0.04, '#4fd08a', { hiza: 'left' });
    else yazi(c, o.cevrim || 'son görülme dün 18:44', x + w * 0.27, y + h * 0.118, w * 0.038, 'rgba(230,236,240,0.6)', { hiza: 'left' });
    // mesajlar
    let yy = y + h * 0.18;
    tarihCip(c, x, yy, w, 'DÜN', b * 0.75); yy += b * 2.6;
    yy += balon(c, x, yy, w, 'Kızım iyi misin? Derslerin nasıl gidiyor?', '09:12', true, b * 0.9) + b * 0.5;
    yy += balon(c, x, yy, w, 'İyiyim anne, sınav var akşam yazarım', '09:40', false, b * 0.9) + b * 0.5;
    const vurgu = o.vurgu || 0;
    if (vurgu > 0) { c.save(); c.fillStyle = `rgba(255,240,200,${0.06 * vurgu})`; c.fillRect(x, yy - b * 0.3, w, b * 5.2); c.restore(); }
    yy += balon(c, x, yy, w, 'Kızım akşam konuşalım. Sana söylemem gereken bir şey var.', '18:42', true, b * 0.9) + b * 0.9;
    if (o.bugun) { tarihCip(c, x, yy, w, 'BUGÜN', b * 0.75); yy += b * 2.6; }
    if (yz > 0) { // yazıyor balonu (üç nokta)
      c.save(); c.globalAlpha = yz; c.fillStyle = '#262d36'; c.beginPath(); c.roundRect(x + w * 0.04, yy, b * 4, b * 2.2, b * 0.8); c.fill();
      for (let i = 0; i < 3; i++) { const z = Math.max(0, Math.sin(t * 7 - i * 0.9)); c.fillStyle = `rgba(220,228,236,${0.4 + 0.6 * z})`; c.beginPath(); c.arc(x + w * 0.04 + b * (1 + i), yy + b * 1.1 - z * b * 0.25, b * 0.28, 0, 7); c.fill(); }
      c.restore();
    }
    if (o.uyuma > 0) { const g = kis(o.uyuma); balon(c, x, yy + (1 - g) * b, w, 'Uyuma.', '03:16', true, b * 1.25, g); }
    // alt yazma alanı
    c.fillStyle = '#1c242b'; c.fillRect(x, y + h * 0.93, w, h * 0.07);
    c.fillStyle = '#2a333b'; c.beginPath(); c.roundRect(x + w * 0.04, y + h * 0.94, w * 0.74, h * 0.045, h * 0.022); c.fill();
    yazi(c, 'Mesaj', x + w * 0.1, y + h * 0.962, w * 0.04, 'rgba(230,236,240,0.4)', { hiza: 'left' });
    c.fillStyle = '#1f8a5a'; c.beginPath(); c.arc(x + w * 0.88, y + h * 0.962, h * 0.024, 0, 7); c.fill();
  };
}

// telefon yakın çekim: komodin tablası üstünde (yukarıdan), karanlık; titreşim
// o: { ekran, titre (0..1), z (ölçek), rot, isik }
function telefonYakin(c, s, o = {}) {
  const t = s.t;
  // ahşap tabla
  c.fillStyle = '#1c130e'; c.fillRect(-W, -H, W * 3, H * 3);
  const r = tohum(77);
  c.save(); c.strokeStyle = 'rgba(70,46,30,0.55)'; c.lineWidth = 4;
  for (let i = 0; i < 46; i++) { const y0 = -300 + i * 60 + r() * 20; c.beginPath(); c.moveTo(-400, y0); for (let x = -400; x < 1500; x += 80) c.lineTo(x, y0 + Math.sin(x * 0.004 + i) * 14); c.stroke(); }
  c.restore();
  // tabla üstünde: gözlük, saat değil — yas: siyah tespih ipi yok; bir bardak su ve şarj kablosu
  cizgi(c, [[540, 1420], [620, 1560], [560, 1720], [700, 2100]], 10, '#e8e8ea', true);
  const tg = o.titre || 0;
  const jx = tg ? Math.sin(t * 90) * 5 * tg : 0, jy = tg ? Math.cos(t * 77) * 4 * tg : 0;
  const pw = 560, ph = 1120, px = 540 + jx, py = 900 + jy;
  // ekran ışığı tablaya vurur
  isik(c, px, py, 900, EKRAN_ISIK, 0.28 * (o.isik == null ? 1 : o.isik));
  O.telefon(c, px, py, pw, ph, o.ekran, { rot: o.rot == null ? -0.04 : o.rot });
  if (tg) { c.save(); c.globalAlpha = 0.25 * tg; c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    for (const s2 of [-1, 1]) for (let k = 1; k <= 2; k++) { const d = 300 + k * 26 + Math.sin(t * 40) * 4; c.beginPath(); c.arc(px, py, d, s2 > 0 ? -0.35 : Math.PI - 0.35, s2 > 0 ? 0.35 : Math.PI + 0.35); c.stroke(); }
    c.restore(); }
}

// küçük telefon (elde): yerel koordinatta, kulakta/avuçta
function kucukTelefon(c, x, y, sc, rot, ekranRenk = '#9fc0ff', g = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  sekil(c, yuvarlakDik(-22, -44, 44, 88, 8), '#1d1f24', { lw: 3.5 });
  c.fillStyle = rgba(ekranRenk, 0.85 * g); c.fillRect(-18, -39, 36, 78);
  c.restore();
}
// elde telefon (sonEl): kulakta — kolR: kulakKolu(tip)
const elTelefon = (g = 1, ekran = '#9fc0ff') => (q, eL, eR) => kucukTelefon(q, eR[0] + 8, eR[1] - 30, 1.15, -0.1, ekran, g);
// sağ (ekranın sağındaki) elin kulağa gittiği kol pozu
const _kk = {};
function kulakKolu(tip) {
  if (_kk[tip]) return _kk[tip];
  const b = require('../karakter').TIP[tip];
  return (_kk[tip] = require('./yardim').kolIK(tip, 1, [b.bw * 0.56, b.basY + b.bh * 0.2], true));
}

// =====================================================================
// DEFNE'NİN ODASI (gece)
// =====================================================================
const ODA = { zem: 1500, komX: 830, komY: 1392, yatakY: 1440 };
function defneOda(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -500, -500, W + 1000, ODA.zem + 500, '#6e7186');
  // tavan pervazı
  c.fillStyle = '#5a5d70'; c.fillRect(-500, 380, W + 1000, 18);
  // pencere + perdeler
  M.pencere(c, 90, 560, 260, 340, (q, x, y, w, h) => { M.gok(q, x, y, w, h, 'gece', t); q.fillStyle = '#ece6cc'; q.beginPath(); q.arc(x + w * 0.66, y + h * 0.26, 30, 0, 7); q.fill();
    q.fillStyle = '#10141e'; for (let i = 0; i < 4; i++) q.fillRect(x + i * 70, y + h * 0.7 - (i % 2) * 40, 54, h); }, { cerceve: '#dcd6cc' });
  M.perde(c, 40, 520, 120, 440, '#4a4d6e', 0.3, 1, t); M.perde(c, 280, 520, 120, 440, '#4a4d6e', 0.3, -1, t);
  sekil(c, yuvarlakDik(20, 506, 400, 16, 6), '#3a3a44', { lw: 3 });
  // duvarda fotoğraf: annesiyle Defne (ikisi de baştan ayağa)
  M.cerceveliFoto(c, 470, 640, 180, 230, (q, x, y, w, h) => {
    q.fillStyle = dogrusalGrad(q, 0, y, 0, y + h, [[0, '#a8d0ec'], [0.65, '#dcecd8'], [1, '#8ab07a']]); q.fillRect(x, y, w, h);
    O.kisi(q, 'ANNE_S', x + w * 0.36, y + h * 0.12, 0.2, { t: 1, nefes: false, ifade: { gulus: 0.8 }, agiz: 0.2, kolR: 'saril' });
    O.kisi(q, 'DEFNE_EV', x + w * 0.66, y + h * 0.15, 0.19, { t: 2, nefes: false, ifade: { gulus: 0.8 }, agiz: 0.2, kolL: 'saril' });
  }, { cerceve: '#e8e2d6' });
  // poster / mantar pano
  sekil(c, yuvarlakDik(720, 560, 220, 170, 6), '#b08a5a', { lw: 4, golge: (q) => { const rr = tohum(4); for (let i = 0; i < 5; i++) { q.fillStyle = ['#f2e6a0', '#a8d8f0', '#f0b8c8', '#e8e8e8', '#c8e8b0'][i]; q.fillRect(735 + i * 40 + rr() * 8, 580 + rr() * 70, 50, 60); } } });
  M.zemin(c, -500, ODA.zem, W + 1000, 900, '#4e3a2c');
  // halı
  sekil(c, egri([[-60, 1660], [900, 1650], [980, 1790], [-120, 1800]], true, 0.2), '#3e4a6a', { lw: 4 });
  // yatak (başlık solda)
  sekil(c, yuvarlakDik(40, 1150, 60, 430, 10), '#5a4232', { lw: 4 });
  sekil(c, yuvarlakDik(80, 1430, 660, 140, 8), '#6a4e3a', { lw: 4 }); // kasa
  for (const lx of [100, 700]) sekil(c, yuvarlakDik(lx, 1560, 26, 40, 4), '#4a3626', { lw: 3 });
  sekil(c, yuvarlakDik(84, 1376, 650, 70, 18), '#e4e0dc', { lw: 4 }); // şilte + çarşaf
  sekil(c, yuvarlakDik(100, 1318, 180, 70, 28), '#f2eeea', { lw: 4 }); // yastık
  // yorgan (yarı açılmış)
  sekil(c, egri([[330, 1372], [745, 1368], [760, 1430], [745, 1520], [560, 1530], [420, 1500], [300, 1450]], true, 0.35), '#2f3a62', { lw: 4, golge: (q) => {
    q.strokeStyle = rgba('#6a7ab0', 0.4); q.lineWidth = 4; for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(340 + i * 70, 1380); q.lineTo(320 + i * 76, 1520); q.stroke(); }
  } });
  // komodin
  sekil(c, yuvarlakDik(760, 1396, 150, 190, 6), '#7a5a42', { lw: 4, golge: (q) => { q.fillStyle = rgba('#000', 0.18); q.fillRect(860, 1396, 50, 190); } });
  sekil(c, yuvarlakDik(752, 1384, 166, 18, 4), '#8a6a50', { lw: 4 });
  sekil(c, yuvarlakDik(776, 1440, 118, 56, 4), '#6a4c36', { lw: 3 }); sekil(c, elips(835, 1468, 8, 8), '#c9b07a', { lw: 2 });
  // komodin lambası (sönük)
  sekil(c, cokgen([[870, 1300], [930, 1300], [945, 1352], [855, 1352]]), '#d8d0c0', { lw: 3.5 });
  cizgi(c, [[900, 1352], [900, 1384]], 8, '#3a3a3e');
  // telefon (tabla üstünde, kenardan)
  const tg = o.titre || 0, jx = tg ? Math.sin(t * 90) * 3 * tg : 0;
  const telVar = o.telefon !== false;
  if (telVar) { sekil(c, yuvarlakDik(790 + jx, 1374, 70, 11, 4), '#1d1f24', { lw: 3 }); }
  const isiklar = [[ODA.komX, ODA.komY - 60, 520, 0.12]];
  const ti = telVar ? (o.telIsik || 0) : 0;
  if (ti > 0) {
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = dogrusalGrad(c, 0, 1374, 0, 1060, [[0, `rgba(150,185,255,${0.55 * ti})`], [1, 'rgba(150,185,255,0)']]);
    c.beginPath(); c.moveTo(790 + jx, 1374); c.lineTo(860 + jx, 1374); c.lineTo(1000, 1060); c.lineTo(650, 1060); c.closePath(); c.fill();
    c.restore();
    isik(c, 825 + jx, 1360, 380, EKRAN_ISIK, 0.35 * ti);
    isiklar.push([825, 1330, 900, 0.9 * ti]);
  }
  // pencereden ay ışığı
  isiklar.push([220, 760, 520, 0.45]);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(140,160,220,0.08)';
  c.beginPath(); c.moveTo(100, 900); c.lineTo(350, 900); c.lineTo(700, 1640); c.lineTo(260, 1660); c.closePath(); c.fill(); c.restore();
  return isiklar;
}

// =====================================================================
// MEZARLIK (bulutlu öğleden sonra)
// =====================================================================
function servi(c, x, y, h, renk = '#24402e') {
  const w = h * 0.16;
  sekil(c, egri([[x, y - h], [x + w * 0.6, y - h * 0.7], [x + w, y - h * 0.3], [x + w * 0.6, y], [x - w * 0.6, y], [x - w, y - h * 0.3], [x - w * 0.6, y - h * 0.7]], true, 0.5), renk, { lw: 4, golge: (q) => {
    q.fillStyle = rgba('#000', 0.18); q.fillRect(x, y - h, w, h);
    q.strokeStyle = rgba(acik(renk, 0.2), 0.35); q.lineWidth = 3; for (let i = 1; i < 9; i++) { const yy = y - h + i * h / 9; q.beginPath(); q.moveTo(x - w * 0.6, yy + 10); q.quadraticCurveTo(x, yy - 6, x + w * 0.6, yy + 10); q.stroke(); }
  } });
}
function mezarTasi(c, x, y, w, h, renk = '#a8a6a0', sarikli = false) {
  sekil(c, egri([[x - w / 2, y], [x - w / 2, y - h * 0.8], [x - w * 0.35, y - h], [x + w * 0.35, y - h], [x + w / 2, y - h * 0.8], [x + w / 2, y]], true, 0.3), renk, { lw: 4, golge: (q) => { q.fillStyle = rgba('#000', 0.15); q.fillRect(x + w * 0.2, y - h, w * 0.3, h); q.fillStyle = rgba('#4a6a3a', 0.25); q.fillRect(x - w / 2, y - h * 0.2, w, h * 0.2); } });
  if (sarikli) sekil(c, elips(x, y - h - w * 0.12, w * 0.32, w * 0.16), acik(renk, 0.15), { lw: 3.5 });
  for (let i = 0; i < 3; i++) cizgi(c, [[x - w * 0.25, y - h * 0.7 + i * h * 0.14], [x + w * 0.25, y - h * 0.7 + i * h * 0.14]], 3, rgba('#3a3a3a', 0.35));
  sekil(c, yuvarlakDik(x - w * 0.62, y - 8, w * 1.24, 18, 4), koyu(renk, 0.15), { lw: 3 });
}
function karanfil(c, x, y, sc = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
  cizgi(c, [[0, 0], [0, 70]], 5, '#3f6a32');
  const r = tohum(Math.floor(x + y));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; sekil(c, elips(Math.cos(a) * 10, Math.sin(a) * 7, 10, 7, a), i % 2 ? '#c41e30' : '#e0303e', { lw: 2 }); }
  sekil(c, elips(0, 0, 8, 6), '#a0142a', { lw: 2 });
  c.restore();
}
// taze mezar: toprak yığını + tahta + karanfiller. (x, y) yığının ön orta noktası
function tazeMezar(c, x, y, sc = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  // tahta (baş ucunda)
  sekil(c, yuvarlakDik(-14, -420, 28, 330, 3), '#6a4a30', { lw: 4 });
  sekil(c, yuvarlakDik(-120, -400, 240, 120, 6), '#8a6440', { lw: 4, golge: (q) => { q.strokeStyle = rgba('#4a3020', 0.4); q.lineWidth = 3; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(-120, -400 + i * 30); q.lineTo(120, -400 + i * 30 + 2); q.stroke(); } } });
  c.fillStyle = '#f2ead8'; c.font = 'bold 34px Serif2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SEVİM', 0, -366); c.fillText('YILDIZ', 0, -322);
  // toprak yığını
  sekil(c, egri([[-300, 0], [-260, -90], [-120, -130], [120, -132], [270, -92], [310, 0]], true, 0.4), '#5a3e2a', { lw: 4, golge: (q) => {
    const r = tohum(11); for (let i = 0; i < 90; i++) { q.fillStyle = rgba(r() < 0.5 ? '#3a2618' : '#7a5a3e', 0.6); q.beginPath(); q.arc((r() - 0.5) * 560, -r() * 120, 3 + r() * 6, 0, 7); q.fill(); }
    q.fillStyle = rgba('#000', 0.15); q.fillRect(-310, -30, 620, 30);
  } });
  // karanfiller
  const kr = tohum(19);
  for (let i = 0; i < (o.az ? 6 : 12); i++) karanfil(c, -220 + i * (o.az ? 80 : 40) + kr() * 20, -110 + kr() * 70, 1, (kr() - 0.5) * 1.2);
  c.restore();
}
function mezarlik(c, s, o = {}) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, -400, 0, 1300, [[0, '#6e7682'], [0.6, '#a8adb4'], [1, '#c8c8c4']]); c.fillRect(-600, -600, W + 1200, 1950);
  // bulutlar (yavaş kayar)
  const r = tohum(8);
  for (let i = 0; i < 9; i++) { const bx = ((r() * 1800 + t * 8) % 2000) - 500, by = 80 + r() * 700, bw = 300 + r() * 400;
    c.fillStyle = rgba(r() < 0.5 ? '#8a9098' : '#5e6670', 0.4); c.beginPath(); c.ellipse(bx, by, bw, bw * 0.22, 0, 0, 7); c.fill(); }
  // uzak tepeler
  M.tepe(c, 1080, '#7a8676', 50, 3); M.tepe(c, 1160, '#5f6e5c', 40, 5);
  // uzak serviler ve taşlar
  for (const [x, h] of [[-120, 520], [80, 600], [300, 460], [760, 540], [980, 620], [1180, 480]]) servi(c, x, 1200, h, '#2e4a36');
  c.fillStyle = dogrusalGrad(c, 0, 1180, 0, 2400, [[0, '#6f8256'], [0.4, '#566a42'], [1, '#3f5030']]); c.fillRect(-600, 1180, W + 1200, 1400);
  const tr = tohum(14);
  for (let i = 0; i < 11; i++) { const x = -400 + i * 190 + tr() * 60, y = 1240 + (i % 3) * 18; mezarTasi(c, x, y, 70, 120 + tr() * 30, karis('#9a9890', '#c8c4b8', tr()), tr() < 0.3); }
  for (let i = 0; i < 7; i++) { const x = -380 + i * 290 + tr() * 80; mezarTasi(c, x, 1330 + tr() * 20, 110, 190 + tr() * 40, karis('#8a8880', '#bab6aa', tr()), tr() < 0.4); }
  // ön planda yakın serviler
  servi(c, -220, 1900, 1300, '#203a28'); servi(c, 1320, 1950, 1400, '#1e3626');
  // çimen tutamları
  c.strokeStyle = rgba('#2e3e22', 0.6); c.lineWidth = 3; const gr = tohum(21);
  for (let i = 0; i < 160; i++) { const x = -500 + gr() * 2100, y = 1400 + gr() * 900; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (gr() - 0.5) * 12 + Math.sin(t * 2 + i) * 3, y - 14 - gr() * 18); c.stroke(); }
  if (o.mezar !== false) tazeMezar(c, o.mezarX || 540, o.mezarY || 1560, o.mezarSc || 0.8);
  // kargalar
  if (o.karga) for (let i = 0; i < 4; i++) { const k = ((t * 60 + i * 260) % 1700) - 300; O.karga(c, k, 260 + i * 70 + Math.sin(t + i) * 20, 0.9, t * 9 + i); }
}
// grilik: soğuk, solgun ton
function soguk(c, g = 0.25) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba('#8a96aa', g); c.fillRect(-W, -H, W * 3, H * 3); c.restore(); }
// mezar tahtası yakın (insert)
function mezarYakin(c, s) {
  c.fillStyle = dogrusalGrad(c, 0, -300, 0, 900, [[0, '#7a8288'], [1, '#a4a8a8']]); c.fillRect(-600, -600, W + 1200, 1600);
  servi(c, 120, 1000, 900, '#2e4a36'); servi(c, 960, 1000, 1000, '#2a4432');
  c.fillStyle = '#566a42'; c.fillRect(-600, 900, W + 1200, 1600);
  // büyük tahta
  sekil(c, yuvarlakDik(510, 380, 60, 900, 4), '#6a4a30', { lw: 6 });
  sekil(c, yuvarlakDik(250, 420, 580, 330, 10), '#8a6440', { lw: 6, golge: (q) => { q.strokeStyle = rgba('#4a3020', 0.4); q.lineWidth = 4; for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(250, 420 + i * 66); q.lineTo(830, 422 + i * 66); q.stroke(); } } });
  c.fillStyle = '#f4ecda'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 92px Serif2'; c.fillText('SEVİM', 540, 520); c.fillText('YILDIZ', 540, 618);
  c.font = '44px Serif2'; c.fillStyle = '#e8dcc4'; c.fillText('1976 – 2026', 540, 700);
  // toprak + karanfiller
  sekil(c, egri([[-300, 2000], [-200, 1260], [200, 1120], [880, 1120], [1280, 1260], [1400, 2000]], true, 0.4), '#5a3e2a', { lw: 5, golge: (q) => {
    const r = tohum(12); for (let i = 0; i < 260; i++) { q.fillStyle = rgba(r() < 0.5 ? '#3a2618' : '#7a5a3e', 0.7); q.beginPath(); q.arc(-200 + r() * 1500, 1130 + r() * 860, 4 + r() * 12, 0, 7); q.fill(); }
  } });
  const kr = tohum(30);
  for (let i = 0; i < 14; i++) karanfil(c, 80 + kr() * 920, 1180 + kr() * 600, 2.2 + kr() * 0.8, (kr() - 0.5) * 1.6);
}

// =====================================================================
// SALON (taziye akşamı)
// =====================================================================
const SAL = { zem: 1470, kapiX: 1010, kapiW: 230, kapiH: 640 };
function anneFotosu(c, x, y, w, h, kurdele = true) {
  M.cerceveliFoto(c, x, y, w, h, (q, fx, fy, fw, fh) => {
    q.fillStyle = dogrusalGrad(q, 0, fy, 0, fy + fh, [[0, '#d8c8a8'], [1, '#a8987a']]); q.fillRect(fx, fy, fw, fh);
    q.fillStyle = rgba('#8a7a5a', 0.4); q.fillRect(fx, fy + fh * 0.82, fw, fh * 0.18);
    O.kisi(q, 'ANNE_S', fx + fw / 2, fy + fh * 0.12, fw / 470, { t: 1, nefes: false, ifade: { gulus: 0.55 }, agiz: 0, kolL: 'onde', kolR: 'onde' });
  }, { cerceve: '#2a2420', pad: Math.max(8, w * 0.07) });
  if (kurdele) { // sağ üst köşede siyah kurdele
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#0e0c0e'; c.beginPath(); c.moveTo(x + w * 0.62, y); c.lineTo(x + w * 0.8, y); c.lineTo(x + w, y + h * 0.15); c.lineTo(x + w, y + h * 0.3); c.closePath(); c.fill();
    c.restore();
  }
}
function cayBardagi(c, x, y, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, elips(0, 4, 34, 9), '#e8e4dc', { lw: 3 });
  sekil(c, egri([[-14, 0], [-18, -22], [-12, -42], [-16, -62], [16, -62], [12, -42], [18, -22], [14, 0]], true, 0.4), 'rgba(170,50,30,0.85)', { lw: 3 });
  c.restore();
}
function helvaTabagi(c, x, y, sc = 1) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  sekil(c, elips(0, 0, 110, 28), '#f2f0ea', { lw: 4 });
  sekil(c, egri([[-70, -6], [-60, -40], [0, -58], [60, -40], [70, -6]], true, 0.5), '#d8b478', { lw: 4, golge: (q) => { q.fillStyle = '#7a4a2a'; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(-50 + i * 12, -30 - (i % 3) * 6, 4, 0, 7); q.fill(); } } });
  c.restore();
}
function salon(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -700, -500, W + 1400, SAL.zem + 500, '#8c7c6a', { desen: true });
  c.fillStyle = '#6a5a4a'; c.fillRect(-700, SAL.zem - 26, W + 1400, 26); // süpürgelik
  // pencere (solda, akşam)
  M.pencere(c, -160, 560, 300, 400, (q, x, y, w, h) => { q.fillStyle = dogrusalGrad(q, 0, y, 0, y + h, [[0, '#1c2244'], [1, '#4a3a5a']]); q.fillRect(x, y, w, h); q.fillStyle = '#f2d48a'; for (let i = 0; i < 6; i++) q.fillRect(x + 20 + i * 45, y + h * 0.6 + (i % 2) * 30, 14, 18); }, { cerceve: '#e8e2d6' });
  M.perde(c, -220, 520, 160, 480, '#7a3a3a', 0.25, 1, t); M.perde(c, 100, 520, 160, 480, '#7a3a3a', 0.25, -1, t);
  // duvar: anne fotoğrafı + raf
  anneFotosu(c, 455, 745, 160, 210);
  // yandaki duvar lambası (sıcak)
  sekil(c, cokgen([[840, 600], [900, 600], [914, 660], [826, 660]]), '#f2e2c0', { lw: 3 });
  cizgi(c, [[870, 660], [870, 690]], 6, '#6a5a4a');
  // kapı (sağda, koridora açılır)
  M.kapiCiz(c, SAL.kapiX, SAL.zem, SAL.kapiW, SAL.kapiH, { acik: o.kapiAcik == null ? 0.75 : o.kapiAcik, icRenk: '#2a2420', gece: false });
  M.zemin(c, -700, SAL.zem, W + 1400, 900, '#6a4a32');
  M.kilim(c, 120, 1640, 860, 170);
  // kanepe
  const KY = 1440;
  sekil(c, yuvarlakDik(150, 1180, 760, 300, 40), '#4a3e52', { lw: 5 }); // sırt
  sekil(c, yuvarlakDik(170, KY - 20, 720, 120, 24), '#584a62', { lw: 5 }); // oturak
  for (const kx of [110, 880]) sekil(c, yuvarlakDik(kx, 1300, 90, 260, 36), '#4a3e52', { lw: 5 }); // kolçaklar
  for (const lx of [180, 860]) sekil(c, yuvarlakDik(lx, 1560, 22, 40, 4), '#2a2020', { lw: 3 });
  sekil(c, yuvarlakDik(200, 1230, 160, 120, 30), '#8a7a5a', { lw: 4 }); // kırlent
  // sağda tekli koltuk (misafir)
  if (o.tekli !== false) {
    sekil(c, yuvarlakDik(-560, 1220, 330, 260, 40), '#5a4a3a', { lw: 5 });
    sekil(c, yuvarlakDik(-540, KY - 20, 290, 120, 24), '#6a5a48', { lw: 5 });
  }
  // sehpa: helva + çay
  sekil(c, yuvarlakDik(300, 1590, 460, 24, 6), '#5a3a26', { lw: 4 });
  for (const lx of [320, 720]) sekil(c, yuvarlakDik(lx, 1612, 18, 100, 3), '#4a2e1e', { lw: 3 });
  helvaTabagi(c, 420, 1584, 0.8);
  cayBardagi(c, 580, 1588, 0.9); cayBardagi(c, 660, 1590, 0.9);
  // sıcak lamba ışıkları
  const isiklar = [[870, 640, 1100 * titre(t, 0.3), 0.85], [300, 800, 900, 0.5]];
  return isiklar;
}
const SALON_KY = 1440; // kanepe oturak çizgisi

// =====================================================================
// KORİDOR (modern daire, tek kaçış noktalı) — sonunda dış kapı
// =====================================================================
const KOR = { ex0: 420, ex1: 660, ey0: 860, ey1: 1170, nx0: -620, nx1: 1700, ny0: -97, ny1: 2900 };
// derinlik g (0 = uç duvar, 1 = yakın düzlem) → duvar noktaları
const korSol = (g) => ({ x: lerp(KOR.ex0, KOR.nx0, g), ust: lerp(KOR.ey0, KOR.ny0, g), alt: lerp(KOR.ey1, KOR.ny1, g) });
const korSag = (g) => ({ x: lerp(KOR.ex1, KOR.nx1, g), ust: lerp(KOR.ey0, KOR.ny0, g), alt: lerp(KOR.ey1, KOR.ny1, g) });
const korGen = (y) => 240 + (y - 1170) / 0.832; // zemin y'sinde koridor genişliği
const korSc = (y) => 0.000951 * korGen(y); // o derinlikte duran kişinin ölçeği
const zeminG = (y) => (y - KOR.ey1) / (KOR.ny1 - KOR.ey1); // zemin y → derinlik
// sağ duvardaki kapı (Defne'nin odası): g0..g1
const DK = { g0: 0.12, g1: 0.24 };
function yanKapi(c, kos, g0, g1, o = {}) {
  const a = kos(g0), b = kos(g1), yuk = 0.8;
  const at = lerp(a.alt, a.ust, yuk), bt = lerp(b.alt, b.ust, yuk);
  const ic = cokgen([[a.x, a.alt], [a.x, at], [b.x, bt], [b.x, b.alt]]);
  sekil(c, ic, o.icRenk || '#08080c', { lw: 4 });
  if (o.icIsik) { c.save(); c.clip(ic); c.fillStyle = rgba(EKRAN_ISIK, 0.25 * o.icIsik); c.fill(ic); c.restore(); }
  // açık kanat (koridora doğru)
  const ac = o.acik == null ? 0.7 : o.acik;
  const kx = lerp(b.x, b.x - (b.x - a.x) * 0.2, 0) , kw = (b.x - a.x) * (1 - ac);
  if (ac < 0.98) sekil(c, cokgen([[a.x, a.alt], [a.x, at], [a.x + kw, lerp(at, bt, 1 - ac)], [a.x + kw, lerp(a.alt, b.alt, 1 - ac)]]), '#7a6a5a', { lw: 4 });
  else { // kanat duvara yaslı (görüşe dik)
    const g2 = g1 + (g1 - g0) * 0.05, cc = kos(g2);
    sekil(c, cokgen([[b.x, b.alt], [b.x, bt], [b.x + 40 * (g1 + 0.3), bt - 30 * (g1 + 0.3)], [b.x + 40 * (g1 + 0.3), b.alt + 40 * (g1 + 0.3)]]), '#6a5a4a', { lw: 3 });
  }
  // kasa
  c.save(); c.strokeStyle = '#d8d2c6'; c.lineWidth = 8 * (0.4 + g1); c.lineJoin = 'round'; c.beginPath(); c.moveTo(a.x, a.alt); c.lineTo(a.x, at); c.lineTo(b.x, bt); c.lineTo(b.x, b.alt); c.stroke(); c.restore();
  return { a, b, at, bt, x: (a.x + b.x) / 2, zy: (a.alt + b.alt) / 2 };
}
// askılık (sol duvar) + asılı mont; g: derinlik
function askilik(c, g, o = {}) {
  const p = korSol(g), sk = (p.alt - p.ust) / 310 * 0.37; // uzaklık ölçeği (uç duvarda 0.37)
  const y = lerp(p.alt, p.ust, 0.68), x = p.x + 40 * sk;
  sekil(c, yuvarlakDik(x - 6 * sk, y - 10 * sk, 120 * sk, 18 * sk, 4 * sk), '#5a4232', { lw: 3 });
  for (let i = 0; i < 3; i++) cizgi(c, [[x + (14 + i * 40) * sk, y], [x + (18 + i * 40) * sk, y + 20 * sk]], 5 * sk, '#c9b07a');
  if (o.mont) {
    const mx = x + 60 * sk, my = y + 10 * sk, mw = 120 * sk, mh = 300 * sk;
    sekil(c, egri([[mx - mw * 0.2, my], [mx + mw * 0.2, my], [mx + mw * 0.55, my + mh * 0.2], [mx + mw * 0.5, my + mh], [mx - mw * 0.5, my + mh], [mx - mw * 0.55, my + mh * 0.2]], true, 0.3), '#1f2a44', { lw: 3 });
    const ci = o.cepIsik || 0;
    if (ci > 0) { const jx = Math.sin((o.t || 0) * 90) * 2 * ci; isik(c, mx + mw * 0.25 + jx, my + mh * 0.72, 130 * sk + 40, EKRAN_ISIK, 0.6 * ci); }
    return [mx + mw * 0.25, my + mh * 0.72];
  }
  return null;
}
// dış kapı (uç duvar ortası); acik 0..1 (içeri doğru açılır, sahanlık ışığı)
function disKapi(c, o = {}) {
  const w = 128, h = 252, x = 540 - w / 2, zy = KOR.ey1;
  sekil(c, yuvarlakDik(x - 10, zy - h - 10, w + 20, h + 10, 3), '#3a3430', { lw: 4 });
  const ac = o.acik || 0;
  c.fillStyle = '#0a0a0e'; c.fillRect(x, zy - h, w, h);
  if (ac > 0) { // sahanlık (soğuk floresan)
    c.save(); c.beginPath(); c.rect(x, zy - h, w, h); c.clip();
    c.fillStyle = dogrusalGrad(c, 0, zy - h, 0, zy, [[0, '#8a9aa0'], [1, '#5a6668']]); c.fillRect(x, zy - h, w, h);
    c.fillStyle = '#4a5052'; c.fillRect(x, zy - 40, w, 40);
    if (o.disari) o.disari(c);
    c.restore();
  }
  const kw = w * (1 - ac);
  sekil(c, yuvarlakDik(x, zy - h, Math.max(2, kw), h, 2), '#6a4a34', { lw: 4, golge: (q) => {
    q.strokeStyle = rgba('#2a1a12', 0.45); q.lineWidth = 3; q.strokeRect(x + kw * 0.15, zy - h * 0.88, kw * 0.7, h * 0.32); q.strokeRect(x + kw * 0.15, zy - h * 0.48, kw * 0.7, h * 0.36);
  } });
  if (kw > 20) {
    sekil(c, elips(x + kw * 0.5, zy - h * 0.76, 5, 5), '#c9c3a0', { lw: 2 }); // dürbün
    sekil(c, yuvarlakDik(x + kw * 0.8, zy - h * 0.5, 14, 6, 2), '#c9b07a', { lw: 2 }); // kol
    // kilit + anahtar (döner)
    const kx = x + kw * 0.84, ky = zy - h * 0.43;
    sekil(c, elips(kx, ky, 6, 6), '#c9b07a', { lw: 2 });
    if (o.anahtar != null) { c.save(); c.translate(kx, ky); c.rotate(o.anahtar); sekil(c, yuvarlakDik(-2.5, -3, 5, 16, 1), '#d8d0b0', { lw: 1.5 }); c.restore(); }
  }
  return { x: 540, zy };
}
// koridor; o: { gece, tavan (lamba 0..1), kapiAcik, anahtar, defneKapi {acik, icIsik}, mont, cepIsik, mutfak }
function koridor(c, s, o = {}) {
  const t = s.t, { ex0, ex1, ey0, ey1 } = KOR;
  c.fillStyle = '#16141a'; c.fillRect(-700, -700, W + 1400, H + 1400);
  // tavan
  sekil(c, cokgen([[ex0, ey0], [ex1, ey0], [KOR.nx1, KOR.ny0], [KOR.nx1, -900], [KOR.nx0, -900], [KOR.nx0, KOR.ny0]]), '#d8d2c8', { kontur: false });
  // zemin (parke, balıksırtı yerine düz)
  const zem = cokgen([[ex0, ey1], [ex1, ey1], [KOR.nx1, KOR.ny1], [KOR.nx1, 3200], [KOR.nx0, 3200], [KOR.nx0, KOR.ny1]]);
  sekil(c, zem, '#7a5a3e', { kontur: false });
  c.save(); c.clip(zem); c.strokeStyle = rgba('#3a2618', 0.5); c.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(540 + i * 15, ey1); c.lineTo(540 + i * 145, 2900); c.stroke(); }
  for (let k = 1; k < 14; k++) { const f = Math.pow(k / 13, 1.8), y = lerp(ey1, 2900, f); c.strokeStyle = rgba('#3a2618', 0.22); c.beginPath(); c.moveTo(-800, y); c.lineTo(1900, y); c.stroke(); }
  // yolluk halı
  c.fillStyle = rgba('#5a2e2e', 0.85); c.fill(cokgen([[495, ey1], [585, ey1], [1100, 2900], [-20, 2900]]));
  c.restore();
  // yan duvarlar
  for (const tr of [-1, 1]) {
    const yak = tr < 0 ? KOR.nx0 : KOR.nx1, uz = tr < 0 ? ex0 : ex1;
    const d = cokgen([[uz, ey0], [uz, ey1], [yak, KOR.ny1], [yak, KOR.ny0]]);
    sekil(c, d, tr < 0 ? '#bdb2a0' : '#b0a594', { kontur: false });
    // süpürgelik
    c.save(); c.clip(d); c.strokeStyle = '#8a7a66'; c.lineWidth = 6; c.beginPath(); c.moveTo(uz, ey1 - 8); c.lineTo(yak, KOR.ny1 - 80); c.stroke(); c.restore();
  }
  // uç duvar + dış kapı
  sekil(c, cokgen([[ex0, ey0], [ex1, ey0], [ex1, ey1], [ex0, ey1]]), '#c4baa8', { kontur: false });
  const dk = disKapi(c, { acik: o.kapiAcik || 0, anahtar: o.anahtar, disari: o.disari });
  // sol duvarda tablo (manzara)
  { const a = korSol(0.3), b = korSol(0.42); const yt = (p) => lerp(p.alt, p.ust, 0.72), yb = (p) => lerp(p.alt, p.ust, 0.5);
    sekil(c, cokgen([[a.x, yt(a)], [b.x, yt(b)], [b.x, yb(b)], [a.x, yb(a)]]), '#3e5a6a', { lw: 4, kontur: '#2a2420' }); }
  // sol duvarda askılık
  const cep = askilik(c, 0.07, { mont: o.mont, cepIsik: o.cepIsik, t });
  // sağ duvarda Defne'nin odası
  const dkapi = yanKapi(c, korSag, DK.g0, DK.g1, o.defneKapi || {});
  // tavan lambası
  const tl = o.tavan == null ? (o.gece ? 0 : 1) : o.tavan;
  sekil(c, elips(540, 640, 70, 18), tl > 0.05 ? '#fff6dc' : '#8a8680', { lw: 3 });
  const isiklar = [];
  if (tl > 0.02) isiklar.push([540, 760, 1500, tl]);
  if (o.kapiAcik) isiklar.push([540, 1060, 420, 0.9 * o.kapiAcik]);
  // dış kapının altından sızan sahanlık ışığı
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#b8c8d0', o.kapiAltIsik == null ? 0.5 : o.kapiAltIsik); c.fillRect(478, ey1 - 4, 124, 4); c.restore();
  isiklar.push([540, ey1, 220, 0.45]);
  if (o.defneKapi && o.defneKapi.icIsik) isiklar.push([dkapi.x, dkapi.zy - 260, 520, 0.6 * o.defneKapi.icIsik]);
  if (cep && o.cepIsik) isiklar.push([cep[0], cep[1], 380, 0.8 * o.cepIsik]);
  return { isiklar, dkapi, dk, cep };
}

// =====================================================================
// EGE'NİN ODASI (gece)
// =====================================================================
const EOD = { zem: 1500 };
function yildizlar(c, t) {
  const r = tohum(44);
  for (let i = 0; i < 16; i++) { const x = -100 + r() * 1300, y = 300 + r() * 300; c.fillStyle = rgba('#f6eaa0', 0.5 + 0.3 * Math.sin(t * 2 + i)); M.yildiz(c, x, y, 14 + r() * 8); }
}
function egeOda(c, s, o = {}) {
  const t = s.t;
  M.duvar(c, -500, -500, W + 1000, EOD.zem + 500, '#5a7aa0');
  yildizlar(c, t);
  // pencere (yatağın üstünde)
  M.pencere(c, 380, 560, 320, 380, (q, x, y, w, h) => { M.gok(q, x, y, w, h, 'gece', t); q.fillStyle = '#0c1018';
    q.beginPath(); q.moveTo(x - 10, y + h * 0.3); q.quadraticCurveTo(x + w * 0.4, y + h * 0.25, x + w * 0.7, y + h * 0.05); q.lineTo(x + w * 0.72, y + h * 0.1); q.quadraticCurveTo(x + w * 0.45, y + h * 0.33, x - 10, y + h * 0.38); q.fill();
    if (o.elIzi) elIzi(q, x + w * 0.3, y + h * 0.62, 0.32, o.elIzi); }, { cerceve: '#e8e4dc', bugu: 0.25 });
  M.perde(c, 330, 520, 120, 460, '#e8c25a', 0.35, 1, t); M.perde(c, 630, 520, 120, 460, '#e8c25a', 0.35, -1, t);
  // raf + oyuncaklar
  sekil(c, yuvarlakDik(820, 820, 220, 16, 4), '#e8e2d6', { lw: 3 });
  sekil(c, yuvarlakDik(840, 750, 50, 70, 6), '#d8453a', { lw: 3 }); sekil(c, elips(930, 790, 30, 30), '#f2c84a', { lw: 3 }); sekil(c, yuvarlakDik(970, 760, 40, 60, 4), '#4a8ad0', { lw: 3 });
  // duvarda çocuk resmi
  sekil(c, yuvarlakDik(-60, 700, 220, 160, 4), '#f4f0e6', { lw: 3, golge: (q) => { q.fillStyle = '#f2c84a'; q.beginPath(); q.arc(0, 740, 26, 0, 7); q.fill(); q.fillStyle = '#4a9a4a'; q.fillRect(-60, 820, 220, 40); } });
  M.zemin(c, -500, EOD.zem, W + 1000, 900, '#8a6a4a');
  sekil(c, elips(540, 1760, 420, 60), '#d88a8a', { lw: 4 });
  // yatak (pencerenin altında)
  sekil(c, yuvarlakDik(120, 1180, 50, 420, 10), '#e8e2d6', { lw: 4 }); sekil(c, yuvarlakDik(910, 1300, 50, 300, 10), '#e8e2d6', { lw: 4 });
  sekil(c, yuvarlakDik(160, 1440, 760, 120, 8), '#d8d2c4', { lw: 4 });
  for (const lx of [180, 880]) sekil(c, yuvarlakDik(lx, 1556, 24, 40, 4), '#b8b0a0', { lw: 3 });
  sekil(c, yuvarlakDik(164, 1384, 752, 66, 18), '#f2f2f6', { lw: 4 });
  sekil(c, yuvarlakDik(180, 1326, 170, 66, 26), '#fffaf2', { lw: 4 });
  sekil(c, egri([[360, 1384], [912, 1380], [920, 1450], [905, 1540], [700, 1545], [480, 1520], [340, 1450]], true, 0.35), '#4a8ad0', { lw: 4, golge: (q) => { q.fillStyle = rgba('#f6eaa0', 0.6); const r = tohum(2); for (let i = 0; i < 14; i++) M.yildiz(q, 380 + r() * 520, 1400 + r() * 120, 10); } });
  // gece lambası (ay)
  sekil(c, yuvarlakDik(980, 1400, 120, 160, 6), '#e8e2d6', { lw: 4 });
  sekil(c, egri([[1040, 1310], [1070, 1340], [1072, 1380], [1040, 1398], [1056, 1360], [1052, 1330]], true, 0.4), '#ffe9a0', { lw: 3 });
  const isiklar = [[1050, 1360, 700, 0.75], [540, 760, 620, 0.5]];
  isik(c, 1050, 1360, 300, '#ffd27a', 0.3);
  return isiklar;
}
// buğulu camda el izi; g: görünürlük
function elIzi(c, x, y, sc, g) {
  if (g <= 0) return;
  c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha = g;
  c.fillStyle = 'rgba(225,235,245,0.55)';
  c.beginPath(); c.ellipse(0, 40, 62, 74, 0, 0, 7); c.fill();
  [[-50, -40, -0.35, 70], [-20, -70, -0.1, 95], [12, -76, 0.05, 100], [42, -60, 0.2, 85]].forEach(([fx, fy, a, L]) => { c.save(); c.translate(fx, fy + 30); c.rotate(a); c.beginPath(); c.roundRect(-13, -L, 26, L + 20, 13); c.fill(); c.restore(); });
  c.save(); c.translate(-62, 60); c.rotate(-0.9); c.beginPath(); c.roundRect(-14, -70, 28, 80, 14); c.fill(); c.restore();
  // damlalar
  c.fillStyle = 'rgba(225,235,245,0.5)'; for (const [dx, L] of [[-30, 120], [10, 160], [40, 90]]) { c.beginPath(); c.roundRect(dx - 3, 90, 6, L * kis(g * 1.2), 3); c.fill(); }
  c.restore();
}
// pencere yakın (insert): buğulu cam, dışarıda karanlık ağaç, el izi
function pencereYakin(c, s, g) {
  const t = s.t;
  c.fillStyle = dogrusalGrad(c, 0, 0, 0, H, [[0, '#0a0e1c'], [1, '#18223a']]); c.fillRect(-600, -600, W + 1200, H + 1200);
  c.fillStyle = '#05070c'; c.beginPath(); c.moveTo(-200, 500); c.quadraticCurveTo(500, 420, 1300, 80); c.lineTo(1300, 180); c.quadraticCurveTo(500, 560, -200, 620); c.fill();
  // buğu
  c.fillStyle = radyalGrad(c, 540, 960, 200, 1100, [[0, 'rgba(200,215,235,0.12)'], [1, 'rgba(200,215,235,0.38)']]); c.fillRect(-600, -600, W + 1200, H + 1200);
  const r = tohum(9); c.fillStyle = 'rgba(230,240,250,0.35)';
  for (let i = 0; i < 120; i++) { c.beginPath(); c.arc(r() * 1200 - 60, r() * 2000 - 40, 2 + r() * 5, 0, 7); c.fill(); }
  elIzi(c, 540, 900, 2.6, g);
  // pencere kasası
  c.strokeStyle = '#e8e4dc'; c.lineWidth = 70; c.strokeRect(-20, -20, W + 40, H + 40);
  cizgi(c, [[-100, 1500], [1180, 1500]], 60, '#e8e4dc');
  isik(c, 540, 1700, 700, '#ffd27a', 0.12);
}

// =====================================================================
// YAKIN ÇEKİM EŞYALAR: çamurlu ayakkabılar, montun cebi
// =====================================================================
function ayakkabi(c, x, y, sc, ayna = false) {
  c.save(); c.translate(x, y); c.scale(sc * (ayna ? -1 : 1), sc);
  sekil(c, egri([[-150, 30], [-160, -30], [-110, -70], [20, -80], [120, -60], [170, -10], [160, 30]], true, 0.4), '#2a1e18', { lw: 6, golge: (q) => {
    q.fillStyle = '#4a3020'; q.fillRect(-170, 10, 360, 30);
    const r = tohum(Math.floor(x)); for (let i = 0; i < 40; i++) { q.fillStyle = rgba(r() < 0.5 ? '#5a3e2a' : '#7a5a3a', 0.85); q.beginPath(); q.arc(-160 + r() * 330, -10 + r() * 50, 6 + r() * 14, 0, 7); q.fill(); }
    q.fillStyle = rgba('#fff', 0.1); q.fillRect(-100, -70, 160, 16);
  } });
  for (let i = 0; i < 4; i++) cizgi(c, [[-40 + i * 22, -72], [-30 + i * 22, -50]], 5, '#141010');
  c.restore();
}
function ayakkabiYakin(c, s) {
  c.fillStyle = '#5a4030'; c.fillRect(-600, -600, W + 1200, H + 1200);
  const r = tohum(15); c.strokeStyle = rgba('#2a1a10', 0.5); c.lineWidth = 4;
  for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(-600, -300 + i * 150); c.lineTo(1700, -300 + i * 150 + 30); c.stroke(); }
  // paspas
  sekil(c, yuvarlakDik(80, 640, 920, 640, 20), '#8a6a3a', { lw: 6, golge: (q) => {
    q.strokeStyle = rgba('#5a4020', 0.5); q.lineWidth = 3; for (let i = 0; i < 60; i++) { q.beginPath(); q.moveTo(90 + i * 15, 650); q.lineTo(90 + i * 15 + 4, 1270); q.stroke(); }
    q.fillStyle = rgba('#3a2a14', 0.75); q.font = 'bold 74px Sans2'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('HOŞ GELDİNİZ', 540, 1180);
  } });
  ayakkabi(c, 380, 900, 1.25, false); ayakkabi(c, 700, 960, 1.25, true);
  // toprak izi (kapıdan içeri)
  for (let i = 0; i < 70; i++) { const y = 1300 + r() * 600, x = 380 + (r() - 0.5) * 300 + (y - 1300) * 0.2; c.fillStyle = rgba(r() < 0.5 ? '#3a2618' : '#6a4a30', 0.9); c.beginPath(); c.ellipse(x, y, 6 + r() * 14, 4 + r() * 9, r(), 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { const x = 200 + r() * 700, y = 600 + r() * 700; c.fillStyle = rgba('#3a2618', 0.8); c.beginPath(); c.arc(x, y, 3 + r() * 6, 0, 7); c.fill(); }
  // kapıdan gelen soğuk ışık
  isik(c, 540, 300, 900, '#a8b8d0', 0.25);
}
function montYakin(c, s, cepIsik, t, o = {}) {
  c.fillStyle = '#b0a594'; c.fillRect(-600, -600, W + 1200, H + 1200);
  // askı rafı
  sekil(c, yuvarlakDik(-100, 340, 1300, 70, 10), '#5a4232', { lw: 6 });
  for (const x of [160, 540, 920]) sekil(c, egri([[x - 10, 400], [x + 10, 400], [x + 14, 520], [x + 50, 560], [x + 40, 580], [x - 6, 540]], true, 0.3), '#c9b07a', { lw: 4 });
  // mont (lacivert, büyük)
  const jx = cepIsik > 0 ? Math.sin(t * 80) * 3 * cepIsik : 0;
  c.save(); c.translate(jx, 0);
  sekil(c, egri([[420, 520], [660, 520], [900, 760], [930, 1900], [150, 1900], [180, 760]], true, 0.25), '#1f2a44', { lw: 6, golge: (q) => {
    q.fillStyle = rgba('#000', 0.2); q.fillRect(560, 520, 400, 1400);
    q.strokeStyle = rgba('#3a4a6a', 0.6); q.lineWidth = 5; q.beginPath(); q.moveTo(540, 560); q.lineTo(540, 1900); q.stroke();
    for (let i = 0; i < 5; i++) { q.fillStyle = '#c9b07a'; q.beginPath(); q.arc(510, 760 + i * 220, 12, 0, 7); q.fill(); }
  } });
  sekil(c, egri([[420, 520], [540, 640], [660, 520], [620, 760], [540, 820], [460, 760]], true, 0.3), '#2a3654', { lw: 5 });
  // cep (sağ alt) + içinden sızan ekran ışığı
  sekil(c, yuvarlakDik(600, 1300, 230, 30, 8), '#18223a', { lw: 4 });
  if (cepIsik > 0) {
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = dogrusalGrad(c, 0, 1300, 0, 1180, [[0, `rgba(150,190,255,${0.9 * cepIsik})`], [1, 'rgba(150,190,255,0)']]); c.fillRect(610, 1180, 210, 125);
    c.restore();
    isik(c, 715, 1330, 420, EKRAN_ISIK, 0.6 * cepIsik);
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rgba('#a8c4ff', 0.25 * cepIsik); c.fillRect(620, 1330, 190, 180); c.restore();
  }
  if (o.disari) { // telefon cepten yarı dışarıda: ekranda "Defne arıyor"
    const cy = 1310 - 330 * o.disari;
    c.save(); c.beginPath(); c.rect(-600, -600, W + 1200, 1315 + 600); c.clip();
    isik(c, 715, cy + 120, 560, EKRAN_ISIK, 0.5);
    O.telefon(c, 715, cy + 250, 250, 500, ekranGelen({ t, ad: 'Defne', alt: 'arıyor…', avatar: ayAvatar, ust: true }), { rot: 0.06 });
    c.restore();
    sekil(c, yuvarlakDik(600, 1300, 230, 30, 8), '#18223a', { lw: 4 });
  }
  c.restore();
}

// ---------- çekim yardımcıları ----------
// ekranda sabit küçük başlık ("BİR GÜN ÖNCE")
function ustYazi(c, metin, g) {
  if (g <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = g;
  c.font = 'bold 46px Serif2'; c.letterSpacing = '8px'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 8; c.strokeStyle = 'rgba(20,12,8,0.7)'; c.strokeText(metin, W / 2, 330);
  c.fillStyle = '#fbf3e4'; c.fillText(metin, W / 2, 330);
  c.restore();
}
// iki kol pozu arasında geçiş ([açı, büküm] dizileri ya da KOL adları)
const KOLP = require('../karakter').KOL;
function kolLerp(a, b, f) { const A2 = Array.isArray(a) ? a : KOLP[a], B2 = Array.isArray(b) ? b : KOLP[b]; return [lerp(A2[0], B2[0], f), lerp(A2[1], B2[1], f)]; }
// sönümlü darbe: an'dan sonra 0..1
const darbe = (u, an, sure = 0.35) => (u >= an && u < an + sure ? Math.pow(1 - (u - an) / sure, 2) : 0);
// kamera "yumruğu": vuruş anında ani yakınlaşma
const yumruk = (u, an, guc = 0.08) => guc * darbe(u, an, 0.5);

module.exports = {
  ustYazi, kolLerp, darbe, yumruk,
  EKRAN_ISIK, kulakKolu, karanfilAvatar, ayAvatar, ekranGelen, ekranKonusma, ekranBitti, ekranGiden, ekranSohbet, telefonYakin, kucukTelefon, elTelefon,
  ODA, defneOda, servi, mezarTasi, karanfil, tazeMezar, mezarlik, soguk, mezarYakin,
  SAL, SALON_KY, anneFotosu, salon, cayBardagi, helvaTabagi,
  KOR, korSol, korSag, korGen, korSc, zeminG, DK, koridor, askilik,
  EOD, egeOda, elIzi, pencereYakin, ayakkabiYakin, montYakin,
};
