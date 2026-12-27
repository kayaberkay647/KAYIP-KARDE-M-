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
const BASLIK = { satir: [['Şeytanı yere seren adam', 74], ['BİR GÜN NASIL', 112, 1], ['YENİLDİ?', 128, 1]], y: 190, son: 3.0 };
const KAP = { t0: 70.95, y: 236, satir: [['Kalbini diri tutan', 92], ['hikâyeleri kaçırma', 92, 1]], ren: ['#ffb347', '#e0503a'], el: 'adamI' };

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
const ADM = KARAKTER.adamI, ADA = ARKA(ADM), KYA = KARAKTER.koyA, KYB = KARAKTER.koyB, KYC = KARAKTER.koyC, SYT = KARAKTER.dumanS;
const S_A = [[4.44, 5.92], [9.48, 10.42], [31.72, 32.04], [40.24, 41.5], [41.56, 43.44], [46.94, 48.92], [50.66, 51.46], [56.0, 58.95]];
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.4, isik: '#ffb860', golge: '#120c38' };
const igKar = (A, B, f) => Object.assign({}, f > 0.5 ? B : A, { a: kar(A.a === undefined ? 0.22 : A.a, B.a, f), b: kar(A.b === undefined ? 0.26 : A.b, B.b, f), isik: hexKar(A.isik || '#fff0c8', B.isik, f), golge: hexKar(A.golge || '#4a3040', B.golge, f) });
const cinB = (ctx, v, px, hx, hy, z) => bulanik(ctx, 'cinB' + v + px + '_' + hx + '_' + hy + '_' + z, g => cinarDs(g, 0, K0, { v }), px, hx, hy, z);
const evB = (ctx, v, px, hx, hy, z) => bulanik(ctx, 'evB' + v + px + '_' + hx + '_' + hy + '_' + z, g => koyEvDs(g, 0, K0, { v }), px, hx, hy, z);
const omBal = (g, p, t, yon = 1, s = 1.02) => { const h = [yon * 0.86, 0.95]; if (yon > 0) p.elB = h; else p.elA = h; };          // omuzda balta için el yeri
const omBalC = (g, K, p, t, yon = 1, s = 1.0) => { const [X, Y] = elYeri(p, [yon * 0.86, 0.95]), k = p.R / 112 * s; baltaI(g, X, Y, yon * 0.62, k); elCiz(g, K, p.R, [X, Y], yon, 'yumruk', t, 0); };
// iki kişinin boğuşması: k 0..1 yaklaşma, s: sağa sola savrulma
const bogus = (ctx, t, k, sx, IG_, oa = {}, os = {}) => {
  const xa = kar(300, 410, k) + sx, xs = kar(790, 672, k) + sx, z = 1610, R = oa.R || 116, Rs = os.R || 124;
  const ps = dur(xs, z, Rs, t, 1.3); ps.egim = kar(0, -13, k) + sx * 0.03; ps.basEgim = -6 * k; ps.elA = hedef(ps, 1, xa + 0.62 * R, z - 5.5 * R); ps.elB = hedef(ps, 1, xa - 0.4 * R, z - 5.0 * R); ps.elTipA = ps.elTipB = 'yumruk'; if (os.once !== 0) seytanI(ctx, t, SYT, ps, os);
  isikli(ctx, g => { golge(g, xa, z + 6, R * 1.8, 0.4); const p = dur(xa, z, R, t, 0.4); p.egim = kar(0, 13, k) + sx * 0.03; yuz(p, 'yari', [0.7, 0.1], -0.2, 1, -0.2); p.basEgim = 5 * k; p.don = 1; p.elB = hedef(p, 1, xs - 0.2 * Rs, z - 5.7 * Rs); p.elA = hedef(p, 1, xs - 0.9 * Rs, z - 4.4 * Rs); p.elTipA = p.elTipB = 'yumruk'; if (oa.fn) oa.fn(p); nefes(p, t); insanCiz(g, ADM, p, t); }, IG_);
};
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, ARKA(K), Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };

const CEKIMLER = [
  // 1. gece: mumlarla donatılmış ağacın çevresinde köylüler; yolun başında oduncu
  plan(0, 3.22, (u, t) => kamYol(t, [[0, 780, 830, 1.62, 0.03], [3.7, 560, 1070, 1.04, 0]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gece' }); sisKat(ctx, t, 1420, 260, 0.5, '#8a9ad0', 14); isikli(ctx, g => { [[KYB, 980, 1520, 88, 1.1], [KYC, 560, 1528, 84, 2.4], [KYA, 770, 1590, 98, 0.2]].forEach(([K, x, z, R, f]) => arkaOtur(g, ARKA(K), x, z, R, t, { basEgim: 6 * Math.sin(t * 1.5 + f), egim: 5 * Math.sin(t * 1.5 + f) })); }, IGM);
    isikli(ctx, g => arkaDur(g, ADA, 226, 1770, 128, t, 0.6, { don: 0.6 }), IGG); yakinToz(ctx, t, k, '#ffd08a', 0.34, 18);
  }, { renk: 'gece' }),
  // 2. ertesi gün: evin avlusunda kütükten baltasını çekip alır, omzuna vurur
  plan(3.22, 5.92, (u, t) => kamYol(t, [[2.7, 600, 1130, 1.12, -0.01], [4.4, 520, 1080, 1.26], [6.4, 500, 1010, 1.4]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'gun' }); const e = gc(t, 3.5, 4.0), w = gc(t, 3.95, 4.45); isikli(ctx, g => {
      kutukI(g, 830, 1640, 1.3); if (e < 0.02) baltaI(g, 836, 1420, 2.5, 1.0); else odunI(g, 890, 1700, 1.0, 5);
      const p = kisiG(g, ADM, 500, 1640, 112, t, 0.4, q => { yuz(q, 'acik', [0.1, 0], 0.1, 0.5, 0.1); kon(q, t, S_A, 0.1); q.elB = ara(ara([0.95, 2.6], [2.5, 1.95], gc(t, 3.0, 3.45)), [0.86, 0.95], w); q.elA = ara([-0.95, 2.6], [-1.1, 1.9], gc(t, 4.5, 4.9)); if (t > 4.5) { q.elTipA = 'isaret'; q.elAciA = derece(-20); } });
      if (e >= 0.02) { const [X, Y] = elYeri(p, p.elB); baltaI(g, X, Y, kar(2.3, 0.62, w), 1.02, gc(t, 4.4, 4.6) * (1 - gc(t, 4.9, 5.3))); elCiz(g, ADM, p.R, [X, Y], 1, 'yumruk', t, 0); }
    }, IG.gun); huzme(ctx, t, 0.35, 900); yakinToz(ctx, t, k, '#fff0c0', 0.24, 14);
  }, { renk: 'gun', gec: { tip: 'bulut', p: [560, 800], renk: '#ffeede', s: 1.15 } }),
  // 3. akşamüstü köy yolunda ağaca doğru yürür
  plan(5.92, 7.42, KM(540, 1010, 1.06, 960, { zoom: 0.1, dy: 30 }), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const a = aralik(t, 5.4, 7.9), z = kar(1770, 1560, a), R = kar(134, 104, a), p = yuruS(g, ADM, 540, z, R, t * 1.35, 0.2, { elB: [0.86, 1.2] }); const [X, Y] = [540 + 0.8 * R, z - 4.7 * R]; baltaI(g, X, Y, 0.6, R / 112); }, IGA); yakinToz(ctx, t, k, '#ffc878', 0.36, 18);
  }, { renk: 'altin', gec: { tip: 'golgeli', w: 1000, renk: '#2a1a1e', s: 0.95 } }),
  // 4. ağacın önünde duman toplanır; karaltı elini kaldırır: "Dur, ne yapıyorsun?"
  plan(7.42, 9.46, (u, t) => kamYol(t, [[6.9, 640, 1100, 1.0], [9.9, 640, 1060, 1.2]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'aksam' }); const a = gc(t, 7.35, 8.15); dumanI(ctx, t * 1.6, 700, 1580, 560, 900, 20, 1 - 0.5 * a, '#2a1640', 11); const p = dur(700, 1580, 120, t, 0.8); p.basEgim = 2 * Math.sin(t); const q = gc(t, 8.05, 8.45); p.elB = [1.35, 2.4]; p.elA = ara([-1.1, 2.6], [-1.25, 0.15], q); p.elTipA = 'acik'; p.elAciA = derece(-8); seytanI(ctx, t, SYT, p, { a });
    isikli(ctx, g => { arkaDur(g, ADA, 250, 1800, 146, t, 0.5, { elB: [0.86, 1.2] }); baltaI(g, 250 + 0.8 * 146, 1800 - 4.7 * 146, 0.5, 1.3); }, IGA); yakinToz(ctx, t, k, '#ffb870', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'iceri', p: [540, 1000], g: 0.9, s: 0.95 } }),
  // 5. "Ben bu ağacı keseceğim." Kesersin, kesemezsin: balta ikisinin arasında gider gelir
  plan(9.46, 12.42, (u, t) => kamYol(t, [[9.0, 430, 960, 1.42, 0.01], [10.4, 460, 980, 1.3], [11.0, 540, 1080, 1.06], [12.9, 540, 1060, 1.12, -0.01]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'aksam' }); const V = (a, b) => gc(t, a, b), g0 = V(10.38, 10.6), sx = g0 * (-62 * V(10.44, 10.75) + 124 * V(10.96, 11.25) - 124 * V(11.44, 11.7) + 124 * V(11.86, 12.15)); const xs = 790 + sx * 0.8, xa = 292 + sx * 0.8, z = 1610, bx = 540 + sx, by = 1150;
    const ps = dur(xs, z, 122, t, 1.3); ps.egim = sx * 0.07; ps.elB = [1.15, 2.4]; ps.elA = ara([-1.3, 1.2], hedef(ps, 1, bx + 96, by + 4), g0); ps.elTipA = g0 > 0.5 ? 'yumruk' : 'acik'; seytanI(ctx, t, SYT, ps);
    isikli(ctx, g => { golge(g, xa, z + 6, 200, 0.4); const p = dur(xa, z, 116, t, 0.4); p.egim = sx * 0.07; p.don = 1; yuz(p, 'acik', [0.7, 0], -0.1, 0.8, 0); kon(p, t, S_A, -0.2); p.elA = [-1.1, 2.5]; p.elB = ara([0.86, 0.95], hedef(p, 1, bx - 96, by), g0); nefes(p, t); insanCiz(g, ADM, p, t); const [X, Y] = elYeri(p, p.elB); baltaI(g, X + g0 * 60, Y, kar(0.62, 1.57, g0), 1.02); elCiz(g, ADM, p.R, [X, Y], 1, 'yumruk', t, 0); }, IGA);
    if (g0 > 0.5) { const [X, Y] = elYeri(ps, ps.elA); ctx.fillStyle = '#1c0c34'; ctx.beginPath(); ctx.arc(X, Y, 25, 0, 7); ctx.fill(); dumanI(ctx, t, X, Y + 40, 110, 120, 5, 0.8, '#2a1640', 4); } yakinToz(ctx, t, k, '#ffb870', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 6. el ense: kavrar, şeytanı yere serer
  plan(12.42, 14.84, (u, t) => { const s = t > 13.98 && t < 14.5 ? 13 * (1 - (t - 13.98) / 0.52) * Math.sin(t * 60) : 0; const q = kamYol(t, [[12.0, 540, 1010, 1.16, 0.02], [13.6, 560, 1030, 1.24, -0.02], [15.3, 560, 1130, 1.14]]); q.hy += s; return q; }, (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'aksam' }); const y = gc(t, 12.55, 13.05), f = Math.pow(aralik(t, 13.42, 14.0), 1.7), sx = 24 * Math.sin((t - 13) * 7) * gc(t, 13.0, 13.2) * (1 - f); golge(ctx, 620, 1740, 460 * f, 0.4 * f);
    if (f <= 0) bogus(ctx, t, y, sx, IGA); else { const adm = () => isikli(ctx, g => { const p = kisiG(g, ADM, 400, 1620, 118, t, 0.4, q => { q.egim = 15 * Math.sin(Math.PI * Math.min(1, f * 1.1)) + 4; q.don = 1; yuz(q, 'yari', [0.8, 0.4], -0.2, 1, -0.2); const r = gc(t, 14.05, 14.5); q.elB = ara([2.0, 0.7 + f * 1.2], [1.05, 2.4], r); q.elA = ara([1.1, 1.3 + f], [-1.05, 2.4], r); }); }, IGA); adm(); ctx.save(); ctx.translate(kar(780, 250, f), kar(1600, 1730, f) - 260 * Math.sin(Math.PI * f) * (1 - f * 0.4)); ctx.rotate(1.46 * f); ctx.translate(-780, -1600); const p = dur(672 + 108 * f, 1610, 116, t, 1.3); p.elA = [-1.5, 0.2 - f]; p.elB = [1.7, 0.6 - f]; p.elTipA = p.elTipB = 'acik'; seytanI(ctx, t, SYT, p); ctx.restore(); }
    tozHalka(ctx, 660, 1720, aralik(t, 13.97, 14.95), 1.3, '#d8a878'); yakinToz(ctx, t, k, '#ffb870', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [1, 0], renk: '#4a2430', s: 0.7 } }),
  // 7. balta havada: tam vuracakken
  plan(14.84, 17.04, KM(540, 1010, 1.06, 960, { zoom: 0.14, dy: 26 }), (ctx, t, u, k) => {
    cinB(ctx, 'aksam', 9, 700, 1010, 1.25); huzme(ctx, t, 0.5, 260, '#ffc070'); const v = gc(t, 15.0, 15.75), in_ = gc(t, 16.35, 16.75), a = kar(kar(1.2, -0.5, v), -0.05, in_); isikli(ctx, g => { golge(g, 540, 1536, 330, 0.4); const p = kisiG(g, ADM, 540, 1540, 122, t, 0.4, q => { yuz(q, 'acik', [0, 0.9], -0.2, 1, -0.4); q.basEgim = 4; q.elA = ara([-0.5, 1.4], [-0.34, -2.05 + 0.3 * in_], v); q.elB = ara([0.6, 1.2], [0.36, -2.3 + 0.3 * in_], v); q.elTipA = q.elTipB = 'yumruk'; }); const [X, Y] = elYeri(p, [0, -2.2 + 0.3 * in_ + 3.4 * (1 - v)]); baltaI(g, X, Y, a, 1.14, gc(t, 15.7, 15.95) * (1 - gc(t, 16.2, 16.5))); elCiz(g, ADM, p.R, elYeri(p, p.elA), -1, 'yumruk', t, 0); elCiz(g, ADM, p.R, elYeri(p, p.elB), 1, 'yumruk', t, 0); }, IGA);
    ctx.save(); ctx.translate(330, 1720); ctx.rotate(1.5); const q = dur(0, 330, 112, t, 1.1); q.elA = [-1.5, -0.6]; q.elB = [1.5, -0.4]; q.elTipA = q.elTipB = 'acik'; seytanI(ctx, t, SYT, q); ctx.restore(); yakinToz(ctx, t, k, '#ffb870', 0.4, 18);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.7 } }),
  // 8. yerdeki karaltı ellerini kaldırır: "Dur dur, bir dakika! Bak, seninle anlaşabiliriz."
  plan(17.04, 19.12, (u, t) => kamYol(t, [[16.6, 540, 1010, 1.0, -0.05], [19.6, 540, 960, 1.18, 0.02]]), (ctx, t, u, k) => {
    cinB(ctx, 'aksam', 12, 620, 1330, 1.5); const s = Math.sin(t * 9) * (1 - gc(t, 17.9, 18.3)), q = gc(t, 18.0, 18.5), p = bust(540, 900, 196, t, 0.9); p.egim = 7 - 4 * q; p.basEgim = -3 + 3 * Math.sin(t * 2.2); p.elA = ara([-1.35 + 0.06 * s, -0.1], [-1.25, 1.05], q); p.elB = ara([1.35 + 0.06 * s, -0.1], [1.35, 0.95], q); p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-14 - 30 * q); p.elAciB = derece(14 + 30 * q); seytanI(ctx, t, SYT, p);
    { const y = -30 + 40 * q; ctx.save(); ctx.globalAlpha = 0.55; ctx.filter = 'blur(7px)'; baltaI(ctx, 880 + 120 * q, 520 - 120 * q + y, 2.4 + 0.5 * q, 2.3); ctx.restore(); } yakinToz(ctx, t, k, '#ff9a5a', 0.34, 16);
  }, { renk: 'kor', gec: { tip: 'akis', yon: [0, 1], renk: '#3a1c2a', s: 0.75 } }),
  // 9. "Gel sen şu ağacı kesme, benim de kafamı kesme."
  plan(19.12, 21.46, (u, t) => kamYol(t, [[18.6, 600, 1080, 1.02], [21.9, 560, 1060, 1.16]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'aksam' }); const q = gc(t, 19.35, 19.75), w = gc(t, 20.2, 20.7), p = bagdas(760, 1640, 116, t, 1.2); p.egim = -4; p.basEgim = -5 + 2 * Math.sin(t * 1.6); p.elB = ara(ara([0.9, 2.0], [1.45, -0.7], q), [0.9, 2.0], w); p.elA = ara([-0.9, 2.0], [-0.5, 0.55], w); p.elTipB = 'acik'; p.elTipA = 'acik'; seytanI(ctx, t, SYT, p);
    isikli(ctx, g => { const n = gc(t, 19.4, 21.0); const p2 = kisiG(g, ADM, 310, 1620, 118, t, 0.4, z => { z.don = 1; yuz(z, 'acik', [0.8, 0.5], 0.2, 0.4 * (1 - n), -0.1); z.elB = ara([0.7, -0.9], [1.05, 1.5], n); }); const [X, Y] = elYeri(p2, p2.elB); baltaI(g, X, Y, kar(0.1, 0.7, n), 1.04); elCiz(g, ADM, p2.R, [X, Y], 1, 'yumruk', t, 0); }, IGA); yakinToz(ctx, t, k, '#ffb870', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'golgeli', w: 1100, ters: 1, renk: '#1c0f2a', s: 0.9 } }),
  // 10. dumanlı avuçta dönen altın: "Sana günlük bir altın evine getireyim."
  plan(21.46, 25.02, (u, t) => kamYol(t, [[21.0, 540, 1000, 1.0, 0.02], [25.4, 540, 900, 1.2, -0.01]]), (ctx, t, u, k) => {
    cinB(ctx, 'aksam', 16, 560, 1040, 1.5); const e = gc(t, 22.35, 23.5), y = kar(1100, 730, e) + 14 * Math.sin(t * 1.8); isinlar(ctx, 540, y, 900, 0.55 * e, t, '#ffd070'); dumanI(ctx, t, 540, 1560, 620, 760, 18, 0.9, '#2a1640', 5);
    ctx.save(); ctx.shadowColor = 'rgba(158,88,232,0.6)'; ctx.shadowBlur = 40; katman(ctx, g => kolMakro(g, SYT, 540, 1250, 0.05 * Math.sin(t), 440, 'acik', 1, t), g => { g.globalCompositeOperation = 'source-atop'; g.setTransform(ctx.getTransform()); const q = g.createLinearGradient(0, 960, 0, 1700); q.addColorStop(0, 'rgba(86,48,120,0.8)'); q.addColorStop(0.4, 'rgba(30,14,54,0.93)'); q.addColorStop(1, 'rgba(10,4,24,1)'); g.fillStyle = q; g.fillRect(-400, 0, 1900, 2300); if (e > 0) { g.globalAlpha = 0.6 * e; hale(g, 540, 1010, 460, '#ffc860', 0.9); } }); ctx.restore(); dumanI(ctx, t + 2, 540, 1720, 560, 460, 12, 0.95, '#1a0c30', 9);
    if (e > 0) { isikHale(ctx, 540, y, 420, 0.8 * e, '#ffd060'); const c = Math.cos(t * 2.6); ctx.save(); ctx.translate(540, y); ctx.scale(Math.max(0.12, Math.abs(c)), 1); sikke(ctx, 0, 0, 116 * (0.4 + 0.6 * e), 0, 1, 0.5 + 0.5 * Math.sin(t * 5)); ctx.restore(); isikTane(ctx, t, 540, y + 160, 12, 420, 250, e); } yakinToz(ctx, t, k, '#ffd070', 0.4, 20);
  }, { renk: 'kor', gec: { tip: 'iceri', p: [760, 1180], g: 1.1, s: 0.95 } }),
  // 11. adam düşünür, düşünür, düşünür
  plan(25.02, 27.64, (u, t) => kamYol(t, [[24.6, 560, 980, 1.0, 0.015], [28.1, 520, 930, 1.17, -0.015]]), (ctx, t, u, k) => {
    cinB(ctx, 'aksam', 13, 420, 900, 1.3); const b = t < 25.9 ? [-0.7, -0.5] : t < 26.6 ? [0.75, -0.6] : [0, -0.9]; for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.9, z = Math.sin(a), X = 540 + 440 * Math.cos(a), Y = 640 + 120 * z + 40 * Math.sin(t + i * 2); if (z < 0) { ctx.save(); ctx.globalAlpha = 0.65; ctx.translate(X, Y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(t * 2 + i))), 1); sikke(ctx, 0, 0, 34 + 12 * z, 0, 1, 0.4); ctx.restore(); } }
    isikli(ctx, g => { bustG(g, ADM, 540, 860, 190, t, 0.4, q => { yuz(q, 'acik', b, 0.9, 0.1, -0.05); q.basEgim = 5 * Math.sin((t - 25) * 2.4); q.elB = [0.36, 0.42]; q.elTipB = 'yumruk'; q.elA = [-0.3, 1.9]; }); }, IGA); for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.9, z = Math.sin(a), X = 540 + 440 * Math.cos(a), Y = 640 + 120 * z + 40 * Math.sin(t + i * 2); if (z >= 0) { isikHale(ctx, X, Y, 110, 0.5, '#ffd060'); ctx.save(); ctx.translate(X, Y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(t * 2 + i))), 1); sikke(ctx, 0, 0, 38 + 16 * z, 0, 1, 0.6); ctx.restore(); } }
  }, { renk: 'altin', gec: { tip: 'altin', p: [540, 830], s: 1.1 } }),
  // 12. bir yıl odun kesmek: dört mevsim, artan odun yığını
  plan(27.64, 30.24, (u, t) => kamYol(t, [[27.2, 560, 1100, 1.0], [30.7, 560, 1070, 1.12]]), (ctx, t, u, k) => {
    const M = [['gun', CCK_], ['gun', YSL], ['aksam', GUZD], ['gun', KISR_]], T0 = 27.8, d = 0.56, f = sinirla((t - T0) / d, 0, 3.999), i = Math.floor(f), g0 = i ? yumusak(aralik(f - i, 0, 0.45)) : 1; if (g0 < 1) tepeDs(ctx, t, k, { v: M[i - 1][0], ren: M[i - 1][1] }); ctx.save(); if (g0 < 1) { ctx.beginPath(); ctx.moveTo(-400, -300); ctx.lineTo(kar(-500, 2100, g0), -300); ctx.lineTo(kar(-900, 1700, g0), 2300); ctx.lineTo(-400, 2300); ctx.closePath(); ctx.clip(); } tepeDs(ctx, t, k, { v: M[i][0], ren: M[i][1] }); ctx.restore();
    if (i === 3) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; const r = rastgele(4); for (let j = 0; j < 90; j++) { const X = (r() * 1200 + 30 * Math.sin(t + j)) - 60, Y = (r() * 1900 + t * (160 + 120 * r())) % 1900; ctx.beginPath(); ctx.arc(X, Y, 3 + 5 * r(), 0, 7); ctx.fill(); } } else if (i === 2) guzYel(ctx, t, 40); else if (i === 0) tacYaprakDus(ctx, t, 20);
    isikli(ctx, g => { odunI(g, 880, 1660, 1.12, 3 + Math.floor(f * 4.6)); kutukI(g, 640, 1650, 1.05); const c = ((t - 27.7) / 0.56) % 1, v = c < 0.6 ? yumusak(c / 0.6) : 1 - Math.pow((c - 0.6) / 0.4, 2.2); const p = kisiG(g, ADM, 400, 1640, 112, t, 0.4, q => { q.don = 1; yuz(q, 'yari', [0.7, 0.6], 0.1, 0.5, -0.2); q.egim = 9 * (1 - v); q.elB = ara([1.6, 1.5], [0.5, -1.7], v); q.elA = ara([0.8, 1.7], [0.0, -1.5], v); }); const [X, Y] = elYeri(p, p.elB); baltaI(g, X, Y, kar(1.7, -0.5, v), 1.0); elCiz(g, ADM, p.R, [X, Y], 1, 'yumruk', t, 0); elCiz(g, ADM, p.R, elYeri(p, p.elA), -1, 'yumruk', t, 0); }, IG.gun);
  }, { renk: 'gun', gec: { tip: 'yaprak', ren: ['#ffd873', '#eaa038', '#c2662a', '#ffc0cf', '#7bb04a'], s: 1.0 } }),
  // 13. "Bu adam günde bir altın diyor": altınlar birer birer dizilir
  plan(30.24, 31.66, KM(540, 960, 1.0, 960, { zoom: 0.14, don: 0.012 }), (ctx, t, u, k) => {
    cinB(ctx, 'aksam', 20, 760, 900, 1.6); kararti(ctx, 0.36, '40,14,30'); isinlar(ctx, 540, 900, 1100, 0.7, t, '#ffc860'); [[240, 1090, 30.2], [440, 930, 30.45], [640, 770, 30.7], [840, 610, 30.95]].forEach(([x, y, a], i) => { const v = yumusakGeriAt(aralik(t, a, a + 0.4)); if (v <= 0) return; isikHale(ctx, x, y, 220, 0.6 * v, '#ffd060'); ctx.save(); ctx.translate(x, y - 260 * (1 - v)); ctx.scale(kar(0.2, 1, v) * (0.9 + 0.1 * Math.cos(t * 3 + i)), 1); sikke(ctx, 0, 0, 96 * Math.max(0.01, v), 0, 1, 0.5 + 0.5 * Math.sin(t * 5 + i)); ctx.restore(); }); yakinToz(ctx, t, k, '#ffd070', 0.5, 22);
  }, { renk: 'altin', gec: { tip: 'serit', s: 0.9 } }),
  // 14. "Tamam": el sıkışırlar; güneş arkalarında batar
  plan(31.66, 33.46, (u, t) => kamYol(t, [[31.2, 540, 1040, 1.02], [33.9, 540, 1080, 1.24]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); isinlar(ctx, 250, 985, 900, 0.4, t, '#ffb860'); const e = gc(t, 31.75, 32.3), s = 12 * Math.sin((t - 32.3) * 11) * gc(t, 32.3, 32.45) * (1 - gc(t, 33.0, 33.3)), hx = 540, hy = 1175 + s, ps = dur(770, 1610, 122, t, 1.3); ps.egim = -4; ps.elB = [1.15, 2.4]; ps.elA = ara([-1.1, 2.4], hedef(ps, 1, hx + 20, hy), e); ps.elTipA = 'yumruk'; seytanI(ctx, t, SYT, ps);
    isikli(ctx, g => { golge(g, 310, 1616, 200, 0.4); const p = dur(310, 1610, 116, t, 0.4); p.don = 1; p.egim = 3; yuz(p, 'acik', [0.8, 0], 0.4, 0, 0.3); kon(p, t, S_A, 0.4); p.elA = [-1.0, 2.6]; p.elB = ara([1.0, 2.5], hedef(p, 1, hx - 16, hy), e); nefes(p, t); insanCiz(g, ADM, p, t); }, IGA); if (e > 0.9) { ctx.fillStyle = '#1c0c34'; ctx.beginPath(); ctx.ellipse(hx + 16, hy + 2, 30, 24, 0.2, 0, 7); ctx.fill(); dumanI(ctx, t, hx + 30, hy + 60, 140, 150, 7, 0.75, '#2a1640', 4); isikHale(ctx, hx, hy, 160, 0.35 * gc(t, 32.3, 32.5), '#ff9a4a'); } yakinToz(ctx, t, k, '#ffb870', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'disari', p: [540, 900], g: 0.8, s: 0.85 } }),
  // 15. eşikte altınlar: geceler ağır ağır gündüze döner, yığın büyür
  plan(33.46, 37.3, (u, t) => kamYol(t, [[33.0, 540, 1120, 1.1], [35.4, 540, 1180, 1.32], [37.7, 540, 1160, 1.2]]), (ctx, t, u, k) => {
    const N = [[33.1, 1], [33.85, 1], [34.35, 0], [34.75, 0], [35.25, 1], [35.55, 1], [36.1, 0], [40, 0]]; let n = 0; for (let i = 0; i < N.length - 1; i++) if (t >= N[i][0] && t < N[i + 1][0]) n = kar(N[i][1], N[i + 1][1], yumusak(aralik(t, N[i][0], N[i + 1][0]))); const v = gc(t, 36.8, 37.1);
    if (n < 0.99) koyEvDs(ctx, t, k, { v: 'gun' }); if (n > 0.01) gorun(ctx, n, c => koyEvDs(c, t, k, { v: 'gece' })); const say = t < 34.28 ? 0 : t < 35.08 ? 1 : t < 35.55 ? 2 : t < 36.25 ? 2 + (t - 35.55) / 0.55 * 26 : t < 36.3 ? 28 : Math.min(62, 28 + (t - 36.3) / 0.55 * 34), m = Math.floor(Math.min(say, t < 36.3 ? 28 : 62)); isikHale(ctx, 540, 1310, 200 + 3 * m, Math.min(0.75, 0.2 + m * 0.02) * (m ? 1 : 0), '#ffd060');
    isikli(ctx, g => { kisiG(g, ADM, 246, 1580, 104, t, 0.4, q => { const c = gc(t, 34.3, 34.7); q.don = 1; yuz(q, t > 35.9 ? 'mutlu' : 'acik', [0.8, 0.6], 0.8, 0, 0.6 + 0.4 * c); q.elA = ara([-0.95, 2.6], [-0.5, 1.4], c); q.elB = ara([0.95, 2.6], [0.5, 1.4], c); }); }, igKar(IG.gun, IGM, n)); if (m > 0) { if (m < 3) for (let i = 0; i < m; i++) { const d = i ? gc(t, 35.08, 35.3) : gc(t, 34.28, 34.5); sikke(ctx, 505 + i * 72, 1326 - 220 * (1 - d) * (1 - d), 27, 0, 0.62, 0.6 + 0.4 * Math.sin(t * 6)); } else altinYigini(ctx, 540, 1336, 60 + 1.7 * m, 30 + 1.5 * m, m, 12, t, 21); if (m > 2) isikTane(ctx, t, 540, 1330, 12, 260, 160, 0.9); } yakinToz(ctx, t, k, '#ffe0a0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'altin', p: [540, 960], s: 1.05 } }),
  // 16. altın kesilir: eşikte kalan son altın kuru yaprağa döner, rüzgâr alır götürür
  plan(37.3, 38.46, KM(540, 960, 1.0, 960, { zoom: 0.08 }), (ctx, t, u, k) => {
    evB(ctx, 'aksam', 3, 540, 1180, 2.1); const e = gc(t, 37.45, 37.85), r = Math.pow(aralik(t, 37.95, 38.8), 1.8), X = 540 + 900 * r, Y = 1222 - 300 * r + 40 * Math.sin(r * 9); golge(ctx, X, 1262, 110 * (1 - r), 0.4 * (1 - r)); if (e < 1) gorun(ctx, 1 - e, c => { isikHale(c, 540, 1215, 220, 0.6, '#ffd060'); sikke(c, 540, 1215, 74, 0, 0.7, 0.6); }); gorun(ctx, e, c => yaprakKuru(c, X, Y, 1.7, 0.2 + r * 7)); guzYel(ctx, t * 1.6, 26, 0.8);
  }, { renk: 'soguk', gec: { tip: 'toz', renk: '#c9a070', s: 0.9 } }),
  // 17. evin önünde bekler: "Herhalde birikmiş halde getirecek"
  plan(38.46, 41.54, (u, t) => kamYol(t, [[38.0, 540, 1080, 1.04], [42.0, 510, 1000, 1.2]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { oturG(g, ADM, 480, 1610, 116, t, 0.4, q => { yuz(q, 'acik', t < 40.1 ? [0.8 * Math.sin((t - 38.4) * 1.9), 0] : [0.6, -0.8], 0.7, 0, 0.2); kon(q, t, S_A, 0.4); q.elA = [-0.55, 2.2]; q.elB = [0.55, 2.2]; }); }, IGA); dusBalon(ctx, 760, 690, 210, 180, 590, 960, gc(t, 40.1, 40.5) * (1 - gc(t, 41.35, 41.6)), g => { g.save(); torbaCiz(g, -4, 74, 0.92, { a: 1, dolu: 1, t }); for (const [x, y, r] of [[-104, 82, 24], [98, 86, 26], [132, 62, 20], [-136, 64, 19]]) sikke(g, x, y, r, 0, 0.62, 0.5); g.restore(); }); yakinToz(ctx, t, k, '#ffb870', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 18. gece hâlâ bekler: "Şeytan da olsa sözünü tutar"
  plan(41.54, 43.86, (u, t) => kamYol(t, [[41.1, 560, 960, 1.0, -0.012], [44.3, 520, 930, 1.15, 0.01]]), (ctx, t, u, k) => {
    evB(ctx, 'gece', 11, 640, 960, 1.35); isikli(ctx, g => { bustG(g, ADM, 520, 880, 186, t, 0.4, q => { yuz(q, 'acik', [0.5, -0.1], 0.6, 0, 0.2); kon(q, t, S_A, 0.2); q.basEgim = 4 * Math.sin(t * 2.4); const c = gc(t, 41.8, 42.3); q.elB = ara([0.95, 2.6], [1.8, 0.95], c); q.elTipB = 'acik'; q.elAciB = derece(34 * c); }); }, IGM); isikHale(ctx, 980, 520, 460, 0.4, '#ffb850'); yakinToz(ctx, t, k, '#ffd08a', 0.35, 18);
  }, { renk: 'mum', gec: { tip: 'daire', p: [725, 830], r0: 70, s: 0.95 } }),
  // 19. şafakta yola bakar; altınlar gelecek gibi değil
  plan(43.86, 46.0, KM(540, 1020, 1.04, 960, { zoom: 0.1, dy: 20 }), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'safak' }); sisKat(ctx, t, 1180, 240, 0.7, '#fff0e4', 20); isikli(ctx, g => { const d = gc(t, 45.0, 45.7); arkaDur(g, ADA, 540, 1680, 124, t, 0.4, { basEgim: 6 * Math.sin((t - 43.6) * 2.2) * (1 - d) + 3 * d, egim: 0, elA: ara([-1.15, 1.3], [-1.0, 2.95], d), elB: ara([1.15, 1.3], [1.0, 2.95], d) }); }, IG.soguk); guzYel(ctx, t, 16, 0.8);
  }, { renk: 'soguk', gec: { tip: 'sayfa', s: 1.0 } }),
  // 20. öfkeyle baltasını kapar: "Ben bu şeytanın ağacını kesmez miyim şimdi?"
  plan(46.0, 48.94, (u, t) => kamYol(t, [[45.6, 600, 1120, 1.08, 0.012], [47.0, 520, 1040, 1.3], [49.4, 510, 990, 1.46, -0.012]]), (ctx, t, u, k) => {
    koyEvDs(ctx, t, k, { v: 'aksam' }); const e = gc(t, 46.35, 46.7), w = gc(t, 46.7, 47.1), s = 3 * Math.sin(t * 20) * gc(t, 47.2, 47.5); isikli(ctx, g => { kutukI(g, 830, 1640, 1.3); if (e < 0.5) baltaI(g, 836, 1420, 2.5, 1.0); const p = kisiG(g, ADM, 500, 1640, 112, t, 0.4, q => { yuz(q, 'acik', [0.1, 0], -0.4, 1, -0.5); kon(q, t, S_A, -0.6); q.basEgim = s * 0.5; q.elB = ara(ara([0.95, 2.6], [2.5, 1.95], gc(t, 46.0, 46.4)), [0.95, 0.6], w); q.elA = ara([-0.95, 2.6], [-1.02, 2.1], w); }); if (e >= 0.5) { const [X, Y] = elYeri(p, p.elB); baltaI(g, X, Y, kar(2.3, 0.25, w) + s * 0.006, 1.02, gc(t, 47.1, 47.3) * (1 - gc(t, 47.5, 47.9))); elCiz(g, ADM, p.R, [X, Y], 1, 'yumruk', t, 0); } }, Object.assign({}, IGA, { isik: '#ff8a50' })); guzYel(ctx, t * 1.5, 34, 0.9, ['#c2562a', '#e08a38', '#8a3a24']);
  }, { renk: 'kor', gec: { tip: 'golgeli', w: 1000, renk: '#2a0e14', s: 0.85 } }),
  // 21. gece; ağacın önünde karaltı bu kez daha büyüktür: "Ağacı keseceğim!"
  plan(48.94, 51.5, (u, t) => kamYol(t, [[48.5, 640, 1060, 1.16], [50.4, 600, 1060, 1.0], [52.0, 540, 1050, 1.1]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gece' }); sisKat(ctx, t, 1440, 260, 0.55, '#7a8ac8', 26); const p = dur(730, 1620, 150, t, 0.8); p.basEgim = -4; p.elA = [0.5, 1.5]; p.elB = [-0.4, 1.7]; if (t > 50.1) { const q = gc(t, 50.1, 50.5); p.elA = ara([0.5, 1.5], [-1.3, 1.2], q); p.elTipA = 'acik'; } seytanI(ctx, t, SYT, p);
    isikli(ctx, g => { const a = gc(t, 49.6, 50.5), x = kar(-60, 250, a); const q = kisiG(g, ADM, x, 1640, 114, t, 0.4, z => { z.don = 1; yuz(z, 'acik', [0.8, -0.3], -0.3, 1, -0.4); kon(z, t, S_A, -0.5); z.elB = [0.86, 0.95]; z.egim = 3 * Math.sin(t * 9) * (1 - a); }); const [X, Y] = elYeri(q, q.elB); baltaI(g, X, Y, 0.62, 1.04); elCiz(g, ADM, q.R, [X, Y], 1, 'yumruk', t, 0); }, IGG); yakinToz(ctx, t, k, '#a8b8ff', 0.3, 16);
  }, { renk: 'gece', gec: { tip: 'akis', yon: [1, 0], renk: '#180e24', s: 0.85 } }),
  // 22. birbirlerine girerler
  plan(51.5, 53.12, (u, t) => { const q = kamYol(t, [[51.1, 540, 1040, 1.1, 0.03], [53.5, 560, 1050, 1.3, -0.03]]); q.hx += 5 * Math.sin(t * 31); q.hy += 4 * Math.sin(t * 37); return q; }, (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gece' }); bogus(ctx, t, gc(t, 51.35, 51.7), 60 * Math.sin((t - 51.5) * 6.4), IGG, {}, { R: 146 }); dumanI(ctx, t * 2.4, 540, 1660, 760, 420, 16, 0.75, '#6a6a94', 6); for (let i = 0; i < 3; i++) tozHalka(ctx, 540, 1610, ((t - 51.4 + i * 0.33) % 1), 0.9, '#8a86b0');
  }, { renk: 'gece', gec: { tip: 'toz', renk: '#5a5488', s: 0.7 } }),
  // 23. bu sefer adam aşağıda, şeytan yukarıda
  plan(53.12, 55.5, (u, t) => { const s = t > 53.75 && t < 54.25 ? 13 * (1 - (t - 53.75) / 0.5) * Math.sin(t * 60) : 0, q = kamYol(t, [[52.7, 540, 1050, 1.12], [55.9, 540, 985, 1.0, 0.01]]); q.hy += s; return q; }, (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gece' }); const f = Math.pow(aralik(t, 53.15, 53.78), 1.6), y = gc(t, 53.9, 54.7); const vr = 14 * Math.max(0, Math.sin((t - 54.6) * 9)) * gc(t, 54.6, 54.8); const p = dur(kar(700, 640, y), kar(1620, 1560, y), kar(146, 172, y), t, 1.3); p.egim = kar(-14, -7, y) - vr * 0.2; p.basEgim = -8; p.elA = [-1.3, 1.5 + vr * 0.03]; p.elB = [1.2, -0.7 + vr * 0.09]; p.elTipB = 'yumruk'; seytanI(ctx, t, SYT, p);
    isikli(ctx, g => { golge(g, 480, 1770, 460 * f, 0.45); g.save(); g.translate(kar(420, 800, f), kar(1650, 1690, f) - 220 * Math.sin(Math.PI * f)); g.rotate(-1.42 * f); const q = dur(kar(0, 190 / 1, f), 0 + 90 * f, 114, t, 0.4); q.x = kar(0, 30, f); q.y = kar(-5.86 * 114, -3.3 * 114, f); yuz(q, t > 54.5 ? 'kapali' : 'genis', [0, -0.4], 0.8, 0.3, -0.6); q.agiz = { acik: 0.2, gulum: -0.5 }; q.elA = [-1.3, 0.3]; q.elB = [1.25, 0.2]; q.elTipA = q.elTipB = 'acik'; insanCiz(g, ADM, q, t); g.restore(); }, IGG); tozHalka(ctx, 480, 1740, aralik(t, 53.75, 54.8), 1.3, '#8a86b0'); dumanI(ctx, t, 640, 1700, 640, 340, 10, 0.7, '#1a0c30', 5);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.6 } }),
  // 24. yerde: "Bu hal nasıl oldu? Nasıl oldu da sen benden kuvvetli şekilde üste çıktın?"
  plan(55.5, 58.96, (u, t) => kamYol(t, [[55.0, 540, 1000, 1.02, 0.05], [59.4, 540, 940, 1.2, 0.02]]), (ctx, t, u, k) => {
    cinB(ctx, 'gece', 11, 560, 1420, 1.6); kararti(ctx, 0.2 + 0.05 * Math.sin(t * 2), '14,8,40'); isikli(ctx, g => { bustG(g, ADM, 540, 900, 192, t, 0.4, q => { yuz(q, 'genis', [0.2, -0.8], 1, 0, -0.3); kon(q, t, S_A, -0.4); q.egim = -5; q.basEgim = 4 * Math.sin(t * 1.9); const c = gc(t, 56.6, 57.1); q.elA = ara([-1.1, 2.2], [-1.85, 1.0], c); q.elB = ara([1.1, 2.2], [1.85, 1.0], c); q.elTipA = q.elTipB = 'acik'; q.elAciA = derece(-30); q.elAciB = derece(30); }); }, IGG); dumanI(ctx, t, 540, 420, 1200, 520, 14, 0.8, '#140828', 6); yakinToz(ctx, t, k, '#a8b8ff', 0.26, 14);
  }, { renk: 'gece', gec: { tip: 'iceri', p: [420, 1300], g: 0.9, s: 0.85 } }),
  // 25. karaltı eğilip anlatır: "Sen ilk geldiğinde…"
  plan(58.96, 60.3, KM(540, 960, 1.04, 960, { zoom: 0.1, don: -0.014 }), (ctx, t, u, k) => {
    cinB(ctx, 'gece', 10, 760, 860, 1.2); const p = bust(540, 850, 214, t, 0.9); p.egim = -3; p.basEgim = 4 * Math.sin(t * 1.5); const q = gc(t, 59.1, 59.6); p.elA = ara([-1.0, 2.4], [-1.8, 0.7], q); p.elTipA = 'acik'; p.elAciA = derece(-30); p.elB = [1.1, 2.2]; seytanI(ctx, t, SYT, p); yakinToz(ctx, t, k, '#c898ff', 0.3, 16);
  }, { renk: 'gece', gec: { tip: 'akis', yon: [0, -1], renk: '#12081e', s: 0.75 } }),
  // 26. hatıra: gönlünde ihlas ışığı, Allah için gelmişti
  plan(60.3, 63.42, (u, t) => kamYol(t, [[59.9, 640, 1080, 1.0], [63.9, 470, 1010, 1.34]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'safak', mum: 0 }); const a = gc(t, 60.6, 61.7), x = 400, z = 1610, R = 116; isinlar(ctx, x, z - 4.6 * R, 1000, 0.62 * a, t, '#ffe2a0'); isikli(ctx, g => { const p = kisiG(g, ADM, x, z, R, t, 0.4, q => { yuz(q, 'acik', [0.2, -0.5], 0.5, 0, 0.45); q.elB = [0.86, 0.95]; q.elA = ara([-0.95, 2.6], [0.05, 1.25], a); q.elTipA = 'acik'; q.elAciA = derece(62 * a); }); omBalC(g, ADM, p, t); }, IG.nur); gonulI(ctx, x, z - 4.55 * R, 78, a, t); isikTane(ctx, t, x, z - 300, 16, 760, 260, a); nurYer(ctx, x, z, 420, 0.6 * a); tacYaprakDus(ctx, t, 12);
  }, { renk: 'nur', gec: { tip: 'murekkep', s: 1.1 } }),
  // 27. ihlasın gücü: ışık dalgası karaltıyı savurur
  plan(63.42, 65.8, (u, t) => kamYol(t, [[63.0, 540, 1050, 1.16], [66.2, 560, 1070, 1.0]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'safak', mum: 0 }); const a = gc(t, 63.7, 64.5), x = 330, z = 1610, R = 118, r = 1100 * a; const p = dur(780 + 150 * a, z, 124, t, 1.3); p.egim = 26 * a; p.basEgim = 12 * a; p.elA = [-1.5, 0.3]; p.elB = [1.6, 0.2 - 0.5 * a]; p.elTipA = p.elTipB = 'acik'; seytanI(ctx, t, SYT, p, { a: 1 - gc(t, 64.5, 65.6) }); isinlar(ctx, x, z - 4.6 * R, 1200, 0.75, t, '#ffe2a0');
    if (a > 0 && a < 1) { ctx.save(); ctx.globalCompositeOperation = 'screen'; for (const [w, q] of [[90, 0.2], [34, 0.45], [9, 0.95]]) { ctx.strokeStyle = `rgba(255,226,150,${q * (1 - a)})`; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, z - 4.6 * R, r, 0, 7); ctx.stroke(); } ctx.restore(); } isikli(ctx, g => { const c = gc(t, 63.5, 64.0); const q = kisiG(g, ADM, x, z, R, t, 0.4, w => { w.don = 1; yuz(w, 'acik', [0.7, 0], 0.2, 0.3, 0.35); w.elA = [-1.0, 2.6]; w.elB = ara([1.0, 2.5], [2.3, 0.5], c); w.elTipB = 'acik'; w.elAciB = derece(20); }); }, IG.nur); gonulI(ctx, x, z - 4.55 * R, 96, 1, t); isikTane(ctx, t, x + 80, z - 250, 18, 800, 340, 1); nurYer(ctx, x, z, 460, 0.7);
  }, { renk: 'nur', gec: { tip: 'daire', p: [370, 1020], r0: 110, s: 0.95 } }),
  // 28. şimdi: gönlündeki ışığın yerinde altın
  plan(65.8, 67.86, (u, t) => kamYol(t, [[65.4, 540, 1000, 1.0, 0.01], [68.3, 540, 1010, 1.2]]), (ctx, t, u, k) => {
    cinB(ctx, 'gece', 11, 420, 960, 1.3); const e = gc(t, 66.4, 66.9); isikli(ctx, g => { bustG(g, ADM, 540, 790, 176, t, 0.4, q => { yuz(q, 'acik', [0, 0.9], 0.6, 0, -0.4); q.basEgim = 5; q.elA = [-0.62, 2.1]; q.elB = [0.62, 2.1]; q.elTipA = q.elTipB = 'acik'; }); }, IGG); const Y = 1115; isikHale(ctx, 540, Y, 240, 0.4 + 0.3 * e, '#c89038'); ctx.save(); ctx.translate(540, Y); ctx.scale(Math.max(0.14, Math.abs(Math.cos((t - 66.7) * 2.2))), 1); sikke(ctx, 0, 0, 92 * (0.6 + 0.4 * e), 0, 1, 0.3); ctx.restore(); const r = rastgele(5); for (let i = 0; i < 14; i++) { const x = 220 + r() * 640, v = ((t * 0.55 + r()) % 1); ctx.save(); ctx.globalAlpha = 0.9 * Math.sin(Math.PI * v); sikke(ctx, x, 1100 + 640 * v * v, 24, r() * 3, 0.4 + 0.5 * Math.abs(Math.sin(t * 5 + i)), 0.4); ctx.restore(); } yakinToz(ctx, t, k, '#c89a50', 0.26, 14);
  }, { renk: 'gece', gec: { tip: 'altin', p: [330, 1070], s: 1.05 } }),
  // 29. güçsüz: dizlerinin üstünde; ağacın ardında dev gibi yükselen karaltı
  plan(67.86, 70.9, (u, t) => kamYol(t, [[67.4, 600, 1180, 1.34], [71.4, 560, 1010, 0.98]]), (ctx, t, u, k) => {
    cinarDs(ctx, t, k, { v: 'gece', mum: 0 }); const p = dur(730, 1700, 196, t, 0.8); p.basEgim = -6 + 2 * Math.sin(t); p.egim = -3; p.elA = [-1.5, 0.9]; p.elB = [1.5, 0.9]; p.elTipA = p.elTipB = 'acik'; seytanI(ctx, t, SYT, p, { a: 0.92 * gc(t, 67.6, 69.2) }); sisKat(ctx, t, 1480, 300, 0.7, '#6a78b8', 26);
    isikli(ctx, g => { baltaI(g, 660, 1690, 1.75, 1.0); duada(g, ADM, 330, 1660, 108, t, 0.4); const q = cokmus(330, 1660, 108, t, 0.4); yuz(q, 'yari', [0.1, 0.9], 0.7, 0, -0.5); q.basEgim = 9 + Math.sin(t * 1.3); q.egim = 4; q.elA = [-0.7, 2.5]; q.elB = [0.7, 2.5]; nefes(q, t, 1.6); insanCiz(g, ADM, q, t); }, IGG); yakinToz(ctx, t, k, '#a8b8ff', 0.3, 16);
  }, { renk: 'gece', gec: { tip: 'serit', renk: '#9a78ff', ters: 1, s: 0.95 } }),
  // 30. kapanış: gün doğar; niyetini tazeleyen adamın gönlünde ışık yeniden yanar
  plan(70.9, 77.0, (u, t) => kamYol(t, [[70.4, 620, 1120, 1.12], [77.2, 560, 1050, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); kusSuru(ctx, t, 71.4, 560, 5); const a = gc(t, 71.2, 72.4), x = 400, z = 1760, R = 110; isinlar(ctx, x, z - 4.6 * R, 900, 0.5 * a, t, '#ffe2a0'); isikli(ctx, g => { kisiG(g, ADM, x, z, R, t, 0.4, q => { yuz(q, t % 3.4 < 0.12 ? 'kapali' : 'acik', [0.1, -0.1], 0.7, 0, 0.7); q.elA = ara([-0.95, 2.6], [0.05, 1.25], a); q.elTipA = 'acik'; q.elAciA = derece(62 * a); }); }, IG.nur); gonulI(ctx, x, z - 4.55 * R, 66, a, t); isikTane(ctx, t, x, z - 300, 14, 700, 260, a); tacYaprakDus(ctx, t, 14);
  }, { renk: 'nur', gec: { tip: 'kuslar', s: 1.2 } }),
];

