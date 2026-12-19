// ÜZÜM AĞACI — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// ---------------------------------------------------------------- yardımcılar
function cekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); ciz.call(this, ctx, t, u); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
const kciz = (ctx, ad, p, t) => insanCiz(ctx, KARAKTER[ad], p, t);
function balon(ctx, k, kaynak, dx, dy, olcek, icerik, w = 230, h = 170) {
  if (olcek <= 0.01) return;
  const [x, y] = ekrana(k, kaynak);
  konusmaBalonu(ctx, x + dx, y + dy, w, h, x + dx * 0.35, y + dy * 0.35, olcek, icerik);
}
const yazi = (metin, renk = '#8a5a2a', boy = 46) => c => yaziKonturlu(c, metin, 0, 4, boy, renk, 0);
const HAYVANLAR = [['arslan', 21.2], ['maymun', 22.2], ['kelp', 23.1], ['horoz', 24.0], ['tilki', 24.9], ['ayi', 25.9], ['kedi', 26.8]];
const HUYLAR = [['arslan', 42.74, 'ŞECAATLİ'], ['tilki', 44.22, 'KURNAZ'], ['kaplan', 45.62, 'ÖFKELİ'], ['maymun', 47.06, 'MASKARA'], ['kelp', 48.62, 'YIRTICI'], ['tilki', 50.12, 'İNTİKAMCI'], ['horoz', 51.86, 'BAĞIRICI']];
const NUH_X = 330;
// şarap içen adam (masada oturur, elinde kadeh)
function adamPoz(t, kaldir = 1) {
  const R = 95, oturak = MYH.zemin - 2.6 * R;
  const p = oturan(520, oturak, R, t, 0.4);
  Object.assign(p, { goz: { tip: 'acik', bak: [0, 0] }, kas: { yuk: 0.3, kiz: 0 }, agiz: { acik: 0, gulum: 0.3 }, don: 0.1 });
  p.elA = [-0.9, 2.9]; p.elTipA = 'acik';
  p.elB = [kar(1.0, 0.85, kaldir), kar(2.95, 2.05, kaldir)]; p.elTipB = 'yumruk'; p.esyaB = kadehEl;
  return p;
}
function huyIfade(p, t) {
  let i = -1; for (let k = 0; k < HUYLAR.length; k++) if (t >= HUYLAR[k][1] - 0.1) i = k;
  const f = [
    () => { p.kas = { yuk: 0.1, kiz: 0.3 }; p.agiz = { acik: 0, gulum: 0.45 }; p.basEgim = (p.basEgim || 0) - 5; },
    () => { p.goz = { tip: 'yari', bak: [0.8, 0] }; p.agiz = { acik: 0, gulum: 0.7 }; p.kas = { yuk: 0.5, kiz: 0.2 }; },
    () => { p.kas = { yuk: 0, kiz: 1 }; p.agiz = { acik: 0, gulum: -0.6 }; },
    () => { p.goz = { tip: 'mutlu' }; p.agiz = { acik: 0, gulum: 0.95 }; p.basEgim = (p.basEgim || 0) + 8 * Math.sin(t * 3); },
    () => { p.goz = { tip: 'genis', bak: [0, 0] }; p.kas = { yuk: 0, kiz: 0.9 }; p.agiz = { acik: 0, gulum: -0.7 }; },
    () => { p.goz = { tip: 'yari', bak: [-0.8, 0] }; p.kas = { yuk: 0.1, kiz: 0.8 }; p.agiz = { acik: 0, gulum: 0.15 }; },
    () => { p.goz = { tip: 'genis', bak: [0, -0.2] }; p.kas = { yuk: 0.9, kiz: 0 }; p.agiz = { acik: 0, gulum: -0.3 }; },
  ];
  if (i >= 0) f[i]();
  return i;
}

const CEKIMLER = [
  // S1 — bağ (şafak): nur ve kuru asma: "Nuh aleyhisselam bir üzüm ağacı dikmişti, ağaç yeşermedi."
  cekim(0, 5.0, KD(560, 1150, 960, 1.0, 0.04), function (ctx, t) {
    bag(ctx, t, 0.8);
    nurSutun(ctx, NUH_X, BAG.zemin, 560, t, 0.9);
    asma(ctx, BAG.asmaX, BAG.zemin, t, 0, 0, false, gecis(t, 3.0, 4.2));
    for (let k = 0; k < 4; k++) { const u = gecis(t, 3.0 + k * 0.25, 4.6 + k * 0.25); if (u > 0.01 && u < 0.99) asmaYaprak(ctx, 560 + k * 50 + Math.sin(u * 6 + k) * 30, kar(1000, BAG.zemin - 20, u), 30, u * 4, '#a8946a'); }
  }, function (ctx, t) {
    kart(ctx, 540, 320, 520, 150, '#5a8a6a', 'NUH', 'aleyhisselam', belir(t, 0.3), 0);
    rozet(ctx, 540, 520, 'YEŞERMEDİ', '#8a7a6a', belir(t, 3.1), -3, 0.95);
  }),
  // S2 — bağ (akşamüstü): kayanın ardından koyu bir duman gölgesi süzülerek gelir: "Şeytan-ı aleyhillâne, Hazreti Nuh'un huzuruna çıkıp"
  cekim(5.0, 9.0, KD(560, 1150, 960, 1.0, 0.03), function (ctx, t) {
    bag(ctx, t, 0.6, 0.25);
    nurSutun(ctx, NUH_X, BAG.zemin, 560, t, 0.9);
    asma(ctx, BAG.asmaX, BAG.zemin, t, 0, 0, false, 1);
    golge(ctx, kar(1080, 860, gecis(t, 5.3, 8.6)), BAG.zemin - 120, 0.95, t, gecis(t, 5.2, 6.2));
  }, function (ctx, t) {
    rozet(ctx, 540, 320, 'ŞEYTAN', '#3e3454', belir(t, 5.5), 0, 1);
  }),
  // S3 — yakın: gölge izin ister: "Ya Nuh, bana müsaade et, bu ağacın dibine yedi şey keseyim, bu ağaç yeşersin"
  cekim(9.0, 16.35, KD(620, 1150, 960, 1.06, 0.04), function (ctx, t) {
    bag(ctx, t, 0.55, 0.3);
    nurSutun(ctx, NUH_X, BAG.zemin, 560, t, 0.9);
    asma(ctx, BAG.asmaX, BAG.zemin, t, 0, 0, false, 1);
    golge(ctx, 880, BAG.zemin - 120, 0.95, t, 1);
  }, function (ctx, t) {
    const k = this.k, src = [840, BAG.zemin - 470];
    balon(ctx, k, src, -40, -230, belir(t, 9.4) * (1 - gecis(t, 11.6, 11.9)), yazi('İZİN VER', '#3e3454', 48), 300, 150);
    balon(ctx, k, src, -40, -230, belir(t, 12.0) * (1 - gecis(t, 14.2, 14.5)), c => { yaziKonturlu(c, '7', -40, 6, 84, '#d8606a', 0); hayvanYuz(c, 'kedi', 0); c.save(); c.translate(50, 0); c.scale(0.9, 0.9); yaziKonturlu(c, 'ŞEY', 0, 6, 40, '#3e3454', 0); c.restore(); }, 260, 150);
    balon(ctx, k, src, -40, -230, belir(t, 14.6), c => { asmaYaprak(c, -50, 6, 50, -0.3); asmaYaprak(c, 10, -6, 56, 0.2); asmaYaprak(c, 64, 8, 44, 0.5); }, 260, 150);
  }),
  // S4 — "Nuh aleyhisselam müsaade etti."
  cekim(16.35, 18.95, KD(540, 1150, 960, 1.0, 0.03), function (ctx, t) {
    bag(ctx, t, 0.5, 0.4);
    nurSutun(ctx, NUH_X, BAG.zemin, 560, t, 0.9);
    asma(ctx, BAG.asmaX, BAG.zemin, t, 0, 0, false, 1);
    golge(ctx, 880, BAG.zemin - 120, 0.95, t, 1);
  }, function (ctx, t) {
    rozet(ctx, 540, 320, 'MÜSAADE', '#7a8aa0', belir(t, 17.4), 0, 1);
  }),
  // S5 — gece: asmanın üstünde yedi hayvan simgesi birer birer belirir, sonra kararır (kesim gösterilmez)
  cekim(18.95, 28.0, KD(600, 1100, 960, 0.98, 0.04), function (ctx, t) {
    bag(ctx, t, 0.3, 1);
    asma(ctx, BAG.asmaX, BAG.zemin, t, 0, 0, false, 1);
    golge(ctx, 930, BAG.zemin - 100, 0.9, t, 1);
    const sol = gecis(t, 26.9, 27.8);
    HAYVANLAR.forEach(([tur, t0], k) => {
      const a = Math.PI * (1.12 + k * 0.127), x = 600 + Math.cos(a) * 400, y = 930 + Math.sin(a) * 400;
      hayvanMadalyon(ctx, x, y, 72, tur, belir(t, t0), sol);
    });
  }, function (ctx, t) {
    rozet(ctx, 540, 1180, '7 HAYVAN', '#7a3a4a', belir(t, 26.4), 0, 0.9);
  }),
  // S6 — toprak kesiti: kökler boyunca koyu bir iz iner: "o üzüm ağacının köküne kanlarını akıttı."
  cekim(28.0, 31.1, KD(540, 1150, 960, 1.0, 0.04), function (ctx, t) {
    kokKesit(ctx, t, gecis(t, 28.2, 30.6));
    asma(ctx, 540, 860, t, 0, 0, false, 1);
  }),
  // S7 — bağ (şafak): asma anında yeşerir, yetmiş renkli üzüm verir
  cekim(31.1, 35.5, KD(620, 1150, 960, 1.0, 0.05), function (ctx, t) {
    bag(ctx, t, kar(0.4, 0.9, gecis(t, 31.1, 33.0)), 0);
    asma(ctx, BAG.asmaX, BAG.zemin, t, gecis(t, 31.2, 33.4), gecis(t, 33.6, 35.2), true, 0);
    zerreler(ctx, BAG.asmaX, BAG.zemin - 200, 300, 600, t, gecis(t, 31.4, 32.4) * (1 - gecis(t, 34.6, 35.4)), 16, 0.25);
  }, function (ctx, t) {
    rozet(ctx, 540, 320, '70 RENK', '#a84aa0', belir(t, 34.3), -3, 1.05);
  }),
  // S8 — iki pano: önce tek renk, sonra yetmiş renk: "Halbuki o zamana kadar o ağacın meyvesi yalnız bir renkliydi."
  cekim(35.5, 40.0, KD(540, 960, 960, 1.0, 0.03), function (ctx, t) {
    const g = ctx.createLinearGradient(0, -400, 0, 2200); g.addColorStop(0, '#f6ead0'); g.addColorStop(1, '#e2cfa4'); ctx.fillStyle = g; ctx.fillRect(-700, -700, W + 1400, 3400);
    for (const [x, t0, renkli] of [[290, 35.7, false], [790, 36.4, true]]) {
      const a = belir(t, t0, 0.6);
      if (a <= 0.01) continue;
      ctx.save(); ctx.translate(x, 900); ctx.scale(a, a);
      ctx.beginPath(); ctx.roundRect(-220, -260, 440, 520, 40); boya(ctx, renkli ? '#fff6e4' : '#eef0e4', KONTUR, 7);
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-180, -170); ctx.quadraticCurveTo(0, -210, 180, -170); ctx.stroke();
      for (let k = 0; k < 5; k++) asmaYaprak(ctx, -170 + k * 85, -190 + Math.sin(k * 2) * 10, 44, Math.sin(k) * 0.4);
      if (renkli) for (let k = 0; k < 6; k++) salkim(ctx, -150 + (k % 3) * 150, -110 + Math.floor(k / 3) * 190, 0.85, UZUM_RENK[k * 2 % UZUM_RENK.length]);
      else for (let k = 0; k < 3; k++) salkim(ctx, -150 + k * 150, -110 + (k % 2) * 60, 1.0, '#8ac04a');
      ctx.restore();
    }
  }, function (ctx, t) {
    kart(ctx, 290, 330, 360, 130, '#7a9a5a', 'ÖNCE', '1 renk', belir(t, 37.4), -2);
    kart(ctx, 790, 330, 360, 130, '#a84aa0', 'SONRA', '70 renk', belir(t, 38.6), 2);
  }),
  // S9 — loş meyhane: adam kadehi kaldırır: "Bundan dolayıdır ki, şarap içen kimse"
  cekim(40.0, 42.7, KD(540, 1150, 960, 1.0, 0.04), function (ctx, t) {
    meyhane(ctx, t);
    const p = adamPoz(t, gecis(t, 41.2, 42.2)); p.goz = { tip: 'acik', bak: [0.5, -0.2] };
    kciz(ctx, 'adam', p, t);
    meyhaneMasa(ctx);
  }, function (ctx, t) {
    rozet(ctx, 540, 320, 'ŞARAP', '#8a2a3a', belir(t, 41.6), 0, 1);
  }),
  // S10 — yakın: her huyda adamın yüzü değişir, başının üstünde yay boyunca hayvan simgeleri ve huy adları dizilir
  cekim(42.7, 54.8, KD(540, 1080, 960, 1.04, 0.05), function (ctx, t) {
    meyhane(ctx, t);
    const p = adamPoz(t, 1);
    huyIfade(p, t);
    kciz(ctx, 'adam', p, t);
    meyhaneMasa(ctx);
    if (t > 53.5) { const [x, y] = [p.x + 0.85 * p.R, p.y + 1.6 * p.R]; yasakIsareti(ctx, x, y, 110, belir(t, 53.6), 0.9); }
    this.p = p;
  }, function (ctx, t) {
    HUYLAR.forEach(([tur, t0, ad], k) => {
      const a = Math.PI * (1.1 + k * 0.133), x = 540 + Math.cos(a) * 420, y = 760 + Math.sin(a) * 430;
      const b = belir(t, t0);
      hayvanMadalyon(ctx, x, y, 66, tur, b);
      if (b > 0.01) rozet(ctx, x, y + 92, ad, '#7a4a6a', b, 0, 0.5);
    });
    if (t > 51.86) sfxYazi(ctx, '!!!', 760, 760, 80, 8, belir(t, 52.1), '#f2c14e', 1 - gecis(t, 53.3, 53.6));
  }),
];
