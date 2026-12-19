// NE KONUŞACAĞIZ? — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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
function soruYagmuru(ctx, x, y, t, t0, alfa = 1, n = 5, yay = 230) {
  if (t < t0) return;
  for (let k = 0; k < n; k++) {
    const a = belir(t, t0 + k * 0.14) * alfa, ang = -Math.PI / 2 + (k - (n - 1) / 2) * 0.45, r = yay + (k % 2) * 50;
    sfxYazi(ctx, '?', x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.75 + 8 * Math.sin(t * 1.5 + k), 80 - (k % 3) * 10, (k - 2) * 8, Math.min(1, a), ['#f6d04a', '#8ad0f0', '#f08a7a'][k % 3]);
  }
}
const kumandaEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]); ctx.rotate(-0.9);
  ctx.beginPath(); ctx.roundRect(-0.12 * R, -0.62 * R, 0.24 * R, 0.7 * R, 0.07 * R); boya(ctx, '#2a2a30', KONTUR, LW * 0.6);
  daire(ctx, 0, -0.5 * R, 0.045 * R, '#e5383b', 0); for (let k = 0; k < 3; k++) daire(ctx, 0, (-0.34 + k * 0.12) * R, 0.035 * R, '#8a8a96', 0);
  ctx.restore();
};
const cantaEl = (ctx, el, R) => {
  ctx.save(); ctx.translate(el[0], el[1]);
  ctx.strokeStyle = KONTUR; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.arc(0, 0.18 * R, 0.16 * R, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-0.42 * R, 0.18 * R, 0.84 * R, 0.6 * R, 0.08 * R); boya(ctx, '#6a4a3a', KONTUR, LW * 0.8);
  ctx.beginPath(); ctx.rect(-0.42 * R, 0.36 * R, 0.84 * R, 0.08 * R); boya(ctx, '#4e3428', null, 0);
  ctx.restore();
};

// ---------------------------------------------------------------- kabin: şoför konuşur (sesle), bir eli direksiyonda
function soforKabin(t) {
  const p = oturan(KBN.x, KBN.oturak, 100, t, 0.3);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0, 0.05] }, kas: { yuk: 0.35, kiz: 0 }, don: 0 });
  yuz(p, t);
  p.elA = [-1.7, 1.95]; p.elB = [1.7, 1.95]; p.elTipA = 'yumruk'; p.elTipB = 'yumruk';
  return p;
}
function kabinCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); kabin(ctx, t);
      const p = soforKabin(t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.sofor, p, t); kabinOn(ctx, t, 0.04 * Math.sin(t * 0.6));
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- evin salonu: kanepede eşi; kocası kapıdan girer ya da yanına oturur
function esiOturan(t, x = 200) {
  const n = oturan(x, EVS.oturak, 94, t, 1.2);
  Object.assign(n, { agiz: { acik: 0, gulum: 0.5 }, goz: { tip: 'acik', bak: [0.7, 0] }, kas: { yuk: 0.45, kiz: 0 }, don: 0.3 });
  n.elA = [-0.85, 2.95]; n.elB = [0.8, 2.95]; n.elTipA = 'acik'; n.elTipB = 'acik'; n.elAciA = derece(10); n.elAciB = derece(-10);
  return n;
}
function salonCekim(a, b, kam, ciz, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); ciz.call(this, ctx, t); ctx.restore(); this.k = k; },
    arayuz: ek || (() => { }),
  };
}
// ---------------------------------------------------------------- mola: şoför (sol) ile arkadaşı (sağ) taburede
function molaCiftCiz(ctx, t, ayar) {
  molaYeri(ctx, t);
  const p = oturan(300, MOL.oturak, 96, t, 0.3), q = oturan(780, MOL.oturak, 96, t, 1.7);
  Object.assign(p, { agiz: sesAgiz(t, 1.1), goz: { tip: 'acik', bak: [0.8, 0] }, kas: { yuk: 0.45, kiz: 0 }, don: 0.35 });
  yuz(p, t);
  p.elA = [-0.8, 2.95]; p.elB = [0.85, 2.9]; p.elTipA = 'acik'; p.elTipB = 'acik';
  // arkadaş: sessizce güler, başını sallar (ağzı kapalı gülümser)
  Object.assign(q, { agiz: { acik: 0, gulum: 0.9 }, goz: { tip: t % 3.1 < 1.6 ? 'mutlu' : 'acik', bak: [-0.8, 0] }, kas: { yuk: 0.5, kiz: 0 }, don: -0.35 });
  q.basY = 0.03 * Math.sin(t * 5.2); q.basEgim = 3 * Math.sin(t * 2.6);
  q.elA = [-0.95, 2.75]; q.elB = [0.8, 2.95]; q.elTipA = 'yumruk'; q.elTipB = 'acik';
  q.esyaA = (c, el, R) => cayBardagi(c, el[0], el[1] - 0.02 * R, 0.72);
  if (ayar) ayar(p, q, t);
  insanCiz(ctx, KARAKTER.sofor, p, t); insanCiz(ctx, KARAKTER.arkadas, q, t);
  caySehpasi(ctx, t);
  return { p, q };
}
function molaCekim(a, b, kam, ayar, ek) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) { ctx.save(); const k = this.kam(u); kamera(ctx, k); const r = molaCiftCiz(ctx, t, ayar); ctx.restore(); this.k = k; this.p = r.p; this.q = r.q; },
    arayuz: ek || (() => { }),
  };
}
// el sallayarak anlatma: iki el sırayla açılıp kapanır
const anlatEl = (p, t, a, b, faz = 0) => kolProgrami(p, t, [[a, b, null, [1.45 + 0.12 * Math.sin(t * 3 + faz), 1.25 + 0.15 * Math.sin(t * 4.2 + faz)], null, 25, null, 'acik']]);

const CEKIMLER = [
  // S1 — kabin: "Abi, eşlerimiz diyor ki şimdi işten gelince,"
  kabinCekim(0, 2.55, KD(540, 1080, 790, 1.12, 0.04), (p, t) => {
    kolProgrami(p, t, [[0.35, 2.55, null, [1.35, 1.25 + 0.08 * Math.sin(t * 4)], null, 20, null, 'acik']]);
  }),
  // S2 — salon: kocası işten gelir; eşi kanepede yanını gösterir ("bizimle oturun, konuşun" — sözü kocası aktarır, eşinin ağzı kapalı)
  //       kocası: "Yav, ne konuşacağız?" (yalnız bu sözde ağzı oynar)
  salonCekim(2.55, 5.4, KD(560, 1250, 1000, 0.95, 0.03), function (ctx, t) {
    const kapi = gecis(t, 2.6, 3.0) * (1 - gecis(t, 3.7, 4.1));
    evSalonu(ctx, t, kapi);
    const n = esiOturan(t, 220);
    const pat = Math.max(0, Math.sin((t - 2.9) * 9));
    kolProgrami(n, t, [[2.9, 4.2, null, [1.25, 3.05 - 0.12 * pat], null, 0, null, 'acik']]);
    if (t > 2.9 && t < 4.2) { n.goz = { tip: 'mutlu' }; n.agiz = { acik: 0, gulum: 0.9 }; }
    else n.goz = { tip: 'acik', bak: [0.9, -0.1] };
    insanCiz(ctx, KARAKTER.esi, n, t);
    kanepeOnu(ctx);
    if (t > 2.75) {
      const x = kar(EVS.kapiX, 830, yumusak(aralik(t, 2.8, 3.8)));
      const p = kisi(x, EVS.zemin, 100, t, 0.5);
      if (t < 3.8) yuru(p, t, 1.1, 1);
      Object.assign(p, { goz: { tip: 'bezgin', bak: [-0.8, 0] }, kas: { yuk: 0.1, kiz: 0.2 }, agiz: { acik: 0, gulum: 0 }, don: -0.4 });
      p.elA = [-1.05, 3.25]; p.elTipA = 'yumruk'; p.esyaA = cantaEl;
      if (icinde(t, SOFOR_SATIR)) { p.agiz = sesAgiz(t, 1.1); p.goz = { tip: 'genis', bak: [-0.8, 0] }; p.kas = { yuk: 0.85, kiz: 0 }; }
      kolProgrami(p, t, [[4.15, 5.4, null, [1.6, 1.45], null, 30, null, 'acik']]);
      ctx.globalAlpha = gecis(t, 2.75, 3.05); insanCiz(ctx, KARAKTER.sofor, p, t); ctx.globalAlpha = 1;
      this.p = p;
    }
    this.n = n;
  }, function (ctx, t) {
    if (this.n && t > 2.9 && t < 4.3) { const [x, y] = ekrana(this.k, kafaDunya(this.n, 0.4, -1.7)); kalpler(ctx, x, y, t, 2.95, 0.85 * (1 - aralik(t, 4.0, 4.3))); }
    if (this.p) { const [x, y] = ekrana(this.k, kafaDunya(this.p, 0, 0)); soruYagmuru(ctx, x, y, t, 4.3, 0.95, 5, 210); }
  }),
  // S3 — mola yeri: "Hadi karşımdaki erkek arkadaşım olsa, kamyondan konuş,"
  molaCekim(5.4, 9.42, KD(540, 1250, 960, 0.95, 0.04), (p, q, t) => {
    anlatEl(p, t, 5.6, 9.42);
    if (t > 6.6 && t < 7.7) { q.goz = { tip: 'acik', bak: [-0.8, 0] }; }
    kolProgrami(q, t, [[7.9, 9.3, [-0.45, -0.5], null, -20, null, 'yumruk', null]]);
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.p, 0.4, 0.2));
    konuBalonu(ctx, 330, 330, hx + 20, hy - 90, belir(t, 7.64), kamyonIkon, t);
  }),
  // S4 — yakın: "tırdan konuş, taksiden konuş, köpekten, kediden konuş."
  molaCekim(9.42, 12.95, KD(540, 1150, 900, 1.25, 0.03), (p, q, t) => {
    anlatEl(p, t, 9.42, 12.95, 1.3);
    // arkadaş dizine vurarak güler
    const vur = Math.max(0, Math.sin((t - 11.9) * 10)) * (t > 11.9 && t < 12.9 ? 1 : 0);
    kolProgrami(q, t, [[11.8, 12.95, null, [0.9, 2.75 - 0.15 * vur], null, 0, null, 'acik']]);
    if (t > 11.8) { q.goz = { tip: 'mutlu' }; q.basY = 0.05 * Math.sin(t * 9); }
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.p, 0.5, -0.6));
    const es = (t0, t1) => 1 - 0.25 * aralik(t, t1, t1 + 0.4);
    konuBalonu(ctx, 230, 300, hx + 10, hy - 40, belir(t, 9.54) * 0.85, tirIkon, t, es(9.54, 10.5));
    konuBalonu(ctx, 560, 240, hx + 30, hy - 40, belir(t, 10.54) * 0.85, taksiIkon, t, es(10.54, 11.5));
    konuBalonu(ctx, 880, 330, hx + 40, hy - 30, belir(t, 11.58) * 0.85, kopekIkon, t, es(11.58, 12.7));
    konuBalonu(ctx, 600, 470, hx + 40, hy - 10, belir(t, 12.12) * 0.8, kediIkon, t);
  }),
  // S5 — kanepede yan yana: "Kadınla konuşulmuyor ki." (kocası söze başlayamaz: "...")
  salonCekim(12.95, 14.95, KD(390, 1200, 960, 1.15, 0.03), function (ctx, t) {
    evSalonu(ctx, t, 0);
    const n = esiOturan(t, 170);
    n.goz = { tip: 'acik', bak: [0.9, 0] }; n.agiz = { acik: 0, gulum: 0.7 }; n.basEgim = 4;
    const p = oturan(560, EVS.oturak, 100, t, 0.6);
    Object.assign(p, { agiz: { acik: 0, gulum: -0.15 }, goz: { tip: 'acik', bak: [0.3, -0.8] }, kas: { yuk: 0.7, kiz: 0 }, don: -0.25 });
    p.elA = [-0.85, 2.95]; p.elTipA = 'acik';
    kolProgrami(p, t, [[13.3, 14.95, null, [0.75, -1.25 + 0.06 * Math.sin(t * 14)], null, -30, null, 'acik']]);
    insanCiz(ctx, KARAKTER.esi, n, t); insanCiz(ctx, KARAKTER.sofor, p, t);
    kanepeOnu(ctx);
    this.p = p; this.n = n;
  }, function (ctx, t) {
    const [hx, hy] = ekrana(this.k, kafaDunya(this.p, 0, 0));
    konusmaBalonu(ctx, hx + 150, hy - 330, 260, 150, hx + 40, hy - 120, belir(t, 13.2) * 0.9, c => ucNokta(c, t, 13.45));
    const [dx, dy] = ekrana(this.k, kafaDunya(this.p, 0.85, -0.55));
    damla(ctx, dx, dy + 30 * aralik(t, 14.0, 14.9), 0.9, '#8fd3f4', belir(t, 13.9) * (1 - aralik(t, 14.6, 14.9)));
  }),
  // S6 — eşi eski laf tomarını açar, kocasının yüzüne dayar: "On sene önceki lafı getiriyor, dayıyor sana."
  salonCekim(14.95, 17.75, KD(380, 1180, 920, 1.18, 0.03), function (ctx, t) {
    evSalonu(ctx, t, 0);
    const n = esiOturan(t, 170);
    Object.assign(n, { goz: { tip: 'acik', bak: [0.9, 0] }, kas: { yuk: -0.3, kiz: 0.8 }, agiz: { acik: 0, gulum: -0.25 }, don: 0.4 });
    const it = gecis(t, 16.8, 17.3);
    kolProgrami(n, t, [[15.0, 17.75, null, [kar(1.05, 2.4, it), kar(0.55, -1.15, it)], null, 0, null, 'yumruk']]);
    const p = oturan(560, EVS.oturak, 100, t, 0.6);
    Object.assign(p, { agiz: { acik: 0, gulum: -0.3 }, goz: { tip: t > 15.5 ? 'genis' : 'acik', bak: [-0.7, 0] }, kas: { yuk: 0.9, kiz: 0 }, don: -0.25 });
    p.egim = -5 * it; p.elA = [-0.85, 2.95]; p.elB = [0.85, 2.95]; p.elTipA = 'acik'; p.elTipB = 'acik';
    insanCiz(ctx, KARAKTER.esi, n, t); insanCiz(ctx, KARAKTER.sofor, p, t);
    kanepeOnu(ctx);
    // tomar: eşinin elinde (üst rulo avuçta), açıldıkça aşağı sarkar
    const R = n.R, ex = n.x + n.elB[0] * R, ey = n.y + n.elB[1] * R;
    tomar(ctx, ex, ey + 10, gecis(t, 15.2, 16.4), 0.62, -4 + 8 * it);
    this.p = p; this.n = n;
  }),
  // S7 — "Ah, bir kavga." ayakta karşılıklı; başlarının üstünde fırtına bulutu
  salonCekim(17.75, 19.4, KD(540, 1230, 980, 1.0, 0.03), function (ctx, t) {
    evSalonu(ctx, t, 0); kanepeOnu(ctx);
    const n = kisi(330, EVS.zemin, 94, t, 1.2), p = kisi(720, EVS.zemin, 100, t, 0.5);
    Object.assign(n, { goz: { tip: 'acik', bak: [0.9, 0] }, kas: { yuk: -0.5, kiz: 1 }, agiz: { acik: 0, gulum: -0.45 }, don: 0.4 });
    n.elA = [-1.25, 2.55]; n.elB = [1.25, 2.55]; n.elTipA = 'yumruk'; n.elTipB = 'yumruk';
    Object.assign(p, { goz: { tip: 'acik', bak: [-0.9, 0] }, kas: { yuk: -0.5, kiz: 1 }, agiz: { acik: 0, gulum: -0.45 }, don: -0.4 });
    kolProgrami(p, t, [[17.9, 19.4, [-1.75, 1.0 + 0.1 * Math.sin(t * 6)], null, -60, null, 'isaret', null]]);
    n.basY = 0.02 * Math.sin(t * 7); p.basY = 0.02 * Math.sin(t * 7 + 2);
    insanCiz(ctx, KARAKTER.esi, n, t); insanCiz(ctx, KARAKTER.sofor, p, t);
    this.p = p; this.n = n;
  }, function (ctx, t) {
    const [ax, ay] = ekrana(this.k, kafaDunya(this.n, 0, -1.6)), [bx, by] = ekrana(this.k, kafaDunya(this.p, 0, -1.6));
    firtinaBulutu(ctx, (ax + bx) / 2, Math.min(ay, by) - 80, 0.9, t, belir(t, 17.95) * 0.95);
    const s1 = belir(t, 18.3) * (1 - aralik(t, 19.0, 19.3)), s2 = belir(t, 18.7) * (1 - aralik(t, 19.0, 19.3));
    konusmaBalonu(ctx, ax - 90, ay - 40, 170, 120, ax - 10, ay + 30, s1 * 0.8, c => hamLaf(c, 90));
    konusmaBalonu(ctx, bx + 90, by - 40, 170, 120, bx + 10, by + 30, s2 * 0.8, c => hamLaf(c, 90));
  }),
  // S8 — ev kesiti: eşi yatak odasına geçip yatağa oturur; kocası televizyonlu odada berjere kurulur; sonda iki oda yan yana
  {
    a: 19.4, b: 23.8,
    kam(u) {
      const t = kar(19.4, 23.8, u), pan = gecis(t, 20.55, 22.05), gen = gecis(t, 22.4, 23.75);
      return { hx: kar(kar(-40, 1060, pan), 540, gen), hy: kar(1230, 1130, gen), sx: 540, sy: kar(960, 820, gen), z: kar(0.98, 0.56, gen) };
    },
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k); evKesiti(ctx, t);
      // eşi: yatağın yanından gelip kenarına oturur, kollarını kavuşturur, sırtını döner
      const otur = gecis(t, 20.2, 20.6), x = kar(380, 200, gecis(t, 19.45, 20.2));
      const n = oturan(x, 1340, 94, t, 1.2); n.y = kar(1600 - 5.89 * 94, n.y, otur) + 0.06 * n.R * Math.sin(Math.PI * otur);
      if (otur < 0.5) { n.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] }; n.elA = [-1.05, 3.3]; n.elB = [1.05, 3.3]; if (t < 20.2) yuru(n, t, 1.2, 1); }
      Object.assign(n, { goz: { tip: 'yari', bak: [-0.9, 0] }, kas: { yuk: -0.3, kiz: 0.9 }, agiz: { acik: 0, gulum: -0.4 }, don: -0.45, basEgim: -6 });
      if (otur > 0.5) { n.elA = [0.35, 1.75]; n.elB = [-0.35, 1.95]; n.elTipA = 'yumruk'; n.elTipB = 'yumruk'; }
      insanCiz(ctx, KARAKTER.esi, n, t);
      // kocası: ara kapıdan berjere yürür, oturur, kumandayı televizyona tutar
      const yur = gecis(t, 21.3, 22.3), ot2 = gecis(t, 22.3, 22.7);
      const p = oturan(kar(620, 890, yur), 1340, 100, t, 0.5); p.y = kar(1600 - 5.89 * 100, p.y, ot2) + 0.06 * p.R * Math.sin(Math.PI * ot2);
      if (ot2 < 0.5) { p.bacak = { A: [-0.5, 5.55], B: [0.5, 5.55] }; p.elA = [-1.05, 3.3]; p.elB = [1.05, 3.3]; if (t > 21.3 && t < 22.3) yuru(p, t, 1.1, 1); }
      Object.assign(p, { goz: { tip: 'yari', bak: [0.9, 0] }, kas: { yuk: -0.3, kiz: 0.8 }, agiz: { acik: 0, gulum: -0.35 }, don: 0.4 });
      if (ot2 > 0.5) { kolProgrami(p, t, [[22.7, 23.8, null, [1.6, 1.4], null, 60, null, 'yumruk']]); p.esyaB = kumandaEl; }
      insanCiz(ctx, KARAKTER.sofor, p, t); berjerOn(ctx);
      ctx.restore(); this.k = k;
    },
    arayuz() { },
  },
  // S9 — kabin: "Bunu istiyorsunuz siz. Başka ne olacaktı? Sohbet edilmiyor ki!"
  kabinCekim(23.8, 27.5, KD(540, 1060, 770, 1.2, 0.04), (p, t) => {
    kolProgrami(p, t, [[24.0, 25.9, null, [1.4, 1.2 + 0.1 * Math.sin(t * 5)], null, 30, null, 'isaret'], [25.9, 27.5, null, [1.55, 1.05], null, 40, null, 'acik']]);
    if (t > 25.9) { p.kas = { yuk: 0.9, kiz: 0 }; p.goz = { tip: 'bezgin', bak: [0, 0.05] }; p.basEgim += 6 * Math.sin((t - 25.9) * 7) * (1 - aralik(t, 26.9, 27.4)); }
  }),
];
