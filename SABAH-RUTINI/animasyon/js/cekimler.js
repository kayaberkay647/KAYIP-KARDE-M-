// SABAH RUTİNİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// SABAH RUTİNİ — muhabir (kadın sesi) soruyu sorar, genç cevaplar. Röportaj çekimlerinde konuşanın ağzı kendi sesinde oynar;
// hayal (ev) çekimlerinde gencin ağzı kapalı. Üstte oyun göstergeleri: MOD yükselir, en sonda EKONOMİ "NANAY".
const MUH_S = [[0.0, 2.25]];
const GENC_S = [[2.54, 4.24], [4.46, 6.4], [7.6, 9.9], [10.04, 11.3], [11.44, 13.4], [14.24, 15.88], [15.92, 18.46], [19.38, 21.2], [21.6, 23.9]];
const yakin = (x, zemin, R, z = 2.3, ky = 700, zoom = 0.05) => KD(x, zemin - 5.89 * R - 1.3 * R, ky, z, zoom);
function HUD(ctx, t) {
  const mod = sinirla(kar(0.2, 1, aralik(t, 4.4, 18.4)));
  gosterge(ctx, 50, 130, 470, 'MOD', mod, mod > 0.97 ? '#ffd84a' : '#5ae05a', mod > 0.97 ? 'MAX' : String(Math.round(mod * 100)));
  const eko = 0.5 * (1 - aralik(t, 21.7, 23.4));
  gosterge(ctx, 560, 130, 470, 'EKONOMİ', eko, eko < 0.25 ? '#e04a4a' : '#e0b04a', eko < 0.02 ? 'NANAY' : (t > 19.3 ? 'KÖTÜ' : 'İDARE'));
}
function kisiCiz(ctx, t, ad, x, zemin, R, faz, S, o = {}) {
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, { agiz: agizL(t, S, { acik: 0, gulum: 0.35 }), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.3, kiz: 0 } });
  p.elA = [-0.95, 3.0]; p.elB = [0.95, 3.0]; p.elTipA = p.elTipB = 'acik';
  if (konusuyor(t, S)) yuzHareket(p, t, 1.1);
  if (o.ayar) o.ayar(p, t);
  insanCiz(ctx, KARAKTER[ad], p, t);
  return p;
}
// muhabirin mikrofonu (markasız)
const muhabirMik = (c, el, R) => {
  c.save(); c.translate(el[0], el[1]); c.rotate(0.9);
  tup(c, [[0, 0.2 * R], [0, -1.0 * R]], 0.2 * R, '#2a2a30');
  c.beginPath(); c.roundRect(-0.34 * R, -1.75 * R, 0.68 * R, 0.85 * R, 0.3 * R); boya(c, '#d84a3a', KONTUR, LW * 0.8);
  c.restore();
};
const eldeTarak = (c, el, R) => { c.save(); c.translate(el[0], el[1]); c.rotate(-0.2); tup(c, [[0, 0.1 * R], [0, -0.6 * R]], 0.16 * R, '#e07ab0'); c.beginPath(); c.ellipse(0, -0.85 * R, 0.24 * R, 0.32 * R, 0, 0, Math.PI * 2); boya(c, '#f0a0c8', KONTUR, LW * 0.7); c.restore(); };
const SZ = 1560;    // sokakta ayak hizası
const sokakIki = (ctx, t, ayarG) => {
  izoSokak(ctx, t);
  const m = kisiCiz(ctx, t, 'muhabir', 330, SZ, 92, 1.4, MUH_S, { ayar: (p, t) => { p.don = 0.35; p.goz = { tip: 'acik', bak: [0.8, 0] }; p.elB = [1.75, 0.9]; p.elTipB = 'yumruk'; p.esyaB = muhabirMik; p.elA = [-0.6, 2.6]; } });
  const g = kisiCiz(ctx, t, 'genc', 720, SZ, 100, 0.4, GENC_S, { ayar: (p, t) => { p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.7, 0] }; if (ayarG) ayarG(p, t); } });
  return [m, g];
};
const gencYakin = (ctx, t, ayar) => { izoSokak(ctx, t); return kisiCiz(ctx, t, 'genc', 720, SZ, 100, 0.4, GENC_S, { ayar: (p, t) => { p.don = -0.25; p.goz = { tip: 'acik', bak: [-0.6, 0] }; if (ayar) ayar(p, t); } }); };
const KAM_G = yakin(720, SZ, 100, 2.4, 700);

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // 1 — "Sabah uyandığında kendini nasıl hissediyorsun?"
  sahne(0, 2.42, KD(540, 1020, 760, 1.5, 0.05), function (ctx, t) { sokakIki(ctx, t); }),
  // 2 — "Sabah uyandığımda nasıl hissediyorum?"
  sahne(2.42, 4.42, KAM_G, function (ctx, t) { this.g = gencYakin(ctx, t, (p, t) => { p.goz = { tip: 'acik', bak: [0.3, -0.6] }; p.elB = [0.3, -0.05]; p.elTipB = 'yumruk'; p.kas = { yuk: 0.6, kiz: 0.2 }; }); },
    (ctx, t) => { for (let k = 0; k < 3; k++) pikselYazi(ctx, '?', 300 + k * 240, 420 + (k % 2) * 60 + 8 * Math.sin(t * 3 + k), 120, '#ffd84a'); }),
  // 3 — "O yastıktan kafamı kaldırıyorum efendim."
  sahne(4.42, 7.5, KD(380, 700, 900, 1.5, 0.04), function (ctx, t) {
    izoEv(ctx, t, 'yatak'); izoYatak(ctx, 540, 600);
    const kalk = gecis(t, 4.8, 6.0), R = 85, boyun = 640 + 200 * (1 - kalk);
    ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 2400, 600 + 880); ctx.clip();     // kalçadan aşağısı yatağın içinde
    kisiCiz(ctx, t, 'genc', 310 - 30 * (1 - kalk), boyun + 5.89 * R, R, 0.4, [], { ayar: (p, t) => {
      p.basEgim = -62 * (1 - kalk); p.don = -0.1;
      p.goz = kalk < 0.5 ? { tip: 'kapali' } : { tip: 'yari', bak: [0.4, 0] }; p.agiz = { acik: kalk > 0.9 && t > 6.3 && t < 7.0 ? 0.45 : 0, sekil: 'O', gulum: 0.2 };
      p.elA = [-0.9, 2.4]; p.elB = [0.9, 2.4];
      if (t > 6.2) kolProgrami(p, t, [[6.2, 7.4, [-1.25, -1.7], [1.25, -1.7], -170, 170, 'yumruk', 'yumruk']]);
    } });
    ctx.restore();
    yorgan(ctx, 540, 600);
  }, (ctx, t) => { if (t < 5.6) pikselYazi(ctx, 'Z z z', 640, 560 - 20 * Math.sin(t * 2), 80, '#ffffff', 'center', '#1a1430'); }),
  // 4 — "Hani bakıyorum güneşe, 'Evet' diyorum, 'doğdu güneşim.'"
  sahne(7.5, 10.0, KD(560, 900, 900, 1.15, 0.05), function (ctx, t) {
    izoEv(ctx, t, 'yatak'); izoPencere(ctx, t, gecis(t, 7.6, 9.0));
    kisiCiz(ctx, t, 'genc', 520, 1620, 100, 0.4, [], { ayar: (p, t) => { p.don = 0.3; p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 1 }; kolProgrami(p, t, [[8.6, 10.0, [-1.6, -0.7], [1.6, -0.7], -150, 150, 'acik', 'acik']]); } });
  }, (ctx, t) => pikselYazi(ctx, 'DOĞDU GÜNEŞİM!', 540, 420, 82, '#ffd84a', 'center', '#7a3a10')),
  // 5 — "Tık, elimi yüzümü yıkıyorum."
  sahne(10.0, 11.42, KD(560, 900, 860, 1.4, 0.04), function (ctx, t) {
    izoEv(ctx, t, 'banyo'); izoLavabo(ctx, 540, 600);
    kisiCiz(ctx, t, 'genc', 640, 1580, 96, 0.4, [], { ayar: (p, t) => { const s = Math.sin(t * 9); p.goz = { tip: 'kapali' }; p.agiz = { acik: 0, gulum: 0.3 }; p.elA = [-0.45, -0.4 + 0.15 * s]; p.elB = [0.45, -0.4 - 0.15 * s]; p.elAciA = derece(-160); p.elAciB = derece(160); } });
  }, (ctx, t) => { pikselYazi(ctx, 'TIK!', 300, 460, 96, '#8ad8ff'); for (let k = 0; k < 5; k++) damla(ctx, 520 + k * 50, 760 + ((t * 2 + k * 0.3) % 1) * 160, 22, '#8fd3f4', 1); }),
  // 6 — "Güzel bir şarkı, güzel bir banyo."
  sahne(11.42, 14.2, KD(560, 900, 860, 1.4, 0.04), function (ctx, t) {
    izoEv(ctx, t, 'banyo'); izoLavabo(ctx, 540, 600);
    kisiCiz(ctx, t, 'genc', 640, 1580, 96, 0.4, [], { ayar: (p, t) => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.3 + 0.15 * Math.sin(t * 8), sekil: 'O', gulum: 0.6 }; p.basEgim = 8 * Math.sin(t * 3); p.elB = [0.45, 0.55]; p.elTipB = 'yumruk'; p.esyaB = eldeTarak; p.elA = [-1.6, 0.4]; p.elAciA = derece(-110); } });
  }, (ctx, t) => muzikNotalari(ctx, 540, 640, t, belir(t, 11.6))),
  // 7 — "Üstümü başımı giyiniyorum."
  sahne(14.2, 15.9, KD(560, 900, 860, 1.3, 0.04), function (ctx, t) {
    izoEv(ctx, t, 'dolap'); izoGardrop(ctx, 540, 600);
    kisiCiz(ctx, t, 'genc', 640, 1600, 98, 0.4, [], { ayar: (p, t) => { p.goz = { tip: 'acik', bak: [0, 0] }; gulumse(p, 0.8); kolProgrami(p, t, [[14.3, 15.2, [-0.9, -1.4], [0.9, -1.4], -170, 170, 'yumruk', 'yumruk']]); } });
  }, (ctx, t) => { for (let k = 0; k < 6; k++) isilti(ctx, 300 + k * 90, 560 + (k % 2) * 140, 34, belir(t, 15.1) * (0.5 + 0.5 * Math.sin(t * 5 + k))); }),
  // 8 — "Sağlam bir kahvaltı."
  sahne(15.9, 17.15, KD(520, 700, 1020, 1.15, 0.04), function (ctx, t) {
    izoEv(ctx, t, 'mutfak');
    kisiCiz(ctx, t, 'genc', 470, 880, 96, 0.4, [], { ayar: (p, t) => { const s = Math.sin(t * 7); p.goz = { tip: 'mutlu' }; p.agiz = { acik: s > 0 ? 0.25 : 0.05, sekil: 'O', gulum: 0.6 }; p.elB = s > 0 ? [0.35, -0.6] : [0.9, 1.8]; p.elTipB = 'yumruk'; p.elA = [-0.9, 2.2]; } });
    izoMasa(ctx, 540, 600);
  }, (ctx, t) => pikselYazi(ctx, 'SAĞLAM KAHVALTI', 540, 300, 76, '#ffd84a', 'center', '#7a3a10')),
  // 9 — "Modumu yakalıyorum tabii."
  sahne(17.15, 19.32, KAM_G, function (ctx, t) { gencYakin(ctx, t, (p, t) => { p.goz = { tip: 'yari', bak: [-0.5, 0] }; gulumse(p, 0.9); p.kas = { yuk: 0.5, kiz: 0 }; p.elB = [1.3, 0.3]; p.elTipB = 'acik'; p.elAciB = derece(-40); }); },
    (ctx, t) => pikselYazi(ctx, 'MOD: MAX!', 540, 420, 96, '#5ae05a', 'center', '#14401a')),
  // 10 — "Yani bu gidişat çok kötü gidişat efendim."
  sahne(19.32, 21.55, KAM_G, function (ctx, t) { gencYakin(ctx, t, (p, t) => { p.goz = { tip: 'acik', bak: [-0.6, 0.1] }; p.kas = { yuk: 0.7, kiz: 0.5 }; p.basEgim += 6 * Math.sin(t * 5); p.elA = [-1.15, 1.7]; p.elB = [1.15, 1.7]; p.elTipA = p.elTipB = 'acik'; }); }),
  // 11 — "Türkiye'nin ekonomisi nanay." (ara kart)
  sahne(21.55, 24.2, u => ({ hx: 540, hy: 960, sx: 540, sy: 960, z: 1 }), function (ctx, t) { araKartZemin(ctx, t); },
    function (ctx, t) {
      pikselYazi(ctx, 'EKONOMİ DURUMU', 540, 560, 78, '#ffffff');
      // düşen grafik
      ctx.save(); ctx.strokeStyle = '#1a1430'; ctx.lineWidth = 34; ctx.lineJoin = 'miter'; const u = aralik(t, 21.7, 23.2);
      const P = [[200, 760], [380, 820], [520, 780], [700, 1020], [860, 1240]]; const n = 1 + u * (P.length - 1);
      const yol = () => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(P[i][0], P[i][1]); const f = n % 1, i0 = Math.floor(n); if (i0 < P.length && f > 0) ctx.lineTo(kar(P[i0 - 1][0], P[i0][0], f), kar(P[i0 - 1][1], P[i0][1], f)); };
      yol(); ctx.stroke(); ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 18; yol(); ctx.stroke(); ctx.restore();
      if (t > 23.0) pikselYazi(ctx, 'NANAY!', 540, 1060 - 30 * yumusakGeriAt(aralik(t, 23.0, 23.4)), 150, '#ff5a5a', 'center', '#1a1430');
    }),
];
