// RÜYADA DOĞUM — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// alıntılar: kocanın sözleri (erkek sesi) → kocanın ağzı; karının sözleri → konuşma balonu, ağız oynamaz
const KOCA_ALINTI = [[12.2, 15.7], [17.9, 19.9]];
const alintiAgizL = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);

function soforPoz(t) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = 0.15 + YUZ.gul[i] * 0.5;
  const p = oturan(760, KBN.oturak, 112, t, 0.3);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i] + ag.acik * 0.02, don: -0.35 + YUZ.don[i] * 0.4,
    goz: { tip: 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.3, kiz: 0.1 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
    elA: [-2.6, 1.2], elTipA: 'yumruk', elB: [-1.9, 1.7], elTipB: 'yumruk',
  });
  return p;
}
// yataktakiler: koca (sağ), karısı (sol); oturur gibi çizilir, yorgan belden aşağısını örter
function kocaPoz(t, uyku) {
  const p = oturanC(680, 1430, 100, t, 0.4);
  p.agiz = alintiAgizL(t, KOCA_ALINTI, { acik: 0, gulum: 0 });
  if (uyku) { p.goz = { tip: 'kapali' }; p.basEgim = 10 + Math.sin(t * 2) * 6; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0.15 + 0.08 * Math.sin(t * 4), sekil: 'O', gulum: -0.4 }; }
  else { p.goz = { tip: 'acik', bak: [-0.6, 0] }; p.kas = { yuk: 0.4, kiz: 0 }; p.don = -0.2; }
  return p;
}
function karisiPoz(t, uyku) {
  const p = oturanC(370, 1430, 92, t, 1.6);
  p.agiz = { acik: 0, gulum: 0 };
  if (uyku) { p.goz = { tip: 'kapali' }; p.basEgim = -10; }
  else { p.goz = { tip: 'acik', bak: [0.7, 0] }; p.kas = { yuk: 0, kiz: 0.8 }; p.don = 0.2; p.agiz.gulum = -0.4; }
  return p;
}
function yatakCekim(a, b, kam, ayar, ek, lamba = 0, kirli = 0) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      const lam = typeof lamba === 'function' ? lamba(t) : lamba;
      yatakOdasi(ctx, t, lam);
      const kc = kocaPoz(t, true), kr = karisiPoz(t, true);
      if (ayar) ayar(kc, kr, t);
      insanCiz(ctx, KARAKTER.karisi, kr, t); insanCiz(ctx, KARAKTER.koca, kc, t);
      yorgan(ctx, t, typeof kirli === 'function' ? kirli(t) : kirli);
      if (lam < 1) { ctx.fillStyle = `rgba(20,24,60,${0.28 * (1 - lam)})`; ctx.fillRect(-700, -700, W + 1400, 3000); }
      ctx.restore(); this.k = k; this.kc = kc; this.kr = kr;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.0, 7.1, 9.45, 12.15, 16.1, 17.9 · süre 20.0 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — kamyon kabini: "Adamın biri rüyasında çocuk doğuruyormuş." + başlık
  {
    a: 0, b: 3.0, kam: KD(560, 960, 940, 1.15, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      kabin(ctx, t); insanCiz(ctx, KARAKTER.sofor, soforPoz(t), t); kabinOn(ctx, t);
      ctx.restore();
    },
    arayuz(ctx, t) { kart(ctx, 540, 220, 720, 150, '#6a4a8a', 'RÜYADA DOĞUM', null, belir(t, 0.1), -2); },
  },

  // S2 — gece, yatak: "Yatağın içinde, terin suyun içinde kalmış. Boyuna inliyormuş öyle." → rüya balonunda bebek, ter, inilti
  yatakCekim(3.0, 7.1, KD(540, 1100, 1000, 1.1, 0.04), null, function (ctx, t) {
    if (!this.kc) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.kc, 0.6, -1.2));
    dusunceBulutu(ctx, 700, 420, 400, 300, [hx, hy], belir(t, 3.3), c => bebekCiz(c, -30, 0, 70, 'aglama', t));
    for (const [dx, f] of [[-0.95, 0], [0.95, 0.5]]) { const [x, y] = ekrana(this.k, kafaDunya(this.kc, dx, -0.4)); damla(ctx, x, y + ((t * 0.6 + f) % 1) * 20, 18, '#8fd3f4', belir(t, 3.5)); }
    const [ix, iy] = ekrana(this.k, kafaDunya(this.kc, -1.6, 0.4)); inilti(ctx, ix, iy, t, belir(t, 5.5));
    rozet(ctx, 540, 1180, 'TER İÇİNDE', '#3e6fb0', belir(t, 4.5), -3);
  }),

  // S3 — "Sesleri karısı duyunca uyandırmış." → karısı uyanır, lambayı yakar
  yatakCekim(7.1, 9.45, KD(460, 1100, 1000, 1.2, 0.04), (kc, kr, t) => {
    if (t > 7.8) { kr.goz = { tip: 'acik', bak: [0.8, 0] }; kr.basEgim = 0; kr.kas = { yuk: 0.6, kiz: 0 }; kr.don = 0.25; }
    kolProgrami(kr, t, [[8.3, 9.6, [-1.9, 1.4], null, -40, null, 'acik']]);
  }, null, t => gecis(t, 8.4, 8.8)),

  // S4 — "'Kalk lan kalk, ne inleyip duruyon?' demiş." → karısı kocasını dürter (balon; karının ağzı oynamaz)
  yatakCekim(9.45, 12.15, KD(540, 1100, 1000, 1.15, 0.04), (kc, kr, t) => {
    kr.goz = { tip: 'acik', bak: [0.8, 0] }; kr.kas = { yuk: 0, kiz: 0.9 }; kr.don = 0.3; kr.agiz = { acik: 0, gulum: -0.5 };
    kr.elB = [1.9, 1.6 + 0.15 * Math.sin(t * 8)]; kr.elTipB = 'acik'; kr.elAciB = derece(30);
    kc.basY = (kc.basY || 0) + 0.02 * Math.sin(t * 8);
  }, function (ctx, t) {
    if (!this.kr) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.kr, -0.4, -1.0));
    konusmaBalonu(ctx, 380, 500, 560, 250, hx, hy, belir(t, 9.55), c => { yaziKonturlu(c, 'Kalk lan kalk!', 0, -40, 58, '#ffffff', 11); yaziKonturlu(c, 'Ne inleyip duruyon?', 0, 36, 46, '#ffffff', 10); });
  }, 1),

  // S5 — koca uyanır: "Kız hanım hiç sorma, rüyamda çocuk doğuruyodum." (kocanın ağzı)
  yatakCekim(12.15, 16.1, KD(640, 1060, 980, 1.35, 0.04), (kc, kr, t) => {
    kc.goz = { tip: 'acik', bak: [-0.7, 0] }; kc.basEgim = Math.sin(t * 1.5) * 3; kc.kas = { yuk: 0.8, kiz: 0 }; kc.don = -0.25;
    kc.agiz = alintiAgizL(t, KOCA_ALINTI, { acik: 0, gulum: 0.2 });
    kolProgrami(kc, t, [[12.3, 16.3, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
    kr.goz = { tip: 'yari', bak: [0.8, 0] }; kr.kas = { yuk: 0.2, kiz: 0.6 }; kr.don = 0.3;
  }, function (ctx, t) {
    if (!this.kc) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.kc, 0.3, -1.2));
    dusunceBulutu(ctx, 760, 360, 380, 280, [hx, hy], belir(t, 13.3), c => bebekCiz(c, -30, 0, 64, 'mutlu', t));
    const [dx, dy] = ekrana(this.k, kafaDunya(this.kc, 0.95, -0.4)); damla(ctx, dx, dy + aralik(t, 12.6, 14.6) * 16, 18, '#8fd3f4', belir(t, 12.5));
  }, 1),

  // S6 — karısı burnunu tutar: "Kalk, Allah belanı versin!" (balon) → yorgandan koku çizgileri
  yatakCekim(16.1, 17.9, KD(460, 1100, 1000, 1.25, 0.04), (kc, kr, t) => {
    kr.goz = { tip: 'sikik' }; kr.kas = { yuk: 0, kiz: 1 }; kr.don = 0.2; kr.agiz = { acik: 0, gulum: -0.7 };
    kr.elA = [-0.35, -0.55]; kr.elTipA = 'yumruk';                 // burnunu tutar
    kr.elB = [1.9, 1.2]; kr.elTipB = 'isaret'; kr.elAciB = derece(60);
    kc.goz = { tip: 'acik', bak: [-0.7, 0] }; kc.basEgim = 0; kc.kas = { yuk: 0.5, kiz: 0 }; kc.agiz = { acik: 0, gulum: 0 };
  }, function (ctx, t) {
    if (!this.kr) return;
    const [hx, hy] = ekrana(this.k, kafaDunya(this.kr, -0.3, -1.0));
    konusmaBalonu(ctx, 420, 470, 600, 220, hx, hy, belir(t, 16.2), c => yaziKonturlu(c, 'Kalk, Allah belanı versin!', 0, 0, 48, '#ffffff', 10));
  }, 1, t => belir(t, 16.4, 0.6)),

  // S7 — koca yorgana bakar, anlar: "Yatağa sıçıyodum! Ne çocuk doğuruyodum!" (kocanın ağzı) → mahcup, kızarır
  yatakCekim(17.9, 20.0, KD(680, 1080, 980, 1.45, 0.05), (kc, kr, t) => {
    kc.goz = { tip: 'genis', bak: [0, 0.9] }; kc.kas = { yuk: 1, kiz: 0 }; kc.basEgim = 0; kc.basY = 0.04; kc.don = 0;
    kc.agiz = alintiAgizL(t, KOCA_ALINTI, { acik: 0, gulum: -0.4 });
    kolProgrami(kc, t, [[18.0, 20.3, [-0.8, -0.6], null, 30, null, 'acik']]);
    kr.goz = { tip: 'sikik' }; kr.kas = { yuk: 0, kiz: 1 }; kr.don = 0.2; kr.agiz = { acik: 0, gulum: -0.7 };
    kr.elA = [-0.35, -0.55]; kr.elTipA = 'yumruk';
  }, function (ctx, t) {
    if (!this.kc) return;
    const [x, y] = ekrana(this.k, kafaDunya(this.kc, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 18.2, 19.8) * 16, 20, '#8fd3f4', belir(t, 18.1));
    rozet(ctx, 540, 250, 'MEĞER…', '#7ab04a', belir(t, 18.6), -3, 1.2);
  }, 1, 1),
];
