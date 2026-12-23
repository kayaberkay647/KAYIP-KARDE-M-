// ÇOCUK VE BALON — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
// Göz yormasın: kamera yalnızca yavaşça yaklaşır; sarsıntı, ani zoom, flaş yok. Geçişler yumuşak (ana.js).
// Not: çekim nesnesinde durum saklarken this.a / this.b KULLANILMAZ (çekimin başlangıç/bitişidir) → this.poz, this.k…

// ---------------------------------------------------------------- yardımcılar
const kareNo = t => Math.min(SES.acik.length - 1, Math.max(0, Math.round(t * SES.fps)));
function sesAgiz(t, carp = 1) { const i = kareNo(t); return { acik: sinirla(SES.acik[i] * carp), sekil: SES.sekil[i] }; }
// alıntılanan söz (ör. kadının "Allah'a emanet ol"u): amcanın sesinden ağız, yalnız o aralıkta
function alintiAgiz(t, a, b) { if (t < a || t > b) return { acik: 0 }; const i = kareNo(t); return { acik: sinirla(SES.acik[i] * 1.1), sekil: SES.sekil[i] }; }
function kamera(ctx, k) { ctx.translate(k.sx, k.sy); ctx.scale(k.z, k.z); ctx.translate(-k.hx, -k.hy); }
const ekrana = (k, [x, y]) => [k.sx + (x - k.hx) * k.z, k.sy + (y - k.hy) * k.z];
const kafaDunya = (p, dx, dy) => { const [x, y] = kafaMerkezi(p); return [x + dx * p.R, y + dy * p.R]; };
const KD = (hx, hy, sy, z, zoom = 0.03) => u => ({ hx, hy, sx: 540, sy, z: z * (1 + zoom * yumusak(u)) });
const gecis = (t, a, b) => yumusak(aralik(t, a, b));
const karN = (a, b, u) => a.map((v, i) => kar(v, b[i], u));

function kisi(x, zemin, R, t, faz = 0, cocuk = 1) {
  return {
    x, y: zemin - (1 + 4.89 * cocuk) * R, R, basEgim: Math.sin(t * 0.9 + faz) * 2, basY: 0, don: 0, cocuk,
    goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 },
    kirp: ((t + faz * 1.37) % 3.6) < 0.11, elA: [-1.05, 3.3], elB: [1.05, 3.3],
    bacak: { A: [-0.5, 5.55], B: [0.5, 5.55] },
  };
}
function yuru(p, t, hiz, genlik) {
  const f = t * Math.PI * 2 * hiz, s = Math.sin(f);
  p.bacak = { A: [-0.5, 5.55 - 0.22 * Math.max(0, s) * genlik], B: [0.5, 5.55 - 0.22 * Math.max(0, -s) * genlik] };
  p.egim = (p.egim || 0) + 2 * s * genlik; p.y -= 0.05 * p.R * Math.abs(s) * genlik;
  p.elA = karN(p.elA, [-1.05 - 0.15 * s, 3.25], genlik); p.elB = karN(p.elB, [1.05 - 0.15 * s, 3.25], genlik);
}
const kalpler = (ctx, x, y, t, t0, alfa = 1) => {          // yavaşça yükselen kalpler
  if (t < t0) return;
  for (let k = 0; k < 4; k++) { const u = ((t - t0) * 0.45 + k / 4) % 1; kalp(ctx, x + Math.sin(u * 5 + k) * 40 + (k - 1.5) * 50, y - u * 260, 46 - k * 4, alfa * Math.sin(u * Math.PI), (k - 1.5) * 8); }
};

const gul = (p, t, g = 1, faz = 0) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: (0.22 + 0.1 * Math.sin(t * 11 + faz)) * g, sekil: 'A', gulum: 0.9 }; p.basY = (p.basY || 0) + 0.025 * g * Math.sin(t * 9 + faz); p.kas = { yuk: 0.5, kiz: 0 }; };
function oturan(x, oturak, R, t, faz) { const p = kisi(x, 0, R, t, faz); p.y = oturak - 3.3 * R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
// zaman aralıklı kol pozu: [a, b, hedefA|null, hedefB|null, aciA, aciB, tipA, tipB]
function kolProgrami(p, t, liste) {
  for (const [a, b, hA, hB, aA, aB, tA, tB] of liste) {
    const g = gecis(t, a, a + 0.3) * (1 - gecis(t, b - 0.3, b)); if (g <= 0) continue;
    if (hA) { p.elA = karN(p.elA, hA, g); if (g > 0.4) { p.elTipA = tA || 'acik'; if (aA !== undefined && aA !== null) p.elAciA = derece(aA); } }
    if (hB) { p.elB = karN(p.elB, hB, g); if (g > 0.4) { p.elTipB = tB || 'acik'; if (aB !== undefined && aB !== null) p.elAciB = derece(aB); } }
  }
}

function oturanC(x, oturak, R, t, faz, cocuk = 1) { const p = kisi(x, 0, R, t, faz, cocuk); p.y = oturak - 3.3 * R * cocuk; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; return p; }
const korku = (p, t, bak = [0.8, 0]) => { p.goz = { tip: 'genis', bak }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.08, sekil: 'O', gulum: -0.35 }; p.basY = (p.basY || 0) - 0.03; };

// @@ÖZEL
// ---------------------------------------------------------------- TARİHÎ TON: eskitilmiş sepya dünya; balon gelince renkler uyanır
let KAGIT = null;
function dokulariHazirla() {
  const r = rastgele(91), c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960);
  for (let i = 0; i < im.data.length; i += 4) { const v = 116 + r() * 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17);
  for (let i = 0; i < 360; i++) { const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 50; lg.fillStyle = r2() < 0.5 ? `rgba(255,255,255,${0.04 + r2() * 0.07})` : `rgba(0,0,0,${0.04 + r2() * 0.07})`; lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, 7); lg.fill(); }
  g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none'; DOKU.grein = c;
  KAGIT = document.createElement('canvas'); KAGIT.width = 1080; KAGIT.height = 1920; const k = KAGIT.getContext('2d'); k.fillStyle = '#e9d7b0'; k.fillRect(0, 0, 1080, 1920); k.globalCompositeOperation = 'overlay'; k.globalAlpha = 0.8; k.drawImage(c, 0, 0, 1080, 1920); k.globalAlpha = 1; k.globalCompositeOperation = 'multiply';
  const v = k.createRadialGradient(540, 900, 500, 540, 960, 1200); v.addColorStop(0, 'rgba(190,140,80,0)'); v.addColorStop(1, 'rgba(150,100,54,0.6)'); k.fillStyle = v; k.fillRect(0, 0, 1080, 1920);
}
const TON = [[0, 0.62], [3, 0.58], [8.35, 0.55], [9.9, 0.07], [32.6, 0.07], [34.2, 0.12], [35.2, 0.42]];
function tonDegeri(t) { for (let i = 1; i < TON.length; i++) if (t < TON[i][0]) return kar(TON[i - 1][1], TON[i][1], yumusak(aralik(t, TON[i - 1][0], TON[i][0]))); return TON[TON.length - 1][1]; }
function tonla(ctx, s) { if (s <= 0.01) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'color'; ctx.fillStyle = `rgba(178,138,88,${s})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(120,84,50,${s * 0.35})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function sonKat(ctx, t) {                 // bütün karenin üstünde: kâğıt dokusu, vinyet, açılış/kapanış suluboyası
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.26; ctx.drawImage(DOKU.grein, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.76); v.addColorStop(0, 'rgba(46,26,14,0)'); v.addColorStop(1, 'rgba(46,26,14,0.46)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (t < 1.7) kagitta(ctx, kar(0.62, 1.02, yumusak(aralik(t, 0, 1.7))));
  if (t > 34.1) kagitta(ctx, kar(1.02, 0.66, yumusak(aralik(t, 34.1, 35.3))));
  if (t < 2.75) baslik(ctx, t);
}
function baslik(ctx, t) {
  const a = 1 - yumusak(aralik(t, 1.9, 2.6)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 330 - 14 * yumusak(aralik(t, 0, 2.6))); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `800 132px ${YAZI_TIPI}`;
  ctx.strokeStyle = 'rgba(250,234,196,0.85)'; ctx.lineWidth = 16; ctx.strokeText('Çocuk ve Balon', 0, 0); ctx.fillStyle = '#55301c'; ctx.fillText('Çocuk ve Balon', 0, 0);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 44, 104); ctx.lineTo(s * 260, 104); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 276, 104, 7, 0, 7); ctx.fillStyle = '#7a4a2a'; ctx.fill(); } balonCiz(ctx, 0, 98, 19, t, 0, null, { kontur: 0 }); ctx.restore();
}

// ---------------------------------------------------------------- gözler: büyük irisli, yumuşak, sıcak bakış
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const rx = 0.2 * R, ry = 0.235 * R; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 0.07 * R;
  const kiris = () => { if (!K.yasli) return; ctx.save(); ctx.strokeStyle = rgba(K.deriKoyu, 0.95); ctx.lineWidth = 0.03 * R; for (const a of [-0.1, 0.06, 0.22]) { ctx.beginPath(); ctx.moveTo(s * 0.29 * R, a * R); ctx.lineTo(s * 0.4 * R, (a * 1.6 - 0.02) * R); ctx.stroke(); } ctx.globalAlpha *= 0.45; ctx.beginPath(); ctx.arc(0, 0.08 * R, 0.25 * R, 0.8, Math.PI - 0.8); ctx.stroke(); ctx.restore(); };
  if (tip === 'mutlu') { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.06 * R); ctx.quadraticCurveTo(0, -0.2 * R, rx * 0.95, 0.06 * R); ctx.stroke(); kiris(); ctx.restore(); return; }
  if (tip === 'kapali' || kapak > 0.85) { ctx.beginPath(); ctx.moveTo(-rx * 0.95, 0.0); ctx.quadraticCurveTo(0, 0.17 * R, rx * 0.95, 0.0); ctx.stroke(); kiris(); ctx.restore(); return; }
  const g = tip === 'genis' ? 1.1 : 1, kap = tip === 'yari' ? 0.3 : kapak, RY = ry * g;
  ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0, 7); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.save(); ctx.clip();
  const ir = 0.155 * R, ix = bak[0] * rx * 0.42, iy = bak[1] * ry * 0.34 + 0.01 * R, gr = ctx.createRadialGradient(ix, iy + ir * 0.4, ir * 0.1, ix, iy, ir); gr.addColorStop(0, hexKar(K.iris, '#d89a50', 0.5)); gr.addColorStop(0.7, K.iris); gr.addColorStop(1, '#2a180c');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.fill(); ctx.fillStyle = '#1c100a'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.42, ir * 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.38, iy + ir * 0.36, ir * 0.14, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(120,80,60,0.28)'; ctx.fillRect(-rx * 1.2, -RY, rx * 2.4, RY * 0.34); if (kap > 0.02) { ctx.fillStyle = K.deri; ctx.fillRect(-rx * 1.2, -RY - 2, rx * 2.4, RY * 2 * kap + 2); } ctx.restore();
  ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 0.075 * R; ctx.beginPath(); if (kap > 0.05) { const ky = -RY + RY * 2 * kap, w = rx * g * Math.sqrt(Math.max(0, 1 - (ky / RY) ** 2)); ctx.moveTo(-w - 0.02 * R, ky + 0.03 * R); ctx.quadraticCurveTo(0, ky - 0.05 * R, w + 0.02 * R, ky + 0.03 * R); } else ctx.ellipse(0, 0, rx * g, RY, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  ctx.strokeStyle = 'rgba(100,60,40,0.55)'; ctx.lineWidth = 0.03 * R; ctx.beginPath(); ctx.ellipse(0, 0, rx * g, RY, 0, 0.35, Math.PI - 0.35); ctx.stroke(); kiris();
  if (K.islak) { ctx.fillStyle = `rgba(214,238,250,${0.85 * K.islak})`; ctx.beginPath(); ctx.ellipse(0, RY * 0.86, rx * 0.72, 0.045 * R, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ortak yardımcılar
let OF = null, OFC = null, OF2 = null, OF2C = null;
function katman(ctx, ciz, sonra) { if (!OF) { OF = document.createElement('canvas'); OF.width = W; OF.height = H; OFC = OF.getContext('2d'); } const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
// figürlere sahnenin ışığı: bir yandan sıcak ışık, öbür yandan yumuşak gölge
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; const sol = o.sol, gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); gr.addColorStop(0, rgba(o.isik || '#ffd68c', o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(o.isik || '#ffd68c', 0)); gr.addColorStop(0.55, rgba(o.golge || '#4a3040', 0)); gr.addColorStop(1, rgba(o.golge || '#4a3040', o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
}
function onBulanik(ctx, ciz, px, karart = 0.35, alfa = 1) { katman(ctx, ciz, g => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(60,38,24,${karart})`; g.fillRect(0, 0, W, H); }); /* bulanıklık için ikinci kat */ }
function bulanikFigur(ctx, ciz, px, karart = 0.3) {       // ön / arka planda alan derinliği
  if (!OF2) { OF2 = document.createElement('canvas'); OF2.width = W / 2; OF2.height = H / 2; OF2C = OF2.getContext('2d'); } const m = ctx.getTransform();
  OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-over'; OF2C.clearRect(0, 0, W / 2, H / 2); OF2C.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); ciz(OF2C); OF2C.setTransform(1, 0, 0, 1, 0, 0); OF2C.globalCompositeOperation = 'source-atop'; OF2C.fillStyle = `rgba(66,42,26,${karart})`; OF2C.fillRect(0, 0, W / 2, H / 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${px}px)`; ctx.drawImage(OF2, 0, 0, W, H); ctx.restore();
}
function yaprakSpr(ctx, renk, b) { ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(0, -b); ctx.quadraticCurveTo(b * 0.24, -b * 0.62, b * 0.7, -b * 0.6); ctx.quadraticCurveTo(b * 0.5, -b * 0.2, b * 0.86, b * 0.12); ctx.quadraticCurveTo(b * 0.4, b * 0.2, b * 0.3, b * 0.62); ctx.quadraticCurveTo(0, b * 0.5, -b * 0.3, b * 0.62); ctx.quadraticCurveTo(-b * 0.4, b * 0.2, -b * 0.86, b * 0.12); ctx.quadraticCurveTo(-b * 0.5, -b * 0.2, -b * 0.7, -b * 0.6); ctx.quadraticCurveTo(-b * 0.24, -b * 0.62, 0, -b); ctx.fill(); ctx.strokeStyle = 'rgba(60,36,18,0.4)'; ctx.lineWidth = b * 0.04; ctx.beginPath(); ctx.moveTo(0, -b * 0.8); ctx.lineTo(0, b); ctx.stroke(); }
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => { const e = o.dogrusal ? u : u; return { hx: hx + (o.dx || 0) * e, hy: hy + (o.dy || 0) * e, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * e) }; };
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
// ağız: yalnız o kişinin kendi sözlerinde
const COCUK_S = [[12.38, 14.6], [18.26, 21.68], [21.68, 24.96]], AMCA_S = [[15.24, 16.56], [16.76, 18.16]];
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0.45 }, sesAgiz(t, 1.05)) : Object.assign({}, kapali);
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.45 }; p.elTipA = p.elTipB = 'yumruk'; return p; }
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
// elin dünyadaki yeri (ip buradan başlar)
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const PK = 1790;          // parktaki sabit çekimlerin yeri (ulu çınar solda, sıra ve çeşme)
const CO = KARAKTER.cocuk, AM = KARAKTER.amca, CC = CO.cocuk;

// ---------------------------------------------------------------- ÇEKİMLER
const CEKIMLER = [
  // 1 — "Bir çocuktan şöyle bir ders almak nasip oldu." → suluboya gibi açılan eski İstanbul
  plan(0, 2.8, KM(540, 960, 1.02, 960, { zoom: 0.07, dy: -10 }), (ctx, t, u) => istanbul(ctx, t, { u: u }), {
    ust(ctx, t) { balonCiz(ctx, 372 + 8 * Math.sin(t * 1.2), 1000 - t * 34, 13, t, 0.08 * Math.sin(t * 1.5), [370, 1052 - t * 34], { kontur: 0, ipKal: 1.6 }); } }),
  // 2 — "Parkta oynarken" → çemberiyle koşan çocuk (takip çekimi)
  plan(2.8, 4.55, KM(560, 1130, 1.42, 930, { zoom: 0.03 }), (ctx, t) => {
    const kay = (t - 2.2) * 330; park(ctx, t, kay); const x = 470 + 40 * (t - 2.8), z = 1372, f = t * Math.PI * 2 * 1.35, cx = x + 172, r = 70;
    golge(ctx, x, z + 6, 96); golge(ctx, cx, z + 6, 60, 0.26);
    isikli(ctx, g => { cember(g, cx, z - r - 6, r, (kay + 40 * t) / r * 1.0, 0.94); const e = yanKisi(g, CO, { x, zemin: z, R: 54, faz: f, kos: 0.75, gul: true, bak: [0.4, 0.5], elOn: [1.25, 1.75 + 0.12 * Math.sin(f)] }, t); g.strokeStyle = KONTUR; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(e.elOn[0] - 8, e.elOn[1] - 16); g.lineTo(cx - r * 0.72, z - r * 1.15); g.stroke(); g.strokeStyle = '#a87440'; g.lineWidth = 7; g.stroke(); }, { sol: false });
    parkOn(ctx, kay);
  }, { gec: { tip: 'iceri', s: 0.9, p: [560, 1180], g: 0.8 }, on(ctx, t) { huzme(ctx, t, 0.8, 1080); havadaToz(ctx, t); yaprakDus(ctx, t, 9, { ruzgar: -120 }); } }),
  // 3 — "birisi ona yaklaşıp" → elinde kırmızı balonla yaklaşan amca
  plan(4.55, 6.2, KM(560, 1110, 1.34, 930, { zoom: 0.05 }), function (ctx, t) {
    park(ctx, t, PK); const z = 1372, yav = 1 - yumusak(aralik(t, 5.7, 6.1)), yol = t < 5.7 ? t - 4 : 1.7 + 0.2 * yumusak(aralik(t, 5.7, 6.1)), x = 520 - 74 * yol, ax = 1050 - 128 * yol, f = yol * Math.PI * 2 * 0.95, fa = yol * Math.PI * 2 * 0.78, r = 62, cx = x - 142;
    golge(ctx, x, z + 6, 90); golge(ctx, cx, z + 6, 52, 0.26); golge(ctx, ax, z + 8, 130);
    isikli(ctx, g => { cember(g, cx, z - r - 6, r, -yol * 1.3, 0.94); const e = yanKisi(g, CO, { x, zemin: z, R: 52, yon: -1, faz: f, har: 0.62 * yav, bak: [0.4, 0.6], basEgim: 6, elOn: [1.2, 1.85] }, t); g.strokeStyle = KONTUR; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(e.elOn[0] + 8, e.elOn[1] - 14); g.lineTo(cx + r * 0.72, z - r * 1.1); g.stroke(); g.strokeStyle = '#a87440'; g.lineWidth = 6.5; g.stroke();
      this.am = yanKisi(g, AM, { x: ax, zemin: z, R: 64, yon: -1, faz: fa, har: 0.72 * yav, bak: [0.5, 0.4], basEgim: 3, elOn: [1.5, 1.25 + 0.05 * Math.sin(fa)] }, t); this.ax = ax; }, { sol: false });
  }, { gec: { tip: 'govde', s: 1.0 }, ust(ctx, t) { const e = this.am.elOn; balonCiz(ctx, e[0] - 6 + 8 * Math.sin(t * 1.7), e[1] - 330 + 6 * Math.sin(t * 2.1), 58, t, 0.02 + 0.05 * Math.sin(t * 1.7), e, { hale: 0.25 }); }, on(ctx, t) { huzme(ctx, t, 0.9, 1080); havadaToz(ctx, t); yaprakDus(ctx, t, 8); } }),
  // 4 — "durup dururken bir amca balon" → eğilip balonu uzatır
  plan(6.2, 7.5, KM(540, 1010, 1.13, 860, { zoom: 0.06 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 7); const v = yumusak(aralik(t, 6.0, 7.0));
    const a = dur(742, 1560, 112, t, 1.2); a.egim = -3 - 4 * v; a.basEgim = -5 - 3 * v; a.don = -0.75; a.goz = { tip: 'acik', bak: [-0.7, 0.55] }; a.kas = { yuk: 0.35, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.8 }; a.elA = karN([-1.35, 1.35], [-1.95, 0.95], v); a.elB = [0.95, 2.3]; nefes(a, t);
    const c = dur(300, 1560, 94, t, 0.3, CC); c.don = 0.75; c.basEgim = 3; c.goz = { tip: 'genis', bak: [0.65, -0.75] }; c.kas = { yuk: 0.9, kiz: 0 }; c.agiz = { acik: 0.24, sekil: 'O', gulum: 0.5 }; c.elA = karN([-1.0, 2.9], [-0.5, 1.5], v); c.elB = karN([1.05, 2.9], [1.5, 0.75], v); c.elTipA = c.elTipB = 'acik'; c.elAciA = 0.1; c.elAciB = 0.35; nefes(c, t);
    golge(ctx, 300, 1572, 150); golge(ctx, 742, 1574, 210); isikli(ctx, g => { insanCiz(g, AM, a, t); insanCiz(g, CO, c, t); }, { sol: true }); this.el = elYeri(a, a.elA);
  }, { gec: { tip: 'sis', s: 0.6 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, e[0] - 26 + 8 * Math.sin(t * 1.5), 500 + 8 * Math.sin(t * 1.9), 104, t, -0.04 + 0.04 * Math.sin(t * 1.5), [e[0], e[1] - 20], { hale: 0.3 }); }, on(ctx, t) { huzme(ctx, t, 0.6, 400); havadaToz(ctx, t); } }),
  // 5 — "veriyor" → ip büyük elden küçük ele geçer
  plan(7.5, 8.55, KM(540, 960, 1.0, 960, { zoom: 0.06 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 20); const gel = yumusak(aralik(t, 7.2, 7.95)), tut = t > 7.98, cek = yumusak(aralik(t, 8.1, 8.75)), R = 500;
    const ax = 604 + 26 * (1 - gel) + 190 * cek, ay = 700 - 190 * cek, kx = 540 - 230 * (1 - gel), ky = 1000 + 170 * (1 - gel) - 50 * cek;
    this.ip = [[565 + 14 * Math.sin(t * 1.6), -60], [562, 700], tut ? [kx + 6, ky - 66] : [562, 648], [0, 0]]; this.kuy = tut ? [kx + 14, ky + 70] : [566, 776]; this.tut = tut;
    isikli(ctx, g => {
      const lw = LW * 2.2; const ko = (n, w, r, ker) => { g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = KONTUR; g.lineWidth = w + lw * 2; g.beginPath(); g.moveTo(...n[0]); g.quadraticCurveTo(...n[1], ...n[2]); g.stroke(); g.strokeStyle = r; g.lineWidth = w; g.stroke(); };
      // amcanın kolu: zeytin yeşili cübbe, sırmalı yen
      ko([[1300, ay - 330], [1060, ay - 210], [ax + 150, ay - 78]], 330, AM.ust.renk); ko([[ax + 190, ay - 98], [ax + 165, ay - 86], [ax + 140, ay - 74]], 336, AM.ust.sirma); ko([[ax + 150, ay - 78], [ax + 100, ay - 50], [ax + 60, ay - 28]], 190, AM.ust.ic); ko([[ax + 74, ay - 36], [ax + 40, ay - 18], [ax, ay]], 132, AM.deri);
      elCiz(g, AM, R, [ax - 40, ay + 14], 1, cek > 0.15 ? 'acik' : 'yumruk', t, derece(cek > 0.15 ? -112 : -118));
      // çocuğun kolu: çizgili mintan
      ko([[-140, ky + 420], [90, ky + 330], [kx - 150, ky + 130]], 232, CO.ust.renk); g.save(); g.strokeStyle = rgba(CO.ust.cizgi, 0.7); g.lineWidth = 8; for (const d of [-80, -48, -16, 16, 48, 80]) { g.beginPath(); g.moveTo(-140 + d * 0.5, ky + 420 + d); g.quadraticCurveTo(90 + d * 0.5, ky + 330 + d, kx - 150 + d * 0.6, ky + 130 + d * 0.8); g.stroke(); } g.restore();
      ko([[kx - 176, ky + 148], [kx - 160, ky + 138], [kx - 140, ky + 122]], 240, CO.ust.sirma); ko([[kx - 142, ky + 122], [kx - 90, ky + 80], [kx - 20, ky + 26]], 104, CO.deri);
      elCiz(g, CO, R * 0.82, [kx, ky], -1, tut ? 'yumruk' : 'acik', t, derece(tut ? 38 : 48));
    }, { sol: true, a: 0.2, b: 0.2 });
  }, { gec: { tip: 'sis', s: 0.4 }, ust(ctx, t) { const p = this.ip; ctx.lineCap = 'round'; for (const [r, w] of [['rgba(70,42,26,0.9)', 10], ['#f1dfb8', 5]]) { ctx.strokeStyle = r; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...p[0]); ctx.bezierCurveTo(p[1][0] + 10 * Math.sin(t * 1.6), 250, p[1][0] - 6, 420, p[2][0], p[2][1]); ctx.stroke(); const q = this.kuy; ctx.beginPath(); ctx.moveTo(...q); ctx.bezierCurveTo(q[0] + 14, q[1] + 40, q[0] - 24 + 10 * Math.sin(t * 3), q[1] + 80, q[0] + 6 + 14 * Math.sin(t * 2.4), q[1] + 130); ctx.stroke(); } }, on(ctx, t) { havadaToz(ctx, t, 40, 0.9); } }),
  // 6 — "Çocuk da öyle seviniyor ki balonu alınca" → balonla zıplayan çocuk, dünya renklenir
  plan(8.55, 10.85, KM(550, 990, 1.08, 930, { zoom: 0.07 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 9); bulanikFigur(ctx, g => { const a = dur(170, 1400, 76, t, 2); a.don = 0.6; a.goz = { tip: 'mutlu' }; a.agiz = { acik: 0, gulum: 0.9 }; a.elA = [-0.3, 2.3]; a.elB = [0.3, 2.35]; insanCiz(g, AM, a, t); }, 4, 0.12);
    const din = 1 - yumusak(aralik(t, 9.75, 10.25)), h = Math.abs(Math.sin((t - 8.6) * Math.PI * 1.45)) * din, zi = h * 74, p = dur(560, 1590 - zi, 142, t, 0.4, CC); p.egim = 5 * din * Math.sin((t - 8.6) * Math.PI * 1.45); p.basEgim = -p.egim * 0.7 + 2; p.goz = { tip: t > 9.95 ? 'genis' : 'mutlu', bak: [0.45 - 0.45 * yumusak(aralik(t, 10.4, 10.8)), -0.8 + 0.8 * yumusak(aralik(t, 10.4, 10.8))] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0.12 + (0.4 + 0.1 * Math.sin(t * 7)) * din, sekil: 'A', gulum: 0.95 };
    p.elB = [1.35, -0.35 - 0.2 * h]; p.elA = [-1.55, 0.1 - 0.5 * h]; p.elTipA = 'acik'; p.elAciA = derece(-28); p.bacak = { A: [-0.55 - 0.12 * h, 5.55 - 0.2 * h], B: [0.55 + 0.12 * h, 5.55 - 0.05 * h] };
    golge(ctx, 560, 1606, 190 - 50 * h, 0.34 - 0.12 * h); isikli(ctx, g => insanCiz(g, CO, p, t), { sol: true }); this.el = elYeri(p, p.elB, CC); this.zi = zi;
  }, { gec: { tip: 'balon', s: 1.25, o: 0.42 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, e[0] + 70 + 18 * Math.sin(t * 2.2), e[1] - 400 - this.zi * 0.2, 134, t, 0.12 + 0.08 * Math.sin(t * 2.2), [e[0], e[1] - 26], { hale: 0.4 }); }, on(ctx, t) { huzme(ctx, t, 1, 420); havadaToz(ctx, t, 50, 1); yaprakDus(ctx, t, 14, { boy: 17 }); } }),
  // 7 — "gözleri ışıl ışıl" → gözlerde balonun yansıması
  plan(10.85, 12.35, KM(540, 960, 1.0, 960, { zoom: 0.07 }), (ctx, t) => gozPlani(ctx, t, 10.85, CO), { ton: 0.04, gec: { tip: 'esle', s: 0.95, p: [551, 700], h: [540, 900], z: 4.6 }, on(ctx, t) { huzme(ctx, t, 0.5, 300); } }),
  // 8 — "Amca, sen Allah dostu musun?" → omuz üstünden çocuk
  plan(12.35, 15.0, KM(470, 805, 1.36, 830, { zoom: 0.07 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 13); const p = dur(440, 1690, 168, t, 0.4, CC); p.don = 0.55; p.goz = { tip: 'acik', bak: [0.6, -0.75] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.75 }); p.basEgim = 4 + 3 * Math.sin(t * 1.1); p.elA = [-1.25, 0.55]; p.elB = karN([0.95, 2.8], [0.25, 1.3], yumusak(aralik(t, 13.0, 13.6))); p.elTipB = 'acik'; p.elAciB = derece(-40); nefes(p, t, 1.4);
    isikli(ctx, g => insanCiz(g, CO, p, t), { sol: true }); this.el = elYeri(p, p.elA, CC);
  }, { gec: { tip: 'esle', geri: 1, s: 0.95, p: [512, 742], h: [540, 900], z: 3.2 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, e[0] - 56 + 10 * Math.sin(t * 1.2), 440 + 8 * Math.sin(t * 1.6), 104, t, -0.06 + 0.05 * Math.sin(t * 1.2), [e[0], e[1] - 30], { hale: 0.3 }); bulanikFigur(ctx, g => arkaKisi(g, AM, { x: 905 - 10 * Math.sin(t * 0.7), zemin: 2040, R: 214, har: 0, basEgim: -8 }, t), 9, 0.22); }, on(ctx, t) { huzme(ctx, t, 0.6, 380); havadaToz(ctx, t); } }),
  // 9 — "İnşallah yavrum" diyor, "ama nereden geldi aklına?"
  plan(15.0, 18.2, KM(600, 745, 1.3, 810, { zoom: 0.07 }), function (ctx, t) {
    parkBulanik(ctx, t, 900, 13); const p = dur(640, 1740, 158, t, 1.1), so = yumusak(aralik(t, 16.7, 17.1)); p.don = -0.5; p.goz = t < 15.95 && t > 15.3 ? { tip: 'mutlu' } : { tip: 'acik', bak: [-0.6, 0.6] }; p.kas = { yuk: 0.25 + 0.7 * so, kiz: 0 }; p.agiz = soz(t, AMCA_S, { acik: 0, gulum: 0.85 }); p.basEgim = -4 - 5 * so + 2.5 * Math.sin(t * 1.0); p.egim = -2;
    p.elB = karN([0.95, 2.5], [0.2, 1.55], yumusak(aralik(t, 15.0, 15.5))); p.elTipB = 'acik'; p.elAciB = derece(-58); p.elA = karN([-1.0, 2.9], [-1.25, 1.75], so); p.elTipA = 'acik'; p.elAciA = derece(-18); nefes(p, t, 1.3);
    isikli(ctx, g => insanCiz(g, AM, p, t), { sol: false });
  }, { gec: { tip: 'sis', s: 0.3 }, ust(ctx, t) { ctx.save(); ctx.filter = 'blur(3px)'; balonCiz(ctx, 292 + 9 * Math.sin(t * 1.2), 520 + 8 * Math.sin(t * 1.5), 100, t, 0.05 * Math.sin(t * 1.2), [262, 1250], { hale: 0.2 }); ctx.restore(); bulanikFigur(ctx, g => arkaKisi(g, CO, { x: 318, zemin: 2370, R: 200, har: 0, basEgim: 6 + 2 * Math.sin(t) }, t), 9, 0.18); }, on(ctx, t) { huzme(ctx, t, 0.6, 980); havadaToz(ctx, t); } }),
  // 10 — "Ben bir balon istediğimi…" → çocuğun yüzü
  plan(18.2, 19.5, KM(520, 830, 1.3, 850, { zoom: 0.08 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 15); const p = dur(520, 1880, 206, t, 0.4, CC); p.don = 0.4; p.goz = { tip: 'acik', bak: [0.5, -0.65] }; p.kas = { yuk: 0.55, kiz: 0 }; p.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.7 }); p.basEgim = 3 + 3 * Math.sin(t * 1.2); p.elA = [-1.3, 0.75]; p.elB = [0.35, 1.5]; p.elTipB = 'acik'; p.elAciB = derece(-42); nefes(p, t, 1.4);
    isikli(ctx, g => insanCiz(g, CO, p, t), { sol: true }); this.el = elYeri(p, p.elA, CC);
  }, { gec: { tip: 'sis', s: 0.3 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, e[0] - 10 + 9 * Math.sin(t * 1.2), 392, 100, t, 0.05 * Math.sin(t * 1.2), [e[0], e[1] - 34], { hale: 0.3 }); }, on(ctx, t) { huzme(ctx, t, 0.6, 380); havadaToz(ctx, t); } }),
  // 11 — "yalnız Allah'a söyledim de" → gece, pencere önünde dua
  plan(19.5, 21.65, (u, t) => { const e = yumusak(aralik(t, 20.75, 21.95)), v = aralik(t, 19, 21.4); return { hx: kar(540, 715, e), hy: kar(860 - 20 * v, 370, e), sx: 540, sy: kar(860, 960, e), z: (1.12 + 0.07 * v) * Math.pow(3.1, e) }; }, function (ctx, t) {
    geceOda(ctx, t); hale(ctx, 540, 640, 520, '#a8c0f0', 0.22); const p = kisi(540, 0, 112, t, 0.6, CC); p.y = 1190 - 3.95 * 112 * CC; p.bacak = { diz: true }; p.goz = { tip: t < 20.75 ? 'acik' : 'kapali', bak: [0.1, -0.9] }; p.kas = { yuk: 0.6, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.6 }; p.basEgim = 3 * Math.sin(t * 0.8) - 2; p.kirp = false; p.elA = [-0.62, 1.15]; p.elB = [0.62, 1.15]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-10); p.elAciB = derece(10); nefes(p, t);
    golge(ctx, 540, 1196, 170, 0.4); isikli(ctx, g => insanCiz(g, CO, p, t), { sol: true, isik: '#ffb860', a: 0.34, golge: '#22305e', b: 0.42 }); gazLambasi(ctx, 250, 1022, 0.86, t);
  }, { ton: 0.02, gec: { tip: 'murekkep', s: 1.1, o: 0.45 }, ust(ctx, t) { duaIsigi(ctx, t, 540, 960, 19.8); }, on(ctx, t) { havadaToz(ctx, t, 20, 0.5, '#ffe2b0'); } }),
  // 12 — "seninle gönderdiğine göre" → yıldızlardan balon, geceden sabaha
  plan(21.65, 23.45, KM(540, 960, 1.0, 960, { zoom: 0.05 }), (ctx, t) => gokGece(ctx, t, yumusak(aralik(t, 22.3, 23.3))), { ton: 0.02, gec: { tip: 'sis', s: 0.75, o: 0.4 }, ust(ctx, t) { yildizBalon(ctx, t); }, on(ctx, t) { havadaToz(ctx, t, 26, 0.6); } }),
  // 13 — "sen Allah dostu olmalısın" → diz çöken amca, göz göze
  plan(23.45, 25.05, KM(530, 1010, 1.14, 880, { zoom: 0.07 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 8); const v = yumusak(aralik(t, 23.9, 24.5)); AM.islak = 0.4 + 0.6 * v;
    const a = kisi(760, 0, 122, t, 1.2); a.y = 1580 - 4.3 * 122; a.bacak = { diz: true }; a.don = -0.7; a.goz = { tip: 'acik', bak: [-0.75, 0.15] }; a.kas = { yuk: 0.7, kiz: 0 }; a.agiz = { acik: 0, gulum: 0.7 }; a.basEgim = -5 - 3 * v; a.egim = -2; a.elB = karN([0.9, 2.5], [0.12, 1.5], v); a.elTipB = 'acik'; a.elAciB = derece(-60); a.elA = [-0.8, 2.9]; a.elTipA = 'acik'; a.kirp = t > 24.62 && t < 24.72; nefes(a, t);
    const c = dur(300, 1570, 106, t, 0.3, CC); c.don = 0.7; c.goz = { tip: 'acik', bak: [0.8, -0.1] }; c.kas = { yuk: 0.6, kiz: 0 }; c.agiz = soz(t, COCUK_S, { acik: 0, gulum: 0.9 }); c.basEgim = 4 + 2 * Math.sin(t * 1.3); c.elA = [-1.3, 1.5]; c.elB = karN([1.0, 2.7], [1.7, 1.35], yumusak(aralik(t, 23.4, 23.9))); c.elTipB = 'acik'; c.elAciB = derece(40); nefes(c, t);
    golge(ctx, 300, 1580, 160); golge(ctx, 760, 1580, 230); isikli(ctx, g => { insanCiz(g, AM, a, t); insanCiz(g, CO, c, t); }, { sol: true }); AM.islak = 0; this.el = elYeri(c, c.elA, CC);
  }, { gec: { tip: 'sis', s: 0.8 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, 200 + 10 * Math.sin(t * 1.3), 600 + 8 * Math.sin(t * 1.7), 112, t, -0.03 + 0.04 * Math.sin(t * 1.3), [e[0], e[1] - 20], { hale: 0.3 }); }, on(ctx, t) { huzme(ctx, t, 0.9, 420); havadaToz(ctx, t); yaprakDus(ctx, t, 6); } }),
  // 14 — "O kadar emin ki" → balonuna sarılan, huzurlu çocuk
  plan(25.05, 27.2, KM(540, 905, 1.27, 870, { zoom: 0.07 }), function (ctx, t) {
    parkBulanik(ctx, t, PK, 14); const p = dur(540, 1800, 182, t, 0.4, CC), B = 182 * CC; p.goz = { tip: t > 25.7 ? 'kapali' : 'acik', bak: [0, 0.6] }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.95 }; p.basEgim = -7 + 3 * Math.sin(t * 1.2); p.egim = 1.6 * Math.sin(t * 1.2); p.kirp = false; p.elA = [-0.72, 1.95]; p.elB = [0.72, 1.7]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(38); p.elAciB = derece(-38);
    p.onKol = (g) => balonCiz(g, 0, 1.55 * B, 1.12 * B, t, 0.04 * Math.sin(t * 1.2)); isikli(ctx, g => insanCiz(g, CO, p, t), { sol: true, a: 0.2, b: 0.2 });
  }, { gec: { tip: 'esle', s: 1.0, p: [264, 832], h: [540, 695], z: 2.05, kenar: 1 }, on(ctx, t) { huzme(ctx, t, 1.25, 420); havadaToz(ctx, t, 50, 1); } }),
  // 15 — "Allah'tan istediğinin kendisine verileceğinden" → ulu çınarın altında, ışığın içinde küçücük çocuk
  plan(27.2, 29.1, (u) => { const e = yumusak(sinirla(u * 0.9 + 0.05)); return { hx: 540, hy: kar(1130, 900, e), sx: 540, sy: kar(980, 900, e), z: kar(1.5, 1.03, e) }; }, function (ctx, t) {
    park(ctx, t, 1330); golge(ctx, 780, 1378, 60); let e; isikli(ctx, g => { e = arkaKisi(g, CO, { x: 780, zemin: 1372, R: 42, har: 0, basEgim: -4, elA: [-0.95, 2.5], elB: [1.2, 0.8] }, t); }, { sol: false }); this.el = e.elB;
  }, { gec: { tip: 'isik', s: 1.0, p: [760, 420] }, ust(ctx, t) { const e = this.el; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 790, 1200, 380, '#ffe6ac', 0.32); ctx.restore(); balonCiz(ctx, e[0] + 12 + 4 * Math.sin(t * 1.4), e[1] - 150, 40, t, 0.05 * Math.sin(t * 1.4), e, { hale: 0.4, ipKal: 2 }); }, on(ctx, t) { huzme(ctx, t, 1.15, 1190); havadaToz(ctx, t, 60, 1); yaprakDus(ctx, t, 10, { boy: 11 }); } }),
  // 16 — "geldi diye tereddüt zaten etmiyor da" → Boğaz kıyısında balonuyla koşan çocuk
  plan(29.1, 32.65, KM(560, 1110, 1.3, 940, { zoom: 0.04 }), function (ctx, t) {
    const kay = (t - 28.4) * 390; sahil(ctx, t, kay); const x = 560 + 26 * Math.sin((t - 29) * 0.9), z = 1408, f = t * Math.PI * 2 * 1.45; golge(ctx, x, z + 6, 100); isikli(ctx, g => { this.el = yanKisi(g, CO, { x, zemin: z, R: 62, faz: f, kos: 0.9, gul: true, mutlu: t > 30.6 && t < 31.7, bak: [0.5, -0.3], elArka: [-1.15, -0.25 + 0.08 * Math.sin(f * 2)] }, t).elArka; }, { sol: true });
  }, { gec: { tip: 'yaprak', s: 1.1 }, ust(ctx, t) { const e = this.el; balonCiz(ctx, e[0] - 104 + 14 * Math.sin(t * 2.4), e[1] - 250 + 12 * Math.sin(t * 3.1), 82, t, -0.3 + 0.08 * Math.sin(t * 2.4), e, { hale: 0.3 }); }, on(ctx, t) { havadaToz(ctx, t, 30, 0.8); } }),
  // 17 — "getiren de yabancı değil" → el ele, gün batımına doğru
  plan(32.65, 35.2, (u) => { const e = yumusak(sinirla(u)); return { hx: 540, hy: 1010 - 110 * e, sx: 540, sy: 960, z: 1.12 - 0.05 * e }; }, function (ctx, t) {
    const il = t - 32.2, s = 1 - 0.045 * il; aksamYolu(ctx, t, il); const z = 1450 - 26 * il, f = t * Math.PI * 2 * 0.8, mx = 508, my = z - 240 * s;
    const R1 = 80 * s, R2 = 70 * s, ax = 622, cx = 410; const y1 = z - 5.86 * R1, y2 = z - 5.86 * R2 * CC;
    golge(ctx, ax, z + 6, 150 * s, 0.4); golge(ctx, cx, z + 6, 110 * s, 0.4); let e; isikli(ctx, g => { arkaKisi(g, AM, { x: ax, zemin: z, R: R1, faz: f, har: 0.8, basEgim: -5, elA: [(mx - ax) / R1, (my - y1) / R1], elB: [1.12, 2.7] }, t); e = arkaKisi(g, CO, { x: cx, zemin: z, R: R2, faz: f * 1.25, har: 0.9, basEgim: 7, elB: [(mx - cx) / (R2 * CC), (my - y2) / (R2 * CC)], elA: [-1.35, 0.85] }, t); }, { sol: false, isik: '#ffcf80', a: 0.14, golge: '#5a3426', b: 0.3 }); this.el = e.elA; this.s = s;
  }, { gec: { tip: 'isik', s: 1.0, p: [420, 900] }, ust(ctx, t) { const e = this.el, s = this.s; balonCiz(ctx, e[0] - 30 + 10 * Math.sin(t * 1.3), e[1] - 340 * s + 8 * Math.sin(t * 1.7), 80 * s, t, -0.05 + 0.05 * Math.sin(t * 1.3), e, { hale: 0.35 }); }, on(ctx, t) { havadaToz(ctx, t, 44, 1); yaprakDus(ctx, t, 8, { boy: 14 }); } }),
];
// duadan göğe yükselen altın ışık tanecikleri
function duaIsigi(ctx, t, x, y, t0) {
  if (t < t0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y - 20, 210, '#ffe2a0', 0.4 * yumusak(aralik(t, t0, t0 + 0.8))); ctx.restore();
  const r = rastgele(66); for (let i = 0; i < 46; i++) { const h = 0.32 + r() * 0.24, f = r(), ph = r() * 6.28, d = (r() - 0.5) * 120; const T = t - t0 - f * 1.1; if (T < 0) continue; const u = (T * h) % 1, X = x + d * (1 - 0.4 * u) + 40 * Math.sin(u * 5 + ph) * u + 90 * u * u, Y = y - 780 * u; const a = Math.sin(Math.min(1, u * 1.3) * Math.PI) * 0.95; parilti(ctx, X, Y, 7 + 9 * r(), a, '#ffe6a8'); }
}
// yıldızlar birleşip balon olur; balon sabaha, amcanın yanına iner
function yildizBalon(ctx, t) {
  const b = yumusak(aralik(t, 22.25, 22.75)), in_ = yumusak(aralik(t, 22.5, 23.4)), X = kar(540, 182, in_), Y = kar(720, 439, in_), R = kar(236, 121, in_), N = 15, c = yumusak(aralik(t, 21.5, 22.25));
  const no = i => { const a = -Math.PI / 2 + i / N * Math.PI * 2, y = Math.sin(a); return [540 + Math.cos(a) * 232 * (y > 0 ? 1 - 0.16 * y * y : 1), 720 + y * (y > 0 ? 264 : 254)]; };
  if (b < 1) { ctx.save(); ctx.globalAlpha = 1 - b; ctx.strokeStyle = 'rgba(255,232,176,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.beginPath(); const son = c * N; for (let i = 0; i <= son; i++) { const p = no(i); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } if (son < N) { const p = no(Math.floor(son)), q = no(Math.floor(son) + 1), k = son % 1; ctx.lineTo(kar(p[0], q[0], k), kar(p[1], q[1], k)); } ctx.stroke(); if (c > 0.9) { ctx.beginPath(); ctx.moveTo(540, 986); ctx.bezierCurveTo(566, 1080, 514, 1150, 540, 1240); ctx.stroke(); } ctx.setLineDash([]);
    for (let i = 0; i < N; i++) parilti(ctx, ...no(i), 20 + 7 * Math.sin(t * 5 + i * 2), yumusak(aralik(c * N, i - 1.4, i + 0.2)), '#fff0c4'); ctx.restore(); }
  if (b > 0) { ctx.save(); ctx.globalAlpha = b; balonCiz(ctx, X, Y, R, t, 0.05 * Math.sin(t * 1.6), [X + 10, Y + R * 2.6], { hale: 0.45, ip: '#e8d2a4' }); ctx.restore(); }
}
