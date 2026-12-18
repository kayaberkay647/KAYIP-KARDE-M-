// YAZMA AMİRİM — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
// iki erkek ses: şoför ve polis — her karakterin ağzı yalnız kendi satırında oynar
const SOFOR_SATIR = [[0, 1.64], [2.32, 3.34], [4.0, 4.72], [5.36, 7.46], [8.28, 11.12], [12.46, 14.64], [14.8, 19.22], [20.6, 21.54]];
const POLIS_SATIR = [[1.66, 2.32], [3.42, 3.94], [4.94, 5.24], [7.46, 8.22], [11.2, 12.32], [19.22, 20.52], [21.54, 22.3]];
const satirAgiz = (t, L, kapali) => L.some(([a, b]) => t >= a && t <= b) ? sesAgiz(t, 1.05) : Object.assign({}, kapali);
const konusuyor = (t, L) => L.some(([a, b]) => t >= a - 0.1 && t <= b + 0.1);

function soforPoz(t, x = 440) {
  const p = kisi(x, YOL.zemin, 100, t, 0.3);
  Object.assign(p, { agiz: satirAgiz(t, SOFOR_SATIR, { acik: 0, gulum: -0.3 }), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.9, kiz: 0 }, don: 0.3,
    elA: [-0.45, 1.9], elB: [0.45, 1.95] });
  if (konusuyor(t, SOFOR_SATIR)) { p.elA = [-1.95, 1.0]; p.elTipA = 'acik'; p.elAciA = derece(-45); }
  return p;
}
function polisPoz(t, x = 880) {
  const p = kisi(x, YOL.zemin, 100, t, 1.3);
  const yaz = !konusuyor(t, POLIS_SATIR);
  Object.assign(p, { agiz: satirAgiz(t, POLIS_SATIR, { acik: 0, gulum: -0.1 }), goz: { tip: yaz ? 'yari' : 'acik', bak: yaz ? [-0.2, 0.9] : [-0.8, 0] }, kas: { yuk: 0, kiz: 0.3 }, don: -0.3,
    elA: [-0.9, 1.0], elTipA: 'yumruk', esyaA: defterEl, elB: [-0.3, 1.0 + (yaz ? 0.06 * Math.sin(t * 9) : 0)], elTipB: 'yumruk', esyaB: kalemEl, basEgim: yaz ? 8 : 0 });
  return p;
}
function yolCekim(a, b, kam, ayar, ek, araba = true) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); yolKenari(ctx, t);
      if (araba) sedan(ctx, 60, YOL.zemin - 60, 1.15);
      const s = soforPoz(t), p = polisPoz(t); if (ayar) ayar(s, p, t);
      insanCiz(ctx, KARAKTER.polis, p, t); siperlik(ctx, p); insanCiz(ctx, KARAKTER.sofor, s, t);
      ctx.restore(); this.k = k; this.s = s; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}

// ---------------------------------------------------------------- çekimler
// kesmeler: 3.4, 7.46, 11.15, 14.75, 19.2 · süre 22.4 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — geniş: araba kenarda, şoför yalvarır, polis ceza yazar + başlık
  yolCekim(0, 3.4, KD(540, 1180, 1050, 0.92, 0.04), null, (ctx, t) => {
    kart(ctx, 540, 240, 680, 150, '#2a3a5a', 'YAZMA AMİRİM', null, belir(t, 0.1), -2);
    rozet(ctx, 820, 520, 'ZORUNDAYIM', '#d9534f', belir(t, 2.0), 5, 1.0);
  }),
  // S2 — "Siz Amasyalı mısınız?" "Değilim." "Ben de değilim, hemşeri sayılırız!"
  yolCekim(3.4, 7.46, KD(660, 1000, 1000, 1.22, 0.04), (s, p, t) => {
    if (t > 5.3) { s.goz = { tip: 'mutlu' }; s.agiz = satirAgiz(t, SOFOR_SATIR, { acik: 0, gulum: 0.8 }); kolProgrami(s, t, [[5.4, 7.4, null, [2.05, 1.25], null, 75, null, 'isaret']]); }
    if (t > 6.2) { p.goz = { tip: 'bezgin', bak: [-0.8, 0] }; }
  }, (ctx, t) => rozet(ctx, 300, 520, 'HEMŞERİ!', '#5a9a4a', belir(t, 6.1), -4, 1.2)),
  // S3 — "Ya hadi kardeşim." / "Allah aşkına…" (eller birleşik) / "Bi konuşsanız telefonla" (telefonu uzatır)
  yolCekim(7.46, 11.15, KD(660, 1000, 1000, 1.22, 0.04), (s, p, t) => {
    if (t > 8.25) { s.elA = [-0.12, 1.0]; s.elB = [0.12, 1.0]; s.elTipA = s.elTipB = 'acik'; s.elAciA = derece(80); s.elAciB = derece(-80); s.goz = { tip: 'genis', bak: [0.8, -0.2] }; }
    if (t > 9.5) { s.elB = [1.8, 0.2]; s.elTipB = 'yumruk'; s.esyaB = cepTel; s.elA = [-0.45, 1.9]; s.elTipA = 'yumruk'; }
  }, (ctx, t) => rozet(ctx, 540, 380, 'ALLAH AŞKINA', '#8a3a4a', belir(t, 8.4) * solar(t, 9.5), -3, 1.1)),
  // S4 — polis: "Kim, Ankara'dan tanıdın mı?" / şoför: "Yok, annem yalvarıyo bak. Günahsız kadın."
  yolCekim(11.15, 14.75, KD(700, 1000, 1000, 1.25, 0.04), (s, p, t) => {
    s.elB = [1.8, 0.2]; s.elTipB = 'yumruk'; s.esyaB = cepTel; s.goz = { tip: 'acik', bak: [0.8, 0] };
    if (t < 12.4) { p.goz = { tip: 'acik', bak: [-0.8, 0] }; p.kas = { yuk: 0.9, kiz: 0 }; p.basEgim = 0; }
    else { s.kas = { yuk: 1, kiz: 0 }; s.agiz = satirAgiz(t, SOFOR_SATIR, { acik: 0, gulum: -0.5 }); }
  }, (ctx, t) => {
    rozet(ctx, 760, 380, 'ANKARA?', '#2a3a5a', belir(t, 11.6) * solar(t, 12.7), 4, 1.2);
    telEkrani(ctx, 180, 560, 0.82 * belir(t, 12.8), 'ANNEM');
  }),
  // S5 — şoför yakın: "Size yalvardığım kadar Allah'a yalvarsaydım günahlarımı affederdi. Gözünüzü seveyim ya."
  yolCekim(14.75, 19.2, KD(440, 940, 1000, 1.55, 0.05), (s, p, t) => {
    s.goz = { tip: 'acik', bak: [0.2, -0.9] }; s.kas = { yuk: 1, kiz: 0 }; s.basEgim = -6;
    s.elA = [-0.12, 1.0]; s.elB = [0.12, 1.0]; s.elTipA = s.elTipB = 'acik'; s.elAciA = derece(80); s.elAciB = derece(-80);
    if (t > 18.3) { s.goz = { tip: 'acik', bak: [0.8, 0] }; s.basEgim = 0; }
  }, (ctx, t) => rozet(ctx, 540, 340, 'GÜNAHLAR AFFOLURDU', '#5a9a4a', belir(t, 17.0), -3, 1.1)),
  // S6 — polis: "Tövbe estağfurullah ya." — şoför: "Amirim, yazman ya." — polis: "Yazmak zorundayım." → ceza kesilir
  yolCekim(19.2, 22.4, KD(660, 1020, 1000, 1.2, 0.04), (s, p, t) => {
    if (t < 20.6) { p.goz = { tip: 'kapali' }; p.basX = 0.06 * Math.sin((t - 19.2) * 9); p.basEgim = 0; }
    s.kas = { yuk: 1, kiz: 0 }; s.goz = { tip: t > 21.6 ? 'bezgin' : 'acik', bak: [0.8, 0] };
  }, (ctx, t) => {
    rozet(ctx, 760, 380, 'ESTAĞFURULLAH', '#2a3a5a', belir(t, 20.0) * solar(t, 21.4), 4, 1.0);
    kart(ctx, 540, 380, 420, 150, '#d9534f', 'CEZA', null, belir(t, 21.7), -4);
  }),
];
