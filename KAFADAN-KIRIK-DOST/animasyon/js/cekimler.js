// KAFADAN KIRIK DOST — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- REFERANS GÖRÜNÜMÜ (sıcak, eskitilmiş kâğıt dokulu çizgi film)
// Her çekim: sıcak renk tonu + kâğıt lekeleri + ince grein + yumuşak vinyet. Arka plan hafif bulanık (alan derinliği),
// karakter belden yukarı, yakın çerçevede. Altyazı ve yazılar bu katmanın üstünde temiz kalır.
function dokulariHazirla() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 960;
  const g = c.getContext('2d'), im = g.createImageData(540, 960), r = rastgele(91);
  for (let i = 0; i < im.data.length; i += 4) { const v = 112 + r() * 32; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  // kâğıt lekeleri: büyük, yumuşak, açık-koyu benekler
  const l = document.createElement('canvas'); l.width = 540; l.height = 960; const lg = l.getContext('2d'), r2 = rastgele(17);
  for (let i = 0; i < 340; i++) {
    const x = r2() * 540, y = r2() * 960, s = 6 + r2() * 46, ac = r2() < 0.5;
    lg.fillStyle = ac ? `rgba(255,255,255,${0.05 + r2() * 0.08})` : `rgba(0,0,0,${0.05 + r2() * 0.08})`;
    lg.beginPath(); lg.ellipse(x, y, s, s * (0.6 + r2() * 0.6), r2() * 3, 0, Math.PI * 2); lg.fill();
  }
  g.filter = 'blur(5px)'; g.drawImage(l, 0, 0); g.filter = 'none';
  DOKU.grein = c;
}
function isikSeritleri(ctx, t) {      // pencereden süzülen sıcak ışık: çok hafif, yavaş
  const g = ctx.createRadialGradient(W * 0.3, H * 0.18, 40, W * 0.3, H * 0.18, H * 0.75);
  g.addColorStop(0, 'rgba(255,226,170,0.16)'); g.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function vinyet(ctx) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(236,178,104,0.55)'; ctx.fillRect(0, 0, W, H);   // sıcak ton
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,240,214,1)'; ctx.fillRect(0, 0, W, H);       // hafif sepya
  if (DOKU.grein) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.34; ctx.imageSmoothingEnabled = true; ctx.drawImage(DOKU.grein, 0, 0, W, H); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.78);
  v.addColorStop(0, 'rgba(60,36,20,0)'); v.addColorStop(1, 'rgba(60,36,20,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function grein() { }
// arka planı bulanık çiz (alan derinliği)
let BG = null, BG_CTX = null;
function bulanik(ctx, ciz, px = 5) {
  if (!BG) { BG = document.createElement('canvas'); BG.width = W; BG.height = H; BG_CTX = BG.getContext('2d'); }
  const m = ctx.getTransform(); BG_CTX.setTransform(1, 0, 0, 1, 0, 0); BG_CTX.clearRect(0, 0, W, H); BG_CTX.setTransform(m);
  const asil = ctx; ciz.length ? ciz(BG_CTX) : (() => { throw new Error('bulanik: ciz(c) bekler'); })();
  asil.save(); asil.setTransform(1, 0, 0, 1, 0, 0); asil.filter = `blur(${px}px)`; asil.drawImage(BG, 0, 0); asil.restore();
}
// gözler: renkli iris + büyük parlak ışık (referanstaki iri, canlı bakış)
function gozCiz(ctx, K, R, x, y, tip, bak, s, kapak = 0) {
  const r = 0.23 * R;
  ctx.save(); ctx.translate(x, y);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = 0.06 * R;
  if (K.makyaj) { ctx.fillStyle = rgba(K.makyaj, 0.42); ctx.beginPath(); ctx.ellipse(s * 0.02 * R, -0.11 * R, r * 1.2, r * 0.74, s * 0.12, 0, Math.PI * 2); ctx.fill(); }
  if (tip === 'mutlu') { ctx.beginPath(); ctx.arc(0, 0.06 * R, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'kapali') { ctx.beginPath(); ctx.arc(0, -0.05 * R, r * 0.75, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); ctx.restore(); return; }
  if (tip === 'sikik') { ctx.beginPath(); ctx.moveTo(-s * r * 0.8, -r * 0.6); ctx.lineTo(s * r * 0.55, 0); ctx.lineTo(-s * r * 0.8, r * 0.6); ctx.stroke(); ctx.restore(); return; }
  const rr = tip === 'genis' ? r * 1.12 : r;
  daire(ctx, 0, 0, rr, '#fffdf6', 0.05 * R);
  const kap = tip === 'yari' ? 0.5 : tip === 'bezgin' ? 0.62 : kapak;
  const by = kap > 0.3 ? Math.max(bak[1], kap * 0.7) : bak[1];
  const ir = (tip === 'genis' ? 0.1 : 0.125) * R, ix = bak[0] * rr * 0.4, iy = by * rr * 0.4;
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rr - 0.02 * R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = K.iris || '#7a5232'; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rgba(KONTUR, 0.7); ctx.lineWidth = 0.025 * R; ctx.stroke();
  ctx.fillStyle = '#20140e'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - ir * 0.38, iy - ir * 0.38, ir * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ix + ir * 0.35, iy + ir * 0.3, ir * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (kap > 0.02) {
    const ky = -rr + kap * 2 * rr;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = K.deri; ctx.fillRect(-rr - 2, -rr - 2, rr * 2 + 4, ky + rr + 2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-rr * Math.sqrt(Math.max(0, 1 - (ky / rr) ** 2)), ky); ctx.lineTo(rr * Math.sqrt(Math.max(0, 1 - (ky / rr) ** 2)), ky); ctx.lineWidth = 0.05 * R; ctx.stroke();
  }
  daire(ctx, 0, 0, rr, null, 0.05 * R);
  if (K.kadin) {
    ctx.lineWidth = 0.04 * R;
    for (let k = 0; k < 3; k++) { const a = derece(s > 0 ? -30 + k * 20 : -150 - k * 20); ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.lineTo(Math.cos(a) * rr * 1.36, Math.sin(a) * rr * 1.36 - 0.02 * R); ctx.stroke(); }
  }
  if (K.cil) {        // çiller
    ctx.fillStyle = rgba('#b0603a', 0.55);
    for (const [cx, cy] of [[0.0, 0.42], [0.1, 0.48], [-0.06, 0.52], [0.16, 0.4]]) { ctx.beginPath(); ctx.arc(s * (cx + 0.06) * R, cy * R, 0.022 * R, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
// yakın çekim kamerası: kafa ekranda (540, ky) civarında, z yakınlık
const YK = (p, z = 1.9, ky = 640, zoom = 0.05) => { const [hx, hy] = kafaMerkezi(p); return KD(hx, hy, ky, z, zoom); };
// sabit yakın çekim için kafa merkezini kişi parametrelerinden hesapla (çizimden önce kamera gerekir)
const yakin = (x, zemin, R, z = 1.9, ky = 640, zoom = 0.05, dy = 0) => KD(x, zemin - 5.89 * R - 1.3 * R + dy, ky, z, zoom);
// KAFADAN KIRIK DOST — tek erkek anlatıcı (podcast). Anlatıcı masada konuşurken ağzı hep oynar; anlattığı "kafadan kırık dost"
// ve diğerleri konuşmaz (ağızları kapalı, yalnız mimik ve hareket).
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
const gulumse = (p, g = 0.7) => { p.agiz = Object.assign({}, p.agiz, { gulum: Math.max(p.agiz.gulum || 0, g) }); };
const sirit = p => { p.agiz = { acik: 0.16, sekil: 'A', gulum: 1 }; };
function kisiCiz(ctx, t, ad, x, zemin, R, faz, o = {}) {
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.4 }, goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  p.elA = [-0.95, 3.0]; p.elB = [0.95, 3.0]; p.elTipA = p.elTipB = 'acik';
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
const YKN = (x, zemin, z = 2.3, zoom = 0.05) => yakin(x, zemin, 100, z, 700, zoom);
// ---------------------------------------------------------------- podcast masasındaki anlatıcı
const JEST = [[[-1.5, 1.2], [0.9, 2.3], -25, 0, 'acik', 'acik'], [[-0.9, 2.3], [1.4, 0.9], 0, 50, 'acik', 'isaret'], [[-1.3, 1.5], [1.3, 1.5], -30, 30, 'acik', 'acik'], [[-0.6, 1.6], [0.9, 2.3], -10, 0, 'yumruk', 'acik']];
function podcastCekim(a, b, ek, o = {}) {
  return sahne(a, b, KD(540, POD.oturak - 3.3 * 110 - 1.3 * 110, 700, 2.0, 0.06), function (ctx, t) {
    bulanik(ctx, c => podcastOdasi(c, t), 5);
    const p = oturan(540, POD.oturak, 110, t, 0.4);
    Object.assign(p, { agiz: sesAgiz(t, 1.05), goz: { tip: 'acik', bak: [-0.15 + 0.2 * Math.sin(t * 0.5), 0.05] }, kas: { yuk: 0.35, kiz: 0 } });
    yuzHareket(p, t, 1.2);
    p.elA = [-0.9, 2.3]; p.elB = [0.9, 2.3]; p.elTipA = p.elTipB = 'acik';
    const n = Math.floor(t / 2.1), j = JEST[n % JEST.length], u = (t % 2.1) / 2.1, g = Math.min(gecis(u, 0, 0.2), 1 - gecis(u, 0.8, 1));
    p.elA = karN(p.elA, j[0], g); p.elB = karN(p.elB, j[1], g); if (g > 0.5) { p.elAciA = derece(j[2]); p.elAciB = derece(j[3]); p.elTipA = j[4]; p.elTipB = j[5]; }
    if (o.ayar) o.ayar(p, t);
    insanCiz(ctx, KARAKTER.anlatici, p, t); this.p = p;
    podcastMasa(ctx, t);
    studyoMikrofon(ctx, 760, 1250);
  }, ek);
}
// ---------------------------------------------------------------- çay bahçesi masası (dost ortada, arkadaşlar yanda)
function masaUcu(ctx, t, o = {}) {
  bulanik(ctx, c => cayBahcesi(c, t), 5);
  if (o.hale) hale(ctx, 540, 960, 620, t, o.hale);
  if (o.duman) dumanlar(ctx, 540, 1250, t, o.duman);
  const a1 = kisiCiz(ctx, t, 'ark1', 230, BAH.zemin, 100, 1.1, { ayar: (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.8, 0] }; p.elA = [-0.6, 3.1]; p.elB = [0.8, 3.1]; if (o.ark) o.ark(p, t, 0); } });
  const a2 = kisiCiz(ctx, t, 'ark2', 850, BAH.zemin, 96, 2.0, { ayar: (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.8, 0] }; p.elA = [-0.8, 3.1]; p.elB = [0.6, 3.1]; if (o.ark) o.ark(p, t, 1); } });
  const d = kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 104, 0.3, { ayar: (p, t) => { sirit(p); p.goz = { tip: 'acik', bak: [0, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; if (o.dost) o.dost(p, t); } });
  bahceMasa(ctx);
  this.d = d;
}
const gulerek = (p, t, k) => { gul(p, t, 1, k * 2); p.basEgim += 6 * Math.sin(t * 7 + k); p.elA = [-0.4, 2.1]; p.elB = [0.4, 2.1]; p.elTipA = p.elTipB = 'acik'; };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // 1 — "Erkek adamın kafadan kırık dostu olacak."
  podcastCekim(0, 2.25),
  // 2 — "Ah demeden hoh diyecek."
  sahne(2.25, 3.72, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 300), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => {
      p.y += 160 * (1 - yumusak(aralik(t, 2.3, 2.85)));
      sirit(p); p.goz = { tip: 'genis', bak: [0, 0] }; p.kas = { yuk: 1, kiz: 0 };
      kolProgrami(p, t, [[2.6, 3.72, [-1.7, -0.6], [1.7, -0.6], -160, 160, 'acik', 'acik']]);
    } });
  }, (ctx, t) => sfxYazi(ctx, 'HOH!', 800, 380, 120, 8, belir(t, 2.85), STIL.sari)),
  // 3 — "Masada kandil meşalesi gibi yanacak."
  sahne(3.72, 5.98, KD(540, 990, 700, 1.5, 0.06), function (ctx, t) {
    masaUcu.call(this, ctx, t, { hale: belir(t, 4.2), dost: (p, t) => { gul(p, t, 0.9); p.elA = [-1.5, 1.0]; p.elB = [1.5, 1.0]; p.elAciA = derece(-40); p.elAciB = derece(40); }, ark: (p, t, k) => { gulumse(p, 0.8); } });
  }, (ctx, t) => { for (let k = 0; k < 7; k++) isilti(ctx, 250 + k * 95, 330 + (k % 3) * 70, 34, belir(t, 4.4) * (0.5 + 0.5 * Math.sin(t * 3 + k))); }),
  // 4 — "Acaba şimdi ne olacak diye tüm gözler onda olacak."
  sahne(5.98, 8.9, KD(540, 990, 700, 1.38, 0.05), function (ctx, t) {
    masaUcu.call(this, ctx, t, { dost: (p, t) => { p.goz = { tip: 'yari', bak: [0.5 * Math.sin(t * 1.4), 0] }; p.agiz = { acik: 0, gulum: 0.9 }; p.elA = [-0.5, 2.0]; p.elB = [0.5, 2.0]; }, ark: (p, t, k) => { p.goz = { tip: 'genis', bak: [k ? -0.8 : 0.8, 0] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: 0.1 }; p.basEgim = (k ? -6 : 6); } });
  }),
  // 5 — "Daha lafı ağzından çıkarken bile cayır cayır düşecek."
  sahne(8.9, 11.84, KD(540, 990, 700, 1.38, 0.05), function (ctx, t) {
    masaUcu.call(this, ctx, t, { dost: (p, t) => { sirit(p); p.goz = { tip: 'acik', bak: [0.4, 0] }; kolProgrami(p, t, [[9.0, 11.84, null, [1.4, 0.6], null, 30, null, 'acik']]); }, ark: (p, t, k) => { if (t > 9.8) gulerek(p, t, k); } });
  }, (ctx, t) => { sfxYazi(ctx, 'HA HA!', 220, 520, 80, -10, belir(t, 10.0), '#ffffff'); sfxYazi(ctx, 'HA HA!', 860, 600, 80, 10, belir(t, 10.4), '#ffffff'); }),
  // 6 — "Kıpçık gıpçık edecek." (omuzlar oynar)
  sahne(11.84, 13.38, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 600), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => {
      const s = Math.sin(t * 9); sirit(p); p.goz = { tip: 'mutlu' }; p.basEgim = 9 * s; p.don = 0.25 * s; p.x += 10 * s;
      p.elA = [-1.2, 1.4 + 0.25 * s]; p.elB = [1.2, 1.4 - 0.25 * s]; p.elTipA = p.elTipB = 'yumruk';
    } });
  }),
  // 7 — "Bir sağa bir sola gidecek."
  sahne(13.38, 15.14, KD(540, 1000, 760, 1.45, 0.03), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 400), 5);
    const u = aralik(t, 13.4, 15.1), x = 540 + 170 * Math.sin(u * Math.PI * 2);
    kisiCiz(ctx, t, 'dost', x, BAH.zemin, 100, 0.3, { ayar: (p, t) => { yuru(p, t, 2.0, 1); p.don = Math.cos(u * Math.PI * 2) > 0 ? 0.35 : -0.35; p.goz = { tip: 'acik', bak: [p.don * 2, 0] }; sirit(p); } });
  }),
  // 8 — "Ama bir sonraki hamlesini asla belli etmeyecek."
  sahne(15.14, 18.28, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 600), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [Math.sin(t * 2.2) > 0 ? 0.8 : -0.8, 0] }; p.agiz = { acik: 0, gulum: 0.8 }; p.kas = { yuk: 0.5, kiz: 0.6 }; p.elB = [0.35, -0.1]; p.elTipB = 'yumruk'; p.elA = [-0.3, 1.6]; } });
  }, (ctx, t) => { for (let k = 0; k < 3; k++) sfxYazi(ctx, '?', 230 + k * 310, 300 + (k % 2) * 70 + 10 * Math.sin(t * 2 + k), 120, (k - 1) * 10, belir(t, 15.5 + k * 0.4), STIL.sari); }),
  // 9 — "Öyle her işi ince ince düşünen, hayatı plan dahilinde yaşayan…"
  sahne(18.28, 20.62, YKN(540, 1700), function (ctx, t) {
    bulanik(ctx, c => ofis(c, t), 5);
    kisiCiz(ctx, t, 'planci', 540, 1700, 100, 0.5, { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [-0.2, 0.6] }; p.kas = { yuk: 0.1, kiz: 0.3 }; p.agiz = { acik: 0, gulum: 0 }; p.elA = [-0.6, 1.4]; p.elTipA = 'yumruk'; p.esyaA = eldeListe; p.elB = [0.4, 1.3 + 0.05 * Math.sin(t * 6)]; p.elTipB = 'isaret'; p.elAciB = derece(-60); } });
  }, (ctx, t) => rozet(ctx, 540, 280, 'HER ŞEY PLANLI', '#3a5a8a', belir(t, 18.6), -3, 1.0)),
  // 10 — "…erkek mi olur ya?"
  podcastCekim(20.62, 22.68, null, { ayar: (p, t) => { p.don = 0.2 * Math.sin(t * 6); } }),
  // 11 — "Bize kesinlikle on dakika sonrasını düşünmeyecek."
  sahne(22.68, 25.1, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 200), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 1 }; p.basEgim = 8; p.elA = [-1.6, 0.9]; p.elB = [1.6, 0.9]; p.elAciA = derece(-60); p.elAciB = derece(60); } });
  }, (ctx, t) => dusunceBulutu(ctx, 780, 300, 420, 260, [700, 520], belir(t, 23.4), c => { yaziKonturlu(c, '10 DK', 0, -24, 70, '#3a2a22', 0); yaziKonturlu(c, 'SONRA?', 0, 44, 60, '#c85a4a', 0); })),
  // 12 — "Kelleyi normal bir işe harcayarak tüketmeyecek."
  sahne(25.1, 27.5, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 900), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.4, -0.7] }; sirit(p); p.kas = { yuk: 0.9, kiz: 0 }; p.elB = [1.05, -1.3 + 0.08 * Math.max(0, Math.sin(t * 8))]; p.elTipB = 'yumruk'; p.elAciB = derece(-150); p.elA = [-0.6, 2.0]; } });
  }, (ctx, t) => ampul(ctx, 820, 330, 90, belir(t, 25.8))),
  // 13 — "Ağzından çıkan cümlede mantıklı bir cevap asla aranmayacak."
  podcastCekim(27.5, 31.0),
  // 14 — "Nerede alengirli, sakat iş varsa izahat bile etmeyecek."
  sahne(31.0, 34.5, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 1200), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [Math.sin(t * 1.8) > 0 ? 0.8 : -0.8, 0] }; p.agiz = { acik: 0, gulum: 0.7 }; p.kas = { yuk: 0.6, kiz: 0.4 }; p.elA = [-0.25, 2.0]; p.elB = [0.25, 2.0]; p.elTipA = p.elTipB = 'acik'; p.basEgim = 6 * Math.sin(t * 1.8); } });
  }, (ctx, t) => sfxYazi(ctx, 'ŞŞŞT!', 800, 420, 90, 8, belir(t, 31.6), '#ffffff')),
  // 15 — "Oracıkta bitiverecek." (bir anda kadraja girer)
  sahne(34.5, 35.82, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 1500), 5);
    kisiCiz(ctx, t, 'dost', 540 + 520 * (1 - yumusak(aralik(t, 34.55, 34.95))), BAH.zemin, 100, 0.3, { ayar: (p, t) => { sirit(p); p.goz = { tip: 'genis', bak: [-0.3, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.elA = [-1.5, 0.4]; p.elAciA = derece(-120); } });
  }, (ctx, t) => sfxYazi(ctx, 'TAK!', 260, 420, 110, -8, belir(t, 34.9), STIL.sari)),
  // 16 — "Sınırları azıcık zorladın mı, üzüğü yağlama yapacak."
  sahne(35.82, 39.56, YKN(540, BAH.zemin), function (ctx, t) {
    bulanik(ctx, c => cayBahcesi(c, t, 600), 5);
    kisiCiz(ctx, t, 'dost', 540, BAH.zemin, 100, 0.3, { ayar: (p, t) => { const s = Math.sin(t * 10); p.goz = { tip: 'yari', bak: [0, -0.2] }; p.agiz = { acik: 0, gulum: 1 }; p.kas = { yuk: 0.8, kiz: 0.5 }; p.elA = [-0.2 + 0.08 * s, 1.5]; p.elB = [0.2 - 0.08 * s, 1.5]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-10); p.elAciB = derece(10); } });
  }),
  // 17 — "Cayırtı dediğin, kara duman dediğin, ortalığı yıkacak."
  sahne(39.56, 42.5, KD(540, 990, 700, 1.38, 0.05), function (ctx, t) {
    masaUcu.call(this, ctx, t, { dost: (p, t) => { const s = Math.sin(t * 8); gul(p, t, 1); p.basEgim = 8 * s; p.elA = [-1.5, -0.9 + 0.3 * s]; p.elB = [1.5, -0.9 - 0.3 * s]; p.elTipA = p.elTipB = 'acik'; p.elAciA = derece(-150); p.elAciB = derece(150); }, ark: (p, t, k) => gulerek(p, t, k), duman: belir(t, 40.3) });
  }),
];
