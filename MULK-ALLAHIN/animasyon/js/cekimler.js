// MÜLK ALLAH'IN — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- sahnedeki komedyen: ses + pürüzsüz baş hareketi, elde mikrofon
const SAHNE_Z = 1560;
function komedyenPoz(t, x = 540, R = 118) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.1 + YUZ.gul[i] * 0.4;
  const p = kisi(x, SAHNE_Z + 70, R, t, 0.4);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.4, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.7, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.25, kiz: 0.2 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
    elB: [0.5, 0.7], elTipB: 'yumruk', esyaB: mikrofonEl, elA: [-1.05, 3.2],
  });
  return p;
}
function sahneCekim(a, b, kam, ayar, ek, sahneRenk) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      standupSahne(ctx, t, sahneRenk);
      const p = komedyenPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.komedyen, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// alıntı: anlatıcının sesinden ağız, yalnız verilen aralıklarda (aynı cinsiyetten karakter için)
const alintiAgizL = (t, L, kapali = { acik: 0, gulum: 0 }) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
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
// MÜLK ALLAH'IN — tek erkek anlatıcı (stand-up). Sahnede anlatıcının ağzı hep oynar; hikâyede anlatıcının ve abinin ağzı
// yalnız kendi sözlerinde oynar; kadınların sözü balonda (ağız kapalı). Markalar görselde yok; araba markasız.
const KOM_S = [[3.55, 4.45], [5.7, 6.4], [41.65, 42.45], [54.8, 55.25], [55.4, 56.2], [60.85, 61.65], [67.15, 68.15], [68.6, 71.0], [76.75, 77.3], [77.5, 80.0], [81.0, 82.95]];
const ABI_S = [[4.5, 5.3], [6.62, 7.55], [38.9, 39.38], [39.6, 40.95], [42.48, 42.8], [56.8, 57.88], [63.28, 65.22], [73.76, 75.12]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a && t <= b);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 680, h = 240) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const balonYazi = (s1, s2) => c => { if (s2) { yaziKonturlu(c, s1, 0, -36, 64, '#2e2420', 0); yaziKonturlu(c, s2, 0, 40, 64, '#2e2420', 0); } else yaziKonturlu(c, s1, 0, 8, 68, '#2e2420', 0); };
// hikâyedeki kişi: konuşurken baş hareketi, değilken sakin nefes
function kisiCiz(ctx, t, ad, x, zemin, R, faz, o = {}) {
  const S = ad === 'komedyen' ? KOM_S : ad === 'abi' ? ABI_S : [];
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.35 }), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.25, kiz: 0 } });
  p.elA = [-0.95, 3.0]; p.elB = [0.95, 3.0]; p.elTipA = p.elTipB = 'acik';
  if (konusuyor(t, S)) yuzHareket(p, t, 1.0);
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
const gulumse = (p, g = 0.7) => { p.agiz = Object.assign({}, p.agiz, { gulum: Math.max(p.agiz.gulum || 0, g) }); };
const sasir = (p, t) => { p.goz = { tip: 'genis', bak: [0, -0.1] }; p.kas = { yuk: 0.9, kiz: 0 }; };
// ---------------------------------------------------------------- sahnedeki anlatıcı (konuşma boyunca ağzı oynar; boşlukta güler)
const JEST = [[[-1.4, 1.2], -25, 'acik'], [[-1.0, 0.4], -60, 'isaret'], [[-1.6, 1.6], -10, 'acik'], [[-0.6, 1.5], 10, 'acik'], [[-1.2, 2.6], 0, 'acik']];
function sahnede(a, b, ek, o = {}) {
  return sahne(a, b, KD(540, SAHNE_Z + 70 - 7.19 * 112, 700, 2.05, 0.06), function (ctx, t) {
    bulanik(ctx, ctx => standupSahne(ctx, t, ['#8a3a26', '#a84a30', '#5e2216']), 4);
    const p = kisi(540, SAHNE_Z + 70, 112, t, 0.4);
    const ag = sesAgiz(t, 1.05);
    Object.assign(p, { agiz: ag, goz: { tip: 'acik', bak: [0.25 * Math.sin(t * 0.6), 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
    yuzHareket(p, t, 1.2);
    if (ag.acik < 0.05) { p.agiz.gulum = 0.75; p.kas = { yuk: 0.45, kiz: 0 }; }
    p.elB = [0.5, 0.7]; p.elTipB = 'yumruk'; p.esyaB = mikrofonEl;
    const n = Math.floor(t / 1.9), j = JEST[(n + 2) % JEST.length], u = (t % 1.9) / 1.9, g = Math.min(gecis(u, 0, 0.2), 1 - gecis(u, 0.8, 1));
    p.elA = karN([-1.0, 3.0], j[0], g); p.elTipA = g > 0.5 ? j[2] : 'acik'; if (g > 0.5) p.elAciA = derece(j[1]);
    if (o.ayar) o.ayar(p, t);
    insanCiz(ctx, KARAKTER.komedyen, p, t); this.p = p;
  }, ek);
}
// yakın çekim kamerası (kişi R=100, zemin z): kafa ekranda ~640'ta
const YKN = (x, zemin, z = 2.3, zoom = 0.05) => yakin(x, zemin, 100, z, 700, zoom);

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // 1 — "Bizim mahallede oturan, durumu iyi bi' abi var."
  sahne(0, 2.25, YKN(540, MAH.zemin), function (ctx, t) {
    bulanik(ctx, ctx => mahalleSokak(ctx, t), 5);
    kisiCiz(ctx, t, 'abi', 540, MAH.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [-0.2, 0] }; gulumse(p, 0.8); p.kas = { yuk: 0.5, kiz: 0 }; p.elA = [-0.3, 2.0]; p.elB = [0.3, 2.0]; p.basY = -0.04; } });
  }, (ctx, t) => rozet(ctx, 540, 260, 'DURUMU İYİ ABİ', '#7a2e34', belir(t, 0.7), -3, 1.0)),
  // 2 — "Kendini bize karşı korumak için… 'İşler nasıl?' diyoruz."
  sahne(2.25, 4.48, YKN(540, MAH.zemin), function (ctx, t) {
    bulanik(ctx, ctx => mahalleSokak(ctx, t, 300), 5);
    kisiCiz(ctx, t, 'komedyen', 540, MAH.zemin, 100, 0.4, { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.5, 0] }; p.don = 0.25; kolProgrami(p, t, [[2.3, 3.5, null, [1.25, -0.5], null, 10, null, 'acik']]); if (t > 3.5) { p.elB = [1.2, 1.6]; p.elAciB = derece(20); } } });
  }),
  // 3 — "İş çok, para yok." diyor.
  sahne(4.48, 5.68, YKN(540, MAH.zemin), function (ctx, t) {
    bulanik(ctx, ctx => mahalleSokak(ctx, t), 5);
    kisiCiz(ctx, t, 'abi', 540, MAH.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.2; p.kas = { yuk: 0.7, kiz: 0.2 }; p.goz = { tip: 'bezgin', bak: [-0.3, 0] }; p.elA = [-1.5, 1.5]; p.elB = [1.5, 1.5]; p.elAciA = derece(-30); p.elAciB = derece(30); } });
  }),
  // 4 — "Nasıl yani?" diyoruz.
  sahne(5.68, 6.62, YKN(540, MAH.zemin), function (ctx, t) {
    bulanik(ctx, ctx => mahalleSokak(ctx, t, 300), 5);
    kisiCiz(ctx, t, 'komedyen', 540, MAH.zemin, 100, 0.4, { ayar: (p, t) => { p.don = 0.25; p.kas = { yuk: 0.8, kiz: 0.4 }; p.goz = { tip: 'acik', bak: [0.5, 0] }; p.elB = [0.75, -0.9]; p.elTipB = 'acik'; p.elAciB = derece(-150); } });
  }),
  // 5 — "Yaprak kımıldamıyor." diyor. (dal gerçekten kıpırdamıyor)
  sahne(6.62, 7.92, YKN(540, MAH.zemin), function (ctx, t) {
    bulanik(ctx, ctx => mahalleSokak(ctx, t), 5);
    kisiCiz(ctx, t, 'abi', 540, MAH.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'yari', bak: [-0.4, -0.3] }; p.kas = { yuk: 0.6, kiz: 0 }; p.elB = [1.6, 0.9]; p.elAciB = derece(80); p.elA = [-0.6, 2.2]; } });
    durgunDal(ctx, 400, 700, 0.75);
  }),
  // 6 — sahne: "Ne demekse, böyle yaratıcı şeyler bulmuş. Yani değişik."
  sahnede(7.92, 10.62),
  // 7 — "Bizim mahalleye yakın AVM'de karşılaştık."
  sahne(10.62, 13.72, KD(540, 1020, 720, 1.6, 0.05), function (ctx, t) {
    bulanik(ctx, ctx => avmIc(ctx, t, 200), 5);
    kisiCiz(ctx, t, 'komedyen', 360, AVM.zemin, 100, 0.4, { ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7, 0] }; gulumse(p, 0.7); p.esyaA = eldeTorba('#e0607a'); p.elA = [-1.0, 2.6]; kolProgrami(p, t, [[11.0, 12.6, null, [1.3, -0.4], null, 10, null, 'acik']]); } });
    kisiCiz(ctx, t, 'abi', 740, AVM.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.7, 0] }; gulumse(p, 0.8); kolProgrami(p, t, [[11.3, 13.0, [-1.3, -0.4], null, -10, null, 'acik']]); } });
  }),
  // 8 — sahne: "AVM dedimse de öyle üst segment AVM'ler değil. Kanyon, İstinye Park gibi yerler değil."
  sahnede(13.72, 17.55, (ctx, t) => rozet(ctx, 540, 260, 'LÜKS AVM DEĞİL!', '#7a2e34', belir(t, 14.3), -3, 1.0)),
  // 9 — "Kenar mahalle AVM'si… böyle LC Vaykiki'nin pik yaptığı AVM'ler." (vitrinler kayar, anlatıcı torbalarla yürür)
  sahne(17.55, 24.7, KD(540, 990, 760, 1.55, 0.03), function (ctx, t) {
    const kay = (t - 17.55) * 120;
    bulanik(ctx, ctx => avmIc(ctx, t, kay), 4);
    kisiCiz(ctx, t, 'komedyen', 540, AVM.zemin, 100, 0.4, { ayar: (p, t) => { yuru(p, t, 1.5, 1); p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7 * Math.sin(t * 0.8), -0.1] }; gulumse(p, 0.5); p.esyaA = eldeTorba('#f0a040'); p.esyaB = eldeTorba('#5a9ac0'); p.elA = [-1.05, 2.9]; p.elB = [1.05, 2.9]; p.elTipA = p.elTipB = 'yumruk'; } });
  }, (ctx, t) => rozet(ctx, 540, 260, 'KENAR MAHALLE AVM\'Sİ', '#d88a2a', belir(t, 18.0), -3, 0.95)),
  // 10 — "Defakto'nun outlet'i var ya."
  sahne(24.7, 27.0, KD(540, 860, 900, 1.0, 0.05), function (ctx, t) { bulanik(ctx, ctx => avmIc(ctx, t, 640), 2); }),
  // 11 — "Ve kadınlar sırada: 'Bayan, sen sırada mısın?'"
  sahne(27.0, 29.0, YKN(540, 1700), function (ctx, t) {
    bulanik(ctx, ctx => magazaIc(ctx, t), 5);
    this.p = kisiCiz(ctx, t, 'kadin1', 540, 1700, 100, 1.1, { ayar: (p, t) => { p.don = 0.25; p.goz = { tip: 'acik', bak: [0.7, 0] }; gulumse(p, 0.4); p.elA = [-0.5, 1.9]; p.elB = [0.6, 1.9]; p.esyaA = eldeTorba('#e0607a'); } });
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.p, 0.5, -1.2), 60, -300, belir(t, 28.15), balonYazi('Bayan, sen', 'sırada mısın?')); }),
  // 12 — "'Evet bayan, ben sırada bekliyorum' dedi."
  sahne(29.0, 31.0, YKN(540, 1700), function (ctx, t) {
    bulanik(ctx, ctx => magazaIc(ctx, t), 5);
    this.p = kisiCiz(ctx, t, 'kadin2', 540, 1700, 100, 1.6, { ayar: (p, t) => { p.don = -0.25; p.goz = { tip: 'acik', bak: [-0.7, 0] }; p.kas = { yuk: 0.1, kiz: 0.3 }; p.elA = [-0.3, 1.8]; p.elB = [0.3, 1.8]; } });
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.p, -0.4, -1.2), -40, -300, belir(t, 29.0) * (1 - gecis(t, 30.7, 30.95)), balonYazi('Evet bayan, ben', 'sırada bekliyorum.'), 760, 240); }),
  // 13 — sahne: "Yani kadınların birbirine 'bayan' diye hitap ettiği AVM'ler. Ve bunun da hiç sorunu olmadığı yerler."
  sahnede(31.0, 38.85),
  // 14 — "'Abi' dedi, 'işin bittiyse seni eve bırakayım.'" (anahtar şıngırdar)
  sahne(38.85, 41.6, YKN(540, AVM.zemin), function (ctx, t) {
    bulanik(ctx, ctx => avmIc(ctx, t, 1200), 5);
    kisiCiz(ctx, t, 'abi', 540, AVM.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'acik', bak: [-0.4, 0] }; gulumse(p, 0.8); p.elB = [1.0, 0.3 + 0.06 * Math.sin(t * 9)]; p.elTipB = 'yumruk'; p.esyaB = eldeAnahtar; p.elA = [-0.9, 2.6]; } });
  }),
  // 15 — "Arabayla mı geldin?" "Evet" dedi.
  sahne(41.6, 43.6, KD(540, 1020, 720, 1.6, 0.04), function (ctx, t) {
    bulanik(ctx, ctx => avmIc(ctx, t, 1200), 5);
    kisiCiz(ctx, t, 'komedyen', 360, AVM.zemin, 100, 0.4, { ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.esyaA = eldeTorba('#f0a040'); p.elA = [-1.0, 2.8]; p.elB = [1.2, 1.4]; } });
    kisiCiz(ctx, t, 'abi', 740, AVM.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'yari', bak: [-0.7, 0] }; gulumse(p, 0.8); if (t > 42.45) p.basY = 0.05 * Math.sin((t - 42.45) * 12); p.elB = [1.0, 0.5]; p.esyaB = eldeAnahtar; } });
  }),
  // 16 — "AVM'nin otoparkına bi' indik."
  sahne(43.6, 46.1, KD(540, 1020, 740, 1.5, 0.03), function (ctx, t) {
    const kay = (t - 43.6) * 160;
    bulanik(ctx, ctx => otopark(ctx, t, kay), 4);
    kisiCiz(ctx, t, 'abi', 680, OTP.zemin, 100, 0.3, { ayar: (p, t) => { yuru(p, t, 1.5, 1); p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7, 0] }; gulumse(p, 0.7); p.elB = [1.0, 1.0]; p.esyaB = eldeAnahtar; } });
    kisiCiz(ctx, t, 'komedyen', 380, OTP.zemin, 100, 0.9, { ayar: (p, t) => { yuru(p, t, 1.5, 1); p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7, -0.1] }; p.esyaA = eldeTorba('#f0a040'); } });
  }),
  // 17 — "Deli gibi bi' cipin yanında durdu. Benden büyük cip."
  sahne(46.1, 49.45, u => ({ hx: 540, hy: kar(1420, 1120, yumusak(u)), sx: 540, sy: 960, z: 0.9 }), function (ctx, t) {
    bulanik(ctx, ctx => otopark(ctx, t, 400), 4);
    cip(ctx, -330, OTP.zemin, 1.4);
    kisiCiz(ctx, t, 'abi', 120, OTP.zemin, 80, 0.3, { ayar: (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'yari', bak: [0.6, 0] }; p.elA = [-0.6, 1.7]; p.elB = [1.6, 1.0]; p.esyaB = eldeAnahtar; } });
    kisiCiz(ctx, t, 'komedyen', 1000, OTP.zemin, 80, 0.4, { ayar: (p, t) => { p.don = -0.3; sasir(p, t); p.goz.bak = [-0.4, -0.8]; p.basY = -0.06; p.esyaA = eldeTorba('#f0a040'); p.elA = [-1.0, 2.8]; } });
  }),
  // 18 — sahne: "Markasını bile söyleyemiyorum. Reyn Rover mı? Roleks mi? O saat markası mıydı? Rover mıydı?"
  sahnede(49.45, 54.75, function (ctx, t) {
    dusunceBulutu(ctx, 560, 300, 540, 300, [720, 500], belir(t, 49.6), c => { ikonAraba(c, -120, 20, 1.0); yaziKonturlu(c, '?', 10, 0, 90, '#7a2e34', 0); ikonSaat(c, 130, 0, 0.9); });
  }),
  // 19 — "'Abi' dedim, 'bu araba senin mi?'"
  sahne(54.75, 56.75, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.5, kiz: 0 }; p.elA = [-1.75, 0.9]; p.elTipA = 'acik'; p.elAciA = derece(-100); } });
  }),
  // 20 — "'Mülk Allah'ındır' dedi."
  sahne(56.75, 59.1, YKN(540, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 900); cip(ctx, 300, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'abi', 540, OTP.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'kapali' }; gulumse(p, 0.6); p.kas = { yuk: 0.5, kiz: 0 }; p.elA = [0.1, 1.35]; p.elTipA = 'acik'; p.elAciA = derece(70); if (t > 57.9) kolProgrami(p, t, [[57.9, 59.1, null, [1.1, -1.3], null, -170, null, 'isaret']]); } });
  }),
  // 21 — "Doğru. İnanan insanlarız."
  sahne(59.1, 60.8, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'yari', bak: [-0.3, 0.2] }; gulumse(p, 0.4); p.basY = 0.05 * Math.max(0, Math.sin((t - 59.1) * 7)); p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; } });
  }),
  // 22 — "'Ruhsatı kimin abi?' dedim."
  sahne(60.8, 63.2, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.7, kiz: 0 }; p.elA = [-1.4, 1.5]; p.elB = [1.4, 1.5]; p.elAciA = derece(-40); p.elAciB = derece(40); } });
  }),
  // 23 — "'Yeryüzünün ve gökyüzünün bütün ruhsatı O'na aittir.'"
  sahne(63.2, 65.75, YKN(540, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 900); cip(ctx, 300, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'abi', 540, OTP.zemin, 100, 0.3, { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.2, -0.9] }; gulumse(p, 0.5); p.kas = { yuk: 0.6, kiz: 0 }; p.elB = [1.6, -1.75]; p.elTipB = 'acik'; p.elAciB = derece(-170); p.elA = [0.1, 1.35]; p.elAciA = derece(70); } });
  }, (ctx, t) => { for (let k = 0; k < 5; k++) isilti(ctx, 640 + k * 70, 220 + (k % 2) * 90, 30, belir(t, 63.6) * (0.5 + 0.5 * Math.sin(t * 2 + k))); }),
  // 24 — "E tamam, o da doğru. 'Ama bi' şey merak ediyorum abi' dedim."
  sahne(65.75, 68.5, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => {
      p.don = -0.25; p.goz = { tip: 'yari', bak: [-0.4, 0] }; gulumse(p, 0.3);
      if (t < 67.1) p.basY = 0.04 * Math.max(0, Math.sin((t - 65.75) * 7)); p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9];
      kolProgrami(p, t, [[67.1, 68.5, null, [1.0, -0.6], null, -160, null, 'isaret']]); if (t > 67.1) p.goz = { tip: 'acik', bak: [-0.5, 0] };
    } });
  }),
  // 25 — "'Bu aracın motorlu taşıtlar vergisini kim ödüyor?' dedim."
  sahne(68.5, 71.4, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = -0.25; p.goz = { tip: 'acik', bak: [-0.5, 0] }; p.kas = { yuk: 0.5, kiz: 0.1 }; gulumse(p, 0.3); kolProgrami(p, t, [[68.7, 71.4, null, [1.25, 0.9], null, 0, null, 'yumruk']]); if (t > 68.9) p.esyaB = eldeVergi; } });
  }),
  // 26 — (sessizlik)… "Haa, onu ben ödüyorum." dedi.
  sahne(71.4, 76.65, YKN(540, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 900); cip(ctx, 300, OTP.zemin, 1.0); }, 6);
    this.p = kisiCiz(ctx, t, 'abi', 540, OTP.zemin, 100, 0.3, { ayar: (p, t) => {
      if (t < 73.7) { sasir(p, t); p.agiz = { acik: 0, gulum: -0.2 }; p.basEgim = 0; p.elA = [-0.9, 2.6]; p.elB = [0.9, 2.6]; }
      else { p.goz = { tip: 'acik', bak: [-0.5, 0.4] }; p.kas = { yuk: 0.8, kiz: 0 }; gulumse(p, 0.3); kolProgrami(p, t, [[73.6, 76.65, null, [1.05, -1.7], null, -150, null, 'acik']]); if (t > 75.2) { p.agiz = { acik: 0, gulum: 0.6 }; p.goz = { tip: 'mutlu' }; } }
    } });
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0.95, -0.5)); damla(ctx, x, y + 30 * ((t * 0.7) % 1), 30, '#8fd3f4', belir(t, 72.0)); }),
  // 27 — "'Eee' dedim, 'abi. Mülk Allah'ın, vergi kulun.'"
  sahne(76.65, 80.85, YKN(620, OTP.zemin), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 400); cip(ctx, -120, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'komedyen', 620, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = -0.25; p.goz = { tip: 'yari', bak: [-0.5, 0] }; p.kas = { yuk: 0.55, kiz: 0 }; gulumse(p, 0.6); kolProgrami(p, t, [[77.4, 80.6, [-1.5, 1.2], [1.5, 1.2], -30, 30, 'acik', 'acik']]); } });
  }),
  // 28 — "Allah güle güle kullanmak nasip etsin."
  sahne(80.85, 85.4, KD(560, 1020, 720, 1.6, 0.05), function (ctx, t) {
    bulanik(ctx, ctx => { otopark(ctx, t, 600); cip(ctx, 160, OTP.zemin, 1.0); }, 6);
    kisiCiz(ctx, t, 'abi', 740, OTP.zemin, 100, 0.3, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0.3] }; p.kas = { yuk: 0.7, kiz: 0 }; gulumse(p, 0.3); if (t > 83.0) gul(p, t, 0.8); p.elA = [-0.9, 2.6]; p.elB = [0.9, 2.6]; } });
    kisiCiz(ctx, t, 'komedyen', 400, OTP.zemin, 100, 0.4, { ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.7, 0] }; gulumse(p, 0.7); kolProgrami(p, t, [[81.2, 85.4, null, [2.65, 0.45 + 0.08 * Math.max(0, Math.sin(t * 6))], null, 0, null, 'acik']]); if (t > 83.0) gul(p, t, 0.7, 1); } });
  }),
];
