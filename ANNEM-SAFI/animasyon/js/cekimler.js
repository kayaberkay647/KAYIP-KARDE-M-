// ANNEM ŞAFİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- PİKSEL GÖRÜNÜMÜ (retro oyun): sahne düşük çözünürlüğe indirilir, renkler sınırlanır,
// en yakın komşu ile büyütülür → büyük, net pikseller. Üstte oyun göstergeleri (HUD); ara kartlar piksel yazılı. Altyazı kutulu ve nettir.
const PF = '"Tiny5", monospace';
function dokulariHazirla() { }
function isikSeritleri() { }
function vinyet() { }
function grein() { }
let PK = null, PK_CTX = null, PS = null, PS_CTX = null, PK_IM = null;
const PIKSEL = 10, PK_O = 5;      // 1 blok = 10×10 ekran pikseli (108×192); blok başına 5×5 örnek
const PK_ADIM = 26, PK_BAYER = [0, 0.5, 0.75, 0.25];
function pikselle(ctx) {
  const w = W / PIKSEL, h = H / PIKSEL, sw = w * PK_O, sh = h * PK_O;
  if (!PK) {
    PK = document.createElement('canvas'); PK.width = w; PK.height = h; PK_CTX = PK.getContext('2d');
    PS = document.createElement('canvas'); PS.width = sw; PS.height = sh; PS_CTX = PS.getContext('2d', { willReadFrequently: true });
    PK_IM = PK_CTX.createImageData(w, h);
  }
  PS_CTX.imageSmoothingEnabled = true; PS_CTX.imageSmoothingQuality = 'high';
  PS_CTX.drawImage(ctx.canvas, 0, 0, sw, sh);
  const d = PS_CTX.getImageData(0, 0, sw, sh).data, o = PK_IM.data, N = PK_O * PK_O;
  for (let by = 0; by < h; by++) for (let bx = 0; bx < w; bx++) {
    let r = 0, g = 0, b = 0, kr = 0, kg = 0, kb = 0, kn = 0;
    for (let j = 0; j < PK_O; j++) { let i = ((by * PK_O + j) * sw + bx * PK_O) * 4; for (let k = 0; k < PK_O; k++, i += 4) {
      const R = d[i], G = d[i + 1], B = d[i + 2]; r += R; g += G; b += B;
      if (R * 0.3 + G * 0.59 + B * 0.11 < 72) { kr += R; kg += G; kb += B; kn++; } } }
    if (kn >= 5) { r = kr / kn; g = kg / kn; b = kb / kn; } else { r /= N; g /= N; b /= N; }   // kontur bloğu koyu kalır
    const ort = (r + g + b) / 3, ofs = (PK_BAYER[(bx & 1) + (by & 1) * 2] - 0.375) * PK_ADIM * 0.7, q = v => Math.max(0, Math.min(255, Math.round((ort + (v - ort) * 1.2 + ofs) / PK_ADIM) * PK_ADIM));
    const n = (by * w + bx) * 4; o[n] = q(r); o[n + 1] = q(g); o[n + 2] = q(b); o[n + 3] = 255;
  }
  PK_CTX.putImageData(PK_IM, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(PK, 0, 0, W, H); ctx.restore();
}
// yazılar (sfx, rozet, balon, piksel yazı) pikselleştirmeden SONRA net çizilir: çağrı anındaki dönüşüm ve saydamlık saklanır
let ERTELE = null;
function ertelenebilir(f) { return function (ctx, ...a) { if (ERTELE && ERTELE.ctx === ctx) { const T = ctx.getTransform(), al = ctx.globalAlpha; ERTELE.q.push(() => { ctx.save(); ctx.setTransform(T); ctx.globalAlpha = al; f(ctx, ...a); ctx.restore(); }); return; } return f(ctx, ...a); }; }
sfxYazi = ertelenebilir(sfxYazi); rozet = ertelenebilir(rozet); konusmaBalonu = ertelenebilir(konusmaBalonu);
// çekim: dünya + arayüz çizimi → pikselleştir → yazılar → HUD
function sahne(a, b, kam, ciz, ek, hud) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ERTELE = { ctx, q: [] }; ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); },
    arayuz(ctx, t, L, u) {
      if (!ERTELE || ERTELE.ctx !== ctx) ERTELE = { ctx, q: [] };
      if (ek) { ctx.save(); ek.call(this, ctx, t); ctx.restore(); }
      const q = ERTELE.q; ERTELE = null; pikselle(ctx);
      for (const f of q) f();
      if (hud !== false && typeof HUD === 'function') { ctx.save(); HUD(ctx, t); ctx.restore(); }
    },
  };
}
// piksel yazı (gölgeli)
const pikselYazi = ertelenebilir(function (ctx, metin, x, y, boyut, renk = '#ffffff', hiza = 'center', golge = '#1a1430') {
  ctx.save(); ctx.font = `700 ${boyut}px ${PF}`; ctx.textAlign = hiza; ctx.textBaseline = 'middle';
  const k = Math.max(5, Math.round(boyut * 0.09));
  ctx.fillStyle = golge; for (const [dx, dy] of [[k, k], [-k, 0], [k, 0], [0, -k], [0, k], [k, -k], [-k, k], [-k, -k]]) ctx.fillText(metin, x + dx, y + dy);
  ctx.fillStyle = renk; ctx.fillText(metin, x, y); ctx.restore();
});
// oyun göstergesi: etiket + bloklu çubuk + sağ etiket
function gosterge(ctx, x, y, w, etiket, deger, renk, sag) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,18,34,0.78)'; ctx.fillRect(x - 14, y - 34, w + 28, 68);
  ctx.strokeStyle = '#0b0b18'; ctx.lineWidth = 5; ctx.strokeRect(x - 14, y - 34, w + 28, 68);
  ctx.font = `700 34px ${PF}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText(etiket, x, y);
  const ew = ctx.measureText(etiket).width + 16, bw = w - ew - (sag ? ctx.measureText(sag).width + 16 : 0), n = Math.max(6, Math.floor(bw / 20));
  for (let i = 0; i < n; i++) { ctx.fillStyle = i / n < deger ? renk : 'rgba(255,255,255,0.14)'; ctx.fillRect(Math.round(x + ew + i * (bw / n)), y - 14, Math.round(bw / n - 6), 28); }
  if (sag) { ctx.textAlign = 'right'; ctx.fillStyle = '#ffe680'; ctx.fillText(sag, x + w, y); }
  ctx.restore();
}
// mor ara kart (piksel yazılı, ışınlı arka plan)
function araKartZemin(ctx, t, renk1 = '#3a1e6a', renk2 = '#4e2a8a') {
  ctx.fillStyle = renk1; ctx.fillRect(-2000, -2000, 6000, 6000);
  ctx.save(); ctx.translate(540, 960); ctx.rotate(t * 0.15);
  for (let k = 0; k < 16; k++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = k % 2 ? renk2 : renk1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2400, -470); ctx.lineTo(2400, 470); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// ---------------------------------------------------------------- izometrik yardımcılar (30°)
const IZ = { c: Math.cos(Math.PI / 6), s: Math.sin(Math.PI / 6) };
const izo = (x0, y0, X, Y, Z = 0) => [x0 + (X - Y) * IZ.c, y0 + (X + Y) * IZ.s - Z];
function izoKutu(ctx, x0, y0, X, Y, Z, w, d, h, ust, sol, sag, lw = 6) {
  const P = (a, b, c) => izo(x0, y0, X + a, Y + b, Z + c);
  const yol = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  yol([P(0, d, 0), P(w, d, 0), P(w, d, h), P(0, d, h)]); boya(ctx, sol, KONTUR, lw);      // ön-sol yüz
  yol([P(w, 0, 0), P(w, d, 0), P(w, d, h), P(w, 0, h)]); boya(ctx, sag, KONTUR, lw);      // ön-sağ yüz
  yol([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)]); boya(ctx, ust, KONTUR, lw);      // üst
}
// izometrik oda: zemin karoları + iki duvar (sol ve sağ arka)
function izoOda(ctx, x0, y0, GX, GY, H0, zemin, zemin2, duvarSol, duvarSag, karo = 120) {
  const yol = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  yol([izo(x0, y0, 0, 0, 0), izo(x0, y0, 0, GY, 0), izo(x0, y0, 0, GY, H0), izo(x0, y0, 0, 0, H0)]); boya(ctx, duvarSol, KONTUR, 6);
  yol([izo(x0, y0, 0, 0, 0), izo(x0, y0, GX, 0, 0), izo(x0, y0, GX, 0, H0), izo(x0, y0, 0, 0, H0)]); boya(ctx, duvarSag, KONTUR, 6);
  for (let i = 0; i < GX / karo; i++) for (let j = 0; j < GY / karo; j++) {
    yol([izo(x0, y0, i * karo, j * karo), izo(x0, y0, (i + 1) * karo, j * karo), izo(x0, y0, (i + 1) * karo, (j + 1) * karo), izo(x0, y0, i * karo, (j + 1) * karo)]);
    ctx.fillStyle = (i + j) % 2 ? zemin : zemin2; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; ctx.stroke();
  }
}
// sol duvarda pencere/çerçeve (Y boyunca), sağ duvarda (X boyunca)
function izoDuvarSol(ctx, x0, y0, Y, Z, w, h, dolgu, ic) {
  ctx.beginPath(); [izo(x0, y0, 0, Y, Z), izo(x0, y0, 0, Y + w, Z), izo(x0, y0, 0, Y + w, Z + h), izo(x0, y0, 0, Y, Z + h)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, dolgu, KONTUR, 6);
  if (ic) ic();
}
function izoDuvarSag(ctx, x0, y0, X, Z, w, h, dolgu) {
  ctx.beginPath(); [izo(x0, y0, X, 0, Z), izo(x0, y0, X + w, 0, Z), izo(x0, y0, X + w, 0, Z + h), izo(x0, y0, X, 0, Z + h)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, dolgu, KONTUR, 6);
}
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.15) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a && t <= b);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
const gulumse = (p, g = 0.7) => { p.agiz = Object.assign({}, p.agiz, { gulum: Math.max(p.agiz.gulum || 0, g) }); };
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 680, h = 240) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const terle = (ctx, k, p, t, t0) => { const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.45)); damla(ctx, x, y + 26 * ((t * 0.9) % 1), 30 * k.z / 2, '#8fd3f4', belir(t, t0)); };
// ---------------------------------------------------------------- piksel setleri için ortak yardımcılar
const yakin = (x, zemin, R, z = 2.3, ky = 700, zoom = 0.05) => KD(x, zemin - 5.89 * R - 1.3 * R, ky, z, zoom);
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
const yazBalon = (satir, boy = 60, renk = '#1a1430') => c => { c.font = `700 ${boy}px ${PF}`; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; satir.forEach((s, i) => c.fillText(s, 0, (i - (satir.length - 1) / 2) * boy * 1.15)); };
const kizgin = p => { p.kas = { yuk: -0.2, kiz: 0.9 }; p.agiz = Object.assign({}, p.agiz, { gulum: Math.min(p.agiz.gulum || 0, -0.3) }); };
const sasir = p => { p.kas = { yuk: 1, kiz: 0 }; p.goz = { tip: 'acik', bak: [0, 0] }; p.agiz = Object.assign({}, p.agiz, { gulum: -0.3 }); };
const kizar = (ctx, k, p, a = 0.45) => { const [x, y] = ekrana(k, kafaDunya(p, 0, 0)), s = k.z * p.R / 100; ctx.save(); ctx.globalAlpha = a; daire(ctx, x - 55 * s, y + 28 * s, 22 * s, '#ff5a6a', 0); daire(ctx, x + 55 * s, y + 28 * s, 22 * s, '#ff5a6a', 0); ctx.restore(); };
function duvarSol(ctx, x0, y0, Y, Z, fn) { const [x, y] = izo(x0, y0, 0, Y, Z); ctx.save(); ctx.transform(IZ.c, -IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
function duvarSag(ctx, x0, y0, X, Z, fn) { const [x, y] = izo(x0, y0, X, 0, Z); ctx.save(); ctx.transform(IZ.c, IZ.s, 0, 1, x, y); fn(ctx); ctx.restore(); }
function izoCati(ctx, x0, y0, X, Y, Z, w, d, h, renk, renk2) {
  const P = (a, b, c) => izo(x0, y0, X + a, Y + b, Z + c), yol = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  yol([P(0, d, 0), P(w, d, 0), P(w, d / 2, h), P(0, d / 2, h)]); boya(ctx, renk, KONTUR, 6);
  yol([P(w, 0, 0), P(w, d, 0), P(w, d / 2, h)]); boya(ctx, renk2, KONTUR, 6);
}
function izoEvcik(ctx, x0, y0, X, Y, s = 1, duvar = '#f0e4c8', cati = '#c8503a') {
  izoKutu(ctx, x0, y0, X, Y, 0, 260 * s, 220 * s, 200 * s, duvar, '#e0d0b0', '#d8c8a8');
  izoCati(ctx, x0, y0, X - 10, Y - 10, 200 * s, 280 * s, 240 * s, 110 * s, cati, '#a8402e');
  const P = (a, b) => izo(x0, y0, X + a * s, Y + 220 * s, b * s); ctx.beginPath(); [P(100, 0), P(160, 0), P(160, 110), P(100, 110)].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); boya(ctx, '#8a5a3a', KONTUR, 5);
}
function minare(ctx, x0, y0, X, Y, s = 1) {
  izoKutu(ctx, x0, y0, X, Y, 0, 70 * s, 70 * s, 620 * s, '#f4f0e8', '#e4dccc', '#d8d0c0');
  izoKutu(ctx, x0, y0, X - 15 * s, Y - 15 * s, 460 * s, 100 * s, 100 * s, 22 * s, '#e8e0d0', '#d0c8b8', '#c8c0b0');
  const [x, y] = izo(x0, y0, X + 35 * s, Y + 35 * s, 620 * s); ctx.beginPath(); ctx.moveTo(x - 48 * s, y + 8); ctx.lineTo(x, y - 170 * s); ctx.lineTo(x + 48 * s, y + 8); ctx.closePath(); boya(ctx, '#4a8a6a', KONTUR, 6);
}
const telefonEl = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.08); c.beginPath(); c.roundRect(-0.28 * R, -1.1 * R, 0.56 * R, 1.02 * R, 0.1 * R); boya(c, '#2a2a34', KONTUR, LW * 0.8); c.fillStyle = '#6ad0ff'; c.fillRect(-0.2 * R, -1.0 * R, 0.4 * R, 0.8 * R); c.restore(); };
function toz(ctx, x, y, t) { for (let k = 0; k < 4; k++) { const u = (t * 2 + k * 0.25) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); daire(ctx, x + k * 30 + u * 80, y - u * 30, 24 + u * 30, '#e8e0d0', 4); ctx.restore(); } }
function takvim(ctx, x, y, s, metin, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-130, -150, 260, 300); boya(ctx, '#ffffff', KONTUR, 8); ctx.fillStyle = '#e04a4a'; ctx.fillRect(-126, -146, 252, 70); ctx.font = `700 100px ${PF}`; ctx.fillStyle = '#2a2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(metin, 0, 40); ctx.restore(); }
// markasız banknot: düz renk, sayı ve simge (portre yok)
function banknot(ctx, x, y, s, renk, deger, simge, aci = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(s, s); ctx.beginPath(); ctx.rect(-170, -80, 340, 160); boya(ctx, renk, KONTUR, 7); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 5; ctx.strokeRect(-150, -62, 300, 124); daire(ctx, 0, 0, 46, 'rgba(255,255,255,0.35)', 4);
  ctx.font = `700 56px ${PF}`; ctx.fillStyle = '#1e2a1e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(simge, 0, 2); ctx.font = `700 40px ${PF}`; ctx.fillText(deger, -110, -38); ctx.fillText(deger, 110, 40); ctx.restore(); }
// ANNEM ŞAFİ — anlatıcı stand-up sahnesinde (ağzı kendi sözlerinde oynar); anlattıkları ara sahnelerde canlanır.
// Kız arkadaşın sözleri balonda (ağzı kapalı); hikâyedeki anlatıcının ağzı yalnız kendi alıntısında ("Hayır aşkım, annem Şafi") oynar.
const KOMIK_K = [[0, 1.04], [4.78, 6.26], [6.36, 8.68], [8.92, 13.46], [13.6, 16.52], [17.34, 20.38], [22.16, 23.96], [25.36, 28.24], [30.0, 31.4], [35.16, 36.82], [38.7, 43.04], [48.12, 49.32]];
const HIKAYE_K = [[48.12, 49.32]];
function HUD(ctx, t) {
  const f = 0.2 + 0.25 * aralik(t, 6.4, 7.2) + 0.3 * aralik(t, 17.4, 19.5) + 0.25 * aralik(t, 22.7, 23.4);
  gosterge(ctx, 40, 130, 500, 'FARK', f, f > 0.95 ? '#ff5a4a' : '#e0a03a', f > 0.95 ? 'MAX' : f > 0.65 ? 'BÜYÜK' : f > 0.4 ? 'ORTA' : 'AZ');
  const n = t < 35.4 ? 0 : t < 39.2 ? 3 : 9;
  gosterge(ctx, 580, 130, 460, 'KEDİ', n / 9, '#5ab0ff', String(n));
}
// kadınların kapalı ağzı görünür kalsın diye genişlik verilir (aksi hâlde burun 'o' gibi okunuyor)
const kadinAgiz = (ad, p) => { if (!KARAKTER[ad].kadin) return; const g = p.agiz.gulum || 0; p.agiz = Object.assign({}, p.agiz, { acik: 0, genis: 0.7, gulum: Math.abs(g) < 0.3 ? 0.6 : g }); };
const ayakta = (ctx, t, ad, x, zemin, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, zemin, R, faz, S, { ayar: (p, t) => { if (ayar) ayar(p, t); kadinAgiz(ad, p); } });
const oturt = (ctx, t, ad, x, otur, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, 0, R, faz, S, { otur, ayar: (p, t) => { p.elA = [-0.75, 2.8]; p.elB = [0.75, 2.8]; if (ayar) ayar(p, t); kadinAgiz(ad, p); } });
// ---- stand-up
const SB = izo(540, 360, 680, 680, 0), SR = 112;
const KAM_SAHNE = KD(540, 640, 900, 1.35, 0.03), KAM_YAKIN = yakin(SB[0], SB[1], SR, 2.2, 720), KAM_GENIS = KD(540, 760, 860, 1.0, 0.02);
function sahneKomik(ctx, t, ayar) {
  izoSahne(ctx, t);
  return ayakta(ctx, t, 'komik', SB[0], SB[1], SR, 0.4, KOMIK_K, (p, t) => { p.goz = { tip: 'acik', bak: [0.3, 0] }; p.elB = [0.45, 0.35]; p.elTipB = 'yumruk'; p.esyaB = mikEl;
    const s = Math.sin(t * 3); p.elA = konusuyor(t, KOMIK_K) ? [-1.2, 1.9 + 0.2 * s] : [-0.95, 3.0]; p.elAciA = derece(-30); if (ayar) ayar(p, t); });
}
const gulenSalon = (ctx, t) => { sahneKomik(ctx, t, (p, t) => { gulumse(p, 0.8); p.goz = { tip: 'mutlu', bak: [0, 0] }; }); seyirci(ctx, t, 1500, 1); };
// ---- salon (kanepe)
const KZ = { x: 540, y: 1330, w: 820 };
function kanepe(ctx, t, o = {}) {
  izoSalon(ctx, t); kanepeArka(ctx, KZ.x, KZ.y, KZ.w);
  const P = {};
  if (o.komik !== false) P.komik = oturt(ctx, t, 'komik', 370, KZ.y, 100, 0.3, HIKAYE_K, (p, t) => { p.goz = { tip: 'acik', bak: [0.5, 0] }; if (o.komik) o.komik(p, t); });
  P.sev = oturt(ctx, t, 'sevgili', o.komik === false ? 540 : 710, KZ.y, 98, 1.2, [], (p, t) => { p.goz = { tip: 'acik', bak: [-0.5, 0] }; gulumse(p, 0.7); if (o.sev) o.sev(p, t); });
  kanepeOn(ctx, KZ.x, KZ.y, KZ.w);
  return P;
}
const sevBalon = (ctx, k, p, t, t0, satir, dx = -60, dy = -330, w = 620, h = 230) => balon(ctx, k, kafaDunya(p, 0, -1.1), dx, dy, yumusakGeriAt(aralik(t, t0, t0 + 0.3)), yazBalon(satir, 54), w, h);

const CEKIMLER = [
  // 1 — "Kız arkadaşım hep şey diyordu bana:"
  sahne(0, 1.15, KAM_SAHNE, function (ctx, t) { sahneKomik(ctx, t); }),
  // 2 — "Ya aşkım, sizin köye gidip rakıyı içelim." (kafe; balon)
  sahne(1.15, 3.0, KD(540, 1120, 960, 1.25, 0.03), function (ctx, t) {
    izoKafe(ctx, t);
    this.k1 = oturt(ctx, t, 'komik', 330, 1330, 100, 0.3, [], (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: 0.8, kiz: 0 }; p.elB = [0.8, 2.2]; p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => kolaKutu(c, el[0], el[1] + 0.4 * R, R / 150); });
    this.s = oturt(ctx, t, 'sevgili', 750, 1330, 98, 1.2, [], (p, t) => { p.don = -0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elA = [-0.6, 1.6]; p.elB = [0.4, 1.6]; p.elAciA = derece(-60); });
    masa(ctx, 540, 1300, 760); rakiBardak(ctx, 640, 1300, 0.9); rakiBardak(ctx, 740, 1300, 0.9);
  }, function (ctx, t) { sevBalon(ctx, this.k, this.s, t, 1.3, ['SİZİN KÖYE GİDİP', 'RAKI İÇELİM!'], -160, -230, 640, 230); terle(ctx, this.k, this.k1, t, 2.0); }),
  // 3 — (kahkaha)
  sahne(3.0, 4.75, KAM_GENIS, function (ctx, t) { gulenSalon(ctx, t); }),
  // 4 — "Bizimkiler de günah diye kola içmiyor." (köy evi, yer sofrası)
  sahne(4.75, 6.4, KD(540, 1150, 1000, 1.15, 0.03), function (ctx, t) {
    izoKoyEv(ctx, t);
    oturt(ctx, t, 'baba', 300, 1450, 100, 0.2, [], (p, t) => { p.don = 0.2; kizgin(p); p.goz = { tip: 'acik', bak: [0.5, 0.4] }; p.elB = [1.2, 1.2]; p.elAciB = derece(-10); });
    oturt(ctx, t, 'nine', 560, 1440, 96, 0.9, [], (p, t) => { p.goz = { tip: 'acik', bak: [0, 0.5] }; p.kas = { yuk: -0.2, kiz: 0.7 }; p.elB = [0.9 + 0.15 * Math.sin(t * 12), 1.0]; p.elTipB = 'isaret'; p.elAciB = derece(-10); });
    oturt(ctx, t, 'anne', 810, 1450, 98, 1.5, [], (p, t) => { p.don = -0.2; p.goz = { tip: 'acik', bak: [-0.5, 0.4] }; p.kas = { yuk: 0.5, kiz: 0.2 }; p.elA = [-0.5, 1.4]; p.elAciA = derece(-80); });
    sofra(ctx, 560, 1470, 760); kolaKutu(ctx, 560 + 40 * gecis(t, 5.3, 5.8), 1460, 1.0, 0.3 * gecis(t, 5.3, 5.8));
  }, (ctx, t) => { if (t > 5.6) rozet(ctx, 540, 400, 'KOLA = GÜNAH!', '#c84a3a', yumusakGeriAt(aralik(t, 5.6, 5.9)), -4, 1.1); }),
  // 5 — "Öyle bir terslik var yani." (ara kart: onlar / bizimkiler)
  sahne(6.4, 8.9, SABIT, function (ctx, t) {
    araKartZemin(ctx, t);
    const a = yumusakGeriAt(aralik(t, 6.5, 6.8)), b = yumusakGeriAt(aralik(t, 6.9, 7.2));
    ctx.save(); ctx.translate(290, 1040); ctx.scale(a, a); rakiBardak(ctx, -40, 0, 1.3); rakiBardak(ctx, 60, 0, 1.3); kalp(ctx, 10, -300, 90, 1); ctx.restore();
    ctx.save(); ctx.translate(790, 1040); ctx.scale(b, b); kolaKutu(ctx, 0, 0, 1.5); ctx.restore(); if (t > 7.4) carpi(ctx, 790, 940, yumusakGeriAt(aralik(t, 7.4, 7.7)));
  }, (ctx, t) => { pikselYazi(ctx, 'ONLAR', 290, 1180, 70, '#ffffff', 'center', '#2a1450'); pikselYazi(ctx, 'BİZİMKİLER', 790, 1180, 70, '#ffffff', 'center', '#2a1450'); if (t > 7.85) pikselYazi(ctx, 'TERSLİK!', 540, 560, 120 * yumusakGeriAt(aralik(t, 7.85, 8.15)), '#ffd84a', 'center', '#2a1450'); }),
  // 6 — "Bir de ciddi bir ilişki, insan ister istemez..."
  sahne(8.9, 11.0, KAM_YAKIN, function (ctx, t) { sahneKomik(ctx, t); }),
  // 7 — "...aileleri karşılaştırmaya başlıyor belli bir süreden sonra." (terazi)
  sahne(11.0, 13.55, SABIT, function (ctx, t) {
    araKartZemin(ctx, t, '#1e4a5a', '#2a5a6a');
    const e = 0.22 * Math.sin((t - 11) * 6) * Math.exp(-(t - 11) * 0.9) + 0.18 * gecis(t, 11.2, 12.6);
    terazi(ctx, 540, 1080, 1.0, e, c => { diploma(c, -50, 240, 0.8, 0.4); rakiBardak(c, 60, 270, 0.7); }, c => { kolaKutu(c, 0, 270, 0.9); });
  }, (ctx, t) => pikselYazi(ctx, 'KARŞILAŞTIRMA', 540, 470, 96 * yumusakGeriAt(aralik(t, 11.1, 11.4)), '#ffffff', 'center', '#0e2a34')),
  // 8 — "Onun büyük dedesi 1940'lı yıllarda üniversiteden mezun olmuş." (sepya)
  sahne(13.55, 17.25, KD(540, 1200, 960, 1.2, 0.03), function (ctx, t) {
    eskiOkul(ctx, t);
    this.d = ayakta(ctx, t, 'dede', 540, 1640, 108, 0.5, [], (p, t) => { gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0, 0] }; p.elB = [1.3, 0.9 + 0.05 * Math.sin(t * 3)]; p.elTipB = 'yumruk'; p.esyaB = diplomaEl; p.elA = [-0.95, 3.1]; });
    sepya(ctx, 0.35);
  }, (ctx, t) => { if (t > 14.3) rozet(ctx, 540, 330, "1940'LAR", '#8a6a3a', yumusakGeriAt(aralik(t, 14.3, 14.6)), -4, 1.2); if (t > 16.0) rozet(ctx, 540, 1240, 'MEZUN!', '#2e7ab0', yumusakGeriAt(aralik(t, 16.0, 16.3)), 4, 1.0); for (let k = 0; k < 4; k++) isilti(ctx, 760 + 40 * Math.cos(k * 1.7), 620 + 60 * Math.sin(k * 2.1), 30 + 10 * Math.sin(t * 7 + k), belir(t, 16.0)); }),
  // 9 — "Biz ilk defa amcamı üniversiteye gönderdik, 2005 yılında yani."
  sahne(17.25, 21.9, KD(540, 1220, 960, 1.15, 0.03), function (ctx, t) {
    koyDis(ctx, t);
    dolmus(ctx, 820 + 600 * gecis(t, 20.3, 21.9), 1580);
    const s = Math.sin(t * 8) * 0.3;
    ayakta(ctx, t, 'baba', 190, 1760, 100, 0.2, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [1.2 + s * 0.5, -0.4]; p.elAciB = derece(-30); });
    ayakta(ctx, t, 'nine', 410, 1760, 96, 0.9, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [1.1 - s * 0.5, -0.3]; p.elAciB = derece(-30); });
    const ax = 680 + 30 * gecis(t, 19.6, 20.3); ctx.beginPath(); ctx.roundRect(ax + 10, 1190, 160, 280, 36); boya(ctx, '#d84a3a', KONTUR, 7); ctx.beginPath(); ctx.roundRect(ax + 40, 1330, 120, 100, 18); boya(ctx, '#b83a2e', KONTUR, 6);
    ayakta(ctx, t, 'amca', ax, 1780, 104, 0.6, [], (p, t) => { p.don = -0.25; gulumse(p, 1); p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.elA = [-1.2 - s * 0.4, -0.4]; p.elAciA = derece(30); p.elB = [0.8, 1.4]; });
  }, function (ctx, t) { konfeti(ctx, t, 19.3, 540, 700); if (t > 19.3) rozet(ctx, 540, 420, '2005!', '#c84a3a', yumusakGeriAt(aralik(t, 19.3, 19.6)), -5, 1.3); if (t > 18.6) pikselYazi(ctx, 'İLK ÜNİVERSİTELİ!', 540, 600, 66, '#ffd84a', 'center', '#2a2440'); }),
  // 10 — "Aramızda bir cumhuriyet fark var ya." (fesli o, modern kız)
  sahne(21.9, 25.2, KD(540, 1200, 960, 1.2, 0.03), function (ctx, t) {
    ctx.fillStyle = '#c8a878'; ctx.fillRect(-900, -900, 1440, 3200); ctx.fillStyle = '#c8e4f0'; ctx.fillRect(540, -900, 1500, 3200);
    ctx.fillStyle = '#a8865a'; ctx.fillRect(-900, 1600, 1440, 1200); ctx.fillStyle = '#e0e4ec'; ctx.fillRect(540, 1600, 1500, 1200);
    ctx.fillStyle = KONTUR; ctx.fillRect(532, -900, 16, 3200);
    this.f = ayakta(ctx, t, 'komikFes', 300, 1700, 106, 0.3, [], (p, t) => { p.don = 0.25; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: 0.6, kiz: 0 }; p.elA = [-0.6, 2.0]; p.elAciA = derece(-70); p.elTipA = 'yumruk'; p.esyaA = tespihEl; });
    ayakta(ctx, t, 'sevgili', 780, 1700, 102, 1.2, [], (p, t) => { p.don = -0.25; gulumse(p, 0.6); p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.elB = [0.9, 1.6]; p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => telefonEl(c, el, R); });
  }, function (ctx, t) { fes(ctx, this.k, this.f, t); pikselYazi(ctx, "1920'LER", 290, 320, 64, '#ffffff', 'center', '#4a3a20'); pikselYazi(ctx, "2020'LER", 790, 320, 64, '#ffffff', 'center', '#2a4a6a'); if (t > 22.8) rozet(ctx, 540, 1240, '1 CUMHURİYET FARK', '#c84a3a', yumusakGeriAt(aralik(t, 22.8, 23.1)), -4, 1.0); }),
  // 11 — "Kızın yanında böyle tekke ve zaviyeler gibi dolaşıyorum." (sokakta yürüyüş)
  sahne(25.2, 29.95, KD(540, 1220, 960, 1.2, 0.03), function (ctx, t) {
    sokak(ctx, t, 1);
    this.f = ayakta(ctx, t, 'komikTekke', 380, 1760, 104, 0.3, [], (p, t) => { yuru(p, t, 1.6, 0.8); p.don = 0.25; p.goz = { tip: 'acik', bak: [0.5, 0] }; p.kas = { yuk: 0.4, kiz: 0 }; p.elA = [-0.3, 1.9]; p.elB = [0.3, 1.9]; p.elTipA = p.elTipB = 'yumruk'; });
    ayakta(ctx, t, 'sevgili', 700, 1760, 100, 1.2, [], (p, t) => { yuru(p, t, 1.6, 0.8); p.don = -0.2; gulumse(p, 0.8); p.goz = { tip: 'acik', bak: [-0.5, 0] }; });
  }, function (ctx, t) { kulah(ctx, this.k, this.f); if (t > 26.4) pikselYazi(ctx, 'TEKKE VE ZAVİYE', 540, 310, 84 * yumusakGeriAt(aralik(t, 26.4, 26.7)), '#ffd84a', 'center', '#2a2440'); }),
  // 12 — "Her an kapatılabilirim yani."
  sahne(29.95, 31.5, KD(540, 1200, 960, 1.1, 0.03), function (ctx, t) {
    tekkeBina(ctx, t, t > 30.5);
    this.f = ayakta(ctx, t, 'komikTekke', 420, 1700, 100, 0.3, [], (p, t) => { if (t > 30.5) { sasir(p); p.elA = [-1.3, 0.3]; p.elB = [1.3, 0.3]; p.elAciA = derece(-80); p.elAciB = derece(80); } else { p.goz = { tip: 'acik', bak: [0.3, 0] }; } });
  }, function (ctx, t) { kulah(ctx, this.k, this.f); if (t > 30.5) { rozet(ctx, 760, 720, 'KAPALI', '#c84a3a', yumusakGeriAt(aralik(t, 30.5, 30.8)), 8, 1.2); terle(ctx, this.k, this.f, t, 30.6); } }),
  // 13 — (kahkaha)
  sahne(31.5, 35.1, KAM_GENIS, function (ctx, t) { gulenSalon(ctx, t); }),
  // 14 — "Ama kendisi tam bir cat person." (kucağında kedi)
  sahne(35.1, 38.65, KD(540, 1100, 960, 1.3, 0.03), function (ctx, t) {
    const P = kanepe(ctx, t, { komik: false, sev: (p, t) => { p.goz = { tip: 'mutlu', bak: [0, 0] }; gulumse(p, 1); p.elA = [-0.6, 2.4]; p.elB = [0.5, 2.2 + 0.08 * Math.sin(t * 4)]; } });
    kedi(ctx, 560, 1330, 0.9, t, '#9a9aa6', 1, true);
    kedi(ctx, 220, 1720, 1.0, t, '#e89a4a', 1); kedi(ctx, 880, 1730, 1.0, t, '#3a3a40', -1);
  }, (ctx, t) => { for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; kalp(ctx, 380 + k * 110, 900 - u * 360, 60, belir(t, 35.4) * (1 - u), (k - 1.5) * 10); } if (t > 36.2) rozet(ctx, 540, 400, 'CAT PERSON', '#e0508a', yumusakGeriAt(aralik(t, 36.2, 36.5)), -4, 1.2); }),
  // 15 — "Benim annem de öyle. Kedileri dışarıda seviyor, dışarıda besliyor."
  sahne(38.65, 42.0, KD(560, 1370, 960, 1.1, 0.03), function (ctx, t) {
    izoAvlu(ctx, t);
    ayakta(ctx, t, 'anne', 400, 1560, 100, 0.6, [], (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'yari', bak: [0.5, 0.6] }; p.basEgim = 0.12; p.elB = [1.5, 3.0 + 0.1 * Math.sin(t * 3)]; p.elAciB = derece(-10); p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => mama(c, el[0] + 0.3 * R, el[1] + 0.15 * R, R / 75); p.elA = [-0.95, 3.0]; });
    for (const [x, y, r, s] of [[640, 1580, '#e89a4a', -1], [800, 1560, '#9a9aa6', -1], [920, 1620, '#3a3a40', -1], [230, 1620, '#f0e8dc', 1], [720, 1690, '#c8783a', -1]]) { mama(ctx, x - 70 * s, y + 10, 0.6); kedi(ctx, x, y, 0.8, t, r, s); }
    if (t > 40.4) for (const [x, y, r] of [[1000, 1500, '#6a6a76'], [110, 1520, '#e89a4a'], [980, 1700, '#f0e8dc'], [140, 1720, '#3a3a40']]) kedi(ctx, x + 300 * (1 - gecis(t, 40.4, 41.0)) * (x > 540 ? 1 : -1), y, 0.75, t, r, x > 540 ? -1 : 1);
  }, (ctx, t) => { if (t > 40.3) rozet(ctx, 790, 520, 'DIŞARIDA!', '#2e8a4a', yumusakGeriAt(aralik(t, 40.3, 40.6)), -4, 1.2); }),
  // 16 — "O da bundan önce şey dedi: Aşkım, çok iyi."
  sahne(42.0, 44.8, KD(540, 1100, 960, 1.3, 0.03), function (ctx, t) { this.P = kanepe(ctx, t, { komik: (p, t) => { gulumse(p, 0.5); }, sev: (p, t) => { if (t > 43.1) { p.goz = { tip: 'mutlu', bak: [0, 0] }; gulumse(p, 1); p.elA = [-1.0, 1.4]; p.elAciA = derece(-50); } } }); },
    function (ctx, t) { if (t > 43.1) sevBalon(ctx, this.k, this.P.sev, t, 43.1, ['AŞKIM, ÇOK İYİ!'], -40, -220, 560, 170); }),
  // 17 — "Annen tam bir cat person... değil mi?"
  sahne(44.8, 48.1, KD(700, 1000, 1020, 2.0, 0.04), function (ctx, t) { this.P = kanepe(ctx, t, { sev: (p, t) => { p.goz = { tip: 'mutlu', bak: [0, 0] }; gulumse(p, 1); p.elA = [-1.0, 1.4]; p.elAciA = derece(-50); } }); },
    function (ctx, t) { if (t < 47.6) sevBalon(ctx, this.k, this.P.sev, t, 44.85, ['ANNEN TAM BİR', 'CAT PERSON!'], -100, -280, 600, 220); else sevBalon(ctx, this.k, this.P.sev, t, 47.62, ['DEĞİL Mİ?'], -100, -280, 420, 160); }),
  // 18 — "Hayır aşkım, annem Şafi."
  sahne(48.1, 49.5, KD(370, 1000, 1020, 2.0, 0.04), function (ctx, t) { this.P = kanepe(ctx, t, { komik: (p, t) => { p.goz = { tip: 'acik', bak: [0.5, 0] }; p.kas = { yuk: 0.3, kiz: 0.4 }; p.elA = [-1.2, 1.6]; p.elAciA = derece(-40); } }); }),
  // 19 — (kahkaha) anne evde minderde, elinde tespih, yanında uyuyan kedi
  sahne(49.5, 52.2, KD(540, 1150, 960, 1.25, 0.03), function (ctx, t) {
    izoKoyEv(ctx, t);
    ctx.beginPath(); ctx.roundRect(180, 1420, 720, 110, 34); boya(ctx, '#a83a3a', KONTUR, 6);
    oturt(ctx, t, 'anne', 430, 1460, 104, 0.6, [], (p, t) => { p.don = 0.15; gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0.3, 0.5] }; p.elA = [-0.4, 2.3]; p.elTipA = 'yumruk'; p.esyaA = tespihEl; p.elB = [0.6, 2.6]; });
    kedi(ctx, 760, 1440, 0.8, t, '#e89a4a', -1, true); kedi(ctx, 250, 1700, 0.7, t, '#9a9aa6', 1, true);
  }, (ctx, t) => { if (t > 49.7) rozet(ctx, 540, 400, 'ANNEM ŞAFİ', '#2e7a6a', yumusakGeriAt(aralik(t, 49.7, 50.0)), -4, 1.25); }),
];
