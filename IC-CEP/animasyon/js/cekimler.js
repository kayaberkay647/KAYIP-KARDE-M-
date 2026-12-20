// İÇ CEP — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// İÇ CEP — Nurullah kafede anlatır (anlatırken ağzı hep oynar). Hikâye çekimlerinde ağzı yalnız kendi sözlerinde oynar;
// banka görevlisi ablanın sözlerini de anlatıcı söylediği için onun ağzı kapalı, sözleri balonda. Üstte ANLAŞMA ve İŞLEM göstergeleri.
const NAR_S = [[0, 3.92], [4.48, 7.24], [7.42, 9.4], [10.32, 12.02], [12.14, 14.18], [14.28, 15.66], [16.48, 18.36], [18.5, 20.4], [21.66, 24.38], [24.44, 30.28], [30.34, 31.78], [32.08, 34.96], [35.72, 39.4], [40.3, 43.62], [46.54, 48.42], [49.64, 53.24], [55.38, 56.86]];
const NAR_K = [[7.42, 9.4], [40.3, 43.62]];          // hikâyedeki Nurullah'ın kendi sözleri
const yakin = (x, zemin, R, z = 2.3, ky = 700, zoom = 0.05) => KD(x, zemin - 5.89 * R - 1.3 * R, ky, z, zoom);
function HUD(ctx, t) {
  const an = 1 - 0.4 * aralik(t, 33.0, 34.6) - 0.4 * aralik(t, 43.0, 43.8) - 0.2 * aralik(t, 46.6, 47.6);
  gosterge(ctx, 40, 130, 500, 'ANLAŞMA', an, an > 0.7 ? '#5ae05a' : an > 0.1 ? '#e0b04a' : '#e04a4a', an > 0.7 ? 'İYİ' : an > 0.02 ? 'ŞÜPHELİ' : 'SIFIR');
  const is = aralik(t, 16.5, 25.4);
  gosterge(ctx, 580, 130, 460, 'İŞLEM', is, '#5ab0ff', is > 0.99 ? 'TAMAM' : String(Math.round(is * 100)));
}
function kisiCiz(ctx, t, ad, x, zemin, R, faz, S, o = {}) {
  const p = o.otur ? oturan(x, o.otur, R, t, faz) : kisi(x, zemin, R, t, faz);
  Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  if (!o.otur) { p.elA = [-0.95, 3.0]; p.elB = [0.95, 3.0]; }
  p.elTipA = p.elTipB = 'acik';
  if (konusuyor(t, S)) yuzHareket(p, t, 1.1);
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
const yazBalon = (satir, boy = 60, renk = '#1a1430') => c => { c.font = `700 ${boy}px ${PF}`; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; satir.forEach((s, i) => c.fillText(s, 0, (i - (satir.length - 1) / 2) * boy * 1.15)); };
const telBalon = (soru) => c => { c.save(); c.rotate(-0.08); c.beginPath(); c.roundRect(-44, -72, 88, 144, 14); boya(c, '#2a2a34', KONTUR, 6); c.fillStyle = '#6ad0ff'; c.fillRect(-34, -60, 68, 112); c.restore(); if (soru) { c.font = `700 110px ${PF}`; c.fillStyle = '#e04a4a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 120, 0); c.fillText('?', -120, 0); } };

// ---------------------------------------------------------------- sahneler
const KS = { x: 540, otur: 1360, R: 112 };
function kafeAnlatici(ctx, t, ayar) {
  izoKafe(ctx, t); kafeSandalye(ctx, KS.x, KS.otur + 10, 1.05);
  return kisiCiz(ctx, t, 'nurullah', KS.x, 0, KS.R, 0.4, NAR_S, { otur: KS.otur, ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0.3, 0] }; p.elA = [-0.7, 2.9]; p.elB = [0.7, 2.9]; if (ayar) ayar(p, t); } });
}
const KAM_KAFE = KD(540, 1060, 980, 1.35, 0.05);
// banka içi: abla bankonun arkasında, Nurullah bankonun solunda
const ABLA = KAT(520, 240), NUR = KAT(250, 700);
function banka(ctx, t, o = {}) {
  izoBanka(ctx, t, o.saat || 0);
  const a = kisiCiz(ctx, t, 'abla', ABLA[0], ABLA[1], 86, 1.1, [], { ayar: (p, t) => { p.don = -0.35; p.goz = { tip: 'acik', bak: [-0.7, 0.05] }; p.elA = [-0.7, 2.6]; p.elB = [0.7, 2.6]; if (o.abla) o.abla(p, t); } });
  bankoOn(ctx); if (o.banko) o.banko(ctx);
  const n = kisiCiz(ctx, t, 'nurullah', NUR[0], NUR[1], 92, 0.3, NAR_K, { ayar: (p, t) => { p.don = 0.45; p.goz = { tip: 'acik', bak: [0.7, -0.15] }; if (o.nur) o.nur(p, t); } });
  return [a, n];
}
const KAM_BANKA = KD(470, 760, 980, 1.15, 0.05);
const KAM_IKI = KD(470, 660, 920, 1.3, 0.05);
const KAM_ABLA = yakin(ABLA[0], ABLA[1], 86, 2.5, 760);
const KAM_NUR = yakin(NUR[0], NUR[1], 92, 2.4, 760);

const CEKIMLER = [
  // 1 — "Şimdi günlerden bir gün gittim…"
  sahne(0, 1.9, KAM_KAFE, function (ctx, t) { kafeAnlatici(ctx, t, (p, t) => { kolProgrami(p, t, [[0.3, 1.8, [-1.0, 1.6], [1.0, 1.6], -60, 60, 'acik', 'acik']]); }); }),
  // 2 — "…bankasına, sanayi şubesine." (dış)
  sahne(1.9, 4.42, KD(480, 900, 1000, 1.05, 0.04), function (ctx, t) {
    izoBankaDis(ctx, t);
    const u = aralik(t, 1.9, 4.4), [x, y] = izo(540, 640, kar(0, 430, u), 640, 0);
    kisiCiz(ctx, t, 'nurullah', x, y, 80, 0.3, [], { ayar: (p, t) => { yuru(p, t, 1.6, 1); p.don = 0.5; p.goz = { tip: 'acik', bak: [0.6, -0.2] }; } });
  }, (ctx, t) => pikselYazi(ctx, 'SANAYİ ŞUBESİ', 540, 330, 70, '#ffd84a', 'center', '#2a2440')),
  // 3 — "Orada bir tane Serpil miydi, Serda mıydı bir abla."
  sahne(4.42, 7.33, KAM_BANKA, function (ctx, t) { this.p = banka(ctx, t, { abla: (p, t) => { gulumse(p, 0.8); p.elB = [0.9, 1.6]; p.elAciB = derece(-20); }, nur: (p, t) => { p.don = 0.6; } }); },
    function (ctx, t) { const ad = t < 6.1 ? 'SERPİL?' : 'SERDA?'; pikselYazi(ctx, ad, 760, 420 - 10 * Math.sin(t * 4), 74, '#ffd84a', 'center', '#2a2440'); if (t > 6.1) pikselYazi(ctx, 'SERPİL?', 300, 330, 52, '#8a86a0', 'center', '#2a2440'); }),
  // 4 — "Abla, bana bir tane hesap açar mısın?"
  sahne(7.33, 10.1, KAM_IKI, function (ctx, t) { banka(ctx, t, { abla: (p, t) => { gulumse(p, 0.7); p.goz = { tip: 'acik', bak: [-0.8, 0.1] }; }, nur: (p, t) => { p.elB = [1.25, 1.2]; p.elAciB = derece(-30); gulumse(p, 0.4); } }); }),
  // 5 — "Bizim Erdal abi var ya, onda şoför olarak yola gideceğim."
  sahne(10.1, 14.22, KD(560, 860, 1000, 1.1, 0.04), function (ctx, t) {
    izoYol(ctx, t, t > 12.3 ? 1 : 0);
    const [ex, ey] = izo(540, 520, 520, 760, 0), [nx, ny] = izo(540, 520, 760, 760, 0);
    kisiCiz(ctx, t, 'erdal', ex, ey, 100, 0.9, [], { ayar: (p, t) => { p.don = 0.3; gulumse(p, 0.9); p.goz = { tip: 'mutlu' }; p.elB = t < 12.2 ? [1.6, 0.4] : [1.4, -1.4]; p.elAciB = derece(t < 12.2 ? -60 : -150); } });
    kisiCiz(ctx, t, 'nurullah', nx, ny, 88, 0.3, [], { ayar: (p, t) => { p.don = -0.2; gulumse(p, 0.8); if (t > 12.2) { const s = Math.sin(t * 5) * 0.25; p.elA = [-0.75 + s * 0.3, 1.3 + s]; p.elB = [0.75 + s * 0.3, 1.3 - s]; p.elTipA = p.elTipB = 'yumruk'; p.esyaB = (c, el, R) => direksiyon(c, [el[0] - 0.75 * R, el[1]], R); p.goz = { tip: 'mutlu' }; } } });
  }, function (ctx, t) { pikselYazi(ctx, 'ERDAL ABİ', 330, 380, 64, '#ffffff', 'center', '#2a2440'); if (t > 12.3) sfxYazi(ctx, 'DIIT!', 800, 520, 110, -0.12, yumusakGeriAt(aralik(t, 12.3, 12.6))); }),
  // 6 — "Maaş hesabı açtırmaya gittim." (ara kart)
  sahne(14.22, 16.45, u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 }), function (ctx, t) { araKartZemin(ctx, t); paraYagmuru(ctx, t, 14.2); },
    (ctx, t) => { pikselYazi(ctx, 'MAAŞ', 540, 820, 150 * yumusakGeriAt(aralik(t, 14.3, 14.6)), '#ffd84a', 'center', '#2a1450'); pikselYazi(ctx, 'HESABI', 540, 990, 120 * yumusakGeriAt(aralik(t, 14.5, 14.8)), '#ffffff', 'center', '#2a1450'); }),
  // 7 — "Tabii, hemen kimliğinizi alayım." / "Aldı kimliğimi, işlemlerimi yaptı."
  sahne(16.45, 21.6, KAM_IKI, function (ctx, t) {
    this.p = banka(ctx, t, {
      abla: (p, t) => { gulumse(p, 0.7); if (t < 17.8) { p.elB = [-0.2, 1.9]; } else if (t < 18.5) { p.elA = [-1.3, 1.5]; p.esyaA = kimlikEl; } else { const s = Math.sin(t * 22); p.elA = [-0.5, 2.55 + 0.06 * s]; p.elB = [0.4, 2.55 - 0.06 * s]; p.elTipA = p.elTipB = 'yumruk'; p.goz = { tip: 'acik', bak: [0.4, 0.4] }; } },
      nur: (p, t) => { if (t < 17.8) { p.elB = [1.45, 0.9]; p.elTipB = 'yumruk'; p.esyaB = kimlikEl; } gulumse(p, 0.4); },
    });
  }, function (ctx, t) { if (t < 18.4) balon(ctx, this.k, kafaDunya(this.p[0], 0, -1.1), -300, -110, yumusakGeriAt(aralik(t, 16.55, 16.85)), c => kimlikCiz(c, 0, 0, 1.4), 420, 240); else if (t < 21.4) sfxYazi(ctx, 'TIK TIK', 760, 470, 80, 0.08, 1 + 0.06 * Math.sin(t * 20)); }),
  // 8 — "Bir baktım, bir iki üç dakika sürdü. İmzamı attım."
  sahne(21.6, 25.4, KAM_BANKA, function (ctx, t) {
    this.p = banka(ctx, t, { saat: 1, abla: (p, t) => { const s = Math.sin(t * 22); p.elA = [-0.5, 2.55 + 0.06 * s]; p.elB = [0.4, 2.55 - 0.06 * s]; p.elTipA = p.elTipB = 'yumruk'; },
      banko: c => { if (t > 24.3) { const [x, y] = izo(BX, BY, 260, 440, 348); evrakCiz(c, x, y - 6, 0.6, 1.0, false); } },
      nur: (p, t) => { if (t > 24.3) { p.elB = [1.35, 0.95 + 0.06 * Math.sin(t * 18)]; p.elTipB = 'yumruk'; p.goz = { tip: 'acik', bak: [0.5, 0.6] }; } else p.goz = { tip: 'yari', bak: [0.3, -0.6] }; } });
  }, function (ctx, t) { const dk = t < 22.5 ? '1 DK' : t < 23.4 ? '2 DK' : '3 DK'; if (t < 24.3) pikselYazi(ctx, dk, 400, 360, 90, '#ffffff', 'center', '#2a2440'); else sfxYazi(ctx, 'İMZA!', 330, 520, 100, -0.1, yumusakGeriAt(aralik(t, 24.4, 24.7))); }),
  // 9 — "Ancak bu arada beni bu mobil bankacılık var ya, ona yönlendirmeye çalışıyor."
  sahne(25.4, 31.95, KAM_BANKA, function (ctx, t) {
    this.p = banka(ctx, t, { abla: (p, t) => { gulumse(p, 0.9); p.elB = [0.9, -0.3 + 0.1 * Math.sin(t * 3)]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; p.elA = [-1.2, 1.4 + 0.2 * Math.sin(t * 4)]; p.elAciA = derece(-30); } },
      ) ; }, function (ctx, t) { pikselYazi(ctx, 'MOBİL', 540, 330, 80, '#6ad0ff', 'center', '#2a2440'); pikselYazi(ctx, 'BANKACILIK', 540, 420, 80, '#6ad0ff', 'center', '#2a2440'); }),
  // 10 — "Dedi ki: 'İşcep kullanıyor musun Nurullah Bey?'"
  sahne(31.95, 35.6, KAM_ABLA, function (ctx, t) { this.p = banka(ctx, t, { abla: (p, t) => { gulumse(p, 0.9); p.elB = [0.9, -0.2]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; p.kas = { yuk: 0.6, kiz: 0 }; } }); },
    function (ctx, t) { balon(ctx, this.k, kafaDunya(this.p[0], -0.4, 0.3), -170, -330, yumusakGeriAt(aralik(t, 32.1, 32.4)), telBalon(true), 460, 280); }),
  // 11 — "Ben dedim herhalde mühim bir evrak vereceğim, hani kaybetmeyeyim diye."
  sahne(35.6, 40.2, KAM_NUR, function (ctx, t) { this.p = banka(ctx, t, { nur: (p, t) => { p.goz = { tip: 'acik', bak: [0.5, -0.6] }; p.kas = { yuk: 0.7, kiz: 0.1 }; p.elB = [0.35, 0.05]; p.elTipB = 'yumruk'; } }); },
    function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p[1], 0.6, -1.4)); dusunceBulutu(ctx, x + 210, y - 260, 520, 420, [x + 40, y - 40], yumusakGeriAt(aralik(t, 35.8, 36.2)), c => { evrakCiz(c, 0, -10, 1.15, -0.06, true); }); if (t > 37.0) pikselYazi(ctx, 'MÜHİM EVRAK!', 640, 360, 70, '#ffd84a', 'center', '#2a2440'); }),
  // 12 — "Abla, dedim, iç cebe koyacağım da…"
  sahne(40.2, 43.0, KAM_NUR, function (ctx, t) { this.p = banka(ctx, t, { nur: (p, t) => { p.goz = { tip: 'acik', bak: [0.7, 0] }; p.elA = [-0.35, 0.95]; p.elTipA = 'yumruk'; p.elB = [0.45, 0.9]; p.elTipB = 'yumruk'; p.esyaB = evrakEl; gulumse(p, 0.5); } }); },
    function (ctx, t) { pikselYazi(ctx, 'İÇ CEP', 840, 1180, 80, '#ffd84a', 'center', '#2a2440'); pikselYazi(ctx, '←', 840 - 170 - 14 * Math.sin(t * 8), 1180, 90, '#ffd84a', 'center', '#2a2440'); }),
  // 13 — "…bu yırtık." (yakın çekim)
  sahne(43.0, 46.45, u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 }), function (ctx, t) { icCepYakin(ctx, t, 43.0); },
    (ctx, t) => { if (t > 43.5) sfxYazi(ctx, 'YIRTIK!', 540, 470, 140, -0.1, yumusakGeriAt(aralik(t, 43.5, 43.8)), '#ff5a5a'); if (t > 44.0) pikselYazi(ctx, 'HÜÜP!', 760, 1560, 80, '#ffffff', 'center', '#2a2440'); }),
  // 14 — "Nurullah Bey, sen ne yapıyorsun? Deli misin sen?"
  sahne(46.45, 51.0, KAM_ABLA, function (ctx, t) { this.p = banka(ctx, t, { abla: (p, t) => { p.goz = { tip: 'acik', bak: [-0.8, 0.1] }; p.kas = { yuk: 1, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.3 }; p.elA = [-1.5, -0.6]; p.elB = [1.5, -0.6]; p.elAciA = derece(-150); p.elAciB = derece(150); } }); },
    function (ctx, t) { const k = kafaDunya(this.p[0], -0.4, 0.3); if (t < 49.5) balon(ctx, this.k, k, -120, -360, yumusakGeriAt(aralik(t, 46.6, 46.9)), yazBalon(['SEN NE', 'YAPIYORSUN?!'], 56), 600, 260); else balon(ctx, this.k, k, -120, -360, yumusakGeriAt(aralik(t, 49.6, 49.9)), yazBalon(['DELİ MİSİN', 'SEN?!'], 60), 520, 260); terle(ctx, this.k, this.p[0], t, 46.7); }),
  // 15 — "Ben onu sormuyorum. Mobil bankacılık mı kullanıyorsun?"
  sahne(51.0, 54.9, KAM_IKI, function (ctx, t) { this.p = banka(ctx, t, {
      abla: (p, t) => { p.kas = { yuk: 0.8, kiz: 0.4 }; p.elB = [0.95, -0.5 + 0.12 * Math.sin(t * 9)]; p.elTipB = 'yumruk'; p.esyaB = telefonEl; p.elA = [-1.0, 1.6]; },
      nur: (p, t) => { p.goz = { tip: 'yari', bak: [0.6, 0.2] }; gulumse(p, 0.6); p.elA = [-0.85, -1.2]; p.elAciA = derece(-150); p.yanakKizar = 1; } }); },
    function (ctx, t) { balon(ctx, this.k, kafaDunya(this.p[0], -0.4, 0.3), -330, -120, yumusakGeriAt(aralik(t, 51.1, 51.4)), yazBalon(['MOBİL', 'BANKACILIK!'], 58), 520, 260); const [x, y] = ekrana(this.k, kafaDunya(this.p[1], 0, 0)); damla(ctx, x - 90, y - 60 + 20 * ((t * 0.8) % 1), 30, '#8fd3f4', 1); }),
  // 16 — "Bunların hepsi yaşanabiliyor."
  sahne(54.9, 57.25, KAM_KAFE, function (ctx, t) { kafeAnlatici(ctx, t, (p, t) => { p.goz = { tip: 'mutlu' }; gulumse(p, 1); p.elA = [-1.2, 1.5]; p.elB = [1.2, 1.5]; p.elAciA = derece(-40); p.elAciB = derece(40); }); }),
];
