// KURS KAÇ PARA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
const PF = '"Pixelify Sans", monospace';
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
// KURS KAÇ PARA — anlatıcı sahnede anlatır (ağzı hep oynar). Hikâyede her erkek karakterin ağzı yalnız kendi alıntı sözünde oynar
// (anlatıcı seslendiriyor). Üstte ÖFKE ve AYAKTA (karşı taraf) göstergeleri. Kavga çizgi film tarzında: devrilen, yıldız gören, sendeleyen adamlar.
const NAR_S = [[0, 3.8], [3.94, 5.56], [5.66, 6.76], [6.92, 9.5], [10.32, 12.68], [13.6, 16.38], [17.1, 19.4], [19.58, 22.78], [23.14, 27.6], [27.82, 32.36], [32.72, 35.2], [35.78, 38.36], [39.24, 42.86], [43.14, 46.02], [47.28, 48.88], [49.16, 56.52], [56.72, 62.62], [62.84, 64.2], [64.48, 70.24], [70.38, 77.32], [77.44, 84.74]];
const BEN_K = [[8.06, 9.5], [15.52, 16.38], [19.58, 22.78], [27.82, 32.36], [41.56, 42.86], [44.6, 46.02], [47.28, 48.88]];
const SOF_K = [[13.6, 15.0]];
const CEN_K = [[35.78, 36.46], [39.24, 41.26], [43.14, 44.0], [50.42, 53.22]];
const ADAM_K = [[55.82, 56.2]];
const SOR_K = [[82.96, 84.74]];
const yakin = (x, zemin, R, z = 2.3, ky = 700, zoom = 0.05) => KD(x, zemin - 5.89 * R - 1.3 * R, ky, z, zoom);
const SABIT = u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 });
function HUD(ctx, t) {
  const o = sinirla(0.3 + 0.4 * aralik(t, 2.0, 3.6) + 0.3 * aralik(t, 6.9, 8.4) - 0.6 * aralik(t, 17.1, 18.0) + 0.6 * aralik(t, 32.7, 33.6));
  gosterge(ctx, 40, 130, 500, 'ÖFKE', o, o > 0.95 ? '#ff5a4a' : o > 0.5 ? '#e0b04a' : '#5ae05a', o > 0.95 ? 'MAX' : o > 0.5 ? 'GERGİN' : 'SAKİN');
  const n = t < 17.1 ? 1 : Math.round(30 * (1 - aralik(t, 58.9, 64.2)));
  gosterge(ctx, 580, 130, 460, 'AYAKTA', n / 30, '#ff8a4a', t > 70 ? 'KAÇIYOR' : String(n));
}
function kisiCiz(ctx, t, ad, x, zemin, R, faz, S, o = {}) {
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  p.elA = [-0.95, 3.2]; p.elB = [0.95, 3.2]; p.elTipA = p.elTipB = 'acik';
  if (konusuyor(t, S)) yuzHareket(p, t, 1.1);
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
const kizgin = p => { p.kas = { yuk: -0.2, kiz: 0.9 }; p.agiz = Object.assign({}, p.agiz, { gulum: Math.min(p.agiz.gulum || 0, -0.3) }); };

// ---------------------------------------------------------------- sahne (stand-up)
const SB = izo(540, 360, 680, 680, 0);
function sahneAnlatici(ctx, t, ayar) { izoSahne(ctx, t); return kisiCiz(ctx, t, 'ben', SB[0], SB[1], 112, 0.4, NAR_S, { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.3, 0] }; p.elB = [0.45, 0.35]; p.elTipB = 'yumruk'; p.esyaB = mikEl; p.elA = [-1.0, 2.4]; if (ayar) ayar(p, t); } }); }
const KAM_SAHNE = KD(SB[0], SB[1] - 450, 980, 1.25, 0.05);
const KAM_SAHNE_Y = yakin(SB[0], SB[1], 112, 2.1, 760);
// ---------------------------------------------------------------- kalabalık (30 kişi; ekranda 13)
const ADAMLAR = ['adam1', 'adam2', 'adam3', 'adam4'];
const KAL = [[120, 930], [290, 920], [470, 935], [650, 925], [830, 930], [990, 940], [60, 1010], [220, 1000], [400, 1015], [760, 1005], [930, 1015], [140, 1090], [960, 1095]];
const DUS = KAL.map((_, i) => 59.1 + ((i * 7) % 13) * 0.38);      // kavgada devrilme anları
const KDER = { adam1: ['#4a6a3a', '#d6a07c', '#2a2020'], adam2: ['#5a5aa0', '#e0a882', '#5a3e2a'], adam3: ['#8a5a3a', '#cf9670', '#2a2020'], adam4: ['#7a3a5a', '#e2ae88', '#c8a040'] };
function kalabalik(ctx, t, o = {}) {
  const g = o.gel ? sinirla(aralik(t, o.gel[0], o.gel[1])) : 1;
  KAL.forEach(([x, y], i) => {
    const ad = ADAMLAR[i % 4], gx = x + (x < 540 ? -1 : 1) * 700 * (1 - g);
    if (o.dus && t > DUS[i]) { const [r, d, s] = KDER[ad]; yatanKisi(ctx, x, y, 0.55, r, d, s, t, t < 67.4 ? 1 : 0, i % 2 ? 1 : -1); return; }
    kisiCiz(ctx, t, ad, gx, y, 62, i * 0.7, [], { ayar: (p, t) => { p.don = x < 540 ? 0.3 : -0.3; kizgin(p); if (g < 1) yuru(p, t, 2.2, 1); if (o.kisi) o.kisi(p, t, i); } });
  });
}
const BENP = [600, 1330], SOFP = [300, 1300];

const CEKIMLER = [
  // 1 — "Yol verme meselesinden ben bir minibüs şoförü arkadaşımıza kapıştım."
  sahne(0, 3.9, KAM_SAHNE, function (ctx, t) { sahneAnlatici(ctx, t, (p, t) => kolProgrami(p, t, [[0.4, 3.6, [-1.3, 1.2], [0.45, 0.35], -60, 0, 'acik', 'yumruk']])); }),
  // 2 — "İndim araçtan, o da indi."
  sahne(3.9, 5.6, KD(560, 960, 980, 0.95, 0.04), function (ctx, t) {
    izoCadde(ctx, t); const u = gecis(t, 3.95, 5.0);
    kisiCiz(ctx, t, 'sofor', kar(380, SOFP[0], u), kar(1150, SOFP[1], u), 112, 0.8, [], { ayar: (p, t) => { if (u < 1) yuru(p, t, 1.6, 1); p.don = 0.4; kizgin(p); } });
    kisiCiz(ctx, t, 'ben', kar(760, BENP[0], u), kar(1180, BENP[1], u), 88, 0.3, [], { ayar: (p, t) => { if (u < 1) yuru(p, t, 1.6, 1); p.don = -0.4; kizgin(p); } });
  }, (ctx, t) => { if (t > 4.0) sfxYazi(ctx, 'KÜT!', 820, 480, 100, -0.1, yumusakGeriAt(aralik(t, 4.0, 4.3))); }),
  // 3 — "Şu boylarda bir adam."
  sahne(5.6, 6.9, KD(420, 760, 900, 1.25, 0.04), function (ctx, t) {
    izoCadde(ctx, t);
    this.s = kisiCiz(ctx, t, 'sofor', SOFP[0], SOFP[1], 135, 0.8, [], { ayar: (p, t) => { p.don = 0.4; kizgin(p); p.elA = [-1.2, 2.4]; p.elB = [1.2, 2.4]; p.elTipA = p.elTipB = 'yumruk'; } });
    kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, [], { ayar: (p, t) => { p.don = -0.5; p.goz = { tip: 'acik', bak: [-0.6, -0.8] }; p.kas = { yuk: 0.9, kiz: 0 }; } });
  }, (ctx, t) => pikselYazi(ctx, 'ŞU BOYLARDA!', 540, 360, 84, '#ffd84a', 'center', '#2a2440')),
  // 4 — "Net konuştum. 'Seni' dedim, 'döverim.'"
  sahne(6.9, 9.65, yakin(BENP[0], BENP[1], 88, 2.4, 760), function (ctx, t) {
    izoCadde(ctx, t); this.b = kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, BEN_K, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.7, -0.3] }; kizgin(p); if (t > 8.0) { p.elB = [1.0, 0.6]; p.elTipB = 'yumruk'; } } });
  }, (ctx, t) => pikselYazi(ctx, 'NET KONUŞTUM.', 540, 380, 80, '#ffffff', 'center', '#2a2440')),
  // 5 — "Döverim yani, o gün öyle bir netlik var üzerimde."
  sahne(9.65, 13.5, KAM_SAHNE_Y, function (ctx, t) { sahneAnlatici(ctx, t, (p, t) => { kizgin(p); p.elA = [-1.0, 0.9 + 0.15 * Math.sin(t * 6)]; p.elTipA = 'yumruk'; }); },
    (ctx, t) => { if (t > 11.0) rozet(ctx, 790, 560, 'NETLİK %100', '#2e7a3a', yumusakGeriAt(aralik(t, 11.0, 11.3)), -4, 1.0); }),
  // 6 — "'Bekle' dedi, 'adam çağıracağım.' Dedim: 'Çağır.'"
  sahne(13.5, 17.05, KD(450, 860, 960, 1.25, 0.04), function (ctx, t) {
    izoCadde(ctx, t);
    kisiCiz(ctx, t, 'sofor', SOFP[0], SOFP[1], 112, 0.8, SOF_K, { ayar: (p, t) => { p.don = 0.3; kizgin(p); p.elB = [0.75, -0.2]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; } });
    kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, BEN_K, { ayar: (p, t) => { p.don = -0.4; kizgin(p); p.elA = [-0.6, 2.5]; p.elB = [0.6, 2.5]; p.elAciA = derece(-170); p.elAciB = derece(170); p.elTipA = p.elTipB = 'yumruk'; } });
  }, (ctx, t) => { if (t > 15.5) pikselYazi(ctx, 'ÇAĞIR!', 760, 420, 90, '#ff8a4a', 'center', '#2a2440'); }),
  // 7 — "Bir telefon, 30 kişi geldi."
  sahne(17.05, 19.5, KD(540, 960, 980, 0.95, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t, { gel: [17.1, 18.6] });
    kisiCiz(ctx, t, 'sofor', SOFP[0], SOFP[1], 112, 0.8, [], { ayar: (p, t) => { p.don = 0.3; gulumse(p, 0.8); p.elA = [-1.2, 1.4]; p.elAciA = derece(-40); } });
    kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, [], { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'acik', bak: [0, -0.4] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0.3, sekil: 'O', gulum: -0.2 }; } });
    if (t < 18.6) for (const x of [60, 1020]) toz(ctx, x, 1000, t);
  }, (ctx, t) => { if (t > 17.6) pikselYazi(ctx, '30 KİŞİ!', 540, 400, 120 * yumusakGeriAt(aralik(t, 17.6, 17.9)), '#ff5a4a', 'center', '#2a2440'); }),
  // 8 — "Dedim: 'Bir saniye. Ben de adam çağıracağım.'"
  sahne(19.5, 23.05, yakin(BENP[0], BENP[1], 88, 2.3, 760), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, BEN_K, { ayar: (p, t) => { p.don = -0.1; p.goz = { tip: 'acik', bak: [-0.4, 0] }; p.kas = { yuk: 0.6, kiz: 0.2 };
      if (t < 20.9) { p.elB = [1.1, -0.6]; p.elAciB = derece(-170); } else { p.elB = [0.75, -0.2]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; } } });
  }, (ctx, t) => { if (t < 20.9) pikselYazi(ctx, 'BİR SANİYE!', 540, 380, 80, '#ffffff', 'center', '#2a2440'); }),
  // 9 — "Şimdi benim de Cengiz adında bir arkadaşım var. Boks eğitmeni kendisi." (tanıtım kartı)
  sahne(23.05, 27.75, SABIT, function (ctx, t) {
    araKartZemin(ctx, t, '#3a1e6a', '#4e2a8a');
    kisiCiz(ctx, t, 'cengiz', 540, 1560, 130, 0.5, [], { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0, 0] }; gulumse(p, 0.5); p.kas = { yuk: -0.1, kiz: 0.4 };
      const s = Math.sin(t * 7); p.elA = [-0.9 - (t > 26.3 ? 0.4 * Math.max(0, s) : 0), 0.5]; p.elB = [0.9 + (t > 26.3 ? 0.4 * Math.max(0, -s) : 0), 0.5]; p.elTipA = p.elTipB = 'yumruk'; p.esyaA = eldiven; p.esyaB = eldiven; } });
  }, (ctx, t) => { pikselYazi(ctx, 'CENGİZ', 540, 430, 140 * yumusakGeriAt(aralik(t, 23.3, 23.6)), '#ffd84a', 'center', '#2a1450'); if (t > 26.3) pikselYazi(ctx, 'BOKS EĞİTMENİ', 540, 600, 74, '#ffffff', 'center', '#2a1450'); }),
  // 10 — "Aradım. 'Cengiz' dedim, 'durumlar böyleyken böyle, gel baba.'"
  sahne(27.75, 32.6, yakin(BENP[0], BENP[1], 88, 2.3, 760), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'ben', BENP[0], BENP[1], 88, 0.3, BEN_K, { ayar: (p, t) => { p.don = 0.1; p.goz = { tip: 'acik', bak: [0.3, 0] }; p.elB = [0.75, -0.2]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; p.elA = [-1.1, 1.2 + 0.2 * Math.sin(t * 5)]; p.elAciA = derece(-40); } });
  }, (ctx, t) => { if (t > 31.0) pikselYazi(ctx, 'GEL BABA!', 540, 380, 90, '#ffd84a', 'center', '#2a2440'); }),
  // 11 — "Cengiz 5 dakika içinde geldi."
  sahne(32.6, 35.65, KD(540, 960, 980, 0.95, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t, { kisi: (p, t) => { p.kas = { yuk: 0.8, kiz: 0 }; p.goz = { tip: 'acik', bak: [0.6, 0] }; } });
    kisiCiz(ctx, t, 'ben', BENP[0] - 180, BENP[1], 88, 0.3, [], { ayar: (p, t) => { p.don = 0.3; gulumse(p, 0.9); } });
    const u = gecis(t, 32.7, 34.0), x = kar(1250, 760, u);
    kisiCiz(ctx, t, 'cengiz', x, 1340, 104, 0.5, [], { ayar: (p, t) => { if (u < 1) yuru(p, t, 2.6, 1.2); p.don = -0.4; p.kas = { yuk: -0.1, kiz: 0.6 }; } });
    if (u < 1) toz(ctx, x + 80, 1340, t);
  }, (ctx, t) => pikselYazi(ctx, '5 DK!', 760, 400, 110, '#5ae05a', 'center', '#14401a')),
  // 12 — "'Kardeşim' dedi bana — ilginç bir tarzı var."
  sahne(35.65, 39.1, yakin(760, 1340, 104, 2.3, 760), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'cengiz', 760, 1340, 104, 0.5, CEN_K, { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'yari', bak: [-0.5, 0] }; p.kas = { yuk: -0.1, kiz: 0.5 }; gulumse(p, 0.4);
      if (t > 36.6) { p.elA = [-0.3, 0.9]; p.elB = [0.3, 0.9]; p.elTipA = p.elTipB = 'yumruk'; p.basEgim = 10 * Math.sin(t * 4); } } });
  }, (ctx, t) => { if (t > 37.0) sfxYazi(ctx, 'ÇITIR ÇITIR', 540, 1180, 74, 0.06, yumusakGeriAt(aralik(t, 37.0, 37.3)), '#ffffff'); }),
  // 13 — "'Senin' dedi, 'canını mı sıktılar?' Dedim: 'Valla sıktılar.'"
  sahne(39.1, 43.0, KD(640, 820, 920, 1.5, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'ben', 470, 1330, 88, 0.3, BEN_K, { ayar: (p, t) => { p.don = 0.4; p.goz = { tip: 'acik', bak: [0.6, -0.2] }; p.kas = { yuk: 0.6, kiz: 0.3 }; p.agiz = Object.assign({}, p.agiz, { gulum: -0.2 }); } });
    kisiCiz(ctx, t, 'cengiz', 800, 1340, 104, 0.5, CEN_K, { ayar: (p, t) => { p.don = -0.4; p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.3, kiz: 0.3 }; p.elB = [1.1, 1.3]; p.elAciB = derece(-30); } });
  }),
  // 14 — "'Kim sıktı?' dedi. 'Önce bu sıktı.' 'Sonra hepsi sıktı.'"
  sahne(43.0, 49.1, KD(540, 960, 980, 0.95, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'sofor', 250, 1150, 100, 0.8, [], { ayar: (p, t) => { p.don = 0.3; kizgin(p); } });
    kisiCiz(ctx, t, 'cengiz', 800, 1340, 104, 0.5, CEN_K, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, 0] }; kizgin(p); } });
    kisiCiz(ctx, t, 'ben', 540, 1340, 90, 0.3, BEN_K, { ayar: (p, t) => { p.don = -0.2; if (t > 44.6 && t < 47.0) { p.elA = [-1.7, 0.9]; p.elAciA = derece(-80); p.goz = { tip: 'acik', bak: [-0.8, -0.2] }; } else if (t > 47.2) { p.elA = [-1.3, -0.2]; p.elB = [1.3, -0.2]; p.elAciA = derece(-130); p.elAciB = derece(130); p.goz = { tip: 'acik', bak: [0, -0.5] }; } } });
  }, (ctx, t) => { if (t > 44.6 && t < 47.0) pikselYazi(ctx, 'ÖNCE BU!', 260, 470, 74, '#ffd84a', 'center', '#2a2440'); if (t > 47.3) pikselYazi(ctx, 'SONRA HEPSİ!', 540, 400, 84, '#ff8a4a', 'center', '#2a2440'); }),
  // 15 — Cengiz: "Siz benim kardeşimin canını sıkmışsınız!" — içlerinden biri: "Ne olacak?"
  sahne(49.1, 56.65, KD(640, 900, 960, 1.25, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    kisiCiz(ctx, t, 'adam1', 820, 1200, 80, 0.2, ADAM_K, { ayar: (p, t) => { p.don = -0.4; p.goz = { tip: 'yari', bak: [-0.6, 0] }; p.kas = { yuk: 0.4, kiz: 0.5 }; gulumse(p, t > 55.8 ? 0.6 : 0.1); p.elA = [-0.6, 2.6]; p.elB = [0.6, 2.6]; p.elAciA = derece(-170); p.elAciB = derece(170); p.elTipA = p.elTipB = 'yumruk'; } });
    kisiCiz(ctx, t, 'cengiz', 480, 1360, 104, 0.5, CEN_K, { ayar: (p, t) => { p.don = 0.45; p.goz = { tip: 'acik', bak: [0.7, -0.1] }; kizgin(p); if (t < 53.4) { p.elB = [1.6, 0.3 + 0.2 * Math.sin(t * 6)]; p.elTipB = 'acik'; p.elAciB = derece(-60); } } });
  }),
  // 16 — "Cengiz buna kafayı bir koydu."
  sahne(56.65, 58.85, KD(650, 900, 960, 1.35, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t);
    const vur = t > 57.85;
    if (!vur) kisiCiz(ctx, t, 'adam1', 820, 1200, 80, 0.2, [], { ayar: (p, t) => { p.don = -0.4; gulumse(p, 0.5); p.elA = [-0.6, 2.6]; p.elB = [0.6, 2.6]; p.elAciA = derece(-170); p.elAciB = derece(170); p.elTipA = p.elTipB = 'yumruk'; } });
    else yatanKisi(ctx, 900, 1220, 0.8, KDER.adam1[0], KDER.adam1[1], KDER.adam1[2], t, 1, 1);
    const ileri = Math.sin(Math.PI * sinirla(aralik(t, 57.5, 58.2)));
    kisiCiz(ctx, t, 'cengiz', 520 + 140 * ileri, 1360, 104, 0.5, [], { ayar: (p, t) => { p.don = 0.5; kizgin(p); p.egim = 14 * ileri; p.basEgim = 18 * ileri; } });
  }, (ctx, t) => { if (t > 57.85) sfxYazi(ctx, 'DANK!', 760, 640, 150, -0.12, yumusakGeriAt(aralik(t, 57.85, 58.1)), '#ffd84a'); }),
  // 17 — "Daha sonra Cengiz bu 30 kişiyi yumruktan geçirmeye başladı. Bak, vurduğu devriliyor."
  sahne(58.85, 64.35, KD(540, 980, 1000, 1.0, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t, { dus: true });
    yatanKisi(ctx, 900, 1220, 0.6, KDER.adam1[0], KDER.adam1[1], KDER.adam1[2], t, 1, 1);
    const s = Math.sin(t * 14), yon = Math.sin(t * 1.7);
    kisiCiz(ctx, t, 'cengiz', 540 + 120 * yon, 1360, 104, 0.5, [], { ayar: (p, t) => { p.don = 0.6 * Math.sign(yon); kizgin(p); p.elA = s > 0 ? [-1.9, 0.6] : [-0.6, 1.2]; p.elB = s < 0 ? [1.9, 0.6] : [0.6, 1.2]; p.elTipA = p.elTipB = 'yumruk'; p.esyaA = eldiven; p.esyaB = eldiven; } });
    kisiCiz(ctx, t, 'ben', 140, 1420, 84, 0.3, [], { ayar: (p, t) => { p.don = 0.4; p.goz = { tip: 'mutlu' }; gulumse(p, 1); p.elA = [-1.2, -0.9]; p.elB = [1.2, -0.9]; p.elAciA = derece(-160); p.elAciB = derece(160); p.elTipA = p.elTipB = 'yumruk'; } });
  }, (ctx, t) => { const S = ['PAT!', 'KÜT!', 'POW!', 'ŞAK!']; const i = Math.floor((t - 58.9) / 0.6); if (t > 59.1) sfxYazi(ctx, S[i % 4], 300 + ((i * 290) % 520), 520 + ((i * 170) % 300), 96, (i % 2 ? 0.12 : -0.12), 1, ['#ffd84a', '#ff8a4a', '#8ad8ff', '#ff5a8a'][i % 4]); }),
  // 18 — "Yine devrilen yerde kısa süreli baygınlık geçirdikten sonra ayılıyor."
  sahne(64.35, 68.1, KD(540, 980, 1000, 1.0, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false); kalabalik(ctx, t, { dus: true });
    yatanKisi(ctx, 900, 1220, 0.6, KDER.adam1[0], KDER.adam1[1], KDER.adam1[2], t, t < 67.4 ? 1 : 0, 1);
    kisiCiz(ctx, t, 'cengiz', 540, 1360, 104, 0.5, [], { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [0, 0.3] }; gulumse(p, 0.4); p.elA = [-0.95, 2.9]; p.elB = [0.95, 2.9]; p.elTipA = p.elTipB = 'yumruk'; p.esyaA = eldiven; p.esyaB = eldiven; } });
  }, (ctx, t) => { if (t < 67.3) pikselYazi(ctx, 'BAYGIN...', 540, 380, 84, '#ffffff', 'center', '#2a2440'); else pikselYazi(ctx, 'AYILDI!', 540, 380, 84, '#5ae05a', 'center', '#14401a'); }),
  // 19 — "Daha sonra ayıldığı yöne doğru… küçük adımlarla şuursuzca olay mahallinden uzaklaşmaya çalışıyor."
  sahne(68.1, 77.4, KD(540, 980, 1000, 1.0, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false);
    KAL.forEach(([x, y], i) => { const ad = ADAMLAR[i % 4], yon = x < 540 ? -1 : 1, gx = x + yon * 60 * (t - 68.1) * (0.6 + (i % 3) * 0.2), dy = 10 * Math.sin(t * 3 + i);
      const p = kisiCiz(ctx, t, ad, gx + 20 * Math.sin(t * 2 + i), y + dy, 62, i * 0.7, [], { ayar: (p, t) => { yuru(p, t, 3.0, 0.35); p.egim += 8 * Math.sin(t * 2.2 + i); p.don = yon * 0.5; p.goz = { tip: 'yari', bak: [Math.sin(t * 4 + i), 0] }; p.agiz = { acik: 0.2, sekil: 'O', gulum: -0.2 }; } });
      const [hx, hy] = kafaDunya(p, 0, -1.4); basYildiz(ctx, hx, hy, t + i, 0.6); });
    kisiCiz(ctx, t, 'cengiz', 640, 1380, 104, 0.5, [], { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [0, 0] }; gulumse(p, 0.5); p.elA = [-0.6, 2.5]; p.elB = [0.6, 2.5]; p.elAciA = derece(-170); p.elAciB = derece(170); p.elTipA = p.elTipB = 'yumruk'; p.esyaA = eldiven; p.esyaB = eldiven; } });
    kisiCiz(ctx, t, 'ben', 400, 1390, 88, 0.3, [], { ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'mutlu' }; gulumse(p, 1); } });
  }, (ctx, t) => pikselYazi(ctx, 'TIPIŞ TIPIŞ...', 540, 380, 80, '#ffffff', 'center', '#2a2440')),
  // 20 — "Yalnız biri bombayı patlattı. Böyle giderken giderken döndü ve Cengiz'e aynen şunu sordu:"
  sahne(77.4, 82.9, KD(640, 960, 980, 1.05, 0.04), function (ctx, t) {
    izoCadde(ctx, t, false);
    const u = aralik(t, 77.4, 80.9), x = kar(1000, 900, u);
    this.s = kisiCiz(ctx, t, 'soran', x, 1080, 76, 0.2, [], { ayar: (p, t) => { if (t < 80.9) { yuru(p, t, 3.0, 0.35); p.don = 0.5; p.goz = { tip: 'yari', bak: [0.6, 0] }; } else { p.don = -0.4; p.goz = { tip: 'acik', bak: [-0.7, 0.1] }; p.kas = { yuk: 0.6, kiz: 0 }; } } });
    kisiCiz(ctx, t, 'cengiz', 480, 1360, 104, 0.5, [], { ayar: (p, t) => { p.don = 0.4; p.goz = { tip: 'acik', bak: [0.7, -0.2] }; p.elA = [-0.6, 2.5]; p.elB = [0.6, 2.5]; p.elAciA = derece(-170); p.elAciB = derece(170); p.elTipA = p.elTipB = 'yumruk'; p.esyaA = eldiven; p.esyaB = eldiven; } });
  }, function (ctx, t) { if (t > 80.9) { const [x, y] = ekrana(this.k, kafaDunya(this.s, 0, -1.6)); pikselYazi(ctx, '!', x, y - 20, 120, '#ffd84a', 'center', '#2a2440'); } if (t < 79.3) pikselYazi(ctx, 'YALNIZ BİRİ...', 540, 380, 80, '#ffffff', 'center', '#2a2440'); }),
  // 21 — "'Sizin' dedi, 'kurs kaç para?'"
  sahne(82.9, 85.6, yakin(900, 1080, 76, 2.6, 760), function (ctx, t) {
    izoCadde(ctx, t, false);
    kisiCiz(ctx, t, 'soran', 900, 1080, 76, 0.2, SOR_K, { ayar: (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.7, 0] }; p.kas = { yuk: 0.8, kiz: 0 }; gulumse(p, 0.5); p.elB = [1.2, 0.9]; p.elAciB = derece(-40); } });
  }, (ctx, t) => { if (t > 84.0) pikselYazi(ctx, 'KURS KAÇ PARA?', 540, 380, 92 * yumusakGeriAt(aralik(t, 84.0, 84.3)), '#ffd84a', 'center', '#2a2440'); }),
  // 22 — sahnede kahkaha
  sahne(85.6, 88.5, KAM_SAHNE, function (ctx, t) { sahneAnlatici(ctx, t, (p, t) => { p.goz = { tip: 'mutlu' }; gulumse(p, 1); p.elA = [-1.2, 1.4]; p.elAciA = derece(-40); }); },
    (ctx, t) => pikselYazi(ctx, 'ALKIŞ!', 540, 380, 90, '#ffd84a', 'center', '#2a2440')),
];
