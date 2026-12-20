// İMAMIN SENESİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// İMAMIN SENESİ — anlatıcı stüdyoda başlar; hikâye çekimlerinde karakterlerin ağzı kapalı. İmamın kendi sorusunda ağzı oynar
// (erkek karakter, anlatıcı sesi). Çocuğun sözleri balonda. Üstte UTANÇ ve GEÇEN ZAMAN göstergeleri.
const NAR_S = [[0, 6.32], [6.34, 8.56], [8.62, 15.68], [16.11, 21.72], [21.76, 26.24], [26.56, 29.66], [30.0, 34.62], [35.02, 38.94], [39.14, 43.26], [43.64, 45.74]];
const IMAM_K = [[36.42, 38.5]];
const yakin = (x, zemin, R, z = 2.3, ky = 700, zoom = 0.05) => KD(x, zemin - 5.89 * R - 1.3 * R, ky, z, zoom);
function HUD(ctx, t) {
  const u = Math.max(sinirla(aralik(t, 5.8, 6.6) - aralik(t, 16.2, 21.0) * 0.9), aralik(t, 44.3, 44.9));
  gosterge(ctx, 40, 130, 500, 'UTANÇ', u, u > 0.95 ? '#ff5a8a' : u > 0.4 ? '#e0b04a' : '#5ae05a', u > 0.95 ? 'MAX' : u > 0.4 ? 'ÇOK' : u > 0.05 ? 'DÜŞÜK' : 'YOK');
  const y = aralik(t, 16.5, 21.0);
  gosterge(ctx, 580, 130, 460, 'SÜRE', y, '#5ab0ff', Math.round(y * 10) + ' YIL');
}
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
const SABIT = u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 });

// ---------------------------------------------------------------- yardımcı sahneler
const SN = izo(540, 420, 640, 700, 0);
function studyo(ctx, t, ayar) { izoStudyo(ctx, t); const p = kisiCiz(ctx, t, 'sunucu', SN[0], SN[1], 112, 0.4, NAR_S, { ayar: (p, t) => { p.don = 0.15; p.goz = { tip: 'acik', bak: [0.4, 0] }; p.elA = [-1.0, 2.6]; p.elB = [1.0, 2.6]; if (ayar) ayar(p, t); } }); studyoMasa(ctx); return p; }
const CEMAAT = ['#e8e4dc', '#8a6a4a', '#4a6a8a', '#7a4a3a', '#5a7a5a', '#d8d0b8', '#6a5a7a', '#a8885a'];
function cemaatCiz(ctx, t, b) {
  let k = 0;
  for (let r = 2; r >= 0; r--) for (let i = 0; i < 4; i++) { const [x, y] = izo(CX, CY, 560 + r * 230, 220 + i * 240, 0); secdeKisi(ctx, x, y, 1.05, CEMAAT[(k++) % CEMAAT.length], b); }
}
const IMAM_SECDE = izo(CX, CY, 260, 640, 0);
// köy kahvesi: imam oturur, köylüler etrafta
const KI = izo(KX, KY, 560, 560, 0);
function kahve(ctx, t, o = {}) {
  izoKahve(ctx, t); kahveMasa(ctx, 180, 260, 3);
  const g = o.gel ? sinirla(aralik(t, o.gel[0], o.gel[1])) : 1;
  const kisiler = [['koylu1', 300, 380, -0.5], ['koylu2', 420, 300, 0.2], ['koylu3', 820, 340, 0.6], ['koylu4', 930, 420, 1.1]];
  const P = [];
  for (const [ad, X, Y, f] of kisiler) { const dx = (X < 600 ? -1 : 1) * 420 * (1 - g); const [x, y] = izo(KX, KY, X + dx * 0.4, Y + dx * 0.0, 0);
    P.push(kisiCiz(ctx, t, ad, x + dx, y, 88, f, [], { ayar: (p, t) => { p.don = x < KI[0] ? 0.4 : -0.4; p.goz = { tip: 'acik', bak: [x < KI[0] ? 0.6 : -0.6, 0.3] }; gulumse(p, 0.6); if (g < 1) yuru(p, t, 1.6, 1); if (o.kisi) o.kisi(p, t, ad); } })); }
  const im = kisiCiz(ctx, t, 'imamY', KI[0], 0, 100, 0.4, IMAM_K, { otur: KI[1] - 2.4 * 100, ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0, 0.1] }; p.elA = [-0.8, 2.8]; p.elB = [0.8, 2.8]; gulumse(p, 0.7); if (o.imam) o.imam(p, t); } });
  kahveMasa(ctx, 480, 720, 2);
  if (o.cocuk) P.push(o.cocuk(ctx, t));
  return { im, P };
}
const KAM_KAHVE = KD(560, 820, 1000, 1.0, 0.04);

const CEKIMLER = [
  // 1 — anlatıcı
  sahne(0, 2.25, KD(SN[0], SN[1] - 520, 900, 1.6, 0.05), function (ctx, t) { studyo(ctx, t, (p, t) => kolProgrami(p, t, [[0.3, 2.2, [-1.1, 1.7], [1.1, 1.7], -50, 50, 'acik', 'acik']])); }),
  // 2 — cami: cemaat secdeye iner, imam önde
  sahne(2.25, 5.7, KD(560, 960, 1000, 0.95, 0.04), function (ctx, t) {
    izoCami(ctx, t); const b = gecis(t, 3.3, 4.4);
    secdeKisi(ctx, IMAM_SECDE[0], IMAM_SECDE[1], 1.15, '#2e5a4a', b);
    cemaatCiz(ctx, t, b);
  }, (ctx, t) => { if (t > 4.4) pikselYazi(ctx, 'SECDE', 540, 380, 80, '#ffffff', 'center', '#2a2440'); }),
  // 3 — "yanlışlıkla osurmuş"
  sahne(5.7, 7.0, KD(IMAM_SECDE[0] + 120, IMAM_SECDE[1] - 60, 1050, 2.2, 0.03), function (ctx, t) {
    izoCami(ctx, t); secdeKisi(ctx, IMAM_SECDE[0], IMAM_SECDE[1], 1.15, '#2e5a4a', 1); cemaatCiz(ctx, t, 1);
    puf(ctx, IMAM_SECDE[0] + 170, IMAM_SECDE[1] - 70, 1.1 * gecis(t, 5.78, 6.1), 1 - aralik(t, 6.6, 7.0));
  }, (ctx, t) => { if (t > 5.78) sfxYazi(ctx, 'PIRT!', 760, 560, 150, 0.12, yumusakGeriAt(aralik(t, 5.78, 6.05)), '#ffd84a'); }),
  // 4 — "Utancından ne yapacağını bilemeyen imam"
  sahne(7.0, 8.6, KD(540, 700, 900, 2.2, 0.04), function (ctx, t) {
    izoCami(ctx, t); this.im = kisiCiz(ctx, t, 'imam', 540, 1300, 110, 0.4, [], { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.7 * Math.sin(t * 6), 0] }; p.kas = { yuk: 0.9, kiz: 0.4 }; p.agiz = { acik: 0, gulum: -0.4 }; p.elA = [-0.45, 0.9]; p.elB = [0.45, 0.9]; } });
  }, function (ctx, t) { terle(ctx, this.k, this.im, t, 7.1); const [x, y] = ekrana(this.k, kafaDunya(this.im, 0, 0)); ctx.save(); ctx.globalAlpha = 0.45; daire(ctx, x - 120, y + 60, 46, '#ff5a6a', 0); daire(ctx, x + 120, y + 60, 46, '#ff5a6a', 0); ctx.restore(); }),
  // 5 — cemaat secdedeyken imam sessizce çıkar
  sahne(8.6, 11.45, KD(560, 960, 1000, 0.95, 0.04), function (ctx, t) {
    izoCami(ctx, t); cemaatCiz(ctx, t, 1);
    const u = aralik(t, 8.7, 11.4), [x, y] = izo(CX, CY, kar(300, 700, u), kar(700, 1260, u), 0);
    kisiCiz(ctx, t, 'imam', x, y, 88, 0.4, [], { ayar: (p, t) => { yuru(p, t, 1.2, 0.7); p.don = -0.5; p.goz = { tip: 'acik', bak: [0.7, 0] }; p.kas = { yuk: 0.8, kiz: 0.3 }; p.agiz = { acik: 0, gulum: -0.2 }; p.elB = [0.35, 0.4]; p.elTipB = 'isaret'; } });
  }, (ctx, t) => pikselYazi(ctx, 'ŞŞŞT...', 760, 400 + 10 * Math.sin(t * 5), 74, '#ffffff', 'center', '#2a2440')),
  // 6 — eşyalar, hanım, çocuklar… köyden kaçış
  sahne(11.45, 15.9, KD(600, 920, 1000, 0.95, 0.04), function (ctx, t) {
    izoKoy(ctx, t);
    const aile = [['imam', 0, 100], ['hanim', -220, 94], ['cocuk1', -400, 100], ['cocuk2', -540, 100]];
    const tA = { imam: 11.5, hanim: 12.4, cocuk1: 12.8, cocuk2: 13.0 };
    for (const [ad, ofs, R] of aile.slice().reverse()) {
      const u = sinirla((t - tA[ad]) / 3.0); if (t < tA[ad]) continue;
      const [x, y] = izo(540, 380, 690, kar(300, 1500, u) + ofs * 0.0, 0);
      kisiCiz(ctx, t, ad, x, y, R * 0.85, ofs, [], { ayar: (p, t) => { yuru(p, t, 2.2, 1); p.don = -0.4; p.goz = { tip: 'acik', bak: [-0.4, 0.2] }; p.kas = { yuk: 0.8, kiz: 0.2 }; if (ad === 'imam') { p.elB = [1.0, 2.0]; p.elTipB = 'yumruk'; p.esyaB = bohca; } } });
      toz(ctx, x + 60, y, t);
    }
  }, (ctx, t) => { if (t > 15.0) sfxYazi(ctx, 'KAÇIŞ!', 540, 420, 120, -0.1, yumusakGeriAt(aralik(t, 15.0, 15.3)), '#ff8a4a'); }),
  // 7 — ara kart: başka köy, 10 yıl
  sahne(15.9, 19.0, SABIT, function (ctx, t) { araKartZemin(ctx, t, '#3a1e6a', '#4e2a8a'); const n = Math.min(10, Math.floor(aralik(t, 16.6, 18.6) * 10 + 1)); takvim(ctx, 540, 880, 1.5, String(n), 0.04 * Math.sin(t * 3)); },
    (ctx, t) => { pikselYazi(ctx, 'BAŞKA KÖYDE', 540, 560, 90, '#ffd84a', 'center', '#2a1450'); if (t > 17.4) pikselYazi(ctx, 'YIL SONRA...', 540, 1200, 80, '#ffffff', 'center', '#2a1450'); }),
  // 8 — eski köyü özlemiş (kır sakallı imam)
  sahne(19.0, 21.75, KD(540, 700, 980, 1.9, 0.04), function (ctx, t) { izoKoy(ctx, t, '#9ac87a'); this.im = kisiCiz(ctx, t, 'imamY', 400, 1350, 110, 0.4, [], { ayar: (p, t) => { p.goz = { tip: 'yari', bak: [0.5, -0.6] }; gulumse(p, 0.5); p.elB = [0.3, 0.1]; p.elTipB = 'yumruk'; p.basEgim = 8; } }); },
    function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.im, 0.5, -1.2)); dusunceBulutu(ctx, x + 260, y - 120, 520, 400, [x + 40, y + 40], yumusakGeriAt(aralik(t, 19.2, 19.6)), c => { c.save(); c.scale(0.32, 0.32); c.translate(-540, -760); minare(c, 540, 380, 200, 220, 1.1); izoEvcik(c, 540, 380, 120, 500, 1.1); izoEvcik(c, 540, 380, 940, 160, 1.0, '#f4ecd8', '#b84a3a'); c.restore(); }); if (t > 20.4) pikselYazi(ctx, 'ÖZLEDİM...', 720, 1180, 74, '#ff8ab0', 'center', '#2a2440'); }),
  // 9 — "Nasıl olsa 10 yıl geçti, unutmuşlardır" — köye dönüş
  sahne(21.75, 26.45, KD(600, 920, 1000, 0.95, 0.04), function (ctx, t) {
    izoKoy(ctx, t);
    const u = aralik(t, 21.8, 26.4), [x, y] = izo(540, 380, 690, kar(1500, 640, u), 0);
    kisiCiz(ctx, t, 'imamY', x, y, 90, 0.4, [], { ayar: (p, t) => { yuru(p, t, 1.4, 0.8); p.don = 0.4; p.goz = { tip: 'mutlu' }; gulumse(p, 1); p.elB = [1.0, 2.0]; p.elTipB = 'yumruk'; p.esyaB = bohca; } });
  }, (ctx, t) => { if (t > 23.2) pikselYazi(ctx, 'UNUTMUŞLARDIR!', 540, 420, 84, '#5ae05a', 'center', '#14401a'); }),
  // 10 — kahvede herkes başına toplanır
  sahne(26.45, 29.95, KAM_KAHVE, function (ctx, t) { kahve(ctx, t, { gel: [26.6, 28.6] }); },
    (ctx, t) => { if (t > 28.8) pikselYazi(ctx, 'HOŞ GELDİN HOCAM!', 540, 420, 70, '#ffd84a', 'center', '#2a2440'); }),
  // 11 — hoş sohbet; küçük bir çocuk dikkatini çeker
  sahne(29.95, 34.8, KAM_KAHVE, function (ctx, t) {
    this.r = kahve(ctx, t, { kisi: (p, t) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.25 + 0.15 * Math.sin(t * 9), sekil: 'O', gulum: 0.9 }; }, imam: (p, t) => { if (t > 33.4) { p.goz = { tip: 'acik', bak: [0.6, 0.2] }; } else { p.goz = { tip: 'mutlu' }; gulumse(p, 1); } },
      cocuk: (ctx, t) => { const u = gecis(t, 32.0, 33.4), [x, y] = izo(KX, KY, kar(1150, 840, u), 760, 0); return kisiCiz(ctx, t, 'hidayet', x, y, 92, 0.2, [], { ayar: (p, t) => { if (u < 1) yuru(p, t, 1.8, 1); p.don = -0.3; gulumse(p, 0.6); } }); } });
  }, function (ctx, t) { if (t > 33.4) { const [x, y] = ekrana(this.k, kafaDunya(this.r.im, 0, -1.6)); pikselYazi(ctx, '!', x, y - 20, 120, '#ffd84a', 'center', '#2a2440'); } if (t < 32.4) pikselYazi(ctx, 'HA HA HA', 540, 330, 70, '#ffffff', 'center', '#2a2440'); }),
  // 12 — imam sorar (kendi sesi: ağzı oynar)
  sahne(34.8, 39.05, KD(600, 760, 1000, 1.3, 0.04), function (ctx, t) {
    this.r = kahve(ctx, t, { imam: (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.8, 0.4] }; gulumse(p, 0.8); p.elB = [1.2, 1.6]; p.elAciB = derece(-40); }, kisi: (p, t) => { gulumse(p, 0.8); },
      cocuk: (ctx, t) => { const [x, y] = izo(KX, KY, 840, 760, 0); return kisiCiz(ctx, t, 'hidayet', x, y, 92, 0.2, [], { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.6, -0.5] }; gulumse(p, 0.5); } }); } });
  }),
  // 13 — çocuk cevap verir (balon, ağzı kapalı)
  sahne(39.05, 43.55, KD(600, 760, 1000, 1.3, 0.04), function (ctx, t) {
    this.r = kahve(ctx, t, { cocuk: (ctx, t) => { const [x, y] = izo(KX, KY, 840, 760, 0); return kisiCiz(ctx, t, 'hidayet', x, y, 92, 0.2, [], { ayar: (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.6, -0.5] }; gulumse(p, 0.7); p.elA = [-0.9, 1.2]; p.elAciA = derece(-30); } }); } });
  }, function (ctx, t) { const c = this.r.P[this.r.P.length - 1], k = kafaDunya(c, 0, -1.3);
    if (t < 41.7) balon(ctx, this.k, k, 230, -330, yumusakGeriAt(aralik(t, 40.4, 40.7)), yazBalon(['ABİ, ADIM', 'HİDAYET.'], 62), 560, 280);
    else balon(ctx, this.k, k, 230, -330, yumusakGeriAt(aralik(t, 41.75, 42.05)), yazBalon(['YAŞIMI TAM', 'BİLMİYORUM...'], 58), 620, 280); }),
  // 14 — "İmamın osurduğu sene doğmuşum!"
  sahne(43.55, 45.8, KD(600, 760, 1000, 1.3, 0.04), function (ctx, t) {
    this.r = kahve(ctx, t, { cocuk: (ctx, t) => { const [x, y] = izo(KX, KY, 840, 760, 0); return kisiCiz(ctx, t, 'hidayet', x, y, 92, 0.2, [], { ayar: (p, t) => { p.don = -0.2; p.goz = { tip: 'mutlu' }; gulumse(p, 1); p.elA = [-1.3, 0.4]; p.elB = [1.3, 0.4]; p.elAciA = derece(-60); p.elAciB = derece(60); } }); } });
  }, function (ctx, t) { const c = this.r.P[this.r.P.length - 1]; balon(ctx, this.k, kafaDunya(c, 0, -1.3), 150, -360, yumusakGeriAt(aralik(t, 43.65, 43.95)), yazBalon(['İMAMIN OSURDUĞU', 'SENE DOĞMUŞUM!'], 56), 720, 300); }),
  // 15 — utanç MAX, kahve kahkahaya boğulur
  sahne(45.8, 48.5, KD(KI[0], KI[1] - 2.4 * 100 - 3.3 * 100 - 130, 820, 2.3, 0.05), function (ctx, t) {
    this.r = kahve(ctx, t, { imam: (p, t) => { p.goz = { tip: 'acik', bak: [0.5 * Math.sin(t * 7), 0] }; p.kas = { yuk: 1, kiz: 0.3 }; p.agiz = { acik: 0, gulum: -0.4 }; p.elA = [-0.45, 0.85]; p.elB = [0.45, 0.85]; }, kisi: (p, t) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.35 + 0.15 * Math.sin(t * 11), sekil: 'O', gulum: 1 }; } });
  }, function (ctx, t) { terle(ctx, this.k, this.r.im, t, 45.9); const [x, y] = ekrana(this.k, kafaDunya(this.r.im, 0, 0)); ctx.save(); ctx.globalAlpha = 0.5; daire(ctx, x - 140, y + 70, 54, '#ff5a6a', 0); daire(ctx, x + 140, y + 70, 54, '#ff5a6a', 0); ctx.restore();
    pikselYazi(ctx, 'HA HA HA!', 300 + 10 * Math.sin(t * 9), 1650, 76, '#ffffff', 'center', '#2a2440'); }),
];
