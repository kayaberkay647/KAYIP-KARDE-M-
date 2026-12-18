// STRES YAPMA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek kadın sesi: teyze kameraya konuşur; ağzı kendi sesiyle oynar.
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const AVUC = (a, b) => [a, b, [-1.35, 1.55], [1.35, 1.55], -40, 40, 'acik', 'acik'];
const PARMAK = (a, b) => [a, b, null, [1.15, 0.35], null, 10, null, 'isaret'];
const GOGUS = (a, b) => [a, b, [-0.15, 1.15], null, 70, null, 'acik', null];
const YATISTIR = (a, b) => [a, b, [-1.15, 2.0], [1.15, 2.0], -80, 80, 'acik', 'acik'];
const YANAK = (a, b) => [a, b, [-0.75, 0.25], [0.75, 0.25], -110, 110, 'acik', 'acik'];
const GOSTER = (a, b) => [a, b, null, [1.35, 0.95], null, 60, null, 'isaret'];
const EL_PLAN = [AVUC(0.5, 5.4), PARMAK(5.8, 8.15), GOGUS(8.25, 9.8), PARMAK(9.85, 11.3), AVUC(11.6, 13.45), PARMAK(13.48, 14.8), YANAK(14.85, 16.5),
  YATISTIR(16.7, 19.05), AVUC(19.2, 21.7), PARMAK(21.75, 23.0), PARMAK(23.1, 25.05), AVUC(25.3, 27.9), PARMAK(27.9, 29.6), AVUC(30.0, 31.85),
  PARMAK(32.3, 33.75), YATISTIR(33.8, 34.85), GOSTER(35.1, 36.2), GOGUS(36.4, 39.15), PARMAK(39.7, 42.05), AVUC(42.1, 44.8)];
const PARMAK_SALLA = [[5.8, 8.15], [9.85, 11.3], [13.48, 14.8], [21.75, 23.0], [23.1, 25.05], [27.9, 29.6], [32.3, 33.75], [39.7, 42.05]];

function teyzePoz(t) {
  const i = kareNo(t), p = oturan(540, ODA.oturak, 104, t, 0.6);
  p.elA = [-0.55, 2.95]; p.elB = [0.55, 2.95];
  kolProgrami(p, t, EL_PLAN);
  if (PARMAK_SALLA.some(([a, b]) => t > a + 0.3 && t < b - 0.3)) p.elAciB = derece(10 + 12 * Math.sin(t * 4.2));
  const gul = (t > 36.4 && t < 39.2) ? 0.7 : 0.1;
  Object.assign(p, { don: 0, basEgim: YUZ.egim[i], goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.55, kiz: 0 },
    agiz: Object.assign(sesAgiz(t, 1.1), { gulum: gul }), kirp: YUZ.kirp[i] === '1' });
  if (t > 14.85 && t < 16.5) { p.goz = { tip: 'yari', bak: [0, 0.2] }; p.kas = { yuk: 0.9, kiz: 0 }; }
  if (t > 36.4 && t < 39.2) p.goz = { tip: 'mutlu' };
  return p;
}
function oda(ctx, t) {
  odaArka(ctx, t);
  const p = teyzePoz(t);
  odaOturak(ctx, t);
  insanCiz(ctx, KARAKTER.teyze, p, t);
  odaOn(ctx, t);
  return { p };
}
function bulut(ctx, k, p, x, y, w, h, alfa, ic) {
  const [hx, hy] = ekrana(k, kafaDunya(p, 0.9, -1.0));
  dusunceBulutu(ctx, x, y, w, h, [hx, hy], alfa, ic);
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 5.6 11.5 16.6 21.7 29.9 35.0 39.6 · süre 45.4
const CEKIMLER = [
  // S1 — "Ellerine ne geçti? Söylesene, ellerine ne geçti?" · başlık
  cekim(0, 5.6, KD(540, 1110, 1000, 1.0, 0.03), oda, function (ctx, t) {
    kart(ctx, 540, 230, 600, 150, '#6a8ab4', 'STRES YAPMA', null, belir(t, 0.1), -2);
    rozet(ctx, 820, 470, '?', '#e0a030', zarfAc(t, 3.7, 5.5, 0.2, 0.3), 6, 1.1);
  }),
  // S2 — "Stres yapma. Kendini harap ettin." → düşünce bulutunda fırtına bulutu
  cekim(5.6, 11.5, KD(540, 1040, 940, 1.25, 0.04), oda, function (ctx, t) {
    bulut(ctx, this.k, this.o.p, 800, 330, 400, 300, belir(t, 6.0), c => firtinaBulutu(c, 0, -10, 0.95, t, 1));
  }),
  // S3 — "Stres seni mahvediyor. Bu yaşında yapma. Sabaha kadar ağladın." → gece + gözyaşı
  cekim(11.5, 16.6, KD(550, 960, 880, 1.55, 0.04), oda, function (ctx, t) {
    bulut(ctx, this.k, this.o.p, 810, 300, 380, 290, belir(t, 12.0), c => geceYas(c, t));
    rozet(ctx, 810, 500, 'SABAHA KADAR', '#3e6fb0', belir(t, 15.0), -3, 0.8);
  }),
  // S4 — "Ağlama. Sabırlı ol. Her şey sabır." → SABIR kartı + kum saati
  cekim(16.6, 21.7, KD(530, 1060, 960, 1.15, 0.03), oda, function (ctx, t) {
    kart(ctx, 400, 260, 420, 140, '#5a9a4a', 'SABIR', null, belir(t, 17.2), -2);
    kumSaati(ctx, 830, 330, 1.5, t, belir(t, 17.6));
  }),
  // S5 — "Stres yapma. Stres iyi değil. Sana zarar verir… mahvettin." → yasaklı fırtına bulutu
  cekim(21.7, 29.9, KD(540, 960, 880, 1.6, 0.04), oda, function (ctx, t) {
    bulut(ctx, this.k, this.o.p, 800, 300, 400, 300, belir(t, 22.0), c => { firtinaBulutu(c, 0, -10, 0.9, t, 1); yasakIsareti(c, 0, 0, 120, belir(t, 22.6), 0.9); });
    rozet(ctx, 800, 500, 'İYİ DEĞİL!', '#d9534f', belir(t, 24.0), 3, 0.85);
  }),
  // S6 — "Stres nedir? Stres yapma. Sabırlı ol."
  cekim(29.9, 35.0, KD(540, 1120, 1000, 0.95, 0.03), oda, function (ctx, t) {
    rozet(ctx, 540, 260, 'STRES NEDİR?', '#e0a030', belir(t, 30.2), -3, 1.0);
  }),
  // S7 — "Kendine bak. Sen can sağlıklısın." → kalp + onay
  cekim(35.0, 39.6, KD(540, 1040, 940, 1.25, 0.04), oda, function (ctx, t) {
    const a = belir(t, 36.6);
    kalp(ctx, 820, 330, 95 * a, a, -8, '#e8607a'); kalp(ctx, 930, 240, 55 * a, a, 10, '#f08aa0');
    onayRozeti(ctx, 260, 320, 1.0, belir(t, 37.4));
  }),
  // S8 — "Stres yok. Stres yok. Hayır. Yapma. Yapma."
  cekim(39.6, 45.4, KD(540, 960, 880, 1.6, 0.04), oda, function (ctx, t) {
    kart(ctx, 540, 240, 520, 140, '#d9534f', 'STRES YOK!', null, belir(t, 40.0), -2);
    bulut(ctx, this.k, this.o.p, 840, 430, 300, 240, belir(t, 40.4), c => { firtinaBulutu(c, 0, -10, 0.7, t, 1); yasakIsareti(c, 0, 0, 95, 1, 0.9); });
  }),
];
