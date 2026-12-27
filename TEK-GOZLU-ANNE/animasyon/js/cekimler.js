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

const bagdas = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { bagdas: true }; return p; };
const comel = (x, zemin, R, t, faz, c = 1) => { const p = dur(x, 0, R, t, faz, c); p.y = zemin - 4.24 * R * c; p.bacak = { cok: true }; return p; };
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
const komsu = (K, renk, isik, kus) => Object.assign({}, K, { ust: Object.assign({}, K.ust, { tip: 'kaftan', renk, isik, ic: '#eadcbc', kusak: kus || '#6d5236', kusakKoyu: '#543f2a', sirma: '#b89a62' }), entari: true, salvar: false, alt: renk });
const BASLIK = { satir: [['Tek gözü var diye', 74], ['ANNESİNDEN', 118, 1], ['UTANIYORDU', 118, 1]], y: 190, son: 3.0 };
const KAP = { t0: 88.45, y: 236, satir: [['Annenin kıymetini', 92], ['hatırlatanlarla kal', 92, 1]], ren: ['#ffb347', '#e0503a'], el: 'ogulB' };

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
const AI = KARAKTER.anaI, AT = KARAKTER.anaT, AY = KARAKTER.anaY, OK_ = KARAKTER.ogulK, OS = KARAKTER.ogulS, OO = KARAKTER.ogulO, OB = KARAKTER.ogulB, ES = KARAKTER.esi, KZ = KARAKTER.kizC, OC = KARAKTER.oglC, RA = KARAKTER.arkA, RB = KARAKTER.arkB, KM_ = KARAKTER.komsu;
const RC = Object.assign({}, RB, { sac: { tip: 'ikili', renk: '#3a2c30', isik: '#6a565c', kurdele: '#ffd060' }, ust: { tip: 'duz', renk: '#5fa87a', isik: '#8ccca2', bant: '#458a5e' }, etek: '#5fa87a', alt: '#5fa87a', altKoyu: '#458a5e' });
const S_O = [[10.98, 11.16], [11.3, 12.68]], S_R = [[20.54, 21.66]], S_B = [[36.18, 38.54], [46.66, 48.2], [53.16, 55.2]], S_M = [[39.52, 40.52]], S_K = [[50.94, 51.44], [55.26, 55.64], [55.88, 57.55]];
const K0 = { hx: 540, hy: 960, sx: 540, sy: 960, z: 1 };
const IGA = { sol: true, a: 0.3, b: 0.3, isik: '#ffc070', golge: '#3a1c4c' }, IGG = { sol: false, a: 0.2, b: 0.4, isik: '#a8c0ff', golge: '#0e0a34' }, IGM = { sol: false, a: 0.3, b: 0.36, isik: '#ffb860', golge: '#120c38' }, IGP = { sol: true, a: 0.2, b: 0.34, isik: '#ffe0c0', golge: '#2a2448' };
const EV2 = ['#dfe7ee', '#94503e', 'b'];
const bulB = (ctx, ad, ciz, px, hx, hy, z) => bulanik(ctx, 'tg' + ad + px + '_' + hx + '_' + hy + '_' + z, ciz, px, hx, hy, z);
const evB = (ctx, v, px, hx, hy, z, ren) => bulB(ctx, 'ev' + v + (ren ? 'b' : ''), g => evOnuDs(g, 0, K0, { v, ren }), px, hx, hy, z);
const okB = (ctx, v, px, hx, hy, z) => bulB(ctx, 'ok' + v, g => okulDs(g, 0, K0, { v, kantin: 0 }), px, hx, hy, z);
const tpB = (ctx, v, px, hx, hy, z, ren) => bulB(ctx, 'tp' + v + (ren ? 'c' : ''), g => tepeDs(g, 0, K0, { v, ren }), px, hx, hy, z);
const yoB = (ctx, v, px, hx, hy, z) => bulB(ctx, 'yo' + v, g => koyYoluDs(g, 0, K0, { v }), px, hx, hy, z);
const temel = (g, K, p, x, z, r, t, f, fn) => { golge(g, x, z + 4, r, 0.32); yuz(p, 'acik', [0, 0], 0.6, 0, 0.5); p.basEgim = 1.5 * Math.sin(t * 0.9 + f); p.elA = [-0.95, 2.6]; p.elB = [0.95, 2.6]; if (fn) fn(p); nefes(p, t); insanCiz(g, K, p, t); return p; };
const cocG = (g, K, x, z, R, t, f, fn) => temel(g, K, dur(x, z, R, t, f, K.cocuk), x, z, R * 0.95, t, f, fn);
const cocB = (g, K, x, z, R, t, f, fn) => temel(g, K, bagdas(x, z, R, t, f, K.cocuk), x, z, R * 1.1, t, f, p => { p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; fn && fn(p); });
const cocKos = (g, K, x, z, R, t, f, hz, fn) => cocG(g, K, x, z - 12 * Math.abs(Math.sin(t * hz + f)), R, t, f, p => { const s = Math.sin(t * hz + f); yuz(p, 'mutlu', [0, 0], 0.7, 0, 1); p.egim = 4 * s; p.elA = [-1.15, 1.5 + 0.4 * s]; p.elB = [1.15, 1.5 - 0.4 * s]; p.elTipA = p.elTipB = 'acik'; if (fn) fn(p); });
const yuruS = (g, K, x, z, R, t, f, o = {}) => { golge(g, x, z + 4, R * 1.6 * (K.cocuk || 1), 0.3); return arkaKisi(g, K, Object.assign({ x, zemin: z - 5 * Math.abs(Math.sin(t * 3.0 + f)), R, faz: t * 3.0 + f, har: 0.45, egim: 0.9 * Math.sin(t * 3.0 + f), basEgim: 0, elA: [-0.98, 2.9], elB: [0.98, 2.9] }, o), t); };
const kepli = (g, K, p, s, a = 0) => { const [X, Y] = yuzNokta(K, p, 0, -1.02); kepT(g, X, Y, s, derece(p.basEgim || 0) + a); };
const tutan = (g, K, p, x, y, s, t, o = {}) => { const c = K.cocuk || 1; p.elA = hedef(p, c, x - 196 * s, y + 70 * s); p.elB = hedef(p, c, x + 196 * s, y + 70 * s); return () => { mektupT(g, x, y, s, o.a || 0, o); for (const q of [-1, 1]) elCiz(g, K, p.R * c, [x + q * 200 * s, y + 74 * s], q, 'yumruk', t, q * -0.4); }; };
let PA = null, PB_ = null;

const CEKIMLER = [
  // 1. sabah, bahçeli evin önü: annesi eşikten el sallar; çocuk kollarını kavuşturup sırtını dönmüştür
  plan(0, 1.56, (u, t) => kamYol(t, [[0, 500, 1130, 1.3, -0.02], [2.0, 540, 1050, 1.06, 0]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak', ac: 0.9 }); isikli(ctx, g => { kisiG(g, AT, 640, 1470, 80, t, 0.4, p => { yuz(p, 'acik', [-0.6, 0.3], 0.8, -0.4, 0.6); p.basEgim = -4; p.elA = [-1.2, 0.35]; p.elTipA = 'acik'; p.elAciA = derece(-10 + 16 * Math.sin(t * 7)); }); cocG(g, OO, 330, 1720, 158, t, 1.1, p => { yuz(p, 'yari', [-0.9, 0.2], -0.1, 0.9, -0.55); p.basEgim = -5; p.don = -1; p.elA = [0.42, 1.55]; p.elB = [-0.42, 1.7]; }); }, IG.altin); yakinToz(ctx, t, k, '#fff0c0', 0.3, 16);
  }, { renk: 'altin' }),
  // 2. annenin yüzü: bir gözü hep kapalı, bakışı hep sevgi dolu
  plan(1.56, 4.06, (u, t) => kamYol(t, [[1.1, 540, 1010, 1.0], [4.6, 556, 930, 1.3]]), (ctx, t, u, k) => {
    evB(ctx, 'safak', 9, 640, 1020, 1.35); isinlar(ctx, 160, 500, 900, 0.5, t, '#ffe6b0'); isikli(ctx, g => { const p = bustG(g, AT, 540, 990, 196, t, 0.4, p => { yuz(p, t % 2.6 < 0.12 ? 'kapali' : 'acik', [-0.15, 0.1], 0.75, -0.5, 0.55); p.basEgim = -3 + 1.6 * Math.sin(t * 0.9); p.elA = [-0.5, 2.1]; p.elB = [0.5, 2.1]; }); PA = p; }, IG.altin); yakinToz(ctx, t, k, '#fff0c0', 0.34, 18);
  }, { renk: 'altin', gec: { tip: 'iceri', p: [640, 960], g: 1.9, s: 0.95 } }),
  // 3. annesi omzuna dokunmak ister, o geri çekilir
  plan(4.06, 5.5, (u, t) => kamYol(t, [[3.6, 560, 1120, 1.12], [6.0, 500, 1100, 1.22]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak', ac: 0.5 }); const c = gc(t, 4.5, 4.95); isikli(ctx, g => { cocG(g, OO, 330 - 60 * c, 1660, 134, t, 1.1, p => { yuz(p, 'yari', [-0.8, 0.3], 0, 0.9, -0.5); p.don = -1; p.egim = -7 * c; p.basEgim = -6 * c; p.elA = [-0.6, 2.3]; p.elB = ara([0.6, 2.3], [0.9, 1.35], c); p.elTipB = c > 0.4 ? 'acik' : 'yumruk'; p.elAciB = derece(20); }); kisiG(g, AT, 690, 1640, 110, t, 0.4, p => { yuz(p, 'acik', [-0.7, 0.5], 0.8, -0.9, kar(0.5, -0.2, c)); p.basEgim = -5; p.elA = ara([-1.9, 1.7], [-1.5, 2.0], c); p.elTipA = 'acik'; p.elAciA = derece(-70); p.elB = [0.5, 2.1]; }); }, IG.altin); yakinToz(ctx, t, k, '#fff0c0', 0.28, 14);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [-1, 0.1], renk: '#5a3a30', s: 0.9 } }),
  // 4. okulun kantini: tezgâhın ardında anne, önünde çocuklar
  plan(5.5, 8.72, (u, t) => kamYol(t, [[4.9, 330, 960, 1.04, 0.01], [7.0, 560, 1080, 1.08], [9.2, 700, 1130, 1.3, 0]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun' }); kusSuru(ctx, t, 5.6, 420, 4); isikli(ctx, g => { cocKos(g, RC, 40 + 190 * (t - 5), 1500, 92, t, 0.4, 9); kisiG(g, AT, 836, 1740, 104, t, 0.4, p => { const v = 0.5 + 0.5 * Math.sin(t * 2.3); yuz(p, 'acik', [-0.4, 0.6], 0.7, -0.2, 0.85); p.basEgim = -3; p.elA = [-0.95, 1.25 + 0.2 * v]; p.elB = [0.8, 1.45]; }); }, IG.gun); kantinOnDs(ctx, k, 'gun');
    isikli(ctx, g => { for (const [x, y] of [[906, 1176], [966, 1178], [936, 1160]]) simitT(g, x, y, 0.78); const s = gc(t, 6.6, 7.3); simitT(g, kar(720, 664, s), kar(1166, 1200, s), 0.8); arkaDur(g, RA, 590, 1740, 128, t, 0.2, { elB: ara([0.9, 2.4], [0.42, -0.4], s) }); arkaDur(g, RB, 350, 1760, 128, t, 1.6); }, IG.gun); yakinToz(ctx, t, k, '#ffffff', 0.18, 12);
  }, { renk: 'gun', gec: { tip: 'bulut', p: [540, 760], renk: '#fff6ea', s: 1.1 } }),
  // 5. ağacın altında tembih: "Bak, sakın annem olduğunu söyleme!"
  plan(8.72, 13.08, (u, t) => kamYol(t, [[8.2, 540, 1050, 1.06], [10.8, 480, 1080, 1.2], [13.6, 460, 1050, 1.34]]), (ctx, t, u, k) => {
    okB(ctx, 'gun', 6, 380, 1000, 1.2); const c = gc(t, 10.7, 11.1); isikli(ctx, g => { kisiG(g, AT, 760, 1720, 136, t, 0.4, p => { yuz(p, 'acik', [-0.8, 0.5], 0.8, -0.8, kar(0.4, -0.1, c)); p.basEgim = -7 + 3 * gc(t, 12.3, 12.8) * Math.sin(t * 6); p.elA = [-0.3, 1.9]; p.elB = [0.3, 2.05]; }); cocG(g, OO, 320, 1740, 190, t, 1.1, p => { yuz(p, 'acik', [0.7, -0.35], 0.1, 0.8, -0.3); kon(p, t, S_O, -0.3); p.don = 0.8; p.basEgim = 5 + 2 * Math.sin(t * 3.4) * c; p.elA = [-0.8, 2.5]; p.elB = ara([0.8, 2.5], [1.12, 0.62 + 0.12 * Math.sin(t * 9)], c); p.elTipB = 'isaret'; p.elAciB = derece(-6); }); }, IG.gun); yakinToz(ctx, t, k, '#fff0c0', 0.24, 14);
  }, { renk: 'gun', gec: { tip: 'golgeli', w: 1000, renk: '#2c3a26', s: 0.95 } }),
  // 6. okul çıkışı: annesi seslenir, el sallar; çocuk arkadaşlarının yanında utanır
  plan(13.08, 15.1, (u, t) => kamYol(t, [[12.6, 470, 1090, 1.02], [15.6, 640, 1100, 1.22]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'aksam', kantin: 0 }); isikli(ctx, g => { cocG(g, RA, 830, 1520, 116, t, 0.6, p => { yuz(p, 'mutlu', [-0.6, 0], 0.7, 0, 1); p.basEgim = -6; p.elA = [-1.3, 0.9]; p.elTipA = 'isaret'; p.elAciA = derece(-70); }); cocG(g, RB, 480, 1500, 112, t, 1.9, p => { yuz(p, 'acik', [-0.5, 0.2], 0.9, 0, 0.7); p.elA = [-0.25, 0.35]; p.elTipA = 'acik'; p.elAciA = derece(40); }); cocG(g, OO, 660, 1570, 124, t, 1.1, p => { yuz(p, 'genis', [-0.5, 0.2], 0.9, -0.9, -0.5); p.kizar = 1; p.egim = 3; p.basEgim = 5; p.elA = [-0.42, 1.9]; p.elB = [0.42, 1.9]; }); }, IGA); isikli(ctx, g => arkaDur(g, AT, 196, 1790, 146, t, 0.6, { elB: [1.05, -0.5], elTipB: 'acik', elAciB: derece(12 * Math.sin(t * 8)) }), IGA); yakinToz(ctx, t, k, '#ffc878', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'serit', renk: '#ffb860', s: 1.0 } }),
  // 7. akşam, evin önü: ağzına geleni söyler; söz yerine karalama
  plan(15.1, 17.5, (u, t) => kamYol(t, [[14.6, 540, 1080, 1.04, 0], [16.4, 480, 1080, 1.16, -0.02], [18.0, 500, 1080, 1.24, 0.01]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam', ac: 0.7 }); const s = Math.sin(t * 7), a = gc(t, 15.7, 16.1); isikli(ctx, g => { kisiG(g, AT, 730, 1660, 116, t, 0.4, p => { yuz(p, 'yari', [-0.5, 0.85], 0.9, -1.1, -0.45); p.basEgim = -9; p.egim = 3 * a; p.elA = [-0.22, 1.75]; p.elB = [0.22, 1.9]; }); cocG(g, OO, 330, 1690, 150, t, 1.1, p => { yuz(p, 'acik', [0.8, -0.3], -0.2, 1.2, -0.7); p.kizar = 1; p.don = 0.8; p.basEgim = 5 * s; p.egim = 5 * a; p.elA = [-1.25, 0.7 + 0.35 * s]; p.elB = [1.2, 0.8 - 0.35 * s]; p.elTipA = p.elTipB = 'acik'; }); }, IGM); karalamaT(ctx, 470, 800, 1.0, t, a * (1 - gc(t, 17.0, 17.4))); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'mum', gec: { tip: 'sis', s: 0.9 } }),
  // 8. annesi özür diler; başka söz söylemez, gözünden bir damla iner
  plan(17.5, 19.14, (u, t) => kamYol(t, [[17.0, 540, 980, 1.04], [19.7, 540, 960, 1.18]]), (ctx, t, u, k) => {
    evB(ctx, 'aksam', 10, 700, 1000, 1.4); isikli(ctx, g => { const p = bustG(g, AT, 540, 1010, 188, t, 0.4, p => { yuz(p, t > 18.4 ? 'kapali' : 'yari', [0, 0.85], 0.9, -1.1, -0.25); p.basEgim = 5 + 2.5 * gc(t, 17.7, 18.2); p.elA = [-0.05, 1.5]; p.elTipA = 'acik'; p.elAciA = derece(62); p.elB = [0.5, 2.2]; }); gozYasi(g, AT, p, -1, aralik(t, 17.9, 19.0) * 1.1); }, IGM); kararti(ctx, 0.1);
  }, { renk: 'mum', gec: { tip: 'iceri', p: [730, 1080], g: 1.7, s: 0.9 } }),
  // 9. ertesi gün: "Hafize teyze senin annen mi?"
  plan(19.14, 21.98, (u, t) => kamYol(t, [[18.6, 540, 1060, 1.02], [22.4, 500, 1050, 1.2]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0 }); isikli(ctx, g => { cocG(g, RB, 560, 1500, 108, t, 1.9, p => { yuz(p, 'acik', [0.3, 0.3], 0.8, 0, 0.6); p.basEgim = 4; }); cocG(g, RA, 780, 1700, 176, t, 0.6, p => { yuz(p, 'acik', [-0.8, 0], 0.9, 0, 0.3); kon(p, t, S_R, 0.3); p.don = -0.8; p.basEgim = -5 + 2 * Math.sin(t * 3); p.elA = [-0.95, 1.15]; p.elTipA = 'acik'; p.elAciA = derece(-30); }); cocG(g, OO, 300, 1720, 176, t, 1.1, p => { const c = gc(t, 21.0, 21.5); yuz(p, c > 0.4 ? 'genis' : 'acik', [0.7, 0], kar(0.5, 1, c), kar(0, -1, c), kar(0.3, -0.6, c)); p.kizar = c > 0.4 ? 1 : 0; p.basEgim = 3 - 6 * c; }); }, IG.gun); yakinToz(ctx, t, k, '#ffffff', 0.2, 12);
  }, { renk: 'gun', gec: { tip: 'sayfa', s: 1.05 } }),
  // 10. yerin dibine geçer: ışık daralır, zemin onu içine alır
  plan(21.98, 23.02, (u, t) => kamYol(t, [[21.5, 540, 1130, 1.1], [23.4, 540, 1240, 1.34]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0 }); const d = gc(t, 22.15, 22.98), Z = 1600; isikli(ctx, g => { cocG(g, RB, 230, 1520, 112, t, 1.9, p => { yuz(p, 'mutlu', [0.7, 0.3], 0.8, 0, 1); p.elB = [0.3, 0.4]; p.elTipB = 'acik'; }); cocG(g, RA, 850, 1530, 116, t, 0.6, p => { yuz(p, 'genis', [-0.7, 0.4], 0.9, 0, 0.5); }); }, IG.gun); kararti(ctx, 0.5 * gc(t, 21.9, 22.4)); isikHale(ctx, 540, 1350, 420, 0.4, '#fff0d0');
    const e = gc(t, 21.95, 22.25); ctx.save(); ctx.fillStyle = '#140e22'; ctx.beginPath(); ctx.ellipse(540, Z, 210 * e, 54 * e, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,236,200,0.4)'; ctx.lineWidth = 5; ctx.stroke(); ctx.beginPath(); ctx.rect(-400, -400, 1900, Z + 400); ctx.ellipse(540, Z, 206, 50, 0, 0, 7); ctx.clip(); isikli(ctx, g => { const p = dur(540, Z + 10 + 640 * d, 150, t, 1.1, OO.cocuk); yuz(p, 'genis', [0.4 * Math.sin(t * 9), 0.2], 1, -1, -0.6); p.kizar = 1; p.elA = [-0.92, -0.35]; p.elB = [0.92, -0.35]; p.elTipA = p.elTipB = 'acik'; p.elAciA = 0.25; p.elAciB = -0.25; insanCiz(g, OO, p, t); }, IG.gun); ctx.restore();
  }, { renk: 'gun', gec: { tip: 'sis', s: 0.6 } }),
  // 11. annesinden kaçar: bavuluyla uzaklaşır, annesi eşikte kalır
  plan(23.02, 24.1, (u, t) => kamYol(t, [[22.6, 560, 1090, 1.12], [24.6, 520, 1080, 1.0]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'safak', ac: 0.8 }); isikli(ctx, g => { kisiG(g, AT, 560, 1420, 70, t, 0.4, p => { yuz(p, 'acik', [-0.3, 0.4], 0.9, -1.1, -0.4); p.elB = [1.25, 0.5]; p.elTipB = 'acik'; p.elA = [-0.05, 1.5]; p.elTipA = 'acik'; p.elAciA = derece(62); }); const a = aralik(t, 22.6, 24.6), z = kar(1600, 1800, a), R = kar(112, 146, a), s = Math.sin(t * 7), p = kisiG(g, OB, 330 - 60 * a, z - 8 * Math.abs(s), R, t, 0.4, p => { yuz(p, 'yari', [-0.7, 0.2], 0, 0.6, -0.3); p.don = -0.6; p.egim = 2 * s; p.elA = [-1.05, 2.6 + 0.2 * s]; p.elB = [1.1, 2.5]; }); const [X, Y] = elYeri(p, p.elB); bavulT(g, X, Y + 8, R / 130); elCiz(g, OB, R, [X, Y], 1, 'yumruk', t, 0); }, IG.altin); yakinToz(ctx, t, k, '#fff0c0', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'toz', renk: '#f0cf9a', s: 0.95 } }),
  // 12. üniversite: kepler havada
  plan(24.1, 25.56, (u, t) => kamYol(t, [[23.6, 540, 1180, 1.16], [26.0, 540, 960, 1.0]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0, ad: 'ÜNİVERSİTE' }); const c = gc(t, 24.6, 24.9); isikli(ctx, g => { for (const [K, x, z, R, f] of [[ES, 250, 1560, 96, 1.3], [KM_, 0, 0, 0, 0], [OB, 560, 1660, 124, 0.4]]) { if (!R) continue; const p = kisiG(g, K, x, z, R, t, f, p => { yuz(p, 'mutlu', [0, -0.4], 0.8, 0, 1); p.elA = ara([-0.95, 2.4], [-1.15, -1.1], c); p.elB = ara([0.95, 2.4], [1.15, -1.1], c); p.elTipA = p.elTipB = 'acik'; }); if (c < 0.3) kepli(g, K, p, R / 100); } }, IG.gun); if (c >= 0.3) { const r = rastgele(3); for (let i = 0; i < 9; i++) { const v = t - 24.65 - 0.05 * (i % 3), x = 120 + i * 108 + 60 * (r() - 0.5), y = 1000 - (1150 + 260 * r()) * v + 640 * v * v; kepT(ctx, x, y, 0.7 + 0.5 * r(), t * 3 * (i % 2 ? 1 : -1) + i); } }
  }, { renk: 'gun', gec: { tip: 'altin', p: [540, 1000], s: 1.0 } }),
  // 13. evlenir; bahçede altı yedi yaşında iki çocuk koşar
  plan(25.56, 27.66, (u, t) => kamYol(t, [[25.0, 620, 1040, 1.16], [28.2, 500, 1080, 1.06]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'gun', ren: EV2, ac: 0.6 }); isikli(ctx, g => { kisiG(g, ES, 700, 1520, 92, t, 1.2, p => { yuz(p, 'mutlu', [-0.4, 0.4], 0.7, 0, 1); p.basEgim = 6; }); kisiG(g, OB, 860, 1530, 96, t, 0.3, p => { yuz(p, 'mutlu', [-0.4, 0.4], 0.7, 0, 0.9); p.basEgim = -5; p.elA = hedef(p, 1, 742, 1200); }); const u1 = 60 * Math.sin(t * 1.9); topT(g, 330 + 1.6 * u1, 1700 - 90 * Math.abs(Math.sin(t * 3.8)), 38, t * 4); cocKos(g, KZ, 200 + u1, 1650, 130, t, 0.4, 7); cocKos(g, OC, 470 + u1, 1720, 138, t, 1.7, 7.6); }, IG.gun); tacYaprakDus(ctx, t, 18); yakinToz(ctx, t, k, '#ffffff', 0.18, 12);
  }, { renk: 'gun', gec: { tip: 'yaprak', ren: ['#ffc0cf', '#fff0f0', '#f5a3b6', '#ffe6a8', '#c8dc8c'], s: 1.1 } }),
  // 14. bir gün kapı çalar: gelen yaşlanmış annesidir
  plan(27.66, 29.2, (u, t) => kamYol(t, [[27.1, 520, 1110, 1.06], [29.8, 540, 1130, 1.36]]), (ctx, t, u, k) => {
    const a = gc(t, 28.62, 29.1), v = Math.max(0, Math.sin(t * 15)) * gc(t, 27.8, 27.9) * (1 - gc(t, 28.4, 28.5)); evOnuDs(ctx, t, k, { v: 'aksam', ren: EV2, ac: 0.85 * a, ic: c => { cocG(c, OC, 590, 1336, 62, t, 1.7, p => { yuz(p, 'genis', [-0.4, -0.3], 1, 0, 0.1); }); cocG(c, KZ, 500, 1334, 60, t, 0.4, p => { yuz(p, 'genis', [-0.3, -0.3], 1, 0, 0.1); }); } });
    isikli(ctx, g => arkaDur(g, AY, 380, 1600, 100, t, 0.6, { elB: ara([0.95, 2.5], [0.98 + 0.1 * v, 0.1], gc(t, 27.5, 27.8) * (1 - gc(t, 28.6, 28.95))), elA: [-0.6, 2.3] }), IGA); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [0, -1], renk: '#8c5042', s: 0.95 } }),
  // 15. çocuklar bakar: karşılarında tek gözlü bir kadın
  plan(29.2, 31.04, (u, t) => kamYol(t, [[28.7, 540, 1000, 1.0], [31.5, 540, 980, 1.14]]), (ctx, t, u, k) => {
    bulB(ctx, 'kapiic', g => { evOnuDs(g, 0, K0, { v: 'aksam', ren: EV2, ac: 1 }); }, 10, 540, 1120, 2.2); isikHale(ctx, 540, 900, 620, 0.4, '#ffe0a0'); const c = gc(t, 30.0, 30.5); isikli(ctx, g => { cocG(g, OC, 700, 1990, 262, t, 1.7, p => { yuz(p, 'genis', [-0.2, -0.45], 1, -0.9 * c, 0.1 - 0.7 * c); p.basEgim = -5 * c; p.elA = [-0.5, 1.8]; p.elB = [0.6, 2.2]; }); cocG(g, KZ, 370, 2000, 256, t, 0.4, p => { yuz(p, 'genis', [0.1, -0.45], 1, -0.9 * c, 0.1 - 0.7 * c); p.basEgim = 7 * c; p.egim = 4 * c; p.elA = [-0.4, 1.7]; p.elB = ara([0.6, 2.2], [1.1, 1.5], c); }); }, IGM); yakinToz(ctx, t, k, '#ffd08a', 0.3, 14);
  }, { renk: 'mum', gec: { tip: 'iceri', p: [540, 1200], g: 2.2, s: 0.9 } }),
  // 16. annenin yüzü: gözünün yerinde hafif bir çukur; yine de gülümser
  plan(31.04, 34.66, (u, t) => kamYol(t, [[30.6, 540, 1060, 1.0], [32.4, 560, 980, 1.2], [33.6, 566, 940, 1.34], [35.2, 540, 1000, 1.14]]), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 9, 620, 1050, 1.15); isikli(ctx, g => { const c = gc(t, 33.4, 34.0); bustG(g, AY, 540, 960, 188, t, 0.4, p => { yuz(p, t % 2.9 < 0.12 ? 'kapali' : 'acik', [-0.1, 0.7], 0.8, -0.8, kar(0.6, 0.15, c)); p.basEgim = 4 - 7 * c; p.elA = ara([-0.5, 2.1], [-0.72, 0.55], c); p.elTipA = c > 0.3 ? 'acik' : 'yumruk'; p.elAciA = derece(20 * c); p.elB = [0.5, 2.1]; }); }, IGA); isikli(ctx, g => { const s = 26 * gc(t, 31.1, 31.6); for (const [K, x, f] of [[KZ, 190 - s, 0.4], [OC, 900 + s, 1.7]]) arkaKisi(g, K, { x, zemin: 2260, R: 236, faz: 0, har: 0, egim: 0, basEgim: 3 * Math.sin(t * 2 + f), elA: [-0.6, 2], elB: [0.6, 2] }, t); }, { sol: true, a: 0.1, b: 0.6, isik: '#ffc070', golge: '#1a0e2a' }); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 17. adam dışarı çıkar; bakar: annesi
  plan(34.66, 36.2, (u, t) => kamYol(t, [[34.2, 540, 1130, 1.24], [36.7, 560, 1060, 1.12]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam', ren: EV2, ac: 0.95, ic: c => { for (const [K, x, f] of [[KZ, 470, 0.4], [OC, 620, 1.7]]) cocG(c, K, x, 1336, 60, t, f, p => { yuz(p, 'acik', [0, 0.1], 1, -0.9, -0.4); }); } }); isikli(ctx, g => { const a = gc(t, 34.5, 35.6), c = gc(t, 35.5, 35.75), s = Math.sin(t * 7) * (1 - a); kisiG(g, OB, kar(540, 610, a), kar(1360, 1650, a) - 8 * Math.abs(s), kar(58, 124, a), t, 0.4, p => { yuz(p, c > 0.4 ? 'genis' : 'acik', [-0.4, 0.1], kar(0.4, 0.5, c), kar(0, 0.7, c), kar(0.2, -0.7, c)); p.egim = 2 * s; p.basEgim = -3 * c; }); }, IGM); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'golgeli', w: 900, ters: 1, renk: '#2a1a24', s: 0.85 } }),
  // 18. "Sen buraya kadar gelir, çocuklarımı nasıl korkutursun!" — ve annesini kovar
  plan(36.2, 39.54, (u, t) => kamYol(t, [[35.7, 540, 1090, 1.04], [38.0, 580, 1070, 1.24, 0.015], [40.0, 460, 1090, 1.2]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'aksam', ren: EV2, ac: 0.9 }); const c = gc(t, 38.55, 39.0), s = Math.sin(t * 8.5); isikli(ctx, g => { kisiG(g, AY, 300 - 60 * c, 1660, 108, t, 0.4, p => { yuz(p, 'acik', [0.7, -0.1], 1, -1.2, -0.5); p.basEgim = 6 - 2 * c; p.egim = -5 - 4 * c; p.elA = [-0.4, 1.9]; p.elB = [0.35, 1.6]; p.elTipB = 'acik'; p.elAciB = derece(-50); }); kisiG(g, OB, 720, 1670, 126, t, 0.4, p => { yuz(p, 'acik', [-0.7, 0.1], -0.3, 1.2, -0.8); kon(p, t, S_B, -0.8); p.kizar = 1; p.don = -0.8; p.basEgim = -4 + 2.4 * s * (1 - c); p.egim = -4; p.elA = ara([-1.4, 0.75 + 0.16 * s], [-1.75, 0.3], c); p.elTipA = 'isaret'; p.elAciA = derece(-78); p.elB = ara([1.2, 1.0 - 0.2 * s], [0.95, 2.4], c); p.elTipB = c > 0.5 ? 'yumruk' : 'acik'; }); }, IGM); kararti(ctx, 0.14 * c); yaprakDusT(ctx, t, 12);
  }, { renk: 'altin', gec: { tip: 'akis', yon: [1, 0], renk: '#2a1a24', s: 0.75 } }),
  // 19. "Yanlış adrese gelmişim." — oğlunu hiç mahcup etmez
  plan(39.54, 42.34, (u, t) => kamYol(t, [[39.0, 540, 1000, 1.06], [42.8, 540, 960, 1.22]]), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 10, 620, 1050, 1.15); isikli(ctx, g => { const c = gc(t, 40.7, 41.3), p = bustG(g, AY, 540, 990, 192, t, 0.4, p => { yuz(p, c > 0.5 ? (t > 41.6 ? 'kapali' : 'yari') : 'acik', [0.3, kar(0, 0.8, c)], 0.95, -1.0, 0.35); kon(p, t, S_M, 0.35); p.basEgim = 3 + 6 * c; p.elA = ara([-0.6, 2.2], [-0.05, 1.45], c); p.elTipA = 'acik'; p.elAciA = derece(62); p.elB = [0.5, 2.2]; }); gozYasi(g, AY, p, -1, aralik(t, 41.0, 42.4) * 1.1); }, IGA); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 20. geri döner: akşam yolunda tek başına
  plan(42.34, 43.96, (u, t) => kamYol(t, [[41.8, 540, 1100, 1.2], [44.5, 540, 1020, 1.0]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const a = aralik(t, 41.8, 44.5); yuruS(g, AY, 540, kar(1640, 1520, a), kar(112, 90, a), t * 0.85, 0.2, { basEgim: 5, elA: [-0.5, 2.3], elB: [0.5, 2.3] }); }, IGA); yaprakDusT(ctx, t, 16); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'damla', p: [470, 1080], h: [540, 1400], s: 1.05 } }),
  // 21. bir davet mektubu gelir: mezunlar toplantısı
  plan(43.96, 46.68, (u, t) => kamYol(t, [[43.4, 560, 1080, 1.0], [45.6, 540, 1110, 1.16], [47.2, 540, 1130, 1.24]]), (ctx, t, u, k) => {
    evB(ctx, 'gun', 6, 480, 1060, 1.12, EV2); const a = gc(t, 44.7, 45.3); isikli(ctx, g => { kisiG(g, OB, 540, 1900, 172, t, 0.4, p => { yuz(p, 'acik', [0.05 * Math.sin(t * 2.4), 0.9], 0.7, 0, 0.3); p.basEgim = 4; const bitir = tutan(g, OB, p, 540, 1400, 0.72, t, { kep: 1 }); p.elA[1] = kar(2.4, p.elA[1], a); PA = [p, bitir]; }); if (a > 0.6) gorun(g, aralik(a, 0.6, 0.95), () => PA[1]()); const q = 1 - gc(t, 45.0, 45.3); if (q > 0.01) gorun(g, q, c => { const v = gc(t, 43.9, 44.7); zarfT(c, kar(980, 540, v), kar(620, 1370, v) - 90 * Math.sin(Math.PI * v), 1.25, 0.5 * (1 - v)); }); }, IG.gun); yakinToz(ctx, t, k, '#ffffff', 0.2, 12);
  }, { renk: 'gun', gec: { tip: 'kuslar', s: 1.25 } }),
  // 22. "Yaşadığım yerleri bir gezeyim." — çocukluğunun yolu
  plan(46.68, 48.62, (u, t) => kamYol(t, [[46.1, 540, 1010, 1.0], [49.1, 540, 1040, 1.12]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gun' }); kusSuru(ctx, t, 46.6, 470, 5); isikli(ctx, g => { const a = aralik(t, 46.1, 49.1), s = Math.sin(t * 5.6); kisiG(g, OB, 540, kar(1600, 1740, a) - 7 * Math.abs(s), kar(106, 128, a), t, 0.4, p => { yuz(p, 'acik', [0.7 * Math.sin(t * 1.6), -0.15], 0.8, 0, 0.45); kon(p, t, S_B, 0.4); p.egim = 1.6 * s; p.basEgim = 4 * Math.sin(t * 1.6); p.elA = [-1.0, 2.6 + 0.16 * s]; p.elB = [1.0, 2.6 - 0.16 * s]; }); }, IG.gun); tacYaprakDus(ctx, t, 12); yakinToz(ctx, t, k, '#ffffff', 0.2, 12);
  }, { renk: 'gun', gec: { tip: 'sayfa', s: 1.05 } }),
  // 23. bir komşu onu tanır
  plan(48.62, 50.96, (u, t) => kamYol(t, [[48.1, 470, 1070, 1.06], [51.5, 580, 1070, 1.18]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gun' }); const c = gc(t, 50.0, 50.4); isikli(ctx, g => { kisiG(g, OB, 310, 1680, 122, t, 0.4, p => { yuz(p, 'acik', [kar(-0.6, 0.8, c), 0], 0.7, 0, 0.4); p.don = c; p.basEgim = 3 * c; }); const a = gc(t, 48.7, 50.0), s = Math.sin(t * 6) * (1 - a); kisiG(g, KM_, kar(900, 750, a), kar(1580, 1680, a) - 6 * Math.abs(s), kar(98, 118, a), t, 1.3, p => { yuz(p, c > 0.4 ? 'genis' : 'acik', [-0.8, 0], 0.9, 0, 0.55); p.don = -0.6; p.egim = 2 * s; p.basEgim = -4; p.elA = ara([-0.95, 2.5], [-1.15, 0.7], c); p.elTipA = 'acik'; p.elAciA = derece(-20); }); }, IG.gun); tacYaprakDus(ctx, t, 10);
  }, { renk: 'gun', gec: { tip: 'golgeli', w: 1000, renk: '#33402a', s: 0.9 } }),
  // 24. "Annen öldü." — hiç umurunda olmaz: "Hayattayken bir anlam ifade etmiyordu ki…"
  plan(50.96, 55.26, (u, t) => kamYol(t, [[50.4, 640, 1050, 1.18], [51.6, 640, 1050, 1.24], [53.0, 420, 1050, 1.24], [55.8, 400, 1030, 1.38]]), (ctx, t, u, k) => {
    yoB(ctx, 'gun', 6, 540, 1040, 1.12); const c = gc(t, 51.9, 52.4) * (1 - gc(t, 54.9, 55.3)), n = Math.sin((t - 51.7) * 4) * gc(t, 51.7, 52.0) * (1 - gc(t, 52.8, 53.1)); isikli(ctx, g => { kisiG(g, KM_, 770, 1780, 144, t, 1.3, p => { yuz(p, 'yari', [-0.7, 0.4], 1, -1.1, -0.35); kon(p, t, S_K, -0.35); p.don = -0.6; p.basEgim = -6; p.elA = [-0.1, 1.5]; p.elTipA = 'acik'; p.elAciA = derece(60); p.elB = [0.5, 2.2]; }); kisiG(g, OB, 320, 1790, 150, t, 0.4, p => { yuz(p, 'yari', [kar(0.7, -0.7, c), 0], 0.5, 0.2, -0.15); kon(p, t, S_B, -0.15); p.don = kar(0.7, -0.5, c); p.basEgim = 3 - 7 * c + 3 * n; p.elA = ara([-0.95, 2.5], [-1.2, 1.3], c); p.elB = ara([0.95, 2.5], [1.2, 1.3], c); p.elTipA = p.elTipB = c > 0.3 ? 'acik' : 'yumruk'; p.elAciA = derece(-60 * c); p.elAciB = derece(60 * c); }); }, IGP); kararti(ctx, 0.12, '40,44,70'); yaprakDusT(ctx, t, 12);
  }, { renk: 'soguk', gec: { tip: 'iceri', p: [750, 1040], g: 1.6, s: 0.85 } }),
  // 25. "Sana bir mektup bıraktı annen, okur musun?"
  plan(55.26, 57.66, (u, t) => kamYol(t, [[54.8, 540, 1070, 1.1], [58.2, 540, 1130, 1.32]]), (ctx, t, u, k) => {
    yoB(ctx, 'gun', 6, 540, 1040, 1.12); const a = gc(t, 55.7, 56.3), b = gc(t, 56.9, 57.4), X = 545, Y = 1330; isikli(ctx, g => { kisiG(g, KM_, 800, 1780, 144, t, 1.3, p => { yuz(p, 'acik', [-0.7, 0.3], 0.9, -0.8, 0.2); kon(p, t, S_K, 0.2); p.don = -0.6; p.basEgim = -4; p.elA = ara([-0.9, 2.4], hedef(p, 1, X + 100, Y + 6), a); p.elB = [0.5, 2.2]; }); kisiG(g, OB, 280, 1790, 150, t, 0.4, p => { yuz(p, 'acik', [0.7, kar(0, 0.8, b)], 0.6, 0, -0.1); p.don = 0.7; p.basEgim = 4; p.elB = ara([0.95, 2.5], hedef(p, 1, X - 104, Y + 10), b); }); if (a > 0.05) { zarfT(g, kar(700, X, a), kar(1500, Y, a), 1.0, 0.06 * Math.sin(t * 2)); elCiz(g, KM_, 144, [kar(790, X + 104, a), kar(1500, Y + 8, a)], -1, 'yumruk', t, 0.3); if (b > 0.9) elCiz(g, OB, 150, [X - 106, Y + 12], 1, 'yumruk', t, -0.3); } }, IG.altin); isikHale(ctx, X, Y, 260, 0.4 * a, '#ffe4a8'); yakinToz(ctx, t, k, '#fff0c0', 0.28, 14);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.8 } }),
  // 26. büyük ağacın altında oturur, mektubu açar: "Sevgili oğlum…"
  plan(57.66, 61.6, (u, t) => kamYol(t, [[57.1, 540, 1080, 1.0], [59.8, 540, 1190, 1.18], [61.8, 540, 1330, 1.7]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { let bitir; oturG(g, OB, 540, 1700, 140, t, 0.4, p => { yuz(p, 'acik', [0.3 * Math.sin(t * 2.2), 0.95], 0.6, -0.2, 0); p.basEgim = 5; bitir = tutan(g, OB, p, 540, 1430, 0.62, t); }); bitir(); }, IGA); isikHale(ctx, 540, 1420, 300, 0.35 * gc(t, 59.4, 60.4), '#ffe4a8'); yakinToz(ctx, t, k, '#ffc878', 0.34, 16);
  }, { renk: 'altin', gec: { tip: 'bulut', p: [540, 700], renk: '#ffe6cc', s: 1.15 } }),
  // 27. "Sen benim hayattaki en değerli varlığımsın." — bahar tepesinde küçük oğluna sarılan anne (iki gözü de sağlam)
  plan(61.6, 64.22, (u, t) => kamYol(t, [[61.0, 540, 1180, 1.24], [64.8, 540, 1130, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 820, 1000, 0.8, t, '#fff0c8'); isikHale(ctx, 540, 1180, 520, 0.55, '#fff0c0'); isikli(ctx, g => { sarilH(g, AI, OK_, 540, 1700, 146, t, 0.4); }, IG.nur); kalpUcus(ctx, t, 540, 1040, 6, 0.9, 170, 330); tacYaprakDus(ctx, t, 22); yakinToz(ctx, t, k, '#fff4d8', 0.36, 18);
  }, { renk: 'nur', gec: { tip: 'iceri', p: [540, 1420], g: 2.6, s: 1.1 } }),
  // 28. "Utanç vesilesi olarak kaldığım için özür diliyorum." — onu okul bahçesinde uzaktan seyreder
  plan(64.22, 68.34, (u, t) => kamYol(t, [[63.7, 430, 1060, 1.02], [66.4, 600, 1060, 1.1], [68.9, 690, 1010, 1.26]]), (ctx, t, u, k) => {
    okulDs(ctx, t, k, { v: 'gun', kantin: 0 }); isikli(ctx, g => { const s = 50 * Math.sin(t * 1.7); topT(g, 300 + 1.7 * s, 1540 - 70 * Math.abs(Math.sin(t * 3.4)), 27, t * 4); cocKos(g, OO, 190 + s, 1530, 96, t, 0.4, 7); cocKos(g, RA, 420 + s, 1560, 98, t, 1.7, 7.4); }, IG.gun);
    isikli(ctx, g => { const p = kisiG(g, AT, 790, 1960, 178, t, 0.4, p => { yuz(p, t > 67.3 ? 'kapali' : 'acik', [-0.8, 0.3], 0.95, -1.0, 0.15 - 0.3 * gc(t, 66.0, 67)); p.don = -0.7; p.basEgim = -6; p.elA = [-0.1, 1.45]; p.elTipA = 'acik'; p.elAciA = derece(62); p.elB = [0.5, 2.2]; }); gozYasi(g, AT, p, -1, aralik(t, 66.4, 67.8) * 1.1); }, IG.gun); govdeOnT(ctx, k); yakinToz(ctx, t, k, '#fff0c0', 0.26, 14);
  }, { renk: 'gun', gec: { tip: 'yaprak', ren: ['#ffc0cf', '#fff0f0', '#f5a3b6', '#c8dc8c', '#ffd9e2'], s: 1.1 } }),
  // 29. "Acaba kalkar da seni bir kere bile görebilir miyim, diye dua ediyordum." — gece bahçede, lambanın altında
  plan(68.34, 72.5, (u, t) => kamYol(t, [[67.8, 540, 1120, 1.02], [73.0, 520, 1090, 1.16]]), (ctx, t, u, k) => {
    evOnuDs(ctx, t, k, { v: 'gece', ac: 0.4 }); isikli(ctx, g => { kisiG(g, AY, 540, 1680, 120, t, 0.4, p => { yuz(p, 'acik', [kar(-0.8, 0.1, gc(t, 70.4, 71.4)), kar(0, -0.6, gc(t, 71.0, 72.0))], 0.95, -0.8, 0.3); p.basEgim = 3 * Math.sin(t * 0.9); const c = gc(t, 71.2, 72.2); p.elA = ara([-0.35, 1.8], [-0.5, 1.15], c); p.elB = ara([0.35, 1.9], [0.5, 1.15], c); if (c > 0.5) { p.elTipA = p.elTipB = 'acik'; p.dirA = [-1.36, 1.92]; p.dirB = [1.36, 1.92]; p.elAciA = derece(-14); p.elAciB = derece(14); } }); }, IGM); yakinToz(ctx, t, k, '#ffd08a', 0.34, 18);
  }, { renk: 'gece', gec: { tip: 'daire', p: [790, 1500], r0: 40, s: 1.05 } }),
  // 30. duası yıldızlara karışır
  plan(72.5, 74.08, (u, t) => kamYol(t, [[72.0, 540, 1080, 1.1], [74.6, 540, 900, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'gece' }); isikHale(ctx, 560, 620, 520, 0.4, '#c8d4ff'); isikli(ctx, g => { arkaDur(g, AY, 560, 1650, 110, t, 0.6, { basEgim: -3, elA: [-0.9, 0.6], elB: [0.9, 0.6], elTipA: 'acik', elTipB: 'acik' }); }, IGG); isikTane(ctx, t, 560, 1250, 22, 1050, 300, 1, '#ffe6b0'); yakinToz(ctx, t, k, '#a8b8ff', 0.3, 16);
  }, { renk: 'gece', gec: { tip: 'sis', s: 0.9 } }),
  // 31. "Sen küçükken bir kaza geçirmiştin…" — bisikletle yokuş aşağı
  plan(74.08, 75.66, (u, t) => kamYol(t, [[73.5, 540, 1090, 1.02], [76.2, 540, 1160, 1.2]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'gun' }); const a = aralik(t, 73.6, 76.0), z = kar(1760, 1600, a), s = kar(1.12, 0.84, a), x = 540 + 46 * Math.sin(t * 2.6), e = 5 * Math.cos(t * 2.6); isikli(ctx, g => { g.save(); g.translate(x, z); g.rotate(derece(e)); bisikletArkaT(g, 0, 0, s); gidonT(g, 0, -470 * s, s); const R = 168 * s; arkaKisi(g, OK_, { x: 0, zemin: -36 * s, R, faz: t * 9, har: 0.7, egim: 0, basEgim: 0, elA: [-1.55, 1.3], elB: [1.55, 1.3] }, t); g.restore(); }, IG.gun); tacYaprakDus(ctx, t, 12);
  }, { renk: 'gun', gec: { tip: 'murekkep', s: 1.0 } }),
  // 32. yolda devrilmiş bisiklet; çocuğu annesi kucaklar
  plan(75.66, 77.76, (u, t) => kamYol(t, [[75.3, 540, 1400, 1.34, 0.03], [76.3, 540, 1380, 1.22, 0], [78.3, 540, 1140, 1.12]]), (ctx, t, u, k) => {
    koyYoluDs(ctx, t, k, { v: 'aksam' }); isikli(ctx, g => { const a = gc(t, 76.15, 76.6); gorun(g, a, c => sarilH(c, AI, OS, 540, 1560, 128, t, 0.4, { gz: 'kapali', cg: 'yari' })); bisikletYatT(g, 520, 1790, 1.02, Math.max(0, 1.6 - (t - 75.6)) * 2); }, IGA); tozHalkaT(ctx, 520, 1780, aralik(t, 75.55, 76.7)); kararti(ctx, 0.12); yakinToz(ctx, t, k, '#ffc878', 0.3, 14);
  }, { renk: 'altin', gec: { tip: 'isik', p: [540, 1100], s: 0.8 } }),
  // 33. "Bir anne olarak tek gözle yaşamana müsaade edemezdim." — kararını verir
  plan(77.76, 80.86, (u, t) => kamYol(t, [[77.2, 530, 1050, 1.02], [79.6, 545, 1030, 1.08], [81.4, 560, 1015, 1.14]]), (ctx, t, u, k) => {
    tpB(ctx, 'aksam', 7, 600, 1060, 1.12); isikli(ctx, g => { cocG(g, OS, 290, 1900, 214, t, 1.1, p => { yuz(p, 'yari', [0.5, 0.2], 0.9, -1.0, -0.3); p.basEgim = 8; p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; }); const c = gc(t, 79.0, 79.8), p = kisiG(g, AI, 700, 1920, 178, t, 0.4, p => { yuz(p, c > 0.6 ? 'yari' : 'acik', [-0.7, 0.55], 0.95, -1.0, kar(-0.2, 0.35, c)); p.don = -0.5; p.basEgim = -7; p.elA = hedef(p, 1, 408, 1318); p.elTipA = 'acik'; p.elAciA = derece(-150); p.elB = ara([0.6, 2.2], [0.12, 1.45], c); p.elTipB = c > 0.3 ? 'acik' : 'yumruk'; p.elAciB = derece(-62 * c); }); gozYasi(g, AI, p, -1, aralik(t, 78.6, 80.0) * 1.1); }, IGA); isikHale(ctx, 690, 1240, 260, 0.45 * gc(t, 79.6, 80.6), '#ffd890'); yakinToz(ctx, t, k, '#ffc878', 0.32, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.9 } }),
  // 34. "Sana o gözü ben verdim." — ışık annenin gözünden çocuğunun gözüne geçer
  plan(80.86, 82.42, (u, t) => kamYol(t, [[80.3, 540, 1000, 1.08], [83.0, 440, 1010, 1.3]]), (ctx, t, u, k) => {
    tpB(ctx, 'safak', 9, 600, 1060, 1.12); const a = gc(t, 80.9, 81.35), b = gc(t, 81.35, 81.95), Q = [0, 0, 0, 0]; isikli(ctx, g => { const K1 = t < 81.12 ? AI : AT, p = kisiG(g, K1, 760, 1930, 184, t, 0.4, p => { yuz(p, 'acik', [-0.8, 0.4], 0.9, -0.6, 0.85); p.don = -0.5; p.basEgim = -6; p.elA = [-0.05, 1.5]; p.elTipA = 'acik'; p.elAciA = derece(62); p.elB = [0.5, 2.2]; }); [Q[0], Q[1]] = yuzNokta(K1, p, 0.38, 0.04); const K2 = t < 81.86 ? OS : OK_, q = cocG(g, K2, 290, 1920, 236, t, 1.1, p => { yuz(p, b > 0.8 ? 'genis' : 'acik', [0.5, -0.2], 0.9, 0, kar(-0.1, 0.8, b)); p.basEgim = 6; p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; }); [Q[2], Q[3]] = yuzNokta(K2, q, 0.38, 0.04); }, IG.nur);
    isikHale(ctx, Q[0], Q[1], 200, 1.1 * a * (1 - gc(t, 81.5, 82.1)), '#fff0c0'); isikAkis(ctx, t, [Q[0], Q[1]], [Q[2], Q[3]], 210, 26, a * (1 - 0.6 * gc(t, 82.0, 82.4))); isikHale(ctx, Q[2], Q[3], 260, 1.2 * Math.sin(Math.PI * Math.min(1, aralik(t, 81.4, 82.7))), '#fff4cc'); parilti(ctx, Q[2], Q[3], 60, b * (1 - gc(t, 82.0, 82.4)), '#ffffff'); yakinToz(ctx, t, k, '#fff4d8', 0.4, 20);
  }, { renk: 'nur', gec: { tip: 'isik', p: [690, 1240], s: 0.7 } }),
  // 35. "Ve sen her o gözle dünyaya baktığında…" — büyümüş oğlunun gözünde annesi
  plan(82.42, 84.0, (u, t) => kamYol(t, [[81.9, 540, 960, 1.0], [84.6, 540, 960, 1.24]]), (ctx, t) => {
    const kp = Math.max(0, 1 - gc(t, 82.3, 82.75) * 1.02); gozMakroT(ctx, t, OB, 2100, 540, 980, kp, c => { c.save(); c.globalAlpha = 0.86; c.beginPath(); c.arc(0, 0, 0.62, 0, 7); c.clip(); const q = c.createLinearGradient(0, -0.6, 0, 0.6); q.addColorStop(0, '#ffe8b4'); q.addColorStop(0.62, '#f6b878'); q.addColorStop(0.63, '#7a9a4a'); q.addColorStop(1, '#3e5a30'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); hale(c, 0, -0.05, 0.6, '#fff6d8', 0.9); c.scale(0.001, 0.001); const p = dur(0, 640, 138, t, 0.4); yuz(p, 'mutlu', [0, 0], 0.7, 0, 1); p.elA = [-0.95, 1.2]; p.elB = [0.95, 1.2]; p.elTipA = p.elTipB = 'acik'; insanCiz(c, AT, p, t); c.restore(); });
    const d = gc(t, 83.2, 83.9); if (d > 0.02) { ctx.save(); ctx.globalAlpha = 0.85 * d; const q = ctx.createLinearGradient(0, 1120, 0, 1210); q.addColorStop(0, 'rgba(235,246,255,0.2)'); q.addColorStop(1, 'rgba(255,255,255,0.95)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(250, 1110); ctx.quadraticCurveTo(540, 1290 + 14 * d, 850, 1080); ctx.quadraticCurveTo(540, 1250, 250, 1110); ctx.fill(); ctx.restore(); } isikHale(ctx, 540, 980, 560, 0.25, '#ffe4b0');
  }, { renk: 'altin', gec: { tip: 'iceri', p: [430, 1090], g: 2.6, s: 0.8 } }),
  // 36. "İşte benim aslan oğlum, seninle gurur duyuyordum."
  plan(84.0, 86.5, (u, t) => kamYol(t, [[83.4, 540, 1220, 1.36], [85.4, 540, 1130, 1.12], [87.0, 540, 1110, 1.06]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); isinlar(ctx, 540, 900, 1100, 0.9, t, '#fff0c8'); isikHale(ctx, 540, 1080, 560, 0.5, '#fff0c0'); isikli(ctx, g => { const p = dur(548, 1650, 146, t, 0.4); golge(g, 548, 1656, 240, 0.3); yuz(p, t > 85.5 ? 'mutlu' : 'acik', [-0.1, 0.7], 0.7, 0, 1); p.basEgim = -5; p.elA = [-0.62, 1.95]; p.elB = [0.62, 1.95]; nefes(p, t); insanCiz(g, AT, p, t); cocG(g, OK_, 540, 1716, 150, t, 1.1, p => { yuz(p, t > 85.6 ? 'mutlu' : 'acik', [0.1, -0.5], 0.9, 0, 1); p.basEgim = 3; const c = gc(t, 84.1, 84.8); p.elA = ara([-0.95, 2.5], [-0.12, 1.55], c); p.elB = [0.95, 2.5]; p.elTipA = 'acik'; }); for (const s of [-1, 1]) elCiz(g, AT, 146, [540 + s * 92, 1352], s, 'acik', t, derece(s * -28)); }, IG.nur); tacYaprakDus(ctx, t, 20); yakinToz(ctx, t, k, '#fff4d8', 0.36, 18);
  }, { renk: 'nur', gec: { tip: 'disari', p: [540, 1060], g: 1.8, s: 1.0 } }),
  // 37. "Seni sonsuza dek sevecek olan annen." — mektubu göğsüne bastırır; ışıktan bir el omzundadır
  plan(86.5, 88.36, (u, t) => kamYol(t, [[86.0, 540, 1140, 1.2], [88.9, 540, 1080, 1.04]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'aksam' }); const a = gc(t, 86.7, 87.5); isikHale(ctx, 690, 1060, 420, 0.7 * a, '#fff0c4'); gorun(ctx, 0.62 * a, c => isikli(c, g => { const p = dur(700, 1600, 120, t, 0.4); yuz(p, 'mutlu', [-0.4, 0.6], 0.7, 0, 0.9); p.basEgim = -9; p.elA = hedef(p, 1, 610, 1300); p.elTipA = 'acik'; p.elAciA = derece(-120); p.elB = [0.5, 2.2]; insanCiz(g, AY, p, t); }, IG.nur)); isikli(ctx, g => { golge(g, 460, 1716, 240, 0.34); const p = cokmus(460, 1710, 136, t, 0.4); yuz(p, 'kapali', [0, 0.8], 0.9, -1.2, -0.5); p.basEgim = 9 + 1.2 * Math.sin(t * 5); p.y += 3 * Math.abs(Math.sin(t * 5)); p.elA = [-0.18, 1.35]; p.elB = [0.3, 1.7]; insanCiz(g, OB, p, t); const [X, Y] = elYeri(p, [0.05, 1.55]); mektupT(g, X, Y, 0.36, 0.12); for (const [h, y] of [[[-0.2, 1.4], -1], [[0.34, 1.78], 1]]) elCiz(g, OB, 136, elYeri(p, h), y, 'acik', t, derece(y * -70)); gozYasi(g, OB, p, -1, aralik(t, 86.6, 87.8) * 1.1); gozYasi(g, OB, p, 1, aralik(t, 87.1, 88.3) * 1.1); }, IGA); isikTane(ctx, t, 690, 1300, 14, 700, 200, a); yakinToz(ctx, t, k, '#ffc878', 0.32, 16);
  }, { renk: 'altin', gec: { tip: 'sis', s: 0.9 } }),
  // 38. kapanış: anne oğul sarılır, gün doğar
  plan(88.36, 94.6, (u, t) => kamYol(t, [[87.8, 560, 1150, 1.14], [94.8, 540, 1040, 1.0]]), (ctx, t, u, k) => {
    tepeDs(ctx, t, k, { v: 'safak', ren: CCK_ }); kusSuru(ctx, t, 89.0, 560, 5); isinlar(ctx, 430, 1000, 900, 0.7, t, '#ffe2a0'); isikHale(ctx, 430, 1330, 420, 0.5, '#fff0c0'); isikli(ctx, g => { sarilH(g, AT, OO, 420, 1760, 132, t, 0.4); }, IG.nur); kalpUcus(ctx, t, 420, 1180, 5, 0.8, 130, 220); tacYaprakDus(ctx, t, 18);
  }, { renk: 'nur', gec: { tip: 'kuslar', s: 1.2 } }),
];

