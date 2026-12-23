// ANNEM ŞAFİ (RETRO) — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- RETRO GÖRÜNÜM (referans 851ed458): eski çocuk kitabı çizgi filmi.
// Sıcak ama canlı renkler, koyu kahve kalın kontur, kâğıt dokusu + ince grein, kahve vinyet, havada toz zerreleri, çapraz ışık huzmesi.
// Yakın çekimde arka plan bulanık (alan derinliği). Kesmeler sert, çekim içinde yavaş yaklaşma. Altyazı krem dolgu + koyu kahve kontur.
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
let ISIK = true;      // çapraz ışık huzmesi (iç mekânlarda); dış mekân çekimleri kapatabilir
function isikSeritleri(ctx, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ISIK) {
    ctx.globalCompositeOperation = 'screen';
    for (const [x0, w, a] of [[120, 260, 0.10], [430, 150, 0.07]]) {
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(255,236,190,0)'); g.addColorStop(0.5, `rgba(255,236,190,${a})`); g.addColorStop(1, 'rgba(255,236,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, -40); ctx.lineTo(x0 + w, -40); ctx.lineTo(x0 + w + 700, H + 40); ctx.lineTo(x0 + 700, H + 40); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // toz zerreleri: yavaş süzülür
  const r = rastgele(5);
  for (let k = 0; k < 26; k++) {
    const bx = r() * W, by = r() * H, hz = 0.3 + r() * 0.5, ph = r() * 6.28, s = 2.5 + r() * 4;
    const x = (bx + 30 * Math.sin(t * hz + ph) + t * 8) % W, y = (by - t * (10 + 14 * r()) + H * 4) % H;
    ctx.fillStyle = `rgba(255,246,220,${0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph))})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function vinyet(ctx) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(236,190,120,0.30)'; ctx.fillRect(0, 0, W, H);   // hafif sıcak ton
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,248,232,1)'; ctx.fillRect(0, 0, W, H);       // kâğıt kremi
  if (DOKU.grein) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.30; ctx.imageSmoothingEnabled = true; ctx.drawImage(DOKU.grein, 0, 0, W, H); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.28, W / 2, H * 0.5, H * 0.74);
  v.addColorStop(0, 'rgba(58,32,18,0)'); v.addColorStop(1, 'rgba(58,32,18,0.5)');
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
  const ir = (tip === 'genis' ? 0.09 : 0.112) * R, ix = bak[0] * rr * 0.4, iy = by * rr * 0.4;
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

// ---------------------------------------------------------------- çekim ve ortak yardımcılar (piksel setlerindeki adlarla)
const PF = '"Baloo 2", system-ui, sans-serif';
function sahne(a, b, kam, ciz, ek, o = {}) {
  return { a, b, kam,
    dunya(ctx, t, L, u) { ISIK = o.isik !== false; ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); },
    arayuz(ctx, t, L, u) { if (ek) { ctx.save(); ek.call(this, ctx, t); ctx.restore(); } } };
}
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.15) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a && t <= b);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
const gulumse = (p, g = 0.7) => { p.agiz = Object.assign({}, p.agiz, { gulum: Math.max(p.agiz.gulum || 0, g) }); };
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 680, h = 240) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const terle = (ctx, k, p, t, t0) => { const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.45)); damla(ctx, x, y + 26 * ((t * 0.9) % 1), 30 * k.z / 2, '#8fd3f4', belir(t, t0)); };
const SABIT = u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 });
function kisiCiz(ctx, t, ad, x, zemin, R, faz, S, o = {}) {
  const ck = KARAKTER[ad].cocuk || 1;
  const p = o.otur ? oturan(x, o.otur, R, t, faz) : kisi(x, zemin, R, t, faz, ck);
  Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  if (!o.otur) { p.elA = [-0.95, 3.0 * ck + 0.2]; p.elB = [0.95, 3.0 * ck + 0.2]; }
  p.elTipA = p.elTipB = 'acik';
  if (konusuyor(t, S)) yuzHareket(p, t, 1.1);
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
const yazBalon = (satir, boy = 60, renk = '#3a2216') => c => { c.font = `800 ${boy}px ${PF}`; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; satir.forEach((s, i) => c.fillText(s, 0, (i - (satir.length - 1) / 2) * boy * 1.1 + boy * 0.06)); };
const kizgin = p => { p.kas = { yuk: -0.2, kiz: 0.9 }; p.agiz = Object.assign({}, p.agiz, { gulum: Math.min(p.agiz.gulum || 0, -0.3) }); };
const sasir = p => { p.kas = { yuk: 1, kiz: 0 }; p.goz = { tip: 'genis', bak: [0, 0] }; p.agiz = Object.assign({}, p.agiz, { gulum: -0.3 }); };
// yeşil hap rozet (referanstaki "+15.000 ₺" gibi): krem yazı, koyu kahve kontur
function hapRozet(ctx, x, y, metin, renk, olcek, boy = 56) {
  if (olcek <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(olcek, olcek); ctx.font = `800 ${boy}px ${PF}`;
  const w = ctx.measureText(metin).width + boy * 1.1, h = boy * 1.45;
  ctx.fillStyle = 'rgba(40,20,10,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); boya(ctx, renk, KONTUR, 7);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = KONTUR; ctx.lineWidth = boy * 0.16; ctx.strokeText(metin, 0, boy * 0.06); ctx.fillStyle = '#fff4de'; ctx.fillText(metin, 0, boy * 0.06);
  ctx.restore();
}
// vurgu çizgileri (referanstaki "süpersin" anı): baş çevresinde dışa doğru büyüyen kısa sarı çizgiler
function vurgu(ctx, x, y, r, t, t0, renk = '#f4c430') {
  if (t < t0) return; const u = Math.min(1, (t - t0) / 0.35);
  ctx.save(); ctx.strokeStyle = renk; ctx.lineCap = 'round'; ctx.lineWidth = 9;
  for (let k = 0; k < 10; k++) { const a = -Math.PI * 0.95 + k * Math.PI * 0.9 / 9 + (k % 2) * 0.05, r1 = r * (1 + 0.08 * Math.sin(t * 6 + k)), L = 50 * u;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a) * (r1 + L), y + Math.sin(a) * (r1 + L)); ctx.stroke(); }
  ctx.restore();
}
// sinir buharı (referanstaki "ne var lan?"): dalgalı çizgiler yükselir
function buhar(ctx, x, y, t, s = 1) {
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < 2; k++) { const u = (t * 1.2 + k * 0.5) % 1; ctx.globalAlpha = Math.min(1, (1 - u) * 1.6);
    for (const [lw, r] of [[12 * s, KONTUR], [6 * s, '#f4d24a']]) { ctx.strokeStyle = r; ctx.lineWidth = lw; ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const yy = y - u * 60 * s - j * 9 * s, xx = x + k * 34 * s + Math.sin(j * 0.9 + t * 6) * 10 * s; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
  ctx.restore();
}
// uçuşan küçük kalpler (kafanın çevresinde)
function ucanKalpler(ctx, x, y, t, t0, n = 4, s = 54) { if (t < t0) return; for (let k = 0; k < n; k++) { const u = ((t - t0) * 0.55 + k / n) % 1; kalp(ctx, x + Math.sin(k * 2.3 + t * 1.5) * 120, y - u * 260, s * (0.7 + 0.3 * Math.sin(k)), Math.min(1, (1 - u) * 2) * belir(t, t0 + k * 0.08), (k - 1.5) * 12, '#e8506a'); } }
// ANNEM ŞAFİ (retro) — anlatıcı stand-up sahnesinde; anlattıkları eski çocuk kitabı havasındaki ara sahnelerde canlanır.
// Ağız: sahnedeki anlatıcı kendi sözlerinde oynar; hikâyede kız arkadaşın sözleri balonda (anlatıcı seslendiriyor, ağzı kapalı),
// hikâyedeki anlatıcının ağzı yalnız kendi cevabında ("Hayır aşkım, annem Şafi") oynar.
const KOMIK_K = [[0, 1.04], [4.78, 6.26], [6.36, 8.68], [8.92, 13.46], [13.6, 16.52], [17.34, 20.38], [22.16, 23.96], [25.36, 28.24], [30.0, 31.4], [35.16, 36.82], [38.7, 43.04], [48.12, 49.32]];
const HIKAYE_K = [[48.12, 49.32]];
const kadinAgiz = (ad, p) => { if (!KARAKTER[ad].kadin) return; const g = p.agiz.gulum || 0; p.agiz = Object.assign({}, p.agiz, { acik: 0, genis: 0.7, gulum: Math.abs(g) < 0.3 ? 0.6 : g }); };
const ayakta = (ctx, t, ad, x, zemin, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, zemin, R, faz, S, { ayar: (p, t) => { if (ayar) ayar(p, t); kadinAgiz(ad, p); } });
const oturt = (ctx, t, ad, x, otur, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, 0, R, faz, S, { otur, ayar: (p, t) => { p.elA = [-0.75, 2.8]; p.elB = [0.75, 2.8]; if (ayar) ayar(p, t); kadinAgiz(ad, p); } });
const mutlu = p => { p.goz = { tip: 'mutlu', bak: [0, 0] }; gulumse(p, 1); };
// ---- stand-up: el hareketleri döngüsü (mikrofon sağ elde)
const SR = 110, JEST = [[[-1.3, 1.6], -30, 'acik'], [[-1.0, 0.9], 10, 'isaret'], [[-1.45, 2.2], -50, 'acik'], [[-0.7, 1.7], -10, 'yumruk']];
function sahneKomik(ctx, t, o = {}) {
  if (o.bulanik) bulanik(ctx, c => sahneArka(c, t), o.bulanik); else sahneArka(ctx, t);
  return ayakta(ctx, t, 'komik', 540, SZ, SR, 0.4, KOMIK_K, (p, t) => {
    p.goz = { tip: 'acik', bak: [0.25 * Math.sin(t * 0.7), 0.05] }; p.elB = [0.45, 0.35]; p.elTipB = 'yumruk'; p.esyaB = mikEl;
    if (konusuyor(t, KOMIK_K)) { const n = Math.floor(t / 1.7), j = JEST[n % JEST.length], u = (t % 1.7) / 1.7, g = Math.min(gecis(u, 0, 0.18), 1 - gecis(u, 0.85, 1)); p.elA = karN([-0.95, 3.0], j[0], g); if (g > 0.5) { p.elAciA = derece(j[1]); p.elTipA = j[2]; } }
    else p.elA = [-0.95, 3.0];
    if (o.ayar) o.ayar(p, t);
  });
}
const KAM_ORTA = KD(540, 1200, 1000, 1.3, 0.06), KAM_YAKIN = yakin(540, SZ, SR, 2.1, 760, 0.07), KAM_GENIS = KD(540, 1300, 900, 0.95, 0.04);
const gulenSalon = (ctx, t) => { sahneKomik(ctx, t, { ayar: p => { mutlu(p); p.elA = [-1.2, 1.4]; p.elAciA = derece(-40); } }); seyirci(ctx, t, 1900, 1); };
// ---- kafe / salon yardımcıları
const KZ = { x: 540, y: 1500, w: 900 };
function kanepe(ctx, t, o = {}) {
  bulanik(ctx, c => salonArka(c, t), o.blur || 4); kanepeArka(ctx, KZ.x, KZ.y, KZ.w);
  const P = {};
  if (o.komik !== false) P.komik = oturt(ctx, t, 'komik', 350, KZ.y - 20, 100, 0.3, HIKAYE_K, (p, t) => { p.don = 0.2; p.goz = { tip: 'acik', bak: [0.5, 0] }; if (o.komik) o.komik(p, t); });
  P.sev = oturt(ctx, t, 'sevgili', o.komik === false ? 540 : 730, KZ.y - 20, 98, 1.2, [], (p, t) => { p.don = o.komik === false ? 0 : -0.2; p.goz = { tip: 'acik', bak: [-0.5, 0] }; gulumse(p, 0.7); if (o.sev) o.sev(p, t); });
  if (o.onu) o.onu(ctx, t, P);
  kanepeOn(ctx, KZ.x, KZ.y, KZ.w);
  return P;
}
const sevBalon = (ctx, k, p, t, t0, satir, dx = -60, dy = -330, w = 620, h = 230) => balon(ctx, k, kafaDunya(p, 0, -1.1), dx, dy, yumusakGeriAt(aralik(t, t0, t0 + 0.3)), yazBalon(satir, 58), w, h);
const pop = (t, t0) => yumusakGeriAt(aralik(t, t0, t0 + 0.3));

const CEKIMLER = [
  // 1 — "Kız arkadaşım hep şey diyordu bana:"
  sahne(0, 1.2, KAM_ORTA, function (ctx, t) { sahneKomik(ctx, t, { bulanik: 3 }); }),
  // 2 — "Ya aşkım, sizin köye gidip rakı içelim." (kafede kız; balon, ağzı kapalı)
  sahne(1.2, 2.2, KD(540, 1030, 760, 2.0, 0.07), function (ctx, t) {
    bulanik(ctx, c => kafeArka(c, t), 6);
    this.s = oturt(ctx, t, 'sevgili', 540, 1500, 100, 1.2, [], (p, t) => { mutlu(p); p.elA = [-1.2, 0.6]; p.elAciA = derece(-40); p.elB = [1.2, 0.6]; p.elAciB = derece(40); p.basEgim = 0.08 * Math.sin(t * 5); });
    kafeMasa(ctx); rakiBardak(ctx, 300, 1450, 0.6); rakiBardak(ctx, 800, 1450, 0.6);
  }, function (ctx, t) { sevBalon(ctx, this.k, this.s, t, 1.3, ['SİZİN KÖYE GİDİP', 'RAKI İÇELİM!'], 0, -200, 660, 240); const [x, y] = ekrana(this.k, kafaDunya(this.s, 0, 0)); vurgu(ctx, x, y, 300, t, 1.5); }),
  // 3 — (anlatıcı şaşkın: ağzı kapalı, ter)
  sahne(2.2, 3.0, KD(540, 1030, 760, 2.0, 0.07), function (ctx, t) {
    bulanik(ctx, c => kafeArka(c, t), 6);
    this.p = oturt(ctx, t, 'komik', 540, 1500, 100, 0.3, [], (p, t) => { sasir(p); p.elB = [0.9, 1.9]; p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => cayBardak(c, el[0], el[1] + 0.5 * R, R / 150); });
    kafeMasa(ctx);
  }, function (ctx, t) { terle(ctx, this.k, this.p, t, 2.3); }),
  // 4 — (kahkaha) geniş: seyirci gülüyor
  sahne(3.0, 4.75, KAM_GENIS, function (ctx, t) { gulenSalon(ctx, t); }),
  // 5 — "Bizimkiler de günah diye kola içmiyor." (köy evi; baba kolayı eliyle itiyor, nine parmak sallıyor)
  sahne(4.75, 6.35, KD(540, 1180, 1000, 1.3, 0.06), function (ctx, t) {
    bulanik(ctx, c => koyEviArka(c, t), 3);
    this.bb = oturt(ctx, t, 'baba', 330, 1480, 100, 0.2, [], (p, t) => { p.don = 0.25; kizgin(p); p.goz = { tip: 'acik', bak: [0.6, 0.3] }; p.elB = [1.35, 0.6]; p.elAciB = derece(60); });
    this.n = oturt(ctx, t, 'nine', 760, 1480, 96, 0.9, [], (p, t) => { p.don = -0.25; p.goz = { tip: 'acik', bak: [-0.5, 0.2] }; p.kas = { yuk: -0.2, kiz: 0.7 }; p.agiz = { acik: 0, gulum: -0.4 }; p.elA = [-1.1 - 0.15 * Math.sin(t * 12), 0.6]; p.elTipA = 'isaret'; p.elAciA = derece(-10); });
    sofra(ctx, 540, 1600, 820); kolaKutu(ctx, 560 + 50 * gecis(t, 5.3, 5.7), 1590, 1.0, 0.25 * gecis(t, 5.3, 5.7)); cayBardak(ctx, 380, 1590, 0.8); cayBardak(ctx, 740, 1590, 0.8);
  }, function (ctx, t) { if (t > 5.5) { hapRozet(ctx, 540, 380, 'GÜNAH!', '#c8302a', pop(t, 5.5), 70); } const [x, y] = ekrana(this.k, kafaDunya(this.bb, 0.4, -1.3)); buhar(ctx, x, y, t, 1.2); }),
  // 6 — "Öyle bir terslik var yani." (anlatıcı yakın)
  sahne(6.35, 7.85, KAM_YAKIN, function (ctx, t) { sahneKomik(ctx, t, { bulanik: 6, ayar: p => { p.elA = [-1.5, 1.6]; p.elAciA = derece(-60); p.kas = { yuk: 0.8, kiz: 0 }; } }); }),
  // 7 — TERSLİK: onlarda rakı serbest, bizde kola günah
  sahne(7.85, 8.9, SABIT, function (ctx, t) {
    bulanik(ctx, c => teraziArka(c, t), 7);
    const a = pop(t, 7.9), b = pop(t, 8.05);
    ctx.save(); ctx.translate(290, 960); ctx.scale(a, a); rakiBardak(ctx, -45, 0, 1.4); rakiBardak(ctx, 55, 0, 1.4); ctx.restore();
    ctx.save(); ctx.translate(790, 960); ctx.scale(b, b); kolaKutu(ctx, 0, 0, 1.6); ctx.restore();
  }, (ctx, t) => { onayRozeti(ctx, 400, 640, 70, pop(t, 8.1)); yasakIsareti(ctx, 790, 850, 150, pop(t, 8.2)); hapRozet(ctx, 290, 1090, 'ONLAR', '#3a8a4a', pop(t, 7.95), 58); hapRozet(ctx, 790, 1090, 'BİZİMKİLER', '#c8302a', pop(t, 8.1), 58); if (t > 8.3) yaziKonturlu(ctx, 'TERSLİK!', 540, 400, 130 * pop(t, 8.3), '#f4c430', 12); }),
  // 8 — "Bir de ciddi bir ilişki, insan ister istemez"
  sahne(8.9, 11.0, KAM_ORTA, function (ctx, t) { sahneKomik(ctx, t, { bulanik: 3 }); }),
  // 9 — "...aileleri karşılaştırmaya başlıyor" (terazi: iki ailenin fotoğrafı)
  sahne(11.0, 13.55, KD(540, 1060, 980, 1.05, 0.05), function (ctx, t) {
    bulanik(ctx, c => teraziArka(c, t), 6);
    const e = 0.2 * Math.sin((t - 11) * 6) * Math.exp(-(t - 11) * 0.9) + 0.16 * gecis(t, 11.4, 12.8);
    terazi(ctx, 540, 1300, 1.0, e, c => { aileFoto(c, 0, 250, 0.75, ['#2f7a7a', '#4a4a54', '#8a3a4a'], 1); diploma(c, 90, 250, 0.6, 0.5); }, c => { aileFoto(c, 0, 250, 0.75, ['#6a5040', '#4a7a5a', '#4a7ab0'], 0); cayBardak(c, -90, 270, 0.5); });
  }, (ctx, t) => { hapRozet(ctx, 260, 1660, 'ONLAR', '#3a8a4a', pop(t, 11.3), 54); hapRozet(ctx, 820, 1660, 'BİZİMKİLER', '#c86a2a', pop(t, 11.5), 54); }),
  // 10 — "Onun büyük dedesi 1940'lı yıllarda üniversiteden mezun olmuş." (sepya eski fotoğraf)
  sahne(13.55, 17.25, KD(540, 1220, 1000, 1.15, 0.07), function (ctx, t) {
    eskiOkul(ctx, t);
    this.d = ayakta(ctx, t, 'dede', 540, 1640, 108, 0.5, [], (p, t) => { gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0, 0] }; p.elB = [1.3, 0.9 + 0.05 * Math.sin(t * 3)]; p.elTipB = 'yumruk'; p.esyaB = diplomaEl; p.elA = [-0.95, 3.1]; });
    sepya(ctx, 0.4);
  }, function (ctx, t) { eskiFotoKenar(ctx); hapRozet(ctx, 540, 400, "1940'LAR", '#8a6a3a', pop(t, 14.3), 64); if (t > 16.0) { hapRozet(ctx, 540, 1250, 'MEZUN!', '#3a8a4a', pop(t, 16.0), 60); const [x, y] = ekrana(this.k, kafaDunya(this.d, 0, 0)); vurgu(ctx, x, y, 330, t, 16.0); } }),
  // 11 — "Biz ilk defa amcamı üniversiteye gönderdik," (köyde uğurlama)
  sahne(17.25, 19.4, KD(540, 1250, 1000, 1.15, 0.06), function (ctx, t) {
    koyDis(ctx, t);
    ayakta(ctx, t, 'baba', 180, KD_Z, 100, 0.2, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [1.2, 1.2]; p.elTipB = 'yumruk'; });
    ayakta(ctx, t, 'nine', 410, KD_Z, 96, 0.9, [], (p, t) => { p.don = 0.3; p.goz = { tip: 'kapali', bak: [0, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.2 }; p.elB = [0.5, 0.0]; p.elTipB = 'yumruk'; p.esyaB = mendilEl; });
    const ax = 700; ctx.beginPath(); ctx.roundRect(ax + 10, 1190, 160, 280, 36); boya(ctx, '#d8843a', KONTUR, 7);
    this.am = ayakta(ctx, t, 'amca', ax, KD_Z, 104, 0.6, [], (p, t) => { p.don = -0.25; mutlu(p); p.elA = [-1.25, -0.5 + 0.2 * Math.sin(t * 9)]; p.elAciA = derece(20); p.elB = [0.95, 3.0]; });
    bavul(ctx, 900, KD_Z, 1.0);
  }, function (ctx, t) { if (t > 17.6) { const [x, y] = ekrana(this.k, kafaDunya(this.am, 0, -0.2)); vurgu(ctx, x, y, 260, t, 18.2); } }),
  // 12 — "2005 yılında yani." (dolmuş kalkar, nine arkasından su döker)
  sahne(19.4, 21.9, KD(540, 1250, 1000, 1.1, 0.05), function (ctx, t) {
    koyDis(ctx, t);
    dolmus(ctx, 760 + 700 * gecis(t, 19.8, 21.9), 1720);
    ayakta(ctx, t, 'baba', 160, KD_Z, 100, 0.2, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [1.2 + 0.3 * Math.sin(t * 8), -0.4]; p.elAciB = derece(-30); });
    this.n = ayakta(ctx, t, 'nine', 400, KD_Z, 96, 0.9, [], (p, t) => { p.don = 0.3; gulumse(p, 0.5); p.goz = { tip: 'acik', bak: [0.6, 0] }; p.elB = [1.3, 1.6]; p.elAciB = derece(-20); p.elTipB = 'yumruk'; p.esyaB = suTasiEl; });
  }, function (ctx, t) { const [x, y] = ekrana(this.k, [this.n.x + 1.6 * 96, KD_Z - 4.2 * 96]); suSicrat(ctx, x, y, t, 19.9); hapRozet(ctx, 540, 420, '2005!', '#c8302a', pop(t, 19.5), 80); }),
  // 13 — "Aramızda bir cumhuriyet fark var ya." (fesli o / modern kız)
  sahne(21.9, 25.2, KD(540, 1200, 980, 1.2, 0.07), function (ctx, t) {
    ikiDonem(ctx, t);
    this.f = ayakta(ctx, t, 'komikFes', 300, 1700, 106, 0.3, [], (p, t) => { p.don = 0.25; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.elA = [-0.6, 2.0]; p.elAciA = derece(-70); p.elTipA = 'yumruk'; p.esyaA = tespihEl; });
    ayakta(ctx, t, 'sevgili', 790, 1700, 102, 1.2, [], (p, t) => { p.don = -0.25; gulumse(p, 0.6); p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.elB = [0.9, 1.6]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; });
  }, function (ctx, t) { fes(ctx, this.k, this.f, t); hapRozet(ctx, 290, 330, "1920'LER", '#8a5a3a', pop(t, 22.0), 54); hapRozet(ctx, 790, 330, "2020'LER", '#2f7a7a', pop(t, 22.2), 54); hapRozet(ctx, 540, 1130, '1 CUMHURİYET FARK', '#c8302a', pop(t, 22.8), 58); }),
  // 14 — "Kızın yanında böyle tekke ve zaviyeler gibi" (sokakta yürüyüş)
  sahne(25.2, 27.3, KD(540, 1250, 1000, 1.15, 0.05), function (ctx, t) {
    sokak(ctx, t, 1);
    this.f = ayakta(ctx, t, 'komikTekke', 380, 1780, 104, 0.3, [], (p, t) => { yuru(p, t, 1.6, 0.8); p.don = 0.25; p.goz = { tip: 'acik', bak: [0.5, 0] }; p.kas = { yuk: 0.4, kiz: 0 }; p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; p.elTipA = p.elTipB = 'yumruk'; });
    ayakta(ctx, t, 'sevgili', 720, 1780, 100, 1.2, [], (p, t) => { yuru(p, t, 1.6, 0.8); p.don = -0.2; gulumse(p, 0.8); p.goz = { tip: 'acik', bak: [-0.5, 0] }; });
  }, function (ctx, t) { kulah(ctx, this.k, this.f); }, { isik: false }),
  // 15 — "...dolaşıyorum." (külahlı yakın; elinde tespih)
  sahne(27.3, 29.95, KD(470, 1000, 820, 1.9, 0.07), function (ctx, t) {
    bulanik(ctx, c => sokak(c, t, 1), 6);
    this.f = ayakta(ctx, t, 'komikTekke', 470, 1780, 104, 0.3, [], (p, t) => { p.don = 0.2; p.goz = { tip: 'acik', bak: [0.7 * Math.sin(t * 1.5), 0] }; p.kas = { yuk: 0.5, kiz: 0 }; p.elB = [0.5, 1.9]; p.elTipB = 'yumruk'; p.esyaB = tespihEl; p.basEgim = 0.05 * Math.sin(t * 4); });
  }, function (ctx, t) { kulah(ctx, this.k, this.f); }, { isik: false }),
  // 16 — "Her an kapatılabilirim yani." (tekke kapısı, KAPATILDI damgası)
  sahne(29.95, 31.5, KD(540, 1250, 1000, 1.1, 0.05), function (ctx, t) {
    tekkeOn(ctx, t);
    this.f = ayakta(ctx, t, 'komikTekke', 540, 1720, 100, 0.3, [], (p, t) => { if (t > 30.45) { sasir(p); p.elA = [-1.3, 0.3]; p.elB = [1.3, 0.3]; p.elAciA = derece(-80); p.elAciB = derece(80); } else p.goz = { tip: 'acik', bak: [0.3, 0] }; });
  }, function (ctx, t) { kulah(ctx, this.k, this.f); damga(ctx, 540, 1180, 'KAPATILDI', t, 30.45); if (t > 30.6) terle(ctx, this.k, this.f, t, 30.6); }, { isik: false }),
  // 17 — (kahkaha) geniş
  sahne(31.5, 33.3, KAM_GENIS, function (ctx, t) { gulenSalon(ctx, t); }),
  // 18 — (kahkaha) anlatıcı gülüyor
  sahne(33.3, 35.1, KAM_YAKIN, function (ctx, t) { sahneKomik(ctx, t, { bulanik: 6, ayar: p => { mutlu(p); p.elA = [-1.0, 1.5]; p.elAciA = derece(-30); p.basEgim = 0.06 * Math.sin(t * 8); } }); }),
  // 19 — "Ama kendisi tam bir cat person." (kanepede kucağında kedi)
  sahne(35.1, 36.9, KD(540, 1100, 960, 1.35, 0.06), function (ctx, t) {
    kanepe(ctx, t, { komik: false, sev: (p, t) => { mutlu(p); p.elA = [-0.6, 2.3]; p.elB = [0.5, 2.2 + 0.08 * Math.sin(t * 4)]; }, onu: (ctx, t) => kedi(ctx, 560, 1420, 1.0, t, '#9a9aa6', 1, true) });
    kedi(ctx, 200, 1760, 1.0, t, '#e89a4a', 1); kedi(ctx, 900, 1770, 1.0, t, '#3a3a40', -1);
  }, (ctx, t) => { ucanKalpler(ctx, 540, 700, t, 35.3); hapRozet(ctx, 540, 380, 'CAT PERSON', '#d8507a', pop(t, 36.3), 66); }),
  // 20 — (kediler omzunda ve kucağında)
  sahne(36.9, 38.65, KD(540, 1040, 800, 2.0, 0.07), function (ctx, t) {
    kanepe(ctx, t, { komik: false, blur: 7, sev: (p, t) => { mutlu(p); p.basEgim = -0.1; p.elA = [-0.6, 2.3]; p.elB = [0.6, 2.3]; }, onu: (ctx, t, P) => { kedi(ctx, 620, 1440, 1.0, t, '#e89a4a', -1, true); kedi(ctx, 700, 1160, 0.75, t, '#f0e8dc', -1); } });
  }, (ctx, t) => ucanKalpler(ctx, 540, 600, t, 36.9, 5, 60)),
  // 21 — "Benim annem de öyle."
  sahne(38.65, 40.0, KAM_YAKIN, function (ctx, t) { sahneKomik(ctx, t, { bulanik: 6 }); }),
  // 22 — "Kedileri dışarıda seviyor, dışarıda besliyor." (avlu)
  sahne(40.0, 42.0, KD(560, 1300, 1000, 1.1, 0.05), function (ctx, t) {
    avluArka(ctx, t);
    ayakta(ctx, t, 'anne', 400, 1600, 100, 0.6, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'yari', bak: [0.5, 0.6] }; p.basEgim = 0.12; p.elB = [1.5, 3.0 + 0.1 * Math.sin(t * 3)]; p.elAciB = derece(-10); p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => mama(c, el[0] + 0.3 * R, el[1] + 0.15 * R, R / 75); p.elA = [-0.95, 3.0]; });
    for (const [x, y, r, s] of [[640, 1650, '#e89a4a', -1], [800, 1620, '#9a9aa6', -1], [930, 1690, '#3a3a40', -1], [200, 1690, '#f0e8dc', 1], [720, 1770, '#c8783a', -1]]) { mama(ctx, x - 70 * s, y + 10, 0.6); kedi(ctx, x, y, 0.85, t, r, s); }
    if (t > 40.4) for (const [x, y, r] of [[1020, 1560, '#6a6a76'], [90, 1580, '#e89a4a'], [1000, 1780, '#f0e8dc'], [120, 1800, '#3a3a40']]) kedi(ctx, x + 300 * (1 - gecis(t, 40.4, 41.0)) * (x > 540 ? 1 : -1), y, 0.8, t, r, x > 540 ? -1 : 1);
  }, (ctx, t) => { hapRozet(ctx, 790, 520, 'DIŞARIDA!', '#3a8a4a', pop(t, 40.3), 62); ucanKalpler(ctx, 760, 1150, t, 40.6, 3, 46); }, { isik: false }),
  // 23 — "O da bundan önce şey dedi:" (kanepede ikisi)
  sahne(42.0, 43.1, KD(540, 1100, 960, 1.35, 0.06), function (ctx, t) { kanepe(ctx, t, { komik: p => gulumse(p, 0.5) }); }),
  // 24 — "Aşkım, çok iyi." (kız yakın; balon)
  sahne(43.1, 44.8, KD(730, 1020, 800, 2.0, 0.07), function (ctx, t) { this.P = kanepe(ctx, t, { blur: 7, sev: (p, t) => { mutlu(p); p.elA = [-1.1, 1.4]; p.elAciA = derece(-50); } }); },
    function (ctx, t) { sevBalon(ctx, this.k, this.P.sev, t, 43.15, ['AŞKIM, ÇOK İYİ!'], -80, -170, 560, 170); ucanKalpler(ctx, 760, 700, t, 43.3, 3, 50); }),
  // 25 — "Annen tam bir cat person... değil mi?"
  sahne(44.8, 48.1, KD(730, 1020, 800, 2.0, 0.07), function (ctx, t) { this.P = kanepe(ctx, t, { blur: 7, sev: (p, t) => { mutlu(p); p.elA = [-1.1, 1.4]; p.elAciA = derece(-50); if (t > 47.6) { p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.basEgim = -0.15; } } }); },
    function (ctx, t) { if (t < 47.6) sevBalon(ctx, this.k, this.P.sev, t, 44.85, ['ANNEN TAM BİR', 'CAT PERSON!'], -80, -200, 620, 230); else sevBalon(ctx, this.k, this.P.sev, t, 47.62, ['DEĞİL Mİ?'], -80, -170, 420, 160); }),
  // 26 — "Hayır aşkım, annem Şafi." (ağzı oynar)
  sahne(48.1, 49.5, KD(350, 1020, 800, 2.0, 0.07), function (ctx, t) { kanepe(ctx, t, { blur: 7, komik: (p, t) => { p.goz = { tip: 'acik', bak: [0.5, 0] }; p.kas = { yuk: 0.3, kiz: 0.4 }; p.elA = [-1.2, 1.6]; p.elAciA = derece(-40); } }); }),
  // 27 — (kahkaha) anne evde sedirde, elinde tespih, yanında uyuyan kedi
  sahne(49.5, 52.2, KD(540, 1150, 980, 1.3, 0.05), function (ctx, t) {
    bulanik(ctx, c => koyEviArka(c, t), 3);
    oturt(ctx, t, 'anne', 470, 1480, 104, 0.6, [], (p, t) => { p.don = 0.15; gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0.3, 0.5] }; p.elA = [-0.4, 2.3]; p.elTipA = 'yumruk'; p.esyaA = tespihEl; p.elB = [0.6, 2.6]; });
    kedi(ctx, 790, 1470, 0.85, t, '#e89a4a', -1, true); kedi(ctx, 220, 1700, 0.7, t, '#9a9aa6', 1, true);
  }, (ctx, t) => hapRozet(ctx, 540, 380, 'ANNEM ŞAFİ', '#3a8a6a', pop(t, 49.7), 72)),
];
