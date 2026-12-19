// 3 DOMATES 5 BİBER — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek ses: kahvaltıdaki adam. Yorum okunurken telefon ekranı görünür.
function adamPoz(t) {
  const i = kareNo(t), p = oturan(540, MUT.oturak, 105, t, 0.6);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.2, kiz: 0.2 },
    basEgim: YUZ.egim[i] * 1.2, basY: YUZ.egik[i], kirp: YUZ.kirp[i] === '1' });
  p.elA = [-0.9, 2.55]; p.elB = [0.9, 2.55];             // eller masada
  return p;
}
function mutfakCekim(a, b, kam, ayar, ek, tepsiAyar) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); mutfak(ctx, t);
      const p = adamPoz(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.adam, p, t);
      masa(ctx, t, tepsiAyar ? tepsiAyar(t) : {});
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
const kizgin = p => { p.kas = { yuk: -0.5, kiz: 1 }; };
const isaret = (a, b) => [a, b, null, [1.5, 0.3], null, 30, null, 'isaret'];
const avucAc = (a, b) => [a, b, [-1.55, 0.8], [1.55, 0.8], -30, 30, 'acik', 'acik'];
// yerleştirme zamanları: 3 domates, 5 biber
const YERLES = [1.9, 2.1, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8];
const TEPSI_X = 560, TEPSI_Y = MUT.masa + 74;

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.0 5.1 9.1 14.5 17.75 · süre 19.2
const CEKIMLER = [
  // S1 — "Sabah kahvaltı yaparken kendime küçük bir tepsi yaptım." (domates ve biberler tek tek tepsiye)
  mutfakCekim(0, 3.0, KD(540, 1434, 1060, 1.2, 0.03), (p, t) => {
    p.goz = { tip: 'acik', bak: [0.2, 0.5] }; p.kas = { yuk: 0.4, kiz: 0 };
    kolProgrami(p, t, [[1.75, 3.0, null, [0.55, 2.35], null, null, null, 'acik']]);
  }, (ctx, t) => kart(ctx, 540, 250, 680, 150, '#c0644e', '3 DOMATES 5 BİBER', null, belir(t, 0.1), -2), t => ({ zaman: YERLES })),
  // S2 — tepsiye yakın: "3 tane domates, 5 tane biber." (tek tek sayılır)
  mutfakCekim(3.0, 5.1, KD(560, 1434, 1040, 1.8, 0.02), null, function (ctx, t) {
    [3.1, 3.3, 3.5].forEach((t0, k) => { const [x, y] = ekrana(this.k, [TEPSI_X - 160 + k * 62, TEPSI_Y - 72]); sayiBalon(ctx, x, y, k + 1, '#e0443a', belir(t, t0) * 0.85); });
    [4.2, 4.35, 4.5, 4.65, 4.8].forEach((t0, k) => { const [x, y] = ekrana(this.k, [TEPSI_X + 52 + k * 34, TEPSI_Y - 72]); sayiBalon(ctx, x, y, k + 1, '#4a9a3e', belir(t, t0) * 0.72); });
  }),
  // S3 — telefon: paylaşım ve gelen yorum: "Adamın biri yazmış, diyor ki: Olan var olmayan var…"
  { a: 5.1, b: 9.1, kam: KD(540, 960, 960, 1.0, 0.02), dunya(ctx, t, L, u) { ctx.save(); kamera(ctx, this.kam(u)); telefonPaylasim(ctx, t, 6.6); ctx.restore(); }, arayuz() { } },
  // S4 — sinirli: "Eğer o adamın da evinde bir domates ve bir biber yoksa, o adam ölsün gebersin."
  mutfakCekim(9.1, 14.5, KD(540, 1080, 640, 1.25, 0.03), (p, t) => {
    kizgin(p); kolProgrami(p, t, [isaret(9.3, 11.0), avucAc(11.1, 12.7), [12.8, 14.5, null, [1.3, 1.0], null, 20, null, 'yumruk']]);
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, -2.0)); firtinaBulutu(ctx, x, y, 0.75, t, belir(t, 12.9)); }),
  // S5 — elinde bir domates ve bir biber: "Lan ama altı üstü 3 tane domates, 5 tane biber la!"
  mutfakCekim(14.5, 17.75, KD(540, 1100, 720, 1.15, 0.03), (p, t) => {
    p.kas = { yuk: 0.5, kiz: 0.6 };
    kolProgrami(p, t, [[14.7, 17.75, [-1.35, 0.7], [1.35, 0.7], 0, 0, 'yumruk', 'yumruk']]);
    if (t > 14.85) { p.esyaA = eldeDomates; p.esyaB = eldeBiber; }
  }, null, t => ({ domates: t > 14.85 ? 2 : 3, biber: t > 14.85 ? 4 : 5 })),
  // S6 — yakın: "Derdin ne senin la?"
  mutfakCekim(17.75, 19.2, KD(540, 1000, 900, 1.6, 0.03), (p, t) => {
    p.kas = { yuk: 0.85, kiz: 0.4 }; kolProgrami(p, t, [avucAc(17.8, 19.2)]);
  }, null, t => ({ domates: 2, biber: 4 })),
];
