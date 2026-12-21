// BENİM BABAM (SAKLAMBAÇ) — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// BENİM BABAM — berber dükkânı. Sabri bekleme koltuğunda babasını anlatır, berber tıraş ederken dinler.
// Ağızlar: Sabri ve berber yalnız kendi sözlerinde; anıdaki babanın ağzı yalnız kendi sözlerinde ("kalk yemek yap", "ortalığı süpür").
const SABRI_K = [[0, 3.24], [3.64, 6.42], [8.96, 10.44], [11.0, 12.88], [14.06, 17.4], [19.94, 21.36], [23.76, 28.72], [31.06, 34.12], [43.2, 48.24], [50.94, 52.2], [53.9, 59.86], [61.08, 63.22]];
const BERBER_K = [[6.9, 8.76], [17.44, 19.84], [21.52, 23.62], [34.32, 43.02], [48.34, 50.94]];
const BABA_K = [[24.78, 25.34], [25.56, 26.6], [27.88, 28.72]];
function HUD(ctx, t) {
  gosterge(ctx, 40, 130, 460, 'ŞEFKAT', 0.02, '#ff7aa8', '%0');
  const s = 0.1 + 0.3 * aralik(t, 51, 51.6) + 0.3 * aralik(t, 57, 57.6) + 0.3 * aralik(t, 59.5, 60.2);
  gosterge(ctx, 540, 130, 500, 'ŞAŞKINLIK', s, '#ffd84a', Math.round(s * 100) + '');
}
const ayakta = (ctx, t, ad, x, zemin, R, faz, S, ayar) => kisiCiz(ctx, t, ad, x, zemin, R, faz, S, { ayar });
const KOL = { x: 240, y: 1330, R: 92 }, BK = { x: 900, y: 1380, R: 98 }, BB = { x: 520, z: 1600, R: 100 };
// dükkân: koltukta tıraş olan, yanında berber, sağda bekleyen Sabri
function dukkan(ctx, t, o = {}) {
  izoBerber(ctx, t);
  beklemeArka(ctx, BK.x, BK.y);
  const P = {};
  P.sabri = kisiCiz(ctx, t, 'sabri', BK.x, 0, BK.R, 0.3, SABRI_K, { otur: BK.y, ayar: (p, t) => { p.don = -0.25; p.goz = { tip: 'yari', bak: [-0.4, 0] }; p.elA = [-0.8, 2.8]; p.elB = [0.8, 2.8];
    if (konusuyor(t, SABRI_K)) { const s = Math.sin(t * 3.5); p.elA = [-1.1, 1.9 + 0.15 * s]; p.elAciA = derece(-30); } if (o.sabri) o.sabri(p, t); } });
  beklemeOn(ctx, BK.x, BK.y);
  berberKoltuk(ctx, KOL.x, KOL.y);
  P.tir = kisiCiz(ctx, t, 'tirasli', KOL.x, 0, KOL.R, 0.9, [], { otur: KOL.y, ayar: (p, t) => { p.goz = { tip: 'kapali', bak: [0, 0] }; p.basEgim = -0.12; p.elA = [-0.8, 2.8]; p.elB = [0.8, 2.8]; if (o.tir) o.tir(p, t); } });
  onluk(ctx, KOL.x, KOL.y - 3.3 * KOL.R + 10, 520, 3.3 * KOL.R + 150);
  berberKoltukOn(ctx, KOL.x, KOL.y + 70);
  P.berber = ayakta(ctx, t, 'berber', BB.x, BB.z, BB.R, 0.6, BERBER_K, (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.5, 0.3] }; gulumse(p, 0.4);
    const s = Math.sin(t * 6); p.elA = [-1.55, 1.0 + 0.12 * s]; p.elTipA = 'yumruk'; p.esyaA = usturaEl; p.elB = [-0.6, 1.4]; p.elAciB = derece(-40);
    if (konusuyor(t, BERBER_K)) { p.goz = { tip: 'acik', bak: [0.5, 0] }; p.don = 0.0; } if (o.berber) o.berber(p, t); });
  return P;
}
const KAM_GENIS = KD(580, 1180, 960, 1.25, 0.03);
const KAM_SABRI = KD(900, 1060, 1000, 2.0, 0.04);
const KAM_BERBER = KD(390, 1000, 1000, 1.6, 0.04);
function kopukCiz(ctx, k, P) { kopuk(ctx, P.tir, k); }
// anı: eski ev
const ANI_KAM = KD(540, 1240, 960, 1.2, 0.03);
const babaAyakta = (ctx, t, x, ayar) => ayakta(ctx, t, 'baba', x, 1600, 106, 0.5, BABA_K, (p, t) => { p.kas = { yuk: -0.2, kiz: 0.8 }; p.agiz = Object.assign({}, p.agiz, { gulum: -0.2 }); if (ayar) ayar(p, t); });
const cocuk = (ctx, t, ad, x, ayar, z = 1600) => ayakta(ctx, t, ad, x, z, 100, ad === 'kucuk' ? 0.2 : 1.3, [], (p, t) => { if (ayar) ayar(p, t); });

const CEKIMLER = [
  // 1 — "Benim babam, benim başımı bir kez olsun okşamamıştır, öyle bir babaydı."
  sahne(0, 3.4, KAM_GENIS, function (ctx, t) { this.P = dukkan(ctx, t); }, function (ctx, t) { kopukCiz(ctx, this.k, this.P); }),
  // 2 — "Sevgisini asla göstermezdi. Hiç gizlerdi yani." (anı: sert baba, küçük Sabri)
  sahne(3.4, 6.6, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t);
    babaAyakta(ctx, t, 680, (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0.4] }; p.elA = [-0.5, 1.9]; p.elB = [0.5, 1.9]; p.elAciA = derece(-80); p.elAciB = derece(80); });
    cocuk(ctx, t, 'kucuk', 360, (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.6, -0.5] }; p.kas = { yuk: 0.8, kiz: 0 }; p.elB = [0.9, 1.6]; p.elAciB = derece(-50); });
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 4.2) rozet(ctx, 540, 1240, 'OKŞAMA: 0', '#7a5ac8', yumusakGeriAt(aralik(t, 4.2, 4.5)), -4, 1.1); }),
  // 3 — berber: "Ama yani bakışlarından anlardın değil mi?"
  sahne(6.6, 8.9, KAM_BERBER, function (ctx, t) { this.P = dukkan(ctx, t); }, function (ctx, t) { kopukCiz(ctx, this.k, this.P); }),
  // 4 — "Yok, bakışlarından da anlamazdım."
  sahne(8.9, 10.9, KAM_SABRI, function (ctx, t) { this.P = dukkan(ctx, t, { sabri: (p, t) => { p.goz = { tip: 'acik', bak: [-0.3, 0] }; p.kas = { yuk: 0.1, kiz: 0.3 }; } }); }),
  // 5 — "İyice gizlerdi, kimse hiçbir şey anlamazdı." (anı: baba gazetenin arkasında)
  sahne(10.9, 13.9, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t);
    babaAyakta(ctx, t, 640, (p, t) => { p.don = 0; p.elA = [-0.6, 0.6]; p.elB = [0.6, 0.6]; p.elTipA = p.elTipB = 'yumruk'; });
    gazete(ctx, 640, 1600 - 6.3 * 106, 1.25);
    cocuk(ctx, t, 'kucuk', 330, (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.6, -0.3] }; p.kas = { yuk: 0.6, kiz: 0 }; p.basEgim = 0.12; });
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 11.6) rozet(ctx, 540, 1240, 'SEVGİ: GİZLİ', '#2e7ab0', yumusakGeriAt(aralik(t, 11.6, 11.9)), -4, 1.1); }),
  // 6 — "Benim babam çok fedakâr bir adamdı. Bizim için neler yapardı."
  sahne(13.9, 17.42, KAM_GENIS, function (ctx, t) { this.P = dukkan(ctx, t, { sabri: (p, t) => { p.goz = { tip: 'yari', bak: [0, -0.3] }; gulumse(p, 0.5); } }); },
    function (ctx, t) { kopukCiz(ctx, this.k, this.P); if (t > 15.0) rozet(ctx, 820, 640, 'FEDAKÂR', '#d88a2a', yumusakGeriAt(aralik(t, 15.0, 15.3)), 5, 1.0); }),
  // 7 — berber: "Ne yapardı yani sizin için mesela? Ben merak ettim de."
  sahne(17.42, 19.9, KAM_BERBER, function (ctx, t) { this.P = dukkan(ctx, t, { berber: (p, t) => { p.kas = { yuk: 0.7, kiz: 0 }; } }); }, function (ctx, t) { kopukCiz(ctx, this.k, this.P); }),
  // 8 — "Evin bütün işlerini yapardı."
  sahne(19.9, 21.5, KAM_SABRI, function (ctx, t) { this.P = dukkan(ctx, t, { sabri: (p, t) => { gulumse(p, 0.6); p.goz = { tip: 'acik', bak: [-0.3, 0] }; } }); }),
  // 9 — berber: "Ya eskiler öyle, yufka yüreklidir biliyor musun?"
  sahne(21.5, 23.7, KAM_BERBER, function (ctx, t) { this.P = dukkan(ctx, t, { berber: (p, t) => { gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0.4, 0] }; p.elB = [-0.1, 1.5]; p.elAciB = derece(-70); } }); },
    function (ctx, t) { kopukCiz(ctx, this.k, this.P); kalp(ctx, 760, 520 - 20 * Math.sin(t * 4), 90, belir(t, 22.0)); if (t > 22.4) rozet(ctx, 540, 380, 'YUFKA YÜREK', '#e0508a', yumusakGeriAt(aralik(t, 22.4, 22.7)), -4, 1.1); }),
  // 10 — "Tabii canım, anama derdi: kalk yemek yap! Yemek yap, karnımız aç, derdi."
  sahne(23.7, 26.88, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t); SAHNE_T = t;
    izoKutu(ctx, EX, EY, 760, 40, 0, 280, 160, 230, '#e8dcc4', '#c8b498', '#b8a488');
    { const [x, y] = izo(EX, EY, 900, 120, 230); tencere(ctx, x, y, 0.8, t); }
    ayakta(ctx, t, 'ana', 760, 1560, 100, 1.1, [], (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.5, 0] }; p.agiz = { acik: 0, gulum: 0.1 }; const s = Math.sin(t * 6); p.elB = [1.1, 1.8 + 0.15 * s]; p.elA = [-0.6, 2.4]; });
    kisiCiz(ctx, t, 'baba', 340, 0, 104, 0.5, BABA_K, { otur: 1480, ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.kas = { yuk: -0.2, kiz: 0.8 }; p.elA = [-0.8, 2.8]; p.elB = [1.5, 1.2]; p.elTipB = 'isaret'; p.elAciB = derece(-20); } });
    { ctx.beginPath(); ctx.roundRect(140, 1460, 420, 90, 30); boya(ctx, '#a83a3a', KONTUR, 6); }
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 24.8) pikselYazi(ctx, 'KALK YEMEK YAP!', 540, 380, 84 * yumusakGeriAt(aralik(t, 24.8, 25.1)), '#ffd84a', 'center', '#2a2440'); }),
  // 11 — "Bize derdi: kalk, ortalığı süpür lan!" (çocuklar süpürür)
  sahne(26.88, 31.0, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t); SAHNE_T = t;
    kisiCiz(ctx, t, 'baba', 880, 0, 104, 0.5, BABA_K, { otur: 1460, ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0.2] }; p.kas = { yuk: -0.2, kiz: 0.8 }; p.elB = [0.8, 2.8]; p.elA = [-1.5, 1.2]; p.elTipA = 'isaret'; p.elAciA = derece(20); } });
    { ctx.beginPath(); ctx.roundRect(680, 1440, 420, 90, 30); boya(ctx, '#a83a3a', KONTUR, 6); }
    const sp = (p, t) => { p.goz = { tip: 'acik', bak: [0, 0.6] }; p.kas = { yuk: 0.5, kiz: 0.2 }; p.elA = [-0.2, 1.8]; p.elB = [0.3, 2.3]; p.elTipA = p.elTipB = 'yumruk'; p.esyaA = supurgeEl; };
    cocuk(ctx, t, 'kucuk', 260 + 30 * Math.sin(t * 2), sp, 1660); cocuk(ctx, t, 'kardes', 520 - 30 * Math.sin(t * 2), sp, 1700);
    toz(ctx, 300, 1640, t); toz(ctx, 560, 1680, t + 0.4);
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 27.9) pikselYazi(ctx, 'ORTALIĞI SÜPÜR!', 540, 380, 84 * yumusakGeriAt(aralik(t, 27.9, 28.2)), '#ffd84a', 'center', '#2a2440'); }),
  // 12 — "Derdi, ortalık tertemiz olurdu. Nur içinde yatsın, düzen sahibiydi."
  sahne(31.0, 34.3, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t);
    babaAyakta(ctx, t, 600, (p, t) => { p.goz = { tip: 'yari', bak: [0, 0] }; p.kas = { yuk: 0.1, kiz: 0.3 }; gulumse(p, 0.5); p.elA = [-0.5, 1.9]; p.elB = [0.5, 1.9]; p.elAciA = derece(-80); p.elAciB = derece(80); p.agiz = { acik: 0, gulum: 0.5 }; });
    cocuk(ctx, t, 'kucuk', 300, (p, t) => { p.goz = { tip: 'yari', bak: [0, 0.4] }; p.kas = { yuk: 0.6, kiz: 0 }; p.elA = [-0.95, 3.2]; p.elB = [0.95, 3.2]; }, 1660);
    cocuk(ctx, t, 'kardes', 800, (p, t) => { p.goz = { tip: 'yari', bak: [0, 0.4] }; p.kas = { yuk: 0.6, kiz: 0 }; p.elA = [-0.95, 3.2]; p.elB = [0.95, 3.2]; }, 1660);
    aniCerceve(ctx);
  }, (ctx, t) => { for (let k = 0; k < 5; k++) isilti(ctx, 180 + k * 180, 1250 + 120 * Math.sin(k * 2.3), 40 + 15 * Math.sin(t * 6 + k), belir(t, 31.2)); if (t > 31.6) rozet(ctx, 540, 1240, 'TERTEMİZ', '#2e8a4a', yumusakGeriAt(aralik(t, 31.6, 31.9)), -4, 1.1); }),
  // 13 — berber: "Benim babam da kızardı zaman zaman bana. Sonra dayanamazdı."
  sahne(34.3, 38.1, KAM_BERBER, function (ctx, t) { this.P = dukkan(ctx, t, { berber: (p, t) => { p.goz = { tip: 'yari', bak: [0.4, 0] }; gulumse(p, 0.6); } }); }, function (ctx, t) { kopukCiz(ctx, this.k, this.P); }),
  // 14 — berber: "Sonra hemen bizimle oyunlar oynardı, şakalar filan yapardı. Gönlümüzü alırdı."
  sahne(38.1, 43.1, KAM_GENIS, function (ctx, t) { this.P = dukkan(ctx, t, { berber: (p, t) => { gulumse(p, 0.9); p.goz = { tip: 'mutlu', bak: [0, 0] }; const s = Math.sin(t * 5); p.elB = [0.9, 0.9 + 0.2 * s]; p.elAciB = derece(-40); } }); },
    function (ctx, t) { kopukCiz(ctx, this.k, this.P); const [x, y] = ekrana(this.k, kafaDunya(this.P.berber, 0.6, -1.3)); dusunceBulutu(ctx, x - 210, y - 140, 380, 270, [x - 40, y - 20], yumusakGeriAt(aralik(t, 38.4, 38.8)), c => { kalp(c, -80, 0, 110, 1); kalp(c, 70, -20, 80, 1, 12); }); if (t > 40.0) rozet(ctx, 760, 1180, 'OYUN + ŞAKA', '#d88a2a', yumusakGeriAt(aralik(t, 40.0, 40.3)), 4, 1.0); }),
  // 15 — "He, benim babam da öyleydi. Bizi böyle çok azarladığı zaman, gönlümüz olsun diye"
  sahne(43.1, 47.3, KAM_SABRI, function (ctx, t) { this.P = dukkan(ctx, t, { sabri: (p, t) => { gulumse(p, 0.7); p.goz = { tip: 'acik', bak: [-0.3, 0] }; } }); }),
  // 16 — "…bizimle saklambaç oynardı." (ara kart)
  sahne(47.3, 48.3, SABIT, function (ctx, t) { araKartZemin(ctx, t); kalp(ctx, 540, 1040, 160, yumusakGeriAt(aralik(t, 47.4, 47.7))); }, (ctx, t) => pikselYazi(ctx, 'SAKLAMBAÇ', 540, 700, 120 * yumusakGeriAt(aralik(t, 47.35, 47.6)), '#ffffff', 'center', '#2a1450')),
  // 17 — berber: "Hah, bak gördün mü? Saklambaç oynuyormuş çocuklar."
  sahne(48.3, 50.94, KAM_BERBER, function (ctx, t) { this.P = dukkan(ctx, t, { berber: (p, t) => { gulumse(p, 1); p.goz = { tip: 'mutlu', bak: [0, 0] }; p.elB = [0.9, 1.0]; p.elTipB = 'isaret'; p.elAciB = derece(-30); } }); }, function (ctx, t) { kopukCiz(ctx, this.k, this.P); }),
  // 18 — "He, bizi kilitlerdi bir odaya."
  sahne(50.94, 53.8, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t);
    kapiOn(ctx, 380, 1640, t > 52.0);
    babaAyakta(ctx, t, 720, (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.6, 0.2] }; gulumse(p, 0.4); p.agiz = { acik: 0, gulum: 0.4 }; p.elA = [-1.6, 1.8]; p.elTipA = 'yumruk'; p.esyaA = anahtarEl; });
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 52.0) { sfxYazi(ctx, 'KLİK!', 380, 900, 90, -0.1, yumusakGeriAt(aralik(t, 52.0, 52.3)), '#ffd84a'); } }),
  // 19 — "Yalandan da bizi bulmazdı böyle. Oyun olsun yani, bizi bulmasın diye." (baba dışarıda çay içer)
  sahne(53.8, 56.9, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t);
    kapiOn(ctx, 260, 1640, 1);
    kisiCiz(ctx, t, 'baba', 760, 0, 104, 0.5, [], { otur: 1460, ayar: (p, t) => { p.don = 0; p.goz = { tip: 'yari', bak: [0, 0.4] }; gulumse(p, 0.6); p.agiz = { acik: 0, gulum: 0.6 }; p.elA = [-0.6, 0.6]; p.elB = [0.6, 0.6]; p.elTipA = p.elTipB = 'yumruk'; } });
    { ctx.beginPath(); ctx.roundRect(560, 1440, 420, 90, 30); boya(ctx, '#a83a3a', KONTUR, 6); }
    gazete(ctx, 760, 1460 - 3.3 * 104 + 30, 1.2);
    cayBardak(ctx, 1000, 1560, 1.2);
    aniCerceve(ctx);
  }, (ctx, t) => { if (t > 54.6) rozet(ctx, 300, 760, 'BURADAYIZ!', '#c84a3a', yumusakGeriAt(aralik(t, 54.6, 54.9)), -6, 0.95); if (t > 55.6) pikselYazi(ctx, 'BULAMADIM...', 760, 520, 70, '#ffd84a', 'center', '#2a2440'); }),
  // 20 — "Biz bazen iki gün, üç gün orada aç susuz kalırdık." (karanlık oda, takvim)
  sahne(56.9, 60.9, ANI_KAM, function (ctx, t) {
    izoEskiEv(ctx, t, 0.55);
    const sp = (p, t) => { p.goz = { tip: 'yari', bak: [0, 0.5] }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.6 }; p.elA = [-0.5, 2.2]; p.elB = [0.5, 2.2]; };
    kisiCiz(ctx, t, 'kucuk', 420, 0, 100, 0.2, [], { otur: 1600, ayar: sp }); kisiCiz(ctx, t, 'kardes', 680, 0, 100, 1.3, [], { otur: 1600, ayar: sp });
    aniCerceve(ctx);
  }, (ctx, t) => { { const o = yumusakGeriAt(aralik(t, 57.0, 57.3)); takvim(ctx, 540, 620, 0.9 * o, '', 0); if (o > 0.5) pikselYazi(ctx, t < 58.2 ? '1' : t < 58.6 ? '2' : '3', 540, 650, 120, '#2a2440', 'center', '#ffffff'); } if (t > 58.6) rozet(ctx, 540, 1240, '3 GÜN!', '#c84a3a', yumusakGeriAt(aralik(t, 58.6, 58.9)), -4, 1.1); if (t > 59.2) sfxYazi(ctx, 'GURUL...', 760, 1150, 70, 0.1, 1, '#ffd84a'); }),
  // 21 — "Çok oyunbaz adamdı ya, nur içinde yatsın ya." (berber donakalır)
  sahne(60.9, 64.0, KD(600, 1150, 980, 1.3, 0.03), function (ctx, t) { this.P = dukkan(ctx, t, { sabri: (p, t) => { gulumse(p, 0.8); p.goz = { tip: 'yari', bak: [0, -0.3] }; }, berber: (p, t) => { sasir(p); p.don = 0.1; p.goz = { tip: 'acik', bak: [0.6, 0] }; p.elA = [-1.2, 0.3]; } }); },
    function (ctx, t) { kopukCiz(ctx, this.k, this.P); terle(ctx, this.k, this.P.berber, t, 61.2); if (t > 61.5) pikselYazi(ctx, '?!', 560, 380, 140, '#ffd84a', 'center', '#2a2440'); }),
];
