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

function kalp(ctx, x, y, s, a, t = 0) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); const z = s * (1 + 0.05 * Math.sin(t * 5)); ctx.save(); ctx.globalCompositeOperation = 'screen'; hale(ctx, 0, 0, z * 5.2, '#ffd08a', 0.62 * a); hale(ctx, 0, 0, z * 2.4, '#ffe6bc', 0.6 * a); ctx.restore(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, z * 0.95); ctx.bezierCurveTo(-z * 1.5, -z * 0.1, -z * 0.9, -z * 1.15, 0, -z * 0.42); ctx.bezierCurveTo(z * 0.9, -z * 1.15, z * 1.5, -z * 0.1, 0, z * 0.95); const g = ctx.createLinearGradient(0, -z, 0, z); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#ffb9a8'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const comel = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { cok: true }; return p; };
const plan = (a, b, kam, ciz, o = {}) => Object.assign({ a, b, kam, ciz }, o);
const gc = (t, a, b) => yumusak(aralik(t, a, b));
function dur(x, zemin, R, t, faz, c = 1) { const p = kisi(x, zemin, R, t, faz, c); p.y = zemin - 5.86 * R * c; p.agiz = { acik: 0, gulum: 0.4 }; p.elTipA = p.elTipB = 'yumruk'; p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; return p; }
// yakın plan: başın ortası (x, y)
const bust = (x, y, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = y + R + 0.3 * R * c; return p; };
const cokmus = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.3 * R * c; p.bacak = { diz: true }; return p; };
const nefes = (p, t, g = 1) => { p.basY = (p.basY || 0) + 0.015 * g * Math.sin(t * 1.7); p.egim = (p.egim || 0) + 0.5 * g * Math.sin(t * 0.8); };
const el = (p, a, b, aa = 0, bb = 0, tip = 'acik') => { p.elA = a; p.elB = b; p.elTipA = p.elTipB = tip; p.elAciA = aa ? derece(aa) : undefined; p.elAciB = bb ? derece(bb) : undefined; return p; };
const dua = (p, k = 0) => { p.elA = [-0.5, 1.0 + k]; p.elB = [0.5, 1.0 + k]; p.dirA = [-1.36, 1.86 + k * 0.5]; p.dirB = [1.36, 1.86 + k * 0.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(16); p.elAciB = derece(-16); return p; };   // avuçlar göğe açık
const yuz = (p, goz, bak, yuk = 0.4, kiz = 0, gulum = 0.4, acik = 0) => { p.goz = { tip: goz, bak }; p.kas = { yuk, kiz }; p.agiz = { acik, gulum }; return p; };
const sade = (K, i = 0) => Object.assign({}, K, { ust: Object.assign({}, AD.ust, [{}, { renk: '#cdbb94', isik: '#ded0ae' }, { renk: '#ece0c6', isik: '#f8f0dc' }][i % 3]), entari: true, salvar: false, alt: ['#dccfb0', '#cdbb94', '#ece0c6'][i % 3] });
const elde = (x, y, s, o = {}) => (g, B) => torbaCiz(g, x * B, y * B, s * B / 100, o);
// ortak çizim yardımcıları (yedi video): bulanık arka planlar, duruşlar, sayaç
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.42, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: false, a: 0.24, b: 0.3, isik: '#ffe0c0', golge: '#2a2448' };
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'ba' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.3); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const dizG = (g, K, x, z, R, t, f, fn) => temel(g, K, cokmus(x, z, R, t, f), x, z, R * 1.5, t, f, p => { p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; fn && fn(p); });
// çocuk: ayakları tam zemine basar (kisiG'nin boy ayarlı hâli)
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 1.6 * K.cocuk, t, f, fn);
// dert bulutu: gri, küçük, ince yağmurlu
const dertB = (ctx, x, y, s, t, a = 1) => { if (a <= 0.01) return; const B = onbellek('dertB', 460, 300, g => { for (const [c, dy, q] of [['#4c4862', 22, 1], ['#6e6a86', 8, 0.98], ['#9a96ae', -8, 0.8], ['#c4c0d2', -24, 0.5]]) { g.filter = `blur(${c === '#4c4862' ? 5 : 8}px)`; g.fillStyle = c; for (const [X, Y, r] of [[120, 170, 48], [180, 130, 62], [250, 116, 70], [318, 142, 56], [360, 176, 42], [240, 176, 70], [170, 182, 50], [310, 182, 48]]) { g.beginPath(); g.arc(230 + (X - 230) * (0.8 + 0.2 * q), Y + dy, r * q, 0, 7); g.fill(); } } g.filter = 'none'; }); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + 6 * Math.sin(t * 1.6 + x)); ctx.scale(s, s); ctx.strokeStyle = 'rgba(120,140,190,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const v = (t * 0.9 + i * 0.37) % 1, X = -105 + i * 42; ctx.globalAlpha = a * Math.sin(Math.PI * v) * 0.8; ctx.beginPath(); ctx.moveTo(X, 60 + 80 * v); ctx.lineTo(X - 4, 80 + 80 * v); ctx.stroke(); } ctx.globalAlpha = a; ctx.drawImage(B, -230, -160); ctx.restore(); };
const yurOn = (g, K, x, z, R, t, f, hz, fn) => { const s = Math.sin(t * hz + f); return kisiG(g, K, x, z - 6 * Math.abs(s) * hz / 5, R, t, f, p => { yuz(p, 'acik', [0, -0.05], 0.6, 0, 0.3); p.egim = 1.4 * s; p.elA = [-1.02, 2.5 + 0.16 * s]; p.elB = [1.02, 2.5 - 0.16 * s]; if (fn) fn(p, s); }); };
// üstte sakin sayaç: altın numara + ad
function sayacY(ctx, t, t0, t1, no, ad, boy = 74, y = 214) { const a = yumusak(aralik(t, t0, t0 + 0.5)) * (1 - yumusak(aralik(t, t1 - 0.4, t1))); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const P = [[no, boy * 1.5, 1], [ad, boy, 0]].filter(q => q[0]), W_ = P.map(([m, b]) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; return ctx.measureText(m).width; }), bos = P.length > 1 ? 26 : 0; let x = 540 - (W_.reduce((p, q) => p + q, 0) + bos) / 2; P.forEach(([m, b, v], i) => { ctx.font = `900 ${b}px ${YAZI_TIPI}`; const Y = y + 14 * (1 - a) - (v ? 4 : 0); ctx.shadowColor = 'rgba(20,8,30,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(30,14,40,0.94)'; ctx.lineWidth = b * 0.19; ctx.strokeText(m, x, Y); ctx.shadowColor = 'transparent'; const g = ctx.createLinearGradient(0, Y - b * 0.45, 0, Y + b * 0.45); if (v) { g.addColorStop(0, '#fff0a8'); g.addColorStop(0.55, '#ffc93f'); g.addColorStop(1, '#ff9d2e'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#efe6f4'); } ctx.fillStyle = g; ctx.fillText(m, x, Y); x += W_[i] + bos; }); ctx.restore(); }
// bütün karelerin üstünde: SAYAC = [[t0, t1, numara, ad, boy], …] (her sette c_bas.js içinde)
function ekKat(ctx, t) { for (const [a, b, n, m, q] of SAYAC) sayacY(ctx, t, a, b, n, m, q); }

const BASLIK = { satir: [['İstediğin olmadı mı?', 82], ['İKİ KEZ SEVİN', 124, 1]], y: 190, son: 3.4 };
const KAP = { t0: 38.4, y: 236, satir: [['Kalbin ferahladıysa', 92], ['yolda beraber olalım', 88, 1]], ren: ['#ffb347', '#e0503a'], el: 'dedeM' };
const SAYAC = [];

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
const IMA = ARKA(KARAKTER.imam), TA1 = KARAKTER.tal1, TA2 = KARAKTER.tal2, TA3 = KARAKTER.tal3, TA4 = KARAKTER.tal4, GNC = KARAKTER.gencT, GNA = ARKA(GNC), ANH = KARAKTER.ana, YAV = KARAKTER.yavru, DEM = KARAKTER.dedeM, TOR = KARAKTER.torun, ADM = KARAKTER.adam, ADA = ADM, KMS = KARAKTER.komsuM, ESM = KARAKTER.esM, KZM = KARAKTER.kizM, Y1 = KARAKTER.yol1, Y2 = KARAKTER.yol2, Y3 = KARAKTER.yol3, Y4 = KARAKTER.yol4;
const NURI = { sol: false, a: 0.32, b: 0.36, isik: '#fff0c0', golge: '#2a2048' };
// gökten avuca inen nur tanesi: t0'da belirir, iner, avuçta soluk alır
const nurTane = (ctx, t, t0, X, Y, y0, r) => { const a = gc(t, t0, t0 + 0.35), u = gc(t, t0, t0 + 1.0); if (a <= 0) return; const x = X + 40 * Math.sin((1 - u) * 3), y = kar(y0, Y, u) + 5 * Math.sin(t * 2.2 + X), q = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2); q.addColorStop(0, `rgba(255,255,244,${a})`); q.addColorStop(0.26, `rgba(255,240,160,${a})`); q.addColorStop(0.42, `rgba(255,196,60,${0.75 * a})`); q.addColorStop(1, 'rgba(255,180,50,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill(); for (let i = 0; i < 5; i++) { const b = t * 0.9 + i * 1.257; parilti(ctx, x + Math.cos(b) * r * 2, y + Math.sin(b) * r * 1.5, r * 0.6, 0.8 * a, '#fff2b8'); } };

const CEKIMLER = [
  // 1. âlimin bahçesi: büyük âlim arkadan, talebeleri karşısında
  plan(0, 1.66, (u, t) => kamYol(t, [[-0.3, 540, 1080, 1.0], [2.2, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    alimDs(ctx, t, k, { v: 'safak' }); isikli(ctx, g => { [[TA1, 150, 0], [TA2, 340, 1], [TA4, 742, 2], [TA3, 930, 3]].forEach(([K, x, i]) => oturG(g, K, x, 1470, 88, t, i, p => { p.don = i < 2 ? 0.4 : -0.4; yuz(p, 'acik', [i < 2 ? 0.4 : -0.4, 0.2], 0.7, 0, 0.4); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; })); arkaOtur(g, IMA, 540, 1800, 132, t, { basEgim: 1.5 * Math.sin(t * 0.8) }); }, NURI); yakinToz(ctx, t, k, '#fff0c8', 0.38, 16);
  }, { renk: 'nur' }),
  // 2. seher vakti dua: oluyorsa bir, olmuyorsa iki nur
  plan(1.66, 5.72, (u, t) => kamYol(t, [[1.3, 540, 1060, 1.02], [3.4, 540, 1070, 1.12], [6.2, 540, 1080, 1.3]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak' }); isinlar(ctx, 540, 320, 1200, 0.4, t, '#fff0c0'); isikli(ctx, g => arkaDur(g, IMA, 540, 1700, 126, t, 0, { basEgim: -4 + Math.sin(t * 0.8), elA: [-1.62, -0.35], elB: [1.62, -0.35] }), NURI); nurTane(ctx, t, 3.2, 336, 838, 300, 30); nurTane(ctx, t, 4.4, 744, 838, 300, 30); yakinToz(ctx, t, k, '#fff4d0', 0.4, 18);
  }, { renk: 'nur', gec: { tip: 'suzul', s: 0.85 } }),
  // 3. nefsin istediği: çarşıda gözü altınlarda kalan delikanlı
  plan(5.72, 7.62, (u, t) => kamYol(t, [[5.3, 540, 1010, 1.0], [8.1, 540, 1000, 1.1]]), (ctx, t, u, k) => {
    bulB(ctx, 'carsi', g => carsiDY(g, 0, K0, { v: 'aksam' }), 9, 540, 1000, 1.15); const q = gc(t, 6.0, 6.7); isikli(ctx, g => { bustG(g, GNC, 330, 1130, 150, t, 0.6, p => { p.don = 0.5; yuz(p, 'genis', [0.7, -0.5], 1, -0.2, 0.7); p.basEgim = 4; p.elA = [-0.95, 2.4]; p.elB = [0.35, 1.4]; p.elTipB = 'acik'; p.elAciB = derece(-50); }); dusBalon(g, 720, 640, 270, 230, 470, 960, q, c => { sandikCiz(c, 0, 96, 0.62, { ac: 1 }); hale(c, 0, 0, 170, '#ffe28a', 0.6); torbaCiz(c, -150, 60, 0.7); torbaCiz(c, 152, 60, 0.7); for (let i = 0; i < 15; i++) sikke(c, -112 + (i % 8) * 32 - (i > 7 ? -14 : 0), i > 7 ? 74 : 96, 21, 0.2 * Math.sin(i * 3), 0.8, 0.5 + 0.5 * Math.sin(t * 3 + i)); for (let i = 0; i < 5; i++) parilti(c, -120 + i * 60, -90 + 30 * Math.sin(i * 2), 16, 0.5 + 0.5 * Math.sin(t * 3 + i)); }); }, IGA); yakinToz(ctx, t, k, '#ffd890', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 4. hayırlı mı bilinmez: sisli yol ayrımı
  plan(7.62, 9.32, (u, t) => kamYol(t, [[7.2, 540, 1160, 1.14], [9.8, 540, 1110, 1.0]]), (ctx, t, u, k) => {
    catalY(ctx, t, k, { v: 'safak' }); sisKat(ctx, t, 1290, 230, 0.9, '#e6e2ee', 16); isikli(ctx, g => arkaDur(g, GNA, 540, 1810, 112, t, 0, { basEgim: 8 * Math.sin((t - 7.6) * 1.9), elA: [-0.98, 2.9], elB: ara([0.98, 2.9], [0.5, -1.0], gc(t, 7.9, 8.5)) }), IGP); sisKat(ctx, t, 1640, 200, 0.5, '#f0ecf4', 26); yakinToz(ctx, t, k, '#ffffff', 0.3, 14);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.9 } }),
  // 5. ana, yavrusunun ateşe uzanan elini tutar
  plan(9.32, 11.2, (u, t) => kamYol(t, [[8.9, 560, 1180, 1.08], [11.7, 500, 1160, 1.2]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); atesY(ctx, 850, 1640, 1.15, t); const q = gc(t, 9.9, 10.7); isikli(ctx, g => { const p = dizG(g, ANH, 250, 1690, 122, t, 0.4, p => { p.don = 0.7; yuz(p, 'acik', [0.7, 0.5], 0.8, -0.5, 0.2); p.egim = 4; p.basEgim = 6; p.elA = hedef(p, 1, 400, 1470); p.elB = hedef(p, 1, kar(500, 478, q), kar(1500, 1490, q)); p.elTipA = p.elTipB = 'acik'; }); cocG(g, YAV, kar(600, 535, q), 1700, 122, t, 2, p => { p.don = 0.8; yuz(p, 'genis', [0.9, 0.1], 1, 0, 0.6 - 0.5 * q); p.egim = kar(6, -2, q); p.elB = ara([1.75, 0.85], [1.0, 1.7], q); p.elA = [-0.9, 2.2]; p.elTipB = 'acik'; p.elAciB = derece(80); }); }, { sol: false, a: 0.4, b: 0.34, isik: '#ffa850', golge: '#2c1440' }); yakinToz(ctx, t, k, '#ffb868', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'suzul', s: 0.8 } }),
  // 6. vermemesi merhamet: kucaklar
  plan(11.2, 13.06, (u, t) => kamYol(t, [[10.8, 540, 1180, 1.12], [13.5, 540, 1150, 1.24]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); atesY(ctx, 985, 1600, 0.8, t, 0.9); isikli(ctx, g => sarilH(g, ANH, YAV, 520, 1700, 128, t, 0.5, { yon: -1 }), { sol: false, a: 0.4, b: 0.32, isik: '#ffb060', golge: '#2c1440' }); isikTane(ctx, t, 520, 1500, 12, 520, 260, 0.7); yakinToz(ctx, t, k, '#ffc078', 0.34, 14);
  }, { renk: 'altin', gec: { tip: 'iceri', p: [540, 1150], g: 0.3, s: 0.8 } }),
  // 7. ham elma: torun uzanır, dedesi "henüz değil" der gibi gülümser
  plan(13.06, 15.12, (u, t) => kamYol(t, [[12.6, 540, 1130, 1.0], [15.6, 520, 1090, 1.12]]), (ctx, t, u, k) => {
    elmaliY(ctx, t, k, { v: 'gun', h: 0 }); isikli(ctx, g => { const zi = Math.max(0, Math.sin((t - 13.2) * 4.4)) * (1 - gc(t, 14.1, 14.4)); cocG(g, TOR, 380, 1690 - 60 * zi, 130, t, 1, p => { p.don = 0.2; yuz(p, 'genis', [0.2, -0.9], 1, 0, 0.6); p.basEgim = -8; p.elB = [1.75, -1.25]; p.elA = [-1.2, 1.6]; p.elTipB = 'acik'; }); kisiG(g, DEM, 690, 1690, 122, t, 0.3, p => { p.don = -0.6; yuz(p, t % 2.6 < 1.2 ? 'mutlu' : 'acik', [-0.7, 0.4], 0.7, 0, 0.7); p.basEgim = -3 + 4 * Math.sin(t * 2.4); p.elA = ara([-0.95, 2.4], [-1.05, 0.9], gc(t, 13.7, 14.3)); p.elTipA = 'isaret'; p.elAciA = derece(-14 + 9 * Math.sin(t * 5)); p.elB = [0.95, 2.4]; }); }, IG.gun); yaprakDusT(ctx, t, 8); yakinToz(ctx, t, k, '#fff4c8', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'isik', p: [540, 700], s: 0.95 } }),
  // 8. dal üstünde vakit geçer, ham elma kızarır
  plan(15.12, 17.24, (u, t) => kamYol(t, [[14.7, 540, 940, 1.0], [17.7, 540, 930, 1.12]]), (ctx, t, u, k) => {
    const h = gc(t, 15.4, 16.9); bulB(ctx, 'elmali', g => elmaliY(g, 0, K0, { v: 'gun', h: 0 }), 11, 380, 900, 1.25); gorun(ctx, h, c => bulB(c, 'elmali2', g => elmaliY(g, 0, K0, { v: 'aksam', h: 1 }), 11, 380, 900, 1.25)); kat(ctx, k, 1, c => { c.drawImage(onbellek('elDal', 1500, 900, g => { const r = rastgele(17); g.lineCap = 'round'; for (const [w, cl] of [[64, '#4a3226'], [46, '#7a5640'], [16, '#a98264']]) { g.strokeStyle = cl; g.lineWidth = w; g.beginPath(); g.moveTo(1500, 190); g.bezierCurveTo(1100, 210, 800, 340, 420, 330); g.stroke(); g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(960, 280); g.bezierCurveTo(860, 180, 700, 160, 560, 150); g.stroke(); } const L = []; for (let i = 0; i < 16; i++) L.push([380 + i * 74, 300 - 70 * Math.sin(i * 0.9) - i * 6, 120 + 40 * r()]); tacDs(g, L, 1, YSL, r, 90, 17); }), -210, 330 + 6 * Math.sin(t * 1.1)); }); [[330, 900, 1.0], [560, 960, 1.35], [800, 880, 1.05]].forEach(([x, y, s], i) => { const a = 0.05 * Math.sin(t * 1.4 + i); elmaKis(ctx, x + 60 * a, y + 6 * Math.sin(t * 1.1), s, gc(t, 15.4 + i * 0.12, 16.7 + i * 0.12), a); }); hale(ctx, 560, 960, 260, '#ffd890', 0.25 * h); if (h > 0.6) parilti(ctx, 520, 910, 26, (h - 0.6) * 2 * (0.6 + 0.4 * Math.sin(t * 4))); yakinToz(ctx, t, k, '#ffe6a8', 0.4, 18);
  }, { renk: 'gun', gec: { tip: 'iceri', p: [540, 900], g: 0.3, s: 0.8 } }),
  // 9. etmemesi de nasip: kızarmış elmalarla dolu sepet
  plan(17.24, 19.36, (u, t) => kamYol(t, [[16.8, 540, 1170, 1.14], [19.8, 540, 1140, 1.04]]), (ctx, t, u, k) => {
    elmaliY(ctx, t, k, { v: 'aksam', h: 1 }); isikli(ctx, g => { kisiG(g, DEM, 690, 1690, 122, t, 0.3, p => { p.don = -0.5; yuz(p, 'mutlu', [-0.6, 0.4], 0.7, 0, 1); p.basEgim = -4 + 1.5 * Math.sin(t * 1.3); p.elA = hedef(p, 1, 500, 1420); p.elTipA = 'acik'; p.elB = [0.95, 2.4]; }); cocG(g, TOR, 390, 1712, 132, t, 1, p => { yuz(p, t % 2.8 < 1.5 ? 'mutlu' : 'acik', [0.3, -0.2], 0.9, 0, 1); p.basEgim = 3 * Math.sin(t * 1.6); p.elA = [-0.72, 1.8]; p.elB = [0.72, 1.8]; p.elTipA = p.elTipB = 'acik'; }); sepetE(g, 180, 1740, 1.25, 9); }, IGA); isikTane(ctx, t, 390, 1560, 10, 420, 200, 0.6); yakinToz(ctx, t, k, '#ffd890', 0.36, 16);
  }, { renk: 'altin', gec: { tip: 'isik', p: [540, 960], s: 0.95 } }),
  // 10. temel çekilince kule yıkılır
  plan(19.36, 21.34, (u, t) => kamYol(t, [[18.9, 540, 1130, 1.02], [20.4, 540, 1150, 1.12], [21.8, 540, 1170, 1.14]]), (ctx, t, u, k) => {
    bulB(ctx, 'park', g => tepeDs(g, 0, K0, { v: 'gun' }), 8, 540, 1000, 1.12); const c = gc(t, 19.9, 20.65), y = gc(t, 20.55, 21.5) > 0 ? aralik(t, 20.55, 21.35) : 0; isikli(ctx, g => { const p = kisiG(g, ADM, 700, 1980, 150, t, 0.4, p => { p.don = -0.4; yuz(p, y > 0.05 ? 'genis' : 'yari', [-0.6, 0.6], y > 0.05 ? 1 : 0.3, 0.2, y > 0.05 ? -0.6 : 0.1); p.basEgim = -4; p.elB = [0.95, 2.4]; p.elA = hedef(p, 1, 330 + 0.98 * (70 + 330 * c) + 78, 1420); p.elTipA = 'yumruk'; }); g.fillStyle = 'rgba(30,20,20,0.25)'; g.fillRect(-60, 1520, 1200, 24); ahsapDs(g, -40, 1500, 1160, 54, '#b98254', 0, rastgele(4)); ahsapDs(g, 20, 1554, 1040, 420, '#8a5c3a', 1, rastgele(5)); g.fillStyle = 'rgba(40,20,20,0.28)'; g.fillRect(20, 1554, 1040, 20); kuleY(g, 330, 1500, 0.98, c, y, t); }, IG.gun); if (y > 0.5) for (let i = 0; i < 8; i++) { const v = (y - 0.5) * 2; isikHale(ctx, 100 + i * 80, 1490 - 30 * v, 60, 0.18 * (1 - v), '#f0dcb8'); } yakinToz(ctx, t, k, '#fff0c8', 0.28, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.8 } }),
  // 11. bugün herkes bir şeyden yakınır
  plan(21.34, 22.94, (u, t) => kamYol(t, [[20.9, 440, 1080, 1.04], [23.4, 620, 1060, 1.1]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { [[Y1, 150, 0, 0.3], [Y2, 410, 1, -0.2], [Y3, 680, 2, 0.2], [Y4, 930, 3, -0.4]].forEach(([K, x, i, d]) => kisiG(g, K, x, 1650 + 12 * (i % 2), 112, t, i * 1.3, p => { const s = Math.sin(t * 2.2 + i * 1.4); p.don = d; yuz(p, i % 2 ? 'yari' : 'acik', [0.6 * s, 0.3], 0.3, i % 2 ? -0.9 : 0.8, -0.6); p.basEgim = 5 * s; if (i === 0) { p.elA = [-1.3, 1.35]; p.elB = [1.3, 1.35]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-50); p.elAciB = derece(50); } else if (i === 1) p.elB = [0.2, 1.3]; else if (i === 2) { p.elA = [-1.2, 1.8]; p.elB = [1.2, 1.8]; p.elTipA = p.elTipB = 'yumruk'; } else { p.elB = [0.35, 0.1]; p.elTipB = 'acik'; } })); }, IGA); [[150, 0.5], [410, 0.46], [680, 0.52], [930, 0.48]].forEach(([x, s], i) => dertB(ctx, x, 560 + 24 * (i % 2), s, t, gc(t, 21.3 + i * 0.15, 21.9 + i * 0.15))); yakinToz(ctx, t, k, '#e8c8a0', 0.28, 12);
  }, { renk: 'soguk', gec: { tip: 'sis', s: 0.8 } }),
  // 12. dışarı bakınca hep aynı manzara
  plan(22.94, 25.5, (u, t) => kamYol(t, [[22.5, 540, 1060, 1.12], [26.0, 540, 1080, 1.0]]), (ctx, t, u, k) => {
    caddeDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { [[Y4, 90, 64, 0], [Y3, 270, 70, 1], [KMS, 800, 70, 2], [Y2, 985, 64, 3], [Y1, 640, 60, 4]].forEach(([K, x, R, i]) => { const X = x + (i % 2 ? -1 : 1) * 16 * (t - 23); yurOn(g, K, X, 1440 + (R - 60) * 6, R, t, i, 3.2, p => { yuz(p, 'yari', [0, 0.6], 0.2, i % 2 ? -0.9 : 0.7, -0.7); p.basEgim = 6; }); }); }, IGA); [[90, 0.3], [270, 0.32], [640, 0.28], [800, 0.32], [985, 0.3]].forEach(([x, s], i) => dertB(ctx, x, 820 + 16 * (i % 2), s, t + i, 1)); isikli(ctx, g => arkaDur(g, ADA, 540, 1860, 140, t, 0, { basEgim: 5 * Math.sin((t - 23) * 1.5), elA: [-1.25, 1.75], elB: [1.25, 1.75] }), IGA); yakinToz(ctx, t, k, '#e8c8a0', 0.28, 12);
  }, { renk: 'soguk', gec: { tip: 'suzul', s: 0.8 } }),
  // 13. "Neden olmadı?"
  plan(25.5, 26.98, (u, t) => kamYol(t, [[25.1, 540, 1000, 1.02], [27.4, 540, 980, 1.13]]), (ctx, t, u, k) => {
    bulB(ctx, 'cadde', g => caddeDs(g, 0, K0, { v: 'aksam' }), 11, 540, 1000, 1.2); isikli(ctx, g => bustG(g, ADM, 540, 1040, 178, t, 0.4, p => { const s = Math.sin(t * 3); yuz(p, 'genis', [0.1, -0.4], 1, -0.7, -0.5); kon(p, t, [[25.62, 26.66]], -0.4); p.basEgim = 3 * s; p.elA = [-1.3, 1.1 + 0.06 * s]; p.elB = [1.3, 1.1 - 0.06 * s]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-40); p.elAciB = derece(40); }), IGA); dertB(ctx, 550, 600, 0.85, t, 1); yakinToz(ctx, t, k, '#e8c8a0', 0.28, 12);
  }, { renk: 'soguk', gec: { tip: 'iceri', p: [540, 900], g: 0.3, s: 0.75 } }),
  // 14. "Benim neden yok?": gözü komşunun bahçesinde
  plan(26.98, 28.14, (u, t) => kamYol(t, [[26.6, 560, 1080, 1.0], [28.6, 540, 1060, 1.1]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { kisiG(g, KMS, 700, 1500, 84, t, 0.4, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 0.9); p.elA = [-0.95, 2.4]; }); kisiG(g, ESM, 880, 1500, 80, t, 1.4, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 0.9); }); cocG(g, KZM, 790, 1550, 96, t, 2.4, p => { yuz(p, 'mutlu', [0, 0], 0.8, 0, 1); p.elA = [-1.2, 0.6]; p.elB = [1.2, 0.6 + 0.2 * Math.sin(t * 6)]; }); }, IGA); isikli(ctx, g => kisiG(g, ADM, 250, 1790, 148, t, 0.4, p => { p.don = 0.8; yuz(p, 'yari', [0.9, 0], 0.2, 0.9, -0.5); kon(p, t, [[27.06, 27.92]], -0.4); p.basEgim = 3; p.elB = ara([0.95, 2.2], [1.6, 0.8], gc(t, 26.8, 27.3)); p.elTipB = 'isaret'; p.elAciB = derece(74); p.elA = [-1.2, 1.8]; p.elTipA = 'yumruk'; }), IGA); yakinToz(ctx, t, k, '#ffd0a0', 0.28, 12);
  }, { renk: 'altin', gec: { tip: 'suzul', s: 0.7 } }),
  // 15. o delilik insanı karanlığa sürükler
  plan(28.14, 30.74, (u, t) => kamYol(t, [[27.7, 500, 1110, 1.04], [31.2, 640, 1090, 1.18]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece', agac: 0 }); const q = gc(t, 28.3, 30.9), a = gc(t, 28.0, 28.9); girdapY(ctx, 860, 1110, 330 + 60 * q, t, a); const X = kar(250, 430, q); isikli(ctx, g => kisiG(g, ADM, X, 1700, 122, t, 0.4, p => { p.don = 0.6; yuz(p, 'genis', [0.8, 0], 1, -0.9, -0.7); p.egim = kar(-4, 11, q); p.basEgim = -9; p.elB = [0.95, 0.72 - 0.1 * q + 0.03 * Math.sin(t * 4)]; p.elA = [-1.5, 1.0 + 0.1 * Math.sin(t * 5)]; p.elTipA = 'acik'; p.elTipB = 'acik'; }), IGG); dumanIp(ctx, [860, 1120], [X + 150, 1235], t, a); dumanIp(ctx, [850, 1180], [X + 40, 1420], t + 2, a * 0.9); guzYel(ctx, t, 14, 0.7); yakinToz(ctx, t, k, '#b8a0e0', 0.34, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.9 } }),
  // 16. kazanmak yetmez: birinci kürsüde bile yüzü asık
  plan(30.74, 31.96, (u, t) => kamYol(t, [[30.3, 540, 1120, 1.0], [32.4, 540, 1080, 1.08]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gun' }); isikli(ctx, g => { kursuY(g, 540, 1720, 0.96); kisiG(g, KMS, 271, 1598, 90, t, 1.2, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 0.9); p.elA = [-1.0, 2.2]; const h = hedef(p, 1, 330, 1330); p.elB = h; p.elTipB = 'yumruk'; }); kupaY(g, 336, 1310, 0.62, ['#ffffff', '#c4ccd8', '#7c8698']); kisiG(g, Y1, 809, 1628, 90, t, 2.2, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 0.9); p.elA = [-1.2, 0.4 + 0.1 * Math.sin(t * 6)]; p.elB = [1.2, 0.4]; }); kisiG(g, ADM, 540, 1514, 98, t, 0.4, p => { p.don = -0.3; yuz(p, 'yari', [-0.9, 0.5], 0.1, 0.9, -0.6); p.basEgim = -5; const h = hedef(p, 1, 636, 1180); p.elB = h; p.elTipB = 'yumruk'; p.elA = [-1.25, 1.75]; p.elTipA = 'yumruk'; }); kupaY(g, 640, 1150, 0.95); }, IG.gun); tacYaprakDus(ctx, t, 10); yakinToz(ctx, t, k, '#fff0c0', 0.3, 14);
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.8 } }),
  // 17. ötekinin kupasına da el uzatır
  plan(31.96, 34.24, (u, t) => kamYol(t, [[31.5, 540, 1040, 1.02], [34.7, 520, 1030, 1.12]]), (ctx, t, u, k) => {
    bulB(ctx, 'parkG', g => tepeDs(g, 0, K0, { v: 'gun' }), 10, 540, 960, 1.15); kararti(ctx, 0.16 * gc(t, 32.2, 33.4), '30,14,50'); const q = gc(t, 32.5, 33.5); isikli(ctx, g => { bustG(g, KMS, 265, 1130, 136, t, 1.2, p => { p.don = 0.4; yuz(p, q > 0.4 ? 'genis' : 'acik', [0.7, -0.1], 1, -0.8 * q, 0.5 - 1.1 * q); p.basEgim = -4 * q; p.elA = [-0.5, 1.55]; p.elB = [0.35, 1.6]; p.elTipA = p.elTipB = 'yumruk'; }); kupaY(g, 275, 1445, 0.95, ['#ffffff', '#c4ccd8', '#7c8698'], 0.12 * q); bustG(g, ADM, 760, 960, 156, t, 0.4, p => { p.don = -0.7; yuz(p, 'yari', [-0.9, 0.5], 0.1, 1, -0.6); p.basEgim = -6; const X = kar(560, 372, q), Y = kar(1330, 1370, q); p.elA = hedef(p, 1, X, Y); p.elTipA = 'acik'; p.elAciA = derece(-70); p.elB = [0.62, 1.95]; p.elTipB = 'yumruk'; }); kupaY(g, 866, 1345, 1.05); }, IG.gun); yakinToz(ctx, t, k, '#fff0c0', 0.28, 12);
  }, { renk: 'gun', gec: { tip: 'suzul', s: 0.8 } }),
  // 18. bahçesi dolu, gözü komşunun fidanında
  plan(34.24, 35.94, (u, t) => kamYol(t, [[33.8, 600, 1130, 1.0], [36.4, 520, 1120, 1.08]]), (ctx, t, u, k) => {
    elmaliY(ctx, t, k, { v: 'aksam', h: 1 }); isikli(ctx, g => { sepetE(g, 900, 1650, 1.0, 9); sepetE(g, 1010, 1740, 1.1, 9); fidanK(g, 160, 1640, 0.8, 1, t); kisiG(g, ADM, 660, 1690, 126, t, 0.4, p => { p.don = -0.8; yuz(p, 'yari', [-0.9, 0.5], 0.1, 0.9, -0.5); p.basEgim = -5; p.elA = [-1.25, 1.75]; p.elB = [1.25, 1.75]; p.elTipA = p.elTipB = 'yumruk'; }); kisiG(g, KMS, 330, 1600, 100, t, 1.2, p => { p.don = -0.6; yuz(p, 'mutlu', [-0.6, 0.6], 0.7, 0, 0.8); p.basEgim = 5; p.elA = hedef(p, 1, 250, 1390); p.elTipA = 'yumruk'; p.elB = [0.9, 2.3]; }); ibrikH(g, 226, 1380, 0.6, 0.35); }, IGA); yakinToz(ctx, t, k, '#ffd890', 0.32, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 19. "Sen kaybet": gölgesi küçük fidanı soldurur
  plan(35.94, 37.9, (u, t) => kamYol(t, [[35.5, 540, 1190, 1.12], [38.4, 520, 1180, 1.22]]), (ctx, t, u, k) => {
    const q = gc(t, 36.2, 37.3); tepeDs(ctx, t, k, { v: 'aksam', agac: 0 }); ctx.save(); ctx.filter = 'blur(12px)'; ctx.fillStyle = `rgba(24,10,40,${0.5 * q})`; ctx.beginPath(); ctx.moveTo(800, 1690); ctx.quadraticCurveTo(500, 1600, 200, 1600); ctx.quadraticCurveTo(120, 1660, 240, 1740); ctx.quadraticCurveTo(560, 1760, 800, 1690); ctx.fill(); ctx.filter = 'none'; ctx.restore(); isikli(ctx, g => { kisiG(g, KMS, 210, 1640, 108, t, 1.2, p => { p.don = 0.5; yuz(p, 'acik', [0.7, 0.7], 0.95, -0.9 * q, 0.3 - 0.9 * q); p.basEgim = 6 * q; p.elA = [-0.5, 1.7]; p.elB = [0.5, 1.7]; }); fidanK(g, 450, 1700, 0.95, 1 - 0.8 * q, t); kisiG(g, ADM, 780, 1690, 130, t, 0.4, p => { p.don = -0.8; yuz(p, 'yari', [-0.9, 0.5], 0.1, 1, -0.2); p.basEgim = -6; p.elA = ara([-1.25, 1.75], [-1.5, 1.0], q); p.elB = [1.25, 1.75]; p.elTipA = 'acik'; p.elAciA = derece(-70 * q); p.elTipB = 'yumruk'; }); }, IGA); kararti(ctx, 0.2 * q, '30,14,50'); yakinToz(ctx, t, k, '#ffc890', 0.3, 12);
  }, { renk: 'altin', gec: { tip: 'iceri', p: [450, 1200], g: 0.3, s: 0.8 } }),
  // 20. kapanış: elma bahçesinde kavuşma; TAKİP ET
  plan(37.9, 45, (u, t) => kamYol(t, [[37.4, 540, 1050, 1.08], [44.2, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isikli(ctx, g => { fidanK(g, 880, 1700, 0.9, 1, t); kisiG(g, KMS, 165, 1740, 112, t, 1.4, p => { p.don = 0.3; yuz(p, t % 3.4 < 1.7 ? 'acik' : 'mutlu', [0.2, 0], 0.7, 0, 0.9); kalpEl(p, 1); }); kisiG(g, DEM, 385, 1764, 116, t, 0.3, p => { yuz(p, 'mutlu', [0, 0], 0.7, 0, 0.9); p.elB = hedef(p, 1, 560, 1520); p.elA = [-0.95, 2.4]; p.basEgim = 3 + Math.sin(t); }); cocG(g, TOR, 590, 1775, 134, t, 2.2, p => { yuz(p, t % 2.9 < 1.4 ? 'mutlu' : 'acik', [0, -0.1], 0.8, 0, 1); p.basEgim = -4 + 1.5 * Math.sin(t * 1.3); p.elA = [-0.95, 2.4]; p.elB = ara([0.95, 2.4], [1.5, -0.3 + 0.12 * Math.sin(t * 6)], gc(t, 38.6, 39.1) * (1 - gc(t, 41.0, 41.5))); p.elTipB = 'acik'; p.elAciB = derece(12); }); }, NURI); tacYaprakDus(ctx, t, 18); yakinToz(ctx, t, k, '#fff4d8', 0.36, 16);
  }, { renk: 'nur', gec: { tip: 'isik', p: [540, 960], s: 1.0 } }),
];

