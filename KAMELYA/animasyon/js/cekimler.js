// KAMELYA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (Cem). Herkesin ağzı yalnız kendi sözünde oynar (Cem, komutan, uzman çavuş, kazıcı asker); anlatımda ağızlar kapalı.
const CEM_S = [[4.8, 7.5], [18.6, 20.1], [23.86, 24.8], [33.62, 35.0], [46.48, 47.0], [48.66, 49.6], [53.52, 55.0], [88.9, 90.0], [91.0, 93.1], [93.6, 94.2], [94.98, 95.7], [96.42, 97.8], [99.3, 101.3], [104.16, 106.8], [107.96, 110.6], [112.28, 113.1], [119.5, 120.3]];
const KOM_S = [[16.96, 18.1], [20.24, 23.7], [32.86, 33.3], [39.48, 41.2], [42.34, 44.8], [47.2, 48.3], [56.68, 60.4], [90.14, 90.7], [93.24, 93.58], [94.34, 94.9], [95.76, 96.25], [97.88, 99.0], [115.24, 115.8], [116.16, 119.04], [120.56, 124.2]];
const CVS_S = [[76.18, 79.3], [79.52, 84.96]];
const KAZ_S = [[106.84, 107.9]];
const agizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const yuzHareket = (p, t, k = 0.8) => { const i = kareNo(t); p.basEgim = YUZ.egim[i] * k; p.basY = YUZ.egik[i] * k; p.kirp = YUZ.kirp[i] === '1'; };
const ayakta = (K, x, zemin, R, t, faz, L, bak) => { const p = kisi(x, zemin, R, t, faz); Object.assign(p, { agiz: agizL(t, L || [], { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: bak || [0, 0] }, kas: { yuk: 0.2, kiz: 0 } }); return p; };
const hazirol = p => { p.elA = [-0.95, 3.2]; p.elB = [0.95, 3.2]; p.elTipA = p.elTipB = 'acik'; };
const ter = (ctx, k, p, t, t0) => { const [x, y] = ekrana(k, kafaDunya(p, 0.95, -0.4)); damla(ctx, x, y + 26 * ((t * 0.8) % 1), 24 * k.z, '#8fd3f4', belir(t, t0)); };
function sahne(a, b, kam, ciz, ek) {
  return { a, b, kam, dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.k = k; ciz.call(this, ctx, t); ctx.restore(); }, arayuz: ek || (() => { }) };
}
// ---------------------------------------------------------------- koşu: avluda sıra hâlinde koşan askerler (yerinde koşu + yavaş kayma)
const KOSU = ['asker1', 'asker2', 'asker3', 'asker1', 'asker2', 'asker3', 'asker1'];
function kosanlar(ctx, t, cemX) {
  const L = [];
  KOSU.forEach((ad, i) => { const x = ((i * 300 + t * 120) % 2100) - 400; L.push([ad, x, i]); });
  if (cemX !== undefined) L.push(['cem', cemX, 9]);
  L.sort((a, b) => (a[0] === 'cem') - (b[0] === 'cem') || a[1] - b[1]);
  for (const [ad, x, i] of L) {
    const p = kisi(x, 1720, ad === 'cem' ? 84 : 78, t, i); yuru(p, t + i * 0.3, 2.2, 1);
    p.elA = [-0.9, 2.1 + 0.3 * Math.sin(t * 13.8 + i)]; p.elB = [0.9, 2.1 - 0.3 * Math.sin(t * 13.8 + i)]; p.elTipA = p.elTipB = 'yumruk';
    Object.assign(p, { goz: { tip: 'yari', bak: [0.6, 0] }, kas: { yuk: 0.5, kiz: 0 }, agiz: { acik: 0.15, sekil: 'O' }, don: 0.4 });
    if (ad === 'cem') { p.agiz = agizL(t, CEM_S, { acik: 0.12, sekil: 'O' }); p.goz = { tip: 'acik', bak: [0, 0.05] }; p.kas = { yuk: 0.8, kiz: 0 }; p.don = 0; this.cem = p; }
    insanCiz(ctx, KARAKTER[ad], p, t);
  }
}
// ---------------------------------------------------------------- amfi: komutan tahtada, askerler sıralarda (Cem önde ortada)
function amfiCiz(ctx, t, o = {}) {
  amfi(ctx, t); tahtaYazi(ctx, [['FIRINCI?', 9.5], ['PASTACI?', 11.3], ['BOYACI?', 12.7], ['MÜTEAHHİT?', 14.15]], t);
  const k = ayakta(KARAKTER.komutan, 930, AMF.zemin, 90, t, 0.6, KOM_S, [-0.6, 0.2]); k.don = -0.3;
  kolProgrami(k, t, [[9.4, 15.0, [-1.6, 0.0], null, -40, null, 'isaret']]);
  if (o.kom) o.kom(k, t);
  insanCiz(ctx, KARAKTER.komutan, k, t);
  const S = [['asker1', 90, 1.1], ['cem', 290, 0.3], ['asker3', 490, 2.1], ['asker2', 690, 1.7]];
  const ps = S.map(([ad, x, f]) => { const p = oturan(x, AMF.sira + 20, 74, t, f); Object.assign(p, { goz: { tip: 'acik', bak: [0.5, -0.4] }, kas: { yuk: 0.2, kiz: 0 }, agiz: { acik: 0, gulum: 0.1 } }); p.elA = [-0.7, 1.8]; p.elB = [0.7, 1.8]; p.elTipA = p.elTipB = 'acik'; return p; });
  const c = ps[1]; c.agiz = agizL(t, CEM_S, { acik: 0, gulum: 0.2 }); yuzHareket(c, t);
  if (o.cem) o.cem(c, t);
  ps.forEach((p, i) => insanCiz(ctx, KARAKTER[S[i][0]], p, t));
  siraOn(ctx, -40, 800);
  this.kom = k; this.cem = c;
}
const elKaldir = (p, t, a, b) => kolProgrami(p, t, [[a, b, null, [0.95, -2.5], null, 0, null, 'acik']]);
// ---------------------------------------------------------------- ofis: komutan masada oturur, Cem ayakta (ya da oturur)
function ofisCiz(ctx, t, o = {}) {
  ofis(ctx, t); sandalyeArkaO(ctx, 640);
  const k = oturan(640, OFS.oturak, 92, t, 0.6);
  Object.assign(k, { agiz: agizL(t, KOM_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [-0.7, 0.05] }, kas: { yuk: 0.2, kiz: 0.1 }, don: -0.25 });
  yuzHareket(k, t, 0.6); k.elA = [-0.9, 1.95]; k.elB = [0.9, 1.95]; k.elTipA = k.elTipB = 'acik';
  let c;
  if (o.otur) { c = oturan(220, OFS.oturak, 92, t, 0.3); c.elA = [-0.75, 3.05]; c.elB = [0.75, 3.05]; }
  else { c = kisi(220, OFS.zemin, 92, t, 0.3); hazirol(c); }
  Object.assign(c, { agiz: agizL(t, CEM_S, { acik: 0, gulum: 0.1 }), goz: { tip: 'acik', bak: [0.7, 0.05] }, kas: { yuk: 0.3, kiz: 0 }, don: 0.3 });
  yuzHareket(c, t);
  if (o.ayar) o.ayar(k, c, t);
  insanCiz(ctx, KARAKTER.komutan, k, t); ofisMasa(ctx);
  if (o.otur) { ctx.beginPath(); ctx.roundRect(90, OFS.oturak - 10, 260, 40, 12); boya(ctx, '#4a3a32', KONTUR, 6); }
  insanCiz(ctx, KARAKTER.cem, c, t);
  this.kom = k; this.cem = c;
}
const ofisCekim = (a, b, kam, o, ek) => sahne(a, b, kam, function (ctx, t) { ofisCiz.call(this, ctx, t, o); }, ek);
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 520, h = 180) { if (olcek <= 0.01) return; const [x, y] = ekrana(k, kaynak); konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.25, y + dy * 0.25, olcek, icerik); }
const bak2 = (t, a, b, h) => { const i = Math.floor((t - a) / h); return t < a || t > b ? null : i % 2 === 0; };

// ---------------------------------------------------------------- çekimler
const CEKIMLER = [
  // S1 — "İlk 3 gün bizi bir koşturdular. Ömrümde böyle koşma görmedim. Sürekli koşuyorum."
  sahne(0, 4.75, KD(540, 1330, 1000, 0.92, 0.03), function (ctx, t) { avlu(ctx, t); kosanlar.call(this, ctx, t); }, (ctx, t) => kart(ctx, 540, 250, 560, 150, '#5a6a40', 'KAMELYA', null, belir(t, 0.15), -2)),
  // S2 — Cem koşarken: "Dedim, ***, bundan acilen kurtulmam lazım."
  sahne(4.75, 7.75, KD(540, 1250, 1000, 1.35, 0.02), function (ctx, t) { avlu(ctx, t); kosanlar.call(this, ctx, t, 540); }, function (ctx, t) { ter(ctx, this.k, this.cem, t, 4.9); }),
  // S3 — amfi: "Fırıncı var mı?" · "Pastacı var mı?" · "Boyacı var mı?" (koşmayayım diye el kaldırıyor)
  sahne(7.75, 14.1, KD(540, 1100, 980, 0.98, 0.03), function (ctx, t) { amfiCiz.call(this, ctx, t, { cem: (c, t) => { elKaldir(c, t, 10.4, 11.3); elKaldir(c, t, 11.95, 12.75); elKaldir(c, t, 13.3, 14.1); c.agiz.gulum = 0.6; } }); }),
  // S4 — "Müteahhit var mı?" · Bir baktım, benim elim havada tek. · "Nerede müteahhitsin oğlum sen?"
  sahne(14.1, 18.5, KD(480, 1100, 980, 1.15, 0.03), function (ctx, t) { amfiCiz.call(this, ctx, t, { cem: (c, t) => { elKaldir(c, t, 14.3, 18.5); c.goz = { tip: 'acik', bak: [-0.6, 0] }; }, kom: (k, t) => { k.goz = { tip: 'yari', bak: [-0.8, 0.3] }; k.kas = { yuk: -0.2, kiz: 0.5 }; } }); }),
  // S5 — "Babamın yanında, komutanım." · "Cem, bize bir kamelya yapılacak. Yapar mısın?" · "Emredersiniz komutanım!"
  sahne(18.5, 24.9, KD(600, 1080, 990, 1.1, 0.03), function (ctx, t) { amfiCiz.call(this, ctx, t, { cem: (c, t) => { c.goz = { tip: 'acik', bak: [0.8, -0.3] }; if (t > 23.8) { c.y -= 40 * gecis(t, 23.8, 24.2); kolProgrami(c, t, [[23.8, 24.9, null, [0.55, -1.0], null, -30, null, 'acik']]); } }, kom: (k, t) => { k.goz = { tip: 'acik', bak: [-0.8, 0.3] }; kolProgrami(k, t, [[20.3, 23.7, [-1.5, 1.0], null, -20, null, 'acik']]); } }); }),
  // S6 — "Koşturmasınlar diye bir kamelya çizdim: önünde ışıklar, süs havuzları, ses sistemleri, yanlarında mangallar."
  sahne(24.9, 31.9, KD(540, 960, 960, 1.0, 0.04), function (ctx, t) { ctx.fillStyle = '#8a6a48'; ctx.fillRect(-700, -700, W + 1400, H + 1400); projeKagit(ctx, 540, 900, 1.35, t, 'suslu', [25.9, 27.6, 28.7, 29.6, 30.6]); }),
  // S7 — odasında: "Ne oldu?" · "Komutanım, projeyi çizdim." · eline aldı: projeye bakıyor, bana bakıyor…
  ofisCekim(31.9, 39.0, KD(480, 1150, 1000, 1.0, 0.03), { ayar: (k, c, t) => {
    kolProgrami(c, t, [[31.9, 35.3, null, [1.5, 1.2], null, 0, null, 'yumruk']]); if (t < 35.2) c.esyaB = eldeProje('suslu');
    if (t > 35.3) { k.elA = [-1.0, 0.3]; k.elB = [1.0, 0.3]; k.elTipA = k.elTipB = 'yumruk'; const p = bak2(t, 35.6, 38.9, 0.62); if (p !== null) k.goz = { tip: 'acik', bak: p ? [0, 0.7] : [-0.8, 0] }; }
  } }, function (ctx, t) { if (t > 35.3) { const [x, y] = ekrana(this.k, [this.kom.x, this.kom.y + 0.6 * this.kom.R]); projeKagit(ctx, x, y + 40, 0.32 * this.k.z, t, 'suslu'); } }),
  // S8 — Güldü. "Sen ne olduğunu biliyor musun?" · "Kanyon mu lan burası? *** git, adam gibi bir şey çiz getir!"
  ofisCekim(39.0, 45.0, KD(560, 1100, 1000, 1.15, 0.03), { ayar: (k, c, t) => {
    if (t < 39.5) gul(k, t, 0.8);
    if (t > 42.2) { k.kas = { yuk: -0.5, kiz: 1 }; kolProgrami(k, t, [[42.3, 45.0, [-1.6, 0.8], null, -60, null, 'isaret']]); }
    c.goz = { tip: 'acik', bak: [0.8, -0.05] }; c.agiz = { acik: 0, gulum: 0 };
  } }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.cem, 0, 0)); if (t > 41.3 && t < 42.4) sfxYazi(ctx, '…', x + 120, y - 160, 70, 0, belir(t, 41.3), '#ffffff'); }),
  // S9 — 4 direk çizdim, üstüne çatı. · "Buyurun komutanım." · "Aferin oğlum, bu olur." · "Tamam komutanım."
  ofisCekim(45.0, 50.4, KD(480, 1150, 1000, 1.0, 0.03), { ayar: (k, c, t) => {
    if (t > 46.4) { k.elA = [-1.0, 0.3]; k.elB = [1.0, 0.3]; k.elTipA = k.elTipB = 'yumruk'; k.goz = { tip: 'mutlu' }; k.agiz.gulum = 0.8; }
    if (t > 47.2 && t < 48.4) kolProgrami(k, t, [[47.2, 48.4, null, [1.4, 0.2], null, 0, null, 'bas']]);
    c.agiz.gulum = 0.6;
  } }, function (ctx, t) { if (t < 46.5) projeKagit(ctx, 540, 640, 0.75, t, 'sade', [45.0], belir(t, 45.0) * (1 - gecis(t, 46.2, 46.5))); else { const [x, y] = ekrana(this.k, [this.kom.x, this.kom.y + 0.6 * this.kom.R]); projeKagit(ctx, x, y + 40, 0.32 * this.k.z, t, 'sade'); } }),
  // S10 — "Hemen geri gittik. İnşaat ustası var mı? Baktım, 2 tane cevval çocuk seçtim. Bunlar cengaver, bunlar yapar."
  sahne(50.4, 55.1, KD(560, 1220, 1000, 1.0, 0.03), function (ctx, t) {
    avlu(ctx, t);
    const S = [['asker1', 520], ['asker3', 700], ['asker2', 880], ['asker1', 1060]];
    S.forEach(([ad, x], i) => { const p = kisi(x, 1720, 88, t, i); hazirol(p); Object.assign(p, { goz: { tip: 'acik', bak: [-0.6, 0] }, agiz: { acik: 0, gulum: 0.2 } }); if ((i === 1 || i === 2) && t > 52.0) { p.y -= 20 * gecis(t, 52.0 + i * 0.3, 52.4 + i * 0.3); p.kas = { yuk: 0.6, kiz: 0 }; p.agiz.gulum = 0.7; } insanCiz(ctx, KARAKTER[ad], p, t); });
    const c = ayakta(KARAKTER.cem, 230, 1720, 96, t, 0.3, CEM_S, [0.8, 0]); c.don = 0.3; yuzHareket(c, t);
    kolProgrami(c, t, [[51.4, 55.1, null, [1.7, 0.6], null, 70, null, 'isaret']]); insanCiz(ctx, KARAKTER.cem, c, t);
  }, (ctx, t) => rozet(ctx, 760, 420, 'CENGAVER', '#c0644e', belir(t, 53.9), -3, 1)),
  // S11 — bölük komutanı: "Cem, bölüğün tuvaletinin anahtarını sana veriyorum. Olası bir denetlemede hemen aç."
  ofisCekim(55.1, 60.4, KD(480, 1150, 1000, 1.0, 0.03), { ayar: (k, c, t) => {
    kolProgrami(k, t, [[57.4, 60.4, [-2.2, 0.9], null, 0, null, 'yumruk']]); if (t > 57.6) k.esyaA = eldeAnahtar;
    if (t > 58.8) { kolProgrami(c, t, [[58.8, 60.4, null, [1.6, 1.2], null, 0, null, 'acik']]); c.agiz.gulum = 0.8; c.goz = { tip: 'mutlu' }; }
  } }),
  // S12 — tuvalet: "Bir tane sıçan yok. Pırıl pırıl." · "Gidiyorum, yatıyorum orada." · "Böyle bir göbek yaptım."
  sahne(60.4, 67.7, KD(560, 1150, 990, 1.0, 0.03), function (ctx, t) {
    tuvalet(ctx, t);
    const uyku = t > 64.5 && t < 65.8;
    const c = t < 64.5 ? kisi(kar(1200, 560, yumusak(aralik(t, 63.4, 64.5))), WC.zemin, 92, t, 0.3) : oturan(560, WC.zemin - 120, 92, t, 0.3);
    if (t < 64.5 && t > 63.4) yuru(c, t, 1.6, 1 - aralik(t, 64.2, 64.5));
    Object.assign(c, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: uyku ? 'kapali' : 'acik', bak: [-0.3, 0] }, kas: { yuk: 0.3, kiz: 0 } });
    if (t >= 64.5) { c.bacak = { oturma: true }; c.basEgim = uyku ? 14 : 0; c.elA = [-0.6, 2.6]; c.elB = [0.6, 2.6]; c.elTipA = c.elTipB = 'acik'; }
    if (t > 65.8) { c.goz = { tip: 'mutlu' }; c.agiz.gulum = 0.9; c.elA = [-0.5, 2.3]; c.elB = [0.5, 2.3]; c.onKol = (ctx, R) => { ctx.beginPath(); ctx.ellipse(0, 2.3 * R, 1.05 * R * (1 + 0.15 * yumusak(aralik(t, 65.8, 67.0))), 0.75 * R, 0, 0, Math.PI * 2); boya(ctx, KARAKTER.cem.ust.renk, KONTUR, LW); }; }
    if (t > 60.4 && t < 63.4) c.x = 1300;
    insanCiz(ctx, KARAKTER.cem, c, t); this.cem = c;
  }, function (ctx, t) {
    for (let k = 0; k < 6; k++) isilti(ctx, 140 + k * 170, 500 + (k % 2) * 300, 34, belir(t, 62.8) * (0.5 + 0.5 * Math.sin(t * 3 + k)));
    if (t > 64.6 && t < 65.8) { const [x, y] = ekrana(this.k, kafaDunya(this.cem, 0.8, -1.0)); sfxYazi(ctx, 'Zzz', x + 40, y - 40 - 30 * ((t * 0.6) % 1), 60, -8, belir(t, 64.7), '#9ab8e8'); }
  }),
  // S13 — "Sizin bölükte bir uzman çavuş var. O adamla muhatap olmayın. Adam psikopatın kralı."
  sahne(67.7, 73.8, KD(600, 1150, 1000, 1.05, 0.025), function (ctx, t) {
    santiye(ctx, t, 0);
    const v = ayakta(KARAKTER.cavus, 640, SNT.zemin, 100, t, 0.6, [], [0, 0.05]); v.kas = { yuk: -0.6, kiz: 1 }; v.agiz = { acik: 0, gulum: -0.5 };
    v.elA = [-0.55, 2.0]; v.elB = [0.55, 2.0]; v.elTipA = v.elTipB = 'yumruk'; insanCiz(ctx, KARAKTER.cavus, v, t);
  }, (ctx, t) => { kart(ctx, 540, 300, 600, 150, '#3a4a2a', 'UZMAN ÇAVUŞ', null, belir(t, 69.2), -2); rozet(ctx, 540, 470, 'MUHATAP OLMAYIN!', '#e0443a', belir(t, 70.8), 2, 0.9); }),
  // S14 — "Bir gün uykuyu aldım, kapıyı açtım, göz göze geldik." · Çavuş: "Kamelya bitiyor. Ben de buralarda yatıyorum."
  sahne(73.8, 79.45, KD(620, 1150, 1000, 1.0, 0.03), function (ctx, t) {
    wcDis(ctx, t, yumusak(aralik(t, 74.8, 75.4)));
    if (t > 75.0) { const c = kisi(560, SNT.zemin, 84, t, 0.3); hazirol(c); Object.assign(c, { goz: { tip: 'genis', bak: [0.8, 0] }, kas: { yuk: 0.8, kiz: 0 }, agiz: { acik: 0, gulum: -0.3 } }); insanCiz(ctx, KARAKTER.cem, c, t); this.cem = c; }
    const v = ayakta(KARAKTER.cavus, 900, SNT.zemin + 60, 100, t, 0.6, CVS_S, [-0.8, 0]); v.don = -0.3; v.kas = { yuk: -0.6, kiz: 1 };
    v.elA = [-0.55, 2.0]; v.elB = [0.55, 2.0]; v.elTipA = v.elTipB = 'yumruk'; insanCiz(ctx, KARAKTER.cavus, v, t); this.v = v;
  }),
  // S15 — "Mimar bey, o kamelya bittiğinde seni bir ***. Her adımı duyduğunda ***."
  sahne(79.45, 85.4, KD(820, 1040, 1080, 1.5, 0.03), function (ctx, t) {
    wcDis(ctx, t, 1);
    const c = kisi(560, SNT.zemin, 84, t, 0.3); hazirol(c); Object.assign(c, { goz: { tip: 'genis', bak: [0.8, 0] }, kas: { yuk: 0.9, kiz: 0 }, agiz: { acik: 0.08, sekil: 'O', gulum: -0.4 } }); insanCiz(ctx, KARAKTER.cem, c, t); this.cem = c;
    const v = ayakta(KARAKTER.cavus, 900, SNT.zemin + 60, 100, t, 0.6, CVS_S, [-0.8, 0]); v.don = -0.3; v.kas = { yuk: -0.7, kiz: 1 };
    kolProgrami(v, t, [[79.6, 85.4, [-1.7, 0.6], null, -60, null, 'isaret']]); insanCiz(ctx, KARAKTER.cavus, v, t);
  }, function (ctx, t) { ter(ctx, this.k, this.cem, t, 80.5); }),
  // S16 — "Dedim ki: Cem, düşün, bunlar seni ***." (düşünce bulutu)
  sahne(85.4, 87.7, KD(560, 1050, 1080, 1.6, 0.02), function (ctx, t) { wcDis(ctx, t, 1); const c = kisi(560, SNT.zemin, 84, t, 0.3); hazirol(c); korku(c, t, [0, 0.1]); c.basEgim = 0; insanCiz(ctx, KARAKTER.cem, c, t); this.cem = c; }, function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.cem, 0, -1.4)); dusunceBulutu(ctx, x + 60, y - 200, 340, 240, [x, y], belir(t, 85.6), c => { yaziKonturlu(c, 'CEM,', 0, -30, 60, '#2e2420', 0); yaziKonturlu(c, 'DÜŞÜN!', 0, 40, 60, '#e0443a', 0); });
  }),
  // S17 — ofis: "Bir maruzatım var." · "Gir, ne var Cem?" · misafir gelecek · çay · çorba · su (ikonlar)
  ofisCekim(87.7, 97.85, KD(480, 1150, 1000, 1.0, 0.025), { ayar: (k, c, t) => {
    kolProgrami(c, t, [[91.0, 97.8, null, [1.5, 0.6], null, 30, null, 'acik']]);
    if (t > 93.2) { k.goz = { tip: 'acik', bak: [-0.8, -0.1] }; k.agiz.gulum = 0.4; }
  } }, function (ctx, t) {
    ikonKart(ctx, 280, 420, 1, belir(t, 93.6) * (1 - gecis(t, 97.4, 97.8)), ikonCay);
    ikonKart(ctx, 540, 380, 1, belir(t, 95.0) * (1 - gecis(t, 97.4, 97.8)), ikonCorba);
    ikonKart(ctx, 800, 420, 1, belir(t, 96.9), ikonSu);
  }),
  // S18 — "Suyu nereden bulup getireceksin oğlum?" · "Siz bana bir müsaade edin, ben suyu bulacağım."
  ofisCekim(97.85, 101.35, KD(560, 1120, 1000, 1.15, 0.03), { ayar: (k, c, t) => {
    if (t < 99.1) { kolProgrami(k, t, [[97.9, 99.1, [-1.5, 0.6], [1.5, 0.6], -30, 30, 'acik', 'acik']]); k.kas = { yuk: 0.6, kiz: 0 }; }
    kolProgrami(c, t, [[99.3, 101.35, null, [0.4, 1.0], null, 0, null, 'acik']]); c.agiz.gulum = 0.5;
  } }),
  // S19 — "Valla bir hafta geze geze geze iki parmak suyu buldum."
  sahne(101.35, 104.1, KD(540, 1200, 1000, 0.95, 0.03), function (ctx, t) {
    santiye(ctx, t, 0);
    const c = kisi(kar(-150, 700, aralik(t, 101.35, 103.4)), 1720, 92, t, 0.3); if (t < 103.4) yuru(c, t, 1.5, 1);
    Object.assign(c, { goz: { tip: 'acik', bak: [0.4, 0.6] }, agiz: { acik: 0, gulum: t > 103.4 ? 0.8 : 0 } }); c.don = 0.3; insanCiz(ctx, KARAKTER.cem, c, t);
    ikiParmakSu(ctx, 850, 1740, 1, t, belir(t, 103.2));
  }),
  // S20 — "Arkadaşlar, ben bir *** yerden bir daha ***." · "Ne yapacağız mimar bey?" · "Bir metre aşağı, yarım metre en!"
  sahne(104.1, 110.7, KD(560, 1180, 1000, 1.0, 0.03), function (ctx, t) {
    santiye(ctx, t, 0.05);
    [['asker3', 720, 1.2], ['asker2', 920, 2.2]].forEach(([ad, x, f], i) => { const p = ayakta(KARAKTER[ad], x, 1720, 88, t, f, i === 0 ? KAZ_S : [], [-0.7, 0]); p.don = -0.3; p.elB = [0.6, 1.9]; p.elTipB = 'yumruk'; p.esyaB = eldeKurek; insanCiz(ctx, KARAKTER[ad], p, t); });
    const c = ayakta(KARAKTER.cem, 300, 1720, 96, t, 0.3, CEM_S, [0.8, 0]); c.don = 0.3; yuzHareket(c, t);
    kolProgrami(c, t, [[104.2, 106.8, [-1.4, 0.7], [1.4, 0.7], -30, 30, 'acik', 'acik'], [108.0, 110.7, null, [1.6, 1.4], null, 110, null, 'isaret']]); insanCiz(ctx, KARAKTER.cem, c, t);
  }, (ctx, t) => olcuKart(ctx, 540, 400, 1.0, belir(t, 108.2))),
  // S21 — "Üç günde şu kadar geldiler." · "Hah, bu tamam, bitmez."
  sahne(110.7, 113.5, KD(640, 1250, 1000, 1.05, 0.03), function (ctx, t) {
    santiye(ctx, t, 0.08 + 0.1 * aralik(t, 110.8, 112.0));
    [['asker3', 700, 1.2], ['asker2', 900, 2.2]].forEach(([ad, x, f]) => { const p = ayakta(KARAKTER[ad], x, 1720, 88, t, f, [], [0, 0.6]); const d = Math.sin(t * 3 + f); p.elA = [-0.2, 1.6 + 0.4 * d]; p.elB = [0.5, 1.6 + 0.4 * d]; p.elTipA = p.elTipB = 'yumruk'; p.esyaB = eldeKurek; p.basEgim = 10; p.goz = { tip: 'yari', bak: [0, 0.8] }; insanCiz(ctx, KARAKTER[ad], p, t); });
    const c = ayakta(KARAKTER.cem, 330, 1720, 96, t, 0.3, CEM_S, [0.8, 0.3]); c.don = 0.3; if (t > 112.2) { c.goz = { tip: 'mutlu' }; c.agiz = agizL(t, CEM_S, { acik: 0, gulum: 0.9 }); }
    kolProgrami(c, t, [[112.2, 113.5, null, [1.4, 0.4], null, 0, null, 'bas']]); insanCiz(ctx, KARAKTER.cem, c, t);
  }),
  // S22 — "Gittim. Otur bakayım." · "Cem, seni bir takdir ediyorum. Bir imreniyorum sana."
  ofisCekim(113.5, 119.4, KD(480, 1150, 1000, 1.0, 0.03), { otur: true, ayar: (k, c, t) => { k.agiz.gulum = 0.5; k.goz = { tip: 'acik', bak: [-0.8, 0.1] }; } }),
  // S23 — "Niye komutanım?" · "Koşmayayım diye Amasya'ya su getiren Ferhat oldun!"
  ofisCekim(119.4, 124.5, KD(480, 1130, 1020, 1.1, 0.03), { otur: true, ayar: (k, c, t) => {
    if (t > 120.5) { k.goz = { tip: 'yari', bak: [-0.8, 0.2] }; k.agiz.gulum = 0.6; kolProgrami(k, t, [[120.6, 124.5, [-1.6, 0.8], null, -60, null, 'isaret']]); }
  } }, (ctx, t) => ferhatKart(ctx, 540, 380, 1.0, t, belir(t, 122.0))),
];
