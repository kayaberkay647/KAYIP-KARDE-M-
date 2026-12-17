// HAM MADDE — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- kadın (avluda ayakta): ses + pürüzsüz baş hareketi
function kadinPoz(x, R, t, zemin = AVLU.zemin) {
  const i = kareNo(t), ag = sesAgiz(t);
  ag.gulum = -0.25;
  const p = kisi(x, zemin, R, t, 0);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.5, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.8 + 0.2, basX: YUZ.don[i] * 0.04,
    goz: { tip: 'acik', bak: [0.5 + YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0, kiz: 0.75 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
  });
  return p;
}
function kocaPoz(x, R, t, zemin = AVLU.zemin) {
  const p = kisi(x, zemin, R, t, 1.7);
  p.don = -0.3; p.goz = { tip: 'acik', bak: [-0.7, 0.1] }; p.kas = { yuk: 0.7, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.15 };
  return p;
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.1, 6.5, 9.55, 11.4 · süre 15.0 (+ kapanış kartı)
const CEKIMLER = [
  // S1 — avlu: "Ben hamile kalıp insan üretebiliyorum, yeteneğe bak be!" → başlık, düşünce balonunda bebek, "YETENEK!"
  {
    a: 0, b: 3.1, kam: KD(470, 1150, 1000, 1.1, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlusu(ctx, t);
      const c = kocaPoz(1010, 128, t); insanCiz(ctx, KARAKTER.koca, c, t);
      const p = kadinPoz(430, 125, t);
      kolProgrami(p, t, [[0.0, 1.0, [0.15, 1.7], null, null, null, 'acik'], [1.85, 3.4, null, [1.6, 0.15], null, 8, null, 'isaret']]);
      insanCiz(ctx, KARAKTER.kadin, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      kart(ctx, 540, 210, 760, 150, '#4f8a5b', 'HAM MADDE', null, belir(t, 0.1), -2);
      if (!this.p) return;
      const [hx, hy] = ekrana(this.k, kafaDunya(this.p, 0.9, -1.2));
      dusunceBulutu(ctx, 800, 470, 330, 250, [hx, hy], belir(t, 1.25) * (1 - gecis(t, 2.8, 3.1)), c => bebekCiz(c, 15, 5, 70, 'mutlu', t));
      rozet(ctx, 290, 520, 'YETENEK!', '#c9a23a', belir(t, 2.0), -5);
    },
  },

  // S2 — avlu (geniş): "Bir de uğraştığım adama bak, Allah kahretsin ya!" → kocayı gösterir; başının üstünde fırtına bulutu
  {
    a: 3.1, b: 6.5, kam: u => { const f = yumusak(aralik(u, 0.0, 0.8)); return { hx: kar(560, 640, f), hy: 1180, sx: 540, sy: 1000, z: kar(0.92, 0.98, f) }; },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlusu(ctx, t);
      const c = kocaPoz(880, 128, t);
      const kas = gecis(t, 4.3, 4.7);
      c.elA = karN([-1.05, 3.3], [-0.85, -0.75], kas); c.elTipA = 'acik'; c.elAciA = derece(-150 + 10 * Math.sin(t * 7));
      c.goz = { tip: kas > 0.5 ? 'bezgin' : 'acik', bak: [-0.7, 0.2] }; c.agiz = { acik: 0, gulum: kas > 0.5 ? 0.25 : -0.15 };
      insanCiz(ctx, KARAKTER.koca, c, t);
      const p = kadinPoz(360, 125, t);
      kolProgrami(p, t, [[3.3, 5.0, null, [2.05, 1.25], null, 75, null, 'isaret'], [5.0, 6.8, [-1.75, 0.75], null, null, null, 'yumruk']]);
      p.goz.bak = [0.9, 0];
      insanCiz(ctx, KARAKTER.kadin, p, t);
      ctx.restore(); this.k = k; this.p = p; this.c = c;
    },
    arayuz(ctx, t) {
      if (!this.p) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, -2.0)); firtinaBulutu(ctx, x, y, 0.85, t, gecis(t, 5.0, 5.5));
      const [dx, dy] = ekrana(this.k, kafaDunya(this.c, -0.95, -0.35)); damla(ctx, dx, dy + aralik(t, 4.6, 5.6) * 18, 22, '#8fd3f4', belir(t, 4.55));
      const [rx, ry] = ekrana(this.k, kafaDunya(this.c, 0, -2.1)); rozet(ctx, rx, ry, 'BU ADAM!', '#6a4a8a', belir(t, 4.6), 4, 0.85);
    },
  },

  // S3 — yakın: "İnsan yapıyoruz hâlâ, kıymetimizi bilmeyen var ya!" → elini göğsüne koyar, sonra parmak sallar
  {
    a: 6.5, b: 9.55, kam: KD(450, 1060, 900, 1.45, 0.05),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlusu(ctx, t);
      const p = kadinPoz(430, 125, t);
      kolProgrami(p, t, [[6.9, 8.2, [0.15, 1.7], null, null, null, 'acik'], [8.2, 9.9, null, [1.6, 0.15], null, 8, null, 'isaret']]);
      if (t > 8.4) p.elAciB = derece(8 + 14 * Math.sin(t * 8));
      insanCiz(ctx, KARAKTER.kadin, p, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) { rozet(ctx, 540, 260, 'KIYMET BİLMEZ', '#d9534f', belir(t, 8.3), -3); },
  },

  // S4 — "üretim bandı": KOCA konuşur: "Ham madde ve tedarik bizden," → HAM MADDE / TEDARİK kolilerini banda o koyar, makineden bebek çıkar
  {
    a: 9.55, b: 11.4, kam: KD(560, 1200, 960, 1.04, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      uretimBandi(ctx, t, 1);
      makine(ctx, 870, 1300, t, aralik(t, 10.2, 10.6));
      const c = kocaPoz(215, 102, t, 1640);
      c.don = 0.3; c.goz = { tip: 'acik', bak: [0.8, 0.3] }; c.kas = { yuk: 0.5, kiz: 0 }; c.agiz = Object.assign(sesAgiz(t), { gulum: 0.4 });
      kolProgrami(c, t, [[9.6, 11.6, [1.2, 2.2], [1.9, 2.0], 60, 60, 'acik', 'acik']]);
      insanCiz(ctx, KARAKTER.koca, c, t);
      ctx.save(); ctx.beginPath(); ctx.rect(-700, 0, 1420, 2000); ctx.clip();      // koliler makineye girer
      for (const [t0, etiket, renk] of [[9.85, 'HAM MADDE', '#c08a4e'], [10.65, 'TEDARİK', '#4f8a8b']]) {
        if (t < t0) continue;
        const x = kar(330, 860, aralik(t, t0 + 0.2, t0 + 1.6)), s = belir(t, t0);
        { ctx.save(); ctx.translate(x, BANT.y); ctx.scale(s, s); koli(ctx, 0, 0, 230, 150, renk, etiket); ctx.restore(); }
      }
      ctx.restore();
      // makineden çıkan bebek (kundakta)
      const b = belir(t, 10.9);
      if (b > 0.01) { ctx.save(); ctx.translate(860, 1230 + 30 * (1 - b)); ctx.scale(b, b); bebekCiz(ctx, 0, 0, 62, 'mutlu', t); ctx.restore(); }
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      if (!this.k) return;
      const [x, y] = ekrana(this.k, [870, 1120]); kalpler(ctx, x, y, t, 10.95);
      rozet(ctx, 540, 250, 'BİZDEN!', '#2f4270', belir(t, 11.0), -3);
    },
  },

  // S5 — avlu: KOCA konuşur: "taşeron firmanın tavrına bak, inanılır gibi değil." → kadını gösterir; baretli "TAŞERON" kadın
  // kollarını kavuşturmuş, ağzı kapalı, şaşkın; koca başını sallayıp omuz silker
  {
    a: 11.4, b: 15.0, kam: KD(560, 1170, 1000, 0.98, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlusu(ctx, t);
      const c = kocaPoz(800, 128, t);
      c.goz = { tip: 'acik', bak: [-0.7, 0] }; c.kas = { yuk: 0.6, kiz: 0 }; c.agiz = Object.assign(sesAgiz(t), { gulum: 0.2 });
      kolProgrami(c, t, [[11.45, 13.0, [-2.05, 1.25], null, -75, null, 'isaret'], [13.0, 15.3, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
      if (t > 13.0) { c.don = -0.15 + 0.2 * Math.sin((t - 13.0) * 5.5) * (1 - aralik(t, 14.3, 14.8)); c.goz = { tip: 'bezgin', bak: [-0.3, 0] }; c.kas = { yuk: 0.9, kiz: 0 }; }
      insanCiz(ctx, KARAKTER.koca, c, t);
      const p = kadinPoz(330, 125, t);
      const kav = gecis(t, 11.5, 11.9); p.elA = karN([-1.05, 3.3], [0.62, 1.95], kav); p.elB = karN([1.05, 3.3], [-0.62, 2.1], kav);
      p.goz = { tip: t > 12.5 ? 'genis' : 'acik', bak: [0.8, 0] }; p.kas = { yuk: t > 12.5 ? 0.9 : 0, kiz: t > 12.5 ? 0 : 0.8 };
      p.agiz = { acik: t > 12.5 ? 0.12 : 0, sekil: 'O', gulum: -0.4 };
      insanCiz(ctx, KARAKTER.kadin, p, t);
      const [bx, by] = kafaDunya(p, 0, -0.92); baret(ctx, bx, by, 125 * 1.08, p.basEgim || 0);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz(ctx, t) {
      if (!this.p) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, -2.2)); rozet(ctx, x, y, 'TAŞERON', '#c0644e', belir(t, 11.6), -4, 0.9);
      const [fx, fy] = ekrana(this.k, kafaDunya(this.p, 0, -2.0)); firtinaBulutu(ctx, fx - 170, fy + 70, 0.55, t, gecis(t, 13.0, 13.5));
    },
  },
];
