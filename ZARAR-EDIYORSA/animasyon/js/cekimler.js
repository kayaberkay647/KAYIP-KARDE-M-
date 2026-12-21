// ZARAR EDİYORSA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ZARAR EDİYORSA — anlatıcı ekranda yok (ses dış ses). Hocanın sözlerinde hocanın, Laz'ın sözünde Laz'ın ağzı oynar.
// Üstte KASA ve CEMAAT göstergeleri.
const HOCA_K = [[1.98, 12.74], [12.88, 13.62]];
const LAZ_K = [[16.38, 18.36]];
function HUD(ctx, t) {
  const dolu = 0.7 * aralik(t, 3.3, 5.2) * (1 - aralik(t, 6.0, 7.3)), acik = t > 11.7;
  gosterge(ctx, 40, 130, 500, 'KASA', acik ? 0.3 : dolu, acik ? '#e04a4a' : '#5ae05a', acik ? '-200 TL' : Math.round(dolu / 0.7 * 500) + ' TL');
  const c = 1 - 0.8 * aralik(t, 7.9, 8.8);
  gosterge(ctx, 580, 130, 460, 'CEMAAT', c, '#5ab0ff', c > 0.9 ? 'TAM' : 'AZ');
}
// yere oturmuş kişi (bağdaş): kalçadan aşağısı kırpılır, önüne diz çizilir. kalk 0→1 ayağa kalkış
function oturmus(ctx, t, ad, x, y, R, faz, S, ayar, kalk = 0) {
  const K = KARAKTER[ad], zemin = y + 2.59 * R * (1 - kalk);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 4 * R, y - 12 * R, 8 * R, 12 * R + 0.1 * R + 2.6 * R * kalk); ctx.clip();
  const p = kisiCiz(ctx, t, ad, x, zemin, R, faz, S, { ayar: (p, t) => { p.elA = [-0.7, 2.9]; p.elB = [0.7, 2.9]; if (ayar) ayar(p, t); } });
  ctx.restore();
  if (kalk < 0.6) { ctx.save(); ctx.globalAlpha *= 1 - kalk / 0.6; ctx.beginPath(); ctx.ellipse(x, y + 0.05 * R, 1.35 * R, 0.42 * R, 0, 0, Math.PI * 2); boya(ctx, K.alt, KONTUR, LW); ctx.restore(); }
  return p;
}
const HP = izo(CX, CY, 200, 600, 0);
const hocaCiz = (ctx, t, ayar) => kisiCiz(ctx, t, 'hoca', HP[0], HP[1], 100, 0.4, HOCA_K, { ayar: (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.5, 0.1] }; if (ayar) ayar(p, t); } });
const KAM_HOCA = yakin(HP[0], HP[1], 100, 2.3, 760);
const CEM = [['dede1', 620, 420, 0.1], ['dede2', 900, 520, 0.9], ['laz', 760, 760, 1.6]];
function cemaat(ctx, t, o = {}) {
  const P = {};
  for (const [ad, X, Y, f] of CEM) { const [x, y] = izo(CX, CY, X, Y, 0);
    P[ad] = oturmus(ctx, t, ad, x, y, 84, f, ad === 'laz' ? LAZ_K : [], (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, -0.1] }; if (o[ad]) o[ad](p, t); }, ad === 'laz' && o.kalk ? o.kalk(t) : 0); }
  return P;
}
const LP = izo(CX, CY, 760, 760, 0);

const CEKIMLER = [
  // 1 — "Karadeniz'de bir camide hoca vaaz ediyor."
  sahne(0, 1.95, u => ({ hx: 540, hy: kar(900, 1000, u), sx: 540, sy: 960, z: 1.05 }), function (ctx, t) { izoKaradeniz(ctx, t); },
    (ctx, t) => pikselYazi(ctx, 'KARADENİZ', 540, 400, 110 * yumusakGeriAt(aralik(t, 0.1, 0.4)), '#ffd84a', 'center', '#14401a')),
  // 2 — "Ey cemaat, işte para topladık, beş yüz lira topladık…"
  sahne(1.95, 5.9, KAM_HOCA, function (ctx, t) { izoCami(ctx, t); this.h = hocaCiz(ctx, t, (p, t) => { kolProgrami(p, t, [[2.0, 3.9, [-1.2, 1.4], [1.0, 2.9], -50, 0, 'acik', 'acik'], [3.9, 5.9, [-1.3, 0.6], [1.3, 0.6], -60, 60, 'acik', 'acik']]); }); },
    (ctx, t) => { if (t > 4.0) rozet(ctx, 800, 560, '500 TL', '#2e7a3a', yumusakGeriAt(aralik(t, 4.0, 4.3)), -4, 1.2); }),
  // 3 — "…caminin masrafları, şuraya falan." (ara kart)
  sahne(5.9, 7.45, SABIT, function (ctx, t) { araKartZemin(ctx, t); ampul(ctx, 300, 900, 150, yumusakGeriAt(aralik(t, 5.95, 6.25))); damla(ctx, 540, 960, 110 * yumusakGeriAt(aralik(t, 6.15, 6.45)), '#6ab8f0', 1); takvim(ctx, 790, 920, 0.9 * yumusakGeriAt(aralik(t, 6.35, 6.65)), 'TL', 0.06); },
    (ctx, t) => pikselYazi(ctx, 'MASRAFLAR', 540, 560, 110, '#ffffff', 'center', '#2a1450')),
  // 4 — "Şimdi herkes gurbete gitti, camide para topladık ama açık çıkıyor."
  sahne(7.45, 11.72, KD(600, 800, 1000, 0.82, 0.04), function (ctx, t) {
    izoCami(ctx, t); hocaCiz(ctx, t, (p, t) => { p.elA = [-1.1, 1.6]; p.elAciA = derece(-40); });
    const gid = aralik(t, 7.9, 8.8);
    for (let k = 0; k < 5; k++) { const [x, y] = izo(CX, CY, 560 + (k % 3) * 220, 900 + Math.floor(k / 3) * 220 + 400 * gid, 0); ctx.save(); ctx.globalAlpha = 1 - gid; oturmus(ctx, t, k % 2 ? 'dede2' : 'dede1', x, y, 70, k, [], (p, t) => { p.don = -0.3; }); ctx.restore(); }
    cemaat(ctx, t);
  }, (ctx, t) => { if (t > 8.2) pikselYazi(ctx, 'HERKES GURBETTE!', 600, 330, 80, '#ffd84a', 'center', '#2a2440'); }),
  // 5 — "İki yüz açığımız var. Ne olacak?"
  sahne(11.72, 14.6, KAM_HOCA, function (ctx, t) { izoCami(ctx, t); this.h = hocaCiz(ctx, t, (p, t) => { p.kas = { yuk: 0.9, kiz: 0.4 }; p.elA = [-1.3, 0.4]; p.elB = [1.3, 0.4]; p.elAciA = derece(-70); p.elAciB = derece(70); }); },
    function (ctx, t) { rozet(ctx, 790, 560, 'AÇIK: 200 TL', '#b83a3a', yumusakGeriAt(aralik(t, 11.8, 12.1)), -4, 1.2); if (t > 12.9) terle(ctx, this.k, this.h, t, 12.9); }),
  // 6 — "Bizim Laz'ın bir tanesi kalktı."
  sahne(14.6, 16.3, KD(780, 760, 1000, 1.25, 0.04), function (ctx, t) { izoCami(ctx, t); cemaat(ctx, t, { kalk: t => gecis(t, 15.4, 16.2), laz: (p, t) => { p.goz = { tip: 'acik', bak: [-0.3, -0.3] }; gulumse(p, 0.6); } }); },
    (ctx, t) => { if (t > 15.6) pikselYazi(ctx, '!', 760, 420, 130, '#ffd84a', 'center', '#2a2440'); }),
  // 7 — "'Hocam' dedi, 'zarar ediyorsa kapatalım camiyi!'"
  sahne(16.3, 18.5, yakin(LP[0], LP[1], 84, 2.3, 760), function (ctx, t) { izoCami(ctx, t); cemaat(ctx, t, { kalk: () => 1, laz: (p, t) => { p.goz = { tip: 'acik', bak: [-0.5, 0] }; gulumse(p, 0.7); p.elB = [1.3, 0.8]; p.elAciB = derece(-40); if (t > 17.4) { p.elA = [-1.3, 0.8]; p.elAciA = derece(40); } } }); },
    (ctx, t) => { if (t > 17.5) pikselYazi(ctx, 'KAPATALIM!', 540, 400, 100 * yumusakGeriAt(aralik(t, 17.5, 17.8)), '#ff5a4a', 'center', '#2a2440'); }),
  // 8 — hoca donakalır
  sahne(18.5, 20.5, KAM_HOCA, function (ctx, t) { izoCami(ctx, t); this.h = hocaCiz(ctx, t, (p, t) => { sasir(p); p.elA = [-0.95, 3.1]; p.elB = [0.95, 3.1]; }); },
    function (ctx, t) { terle(ctx, this.k, this.h, t, 18.6); pikselYazi(ctx, '?!', 760, 520, 140, '#ffd84a', 'center', '#2a2440'); }),
];
