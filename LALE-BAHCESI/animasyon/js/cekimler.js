// LALE BAHÇESİ — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı. Oğul, baba, kapıdaki dost ve yaşlı adam yalnız kendi sözlerinde konuşur; anlatım dış sestir.
const OGUL_SATIR = [[6.1, 7.6]];
const BABA_SATIR = [[8.78, 10.38], [10.6, 11.5], [13.52, 15.2], [15.32, 16.58], [16.76, 17.58], [25.06, 27.4], [36.42, 37.5], [37.62, 39.9]];
const DOST_SATIR = [[18.4, 20.04]];
const YASLI_SATIR = [[29.24, 29.96], [30.16, 31.42], [46.96, 48.7], [48.88, 51.38]];
const SATIR = { ogul: OGUL_SATIR, baba: BABA_SATIR, dost: DOST_SATIR, yasli: YASLI_SATIR };
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const FAZ = { ogul: 0.4, baba: 1.6, dost: 2.4, yasli: 3.1 };
const BOY = { ogul: 100, baba: 104, dost: 98, yasli: 98 };
function poz(ad, t, x, zemin, yon = 1, gulum = 0.1) {
  const i = kareNo(t), p = kisi(x, zemin, BOY[ad], t, FAZ[ad]);
  const k = konusuyor(t, SATIR[ad]);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : 0, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, SATIR[ad], { acik: 0, gulum }), kirp: YUZ.kirp[(i + Math.round(FAZ[ad] * 7)) % YUZ.kirp.length] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
const AVUC = (a, b) => [a, b, [-1.35, 1.5], [1.35, 1.5], -40, 40, 'acik', 'acik'];
const SAG_ACIK = (a, b) => [a, b, null, [1.55, 0.9], null, 40, null, 'acik'];
const SOL_ACIK = (a, b) => [a, b, [-1.55, 0.9], null, -40, null, 'acik', null];
const PARMAK_UST = (a, b) => [a, b, null, [1.05, -0.35], null, 0, null, 'isaret'];
const PARMAK_SOL = (a, b) => [a, b, [-1.55, 0.4], null, -60, null, 'isaret', null];
const uzgun = p => { p.goz = { tip: 'bezgin', bak: p.goz.bak }; p.kas = { yuk: 0.8, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.35 }; };
const kizgin = p => { p.kas = { yuk: -0.5, kiz: 1 }; };
const sirtYuk = p => { p.elA = [-0.75, -0.15]; p.elTipA = 'yumruk'; };   // çuvalı omzunda tutar

// ---------------------------------------------------------------- çekimler
// kesmeler: 4.42 7.7 11.55 13.48 17.6 20.15 22.15 23.55 25.0 27.48 31.48 35.82 40.12 42.2 44.6 46.9 51.48 55.3 · süre 58.6
const CEKIMLER = [
  // S1 — gece yarısı kapı çalan genç (sırtında çuval) · başlık
  cekim(0, 4.42, KD(500, 1160, 1000, 1.0, 0.03), (ctx, t) => {
    geceSokak(ctx, t, [0, 0, 0], [0.8, 0.2, 0.8]);
    const o = poz('ogul', t, 330, SKK.zemin, 1); uzgun(o); sirtYuk(o);
    o.elB = [1.45, 0.5 + 0.08 * Math.sin(t * 7)]; o.elTipB = 'yumruk';
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.22); return { o };
  }, function (ctx, t) { kart(ctx, 540, 230, 620, 150, '#5a9a4a', 'LALE BAHÇESİ', null, belir(t, 0.1), -2); rozet(ctx, 760, 520, 'TAK TAK', '#8a7a9a', zarfAc(t, 0.5, 2.0, 0.2, 0.3), 5, 0.8); }),
  // S2 — avlu: oğul "Benim bir sürü dostum var baba."
  cekim(4.42, 7.7, KD(540, 1150, 1000, 1.0, 0.03), (ctx, t) => {
    avlu(ctx, t);
    const o = poz('ogul', t, 340, AVL.zemin, 1, 0.3); kolProgrami(o, t, [AVUC(6.0, 7.65)]); o.kas = { yuk: 0.1, kiz: 0.3 };
    const b = poz('baba', t, 760, AVL.zemin, -1, 0.2);
    kciz(ctx, 'ogul', o, t); kciz(ctx, 'baba', b, t); return { o, b };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.o, 0.6, -1.1));
    dusunceBulutu(ctx, 330, 330, 420, 260, [hx, hy], belir(t, 6.2), c => dostYuzleri(c, 5, 1.0));
  }),
  // S3 — baba gülümser: "Dost dediğin bir tane olur oğlum. Gel, sınayalım."
  cekim(7.7, 11.55, KD(700, 1060, 960, 1.35, 0.04), (ctx, t) => {
    avlu(ctx, t);
    const o = poz('ogul', t, 340, AVL.zemin, 1); const b = poz('baba', t, 760, AVL.zemin, -1, 0.6);
    b.goz = { tip: t < 8.7 ? 'mutlu' : 'acik', bak: [-0.8, 0] }; kolProgrami(b, t, [PARMAK_UST(9.3, 10.4), SOL_ACIK(10.55, 11.5)]);
    kciz(ctx, 'ogul', o, t); kciz(ctx, 'baba', b, t); return { b };
  }, function (ctx, t) { rozet(ctx, 520, 330, '1 DOST', '#e0a030', zarfAc(t, 9.5, 11.4, 0.2, 0.3), -4, 1.0); }),
  // S4 — baba çuvalı bağlar
  cekim(11.55, 13.48, KD(560, 1180, 1000, 1.05, 0.03), (ctx, t) => {
    avlu(ctx, t);
    const b = poz('baba', t, 420, AVL.zemin, 1, 0.1); b.elA = [0.9, 2.5]; b.elB = [1.5, 2.6]; b.elTipA = b.elTipB = 'yumruk'; b.basEgim = 10; b.goz.bak = [0.6, 0.6];
    kciz(ctx, 'baba', b, t); cuval(ctx, 620, AVL.zemin - 90, 1.0, 0); return { b };
  }, function (ctx, t) { rozet(ctx, 760, 420, 'KOÇ ÇUVALDA', '#c0644e', zarfAc(t, 12.6, 13.4, 0.2, 0.2), 3, 0.85); }),
  // S5 — "Bu gece dostlarının kapısını çal. De ki: başım belada, birini öldürdüm."
  cekim(13.48, 17.6, KD(560, 1120, 990, 1.12, 0.04), (ctx, t) => {
    avlu(ctx, t);
    const o = poz('ogul', t, 330, AVL.zemin, 1); sirtYuk(o); o.goz = { tip: 'genis', bak: [0.8, 0] }; o.kas = { yuk: 0.8, kiz: 0 };
    const b = poz('baba', t, 770, AVL.zemin, -1, 0.1); kolProgrami(b, t, [PARMAK_SOL(13.6, 15.2), SOL_ACIK(15.3, 17.6)]);
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); kciz(ctx, 'baba', b, t); return { o, b };
  }),
  // S6 — ilk kapı: dost aralar, "Gece gece beni belaya bulaştırma!"
  cekim(17.6, 20.15, KD(-230, 1140, 1000, 1.15, 0.03), (ctx, t) => {
    geceSokak(ctx, t, [0.75 * gecis(t, 17.7, 18.2), 0, 0], [1, 0.2, 0.8]);
    const d = poz('dost', t, -120, SKK.zemin, -1, -0.2); kizgin(d); d.goz.tip = 'yari'; kolProgrami(d, t, [PARMAK_SOL(18.5, 20.0)]);
    const o = poz('ogul', t, -470, SKK.zemin, 1); sirtYuk(o); uzgun(o);
    if (t > 17.9) kciz(ctx, 'dost', d, t);
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.2); return { o, d };
  }),
  // S7 — ikincisi kapıyı yüzüne çarpar
  cekim(20.15, 22.15, KD(460, 1150, 1000, 1.05, 0.03), (ctx, t) => {
    geceSokak(ctx, t, [0, 0.55 * (1 - gecis(t, 20.7, 21.15)), 0], [0.2, 0.9, 0.8]);
    const o = poz('ogul', t, 300, SKK.zemin, 1); sirtYuk(o); uzgun(o); if (t > 21.1) o.goz = { tip: 'genis', bak: [0.8, 0] };
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.2); return { o };
  }, function (ctx, t) { rozet(ctx, 640, 520, 'KÜT!', '#c0644e', zarfAc(t, 21.15, 22.1, 0.15, 0.3), -5, 1.0); }),
  // S8 — üçüncüsü ışığı söndürür
  cekim(22.15, 23.55, KD(1080, 1150, 1000, 1.05, 0.02), (ctx, t) => {
    geceSokak(ctx, t, [0, 0, 0], [0.2, 0.2, 1 - gecis(t, 22.7, 23.1)]);
    const o = poz('ogul', t, 980, SKK.zemin, 1); sirtYuk(o); uzgun(o); o.goz.bak = [0.5, -0.6];
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.2); return { o };
  }),
  // S9 — hiçbir kapı açılmaz: geniş, karanlık sokakta tek başına
  cekim(23.55, 25.0, KD(540, 1100, 980, 0.8, 0.02), (ctx, t) => {
    geceSokak(ctx, t, [0, 0, 0], [0.2, 0.2, 0.2]);
    const o = poz('ogul', t, 540, SKK.zemin + 120, 1); o.don = 0; sirtYuk(o); uzgun(o); o.goz.bak = [0, 0.4];
    sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.25); return { o };
  }, function (ctx, t) { rozet(ctx, 540, 330, 'HİÇBİRİ', '#3a3e48', belir(t, 24.2), -3, 0.95); }),
  // S10 — baba (gece avluda): "Şimdi benim dostuma git: lale bahçeliye."
  cekim(25.0, 27.48, KD(560, 1080, 960, 1.25, 0.04), (ctx, t) => {
    avlu(ctx, t); geceOrtu(ctx, 0.45);
    const b = poz('baba', t, 560, AVL.zemin, 1, 0.3); kolProgrami(b, t, [[25.1, 27.4, null, [1.6, 0.3], null, 30, null, 'isaret']]);
    kciz(ctx, 'baba', b, t); return { b };
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.o.b, 0.8, -1.0));
    dusunceBulutu(ctx, 800, 330, 380, 260, [hx, hy], belir(t, 26.0), c => { for (let k = 0; k < 4; k++) lale(c, -90 + k * 60, 50, 0.8, LALE_RENK[k]); });
  }),
  // S11 — lale bahçeli yaşlı adam kapıyı açar: "Gir evladım. Ye, yat, dinlen."
  cekim(27.48, 31.48, KD(440, 1150, 1000, 1.05, 0.03), (ctx, t) => {
    laleEvi(ctx, t, 1, 0.8);
    const y = poz('yasli', t, 600, LBH.zemin, -1, 0.5); y.goz = { tip: 'acik', bak: [-0.8, 0] }; y.esyaB = fenerEl; y.elB = [0.9, 1.6];
    kolProgrami(y, t, [SOL_ACIK(29.3, 31.4)]);
    const o = poz('ogul', t, 260, LBH.zemin, 1); sirtYuk(o); uzgun(o); if (t > 29.6) o.goz = { tip: 'acik', bak: [0.8, 0] };
    kciz(ctx, 'yasli', y, t); sirtCuvali(ctx, o, 1); kciz(ctx, 'ogul', o, t); geceOrtu(ctx, 0.18); return { y, o };
  }),
  // S12 — o gece: çukur kazar, çuvalı gömer, üstüne lale diker
  cekim(31.48, 35.82, KD(540, 1140, 1000, 1.05, 0.03), (ctx, t) => {
    const cuk = gecis(t, 32.0, 33.4) * (1 - gecis(t, 34.3, 34.8)), lal = gecis(t, 34.7, 35.5);
    laleBahcesi(ctx, t, cuk, lal);
    const s = 1 - gecis(t, 34.0, 34.4);
    if (t > 33.6 && s > 0.02) cuval(ctx, 560, 1300 - 40 * s, 0.7 * s, 0);
    const y = poz('yasli', t, 800, 1330, -1, 0.1); y.goz = { tip: 'acik', bak: [-0.6, 0.6] }; y.basEgim = 8;
    if (t < 34.6) { const r = Math.sin(t * 3.2); y.elA = [-0.9, 1.6 + 0.2 * r]; y.elB = [-0.2, 2.0 + 0.2 * r]; y.elTipA = y.elTipB = 'yumruk'; y.esyaA = kurekEl(-0.5 + 0.15 * r); }
    else { y.elA = [-1.2, 2.4]; y.elTipA = 'acik'; y.basEgim = 14; }
    kciz(ctx, 'yasli', y, t); fenerEl(ctx, [980, 1300], 90); geceOrtu(ctx, 0.2); return { y };
  }),
  // S13 — sabah avluda baba: "Sınav daha bitmedi. Yarın herkesin önünde ona bir tokat atacaksın."
  cekim(35.82, 40.12, KD(560, 1120, 990, 1.12, 0.04), (ctx, t) => {
    avlu(ctx, t);
    const o = poz('ogul', t, 330, AVL.zemin, 1); if (t > 38.6) { o.goz = { tip: 'genis', bak: [0.8, 0] }; o.kas = { yuk: 1, kiz: 0 }; o.agiz = { acik: 0.06, sekil: 'O', gulum: -0.2 }; }
    const b = poz('baba', t, 770, AVL.zemin, -1, 0.1); kolProgrami(b, t, [PARMAK_UST(36.4, 37.5), SOL_ACIK(37.6, 39.9)]);
    kciz(ctx, 'ogul', o, t); kciz(ctx, 'baba', b, t); return { o, b };
  }, function (ctx, t) { rozet(ctx, 540, 320, 'SINAV BİTMEDİ', '#3e6fb0', belir(t, 36.6), -3, 0.9); }),
  // S14 — cami avlusu: yaşlı adam şadırvanda abdest alıyor, oğul yaklaşır
  cekim(40.12, 42.2, KD(420, 1130, 990, 1.0, 0.03), (ctx, t) => {
    camiAvlusu(ctx, t); suAkisi(ctx, 50, 1214, t);
    const y = poz('yasli', t, 260, AVLU.zemin, -1, 0.1); y.elA = [-1.3, 1.4]; y.elB = [-0.6, 1.5]; y.elTipA = y.elTipB = 'acik'; y.basEgim = 6; y.goz.bak = [-0.6, 0.5];
    const o = poz('ogul', t, kar(900, 640, gecis(t, 40.3, 42.0)), AVLU.zemin, -1); if (t < 42.0) yuru(o, t, 1.0, 0.6); uzgun(o);
    kciz(ctx, 'yasli', y, t); kciz(ctx, 'ogul', o, t); return { y, o };
  }),
  // S15 — ŞAK! Adam döner, tebessüm eder
  cekim(42.2, 44.6, KD(440, 1090, 970, 1.2, 0.03), (ctx, t) => {
    camiAvlusu(ctx, t); suAkisi(ctx, 50, 1214, t);
    const don = gecis(t, 42.85, 43.3);
    const y = poz('yasli', t, 300, AVLU.zemin, -1 + 2 * don, 0.1);
    if (don < 0.5) { y.elA = [-1.3, 1.4]; y.elB = [-0.6, 1.5]; y.elTipA = y.elTipB = 'acik'; y.goz.bak = [-0.6, 0.5]; }
    else { y.goz = { tip: t > 43.6 ? 'mutlu' : 'acik', bak: [0.8, 0] }; y.agiz = { acik: 0, gulum: 0.9 }; y.kas = { yuk: 0.4, kiz: 0 }; }
    const o = poz('ogul', t, 600, AVLU.zemin, -1); uzgun(o);
    kolProgrami(o, t, [[42.15, 42.75, [-1.7, 0.9], null, -80, null, 'acik', null]]);
    kciz(ctx, 'yasli', y, t); kciz(ctx, 'ogul', o, t); return { y, o };
  }, function (ctx, t) { rozet(ctx, 330, 470, 'ŞAK!', '#d9534f', zarfAc(t, 42.3, 43.2, 0.12, 0.3), -6, 1.1); }),
  // S16 — bir tokat daha; adam gence eğilir
  cekim(44.6, 46.9, KD(440, 1090, 970, 1.2, 0.03), (ctx, t) => {
    camiAvlusu(ctx, t);
    const y = poz('yasli', t, 300, AVLU.zemin, 1, 0.8); y.goz = { tip: 'mutlu' }; y.kas = { yuk: 0.4, kiz: 0 };
    if (t > 45.6) { y.basEgim = 12 * gecis(t, 45.6, 46.2); y.goz = { tip: 'acik', bak: [0.8, 0.2] }; }
    const o = poz('ogul', t, 600, AVLU.zemin, -1); uzgun(o);
    kolProgrami(o, t, [[44.55, 45.15, [-1.6, 0.6], null, -80, null, 'acik', null]]);
    kciz(ctx, 'yasli', y, t); kciz(ctx, 'ogul', o, t); return { y, o };
  }, function (ctx, t) { rozet(ctx, 420, 420, 'ŞAK!', '#d9534f', zarfAc(t, 44.75, 45.6, 0.12, 0.3), 6, 1.0); }),
  // S17 — "Evlat, git babana selam söyle. Biz öyle birkaç tokada lale bahçesini bozmayız."
  cekim(46.9, 51.48, KD(400, 1040, 950, 1.35, 0.04), (ctx, t) => {
    camiAvlusu(ctx, t);
    const y = poz('yasli', t, 300, AVLU.zemin, 1, 0.5); y.basEgim = konusuyor(t, YASLI_SATIR) ? y.basEgim + 6 : 8;
    kolProgrami(y, t, [[47.0, 51.4, null, [1.75, 0.1], null, 50, null, 'acik']]);
    const o = poz('ogul', t, 600, AVLU.zemin, -1); uzgun(o); o.goz.bak = [-0.6, 0.3];
    kciz(ctx, 'ogul', o, t); kciz(ctx, 'yasli', y, t); return { y, o };
  }),
  // S18 — toprak kesiti: lalelerin altında gömülü çuval (sır)
  cekim(51.48, 55.3, KD(540, 1000, 920, 1.0, 0.03), (ctx, t) => { topraKesit(ctx, t); gomuluCuval(ctx, 540, 1180, 1.25, t); return {}; },
    function (ctx, t) { rozet(ctx, 540, 300, 'DOST SIRRI', '#5a9a4a', belir(t, 52.2), -3, 1.0); }),
  // S19 — gün batımı: lale bahçesinde üçü birlikte
  cekim(55.3, 58.6, KD(380, 1170, 1000, 0.95, 0.03), (ctx, t) => {
    laleEvi(ctx, t, 0, 0);
    const b = poz('baba', t, 120, LBH.zemin, 1, 0.8), y = poz('yasli', t, 400, LBH.zemin, -1, 0.9), o = poz('ogul', t, 680, LBH.zemin, -1, 0.6);
    b.goz = { tip: 'mutlu' }; y.goz = { tip: 'mutlu' };
    kciz(ctx, 'baba', b, t); kciz(ctx, 'yasli', y, t); kciz(ctx, 'ogul', o, t); return {};
  }, function (ctx, t) { kart(ctx, 540, 260, 700, 170, '#5a9a4a', 'SENİN DOSTUN', 'lale bahçeni bozmaz mı?', belir(t, 56.0), -2); }),
];
