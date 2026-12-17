// İKİ YÜZLÜLER — çekim listesi: her çekim {a, b, kam, dunya(), arayuz()}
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

// ---------------------------------------------------------------- konuşan teyze: ses + pürüzsüz baş hareketi (tek konuşmacı)
function teyzePoz(x, zemin, R, t, faz = 0) {
  const i = kareNo(t), ag = sesAgiz(t, 1.05);
  ag.gulum = -0.05 + YUZ.gul[i] * 0.2;
  const p = kisi(x, zemin, R, t, faz);
  Object.assign(p, {
    basEgim: YUZ.egim[i] * 1.4, basY: YUZ.egik[i] + ag.acik * 0.02, don: YUZ.don[i] * 0.6, basX: YUZ.don[i] * 0.03,
    goz: { tip: 'acik', bak: [YUZ.don[i] * 0.3, 0] }, kas: { yuk: 0.15, kiz: 0.45 }, agiz: ag, kirp: YUZ.kirp[i] === '1',
  });
  return p;
}
function avluCekim(a, b, kam, ayar, ek, onCiz) {
  return {
    a, b, kam,
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlu(ctx, t);
      if (onCiz) onCiz(ctx, t);
      const p = teyzePoz(540, KOY.zemin + 80, 130, t); if (ayar) ayar(p, t);
      insanCiz(ctx, KARAKTER.teyze, p, t);
      ctx.restore(); this.k = k; this.p = p;
    },
    arayuz: ek || (() => { }),
  };
}
const fisFis = (ctx, x, y, t, alfa) => {          // fısıltı işaretleri: yavaşça beliren küçük yaylar
  if (alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = '#6a4a8a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const r = 22 + k * 20, g = 0.6 + 0.4 * Math.sin(t * 4 - k); ctx.globalAlpha = alfa * g; ctx.beginPath(); ctx.arc(x, y, r, -0.6, 0.6); ctx.stroke(); }
  ctx.restore();
};

// ---------------------------------------------------------------- çekimler
// kesmeler: 2.45, 4.18, 8.6, 11.15 · süre 14.0 (kapanış kartı yok)
const CEKIMLER = [
  // S1 — avlu, telefon kamerasına konuşan teyze: "Bu benim videolarımı görüp anneme yetiştiren" + başlık
  avluCekim(0, 2.45, KD(540, 731, 760, 1.9, 0.04), (p, t) => {
    kolProgrami(p, t, [[1.3, 2.6, [-1.6, 0.4], null, -20, null, 'acik']]);
  }, (ctx, t) => kart(ctx, 540, 220, 760, 150, '#2fa2ac', 'İKİ YÜZLÜLER', null, belir(t, 0.1), -2)),

  // S2 — köy evi önü: dedikoducu akrabalar telefondaki videoyu izleyip anneye fısıldar (ağızları kapalı; konuşan teyze)
  {
    a: 2.45, b: 4.18, kam: KD(540, 1060, 960, 1.12, 0.04),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyEvi(ctx, t);
      const z = 1640;
      const a1 = kisi(250, z, 92, t, 0.2), a2 = kisi(420, z, 100, t, 1.1), a3 = kisi(590, z, 90, t, 2.0), an = kisi(860, z, 90, t, 0.7);
      for (const q of [a1, a2, a3]) { q.goz = { tip: 'yari', bak: [0.8, 0.2] }; q.agiz = { acik: 0, gulum: 0.55 }; q.kas = { yuk: 0.2, kiz: 0.3 }; q.don = 0.3; q.basEgim += 6; }
      a1.esyaB = cepTel; a1.elB = [0.9, 1.6]; a1.goz.bak = [0.6, 0.6];
      a3.elB = [0.75, 0.4]; a3.elTipB = 'acik'; a3.elAciB = derece(-30);          // elini ağzına siper etmiş
      an.don = -0.3; an.goz = { tip: 'acik', bak: [-0.8, 0] }; an.agiz = { acik: 0, gulum: -0.1 }; an.kas = { yuk: 0.4, kiz: 0 };
      if (t > 3.3) korku(an, t, [-0.8, 0]);
      insanCiz(ctx, KARAKTER.akraba1, a1, t); insanCiz(ctx, KARAKTER.akraba2, a2, t); insanCiz(ctx, KARAKTER.akraba3, a3, t); insanCiz(ctx, KARAKTER.anne, an, t);
      ctx.restore(); this.k = k; this.a3 = a3; this.an = an;
    },
    arayuz(ctx, t) {
      if (!this.a3) return;
      const [x, y] = ekrana(this.k, kafaDunya(this.a3, 1.3, 0.1)); fisFis(ctx, x, y, t, belir(t, 2.7));
      const [dx, dy] = ekrana(this.k, kafaDunya(this.an, 0.95, -0.4)); damla(ctx, dx, dy + aralik(t, 3.4, 4.1) * 14, 18, '#8fd3f4', belir(t, 3.35));
      rozet(ctx, 540, 300, 'DEDİKODUCU AKRABALAR', '#c0644e', belir(t, 3.0), -3);
    },
  },

  // S3 — avlu + kara tahta: "Sizi ikiyle çarparım, üçle toplarım, dörtle çıkartırım, beşe bölerim, o kadar!"
  {
    a: 4.18, b: 8.6, kam: KD(540, 1000, 960, 1.0, 0.03),
    dunya(ctx, t, L, u) {
      ctx.save(); const k = this.kam(u); kamera(ctx, k);
      koyAvlu(ctx, t);
      karaTahta(ctx, 60, 300, 560, 640);
      const p = teyzePoz(800, KOY.zemin + 40, 112, t);
      p.don = p.don * 0.4 - 0.2;
      kolProgrami(p, t, [[4.3, 7.9, [-2.05, 1.25], null, -75, null, 'isaret'], [7.95, 8.9, [-1.95, 1.0], [1.95, 1.0], -45, 45, 'acik', 'acik']]);
      if (t > 7.95) { p.goz.tip = 'yari'; p.kas = { yuk: 0.3, kiz: 0.6 }; }
      insanCiz(ctx, KARAKTER.teyze, p, t);
      ctx.restore(); this.k = k;
    },
    arayuz(ctx, t) {
      const k = this.k; if (!k) return;
      const [x0, y0] = ekrana(k, [340, 300]);
      yaziKonturlu(ctx, 'AKRABALAR', x0, y0 + 80, 52, '#f4f0e0', 0);
      const satir = [['× 2', 4.76], ['+ 3', 5.48], ['− 4', 6.68], ['÷ 5', 7.48]];
      satir.forEach(([m, t0], n) => { const e = belir(t, t0, 0.3); if (e > 0.01) { ctx.save(); ctx.globalAlpha = e; yaziKonturlu(ctx, m, x0, y0 + 190 + n * 110, 86, '#f4f0e0', 0); ctx.restore(); } });
      kart(ctx, 540, 1180, 520, 130, '#c0644e', 'O KADAR!', null, belir(t, 8.1), -3);
    },
  },

  // S4 — avlu, teyze telefonuna bakar: "Boşuna engellememişim sizi." → akrabalar tek tek engellenir
  avluCekim(8.6, 11.15, KD(380, 900, 1100, 1.3, 0.03), (p, t) => {
    p.esyaB = cepTel; p.elB = [0.95, 1.5]; p.goz = { tip: 'yari', bak: [0.4, 0.5] }; p.kas = { yuk: 0.1, kiz: 0.7 };
  }, (ctx, t) => engelEkrani(ctx, 320, 560, 560, 620, belir(t, 8.75, 0.5) * 0.78, [9.4, 9.9, 10.4], t)),

  // S5 — avlu yakın, kollar kavuşuk: "İki yüzlüler! İki yüzlüler!" → iki yüzlü maskeler
  avluCekim(11.15, 14.0, KD(540, 740, 780, 1.8, 0.05), (p, t) => {
    p.elA = [0.62, 1.95]; p.elB = [-0.62, 2.1]; p.goz = { tip: 'yari', bak: [0, 0] }; p.kas = { yuk: 0.2, kiz: 0.8 };
    p.basEgim += Math.sin(t * 2.6) * 4;
  }, (ctx, t) => {
    rozet(ctx, 540, 250, 'İKİ YÜZLÜLER', '#8a6ab8', belir(t, 11.7), -3);
    ikiYuzMaske(ctx, 170, 640 + Math.sin(t * 1.4) * 12, 1.2, belir(t, 11.9), -10);
    ikiYuzMaske(ctx, 910, 600 + Math.sin(t * 1.4 + 1) * 12, 1.2, belir(t, 13.0), 10);
  }),
];
