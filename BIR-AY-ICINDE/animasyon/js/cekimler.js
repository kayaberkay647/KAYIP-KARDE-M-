// İNSAN OL — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ================================================================ SİNEMA KATI: renk dünyaları, film ışığı, kenar ışığı, ön plan, sis, açılış kancası, kapanış
// her sahnenin ışığı: ust/alt: ışık ve gölge renkleri (ug/ag güçleri), parla: parıltı, vin: köşe karartısı (vr rengi), net: derinlik
const RENK = {
  gun: { ust: '#ffe0a8', ug: 0.30, alt: '#4a3a86', ag: 0.26, parla: 0.34, vin: 0.42, vr: '#1e1230', net: 0.30 },
  altin: { ust: '#ffc872', ug: 0.42, alt: '#5a2a5e', ag: 0.34, parla: 0.46, vin: 0.5, vr: '#241026', net: 0.34 },
  gece: { ust: '#9ab4ff', ug: 0.22, alt: '#140a3c', ag: 0.42, parla: 0.5, vin: 0.58, vr: '#080618', net: 0.36 },
  mum: { ust: '#ffb45e', ug: 0.36, alt: '#1c0c30', ag: 0.36, parla: 0.55, vin: 0.62, vr: '#0e0616', net: 0.36 },
  kor: { ust: '#ff8a4a', ug: 0.34, alt: '#2a0a24', ag: 0.44, parla: 0.55, vin: 0.6, vr: '#12040e', net: 0.4 },
  toprak: { ust: '#e0a870', ug: 0.2, alt: '#120c24', ag: 0.4, parla: 0.42, vin: 0.66, vr: '#070410', net: 0.36 },
  soguk: { ust: '#c8dcf4', ug: 0.3, alt: '#1c2c5c', ag: 0.36, parla: 0.32, vin: 0.5, vr: '#0a1024', net: 0.32 },
  nur: { ust: '#fff2c8', ug: 0.4, alt: '#8a5a9a', ag: 0.24, parla: 0.6, vin: 0.34, vr: '#2a1634', net: 0.26 },
};
// karenin bütününe film ışığı: aydınlık yerler parlar, ışık sıcak / gölge soğuk ayrılır, köşeler kararır
function filmIsigi(ctx, R, t) {
  PSC.setTransform(1, 0, 0, 1, 0, 0); PSC.globalCompositeOperation = 'copy'; PSC.filter = 'none'; PSC.imageSmoothingQuality = 'medium'; PSC.drawImage(ANA, 0, 0, 270, 480);
  PBC.setTransform(1, 0, 0, 1, 0, 0); PBC.globalCompositeOperation = 'copy'; PBC.filter = 'contrast(1.9) brightness(0.56) blur(9px)'; PBC.drawImage(PS, 0, 0); ctx.save(); ctx.imageSmoothingQuality = 'high';
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = R.net; ctx.drawImage(PS, 0, 0, W, H); ctx.globalAlpha = 1;
  const g = ctx.createLinearGradient(300, 0, 700, H); g.addColorStop(0, rgba(R.ust, R.ug)); g.addColorStop(0.42, rgba(R.ust, R.ug * 0.4)); g.addColorStop(0.62, rgba(R.alt, R.ag * 0.4)); g.addColorStop(1, rgba(R.alt, R.ag)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = R.parla; ctx.drawImage(PB, 0, 0, W, H); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'multiply'; ctx.translate(540, 900); ctx.scale(1, 1.62); const v = ctx.createRadialGradient(0, 0, 330, 0, 0, 860); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.5, rgba(R.vr, R.vin * 0.34)); v.addColorStop(1, rgba(R.vr, Math.min(1, R.vin * 1.5))); ctx.fillStyle = v; ctx.fillRect(-560, -580, 1120, 1240); ctx.restore();
}
function sonKat(ctx, t) {                 // canlı film greni + açılış kancası + kapanış
  const f = Math.floor(t * 12), r = rastgele(f * 7 + 3); ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.13; ctx.drawImage(DOKU.grein, -60 * r(), -60 * r(), W + 60, H + 60); ctx.restore();
  if (typeof ekKat === 'function') ekKat(ctx, t);
  kapanisYazi(ctx, t); if (t < BASLIK.son) baslik(ctx, t);
}
function dokulariHazirla() { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), im = g.createImageData(540, 960), r = rastgele(91); for (let i = 0; i < im.data.length; i += 4) { const v = 116 + r() * 26; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); DOKU.grein = c; }

// figür katmanı: yan ışık + yumuşak gölge + ışığın geldiği kenarda ince parlak çizgi (sinemadaki "rim light")
let OF, OFC, RIM, RIMC;
function katman(ctx, ciz, sonra) { if (!OF) [OF, OFC] = tuval(); const m = ctx.getTransform(); OFC.setTransform(1, 0, 0, 1, 0, 0); OFC.globalCompositeOperation = 'source-over'; OFC.globalAlpha = 1; OFC.filter = 'none'; OFC.clearRect(0, 0, W, H); OFC.setTransform(m); ciz(OFC); OFC.setTransform(1, 0, 0, 1, 0, 0); sonra(OFC); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OF, 0, 0); ctx.restore(); }
let HC1, HC2;
function hacim(g, sol) {
  if (!HC1) { HC1 = document.createElement('canvas'); HC2 = document.createElement('canvas'); for (const c of [HC1, HC2]) { c.width = 270; c.height = 480; } } const a = HC1.getContext('2d'), b = HC2.getContext('2d'), y = sol ? 1 : -1;
  for (const [renk, dx, dy, bl, al] of [['#2a1238', -5 * y, -4, 6, 0.5], ['#fff2d2', 2.2 * y, 2, 2, 0.26]]) { a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 270, 480); a.drawImage(g.canvas, 0, 0, 270, 480); a.globalCompositeOperation = 'source-out'; a.fillStyle = renk; a.fillRect(0, 0, 270, 480); b.filter = 'none'; b.clearRect(0, 0, 270, 480); b.filter = `blur(${bl}px)`; b.drawImage(HC1, dx, dy); b.filter = 'none'; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al; g.imageSmoothingQuality = 'high'; g.drawImage(HC2, 0, 0, W, H); g.restore(); }
}
function isikli(ctx, ciz, o = {}) {
  katman(ctx, ciz, g => {
    const sol = o.sol, I = o.isik || '#ffd68c', G = o.golge || '#4a3040', gr = g.createLinearGradient(sol ? 0 : W, 0, sol ? W : 0, H * 0.35); g.globalCompositeOperation = 'source-atop'; gr.addColorStop(0, rgba(I, o.a === undefined ? 0.26 : o.a)); gr.addColorStop(0.5, rgba(I, 0)); gr.addColorStop(0.55, rgba(G, 0)); gr.addColorStop(1, rgba(G, o.b === undefined ? 0.26 : o.b)); g.fillStyle = gr; g.fillRect(0, 0, W, H); hacim(g, sol); g.globalCompositeOperation = 'source-atop';
    const k = o.kenar === undefined ? 0.42 : o.kenar; if (k > 0) { if (!RIM) [RIM, RIMC] = tuval(W / 2, H / 2); const q = RIMC, d = (o.kal || 6) / 2; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.drawImage(OF, 0, 0, W / 2, H / 2); q.globalCompositeOperation = 'destination-out'; q.drawImage(OF, sol ? d : -d, d * 0.8, W / 2, H / 2); q.globalCompositeOperation = 'source-in'; q.fillStyle = o.kenarRenk || hexKar(I, '#ffffff', 0.35); q.fillRect(0, 0, W, H); g.globalAlpha = k; g.imageSmoothingQuality = 'high'; g.drawImage(RIM, 0, 0, W, H); g.globalAlpha = 1; }
  });
}
const IG = { gun: { sol: true, a: 0.22, b: 0.2, isik: '#fff0c8', golge: '#4a3266' }, altin: { sol: false, a: 0.34, b: 0.34, isik: '#ffc46a', golge: '#3a1c4c' }, altinSol: { sol: true, a: 0.34, b: 0.34, isik: '#ffc46a', golge: '#3a1c4c' }, gece: { sol: false, a: 0.22, b: 0.46, isik: '#a8c4ff', golge: '#0e0a34' }, mum: { sol: false, a: 0.34, b: 0.36, isik: '#ffb050', golge: '#1a0c2c' }, mumSol: { sol: true, a: 0.34, b: 0.36, isik: '#ffb050', golge: '#1a0c2c' }, kor: { sol: false, a: 0.38, b: 0.5, isik: '#ff8240', golge: '#1c0a24' }, nur: { sol: true, a: 0.4, b: 0.12, isik: '#fff4cc', golge: '#7a4a7c' }, soguk: { sol: true, a: 0.26, b: 0.34, isik: '#dceaff', golge: '#1c2450' } };

// ---- derinlik: d = 0 sonsuz uzak … 1 sahne düzlemi … >1 kameraya yakın (kamera kayarken katlar farklı hızda gider)
function kat(ctx, k, d, ciz) { ctx.save(); ctx.translate(k.hx, k.hy); const z = Math.pow(k.z, d - 1); ctx.scale(z, z); ctx.translate(-540 - (k.hx - 540) * d, -960 - (k.hy - 960) * d); ciz(ctx); ctx.restore(); }
// yakın toz: iri, yumuşak ışık tanecikleri
const isikNokta = renk => onbellek('nokta' + renk, 128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(renk, 0.9)); q.addColorStop(0.35, rgba(renk, 0.5)); q.addColorStop(0.72, rgba(renk, 0.16)); q.addColorStop(1, rgba(renk, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
function yakinToz(ctx, t, k, renk = '#ffe2a8', a = 0.3, n = 16, hiz = 1) { const c = isikNokta(renk), r = rastgele(41); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x0 = r() * 1400, y0 = r() * 2300, d = 0.6 + r() * 1.7, ph = r() * 6.28, s = 10 + 46 * r() * r() * d, x = ((x0 + 60 * Math.sin(t * 0.3 * hiz + ph) - (k.hx - 540) * d * k.z) % 1400 + 1400) % 1400 - 160, y = ((y0 - t * 26 * d * hiz - (k.hy - 960) * d * k.z) % 2300 + 2300) % 2300 - 190; ctx.globalAlpha = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.6 + 0.5 * d) + ph))); ctx.drawImage(c, x - s, y - s, 2 * s, 2 * s); } ctx.restore(); }
// yavaşça akan sis / duman katı
function sisKat(ctx, t, y, h, a, renk = '#b8a8d8', hiz = 18, tohum = 1) { const c = onbellek('sis' + renk + tohum, 1000, 220, g => { const r = rastgele(17 * tohum + 5); g.filter = 'blur(16px)'; for (let i = 0; i < 46; i++) { const x = r() * 1000, yy = 60 + r() * 100, w = 50 + r() * 110, q = 0.06 + r() * 0.12; g.fillStyle = rgba(renk, q); for (const s of [-1000, 0, 1000]) { g.beginPath(); g.ellipse(x + s, yy, w, 16 + r() * 26, 0, 0, 7); g.fill(); } } }); const w = 2000, x = -((t * hiz) % w + w) % w; ctx.save(); ctx.globalAlpha *= a; for (let i = x - w; i < 1700; i += w) ctx.drawImage(c, i, y - h / 2, w, h); ctx.restore(); }
// ışık demetleri: (x, y) kaynağından yayılan, birbirine ters ağır ağır dönen iki kat
function isinlar(ctx, x, y, R, a, t, renk = '#ffe6ae') { if (a <= 0.01) return; const c = n => onbellek('isin' + renk + n, 700, 700, g => { const r = rastgele(31 + n * 9); g.translate(350, 350); g.filter = 'blur(5px)'; for (let i = 0; i < 22; i++) { const w = 0.03 + r() * 0.09, q = 0.16 + r() * 0.34; g.rotate(6.283 / 22 + (r() - 0.5) * 0.12); const l = g.createRadialGradient(0, 0, 10, 0, 0, 345); l.addColorStop(0, rgba(renk, q)); l.addColorStop(0.4, rgba(renk, q * 0.5)); l.addColorStop(1, rgba(renk, 0)); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(345 * Math.cos(-w), 345 * Math.sin(-w)); g.lineTo(345 * Math.cos(w), 345 * Math.sin(w)); g.fill(); } }); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [n, s, q] of [[0, 0.035, 1], [1, -0.05, 0.8]]) { ctx.save(); ctx.globalAlpha = Math.min(1, a * q); ctx.translate(x, y); ctx.rotate(t * s + n); ctx.drawImage(c(n), -R, -R, 2 * R, 2 * R); ctx.restore(); } ctx.restore(); }
// ---- kamera yolları
const KM = (hx, hy, z, sy = 960, o = {}) => (u) => ({ hx: hx + (o.dx || 0) * u, hy: hy + (o.dy || 0) * u, sx: 540, sy, z: z * (1 + (o.zoom === undefined ? 0.05 : o.zoom) * u), don: (o.don || 0) * (1 - 2 * u), gim: o.gim });
const kamYol = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, x0, y0, z0, d0 = 0] = L[i], [b, x1, y1, z1, d1 = 0] = L[i + 1], e = yumusak(aralik(t, a, b)); return { hx: kar(x0, x1, e), hy: kar(y0, y1, e), sx: 540, sy: 960, z: Math.exp(kar(Math.log(z0), Math.log(z1), e)), don: kar(d0, d1, e) }; };
const gorun = (ctx, a, ciz) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ciz(ctx); ctx.restore(); };
const isikHale = (ctx, x, y, r, a, renk = '#fff0c4') => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, x, y, r, renk, a); ctx.restore(); };
const kararti = (ctx, a, renk = '12,6,24') => { if (a <= 0.005) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${renk},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };
const soz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? Object.assign({ gulum: 0 }, sesAgiz(t, 1.0)) : Object.assign({}, kapali);

// ---- açılış kancası: BASLIK = { satir: [[metin, boy, vurgu?, t0?], ...], y, son }
const parlakYazi = (ctx, m, boy, vur, p, sup) => { ctx.font = `900 ${boy}px ${YAZI_TIPI}`; ctx.letterSpacing = `${-boy * 0.02}px`; ctx.lineJoin = 'round'; ctx.save(); ctx.shadowColor = 'rgba(8,2,18,0.85)'; ctx.shadowBlur = boy * 0.42; ctx.shadowOffsetY = boy * 0.06; ctx.strokeStyle = 'rgba(20,10,32,0.9)'; ctx.lineWidth = boy * 0.13; ctx.strokeText(m, 0, 0); ctx.restore(); const g = ctx.createLinearGradient(0, -boy * 0.42, 0, boy * 0.42); (vur ? [[0, '#fff2b0'], [0.5, '#ffcb45'], [1, '#ff9427']] : [[0, '#ffffff'], [1, '#e6dcf0']]).forEach(([o, c]) => g.addColorStop(o, c)); ctx.fillStyle = g; ctx.fillText(m, 0, 0); if (sup > 0 && sup < 1) { const w = ctx.measureText(m).width, X = kar(-w * 0.75, w * 0.75, sup), q = ctx.createLinearGradient(X - boy * 0.7, 0, X + boy * 0.7, boy * 0.3); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,0.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; ctx.fillText(m, 0, 0); } };
function baslik(ctx, t) {
  const B = BASLIK, c = yumusak(aralik(t, B.son - 0.45, B.son)); if (c >= 1) return; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let y = B.y; const z = 1 + 0.045 * aralik(t, 0, B.son) + 0.05 * c; ctx.translate(540, B.y); ctx.scale(z, z); ctx.translate(-540, -B.y - 26 * c);
  B.satir.forEach(([m, boy, vur, t0 = 0], i) => { if (i) y += (boy + B.satir[i - 1][1]) * 0.55; const p = t0 > 0 ? yumusak(aralik(t, t0 - 0.05, t0 + 0.22)) : 1; if (p <= 0) return; ctx.save(); ctx.globalAlpha = p * (1 - c); ctx.translate(540, y); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; ctx.letterSpacing = `${-boy * 0.02}px`; const s = (1 + 0.35 * (1 - p)) * Math.min(1, 930 / ctx.measureText(m).width); ctx.scale(s, s); parlakYazi(ctx, m, boy, vur, p, aralik(t, t0 + 0.35 + i * 0.12, t0 + 1.15 + i * 0.12)); ctx.restore(); }); ctx.restore();
}
// ---- kapanış: içten bir davet + TAKİP ET. KAP = { t0, y, satir: [[metin, boy, vurgu?], ...], ren: [üst, alt], el }
const hapYol = (c, w, h) => { c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, h); };
const kapBas = (t, a) => { const u = (t - a) / 0.42; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 1.5; };
function kapKalp(c, x, y, s, renk, a, don = 0) { if (a <= 0 || s <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(don); c.scale(s, s); c.beginPath(); c.moveTo(0, 0.9); c.bezierCurveTo(-1.5, -0.1, -0.95, -1.05, -0.3, -0.92); c.quadraticCurveTo(-0.06, -0.86, 0, -0.56); c.quadraticCurveTo(0.06, -0.86, 0.3, -0.92); c.bezierCurveTo(0.95, -1.05, 1.5, -0.1, 0, 0.9); c.closePath(); c.fillStyle = renk; c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-0.46, -0.5, 0.18, 0.11, -0.7, 0, 7); c.fill(); c.restore(); }
function kapanisYazi(ctx, t) {
  const K = KAP, t0 = K.t0; if (t < t0) return; ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const n = K.satir.length, tL = t0 + 0.32 * n + 0.45, e0 = yumusak(aralik(t, t0 - 0.2, t0 + 1.1));
  { const g = ctx.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, `rgba(14,6,28,${(K.ort || 0.56) * e0})`); g.addColorStop(0.62, `rgba(14,6,28,${(K.ort || 0.56) * 0.56 * e0})`); g.addColorStop(1, 'rgba(14,6,28,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1000); }
  let y = K.y; K.satir.forEach(([m, boy, vur], i) => { const W_ = m.split(' '); ctx.font = `900 ${boy}px ${YAZI_TIPI}`; ctx.letterSpacing = `${-boy * 0.02}px`; const top = ctx.measureText(m).width, bos = ctx.measureText(' ').width; let x = 540 - top / 2; W_.forEach((k, j) => { const w = ctx.measureText(k).width, d = t0 + 0.32 * i + 0.14 * j, p = yumusak(aralik(t, d, d + 0.55)); if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.translate(x + w / 2, y + 44 * (1 - p)); ctx.scale(1.14 - 0.14 * p, 1.14 - 0.14 * p); if (p < 0.98) ctx.filter = `blur(${(1 - p) * 12}px)`; parlakYazi(ctx, k, boy, vur, p, aralik(t, d + 0.5, d + 1.2)); ctx.restore(); } x += w + bos; }); y += (boy + (K.satir[i + 1] ? K.satir[i + 1][1] : boy)) * 0.56; });
  const k = yumusak(aralik(t, tL, tL + 0.6)), Y = y + 84, D = [tL + 1.2, tL + 2.0], bas = Math.max(kapBas(t, D[0]), kapBas(t, D[1])); if (k <= 0) { ctx.restore(); return; } const w = 424, h = 108, R = K.ren || ['#ffb347', '#ff5e62'];
  ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 540, Y, 760, R[0], (0.42 + 0.12 * Math.sin(t * 3.2)) * k); ctx.restore(); isinlar(ctx, 540, Y, 820, 0.34 * k, t, hexKar(R[0], '#ffffff', 0.3));
  for (const d of [...D, tL + 3.0, tL + 3.9]) { const u = (t - d - 0.18) / 1.05; if (u <= 0 || u >= 1) continue; ctx.save(); ctx.translate(540, Y); ctx.strokeStyle = rgba(hexKar(R[0], '#ffffff', 0.6), 0.85 * (1 - u) ** 1.5); ctx.lineWidth = 10 * (1 - u) + 1.5; hapYol(ctx, w + 150 * u, h + 120 * u); ctx.stroke(); ctx.restore(); }
  ctx.save(); const nf = 1 + 0.016 * Math.sin((t - t0) * 2.8) * k - 0.06 * bas, s0 = (0.7 + 0.3 * k) * (1 + 0.09 * Math.sin(Math.PI * aralik(t, tL, tL + 0.6))) * nf; ctx.translate(540, Y + 8 * bas); ctx.scale(s0, s0); ctx.globalAlpha = k;
  ctx.save(); ctx.shadowColor = rgba(R[1], 0.85); ctx.shadowBlur = 70 - 26 * bas; ctx.shadowOffsetY = 20 - 12 * bas; hapYol(ctx, w, h); ctx.fillStyle = R[1]; ctx.fill(); ctx.restore();
  { const a = t * 2.1, cg = ctx.createConicGradient(a, 0, 0); cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.14, hexKar(R[0], '#ffffff', 0.35)); cg.addColorStop(0.4, R[1]); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(0.64, hexKar(R[0], '#ffffff', 0.35)); cg.addColorStop(0.9, R[1]); cg.addColorStop(1, '#ffffff'); hapYol(ctx, w + 9, h + 9); ctx.fillStyle = cg; ctx.fill(); }
  hapYol(ctx, w, h); { const g = ctx.createLinearGradient(-w, -h, w, h); g.addColorStop(0, R[0]); g.addColorStop(1, R[1]); ctx.fillStyle = g; ctx.fill(); }
  ctx.save(); hapYol(ctx, w, h); ctx.clip(); { const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.42)'); g.addColorStop(0.46, 'rgba(255,255,255,0.05)'); g.addColorStop(0.47, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,0,40,0.18)'); ctx.fillStyle = g; ctx.fillRect(-w, -h, 2 * w, 2 * h); } const s = ((t - tL - 0.7) % 1.9) / 0.9; if (t > tL + 0.7 && s < 1) { const X = kar(-660, 660, s), q = ctx.createLinearGradient(X - 130, 0, X + 130, 50); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,0.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = q; ctx.fillRect(-680, -150, 1360, 300); } if (bas > 0) { ctx.fillStyle = `rgba(255,255,255,${0.24 * bas})`; ctx.fillRect(-680, -150, 1360, 300); } ctx.restore();
  const kv = yumusak(aralik(t, D[0] + 0.16, D[0] + 0.5)), ix = -308; ctx.beginPath(); ctx.arc(ix, 0, 70, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); if (kv < 1) { ctx.save(); ctx.translate(ix, 0); ctx.rotate(kv * 1.6); ctx.globalAlpha = k * (1 - kv); ctx.strokeStyle = R[1]; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(32, 0); ctx.moveTo(0, -32); ctx.lineTo(0, 32); ctx.stroke(); ctx.restore(); } if (kv > 0) kapKalp(ctx, ix, 5, (41 + 10 * Math.sin(Math.PI * kv) + 3 * Math.sin(t * 5)) * kv, R[1], k * kv);
  ctx.font = `900 116px ${YAZI_TIPI}`; ctx.letterSpacing = '-2px'; ctx.fillStyle = 'rgba(90,0,40,0.4)'; ctx.fillText('TAKİP ET', 78, 11); ctx.fillStyle = '#ffffff'; ctx.fillText('TAKİP ET', 78, 4); ctx.restore();
  const e = yumusak(aralik(t, tL + 0.5, tL + 1.15)); if (e > 0 && K.el) { const B = 128, bx = kar(1300, 830, e), by = kar(Y + 560, Y + 196, e) - 44 * bas + 5 * Math.sin(t * 2.2), KE = KARAKTER[K.el], y1 = 0.44 * B; isikli(ctx, c => { c.translate(bx, by); c.rotate(-0.5 - 0.04 * bas); c.lineJoin = 'round'; elCiz(c, KE, B * 1.34, [0, 0], 1, 'isaret', t, 0); c.strokeStyle = KONTUR; c.lineWidth = 6.5; const g = c.createLinearGradient(-0.6 * B, 0, 0.6 * B, 0), R0 = KE.ust.renk; g.addColorStop(0, hexKar(R0, '#ffffff', 0.18)); g.addColorStop(0.45, R0); g.addColorStop(1, hexKar(R0, '#3a2030', 0.28)); c.fillStyle = g; c.beginPath(); c.moveTo(-0.44 * B, y1); c.bezierCurveTo(-0.54 * B, 1.6 * B, -0.62 * B, 3 * B, -0.72 * B, 5.4 * B); c.lineTo(0.72 * B, 5.4 * B); c.bezierCurveTo(0.62 * B, 3 * B, 0.54 * B, 1.6 * B, 0.44 * B, y1); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-0.5 * B, y1 - 0.06 * B, B, 0.34 * B, 0.12 * B); c.fillStyle = hexKar(R0, '#ffffff', 0.28); c.fill(); c.stroke(); }, { sol: true, a: 0.3, b: 0.3, isik: hexKar(R[0], '#ffffff', 0.4), golge: '#3a1c4c' }); }
  for (const d of D) { const u = (t - d - 0.16) / 1.3; if (u <= 0 || u >= 1) continue; const r = rastgele(Math.round(d * 100)); for (let i = 0; i < 20; i++) { const an = -Math.PI * r(), m = (190 + 360 * r()) * Math.pow(u, 0.5), b = 11 + 19 * r(), c = [R[1], '#ffd05a', '#ffffff', R[0]][i % 4]; kapKalp(ctx, 540 + Math.cos(an) * m * 1.25, Y - 30 + Math.sin(an) * m * 0.76 + 230 * u * u, b, c, (1 - u) ** 0.7, Math.sin(i + u * 5) * 0.5); } }
  ctx.restore();
}

const kollar = (ctx, K, p, t) => { const B = p.R * (K.cocuk || 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(derece(p.egim || 0)); kolCiz(ctx, K, B, -1, p.elA, p.elTipA || 'acik', t, p.elAciA, p.esyaA); kolCiz(ctx, K, B, 1, p.elB, p.elTipB || 'acik', t, p.elAciB, p.esyaB); ctx.restore(); };
const huzur = (p, g = 0.9) => { p.goz = { tip: 'mutlu' }; p.kas = { yuk: 0.5, kiz: 0 }; p.agiz = { acik: 0, gulum: g * 0.72, genis: 0.25 }; };
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const elYeri = (p, h, c = 1) => { const a = derece(p.egim || 0), x = h[0] * p.R * c, y = h[1] * p.R * c; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
// yatağın başında bekleyen yakın: önce umutla bakar, sonra başını öne eğer (v)
function ayakta(g, K, x, z, R, t, faz, v, yon = -1) { golge(g, x, z + 4, R * 1.7, 0.4); const p = dur(x, z, R, t, faz, K.cocuk || 1); yuz(p, v > 0.6 ? 'kapali' : 'acik', [yon * 0.7, 0.6], 0.7 + 0.25 * v, 0, 0.1 - 0.3 * v); p.don = yon * 0.35; p.basEgim = yon * (4 + 6 * v); el(p, [-0.34, 1.9], [0.34, 1.9], 46, -46); nefes(p, t); insanCiz(g, K, p, t); return p; }

const BASLIK = { satir: [['Âlim ona dedi ki:', 80], ['BİR AY İÇİNDE', 112, 1], ['ÖLECEKSİN', 132, 1]], y: 190, son: 3.2 };
const KAP = { t0: 119.6, y: 236, satir: [['Yuvana huzur katan', 92], ['hikâyeler için', 98, 1]], ren: ['#ffb347', '#e0503a'], el: 'koca' };

// Anlatıcı görünmez; kişiler özgün çizgi film karakterleridir. Ağızlar anlatım sırasında kapalıdır; herkes yalnız kendi sözünde konuşur.
const GUN = { sol: true, a: 0.2, b: 0.12, isik: '#fff4d8', golge: '#5a3a5c' }, GEC = { sol: false, a: 0.2, b: 0.28, isik: '#ffdca8', golge: '#1c2450' }, AKS = { sol: false, a: 0.24, b: 0.16, isik: '#ffd9a0', golge: '#4a3060' };
const HAVA_G = (ctx, t) => { huzme(ctx, t, 0.4, 820, '#fff0c8'); havadaToz(ctx, t, 22, 0.55); }, HAVA_N = (ctx, t) => havadaToz(ctx, t, 20, 0.5, '#ffe0ac'), TOZ = (ctx, t) => havadaToz(ctx, t, 30, 0.7, '#fff0c0');
const ara = (A, B, k) => A.map((v, i) => kar(v, B[i], k));
const avucAc = (p, k = 0) => { p.elA = [-0.5, 1.15 + k]; p.elB = [0.5, 1.15 + k]; p.dirA = [-1.36, 1.92 + k * 0.5]; p.dirB = [1.36, 1.92 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };
const arkaDur = (g, K, x, z, R, t, f = 0, o = {}) => { golge(g, x, z + 4, R * 1.7 * (K.cocuk || 1), 0.32); return arkaKisi(g, K, Object.assign({ x, zemin: z, R, faz: 0, har: 0, egim: 0.4 * Math.sin(t * 0.8 + f), basEgim: 1.4 * Math.sin(t * 0.6 + f), elA: [-0.98, 2.95], elB: [0.98, 2.95] }, o), t); };
const duada = (g, K, x, z, R, t, f, gz = 'kapali', bak = [0, 0], gulum = 0.4, ek = 0) => { golge(g, x, z + 6, R * 1.66 * (K.cocuk || 1), 0.34); const p = cokmus(x, z, R, t, f, K.cocuk || 1); yuz(p, gz, bak, 0.5, 0, gulum); p.basEgim = ek + 1.5 * Math.sin(t * 0.9 + f); avucAc(p, 0.04 * Math.sin(t * 1.4 + f)); nefes(p, t, 1.4); return p; };
const nurYer = (ctx, x, y, w, a) => { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, w, '#fff0bc', a); ctx.restore(); };
const isikTane = (ctx, t, x, y, n, h, w, a, renk = '#ffe6a4') => { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const v = (t * 0.17 + i / n) % 1, X = x + w * Math.sin(i * 2.4) * (0.35 + 0.65 * v) + 18 * Math.sin(t * 1.3 + i), Y = y - h * v; parilti(ctx, X, Y, 9 + (i % 4) * 5, a * Math.sin(Math.PI * v), renk); } };
const kalpUcus = (ctx, t, x, y, n, a, w = 70, h = 230) => { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const v = (t * 0.3 + i / n) % 1; ctx.save(); ctx.globalAlpha = a * Math.sin(Math.PI * v); kalpCiz(ctx, x + w * Math.sin(i * 2.2 + t * 0.8) * v, y - h * v, 11 + 4 * (i % 3), ['#f27a92', '#ffb0a0', '#ffd08a'][i % 3]); ctx.restore(); } };
// iki nokta arasında akan ışık taneleri ve yapraklar (dua, söz, sevgi)
const isikAkis = (ctx, t, P0, P1, bom, n, a, yaprak = 0) => { if (a <= 0.01) return; const M = [(P0[0] + P1[0]) / 2, Math.min(P0[1], P1[1]) - bom], B = v => [kar(kar(P0[0], M[0], v), kar(M[0], P1[0], v), v), kar(kar(P0[1], M[1], v), kar(M[1], P1[1], v), v)]; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round'; for (const [w, q] of [[34, 0.1], [14, 0.2]]) { ctx.strokeStyle = `rgba(255,224,150,${q * a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P0); ctx.quadraticCurveTo(...M, ...P1); ctx.stroke(); } ctx.restore(); for (let i = 0; i < n; i++) { const v = (t * 0.32 + i / n) % 1, [X, Y] = B(v), s = a * Math.sin(Math.PI * v), dy = 16 * Math.sin(i * 2.1 + t * 2); if (yaprak && i % 2) { ctx.save(); ctx.globalAlpha *= s; tacYaprak(ctx, X, Y + dy, 17, t * 1.4 + i, Math.sin(t * 2 + i), i % 4 === 1 ? '#ffc2cc' : '#fff0b8'); ctx.restore(); } else parilti(ctx, X, Y + dy, 12 + (i % 3) * 5, s, '#ffe9a8'); } };
const kusSuru = (ctx, t, t0, y, n = 5) => { for (let i = 0; i < n; i++) kus(ctx, 120 + i * 180 + 34 * (t - t0), y - (i % 2) * 74 - 12 * (t - t0), 0.62, t, i * 1.2); };
const kisiG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.6, 0.34); const p = dur(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const bustG = (g, K, x, y, R, t, f, fn) => { const p = bust(x, y, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const oturG = (g, K, x, z, R, t, f, fn) => { golge(g, x, z + 4, R * 1.9, 0.34); const p = bagdas(x, z, R, t, f); yuz(p, 'acik', [0, 0], 0.6, 0, 0.4); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const kon = (p, t, L, gulum = 0.2) => { p.agiz = soz(t, L, { acik: 0, gulum }); };
const acEl = (p, k, d = 0) => { p.elA = ara([-0.95, 2.6], [-2.0, 1.5 + d], k); p.elB = ara([0.95, 2.6], [2.0, 1.5 + d], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-44 * k); p.elAciB = derece(44 * k); };
const bas2 = (p, k, t, u = 0) => { p.elA = ara([-0.95, 2.6], [-0.92, -1.72 + u], k); p.elB = ara([0.95, 2.6], [0.92, -1.72 + u], k); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(34 * k); p.elAciB = derece(-34 * k); };
const kalpEl = (p, k) => { p.elA = ara([-0.95, 2.6], [0.05, 1.25], k); p.elTipA = 'acik'; p.elAciA = derece(62 * k); };
const ARKA = K => Object.assign({}, K, { modern: false });
const KOC = KARAKTER.koca, KOA = ARKA(KOC), SLG = KARAKTER.solgun, HNM = KARAKTER.hanim, HNA = ARKA(HNM), ALM = ARKA(KARAKTER.alim), SYT = KARAKTER.dumanS;
// herkes yalnız kendi sözünde konuşur (âlimin yüzü görünmez, sözünde yalnız başı kıpırdar)
const S_K = [[10.3, 11.9], [11.98, 14.22], [14.4, 16.2], [18.24, 19.04], [19.1, 20.5], [29.2, 31.4], [31.46, 33.6], [44.42, 47.2], [65.12, 65.6], [65.84, 66.76], [66.8, 68.0], [78.14, 79.84], [84.98, 85.5], [85.9, 88.2], [106.28, 107.4]];
const S_E = [[23.3, 24.1], [24.2, 27.5], [75.0, 77.7], [82.0, 82.9], [83.2, 84.9], [89.2, 93.2], [93.35, 93.95], [94.2, 105.5], [109.8, 112.4]];
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: false, a: 0.24, b: 0.3, isik: '#ffe0c0', golge: '#2a2448' };
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const evB = (ctx, v, px, hx, hy, z) => bulB(ctx, 'ev' + v, g => koyEvDs(g, 0, K0, { v }), px, hx, hy, z);
const alB = (ctx, v, px, hx, hy, z) => bulB(ctx, 'al' + v, g => alimDs(g, 0, K0, { v }), px, hx, hy, z);
const tpB = (ctx, v, px, hx, hy, z, ren) => bulB(ctx, 'tp' + v + (ren ? 'c' : ''), g => tepeDs(g, 0, K0, { v, ren }), px, hx, hy, z);
const yoB = (ctx, v, px, hx, hy, z) => bulB(ctx, 'yo' + v, g => koyYoluDs(g, 0, K0, { v }), px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
// diz üstü oturan (edeple)
const dizG = (g, K, x, z, R, t, f, fn) => temel(g, K, cokmus(x, z, R, t, f), x, z, R * 1.5, t, f, p => { p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; fn && fn(p); });
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6, 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return kisiG(g, K, x, z - 6 * Math.abs(s) * hz / 5, R, t, f, p => { yuz(p, 'acik', [0, -0.05], 0.6, 0, 0.3); p.egim = 1.4 * s; p.elA = [-1.02, 2.5 + 0.16 * s]; p.elB = [1.02, 2.5 - 0.16 * s]; if (fn) fn(p, s); }); };
// arkadan görünen kişinin eli için hedef; âlimin söz sırasındaki baş kıpırtısı
const arkH = (x, z, R, X, Y) => [(X - x) / R, (Y - (z - 5.86 * R)) / R];
const basS = t => S_E.some(([a, b]) => t >= a && t <= b) ? 2.6 * Math.sin(t * 4.6) + 1.4 * Math.sin(t * 7.3) : 1.2 * Math.sin(t * 0.8);
// âlimin ensesi: ak saç ve sarığın omza inen ucu
const enseB = (g, x, zemin, R, eg, be, t) => { const s = 0.05 * Math.sin(t * 1.2); g.save(); g.translate(x, zemin - 5.86 * R); g.rotate(derece(eg)); g.save(); g.translate(0, -1.3 * R); g.rotate(derece(be)); g.beginPath(); g.moveTo(-0.9 * R, -0.16 * R); g.quadraticCurveTo(0, 0.1 * R, 0.9 * R, -0.16 * R); g.bezierCurveTo(0.92 * R, 0.42 * R, 0.62 * R, 0.84 * R, 0, 0.88 * R); g.bezierCurveTo(-0.62 * R, 0.84 * R, -0.92 * R, 0.42 * R, -0.9 * R, -0.16 * R); g.closePath(); g.fillStyle = gradD(g, -0.2 * R, 0.9 * R, [[0, '#c9c2b6'], [0.5, '#f1ece2'], [1, '#d5cdbf']]); g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(150,140,126,0.55)'; g.lineWidth = 0.03 * R; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(i * 0.13 * R, -0.2 * R); g.quadraticCurveTo(i * 0.125 * R, 0.4 * R, i * 0.09 * R, 0.92 * R); g.stroke(); } g.restore(); g.restore();
  g.beginPath(); g.moveTo(-0.26 * R, -1.32 * R); g.bezierCurveTo(-0.3 * R, -0.6 * R, -0.34 * R, 0.4 * R, (-0.3 + s) * R, 1.5 * R); g.quadraticCurveTo((0.02 + s) * R, 1.62 * R, (0.32 + s) * R, 1.5 * R); g.bezierCurveTo(0.34 * R, 0.4 * R, 0.3 * R, -0.6 * R, 0.24 * R, -1.32 * R); g.closePath(); const q = g.createLinearGradient(-0.34 * R, 0, 0.34 * R, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.5, '#f4eedf'); q.addColorStop(1, '#cfc4ac'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(140,124,100,0.55)'; g.lineWidth = 0.03 * R; g.stroke(); for (const d of [-0.12, 0.08]) { g.beginPath(); g.moveTo(d * R, -1.2 * R); g.quadraticCurveTo((d - 0.03) * R, 0.2 * R, (d + s) * R, 1.52 * R); g.stroke(); } g.restore(); };
const alimEl = (g, x, zemin, R, a, t) => { for (const [h, T, A, y] of [[a.elA, a.elTipA, a.elAciA, -1], [a.elB, a.elTipB, a.elAciB, 1]]) if (T && h) { const e = derece(a.egim || 0), u = h[0] * R, v = h[1] * R; elCiz(g, KARAKTER.alim, R, [x + u * Math.cos(e) - v * Math.sin(e), zemin - 5.86 * R + u * Math.sin(e) + v * Math.cos(e)], y, T, t, A || 0); } };
const alimO = (g, x, z, R, t, o = {}) => { const a = Object.assign({ basEgim: basS(t), egim: 0.6 * Math.sin(t * 0.7) }, o); arkaOtur(g, ALM, x, z, R, t, a); enseB(g, x, z + 2.45 * R, R, a.egim, a.basEgim, t); alimEl(g, x, z + 2.45 * R, R, a, t); };
const alimD = (g, x, z, R, t, f, o = {}) => { const a = Object.assign({ basEgim: 1.4 * Math.sin(t * 0.6 + f), egim: 0.4 * Math.sin(t * 0.8 + f) }, o); arkaDur(g, ALM, x, z, R, t, f, a); enseB(g, x, z, R, a.egim, a.basEgim, t); alimEl(g, x, z, R, a, t); };
const duaG = (g, K, x, z, R, t, f) => { const p = duada(g, K, x, z, R, t, f); insanCiz(g, K, p, t); return p; };
const seccG = (g, x, z, s = 1) => { golge(g, x, z - 30 * s, 250 * s, 0.24); seccade(g, x, z - 120 * s, z + 60 * s, 170 * s, 250 * s); };
const nurSutun = (ctx, x, z, w, a, t) => { if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(40px)'; ctx.fillStyle = gradD(ctx, -260, z, [[0, `rgba(255,244,206,${0.62 * a})`], [0.6, `rgba(255,232,176,${0.46 * a})`], [1, `rgba(255,224,150,${0.1 * a})`]]); ctx.beginPath(); ctx.moveTo(x - w * 0.36, -260); ctx.lineTo(x + w * 0.36, -260); ctx.lineTo(x + w * 0.62, z); ctx.lineTo(x - w * 0.62, z); ctx.closePath(); ctx.fill(); ctx.filter = 'none'; hale(ctx, x, z - 10, w * 0.9, '#ffe9b0', 0.4 * a); ctx.restore(); isikTane(ctx, t, x, z - 60, 14, z - 300, w * 0.5, 0.8 * a); };
const kubN = (ctx, x, z, r, h, a, t) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'screen'; const yol = () => { ctx.beginPath(); ctx.ellipse(x, z, r, h, 0, Math.PI, 0); ctx.ellipse(x, z, r, r * 0.16, 0, 0, Math.PI); ctx.closePath(); }, q = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 1); q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(0.72, 'rgba(255,230,160,0.05)'); q.addColorStop(1, 'rgba(255,224,140,0.42)'); ctx.save(); yol(); ctx.clip(); ctx.translate(x, z); ctx.scale(r, h); ctx.fillStyle = q; ctx.fillRect(-1.2, -1.2, 2.4, 2.4); ctx.restore(); ctx.lineCap = 'round'; for (const [w, c] of [[26, 'rgba(255,214,120,0.2)'], [11, 'rgba(255,232,170,0.45)'], [3.6, 'rgba(255,252,236,0.95)']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, z, r, h, 0, Math.PI, 0); ctx.stroke(); ctx.lineWidth = w * 0.6; ctx.beginPath(); ctx.ellipse(x, z, r, r * 0.16, 0, 0, 7); ctx.stroke(); } const g = -1.9 + 0.5 * Math.sin(t * 1.1); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 16; ctx.filter = 'blur(5px)'; ctx.beginPath(); ctx.ellipse(x, z, r * 0.9, h * 0.92, 0, Math.PI + 0.35 + 0.1 * g, Math.PI + 0.95 + 0.1 * g); ctx.stroke(); ctx.restore(); };

// ağzı sağa bakan ibrik; el (X, Y) kulpunda; su ince ince akar
const ibrikSu = (g, X, Y, s, a, t) => { const x = X + 104 * s, y = Y + 40 * s; g.save(); g.translate(x, y); g.scale(-1, 1); const [u, v] = ibrikCiz(g, 0, 0, s, -a); g.restore(); const px = x - u, py = y + v; g.save(); g.lineCap = 'round'; for (const [q, w, c] of [[0, 7, 'rgba(190,226,246,0.75)'], [3, 3, 'rgba(255,255,255,0.9)']]) { g.strokeStyle = c; g.lineWidth = w * s * 1.6; g.beginPath(); g.moveTo(px + q, py); g.quadraticCurveTo(px + 44, py + 20, px + 58 + 3 * Math.sin(t * 9), py + 250); g.stroke(); } for (let i = 0; i < 6; i++) { const e = (t * 1.8 + i / 6) % 1; g.fillStyle = `rgba(214,238,250,${0.9 * (1 - e)})`; g.beginPath(); g.arc(px + 58 + (i - 2.5) * 16 * e, py + 250 - 46 * e + 60 * e * e, 4.5 * s * 1.6, 0, 7); g.fill(); } g.restore(); };

const CEKIMLER = [
  // 1. avluda karı koca karşılıklı çekişir
  plan(0, 2.1, (u, t) => kamYol(t, [[-0.3, 540, 1130, 1.0, -0.012], [2.5, 540, 1070, 1.13, 0.01]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); const s = Math.sin(t * 7), c = Math.sin(t * 6 + 1); isikli(ctx, g => { kisiG(g, KOC, 270, 1620, 112, t, 0.4, p => { p.don = 1; yuz(p, 'yari', [0.8, 0], -0.2, 0.9, -0.5); p.basEgim = 3 * s; p.egim = 2 + s; p.elA = [-1.2, 1.0 + 0.1 * s]; p.elB = [1.15, 0.7 - 0.14 * s]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-30); p.elAciB = derece(24); }); kisiG(g, HNM, 810, 1610, 106, t, 1.4, p => { p.don = -1; yuz(p, 'yari', [-0.8, 0], -0.2, 0.9, -0.5); p.basEgim = 3 * c; p.egim = -2 - c; p.elA = [-1.1, 0.5 + 0.12 * c]; p.elTipA = 'isaret'; p.elAciA = derece(-36 + 8 * c); p.elB = [0.85, 1.9]; }); }, IG.gun); karalamaT(ctx, 462, 838, 0.44, t, gc(t, 0.1, 0.5)); karalamaT(ctx, 628, 770, 0.46, t + 1, gc(t, 0.5, 0.9)); yakinToz(ctx, t, k, '#fff0c0', 0.24, 12);
  }, { renk: 'gun' }),
  // 2. bunalır: sözler başının çevresinde döner
  plan(2.1, 3.78, (u, t) => kamYol(t, [[1.7, 540, 1010, 1.02], [4.1, 540, 960, 1.2, 0.015]]), (ctx, t, u, k) => {
    evB(ctx, 'gun', 14, 560, 960, 1.3); kararti(ctx, 0.3, '40,20,40'); const D = i => { const a = t * 1.1 + i * 1.257; return [540 + 400 * Math.cos(a), 830 + 150 * Math.sin(a), Math.sin(a), i]; }, L = [0, 1, 2, 3, 4].map(D); for (const [x, y, z, i] of L) if (z < 0) karalamaT(ctx, x, y, 0.42 + 0.1 * z, t + i, 0.8); isikli(ctx, g => { bustG(g, KOC, 540, 960, 184, t, 0.4, p => { yuz(p, 'kapali', [0, 0], 0.9, -0.8, -0.6); p.basEgim = 5 * Math.sin(t * 2.6); p.elA = [-0.9, -0.42]; p.elB = [0.9, -0.42]; p.elTipA = p.elTipB = 'acik'; p.elAciA = 0.25; p.elAciB = -0.25; }); }, IG.gun); for (const [x, y, z, i] of L) if (z >= 0) karalamaT(ctx, x, y + 60, 0.5 + 0.14 * z, t + i, 0.95);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.6 } }),
  // 3. sırt sırta: aralarına yarık girer
  plan(3.78, 5.18, (u, t) => kamYol(t, [[3.3, 540, 1090, 1.16], [5.6, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); catlakB(ctx, 540, 1440, 2100, gc(t, 3.9, 4.8)); isikli(ctx, g => { kisiG(g, HNM, 270, 1640, 110, t, 1.4, p => { p.don = -1; yuz(p, 'yari', [-0.8, 0.5], 0.9, -0.9, -0.5); p.basEgim = -5; p.elA = [0.1, 1.55]; p.elB = [-0.1, 1.7]; }); kisiG(g, KOC, 810, 1650, 116, t, 0.4, p => { p.don = 1; yuz(p, 'yari', [0.8, 0.5], 0.8, -0.7, -0.5); p.basEgim = 5; p.elA = [-0.95, 2.5]; p.elB = [0.95, 2.5]; }); }, IGA); guzYel(ctx, t, 16, 0.7); yakinToz(ctx, t, k, '#ffb870', 0.3, 12);
  }, { renk: 'altin', gec: { tip: 'golgeli', w: 1000, renk: '#2a1a1e', s: 0.9 } }),
  // 4. şafakta yola düşer
  plan(5.18, 7.1, KM(540, 1000, 1.06, 960, { zoom: 0.12, dy: -20 }), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'safak' }); sisKat(ctx, t, 1160, 220, 0.6, '#fff0e4', 18); isikli(ctx, g => { const a = aralik(t, 4.7, 7.5); yuruS(g, KOA, 540, kar(1770, 1500, a), kar(134, 92, a), t * 1.3, 0.2); }, IG.soguk); kusSuru(ctx, t, 4.8, 460, 5); yakinToz(ctx, t, k, '#fff0d8', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'serit', s: 0.95 } }),
  // 5. âlimin bahçesi: gülleri sulayan ak sarıklı zat, arkadan
  plan(7.1, 9.08, (u, t) => kamYol(t, [[6.6, 480, 1060, 1.02, -0.01], [9.5, 420, 1090, 1.2, 0.005]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 300, 300, 1300, 0.55, t, '#fff0c8'); isikHale(ctx, 330, 1190, 380, 0.5, '#fff2c8'); for (const [x, y, s, n] of [[130, 1610, 0.62, 0], [520, 1620, 0.6, 1]]) gulCaliB(ctx, x, y, s, n, 1, t); isikli(ctx, g => { alimD(g, 330, 1620, 104, t, 0.4, { basEgim: 5 + Math.sin(t), elB: [1.05, 1.5] }); }, IG.nur); { const X = 330 + 1.05 * 104, Y = 1620 - 4.36 * 104; ibrikSu(ctx, X, Y, 0.5, 0.5, t); isikli(ctx, g => elCiz(g, KARAKTER.alim, 104, [X, Y], 1, 'yumruk', t, 0), IG.nur); }
    isikli(ctx, g => { const a = gc(t, 7.0, 8.9); yuruS(g, KOA, 820, kar(1900, 1800, a), 146, a < 1 ? t * 1.2 : 0, 0.3, { har: 0.45 * (1 - gc(t, 8.5, 8.9)) }); }, IG.altin); tacYaprakDus(ctx, t, 14); yakinToz(ctx, t, k, '#fff4d8', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'kuslar', s: 1.05 } }),
  // 6. huzurda: diz çöker, hâlini anlatır
  plan(9.08, 11.94, (u, t) => kamYol(t, [[8.6, 540, 1080, 1.0], [10.3, 580, 1070, 1.12], [12.4, 600, 1060, 1.18]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'gun' }); const b = gc(t, 8.8, 9.5) * (1 - gc(t, 9.7, 10.25)); isikli(ctx, g => dizG(g, KOC, 740, 1650, 122, t, 0.4, p => { p.don = -0.5; yuz(p, b > 0.5 ? 'kapali' : 'acik', [-0.5, 0.1], 0.8, -0.5, -0.1); kon(p, t, S_K, -0.1); p.egim = -9 * b; p.basEgim = 9 * b + 1.4 * Math.sin(t * 2); const q = gc(t, 10.9, 11.3); p.elA = ara([-0.12, 1.5], [-0.9, 1.35], q); p.elB = ara([0.14, 1.62], [0.95, 1.4], q); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(kar(62, -24, q)); p.elAciB = derece(kar(-62, 24, q)); }), IG.gun); isikHale(ctx, 230, 1120, 420, 0.3, '#fff2c8'); isikli(ctx, g => alimO(g, 230, 1860, 164, t), IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'iceri', p: [820, 1100], g: 1.0, s: 0.95 } }),
  // 7. "Bir hafta içinde hanımı boşamak istiyorum"
  plan(11.94, 14.34, (u, t) => kamYol(t, [[11.5, 520, 990, 1.0], [14.8, 480, 960, 1.14, -0.012]]), (ctx, t, u, k) => {
    alB(ctx, 'gun', 13, 640, 980, 1.35); isikli(ctx, g => { bustG(g, KOC, 400, 1050, 168, t, 0.4, p => { p.don = 0.5; yuz(p, 'acik', t < 12.9 ? [0.6, -0.3] : [0.2, 0.2], 0.8, -0.4, -0.2); kon(p, t, S_K, -0.2); p.basEgim = 3 * Math.sin(t * 2.2); p.elA = [-0.7, 1.6]; p.elB = [0.95, 1.25 + 0.06 * Math.sin(t * 4)]; p.elTipB = 'acik'; p.elAciB = derece(24); }); }, IG.gun); dusBalon(ctx, 790, 610, 220, 190, 560, 880, gc(t, 12.2, 12.65) * (1 - gc(t, 14.1, 14.4)), g => { kisiG(g, HNM, -40, 330, 74, t, 1.4, p => { p.don = 0.6; yuz(p, 'yari', [0.7, 0], -0.1, 0.9, -0.5); p.elB = [1.1, 0.6 + 0.1 * Math.sin(t * 6)]; p.elTipB = 'isaret'; p.elAciB = derece(30); }); karalamaT(g, 118, -84, 0.4, t, 1); });
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 8. sabır: ağır yükle ışığa doğru tırmanış
  plan(14.34, 16.3, (u, t) => kamYol(t, [[13.9, 560, 1120, 1.12, 0.02], [16.8, 600, 1000, 1.02, 0]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 820, 1500, 0.9, t, '#fff0c0'); isikHale(ctx, 540, 900, 460, 0.75, '#fff2cc'); isikli(ctx, g => { const a = aralik(t, 13.9, 16.8), z = kar(1760, 1610, a), R = kar(128, 110, a), s = Math.sin(t * 3.4); yuruS(g, KOA, 540, z, R, t * 0.9, 0.2, { elA: [-1.05, 0.7], elB: [1.05, 0.7], basEgim: 4 }); yukB(g, 540 + 4 * s, z - 4.5 * R + 5 * s, R / 100); }, { sol: false, a: 0.34, b: 0.4, isik: '#fff0c0', golge: '#3a2a4c' }); yakinToz(ctx, t, k, '#fff0c8', 0.5, 20);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 760], s: 0.95 } }),
  // 9. hayat zehir olur: tastaki şerbet bulanır
  plan(16.3, 18.2, (u, t) => kamYol(t, [[15.8, 540, 1010, 1.06, 0.015], [18.7, 540, 1040, 1.24, -0.015]]), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 18, 640, 1000, 1.4); { const g = onbellek('masaB', 1800, 1000, q => { ahsapDs(q, 0, 0, 1800, 1000, '#8a5a38', 0, rastgele(4)); q.fillStyle = gradD(q, 0, 700, [[0, 'rgba(255,190,110,0.35)'], [1, 'rgba(30,10,30,0.5)']]); q.fillRect(0, 0, 1800, 1000); }); ctx.drawImage(g, -360, 1140); ctx.fillStyle = 'rgba(255,226,170,0.6)'; ctx.fillRect(-360, 1138, 1800, 5); } const u1 = gc(t, 16.9, 18.3), d = aralik(t, 16.35, 16.92); tasZehirB(ctx, 540, 1130, 330, u1, t); if (d > 0 && d < 1) { ctx.fillStyle = '#2a1238'; ctx.beginPath(); ctx.ellipse(540, 420 + 710 * d * d, 17, 27, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(220,180,255,0.7)'; ctx.beginPath(); ctx.ellipse(534, 412 + 710 * d * d, 4, 8, 0, 0, 7); ctx.fill(); } dumanI(ctx, t, 540, 1080, 420, 620, 12, 0.6 * gc(t, 17.2, 18.2), '#3a1c4c', 6); yakinToz(ctx, t, k, '#ffb870', 0.3, 12);
  }, { renk: 'altin', gec: { tip: 'damla', p: [540, 900], h: [540, 1150], s: 1.0 } }),
  // 10. "Tahammül edemiyorum. Boşamak istiyorum, ne dersiniz?"
  plan(18.2, 20.64, (u, t) => kamYol(t, [[17.8, 600, 1040, 1.04], [19.1, 600, 1000, 1.16], [21.0, 600, 980, 1.22]]), (ctx, t, u, k) => {
    alB(ctx, 'gun', 7, 620, 1010, 1.2); isikli(ctx, g => { bustG(g, KOC, 650, 1000, 168, t, 0.4, p => { const q = gc(t, 19.0, 19.35), s = 0.05 * Math.sin(t * 6); p.don = -0.5; yuz(p, 'acik', [-0.55, 0], 0.95, -0.9, -0.4); kon(p, t, S_K, -0.4); p.basEgim = 4 * Math.sin(t * 2.5); p.elA = ara([-0.3, 1.2], [-1.05, 1.0 + s], q); p.elB = ara([0.4, 1.3], [1.0, 1.05 - s], q); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(kar(40, -28, q)); p.elAciB = derece(kar(-40, 28, q)); }); }, IG.gun); isikli(ctx, g => alimO(g, 60, 2160, 236, t), IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.26, 12);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 11. âlim hayret eder: rüzgâr durur gibi olur, kuşlar havalanır
  plan(20.64, 23.24, (u, t) => kamYol(t, [[20.2, 540, 1130, 1.24], [23.7, 540, 1060, 1.04]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'gun' }); isikHale(ctx, 540, 1090, 560, 0.42, '#fff2c8'); isikli(ctx, g => dizG(g, KOC, 540, 1560, 74, t, 0.4, p => { yuz(p, 'acik', [0, -0.5], 0.9, -0.5, -0.2); }), IG.gun); const q = gc(t, 22.3, 23.0); isikli(ctx, g => alimO(g, 540, 1890, 158, t, { elB: ara([0.98, 2.6], [1.7, 0.2], q), elTipB: 'acik', elAciB: derece(20), basEgim: -4 * gc(t, 21.2, 21.8) + 3 * Math.sin((t - 20.6) * 2.4) * gc(t, 21.8, 22.2) }), IG.nur); kusSuru(ctx, t, 20.9, 640, 9); yaprakDusT(ctx, t, 16); yakinToz(ctx, t, k, '#fff4d8', 0.34, 16);
  }, { renk: 'gun', gec: { tip: 'golgeli', w: 1100, ters: 1, renk: '#2c3a2a', s: 0.95 } }),
  // 12. "Şaşılacak şey!": havaya kalkan el, tespih
  plan(23.24, 24.18, (u, t) => kamYol(t, [[22.9, 540, 1000, 1.02], [24.6, 540, 940, 1.14]]), (ctx, t, u, k) => {
    alB(ctx, 'gun', 15, 500, 900, 1.5); isinlar(ctx, 540, 700, 1000, 0.6, t, '#fff0c8'); isikli(ctx, g => { const e = gc(t, 22.9, 23.5), y = 1150 - 170 * e; kolMakro(g, KARAKTER.alim, 540, y, 0.06 * Math.sin(t * 3), 430, 'acik', 1, t); tesbihT(g, 470, y + 30, 0.95, t, t); }, IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.4, 16);
  }, { renk: 'nur', gec: { tip: 'akis', yon: [0, -1], renk: '#5a7a52', s: 0.75 } }),
  // 13. bir ay: göğün üstünde ay doğar, dolar, tükenir
  plan(24.18, 27.58, (u, t) => kamYol(t, [[23.8, 540, 980, 1.04], [27.0, 540, 940, 1.0], [28.1, 540, 1080, 1.2]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'gece' }); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 - 1.16 * i / 8), x = 540 - 440 * Math.cos(a) * -1, y = 900 - 420 * Math.sin(a), q = gc(t, 24.3 + i * 0.27, 24.7 + i * 0.27); ayB(ctx, x, y, 50 + 34 * Math.sin(Math.PI * i / 8), 0.06 + 0.88 * i / 8, q * (1 - 0.75 * gc(t, 26.75, 27.4) * (i < 8 ? 1 : 0.6))); } isikli(ctx, g => arkaDur(g, KOA, 540, 1640, 104, t, 0.4, { basEgim: 0, elA: [-0.98, 2.95], elB: [0.98, 2.95] }), IGG); kararti(ctx, 0.42 * gc(t, 26.7, 27.5), '4,4,20'); yakinToz(ctx, t, k, '#b8c8ff', 0.36, 16);
  }, { renk: 'gece', gec: { tip: 'murekkep', s: 1.05 } }),
  // 14. beti benzi atar
  plan(27.58, 29.16, (u, t) => kamYol(t, [[27.1, 540, 1000, 1.0], [29.6, 540, 930, 1.34]]), (ctx, t, u, k) => {
    alB(ctx, 'gun', 14, 560, 960, 1.6); const a = gc(t, 27.75, 28.5), poz = p => { yuz(p, a > 0.3 ? 'genis' : 'acik', [0, -0.05], 1, -1, -0.5); p.basEgim = 0.8 * Math.sin(t * 22) * a; p.elA = [-0.95, 2.4]; p.elB = [0.4, 0.62]; p.elTipB = 'acik'; p.elAciB = derece(-50); }; kararti(ctx, 0.4 * a, '20,24,44'); isikli(ctx, g => bustG(g, KOC, 540, 960, 190, t, 0.4, poz), IG.soguk); if (a > 0) gorun(ctx, a, c => { isikli(c, g => { const p = bustG(g, SLG, 540, 960, 190, t, 0.4, poz); terB(g, SLG, p, t, a); }, IG.soguk); });
  }, { renk: 'soguk', gec: { tip: 'daire', p: [540, 860], r0: 60, s: 0.85 } }),
  // 15. dönüş yolunda düşünür: "Böyle büyük bir âlim bunu söylediyse…"
  plan(29.16, 31.46, (u, t) => kamYol(t, [[28.7, 540, 1080, 1.0], [31.9, 540, 1010, 1.18]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const a = aralik(t, 28.7, 31.9); yurOn(g, KOC, 540, kar(1610, 1700, a), kar(112, 132, a), t, 0.4, 3.6, p => { yuz(p, 'acik', [0.3 * Math.sin(t * 1.3), 0.35], 0.9, -0.6, -0.2); kon(p, t, S_K, -0.2); p.elA = [-0.5, 1.9]; p.elB = [0.34, 0.62]; p.elTipB = 'yumruk'; p.basEgim = 4 + 1.5 * Math.sin(t * 1.7); }); }, IGA); yakinToz(ctx, t, k, '#ffc878', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'toz', renk: '#d8b088', s: 0.95 } }),
  // 16. "…bir bildiği var demek ki": gönlüne bir ışık düşer
  plan(31.46, 33.92, (u, t) => kamYol(t, [[31.0, 540, 980, 1.02, 0.012], [34.4, 540, 960, 1.2, -0.012]]), (ctx, t, u, k) => {
    yoB(ctx, 'aksam', 14, 540, 960, 1.4); isikli(ctx, g => { bustG(g, KOC, 540, 990, 178, t, 0.4, p => { yuz(p, 'acik', t < 32.4 ? [0.4, -0.6] : [0, 0.1], 0.9, -0.3, 0.05); kon(p, t, S_K, 0.05); p.basEgim = 3 * Math.sin(t * 1.8); p.elA = [-0.9, 2.3]; p.elB = ara([0.95, 2.3], [0.1, 1.16], gc(t, 32.3, 32.8)); p.elTipB = 'acik'; p.elAciB = derece(-66); }); }, IGA); gonulI(ctx, 540, 1250, 60, 0.85 * gc(t, 32.4, 33.2), t); yakinToz(ctx, t, k, '#ffd08a', 0.38, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 17. hemen evine döner
  plan(33.92, 35.62, (u, t) => kamYol(t, [[33.5, 540, 1090, 1.0], [36.0, 540, 1130, 1.3]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const a = aralik(t, 33.5, 35.9), z = kar(1860, 1480, a), R = kar(142, 92, a); arkaKisi(g, KOA, { x: 540 + 6 * Math.sin(t * 5), zemin: z - 14 * Math.abs(Math.sin(t * 5.4)), R, faz: t * 5.4, har: 0.8, egim: 2 * Math.sin(t * 5.4), basEgim: 0, elA: [-1.1, 2.0 + 0.4 * Math.sin(t * 5.4)], elB: [1.1, 2.0 - 0.4 * Math.sin(t * 5.4)] }, t); }, IGA); yakinToz(ctx, t, k, '#ffc878', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [0, -1], renk: '#6a3c38', s: 0.85 } }),
  // 18. avluda, yıldızların altında tövbe
  plan(35.62, 37.74, (u, t) => kamYol(t, [[35.2, 540, 1120, 1.18], [38.2, 540, 1040, 1.02]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gece' }); nurSutun(ctx, 540, 1690, 280, gc(t, 35.8, 37.0), t); isikli(ctx, g => { seccG(g, 540, 1690, 1.15); duaG(g, KOC, 540, 1680, 124, t, 0.4); }, IG.nur); yakinToz(ctx, t, k, '#ffe6b0', 0.44, 20);
  }, { renk: 'gece', gec: { tip: 'isik', p: [540, 900], s: 1.0 } }),
  // 19. karısı kapıya çıkar, onu öyle görünce şaşırır
  plan(37.74, 40.14, (u, t) => kamYol(t, [[37.3, 480, 1130, 1.04], [39.0, 520, 1110, 1.12], [40.6, 560, 1090, 1.34]]), (ctx, t, u, k) => {
    const ac = 0.9 * gc(t, 37.8, 38.2), y = gc(t, 38.1, 39.0), ha = (g, z, R) => kisiG(g, HNM, 560, z, R, t, 1.4, p => { const s = gc(t, 39.1, 39.4); yuz(p, s > 0.4 ? 'genis' : 'acik', [-0.7, 0.3], kar(0.6, 1, s), kar(0, 0.4, s), kar(0.1, -0.5, s)); p.don = -0.6; p.elA = ara([-0.9, 2.4], [-0.95, 0.9], s); p.elB = ara([0.9, 2.4], [0.95, 0.9], s); p.elTipA = p.elTipB = s > 0.4 ? 'acik' : 'yumruk'; p.elAciA = derece(-14); p.elAciB = derece(14); }); koyEvDs(ctx, t, k, { v: 'gun', ac, ic: c => { if (y < 0.45) isikli(c, g => ha(g, 1340, 62), IG.gun); } });
    isikli(ctx, g => { if (y >= 0.45) ha(g, kar(1340, 1500, (y - 0.45) / 0.55), kar(66, 90, (y - 0.45) / 0.55)); seccG(g, 240, 1720, 0.95); dizG(g, KOC, 240, 1710, 116, t, 0.4, p => { yuz(p, 'kapali', [0, 0.4], 0.8, -0.3, 0.1); p.basEgim = 6 + 1.5 * Math.sin(t * 1.4); p.elA = [-0.3, 1.7]; p.elB = [0.3, 1.72]; }); }, IG.gun); yakinToz(ctx, t, k, '#fff0c0', 0.24, 12);
  }, { renk: 'gun', gec: { tip: 'sutun', s: 1.0 } }),
  // 20. bir anda kavgaya başlar
  plan(40.14, 42.06, (u, t) => { const q = kamYol(t, [[39.7, 520, 1000, 1.02], [42.5, 480, 970, 1.18]]); q.don = 0.008 * Math.sin(t * 11) * (1 - gc(t, 41.4, 42)); return q; }, (ctx, t, u, k) => {
    evB(ctx, 'gun', 12, 600, 980, 1.4); kararti(ctx, 0.22, '70,20,30'); const s = Math.sin(t * 7.5); isikli(ctx, g => { bustG(g, HNM, 400, 1060, 172, t, 1.4, p => { p.don = 0.5; yuz(p, 'yari', [0.7, 0], -0.3, 1, -0.7); p.basEgim = 5 * s; p.egim = 1.5 * s; p.elB = [1.05, 0.55 + 0.16 * s]; p.elTipB = 'isaret'; p.elAciB = derece(20 - 10 * s); p.elA = [-1.0, 1.7]; }); }, IG.kor); karalamaT(ctx, 810, 640, 1.05, t, gc(t, 40.3, 40.65)); karalamaT(ctx, 860, 1000, 0.62, t + 1, gc(t, 41.0, 41.3)); karalamaT(ctx, 560, 500, 0.5, t + 2, gc(t, 41.35, 41.6)); yaprakDusT(ctx, t * 1.4, 14);
  }, { renk: 'kor', gec: { tip: 'iceri', p: [560, 1000], g: 1.4, s: 0.7 } }),
  // 21. ne kadar uğraşsa da sözleri ona değmez: ışıktan kubbede erir
  plan(42.06, 44.4, (u, t) => kamYol(t, [[41.6, 560, 1100, 1.1], [44.9, 520, 1080, 1.02]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); const s = Math.sin(t * 6.6); isikli(ctx, g => { kisiG(g, HNM, 890, 1560, 104, t, 1.4, p => { p.don = -1; yuz(p, 'yari', [-0.8, 0.2], -0.1, 0.9, -0.5); p.basEgim = 4 * s; p.elA = [-1.1, 0.9 + 0.16 * s]; p.elB = [1.0, 1.0 - 0.16 * s]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-20); p.elAciB = derece(24); }); seccG(g, 360, 1720, 1.0); dizG(g, KOC, 360, 1710, 118, t, 0.4, p => { yuz(p, 'kapali', [0, 0.2], 0.6, 0, 0.45); p.elA = [-0.3, 1.7]; p.elB = [0.3, 1.72]; }); }, IG.gun); kubN(ctx, 360, 1716, 330, 900, 0.95 * gc(t, 41.9, 42.6), t);
    for (let i = 0; i < 4; i++) { const v = (t - 42.0 - i * 0.62) / 1.25; if (v <= 0 || v >= 1) continue; const X = kar(735, 660, yumusak(v)), Y = 1110 - 200 * v - 70 * (i % 2); karalamaT(ctx, X, Y, 0.42 * (1 - 0.4 * v), t + i, gc(v, 0, 0.2) * (1 - gc(v, 0.6, 0.95))); if (v > 0.62) isikHale(ctx, X - 20, Y, 190, 0.8 * Math.sin(Math.PI * aralik(v, 0.62, 1)), '#ffe9a8'); } yakinToz(ctx, t, k, '#fff0c0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'disari', p: [540, 1000], g: 0.9, s: 0.85 } }),
  // 22. "Ya hanım, üç günlük dünya, boş ver"
  plan(44.4, 47.42, (u, t) => kamYol(t, [[44.0, 540, 1000, 1.02], [47.9, 520, 960, 1.18]]), (ctx, t, u, k) => {
    evB(ctx, 'gun', 10, 460, 980, 1.3); tacYaprakDus(ctx, t, 14); isikli(ctx, g => { bustG(g, KOC, 520, 1000, 178, t, 0.4, p => { p.don = 0.4; yuz(p, 'acik', [0.5, 0], 0.8, -0.1, 0.5); kon(p, t, S_K, 0.5); p.basEgim = 4 * Math.sin(t * 1.9); const q = gc(t, 44.7, 45.1), w = 0.1 * Math.sin(t * 4) * gc(t, 45.4, 45.7); p.elA = [-0.6, 1.7]; p.elB = ara([0.6, 1.7], [1.22, 0.85 + w], q); p.elTipB = 'acik'; p.elAciB = derece(26 * q); }); }, IG.altin); huzme(ctx, t, 0.35, 900); yakinToz(ctx, t, k, '#fff0c0', 0.34, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 23. ağlar
  plan(47.42, 48.66, KM(540, 960, 1.04, 960, { zoom: 0.12, don: 0.01 }), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 14, 520, 980, 1.4); isikli(ctx, g => { const p = bustG(g, KOC, 540, 980, 184, t, 0.4, p => { yuz(p, 'kapali', [0, 0], 0.95, -0.9, -0.1); p.basEgim = 7 + Math.sin(t * 2); p.elA = [-0.2, 1.5]; p.elB = [0.16, 1.4]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(60); p.elAciB = derece(-60); }); gozYasi(g, KOC, p, -1, (t * 0.55 + 0.2) % 1); gozYasi(g, KOC, p, 1, (t * 0.55 + 0.65) % 1); }, IGA); yakinToz(ctx, t, k, '#ffc878', 0.4, 16);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [1, 0], renk: '#8a5a4a', s: 0.75 } }),
  // 24. zikir çeker: elinde ağır ağır dönen tespih
  plan(48.66, 49.68, KM(540, 960, 1.04, 960, { zoom: 0.12, don: -0.01 }), (ctx, t, u, k) => {
    tpB(ctx, 'safak', 16, 700, 960, 1.5); isikHale(ctx, 540, 860, 520, 0.4, '#ffe9b8'); isikli(ctx, g => { kolMakro(g, KOC, 560, 800, 0.08, 420, 'yumruk', 1, t); tesbihT(g, 500, 850, 1.35, t * 2.2, t); }, IG.altin); yakinToz(ctx, t, k, '#fff0c8', 0.44, 18);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [1, 0], renk: '#a88a70', s: 0.75 } }),
  // 25. namaz kılar: gün doğarken kıyamda, arkadan
  plan(49.68, 50.48, KM(540, 1020, 1.04, 960, { zoom: 0.12 }), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', agac: 0 }); isinlar(ctx, 540, 860, 1200, 0.6, t, '#fff0c8'); isikli(ctx, g => { seccG(g, 540, 1660, 1.0); arkaDur(g, KOA, 540, 1640, 112, t, 0.4, { basEgim: 0, egim: 0, elA: [-0.62, 1.5], elB: [0.62, 1.5] }); }, IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.4, 16);
  }, { renk: 'nur', gec: { tip: 'akis', yon: [1, 0], renk: '#b8a08a', s: 0.75 } }),
  // 26. tövbe eder: gece, açılmış eller
  plan(50.48, 51.28, KM(540, 1040, 1.1, 960, { zoom: 0.12 }), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); nurSutun(ctx, 540, 1690, 240, 0.8, t); isikli(ctx, g => { seccG(g, 540, 1690, 1.1); duaG(g, KOC, 540, 1680, 126, t, 0.4); }, IG.nur); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 16);
  }, { renk: 'gece', gec: { tip: 'akis', yon: [1, 0], renk: '#3a4270', s: 0.75 } }),
  // 27. karısı birkaç gün daha dener; sözleri artık küçülmüştür
  plan(51.28, 52.56, (u, t) => kamYol(t, [[50.8, 540, 1120, 1.12], [53.0, 540, 1100, 1.02]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'aksam' }); const s = Math.sin(t * 4.6), a = 1 - gc(t, 51.6, 52.4); isikli(ctx, g => { kisiG(g, HNM, 800, 1590, 108, t, 1.4, p => { p.don = -0.8; yuz(p, 'yari', [-0.7, 0.1], 0.2, 0.7 * a, -0.4); p.basEgim = 3 * s * a; p.elA = ara([-0.9, 2.3], [-1.05, 1.0 + 0.1 * s], a); p.elTipA = 'acik'; p.elAciA = derece(-20 * a); p.elB = [0.85, 1.9]; }); dizG(g, KOC, 300, 1690, 116, t, 0.4, p => { p.don = 0.7; yuz(p, 'mutlu', [0.5, 0], 0.7, 0, 0.7); p.elA = [-0.4, 1.8]; p.elB = [0.4, 1.8]; }); }, IGA); karalamaT(ctx, 600, 860, 0.56 * (0.5 + 0.5 * a), t, a); yakinToz(ctx, t, k, '#ffc878', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sutun', ters: 1, s: 0.85 } }),
  // 28. bakar ki kocası eskisi gibi değil: çiçekleri suluyor
  plan(52.56, 53.98, (u, t) => kamYol(t, [[52.1, 480, 1080, 1.0], [54.4, 620, 1080, 1.14]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); gulAvluB(ctx, t, k, 0.5, 0); isikli(ctx, g => { const p = kisiG(g, KOC, 740, 1570, 104, t, 0.4, p => { p.don = 0.7; yuz(p, 'mutlu', [0.6, 0.6], 0.7, 0, 0.8); p.basEgim = 6; p.egim = 3; p.elA = [-0.9, 2.3]; p.elB = [1.1, 1.7]; }); const [X, Y] = elYeri(p, p.elB); ibrikSu(g, X, Y, 0.55, 0.5, t); elCiz(g, KOC, p.R, [X, Y], 1, 'yumruk', t, 0); }, IG.gun); isikli(ctx, g => arkaDur(g, HNA, 230, 1810, 146, t, 1.2, { basEgim: 4 }), IG.gun); yakinToz(ctx, t, k, '#fff0c0', 0.28, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.65 } }),
  // 29. yüzü yumuşar
  plan(53.98, 55.12, KM(540, 970, 1.06, 960, { zoom: 0.12, don: 0.008 }), (ctx, t, u, k) => {
    evB(ctx, 'gun', 14, 380, 980, 1.5); isikli(ctx, g => { bustG(g, HNM, 540, 990, 182, t, 1.4, p => { const s = gc(t, 54.2, 54.8); yuz(p, 'acik', [0.5, 0.15], kar(0.4, 0.95, s), kar(0.3, -0.5, s), kar(-0.4, 0.35, s)); p.don = 0.3; p.basEgim = 5 * s; p.elA = [-0.9, 2.3]; p.elB = ara([0.9, 2.3], [0.12, 1.2], s); p.elTipB = 'acik'; p.elAciB = derece(-66); }); }, IG.altin); yakinToz(ctx, t, k, '#fff0c0', 0.36, 16);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 30. yelkenleri suya indirir: göl durulur
  plan(55.12, 56.74, (u, t) => kamYol(t, [[54.7, 540, 900, 1.0, 0.014], [57.2, 540, 990, 1.12, -0.004]]), (ctx, t, u, k) => {
    golB(ctx, t, k, { v: 'aksam' }); const y = 1 - gc(t, 55.35, 56.45); ctx.save(); ctx.globalAlpha = 0.28; ctx.translate(0, 2 * 1300); ctx.scale(1, -1); ctx.filter = 'blur(7px)'; kayikB(ctx, 540, 1252, 0.98, t, y); ctx.restore(); kayikB(ctx, 540, 1240, 0.98, t, y, g => { isikli(g, c => { kisiG(c, HNM, -130, 330, 78, t, 1.4, p => { p.don = 0.6; yuz(p, 'yari', [0.7, -0.1], 0.8, 0, 0.5); p.elB = hedef(p, 1, 62, -150); p.elA = [-0.6, 1.9]; }); }, IGA); }); golOnB(ctx, t, k); yakinToz(ctx, t, k, '#ffc878', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'serit', ters: 1, s: 0.95 } }),
  // 31. ev güllük gülistanlık olur: avluda güller açar
  plan(56.74, 58.94, (u, t) => kamYol(t, [[56.3, 540, 1160, 1.24], [59.4, 540, 1060, 1.0]]), (ctx, t, u, k) => {
    const a = gc(t, 56.7, 58.7); koyEvDs(ctx, t, k, { v: 'gun' }); gulDuvarB(ctx, k, a, t); gulAvluB(ctx, t, k, a, 0); isikli(ctx, g => { kisiG(g, KOC, 420, 1610, 110, t, 0.4, p => { p.don = 0.5; yuz(p, 'mutlu', [0.5, 0], 0.7, 0, 0.9); p.elB = hedef(p, 1, 540, 1300); }); kisiG(g, HNM, 660, 1604, 104, t, 1.4, p => { p.don = -0.5; yuz(p, 'mutlu', [-0.5, 0], 0.7, 0, 0.9); p.elA = hedef(p, 1, 546, 1300); }); }, IG.gun); gulAvluB(ctx, t, k, a, 1); tacYaprakDus(ctx, t, 22); yakinToz(ctx, t, k, '#fff4d8', 0.34, 16);
  }, { renk: 'gun', gec: { tip: 'yaprak', ren: ['#ff8d98', '#ffd2da', '#d8405a', '#fbe2b8', '#a8cc72'], s: 1.1 } }),
  // 32. yan yana otururlar
  plan(58.94, 60.24, KM(540, 1090, 1.2, 960, { zoom: -0.1 }), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'aksam' }); gulDuvarB(ctx, k, 1, t); gulAvluB(ctx, t, k, 1, 0); isikli(ctx, g => { seccG(g, 540, 1690, 1.9); oturG(g, KOC, 390, 1680, 112, t, 0.4, p => { p.don = 0.6; yuz(p, 'mutlu', [0.5, 0], 0.7, 0, 0.9); p.basEgim = 5; }); oturG(g, HNM, 700, 1676, 106, t, 1.4, p => { p.don = -0.6; yuz(p, 'mutlu', [-0.5, 0], 0.7, 0, 1); p.basEgim = -6; }); }, IGA); kalpUcus(ctx, t, 545, 1080, 5, 0.9 * gc(t, 59.1, 59.5)); gulAvluB(ctx, t, k, 1, 1); yakinToz(ctx, t, k, '#ffd08a', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.65 } }),
  // 33. duvara otuzuncu çentik atılır
  plan(60.24, 61.62, (u, t) => kamYol(t, [[59.8, 540, 900, 1.0], [62.0, 640, 960, 1.16]]), (ctx, t, u, k) => {
    duvarB(ctx, t, k, 'gun'); for (let i = 0; i < 29; i++) centikB(ctx, i, 1); const e = gc(t, 60.7, 61.05), q = gc(t, 60.2, 60.65), [X, Y] = centikB(ctx, 29, Math.max(0.001, e)) || [0, 0]; isikli(ctx, g => { const x = kar(1000, X, q), y = kar(1500, Y, q) + 260 * gc(t, 61.2, 61.7); g.save(); g.translate(x, y); g.rotate(-0.5); kut(g, -9, -4, 18, 74, 6, '#fffaf0', 0); g.restore(); kolMakro(g, KOC, x + 34, y + 74, -0.34, 190, 'yumruk', 1, t); }, IG.gun);
  }, { renk: 'gun', gec: { tip: 'sayfa', s: 0.95 } }),
  // 34. gece, avluda oturmuş bekler
  plan(61.62, 63.86, (u, t) => kamYol(t, [[61.2, 540, 1140, 1.24], [64.3, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gece' }); gulDuvarB(ctx, k, 1, t); gulAvluB(ctx, t, k, 1, 0); isikli(ctx, g => { seccG(g, 540, 1690, 1.15); dizG(g, KOC, 540, 1680, 120, t, 0.4, p => { const s = Math.sin((t - 61.6) * 1.9); yuz(p, 'acik', [0.8 * s, -0.5], 0.95, -0.5, -0.1); p.basEgim = 4 * s; p.don = 0.4 * s; p.elA = [-0.42, 2.0]; p.elB = [0.42, 2.0]; }); }, IGM); for (let i = 0; i < 9; i++) { const X = 540 + 420 * Math.sin(t * 0.4 + i * 2.1), Y = 1120 + 260 * Math.sin(t * 0.5 + i * 1.3); isikHale(ctx, X, Y, 26, 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + i * 2)), '#e8ff9a'); }
  }, { renk: 'gece', gec: { tip: 'golgeli', w: 1000, renk: '#141030', s: 0.95 } }),
  // 35. yol bomboş; yalnız bir kedi geçer
  plan(63.86, 65.1, KM(540, 1060, 1.06, 960, { zoom: 0.1, dx: 30 }), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gece' }); sisKat(ctx, t, 1200, 240, 0.55, '#8a9ad0', 22); isikli(ctx, g => kediYuru(g, kar(220, 800, aralik(t, 63.4, 65.5)), 1560, 0.92, t, { renk: 'sari', yon: 1, hiz: 8 }), IGG); yakinToz(ctx, t, k, '#b8c8ff', 0.36, 16);
  }, { renk: 'gece', gec: { tip: 'akis', yon: [1, 0], renk: '#1c2350', s: 0.75 } }),
  // 36. "Herhalde ilk gün sayılmaz, bir gün daha bekleyelim"
  plan(65.1, 68.1, (u, t) => kamYol(t, [[64.7, 540, 1000, 1.02, -0.01], [68.6, 520, 960, 1.17, 0.01]]), (ctx, t, u, k) => {
    evB(ctx, 'gece', 11, 640, 980, 1.4); isikli(ctx, g => { bustG(g, KOC, 520, 1000, 178, t, 0.4, p => { const q = gc(t, 65.6, 66.0), w = gc(t, 66.8, 67.1); yuz(p, 'acik', w > 0.5 ? [0, 0] : [0.6, -0.7], 0.95, -0.2, 0.1 + 0.3 * w); kon(p, t, S_K, 0.1 + 0.3 * w); p.basEgim = 4 * Math.sin(t * 1.9); p.elA = [-0.8, 2.0]; p.elB = ara([0.9, 2.2], [1.5, -0.5], Math.max(q * (1 - w), w)); p.elTipB = 'isaret'; p.elAciB = derece(6 + 5 * Math.sin(t * 4) * w); }); }, IGM); isikHale(ctx, 990, 520, 420, 0.4, '#ffb850'); yakinToz(ctx, t, k, '#ffd08a', 0.38, 18);
  }, { renk: 'mum', gec: { tip: 'daire', p: [700, 900], r0: 60, s: 0.85 } }),
  // 37. otuz birinci çentik
  plan(68.1, 69.16, (u, t) => kamYol(t, [[67.7, 640, 960, 1.16], [69.6, 420, 1160, 1.3]]), (ctx, t, u, k) => {
    duvarB(ctx, t, k, 'safak'); for (let i = 0; i < 30; i++) centikB(ctx, i, 1); const e = gc(t, 68.35, 68.7), q = gc(t, 68.0, 68.3), G = [300, 1160]; ctx.save(); ctx.lineCap = 'round'; for (const [w, a, d] of [[17, 0.24, 2], [10, 0.95, 0], [4, 0.7, -3]]) { if (e <= 0) continue; ctx.strokeStyle = `rgba(255,236,170,${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(G[0] + d, G[1]); ctx.lineTo(G[0] + 4 + d, G[1] + 156 * e); ctx.stroke(); } ctx.restore(); isikHale(ctx, G[0], G[1] + 80, 220, 0.5 * e, '#ffe08a'); isikli(ctx, g => { const x = kar(900, G[0], q), y = kar(1600, G[1], q) + 156 * e; g.save(); g.translate(x, y); g.rotate(-0.5); kut(g, -9, -4, 18, 74, 6, '#fffaf0', 0); g.restore(); kolMakro(g, KOC, x + 34, y + 74, -0.34, 190, 'yumruk', 1, t); }, IG.altin);
  }, { renk: 'altin', gec: { tip: 'sayfa', s: 0.9 } }),
  // 38. kapının önünde sağa sola bakar; kedi de ona
  plan(69.16, 70.66, (u, t) => kamYol(t, [[68.7, 540, 1100, 1.06], [71.1, 540, 1080, 1.18]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'safak' }); gulDuvarB(ctx, k, 1, t); gulAvluB(ctx, t, k, 1, 0); const s = Math.sin((t - 69.1) * 4.2); isikli(ctx, g => { kisiG(g, KOC, 500, 1620, 116, t, 0.4, p => { p.don = 0.9 * s; yuz(p, 'genis', [0.8 * s, 0], 1, -0.3, -0.2); p.basEgim = 3 * s; p.elB = [0.98, -1.5]; p.elTipB = 'acik'; p.elAciB = derece(-78); p.elA = [-0.95, 2.4]; }); kediOtur(g, 800, 1640, 0.86, t, { renk: 'sari', bak: [-0.8, -0.6] }); }, IG.altin); yakinToz(ctx, t, k, '#fff0d8', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [-1, 0], renk: '#c8a880', s: 0.75 } }),
  // 39. telaşla koşar
  plan(70.66, 73.02, (u, t) => { const q = kamYol(t, [[70.2, 540, 1060, 1.0], [73.5, 540, 1010, 1.16]]); q.hy += 6 * Math.sin(t * 9); return q; }, (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { const a = aralik(t, 70.2, 73.4), s = Math.sin(t * 9); golge(g, 540, kar(1540, 1720, a) + 8, 170, 0.32); const R = kar(92, 142, a), z = kar(1540, 1720, a); for (let i = 0; i < 7; i++) { const v = (t * 1.6 + i / 7) % 1, w = (60 + 170 * v) * R / 110; g.globalAlpha = 0.55 * (1 - v); g.drawImage(dumanP('#dcc49c'), 540 + (i % 2 ? 1 : -1) * (40 + 130 * v) - w / 2, z - 30 - 60 * v - w / 2, w, w); } g.globalAlpha = 1; yurOn(g, KOC, 540 + 10 * s, z - 10 * Math.abs(s), R, t, 0, 9, p => { yuz(p, 'genis', [0, 0], 1, -0.7, -0.3); p.egim = 4 * s; p.elA = [-1.15, 1.3 + 0.5 * s]; p.elB = [1.15, 1.3 - 0.5 * s]; }); }, IG.gun); yakinToz(ctx, t, k, '#fff0c0', 0.34, 16);
  }, { renk: 'gun', gec: { tip: 'toz', renk: '#dcc49c', s: 1.0 } }),
  // 40. huzurda durumu anlatır
  plan(73.02, 73.98, KM(560, 1080, 1.06, 960, { zoom: 0.08 }), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'gun' }); const s = Math.sin(t * 5); isikli(ctx, g => dizG(g, KOC, 740, 1650, 122, t, 0.4, p => { p.don = -0.5; yuz(p, 'acik', [-0.5, 0], 0.95, -0.5, -0.1); p.egim = -2; p.elA = [-1.55, 0.7 + 0.14 * s]; p.elB = [1.55, 0.7 - 0.14 * s]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-24); p.elAciB = derece(24); }), IG.gun); isikHale(ctx, 230, 1120, 420, 0.3, '#fff2c8'); isikli(ctx, g => alimO(g, 230, 1860, 164, t), IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'iceri', p: [540, 1000], g: 1.0, s: 0.85 } }),
  // 41. "Onu bırak da evde durumlar nasıl? Kavga ediyor musunuz?"
  plan(73.98, 77.76, (u, t) => kamYol(t, [[73.5, 520, 1090, 1.02], [75.8, 500, 1060, 1.14], [78.2, 480, 1050, 1.2]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'gun' }); for (const [x, y, s, n] of [[70, 1560, 0.6, 1], [560, 1545, 0.5, 0]]) gulCaliB(ctx, x, y, s, n, 1, t); isikli(ctx, g => dizG(g, KOC, 330, 1650, 122, t, 0.4, p => { const q = gc(t, 76.7, 77.2); p.don = 0.5; yuz(p, q > 0.5 ? 'genis' : 'acik', [0.55, 0], 0.9, -0.2, kar(-0.1, 0.25, q)); p.basEgim = 3 * Math.sin(t * 1.3); p.elA = [-0.45, 1.95]; p.elB = [0.45, 1.95]; }), IG.gun); isikHale(ctx, 850, 1110, 440, 0.34, '#fff2c8'); isikli(ctx, g => alimO(g, 850, 1860, 166, t, { elA: ara([-0.98, 2.6], [-1.75, 0.75 + 0.08 * Math.sin(t * 3.2)], gc(t, 75.0, 75.5)), elTipA: 'acik', elAciA: derece(-30) }), IG.nur); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.65 } }),
  // 42. "Hayır, kavga diye bir şey kalmadı"
  plan(77.76, 79.9, (u, t) => kamYol(t, [[77.3, 540, 1000, 1.02], [80.3, 540, 960, 1.16]]), (ctx, t, u, k) => {
    alB(ctx, 'gun', 13, 460, 980, 1.35); isikli(ctx, g => { bustG(g, KOC, 540, 1000, 178, t, 0.4, p => { p.don = 0.35; yuz(p, 'acik', [0.4, 0], 0.9, 0, 0.6); kon(p, t, S_K, 0.6); p.basEgim = 5 * Math.sin((t - 78) * 6) * gc(t, 78.0, 78.2) * (1 - gc(t, 78.9, 79.2)) + Math.sin(t * 2); const q = gc(t, 78.3, 78.7), s = 0.12 * Math.sin(t * 5); p.elA = ara([-0.8, 2.0], [-1.62, 0.5 + s], q); p.elB = ara([0.8, 2.0], [1.62, 0.5 - s], q); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-20 * q); p.elAciB = derece(20 * q); }); }, IG.gun); tacYaprakDus(ctx, t, 12); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 43. evde güllük gülistanlık: birbirine gül uzatırlar
  plan(79.9, 81.96, (u, t) => kamYol(t, [[79.4, 540, 1080, 1.0], [82.4, 540, 1050, 1.18]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'safak' }); gulDuvarB(ctx, k, 1, t); gulAvluB(ctx, t, k, 1, 0); const q = gc(t, 80.2, 80.8); isikli(ctx, g => { const p = kisiG(g, KOC, 380, 1620, 112, t, 0.4, p => { p.don = 0.7; yuz(p, 'mutlu', [0.6, 0], 0.7, 0, 0.9); p.basEgim = 4; p.elB = ara([0.95, 2.4], hedef(p, 1, 548, 1200), q); }); kisiG(g, HNM, 720, 1614, 106, t, 1.4, p => { p.don = -0.7; yuz(p, 'mutlu', [-0.6, 0], 0.7, 0, 1); p.basEgim = -5; p.elA = ara([-0.95, 2.4], [-0.55, 1.0], gc(t, 80.6, 81.1)); p.elTipA = 'acik'; p.elAciA = derece(50); p.elB = [0.1, 1.5]; p.elTipB = 'acik'; p.elAciB = derece(-60); }); const [X, Y] = elYeri(p, p.elB); g.strokeStyle = '#3f7a3c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 4, Y + 50); g.quadraticCurveTo(X + 6, Y - 20, X + 4, Y - 84); g.stroke(); gulBasB(g, X + 4, Y - 104, 40, 0, 0.2); elCiz(g, KOC, p.R, [X, Y], 1, 'yumruk', t, 0); }, IG.altin); gulAvluB(ctx, t, k, 1, 1); kalpUcus(ctx, t, 545, 1000, 5, 0.9 * gc(t, 81.0, 81.4)); tacYaprakDus(ctx, t, 20); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'yaprak', ren: ['#ff8d98', '#ffd2da', '#d8405a', '#fbe2b8', '#a8cc72'], s: 1.0 } }),
  // 44. "İşte evladım, ben bu yüzden sana öyle demiştim": elini omzuna koyar
  plan(81.96, 84.96, (u, t) => kamYol(t, [[81.5, 560, 1080, 1.0], [85.4, 580, 1010, 1.24]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 380, 1080, 460, 0.42, '#ffe9b8'); isikli(ctx, g => kisiG(g, KOC, 750, 1640, 116, t, 0.4, p => { p.don = -0.5; yuz(p, 'acik', [-0.5, -0.1], 0.95, -0.2, 0.25); p.basEgim = -3; p.elA = [-0.3, 1.6]; p.elB = [0.3, 1.7]; }), IGA); isikli(ctx, g => alimD(g, 300, 1790, 146, t, 0.3, { basEgim: basS(t), egim: 0, elA: [-0.98, 2.8], elB: ara([0.98, 2.8], arkH(300, 1790, 146, 652, 1012), gc(t, 82.6, 83.2)), elTipB: 'acik', elAciB: derece(40) }), IG.nur); yakinToz(ctx, t, k, '#ffd8a0', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'isik', p: [540, 900], s: 0.95 } }),
  // 45. "Peki efendim, yalan olmadı mı? Bir ay içinde öleceksin dediniz"
  plan(84.96, 88.34, (u, t) => kamYol(t, [[84.5, 520, 1000, 1.0], [88.8, 500, 960, 1.14]]), (ctx, t, u, k) => {
    alB(ctx, 'aksam', 13, 640, 980, 1.35); isikli(ctx, g => { bustG(g, KOC, 420, 1040, 170, t, 0.4, p => { p.don = 0.4; const q = gc(t, 85.4, 85.8), w = gc(t, 86.75, 87.1); yuz(p, 'acik', w > 0.5 ? [0.5, -0.4] : [0.3, 0], 0.95, -0.4, 0.05); kon(p, t, S_K, 0.05); p.basEgim = 6 * q * (1 - w) + 2 * Math.sin(t * 2); p.elA = [-0.8, 2.0]; p.elB = ara(ara([0.85, 2.0], [0.92, -1.62], q), [1.45, 0.6], w); p.elTipB = 'acik'; p.elAciB = derece(kar(-60 * q, 26, w)); }); }, IGA); dusBalon(ctx, 800, 620, 210, 190, 590, 880, gc(t, 86.8, 87.2) * (1 - gc(t, 88.1, 88.4)), g => { g.beginPath(); g.ellipse(0, 0, 196, 150, 0, 0, 7); g.fillStyle = gradD(g, -150, 150, [[0, '#101a48'], [1, '#4a5c98']]); g.fill(); g.clip(); for (let i = 0; i < 5; i++) ayB(g, -132 + i * 66, 14 - 40 * Math.sin(Math.PI * i / 4), 27, 0.1 + 0.8 * i / 4, gc(t, 87.0 + i * 0.13, 87.2 + i * 0.13)); }); yakinToz(ctx, t, k, '#ffc878', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.6 } }),
  // 46. "Ben sana bir ay içinde öleceksin dedim…"
  plan(88.34, 91.06, (u, t) => kamYol(t, [[87.9, 560, 1100, 1.08], [91.5, 540, 1060, 1.2]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1080, 560, 0.42, '#ffe9b8'); isikli(ctx, g => dizG(g, KOC, 830, 1620, 104, t, 0.4, p => { p.don = -0.6; yuz(p, 'acik', [-0.6, -0.2], 0.95, -0.3, 0); }), IGA); const q = gc(t, 89.6, 90.1); isikli(ctx, g => alimO(g, 430, 1870, 166, t, { elB: ara([0.98, 2.6], [1.62, -0.35 + 0.06 * Math.sin(t * 3)], q), elTipB: 'isaret', elAciB: derece(6) }), IG.nur); yakinToz(ctx, t, k, '#ffd8a0', 0.42, 18);
  }, { renk: 'altin', gec: { tip: 'golgeli', w: 1000, renk: '#2a1c24', s: 0.9 } }),
  // 47. "…ama hangi ay içinde, onu söylemedim ki": gökte on iki ay
  plan(91.06, 93.3, (u, t) => kamYol(t, [[90.6, 540, 900, 1.16, 0.02], [93.8, 540, 950, 1.0, 0]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'gece' }); isikHale(ctx, 540, 640, 460, 0.3 + 0.1 * Math.sin(t * 2), '#c8d4ff'); const REN = ['#cfe0ff', '#dfeaff', '#ffd2dc', '#ffc0cf', '#d8f0a8', '#fff0a8', '#ffe08a', '#ffd070', '#ffb060', '#f09050', '#e0a878', '#d0dcf4']; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - 1.571 + (t - 91) * 0.24, q = yumusakGeriAt(aralik(t, 90.95 + i * 0.07, 91.35 + i * 0.07)); ayB(ctx, 540 + 316 * Math.cos(a), 640 + 316 * Math.sin(a), 50 * Math.max(0.01, q), 0.5, Math.min(1, q), REN[i], REN[i]); } const s = Math.floor((t - 91.8) / 0.28), h = ((s * 5) % 12 + 12) % 12, a = h / 12 * 6.283 - 1.571 + (t - 91) * 0.24, v = ((t - 91.8) / 0.28) % 1; if (t > 91.8) { ctx.strokeStyle = `rgba(255,250,220,${0.9 * Math.sin(Math.PI * v)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(540 + 316 * Math.cos(a), 640 + 316 * Math.sin(a), 66 + 14 * v, 0, 7); ctx.stroke(); }
    isikli(ctx, g => { alimD(g, 430, 1720, 92, t, 0.3, { basEgim: -3, elB: [1.6, -0.5], elTipB: 'isaret', elAciB: derece(10) }); arkaDur(g, KOA, 680, 1730, 86, t, 1.2, { basEgim: 3 * Math.sin(t * 2.4) }); }, IGG); yakinToz(ctx, t, k, '#dfe6ff', 0.4, 18);
  }, { renk: 'gece', gec: { tip: 'daire', p: [640, 860], r0: 60, s: 0.95 } }),
  // 48. "Kavga iki diri arasında olur": avluda iki horoz
  plan(93.3, 96.48, (u, t) => kamYol(t, [[92.9, 540, 1220, 1.12], [94.4, 540, 1200, 1.26], [97.0, 540, 1180, 1.4, 0.01]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); const f = gc(t, 94.1, 94.5), h = a => Math.max(0, Math.sin((t - 94.4) * 5.2 + a)) * f, x = kar(250, 150, f), e = 26 * Math.sin(t * 5.2) * f; isikli(ctx, g => { horozB(g, 540 - x + e, 1480, 1.02, 1, t, { kb: f, gg: f * (0.5 + 0.5 * Math.sin(t * 16)), y: 96 * h(0), eg: -0.2 * h(0) + (1 - f) * 0.05 * Math.sin(t * 3) }); horozB(g, 540 + x + e, 1486, 0.98, -1, t + 1, { kb: f, gg: f * (0.5 + 0.5 * Math.sin(t * 15 + 2)), y: 96 * h(1.4), eg: -0.2 * h(1.4), renk: ['#4a4456', '#241f30', '#f6ead0', '#b89a78'] }); }, IG.gun); tozHalka(ctx, 540 + e, 1490, ((t - 94.4) * 0.9 % 1 + 1) % 1 * (f > 0.9 ? 1 : 0), 0.8); if (f > 0.5) for (let i = 0; i < 8; i++) { const v = (t * 0.5 + i / 8) % 1; ctx.save(); ctx.globalAlpha = 0.9 * Math.sin(Math.PI * v); yaprakKuru(ctx, 540 + 300 * Math.sin(i * 2.4) * v, 1290 - 300 * v + 260 * v * v, 0.34, t * 2 + i, ['#e0a040', '#f6ead0', '#b4502c'][i % 3]); ctx.restore(); }
  }, { renk: 'gun', gec: { tip: 'toz', renk: '#dcc49c', s: 0.95 } }),
  // 49. fâni olduğunu anlar: avucuna bir kuru yaprak düşer
  plan(96.48, 99.64, (u, t) => kamYol(t, [[96.0, 480, 1080, 1.0], [98.0, 520, 1070, 1.12], [100.1, 540, 1040, 1.28]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', ren: GUZD }); const d = gc(t, 96.7, 98.2); isikli(ctx, g => { const p = kisiG(g, KOC, 590, 1640, 118, t, 0.4, p => { p.don = 0.4; yuz(p, d > 0.9 ? 'yari' : 'acik', d > 0.9 ? [0.4, 0.5] : [0.5, kar(-0.7, 0.4, d)], 0.95, -0.6, -0.05); p.basEgim = 5 * d; p.elA = [-0.95, 2.5]; p.elB = ara([0.95, 2.3], [0.95, 1.0], gc(t, 97.0, 97.8)); p.elTipB = 'acik'; p.elAciB = derece(70 * gc(t, 97.0, 97.8)); }); const [X, Y] = elYeri(p, [0.95, 1.0]); yaprakKuru(g, kar(X + 120, X + 16, d) + 60 * Math.sin(d * 8) * (1 - d), kar(620, Y - 40, d), 0.92, 0.3 + 3 * (1 - d)); }, IGA); guzYel(ctx, t, 34); yakinToz(ctx, t, k, '#ffb870', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'yaprak', ren: ['#ffd873', '#eaa038', '#c2662a', '#a8481f', '#d8a050'], s: 1.1 } }),
  // 50. nefis cihetiyle ölür: karanlık gölge omuzlarından çözülüp gider
  plan(99.64, 102.12, (u, t) => kamYol(t, [[99.2, 540, 1060, 1.14], [102.6, 540, 1020, 1.0]]), (ctx, t, u, k) => {
    gokTepeB(ctx, t, k, { v: 'safak' }); const a = gc(t, 100.0, 101.7); kararti(ctx, 0.36 * (1 - a), '30,20,54'); isinlar(ctx, 540, 640, 1400, 0.9 * a, t, '#fff0c0'); { const p = dur(kar(560, 860, a), kar(1640, 1400, a), 130, t, 1.1); p.elA = [-1.3, 0.8 - a]; p.elB = [1.3, 0.6 - a]; p.egim = 10 * a; seytanI(ctx, t, SYT, p, { a: 1 - gc(t, 100.9, 101.8) }); } nurSutun(ctx, 540, 1650, 300, a, t); isikli(ctx, g => kisiG(g, KOC, 540, 1640, 118, t, 0.4, p => { yuz(p, 'kapali', [0, 0], 0.7, 0, 0.1 + 0.5 * a); p.basEgim = 5 * (1 - a) - 2 * a; p.elA = [-0.14, 1.5]; p.elB = [0.1, 1.4]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(60); p.elAciB = derece(-60); }), IG.nur); yakinToz(ctx, t, k, '#fff0d0', 0.44, 18);
  }, { renk: 'nur', gec: { tip: 'murekkep', s: 1.0 } }),
  // 51. selvili kabristan: ölüyle kimse kavga etmez
  plan(102.12, 105.6, (u, t) => kamYol(t, [[101.6, 620, 1040, 1.12, 0.012], [106.1, 500, 1060, 1.0, -0.006]]), (ctx, t, u, k) => {
    kabristanB(ctx, t, k, { v: 'safak' }); sisKat(ctx, t, 1230, 260, 0.75, '#fff0e4', 16); isikli(ctx, g => { alimD(g, 420, 1720, 122, t, 0.3, { basEgim: basS(t) }); arkaDur(g, KOA, 690, 1730, 116, t, 1.2, { basEgim: 5 }); }, IG.nur); kusSuru(ctx, t, 101.4, 520, 6); yakinToz(ctx, t, k, '#fff4e0', 0.44, 20);
  }, { renk: 'nur', gec: { tip: 'bulut', p: [540, 860], renk: '#fff2e6', s: 1.15 } }),
  // 52. "Peki aynı şeyi eşim de yaparsa…"
  plan(105.6, 107.42, (u, t) => kamYol(t, [[105.2, 540, 1000, 1.02], [107.9, 540, 950, 1.18]]), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 13, 540, 980, 1.35, CCK_); isikli(ctx, g => { bustG(g, KOC, 540, 1000, 178, t, 0.4, p => { p.don = -0.35; yuz(p, 'acik', [-0.4, -0.1], 0.95, -0.3, 0.2); kon(p, t, S_K, 0.2); p.basEgim = 3 * Math.sin(t * 2); p.elA = ara([-0.8, 2.0], [-1.6, 0.6], gc(t, 106.2, 106.6)); p.elTipA = 'acik'; p.elAciA = derece(-24); p.elB = [0.1, 1.3]; p.elTipB = 'acik'; p.elAciB = derece(-64); }); }, IGA); yakinToz(ctx, t, k, '#ffd08a', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
  // 53. "…o da ölürse": hanımının omuzlarından da gölge kalkar
  plan(107.42, 109.8, (u, t) => kamYol(t, [[107.0, 540, 1060, 1.02], [110.2, 540, 1020, 1.16]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); const a = gc(t, 107.9, 109.2); kararti(ctx, 0.28 * (1 - a), '30,20,54'); { const p = dur(kar(560, 820, a), kar(1630, 1400, a), 120, t, 1.1); p.elA = [-1.3, 0.8 - a]; p.elB = [1.3, 0.6 - a]; p.egim = 10 * a; seytanI(ctx, t, SYT, p, { a: 1 - gc(t, 108.4, 109.2) }); } nurSutun(ctx, 560, 1640, 280, a, t); isikli(ctx, g => kisiG(g, HNM, 560, 1630, 112, t, 1.4, p => { yuz(p, 'kapali', [0, 0], 0.7, 0, 0.15 + 0.6 * a); p.basEgim = 4 - 7 * a; p.elA = [-0.14, 1.5]; p.elB = [0.1, 1.4]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(60); p.elAciB = derece(-60); }), IG.nur); tacYaprakDus(ctx, t, 20); yakinToz(ctx, t, k, '#fff0e0', 0.44, 18);
  }, { renk: 'nur', gec: { tip: 'disari', p: [540, 1000], g: 1.0, s: 0.9 } }),
  // 54. "İkiniz de ölürseniz onun adı aşk olur": el ele, günbatımına karşı
  plan(109.8, 112.66, (u, t) => kamYol(t, [[109.3, 540, 1180, 1.34], [111.4, 540, 1040, 1.06], [113.2, 540, 1000, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', ren: CCK_ }); isinlar(ctx, 540, 860, 1500, 0.75 * gc(t, 110, 111.4), t, '#ffe0a0'); isikHale(ctx, 540, 1080, 560, 0.55 * gc(t, 110.2, 111.6), '#ffe2a8'); isikli(ctx, g => { arkaDur(g, KOA, 420, 1680, 120, t, 0.4, { basEgim: 7 * gc(t, 110.6, 111.4), elB: arkH(420, 1680, 120, 545, 1360) }); arkaDur(g, HNA, 672, 1676, 112, t, 1.4, { basEgim: -8 * gc(t, 110.6, 111.4), elA: arkH(672, 1676, 112, 549, 1360) }); }, IGA); const q = gc(t, 111.1, 111.8); if (q > 0) { isikHale(ctx, 546, 560, 330 * q, 0.8 * q, '#ff9ab0'); ctx.save(); ctx.translate(546, 560 + 10 * Math.sin(t * 1.6)); ctx.globalAlpha = 0.94 * q; ctx.shadowColor = 'rgba(255,190,170,0.9)'; ctx.shadowBlur = 60; kalpCiz(ctx, 0, 0, 92 * (0.6 + 0.4 * q) * (1 + 0.04 * Math.sin(t * 5)), '#ff8fa6'); ctx.restore(); } kalpUcus(ctx, t, 546, 700, 7, 0.8 * q, 260, 420); tacYaprakDus(ctx, t, 26); yakinToz(ctx, t, k, '#ffd8a0', 0.5, 22);
  }, { renk: 'altin', gec: { tip: 'isik', p: [540, 860], s: 1.1 } }),
  // 55. huzur ve saadet: yuvasında iki serçe
  plan(112.66, 115.44, (u, t) => kamYol(t, [[112.2, 560, 1060, 1.02], [115.9, 580, 1080, 1.2]]), (ctx, t, u, k) => {
    tpB(ctx, 'safak', 14, 620, 980, 1.3, CCK_); dalYuvaU(ctx, t, k); for (const [x, f] of [[500, 0], [600, 1.7]]) yavruU(ctx, x, 1108 + 5 * Math.sin(t * 5 + f), 0.86, 0.5 + 0.5 * Math.sin(t * 6 + f), t); yuvaOnU(ctx, k); const q = gc(t, 112.6, 113.6); serceU(ctx, 335, 1130 + 3 * Math.sin(t * 2), 1.0, -0.8, 1, 0.05 + 0.06 * Math.sin(t * 3)); serceU(ctx, kar(1240, 800, q), kar(560, 1096, q) + 3 * Math.sin(t * 2 + 1), 1.0, q < 1 ? Math.sin(t * 26) : -0.8, -1, 0.05 + 0.06 * Math.sin(t * 3 + 2)); kalpUcus(ctx, t, 560, 980, 5, 0.8 * gc(t, 113.9, 114.4)); tacYaprakDus(ctx, t, 20); yakinToz(ctx, t, k, '#fff4e0', 0.44, 18);
  }, { renk: 'gun', gec: { tip: 'kuslar', ters: 1, s: 1.05 } }),
  // 56. şeytan kapıdan çevrilir: yuvanın üstünde ışık
  plan(115.44, 117.54, (u, t) => kamYol(t, [[115.0, 540, 1080, 1.0], [118.0, 480, 1070, 1.12]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gece' }); gulAvluB(ctx, t, k, 1, 0); const q = gc(t, 116.0, 116.5), c = gc(t, 116.4, 117.4); { const p = dur(kar(880, 1080, c), 1650, 128, t, 1.3); p.don = -1; p.egim = 9 * c; p.elA = ara([-1.3, 0.8], [-0.9, 0.1], c); p.elB = [1.2, 1.4]; p.elTipA = 'acik'; seytanI(ctx, t, SYT, p, { a: 1 - 0.9 * c }); } isikli(ctx, g => { kisiG(g, KOC, 300, 1640, 108, t, 0.4, p => { p.don = 0.4; yuz(p, 'acik', [0.4, 0.1], 0.7, 0, 0.6); p.basEgim = 4; p.elB = hedef(p, 1, 420, 1330); }); kisiG(g, HNM, 520, 1634, 102, t, 1.4, p => { p.don = -0.4; yuz(p, 'acik', [-0.4, 0.1], 0.7, 0, 0.7); p.basEgim = -5; p.elA = hedef(p, 1, 424, 1330); }); }, IG.nur); kubN(ctx, 410, 1652, 385, 1010, q, t); yakinToz(ctx, t, k, '#ffe6b0', 0.4, 18);
  }, { renk: 'gece', gec: { tip: 'golgeli', w: 1100, renk: '#1c0f2a', s: 0.95 } }),
  // 57. köyün pencereleri ışıl ışıl, el ele evlerine yürürler
  plan(117.54, 119.56, KM(540, 1030, 1.02, 960, { zoom: 0.12 }), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikHale(ctx, 540, 1080, 420, 0.5, '#ffe2a0'); isikli(ctx, g => { const a = aralik(t, 117.0, 120), z = kar(1690, 1590, a), R = kar(118, 104, a); yuruS(g, KOA, 540 - R, z, R, t * 1.1, 0.2, { basEgim: 4, elB: arkH(540 - R, z, R, 540, z - 2.8 * R) }); yuruS(g, HNA, 540 + R, z, R * 0.94, t * 1.1, 1.7, { basEgim: -4, elA: arkH(540 + R, z, R * 0.94, 544, z - 2.8 * R) }); }, IGA); for (const [x, y] of [[200, 640], [880, 640]]) kalpUcus(ctx, t, x, y, 3, 0.7, 50, 260); yakinToz(ctx, t, k, '#ffd08a', 0.46, 20);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.75 } }),
  // 58. kapanış: güllü avluda gülümserler; TAKİP ET
  plan(119.56, 127, (u, t) => kamYol(t, [[119.1, 540, 1010, 1.0], [126.4, 540, 990, 1.05]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); gulDuvarB(ctx, k, 1, t); gulAvluB(ctx, t, k, 1, 0); isinlar(ctx, 540, 560, 1200, 0.4, t, '#fff2c8'); isikli(ctx, g => { kisiG(g, KOC, 300, 1760, 118, t, 0.4, p => { p.don = 0.3; yuz(p, t % 3.4 < 1.7 ? 'acik' : 'mutlu', [0.2, 0], 0.7, 0, 0.9); p.basEgim = 3 + Math.sin(t * 1.2); p.elB = hedef(p, 1, 430, 1430); p.elA = ara([-0.95, 2.4], [-1.6, -0.35 + 0.12 * Math.sin(t * 6)], gc(t, 120.2, 120.7) * (1 - gc(t, 122.6, 123.1))); p.elTipA = 'acik'; p.elAciA = derece(-14); }); kisiG(g, HNM, 555, 1752, 110, t, 1.4, p => { p.don = -0.3; yuz(p, t % 3.4 < 1.7 ? 'mutlu' : 'acik', [-0.2, 0], 0.7, 0, 1); p.basEgim = -4 + Math.sin(t * 1.3); p.elA = hedef(p, 1, 434, 1430); p.elB = [0.9, 2.3]; }); }, IG.gun); kalpUcus(ctx, t, 430, 1100, 5, 0.8); tacYaprakDus(ctx, t, 20); yakinToz(ctx, t, k, '#fff4d8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'kuslar', s: 1.1 } }),
];

