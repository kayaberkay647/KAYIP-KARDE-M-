// PARA BİRİMİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// PARA BİRİMİ — anlatan oğul ekranda; anlattığı her sözde onun ağzı oynar. Annenin sözü balonda (ağzı kapalı).
// Üstte İADE sayacı ve TUTTURMA göstergesi.
const OGUL_K = [[0, 3.46], [3.70, 5.36], [5.46, 8.60], [8.72, 9.84], [10.12, 12.16], [12.26, 13.28], [13.60, 14.60], [14.62, 15.70], [15.72, 16.46], [17.48, 21.80]];
function HUD(ctx, t) {
  const n = (t > 2.6) + (t > 4.9) + (t > 6.5) + (t > 18.5);
  gosterge(ctx, 40, 130, 500, 'İADE', n / 4, '#e0a03a', n + ' KEZ');
  gosterge(ctx, 580, 130, 460, 'TUTTURMA', 0.0, '#5ae05a', '%0');
}
const KZ = { x: 540, y: 1330, w: 820 };
const salonKam = KD(540, 1120, 960, 1.2, 0.03);
function kanepe(ctx, t, o = {}) {
  izoSalon(ctx, t); kanepeArka(ctx, KZ.x, KZ.y, KZ.w);
  const P = {};
  P.ogul = kisiCiz(ctx, t, 'ogul', 380, 0, 100, 0.2, OGUL_K, { otur: KZ.y, ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.5, 0] }; p.elA = [-0.75, 2.8]; p.elB = [0.75, 2.8]; if (konusuyor(t, OGUL_K)) { const s = Math.sin(t * 4); p.elB = [1.2, 1.6 + 0.2 * s]; p.elAciB = derece(-30); } if (o.ogul) o.ogul(p, t); } });
  P.abi = kisiCiz(ctx, t, 'abi', 700, 0, 100, 1.1, [], { otur: KZ.y, ayar: (p, t) => { p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.elA = [-0.75, 2.8]; p.elB = [0.75, 2.8]; if (o.abi) o.abi(p, t); } });
  kanepeOn(ctx, KZ.x, KZ.y, KZ.w);
  return P;
}
const ayakta = (ctx, t, ad, x, zemin, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, zemin, R, faz, S, { ayar: (p, t) => { if (ad === 'anne') p.agiz = { acik: 0, gulum: 0.9, genis: 0.7 }; if (ayar) ayar(p, t); } });
const ANNE_TATLI = p => { gulumse(p, 0.8); };
function magaza(ctx, t, esya) {
  izoMagaza(ctx, t);
  ayakta(ctx, t, 'gorevli', 780, 1480, 100, 0.8, [], (p, t) => { p.goz = { tip: 'acik', bak: [-0.6, 0] }; gulumse(p, 0.6); p.elA = [-1.3, 1.9]; p.elAciA = derece(-20); });
  tezgah(ctx, 780, 1180, 520);
  return ayakta(ctx, t, 'anne', 360, 1560, 108, 0.3, [], (p, t) => { ANNE_TATLI(p); p.don = 0.3; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.elB = [1.6, 1.4]; p.elTipB = 'yumruk'; p.esyaB = esya; });
}
const OGUL_EL = (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.6, 0] }; };

const CEKIMLER = [
  // 1 — "Ya benim annem abi her şeyi,"
  sahne(0, 1.8, salonKam, function (ctx, t) { kanepe(ctx, t, { abi: (p, t) => { gulumse(p, 0.4); } }); }),
  // 2 — "aldığımız her şeyi değiştirdi bugüne kadar." (hediye kutusu geri gider)
  sahne(1.8, 3.6, KD(540, 1200, 960, 1.25, 0.03), function (ctx, t) {
    izoSalon(ctx, t);
    ayakta(ctx, t, 'ogul', 330, 1560, 105, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); gulumse(p, 0.6); if (t < 2.6) { p.elB = [1.6, 1.5]; p.elTipB = 'yumruk'; p.esyaB = hediyeEl; } });
    ayakta(ctx, t, 'anne', 740, 1560, 105, 0.6, [], (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0] }; if (t > 2.6) { p.elA = [-1.0, 1.7]; p.esyaA = hediyeEl; p.kas = { yuk: -0.1, kiz: 0.4 }; } else gulumse(p, 0.5); });
  }, (ctx, t) => { if (t > 2.6) rozet(ctx, 540, 1240, 'GERİ VERDİ!', '#c84a3a', yumusakGeriAt(aralik(t, 2.6, 2.9)), -5, 1.1); }),
  // 3 — "Kazak alırsın,"
  sahne(3.6, 4.6, KD(540, 1200, 960, 1.25, 0.03), function (ctx, t) {
    izoSalon(ctx, t);
    ayakta(ctx, t, 'ogul', 330, 1560, 105, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); gulumse(p, 0.7); p.elA = [-0.2, 1.7]; p.elB = [1.5, 1.6]; p.elTipA = p.elTipB = 'yumruk'; p.esyaB = kazakEl; });
    ayakta(ctx, t, 'anne', 740, 1560, 105, 0.6, [], (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0.1] }; p.kas = { yuk: 0.2, kiz: 0.3 }; });
  }),
  // 4 — "değiştirir." (mağaza kasası)
  sahne(4.6, 5.4, KD(560, 1200, 960, 1.25, 0.03), function (ctx, t) { magaza(ctx, t, kazakEl); },
    (ctx, t) => { if (t > 4.9) rozet(ctx, 540, 1240, 'DEĞİŞİM', '#2e7ab0', yumusakGeriAt(aralik(t, 4.9, 5.2)), -5, 1.1); }),
  // 5 — "Çanta alırsın,"
  sahne(5.4, 6.2, KD(540, 1200, 960, 1.25, 0.03), function (ctx, t) {
    izoSalon(ctx, t);
    ayakta(ctx, t, 'ogul', 330, 1560, 105, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); gulumse(p, 0.7); p.elB = [1.5, 1.4]; p.elTipB = 'yumruk'; p.esyaB = cantaEl; });
    ayakta(ctx, t, 'anne', 740, 1560, 105, 0.6, [], (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0.1] }; p.kas = { yuk: 0.2, kiz: 0.3 }; });
  }),
  // 6 — "değiştirir."
  sahne(6.2, 6.9, KD(560, 1200, 960, 1.25, 0.03), function (ctx, t) { magaza(ctx, t, cantaEl); },
    (ctx, t) => { if (t > 6.5) rozet(ctx, 540, 1240, 'YİNE DEĞİŞİM', '#2e7ab0', yumusakGeriAt(aralik(t, 6.5, 6.75)), -5, 1.1); }),
  // 7 — "Hiç mi tutturamadın? Hiç mi tutturamadın?" (turuncu ara kart)
  sahne(6.9, 8.66, KD(540, 960, 980, 1.7, 0.05), function (ctx, t) {
    araKartZemin(ctx, t, '#c8501e', '#e0702a');
    this.o = ayakta(ctx, t, 'ogul', 540, 1720, 110, 0.2, OGUL_K, (p, t) => { p.kas = { yuk: 0.9, kiz: 0 }; const s = Math.sin(t * 6) * 0.1; p.elA = [-1.5, 2.0 + s]; p.elB = [1.5, 2.0 - s]; });
  }, (ctx, t) => pikselYazi(ctx, t < 7.68 ? 'HİÇ Mİ?' : 'HİÇ Mİ?!', 540, 470, 110 * yumusakGeriAt(aralik(t, t < 7.68 ? 6.95 : 7.7, (t < 7.68 ? 6.95 : 7.7) + 0.25)), '#ffffff', 'center', '#6a2410')),
  // 8 — "En son ne yaptım biliyor musun? Gittim, dedim ki: anne, ben sana hiçbir şey almıyorum."
  sahne(8.66, 12.2, KD(500, 1180, 960, 1.25, 0.03), function (ctx, t) {
    izoMutfak(ctx, t);
    ayakta(ctx, t, 'anne', 690, 1480, 100, 0.6, [], (p, t) => { p.don = -0.3; const s = Math.sin(t * 5); p.elA = [-0.5 + 0.15 * s, 2.3]; p.elB = [0.5 - 0.15 * s, 2.3]; p.goz = t > 10.8 ? { tip: 'acik', bak: [-0.6, 0] } : { tip: 'yari', bak: [0, 0.6] }; gulumse(p, 0.5); });
    tezgah(ctx, 690, 1200, 560, '#d8b088'); kase(ctx, 690, 1170, 0.9);
    ayakta(ctx, t, 'ogul', 270, 1600, 110, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); if (t > 10.1) { p.elB = [1.2, 0.5]; p.elAciB = derece(-25); } });
  }),
  // 9 — "Dedim ki: al bu parayı."
  sahne(12.2, 13.55, KD(500, 1150, 960, 1.45, 0.03), function (ctx, t) {
    izoMutfak(ctx, t);
    const al = t > 12.9;
    ayakta(ctx, t, 'anne', 690, 1480, 100, 0.6, [], (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0] }; gulumse(p, al ? 0.9 : 0.5); p.elA = al ? [-1.2, 1.3] : [-0.5, 2.3]; p.elB = [0.5, 2.3]; if (al) { p.elTipA = 'yumruk'; p.esyaA = paraEl; } });
    tezgah(ctx, 690, 1200, 560, '#d8b088'); kase(ctx, 690, 1170, 0.9);
    ayakta(ctx, t, 'ogul', 300, 1600, 110, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); gulumse(p, 0.5); p.elB = al ? [0.9, 2.9] : [1.6, 1.4]; if (!al) { p.elTipB = 'yumruk'; p.esyaB = paraEl; } });
  }),
  // 10 — "Geldim, dedim ki: ne aldın?"
  sahne(13.55, 14.6, KD(540, 1200, 960, 1.25, 0.03), function (ctx, t) {
    izoKapi(ctx, t);
    ayakta(ctx, t, 'anne', kar(860, 720, gecis(t, 13.6, 14.2)), 1560, 105, 0.6, [], (p, t) => { if (t < 14.2) yuru(p, t, 1.6, 1); p.don = -0.3; gulumse(p, 0.8); p.elA = [-0.9, 2.6]; p.elTipA = 'yumruk'; p.esyaA = cantaEl; });
    this.o = ayakta(ctx, t, 'ogul', 300, 1580, 105, 0.2, OGUL_K, (p, t) => { OGUL_EL(p, t); p.elB = [1.3, 1.6]; p.elAciB = derece(-40); });
  }, (ctx, t) => { if (t > 14.1) pikselYazi(ctx, '?', 440, 330, 140, '#ffd84a', 'center', '#2a2440'); }),
  // 11 — "Dedi ki: ben onu dolar yaptım." (anne: balon, ağzı kapalı)
  sahne(14.6, 15.72, yakin(560, 1560, 105, 2.2, 820), function (ctx, t) {
    izoKapi(ctx, t);
    this.a = ayakta(ctx, t, 'anne', 560, 1560, 105, 0.6, [], (p, t) => { gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [1.0, 1.4]; p.elTipB = 'yumruk'; p.esyaB = dolarEl; });
  }, function (ctx, t) { balon(ctx, this.k, kafaDunya(this.a, 0, -1.1), -40, -300, yumusakGeriAt(aralik(t, 14.7, 15.0)), yazBalon(['BEN ONU', 'DOLAR YAPTIM!'], 58), 560, 220); }),
  // 12 — "Onu da değiştirmiş."
  sahne(15.72, 17.45, salonKam, function (ctx, t) { kanepe(ctx, t, { ogul: (p, t) => { p.goz = { tip: 'yari', bak: [0.5, 0] }; p.kas = { yuk: -0.1, kiz: 0.2 }; }, abi: (p, t) => { if (t > 16.4) sasir(p); } }); }),
  // 13 — "Ya onun da cinsini değiştirmiş." (pembe ara kart: TL banknot dönüp dolara dönüşür)
  sahne(17.45, 19.7, SABIT, function (ctx, t) {
    araKartZemin(ctx, t, '#a83a6a', '#c04a80');
    const u = aralik(t, 17.9, 18.7), sx = Math.cos(u * Math.PI * 3);
    ctx.save(); ctx.translate(540, 960 + 20 * Math.sin(t * 3)); ctx.scale(Math.abs(sx) * 0.96 + 0.04, 1);
    if (u < 0.5) banknot(ctx, 0, 0, 2.2, '#e8a0c0', '200', '₺', -0.12); else banknot(ctx, 0, 0, 2.2, '#9ac89a', '100', '$', -0.12);
    ctx.restore();
  }, (ctx, t) => { pikselYazi(ctx, t < 18.3 ? '200 TL' : '100 DOLAR', 540, 1260, 80, '#ffffff', 'center', '#5a1a3a'); if (t > 18.6) pikselYazi(ctx, 'CİNSİ DEĞİŞTİ!', 540, 560, 96 * yumusakGeriAt(aralik(t, 18.6, 18.9)), '#ffffff', 'center', '#5a1a3a'); }),
  // 14 — "Lan bari para birimini değiştirme ya!"
  sahne(19.7, 22.3, KD(540, 1080, 960, 1.45, 0.03), function (ctx, t) { kanepe(ctx, t, { ogul: (p, t) => { p.kas = { yuk: 0.8, kiz: 0 }; const s = Math.sin(t * 5) * 0.15; p.elA = [-1.5, 1.5 + s]; p.elB = [1.5, 1.5 - s]; p.elAciA = derece(-60); p.elAciB = derece(60); p.goz = { tip: 'acik', bak: [0.3, 0] }; }, abi: (p, t) => { if (t > 20.4) { p.goz = { tip: 'mutlu', bak: [0, 0] }; p.agiz = { acik: 0.5 + 0.2 * Math.sin(t * 14), gulum: 1 }; p.elA = [-0.4, 2.2]; } } }); },
    (ctx, t) => { if (t > 20.3) pikselYazi(ctx, 'PARA BİRİMİ!', 540, 330, 100 * yumusakGeriAt(aralik(t, 20.3, 20.6)), '#ffd84a', 'center', '#2a2440'); }),
];
