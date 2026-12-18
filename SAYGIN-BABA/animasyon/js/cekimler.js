// SAYGIN BABA — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// iki ses: kadın sunucu (ince) yalnız ilk cümlede, gerisi oğlun — her karakterin ağzı yalnız kendi satırında oynar
const SUNUCU_SATIR = [[0, 1.24]];
const OGUL_SATIR = [[1.3, 10.86], [10.96, 13.04]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.05) : Object.assign({}, kapali);

function sunucuPoz(t) {
  const p = oturan(225, STD.oturak, 90, t, 1.2);
  Object.assign(p, { agiz: satirAgiz(t, SUNUCU_SATIR, { acik: 0, gulum: 0.5 }), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.4, kiz: 0 }, don: 0.3 });
  if (t < 1.3) kolProgrami(p, t, [[0.1, 1.4, null, [1.6, 0.4], null, 20, null, 'acik']]);
  return p;
}
function ogulPoz(t) {
  const i = kareNo(t), p = oturan(620, STD.oturak, 96, t, 0.4);
  Object.assign(p, { agiz: satirAgiz(t, OGUL_SATIR, { acik: 0, gulum: 0.3 }), goz: { tip: 'acik', bak: [-0.6, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.25,
    basEgim: YUZ.egim[i] * 0.8, kirp: YUZ.kirp[i] === '1' });
  return p;
}
function babaPoz(t) {
  const p = oturan(880, STD.oturak, 94, t, 2.1);
  Object.assign(p, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: 'yari', bak: [-0.5, 0] }, kas: { yuk: 0.2, kiz: 0 }, don: -0.15, basEgim: -6, basY: -0.02 });
  return p;
}
function studyoCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); studyo(ctx, t);
      const s = sunucuPoz(t), o = ogulPoz(t), bb = babaPoz(t); if (ayar) ayar(s, o, bb, t);
      insanCiz(ctx, KARAKTER.sunucu, s, t); insanCiz(ctx, KARAKTER.ogul, o, t); insanCiz(ctx, KARAKTER.baba, bb, t); studyoOn(ctx);
      ctx.restore(); this.k = k; this.o = o; this.bb = bb;
    },
    arayuz: ek || (() => { }),
  };
}
// AVM: baba yürür, esnaf dükkân önünde
function esnafPoz(x, t, faz, cikis) {
  const p = kisi(x, AVM.kapiZ + 40, 78, t, faz);
  Object.assign(p, { agiz: { acik: 0, gulum: -0.1 }, goz: { tip: 'yari', bak: [0, 0] }, kas: { yuk: 0, kiz: 0.5 }, elA: [0.62, 1.95], elB: [-0.62, 2.1] });
  p.y += (1 - cikis) * 0;
  return p;
}
function avmCekim(a, b, kam, bx, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); avmKoridor(ctx, t);
      const x = bx(t), cik = gecis(t, 6.6, 7.4);
      const es = [[120, 'esnaf1', 0.3], [570, 'esnaf2', 1.1], [1040, 'esnaf3', 2.0]].map(([ex, kim, f]) => {
        const p = esnafPoz(ex, t, f, cik); p.goz.bak = [Math.max(-1, Math.min(1, (x - ex) / 300)), 0];
        if (t < 6.6) { p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; p.goz = { tip: 'acik', bak: [0, 0] }; p.kas = { yuk: 0.2, kiz: 0 }; }
        return [kim, p];
      });
      for (const [kim, p] of es) insanCiz(ctx, KARAKTER[kim], p, t);
      const bb = kisi(x, AVM.zemin + 260, 100, t, 0.7); yuru(bb, t, 1.1, 0.7);
      Object.assign(bb, { agiz: { acik: 0, gulum: 0.6 }, goz: { tip: 'mutlu' }, kas: { yuk: 0.3, kiz: 0 }, basEgim: -5 });
      bb.elB = [1.6, 0.4]; bb.elTipB = 'acik'; bb.elAciB = derece(20);             // selam verir
      insanCiz(ctx, KARAKTER.baba, bb, t);
      ctx.restore(); this.k = k;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 1.3, 4.7, 8.7, 10.9 · süre 14.3 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — sunucu: "Babası tanınmış bir şahsiyettir." + başlık
  studyoCekim(0, 1.3, KD(300, 1020, 1000, 1.45, 0.03), null, (ctx, t) => kart(ctx, 540, 260, 640, 150, '#2e7a7a', 'SAYGIN BABA', null, belir(t, 0.1), -2)),
  // S2 — oğul anlatır, baba gururla dinler
  studyoCekim(1.3, 4.7, KD(760, 1020, 1000, 1.3, 0.04), (s, o, bb, t) => {
    kolProgrami(o, t, [[1.5, 3.1, [-1.6, 0.4], null, -20, null, 'acik'], [3.2, 4.7, [-1.6, 0.15], null, -8, null, 'isaret']]);
    bb.basEgim = -10; bb.goz = { tip: 'mutlu' }; bb.agiz.gulum = 0.8;
  }, (ctx, t) => rozet(ctx, 540, 380, 'HER YERDE HÜRMET', '#c9962e', belir(t, 3.4), -3, 1.1)),
  // S3 — alışveriş merkezi: baba gezer, esnaf dükkân önüne çıkar
  avmCekim(4.7, 8.7, KD(420, 1250, 1050, 0.85, 0.04), t => -60 + (t - 4.7) * 110, (ctx, t) => kart(ctx, 540, 250, 720, 140, '#5a7a9a', 'ALIŞVERİŞ MERKEZİ', null, belir(t, 5.0), -2)),
  // S4 — esnaf kollar bağlı, gözü babada; baba selam vererek geçer
  avmCekim(8.7, 10.9, KD(600, 1250, 1050, 1.0, 0.04), t => 380 + (t - 8.7) * 90, (ctx, t) => rozet(ctx, 540, 330, 'AYAKTA BEKLER', '#c0604a', belir(t, 9.2), -3, 1.2)),
  // S5 — stüdyo, üçü birden: "Neden? Sağdan soldan bir şey çalmasın diye." → baba bozulur, sunucu güler
  studyoCekim(10.9, 14.3, KD(560, 1040, 1000, 1.0, 0.04), (s, o, bb, t) => {
    kolProgrami(o, t, [[10.96, 11.4, [-1.95, 1.0], null, -45, null, 'acik'], [11.5, 13.2, [2.05, 1.25], null, 75, null, 'isaret']]);
    if (t > 12.6) { s.goz = { tip: 'mutlu' }; s.agiz = { acik: 0, gulum: 1 }; s.elA = [-0.35, -0.4]; s.elTipA = 'acik'; }
    if (t > 12.4) { bb.goz = { tip: 'bezgin', bak: [-0.6, 0] }; bb.kas = { yuk: 0.3, kiz: 0.6 }; bb.agiz = { acik: 0, gulum: -0.6 }; bb.basEgim = 4; }
  }, function (ctx, t) {
    rozet(ctx, 540, 380, 'ÇALMASIN DİYE!', '#b8485a', belir(t, 12.9), 4, 1.3);
    if (this.bb) { const [x, y] = ekrana(this.k, kafaDunya(this.bb, 0.95, -0.4)); damla(ctx, x, y + aralik(t, 13.0, 14.2) * 16, 18, '#8fd3f4', belir(t, 13.0)); }
  }),
];
