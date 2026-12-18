// ŞAH DAMARI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// Tek erkek anlatıcı (Yaver). Yaver ve doktor yalnız kendi alıntılarında konuşur; hemşirenin sözü balonda (ağzı kapalı).
const YAVER_SATIR = [[24.22, 25.9], [79.52, 81.86], [82.26, 84.64], [116.14, 116.9], [120.0, 122.32], [123.42, 124.58], [132.18, 132.96], [134.28, 135.0],
  [137.38, 137.9], [138.34, 140.84], [141.94, 143.68], [144.28, 148.34]];
const DOKTOR_SATIR = [[39.98, 42.96], [43.36, 46.44], [86.16, 87.4], [90.02, 92.38], [92.58, 94.58], [95.36, 98.8], [99.16, 100.84]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.1) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);
const kapaliAgiz = (g = 0.2) => ({ acik: 0, gulum: g });

function balon(ctx, k, m, x, y, w, h, alfa, s1, boy = 60) {
  if (!m || alfa <= 0.01) return;
  const [hx, hy] = ekrana(k, kafaDunya(m, 0, -1.15));
  konusmaBalonu(ctx, x, y, w, h, hx, hy, alfa, c => yaziKonturlu(c, s1, 0, 0, boy, KONTUR, 0));
}
function yaverPoz(t, x, zemin, oturak, yon = 1) {
  const i = kareNo(t), p = kisi(x, zemin, 96, t, 0.5);
  if (oturak) { p.y = oturak - 3.3 * p.R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; }
  else { p.elA = [-0.4, 1.95]; p.elTipA = 'yumruk'; p.elB = [0.4, 2.0]; p.elTipB = 'yumruk'; }
  const k = konusuyor(t, YAVER_SATIR);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : 1, goz: { tip: 'acik', bak: [0.7 * yon, 0] }, kas: { yuk: 0.3, kiz: 0 },
    agiz: satirAgiz(t, YAVER_SATIR, kapaliAgiz(0.2)), kirp: YUZ.kirp[i] === '1' });
  return p;
}
function doktorPoz(t, x, oturak, yon = 1) {
  const i = kareNo(t), p = kisi(x, MYN.zemin, 98, t, 2.1);
  if (oturak) { p.y = oturak - 3.3 * p.R; p.bacak = { oturma: true }; p.elA = [-0.75, 3.05]; p.elB = [0.75, 3.05]; }
  else { p.elA = [-0.4, 1.95]; p.elTipA = 'yumruk'; p.elB = [0.4, 2.0]; p.elTipB = 'yumruk'; }
  const k = konusuyor(t, DOKTOR_SATIR);
  Object.assign(p, { don: 0.25 * yon, basEgim: k ? YUZ.egim[i] : 2, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, kas: { yuk: 0.2, kiz: 0 },
    agiz: satirAgiz(t, DOKTOR_SATIR, kapaliAgiz(0.15)), kirp: YUZ.kirp[i] === '1' });
  return p;
}
function yanPoz(K, t, x, faz, yon = -1) {
  const i = kareNo(t), p = kisi(x, HST.zemin, 92 * (K.cocuk ? 1 : 1), t, faz, K.cocuk || 1);
  Object.assign(p, { don: 0.25 * yon, goz: { tip: 'acik', bak: [0.8 * yon, 0] }, agiz: kapaliAgiz(0.1), kirp: YUZ.kirp[(i + Math.round(faz * 10)) % YUZ.kirp.length] === '1',
    elA: [-0.4, 1.95], elTipA: 'yumruk', elB: [0.4, 2.0], elTipB: 'yumruk' });
  return p;
}
const boyunTut = p => { p.elB = [0.42, 0.05]; p.elTipB = 'acik'; p.elAciB = derece(-110); };
const panik = (p, t) => { korku(p, t, [0, 0]); boyunTut(p); };
const kizgin = p => { p.kas = { yuk: -0.4, kiz: 1 }; };
const sevincli = p => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0.12, sekil: 'A', gulum: 0.9 }; p.kas = { yuk: 0.7, kiz: 0 }; };
const praying = p => { p.elA = [-0.12, 1.0]; p.elB = [0.12, 1.0]; p.elTipA = 'acik'; p.elTipB = 'acik'; p.elAciA = derece(80); p.elAciB = derece(-80); };

function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); this.o = ciz(ctx, t) || {}; ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// gece evi: kanepede Yaver, sağda televizyon
function ev(ctx, t, ayar) {
  evSalon(ctx, t); geceTv(ctx, t);
  const y = yaverPoz(t, 260, EV.zemin, EV.oturak, 1); y.goz = { tip: 'yari', bak: [0.9, 0] }; y.agiz = kapaliAgiz(0);
  if (ayar) ayar(y, t);
  kanepeOn(ctx); insanCiz(ctx, KARAKTER.yaver, y, t);
  ctx.fillStyle = 'rgba(20,24,60,0.25)'; ctx.fillRect(-700, -700, W + 1400, 3200);
  return { y };
}
// muayene odası: doktor masada (oturur) ya da ayakta; Yaver sağda (ayakta ya da taburede)
function odaCiz(ctx, t, ayar, o = {}) {
  muayene(ctx, t); filmPanosu(ctx, 700, 560, 0.95, o.film || 0.4);
  const d = doktorPoz(t, o.dAyakta ? 400 : 290, o.dAyakta ? 0 : MYN.oturak, 1);
  const y = yaverPoz(t, 840, MYN.zemin, o.yOturur ? MYN.oturak : 0, -1);
  const h = o.hemsire ? yanPoz(KARAKTER.hemsire, t, 600, 1.3, 1) : null;
  if (ayar) ayar({ d, y, h }, t);
  if (o.dAyakta) { masa(ctx, -300, 160); insanCiz(ctx, KARAKTER.doktor, d, t); } else { insanCiz(ctx, KARAKTER.doktor, d, t); masa(ctx, 40, 560); }
  if (o.yOturur) { ctx.beginPath(); ctx.ellipse(840, MYN.oturak + 10, 110, 28, 0, 0, Math.PI * 2); boya(ctx, '#5a6e8a', KONTUR, 6); for (const dx of [-70, 70]) tup(ctx, [[840 + dx, MYN.oturak + 30], [840 + dx * 1.2, MYN.zemin]], 12, '#6a6e78'); }
  if (h) insanCiz(ctx, KARAKTER.hemsire, h, t);
  insanCiz(ctx, KARAKTER.yaver, y, t);
  return { d, y, h };
}
// serum odası: yatakta Yaver, solda serum askısı, sağda ziyaretçi
function serumCiz(ctx, t, dolu, ayar, ziyaretci) {
  hastaneIc(ctx, t);
  ctx.beginPath(); ctx.rect(640, 380, 340, 300); boya(ctx, '#bfe0f0', KONTUR, 7);
  yatakArka(ctx, 60, 620);
  const y = yaverPoz(t, 330, 0, 1300, 1); y.goz = { tip: 'acik', bak: [0.8, 0] };
  y.elA = [-1.0, 2.2]; y.elTipA = 'acik';
  const z = ziyaretci ? (ziyaretci === 'doktor' ? doktorPoz(t, 820, 0, -1) : yanPoz(KARAKTER[ziyaretci], t, 820, 1.7, -1)) : null;
  if (ayar) ayar({ y, z }, t);
  insanCiz(ctx, KARAKTER.yaver, y, t);
  yatakOn(ctx, 60, 620);
  const el = [y.x + y.elA[0] * y.R, y.y + y.elA[1] * y.R];
  serumAskisi(ctx, 40, HST.zemin, dolu, el);
  if (z) insanCiz(ctx, KARAKTER[ziyaretci], z, t);
  return { y, z };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.75 9.55 14.85 19.7 22.78 26.2 32.1 37.0 46.75 52.9 58.9 63.0 66.1 71.3 77.6 84.95 89.9 95.3 101.2 107.0 113.4 119.9 129.8 136.1 144.2 · süre 149.4
const CEKIMLER = [
  // S1 — gece, dizi izliyor; başlık
  cekim(0, 3.75, KD(480, 1150, 1000, 1.0, 0.03), (ctx, t) => ev(ctx, t), function (ctx, t) { kart(ctx, 540, 230, 600, 150, '#3e6fb0', 'ŞAH DAMARI', null, belir(t, 0.1), -2); }),
  // S2 — boynunu kütletir: bir yana "KÜT!", öbür yana… ses yok
  cekim(3.75, 9.55, KD(300, 1000, 960, 1.5, 0.04), (ctx, t) => ev(ctx, t, y => {
    y.basEgim = 18 * gecis(t, 5.0, 5.5) * (1 - gecis(t, 6.2, 6.6)) - 18 * gecis(t, 7.0, 7.5) * (1 - gecis(t, 8.6, 9.0));
    y.goz = { tip: t > 7.6 ? 'acik' : 'yari', bak: [0, 0] };
  }), function (ctx, t) {
    rozet(ctx, 620, 420, 'KÜT!', '#e0a030', zarfAc(t, 5.5, 6.6, 0.15, 0.3), -6, 1.0);
    rozet(ctx, 460, 420, '…?', '#8a8e98', zarfAc(t, 7.6, 9.4, 0.2, 0.3), 6, 0.9);
  }),
  // S3 — "Körüklü pipeti çekersin de tırıt diye ses gelir ya… Öyle bir ses geldi!"
  cekim(9.55, 14.85, KD(300, 1000, 960, 1.4, 0.03), (ctx, t) => ev(ctx, t, y => { if (t > 12.9) { y.goz = { tip: 'genis', bak: [0, 0] }; y.kas = { yuk: 1, kiz: 0 }; y.basEgim = 0; } }),
    function (ctx, t) {
      dusunceBulutu(ctx, 720, 400, 420, 320, [500, 640], belir(t, 9.9), c => korukluPipet(c, -20, 10, 0.95, 0.15));
      rozet(ctx, 720, 640, 'TIRIT!', '#d9534f', belir(t, 11.0), -4, 0.9);
    }),
  // S4 — "Şah damarını patlattın, kan içeri akıyor, ölüyorsun!"
  cekim(14.85, 19.7, KD(260, 940, 960, 1.7, 0.04), (ctx, t) => ev(ctx, t, y => panik(y, t)), function (ctx, t) {
    const [x, y] = ekrana(this.k, [this.o.y.x + 0.2 * this.o.y.R, this.o.y.y - 0.1 * this.o.y.R]); catlak(ctx, x, y, 1.2, belir(t, 16.0));
    rozet(ctx, 540, 300, 'ŞAH DAMARI!', '#d9534f', belir(t, 16.6), -3, 0.95);
    rozet(ctx, 600, 430, 'ÖLÜYORSUN!', '#3a3e48', belir(t, 18.6), 4, 0.85);
  }),
  // S5 — özel hastaneye koşar
  cekim(19.7, 22.78, KD(540, 1150, 1000, 1.0, 0.0), (ctx, t) => {
    hastaneDis(ctx, t); const y = yaverPoz(t, kar(-200, 560, gecis(t, 19.8, 22.6)), HST.zemin, 0, 1); yuru(y, t, 1.6, 1); panik(y, t);
    insanCiz(ctx, KARAKTER.yaver, y, t); return { y };
  }),
  // S6 — doktora bağırır: "Şah damarım patladı, ölüyorum!"
  cekim(22.78, 26.2, KD(580, 1150, 1000, 1.02, 0.03), (ctx, t) => odaCiz(ctx, t, ({ d, y }) => {
    panik(y, t); y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0.08, sekil: 'O', gulum: -0.3 });
    d.goz = { tip: 'genis', bak: [0.9, 0] }; d.kas = { yuk: 0.9, kiz: 0 };
  })),
  // S7 — kafa filmi çekilir, kan alınır: "Buradan akıyor, bir de buradan alıyorlar!"
  cekim(26.2, 32.1, KD(680, 1150, 1000, 1.05, 0.03), (ctx, t) => odaCiz(ctx, t, ({ d, y, h }) => {
    boyunTut(y); y.goz = { tip: 'bezgin', bak: [-0.6, 0.3] }; y.kas = { yuk: 0.5, kiz: 0.4 };
    y.elA = [-1.6, 1.2]; y.elTipA = 'acik'; h.elB = [1.7, 1.2]; h.elTipB = 'yumruk';
  }, { film: 1, hemsire: true }), function (ctx, t) { rozet(ctx, 700, 330, 'KAN TAHLİLİ', '#d9534f', belir(t, 28.0), -3, 0.8); }),
  // S8 — "Büyük ihtimalle uyuşturucu var mı diye baktılar."
  cekim(32.1, 37.0, KD(840, 980, 960, 1.45, 0.04), (ctx, t) => odaCiz(ctx, t, ({ y }) => { y.goz = { tip: 'bezgin', bak: [0.2, -0.6] }; y.agiz = kapaliAgiz(-0.1); y.elA = [0.62, 1.95]; y.elB = [-0.62, 2.1]; }),
    function (ctx, t) { kart(ctx, 540, 320, 620, 170, '#5a9a4a', 'TAHLİL', 'uyuşturucu? yok.', belir(t, 33.5), 2); }),
  // S9 — doktor: "Sonuçlarına baktım, herhangi bir sıkıntın yok. Evine gidebilirsin."
  cekim(37.0, 46.75, KD(480, 1100, 1000, 1.15, 0.04), (ctx, t) => odaCiz(ctx, t, ({ d, y }) => {
    kolProgrami(d, t, [[40.0, 43.0, null, [1.6, 0.5], null, 30, null, 'acik'], [43.4, 46.5, null, [2.0, 0.6], null, 60, null, 'isaret']]);
    y.goz = { tip: 'acik', bak: [-0.8, 0] }; boyunTut(y);
  }), function (ctx, t) { kart(ctx, 540, 300, 520, 150, '#5a9a4a', 'SONUÇ: TEMİZ', null, belir(t, 40.5), -2); }),
  // S10 — parkta: "Şah damarım patlamış, sigara içiyorum."
  cekim(46.75, 52.9, KD(540, 1100, 1000, 1.05, 0.03), (ctx, t) => {
    park(ctx, t); const y = yaverPoz(t, 540, PRK.zemin, PRK.oturak, 1); y.goz = { tip: 'yari', bak: [0.5, 0] }; y.agiz = kapaliAgiz(0);
    boyunTut(y); y.elA = [-0.5, 0.6]; y.elTipA = 'yumruk'; y.esyaA = sigaraEl(t);
    insanCiz(ctx, KARAKTER.yaver, y, t); bankOn(ctx); return { y };
  }),
  // S11 — "Acaba damarı çatlattım da bunlar fark edemedi mi?"
  cekim(52.9, 58.9, KD(540, 960, 980, 1.45, 0.04), (ctx, t) => {
    park(ctx, t); const y = yaverPoz(t, 540, PRK.zemin, PRK.oturak, 1); y.goz = { tip: 'acik', bak: [0.3, -0.5] }; y.kas = { yuk: 0.8, kiz: 0 }; y.agiz = kapaliAgiz(-0.2);
    boyunTut(y); insanCiz(ctx, KARAKTER.yaver, y, t); bankOn(ctx); return { y };
  }, function (ctx, t) {
    dusunceBulutu(ctx, 760, 360, 380, 280, [640, 600], belir(t, 53.3), c => { yaziKonturlu(c, 'ÇATLAK?', 0, -10, 58, '#d9534f', 0); });
  }),
  // S12 — "Panik atağın en önemli özelliği: serum yemeden çıkmayacaksın!"
  cekim(58.9, 63.0, KD(540, 1100, 1000, 1.05, 0.02), (ctx, t) => {
    park(ctx, t); const y = yaverPoz(t, 540, PRK.zemin, PRK.oturak, 1); y.goz = { tip: 'acik', bak: [0, 0] }; y.agiz = kapaliAgiz(0.4);
    kolProgrami(y, t, [[59.2, 62.8, null, [1.2, -0.6], null, 0, null, 'isaret']]);
    insanCiz(ctx, KARAKTER.yaver, y, t); bankOn(ctx); return { y };
  }, function (ctx, t) { kart(ctx, 540, 310, 700, 180, '#e0a030', 'PANİK ATAK KURALI', 'serum yemeden çıkılmaz!', belir(t, 60.0), -2); }),
  // S13 — geri hastaneye döner
  cekim(63.0, 66.1, KD(540, 1150, 1000, 1.0, 0.0), (ctx, t) => {
    hastaneDis(ctx, t); const y = yaverPoz(t, kar(-200, 560, gecis(t, 63.2, 66.0)), HST.zemin, 0, 1); yuru(y, t, 1.0, 0.8); y.goz = { tip: 'acik', bak: [0.8, 0] }; y.agiz = kapaliAgiz(0.5);
    insanCiz(ctx, KARAKTER.yaver, y, t); return { y };
  }),
  // S14 — acil: ateşli biri geçer ("Tabii, şah damarından önemli")
  cekim(66.1, 71.3, KD(560, 1150, 1000, 1.0, 0.03), (ctx, t) => {
    acilBekleme(ctx, t); sandalyeSirasi(ctx, [180, 380], 1330);
    const y = yaverPoz(t, 180, HST.zemin, 1330, 1); y.goz = { tip: 'yari', bak: [0.9, 0] }; y.agiz = kapaliAgiz(-0.2); y.elA = [0.62, 1.95]; y.elB = [-0.62, 2.1];
    const a = yanPoz(KARAKTER.atesli, t, kar(520, 1250, gecis(t, 67.0, 70.6)), 0.9, 1); yuru(a, t, 0.8, 0.6); a.esyaB = dereceEl; a.elB = [0.9, 1.4]; a.goz = { tip: 'yari', bak: [0.8, 0] };
    insanCiz(ctx, KARAKTER.yaver, y, t); sandalyeOn(ctx, [180, 380], 1330); insanCiz(ctx, KARAKTER.atesli, a, t); return { y };
  }, function (ctx, t) { rozet(ctx, 760, 420, 'ATEŞLİ', '#d9534f', zarfAc(t, 68.4, 70.6, 0.3, 0.3), 3, 0.85); }),
  // S15 — çocuk geçer, sonra kolu burkulmuş adam
  cekim(71.3, 77.6, KD(560, 1150, 1000, 1.0, 0.03), (ctx, t) => {
    acilBekleme(ctx, t); sandalyeSirasi(ctx, [180, 380], 1330);
    const y = yaverPoz(t, 180, HST.zemin, 1330, 1); y.goz = { tip: 'bezgin', bak: [0.9, 0] }; y.agiz = kapaliAgiz(-0.3); y.elA = [0.62, 1.95]; y.elB = [-0.62, 2.1]; kizgin(y);
    insanCiz(ctx, KARAKTER.yaver, y, t); sandalyeOn(ctx, [180, 380], 1330);
    if (t < 74.6) { const c = yanPoz(KARAKTER.cocuk, t, kar(520, 1250, gecis(t, 71.6, 74.4)), 1.1, 1); yuru(c, t, 1.2, 0.8); insanCiz(ctx, KARAKTER.cocuk, c, t); }
    else { const m = yanPoz(KARAKTER.kolu, t, kar(520, 1250, gecis(t, 75.0, 77.5)), 2.1, 1); yuru(m, t, 0.9, 0.6); m.elA = [0.3, 1.2]; insanCiz(ctx, KARAKTER.kolu, m, t); kolAskisi(ctx, m); }
    return { y };
  }, function (ctx, t) { rozet(ctx, 760, 420, 'KOLU BURKULMUŞ', '#3e6fb0', zarfAc(t, 75.4, 77.6, 0.3, 0.2), -3, 0.8); }),
  // S16 — Yaver patlar: "Ben size şah damarım patlamış diyorum! Siz kolu burkulan adamı öne alıyorsunuz!"
  cekim(77.6, 84.95, KD(400, 1050, 980, 1.3, 0.04), (ctx, t) => {
    acilBekleme(ctx, t); sandalyeSirasi(ctx, [180, 380], 1330);
    const y = yaverPoz(t, 300, HST.zemin, 0, 1); kizgin(y); y.goz = { tip: 'acik', bak: [0.8, 0] };
    kolProgrami(y, t, [[79.5, 81.9, null, [0.42, 0.05], null, -110, null, 'acik'], [82.2, 84.9, null, [2.05, 1.0], null, 70, null, 'isaret']]);
    sandalyeOn(ctx, [180, 380], 1330); insanCiz(ctx, KARAKTER.yaver, y, t); return { y };
  }, function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.y, 0, -1.9)); firtinaBulutu(ctx, x, y, 0.9, t, belir(t, 78.0)); }),
  // S17 — doktor kapıda: "Gel Yaver, gel."
  cekim(84.95, 89.9, KD(700, 1150, 1000, 1.0, 0.03), (ctx, t) => {
    acilBekleme(ctx, t);
    const d = doktorPoz(t, 1000, 0, -1); kolProgrami(d, t, [[86.0, 87.6, [-1.5, 0.2], null, -40, null, 'acik']]); d.goz.bak = [-0.8, 0]; d.agiz.gulum = 0.4;
    const y = yaverPoz(t, kar(380, 780, gecis(t, 87.6, 89.6)), HST.zemin, 0, 1); if (t > 87.6) yuru(y, t, 1.0, 0.7); y.goz = { tip: 'acik', bak: [0.8, 0] }; y.agiz = kapaliAgiz(0.3);
    insanCiz(ctx, KARAKTER.doktor, d, t); insanCiz(ctx, KARAKTER.yaver, y, t); return { y, d };
  }),
  // S18 — doktor filmi gösterir: "Damarında hafif bir çatlak var."
  cekim(89.9, 95.3, KD(620, 1100, 1000, 1.08, 0.03), (ctx, t) => odaCiz(ctx, t, ({ d, y }) => {
    kolProgrami(d, t, [[90.3, 95.3, null, [2.0, -0.6], null, 30, null, 'isaret']]); d.goz.bak = [0.8, -0.3];
    y.goz = { tip: 'acik', bak: [-0.6, -0.4] }; y.kas = { yuk: 0.9, kiz: 0 };
  }, { dAyakta: true, yOturur: true, film: 1 }), function (ctx, t) {
    const [x, y] = ekrana(this.k, [700, 600]); catlak(ctx, x, y, 0.8 * this.k.z, belir(t, 93.7));
    rozet(ctx, 600, 300, 'HAFİF BİR ÇATLAK', '#d9534f', belir(t, 93.9), -3, 0.85);
  }),
  // S19 — "Sana bir serum vereceğim, pıhtılaştıracak. Kendini iyi hissedince gidebilirsin."
  cekim(95.3, 101.2, KD(620, 1100, 1000, 1.08, 0.03), (ctx, t) => odaCiz(ctx, t, ({ d, y }) => {
    kolProgrami(d, t, [[95.5, 98.8, null, [1.6, 0.5], null, 30, null, 'acik'], [99.2, 101.2, [-1.4, 0.6], [1.4, 0.6], -30, 30, 'acik', 'acik']]); d.agiz.gulum = 0.5;
    if (t > 96.6) sevincli(y);
  }, { dAyakta: true, yOturur: true, film: 1 }), function (ctx, t) { rozet(ctx, 600, 300, 'SERUM!', '#5a9a4a', belir(t, 96.6), 3, 0.95); }),
  // S20 — "Beni çocuk kandırır gibi kandırdı. Ama ben okeyim, serum yiyeceğim!"
  cekim(101.2, 107.0, KD(840, 980, 960, 1.5, 0.04), (ctx, t) => odaCiz(ctx, t, ({ y }) => {
    y.goz = { tip: t < 104.4 ? 'yari' : 'mutlu', bak: [-0.6, 0] }; y.agiz = { acik: 0, gulum: 0.9 }; y.kas = { yuk: 0.5, kiz: 0 };
    if (t > 104.5) { y.elB = [1.2, 0.4]; y.elTipB = 'bas'; }
  }, { dAyakta: true, yOturur: true, film: 1 }), function (ctx, t) { rozet(ctx, 540, 330, 'OKEYİM!', '#5a9a4a', belir(t, 104.8), -4, 0.95); }),
  // S21 — serum: diazem; "Böyle bir kafa yok!"
  cekim(107.0, 113.4, KD(420, 1100, 1000, 1.1, 0.04), (ctx, t) => serumCiz(ctx, t, 1 - 0.1 * aralik(t, 107, 113.4), ({ y }) => {
    if (t > 110.3) { sevincli(y); y.basEgim = 8 + 4 * Math.sin(t * 1.2); y.agiz = { acik: 0.05, gulum: 1 }; }
  }), function (ctx, t) {
    rozet(ctx, 220, 420, 'DİAZEM', '#3e6fb0', belir(t, 108.5), -3, 0.85);
    const [x, y] = ekrana(this.k, kafaDunya(this.o.y, 0, -0.6)); yildizlar(ctx, x, y, 170, t, belir(t, 110.5));
  }),
  // S22 — arkadaşa: "Telefonu ver." Torbacıyı arar
  cekim(113.4, 119.9, KD(560, 1100, 1000, 1.0, 0.03), (ctx, t) => serumCiz(ctx, t, 0.85, ({ y, z }) => {
    sevincli(y); y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0, gulum: 1 }); z.goz = { tip: 'acik', bak: [-0.8, 0] };
    kolProgrami(z, t, [[116.4, 117.4, [-1.9, 1.0], null, -40, null, 'yumruk']]); if (t < 117.2) z.esyaA = telKulak;
    if (t > 117.2) { y.elB = [1.05, -0.5]; y.esyaB = telKulak; }
  }, 'arkadas'), function (ctx, t) { const [x, y] = ekrana(this.k, kafaDunya(this.o.y, 0, -0.6)); yildizlar(ctx, x, y, 150, t, 0.8); }),
  // S23 — telefonda: "Senin vereceğin malı ***! Devlette neler var!" (sonra kahkaha)
  cekim(119.9, 129.8, KD(330, 980, 960, 1.45, 0.04), (ctx, t) => serumCiz(ctx, t, 0.7, ({ y }) => {
    sevincli(y); y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0.05, gulum: 1 }); y.elB = [1.05, -0.5]; y.esyaB = telKulak;
    y.basEgim = 6 + 4 * Math.sin(t * 1.0);
  }), function (ctx, t) {
    const [x, y] = ekrana(this.k, kafaDunya(this.o.y, 0, -0.6)); yildizlar(ctx, x, y, 200, t, 1);
    rozet(ctx, 600, 330, 'DEVLETTE NELER VAR!', '#5a9a4a', belir(t, 123.6), -3, 0.8);
  }),
  // S24 — serumu kapatır; hemşire: "Yok!" — "Doktoru çağırın!"
  cekim(129.8, 136.1, KD(560, 1100, 1000, 1.0, 0.03), (ctx, t) => serumCiz(ctx, t, 0.5, ({ y, z }) => {
    y.goz = { tip: 'acik', bak: [0.8, 0] }; y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0, gulum: 0.7 }); y.kas = { yuk: 0.5, kiz: 0 };
    z.goz = { tip: 'acik', bak: [-0.8, 0] }; z.kas = { yuk: 0.2, kiz: 0.5 };
  }, 'hemsire'), function (ctx, t) {
    rozet(ctx, 220, 420, 'YARISI', '#e0a030', belir(t, 130.6) * (1 - gecis(t, 132.6, 133.0)), -3, 0.8);
    balon(ctx, this.k, this.o.z, 780, 400, 300, 150, zarfAc(t, 133.05, 134.1, 0.2, 0.25), 'Yok!');
  }),
  // S25 — doktor gelir: "Hocam! Sen bana ne verdin? Allah razı olsun! Kanamam durdu."
  cekim(136.1, 144.2, KD(560, 1100, 1000, 1.0, 0.03), (ctx, t) => serumCiz(ctx, t, 0.5, ({ y, z }) => {
    sevincli(y); y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0, gulum: 1 }); if (t > 138.3) praying(y);
    z.x = kar(1250, 820, gecis(t, 136.1, 137.2)); if (t < 137.2) yuru(z, t, 1.0, 0.7); z.goz = { tip: 'acik', bak: [-0.8, 0] };
  }, 'doktor'), function (ctx, t) { rozet(ctx, 540, 330, 'KANAMAM DURDU!', '#5a9a4a', belir(t, 142.5), 3, 0.85); }),
  // S26 — "Bir ricam var: kalanını paket yapın, ben evde…"
  cekim(144.2, 149.4, KD(600, 1060, 1000, 1.15, 0.04), (ctx, t) => serumCiz(ctx, t, 0.5, ({ y, z }) => {
    sevincli(y); y.agiz = satirAgiz(t, YAVER_SATIR, { acik: 0, gulum: 1 }); kolProgrami(y, t, [[146.2, 148.5, null, [1.6, 0.6], null, 30, null, 'acik']]);
    z.goz = { tip: t > 146.8 ? 'genis' : 'acik', bak: [-0.8, 0] }; if (t > 146.8) { z.kas = { yuk: 1, kiz: 0 }; z.elB = [0.35, -0.9]; z.elTipB = 'acik'; }
  }, 'doktor'), function (ctx, t) { kart(ctx, 540, 300, 560, 150, '#c0644e', 'PAKET YAPIN!', null, belir(t, 147.0), -3); }),
];
