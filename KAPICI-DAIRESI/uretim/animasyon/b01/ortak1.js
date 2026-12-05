// KAPICI DAİRESİ 1. Bölüm — ortak mekânlar ve nesneler
// Güvercin Apt. cephesi, giriş holü, merdiven sahanlığı, kapı deliği (balık gözü), Daire 9 salon / mutfak / kapı içi,
// bodrum kapısı, kazan dairesi; ekmek poşeti, çöp torbası, not, kürek, koli, taksi, terlik izi, duvar saati
const C = require('../cekirdek');
const O = require('../ortak');
const Kr = require('../karakter');
const { W, H, P, egri, elips, cokgen, sekil, uzuv, cizgi, karis, koyu, acik, rgba, radyalGrad, dogrusalGrad, yuvarlakDik, tohum, KONTUR, isik, kis, lerp } = C;

const R = {
  krem: '#ecdcb8', kremK: '#d9c49a', tas: '#cdbf9f', yagliBoya: '#7f9a8a', ustDuvar: '#efe6d2', mermer: '#e6e0d4', mermerK: '#c4bcae',
  kapi: '#7a4a2e', pirinc: '#c9a14a', yesil: '#3f6b4f', ates: '#ff9a3a', gece: '#1c2748',
};
const ZEMIN = 1700; // cephe: kaldırım üst çizgisi

// ---------- ışık yardımcıları ----------
function ampul(ctx, x, y, g, t = 0) { // tavandan sarkan çıplak ampul
  cizgi(ctx, [[x, -400], [x, y - 40]], 4, '#2a2420');
  sekil(ctx, yuvarlakDik(x - 12, y - 46, 24, 22, 4), '#5a5048', { lw: 3 });
  sekil(ctx, elips(x, y, 22, 28), g > 0.05 ? karis('#fff3c8', '#d8d0c0', 1 - g) : '#cfc7b8', { lw: 3 });
  if (g > 0.02) { isik(ctx, x, y, 90, '#fff6d6', 0.9 * g); isik(ctx, x, y + 200, 900, '#ffd27a', 0.33 * g); }
}
function karanlikMavi(ctx, g) { // ışık sönünce lacivert karanlık
  if (g <= 0) return;
  O.gece(ctx, 0.85 * g, '#26345e'); O.karartma(ctx, 0.42 * g);
}
function otomat(ctx, x, y, isikVar) { // merdiven otomatı düğmesi; karanlıkta turuncu parlar
  sekil(ctx, yuvarlakDik(x - 26, y - 34, 52, 68, 8), '#efe9dc', { lw: 3 });
  sekil(ctx, elips(x, y, 13, 13), isikVar ? '#e6b46a' : '#ff8a2a', { lw: 2.5 });
  if (!isikVar) { isik(ctx, x, y, 60, '#ff8a2a', 0.7); isik(ctx, x, y, 16, '#ffe0b0', 0.9); }
}

// ---------- duvar dokuları ----------
function holDuvar(ctx, x0, x1, y0, yBant, y1) { // alt yarı yağlı boya, üst yarı kirli beyaz
  ctx.fillStyle = R.ustDuvar; ctx.fillRect(x0, y0, x1 - x0, yBant - y0);
  ctx.fillStyle = R.yagliBoya; ctx.fillRect(x0, yBant, x1 - x0, y1 - yBant);
  ctx.fillStyle = rgba('#000000', 0.08); ctx.fillRect(x0, yBant + (y1 - yBant) * 0.6, x1 - x0, (y1 - yBant) * 0.4);
  cizgi(ctx, [[x0, yBant], [x1, yBant]], 8, '#4d5f52');
  const r = tohum(Math.round(x0 + y0)); ctx.save(); ctx.globalAlpha = 0.07;
  for (let i = 0; i < 60; i++) { ctx.fillStyle = r() < 0.5 ? '#6b5a40' : '#ffffff'; ctx.beginPath(); ctx.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 20 + r() * 90, 8 + r() * 30, r() * 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
function mermerZemin(ctx, x0, x1, y0, y1, o = {}) { // perspektifte dama mermer
  ctx.fillStyle = R.mermer; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const n = 7, cx = (x0 + x1) / 2;
  for (let j = 0; j < n; j++) {
    const ya = y0 + (y1 - y0) * Math.pow(j / n, 1.35), yb = y0 + (y1 - y0) * Math.pow((j + 1) / n, 1.35);
    const ga = 1 + j * 0.25, gb = 1 + (j + 1) * 0.25;
    for (let i = -8; i < 8; i++) {
      if ((i + j) % 2 === 0) continue;
      const k = 150;
      ctx.fillStyle = o.renk2 || R.mermerK;
      ctx.beginPath(); ctx.moveTo(cx + i * k * ga, ya); ctx.lineTo(cx + (i + 1) * k * ga, ya); ctx.lineTo(cx + (i + 1) * k * gb, yb); ctx.lineTo(cx + i * k * gb, yb); ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = dogrusalGrad(ctx, 0, y0, 0, y0 + 160, [[0, 'rgba(0,0,0,0.18)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x0, y0, x1 - x0, 160);
}
function islakParilti(ctx, x0, x1, y0, y1, g, t) { // ıslak zemin parıltısı
  if (g <= 0) return;
  const r = tohum(41); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), w = 40 + r() * 160;
    ctx.fillStyle = `rgba(220,235,255,${(0.1 + r() * 0.16) * g * (0.8 + 0.2 * Math.sin(t * 2 + i))})`;
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.12, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---------- nesneler ----------
function terlikIzi(ctx, x, y, s, rot, a = 0.6, sol = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (sol ? 1 : -1), s); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(40,55,70,0.55)';
  ctx.beginPath(); ctx.ellipse(0, -14, 15, 24, 0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1, 22, 12, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(210,230,255,0.55)'; ctx.beginPath(); ctx.ellipse(-5, -20, 5, 9, 0.2, 0, 7); ctx.fill();
  ctx.restore();
}
function torba(ctx, x, y, s, o = {}) { // ağzı bağlı siyah çöp torbası (taban ortası x,y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 120, 18, 0, 0, 7); ctx.fill();
  const g = o.renk || '#1d1e22';
  sekil(ctx, egri([[-100, -6], [-118, -90], [-84, -190], [-26, -232], [26, -232], [84, -190], [118, -90], [100, -6], [0, 4]], true, 0.5), g, { lw: 5, golge: (c) => {
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 8; c.lineCap = 'round';
    c.stroke(egri([[-70, -60], [-82, -130], [-50, -190]], false)); c.lineWidth = 4; c.stroke(egri([[30, -40], [60, -110]], false));
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 4; c.stroke(egri([[-20, -220], [-10, -120], [-30, -20]], false)); c.stroke(egri([[40, -215], [30, -150], [50, -60]], false));
  } });
  sekil(ctx, egri([[-26, -228], [-40, -290], [-6, -262], [6, -262], [40, -292], [26, -228]], true, 0.4), g, { lw: 4 });
  sekil(ctx, elips(0, -246, 18, 12), koyu(g, 0.1), { lw: 3 });
  if (o.yazi) { ctx.font = 'bold 120px ElYazisi'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(245,240,225,0.92)'; ctx.fillText(o.yazi, 4, -112); }
  ctx.restore();
}
function ekmek(ctx, x, y, s, rot = 0) { // francala
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sekil(ctx, egri([[-110, 10], [-100, -30], [-40, -52], [50, -50], [104, -24], [112, 12], [40, 30], [-60, 30]], true, 0.5), '#d98f45', { lw: 4.5, golge: (c) => {
    c.fillStyle = 'rgba(255,230,170,0.35)'; c.beginPath(); c.ellipse(-10, -34, 80, 12, 0, 0, 7); c.fill();
    c.strokeStyle = '#f2cf8a'; c.lineWidth = 7; c.lineCap = 'round'; for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * 52 - 22, -34); c.lineTo(i * 52 + 22, -8); c.stroke(); } } });
  ctx.restore();
}
function buhar(ctx, x, y, t, s = 1, a = 0.5) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const f = ((t * 0.45 + i / 3) % 1), yy = y - f * 220 * s, al = Math.sin(f * Math.PI) * a;
    ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = (14 - f * 6) * s;
    ctx.beginPath(); ctx.moveTo(x + (i - 1) * 34 * s, yy + 60 * s);
    ctx.bezierCurveTo(x + (i - 1) * 34 * s + 26 * s * Math.sin(t * 2 + i), yy + 20 * s, x + (i - 1) * 30 * s - 22 * s, yy - 10 * s, x + (i - 1) * 34 * s + 10 * s * Math.sin(t * 3 + i), yy - 50 * s);
    ctx.stroke();
  }
  ctx.restore();
}
// kapı kolunda asılı bez ekmek poşeti (kol noktası x,y)
function ekmekPoset(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sal = Math.sin(t * 1.6) * 0.03; ctx.rotate(sal);
  cizgi(ctx, [[-40, 70], [-8, 0], [10, 0], [44, 72]], 7, '#8a6e4e');
  if (o.buhar !== false) buhar(ctx, 0, 70, t, 1, o.buharA || 0.55);
  ekmek(ctx, -18, 64, 0.85, -0.5);
  if (o.not) { ctx.save(); ctx.translate(46, 96); ctx.rotate(0.22); sekil(ctx, C.cokgen([[-34, -50], [34, -50], [38, 40], [-30, 44]]), '#f4ecd6', { lw: 3 }); for (let i = 0; i < 4; i++) cizgi(ctx, [[-22, -30 + i * 18], [24 - (i % 2) * 10, -30 + i * 18]], 3, '#5a4a6a'); ctx.restore(); }
  sekil(ctx, egri([[-80, 80], [80, 80], [92, 300], [0, 318], [-92, 300]], true, 0.3), '#e8dcc2', { lw: 5, golge: (c) => {
    c.fillStyle = rgba('#a08a6a', 0.25); c.fillRect(30, 80, 80, 260);
    c.strokeStyle = '#c0392b'; c.lineWidth = 6; c.beginPath(); c.moveTo(-86, 120); c.lineTo(86, 120); c.stroke();
    c.font = 'bold 40px ElYazisi'; c.fillStyle = '#8a3a2a'; c.textAlign = 'center'; c.fillText('FIRIN', 0, 210);
  } });
  ctx.restore();
}
function kapiKolu(ctx, x, y, s = 1) { // pirinç kapı kolu (pivot x,y)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-18, -60, 36, 150, 14), '#b88f3e', { lw: 3.5 });
  sekil(ctx, yuvarlakDik(-90, -12, 100, 26, 12), R.pirinc, { lw: 3.5, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-88, -10, 96, 7); } });
  sekil(ctx, elips(0, 0, 16, 16), '#d9b25a', { lw: 3 });
  sekil(ctx, yuvarlakDik(-7, 44, 14, 30, 7), '#3a2a1a', { lw: 2 });
  ctx.restore();
}
function elNotu(ctx, x, y, w, h, satirlar, o = {}) { // eski el yazısı not
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
  sekil(ctx, C.cokgen([[-w / 2, -h / 2], [w / 2, -h / 2 + 6], [w / 2 - 4, h / 2], [-w / 2 + 6, h / 2 - 4]]), o.renk || '#f2e7c9', { lw: 4, golge: (c) => {
    c.strokeStyle = 'rgba(120,140,190,0.35)'; c.lineWidth = 2; for (let yy = -h / 2 + 60; yy < h / 2 - 10; yy += o.aralik || 66) { c.beginPath(); c.moveTo(-w / 2, yy + 14); c.lineTo(w / 2, yy + 14); c.stroke(); }
    c.fillStyle = 'rgba(150,110,50,0.12)'; c.beginPath(); c.ellipse(w * 0.3, h * 0.3, w * 0.25, h * 0.2, 0.4, 0, 7); c.fill();
  } });
  ctx.textAlign = o.hiza || 'left'; ctx.textBaseline = 'alphabetic';
  const f = o.ilerle == null ? 1 : o.ilerle;
  let toplam = satirlar.reduce((a, l) => a + l.metin.length, 0), kalan = Math.floor(toplam * f);
  satirlar.forEach((l) => {
    if (kalan <= 0) return;
    const m = l.metin.slice(0, kalan); kalan -= l.metin.length;
    ctx.font = `${l.kalin ? 'bold ' : ''}${l.boy || 52}px ElYazisi`; ctx.fillStyle = l.renk || '#2f2a48';
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot || 0); ctx.fillText(m, 0, 0); ctx.restore();
    if (l.cizgi && m.length === l.metin.length) { ctx.font = `${l.kalin ? 'bold ' : ''}${l.boy || 52}px ElYazisi`; const gw = ctx.measureText(l.metin).width; const ox = (o.hiza === 'center') ? -gw / 2 : 0; cizgi(ctx, [[l.x + ox, l.y + 12], [l.x + ox + gw, l.y + 8]], 5, l.cizgi); cizgi(ctx, [[l.x + ox + 6, l.y + 24], [l.x + ox + gw - 10, l.y + 21]], 4, l.cizgi); }
  });
  ctx.restore();
}
function kurek(ctx, x, y, s, rot, o = {}) { // (x,y) sapın tutulan ucu; kürek ağzı +y yönünde
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  uzuv(ctx, [[0, -40], [0, 560]], 26, '#8a5a32', 4);
  sekil(ctx, yuvarlakDik(-36, -70, 72, 40, 14), '#5a3a22', { lw: 4 });
  sekil(ctx, egri([[-16, 540], [16, 540], [26, 600], [-26, 600]], true, 0.2), '#6a6a70', { lw: 4 });
  sekil(ctx, egri([[-96, 596], [96, 596], [104, 800], [0, 830], [-104, 800]], true, 0.25), '#7b7e86', { lw: 5, golge: (c) => {
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-80, 600, 40, 200); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(40, 600, 70, 230);
    if (o.komur) { const r = tohum(3); for (let i = 0; i < 14; i++) { c.fillStyle = r() < 0.5 ? '#1a1a1e' : '#2b2b31'; c.beginPath(); c.arc(-70 + r() * 140, 700 + r() * 110, 18 + r() * 14, 0, 7); c.fill(); } }
  } });
  ctx.restore();
}
function koli(ctx, x, y, w, h, yazi = '', o = {}) { // (x,y) sol alt
  const d = o.derin == null ? w * 0.28 : o.derin;
  sekil(ctx, cokgen([[x, y - h], [x + d * 0.6, y - h - d * 0.45], [x + w + d * 0.6, y - h - d * 0.45], [x + w, y - h]]), '#d9ad74', { lw: 4 });
  sekil(ctx, cokgen([[x + w, y], [x + w, y - h], [x + w + d * 0.6, y - h - d * 0.45], [x + w + d * 0.6, y - d * 0.45]]), '#a97a46', { lw: 4 });
  sekil(ctx, yuvarlakDik(x, y - h, w, h, 3), '#c89a62', { lw: 4, golge: (c) => { c.fillStyle = '#e9d6a8'; c.fillRect(x + w / 2 - 18, y - h, 36, h * 0.45); } });
  cizgi(ctx, [[x + w / 2 - 18 + d * 0.3, y - h - d * 0.45 * 0.5], [x + w / 2 + 18 + d * 0.3, y - h - d * 0.45 * 0.5]], 30, '#e9d6a8');
  if (yazi) { ctx.save(); ctx.font = `bold ${Math.round(Math.min(64, w * 0.2))}px ElYazisi`; ctx.fillStyle = '#2a2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(x + w / 2, y - h * 0.3); ctx.rotate(-0.05); ctx.fillText(yazi, 0, 0); ctx.restore(); }
}
function duvarSaati(ctx, x, y, r, saat, dk, o = {}) {
  sekil(ctx, elips(x, y, r + 12, r + 12), o.cerceve || '#3a3a40', { lw: 4 });
  sekil(ctx, elips(x, y, r, r), '#f5f0e4', { lw: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cizgi(ctx, [[x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82], [x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94]], i % 3 ? 3 : 6, '#2a2a30'); }
  const ah = ((saat % 12) + dk / 60) / 12 * Math.PI * 2, am = dk / 60 * Math.PI * 2;
  cizgi(ctx, [[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], 10, '#1e1e24');
  cizgi(ctx, [[x, y], [x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78]], 6, '#1e1e24');
  if (o.sn != null) { const as = o.sn / 60 * Math.PI * 2; cizgi(ctx, [[x, y], [x + Math.sin(as) * r * 0.85, y - Math.cos(as) * r * 0.85]], 2.5, '#c0392b'); }
  sekil(ctx, elips(x, y, 8, 8), '#1e1e24', { lw: 2 });
}

// ---------- taksi (yan görünüş, x,y: gövde ortası tabanı) ----------
function taksi(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.ayna ? -1 : 1), s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 6, 460, 26, 0, 0, 7); ctx.fill();
  sekil(ctx, egri([[-440, -40], [-430, -150], [-300, -175], [-190, -300], [150, -300], [260, -180], [430, -160], [450, -40], [420, -10], [-420, -10]], true, 0.18), '#f2c230', { lw: 6, golge: (c) => {
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-440, -170, 880, 16); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(-440, -80, 900, 80);
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -290); c.lineTo(-20, -20); c.stroke(); c.beginPath(); c.moveTo(250, -170); c.lineTo(250, -30); c.stroke();
  } });
  sekil(ctx, cokgen([[-175, -280], [-30, -280], [-30, -180], [-280, -180]]), '#7fa7c2', { lw: 4, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(-200, -280); c.lineTo(-150, -280); c.lineTo(-230, -180); c.lineTo(-270, -180); c.fill(); } });
  sekil(ctx, cokgen([[-10, -280], [140, -280], [235, -180], [-10, -180]]), '#7fa7c2', { lw: 4 });
  sekil(ctx, yuvarlakDik(-90, -350, 180, 52, 10), '#1f1f26', { lw: 4 });
  ctx.font = 'bold 36px Sans2'; ctx.fillStyle = '#f2c230'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TAKSİ', 0, -322);
  for (const wx of [-280, 290]) { sekil(ctx, elips(wx, -10, 84, 84), '#1d1d22', { lw: 5 }); sekil(ctx, elips(wx, -10, 40, 40), '#b9bcc4', { lw: 4 }); }
  sekil(ctx, yuvarlakDik(410, -140, 40, 34, 8), '#fff2c0', { lw: 3 }); sekil(ctx, yuvarlakDik(-450, -130, 26, 30, 6), '#d6453a', { lw: 3 });
  ctx.restore();
}

// ---------- Güvercin Apt. cephesi ----------
// o: { gece, bodrumIsik (0..1), golge (0..1 geçen gölge konumu | null), t }
function pencere(ctx, x, y, w, h, o = {}) {
  sekil(ctx, yuvarlakDik(x - 8, y - 8, w + 16, h + 16, 4), o.gece ? '#a89a82' : '#f6f1e6', { lw: 4 });
  const camR = o.yanik ? '#ffcf7a' : (o.gece ? '#1d2440' : '#8eb2c9');
  sekil(ctx, yuvarlakDik(x, y, w, h, 2), camR, { lw: 3, golge: (c) => {
    if (!o.gece) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(x + w * 0.1, y + h); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.7, y); c.lineTo(x + w * 0.3, y + h); c.fill(); }
    if (o.perde) { c.fillStyle = o.perde; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.35, y + h * 0.4, x + w * 0.18, y + h); c.lineTo(x, y + h); c.fill(); c.beginPath(); c.moveTo(x + w, y); c.quadraticCurveTo(x + w * 0.65, y + h * 0.4, x + w * 0.82, y + h); c.lineTo(x + w, y + h); c.fill(); }
  } });
  cizgi(ctx, [[x + w / 2, y], [x + w / 2, y + h]], 6, o.gece ? '#a89a82' : '#f6f1e6');
  cizgi(ctx, [[x, y + h * 0.3], [x + w, y + h * 0.3]], 6, o.gece ? '#a89a82' : '#f6f1e6');
  sekil(ctx, yuvarlakDik(x - 20, y + h + 6, w + 40, 18, 4), o.gece ? '#8a7e6a' : '#d9cdb0', { lw: 3 });
  if (o.yanik) isik(ctx, x + w / 2, y + h / 2, w * 1.4, '#ffcf7a', 0.35);
}
function cephe(ctx, o = {}) {
  const t = o.t || 0, gece = !!o.gece;
  // gökyüzü
  ctx.fillStyle = gece ? dogrusalGrad(ctx, 0, -1200, 0, 1800, [[0, '#0b1128'], [1, '#2b3560']]) : dogrusalGrad(ctx, 0, -1200, 0, 1800, [[0, '#8fb8d8'], [0.7, '#f0dfc0'], [1, '#f6e6c8']]);
  ctx.fillRect(-800, -1600, 2700, 3600);
  // komşu binalar
  const komsu = (x, w, renk, ust) => {
    sekil(ctx, cokgen([[x, ZEMIN], [x, ust], [x + w, ust], [x + w, ZEMIN]]), renk, { lw: 4 });
    for (let yy = ust + 90; yy < ZEMIN - 300; yy += 330) for (let xx = x + 60; xx < x + w - 140; xx += 230) pencere(ctx, xx, yy, 120, 190, { gece, yanik: gece && ((xx + yy) % 3 === 0) });
  };
  komsu(-700, 790, gece ? '#5a3a3a' : '#c46e4f', -260);
  komsu(990, 800, gece ? '#5a5038' : '#d9b26a', 120);
  // ana bina
  const x0 = 90, x1 = 990, ust = -40;
  sekil(ctx, cokgen([[x0, ZEMIN], [x0, ust], [x1, ust], [x1, ZEMIN]]), gece ? '#8f8670' : R.krem, { lw: 5, golge: (c) => {
    const r = tohum(12); c.globalAlpha = 0.08; for (let i = 0; i < 80; i++) { c.fillStyle = r() < 0.6 ? '#7a6040' : '#ffffff'; c.beginPath(); c.ellipse(x0 + r() * 900, ust + r() * 1800, 30 + r() * 80, 10 + r() * 30, r() * 3, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = 'rgba(90,70,40,0.12)'; for (let i = 0; i < 6; i++) c.fillRect(x0 + 40 + i * 150, ust, 8, 1800); // yağmur izleri
  } });
  // çatı saçağı + kiremit
  sekil(ctx, cokgen([[x0 - 40, ust], [x0 - 10, ust - 50], [x1 + 10, ust - 50], [x1 + 40, ust]]), gece ? '#5a3a30' : '#a8553a', { lw: 5 });
  sekil(ctx, yuvarlakDik(x0 - 30, ust - 8, x1 - x0 + 60, 28, 4), gece ? '#9a917c' : '#f4ead2', { lw: 4 });
  // kat silmeleri
  for (const yy of [380, 710, 1040, 1370]) sekil(ctx, yuvarlakDik(x0 - 10, yy - 10, x1 - x0 + 20, 22, 3), gece ? '#9a917c' : '#f4ead2', { lw: 3.5 });
  // zemin kat taş kaplama
  sekil(ctx, cokgen([[x0, ZEMIN], [x0, 1380], [x1, 1380], [x1, ZEMIN]]), gece ? '#7a7260' : R.tas, { lw: 4, golge: (c) => {
    c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 3; for (let yy = 1440; yy < ZEMIN; yy += 64) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); for (let xx = x0 + ((yy / 64) % 2) * 60; xx < x1; xx += 120) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 64); c.stroke(); } } } });
  // cumba (orta, 1–4. kat)
  const cx0 = 370, cx1 = 710;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(cx1, 60, 26, 1300);
  sekil(ctx, cokgen([[cx0, 1360], [cx0, 40], [cx1, 40], [cx1, 1360]]), gece ? '#968d76' : '#f1e3c2', { lw: 5 });
  sekil(ctx, cokgen([[cx0 - 20, 1360], [cx1 + 20, 1360], [cx1, 1410], [cx0, 1410]]), gece ? '#8a826c' : '#e2d2ae', { lw: 4 });
  // pencereler (kat başına sol, cumba, sağ) — 4. kat sağ = Daire 9
  const katlar = [[60, 4], [390, 3], [720, 2], [1050, 1]];
  for (const [yy, k] of katlar) {
    const ysk = yy + 50;
    pencere(ctx, 170, ysk, 140, 200, { gece, yanik: gece && o.yanikPencere && o.yanikPencere.includes(`${k}L`), perde: gece ? null : '#e9e1d0' });
    pencere(ctx, 770, ysk, 140, 200, { gece, yanik: gece && o.yanikPencere && o.yanikPencere.includes(`${k}R`), perde: k === 4 ? null : (gece ? null : '#d8b8a0') });
    pencere(ctx, cx0 + 40, ysk + 10, 110, 190, { gece }); pencere(ctx, cx1 - 150, ysk + 10, 110, 190, { gece });
    // saksı
    if (!gece && k % 2 === 0) { sekil(ctx, yuvarlakDik(190, ysk + 212, 100, 40, 6), '#b5583a', { lw: 3 }); for (let i = 0; i < 5; i++) sekil(ctx, elips(205 + i * 18, ysk + 200, 14, 12), i % 2 ? '#d84a4a' : '#5a8a4a', { lw: 2 }); }
  }
  // giriş kapısı
  const kx = 440, kw = 200, ky = 1430;
  sekil(ctx, yuvarlakDik(kx - 30, ky - 30, kw + 60, ZEMIN - ky + 30, 6), gece ? '#6a6250' : '#d9cba9', { lw: 4 });
  sekil(ctx, cokgen([[kx, ZEMIN], [kx, ky], [kx + kw, ky], [kx + kw, ZEMIN]]), '#2e3a34', { lw: 5, golge: (c) => {
    for (const [px, py] of [[kx + 18, ky + 18], [kx + kw / 2 + 6, ky + 18]]) { c.fillStyle = gece ? '#ffcf7a' : '#6a8a9a'; c.fillRect(px, py, kw / 2 - 24, 150); c.strokeStyle = '#2e3a34'; c.lineWidth = 6; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(px + (kw / 2 - 24) * i / 3, py); c.lineTo(px + (kw / 2 - 24) * i / 3, py + 150); c.stroke(); } c.beginPath(); c.arc(px + (kw / 2 - 24) / 2, py + 75, 22, 0, 7); c.stroke(); }
  } });
  cizgi(ctx, [[kx + kw / 2, ky], [kx + kw / 2, ZEMIN]], 5, '#1c2420');
  sekil(ctx, yuvarlakDik(kx - 50, ZEMIN - 6, kw + 100, 22, 3), gece ? '#7a7466' : '#bdb5a5', { lw: 3 });
  if (gece) isik(ctx, kx + kw / 2, ky + 90, 220, '#ffcf7a', 0.25);
  // kabartma yazı: GÜVERCİN APT. 1974
  sekil(ctx, yuvarlakDik(kx - 70, 1270, kw + 140, 118, 10), gece ? '#8a826c' : '#efe2c2', { lw: 4 });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 40px Serif2'; ctx.letterSpacing = '3px';
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('GÜVERCİN APT.', kx + kw / 2 - 2, 1308);
  ctx.fillStyle = gece ? '#4a4434' : '#8a7550'; ctx.fillText('GÜVERCİN APT.', kx + kw / 2, 1311);
  ctx.font = 'bold 34px Serif2'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('1974', kx + kw / 2 - 2, 1354); ctx.fillStyle = gece ? '#4a4434' : '#8a7550'; ctx.fillText('1974', kx + kw / 2, 1357);
  ctx.restore();
  // zemin kat pencereleri (parmaklıklı)
  for (const px of [170, 790]) { pencere(ctx, px, 1450, 120, 150, { gece }); for (let i = 0; i < 5; i++) cizgi(ctx, [[px + 10 + i * 25, 1444], [px + 10 + i * 25, 1606]], 5, '#2a2a2e'); }
  // bodrum penceresi (yer seviyesinde, buzlu)
  const bx = 160, by = 1620, bw = 190, bh = 74, bi = o.bodrumIsik || 0;
  sekil(ctx, yuvarlakDik(bx - 10, by - 10, bw + 20, bh + 16, 3), gece ? '#5a5446' : '#9a9080', { lw: 4 });
  const cam = karis(gece ? '#1a1e2c' : '#6a7480', '#ffc85a', bi);
  sekil(ctx, yuvarlakDik(bx, by, bw, bh, 2), cam, { lw: 3, golge: (c) => {
    if (bi > 0) { c.fillStyle = rgba('#fff0c0', 0.5 * bi); c.fillRect(bx, by, bw, bh); }
    if (o.golge != null) { const gx = bx - 60 + o.golge * (bw + 120); c.fillStyle = `rgba(40,20,10,${0.75 * bi})`; c.beginPath(); c.ellipse(gx, by + bh * 0.55, 34, 70, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(gx + 8, by - 4, 22, 24, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 8; i++) c.fillRect(bx + i * 26, by, 10, bh); // buzlu cam
  } });
  for (let i = 1; i < 6; i++) cizgi(ctx, [[bx + i * bw / 6, by - 6], [bx + i * bw / 6, by + bh + 4]], 5, '#2a2a2e');
  if (bi > 0) { isik(ctx, bx + bw / 2, by + bh / 2, 300, '#ffb44a', 0.45 * bi); isik(ctx, bx + bw / 2, by + bh + 30, 160, '#ffb44a', 0.3 * bi); }
  // kaldırım + yol
  ctx.fillStyle = gece ? '#4a4a52' : '#b2aca2'; ctx.fillRect(-800, ZEMIN, 2700, 70);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; for (let xx = -760; xx < 1900; xx += 120) { ctx.beginPath(); ctx.moveTo(xx, ZEMIN); ctx.lineTo(xx - 30, ZEMIN + 70); ctx.stroke(); }
  ctx.fillStyle = gece ? '#5a5a62' : '#cfc9bd'; ctx.fillRect(-800, ZEMIN + 70, 2700, 18);
  ctx.fillStyle = gece ? '#2c2c34' : '#6d6862'; ctx.fillRect(-800, ZEMIN + 88, 2700, 1400);
  const r = tohum(77); ctx.fillStyle = gece ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.08)'; for (let i = 0; i < 140; i++) { ctx.beginPath(); ctx.ellipse(-700 + r() * 2500, ZEMIN + 110 + r() * 900, 30, 12, 0, 0, 7); ctx.fill(); }
  // sokak lambası (gece)
  if (gece) {
    uzuv(ctx, [[1020, ZEMIN + 40], [1020, 900], [960, 860]], 18, '#2a2a30', 4);
    sekil(ctx, elips(950, 870, 34, 18), '#ffe4a0', { lw: 3 });
    isik(ctx, 950, 900, 520, '#ffcf7a', 0.32); isik(ctx, 950, ZEMIN + 60, 380, '#ffcf7a', 0.22);
  }
}
// güvercin (silüet)
function guvercin(ctx, x, y, s, t, faz = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(t * 3 + faz) > 0.85 ? 6 : 0;
  sekil(ctx, egri([[-40, 0], [-10, -26], [30, -24], [44, -6], [20, 10], [-20, 8]], true, 0.5), '#8a8e9a', { lw: 3 });
  sekil(ctx, elips(36, -32 + b, 14, 13), '#7a7e8a', { lw: 3 }); ctx.fillStyle = '#e8b04a'; ctx.beginPath(); ctx.moveTo(48, -32 + b); ctx.lineTo(60, -28 + b); ctx.lineTo(48, -26 + b); ctx.fill();
  sekil(ctx, egri([[-40, 0], [-64, 6], [-46, -10]], true, 0.3), '#6a6e7a', { lw: 3 });
  ctx.restore();
}

// ---------- giriş holü (ilan panosu + posta kutuları) ----------
function postaKutulari(ctx, x, y, s, o = {}) { // 2 sütun × 5 sıra; o.dolu: kutu 9'dan mektup taşar, o.etiket9
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-14, -14, 356, 400, 8), '#6b4a32', { lw: 5 });
  for (let i = 0; i < 10; i++) {
    const c = i % 2, r = Math.floor(i / 2), bx = c * 168, by = r * 74, no = i + 1;
    sekil(ctx, yuvarlakDik(bx, by, 160, 66, 4), R.pirinc, { lw: 3.5, golge: (g) => { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(bx, by, 160, 10); g.fillStyle = 'rgba(80,50,10,0.25)'; g.fillRect(bx + 120, by, 40, 66); } });
    sekil(ctx, yuvarlakDik(bx + 14, by + 12, 70, 12, 4), '#3a2a12', { lw: 2 });
    sekil(ctx, yuvarlakDik(bx + 14, by + 34, no === 9 ? 136 : 100, 22, 2), '#f4ecd8', { lw: 2 });
    ctx.font = 'bold 18px Sans2'; ctx.fillStyle = '#2a2a33'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(no === 9 ? (o.etiket9 || 'SELİN AKSOY') : `${no}`, bx + 20, by + 46);
    if (no === 9 && o.dolu) for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(bx + 40 + k * 14, by + 20 - k * 3); ctx.rotate(-0.5 + k * 0.18); sekil(ctx, yuvarlakDik(-26, -60, 52, 70, 2), k % 2 ? '#f2eee6' : '#e6d6b4', { lw: 2.5 }); ctx.restore(); }
  }
  ctx.restore();
}
function hol(ctx, o = {}) {
  holDuvar(ctx, -400, 1500, -600, 1000, 1450);
  mermerZemin(ctx, -400, 1500, 1450, 2400);
  // ilan panosu
  sekil(ctx, yuvarlakDik(110, 560, 430, 520, 8), '#6b4a32', { lw: 5 });
  sekil(ctx, yuvarlakDik(130, 580, 390, 480, 4), '#c9a06a', { lw: 3, golge: (c) => { const r = tohum(8); c.fillStyle = 'rgba(90,60,20,0.18)'; for (let i = 0; i < 300; i++) c.fillRect(130 + r() * 390, 580 + r() * 480, 3, 3); } });
  // küçük ilanlar
  sekil(ctx, C.cokgen([[400, 610], [500, 616], [496, 730], [396, 724]]), '#f6f2ea', { lw: 2.5 });
  for (let i = 0; i < 4; i++) cizgi(ctx, [[410, 640 + i * 22], [480, 642 + i * 22]], 3, '#8a8a99');
  sekil(ctx, C.cokgen([[150, 930], [270, 924], [276, 1030], [154, 1036]]), '#cfe3ef', { lw: 2.5 });
  ctx.font = 'bold 22px Sans2'; ctx.fillStyle = '#2a4a6a'; ctx.textAlign = 'center'; ctx.fillText('AİDAT', 212, 964); ctx.font = '18px Sans2'; ctx.fillText('Ekim: 450 TL', 214, 996);
  // sararmış kurallar kâğıdı
  kuralKagidi(ctx, 330, 800, 270, 330, { kucuk: true, rot: -0.03 });
  // posta kutuları
  postaKutulari(ctx, 640, 640, 1.0, o);
  // merdiven başı (sağda)
  uzuv(ctx, [[1010, 1450], [1010, 1000]], 30, '#3a2a22', 4);
  sekil(ctx, elips(1010, 990, 26, 18), '#6b4a32', { lw: 4 });
}
function kuralKagidi(ctx, x, y, w, h, o = {}) { // (x,y) merkez
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  sekil(ctx, C.cokgen([[-w / 2, -h / 2], [w / 2, -h / 2 + 4], [w / 2 - 3, h / 2], [-w / 2 + 3, h / 2 - 2]]), '#ead9a6', { lw: Math.max(2, w / 160), golge: (c) => {
    c.fillStyle = 'rgba(160,110,40,0.1)'; c.beginPath(); c.ellipse(w * 0.25, h * 0.3, w * 0.22, h * 0.13, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(-w * 0.35, -h * 0.4, w * 0.14, h * 0.08, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(120,80,20,0.12)'; c.fillRect(-w / 2, h / 2 - h * 0.06, w, h * 0.06);
    c.fillStyle = 'rgba(120,80,20,0.25)'; c.fillRect(-w / 2, -h / 2, w, h * 0.04);
  } });
  for (const [px, py] of [[-w / 2 + w * 0.06, -h / 2 + h * 0.04], [w / 2 - w * 0.06, -h / 2 + h * 0.05]]) { sekil(ctx, elips(px, py, w * 0.03, w * 0.03), '#c0392b', { lw: 2 }); }
  const k = w / 900; // yazı ölçeği (900 px genişliğe göre)
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#2a2620';
  const satir = (m, yy, boy, kalin, renk) => { ctx.font = `${kalin ? 'bold ' : ''}${Math.round(boy * k)}px Serif2`; ctx.fillStyle = renk || '#2a2620'; ctx.fillText(m, -w / 2 + 70 * k, -h / 2 + yy * k); };
  ctx.textAlign = 'center'; ctx.font = `bold ${Math.round(76 * k)}px Serif2`; ctx.fillStyle = '#2a2620'; ctx.fillText('APARTMAN KURALLARI', 0, -h / 2 + 150 * k);
  cizgi(ctx, [[-w / 2 + 120 * k, -h / 2 + 175 * k], [w / 2 - 120 * k, -h / 2 + 175 * k]], Math.max(1.5, 4 * k), '#2a2620');
  ctx.textAlign = 'left';
  const f = o.vurgu || 0;
  satir("1) Çöpler gece 23.00'te kapı önüne.", 300, 45, false);
  satir('2) Ekmek parası kapı kolundaki poşete.', 400, 45, false);
  satir('3) Bodruma inilmez.', 500, 54, true, '#2a2620');
  if (f > 0) { ctx.font = `bold ${Math.round(54 * k)}px Serif2`; const gw = ctx.measureText('3) Bodruma inilmez.').width; cizgi(ctx, [[-w / 2 + 70 * k, -h / 2 + 516 * k], [-w / 2 + 70 * k + gw * f, -h / 2 + 514 * k]], Math.max(2, 7 * k), '#b8322a'); }
  ctx.font = `italic ${Math.round(56 * k)}px ElYazisi`; ctx.fillStyle = '#2a2a48'; ctx.textAlign = 'right'; ctx.fillText('— Kapıcı Rıza', w / 2 - 80 * k, -h / 2 + 660 * k);
  ctx.restore();
}

// ---------- merdiven sahanlığı ----------
// o: { kat, kapiNo, isik (0..1), islak, izler (0..1), torba (bool), torbaYazi, kapiAc (0..1), kapiIci(ctx, kapi), t, gunduz }
const KAPI = { x: 290, y: 640, w: 350, h: 860 };
function merdivenYukari(ctx, x0, y0, n, adx, ady, gece) { // sağa doğru çıkan basamaklar (yan profil)
  const pts = [[x0, y0]];
  for (let i = 0; i < n; i++) { pts.push([x0 + i * adx, y0 - (i + 1) * ady]); pts.push([x0 + (i + 1) * adx, y0 - (i + 1) * ady]); }
  pts.push([x0 + n * adx + 400, y0 - n * ady]); pts.push([x0 + n * adx + 400, y0]);
  sekil(ctx, cokgen(pts), R.mermer, { lw: 4, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < n; i++) c.fillRect(x0 + i * adx, y0 - (i + 1) * ady, adx, 12); } });
  // korkuluk: demir çubuklar + ahşap küpeşte
  for (let i = 0; i <= n; i++) { const bx = x0 + i * adx + adx * 0.5, by = y0 - (i + 1) * ady; cizgi(ctx, [[bx, by], [bx, by - 300]], 6, '#2a2a30'); }
  uzuv(ctx, [[x0 - 20, y0 - 300 + 10], [x0 + (n + 1) * adx, y0 - (n + 1) * ady - 300]], 24, '#6b4a32', 4);
}
function sahanlik(ctx, o = {}) {
  const t = o.t || 0, isikG = o.isik == null ? 1 : o.isik;
  holDuvar(ctx, -500, 1600, -900, 1100, 1500);
  mermerZemin(ctx, -500, 1600, 1500, 2600);
  islakParilti(ctx, -300, 1400, 1520, 2300, o.islak || 0, t);
  // aşağı inen merdiven küpeştesi (solda)
  uzuv(ctx, [[-200, 1120], [200, 1260]], 24, '#6b4a32', 4);
  for (let i = 0; i < 5; i++) cizgi(ctx, [[-180 + i * 90, 1130 + i * 32], [-180 + i * 90, 1500]], 6, '#2a2a30');
  // yukarı çıkan merdiven (sağda)
  merdivenYukari(ctx, 760, 1500, 6, 70, 64);
  // kapı kasası + kapı
  const { x, y, w, h } = KAPI;
  sekil(ctx, yuvarlakDik(x - 26, y - 26, w + 52, h + 26, 4), '#5a3622', { lw: 5 });
  const ac = o.kapiAc || 0;
  ctx.fillStyle = '#1e1612'; ctx.fillRect(x, y, w, h);
  if (ac > 0) {
    isik(ctx, x + w * 0.6, y + h * 0.4, 400, '#ffcf8a', 0.25 * ac);
    if (o.kapiIci) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); o.kapiIci(ctx, KAPI); ctx.restore(); }
  }
  const kw = w * (1 - ac * 0.82);
  sekil(ctx, cokgen([[x, y], [x + kw, y + ac * 30], [x + kw, y + h - ac * 10], [x, y + h]]), R.kapi, { lw: 5, golge: (c) => {
    c.strokeStyle = rgba('#3a2214', 0.6); c.lineWidth = 5;
    c.strokeRect(x + kw * 0.12, y + 60, kw * 0.76, h * 0.36); c.strokeRect(x + kw * 0.12, y + h * 0.52, kw * 0.76, h * 0.4);
    c.fillStyle = 'rgba(255,220,170,0.08)'; c.fillRect(x, y, kw * 0.2, h);
  } });
  if (ac < 0.5) {
    // numara levhası, kapı deliği, kol
    sekil(ctx, yuvarlakDik(x + kw / 2 - 44, y + 110, 88, 60, 8), R.pirinc, { lw: 3 });
    ctx.font = 'bold 44px Serif2'; ctx.fillStyle = '#3a2a12'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.kapiNo || 9), x + kw / 2, y + 142);
    sekil(ctx, elips(x + kw / 2, y + 250, 12, 12), '#c9a14a', { lw: 3 }); sekil(ctx, elips(x + kw / 2, y + 250, 5, 5), '#1a1410', { kontur: false });
    kapiKolu(ctx, x + kw - 50, y + h * 0.52, 0.9);
  }
  if (o.poset) ekmekPoset(ctx, x + kw - 80, y + h * 0.52 + 10, 0.55, t, { buhar: o.buhar !== false, not: o.not });
  // paspas
  sekil(ctx, cokgen([[x - 20, 1520], [x + w + 20, 1520], [x + w + 50, 1600], [x - 50, 1600]]), '#7a3a2e', { lw: 4, golge: (c) => { c.strokeStyle = 'rgba(255,220,150,0.3)'; c.lineWidth = 4; c.strokeRect(x, 1534, w, 50); } });
  // otomat düğmesi
  otomat(ctx, x + w + 80, 1090, isikG > 0.5);
  // ıslak terlik izleri: merdivenden kapıya
  const iz = o.izler || 0;
  if (iz > 0) { const n = 9; for (let i = 0; i < n * iz; i++) { const f = i / (n - 1); terlikIzi(ctx, lerp(-160, x + w * 0.45, f) + (i % 2 ? 22 : -22), lerp(1740, 1640, f) + Math.sin(f * 3) * 30, 1.2, 1.4 - f * 0.3, 0.75, i % 2 === 0); } }
  if (o.torba) torba(ctx, x + w + 140, 1700, 0.75, { yazi: o.torbaYazi });
  if (o.onPlan) o.onPlan(ctx);
  // tavan ampulü + ışık
  ampul(ctx, 560, 200, isikG, t);
  karanlikMavi(ctx, 1 - isikG);
  if (isikG < 0.5) otomat(ctx, x + w + 80, 1090, false);
}

// ---------- kapı deliği (balık gözü) ----------
const DELIK = { R: 520, KAYNAK: 1400 };
let _harita = null, _icerik = null, _cikis = null;
function harita() {
  if (_harita) return _harita;
  const R2 = DELIK.R, S = DELIK.KAYNAK, n = R2 * 2;
  const m = new Int32Array(n * n).fill(-1);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = (i - R2) / R2, dy = (j - R2) / R2, rn = Math.hypot(dx, dy);
    if (rn > 1) continue;
    const sr = rn * (0.6 + 0.4 * rn * rn);
    const sx = Math.round(S / 2 + (rn ? dx / rn : 0) * sr * S / 2), sy = Math.round(S / 2 + (rn ? dy / rn : 0) * sr * S / 2);
    if (sx >= 0 && sx < S && sy >= 0 && sy < S) m[j * n + i] = sy * S + sx;
  }
  _harita = m; return m;
}
// ciz(c): 1400×1400 tuvale sahanlığın karşı tarafını çizer
function kapiDeligi(ctx, ciz, o = {}) {
  const S = DELIK.KAYNAK, R2 = DELIK.R, n = R2 * 2;
  if (!_icerik) { _icerik = C.createCanvas(S, S); _cikis = C.createCanvas(n, n); }
  const c = _icerik.getContext('2d'); c.save(); c.clearRect(0, 0, S, S); ciz(c); c.restore();
  const src = new Uint32Array(c.getImageData(0, 0, S, S).data.buffer);
  const cx = _cikis.getContext('2d'); const img = cx.createImageData(n, n); const dst = new Uint32Array(img.data.buffer);
  const m = harita(); for (let k = 0; k < m.length; k++) if (m[k] >= 0) dst[k] = src[m[k]];
  cx.putImageData(img, 0, 0);
  const mx = o.x == null ? W / 2 : o.x, my = o.y == null ? H / 2 : o.y;
  ctx.fillStyle = '#050403'; ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.drawImage(_cikis, mx - R2, my - R2);
  // mercek kenarı: koyu halka + cam yeşili + parlama
  ctx.save(); ctx.fillStyle = radyalGrad(ctx, mx, my, R2 * 0.55, R2 * 1.02, [[0, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,1)']]); ctx.beginPath(); ctx.arc(mx, my, R2 + 2, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(200,225,215,0.9)'; ctx.beginPath(); ctx.arc(mx, my, R2, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(mx, my, R2 * 0.82, 3.6, 4.4); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#1a1612'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(mx, my, R2 + 8, 0, 7); ctx.stroke();
}
// karşı sahanlık (kapı deliğinden): o = { isik, islak, izler, torbaKarsi, torbaBiz, t }
function karsiSahanlik(c, o = {}) {
  const S = DELIK.KAYNAK, t = o.t || 0, isikG = o.isik == null ? 1 : o.isik;
  c.save(); c.translate(S / 2, S / 2); c.scale(0.74, 0.74); c.translate(-540, -980);
  holDuvar(c, -600, 1700, -400, 1050, 1350);
  // karşı daire kapısı (10)
  sekil(c, yuvarlakDik(370, 520, 340, 830, 4), '#5a3622', { lw: 5 });
  sekil(c, yuvarlakDik(394, 544, 292, 806, 2), '#6e4a32', { lw: 4, golge: (g) => { g.strokeStyle = rgba('#3a2214', 0.6); g.lineWidth = 5; g.strokeRect(420, 600, 240, 280); g.strokeRect(420, 940, 240, 330); } });
  sekil(c, yuvarlakDik(500, 630, 80, 54, 8), R.pirinc, { lw: 3 }); c.font = 'bold 40px Serif2'; c.fillStyle = '#3a2a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 540, 658);
  kapiKolu(c, 640, 1000, 0.8);
  // merdivenler: solda aşağı iniş boşluğu, sağda yukarı
  sekil(c, cokgen([[-600, 1350], [200, 1350], [200, 1700], [-600, 1700]]), '#2a2a30', { lw: 0, kontur: false });
  for (let i = 0; i < 6; i++) sekil(c, cokgen([[-600, 1350 + i * 50], [200 - i * 30, 1350 + i * 50], [200 - i * 30, 1400 + i * 50], [-600, 1400 + i * 50]]), karis(R.mermer, '#555560', 0.2 + i * 0.12), { lw: 3 });
  uzuv(c, [[-500, 1050], [220, 1250]], 22, '#6b4a32', 4);
  merdivenYukari(c, 840, 1350, 5, 70, 60);
  mermerZemin(c, -600, 1700, 1350, 2400);
  islakParilti(c, -500, 1600, 1360, 2200, o.islak || 0, t);
  otomat(c, 800, 980, isikG > 0.5);
  // ıslak izler: aşağı merdivenden bizim kapıya (alta doğru)
  const iz = o.izler || 0;
  if (iz > 0) { const n = 8; for (let i = 0; i < n * iz; i++) { const f = i / (n - 1); terlikIzi(c, lerp(120, 560, f) + (i % 2 ? 26 : -26), lerp(1420, 2050, f), 1.0 + f * 0.9, -0.9 + f * 0.6 + Math.PI, 0.8, i % 2 === 0); } }
  if (o.torbaKarsi !== false && o.torbaKarsi != null) { c.save(); c.globalAlpha = o.torbaKarsi; torba(c, 790, 1420, 0.62); c.restore(); }
  if (o.torbaBiz !== false && o.torbaBiz != null) { c.save(); c.globalAlpha = o.torbaBiz; torba(c, 380, 2120, 1.25, { yazi: '9' }); c.restore(); }
  ampul(c, 540, 260, isikG, t);
  karanlikMavi(c, 1 - isikG);
  if (isikG < 0.5) otomat(c, 800, 980, false);
  c.restore();
}

// ---------- Daire 9: salon ----------
// o: { gece, sabah, t, telefon }
function salon(ctx, o = {}) {
  const t = o.t || 0, gece = !!o.gece;
  ctx.fillStyle = '#d9cbb0'; ctx.fillRect(-600, -900, 2400, 2400); // duvar
  ctx.fillStyle = 'rgba(120,90,50,0.08)'; for (let x = -600; x < 1800; x += 60) ctx.fillRect(x, -900, 26, 2400); // eski duvar kâğıdı çizgileri
  // parke
  ctx.fillStyle = '#a8794a'; ctx.fillRect(-600, 1450, 2400, 1200);
  const r = tohum(19); for (let j = 0; j < 12; j++) for (let i = -4; i < 14; i++) { const yy = 1450 + j * 60, xx = i * 130 + (j % 2) * 65; ctx.fillStyle = karis('#a8794a', r() < 0.5 ? '#8a5e34' : '#c08e5a', r() * 0.6); ctx.fillRect(xx, yy, 128, 58); }
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-600, 1450, 2400, 30);
  sekil(ctx, cokgen([[-600, 1420], [1800, 1420], [1800, 1452], [-600, 1452]]), '#efe6d2', { lw: 3 }); // süpürgelik
  // pencere
  const px = 250, py = 380, pw = 520, ph = 700;
  sekil(ctx, yuvarlakDik(px - 22, py - 22, pw + 44, ph + 44, 4), '#f2ede2', { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  if (gece) {
    ctx.fillStyle = dogrusalGrad(ctx, 0, py, 0, py + ph, [[0, '#0c1230'], [1, '#2a3560']]); ctx.fillRect(px, py, pw, ph);
    const rr = tohum(5); for (let i = 0; i < 9; i++) { const bx = px - 40 + i * 70, bh = 200 + rr() * 300; ctx.fillStyle = '#141a34'; ctx.fillRect(bx, py + ph - bh, 66, bh); for (let k = 0; k < 6; k++) if (rr() < 0.3) { ctx.fillStyle = '#ffcf7a'; ctx.fillRect(bx + 10 + (k % 2) * 28, py + ph - bh + 20 + Math.floor(k / 2) * 50, 14, 20); } }
    ctx.fillStyle = '#f4efe0'; ctx.beginPath(); ctx.arc(px + pw * 0.75, py + 120, 36, 0, 7); ctx.fill(); isik(ctx, px + pw * 0.75, py + 120, 160, '#dfe8ff', 0.35);
  } else {
    ctx.fillStyle = dogrusalGrad(ctx, 0, py, 0, py + ph, [[0, '#9cc4e0'], [1, '#f3e3c4']]); ctx.fillRect(px, py, pw, ph);
    const rr = tohum(5); for (let i = 0; i < 9; i++) { const bx = px - 40 + i * 70, bh = 200 + rr() * 300; ctx.fillStyle = ['#c46e4f', '#d9b26a', '#e8dcc0', '#b9806a'][i % 4]; ctx.fillRect(bx, py + ph - bh, 66, bh); ctx.fillStyle = '#a8553a'; ctx.fillRect(bx - 4, py + ph - bh - 16, 74, 18); }
    ctx.strokeStyle = '#6a6a72'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py + 180); ctx.quadraticCurveTo(px + pw / 2, py + 230, px + pw, py + 170); ctx.stroke();
    for (const [gx, gy] of [[px + 160, py + 205], [px + 330, py + 208]]) guvercin(ctx, gx, gy, 0.6, t, gx);
  }
  ctx.restore();
  cizgi(ctx, [[px + pw / 2, py], [px + pw / 2, py + ph]], 12, '#f2ede2'); cizgi(ctx, [[px, py + ph * 0.32], [px + pw, py + ph * 0.32]], 12, '#f2ede2');
  sekil(ctx, yuvarlakDik(px - 50, py + ph + 18, pw + 100, 30, 4), '#efe6d2', { lw: 4 });
  // petek (döküm radyatör)
  petek(ctx, 300, 1180, 420, 230, o.petekSicak || 0, t);
  // koliler (solda)
  koli(ctx, -60, 1520, 300, 240, 'KİTAP'); koli(ctx, -20, 1280, 250, 200, 'ÇİZİM'); koli(ctx, 60, 1080, 180, 150, '');
  // kanepe (sağda)
  kanepe(ctx, 700, 1500);
  if (o.onPlan) o.onPlan(ctx);
  if (gece) { O.gece(ctx, 0.8, '#2a3a6e'); O.karartma(ctx, 0.25); isik(ctx, px + pw / 2, py + ph / 2, 600, '#9fb4e8', 0.18); }
  if (o.sabah) { isik(ctx, px + pw / 2, py + ph, 900, '#ffe1a8', 0.35); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,230,180,0.12)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw + 500, 2000); ctx.lineTo(px + 200, 2000); ctx.fill(); ctx.restore(); }
}
function petek(ctx, x, y, w, h, sicak = 0, t = 0) { // döküm petek: (x,y) sol üst
  const n = 12, d = w / n;
  for (let i = 0; i < n; i++) sekil(ctx, yuvarlakDik(x + i * d + 2, y, d - 4, h, d * 0.45), karis('#d8d2c4', '#e8b090', sicak * 0.4), { lw: 3.5, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(x + i * d + d * 0.55, y, d * 0.45, h); } });
  uzuv(ctx, [[x - 20, y + 30], [x + w + 20, y + 30]], 14, '#cfc8b8', 3); uzuv(ctx, [[x - 20, y + h - 30], [x + w + 20, y + h - 30]], 14, '#cfc8b8', 3);
  uzuv(ctx, [[x + w + 20, y + h - 30], [x + w + 50, y + h - 30], [x + w + 50, y + h + 300]], 16, '#bfb8a8', 3);
  sekil(ctx, elips(x + w + 50, y + h + 20, 20, 20), '#c03a2a', { lw: 3 });
  if (sicak > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,210,170,${0.18 * sicak})`; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const xx = x + 40 + i * (w - 80) / 4, yy = y - 30 - ((t * 60 + i * 37) % 120); ctx.beginPath(); ctx.moveTo(xx, yy + 60); ctx.bezierCurveTo(xx + 14, yy + 40, xx - 14, yy + 20, xx, yy); ctx.stroke(); } ctx.restore(); }
}
function kanepe(ctx, x, y) { // (x,y) sol alt
  sekil(ctx, yuvarlakDik(x, y - 380, 560, 240, 40), '#5a7a8a', { lw: 5 });
  sekil(ctx, yuvarlakDik(x - 20, y - 200, 600, 170, 30), '#6a8a9a', { lw: 5 });
  sekil(ctx, yuvarlakDik(x - 40, y - 300, 90, 270, 30), '#5a7a8a', { lw: 5 });
  sekil(ctx, yuvarlakDik(x + 510, y - 300, 90, 270, 30), '#5a7a8a', { lw: 5 });
  for (const lx of [x + 10, x + 520]) sekil(ctx, yuvarlakDik(lx, y - 30, 26, 34, 4), '#3a2a22', { lw: 3 });
  sekil(ctx, yuvarlakDik(x + 360, y - 330, 150, 120, 30), '#d9a033', { lw: 4 }); // yastık
}

// ---------- Daire 9: mutfak ----------
// o: { gece, sabah, saat:[s,d], kova:'dolu'|'bos', torbaYerde (bool), kombiEkran (0..1), t }
function mutfak(ctx, o = {}) {
  const t = o.t || 0;
  ctx.fillStyle = '#e9e2d2'; ctx.fillRect(-600, -900, 2400, 2400);
  // fayans
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-600, 760, 2400, 400);
  ctx.strokeStyle = 'rgba(120,120,130,0.3)'; ctx.lineWidth = 2; for (let x = -600; x < 1800; x += 60) { ctx.beginPath(); ctx.moveTo(x, 760); ctx.lineTo(x, 1160); ctx.stroke(); } for (let y = 760; y < 1160; y += 60) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1800, y); ctx.stroke(); }
  // tezgâh + dolaplar
  sekil(ctx, cokgen([[380, 1160], [1700, 1160], [1700, 1500], [380, 1500]]), '#c9a77a', { lw: 5, golge: (c) => { c.strokeStyle = 'rgba(80,50,20,0.5)'; c.lineWidth = 4; for (let x = 380; x < 1700; x += 220) { c.strokeRect(x + 14, 1200, 192, 280); c.fillStyle = '#7a5a3a'; c.fillRect(x + 160, 1300, 14, 60); } } });
  sekil(ctx, yuvarlakDik(360, 1130, 1360, 40, 6), '#efe9dc', { lw: 4 });
  sekil(ctx, yuvarlakDik(780, 1122, 260, 30, 6), '#b9bcc4', { lw: 3 }); uzuv(ctx, [[910, 1124], [910, 1040], [960, 1040]], 12, '#b9bcc4', 3); // evye
  // üst dolaplar
  sekil(ctx, cokgen([[380, 300], [1700, 300], [1700, 700], [380, 700]]), '#c9a77a', { lw: 5, golge: (c) => { c.strokeStyle = 'rgba(80,50,20,0.5)'; c.lineWidth = 4; for (let x = 380; x < 1700; x += 220) c.strokeRect(x + 14, 320, 192, 360); } });
  // zemin
  ctx.fillStyle = '#b8b0a0'; ctx.fillRect(-600, 1500, 2400, 1200);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; for (let x = -600; x < 1800; x += 140) { ctx.beginPath(); ctx.moveTo(x, 1500); ctx.lineTo(x * 1.25 - 135, 2600); ctx.stroke(); } for (const y of [1580, 1700, 1860, 2060]) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1800, y); ctx.stroke(); }
  // buzdolabı (solda)
  ctx.save(); ctx.translate(o.dolapKay || 0, 0);
  sekil(ctx, yuvarlakDik(-40, 520, 360, 990, 40), '#eeeae2', { lw: 5, golge: (c) => { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(240, 520, 80, 990); } });
  cizgi(ctx, [[-40, 820], [320, 820]], 4, KONTUR); uzuv(ctx, [[280, 700], [280, 780]], 10, '#b9bcc4', 3); uzuv(ctx, [[280, 860], [280, 980]], 10, '#b9bcc4', 3);
  for (const [mx, my, mr] of [[60, 640, '#e2553f'], [150, 940, '#3f6fb5'], [80, 1100, '#f6c244']]) sekil(ctx, elips(mx, my, 22, 22), mr, { lw: 3 });
  sekil(ctx, C.cokgen([[100, 980], [190, 976], [194, 1090], [104, 1094]]), '#f6f2ea', { lw: 2.5 }); // magnetle not
  ctx.restore();
  // kombi (duvarda)
  const kx = 1180, ky = 380;
  sekil(ctx, yuvarlakDik(kx, ky, 240, 330, 18), '#f4f4f0', { lw: 5 });
  sekil(ctx, yuvarlakDik(kx + 70, ky + 200, 100, 46, 6), o.kombiEkran ? '#6ad0a0' : '#2a2e34', { lw: 3 });
  for (let i = 0; i < 3; i++) uzuv(ctx, [[kx + 60 + i * 60, ky + 330], [kx + 60 + i * 60, ky + 420]], 12, '#b9bcc4', 3);
  // saat
  const [sh, sd] = o.saat || [23, 0];
  duvarSaati(ctx, 760, 220, 90, sh, sd, { sn: (t * 6) % 60 });
  // çöp kovası
  const cx = 470, cy = 1520;
  sekil(ctx, cokgen([[cx, cy], [cx - 14, cy - 220], [cx + 174, cy - 220], [cx + 160, cy]]), '#9aa2a8', { lw: 5, golge: (c) => { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(cx, cy - 220, 30, 220); } });
  if (o.kova === 'dolu') { sekil(ctx, egri([[cx - 10, cy - 216], [cx + 40, cy - 290], [cx + 120, cy - 280], [cx + 170, cy - 216]], true, 0.4), '#1d1e22', { lw: 4 }); }
  else { sekil(ctx, yuvarlakDik(cx - 22, cy - 236, 210, 24, 6), '#1d1e22', { lw: 4 }); } // yeni torba kenarı
  sekil(ctx, yuvarlakDik(cx - 24, cy - 250, 214, 30, 10), '#7a8288', { lw: 4 }); // kapak
  if (o.torbaYerde) torba(ctx, 820, 1640, 0.7);
  if (o.onPlan) o.onPlan(ctx);
  if (o.gece) { O.gece(ctx, 0.82, '#2a3a6e'); O.karartma(ctx, 0.3); }
  if (o.sabah) { isik(ctx, 900, 200, 1100, '#ffe1a8', 0.3); }
}

// ---------- Daire 9: kapı içi (koridor) ----------
// o: { gece, zincir: 'takili'|'acik', petekSicak, t, isikAralik (kapı altından ışık) }
function kapiIc(ctx, o = {}) {
  const t = o.t || 0;
  ctx.fillStyle = '#d9cbb0'; ctx.fillRect(-600, -900, 2400, 2400);
  ctx.fillStyle = 'rgba(120,90,50,0.08)'; for (let x = -600; x < 1800; x += 60) ctx.fillRect(x, -900, 26, 2400);
  ctx.fillStyle = '#a8794a'; ctx.fillRect(-600, 1500, 2400, 1200);
  const r = tohum(23); for (let j = 0; j < 12; j++) for (let i = -4; i < 14; i++) { ctx.fillStyle = karis('#a8794a', r() < 0.5 ? '#8a5e34' : '#c08e5a', r() * 0.6); ctx.fillRect(i * 130 + (j % 2) * 65, 1500 + j * 60, 128, 58); }
  sekil(ctx, cokgen([[-600, 1470], [1800, 1470], [1800, 1502], [-600, 1502]]), '#efe6d2', { lw: 3 });
  // kapı
  const x = 520, y = 560, w = 380, h = 940;
  sekil(ctx, yuvarlakDik(x - 30, y - 30, w + 60, h + 30, 4), '#efe6d2', { lw: 5 });
  sekil(ctx, yuvarlakDik(x, y, w, h, 3), '#8a5a3a', { lw: 5, golge: (c) => { c.strokeStyle = rgba('#3a2214', 0.55); c.lineWidth = 5; c.strokeRect(x + 40, y + 60, w - 80, h * 0.38); c.strokeRect(x + 40, y + h * 0.5, w - 80, h * 0.42); } });
  if (o.isikAralik) { ctx.fillStyle = rgba('#ffcf7a', 0.85 * o.isikAralik); ctx.fillRect(x + 6, y + h - 8, w - 12, 8); isik(ctx, x + w / 2, y + h, 260, '#ffcf7a', 0.3 * o.isikAralik); }
  sekil(ctx, elips(x + w / 2, y + 260, 13, 13), '#c9a14a', { lw: 3 }); sekil(ctx, elips(x + w / 2, y + 260, 5, 5), '#141010', { kontur: false });
  kapiKolu(ctx, x + w - 56, y + h * 0.55, 0.95);
  zincir(ctx, x + w - 20, y + 420, 1, o.zincir || 'takili', t, o.zincirSal || 1.5);
  // vestiyer + hırka
  cizgi(ctx, [[60, 700], [330, 700]], 14, '#6b4a32'); for (const hx of [110, 200, 290]) sekil(ctx, elips(hx, 712, 9, 9), '#c9a14a', { lw: 2 });
  sekil(ctx, egri([[180, 712], [130, 760], [110, 1040], [260, 1050], [240, 760]], true, 0.4), '#4a6288', { lw: 4 }); // mont
  // petek (solda)
  petek(ctx, -20, 1180, 380, 230, o.petekSicak || 0, t);
  if (o.onPlan) o.onPlan(ctx);
  if (o.gece) { O.gece(ctx, 0.85, '#26345e'); O.karartma(ctx, 0.32); }
}
function zincir(ctx, x, y, s, durum, t = 0, gen = 1.5) { // (x,y) kapı kenarındaki ray; gen: sallanma genliği
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  sekil(ctx, yuvarlakDik(-120, -16, 110, 32, 8), '#c9a14a', { lw: 3 }); cizgi(ctx, [[-110, 0], [-20, 0]], 6, '#6a5020');
  sekil(ctx, yuvarlakDik(50, -30, 46, 60, 8), '#c9a14a', { lw: 3 }); // kasa plakası
  const halka = (px, py, a) => { ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.strokeStyle = KONTUR; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#d9b25a'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); };
  if (durum === 'takili') { const sal = Math.sin(t * (gen > 2 ? 24 : 3)) * gen; for (let i = 0; i < 6; i++) halka(66 - i * 22, sal * Math.sin(i / 5 * Math.PI) + Math.sin(i / 5 * Math.PI) * 6, 0); sekil(ctx, elips(-46, 0, 12, 12), '#d9b25a', { lw: 3 }); }
  else { const sal = Math.sin(t * 2.5) * 0.12; for (let i = 0; i < 7; i++) halka(72 + Math.sin(sal) * i * 18, 26 + i * 18 * Math.cos(sal), Math.PI / 2); sekil(ctx, elips(72 + Math.sin(sal) * 140, 160, 12, 12), '#d9b25a', { lw: 3 }); }
  ctx.restore();
}

// ---------- bodrum kapısı (merdivenin dibinde yeşil demir kapı) ----------
// o: { aralik (0..1), isik (merdiven ışığı 0..1), sizinti (0..1 turuncu), t, el: telefon feneri {x,y,g} }
function bodrumKapi(ctx, o = {}) {
  const t = o.t || 0, ti = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 6.3);
  holDuvar(ctx, -500, 1600, -900, 1000, 1500);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-500, -900, 2100, 2400);
  ctx.fillStyle = '#9a9488'; ctx.fillRect(-500, 1500, 2100, 1200);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-500, 1500, 2100, 40);
  // inen merdiven (sağdan)
  for (let i = 0; i < 7; i++) sekil(ctx, cokgen([[820 + i * 60, 1500 - i * 70], [1600, 1500 - i * 70], [1600, 1440 - i * 70], [820 + i * 60, 1440 - i * 70]]), karis(R.mermer, '#8a8478', i * 0.08), { lw: 3 });
  uzuv(ctx, [[800, 1150], [1300, 600]], 22, '#6b4a32', 4);
  // kapı
  const x = 300, y = 560, w = 420, h = 940, ar = o.aralik || 0, sz = (o.sizinti == null ? 1 : o.sizinti) * ti;
  sekil(ctx, yuvarlakDik(x - 26, y - 26, w + 52, h + 26, 3), '#2e3a34', { lw: 5 });
  ctx.fillStyle = '#120a06'; ctx.fillRect(x, y, w, h);
  if (ar > 0) { // aralıktan turuncu ışık
    const gx = x + w * (1 - ar * 0.35);
    ctx.fillStyle = dogrusalGrad(ctx, gx, 0, x + w, 0, [[0, rgba('#ffb04a', 0.95 * ti)], [1, rgba('#ff7a2a', 0.8 * ti)]]); ctx.fillRect(gx, y, x + w - gx, h);
    isik(ctx, x + w, y + h * 0.6, 700, '#ff8a3a', 0.5 * ti * ar + 0.1);
    // ısı dalgası
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = rgba('#ffd0a0', 0.12 * ar); ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) { const yy = y + h - ((t * 90 + i * 150) % h); ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x + w - 40 + Math.sin(k * 0.9 + t * 4 + i) * 16 + k * 20; k ? ctx.lineTo(xx, yy - k * 12) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
  const kw = w * (1 - ar * 0.35);
  sekil(ctx, cokgen([[x, y], [x + kw, y - ar * 20], [x + kw, y + h + ar * 6], [x, y + h]]), R.yesil, { lw: 5, golge: (c) => {
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, y + h * 0.5, kw, h * 0.5);
    c.fillStyle = '#2a4a36'; for (let i = 0; i < 8; i++) for (const yy of [y + 30, y + h - 30]) { c.beginPath(); c.arc(x + 30 + i * (kw - 60) / 7, yy, 7, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 6; c.strokeRect(x + 40, y + 80, kw - 80, h - 160);
    c.fillStyle = 'rgba(120,60,20,0.35)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(x + (i * 53) % kw, y + 100 + (i * 131) % (h - 200), 14, 26, 0, 0, 7); c.fill(); } // pas
  } });
  // emaye "KAPICI" levhası
  sekil(ctx, yuvarlakDik(x + kw / 2 - 110, y + 180, 220, 70, 12), '#1f3a6b', { lw: 4 }); ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 3; ctx.strokeRect(x + kw / 2 - 100, y + 190, 200, 50);
  ctx.font = 'bold 40px Serif2'; ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px'; ctx.fillText('KAPICI', x + kw / 2, y + 217); ctx.letterSpacing = '0px';
  // kol + anahtar deliği
  sekil(ctx, yuvarlakDik(x + kw - 80, y + h * 0.5 - 10, 60, 26, 10), '#2a2a2e', { lw: 3 });
  sekil(ctx, elips(x + kw - 50, y + h * 0.5 + 60, 9, 14), '#120a06', { lw: 2 });
  if (sz > 0 && ar === 0) { ctx.fillStyle = rgba('#ffb04a', 0.6 * sz); ctx.fillRect(x + kw - 54, y + h * 0.5 + 52, 8, 16); }
  // kapı altından sızan ışık
  if (sz > 0) { ctx.fillStyle = rgba('#ffa040', 0.95 * sz); ctx.fillRect(x + 4, y + h - 6, w - 8, 8); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = dogrusalGrad(ctx, 0, y + h, 0, y + h + 260, [[0, rgba('#ff9a3a', 0.5 * sz)], [1, rgba('#ff9a3a', 0)]]); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w + 200, y + h + 260); ctx.lineTo(x - 200, y + h + 260); ctx.fill(); ctx.restore(); }
  if (o.onPlan) o.onPlan(ctx);
  const isikG = o.isik == null ? 0.6 : o.isik;
  ampul(ctx, 900, 150, isikG, t);
  karanlikMavi(ctx, 1 - isikG);
  if (sz > 0) { ctx.fillStyle = rgba('#ffb04a', 0.7 * sz); ctx.fillRect(x + 4, y + h - 6, w - 8, 8); isik(ctx, x + w / 2, y + h + 40, 420, '#ff8a3a', 0.28 * sz); }
  if (ar > 0) { const gx = x + w * (1 - ar * 0.35); ctx.fillStyle = rgba('#ffb04a', 0.7 * ti); ctx.fillRect(gx, y, x + w - gx, h); isik(ctx, x + w, y + h * 0.6, 600, '#ff8a3a', 0.35 * ti * ar); }
}

// ---------- kazan dairesi ----------
// o: { t, kapak (0..1 ateş kapağı), golgeler (bool), ates (0..1) }
function alev(ctx, x, y, w, h, t, g = 1) { // (x,y) alev tabanı ortası
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let k = 0; k < 3; k++) {
    const renk = ['#ff5a1a', '#ff9a2a', '#ffe08a'][k], sk = [1, 0.75, 0.45][k];
    ctx.fillStyle = rgba(renk, 0.85 * g);
    for (let i = 0; i < 6; i++) {
      const fx = x + (i - 2.5) * w / 6 * sk, ust = h * sk * (0.6 + 0.4 * Math.abs(Math.sin(t * (5 + i) + i * 1.7 + k)));
      const sal = Math.sin(t * (7 + i * 0.6) + i) * w * 0.05;
      ctx.beginPath(); ctx.moveTo(fx - w / 9 * sk, y); ctx.quadraticCurveTo(fx - w / 12 * sk + sal, y - ust * 0.6, fx + sal * 1.6, y - ust); ctx.quadraticCurveTo(fx + w / 12 * sk + sal, y - ust * 0.5, fx + w / 9 * sk, y); ctx.fill();
    }
  }
  ctx.restore();
}
function komurYigini(ctx, x, y, w, h, seed = 4) {
  const r = tohum(seed);
  sekil(ctx, egri([[x, y], [x + w * 0.15, y - h * 0.7], [x + w * 0.5, y - h], [x + w * 0.85, y - h * 0.6], [x + w, y]], true, 0.4), '#1c1c20', { lw: 4 });
  for (let i = 0; i < 70; i++) { const px = x + r() * w, py = y - r() * h * (1 - Math.abs(px - x - w / 2) / w * 1.4); ctx.fillStyle = r() < 0.5 ? '#2a2a30' : '#121216'; ctx.beginPath(); ctx.arc(px, py, 10 + r() * 16, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,140,60,0.15)'; ctx.beginPath(); ctx.arc(px - 4, py - 5, 5, 0, 7); ctx.fill(); }
}
const KAZAN = { x: 120, y: 640, w: 560, h: 860, kx: 300, ky: 1060, kw: 220, kh: 200 };
function kazanDairesi(ctx, o = {}) {
  const t = o.t || 0, kap = o.kapak == null ? 1 : o.kapak, ti = 0.82 + 0.18 * Math.sin(t * 13) * Math.sin(t * 7.1), ates = o.ates == null ? 1 : o.ates;
  // duvarlar: sıvası dökük tuğla
  ctx.fillStyle = '#4a3a32'; ctx.fillRect(-600, -900, 2400, 2500);
  const r = tohum(31); for (let j = 0; j < 40; j++) for (let i = -6; i < 20; i++) { if (r() < 0.55) continue; const bx = i * 110 + (j % 2) * 55, by = -900 + j * 60; ctx.fillStyle = karis('#5a3a2a', '#7a4a32', r()); ctx.fillRect(bx + 3, by + 3, 104, 54); }
  ctx.fillStyle = 'rgba(200,190,170,0.13)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(-300 + r() * 2000, -600 + r() * 2000, 120 + r() * 140, 70 + r() * 90, r() * 3, 0, 7); ctx.fill(); } // sıva lekeleri
  // tavan boruları
  uzuv(ctx, [[-600, 160], [1800, 160]], 60, '#4a4a50', 5); uzuv(ctx, [[-600, 260], [1800, 260]], 36, '#5a5048', 4);
  // zemin
  ctx.fillStyle = '#3a3532'; ctx.fillRect(-600, 1500, 2400, 1200);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-600, 1500, 2400, 40);
  // kömürlük (sağ); o.arka: yığının arkasına çizilecek (ör. kömürlük kapısı), o.komur: yığın yeri/boyu
  if (o.arka) o.arka(ctx, { t });
  const ky0 = o.komur || {};
  komurYigini(ctx, ky0.x == null ? 680 : ky0.x, 1560, ky0.w == null ? 620 : ky0.w, ky0.h == null ? 360 : ky0.h);
  // duvarda gölgeler (kazan + kürek) — adamın gölgesi YOK
  if (o.golgeler) {
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#140c08';
    const sx = Math.sin(t * 9) * 10;
    ctx.beginPath(); ctx.moveTo(760 + sx, 1500); ctx.lineTo(820 + sx, 300); ctx.quadraticCurveTo(1150 + sx, 160, 1400 + sx, 300); ctx.lineTo(1500 + sx, 1500); ctx.fill();
    if (o.kurekGolge) { const kg = o.kurekGolge; ctx.save(); ctx.translate(kg.x + sx * 1.5, kg.y); ctx.rotate(kg.r); ctx.fillRect(-14, -40, 28, 600); ctx.beginPath(); ctx.moveTo(-120, 560); ctx.lineTo(120, 560); ctx.lineTo(130, 820); ctx.lineTo(-130, 820); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  // kazan
  const { x, y, w, h, kx, ky, kw, kh } = KAZAN;
  uzuv(ctx, [[x + w * 0.3, y + 20], [x + w * 0.3, -400]], 70, '#2a2a2e', 5); uzuv(ctx, [[x + w * 0.75, y + 60], [x + w * 0.75, 260]], 50, '#3a3a40', 5);
  sekil(ctx, egri([[x, y + h], [x, y + 120], [x + w * 0.2, y], [x + w * 0.8, y], [x + w, y + 120], [x + w, y + h]], true, 0.2), '#2b2b30', { lw: 6, golge: (c) => {
    c.fillStyle = 'rgba(255,140,60,0.12)'; c.fillRect(x, y, w * 0.35, h); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x + w * 0.7, y, w * 0.3, h);
    c.fillStyle = '#1a1a1e'; for (let i = 0; i < 9; i++) for (const yy of [y + 160, y + 520, y + h - 60]) { c.beginPath(); c.arc(x + 40 + i * (w - 80) / 8, yy, 8, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 8; for (const yy of [y + 160, y + 520, y + h - 60]) { c.beginPath(); c.moveTo(x, yy + 14); c.lineTo(x + w, yy + 14); c.stroke(); }
  } });
  // basınç saati
  sekil(ctx, elips(x + w * 0.72, y + 300, 50, 50), '#d8d2c4', { lw: 5 }); cizgi(ctx, [[x + w * 0.72, y + 300], [x + w * 0.72 + 30, y + 280]], 5, '#c0392b');
  // ateş kapağı ağzı
  ctx.fillStyle = '#0a0604'; ctx.fillRect(kx, ky, kw, kh);
  if (kap > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(kx, ky, kw, kh); ctx.clip();
    ctx.fillStyle = dogrusalGrad(ctx, 0, ky, 0, ky + kh, [[0, '#ff7a1a'], [1, '#ffd060']]); ctx.globalAlpha = kap * ates; ctx.fillRect(kx, ky, kw, kh); ctx.globalAlpha = 1;
    alev(ctx, kx + kw / 2, ky + kh, kw, kh * 1.2, t, kap * ates);
    komurYigini(ctx, kx - 10, ky + kh + 10, kw + 20, 70, 9);
    ctx.restore();
  }
  // kapak (açılır): menteşe solda
  const kapW = kw * (1 - kap * 0.85);
  sekil(ctx, cokgen([[kx - kap * kw * 0.5, ky - 10], [kx + kapW - kap * kw * 0.5, ky - 10 + kap * 20], [kx + kapW - kap * kw * 0.5, ky + kh + 10 - kap * 20], [kx - kap * kw * 0.5, ky + kh + 10]]), '#3a3a40', { lw: 5, golge: (c) => { c.fillStyle = '#1a1a1e'; for (let i = 0; i < 4; i++) c.fillRect(kx - kap * kw * 0.5 + 20 + i * kapW / 4, ky + 20, kapW / 8, kh - 40); } });
  if (o.onPlan) o.onPlan(ctx, { ti });
  // ışık
  const g = ti * (0.4 + 0.6 * kap) * ates;
  isik(ctx, kx + kw / 2, ky + kh / 2, 1100, '#ff8a2a', 0.42 * g);
  isik(ctx, kx + kw / 2, ky + kh / 2, 360, '#ffcf7a', 0.4 * g);
  O.gece(ctx, 0.3, '#5a3a3a');
  isik(ctx, kx + kw / 2, ky + kh / 2, 240, '#ffd890', 0.35 * g);
}

module.exports = {
  R, ZEMIN, KAPI, KAZAN, ampul, karanlikMavi, otomat, holDuvar, mermerZemin, islakParilti,
  terlikIzi, torba, ekmek, buhar, ekmekPoset, kapiKolu, elNotu, kurek, koli, duvarSaati, taksi,
  pencere, cephe, guvercin, postaKutulari, hol, kuralKagidi, merdivenYukari, sahanlik, kapiDeligi, karsiSahanlik,
  salon, petek, kanepe, mutfak, kapiIc, zincir, bodrumKapi, alev, komurYigini, kazanDairesi,
};
